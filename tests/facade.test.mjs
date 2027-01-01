import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {floorMatches,validateLevels} from '../src/levels.mjs';
import {cameraPoint,facadeSide,facadeFrame,levelAt} from '../src/scene.mjs';

const load=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const models=load('ft.json');
const wings=validateLevels(load('levels.json'),models);

test('21 kode Prasarana memakai gedung dan lantai tepat, termasuk B2-05',()=>{
  for(const [key,n] of Object.entries({A3:2,B2:5,B3:6,D1:1,D2:3,D3:4})){
    for(let i=1;i<=n;i++){
      const core=key+'-0'+i;
      const suffix={'D1-01':'A','D2-03':'B','D3-01':'C','D3-02':'D'}[core];
      const room=suffix?core+' ('+suffix+')':core;
      for(const query of [core,room,'FT '+room,'Ruang '+room.toLowerCase(),'R. '+key+' 0'+i]){
        assert.deepEqual(floorMatches(wings,query),[
          {code:key[0],level:Number(key[1]),room,label:'Ruang '+room}
        ],query);
      }
    }
  }
  const dup=structuredClone(wings);
  dup[3].floors[0].rooms.push('D1-01');
  assert.throws(()=>validateLevels(dup,models),/kode ruang/i);
  for(const typo of ['A3-03','B2-06','B3-07','D3-05','D4-01','A1-01','107','D1-01 (D)'])
    assert.deepEqual(floorMatches(wings,typo),[],typo);
});

test('Validator menolak kode ruang lintas gedung, lintas tingkat, ganda dan salah format',()=>{
  for(const rooms of [['A2-01'],['B1-01'],['B2-03','B2-03'],['B2-00'],['B2-1'],[['B2-02']],null]){
    const w=structuredClone(wings);
    w[1].floors[1].rooms=rooms;
    assert.throws(()=>validateLevels(w,models),/kode ruang/i);
  }
});

test('Tampak atas kembali ke selatan, sudut miring mengikuti sisi terdekat',()=>{
  for(const [degrees,side] of [[-42.84,0],[321,0],[-90,3],[90,1],[179,2],[720,0],[-1170,3]]){
    const angle=degrees*Math.PI/180;
    assert.equal(facadeSide({angle,pitch:.37}),side);
    assert.equal(facadeSide({angle,pitch:1}),0);
  }
});

test('Bidang ketuk cocok dengan proyeksi dinding dari empat sisi di layar besar dan kecil',()=>{
  for(const m of models)for(const side of [0,1,2,3])for(const [w,h] of [[296,108],[366,202],[672,313]]){
    const f=facadeFrame(m,side,w,h);
    const width=side%2?m.depth:m.width;
    assert.ok(f.left>=34&&f.right<w&&f.bottom<h);
    for(let n=1;n<=m.floors;n++){
      for(const dx of [-.49,0,.49])for(const dz of [.05,2,3.75]){
        const offset=width*dx;
        const p=cameraPoint(f.cam,side%2?0:offset,side%2?offset:0,.65+4*(n-1)+dz);
        assert.equal(levelAt(f,...p),n);
      }
    }
    for(const [x,z] of [[0,.5],[0,m.floors*4+.48],[width/2+1,2],[-width/2-1,3]])
      assert.equal(levelAt(f,...cameraPoint(f.cam,side%2?0:x,side%2?x:0,z)),null);
  }
  assert.equal(levelAt(null,0,0),null);
});

test('Awalan bertanda hubung membedakan daftar kode dari permintaan lantai',()=>{
  for(const q of ['B2-','B2-0','FT B2-','  FT B2-  ','Ruang b2 - 0']){
    assert.deepEqual(floorMatches(wings,q).map(r=>r.room),['B2-01','B2-02','B2-03','B2-04','B2-05']);
  }
  assert.deepEqual(floorMatches(wings,'B2').map(r=>r.level),[2]);
  assert.deepEqual(floorMatches(wings,'B2-9'),[]);
  assert.deepEqual(floorMatches(wings,'D4-'),[]);
  assert.deepEqual(floorMatches(wings,'salahA3-'),[]);
});
