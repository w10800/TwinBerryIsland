(()=>{
 // Additional closed-scene QA for the ordinary town doors. Do not purchase
 // products or enter an occupied room. Run on an idle disposable scene.
 const W=Boroughs10,entries=W.directory104(),plans=W.publicRooms104(),ids=new Set(),original={...P};
 const view=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov;
 const save={seat:state.seat,peer:state.peer,nav:state.nav,joined:state.joined};
 const failed=[],seen=new Set(),summary={buildings:entries.length,levels:0,landingPairs:0,types:{},legacy:0,doors:0,newActions:0,views:0,exits:0,homes:0,adjusts:0};
 if(Trips.active||state.modal||state.travel||state.ride||state.peer||!state.started)return {failed:['请在已进入的独立步行场景运行']};
 const check=(ok,...row)=>{if(!ok&&failed.length<48)failed.push(row)};
 const pair=(point,label,d)=>{
    state.seat=0;const first=cityLanding104(point,d,.36);
    state.seat=1;const second=cityLanding104(point,d,.36);
    check(first&&second&&hypot(first.x-second.x,first.z-second.z)>=1.218&&abs(point.y-first.y)<.36&&abs(point.y-second.y)<.36,label,'landing',first,second);
    summary.landingPairs++
 };
 const visible=o=>{for(let g=o;g;g=g.parent)if(!g.visible)return false;return !!o};
 try{
   state.peer=null;state.joined=true;
   for(let i=0;i<entries.length;i++){
      const b=W.lots[i],d=entries[i];
      check(!ids.has(d.id)&&d.address===b.no&&d.town===b.town.key,d.id,'identity');ids.add(d.id);
      if(d.id.startsWith('studio-'))summary.legacy++;
      check(d.levels.length===b.level.length,d.id,'levels',b.level.length);
      pair(d,d.id,3.15);
      for(let [k,l]of d.levels.entries()){
         const p=l.point;
         check(l.n===k+1&&l.title&&l.info&&l.title!=='公共楼层'&&l.title!=='沿街入口'&&l.type===(k===b.n?'terrace':k===0?'shop':TowerKits104.active(b,k)?'office':SuiteLife10.get(b,k)?.plan.home?'suite':'public'),d.id,k,'metadata');
         check(abs(p.y-b.level[k])<.001&&hypot(p.x-b.lift.x,p.z-b.lift.z)<.001,d.id,k,'level height');
         pair(p,d.id+'/'+l.n,1.71);
         place(p.x,p.z,p.yaw,p.pitch,p.y);
         const e=W.forPlayer();check(e?.label.includes('电梯'),d.id,k,'lift priority',e?.label);
         summary.types[l.type]=(summary.types[l.type]||0)+1;summary.levels++
      }
   }
   state.seat=0;
   for(const r of plans){
      check(r.floor>=1&&r.rooms.length>0&&r.actions.length>0,r.id,'layout');
      if(r.home)summary.homes++;
      for(let p of r.doors){
         check(!solidAtFoot(p.x,p.z,p.y,.406,1.89,false)&&abs(surfaceAt(p.x,p.z,p.y)-p.y)<.032,r.id,'passage',p);
         summary.doors++
      }
      for(let a of r.actions){
         place(a.x,a.z,0,-.081,a.y);
         const q=W.forPlayer();summary.newActions++;
         check(q?.label===a.title&&Interaction10.street(q)&&!solidAtFoot(a.x,a.z,a.y,.279,1.822,false),r.id,a.title,q?.label);
         if(q?.label!==a.title||seen.has(a.title))continue;
         seen.add(a.title);
         cam.position.set(a.x,a.y+1.618,a.z);W.refresh(cam,0,true);
         q.fn();check(Trips.active,r.id,a.title,'activation');
         if(!Trips.active)continue;
         try{
            const station=r.doors.some(door=>a.title.startsWith(door.name+' · '));
            if(station)check(Trips.active.buttons.some(t=>t[0]==='KeyQ'),r.id,a.title,'selector');
            if(Trips.active.scope104&&typeof Scope104!=='undefined')check(Scope104.isMode(),r.id,'scope');
            for(let k of [null,'KeyC','KeyC',...(station?['KeyQ','KeyQ','KeyQ']:[]),...(Trips.active.buttons.some(t=>t[0]==='Space')?['Space','Space']:[])]){
               if(k)Trips.press(k);if(k==='KeyQ')summary.adjusts++;
               Trips.tick(.052);Trips.lens(.052,.052);W.refresh(cam,2,true);
               check(cam.position.toArray().every(Number.isFinite)&&cam.fov>18&&cam.fov<96,r.id,'eye');
               check(visible(W.root.getObjectByName('街坊补间 · '+r.id)),r.id,'room visibility');
               summary.views++
            }
            Trips.press('KeyE');check(!Trips.active&&hypot(P.x-a.x,P.y-a.y,P.z-a.z)<.12,r.id,'return');summary.exits++
         }finally{if(Trips.active)Trips.leave(true)}
      }
   }
   check(entries.length===209&&summary.legacy===88&&summary.levels===1080,'address count');
   check(summary.types.terrace===209&&summary.types.shop===209&&summary.types.office===237&&summary.types.public===277&&summary.types.suite===148,'programme');
   check(plans.length===634&&summary.homes===148&&summary.doors===764&&summary.newActions===1614&&summary.adjusts===48,'rooms');
 }finally{
    if(Trips.active)Trips.leave(true);
    Object.assign(state,save);place(original.x,original.z,original.yaw,original.pitch,original.y);
    cam.position.copy(view);cam.quaternion.copy(rot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    W.refresh(cam,typeof optics!=='undefined'&&optics.quality?optics.quality():2,true)
 }
 return {summary,failed}
})()
