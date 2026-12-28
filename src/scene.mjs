// Dimensi hanya untuk ilustrasi. Titik tengah diambil dari katalog.
export function modelsFor(spec,places,toXY){
  if(!Array.isArray(spec)||spec.length!==2||new Set(spec.map(m=>m.id)).size!==2)
    throw Error('Perlu dua model berbeda');
  const models=spec.map(m=>{
    const point=places.find(p=>p.id===m.id);
    if(!point||!['ft-b','ft-d'].includes(m.id)||m.status!=='illustration'||
      ![m.floors,m.bays,m.width,m.depth,m.roof].every(n=>Number.isInteger(n)&&n>0&&n<100)||
      m.depth>=m.width||m.floors>6||!['projecting','gallery'].includes(m.facade))
      throw Error('Periksa dimensi, fasad dan ID model FT');
    const [x,y]=toXY(point);
    return {...m,x,y,label:point.properties.label};
  });
  const cx=(models[0].x+models[1].x)/2,cy=(models[0].y+models[1].y)/2;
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
