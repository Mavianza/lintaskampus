// Dimensi hanya untuk ilustrasi. Titik tengah diambil dari katalog.
export function modelsFor(spec,places,toXY){
  if(!Array.isArray(spec)||spec.length!==2||new Set(spec.map(m=>m.id)).size!==2)
    throw Error('Perlu dua model berbeda');
  const models=spec.map(m=>{
    const point=places.find(p=>p.id===m.id);
    if(!point||!['ft-b','ft-d'].includes(m.id)||m.status!=='illustration'||
      ![m.floors,m.bays,m.width,m.depth,m.roof].every(n=>Number.isInteger(n)&&n>0&&n<100)||
      m.depth>=m.width||m.floors>6) throw Error('Periksa dimensi dan ID model FT');
    const [x,y]=toXY(point);
    return {...m,x,y,label:point.properties.label};
  });
  const cx=(models[0].x+models[1].x)/2,cy=(models[0].y+models[1].y)/2;
  return models.map(m=>({...m,x:m.x-cx,y:m.y-cy}));
}
export function cameraPoint(cam,x,y,z=0){
  const c=Math.cos(cam.angle),s=Math.sin(cam.angle);
  return [(x*c-y*s)*cam.scale+cam.x,
    (-(x*s+y*c)*cam.pitch-z*Math.sqrt(1-cam.pitch**2))*cam.scale+cam.y];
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
