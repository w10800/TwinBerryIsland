(()=>{
 const M=Greenway10,failed=[],steps=[],saved={t:state.time,p:{...P},clock:Trips.clock,seat:state.seat,peer:state.peer,joined:state.joined,started:state.started,nav:state.nav};
 let cases=0,now=state.time;
 const check=(ok,k,info)=>{cases++;if(!ok&&failed.length<15)failed.push([k,info])};
 try{
   state.started=true;state.peer=null;state.joined=false;Trips.clock=()=>now;
   check(M.stops.length===12,'站台',M.stops.length);
   for(let s of M.stops){
      for(let seat of [0,1]){
        state.seat=seat;
        check(warpTo(s.key,{silent:true}),s.key,'定位');
        discover();let a=state.nearest,b=typeof a?.label==='function'?a.label():a?.label;
        check(!blocked(P.x,P.z,P.y)&&b?.includes(s.title),s.key,[seat,b,P.x,P.z,P.y])
      }
   }
   for(let d=0;d<M.length;d+=.29){
      const p=M.pose(d);
      for(let u of [-.996,.996])for(let v of [-1.97,0,1.97]){
        let x=p.x+u*p.c+v*p.s,z=p.z+u*p.s-v*p.c;
        const r=(walls.get(locKey(x,z))||[]).find(o=>o.top>1.793&&o.bottom<4.222&&hit(o,x,z,.096));
        check(!r,'净空',r&&[x,z,r.x,r.z,r.kind]);
      }
   }
   state.seat=0;
   for(let [origin,end] of [[0,5],[6,11],[5,9],[11,3]]){
      warpTo(M.stops[origin].key,{silent:true});const t=now;
      const s=M.board(origin,end);let phases=new Set();
      // A missed connection may change the chosen vehicle while waiting.
      // Every physical car and the passenger must still move continuously.
      const past=M.cars.map(e=>e.p);
      let last={x:P.x,z:P.z},car=null;
      for(let j=0;j<3050&&Trips.active;j++){
         now+=.055;state.time=now;Trips.tick(.055);phases.add(s.phase);
         if(j%10===0)Trips.lens(state.time,.055);
         for(let i=0;i<M.cars.length;i++){
             const p=M.cars[i].p;
             check(hypot(p.x-past[i].x,p.z-past[i].z)<1.04,'车辆连续运动',[origin,j,i]);
             past[i]=p
         }
         if(s.phase>=1){
            if(car)check(car===s.green,'上车后保持座次',[origin,j]);
            car=s.green
         }
         check(hypot(P.x-last.x,P.z-last.z)<1.04,'乘客连续运动',[origin,j,P.x,P.z,last]);
         last={x:P.x,z:P.z};
      }
      check(!Trips.active&&hypot(P.x-M.stops[end].entry.x,P.z-M.stops[end].entry.z)<2.69,'下车',[origin,end,P.x,P.z,s.phase]);
      check(phases.has(1)&&phases.has(2)&&phases.has(3)&&!blocked(P.x,P.z,P.y),'进出站',[origin,end,...phases]);
      steps.push([origin,end,Math.round(now-t)]);if(Trips.active)Trips.leave(true)
   }
   const o=M.cars.find(c=>c.p.x>535&&c.p.x<826&&!c.q.waiting);
   if(o){
     place(o.p.x+o.p.s*12,o.p.z-o.p.c*12,0,0,1.68);
     let waited=false;
     for(let i=0;i<254;i++){now+=.04;state.time=now;M.tick(now,.04);waited=waited||o.brake;check(!M.contact(P.x,P.z,P.y,.29),'礼让',i)}
     check(waited,'停让',o.p)
   }
 }finally{
   if(Trips.active)Trips.leave(true);Trips.clock=saved.clock;state.time=saved.t;state.peer=saved.peer;state.joined=saved.joined;state.seat=saved.seat;state.started=saved.started;
   const p=saved.p;place(p.x,p.z,p.yaw,p.pitch,p.y);state.nav=saved.nav
 }
 return JSON.stringify({cases,failed,length:M.length,steps})
})()
