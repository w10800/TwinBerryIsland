(()=>{
 // Run in a disposable, already-started game test page only.
 // No clock writes, file downloads, account actions or saved photos.
 const old={p:{...P},sky:lunar9.value.clone(),deep:midnight9.value,
     eye:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov,
     started:state.started,nav:state.nav,sound:sound.enabled,local:state.localAvatar};
 const result={checks:0,fovs:[],drawMM:[],dialRad:[],tracking:[],failed:[]};
 const check=(yes,why)=>{if(!yes)throw Error(why);result.checks++};
 if(Trips.active||state.modal||state.ride||state.peer||state.travel||state.boat||state.airborne||state.swim||dialogueNPC)
    return JSON.stringify({...result,failed:['需要静止、无活动的单机验收页面']});
 const scope=LakeWalk100.sites.find(s=>s.end==='starLens100');
 const take=name=>scope.site.getObjectByName(name);
 const eye=take('望星湖 · 寻星镜'),mount=take('寻星镜 · 方位座');
 const tube=take('寻星镜 · 目镜滑筒'),pinion=take('寻星镜 · 调焦轴');
 const rest=()=>check(abs(eye.rotation.x+.429)<1e-7&&abs(eye.rotation.y)<1e-7&&
    abs(mount.rotation.y)<1e-7&&abs(tube.position.z)<1e-7&&abs(pinion.rotation.x+1.485)<1e-7,'回零');
 const base=scope.at(0,25.186,3.077);
 const lens=()=>{
    Trips.tick(.015);Trips.lens(state.time,.015);
    const up=eye.getWorldDirection(new V()),ray=cam.getWorldDirection(new V());
    check(up.dot(ray)>.99999999&&cam.position.distanceTo(base.clone().addScaledVector(ray,1.683))<.000001,'瞄准轴');
    check(mount.getWorldPosition(new V()).distanceTo(base)<1e-7&&eye.getWorldPosition(new V()).distanceTo(base)<1e-7&&
          abs(eye.rotation.y-mount.rotation.y)<1e-8,'转轴共心');
    return ray
 };
 const near=(x,z,yaw,pitch,y)=>{
    place(x,z,yaw,pitch,y);discover();
    check(state.nearest===scope.trigger&&Interaction10.valid(scope.trigger),'入口触发');
    interact();check(Trips.active?.kind==='lakeLens100','E 进入')
 };
 const fovs=[43,23,11.2,6.13,43],travel=[0,5,9,13,0],portrait=innerWidth<innerHeight;
 try{
    state.started=true;sound.enabled=false;clearKeys();stopMotion();
    rest();midnight9.value=0;
    near(scope.station.x,scope.station.z,scope.yaw,-.129,scope.station.y);
    lens();
    check(Scope104.ratio===50&&abs(cam.fov-Scope104.field(50))<1e-7,'接目五十倍');
    Scope104.set(0);
    for(let i=0;i<5;i++){
       if(i)Trips.press('KeyC');
       lens();
       result.fovs.push(cam.fov);result.drawMM.push(-tube.position.z*1000);
       result.dialRad.push(+pinion.rotation.x.toFixed(4));
       check(abs(cam.fov-fovs[i]-(portrait?11:0))<1e-7&&Trips.active.focus===i%4,'视场角');
       check(abs(tube.position.z*1000+travel[i])<1e-7&&abs(pinion.rotation.x-((i%4)-1.5)*.99)<1e-7,'齿轮与滑筒')
    }
    Trips.press('KeyQ');lens();check(Trips.active.target===1,'高空寻星');
    Trips.press('KeyQ');lens();check(Trips.active.target===0,'日间目标');
    Trips.look(-3,-1.11);lens();check(abs(eye.rotation.x-.31)<1e-7,'俯角限位');
    Trips.press('KeyQ');Trips.look(3,1.11);lens();check(abs(eye.rotation.x+1.412)<1e-7,'仰角限位');
    Trips.press('KeyE');check(!Trips.active,'E 退出');rest();
    midnight9.value=.981620433012454;
    lunar9.value.set(.8777197529995245,.28687884674526964,-.3838079760564619);
    near(3864.137410238974,-2817.6559817727702,.23746736360276144,-.129,1.436);
    Trips.press('KeyQ');Trips.press('KeyQ');
    for(const moon of [lunar9.value.clone(),new V(.17,.71,-.55).normalize(),new V(-.52,.41,-.27).normalize()]){
       lunar9.value.copy(moon);
       const ray=lens();result.tracking.push(ray.toArray());
       check(Trips.active.target===2&&ray.dot(moon)>.99999999,'连续追月')
    }
    lunar9.value.set(1,.035,0).normalize();lens();check(Trips.active.target===1,'月落转寻星');
    Trips.press('KeyC');Trips.leave(true);
    check(!Trips.active&&hypot(P.x-3864.137410238974,P.z+2817.6559817727702)<1e-6&&abs(P.y-1.436)<1e-7,'中断返回');
    rest()
 }catch(e){result.failed.push(e.message)}
 finally{
    if(Trips.active?.kind==='lakeLens100')Trips.leave(true);
    lunar9.value.copy(old.sky);midnight9.value=old.deep;
    clearKeys();stopMotion();place(old.p.x,old.p.z,old.p.yaw,old.p.pitch,old.p.y);
    state.nav=old.nav;state.started=old.started;state.localAvatar=old.local;sound.enabled=old.sound;
    cam.position.copy(old.eye);cam.quaternion.copy(old.q);cam.fov=old.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 return JSON.stringify(result)
})()
