import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {project,validate} from '../src/geo.mjs';
import {modelsFor,cameraPoint,northAngle,zoomAt,homeView,baseOutline,fitOverview} from '../src/scene.mjs';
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
  for(const change of [{id:'invalid'},{id:'ft-d'},{floors:120},{status:'verified'},{facade:'unknown'}])
    assert.throws(()=>build([{...spec[0],...change},spec[1]]));
});
test('Satu alas memuat kedua tapak terlepas dari urutan masukan',()=>{
  const models=build(spec),shape=baseOutline(models);
  assert.deepEqual(shape,baseOutline([...models].reverse()));
  for(const [i,[x,y]] of shape.entries()){
    const [u,v]=shape[(i+1)%shape.length];
    for(const model of models)for(const [a,b] of baseOutline([model]))
      assert.ok((u-x)*(b-y)-(v-y)*(a-x)>=-1e-7);
  }
});
test('Ikhtisar memuat kedua maket di delapan arah dalam batas viewport',()=>{
  const models=build(spec),outline=baseOutline(models);
  for(const [w,h] of [[320,360],[360,470],[390,580],[1024,704],[1366,704]]){
    for(let i=0;i<8;i++){
      const view=homeView(w<=900);
      view.angle+=i*Math.PI/4;
      const port={w,h,x:w/2+(w<=900?0:Math.min(104,w*.09)),y:h/2+18,scale:20};
      const scale=fitOverview(view,models,outline,port);
      const cam={...view,...port,scale};
      assert.ok(scale>1);
      for(const [a,b] of outline){
        const [x,y]=cameraPoint(cam,a,b,-3);
        assert.ok(x>=9&&x<=w-9&&y>=0&&y<h);
      }
      for(const m of models){
        const [x,y]=cameraPoint(cam,m.x,m.y,m.floors*4+m.roof);
        assert.ok(y>=127&&x>=39&&x<=w-39);
      }
    }
  }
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
