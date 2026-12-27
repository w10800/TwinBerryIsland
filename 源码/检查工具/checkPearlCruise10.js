(()=>{
 // For the main check.cjs suite. Run in a disposable offline game page.
 const m=PearlCruise10,errors=[],pics=[],old={...P},before={...state},camera=cam.clone(false);
 const restore={sound:sound.enabled,snapshot:Trips.snapshot,clock:Trips.clock};
 let cases=0,minimum=Infinity,clearance=Infinity,frames=0;
 const ok=(a,...b)=>{cases++;if(!a&&errors.length<16)errors.push(b)};
 const quit=()=>{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys()};
 const tick=(n,dt=.1)=>{
   for(let j=0;j<n&&Trips.active;j++){
     state.time+=dt;Trips.tick(dt);if(!Trips.active)break;
     Trips.lens(state.time,dt);frames++;
     ok([P.x,P.y,P.z,...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov].every(Number.isFinite),'camera',frames)
   }
 };
 try{
   quit();state.joined=false;state.peer=null;state.started=true;state.seat=0;
   sound.enabled=false;Trips.clock=()=>state.time;Trips.snapshot=(name,cb)=>{pics.push(name);cb?.()};
   const network=m.connect({stop:(id,name,p)=>({id,name,...p}),service:(code,name,tint,kind)=>({code,name,tint,kind}),
     link:(a,b,line,d,time,board,curve)=>({a,b,line,d,time,board,curve})});
   ok(network.nodes.length===3&&network.edges.length===6,'three terminals and six directed services');
   for(let e of network.edges){
     const path=e.curve();
     ok(path.length>15&&path.flat().every(Number.isFinite)&&e.line.kind==='pearlCruise10','map',e.a.id,e.b.id)
   }
   for(let d of m.stops){
     for(let seat of [0,1]){
       state.seat=seat;
       const p=warpSite(d.id);
       ok(p&&!blocked(p.x,p.z,p.y)&&abs(p.y-d.y)<.075,'landing',d.id,seat,p?.y)
     }
     state.seat=0;
     for(let dir of [-1,1]){
       let start=dir>0?-1.21:d.reach-8.66,end=dir>0?d.reach-8.66:-1.21,q=d.axis(start);
       place(q.x,q.z,d.side*dir===1?PI:0,0,surfaceAt(q.x,q.z,q.y));
       let bad=null;
       for(let i=start;dir*(end-i)>0;i+=dir*.076){
         let p=d.axis(i);
         if(!traverseGround(p.x,p.z,P.y)){bad=[d.id,i,P.y];break}
       }
       ok(!bad,'gangway',bad)
     }
     const leg=m.legs[d.n];
     for(let t=0;t<leg.duration;t+=.061){
       const q=leg.motion(t),u=sin(q.yaw),v=cos(q.yaw);
       for(let x of [-3.36,3.36])for(let z of [-12,0,12.3]){
         const a=q.x+z*u+x*v,b=q.z-z*v+x*u,h=coast(a,b);
         minimum=min(minimum,h);
         const top=Skins10.underside(a,b,0,.131,Infinity);
         clearance=min(clearance,top);
         ok(h>8&&top>7.5,'channel',d.id,a,b,h,top)
       }
     }
   }
   const s=m.board(0,0);
   ok(Trips.active===s&&Trips.net()?.from===0&&Trips.net()?.to===0,'departure');
   tick(16);Trips.press('KeyQ');tick(37);let age=s.age;tick(16);
   ok(age===s.age&&s.rate===0,'stop');
   Trips.press('KeyQ');Trips.press('KeyF');tick(42);ok(s.rate>1&&s.age>age,'speed');
   for(let j=0;j<5;j++){tick(2);Trips.press('Space');Trips.press('KeyC')}
   ok(pics.length===5&&s.view===0,'five cameras and photos');
   Trips.press('KeyE');tick(800);
   ok(!Trips.active&&hypot(P.x-m.stops[1].x,P.z-m.stops[1].z)<2,'booked landing');
   state.seat=1;state.joined=true;
   state.peer={trip:{kind:'pearlCruise10',id:912031,from:2,to:1,mode:1,age:34,rate:1,time:state.time,host:0,revision:0}};
   ok(Trips.canJoin()&&Trips.join(),'join');
   tick(2);ok(Trips.active?.follow&&Trips.together()?.id===912031,'shared route');
   Trips.press('KeyF');ok(Trips.net()?.invite===1,'request helm');
   Object.assign(state.peer.trip,{host:1,revision:1,gear:1,time:state.time});
   tick(2);ok(!Trips.active?.follow&&Trips.net()?.driver===1,'take helm');
   state.peer=null;quit();ok(!m.active&&!m.shown&&!m.vessel.visible,'clean exit')
 }catch(e){errors.push([String(e.stack||e)])}
 finally{
   quit();sound.enabled=restore.sound;Trips.snapshot=restore.snapshot;Trips.clock=restore.clock;
   place(old.x,old.z,old.yaw,old.pitch,old.y);Object.assign(state,before);cam.copy(camera,false)
 }
 return JSON.stringify({cases,failed:errors,minimum,clearance:Number.isFinite(clearance)?clearance:null,frames,pics})
})()
