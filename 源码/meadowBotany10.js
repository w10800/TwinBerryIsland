// Five working field gardens. Local +Z points back to the path. The host
// owns the grade, the road connection, map entries, batching and tick loop.
function MeadowBotany10(ctx){
 const {m,fine:f,far,at,lot,group,box,skin}=ctx;
 const {oak,ipe,plain,brushed:metal,travertine:stone,wool,softGlass:glass,luminous:light,hash,lerp:L}=R8;
 const {sin,cos,PI,min,max,abs,sqrt,hypot}=Math,TAU=2*PI,sides=[-1,1],idx=lot.index;
 const cream=0xf1ead7,limestone=0xd5c7ac,reeds=0xc29d69,bronze=0xa48050,ash=0xb99872,dark=0x2a4341,teak=0x73523d,
   petrol=0x22575e,moss=0x6b8c53,fern=0x396749,leaf=0x8ea653,gold=0xf6bb43,sun=0xffe8b7,
   coral=0xda6c54,iris=0x8c83bb,berry=0x803751;
 const catalog=[
  ['青藤花舍','沿玻璃拱廊走到花台，照着花谱插出一瓶当季花束。','stone'],
  ['栖光叶印坊','挑选植物染色，滚过拓板，让叶脉在棉纸上显出来。','wood'],
  ['流晶茶泉','在溪石茶台把握出水时机，为三只茶盏斟出合适的水量。','stone'],
  ['星环观鸟汀','在芦苇掩体里守候白鹭，等它穿过取景环时记录飞姿。','grass'],
  ['彩翼访花园','引导蝴蝶在两排花丛中传粉，观察三种花的配对结果。','grass']
 ];
 const [title,desc,surface]=catalog[idx],actions=[],views=[];
 const clamp01=t=>min(1,max(0,t)),smooth=t=>{t=clamp01(t);return t*t*(3-2*t)};
 const view=(tag,eye,target,fov)=>views.push({id:lot.id+'_'+tag,eye,target,fov});
 const up=(v,h)=>[v[0],v[1]+h,v[2]];
 function rod(b,a,c,r,col,M=metal,N=6){b.pole(a,c,r,col,M,N)}
 function post(x,z,h,r=.094,c=teak,M=oak){
  m.disc(x,h/2,z,r,h,c,M,8);box(x,z,1.87*r,1.87*r,0,h,'post');
  f.disc(x,.079,z,r+.043,.15,bronze,metal,10);
  f.disc(x,h-.118,z,r+.024,.075,bronze,metal,10)
 }
 function blade(b,x,y,z,a,length,w,lift,c,M=plain){
  const u=sin(a),v=cos(a);
  const p=(d,t,h)=>[x+length*d*u+t*w*v,y+lift*d+h*length,z+length*d*v-t*w*u];
  for(let k of sides){
   b.face(p(0,0,0),p(.28,k*.71,.113),p(.634,k,.106),p(.489,0,.202),c,M);
   b.face(p(.489,0,.202),p(.634,k,.106),p(1,0,-.043),p(.807,0,.098),c,M)
  }
 }
 function tuft(b,x,y,z,s,id,n=9){
  for(let j=0;j<n;j++){
   const r=hash(j,id),h=hash(100+j,id);
   blade(b,x,y,z,j*2.4+id,s*(.385+r*.673),s*(.067+.124*h),s*(.169+.534*h),
    [0x244e3d,0x437c56,0x698f52,0x829853,0x406b43][j%5])
  }
 }
 // A flower is constructed around the sepal. The tilted disk is visible
 // both overhead and from the seated eye. Folded tips catch the light.
 function petalHead(b,x,y,z,r,c,n=7,a=0,tilt=.727){
  const sn=sin(tilt),cs=cos(tilt);
  for(let j=0;j<n;j++){
   const d=a+TAU*j/n,U=cos(d),V=sin(d);
   const pt=(t,w,h)=>{
    let u=(t*U-w*V)*r,v=(t*V+w*U)*r;
    return [x+u,y+cs*h*r-sn*v,z+cs*v+sn*h*r]
   };
   const span=2.037/n;
   b.face(pt(.04,0,0),pt(.46,-span,.204),pt(.897,-span*.83,.24),pt(.69,0,.063),c,plain);
   b.face(pt(.04,0,0),pt(.69,0,.063),pt(.897,span*.83,.24),pt(.46,span,.204),c,plain);
   b.face(pt(.69,0,.063),pt(.897,-span*.83,.24),pt(1,0,.247),pt(.897,span*.83,.24),c,plain)
  }
  rod(b,[x,y,z],[x,y+cs*r*.234,z+sn*r*.234],r*.235,c===gold?berry:gold,plain,9)
 }
 function bloom(b,x,y,z,s,c,seed,shape=0){
  const dx=.171*s*cos(seed),dz=.146*s*sin(seed),u=x+dx,v=z+dz;
  rod(b,[x,y,z],[u,y+s,v],s*.012,fern,plain,5);
  for(let j=0;j<3;j++){
   const t=.264+j*.183;
   blade(b,x+t*dx,y+s*t,z+t*dz,seed+j*2.4,.327*s,.076*s,.132*s,j===1?fern:moss)
  }
  if(shape===1){
   for(let i=0;i<5;i++)petalHead(b,u+dx*.22*sin(i),y+s*(.733+i*.072),v,.101*s,c,5,i*1.6,.4+i*.23)
  }else{
   petalHead(b,u,y+s,v,s*(shape===2?.218:.165),c,shape===2?10:7,seed);
   if(shape===2)petalHead(b,u,y+s*1.033,v+.023*s,s*.139,c,8,seed+.36)
  }
 }
 function shape(b,x,y,z,profile,c,M,n=14){
  const g=new T.LatheGeometry(profile.map(v=>new T.Vector2(v[0],v[1])),n);
  b.primitive(g,x,y,z,1,1,1,c,M);g.dispose()
 }
 function bed(x,z,w,d,flowers,seed,h=.446){
  m.panel(x,h*.5,z,w,h,d,limestone,stone);
  f.panel(x,h+.013,z,w-.103,.048,d-.116,0x493c30,ipe);
  box(x,z,w,d,0,h+.093);
  for(let k of sides){
   m.face([x-w*.5,h-.146,z+k*d*.505],[x-w*.5,h-.107,z+k*d*.505],[x+w*.5,h-.107,z+k*d*.505],[x+w*.5,h-.146,z+k*d*.505],bronze,metal);
   m.panel(x+k*w*.488,h+.048,z,.092,.081,d+.021,limestone,stone)
  }
  const n=min(idx===0?5:6,Math.ceil(w*d*1.42));
  for(let i=0;i<n;i++){
   const a=x+(hash(seed,i)-.5)*(w-.388),v=z+(hash(8+i,seed)-.5)*(d-.273),s=.35+hash(i,seed)*.421;
   tuft(f,a,h+.036,v,s,i,7);
   if(i%2===0)bloom(f,a,h,v,s+.121,flowers[i%flowers.length],seed*3+i);
   if(i%3===0)tuft(m,a,h,v,s,i,5)
  }
 }
 function gardenPot(x,z,s,seed,c){
  const h=s*.624;
  shape(m,x,0,z,[[.231*s,0],[.34*s,h*.116],[.405*s,h*.896],[.399*s,h],[0,h]],seed%2?teak:petrol,stone,10);
  f.disc(x,h*.879,z,.413*s,s*.042,bronze,metal,14);
  tuft(m,x,h,z,s*.739,seed,6);tuft(f,x,h,z,s*.879,seed);
  for(let j=0;j<3;j++)bloom(f,x+.184*s*sin(2*j),h,z+.166*s*cos(2*j),s*(.713+j*.133),c,j+seed,j===1?2:0);
  box(x,z,.727*s,.724*s,0,h+.266)
 }
 function bench(x,z,w,a=0){
  const p=(u,y,v)=>[x+cos(a)*u+sin(a)*v,y,z+cos(a)*v-sin(a)*u];
  for(let k of sides){
   const u=k*(w/2-.223);
   rod(m,p(u,.021,.261),p(u,.48,.143),.047,dark);
   rod(m,p(u,.021,-.231),p(u,.916,-.337),.047,dark)
  }
  for(let j=0;j<5;j++)m.panel(...p(0,.496,(j-2)*.131),w,.071,.114,ash,oak,0,[0,a,0]);
  for(let j=0;j<2;j++)m.panel(...p(0,.73+j*.145,-.32),w,.124,.077,ash,oak,0,[-.109,a,0]);
  box(x,z,w,.709,0,.938,'seat',a)
 }
 function desk(x,z,w,d,h,c=ash){
  m.panel(x,h-.071,z,w,.142,d,c,oak);
  f.panel(x,h-.172,z,w-.108,.066,d-.08,bronze,metal);
  for(let k of sides){
   const u=x+k*(w*.5-.295);
   for(let j of sides)rod(m,[u,.028,z+j*d*.352],[u,h-.087,z+j*d*.28],.061,dark,metal);
   f.panel(u,.197,z,.094,.091,d*.699,bronze,metal)
  }
  box(x,z,w,d,0,h)
 }
 function lantern(x,y,z,ceiling,r=.187){
  rod(f,[x,y,z],[x,ceiling,z],.011,bronze);
  shape(f,x,y,z,[[.39*r,0],[r,.34*r],[r,1.01*r],[.31*r,1.53*r],[0,1.53*r]],sun,light,14);
  for(let j=0;j<8;j++){
   const a=j*TAU/8;
   rod(f,[x+r*sin(a),y+.22*r,z+r*cos(a)],[x+r*sin(a),y+r*1.193,z+r*cos(a)],.009,bronze)
  }
 }
 // Every articulated part uses just one vertex-colour batch. Neither the
 // three host builders nor materials owned by other venues are modified.
 function object(name,build){
  const node=new T.Group(),b=R8.model(node,false);
  build(b);b.end();
  const o=node.children[0];o.name=title+' · '+name;group.add(o);return o
 }
 function mark(x,y,z,w,text,en,a=0){
  f.panel(x,y,z,w+.049,.262*w+.04,.064,bronze,metal,0,[0,a,0]);
  R8.plaque(group,x+.037*sin(a),y,z+.037*cos(a),text,en,w,a,{bg:'#213d38',ink:'#fff3d8',rim:'#d1b389'})
 }
 function register(x,z,r,label,fn){
  ctx.action(x,0,z,r,label,fn);actions.push({x,y:0,z,r,label})
 }
 // One stationary trip per site. The in-world work survives until the
 // next attempt. No profile writes, inventory, payment or album snapshots.
 function begin(label,eye,target,fov,buttons,reset,update,finish){
  const s={kind:'rest9',title:label,exit:{...P},botany:lot.id,stage:0,won:false,pad:false,
   buttons:[...buttons,['KeyR','重来',a=>reset(a)],['KeyQ','离开',()=>Trips.leave(true)]]};
  s.enter=()=>reset(s);
  s.tick=dt=>update(s,dt);
  s.lens=t=>{
   const e=typeof eye==='function'?eye(s,t):eye,g=typeof target==='function'?target(s,t):target;
   // Maintain the full horizontal working area on tall displays. Trips
   // adds 11 degrees in portrait, so compensate before handing it the lens.
   const aspect=innerWidth/innerHeight,want=Math.tan(fov*PI/360)*max(1,1.607/aspect);
   const half=min(idx===3?.876:.956,want),pull=idx===3?1:want/half;
   const aim=g.map((u,j)=>u+(e[j]-u)*pull);
   Trips.gaze(at(...aim),at(...g),Math.atan(half)*360/PI-(aspect<1?11:0))
  };
  s.free=()=>finish?.(s);
  return Trips.begin(s)
 }
 function say(s,task,hint,ratio){Trips.status(s.won?'完成 · '+task:task,hint,clamp01(ratio))}
 function greenhouse(){
  // A long, open-ended conservatory. Curved copper ribs converge into a
  // ventilation ridge. Transparent panes are physical, the end aisle is open.
  const cap=skin(.144),R=7.321,run=6.137;
  function pt(i,t){const a=Math.PI*i/18;return [R*cos(a),2.816+3.163*sin(a)+.636*(1-t*t),-1.151+run*t]}
  for(let i=0;i<18;i++)for(let j=-4;j<4;j++){
   const a=pt(i,j/4),b=pt(i+1,j/4),c=pt(i+1,(j+1)/4),d=pt(i,(j+1)/4);
   cap(a,b,c,d);m.face(a,b,c,d,0x8ec7bf,glass);
   const A=up(a,-.152),B=up(b,-.152);
   m.face(a,A,B,b,i%3?dark:bronze,metal);
   if(j===3)m.face(d,c,up(c,-.209),up(d,-.209),cream,stone);
   if(i%3===0)rod(f,A,up(d,-.152),.037,bronze,metal,6)
  }
  for(let i=0;i<12;i++){
   const p=(u,k)=>[R*cos(u*PI/12),2.816+3.163*sin(u*PI/12),-1.151+k*run];
   far.face(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),i%2?0x92b1a7:0xb6c6b7,plain)
  }
  for(let k of sides){
   const x=k*R;
   for(let j=-2;j<=2;j++)post(x,-1.151+j*run/2,2.821+.636*(1-j*j/4),.089,dark,metal);
   for(let i=0;i<8;i++){
    const a=pt(k===1?0:18,i/4-1),b=pt(k===1?0:18,(i+1)/4-1);
    m.face(a,b,up(b,-.146),up(a,-.146),bronze,metal);
    if(i<3||i>=5)m.face(up(a,-.121),up(b,-.121),[b[0],2.786,b[2]],[a[0],2.786,a[2]],0x84a69a,glass)
   }
   for(let j of [-1,1]){
    const v=-1.151+j*run;
    m.panel(x*.5+k*1.274,2.789,v,R-2.48,.212,.155,cream,stone);
    post(2.583*k,v,2.86,.099);
    lantern(3.681*k,2.238,v,2.794,.214)
   }
   for(let j of [-1,1]){
    const z=-1.151+j*4.331;
    m.face([x,0,z-1.756],[x,2.811,z-1.756],[x,2.811,z+1.756],[x,0,z+1.756],0x93bcb6,glass);
    box(x,z,.079,3.511,0,2.816);
    bed(k*5.68,z,1.873,2.846,j<0?[coral,iris,cream]:[gold,cream,berry],j+7*k)
   }
   for(let j=0;j<4;j++){
    const z=-5.232+3.417*j;
    bed(k*(10.618+.774*sin(j)),z,4.112,2.494,[cream,iris,coral],j+3*k,.373)
   }
   bench(10.634*k,6.803,3.323,k*.319);
   far.panel(6.65*k,1.441,-1.168,1.389,2.893,12.143,petrol);
   far.panel(10.638*k,.413,-1.02,4.41,.837,11.914,moss)
  }
  for(let i=0;i<8;i++)rod(m,pt(9,i/4-1),pt(9,(i+1)/4-1),.067,bronze,metal,5);
  for(let i=0;i<7;i++){
   const z=-6.78+i*1.872;
   for(let k of sides){
    const x=k*6.871;
    const stem=[x,2.483,z];
    rod(m,[k*7.311,2.791,z],stem,.012,bronze,plain,4);
    f.disc(x,2.417,z,.113,.164,teak,ipe,7);
    for(let j=0;j<3;j++)blade(f,x,2.497,z,j*2.4+i,.28,.108,-.146,fern)
   }
  }
  for(let i=-1;i<=1;i++)lantern(i*1.853,3.47,-2.4,6.168,.286);
  desk(0,-1.072,4.801,1.32,.91);
  shape(f,0,.91,-1.076,[[.13,0],[.212,.041],[.327,.238],[.29,.421],[.144,.562],[.129,.624],[.098,.63],[.073,.493]],petrol,stone,28);
  for(let y of [1.066,1.482])f.disc(0,y,-1.076,y>1.4?.14:.312,.015,bronze,metal,24);
  const names=['金盏','山茶','蓝穗'],colors=[gold,coral,iris],bouquet=[];
  for(let j=0;j<3;j++){
   const u=(j-1)*.462;
   const o=object(names[j],b=>{
    const end=[u,.686+(j===1?.445:0),0];
    rod(b,[0,-.121,0],end,.014,fern,plain);
    for(let k of sides)blade(b,u*.55,.301,0,k*1.269,.314,.084,.16,fern);
    petalHead(b,...end,.22,colors[j],j===2?6:10,j,1.104);
    petalHead(b,end[0],end[1]+.02,.044,.145,colors[j],8,j+.18,1.104);
    for(let k of sides){
     const p=[u*.814+k*.179,end[1]-.226,k*.164];
     rod(b,[0,.102,0],p,.009,moss,plain);
     petalHead(b,...p,.117,colors[j],7,k,1)
    }
   });
   o.position.set(0,1.507,-1.076);bouquet.push(o);
   const x=[-1.832,-1.031,1.49][j];
   f.disc(x,.938,-1.048,.222,.064,bronze,metal,13);
   for(let k of sides)bloom(f,x+k*.027,.967,-1.051,.429+.059*k,colors[j],j+k,j===2?1:0)
  }
  mark(1.48,.682,-.39,1.589,'青藤花舍','F L O R A L   S T U D I O');
  register(0,1.374,2.252,'花舍 · 依谱插花',()=>{
   let run=-1;
   function reset(s){
    s.stage=0;s.won=false;run=(run+1)%3;s.pattern=[[1,2,0],[2,0,1],[0,1,2]][run];
    s.hint='按顺序取三枝，先确定主花';s.born=-1;
    for(const o of bouquet){o.visible=false;o.rotation.set(0,0,0)}
   }
   const buttons=names.map((n,i)=>['Digit'+(i+1),n,s=>{
    if(s.won)return;
    if(i!==s.pattern[s.stage]){s.hint='这一枝先留在花桶里，下一枝取'+names[s.pattern[s.stage]];return}
    s.last=i;s.born=s.t;s.stage++;s.won=s.stage===3;s.hint=s.won?'花束留在花房里，重来可换花谱':'再取'+names[s.pattern[s.stage]];
    bouquet.forEach(o=>{if(o.visible)o.scale.setScalar(1)});
    const stem=bouquet[i];stem.rotation.y=[-.04,.51,-.433][run];stem.rotation.z=[0,-.222,.184][run]*(1-.173*i);
    stem.visible=true
   },i===1?'main':'']);
   begin(title,[0,1.972,2.673],[0,1.691,-1.084],46,buttons,reset,s=>{
    if(s.born>=0)bouquet[s.last].scale.setScalar(.082+.918*smooth((s.t-s.born)/.416));
    say(s,s.pattern.map((v,j)=>(j<s.stage?'✓ ':'')+names[v]).join(' → '),s.hint,s.stage/3)
   },s=>{for(const o of bouquet){o.visible=true;o.scale.setScalar(1)}})
  });
  view('glass',[8.214,3.315,12.302],[0,2.151,-1.361],59);
  view('flowers',[1.379,1.9,2.232],[0,1.662,-1.171],54)
 }
 function workshop(){
  // Folded paper roof, a ceramic dye shelf and a spindle with brass ends.
  const cover=skin(.135);
  const point=(i,k)=>{
   const t=i/12;
   return [-5.953+10.747*t,3.949+.641*cos(PI*t)+(i%2?.487:0)+k*.183,-1.738+k*(2.758+.538*t)]
  };
  for(let i=0;i<12;i++){
   const a=point(i,-1),b=point(i,1),c=point(i+1,1),d=point(i+1,-1);
   cover(a,b,c,d);
   for(let B of [m,far])B.face(a,b,c,d,i%4===0?0xbd876d:cream,B===far?plain:wool);
   for(let [u,v] of [[a,b],[b,c],[a,d]])m.face(u,v,up(v,-.131),up(u,-.131),teak,ipe);
   if(i%2===0)rod(f,up(a,-.139),up(b,-.139),.022,bronze)
  }
  for(let i of [1,11])for(let k of sides){
   const [x,h,z]=point(i,k);post(x,z-k*.246,h-.086,.114);
   far.panel(x,h/2,z,.169,h,.169,teak)
  }
  for(let k of sides){
   lantern(k*3.184,2.475,-1.357,3.953,.265);
   bed(6.48*k,-2.754,2.133,3.624,k===1?[iris,cream,berry]:[coral,gold,cream],5+k);
   gardenPot(6.653*k,1.677,1.269,k+15,k>0?iris:gold);
   far.panel(6.469*k,.622,-2.823,1.99,1.244,3.579,fern)
  }
  // Three unbleached skeins beside the press hang from a slim copper rod.
  for(let k of sides){
   const x=4.026*k;
   const u=x-.972,v=x+.972;
   rod(m,[u,2.916,-3.231],[v,2.916,-3.231],.027,bronze);
   for(let a of [u,v])rod(m,[a,2.926,-3.231],[a,4.16-(k===1?.59:-.25),-3.231],.012,teak);
   for(let i=0;i<3;i++){
    const color=[0x9a4e40,0x496d5d,0x375667][(i+(k===1?1:0))%3];
    const base=1.117+.11*i;
    const strip=(j,h)=>[u+.124+i*.59+j*.067,base+h*(2.914-base),-3.19+.04*sin(j*2.14+h*.624)];
    for(let j=0;j<7;j++){
     for(let [h,H,c] of [[0,.073,cream],[.073,.116,color],[.116,.141,cream],[.141,1,color]]){
      f.face(strip(j,h),strip(j,H),strip(j+1,H),strip(j+1,h),c,wool)
     }
     rod(f,strip(j,0),up(strip(j,0),-.114),.006,cream,wool,4)
    }
    m.panel(u+.358+i*.59,(base+2.914)/2,-3.293,.47,2.914-base,.034,color,wool)
   }
   box(x,-3.246,1.898,.153,1.002,2.961)
  }
  // A book-matched set of pressed samples in recessed frames.
  for(let j=0;j<3;j++){
   const x=(j-1)*2.079-.31,z=-4.11,c=[0xa75442,0x255462,0x607541][j];
   far.panel(x,1.772,z,1.995,3.541,.142,j===1?cream:ash,plain);
   m.panel(x,1.772,z,1.995,3.541,.142,teak,ipe);
   box(x,z,2.003,.166,0,3.547);
   m.panel(x,1.989,z+.083,1.772,2.549,.039,cream,wool);
   // Silhouette inlay: paired lanceolate leaflets on a single stem.
   const path=t=>[x+.24*sin(t*3.13+j),.917+2.09*t,z+.114];
   for(let i=0;i<11;i++){
    const a=path(i/11),b=path((i+1)/11);rod(f,a,b,.011,c,plain,4);
    for(let k of sides){
     const u=.377+.162*sin(i*.418+j);
     const p=(dx,h)=>[a[0]+k*u*dx,a[1]+h,a[2]+.008];
     f.face(a,p(.377,.28),p(1,.339),p(.589,.092),c,plain)
    }
   }
   f.panel(x,.621,z+.088,1.514,.037,.039,bronze,metal)
  }
  bench(-4.243,2.701,3.071,-.338);
  desk(0,-.759,3.79,1.549,.893,teak);
  f.panel(0,.93,-.741,1.603,.069,1.181,bronze,metal);
  f.panel(0,.974,-.741,1.554,.031,1.129,cream,wool);
  for(let k of [-1,0,1]){
   const z=-.747+k*.387;
   shape(f,-1.19,.897,z,[[.121,0],[.15,.064],[.134,.127],[.116,.13],[.082,.046],[0,.043]],limestone,stone);
   f.disc(-1.19,.996,z,.11,.011,[petrol,fern,berry][k+1],plain,18)
  }
  for(let j=0;j<3;j++)f.panel(1.236,.943+j*.078,-.676,.489,.059,.663,j===1?teak:limestone,wool,0,[0,j*.066,0]);
  mark(.01,.639,.052,1.639,'木叶印坊','L E A F    P R E S S');
  // Every section is inserted into the same index stream. The printing
  // carriage progressively reveals real raised details, not a screen image.
  const print=object('拓本',B=>{
   const p=(i,h,k=0)=>[-.636+1.272*i,1.002+k,-.742+h+.097*sin(PI*i*1.62)];
   for(let j=0;j<24;j++){
    const t=j/24,u=t+1/24,s=x=>.34*Math.pow(max(0,sin(PI*x)),.81);
    for(let k of sides){
     const a=p(t,0),b=p(u,0);
     B.face(a,b,p(u,s(u)*k),p(t,s(t)*k),j%3===0?0xbbc5bb:0xd6e1d9,plain);
     const pt=(x,v)=>p(min(1,x),v*k,.004);
     B.face(pt(t,0),pt(t+.013,0),pt(u+.086,s(u)*.758),pt(u+.055,s(u)*.74),0x384635,plain)
    }
    B.face(p(t,-.009,.008),p(t,.009,.008),p(u,.009,.008),p(u,-.009,.008),0x39483d,plain)
   }
  });
  print.material=plain.clone();print.material.name='拓印 · 植物染';
  const stamp=object('朱印',b=>{
   b.panel(.608,1.012,-.333,.162,.013,.17,0xab3c2c,plain);
   for(let j of [-1,1]){
    b.panel(.608+.062*j,1.022,-.333,.006,.006,.136,cream,plain);
    b.panel(.608,1.022,-.333+.066*j,.127,.006,.006,cream,plain);
    b.panel(.608+.019*j,1.022,-.333,.009,.006,.086,cream,plain)
   }
   b.panel(.608,1.022,-.333,.095,.006,.008,cream,plain)
  });
  const roller=object('压印滚筒',B=>{
   rod(B,[0,0,-.414],[0,0,.414],.068,0x814733,plain,24);
   rod(B,[0,0,-.578],[0,0,.578],.024,bronze,plain,10);
   for(let k of sides)rod(B,[0,0,k*.404],[0,0,k*.449],.076,bronze,plain,12)
  });
  roller.position.set(.739,1.082,-.742);
  const inks=[0x33697b,0x6b8e50,0xb85342],names=['靛蓝','青叶','赤陶'];
  print.material.color.setHex(inks[0]);
  register(0,1.336,2.005,'拓印 · 手摇滚筒',()=>{
   const set=(s,k)=>{
    stamp.visible=false;s.ink=k;s.stage=0;s.won=false;s.travel=0;s.hint='接住滚筒，左右交替压印';print.material.color.setHex(inks[k]);
    roller.position.x=-.713;print.geometry.setDrawRange(0,0)
   };
   function press(s,k){
    if(s.won||s.stage>=6)return;
    if(s.stage%2!==k){s.hint='换一边压，避免把纸推皱';return}
    s.stage++;s.hint=s.stage===6?'叶脉已拓好，换色可再印一张':'顺着叶脉往前压'
   }
   begin(title,[.02,2.748,.442],[0,.965,-.781],46,[
    ['KeyA','左压',s=>press(s,0)],['KeyD','右压',s=>press(s,1)],['Space','换色',s=>set(s,(s.ink+1)%3)]
   ],s=>set(s,0),(s,dt)=>{
    s.travel=min(s.stage/6,s.travel+dt*1.66);
    roller.position.x=L(-.713,.746,s.travel);roller.rotation.z=-s.travel*12;
    print.geometry.setDrawRange(0,Math.round(24*s.travel)*30);
    if(s.travel>=1){s.won=true;stamp.visible=true}
    say(s,names[s.ink]+' · '+(s.won?'棉纸叶印':s.stage===6?'收卷':s.stage%2?'下一手右压':'下一手左压'),s.hint,s.travel)
   },()=>{stamp.visible=true;roller.position.x=.74;print.geometry.setDrawRange(0,720)})
  });
  view('studio',[6.8,3.29,8.3],[-.971,1.866,-1.62],56);
  view('press',[.4,2.487,.396],[-.069,.974,-.749],53)
 }
 function spring(){
  // A shallow stone rill beside a sheltered tea board. A single open
  // blade sweeps upward on two tapered stone piers.
  const cap=skin(.169);
  const q=(u,v)=>[4.468*u,3.16+.511*u*u-.398*u+.17*v+.193*sin(3*u),-1.224+v*(1.775-.488*u*u)];
  for(let i=0;i<15;i++){
   const a=i/7.5-1,b=(i+1)/7.5-1;
   const A=q(a,-1),B=q(a,1),C=q(b,1),D=q(b,-1);
   cap(A,B,C,D);m.face(A,B,C,D,0x708986,metal);far.face(A,B,C,D,petrol,plain);
   m.face(up(A,-.169),up(D,-.169),up(C,-.169),up(B,-.169),ash,oak);
   for(let [a,b] of [[A,D],[B,C],[A,B]])m.face(a,b,up(b,-.172),up(a,-.172),bronze,metal)
  }
  for(let k of sides){
   const u=.70*k,x=u*4.468,z=-1.873,h=q(u,(z+1.224)/(1.775-.488*u*u))[1];
   post(x,z,h-.107,.126,teak);far.panel(x,h/2,z,.214,h,.218,teak);
   for(let j of sides)rod(m,[x,h-1.316,z],up(q(u+.172*j,.41*j),-.109),.063,teak,oak);
   lantern(x*.686,1.946,-1.618,q(u*.686,0)[1]-.166,.172);
   gardenPot(k*4.257,.284,.971,k+3,k>0?cream:coral);
   far.panel(4.16*k,.479,-.134,1.199,.954,1.499,moss);
   desk(k*2.291,-1.04,1.071,.742,.599,teak);
   f.disc(k*2.291,.623,-1.04,.437,.046,0xad9274,wool,22);
   f.disc(k*2.291,.659,-1.04,.294,.031,bronze,metal,20);
   shape(f,k*2.291,.674,-1.04,[[.074,0],[.136,.057],[.125,.197],[.068,.241],[.091,.261],[0,.264]],k>0?petrol:cream,stone,20);
   tuft(f,k*2.291,.919,-1.04,.243,4)
  }
  for(let j=0;j<3;j++){
   const x=(j-1)*1.761,z=-2.061;
   far.panel(x,.429,z,1.571,.858,1.461,limestone,plain);
   m.disc(x,.216,z,.884,.425,limestone,stone,20);m.disc(x,.438,z,.798,.025,0x73a5a3,plain,20);
   box(x,z,1.725,1.637,0,.458);
   for(let i=0;i<7;i++){
    const u=x+.628*cos(i*.931),v=z+.574*sin(i*.931);
    f.disc(u,.468,v,.124,.06,i%2?0x7b8877:0x8d8876,stone,7)
   }
   tuft(f,x,.391,-2.33,.491,6+j)
  }
  // A low stone spring runs under the timber spouts.
  for(let k of sides){
   const x=1.762*k,z=-2.166;
   shape(m,x,0,z-.314,[[.268,.065],[.327,.672],[.213,1.132],[.092,1.281],[0,1.302]],0x937d63,stone,11);
   rod(m,[x,1.144,z-.407],[x-.271*k,1.037,z+.284],.071,bronze,metal,9);
   rod(f,[x-.271*k,1.037,z+.284],[x-.261*k,.452,z+.32],.012,0x96d3c7,plain,7);
   for(let j=0;j<3;j++)f.hoop(x-.261*k,.456,z+.32,.071+.063*j,.005,0xc7e8df,plain,'y',19);
   box(x,z-.314,.552,.551,0,1.301)
  }
  desk(0,-.611,2.737,1.119,.861);
  m.panel(0,.897,-.602,2.531,.06,.859,dark,ipe);
  f.panel(0,.935,-.604,2.431,.022,.711,bronze,metal);
  f.panel(0,.956,-.625,2.396,.022,.637,teak,oak);
  mark(0,.588,-.024,1.439,'流晶茶泉','S P R I N G    T E A');
  const cups=[],az=-.452;
  for(let j=0;j<3;j++){
   const x=(j-1)*.586,c=[petrol,cream,0x779582][j];
   f.disc(x,.986,az,.239,.033,c,stone,22);
   shape(f,x,1.003,az,[[.075,0],[.112,.031],[.157,.119],[.183,.217],[.174,.231],[.156,.224],[.15,.04],[0,.032]],c,stone,32);
   f.hoop(x,1.231,az,.17,.006,bronze,metal,'y',24);
   const tea=object('茶汤 '+j,b=>b.disc(0,.5,0,.151,1,0xba7032,plain,26));
   tea.position.set(x,1.036,az);tea.scale.set(.89,.093,.89);cups.push(tea);
   rod(f,[x,.974,-.907],[x,1.706,-.907],.036,bronze,metal,10);
   rod(f,[x,1.711,-.911],[x,1.711,az],.034,bronze,metal,10);
   f.disc(x,1.672,az,.054,.118,bronze,metal,12);
   f.disc(x,1.63,az,.062,.033,teak,ipe,12);
   f.disc(x,1.745,-.899,.058,.061,c,stone,10)
  }
  const jet=object('细流',b=>b.disc(0,-.5,0,.014,1,0xe5aa4d,plain,9));
  jet.visible=false;
  register(0,1.036,1.526,'茶席 · 三盏分茶',()=>{
   function reset(s){
    s.stage=0;s.won=false;s.pouring=false;s.level=0;s.hint='按目标水量操作，先注水再关阀';
    s.targets=[.5,.75,.62];s.accuracy=[];jet.visible=false;
    for(const c of cups)c.scale.set(.77,.003,.77)
   }
   function toggle(s){
    if(s.won)return;
    if(!s.pouring){s.pouring=true;s.hint='接近目标时停水';return}
    const err=Math.abs(s.targets[s.stage]-s.level);
    s.pouring=false;jet.visible=false;
    if(err>.1){cups[s.stage].scale.set(.77,.003,.77);s.hint=s.level>s.targets[s.stage]?'多了，重新斟这一盏':'少了，重新斟这一盏';s.level=0;return}
    s.accuracy.push(Math.round(100*(1-err)));s.stage++;s.level=0;
    s.won=s.stage===3;s.hint=s.won?'三盏已齐，茶汤留在桌上':'下一盏水量不同，点注水继续'
   }
   let session;
   session=begin(title,[.016,1.978,1.312],[0,1.175,-.578],43,[
    ['Space',()=>session?.won?'再斟一席':session?.pouring?'关阀':'注水',s=>s.won?reset(s):toggle(s),'main']
   ],reset,(s,dt)=>{
    if(s.pouring){
     const cup=cups[s.stage];s.level=min(1,s.level+dt*(.291+.04*s.stage));cup.scale.set(.772+.228*s.level,.003+.178*s.level,.772+.228*s.level);
     jet.position.set(cup.position.x,1.635,az);jet.scale.y=.602-cup.scale.y;jet.visible=true;
     if(s.level>=1)toggle(s)
    }
    say(s,s.won?'准确度 '+Math.round(s.accuracy.reduce((a,b)=>a+b,0)/3)+'%':'第 '+(s.stage+1)+' 盏　目标 '+Math.round(s.targets[s.stage]*100)+'%　当前 '+Math.round(s.level*100)+'%',s.hint,s.won?1:s.level)
   },s=>{jet.visible=false;if(!s.won)cups.forEach(c=>c.scale.set(.89,.093,.89))})
  });
  view('stone',[4.02,2.121,5.362],[-.18,1.367,-.609],55);
  view('tea',[.19,1.854,1.193],[0,1.22,-.546],52)
 }
 function lookout(){
  // A low, flared reed blind. The central slot is open to the bird's
  // flight line; the roof ribs turn up at both ends like primary feathers.
  const cap=skin(.177);
  const wing=(i,k)=>{
   const u=i/16-1;
   return [7.241*u,3.084+.992*u*u+.218*k+.129*sin(PI*u*3),.505+k*(2.041-.599*u*u)-.853*u*u]
  };
  for(let j=0;j<32;j++){
   const a=wing(j,-1),b=wing(j,1),c=wing(j+1,1),d=wing(j+1,-1);
   cap(a,b,c,d);m.face(a,b,c,d,j%3?0x947652:0xb99059,ipe);
   far.face(a,b,c,d,reeds,plain);
   m.face(b,c,up(c,-.145),up(b,-.145),dark,metal);
   m.face(up(a,-.151),up(d,-.151),up(c,-.151),up(b,-.151),ash,oak);
   if(!(j%2))rod(f,up(a,-.18),up(b,-.18),.051,teak,oak)
  }
  for(let k of sides){
   for(let j of [-1,1]){
    const n=k>0?28:4,[x,h,z]=wing(n,j);
    post(x,z-j*.24,h-.108,.118,teak);
    far.panel(x,h/2,z,.198,h,.198,dark);
    lantern(x-k*.351,2.197,z-j*.271,h-.128,.164)
   }
   const x=4.115*k,z=-1.183;
   for(let j=0;j<17;j++){
    const u=x+(j-8)*.246*k,v=z-.037*j;
    m.panel(u,1.319,v,.128,2.628,.147,teak,ipe,0,[0,k*.215,0])
   }
   for(let i=0;i<22;i++){
    for(let j=0;j<4;j++){
     const p=(a,h)=>[k*(2.036+1.042*a),.101+i*.111+h,-1.129-.171*a+(a%2?.063:-.062)];
     f.face(p(j,0),p(j+1,0),p(j+1,.067),p(j,.067),i%3?reeds:ash,oak)
    }
   }
   box(x,-1.469,4.264,.672,0,2.678);
   far.panel(x,1.276,-1.481,4.301,2.543,.232,reeds);
   bench(3.867*k,.687,2.827,k*PI);
   for(let j=0;j<3;j++){
    const u=k*(5.9+j*.717),v=-4.196+.438*sin(j);
    for(let i=0;i<19;i++){
     const a=i*2.4,x=u+.451*sin(a),z=v+.395*cos(a),h=.952+.88*hash(j,i);
     const b=[x+.147*sin(a),h,z+.104*cos(a)];
     rod(f,[x,.043,z],b,.014,moss,plain,4);
     rod(f,b,up(b,.226),.034,i%3?reeds:0x80553e,plain,6);
     blade(f,x,.178,z,a,.481,.047,h*.621,fern)
    }
    tuft(m,u,.028,v,1.38,j+14);
    box(u,v,.763,.974,0,1.38)
   }
   gardenPot(k*7.347,2.485,.873,k+31,cream);
   far.panel(k*6.523,.557,-4.026,2.896,1.118,1.451,fern)
  }
  for(let k of sides){
   const x=k*.148;
   rod(m,[x,1.455,-.262],[x,1.351,.36],.086,petrol,metal,10);
   rod(f,[x,1.455,-.323],[x,1.425,-.178],.112,bronze,metal,14);
   rod(f,[x,1.339,.382],[x,1.349,.445],.061,dark,metal,12)
  }
  rod(m,[-.185,1.38,0],[.185,1.38,0],.045,bronze);
  m.disc(0,1.181,0,.053,.393,petrol,metal,12);
  for(let j=0;j<3;j++){
   const a=TAU*j/3;
   rod(m,[0,1.1,0],[.457*sin(a),.01,.457*cos(a)],.037,teak,ipe)
  }
  box(0,0,1.014,.963,0,1.548);
  mark(-2.808,1.79,-.967,1.374,'候鸟汀','H E R O N   H I D E');
  // Folded neck, long trailing legs, tapered bill and individual primaries.
  // Local +X points along the animal. Wings hinge about the shoulders.
  const bird=object('白鹭',b=>{
   b.bulb(0,0,0,.286,.105,.105,cream,plain,[0,0,.071]);
   b.bulb(.179,.068,0,.148,.108,.089,0xe1dfcf,plain);
   b.pipe([[.137,.043,0],[.288,.014,0],[.317,.073,0],[.202,.187,0],[.326,.243,0]],.042,cream,plain,7,15);
   b.bulb(.349,.247,0,.097,.066,.054,cream,plain);
   for(let k of sides){
    b.bulb(.383,.263,k*.048,.012,.012,.008,dark,plain);
    b.face([.397,.262,k*.027],[.616,.212,0],[.414,.217,k*.022],[.388,.234,k*.034],k>0?gold:0xc4872e,plain);
    b.face([-.146,.062,0],[-.38,-.021,k*.106],[-.419,-.067,k*.053],[-.206,-.052,0],0xe3e6dc,plain);
    rod(b,[-.151,-.064,k*.047],[-.593,-.14,k*.058],.011,dark,plain);
    for(let j=-1;j<=1;j++)rod(b,[-.591,-.14,k*.058],[-.686,-.138+j*.016,k*.058+j*.014],.006,0x7e7443,plain,4)
   }
  });
  const wings=sides.map(k=>object('翼羽',b=>{
   for(let i=0;i<12;i++){
    const t=i/11,u=-.347+.52*t,H=.563+.21*sin(PI*t);
    const p=(x,y,z)=>[x,y,k*z];
    const v=p(u+.104,.114,.344),w=p(u+.164,.095,.344);
    b.face(p(-.156+t*.308,.03,.016),v,w,p(-.131+t*.308,.023,.022),i%3?cream:0xe2e4db,plain);
    b.face(v,p(u-.131,-.061,H),p(u-.049,-.064,H+.009),w,i%2?0xf6f3e8:0xd5dedf,plain)
   }
  }));
  const sight=object('取景环',b=>{
   for(let j=0;j<56;j++){
    if(j%14<2)continue;
    const p=(i,r)=>[r*cos(i*TAU/56),r*sin(i*TAU/56),0];
    b.face(p(j,.749),p(j,.784),p(j+1,.784),p(j+1,.749),0xeab858,plain)
   }
   for(let i=0;i<4;i++){
    const a=i*PI/2;
    rod(b,[.546*cos(a),.546*sin(a),0],[.738*cos(a),.738*sin(a),0],.016,cream,plain,5)
   }
  });
  sight.visible=false;
  function flight(t){
   const u=t*.839,v=t*5.481;
   const x=3.662*sin(u),z=-3.884-.613*cos(u),y=1.611+.224*cos(2*u)+.065*sin(v);
   const a=Math.atan2(-.613*sin(u),3.662*cos(u));
   bird.position.set(x,y,z);bird.rotation.set(.012,a,.038*cos(2*u),'YXZ');
   wings.forEach((o,j)=>{
    o.position.copy(bird.position);o.rotation.set(sides[j]*(.157+.683*sin(v)),a,bird.rotation.z,'YXZ')
   })
  }
  flight(.26);
  ctx.tick(t=>{if(Trips.active?.botany!==lot.id)flight(t)});
  register(0,1.663,1.751,'候鸟汀 · 捕捉飞姿',()=>{
   const reset=s=>{s.stage=0;s.won=false;s.phase=-1.776;s.focus=0;s.aligned=false;s.feedback='白鹭穿环时按快门';s.cool=0;sight.visible=true;flight(s.phase)};
   const capture=s=>{
    if(s.won||s.cool>0)return;
    if(!s.aligned){s.feedback='白鹭还在环外，等下一次交会';return}
    s.stage++;s.cool=.657;s.won=s.stage===3;s.feedback=s.won?'三次飞姿已记录':'下一环换了位置'
   };
   begin(title,s=>[s.focus*.451,1.728,-.468],s=>[s.focus,1.714,-3.141],44,[['Space','快门',capture,'main']],s=>{reset(s);s.focus=0},(s,dt)=>{
    s.cool=max(0,s.cool-dt);
    if(!s.won){s.phase+=dt;flight(s.phase);s.focus=L(s.focus,[0,1.476,-1.272][s.stage],1-Math.exp(-7.82*dt))}
    sight.position.set(s.focus,1.713,-3.143);
    // Perspective projection of the breast onto the reticle plane.
    const b=bird.position,v=2.675/(-.468-b.z),dx=L(s.focus*.451,b.x,v)-s.focus;
    s.aligned=hypot(dx,L(1.728,b.y,v)-1.713)<.59;
    sight.scale.setScalar(s.aligned?.913:1);
    say(s,'白鹭飞姿 '+s.stage+' / 3',s.aligned&&!s.won?'现在 · 按快门':s.feedback,s.stage/3)
   },()=>{sight.visible=false})
  });
  view('blind',[5.862,2.691,6.915],[0,1.544,-.837],67);
  view('heron',[.508,1.591,-.48],[0,1.711,-4.131],43)
 }
 function aviary(){
  // The frame traces two offset wings. Leave the space above the
  // pollination bed and the central approach open to the sky.
  const sheet=skin(.112);
  for(let k of sides){
   const pos=(t,u)=>[k*(2.316+5.234*t),3.216+1.821*sin(PI*t*.79)+.436*u,-1.226+u*(1.527+2.208*sin(PI*t))];
   for(let i=0;i<13;i++){
    const t=i/13,v=(i+1)/13;
    const a=pos(t,-1),b=pos(t,1),c=pos(v,1),d=pos(v,-1);
    sheet(a,b,c,d);
    const col=i<4?0xa6644c:i%4===0?0x7e6359:0xd6a06b;
    m.face(a,b,c,d,col,wool);far.face(a,b,c,d,col,plain);
    m.face(a,b,up(b,-.106),up(a,-.106),dark,metal);
    for(let [A,B] of [[b,c],[a,d]])rod(f,A,B,.041,bronze,metal);
    if(i%3===0)rod(m,up(a,-.088),up(b,-.088),.047,teak,ipe)
   }
   for(let v of [.084,.913]){
    const [u,h,z]=pos(v,0);
    post(u,z,h-.11,.109,dark,metal);far.panel(u,h*.5,z,.196,h,.196,teak);
    for(let j of sides)rod(m,[u,h-1.597,z],up(pos(v,j*.801),-.105),.062,ash,oak)
   }
   // Solitary bee shelter. Irregular open reeds in end-grain hexagonal cells.
   const X=k*5.477,Z=-3.587;
   m.panel(X,1.369,Z,2.566,2.716,.774,teak,ipe);
   m.panel(X,2.776,Z,2.873,.177,1.202,bronze,metal);
   m.panel(X,1.549,Z+.391,2.34,2.095,.078,dark,plain);
   box(X,Z,2.642,.948,0,2.839);
   far.panel(X,1.391,Z,2.617,2.776,.844,teak);
   for(let i=0;i<10;i++)for(let j=0;j<9;j++){
    const x=X+(i-4.5)*.219+(j%2?.041:0),y=.732+j*.201,r=.072+.025*hash(i,j);
    const v=(a,t,z)=>[x+r*t*sin(a*PI/3),y+r*t*cos(a*PI/3),Z+z];
    for(let a=0;a<6;a++)f.face(v(a,1,.496),v(a+1,1,.496),v(a+1,.644,.495),v(a,.644,.495),(i+j)%3?reeds:ash,oak)
   }
   for(let j=0;j<2;j++)bed(k*(5.412+.437*j),.074+j*2.812,3.317,1.84,[iris,coral,gold],14+j,.431);
   lantern(X,2.396,-.643,pos(.614,0)[1],.271)
  }
  const types=['山茶','金盏','蓝穗'],colors=[coral,gold,iris],order=[2,0,1];
  const place=(j,k)=>[(j-1)*1.224,k?1.679:.953,k?-2.69:-.876];
  for(let k=0;k<=1;k++){
   const [x,h,z]=place(1,k);
   m.panel(x,h*.5-.114,z,3.963,h-.229,1.041,limestone,stone);
   for(let j=-15;j<=15;j++)f.panel(j*.117,h*.5-.102,z+.539,.043,h-.348,.039,ash,oak);
   m.panel(0,.174,z+.544,3.927,.118,.054,bronze,metal);
   m.panel(x,h-.205,z,4.041,.076,1.08,petrol,metal);
   m.panel(x,h-.158,z,3.905,.028,.99,teak,ipe);
   box(x,z,4.05,1.121,0,h+.164);
   far.panel(x,h*.5,z,3.944,h,1.051,fern);
   for(let j=0;j<3;j++){
    const [u,y,v]=place(j,k),i=k?order[j]:j;
    f.disc(u,y-.131,v,.359,.057,bronze,metal,16);
    tuft(f,u,y-.092,v,.378,17+j);
    petalHead(f,u,y,v,.347,colors[i],i===0?8:i===1?12:5,.712*j,.609);
    petalHead(f,u,y+.061,v+.038,.217,colors[i],7,j,.619)
   }
  }
  const body=object('凤蝶',b=>{
   b.bulb(0,0,0,.041,.052,.214,0x392c27,plain);
   b.bulb(0,0,-.18,.057,.056,.053,dark,plain);
   for(let k of sides){
    rod(b,[k*.017,.021,-.207],[k*.081,.076,-.321],.006,teak,plain,4);
    for(let j=0;j<3;j++)rod(b,[0,-.017,-.101+.076*j],[k*.086,-.091,-.187+.115*j],.006,teak,plain,4)
   }
  });
  const wings=sides.map(k=>object('凤蝶翅',b=>{
   const border=[[.021,-.151],[.139,-.321],[.311,-.393],[.474,-.424],[.56,-.358],[.502,-.128],[.397,.009],[.471,.125],[.435,.233],[.344,.279],[.277,.414],[.233,.284],[.127,.231],[.021,.102]];
   const q=(j,r)=>[k*border[j][0]*r,.065*sin(PI*r),border[j][1]*r];
   for(let j=0;j<border.length-1;j++){
    const o=q(j,0);
    b.face(o,q(j,.836),q(j+1,.836),o,j<6?0xda8437:0xeeb95d,plain);
    b.face(q(j,.834),q(j,1),q(j+1,1),q(j+1,.834),0x362a32,plain);
    rod(b,[0,.007,0],q(j,.866),.006,0x543a33,plain,4);
    if(j>1&&j!==10)b.disc(...q(j,.904),.023,.01,cream,plain,6)
   }
  }));
  const pollen=object('花粉',b=>{
    for(let i=0;i<9;i++)b.bulb(.084*cos(i*2.4),.043*sin(i*2.4),i*.03,.034,.032,.036,gold,plain)
  });
  const seeds=object('访花记录',b=>{
   // One contiguous index range per correct pollination.
   for(let j of [1,2,0]){
    const [x,y,z]=place(j,1);
    for(let k of sides){
     rod(b,[x+k*.238,y-.126,z],[x+k*.333,y+.32,z-.094],.012,moss,plain,5);
     petalHead(b,x+k*.333,y+.32,z-.094,.133,cream,6,j,1.14)
    }
   }
  });
  const third=seeds.geometry.index.count/3;
  const show=n=>seeds.geometry.setDrawRange(0,n*third);
  function pose(x,y,z,t){
   body.position.set(x,y+.054*sin(3.62*t),z);body.rotation.x=-.157;
   wings.forEach((o,j)=>{o.position.copy(body.position);o.rotation.set(-.157,0,sides[j]*(.578+.539*sin(10.12*t)),'YXZ')});
   pollen.position.copy(body.position);pollen.position.y-=.079
  }
  pollen.visible=false;pose(0,1.87,-1.36,.459);
  ctx.tick(t=>{if(Trips.active?.botany!==lot.id)pose(1.189*sin(t*.454),1.788+.136*cos(t*.86),-1.639+.573*sin(.891*t),t)});
  register(0,1.232,1.88,'彩翼 · 引蝶访花',()=>{
   let session;
   function reset(s){
    s.stage=0;s.won=false;s.j=0;s.carry=false;s.hint='从近排采粉，再给远排的同色花授粉';
    s.u=-1.224;s.v=-.876;s.h=1.371;pollen.visible=false;show(0)
   }
   function move(s,step){
    if(s.won||!s.carry)return;
    s.j=(s.j+step+3)%3;s.hint='远排 · '+types[order[s.j]]+'　手中是'+types[s.stage]+'花粉'
   }
   function visit(s){
    if(s.won)return;
    if(!s.carry){s.carry=true;pollen.visible=true;s.hint='移到远排的'+types[s.stage]+'，再按授粉';return}
    if(order[s.j]!==s.stage){s.hint='花色不同，移到另一朵再试';return}
    pollen.visible=false;s.carry=false;s.stage++;s.won=s.stage===3;s.j=min(2,s.stage);show(s.stage);
    s.hint=s.won?'三对花都开了，白花标出刚刚授粉的位置':'已开花 · 采下一朵'
   }
   session=begin(title,[.037,3.191,2.016],[0,1.373,-1.638],47,[
    ['KeyA','左移',s=>move(s,-1)],['Space',()=>session?.carry?'授粉':'采粉',visit,'main'],['KeyD','右移',s=>move(s,1)]
   ],reset,(s,dt)=>{
    const [x,y,z]=place(s.j,+s.carry),g=1-Math.exp(-8.41*dt);
    s.u=L(s.u,x,g);s.v=L(s.v,z,g);s.h=L(s.h,y+.458,g);
    pose(s.u,s.h,s.v,s.t);
    say(s,s.won?'彩翼访花':types[s.stage]+'　'+s.stage+' / 3',s.hint,s.stage/3)
   },s=>{pollen.visible=false;if(!s.won)show(3)})
  });
  view('garden',[3.362,2.617,8.39],[0,1.648,-1.546],57);
  view('butterfly',[.361,2.841,1.464],[.013,1.317,-1.682],54)
 }
 [greenhouse,workshop,spring,lookout,aviary][idx]();
 return {title,desc,surface,actions,views}
}
