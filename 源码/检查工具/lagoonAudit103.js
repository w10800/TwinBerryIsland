(()=>{
 // Run in a disposable QA scene. No purchases, snapshots or persistent writes.
 const bad=[],before={...P},cam0=cam.position.clone(),q0=cam.quaternion.clone(),fov=cam.fov,go=state.nav;
 if(Trips.active||state.modal||state.peer||state.travel||state.ride||!state.started)return {bad:['需要独立正常步行场景']};
 const desks=Wharf10.actions.filter(a=>a.label?.includes('操作双屏'));
 let live=0;
 try{
   for(const a of desks){
     const r=solidAtFoot(a.x,a.z,a.y,.266,1.822,false);
     if(r)bad.push(['blocked',a.x,a.y,a.z,r.kind]);
   }
   for(const a of [desks[0],desks.at(-1)]){
     place(a.x,a.z,0,0,a.y);
     cam.position.set(a.x,a.y+1.62,a.z);Wharf10.update(cam,2,true);
     discover();if(state.nearest!==a)bad.push(['focus',state.nearest?.label]);
     a.fn();
     if(!Trips.active){bad.push('desk did not open');continue}
     const keys=['KeyQ','KeyC','Space','Space','KeyQ','KeyC'];
     for(const key of keys){Trips.press(key);Trips.tick(.041);Trips.lens(.041,.041);if(!cam.position.toArray().every(Number.isFinite))bad.push(key)}
     live++;Trips.press('KeyE');
     if(Trips.active||hypot(P.x-a.x,P.y-a.y,P.z-a.z)>.1)bad.push('did not return')
   }
   for(const id of ['portEditionsharborlab','portEditionssalon','portEditionsexpo','portEditionssignal','pressGift103','harborDeskBookCase1','harborDeskBookCase3']){
     const t=Shopfront10.tables.get(id);if(!t?.goods?.length)bad.push(['counter',id])
   }
   if(desks.length!==66||Wharf10.rooms>9)bad.push(['counts',desks.length,Wharf10.rooms]);
 }finally{
    if(Trips.active)Trips.leave(true);
    place(before.x,before.z,before.yaw,before.pitch,before.y);state.nav=go;
    cam.position.copy(cam0);cam.quaternion.copy(q0);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);Wharf10.update(cam,2,true)
 }
 return {bad,live,desks:desks.length,rooms:Wharf10.rooms}
})()
