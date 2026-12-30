import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {floorMatches,validateLevels} from '../src/levels.mjs';
const load=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const specs=load('ft.json');
const wings=validateLevels(load('levels.json'),specs);
const find=q=>floorMatches(wings,q).map(f=>f.code+f.level);

test('Tiga skema terpisah dengan sepuluh lantai, tanpa menambah pin A',()=>{
  assert.deepEqual(wings.map(w=>w.floors.length),[3,3,4]);
  assert.ok(!load('places.geojson').features.some(p=>p.id==='ft-a'));
  assert.ok(wings[1].floors[1].back.some(n=>n<0));
  assert.ok(wings[2].floors.every(f=>!f.front.length));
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
    w=>w[1].floors[2].back[0]=19,w=>w[2].floors[0].front=[100]
  ]){
    const altered=structuredClone(wings);
    change(altered);
    assert.throws(()=>validateLevels(altered,specs));
  }
});
