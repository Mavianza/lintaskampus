function bearingGuide(models,options,current,visitBearing){
  const dialog=$('guideDialog'),form=$('guideForm'),controls=$('choices');
  const ab=models.filter(m=>m.id==='ft-a'||m.id==='ft-b');
  const inputs=options.map(o=>{
    const row=document.createElement('label'),input=document.createElement('input');
    input.type='radio';input.name='bearing';input.value=o.key;
    const side=document.createElement('span');
    side.textContent=ab.find(m=>m.id===o.id).label+' · '+o.side;
    row.append(input,o.label,side);
    controls.append(row);
    return input;
  });
  function selection(){
    return options.find(o=>o.key===form.elements.bearing.value);
  }
  function preview(){
    const o=selection();
    const target=ab.find(m=>m.id===o.id),other=ab.find(m=>m!==target);
    drawBearing($('dial'),ab,target,o.angle);
    const direction=relativeSide(target,other,o.angle);
    $('relation').textContent=direction?
      'Saat menghadap '+target.label+', Gedung '+other.label.slice(-1)+' ada di '+direction+'mu.':
      'Kamera menghadap '+target.label+' dari '+o.side+'.';
    $('reference').textContent=o.source+' · Arah perkiraan. Akses saat ini belum terverifikasi.';
    $('applyBearing').firstElementChild.textContent='Lihat '+target.label+' dari '+o.side;
  }
  $('guide').onclick=()=>{
    const view=current();
    const same=options.find(o=>o.id===view.focus&&view.pitch!==1&&Math.cos(o.angle-view.angle)>.999999);
    const selected=same||options.find(o=>o.id===view.focus)||options[0];
    const input=inputs[options.indexOf(selected)];
    input.checked=true;
    preview();
    dialog.showModal();
    input.focus({preventScroll:true});
    dialog.scrollTop=0;
  };
  controls.onchange=preview;
  $('dismissGuide').onclick=()=>dialog.close();
  form.onsubmit=e=>{
    e.preventDefault();
    const chosen=selection();
    dialog.close();
    visitBearing(chosen);
  };
}

// Utara tetap di atas. Titik kamera diletakkan pada lingkaran, bukan pada peta kampus.
function drawBearing(canvas,models,target,angle){
  const ctx=canvas.getContext('2d');
  ctx.setTransform(2,0,0,2,408,340);
  ctx.clearRect(-204,-170,408,340);
  ctx.save();
  ctx.fillStyle='#f7faf1';ctx.strokeStyle='#8cac96';
  ctx.beginPath();ctx.arc(0,0,127,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.save();
  for(let i=0;i<48;i++){
    ctx.lineWidth=i%6?1:2;
    ctx.beginPath();ctx.moveTo(0,127);ctx.lineTo(0,i%6?122:116);ctx.stroke();
    ctx.rotate(Math.PI/24);
  }
  ctx.restore();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 18px Arial,sans-serif';
  ctx.fillStyle='#275448';
  ctx.fillText('Barat',-165,0);ctx.fillText('Timur',165,0);
  ctx.fillText('Utara',0,-149);ctx.fillText('Selatan',0,149);
  ctx.save();
  ctx.rotate(angle);
  ctx.beginPath();ctx.moveTo(0,104);ctx.lineTo(-40,0);ctx.lineTo(40,0);ctx.closePath();
  ctx.fillStyle='#ffd394';ctx.fill();
  ctx.restore();
  const scale=1.36;
  const cam={x:-target.x*scale,y:target.y*scale,angle:0,scale,pitch:1};
  for(const m of models){
    const [[x,y]]=drawModel(ctx,cam,m);
    ctx.beginPath();ctx.roundRect(x-24,y-13,48,26,6);
    ctx.fillStyle=m===target?'#103531':'#fffefa';ctx.fill();
    ctx.fillStyle=m===target?'#dcff9b':'#103531';
    ctx.font='bold 17px Arial,sans-serif';ctx.fillText(m.label,x,y+1);
  }
  ctx.rotate(angle);
  ctx.strokeStyle='#9c3c15';ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(0,99);ctx.lineTo(0,63);ctx.moveTo(-8,71);ctx.lineTo(0,63);
  ctx.lineTo(8,71);ctx.stroke();
  ctx.beginPath();ctx.arc(0,104,10,0,Math.PI*2);
  ctx.fillStyle='#b74118';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='white';ctx.stroke();
  ctx.restore();
}
