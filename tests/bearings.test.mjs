import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ftYard,project,validate} from '../src/geo.mjs';
import {modelsFor,withLandmarks,lookFrom,cameraPoint} from '../src/scene.mjs';
import {ftBearings,bearingMatches,nearbyAngle,relativeSide} from '../src/bearings.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url)));
const places=validate(read('places.geojson'));
const xy=p=>project(p.geometry.coordinates);
const models=modelsFor(read('ft.json'),withLandmarks(places,read('landmarks.geojson')),xy);
const yard=lookFrom(project(ftYard),xy(places.find(p=>p.id==='ft-b')));
const options=ftBearings(yard);

test('Empat patokan terpisah dari katalog dan pencarian gedung atau ruang',()=>{
  const find=q=>bearingMatches(options,q).map(x=>x.key);
  assert.equal(places.length,11);
  assert.deepEqual(find('Patokan FT'),['pos','motor','halaman','mobil']);
  assert.deepEqual(find('POS jaga'),['pos']);
  assert.deepEqual(find('parkir'),['motor','mobil']);
  assert.deepEqual(find('parkiran motor'),['motor']);
  assert.deepEqual(find('halaman FT'),['halaman']);
  for(const query of ['FT B','FT D','C2-01','gerbang','pintu masuk','musala',' ','FT','parkir bus'])
    assert.deepEqual(find(query),[],query);
});

test('Sisi patokan sesuai sumber, arah kiri dan kanan sesuai hasil proyeksi maket',()=>{
  const expected=[
    ['ft-b','timur',-Math.PI/2,'kanan'],
    ['ft-b','barat',Math.PI/2,'kiri'],
    ['ft-b','tenggara',yard,'kanan'],
    ['ft-a','timur',-Math.PI/2,'kiri']
  ];
  options.forEach(({id,side,angle},index)=>{
    const target=models.find(m=>m.id===id),other=models.find(m=>m.id!==id&&m.id!=='ft-d');
    const dir=relativeSide(target,other,angle);
    assert.deepEqual([id,side,angle,dir],expected[index]);
    const x=m=>cameraPoint({angle,pitch:.16,scale:2,x:0,y:0},m.x,m.y)[0];
    assert.equal(dir,x(other)>x(target)?'kanan':'kiri');
  });
});

test('Hindari arah palsu untuk sudut tidak valid dan gedung yang segaris',()=>{
  for(const q of [null,undefined,NaN,Infinity,0,Math.PI/4,-Math.PI/2])
    assert.throws(()=>ftBearings(q),/halaman/);
  const [b,,a]=models;
  for(const angle of [0,Math.PI,Math.PI*2])assert.equal(relativeSide(b,a,angle),null);
});

test('Pilihan patokan tidak memutar lebih dari setengah putaran meski sudut awal jauh',()=>{
  for(let n=-32;n<=32;n++)for(const {angle} of options){
    const source=Math.PI*n/4;
    const next=nearbyAngle(source,angle);
    assert.ok(Math.abs(next-source)<=Math.PI+1e-12);
    assert.ok(Math.abs(Math.cos(next-angle)-1)<1e-12);
  }
});
