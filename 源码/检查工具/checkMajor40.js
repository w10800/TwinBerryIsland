(()=>{
 // Run in the game closure after the roads and traffic survey. This
 // supplements checkNetworkAudit10 (which ends each leg at the kerb).
 const {abs,min,max,hypot,ceil}=Math,B=Boulevard10,S=SlowStreets10,T0=Traffic10;
 const failed=[],issues={},towns=[],fmt=x=>Math.round(x*1e4)/1e4;
 const summary={centres:0,islands:0,signal:0,returns:0,right:0,mainCross:0,mainT:0,walkSpur:0,
   tracks:0,laneSamples:0,bodies:0,gateSamples:0,swept:0,crossings:0,zebraSamples:0,
   jadeSamples:0,lights:0,worstStation:0,minClear:99,minLane:99,minGap:99,checks:0};
 const check=(pass,tag,...row)=>{
   summary.checks++;
   if(pass)return;
   const n=issues[tag]=(issues[tag]||0)+1;
   if(n<4&&failed.length<24)failed.push([tag,...row.map(v=>typeof v==='number'?fmt(v):v)])
 };
 const integrated=typeof solidAtFoot==='function'&&typeof surfaceAt==='function';
 const park=['traffic','road','greenway','liner','coastRide','riverRide','guests','passRoad','ferries','pearlCruise'];
 const held=park.map(k=>partial9[k]);
 const old=integrated?{...P}:null,saved=integrated?{...state}:null;
 function clear(q,p,w,h,tag){
    if(!integrated)return;
    const level=surfaceAt(p.x,p.z,p.y),b=solidAtFoot(p.x,p.z,p.y+.112,w,h,false);
    check(!b&&abs(level-p.y)<.178,tag,q.key,p.x,p.z,level-p.y,b?.kind||b)
 }
 try{
   if(integrated){
     for(let k of park)partial9[k]=k==='passRoad'&&partial9[k]?
       Object.create(partial9[k],{contact:{value:()=>false}}):null;
     state.peer=null;state.seat=0;state.boat=false;state.travel=''
   }
   for(const city of T0.cities){
      const q=city.q,v=T0.boulevards.find(z=>z.q===q);
      const n=q.slow10.nodes.find(o=>!o.h.j&&!o.v.j);
      const info=n?.centre40,arms=n?.edges||[];
      check(info&&v&&arms.length===4&&arms.every(e=>e.motor&&e.broad),'centre missing',q.key);
      if(!info||!v)continue;
      const {x,z,y,radius:R}=info;
      summary.centres++;
      if(R){
         summary.islands++;if(info.fold)summary.returns++;if(info.right)summary.right++;
         if(integrated){
            const b=solidAtFoot(x,z,y+.131,.262,1.72,false);
            check(b?.kind==='island','solid garden',q.key,b?.kind||b);
            for(let i=0;i<16;i++){
               const u=i*Math.PI/8;
               const hit=solidAtFoot(x+(R-.25)*Math.cos(u),z+(R-.25)*Math.sin(u),y+.136,.15,1.72,false);
               check(hit?.kind==='island','kerb',q.key,i,hit?.kind||hit)
            }
         }
      }else{summary.signal++;check(q.key==='sail','unexpected empty centre',q.key)}
      for(const j of q.slow10.nodes){
         if(!j.h.j&&!j.v.j||j.h.j&&j.v.j)continue;
         const list=j.edges.filter(s=>s.motor);
         check(list.length>=2&&list.length<=4&&j.mouth10===(list.length===4?'cross':list.length===3?'junction':'walkway'),
            'wrong motor arms',q.key,j.x,j.z,list.length,j.mouth10);
         if(list.length===4)summary.mainCross++;
         else if(list.length===3)summary.mainT++;
         else summary.walkSpur++;
      }
      let local=0,through=0;
      for(const arm of arms){
         const r=arm.road,h=r.orientation,dir=arm.prev===n?-1:1,u=h?x:z;
         const mark=arm.prev===n?arm.inkA:arm.inkB;
         check(mark&&abs(mark.walk-(u-22.15*dir))<.01&&abs(mark.stop-(u-27.978*dir))<.01,
            'crossing stations',q.key,h,dir);
         for(let i=-112;i<=112;i++){
            const p=S.at(r,mark.walk,i*.1975);
            clear(q,p,.36,1.85,'zebra');summary.zebraSamples++
         }
         summary.crossings++;
         for(const [j,off] of B.lanes.entries()){
            const side=(h?dir:-dir),offset=off*side;
            let last=null,metres=0;
            for(let t=-150;t<=150;t++){
               const d=u+t*.2*dir,p=S.at(r,d,offset),a=h?p.x:p.z;
               const radius=hypot(p.x-x,p.z-z),gap=radius-R;
               check(abs(a-d)<.001&&abs(p.y-y)<.027,'lane elevation',q.key,d,off,p.y);
               check(gap>1.101,'lane clips island',q.key,d,off,gap);
               summary.minLane=min(summary.minLane,gap);
               if(j){
                  // The outside stream enters its tangent sooner than the
                  // inside one. Measure across the curve, not along an
                  // oblique east/west or north/south cut through it.
                  let space=Infinity;
                  const range=R&&abs(t)<119?13:0;
                  for(let k=-range;k<=range;k++){
                     const q0=S.at(r,d+k*.2,B.lanes[j-1]*side);
                     space=min(space,hypot(p.x-q0.x,p.z-q0.z))
                  }
                  // A taper can widen temporarily as the service lane
                  // turns. Require the full 3.25 m at both tangencies.
                  const limit=range?3.25*Math.hypot(1,.6):3.251;
                  check(space>2.57&&space<limit&&(range||abs(space-3.25)<.001),'lane separation',q.key,d,off,space);
                  summary.maxGap=max(summary.maxGap||0,space);summary.minGap=min(summary.minGap,space)
               }
               if(last){
                  const ds=hypot(last.x-p.x,last.z-p.z);
                  check(ds<.297&&ds>.195,'lane discontinuity',q.key,d,offset,ds);
                  metres+=ds
               }
               clear(q,p,1.076,3.09,'lane clearance');last=p;summary.laneSamples++
            }
            check(R?metres>60.001:abs(metres-60)<.01,'no deflection',q.key,h,dir,off,metres);
            summary.tracks++
         }
      }
      const controls=[];
      for(const l of [...city.loops,...v.loops])for(const g of l.gates){
         if(g.x!==x||g.z!==z)continue;
         controls.push(g);
         if(l.highway)through++;else local++;
         const station=T0.pose(l,g.d,{}),error=abs((g.h?x-station.x:z-station.z)*g.s-27.978);
         summary.worstStation=max(summary.worstStation,error);summary.gateSamples++;
         check(error<.012&&g.centre40===info&&g.meter40?.exit>31,'gate',q.key,g.d,error);
         const spec=l.highway?T0.types[3]:T0.types[4],p={spec},L=g.meter40?.exit||86;
         for(let i=-12;i<=ceil((L+4)*5);i++){
            const d=g.d+i*.2;
            T0.pose(l,d,p);summary.bodies++;
            const dx=p.x-x,dz=p.z-z;
            const a=max(0,abs(dx*p.tx+dz*p.tz)-spec.hl),b=max(0,abs(dx*p.tz-dz*p.tx)-spec.hw);
            const dist=hypot(a,b)-R;
            summary.minClear=min(summary.minClear,dist);
            check(dist>.32,'body sweep',q.key,l.seed,l.lane,d,dist);
            if(l.highway&&abs(g.h?dx:dz)<20.5){
               const reference=S.at(l.avenue,g.h?p.x:p.z,(g.h?1:-1)*g.s*B.lanes[l.lane-1]);
               check(hypot(reference.x-p.x,reference.z-p.z)<.011,'road vs car',q.key,l.lane,d)
            }
            if(i%3===0)for(const j of [-spec.hl,spec.hl])for(const s of [-spec.hw,spec.hw]){
               clear(q,{x:p.x+j*p.tx-s*p.tz,y:p.y,z:p.z+j*p.tz+s*p.tx},.061,spec.height-.126,'mirror clearance');
               summary.swept++
            }
         }
      }
      check(local===(info.fold?1:info.right?local:0)&&(!info.right||local>0)&&through===2*v.loops.length,
         'centre services',q.key,local,through);
      for(let i=0;i<160;i++){
          const open=controls.filter(g=>T0.phase(g,i*.25)<9);
          check(open.every(g=>g.h===open[0].h),'conflicting green',q.key,i);summary.lights++
      }
      towns.push({key:q.key,name:q.name,x,z,y:fmt(y),radius:R,local,through});
      if(q.key==='jade'){
         const r=n.h,w=r.jadeFlare40;
         check(w&&w.span>69&&abs(r.a-5539.640159)<.001,'jade approach',r.a,w?.span);
         if(!w)continue;
         for(const side of [-1,1])for(let i=0;i<=350;i++){
            const d=r.a+w.span*i/350,K=S.at(r,d,20.5*side),p=S.at(r,d,22.15*side);
            if(!i)check(abs(abs(K.z-r.cross)-6.001)<.001,'mountain kerb',K.z);
            check(abs(abs(p.z-r.cross)-w.walk(d))<.001,'pedestrian alignment',d,p.z);
            clear(q,p,.39,1.85,'cloud walk');summary.jadeSamples++
         }
         for(const l of v.loops.filter(l=>l.avenue===r))for(let d=0;d<l.length;d+=.196){
            const p=T0.pose(l,d,{});if(p.x>r.a+w.span)continue;
            for(const u of [-2.46,2.46])for(const v of [-1.055,1.055]){
               const X=p.x+p.tx*u-p.tz*v,Z=p.z+p.tz*u+p.tx*v;
               const road=abs(S.at(r,X,20.5).z-r.cross);
               check(X>r.a&&abs(Z-r.cross)<road-.22,'mountain return',d,X,Z,road);summary.jadeSamples++
            }
         }
      }
   }
   check(summary.centres===28&&summary.signal===1&&summary.islands===27&&summary.returns===8&&
     summary.right===8&&summary.mainCross===91&&summary.mainT===44&&summary.walkSpur===143&&
     summary.tracks===672&&summary.crossings===112,'coverage')
 }finally{
   if(integrated){
      Object.assign(P,old);Object.assign(state,saved);
      park.forEach((k,i)=>partial9[k]=held[i])
   }
 }
 for(const k of ['minLane','minClear','minGap','maxGap','worstStation'])summary[k]=fmt(summary[k]);
 return {summary,integrated,failed,issues,towns}
})()
