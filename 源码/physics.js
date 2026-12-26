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
const pace={walk:7.35,sprint:13.8,swim:5.16,swimFast:8.24,kayak:9.52,kayakFast:13.4,scooter:14,scooterFast:21,foil:17,foilFast:24,wing:31,wingFast:57};
function traverseGround(x,z,startFoot=P.y){
 const radius=state.travel==='scooter'?.378:bodyRadius;
 let base=supportAt(x,z,P.y,radius),diff=base-P.y;
 const climb=grounded&&P.y<.15&&!game.inside()&&base<=.986&&base>-.01;
 if((diff>(grounded?stepLimit:.018)||base>startFoot+stepLimit)&&!climb)return false;
 // Preserve individual rock steps while rejecting a cliff that rises across
 // multiple substeps faster than the radius of the body can climb.
 if(diff>.088&&(stoneTop(x,z,.23)>P.y+.086||Ridge.mask(x,z,.205)>P.y+.088)){
   const u=x-P.x,v=z-P.z,d=hypot(u,v);
   if(d>.000001&&max(stoneTop(x+u*.257/d,z+v*.257/d,.14),Ridge.height(x+u*.257/d,z+v*.257/d))>P.y+.49)return false
 }
 const run=hypot(x-P.x,z-P.z);
 const steep=grounded&&base>2.1&&(partial9.massif?.height(x,z)??-100)>=base-.45;
 const climbStep=grounded&&(steep||stoneTop(x,z,.23)>=base-.03||Ridge.height(x,z)>2&&Ridge.mask(x,z,.205)>=base-.03)?max(0,accumulatedRise+diff-.811*run):0;
 if(climbStep>.351)return false;
 const y=grounded&&(diff>=-.445||climb)?base:max(base,P.y);
 if(!Number.isFinite(y)||solidAtFoot(x,z,y,radius,bodyHeight+(state.travel==='scooter'?.168:0)))return false;
 if(state.travel==='scooter'){
  for(let i of [-.38,.515]){
   const u=x+i*sin(P.yaw),v=z-i*cos(P.yaw);
   if(solidAtFoot(u,v,y,.166,1.22))return false
  }
 }
 accumulatedRise=climbStep;P.x=x;P.z=z;P.y=y;
 if(y-base>.025&&grounded){grounded=false;fall=0}
 return true
}
function riseAndFall(dt){
 let support=supportAt(P.x,P.z,P.y,state.travel==='scooter'?.378:bodyRadius);
 if(grounded&&(P.y-support>.447||support-P.y>stepLimit))grounded=false;
 if(grounded){grace=.109;P.y=support}
 else grace=max(0,grace-dt);
 if(jumpQueue>0&&(grounded||grace>0)&&!state.travel&&!state.boat){
  if(state.swim){fall=6.39}else fall=7.76;
  jumpQueue=0;grounded=false;grace=0;landingDip=0
 }
 jumpQueue=max(0,jumpQueue-dt);
 if(!grounded){
  const gravity=19.64,next=P.y+fall*dt-gravity*dt*dt*.5;
  fall=max(-32,fall-gravity*dt);
  const top=headroom(P.x,P.z);
  if(next>top){P.y=top;fall=min(fall,0)}
  else if(next<=support+.0001&&fall<=0){
    P.y=support;grounded=true;accumulatedRise=0;
    landingDip=clamp((-fall-2)*.014,0,.152);fall=0;grace=.109
  }else P.y=next
 }
 landingDip*=Math.exp(-12*dt);
 state.airborne=!grounded
}
function axes(dt){
 P.yaw+=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*2.03;
 P.pitch=clamp(P.pitch+(+keys.has('ArrowUp')-keys.has('ArrowDown'))*dt*1.35,-1.42,1.42);
 const f=+keys.has('KeyW')-keys.has('KeyS')-stick.y,side=+keys.has('KeyD')-keys.has('KeyA')+stick.x,len=max(1,hypot(f,side));
 highSpeed=keys.has('ShiftLeft')||keys.has('ShiftRight')||hypot(stick.x,stick.y)>.918;
 return {x:(sin(P.yaw)*f+cos(P.yaw)*side)/len,z:(-cos(P.yaw)*f+sin(P.yaw)*side)/len,f:f/len,side:side/len}
}
function seek(dt){
 if(state.ride||state.modal||dialogueNPC||dt<=0)return;
 const input=axes(dt);
 if(state.travel==='wing'){jumpQueue=0;flyWing(dt,input);return}
 const speed=state.boat?(highSpeed?pace.kayakFast:pace.kayak):state.travel==='foil'?(highSpeed?pace.foilFast:pace.foil):
 state.travel==='scooter'?(highSpeed?pace.scooterFast:pace.scooter):state.swim?(highSpeed?pace.swimFast:pace.swim):highSpeed?pace.sprint:pace.walk;
 const dx=input.x*speed,dz=input.z*speed,oldX=P.x,oldZ=P.z,wasAir=!grounded;
 const drag=state.boat?4.95:state.travel?7.63:state.swim?9.87:grounded?18:8.92;
 // Bounded displacement even under a slow frame or a 24 m/s water start.
 const slices=max(1,Math.ceil(dt*max(120,speed/.093))),step=dt/slices,smooth=1-Math.exp(-drag*step);
 function tryMove(x,z,startFoot=P.y){
  if(state.boat){
   if(!boatCanGo(x,z))return false;
   myBoat.x=P.x=x;myBoat.z=P.z=z;P.y=-.65;return true
  }
  if(state.travel==='foil')return rideWave(x,z);
  return traverseGround(x,z,startFoot)
 }
 for(let i=0;i<slices;i++){
  velX+=(dx-velX)*smooth;velZ+=(dz-velZ)*smooth;
  if(!state.boat&&state.travel!=='foil')riseAndFall(step);
  const x=P.x+velX*step,z=P.z+velZ*step,y0=P.y;
  if(abs(velX)+abs(velZ)<.0001||tryMove(x,z))continue;
  if(abs(velX)>.0001&&!tryMove(x,P.z))velX*=.64;
  if(abs(velZ)>.0001&&!tryMove(P.x,z,y0))velZ*=.64
 }
 if(state.boat){myBoat.yaw+=shortAngle(P.yaw-myBoat.yaw)*(1-Math.exp(-6*dt));if(hypot(P.x-20,P.z-31)>10)stamp('paddle')}
 state.swim=P.y<-.12&&!game.inside()&&!state.boat&&state.travel!=='foil'&&grounded;
 if(state.swim&&state.travel==='scooter'){state.travel='';toast('滑板车已收好 · 按 R 换冲浪板',2)}
 state.speed=hypot(P.x-oldX,P.z-oldZ)/dt;
 const t0=walkTime;walkTime+=state.speed*dt*1.36;
 if(!state.swim&&grounded&&!state.boat&&!state.travel&&Math.floor(t0/PI)!==Math.floor(walkTime/PI))tone(76,.105,.068);
 if(!grounded||wasAir)viewY=P.y;
 else viewY+=(P.y-viewY)*(1-Math.exp(-dt*(abs(P.y-viewY)>.57?20:15)));
 if(!game.inside())viewY=max(-1.19,viewY);
 if(state.travel)viewY=min(viewY,P.y+.38);
 tilt+=(clamp(state.speed/6.,0,1)-tilt)*(1-Math.exp(-dt*13));
 state.bank+=((-input.side*.115)-state.bank)*(1-Math.exp(-dt*9))
}
