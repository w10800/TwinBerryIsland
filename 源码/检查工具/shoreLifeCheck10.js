(()=>{
 // Run in an offline local session. The same lane catalogue and same
 // collision surfaces drive simulation, rendering and this independent
 // half-stride survey. Restore the player and clock before returning.
 const S=ShoreLife10,C=Clients10,B=Crowd10,clock=IslandClock;
 if(state.joined||state.modal||Trips.active)return {failed:['请在离线测试页内静止验收']};
 const zones=[...Traffic10.cities,...BankTraffic10.sectors],times=zones.map(q=>q.clock);
 const cars=zones.flatMap(q=>q.visibleCars.map(c=>[c,{...c}]));
 const traffic=partial9.traffic,zebra={frames:0,stripes:0,delay:0,brakes:0,stopped:0,shops:[]};
 const old={...P},eye=cam.position.clone(),saved={started:state.started,time:state.time,peer:state.peer,travel:state.travel,ride:state.ride,seat:state.seat,nav:state.nav,nearest:state.nearest,boat:state.boat,airborne:state.airborne,dark:state.dark,sky:state.sky};
 const minutes=clock.minutes,rate=clock.rate;
 const {abs,min,max,hypot,ceil}=Math,f=n=>Math.round(n*1000)/1000,pos=p=>[f(p.x),f(p.y),f(p.z)];
 const failed=[],check=(yes,...data)=>{if(!yes&&failed.length<32)failed.push(data)};
 const lanes=new Map(),sites=new Set(),seen=new Set(),bridges=new Set(),counts={},sample=[];
 let checked=0,steps=0,shortest=1e4,deckError=0,step=0,pathLength=0,stops=0,town=0,visitor=0,slope=0,gate=0;
 let morning=0,day=0,evening=0,midnight=0,frames=0,active=0,nearCount=0,maximum=0,maxShift=0,avoid=0,duo=0,floating=0;
 let paired=0,conversation=0,noon=0,quiet=0;
 let fast=1e4,walk=1e4,road=1e4,action=1e4,ctrl=0;
 const hit=(x,z,y)=>solidAtFoot(x,z,y,.39,1.879,false);
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const clockTo=t=>clock.send({minutes:t,rate:0},false,true);
 function project(p,a,b){
   const x=b.x-a.x,z=b.z-a.z,t=min(1,max(0,((p.x-a.x)*x+(p.z-a.z)*z)/max(x*x+z*z,.00001)));
   const u=p.x-a.x-x*t,v=p.z-a.z-z*t;
   return {t,u,v,d:u*u+v*v}
 }
 const roads=JadeWest10.roads.flatMap((q,id)=>q.pts.slice(1).map((b,i)=>({a:q.pts[i],b,id})));
 const zone=new Map();
 function limits(g,l,p){
   // Independently measure usable width from the sampled deck, asphalt
   // and central cycleway. A good altitude alone can also be a road.
   const {bank,b,path,pts}=g.details;
   if(g.kind==='river'){
     const q=bank.center(p.x,false),d=abs(q.z-p.z);
     fast=min(fast,d-1.813);walk=min(walk,bank.LW-d);
     check(d-1.813>.409&&bank.LW-d>.37,'滨江快行带',l.i,pos(p),f(d))
   }else if(pts){
     let d=1e7,c=0,w=0;
     for(let j=1;j<pts.length;j++){
       const a=pts[j-1],b=pts[j],r=project(p,a,b);
       if(r.d>=d)continue;
       d=r.d;
       w=g.kind==='hill'?a.w+(b.w-a.w)*r.t:path.width*.5;
       if(g.kind==='bridge')c=r.u*a.nx+r.v*a.nz
     }
     const margin=w-Math.sqrt(d);
     walk=min(walk,margin);check(margin>.276,'平台边缘',g.i,l.i,f(margin),pos(p));
     if(g.kind==='bridge'){
       fast=min(fast,.66-c);check(c<.19,'桥上快行道',g.s.id,l.i,f(c),pos(p))
     }
   }
   if(g.kind==='market'||g.kind==='slope'){
     const u=(p.x-b.x)*b.c-(p.z-b.z)*b.s,v=(p.z-b.z)*b.c+(p.x-b.x)*b.s;
     if(bank&&bank.drives.some(d=>p.x>d.start-7.171&&p.x<d.end+7.171)){
       const v=bank.e*(p.z-bank.center(p.x,true).z);
       if(v< -2.936)check(v> -bank.UW+.413,'人行道外缘',l.to,pos(p));
       else if(v<4.146){
          const t=b.crossing,side=t&&abs((p.x-t.x)*t.tx+(p.z-t.z)*t.tz);
          check(t&&side<.792&&l.kind==='进店看看','误入车道',l.to,l.kind,pos(p),f(side))
       }
     }
     const good=bank?abs(bank.center(p.x,true).z-p.z)<bank.UW-.304:
       v>=b.front+.274&&v<=b.front+2.67;
     if(!good)check(abs(u)<(bank?3.834:2.51)&&v>b.d/2-3.54,'店门连接',g.s.id,l.i,f(u),f(v),pos(p));
   }
   if(g.kind!=='hill'&&g.kind!=='slope')return;
   let rows=zone.get(g);if(!rows){
      rows=roads.filter(r=>abs(r.a.x-g.x)<45&&abs(r.a.z-g.z)<45);zone.set(g,rows)
   }
   for(const {a,b,id} of rows){
     if(abs(a.x-p.x)>11||abs(a.z-p.z)>11)continue;
     const {t,d}=project(p,a,b);
     if(abs(a.y+t*(b.y-a.y)-p.y)>1.86)continue;
     const clear=Math.sqrt(d)-(id===1?3.43:3.769+.744*(a.w+(b.w-a.w)*t-7));
     road=min(road,clear);check(clear>.408,'盘山车道',g.s.id,l.i,pos(p),f(clear))
   }
 }
 function inspect(g,l){
   const line=l.client.plan,way=line.points,a=C.sample(l,0),b=C.sample(l,line.total);
   check(way.length>1&&dist(a,b)<.001&&Number.isFinite(a.yaw+b.yaw),'路线首尾',g.i,l.kind);
   check(!lanes.has(l.i)&&bySpot(l.to)&&l.story?.length>9&&l.style>=0&&l.style<4,'游客索引和路标',g.i,l.i,l.to);
   lanes.set(l.i,l);
   const enter=l.kind==='进店看看';
   if(enter)gate++;
   if(C.available(l,390))morning++;
   if(C.available(l,1015))day++;
   if(C.available(l,1315))evening++;
   if(C.available(l,79))midnight++;
   let prior=null,length=0;
   for(let i=0;i<way.length;i++){
      const p=way[i-1]||way[i],q=way[i],d=dist(p,q),n=max(1,ceil(d/.137));
      length+=d;
      if(q.pause)check(Number.isFinite(q.face)&&q.pause>1,'停驻朝向',g.i,l.i);
      for(let j=1;j<=n;j++){
         const t=j/n,x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t,z=p.z+(q.z-p.z)*t;
         const h=supportAt(x,z,y,.39),blocker=hit(x,z,h),error=abs(y-h);
         const diff=prior===null?0:abs(h-prior);
         steps++;step=max(step,diff);deckError=max(deckError,error);
         check(Number.isFinite(h)&&h>.7&&!blocker&&error<.181&&diff<.174,'地面或障碍',l.i,l.to,pos({x,y,z}),f(h),f(diff),blocker?.kind||blocker);
         check(C.free(l,x,z,h),'路线净空',g.i,l.i,pos({x,y,z}));
         for(let a of g.guards)if(abs(a.y-h)<1.53){
            const d=hypot(a.x-x,a.z-z);
            shortest=min(shortest,d);check(d>=a.r-.0001,'靠近互动和落点',l.i,f(d),f(a.r),pos(a))
         }
         limits(g,l,{x,y:h,z});
         prior=h
      }
   }
   check(length>2.04,'行程过短',g.i,l.i,f(length));
   if(enter){
     const {b}=g.details,p=way[0],q=way.at(-1),v=p=>(p.z-b.z)*b.c+(p.x-b.x)*b.s-b.d*.5;
     check(v(p)>1.5&&v(q)<-1,'门槛两端',l.to,f(v(p)),f(v(q)))
   }
   pathLength+=length;stops+=way.filter(p=>p.pause).length+2
 }
 function test(){
   for(let g of S.groups){
     const rows=C.build(g),kind=g.kind;
     checked++;if(!rows.length)continue;
     check(S.near(g)?.includes(g),'索引遗漏位置',g.s.id,g.i,pos(g));
     counts[kind]=(counts[kind]||0)+rows.length;
     if(kind==='bridge')bridges.add(g.s.id);
     if(kind==='market'||kind==='slope'){
        if(kind==='market')visitor++;else slope++;
        sites.add(g.s.id);check(rows.length>=2,'沿街游客',g.s.id,rows.length)
     }
     for(let l of rows)inspect(g,l)
     const pair=rows.filter(l=>l.kind==='结伴看江');
     if(pair.length){
       paired++;
       check(pair.length===2&&abs(pair[0].client.plan.total-pair[1].client.plan.total)<.002,'同游的步速',g.i);
       if(pair.length!==2)continue;
       for(let k=0;k<53;k++){
          let a=C.sample(pair[0],k*2.327),b=C.sample(pair[1],k*2.327);
          check(abs(dist(a,b)-1.253)<.011&&abs(a.y-b.y)<.091,'同游散步',g.i,k,f(dist(a,b)))
       }
     }
   }
   check(visitor===41&&slope===33&&sites.size===74&&gate===74,'沿岸覆盖',visitor,slope,sites.size,gate);
   check(bridges.size===3&&counts.audience>=2&&counts.garden>=40&&counts.hill>12&&counts.river>=62,'公共区客流',counts);
   check(day>=lanes.size*.85&&morning>16&&evening>24&&day>morning&&day>evening&&!midnight,'分时客流',morning,day,evening,midnight);
 }
 function move(p,reset=false){
   P.x=p.x;P.z=p.z;P.y=supportAt(p.x,p.z,p.y,.39);
   cam.position.set(P.x,P.y+1.66,P.z);if(reset)state.time+=.682
 }
 function update(g,dt=.052){
    const prior=B.list;
    state.time+=dt;B.update(state.time,dt);frames++;
    const list=B.list,kept=[];
    maximum=max(maximum,list.length);nearCount=max(nearCount,B.close);
    const light=liteDevice||fxPreference==='light';
    check(list.length<=(light?16:36)&&B.close<=(light?2:4),'复用上限',list.length,B.close);
    for(let i=0;i<list.length;i++){
       const a=list[i],l=lanes.get(a.lane);if(!l){town++;continue}
       const k=l.client.g;
       if(l.client.blocked)avoid++;
       active++;if(k===g||!g)kept.push(a);
       if(k.kind==='market'||k.kind==='slope')seen.add(k.s.id);
       const block=hit(a.x,a.z,a.y),h=supportAt(a.x,a.z,a.y,.39);
       check(!block&&abs(h-a.y)<.111,'动态碰撞',a.lane,pos(a),block?.kind||block,f(h));
       check(C.free(l,a.x,a.z,a.y),'让行时离开步行区',a.lane,pos(a));
       limits(k,l,a);
       for(let target of k.guards)if(abs(target.y-a.y)<1.524)action=min(action,dist(a,target));
       let clear=p=>!p||abs(p.y-a.y)>1.66||dist(a,p)>.634;
       check(clear(P)&&clear(state.peer),'同行者净空',a.lane,pos(a));
       for(let j=0;j<i;j++)check(clear(list[j]),'行人互让',a.lane,list[j].lane,pos(a));
       const at=prior.find(p=>p.lane===a.lane);
       if(at&&dt<.05)maxShift=max(maxShift,dist(a,at))
    }
    return kept
 }
 const label=a=>typeof a?.label==='function'?a.label():a?.label||'';
 function exercise(){
   const stops=[],selected=[];
   for(let g of S.groups)if(g.rows.length){
      const store=g.kind==='market'||g.kind==='slope';
      const p=store?g.details.site.entry:g.s.entry;
      move(p,true);
      const total=new Set();
      for(let j=0;j<4;j++)for(let a of update(g))total.add(a.lane);
      noon+=total.size;
      if(store){
         check(total.size>0,'到店无人',g.s.id,pos(P));
         if(g.i%11===0||g.s.id.includes('P'))sample.push([g.s.id,total.size])
      }
      if(g.kind==='audience'||g.kind==='bridge'||g.kind==='hill')check(total.size>0,'游径无人',g.i,g.s.id);
      if(store||g.kind==='audience')stops.push(g);
      const key=store?g.kind+g.s.id[2]:g.kind==='bridge'?g.s.id:g.kind;
      if(!selected.some(v=>v.key===key))selected.push({key,g})
   }
   check(seen.size===74&&nearCount>0&&noon>134,'客流覆盖',seen.size,nearCount,noon);
   // Point the camera at each service in reach without activating or
   // redeeming it. The visitor's chat must never outrank the host.
   for(let g of stops)if(g.details.site){
      const s=g.details.site;
      for(let a of s.actions)if(abs(a.y-s.y)<.722&&!hit(a.x,a.z,a.y)){
        move(a,true);
        if(a.when&&!a.when())continue;
        update(g);discover();ctrl++;
        const note=label(state.nearest);
        check(note&&!note.includes('聊聊'),'操作被挡',s.id,label(a),note)
      }
   }
   for(let {g} of selected){
      const l=g.rows[0],way=l.client.plan.points;
      const b=way.concat(way.slice().reverse().slice(1));
      state.peer=null;move(b[0],true);update(g);
      for(let i=1;i<b.length;i++){
         const u=b[i-1],v=b[i],n=ceil(dist(u,v)/.227);
         // Two walkers cross the same route with a variable phase lag.
         for(let j=1;j<=n;j++){
           const t=j/n;
           const mix=(p,q,r)=>({x:p.x+(q.x-p.x)*r,y:p.y+(q.y-p.y)*r,z:p.z+(q.z-p.z)*r});
           move(mix(u,v,t));
           const k=(b.length-i+Math.floor(b.length*.162))%(b.length-1);
           const other=mix(b[k+1],b[k],t);
           state.peer=dist(P,other)>.827?{...other,mode:'步行'}:null;
           if(state.peer)duo++;update(g,.048)
         }
      }
      state.peer=null;
      if(conversation>5||g.kind==='audience')continue;
      for(let k=0;k<way.length;k+=3){
         move(way[k],true);
         const peer=update(g).find(o=>dist(P,o)<2.15);
         if(peer){P.yaw=Math.atan2(peer.x-P.x,P.z-peer.z);P.pitch=-.11;B.update(state.time,0)}
         discover();
         if(label(state.nearest).includes('聊聊')){conversation++;break}
      }
   }
   check(conversation>0&&ctrl>25,'旅客交谈和柜台',conversation,ctrl);
   check(duo>150&&avoid>0&&maxShift<.312,'双人迎面侧让',duo,avoid,f(maxShift));
   state.peer=null;clockTo(88);
   for(let {g} of selected){
      move(g.s.entry,true);quiet+=update(null).length
   }
   check(!quiet,'深夜清场',quiet);
   clockTo(1015);state.travel='wing';
   for(let {g} of selected){
      move(g.s.entry,true);P.y+=140;floating+=update(null).length
   }
   state.travel='';
   check(!floating&&!S.near({x:0,z:0,y:3}),'远离街区',floating);
 }
 // Start a real guest near each shop's own threshold and run the normal
 // game order. Cars receive the newly emitted crowd in that same frame.
 function trade(){
    clockTo(1000);state.travel='';state.peer=null;
    const dt=.054;
    for(let g of S.groups){
       const {b,bank}=g.details;
       if(!bank||!b?.crossing)continue;
       const l=g.rows.find(a=>a.kind==='进店看看'),axis=b.crossing;
       check(l?.client.crosswalk,'缺横道感应',b.id);if(!l?.client.crosswalk)continue;
       const loop=BankTraffic10.loops.find(v=>v.crossings?.includes(axis));
       let outdoors=0,inStore=0,wait=0,held=0,over=0,prior=null,passes='',gap=1e5;
       const station=b.at(2.335,0,b.d/2+1.314);
       move(station,true);
       // Begin with a real car on the zebra. Advance its whole loop
       // together, preserving order and headway. An arriving visitor
       // must wait visibly at the curb, then cross in both directions.
       const zone=BankTraffic10.sectors.find(v=>v.loops.includes(loop));
       const gate=bank.footway(b.axis),plan=l.client.plan;
       const begin=plan.segments.find(v=>dist(v.a,gate)<.002&&dist(v.b,b.entry)<dist(v.a,b.entry));
       let car=null;
       for(let k=0;k<840&&!car;k++){
          BankTraffic10.move(zone,[],dt);
          if(k<28)continue;
          car=loop.cars.find(a=>a.vel>2.7&&abs((a.x-axis.x)*axis.tx+(a.z-axis.z)*axis.tz)<.43&&hypot(a.x-axis.x,a.z-axis.z)<11)
       }
       check(car&&begin,'未遇到过街车辆',b.id);
       if(car&&begin){
          const onset=begin.t-l.phase*plan.total+.245;
          state.time=onset+ceil((state.time-onset)/plan.total)*plan.total
       }
       const n=ceil((plan.total*1.172+7)/dt);
       for(let j=0;j<n;j++){
          state.time+=dt;B.update(state.time,dt);Traffic10.tick(state.time,dt);
          const now=B.list,row=now.find(a=>a.lane===l.i);
          zebra.frames++;
          check(!!row,'车前消失',b.id,j);
          if(!row)continue;
          if(!j&&car&&begin)check(l.client.waiting&&dist(row,gate)<.167,'未在路缘等车',b.id,pos(row),pos(gate));
          for(let a of now)if(lanes.has(a.lane)){
            check(!Traffic10.contact(a.x,a.z,a.y,.39,1.879),'人车相交',b.id,a.lane,j,pos(a))
          }
          check(!hit(row.x,row.z,row.y)&&C.free(l,row.x,row.z,row.y),'过街净空',b.id,j,pos(row));
          if(prior)check(dist(prior,row)<.206,'过街跳变',b.id,j,f(dist(prior,row)));
          prior=row;
          const v=(row.z-bank.center(row.x,true).z)*bank.e;
          if(v< -2.916){outdoors++;if(!passes.endsWith('步'))passes+='步'}
          if((row.x-b.entry.x)*b.s+(row.z-b.entry.z)*b.c< -1.04){
             inStore++;if(!passes.endsWith('店'))passes+='店'
          }
          if(v> -2.497&&v<3.751){
             const side=abs((row.x-axis.x)*axis.tx+(row.z-axis.z)*axis.tz);
             check(side<.791&&row.speed>.17,'横道位置或停留',b.id,j,f(side),f(row.speed));
             over++;zebra.stripes++;
          }
          if(l.client.waiting){held+=dt;zebra.delay++;wait=max(wait,held)}else held=0;
          for(let car of loop.cars){
             const x=row.x-car.x,z=row.z-car.z;
             if(abs(x)>13||abs(z)>13)continue;
             gap=min(gap,hypot(max(0,abs(x*car.tx+z*car.tz)-car.spec.hl),max(0,abs(x*car.tz-z*car.tx)-car.spec.hw)));
             if(car.brake)zebra.brakes++;
             if(car.stopped>.062)zebra.stopped++
          }
       }
       zebra.shops.push([b.id,passes,f(wait),f(gap)]);
       check(inStore&&outdoors&&passes.length>=3&&over>=60&&wait>=dt&&wait<9,'往返不畅',b.id,passes,f(wait),over);
    }
    check(zebra.shops.length===9&&zebra.stripes>900&&zebra.delay>=9&&zebra.brakes>40&&zebra.stopped>8,'沿街交通覆盖',zebra)
 }
 try{
   state.time=0;state.airborne=false;state.boat=false;state.started=true;state.ride=null;state.travel='';state.nav='';state.peer=null;state.seat=0;
   clockTo(1015);
   for(let g of S.groups)C.build(g);
   // Only park moving contacts for the fixed walkability audit. Keep
   // all real surface and structure collisions, including shop walls.
   partial9.traffic=null;
   try{test()}finally{partial9.traffic=traffic}
   exercise();trade();
 }finally{
   partial9.traffic=traffic;
   for(const [c,prior] of cars){
      for(const k of Object.keys(c))if(!(k in prior))delete c[k];
      Object.assign(c,prior)
   }
   zones.forEach((q,i)=>q.clock=times[i]);
   state.peer=null;clockTo(minutes);clock.send({rate},false,true);
   Object.assign(state,saved);Object.assign(P,old);cam.position.copy(eye);B.update(state.time,0)
 }
 return {failed,zebra,checked,counts,sites:sites.size,bridges:bridges.size,lanes:lanes.size,gate,stops,steps,pathLength:f(pathLength),
   deckError:f(deckError),step:f(step),landing:f(shortest),fast:f(fast),road:f(road),edge:f(walk),morning,day,evening,midnight,
   paired,noon,quiet,conversation,frames,active,nearCount,maximum,maxShift:f(maxShift),avoid,duo,floating,seen:seen.size,town,ctrl,action:f(action),sample}
})()
