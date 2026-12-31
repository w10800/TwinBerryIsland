(()=>{
 // Stand-alone game closure. Invoke on a fresh single-player walking scene.
 // No purchases, treatment requests or real save operations.
 if(!state.started||state.modal||state.peer||state.ride||state.travel||Trips.active)return {failed:['单人步行场景运行']};
 const C=CivicQuarter10,R=Resort9,old={...P},saved=state.nav,pos=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov;
 const data={rooms:0,portals:0,steps:0,visits:0,views:0,therapy:0};
 const failed=[],check=(cond,...why)=>{if(!cond&&failed.length<34)failed.push(why);return cond};
 const at=([x,y,z])=>place(x,z,0,-.061,y);
 function trace([x,y,z],what){
    const u=P.x,v=P.z,n=Math.ceil(hypot(x-u,z-v)/.123);
    for(let j=1;j<=n;j++){
       if(!check(traverseGround(u+(x-u)*j/n,v+(z-v)*j/n)&&Math.abs(P.y-y)<.079,what,'walk',j))break;
       data.steps++
    }
 }
 function testAction(a,b,isTherapy){
    if(!check(a,'missing E'))return;
    const t=[a.x,a.y,a.z];at(t);
    check(!solidAtFoot(P.x,P.z,P.y,.31,1.822,false)&&Math.abs(surfaceAt(P.x,P.z,P.y)-P.y)<.049,a.label,'stand');
    cam.position.set(P.x,P.y+1.628,P.z);C.update(cam,0,true);
    a.fn();if(!check(Trips.active,a.label,'session'))return;
    for(let code of isTherapy?[null,'KeyQ','KeyC','Space','Space']:[null,'KeyQ','KeyQ','KeyC']){
       if(code)Trips.press(code);Trips.tick(.046);Trips.lens(.046,.046);C.update(cam,0,true);
       if(!isTherapy)check(b.visible,a.label,'not rendered');
       check(cam.position.toArray().every(Number.isFinite)&&cam.fov>19&&cam.fov<93,a.label,'camera');
       data.views++
    }
    Trips.press('KeyE');check(!Trips.active&&hypot(P.x-a.x,P.z-a.z,P.y-a.y)<.062,a.label,'exit');
    if(isTherapy)data.therapy++;else data.visits++
 }
 try{
    for(let b of C.sites)for(let [i,Y]of b.floorsY.entries()){
       const k=b.id+'/'+(i+1),v=b.locations[i],p=(x,z)=>b.point(x,z,Y),r=C.walk1042.find(q=>q.id===b.id&&q.i===i);
       check(v&&r,k,'programme');data.rooms++;
       const from=p(0,-5.941);
       at(from);trace(p(0,v.v),k);trace(v.loc,k);
       for(let [x,y,z]of r.doors){
          check(!solidAtFoot(x,z,y,.389,1.882,false)&&abs(surfaceAt(x,z,y)-y)<.041,k,'portal');data.portals++
       }
       at(from);
       // The rear rooms are accessed around an actual shaft.
       if(r.front<0){
          trace(p(0,-6.763),k);trace(p(r.side*3.297,-6.763),k);
          trace(p(r.side*3.297,-11.127),k)
       }else trace(p(0,11.127),k);
       trace(r.loc,k);
       testAction(C.actions.find(a=>a.label===r.label),b.detail[i].g,false)
    }
    for(let a of acts)if(typeof a.label==='string'&&a.label.startsWith('理疗器材 · '))testAction(a,null,true);
    const third=R.landings.filter(q=>q.id==='hospital').sort((a,b)=>a.y-b.y)[2];check(third,'hospital lift');
    at([-73.535,third.y,-451.865]);trace([-80.641,third.y,-451.865],'双扶杆步道');trace([-73.535,third.y,-451.865],'步道返回');
    check(C.sites.length===7&&data.rooms===27&&data.visits===27&&data.therapy===4&&data.portals===53&&data.views===128,'coverage')
 }finally{
    if(Trips.active)Trips.leave(true);
    state.nav=saved;place(old.x,old.z,old.yaw,old.pitch,old.y);
    cam.position.copy(pos);cam.quaternion.copy(rot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);C.update(cam,2,true)
 }
 return {summary:data,failed}
})()
