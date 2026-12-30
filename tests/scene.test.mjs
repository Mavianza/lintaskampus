import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ftYard,project,validate,search} from '../src/geo.mjs';
import {lookFrom,roofLayout,roofContains,roofTag,focusCamera,tagPosition,withLandmarks,modelsFor,cameraPoint,northAngle,zoomAt,homeView,baseOutline,fitOverview} from '../src/scene.mjs';
const load=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const catalog=validate(load('places.geojson'));
const estimates=load('landmarks.geojson');
const places=withLandmarks(catalog,estimates);
const build=spec=>modelsFor(spec,places,p=>project(p.geometry.coordinates));
const spec=load('ft.json');
test('Model mewarisi posisi pin tanpa koreksi visual',()=>{
  const [b,d]=build(spec);
  assert.ok(b.x>d.x&&b.y<d.y);
  assert.equal(Math.round(Math.hypot(b.x-d.x,b.y-d.y)),118);
});
test('Tolak model tanpa titik, berulang, terlalu tinggi atau tanpa label perkiraan',()=>{
  for(const change of [{id:'invalid'},{id:'ft-d'},{floors:120},{status:'verified'},{facade:'unknown'}])
    assert.throws(()=>build([{...spec[0],...change},...spec.slice(1)]));
});
test('Satu alas memuat ketiga tapak terlepas dari urutan masukan',()=>{
  const models=build(spec),shape=baseOutline(models);
  assert.deepEqual(shape,baseOutline([...models].reverse()));
  for(const [i,[x,y]] of shape.entries()){
    const [u,v]=shape[(i+1)%shape.length];
    for(const model of models)for(const [a,b] of baseOutline([model]))
      assert.ok((u-x)*(b-y)-(v-y)*(a-x)>=-1e-7);
  }
});
test('Ikhtisar memuat ketiga maket di delapan arah dalam batas viewport',()=>{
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

test('A di utara B hanya di jelajah, pusat pembanding B–D tidak berpindah',()=>{
  const models=build(spec);
  const [b,d,a]=models;
  assert.ok(a.y>b.y&&Math.abs(a.x-b.x)<3&&a.x>d.x&&a.y<d.y);
  assert.equal(catalog.length,11);
  assert.equal(places.length,12);
  for(const id of ['ft-a','ft-b','ft-d']){
    assert.deepEqual(build([...spec].reverse()).find(m=>m.id===id),models.find(m=>m.id===id));
    assert.deepEqual(search(places,id.replace('-',' ')).map(p=>p.id),[id]);
  }
  assert.equal(b.x+d.x,0);
  assert.equal(b.y+d.y,0);
});

test('Tolak perkiraan A yang menyerupai pin resmi, tertukar atau tanpa sumber',()=>{
  for(const change of [d=>delete d.license,d=>delete d.attribution,d=>d.features.push(d.features[0]),
    d=>d.features[0].properties.kind='reference',d=>delete d.features[0].properties.source,
    d=>d.features[0].geometry.coordinates.reverse(),d=>d.features[0].geometry.coordinates[1]=-8.59]){
    const altered=structuredClone(estimates);
    change(altered);
    assert.throws(()=>withLandmarks(catalog,altered));
  }
  assert.throws(()=>withLandmarks(places,estimates));
  assert.throws(()=>modelsFor(spec,catalog,p=>project(p.geometry.coordinates)));
});

test('Label yang berhimpit tetap terpisah dan punya garis penunjuk',()=>{
  const obstacles=[{left:0,top:0,right:320,bottom:65}];
  for(let i=0;i<3;i++){
    const pos=tagPosition(160,140,320,350,62,38,obstacles);
    assert.ok(pos);
    assert.equal(pos.linked,i>0);
    for(const r of obstacles){
      assert.ok(pos.rect.left>=r.right||pos.rect.right<=r.left||pos.rect.top>=r.bottom||pos.rect.bottom<=r.top);
    }
    obstacles.push(pos.rect);
  }
  assert.equal(tagPosition(800,120,320,350,62,38,[]),null);
});

test('Empat sisi setiap maket masuk bidang kamera, termasuk atap',()=>{
  for(const [w,h] of [[320,310],[390,475],[1024,704],[1366,704]]){
    const port={w,h,scale:w<=900?2.1:4,x:w/2+(w<=900?0:104),y:h/2+18};
    for(const m of build(spec))for(let k=0;k<4;k++){
      const v=focusCamera(m,k*Math.PI/2,.16,port);
      const cam={...v,scale:v.k*port.scale,x:port.x+v.x*port.scale,y:port.y+v.y*port.scale};
      for(const dx of [-1,1])for(const dy of [-1,1])for(const dz of [0,m.floors*4+m.roof]){
        const [x,y]=cameraPoint(cam,m.x+dx*(m.width/2+2),m.y+dy*(m.depth/2+2),dz);
        assert.ok(x>(w<=900?0:358)&&x<w-(w<=900?0:66));
        assert.ok(y>(w<=900?120:65)&&y<h-48);
      }
    }
  }
});

test('Arah halaman menatap pin B dari tenggara tanpa menambah titik di katalog',()=>{
  const b=project(catalog.find(f=>f.id==='ft-b').geometry.coordinates);
  const from=project(ftYard),angle=lookFrom(from,b);
  assert.ok(angle>-.76&&angle<-.74);
  const cam={x:0,y:0,pitch:.37,scale:1,angle};
  const [u,v]=cameraPoint(cam,...from),[x,y]=cameraPoint(cam,...b);
  assert.ok(Math.abs(u-x)<1e-7&&v>y);
  assert.ok(!places.some(p=>String(p.geometry.coordinates)===String(ftYard)));
  assert.throws(()=>lookFrom(b,b));
  assert.throws(()=>lookFrom([NaN,0],b));
});

test('A satu limasan, B empat tanpa tumpang tindih, D datar',()=>{
  for(const m of build(spec)){
    const roofs=roofLayout(m);
    assert.equal(roofs.length,m.id==='ft-b'?4:1);
    const eaves=m.id==='ft-d'?.7:1.6;
    for(const [i,r] of roofs.entries()){
      assert.equal(r.flat,m.id==='ft-d');
      assert.equal(r.peak,m.floors*4+m.roof);
      assert.equal(Math.abs(r.x)+r.u,m.width/2+eaves);
      assert.equal(Math.abs(r.y)+r.v,m.depth/2+eaves);
      for(const t of roofs.slice(0,i))
        assert.ok(Math.abs(r.x-t.x)>=r.u+t.u||Math.abs(r.y-t.y)>=r.v+t.v);
    }
  }
  assert.throws(()=>build([{...spec[0],roof:1},...spec.slice(1)]));
});

test('Proyeksi atas menjaga ukuran tapak dan seluruh atap di delapan putaran',()=>{
  for(const [w,h] of [[320,302],[390,481],[768,661],[901,617],[1366,704]]){
    const small=w<=900;
    const port={w,h,scale:small?Math.min((w-28)/132,(h-120)/135):Math.min((w-235)/220,(h-116)/118),
      x:w/2+(small?0:Math.min(104,w*.09)),y:h/2+18};
    for(const m of build(spec))for(let i=0;i<8;i++){
      const v=focusCamera(m,i*Math.PI/4,1,port);
      const cam={...v,scale:v.k*port.scale,x:port.x+v.x*port.scale,y:port.y+v.y*port.scale};
      for(const r of roofLayout(m))for(const e of [-r.u,r.u])for(const n of [-r.v,r.v]){
        const p=[m.x+r.x+e,m.y+r.y+n];
        const [x,y]=cameraPoint(cam,...p,r.peak);
        assert.deepEqual([x,y],cameraPoint(cam,...p,0));
        assert.ok(x>(small?0:358)&&x<w-(small?0:76)&&y>(small?120:67)&&y<h-(small?57:0),
          JSON.stringify({w,h,i,model:m.id,x,y}));
      }
    }
  }
});

test('Label atap menghindari kontrol dan menyerahkan layar sempit ke tata letak biasa',()=>{
  const model={x:0,y:0,width:56,depth:30};
  const cam={x:225,y:120,pitch:1,angle:0,scale:2};
  const a=roofTag(cam,model,500,300,70,38,[]);
  assert.ok(a.rect.left>cam.x+58&&a.anchor[0]===cam.x+59.2);
  const b=roofTag(cam,model,500,300,70,38,[a.rect]);
  assert.ok(b.rect.right<cam.x-58&&b.anchor[0]===cam.x-59.2);
  assert.equal(roofTag(cam,model,500,300,70,38,[a.rect,b.rect]),null);
  assert.equal(roofTag({...cam,scale:5,x:160},model,320,300,70,38,[]),null);
});

test('Ketukan di sudut atap setelah rotasi dan zoom terpisah dari ketukan di halaman',()=>{
  for(const m of build(spec))for(let i=0;i<8;i++)for(const scale of [.8,4]){
    const cam={x:230,y:215,angle:i*Math.PI/4,scale,pitch:1};
    for(const sign of [-1,1]){
      const edge=m.x+sign*m.width/2;
      const y=m.y+sign*m.depth/2;
      assert.ok(roofContains(cam,m,...cameraPoint(cam,edge,y)));
      assert.ok(!roofContains(cam,m,...cameraPoint(cam,edge+sign*2,y)));
      assert.ok(!roofContains(cam,m,...cameraPoint(cam,m.x,y+sign*2)));
    }
  }
});
