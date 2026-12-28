import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {project,validate} from '../src/geo.mjs';
import {modelsFor,cameraPoint,northAngle,zoomAt,homeView} from '../src/scene.mjs';
const load=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const places=validate(load('places.geojson'));
const build=spec=>modelsFor(spec,places,p=>project(p.geometry.coordinates));
const spec=load('ft.json');
test('Model mewarisi posisi pin tanpa koreksi visual',()=>{
  const [b,d]=build(spec);
  assert.ok(b.x>d.x&&b.y<d.y);
  assert.equal(Math.round(Math.hypot(b.x-d.x,b.y-d.y)),118);
});
test('Tolak model tanpa titik, berulang, terlalu tinggi atau tanpa label perkiraan',()=>{
  for(const change of [{id:'invalid'},{id:'ft-d'},{floors:120},{status:'verified'}])
    assert.throws(()=>build([{...spec[0],...change},spec[1]]));
});
test('Kompas mengikuti proyeksi utara di delapan sudut',()=>{
  for(let i=0;i<8;i++){
    const cam={...homeView(false),angle:i*Math.PI/4,scale:1};
    const [x,y]=cameraPoint(cam,0,1);
    const a=northAngle(cam)*Math.PI/180;
    assert.ok(Math.abs(x*Math.cos(a)+y*Math.sin(a))<1e-7);
    assert.ok(x*Math.sin(a)-y*Math.cos(a)>0);
  }
});
test('Zoom berpusat pada kursor dan memiliki batas',()=>{
  const v=homeView(true);
  const next=zoomAt(v,10,13,24);
  assert.equal(next.k,4);
  assert.equal(next.x+13*next.k,13);
  assert.equal(next.y+24*next.k,24);
  assert.equal(zoomAt(next,.01,0,0).k,.65);
});
