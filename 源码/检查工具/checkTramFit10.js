(()=>{
 const A=Incline10,J=JadeWest10,p0={...P},old={started:state.started,joined:state.joined,seat:state.seat,peer:state.peer,time:state.time,nav:state.nav,warp:state.warp,nearest:state.nearest};
 if(Trips.active||state.travel||state.ride||state.modal||state.boat||state.joined)return {failed:['请使用空闲的离线测试档']};
 const eye=cam.position.clone(),rotation=cam.quaternion.clone(),F=cam.fov;
 const out={failed:[],coupled:0,contacts:0,level:0,threshold:0,entered:0,aborted:0,worstFloor:0,worstRail:0,run:A.run,pitch:A.pitch*180/Math.PI};
 const ray=new T.Raycaster(),v=new T.Vector3(),down=new T.Vector3(0,-1,0);
 const check=(ok,...data)=>{if(!ok&&out.failed.length<16)out.failed.push(data)};
 const floor=(p,list)=>{ray.set(v.copy(p).addScaledVector(down,-.108),down);ray.near=0;ray.far=.22;const hit=ray.intersectObjects(list,true)[0];return hit?Math.abs(hit.point.y-p.y):100};
 const guide=A.root.children.find(o=>o.name==='斜轨与车站');
 try{
  state.started=true;clearKeys();state.joined=true;state.nav='';
  for(let from of [0,1])for(let slot of [0,1]){
   const seat=slot^from;state.seat=seat;state.peer=null;
   const a=A.stops[from],car=A.cars[slot];
   place(a.x,a.z,a.yaw,0,a.y);
   const lead={kind:A.kind,from,to:1-from,id:12271+slot,slot,age:.22,mode:0,seat:0,time:state.time};
   state.peer={trip:lead,wave:false};check(Trips.receivers[A.kind](lead),'sync');
   const mode=Trips.active;
   for(let j=1;j<800&&Trips.active;j++){
      state.time+=1/30;
      if(j%4===1){lead.age=.22+j/30;lead.time=state.time;lead.seat=lead.age>5&&lead.age<15?1:0}
      if(j===130||j===334)Trips.press('KeyQ');
      Trips.tick(1/30);if(!Trips.active)break;
      if(mode.view!==2)mode.view=2;
      Trips.lens(state.time,1/30);Trips.cast(state.time,1/30);
      check(mode.slot===slot&&Trips.together(mode)===lead,'join',from,slot);
      if(mode.age>4&&mode.age<19){
         const peer=partnerModels[1-seat].root.position;
         check(abs(peer.y-P.y)<.0004&&hypot(P.x-peer.x,P.z-peer.z)>.681,'companion',mode.age,seat);
         out.coupled++
      }
      if(j%10!==0)continue;
      A.root.updateWorldMatrix(true,true);
      for(let w of car.wheels){
        const z=w.position.z;
        const d=car.d-z-A.rim*sin(A.pitch);
        for(let side of [-1,1]){
           const p=A.at(car.u+.707*side,A.crown-A.fall*d,d);
           const g=floor(p,[guide]);out.contacts++;out.worstRail=max(out.worstRail,g);
           check(g<.002,'running face',g,mode.age)
        }
      }
      for(let x of [-.37,.37])for(let k of [-1,1]){
        const p=A.at(car.u+x,car.h+A.floorY,car.d+k*1.528);
        const g=floor(p,[car.g]);out.level++;out.worstFloor=max(out.worstFloor,g);
        check(g<.001,'floor',g)
      }
      if(abs(car.d-A.stops[from].end)<.001&&mode.age>.842&&mode.age<2.327){
         for(let k=-6;k<=6;k++){
            const p=A.at(car.u,car.h+A.floorY,a.end+a.e*(2.006+k*.014));
            const g=floor(p,[car.g,guide]);check(g<.003,'threshold',k,g);out.threshold++
         }
      }
   }
   state.peer=null;
   check(!Trips.active&&!blocked(P.x,P.z,P.y),'arrival');out.entered++;
   const other=A.stops[1-from];place(other.x,other.z,other.yaw,0,other.y);
   A.ride(1-from);Trips.active.view=2;
   for(let i=0;i<320;i++){if(i===146)Trips.press('KeyQ');Trips.tick(.037)}
   Trips.leave(true);check(!Trips.active&&!A.active&&!blocked(P.x,P.z,P.y),'cancel');out.aborted++
  }
 }finally{
   clearKeys();if(Trips.active)Trips.leave(true);state.peer=null;place(p0.x,p0.z,p0.yaw,p0.pitch,p0.y);
   Object.assign(state,old);cam.position.copy(eye);cam.quaternion.copy(rotation);cam.fov=F;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return out
})()
