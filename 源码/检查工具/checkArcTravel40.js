(()=>{
  // Use a grounded scooter through six live road samples per approach.
  // Movers are parked for the static sweep. Fixed traffic installations stay.
  const old={...P},saved={...state},floor=grounded,errors=[],issues={};
  const names=['road','liner','traffic','coastRide','riverRide','greenway','guests','passRoad','ferries','pearlCruise'];
  const parked=names.map(k=>partial9[k]);
  const stats={routes:0,crossings:0,jade:0,steps:0,metres:0,maxRise:0,obstacles:0};
  const issue=(tag,...row)=>{
    issues[tag]=(issues[tag]||0)+1;
    if(errors.length<20)errors.push([tag,...row])
  };
  const run=(key,way,list,motor=true)=>{
    const p=list[0];
    state.travel='';place(p.x,p.z,0,0,p.y);stopMotion();
    state.travel=motor?'scooter':'';
    for(let i=1;i<list.length;i++){
       const p=list[i],a=P.x,b=P.z,h=P.y;
       P.yaw=Math.atan2(p.x-a,b-p.z);
       const ok=traverseGround(p.x,p.z),gap=Math.hypot(P.x-p.x,P.z-p.z);
       if(!ok||!grounded||gap>.012||Math.abs(P.y-p.y)>.198){
          const hit=solidAtFoot(p.x,p.z,p.y+.036,motor?.38:.321,1.96,false);
          issue('traverse',key,way,i,p.x,p.z,gap,hit?.kind||hit);return
       }
       stats.metres+=Math.hypot(P.x-a,P.z-b);stats.steps++;
       stats.maxRise=Math.max(stats.maxRise,Math.abs(h-P.y))
    }
    stats[way]++
  };
  try{
    state.peer=null;state.started=true;state.boat=false;state.seat=0;state.ride=null;
    for(const key of names)partial9[key]=key==='passRoad'&&partial9[key]?
       Object.create(partial9[key],{contact:{value:()=>false}}):null;
    for(const q of Boroughs10.towns){
       const n=q.slow10.nodes.find(a=>!a.h.j&&!a.v.j);
       if(n.centre40.radius){
          const ob=solidAtFoot(q.x,q.z,q.G+.15,.378,1.99,false);
          if(ob?.kind!=='island')issue('centre',q.key,ob?.kind||ob);
          else stats.obstacles++
       }
       for(const arm of n.edges){
          const r=arm.road,h=r.orientation,sign=arm.prev===n?-1:1,u=h?q.x:q.z;
          const side=(h?1:-1)*sign;
          for(const offset of Boulevard10.lanes)
             run(q.key,'routes',Array.from({length:301},(_,i)=>SlowStreets10.at(r,u+sign*(i*.2-30),side*offset)));
          run(q.key,'crossings',Array.from({length:223},(_,i)=>SlowStreets10.at(r,u-22.15*sign,(i-111)*.2)),false)
       }
       if(q.key==='jade')for(const offset of [...Boulevard10.lanes,22.15])for(const sign of [-1,1]){
           const r=n.h,span=r.jadeFlare40.span;
           const path=Array.from({length:395},(_,i)=>SlowStreets10.at(r,r.a+span*i/394,offset*sign));
           run(q.key,'jade',sign>0?path:path.reverse(),offset<21)
       }
    }
  }finally{
    state.travel='';place(old.x,old.z,old.yaw,old.pitch,old.y);
    Object.assign(P,old);Object.assign(state,saved);grounded=floor;names.forEach((k,i)=>partial9[k]=parked[i])
  }
  if(stats.routes!==672||stats.crossings!==112||stats.obstacles!==27||stats.jade!==14)issue('coverage',stats);
  return {summary:stats,failed:errors,issues}
})()
