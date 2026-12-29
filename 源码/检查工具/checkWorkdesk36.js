(()=>{
 // Additional game closure audit. Restores position and camera, never
 // interacts with a shop or writes a replay or progress record.
 const W=Wharf10,cam0=cam.position.clone(),q0=cam.quaternion.clone(),fov=cam.fov,prior={...P},nav=state.nav;
 const fail=[],info={caps:0,tiers:[],screens:0,operations:0,returns:0};
 if(Trips.active||state.modal||state.peer||state.travel||state.ride||!state.started)return {fail:['请使用独立步行场景']};
 const g=W.root.children.find(o=>o.userData.workdesk36);
 const b=W.buildings.find(o=>o.id==='harborlab'),x=-99.18,y=6.24,z=-205.54074;
 const check=(v,...a)=>{if(!v&&fail.length<20)fail.push(a)};
 if(!g)return {fail:['未接入 workdesk36']};
 function show(u,h,v,q){
    cam.position.set(u,h,v);W.update(cam,q,true);W.root.updateWorldMatrix(true,true)
 }
 const a=W.actions.find(o=>o.label.includes('操作双屏')&&Math.hypot(o.x-x,o.y-y,o.z-z-1.457)<.001);
 check(a,'action');
 const t0=typeof optics!=='undefined'&&optics.quality?optics.quality():2;
 const ray=new T.Raycaster();
 try{
    for(const q of [0,1,2]){
       show(x,y+1.623,z+2.63074,q);const tier=g.userData.tier36;info.tiers.push(tier);
       check(g.visible&&tier===(q===0?2:3),'local tier',q,tier);
       const room=b.near.children.find(r=>r.isGroup&&r.name===b.floors[1]&&r.visible);
       const live=g.children.filter(r=>r.visible);
       check(!!room&&live.length===3,'missing',q,live.length);
       if(!room)continue;
       for(const m of live)if(m.isInstancedMesh&&m.count>2)info.caps=m.count;
       for(const side of [-1,1])for(let i of [-1,0,1])for(let j of [-1,0,1]){
          let p=new T.Vector3(x+side*.921,y+1.336,z+.688),target=new T.Vector3(x+side*.921+i*.356,y+1.211+.99696*.206*j,z-.119-.07792*.206*j);
          ray.set(p,target.sub(p).normalize());ray.far=1.23;
          const nearest=ray.intersectObjects([...room.children.filter(o=>o.isMesh),...live],false)[0];
          const name=nearest?.object.material?.map?.name||'';
          check(name.includes(side<0?'航迹':'核对表'),'screen',q,i,j,side,name,nearest?.object.name);
          info.screens++
       }
       check(!solidAtFoot(x,z+1.457,y,.266,1.822,false),'approach',q);
       for(let side of [-1,1])check(!!solidAtFoot(x+side*.921,z+1.052,y,.266,1.822,false),'chair',side);
       show(x-13,y+1.623,z+1.577,q);check(g.visible&&g.userData.tier36===1,'remote desk',q);
       show(-106,136.87,-199,q);check(!g.visible,'32F ghost',q);
       show(x,y+1.623,z+2.63,q);check(g.visible,'return',q);info.returns++
    }
    check(info.caps===126,'key count',info.caps);
    if(a){
       place(a.x,a.z,0,-.13,a.y);show(a.x,a.y+1.63,a.z,2);discover();check(state.nearest===a,'priority',state.nearest?.label);
       a.fn();check(Trips.active,'activation');
       if(Trips.active){
          for(const k of ['KeyQ','KeyC','Space','Space','KeyC','KeyQ']){
             Trips.press(k);Trips.tick(.042);Trips.lens(.042,.042);info.operations++;
             check(cam.position.toArray().every(Number.isFinite),'lens',k);
             const right=info.operations>=2&&info.operations<5;
             check(Math.abs(cam.position.x-(x+(right?1:-1)*.921))<.006,'focus',k,cam.position.x)
          }
          Trips.press('KeyE');check(!Trips.active&&Math.hypot(P.x-a.x,P.y-a.y,P.z-a.z)<.1,'leave')
       }
    }
 }finally{
    if(Trips.active)Trips.leave(true);
    place(prior.x,prior.z,prior.yaw,prior.pitch,prior.y);state.nav=nav;cam.position.copy(cam0);cam.quaternion.copy(q0);cam.fov=fov;
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true);W.update(cam,t0,true)
 }
 return {fail,info}
})()
