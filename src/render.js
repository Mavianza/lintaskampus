function drawBase(ctx,cam,outline){
  const vertices=outline.map(([x,y])=>cameraPoint(cam,x,y));
  const depth=2.8*cam.scale*Math.sqrt(1-cam.pitch**2);
  const shape=new Path2D();
  for(const [x,y] of vertices)shape.lineTo(x,y);
  shape.closePath();
  ctx.save();
  ctx.translate(0,depth);
  ctx.shadowColor='#2e473b47';
  ctx.shadowBlur=Math.min(44,cam.scale*4);
  ctx.shadowOffsetY=cam.scale*2;
  ctx.fillStyle='#819989';
  ctx.fill(shape);
  ctx.restore();
  vertices.forEach(([x,y],i)=>{
    const [u,v]=vertices[(i+1)%vertices.length];
    if(u<x)return;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineTo(u,v+depth);ctx.lineTo(x,y+depth);
    ctx.fillStyle=v>y?'#b4bda9':'#ced3be';
    ctx.fill();
  });
  ctx.save();
  ctx.clip(shape);
  ctx.fillStyle='#edeedc';ctx.fill(shape);
  const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys);
  ctx.beginPath();
  for(let x=Math.ceil(left/5)*5;x<right;x+=5){
    ctx.moveTo(...cameraPoint(cam,x,bottom));ctx.lineTo(...cameraPoint(cam,x,top));
  }
  for(let y=Math.ceil(bottom/5)*5;y<top;y+=5){
    ctx.moveTo(...cameraPoint(cam,left,y));ctx.lineTo(...cameraPoint(cam,right,y));
  }
  ctx.strokeStyle='#64817438';ctx.lineWidth=.85;ctx.stroke();
  ctx.strokeStyle='#fffbee';ctx.lineWidth=2;ctx.stroke(shape);
  ctx.restore();
}

function drawModel(ctx,cam,m){
  const {width:w,depth:d,floors,bays}=m;
  const h=floors*4, peak=h+m.roof;
  const at=(x,y,z=0)=>cameraPoint(cam,m.x+x,m.y+y,z);
  const s=Math.sin(cam.angle),c=Math.cos(cam.angle);
  const poly=(points,color,stroke,width=1)=>{
    ctx.beginPath();
    for(const p of points)ctx.lineTo(...at(...p));
    if(color){ctx.closePath();ctx.fillStyle=color;ctx.fill()}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
  };
  const rect=(x,y,a,b,z,color)=>poly([[x,y,z],[a,y,z],[a,b,z],[x,b,z]],color);
  function box(a,b,lo,hi,top,front,side){
    const x=s>0?-a:a,y=c>0?-b:b;
    poly([[-a,y,lo],[a,y,lo],[a,y,hi],[-a,y,hi]],front);
    poly([[x,-b,lo],[x,b,lo],[x,b,hi],[x,-b,hi]],side);
    rect(-a,-b,a,b,hi,top);
  }
  function oval(x,y,z,r,t,color){
    ctx.beginPath();ctx.ellipse(...at(x,y,z),r*cam.scale,t*cam.scale,0,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();
  }
  let seed=941+(m.id==='ft-b'?42:88);
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const a=w/2+13,b=d/2+13;
  const trees=[];
  for(let i=0;i<28;i++){
    const x=i<18?(i%9-4)*(a-5)/4:(i<23?-1:1)*(a-4);
    const y=i<18?(i<9?1:-1)*(b-4):(i%5-2)*(b-9)/2;
    const height=(i<9||i>=18?4:3)+rnd()*4;
    if(i>8&&i<18&&Math.abs(x)<a*.7)continue;
    trees.push({x:x+rnd()*3-1.5,y:y+rnd()*3-1.5,height,palm:i%4===0});
  }
  ctx.save();
  const lawn=new Path2D();
  for(const [x,y] of baseOutline([{x:0,y:0,width:w,depth:d}]))lawn.lineTo(...at(x,y));
  lawn.closePath();ctx.clip(lawn);
  const grass=ctx.createLinearGradient(...at(-a,b),...at(a,-b));
  grass.addColorStop(0,'#8cb779');grass.addColorStop(1,'#cadf96');
  ctx.fillStyle=grass;ctx.fill(lawn);
  for(let i=0;i<260;i++){
    const x=(rnd()*2-1)*(a-1.5),y=(rnd()*2-1)*(b-1.5);
    if(Math.abs(x)>w/2+2||Math.abs(y)>d/2+2)
      oval(x,y,.01,.2+rnd(),.18,rnd()<.5?'#89b47f80':'#e0eeb280');
  }
  rect(-w/2-3,-d/2-3,w/2+3,d/2+3,0,'#eee5cd');
  if(!cam.cut){
    const x=w/2+1,y=d/2+1;
    poly([[-x,-y],[x,-y],[x,y],[x-6,y+5],[-x-6,y+5],[-x-6,-y+5]],'#20473742');
    for(const {x,y,height:t} of trees){
      oval(x-1.6,y+1,.02,t*.55,t*.31*cam.pitch,'#1a472e40');
      oval(x,y,.02,1.6,1.6*cam.pitch,'#355e3c40');
    }
  }
  ctx.restore();
  function tree({x,y,height:t,palm}){
    if(cam.cut)return;
    const r=t*.31;
    const line=(a,b,color,k)=>poly([a,b],null,color,k*cam.scale);
    line([x,y,0],[x,y,t],'#745f45',.43);
    if(palm){
      for(let j=0;j<11;j++){
        const angle=j*2.4,dx=Math.cos(angle)*3.65,dy=Math.sin(angle)*3.65;
        const leaf=(u,v)=>[x+u*dx-v*dy,y+u*dy+v*dx,t+u*(4.7-u*(6.35-j*.21))];
        const frond=[leaf(0,0)];
        for(const side of [1,-1]){
          for(let k=1;k<=7;k++){
            const u=(side===1?k:8-k)/8;
            frond.push(leaf(u,side*Math.sin(u*Math.PI)*.18),leaf(u-.055,side*.04));
          }
          if(side>0)frond.push(leaf(1,0));
        }
        poly(frond,['#206648','#357b4b','#6e9f43'][j%3]);
      }
    }else{
      const tall=t>6.2;
      const palette=tall?['#235e49','#387657','#5c935a','#8eba69']:
        ['#386e45','#5c904b','#88b44e','#aecf65'];
      for(let i=0;i<4;i++){
        const radius=r*(1-i*.16)*(tall?.83:1.16);
        const z=t-r*.65+i*r*(tall?.56:.36);
        oval(x+i*.14,y-i*.12,z,radius,radius*(tall?1.46:.89),palette[i]);
        oval(x-radius*.6,y,z-.16,radius*.52,radius*.63,palette[i]);
        oval(x+radius*.55,y+.22,z+.2,radius*.57,radius*.61,palette[i]);
      }
    }
  }
  const back=t=>t.x*s+t.y*c>0;
  trees.filter(back).forEach(tree);
  box(w/2+1,d/2+1,0,.65,'#f8f3da','#c2b899','#989786');
  if(cam.cut){
    // Skema abstrak dua pola koridor, tanpa membagi atau menamai ruang.
    const corridor=m.id==='ft-b'?-2:-d/2;
    rect(-w/2,-d/2,w/2,d/2,.7,'#335d58');
    rect(1-w/2,1-d/2,w/2-1,d/2-1,.72,'#ffe2b1');
    rect(-w/2,corridor,w/2,corridor+4,.75,'#098565');
    return [at(0,d/2,1),at(0,0,0)];
  }
  function facade(side){
    const dir=(side?s:c)>0?-1:1;
    const length=side?d:w,n=side?Math.round(d/4):bays,step=length/n;
    const gallery=m.facade==='gallery'&&!side&&dir===-1;
    const shade=side?'#afb6ab':'#f7f0dc',rim=side?'#949f98':'#cbc6b4';
    const coord=(x,z,depth=0)=>side?[dir*(w/2+depth),x,z]:[x,dir*(d/2+depth),z];
    const pane=(x,z,u,v,tone,offset=0)=>poly([coord(x,z,offset),coord(u,z,offset),coord(u,v,offset),coord(x,v,offset)],tone);
    const l=-length/2;
    for(let i=0;i<floors;i++){
      const base=i*4+.65;
      pane(l,base,-l,base+4,shade);
      for(let j=0;j<n;j++){
        const x=l+j*step;
        if(gallery){
          pane(x,base,x+step,base+3.52,'#354846');
          pane(x+.5,base+.35,x+step-.3,base+2.9,'#5e746f');
          pane(x+.75,base+.35,x+step-.5,base+2.46,'#344c50');
          pane(x,base,x+step,base+.38,'#b7aa93');
          if(i){
            pane(x,base,x+step,base+.76,'#eee4cf');
            for(let k=1;k<5;k++)pane(x+k*step/5,base+.76,x+k*step/5+.09,base+1.25,'#293e3a');
            pane(x,base+1.23,x+step,base+1.37,'#dbbb84');
          }
        }else{
          const low=base+.76;
          pane(x+.43,low,x+step-.4,base+3.24,'#263f47');
          pane(x+.55,low+.12,x+step-.54,base+2.66,side?'#466169':'#65848b');
          pane(x+.56,low+.13,x+step*.44,base+2.65,side?'#314b56':'#446472');
          for(const f of [.34,.66])pane(x+step*f,low,x+step*f+.09,base+3.2,'#bac7c0');
          pane(x+.44,base+2.7,x+step-.4,base+2.81,'#c1d3c9');
        }
        pane(x,base,x+.46,base+3.76,rim);
        pane(x,base,x+.3,base+3.76,shade);
      }
      pane(l,base+3.2,-l,base+3.67,'#2d352f55');
      pane(l,base+3.67,-l,base+3.86,shade);
      pane(l,base+3.86,-l,base+4,rim);
    }
    if(!side&&m.facade==='projecting'){
      // Tiga tonjolan berulang di sisi panjang denah B1. Ketinggiannya ilustratif.
      for(const mid of [-w*.285,0,w*.285]){
        const edge=mid+(s>0?-4:4);
        poly([coord(edge,.65),coord(edge,h+.65),coord(edge,h+.65,1),coord(edge,.65,1)],'#89958d');
        pane(mid-4,.65,mid+4,h+.65,'#e8e1cf',1);
        for(let i=0;i<floors;i++){
          const z=i*4+.65;
          for(let col=-2;col<=2;col++){
            const x=mid+col*1.5;
            pane(x-.48,z+.55,x+.48,z+2.95,'#a4aa9f',1);
            pane(x-.29,z+.55,x+.48,z+2.95,'#37515b',1);
            pane(x-.29,z+.6,x+.48,z+2.12,'#58747c',1);
            pane(x-.16,z+3.28,x+.16,z+3.6,'#778077',1);
          }
          pane(mid-4,z+3.9,mid+4,z+4,'#b0aea0',1);
        }
      }
    }
    pane(l,h-.24,-l,h+.65,'#27292342',0);
  }
  facade(true);facade(false);
  box(w/2+1.6,d/2+1.6,h+.45,h+1,'#794940','#4f3d38','#393435');
  const u=w/2+1.7,v=d/2+1.7,z=h+1,ridge=u-v*.8;
  const faces=[
    [[-u,-v,z],[u,-v,z],[ridge,0,peak],[-ridge,0,peak],'#ae6044'],
    [[u,v,z],[-u,v,z],[-ridge,0,peak],[ridge,0,peak],'#864737'],
    [[-u,v,z],[-u,-v,z],[-ridge,0,peak],[-ridge,0,peak],'#713c31'],
    [[u,-v,z],[u,v,z],[ridge,0,peak],[ridge,0,peak],'#cc8056']
  ];
  const mix=(p,q,f)=>p.map((k,i)=>k*(1-f)+q[i]*f);
  faces.sort((A,B)=>((A[0][0]+A[1][0]-B[0][0]-B[1][0])*s+(A[0][1]+A[1][1]-B[0][1]-B[1][1])*c));
  for(const [p,q,r,t,tone] of faces){
    poly([p,q,r,t],tone);
    const rows=Math.round(v*1.7);
    for(let j=1;j<rows;j++)poly([mix(p,t,j/rows),mix(q,r,j/rows)],null,'#40221d55',cam.scale*.1);
    poly([p,t,r,q],null,'#e4a678',cam.scale*.16);
  }
  trees.filter(t=>!back(t)).forEach(tree);
  return [at(0,0,peak),at(0,0,0)];
}
