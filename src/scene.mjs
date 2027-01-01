// Tambahan ini hanya untuk jelajah, terpisah dari katalog titik resmi.
export function withLandmarks(places,data){
  const f=data?.features?.[0],p=f?.properties,c=f?.geometry?.coordinates;
  if(data?.type!=='FeatureCollection'||!Array.isArray(data.features)||data.features.length!==1||
      data.attribution!=='© OpenStreetMap contributors'||data.license!=='https://opendatacommons.org/licenses/odbl/1-0/'||
      f?.type!=='Feature'||f.id!=='ft-a'||places.some(a=>a.id===f.id)||
      p?.kind!=='estimate'||p.source!=='https://www.openstreetmap.org/way/177273023'||
      ![p.name,p.label,p.aliases].every(s=>typeof s==='string'&&s.trim())||
      f.geometry?.type!=='Point'||!Array.isArray(c)||c.length!==2||!c.every(Number.isFinite)||
      Math.abs(c[0]-116.09728)>.0005||Math.abs(c[1]+8.58716)>.0004)
    throw Error('Periksa titik perkiraan A, sumber dan atribusi');
  return [...places,f];
}

// Dimensi hanya untuk ilustrasi. Pertahankan pusat kamera pembanding B–D.
export function modelsFor(spec,places,toXY){
  if(!Array.isArray(spec)||spec.length!==3||new Set(spec.map(m=>m.id)).size!==3)
    throw Error('Perlu tiga model berbeda');
  const models=spec.map(m=>{
    const point=places.find(p=>p.id===m.id);
    if(!point||!['ft-a','ft-b','ft-d'].includes(m.id)||m.status!=='illustration'||
      ![m.floors,m.bays,m.width,m.depth,m.roof].every(n=>Number.isInteger(n)&&n>0&&n<100)||
      m.depth>=m.width||m.floors>6||m.roof<2||m.facade!==({'ft-a':'portico','ft-b':'projecting','ft-d':'gallery'})[m.id])
      throw Error('Periksa dimensi, fasad dan ID model FT');
    const [x,y]=toXY(point);
    return {...m,x,y,label:point.properties.label};
  });
  const b=models.find(m=>m.id==='ft-b'),d=models.find(m=>m.id==='ft-d');
  const cx=(b.x+d.x)/2,cy=(b.y+d.y)/2;
  return models.map(m=>({...m,x:m.x-cx,y:m.y-cy}));
}
// Selubung cembung alas maket. Tepi alas tidak mewakili batas lahan kampus.
export function baseOutline(models){
  const points=models.flatMap(({x,y,width,depth})=>{
    const a=width/2+13,b=depth/2+13,r=5;
    return [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]]
      .map(([u,v])=>[x+u,y+v]);
  }).sort(([x,y],[u,v])=>x-u||y-v);
  const cross=([x,y],[u,v],[i,j])=>(u-x)*(j-y)-(v-y)*(i-x);
  function edge(vertices){
    const chain=[];
    for(const p of vertices){
      while(chain.length>1&&cross(chain.at(-2),chain.at(-1),p)<=0)chain.pop();
      chain.push(p);
    }
    return chain.slice(0,-1);
  }
  return edge(points).concat(edge([...points].reverse()));
}
export function cameraPoint(cam,x,y,z=0){
  const c=Math.cos(cam.angle),s=Math.sin(cam.angle);
  return [(x*c-y*s)*cam.scale+cam.x,
    (-(x*s+y*c)*cam.pitch-z*Math.sqrt(1-cam.pitch**2))*cam.scale+cam.y];
}
// Sudut nol melihat ke utara, sudut positif menempatkan kamera di barat.
export function lookFrom([east,north],[x,y]){
  const dx=east-x,dy=north-y;
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Math.hypot(dx,dy))
    throw Error('Arah pandang memerlukan dua titik berbeda');
  return Math.atan2(-dx,-dy);
}

function roofExtent(m){
  const margin=m.id==='ft-d'?.7:1.6;
  return [m.width/2+margin,m.depth/2+margin];
}

// Balik rotasi kamera agar seluruh bidang atap bisa disentuh dari atas.
export function roofContains(cam,m,x,y){
  const [cx,cy]=cameraPoint(cam,m.x,m.y);
  const dx=(x-cx)/cam.scale,dy=(cy-y)/cam.scale;
  const c=Math.cos(cam.angle),s=Math.sin(cam.angle);
  const [a,b]=roofExtent(m);
  return Math.abs(dx*c+dy*s)<=a && Math.abs(dy*c-dx*s)<=b;
}

// Interpretasi Gambar 3 JEITECH. Pusat tiap atap dalam koordinat lokal maket.
export function roofLayout(m){
  const flat=m.id==='ft-d',n=m.id==='ft-b'?2:1;
  const [a,b]=roofExtent(m);
  const u=a/n,v=b/n;
  const peak=m.floors*4+m.roof;
  const patches=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)
    patches.push({x:(2*i+1-n)*u,y:(2*j+1-n)*v,u,v,flat,peak});
  return patches;
}
// Sisakan ruang untuk pencarian di atas dan tombol kamera di bawah layar ponsel.
export function fitOverview(view,models,outline,{w,h,x,y,scale}){
  const cam={angle:view.angle,pitch:view.pitch,x:0,y:0,scale:1};
  const small=w<=900;
  const limit=(value,space)=>Math.max(1,space)/Math.max(Math.abs(value),1);
  for(const [east,north] of outline){
    const [u,v]=cameraPoint(cam,east,north,-3);
    const edge=u<0?x-10:w-x-(small?10:67);
    scale=Math.min(scale,limit(u,edge),limit(v,v<0?y-48:h-y-(small?62:25)));
  }
  for(const m of models){
    const [u,v]=cameraPoint(cam,m.x,m.y,m.floors*4+m.roof);
    scale=Math.min(scale,limit(u,Math.min(x,w-x)-40),limit(v,v<0?y-128:h-y-65));
  }
  return scale;
}
export function northAngle(cam){
  return Math.atan2(-Math.sin(cam.angle),Math.cos(cam.angle)*cam.pitch)*180/Math.PI;
}
export function homeView(narrow){
  return {angle:(narrow?-9:32)*Math.PI/180,pitch:narrow?.64:.52,k:1,x:0,y:0,focus:''};
}
export function zoomAt(view,multiplier,dx,dy){
  const k=Math.max(.65,Math.min(4,view.k*multiplier)),ratio=k/view.k;
  return {...view,k,x:dx+(view.x-dx)*ratio,y:dy+(view.y-dy)*ratio};
}

function overlapsTag(rect,obstacles){
  return obstacles.some(r=>r.left<rect.right+5&&r.right>rect.left-5&&
    r.top<rect.bottom+5&&r.bottom>rect.top-5);
}

// Di tampak atas, dahulukan sisi kosong di luar atap. Garis berhenti di tepi maket.
export function roofTag(cam,m,w,h,width,height,obstacles){
  const [x,y]=cameraPoint(cam,m.x,m.y);
  if(x<0||x>w||y<0||y>h)return null;
  const c=Math.abs(Math.cos(cam.angle)),s=Math.abs(Math.sin(cam.angle));
  const [a,b]=roofExtent(m);
  const extent=(a*c+b*s)*cam.scale;
  const edge=Math.min(a/c,b/s)*cam.scale;
  const sign=x<w/2?1:-1;
  for(const dir of [sign,-sign]){
    const u=x+dir*(extent+16+width/2);
    const rect={left:u-width/2,right:u+width/2,top:y-height/2,bottom:y+height/2};
    if(rect.left<5||rect.right>w-5||rect.top<5||rect.bottom>h-5||overlapsTag(rect,obstacles))continue;
    return {u,v:rect.bottom,rect,linked:true,anchor:[x+dir*edge,y]};
  }
  return null;
}

// Setiap label punya ruang sentuh sendiri. Geser yang bertabrakan dengan kontrol.
export function tagPosition(x,y,w,h,width,height,obstacles){
  if(x<0||x>w||y<0||y>h)return null;
  const left=Math.max(width/2+5,Math.min(w-width/2-5,x));
  for(const dy of [0,-28,-54,28,58,88,-84,118]){
    for(const dx of [0,-width-9,width+9,-width*1.6,width*1.6]){
      const u=left+dx,v=y-16+dy;
      const rect={left:u-width/2,right:u+width/2,top:v-height,bottom:v+9};
      if(rect.left<4||rect.right>w-4||rect.top<4||rect.bottom>h-4)continue;
      if(!overlapsTag(rect,obstacles))
        return {u,v,rect,linked:Math.abs(u-x)>2||dy!==0};
    }
  }
  return null;
}

// Sesuaikan skala terhadap lebar dan tinggi proyeksi dinding serta atap.
export function focusCamera(m,angle,pitch,port){
  const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
  const across=m.width*c+m.depth*s+8;
  const deep=m.width*s+m.depth*c+8;
  const high=m.floors*4+m.roof;
  const small=port.w<=900;
  const areaWidth=small?port.w-28:port.w-440;
  const areaHeight=port.h-(small?195:145);
  const projectedHeight=deep*pitch+high*Math.sqrt(1-pitch**2);
  const scale=Math.min(4*port.scale,areaWidth/across,areaHeight/(projectedHeight+2));
  const k=Math.max(.65,scale/port.scale);
  const [x,y]=cameraPoint({angle,pitch,scale:k,x:0,y:0},m.x,m.y,high/2);
  return {x:-x+(small?0:50/port.scale),y:-y+(small?19:0)/port.scale,k,angle,pitch,focus:m.id};
}

// Tampak tegak memakai sumbu dan tinggi yang sama dengan drawModel.
// Kamera dibatasi pada empat normal dinding supaya tingkat tak saling menutupi.
export function facadeSide(view){
  if(view.pitch===1)return 0;
  return (Math.round(view.angle/(Math.PI/2))%4+4)%4;
}

export function facadeFrame(model,side,width,height){
  const elevation=4*model.floors+model.roof;
  const across=side%2?model.depth:model.width;
  const scale=Math.min((width-58)/(across+4),(height-18)/elevation);
  const x=width/2+10,y=(height+elevation*scale)/2;
  return {
    cam:{x,y,angle:side*Math.PI/2,pitch:0,scale},
    left:x-scale*across/2,right:x+scale*across/2,
    bottom:y-.65*scale,step:4*scale,count:model.floors
  };
}

// Batas dua tingkat masuk ke tingkat atas. Atap dan kaki bangunan diabaikan.
export function levelAt(frame,x,y){
  if(!frame||x<frame.left||x>frame.right)return null;
  // Tepi atap menutup 0,20 satuan teratas dari dinding.
  if(y<frame.bottom-frame.step*frame.count+.2*frame.cam.scale)return null;
  const level=1+Math.floor((frame.bottom-y)/frame.step);
  return level>=1&&level<=frame.count?level:null;
}
