(()=>{
 const A=Incline10,old={...P},saved={third:state.third,started:state.started,joined:state.joined,seat:state.seat,peer:state.peer,nav:state.nav,time:state.time,warp:state.warp,nearest:state.nearest};
 if(state.joined||state.ride||state.boat||state.modal||Trips.active||state.travel)return {failed:['请在空闲离线新场景运行']};
 const out={failed:[],moves:0,local:0,remote:0,sole:[10,-10],seat:[10,-10],minWall:9,minGap:9,wheels:0,wheelError:0,doors:0,level:0,view:[0,0,0],landed:0};
 const {min,max,abs,sin,cos,hypot}=Math,f=x=>+x.toFixed(5),check=(pass,...data)=>{if(!pass&&out.failed.length<20)out.failed.push(data);return pass};
 const lens=cam.fov,eye=cam.position.clone(),rot=cam.quaternion.clone(),sound0=sound.enabled;
 const tmp=new T.Vector3();
 const profile=(index,car,sit,tag)=>{
   const a=partnerModels[index],g=a.root;g.updateMatrixWorld(true);
   const local=car.g.matrixWorld.clone().invert(),v=new T.Vector3();
   const fit=[10,10];let minU=10,maxU=-10,pelvis=10;
   for(const o of g.children){
      if(!o.isSkinnedMesh)continue;
      const m=new T.Matrix4().multiplyMatrices(local,o.matrixWorld);
      const xyz=o.geometry.attributes.position;
      for(let j=0;j<xyz.count;j++){
         o.getVertexPosition(j,v).applyMatrix4(m);
         minU=min(minU,v.x);maxU=max(maxU,v.x);
         if(v.y<.125){
            const ankle=o.geometry.attributes.skinIndex.getX(j);
            if(ankle===9||ankle===15){
               const shoe=ankle===9?0:1;fit[shoe]=min(fit[shoe],v.y-A.floorY)
            }
         }
         if(v.y>.16&&abs(v.x)>.575&&abs(v.x)<.973&&abs(v.z)<.366)pelvis=min(pelvis,v.y);
      }
   }
   if(sit===1){check(abs(pelvis-.449)<.012,'cushion',index,pelvis);out.seat[0]=min(out.seat[0],pelvis);out.seat[1]=max(out.seat[1],pelvis)}
   const gap=1.017-max(abs(minU),abs(maxU));out.minWall=min(out.minWall,gap);
   check(gap>.017,'side glazing',index,tag,gap,sit);
   for(const floor of fit){out.sole[0]=min(out.sole[0],floor);out.sole[1]=max(out.sole[1],floor);
   check(floor>=-.0004&&floor<.008,'sole',index,tag,floor,sit)}
   return [minU,maxU]
 };
 try{
  sound.enabled=false;state.started=true;state.nav='';state.joined=true;
  for(const from of [0,1])for(const seat of [0,1]){
    state.seat=seat;state.peer=null;
    const start=A.stops[from];place(start.x,start.z,start.yaw,0,start.y);
    check(A.ride(from),'start',from,seat);
    const mode=Trips.active,car=A.cars[mode.slot],other=1-seat;
    let act=0;
    for(let j=0;j<750&&Trips.active;j++){
       state.time+=1/30;Trips.tick(1/30);if(!Trips.active)break;
       if(mode.age>[4,7,10,13,16][act]){Trips.press('KeyQ');act++}
       mode.view=Math.floor(mode.age*1.25)%3;
       Trips.lens(state.time,.033);out.view[mode.view]++;
       if(mode.age>3.25&&mode.age<20.76){
         const peerSit=mode.age>8&&mode.age<15?1:0;
         state.peer={wave:false,trip:{...Trips.net(),age:mode.age-.275,seat:peerSit}};
         Trips.cast(state.time,.033);
       }else state.peer=null;
       A.root.updateMatrixWorld(true);
       const uv=A.inverse(P.x,P.z),pos=car.g.getWorldPosition(tmp).clone();
       check(Math.abs(pos.y-A.at(0,car.h,0).y)<1e-5,'floor origin',j);
       const nz=new T.Vector3(0,1,0).transformDirection(car.g.matrixWorld);
       check(nz.y>.999999,'tilt');out.level++;
       for(const c of A.cars)for(const w of c.wheels){
          const a=w.getWorldPosition(tmp),d=A.inverse(a.x,a.z).d;
          const e=abs((a.y-A.at(0,A.crown-A.fall*d,d).y)*cos(A.pitch)-A.rim);
          out.wheelError=max(out.wheelError,e);out.wheels++;check(e<.0002,'wheel',e)
       }
       if(abs(uv.d-car.d)<2.486&&abs(uv.d-car.d)>1.494){
         const gap=min(...car.doors.filter(o=>o.t*(car.d-uv.d)>0).map(o=>abs(o.door.position.x)-.181));
         check(abs(uv.u-car.u)+.326<gap,'door',from,seat,mode.age,uv.u-car.u,gap);out.doors++;
       }
       if(mode.age>3.27&&mode.age<20.76){
         check(Math.abs(P.y-pos.y-.016)<.0001,'height');out.moves++;
         if(mode.view===2&&state.localAvatar&&j%4===0){
            const mine=profile(seat,car,mode.blend,j),them=profile(other,car,state.peer.trip.seat,j);
            const gap=seat?mine[0]-them[1]:them[0]-mine[1];out.minGap=min(out.minGap,gap);
            check(gap>.025,'pair clip',gap,mode.age,mode.blend);out.local++;out.remote++
         }
       }
    }
    check(!Trips.active&&!blocked(P.x,P.z,P.y),'exit',from,seat);out.landed++
  }
 }finally{
   if(Trips.active)Trips.leave(true);state.peer=null;clearKeys();place(old.x,old.z,old.yaw,old.pitch,old.y);
   Object.assign(state,saved);sound.enabled=sound0;cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=lens;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return out
})()
