(()=>{
 // Read-only evaluation inside the assembled game. No clock resets,
 // teleportation, navigation actions, network calls or saved game writes.
 const J=StreetSignals10,S=StreetShelters104,A=partial9.streetOrder104;
 const failed=[],issues={},stats={checks:0,signals:J.walkArms104.length,posts:0,flushOnly:0,
   green:0,blueprints:0,canopies:S.sites.length,signOnly:S.failed.slice(),seats:0,
   curb:0,passage:0,bridges:0,queries:0,kinds:{},districts:A.districts.length,lines:{}};
 const views=[],fixed=x=>Math.round(x*1000)/1000;
 const check=(ok,id,...where)=>{
   stats.checks++;
   if(!ok){issues[id]=(issues[id]||0)+1;if(issues[id]<=3)failed.push([id,...where])}
 };
 const shot=(id,x,y,z,u,v,w)=>views.push({id,position:[x,y,z].map(fixed),target:[u,v,w].map(fixed)});
 const dry=(x,y,z,r=.337)=>
   !(walls.get(locKey(x,z))||[]).some(a=>a.top>y+.16&&a.bottom<y+1.84&&hit(a,x,z,r));
 for(const t of J.walkArms104){
    const walk=J.walk104(t);
    if(walk){
       stats.green++;
       check(!J.occupiedWalk104(t)&&t.axes104.every(a=>Traffic10.phase(a.g,a.stream.clock)>=11),
          'conflict',t.q.key,t.walk)
    }
    check(t.axes104.length&&t.edges104.length===(t.s.broad?4:2),'source',t.q.key,t.walk);
    if(!t.heads104.length)stats.flushOnly++;
    for(const h of t.heads104){
       stats.posts++;
       check(Math.abs(surfaceAt(h.x,h.z,h.y)-h.y)<.1,'footing',t.q.key,h.x,h.z);
       check(Math.abs((t.r.orientation?h.x:h.z)-t.walk)>t.span/2+.64,'ramp',h.x,h.z);
       if(stats.posts===1||t.s.broad&&stats.posts===12)
          shot(t.q.name+'过街',h.x+4.87*Math.sin(h.yaw),h.y+1.56,h.z+4.87*Math.cos(h.yaw),h.x,h.y+2.02,h.z)
    }
 }
 const known=new Set();
 for(const p of A.points){
    check(!known.has(p.id)&&[p.x,p.y,p.z].every(Number.isFinite)&&!!p.name&&!!A.status(p.id),'point',p.id);
    known.add(p.id);stats.kinds[p.kind]=(stats.kinds[p.kind]||0)+1;
    if(p.kind==='bus')stats.lines[p.code]=(stats.lines[p.code]||0)+1;
    if(p.kind==='crossing')continue;
    for(const mini of [false,true]){
       const px=mini?1.5:2,batch=A.query({x:p.x,z:p.z,r:189,mini,px});
       for(const [i,u] of batch.entries())for(let j=0;j<i;j++)
          check(Math.hypot(u.x-batch[j].x,u.z-batch[j].z)*px>=(mini?15:21)-.001,'icons',u.id,batch[j].id);
       stats.queries++
    }
 }
 for(const a of Liner100.stops){
    const marker=A.byId.get('liner/'+a.index);
    check(marker?.code===a.line.code&&marker.name===a.q.name&&marker.detail.includes(a.to.q.name),'name',a.index);
    for(const seat of [0,1]){
       const p=Liner100.curb(a,seat);
       check(dry(p.x,p.y,p.z,.368),'board',a.index,seat,p.x,p.z);stats.curb++
    }
 }
 for(const s of S.sites){
    const {a,p}=s;stats.seats+=s.chairs.length;stats.blueprints++;
    const q=a.at(s.d,22.15);
    check(dry(q.x,q.y,q.z,.416),'shelter',a.index);
    if(a.index<2){const eye=a.at(45,19.84);shot(a.q.name+'站',eye.x,eye.y+1.58,eye.z,p.x,p.y+1.26,p.z)}
 }
 for(const b of Footbridge10.bridges)for(const [i,u] of b.access104.entries()){
    check(u.exit===(b.auto&&i===1)&&u.level,'bridge',b.id,i);
    check(dry(u.x,u.y,u.z),'bridge entrance',b.id,i);
    if(stats.bridges<6)shot(b.name+' '+u.mode,u.x+u.hand*3.85,u.y+1.61,u.z,u.x-u.hand*1.71,u.y+1.86,u.z);
    stats.bridges++
 }
 for(const b of GalleriaPassage10.sites)for(const [i,p] of b.access104.entries()){
    const c=b.ends[i],a=c.calls[0];
    check(a.label.includes(p.to)&&p.x===a.x&&p.y===a.y&&p.z===a.z&&p.y-b.y>8,'passage',p);
    if(stats.passage<4){
       shot(b.name+' '+p.from,p.x-3.35,p.y+1.64,p.z,p.x+1.33,p.y+2.661,p.z);
       shot(b.name+' B1',b.x,b.y+1.64,b.z,p.x,b.y+2.43,p.z)
    }
    stats.passage++
 }
 check(stats.lines.T1===13&&stats.lines.T2===4&&stats.lines.T3===12&&
       stats.lines.A3===4&&stats.lines.M1===4&&stats.lines.T4===4,'route count',stats.lines);
 check(stats.canopies+stats.signOnly.length===Liner100.stops.length&&stats.canopies>0,'fit',stats.signOnly);
 check(stats.passage===24&&stats.bridges>=20&&stats.signals>=500,'coverage');
 return {stats,failed,issues,views,districts:A.districts}
})()
