// 月澜湾观景酒店 · Laguna. Add after gateway10 and before physics.
// Local plan is in metres. South is the water. No modification of the terrain,
// district seed, saved profile or original covered path to the spa.
const Retreat10=(()=>{
 const {group,model,hash,lerp:L,plain,phong,luminous:light}=R8;
 const X=-59,Z=122.2,F=8,H=4.48,roof=F+12*H,id='laguna',name='月澜湾观景酒店';
 const root=group(name,R8.root,X,0,Z),body=group('月澜 · 海上楼阁',root),
       facade=group('月澜 · 海蓝立面',body),low=group('月澜 · 远帆',root);
 const ice=0xe9eff0,pearl=0xf2ecdf,pale=0xc8cdcb,blue=0x285369,ocean=0x36728a,
       ink=0x122f48,deep=0x182b38,sky=0x84bed8,silver=0xb5bfbe,copper=0xac9474,
       gold=0xc6b393,teak=0xbc9a78,walnut=0x735641,linen=0xf4ebdb,warm=0xffe1ad,cool=0xc5f5ff;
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
    float couchLG=length(max(vec2(0.),abs(pLG.xz-vec2(5.26,1.90))-vec2(1.89,.59)));
    float sideLG=length(max(vec2(0.),abs(pLG.xz-vec2(-5.23,.42))-vec2(2.64,.28)));
    float footLG=min(eLG,min(bedLG,min(couchLG,sideLG)));
    aoLG*=1.-.57*exp(-4.23*abs(hLG-.065)-3.51*footLG);
    float lineLG=min(abs(hLG-3.32),abs(hLG-.093)+.31);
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
   if(lobbyLG){
    lampLG+=.144+.124*patternLG+.427*exp(-abs(pLG.y-7.17)*1.4)+.411*downLG;
    float deskLG=length(max(vec2(0.),abs(pLG.xz-vec2(-8.25,-4.99))-vec2(2.99,.626)));
    float sofaLG=length(max(vec2(0.),abs(pLG.xz-vec2(-7.627,.5))-vec2(1.69,.538)));
    float barLG=length(max(vec2(0.),abs(pLG.xz-vec2(10.13,-1.682))-vec2(2.53,.591)));
    aoLG*=1.-.569*exp(-3.7*min(min(deskLG,barLG),sofaLG)-4.23*abs(pLG.y-2.));
   }
   if(pLG.y>8.&&pLG.z>6.31&&pLG.z<13.5&&abs(pLG.x)<11.){
    float edgeL=abs(pLG.z-6.36),baseL=length(max(vec2(0.),abs(vec2(abs(pLG.x),pLG.z)-vec2(4.48,7.91))-vec2(1.32,.493)));
    aoLG*=1.-.47*exp(-3.2*min(baseL,edgeL)-4.8*abs(hLG-.03));
    lampLG+=.251*exp(-1.5*edgeL-2.1*abs(hLG-3.124));
   }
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
 // One exterior pane material per envelope. Handrails, stemware and
 // the bath screens keep their own low-reflection glass. All axes are world metres.
 function windowFinish(tag,volume){
  const base=phong(tag,0xffffff,96,0xb2cbd1,{transparent:true,opacity:.151,depthWrite:false,vertexColors:true});
  base.forceSinglePass=true;
  if(typeof Veranda10!=='undefined')return Veranda10.glass(base,volume);
  // Local fallback for builds without the island's environment pass.
  // The normals of all the pressure plates point out of the room.
  base.userData.islandLight=true;
  base.customProgramCacheKey=()=>'laguna/exterior-v2';
  base.onBeforeCompile=s=>{
   s.uniforms.lgN=nightMix;
   s.fragmentShader='uniform float lgN;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 i=normalize(vViewPosition);
    vec3 skyRay=inverseTransformDirection(reflect(-i,normal),viewMatrix);
    float grazing=pow(1.-clamp(abs(dot(i,normal)),0.,1.),3.);
    float farField=smoothstep(2.5,22.,length(vViewPosition));
    vec3 sea=mix(vec3(.016,.082,.127),vec3(.238,.448,.594),smoothstep(-.24,.048,skyRay.y));
    sea=mix(sea,vec3(.069,.202,.361),smoothstep(.05,.62,skyRay.y));
    sea=mix(sea,vec3(.011,.028,.071)+vec3(.106,.058,.024)*exp(-12.*abs(skyRay.y)),lgN);
    outgoingLight=sea+reflectedLight.directSpecular*.48;
    diffuseColor.a=gl_FrontFacing?min(.9,.49+.31*farField+.15*grazing-.43*lgN):.068+.113*grazing;
    #include <opaque_fragment>`)
  };
  return base
 }
 const roomPane=windowFinish('月澜 · 套房外窗',{x:X,z:Z+.35,rx:10.1,rz:5.96,angle:0,low:F,high:roof}),
       hotelPane=windowFinish('月澜 · 大堂外窗',{x:X+.45,z:Z-.627,rx:14.26,rz:11.14,angle:0,low:2,high:F});
 // Longitudinal beam, including sloping roof purlins.
 const unitBeam=new T.BoxGeometry();
 function beam(m,a,b,w,h,c,s=metal){
  const v=new V(...b).sub(new V(...a)),len=v.length();
  if(len>.001)m.primitive(unitBeam,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,len,h,c,s,new T.Quaternion().setFromUnitVectors(Y,v.normalize()))
 }
 // Frames and stone returns are built around the opening. No glass is drawn
 // behind the end walls or over a door. The base channel drains to the outside.
 function casement(m,a,b,y,h,room,parts){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz);
  if(dz*((a[0]+b[0])*.5)-dx*((a[1]+b[1])*.5)<0){casement(m,b,a,y,h,room,parts);return}
  const Xn=dz/length,Zn=-dx/length;
  const pos=(u,v=0)=>[a[0]+dx*u+Xn*v,a[1]+dz*u+Zn*v];
  const capY=room?3.195:4.236,sill=room?.137:.384,gap=room?.43:.51;
  const header=h-capY;
  const run=(offset,height,D,H,c,s)=>strip(m,pos(0,offset),pos(1,offset),y+height,D,H,c,s);
  run(.073,h-header/2,gap,header,pearl,stone);
  run(.065,sill*.5,gap,sill,room?pale:pearl,stone);
  run(.045,sill+.025,gap+.042,.052,silver,metal);
  run(.014,capY-.079,.225,.163,deep,metal);
  run(-.023,sill+.098,.169,.123,ink,metal);
  ribbon(m,a,b,y+sill+.137,y+capY-.148,0x8faebe,room?roomPane:hotelPane);
  for(let i=0;i<=parts;i++){
   const u=i/parts;
   strip(m,pos(u-.041/length),pos(u+.041/length),y+(sill+capY)*.5,.192,capY-sill,ink,metal);
   if(i===0||i===parts){
    strip(m,pos(u-.089/length,.066),pos(u+.089/length,.066),y+h*.5,gap,h,pale,stone)
   }else{
    strip(m,pos(u-.031/length,.106),pos(u+.031/length,.106),y+(sill+capY)*.5,.043,capY-sill,copper,metal)
   }
  }
  line(pos(0,.056),pos(1,.056),gap,y,h,'wall')
 }
 function wall(m,p,q,y,h,d,c=pearl,s=stone){
  strip(m,p,q,y+h*.5,d,h,c,s);
  line(p,q,d,y,h,'wall')
 }
 function foyerBay(m,a,b,pierA,pierB,opaque=false){
  const length=hypot(b[0]-a[0],b[1]-a[1]),p=u=>[L(a[0],b[0],u/length),L(a[1],b[1],u/length)],h=5.465;
  if(opaque||length-pierA-pierB<1.82){wall(m,a,b,2,h,.466);return}
  if(pierA>.02)wall(m,a,p(pierA),2,h,.486);
  if(pierB>.02)wall(m,p(length-pierB),b,2,h,.486);
  casement(m,p(pierA),p(length-pierB),2,h,false,Math.ceil((length-pierA-pierB)/2.326))
 }
 function loggia(m,k,y,r){
  const u=7.887-.116*r.tier,edge=9.95;
  casement(m,[k*1.234,6.247],[k*u,6.247],y,3.947,true,3);
  // Deep jambs, not glass returns, protect the bed and the dressing area.
  wall(m,[k*u,6.306],[k*edge,6.306],y,3.945,.484);
  const x=k*(u+.238);
  m.panel(x,y+1.963,6.935,.441,3.926,1.141,pearl,stone);
  solid(x,y,6.935,.443,3.93,1.141);
  m.panel(x,y+1.976,7.516,.464,3.915,.064,teak,wood);
  m.panel(5.17*k,y+3.507,6.711,7.918,.641,.471,pearl,stone);
  m.panel(k*4.893,y+3.129,6.722,7.301,.108,.435,teak,wood);
  m.panel(k*1.228,y+1.565,6.318,.159,3.139,.421,deep,metal);
  m.panel(k*1.253,y+1.398,6.539,.052,.517,.096,copper,metal);
  const end=profile(r.n);
  // The beam stops at the actual deck above, including on setback levels.
  const x0=k*(edge-.32),x1=k*(end.width-1.062),z=5.542;
  m.panel(.5*(x0+x1),y+3.722,z,abs(x1-x0),.466,.389,0xb2aaa0,stone);
  const gx=k*(end.width-1.11);
  m.panel(gx,y+1.906,z,.468,3.813,.451,pearl,stone);
  solid(gx,y,z,.468,3.813,.451);
  m.panel(gx,y+3.49,z,.526,.096,.517,copper,metal);
  m.panel(gx,y+.179,z,.529,.358,.518,pale,stone)
 }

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
 function rail(m,p,q,y,h=1.17){
  const n=Math.ceil(hypot(p[0]-q[0],p[1]-q[1])/1.82);
  ribbon(m,p,q,y+.103,y+h-.033,sky,glass);
  strip(m,p,q,y+.051,.124,.099,pale,metal);
  strip(m,p,q,y+h-.081,.081,.036,silver,metal);
  strip(m,p,q,y+h-.027,.111,.069,teak,wood);
  for(let j=0;j<n;j++){
   const u=L(p[0],q[0],j/n),v=L(p[1],q[1],j/n);
   m.panel(u,y+h*.5,v,.052,h,.052,silver,metal);
   m.panel(u,y+.101,v,.121,.063,.121,0x839197,metal)
  }
  line(p,q,.123,y,h)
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
   ['临窗小坐','欣赏南岸风光',()=>sit(r.label,5.26,r.y+1.28,1.927,PI+.16)],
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
   r.shade.top=r.y+(sw.y>.9&&!threshold?3.257:.001);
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
 // Continuous edge casting. Every profile break is an actual return;
 // the dark, recessed horizontal joint stays visible in coastal sunlight.
 function edgeProfile(m,q,y,n,inn){
  const broad=n%4===0;
  const step=(p,u,h)=>{
   const x=p[0],z=p[1],d=hypot(x,z);
   return [x+x*u/d,y+h,z+z*u/d]
  };
  const course=[
   [0,-.536],[.041,-.504,pale,stone],[.041,-.43,pearl,stone],
   [-.074,-.43,deep,metal],[-.074,-.323,ink,mat],
   [broad?.164:.068,-.323,deep,metal],[broad?.164:.068,-.044,pearl,stone],
   [.061,.006,ice,stone],[-.038,.006,pale,metal]
  ];
  edges(q,(p,b,j)=>{
   for(let i=1;i<course.length;i++){
    const [v,h,c,s]=course[i],t=course[i-1];
    m.face(step(p,t[0],t[1]),step(b,t[0],t[1]),step(b,v,h),step(p,v,h),c,s)
   }
   if(j<=1||j===q.length-1)return;
   const a=inn[j],d=inn[j+1],g=broad?.397:.294;
   // Solid kerb, aluminium boot, recessed base gasket and rounded wood cap.
   m.face(step(p,-.036,.005),step(b,-.036,.005),step(b,-.036,g-.064),step(p,-.036,g-.064),pearl,stone);
   m.face(step(p,-.036,g-.064),step(b,-.036,g-.064),pt(d,y+g),pt(a,y+g),silver,metal);
   const A=step(a,-.112,0),B=step(d,-.112,0);
   m.face(A,B,up3(B,g),up3(A,g),pale,stone);
   m.face(up3(A,g),up3(B,g),pt(d,y+g),pt(a,y+g),pale,metal);
   ribbon(m,a,d,y+g,y+1.149,sky,glass);
   strip(m,a,d,y+1.178,.104,.082,broad?teak:silver,broad?wood:metal);
   const len=hypot(d[0]-a[0],d[1]-a[1]),count=Math.ceil(len/2.213);
   for(let k=0;k<count;k++){
    const u=L(a[0],d[0],k/count),v=L(a[1],d[1],k/count);
    m.panel(u,y+.5*(g+1.181),v,.043,1.181-g,.05,silver,metal);
    if(broad)m.panel(u,y+g+.047,v,.093,.094,.092,ink,metal)
   }
   if(broad)m.face(step(p,-.041,-.405),step(b,-.041,-.405),step(b,-.041,-.372),step(p,-.041,-.372),0xf4d5a4,light);
   line(a,d,.184,y,1.221);
   line(a,d,.381,y-.536,.536,'slab');
   if(j%5===0)Skyline9.lamp(X+a[0],y-.344,Z+a[1],.264,.63,.76)
  })
 }
 function up3(p,h){return [p[0],p[1]+h,p[2]]}
 // Curved, irrigated planting pockets. The inner wall follows the same
 // superellipse as the parapet, with longer planting on each setback.
 function garland(m,r,k,foliage){
  const i=r.n-1,y=r.y,seed=19*i+(k===1?7:0),long=i%4===0;
  const count=long?6:4,start=.245+.081*hash(seed,8),arc=long?.647:.463;
  const point=(t,d=0)=>{
   const a=start+arc*t;
   return [k*(r.width-d)*pow(cos(a),.798),3.1+(r.front-3.1-d)*pow(sin(a),.798)]
  };
  for(let j=0;j<count;j++){
   const a=j/count,b=(j+1)/count,A=point(a,-.168),B=point(b,-.168),C=point(b,.752),D=point(a,.752);
   ribbon(m,A,B,y-.167,y+.516,pearl,stone);
   ribbon(m,A,B,y+.516,y+.564,0xbdb3a5,metal);
   ribbon(m,D,C,y,y+.564,pale,stone);
   m.face(pt(A,y+.556),pt(B,y+.556),pt(C,y+.556),pt(D,y+.556),0x4c5241,mat);
   m.face(pt(A,y-.167),pt(B,y-.167),pt(C,y-.167),pt(D,y-.167),0x847867,stone);
   line(D,C,.123,y,.795);
   if(j===0||j===count-1){
    const u=j===0?A:B,v=j===0?D:C;
    ribbon(m,u,v,y-.166,y+.563,pearl,stone);line(u,v,.129,y,.598)
   }
   for(let q=0;q<3;q++){
    const s=j*3+q,rnd=hash(s,seed),t=(j+(q+.31)/3)/count;
    const [x,z]=point(t,.224+.107*sin(s)),h=.281+.509*rnd;
    m.primitive(stoneG,x,y+.623,z,.491,h*.74,.473,s%2?0x517258:0x6a885d,mat,[.27,2.4*s,.314]);
    if(q===1)frond(foliage,x,y+.623,z,h+.377,8,s+seed,false);
    // Undulating foliage hanging over the curved planting lip.
    const edge=point(t,-.266),drop=.229+(long?.661:.42)*hash(seed+43,s);
    const R=(p,dx=0)=>[edge[0]+k*(.048+.082*sin(p*PI)+dx*.61),y+.777-p*drop,
      edge[1]+.118-.736*dx+.046*sin(p*4.1+seed)];
    for(let j=0;j<3;j++){
     const u=j/3,v=u+1/3,d=.193*(1-.676*v),w=.193*(1-.676*u);
     m.face(R(u,-w),R(v,-d),R(v,d),R(u,w),j===2?0x65855d:0x497359,mat)
    }
    if(q!==1)for(let j=0;j<5;j++){
     const u=(j+.297)*.174,a=R(u),sg=j%2?1:-1,h=.135-.064*u;
     const p=[a[0]+k*.049,a[1],a[2]+.072];
     const P=(n,d)=>[p[0]+k*h*(n*.366+sg*d*.791),p[1]-.68*n*h,p[2]+h*(sg*n*.964-.527*d)];
     foliage.face(a,P(.472,.646),P(1.326,0),P(.697,-.53),j%3?0x6d925b:0x477354,mat)
    }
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

 // Arching leaves with tapered stalks, a centre rib and a folded tip.
 function frond(m,x,y,z,s,count=16,seed=0,broad=false){
  const greens=[0x294e44,0x3e7260,0x728e60,0x52774a,0x78976e];
  for(let i=0;i<count;i++){
   const a=i*2.399+seed*.78,k=hash(i,seed),h=s*(.427+k*.737),reach=s*(.238+hash(seed,i+53)*.572),
      c=greens[(i+seed)%5],side=new T.Color(c).multiplyScalar(.673),d=s*(broad?.124:.087);
   const leaves=broad?8:4;
   function p(u,v){
    const r=reach*u*(.49+.51*u),span=sin(.048+(PI-.087)*u)**.74;
    const w=d*v*(.059+span*(broad?u*1.591:1)),twist=a+.214*sin(u*3.351+seed);
    return [x+r*sin(a)+w*cos(twist),y+h*sin(u*(2.34-.622*k))-.204*abs(w)+.163*v*w*cos(u*6.831+a),z+r*cos(a)-w*sin(twist)]
   }
   for(let j=0;j<leaves;j++){
    const u=j/leaves,b=(j+1)/leaves;
    m.face(p(u,0),p(b,0),p(b,1),p(u,1),c,mat);
    m.face(p(u,-1),p(b,-1),p(b,0),p(u,0),side,mat)
   }
  }
 }
 function plant(m,x,y,z,s=1){
  turned(m,x,y,z,[[.282,.012],[.311,.049],[.329,.083],[.388,.541],[.388,.657],[.356,.68],[.329,.68],[.324,.611]],0xd8d3c8,stone,24,s,s);
  m.disc(x,y+.031,z,.29*s,.063,0x726f60,stone,20);
  m.disc(x,y+.613,z,.324*s,.026,walnut,mat,14);
  frond(m,x,y+.58,z,s,15,abs(Math.floor(x*37)),true)
 }
 function pendant(m,l,x,y,z,h,r=.32){
  m.pole([x,y,z],[x,y+h,z],.017,copper,metal,6);
  turned(m,x,y,z,[[.086,.121],[r*.94,.054],[r,-.066],[r-.034,-.13],[.062,-.149]],copper,metal,14);
  l.bulb(x,y-.145,z,r*.689,.173,r*.689,warm,light)
 }
 // A lightly gathered slipcover. Ring sections go around the long axis,
 // with the seam, indentation and lower rear tuck on the same surface.
 function cushion(m,x,y,z,w,h,d,c,a,roll,tilt,seed){
  const U=16,Vn=10,P=[],idx=[];
  const sp=t=>Math.sign(t)*pow(abs(t),.56);
  for(let j=0;j<=Vn;j++){
   const t=-PI*.5+PI*j/Vn,ct=sp(cos(t)),u=sp(sin(t));
   for(let i=0;i<U;i++){
    const k=i*TAU/U,v=sp(sin(k))*ct,s=sp(cos(k))*ct;
    const fold=.016*cos(20*u+seed+v)*pow(abs(v),5)+.018*sin(16*v+seed)*u**6;
    const seam=.048*pow(1-v*v,4)*pow(abs(u),7);
    P.push(.5*u*(1+v**4*.041),.5*v*(1+.053*u**4)+.016*u,.5*s*(1+fold*3)-seam+fold);
    if(j){
     const l=(j-1)*U+i,b=(j-1)*U+(i+1)%U;
     idx.push(l,b,b+U,l,b+U,l+U)
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(idx);g.computeVertexNormals();
  m.primitive(g,x,y,z,w,h,d,c,fabric,[tilt,a,roll]);g.dispose()
 }
 function bench(m,x,y,z,w,c,a=0){
  const p=(u,v,h)=>[x+u*cos(a)+v*sin(a),y+h,z+v*cos(a)-u*sin(a)];
  const seed=x*3.47-z*.71;
  function pad(u,v,h,b,l,d,col,s,r=0,tilt=0){
   m.panel(...p(u,v,h),b,l,d,col,s,r,[tilt,a,0])
  }
  pad(0,0,.132,w-.29,.161,.749,deep,wood);
  pad(0,0,.221,w,.132,1.01,teak,wood,.063);
  for(const k of sides){
   const u=k*(w*.25-.046);
   pad(u,.054,.381,w*.5-.104,.23,.941,c,fabric,.111);
   pad(u,-.382,.672,w*.5-.076,.693,.272,c,fabric,.129,-.156);
   pad(k*(w*.5-.071),-.025,.484,.151,.494,.979,c,fabric,.07);
   const r=.534+.044*cos(seed+k*1.7);
   cushion(m,...p(k*(w*.5-.491+.059*cos(seed)),-.098+.042*sin(seed*k),.705),
      r*1.116,r,.204,k===1?linen:0x92b7bb,a+.146*k+.098*sin(seed),.112*k+.056*cos(seed),-.316,seed+k)
  }
  m.pole(p(-w*.5+.051,.51,.219),p(w*.5-.051,.51,.219),.012,0xa88e6f,metal,6)
 }
 function tea(m,x,y,z,r=.598){
  turned(m,x,y,z,[[r*.76,.015],[r*.75,.062],[r*.61,.096],[r*.52,.401],[r*.77,.423]],teak,wood,16);
  m.disc(x,y+.448,z,r,.06,pearl,stone,26);m.disc(x,y+.417,z,r+.003,.018,copper,metal,26);
  for(let k of sides){
   const u=x+k*.207+.027*cos(x*3.8),v=z+.088*k+.046*sin(x*2.61);
   m.disc(u,y+.489,v,.124,.021,ink,mat,16);
   turned(m,u,y+.491,v,[[.05,0],[.087,.056],[.084,.106],[.074,.106]],pearl,mat,14);
   m.disc(u,y+.585,v,.073,.006,walnut,mat,14)
  }
 }
 function rug(m,x,y,z,w,d,c){
  // Recessed binding over a single 7 mm textile surface.
  const h=y+(y<1?.014:.005);
  oval(m,x,h,z,w,.007,d,.214,c,fabric,6);
  const t=.135;
  for(let k of sides){
   m.panel(x,h+.008,z+k*(d*.5-t),w-.24,.002,.019,0xb6c0b8,fabric);
   for(let j=0;j<31;j++){
    const u=w*(j/33-.452),len=.035+.029*hash(41,j);
    const a=x+u,b=z+k*(d*.5-.003),v=h+.007;
    m.face([a-.009,v,b],[a+.009,v,b],[a+.007,v-.003,b+k*len],[a-.008,v-.003,b+k*len],0xb8c4b9,fabric)
   }
  }
 }
 // A service void above a floating centre plane. The strips sit behind
 // a 92 mm return; the lit reveal is seen from the room, not the emitter.
 function cove(m,l,x,z,w,d,bottom,col){
  const half=w/2,r=d/2;
  m.panel(x,bottom+.071,z,w,.142,d,col,mat);
  for(let k of sides){
   for(let a=0;a<2;a++){
    const bar=(inset,h,D,H,c,s,b=m)=>{
     const span=a?d:w;
     b.panel(x+(a?k*(half-inset):0),bottom+h,z+(a?0:k*(r-inset)),a?D:span-.07,H,a?span-.074:D,c,s)
    };
    bar(.027,-.082,.054,.172,pearl,mat);
    bar(.095,-.141,.189,.054,pearl,mat);
    bar(.157,-.102,.057,.046,pale,mat);
    bar(.083,-.092,.031,.037,warm,light,l);
    bar(.121,-.012,.133,.022,0xffebc7,light,l)
   }
  }
 }
 function interiorFit(m,l){
  const plaster=0xebe8df;
  m.panel(0,3.732,.323,19.307,.413,11.335,plaster,mat);
  // Beam over the foyer, pocket for the curtain track, two glazing rebates.
  m.panel(0,3.426,-2.608,19.262,.226,5.298,plaster,mat);
  m.panel(0,3.378,5.623,19.267,.328,.318,plaster,mat);
  for(const z of [5.831,6.001])m.panel(0,3.288,z,19.118,.083,.047,silver,metal);
  m.panel(0,3.219,5.688,19.273,.143,.114,pearl,stone);
  for(let k of sides){
   const x=k*5.01;
   cove(m,l,x,2.814,8.664,4.806,3.389,plaster);
   for(let j=0;j<4;j++){
    const u=k*(2.116+j*1.926);
    m.disc(u,3.382,4.641,.085,.021,ink,metal,12);
    l.disc(u,3.369,4.641,.061,.013,0xffe9c5,light,12)
   }
   for(let [z,d] of [[2.814,5.566],[-2.63,5.247]]){
    m.panel(k*9.408,.111,z,.073,.158,d,0xc4b19a,wood);
    m.panel(k*9.395,.196,z,.067,.016,d,walnut,wood)
   }
   m.panel(k*5.346,.097,-5.264,8.437,.128,.069,0xc8b39b,wood);
   m.panel(k*5.426,.125,6.025,8.305,.203,.131,pale,stone);
   m.panel(k*5.426,.236,6.027,8.309,.038,.157,silver,metal);
   m.panel(k*5.468,.072,-.027,5.341,.11,.083,walnut,wood)
  }
  // Separate luggage and tea niches put the large entry area to use.
  m.panel(2.287,1.646,-3.008,.601,3.253,2.779,teak,wood,.043);
  m.panel(1.921,1.698,-3.017,.162,1.579,2.477,deep,wood);
  m.panel(1.762,.914,-3.01,.776,.108,2.77,pearl,stone,.041);
  m.panel(1.747,.455,-3.01,.713,.83,2.65,walnut,wood);
  for(let j of [-1,0,1]){
   m.panel(1.381,.466,-3.01+.866*j,.047,.748,.84,teak,wood);
   m.panel(1.352,.676,-3.01+.866*j,.034,.035,.306,copper,metal)
  }
  m.panel(1.786,2.418,-3.018,.375,.123,2.46,teak,wood);
  l.panel(1.762,2.348,-3.018,.054,.026,2.338,warm,light);
  for(let j of [0,1]){
   const z=-3.816+j*.261;
   turned(m,1.59,.973,z,[[.079,0],[.101,.047],[.094,.131],[.081,.132],[.071,.059]],ice,mat,14);
   m.disc(1.59,1.003,z,.132,.012,pale,stone,16)
  }
  m.panel(1.67,1.169,-2.501,.329,.406,.384,ink,metal,.06);
  m.panel(1.512,1.109,-2.496,.023,.197,.257,deep,mat);
  m.panel(1.414,.991,-2.488,.217,.052,.282,silver,metal,.02);
  m.panel(1.446,1.217,-2.5,.114,.057,.066,copper,metal);
  m.panel(-8.753,.364,-2.948,.819,.641,2.109,walnut,wood,.028);
  for(let j=-4;j<=4;j++)m.panel(-8.753,.702,-2.948+.231*j,.852,.044,.185,teak,wood);
  // Low reading chair with a sculpted backrest and side plinth.
  const cx=-7.632,cz=3.877,a=.925;
  const p=(u,h,v)=>[cx+u*cos(a)+v*sin(a),h,cz-u*sin(a)+v*cos(a)];
  m.disc(cx,.161,cz,.393,.271,walnut,wood,20);
  cushion(m,cx,.414,cz,1.286,.323,1.18,0xe8ded0,a,-.021,.028,3);
  for(let i=0;i<18;i++){
   const arc=(j,h,r)=>p(r*sin((j-9)*.17453),h,-r*cos((j-9)*.17453));
   const top=j=>1.074-.401*((j-9)/9)**2;
   for(let r of [.603,.473])m.face(arc(i,.329,r),arc(i+1,.329,r),arc(i+1,top(i+1),r),arc(i,top(i),r),0x6a898f,fabric);
   m.face(arc(i,top(i),.603),arc(i+1,top(i+1),.603),arc(i+1,top(i+1),.473),arc(i,top(i),.473),linen,fabric)
  }
  m.disc(-7.053,.324,3.121,.224,.562,0x9b7956,wood,18);
  m.disc(-7.053,.634,3.121,.301,.061,pearl,stone,22)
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
  interiorFit(m,l);
  for(let k of sides){
   m.panel(k*9.519,1.924,2.946,.166,3.846,5.662,teak,wood);
   m.panel(k*9.429,1.62,2.78,.043,1.787,3.24,deep,mat);
   m.panel(k*9.395,1.62,2.78,.035,1.682,3.12,0x274254,metal);
   m.panel(k*9.057,.496,2.78,.624,.404,3.88,teak,wood,.04);
   plant(m,k*8.915,0,4.99,.88)
  }
  for(let i=0;i<5;i++){
   const z=-4.48+2.001*i;
   l.disc(0,z<0?3.304:3.51,z,.102,.031,warm,light,12)
  }
  for(let j=0;j<3;j++)pendant(m,l,-.71+.207*j,2.651+.181*j,-2.414+.247*j,.666-.181*j,.142);
  m.panel(0,.012,.41,18.8,.021,11.332,0xd5ba9b,wood);
  m.panel(0,.026,-2.609,4.976,.009,5.102,pearl,stone);
  rug(m,-5.23,.01,2.073,5.676,4.032,0x91aabb);
  l.end();return m.end()
 }
 function lounge(style){
  const g=new T.Group(),m=model(g,false),l=model(group('壁洗灯',g),false);
  const c=[0x6d99a3,0xc6ab8e,0x4a739c][style];
  rug(m,5.23,.01,2.762,5.66,4.101,style===1?0x869aa6:0xb5beb9);
  bench(m,5.26,.037,1.903,style===0?3.89:3.637,c);
  tea(m,5.26,.046,3.394,.594);
  if(style===0){
   // Low reading corner with an arc floor lamp.
   m.disc(7.811,.086,1.377,.314,.077,copper,metal);
   m.pipe([[7.811,.099,1.377],[7.811,1.832,1.377],[7.58,2.019,1.377],[7.08,2.047,1.377]],.023,copper,metal);
   pendant(m,l,7.08,1.854,1.377,.194);
   for(let i=0;i<3;i++)Haven.book(m,4.411,.053+.072*i,3.549,.362,.577,[ink,sky,teak][i],i*.17,.069)
  }else if(style===1){
   bench(m,7.477,.047,3.018,2.535,pearl,-PI/2);
   for(let i=0;i<5;i++)pendant(m,l,3.753+i*.785,2.421+.159*sin(i*1.3),2.392,.971-.159*sin(i*1.3),.216)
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
    const h=2.383+i*.247;
    l.hoop(5.233,h,2.646,.788+i*.122,.033,warm,light,'y',28);
    m.hoop(5.233,h+.05,2.646,.788+i*.122,.032,gold,metal,'y',28)
   }
   for(let j=0;j<3;j++){
    const a=j*2.094;
    m.pole([5.233+.787*cos(a),2.386,2.646+.787*sin(a)],[5.233+1.212*cos(a),3.391,2.646+1.212*sin(a)],.012,gold,metal,6)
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
  m.panel(0,3.244,-1.584,5.326,.08,.147,walnut,wood);
  l.panel(0,3.188,-1.568,4.927,.016,.046,lamp,light);
  function coin(x,y,z,r,col,surface=metal,N=32){
   const g=new T.CylinderGeometry(r,r,.014,N).rotateX(PI/2);
   m.primitive(g,x,y,z,1,1,1,col,surface);g.dispose()
  }
  if(style===0){
   // Hammered moon and five overlapping headlands in the marquetry panel.
   coin(.532,2.616,-1.63,.423,gold);
   m.hoop(.532,2.616,-1.635,.48,.009,gold,metal,'z',40);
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
     return [s*(.76+r*cos(a)),2.231+.849*sin(a)-.242*cos(a),-1.528]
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
   const top=t=>2.384+.404*sin(t*6.09-.669)+.151*cos(t*12.868);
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
    return [1.564*r*sin(a),1.286+1.766*r*cos(a),z]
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
    m.panel(X,2.883,-1.552,.148,.463,.136,gold,metal);
    m.panel(X,3.077,-1.248,.044,.071,.614,bronze,metal);
    for(let k of [-1,0,1]){
     const a=X+k*.158*s,h=1.389+(1+k)*.282,v=Z-.069*k;
     m.panel(a,3.084,v,.34,.03,.055,gold,metal);
     const top=h+.211,bottom=h-.211;
     m.disc(a,(3.081+top)*.5,v,.008,3.081-top,bronze,metal,6);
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
  m.panel(cx,4.694,-3.965,7.856,5.388,.318,0x627980,mat);
  m.panel(cx,4.612,-4.206,7.836,5.198,.167,0xd9d1c3,stone);
  m.panel(cx,4.48,-4.304,5.366,2.413,.079,teak,wood);
  picture(m,cx,4.48,-4.366,5.154,2.226,2,-1);
  m.panel(cx,5.869,-4.391,5.446,.093,.429,teak,wood);
  m.panel(cx,5.807,-4.527,5.164,.026,.031,warm,light);
  solid(cx,2,-4.108,7.856,5.388,.608);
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
  return {width:17.487-tier*2.043-.159*u,front:14.531-1.819*tier-u*.119}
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
   if(y===roof&&(j<=1||j===q.length-1))rail(m,inn[j],inn[(j+1)%q.length],y)
  });
  if(compact)return;
  edgeProfile(m,q,y,n,inn);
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
   // The narrower floor above bears over a stepped return beam. At
   // transfer levels close the exposed top, including the north diagonal.
   const nextWidth=profile(n+1).width;

   for(let k of sides){
    const u=k*(width-.59);
    m.panel(u,y+1.972,-2.1,.638,3.945,6.657,tier===1?pale:pearl,stone);
    solid(u,y,-2.1,.651,3.962,6.65);
    for(let j=0;j<7;j++){
     const v=-4.917+j*1.158;
     m.panel(u+k*.396,y+1.97,v,.414,3.952,.127,j<4?teak:blue,j<4?wood:metal,0,[0,k*.326,0])
    }
    const a=[k*10.724,-12.331],b=[k*width,-5.5];
    const drop=width-nextWidth;
    if(drop>.6){
     const h=y+3.823,u=k*(width-.458*drop);
     m.panel(u,h, -2.227,drop+.451,.283,7.425,pale,stone);
     solid(u,y+3.681,-2.227,drop+.453,.286,7.429,0,'slab');
     strip(m,a,b,h,drop*.714,.284,pearl,stone);
     line(a,b,drop*.714,y+3.681,.286,'slab')
    }
    wall(m,a,b,y,3.945,.456,tier===1?0xcccec7:pearl,stone);
    for(let j=0;j<4;j++){
     const w=L(a[0],b[0],.26+.082*j),z=L(a[1],b[1],.26+.082*j);
     m.panel(w+k*.16,y+1.982,z-.171,.12,3.957,.393,j===0?silver:teak,wood,0,[0,k*.416,0])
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
   m.panel(k*(1.063+w/2),y+1.977,-5.5,w,3.954,.388,k<0?0xc9b9a2:pearl,k<0?wood:stone);
   solid(k*(1.063+w/2),y,-5.5,w,3.962,.388);
   m.panel(k*1.125,y+1.588,-5.493,.126,3.178,.49,gold,metal);
   m.panel(k*1.227,y+1.58,-5.702,.042,3.129,.079,warm,light);
   m.panel(k*9.851,y+1.972,.462,.416,3.946,11.736,pearl,stone);
   solid(k*9.851,y,.462,.416,3.946,11.751);
   loggia(m,k,y,r);
   const u=k*(W-2.182);
   oval(m,u,y,2.951,1.344,.605,3.821,.666,pearl,stone,4);
   solid(u,y,2.951,1.345,.837,3.819);
   for(let j=0;j<4;j++)frond(m,u,y+.578,1.694+.759*j,j===1?1.227:.698,7,r.n*3+j,false);
   // A short bank of fixed sun blades, captured between two rails.
   const count=4,step=.298,first=8.762;
   for(let h of [.226,3.387])m.panel(k*(first+step*1.5),y+h,6.813,1.245,.123,.259,deep,metal);
   for(let j=0;j<count;j++){
    const x=k*(first+j*step);
    m.panel(x,y+1.807,6.813,.108,3.134,.282,teak,wood,0,[0,k*.548,0])
   }
   solid(k*(first+step*1.5),y,6.813,1.214,3.449,.34)
  }
  // Flush soffit over the centre portal and recessed double leaf track.
  m.panel(0,y+3.528,6.394,2.496,.832,.651,pearl,stone);
  m.panel(0,y+3.067,6.394,2.487,.092,.436,deep,metal);
  solid(0,y+3.021,6.394,2.498,.921,.657);
  m.panel(0,y+3.52,-5.5,2.181,.872,.342,0xbda78e,wood);
  solid(0,y+3.109,-5.5,2.15,.882,.366);
  r.lock=solid(0,y,-5.5,2.177,3.134,.16,0,'lagunaKey');
  r.shade=solid(0,y,5.899,2.605,3.86,.153,0,'lagunaShade');r.shade.top=y+.001;
  m.panel(0,y+1.972,-12.181,21.61,3.945,.409,pearl,stone);
  solid(0,y,-12.181,21.63,3.946,.412);
  for(let k of sides){
   m.panel(k*3.04,y+1.973,-12.404,3.134,3.945,.166,r.tier===1?0xb6b5af:pale,stone);
   m.panel(k*3.04,y+.311,-12.543,3.191,.529,.265,blue,metal);
   m.panel(k*3.04,y+3.741,-12.51,3.26,.416,.311,ink,mat)
  }
  picture(d,-4.582,y+2.012,-11.933,5.222,2.126,r.n%3);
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
   [5.26,1.903,r.tier?3.637:3.89,1,1.083],[5.26,3.394,1.17,.535,1.157],
   [-4.48,7.909,2.751,1.062,1.039],[4.48,7.909,2.751,1.062,1.039]
  ])solid(u,y,v,w,h,d);
  for(let k of sides){
   solid(6.322*k,y,7.933,.71,.54,.709);
   solid(-5.23+k*1.94,y,.83,.864,.72,.828);
   solid(9.091*k,y,2.78,.663,.691,3.854);
   solid(8.915*k,y,4.99,.746,1.51,.734)
  }
  // Keep head clearance and the entry lighting pocket in the same collision grid.
  solid(0,y+3.298,-2.631,19.212,.638,5.309);
  solid(0,y+3.377,2.798,19.212,.559,5.568);
  solid(0,y+3.122,5.901,19.202,.814,.796);
  solid(1.963,y,-3.005,1.143,3.247,2.749);
  solid(-8.753,y,-2.948,.819,.725,2.109);
  solid(-7.632,y,3.877,1.182,1.071,1.124,.925);
  solid(-7.053,y,3.121,.581,.669,.582);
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
  const garden=layer('月澜 · 弧面种植槽',0,34,8,96);
  const beds=[0,1,2,3].map(j=>{
   const g=new T.Group(),l=model(group('床头灯',g),false),b=model(g,false);
   sleeping(b,l,j,[0x477990,0x31577f,0x7ba4af,0x196275][j]);l.end();return b.end()
  });
  const deckChairs=model(new T.Group(),false);
  for(let k of sides)bench(deckChairs,k*4.48,.002,7.909,2.747,k===1?blue:pearl);
  for(let k of sides){
   const u=k*6.322;
   turned(deckChairs,u,0,7.933,[[.313,.02],[.342,.078],[.278,.406],[.358,.439]],0xa5927e,stone,16);
   deckChairs.disc(u,.463,7.933,.371,.058,teak,wood,20);
   deckChairs.disc(u,.558,7.933,.082,.14,ice,mat,12);
   deckChairs.disc(u,.629,7.933,.068,.005,walnut,mat,12)
  }
  const patio=deckChairs.end(),doorModel=model(new T.Group(),false);
  doorModel.panel(0,1.543,0,2.153,3.087,.12,0x6f5948,wood);
  for(let k of sides){
   doorModel.panel(k*.813,1.527,0,.032,3.001,.146,gold,metal);
   doorModel.panel(.694,1.29,k*.113,.059,.616,.084,gold,metal,.026)
  }
  const slide=doorModel.end(),drape=new T.Group();
  for(let k of sides){
   const c=Haven.drape(drape,k*7.986,.025,5.886,8.018,3.213,0,-k);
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
    const w=2.61+1.937*hash(i,17+k);
    sil.panel(k*(9.588-w*.5),1.637,5.88,w,3.24,.124,i%3===0?0xc6b195:0xa8b6bb,mat);
    for(let j=0;j<6;j++)sil.panel(k*(9.54-w+.244*j),1.637,5.956,.089,3.22,.112,0x948f86,mat);
    sil.panel(k*5.273,1.923,-.191,5.446,3.878,.242,k<0?teak:blue,mat);
    sil.panel(k*5.273,.524,k<0?1.647:1.903,3.341,1.048,1.426,k<0?ice:sky,mat);
    sil.panel(k*4.48,.304,7.909,2.676,.391,.967,k<0?ice:blue,mat);
    sil.panel(k*4.48,.641,7.524,2.676,.564,.241,k<0?ice:blue,mat);
    for(let j of sides)sil.panel(k*4.48+j*1.232,.384,7.909,.162,.569,.961,teak,mat)
   }
   for(let k of sides){
    const u=k*(5.96+1.647*hash(i,k));
    sil.panel(u,2.421,5.267,.36,.184,.36,i%4?warm:gold,light);
    sil.panel(u,2.843,5.267,.024,.842,.024,ink,mat);
    sil.panel(k*5.369,3.187,5.416,8.366,.026,.106,i%4?warm:gold,light);
    if(i%4===0||i%4===3||k===(i%2?1:-1))garland(m,r,k,garden)
   }
   sil.end();r.basic=basic;
   r.glow=basic.children.find(o=>o.material===light);
   const detail=layer('月澜 · 门牌 '+code,0,y+1.84,-8,25);
   r.hall=detail.parent;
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
  garden.end();
  // Recessed metal spine with oak screens on the approach side.
  for(let k of sides){
   m.panel(7.762*k,(F+roof)*.5,-12.757,4.568,roof-F+1.956,1.146,0x627579,metal);
   for(let j=0;j<6;j++){
    const u=k*(5.784+.752*j);
    m.panel(u,(F+roof)*.5,-13.49,.174,roof-F+2.053,.465,j===0||j===5?pearl:teak,j===0||j===5?stone:wood);
   }
   for(let t=0;t<3;t++){
    const y=F+t*4*H;
    m.panel(k*7.762,y-.31,-13.117,4.874,.577,1.324,pearl,stone);
    m.panel(k*7.762,y-.648,-13.259,4.738,.103,1.028,ink,metal)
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
   if(j===0)m.face(p(j,0),p(j+1,1),p(j+1,0),p(j,0),c,s);
   else m.face(p(j,0),p(j,1),p(j+1,1),p(j+1,0),c,s)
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
  oval(m,-8.25,2.203,-4.992,6.112,.763,1.324,.521,0xc6bda9,stone,8);
  oval(m,-8.25,2.946,-4.992,6.133,.059,1.328,.514,copper,metal,8);
  m.panel(-8.25,2.136,-5.64,5.071,.032,.026,warm,light);
  for(let k of sides){
   const x=-8.25+k*1.477;
   d.panel(x,3.301,-5.048,.085,.302,.126,copper,metal,.031);
   d.panel(x,3.501,-5.048,.674,.383,.073,deep,metal,.028,[-.169,0,0]);
   d.panel(x,3.501,-5.103,.61,.311,.012,0x556e77,metal,0,[-.169,0,0]);
   d.panel(x,3.349,-5.121,.037,.007,.009,warm,light);
   d.panel(x,3.167,-4.674,.637,.022,.207,deep,mat,.009);
   plant(d,-8.25+3.772*k,2,-4.76,1.367);
   solid(-8.25+3.772*k,2,-4.76,1.11,1.859,1.133)
  }
  turned(d,-8.25,3.155,-5.341,[[.196,.01],[.195,.052],[.124,.069],[.079,.167],[.012,.203]],gold,metal);
  d.disc(-8.25,3.381,-5.341,.036,.061,gold,metal,14);
  m.panel(-8.26,4.673,-2.85,8.997,5.343,.31,blue,mat);
  for(let k of sides){
   m.panel(-8.26+3.841*k,4.681,-3.043,1.267,5.335,.241,teak,wood);
   m.panel(-8.26+3.286*k,4.733,-3.174,.063,4.379,.037,warm,light)
  }
  solid(-8.26,2,-2.961,8.997,5.359,.472);
  picture(m,-8.26,4.571,-2.62,5.618,2.393);
  m.panel(-8.26,4.983,-3.169,6.44,3.912,.132,0x234552,mat);
  moon(m,-8.26,5.944,-3.287,.797,warm,light);
  sign(m,-8.26,4.508,-3.281,4.315,name,'L A G U N A     /     R E C E P T I O N',PI);
  for(let k of sides)for(let j=0;j<2;j++){
   const h=4.696+j*.518;
   pendant(m,d,-8.26+k*(2.5+.294*j),h,-4.298-.196*j,7.44-h,.214)
  }
  act(-8.25,2,-6.86,'月澜湾 · 办理入住',()=>Life9.service(id),2.747)
 }
 function arrival(m,d){
  const x=-8.66;
  // Paired capitals and compound transfer beam above the clear drive.
  for(let k of sides){
   const u=x+4.065*k;
   turned(m,u,2,-15.003,[[.459,0],[.459,.29],[.359,.393],[.321,.564],[.321,3.496],[.468,3.732],[.511,3.89]],pearl,stone,22);
   m.disc(u,5.834,-15.003,.536,.166,silver,metal,18);
   solid(u,2,-15.003,.762,3.914,.762);
   for(let j of sides)beam(m,[u,5.108,-15.003],[u+.689*k,6.036,-15.003+j*1.937],.228,.273,teak,wood);
   m.panel(u,5.988,-12.83,.431,.45,8.034,teak,wood);
   solid(u,5.728,-12.83,.445,.486,8.03);
   for(let j=0;j<6;j++){
    const a=x+k*(.323+j*.643);
    m.panel(a,6.087,-13.133,.132,.255,8.781,teak,wood);
    if(j===4)d.panel(a+.11*k,6.073,-13.133,.044,.037,8.48,warm,light)
   }
  }
  for(let z of [-16.761,-11.622]){
   m.panel(x,5.949,z,11.051,.493,.36,0xd7d2c8,stone);
   solid(x,5.686,z,11.027,.528,.349)
  }
  // Planting islands are staggered, leaving the main diagonal approach
  // and the cross path to the original covered gallery open.
  for(const [u,z,w,len] of [[-3.068,-18.83,3.576,6.916],[-15.895,-17.51,3.18,5.163],[-6.402,-27.295,4.592,2.843]]){
   const y=1.516;
   oval(m,u,y,z,w,.988,len,min(w,len)*.445,0xd6d2c8,stone,8);
   oval(m,u,2.508,z,w-.279,.035,len-.268,min(w,len)*.415,0x51483d,mat,8);
   solid(u,y,z,w-.331,1.11,len-.387);
   for(let j=0;j<14;j++){
    const a=j*2.399,dist=sqrt((j+.5)/14),X=u+cos(a)*w*.386*dist,Z=z+sin(a)*len*.387*dist;
    const h=.349+.391*hash(j,123);
    m.primitive(bushG,X,2.56,Z,.54,h,.57,j%2?0x4e7152:0x688261,mat,[0,a,.133]);
    frond(d,X,2.573,Z,.572+h*(j%4===0?1.771:.444),11,j+7)
   }
  }
  for(let i=0;i<7;i++){
   const z=-19.238-.723*i;
   d.panel(-8.929,1.923,z,5.868,.023,.676,i%3?0xc8c4b9:0xd6d4c8,stone);
   d.panel(-8.929,1.926,z+.354,5.79,.02,.032,0x84776c,stone)
  }
  for(let j=0;j<9;j++)d.panel(x,2.014,-15.613+j*.617,6.961,.03,.596,0xb79271,wood)
 }

 // Plate-bearing beams follow the true curved faces, rather than projecting
 // out beyond the taper. Conceal the lobby lighting in the underside.
 function podiumFrame(m,d){
  const piers=[[-13.74,-9.992],[-3.436,-11.519],[10.3,-10.16],[13.862,-5.382],[13.862,8.812],
     [3.849,9.859],[-3.849,9.859],[-10.764,8.792],[-13.74,4.63]];
  edges(piers,(a,b)=>{
   strip(m,a,b,7.202,.431,.524,pearl,stone);
   strip(m,a,b,6.957,.492,.071,pale,metal);
   line(a,b,.46,6.921,.543,'wall')
  });
  for(let k of sides){
   const x=k*3.827;
   m.panel(x,7.184,.023,.399,.558,19.716,pearl,stone);
   solid(x,6.902,.023,.4,.562,19.719);
   d.panel(x-k*.193,6.977,.084,.072,.153,19.351,0x9f917f,wood);
   d.panel(x-k*.236,7.036,.084,.039,.032,19.133,warm,light);
   const u=7.618*k;
   for(let z of [-6.39,1.451,6.07]){
    const v=z===-6.39?2.144:1.477;
    for(let j of sides){
     const l=z+j*v;
     m.panel(u,7.281,l,6.918,.366,.237,0xdad3c7,stone);
     d.panel(u,7.103,l+.134,.061,.035,.044,warm,light);
     for(let h of sides){
      const a=u+h*1.846;
      d.disc(a,7.083,l,.146,.035,ink,metal,12);
      d.disc(a,7.056,l,.092,.023,warm,light,12)
     }
    }
   }
  }
  // Between the main columns and the pool, stepped fascia masks the
  // ventilation slot while the broad south passage stays open.
  for(let s of sides){
   const a=[s*3.85,9.862],b=[s*9.54,10.442];
   strip(m,a,b,6.697,.714,.481,pale,stone);
   strip(m,a,b,6.393,.602,.146,teak,wood);
   line(a,b,.72,6.318,.758,'wall')
  }
  for(let j=-5;j<=5;j++){
   const h=7.306-.054*cos(.517*j);
   d.panel(j*.646,h,-.522,.213,2*(7.462-h),19.529,0xbfa587,wood)
  }
 }
 function portico(m,d,x,z){
  for(let k of sides){
   const u=x+4.398*k,v=z+4.497*k;
   m.panel(u,5.708,z,.299,.446,9.937,0xb7aa98,stone);
   m.panel(x,5.696,v,10.215,.465,.304,teak,wood);
   solid(u,5.477,z,.3,.467,9.937);solid(x,5.46,v,10.224,.483,.304);
   for(let j of sides){
    const p=z+4.497*j;
    m.disc(u,2.081,p,.311,.382,pale,stone,16);
    m.disc(u,5.396,p,.248,.178,silver,metal,16);
    m.disc(u,5.498,p,.27,.094,warm,light,14);
    for(let dir of [[-k*1.023,0],[0,-j*1.028]]){
     beam(m,[u,4.617,p],[u+dir[0],5.635,p+dir[1]],.157,.19,0xae8b67,wood)
    }
   }
  }
  // Backrest to the sheltered end, an open edge towards the shore.
  for(let k of sides){
   const u=x+k*2.927;
   oval(m,u,1.89,z-4.843,2.357,.558,.923,.458,pearl,stone);
   solid(u,1.89,z-4.843,2.319,.691,.917);
   for(let j=-1;j<=1;j++)frond(d,u+j*.681,2.419,z-4.843,.78+.461*hash(42,j),9,j+5);
   wall(m,[x+k*4.397,z-4.454],[x+k*4.397,z-1.895],1.89,3.619,.334,pearl,stone)
  }
 }
 // The timber deck is recessed around a continuous pale anti-slip coping.
 // The drain is behind that coping. The west stair and south seat access are free.
 function poolFinish(m,d,x0,x1,z0,z1,y){
  const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,h=z1-z0;
  for(let k of sides){
   const end=cx+k*(w*.5+.208),z=cz+k*(h*.5+.204);
   m.panel(end,y+.015,cz,.421,.033,h+.841,ivoryPool,stone);
   m.panel(cx,y+.014,z,w,.031,.414,ivoryPool,stone);
   m.panel(cx,y-.048,z-k*.208,w,.152,.058,ocean,mat);
   m.panel(cx,y+.01,z+k*.284,w+.933,.022,.106,0x5e6866,metal);
   m.panel(end+.289*k,y+.01,cz,.094,.022,h+.926,0x656c69,metal);
   for(let j of [-1,0,1]){
    d.panel(cx,y+.023,z+k*.284+.029*j,w+.933,.009,.011,0xbdc0b9,metal);
    d.panel(end+.289*k+.026*j,y+.023,cz,.011,.009,h+.926,0xbdc0b9,metal)
   }
   // Deck boards are terminated individually at the coping, not over the water.
   const b=cx+11.407*k;
   for(let j=0;j<36;j++)d.panel(b,y+.012,cz+(j-17.5)*.298,4.998,.022,.29,
      [0xbb9674,0xb89371,0xc19d7b,0xc39f7b][(j+4)%4],wood);
   for(let n=0;n<19;n++){
    const u=x0+(n+.5)*w/19;
    d.panel(u,y+.033,z,.009,.005,.407,0xb8afa1,stone)
   }
  }
  for(let j=0;j<3;j++){
   const h=2.174-.218-.298*j;
   m.panel(x0+.327+j*.39,h+.006,cz,.055,.014,z1-z0-.119,0x246880,mat)
  }
  // Stainless return ladders anchored to cast sockets on the east apron.
  for(let j of sides){
   const p=cz+j*.349;
   d.pipe([[x1+.861,y,p],[x1+.861,y+.54,p],[x1+.782,y+.684,p],[x1+.422,y+.693,p],
    [x1-.192,y+.437,p],[x1-.217,y+.243,p],[x1-.217,1.137,p]],.037,silver,metal,8,24);
   d.disc(x1+.86,y+.056,p,.112,.099,silver,metal,16);
   solid(x1+.342,1.173,p,1.151,1.828,.099);
  }
  for(let k=0;k<3;k++){
   const y=1.327+k*.281;
   d.panel(x1-.208,y,cz,.126,.069,.691,ice,metal);
   d.panel(x1-.208,y+.041,cz,.091,.022,.671,ink,mat)
  }
  solid(x1-.217,1.197,cz,.138,.789,.693);
  for(let k of sides){
   const u=cx+k*11.188;
   for(let j of sides){
    const x=u+j*1.029;
    // Flat-woven towels, adjustable backrest supports and bolster covers.
    for(let t of sides){
     const a=x+t*.369;
     beam(d,[a,y+.332,cz-.572],[a,y+.774,cz-.987],.047,.046,0xab8d70,wood);
     d.pole([a-.023,y+.499,cz-.398],[a+.026,y+.499,cz-.398],.058,silver,metal,9);
     d.panel(a,y+.28,cz,.053,.086,2.233,0x9d775b,wood)
    }
    cushion(d,x+.014*j,y+.968,cz-.927,.721,.175,.331,k===j?linen:pale,.028*j,.014,.49,j+k*2);
    for(let t of sides){
     const p=(a,b)=>[x+t*(.449+.023*sin(a*PI)),y+.635-.329*a,cz+.742+.155*b+.022*cos(4*a)];
     for(let q=0;q<6;q++){
      const a=q/6,b=(q+1)/6;
      d.face(p(a,-1),p(b,-1),p(b,1),p(a,1),ocean,fabric)
     }
    }
   }
  }
  // A continuous edge girder carries the seaward coping into the piers.
  m.panel(cx,.721,24.396,27.281,.542,.614,0x778487,stone);
  solid(cx,.447,24.396,27.268,.546,.61)
 }
 const ivoryPool=0xf2ebdc;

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
  // Solid returns brace each corner while the lobby keeps its three ways through.
  for(const [a,b,l,r,s] of [
    [[-13.72,-10],[-12.44,-11.145],0,0,true],[[-6.13,-11.759],[2.351,-11.759],1.06,2.387],
    [[6.637,-11.768],[10.493,-11.768],0,0,true],[[10.493,-11.768],[14.649,-5.669],1.87,1.39],
    [[14.649,-5.669],[14.649,7.826],3.532,.767],[[14.649,7.826],[10.347,10.506],1.279,1.141],
    [[10.347,10.506],[3.853,10.506],.792,.665],[[-3.853,10.506],[-10.347,10.506],.668,1.424],
    [[-10.347,10.506],[-13.756,6.624],1.273,1.131],[[-13.756,6.624],[-13.756,4.58],0,0,true],
    [[-13.756,-.135],[-13.756,-10],2.862,1.691]])foyerBay(m,a,b,l,r,s);
  for(let [a,b] of [[[-12.44,-11.145],[-6.13,-11.759]],[[-3.853,10.506],[3.853,10.506]],[[-13.756,4.58],[-13.756,-.135]]]){
   wall(m,a,b,6.182,1.257,.535);
   strip(m,a,b,6.122,.569,.111,teak,wood)
  }
  // Low, curving blue crest above the northern hotel entrance.
  oval(m,-8.66,6.214,-13.058,13.535,.455,9.672,2.421,pearl,stone,9);
  oval(m,-8.66,6.678,-13.058,13.262,.226,9.428,2.351,0x647881,metal,9);
  solid(-8.66,6.214,-13.058,13.351,.694,9.482,0,'slab');
  arrival(m,d);
  m.panel(-8.66,5.761,-17.817,7.187,1.62,.233,ink,mat);
  sign(decor,-8.66,5.777,-17.951,5.886,name,'L A G U N A     /     C R E S C E N T     B A Y',PI);
  podiumFrame(m,d);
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
  const canopyContact=Skins10.create(X,0,Z,.485);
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
     canopyContact(p(i,0),p(i+1,0),p(i+1,1),p(i,1));
     beam(m,p(i,0,-.536),p(i,1,-.536),.139,.159,teak,wood);
     for(let t of [.18,.743])beam(m,p(i,t,-.671),p(i+1,t,-.671),.265,.279,0x596465,metal)
    }
   }
   for(let i of [1,15,30,42,51,64]){
    const [x,h,z]=p(i*N/72,.743,-.231);
    m.pole([x,y,z],[x,h-.426,z],.211,small?ocean:0x4b6973,small?plain:metal,16);
    if(!small){
     m.disc(x,y+.144,z,.302,.287,pale,stone,16);
     m.disc(x,h-.551,z,.301,.213,silver,metal,16);
     solid(x,y,z,.481,h-y-.337,.481);
     for(let k of sides)beam(m,[x,y+1.897,z],p(i+2*k,.743,-.699),.141,.149,silver,metal)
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
  oval(m,x0,6.204,z0,11.761,.177,11.952,3.226,0x909c9d,metal);
  slab(x0,6.381,z0,10.912,11.221,.45);
  for(let k of sides){
   for(let j of sides){
    const x=x0+k*4.398,z=z0+4.497*j;
    m.disc(x,3.91,z,.21,4.055,0x69777b,metal,16);solid(x,1.89,z,.448,4.077,.448);
    m.disc(x,5.729,z,.243,.152,teak,wood,16);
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
  portico(m,d,x0,z0);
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
 // Twelve stitched canvas gores. The top hem, rib tips and the contact
 // surface use the very same tensioned cloth coordinates.
 function parasol(m,d,x,y,z){
  const count=72,radials=[.048,.21,.46,.733,.91,1],cloth=Skins10.create(X,0,Z,.064);
  const apex=y+3.438;
  const point=(i,t,h=0)=>{
   const a=TAU*i/count,fold=sin(PI*(i%6)/6),gap=fold*fold;
   const r=2.128*t*(1-.023*gap*t);
   return [x+r*cos(a),apex-.743*t+.267*t*(1-t)-.091*gap*t*t+h,z+r*sin(a)]
  };

  m.disc(x,y+1.694,z,.062,3.388,0x997956,wood,16);
  solid(x,y,z,.148,3.458,.148);
  turned(m,x,y,z,[[.337,0],[.354,.048],[.354,.117],[.178,.16],[.085,.242]],pale,stone,24);
  solid(x,y,z,.586,.16,.586,0,'slab');
  d.disc(x,y+2.419,z,.098,.201,silver,metal,18);
  d.disc(x,y+3.312,z,.131,.094,ink,metal,16);
  m.disc(x,apex-.019,z,.126,.078,teak,wood,22);
  d.disc(x,apex+.052,z,.057,.076,copper,metal,18);
  for(let j=0;j<count;j++){
   const c=[0xf5edd9,0xf1e8d4,0xece5d4,0xeee7d6,0xf2ead7,0xf8efdd][j%6];
   for(let t=1;t<radials.length;t++){
    const u=radials[t-1],v=radials[t],A=point(j,u),B=point(j+1,u),C=point(j+1,v),D=point(j,v);
    m.face(A,B,C,D,c,fabric);cloth(A,B,C,D);
    if(j%6===0)beam(d,point(j,u,-.025),point(j,v,-.025),.034,.042,teak,wood)
   }
   const A=point(j,1),B=point(j+1,1),C=point(j+1,1,-.086),D=point(j,1,-.086);
   m.face(A,B,C,D,linen,fabric);
   d.face(C,D,up3(D,-.013),up3(C,-.013),blue,fabric);
   if(j%6===0){
    const q=point(j,.46,-.023);
    d.pole([x,y+2.461,z],q,.018,silver,metal,6);
    d.disc(q[0],q[1],q[2],.034,.056,metalTone,metal,8)
   }
  }
 }
 const metalTone=0xa7a9a3;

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
  poolFinish(m,d,x0,x1,z0,z1,top);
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
   parasol(m,d,x,top,cz);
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
 m.end();far.end();unitBeam.dispose();integrate();
 detailCallbacks.push(({position:p},q)=>{
  const x=p.x-X,z=p.z-Z,dy=p.y-31.8,dist=x*x+z*z+dy*dy;
  const size=q===0?.719:q===1?.886:1;
  root.visible=dist<(1230*size)**2;
  if(!root.visible)return;
  body.visible=dist<(206*size)**2;low.visible=!body.visible;
  if(!body.visible)return;
  // Interior floors are opaque. Clip only the non-shadow-casting detail
  // groups screened by the floor above or below the current camera.
  const enclosed=abs(x)<9.37&&z<5.86&&z> -11.7;
  const inSuites=enclosed&&p.y>F&&p.y<roof;
  const inside=enclosed&&p.y>1.92&&p.y<roof;
  for(const a of ranges){
   const {g,d}=a;
   const hidden=(inSuites&&a.y<=4.2&&a.x>=X-1&&a.z<Z+5)||
      (inside&&a.y>=roof)||(enclosed&&p.y>=roof&&a.y<6&&a.z<Z+6&&a.x>=X-1);
   g.visible=!hidden&&(p.x-a.x)**2+(p.y-a.y)**2+(p.z-a.z)**2<(d*size)**2
  }
  for(const r of rooms){
   const dh=p.y-r.y;
   r.near.visible=dh>=-.21&&dh<H-.21&&x*x+z*z<(36*size)**2;
   r.basic.visible=!r.near.visible&&!inside;
   r.hall.visible=r.hall.visible&&dh>-.34&&dh<H+.12;
   r.glow.visible=r.lighting.visible&&!r.closed
  }
 });
 return {root,rooms,hotelRooms:rooms,roomHere,allowedAt,enterHotel,visit,lift,levels,actions,front,landing,doors,origin:{x:X,z:Z}}
})();
