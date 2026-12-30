(()=>{
 // Additional in-game closure test. Run on a disposable land save only.
 // Does not visit an account panel, register a purchase or take a photo.
 const W=Boroughs10,A=TowerKits104,layers=A.records,initial={...P},nav=state.nav;
 const pc=cam.position.clone(),qc=cam.quaternion.clone(),fov=cam.fov,issues=[];
 const report={towns:W.towns.length,buildings:W.lots.length,levels:0,offices:0,homes:0,public:0,added:0,checks:0,points:0,rooms:0,lifts:0,views:0,industries:Array(8).fill(0)};
 const test=(ok,...a)=>{report.checks++;if(!ok&&issues.length<46)issues.push(a)};
 const at=(p,h)=>place(p.x,p.z,0,0,h);
 if(state.modal||state.travel||state.ride||state.peer||Trips.active||!state.started)return {issues:['请在独立、已进入步行的场景运行']};
 const ray=new T.Raycaster(),v=new V();
 function view(s,r,what){
    Trips.tick(.048);Trips.lens(.048,.048);
    const p=cam.position;
    W.refresh(cam,2,true);W.root.updateWorldMatrix(true,true);
    test(p.toArray().every(Number.isFinite)&&cam.fov>18&&cam.fov<=96,r.key,what,'invalid camera');
    const group=W.root.getObjectByName('潮间工作室 · '+r.key);
    test(group?.visible,r.key,what,'not visible');
    if(!group)return;
    const list=[];group.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)list.push(o)});
    cam.getWorldDirection(v);ray.set(p,v);ray.near=.003;ray.far=9;
    const hit=ray.intersectObjects(list,false)[0];
    test(!hit||hit.distance>.12,r.key,what,'clip',hit?.distance,hit?.object.name);
    if(what==='desk'||what==='meet')test(hit?.object.name==='办公室 · 操作面板',r.key,what,hit?.object.name,hit?.distance);
    report.views++
 }
 try{
    for(const b of W.lots){
      const tag=b.town.key+'/'+b.no;
      test(b.level.length===b.n+1,tag,'count');
      for(let k=0;k<=b.n;k++){
         const y=b.level[k];report.levels++;
         if(k)test(abs(y-b.level[k-1]-(k===1?4.56:3.84))<.001,tag,k+1,'vertical');
         const r=A.active(b,k),wing=SuiteLife10.get(b,k);
         if(wing)report[wing.plan.home?'homes':k===1?'public':'added']++;
         test(!r||k>0&&k<b.n&&!wing?.plan.home,tag,k,'home');
         if(k>0&&k<b.n&&(b.variant+k-1)%7===4)test(!!r,tag,k+1,'missing workspace');
         for(let [x,z]of [[5.3,-4.63],[0,0],...(k&&k<b.n?[[-3.537,1.048],[3.96,.46],[0,-5.948],[-2.653,-6.284],[5.736,4.773],[4.036,4.726]]:[])]){
            const p=b.at(x,z,y);
            test(!solidAtFoot(p.x,p.z,y,.39,1.889,false)&&abs(surfaceAt(p.x,p.z,y)-y)<.081,tag,k+1,x,z,'pad')
         }
         const e=b.at(5.3,-4.63,y);at(e,y);
         const a=W.forPlayer();test(a?.label.includes('电梯'),tag,k+1,'lift',a?.label);report.lifts++;
         if(!r)continue;
         test(wing&&!wing.plan.home,r.key,'missing public core');
         report.offices++;report.industries[r.id]++;
         test(r.bays.length===3&&new Set(r.bays.map(c=>c.role)).size===3,r.key,'rooms');
         report.rooms+=r.bays.length;
         for(let t of r.actions){
            at(t,y);const q=W.forPlayer();report.points++;
            test(!solidAtFoot(t.x,t.z,y,.39,1.889,false),r.key,'blocked',t.name);
            test(q&&q.label===t.name,r.key,'focus',t.name,q?.label)
         }
         for(let s of [-1,1]){
            const p=b.at(0,7.797*s,y);test(abs(surfaceAt(p.x,p.z,y)-y)<.081,r.key,'slab edge',s)
         }
      }
    }
    const seen=new Set();
    for(let r of layers){
       const tag=r.id+'/'+r.b.hand;if(seen.has(tag))continue;seen.add(tag);
       for(let t of r.actions){
          at(t,r.h);cam.position.set(t.x,t.y+1.63,t.z);W.refresh(cam,0,true);
          const a=W.forPlayer();if(a?.label!==t.name)continue;
          a.fn();if(!Trips.active){test(false,r.key,t.name,'session');continue}
          view(Trips.active,r,t.action);
          Trips.press('KeyQ');view(Trips.active,r,t.action);
          if(t.action!=='files'){Trips.press('KeyC');view(Trips.active,r,t.action)}
          if(t.action==='lab'){Trips.press('Space');Trips.press('KeyR')}
          Trips.press('KeyE');test(!Trips.active&&hypot(P.x-t.x,P.y-t.y,P.z-t.z)<.099,r.key,'return');
          test(A.cached<=4,'cache',A.cached)
       }
    }
    test(report.offices===237&&report.rooms===711&&report.points===948&&report.industries.every(v=>v>0),'counts',report.offices,report.rooms);
    test(report.levels===1080&&report.public===175&&report.added===209&&report.homes===148,'host base',report.levels,report.public,report.homes)
 }finally{
    if(Trips.active)Trips.leave(true);
    place(initial.x,initial.z,initial.yaw,initial.pitch,initial.y);state.nav=nav;
    cam.position.copy(pc);cam.quaternion.copy(qc);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    W.refresh(cam,typeof optics!=='undefined'&&optics.quality?optics.quality():2,true)
 }
 return {issues,report}
})()
