(()=>{
 // For districts.cjs. The general network check sweeps every directed
 // walk with the collision controller. This audit independently verifies
 // the surveyed verge, graph topology, direction, fares and transfers.
 const M=IslandLines10,graph=M.survey(),B=partial9.meadowLinks,A=partial9.meadowParks;
 const {max,min,hypot,abs}=Math,failed=[],seen=new Set();
 const summary={entries:0,routes:0,paths:0,curbs:0,labels:0,transfers:0,directWalks:0,bankSamples:0,
   crossings:0,walkEdges:0,approaches:0,connections:0,longApproach:0,error:0,checks:0};
 const place=id=>graph.stops.get(id),f=n=>Number.isFinite(n)?+n.toFixed(4):String(n);
 const gap=(p,q)=>hypot(p.x-q.x,p.y-q.y,p.z-q.z);
 const check=(ok,key,...rest)=>{
    summary.checks++;if(!ok&&!seen.has(key)&&failed.length<20){seen.add(key);failed.push([key,...rest])}
    return ok
 };
 if(!check(A?.places?.length===25&&B?.groups?.size===14,'草甸接驳登记',A?.places?.length,B?.groups?.size))
    return {summary,failed};
 const sites=new Map(A.places.map(p=>[p.id,p])),listed=new Set(),town=new Set();
 function walk(a,b){return a.edges.find(e=>!e.line&&e.to===b)}
 const connected=new Set(['wardwork']);
 for(const id of connected)for(const e of place(id)?.edges||[])connected.add(e.to.id);
 const testPlan=(from,to,local=false)=>{
    const plan=M.find(to.id,from);
    if(!check(plan&&!plan.direct&&plan.legs.length&&!plan.legs.some(e=>e.heading),'路网断开 '+from.id+' '+to.id))return;
    if(local)check(plan.services.length===0,'同路直达 '+from.id+' '+to.id,plan.services.length);
    if(plan.services.length)summary.transfers++;
    check(plan.fare===plan.services.reduce((s,o)=>s+o.line.fare,0),'票价 '+from.id+' '+to.id);
    summary.connections++;
    return plan
 };
 // Calibrate the scheduled curb-to-curb service independently of the
 // automatic approach. Door dwell is the first knot's time, not a walk.
 Object.assign(summary,{timetables:0,curbWalks:0,driveSamples:0,seatPaths:0});
 function service(t,a,b,e){
    const id=t.line.code+' '+a.id;
    if(!check(e&&e.from===a&&e.to===b&&e.town===t&&e.arrival===t.to&&typeof e.board==='function'&&e.line.fare===0&&
       abs(e.metres-t.length)<.004,'原班次 '+id))return;
    const {stop}=Boulevard10.section,lane=Boulevard10.lanes[5];
    const data=t.data,start=t.at(stop,lane),end=t.to.at(stop,lane);
    const trace=M.points(e);
    check(abs(data[0]-Liner100.dwell)<.004&&abs(data[data.length-9]-t.time)<.004&&
       abs(data[data.length-8]-t.length)<.004&&t.time>Liner100.dwell,'时刻表与里程 '+id);
    check(trace.length===data.length/9&&trace.every(([x,z],j)=>hypot(x-data[j*9+2],z-data[j*9+4])<.004)&&
       hypot(trace[0][0]-start.x,trace[0][1]-start.z)<.004&&
       hypot(trace.at(-1)[0]-end.x,trace.at(-1)[1]-end.z)<.004,'车道与回转 '+id);
    let d=-1;
    for(let i=0;i<=32;i++){
       const time=Liner100.dwell+(t.time-Liner100.dwell)*i/32,p=Liner100.alignment(t,time,{});
       check(p.a===t&&Number.isFinite(p.x+p.y+p.z+p.d+p.speed)&&p.d>d&&p.speed>=0,
         '实车进度 '+id,i,f(d),f(p.d),f(p.speed));
       if(!i||i===32)check(gap(p,i?end:start)<.004&&abs(p.d-(i?t.length:0))<.004&&p.speed<.004,
         '首末站 '+id,i,f(p.d),f(p.speed));
       d=p.d;summary.driveSamples++
    }
    for(const seat of [0,1]){
       const route=Liner100.access(t,{...a,yaw:0},seat),curb=Liner100.curb(t,seat);
       const pts=route.path.map(p=>({x:p.x,z:p.z,y:t.q.G})).concat(route.dest);
       const length=pts.slice(1).reduce((total,p,j)=>total+gap(p,pts[j]),0);
       check(gap(pts[0],a)<.004&&gap(pts.at(-1),curb)<.004&&length>0&&
         abs(length-route.length)<.004&&abs(route.duration-length/4.32)<.004,'自动步行 '+id,seat,f(length));
       summary.seatPaths++;
       if(seat===0){
          const master=e.boarding;
          check(master&&master.points.length===pts.length&&master.points.every((p,j)=>gap(p,pts[j])<.004)&&
             abs(master.metres-length)<.004&&abs(master.seconds-route.duration)<.004,'导览到站台 '+id);
          check(master&&abs(e.seconds-master.seconds-t.time)<.004&&abs(e.seconds-t.time-length/4.32)<.004,
            '班次与接驳分时 '+id,f(t.time),f(route.duration),f(e.seconds));
          summary.curbWalks++
       }
    }
    summary.timetables++
 }
 for(let [line,row]of B.groups){
    const road=line.road;
    check(Liner100.lines.includes(line)&&Arteries10.routes.includes(road),'道路来源 '+line.code);
    summary.routes++;
    for(const t of [line.a,line.b]){
       const a=place(t.q.id),b=place(t.to.q.id);
       if(!check(a&&b,'两端站点 '+line.code))continue;
       const e=a.edges.find(v=>v.to===b&&v.line?.code===line.code&&v.line.kind==='townLiner');
       service(t,a,b,e);
       summary.curbs++;
       town.add(a.id)
    }
    for(const s of row){
       const {gate:g,park:b,d,side}=s,P=sites.get(b.id);
       if(!check(P&&place(b.id)===b&&place(g.id)===g&&g.side,'地标 '+b.id))continue;
       check(!listed.has(b.id)&&connected.has(b.id)&&connected.has(g.id),'重复或孤点 '+b.id);
       listed.add(b.id);summary.entries++;
       const a=road.at(d,side*Arteries10.walk),err=gap(a,P.lot.landing);
       check(road===Arteries10.routes[Number(P.lot.road.slice(1))-1]&&P.lot.road===line.code,'线路编号 '+b.id);
       check(abs(side)===1&&d>0&&d<road.length&&err<.007&&gap(g,a)<.007,'实测步道口 '+b.id,f(d),side,f(err));
       check(gap(P.entry,b)<.018&&gap(P.path[0],b)<.018&&gap(P.path.at(-1),g)<.018,'园路两端 '+b.id);
       summary.error=max(summary.error,err);
       const entry=walk(b,g),exit=walk(g,b);
       check(entry&&exit&&entry.points.length>=P.path.length-1&&abs(entry.metres-exit.metres)<.001,
             '园路朝向 '+b.id,entry?.points.length,P.path.length);
       for(const p of P.path){
          if(!entry?.points.some(q=>gap(p,q)<.188))check(false,'偏离园路 '+b.id,f(p.x),f(p.z));
          summary.paths++
       }
       const available=[line.a,line.b].map(t=>testPlan(place(t.q.id),b));
       check(available.some(o=>o&&!o.services.length),'两端都需换乘 '+b.id);
       const shortest=min(...available.filter(Boolean).map(plan=>plan.walk));
       check(shortest<min(d+line.a.edge,road.length-d+line.b.edge)+P.span+170,'无效绕路 '+b.id,f(shortest));
       summary.longApproach=max(summary.longApproach,shortest);
       for(const t of [line.a,line.b])testPlan(b,place(t.q.id));
       for(const a of row)if(a!==s){
          const local=testPlan(b,a.park,true);
          if(local)check(local.metres<abs(a.d-d)*1.15+P.span+sites.get(a.park.id).span+58,
             '相邻园区绕城 '+b.id+' '+a.park.id,f(local.metres));
          summary.directWalks++
       }
       testPlan(place('wardwork'),b)
    }
 }
 for(let t of B.crossings){
    const a=t.road.at(t.d,-Arteries10.walk),b=t.road.at(t.d,Arteries10.walk);
    const row=t.road.row.find(p=>p.next&&p.d<=t.d&&t.d<=p.next.d);
    check(row&&walk(t.u.gate,t.v.gate)&&walk(t.v.gate,t.u.gate),'横过点 '+t.u.park.id+' '+t.v.park.id,row?.mask);
    for(let i=0;i<=16;i++){
       const u=i/16,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
       const h=Arteries10.surface(x,z,Infinity);
       check(abs(h-a.y)<.036,'横向铺面 '+t.u.park.id,f(x),f(z),f(h),f(a.y));
       summary.bankSamples++
    }
    summary.crossings++
 }
 for(let t of B.approaches){
    const curb=t.terminal,p=t.pts,s=t.side*(curb.side?1:-1);
    const end=curb.at(curb.edge,Arteries10.walk*s);
    check(gap(p[0],place(curb.q.id))<.011&&gap(p.at(-1),end)<.192,'城市接头 '+t.name,f(gap(p.at(-1),end)));
    if(s>0)check(p.some(o=>gap(o,Liner100.curb(curb,0))<.031),'候车位置 '+t.name);
    summary.approaches++
 }
 for(let e of graph.walks)if([e.from,e.to].some(p=>p.id.startsWith('greenTurn'))){
    summary.walkEdges++;
    check(walk(e.to,e.from)&&e.metres>.16&&e.label&&M.points(e).length>=2,'双向路标 '+e.from.id+' '+e.to.id);
    summary.labels++
 }
 const deck=partial9.meadowMarkings||meadowVerge10.saved?.markings;
 if(check(deck?.sites?.length===10,'实际标线登记',deck?.sites?.length)){
    summary.signs=0;summary.stripes=0;summary.paintSamples=0;summary.yield=0;
    summary.minOffset=1e4;summary.maxOffset=-1e4;summary.margins=0;
    const previous=new Map();
    for(const s of deck.sites){
       const {link,g}=s,{road,d,l,u,v}=link,k=u.park.id+'→'+v.park.id;
       check(B.crossings.includes(link)&&walk(u.gate,v.gate)&&walk(v.gate,u.gate),'路图共用 '+k);
       check(!previous.has(road)||d-previous.get(road)>31.9,'标线重叠 '+k,d,previous.get(road));
       previous.set(road,d);
       check(s.stripes.length===51&&s.yield.length===40,'横纹与让行 '+k,s.stripes.length,s.yield.length);
       summary.stripes+=s.stripes.length;summary.yield+=s.yield.length;
       const entry=walk(u.gate,v.gate);
       if(entry)for(let side of [-1,1]){
          const gate=road.at(d,side*Arteries10.walk);
          check(entry.points.some(p=>gap(p,gate)<.214),'过街引导偏离 '+k,side)
       }
       const o=g.children.find(n=>n.material===deck.paint);
       if(!check(o?.geometry?.attributes.position,'实物地面 '+k))continue;
       const {index:I,attributes:{position:P}}=o.geometry;
       const sample=(x,y,z)=>{
          const h=Arteries10.surface(x,z,Infinity),v=y-h;
          summary.paintSamples++;
          summary.minOffset=min(summary.minOffset,v);summary.maxOffset=max(summary.maxOffset,v);
          check(h!=null&&v>.004&&v<.032,'标线贴地 '+k,f(x),f(z),f(v))
       };
       for(let i=0;i<P.count;i++)sample(P.getX(i),P.getY(i),P.getZ(i));
       for(let j=0;j<I.count;j+=3){
          const a=I.getX(j),b=I.getX(j+1),c=I.getX(j+2);
          sample((P.getX(a)+P.getX(b)+P.getX(c))/3,(P.getY(a)+P.getY(b)+P.getY(c))/3,(P.getZ(a)+P.getZ(b)+P.getZ(c))/3)
       }
       for(let p of s.posts){
          const h=Arteries10.surface(p.x,p.z,Infinity),list=walls.get(locKey(p.x,p.z))||[];
          check(h!==null&&abs(p.y-h)<.011,'提示落地 '+k,f(p.x),f(p.z),f(h));
          for(let kind of ['sign','post'])check(list.some(b=>b.kind===kind&&hypot(p.x-b.x,p.z-b.z)<.063),'提示实体 '+k,kind);
          const y=road.at(p.u,-p.e*Arteries10.walk),car=road.at(p.u,-p.e*18.875);
          check(gap(y,p)>1.22&&gap(car,p)>4.49,'行人与车辆空间 '+k,gap(y,p),gap(car,p));summary.signs++
       }
       for(let w of [0,...[-1,1].flatMap(k=>[2.625,5.875,9.125,12.375,15.625,18.875,Arteries10.walk].map(d=>k*d))])for(let e of [-3,-1,0,1,3]){
          const p=road.at(d+e,w),h=Arteries10.surface(p.x,p.z,Infinity);
          check(h!=null&&abs(h-p.y)<.073,'横越断面 '+k,f(p.x),f(p.z),f(p.y),f(h));
          summary.margins++
       }
    }
    summary.minOffset=f(summary.minOffset);summary.maxOffset=f(summary.maxOffset);
    check(summary.stripes===510&&summary.yield===400&&summary.signs>0&&summary.paintSamples>4800,'标线覆盖',summary.signs,summary.paintSamples)
 }

 for(let from of ['valeWing','valeDrift','valeNest','sailWalk10']){
    const a=place(from),b=place('meadowG23');
    if(check(a&&b,'原景观网 '+from))testPlan(a,b)
 }
 check(summary.walkEdges===158&&summary.entries===25&&summary.curbs===28&&summary.directWalks===38&&summary.crossings===10,
    '验收覆盖',summary.walkEdges,summary.entries,summary.directWalks);
 check(summary.timetables===28&&summary.curbWalks===28&&summary.seatPaths===56&&summary.driveSamples===924,
    '班次和站台覆盖',summary.timetables,summary.curbWalks,summary.seatPaths,summary.driveSamples);
 summary.error=f(summary.error);summary.longApproach=f(summary.longApproach);
 return {summary,failed}
})()
