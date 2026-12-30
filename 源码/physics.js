// Static collision geometry is assembled once, before any view-dependent LODs.
for(const a of architecture.solids)block(...a);
for(const object of world.children){
 const profile=object.geometry?.userData?.trunk;
 if(!profile||!object.isInstancedMesh)continue;
 const m=new T.Matrix4(),{lean,h,sw}=profile;
 for(let i=0;i<object.count;i++){
  object.getMatrixAt(i,m);
  const size=m.elements[5],p=f=>new V(lean*f*f,h*f,sw*sin(f*PI)).applyMatrix4(m);
  let a=p(0);
  for(let j=1;j<=10;j++){
   const b=p(j/10),d=(.045-.00182*j+(j===1?.011:0))*size;
   block((a.x+b.x)/2,(a.z+b.z)/2,d+abs(b.x-a.x),d+abs(b.z-a.z),0,a.y-.02,b.y+.012,'trunk');
   a=b
  }
  canopyAt(a.x,a.z,size*.346,a.y-size*.235,a.y+size*.264)
 }
}
const pace={walk:7.35,sprint:13.8,swim:5.16,swimFast:8.24,kayak:9.52,kayakFast:13.4,scooter:14,scooterFast:21,foil:18,foilFast:44,wing:31,wingFast:57};
// Only consider a walkable edge when the normal step failed. A narrow
// tolerance at touchdown catches a toe just below a lip on the way down.
// The old swim exit height also applies to docks with a solid fascia.
function stepEdge10(x,z,startFoot,base,obstacle){
 if(state.travel||state.boat||P.y!==startFoot||!grounded&&fall>0)return false;
 const y=P.y,shore=(grounded?y<.15:waterJump10&&y<.15)&&!game.subsea();
 let top=base;
 if(obstacle){
  if(obstacle.kind!=='slab'&&obstacle.kind!=='stair')return false;
  top=max(top,obstacle.top)
 }else if(!(floors.get(locKey(x,z))||blank).some(r=>abs(r.top-top)<.005&&hit(r,x,z,.041))&&
          !(walls.get(locKey(x,z))||blank).some(r=>(r.kind==='slab'||r.kind==='stair')&&abs(r.top-top)<.005&&hit(r,x,z,bodyRadius)))return false;
 const rise=top-y;
 if(!(rise>0)||top>(shore?.986:y+(grounded?.60:.128)))return false;
 if(obstacle&&!hit(obstacle,x,z,.041)){
  // Avoid perching on the outboard face of a fenced slab. There must be
  // space for the capsule at the nearest point of the actual tread.
  const r=obstacle,dx=x-r.x,dz=z-r.z;
  const u=clamp(dx*r.c-dz*r.s,-r.w,r.w),v=clamp(dx*r.s+dz*r.c,-r.d,r.d);
  if(solidAtFoot(r.x+r.c*u+r.s*v,r.z-r.s*u+r.c*v,top))return false
 }
 // Validate the entire sweep. A clear top alone must not lift a player
 // through an overhang, the foot of a rail, furniture or a closed door.
 if(headroom(P.x,P.z,y)<top-.001||headroom(x,z,y)<top-.001||solidAtFoot(x,z,top))return false;
 for(const r of walls.get(locKey(x,z))||blank){
  if(r.top<=y+.012||r.bottom>=top+bodyHeight-.003||!hit(r,x,z,bodyRadius))continue;
  if((r.kind!=='slab'&&r.kind!=='stair')||r.top>top+.012)return false
 }
 if(grounded&&!shore&&rise>stepLimit){
  // Lift in place first. The next normal substep must reach the surface
  // on its own. Never advance into the slab or borrow height for a jump.
  const prep=top-.405;
  if(solidAtFoot(P.x,P.z,prep))return false;
  P.y=prep;stepPrep10=prep;return true
 }
 P.x=x;P.z=z;P.y=top;accumulatedRise=0;
 if(!grounded){grounded=true;waterJump10=false;state.airborne=false;fall=0;grace=.109;resetHop104()}
 return true
}
function traverseGround(x,z,startFoot=P.y){
 const radius=state.travel==='scooter'?.378:bodyRadius;
 let base=walkSupport10(x,z,P.y,radius),diff=base-P.y;
 const climb=grounded&&P.y<.15&&!game.subsea()&&base<=.986&&base>-.01;
 if((diff>(grounded?stepLimit:.018)||base>startFoot+stepLimit)&&!climb)return stepEdge10(x,z,startFoot,base,null);
 // Preserve individual rock steps while rejecting a cliff that rises across
 // multiple substeps faster than the radius of the body can climb.
 if(diff>.088&&(stoneTop(x,z,.23)>P.y+.086||Ridge.mask(x,z,.205)>P.y+.088)){
   const u=x-P.x,v=z-P.z,d=hypot(u,v);
   if(d>.000001&&max(stoneTop(x+u*.257/d,z+v*.257/d,.14),Ridge.height(x+u*.257/d,z+v*.257/d))>P.y+.49)return false
 }
 const run=hypot(x-P.x,z-P.z);
 const steep=grounded&&base>2.1&&((partial9.massif?.height(x,z)??-100)>=base-.45||
    (partial9.lavaLedges?.height(x,z)??-180)>=base-.45);
 const climbStep=grounded&&(steep||stoneTop(x,z,.23)>=base-.03||Ridge.height(x,z)>2&&Ridge.mask(x,z,.205)>=base-.03)?max(0,accumulatedRise+diff-.811*run):0;
 if(climbStep>.351)return false;
 const y=grounded&&(diff>=-.445||climb)?base:max(base,P.y);
 if(!Number.isFinite(y))return false;
 const clearance=bodyHeight+(state.travel==='scooter'?.168:0);
 if(partial9.doors10?.sweep(x,y,z,radius,clearance))return false;
 const obstacle=solidAtFoot(x,z,y,radius,clearance);
 if(obstacle)return stepEdge10(x,z,startFoot,base,obstacle);
 if(state.travel==='scooter'){
  for(let i of [-.38,.515]){
   const u=x+i*sin(P.yaw),v=z-i*cos(P.yaw);
   const wheel=solidAtFoot(u,v,y,.166,1.22);
   if(wheel==='canopy'&&typeof TownWays10==='function'&&TownWays10.tyre(u,v,y))continue;
   if(wheel==='canopy'&&partial9.roads?.tyre(u,v,y))continue;
   if(wheel==='canopy'&&partial9.reefGate?.tyre(u,v,y))continue;
   if(wheel==='canopy'&&partial9.passRoad?.tyre(u,v,y))continue;
   if(wheel==='canopy'&&partial9.jadeWest?.tyre(u,v,y))continue;
   if(wheel==='canopy'&&partial9.flowerAxis?.tyre(u,v,y))continue;
   if(wheel==='canopy'&&partial9.meadowParks?.tyre(u,v,y))continue;
   if(wheel==='canopy'&&partial9.airportOverlook?.tyre(u,v,y))continue;
   if(wheel==='canopy'&&(partial9.pearlBanks?.tyre(u,v,y)||partial9.pearlParks?.tyre(u,v,y)||partial9.estuaryTown?.tyre(u,v,y)||partial9.pearlCruise?.tyre(u,v,y)))continue;
   // One wheel meets a low kerb before the deck does. Raise only that
   // probe and recheck the tyre and fork, leaving the rider at deck level.
   if(wheel&&!(wheel.kind==='slab'&&wheel.top<=y+.104&&
       wheel.bottom<y+.012&&!solidAtFoot(u,v,wheel.top,.166,1.22)))return false
  }
 }
 accumulatedRise=climbStep;P.x=x;P.z=z;P.y=y;
 if(y-base>.025&&grounded){grounded=false;fall=0}
 return true
}
// Only offer a short forward vault at a low, thin guardrail. Probe the
// far pavement before take-off so a stationary double tap on a roof
// does not push the player off an edge or through a locked doorway.
function safeVault104(){
 const nx=sin(P.yaw),nz=-cos(P.yaw),y=P.y;
 for(const r of walls.get(locKey(P.x,P.z))||blank){
   if(!/(?:rail|fence|parapet)$/i.test(r.kind)||r.top-y<.65||r.top-y>2.02||
      min(r.w,r.d)>.205||!hit(r,P.x+nx*.215,P.z+nz*.215,bodyRadius))continue;
   const align=r.w>r.d?abs(nx*r.s+nz*r.c):abs(nx*r.c-nz*r.s);
   if(align<.745)continue;
   const distance=(min(r.w,r.d)*2+bodyRadius*2+.46)/align;
   const x=P.x+nx*distance,z=P.z+nz*distance,land=surfaceAt(x,z,y);
   if(abs(land-y)>.27||!permitted9(x,land,z)||solidAtFoot(x,z,land,.326)||hit(r,x,z,.312))continue;
   const height=r.top+.048;
   for(let j=0;j<=8;j++){
     const a=P.x+nx*distance*j/8,b=P.z+nz*distance*j/8;
     if(headroom(a,b,y)<height||solidAtFoot(a,b,height,.273))return null
   }
   return {nx,nz,height,y,x,z}
 }
 return null
}
function requestJump104(){
 if(state.ride||state.modal||state.boat||state.travel||dialogueNPC||Trips.active)return;
 // A walking jump arms one kick. Walking off a roof or coming out of a
 // vehicle never silently recharges it. Keep normal surface-swim input.
 if(grounded||grace>0){
  if(jumpQueue>0&&!state.swim)hop104.buffered=true;
  else jumpQueue=.175
 }else if(hop104.available&&!waterJump10)hop104.buffered=true;
 else if(!state.airborne||waterJump10)jumpQueue=.175
}
function riseAndFall(dt){
 let support=walkSupport10(P.x,P.z,P.y,state.travel==='scooter'?.378:bodyRadius);
 // On a steep bank the outer edge of the foot disk can meet ground
 // higher than its centre. Limit that correction by the actual underside
 // of any deck above before updating the foot position.
 if(support>P.y+.0001){
    const cap=headroom(P.x,P.z,P.y,state.travel==='scooter'?.378:bodyRadius)-(state.travel==='scooter'?.168:0);
    support=min(support,max(P.y,cap))
 }
 if(stepPrep10!==null){
  if(grounded&&P.y===stepPrep10&&jumpQueue<=0)support=max(support,P.y);
  stepPrep10=null
 }
 if(grounded&&(P.y-support>.447||support-P.y>stepLimit))grounded=false;
 if(grounded){grace=state.travel||state.boat?.109:.135;P.y=support}
 else grace=max(0,grace-dt);
 if(jumpQueue>0&&(grounded||grace>0)&&!state.travel&&!state.boat){
  waterJump10=state.swim;
  hop104.available=!waterJump10;hop104.age=hop104.boost=0;
  hop104.rail=!state.swim&&grounded?safeVault104():null;
  if(state.swim){fall=6.39}else fall=7.76;
  jumpQueue=0;grounded=false;grace=0;landingDip=0
 }
 jumpQueue=max(0,jumpQueue-dt);
 if(grounded||state.boat||state.travel||waterJump10)resetHop104();
 if(!grounded){
  hop104.age+=dt;hop104.boost=max(0,hop104.boost-dt);
  // Give a fast double tap enough time to build lift. A kick replaces
  // vertical velocity only. Collision, clearance and horizontal sweeps
  // are unchanged, including the approach to a low rail at a standstill.
  if(hop104.buffered&&hop104.available&&hop104.age>=.123){
   hop104.buffered=hop104.available=false;
   if(hop104.age>.42)hop104.rail=null;
   hop104.takeoff=fall;fall=7.56;hop104.boost=.29;jumpQueue=0;landingDip=0
  }
  const gravity=19.64,next=P.y+fall*dt-gravity*dt*dt*.5;
  fall=max(-32,fall-gravity*dt);
  const top=headroom(P.x,P.z);
  if(next>top){P.y=top;fall=min(fall,0)}
  else if(next<=support+.0001&&fall<=0){
    waterJump10=false;P.y=support;grounded=true;accumulatedRise=0;resetHop104();
    landingDip=clamp((-fall-2)*.014,0,.152);fall=0;grace=.109
  }else P.y=next
 }
 landingDip*=Math.exp(-12*dt);
 state.airborne=!grounded
}
function axes(dt){
 const angular=dt*(typeof Scope104==='undefined'?1:Scope104.gain());
 P.yaw+=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*angular*2.03;
 P.pitch=clamp(P.pitch+(+keys.has('ArrowUp')-keys.has('ArrowDown'))*angular*1.35,-1.42,1.42);
 const f=+keys.has('KeyW')-keys.has('KeyS')-stick.y,side=+keys.has('KeyD')-keys.has('KeyA')+stick.x,len=max(1,hypot(f,side));
 highSpeed=keys.has('ShiftLeft')||keys.has('ShiftRight')||hypot(stick.x,stick.y)>.918;
 return {x:(sin(P.yaw)*f+cos(P.yaw)*side)/len,z:(-cos(P.yaw)*f+sin(P.yaw)*side)/len,f:f/len,side:side/len}
}
function seek(dt){
 if(state.ride||state.modal||dialogueNPC||dt<=0)return;
 const input=axes(dt);
 if(state.travel==='wing'){jumpQueue=0;flyWing(dt,input);return}
 const onBoard=state.travel==='foil';
 const speed=state.boat?(highSpeed?pace.kayakFast:pace.kayak):onBoard?SurfDrive10.setpoint(dt):
 state.travel==='scooter'?(highSpeed?pace.scooterFast:pace.scooter):state.swim?(highSpeed?pace.swimFast:pace.swim):highSpeed?pace.sprint:pace.walk;
 const current=onBoard||state.boat?partial9.tide10?.load(P.x,P.z,input.x,input.z,speed,!!state.boat)??1:1;
 const dx=input.x*speed*current,dz=input.z*speed*current,oldX=P.x,oldZ=P.z,wasAir=!grounded;
 const drag=state.boat?4.95:onBoard?(SurfDrive10.ctrl.brake?36.1:speed>state.speed?4.83:7.51):state.travel?7.63:state.swim?9.87:grounded?18:8.92;
 // Sweep with actual momentum even during a fast throttle cut. Each
 // substep must still test the nose, rider and tail at narrow piers.
 const slices=max(1,Math.ceil(dt*max(120,max(speed,hypot(velX,velZ))/.089))),step=dt/slices,smooth=1-Math.exp(-drag*step);
 function tryMove(x,z,startFoot=P.y){
  if(state.boat){
   if(!boatCanGo(x,z))return false;
   myBoat.x=P.x=x;myBoat.z=P.z=z;P.y=-.65;return true
  }
  if(state.travel==='foil')return rideWave(x,z);
  return traverseGround(x,z,startFoot)
 }
 let rideX=0,rideZ=0;
 for(let i=0;i<slices;i++){
  velX+=(dx-velX)*smooth;velZ+=(dz-velZ)*smooth;
  const time=state.time-(slices-i)*step;
  const walking=!state.boat&&!state.travel&&grounded;
  const belt=walking&&P.x>58&&P.x<92&&P.z> -320&&P.z< -306?
    partial9.escalator?.(P.x,P.y,P.z,time):null;
  const mall=walking&&!belt?partial9.galleria?.belt(P.x,P.y,P.z):null;
  if(!state.boat&&state.travel!=='foil')riseAndFall(step);
  if(belt)belt.advance(time+step);
  const carry=belt&&grounded?belt.velocity*step:mall&&grounded?mall.vz*step:0;
  const across=mall&&grounded?mall.vx*step:0;
  const rail=hop104.rail;
  let vault=0;
  if(rail){
    const remaining=(rail.x-P.x)*rail.nx+(rail.z-P.z)*rail.nz;
    if(abs(input.f)+abs(input.side)>.16||remaining<=0||fall<0&&P.y<rail.height)hop104.rail=null;
    else if(!hop104.available&&P.y>=rail.height)vault=min(remaining,5.65*step)
  }
  const x=P.x+velX*step+across+(vault?vault*rail.nx:0),z=P.z+velZ*step+carry+(vault?vault*rail.nz:0),y0=P.y;
  if(!carry&&!across&&!vault&&abs(velX)+abs(velZ)<.0001)continue;
  const x0=P.x,z0=P.z;
  const moved=tryMove(x,z);
  if(onBoard&&!state.travel)break;
  if(!moved){
    if((across||abs(velX)>.0001)&&!tryMove(x,P.z))velX*=.64;
    if(onBoard&&!state.travel)break;
    if((carry||abs(velZ)>.0001)&&!tryMove(P.x,z,y0))velZ*=.64
  }
  if(carry&&abs(P.z-z0)>.000001)rideZ+=carry;
  if(across&&abs(P.x-x0)>.000001)rideX+=across;
  if(onBoard&&!state.travel)break
 }
 if(state.boat){myBoat.yaw+=shortAngle(P.yaw-myBoat.yaw)*(1-Math.exp(-6*dt));if(hypot(P.x-20,P.z-31)>10)stamp('paddle')}
 state.swim=P.y<-.12&&!game.subsea()&&!state.boat&&state.travel!=='foil'&&grounded;
 if(state.swim&&state.travel==='scooter'){state.travel='';toast('滑板车已收好 · 按 R 换冲浪板',2)}
 // A standing passenger should neither bob nor play walking sounds.
 state.speed=hypot(P.x-oldX-rideX,P.z-oldZ-rideZ)/dt;
 walkTime+=state.speed*dt*1.36;
 if(!state.swim&&grounded&&!state.boat&&!state.travel&&(wasAir||state.speed>.183))
    partial9.foley?.foot(state.speed*dt,state.speed,wasAir);
 if(!grounded||wasAir)viewY=P.y;
 else viewY+=(P.y-viewY)*(1-Math.exp(-dt*(abs(P.y-viewY)>.57?20:15)));
 if(!game.subsea())viewY=max(-1.19,viewY);
 if(state.travel)viewY=min(viewY,P.y+.38);
 tilt+=(clamp(state.speed/6.,0,1)-tilt)*(1-Math.exp(-dt*13));
 const lean=onBoard&&state.travel?clamp(-input.side*.155-SurfDrive10.ctrl.bend*.118,-.306,.306)*clamp(state.speed/15,0,1):-input.side*.115;
 state.bank+=(lean-state.bank)*(1-Math.exp(-dt*8.343))
}
