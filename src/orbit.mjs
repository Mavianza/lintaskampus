// Sumbu sama dengan cameraPoint. Kamera berputar mengitari satu maket di (0,0).
export function orbitPoint(cam,x,y,z=0){
  const u=x*cam.c-y*cam.s,v=x*cam.s+y*cam.c,dz=z-cam.aim;
  const depth=cam.radius+v*cam.cosTilt-dz*cam.pitch;
  const scale=cam.scale*cam.radius/depth;
  return [cam.x+u*scale,cam.y-(v*cam.pitch+dz*cam.cosTilt)*scale,scale];
}

export function orbitFrame(m,angle,lift,width,height){
  if(![width,height,angle,lift].every(Number.isFinite)||Math.min(width,height)<=0)
    throw Error('Bidang dan sudut kamera tidak valid');
  const a=m.width/2,b=m.depth/2,high=4*m.floors+m.roof;
  // Di luar seluruh alas dan vegetasi agar bidang dekat tidak memotong gambar.
  const radius=Math.max(Math.hypot(a+14,b+14)+10,1.24*m.width);
  const aim=high*.42;
  const low=Math.asin((1.65-aim)/radius);
  const tilt=low+(Math.PI/3-low)*Math.max(0,Math.min(1,lift));
  const pitch=Math.sin(tilt),cosTilt=Math.cos(tilt);
  const c=Math.cos(angle),s=Math.sin(angle);
  const cam={x:0,y:0,angle,pitch,cosTilt,c,s,radius,aim,scale:1,
    eye:[-s*radius*cosTilt,-c*radius*cosTilt,aim+radius*pitch]};
  // Bingkai dinding, tepi atap dan bubungan. Hindari zoom mendadak di sisi pendek.
  const extent=[];
  for(const i of [-1,1])for(const j of [-1,1]){
    for(const z of [0,high])
      extent.push(orbitPoint(cam,i*(a+1.6),j*(b+1.6),z));
    extent.push(orbitPoint(cam,i*(a+3),j*6,4.6));
  }
  const xs=extent.map(p=>p[0]),ys=extent.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),bottom=Math.max(...ys);
  cam.scale=Math.min(width*.88/(r-l),height*.78/(bottom-t),width*.97/m.width);
  cam.x=width/2-cam.scale*(r+l)/2;
  cam.y=height*.5-cam.scale*(t+bottom)/2;
  cam.horizon=cam.y-cam.scale*radius*pitch/cosTilt;
  return cam;
}

export function orbitSide(angle){
  const sectors=['selatan','barat daya','barat','barat laut','utara','timur laut','timur','tenggara'];
  return sectors[(Math.round(angle*4/Math.PI)%8+8)%8];
}

export function orbitDrag(start,dx,dy,width,height){
  if(![dx,dy,width,height].every(Number.isFinite)||width<=0||height<=0)return start;
  const angle=start.angle+dx*Math.PI/Math.max(210,width*.66);
  const lift=Math.max(0,Math.min(1,start.lift+dy/Math.max(140,height*.6)));
  return {angle,lift};
}

// Nama patokan hanya melekat di sudut yang sesuai, bukan di seluruh sektor angin.
export function orbitBearing(bearings,id,{angle,lift}){
  if(lift!==0)return null;
  return bearings.find(b=>b.id===id&&Math.cos(angle-b.angle)>1-1e-10)??null;
}
