(()=>{
 // The optimisation may omit hidden subtrees, never a visible transform.
 // Compare every visible world matrix with a full Three traversal, including
 // a station carrier, a hotel, an exterior, a close character and a park.
 const backup={...P},t0=state.time,seat=state.seat,cam0=cam.position.clone(),r=cam.quaternion.clone();
 const a0=cam.aspect,f0=cam.fov,st=state.started,mode=fxPreference;
 const out={failed:[],frames:0,matrices:0,nodes:0,worst:0,sites:[],aliases:0,covers:0};
 const bad=(...v)=>{if(out.failed.length<12)out.failed.push(v)};
 const touched=new WeakSet(),from=new Float64Array(16);
 scene.traverse(o=>{out.nodes++});
 const snapshot=[],buffer=new Float64Array(out.nodes*16+4096);
 function audit(id){
    for(const tick of ticks)tick(state.time,.023);
    moveView(state.time,.023);actorsUpdate(state.time,.023);Trips.cast(state.time,.023);lighting(state.time,.023);
    optics.reset();optics.frame(false);
    if(!scene.matrixWorldAutoUpdate||ren.getRenderTarget())bad(id,'未恢复渲染状态');
    snapshot.length=0;
    scene.traverseVisible(o=>{
       if(o.parent&&!touched.has(o.parent))bad(id,'父节点',o.name);
       if(!touched.has(o)&&out.frames)out.covers++;
       touched.add(o);
       o.matrixWorld.toArray(buffer,snapshot.length*16);snapshot.push(o)
    });
    scene.updateMatrixWorld(true);
    for(let i=0;i<snapshot.length;i++){
       const o=snapshot[i];o.matrixWorld.toArray(from);
       for(let j=0;j<16;j++){
          const d=abs(buffer[i*16+j]-from[j]);
          if(!Number.isFinite(d)||d>.00001)bad(id,o.name,o.type,i,j,d);
          out.worst=max(out.worst,d)
       }
    }
    out.matrices+=snapshot.length;out.frames++;
    out.sites.push([id,snapshot.length])
 }
 try{
    state.started=true;clearKeys();
    for(const p of spots)if(bySpot(p.id)!==spots.find(o=>o.id===p.id))bad('不同地标引用',p.id);else out.aliases++;
    for(let mode10 of ['high','light']){
       fxPreference=mode10;
       for(const id of ['start','mall','pearlAquarium10','meadowG04','valeWing','inclineRidge10']){
          state.time+=2.57;
          if(!warpTo(id,{silent:true})){bad('入口',id);continue}
          audit(id);
          if(id==='inclineRidge10'){
             Incline10.ride(0);
             for(let t=0;t<165;t++){state.time+=.068;Trips.tick(.068)}
             Trips.press('KeyC');Trips.press('KeyC');audit('car');Trips.leave(true)
          }
       }
    }
 }finally{
    if(Trips.active)Trips.leave(true);
    state.time=t0;state.seat=seat;state.started=st;fxPreference=mode;
    place(backup.x,backup.z,backup.yaw,backup.pitch,backup.y);
    cam.position.copy(cam0);cam.quaternion.copy(r);cam.aspect=a0;cam.fov=f0;
    cam.updateProjectionMatrix();cam.updateMatrixWorld();optics.reset()
 }
 return out
})()
