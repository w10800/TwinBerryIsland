// Lift10 | 观景梯. Insert after travel and before play.
// Local +z is out of the car. The door is z=0. The live window and a clipped threshold link
// an isolated real 3-D car and shaft to the original (batched) world meshes.
// Both are rendered at the rider's actual world eye on the current frame.
const Lift10=(()=>{
 const L=R8.lerp,sat=u=>clamp(u,0,1),ease=u=>{u=sat(u);return u*u*u*(10+u*(-15+6*u))};
 const tween=(a,b,t)=>ease((t-a)/(b-a)),nearFloor=(arr,h)=>arr.reduce((k,p,j)=>abs(p.y-h)<abs(arr[k].y-h)?j:k,0);
 const portalZ=-3.96,eyeZ=-1.837,eyeH=1.627,carH=2.782;
 let active=null,kit=null;
 const bronze=0xb59874,grain=0x8b7156,champ=0xd0b58a,dark=0x273638,ink=0x143438,
  milk=0xf1eae0,fog=0xbec6be,ivory=0xeee9d9,gold=0xffe2af,glow=0xfff3d6;
 function skin(name,color,shine,spec){
  const m=new T.MeshPhongMaterial({color,vertexColors:true,side:T.DoubleSide,shininess:shine,specular:spec});
  m.name=name;m.userData.islandLight=true;return m
 }
 function makeKit(){
  const carScene=new T.Scene(),pod=R8.group('海景轿厢',carScene);
  const m=R8.model(pod,false),l=R8.luminous;
  const satin=skin('银铜 · 拉丝',0xffffff,61,0x86755e),glass=skin('浅色低铁夹胶',0xffffff,113,0xcad8dd);
  const stone=Haven.stone,wood=R8.oak,slate=skin('深色镀钛',0xffffff,37,0x424d48);
  glass.opacity=.096;glass.transparent=true;glass.depthWrite=false;
  const shade=new T.HemisphereLight(0xfff5e7,0xb4c2ce,1.34),wallLight=new T.DirectionalLight(0xffecd8,1.28);
  const lamp=new T.PointLight(0xffe4bc,7.28,6.18,1.73);
  lamp.position.set(-.41,2.491,-1.729);pod.add(lamp);
  wallLight.position.set(1.2,3.7,-3.8);carScene.add(shade,wallLight);
  // The moving car is bounded on every side. Chamfered kick plates,
  // continuous timber handrails and a softly lit ceiling surround the view.
  m.panel(0,-.093,-1.767,3.723,.186,3.836,ivory,stone);
  m.panel(0,carH+.121,-1.767,3.79,.241,3.814,milk,stone);
  for(let k of [-1,1]){
   m.panel(1.751*k,1.385,-1.716,.128,2.91,3.512,dark,slate);
   m.panel(1.649*k,.102,-1.717,.092,.193,3.423,bronze,satin);
   m.panel(1.614*k,.206,-1.717,.054,.023,3.427,gold,l);
   m.panel(1.656*k,1.479,-1.739,.086,2.461,3.411,0xb6a68e,wood);
   m.panel(1.592*k,1.795,-1.805,.046,1.334,1.729,dark,slate);
   m.panel(1.489*k,1.743,-1.847,.083,.292,1.076,bronze,satin,.018);
   m.panel(1.445*k,1.743,-1.847,.024,.262,1.051,dark,slate,.009);
   for(let j=-8;j<=8;j++){
    const z=-1.805+j*.093;
    m.panel(1.552*k,1.789,z,.066,1.31,.034,j%3?bronze:champ,satin,0,[0,.298*k,0])
   }
   for(let j=0;j<5;j++){
    const z=-.204-j*.751;
    m.panel(1.586*k,1.446,z,.093,2.436,.027,k>0?bronze:dark,satin);
    if(j===0||j===4)m.panel(1.526*k,1.513,z,.022,2.268,.018,gold,l)
   }
   m.panel(1.535*k,2.708,-1.77,.21,.168,3.48,bronze,satin);
   m.panel(1.407*k,2.721,-1.77,.053,.042,3.474,glow,l);
   m.pole([k*1.477,.964,-.37],[k*1.477,.964,-3.284],.043,grain,wood,16);
   for(let z of [-.459,-1.755,-3.189])m.pole([k*1.474,.964,z],[k*1.633,.964,z],.026,bronze,satin,10);
   m.panel(1.335*k,.006,-1.757,.026,.012,2.966,bronze,satin);
   m.panel(1.286*k,.006,-1.757,.008,.012,2.927,dark,satin);
   m.panel(1.545*k,1.358,-3.391,.286,2.774,.13,dark,slate);
   m.panel(1.417*k,1.342,-3.327,.058,2.691,.031,bronze,satin);
   m.panel(1.331*k,1.391,-3.337,.019,2.605,.026,gold,l);
   for(let j=0;j<3;j++)m.disc(k*.997,2.739,-.793-j*.936,.061,.029,gold,l,20)
  }
  for(let z of [-.284,-3.229])m.panel(0,.006,z,2.675,.011,.025,bronze,satin);
  for(let k of [-1,1])for(let j=0;j<18;j++)m.panel(k*(.571+j*.043),2.743,-1.732,.018,.054,3.314,grain,wood);
  m.panel(0,2.722,-1.716,.957,.039,2.797,dark,slate);
  m.panel(0,2.683,-1.716,.842,.044,2.691,glow,l);
  for(let z of [-3.295,-.151])m.panel(0,2.688,z,3.286,.106,.143,bronze,satin);
  // Brass mullions and curved handrail on the panoramic side.
  m.panel(0,.217,-3.442,3.429,.436,.181,dark,slate);
  m.panel(0,.419,-3.317,3.283,.066,.099,bronze,satin);
  m.panel(0,2.605,-3.449,3.471,.386,.246,dark,slate);
  m.panel(0,2.438,-3.308,3.122,.039,.047,champ,satin);
  m.panel(0,1.422,-3.451,3.084,2.041,.022,0xb7dae4,glass);
  m.pipe([[-1.478,.964,-3.201],[-1.42,.964,-3.245],[-1.153,.964,-3.251],[1.153,.964,-3.251],[1.42,.964,-3.245],[1.478,.964,-3.201]],.036,bronze,satin,12,22);
  for(let x of [-1.17,1.17]){
   m.panel(x,1.433,-3.385,.026,2.027,.047,dark,slate);
   m.pole([x,.966,-3.393],[x,.966,-3.238],.024,bronze,satin)
  }
  // A recessed header, bronze returns, a tactile call panel and two
  // independently translating leaves on the threshold.
  m.panel(0,2.649,-.058,3.54,.326,.224,dark,slate);
  m.panel(0,2.489,-.037,3.464,.053,.213,champ,satin);
  m.panel(0,.015,-.023,3.444,.028,.319,0x9d9f94,satin);
  for(let z of [-.132,-.083,-.032,.022,.074])m.panel(0,.033,z,3.343,.008,.009,dark,slate);
  const doorFrame=[],leaves=[],bands=[];
  for(let k of [-1,1]){
   const g=R8.group('厅门边框',pod),frame=R8.model(g,false);
   frame.panel(k*.557,1.253,-.04,1.114,2.564,.214,dark,slate);
   frame.panel(k*.084,1.259,-.036,.118,2.537,.281,bronze,satin);
   frame.panel(k*.151,1.233,-.168,.023,2.46,.025,gold,l);
   for(let j=0;j<7;j++)frame.panel(k*(.217+j*.073),1.252,-.159,.029,2.516,.021,grain,wood);
   if(k===1){
    frame.panel(.31,1.345,-.182,.194,.615,.034,ink,slate,.012);
    for(let i=0;i<5;i++)frame.pole([.31,1.137+.106*i,-.195],[.31,1.137+.106*i,-.216],.032,i===4?glow:champ,i===4?l:satin,12)
   }
   frame.end();doorFrame.push(g);
   const leaf=R8.group(k<0?'左侧移门':'右侧移门',pod),b=R8.model(leaf,false);
   b.panel(k*.497,1.257,-.006,1.009,2.522,.089,0xac9880,satin);
   for(let s of [-1,1]){
    b.panel(k*.041,1.259,s*.051,.019,2.513,.013,0x665741,satin);
    b.panel(k*.937,1.257,s*.053,.049,2.491,.021,champ,satin);
    b.panel(k*.891,1.257,s*.052,.011,2.49,.018,0x796955,satin);
    for(let j=0;j<8;j++){
     const f=t=>[k*t,1.249+j*.017+.071*sin(PI*2*t),s*.054];
     for(let i=0;i<18;i++){
      const a=f(i/20),v=f((i+1)/20);
      b.face(a,v,[v[0],v[1]+.005,v[2]],[a[0],a[1]+.005,a[2]],j%3?0x876e56:champ,satin)
     }
    }
   }
   b.end();leaves.push(leaf)
  }
  // Window reveal with an inset independent floor display. Keep both
  // readouts within a seated or standing user's normal field of view.
  m.panel(0,2.342,-3.315,.936,.252,.066,bronze,satin,.027);
  m.panel(0,2.342,-3.277,.907,.219,.026,dark,slate,.015);
  m.panel(0,2.508,-.194,.932,.249,.062,bronze,satin,.023);
  m.panel(0,2.508,-.235,.906,.218,.027,dark,slate,.012);
  for(let k of [-1,1]){
   m.panel(k*1.421,.737,-3.301,.058,.638,.085,bronze,satin);
   for(let j=0;j<4;j++){
    const a=1.556+j*.024;
    m.panel(k*a,1.361,-3.322,.011,2.404,.028,champ,satin)
   }
  }
  m.end();
  // A depth-only portal mask keeps the side and roof edges of the
  // independent shaft behind the existing entrance in the lobby.
  const cut=R8.group('门头遮挡',pod);
  const maskMat=new T.MeshBasicMaterial({colorWrite:false,depthWrite:true,side:T.DoubleSide});
  const maskGeo=new T.PlaneGeometry(1,1),mask=[];
  for(let i=0;i<4;i++){
   const o=new T.Mesh(maskGeo,maskMat);o.renderOrder=-100;o.frustumCulled=false;cut.add(o);mask.push(o)
  }
  // Sills and landing indicators are attached to the shaft, not the cabin.
  for(let j=0;j<7;j++){
   const g=R8.group('井道 · 层间横梁',pod),b=R8.model(g,false);
   b.panel(0,.0,-3.724,4.419,.169,.113,0x27343a,slate);
   b.panel(0,.099,-3.714,4.419,.032,.126,champ,satin);
   b.panel(0,.139,-3.705,4.419,.024,.085,gold,l);
   for(let k of [-1,1])b.panel(1.152*k,-.093,-3.683,.133,.224,.052,bronze,satin);
   b.end();bands.push(g)
  }
  const led=document.createElement('canvas');led.width=512;led.height=116;
  const tex=new T.CanvasTexture(led);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
  const legend=new T.MeshBasicMaterial({map:tex,toneMapped:false});
  for(const [y,z,a] of [[2.342,-3.261,0],[2.508,-.251,PI]]){
   const o=new T.Mesh(new T.PlaneGeometry(.881,.197),legend);o.position.set(0,y,z);o.rotation.y=a;pod.add(o)
  }
  const signs=[-1,1].map((k,i)=>{
   const o=new T.Mesh(new T.PlaneGeometry(1.003,.226),legend);o.position.set(k*1.429,1.743,-1.847);o.rotation.y=-k*PI/2;pod.add(o);return o
  });
  const portal=(z,w,h,cy)=>{
   const rt=new T.WebGLRenderTarget(8,8,{depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   const mat=new T.ShaderMaterial({uniforms:{live:{value:rt.texture}},vertexShader:`varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D live;varying vec2 t;void main(){
      vec3 q=texture2D(live,t).rgb;
      gl_FragColor=vec4(mix(q,q*q*(3.-2.*q),.113),1.);
    }`});
   const pane=new T.Mesh(new T.PlaneGeometry(w,h),mat);
   pane.position.set(0,cy,z);pod.add(pane);
   return {pane,w,h,cy,z,rt,cam:new T.PerspectiveCamera()}
  };
  const rear=portal(portalZ,4.824,3.59,1.432);
  let old='';
  function display(floor,to,arrow){
   const key=[floor,to,arrow].join('-');if(key===old)return;
   old=key;
   const p=led.getContext('2d');p.fillStyle='#102426';p.fillRect(0,0,512,116);p.fillStyle='#efdfa6';
   p.textAlign='center';p.font='600 77px Arial';p.fillText(floor,192,83);
   p.fillStyle='#88d8c2';p.font='600 74px Arial';p.fillText(arrow,59,81);
   p.font='32px Arial';p.fillStyle='#eadcc6';p.fillText('TO  '+to,398,69);tex.needsUpdate=true
  }
  return {carScene,pod,shade,lamp,wallLight,leaves,doorFrame,bands,cut,mask,rear,display,signs}
 }
 // Positive local z faces the lobby, local -z faces the water. The pane
 // camera is off axis. Moving the near rectangle beyond the back of the
 // building excludes the original floors and walls without hiding the island.
 function through(w,s,quality,full){
  const r=w.rt,c=w.cam,width=w.w;
  const u=s.localX,h=s.eyeY-w.cy;
  const d=s.localZ-w.z;
  if(d<.025)return;
  const n=max(d,s.clearance+s.localZ);
  const pixels=clamp(Math.round(canv.width*.892),424,full?1680:quality===0?648:1104);
  const aspect=width/w.h;
  r.setSize(pixels,Math.round(pixels/aspect));
  c.position.copy(cam.position);
  c.rotation.set(0,s.rot,0,'YXZ');
  c.near=n;c.far=4900;
  c.projectionMatrix.makePerspective((-width*.5-u)*n/d,(width*.5-u)*n/d,(w.h*.5-h)*n/d,(-w.h*.5-h)*n/d,n,4900);
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();c.updateMatrixWorld(true);
  const rt=ren.getRenderTarget(),pending=ren.shadowMap.needsUpdate;
  const a=fx.bounce.value,b=offshore.bounce.value;
  try{
   ren.shadowMap.needsUpdate=false;fx.bounce.value=offshore.bounce.value=0;
   ren.setRenderTarget(r);ren.clear();ren.render(scene,c)
  }finally{
   ren.setRenderTarget(rt);ren.shadowMap.needsUpdate=pending;fx.bounce.value=a;offshore.bounce.value=b
  }
 }
 function world(s,full,thresholdNear=null){
  // Retain the game's normal shadows, color grade and AA during approach.
  const original=s.draw;
  try{s.draw=null;optics.frame(full,thresholdNear)}finally{s.draw=original}
 }
 function render(s,full){
  if(s.phase==='approach'||s.phase==='clear'){world(s,full);return}
  const k=kit||(kit=makeKit()),q=full?2:optics.quality(),outside=s.localZ>.162;
  const cosView=cos(P.yaw+s.rot),frontward=cosView<0;
  const showHall=cosView<.317&&s.door>.0001;
  const hall=outside||showHall;
  const showScenery=cosView>-.331&&(s.localZ<0||s.door>.0001);
  if(showHall&&s.localZ<.156){
   // Clip the old static gateway at the architrave. Render the real
   // destination directly to the game framebuffer, even beside the sill.
   const oldNear=cam.near;
   try{
    world(s,full,max(.085,(.19-s.localZ)*1.139))
   }finally{cam.near=oldNear;cam.updateProjectionMatrix()}
  }else if(hall)world(s,full);
  else if(showScenery){
   for(const f of detailCallbacks)f(cam,q,full);
   sky.position.copy(cam.position);sea.position.set(Math.round(cam.position.x*2)/2,0,Math.round(cam.position.z*2)/2)
  }
  k.pod.position.set(s.axis.x,s.localY,s.axis.z);k.pod.rotation.y=s.rot;
  k.shade.intensity=1.542-nightMix.value*.824;k.lamp.intensity=6.116+3.23*nightMix.value;
  k.wallLight.intensity=1.27-.759*nightMix.value;
  k.cut.visible=outside&&!frontward;
  k.rear.pane.visible=showScenery;

  if(showScenery)through(k.rear,s,q,full);
  for(let j=0;j<7;j++){
   const i=s.floor+j-4,g=k.bands[j],stop=s.stops[i];
   g.visible=!!stop;if(stop)g.position.y=stop.y-s.localY
  }
  for(let i=0;i<2;i++){
   const dir=i?1:-1;
   k.doorFrame[i].position.x=dir*s.half;
   k.leaves[i].position.x=dir*s.door*(s.half+.041);k.leaves[i].scale.x=s.half
  }
  k.display(s.label(s.floor),s.label(s.to),s.phase==='cruise'?(s.ascending?'↑':'↓'):'·');
  const x=s.half+.119;
  for(let i=0;i<4;i++){
   const o=k.mask[i];
   o.position.set(i===0?(-x-12):i===1?(x+12):0,i<2?0:i===2?14.803:-12,.109);
   o.scale.set(24,24,1)
  }
  // The mouth of the isolated shaft is depth-composited into the real hall.
  const ac=ren.autoClear,rt=ren.getRenderTarget();
  try{
   ren.setRenderTarget(null);ren.autoClear=false;
   if(hall)ren.clearDepth();else ren.clear(true,true,true);
   ren.render(k.carScene,cam)
  }finally{ren.autoClear=ac;ren.setRenderTarget(rt)}
 }
 // A bounded two-dimensional search is used for calls made from a directory
 // stand or reception. No straight-line walk through furniture or walls.
 function route(a,b){
  const distance=(a,b)=>hypot(b.x-a.x,b.z-a.z);
  const valid=(x,z)=>{
   const h=surfaceAt(x,z,a.y);
   return abs(h-a.y)<.31&&!solidAtFoot(x,z,h,.285,bodyHeight,false)
  };
  const line=(u,v)=>{
   const n=max(1,Math.ceil(distance(u,v)/.143));
   for(let i=1;i<=n;i++)if(!valid(L(u.x,v.x,i/n),L(u.z,v.z,i/n)))return false;
   return true
  };
  if(line(a,b))return [a,b];
  const queue=[{x:a.x,z:a.z,cost:0,rank:0}],costs=new Map(),D=.524;
  for(let j=0;j<3600&&queue.length;j++){
   let k=0;
   for(let t=1;t<queue.length;t++)if(queue[t].rank<queue[k].rank)k=t;
   const p=queue[k];queue[k]=queue[queue.length-1];queue.pop();
   if(distance(p,b)<2.736&&line(p,b)){
    const result=[b];let u=p;
    while(u){result.unshift(u);u=u.last}
    for(let i=0;i<result.length-2;i++){
     for(let r=result.length-1;r>i+1;r--)if(line(result[i],result[r])){result.splice(i+1,r-i-1);break}
    }
    return result
   }
   for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
    if(!dx&&!dz)continue;
    const x=p.x+dx*D,z=p.z+dz*D,cost=p.cost+D*hypot(dx,dz),key=Math.round(x/D)*10000+Math.round(z/D);
    if((costs.get(key)??1e5)<=cost+.0001||!line(p,{x,z}))continue;
    costs.set(key,cost);queue.push({x,z,cost,rank:cost+1.24*hypot(b.x-x,b.z-z),last:p})
   }
  }
  return null
 }
 function follow(list){
  const lengths=list.map((p,i)=>i?hypot(p.x-list[i-1].x,p.z-list[i-1].z):0);
  const length=lengths.reduce((a,b)=>a+b,0);
  return {length,sample(u){
   let d=sat(u)*length;
   for(let i=1;i<list.length;i++){
    if(d>lengths[i]&&i<list.length-1){d-=lengths[i];continue}
    const a=list[i-1],b=list[i],t=lengths[i]<.00001?1:sat(d/lengths[i]);
    return {x:L(a.x,b.x,t),z:L(a.z,b.z,t),a:Math.atan2(b.x-a.x,a.z-b.z)}
   }
   return list[0]
  }}
 }
 function available(p,slack=1.88){
  if(!p||!permitted9(p.x,p.y,p.z))return null;
  const a=safeSite(p.x,p.z,p.y,false,slack,state.peer);
  return a&&abs(a.y-p.y)<.316?{...a,yaw:p.yaw,pitch:p.pitch}:null
 }
 function pose(s,axis,z,y,yaw,pitch,x=0,bob=0){
  const c=cos(s.rot),u=sin(s.rot);
  s.axis=axis;s.localZ=z;s.localX=x;s.localY=y;s.eyeY=eyeH+bob;
  P.x=axis.x+c*x+u*z;P.z=axis.z-u*x+c*z;P.y=y;
  P.yaw=yaw;P.pitch=pitch
 }
 function axisAt(p,depth,rotation){
  return {x:p.x-depth*sin(rotation),z:p.z-depth*cos(rotation)}
 }
 function ride(opts){
  const o=opts||{};
  if(active||state.ride||state.boat||state.travel==='wing'||Trips.active){toast('请先结束当前行程。');return false}
  const floors=o.stops||o.levels?.map(y=>({y}));
  if(!Array.isArray(floors)||!floors.length)return false;
  const stops=floors.map(p=>({x:p.x??o.x,y:p.y,z:p.z??o.z,yaw:p.yaw??o.yaw??PI,pitch:p.pitch??o.pitch??-.052}));
  const from=o.from??nearFloor(stops,P.y)+1,to=+o.to;
  if(!Number.isInteger(from)||!Number.isInteger(to)||!stops[from-1]||!stops[to-1]||
     stops.some((p,j)=>![p.x,p.y,p.z,p.yaw,p.pitch].every(Number.isFinite)||(j&&p.y<=stops[j-1].y)))return false;
  const a=stops[from-1],b=stops[to-1],start={...P};
  if(abs(start.y-a.y)>.83||hypot(start.x-a.x,start.z-a.z)>48.2){
   toast('请到这栋楼的候梯厅乘梯。');return false
  }
  if(o.allow&&!o.allow()){toast('当前无法进入该楼层。');return false}
  if(from===to){toast('已在 '+from+'F。');return true}
  const dest=available(b,o.slack),base=available(a,1.117);
  if(!dest||!base){toast('有人正在通过电梯口，请稍后再试。');return false}
  const path=route(start,base);
  if(!path){toast('请移到电梯前再选楼层。');return false}
  if(state.modal)closeSheet();
  const track=follow(path),dist=abs(b.y-a.y);
  const rot=PI-a.yaw,depth=clamp(o.depth??1.72,.97,3.95);
  const axis=axisAt(a,depth,rot),endAxis=axisAt(b,depth,rot);
  const dot=(p,ax)=>({x:(p.x-ax.x)*cos(rot)-(p.z-ax.z)*sin(rot),z:(p.z-ax.z)*cos(rot)+(p.x-ax.x)*sin(rot)});
  const offset=dot(base,axis);
  if(offset.z<.211){toast('请让出入口，再试一次。');return false}
  const s={kind:'lift10',title:'电梯 · '+(o.title||o.id||'观景厅'),from,to,stops,floor:from,door:0,phase:'approach',ascending:b.y>a.y,
   half:clamp(o.half??1.19,.822,1.384),clearance:max(4.08,o.clearance??6.2),rot,localY:a.y,axis,localZ:depth,localX:0,eyeY:eyeH,
   buttons:[],exit:start,finished:false,transferGoal:state.nav};
  s.label=i=>o.labels?.[i-1]??(i+'F');
  const boardingAngle=-rot,face=a.yaw;
  const initialCamera=cam.position.clone(),initialFov=cam.fov;
  const nearEye=hypot(initialCamera.x-P.x,initialCamera.y-P.y,initialCamera.z-P.z)<8;
  const normalFov=glassLens.ordinary();
  const startThird=nearEye&&state.localAvatar;
  const approach=.764+track.length/3.34,open=approach+.872,enter=open+1.637;
  const turn=enter+1.316,close=turn+1.048,cruise=close+.234;
  const duration=3.293+dist/9.926,land=cruise+duration,unseal=land+.308,release=unseal+.921;
  const walkOut=release+1.756,end=walkOut+.109;
  Object.assign(s,{seconds:end,approach,open,enterTime:enter,turn,close,cruise,duration,land,unseal,release,walkOut});
  let out=dest,unlatched=false,ping=false,aim=boardingAngle,pan=0,tilt0=0;
  let waitTime=0;
  function recheck(){
   if(s.returning)return available(a,o.slack)||available(start,1.45);
   return (!o.allow||o.allow())&&available(b,o.slack)
  }
  function express(){
   s.fast=!s.fast;
   toast(s.fast?'已加快行程，平层后自动出梯。':'恢复正常速度。',1.6)
  }
  // The ordinary exit control must not snap a rider between two floors.
  function requestExit(e){
   if(active!==s||state.modal||e.type==='keydown'&&(e.code!=='Escape'||e.repeat))return;
   e.stopImmediatePropagation();e.preventDefault();
   if(s.phase==='approach'){Trips.leave(true,{...P});return}
   if(!s.fast)express()
  }
  s.buttons=[['KeyE',()=>s.fast?'正常速度':'加快行程',express,'main']];
  s.enter=()=>{
   window.addEventListener('keydown',requestExit,true);
   $('exitTrip').addEventListener('click',requestExit,true)
  };
  function status(label){
   const text=s.label(s.floor)+'  '+(s.ascending?'↑':'↓')+'  '+s.label(s.to);
   s.title='电梯 · '+s.label(s.floor)+' '+(s.ascending?'↑':'↓')+s.label(s.to);
   Trips.status(text+'　'+label,'拖动环顾　·　门开后自动出梯',sat(s.t/s.seconds))
  }
  function finish(){
   const final=(s.returning||!o.allow||o.allow())&&!solidAtFoot(out.x,out.z,out.y)?out:recheck();
   if(!final){
    const safe=available(a,o.slack)||start;
    Trips.leave(true,safe);toast('该层出口暂不可用，已返回候梯厅。');return
   }
   s.finished=true;Trips.leave(true,final);miniTime=-1e3;
   if(state.third){followDistance=.01;lastWarp=state.warp}
   toast(s.returning?'已安全返回出发层。':(o.title||'观景电梯')+'　·　'+s.label(to),1.81);if(!s.returning)o.onArrive?.(final)
  }
  s.spin=(dx,dy)=>{s.pan=clamp(s.pan+dx,-1.39,1.39);s.tilt=clamp(s.tilt+dy,-.575,.511)};
  s.net=()=>({from,to:s.to,x:s.axis.x,z:s.axis.z,y:s.localY,angle:rot,u:s.door,index:s.floor,d:s.clearance,r:s.half});
  s.tick=(dt,j)=>{
   if(s.fast)s.t+=min(.05,dt*.758);
   const t=s.t;
   if(t>=end){finish();return}
   s.spin(j.h*dt*1.4,j.v*dt);
   const panMix=tween(cruise+.251,cruise+.955,t)*(1-tween(land-.927,land,t));
   pan=s.pan*panMix;tilt0=s.tilt*panMix;
   if(t<approach){
    const u=sat(t/approach),q=track.sample(u*u*(3-2*u));
    s.phase='approach';P.x=q.x;P.z=q.z;P.y=L(start.y,a.y,ease(u));
    if(track.length>1.56&&u<.73)aim+=shortAngle(q.a-aim)*min(1,dt*7);
    const bearing=aim+shortAngle(boardingAngle-aim)*tween(.48,.999,u);
    P.yaw=start.yaw+shortAngle(bearing-start.yaw)*tween(.0,.649,u);
    P.pitch=L(start.pitch,-.038,tween(.0,.768,u));
    s.eyeY=eyeH+.027*sin(2*PI*track.length*u/.91)*sin(PI*u);status('走向电梯')
   }else if(t<open){
    pose(s,axis,offset.z,a.y,boardingAngle,-.038,offset.x);
    s.phase='opening';s.door=tween(approach,open,t);status('开门')
   }else if(t<enter){
    const u=sat((t-open)/(enter-open)),p=u*u*(3-2*u);
    s.phase='enter';s.door=1;
    pose(s,axis,L(offset.z,eyeZ,p),a.y,boardingAngle,-.038,offset.x*(1-p),.025*sin(PI*u)*sin(8*PI*u));status('进入轿厢')
   }else if(t<cruise){
    const u=tween(enter,turn,t);
    s.phase=t<turn?'turn':'closing';s.door=1-tween(turn,close,t);
    pose(s,axis,eyeZ,a.y,boardingAngle+u*PI,-.038+.118*u);status(t<turn?'请站稳':'关门')
   }else if(t<unseal){
    const u=sat((t-cruise)/duration),jolt=v=>v*v*v*(1.-.5*v);
    // Quintic velocity ramps at each end and constant-speed cruise.
    const ramp=min(.457,1.543/duration),p=u<ramp?ramp*jolt(u/ramp)/(1-ramp):u>1-ramp?1-ramp*jolt((1-u)/ramp)/(1-ramp):(u-ramp*.5)/(1-ramp);
    s.phase=t<land?'cruise':'level';s.door=0;
    const f=s.returning?1-p:p,y=L(a.y,b.y,f),ax={x:L(axis.x,endAxis.x,f),z:L(axis.z,endAxis.z,f)};
    const yaw=face-PI*tween(cruise-.021,cruise+1.379,t)+PI*tween(land-1.279,land+.137,t);
    pose(s,ax,eyeZ,y,yaw+pan,.08-.125*sin(PI*sat((t-cruise)/duration))+tilt0);
    s.floor=nearFloor(stops,y)+1;
    if(t>=land&&!ping){ping=true;chime()}
    status(t<land?(s.ascending?'上行':'下行'):'平层')
   }else{
    if(!unlatched){
     out=recheck();
     if(!out){
      waitTime+=dt;if(waitTime<2&&(!o.allow||o.allow())){s.t=unseal-.013;s.phase='level';status('等待出口');return}
      if(!s.returning){
       s.returning=true;s.ascending=!s.ascending;s.to=from;s.t=cruise;waitTime=0;ping=false;
       toast('出口或房卡状态已变，电梯将原路返回。');return
      }
      Trips.leave(true,available(a)||start);toast('请保持电梯出口畅通。');return
     }
     unlatched=true
    }
    s.floor=s.to;s.phase=t<release?'arriving':t<walkOut?'exit':'clear';s.door=tween(unseal,release,t);
    const targetAxis=s.returning?axis:endAxis,v=dot(out,targetAxis),u=sat((t-release)/(walkOut-release)),p=u*u*(3-2*u);
    pose(s,targetAxis,L(eyeZ,v.z,p),L(s.returning?a.y:b.y,out.y,p),face+shortAngle(out.yaw-face)*tween(.51,1,u),L(.08,out.pitch,ease(u)),v.x*p,.026*sin(PI*u)*sin(8*PI*u));
    status(t<release?'到站开门':'走出电梯')
   }
   state.speed=0;viewY=P.y
  };
  s.lens=()=>{
   const u=tween(.0,.716,s.t),v=tween(approach,enter,s.t)*(1-tween(release,walkOut,s.t));
   const f=L(nearEye?initialFov:normalFov,normalFov,u)+(74.-normalFov)*v;
   const x=P.x,y=P.y+s.eyeY,w=P.z;
   const q=nearEye?u:1;
   Trips.camera(L(initialCamera.x,x,q),L(initialCamera.y,y,q),L(initialCamera.z,w,q),P.yaw,P.pitch,f);
   if(startThird&&q<.465&&cam.position.distanceTo(new V(x,y,w))>.978)state.localAvatar=true
  };
  s.draw=full=>render(s,full);
  s.free=()=>{
   window.removeEventListener('keydown',requestExit,true);
   $('exitTrip').removeEventListener('click',requestExit,true);
   if(active===s)active=null;
   if(kit)kit.rear.pane.visible=false;
   if(!s.finished)s.exit=available(a)||start;
  };
  active=s;Trips.begin(s);s.tick(0,{h:0,v:0});return true
 }
 return {ride,get active(){return !!active},get state(){return active}}
})();
