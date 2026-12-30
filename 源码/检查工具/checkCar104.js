(()=>{
 // Evaluate inside a disposable offline game closure immediately after
 // boot. No warp, player edits or car mutations. Collect the whole list.
 const api=Car104,T10=Traffic10,near=new Set(),ids=new Set(),failed=[],summary={
   towns:0,ports:0,terminals:0,berths:0,street:0,kerb:0,platforms:0,arrivalOnly:0,legs:0,
   available:0,checked:0,joins:0,maxSeam:0,leastHeading:1,worstStop:0,batches:T10.batches.length
 };
 const check=(value,...record)=>{summary.checked++;if(!value&&failed.length<48)failed.push(record)};
 const h=Math.hypot;
 for(const c of T10.cities){
    const q=c.q;
    summary.towns++;
    check(api.byTown.has(q.key),'未提供上车点',q.key);
    for(const e of q.ways10.ends.filter(e=>!e.r.j)){
       summary.ports++;
       if(e.kind==='through'||e.kind==='return')continue;
       summary.terminals++;
       const bays=T10.stands104.filter(b=>b.e.end===e&&b.kind==='platform');
       check(e.court104&&e.court104.parking.length===4&&bays.length===3,'站场',q.key,e.port);
       for(const b of bays){
          const p=T10.pose(b.loop,b.d,{}),r=e.r,axial=r.orientation?p.x-e.x:p.z-e.z;
          const k=b.loop.band,d=h(axial-e.side*[-12,-8.75,-2.25][k],r.orientation?p.z-e.z:p.x-e.x);
          summary.worstStop=Math.max(d,summary.worstStop);
          check(d<.004&&Math.abs(r.orientation?p.tx:p.tz)<.003,'车位对中',q.key,e.port,k,d);
          summary.berths++
       }
    }
 }
 for(const l of api.loops){
    for(const s of l.cuts||[]){
       if(!s.next){check(false,'断口',l.lane,s.d);continue}
       check(s.next.next===s&&l.band===s.next.loop.band,'接缝对应',l.lane,s.d);
       const p=T10.pose(l,s.d-.002,{}),q=T10.pose(s.next.loop,s.next.inlet+.002,{});
       const d=h(p.x-q.x,p.z-q.z,p.y-q.y),heading=p.tx*q.tx+p.tz*q.tz;
       check(d<.012&&heading>.9998,'接缝',l.lane,s.d,d,heading);
       summary.joins++;summary.maxSeam=Math.max(d,summary.maxSeam);summary.leastHeading=Math.min(heading,summary.leastHeading)
    }
 }
 for(const a of api.stops){
    check(!ids.has(a.id),'站号重复',a.id);ids.add(a.id);
    check(Number.isFinite(a.x+a.y+a.z+a.pitch+a.yaw),'坐标',a.id);
    const list=api.destinations(a);
    if(a.kind==='street')summary.street++;
    if(a.kind==='kerb')summary.kerb++;
    if(a.kind==='platform')summary.platforms++;
    if(a.arrivalOnly){summary.arrivalOnly++;continue}
    check(list.length>0,'空菜单',a.id);
    for(const row of list){
       check(row.stop!==a&&api.byId.has(row.stop.id)&&row.distance>5&&row.distance<=3600,'里程',a.id,row.distance);
       summary.legs++
    }
    const p=api.landing(a,0,null),q=api.landing(a,1,p);
    if(p){summary.available++;near.add(a.q.key)}
    if(a.kind==='platform'){
       check(!!p&&!!q,'终点安全落脚',a.id,p,q);
       if(p&&q)check(h(p.x-q.x,p.z-q.z)>1.19,'双人落脚重合',a.id)
    }
 }
 check(near.size===28,'28 城候车覆盖',near.size);
 check(summary.towns===28&&summary.ports===112&&summary.terminals===44&&summary.joins===372&&
    summary.berths===132&&summary.kerb===176&&summary.platforms===44,'全网覆盖');
 check(T10.batches.length<45,'批次预算');
 const ref=api.byId.get('cab104_river_W_P');
 check(ref&&h(ref.p.x-5742.07,ref.p.z+1590)<.001&&api.destinations(ref)[0].distance<60,'百川西端');
 return {summary,failed}
})()
