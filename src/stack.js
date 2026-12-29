// Ruang proyeksi terpisah dari peta. Satu lantai tidak mempunyai koordinat WGS84.
function paintFloor(canvas,wing,floor,active){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(width*dpr);
  canvas.height=Math.round(height*dpr);
  const ctx=canvas.getContext('2d');
  const d=wing.depth, gallery=wing.code==='D';
  const tilt=gallery?.46:.40, rise=.106, slant=.63;
  const extent=100+d*slant, tall=d*tilt+100*rise+10;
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
  const pathTop=gallery?d-6:d*.39, pathBottom=gallery?d:d*.61;
  faces(0,0,100,d,-3,0,pine,'#274b47');
  faces(0,0,100,d,-1,0,rim,rim);
  flat(0,0,100,d,0,'#efe8da');
  flat(0,pathTop,100,pathBottom,.03,aqua);
  const voidZone=(l,t,r,b)=>{
    flat(l,t,r,b,0,'#8ba6a2');
    for(let x=l+1;x<r+b-t;x+=2.6){
      const a=Math.min(x,r),z=Math.max(l,x-b+t);
      shape([[a,t+x-a,.1],[z,t+x-z,.1]],null,'#edf7ef',.39);
    }
  };
  function blocks(row,top,bottom){
    let edge=100;
    for(const weight of [...row].reverse()){
      const start=edge-Math.abs(weight);
      const bridge=floor.cross&&start===floor.cross[0];
      if(bridge&&top>0){edge=start;continue}
      const l=start+.25,r=edge-.25,t=top+.22,b=(bridge?d:bottom)-.22;
      if(weight<0)voidZone(l,t+.5,r,b-.5);
      else{
        flat(l,t,r,b,0,active?'#f4d299':'#e2d5bf');
        wall(l,t,r,t+.8,top?1.35:4.6);
        wall(r-.7,t+(top?1:0),r,b);
        flat(l+.7,t+1,r-.7,t+2.7,.08,'#6b4d3a26');
        flat(r-1.9,t+1,r-.7,b,.08,'#6b4d3a26');
        wall(l,t+(top?1:0),l+.7,b);
        wall(l,b-.8,r,b,2.65);
        if(b>=d-1){
          for(let i=l+.8;i<r-2;i+=3.6)
            shape([[i,b,.52],[i+2.35,b,.52],[i+2.35,b,2.35],[i,b,2.35]],'#446064');
        }
      }
      edge=start;
    }
  }
  blocks(floor.back,0,pathTop);
  if(gallery){
    for(let k=0;k<=12;k++){
      const x=k*8.26;
      wall(x,d-.9,x+.8,d,4.25);
    }
    shape([[0,d,1.1],[100,d,1.1]],null,'#405d51',.38);
  }else blocks(floor.front,pathBottom,d);
}

function floorControls(wings,onSelect){
  const list=$('stack'),group=$('wings');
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
      paintFloor(button.firstElementChild,wing,wing.floors[level-1],button.ariaPressed==='true');
    }
  }
  new ResizeObserver(redraw).observe(list);
  return function present({code,level}){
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
        b.onclick=()=>onSelect(code,n);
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
    return wing.floors[level-1];
  };
}
