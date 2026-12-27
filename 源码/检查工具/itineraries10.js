(()=>{
 // A fixed time step drives the normal transport clock. The only spawn is
 // at the beginning of each case. No teleport, destination button or
 // direct finalisation is used between legs.
 const M=IslandLines10,G=Connections10,failed=[],journeys=[],saved={...P};
 const old={seat:state.seat,peer:state.peer,nav:state.nav,started:state.started,time:state.time,joined:state.joined};
 const startCam=cam.position.clone();
 let steps=0,boardings=0;
 const fmt=q=>q&&[q.x,q.y??q.level,q.z].map(x=>Math.round(x*100)*.01);
 const ensure=(value,...why)=>{if(!value)throw Error(JSON.stringify(why))};
 const stages=[
    ['start','airportGate'],['airportGate','start'],['airportGate','azureFlight'],['airportRailHall','wardstep'],
    ['wardstep','airportGate'],['buswest1','crestTop'],['crestTop','high'],['busGreen0','canalJade'],
    ['coastReef10','airportGate'],['bushub1','islet11'],['buseast7','islet5'],
    ['coastAirport10','coastCampus10'],['riverMarket10','riverJade10'],
    ['riverRail10','nightGate'],['wardlake','starLens100'],['wardhearth','skipStone100'],
    ['coastReef10','azureBridge'],['airportRailCity','azureTea10'],['azureGarden10','azureWest'],
    ['azureBridge','azureEast'],['azureWest','azurePhoto10'],['azurePhoto10','azureLibrary10'],
    ['azureTea10','coastReef10'],['azureFlight','airportRailCity'],['bushub1','islet1'],['bushub3','nightGate']
 ];
 const reset=()=>{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   G.cancel();clearKeys();stopMotion()
 };
 function follow(from,to,seat){
    reset();
    state.seat=seat;state.started=true;state.peer=null;state.joined=false;
    ensure(warpTo(from,{silent:true}),'起点',from);
    const p=G.start(to);
    ensure(p,'没有路线',from,to);
    const graphAtStart=G.active.plan,sequence=graphAtStart.services.map(e=>e.line.kind);
    const before=state.time,seen=[];
    let stall=0,travel=0,foot=0,ticks=0,vehicleTime=0;
    while((G.active||Trips.active||state.nav)&&ticks++<26600){
       cam.position.set(P.x,P.y+1.716,P.z);
       if(Trips.active){
          const s=Trips.active;
          clearKeys();
          if(s.kind==='summitRail'&&s.done){Trips.press('KeyE');continue}
          state.time+=.071;vehicleTime+=.071;
          Trips.tick(.071);
          ensure(vehicleTime<376,'行程超时',s.kind,fmt(P),s.t,Trips.net());
          continue
       }
       const dt=.031;
       state.time+=dt;
       for(const service of [Greenway10,CoastRide10,RiverRide10,Liner100])service.tick(state.time,dt);
       discover();
       if(!G.active&&!state.nav)break;
       const act=G.action();
       if(act){
          clearKeys();vehicleTime=0;
          ensure(state.nearest?.label===act.label,'互动',act.label,state.nearest?.label);
          const expected=G.next.line.kind;
          interact();
          ensure(Trips.active?.kind===expected,'上车',expected,Trips.active?.kind,state.modal,fmt(P));
          seen.push(expected);boardings++;stall=0;continue
       }
       const next=navTarget();
       ensure(next,'无路标',fmt(P),state.nav,G.active?.index);
       const x=P.x,z=P.z,d=hypot(x-next.x,z-next.z);
       P.yaw=Math.atan2(next.x-x,z-next.z);P.pitch=-.052;
       keys.add('KeyW');seek(dt);steps++;
       const f=hypot(x-P.x,z-P.z);travel+=f;
       if(f<.008||d<.17)stall++;else stall=0;
       if(stall>118){
          const X=P.x+.132*sin(P.yaw),Z=P.z-.132*cos(P.yaw),Y=supportAt(X,Z,P.y);
          const hit=solidAtFoot(X,Z,Y,.288,1.834);
          ensure(false,'停步',G.active?.index,G.active?.cursor,fmt(P),fmt(next),next.name,[hit?.kind||hit,hit?.x,hit?.z])
       }
       foot++;
    }
    const goal=M.objective(to);
    ensure(ticks<26600,'循环停滞',G.active?.index,fmt(P),fmt(navTarget()));
    ensure(M.gap(P,goal)<8.07&&abs(P.y-goal.y)<3.1,'落点',fmt(P),fmt(goal));
    ensure(JSON.stringify(seen)===JSON.stringify(sequence),'乘车顺序',seen,sequence);
    journeys.push({from,to,seat,seen,foot,metres:Math.round(travel),seconds:Math.round(state.time-before)})
 }
 try{
   for(const [i,[a,b]] of stages.entries()){
     try{follow(a,b,i%2)}catch(err){failed.push([a,b,err.message.slice(0,498)])}
   }
 }finally{
   reset();Object.assign(state,old);place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y);
   cam.position.copy(startCam)
 }
 return JSON.stringify({failed,journeys,steps,boardings})
})()
