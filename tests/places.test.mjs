import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate,search,distance,project} from '../src/geo.mjs';
const source=JSON.parse(readFileSync(new URL('../data/places.geojson',import.meta.url)));
const points=validate(source);
const match=q=>search(points,q).map(f=>f.id);
test('Katalog 2026 memuat semua titik dan nomor rujukan unik',()=>{
  assert.deepEqual(points.map(f=>f.properties.sourceIndex).sort((a,b)=>a-b),Array.from({length:11},(_,i)=>i+1));
});
test('Pencarian tidak mencampur dua gedung FT',()=>{
  for(const term of ['ft b','FTB','Fakultas Teknik Gedung B','Gedung B'])assert.deepEqual(match(term),['ft-b']);
  assert.deepEqual(match('ft D'),['ft-d']);
  assert.deepEqual(match('pustik'),['tik']);
  assert.deepEqual(match('xyz'),[]);
});
test('B di tenggara D, jarak mendekati 118 meter',()=>{
  const [b,d]=['ft-b','ft-d'].map(id=>points.find(f=>f.id===id).geometry.coordinates);
  assert.ok(project(b)[0]>project(d)[0] && project(b)[1]<project(d)[1]);
  assert.equal(Math.round(distance(b,d)),118);
});
test('Semua pasangan cocok dengan hasil haversine dalam 0,1 meter',()=>{
  for(const a of points)for(const b of points){
    const c=a.geometry.coordinates, d=b.geometry.coordinates;
    const [x,y,u,v]=[...c,...d].map(t=>t*Math.PI/180);
    const hav=Math.sin((y-v)/2)**2+Math.cos(y)*Math.cos(v)*Math.sin((x-u)/2)**2;
    assert.ok(Math.abs(distance(c,d)-12742017.6*Math.asin(Math.sqrt(hav)))<0.1);
  }
});
test('Tolak ID berulang dan koordinat yang tidak masuk akal',()=>{
  for(const change of [
    f=>f.id=points[1].id,
    f=>f.geometry.coordinates.reverse(),
    f=>f.geometry.coordinates=[null,-8.58],
    f=>f.geometry.coordinates=[0,0],
    f=>f.properties.kind='entrance'
  ]){
    const copy=structuredClone(source);
    change(copy.features[0]);
    assert.throws(()=>validate(copy));
  }
});
