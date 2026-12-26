(()=>{
 const a=Azure10,district=a.district,failed=[],routes=[],laps=[],prev={...P},before=state.time;
 const preserve=Trips.book.blueReefTime,seat=state.seat,quiet=sound.enabled,peer=state.peer;
 let cases=0,steps=0,lifts=0,doors=0,air=0,pass=0;
 const check=(ok,...details)=>{cases++;if(!ok&&failed.length<32)failed.push(details)};
 const f=x=>+x.toFixed(3),pt=()=>[P.x,P.y,P.z].map(f);
 const tick=(dt,on=false)=>{state.time+=dt;seek(dt);if(on)a.advance(state.time,dt)};
 const placeAt=p=>place(p.x,p.z,0,-.054,p.y);
 function walk(x,z,tag,height=null){
   const x0=P.x,z0=P.z,n=Math.ceil(hypot(x-x0,z-z0)/.092);
   let succeed=true;
   P.yaw=Math.atan2(x-P.x,P.z-z);
   for(let i=1;i<=n;i++){
      const u=x0+(x-x0)*i/n,v=z0+(z-z0)*i/n;
      const move=traverseGround(u,v);riseAndFall(.092/pace.walk);steps++;
      if(!move||hypot(P.x-u,P.z-v)>.033){
          const r=solidAtFoot(u,v,supportAt(u,v,P.y),.278,1.837,false);
          check(false,tag,pt(),f(u),f(v),r?.kind||r,r?.x,r?.z);
          succeed=false;break
      }
   }
   if(succeed){
      check(height==null||abs(P.y-height)<.26,tag,pt(),height);
      routes.push(tag)
   }
   return succeed
 }
 function elevator(b,k){
   discover();check(state.nearest?.label?.includes?.('电梯'),b.name,'lift approach',pt(),state.nearest?.label);
   const ok=Boroughs10.door(b,k);
   if(!ok){check(false,'lift refused',b.name,k);return false}
   waitRide10(true);lifts++;
   check(abs(b.level[k]-P.y)<.056&&!blocked(P.x,P.z,P.y),'lift exit',pt(),k);return true
 }
 function flight(seatID,dt){
   clearKeys();state.seat=seatID;
   warpTo('azureFlight',{silent:true});discover();
   check(state.nearest?.label.includes('潮风'),'prompt',pt(),state.nearest?.label);
   check(a.startLap(),'begin',pt());
   if(!a.active)return;
   check(!$('azureTimer').hidden&&$('location').contains($('azureTimer'))&&
      !$('toast').classList.contains('up'),'exclusive flight header');
   for(let i=0;i<Math.ceil(2.391/dt);i++)tick(dt,true);
   const log=[];
   for(let [i,g] of a.rings.entries()){
      let ok=false,limit=0;
      // Use only normal keys and yaw from here on. Brake between gates.
      while(a.active&&a.active.index===i&&limit++<Math.ceil(12/dt)){
         const gap=hypot(g.x-P.x,g.z-P.z);
         P.yaw=Math.atan2(g.x-P.x,P.z-g.z);clearKeys();keys.add('KeyW');
         const dy=g.y-1.08-P.y;
         if(dy>2.31)keys.add('Space');if(dy< -2.31)keys.add('KeyQ');
         tick(dt,true);air++;
         if(!Flight10.fit(P.x,P.y,P.z)){check(false,'overlap',i,pt());break}
         if(!a.active||a.active.index>i){ok=true;pass++;break}
      }
      log.push([i,ok,...pt()]);check(ok,'miss',i,pt(),g.x,g.y,g.z);
      if(!ok)break;
      clearKeys();keys.add('KeyX');for(let k=0;k<Math.ceil(.217/dt);k++)tick(dt,true)
   }
   clearKeys();check(!a.active&&Trips.book.blueReefTime>0,'timed finish',log);
   if(a.active)a.leave(false,true);
   check($('azureTimer').hidden&&!$('location').classList.contains('timing10'),'restored header');
   laps.push(log)
 }
 try{
   clearKeys();state.started=true;state.peer=null;sound.enabled=false;
   for(let b of district.buildings){
      const gate=b.at(0,11.962,district.G);
      placeAt(gate);
      if(walk(b.x,b.z,'in '+b.no,b.F))doors++;
      for(let u of Boroughs10.salons[b.kind].actions){
         const p=b.at(u.x,u.z);check(!blocked(p.x,p.z,p.y,.326),'shop',b.name,u.key)
      }
      for(let y of b.level)check(!blocked(b.lift.x,b.lift.z,y,.39),'gate',b.name,y)
   }
   for(let [left,right] of [[a.west,a.east],[a.east,a.west]]){
      placeAt(left.lift);if(!elevator(left,24))continue;
      const foot=left.at(0,-4.63);
      walk(foot.x,foot.z,'exit');
      walk(left.x,left.z,'lobby');
      walk(2440,2054,'halfway',a.SH);
      walk(right.x,right.z,'bridge',a.SH);
      const b=right.at(0,-4.63);
      walk(b.x,b.z,'inside',a.SH);
      walk(right.lift.x,right.lift.z,'return',a.SH);
      elevator(right,0)
   }
   for(let x of [2407,2473]){
      place(x,2014,PI,0,a.H);
      walk(x,2032,'water stair',.621);
      walk(x,2013,'seafront return',a.H)
   }
   for(let e of a.moorings){
      const [x,y,z]=e.from;
      place(x,z,0,-.111,y);
      walk(e.x,e.z,'board yacht',e.y);
      check(abs(P.y-e.y)<.036&&!blocked(P.x,P.z,P.y),'on deck',pt());
      discover();check(/船尾|甲板/.test(state.nearest?.label),'seat',pt(),state.nearest?.label);
      walk(x,z,'leave yacht',y)
   }
   for(let d of a.decks){
      place(d.x,2136,PI,0,a.H);
      walk(d.x,d.z,'to viewpoint',a.H);
      walk(d.x,2136,'return promenade',a.H)
   }
   for(let [x,y,z] of a.dining)check(!blocked(x,z,y),'cafe',x,z);
   for(let x of [2399.67,2480.33]){
      place(x,2031.11,PI,0,.621);walk(x,2136.73,'pontoons',.621)
   }
   flight(0,1/60);flight(1,.06);
   warpTo('azureFlight',{silent:true});a.startLap();state.nav='';tick(1/60,true);check(!a.active,'cancel')
 }finally{
   if(a.active)a.leave(false,true);
   if(preserve===undefined)delete Trips.book.blueReefTime;else Trips.book.blueReefTime=preserve;
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   state.seat=seat;state.time=before;state.peer=peer;sound.enabled=quiet;
   place(prev.x,prev.z,prev.yaw,prev.pitch,prev.y);clearKeys()
 }
 return {cases,failed,steps,doors,lifts,air,pass,routes,laps}
})()
