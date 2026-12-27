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
   // Test right of way with the streets empty. The moving-vehicle cases
   // below and in itineraries10 exercise the driver, kerbs and boarding.
   const modes=['road','greenway','liner','coastRide','riverRide'];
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
