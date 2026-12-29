(function explore(){
  const models=modelsFor(specs,locations,xy);
  const separation=Math.round(distance(get('ft-b').geometry.coordinates,get('ft-d').geometry.coordinates));
  const outlines=new Map([['',baseOutline(models)],...models.map(m=>[m.id,baseOutline([m])])]);
  const canvas=$('scene'),ctx=canvas.getContext('2d');
  const narrow=()=>canvas.clientWidth<=900;
  const home=()=>homeView(narrow());
  let layer=null,returnTo=null;
  const presentFloor=floorControls(wings,(code,level)=>openFloor(code,level));
  let view=home(),saved=null,step=-1,frame=0,movingTo=null,hotspots=[];
  const tour=[
    ['','Dua titik di Teknik','FT D berada di barat laut FT B. Coba perhatikan kompas saat sudut pandang berubah.'],
    ['ft-b','Gedung B','Tampak dari barat. Studi 2023 menyebut parkir motor di barat B dan area dekat pos satpam di timur. Kondisi kini belum diperiksa.'],
    ['ft-d','Gedung D','Dilihat dari utara. Perhatikan bentuk memanjang dan selasar di salah satu sisi denah D.']
  ];
  function measure(overview=!view.focus){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const small=narrow();
    const scale=small?Math.min((w-28)/132,(h-120)/135):Math.min((w-235)/220,(h-116)/118);
    const port={w,h,scale,x:w/2+(small?0:Math.min(104,w*.09)),y:h/2+18};
    if(overview)port.scale=fitOverview(view,models,outlines.get(''),port);
    return port;
  }
  function render(){
    const {w,h,scale,x,y}=measure();
    if(!w||!h)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const cam={...view,x:x+view.x*scale,y:y+view.y*scale,scale:scale*view.k};
    const depth=m=>cameraPoint(cam,m.x,m.y)[1];
    drawBase(ctx,cam,outlines.get(view.focus));
    hotspots=[];
    for(const m of [...models].sort((a,b)=>depth(a)-depth(b))){
      if(view.focus && view.focus!==m.id){$(m.id).hidden=true;continue}
      const [[u,v],[px,py]]=drawModel(ctx,cam,m);
      const tag=$(m.id),top=v-16;
      tag.hidden=u<38||u>w-38||top<43||top>h-7;
      tag.style.left=u+'px';tag.style.top=top+'px';
      tag.setAttribute('aria-pressed',m.id===view.focus);
      hotspots.push({id:m.id,x:px,y:(py+v)/2,r:cam.scale*m.width*.47});
    }
    $('compass').firstElementChild.style.transform='rotate('+northAngle(cam)+'deg)';
    $('near').disabled=view.k>=4;$('far').disabled=view.k<=.65;
    canvas.dataset.camera=JSON.stringify(view);
  }
  function move(next,animate=false){
    cancelAnimationFrame(frame);
    movingTo=next;
    const from=view,t0=performance.now();
    const ms=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?520:0;
    function tick(t){
      const progress=ms?Math.min(1,Math.max(0,(t-t0)/ms)):1;
      view={...next};
      if(progress<1){
        const ratio=progress*progress*(3-2*progress);
        for(const key of ['angle','pitch','k','x','y'])
          view[key]=from[key]+(next[key]-from[key])*ratio;
        // Pertahankan pusat maket saat pengguna memutar kamera.
        if(from.focus&&from.focus===next.focus){
          const m=models.find(m=>m.id===from.focus);
          const point=v=>cameraPoint({...v,scale:v.k},m.x,m.y);
          const a=point(from),b=point(next),p=point(view);
          view.x+=a[0]+(b[0]-a[0])*ratio-p[0];
          view.y+=a[1]+(b[1]-a[1])*ratio-p[1];
        }
        frame=requestAnimationFrame(tick);
      }else movingTo=null;
      render();
    }
    tick(t0);
  }
  function describe(){
    const b=view.focus==='ft-b';
    const active=step>=0;
    $('explore').classList.toggle('inside',!!layer);
    $('inside').hidden=!layer;
    $('compare').hidden=$('browse').hidden=active||!!view.focus||!!layer;
    $('cut').hidden=!layer&&(active||!view.focus);
    $('cut').setAttribute('aria-pressed',!!layer);
    $('cut').textContent=layer?'Tutup':'Jelajah lantai';
    $('primary').textContent=active?(step===2?'Selesai':'Lanjut'):'Mulai tur';
    $('previous').hidden=step<=0;
    $('leave').hidden=!active&&!view.focus;
    $('leave').textContent=active?'Keluar':'Ikhtisar';
    $('notice').textContent='Maket perkiraan · Nonresmi';
    if(layer){
      const {code,level}=layer;
      const floor=presentFloor(layer);
      $('eyebrow').textContent='Gedung '+code+'   /   Lantai '+level;
      $('title').textContent=floor.label;
      $('copy').textContent='Skema · '+floor.note;
      $('leave').hidden=code==='A';
      $('leave').textContent='Lihat FT '+code;
      $('notice').textContent=code==='A'?'Nonresmi · Posisi A belum dipastikan':'Nonresmi · Cek lagi di gedung';
      return;
    }
    $('eyebrow').textContent=active?'Tur Teknik   /   0'+(step+1)+' dari 03':
      view.focus?'Fakultas Teknik   /   '+(b?'FT B':'FT D'):'Universitas Mataram';
    $('title').textContent=active?tour[step][1]:view.focus?'Gedung '+(b?'B':'D'):'Fakultas Teknik';
    $('copy').textContent=active?tour[step][2]:!view.focus?
      'Pilih FT B atau FT D untuk melihat lebih dekat. Area berkisi belum dipetakan.':
      b?'Tiga lantai dengan lorong tengah. Titik D sekitar '+separation+' m di barat laut jika ditarik lurus.':
        'Empat lantai dengan selasar di tepi. Titik B sekitar '+separation+' m di tenggara jika ditarik lurus.';
  }
  function openFloor(code,level,trigger){
    if(!layer){
      if(movingTo)move(movingTo);
      returnTo=trigger||$('find');
    }
    step=-1;saved=null;
    layer={code,level};
    describe();
    if(trigger)$('stack').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  function closeFloor(){
    layer=null;describe();render();
    (returnTo&&!returnTo.hidden?returnTo:$('scene')).focus({preventScroll:true});
    $('hits').hidden=true;
  }
  function focusView(id,angle,pitch){
    const m=models.find(m=>m.id===id);
    const {w,h,scale}=measure(false);
    const k=Math.min(4,(w-(narrow()?24:365))/(94*scale),(h-115)/(52*scale));
    const [x,y]=cameraPoint({angle,pitch,scale:k,x:0,y:0},m.x,m.y,8);
    return {x:-x,y:-y,k,angle,pitch,focus:id};
  }
  function show(target){
    move(target,true);describe();
  }
  function selectModel(id){
    saved=null;step=-1;
    layer=null;
    show(id?focusView(id,.42,.37):home());
  }
  function exitTour(){
    const target=saved?.camera||home();
    layer=saved?.layer||null;
    step=-1;saved=null;
    move(target,!layer);describe();
    $('primary').focus({preventScroll:true});
  }
  function visit(i){
    if(i>=tour.length)return exitTour();
    if(!saved)saved={camera:{...view},layer};
    layer=null;
    step=i;
    show(i===0?home():focusView(tour[i][0],i===1?Math.PI/2:Math.PI,.28));
  }
  $('browse').onclick=()=>openFloor('A',1,$('browse'));
  $('cut').onclick=()=>layer?closeFloor():openFloor(view.focus==='ft-b'?'B':'D',1,$('cut'));
  $('primary').onclick=()=>visit(step+1);
  $('leave').onclick=()=>{
    if(!layer)return exitTour();
    selectModel('ft-'+layer.code.toLowerCase());
    canvas.focus({preventScroll:true});
  };
  $('previous').ariaLabel='Langkah sebelumnya';
  $('previous').onclick=()=>visit(step-1);
  $('home').onclick=()=>selectModel('');
  for(const m of models)$(m.id).onclick=()=>selectModel(m.id);
  function rotate(angle){
    if(view.focus)show(focusView(view.focus,angle,view.pitch));
    else move({...view,angle,x:0,y:0},true);
  }
  $('turn').onclick=()=>rotate(view.angle+Math.PI/4);
  $('compass').onclick=()=>rotate(0);
  $('near').onclick=()=>move(zoomAt(view,1.3,0,0));
  $('far').onclick=()=>move(zoomAt(view,1/1.3,0,0));
  canvas.onwheel=e=>{
    e.preventDefault();
    const {x,y,scale}=measure();
    move(zoomAt(view,Math.exp(-Math.sign(e.deltaY)*.15),(e.offsetX-x)/scale,(e.offsetY-y)/scale));
  };
  function pan(dx,dy){
    const {scale}=measure(),limit=98*view.k;
    const bound=v=>Math.max(-limit,Math.min(limit,v));
    move({...view,x:bound(view.x+dx/scale),y:bound(view.y+dy/scale)});
  }
  canvas.onkeydown=e=>{
    const deltas={ArrowLeft:[32,0],ArrowRight:[-32,0],ArrowUp:[0,32],ArrowDown:[0,-32]};
    if(deltas[e.key])pan(...deltas[e.key]);
    else if(['+','='].includes(e.key))$('near').click();
    else if(e.key==='-')$('far').click();
    else if(e.key==='Home')$('home').click();
    else return;
    e.preventDefault();
  };
  const pointers=new Map();
  let dragged=false;
  const span=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    dragged=pointers.size>1;
  };
  canvas.onpointermove=e=>{
    const p=pointers.get(e.pointerId);
    if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(!dragged&&Math.hypot(dx,dy)<4)return;
    dragged=true;
    const before=pointers.size===2?span():0;
    p.x=e.clientX;p.y=e.clientY;
    if(before)move(zoomAt(view,span()/before,0,0));
    else pan(dx,dy);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
  canvas.onpointerup=e=>{
    pointers.delete(e.pointerId);
    if(!dragged){
      const hit=[...hotspots].reverse().find(p=>Math.hypot(p.x-e.offsetX,(p.y-e.offsetY)*1.65)<p.r);
      if(hit)selectModel(hit.id);
    }
  };
  const finder=$('find'),hits=$('hits');
  function atlas(id){
    hits.hidden=true;
    $('explore').hidden=true;$('openAtlas').hidden=true;
    $('atlas').hidden=false;$('backScene').hidden=false;
    if(id){start.value=id;end.value='';$('query').value='';update()}
    draw();$('backScene').focus();
  }
  $('openAtlas').onclick=()=>atlas();
  $('compare').onclick=()=>{
    atlas();
    $('example').click();
  };
  $('backScene').onclick=()=>{
    $('atlas').hidden=true;$('backScene').hidden=true;
    $('explore').hidden=false;$('openAtlas').hidden=false;
    render();(layer?$('cut'):canvas).focus();
  };
  function results(){
    hits.replaceChildren();hits.hidden=false;
    const matching=search(ordered,finder.value);
    const floors=floorMatches(wings,finder.value);
    if(!matching.length&&!floors.length){
      const empty=document.createElement('p');
      const request=floorRequest(wings,finder.value);
      empty.setAttribute('role','status');
      empty.textContent=request?
        'Belum ada hasil. Skema FT '+request.wing.code+' tersedia untuk lantai 1 sampai '+request.wing.floors.length+'.':
        'Belum ada hasil. Coba FT B, Informatika atau Morisco.';
      hits.append(empty);
    }
    for(const m of matching){
      const btn=document.createElement('button'),txt=document.createElement('span');
      const model=models.some(f=>f.id===m.id);
      btn.textContent=m.properties.name;txt.textContent=model?'Maket':'Diagram';
      btn.append(txt);hits.append(btn);
      btn.onclick=()=>{
        finder.value='';hits.hidden=true;
        if(model){selectModel(m.id);canvas.focus()}else atlas(m.id);
      };
    }
    for(const {code,level,label} of floors){
      const btn=document.createElement('button'),txt=document.createElement('span');
      btn.textContent=label;
      txt.textContent='FT '+code+' · Lt. '+level;
      btn.append(txt);
      btn.onclick=()=>{
        finder.value='';hits.hidden=true;
        openFloor(code,level,finder);
      };
      hits.append(btn);
    }
  }
  finder.onfocus=finder.oninput=finder.onclick=results;
  finder.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();hits.querySelector('button')?.click()}
    if(e.key==='ArrowDown'){e.preventDefault();hits.querySelector('button')?.focus()}
  };
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||$('evidence').open)return;
    if(!hits.hidden){hits.hidden=true;(layer?$('cut'):canvas).focus()}
    else if(!$('atlas').hidden)$('backScene').click();
    else if(layer)closeFloor();else if(step>=0||view.focus)exitTour();
  });
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(!$('finder').contains(e.target))hits.hidden=true;
  });
  $('about').onclick=()=>$('evidence').showModal();
  let lastNarrow=narrow();
  new ResizeObserver(()=>{
    if(!canvas.clientWidth)return;
    if(narrow()!==lastNarrow){lastNarrow=narrow();move(view.focus?focusView(view.focus,view.angle,view.pitch):home())}
    else render();
  }).observe(canvas);
  describe();render();
})();
