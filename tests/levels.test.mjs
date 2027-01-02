import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {floorMatches,validateLevels} from '../src/levels.mjs';
const load=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const specs=load('ft.json');
const wings=validateLevels(load('levels.json'),specs);
const find=q=>floorMatches(wings,q).map(f=>f.code+f.level);

test('Empat skema dengan dua belas lantai, tanpa menambah pin A atau C',()=>{
  assert.deepEqual(wings.map(w=>w.floors.length),[3,3,2,4]);
  assert.ok(!load('places.geojson').features.some(p=>['ft-a','ft-c'].includes(p.id)));
  assert.ok(wings[1].floors[1].back.some(n=>n<0));
  assert.ok(wings[3].floors.every(f=>!f.front.length));
});

test('Nama ruang dan alias menuju lantai yang tercatat, bukan pin lain',()=>{
  for(const [q,id] of [['informatika','A2'],['Morisco','A3'],['Lab CNC','B1'],
    ['B2-03','B2'],['FT B2-01','B2'],['A2','A2'],['Gedung D lt. 04','D4'],['FT B lt. 3','B3'],['Arsitektur','D1'],['FT D lantai 4','D4']])
    assert.deepEqual(find(q),[id],q);
  assert.deepEqual(find('Empat ruang kuliah'),['D3','D4']);
  for(const q of ['FT A','gedung a','FT B','gedung b','FT D','FT A lantai 4','B2-99','D0','FT B lantai 12','xyz','!!!'])assert.deepEqual(find(q),[],q);
});

test('Tolak gedung hilang, data kosong, bobot rusak, jumlah lantai keliru dan batas terbalik',()=>{
  for(const change of [
    w=>w.pop(), w=>w[1].floors.pop(), w=>w[0].floors[0].label='',
    w=>w[0].floors[2].cross=[50,49], w=>w[1].floors[1].front[0]=0,
    w=>w[1].floors[2].back[0]=19,w=>w[3].floors[0].front=[100]
  ]){
    const altered=structuredClone(wings);
    change(altered);
    assert.throws(()=>validateLevels(altered,specs));
  }
});

test('Blok C1 sampai C3 dapat dipilih pada dua lantai tanpa menambah maket',()=>{
  assert.equal(specs.some(s=>s.id==='ft-c'),false);
  for(const q of ['FT C','Gedung C','Teknik C','Fakultas Teknik Gedung C'])
    assert.deepEqual(find(q),['C1','C2'],q);
  for(const id of ['C1','C2','C3']){
    for(const q of [id,'FT '+id,'Blok '+id]){
      const hits=floorMatches(wings,q);
      assert.deepEqual(hits.map(h=>[h.block,h.level]),[[id,1],[id,2]]);
    }
  }
  assert.deepEqual(find('Gedung C lantai 2'),['C2']);
  assert.deepEqual(find('FT C lt. 3'),[]);
  assert.deepEqual(find('C2-99'),[]);
  assert.deepEqual(find('C1-14'),[]);
  assert.deepEqual(find('C2-00'),[]);
});

test('Pencarian kode ruang, lab, dan prodi menemukan blok dan lantai di denah C',()=>{
  for(const [q,level,block] of [
    ['C1-02',1,'C3'],['Lab Kayu',1,'C1'],['lab transportasi',1,'C2'],['hidrolika',1,'C3'],
    ['Magister Teknik Sipil',2,'C1'],['MTS',2,'C1'],['s2 sipil',2,'C1'],['C2-01',2,'C3'],
    ['FT C2-10',2,'C2'],['R. C2-14',2,'C1'],['ruang C2-07',2,'C3'],['Blok C2 lt. 1',1,'C2']
  ])assert.deepEqual(floorMatches(wings,q).map(h=>[h.code,h.level,h.block]),[['C',level,block]],q);
  const rooms=wings[2].floors.flatMap(f=>f.blocks.flatMap(b=>b.rooms||[]));
  assert.equal(rooms.length,16);
  for(const room of rooms)assert.deepEqual(floorMatches(wings,room).map(h=>h.room),[room]);
});

test('Awalan C dengan tanda hubung menawarkan kode lintas blok, terurut berdasarkan nomor',()=>{
  const hits=floorMatches(wings,'C2-');
  assert.deepEqual(hits.map(h=>h.room),Array.from({length:14},(_,i)=>'C2-'+String(i+1).padStart(2,'0')));
  for(const h of hits)assert.deepEqual(floorMatches(wings,h.room),[h]);
  assert.deepEqual(floorMatches(wings,'ruang c2 - 1'),hits.slice(9));
  assert.deepEqual(floorMatches(wings,'FT C1-0').map(h=>h.room),['C1-01','C1-02']);
  for(const q of ['C3-','C2-10A','C2-10B','C2-99','C1-1'])assert.deepEqual(find(q),[],q);
});

test('20 kode memiliki letak relatif dan 17 hanya memiliki lantai',()=>{
  const parts=wings.flatMap(w=>w.floors.flatMap(f=>f.blocks||[f]));
  const rows=parts.filter(p=>p.roomRows).map(p=>[p.id||'B',p.roomRows.back,p.roomRows.front]);
  assert.deepEqual(rows,[
    ['B',[null,null,null,null,'B2-04'],[null,'B2-01','B2-02',null,'B2-03']],
    ['C3',['C1-02',null,'C1-01'],[null,null,null]],
    ['C1',[null,null,'C2-14',null],[null,null,null]],
    ['C2',['C2-12',null,'C2-13'],['C2-08','C2-09','C2-10','C2-10','C2-11']],
    ['C3',['C2-06',null,'C2-07'],['C2-01','C2-02','C2-03','C2-04','C2-05']]
  ]);
  const located=new Set(rows.flatMap(([,back,front])=>[...back,...front]).filter(Boolean));
  const rest=parts.flatMap(p=>p.rooms||[]).filter(room=>!located.has(room));
  assert.equal(located.size,20);
  assert.equal(rest.length,17);
  assert.ok(rest.includes('B2-05'));
});

test('Tolak deret tidak lengkap, bagian kosong, kode asing, salah blok dan bidang ganda',()=>{
  for(const change of [
    b=>b.roomRows=null,b=>delete b.roomRows.front,b=>b.roomRows.back.pop(),
    b=>b.roomRows.front[3]='B2-05',b=>b.roomRows.back[1]='B2-99',
    b=>b.roomRows.back[1]='B2-03',(_,c)=>c.front[0]='C2-14',
    (_,c)=>c.front[1]='C2-10',(_,c)=>c.front[2]=null,
    (_,c)=>c.front=['C2-10','C2-09','C2-10',null,'C2-11'],
    (_,c)=>c.back[1]='C2-10'
  ]){
    const copy=structuredClone(wings);
    change(copy[1].floors[1],copy[2].floors[1].blocks[1].roomRows);
    assert.throws(()=>validateLevels(copy,specs));
  }
});

test('Validasi menolak blok hilang, proporsi rusak, kode lintas blok dan salah lantai',()=>{
  for(const change of [
    w=>w.floors.pop(), w=>w.floors[1].blocks.pop(), w=>w.floors[0].blocks[0].front[0]++,
    w=>w.floors[1].blocks[2].rooms.push('C2-14'),w=>w.floors[0].blocks[0].rooms=['C2-15']
  ]){
    const altered=structuredClone(wings);
    change(altered[2]);
    assert.throws(()=>validateLevels(altered,specs));
  }
});
