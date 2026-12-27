(()=>{
 // Start at one physical waypoint. All intermediate positioning comes
 // from the walking controls or the actual boat session. Do not warp to
 // complete a connection, even at the landing on the island.
 if(Trips.active)return {failed:['请先退出其他活动']};
 const M=IslandLines10,G=Connections10,net=M.survey(),failed=[],journeys=[];
 const before={...P},seat=state.seat,nav=state.nav,peer=state.peer,joined=state.joined;
 const time=state.time,eye=cam.position.clone(),enabled=sound.enabled;
 const fmt=p=>p&&[p.x,p.y??p.level,p.z].map(q=>Math.round(q*1000)/1000);
 const guard=(yes,...args)=>{if(!yes)throw Error(JSON.stringify(args))};
 let steps=0,boardings=0;
 const stages=[
   ['wardaero','pearlCruiseNorth'],['wardwork','pearlCruiseSouth'],
   ['pearlCruiseNorth','pearlAquarium10'],['pearlAquarium10','pearlCruiseSouth'],
   ['pearlCruiseSouth','pearlCruiseNorth'],['pearlCruiseNorth','pearlCruiseSouth'],
   ['pearlCruiseIsle','pearlCruiseSouth'],['pearlCruiseSouth','pearlCruiseIsle'],
   ['pearlCruiseIsle','pearlCruiseNorth'],['pearlNorthArch','pearlSouthArch'],
   ['pearlWestArch','pearlStage10'],['pearlSpring10','pearlKite10'],
   ['pbA1','pbP1'],['pbB4','pearlNorthArch'],['pbC6','pearlCruiseNorth'],
   ['pbD2','pearlSouthArch'],['pbE6','wardwork'],['pbP3','pearlCruiseSouth']
 ];
 function reset(){
   clearKeys();if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();G.cancel();stopMotion()
 }
 function follow(from,to,slot){
   reset();state.seat=slot;
   const p=warpSite(from,slot);
   guard(p,'上游落点',from);
   place(p.x,p.z,p.yaw,p.pitch,p.y);cam.position.set(P.x,P.y+1.63,P.z);
   const ok=G.start(to);
   guard(ok&&G.active,'线路未开启',from,to);
   const trips=G.active.plan.services.map(e=>e.line.kind);
   const goal=M.station(to),taken=[];
   let i=0,wait=0,d=0,control=0;
   while((G.active||state.nav||Trips.active)&&++i<22000){
      cam.position.set(P.x,P.y+1.64,P.z);
      if(Trips.active){
         guard(Trips.active.kind==='pearlCruise10','非沿江载具',Trips.active.kind);
         state.time+=.117;Trips.tick(.117);continue
      }
      G.update();if(!G.active&&!state.nav)break;
      const command=G.action();
      if(command){
         clearKeys();command.fn();
         guard(Trips.active&&Trips.active.kind==='pearlCruise10','登船',command.label,fmt(P));
         taken.push(Trips.active.kind);Trips.press('KeyF');boardings++;wait=0;continue
      }
      const aim=G.target()||M.objective(state.nav);
      guard(aim,'路线缺失',G.active?.index,G.active?.cursor,state.nav);
      const x=P.x,z=P.z;
      keys.add('KeyW');P.yaw=Math.atan2(aim.x-x,z-aim.z);
      const dt=.041;state.time+=dt;partial9.traffic?.tick(state.time,dt);seek(dt);
      const w=hypot(P.x-x,P.z-z);steps++;d+=w;control++;
      wait=w<.013?wait+1:0;
      if(wait>34){
         const X=P.x+.144*sin(P.yaw),Z=P.z-.144*cos(P.yaw),Y=supportAt(X,Z,P.y);
         const o=solidAtFoot(X,Z,Y,.316,1.878);
         guard(false,'停步',G.active?.index,G.active?.cursor,fmt(P),fmt(aim),aim.name,o?.kind||o||null,o?.x,o?.z)
      }
      if(!G.active&&M.gap(P,goal)<1.62&&abs(P.y-goal.y)<.88)break
   }
   guard(i<22000&&M.gap(goal,P)<3.21&&abs(goal.y-P.y)<1.37,'未到',fmt(P),fmt(goal));
   guard(JSON.stringify(trips)===JSON.stringify(taken),'乘车顺序',trips,taken);
   journeys.push({from,to,seat:slot,walk:Math.round(d),control,taken})
 }
 try{
    state.peer=null;state.joined=false;sound.enabled=false;
    for(let [i,[a,b]] of stages.entries()){
       try{follow(a,b,i%2)}catch(e){failed.push([a,b,e.message.slice(0,470)])}
    }
 }finally{
    reset();state.time=time;state.nav=nav;state.seat=seat;state.peer=peer;state.joined=joined;
    sound.enabled=enabled;place(before.x,before.z,before.yaw,before.pitch,before.y);
    cam.position.copy(eye)
 }
 return {failed,steps,boardings,journeys}
})()
