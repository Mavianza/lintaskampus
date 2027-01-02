// Alamat setelah "#" menggambarkan layar, agar bisa dibagikan dan dimuat ulang. Ikhtisar = kosong.
export function encodeLink(s){
  if(s.places)return ['lokasi',...s.places.filter(Boolean)].join('/');
  if(s.code)return ['lantai',s.code,s.level,s.room||s.block].filter(Boolean).map(encodeURIComponent).join('/');
  if(s.tour)return 'tur';
  if(s.focus){
    const degrees=((s.angle*180/Math.PI)%360+360)%360;
    return [s.focus,Number(degrees.toFixed(1)),Math.round(s.pitch*100)].join('/');
  }
  return s.pitch===1?'atas':'';
}

// Tautan datang dari luar: apa pun yang tidak dikenal menghasilkan null (ikhtisar).
export function decodeLink(hash,{models,wings,places}){
  let parts;
  try{parts=hash.replace(/^#/,'').split('/').map(decodeURIComponent)}catch{return null}
  const [head,a,b,c]=parts;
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
