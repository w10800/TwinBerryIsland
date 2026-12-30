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
   Object.assign(s.uniforms,{lgN:nightMix,lgS:switches,lgSeats:seatAxes,lgPools45:lampSeats45});
   const q='varying vec3 lgPoint;\n';
   s.vertexShader=q+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n lgPoint=(modelMatrix*vec4(transformed,1.)).xyz-vec3(-59.,0.,122.2);');
   s.fragmentShader=q+'uniform float lgN;uniform vec2 lgS[12];uniform vec4 lgSeats[24];uniform vec3 lgPools45[12];\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
   #include <lights_fragment_end>
   vec3 pLG=lgPoint;
   vec3 normLG=inverseTransformDirection(normal,viewMatrix);
   float hLG=mod(pLG.y-7.97,4.48);
   bool roomLG=pLG.y>7.97&&pLG.y<61.73&&abs(pLG.x)<9.86&&pLG.z> -5.48&&pLG.z<6.28;
   bool lobbyLG=pLG.y<7.98&&pLG.x> -15.2&&pLG.x<18.51&&abs(pLG.z)<10.7;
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
    float couchLG=7.;
    int pairLG=2*int(clamp(floor((pLG.y-7.97)/4.48),0.,11.));
    for(int jLG=0;jLG<2;jLG++){
     vec4 seatLG=lgSeats[pairLG+jLG];
     float widthLG=length(seatLG.zw);
     vec2 dirLG=seatLG.zw/widthLG,offsetLG=pLG.xz-seatLG.xy;
     vec2 planLG=vec2(dot(offsetLG,dirLG),dot(offsetLG,vec2(-dirLG.y,dirLG.x)));
     couchLG=min(couchLG,length(max(vec2(0.),abs(planLG)-vec2(widthLG-.094,.382))));
    }
    vec3 pool45=lgPools45[pairLG/2];
    vec2 table45=pLG.xz-pool45.xy;
    float beam45=exp(-dot(table45,table45)*.736)*pool45.z;
    float cove45=exp(-1.734*abs(pLG.z+.103)-1.852*abs(pLG.x-3.716)-1.241*abs(hLG-2.367));
    lampLG+=beam45*(.152+.653*max(0.,normLG.y)+.278*downLG)+.948*cove45;
    float toe45=1.-smoothstep(.206,.589,length(table45));
    aoLG*=1.-.378*toe45*exp(-9.47*abs(hLG-.071));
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
 function sit(title,x,eyeY,z,yaw,pitch=-.1,fov=64,suite=null,teaDeck=false){
  const s={kind:'rest9',title,pad:true,exit:{...P},buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(title)]]};
  let reverse=false,lookingDown=false,readingCard=false;
  if(teaDeck){
   const centre=()=>{s.pan=s.tilt=0;optics.reset()};
   s.buttons.splice(1,0,['KeyQ',()=>lookingDown&&!readingCard?'回望海面':'近看茶席',()=>{
      lookingDown=readingCard||!lookingDown;readingCard=false;centre()
   }],['KeyR',()=>readingCard?'放下小笺':'读小笺',()=>{
      readingCard=!readingCard;centre()
   }]);
  }
  if(suite)s.buttons.splice(1,0,['KeyQ',()=>reverse?'换回窗边':'换到对席',()=>{
   if(!stays(suite)){Trips.leave(true);return}
   reverse=!reverse;s.pan=s.tilt=0;optics.reset()
  }]);
  s.tick=(dt,j)=>{
   s.pan+=dt*j.h;s.tilt=clamp(s.tilt+dt*j.v,-1.07,1.04);
   const text=teaDeck?(x<0?'西座':'东座')+' · '+(readingCard?'等月来信':lookingDown?'星盘茶席':'看海'):title;
   Trips.status(text,teaDeck?(touchMode?'拖动环顾，轻点下方按钮换取景':'Q 换取景 · R 读笺 · 空格留影 · E 起身'):
     suite?'Q 换座 · 拖动环顾 · 空格拍照 · E 起身':'拖动环顾 · 空格拍照 · E 起身')
  };
  s.lens=t=>{
   if(teaDeck){
      // A narrow portrait crop of the sea-facing view loses the opposite
      // cup. Frame the two handles and the note from the same seated eye.
      const aspect=innerWidth/innerHeight,portrait=aspect<1;
      const wide=R8.smooth(1.02,1.72,aspect);
      const seaAngle=PI+(yaw-PI)*(.027+.973*wide);
      const angle=lookingDown||readingCard?PI:seaAngle;
      const dip=readingCard?-.531:lookingDown?-.451:L(-.326,pitch,wide);
      const fit=(v,minV)=>max(minV,min(89,2*Math.atan(v/aspect)*180/PI))-(portrait?11:0);
      const lens=readingCard?fit(.126,9.7):lookingDown?fit(.324,31.6):fov;
      Trips.camera(X+x,eyeY+.004*sin(t*1.9),Z+z,angle+s.pan,dip+s.tilt,lens);
      return
   }
   const a=reverse&&suite.salon.opposite;
   if(a)Trips.camera(X+a.x,eyeY+.004*sin(t*1.9),Z+a.z,a.yaw+s.pan,a.pitch+s.tilt,62);
   else Trips.camera(X+x,eyeY+.004*sin(1.9*t),Z+z,yaw+s.pan,pitch+s.tilt,fov)
  };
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
   ['临窗小坐','欣赏南岸风光，或换座看'+r.salon.title,()=>sit(r.label+' · '+r.salon.title,r.salon.x,r.y+1.28,r.salon.z,r.salon.yaw,-.231,64,r)],
   ['返回前台','入住与退房',visit]
  ])
 }
 let moving=false;
 function doors(t,dt){
  if(!moving&&(abs(P.x-X)>23||abs(P.z-Z)>21||P.y<F-.51))return;
  let eject=roomHere();moving=false;
  const slide=1-Math.exp(-12*dt),fade=1-Math.exp(-5.7*dt);
  for(const r of rooms){
   if(slideBath45(r,dt))moving=true;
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
   // Narrow the inward face of the lip on the upper setbacks so a guest
   // can continue round the corner to the writing desk on either side.
   if(r.tier===2&&d>0)d*=.406;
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

 // Both recesses face into the room. The bath wall and the east collector's
 // cabinet belong to the same collection. The west bay faces the reading chair.
 function sideBay(m,l,r,k,tint,timber){
  const i=(r.n-1+(k<0?5:0))%12,[base,oak,accent,tile,trim]=series[i];
  const p=(u,h,d=.147)=>[k*(9.34-d),h,2.78+k*u];
  const fill=(u,h,d,w,H,D,c,s=mat,g=m)=>g.panel(...p(u,h,d),D,H,w,c,s);
  const shade=[mat,fabric,mat,wood][i%4];
  const dark=[0,2,4,6,8,9,11].includes(i);
  const back=dark?accent:base;
  fill(0,1.638,-.016,3.095,1.691,.028,back,shade);
  // Broad reveals, wood liner, fine inlaid hardware and a shadow below the toe.
  fill(0,2.975,-.073,5.24,.926,.038,i%3?base:oak,i%3?fabric:wood);
  fill(0,2.62,-.019,3.632,.297,.095,dark?base:accent,mat);
  fill(0,2.453,.141,3.171,.083,.322,oak,wood);
  fill(0,2.401,.218,2.957,.018,.045,warm,light,l);
  fill(0,.727,.246,3.91,.051,.622,i%2?base:oak,i%2?mat:wood);
  fill(0,.372,.559,3.81,.028,.018,warm,light,l);
  for(let s of sides){
   fill(s*1.554,1.612,.103,.071,1.732,.253,oak,wood);
   fill(s*1.591,1.61,.207,.019,1.791,.059,trim,metal);
   fill(s*2,1.746,-.016,.722,3.339,.112,i%4===1?tile:base,i%2?fabric:mat);
   if(i%3!==2)for(let j=0;j<4;j++)fill((1.757+.158*j)*s,1.781,.052,.031,3.171,.058,oak,wood)
  }
  for(let j=0;j<4;j++){
   const u=-1.413+j*.942;
   fill(u,.532,.607,.919,.304,.043,i%3?oak:tile,i%3?wood:mat);
   fill(u,.611,.639,.261,.017,.019,trim,metal)
  }
  function shelf(u,h,w){
   fill(u,h,.151,w,.047,.327,oak,wood);
   fill(u,h-.033,.242,w-.056,.017,.031,warm,light,l)
  }
  function books(u,h,count){
   for(let j=0;j<count;j++){
    const a=.209+.142*hash(j+14,i),b=u+j*.072;
    fill(b,h+a/2,.148,.068,a,.219,[linen,tile,0xb55e44,ink,timber,0x969784][(i+j)%6],fabric);
    fill(b,h+a*.73,.261,.058,.016,.009,trim,metal)
   }
  }
  function vase(u,h,size,c,shape=0){
   const [x,,z]=p(u,0,.161);
   const prof=shape?[[.098,0],[.112,.184],[.079,.216],[.073,.393],[.052,.393],[.046,.358]]:
    [[.088,0],[.148,.041],[.159,.164],[.052,.237],[.044,.333],[.032,.318]];
   turned(m,x,h,z,prof.map(([w,v])=>[w*size,v*size]),c,mat,11)
  }
  function curve(points,w,col,s=metal){
   for(let t=1;t<points.length;t++)beam(m,points[t-1],points[t],w,w,col,s)
  }
  function fan(u,h,R,a,tone){
   const ray=(j,v)=>p(u+v*R*sin(a+j*.105),h+v*R*cos(a+j*.105),.165+.038*(j%2));
   for(let j=-11;j<11;j++){
    m.face(ray(j,.1),ray(j+1,.1),ray(j+1,1),ray(j,1),j%2?tone:trim,j%2?fabric:metal);
    if(j%3===0)beam(m,ray(j,0),ray(j,1),.013,.013,trim)
   }
  }
  if(i===0||i===8){
   // Asymmetric tea shelves with celadon, lidded urns and tea bowls.
   const d=i===0?.311:-.431;
   fill(d,1.581,.142,.056,1.619,.328,oak,wood);
   shelf((d-1.53)*.5,1.326,1.53+d);shelf((d+1.53)*.5,1.858,1.53-d);
   if(i===0){
    pot(m,...p(-.652,1.353,.142),linen);
    for(let j=0;j<3;j++){
     const [x,y,z]=p(.56+j*.357,1.883);
     turned(m,x,y,z,[[.057,0],[.072,.04],[.111,.111],[.089,.111],[.02,.022]],j===1?tile:base,mat,10)
    }
    vase(.901,.759,1.86,0xe7d2ac,1);vase(1.288,.759,.971,tile)
   }else{
    fan(.52,.906,.851,.094,0xb89064);
    vase(-.981,1.352,1.5,base);vase(-1.31,1.352,.975,tint,1);
    books(.071,1.884,6)
   }
  }else if(i===1||i===9){
   // Ceramic sound-wave fins or suspended columns of glazed droplets.
   for(let j=-12;j<=12;j++){
    const u=j*.115,a=j*.382,h=1.601+.214*sin(a);
    if(i===1){
     const b=.218+.759*cos(a*.436)**2;
     fill(u,h,.115,.062,b,.233,j%3?tile:accent,mat);
     fill(u,h,.236,.059,b*.97,.02,j%4?0x49859a:gold,metal)
    }else{
     const b=1.391+.35*cos(.311*j)+.193*sin(a*2.67);
     fill(u,(2.398+b)/2,.141,.009,2.398-b,.009,trim,metal);
     const tip=t=>p(u+.046*cos(t),b+.128*sin(t),.163);
     for(let n=0;n<6;n++)m.face(tip(n*PI/3),tip((n+1)*PI/3),p(u,b,.209),p(u,b,.209),j%5?base:trim,metal)
    }
   }
  }else if(i===2||i===10){
   for(let h of [1.194,1.751])shelf(0,h,3.043);
   fill(i===2?.29:-.572,1.632,.131,.041,1.6,.304,oak,wood);
   if(i===2){
    books(-1.385,1.219,14);books(.453,1.776,11);books(-.281,.761,7);
    vase(-.49,1.776,.912,base,1);
    vase(.854,1.219,1.136,tile)
   }else{
    // A hand-built miniature of the harbour on the upper shelf.
    for(let j=0;j<8;j++){
     const h=1.961+.161*hash(j,947),u=-1.303+j*.362;
     fill(u,(h+1.772)/2,.143,.324,h-1.772,.214,j%2?linen:0xe6b18d,mat);
     for(let s of sides){
      m.face(p(u,h+.127,.264),p(u+s*.181,h,.264),p(u+s*.181,h,.018),p(u,h+.127,.018),0xbd6246,mat);
      fill(u+.073*s,h-.117,.255,.045,.089,.011,ink)
     }
     m.face(p(u-.161,h,.251),p(u+.161,h,.251),p(u,h+.12,.251),p(u,h+.12,.251),pearl,mat)
    }
    books(-.399,1.222,13);vase(-1.199,1.222,1.353,tint,1)
   }
  }else if(i===3||i===11){
   if(i===3){
    for(let j of [-1,0,1]){
     const h=j?1.641:1.403;
     fill(j*.687,(h+2.427)/2,.16,.019,2.427-h,.019,trim,metal);
     const [x,b,z]=p(j*.687,h,.161);
     turned(m,x,b,z,[[.144,0],[.181,.149],[.119,.274],[.035,.321]],j?accent:tile,mat,13);
     l.disc(x,b,z,.133,.018,warm,light,10)
    }
   }else{
    // Hammered floral wall relief. The petals sit free of the padded lining.
    const points=Array.from({length:18},(_,n)=>p(-1.341+.157*n,.902+n*.071+.163*sin(n*.49),.115));
    curve(points,.021,trim);
    for(let j of [2,5,8,13,16]){
     const [x,y,z]=points[j],rad=j===8?.248:.175;
     for(let n=0;n<7;n++){
      const a=n*TAU/7+.18*j;
      const end=(f,u,d)=>[x-k*d,y+f*rad*sin(a+u),z+k*f*rad*cos(a+u)];
      m.face(end(.1,0,0),end(.847,-.433,.06),end(1.18,0,.093),end(.847,.433,.06),n%3?0xe6bba4:gold,metal)
     }
    }
   }
  }else if(i===4){
   fan(-.622,1.102,1.168,.112,0x84bebf);fan(.514,.958,.803,.04,0xecd4b6)
  }else if(i===5){
   // Bowsprit, stepped blocks, clinker hull, three curved sailcloth panels.
   for(let v of [-.558,.492])fill(v,.861,.163,.069,.212,.083,trim,metal);
   for(let j=0;j<5;j++){
    const h=.972+.043*j;
    fill(0,h,.149,1.641+j*.151,.047,.196,j===4?trim:oak,j===4?metal:wood)
   }
   fill(-.106,1.726,.141,.034,1.139,.029,trim,metal);
   for(let [u,x,h,c] of [[-.148,-1.09,2.232,linen],[-.053,.679,2.194,0x76a6b7],[.509,1.165,1.81,linen]]){
    const point=(i,t)=>p(L(u,x,i/9),1.24+(h-1.24)*(1-i/9)*t,.158+.086*sin(i*PI/9));
    for(let j=0;j<9;j++)m.face(point(j,1),point(j,0),point(j+1,0),point(j+1,1),c,fabric)
   }
   beam(m,p(-.108,2.279,.117),p(1.236,1.181,.117),.014,.014,gold)
  }else if(i===6){
   for(let n=0;n<3;n++){
    const orbit=a=>p(.989*cos(a),1.644+(.321+.133*n)*sin(a)+.194*cos(a),.103+.039*n);
    curve(Array.from({length:33},(_,j)=>orbit(j*PI/16)),.012,trim);
    m.bulb(...orbit(.351+1.991*n),.06,.08,.08,n?base:0xd28954,metal)
   }
   m.pole(p(0,1.647,.202),p(0,1.647,.254),.214,trim,metal,18)
  }else{
   for(let j=0;j<11;j++){
    const x=-1.214+j*.239,h=1.593+.421*sin(j*.575),a=.49*cos(j*.575);
    const q=(u,v,d)=>p(x+u*cos(a)-v*sin(a),h+u*sin(a)+v*cos(a),d);
    const c=j%3?0xd77753:gold;
    m.face(q(-.131,0,.106),q(0,.089,.146),q(.141,0,.137),q(0,-.073,.146),c,metal);
    m.face(q(-.09,0,.13),q(-.193,.081,.158),q(-.175,0,.127),q(-.193,-.071,.158),c,metal)
   }
  }
 }

 function windowCorner(m,l,r,tint){
  const typ=r.n%4,x=8.915,z=4.99,c=series[r.n-1],v=c[3];
  if(typ===0){
   m.disc(x,.089,z,.316,.128,c[1],wood,16);
   m.pole([x,.113,z],[x,1.76,z],.038,c[4],metal,8);
   turned(m,x,1.523,z,[[.31,0],[.294,.104],[.213,.544],[.161,.582]],linen,fabric,24);
   for(let j=0;j<17;j++){
    const a=j*TAU/17;
    m.pole([x+.312*cos(a),1.528,z+.312*sin(a)],[x+.209*cos(a),2.064,z+.209*sin(a)],.006,c[1],wood,4)
   }
   l.disc(x,1.54,z,.296,.052,warm,light,16)
  }else if(typ===1){
   turned(m,x,.027,z,[[.18,0],[.286,.128],[.301,.476],[.167,.64],[.136,.823],[.116,.804]],v,mat,19);
   for(let j=-3;j<=3;j++){
    const u=x+.107*j,y=1.631+.184*sin(j*2.77),b=z+.208*cos(j*r.n);
    m.pole([x,.792,z],[u,y,b],.009,0x4b704b,mat,5);
    for(let h=0;h<6;h++){
     const p=(f,a)=>[u+.111*f*cos(a),y+.102*f,b+.104*f*sin(a)];
     m.face([u,y,b],p(.62,h-.537),p(1.08,h),p(.62,h+.541),j%3?linen:0xce9271,fabric)
    }
   }
  }else if(typ===2){
   turned(m,x,0,z,[[.24,0],[.282,.091],[.306,.508],[.265,.57],[.251,.546]],c[1],wood,19);
   m.disc(x,.548,z,.246,.028,walnut,wood,13);
   for(let j=0;j<3;j++){
    const u=x+.231*sin(j*2.57),y=1.547+.316*j,b=z+.219*cos(j*2.6);
    m.pipe([[x,.546,z],[u-.076,1.014,b],[u,y,b]],.022,0x615336,wood,5,7);
    frond(m,u,y-.257,b,.574+j*.052,8,31+j,true)
   }
  }else{
   plant(m,x,0,z,.804);
   for(let j=0;j<3;j++)m.disc(x,.156+j*.038,z,.277+j*.007,.011,c[4],metal,16)
  }
 }
 // Framed panels are fitted below the cove with separate base rail and
 // reading light. The two or three leaves of a wide piece align as one print.
 function salonCase(m,l,r){
  const [base,oak,accent,tile,trim]=series[r.n-1],i=r.n-1;
  const w=[3.244,4.092,3.677,3.241,3.891,3.974,3.737,3.229,4.137,3.876,3.617,3.894][i];
  const h=w/[2.25,2.564,2.341,2.109,2.36,2.714,2.476,2.149,2.564,2.311,2.156,2.347][i];
  const x=7.218,y=2.01+(i%3)*.031;
  const front=[mat,fabric,wood,mat][i%4];
  m.panel(7.229,1.716,.008,4.491,3.317,.027,[accent,base,oak,base][r.style],front);
  m.panel(x,.49,.029,4.336,.863,.039,oak,wood);
  m.panel(x,.952,.056,4.336,.052,.076,trim,metal);
  l.panel(x,.916,.073,4.303,.018,.018,warm,light);
  if(i%3===0)for(let j=-14;j<=14;j++)m.panel(x+j*.144,.47,.058,.023,.808,.026,walnut,wood);
  if(i%3===1)for(let j=-3;j<=3;j++)m.panel(x+j*.661,2.15,.031,.021,2.37,.013,oak,wood);
  for(let s of sides){
   const u=x+s*2.134;
   m.panel(u,1.729,.066,.094,3.253,.119,oak,wood);
   l.panel(u-.053*s,1.831,.08,.016,2.94,.027,warm,light);
   if(i%3===0)for(let j=0;j<5;j++)m.panel(x+s*(1.747+.074*j),2.032,.065,.029,2.126,.063,oak,wood)
  }
  m.panel(x,y,.064,w+.071,h+.071,.092,i%2?walnut:trim,i%2?wood:metal);
  m.panel(x,y,.117,w,h,.028,i%3===1?ink:linen,fabric);
  const ww=w*(i%3===0?.938:.973),hh=h*(i%3===0?.882:.946);
  print(m,'湾岸版画 '+i+' '+editionNames[i],x,y,.137,ww,hh,estampe(i),0,0,672);
  const breaks=[[],[],[-.224,.243],[],[-.271,.27],[],[],[],[-.242,.248],[-.237,.21],[],[]][i];
  for(const s of breaks)m.panel(x+w*s,y,.153,.037,h+.046,.041,oak,wood);
  for(let k of sides)m.panel(x,y+k*h*.506,.159,w+.064,.022,.046,trim,metal);
  const width=i%2===0?w*.553:w*.863;
  for(let k of sides)m.panel(x+k*width*.383,3.074,.144,.037,.039,.249,trim,metal);
  m.panel(x,3.075,.251,width,.067,.09,trim,metal);
  l.panel(x,3.041,.238,width-.09,.023,.05,warm,light);
  // Bring the floor pattern into the seating group without crossing the door.
  const a=6.188,b=2.76,rw=2.468+r.tier*.095,rd=2.1895+(r.n%3)*.074;
  const line=(u,v,du,dv,t,c)=>{
    const p=(x,z)=>[a+x,.0367,b+z];
    const L=hypot(du,dv),x=-dv/L*t,z=du/L*t;
    m.face(p(u-x,v-z),p(u+x,v+z),p(u+du+x,v+dv+z),p(u+du-x,v+dv-z),c,fabric)
  };
  for(let k of sides){
   line(k*(rw-.137),-rd+.159,0,2*rd-.323,.014,base);
   if(r.style===0||r.style===2)for(let j=0;j<3;j++){
    const v=j*.094;
    line(-rw+.209,k*(rd-.242-v),rw*2-.419,0,j===1?.031:.009,j===1?base:accent)
   }
   else for(let j=0;j<20;j++){
    const u=-rw+.245+j*(rw-.224)/10,v=k*(rd-.284);
    line(u,v,.069,k*.089,.022,j%4?base:accent);
    line(u+.077,v+.089*k,.073,-.089*k,.022,j%4?base:accent)
   }
  }
  wetRoom(m,l,r);bathAssembly45(m,l,r);windowCorner(m,l,r,tile)
 }
 function tableFrame(m,r,x,z,w,d,h){
  const [base,oak,accent,tile,trim]=series[r.n-1];
  const high=h>.63,shape=r.style,wooden=r.n===3||r.n===5||r.n===10;
  const cover=wooden?wood:r.n%3===2?mat:stone;
  if(wooden||r.n===7){
   for(let s of sides){
    m.panel(x+s*w*.362,h*.5,z,.074,h-.038,d*.782,oak,wood);
    m.panel(x+s*w*.362,.081,z,.146,.071,d*.832,trim,metal)
   }
   m.panel(x,.242,z,w*.729,.054,.063,oak,wood);
   m.panel(x,h-.102,z+.016,w-.162,.105,d-.101,accent,mat);
   m.panel(x,h-.103,z+d*.5-.028,.234,.018,.049,trim,metal)
  }else if(shape===0||shape===3){
   for(let i=0;i<18;i++){
    const a=i*TAU/18;
    beam(m,[x+.306*cos(a),.051,z+.241*sin(a)],[x+.184*cos(a+.348),h-.079,z+.154*sin(a+.348)],.046,.071,oak,wood)
   }
   m.disc(x,.063,z,.329,.063,trim,metal,20)
  }else{
   turned(m,x,.034,z,[[.317,0],[.341,.053],[.184,.117],[.112,h-.141],[.293,h-.094]],accent,mat,16)
  }
  const round=high?.137:r.style===1?.153:.332;
  oval(m,x,h-.072,z,w-.021,.022,d-.026,round,trim,metal,4);
  oval(m,x,h-.057,z,w,.057,d,round,wooden?oak:base,cover,5)
 }
 function studioDesk(m,x,y,z,c,i){
  const u=x+.469,b=z-.25;
  turned(m,u,y,b,[[.061,0],[.074,.036],[.079,.152],[.072,.158],[.06,.14]],c,mat,12);
  for(let j=-2;j<=2;j++){
   const a=[u+.036*j,y+.293+.058*cos(j*4),b+.036*cos(j)];
   m.pole([u,y+.034,b],a,.008,j===1?blue:teak,wood,5);
   m.pole(a,[a[0]+.009*j,a[1]+.039,a[2]],.011,j%2?ink:oakSpa,mat,5)
  }
  const title=i===7?'星图手记':'水彩夹 '+i;
  print(m,title,x-.119,y+.036,z,.674,.31,i===7?starStudy:estampe(i-1),PI,-PI/2,336);
  m.panel(x-.119,y+.023,z,.735,.019,.407,linen,fabric);
  for(let j=0;j<3;j++)m.panel(x-.179,y+.026,z-.218-j*.034,.447,.022,.024,j%2?ink:teak,wood);
  if(i===7){
   m.hoop(x+.361,y+.036,z+.098,.106,.021,gold,metal,'y',17);
   m.pole([x+.432,y+.042,z+.163],[x+.535,y+.038,z+.277],.022,walnut,wood,7);
   m.disc(x+.36,y+.036,z+.101,.098,.01,sky,glass,17)
  }else{
   m.panel(x+.387,y+.019,z+.121,.196,.037,.391,walnut,wood);
   for(let j=0;j<4;j++)for(let s of sides)
    m.disc(x+.387+.044*s,y+.045,z-.019+.092*j,.034,.021,[0xce8759,0xe0b44d,0x4b8673,0x1f566a,0xd5aa8c,0x855f50,0x2c4751,0xa9c0b4][j*2+(s>0?1:0)],mat,10)
  }
 }

 function suiteDetail(m,l){
  for(let k of sides){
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
   const h=1.721+i*.119;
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

 // Etchings on cotton paper. The renderer's existing paper cache releases
 // off-screen sheets. No art is rasterised while constructing the tower.
 const sheets=new Map();
 function print(m,key,x,y,z,w,h,paint,a=0,rx=0,res=576){
   let t=sheets.get(key);
   if(!t){
    t=R8.signTexture(res,Math.round(res*h/w),paint,'月澜 · '+key);
    sheets.set(key,t)
   }
   const card=R8.printOn(m.parent,t,x,y,z,w,h,a,false,rx);
   card.name='月澜 · '+key;
   card.material.emissiveMap=t;card.material.emissive.setHex(0x675e54);
   card.material.shininess=3;card.material.specular.setHex(0x090909);
   return card
 }
 // Twelve small editions for the bay. Logical canvas 704 x 288, on demand.
 const editionNames=['花开茶席','迁徙','苇岸','冬柑','白廊','横风','星河图','莲塘','松涧','琉璃潮','港口的屋顶','夜兰'];
 function estampe(id){
  return (p,W,H)=>{
   p.save();p.scale(W/704,H/288);p.lineJoin=p.lineCap='round';
   const white='#fff6df',night='#14384a',brass='#eab763',jade='#2e695d',ink='#182c37';
   let step=37;const rand=()=>hash(step++,id+61);
   const rect=(c,x,y,w,h)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
   function grad(a,b,c,d,...stops){
    const t=p.createLinearGradient(a,b,c,d);
    stops.forEach((v,i)=>t.addColorStop(i/(stops.length-1),v));return t
   }
   const wash=(...colors)=>rect(grad(0,0,0,288,...colors),0,0,704,288);
   function finishPath(c,n){
    if(n){p.strokeStyle=c;p.lineWidth=n;p.stroke()}
    else{p.fillStyle=c;p.fill()}
   }
   function oval(c,x,y,r,s=r,a=0,n=0){
    p.beginPath();p.ellipse(x,y,r,s,a,0,TAU);finishPath(c,n)
   }
   // Points, quadratic and cubic brush strokes can share a contour.
   function mark(c,n,...lines){
    p.beginPath();
    for(let a of lines){
     if(a.length===2)p.lineTo(...a);
     if(a.length===4)p.quadraticCurveTo(...a);
     if(a.length===6)p.bezierCurveTo(...a)
    }
    finishPath(c,n)
   }
   function at(x,y,r,a,fn){
    p.save();p.translate(x,y);p.rotate(a);p.scale(r,r);fn();p.restore()
   }
   function blade(x,y,r,a,c,vein){
    at(x,y,r,a,()=>{
     mark(c,0,[0,0],[23,-20,58,-26,99,-4],[76,3,42,31,0,0]);
     if(vein)mark(vein,1.2,[0,0],[46,-6,86,-5])
    })
   }
   function water(y,c,a){
    for(let i=0;i<135;i++){
     const x=rand()*705,z=y+rand()*(288-y);
     rect(i%3?c:a,x,z,(4+rand()*32)*(.35+(z-y)/(289-y)),.6+rand())
    }
   }
   function cup(x,y,r){
    at(x,y,r,0,()=>{
     oval('#23374066',0,3,75,8);
     mark(white,0,[-51,-53],[-49,-19,-22,-9],[-21,0],[22,0],[22,-10],[45,-15,51,-53]);
     oval('#85a4a7',0,-52,51,9);oval('#995833',0,-51,44,6);
     mark(night,5,[-44,-34],[0,-21,44,-34]);mark('#b0c4bb',1.7,[-39,-25],[0,-15,38,-25])
    })
   }
   if(id===0){
    wash('#98b7ad','#e0d1ae');rect('#a4543e',0,193,704,95);
    mark('#f1d6a9',0,[21,232],[430,184],[710,212],[527,300],[163,289]);
    for(let i=0;i<11;i++)mark('#bb815d',1.4,[326+i*14,196],[213+i*14,300]);
    oval('#82544477',314,230,142,14);
    oval(night,310,122,67,94,0,9);oval('#cd9565',310,119,74,97,0,4);
    mark(jade,0,[387,163],[441,165,408,115,477,130],[472,143],[446,130,472,211,364,202]);
    oval(grad(204,108,365,241,'#9db79c','#216269',night),299,174,107,69);
    oval('#143441',299,120,75,12);oval('#73aba1',298,113,68,9);oval(brass,298,100,14,11);
    for(let i=-4;i<=4;i++)mark('#c7d4b99c',1.4,[300+i*14,126],[300+i*28,173,300+i*15,223]);
    cup(463,242,.92);cup(586,225,.78);
    for(let [x,y,r] of [[67,64,1],[173,96,.84],[600,58,.99]]){
     for(let i=0;i<7;i++)blade(x,y,.8+rand()*.52,i*.97+1.2,rand()>.5?jade:'#497d71','#aac2a0');
     for(let i=0;i<8;i++)oval(i%3?'#ee9475':'#c95949',x+r*23*cos(i*.785),y+r*19*sin(i*.785),24*r,14*r,i*.785);
     oval(brass,x,y,11)
    }
   }else if(id===1){
    wash('#58bcbc','#14678b','#112f51');
    for(let i=0;i<36;i++){
     const x=rand()*870;
     mark('#80d2d620',0,[x,0],[x+rand()*53,0],[x-220,288])
    }
    function whale(x,y,s,a){
     at(x,y,s,a,()=>{
      mark('#102e44',0,[-249,-12],[-202,-91,-38,-84,78,-33],[159,1,226,8,250,-34],[261,-12,195,54,89,40],[-34,28,-78,67,-199,26],[-218,17,-244,3,-249,-12]);
      mark('#b6e0ce',0,[-245,-6],[-193,16,-118,-3,-68,6],[55,27,93,26,153,28],[105,52,26,30,-44,39],[-117,53,-207,36,-245,-6]);
      for(let i=0;i<6;i++)mark('#4e8f9d',2,[-229+i*13,2],[-131+i*12,33,7+12*i,31]);
      mark('#173447',0,[203,-3],[211,-24,237,-78,295,-81],[273,-44,261,-14,234,-6],[268,5,275,28,297,69],[248,54,225,25,203,-3]);
      mark('#152d43',0,[-57,1],[7,10,23,72,84,87],[7,87,-19,51,-57,1]);
      mark('#79abae',2,[-51,15],[1,67,70,85]);oval('#d9ce88',-147,-5,5);oval(ink,-147,-5,3);
      for(let j=0;j<37;j++)oval('#6299a899',-131+rand()*179,-14-rand()*31,rand()*3+1,1.5,-.1);
      mark('#7fc5c7',2.2,[-231,-30],[-170,-75,-61,-79,26,-53])
     })
    }
    whale(345,118,.976,-.12);whale(357,225,.406,.135);
    for(let i=0;i<52;i++){
     const x=rand()*704,y=rand()*286;oval('#f1f8dc9a',x,y,1+rand()*3,1+rand()*3,0,1.17)
    }
   }else if(id===2){
    wash('#bbcec1','#ecd6ac','#7d9c86');water(174,'#ebdfb6aa','#49706071');
    for(let i=0;i<132;i++){
     const x=i%2?rand()*206:626+rand()*104,h=50+rand()*208;
     mark(i%2?'#44746b':'#806633',1+rand()*2,[x,290],[x-38,h+42,x-9,h]);
     if(i%4===1)oval('#785a39',x-8,h,4,23,.172)
    }
    function heron(x,y,s,a){
     at(x,y,s,a,()=>{
      mark(ink,3.4,[-70,1],[-168,36],[-192,37]);
      mark(ink,3.1,[-70,7],[-168,48],[-185,47]);
      mark(white,0,[-124,22],[-88,-24,-11,-39,34,-6],[16,12,-21,27,-124,22]);
      mark(white,17,[15,-3],[76,-18,10,-51,49,-64],[78,-75,104,-54]);
      oval(white,101,-57,21,12,.19);oval(ink,104,-59,3);
      mark('#925f26',0,[113,-58],[169,-41],[114,-50]);
      for(let j=0;j<13;j++){
       const t=j/12,u=-123+117*t,v=-98-26*sin(PI*t);
       mark(j%2?'#f4ead4':'#fffae7',0,[-51+34*t,-4],[u+19,v+42,u,v],[u+14,v+1,u+39,v+42,-2+7*t,-9]);
       mark('#beae927e',.92,[-32,-8],[u+36,v+37,u+3,v+5])
      }
      mark('#f8eedb',0,[-71,0],[-46,-27,-60,-60,-85,-89],[-64,-89,-34,-90,-12,-76],[2,-54,7,-32,1,-6]);
     })
    }
    heron(309,133,.971,-.159);heron(501,201,.618,.064);heron(515,58,.324,-.179)
   }else if(id===3){
    wash('#426560','#132e3b');
    for(let i=0;i<29;i++)blade(rand()*704,rand()*288,1.34+rand()*.95,rand()*TAU,i%2?'#568778':'#8b9867','#bac490');
    for(let [x,y,r,k] of [[100,177,87,1],[138,54,63,0],[354,117,124,2],[461,264,91,0],[619,165,98,1]]){
     oval('#0d343d77',x+6,y+9,r+7);
     oval(grad(x-r,y-r,x+.31*r,y+r,'#ffd773','#d36422','#ae3c2e'),x,y,r);
     if(k){
      oval('#fff3bb',x,y,r*.913);
      for(let i=0;i<10;i++){
       at(x,y,r*.0087,i*TAU/10,()=>{
        mark(k===2?'#c54b31':'#e98a37',0,[7,1],[88,1],[103,16,81,54],[8,5]);
        for(let j=0;j<19;j++){
         const t=.039+rand()*.459,len=32+rand()*57;
         oval('#ffd08595',len*cos(t),len*sin(t),3+rand()*8,1.611,t)
        }
       })
      }
     }else{
      blade(x-20,y-r*.85,1.31,-.398,jade,'#cee3b1');
      for(let i=0;i<12;i++)oval('#efcc85',x+r*(rand()-.5),y-r*.526+rand()*13,1.6)
     }
    }
   }else if(id===4){
    wash('#70b3c1','#fff1ca','#f6c785');rect('#498d98',0,139,704,87);water(141,'#bddacf','#6ab0b3');
    // Courtyard, in perspective, looking through three different arches.
    rect('#efdbb8',0,191,704,101);
    for(let i=-5;i<=5;i++)mark('#ad876e',1.8,[380+i*27,191],[319+131*i,288]);
    for(let i=0;i<5;i++)rect('#ab866b',0,196+i*i*4,704,1.4);
    for(let [x,r,h] of [[107,81,188],[356,126,216],[610,69,197]]){
     const y=h-r;
     mark('#9f6c4e',0,[x-r-35,0],[x-r-35,h],[x-r+18,h],[x-r+18,y],[x-r+17,y-r*.94,x+r,y-r*.94,x+r,y],[x+r,h],[x+r+35,h],[x+r+35,0]);
     mark('#fff3d5',0,[x-r-54,0],[x-r-54,h],[x-r,h],[x-r,y],[x-r,y-1.1*r,x+r,y-1.1*r,x+r,y],[x+r,h],[x+r+54,h],[x+r+54,0]);
     mark('#9b5f4944',0,[x-r-51,h],[x-r+19,h],[x-r-86,290],[x-r-173,290])
    }
    for(let [x,y,r] of [[153,219,.81],[518,228,1.29]]){
     for(let i=0;i<17;i++)blade(x,y,rand()*.87*r+.48,3.278+.182*i,i%2?'#214849':'#5e8364','#c2ba84');
     at(x,y,r,0,()=>{
      mark('#b85636',0,[-34,-4],[34,-4],[28,46],[16,54],[-16,54],[-28,43]);rect('#dc875b',-39,-7,78,13);rect('#ffb581',-36,13,41,4)
     })
    }
   }else if(id===5){
    wash('#4a9099','#c9d5bd','#e79d74');rect('#1e6274',0,177,704,111);water(177,'#95c0af','#124052');
    for(let [x,y,r,c] of [[87,208,.607,'#cd6250'],[595,194,.79,brass],[268,261,1.28,'#275068'],[452,221,1.11,'#c05435']]){
     at(x,y,r,-.08,()=>{
      mark(night,0,[-78,-14],[13,-1,81,-17],[51,4],[-62,3]);mark('#714739',3,[-3,-12],[-3,-203]);
      mark(white,0,[-9,-28],[-6,-200],[-40,-112,-76,-30]);mark(c,0,[1,-27],[1,-181],[37,-109,65,-38]);
      for(let j=0;j<7;j++){
       const h=j/7;
       mark('#ac8057',1.25,[-72+68*h,-36-h*160],[-11,-34-h*161]);
       mark(white,1.21,[5,-38-131*h],[62-55*h,-45-127*h])
      }
      for(let i=0;i<13;i++)rect(i%2?c:white,-43+rand()*97,10+rand()*47,rand()*43,2)
     })
    }
   }else if(id===6){
    wash('#0b243c','#31597d','#132f42');
    for(let i=0;i<508;i++){
     const x=704*rand(),y=rand()*441-.42*x;
     oval(i%7?white:brass,x,y,.36+1.43*rand())
    }
    for(let i=0;i<5;i++)oval('#83a0a1',257,139,104+44*i,24+23*i,-.331,1.1);
    oval(grad(174,73,327,223,white,brass,'#b76b47'),252,142,85);
    for(let j=0;j<136;j++){
     const x=rand()*140-70,y=rand()*144-72;
     if(x*x+y*y<5500)oval('#64372d26',252+x,142+y,1+rand()*9)
    }
    mark('#dcf2f1',3,[115,211],[166,214,310,184,397,103]);
    for(let [x,y,r] of [[400,96,16],[474,123,9],[110,174,8],[139,26,13],[543,87,35]]){
     oval(brass,x,y,r);oval(night,x+r*.32,y-1,r*.837)
    }
    const points=[[444,240],[493,205],[548,224],[584,148],[616,171],[681,99]];
    mark(white,1.2,...points);for(let [x,y] of points)oval(white,x,y,4.2)
   }else if(id===7){
    wash('#175867','#123444','#29766b');
    for(let [x,y,r] of [[40,78,73],[633,242,123],[572,36,62],[121,249,55],[704,53,74]]){
     oval('#538664',x,y,r,r*.9);
     for(let j=1;j<19;j++)mark('#95b783',1,[x,y],[x+r*.989*cos(j*.324),y+r*.877*sin(j*.324)])
    }
    function koi(x,y,r,a){
     at(x,y,r,a,()=>{
      for(let k of [-1,1]){
       mark('#f3deb8',0,[-94,4],[-133,-16*k,-127,-34*k,-159,-51*k],[-123,-53*k,-96,-41*k,-81,0]);
       oval('#ffe5c8',29,38*k,43,15,k*.732)
      }
      mark('#ffeccf',0,[-102,2],[-31,-21,0,-53,69,-36],[143,-24,115,47,44,43],[-32,43,-58,13,-102,2]);
      for(let [a,b,c] of [[-48,1,18],[-26,-11,13],[16,21,16],[63,-12,27],[67,15,16]])oval('#d55331',a,b,c);
      for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){
       if(i*i*.49+j*j>11)continue;
       const u=10*i+j*j%2*5,v=8*j;
       mark('#b99a6ab1',1.1,[u,v-6],[u-7,v,u,v+6])
      }
      for(let k of [-1,1])oval(ink,89,24*k,5)
     })
    }
    koi(301,99,1.32,-.27);koi(417,203,.987,PI-.242);
    for(let i=0;i<13;i++)oval(i%2?'#f0b4b1':'#f8ece0',121+22*cos(i*.93),204+14*sin(i*.93),31,9,i*.93)
   }else if(id===8){
    wash('#f9efdc','#c3d2c3','#fbf2da');
    for(let h=0;h<4;h++){
     const points=[];
     for(let x=0;x<=704;x+=4){
      const y=43+h*55+27*sin(x/63+2*h)-14*sin(x/31+h)+rand()*11;
      points.push([x,y])
     }
     mark(grad(0,h*55,0,h*55+106,['#b4c0aa','#679088','#426961','#294746'][h],'#cfdac95c'),0,[0,299],...points,[704,299])
    }
    for(let j=0;j<44;j++){
     const x=284+rand()*154,y=78+rand()*14;
     mark(j%2?'#375753':'#47645f',0,[x,y],[x+11,y-5],[x+7,152],[x+43,178],[x+45,253],[x-39,259],[x-11,203])
    }
    for(let j=0;j<37;j++){
     const x=336+rand()*46;mark(j%3?white:'#b4d2c9',1+rand()*2,[x,83],[x+4,160,x+32,163,x+23,235+rand()*25])
    }
    for(let j=0;j<70;j++)oval('#d9e9dc77',302+rand()*219,263-20*rand(),12+rand()*55,2+rand()*15);
    for(let i=0;i<6;i++){
     const x=i*41-3,h=47+rand()*142;
     mark(ink,4,[x,298],[x+23,184,x+4,h]);
     for(let j=0;j<12;j++){
      const y=h+13*j,u=x+7+(rand()-.5)*(40+j*7);
      mark('#1e443f',2,[x+11,y+8],[u,y-3]);
      for(let k=0;k<7;k++)oval(k%3?'#214740':'#37534a',u+rand()*35-15,y+rand()*7-8,6+rand()*11,2+rand()*4,.1)
     }
    }
    rect('#ac4734',623,47,16,24);rect(white,629,51,1.7,15)
   }else if(id===9){
    wash('#2c989d','#17405d','#132541');
    for(let [x,y,r,a,c] of [[107,156,.63,.395,'#88e5db'],[586,117,.72,-.363,'#f09b83'],[351,88,1.12,.191,'#fde6bf'],[513,210,.315,-.447,'#c2b9ee']]){
     at(x,y,r,a,()=>{
      for(let i=0;i<28;i++){
       const u=rand()*135-66;
       mark(c+'bd',i%4?1.1:3,[u,14],[u+59,73,u-81,108,u-16,151],[u+29,202,u-5,205+rand()*38])
      }
      mark(grad(0,-73,0,29,c,c+'38',c),0,[-95,5],[-94,-92,78,-100,97,8],[37,45,-49,43,-95,5]);
      for(let k=-4;k<=4;k++)mark(c,1.86,[-5,-65],[k*22,-59,22*k,13]);
      for(let k=-6;k<=6;k++)oval(c,k*14,30-.0025*k*k*222,9,4)
     })
    }
    for(let j=0;j<60;j++)oval('#bbebe586',rand()*704,rand()*288,rand()*3+.5,2,0,.9)
   }else if(id===10){
    wash('#7bbed4','#f9d198','#b76842');rect('#368589',0,174,704,114);
    for(let j=0;j<3;j++)for(let i=-1;i<=11;i++){
     const x=i*65+21*j,y=85+j*34+rand()*47-53*Math.abs(sin(i*.23)),c=['#f8e8c8','#e6b27f','#fbefdd','#e7c093','#c66d58'][Math.floor(rand()*5)];
     rect(c,x,y,68,116);
     mark('#bc6246',0,[x-2,y],[x+33,y-25],[x+70,y]);
     rect('#1c505c',x+8,y+9,13,24);rect('#375761',x+44,y+9,13,24);
     rect('#b58a7288',x+35,y,33,92);if(i%3===0)rect(white,x+41,y-29,9,26)
    }
    rect('#247185',0,208,704,88);water(208,'#f8d091','#dac8a8');
    mark(night,0,[90,255],[221,255],[179,272],[114,272]);mark(white,3,[153,254],[153,130]);mark(white,0,[159,145],[198,239],[160,241])
   }else{
    wash('#102337','#213e4c','#426967');
    for(let j=0;j<14;j++)blade(rand()*704,310,rand()*2.1+.78,3.97+rand()*1.51,j%2?'#124040':'#2d695d','#8ca591');
    mark('#ac9a58',5,[70,308],[224,63,417,124,586,28]);
    for(let [x,y,r] of [[165,181,.81],[284,109,1.098],[437,89,.84],[569,57,.49]]){
     at(x,y,r,.152,()=>{
      for(let j=0;j<5;j++){
       const a=j*1.2566-.321;
       oval(grad(0,-91,0,76,'#f9edd6','#ffcabc','#d16c76'),38*cos(a),38*sin(a),51,27,a);
       mark('#ad495d91',1.7,[0,0],[74*cos(a),74*sin(a)])
      }
      oval('#a43751',0,11,23,19);oval(brass,0,0,11,12)
     })
    }
   }
   // Dry irregular paper fibres. No readback, images, or per-frame work.
   p.globalAlpha=.113;
   for(let j=0;j<836;j++)rect(j%2?'#fff4d8':ink,rand()*704,rand()*288,1+rand()*7,.5+rand()*.961);
   p.restore()
  }
 }

 function picture(m,x,y,z,w,h,style=0,dir=1){
  const a=dir<0?PI:0;
  m.panel(x,y,z,w+.1,h+.1,.08,walnut,wood);
  m.panel(x,y,z+.042*dir,w,h,.016,linen,fabric);
  for(let k of sides)m.panel(x,y+k*h*.51,z+.049*dir,w+.04,.022,.023,copper,metal);
  print(m,'湾岸版画 '+style+' '+editionNames[style],x,y,z+dir*.056,w*.923,h*.847,estampe(style),a,0,672)
 }
 // A shared paper menu, catalogued by the same IDs as the checkout.
 function listCard(m,key,x,y,z,w,title,ids,a=0,tilt=0){
  print(m,key,x,y,z,w,w*.71,(p,W,H)=>{
   p.fillStyle='#f5ebd3';p.fillRect(0,0,W,H);p.scale(W/400,H/284);
   p.strokeStyle='#af8254';p.strokeRect(7,7,386,270);p.fillStyle='#103746';
   p.font='600 23px "PingFang SC",sans-serif';p.fillText(title,29,52);
   p.fillStyle='#976031';p.font='500 13px Georgia';p.fillText('L A G U N A',280,50);
   p.fillRect(29,67,342,1);
   ids.forEach((id,j)=>{
    const o=Citizen.catalog.items[id]||Citizen.catalog.services[id];if(!o)return;
    p.fillStyle='#1b434f';p.font='500 21px "PingFang SC",sans-serif';
    p.fillText(o.name,29,109+j*44,240);p.fillText(o.price+' 岛币',286,109+j*44,92)
   })
  },a,tilt,384)
 }
 function patisserie(m,x,y,z,flavour){
  m.disc(x,y+.011,z,.174,.019,ice,stone,14);
  if(flavour===1){
   const pts=[];
   for(let i=0;i<28;i++){
    const a=i*.569,r=.013+i*.0034;
    pts.push([x+r*cos(a),y+.086-i*.0011,z+r*sin(a)])
   }
   m.pipe(pts,.029,0xc98447,mat,6,29);
   for(let j=0;j<3;j++)m.bulb(x+.055*cos(j*2),y+.107,z+.056*sin(j*2),.021,.02,.021,ink,mat)
  }else{
   for(let j=0;j<5;j++)m.disc(x,y+.034+j*.024,z,.103,.024,[0xd2a567,linen,0xc94e61,0xeac08b,ice][j],mat,13);
   for(let j=0;j<5;j++){
    const u=x+.06*sin(j*1.257),v=z+.052*cos(j*1.257);
    m.bulb(u,y+.159,v,.029,.032,.027,j%3?0xab2b46:ink,mat);
    m.disc(u,y+.19,v,.009,.006,0x496842,mat,6)
   }
  }
 }
 function decanter(m,x,y,z,c=0x5f9b9a){
  turned(m,x,y,z,[[.051,0],[.062,.016],[.062,.174],[.035,.208],[.023,.234],[.023,.289]],c,mat,10);
  m.disc(x,y+.295,z,.027,.028,copper,metal,10);
  m.disc(x,y+.116,z,.063,.075,linen,fabric,10)
 }

 // Sewn luggage, a real packing shelf and shoes under the robes. This
 // collection is authored once and the existing room template shares it.
 function dressingJoinery(m,l){
  const saddle=0xa15e3c,heel=0x523b31;
  const x=-8.746,z=-2.815;
  // Fallen gussets and a rolled zipper on a canvas weekender.
  function bag(t,b){
   const c=cos(t),s=sin(t),v=Math.sign(s)*pow(abs(s),.61);
   const bend=.054*cos(13*v+5*b)+.046*sin(9*c+b);
   return [x+.269*Math.sign(c)*pow(abs(c),.69)*(1-.387*b)*(1+bend),.764+.492*b*(1-.156*v*v)+.02*b*cos(4*t),
       z+.554*v*(1+.101*b-.069*sin(b*PI))]
  }
  for(let i=0;i<30;i++){
   const a=i*TAU/30,t=(i+1)*TAU/30;
   for(let j=0;j<4;j++){
    const u=j*.25,v=u+.25;
    m.face(bag(a,u),bag(t,u),bag(t,v),bag(a,v),j===0?heel:abs(sin(a))>.866?saddle:0xbaa484,j===0?wood:fabric)
   }
   m.face(bag(a,1),bag(t,1),[x,1.26,z],[x,1.26,z],heel,fabric)
  }
  m.pole([x,1.24,z-.532],[x,1.24,z+.533],.014,copper,metal,7);
  for(let k of sides){
   for(let j of sides){
    const p=z+.248*j;
    beam(m,[x+.262*k,.802,p],[x+.161*k,1.222,p],.035,.071,heel,fabric);
    m.pole([x+.186*k,1.176,p-.042],[x+.186*k,1.176,p+.042],.021,gold,metal,7)
   }
   m.pipe([[x+.165*k,1.201,z-.252],[x+.115*k,1.468,z-.186],[x+.111*k,1.509,z+.095],[x+.165*k,1.204,z+.247]],.024,heel,fabric,7,14)
  }
  m.panel(x+.227,1.06,z-.194,.023,.167,.094,0xe6c192,fabric,0,[.186,0,.137]);
  // A lit niche over a folded travel case. Its runner sits under the flap.
  const u=-5.112;
  m.panel(u,1.231,-4.773,1.132,.061,.477,teak,wood);
  l.panel(u,1.273,-4.953,1.012,.018,.035,warm,light);
  oval(m,u,1.319,-4.794,.741,.919,.397,.109,0x476775,metal,5);
  for(let j=-4;j<=4;j++)m.panel(u+j*.063,1.776,-4.588,.027,.784,.024,0x789699,metal);
  for(let k of sides){
   m.pole([u+.128*k,2.222,-4.826],[u+.128*k,2.518,-4.826],.018,silver,metal,8);
   m.pole([u+.263*k,1.318,-4.841],[u+.263*k,1.318,-4.668],.056,ink,mat,9);
   m.panel(u+.213*k,1.793,-4.572,.039,.909,.032,saddle,fabric)
  }
  m.pole([u-.148,2.518,-4.826],[u+.148,2.518,-4.826],.033,heel,wood,9);
  for(let j=0;j<2;j++)for(let k of sides){
   const h=-8.888+j*1.222+.154*k,t=-4.737;
   oval(m,h,.241,t,.215,.055,.466,.101,heel,wood,4);
   oval(m,h,.296,t,.197,.022,.454,.089,j?linen:saddle,fabric,4);
   for(let i=0;i<8;i++){
    const loop=(n,v)=>[h+.098*cos(n*PI/8),.309+.091*sin(n*PI/8),t+.116+v];
    m.face(loop(i,0),loop(i+1,0),loop(i+1,-.129),loop(i,-.129),j?blue:pearl,fabric)
   }
  }
  for(let i=0;i<3;i++){
   const xx=-6.41-.018*i;
   m.panel(xx,.331+.18*i,-4.776,.868,.152,.412,i%2?linen:0x819597,fabric,.042);
   m.panel(xx,.417+.18*i,-4.773,.878,.024,.428,0x937452,wood)
  }
  // Tall, scalloped oak-backed peg rail with a hanging folded sun hat.
  m.panel(-9.555,1.708,-2.401,.108,3.249,4.172,0xd0ba97,wood);
  for(let j=-1;j<=1;j++){
   const a=-2.426+j*1.209;
   m.panel(-9.473,1.749,a,.074,2.937,1.138,0xb5b6a7,fabric);
   m.panel(-9.379,2.966,a,.162,.105,1.14,teak,wood);
   l.panel(-9.356,2.906,a,.059,.016,1.068,warm,light);
   m.pole([-9.463,2.203,a],[-9.23,2.24,a],.045,copper,metal,12);
   m.disc(-9.224,2.24,a,.039,.141,gold,metal,12)
  }
  for(let [r,h,dx,c] of [[.445,.046,.047,0xd2ac71],[.239,.179,.137,0xe8cb95],[.241,.063,.116,ink]]){
   m.pole([-9.401+dx-h*.5,2.049,-2.44],[-9.401+dx+h*.5,2.049,-2.44],r,c,fabric,26)
  }
  for(let r of [.308,.357,.412])m.hoop(-9.328,2.049,-2.44,r,.005,0xb48d54,fabric,'x',23);
  for(let i=0;i<4;i++)m.panel(-9.32+.014*i,1.479,-3.616+.059*i,.064,1.379,.109,i%2?linen:blue,fabric,0,[0,0,.044]);
  m.panel(-9.31,.267,-2.571,.381,.416,3.625,teak,wood);
  l.panel(-9.093,.107,-2.571,.018,.022,3.557,warm,light);
  for(let j of [-1,0,1]){
   const xx=-7.422+j*1.279;
   m.panel(xx,3.251,-3.247,1.238,.122,1.487,0xe9e1d2,mat);
   m.disc(xx,3.177,-3.821,.081,.032,deep,metal,12);
   l.disc(xx,3.157,-3.821,.059,.018,warm,light,12)
  }
 }
 function bathHardware(m,l){
  // The tray is perpendicular to the edge of the tub. It bears on both lips.
  const u=9.258,v=-1.731;
  m.panel(u,1.196,v,.431,.071,1.354,teak,wood);
  for(let k of sides){
   m.panel(u+.114,1.352,v+k*.628,.211,.283,.044,oakSpa,wood);
   m.panel(u+.094,1.972,v+k*.627,.184,.055,.056,copper,metal)
  }
  m.panel(u,2.011,v,.417,.051,1.347,teak,wood);
  l.panel(u-.156,1.968,v,.025,.023,1.189,warm,light);
  for(let j=0;j<3;j++){
   const z=v-.406+j*.221;
   decanter(m,u,1.237,z,j===1?0x896443:0x427070);
   m.pole([u,1.528,z],[u,1.587,z],.013,gold,metal,6);
   m.pole([u,1.587,z],[u-.083,1.587,z],.012,gold,metal,6)
  }
  for(let j=0;j<3;j++){
   const z=v+.295+(j%2)*.227,h=1.357+(j===2?.196:0);
   m.pole([u-.161,h,z],[u+.158,h,z],.111,j===1?sky:linen,fabric,14);
   m.pole([u-.171,h,z],[u-.163,h,z],.061,j===1?blue:0xbaa88e,fabric,11)
  }
  // Proper riser loop and rail posts below the hand shower.
  m.pipe([[9.173,1.016,-5.099],[9.232,.593,-4.948],[9.404,.657,-4.887],[9.397,1.373,-5.179],[9.397,1.77,-5.113]],.016,silver,metal,6,22);
  m.pole([9.399,1.619,-5.15],[9.397,1.917,-5.041],.029,copper,metal,8);
  m.pole([9.397,1.894,-5.053],[9.397,1.926,-4.974],.079,gold,metal,16);
  m.panel(6.63,1.382,-5.232,.415,.196,.063,copper,metal);
  for(let i of sides)m.panel(6.63+i*.071,1.382,-5.196,.126,.113,.027,silver,metal);
  m.pole([7.557,.768,-4.365],[7.508,.768,-4.365],.036,gold,metal,9);
  m.pole([7.501,.766,-4.493],[7.501,.766,-4.233],.119,linen,fabric,16);
  m.panel(7.387,.668,-4.363,.012,.229,.247,pearl,fabric);
  m.panel(4.175,.943,-4.483,.454,.066,.15,walnut,wood);
  for(let i of sides)turned(m,4.174+.106*i,.975,-4.481,[[.045,0],[.052,.133],[.044,.135],[.041,.114]],ice,mat,12);
  for(let i of [-1,0,1])m.pole([4.095+.032*i,1.018,-4.481],[4.066+.059*i,1.286,-4.477],.008,i?ocean:teak,wood,5);
  // Nosing and seal frame on the shower glass.
  for(let u of [5.76,7.652]){
   m.panel(u,1.241,-4.382,.114,.039,1.889,pearl,mat);
   m.panel(u,3.162,-4.382,.087,.043,1.883,copper,metal)
  }
 }
 const oakSpa=0x9c7857;
 function wetRoom(m,l,r){
  const [base,oak,accent,tile,trim]=series[r.n-1];
  const flank=[mat,wood,mat,fabric][r.style];
  // Long wall: ceramic base, sealed panel field, shadow joints and a
  // recessed, fluted niche. Nothing projects into the shower opening.
  m.panel(9.592,1.654,-2.733,.091,3.279,5.054,base,mat);
  m.panel(9.527,.547,-2.714,.059,1.051,5.018,tile,mat);
  m.panel(9.497,1.092,-2.714,.092,.059,5.031,trim,metal);
  const depth=2.493;
  m.panel(9.508,1.852,-1.72,.079,1.449,depth,accent,flank);
  for(let i of sides){
   m.panel(9.451,1.874,-1.72+i*depth*.5,.128,1.556,.084,oak,wood);
   m.panel(9.463,1.87,-1.72+i*.745,.127,1.469,.049,trim,metal)
  }
  m.panel(9.456,2.615,-1.722,.139,.108,2.614,oak,wood);
  l.panel(9.401,2.546,-1.722,.036,.025,2.396,warm,light);
  for(let j=0;j<7+r.tier*3;j++){
   const z=-5.104+j*1.896/(7+r.tier*3);
   m.panel(9.529,2.043,z,.044,1.892,.076,r.style===1?tile:base,mat);
   m.panel(9.502,2.071,z+.041,.009,1.935,.009,trim,metal)
  }
  // Behind the mirrors the glazed zone terminates just above the spouts.
  m.panel(6.09,1.671,-5.291,6.97,3.235,.026,base,mat);
  m.panel(4.184,1.981,-5.273,2.904,2.386,.019,tile,mat);
  for(let j=0;j<11;j++){
   const x=5.951+.319*j;
   m.panel(x,1.669,-5.251,.309,3.157,.039,j<5?accent:tile,mat)
  }
  m.panel(6.202,3.13,-5.173,6.951,.126,.211,oak,wood);
  l.panel(6.149,3.052,-5.127,6.858,.041,.041,warm,light);
  m.panel(9.467,3.192,-2.701,.199,.213,4.915,oak,wood);
  l.panel(9.381,3.069,-2.701,.024,.029,4.709,warm,light);
  for(let k of sides){
   m.panel(7.562+k*.98,3.236,-1.586,.081,.153,2.058,trim,metal);
   l.panel(7.562+k*.98,3.153,-1.586,.046,.014,1.971,warm,light)
  }
  for(let j=0;j<6;j++){
   const x=6.928+.258*j;
   m.panel(x,3.253,-1.574,.187,.123,2.101,oak,wood)
  }
  // A dry mat and its weighted ends, plus a sealed wood threshold.
  m.panel(6.082,.049,-2.756,2.924,.011,.735,base,fabric);
  for(let k of sides){
   m.panel(6.082+k*1.293,.056,-2.756,.022,.004,.696,accent,fabric);
   m.panel(6.082+k*1.349,.056,-2.756,.015,.004,.696,oak,fabric)
  }
  m.panel(3.723,.049,-.202,1.222,.014,.091,oak,wood);
  m.panel(-6.339,.031,-2.948,3.677,.013,1.488,tile,fabric);
  for(let k of sides)m.panel(-6.339,.039,-2.948+.677*k,3.586,.004,.026,base,fabric);
  m.panel(-6.384,3.205,-4.451,6.429,.108,.12,oak,wood);
  l.panel(-6.384,3.142,-4.453,6.363,.026,.065,warm,light);
  solid(9.273,r.y+1.158,-1.731,.481,.936,1.358);
  solid(-8.753,r.y+.716,-2.811,.643,.793,1.203);
  solid(-9.338,r.y,-2.571,.488,2.647,3.713);
  solid(-6.774,r.y+3.11,-3.661,5.523,.192,1.684);
  solid(7.553,r.y+3.143,-1.58,2.141,.159,2.101)
 }

 // The leaf retracts into the panel behind the artwork. The opposing
 // linen wall remains between the salon and both mirrors with the door open.
 const reed45=finish(plain,'压花乳玻璃');
 reed45.transparent=true;reed45.opacity=.734;reed45.depthWrite=false;
 reed45.forceSinglePass=true;reed45.shininess=34;reed45.specular.setHex(0x6d665b);
 const bathAxis45=3.727,pass45=1.195,doorZ45=-.111;
 function reeded45(m,x,y,z,w,h,d,tone,count){
  const left=x-w/2,step=w/count;
  // Each pair meets at its curved ridge. A single optical surface keeps
  // the oblique view diffuse, without stacking transparent back faces.
  for(let i=0;i<count;i++){
   const a=left+i*step;
   for(let j=0;j<3;j++){
    const u=a+step*j/3,v=a+step*(j+1)/3;
    ribbon(m,[u,z+d*sin(j*PI/3)],[v,z+d*sin((j+1)*PI/3)],y,y+h,tone,reed45)
   }
  }
 }
 function bathReturn45(m,l){
  // Solid to above the lit mirrors, with high borrowed light. The side
  // return forms a second corner to cut the view across the bathing area.
  m.panel(3.808,1.381,-2.193,2.238,2.69,.138,0xd9d1bc,mat);
  m.panel(3.812,.112,-2.187,2.261,.136,.164,walnut,wood);
  m.panel(3.814,3.234,-2.192,2.253,.153,.139,pearl,mat);
  for(let x of [2.742,4.885]){
   m.panel(x,1.699,-2.187,.097,3.223,.18,teak,wood);
   m.panel(x,1.381,-2.091,.021,2.66,.024,gold,metal)
  }
  m.panel(3.813,2.722,-2.196,2.227,.087,.165,teak,wood);
  reeded45(m,3.815,2.743,-2.19,2.055,.426,.012,linen,22);
  m.panel(3.82,2.654,-2.091,2.029,.089,.163,walnut,wood);
  l.panel(3.82,2.603,-2.053,1.977,.019,.042,warm,light);
  // The towels face the washstand. Recessed backing, brackets and a
  // separate rail keep the fabric hung clear of the dry walk.
  for(let x of [3.012,4.462])m.pole([x,1.352,-2.242],[x,1.352,-2.389],.021,copper,metal,8);
  m.pole([2.979,1.352,-2.396],[4.491,1.352,-2.396],.019,gold,metal,9);
  for(let j=0;j<2;j++){
   const a=3.393+j*.66;
   m.panel(a,1.066,-2.37,.491,.576,.021,linen,fabric);
   const q=(i,t)=>{
    const u=i/20,v=t/13;
    const end=.645+.026*sin(5.3*u+.43*j)+.009*cos(18*u);
    const h=1.353-v*(1.353-end);
    return [a+(u-.5)*(.512-.038*v),h,-2.429-.018*cos(7.8*PI*u+j+.57*v)-.032*v*v]
   };
   for(let i=0;i<20;i++){
    for(let t=0;t<13;t++){
     m.face(q(i,t),q(i+1,t),q(i+1,t+1),q(i,t+1),t===11?(j?sky:pale):linen,fabric)
    }
    m.face(q(i,0),q(i+1,0),[q(i+1,0)[0],1.387,-2.374],[q(i,0)[0],1.387,-2.374],pearl,fabric)
   }
  }
  // Right inner cheek; its rounded end can be seen from the bath.
  m.panel(4.546,1.658,-.551,.366,3.275,.646,teak,wood);
  m.panel(4.347,1.67,-.554,.041,3.236,.668,0xe9dfce,mat);
  m.panel(4.745,1.58,-.564,.023,3.07,.619,walnut,wood);
  oval(m,4.537,.046,-.872,.427,3.209,.242,.116,0xd3bc9b,wood,6);
  for(let y of [.134,3.182])oval(m,4.537,y,-.872,.438,.037,.255,.12,copper,metal,6);
  // WC wing is visually separate from the shower and accessible along
  // the dry side of the bath. Frit is backed by a solid privacy apron.
  m.panel(6.085,1.063,-3.453,.685,2.031,.089,0xb2c0b5,mat);
  for(let x of [5.785,6.41])m.panel(x,1.566,-3.445,.064,3.018,.102,copper,metal);
  reeded45(m,6.093,2.053,-3.45,.612,.973,.013,ice,12);
  m.panel(6.094,3.038,-3.452,.686,.067,.114,copper,metal);
  m.panel(6.094,2.058,-3.441,.686,.043,.115,teak,wood);
  m.panel(5.769,1.662,-4.39,.081,.93,1.851,0xb2c0b5,mat);
  // Head rail and a recessed mat-black track across the full pocket.
  m.panel(4.364,2.287,doorZ45,2.524,.041,.124,deep,metal);
  m.panel(3.727,.048,-.103,1.243,.012,.011,bronze45,metal)
 }
 const bronze45=0xae8554;
 // The mobile skin is shallow enough to clear both faces of the pocket.
 // Jamb positions follow the original survey. Nothing swings into the room.
 function bathAssembly45(m,l,r){
  const y=r.y,[base,oak,accent,tile,trim]=series[r.n-1];
  const slot=group('盥洗过厅 · 侧移隔扇',r.near,bathAxis45,0,doorZ45);
  const leaf=model(slot,false),side=r.style,w=1.258;
  function bar(x,h,W,H,D,c,f,z=0){leaf.panel(x,h,z,W,H,D,c,f)}
  for(let s of sides){
   bar(.593*s,1.157,.072,2.211,.07,oak,wood);
   for(let k of sides)bar(.561*s,1.171,.011,2.113,.009,trim,metal,.037*k)
  }
  bar(0,.355,1.132,.6,.063,accent,wood);
  bar(0,.086,w,.067,.072,trim,metal);
  bar(0,2.2,1.169,.111,.068,oak,wood);
  for(let h of [.653,2.111])bar(0,h,1.189,.059,.072,oak,wood);
  const paneTone=[0xc9d5c2,0xb6cfd4,0xd9ded1,0xe9d4c6][side];
  reeded45(leaf,0,.681,-.012,1.122,1.414,.017,paneTone,side===3?27:19);
  // Grouped glazing beads and the recessed pull are on both sides.
  for(let k of sides){
   const f=.038*k;
   bar(-.493,1.109,.097,.453,.012,trim,metal,f);
   bar(-.493,1.109,.054,.379,.005,deep,mat,f+.008*k);
   bar(-.473,1.109,.011,.379,.006,base,metal,f+.011*k);
   bar(0,.596,1.13,.011,.007,trim,metal,f);
   bar(0,2.174,1.15,.013,.007,trim,metal,f);
   for(let x of [-.428,.438])bar(x,1.383,.024,1.419,.019,trim,metal,f*.66);
   if(side===0||side===2){
    for(let j=0;j<3;j++){
     const h=side===0?1.819+.057*j:.774+.063*j;
     bar(0,h,1.114,j===1?.029:.011,.012,j===1?oak:trim,j===1?wood:metal,f*.78)
    }
   }else{
    const n=side===1?6:4;
    for(let j=0;j<n;j++){
     const a=(j+.5)*PI/n;
     const x=.383*cos(a);
     const t=side===1?1:-1;
     beam(leaf,[x,1.349+t*.724,.026*k],[x*.129,1.349+t*.261,.026*k],.013,.014,trim,metal)
    }
   }
  }
  leaf.end();
  // Different inlaid cloth fields sit on the dry wall behind the glass.
  m.panel(3.812,1.389,-2.104,1.949,2.332,.035,accent,r.style%2?fabric:mat);
  for(let x of [2.884,4.74]){
   m.panel(x,1.382,-2.076,.044,2.35,.045,oak,wood);
   l.panel(x,1.384,-2.05,.011,2.262,.009,warm,light)
  }
  // A backlit shallow linen niche, behind the reeded door. The two
  // courses of folded fabric face the basin on the reverse of this wall.
  const span=r.tier?.869:.777;
  for(let j=-6;j<=6;j++){
   const u=3.81+.133*j,t=j/6;
   const top=2.199+.239*sqrt(max(0,1-t*t)),bottom=1.073;
   m.panel(u,(top+bottom)/2,-2.081,.127,top-bottom,.047,
     j%2?oak:tile,r.style%2?wood:fabric);
   if(j%2===0)m.panel(u-.057,(top+bottom)/2,-2.054,.011,top-bottom,.014,trim,metal)
  }
  const line=(i,d=0)=>{
   const a=i*PI/28;return [3.812+(span+.014+d)*cos(a),2.186+(.259+d)*sin(a),-2.038]
  };
  for(let i=0;i<28;i++){
   beam(m,line(i),line(i+1),.021,.024,trim,metal);
   l.face(line(i,-.033),line(i+1,-.033),line(i+1,-.017),line(i,-.017),warm,light)
  }
  for(let k of sides)m.panel(3.812+k*(span+.014),1.604,-2.048,.022,1.169,.023,trim,metal);
  m.panel(3.804,.933,-2.017,1.691,.095,.211,oak,wood);
  l.panel(3.804,.874,-1.966,1.588,.021,.037,warm,light);
  const vase=3.493+.141*r.tier;
  turned(m,vase,.981,-1.999,[[.062,0],[.079,.088],[.059,.191],[.027,.287],[.017,.282]],base,mat,13);
  // Narrow ceramic bottle and branches fit entirely within the recess depth.
  for(let j=-1;j<=1;j++){
   const u=vase+.212*j,h=1.979-.127*j*j+.073*sin(1.231*r.n+j);
   const path=t=>[vase+(u-vase)*t*t+.037*sin(2.781*t+j)*t,1.223+(h-1.223)*t,-1.993+.012*sin(3.11*t+j)];
   for(let i=0;i<6;i++)beam(m,path(i/6),path((i+1)/6),.007,.009,0x48624a,mat);
   for(let k=1;k<=5;k++){
    const [x,y,z]=path(.313+.115*k),a=k%2===0?-1:1;
    const e=[x+.136*a,y+.083,z+.026];
    m.face([x,y,z],[x+.048*a,y+.061,z],e,[x+.082*a,y+.023,z+.031],k%2?0x618066:0x9ba681,mat)
   }
   if((r.n+j)%3!==0)for(let t=0;t<6;t++){
    const [x,y,z]=path(1),petal=(a,u)=>[x+.069*u*sin(a),y+.063*u*cos(a),z+.021*u];
    m.face([x,y,z],petal(t-.521,.654),petal(t,1),petal(t+.513,.642),t%2?0xe7bf9c:linen,fabric)
   }
  }
  for(let j=0;j<2;j++){
   const u=4.168+j*.173,h=.148+.051*j;
   turned(m,u,.981,-2.002,[[.047,0],[.066,.032],[.064,h-.02],[.038,h],[.021,h+.011]],j?tile:base,mat,11);
   m.disc(u,1.019+h,-2.002,.026,.041,trim,metal,10)
  }

  // A continuous top rail and an inset fanlight replace the blank fascia.
  const lintel=r.style===1?tile:oak;
  m.panel(3.739,2.82,.033,2.424,.921,.084,lintel,wood);
  for(let k of sides)m.panel(3.731+1.116*k,2.832,.097,.134,.883,.082,accent,wood);
  m.panel(3.731,2.858,.084,2.097,.574,.036,base,fabric);
  for(let j=-7;j<=7;j++)m.panel(3.731+j*.133,2.863,.122,.027,.565,.051,oak,wood,0,[0,.314*sin(r.n*.34),0]);
  m.panel(3.731,2.524,.109,2.184,.057,.127,trim,metal);
  l.panel(3.731,2.486,.135,1.934,.023,.029,warm,light);
  m.panel(3.731,3.207,.106,2.163,.067,.121,oak,wood);
  for(let x of [3.092,4.364])m.panel(x,1.188,.009,.057,2.316,.057,trim,metal);
  const block45=solid(bathAxis45,y,-.111,pass45,2.274,.092,0,'door');
  solid(3.811,y,-2.193,2.242,3.287,.188,0,'partition');
  solid(3.822,y+.596,-2.338,1.641,.839,.281);
  solid(3.804,y+.861,-2.015,1.691,1.293,.229);
  solid(4.54,y,-.594,.425,3.263,.799,0,'partition');
  solid(6.087,y,-3.45,.697,3.069,.111,0,'partition');
  r.vestibule45={slot,block45,fraction:0,wait:0}
 }
 function slideBath45(r,dt){
  const a=r.vestibule45;
  if(!a.fraction&&abs(P.y-r.y)>1.395&&(!state.peer||abs(state.peer.y-r.y)>1.395))return false;
  // The grid keeps the original aperture cells. The occupied width only
  // shrinks within them. The pocket itself belongs to the permanent wall.
  const inRange=who=>{
   if(!who||abs(who.y-r.y)>1.395)return false;
   const x=abs(who.x-X-bathAxis45),z=who.z-Z-doorZ45;
   return x<1.063&&z> -1.873&&z<2.082
  };
  const crossing=who=>who&&abs(who.y-r.y)<1.38&&abs(who.x-X-bathAxis45)<.89&&abs(who.z-Z-doorZ45)<.372;
  const close=crossing(P)||crossing(state.peer);
  const request=close||inRange(P)||inRange(state.peer);
  if(!request&&a.fraction===0)return false;
  a.wait=request?.53:max(0,a.wait-dt);
  const open=request||a.wait>0;
  if(open&&a.fraction===1)return true;
  // At normal walking speed the gates have already cleared the jamb
  // before the shoulder reaches it. A running guest can reverse the slide.
  const rate=4.083+min(2.25,max(0,(state.speed-7.35)*.35));
  a.fraction=close?1:clamp(a.fraction+dt*(open?rate:-2.019),0,1);
  const t=a.fraction*a.fraction*(3-2*a.fraction),shift=t*1.281;
  a.slot.position.x=bathAxis45+shift;
  const cut=clamp(shift-(1.258-pass45)*.5,0,pass45);
  a.block45.x=X+bathAxis45+cut*.5;
  a.block45.w=(pass45-cut)*.5;
  a.block45.top=r.y+(cut>=pass45?.001:2.274);
  return a.fraction>0||open
 }

 function vanity(m,l){
  bathReturn45(m,l);
  // Separate shower, WC and double vanity. The oval bath has a hollow bowl.
  m.panel(6.174,.024,-2.676,7.095,.042,5.21,0xd7d8ce,mat);
  m.panel(2.622,1.95,-2.682,.165,3.9,5.265,pearl,stone);
  // Two skins separated by the actual swept volume of the pocket leaf.
  for(let z of [-.1975,-.0245])m.panel(5.29,1.95,z,.978,3.9,.039,ink,wood);
  m.panel(7.773,1.95,-.114,3.992,3.9,.21,ink,wood);
  for(let j=0;j<9;j++){
   const u=5.15+.526*j;
   m.panel(u,1.924,-.241,.035,3.842,.093,copper,metal)
  }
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
  m.panel(4.173,.85,-4.878,2.846,.113,.899,0xe8e2d4,mat,.043);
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
  // Retain the original clear width and approach from the central aisle.
  m.panel(3.731,2.817,-.11,2.317,.944,.196,0xe8dec9,stone);
  m.panel(3.731,2.34,-.11,2.311,.077,.201,walnut,wood);
  l.panel(3.731,2.295,-.168,1.34,.019,.021,warm,light);
  for(let k of sides){
   const x=3.727+k*.827;
   if(k<0)m.panel(x,1.188,-.111,.459,2.322,.185,teak,wood);
   else for(let z of [-.188,-.034])m.panel(x,1.188,z,.459,2.322,.031,teak,wood);
   for(let i=-2;i<=2;i++)m.panel(x+.087*i,1.188,.003,.032,2.317,.042,walnut,wood)
  }
  // Frameless shower and the translucent side of the WC compartment.
  for(let a of [5.76,7.652]){
   m.panel(a,1.597,-4.382,.05,3.144,1.87,sky,glass);
   m.panel(a,.62,-4.382,.069,1.24,1.87,0xb9c7bf,mat);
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
 // Terry robes hang from the actual hanger shoulders. Local y is measured
 // from the lower hem. A shawl collar frames the crossing waist band.
 function robe(m,x,z,n){
  const c=n%2?0xf6eddd:0xabbfbd,trim=n%2?0xb5c6c7:0xdad4bf;
  const pos=(a,h,dx,depth)=>{
    const r=.008*cos(5*a+n)+.005*sin(8*a+n+h);
    return [x+(dx+r)*cos(a),1.083+h+.017*sin(a*2+n)*(1-h*.72),z+(depth+r)*sin(a)]
  };
  const rows=[[0,.118,.259],[.063,.118,.258],[.654,.089,.21],[.734,.092,.219],[1.123,.104,.312],[1.219,.064,.299],[1.344,.057,.096]];
  for(let i=0;i<16;i++){
   const a=TAU*i/16,b=a+TAU/16;
   for(let j=0;j<6;j++){
    const r=rows[j],t=rows[j+1];
    m.face(pos(a,...r),pos(b,...r),pos(b,...t),pos(a,...t),j===2?trim:c,fabric)
   }
  }
  for(const k of sides){
   m.pole([x,2.243,z+k*.249],[x-.015,1.697,z+k*.312],.084,c,fabric,8);
   m.pole([x-.016,1.718,z+k*.31],[x-.017,1.633,z+k*.315],.085,trim,fabric,8);
   beam(m,[x-.063,2.399,z+k*.112],[x-.107,1.81,z-k*.057],.048,.034,trim,fabric)
  }
  m.pole([x-.114,1.763,z],[x-.115,1.457,z+.066],.023,trim,fabric,5)
 }
 function essentials(m,l){
  for(let j=0;j<3;j++)decanter(m,1.583,.974,-1.889-.154*j,j===1?0x557286:0x7a978c);
  m.panel(1.584,1.193,-2.513,.148,.033,.148,deep,mat);
  for(let j=0;j<4;j++)m.panel(1.402,.997,-2.59+j*.067,.186,.009,.019,deep,metal);
  m.disc(1.439,1.051,-2.49,.056,.104,linen,mat,12);
  m.disc(1.439,1.104,-2.49,.047,.004,walnut,mat,12);
  m.pipe([[1.439,1.093,-2.441],[1.439,1.087,-2.396],[1.439,1.037,-2.396],[1.439,1.027,-2.447]],.009,linen,mat,6,8);
  for(let j=0;j<3;j++){
   const v=-2.898-.145*j;
   m.disc(1.616,1.058,v,.061,.167,j===1?linen:0x537280,mat,12);
   m.disc(1.616,1.151,v,.063,.017,copper,metal,12)
  }
  // Full-height wardrobe: spare pillows, two luggage trays and an edge-lit
  // changing mirror at the end of the bench.
  for(let j=0;j<3;j++){
   const x=-8.812+1.192*j;
   for(let k=0;k<2;k++)cushion(m,x,3.014+.234*k,-4.786,.996,.268,.617,linen,.016,0,.042,j+k)
  }
  for(let j=0;j<2;j++){
   const x=-4.327-j*1.217;
   m.panel(x,.486,-4.609,1.096,.531,.222,teak,wood);
   m.panel(x,.603,-4.493,.304,.025,.047,gold,metal)
  }
  m.panel(-3.817,1.599,-.241,1.065,2.604,.065,walnut,wood);
  m.panel(-3.817,1.599,-.281,.957,2.519,.038,0x96b2bb,metal);
  for(let k of sides)l.panel(-3.817+.493*k,1.599,-.306,.018,2.484,.013,warm,light);
  for(let k=0;k<3;k++){
   const x=-4.993+.262*k;
   m.panel(x,1.029,-4.765,.216,.224,.432,k?0xb9a188:blue,fabric);
   m.panel(x,1.062,-4.537,.098,.034,.018,gold,metal)
  }
  m.panel(-8.758,.736,-2.776,.636,.042,1.346,walnut,wood);
  for(let k of sides)m.panel(-8.758,.782,-2.776+.657*k,.666,.061,.028,teak,wood);
  // Shower grate, shutoff valves, pump bottles and folded bath sheets.
  m.panel(8.716,.092,-4.909,1.426,.009,.134,ink,metal);
  for(let j=-9;j<=9;j++)m.panel(8.716+.074*j,.099,-4.909,.027,.01,.127,silver,metal);
  for(let k of sides)m.pole([8.838+k*.238,1.079,-5.169],[8.838+k*.238,1.079,-5.074],.051,gold,metal,12);
  m.panel(7.846,1.302,-4.668,.326,.051,.953,teak,wood);
  for(let j=0;j<3;j++){
   const v=-4.94+.251*j;
   decanter(m,7.853,1.331,v,[0x926140,0x425c61,0x846950][j]);
   m.pole([7.853,1.621,v],[7.853,1.688,v],.012,copper,metal,6);
   m.pole([7.853,1.688,v],[7.914,1.688,v],.011,gold,metal,6)
  }
  for(let i=0;i<2;i++){
   m.pole([3.621+i*.384,.218,-4.991],[3.621+i*.384,.218,-4.596],.116,i?pale:linen,fabric,14);
   m.pole([3.621+i*.384,.218,-4.606],[3.621+i*.384,.218,-4.585],.055,i?blue:pale,fabric,11)
  }
 }
 // A shaded vestibule on the lift level. A shallow linen cabinet and a
 // different illuminated door reveal on the return side of each gallery.
 // A material schedule tied to each room rather than to the bed type.
 // Base cloth, joinery, lining, wet-glazed panel and the brass trim dye.
 const series=[
  [0xded4bd,0x927551,0x557670,0x639588,0xd3aa73],
  [0xc6d3d3,0x8e7569,0x1d4054,0x30728b,0xafb9b8],
  [0xe1ddcd,0xb59670,0x777e68,0x88a89b,0xc4a47b],
  [0xf1dcc1,0xab775a,0x9e5c46,0x63867c,0xd39d65],
  [0xf0e9db,0xc5a483,0x54848c,0x89bbbd,0xc79c69],
  [0xd2d9dd,0x705b4c,0x344d65,0x456d7b,0xb89369],
  [0xd5d2c9,0x877061,0x273953,0x305675,0xd6b685],
  [0xe4dacb,0x965e4c,0x526958,0x6a877c,0xbe845e],
  [0xd6d5c7,0x88745f,0x415d56,0x66877d,0xc8b696],
  [0xe3dbd4,0xa3877a,0x405376,0x738ba8,0xcfa884],
  [0xeee3cb,0x976949,0xae704f,0x647f7b,0xc99f72],
  [0xe2d7c8,0x6b4d42,0x15494c,0x2a5457,0xcdab78]
 ];
 function landingLining(d,r){
  const [wallTone,oak,accent,tile,inlay]=series[r.n-1],y=r.y,W=r.width;
  const back=r.tier===0?fabric:r.tier===1?mat:wood;
  const under=r.style%2?wood:fabric;
  // Protect the artwork reveal, cabin entrance and sliding guest-room leaf.
  d.panel(-4.036,y+1.949,-11.962,12.819,3.891,.034,wallTone,back);
  d.panel(8.594,y+1.95,-11.962,3.836,3.893,.034,accent,mat);
  for(let s of sides){
   d.panel(s*5.758,y+.336,-11.924,9.348,.652,.054,oak,wood);
   d.panel(s*5.758,y+.694,-11.884,9.348,.052,.103,inlay,metal);
   d.panel(s*5.707,y+.076,-11.893,9.446,.149,.058,0x584538,wood);
   // Only the central span has a horizontal lid. Tapered end pieces
   // are trimmed to the next actual floor profile at the setbacks.
   const limit=profile(r.n).width;
   const a=[s*10.72,-12.331],b=[s*W,-5.5],len=hypot(W-10.72,6.831);
   const normal=[-6.831*s/len,(W-10.72)/len],mid=[(a[0]+b[0])*.5,-8.9155];
   const point=(v,t)=>[mid[0]+normal[0]*t+v*s*normal[1],mid[1]+normal[1]*t-v*s*normal[0]];
   const part=(h,H,v,w,q,t,c,f)=>strip(d,point(v-w/2,q),point(v+w/2,q),h+y,t,H,c,f);
   const width=len-.706;
   part(1.959,3.889,0,width,.239,.031,accent,r.style===3?fabric:mat);
   part(.486,.943,0,width,.265,.043,oak,wood);
   part(.997,.059,0,width,.293,.072,inlay,metal);
   part(3.577,.146,0,width,.301,.196,oak,wood);
   part(3.499,.022,0,width-.124,.352,.039,warm,light);
   for(let i=-5;i<=5;i++){
    const v=i*(width-.131)/10;
    part(2.286,2.501,v,.053,.298,.086,oak,wood)
   }
   // A continuous sculpted wall relief with floor numerals set on an
   // opaque brass-backed panel. All the relief stays in the wall depth.
   const angle=Math.atan2(normal[0],normal[1]);
   part(2.162,1.627,0,width*.54,.344,.049,r.tier===1?oak:wallTone,under);
   const plate=point(0,.382);
   print(d,'抵达 '+r.code,plate[0],y+2.173,plate[1],2.576,1.282,(p,w,h)=>{
    p.scale(w/400,h/200);
    p.fillStyle='#'+accent.toString(16).padStart(6,'0');p.fillRect(0,0,400,200);
    p.strokeStyle='#edce91';p.lineWidth=2;p.strokeRect(11,11,378,178);
    for(let k=0;k<6;k++){
     p.beginPath();p.moveTo(25,142+k*4);p.bezierCurveTo(156,175+k*3,218,100+k*6,375,133+k*4);p.stroke()
    }
    p.fillStyle='#ffefd1';p.font='62px Georgia';p.textAlign='center';p.fillText('0'.repeat(r.floor<10?1:0)+r.floor,200,89);
    p.font='17px Georgia';p.fillText('L A G U N A    /    '+r.code,200,118)
   },angle,0,360);
   for(let t of [-1,1]){
    part(2.156,1.628,width*.265*t,.036,.382,.049,inlay,metal);
    part(2.156,1.469,width*.252*t,.024,.389,.018,warm,light)
   }
   const p1=point(-width*.49,.279),p2=point(width*.49,.279);
   line(p1,p2,.215,y,3.838,'wall');
   // Return towards the sliding door; timber skirting meets a bronze cap.
   const L=W-9.945;
   d.panel(s*(9.945+L/2),y+1.945,-5.727,L,3.873,.046,wallTone,mat);
   d.panel(s*(9.945+L/2),y+.405,-5.786,L,.79,.068,oak,wood);
   d.panel(s*(9.945+L/2),y+.825,-5.835,L,.041,.061,inlay,metal);
   const p=[s*10.04,-11.713],q=[s*(limit-.571),-5.964];
   d.face(pt(p,y+3.872),pt(q,y+3.872),[s*10.04,y+3.872,-5.964],pt(p,y+3.872),0xf2eee4,mat);
   strip(d,p,q,y+3.784,.162,.166,oak,wood);
   strip(d,p,q,y+3.692,.047,.018,warm,light)
  }
  // Floating wash ceiling, pin lights and a broad runner across the lobby.
  d.panel(0,y+3.898,-8.832,20.504,.061,6.249,0xf2eee6,mat);
  d.panel(1.155,y+3.806,-7.477,17.995,.114,2.727,wallTone,mat);
  for(let z of [-6.031,-8.92]){
   d.panel(1.155,y+3.832,z,17.963,.016,.077,warm,light);
   d.panel(1.155,y+3.767,z,17.982,.079,.062,oak,wood)
  }
  for(let i=0;i<7;i++){
   const u=i*2.614-6.419;
   d.disc(u,y+3.735,-7.041,.113,.038,deep,metal,10);
   d.disc(u,y+3.709,-7.041,.081,.017,warm,light,10)
  }
  d.panel(.584,y+.008,-8.489,19.083,.015,2.563,r.style===3?wallTone:tile,fabric);
  for(let k of sides){
   d.panel(.584,y+.016,-8.489+1.154*k,19.083,.004,.031,r.style%2?wallTone:inlay,fabric);
   d.panel(.584,y+.016,-8.489+1.077*k,19.083,.004,.012,wallTone,fabric)
  }
  solid(.026,y+3.694,-7.409,20.119,.249,2.963)
 }

 function readingLanding(m,r){
  landingLining(m,r);
  const y=r.y,timber=plans[r.n-1][7],x=-6.471;
  m.panel(x,y+1.947,-5.761,6.6,3.828,.118,series[r.n-1][0],r.style%2?mat:fabric);
  for(let j=0;j<7;j++){
   const u=x-2.914+j*.973;
   m.panel(u,y+1.938,-5.831,.026,3.741,.044,copper,metal)
  }
  m.panel(x,y+.475,-6.023,5.191,.632,.533,timber,wood);
  m.panel(x,y+.816,-6.027,5.392,.075,.615,pearl,stone);
  m.panel(x,y+.088,-5.969,4.947,.152,.43,walnut,wood);
  m.panel(x,y+.159,-6.197,4.833,.025,.026,warm,light);
  for(let j=-2;j<=2;j++){
   m.panel(x+1.021*j,y+.471,-6.301,1.002,.607,.038,timber,wood);
   m.panel(x+1.021*j,y+.653,-6.332,.262,.029,.034,gold,metal)
  }
  for(let s of sides){
   const u=x+1.958*s;
   m.disc(u,y+.895,-6.057,.195,.082,gold,metal,12);
   m.disc(u,y+1.187,-6.057,.042,.59,timber,wood,10);
   turned(m,u,y+1.398,-6.057,[[.289,0],[.224,.341],[.179,.383]],linen,fabric,14);
   m.disc(u,y+1.421,-6.057,.252,.035,warm,light,14)
  }
  for(let i=0;i<4;i++)m.panel(x-.929,y+.882+.059*i,-6.024,.566,.058,.349,i%2?linen:ocean,fabric,0,[0,i*.094,0]);
  solid(x,y,-6.053,5.361,.867,.612);
  for(let k of sides)m.panel(k*1.695,y+1.831,-5.732,.531,3.662,.071,timber,wood);
  sign(m,8.246,y+1.941,-5.782,2.207,'电 梯　→','L I F T     /     '+r.floor+' F',PI);
  const u=8.303;
  for(let j=-4;j<=4;j++)m.panel(u+j*.439,y+1.959,-5.715,.312,3.838,.041,timber,wood);
  m.panel(u,y+2.923,-5.81,3.76,.052,.139,warm,light);
  solid(u,y,-5.733,3.811,3.856,.1);
  act(-5.874,y,-9.311,'候梯厅 · 休息',()=>sit('月澜 · '+r.floor+' 层阅读台',-6.047+r.tier*.677,y+1.361,-10.745,PI-.451,-.113),1.497,()=>!roomHere())
 }
 function starStudy(p,W,H){
  p.fillStyle='#163e55';p.fillRect(0,0,W,H);p.scale(W/320,H/152);
  for(let j=0;j<68;j++){
   p.fillStyle=j%4?'#fff1d3':'#98becb';p.fillRect(hash(j,9)*320,hash(j,13)*152,1.46,1.46)
  }
  p.strokeStyle='#85a7b4';p.lineWidth=.63;
  for(let r of [23,44,63]){
   p.beginPath();p.arc(98,76,r,0,TAU);p.stroke()
  }
  for(let j=0;j<6;j++){
   const a=j*PI/3;
   p.beginPath();p.moveTo(98,76);p.lineTo(98+65*cos(a),76+65*sin(a));p.stroke()
  }
  p.strokeStyle='#fed489';p.lineWidth=1.27;p.beginPath();
  for(let [x,y] of [[46,50],[69,51],[82,69],[106,68],[122,104],[147,96],[146,64],[106,68]]){
   p.lineTo(x,y);p.fillStyle='#ffe2b6';p.fillRect(x-1.883,y-1.883,3.766,3.766)
  }
  p.stroke();p.fillStyle='#f5e6bd';p.font='15px Georgia';p.fillText('L U N A',199,44);
  for(let i=0;i<4;i++)p.fillRect(198,64+13*i,96-i*i*4,.818)
 }

 const hallSets=[];
 function hotelHall(d,r){
  const u=-6.047+r.tier*.677;
  if(!hallSets[r.tier]){
   const q=model(new T.Group(),false);
   hallDetails(q,r.tier);hallSets[r.tier]=q.end()
  }
  const bay=hallSets[r.tier].clone();bay.name='月澜 · 候梯阅读台';
  bay.position.y=r.y;d.parent.add(bay);
  solid(u,r.y,-10.929,3.874,.611,1.22);
  solid(u+2.576,r.y,-10.929,.736,1.053,.741)
 }
 function hallDetails(d,k){
  const y=0;
  // A small reading bay, clear of both the elevator and entrance portal.
  const x=-6.047+k*.677,z=-10.929;
  d.panel(x,y+.18,z,3.721,.325,1.04,walnut,wood);
  d.panel(x,y+.374,z,3.867,.084,1.221,teak,wood);
  for(let i of sides){
   cushion(d,x+i*.932,y+.486,z,1.84,.219,1.101,i===1?0xb1c5c1:0xd5c8b6,0,.015,0,k+i);
   d.panel(x+i*.986,y+.177,z+.521,1.774,.034,.02,warm,light)
  }

  const u=x+2.576;
  d.disc(u,y+.342,z,.318,.644,0x849897,stone,14);
  d.disc(u,y+.688,z,.388,.059,teak,wood,16);
  turned(d,u,y+.723,z,[[.146,0],[.179,.137],[.044,.381],[.052,.498],[.039,.47]],k%2?ice:ocean,mat,14);
  for(let i=-1;i<=1;i++){
   d.pipe([[u,y+1.171,z],[u+.083*i,y+1.395,z],[u+.21*i,y+1.583,z-.119*i]],.008,0x486244,mat,4,7);
   d.bulb(u+.209*i,y+1.574,z-.119*i,.071,.123,.046,k%2?0xb16a50:0xd5cfb1,fabric,[0,0,-.53*i])
  }

  for(let i=0;i<5;i++){
   const u=-7.933+1.491*i;
   d.panel(u,y+3.848,-10.628,1.342,.172,2.684,i%2?0xc7b7a4:0xc9b193,wood);
   d.disc(u,y+3.752,-11.375,.092,.035,warm,light,10)
  }
 }
 function sunClub(m,d){
  // A pair of framed poolside towel libraries. Slotted hamper below,
  // rolled towels above. Rings face the deck, not the sea.
  for(const k of sides){
   const x=3.81+11.37*k,z=15.604;
   oval(m,x,2.235,z,2.052,.946,.697,.118,0x86644d,wood,4);
   oval(m,x,3.181,z,2.124,.074,.768,.143,pearl,stone,4);
   for(let i=-8;i<=8;i++)m.panel(x+i*.102,2.641,z+.355,.046,.655,.034,teak,wood);
   m.panel(x-.489,3.262,z,.688,.021,.354,deep,mat);
   for(let j=-1;j<=1;j++)for(let i=0;i<(j===1?1:2);i++){
    const u=x+.411+.279*j-.124*i,h=3.392+.234*i;
    d.pole([u,h,z-.217],[u,h,z+.219],.134,i?sky:linen,fabric,17);
    d.pole([u,h,z+.219],[u,h,z+.224],.059,i?blue:pale,fabric,13)
   }
   solid(x,2.235,z,2.105,1.28,.766);
   const u=x+k*1.495;
   m.pole([u,2.235,z],[u,3.734,z],.037,copper,metal,9);
   d.hoop(u,3.159,z+.097,.332,.091,0xdb6944,mat,'z',32);
   for(let r of sides){
    d.pole([u+.331*r,3.073,z+.097],[u+.331*r,3.245,z+.097],.093,ice,mat,12);
    d.pole([u-.076,3.159+.331*r,z+.097],[u+.076,3.159+.331*r,z+.097],.093,ice,mat,12)
   }
   solid(u,2.235,z,.802,1.527,.258)
  }
 }
 function roofGallery(d){
  const y=roof;
  // At the two view benches a compass card is mounted on a turned plinth.
  for(let k of sides){
   const x=k*7.964,z=5.612;
   turned(d,x,y,z,[[.29,0],[.334,.047],[.093,.13],[.074,.806],[.259,.872]],gold,metal,14);
   d.panel(x,y+.933,z,1.176,.061,.722,walnut,wood,0,[.261,0,0]);
   print(d,'观景方向 '+k,x,y+.969,z,1.132,.661,(p,W,H)=>{
    p.fillStyle='#1d3b4e';p.fillRect(0,0,W,H);
    p.scale(W/528,H/308);p.strokeStyle='#89b7bf';p.lineWidth=1;
    for(let i=0;i<4;i++){
     p.beginPath();p.arc(264,277,96+35*i,-PI,0);p.stroke()
    }
    p.strokeStyle='#eed29a';p.fillStyle='#ecd5aa';p.textAlign='center';p.font='18px Georgia';
    for(let j=0;j<=24;j++){
     const a=j*PI/24;
     p.beginPath();p.moveTo(264+185*cos(a),277-185*sin(a));p.lineTo(264+201*cos(a),277-201*sin(a));p.stroke();
     if(j%3===0)p.fillText(String(90+j*7.5),264+224*cos(a),281-224*sin(a))
    }
    p.fillStyle='#fff3cf';p.font='600 25px "PingFang SC",sans-serif';p.fillText('月 牙 湾     /     南 向 观 景',264,39);
    p.font='14px Georgia';p.fillText('S   •   1 8 0 °',264,231)
   },PI,-1.31,448);
   solid(x,y,z,1.19,1.088,.746);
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
   if(i%3)robe(m,x,-4.805,i);
  }
  for(let j=0;j<4;j++)m.panel(-3.861,1.014+.168*j,-4.845,.677,.157,.501,j%2?linen:ice,fabric,.072);
  bench(m,-6.761,0,-1.06,3.57,0x8fa9b0,PI);
  picture(m,-6.621,1.978,-.243,3.8,1.63,9,-1)
 }
 function shared(){
  const g=new T.Group(),ls=group('起居照明',g),m=model(g,false),l=model(ls,false);
  vanity(m,l);closet(m,l);suiteDetail(m,l);
  interiorFit(m,l);essentials(m,l);dressingJoinery(m,l);bathHardware(m,l);
  for(let k of sides){
   m.panel(k*9.519,1.924,2.946,.166,3.846,5.662,teak,wood);
   m.panel(k*9.429,1.62,2.78,.043,1.787,3.24,deep,mat);
   m.panel(k*9.395,1.62,2.78,.035,1.682,3.12,0x274254,metal);
   m.panel(k*9.057,.496,2.78,.624,.404,3.88,teak,wood,.04);
   if(k===-1)plant(m,k*8.915,0,4.99,.88)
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
 // Coordinates are recorded once for both service and collision. The first
 // upholstered piece is the actual seat for this suite's bedside scene.
 // [x,z,width,yaw], then the table, activity and fabric, rug, joinery.
 const plans=[
  ['晨茶', [5.713,1.28,3.12,0], [7.87,3.04,1.15,-1.23], [5.41,3.06], 'tea', 0x699e9d,0xd5c5aa,0xbb9269],
  ['航海棋', [6.807,1.34,2.57,-.25], [4.783,2.839,1.6,1.654], [6.243,2.721], 'go', 0x395777,0xb2c4c8,0x83573c],
  ['潮声书室', [7.633,2.52,2.87,-1.25], [4.96,1.29,1.32,.61], [6.13,2.57], 'books', 0xc09c78,0x77989a,0x6e5240],
  ['双人早午餐', [5.18,1.21,1.71,.22], [7.71,2.86,1.29,-1.4], [5.91,2.69], 'dine', 0x306d73,0xc5cabe,0x947356],
  ['湾畔画室', [5.44,1.48,2.52,.32], [7.75,2.71,2.13,-1.46], [5.92,3.04], 'ink', 0x89a9b0,0xcdbfab,0x806348],
  ['帆影小聚', [6.42,1.1,3.22,0], [7.91,3.43,2.41,-1.57], [6.12,2.98], 'tea', 0xb69e86,0x7b98ae,0xb07d59],
  ['观星笔记', [5.46,1.27,2.63,-.03], [7.86,2.08,1.51,-1.14], [5.42,2.99], 'chart', 0x57898d,0xc5c0b7,0xa88f72],
  ['日落棋局', [4.892,2.4,1.96,1.06], [7.67,3.51,1.77,-1.94], [6.329,2.87], 'go', 0x34667d,0xcdbaa3,0x715649],
  ['云间茶会', [5.943,1.14,3.57,.043], [7.81,3.69,1.56,-1.97], [5.67,3.12], 'tea', 0x668495,0xd4cebe,0x896448],
  ['长桌写生', [7.76,2.15,2.39,-1.32], [4.99,1.49,1.27,.58], [6.25,2.69], 'ink', 0xc8b394,0x7d929e,0x9e7e61],
  ['阅海长榻', [6.13,1.61,3.86,-.18], [7.45,4.13,1.35,-2.41], [5.36,3.28], 'books', 0x9fb5b8,0xb9987e,0x78543e],
  ['月下私宴', [6.73,1.14,2.83,-.14], [7.622,3.81,1.93,-2.22], [6.14,2.77], 'dine', 0x285364,0xd2c5b2,0x745444]
 ];
 // The seat half-axis also encodes half-width. Upload once, without
 // sampling a light map or tracking moving cameras.
 const lampSeats45={value:plans.map(row=>new V(row[3][0],row[3][1],row[4]==='dine'?1.167:row[4]==='books'?.871:1))};
 const seatAxes={value:plans.flatMap(row=>row.slice(1,3).map(([x,z,w,a])=>
    new T.Vector4(x,z,w*.5*cos(a),-w*.5*sin(a))))};

 // Turned ash feet bear on the rug. The inner plinth follows the curve
 // below the upholstery and never sticks through an arm or seat cushion.
 function upholsteredSeat45(m,r,place,tint,oak,secondary){
   const shell=LagunaSalon45.add(m.parent,place,tint,finish);
   r.upholstery45.push(shell);
   const [x,z,w,a]=place,c=cos(a),s=sin(a),style=r.style;
   const p=(u,h,v)=>[x+u*c+v*s,.033+h,z-u*s+v*c];
   const [base,timber,accent,glaze,trim]=series[r.n-1];
   const hw=w*.5-.128,back=-.353,front=.408,radius=min(.189,w*.147);
   const frame=(i,k)=>{
    const j=Math.floor(i/6)%4,b=i*PI/12;
    const u=(j===0||j===3?1:-1)*(hw-radius),v=j<2?front-radius:back+radius;
    const [h,offset]=[[.151,-.059],[.171,0],[.212,.006],[.222,.007],[.262,-.014],[.29,-.036]][k];
    return p(u+(radius+offset)*cos(b),h,v+(radius+offset)*sin(b))
   };
   for(let i=0;i<24;i++){
    for(let j=0;j<5;j++)m.face(frame(i,j),frame(i,j+1),frame(i+1,j+1),frame(i+1,j),
       j===2?trim:j===3?oak:walnut,j===2?metal:wood);
    m.face(p(0,.151,0),frame(i,0),frame(i+1,0),p(0,.151,0),walnut,wood);
    m.face(p(0,.29,0),frame(i+1,5),frame(i,5),p(0,.29,0),walnut,wood)
   }
   const span=hw-.158;
   if(w<1.756&&(r.n===4||r.n===8||r.n===12||r.n===3)){
    const [u,,v]=p(0,0,.018);
    turned(m,u,.021,v,[[.327,0],[.357,.032],[.339,.056],[.207,.117],[.264,.164]],oak,wood,21);
    m.disc(u,.064,v,.351,.014,trim,metal,21)
   }else{
    for(const k of (w>3?[-1,0,1]:sides)){
     for(const j of sides){
      const b=p(span*k,.163,.024+j*.241),u=p((span+.029)*k,-.009,.024+j*.277);
      m.pole(u,b,.039,oak,wood,8);
      m.disc(u[0],.041,u[2],.044,.036,trim,metal,9)
     }
    }
   }
   const side=(r.n+(secondary?1:0))%2?1:-1;
   const held=w>1.7?w*.5-.585:.012;
   const count=w>2.356?2:1;
   for(let j=0;j<count;j++){
    const q=side*(j?-1:1),b=q*held,oblique=w<1.7;
    const broad=oblique||j===1||style===2;
    const dx=oblique?.406:broad?.544:.477,dy=oblique?.252:broad?.327:.448;
    const u=oblique?side*.045:b;
    const col=secondary?(j?glaze:accent):(j?glaze:base);
    cushion(m,...p(u,.483+dy*.466,-.108+.012*sin(r.n+j)),dx,dy,.193,col,
       a-.159*q,.084*q,-.301,r.n*4+j);
   }
   if((r.n===3||r.n===6||r.n===11)&&!secondary){
    // The broad edge turns over the front welt. A folded selvedge runs
    // with it all the way to the weighted hem.
    const center=side*(w*.195),tone=r.n===6?0xe3cfaf:0xa4c6c6;
    const q=(i,t,off=0)=>{
     const u=i/12,v=t/16,bend=clamp((v-.464)*5.7,0,1);
     const folds=.021*cos(u*PI*4+.38*sin(6*v))+ .012*sin(24*u+v*5);
     return p(center+(u-.5)*.429+.039*sin(3*v),
       .568-.071*bend*bend-.801*max(0,v-.593)+folds*(1-bend)+.014*sin(13*u)*bend+off*(1-bend),
       -.066+1.119*min(v,.504)+.061*sin(PI*bend*.5)+bend*(.028+folds)+off*bend)
    };
    for(let i=0;i<12;i++)for(let j=0;j<16;j++){
     m.face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),j===14?accent:tone,fabric)
    }
    for(let j=0;j<16;j++)for(let k of [0,12])beam(m,q(k,j),q(k,j+1),.006,.012,trim,fabric)
   }
   solid(x,r.y,z,w-.008,1.15,1.051,a)
 }

 function pot(m,x,y,z,c){
  turned(m,x,y,z,[[.082,0],[.106,.014],[.136,.092],[.116,.144],[.078,.158],[.081,.166],[.01,.184]],c,mat,16);
  m.disc(x,y+.196,z,.025,.03,gold,metal,10);
  m.pipe([[x+.088,y+.063,z],[x+.15,y+.087,z],[x+.202,y+.157,z],[x+.24,y+.167,z]],.017,c,mat,7,8);
  m.pipe([[x-.104,y+.051,z],[x-.175,y+.062,z],[x-.183,y+.142,z],[x-.112,y+.157,z]],.013,walnut,wood,6,9)
 }
 // Final setting for the two dining suites. Reuse the existing pastry,
 // jar and guest-order artwork; curl the china rims around the serving plate.
 function placeSetting45(m,x,y,z,u,k,r){
  const [base,oak,accent,tile,trim]=series[r.n-1];
  const v=z-.281;
  const china=r.n===4?0xfff1d8:0xe1d9c7;
  turned(m,u,y,z,[[.124,.004],[.17,.011],[.182,.026],[.18,.033],[.163,.029],[.121,.019]],china,mat,24);
  turned(m,u,y,z,[[.179,.029],[.182,.033],[.177,.034]],trim,metal,24);
  // Cup and small spoon above the raw-edge linen.
  turned(m,u,y+.002,v,[[.012,0],[.064,.001],[.088,.009],[.089,.016],[.078,.014],[.046,.009],[0,.006]],tile,mat,16);
  turned(m,u,y+.009,v,[[.036,0],[.043,.011],[.054,.069],[.056,.094],[.051,.096],[.047,.076],[.031,.013]],china,mat,20);
  m.disc(u,y+.091,v,.048,.003,r.n===4?0x81492d:0x995435,mat,19);
  turned(m,u,y+.102,v,[[.056,0],[.055,.003],[.051,.003]],trim,metal,19);
  m.pipe([[u+k*.05,y+.083,v],[u+k*.083,y+.087,v],[u+k*.091,y+.057,v],[u+k*.042,y+.033,v]],.006,china,mat,6,11);
  const s=u-.092*k;
  m.pole([s,y+.008,v-.057],[s-.032*k,y+.008,v+.048],.004,silver,metal,6);
  m.bulb(s-.032*k,y+.009,v+.056,.011,.004,.016,silver,metal,[0,-k*.283,0]);
  if(k>0){
   // Mounted wafer, two chocolate shavings and a piped rosette.
   for(let j=0;j<2;j++){
    const q=(t,h)=>{
     const a=TAU*(t*.983+j*.426),R=.032-.014*t;
     return [u+.022*j+R*cos(a),y+.147+.067*t+.01*h,z+R*sin(a)]
    };
    for(let i=0;i<16;i++)m.face(q(i/16,0),q((i+1)/16,0),q((i+1)/16,1),q(i/16,1),j?0xf9dc99:0x854429,mat)
   }
   const cream=t=>[u+.029*cos(11*t)*(1-t),y+.151+.056*t,z+.029*sin(11*t)*(1-t)];
   m.pipe(Array.from({length:18},(_,i)=>cream(i/17)),.011,linen,mat,6,19)
  }else{
   // Almond slivers follow the helix of the berry bun.
   for(let j=0;j<7;j++){
    const a=j*.889,b=.043+.007*j;
    m.bulb(u+b*cos(a),y+.098-.004*j,z+b*sin(a),.021,.003,.009,j%2?0xe4c189:0xf2d9aa,mat,[0,-a,.167])
   }
  }
 }

 function activity(m,x,y,z,kind,c,r){
  if(kind==='go'){
   m.panel(x,y+.026,z,.726,.048,.726,teak,wood);
   for(let j=-6;j<=6;j++){
    m.panel(x+.053*j,y+.051,z,.0025,.002,.641,walnut,mat);
    m.panel(x,y+.051,z+.053*j,.641,.002,.0025,walnut,mat)
   }
   for(const [i,j,k] of [[3,3,0],[-3,3,1],[3,-3,0],[-2,-3,1],[-3,-2,0],[-2,-2,1],[-2,-1,0],[-1,-2,1],[2,2,0],[2,3,1],[1,3,0],[2,4,1],[-3,-1,0],[-4,-2,1]])
    m.bulb(x+i*.053,y+.065,z+j*.053,.024,.014,.024,k?pearl:deep,mat);
   for(let k of sides)turned(m,x+.471*k,y,z,[[.058,0],[.081,.044],[.067,.095],[0,.084]],k<0?ice:deep,mat,10)
  }else if(kind==='tea'){
   m.panel(x,y+.013,z,.872,.025,.547,walnut,wood);
   pot(m,x-.095,y+.027,z,c);
   for(let k of sides){
    const v=z+.124*k;
    turned(m,x+.271,y+.031,v,[[.035,0],[.038,.028],[.066,.088],[.058,.088],[.048,.069]],pearl,mat,12);
    m.disc(x+.271,y+.103,v,.049,.006,0x935531,mat,12)
   }
  }else if(kind==='dine'){
   for(let s of sides){
    const u=x+.349*s;
    patisserie(m,u,y,z,s===1?0:1);
    placeSetting45(m,x,y,z,u,s,r);
    m.pole([u-.205*s,y+.009,z-.102],[u-.205*s,y+.009,z+.116],.009,silver,metal,5)
   }
   giftPot(m,x,y,z+.116,false)
  }else if(kind==='books'){
   for(let i=0;i<3;i++){
    const a=.15*sin(i*3.83),v=y+.018+.055*i;
    m.panel(x-.097,v,z,.398,.046,.486,pearl,fabric,0,[0,a,0]);
    for(let j of sides)m.panel(x-.098,v+.025*j,z,.422,.005,.497,[c,walnut,ink][i],fabric,0,[0,a,0])
   }
   decanter(m,x+.314,y,z+.14);
   m.hoop(x-.153,y+.172,z,.073,.004,gold,metal,'y',13);
   m.hoop(x+.012,y+.172,z,.073,.004,gold,metal,'y',13);
   m.pole([x-.081,y+.172,z],[x-.06,y+.172,z],.006,gold,metal,6)
  }else{
   studioDesk(m,x,y,z,c,r.n)
  }
 }
 // Dressing screen stands clear of the central luggage-to-terrace axis.
 // Open stitched logbook, page marker and travel sketch. This prop sits
 // on the real ledge; both the pencil and the book rotate with the side desk.
 function writingKit(m,r,x,y,z,k){
  const [base,oak,accent,tile,trim]=series[r.n-1];
  m.panel(x,y+.004,z,.553,.008,.821,accent,fabric);
  for(let s of sides){
   const u=z+s*.166;
   m.panel(x,y+.021,u,.451,.029,.327,linen,fabric);
   m.panel(x,y+.009,u,.469,.008,.337,oak,wood);
   m.panel(x,y+.039,u,.437,.006,.324,0xfff9e7,mat,0,[s*.018,0,0])
  }
  m.panel(x+.09,y+.041,z-.189*k,.017,.004,.393,0xb1513c,fabric);
  m.pole([x-.214,y+.049,z],[x+.209,y+.049,z],.006,trim,metal,6);
  for(let n=0;n<6;n++){
   const v=z+k*(.081+n*.033);
   m.panel(x-.037*k,y+.045,v,.279-.116*hash(n,r.n),.003,.006,0x6c756d,fabric)
  }
  print(m,'页间 '+r.n,x,y+.047,z-.158*k,.259,.198,estampe(r.n-1),k*PI*.5,-PI*.5,240);
  m.pole([x+.151*k,y+.054,z+.078*k],[x+.11*k,y+.054,z+.248*k],.009,ink,mat,6);
  m.pole([x+.112*k,y+.054,z+.243*k],[x+.109*k,y+.054,z+.277*k],.006,gold,metal,6);
  decanter(m,x-.071*k,y,z+.729*k,tile);
  m.disc(x+.083*k,y+.007,z+.578*k,.109,.014,oak,wood,12);
  turned(m,x+.083*k,y+.017,z+.578*k,[[.051,0],[.081,.109],[.077,.119],[.072,.089]],base,mat,13);
  m.disc(x+.083*k,y+.119,z+.578*k,.07,.006,0x965233,mat,12);
  const u=x-.111*k,v=z-.667*k;
  m.disc(u,y+.023,v,.133,.041,trim,metal,15);
  m.pole([u,y,v],[u,y+.369,v],.019,trim,metal,7);
  m.pipe([[u,y+.367,v],[u+.021*k,y+.436,v+.037*k],[u+.168*k,y+.424,v+.085*k]],.022,trim,metal,6,8);
  turned(m,u+.164*k,y+.311,v+.086*k,[[.117,0],[.114,.035],[.05,.107],[0,.116]],accent,metal,15);
  m.disc(u+.164*k,y+.312,v+.086*k,.1,.013,warm,light,12)
 }
 function patioService(m,r,x,y,z){
  const [base,oak,accent,tile,trim]=series[r.n-1];
  oval(m,x,y,z,1.064,.019,.561,.093,oak,wood,3);
  if(r.style===1||r.style===3){
   pot(m,x-.114,y+.021,z,tile);
   for(let k of sides){
    const u=x+.29,v=z+.119*k;
    m.disc(u,y+.03,v,.111,.015,accent,mat,12);
    turned(m,u,y+.041,v,[[.052,.003],[.078,.096],[.062,.093],[.051,.046]],pearl,mat,12);
    m.disc(u,y+.117,v,.064,.005,0x81523c,mat,12)
   }
   m.panel(x-.426,y+.045,z,.15,.046,.373,base,fabric);
   m.panel(x-.426,y+.073,z,.151,.012,.06,tile,fabric)
  }else{
   decanter(m,x-.314,y+.024,z-.094,tile);
   patisserie(m,x+.184,y+.022,z,r.style===0?0:1);
   turned(m,x-.169,y+.024,z+.127,[[.051,.003],[.067,.139],[.055,.094]],ice,glass,13);
   m.disc(x-.169,y+.075,z+.127,.054,.095,0xe1a052,mat,12)
  }
  // Flush anti-slip slats break up the paving underneath the outside set.
  for(let i=0;i<16;i++){
   const v=7.122+(z-6.507)*(i+.5)/16;
   m.panel(x,.008,v,2.943,.014,(z-6.507)/16-.007,i%4?oak:0xb09772,wood)
  }
 }
 function workSurface(m,x,h,z,kind,r){
  const [base,oak,accent,tile,trim]=series[r.n-1];
  if(kind==='books'){
   print(m,'书衣 '+r.n,x-.096,h+.161,z,.359,.376,(p,W,H)=>{
    p.fillStyle='#153b49';p.fillRect(0,0,W,H);p.fillStyle='#edd394';p.textAlign='center';
    p.font='21px Georgia';p.fillText('L A G U N A',W*.5,H*.471);p.font='14px Georgia';p.fillText('ISLAND    EDITION',W*.5,H*.596)
   },0,-PI*.5,232);
   for(let s of sides)m.pole([x-.071+.171*s,h+.175,z],[x-.025+.164*s,h+.175,z-.146],.007,trim,metal,6)
  }else if(kind==='tea'){
   const u=x-.382,v=z-.041;
   m.disc(u,h+.042,v,.083,.036,trim,metal,12);
   for(let i=0;i<3;i++){
    const a=i*TAU/3;
    m.disc(u+.042*sin(a),h+.072,v+.042*cos(a),.031,.032,0xb67c4e,mat,8)
   }
   m.pole([x-.158,h+.043,z+.211],[x+.155,h+.043,z+.211],.008,trim,metal,6)
  }else if(kind==='go'){
   for(let s of sides){
    const u=x+.449*s;
    for(let j=0;j<2;j++){
     const v=z+s*(.179+.076*j);
     m.disc(u,h+.009,v,.026,.019,s>0?pearl:ink,mat,9)
    }
   }
  }else if(kind==='dine'){
   const v=z-.183;
   turned(m,x,h,v,[[.069,.001],[.078,.081],[.032,.172],[.018,.183]],tile,mat,12);
   for(let j=-2;j<=2;j++){
    const u=x+.053*j,b=h+.316+.091*hash(r.n,j);
    m.pole([x,h+.156,v],[u,b-.024,v],.0036,0x517451,mat,5);
    const petal=(t,d,k=0)=>[u+.035*sin(t)*d-.012*j*d,b-.038+.056*d+k,v+.028*cos(t)*d];
    for(let i=0;i<6;i++){
     const a=i*TAU/6+.42*j;
     m.face(petal(a,0),petal(a-.61,.71),petal(a,1,.003*cos(i)),petal(a+.61,.71),
       j%2?(r.n===4?0xda784a:0xd99484):linen,fabric)
    }
    m.disc(u,b-.011,v,.008,.022,0xd4b678,mat,7);
    const s=j%2?1:-1,y=h+.174;
    m.face([x,y-.018,v],[u+.038*s,y+.032,v+.02],[u+.057*s,y+.048,v-.004],[u+.026*s,y+.041,v-.012],0x638667,mat)
   }
  }
 }

 // Individual fixtures share the same ceiling datum and room switch. All
 // pendants are anchored to the cove, with continuity at each attachment.
 function tableLight45(m,l,r,x,z){
  const [stoneTone,oak,accent,tile,trim]=series[r.n-1],milk=0xffebc8,op=0xfff6de,cap=3.394;
  const p=(u,h,v=0)=>[x+u,h,z+v],bar=(a,b,w,d,c=trim,s=metal)=>beam(m,a,b,w,d,c,s);
  const rod=(a,b,r=.011,c=trim)=>m.pole(a,b,r,c,metal,7);
  function drop(u,v,y,b=.083){
   m.disc(x+u,cap-.024,z+v,b,.054,deep,metal,11);
   m.disc(x+u,cap-.061,z+v,b*.74,.024,trim,metal,11);
   rod(p(u,cap-.061,v),p(u,y,v))
  }
  function socket(u,v,h){
   m.disc(x+u,h,z+v,.047,.084,trim,metal,11);
   m.disc(x+u,h-.023,z+v,.049,.023,walnut,wood,11)
  }
  function span(g,n,point,c,s){
   for(let i=0;i<n;i++){
    const p=point(i,0),q=point(i+1,0),u=point(i+1,1),v=point(i,1);
    g.face(p,q,u,v,typeof c==='function'?c(i):c,s)
   }
  }
  // A cast outer shade and a recessed opal core remain distinct when off.
  function discShade(u,v,b,h,R,throat,c,pleats=0){
   const N=pleats||24;
   const point=(j,t,g=0)=>{
    const a=j*TAU/N,w=L(R,throat,t)+(pleats&&j%2?.018:0)+g;
    return p(u+sin(a)*w,b+h*t,v+cos(a)*w)
   };
   span(m,N,point,c,pleats?fabric:mat);
   span(m,N,(j,t)=>point(j,t*.043,.003),trim,metal);
   span(m,N,(j,t)=>point(j,.929+t*.071,.003),trim,metal);
   m.disc(x+u,b+h,z+v,throat,.016,c,metal,16);
   m.disc(x+u,b+.028,z+v,R*.896,.026,op,mat,N);
   l.disc(x+u,b+.013,z+v,R*.887,.017,milk,light,N)
  }
  function lens(u,v,y,w,h,c){
   const n=18;
   turned(m,x+u,y,z+v,[[w*.156,0],[w*.74,h*.092],[w,h*.353],[w*.912,h*.736],[w*.381,h*.969],[w*.19,h]],c,mat,n);
   m.disc(x+u,y,z+v,w*.542,.014,trim,metal,14);
   l.disc(x+u,y-.011,z+v,w*.446,.013,milk,light,14)
  }
  function orbit(u,v,y,R,slope,turn,w,lit){
   const q=(j,r,t)=>{
    const a=j*TAU/40,b=r*sin(a),d=r*cos(a)*cos(slope),h=r*cos(a)*sin(slope);
    return p(u+b*cos(turn)+d*sin(turn),y+h+t,v-b*sin(turn)+d*cos(turn))
   };
   for(let k of sides){
    span(m,40,(i,t)=>q(i,R+t*w,.023*k),trim,metal);
    span(m,40,(i,t)=>q(i,k>0?R+w:R,.046*t-.023),k<0?accent:trim,metal)
   }
   if(lit)span(l,40,(i,t)=>q(i,R+.005+t*(w-.01),-.026),milk,light);
   return q
  }
  function swath(u,v,y,w,h,phi,c){
   const aa=cos(phi),bb=sin(phi);
   const f=(j,t,o=0)=>{
    const a=j/12,U=(a-.5)*w,F=(.5-t)*.121+.154*sin(a*PI);
    return p(u+U*aa+F*bb,y+h*(.356*sin(a*PI)+(.021+.613*sin(PI*a))*t)+o,v-U*bb+F*aa)
   };
   span(m,12,f,c,fabric);
   span(l,12,(i,t)=>f(i,t*.081,-.004),milk,light);
   for(let j of [0,12])drop(f(j,0)[0]-x,f(j,0)[2]-z,y-.013,.061);
   for(let i=0;i<12;i++)bar(f(i,1),f(i+1,1),.014,.019)
  }
  switch(r.n){
   case 1: { // Amber tea lamp: open bamboo basket around a rice-paper liner.
    drop(0,0,2.825,.147);
    discShade(0,0,2.326,.469,.321,.206,linen);
    for(let i=0;i<24;i++){
     const a=TAU*i/24;
     bar(p(.391*sin(a),2.354,.391*cos(a)),p(.228*sin(a+.189),2.819,.228*cos(a+.189)),.024,.027,oak,wood)
    }
    orbit(0,0,2.35,.378,0,0,.029,false);
    m.disc(x,2.813,z,.245,.057,trim,metal,24);
    l.disc(x,2.321,z,.317,.044,op,light,24);break
   }
   case 2: { // Tidal keel; individual suspended ceramic blades follow the crest.
    for(let k of sides)drop(k*.629,0,2.739);
    bar(p(-.876,2.748),p(.876,2.748),.047,.066);
    for(let j=-9;j<=9;j++){
     const u=.091*j,v=.079*sin(j*.423),b=2.457+.131*sin(.449*j),s=.157+.106*cos(j*.299);
     rod(p(u,2.757),p(u,b-.073,v),.008);
     const a=p(u,b+.034,v-s),d=p(u,b-.067,v),e=p(u,b+.034,v+s);
     bar(a,d,.036,.094,j%3?tile:stoneTone,mat);bar(d,e,.036,.094,j%3?tile:stoneTone,mat);
     beam(l,a.map((o,i)=>i===1?o-.029:o),[d[0],d[1]-.029,d[2]],.013,.07,cool,light)
    }
    break
   }
   case 3: { // A pair of counterweighted lamps for the reading table.
    for(let k of sides){
     const u=k*.428,v=k*.14,y=k===1?2.364:2.503;
     drop(u,v,y+.229);
     discShade(u,v,y,.23,.265,.059,accent);
     socket(u,v,y+.263);
     const b=p(u-.239*k,3.059,v);
     bar(b,p(u+.039*k,3.059,v),.026,.027);
     rod(b,p(u-.239*k,2.697,v));m.disc(x+u-.239*k,2.654,z+v,.039,.133,trim,metal,11)
    }
    break
   }
   case 4: { // Three coloured shells, like thin slices of winter citrus.
    drop(0,0,2.267,.138);
    for(let j=0;j<3;j++){
     const h=2.442+j*.154,r=.467-.092*j;
     discShade(0,0,h,.099,r,r*.454,[0xb3653f,stoneTone,accent][j]);
     l.disc(x,h-.022,z,r*.814,.029,milk,light,22)
    }
    lens(0,0,2.246,.142,.201,op);break
   }
   case 5:{ // Studio rail, articulated knuckles and tilted shades.
    for(let k of sides)drop(k*.648,0,2.865);
    m.panel(x,2.879,z,1.778,.057,.089,oak,wood);
    for(let j=-1;j<=1;j++){
     const u=.621*j,v=.114*j,h=2.43+.086*abs(j);
     const a=p(u,h+.15),b=p(u-.083*j,h-.038,v);
     rod(p(u,2.878),a,.019);rod([a[0]-.082,a[1],a[2]],[a[0]+.082,a[1],a[2]],.038);
     const dir=new V(...b).sub(new V(...a)),len=dir.length();
     const g=new T.CylinderGeometry(.12,.061,len,17);
     m.primitive(g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,1,1,1,j?tile:trim,metal,new T.Quaternion().setFromUnitVectors(Y,dir.normalize()));g.dispose();
     const tip=new V(...b).addScaledVector(dir,.014);
     l.pole(b,tip.toArray(),.099,op,light,15)
    }
    break
   }
   case 6:{ // Two independently tensioned sailcloth leaves.
    swath(.01,-.187,2.473,1.467,.392,.173,linen);
    swath(.136,.188,2.284,1.058,.309,-.179,tile);
    break
   }
   case 7:{ // An inclined orrery with a second, offset orbit.
    drop(0,0,2.455,.074);
    const o=orbit(0,0,2.594,.602,.393,.614,.04,true);
    const second=orbit(0,0,2.631,.431,-.621,.326,.027,true);
    for(let j of [1,21])rod(second(j,.441,0),p(0,2.71),.008);
    lens(0,0,2.455,.142,.314,0xe8cd9a);
    for(let i of [3,17,29]){
     const a=o(i,.619,.016);rod(a,[a[0],3.392,a[2]],.006);
     m.bulb(...a,.064,.064,.064,i===3?tile:trim,metal)
    }
    break
   }
   case 8:{ // Staggered fluted paper lanterns on a single angled yoke.
    for(let s of sides){
     const u=.282*s,v=.189*s,y=2.231+(s+1)*.136;
     drop(u,v,y+.477);
     discShade(u,v,y,.454,.191,.134,s===1?0xe1c39d:stoneTone,32);
     socket(u,v,y+.472)
    }
    bar(p(-.341,3.193,-.228),p(.341,3.193,.228),.029,.029);
    break
   }
   case 9:{ // Wide pleated silk parasol over the tea service.
    drop(0,0,2.77,.11);
    discShade(0,0,2.415,.319,.525,.123,linen,54);
    socket(0,0,2.775);
    for(let k of sides){
     m.disc(x,2.349+.044*k,z,.073-.025*k,.063,trim,metal,16)
    }
    rod(p(0,2.29),p(0,2.823),.021);
    l.disc(x,2.348,z,.055,.038,milk,light,14);break
   }
   case 10:{ // Opaline bells. Their separate glass beads catch the edge light.
    for(let j=0;j<3;j++){
     const u=(j-1)*.386,v=.217*cos(3*j),h=2.405+.19*j;
     drop(u,v,h+.224,.071);
     lens(u,v,h,.164,.244,j===1?tile:stoneTone);
     for(let i=-2;i<=2;i++){
      const x1=u+.048*i,g=h-.203+.044*abs(i);
      rod(p(x1,h+.032,v),p(x1,g,v),.0046);
      l.disc(x+x1,g,z+v,.013,.038,j?milk:cool,light,7)
     }
    }
    break
   }
   case 11:{ // Horizontal library light with timber ends and brass stretcher.
    for(let s of sides){
     drop(s*.491,0,2.655);
     m.pole(p(.767*s,2.477,-.117),p(.767*s,2.477,.117),.164,oak,wood,17);
     rod(p(.77*s,2.485),p(s*.491,2.721),.027)
    }
    const curve=(i,u)=>{
     const a=PI*i/21;
     return p(1.526*(u-.5),2.476+.176*sin(a),.18*cos(a))
    };
    span(m,21,curve,accent,metal);
    l.panel(x,2.474,z,1.45,.017,.286,milk,light);
    for(let k of sides)bar(p(-.761,2.469,.175*k),p(.761,2.469,.175*k),.018,.027);
    break
   }
   case 12:{ // A folded orchid, held open by a pierced central collar.
    drop(0,0,2.405,.132);
    lens(0,0,2.293,.172,.232,linen);
    for(let j=0;j<9;j++){
     const a=TAU*j/9;
     const petal=(i,v)=>{
      const t=i/8,r=.084+.462*t,ang=a+(v-.5)*(.051+.697*sin(t*PI)**.765);
      return p(r*cos(ang),2.413+.33*t*t-.082*sin(PI*t)+.039*cos(j)*t,r*sin(ang))
     };
     span(m,8,petal,j%3?0xf1d9c9:0xeaac92,fabric);
     for(let i=0;i<8;i++)bar(petal(i,0),petal(i+1,0),.011,.011)
    }
    l.disc(x,2.336,z,.13,.022,milk,light,17);break
   }
  }
  // Conservative overhead volume. Even the lowest drop clears 2.15 m.
  const extent=[.854,1.731,1.483,1.019,1.654,1.591,1.31,1.095,1.134,1.186,1.865,1.156][r.n-1];
  const height=[2.287,2.214,2.338,2.229,2.36,2.246,2.322,2.211,2.281,2.174,2.311,2.252][r.n-1];
  solid(x,r.y+height,z,extent,cap-height,min(extent,1.341))
 }

 // Articulated reading lights sit outboard of the pillows and inboard
 // of both nightstand lamps. They follow the same room lighting switch.
 function reader45(m,l,r){
  const [base,oak,accent,tile,trim]=series[r.n-1];
  const hue=r.tier===0?trim:r.tier===1?oak:accent;
  for(let k of sides){
   const X=-5.23;
   const p=(u,h,z)=>[X+k*u,h,z];
   const h=1.667+.047*r.style+.033*r.tier;
   const pivot=p(1.702,h,.232),elbow=p(1.58,h+.045,.433);
   const end=p(1.439,h+.028,.533),head=p(1.374,h-.077,.622);
   m.pole(p(1.702,h,.045),p(1.702,h,.141),.112,hue,metal,18);
   m.pole(p(1.702,h,.141),p(1.702,h,.151),.088,trim,metal,18);
   m.pole(p(1.702,h,.15),pivot,.041,trim,metal,9);
   for(let a of [pivot,elbow]){
    m.pole([a[0],a[1]-.045,a[2]],[a[0],a[1]+.045,a[2]],.036,hue,metal,11);
    m.disc(a[0],a[1]+.043,a[2],.024,.012,trim,metal,9)
   }
   beam(m,pivot,elbow,.032,.046,trim,metal);beam(m,elbow,end,.025,.028,hue,metal);
   const v=new V(...head).sub(new V(...end)),len=v.length(),q=new T.Quaternion().setFromUnitVectors(Y,v.normalize());
   const shape=r.style===2?.088:.068;
   const cone=new T.CylinderGeometry(shape,r.style===3?.064:.036,len,18);
   m.primitive(cone,...head.map((u,i)=>(u+end[i])*.5),1,1,1,accent,metal,q);cone.dispose();
   const tip=n=>head.map((u,i)=>u+v.getComponent(i)*n);
   m.pole(tip(-.019),tip(.011),shape+.003,trim,metal,16);
   m.pole(tip(.008),tip(.015),shape-.014,linen,mat,16);
   l.pole(tip(.014),tip(.02),shape-.017,0xffe1a6,light,15);
   // A tailored fillet at the seam of the upholstered wing. Upper floors
   // have a centre inset in cast metal; the first tier retains pale wood.
   m.panel(X+k*2.628,1.677,.154,.126,3.178,.164,oak,wood);
   m.panel(X+k*2.633,1.795,.242,.034,2.832,.023,trim,metal);
   l.panel(X+k*2.559,1.878,.169,.021,2.642,.062,warm,light);
   if(r.tier===2){
    for(let j=0;j<5;j++){
     const u=1.755+j*.147;
     m.panel(X+k*u,2.716,.142,.072,.716-.074*j,.021,j%2?trim:oak,j%2?metal:wood)
    }
   }else if(r.tier===1){
    for(let j=0;j<3;j++)m.panel(X+k*2.114,2.676+.088*j,.138,.726,.018,.019,trim,metal)
   }
   // The upper limit includes both light heads and the existing plinth.
   solid(X+k*1.678,r.y+1.48,.421,.772,.537,.673,0,'laguna')
  }
 }
 function bedVeil45(m,l,r){
  const [base,oak,accent,tile,trim]=series[r.n-1];
  const end=1.568+.162*r.tier+.095*r.style,xc=-1.872,z0=-.187,z1=z0+end;
  for(let j=0;j<2;j++){
   const h=j?3.317:.143;
   m.panel(xc,h,end*.5+z0,.244,j?.117:.225,end,oak,wood);
   l.panel(xc+.066,j?3.249:.259,end*.5+z0,.062,.026,end-.094,warm,light)
  }
  for(const z of [z0+.071,z1-.071]){
   m.panel(xc,1.753,z,.185,3.087,.127,oak,wood);
   m.panel(xc+.101,1.758,z,.021,2.895,.039,trim,metal)
  }
  // Staggered battens over real translucent cast glass. Opaque linen
  // protects a reclining guest without closing off the luggage route.
  const top=1.324+.184*r.tier,span=end-.256;
  m.panel(xc,top*.5+.124,end*.5+z0,.121,top-.216,span,r.style%2?accent:tile,fabric);
  const waves=16+r.style*2;
  for(let i=0;i<waves;i++){
   const v=z0+.128+i*span/waves,b=v+span/waves;
   ribbon(m,[xc,v],[xc+.019,(v+b)/2],top,3.259,base,reed45);
   ribbon(m,[xc+.019,(v+b)/2],[xc,b],top,3.259,base,reed45)
  }
  for(let j=0;j<9;j++){
   const v=z0+.184+(span-.112)*j/8,h=top-.118+.09*cos(j*.717+r.n);
   m.panel(xc+.056,(3.277+h)*.5,v,.089,3.277-h,.039,oak,wood,0,[0,.336*sin(j*.312+r.n),0]);
   m.panel(xc+.077,(h+.25)*.5,v,.019,h-.24,.018,trim,metal)
  }
  m.panel(xc,top,end*.5+z0,.184,.041,span+.068,oak,wood);
  solid(xc,r.y,end*.5+z0,.245,3.363,end)
 }
 // An actual napkin, a second drink and a small table setting share the
 // existing place cards. They do not acquire any independent actions.
 function finishing45(m,l,r,x,z,h,kind){
  const [base,oak,accent,tile,trim]=series[r.n-1];
  if(kind==='tea'){
   // Fluted gaiwan on a slotted timber tray. The lid is tipped over a
   // spare saucer beside the two tasting cups.
   m.panel(x,h+.026,z,.849,.008,.511,0x544236,wood);
   for(let j=-5;j<=5;j++)m.panel(x,h+.031,z+j*.043,.811,.003,.008,0x9c7551,wood);
   m.disc(x+.265,h+.032,z+.125,.092,.009,tile,mat,14);
   m.disc(x+.265,h+.032,z-.125,.092,.009,tile,mat,14);
   const u=x-.431,v=z+.16;
   turned(m,u,h+.002,v,[[.028,0],[.086,.011],[.078,.023],[.013,.012]],linen,mat,14);
   turned(m,u,h+.019,v,[[.066,0],[.053,.025],[.019,.031],[.018,.051],[0,.052]],tile,mat,14)
  }else if(kind==='go'){
   // Curved lids set aside, visible stones inside the two small bowls.
   for(let s of sides){
    const u=x+.459*s;
    for(let j=0;j<4;j++){
     const a=j*PI*.5;
     m.disc(u+.031*cos(a),h+.09,z+.031*sin(a),.018,.012,s>0?pearl:ink,mat,9)
    }
    turned(m,u,h+.002,z-.193*s,[[.074,0],[.079,.011],[.058,.024],[.028,.026],[0,.031]],s<0?pearl:deep,mat,12)
   }
  }else if(kind==='books'){
   // Book cloth and tea; the glass coaster is separate from the plinth.
   const u=x+.289,v=z-.111;
   m.disc(u,h+.009,v,.104,.016,trim,metal,15);
   turned(m,u,h+.017,v,[[.042,0],[.064,.099],[.057,.116],[.055,.09]],linen,mat,14);
   m.disc(u,h+.115,v,.054,.005,0x7d4931,mat,13);
   m.pipe([[u+.047,h+.11,v],[u+.098,h+.107,v],[u+.092,h+.052,v],[u+.039,h+.038,v]],.007,linen,mat,6,8)
  }else if(kind==='dine'){
   for(let k of sides){
    const u=x+k*.354,v=z+.278;
    m.pole([u-.126,h+.021,v],[u+.125,h+.021,v],.021,k>0?tile:base,fabric,10);
    m.pole([u-.025,h+.021,v],[u+.025,h+.021,v],.024,trim,metal,10);
    const a=x+k*.553;
    m.panel(a,h+.009,z+.04,.019,.009,.143,silver,metal);
    if(k<0)for(let j of [-1,0,1])m.pole([a+j*.009,h+.01,z-.036],[a+j*.009,h+.01,z-.089],.003,silver,metal,5);
    else m.panel(a-.008,h+.011,z-.059,.032,.006,.122,silver,metal)
   }
   if(r.n===4){
    // A sectioned tangerine from the same winter orchard as the print.
    const u=x-.13,v=z-.3;
    m.disc(u,h+.013,v,.086,.019,linen,mat,14);
    m.disc(u,h+.03,v,.067,.024,0xf5a541,mat,18);
    const q=(a,b)=>[u+b*sin(a),h+.043,v+b*cos(a)];
    for(let j=0;j<9;j++){
     const a=j*TAU/9;
     m.face(q(a,.007),q(a,.059),q(a+.611,.059),q(a+.61,.008),j%2?0xd6672a:0xffbd60,mat)
    }
   }else{
    const u=x+.548,v=z-.238;
    m.disc(u,h+.014,v,.074,.026,trim,metal,16);
    turned(m,u,h+.027,v,[[.063,0],[.067,.159],[.062,.161],[.06,.039]],0xe5ceae,glass,16);
    m.disc(u,h+.069,v,.047,.084,linen,mat,16);
    l.bulb(u,h+.131,v,.012,.034,.014,0xffd68b,light)
   }
  }else if(kind==='ink'){
   const c=x-.302;
   m.panel(c,h+.018,z+.313,.387,.033,.088,oak,wood);
   for(let i of [-1,0,1]){
    const u=c+i*.127;
    m.disc(u,h+.045,z+.313,.042,.024,base,mat,11);
    m.disc(u,h+.059,z+.313,.033,.008,[accent,0xc36936,0x6b98a4][i+1],mat,11)
   }
  }else if(kind==='chart'){
   const a=x-.417,v=z+.312;
   m.disc(a,h+.019,v,.091,.034,trim,metal,19);
   m.disc(a,h+.038,v,.083,.006,deep,mat,19);
   for(let j=0;j<16;j++){
    const t=j*TAU/16;
    m.panel(a+.071*sin(t),h+.044,v+.071*cos(t),.003,.005,j%4?.011:.017,gold,metal,0,[0,t,0])
   }
   m.pole([a-.026,h+.047,v-.053],[a+.027,h+.047,v+.05],.006,0xc66843,metal,5)
  }
 }

 function suiteFurniture(r,near,on){
  const [title,anchor,other,centre,kind,tint,carpet,timber]=plans[r.n-1],y=r.y;
  const m=model(group(title,near),false),l=model(on,false);
  const [x,z]=centre;
  r.salon={title,x:anchor[0],z:anchor[1],yaw:PI-anchor[3]};
  const high=kind==='ink'||kind==='chart'||kind==='dine',h=high?.785:.486;
  const [bx,bz]=other,dx=x-bx,dz=z-bz;
  r.salon.opposite={x:bx,z:bz,yaw:Math.atan2(dx,-dz),pitch:Math.atan2(h-1.093,hypot(dx,dz))};
  rug(m,6.188,.012,2.76,4.936+r.tier*.19,4.379+(r.n%3)*.148,carpet);
  r.upholstery45=[];
  upholsteredSeat45(m,r,anchor,tint,timber,false);
  upholsteredSeat45(m,r,other,r.tier===1?linen:0xd3cebf,timber,true);
  const w=kind==='dine'?1.339:1.184,d=kind==='tea'?.781:kind==='go'?.962:.844;
  tableFrame(m,r,x,z,w,d,h);
  solid(x,y,z,w,h,d);
  activity(m,x,h,z,kind,tint,r);workSurface(m,x,h,z,kind,r);
  tableLight45(m,l,r,x,z);
  bedVeil45(m,l,r);
  reader45(m,l,r);
  finishing45(m,l,r,x,z,h,kind);
  salonCase(m,l,r);
  for(let s of sides)sideBay(m,l,r,s,tint,timber);
  // A writing bar or a low outdoor table on the extra depth of the setbacks.
  const desk=r.tier===2,side=r.style%2?-1:1;
  const px=side*(r.tier?5.136:4.448),pz=desk?-.814:r.tier?9.359:9.584+r.style*.246;
  const pw=desk?1.941:1.39,ph=desk?.823:.461;
  if(desk){
   const tx=side*10.85;
   m.panel(tx,ph-.041,pz,.692,.082,pw,timber,wood);
   for(let k of sides)m.panel(tx,ph*.5,pz+k*.786,.636,ph,.056,copper,metal);
   m.disc(tx+side*.708,.239,pz,.286,.423,tint,fabric,14);
   m.disc(tx+side*.708,.473,pz,.307,.106,linen,fabric,16);
   solid(tx,y,pz,.698,ph,pw);solid(tx+side*.708,y,pz,.581,.55,.596);
   writingKit(m,r,tx,ph,pz,side)
  }else{
   for(let k of sides)m.panel(px+.481*k,.218,pz,.074,.409,.606,timber,wood);
   oval(m,px,.408,pz,pw,.057,.751,.247,pearl,stone,4);
   solid(px,y,pz,pw,.477,.751);
   patioService(m,r,px,.467,pz)
  }
  m.end();l.end()
 }

 // Four textile suites. Each set is baked once and shared by the three tiers.
 const pillowPlan36=[[],[],[],[]];
 function sleeping(m,l,style,c){
  // Keep the old contour in its own batch for mobile and distant views.
  const plainPillows=model(group('月澜 · 常规枕组',m.parent),false);
  const china=0xfff8e9,linen=0xe9e1d3,silk=0xf4ecdf,night=0x162f45,pearl=0xbad4d9,
        bronze=0x956846,gold=0xdab67c,lamp=0xffdfaa,ash=0xb99774,walnut=0x6b4935,
        dark=0x342822,twin=style===1;
  const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getHex(),
        deep=mix(c,night,.69),ice=mix(c,pearl,.68),sand=0xd1b797;
  const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  // Shared vertices preserve smooth normals over the rumpled cotton.
  function cloth(nx,ny,point,tint,flip=false,out=m){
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
   out.primitive(g,0,0,0,1,1,1,tint,fabric);g.dispose()
  }
  function ribbon(a,b,n,tint,material=fabric,out=m){
   let u=a(0),v=b(0);
   for(let i=1;i<=n;i++){
    const s=a(i/n),t=b(i/n);
    out.face(u,s,t,v,tint,material);u=s;v=t
   }
  }
  // A pinched knife edge surrounds two puffy faces. Local tilt applies to
  // the fibre filling, bias binding and embroidered bands together.
  function pillow(x,y,z,w,h,d,tilt,roll,tint,thread,band=false){
   pillowPlan36[style].push([x,y,z,w,h,d,tilt,roll,tint,band]);
   const ca=cos(tilt),sa=sin(tilt),cb=cos(roll),sb=sin(roll);
   function pt(u,v,side=1,off=0){
    const a=u*w*(.49+.031*v**4),b=v*h*(.49+.039*u**4),
          r=sqrt(max(0,(1-u**4)*(1-v**4))),
          fold=cos(v*15+u*2.45+x)*u**6+cos(u*17+v*2.3-z)*v**6,
          t=side*d*(r*(1+.116*fold-.072*cos(3.3*u)*cos(2*v)))+off+.007*sin(6*u+2*v+x);
    const j=a*cb-b*sb,k=a*sb+b*cb;
    return [x+j,y+k*ca-t*sa,z+k*sa+t*ca]
   }
   for(const s of [-1,1])cloth(12,8,(i,j)=>pt(i/6-1,j/4-1,s),tint,s>0,plainPillows);
   const seam=[];
   for(let k of [1,-1]){
    for(let i=0;i<12;i++)seam.push(pt(k*(i/6-1),-k));
    for(let i=0;i<8;i++)seam.push(pt(k,k*(i/4-1)))
   }
   seam.push(seam[0]);plainPillows.pipe(seam,.007,thread,fabric,4,40);
   if(band)for(let s of [-1,1])for(let [a,b,col] of [[.55,.66,thread],[.72,.76,silk]]){
    const line=u=>t=>pt(s*u,2*t-1,1,.01);
    ribbon(line(a),line(b),8,col,fabric,plainPillows)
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
  plainPillows.end();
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
  picture(m,cx,4.48,-4.366,5.154,2.226,11,-1);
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
   const pocket=r.tier===2?.841:1.344,u=k*(W-(r.tier===2?1.297:2.182));
   oval(m,u,y,2.951,pocket,.605,3.821,min(.666,pocket*.474),pearl,stone,4);
   solid(u,y,2.951,pocket,.837,3.819);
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
  hotelHall(d,r);readingLanding(d,r);
  picture(d,-4.582,y+2.012,-11.933,5.222,2.126,(r.n+4)%12);
  d.panel(1.69,y+1.496,-5.756,.388,.643,.174,ink,metal,.042);
  d.panel(1.69,y+1.71,-5.846,.229,.058,.019,cool,light);
  sign(d,2.119,y+2.258,-5.774,1.94,r.code+' · '+r.salon.title,'L A G U N A      /      '+r.floor+' F',PI)
 }
 function furnishings(r){
  const y=r.y;
  for(const [u,v,w,h,d] of [
   [-5.23,1.651,2.798,.838,2.774],[-6.18,-.071,7.078,3.933,.276],
   [-6.39,-4.849,6.52,3.66,.861],[-6.761,-1.06,3.57,.987,1.066],[-5.23,.131,5.341,3.851,.274],
   [2.622,-2.682,.165,3.935,5.265],[7.288,-.114,4.962,3.892,.21],
   [7.38,-1.418,2.68,.772,1.482],[4.173,-4.878,2.845,1.072,.899],
   [6.62,-4.792,.777,1.12,1.231],[5.76,-4.382,.073,3.144,1.877],[7.652,-4.382,.073,3.144,1.877],
   [-4.48,7.909,2.751,1.062,1.039],[4.48,7.909,2.751,1.062,1.039]
  ])solid(u,y,v,w,h,d);
  for(let k of sides){
   solid(6.322*k,y,7.933,.71,.54,.709);
   solid(-5.23+k*1.94,y,.83,.864,.72,.828);
   solid(9.091*k,y,2.78,.663,.691,3.854);
   solid(8.915*k,y,4.99,.746,1.51,.734)
  }
  solid(3.731,y+2.292,-.11,2.317,1.01,.201);
  for(let k of sides)solid(3.727+k*.827,y,-.111,.459,2.33,.208);
  // Keep head clearance and the entry lighting pocket in the same collision grid.
  solid(0,y+3.298,-2.631,19.212,.638,5.309);
  solid(0,y+3.377,2.798,19.212,.559,5.568);
  solid(0,y+3.122,5.901,19.202,.814,.796);
  solid(1.963,y,-3.005,1.143,3.247,2.749);
  solid(-8.753,y,-2.948,.819,.725,2.109);
  solid(-7.632,y,3.877,1.182,1.071,1.124,.925);
  solid(-7.053,y,3.121,.581,.669,.582);
  const inside=()=>roomHere()===r&&stays(r);
  act(0,y,-6.878,'房卡 · '+r.label,()=>enterHotel(id,r.n),1.926,()=>!roomHere());
  act(0,y,-3.74,'返回前台 · 月澜湾',visit,1.517,inside);
  for(let [u,v] of [[-.849,3.912],[-2.796,1.992],[-5.23,3.956],[3.033,2.659]])
   act(u,y,v,'套房 · 休息与灯光',()=>menu(r),1.897,inside);
  act(.801,y,-2.174,'客房茶柜 · 饮品与点心',()=>Life9.service('cafe'),1.127,inside);
  act(4.93,y,-1.477,'海盐泡浴 · 入浴',()=>sit(r.label+' · 泡浴',7.612,y+1.161,-1.39,-1.344,-.214),1.597,inside);
  act(0,y,5.367,()=>r.closed?'拉开窗帘':'合上窗帘',()=>{r.closed=!r.closed},1.32,inside);
  act(2.287,y,8.326,'海景阳台 · 小坐',()=>sit(r.label+' · 海景',4.48,y+1.344,7.961,PI-.379,-.201),1.91,inside)
 }
 function buildTower(m,distance){
  const common=shared();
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
   const near=group(r.label,body,0,y,0),on=group('情景照明',near),int=common.clone(),bed=beds[style].clone();
   bed.position.set(-5.23,.033,1.71);
   for(const g of [int,bed]){
    const lights=g.children[0];lights.position.copy(g.position);on.add(lights);near.add(g)
   }
   r.lighting=on;near.add(patio.clone());r.near=near;suiteFurniture(r,near,on);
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
 // Front-of-house stations share the existing catalog and receipts. The
 // island remains the authority for prices, luggage, reservations and food.
 function guestServices(m,d){
  const stoneBlue=0x436870;
  // A wheeled brass bell cart in the west pocket with two ribbed cases.
  const x=-11.986,z=-8.179;
  oval(m,x,2.184,z,1.742,.084,.831,.181,copper,metal,4);
  oval(m,x,2.269,z,1.659,.04,.769,.172,blue,fabric,4);
  for(const s of sides){
   const b=z+.276*s;
   m.pipe([[x-.747,2.228,b],[x-.747,3.663,b],[x-.714,4.071,b],[x-.512,4.191,b],
    [x+.512,4.191,b],[x+.714,4.071,b],[x+.747,3.663,b],[x+.747,2.228,b]],.034,gold,metal,8,32);
   for(const k of sides){
    const u=x+.668*k;
    d.hoop(u,2.106,b,.071,.031,deep,mat,'z',12);
    d.pole([u,2.11,b-.044],[u,2.11,b+.044],.039,silver,metal,8)
   }
   const u=x+.338*s,h=s>0?.842:.667;
   oval(d,u,2.329,z,.604,h,.408,.096,s>0?0x42677c:0xad7d52,s>0?metal:fabric,4);
   for(let j=-3;j<=3;j++)d.panel(u+j*.062,2.336+h*.499,z-.207,.015,h*.833,.021,s>0?0x7090a0:0x916043,metal);
   for(let k of sides)d.pole([u+k*.127,2.336+h,z],[u+k*.127,2.467+h,z],.012,silver,metal,6);
   d.pole([u-.136,2.467+h,z],[u+.136,2.467+h,z],.024,walnut,wood,8);
   d.panel(u+.13,2.262+h,z-.219,.088,.136,.013,linen,fabric,0,[0,0,.262])
  }
  for(let k of sides)m.pole([x+.642*k,4.155,z-.289],[x+.642*k,4.155,z+.289],.026,copper,metal,8);
  solid(x,2,z,1.708,2.267,.842);
  act(-11.529,2,-9.415,'礼宾 · 行李寄存',()=>Life9.service('luggage'),1.482);
  // The arrival desk and the lift queue face opposite sides of the inlay.
  const u=-4.495,v=-10.213;
  oval(m,u,2,v,1.812,1.031,.823,.352,stoneBlue,stone);
  oval(m,u,3.031,v,1.871,.083,.881,.394,teak,wood);
  for(let j=-6;j<=6;j++)d.panel(u+j*.078,2.537,v-.412,.031,.831,.023,copper,metal);
  solid(u,2,v,1.856,1.118,.874);
  sign(m,u,2.69,v-.431,1.106,'礼 宾','C O N C I E R G E',PI);
  for(let i=0;i<5;i++){
   const p=u-.263+i*.137;
   d.panel(p,3.246,v,.112,.249,.021,i%2?linen:0x8bb7c1,fabric,0,[.28,0,0]);
   d.panel(p,3.33,v+.018,.083,.016,.021,gold,metal)
  }
  d.panel(u,3.161,v,.794,.081,.192,walnut,wood);
  d.disc(u+.594,3.153,v,.142,.074,copper,metal,14);
  d.pole([u+.594,3.193,v],[u+.594,3.596,v],.018,walnut,wood,6);
  turned(d,u+.594,3.507,v,[[.174,0],[.184,.032],[.093,.185],[.008,.196]],pearl,light,14);
  act(-5.899,2,-10.271,'礼宾 · 接驳与酒店服务',()=>Trips.pick('月澜湾 · 礼宾','西侧寄存行李，东侧乘梯。穿过鱼群挑空厅可到海边。',[
    ['酒店服务','办理入住与退房',()=>Life9.service(id),true],
    ['岛际接驳','查看站点',()=>Life9.service('shuttle')],
    ['行李寄存','存取随身物品',()=>Life9.service('luggage')],
    ['寄明信片','邮局服务',()=>Life9.service('post')]
  ]),1.498);
  for(const k of sides){
   // Guest-facing displays fitted to the two existing desk pivots.
   const tx=-8.25+1.477*k;
   print(d,'礼宾屏',tx,3.503,-5.122,.551,.273,(p,W,H)=>{
    estampe(4)(p,W,H);p.fillStyle='rgba(10,36,50,.79)';p.fillRect(0,H*.32,W,H*.36);
    p.font='500 25px Georgia';p.textAlign='center';p.fillStyle='#fff2dc';p.fillText('L A G U N A',W*.5,H*.556)
   },PI,-.169,256);
   for(let j=0;j<3;j++)d.panel(tx-.546,3.17+j*.009,-5.277,.216,.008,.125,j%2?gold:blue,mat,0,[0,j*.103,0])
  }
  for(let i=0;i<2;i++){
   const x=-7.627,v=2.137+i*4.864;
   patisserie(d,x-.342,2.478,v+.176,i);
   pot(d,x+.133,2.479,v-.336,0x528488);
   decanter(d,x+.444,2.48,v-.029);
   const b=-4.731;
   oval(m,b,2,v-.852,.577,.911,2.417,.277,teak,wood,5);
   oval(m,b,2.911,v-.852,.586,.054,2.436,.281,pearl,stone,5);
   solid(b,2,v-.852,.598,1.113,2.43);
   for(let j=-4;j<=4;j++){
    const k=v-.897+.226*j;
    if(j===-3||j===2)decanter(d,b,2.965,k);
    else d.disc(b,3.022,k,.081,.114,j%3?pearl:ocean,mat,10)
   }
   act(-3.59,2,v-.399,'候茶 · 甜点与咖啡',()=>Life9.service('cafe'),1.395)
  }
  // Light oak flooring inset into the original slab. Two interrupted
  // bands point to reception and departures, without a raised threshold.
  for(let k of sides){
   m.panel(-8.47+1.781*k,2.008,-8.658,.049,.012,5.311,copper,metal);
   m.panel(-1.292,2.008,-8.311+k*.802,7.72,.011,.042,copper,metal)
  }
  sign(m,-1.28,5.644,-8.751,3.103,'←  电 梯　　客 房','GUEST   FLOORS     /     SKY   DECK',PI);
  for(const k of sides)m.pole([-1.28+1.196*k,6.041,-8.742],[-1.28+1.196*k,7.307,-8.742],.014,silver,metal,6);
  m.panel(-1.28,5.644,-8.701,3.156,.841,.086,ink,metal);
  solid(-1.28,5.206,-8.701,3.156,.841,.086)
 }
 // Trade dress painted in the same cache as the illustrated menus. The bands
 // actually wrap the tins. A second impression faces the lift-side approach.
 function labelStock(code){
  return (p,W,H)=>{
   p.scale(W/240,H/158);
   const tea=code==='tea',jam=code==='jam';
   const navy=tea?'#1a5853':jam?'#762038':'#245376';
   p.fillStyle=tea?'#f3dcaf':jam?'#fff4d6':'#dcece7';p.fillRect(0,0,240,158);
   p.fillStyle=navy;
   for(let h of [2,151])p.fillRect(0,h,240,5);
   p.fillRect(45,11,150,1.5);p.fillRect(45,145,150,1.5);
   p.textAlign='center';p.font='bold 18px Georgia';p.fillText('L A G U N A',120,33);
   const petal=(x,y,r,s,a,c)=>{p.beginPath();p.ellipse(x,y,r,s,a,0,TAU);p.fillStyle=c;p.fill()};
   for(let k of [-1,1]){
    petal(120+k*38,65,24,7,.52*k,'#446853');
    petal(120+k*18,53,14,5,-1.15*k,'#719454')
   }
   if(jam){
    for(let i of [-1,1,0]){
     const x=120+i*20,y=i?76:86;
     petal(x,y,16,17,.22*i,i<0?'#234372':i===0?'#cb4649':'#95243b');
     petal(x-4,y-7,6,3,-.44,'#ffd4ba');
     for(let j=0;j<5;j++)petal(x+7*cos(j*1.257),y-13+4*sin(j*1.257),5,2,j*1.257,'#3d5539')
    }
   }else{
    for(let j=0;j<9;j++)petal(120+15*cos(j*.698),74+15*sin(j*.698),14,6,j*.698,j%2?'#d66558':'#f29569');
    petal(120,74,9,9,0,'#f7cb50')
   }
   p.fillStyle=navy;p.font='600 23px "PingFang SC",sans-serif';p.fillText(Citizen.catalog.items[code].name,120,124);
   p.font='bold 10px Georgia';p.fillText(tea?'MOUNTAIN   BLOOM':jam?'BERRY   PRESERVE':'SEA   SALT',120,141)
  }
 }
 function band(m,code,x,y,z,r,h,rot){
  const key='月澜纸标 '+code,w=r*2.13;
  let t=sheets.get(key);
  if(!t){t=R8.signTexture(240,158,labelStock(code),key);sheets.set(key,t)}
  const g=new T.PlaneGeometry(w,h,24,1);
  for(let i=0;i<g.attributes.position.count;i++){
   const pos=g.attributes.position,a=pos.getX(i)/r;
   pos.setXYZ(i,r*sin(a),pos.getY(i),r*cos(a));
   g.attributes.normal.setXYZ(i,sin(a),0,cos(a))
  }
  const b=phong(key,0xffffff,9,0x0d0d0d,{map:t,emissiveMap:t,emissive:0x7b7165,side:T.FrontSide});
  R8.signCache.bind(b);
  for(let j of [0,1]){
   const o=R8.draw(m.parent,g,b,key,false);
   o.position.set(x,y,z);o.rotation.y=rot+PI*j
  }
 }
 function giftPot(m,x,y,z,floral,open=false){
   const r=floral?.096:.089;
   if(floral){
    turned(m,x,y,z,[[.083,0],[r,.009],[r,.242],[.089,.251],[.087,.272],[.015,.275]],0x215856,metal,24);
    m.disc(x,y+.269,z,.099,.048,gold,metal,24);
    m.disc(x,y+.295,z,.087,.011,0x31716e,mat,22);
    m.disc(x,y+.305,z,.039,.012,gold,metal,14);
    for(let j=0;j<28;j++){
     const a=j*TAU/28;
     m.disc(x+.096*sin(a),y+.271,z+.096*cos(a),.003,.033,copper,metal,4)
    }
    band(m,'tea',x,y+.134,z,.097,.152,-.58)
   }else{
    turned(m,x,y,z,[[.068,0],[r,.016],[r,.139],[.071,.16],[.072,.177],[.066,.182],[.066,.163]],0x8a2440,mat,24);
    turned(m,x,y,z,[[.077,.003],[.092,.017],[.092,.139],[.075,.157],[.075,.178],[.071,.182]],0xffeee4,glass,24);
    m.disc(x,y+.012,z,.084,.012,0xb87364,metal,24);
    band(m,'jam',x,y+.083,z,.093,.106,-.413);
    if(open){
     m.disc(x,y+.161,z,.064,.007,0xb03541,mat,18);
     for(let j=0;j<6;j++)m.bulb(x+.038*cos(j),y+.168,z+.038*sin(j),.02,.012,.019,j%2?0x6e2230:0xad2437,mat);
     for(let j=0;j<2;j++)m.disc(x,y+.171+j*.009,z,.076,.004,0xdda786,metal,20)
    }else{
     m.disc(x,y+.184,z,.084,.026,gold,metal,24);
     const rim=(i,s)=>{
      const a=i*TAU/32;
      return [x+sin(a)*s,y+.203-(s>.076?.046+.007*sin(a*7):0),z+cos(a)*s]
     };
     for(let j=0;j<32;j++)m.face(rim(j,.074),rim(j+1,.074),rim(j+1,.092),rim(j,.092),j%4?linen:0xc89188,fabric);
     m.disc(x,y+.201,z,.076,.006,linen,fabric,24);
     m.hoop(x,y+.172,z,.086,.004,0xb7483f,fabric,'y',19);
     for(let k of sides)m.pipe([[x,y+.172,z+.085],[x+.05*k,y+.191,z+.1],[x+.046*k,y+.163,z+.107],[x,y+.173,z+.096],[x+.034*k,y+.115,z+.11]],.005,0x893344,fabric,5,12)
    }
   }
 }
 function smallGifts(m,d,x,z){
  // Narrow rolled metal shoes, clear top, corner caps and two light rails.
  for(let side of sides){
   const u=x+1.146*side;
   m.panel(u,3.267,z,1.123,.53,.828,sky,glass);
   for(let k of sides){
    for(let h of sides){
     m.panel(u+k*.553,3.269,z+h*.407,.023,.525,.023,gold,metal);
     d.panel(u+k*.553,3.029,z+h*.407,.043,.053,.043,copper,metal)
    }
    m.panel(u,3.525,z+.405*k,1.136,.028,.036,gold,metal);
    m.panel(u+.549*k,3.525,z,.038,.028,.806,gold,metal);
    m.panel(u,3.014,z+k*.404,1.119,.022,.027,copper,metal);
    d.panel(u,3.51,z+k*.399,1.066,.009,.014,warm,light)
   }
   oval(d,u,3.002,z,1.079,.024,.776,.049,0xd7c6a4,fabric,4);
   if(side===-1){
    // Presentation box with linen wrap, two sealed preserves. Open sample
    // on its own footed stand with lid, spoon, pastry and a berry garnish.
    oval(d,u-.198,3.029,z-.144,.576,.081,.386,.042,walnut,wood,4);
    d.panel(u-.198,3.257,z-.312,.579,.323,.034,teak,wood,0,[-.107,0,0]);
    print(d,'果园盒绘',u-.198,3.26,z-.288,.526,.272,labelStock('jam'),0,-.107,296);
    print(d,'果园盒绘',u-.198,3.254,z-.336,.526,.272,labelStock('jam'),PI,.107,296);
    for(let k of sides)giftPot(d,u-.202+.131*k,3.11,z-.103,false);
    const a=u+.296,b=z-.093;
    turned(d,a,3.028,b,[[.14,0],[.146,.02],[.044,.047],[.052,.124],[.179,.147],[.177,.161],[.006,.161]],pearl,mat,20);
    giftPot(d,a,3.189,b,false,true);
    d.pole([a,3.351,b],[a+.097,3.509,b+.009],.008,gold,metal,6);
    d.disc(a+.194,3.049,b+.206,.084,.034,gold,metal,18);
    const v=z+.211;
    turned(d,u-.063,3.03,v,[[.133,0],[.188,.029],[.188,.036],[.059,.014],[0,.014]],ice,mat,18,1.928,.711);
    for(let j=0;j<3;j++){
     const f=u-.204+j*.141;
     d.disc(f,3.056,v,.063,.016,0xd3a351,mat,14);
     d.disc(f,3.082,v,.059,.036,linen,mat,14);
     d.disc(f,3.105,v,.053,.011,0x9e2b48,mat,12);
     for(let k of [-1,0,1])d.bulb(f+.023*k,3.121,v+.018*cos(k*3),.016,.017,.017,k?0x313d6c:0xc23941,mat)
    }
   }else{
    const u0=u-.269;
    giftPot(d,u0,3.027,z-.131,true);
    oval(d,u+.192,3.028,z-.14,.438,.123,.382,.055,0x315557,fabric,3);
    oval(d,u+.192,3.152,z-.14,.453,.023,.392,.061,teak,wood,3);
    giftPot(d,u+.186,3.175,z-.137,true);
    for(let j=0;j<2;j++){
     const a=u+.101+.224*j,b=z+.184;
     oval(d,a,3.034,b,.209,.106,.228,.034,j?0x3d7a7e:0xe1c595,fabric,4);
     d.panel(a,3.142,b,.046,.012,.223,gold,metal);
     d.panel(a,3.087,b+.115,.046,.106,.006,gold,metal)
    }
    const sx=u-.306,v=z+.173;
    oval(d,sx,3.029,v,.334,.039,.244,.084,pearl,mat,5);
    oval(d,sx,3.066,v,.253,.067,.156,.062,0x97c4ab,mat,6);
    print(d,'海盐腰封',sx,3.137,v,.147,.109,labelStock('soap'),0,-PI*.5,240)
   }
  }
  // A double-faced postcard carousel. Both approaches see paper, not the
  // timber rear of the easel. The foot contains the local price list.
  oval(d,x,3.002,z,.946,.049,.886,.196,ink,metal,5);
  d.pole([x,3.038,z],[x,3.793,z],.021,copper,metal,10);
  d.disc(x,3.798,z,.045,.039,gold,metal,12);
  for(let j=0;j<2;j++){
   const a=j?-.302:.114,y=j?3.621:3.303;
   d.panel(x,y,z,.774,.321,.067,walnut,wood,0,[0,a,0]);
   for(let k of sides){
    const u=x+.039*k*sin(a),v=z+.039*k*cos(a);
    print(d,'湾景卡 '+(3*j+k),u,y,v,.724,.289,estampe(j?k>0?5:4:k>0?8:2),a+(k<0?PI:0),0,344);
    d.panel(x+.047*k*sin(a),y-.16,z+.047*k*cos(a),.816,.025,.054,copper,metal,0,[0,a,0])
   }
  }
  d.panel(x,3.105,z-.302,.669,.133,.177,teak,wood);
  print(d,'邮亭',x,3.106,z-.396,.627,.115,(p,W,H)=>{
   p.fillStyle='#18404f';p.fillRect(0,0,W,H);
   p.fillStyle='#fbe2af';p.textAlign='center';p.font='600 28px "PingFang SC",sans-serif';
   p.fillText('云瀑明信片   /   '+Citizen.catalog.items.postcard.price+' 岛币',W*.5,H*.661,W*.93)
  },PI,0,354);
  d.panel(x,3.169,z+.393,.451,.261,.024,ink,metal,0,[-.427,0,0]);
  listCard(d,'海礼',x,3.173,z+.41,.368,'海岸小礼',['jam','postcard','tea','soap'],0,-.427)
 }

 function boutique(m,d){
  const x=9.731,z=-7.519;
  // A double-sided vitrine for island jam, tea, postcards and sea-salt soap.
  rug(m,x,2,z,5.447,3.936,0x9cb1af);
  oval(m,x,2.016,z,3.762,.162,1.011,.455,ink,metal);
  oval(m,x,2.178,z,3.942,.722,1.189,.551,teak,wood);
  oval(m,x,2.899,z,4.026,.077,1.272,.567,pearl,stone);
  oval(m,x,2.975,z,3.826,.026,1.129,.507,copper,metal);
  solid(x,2,z,3.924,1.549,1.207);
  for(let j=-10;j<=10;j++)for(let k of sides)d.panel(x+j*.127,2.561,z+k*.596,.043,.646,.031,walnut,wood);
  smallGifts(m,d,x,z);
  pendant(m,d,x,4.981,z,2.469,.517);
  act(8.33,2,z+1.316,'月澜选物 · 伴手礼',()=>Trips.pick('湾岸小礼','挑选柜中的双莓果酱、云瀑明信片、花茶与手工皂。',[
   ['双莓果酱与明信片','好礼',()=>Life9.open('store',{id:'mall',category:'gift'}),true],
   ['花茶与海盐皂','生活',()=>Life9.open('store',{id:'mall',category:'mall'})]
  ]),1.974)
 }
 function diningRoom(m,d){
  // Keep the view to the south and the circulation aisle on the west.
  for(let i of [0,1]){
   const u=8.962+i*3.291;
   oval(m,u,2,4.46,2.886,.673,.512,.247,0xac9375,wood,5);
   oval(m,u,2.673,4.46,2.951,.079,.534,.252,pearl,stone,5);
   oval(m,u,2.753,4.46,2.733,.014,.371,.179,0x514b3e,mat,4);
   solid(u,2,4.46,2.86,.915,.538);
   for(let n=-3;n<=3;n++)frond(d,u+n*.364,2.762,4.46,.341+.229*cos(n+i),6,84+n,false);
   for(let s of sides){
    m.panel(u+s*1.221,3.643,4.46,.048,1.779,.048,gold,metal);
    m.panel(u,4.546,4.46+s*.016,2.505,.064,.034,teak,wood)
   }
   for(let j=-3;j<=3;j++){
    const x=u+j*.313;
    d.pole([x,4.506,4.46],[x,4.223+.043*cos(j),4.46],.011,copper,metal,6);
    d.disc(x,4.206+.043*cos(j),4.46,.032,.06,warm,light,9)
   }
  }
  // Coved timber over the four seats, subtly raked towards the bay.
  for(let j=0;j<14;j++){
   const t=j/13,z=.893+7.453*t;
   m.panel(10.143,6.831+.186*sin(PI*t),z,7.079,.218,.187,j%2?0xc3a582:0xd6c1a4,wood)
  }
  for(let k of sides){
   const x=10.143+3.261*k;
   m.panel(x,7.131,4.607,.087,.721,7.696,teak,wood);
   m.panel(x,6.747,4.607,.071,.056,7.623,warm,light)
  }
  const x=10.13,v=-1.682;
  for(let k of sides){
   const u=x+.854*k;
   d.panel(u,3.442,v+.178,.571,.419,.037,ink,metal,0,[-.159,0,0]);
   listCard(d,'食庭菜单',u,3.445,v+.203,.556,'澜月食庭',['restaurant','breakfast','juice','cake'],0,-.159);
   decanter(d,u-.319*k,3.23,v-.064,k>0?0xbc5948:0x48868c)
  }
  // The customer display sits just in front of the terminal's angled glass.
  print(d,'点单屏',x,3.39,v+.048,.387,.212,(p,w,h)=>{
   p.fillStyle='#173b4c';p.fillRect(0,0,w,h);p.fillStyle='#f8ede1';p.font='600 29px sans-serif';
   p.fillText('澜月食庭',17,49);p.fillStyle='#9bd3cc';p.font='21px sans-serif';p.fillText('吧台点餐   ·   E',18,91)
  },0,-.269,224)
 }

 function welcomeDesk(m,d){
  // Guest-facing fascia, stone countertop return, concealed strip and dry joint.
  for(let j=-23;j<=23;j++){
   const x=-8.25+.101*j;
   m.panel(x,2.598,-5.671,.067,.623,.041,j%5?0xd7c9ac:0xc8b99d,mat);
   if(j%4===0)d.panel(x-.042,2.608,-5.674,.009,.59,.016,copper,metal)
  }
  m.panel(-8.25,3.019,-5.664,4.892,.052,.053,walnut,wood);
  d.panel(-8.25,2.983,-5.664,4.751,.023,.031,warm,light);
  // A sampling tray, chilled towels, berry cakes and an illustrated key folio.
  const x=-8.309,z=-4.846;
  oval(d,x,3.158,z,1.559,.039,.532,.117,teak,wood,5);
  oval(d,x,3.198,z,1.512,.012,.483,.101,ink,mat,4);
  for(let s of sides){
   d.pipe([[x+s*.711,3.177,z-.132],[x+s*.761,3.277,z-.129],[x+s*.761,3.277,z+.129],[x+s*.711,3.177,z+.132]],.012,gold,metal,6,12);
   const u=x-.242+.091*s;
   d.pole([u,3.297,z-.142],[u,3.297,z+.151],.081,linen,fabric,14);
   d.pole([u,3.297,z-.148],[u,3.297,z-.142],.052,0xb7cdc8,fabric,14);
   d.pole([u,3.298,z-.029],[u,3.298,z+.039],.084,0x46868c,fabric,14)
  }
  patisserie(d,x+.474,3.212,z,0);
  decanter(d,x-.556,3.212,z,0x487a80);
  for(let i=0;i<2;i++){
   const u=x+.058+.157*i;
   turned(d,u,3.212,z,[[.045,0],[.066,.162],[.058,.167],[.052,.098]],sky,glass,13);
   d.disc(u,3.273,z,.049,.115,0xb4444a,mat,14);
   d.bulb(u,3.339,z,.023,.026,.023,ink,mat)
  }
  d.panel(-8.882,3.183,-5.283,.458,.028,.331,0x31707a,fabric,0,[0,.172,0]);
  d.panel(-8.871,3.207,-5.277,.369,.016,.221,linen,mat,0,[0,.172,0]);
  d.pole([-8.98,3.226,-5.311],[-8.772,3.226,-5.264],.011,gold,metal,7);
  for(const s of sides){
   const u=-8.25+2.376*s;
   turned(d,u,3.158,-4.989,[[.109,0],[.138,.063],[.146,.193],[.079,.287],[.071,.417],[.062,.422]],s===1?0x5b9097:0xf4e5ce,mat,18);
   for(let j=-3;j<=3;j++){
    const x=u+.081*j,y=3.918+.113*sin(j*1.754+s),z=-5.008+.127*cos(j);
    d.pole([u,3.514,-4.989],[x,y,z],.007,0x4c6a48,mat,5);
    const q=(a,t)=>[x+.105*sin(a)*t,y+.093*t,z+.099*cos(a)*t];
    for(let n=0;n<6;n++){
     const a=n*TAU/6;
     d.face([x,y,z],q(a-.518,.681),q(a,1),q(a+.518,.681),j%2?0xd89374:pearl,fabric)
    }
    d.bulb(x,y+.059,z,.029,.041,.029,0xe9a855,mat)
   }
  }
  // Finish only the opaque cheek next to the shop window, never the glass.
  const dx=4.156,dz=6.099,len=hypot(dx,dz);
  const v=(r,w)=>[10.493+(r*dx-w*dz)/len,-11.768+(r*dz+w*dx)/len];
  for(const [a,b] of [[.025,1.844],[len-1.349,len-.043]]){
   strip(m,v(a,.26),v(b,.26),4.697,.047,5.346,0xdecab0,mat);
   strip(m,v(a,.304),v(b,.304),2.388,.056,.758,teak,wood);
   strip(m,v(a,.327),v(b,.327),2.793,.042,.054,gold,metal);
   for(let j=0;j<5;j++){
    const u=L(a,b,(j+.5)/5);
    strip(m,v(u-.027,.331),v(u+.027,.331),4.997,.076,4.337,teak,wood)
   }
  }
 }

 function reception(m,d){
  welcomeDesk(m,d);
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
  picture(m,-8.26,4.571,-2.62,5.618,2.393,4);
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

 // The eastern run of the existing podium is a two-ended, covered water
 // gallery. Its wet shell is independent of both terrace floor and landscape.
 const basin={cx:16.565,cz:2.295,w:2.314,len:7.95,top:2.235};
 function shell(m){
  const {cx:x,cz:z,w,len,top:y}=basin,left=x-w/2,right=x+w/2,a=z-len/2,b=z+len/2;
  const deck=(u,v,r,s,t=2)=>{
   const h=t-1.184;
   m.panel((u+v)*.5,t-h*.5,(r+s)*.5,v-u,h,s-r,pearl,stone);
   slab((u+v)*.5,t,(r+s)*.5,v-u,s-r,h)
  };
  deck(-15,15.039,-16,14.7);
  deck(15.039,18.568,-16,-4.255);
  deck(15.039,18.568,8.971,14.7);
  deck(15.039,18.568,-4.255,a,y);deck(15.039,18.568,b,8.971,y);
  deck(15.039,left,a,b,y);deck(right,18.568,a,b,y);
  m.panel(x,.569,z,w,.49,len,0x4594a0,stone);
  slab(x,.814,z,w,len,.49);
  for(let k of sides){
   const end=z+k*len/2;
   if(k===1)for(let j=0;j<3;j++){
    const h=1.956-.298*j,t=end-k*(j+.5)*.39;
    m.panel(x,(.814+h)/2,t,w,h-.814,.39,ice,stone);
    m.panel(x,h+.005,t-k*.134,w-.045,.011,.052,ocean,mat)
   }
   const u=x+k*(w/2+.155);
   m.panel(u,y+.008,z,.314,.033,len+.573,0xd6d0be,stone);
   m.panel(x,y+.008,end+k*.145,w,.033,.291,0xd6d0be,stone);
   m.panel(u-.144*k,1.531,z,.028,1.364,len,0x638990,stone);
   m.panel(u-.148*k,2.134,z,.033,.128,len,blue,mat)
  }
  recorded.pools.push([x+X,z+Z,w,len,0]);
  game.surface((px,pz)=>{
   const u=w*.5-abs(px-X-x),v=len*.5-abs(pz-Z-z);
   if(u<0||v<0)return null;
   return max(2.17-.91*min(1,u,v),pz-Z>z&&v<1.17?1.956-.298*Math.floor(v/.39):1.26)
  });
  // The deep side beam of the original deck supports the two end landings.
  for(let v of [-3.62,8.128]){
   m.panel(16.749,.883,v,3.671,.481,.478,pale,stone);
   solid(16.749,.643,v,3.671,.481,.478)
  }
 }
 function bathHouse(m,far){
  const {cx:x,cz:z,w,len,top:y}=basin,a=z-len/2,b=z+len/2;
  const g=layer('水院 · 梳洗间与拱肋',x,3.88,z,38);
  const south=9.654,north=-4.971,span=south-north,mid=(south+north)/2;
  // Three-sided glazed enclosure with a deep, lean-to light scoop. Leave
  // both ends of the aisle open. The long inner face shares the bistro wall.
  m.panel(x,6.181,mid,3.98,.358,span+.379,pearl,stone);
  slab(x,6.36,mid,3.98,span+.379,.358);
  m.panel(18.51,6.014,mid,.131,.252,span+.431,blue,metal);
  for(let k of sides){
   const u=x+1.548*k;
   m.panel(u,5.93,mid,.228,.177,span,teak,wood);
   m.panel(u,5.832,mid,.074,.025,span,warm,light)
  }
  wall(m,[14.751,7.783],[14.751,south],2,4.04,.277);
  wall(m,[18.279,north],[18.279,south],2,.646,.242,pale,stone);
  for(let i=0;i<8;i++){
   const v=north+span*i/7;
   m.panel(18.274,4.027,v,.208,4.053,.156,ink,metal);
   if(i<7){
    const next=v+span/7;
    ribbon(m,[18.255,v],[18.255,next],2.628,5.994,sky,glass);
    m.panel(18.26,5.749,(next+v)/2,.107,.398,next-v,pearl,stone);
    g.panel(18.18,3.131,(v+next)/2,.029,.031,next-v,copper,metal)
   }
  }
  line([18.273,north],[18.273,south],.233,2,4.001,'wall');
  for(let k of sides){
   const v=k<0?north:south;
   for(let j of sides){
    const u=x+j*1.379;
    m.panel(u,4.018,v,.886,4.036,.287,0x799999,stone);
    solid(u,2,v,.895,4.036,.287);
    m.panel(u-j*.438,3.362,v,.052,2.728,.344,gold,metal)
   }
   m.panel(x,5.393,v,1.914,1.284,.314,ink,metal);
   solid(x,4.751,v,1.914,1.284,.314);
   sign(g,x,5.342,v+.171*k,1.772,'月 澜 水 院','I N D O O R   /   P O O L',k<0?PI:0);
   for(let i=0;i<8;i++){
    const u=x+.192*(i-3.5);
    g.panel(u,2.239,v-.915*k,.183,.021,.363,teak,wood)
   }
   const edge=z+k*len*.5,railX=x+.897*k;
   g.pipe([[railX,y,edge+k*.767],[railX,y+.581,edge+k*.767],[railX,y+.802,edge+k*.623],
     [railX,y+.841,edge],[railX,2.286,edge-k*.91],[railX,1.238,edge-k*.975]],.038,silver,metal,8,24);
   solid(railX,1.311,edge-.101*k,.078,1.77,1.827);
   if(k===-1){
    // A separate steel return ladder is clear of the northern walk-out.
    for(let t of [-.791,-.344]){
     g.pipe([[x+t,y,edge-.616],[x+t,2.82,edge-.616],[x+t,2.976,edge-.297],
      [x+t,2.84,edge+.129],[x+t,2.373,edge+.171],[x+t,1.074,edge+.171]],.033,silver,metal,8,16)
    }
    for(let j=0;j<4;j++)g.panel(x-.567,1.208+.271*j,edge+.171,.467,.059,.12,teak,wood);
    solid(x-.567,1.099,edge-.214,.514,1.929,.988)
   }
   for(let j of sides){
    const u=x+j*1.436;
    for(let h=0;h<4;h++){
     g.panel(u,y+.018,edge+k*(.412+.032*h),.284,.012,.016,blue,mat)
    }
   }
  }
  for(let j=0;j<13;j++){
   const v=mid+(j-6)*1.118,p=i=>[x+1.591*sin(i*PI/16),5.176+.728*cos(i*PI/16),v];
   for(let i=-8;i<8;i++)beam(g,p(i),p(i+1),.081,.078,j%3?teak:0x9b7653,wood);
   for(let k of sides){
    g.panel(x+1.591*k,5.507,v,.08,.659,.08,teak,wood);
    g.disc(x+k*1.244,5.586,v,.05,.035,warm,light,10)
   }
  }
  // Ceramic coping, mineral stripes, a ladder-landing linen niche and
  // frosted glass at the bistro sightline. The east sea windows stay clear.
  for(let k of sides){
   for(let j=-11;j<=11;j++){
    const v=z+j*.331;
    g.panel(x+k*1.308,y+.027,v,.292,.006,.009,0x8d998e,mat);
    g.panel(x+k*1.137,2.028,v,.009,.066,.317,j%3?sky:pale,mat)
   }
   g.panel(x+k*1.356,3.012,z,.055,.037,len,teak,wood);
   for(let j=-2;j<=2;j++)g.pole([x+k*1.356,3.012,z+j*1.873],[x+k*1.356,y,z+j*1.873],.019,copper,metal,6);
   solid(x+k*1.356,y,z,.07,.805,len)
  }
  for(let j=0;j<28;j++){
   const v=-1.664+.33*j;
   g.panel(15.008,3.354+.088*sin(.36*j),v,.092,2.231+.363*sin(.36*j),.061,j%3?teak:0xa78568,wood,0,[0,.37,0])
  }
  for(let v of [7.91,-3.229]){
   const u=15.302;
   g.panel(u-.179,3.039,v,.071,1.598,1.171,walnut,wood);
   for(let i=0;i<4;i++)g.panel(u,2.344+i*.473,v,.492,.062,1.172,teak,wood);
   for(let i=0;i<2;i++)for(let j of [-1,0,1]){
    const h=2.522+i*.473,b=v+.329*j;
    g.pole([u-.171,h,b],[u+.221,h,b],.143,i?linen:sky,fabric,14);
    g.pole([u+.222,h,b],[u+.228,h,b],.081,i?pale:blue,fabric,12)
   }
   solid(u,y,v,.51,1.628,1.18);
   decanter(g,u,3.795,v);decanter(g,u,3.795,v+.244,blue)
  }
  act(16.28,y,7.934,'水院 · 浴巾与泳具',()=>Trips.pick('月澜水院','池畔用品',[
   ['泳池浴巾','生活用品',()=>Life9.open('store',{id:'mall',category:'mall'}),true],
   ['浮潜面镜','水上装备',()=>Life9.open('store',{id:'mall',category:'sport'})]
  ]),1.532);
  act(x,1.26,z,'水院 · 水中小憩',()=>sit('月澜 · 水院',x,2.63,z,PI-.859,-.052,71),1.552);
  far.panel(x,4.165,mid,3.699,4.206,span,blue,plain);
  g.end()
 }

 function lobby(m,distance){
  const decor=layer('月澜 · 礼宾',.5,4,-1,79),d=layer('月澜 · 餐具与装置',4,3,0,46);
  windRose(decor,2,2.337,1.34);
  elevator(m,d,2,0);reception(decor,d);bistro(decor,d);
  guestServices(decor,d);boutique(decor,d);diningRoom(decor,d);
  // A high colonnade. The line from reception to the lift is free of obstacles.
  shell(m);bathHouse(m,distance);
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
  windRose(detail,y);roofGallery(d);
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
  MoonDeck46.install({roof,layer,finish,cushion,turned});
  for(let k of sides){
   const x=k*5.713;
   solid(x,y,3.126,3.816,1.017,1.073);solid(x,y,4.811,1.392,.512,1.401);
   act(k*3.257,y,3.685,'望月台 · 倚海小坐',()=>sit('望月台 · 海风',x,y+1.31,3.213,PI+k*.431,-.185,64,null,true),1.891);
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
  const water=new T.InstancedMesh(boxG,matPool,2);
  // matPool projects the instance axes in absolute coordinates.
  water.setMatrixAt(0,new T.Matrix4().makeScale(w,.04,depth).setPosition(X+cx,2.154,Z+cz));
  // The pool shader traces steps from local -X, the south water-court entrance.
  water.setMatrixAt(1,new T.Matrix4().makeRotationY(PI*.5).scale(new V(basin.len,.04,basin.w)).setPosition(X+basin.cx,2.154,Z+basin.cz));
  water.setColorAt(1,new T.Color(1,1,1));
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
  poolFinish(m,d,x0,x1,z0,z1,top);sunClub(m,d);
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
 const textiles36=BayBed36.install({
  rooms,lists:pillowPlan36,origin:{x:X,z:Z},finish,materials:{mat,metal,glass},
  sleeve(parent,r){
   // Same artwork ID and existing paper cache as this room's framed edition.
   const i=r.n-1,a=-.182;
   print({parent},'湾岸版画 '+i+' '+editionNames[i],1.781-.045*sin(a),.784,-.657-.045*cos(a),
      .174,.073,estampe(i),a,-PI*.5,672)
  }
 });
 detailCallbacks.push(({position:p},q)=>{
  const x=p.x-X,z=p.z-Z,dy=p.y-31.8,dist=x*x+z*z+dy*dy;
  const size=q===0?.719:q===1?.886:1;
  root.visible=dist<(1230*size)**2;
  if(!root.visible){textiles36.restore();return}
  body.visible=dist<(206*size)**2;low.visible=!body.visible;
  if(!body.visible){textiles36.restore();return}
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
  const room45=rooms[Math.floor((p.y-F+.21)/H)];
  LagunaSalon45.update(room45,x,p.y,z,q);
  textiles36.update(room45,p,q)
 });
 return {root,rooms,hotelRooms:rooms,roomHere,allowedAt,enterHotel,visit,lift,levels,actions,front,landing,doors,linenStatus36:textiles36.status,origin:{x:X,z:Z}}
})();
