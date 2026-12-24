// Moon Bay | the bathing beach, the floating playground, and the outer reef.
(()=>{
  setFrame(); group=world;
  const cream='#fff6d8', tar='#1a4e52', seafoam='#50c3b2', mango='#ffc060', berry='#ea7252',
    blue='#407f99', woodA='#99633e', woodB='#dfb37b', deckY=.56, rope='#f6dfb4';
  // Twined cords, clipped festoons and coconut-shell lamps.
  const fxBay=furnishings;
  function bunting(a,b,sag,n,lamps=false){
   const pt=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];
   for(let i=0;i<n;i++){
    const p=pt(i/n),q=pt((i+1)/n),u=pt((i+.22)/n),v=pt((i+.80)/n),m=pt((i+.5)/n);
    bar(p,q,.012,woodA);
    if(lamps){
     fxBay.lathe(m[0],m[1]-.119,m[2],[[0,0],[.043,.024],[.043,.079],[.023,.101]],'#ffe5a3',5,8);
     fxBay.cube(m[0],m[1]-.021,m[2],.038,.05,.038,tar)
    }else{
     m[1]-=.337-.055*cos(i);m[2]-=.055*cos(i);
     tri(u,v,m,[seafoam,berry,cream,mango][i%4])
    }
   }
  }
  const mix=(a,b,t)=>a+(b-a)*t, ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
  const yawMix=(y0,y1,t)=>y0+Math.atan2(sin(y1-y0),cos(y1-y0))*t;
  const fromP=()=>{let {x,y,z,yaw,pitch}=game.P;return{x,y,z,yaw,pitch}};
  function move(p,a,b,t){t=ease(t);for(let k of ['x','y','z','pitch'])p[k]=mix(a[k],b[k],t);p.yaw=yawMix(a.yaw,b.yaw,t)}
  const shapes=[];
  function avoid(x,z,w,d,angle=0){shapes.push([x,z,w*.5+1.04,d*.5+1.04,cos(angle*rad),sin(angle*rad)])}
  game.bayObstructed=(x,z)=>{
    if(x>60||z<0||z>86||x< -52)return false;
    for(const [cx,cz,w,d,c,s] of shapes){
      const u=x-cx,v=z-cz;
      if(abs(u*c-v*s)<w&&abs(u*s+v*c)<d)return true
    }
    return false
  };
  // Geometry for all static additions is passed through the island's instance batches.
  const discG=new T.CylinderGeometry(1,1,1,32), puffG=new T.SphereGeometry(1,12,7);
  function disc(x,y,z,r,h,c){put(discG,c,[x,y,z],[r,h,r])}
  function puff(x,y,z,rx,ry,rz,c){put(puffG,c,[x,y,z],[rx,ry,rz])}
  function pole(x,z,base,top,r=.11,c=woodA){
    bar([x,base,z],[x,top,z],r,c);for(let j=0;j<3;j++)bar([x,top-.13-j*.05,z],[x,top-.095-j*.05,z],r+.013,rope)
  }
  function lifeRing(x,y,z,rot=0,r=.52){
    const p=a=>[x+r*cos(a)*cos(rot),y+r*sin(a),z-r*cos(a)*sin(rot)];
    for(let i=0;i<24;i++)bar(p(i*TAU/24),p((i+1)*TAU/24),r*.265,i%6<2?cream:berry)
  }
  function raft(x,z,w,d,y=deckY){
    game.floor(x,z,w,d,0,y);avoid(x,z,w,d);
    box(x,y-.38,z,w-.23,.54,d-.23,tar);
    box(x,y-.156,z,w,.241,d,woodA);
    flooring(x,y,z,w,d,false,true);
    for(let j of [-1,1])box(x,y-.047,z+j*(d/2-.041),w,.096,.104,woodA);
    for(let i of [-1,1]){
      for(let j of [-1,1]){
        const X=x+i*(w*.5-.22),Z=z+j*(d*.5-.22);
        disc(X,y+.055,Z,.105,.11,woodA);disc(X,y+.115,Z,.109,.04,cream)
      }
    }
  }
  function dock(x,z,X,Z,w,y=deckY){
    const m=(x+X)*.5,n=(z+Z)*.5,angle=Math.atan2(X-x,Z-z)/rad,l=hypot(X-x,Z-z);
    game.floor(m,n,w,l+.04,angle,y);avoid(m,n,w,l,angle);
    setFrame(m,n,angle);box(0,y-.23,0,w-.06,.35,l,'#79583b');
    let count=Math.ceil(l/.27);
    for(let i=0;i<count;i++)box(0,y-.047,-l/2+(i+.5)*l/count,w,.094,l/count-.012,i%4?'#c59665':'#d4a36c');
    for(let j=0;j<Math.ceil(l/3.4);j++)for(let k of [-1,1]){
      let at=-l/2+(j+.5)*l/Math.ceil(l/3.4);
      bodyAt((w/2-.09)*k,at,.176,.176,-.25,y+.482,'post');
      pole((w/2-.09)*k,at,-.25,y+.43,.093);disc((w/2-.09)*k,y+.45,at,.086,.085,cream)
    }
    setFrame()
  }
  function pennant(x,y,z,c,heading=0){
    setFrame(x,z,heading);bodyAt(0,0,.128,.128,y-.15,y+3.78,'post');pole(0,0,y-.15,y+3.71,.058,woodA);
    tri([0,y+3.62,0],[1.23,y+3.29,.05],[0,y+3,0],c);
    tri([0,y+3.06,0],[.86,y+2.79,-.05],[0,y+2.56,0],cream);
    puff(0,y+3.75,0,.089,.089,.089,mango);setFrame();
  }
  // Two over-water swings. The moving rope frame and player share the same pendulum.
  avoid(-39,9.6,3.7,7.4);
  for(let z of [6.35,12.85])for(let k of [-1,1]){
    bar([-39+1.78*k,-.51,z],[-39,4.46,z],.15,woodA);
    game.block(-39+k*1.28,z,1.24,.33,0,-1.5,2.45);game.block(-39+k*.44,z,1.03,.33,0,2.38,4.65);
    for(let j=0;j<4;j++)bar([-39+1.49*k-j*.031*k,.31+j*.084,z],[-39+1.458*k-j*.031*k,.395+j*.084,z],.163,rope)
  }
  bar([-39,4.46,5.83],[-39,4.46,13.37],.212,woodA);
  bar([-39,4.64,5.75],[-39,4.64,13.45],.09,woodB);
  for(let k=0;k<15;k++){
    const zz=6.07+k*.47;
    tri([-38.98,4.23,zz],[-38.98,4.23,zz+.39],[-38.91,3.84,zz+.19],k%3===1?mango:k%3===2?berry:cream)
  }
  flush();
  function swing(z,fabric){
    const g=new T.Group();g.position.set(-39,4.46,z);scene.add(g);group=g;
    for(let side of [-1,1]){
      bar([0,-.16,side*.96],[0,-3.92,side*.85],.037,rope);
      for(let s of [-1,1])bar([0,-3.03,side*.87],[s*.39,-3.91,side*.86],.029,rope);
    }
    box(0,-3.96,0,.86,.13,1.92,woodA);
    box(.05,-3.828,0,.78,.14,1.6,cream);
    box(-.353,-3.68,0,.126,.46,1.59,fabric);
    flush();group=world;g.traverse(o=>{o.castShadow=false});
    let active=false;
    game.tick(t=>{if(!active)g.rotation.z=sin(t*1.61+z)*.028});
    game.action(-39,-.7,z,2.8,'荡海上秋千',()=>{
      const p0=fromP(),last={x:-37.4,z,y:-1.16,yaw:PI/2,pitch:-.075};
      const base=g.rotation.z;active=true;
      game.ride(10,(u,p)=>{
        const b=clamp((u-.105)/.79,0,1);
        const a=.895*sin(4*PI*b)*sin(PI*b)+base*(1-ease(u/.1));
        g.rotation.z=a;
        const pose={x:-39+3.28*sin(a)+.13*cos(a),z,y:4.46-3.28*cos(a)+.13*sin(a)-.47,yaw:PI/2,pitch:a*.41-.08};
        if(u<.105)move(p,p0,pose,u/.105);
        else if(u<.895)move(p,pose,pose,1);
        else move(p,pose,last,(u-.895)/.105);
      },()=>{active=false;g.rotation.z=0},'海上秋千')
    })
  }
  swing(8,berry);swing(11.2,seafoam);
  game.poi('swing','海上秋千',-39,8,'从主宅前的沙滩游来，在绳椅旁坐下荡向月牙湾。',3.8);

  // Timber arrival pontoon and central shortcut from the finish back to the start.
  dock(-36.25,44,-25.45,44,2.58);
  raft(-22,44,7,7);dock(-22,47.5,-22,59.5,2.32);
  raft(-22,62,5,5);
  for(let x of [-25,-19.24])pennant(x,deckY,41.1,berry);
  bunting([-25,4.0,41.1],[-19.24,4.0,41.1],.408,14);
  lifeRing(-24.289,1.536,41.20,0,.405);
  bar([-24.289,1.66,41.18],[-24.289,2.23,41.18],.026,rope);
  for(let x of [-25,-19.24])pole(x,40.96,.09,1.24,.082);
  pole(-22.96,49.8,.01,1.36,.077);
  lifeRing(-22.861,1.024,49.8,PI/2,.397);
  // A rolling string of alternating pontoons. Each gate can be touched in sequence.
  const gates=[[-13.5,44,PI/2],[-8.5,48,PI*.86],[-9.6,54.2,PI*1.155],[-15.5,60,PI*1.35],[-22,62,-PI/2]];
  function mat(x,z,angle,w,l,y,c){
    setFrame(x,z,angle);
    box(0,y-.26,0,w-.16,.32,l-.16,c);fxBay.cube(0,y-.081,0,w-.486,.149,l-.113,cream,.054,1);
    fxBay.cube(0,y-.056,0,w-.74,.123,l-.32,c,.055,1);
    for(let s of [-1,1])bar([s*(w*.5-.14),y-.13,-l/2],[s*(w*.5-.14),y-.13,l/2],.165,cream);
    for(let k of [-1,1]){
     bar([k*.52,y+.025,-.11],[0,y+.025,.18],.049,tar,true);
     for(let j of [-1,1]){
      let q=k*(w*.5-.371),a=j*l*.202;
      box(q,y+.023,a,.135,.044,.233,tar);
      bar([q,y+.022,a-.086],[q,y+.106,a-.06],.024,rope);
      bar([q,y+.106,a-.06],[q,y+.106,a+.06],.024,rope);
      bar([q,y+.106,a+.06],[q,y+.024,a+.086],.024,rope)
     }
    }
    setFrame();
    game.floor(x,z,w,l+.03,angle,y); avoid(x,z,w,l,angle)
  }
  function roll(x,z,X,Z,n,c){
    let ang=Math.atan2(X-x,Z-z)/rad,len=hypot(X-x,Z-z);
    for(let i=0;i<n;i++){
      let k=(i+.5)/n;
      mat(mix(x,X,k),mix(z,Z,k),ang,2.45,len/n+.02,.355+.13*sin(PI*k),i%2?mango:c)
    }
  }
  roll(-18.5,44,-14.84,44,2,berry);
  roll(-12.47,44.66,-9.47,47.15,2,seafoam);
  roll(-8.64,49,-9.41,53,3,blue);
  roll(-10.52,55.12,-13.57,58.11,3,seafoam);
  roll(-18,60.8,-19.85,61.39,1,berry);
  for(let [x,z] of gates.slice(0,3)){
    fxBay.lathe(x,0,z,[[1.62,-.1],[1.747,.044],[1.818,.172],[1.818,.252],[1.76,.37]],tar,0,30);
    fxBay.lathe(x,0,z,[[1.76,.34],[1.846,.43],[1.83,.49],[1.698,.53],[1.541,.503],[1.375,.431]],cream,0,30);
    fxBay.lathe(x,0,z,[[1.495,.428],[1.49,.531],[1.405,.545],[0,.545]],seafoam,1,32);
    for(let m=0;m<18;m++){
     const a=TAU*m/18,xx=x+1.691*cos(a),zz=z+1.691*sin(a);
     fxBay.cube(xx,.535,zz,.122,.022,.184,'#d4a572',0,0,0,-a)
    }
    game.floor(x,z,3.01,3.01,0,.55);avoid(x,z,3.54,3.54)
  }
  // For each arch, the luminous numbered disk is visible from either direction.
  function badge(labelText){
    const el=document.createElement('canvas'); el.width=el.height=128;
    let c=el.getContext('2d');c.fillStyle='#fff9ea';c.beginPath();c.arc(64,64,60,0,TAU);c.fill();
    c.fillStyle='#165251';c.textAlign='center';c.textBaseline='middle';c.font='bold 85px sans-serif';c.fillText(labelText,64,69);
    const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;
    return new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}))
  }
  const tokens=[];
  for(let i=0;i<5;i++){
    const [x,z,d]=gates[i],r=1.66,h=2.47;
    const v=(s,y)=>[x+s*cos(d),y,z+s*sin(d)];
    const arch=Array.from({length:21},(_,k)=>v(r*cos(PI*k/20),h+1.18*sin(PI*k/20)));
    if(i!==3){
      for(let s of [-1,1]){
        const p=v(s*r,.09);game.block(p[0],p[2],.22,.22,0,-1,2.58);
        bar(v(s*r,.09),v(s*r,h),.154,berry);
        for(let k=0;k<3;k++)bar(v(s*r,.37+.58*k),v(s*r,.58+.58*k),.157,cream)
      }
      for(let n=0;n<20;n++)bar(arch[n],arch[n+1],.157,n<6||n>=14?berry:cream)
    }
    const pos=i===3?[-17.55,3.94,57.53]:v(0,4.22);
    if(i===3){bar([-17.55,.18,57.53],[-17.55,3.61,57.53],.085,woodA);game.block(-17.55,57.53,.14,.14)}
    const icon=badge(String(i+1));icon.position.set(...pos);icon.scale.setScalar(.94);
    scene.add(icon);tokens.push(icon);
  }

  // Sea trampoline just before the finish. It remains an independent activity.
  const tx=-15.5,tz=60;
  disc(tx,.15,tz,3.31,.48,tar);disc(tx,.39,tz,2.92,.18,tar);
  for(let j=0;j<42;j++){
    let a=TAU*j/42,b=TAU*(j+1)/42;
    const p=(ang,r,h)=>[tx+r*cos(ang),h,tz+r*sin(ang)];
    bar(p(a,2.87,.42),p(b,2.87,.42),.34,[berry,mango,cream][Math.floor(j/7)%3]);
    bar(p(a,1.39,.476),p(b,1.39,.476),.036,cream);
  }
  disc(tx,.481,tz,.69,.034,berry);
  for(let a of [0,2.09,4.19])bar([tx,.52,tz],[tx+cos(a)*.4,.52,tz+sin(a)*.4],.064,cream);
  game.surface((x,z)=>{
    if(abs(x-tx)>3.24||abs(z-tz)>3.24)return null;
    const r=hypot(x-tx,z-tz);
    return r<2.51?.495:r<3.24?.46+sqrt(max(0,.13-(r-2.87)**2)):null
  });
  avoid(tx,tz,6.5,6.5);
  function board(x,y,z,w,h,r,label,small,main=tar){
    const sheet=document.createElement('canvas');sheet.width=768;sheet.height=256;
    const pen=sheet.getContext('2d');
    pen.fillStyle=main;pen.fillRect(0,0,768,256);pen.strokeStyle=cream;pen.lineWidth=4;pen.strokeRect(12,12,744,232);
    pen.textBaseline='middle';pen.textAlign='center';
    pen.fillStyle=cream;pen.font='bold 84px "PingFang SC","Microsoft YaHei",sans-serif';pen.fillText(label,384,93,724);
    pen.font='bold 44px sans-serif';pen.fillStyle=mango;pen.fillText(small,384,193,720);
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
    const pl=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));pl.rotation.y=rad*r;pl.position.set(x,y,z);world.add(pl);
    setFrame(x,z,r);
    box(0,y,-.058,w+.1,h+.10,.09,woodA);
    for(let j of [-1,1])pole(j*w*.36,-.12,-.27,y,.064);
    setFrame()
  }
  board(-22,1.95,40.85,3.65,1.22,0,'月牙浮桥赛　→','按顺序穿过 1 至 5 号门');
  game.block(-22,40.82,3.68,.18);
  board(-22,1.95,40.57,3.65,1.22,180,'←　浮桥乐园','滑道　 ·　 跳床　 ·　 浮桥赛');
  board(-24.32,1.83,47.05,2.07,.76,180,'←　起点','水上浮桥赛');
  game.block(-24.32,47.1,2.1,.16);
  board(-24.32,1.83,47.32,2.07,.76,0,'←　滑道','右转可上岸');
  let next=0,elapsed=0,racing=false,record=Infinity,remain=0;
  game.cancelRace=()=>{racing=false};
  function triggerRace(){
    next=0;elapsed=0;remain=30;racing=true;
    game.chime();game.notice('30 秒浮桥赛 · 向东出发，依次通过 1 至 5 号门！')
  }
  game.poi('park','浮桥乐园',-22,44,'在双旗木台开始浮桥赛。沿数字穿门，在 4 号跳床弹起，终点可登塔滑入海湾。',6.8);
  game.action(-22,deckY,44,3.2,()=>racing?'重新开始浮桥赛':record<Infinity?'再跑一圈 · 最佳 '+record.toFixed(1)+' 秒':'开始 30 秒浮桥赛',triggerRace);
  game.action(tx,.52,tz,2.3,'海上蹦床 · 弹向天空',()=>{
    const start=fromP(),land={x:tx,z:tz,y:.50,yaw:.47,pitch:-.11};
    game.ride(5.35,(u,p)=>{
      const b=(u-.13)/.87;
      if(b<=0){move(p,start,land,u/.13);return}
      const [j,amp]=b<.46?[b/.46,7.25]:b<.77?[(b-.46)/.31,3.3]:[(b-.77)/.23,1.69];
      const rise=4*j*(1-j);
      p.x=tx;p.z=tz;p.y=.50+amp*rise;
      p.pitch=-.11-amp*.051*rise;p.yaw=.47;
    },()=>game.chime(),'海上蹦床')
  });
  game.tick((t,dt)=>{
    for(let i=0;i<5;i++){
      let hot=racing&&i===next;
      tokens[i].material.color.set(hot?mango:racing&&i<next?'#8bd3ba':'#fff6dd');
      tokens[i].scale.setScalar(hot?1.17+sin(5*t)*.062:.94);
    }
    if(!racing)return;
    elapsed+=dt;
    let left=Math.ceil(30-elapsed);
    if(left<=0){racing=false;game.notice('时间到 · 回双旗木台可以再试一次');return}
    if(left<remain&&(left===20||left===10||left===5||left===3)){
      remain=left;game.notice('还剩 '+left+' 秒 · 前往 '+(next+1)+' 号门')
    }
    const [x,z]=gates[next],p=game.P;
    if(game.boating||state.travel||p.y<.15||p.y>2.6||hypot(p.x-x,p.z-z)>(next===3?2.35:1.58))return;
    next++;game.chime();
    if(next===5){
      const best=elapsed<record;record=min(elapsed,record);racing=false;
      game.notice((best?'新纪录！':'完赛！')+' 用时 '+elapsed.toFixed(1)+' 秒 · 从西边的阶梯去滑水');
    }else game.notice('已通过 '+next+' / 5　·　'+left+' 秒，前往 '+(next+1)+' 号门')
  });
  // Timber water-slide tower with deck, shaded lookout, realistic stair treads, and an open half-pipe.
  raft(-30.72,62,4.3,4.6,4.49);
  game.block(-30.72,62,4.27,4.52,0,-2,3.23);
  for(let k of [-1,1]){
    for(let s of [-1,1])pole(-30.72+s*2,62+k*2.13,-.26,7.68,.117);
    for(let h of [.32,.62,1])bar([-32.72,4.49+h,62+k*2.13],[-28.72,4.49+h,62+k*2.13],.044,woodA);
    game.block(-30.72,62+k*2.13,4.23,.12,0,3.18,6);
    game.block(-28.61,62+k*1.76,.22,.86,0,-1.42,7.68);
    for(let s of [-1,1])bar([-32.72+s*.08,-.13,62+k*2.13],[-28.72+s*.08,4.24,62+k*2.13],.055,woodA)
  }
  awning(-30.72,62,7.49,4.46,4.54,'#fff3d8',4.49);
  bunting([-32.95,7.046,64.27],[-28.49,7.876,64.27],.316,12);
  pennant(-29.37,7.54,62.51,berry,21);
  lifeRing(-30.55,5.26,64.28,0,.44);
  board(-30.57,3.51,64.32,3.02,1,0,'海湾滑梯','往东登梯　→');
  let count=19,run=4.30,rise=4.49-.56;
  const stepY=j=>.56+rise*(j+1)/count;
  for(let j=0;j<count;j++){
    let x=-24.4-run*(j+.5)/count,y=stepY(j),l=run/count;
    box(x,y-.127,62,l+.008,.255,2.42,j%2?'#ca9362':'#dca879');
    if(j%4===0)for(let s of [-1,1])pole(x,62+s*1.18,-.2,y+.98,.063)
  }
  game.surface((x,z)=>abs(z-62)<=1.23&&x>=-28.71&&x<=-24.39?mix(.56,4.49,clamp((-x-24.39)/4.3,0,1)):null);
  avoid(-26.55,62,4.44,2.7);
  for(let k of [-1,1]){
    bar([-24.3,1.6,62+k*1.2],[-28.71,5.49,62+k*1.2],.073,woodA);
    bar([-24.3,.39,62+k*1.2],[-28.71,4.21,62+k*1.2],.14,woodA);
    game.block(-26.55,62+k*1.21,4.53,.13,0,-2,5.48)
  }
  const pipe=new T.CatmullRomCurve3([[-32.78,4.46,62],[-35.52,4.18,61.75],[-37.75,3.55,59.72],[-37.43,2.9,56.65],[-35.5,1.79,54.48],[-32.2,.73,53.05],[-29.28,.25,52.39]].map(q=>new V(...q)));
  smoothChute(pipe,1.08,seafoam,cream);
  function cross(u){
    let p=pipe.getPointAt(u),v=pipe.getTangentAt(u);v.y=0;v.normalize();
    let cut=(i,r=1.079)=>{let a=(i/14-.5)*PI;return [p.x+v.z*sin(a)*r,p.y+1.08-cos(a)*r,p.z-v.x*sin(a)*r]};
    return{p,v,cut}
  }
  for(let j=0;j<=52;j++){
    let part=cross(j/52);
    if(j%10===2){
      let {x,y,z}=part.p;
      bar([x,-.48,z],[x,y-.06,z],.16,woodA);
      for(let k=0;k<14;k++)bar(part.cut(k,1.16),part.cut(k+1,1.16),.059,woodB);
      game.block(x,z,.36,.36,0,-1.16,y+.037);
      avoid(x,z,3.68,3.68);
    }
    if(j%4===2&&part.p.y<1.88){
      game.block(part.p.x,part.p.z,2.12,1.4,Math.atan2(part.v.x,part.v.z)/rad,-1,part.p.y+1)
    }
    if(j>1&&j%2===1&&part.p.y>=1.88){
      game.block(part.p.x,part.p.z,2.08,.841,Math.atan2(part.v.x,part.v.z)/rad,part.p.y-.112,part.p.y+1.063,'slide')
    }
  }
  game.block(-32.7,62,.19,4.27,0,3.17,6.2);
  game.action(-31.36,4.49,62,2.29,'沿弧形滑道入海',()=>{
    const init=fromP(),entry={x:-32.02,y:3.96,z:62,yaw:-PI/2,pitch:-.32};
    const last=cross(1),yaw=Math.atan2(last.v.x,-last.v.z);
    game.ride(4.65,(u,p)=>{
      if(u<.21){move(p,init,entry,u/.21);return}
      if(u<.84){
        const f=(u-.21)/.63,s=f*(.28+.72*f),a=cross(s);
        p.x=a.p.x+.76*(1-ease(f/.24));p.z=a.p.z;
        p.y=a.p.y-.52;
        p.yaw=Math.atan2(a.v.x,-a.v.z);p.pitch=-.32-.12*sin(PI*s);
        return
      }
      const k=(u-.84)/.16;
      p.x=last.p.x+last.v.x*2.75*k;p.z=last.p.z+last.v.z*2.75*k;
      p.y=mix(last.p.y-.52,-1.16,ease(k))-.20*sin(PI*k);
      p.yaw=yaw;p.pitch=mix(-.32,-.035,ease(k));
    },()=>game.chime(),'海湾滑梯')
  });

  // Open-air lookout at the south edge, connected to the quiet side of Blueberry Beach.
  dock(55.5,56,47.2,63.2,2.72);
  dock(47.2,63.2,38.5,72,2.72);
  raft(32,76,15,10,.73);
  raft(47.2,63.2,3.7,3.7,.56);
  // Wide seamless white shade membrane, woven hammocks, low drinks counter and reef steps.
  awning(29.9,74.78,4.52,9.9,6.43,'#fff5d8',.75);
  for(let x of [24.95,34.85])for(let z of [71.565,77.995])game.block(x,z,.14,.14);
  bunting([24.95,4.06,77.995],[34.85,4.89,77.995],.76,21,true);
  bunting([24.95,4.89,71.565],[34.85,4.06,71.565],.77,18);
  for(let x of [26.84,28.78,30.92,32.97])fxBay.pendant(x,3.372,73.04,.351,4.80,true);
  for(let side of [-1,1]){
    let x=29.8+side*2.977;
    fxBay.lathe(x,1.869,73.32,[[.146,0],[.22,.124],[.223,.184],[.19,.184],[.12,.06],[0,.051]],'#976c49');
    for(let i=0;i<5;i++){
     const h=i*1.54;
     puff(x+.105*cos(h),2.032+.049*(i===4),73.32+.11*sin(h),.083,.077,.089,[mango,berry,'#a8b841','#f5af46','#5d9f6d'][i])
    }
    fxBay.lamp(x,1.872,72.54,.165)
  }
  for(let k of [-1,1]){
    const x=29.9+k*3.181;
    fxBay.vessel(x,1.889,72.904,.131,.336,'#40625f');
    fxBay.bouquet(x,2.19,72.904,.325)
  }
  for(let x of [28.05,31.85]){
    
    for(let j=1;j<20;j++){
      bar([x-1.79,.88,80.91+j*.179],[x+1.79,.88,80.91+j*.179],.027,rope);
      bar([x-1.79+j*.179,.89,81],[x-1.79+j*.179,.89,84.48],.027,rope)
    }
    for(let side of [-1,1])box(x+1.79*side,.78,82.72,.16,.24,3.68,woodA);
    box(x,.78,84.49,3.67,.24,.16,woodA);
    fxBay.cube(x,.974,81.42,1.8,.279,.65,x>30?seafoam:berry,.111,1);
    for(let side of [-1,1])fxBay.cube(x+side*.657,1.117,81.423,.077,.011,.466,cream,0,1);
    game.floor(x,82.72,3.8,3.64,0,.913);
  }
  avoid(29.95,82.72,7.5,3.82);
  box(29.8,1.22,73,6.49,1.02,1.21,woodA);
  for(let k=0;k<28;k++)box(26.69+.229*k,1.24,73.64,.101,1,.16,woodB);
  fxBay.cube(29.8,1.778,73,6.78,.17,1.62,'#eed9b9',.038);
  for(let j of [-1,1])fxBay.cube(29.8,1.736,73+j*.822,6.77,.043,.047,'#b78e51');
  for(let n=0;n<3;n++){
   const xx=29.803+n*.232;
   let tone=['#356258','#9b5427','#346975'][n];
   fxBay.lathe(xx,1.865,72.68,[[.061,0],[.079,.017],[.079,.203],[.073,.253],[.053,.28],[.029,.315],[.028,.393],[.034,.405],[.034,.426],[.023,.428],[.022,.367],[0,.341]],tone,19,28);
   fxBay.lathe(xx,1.865,72.68,[[.08,.075],[.08,.208]],'#f3e9d5',14,28);
   for(let y of [.089,.188])fxBay.lathe(xx,1.865,72.68,[[.081,y],[.081,y+.005]],tone,14,28);
   fxBay.lathe(xx,1.865,72.68,[[.035,.394],[.036,.436],[.031,.444],[0,.444]],'#bb8544',13,24);
   fxBay.cube(xx,2.008,72.599,.06,.054,.002,tone,0,14,0,0,.785)
  }
  game.block(29.8,73,6.78,1.64,0,.652,1.921,'seat');
  for(let k=0;k<5;k++){
    let x=27.2+1.24*k;
    disc(x,1.16,74.47,.085,.91,woodA);disc(x,1.53,74.47,.304,.11,woodA);disc(x,1.62,74.47,.305,.116,seafoam);
    fxBay.shadow(x,.733,74.47,1.06,1.04);
    fxBay.lathe(x,.736,74.47,[[.29,0],[.29,.046],[.125,.106],[.106,.164]],woodA,0,18);
    fxBay.lathe(x,1.079,74.47,[[.196,-.024],[.211,.006],[.201,.03],[.189,.017]],'#c3a16d',0,18);
    game.block(x,74.47,.48,.48,0,.652,1.239,'seat')
  }
  for(let k=0;k<4;k++){
    let x=27.35+k*1.65;
    let z=73.053+(k%2)*.125;
    const rim=1.866;
    const shell=k%2?'#a08549':'#819038';
    fxBay.lathe(x,rim,z,[[0,.001],[.196,.001],[.206,.01],[.206,.023],[.195,.031],[.178,.021],[.0,.019]],woodA,0,36);
    fxBay.lathe(x,rim,z,[[.071,.016],[.112,.029],[.147,.094],[.155,.163],[.144,.216],[.118,.252],[.099,.279],[.073,.286],[.061,.275],[.056,.254],[.02,.22]],shell,18,36);
    fxBay.lathe(x,rim,z,[[.108,.265],[.086,.284],[.057,.286],[.052,.269],[0,.264]],cream,19,29);
    fxBay.lathe(x,rim,z,[[0,.268],[.051,.265],[.05,.27],[0,.272]],'#a58d66',19,29);
    fxBay.cord(x,rim,z,[[0,.272,0],[.047,.415,.012],[.09,.493,.012],[.159,.518,.023]],.009,'#cc6541',14,0,0,0,8);
    for(let m=0;m<2;m++){
      let slice=fxBay.vertices(x-.064,rim+.291,z+.05,m?'#efd879':'#83a33f',19,-.496,-.29,.4);
      fxBay.grid(slice,22,3,(u,v)=>[cos(TAU*u)*v*(m?.043:.052),sin(TAU*u)*v*(m?.043:.052),m?-.005:0,.953-.195*cos(57*u)])
    }
    // Narrow fibres radiating from the crown of each coconut.
    for(let m=0;m<13;m++){
     let theta=m*TAU/13;
     let stalk=[[.079,.023],[.128,.049],[.151,.117],[.155,.156],[.144,.211],[.114,.25],[.101,.266]].map(([r,h])=>[r*cos(theta),h,r*sin(theta)]);
     fxBay.cord(x,rim,z,stalk,.00091,k%2?'#80552d':'#676c38',14,0,0,0,3)
    }
  }
  planter(25.6,72.6,.47,.73);planter(34.3,72.45,.48,.73);
  for(let x of [36.15,37.8])lounge(x,78.7,-17,.74);
  parasol(37.17,77.01,1.93,.73);
  game.block(37.17,77.01,.17,.17);
  for(let k=0;k<5;k++)box(39.76+.322*k,.586-.178*k,75.32,.34,.18,2.3,woodB);
  avoid(40.51,75.32,2.4,2.7);
  game.surface((x,z)=>x>39.5&&x<41.4&&abs(z-75.32)<1.21?.72-.55*(x-39.5):null);
  // Pair of hammocks suspended over the water.
  game.poi('reef','浮岛茶吧',32,76,'从东岸的小浮桥过来，喝一杯椰青，躺上网床看海。',6.8);
  game.action(29.65,.74,75.22,2.68,'喝一杯冰椰青',()=>{
    game.chime();game.notice('清甜的椰子水 · 海面网床在吧台另一侧。')
  });
  for(let x of [28.05,31.85])game.action(x,.89,82.38,1.88,'在网床上看海',()=>{
    const a=fromP(),b={x,z:82.09,y:.021,yaw:PI-.26,pitch:.29};
    game.ride(7,(f,p)=>{
      let k=clamp((f-.18)/.64,0,1);
      b.pitch=.29+.09*sin(k*PI);b.yaw=PI-.26+.63*ease(k);
      move(p,a,b,min(f,1-f)/.18);
    },()=>{},'海风小憩')
  });
  fxBay.finish();
  flush();setFrame();group=world
})();

