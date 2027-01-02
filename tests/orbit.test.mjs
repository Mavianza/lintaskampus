import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {orbitFrame,orbitPoint,orbitSide,orbitDrag,orbitBearing} from '../src/orbit.mjs';
import {ftBearings} from '../src/bearings.mjs';
import {roofLayout,lookFrom} from '../src/scene.mjs';
import {project,ftYard} from '../src/geo.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url)));
const specs=load('ft.json');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} tidak mendekati ${b}`);

test('Maket A, B, D tetap di dalam bingkai dari 72 arah dan tujuh ketinggian',()=>{
  for(const m of specs){
    const points=[];
    for(const i of [-1,1])for(const j of [-1,1]){
      for(const z of [0,m.floors*4+.65])
        points.push([i*(m.width/2+1),j*(m.depth/2+1),z]);
      for(const r of roofLayout(m)){
        points.push([r.x+i*r.u,r.y+j*r.v,m.floors*4+1],[r.x+i*r.u,r.y+j*r.v,r.peak]);
      }
      points.push([i*(m.width/2+3),j*5.65,4.56]);
    }
    for(const [w,h] of [[1366,568],[390,543],[320,340],[844,188]])
      for(const lift of [0,.05,.15,.25,.5,.75,1])for(let i=-36;i<36;i++){
        const cam=orbitFrame(m,i*Math.PI/36,lift,w,h);
        for(const p of points){
          const [x,y,scale]=orbitPoint(cam,...p);
          assert.ok(x>0&&x<w&&y>0&&y<h&&scale>0&&Number.isFinite(scale));
        }
      }
  }
});

test('Sejajar mata, bidang dekat lebih besar dan titik setinggi mata sebidang dengan cakrawala',()=>{
  for(const m of specs){
    const cam=orbitFrame(m,0,0,360,560);
    close(cam.eye[2],1.65);
    const near=orbitPoint(cam,0,-m.depth/2,1.65);
    const far=orbitPoint(cam,0,m.depth/2,1.65);
    close(near[1],cam.horizon);
    close(far[1],cam.horizon);
    assert.ok(near[2]>far[2]);
    close(orbitFrame(m,0,1,360,560).pitch,Math.sin(Math.PI/3));
  }
});

test('Arah menunjukkan posisi pengamat dan seputaran penuh memulihkan proyeksi',()=>{
  const b=load('places.geojson').features.find(f=>f.id==='ft-b');
  const angle=lookFrom(project(ftYard),project(b.geometry.coordinates));
  assert.equal(orbitSide(angle),'tenggara');
  const sides=['selatan','barat daya','barat','barat laut','utara','timur laut','timur','tenggara'];
  for(const [i,side] of sides.entries()){
    const theta=i*Math.PI/4;
    for(const turn of [-4,-1,0,1,3])assert.equal(orbitSide(theta+turn*2*Math.PI),side);
    const projected=t=>orbitPoint(orbitFrame(specs[0],t,.3,640,360),11,-15,12);
    const start=projected(theta);
    projected(theta-2*Math.PI).forEach((v,j)=>close(v,start[j]));
  }
});

test('Gerak vertikal dibatasi, ukuran kosong dan input tidak valid ditolak tanpa menggeser kamera',()=>{
  const pose=Object.freeze({angle:.5,lift:.3});
  assert.equal(orbitDrag(pose,0,2000,300,500).lift,1);
  assert.equal(orbitDrag(pose,0,-2000,300,500).lift,0);
  close(orbitDrag(pose,660,0,1000,400).angle,.5+Math.PI);
  for(const dims of [[0,20],[-1,700],[300,0],[300,NaN]]){
    assert.throws(()=>orbitFrame(specs[0],0,1,...dims),/tidak valid/);
    assert.equal(orbitDrag(pose,74,80,...dims),pose);
  }
  assert.throws(()=>orbitFrame(specs[0],Infinity,1,900,500),/tidak valid/);
  assert.equal(orbitDrag(pose,NaN,0,1000,400),pose);
});

test('Patokan mengikuti gedung, sudut dan tinggi, termasuk sesudah beberapa putaran',()=>{
  const bearings=ftBearings(-.75);
  for(const b of bearings){
    const pose={angle:b.angle+8*Math.PI,lift:0};
    assert.equal(orbitBearing(bearings,b.id,pose),b);
    assert.equal(orbitBearing(bearings,'ft-d',pose),null);
    assert.equal(orbitBearing(bearings,b.id,{...pose,lift:.01}),null);
    assert.equal(orbitBearing(bearings,b.id,{...pose,angle:b.angle+.005}),null);
  }
});
