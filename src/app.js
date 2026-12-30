const $ = id => document.getElementById(id);
const locations = validate(catalog);
const get = id => locations.find(p=>p.id===id);
const xy = f => project(f.geometry.coordinates);
const shortName = f => f.properties.label;
const ordered = [...locations].sort((a,b)=>Number(b.id.startsWith('ft-'))-Number(a.id.startsWith('ft-')) || a.properties.name.localeCompare(b.properties.name,'id'));
const start = $('start'), end = $('end'), plot = $('plot');
let zoom = 1;
end.add(new Option('Pilih lokasi lain',''));
for (const f of ordered) {
  start.add(new Option(shortName(f),f.id));
  end.add(new Option(shortName(f),f.id));
}
start.value = 'ft-b';

function list() {
  const filtered = search(ordered,$('query').value);
  $('list').replaceChildren();
  $('count').textContent = filtered.length+' dari '+ordered.length+' lokasi';
  if (!filtered.length) {
    const message = document.createElement('p');
    message.textContent = 'Lokasi belum terdaftar. Coba singkatan seperti FT B atau tampilkan semua.';
    $('list').append(message);
  }
  for (const f of filtered) {
    const item = document.createElement('button');
    const code = document.createElement('span');
    code.textContent = String(ordered.indexOf(f)+1).padStart(2,'0');
    const selected = start.value===f.id;
    item.setAttribute('aria-pressed',selected);
    item.append(code,f.properties.name);
    if (selected) {
      const check = document.createElement('b');
      check.textContent='✓';
      item.append(check);
    }
    item.onclick=()=>{start.value=f.id;update();if(matchMedia('(max-width:780px)').matches)$('map').scrollIntoView({block:'center'});else $('list').querySelector('[aria-pressed=true]').focus()};
    $('list').append(item);
  }
}
function svg(tag, attrs, content) {
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  if(content!==undefined)el.textContent=content;
  plot.append(el);
  return el;
}
function draw() {
  const w=plot.clientWidth, h=plot.clientHeight;
  if(!w || !h)return;
  plot.replaceChildren();
  const a=get(start.value), b=get(end.value);
  const selected=b?[a,b]:[a];
  const [x,y]=xy(a), [u,v]=xy(b||a);
  const base=Math.min((w-70)/690,(h-105)/780);
  const size=Math.min(base*zoom,(w-60)/(Math.abs(x-u)||1),(h-106)/(Math.abs(y-v)||1));
  const shift=zoom>1?1:0;
  const cx=w/2-size*(x+u)/2*shift,cy=h/2+15+size*(y+v)/2*shift;
  const at=f=>{const [lon,lat]=xy(f);return [cx+lon*size,cy-lat*size]};
  const step=size*100;
  for(let i=cx%step;i<w;i+=step)svg('line',{x1:i,x2:i,y1:0,y2:h,stroke:'#29504c'});
  for(let i=cy%step;i<h;i+=step)svg('line',{y1:i,y2:i,x1:0,x2:w,stroke:'#29504c'});
  const ruler=document.querySelector('.scale');
  const bar=step>w*0.4?0.5:step<40?2:1;
  ruler.style.width=step*bar+'px';
  ruler.textContent=(100*bar)+' m';
  if(b){
    const [x1,y1]=at(a),[x2,y2]=at(b);
    svg('line',{x1,y1,x2,y2,stroke:'#d8ff93','stroke-width':2,'stroke-dasharray':'6 5'});
  }
  const markers=selected.concat(locations.filter(f=>!selected.includes(f)));
  const taken=[[-1,-1,211,58],[w-52,0,w,62],[0,h-45,step+32,h]];
  for(const f of markers){
    const [px,py]=at(f);
    taken.push([px-10,py-10,px+10,py+10]);
  }
  const conflict=([l,t,r,d])=>l<3||r>w-3||t<2||d>h-2||taken.some(([l2,t2,r2,d2])=>l<r2&&r>l2&&t<d2&&d>t2);
  for(const f of markers) {
    const [px,py]=at(f);
    if(px<6||py<6||px>w-6||py>h-6)continue;
    const active=selected.includes(f);
    const color=f===a?'#c8f875':f===b?'#ffc880':'#ddf3ee';
    const dot=svg('circle',{cx:px,cy:py,r:active?8:5,fill:color,stroke:'#143c39','stroke-width':2});
    if(active)svg('circle',{cx:px,cy:py,r:11,stroke:color,fill:'none'});
    const title=svg('text',{fill:color,'font-size':w<500?12:14,'font-weight':active?700:500},shortName(f));
    const width=title.getComputedTextLength()+8;
    const dir=f.properties.side==='E'?1:-1;
    const candidates=[[dir,0],[-dir,0],[0,-1],[0,1],[dir,-1],[-dir,1],[dir,1],[-dir,-1]];
    let placed=false;
    for(const [dx,dy] of candidates) {
      const left=px+(dx===1?12:dx===-1?-12-width:-width/2),top=py-10+dy*24;
      const box=[left,top,left+width,top+20];
      if(conflict(box))continue;
      taken.push(box);
      title.setAttribute('x',left+4);title.setAttribute('y',top+15);
      title.setAttribute('stroke','#143c39');title.setAttribute('stroke-width',4);title.setAttribute('paint-order','stroke');
      placed=true;
      break;
    }
    if(!placed)title.remove();
    const hit=svg('circle',{cx:px,cy:py,r:13,fill:'transparent'});
    for(const el of [dot,title,hit]){
      el.style.cursor='pointer';
      el.onclick=()=>{start.value=f.id;update()};
    }
  }
  $('minus').disabled=zoom<=1;
  $('plus').disabled=zoom>=4 || size+0.01<base*zoom;
}
function update(){
  if(start.value===end.value)end.value='';
  for(const o of end.options)o.disabled=o.value===start.value;
  const a=get(start.value),b=get(end.value);
  $('name').textContent=b?shortName(a)+' ↔ '+shortName(b):a.properties.name;
  $('mode').textContent=b?'Jarak lurus · estimasi':'Titik acuan · UNRAM';
  $('measure').textContent=b?'≈ '+Math.round(distance(a.geometry.coordinates,b.geometry.coordinates))+' m':'';
  const conflict=[a,b].some(p=>p?.id==='ft-d');
  $('note').textContent=conflict?'D mengikuti arsip UNRAM. Peta OSM memberi label C di dekatnya. Cek papan gedung.':b?'Garis putus-putus menghubungkan dua titik. Jarak berjalan bisa berbeda.':'Pilih titik pembanding untuk mengukur jarak lurus.';
  zoom=1;
  list();draw();
}
$('query').oninput=list;
$('all').onclick=()=>{$('query').value='';list();$('query').focus()};
start.onchange=end.onchange=update;
$('example').onclick=()=>{start.value='ft-b';end.value='ft-d';$('query').value='';update();zoom=2;draw()};
$('plus').onclick=()=>{zoom=Math.min(4,zoom*1.5);draw()};
$('minus').onclick=()=>{zoom=Math.max(1,zoom/1.5);draw()};
$('fit').onclick=()=>{zoom=1;draw()};
new ResizeObserver(draw).observe($('map'));
update();
