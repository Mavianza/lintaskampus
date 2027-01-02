// Alamat setelah "#" menggambarkan layar, agar bisa dibagikan dan dimuat ulang. Ikhtisar = kosong.
function degrees(angle,precision){
  const value=((angle*180/Math.PI)%360+360)%360;
  return Number(value.toFixed(precision))%360;
}

export function encodeLink(s){
  if(s.orbit){
    const {id,angle,lift}=s.orbit;
    // Sudut halaman harus tetap cocok dengan patokan setelah tautan dibuka.
    return ['keliling',id,degrees(angle,5),Number((lift*100).toFixed(5))].join('/');
  }
  if(s.places)return ['lokasi',...s.places.filter(Boolean)].join('/');
  if(s.code)return ['lantai',s.code,s.level,s.room||s.block].filter(Boolean).map(encodeURIComponent).join('/');
  if(s.tour)return 'tur';
  if(s.focus)return [s.focus,degrees(s.angle,1),Math.round(s.pitch*100)].join('/');
  return s.pitch===1?'atas':'';
}

// Tautan datang dari luar: apa pun yang tidak dikenal menghasilkan null (ikhtisar).
export function decodeLink(hash,{models,wings,places}){
  let parts;
  try{parts=hash.replace(/^#/,'').split('/').map(decodeURIComponent)}catch{return null}
  const [head,a,b,c]=parts;
  if(head==='keliling'){
    if(parts.length!==4||!models.some(m=>m.id===a))return null;
    if(![b,c].every(n=>/^\d{1,3}(?:\.\d{1,5})?$/.test(n))||Number(b)>=360||Number(c)>100)return null;
    return {orbit:{id:a,angle:Number(b)*Math.PI/180,lift:Number(c)/100}};
  }
  if(head==='atas'||head==='tur')return parts.length===1?{[head==='tur'?'tour':'top']:true}:null;
  if(head==='lokasi'){
    const ids=parts.slice(1);
    return ids.length>=1&&ids.length<=2&&ids.every(id=>places.some(p=>p.id===id))?{places:ids}:null;
  }
  if(head==='lantai'){
    const level=Number(b);
    const floor=wings.find(w=>w.code===a)?.floors[level-1];
    if(!floor||parts.length>4)return null;
    const block=floor.blocks?.find(x=>x.id===c||x.rooms?.includes(c));
    const room=(floor.rooms||block?.rooms||[]).includes(c)?c:undefined;
    if(c&&!room&&!block)return null;
    return {code:a,level,block:block?.id,room};
  }
  if(!models.some(m=>m.id===head))return null;
  if(parts.length===1)return {focus:head};
  const angle=Number(a),pitch=Number(b)/100;
  if(parts.length!==3||!a||!b||!(angle>=0&&angle<=360)||!(pitch>=.16&&pitch<=1))return null;
  return {focus:head,angle:angle*Math.PI/180,pitch};
}
