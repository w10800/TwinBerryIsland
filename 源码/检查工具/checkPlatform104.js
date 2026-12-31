(()=>{
 // Exercise real prompts, seats, occupancy and exits in a disposable page.
 const home={...P},seat=state.seat,peer=state.peer,clock=state.time;
 const out={covered:0,seats:0,sits:0,stands:0,passengers:0,apps:0,heads:0,ends:0,links:0,
            steps:0,occupied:0,stops:new Set(),counts:{},failed:[]};
 const fail=(o,what,...v)=>{
    out.counts[what]=(out.counts[what]||0)+1;
    if(out.failed.length<27)out.failed.push([o.id,what,...v])
 };
 function station(q){
    const {s,front:p,anchor}=q;
    const a=s.a;out.seats++;out.stops.add(a.index);
    const spot=()=>{place(p.x,p.z,-s.yaw,-.21,p.y);discover()};
    for(const i of [0,1]){
       state.seat=i;state.peer=null;
       spot();
       const stale=state.nearest;
       if(stale!==q.prompt){fail(q,'focus',i,stale?.label);continue}
       if(solidAtFoot(p.x,p.z,p.y,.274,1.823,false)){fail(q,'apron',i);continue}
       out.apps++;
       state.peer={...anchor,mode:'候车'};discover();
       if(state.nearest===q.prompt||Platform104.seatFree(q))fail(q,'reserved',i);
       else out.occupied++;
       state.peer=null;discover();interact();
       if(Trips.active?.chair!==q){fail(q,'sit',i);if(Trips.active)Trips.leave(true);continue}
       for(let j=0;j<36;j++)Trips.tick(1/60);
       out.sits++;
       if(hypot(P.x-anchor.x,P.z-anchor.z)>.011||abs(P.y-p.y)>.147||travelMode()!=='候车')
          fail(q,'anchor',i,travelMode(),P.y,p.y);
       Trips.lens(state.time,.016);
       const eye=cam.position;
       if(eye.toArray().every(Number.isFinite)&&eye.y-p.y>1.12&&eye.y-p.y<1.38)out.heads++;
       else fail(q,'eye',i,eye.toArray());
       Trips.press('KeyC');Trips.lens(state.time,.016);Trips.cast(state.time,.016);
       if(!partnerModels[i].root.visible||!eye.toArray().every(Number.isFinite))fail(q,'portrait',i);
       else out.passengers++;
       Trips.press('KeyE');
       if(!Trips.active&&abs(P.y-p.y)<.15&&hypot(P.x-p.x,P.z-p.z)<1.433&&!solidAtFoot(P.x,P.z,P.y,.266,1.822,false))out.stands++;
       else fail(q,'exit',i,P.x,P.z);
       const path=Liner100.access(a,{...P},i),n=Math.max(1,Math.ceil(path.length/.101));
       for(let j=0;j<=n;j++){
          path.follow(path.duration*j/n);out.steps++;
          const body=solidAtFoot(P.x,P.z,P.y,.266,1.822,false);
          if(body||abs(P.y-surfaceAt(P.x,P.z,P.y))>.131){fail(q,'walk to stop',i,P.x,P.z,body?.kind||String(body));break}
       }
       if(hypot(P.x-path.dest.x,P.z-path.dest.z)<.014)out.ends++;else fail(q,'stop',i);
       if(!i&&q.x===s.chairs[0]){
          spot();interact();
          for(let j=0;j<36;j++)Trips.tick(1/60);
          Trips.press('Space');
          if(Trips.active?.kind==='townLiner'&&Trips.active.liner.line===a.line)out.links++;
          else fail(q,'wrong connection',i,Trips.active?.kind);
          if(Trips.active)Trips.leave(true)
       }
    }
 }
 try{
   if(Trips.active||state.modal||state.ride||state.travel||!state.started)throw Error('需要独立步行场景');
   for(const q of Platform104.places)station(q)
 }finally{
   if(Trips.active)Trips.leave(true);
   state.seat=seat;state.peer=peer;state.time=clock;place(home.x,home.z,home.yaw,home.pitch,home.y);
   out.covered=out.stops.size;delete out.stops
 }
 return out
})()
