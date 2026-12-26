// Flight clearance includes an entire half-span. The cached field only guides
// cruise control. Exact footprints and headroom decide takeoff and touchdown.
const ceiling9=560;
const airspace=(()=>{
 // The field stores centimetres. It includes a conservative half-diagonal
 // when rasterising thin glass or cable supports on the one-metre grid.
 const W=2501,H=2048,x0=1250,z0=1550,field=new Uint16Array(W*H);
 function stampArea(x,z,rx,rz,y,test){
  if(y<=0)return;
  const endX=min(W-1,Math.ceil(x+rx+x0)),endZ=min(H-1,Math.ceil(z+rz+z0)),v=Math.ceil(y*100);
  for(let j=max(0,Math.floor(z-rz+z0));j<=endZ;j++)
   for(let i=max(0,Math.floor(x-rx+x0));i<=endX;i++){
    let k=j*W+i;if(field[k]>=v)continue;
    if(test(i-x0,j-z0))field[k]=v
   }
 }
 for(let r of bounds){
  const w=abs(r.w*r.c)+abs(r.d*r.s)+.715,d=abs(r.w*r.s)+abs(r.d*r.c)+.715;
  stampArea(r.x,r.z,w,d,r.top,(x,z)=>hit(r,x,z,.71))
 }
 // Canopy neighbourhoods also accelerate repeated landing searches.
 const crowns=new Map();
 for(let crown of architecture.crowns){
  let [x,z,r,b,h]=crown;
  stampArea(x,z,r+.71,r+.71,h,(u,v)=>(u-x)**2+(v-z)**2<=(r+.71)**2);
  for(let i=Math.floor((x-r-1)/16);i<=Math.floor((x+r+1)/16);i++)for(let j=Math.floor((z-r-1)/16);j<=Math.floor((z+r+1)/16);j++){
   let k=i*256+j;if(!crowns.has(k))crowns.set(k,[]);crowns.get(k).push(crown)
  }
 }
 for(let j=-70;j<=-24;j++)for(let i=-167;i<=-120;i++){
  let h=stoneTop(i,j,.716);if(h>2)stampArea(i,j,.14,.14,h,()=>true)
 }
 for(let j=Math.floor(Ridge.zStart);j<=-17;j++)for(let i=Math.floor(Ridge.xStart);i<=-84;i++){
   const h=max(Ridge.mask(i,j,.65),Cladding.top(i,j));if(h<2.1)continue;
   const k=(j+z0)*W+i+x0;field[k]=max(field[k],Math.ceil(h*100))
 }
 const offsets=[];
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)if(i*i+j*j<=25)offsets.push(i*W+j);
 function clearance(x,z){
  let at=Math.round(z+z0)*W+Math.round(x+x0),h=0;
  for(let i=0;i<offsets.length;i++)h=max(h,field[at+offsets[i]]||0);
  return max(3.45,(partial9.commons?.top(x,z)??0)+1.217,groundY(x,z)+2.12,partial9.road?.ceiling(x,z)??0,partial9.harbor?.ceiling(x,z)??0,h*.01+1.184,(partial9.massif?.clear(x,z)??0)+1.315,(partial9.orchard?.clear(x,z)??0)+1.315,(partial9.plots?.top(x,z)??0)+1.22)
 }
 function open(x,z,y,pad=.604){
  if(max(partial9.harbor?.ceiling(x,z)??0,partial9.road?.ceiling(x,z)??0)>max(.05,y+.12))return false;
  for(let r of walls.get(locKey(x,z))||blank){
   if(r.top<=y+.055||!hit(r,x,z,pad))continue;
   if(r.kind==='stair'&&r.top<y+.34)continue;
   return false
  }
  for(let [u,v,r,b,h] of crowns.get(Math.floor(x/16)*256+Math.floor(z/16))||blank)
   if(h>y+.28&&(u-x)**2+(v-z)**2<(r+pad)**2)return false;
  return (partial9.massif?.mask(x,z,min(.37,pad))??-100)<=y+.38&&Cladding.top(x,z)<=y+.146&&Ridge.mask(x,z,min(pad,.466))<=max(1.675,y+.269)&&stoneTop(x,z,min(pad,.366))<y+.236
 }
 return {clearance,open}
})();
const flight={alt:25,aim:null,oldYaw:0,tilt:0,unfold:0,launchAge:0,descentAge:0,avoiding:false};
function safeSite(x,z,level,sky=false,slack=3,peer=null){
 // Look along concentric rings. Reject any location inside furniture, a person,
 // a cliff or a low roof. Respect the explicitly requested floor.
 for(let n=0;n<=Math.ceil(slack/.435);n++){
  const radius=n*.435,k=n?Math.ceil(radius*13.8):1;
  for(let i=0;i<k;i++){
   const a=TAU*i/k+n*.987,u=x+radius*cos(a),v=z+radius*sin(a);
   if(!inLagoon(u,v))continue;
   if(Ridge.within(u,v)&&Ridge.height(u,v)>3.9&&Ridge.roadDist(u,v)<2.3&&level-Ridge.height(u,v)<2.5)continue;
   const y=surfaceAt(u,v,level);
   if(!permitted9(u,y,v))continue;
   if(!Number.isFinite(y)||!sky&&abs(y-level)>.65||sky&&(y>level+.4||y< -1.3))continue;
   if(sky&&!airspace.open(u,v,y,.573))continue;
   if(solidAtFoot(u,v,y,.395,bodyHeight+.075))continue;
   if(peer&&abs(peer.y-y)<1.9&&(peer.x-u)**2+(peer.z-v)**2<1.49)continue;
   let ok=true;
   for(let [du,dv] of [[.34,0],[-.34,0],[0,.34],[0,-.34]]){
     if(abs(surfaceAt(u+du,v+dv,y)-y)>.42){ok=false;break}
   }
   if(ok)return {x:u,y,z:v}
  }
 }
 return null
}
function travelMode(){
 if(Trips.active)return Trips.active.title;
 return state.boat?'划艇':state.ride?'休息':transportNames[state.travel]||(state.swim?'游泳':state.airborne?'跳跃':'')
}
function dismount(notify=true){
 const old=state.travel;if(!old||old==='wing')return;
 state.travel='';state.bank=0;forcedView=null;stopMotion();
 if(old==='foil')P.y=surfaceAt(P.x,P.z,.36);
 state.swim=P.y<-.12&&!game.inside();
 if(notify)toast('已收起'+transportNames[old],1.53)
}
function toggleTravel(){
 if(state.modal||state.ride||dialogueNPC||Trips.active)return;
 introDone();
 if(state.travel==='wing'){toggleWing();return}
 if(state.boat){standDown();return}
 if(state.travel){dismount();return}
 if(game.inside()||!grounded){toast('先回到地面或水面再出发',1.8);return}
 if(P.y<=.02){
  if(!surfFree(P.x,P.z,P.yaw)){toast('附近有障碍，游到开阔水面再试试。');return}
  state.travel='foil';P.y=.02;state.swim=false
 }else{
  if(solidAtFoot(P.x,P.z,P.y,.448,bodyHeight+.22)||
     [-.39,.54].some(n=>solidAtFoot(P.x+n*sin(P.yaw),P.z-n*cos(P.yaw),P.y,.186,1.37))){
    toast('前后要留一点空位，走到开阔处就能骑行。',2.1);return
  }
  state.travel='scooter'
 }
 stopMotion();state.bank=0;game.cancelRace?.();
 if(P.pitch>-.035)P.pitch=-.112;
 toast(transportNames[state.travel]+(touchMode?'　·　推满摇杆加速':'　·　Shift 加速　R 收起'),2.5)
}
function surfFree(x,z,yaw){
 for(let d of [0,.86,-.78]){
   const u=x+d*sin(yaw),v=z-d*cos(yaw);
   if(surfaceAt(u,v,.25)>.029||solidAtFoot(u,v,-.097,.317,2.091))return false
 }
 return true
}
function rideWave(x,z){
 if(groundY(x,z)>-.183&&surfaceAt(x,z,.23)<.33&&!solidAtFoot(x,z,groundY(x,z))){
   dismount(false);return traverseGround(x,z)
 }
 if(!surfFree(x,z,P.yaw)){
   return false
 }
 P.x=x;P.z=z;P.y=.02;return true
}
function toggleWing(){
 if(state.modal||state.ride||dialogueNPC||Trips.active)return;
 introDone();
 if(state.travel==='wing'){
  if(state.autoLand){
   state.autoLand=false;flight.aim=null;state.climbing=true;flight.alt=max(P.y+4,airspace.clearance(P.x,P.z)+2);
   toast('已取消降落',1.6);return
  }
  let aim=safeSite(P.x,P.z,P.y,true,28,state.peer);
  if(!aim){toast('下方没有空位，先飞到海边或露台上空。');return}
  flight.aim=aim;flight.descentAge=0;state.autoLand=true;state.climbing=false;velX=velZ=0;
  const gap=rangeOf(aim);flight.cruise=gap>.22?max(23,P.y):P.y;
  if(gap>.02)for(let i=1,N=Math.ceil(gap/.45);i<=N;i++){
    const k=i/N;flight.cruise=max(flight.cruise,airspace.clearance(P.x+(aim.x-P.x)*k,P.z+(aim.z-P.z)*k))
  }
  toast((gap>1.4?'移到附近空地 · ':'')+'自动降落'+(touchMode?'':'　F 取消'),1.8);return
 }
 if(game.inside()||!airspace.open(P.x,P.z,P.y,.53)){
  toast('头顶有遮挡。走到空地，或从地图传送到主宅观景台。',3.45);return
 }
 if(state.boat)state.boat=false;
 if(state.travel)dismount(false);
 stopMotion();forcedView=null;state.travel='wing';state.autoLand=false;state.climbing=true;
 state.swim=false;state.bank=0;game.cancelRace?.();
 flight.oldYaw=P.yaw;flight.launchAge=0;flight.alt=clamp(max(P.y+13.4,24),6,ceiling9);flight.aim=null;flight.unfold=0;
 P.pitch=clamp(P.pitch,-.49,-.228);
 toast(touchMode?'飞行翼展开 · 摇杆飞行，按住升降，轻点降落':'飞行翼展开　空格上升　Q 下降　F 降落',3.3)
}
function flyWing(dt,input){
 const cruise=highSpeed?pace.wingFast:pace.wing,x0=P.x,z0=P.z,alt0=P.y;
 const rise=(+(keys.has('Space')||keys.has('KeyJ'))-+(keys.has('KeyQ')||keys.has('KeyX')));
 const bend=clamp(shortAngle(P.yaw-flight.oldYaw)/max(.015,dt),-2.1,2.1);
 flight.oldYaw=P.yaw;
 const ticks=max(1,Math.ceil(dt*100)),slice=dt/ticks;
 for(let i=0;i<ticks;i++){
  const smooth=1-Math.exp(-slice*5.66),clearance=airspace.clearance(P.x,P.z);
  if(state.autoLand){
   const a=flight.aim,gap=rangeOf(a);
   if(P.y<0&&a.y<0)flight.unfold=0;
   if(P.y<airspace.clearance(P.x,P.z)&&gap>.02)flight.unfold=max(0,flight.unfold-slice*6);
   if(gap>.018){
    if(P.y<flight.cruise-.03)P.y=min(flight.cruise,P.y+slice*14);
    else{
     const k=min(1,slice*min(16,3.9*gap+1.84)/gap);
     P.x+=(a.x-P.x)*k;P.z+=(a.z-P.z)*k
    }
   }else{
    P.x=a.x;P.z=a.z;
    flight.descentAge+=slice;
    P.y-=min(P.y-a.y,slice*min(2.3+39*flight.descentAge,clamp((P.y-a.y)*2.65,1.82,highSpeed?48:32)));
    if(P.y-a.y<.022){
     if(blocked(a.x,a.z,a.y,.326)){
       const next=safeSite(a.x,a.z,P.y+.4,true,28,state.peer);
       if(next){flight.aim=next;flight.cruise=max(P.y,airspace.clearance(a.x,a.z)+4,airspace.clearance(next.x,next.z)+4,23);continue}
       state.autoLand=false;state.climbing=true;flight.alt=max(P.y+5,21);continue
     }
     let pitch=clamp(P.pitch,-.23,.44);
     place(a.x,a.z,P.yaw,pitch,a.y);flight.aim=null;flight.unfold=0;
     toast(state.swim?'落到海面 · 可使用电动冲浪板':'飞行翼已收好',1.85);return
    }
   }
   if(gap<.05)flight.unfold=min(flight.unfold,clamp((P.y-a.y-.46)/(clearance-a.y+.1),0,1)*3);
   continue
  }
  if(rise)flight.alt=clamp((rise<0?min(flight.alt,P.y):max(flight.alt,P.y))+rise*slice*(highSpeed?37:17),3.45,ceiling9);
  if(state.climbing&&P.y>=clearance-.02)state.climbing=false;
  if(!state.climbing){
   velX+=(input.x*cruise-velX)*smooth;velZ+=(input.z*cruise-velZ)*smooth
  }
  const u=P.x+velX*slice,v=P.z+velZ*slice;
  let required=airspace.clearance(u,v);
  if(!state.climbing){
   for(let n=1;n<=4;n++){
    let sec=n*.148;
    required=max(required,airspace.clearance(u+velX*sec,v+velZ*sec)-18.6*sec+1.56)
   }
  }
  const buddy=state.peer;
  let alt=max(flight.alt,required);flight.avoiding=required>flight.alt+.8;
  if(buddy?.mode==='飞行翼'&&state.seat===1&&rangeOf(buddy)<10.8){
    // For two simultaneous launches the blue wing takes the upper track.
    const sep=3.86*clamp((10.8-rangeOf(buddy))/2.49,0,1);
    if(abs(alt-buddy.y)<sep){
     alt=buddy.y+sep<=ceiling9?buddy.y+sep:max(required,buddy.y-sep)
    }
  }
  const climbLimit=highSpeed?37:17;
  flight.launchAge+=slice;
  const upLimit=min(2.36+31.3*flight.launchAge,required>P.y?max(30,climbLimit):climbLimit);
  P.y+=clamp((alt-P.y)*6,-climbLimit,upLimit)*slice;
  if(!state.climbing&&P.y>=airspace.clearance(u,v)-.021){
    if(inLagoon(u,v)){P.x=u;P.z=v}
    else if(inLagoon(u,P.z)){P.x=u;velZ=0}
    else if(inLagoon(P.x,v)){P.z=v;velX=0}
    else velX=velZ=0
  }
  flight.unfold=min(3,flight.unfold+slice*(P.y>=clearance-.5?4.6:1.79))
 }
 state.bank+=(clamp(-input.side*.249-bend*.119,-.39,.39)-state.bank)*(1-Math.exp(-6.36*dt));
 state.speed=hypot(P.x-x0,P.z-z0)/dt;
 flight.tilt+=((P.y-alt0)/dt-flight.tilt)*(1-Math.exp(-4*dt));
 viewY=P.y;tilt=0
}
// Camera arm: sweep out from the avatar until the first obstruction and
// contract immediately. The view only lengthens gradually when the path clears.
let followDistance=0,lastWarp=-1,forcedView=null;
function preferThird(){
 return forcedView??(state.third||!!state.travel||state.boat)
}
function switchView(){
 if(state.modal||dialogueNPC||state.ride)return;
 introDone();
 if(state.travel||state.boat)forcedView=!preferThird();
 else {state.third=!state.third;forcedView=null}
 toast(preferThird()?'跟随视角':'第一人称视角',1.2)
}
function cameraClear(x,y,z,r=.196){
 if(!permitted9(x,y-.96,z))return false;
 for(const b of walls.get(locKey(x,z))||blank)
  if(y+r>b.bottom&&y-r<b.top&&hit(b,x,z,r))return false;
 if(y<stoneTop(x,z,r)+r||y<Ridge.height(x,z)+r)return false;
 const interior=game.inside();
 if(interior&&y< -1.25)return true;
 let water=groundLevel(x,z,P.y);
 return y>max(interior?-9:.079,water+r)
}
function moveView(t,dt){
 if(Land9.lens())return;
 if(Trips.active?.lens){Trips.lens(t,dt);return}
 if(Lookout.first(t))return;
 const wing=state.travel==='wing',scooter=state.travel==='scooter',foil=state.travel==='foil';
 const bob=state.ride||state.airborne?0:state.boat?.055*sin(3.6*t):state.swim?.067*sin(2.33*t):state.travel?0:sin(2*walkTime)*.025*tilt;
 const eyeAdd=foil?.236+clamp(state.speed/16,0,1)*.13:scooter?.201:0;
 let eye=viewY+1.63+eyeAdd+bob-landingDip,pitch=P.pitch;
 let wanted=preferThird()&&!dialogueNPC&&!state.ride;
 if(state.warp!==lastWarp){followDistance=0;lastWarp=state.warp}
 if(wanted){
  pitch=clamp(P.pitch,-1.195,1.16);
  const ratio=innerHeight/innerWidth;
  let d=wing?max(9.35,6.36*ratio):state.boat?max(5.98,3.47*ratio):state.travel?max(4.73,2.94*ratio):max(3.97,2.6*ratio);
  const lens=min(3.2,glassLens.zoom);
  d*=lens;
  const height=wing?1.525:state.boat?1.49:state.swim?1.53:1.064+eyeAdd;
  const anchor=viewY+height;
  const dx=-sin(P.yaw)*cos(pitch),dz=cos(P.yaw)*cos(pitch),dy=-sin(pitch)+(wing?.122:.114)/lens;
  let safe=d;
  for(let l=.18;l<=d+.17;l+=.151){
   const a=min(l,d);
   if(!cameraClear(P.x+dx*a,anchor+dy*a,P.z+dz*a)){
     safe=max(0,a-.222);break
   }
  }
  if(followDistance===0||safe<followDistance)followDistance=safe;
  else followDistance+=(safe-followDistance)*(1-Math.exp(-dt*7.22));
  if(followDistance>(wing?2.68:state.boat?1.44:.928)){
   cam.position.set(P.x+dx*followDistance,anchor+dy*followDistance,P.z+dz*followDistance);
   state.localAvatar=true
  }else wanted=false
 }
 if(!wanted){
  cam.position.set(P.x,eye,P.z);state.localAvatar=false;pitch=P.pitch;
  if(!preferThird())followDistance=0
 }
 glassLens.view(cam.position,P.yaw,pitch,dt);cam.updateMatrixWorld()
}
const ownGround=diskShadow();
function positionRider(index,x,y,z,yaw,preset,velocity,time,wave,visible,bank=0,unfold=3,vy=0){
 const avatar=partnerModels[index],root=avatar.root,fleet=fleets[index];
 const mode=Object.keys(transportNames).find(k=>transportNames[k]===preset),ride=fleet[mode];
 root.visible=visible;if(!visible)return;
 root.position.set(x,y,z);root.rotation.set(0,PI-yaw,0,'YXZ');
 if(ride){
   ride.root.visible=true;ride.root.position.copy(root.position);ride.root.rotation.y=PI-yaw;
   ride.pose(time,velocity,bank,unfold);
   const shift=mode==='wing'?.015:mode==='foil'?.239+ride.frame.position.y:.212;
   root.position.y+=shift;
   if(mode==='scooter'){
    const h=n=>supportAt(x+n*sin(yaw),z-n*cos(yaw),y,.094),front=h(.617),rear=h(-.617);
    const follows=max(abs(y-front),abs(y-rear))<.447;
    const angle=follows?-Math.atan2(front-rear,1.234):0;
    ride.frame.rotation.x=angle;
    ride.root.position.y=follows?(front+rear)*.5:y;
    root.position.y=ride.root.position.y+shift;
    root.position.addScaledVector(scratchV.set(sin(yaw),0,-cos(yaw)),-.084);
    root.rotation.x=angle*.38
   }
   root.rotation.z=mode==='scooter'?bank*.33:mode==='wing'?bank*.32:ride.frame.rotation.z;
   if(mode==='foil')root.rotation.y+=.626
 }
 avatar.pose(time,velocity,wave,preset,0,false,vy);
 if(ride&&mode!=='wing')avatar.standOn(ride.frame,mode==='foil');
 if(ride&&ride.half)avatar.rowWith(ride.grip,ride.half)
}
function ownPose(t){
 ownGround.visible=false;
 if(!state.localAvatar||state.ride||Trips.active?.cast)return;
 const i=state.seat;
 positionRider(i,P.x,P.y,P.z,P.yaw,travelMode(),state.speed,t,state.wave>performance.now(),true,state.bank,flight.unfold,fall);
 const a=partnerModels[i],b=boats[i];
 if(state.boat){
  a.root.rotation.y=b.root.rotation.y;
  a.root.position.set(P.x,.304-.49*a.scale+b.body.position.y,P.z);
  a.root.position.x-=.079*sin(a.root.rotation.y);a.root.position.z-=.079*cos(a.root.rotation.y);
  a.rowWith(b.paddle)
 }else if(!state.swim&&state.travel!=='wing'&&state.travel!=='foil'){
  const h=grounded?P.y:surfaceAt(P.x,P.z,P.y);
  if(h>=0&&P.y-h<2.9){
    ownGround.position.set(P.x,h+.041,P.z);ownGround.visible=true
  }
 }
}

