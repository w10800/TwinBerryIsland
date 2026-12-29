(()=>{
 // An expression for districts.cjs. This compares against real instantiated
 // routes, without spawning cars, changing the clock or moving the player.
 const failed=[],towns=[],kinds={},api=SlowStreets10,sim=Traffic10;
 const {abs,min,max}=Math;
 let checks=0,arms=0,zebras=0,trafficLegs=0,samples=0,labels=0,crossings=0;
 let parking=0,drop=0,bridges=0,walks=0,beds=0,courts=0,core=0;
 function check(ok,...args){checks++;if(!ok&&failed.length<20)failed.push(args)}
 for(const city of sim.cities){
   const {q,loops}=city,p=q.slow10;
   check(p&&p===api.prepare(q),'cached plan',q.key);if(!p)continue;
   check([...city.busy].sort().join()===p.routes.ports.slice().sort().join(),'bus approaches',q.key);
   check(!!city.core===p.routes.service&&p.routes.routes===loops.length,'service count',q.key);
   if(p.routes.service)core++;
   const expected=loops.reduce((n,l)=>n+l.legs.length,0);
   check(p.routes.lanes.length===expected,'leg count',q.key,expected);
   for(const l of loops){
     for(const leg of l.legs){
       const low=min(leg.a,leg.b),high=max(leg.a,leg.b);trafficLegs++;
       check(p.routes.lanes.some(k=>k.seed===l.seed&&k.road===leg.road&&k.dir===leg.s&&
          k.core===(city.core===l)&&abs(low-k.a)<.0001&&abs(high-k.b)<.0001),'route',q.key,l.seed,low,high)
     }
     const v={spec:sim.types[4]};
     for(let d=0;d<l.length;d+=.84){
       sim.pose(l,d,v);samples++;
       let onRoad=false;
       for(const leg of l.legs){
         const r=leg.road,t=r.orientation?v.x:v.z;
         if(t<r.a||t>r.b)continue;
         const offset=abs((r.orientation?v.z:v.x)-r.cross-(r.bend?.(t)||0));
         if(offset>r.width/2)continue;
         const s=api.section(q,r,t);
         if(s?s.motor&&offset<=s.driveWidth/2+.16:p.junctions.get(r).some(k=>abs(t-k.d)<=k.half+.008&&k.node.motor)){
           onRoad=true;break
         }
       }
       check(onRoad,'walk conflict',q.key,l.seed,d)
     }
   }
   const access=new Set(),queue=[];
   for(const n of p.nodes)if(n.edges.some(s=>s.kind==='main'||s.traffic)){access.add(n);queue.push(n)}
   for(const n of queue)for(const s of n.edges)if(s.motor){
     const opposite=s.prev===n?s.next:s.prev;
     if(opposite&&!access.has(opposite)){access.add(opposite);queue.push(opposite)}
   }
   for(const e of q.ways10?.ends||[]){
     const s=api.section(q,e.r,e.r[e.prop]-.008*e.side);
     if(!['parking','drop','cut','overpass','through'].includes(e.kind))continue;
     if(e.kind==='parking')parking++;
     if(e.kind==='drop')drop++;
     if(e.kind==='overpass')bridges++;
     check(s?.motor&&access.has(s.prev||s.next),'terminal disconnected',q.key,e.kind,e.port)
   }
   const incoming=q.ways10.ends.filter(e=>!e.r.j&&Arteries10.portMap[q.key]?.[e.port]!=null);
   for(const e of incoming){
      const r=e.r,d=r[e.prop],h=api.half(q,r,d);
      check(abs(2*h-48)<.003&&abs(api.pavement(q,r,d)-22.15)<.002,'twelve lanes',q.key,e.port,h);
      const onAxis=api.section(q,r,d-e.side*.51);
      check(onAxis?.broad&&p.byRoad.get(r).every(s=>s.motor&&s.broad&&s.strips===12&&s.driveWidth===41),'constant section',q.key,e.port)
   }
   let pedestrian=0;
   for(const s of p.segments){
     kinds[s.kind]=(kinds[s.kind]||0)+1;
     arms+=Number(!!s.prev)+Number(!!s.next);
     zebras+=s.zebras.length;
     check(s.b>s.a&&api.section(q,s.road,(s.a+s.b)/2)===s,'missing segment',q.key,s.a,s.b);
     check(s.mall10?!s.motor&&!s.bus&&!s.traffic&&s.kind==='promenade':s.shift10?s.motor&&s.kind==='main'&&s.driveWidth===Dogleg10.width(s):s.road.j||s.kind==='main'&&s.broad&&s.driveWidth===41,'arterial width',q.key);
     if(s.kind==='street')check(s.driveWidth>=6&&s.driveWidth<=8,'local width',s.driveWidth);
     if(s.motor)check(!s.beds.length,'planter in drive lane',q.key);
     else{
       check(!s.service.length&&!s.traffic&&!s.zebras.length&&!s.driveWidth,'pedestrian route',q.key);
       walks++;pedestrian++
     }
     for(const b of s.beds){
       beds++;
       check(abs(b.offset)+b.width/2<=s.road.width/2-3.04,'crowd lane',q.key,b.d);
       check(!s.frontage.some(o=>abs((s.road.orientation?o.x:o.z)-b.d)<b.radius+4.46),'entrance',q.key,b.d)
     }
   }
   for(const s of p.courtyards){
     check(!s.motor&&s.roomA>=s.a+6&&s.roomB<=s.b-6&&s.roomB-s.roomA>=18,'court',q.key);courts++
   }
   crossings+=p.nodes.length;
   let lines=0;
   api.map(q,(pts,w,color)=>{
     check(pts.length>1&&pts.every(([x,z])=>Number.isFinite(x+z))&&w>0&&w<=41&&/^#[0-9a-f]{6}$/i.test(color),'map',q.key);
     lines++;labels++
   });
   check(lines===p.segments.length&&pedestrian>0,'street coverage',q.key);
   towns.push({key:q.key,segments:p.segments.length,pedestrian,courtyards:p.courtyards.length,service:p.routes.service})
 }
 check(!Boroughs10.reef.slow10,'marine');
 check(towns.length===28&&core===15&&trafficLegs>=600&&samples>70000,'districts',towns.length,core,trafficLegs,samples);
 check(zebras>0&&zebras<arms*.35&&walks>450&&courts>250,'hierarchy',zebras,arms,walks,courts);
 for(const name of ['main','street','access','promenade','grove','court'])check(kinds[name]>0,'kind',name);
 return {summary:{checks,towns:towns.length,core,trafficLegs,samples,crossings,arms,zebras,parking,drop,bridges,walks,beds,courts,labels},kinds,towns,failed}
})()
