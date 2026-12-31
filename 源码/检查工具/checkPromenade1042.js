(()=>{
 const W=Boroughs10,cases=W.walkups1042(),failed=[],summary={lots:W.lots.length,levels:cases.length,lifts:0,doors:0,stations:0,shops:0,roofs:0,lab:0,galleries:0,views:0};
 const check=(ok,...args)=>{if(!ok&&failed.length<36)failed.push(args)};
 if(!state.started||state.modal||Trips.active||state.travel||state.peer||state.ride)return {failed:['需在独立步行场景核对']};
 const old={...P},eye=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov,nav=state.nav;
 const addresses=new Map(W.lots.map(b=>[b.town.key+'/'+b.no,b]));
 const samples=new Set(),seen=new Set();
 try{
    for(const r of cases){
       const key=r.town+'/'+r.address,b=addresses.get(key),k=r.floor-1,roof=k===b.n,y=b.level[k],id=key+'/'+r.floor;
       check(!b.town.marine&&Number.isFinite(y)&&!seen.has(id),'address',id);seen.add(id);
       const arrive=p=>place(p.x,p.z,-b.a,-.081,p.y);
       const clear=p=>!solidAtFoot(p.x,p.z,p.y,.294,1.833,false)&&abs(surfaceAt(p.x,p.z,p.y)-p.y)<.042;
       const lift=b.at(5.3,-4.63,y);arrive(lift);
       check(clear(lift)&&W.forPlayer()?.label.includes('电梯'),id,'lift');summary.lifts++;
       if(!k){
          const door=b.at(-9.211,b.kind===3?7.562:7.325,y);check(clear(door),id,'open booth');summary.doors++;summary.shops++
       }
       if(roof)summary.roofs++;else summary.galleries++;
       for(const p of r.stations){
          arrive(p);
          const a=W.forPlayer();
          check(clear(p)&&a?.label===p.label&&Interaction10.street(a),id,p.label,a?.label);
          summary.stations++;
          if(a?.label!==p.label||samples.has(p.label))continue;
          samples.add(p.label);cam.position.set(p.x,y+1.631,p.z);W.refresh(cam,0,true);a.fn();
          check(Trips.active,id,'activate');if(!Trips.active)continue;
          for(const code of [null,'KeyQ','KeyQ','KeyC']){
             if(code)Trips.press(code);Trips.tick(.016);Trips.lens(.036,.016);W.refresh(cam,0,true);
             const tile=p.kind==='collection'?'回廊':p.kind==='craft'?'临街':'天际';
             check(W.root.children.some(g=>g.visible&&g.name.startsWith('街里 · '+tile)&&hypot(g.position.x-b.x,g.position.z-b.z,g.position.y-y)<.009),id,tile,'missing');
             check(cam.position.toArray().every(Number.isFinite)&&cam.fov>18&&cam.fov<91,id,'lens');
             summary.views++
          }
          Trips.press('KeyE');check(!Trips.active&&hypot(P.x-p.x,P.y-p.y,P.z-p.z)<.04,id,'return')
       }
    }
    for(let rec of TowerKits104.list()){
       const b=addresses.get(rec.town+'/'+rec.address),y=rec.lab.door.y,door=rec.lab.door;
       const q=b.at(-3.144,-1.579,y);place(q.x,q.z,0,-.1,y);
       check(!solidAtFoot(door.x,door.z,y,.395,1.844,false),rec.id,'lab door');
       for(let [x,z]of [[-4.313,-1.579],[-8.73,-1.579],[-8.73,2.521],[-7.213,2.521]]){
          const a=b.at(x,z,y),u=P.x,v=P.z,n=Math.ceil(hypot(a.x-u,a.z-v)/.078);
          for(let j=1;j<=n;j++)if(!traverseGround(u+(a.x-u)*j/n,v+(a.z-v)*j/n)){check(false,rec.id,'lab aisle');break}
       }
       check(W.forPlayer()?.label===rec.task,rec.id,'lab action');summary.lab++
    }
    check(summary.lots===209&&summary.levels===1080&&summary.shops===209&&summary.galleries===871&&summary.roofs===209&&summary.lab===237&&summary.stations===1498,'coverage')
 }finally{
    if(Trips.active)Trips.leave(true);
    place(old.x,old.z,old.yaw,old.pitch,old.y);state.nav=nav;
    cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    W.refresh(cam,typeof optics!=='undefined'&&optics.quality?optics.quality():2,true)
 }
 return {failed,summary}
})()
