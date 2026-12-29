(()=>{
 // Inspect the actual skinned street models next to the spawn, including
 // hand-offs from the background instances. Leave all route choices to the game.
 const root=scene.getObjectByName('海风街坊 · 步行与候客');
 const out={samples:0,stops:0,pink:0,stationaryPink:0,peak:0,passes:0,failed:[]};
 const old={p:{...P},seat:state.seat,travel:state.travel,started:state.started,peer:state.peer,time:state.time,
   ride:state.ride,mins:IslandClock.minutes,rate:IslandClock.rate,cam:cam.clone(),quality:fxPreference};
 const seen=new Map(),a=new V(),b=new V(),c=new V();
 const knee=(bones,k)=>{
    bones[k].getWorldPosition(a);bones[k+1].getWorldPosition(b);bones[k+2].getWorldPosition(c);
    c.sub(b);return b.sub(a).normalize().dot(c.normalize())
 };
 const check=(ok,...ctx)=>{if(!ok&&out.failed.length<8)out.failed.push(ctx)};
 try{
    state.peer=null;state.started=true;state.ride=null;state.travel='';state.seat=0;fxPreference='high';
    IslandClock.send({minutes:567,rate:0},false,true);
    const dt=.095;
    for(const [x,z,ax,az] of [[1.523,-23.619,1.51,-14],[5.1,-20.8,8.18,-13.61],[-5,-20,-1,-24]]){
       place(x,z,2.97,-.063,surfaceAt(x,z,1.55));
       cam.position.set(x,P.y+1.59,z);cam.lookAt(ax,P.y+1.04,az);cam.updateMatrixWorld(true);
       for(let j=0;j<151;j++){
          state.time+=dt;Crowd10.update(state.time,dt);
          const rows=Crowd10.list;
          for(const actor of root.children){
             if(!actor.visible||actor.name!=='同行旅客')continue;
             const row=rows.find(r=>Math.abs(r.x-actor.position.x)+Math.abs(r.z-actor.position.z)<.002);
             if(!row)continue;
             const rig=actor.children.find(m=>m.isSkinnedMesh);
             const pink=actor.userData.visitorDye?.value===2;
             const k=row.lane;
             out.samples++;out.pink+=+pink;
             const prev=seen.get(k);
             const stopped=prev&&Math.abs(prev.time+dt-state.time)<.002&&row.speed<.014&&
                Math.hypot(row.x-prev.x,row.z-prev.z)<.0026?prev.count+1:0;
             seen.set(k,{x:row.x,z:row.z,time:state.time,count:stopped});
             if(stopped<7)continue;
             actor.updateMatrixWorld(true);
             const dot=Math.max(knee(rig.skeleton.bones,7),knee(rig.skeleton.bones,13));
             const degrees=Math.acos(Math.max(-1,Math.min(1,dot)))*180/Math.PI;
             check(Number.isFinite(degrees)&&degrees<14.9,'停步屈膝',k,Math.round(100*degrees)/100);
             out.stops++;out.peak=Math.max(out.peak,degrees);out.stationaryPink+=+pink
          }
       }
       out.passes++
    }
    check(out.passes===3&&out.samples>120&&out.stops>10,'海滩覆盖',out.samples,out.stops)
 }finally{
    Object.assign(P,old.p);
    Object.assign(state,{seat:old.seat,travel:old.travel,started:old.started,peer:old.peer,time:old.time,ride:old.ride});
    fxPreference=old.quality;IslandClock.send({minutes:old.mins,rate:old.rate},false,true);
    cam.copy(old.cam);cam.updateMatrixWorld(true);Crowd10.update(state.time,0)
 }
 return out
})()
