// The terrain envelope supports the aerial survey and high-level sightseeing.
// The jet pack checks only the occupied volume at the current height.
const ceiling9=875;
const airspace=(()=>{
 // The field stores centimetres. It includes a conservative half-diagonal
 // when rasterising thin glass or cable supports on the one-metre grid.
 // Sparse 64 m pages keep one-metre accuracy at buildings, without
 // reserving a dense 18 × 13 km array for empty sea and mountains.
 const field=new Map(),pageKey=(i,j)=>(i>>6)*512+(j>>6);
 function stampArea(x,z,rx,rz,y,test){
    if(y<=0)return;
    const endX=Math.ceil(x+rx),endZ=Math.ceil(z+rz),v=min(65535,Math.ceil(y*100));
    for(let j=Math.floor(z-rz);j<=endZ;j++){
       let key=-1e8,page;
       for(let i=Math.floor(x-rx);i<=endX;i++){
          const id=pageKey(i,j);
          if(id!==key){key=id;page=field.get(id)}
          const k=(j&63)*64+(i&63);
          if((page&&page[k]>=v)||!test(i,j))continue;
          if(!page){page=new Uint16Array(4096);field.set(id,page)}
          page[k]=v
       }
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
   let k=i*1024+j;if(!crowns.has(k))crowns.set(k,[]);crowns.get(k).push(crown)
  }
 }
 for(let j=-70;j<=-24;j++)for(let i=-167;i<=-120;i++){
  let h=stoneTop(i,j,.716);if(h>2)stampArea(i,j,.14,.14,h,()=>true)
 }
 for(let j=Math.floor(Ridge.zStart);j<=-17;j++)for(let i=Math.floor(Ridge.xStart);i<=-84;i++){
   const h=max(Ridge.mask(i,j,.65),Cladding.top(i,j));if(h<2.1)continue;
   stampArea(i,j,0,0,h,()=>true)
 }
 const offsets=[];
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)if(i*i+j*j<=25)offsets.push(i,j);
 function clearance(x,z){
  const a=Math.round(x),b=Math.round(z);let h=0;
  if(partial9.summitArt104)h=Math.max(h,100*(partial9.summitArt104.clear(x,z)-1.184));
  for(let k=0;k<offsets.length;k+=2){
     const i=a+offsets[k],j=b+offsets[k+1];
     const tile=field.get(pageKey(i,j));
     if(tile)h=max(h,tile[(j&63)*64+(i&63)])
  }
  return max(3.45,(partial9.lavaLedges?.above(x,z)??-180)+1.29,(partial9.scarp10?.top(x,z,4.6)??-100)+1.2,(partial9.commons?.top(x,z)??0)+1.217,groundY(x,z)+2.12,partial9.traffic?.ceiling(x,z)??0,partial9.road?.ceiling(x,z)??0,partial9.liner?.ceiling(x,z)??0,partial9.coastRide?.ceiling(x,z)??0,partial9.riverRide?.ceiling(x,z)??0,partial9.greenway?.ceiling(x,z)??0,partial9.harbor?.ceiling(x,z)??0,partial9.ferries?.ceiling(x,z)??0,partial9.pearlCruise?.ceiling(x,z)??0,h*.01+1.184,(partial9.massif?.clear(x,z)??0)+1.315,(partial9.orchard?.clear(x,z)??0)+1.315,(partial9.plots?.top(x,z)??0)+1.22)
 }
 function open(x,z,y,pad=.604){
  if((partial9.lavaLedges?.height(x,z)??-180)>y+.055)return false;
  if(partial9.summitArt104?.contact(x,z,y,pad,bodyHeight))return false;
  if(Skins10.support(x,z,Infinity,pad,-Infinity)>y+.055)return false;
  if((partial9.passRoad?.ceiling(x,z)??0)>max(.05,y+.12))return false;
  if(max(partial9.harbor?.ceiling(x,z)??0,partial9.ferries?.ceiling(x,z)??0,partial9.pearlCruise?.ceiling(x,z)??0,partial9.traffic?.ceiling(x,z)??0,partial9.road?.ceiling(x,z)??0,partial9.liner?.ceiling(x,z)??0,partial9.coastRide?.ceiling(x,z)??0,partial9.riverRide?.ceiling(x,z)??0,partial9.greenway?.ceiling(x,z)??0)>max(.05,y+.12))return false;
  for(let r of walls.get(locKey(x,z))||blank){
   if(r.top<=y+.055||!hit(r,x,z,pad))continue;
   if(r.kind==='stair'&&r.top<y+.34)continue;
   return false
  }
  for(let [u,v,r,b,h] of crowns.get(Math.floor(x/16)*1024+Math.floor(z/16))||blank)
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
// Two people can use the same link before either pose arrives over the
// network. Reserve the primary landing, then try both shoulders and the
// clear ground behind it. Each candidate uses the full walking capsule.
function cityLanding104(aim,slack=1.31,step=.16){
 const {x,y,z}=aim,who=state.peer;
 const usable=q=>q&&abs(q.y-y)<step;
 const landing=safeSite(x,z,y,false,slack,state.seat?null:who);
 if(!state.seat)return usable(landing)?landing:null;
 const a=aim.yaw??0;
 if(usable(landing))for(const off of [0,PI,-PI/2,PI/2,PI/4,-3*PI/4,3*PI/4,-PI/4]){
    const u=landing.x+1.365*cos(a+off),v=landing.z+1.365*sin(a+off);
    const q=safeSite(u,v,y,false,0,who);
    if(usable(q))return q
 }
 const other=safeSite(x,z,y,false,max(slack,1.745),who);
 return usable(other)&&(!landing||hypot(other.x-landing.x,other.z-landing.z)>1.22)?other:null
}
function travelMode(){
 if(Trips.active?.kind==='airportSeat10')return '休息';
 if(Trips.active?.rest104&&Trips.active.t>=.235)return '候车';
 if(Trips.active)return Trips.active.title;
 return state.boat?'划艇':state.ride?'休息':transportNames[state.travel]||(state.swim?'游泳':state.airborne?'跳跃':'')
}
function dismount(notify=true){
 const old=state.travel;if(!old||old==='wing')return;
 state.travel='';state.bank=0;forcedView=null;stopMotion();
 if(old==='foil')P.y=surfaceAt(P.x,P.z,.36);
 state.swim=P.y<-.12&&!game.subsea();
 if(notify)toast('已收起'+transportNames[old],1.53)
}
function toggleTravel(){
 if(state.modal||state.ride||dialogueNPC||Trips.active)return;
 introDone();
 if(state.travel==='wing'){toggleWing();return}
 if(state.boat){standDown();return}
 if(state.travel){dismount();return}
 if(game.subsea()||!grounded){toast('先回到地面或水面再出发',1.8);return}
 if(P.y<=.02){
  if(!surfFree(P.x,P.z,P.yaw)){toast('附近有障碍，游到开阔水面再试试。');return}
  state.travel='foil';P.y=.02;state.swim=false;SurfDrive10.mount()
 }else{
  if(solidAtFoot(P.x,P.z,P.y,.448,bodyHeight+.22)||
     [-.39,.54].some(n=>solidAtFoot(P.x+n*sin(P.yaw),P.z-n*cos(P.yaw),P.y,.186,1.37))){
    toast('前后要留一点空位，走到开阔处就能骑行。',2.1);return
  }
  state.travel='scooter'
 }
 stopMotion();state.bank=0;game.cancelRace?.();
 if(P.pitch>-.035)P.pitch=-.112;
 if(state.travel==='foil'){
   toast(touchMode?'冲浪板 · 左手控制方向，右侧调速或刹车':'电动冲浪板　+ / − 或滚轮调速　Shift 冲刺　X 刹车　R 收起',3.19);return
 }
 toast(transportNames[state.travel]+(touchMode?'　·　推满摇杆加速':'　·　Shift 加速　R 收起'),2.5)
}
// Keep separate air and sea throttle presets. Full stick remains useful
// for positioning at the selected speed. On a touch device a long press
// on the + key steps all the way to the fastest setting.
const SurfDrive10=(()=>{
 const marks=[3,6,10,14,18,22,26,31,37,44];
 let mark=4,delay=0,trim=0;
 const ctrl={throttle:marks[mark],brake:false,boost:false,brakeUntil:0,oldYaw:0,bend:0};
 function mount(){
   delay=trim=0;
   Object.assign(ctrl,{brake:false,boost:false,brakeUntil:0,oldYaw:P.yaw,bend:0})
 }
 function notch(dir){
   if(!dir||state.travel!=='foil'||state.modal)return;
   mark=clamp(mark+dir,0,marks.length-1);
   ctrl.throttle=marks[mark];delay=.237;trim=dir
 }
 function setpoint(dt){
   const delta=+(keys.has('Equal')||keys.has('NumpadAdd')||keys.has('JetPlus'))-
     +(keys.has('Minus')||keys.has('NumpadSubtract')||keys.has('JetMinus'));
   if(delta){
     if(delta!==trim)notch(delta);
     if((delay-=dt)<=0){notch(delta);delay=.162}
   }else{trim=0;delay=0}
   ctrl.bend=clamp(shortAngle(P.yaw-ctrl.oldYaw)/max(.015,dt),-2.18,2.18);
   ctrl.oldYaw=P.yaw;
   ctrl.brake=keys.has('KeyX')||keys.has('JetBrake')||ctrl.brakeUntil>state.time;
   ctrl.boost=!delta&&!ctrl.brake&&(keys.has('ShiftLeft')||keys.has('ShiftRight'));
   return ctrl.brake?0:ctrl.boost?marks.at(-1):ctrl.throttle
 }
 return {setpoint,marks,ctrl,notch,mount,get mark(){return mark}}
})();
function drive10(){return state.travel==='foil'?SurfDrive10:Flight10}
function throttle10(){return state.travel==='foil'?SurfDrive10.ctrl:flight}
function surfFree(x,z,yaw){
 for(let d of [0,.86,-.78]){
   const u=x+d*sin(yaw),v=z-d*cos(yaw);
   if(surfaceAt(u,v,.25)>.029||solidAtFoot(u,v,-.097,.317,d===0?2.313:1.602))return false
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

// Personal flight uses a swept body in the current storey. The old skyline
// field is still useful for the high-altitude survey, not for jet clearance.
const Flight10=(()=>{
 const r=.366,tall=1.871,tolerance=.024,dead=.004;
 const marks=[3,6,10,16,24,35,50,65,80,100,120,140];
 let mark=6,landingMark=6,delay=0,trim=0,wheelAmount=0,lastWheel=-1e4;
 const ceiling=(x,z,y)=>min(ceiling9,headroom(x,z,y,r)-(tall-bodyHeight)-tolerance);
 function base(x,z,y,allowStep=false){
    const natural=groundLevel(x,z,y);
    let foot=max(natural,stoneTop(x,z,.235),Ridge.mask(x,z,.205));
    if(Massif.contains(x,z)&&!partial9.passRoad?.below(x,z,y))foot=max(foot,Massif.mask(x,z,.23));
    if(Orchard9.contains?.(x,z))foot=max(foot,Orchard9.mask(x,z,.238));
    // A floor is a two-sided slab. Only surfaces *below* the feet support
    // a landing. The underside of the next floor limits ascent separately.
    const step=allowStep?.277:.017;
    for(const b of walls.get(locKey(x,z))||blank){
       if(b.top<=foot||b.top>y+step||!hit(b,x,z,r))continue;
       if(b.top>y+.017&&b.kind!=='stair'&&b.kind!=='slab')continue;
       foot=b.top
    }
    return Skins10.support(x,z,y+step,r,foot)
 }
 const floor=(x,z,y,walking)=>max(y> -1.521?0:-9,base(x,z,y,walking));
 function blockedJet(x,z,y){
    if(y>ceiling9+.001||!inLagoon(x,z)||!permitted9(x,y,z))return true;
    const b=state.peer;
    if(b&&abs(y-b.y)<1.923&&(x-b.x)**2+(z-b.z)**2<.817**2&&
       (x-b.x)**2+(z-b.z)**2<(P.x-b.x)**2+(P.z-b.z)**2-.00001)return true;
    return !!solidAtFoot(x,z,y,r,tall,false)
 }
 function fit(x,y,z){
    return y>=base(x,z,y)-.025&&!blockedJet(x,z,y)
 }
 function notch(d){
    if(!d||state.travel!=='wing'||state.modal)return;
    if(state.autoLand)landingMark=clamp(landingMark+d,0,marks.length-1);
    else {mark=clamp(mark+d,0,marks.length-1);flight.throttle=marks[mark]}
    delay=.224;trim=d
 }
 function reset(){
    flight.brakeUntil=0;flight.brake=false;flight.throttle=marks[mark];flight.liftSpeed=0;
    flight.vertical=0;flight.boost=false;flight.flare=false;
    flight.aim=null;flight.locked=false;delay=0;trim=0;wheelAmount=0;
    flight.avoiding=false;flight.launchAge=0;flight.oldYaw=P.yaw;
    flight.tilt=0;flight.unfold=3;flight.alt=P.y
 }
 function takeoff(){
    let foot=P.y;
    // Starting just above the surface also works while swimming.
    if(state.swim||state.boat)foot=max(foot,0);
    if(blockedJet(P.x,P.z,foot+.008)){
       toast('背包碰到了身边的物体。稍微挪开就能起飞。',1.8);return false
    }
    if(state.travel)dismount(false);
    state.boat=false;state.swim=false;state.travel='wing';
    stopMotion();forcedView=null;state.autoLand=false;state.bank=0;game.cancelRace?.();
    P.y=foot;viewY=foot;
    reset();
    const sky=ceiling(P.x,P.z,foot);
    // A covered landing starts with a small hover. Under the open sky the
    // assisted lift can be interrupted by ANY directional or brake input.
    const room=sky-foot<22;
    flight.alt=clamp(room?foot+.42:max(24,foot+13.4),foot,max(foot,sky));
    state.climbing=flight.alt>foot+.024;
    P.pitch=room?clamp(P.pitch,-.394,.262):clamp(P.pitch,-.49,-.14);
    toast(touchMode?'按住下降，点 ＋ / − 调速。刹车可悬停。':'Q 降　Shift + Q 速降　＋ / − 调速　空格升　X 刹车',3.5);
    return true
 }
 function toggle(){
    if(state.modal||state.ride||dialogueNPC||Trips.active)return;
    introDone();
    if(state.travel!=='wing')return takeoff();
    if(state.autoLand){
       state.autoLand=state.climbing=false;flight.liftSpeed=flight.vertical=0;flight.alt=P.y;
       toast('取消降落 · 悬停',1.5);return
    }
    velX=velZ=flight.liftSpeed=state.speed=0;state.climbing=false;
    // Commit a new descent after a quick brake tap. A released button
    // can leave a short braking impulse, but an actual held key or a new
    // brake press must still interrupt the descent.
    flight.brakeUntil=0;
    // A crawl setting used to fit through a doorway should not turn
    // a high-altitude landing into a several-minute wait. The landing
    // throttle can be trimmed independently, including on touch devices.
    landingMark=max(6,mark);delay=0;trim=0;
    state.autoLand=true;flight.vertical=0;flight.brake=false;flight.avoiding=false;
    // No nearest-site search. A choice to land never changes the player's
    // horizontal coordinates, even if there are other levels above.
    toast(touchMode?'降落中 · 按住下降可速降，刹车悬停':'降落中 · 按住 Q 或 Shift 速降，F 取消',1.86)
 }
 function finish(y){
    // Headroom and room key are rechecked at touchdown. Do not displace
    // another visitor or force the player through a locked door.
    // The pack is wider than the player's feet. Its outside edge can
    // brush a parapet even when the player would step straight into air.
    if(y>0&&supportAt(P.x,P.z,y,bodyRadius)<y-.399){
      state.autoLand=false;flight.liftSpeed=0;flight.alt=P.y;
      toast('脚下是边缘，已悬停。往里移一点再降落。',2.12);
      return false
    }
    if(blocked(P.x,P.z,y,.268)||!permitted9(P.x,y,P.z)){
      state.autoLand=false;
      flight.liftSpeed=0;flight.alt=P.y;
      toast('下方被占用，已悬停。可以横移后再落地。',2.12);
      return false
    }
    const pitch=clamp(P.pitch,-.82,.588);
    place(P.x,P.z,P.yaw,pitch,y);flight.unfold=0;flight.alt=P.y;
    flight.liftSpeed=flight.vertical=0;flight.brake=false;flight.flare=false;
    toast(state.swim?'抵达水面 · R 使用冲浪板':'喷射背包已收好',1.37);return true
 }
 // A braking envelope measured from the closest supporting surface in
 // this storey. The last five metres use a softer approach. This also
 // limits the remaining momentum if the descent key is released.
 function descentLimit(gap){
    const d=max(0,gap);
    return max(1.33,sqrt(75*min(5,d)+252*max(0,d-5)))
 }
 function stepDown(dt,requested){
    const below=base(P.x,P.z,P.y);
    const y=below<0&&P.y>=-1.59?max(-1.31,below):below;
    const gap=P.y-y;
    if(gap<.041){finish(y);return}
    const cap=descentLimit(gap);
    const current=max(0,-flight.liftSpeed);
    const speed=min(cap,clamp(requested,current-220*dt,max(5.186,current)+154*dt));
    flight.liftSpeed=-speed;flight.flare=cap<requested&&speed>=cap-.1;
    const next=max(y,P.y-speed*dt);
    if(blockedJet(P.x,P.z,next)){
      state.autoLand=false;flight.liftSpeed=0;flight.alt=P.y;
      toast('下方有障碍，已悬停');return
    }
    P.y=next;
    if(next-y<.038)finish(y)
 }
 function lateral(u,v){
    if(!inLagoon(u,v))return false;
    let y=P.y;
    // Moving under an awning never raises the craft to its roof. A shallow
    // change in the ground can be followed provided headroom remains.
    const low=floor(u,v,y,true);
    if(low-y>.278)return false;
    if(low>y-.022)y=low+.024;
    if(blockedJet(u,v,y))return false;
    P.x=u;P.z=v;P.y=y;return true
 }
 function update(dt,input){
   const x0=P.x,z0=P.z,alt0=P.y;
   const up=+(keys.has('Space')||keys.has('KeyJ'))-+keys.has('KeyQ');
   const brake=keys.has('KeyX')||keys.has('JetBrake')||flight.brakeUntil>state.time;
   const delta=+(keys.has('Equal')||keys.has('NumpadAdd')||keys.has('JetPlus'))-
      +(keys.has('Minus')||keys.has('NumpadSubtract')||keys.has('JetMinus'));
   if(delta){
      if(delta!==trim)notch(delta);
      delay-=dt;
      if(delay<=0){notch(delta);delay=.143}
   }else{trim=0;delay=0}
   const boost=!delta&&(keys.has('ShiftLeft')||keys.has('ShiftRight'));
   const cruise=boost?marks.at(-1):flight.throttle;
   const landingRate=boost||up<0?marks.at(-1):marks[landingMark];
   const push=hypot(input.x,input.z)>.012;
   if(state.autoLand&&(brake||up>0)){state.autoLand=false;flight.liftSpeed=0}
   if(brake||up||push)state.climbing=false;
   flight.brake=brake;flight.boost=boost||state.autoLand&&up<0;flight.avoiding=false;flight.flare=false;
   const bend=clamp(shortAngle(P.yaw-flight.oldYaw)/max(.015,dt),-2.168,2.168);
   flight.oldYaw=P.yaw;
   const rate=up<0?cruise:boost?52:clamp(cruise*.397,2.788,31);
   const horizontal=max(hypot(velX,velZ),push?cruise:0);
   const requested=state.autoLand?landingRate:state.climbing?19:up?rate:0;
   const vertical=max(abs(flight.liftSpeed),requested);
   // At 140 m/s the sweep still advances less than a body radius at once.
   // A low frame rate cannot allow skipping thin glass, railings or a door.
   const n=max(1,Math.ceil(dt*max(64,horizontal/.229,vertical/.176))),slice=dt/n;
   for(let i=0;i<n;i++){
      if(state.autoLand){
         stepDown(slice,landingRate);if(state.travel!=='wing')return;
         continue
      }
      flight.launchAge+=slice;
      const k=1-Math.exp(-slice*(brake?49:!push?12:cruise<hypot(velX,velZ)?8.48:5.08));
      const target=brake?0:cruise;
      velX+=(input.x*target-velX)*k;velZ+=(input.z*target-velZ)*k;
      if((!push||brake)&&hypot(velX,velZ)<.025)velX=velZ=0;
      let climb=state.climbing?min(18.11,5.2+31*flight.launchAge,max(0,flight.alt-P.y)*4.6):up*rate;
      if(brake)climb=0;
      if(climb<0){
         const v=flight.liftSpeed;
         flight.liftSpeed=clamp(climb,v-176*slice,v+235*slice)
      }else{
         const response=brake?68:flight.liftSpeed<0?28:up?10.1:13.673;
         flight.liftSpeed+=(climb-flight.liftSpeed)*(1.-Math.exp(-slice*response))
      }
      if(abs(flight.liftSpeed)<.008&&!up)flight.liftSpeed=0;
      if(flight.liftSpeed!==0||state.climbing){
         const lo=floor(P.x,P.z,P.y,false)+.029;
         if(flight.liftSpeed<0){
            const cap=descentLimit(P.y-lo);
            if(flight.liftSpeed< -cap){flight.liftSpeed=-cap;flight.flare=true}
         }
         let y=P.y+flight.liftSpeed*slice;
         const hi=ceiling(P.x,P.z,P.y);
         if(y>hi||y<lo){flight.liftSpeed=0;flight.avoiding=true}
         if(hi>=lo)y=clamp(y,lo,hi);else y=P.y;
         if(state.climbing)y=min(y,flight.alt);
         if(!blockedJet(P.x,P.z,y))P.y=y;
         else {flight.liftSpeed=0;flight.avoiding=true;state.climbing=false}
         if(state.climbing&&P.y>=flight.alt-.026){flight.liftSpeed=0;state.climbing=false}
      }
      if(!velX&&!velZ)continue;
      const dx=velX*slice,dz=velZ*slice;
      if(lateral(P.x+dx,P.z+dz))continue;
      flight.avoiding=true;
      // Slide along the available tangent. A blocked coordinate is never
      // applied and cannot accumulate a hidden burst of velocity.
      if(abs(dx)>.00001&&!lateral(P.x+dx,P.z))velX=0;
      if(abs(dz)>.00001&&!lateral(P.x,P.z+dz))velZ=0
   }
   if(!state.climbing)flight.alt=P.y;
   state.bank+=(clamp(-input.side*.182-bend*.084,-.274,.274)-state.bank)*(1-Math.exp(-7.055*dt));
   state.speed=hypot(P.x-x0,P.z-z0)/dt;
   flight.vertical=(P.y-alt0)/dt;
   flight.tilt+=(clamp(flight.vertical,-52,52)-flight.tilt)*(1-Math.exp(-6*dt));
   viewY=P.y;tilt=0
 }
 function wheel(e){
   if(state.travel!=='wing'&&state.travel!=='foil'||state.modal||e.ctrlKey||e.metaKey)return;
   e.preventDefault();
   let now=performance.now();
   if(now-lastWheel>246)wheelAmount=0;
   wheelAmount-=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?90:1);lastWheel=now;
   if(abs(wheelAmount)>=33){drive10().notch(Math.sign(wheelAmount));wheelAmount=0}
 }
 canv.addEventListener('wheel',wheel,{passive:false});
 return {toggle,update,fit,base,ceiling,notch,reset,marks,get mark(){return mark},
    get setpoint(){return flight.boost?marks.at(-1):state.autoLand?marks[landingMark]:marks[mark]}}
})();
function toggleWing(){return Flight10.toggle()}
function flyWing(dt,input){Flight10.update(dt,input)}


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
 if(!permitted9(x,y-.96,z)||partial9.wheelGuard?.(x,z,y-r,r,2*r))return false;
 if(Skins10.overlaps(x,z,y-r,y+r,r))return false;
 for(const b of walls.get(locKey(x,z))||blank)
  if(y+r>b.bottom&&y-r<b.top&&hit(b,x,z,r))return false;
 if(y<stoneTop(x,z,r)+r||y<Ridge.height(x,z)+r)return false;
 const interior=game.subsea();
 if(interior&&y< -1.25)return true;
 let water=groundLevel(x,z,P.y);
 return y>max(interior?-9:.079,water+r)
}
function moveView(t,dt){
 if(Land9.lens())return;
 if(Trips.active?.lens){Trips.lens(t,dt);return}
 const wing=state.travel==='wing',scooter=state.travel==='scooter',foil=state.travel==='foil';
 const bob=state.ride||state.airborne?0:state.boat?.055*sin(3.6*t):state.swim?.067*sin(2.33*t):state.travel?0:sin(2*walkTime)*.025*tilt;
 const eyeAdd=foil?.228+foilLift10(state.speed):scooter?.201:0;
 let eye=viewY+1.63+eyeAdd+bob-landingDip,pitch=P.pitch;
 let wanted=preferThird()&&!dialogueNPC&&!state.ride&&glassLens.zoom<10;
 if(state.warp!==lastWarp){followDistance=0;lastWarp=state.warp}
 if(wanted){
  pitch=clamp(P.pitch,-1.195,1.16);
  const ratio=innerHeight/innerWidth;
  let d=wing?max(3.91+1.77*clamp(state.speed/140,0,1),3.37*ratio):state.boat?max(5.98,3.47*ratio):state.travel?max(4.73+(foil?clamp(state.speed/44,0,1)*1.21:0),2.94*ratio):max(3.97,2.6*ratio);
  const lens=min(3.2,glassLens.zoom);
  d*=lens;
  const height=wing?1.049:state.boat?1.49:state.swim?1.53:1.064+eyeAdd;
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
  if(followDistance>(wing?1.17:state.boat?1.44:.928)){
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
function positionRider(index,x,y,z,yaw,preset,velocity,time,wave,visible,bank=0,unfold=3,vy=0,boost=0,takeoff=0){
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
 if(!preset)Pedestrian10.walk(avatar,time,x,y,z,PI-yaw,velocity,wave);
 else{
   if(avatar.pedestrian10)avatar.pedestrian10.last=-1e6;
   const waiting=preset==='候车';
   avatar.pose(time,velocity,wave,waiting?'休息':preset,0,false,vy,0,boost,takeoff);
   if(waiting)partial9.platform104?.settle(avatar);
   else if(preset==='休息'&&typeof partial9!=='undefined'&&partial9.airConcourse104?.aboard(x,y,z))
      partial9.airConcourse104.heels(avatar)
 }
 if(mode==='wing')ride.fit(avatar,time,velocity,bank,vy);
 if(ride&&mode!=='wing')avatar.standOn(ride.frame,mode==='foil');
 if(ride&&ride.half&&mode!=='wing')avatar.rowWith(ride.grip,ride.half)
}
function ownPose(t){
 ownGround.visible=false;
 if(!state.localAvatar||state.ride||Trips.active?.cast)return;
 const i=state.seat;
 positionRider(i,P.x,P.y,P.z,P.yaw,travelMode(),state.speed,t,state.wave>performance.now(),true,state.bank,flight.unfold,state.travel==='wing'?flight.tilt:fall,hop104.boost,hop104.takeoff);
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

