// Proyeksi ortografis. Urutan gambar dari belakang ke depan, tanpa aset eksternal.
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
    const height=(i<9||i>=18?5:2)+rnd()*5;
    if(i>8&&i<18&&Math.abs(x)<a*.7)continue;
    trees.push({x:x+rnd()*3-1.5,y:y+rnd()*3-1.5,height,palm:i%4===0});
  }
  ctx.save();
  ctx.shadowColor='#2a544643';ctx.shadowBlur=cam.scale*3;ctx.shadowOffsetY=cam.scale*3;
  rect(-a,-b,a,b,-3,'#7c9985');ctx.restore();
  box(a,b,-3,-.6,'#ffffff','#d0d0b3','#b8bfa5');
  box(a,b,-.6,0,'#b2d592','#91b675','#789f68');
  for(let i=0;i<390;i++){
    const x=(rnd()*2-1)*(a-1.5),y=(rnd()*2-1)*(b-1.5);
    if(Math.abs(x)>w/2+2||Math.abs(y)>d/2+2)
      oval(x,y,.01,.2+rnd(),.18,rnd()<.5?'#89b47f80':'#e0eeb280');
  }
  rect(-w/2-3,-d/2-3,w/2+3,d/2+3,0,'#e9dfc6');
  rect(-w/2-7,-d/2-1,w/2+1,d/2+7,0,'#22554930');
  if(!cam.cut)for(const {x,y,height:t} of trees)oval(x-1,y+.7,.02,t*.5,t*.26*cam.pitch,'#22534137');
  function tree({x,y,height:t,palm}){
    if(cam.cut)return;
    if(x*s+y*c<0)t*=.62;
    const r=t*.33;
    const line=(a,b,color,k)=>poly([a,b],null,color,k*cam.scale);
    line([x,y,0],[x,y,t],'#745f45',.42);
    if(palm){
      for(let j=0;j<10;j++){
        const angle=j*.628,dx=Math.cos(angle)*3.8,dy=Math.sin(angle)*3.8;
        const p=[x+dx*.6,y+dy*.6,t+1.2];
        poly([[x,y,t],[p[0]-dy*.16,p[1]+dx*.16,p[2]],[x+dx,y+dy,t-.9],
          [p[0]+dy*.16,p[1]-dx*.16,p[2]]],['#176449','#408751','#609b50'][j%3]);
      }
    }else{
      oval(x,y,t-r*.5,r,r*1.18,'#34795a');
      oval(x,y,t,r*.96,r*.93,'#539854');
      oval(x+.5*c,y-.5*s,t+r*.35,r*.76,r*.65,'#84b952');
      oval(x+.7*c,y-.7*s,t+r*.6,r*.48,r*.35,'#a4cf62');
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
  // Lesena, jendela dan selasar digambar di bidang dua sisi yang tampak.
  function facade(side){
    const dir=(side?s:c)>0?-1:1;
    const length=side?d:w,n=side?Math.round(d/4):bays,step=length/n;
    const coord=(x,z,depth=0)=>side?[dir*(w/2+depth),x,z]:[x,dir*(d/2+depth),z];
    const pane=(x,z,u,v,tone,offset=0)=>poly([coord(x,z,offset),coord(u,z,offset),coord(u,v,offset),coord(x,v,offset)],tone);
    const l=-length/2;
    for(let i=0;i<floors;i++){
      const base=i*4+.65;
      pane(l,base,-l,base+4,side?'#b3bcb4':'#fff6da');
      for(let j=0;j<n;j++){
        const x=l+j*step;
        const balcony=!side&&dir===-1&&m.id==='ft-d';
        const low=base+(balcony?.12:.7);
        pane(x+.28,low,x+step-.28,base+3.32,side?'#234450':'#345867');
        pane(x+.39,low+.16,x+step-.42,base+2.75,side?'#41636b':'#669399');
        pane(x+.4,low+.16,x+step*.44,base+2.74,side?'#365661':'#497383');
        for(const ratio of [.33,.66])pane(x+step*ratio,low,x+step*ratio+.1,base+3.31,'#dae6d9');
        pane(x+.3,base+2.78,x+step-.3,base+2.89,'#c1d3c9');
        if(balcony){
          pane(x,base,x+step,base+.85,'#e4d4ae');
          pane(x,base+.92,x+step,base+1.08,'#835139');
        }
        pane(x,base,x+.3,base+3.95,side?'#889491':'#ddd5b9');
        pane(x+.25,base,x+.49,base+3.95,side?'#dae2cf':'#ffffea');
      }
      pane(l,base+3.38,-l,base+3.82,'#34392f50');
      pane(l,base+3.83,-l,base+4,side?'#838e89':'#db9062');
    }
  }
  facade(true);facade(false);
  box(w/2+1.6,d/2+1.6,h+.45,h+1,'#934532','#70382f','#642e2a');
  const u=w/2+1.7,v=d/2+1.7,z=h+1,ridge=u-v*.8;
  const faces=[
    [[-u,-v,z],[u,-v,z],[ridge,0,peak],[-ridge,0,peak],'#dc7148'],
    [[u,v,z],[-u,v,z],[-ridge,0,peak],[ridge,0,peak],'#ba4f38'],
    [[-u,v,z],[-u,-v,z],[-ridge,0,peak],[-ridge,0,peak],'#aa4836'],
    [[u,-v,z],[u,v,z],[ridge,0,peak],[ridge,0,peak],'#ee8950']
  ];
  const mix=(p,q,f)=>p.map((k,i)=>k*(1-f)+q[i]*f);
  faces.sort((A,B)=>((A[0][0]+A[1][0]-B[0][0]-B[1][0])*s+(A[0][1]+A[1][1]-B[0][1]-B[1][1])*c));
  for(const [p,q,r,t,tone] of faces){
    poly([p,q,r,t],tone);
    for(let j=1;j<18;j++)poly([mix(p,t,j/18),mix(q,r,j/18)],null,'#72201945',cam.scale*.095);
    poly([p,t,r,q],null,'#ffb47b',cam.scale*.19);
  }
  trees.filter(t=>!back(t)).forEach(tree);
  return [at(0,0,peak),at(0,0,0)];
}
