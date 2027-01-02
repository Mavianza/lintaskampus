// Latar ilustrasi mengikuti cakrawala proyeksi. Tidak ada foto atau ubin peta.
function orbitBackdrop(ctx,cam,w,h){
  const line=cam.horizon;
  const edge=Math.min(h,Math.max(0,line));
  const span=Math.min(w,h*1.8);
  const sky=ctx.createLinearGradient(0,0,0,Math.max(1,edge));
  sky.addColorStop(0,'#78bdd9');
  sky.addColorStop(.68,'#cae6eb');
  sky.addColorStop(1,'#fff3d5');
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,w,edge+1);
  const ground=ctx.createLinearGradient(0,edge,0,h+1);
  ground.addColorStop(0,line<0?'#a0bf84':'#dbe5b3');
  ground.addColorStop(.6,'#accb79');
  ground.addColorStop(1,'#78a05f');
  ctx.fillStyle=ground;
  ctx.fillRect(0,edge,w,h);
  let seed=1201;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const wrap=(t,size)=>((t%size)+size)%size;
  if(line>0){
    const turn=cam.angle/(2*Math.PI);
    for(let i=0;i<9;i++){
      const x=wrap((rand()+turn)*(w+span*.6),w+span*.6)-span*.3,y=rand()*line*.6;
      ctx.beginPath();
      for(let j=0;j<22;j++){
        const u=rand()-.5,r=(.02+.06*rand())*(1-Math.abs(u)*1.5)*span;
        ctx.moveTo(x+u*span*.38,y);
        ctx.ellipse(x+u*span*.38,y,r*1.6,r*.64,0,0,Math.PI*2);
      }
      const cloud=ctx.createLinearGradient(x,y-span*.06,x,y+span*.036);
      cloud.addColorStop(0,'#fffef497');cloud.addColorStop(1,'#fffef40a');
      ctx.fillStyle=cloud;ctx.fill();
    }
    for(let j=0;j<3;j++){
      const color=['#90b7a2','#679577','#447a59'][j];
      const count=70-j*12;
      ctx.fillStyle=color;
      ctx.beginPath();
      for(let i=0;i<count;i++){
        const x=wrap((i/count+turn)*(w+span*.14),w+span*.14)-span*.07;
        const r=(.012+rand()*.024)*span;
        const y=line-r*(1.6-.52*j);
        ctx.rect(x-r*.58,y,1.16*r,line-y);
        for(let c=0;c<8;c++){
          const u=x+(rand()-.5)*1.65*r,v=y-r*rand()*.75;
          ctx.moveTo(u,v);ctx.arc(u,v,r*(.42+.27*rand()),0,Math.PI*2);
        }
      }
      ctx.fill();
    }
  }
  // Pola tanah tetap pada koordinat model saat kamera naik.
  seed=933;
  const area=cam.radius*.99;
  for(let i=0;i<1600;i++){
    const x=(rand()*2-1)*area,y=(rand()*2-1)*area,k=rand();
    if(Math.hypot(x,y)>area)continue;
    const [u,v,s]=orbitPoint(cam,x,y);
    if(v>h+3||v<0||u<-10||u>w+10||s>cam.scale*14)continue;
    ctx.fillStyle=k<.5?'#4f874821':'#effab738';
    ctx.beginPath();
    ctx.ellipse(u,v,s*(.09+.32*k),s*.09*(.3+Math.abs(cam.pitch)),0,0,Math.PI*2);
    ctx.fill();
    if(s>cam.scale*1.6&&k>.3){
      ctx.beginPath();
      ctx.moveTo(u-s*.1,v-s*.1);
      ctx.lineTo(u,v-s*.03);ctx.lineTo(u,v-s*.17);
      ctx.lineTo(u+s*.04,v-s*.04);ctx.lineTo(u+s*.15,v-s*.12);
      ctx.lineTo(u+s*.05,v);ctx.lineTo(u-s*.04,v);ctx.fill();
    }
  }
}

function orbitControls(models,bearings,onApply,sync){
  const dialog=$('orbitDialog'),canvas=$('orbitArt'),ctx=canvas.getContext('2d');
  const choices=[...$('orbitChoices').children];
  const yardAngle=bearings.find(b=>b.key==='halaman').angle;
  const menu=$('orbitBearing');
  for(const b of bearings)menu.add(new Option(b.label+' · FT '+b.id.slice(-1).toUpperCase(),b.key));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let id,initial,view,drag,animation,target,scheduled,applied;

  function caption(){
    const side=orbitSide(view.angle);
    const code=id.slice(-1).toUpperCase();
    const aerial=view.lift===1;
    const hints={
      A:'Tiga tingkat dan satu atap memanjang. Letak A masih perkiraan.',
      B:aerial?'Empat bagian atap diperkirakan dari peta studi 2024.':
        'Cari tiga tonjolan di sisi panjang B.',
      D:'Atap datar. Arsip UNRAM menyebut D, OSM menandai C di dekatnya.'
    };
    const match=orbitBearing(bearings,id,view);
    const key=match?.key||'';
    const selection=target?(orbitBearing(bearings,id,target)?.key||''):key;
    if(menu.value!==selection)menu.value=selection;
    if(key==='pos')hints.B='Sisi dekat pos menurut studi 2023. A ada di kananmu.';
    if(key==='motor')hints.B='Sisi parkir motor menurut studi 2023. A ada di kirimu.';
    if(key==='halaman')hints.B='Arah pandang dari halaman depan FT menurut studi 2024.';
    if(key==='mobil')hints.A='Sisi parkir mobil menurut studi 2023. Letak A perkiraan.';
    const title='Gedung '+code+' dari '+side;
    if($('orbitTitle').textContent!==title)$('orbitTitle').textContent=title;
    if($('orbitCue').textContent!==hints[code])$('orbitCue').textContent=hints[code];
    $('orbitDot').setAttribute('transform','rotate('+view.angle*180/Math.PI+')');
    for(const b of choices)b.ariaPressed=String(b.dataset.model===id);
    $('eyeLevel').ariaPressed=String(view.lift===0);
    $('aerial').ariaPressed=String(aerial);
  }
  function draw(){
    scheduled=0;
    if(!dialog.open)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(2,devicePixelRatio||1);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);
      canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    const model=models.find(m=>m.id===id);
    // Bingkai sudah menyisakan 11% per sisi. Sisakan juga ruang petunjuk dua baris di ponsel.
    const compact=w<=640;
    const top=Math.min(h*.3,Math.max(0,(60-h*.11)/(compact?.78:.89)));
    const bottom=compact?top:0;
    const cam=orbitFrame(model,view.angle,view.lift,w,h-top-bottom);
    cam.y+=top;
    cam.horizon+=top;
    orbitBackdrop(ctx,cam,w,h);
    drawModel(ctx,cam,model);
    caption();
    canvas.dataset.view=JSON.stringify({id,...view});
    canvas.dataset.moving=target?'yes':'no';
  }
  function stop(){
    cancelAnimationFrame(animation);
    cancelAnimationFrame(scheduled);
    scheduled=0;
    drag=null;
    target=null;
  }
  function adjust(next){
    stop();
    $('orbitHint').hidden=true;
    if(reduce.matches){view=next;draw();sync();return}
    target=next;
    sync();
    const start=view,when=performance.now();
    const duration=start.lift===next.lift?240:460;
    function tick(time){
      const f=Math.max(0,Math.min(1,(time-when)/duration));
      const t=f*f*(3-2*f);
      if(f<1){
        view={angle:start.angle+(next.angle-start.angle)*t,lift:start.lift+(next.lift-start.lift)*t};
        animation=requestAnimationFrame(tick);
      }else{
        view=next;
        target=null;
      }
      draw();
    }
    tick(when);
  }
  function turn(n){
    const v=target||view;
    adjust({...v,angle:v.angle+n*Math.PI/6});
  }
  function raise(lift){
    adjust({...(target||view),lift:Math.max(0,Math.min(1,lift))});
  }
  function reset(){
    stop();
    id=initial.id;
    view={angle:initial.angle,lift:initial.lift};
    $('orbitHint').hidden=false;
    draw();
    sync();
  }
  for(const b of choices)b.onclick=()=>{
    // Rekam sudut yang sedang terlihat, juga saat animasi baru separuh jalan.
    stop();id=b.dataset.model;draw();sync();
  };
  $('resetOrbit').onclick=reset;
  menu.onchange=()=>{
    const b=bearings.find(b=>b.key===menu.value);
    if(!b)return;
    id=b.id;
    adjust({angle:nearbyAngle(view.angle,b.angle),lift:0});
  };
  $('orbitLeft').onclick=()=>turn(1);
  $('orbitRight').onclick=()=>turn(-1);
  $('eyeLevel').onclick=()=>raise(0);
  $('aerial').onclick=()=>raise(1);
  $('closeOrbit').onclick=()=>dialog.close();
  $('applyOrbit').onclick=()=>{
    // Bawa sudut ke proyeksi peta yang rentang kemiringannya berbeda.
    applied={id,...view,pitch:.16+.70*view.lift};
    dialog.close();
    onApply(applied);
  };
  dialog.onclose=()=>{
    if(dialog.open)return;
    stop();
    $('orbitToast').textContent='';
    sync();
  };
  dialog.onkeydown=e=>{
    if(e.target===menu||e.altKey||e.ctrlKey||e.metaKey)return;
    const v=target||view;
    if(e.key==='ArrowLeft')turn(1);
    else if(e.key==='ArrowRight')turn(-1);
    else if(e.key==='ArrowUp')raise(v.lift+.25);
    else if(e.key==='ArrowDown')raise(v.lift-.25);
    else if(e.key==='Home')reset();
    else return;
    e.preventDefault();
  };
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    stop();
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,start:view,pointer:e.pointerId,w:canvas.clientWidth,h:canvas.clientHeight};
    draw();
  };
  canvas.onpointermove=e=>{
    if(drag?.pointer!==e.pointerId)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    view=orbitDrag(drag.start,x,y,drag.w,drag.h);
    if(Math.hypot(x,y)>4)$('orbitHint').hidden=true;
    if(!scheduled)scheduled=requestAnimationFrame(draw);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
    if(drag?.pointer!==e.pointerId)return;
    drag=null;
    sync();
  };
  new ResizeObserver(()=>{if(dialog.open)draw()}).observe(canvas);
  function open(outer,shared){
    const same=applied&&outer.focus===applied.id&&Math.cos(outer.angle-applied.angle)>1-1e-10&&
      Math.abs(outer.pitch-applied.pitch)<1e-8;
    initial=shared||{
      id:outer.focus||'ft-b',
      angle:outer.focus?outer.angle:yardAngle,
      lift:same?applied.lift:outer.pitch===1?1:0
    };
    dialog.showModal();
    reset();
    canvas.focus({preventScroll:true});
  }
  // Saat animasi, bagikan tujuan. Saat menggeser, tulis alamat hanya setelah jari dilepas.
  return {open,read:()=>dialog.open?{id,...(target||view)}:null};
}
