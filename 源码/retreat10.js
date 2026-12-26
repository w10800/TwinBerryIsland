// 月澜湾观景酒店 · Laguna. Add after gateway10 and before physics.
// Local plan is in metres. South is the water. No modification of the terrain,
// district seed, saved profile or original covered path to the spa.
const Retreat10=(()=>{
 const {group,model,hash,lerp:L,plain,phong,luminous:light}=R8;
 const X=-59,Z=122.2,F=8,H=4.48,roof=F+12*H,id='laguna',name='月澜湾观景酒店';
 const root=group(name,R8.root,X,0,Z),body=group('月澜 · 海上楼阁',root),
       facade=group('月澜 · 海蓝立面',body),low=group('月澜 · 远帆',root);
 const ice=0xe9eff0,pearl=0xf3eee3,pale=0xc5ced3,blue=0x1c567a,ocean=0x22688e,
       ink=0x122f48,deep=0x182b38,sky=0x84bed8,silver=0xaebcca,copper=0xb58a52,
       gold=0xd2b680,teak=0xac8260,walnut=0x765343,linen=0xf4ebdb,warm=0xffe1ad,cool=0xc5f5ff;
 const sides=[-1,1],rooms=[],actions=[],levels=[2,...Array.from({length:13},(_,i)=>F+i*H)];
 const switches={value:Array.from({length:12},()=>new T.Vector2(1,0))},ranges=[];
 function layer(label,x,y,z,d,parent=body,cast=false){
  const g=group(label,parent);
  ranges.push({g,x:x+X,y,z:z+Z,d});return model(g,cast)
 }
 // Per-floor cove, grazers, contact shadows and diffuse light from the bay.
 // One uniform array for the entire elevation, including instanced furnishings.
 function finish(source,key){
  const m=source.clone(),base=source.onBeforeCompile;
  m.userData.islandLight=true;m.name='月澜 · '+key;
  const family=source.customProgramCacheKey();
  m.customProgramCacheKey=()=>'laguna10/'+family;
  m.onBeforeCompile=(s,...args)=>{
   base.call(m,s,...args);
   Object.assign(s.uniforms,{lgN:nightMix,lgS:switches});
   const q='varying vec3 lgPoint;\n';
   s.vertexShader=q+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n lgPoint=(modelMatrix*vec4(transformed,1.)).xyz-vec3(-59.,0.,122.2);');
   s.fragmentShader=q+'uniform float lgN;uniform vec2 lgS[12];\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
   #include <lights_fragment_end>
   vec3 pLG=lgPoint;
   vec3 normLG=inverseTransformDirection(normal,viewMatrix);
   float hLG=mod(pLG.y-7.97,4.48);
   bool roomLG=pLG.y>7.97&&pLG.y<61.73&&abs(pLG.x)<9.86&&pLG.z> -5.48&&pLG.z<6.28;
   bool lobbyLG=pLG.y<7.98&&abs(pLG.x)<15.2&&abs(pLG.z)<10.7;
   vec2 swLG=vec2(1.,0.);
   if(roomLG)swLG=lgS[int(clamp(floor((pLG.y-7.97)/4.48),0.,11.))];
   float downLG=max(0.,-normLG.y),patternLG=.5+.5*cos(pLG.x*1.63)*cos(pLG.z*1.57);
   vec3 indirectLG=vec3(.029,.056,.094)*(.65+.43*downLG);
   float aoLG=1.,lampLG=.043+.168*downLG;
   if(abs(pLG.x)<10.12&&pLG.z>5.934&&pLG.z<7.6&&pLG.y>8.&&pLG.y<61.7){
    float storeyLG=fract(floor((pLG.y-7.97)/4.48)*.419);
    lampLG+=storeyLG*.36+.49*exp(-abs(hLG-3.65)*2.7);
   }
   if(roomLG){
    float eLG=min(abs(9.72-abs(pLG.x)),abs(5.39+pLG.z));
    float bedLG=length(max(vec2(0.),abs(pLG.xz-vec2(-5.23,1.71))-vec2(1.42,1.41)));
    float couchLG=length(max(vec2(0.),abs(pLG.xz-vec2(5.26,1.48))-vec2(1.89,.59)));
    float sideLG=length(max(vec2(0.),abs(pLG.xz-vec2(-5.23,.42))-vec2(2.64,.28)));
    float footLG=min(eLG,min(bedLG,min(couchLG,sideLG)));
    aoLG*=1.-.57*exp(-4.23*abs(hLG-.065)-3.51*footLG);
    float lineLG=min(abs(hLG-3.79),abs(hLG-.093)+.31);
    float valLG=exp(-2.18*lineLG);
    lampLG+=.23+.12*patternLG+valLG*(.54+.51*exp(-1.3*eLG))+.31*downLG;
    lampLG+=.7*exp(-1.76*sideLG-1.8*abs(hLG-1.32));
    indirectLG+=vec3(.105,.115,.127)*(1.-lgN)*(1.-swLG.y);
    float stripeLG=.5+.5*cos((pLG.x+pLG.z*.24)*2.87);
    float sunLG=pow(stripeLG,12.)*.39+.43;
    float archLG=smoothstep(.3,4.6,pLG.z-hLG*.38);
    float socketLG=length(vec2(abs(pLG.x+5.23)-1.94,hLG-1.21));
    float readingLG=exp(-1.74*socketLG-1.87*abs(pLG.z-.509));
    lampLG+=readingLG*2.38;
    indirectLG+=vec3(1.,.834,.585)*sunLG*.38*archLG*(1.-swLG.y)*(1.-lgN);
    aoLG*=1.-.29*exp(-2.4*abs(hLG-.061)-2.1*abs(pLG.z-.684));
    reflectedLight.directDiffuse*=.77-.71*swLG.y;
    reflectedLight.indirectDiffuse*=.86-.71*swLG.y;
    reflectedLight.directSpecular*=.77-.71*swLG.y;
   }
   if(lobbyLG)lampLG+=.21+.17*patternLG+.42*exp(-abs(pLG.y-7.17)*1.4)+.48*downLG;
   if(!roomLG&&!lobbyLG)indirectLG+=vec3(.014,.093,.167)*lgN*exp(-1.86*abs(hLG-.18));
   vec3 glowLG=vec3(1.,.671,.394)*swLG.x*lampLG*(.125+1.02*lgN);
   reflectedLight.indirectDiffuse=aoLG*(reflectedLight.indirectDiffuse+diffuseColor.rgb*(indirectLG+glowLG));
   `)
  };return m
 }
 const stone=finish(Haven.stone,'珍珠白洞石'),wood=finish(R8.oak,'白橡木'),fabric=finish(R8.wool,'缎纹织物'),
       metal=finish(R8.brushed,'阳极铝'),mat=finish(plain,'漆面');
 const glass=phong('月澜 · 蓝灰中空玻璃',0xffffff,97,0xa9d5f0,{transparent:true,opacity:.16,depthWrite:false,vertexColors:true});
 glass.forceSinglePass=true;glass.userData.islandLight=true;
 glass.onBeforeCompile=s=>{
  s.uniforms.lgN=nightMix;
  s.fragmentShader='uniform float lgN;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 viewLG=normalize(vViewPosition);
   vec3 rayLG=inverseTransformDirection(reflect(-viewLG,normal),viewMatrix);
   float fresLG=pow(1.-clamp(abs(dot(viewLG,normal)),0.,1.),3.);
   vec3 horizonLG=mix(vec3(.011,.123,.254),vec3(.54,.819,.962),smoothstep(-.28,.083,rayLG.y));
   horizonLG=mix(horizonLG,vec3(.027,.172,.452),smoothstep(.09,.8,rayLG.y));
   horizonLG=mix(horizonLG,vec3(.009,.036,.096)+vec3(.24,.132,.081)*exp(-13.*abs(rayLG.y)),lgN);
   outgoingLight=mix(diffuseColor.rgb*.23,horizonLG,.79+.19*fresLG)+reflectedLight.directSpecular*.6;
   diffuseColor.a=.103+.294*fresLG+(.592-.22*lgN)*smoothstep(9.,44.,length(vViewPosition));
   #include <opaque_fragment>`)
 };
 function solid(x,y,z,w,h,d,a=0,k='laguna'){
  block(x+X,z+Z,w,d,a/rad,y,y+h,k);
  return bounds[bounds.length-1]
 }
 const slab=(x,y,z,w,d,h=.52,a=0)=>solid(x,y-h,z,w,h,d,a,'slab');
 const pt=(a,y)=>[a[0],y,a[1]],edges=(q,f)=>q.forEach((p,i)=>f(p,q[(i+1)%q.length],i));
 function line(a,b,w,y,h,k='rail'){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  solid((a[0]+b[0])/2,y,(a[1]+b[1])/2,hypot(dx,dz)+.018,h,w,-Math.atan2(dz,dx),k)
 }
 function ribbon(m,p,q,lo,hi,c,s=mat){
  m.face(pt(p,lo),pt(p,hi),pt(q,hi),pt(q,lo),c,s)
 }
 function strip(m,p,q,y,w,h,c,s=mat){
  const dx=q[0]-p[0],dz=q[1]-p[1];
  m.panel((p[0]+q[0])/2,y,(p[1]+q[1])/2,hypot(dx,dz)+.004,h,w,c,s,0,[0,-Math.atan2(dz,dx),0])
 }
 function cap(m,q,y,c,s,cen=[0,0],flip=false){
  edges(q,(a,b)=>m.face(pt(cen,y),pt(flip?a:b,y),pt(flip?b:a,y),pt(cen,y),c,s))
 }
 function oval(m,x,y,z,w,h,d,r,c,s=stone,n=5){
  const q=[];
  for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
   const a=(j+i/n)*PI*.5;
   q.push([x+(j===0||j===3?1:-1)*(w/2-r)+r*cos(a),z+(j<2?1:-1)*(d/2-r)+r*sin(a)])
  }
  edges(q,(p,b)=>ribbon(m,p,b,y,y+h,c,s));cap(m,q,y+h,c,s,[x,z]);cap(m,q,y,c,s,[x,z],true)
 }
 function turned(m,x,y,z,profile,c,s=mat,n=18,rx=1,rz=1){
  const g=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),n);
  m.primitive(g,x,y,z,rx,1,rz,c,s);g.dispose()
 }
 function rail(m,p,q,y,h=1.17,tall=false){
  const n=Math.ceil(hypot(p[0]-q[0],p[1]-q[1])/(tall?2.43:2.04));
  ribbon(m,p,q,y+.053,y+h-.043,sky,glass);
  strip(m,p,q,y+.081,.092,.136,tall?ink:silver,metal);
  strip(m,p,q,y+h-.039,.088,.078,tall?ink:copper,metal);
  for(let j=0;j<=n;j++){
   m.panel(L(p[0],q[0],j/n),y+h*.5,L(p[1],q[1],j/n),tall?.105:.045,h,tall?.105:.045,tall?ink:silver,metal)
  }
  line(p,q,.102,y,h)
 }
 function sign(m,x,y,z,w,txt,en,a=0){
  R8.plaque(m.parent,x,y,z,txt,en,w,a,{bg:'#112f49',rim:'#ddc899',ink:'#fff5df'})
 }
 const toWorld=(x,y,z,yaw=PI,pitch=-.081)=>({x:x+X,y,z:z+Z,yaw,pitch});
 function act(x,y,z,title,fn,range=2.2,ok=null){
  actions.push(R8.action(X+x,y,Z+z,range,title,fn,()=>abs(P.y-y)<1.32&&(!ok||ok()),.571))
 }
 function sit(title,x,eyeY,z,yaw,pitch=-.1,fov=64){
  const s={kind:'rest9',title,pad:true,exit:{...P},buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(title)]]};
  s.tick=(dt,j)=>{s.pan+=dt*j.h;s.tilt=clamp(s.tilt+dt*j.v,-1.07,1.04);Trips.status(title,'拖动环顾 · 空格拍照 · E 起身')};
  s.lens=t=>Trips.camera(X+x,eyeY+.004*sin(1.9*t),Z+z,yaw+s.pan,pitch+s.tilt,fov);
  Trips.begin(s)
 }
 function go(p){
  const land=safeSite(p.x,p.z,p.y,false,2.16,state.peer);
  if(!land||abs(land.y-p.y)>.29){toast('请稍候，等门前的旅客走过。');return false}
  if(Trips.active)Trips.leave(true);
  if(state.modal)closeSheet();
  clearKeys();state.ride=null;place(land.x,land.z,p.yaw,p.pitch,land.y);
  miniTime=-1e3;optics.reset();return true
 }
 const front=toWorld(-8.25,2,-6.86,PI-.019,-.032);
 const landing=y=>toWorld(4.5,y,-8.28,PI,-.042);
 function stays(r){
  const h=Citizen.profile?.hotel;
  return !!r&&h?.id===id&&+h.room===r.n&&h.until>Citizen.now()
 }
 function roomHere(x=P.x,y=P.y,z=P.z){
  const u=abs(x-X),v=z-Z;
  if(u>19||v< -5.496||v>15||y<F-.03||y>=roof-.03)return null;
  const r=rooms[Math.floor((y-F+.03)/H)];
  return r&&u<=r.width+.05&&v<=r.front+.05?r:null
 }
 function allowedAt(x,y,z){const r=roomHere(x,y,z);return !r||stays(r)}
 const visit=()=>go(front);
 function enterHotel(hotel,n=1){
  const r=hotel===id&&rooms[+n-1];
  if(!stays(r)){toast('请在月澜湾一楼前台领取本房的房卡。');return false}
  return go(r.arrival)
 }
 function ride(to,key=null){
  return Lift10.ride({id,title:name,levels,to,x:X+4.5,z:Z-8.28,yaw:PI,pitch:-.042,
    depth:2.266,half:1.045,clearance:6.3,allow:key?()=>stays(key):undefined})
 }
 function lift(){
  const options=levels.map((y,i)=>{
   const r=rooms[i-1],here=abs(y-P.y)<1.03;
   return [(i+1)+'F　'+(r?r.code+' · '+r.type:i?'望月台':'礼宾厅 · 澜月食庭 · 花园泳池'),
    here?'所在楼层':r?'到公共候梯厅 · 套房凭卡进入':'搭乘观景电梯',()=>ride(i+1),here]
  });
  const r=rooms.find(stays);
  if(r)options.unshift(['房卡　'+r.code,'乘梯到客房层，房门自动刷卡',()=>ride(r.floor,r),true]);
  Trips.pick(name+' · 观景电梯','十四层望月台全天开放。客房请在一楼办理入住。',options)
 }
 function menu(r){
  if(!stays(r))return;
  Trips.pick(r.label,'床头控制台 · 房卡有效期内可用',[
   ['上床休息','恢复体力',()=>Life9.service('sleep'),true],
   [r.lit?'关闭房灯':'开启房灯','阅读灯与室内灯带',()=>{r.lit=!r.lit}],
   [r.closed?'拉开窗帘':'合上窗帘','临海全景窗',()=>{r.closed=!r.closed}],
   ['临窗小坐','欣赏南岸风光',()=>sit(r.label,5.26,r.y+1.28,1.51,PI+.16)],
   ['返回前台','入住与退房',visit]
  ])
 }
 let moving=false;
 function doors(t,dt){
  if(!moving&&(abs(P.x-X)>23||abs(P.z-Z)>21||P.y<F-.51))return;
  let eject=roomHere();moving=false;
  const slide=1-Math.exp(-12*dt),fade=1-Math.exp(-5.7*dt);
  for(const r of rooms){
   const mine=stays(r),opening=mine&&abs(P.y-r.y)<2&&hypot(P.x-X,P.z-Z+5.5)<3.58;
   if(!mine){
    if(r.lock.top<r.y+.01&&P.y<r.y+3.08&&P.y+bodyHeight>r.y+.01&&hit(r.lock,P.x,P.z,bodyRadius))eject=r;
    r.closed=false;r.lit=true
   }
   const x=opening?-2.22:0,sw=r.sw;
   if(abs(r.door.position.x-x)>.001){
    r.door.position.x+=(x-r.door.position.x)*slide;moving=true
   }else r.door.position.x=x;
   r.lock.top=r.y+(mine&&r.door.position.x< -1.84?.001:3.13);
   sw.x+=(+r.lit-sw.x)*fade;sw.y+=(+r.closed-sw.y)*fade;
   r.lighting.visible=sw.x>.38;
   for(const p of r.curtains)p.scale.x=.113+.89*sw.y;
   const threshold=abs(P.x-X)<1.62&&abs(P.z-Z-5.899)<.39&&abs(P.y-r.y)<2;
   if(threshold&&sw.y>.82)r.closed=false;
   r.shade.top=r.y+(sw.y>.9&&!threshold?3.86:.001);
   if(!r.lit||r.closed||sw.y>.001||sw.x<.999)moving=true
  }
  if(eject&&!stays(eject)){
   if(!visit())go(landing(2));
   toast('房卡已到期，已返回月澜湾大堂。')
  }
 }

 // The landing's compass is a flush inlay, with a lapis outer scale.
 function windRose(m,y,r=2.91,z=-2.635){
  m.disc(0,y+.012,z,r,.022,ink,stone,64);
  m.disc(0,y+.028,z,r*.916,.018,pale,stone,64);
  for(let j=0;j<64;j++){
   const a=j*TAU/64,p=(u,t,h=.041)=>[r*t*sin(a+u),y+h,z+r*t*cos(a+u)];
   m.face(p(-.005,.93),p(.005,.93),p(.005,.982),p(-.005,.982),j%4?pearl:gold,metal);
   if(j%4)continue;
   const f=j%8?.645:.877;
   for(let k of sides){
    m.face(p(0,.048),p(k*.168,.219),p(0,f),p(0,.312),k===1?gold:blue,k===1?metal:stone)
   }
  }
  m.disc(0,y+.043,z,.132*r,.017,gold,metal,32);
  m.disc(0,y+.059,z,.109*r,.017,ink,mat,32)
 }
 // Salvaged wind-bent palms, drawn with the island foliage atlas. Instance
 // transforms are fixed and local; neither the original seed nor trees change.
 function groves(){
  const orchard=landscapeGroup('月澜 · 椰影');
  const list=[[-26.7,8.47,6.63,2.25],[-27.6,2.689,8.41,-1.11],[-22.38,17.237,6.73,.373],
    [-17.77,-3.402,6.597,3.043],[-18.53,-14.364,7.998,1.6],[-37.6,-11.37,7.8,2.231],
    [-5.526,-29.73,8.636,-.881],[-17.308,-30.322,7.8,1.359],[-20.969,-34.878,8.211,1.159],
    [-8.184,-36.708,6.727,1.372],[-16.386,-37.624,7.781,2.174],[-8.796,-41.64,6.36,.043]];
  for(let [i,[x,z,h,a]] of list.entries()){
   const j=i%2,y=groundY(x+X,z+Z),c=i%3===0?0xfff9da:0xf7ffe6;
   const t=new T.Matrix4().makeRotationY(a).scale(new V(h,h,h)).setPosition(x+X,y-.076*h,z+Z);
   const {lean,h:b,sw}=palms[j].userData.trunk;
   orchard.add(palms[j],leaf,t,c,21,201);orchard.add(pinnate[j],archipelagoPlants.solidLeaf,t,c,0,21);
   const node=f=>new V(lean*f*f,b*f,sw*sin(f*PI)).applyMatrix4(t);
   let u=node(0);
   for(let j=1;j<=8;j++){
    const v=node(j/8),d=(.049-.00182*j)*h;
    solid((u.x+v.x)/2-X,u.y,(u.z+v.z)/2-Z,d+abs(v.x-u.x),v.y-u.y,d+abs(v.z-u.z),0,'trunk');u=v
   }
   canopyAt(u.x,u.z,h*.34,u.y-h*.23,u.y+h*.266);
   for(let j=0;j<5;j++){
    const a=j*2.399,b=.469+j*.117,u=x+b*cos(a),v=z+b*sin(a),s=.711+.566*hash(i,j);
    orchard.add(archipelagoPlants.shrubs[j%4],archipelagoPlants.shrub,
     new T.Matrix4().makeRotationY(a).scale(new V(s,s,s)).setPosition(u+X,groundY(u+X,v+Z)-.12,v+Z),0xf5ffd6,0,73,false)
   }
  }
  orchard.finish()
 }
 // Hanging gardens are centred over the curved end bays. Two bronze ribs
 // protect the growing bed without obscuring the central panorama.
 function garland(m,r,k){
  const i=r.floor-2,y=r.y;
  function p(u,d=0){
   const a=.263+.446*u;
   return [k*(r.width-d)*pow(cos(a),.798),3.1+(r.front-3.1-d)*pow(sin(a),.798)]
  }
  for(let j=0;j<8;j++){
   const a=j/8,b=(j+1)/8,l=p(a,-.124),q=p(b,-.124),u=p(a,.821),t=p(b,.821);
   ribbon(m,l,q,y-.062,y+.508,ice,stone);
   ribbon(m,l,q,y+.508,y+.55,gold,metal);
   ribbon(m,u,t,y,y+.547,ink,mat);
   m.face(pt(l,y+.544),pt(q,y+.544),pt(t,y+.544),pt(u,y+.544),deep,mat);
   line(u,t,.147,y,.744);
   if(j===0||j===7){ribbon(m,j===0?l:q,j===0?u:t,y,y+.547,ice,stone);line(j===0?l:q,j===0?u:t,.123,y,.611)}
   for(let j1=0;j1<3;j1++){
    const shift=hash(i+j*3,j1+195),[x,z]=p((j+.31*j1)/8,.292*shift),h=.23+.683*hash(i+3,j*3+j1);
    m.primitive(stoneG,x,y+.565,z,.466,.368+.307*shift,.422,j%3?0x557c52:0x8ca458,mat,[.31,i+.31*j,.287]);
    if(j1===1)frond(m,x,y+.706,z,.353+.638*shift,5,i*5+j,false);
    const peak=[x,y+.789,z],base=[x+k*.306,y+.377-h,z+.429];
    m.face(peak,[x+k*.425,y+.483,z+.24],base,[x+k*.013,y+.51,z+.517],j1?0x396b4f:0x78985a,mat)
   }
  }
 }
 // A seascape on the dark wall panel, fluted timber returns, shadow-line
 // cabinetry, bedside slippers and a salt tray at the oval bath.
 function suiteDetail(m,l){
  for(let k of sides){
   const x=k*9.358;
   const p=(u,h,d=0)=>[x-k*d,h,2.777+k*u];
   for(let j=0;j<6;j++){
    const edge=u=>1.786+.117*sin(j*1.473+u*4.01)+.054*cos(j*.845+u*6.257)-.179*j;
    for(let i=0;i<15;i++){
     const u=(i/15-.5)*3.046,v=u+3.046/15,h=.001+j*.004;
     m.face(p(u,.813,h),p(v,.813,h),p(v,edge(v),h),p(u,edge(u),h),[0x7f9da5,0x527b8d,0x345d71,0x295875,0x154567,0x173046][j],mat)
    }
   }
   m.primitive(new T.CylinderGeometry(1,1,1,28),...p(-.497,2.053,.023),.195,.014,.195,gold,metal,[0,0,PI*.5]);
   for(let j=0;j<3;j++)m.panel(...p(-.52+.152*j,1.888-j*.032,.016),.013,.013,.327+.095*j,gold,metal);
   l.panel(9.34*k,.347,2.78,.07,.026,3.776,warm,light);
   for(let j=-5;j<=5;j++){
    m.panel(k*9.414,2.933,2.78+j*.332,.054,.797,.048,teak,wood);
    if(j%2===0)m.panel(k*9.067,.499,2.78+j*.298,.633,.379,.017,walnut,wood)
   }
   for(let j=0;j<4;j++){
    const u=k*(3.094+j*1.722);
    l.disc(u,3.793,3.891,.083,.034,warm,light,12);
    m.disc(u,3.791,3.891,.121,.013,gold,metal,12)
   }
  }
  for(let j=0;j<14;j++){
   const u=-8.48+1.316*j;
   for(let k=0;k<2;k++){
    const z=5.167-.278*k;
    m.panel(u,.025,z,1.269,.006,.008,walnut,wood);
    m.panel(u-.453+k*.481,.025,z-.139,.007,.006,.276,walnut,wood)
   }
  }
  for(let k of sides){
   const x=-3.47+.091*k;
   oval(m,x,.059,2.241,.157,.023,.327,.073,linen,fabric,5);
   m.panel(x,.118,2.168,.157,.073,.153,pearl,fabric,.035);
   m.panel(x,.157,2.168,.133,.012,.036,blue,fabric)
  }
  for(let i=0;i<3;i++){
   const h=1.549+i*.119;
   m.panel(-3.843,h,-4.896,.691,.108,.424,i===1?blue:linen,fabric,.043)
  }
  // Stone inlay below the tub, timber slats below the basins, bath mat.
  m.panel(7.38,.056,-1.423,3.291,.019,2.149,0x738e91,stone);
  m.panel(4.082,.058,-3.812,2.072,.022,.784,sky,fabric,.01);
  for(let i=0;i<21;i++)m.panel(2.892+.128*i,.602,-4.456,.022,.418,.027,walnut,wood);
  l.panel(4.155,.354,-4.528,2.67,.031,.074,warm,light);
  for(let i=0;i<3;i++){
   const u=9.174-i*.129,v=-.879-.134*i,h=.183+i*.077;
   m.disc(u,.086+h/2,v,.081,h,pearl,mat,14);
   l.bulb(u,.121+h,v,.021,.052,.021,warm,light)
  }
 }

 // Split bird-of-paradise leaves, with an arched spine and light-facing edge.
 function frond(m,x,y,z,s,count=16,seed=0,flower=false){
  const greens=[0x244e49,0x46836d,0x659568,0x557c51,0x90ab62];
  for(let i=0;i<count;i++){
   const a=i*2.4+seed*.78,h=s*(.56+hash(i,seed)*.94),reach=s*(.17+hash(seed,i+53)*.71),
    c=greens[(i+seed)%5],side=new T.Color(c).multiplyScalar(.71),t=s*(.09+.05*hash(seed+3,i));
   function p(u,v){
    const r=reach*u*(.71+.3*u),w=sin(PI*u)**.63*t*v;
    return [x+r*sin(a)+w*cos(a),y+h*u*(1.79-u)+s*.17*sin(5*u)-.29*abs(w),z+r*cos(a)-w*sin(a)]
   }
   for(let j=0;j<4;j++){
    const u=j/4,b=u+.25;
    m.face(p(u,0),p(b,0),p(b,1),p(u,1),c,mat);
    m.face(p(u,-1),p(b,-1),p(b,0),p(u,0),side,mat)
   }
   if(flower&&i%5===0){
    const p=[x+sin(a)*s*.26,y+1.25*s,z+cos(a)*s*.26];
    m.pole([x,y,z],p,.012*s,0x63864c,mat,5);
    for(let k=0;k<3;k++)
     m.primitive(stoneG,p[0]+s*.076*k*sin(a),p[1]+s*.092*k,p[2]+s*.076*k*cos(a),s*.187,s*.055,s*.06,k===1?0xffb65e:0xda7438,mat,[0,a,.57])
   }
  }
 }
 function plant(m,x,y,z,s=1){
  turned(m,x,y,z,[[.26,0],[.38,.12],[.418,.57],[.36,.68],[.327,.68],[.322,.61]],pearl,stone,16,s,s);
  // The vertical scale of turned() is true size.
  m.disc(x,y+.613,z,.324*s,.026,walnut,mat,14);
  frond(m,x,y+.58,z,s,17,abs(Math.floor(x*37)),true)
 }
 function pendant(m,l,x,y,z,h,r=.32){
  m.pole([x,y,z],[x,y+h,z],.017,copper,metal,6);
  turned(m,x,y,z,[[.086,.121],[r*.94,.054],[r,-.066],[r-.034,-.13],[.062,-.149]],copper,metal,14);
  l.bulb(x,y-.145,z,r*.689,.173,r*.689,warm,light)
 }
 function bench(m,x,y,z,w,c,a=0){
  function pad(u,v,h,b,l,d,col,s,r=0,tilt=0){
   m.panel(x+u*cos(a)+v*sin(a),y+h,z+v*cos(a)-u*sin(a),b,l,d,col,s,r,[tilt,a,0])
  }
  pad(0,0,.185,w-.19,.27,.868,walnut,wood,.09);
  pad(0,0,.364,w,.223,1.038,c,fabric,.105);
  pad(0,-.412,.651,w,.662,.287,c,fabric,.138,-.141);
  for(let k of sides){
   pad(k*(w*.5-.122),0,.542,.245,.306,.94,c,fabric,.107);
   pad(k*(w*.5-.538),-.105,.704,.52,.529,.192,k===1?pearl:sky,fabric,.09,-.303)
  }
 }
 function tea(m,x,y,z,r=.598){
  turned(m,x,y,z,[[r*.76,.015],[r*.75,.062],[r*.61,.096],[r*.52,.401],[r*.77,.423]],teak,wood,16);
  m.disc(x,y+.448,z,r,.06,pearl,stone,26);m.disc(x,y+.417,z,r+.003,.018,copper,metal,26);
  for(let k of sides){
   const u=x+k*.207;
   m.disc(u,y+.489,z,.124,.021,ink,mat,16);
   turned(m,u,y+.491,z,[[.05,0],[.087,.056],[.084,.106],[.074,.106]],pearl,mat,14);
   m.disc(u,y+.585,z,.073,.006,walnut,mat,14)
  }
 }
 function rug(m,x,y,z,w,d,c){
  for(let [i,col] of [c,gold,c,pearl,c].entries()){
   const a=[0,.082,.109,.173,.202][i];
   oval(m,x,y+.017+i*.003,z,w-2*a,.005,d-2*a,.41-a,col,fabric,4)
  }
 }
 // Hand-painted print on cotton paper, three continuous coastlines in relief.
 function picture(m,x,y,z,w,h,style=0,dir=1){
  m.panel(x,y,z,w+.1,h+.1,.08,gold,metal);
  m.panel(x,y,z+.046*dir,w,h,.019,linen,fabric);
  const p=(u,v,k)=>[x+(u-.5)*w,y+v*h,z+dir*(.07+k*.009)];
  for(let i=0;i<4;i++){
   const f=u=>(.158-.141*i)+.058*cos(u*7+style*1.67+i)+.048*sin(u*4+i*2.5);
   for(let j=0;j<22;j++){
    const u=.053+j*.894/22,v=.053+(j+1)*.894/22;
    m.face(p(u,-.417,i),p(v,-.417,i),p(v,f(v),i),p(u,f(u),i),[pale,sky,ocean,ink][i],mat)
   }
  }
  const moon=style===1?-.204:.192;
  m.bulb(x+moon*w,y+h*.26,z+.084*dir,h*.101,h*.101,.013,gold,metal)
 }
 function vanity(m,l){
  // Separate shower, WC and double vanity. The oval bath has a hollow bowl.
  m.panel(6.174,.024,-2.676,7.095,.042,5.21,0xd1d8d7,stone);
  m.panel(2.622,1.95,-2.682,.165,3.9,5.265,pearl,stone);
  m.panel(7.288,1.95,-.114,4.962,3.9,.21,ink,wood);
  for(let j=0;j<9;j++){
   const u=5.15+.526*j;
   m.panel(u,1.924,-.241,.035,3.842,.093,copper,metal)
  }
  picture(m,7.234,2.035,.043,3.703,1.55,1);
  const x=7.38,z=-1.418;
  turned(m,x,.048,z,[[.525,0],[.667,.098],[.798,.576],[.794,.661],[.752,.693],[.687,.676],[.563,.22],[.411,.153],[.01,.153]],0xfffbef,mat,44,1.72,1);
  m.primitive(new T.CylinderGeometry(1,1,1,42),x,.584,z,1.151,.033,.659,0x6dc1d6,mat);
  m.primitive(new T.CylinderGeometry(1,1,1,42),x,.583,z,1.137,.043,.644,0xa2e5e8,glass);
  m.pipe([[x-1.27,.061,z+.44],[x-1.27,.91,z+.44],[x-1.24,1.032,z+.389],[x-1.05,1.03,z+.27],[x-.978,.94,z+.265]],.037,copper,metal);
  m.panel(x+.671,.779,z,.384,.057,1.406,teak,wood,.023);
  for(let k=0;k<3;k++){
   m.disc(x+.68,.858,z+.344-.213*k,.075,.1,k?pearl:blue,mat,13);
   l.disc(x+.68,.925,z+.344-.213*k,.053,.028,warm,light,10)
  }
  // Deck-mounted taps, decanters and backlit mirrors.
  m.panel(4.173,.573,-4.878,2.754,.495,.811,teak,wood,.035);
  m.panel(4.173,.85,-4.878,2.846,.113,.899,pale,stone,.043);
  m.panel(4.173,.605,-4.47,2.715,.027,.024,copper,metal);
  for(let k of sides){
   const u=4.173+.68*k;
   turned(m,u,.898,-4.77,[[.232,0],[.299,.043],[.341,.169],[.326,.176],[.282,.073],[.025,.026]],ice,mat,18,1.29,.864);
   m.pipe([[u,1,-5.14],[u,1.332,-5.14],[u,1.378,-5.081],[u,1.353,-4.878]],.024,copper,metal,7,8);
   for(let [r,z,c,s] of [[.593,-5.275,warm,l],[.547,-5.245,gold,m],[.531,-5.225,0x94afbf,m]]){
    s.primitive(new T.CylinderGeometry(1,1,1,28),u,2.12,z,r,.033,r*1.329,c,s===l?light:metal,[PI/2,0,0])
   }
   for(let j=0;j<2;j++){
    m.disc(u+k*.48,.992,-4.71-j*.169,.065,.187,j?blue:linen,mat,12);
    m.disc(u+k*.48,1.107,-4.71-j*.169,.039,.06,copper,metal,9)
   }
  }
  // Frameless shower and the translucent side of the WC compartment.
  for(let a of [5.76,7.652]){
   m.panel(a,1.597,-4.382,.05,3.144,1.87,sky,glass);
   m.panel(a,.62,-4.382,.069,1.24,1.87,pale,stone);
   m.panel(a,2.168,-3.469,.063,1.839,.073,gold,metal)
  }
  m.panel(8.718,.066,-4.407,1.929,.045,1.789,0x899d9f,stone);
  m.pipe([[8.838,1,-5.239],[8.838,2.68,-5.239],[8.838,2.886,-5.208],[8.838,2.889,-4.493]],.026,copper,metal);
  m.disc(8.838,2.83,-4.493,.282,.089,gold,metal,24);
  for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(i*i+j*j<13)
   m.disc(8.838+.067*i,2.78,-4.493+.067*j,.011,.019,deep,mat,5);
  m.panel(8.838,1.077,-5.233,.776,.143,.173,silver,metal,.035);
  m.panel(6.62,.676,-5.096,.706,1.1,.377,pearl,mat,.071);
  turned(m,6.62,0,-4.647,[[.245,.035],[.201,.191],[.355,.355],[.336,.47],[.209,.43]],ice,mat,18,1,1.33);
  m.bulb(6.62,.486,-4.633,.357,.047,.473,ice,mat);
  for(let i=0;i<2;i++){
   m.pole([5.12,1.62+i*.399,-.37],[5.95,1.62+i*.399,-.37],.021,gold,metal,8);
   m.panel(5.56,1.372+i*.4,-.424,.564,.519,.078,i?ice:pale,fabric,.038)
  }
 }
 function closet(m,l){
  m.panel(-6.18,1.956,-.105,7.078,3.912,.205,0xc5b397,wood);
  m.panel(-6.372,1.812,-5.169,6.626,3.624,.309,walnut,wood);
  for(let j=0;j<6;j++)m.panel(-9.573+j*1.276,1.8,-4.873,.087,3.6,.824,teak,wood);
  for(let h of [.197,.878,2.845,3.514]){
   m.panel(-6.4,h,-4.877,6.483,.078,.799,teak,wood);
   l.panel(-6.4,h-.051,-4.641,6.336,.016,.053,warm,light)
  }
  m.pole([-9.54,2.627,-4.866],[-5.774,2.627,-4.866],.026,gold,metal);
  for(let i=0;i<9;i++){
   const x=-9.36+.412*i;
   m.pipe([[x,2.53,-4.823],[x,2.63,-4.86],[x,2.67,-4.794],[x,2.45,-4.801]],.014,gold,metal,5,7);
   m.pole([x,2.45,-4.801],[x,2.296,-5.113],.027,teak,wood,5);
   m.pole([x,2.45,-4.801],[x,2.296,-4.489],.027,teak,wood,5);
   if(i%3)m.panel(x,1.76,-4.805,.158,1.073,.583,i%2?blue:pearl,fabric,.073)
  }
  for(let j=0;j<4;j++)m.panel(-3.861,1.014+.168*j,-4.845,.677,.157,.501,j%2?linen:ice,fabric,.072);
  bench(m,-6.761,0,-1.06,3.57,0x8fa9b0,PI);
  picture(m,-6.261,1.978,-.243,3.8,1.63,2,-1)
 }
 function shared(){
  const g=new T.Group(),ls=group('起居照明',g),m=model(g,false),l=model(ls,false);
  vanity(m,l);closet(m,l);suiteDetail(m,l);
  // Timber soffit and twin lighting coves.
  for(let k of sides){
   const x=k*5.1;
   m.panel(x,3.864,.001,8.821,.121,10.577,0xf0eadc,stone);
   for(let j of sides){
    l.panel(x+j*4.392,3.771,.033,.061,.046,10.507,warm,light);
    l.panel(x,3.771,.049+j*5.243,8.825,.045,.058,warm,light)
   }
   m.panel(k*9.519,1.924,2.946,.166,3.846,5.662,teak,wood);
   m.panel(k*9.429,1.62,2.78,.043,1.787,3.24,deep,mat);
   m.panel(k*9.395,1.62,2.78,.035,1.682,3.12,0x274254,metal);
   m.panel(k*9.057,.496,2.78,.624,.404,3.88,teak,wood,.04);
   plant(m,k*8.915,0,4.99,.88)
  }
  for(let i=0;i<5;i++){
   const z=-4.48+2.001*i;
   l.disc(0,3.897,z,.102,.031,warm,light,12)
  }
  for(let j=0;j<3;j++)pendant(m,l,1.19+.28*j,2.897+.3*j,-2.626+.228*j,.968-.3*j,.212);
  m.panel(0,.012,.41,18.8,.021,11.332,0xd5ba9b,wood);
  m.panel(0,.026,-2.609,4.976,.009,5.102,pearl,stone);
  rug(m,-5.23,.01,2.073,5.676,4.032,0x91aabb);
  l.end();return m.end()
 }
 function lounge(style){
  const g=new T.Group(),m=model(g,false),l=model(group('壁洗灯',g),false);
  const c=[0x6d99a3,0xc6ab8e,0x4a739c][style];
  rug(m,5.23,.01,2.762,5.66,4.101,style===1?0x869aa6:0xb5beb9);
  bench(m,5.26,.037,1.483,style===0?3.89:3.637,c);
  tea(m,5.26,.046,3.143,.744);
  if(style===0){
   // Low reading corner with an arc floor lamp.
   m.disc(7.811,.086,1.377,.314,.077,copper,metal);
   m.pipe([[7.811,.099,1.377],[7.811,1.832,1.377],[7.58,2.019,1.377],[7.08,2.047,1.377]],.023,copper,metal);
   pendant(m,l,7.08,1.854,1.377,.194);
   for(let i=0;i<3;i++)Haven.book(m,4.411,.053+.072*i,3.549,.362,.577,[ink,sky,teak][i],i*.17,.069)
  }else if(style===1){
   bench(m,7.477,.047,3.018,2.535,pearl,-PI/2);
   for(let i=0;i<5;i++)pendant(m,l,3.753+i*.785,2.674+.192*sin(i*1.3),2.392,1.142-.192*sin(i*1.3),.24)
  }else{
   // A two-person writing desk under a perforated halo.
   for(let k of sides)m.panel(5.266+k*1.347,.489,4.73,.067,.87,.79,copper,metal);
   m.panel(5.266,.92,4.73,3.072,.071,.894,walnut,wood,.031);
   m.panel(5.269,.962,4.73,1.53,.021,.58,ink,fabric);
   m.panel(5.3,.981,4.73,.519,.016,.38,ice,mat,0,[0,.113,0]);
   m.pole([5.57,.994,4.84],[5.658,.994,4.612],.013,gold,metal);
   for(let k of sides){
    m.disc(5.266+1.031*k,.241,4.016,.253,.397,c,wood,12);
    m.disc(5.266+1.031*k,.482,4.016,.312,.139,pearl,fabric,18)
   }
   for(let i=0;i<3;i++){
    const h=2.66+i*.317;
    l.hoop(5.233,h,2.646,.788+i*.122,.033,warm,light,'y',28);
    m.hoop(5.233,h+.05,2.646,.788+i*.122,.032,gold,metal,'y',28)
   }
   for(let j=0;j<3;j++){
    const a=j*2.094;
    m.pole([5.233+.787*cos(a),2.68,2.646+.787*sin(a)],[5.233+1.212*cos(a),3.808,2.646+1.212*sin(a)],.012,gold,metal,6)
   }
  }
  l.end();return m.end()
 }

 // Four textile suites. Each set is baked once and shared by the three tiers.
 function sleeping(m,l,style,c){
  const china=0xfff8e9,linen=0xe9e1d3,silk=0xf4ecdf,night=0x162f45,pearl=0xbad4d9,
        bronze=0x956846,gold=0xdab67c,lamp=0xffdfaa,ash=0xb99774,walnut=0x6b4935,
        dark=0x342822,twin=style===1;
  const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getHex(),
        deep=mix(c,night,.69),ice=mix(c,pearl,.68),sand=0xd1b797;
  const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  // Shared vertices preserve smooth normals over the rumpled cotton.
  function cloth(nx,ny,point,tint,flip=false){
   const p=[],ix=[];
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const k=p.length/3;
    p.push(...point(i,j));
    if(i&&j){
     const a=k-nx-2,b=k-nx-1,d=k-1;
     if(flip)ix.push(a,b,d,b,k,d);else ix.push(a,d,b,b,d,k)
    }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setIndex(ix);g.computeVertexNormals();
   m.primitive(g,0,0,0,1,1,1,tint,fabric);g.dispose()
  }
  function ribbon(a,b,n,tint,material=fabric){
   let u=a(0),v=b(0);
   for(let i=1;i<=n;i++){
    const s=a(i/n),t=b(i/n);
    m.face(u,s,t,v,tint,material);u=s;v=t
   }
  }
  // A pinched knife edge surrounds two puffy faces. Local tilt applies to
  // the fibre filling, bias binding and embroidered bands together.
  function pillow(x,y,z,w,h,d,tilt,roll,tint,thread,band=false){
   const ca=cos(tilt),sa=sin(tilt),cb=cos(roll),sb=sin(roll);
   function pt(u,v,side=1,off=0){
    const a=u*w*(.49+.031*v**4),b=v*h*(.49+.039*u**4),
          r=sqrt(max(0,(1-u**4)*(1-v**4))),
          fold=cos(v*15+u*2.45+x)*u**6+cos(u*17+v*2.3-z)*v**6,
          t=side*d*(r*(1+.116*fold-.072*cos(3.3*u)*cos(2*v)))+off+.007*sin(6*u+2*v+x);
    const j=a*cb-b*sb,k=a*sb+b*cb;
    return [x+j,y+k*ca-t*sa,z+k*sa+t*ca]
   }
   for(const s of [-1,1])cloth(12,8,(i,j)=>pt(i/6-1,j/4-1,s),tint,s>0);
   const seam=[];
   for(let k of [1,-1]){
    for(let i=0;i<12;i++)seam.push(pt(k*(i/6-1),-k));
    for(let i=0;i<8;i++)seam.push(pt(k,k*(i/4-1)))
   }
   seam.push(seam[0]);m.pipe(seam,.007,thread,fabric,4,40);
   if(band)for(let s of [-1,1])for(let [a,b,col] of [[.55,.66,thread],[.72,.76,silk]]){
    const line=u=>t=>pt(s*u,2*t-1,1,.01);
    ribbon(line(a),line(b),8,col)
   }
  }
  function dress(x,w,seed){
   const hw=w*.5;
   m.panel(x,.104,-.075,w-.247,.208,2.475,dark,wood);
   l.panel(x,.184,-.075,w-.174,.026,2.546,lamp,light);
   m.panel(x,.277,-.065,w,.179,2.75,style===2?walnut:deep,style===2?wood:fabric,.065);
   m.panel(x,.487,-.066,w-.052,.274,2.684,linen,fabric,.084);
   m.panel(x,.627,-.064,w-.065,.072,2.645,silk,fabric,.035);
   m.panel(x,.226,1.308,w-.127,.014,.012,gold,metal);
   for(let s of [-1,1])m.panel(x+s*(hw+.003),.226,-.047,.01,.013,2.55,gold,metal);
   // Sample more closely where the cloth turns over the mattress. On the
   // two foot corners the fabric falls only once and gathers into a pleat.
   const n=twin?9:16,end=n+5,phase=seed*1.384;
   function quilt(i,j,layer=0){
    const u=clamp((i-end)/n,-1,1),v=clamp(j/22,0,1),
          a=max(0,abs(i-end)-n)/5,b=max(0,j-22)/5,
          drop=max(a,b)+.115*min(a,b),q=(hw-.136)*u,
          ripple=sin(6.2*q-3.24*v+phase)+.41*sin(12*q+v*7.64),
          edge=sin(v*27.8+phase+u*3.66)+.46*sin(51*v+u*4),
          toe=sin(q*17.6+phase)*.014+.009*sin(q*32.1+1.42),
          seam=.014*sin(8.5*v+phase+u)*u,
          h=.763+.026*(1-u*u)+.012*ripple+.012*edge*u**6
            -.013*cos(16.3*q+.46*sin(8*v+phase))**8+.008*sin(12*v+q*2.76)
            +.043*Math.exp(-((v-.042)**2)*353),
          X=x+q+u*(.147*sin(a*1.57)+a*(.016*edge+.008*sin(a*7)+layer*.5+.011*b)),
          Y=h-.336*(1-cos(drop*1.57))+b*toe+layer*(1-.82*a),
          Z=-.815+1.971*v+seam+.161*sin(b*1.57)+b*(toe+a*.017);
    return [X,Y,Z]
   }
   const span=2*end;
   cloth(span,27,(i,j)=>quilt(i,j),china);
   // Duvet return, double-needle welt and a contrast knitted foot runner.
   for(let [j,h,r,col] of [[0,0,.027,linen],[3,.006,.009,linen],[27,0,.013,silk]]){
    m.pipe(arc(span,t=>quilt(t*span,j,h)),r,col,fabric,4,span)
   }
   ribbon(t=>quilt(t*span,0),t=>{
    const p=quilt(t*span,0);p[1]-=.155;p[2]-=.053;return p
   },span,linen);
   for(let s of [0,span])m.pipe(arc(27,t=>quilt(s,t*27)),.012,linen,fabric,4,27);
   const row=(i,j)=>{
    const bias=.26*sin(i*.236+phase)+.28*(i/end-1);
    return quilt(i,14+j+bias,.039+.005*sin(i*.76+j*.425))
   };
   cloth(span,6,row,style===2?deep:c);
   for(let j of [0,6]){
    const dir=j? -1:1;
    ribbon(t=>row(t*span,j),t=>{
     const p=row(t*span,j);p[1]-=.053;p[0]-=.025*(2*t-1);return p
    },span,deep);
    m.pipe(arc(span,t=>row(t*span,j)),.017,deep,fabric,4,span);
    for(let [start,width,col] of [[.46,.31,ice],[.98,.09,gold]]){
     const line=k=>t=>{
      let p=row(span*t,j+dir*k);p[1]+=.009;p[0]+=clamp((t-.5)*2,-1,1)**7*.009;
      return p
     };
     ribbon(line(start),line(start+width),span,col)
    }
   }
   // A broken chevron picked out in pale thread follows the nap of the runner.
   const count=twin?7:13;
   for(let i=0;i<count;i++){
    const line=k=>t=>{
     const u=5+(i+t)*2*n/count,
           j=2.34+1.34*(1-abs(2*t-1))+k;
     let p=row(u,j);p[1]+=.015;return p
    };
    ribbon(line(0),line(.22),4,i%3===0?sand:ice)
   }
   const pair=twin?[0]:[-1,1];
   for(let k of pair){
    const skew=.046*sin(k*4.11+phase);
    pillow(x+k*.612,1.006,-1.153,1.12,.785,.203,-.329,skew,silk,linen);
    pillow(x+k*.601,.949,-.819,1.06,.574,.187,-.607,-skew,china,style===3?gold:ice)
   }
   if(twin)pillow(x,.982,-.521,.615,.491,.125,-.411,-.072*x,c,ice,true);
   else if(style===2)pillow(x,.981,-.532,1.34,.38,.143,-.32,0,ice,deep,true);
   else{
    for(let k of [-1,1])pillow(x+k*.452,1.011,-.527,.747,.542,.14,-.385,.073*k,
     style===3&&k>0?ice:c,style===3?gold:ice,true)
   }
  }
  if(twin){dress(-.745,1.29,2);dress(.745,1.29,3)}
  else dress(0,2.78,style+1);
  // Headboard joinery. Relief layers face the foot of the bed; the narrow
  // floating margins at both sides are for grazing light around the timber.
  const back=style===0?deep:twin?ash:style===2?sand:night;
  m.panel(0,1.92,-1.667,5.362,3.84,.052,back,style===0?fabric:wood);
  for(let s of [-1,1]){
   m.panel(2.58*s,1.92,-1.623,.166,3.84,.073,walnut,wood);
   m.panel(2.537*s,1.92,-1.58,.018,3.84,.021,gold,metal);
   l.panel(2.485*s,1.92,-1.612,.025,3.788,.033,lamp,light);
   for(let i=0;i<9;i++){
    m.panel((1.675+i*.092)*s,1.927,-1.614,.058,3.82,.067,i%3?walnut:ash,wood)
   }
  }
  m.panel(0,3.8,-1.584,5.326,.08,.147,walnut,wood);
  l.panel(0,3.754,-1.568,4.927,.016,.046,lamp,light);
  function coin(x,y,z,r,col,surface=metal,N=32){
   const g=new T.CylinderGeometry(r,r,.014,N).rotateX(PI/2);
   m.primitive(g,x,y,z,1,1,1,col,surface);g.dispose()
  }
  if(style===0){
   // Hammered moon and five overlapping headlands in the marquetry panel.
   coin(.532,2.745,-1.63,.423,gold);
   m.hoop(.532,2.745,-1.635,.48,.009,gold,metal,'z',40);
   const hills=[ice,c,mix(c,night,.23),deep,night];
   for(let i=0;i<hills.length;i++){
    const z=-1.616+i*.016;
    function coast(t,dh=0){
     const x=3.258*(t-.5),y=2.481-i*.161+.197*cos(t*4.11+i*1.861)+.064*cos(12*t-i);
     return [x,y+dh,z]
    }
    ribbon(t=>[coast(t)[0],1.249,z],coast,52,hills[i],fabric);
    ribbon(coast,t=>coast(t,.016),52,i%2?pearl:gold,metal)
   }
   m.panel(0,1.024,-1.527,3.257,1.186,.215,deep,fabric,.069);
   m.panel(0,1.632,-1.503,3.223,.03,.108,gold,metal);
   for(let i=-3;i<=3;i++)m.panel(i*.446,1.167,-1.418,.012,.736,.012,night,fabric)
  }else if(twin){
   // Paired sailcloth alcoves with inward rising brass ribs.
   for(let s of [-1,1]){
    const arch=(t,r=.718)=>{
     const a=PI*t;
     return [s*(.76+r*cos(a)),2.417+.941*sin(a)-.242*cos(a),-1.528]
    };
    ribbon(t=>[arch(t)[0],.407,-1.528],arch,36,deep,fabric);
    m.pipe(arc(36,t=>arch(t)),.028,gold,metal,6,36);
    for(let k of [-1,1]){
     const [x,y,z]=arch(k===1?0:1);
     m.panel(x,y*.5,z-.05,.045,y,.145,gold,metal)
    }
    for(let j=0;j<9;j++){
     const t=(j+.5)/9,[x,y]=arch(t,.704);
     m.panel(x,(y+1.389)*.5,-1.512,.015,y-1.477,.042,j===4?gold:ice,j===4?metal:fabric)
    }
    m.panel(.745*s,.982,-1.488,1.385,1.107,.171,c,fabric,.06);
    l.panel(.745*s,1.538,-1.476,1.277,.018,.054,lamp,light)
   }
  }else if(style===2){
   // A long breaking wave picked out in thick cross-grain wooden lamellae.
   const top=t=>2.581+.439*sin(t*6.09-.669)+.151*cos(t*12.868);
   for(let i=0;i<39;i++){
    const t=i/38,x=(t-.5)*3.174,y=top(t),
          h=.683+.182*cos(6.33*t),z=-1.551+.036*cos(t*5.47);
    m.panel(x,y-h*.5,z,.063,h,.079,mix(c,deep,t),wood,0,[0,.462*cos(t*5.27),0]);
    m.panel(x,y-h*.5,-1.611,.034,h*.85,.108,walnut,wood);
    m.panel(x,y+.024,z,.064,.048,.081,gold,metal);
    m.panel(x,y-h-.035,z,.053,.064,.071,walnut,wood)
   }
   for(let j=0;j<3;j++){
    const line=arc(46,t=>[(t-.5)*3.177,top(t)+.177+.079*j,-1.634]);
    m.pipe(line,.012,j?bronze:gold,metal,5,39)
   }
   m.panel(0,.976,-1.562,3.226,1.258,.169,walnut,wood,.048);
   for(let i=-1;i<=1;i++)m.panel(i*1.028,.998,-1.468,1.012,1.105,.118,deep,fabric,.056);
   l.panel(0,1.617,-1.56,3.137,.024,.083,lamp,light)
  }else{
   // Faceted fan. A trough and ridge share every other rib, so folds on
   // the two sides of the shell catch directional light at different angles.
   const base=[0,1.23,-1.611];
   function fan(i,r,z){
    const a=(i/40-.5)*2.92;
    return [1.564*r*sin(a),1.359+2.069*r*cos(a),z]
   }
   for(let i=0;i<40;i++){
    const f=j=>fan(j,j%2?1.018:1,j%2?-1.522:-1.61);
    const p=f(i),q=f(i+1);
    m.face(fan(i,.058,-1.611),p,q,fan(i+1,.058,-1.611),i%2?c:deep,fabric);
    if(i%2)m.pole(base,p,.011,gold,metal,5);
    const h=j=>fan(j,j%2?1.033:1.015,j%2?-1.519:-1.607);
    m.face(p,h(i),h(i+1),q,gold,metal)
   }
   for(let j=0;j<2;j++)m.pipe(arc(40,t=>fan(t*40,1.048+.025*j,-1.616)),.01,gold,metal,5,40);
   m.panel(0,.961,-1.551,3.235,1.281,.183,deep,fabric,.064);
   for(let j=-3;j<=3;j++){
    const h=1.239-.021*j*j;
    m.panel(j*.45,.43+h/2,-1.451,.445,h,.126,c,fabric,.061)
   }
   m.panel(0,1.724,-1.552,.182,.22,.166,bronze,metal);
   coin(0,1.748,-1.466,.175,gold,metal,20);
   coin(0,1.748,-1.448,.126,ice,stone,20)
  }
  // Book-matched stone, recessed drawers with brass pulls and three tactile
  // bedside controls. Keep the fixtures in place when their lamps are off.
  for(let s of [-1,1]){
   const x=1.94*s,z=-.88,ink=style===2?walnut:deep;
   m.panel(x,.098,z,.654,.196,.634,dark,wood);
   m.panel(x,.377,z,.804,.445,.744,walnut,wood);
   m.panel(x,.389,-.498,.761,.37,.035,dark,wood);
   for(let j of [-1,1]){
    const y=.389+.092*j;
    m.panel(x,y,-.478,.745,.173,.026,style===3?c:ash,wood);
    for(let k of [-1,1])m.panel(x+k*.107,y,-.452,.02,.027,.026,bronze,metal);
    m.panel(x,y,-.437,.265,.026,.017,gold,metal)
   }
   m.panel(x,.601,z,.837,.029,.804,gold,metal);
   m.panel(x,.645,z,.86,.064,.82,linen,stone);
   m.panel(x,1.018,-1.53,.406,.178,.112,night,metal);
   for(let j=-1;j<=1;j++){
    m.panel(x+j*.117,1.015,-1.467,.102,.114,.021,bronze,metal);
    l.panel(x+j*.117,1.047,-1.456,.047,.008,.004,lamp,light)
   }
   for(let j=0;j<2;j++){
    const u=x-.18*s+j*.021,y=.703+j*.049,v=-.673+j*.016,
          a=.081*s-j*.263,rot=[0,a,0];
    m.panel(u,y,v,.221,.033,.299,silk,mat,0,rot);
    for(let k of [-1,1])m.panel(u,y+k*.02,v,.235,.007,.311,j?c:deep,fabric,0,rot);
    m.panel(u-.114*cos(a),y,v+.114*sin(a),.009,.044,.311,j?c:deep,fabric,0,rot);
    if(j)m.panel(u,y+.025,v,.117,.004,.042,gold,metal,0,rot)
   }
   const X=x+.103*s,Z=-1.006;
   if(style===0){
    // Pleated silk on a glazed stem with two fine brass rims.
    m.disc(X,.693,Z,.157,.031,gold,metal,20);
    m.bulb(X,.849,Z,.151,.165,.151,c,mat);
    m.disc(X,1.025,Z,.057,.169,gold,metal,16);
    const edge=(i,k,rad=0)=>{
     const a=i*PI/24,r=.251-.082*k+(i%2?.016:0)+rad;
     return [X+cos(a)*r,1.039+.307*k,Z+sin(a)*r]
    };
    for(let i=0;i<48;i++){
     m.face(edge(i,0),edge(i,1),edge(i+1,1),edge(i+1,0),silk,fabric);
     l.face(edge(i,0,.003),edge(i,1,.003),edge(i+1,1,.003),edge(i+1,0,.003),
        i%2?0xfcd39a:0xffe5ba,light);
     for(let k of [0,1]){
      const p=edge(i,k,.006),q=edge(i+1,k,.006),dy=k?-.016:.016;
      m.face(p,q,[q[0],q[1]+dy,q[2]],[p[0],p[1]+dy,p[2]],bronze,metal)
     }
    }
    m.disc(X,1.252,Z,.201,.019,china,mat,20);
    m.disc(X,1.322,Z,.031,.134,gold,metal,12)
   }else if(twin){
    // Cantilevered opal pendants above the twin nightstands.
    m.panel(X,2.257,-1.279,.059,.046,.607,gold,metal);
    m.panel(X,2.257,-1.565,.164,.233,.076,night,metal);
    m.disc(X,2.027,Z,.013,.458,bronze,metal,8);
    m.disc(X,1.809,Z,.086,.137,gold,metal,12);
    const globe=new T.SphereGeometry(1,12,8);
    m.primitive(globe,X,1.504,Z,.213,.276,.213,china,mat);
    l.primitive(globe,X,1.504,Z,.216,.279,.216,lamp,light);
    globe.dispose();
    m.disc(X,1.241,Z,.074,.043,gold,metal,12)
   }else if(style===2){
    // C-shaped crest in a stone saddle.
    m.panel(X,.737,Z,.422,.119,.22,sand,stone,.026);
    m.panel(X,.804,Z,.272,.014,.131,gold,metal);
    const outline=(r,a)=>[X+r*sin(a)*s,1.145-r*cos(a),Z];
    const curve=(r,extra)=>arc(26,t=>outline(r,.011+(5.491+extra)*t));
    m.pipe(curve(.337,0),.035,gold,metal,7,26);
    m.pipe(curve(.302,-.043),.016,linen,mat,5,26);
    l.pipe(curve(.302,-.043),.019,lamp,light,5,26);
    m.pole(outline(.249,5.479),outline(.365,5.479),.02,bronze,metal,8)
   }else{
    // Graduated fluted pendants hung off the side wall.
    m.panel(X,3.08,-1.552,.148,.463,.136,gold,metal);
    m.panel(X,3.224,-1.248,.044,.071,.614,bronze,metal);
    for(let k of [-1,0,1]){
     const a=X+k*.158*s,h=1.389+(1+k)*.282,v=Z-.069*k;
     m.panel(a,3.233,v,.34,.03,.055,gold,metal);
     const top=h+.211,bottom=h-.211;
     m.disc(a,(3.221+top)*.5,v,.008,3.221-top,bronze,metal,6);
     for(let b of [top,bottom])m.disc(a,b,v,.089,.071,gold,metal,12);
     m.disc(a,h,v,.072,.374,pearl,mat,12);
     l.disc(a,h,v,.075,.373,lamp,light,12);
     for(let i=0;i<6;i++){
      const u=i*PI/3;
      m.disc(a+.077*cos(u),h,v+.077*sin(u),.005,.369,bronze,metal,5)
     }
    }
   }
  }
 }
 // Tide at the table. Local coordinates include the podium's two-metre datum.
 function bistro(m,d){
  const pearl=0xf3eee3,sky=0x78a4b8,sea=0x285776,deep=0x12304a,teak=0x795542,
        brass=0xc79e62,honey=0xffdb94,foam=0xf7f1d9,silver=0xd6e1df,cx=10.13;
  // Profiles alternate waists and rolled edges without extra cylinder caps.
  function turn(b,x,y,z,profile,tint,finish,n=16){
   const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
   b.primitive(g,x,y,z,1,1,1,tint,finish);g.dispose()
  }
  // The back bar has two bottle niches and a blue ceramic tidal dial.
  m.panel(cx,4.694,-3.965,7.856,5.388,.318,deep,mat);
  solid(cx,2,-3.965,7.856,5.388,.318);
  m.panel(cx,2.533,-3.481,7.536,1.064,.654,teak,wood);
  m.panel(cx,3.085,-3.464,7.58,.085,.732,pearl,stone);
  solid(cx,2,-3.464,7.58,1.128,.732);
  m.panel(cx,6.943,-3.536,7.815,.844,.553,teak,wood);
  m.panel(cx,6.519,-3.392,7.778,.042,.253,honey,light);
  const wheel=new T.CylinderGeometry(1,1,1,48);
  for(let [z,r,c,s] of [[-3.716,1.448,brass,metal],[-3.672,1.402,sea,mat],[-3.622,.754,foam,light]]){
   m.primitive(wheel,cx,4.931,z,r,.064,r,c,s,[PI/2,0,0])
  }
  wheel.dispose();
  // Individual enamel strips trace three different wave crests across the moon.
  for(let j=0;j<3;j++){
   const p=i=>{
    let x=(i/14-1)*(1.304-j*.086);
    return [cx+x,4.69-.194*j+.152*sin(x*2.8+j*.982),-3.565+j*.022]
   };
   for(let i=0;i<28;i++){
    const a=p(i),b=p(i+1);
    const edge=v=>[v[0],4.931-Math.sqrt(1.402**2-(v[0]-cx)**2),v[2]];
    m.face(a,b,edge(b),edge(a),[sky,sea,deep][j],mat);
    d.pole(a,b,.009,j===1?brass:foam,metal,4)
   }
  }
  m.panel(cx,3.795,-3.645,2.685,.72,.318,deep,mat);
  R8.plaque(m.parent,cx,3.795,-3.48,'澜 月 食 庭','B L U E    /    T I D E',2.64,0,{bg:'#112c44',rim:'#ddb679',ink:'#fff3d8'});
  for(let s of [-1,1]){
   const x=cx+2.68*s;
   m.panel(x,4.786,-3.769,1.94,3.313,.064,0x88654c,wood);
   for(let q of [-1,1]){
    m.panel(x+q*1.021,4.813,-3.523,.168,3.414,.581,sea,mat);
    m.panel(x+q*1.021,4.813,-3.225,.034,3.414,.025,brass,metal)
   }
   for(let i=0;i<4;i++){
    const y=3.13+i*.803;
    if(i)m.panel(x,y-.046,-3.473,1.887,.092,.538,teak,wood);
    m.panel(x,y+.686,-3.247,1.856,.041,.037,honey,light);
    for(let k=-3;k<=3;k++){
     const f=x+k*.244;
     if(!i&&k<0){
      for(let h=0;h<3-k;h++)d.disc(f,y+.013+h*.032,-3.397,.105,.029,pearl,mat,10);
      continue
     }
     const h=.38+.158*R8.hash(5*i+s,k),c=[deep,0x963f2b,0x216c6b,0x68464e,sea][(i*4+k+7+s)%5];
     turn(d,f,y,-3.457,[[.073,0],[.072,h*.62],[.032,h*.74],[.028,h],[0,h]],c,mat,7);
     d.disc(f,y+.169,-3.457,.074,.118,(k+i)%3?pearl:brass,mat,7);
     d.disc(f,y+h-.025,-3.457,.033,.064,brass,metal,7)
    }
   }
  }
  // Fluted counter with half-round end caps. The footprint leaves two pass-throughs.
  const cz=-1.682;
  for(let [y,h,r,c,s] of [[2.099,.19,.448,brass,metal],[2.604,.842,.471,sea,mat],
      [3.032,.046,.489,honey,light],[3.078,.052,.553,brass,metal],[3.165,.13,.573,pearl,stone]]){
   m.panel(cx,y,cz,4.414,h,r*2,c,s);
   for(let q of [-1,1]){
    const u=cx+q*2.207;
    for(let i=0;i<10;i++){
     const p=(k,ht)=>[u+q*r*sin(k*PI/10),ht,cz+r*cos(k*PI/10)];
     m.face(p(i,y-h/2),p(i+1,y-h/2),p(i+1,y+h/2),p(i,y+h/2),c,s);
     for(let t of [y-h/2,y+h/2])m.face([u,t,cz],p(i,t),p(i+1,t),[u,t,cz],c,s)
    }
   }
  }
  solid(cx,2,cz,4.414,1.23,1.146);
  for(let q of [-1,1]){
   solid(cx+q*2.433,2,cz,.46,1.23,1.059);
   solid(cx+q*2.719,2,cz,.112,1.23,.598)
  }
  for(let k=-19;k<=19;k++)d.panel(cx+k*.114,2.6,cz+.477,.036,.792,.022,k%3?sky:brass,metal);
  // A point-of-sale terminal, pedestal cake stands and porcelain bonbons.
  m.panel(cx,3.25,cz,.394,.04,.263,deep,metal);
  m.panel(cx,3.386,cz,.456,.298,.057,deep,metal,0,[-.269,0,0]);
  d.panel(cx,3.391,cz+.037,.401,.232,.011,sky,light,0,[-.269,0,0]);
  for(let q of [-1,1]){
   const x=cx+q*1.896;
   turn(d,x,3.23,cz,[[.134,0],[.142,.023],[.034,.043],[.026,.184],[.288,.213],[.288,.23],[0,.23]],brass,metal,16);
   for(let i=0;i<6;i++){
    const a=i*PI/3,f=x+.18*cos(a),g=cz+.18*sin(a);
    d.disc(f,3.508,g,.064,.095,q<0?pearl:0xcc895c,mat,9);
    d.disc(f,3.565,g,.058,.027,q<0?0xba3e52:deep,mat,9)
   }
  }
  // Ribbed porcelain pendant lights hung clear of the counter and seating.
  function pendant(x,z,y,r){
   solid(x,y-.109,z,r*1.892,.692,r*1.892);
   solid(x,y+.583,z,.039,7.4-y-.583,.039);
   m.pole([x,y,z],[x,7.4,z],.014,brass,metal,6);
   m.disc(x,7.359,z,.128,.077,deep,metal,10);
   turn(m,x,y,z,[[0,-.109],[r*.54,-.104],[r*.729,.08],[r*.192,.39],[0,.395]],foam,light,12);
   m.disc(x,y+.445,z,r*.226,.183,brass,metal,10);
   const pt=(i,h,w)=>[x+r*cos(i*PI/14)*w,h+y,z+r*sin(i*PI/14)*w];
   for(let i=0;i<28;i++){
    const a=i%2?.932:1.041,b=i%2?1.041:.932;
    m.face(pt(i,0,a),pt(i+1,0,b),pt(i+1,.388,b*.228),pt(i,.388,a*.228),i%2?sky:sea,mat);
    d.face(pt(i,0,a),pt(i+1,0,b),pt(i+1,-.026,b),pt(i,-.026,a),brass,metal)
   }
  }
  for(let k=-1;k<=1;k++)pendant(cx+k*1.686,cz,4.815+.148*k*k,.368);
  for(let q of [-1,1]){
   const x=cx+q*1.193,z=-.577;
   turn(m,x,2,z,[[.284,0],[.292,.048],[.047,.096],[.047,.705],[.266,.757]],brass,metal,14);
   m.disc(x,2.822,z,.308,.131,sky,fabric,16);
   d.hoop(x,2.328,z,.204,.016,brass,metal,'y',12);
   d.pole([x,2.328,z-.21],[x,2.328,z+.21],.021,brass,metal,6);
   solid(x,2,z,.612,.904,.612)
  }
  function menu(title,x,z,a,eye){
   Trips.pick(title,'面海入座，或选一份酒店餐点。',[
    ['入座看海','拖动环顾，空格拍照',()=>sit(title,x,eye,z,a,-.383,64),true],
    ['海鲜套餐','海岛餐饮',()=>Life9.service('restaurant')],
    ['酒店早餐','早间补给',()=>Life9.service('breakfast')],
    ['手冲咖啡','饮品与甜食',()=>Life9.service('cafe')]
   ])
  }
  act(cx,2,-.336,'澜月食庭 · 吧台点餐',()=>menu('澜月食庭 · 高脚椅',cx-1.193,-.577,PI,3.604),1.87);
  // Twin place settings. The guest and the plate both use the same chair axis.
  function course(p,a,sweet){
   const pos=(u,v,h)=>p(u,.432+v,.815+h);
   d.disc(...pos(0,0,-.016),.234,.012,deep,fabric,18);
   d.disc(...pos(0,0,-.006),.21,.008,brass,metal,18);
   turn(d,...pos(0,0,0),[[.11,0],[.198,.024],[.198,.032],[.12,.012],[0,.012]],pearl,mat,18);
   d.disc(...pos(0,0,.017),.109,.008,sweet?0xc8726a:0xe99f57,mat,14);
   if(sweet){
    // Layered berry mousse and blueberries with a white chocolate curl.
    for(let [h,c] of [[.041,0xc28752],[.079,foam],[.117,0xaf4352]])d.disc(...pos(0,0,h),.081,.038,c,mat,13);
    for(let k=0;k<4;k++){
     const u=.044*cos(k*1.571),v=.044*sin(k*1.571);
     turn(d,...pos(u,v,.136),[[.012,0],[.025,.024],[.018,.041],[0,.046]],k%3?deep:0xba3340,mat,7)
    }
    d.pole(pos(-.016,-.03,.135),pos(.052,.039,.215),.011,foam,mat,5)
   }else{
    // Two buttered scallops, sear marks, snap peas and herb oil.
    for(let i=-1;i<=1;i++){
     d.pole(pos(-.09,.019*i,.029),pos(.084,.019*i+.04,.029),.009,0x7c9a40,mat,5)
    }
    for(let s of [-1,1]){
     const u=.046*s,v=.024*s;
     d.disc(...pos(u,v,.062),.049,.054,foam,mat,10);
     d.disc(...pos(u,v,.09),.046,.008,0xd99046,mat,10);
     for(let k=-1;k<=1;k++)d.pole(pos(u-.027,v+.013*k,.094),pos(u+.027,v+.013*k,.094),.0028,0x9e5227,mat,4)
    }
    for(let i=0;i<5;i++)d.disc(...pos(-.091+i*.036,.083+.022*sin(i),.026),.012-i*.001,.008,0x487538,mat,6)
   }
   d.pole(pos(.29,-.108,.021),pos(.29,.107,.021),.029,sky,fabric,8);
   d.pole(pos(.29,-.027,.021),pos(.29,.012,.021),.031,brass,metal,8);
   for(let s of [-1,1]){
    d.pole(pos(s*.239,-.048,-.01),pos(s*.239,.132,-.01),.008,silver,metal,5);
    if(s>0)d.panel(...pos(.239,-.081,-.01),.021,.009,.099,silver,metal,0,[0,a,0]);
    else for(let k=-1;k<=1;k++)d.pole(pos(-.239,-.044,-.01),pos(-.239+.009*k,-.108,-.01),.0029,silver,metal,4)
   }
   turn(d,...pos(-.218,-.228,-.016),[[.05,0],[.048,.006],[.006,.013],[.006,.126],[.057,.165],[.046,.245]],silver,glass,10);
   d.disc(...pos(-.218,-.228,.16),.05,.047,sweet?0x9e414a:0xebab53,mat,10)
  }
  for(let i=0;i<4;i++){
   const x=i%2?12.04:8.19,z=i>1?6.38:2.55,theta=i%2?-.406:.406;
   const title=['初潮','涟漪','帆影','南汐'][i]+' · 双人席';
   turn(m,x,2,z,[[.352,0],[.38,.059],[.187,.126],[.125,.556],[.351,.679]],sea,mat,18);
   m.disc(x,2.682,z,.683,.063,teak,wood,24);
   m.disc(x,2.722,z,.744,.035,brass,metal,24);
   m.disc(x,2.767,z,.74,.056,pearl,stone,24);
   solid(x,2,z,1.348,.795,1.348);
   pendant(x,z,4.864,.426);
   d.disc(x,2.822,z,.075,.053,brass,metal,12);
   turn(d,x,2.848,z,[[.051,0],[.057,.138],[.034,.172],[0,.176]],foam,light,10);
   for(let j=0;j<2;j++){
    const a=theta+j*PI;
    const p=(u,v,h)=>[x+u*cos(a)+v*sin(a),2+h,z-u*sin(a)+v*cos(a)];
    const [u,,v]=p(0,1.041,0);
    const tint=(i+j)%2?sea:sky;
    m.disc(u,2.464,v,.337,.13,tint,fabric,18);
    m.disc(u,2.397,v,.329,.032,brass,metal,18);
    for(let k of [-1,1])for(let s of [-1,1])m.pole(p(.241*k,1.041+s*.24,.005),p(.198*k,1.041+s*.197,.391),.028,teak,wood,6);
    const back=(k,r,h)=>p(sin(k*.238)*r,1.041+cos(k*.238)*r,h);
    for(let k=-6;k<6;k++){
     const a1=.961-.212*(k/6)**2,a2=.961-.212*((k+1)/6)**2;
     for(let r of [.303,.363])m.face(back(k,r,.421),back(k+1,r,.421),back(k+1,r,a2),back(k,r,a1),tint,fabric);
     m.face(back(k,.303,a1),back(k+1,.303,a2),back(k+1,.363,a2),back(k,.363,a1),teak,wood);
     d.pole(back(k,.363,a1),back(k+1,.363,a2),.011,brass,metal,4)
    }
    for(let k of [-6,6])m.face(back(k,.303,.421),back(k,.303,.749),back(k,.363,.749),back(k,.363,.421),tint,fabric);
    solid(u,2,v,.706,.962,.712,a);
    course(p,a,!!((i+j)%2));
    if(j)act(x-1.16,2,z,'澜月食庭 · '+title,()=>menu(title,u,v,PI-theta,3.309),1.839)
   }
  }
 }
 // The fan narrows in three terraces. The continuous outer curve is used
 // for the floor skin, rail positions, edge lights and support strips.
 function profile(i){
  const tier=Math.floor(min(i,11)/4),u=min(i,11)%4;
  return {width:17.43-tier*1.962-.201*u,front:14.24-1.57*tier-u*.178}
 }
 function fan(shape,n=24,gap=0){
  const w=shape.width-gap,f=shape.front-gap,
        out=[[-10.72+gap,-12.35+gap],[10.72-gap,-12.35+gap],[w,-5.5]];
  for(let j=0;j<=n;j++){
   const a=PI*j/n;
   out.push([w*Math.sign(cos(a))*pow(abs(cos(a)),.798),3.1+(f-3.1)*pow(sin(a),.798)])
  }
  out.push([-w,-5.5]);return out
 }
 function terrace(m,n,y,shape,compact=false){
  const q=fan(shape,compact?10:24),inn=fan(shape,24,.155),width=shape.width;
  cap(m,q,y,compact?ice:0xccd2d0,compact?plain:stone);
  cap(m,q,y-.536,compact?pale:pearl,compact?plain:stone,[0,0],true);
  edges(q,(p,b,j)=>{
   if(compact){
    ribbon(m,p,b,y-.536,y+.104,ice,plain);
    if(j>1&&j<q.length-1)ribbon(m,p,b,y+.104,y+.918,0x5789a2,plain);
    return
   }
   const k=(j+1)%q.length;
   // A sunk blue fascia sits between two pale stone reveals.
   ribbon(m,p,b,y-.536,y-.421,pale,metal);
   ribbon(m,p,b,y-.421,y-.282,blue,mat);
   ribbon(m,p,b,y-.282,y,ice,stone);
   const A=[p[0]*1.001,p[1]*1.001],B=[b[0]*1.001,b[1]*1.001];
   ribbon(m,A,B,y-.373,y-.329,n%4?cool:warm,light);
   if(j>1&&j<q.length-1){
    const a=inn[j],b=inn[k];
    ribbon(m,a,b,y,y+.282,n%4?ice:ocean,stone);
    if(n%4===0){
     ribbon(m,p,b,y,y+.082,pearl,stone);
     ribbon(m,p,b,y+.082,y+.206,blue,metal)
    }
    ribbon(m,a,b,y+.282,y+1.191,sky,glass);
    strip(m,a,b,y+1.188,.088,.073,silver,metal);
    m.panel(a[0],y+.701,a[1],.053,.942,.053,silver,metal);
    line(a,b,.119,y,1.216);
    line(a,b,.381,y-.536,.536,'slab');
    if(j%4===0)Skyline9.lamp(X+a[0],y-.31,Z+a[1],.34,.94,.82)
   }else if(y===roof)rail(m,inn[j],inn[k],y)
  });
  if(compact)return;
  // Rasterize only the two tapered edges. Wide, uninterrupted slab in the core.
  slab(0,y,-4.625,21.451,15.45,.536);
  slab(0,y,-1.153,width*2-.14,8.542,.536);
  for(let s of sides)for(let j=0;j<5;j++){
   const w=(width-10.72)*(j+.29)/5;
   slab(s*(10.72+w*.5),y,-12.35+(j+.5)*1.37,w,1.398,.536)
  }
  for(let j=0;j<12;j++){
   const [a,b]=q.slice(3+j,5+j);
   const v=min(b[0],a[0]),d=max(a[1],b[1]);
   // Fill from each chord to the centre, then extend just beneath the balustrade.
   const count=j<7?3:1;
   for(let k=0;k<count;k++){
    const w=L(a[0],v,(k+.53)/count),z=L(a[1],d,k/count);
    slab(0,y,(z+L(a[1],d,(k+1)/count))/2,2*w,(d-a[1])/count+.04,.536)
   }
  }
  if(y<roof){
   // Broad opaque wind cheeks under a fan of anodised sun-breakers.
   const tier=Math.floor(n/4);
   for(let k of sides){
    const u=k*(width-.59);
    m.panel(u,y+1.983,-2.1,.638,3.966,6.657,ink,mat);
    solid(u,y,-2.1,.651,3.962,6.65);
    for(let j=0;j<7;j++){
     const v=-4.917+j*1.158;
     m.panel(u+k*.396,y+1.97,v,.457,3.952,.22,j%3?ocean:pale,metal,0,[0,k*.326,0])
    }
    const a=[k*10.724,-12.331],b=[k*width,-5.5];
    ribbon(m,a,b,y,y+3.964,tier===1?blue:ink,mat);
    line(a,b,.244,y,3.964);
    for(let j=0;j<=8;j++){
     const w=L(a[0],b[0],j/8),z=L(a[1],b[1],j/8);
     m.panel(w,y+1.976,z,.374,3.98,.443,j%3===0?ice:ocean,metal,0,[0,k*.515,0])
    }
   }
  }
 }
 function elevator(m,d,y,i){
  const h=i===0?5.463:3.955;
  const x=4.5,z=-10.609;
  m.panel(x,y+h*.5,z-.719,4.31,h,1.436,ink,mat);
  solid(x,y,z-.719,4.31,h,1.436);
  for(let k of sides){
   m.panel(x+k*.524,y+1.461,z+.026,1.028,2.918,.071,0x778c96,metal);
   m.panel(x+k*1.109,y+1.509,z+.031,.113,3.017,.167,gold,metal);
   m.panel(x+k*.923,y+1.463,z+.065,.026,2.921,.031,copper,metal);
   d.panel(x+k*1.216,y+1.525,z+.022,.037,3.051,.041,warm,light)
  }
  m.panel(x,y+2.996,z+.069,2.332,.102,.185,gold,metal);
  d.panel(x-1.526,y+1.371,z+.085,.276,.552,.171,silver,metal,.047);
  for(let k of sides)d.panel(x-1.526,y+1.344+k*.086,z+.18,.12,.058,.026,k>0?warm:cool,light);
  sign(d,x,y+3.47,z+.064,2.022,'观 景 电 梯','L I F T     /     '+(i+1)+' F');
  act(x,y,-8.774,'月澜湾 · 观景电梯',lift,2.41)
 }
 function thresholds(m,d,y,r){
  const W=r.width;
  for(let k of sides){
   const w=W-1.063;
   m.panel(k*(1.063+w/2),y+1.977,-5.5,w,3.954,.313,k<0?0xbda78e:pearl,k<0?wood:stone);
   solid(k*(1.063+w/2),y,-5.5,w,3.962,.326);
   m.panel(k*1.125,y+1.588,-5.493,.126,3.178,.49,gold,metal);
   m.panel(k*1.227,y+1.58,-5.702,.042,3.129,.079,warm,light);
   m.panel(k*9.821,y+1.967,.462,.266,3.964,11.736,ice,stone);
   solid(k*9.821,y,.462,.29,3.964,11.751);
   for(let j=0;j<11;j++){
    m.panel(k*10.03,y+1.997,-4.73+j*.816,.177,4,.239,j%3?teak:ink,wood);
   }
   // Glazing is open in the centre. Curtain travel follows both tracks.
   rail(m,[k*1.238,6.247],[k*9.739,6.247],y,3.932,true);
   m.panel(k*5.47,y+3.752,6.201,8.601,.35,.32,ink,mat);
   m.panel(k*5.511,y+3.561,6.453,8.672,.049,.089,warm,light);
   m.panel(k*1.221,y+1.962,6.241,.127,3.923,.227,gold,metal);
   const u=k*(W-2.54);
   oval(m,u,y,3.148,1.948,.617,4.249,.924,ice,stone,4);
   solid(u,y,3.148,1.903,.837,4.053);
   for(let j=0;j<5;j++)frond(m,u,y+.593,1.729+.751*j,j===2?1.324:.838,8,r.n*3+j,j===2);
   // Structural mullions and grouped louvres flank the terraces.
   const a=k*(W-3.74);
   for(let j=0;j<5;j++){
    const x=a-.431*k*j,v=6.3+.221*j;
    m.panel(x,y+1.961,v,.203,3.942,.627,j===4?gold:blue,metal,0,[0,k*.514,0]);
    solid(x,y,v,.207,3.959,.619,k*.514)
   }
  }
  m.panel(0,y+3.52,-5.5,2.181,.872,.342,0xbda78e,wood);
  solid(0,y+3.109,-5.5,2.15,.882,.366);
  r.lock=solid(0,y,-5.5,2.177,3.134,.16,0,'lagunaKey');
  r.shade=solid(0,y,5.899,2.605,3.86,.153,0,'lagunaShade');r.shade.top=y+.001;
  m.panel(0,y+1.983,-12.181,21.61,3.967,.26,blue,mat);
  solid(0,y,-12.181,21.63,3.979,.262);
  for(let j=-7;j<=7;j++){
   m.panel(1.391*j,y+1.962,-12.371,.157,3.938,.412,abs(j)<2?gold:ice,metal);
   m.panel(1.391*j,y+1.981,-12.562,.048,3.941,.033,cool,light)
  }
  picture(d,-4.582,y+2.012,-12.018,5.222,2.126,r.n%3);
  d.panel(1.69,y+1.496,-5.756,.388,.643,.174,ink,metal,.042);
  d.panel(1.69,y+1.71,-5.846,.229,.058,.019,cool,light);
  sign(d,2.119,y+2.258,-5.774,1.94,r.code+' 室','L A G U N A      /      '+r.floor+' F',PI)
 }
 function furnishings(r){
  const y=r.y;
  for(const [u,v,w,h,d] of [
   [-5.23,1.651,2.798,.838,2.774],[-6.18,-.071,7.078,3.933,.276],
   [-6.39,-4.849,6.52,3.66,.861],[-6.761,-1.06,3.57,.987,1.066],[-5.23,.131,5.341,3.851,.274],
   [2.622,-2.682,.165,3.935,5.265],[7.288,-.114,4.962,3.892,.21],
   [7.38,-1.418,2.68,.772,1.482],[4.173,-4.878,2.845,1.072,.899],
   [6.62,-4.792,.777,1.12,1.231],[5.76,-4.382,.073,3.144,1.877],[7.652,-4.382,.073,3.144,1.877],
   [5.26,1.483,r.tier?3.637:3.89,1,1.083],[5.26,3.143,1.457,.535,1.444],
   [-4.48,7.909,2.751,1.062,1.039],[4.48,7.909,2.751,1.062,1.039]
  ])solid(u,y,v,w,h,d);
  for(let k of sides){
   solid(-5.23+k*1.94,y,.83,.864,.72,.828);
   solid(9.091*k,y,2.78,.663,.691,3.854);
   solid(8.915*k,y,4.99,.746,1.51,.734)
  }
  if(!r.tier)solid(7.811,y,1.377,.611,1.863,.612);
  if(r.tier===1)solid(7.477,y,3.018,1.03,1.031,2.551);
  if(r.tier===2){
   solid(5.266,y,4.73,3.072,.977,.894);
   for(let k of sides)solid(5.266+1.031*k,y,4.016,.586,.546,.574)
  }
  const inside=()=>roomHere()===r&&stays(r);
  act(0,y,-6.878,'房卡 · '+r.label,()=>enterHotel(id,r.n),1.926,()=>!roomHere());
  act(0,y,-3.74,'返回前台 · 月澜湾',visit,1.517,inside);
  for(let [u,v] of [[-.849,3.912],[-2.796,1.992],[-5.23,3.956],[3.033,2.659]])
   act(u,y,v,'套房 · 休息与灯光',()=>menu(r),1.897,inside);
  act(4.93,y,-1.477,'海盐泡浴 · 入浴',()=>sit(r.label+' · 泡浴',7.612,y+1.161,-1.39,-1.344,-.214),1.597,inside);
  act(0,y,5.367,()=>r.closed?'拉开窗帘':'合上窗帘',()=>{r.closed=!r.closed},1.32,inside);
  act(2.287,y,8.326,'海景阳台 · 小坐',()=>sit(r.label+' · 海景',4.48,y+1.344,7.961,PI-.379,-.201),1.91,inside)
 }
 function buildTower(m,distance){
  const common=shared(),salons=[0,1,2].map(lounge);
  const beds=[0,1,2,3].map(j=>{
   const g=new T.Group(),l=model(group('床头灯',g),false),b=model(g,false);
   sleeping(b,l,j,[0x477990,0x31577f,0x7ba4af,0x196275][j]);l.end();return b.end()
  });
  const deckChairs=model(new T.Group(),false);
  for(let k of sides)bench(deckChairs,k*4.48,.002,7.909,2.747,k===1?blue:pearl);
  const patio=deckChairs.end(),doorModel=model(new T.Group(),false);
  doorModel.panel(0,1.543,0,2.153,3.087,.12,0x6f5948,wood);
  for(let k of sides){
   doorModel.panel(k*.813,1.527,0,.032,3.001,.146,gold,metal);
   doorModel.panel(.694,1.29,k*.113,.059,.616,.084,gold,metal,.026)
  }
  const slide=doorModel.end(),drape=new T.Group();
  for(let k of sides){
   const c=Haven.drape(drape,k*9.613,.03,5.904,9.685,3.738,0,-k);
   for(let o of c.children){o.material=fabric;o.castShadow=false}
  }
  for(let i=0;i<12;i++){
   const tier=Math.floor(i/4),style=i%4,floor=i+2,y=F+i*H,code=floor+'01',
    type=['浅湾','远帆','蓝月'][tier]+' '+['月汐大床','双帆双床','浪屿大床','孔雀蓝大床'][style];
   const r={...profile(i),id,x:X,y,z:Z+1.68,n:i+1,room:String(i+1),code,floor,style,tier,type,
     label:'月澜 '+code+' · '+type,plan:['ocean','twin','reading','executive'][style],h:H,w:9.82,
     sw:switches.value[i],lit:true,closed:false,bed:toWorld(-2.796,y,1.992,-1.538,-.199),
     arrival:{...toWorld(-.849,y,3.912,-1.083,-.133),mobile:-1.084}};
   rooms.push(r);
   const near=group(r.label,body,0,y,0),on=group('情景照明',near),int=common.clone(),bed=beds[style].clone(),salon=salons[tier].clone();
   bed.position.set(-5.23,.033,1.71);
   for(const g of [int,bed,salon]){
    const lights=g.children[0];lights.position.copy(g.position);on.add(lights);near.add(g)
   }
   r.lighting=on;near.add(patio.clone());r.near=near;
   const c=drape.clone();near.add(c);r.curtains=c.children;
   const basic=group('月澜 · 套房轮廓',body,0,y,0),sil=model(basic,false);
   for(let k of sides){
    const w=1.82+2.45*hash(i,17+k);
    sil.panel(k*(9.588-w*.5),1.948,5.913,w,3.846,.136,i%3===0?0xd6b899:0xb2c1c6,mat);
    sil.panel(k*5.273,1.923,-.191,5.446,3.878,.242,k<0?teak:blue,mat);
    sil.panel(k*5.273,.524,1.647,3.341,1.048,1.426,k<0?ice:sky,mat);
    sil.panel(k*4.48,.495,7.909,2.676,.989,.901,k<0?ice:blue,mat)
   }
   for(let k of sides){
    const u=k*(5.96+1.647*hash(i,k));
    sil.panel(u,2.421,5.267,.36,.184,.36,i%4?warm:gold,light);
    sil.panel(u,3.281,5.267,.024,1.79,.024,ink,mat);
    sil.panel(k*5.369,3.472,5.416,8.366,.043,.195,i%4?warm:gold,light);
    if(i%4===0||i%4===3)garland(m,r,k)
   }
   sil.end();r.basic=basic;
   const detail=layer('月澜 · 门牌 '+code,0,y+1.84,-8,25);
   r.door=slide.clone();r.door.position.set(0,y,-5.5);detail.parent.add(r.door);
   terrace(m,i,y,r);thresholds(m,detail,y,r);elevator(m,detail,y,i+1);furnishings(r);
   detail.end();
   terrace(distance,i,y,r,true);
   distance.panel(0,y+1.985,-2.029,20.727,3.986,20.098,ink,plain);
   for(let k of sides){
    distance.panel(k*(r.width-1.76),y+1.991,-1.316,3.322,3.99,9.435,blue,plain);
    distance.panel(k*5.662,y+1.978,6.308,hash(i,k)*4.2+2.158,3.847,.267,0xadbdc3,plain);
    distance.panel(k*5.235,y+3.545,6.524,8.752,.105,.211,warm,light)
   }
  }
  // Offset copper and cobalt spine with pale vertical ribs on the approach side.
  for(let k of sides){
   m.panel(7.762*k,(F+roof)*.5,-12.757,4.568,roof-F+1.956,1.146,ink,mat);
   for(let j=0;j<8;j++){
    const u=k*(5.737+.56*j);
    m.panel(u,(F+roof)*.5,-13.472,.247,roof-F+2.053,.556,j%3?ocean:ice,metal);
    m.panel(u,(F+roof)*.5,-13.753,.064,roof-F+1.766,.039,j===1?warm:cool,light)
   }
   solid(7.762*k,F-.945,-13.018,4.703,roof-F+2.093,1.558);
   distance.panel(7.762*k,(F+roof)*.5,-12.657,4.568,roof-F+2,1.733,ocean,plain)
  }
 }

 // Moon logo: a crescent of beaten brass with wave cuts below the meridian.
 function moon(m,x,y,z,r,c=gold,s=metal){
  for(let j=0;j<34;j++){
   const p=(i,t)=>{
    const a=1.382+i*3.52/34;
    return [x+cos(a)*r+t*sin(PI*i/34)*.43*r,y+r*sin(a),z]
   };
   m.face(p(j,0),p(j,1),p(j+1,1),p(j+1,0),c,s)
  }
  for(let i=0;i<3;i++){
   const points=Array.from({length:11},(_,j)=>[x+(j*.125-.406)*r,y+r*(.081*sin(j*.583+i*.52)-.155*i),z]);
   m.pipe(points,.023*r,c,s,6,16)
  }
 }
 function reception(m,d){
  // Blue stone return counter and a slatted partition.
  oval(m,-8.25,2,-4.992,6.071,1.047,1.286,.498,ink,mat);
  oval(m,-8.25,3.047,-4.992,6.169,.109,1.316,.518,pearl,stone);
  solid(-8.25,2,-4.992,6.043,1.16,1.261);
  m.panel(-8.25,2.122,-5.643,5.217,.064,.034,warm,light);
  for(let j=-19;j<=19;j++)m.panel(-8.25+j*.127,2.628,-5.646,.051,.764,.031,j%5?silver:gold,metal);
  for(let k of sides){
   const x=-8.25+k*1.477;
   d.panel(x,3.301,-5.048,.085,.302,.126,copper,metal,.031);
   d.panel(x,3.501,-5.048,.674,.383,.073,deep,metal,.028,[-.169,0,0]);
   d.panel(x,3.501,-5.103,.61,.311,.012,sky,light,0,[-.169,0,0]);
   d.panel(x,3.167,-4.674,.637,.022,.207,deep,mat,.009);
   plant(d,-8.25+3.772*k,2,-4.76,1.367);
   solid(-8.25+3.772*k,2,-4.76,1.11,1.859,1.133)
  }
  turned(d,-8.25,3.155,-5.341,[[.196,.01],[.195,.052],[.124,.069],[.079,.167],[.012,.203]],gold,metal);
  d.disc(-8.25,3.381,-5.341,.036,.061,gold,metal,14);
  m.panel(-8.26,4.673,-2.85,8.997,5.343,.31,blue,mat);
  for(let j=-19;j<=19;j++){
   m.panel(-8.26+j*.231,4.68,-3.043,.102,5.341,.163,abs(j)>13?teak:ocean,abs(j)>13?wood:metal)
  }
  solid(-8.26,2,-2.961,8.997,5.359,.472);
  picture(m,-8.26,4.571,-2.62,5.618,2.393);
  m.panel(-8.26,4.983,-3.169,6.44,3.912,.132,ink,mat);
  moon(m,-8.26,5.944,-3.287,.797,warm,light);
  sign(m,-8.26,4.508,-3.281,4.315,name,'L A G U N A     /     R E C E P T I O N',PI);
  for(let k of sides)for(let j=0;j<3;j++){
   const h=4.826+j*.516;
   pendant(m,d,-8.26+k*(2.5+.294*j),h,-4.298-.196*j,7.44-h,.214)
  }
  act(-8.25,2,-6.86,'月澜湾 · 办理入住',()=>Life9.service(id),2.747)
 }
 function lobby(m,distance){
  const decor=layer('月澜 · 礼宾',.5,4,-1,79),d=layer('月澜 · 餐具与装置',4,3,0,46);
  windRose(decor,2,2.337,1.34);
  elevator(m,d,2,0);reception(decor,d);bistro(decor,d);
  // A high colonnade. The line from reception to the lift is free of obstacles.
  m.panel(1.784,1.592,-.65,33.568,.816,30.7,pearl,stone);
  slab(1.784,2,-.65,33.568,30.7,.816);
  distance.panel(1.78,1.341,-.65,33.56,1.319,30.7,pale,plain);
  distance.panel(.2,4.776,-1.03,27.266,5.578,20,0x697e89,plain);
  for(let [x,z,r] of [[-13.74,-9.992,.57],[-13.74,4.63,.54],[-3.436,-11.519,.48],
   [3.849,9.859,.47],[-3.849,9.859,.47],[13.862,8.812,.48],[13.862,-5.382,.53],
   [-10.764,8.792,.481],[10.3,-10.16,.51]]){
   turned(m,x,2,z,[[r*1.32,0],[r*1.33,.227],[r,.365],[r,4.783],[r*1.31,5.118],[r*1.94,5.449]],pearl,stone,14);
   m.disc(x,2.315,z,r*1.172,.094,copper,metal,14);
   m.disc(x,6.884,z,r*1.141,.079,warm,light,14);
   solid(x,2,z,2*r*1.189,5.45,2*r*1.189)
  }
  // Stone return beam to support the arc at the corners; twin raking piers.
  for(let k of sides){
   for(let j of [0,1]){
    let p=[k*(11.7+.56*j),2.036,2.986],q=[k*(13.978+1.097*j),7.463,3.997];
    if(k>0)continue;
    m.pole(p,q,.24,blue,metal,14);
    for(let i=0;i<5;i++)solid(L(p[0],q[0],(i+.5)/5),2+i*1.087,L(p[2],q[2],(i+.5)/5),.872,1.137,.651)
   }
  }
  for(const [a,b] of [
    [[-13.72,-10],[-12.44,-11.145]],[[-6.13,-11.759],[2.351,-11.759]],
    [[6.637,-11.768],[10.493,-11.768]],[[10.493,-11.768],[14.649,-5.669]],
    [[14.649,-5.669],[14.649,7.826]],[[14.649,7.826],[10.347,10.506]],
    [[10.347,10.506],[3.853,10.506]],[[-3.853,10.506],[-10.347,10.506]],
    [[-10.347,10.506],[-13.756,6.624]],[[-13.756,6.624],[-13.756,4.58]],
    [[-13.756,-.135],[-13.756,-10]]])rail(m,a,b,2,5.259,true);
  // Low, curving blue crest above the northern hotel entrance.
  oval(m,-8.66,6.214,-13.058,13.535,.455,9.672,2.421,pearl,stone,9);
  oval(m,-8.66,6.678,-13.058,13.262,.226,9.428,2.351,blue,metal,9);
  solid(-8.66,6.214,-13.058,13.351,.694,9.482,0,'slab');
  for(let k of sides){
   const x=-8.66+k*4.065;
   m.disc(x,4.123,-15.003,.273,4.247,blue,metal,16);
   solid(x,2,-15.003,.591,4.266,.591);
   m.disc(x,2.187,-15.003,.389,.374,copper,metal,16);
   for(let j=0;j<6;j++){
    m.panel(-8.619+k*(.433+j*.621),6.127,-13.17,.187,.173,7.97,teak,wood);
    m.panel(-8.619+k*(.433+j*.621),6.021,-13.17,.035,.051,7.97,warm,light)
   }
  }
  m.panel(-8.66,5.761,-17.817,7.187,1.62,.233,ink,mat);
  sign(decor,-8.66,5.777,-17.951,5.886,name,'L A G U N A     /     C R E S C E N T     B A Y',PI);
  for(let j=-6;j<=6;j++){
   decor.panel(j*.517,7.317,-.543,.131,.231,20.191,teak,wood);
   if(j%2===0)decor.panel(j*.517,7.175,-.543,.055,.056,20.118,warm,light)
  }
  // A flock of hand-folded glass fish winds around the double helix.
  for(let j=0;j<73;j++){
   const a=j*2.397,r=1.689+.897*hash(j,3),h=5.723+.645*sin(2*a)+.731*(j/73-.5),
     x=r*cos(a),z=r*sin(a)+1.34;
   const p=(u,v,w)=>[x+u*cos(a)-w*sin(a),h+v,z+w*cos(a)+u*sin(a)];
   d.pole([x,h,z],[x,7.345,z],.0057,silver,metal,3);
   d.face(p(0,0,-.291),p(-.146,.079,.056),p(0,0,.214),p(0,0,.017),j%3?ice:gold,metal);
   d.face(p(0,0,-.291),p(.126,.098,.056),p(0,0,.214),p(0,0,.017),j%2?cool:warm,light);
   d.face(p(0,0,.144),p(.084,.031,.337),p(0,0,.294),p(-.084,.06,.337),j%3?sky:gold,metal)
  }
  for(let j=0;j<2;j++){
   const z=1.81+j*4.864;
   rug(decor,-7.627,2,z,4.83,4.401,0x71949c);
   bench(decor,-7.627,2,z-1.31,3.38,j?ocean:linen);
   tea(decor,-7.627,2,z+.327,.735);
   solid(-7.627,2,z-1.31,3.38,1.022,1.071);
   solid(-7.627,2,z+.327,1.446,.53,1.452);
   act(-5.451,2,z,'礼宾厅 · 休息',()=>sit('礼宾厅 · 听潮',-7.62,3.324,z-1.3,PI-.486),1.893)
  }
  for(let x of [-3.41,3.41]){
   plant(decor,x,2,5.684,1.25);solid(x,2,5.684,.931,1.518,.936)
  }
  rail(m,[18.401,-15.867],[18.401,14.569],2);
  rail(m,[-14.855,4.213],[-14.855,14.59],2);
  rail(m,[-14.855,14.59],[-9.997,14.59],2);
  rail(m,[17.621,14.59],[18.401,14.59],2);
  for(let x of [-13.817,-5.539,3.523,12.941,17.526])for(let z of [1.659,12.922]){
   m.disc(x,-.356,z,.612,3.134,0x536472,stone,12);
   m.disc(x,.876,z,.784,.658,ink,metal,12);
   solid(x,-2,z,1.216,3.274,1.216)
  }
  decor.end();d.end()
 }
 // Asymmetric saddle roof with an open oculus. The bronze rim follows both
 // planes, including the cantilever over the sunset seats.
 function observatory(m,distance){
  const y=roof,detail=layer('望月台 · 光环与躺椅',0,y+2,0,78),d=layer('望月台 · 取景器',0,y+2,2,38);
  terrace(m,12,y,profile(12));terrace(distance,12,y,profile(12),true);
  elevator(m,detail,y,13);
  windRose(detail,y);
  function sail(m,N,small=false){
   const p=(i,t,h=0)=>{
    const a=i*TAU/N,u=cos(a),v=sin(a);
    return [(3.723+t*9.226)*u,y+5.431+(.585+t*1.122)*sin(2*a+.63)+v*.752+t*.316+h,
     -3.282+(2.348+t*6.65)*v]
   };
   for(let i=0;i<N;i++){
    m.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),ice,small?plain:metal);
    m.face(p(i,0,-.471),p(i+1,0,-.471),p(i+1,1,-.471),p(i,1,-.471),small?teak:i%3?teak:walnut,small?plain:wood);
    for(let t of [0,1]){
     m.face(p(i,t),p(i+1,t),p(i+1,t,-.471),p(i,t,-.471),t?ice:blue,small?plain:metal);
     if(!small)m.pole(p(i,t,-.489),p(i+1,t,-.489),.071,t?cool:warm,light,5)
    }
    if(!small){
     m.pole(p(i,0,-.518),p(i,1,-.518),.074,i%4?ink:gold,metal,5);
     const u=p(i,.63,-.499),v=p(i+1,.63,-.499);
     m.pole(u,v,.067,silver,metal,5);
     // Short radial contact strips leave the central opening clear to the sky.
     if(i%2===0)for(let j=0;j<5;j++){
      const a=p(i,j/5),b=p(i,(j+1)/5);
      line([a[0],a[2]],[b[0],b[2]],.64+.478*j,min(a[1],b[1])-.552,.583+abs(a[1]-b[1]),'slab')
     }
    }
   }
   for(let i of [1,15,30,42,51,64]){
    const [x,h,z]=p(i*N/72,.743,-.231);
    m.pole([x,y,z],[x,h,z],.199,small?ocean:blue,small?plain:metal,9);
    if(!small){
     solid(x,y,z,.412,h-y,.412);
     for(let k of sides)m.pole([x,y+1.72,z],p(i+2*k,.84,-.416),.091,gold,metal,6)
    }
   }
  }
  sail(m,72);sail(distance,24,true);
  for(let k of sides){
   const x=k*5.713;
   bench(detail,x,y,3.126,3.819,sky);
   tea(detail,x,y,4.811,.717);
   solid(x,y,3.126,3.816,1.017,1.073);solid(x,y,4.811,1.392,.512,1.401);
   act(k*3.257,y,3.685,'望月台 · 倚海小坐',()=>sit('望月台 · 海风',x,y+1.31,3.213,PI+k*.431,-.185),1.891);
   oval(m,10.793*k,y,-1.605,1.882,.67,5.921,.921,pearl,stone,6);
   solid(10.793*k,y,-1.605,1.843,1.08,5.943);
   for(let j=0;j<7;j++)frond(detail,10.793*k,y+.656,-3.551+.677*j,1.08+.6*hash(j,6),14,j,true);
   // Articulated brass binoculars.
   const u=k*2.427,z=8.191;
   d.disc(u,y+.731,z,.084,1.462,ink,metal,12);
   d.disc(u,y+.106,z,.275,.214,copper,metal,12);
   d.pole([u-.32,y+1.457,z],[u+.32,y+1.457,z],.076,copper,metal,9);
   for(let j of sides){
    const x=u+.152*j;
    d.pole([x,y+1.595,z-.285],[x,y+1.51,z+.322],.131,ink,metal,14);
    d.pole([x,y+1.508,z+.324],[x,y+1.497,z+.377],.151,gold,metal,14);
    d.pole([x,y+1.497,z+.38],[x,y+1.491,z+.39],.123,blue,glass,14)
   }
   solid(u,y,z,.686,1.677,.713);
   act(u,y,z-.964,'望月台 · 望远镜',()=>sit('海上取景',u,y+1.5,z+.453,PI-k*.876,-.403,33),1.806)
  }
  sign(detail,4.5,y+2.019,-12.079,2.71,'望 月 台','S K Y    D E C K   /   14',PI);
  detail.end();d.end()
 }

 // Beside the existing A–G gallery the walk is at path height. Beyond the
 // first light it flares into a garden between the porte-cochère and the cove.
 function gardens(m,distance){
  const d=layer('月澜 · 岸生花园',-20,3,-13,79),close=layer('月澜 · 岸石',-20,1,10,69);
  function walk(x,z,w,len,y=1.89,h=.376){
   m.panel(x,y-h/2,z,w,h,len,0xd7cabc,stone);
   slab(x,y,z,w,len,h)
  }
  walk(-12,-31.463,4.03,30.93);
  groves();
  walk(-8.232,-20.689,11.43,9.344,1.91);
  walk(-23.56,-22.416,19.043,4.344);
  walk(-21.466,-6.185,3.886,28.119);
  walk(-17.43,2.166,4.89,3.594,1.936);
  for(let j=0;j<15;j++){
   d.panel(-12,1.904,-45.67+j*1.425,3.868,.03,.016,walnut,wood);
   for(let k of sides)d.panel(-12+k*1.953,1.919,-45.67+j*1.425,.078,.053,1.424,k===1?pale:copper,metal)
  }
  function lamp(x,z,y=1.622){
   m.disc(x,y+.426,z,.108,.864,blue,metal,9);
   m.disc(x,y+.944,z,.124,.197,warm,light,9);
   m.disc(x,y+1.066,z,.151,.078,copper,metal,9);
   solid(x,y,z,.232,1.103,.232);
   Skyline9.lamp(X+x,y+.95,Z+z,.31,.08,.68)
  }
  for(let k of sides)for(let j=0;j<5;j++)lamp(-12+k*2.293,-42.613+j*4.001);
  // Marker outside the sight line from the existing covered road.
  oval(m,-16.561,1.597,-41.241,3.614,1.868,.842,.318,ink,mat);
  solid(-16.561,1.591,-41.241,3.614,1.873,.841);
  sign(d,-16.561,2.553,-41.676,3.262,'月澜湾观景酒店','L A G U N A      /      32 m',PI);
  for(let j=0;j<4;j++)lamp(-23.849,-18.732+6.01*j);
  // Open west portico with a curved, blue fin roof above the beach seats.
  const x0=-28.668,z0=-14.424;
  walk(x0,z0,11.63,11.641);
  oval(m,x0,5.931,z0,11.963,.268,12.083,3.3,pearl,stone);
  oval(m,x0,6.204,z0,11.761,.177,11.952,3.226,ocean,metal);
  slab(x0,6.381,z0,10.912,11.221,.45);
  for(let k of sides){
   for(let j of sides){
    const x=x0+k*4.398,z=z0+4.497*j;
    m.disc(x,3.91,z,.174,4.055,blue,metal,10);solid(x,1.89,z,.362,4.077,.367);
    m.disc(x,5.729,z,.243,.152,warm,light,12);
    plant(d,x-k*.762,1.89,z-j*.709,.999);solid(x-k*.762,1.89,z-j*.709,.778,1.591,.764)
   }
   const x=x0+2.333*k;
   bench(d,x,1.89,z0-1.203,3.336,k===1?sky:linen);
   tea(d,x,1.89,z0+.601,.577);
   solid(x,1.89,z0-1.203,3.35,1.026,1.055);solid(x,1.89,z0+.601,1.139,.521,1.131);
   act(x,1.89,z0+2.152,'庭院 · 小坐',()=>sit('海风庭院',x,3.193,z0-1.203,PI-.289),2.08)
  }
  for(let j=-8;j<=8;j++){
   d.panel(x0+.596*j,5.817,z0,.124,.236,11.285-.061*j*j,teak,wood);
   if(j%2===0)d.panel(x0+.596*j,5.672,z0,.058,.058,10.867-.06*j*j,warm,light)
  }
  distance.panel(x0,6.03,z0,11.627,.559,11.662,pale,plain);
  function thicket(x,z,i,s=1){
   const y=groundY(x+X,z+Z);
   if(y<.376)return;
   frond(d,x,y-.136,z,s,12,i,i%5===0);
   if(i%4===0){
    m.primitive(bushG,x,y-.131,z,.68*s,.518*s,.835*s,i%3?0x6f8451:0x547a61,mat,[0,i,0]);
    solid(x,y-.249,z,.876*s,.561*s,.983*s)
   }
  }
  for(let j=0;j<108;j++){
   const x=-37+29*hash(j,822),z=-35+42*hash(91,j);
   if(x> -15&&z> -25||abs(x+12)<3.28||abs(z+22.4)<3.371||
     abs(x+21.46)<3.155||x< -22.85&&z> -21&&z< -7.234||x> -22&&abs(z-2.166)<3.118)continue;
   thicket(x,z,j,.736+.725*hash(16,j))
  }
  // Scattered limestone fragments follow the actual terrain contour, with
  // a shell path open between the sand seats and the tidal notch.
  const pebble=new T.IcosahedronGeometry(1,1),pos=pebble.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),d=1+.13*sin(7*x+2*z)+.082*cos(9*z+3*y);
   pos.setXYZ(i,x*d,y*(1+.166*cos(x*2+4*z)),z*d)
  }
  pebble.computeVertexNormals();
  for(let j=0;j<144;j++){
   const k=j%3,anchor=[[-15.73,9.09],[-19.41,21.864],[-22.641,12.712]][k],
    x=anchor[0]+(hash(j,9)-.5)*[2.525,5.517,6.619][k],z=anchor[1]+(hash(j,17)-.5)*[8.967,6.637,4.016][k];
   if(x> -15.396&&z<14.79||k===2&&x> -21.019||k===1&&abs(x+17.945)<.913)continue;
   const y=groundY(X+x,Z+z),s=.074+pow(hash(921,j),3)*1.007,ang=hash(j,76)*3.14,h=s*(.535+.314*hash(j,119));
   const b=s>.339?m:close;
   b.primitive(pebble,x,y-.193*h,z,s,h,s*.736,[0x858c90,0x9d9481,0x667984,0xbcb5a4,0x596573][j%5],R8.frameMat,[.11,ang,.08]);
   if(s>.262)solid(x,y-.66*h,z,1.511*s,1.348*h,1.082*s,ang,h*.7<.316?'slab':'lagunaRock')
  }
  pebble.dispose();
  // Driftwood bench held by two stone cradles, set on the last level patch.
  const x=-23.33,z=6.595,y=1.836;
  walk(x,z,4.375,2.486,y,.535);
  for(let k of sides)d.panel(x+k*1.362,y+.206,z,.281,.412,.803,pale,stone,.038);
  for(let j=0;j<5;j++)d.panel(x,y+.443,z-.389+j*.187,3.815,.104,.167,teak,wood,.034);
  for(let k of sides)d.panel(x+k*1.362,y+.679,z-.41,.089,.94,.102,ink,metal,.02,[-.104,0,0]);
  for(let j=0;j<3;j++)d.panel(x,y+.764+j*.156,z-.433-.018*j,3.851,.133,.084,walnut,wood,.031);
  solid(x,y,z,3.82,1.125,.907);
  act(x,y,z+1.018,'石滩 · 听潮',()=>sit('月澜石滩',x,y+1.284,z,PI-.552,-.239),1.796);
  d.end();close.end()
 }
 function pool(m,distance){
  // A real opening in the seaward deck. Interior steps and water shader
  // follow the same dimensions as matPool, including its reflection plane.
  const d=layer('月澜 · 亲水露台',3,2,19,121);
  const cx=3.81,cz=20.56,w=16.839,depth=6.651,bed=.827,top=2.235;
  const x0=cx-w/2,x1=cx+w/2,z0=cz-depth/2,z1=cz+depth/2;
  const water=new T.InstancedMesh(boxG,matPool,1);
  // matPool projects the instance axes in absolute coordinates.
  water.setMatrixAt(0,new T.Matrix4().makeScale(w,.04,depth).setPosition(X+cx,2.154,Z+cz));
  water.setColorAt(0,new T.Color(1,1,1));water.name='月澜 · 水镜泳池';water.receiveShadow=true;
  water.position.set(-X,0,-Z);body.add(water);
  recorded.pools.push([X+cx,Z+cz,w,depth,0]);
  function poolDeck(a,b,z,v){
   m.panel((a+b)*.5,1.569,(z+v)*.5,b-a,1.332,v-z,pearl,stone);
   m.panel((a+b)*.5,.859,(z+v)*.5,b-a,.181,v-z,ink,mat);
   slab((a+b)*.5,top,(z+v)*.5,b-a,v-z,1.463)
  }
  poolDeck(-10.108,17.762,14.699,z0);
  poolDeck(-10.108,17.762,z1,25.943);
  poolDeck(-10.108,x0,z0,z1);
  poolDeck(x1,17.762,z0,z1);
  m.panel(cx,bed-.203,cz,w,.406,depth,sky,mat);
  slab(cx,bed,cz,w,depth,.406);
  for(let j=0;j<3;j++){
   const h=2.174-.218-.298*j;
   m.panel(x0+.195+j*.39,(bed+h)*.5,cz,.39,h-bed,depth,ice,stone)
  }
  // Original pool surface profile plus shallow step nosings along the west side.
  game.surface((x,z)=>{
   const dx=x-X-x0,dz=z-Z-z0;
   if(dx<0||dx>w||dz<0||dz>depth)return null;
   return max(2.17-.91*clamp(min(dx,w-dx,dz,depth-dz),0,1),dx<1.17?1.956-.298*Math.floor(dx/.39):1.26)
  });
  for(let k of sides){
   const u=cx+k*w*.5;
   m.panel(u+k*.137,top+.014,cz,.272,.028,depth,blue,mat);
   m.panel(cx,top+.014,cz+k*(depth*.5+.138),w+.54,.028,.276,blue,mat)
  }
  rail(m,[-9.953,14.763],[-9.953,25.788],top);
  rail(m,[17.592,14.763],[17.592,25.788],top);
  rail(m,[-9.953,25.788],[17.592,25.788],top,1.081);
  m.panel(cx,.99,25.962,27.81,.091,.049,cool,light);
  distance.panel(cx,1.556,20.28,27.871,1.416,11.221,ice,plain);
  distance.panel(cx,2.276,cz,w,.056,depth,ocean,plain);
  for(let x of [-8.911,.83,9.131,16.541]){
   m.disc(x,-.383,24.391,.561,2.812,ink,mat,12);
   solid(x,-1.916,24.391,1.115,3.143,1.127)
  }
  for(let k of sides){
   const x=cx+k*11.189;
   for(let z of [17.184,24.387]){
    oval(m,x,top,z,2.872,.519,1.048,.512,pearl,stone,5);
    solid(x,top,z,2.816,.763,1.037);
    for(let j=-2;j<=2;j++)frond(d,x+.56*j,top+.489,z,j===0?1.449:.77,11,29+j,j===1)
   }
   // Twin chaise longues and a parasol with a taut scalloped valance.
   d.disc(x,top+1.454,cz,.056,2.906,copper,metal,10);
   solid(x,top,cz,.166,2.984,.165);
   for(let j=0;j<24;j++){
    function shade(i,r){
     const a=i*TAU/24;
     return [x+2.119*r*cos(a),top+3.546-r*(.641+.067*(i%2)),cz+2.119*r*sin(a)]
    }
    const a=shade(j,1),b=shade(j+1,1);
    d.face(shade(j,0),a,b,shade(j,0),j%4<2?ice:ocean,fabric);
    if(!(j%2))d.pole([x,top+3.514,cz],a,.022,teak,wood,5);
    d.face(a,b,[b[0],b[1]-.17,b[2]],[a[0],a[1]-.17,a[2]],j%4<2?pearl:blue,fabric)
   }
   solid(x,top+2.824,cz,3.76,.39,3.78,0,'slab');
   for(let j of sides){
    const u=x+j*1.029;
    for(let b of sides)d.panel(u,top+.179,cz+b*.855,.797,.271,.119,teak,wood);
    d.panel(u,top+.344,cz,.918,.136,2.356,teak,wood,.061);
    d.panel(u,top+.492,cz+.381,.913,.176,1.587,linen,fabric,.082);
    d.panel(u,top+.711,cz-.767,.913,.166,.906,ice,fabric,.082,[.529,0,0]);
    d.panel(u,top+.608,cz+.71,.925,.063,.37,ocean,fabric,.029);
    solid(u,top,cz,.925,.94,2.355);
    act(u,top,cz+1.681,'泳池 · 躺椅',()=>sit('水镜池畔',u,top+1.067,cz-.609,PI+k*.226,-.136),1.336)
   }
  }
  act(cx,top,15.887,'花园泳池 · 池畔小坐',()=>sit('月澜湾 · 花园泳池',cx,top+.942,16.97,PI,-.187),1.451);
  d.end()
 }

 function integrate(){
  const prev={...Resort9};
  Resort9.hotelRooms=prev.hotelRooms.concat(rooms);
  Resort9.roomHere=(...p)=>roomHere(...p)||prev.roomHere(...p);
  Resort9.allowedAt=(...p)=>allowedAt(...p)&&prev.allowedAt(...p);
  for(const [tag,fn] of Object.entries({visit,enterHotel,lift,bed:(_,n)=>rooms[+n-1]?.bed||null}))
   Resort9[tag]=(hotel,...args)=>hotel===id?fn(hotel,...args):prev[tag](hotel,...args);
  Trips.handlers.push(doors);
  Trips.point(id,name,front.x,front.y,front.z,front.yaw,front.pitch,'前台办理入住。穿过礼宾厅去花园泳池，东侧电梯通往望月台。',5);
  Trips.point('lagunaRoof','月澜湾望月台',X,roof,Z+5.929,PI-.338,-.252,'沿栏杆找一架望远镜，眺望海面。');
  Trips.point('lagunaPool','月澜湾花园泳池',X+1.732,2.235,Z+15.793,PI-.196,-.214,'从西侧台阶下水，两侧露台可以小坐。');
  Trips.point('lagunaTable','澜月食庭',X+5.786,2,Z+.676,1.254,-.139,'一层东侧，吧台点餐，临窗有双人座。')
 }
 const m=model(facade),far=model(low,false);
 buildTower(m,far);lobby(m,far);observatory(m,far);gardens(m,far);pool(m,far);
 m.end();far.end();integrate();
 detailCallbacks.push(({position:p},q)=>{
  const x=p.x-X,z=p.z-Z,dy=p.y-31.8,dist=x*x+z*z+dy*dy;
  const size=q===0?.719:q===1?.886:1;
  root.visible=dist<(1230*size)**2;
  if(!root.visible)return;
  body.visible=dist<(206*size)**2;low.visible=!body.visible;
  if(!body.visible)return;
  for(const {g,x,y,z,d} of ranges)g.visible=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2<(d*size)**2;
  for(const r of rooms){
   const dh=p.y-r.y;
   r.near.visible=dh>=-.21&&dh<4.26&&x*x+z*z<(36*size)**2;
   r.basic.visible=!r.near.visible
  }
 });
 return {root,rooms,hotelRooms:rooms,roomHere,allowedAt,enterHotel,visit,lift,levels,actions,front,landing,doors,origin:{x:X,z:Z}}
})();
