// Run in an idle offline visitor. No inventory, membership, or account calls.
(()=>{
 const oldPlayer={...P},initialEye=cam.position.clone(),initialRot=cam.quaternion.clone(),fov=cam.fov;
 if(Trips.active||state.joined||state.travel||state.modal||state.ride||state.peer)throw Error('请使用独立离线访客');
 const go=p=>{place(p.x,p.z,0,0,p.y);cam.position.set(p.x,p.y+1.625,p.z);cam.updateMatrixWorld()};
 const R=PlazaRooms1042,log={rooms:0,colliders:0,walks:0,steps:0,sessions:0,stages:[],errors:[]},E=log.errors;
 const fail=(...p)=>{if(E.length<45)E.push(p)};
 const near=(s,p)=>{const a=s.at(...p);go(a);return a};
 try{
 cam.position.set(0,4000,0);R.update(cam,0);
 const old=acts.length;
 for(const s of CitySquares10.all){
  const unit=R.bySite.get(s.id);
  if(s.type==='twin'||s.type==='inn')continue;
  if(!unit){fail('no room',s.id);continue}
  const a=s.at,F=(x,z,y=0)=>[x,y,z];
  const walk=(tag,y,...arr)=>{
    for(let rev=0;rev<2;rev++){
      const p=arr.map(([x,z])=>s.at(x,y,z));
      if(rev)p.reverse();
      go(p[0]);
      outer:for(let i=1;i<p.length;i++){
        const from=p[i-1],to=p[i],n=Math.ceil(hypot(from.x-to.x,from.z-to.z)/.18);
        for(let k=1;k<=n;k++){
         const x=from.x+(to.x-from.x)*k/n,z=from.z+(to.z-from.z)*k/n;
         if(!traverseGround(x,z)||solidAtFoot(P.x,P.z,P.y,.267,1.822,false)){
           const o=solidAtFoot(x,z,supportAt(x,z,P.y),.267,1.822,false);
           fail(s.id,tag,'blocked',rev,+(x-s.x).toFixed(3),+(z-s.z).toFixed(3),o?.kind||o);break outer
         }
         riseAndFall(1/60);log.steps++
        }
      }
      if(hypot(P.x-p.at(-1).x,P.z-p.at(-1).z,P.y-p.at(-1).y)>.178)fail(s.id,tag,'end',rev);
      else log.walks++
    }
  };
  for(let r of unit.rooms){
    const c=r.cfg,M=c.mode,d=c.hand;
    let inpt=c.trigger||[0,0,1.361];
    if(M==='tea')inpt=[-1.41,0,.046];else if(M==='kiosk')inpt=[0,0,2.009];else if(M==='cloak'||M==='foyer')inpt=[0,0,3.361];
    const A=r.pos(...inpt),p=near(s,A);
    const q=solidAtFoot(p.x,p.z,p.y,.279,1.823,false);
    if(q||abs(supportAt(p.x,p.z,p.y)-p.y)>.067)fail(s.id,r.key,'standing',q?.kind||q,A);
    R.update(cam,2);
    if(!r.live?.group.children.length)fail(s.id,r.key,'blank');
    const list=r.live.group.children,faces=list.reduce((v,m)=>v+(m.geometry?.index?.count||0)*(m.isInstancedMesh?m.count:1)/3,0);
    if(list.some(o=>o.geometry&&!o.geometry.attributes.position.array.every(Number.isFinite)))fail(s.id,r.key,'mesh');
    if(c.trigger){
      const act=r.live.details[0];
      if(!act?.when()||!act?.reach10(act))fail(s.id,r.key,'use');
      act.fn();
      for(let i=0;i<c.views.length;i++){
        Trips.active.lens();R.update(cam,0);if(!r.live||!cam.position.toArray().every(Number.isFinite))fail(s.id,r.key,'vanish',i);
        Trips.press('KeyE');log.sessions++
      }
      Trips.leave()
    }
    log.rooms++;log.colliders+=r.fields.length;
    log.stages.push([s.id,r.key,c.title,faces,list.length,r.fields.length]);
    for(let body of r.fields){
      const b=s.at(...r.pos(body.u,(body.H+body.start)*.5,body.v));
      if(!solidAtFoot(b.x,b.z,b.y,.017,.032,false))fail(s.id,r.key,'no collision',body.tag)
    }
    const absx=Math.sign(r.x);
    if(M==='library')walk(r.key,r.y,[absx*16.876,-2.377],[A[0],-2.377],[A[0],A[2]]);
    if(M==='salon'){
      walk(r.key,r.y,[absx*16.876,-2.377],[r.x,-2.377],[r.x,A[2]]);
      walk(r.key+' loop',r.y,[r.x,A[2]],[r.x,-1.24],[absx*12.53,-1.24],[absx*12.53,10.104],[r.x,10.104],[r.x,r.z+2.565+1.844])
    }
    if(M==='top'){
      walk(r.key,r.y,[r.x,-2.377],[r.x+absx*3.701,-2.377],[r.x+absx*3.701,A[2]],[A[0],A[2]]);
      const z=c.high?1.899:2.266,X=r.x-3.762*absx;
      walk(r.key+' stock',r.y,[r.x,-2.377],[X,-2.377],[X,z],[r.x,z])
    }
    if(M==='art')walk(r.key,r.y,[0,23],[0,-6.92],[A[0],-6.92],[A[0],A[2]]);
    if(M==='boats'||M==='birds')walk(r.key,r.y,[0,55*Math.sign(r.z)],[A[0],55*Math.sign(r.z)],[A[0],A[2]]);
    if(M==='kiosk')walk('clerk',0,[20.04,27.5],[r.x,27.5],[r.x,r.z-1.442]);
    if(M==='lighting'||M==='costume'){
      const j=d;
      walk('side corridor'+j,0,[0,13.934],[j*12.411,13.934],[j*14.352,12.594],[j*14.358,9.167],[j*16.445,9.167],[j*14.018,9.167],[j*13.453,5.118],[j*16.127,1.817],[j*16.146,-6.288],[A[0],A[2]])
    }
  }
 }
 cam.position.set(0,4000,0);R.update(cam,0);
 if(R.stats.active||acts.length!==old)fail('lingering',R.stats,old,acts.length);
 const report={...log,stages:undefined,cache:R.stats};
 if(log.rooms!==326||log.walks!==552||log.sessions!==400)fail('coverage',log.rooms,log.walks,log.sessions);
 return report
 }finally{
   if(Trips.active)Trips.leave(true);
   place(oldPlayer.x,oldPlayer.z,oldPlayer.yaw,oldPlayer.pitch,oldPlayer.y);
   cam.position.copy(initialEye);cam.quaternion.copy(initialRot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();R.update(cam,2)
 }
})()
