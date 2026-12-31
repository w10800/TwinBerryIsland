// Use in an idle offline single-player QA page. No transactions or snapshots.
(()=>{
 if(Trips.active||state.modal||state.joined||state.peer||state.ride||state.travel||state.airborne||state.boat||dialogueNPC)throw Error('请使用闲置单人测试页');
 const report={batches:0,stands:0,items:0,tours:0,failed:[]},g=ShoreVenues10.byId.get('sqA1'),f=RiverRooms1042,S=Shopfront10;
 const player={...P},position=cam.position.clone(),rotation=cam.quaternion.clone(),fov=cam.fov,nav=state.nav,near=state.nearest,cash=Citizen.profile.cash;
 const check=(ok,...why)=>{if(!ok)report.failed.push(why)};
 function frame(q){
    place(q.x,q.z,q.yaw||0,q.pitch||-.09,q.y);
    cam.position.set(P.x,P.y+1.63,P.z);cam.rotation.set(P.pitch,-P.yaw,0,'YXZ');cam.updateMatrixWorld(true);
    for(const callback of detailCallbacks)callback(cam,2,false)
 }
 try{
    state.nav='';
    for(let r of f.rooms){
       const p=ShoreVenues10.byId.get(r.id);report.batches++;
       for(const q of r.doors){
          frame(q);report.stands++;
          const obs=solidAtFoot(q.x,q.z,q.y,.266,1.822,false);
          check(!obs&&Math.abs(surfaceAt(q.x,q.z,q.y)-q.y)<.105,r.id,r.label,q.name,'落点',obs?.kind||obs);
          check(p.root.visible&&p.close.visible&&r.group.visible&&r.group.children.some(a=>a.geometry?.attributes.position.count),r.id,r.label,q.name,'装配')
       }
    }
    ShoreVenues10.near(g);
    for(const s of f.cases){
       const b=S.tables.get(s.stock.id),old=S.tables.get(s.id);
       check(b?.goods.map(o=>o.key).join()===old?.goods.map(o=>o.key).join(),s.id,'货品');
       for(let v of S.materialize(b)){
         const q={x:v.x+v.s*1.705,y:b.y,z:v.z+v.c*1.705};
         frame(q);cam.lookAt(v.x,v.y+.529*S.product(v.key).height*v.scale,v.z);cam.updateMatrixWorld();
         S.render(cam,2);
         check(S.point()?.label.includes(String(civicSpec.items[v.key].price))&&S.aimAt(cam)===v&&S.activate(0,0)&&Trips.active?.item===v,s.id,v.key,'背面选购');
         report.items++;
         if(Trips.active)Trips.leave(true)
       }
    }
    for(let a of g.actions.filter(q=>typeof q.label==='string'&&/双人席|光学模型|临江图鉴/.test(q.label))){
       frame(a);discover();check(state.nearest===a,a.label,'触点');if(state.nearest!==a)continue;
       a.fn();report.tours++;
       const q=Trips.active;
       check(q?.kind==='rest9',a.label,'会话');
       if(!q)continue;
       for(let i=0;i<3;i++){
          q.tick(.021,{h:0,v:0});q.lens();
          check(cam.position.toArray().every(Number.isFinite)&&cam.quaternion.toArray().every(Number.isFinite),a.label,'镜头');
          q.buttons.find(b=>b[0]===(a.label.includes('双人席')?'KeyQ':'KeyD'))[2]()
       }
       Trips.leave(true);
       check(Math.hypot(P.x-a.x,P.y-a.y,P.z-a.z)<.125,a.label,'退出')
    }
    check(report.batches===88&&report.stands===181&&report.tours===4&&report.items===31,'范围');
    check(cash===Citizen.profile.cash,'余额被改动')
 }finally{
    if(Trips.active)Trips.leave(true);
    place(player.x,player.z,player.yaw,player.pitch,player.y);state.nav=nav;state.nearest=near;
    cam.position.copy(position);cam.quaternion.copy(rotation);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    for(const callback of detailCallbacks)callback(cam,2,false)
 }
 return report
})()
