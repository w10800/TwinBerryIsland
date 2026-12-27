(async()=>{
 // Use an isolated browser profile. No account or balance from a real
 // game is touched. Only the final, explicit ticket choice changes cash.
 const m=IslandLines10,guide=Connections10,network=m.survey(),failed=[];
 const initial={...P},old={peer:state.peer,joined:state.joined,seat:state.seat,nav:state.nav,time:state.time};
 const assert=(test,...args)=>{if(!test&&failed.length<18)failed.push(args)};
 const report={edges:0,walks:0,steps:0,journeys:0,stations:0,landmarks:0,paid:0,cancelled:0};
 const saved={};
 try{
   state.seat=0;state.peer=null;state.joined=false;
   const stations=[...network.stops.values()];
   for(const station of stations){
     assert(station.edges.length>0,'无连接',station.id);report.stations++;
     for(const edge of station.edges){
        const path=m.points(edge);
        assert([edge.metres,edge.seconds].every(n=>Number.isFinite(n)&&n>0),'长度',station.id,edge.to.id);
        assert(path.length>1&&path.every(([x,z])=>Number.isFinite(x+z)),'线路图',station.id,edge.to.id);
        if(edge.line)assert(typeof edge.board==='function','乘车入口',station.id);
        report.edges++
     }
   }
   // A disconnected platform cannot silently fall back to a straight
   // direction marker. Check reachability in both directions for each one.
   const origin=m.station('start');
   for(const s of stations.filter(s=>s.id!=='start'&&!s.side)){
      for(let [a,b] of [[origin,s],[s,origin]]){
        const plan=m.find(b.id,a);
        assert(plan&&!plan.direct&&plan.legs.length>0,'线路断开',a.id,b.id);
        report.journeys++
      }
   }
   for(const id of atlasOrder){
      const route=m.find(id,origin);
      assert(route&&Number.isFinite(route.metres+route.fare)&&route.legs.every(e=>m.points(e).length>=2),'目的地',id);
      report.landmarks++
   }
   // Every river terminal is part of the same pedestrian graph as the
   // 33 shop doors and the aquarium. Choosing a boat must remain optional.
   {
      const ship=partial9.pearlCruise,parks=partial9.pearlParks,banks=partial9.pearlBanks;
      const has=ship&&parks&&banks;
      assert(!!has,'缺少澜江站点、滨河道路或江心岛');
      if(has){
         const ids=['wardaero','wardwork','pearlAquarium10',...parks.places.map(p=>p.id),
            ...banks.lots.map(p=>p.id),...ship.stops.map(p=>p.id)];
         const graph=network.stops;
         const connected=new Set(['wardaero']);
         for(const id of connected){
            for(const e of graph.get(id)?.edges||[]){
               if(!e.line&&/^(?:pearl|pb[A-EP]|ward(?:aero|work))/.test(e.to.id))connected.add(e.to.id)
            }
         }
         for(const id of ids){
            const p=graph.get(id);
            assert(p&&p.edges.length&&connected.has(id),'澜江步行断点',id);
            if(!p)continue;
            if(/^pb[A-EP]/.test(id)){
               const lot=banks.lots.find(l=>l.id===id);
               assert(lot&&m.gap(p,lot.entry)<.045&&abs(p.y-lot.y)<.123,'临江商铺入口错位',id)
            }
         }
         let count=0;
         for(const a of ship.stops)for(const b of ship.stops){
            if(a===b)continue;
            const e=graph.get(a.id)?.edges.find(v=>v.to.id===b.id&&v.line?.kind==='pearlCruise10');
            const r=ship.route(a.n,b.n);
            assert(e&&e.line.fare===0&&typeof e.board==='function'&&abs(e.metres-r.length)<.061&&
               abs(e.seconds-r.duration)<.078&&m.points(e).length>27,'游船登记',a.id,b.id);
            if(e)count++
         }
         const traces=network.traces.filter(e=>e.line?.kind==='pearlCruise10');
         assert(count===6&&traces.length===3&&banks.lots.length===33&&parks.bridges.length===3,'澜江服务范围',count,traces.length);
         report.river={walkable:connected.size,calls:ids.length,crossings:parks.bridges.length,
            doors:banks.lots.length,sailings:count,traces:traces.length}
      }
   }

   // Test right of way with the streets empty. The moving-vehicle cases
   // below and in itineraries10 exercise the driver, kerbs and boarding.
   const modes=['road','greenway','liner','coastRide','riverRide','traffic'];
   try{
     for(const k of modes){saved[k]=partial9[k];partial9[k]=null}
     for(const path of network.walks){
        const {from,to,points}=path;
        place(from.x,from.z,0,0,from.y);stopMotion();
        let clear=true;
        for(let i=1;i<points.length&&clear;i++){
           const a=points[i-1],b=points[i],n=Math.ceil(m.gap(a,b)/.166);
           P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
           for(let j=1;j<=n;j++){
              const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
              clear=traverseGround(x,z)&&hypot(P.x-x,P.z-z)<.062;report.steps++;
              if(!clear){assert(false,'步行中断',from.id,to.id,x,z,P.y);break}
           }
        }
        if(clear)assert(abs(P.y-to.y)<.45,'换乘高度',from.id,to.id,P.y,to.y);
        report.walks++
     }
   }finally{Object.assign(partial9,saved)}
   // A previous test may have just completed a paid mountain job.
   // Drain that ordinary account queue before comparing these receipts.
   const before=await Citizen.refresh();
   assert(before.ok,'读取钱包');
   const money=()=>Citizen.profile.cash,initialCash=money();
   const spec=Citizen.catalog.services.ferry;
   const tickets=()=>Citizen.profile.ledger.filter(r=>r.label===spec.name&&r.delta===-spec.price).length;
   const initialTickets=tickets();
   const here=id=>{guide.cancel();if(state.modal)closeSheet();warpTo(id,{silent:true})};
   here('harborHub');guide.open('harborCay');
   assert($('tripPlan10').textContent.includes('15 岛币')&&money()===initialCash,'预览票价');
   $('routeStart10').click();discover();interact();
   assert($('choice0')?.textContent.includes('燕尾洲')&&money()===initialCash,'到站预览');
   closeSheet();guide.cancel();assert(money()===initialCash&&tickets()===initialTickets,'取消免费');report.cancelled++;
   guide.start('harborCay');discover();interact();
   const buy=$('choice0');assert(buy&&buy.textContent.includes('15 岛币'),'购票按钮');
   buy?.click();
   for(let j=0;j<50&&!Trips.active;j++)await new Promise(r=>setTimeout(r,20));
   assert(Trips.active?.kind==='harborFerry','付费上船');
   report.paid=initialCash-money();assert(report.paid===15,'单次计费',report.paid);
   for(let i=0;Trips.active&&i<1300;i++){state.time+=.07;Trips.tick(.07)}
   assert(!Trips.active&&!guide.active&&m.gap(P,m.station('harborCay'))<4.142,'到达燕尾洲');
   assert(initialCash-money()===15&&tickets()===initialTickets+1,'船票重复');
   report.balance=[initialCash,money()];report.ticket=Citizen.profile.ledger[0]?.label;
 }finally{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();guide.cancel();clearKeys();Object.assign(state,old);
   place(initial.x,initial.z,initial.yaw,initial.pitch,initial.y)
 }
 return JSON.stringify({failed,...report})
})()
