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
  const admin=m.facade==='portico',labs=m.facade==='projecting';
  const h=floors*4, peak=h+m.roof;
  const eye=cam.eye;
  const at=eye?(x,y,z=0)=>orbitPoint(cam,x,y,z):(x,y,z=0)=>cameraPoint(cam,m.x+x,m.y+y,z);
  const s=Math.sin(cam.angle),c=Math.cos(cam.angle);
  const poly=(points,color,stroke,width=1)=>{
    ctx.beginPath();
    for(const p of points){
      const [x,y]=at(...p);
      ctx.lineTo(x,y);
    }
    if(color){ctx.closePath();ctx.fillStyle=color;ctx.fill()}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
  };
  const rect=(x,y,a,b,z,color)=>poly([[x,y,z],[a,y,z],[a,b,z],[x,b,z]],color);
  function box(a,b,lo,hi,top,front,side){
    const x=s>0?-a:a,y=c>0?-b:b;
    if(eye&&eye[2]<lo)rect(-a,-b,a,b,lo,'#4a4543');
    if(!eye||Math.abs(eye[1])>b)poly([[-a,y,lo],[a,y,lo],[a,y,hi],[-a,y,hi]],front);
    if(!eye||Math.abs(eye[0])>a)poly([[x,-b,lo],[x,b,lo],[x,b,hi],[x,-b,hi]],side);
    if(!eye||eye[2]>hi)rect(-a,-b,a,b,hi,top);
  }
  function oval(x,y,z,r,t,color){
    const [u,v,k=cam.scale]=at(x,y,z);
    ctx.beginPath();ctx.ellipse(u,v,r*k,t*k,0,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();
  }
  let seed=941+(labs?42:admin?27:88);
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const a=w/2+13,b=d/2+13;
  const trees=[];
  for(let i=0;i<28;i++){
    const x=i<18?(i%9-4)*(a-5)/4:(i<23?-1:1)*(a-4);
    const y=i<18?(i<9?1:-1)*(b-4):(i%5-2)*(b-9)/2;
    const height=(i<9||i>=18?4:3)+rnd()*4;
    // Sisakan celah pandang dari empat sisi.
    if(i<18&&Math.abs(x)<a*.55||i>=18&&Math.abs(y)<d*.43)continue;
    trees.push({x:x+rnd()*3-1.5,y:y+rnd()*3-1.5,height,palm:i%4===0||i===1||i===19||i===24});
  }
  if(eye){
    // Dinding tetap terlihat saat pohon ilustratif tepat di antara kamera dan gedung.
    for(const t of trees){
      const front=-(t.x*s+t.y*c);
      t.opacity=Math.min(1,Math.max(0,1-front/7+Math.max(0,cam.pitch)*7));
    }
    trees.sort((p,q)=>(q.x-p.x)*s+(q.y-p.y)*c);
  }
  ctx.save();
  const lawn=new Path2D();
  if(!eye){
    for(const [x,y] of baseOutline([{x:0,y:0,width:w,depth:d}]))lawn.lineTo(...at(x,y));
    lawn.closePath();ctx.clip(lawn);
    const grass=ctx.createLinearGradient(...at(-a,b),...at(a,-b));
    grass.addColorStop(0,'#8cb779');grass.addColorStop(1,'#cadf96');
    ctx.fillStyle=grass;ctx.fill(lawn);
  }
  for(let i=0;i<260;i++){
    const x=(rnd()*2-1)*(a-1.5),y=(rnd()*2-1)*(b-1.5);
    if(Math.abs(x)>w/2+2||Math.abs(y)>d/2+2)
      oval(x,y,.01,.2+rnd(),.18,rnd()<.5?'#89b47f80':'#e0eeb280');
  }
  rect(-w/2-3,-d/2-3,w/2+3,d/2+3,0,'#eee5cd');
  {
    const x=w/2+1,y=d/2+1;
    poly([[-x,-y],[x,-y],[x,y],[x-6,y+5],[-x-6,y+5],[-x-6,-y+5]],'#20473742');
    for(const {x,y,height:t,opacity=1} of trees){
      ctx.globalAlpha=opacity;
      const tilt=eye?Math.max(.035,cam.pitch):cam.pitch;
      oval(x-1.6,y+1,.02,t*.55,t*.31*tilt,'#1a472e40');
      oval(x,y,.02,1.6,1.6*tilt,'#355e3c40');
    }
  }
  ctx.restore();
  function tree({x,y,height:t,palm,opacity=1}){
    if(!opacity)return;
    ctx.save();
    ctx.globalAlpha=opacity;
    const r=t*.31;
    const line=(a,b,color,k)=>poly([a,b],null,color,k*(eye?at(...a)[2]:cam.scale));
    line([x,y,0],[x,y,t],'#745f45',.43);
    if(palm){
      if(cam.scale>7){
        for(let k=0;k<t;k+=.38)line([x-.05,y,k],[x+.05,y,k],'#ab8963',.47);
      }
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
    ctx.restore();
  }
  // Pada perspektif miring, pohon di seberang dinding bisa lebih dekat daripada
  // pusat gedung. Hanya dahulukan pohon yang terhalang dari sisi kamera.
  const outside=(p,q,edge)=>p>edge&&q>edge||p<-edge&&q<-edge;
  const back=t=>eye?!(outside(t.x,eye[0],w/2)||outside(t.y,eye[1],d/2)):t.x*s+t.y*c>0;
  // Dalam tampak tegak daun tak boleh menutupi bidang lantai yang bisa diketuk.
  if(!eye&&cam.pitch===0)trees.forEach(tree);
  else trees.filter(back).forEach(tree);
  box(w/2+1,d/2+1,0,.65,'#f8f3da','#c2b899','#989786');
  function facade(side){
    const dir=(side?s:c)>0?-1:1;
    const length=side?d:w,n=side?Math.round(d/4):bays,step=length/n;
    const gallery=m.facade==='gallery'&&!side&&dir===-1;
    const shade=side?'#c3beb8':admin?'#faeee1':'#f1eadc',rim=side?'#8b8b89':'#c2bdb4';
    const coord=(x,z,depth=0)=>side?[dir*(w/2+depth),x,z]:[x,dir*(d/2+depth),z];
    const pane=(x,z,u,v,tone,offset=0)=>poly([coord(x,z,offset),coord(u,z,offset),coord(u,v,offset),coord(x,v,offset)],tone);
    const l=-length/2;
    // Hindari deret jendela pada sisi pendek A dan B.
    if(side&&(admin||labs)){
      const wall=admin?'#c4aabe':'#c5c3b9',accent=admin?'#c86648':'#959a96';
      pane(l,.65,-l,h+.65,wall);
      for(let k=0;k<floors;k++){
        const z=k*4+.65;
        pane(l,z+3.3,-l,z+3.7,'#35342d40');
        pane(l,z+3.7,-l,z+4,'#ebe8df');
        for(const sign of [-1,1]){
          const edge=sign*(-l-1.8);
          pane(edge-.85,z,edge+.85,z+3.7,accent);
          pane(edge-.85,z,edge-.68,z+3.7,'#783e3845');
          if(labs){
            for(let j=0;j<6;j++){
              const x=sign*(5.6+j*1.24);
              pane(x-.58,z+.2,x+.58,z+3.3,'#d9d5c9');
              pane(x-.15,z+2.65,x+.15,z+2.99,'#777d76');
            }
          }
        }
      }
      const width=admin?3.6:4.75;
      pane(-width,.65,width,h+.25,'#544b4b');
      for(let k=0;k<floors;k++){
        const z=k*4+.65;
        pane(-width,z,width,z+.72,wall,.1);
        pane(-width,z+.72,width,z+.8,'#fbebd4',.1);
        for(let j=0;j<7;j++)
          pane(-width+.1,z+.9+j*.35,width-.1,z+1.05+j*.35,'#8a8078',.14);
      }
      for(const sign of [-1,1]){
        const x=sign*width;
        pane(x-.43,.65,x+.43,h+.6,'#eee9dc',.2);
        pane(x-.22,4.45,x+.4,h+.6,accent,.26);
      }
      // Kanopi ilustratif tanpa penanda pintu.
      const canopy=width+.9;
      const slab=(z,len,depth,col)=>poly([coord(-len,z),coord(len,z),coord(len,z,depth),coord(-len,z,depth)],col);
      slab(.7,canopy,3,'#ccc2b6');
      for(const sign of [-1,1]){
        const x=sign*(canopy-.38);
        pane(x-.24,.7,x+.24,4.25,'#8b8a85',2.4);
        pane(x-.13,.7,x+.24,4.25,'#ddd9cc',2.5);
      }
      pane(-canopy,4.1,canopy,4.54,'#e9e4da',2.88);
      slab(4.56,canopy,2.88,eye&&eye[2]<4.5?'#645c55':'#868780');
      return;
    }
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
          if(!side){
            pane(x+.44,base+2.86,x+step-.4,base+3.15,'#172f34');
            if(i&&labs){
              pane(x,base+.64,x+step,base+.76,'#495556',.14);
              pane(x,base+1.14,x+step,base+1.22,'#374649',.14);
              pane(x+step*.5,base+.64,x+step*.5+.09,base+1.22,'#354345',.14);
            }
          }
        }
        pane(x,base,x+.46,base+3.76,rim);
        pane(x,base,x+.3,base+3.76,shade);
      }
      pane(l,base+3.2,-l,base+3.67,'#2d352f55');
      pane(l,base+3.67,-l,base+3.86,shade);
      pane(l,base+3.86,-l,base+4,rim);
    }
    if(!side&&admin){
      // Palet dan motif dari sampul Tracer Study FT 2024. Sisi sebenarnya belum diketahui.
      for(const sign of [-1,1]){
        const x=sign*w*.259;
        pane(x-.86,.7,x+.86,h+.7,'#b294a7',.16);
        pane(x-.57,4.7,x+.57,h+.7,'#dc7759',.22);
        pane(x-.84,4.7,x-.56,h+.7,'#f6c29e',.23);
        pane(x-.31,.7,x+.31,4.7,'#fff3de',.27);
      }
      for(let i=0;i<3;i++){
        const z=i*4+.65;
        pane(l,z+3.41,-l,z+3.96,'#c299b1',.29);
        pane(l,z+3.96,-l,z+4.12,'#fff6eb',.3);
        for(let j=0;j<4;j++){
          const x=l+(2+j)*step;
          pane(x+.43,z+.8,x+step-.32,z+2.87,'#283d41',.07);
          pane(x+.56,z+.88,x+step-.41,z+2.61,'#516b6e',.08);
          for(let k=0;k<=3;k++){
            const col=x+.49+(step-.89)*k/3;
            pane(col-.06,z+.82,col+.06,z+2.87,'#f6ead6',.13);
          }
        }
        if(i){
          pane(-7.1,z,7.1,z+.6,'#e2d9da',.27);
          for(const dz of [.69,1.1])pane(-7.1,z+dz,7.1,z+dz+.08,'#3b4245',.28);
          for(let k=-3;k<=3;k++)pane(k*2-.05,z+.52,k*2+.05,z+1.14,'#414849',.28);
        }
      }
      // Deret bukaan tegak di bawah lubang angin, dengan bidang tengah yang menjorok.
      const inset=w*.13;
      pane(l,8.56,-l,h+.57,'#c8a8be',.29);
      pane(l,8.48,-l,8.62,'#fff2ea',.3);
      for(const sign of [-1,1]){
        for(let j=0;j<5;j++){
          const x=sign*(inset+1.2+j*2.02);
          pane(x-.59,9.06,x+.59,11.27,'#efdce0',.31);
          pane(x-.48,9.17,x+.48,11.27,'#304d53',.32);
          pane(x-.37,9.23,x+.48,11.04,'#59747c',.33);
          pane(x-.24,11.59,x+.24,12.02,'#6c545c',.33);
          pane(x-.17,11.59,x+.24,11.94,'#392e36',.34);
        }
        const x=sign*inset;
        pane(x-.4,4.53,x+.4,11.80,'#f5efe5',.32);
        pane(x-.4,4.53,x-.25,11.80,'#ac959a',.33);
      }
      pane(-inset+.4,4.59,inset-.4,11.8,'#2f4148',.35);
      for(const z of [4.7,8.65]){
        pane(-inset+.4,z,inset-.4,z+.44,'#efe4db',.36);
        pane(-1.65,z+.44,1.65,z+2.93,'#b94836',.36);
        pane(-1.5,z+.44,1.65,z+2.82,'#d96143',.37);
        pane(-.06,z+.44,.06,z+2.93,'#993b31',.38);
      }
      pane(-inset+.4,11.48,inset-.4,11.8,'#242b31',.38);
    }
    if(!side&&labs){
      // Tiga tonjolan berulang di sisi panjang denah B1. Ketinggiannya ilustratif.
      for(const mid of [-w*.285,0,w*.285]){
        const edge=mid+(s>0?-4:4);
        poly([coord(edge,.65),coord(edge,h+.65),coord(edge,h+.65,1),coord(edge,.65,1)],'#89958d');
        pane(mid-4,.65,mid+4,h+.65,'#e4dfd6',1);
        for(let i=0;i<floors;i++){
          const z=i*4+.65;
          for(let col=-2;col<=2;col++){
            const x=mid+col*1.5;
            pane(x-.74,z,x-.7,z+4,'#b4b3ac',1);
            pane(x-.48,z+.83,x+.48,z+2.95,'#abaaa4',1);
            pane(x-.32,z+.83,x+.48,z+2.95,'#253639',1);
            pane(x-.32,z+.89,x+.48,z+2.24,'#4a656c',1);
            pane(x-.16,z+3.28,x+.16,z+3.6,'#687475',1);
          }
          pane(mid-4,z+3.9,mid+4,z+4,'#b0aea0',1);
        }
      }
    }
    pane(l,h-.24,-l,h+.65,'#27292342',0);
  }
  const z=h+1;
  const roofs=roofLayout(m);
  const {u,v,flat}=roofs[0];
  // Di bawah teritis, lukis atap dari atas ke bawah sebelum dinding.
  // Di atasnya, urutan berbalik. Setiap lapisan yang lebih dekat menutupi yang jauh.
  const below=eye&&eye[2]<h+.65;
  if(below)roof();
  if(cam.pitch<1){
    if(!eye||Math.abs(eye[0])>w/2)facade(true);
    if(!eye||Math.abs(eye[1])>d/2)facade(false);
  }
  if(!below)roof();
  function roof(){
    if(flat)return deckRoof();
    roofs.sort((a,b)=>(b.x-a.x)*s+(b.y-a.y)*c);
    if(!eye){
      box(w/2+1.6,d/2+1.6,h+.45,z,'#4e433d',admin?'#f6eade':'#554744',admin?'#cbc8c3':'#393435');
      roofs.forEach(hip);
      return;
    }
    const trim=[
      [1.25,h+.26,h+.59,'#403638','#615755','#443f3e'],
      [1.53,h+.59,h+.87,'#514340','#fff2dd','#d4c6b8'],
      [1.6,h+.87,z,'#4e433d','#493631','#322f2c']
    ];
    const band=([r,...rest])=>box(w/2+r,d/2+r,...rest);
    if(eye[2]<z)roofs.forEach(hip);
    trim.filter(t=>t[1]>eye[2]).reverse().forEach(band);
    trim.filter(t=>t[1]<=eye[2]).forEach(band);
    if(eye[2]>=z)roofs.forEach(hip);
  }
  function deckRoof(){
    // Pelat dan bibir beton hanya memberi kedalaman visual pada atap datar.
    const deck=peak-.65;
    box(u,v,h+.45,peak,'#fcf8e9','#d6d4c8','#a7aca5');
    if(eye&&eye[2]<=peak)return;
    const a=u-.36,b=v-.36;
    const surface=ctx.createLinearGradient(...at(-a,b,deck).slice(0,2),...at(a,-b,deck).slice(0,2));
    surface.addColorStop(0,'#97a6a3');
    surface.addColorStop(.65,'#b5bfba');
    surface.addColorStop(1,'#d4d8ce');
    rect(-a,-b,a,b,deck,surface);
    for(let i=1;i<bays;i++){
      const x=-a+2*a*i/bays;
      rect(x-.038,-b,x+.038,b,deck,'#5365635e');
      rect(x+.038,-b,x+.11,b,deck,'#fcf8e951');
    }
    for(let j=1;j<4;j++){
      const y=-b+2*b*j/4;
      rect(-a,y-.034,a,y+.034,deck,'#596d6b52');
    }
    rect(-a,-b,a,-b+.72,deck,'#223f4054');
    rect(a-.78,-b,a,b,deck,'#223f4045');
    const x=s>0?a:-a,y=c>0?b:-b;
    poly([[-a,y,peak],[a,y,peak],[a,y,deck],[-a,y,deck]],'#abb1a9');
    poly([[x,-b,peak],[x,b,peak],[x,b,deck],[x,-b,deck]],'#879592');
    // Bibir terdekat menutup tepi pelat saat mata kamera rendah.
    const dx=s>0?-1:1,dy=c>0?-1:1;
    rect(-u,dy*b,u,dy*v,peak,'#fffbed');
    rect(dx*a,-v,dx*u,v,peak,'#eeeade');
    poly([[-u,dy*v,h+.5],[u,dy*v,h+.5],[u,dy*v,peak],[-u,dy*v,peak]],'#d6d4c8');
    poly([[dx*u,-v,h+.5],[dx*u,v,h+.5],[dx*u,v,peak],[dx*u,-v,peak]],'#a7aca5');
  }
  function hip({x,y,u,v,peak}){
    const ridge=u-v*.8;
    const left=x-u,right=x+u,front=y-v,rear=y+v;
    const west=[x-ridge,y,peak],east=[x+ridge,y,peak];
    const faces=[
      [[left,front,z],[right,front,z],east,west,admin?'#605953':'#765244'],
      [[right,rear,z],[left,rear,z],west,east,admin?'#474342':'#533f38'],
      [[left,rear,z],[left,front,z],west,west,admin?'#3c3c40':'#473936'],
      [[right,front,z],[right,rear,z],east,east,admin?'#73645a':'#90614e']
    ];
    const mix=(p,q,f)=>p.map((k,i)=>k*(1-f)+q[i]*f);
    for(const [p,q,r,t,tone] of faces){
      const [i,j]=at(...p),[k,l]=at(...q),[a,b]=at(...r);
      if((k-i)*(b-j)-(l-j)*(a-i)>=0)continue;
      const tiles=ctx.createLinearGradient(i,j,a,b);
      tiles.addColorStop(0,tone);tiles.addColorStop(1,admin?'#74675b':'#a57054');
      poly([p,q,r,t],tiles);
      const rows=Math.round(v*2.5);
      for(let row=1;row<rows;row++)
        poly([mix(p,t,row/rows),mix(q,r,row/rows)],null,'#301e1d52',cam.scale*.07);
      if(cam.scale>6){
        const cols=Math.round(Math.hypot(p[0]-q[0],p[1]-q[1])/.43);
        for(let col=1;col<cols;col++)
          poly([mix(p,q,col/cols),mix(t,r,col/cols)],null,'#f9d3a621',cam.scale*.065);
      }
      poly([p,t,r,q],null,admin?'#ac8a6d':'#d6a27f',cam.scale*.17);
    }
  }
  if(eye||cam.pitch!==0)trees.filter(t=>!back(t)).forEach(tree);
  return [at(0,0,peak),at(0,0,0)];
}
