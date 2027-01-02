// Ruang proyeksi terpisah dari peta. Satu lantai tidak mempunyai koordinat WGS84.
function paintFloor(canvas,wing,floor,active,blockId,room){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(width*dpr);
  canvas.height=Math.round(height*dpr);
  const ctx=canvas.getContext('2d');
  const d=wing.depth, gallery=wing.code==='D';
  const split=!!floor.blocks;
  const tilt=split ? .54 : gallery ? .46 : .40, rise=split ? .08 : .106, slant=split ? .37 : .63;
  const extent=100+(split?22:d)*slant, tall=d*tilt+100*rise+10;
  const scale=Math.min((width-8)/extent,(height-6)/tall);
  if(scale<=0)return;
  ctx.setTransform(dpr,0,0,dpr,(width-extent*scale)*dpr/2,(height-tall*scale)*dpr/2);
  ctx.scale(scale,scale);
  const at=(x,y,z)=>[x+slant*y,100*rise+6-x*rise+y*tilt-z];
  const shape=(points,fill,stroke=null,line=.25)=>{
    ctx.beginPath();
    for(const pt of points)ctx.lineTo(...at(...pt));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}
  };
  const flat=(l,t,r,b,z,color)=>shape([[l,t,z],[r,t,z],[r,b,z],[l,b,z]],color);
  const faces=(l,t,r,b,low,high,front,side)=>{
    shape([[l,t,low],[l,b,low],[l,b,high],[l,t,high]],side);
    shape([[l,b,low],[r,b,low],[r,b,high],[l,b,high]],front);
  };
  const wall=(l,t,r,b,high=4.6)=>{
    faces(l,t,r,b,0,high,'#bbaf99','#8b9489');
    flat(l,t,r,b,high,'#fffdf4');
  };
  const pine=active?'#105348':'#667f77',aqua=active?'#0d806d':'#639589';
  const rim=active?'#bcf86a':'#e6ebe1';
  const plate=(l,t,r,b,selected)=>{
    faces(l,t,r,b,-3,0,pine,'#274b47');
    faces(l,t,r,b,-1,0,selected?rim:'#e6ebe1',selected?rim:'#e6ebe1');
    flat(l,t,r,b,0,'#efe8da');
  };
  const voidZone=(l,t,r,b)=>{
    flat(l,t,r,b,0,'#8ba6a2');
    for(let x=l+1;x<r+b-t;x+=2.6){
      const a=Math.min(x,r),z=Math.max(l,x-b+t);
      shape([[a,t+x-a,.1],[z,t+x-z,.1]],null,'#edf7ef',.39);
    }
  };
  const marked=[];
  function blocks(part,top,bottom,left,span,rear,selected){
    const key=rear?'back':'front',row=part[key];
    let edge=left+span;
    for(let i=row.length-1;i>=0;i--){
      const weight=row[i];
      const start=edge-Math.abs(weight)*span/100;
      const bridge=floor.cross&&start===floor.cross[0];
      if(bridge&&!rear){edge=start;continue}
      const l=start+.25,r=edge-.25,t=top+.22,b=(bridge?d:bottom)-.22;
      if(weight<0)voidZone(l,t+.5,r,b-.5);
      else{
        if(selected&&room&&part.roomRows?.[key][i]===room)marked.push({l,t,r,b});
        flat(l,t,r,b,0,selected?'#f4d299':'#e2d5bf');
        wall(l,t,r,t+.8,rear?4.6:1.35);
        wall(r-.7,t+(rear?0:1),r,b);
        flat(l+.7,t+1,r-.7,t+2.7,.08,'#6b4d3a26');
        flat(r-1.9,t+1,r-.7,b,.08,'#6b4d3a26');
        wall(l,t+(rear?0:1),l+.7,b);
        wall(l,b-.8,r,b,2.65);
        if(!rear||bridge){
          for(let i=l+.8;i<r-2;i+=3.6)
            shape([[i,b,.52],[i+2.35,b,.52],[i+2.35,b,2.35],[i,b,2.35]],'#446064');
        }
      }
      edge=start;
    }
  }
  function drawPart(part,x,y,w,h,selected){
    const pathTop=y+(gallery?h-6:h*.39), pathBottom=y+(gallery?h:h*.61);
    plate(x,y,x+w,y+h,selected);
    flat(x,pathTop,x+w,pathBottom,.03,aqua);
    blocks(part,y,pathTop,x,w,true,selected);
    if(!gallery)blocks(part,pathBottom,y+h,x,w,false,selected);
    else{
      for(let k=0;k<=12;k++){
        const u=k*8.26;
        wall(u,d-.9,u+.8,d,4.25);
      }
      shape([[0,d,1.1],[100,d,1.1]],null,'#405d51',.38);
    }
  }
  function highlight(){
    if(!marked.length)return;
    for(const {l,t,r,b} of marked){
      shape([[l,t,3],[r,t,3],[r,b,3],[l,b,3]],'#c8f875','#103531',1.8/scale);
    }
    // Satu nomor untuk kedua bidang C2-10. Jangan menyiratkan pembagian A/B.
    const {r,t,b}=marked[0];
    const [x,y]=at((marked.at(-1).l+r)/2,(t+b)/2,3);
    const size=Math.min(17,Math.max(11,scale*3.8))/scale;
    ctx.beginPath();
    ctx.arc(x,y,size*.91,0,Math.PI*2);
    ctx.fillStyle='#103531';ctx.fill();
    ctx.strokeStyle='#fffefa';ctx.lineWidth=1.5/scale;ctx.stroke();
    ctx.fillStyle='#fffefa';ctx.font='bold '+size+'px Arial, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(room.slice(3,5),x,y+.06*size);
  }
  if(!split){
    drawPart(floor,0,0,100,d,active);
    highlight();
    return;
  }
  // Ketiga blok berbagi penghubung berbentuk T. Label tetap tegak pada layar.
  const layout=[
    {id:'C2',x:57,y:0,w:43,h:22},
    {id:'C3',x:0,y:0,w:43,h:22},
    {id:'C1',x:31,y:d-21,w:38,h:21}
  ];
  plate(43,8,57,20,false);
  plate(46,16,54,d-20,false);
  flat(43,8.6,57,13.4,.05,aqua);
  flat(47.5,13.3,52.5,d-20,.05,aqua);
  for(const {id,x,y,w,h} of layout){
    drawPart(floor.blocks.find(b=>b.id===id),x,y,w,h,active&&blockId===id);
  }
  const font=Math.min(16,Math.max(11,scale*3.6))/scale;
  for(const {id,x,y,w,h} of layout){
    const selected=active&&blockId===id;
    if(selected){
      shape([[x, y,4.9],[x+w,y,4.9],[x+w,y+h,2.9],[x,y+h,2.9],[x,y,4.9]],null,'#0a5547',1.7/scale);
      if(marked.length)continue;
    }
    const [u,v]=at(x+w/2,y+h/2,1.9);
    ctx.beginPath();
    ctx.roundRect(u-1.27*font,v-.81*font,2.54*font,1.62*font,.39*font);
    ctx.fillStyle=selected?'#103531':'#fffdf7';
    ctx.fill();
    ctx.strokeStyle=selected?'#bcf86a':'#81998f';ctx.lineWidth=1.4/scale;ctx.stroke();
    ctx.font='bold '+font+'px Arial, sans-serif';
    ctx.fillStyle=selected?'#c8f875':'#274b47';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(id,u,v+.07*font);
  }
  highlight();
  return (px,py)=>{
    const u=(px-(width-extent*scale)/2)/scale;
    const v=(py-(height-tall*scale)/2)/scale;
    // Balik proyeksi dari tepi bawah alas ke puncak dinding, termasuk sisi yang terlihat.
    const depthAt=z=>(v-100*rise-6+z+rise*u)/(tilt+slant*rise);
    const pad=4/scale;
    return layout.find(({x,y,w,h})=>{
      const near=Math.max(y,depthAt(-3-pad),(u-x-w-pad)/slant);
      const far=Math.min(y+h,depthAt(4.6+pad),(u-x+pad)/slant);
      return near<=far;
    })?.id;
  };
}

function floorControls(wings,onSelect){
  const list=$('stack'),group=$('wings'),blocks=$('blocks');
  const partAt=new WeakMap();
  let selected;
  for(const part of wings.find(w=>w.code==='C').floors[0].blocks){
    const b=document.createElement('button');
    b.textContent=part.id;
    b.ariaLabel='Blok '+part.id;
    b.dataset.block=part.id;
    b.onclick=()=>onSelect('C',selected.level,part.id);
    blocks.append(b);
  }
  for(const {code} of wings){
    const button=document.createElement('button');
    button.textContent='FT '+code;
    button.dataset.wing=code;
    button.onclick=()=>onSelect(code,1);
    group.append(button);
  }
  function redraw(){
    if($('inside').hidden)return;
    const wing=wings.find(w=>w.code===list.dataset.wing);
    if(!wing)return;
    for(const button of list.children){
      const level=Number(button.dataset.level);
      const hit=paintFloor(button.firstElementChild,wing,wing.floors[level-1],button.ariaPressed==='true',
        selected.block,selected.room);
      if(hit)partAt.set(button,hit);
    }
  }
  new ResizeObserver(redraw).observe(list);
  return function present(layer){
    selected=layer;
    const {code,level,block}=layer;
    blocks.hidden=code!=='C';
    for(const b of blocks.querySelectorAll('button'))b.ariaPressed=String(b.dataset.block===block);
    const wing=wings.find(w=>w.code===code);
    for(const b of group.children)b.ariaPressed=String(code===b.dataset.wing);
    if(list.dataset.wing!==code){
      list.dataset.wing=code;
      list.replaceChildren();
      for(let n=wing.floors.length;n>0;n--){
        const b=document.createElement('button');
        const canvas=document.createElement('canvas'),label=document.createElement('span');
        canvas.setAttribute('aria-hidden','true');
        const name=wing.floors[n-1].label;
        label.textContent='Lt. '+n;
        const detail=document.createElement('span');
        detail.textContent=name;
        label.append(detail);
        b.append(canvas,label);
        b.dataset.level=n;
        b.ariaLabel='Gedung '+code+', lantai '+n+', '+name;
        b.onclick=e=>{
          const box=canvas.getBoundingClientRect();
          const part=e.detail&&e.target===canvas?partAt.get(b)?.(e.clientX-box.left,e.clientY-box.top):null;
          onSelect(code,n,part||selected.block);
        };
        b.onkeydown=e=>{
          if(!['ArrowUp','ArrowDown'].includes(e.key))return;
          e.preventDefault();
          const next=e.key==='ArrowUp'?b.previousElementSibling:b.nextElementSibling;
          if(next){next.focus({preventScroll:true});next.click()}
        };
        list.append(b);
      }
    }
    for(const b of list.children)b.ariaPressed=String(Number(b.dataset.level)===level);
    redraw();
    const floor=wing.floors[level-1];
    $('chooseRoom').hidden=!(floor.blocks||[floor]).some(part=>part.rooms?.length);
    $('chooseRoom').onclick=()=>pickRoom(floor,layer,onSelect);
    return floor.blocks?.find(b=>b.id===block)||floor;
  };
}
