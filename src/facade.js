// Kamera di sini hanya untuk membaca tingkat. Posisi jelajah tetap disimpan oleh explore.
function drawElevation(canvas,model,side,level){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w<60||h<20)return null;
  const dpr=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(w*dpr);
  canvas.height=Math.round(h*dpr);
  const ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/w,canvas.height/h);
  const frame=facadeFrame(model,side,w,h);
  const {cam,left,right,bottom,step}=frame;

  // Garis tanah ilustrasi, tanpa menggambar jalur atau titik akses.
  ctx.fillStyle='#bed3a3';
  ctx.fillRect(0,cam.y-2,w,h);
  ctx.beginPath();
  ctx.ellipse(cam.x,cam.y+1,(right-left)*.64,4,0,0,Math.PI*2);
  ctx.fillStyle='#27442452';
  ctx.fill();
  drawModel(ctx,cam,{...model,x:0,y:0});

  const trim=level===model.floors ? .2*cam.scale : 0;
  const top=bottom-level*step+trim;
  ctx.fillStyle='#c7fa733b';
  ctx.fillRect(left,top,right-left,step-trim);
  ctx.strokeStyle='#153d35';ctx.lineWidth=5;
  ctx.strokeRect(left,top,right-left,step-trim);
  ctx.strokeStyle='#c7fa73';ctx.lineWidth=2.5;
  ctx.strokeRect(left,top,right-left,step-trim);
  const mid=top+(step-trim)/2;
  ctx.fillStyle='#103531';
  ctx.beginPath();
  ctx.roundRect(left-34,mid-12,25,24,6);
  ctx.fill();ctx.beginPath();
  ctx.moveTo(left-11,mid-6);ctx.lineTo(left-3,mid);ctx.lineTo(left-11,mid+6);
  ctx.fill();
  ctx.fillStyle='#e7ffb8';
  ctx.font='bold 14px Arial,sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(level,left-21.5,mid+.5);
  return frame;
}

function facadeControls(models,wings,onOpen){
  const dialog=$('elevation'),sides=$('faceSides'),list=$('storeys'),art=$('elevationArt');
  let model,wing,side,level,frame,queryRoom;
  function draw(){
    if(dialog.open)frame=drawElevation(art,model,side,level);
  }
  new ResizeObserver(draw).observe(art);
  function select(next){
    level=next;
    const floor=wing.floors[level-1];
    for(const row of list.children)row.ariaPressed=String(Number(row.dataset.floor)===level);
    const output=$('roomList');
    output.replaceChildren();
    if(floor.rooms){
      const source=document.createElement('strong');
      source.textContent='Kode ruang di Prasarana UNRAM';
      output.append(source);
      for(const room of floor.rooms){
        const item=document.createElement(room===queryRoom?'mark':'span');
        item.textContent=room;
        output.append(item);
      }
    }else output.textContent=floor.note;
    $('openPlan').textContent='Buka skema lantai '+level;
    draw();
  }
  function look(n){
    side=n;
    for(const [i,b] of [...sides.children].entries())b.ariaPressed=String(n===i);
    draw();
  }
  for(const [i,b] of [...sides.children].entries()){
    b.onclick=()=>look(i);
    b.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      look((i+(e.key==='ArrowRight'?1:3))%4);
      sides.children[side].focus();
    };
  }
  function at(e){
    const rect=art.getBoundingClientRect();
    return levelAt(frame,e.clientX-rect.left,e.clientY-rect.top);
  }
  art.onmousemove=e=>art.style.cursor=at(e)?'pointer':'default';
  art.onclick=e=>{
    const hit=at(e);
    if(hit)select(hit);
  };
  $('closeFace').onclick=()=>dialog.close();
  $('openPlan').onclick=()=>{
    const room=wing.floors[level-1].rooms?.includes(queryRoom)?queryRoom:undefined;
    dialog.close();
    onOpen(wing.code,level,room);
  };
  return (target,layer)=>{
    const id=layer?'ft-'+layer.code.toLowerCase():target.focus;
    model=models.find(m=>m.id===id);
    if(!model)return;
    wing=wings.find(w=>w.code===id.slice(-1).toUpperCase());
    queryRoom=layer?.room;
    $('faceTitle').textContent='Fasad Gedung '+wing.code;
    $('faceLimit').textContent='Ilustrasi nonresmi. Sorotan menunjukkan tingkat saja.'+
      (wing.code==='D'?' Label D dan C berbeda di peta. Cek papan gedung.':' Letak ruang dan pintu belum dipastikan.');
    list.replaceChildren();
    for(let i=model.floors;i>0;i--){
      const button=document.createElement('button'),num=document.createElement('span');
      button.dataset.floor=i;
      num.textContent='Lt. '+i;
      button.append(num,wing.floors[i-1].label);
      button.onclick=()=>select(i);
      button.onkeydown=e=>{
        if(!['ArrowUp','ArrowDown'].includes(e.key))return;
        e.preventDefault();
        const next=e.key==='ArrowUp'?button.previousElementSibling:button.nextElementSibling;
        if(next){next.focus();next.click()}
      };
      list.append(button);
    }
    look(target.focus===id?facadeSide(target):0);
    select(layer?.level||1);
    dialog.showModal();
    draw();
    list.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    dialog.scrollTop=0;
  };
}
