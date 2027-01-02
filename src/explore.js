(function explore(){
  const destinations=withLandmarks(ordered,landmarks);
  const models=modelsFor(specs,destinations,xy);
  const separation=Math.round(distance(get('ft-b').geometry.coordinates,get('ft-d').geometry.coordinates));
  const outlines=new Map([['',baseOutline(models)],...models.map(m=>[m.id,baseOutline([m])])]);
  const canvas=$('scene'),ctx=canvas.getContext('2d');
  const narrow=()=>canvas.clientWidth<=900;
  const home=()=>homeView(narrow());
  let layer=null,returnTo=null;
  const presentFloor=floorControls(wings,(code,level,block)=>openFloor(code,level,null,block));
  let links=null,view=home(),saved=null,step=-1,frame=0,movingTo=null,hotspots=[];
  let overview=null,beforeSky=null;
  const directions=['selatan','barat','utara','timur'];
  const conflict='Arsip UNRAM menyebut D. Di dekat titik ini OSM menandai C. Cek papan nama di lokasi.';
  const cues={
    'ft-a':[
      'B berada di belakangmu. Perhatikan sisi panjang A dengan tiga tingkat dan lorong tengah.',
      'D berada di barat laut A. Di sisi pendek, warna dan bentuk kolom masih perkiraan.',
      'Dari sini B berada di balik A. Alamat kontak Informatika ada di A lantai 2.',
      'Studi 2023 mencatat parkir mobil di timur A. Letak akses saat ini perlu dicek.'
    ],
    'ft-b':[
      'Tiga tonjolan berulang pada sisi panjang B. Gedung A berada di balik B.',
      'Studi 2023 mencatat parkir motor di sisi barat B. A berada di sebelah kirimu.',
      'A berada di belakangmu. Bukaan pada model mengikuti sumbu panjang timur–barat.',
      'Studi 2023 menyebut area dekat pos satpam di timur B. A berada di sebelah kananmu.'
    ],
    'ft-d':[conflict,conflict,conflict,conflict]
  };
  const yardAngle=lookFrom(project(ftYard),xy(get('ft-b')));
  const bearings=ftBearings(yardAngle);
  const rooftops={
    A:'Satu atap memanjang. Pilih B di peta kecil untuk membandingkan bentuknya.',
    B:'Empat bagian atap diperkirakan dari peta 2024. Pilih Timur untuk melihat sisi dekat pos.',
    D:'Studi 2024 mencatat atap D datar. Di dekat pin D, OSM menandai C. Cek papan nama.'
  };
  const tour=[
    ['','Tiga gedung di Teknik','A berada di utara B. Titik D ada di barat laut keduanya. Perhatikan arah jarum kompas saat kamera berputar.'],
    ['ft-b','Gedung B','Dari barat. '+cues['ft-b'][1],1],
    ['ft-d','Gedung D','Dari utara. '+conflict,2],
    ['ft-a','Gedung A','Dari timur. '+cues['ft-a'][3],3]
  ];
  // Peta kecil berorientasi utara. Titik jingga hanya menandai sisi kamera.
  function placeLocator(){
    const el=$('locator');
    if(narrow())$('info').insertBefore(el,$('blurb'));
    else $('board').insertBefore(el,$('viewTools'));
  }
  placeLocator();
  function locate(m){return [80+m.x*.95,90-m.y*.95]}
  const items=models.map(m=>{
    const button=document.createElement('button');
    const [x,y]=locate(m);
    button.style.left=x/1.6+'%';
    button.style.top=y/1.8+'%';
    button.textContent=m.label.slice(-1);
    button.title='Lihat '+m.label;
    button.setAttribute('aria-label',button.title);
    button.onclick=()=>{
      const angle=(movingTo||view).angle,pitch=(movingTo||view).pitch;
      show(focusView(m.id,angle,pitch));
    };
    $('locator').append(button);
    return {button,m};
  });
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
    const origin=canvas.getBoundingClientRect();
    const blocked=['finder','compass','nav','viewTools','sky','info'].filter(id=>!$(id).hidden).map(id=>{
      const r=$(id).getBoundingClientRect();
      return {left:r.left-origin.x,top:r.top-origin.y,right:r.right-origin.x,bottom:r.bottom-origin.y};
    });
    if(view.focus){
      const m=models.find(m=>m.id===view.focus);
      const [u,v]=locate(m);
      $('sight').setAttribute('visibility',view.pitch===1?'hidden':'visible');
      $('sight').setAttribute('transform','translate('+u+' '+v+') rotate('+view.angle*180/Math.PI+')');
    }
    const pins=[];
    for(const m of [...models].sort((a,b)=>depth(a)-depth(b))){
      const tag=$(m.id);
      tag.hidden=!!view.focus;
      if(view.focus&&view.focus!==m.id)continue;
      const [[u,v],[px,py]]=drawModel(ctx,cam,m);
      if(!view.focus)pins.push({tag,u,v,m});
      if(!view.focus){
        const r=cam.scale*m.width*.47;
        hotspots.push({id:m.id,contains:cam.pitch===1?
          (x,y)=>roofContains(cam,m,x,y):
          (x,y)=>Math.hypot(px-x,((py+v)/2-y)*1.65)<r});
      }
    }
    const roofs=view.pitch===1?pins.map(({u,v,m})=>{
      const c=Math.abs(Math.cos(cam.angle)),s=Math.abs(Math.sin(cam.angle));
      const a=(m.width*c+m.depth*s+4)*cam.scale/2;
      const b=(m.depth*c+m.width*s+4)*cam.scale/2;
      return {left:u-a,right:u+a,top:v-b,bottom:v+b};
    }):[];
    for(const {tag,u,v,m} of pins){
      const size=[w,h,tag.offsetWidth,tag.offsetHeight];
      const beside=roofs.length&&roofTag(cam,m,...size,blocked.concat(roofs));
      const pos=beside||tagPosition(u,v,...size,blocked);
      tag.hidden=!pos;
      if(!pos)continue;
      blocked.push(pos.rect);
      tag.classList.toggle('linked',pos.linked);
      if(pos.linked){
        const [ax,ay]=pos.anchor||[u,v];
        ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(pos.u,pos.v-tag.offsetHeight/2);
        ctx.lineWidth=4;ctx.strokeStyle='#fffdf4';ctx.stroke();
        ctx.lineWidth=1.8;ctx.strokeStyle='#103531';ctx.stroke();
        ctx.beginPath();ctx.arc(ax,ay,3,0,Math.PI*2);ctx.fillStyle='#103531';ctx.fill();
      }
      tag.style.left=pos.u+'px';tag.style.top=pos.v+'px';
    }
    $('compass').firstElementChild.style.transform='rotate('+northAngle(cam)+'deg)';
    $('near').disabled=view.k>=4;$('far').disabled=view.k<=.65;
    canvas.dataset.camera=JSON.stringify(view);
    canvas.dataset.moving=movingTo?'yes':'no';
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
        if(from.focus&&next.focus){
          const point=v=>{
            const m=models.find(m=>m.id===v.focus);
            return cameraPoint({...v,scale:v.k},m.x,m.y);
          };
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
  function showNeighbour(target){
    const button=$('across');
    if(layer||step>=0||target.pitch===1||!['ft-a','ft-b'].includes(target.focus)){
      button.hidden=true;
      return;
    }
    const from=models.find(m=>m.id===target.focus);
    const other=models.find(m=>m.id===(target.focus==='ft-b'?'ft-a':'ft-b'));
    const side=relativeSide(from,other,target.angle);
    button.hidden=!side;
    if(!side)return;
    button.dataset.side=side;
    const label='Lihat '+other.label;
    button.textContent=side==='kanan'?label+' →':'← '+label;
    button.setAttribute('aria-label',label+' di '+side+' dengan arah kamera yang sama');
    button.onclick=()=>show(focusView(other.id,target.angle,target.pitch));
  }
  // Yang sedang terlihat, untuk tautan dan tombol Kembali.
  function screenState(target=movingTo||view){
    const orbit=orbitViewer.read();
    if(orbit)return {orbit};
    if(!$('atlas').hidden)return {places:[start.value,end.value]};
    if(layer)return layer;
    return step>=0?{tour:true}:target;
  }
  function describe(target=movingTo||view){
    fillPanel(target);
    // describe dipanggil sebelum kamera bergerak, jadi pakai tujuan, bukan view.
    links?.sync(screenState(target));
  }
  function fillPanel(target){
    showNeighbour(target);
    const code=target.focus.slice(-1).toUpperCase();
    const angle=target.angle/(Math.PI/2);
    const above=target.pitch===1;
    const yard=code==='B'&&!above&&Math.cos(target.angle-yardAngle)>.999999;
    const side=above?4:Math.abs(Math.round(angle)-angle)<.001?(Math.round(angle)%4+4)%4:-1;
    const active=step>=0;
    $('locator').hidden=$('sides').hidden=!!layer||active||!target.focus;
    $('hint').hidden=!!target.focus||above;
    $('sky').hidden=!!layer||active||!!target.focus;
    $('sky').setAttribute('aria-pressed',above);
    $('sky').querySelector('span').textContent=above?'Sudut semula':'Tampak atas';
    for(const {button,m} of items)button.setAttribute('aria-pressed',m.id===target.focus);
    for(const button of $('sides').children)
      button.setAttribute('aria-pressed',Number(button.dataset.side)===side);
    $('explore').classList.toggle('inside',!!layer);
    $('inside').hidden=!layer;
    $('info').classList.toggle('isC',layer?.code==='C');
    $('blocks').hidden=layer?.code!=='C';
    $('shortcuts').hidden=active||!!layer;
    $('fromSide').hidden=!target.focus;
    $('compare').hidden=$('browse').hidden=active||!!target.focus||!!layer;
    $('cut').hidden=!layer&&(active||!target.focus);
    $('frontView').hidden=!!layer||active||!target.focus;
    $('orbit').hidden=!!layer||active;
    $('viewTools').hidden=active;
    $('fromLevel').hidden=!layer||layer.code==='C';
    $('cut').setAttribute('aria-pressed',!!layer);
    $('cut').textContent=layer?'Tutup':'Jelajah lantai';
    $('primary').textContent=active?(step===tour.length-1?'Selesai':'Lanjut'):'Mulai tur';
    $('previous').hidden=step<=0;
    $('leave').hidden=!active&&!target.focus;
    $('leave').textContent=active?'Keluar':'Ikhtisar';
    $('notice').textContent='Maket perkiraan · Nonresmi';
    if(layer){
      const {code,level,block,room}=layer;
      const floor=presentFloor(layer);
      $('eyebrow').textContent='Gedung '+code+'   /   Lantai '+level+(block?'   /   Blok '+block:'');
      $('title').textContent=room?'Ruang '+room:floor.label;
      $('copy').textContent=block?floor.note:'Skema · '+floor.note;
      if(room&&!block){
        $('copy').textContent='Prasarana UNRAM mencatat '+room+' di lantai '+level+
          '. Skema menyorot seluruh lantai. Cek letak ruang di gedung.';
      }
      if(room==='C1-01')
        $('copy').textContent='Denah menempatkan C1-01 di lantai 1. Prasarana mencatatnya di lantai 2. Cek papan gedung.';
      $('leave').hidden=!models.some(m=>m.id==='ft-'+code.toLowerCase());
      if(code==='C'){
        $('primary').textContent='Tur A, B, D';
        $('notice').textContent='Nonresmi · Posisi C belum pasti. Abaikan pin D.';
        return;
      }
      $('leave').textContent='Lihat FT '+code;
      $('notice').textContent=code==='A'?'Nonresmi · Posisi A perkiraan':'Nonresmi · Cek lagi di gedung';
      if(code==='D')$('notice').textContent='Nonresmi · Label C/D berbeda. Cek papan gedung.';
      return;
    }
    const from=above?'Tampak atas':yard?'Dari arah halaman':side>=0?'Dari '+directions[side]:'Tampak serong';
    $('eyebrow').textContent=active?'Tur Teknik   /   0'+(step+1)+' dari 0'+tour.length:
      code?'FT   /   '+from:'Universitas Mataram';
    $('title').textContent=active?tour[step][1]:code?'Gedung '+code:'Fakultas Teknik';
    const descriptions={
      A:'A berada di utara B. Cari Informatika di lantai 2 dan Morisco di lantai 3.',
      B:'Tiga lantai dengan lorong tengah. Titik D sekitar '+separation+' m di barat laut jika ditarik lurus.',
      D:'Empat lantai, selasar di tepi. '+conflict
    };
    const copy=$('copy');
    if(active)copy.textContent=tour[step][2];
    else if(!code)copy.textContent=above?
      'Ketuk atap atau label untuk mendekat. Perhatikan kompas saat memutar maket.':
      'Pilih FT A, B atau D untuk melihatnya dari dekat. Area berkisi belum dipetakan.';
    else if(above)copy.textContent=rooftops[code];
    else if(yard)copy.textContent='Dari tenggara, searah titik ukur halaman depan FT dalam studi 2024. Pilih Atas untuk melihat atap B.';
    else copy.textContent=side>=0?cues[target.focus][side]:descriptions[code];
    if(code==='A')$('notice').textContent='Nonresmi · Bentuk dan posisi A perkiraan';
  }
  function openFloor(code,level,trigger,block,room){
    if(!layer){
      if(movingTo)move(movingTo);
      returnTo=trigger||$('find');
    }
    if(saved&&!saved.camera.focus)overview=saved.camera;
    step=-1;saved=null;
    layer={code,level,block:code==='C'?(block||'C1'):undefined,room};
    describe();
    if(trigger)$('stack').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  function closeFloor(){
    layer=null;describe();render();
    (returnTo&&!returnTo.hidden?returnTo:$('scene')).focus({preventScroll:true});
    $('hits').hidden=true;
  }
  function focusView(id,angle,pitch){
    // Tinggi panel berubah di ponsel. Ukur bidang gambar setelah mengisi panel.
    describe({focus:id,angle,pitch});
    return focusCamera(models.find(m=>m.id===id),angle,pitch,measure(false));
  }
  function show(target){
    // Panel tampak dekat sudah disiapkan saat mengukur kamera.
    if(!target.focus)describe(target);
    move(target,true);
  }
  function selectModel(id,fromMap=false,bearing=null){
    const previous=saved?.camera||movingTo||view;
    if(id){
      if(!previous.focus)overview={...previous};
    }else overview=beforeSky=null;
    saved=null;step=-1;
    layer=null;
    if(!id)return show(home());
    if(bearing)return show(focusView(id,nearbyAngle(view.angle,bearing.angle),bearing.pitch));
    if(fromMap&&previous.pitch===1)return show(focusView(id,previous.angle,1));
    show(focusView(id,id==='ft-b'?yardAngle:.42,.37));
  }
  function visitBearing(bearing){
    selectModel(bearing.id,false,bearing);
    canvas.focus({preventScroll:true});
  }
  bearingGuide(models,bearings,()=>movingTo||view,visitBearing);
  const orbitViewer=orbitControls(models,bearings,visitBearing,()=>links.sync(screenState()));
  $('orbit').onclick=()=>{
    settle();
    orbitViewer.open(view);
  };
  function exitTour(){
    const target=saved?.camera||overview||home();
    layer=saved?.layer||null;
    if(!target.focus)overview=null;
    step=-1;saved=null;
    describe(target);move(target,!layer);
    $('primary').focus({preventScroll:true});
  }
  function visit(i){
    if(i>=tour.length)return exitTour();
    if(!saved)saved={camera:{...(movingTo||view)},layer};
    layer=null;
    step=i;
    show(i===0?home():focusView(tour[i][0],tour[i][3]*Math.PI/2,.28));
  }
  for(const button of $('sides').children){
    button.onclick=()=>{
      const quarter=Math.PI/2;
      const side=Number(button.dataset.side);
      const angle=(side%4)*quarter;
      show(focusView(view.focus,nearbyAngle(view.angle,angle),side===4?1:.16));
    };
  }
  $('browse').onclick=()=>openFloor('A',1,$('browse'));
  const previewFacade=facadeControls(models,wings,(code,level,room)=>
    openFloor(code,level,$('frontView'),null,room));
  $('frontView').onclick=$('fromLevel').onclick=()=>{
    settle();
    previewFacade(view,layer);
  };
  $('cut').onclick=()=>layer?closeFloor():openFloor(view.focus.slice(-1).toUpperCase(),1,$('cut'));
  $('primary').onclick=()=>visit(step+1);
  $('leave').onclick=()=>{
    if(!layer)return exitTour();
    if($('leave').hidden)return;
    selectModel('ft-'+layer.code.toLowerCase());
    canvas.focus({preventScroll:true});
  };
  $('previous').ariaLabel='Langkah sebelumnya';
  $('previous').onclick=()=>visit(step-1);
  $('home').onclick=()=>selectModel('');
  $('sky').onclick=()=>{
    const current=movingTo||view;
    if(current.pitch===1){
      show(beforeSky||home());
      beforeSky=null;
    }else{
      beforeSky={...current};
      show({...home(),pitch:1,angle:0});
    }
  };
  for(const m of models)$(m.id).onclick=()=>{
    selectModel(m.id,true);
    canvas.focus({preventScroll:true});
  };
  function rotate(angle){
    if(view.focus){
      if(step>=0){
        if(!saved?.camera.focus)overview=saved?.camera;
        saved=null;step=-1;
      }
      show(focusView(view.focus,angle,(movingTo||view).pitch));
    }
    else move({...(movingTo||view),angle,x:0,y:0},true);
  }
  $('turn').onclick=()=>rotate((movingTo||view).angle+Math.PI/4);
  $('compass').onclick=()=>rotate(0);
  function settle(){
    if(movingTo)move(movingTo);
  }
  $('near').onclick=()=>{settle();move(zoomAt(view,1.3,0,0))};
  $('far').onclick=()=>{settle();move(zoomAt(view,1/1.3,0,0))};
  canvas.onwheel=e=>{
    e.preventDefault();settle();
    const {x,y,scale}=measure();
    move(zoomAt(view,Math.exp(-Math.sign(e.deltaY)*.15),(e.offsetX-x)/scale,(e.offsetY-y)/scale));
  };
  function pan(dx,dy){
    settle();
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
    settle();canvas.setPointerCapture(e.pointerId);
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
      const hit=[...hotspots].reverse().find(p=>p.contains(e.offsetX,e.offsetY));
      if(hit&&!view.focus)selectModel(hit.id,true);
    }
  };
  const finder=$('find'),hits=$('hits');
  function atlas(id){
    hits.hidden=true;
    $('explore').hidden=true;$('openAtlas').hidden=true;
    $('atlas').hidden=false;$('backScene').hidden=false;
    if(id){start.value=id;end.value='';$('query').value='';update()}
    draw();links.sync(screenState());$('backScene').focus();
  }
  $('openAtlas').onclick=()=>atlas();
  $('compare').onclick=()=>{
    atlas();
    $('example').click();
  };
  $('backScene').onclick=()=>{
    $('atlas').hidden=true;$('backScene').hidden=true;
    $('explore').hidden=false;$('openAtlas').hidden=false;
    render();links.sync(screenState());(layer?$('cut'):canvas).focus();
  };
  // Pilihan di daftar lokasi diproses app.js lebih dulu, lalu alamat mengikuti.
  for(const type of ['click','change'])$('atlas').addEventListener(type,()=>links.sync(screenState()));
  function results(){
    hits.replaceChildren();hits.hidden=false;
    const matching=search(destinations,finder.value);
    const floors=floorMatches(wings,finder.value);
    const sides=bearingMatches(bearings,finder.value);
    if(!matching.length&&!floors.length&&!sides.length){
      const empty=document.createElement('p');
      const request=floorRequest(wings,finder.value);
      empty.setAttribute('role','status');
      empty.textContent=request?
        'Belum ada hasil. Skema FT '+request.wing.code+' tersedia untuk lantai 1 sampai '+request.wing.floors.length+'.':
        /[abd]\s*\d\s*-\s*\d/i.test(finder.value)?
        'Belum ada hasil. Kode itu belum dipetakan. Ketik awalan seperti B2- untuk melihat pilihan.':
        /gerbang|musala|mushol|mushal|pintu masuk/i.test(finder.value)?
        'Posisi akses belum dipastikan. Coba cari pos satpam untuk melihat B dari timur.':
        'Belum ada hasil. Coba FT B, parkir atau Informatika.';
      hits.append(empty);
    }
    for(const m of matching){
      const btn=document.createElement('button'),txt=document.createElement('span');
      const model=models.some(f=>f.id===m.id);
      btn.textContent=m.properties.name;txt.textContent=m.id==='ft-a'?'Perkiraan':model?'Maket':'Diagram';
      btn.append(txt);hits.append(btn);
      btn.onclick=()=>{
        finder.value='';hits.hidden=true;
        if(model){selectModel(m.id);canvas.focus()}else atlas(m.id);
      };
    }
    for(const o of sides){
      const button=document.createElement('button'),side=document.createElement('span');
      button.textContent=o.label;
      side.textContent='FT '+o.id.slice(-1).toUpperCase()+' dari '+o.side;
      button.append(side);hits.append(button);
      button.onclick=()=>{
        finder.value='';hits.hidden=true;
        visitBearing(o);
      };
    }
    if(floors.some(f=>f.code==='C')){
      const tip=document.createElement('p');
      tip.className='tip';
      tip.textContent='C1, C2 dan C3 adalah blok di kedua lantai. Skema C belum punya pin lokasi.';
      hits.append(tip);
    }
    for(const {code,level,label,block,room} of floors){
      const btn=document.createElement('button'),txt=document.createElement('span');
      btn.textContent=label;
      txt.textContent='FT '+code+' · Lt. '+level;
      btn.append(txt);
      btn.onclick=()=>{
        finder.value='';hits.hidden=true;
        openFloor(code,level,finder,block,room);
      };
      hits.append(btn);
    }
  }
  finder.onfocus=finder.oninput=finder.onclick=results;
  finder.onkeydown=e=>{
    if(e.key==='Enter'){
      e.preventDefault();
      if(bearingMatches(bearings,finder.value).length>1||
        (roomPrefix(finder.value)&&hits.querySelectorAll('button').length>1))
        hits.querySelector('button')?.focus();
      else hits.querySelector('button')?.click();
    }
    if(e.key==='ArrowDown'){e.preventDefault();hits.querySelector('button')?.focus()}
  };
  hits.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const list=[...hits.querySelectorAll('button')];
    const next=list.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
    if(next<0)finder.focus();else list[next]?.focus();
  };
  function stepBack(){
    const dialog=document.querySelector('dialog[open]');
    if(dialog)dialog.close();
    else if(!hits.hidden){hits.hidden=true;(layer?$('cut'):canvas).focus()}
    else if(!$('atlas').hidden)$('backScene').click();
    else if(layer)closeFloor();
    else if(step>=0||(movingTo||view).focus)exitTour();
    else if((movingTo||view).pitch===1)$('sky').click();
  }
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
    // Esc di tampak atas tidak mengubah apa pun, seperti sebelumnya.
    if(hits.hidden&&$('atlas').hidden&&!layer&&step<0&&!(movingTo||view).focus)return;
    stepBack();
  });
  function openScreen(target){
    document.querySelector('dialog[open]')?.close();
    hits.hidden=true;
    if(!$('atlas').hidden)$('backScene').click();
    selectModel('');
    if(target.orbit){
      settle();
      $('orbit').focus({preventScroll:true});
      orbitViewer.open(view,target.orbit);
    }else if(target.places){
      const [a,b='']=target.places;
      atlas(a);end.value=b;update();draw();
    }else if(target.code)openFloor(target.code,target.level,null,target.block,target.room);
    else if(target.tour)visit(0);
    else if(target.top)$('sky').click();
    else if(target.focus)selectModel(target.focus,false,target.angle===undefined?null:target);
  }
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(!$('finder').contains(e.target))hits.hidden=true;
  });
  $('about').onclick=()=>$('evidence').showModal();
  let lastNarrow=narrow();
  new ResizeObserver(()=>{
    if(!canvas.clientWidth)return;
    if(narrow()!==lastNarrow){
      lastNarrow=narrow();overview=beforeSky=null;placeLocator();
      const target=movingTo||view;
      move(target.focus?focusView(target.focus,target.angle,target.pitch):home());
      describe();
    }
    else render();
  }).observe(canvas);
  links=linking(()=>screenState(),openScreen,stepBack,{models,wings,places:destinations});
  describe();render();
  links.start();
})();
