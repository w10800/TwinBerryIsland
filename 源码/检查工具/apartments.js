(()=>{
 let report=[],cases=0;
 state.started=true;state.time=13;state.peer=null;state.seat=0;
 function walk(x,z,r){cases++;
   let d=hypot(P.x-x,P.z-z),steps=Math.ceil((d/pace.walk+.8)*65);
   P.yaw=bearing(x,z);keys.add('KeyW');
   let left=d;
   for(let i=0;i<steps;i++){
    seek(1/60);state.time+=1/60;Trips.cast(state.time,1/60);
    left=hypot(x-P.x,z-P.z);if(left<.112)break
   }
   stopMotion();keys.clear();
   if(left>.154||abs(r.y-P.y)>.13){
    let xx=P.x+.096*sin(P.yaw),zz=P.z-.096*cos(P.yaw);
    report.push([r.id,+x.toFixed(1),+z.toFixed(1),+P.x.toFixed(2),+P.z.toFixed(2),P.y,solidAtFoot(xx,zz,P.y)?.kind,+(r.door?.position.x||0).toFixed(1)]);
    place(x,z,P.yaw,0,r.y)
   }
 }
 for(let r of Retreat.rooms){
   Retreat.enter(r.id);Trips.cast(state.time,.0833);
   if(r.id===3){walk(r.x+.159,r.z-.847,r);walk(r.x+.827,r.z-2.143,r);walk(r.x+.827,r.z-6.711,r)}
   else {walk(r.x,r.z-4.03,r);walk(r.x,r.z-6.99,r)}
   walk(r.x,r.z-6.986,r);
   walk(r.x,r.z-9.491,r);
   walk(-158.18,r.z-9.491,r);
   discover();if(!state.nearest?.label?.includes?.('楼层'))report.push(['missing lift',r.id,+P.y.toFixed(1),state.nearest?.label]);
   walk(r.x,r.z-9.491,r);walk(r.x,r.z-6.986,r);
   if(r.id===3)walk(r.x+.79,r.z-6.82,r);
   walk(r.x+.79*r.side,r.z-4.192,r);
   // From the bedside to the kitchen and the sink in the shower room.
   walk(r.x+.781*r.side,r.z-7.281,r);
   walk(r.x+2.19*r.side,r.z-7.281,r);walk(r.x+2.19*r.side,r.z-6.255,r)
 }
 for(let k of [0,3]){
  Retreat.common(k);const r={id:k===0?'kitchen':'studio',x:-158.18,z:Ridge.lodge.face(k),y:Ridge.lodge.level(k)};
  walk(r.x+3.966,r.z-9.606,r);walk(r.x+3.966,r.z-4.674,r);walk(r.x,r.z-4.67,r)
 }
 return JSON.stringify({cases,failed:report})
})()
