(()=>{
 // Follow every lane centre and both sidewalks. Sample the actual running
 // surfaces and the swept body width independently of the display camera.
 // Only moving vehicles and visitors are parked for these clearance traces.
 const A=Arteries10,B=Boulevard10,S=SlowStreets10,C=CoastLink100;
 const {abs,max,min,hypot,ceil}=Math;
 const out={failed:[],towns:0,roads:0,lanes:0,walks:0,arteries:0,feeders:0,links:0,linkLanes:0,linkWalks:0,
    samples:0,metres:0,joins:0,trees:B.trees.length,lights:B.lamps.length,signals:StreetSignals10.supports.length,
    traffic:Traffic10.boulevards.reduce((n,c)=>n+c.cars.length,0),checks:0,peak:0,issues:{}};
 const previous={...P},saved={travel:state.travel,peer:state.peer,seat:state.seat,boat:state.boat};
 const modes=['traffic','road','greenway','liner','coastRide','riverRide','guests','passRoad'];
 const active=modes.map(k=>partial9[k]),f=v=>+v.toFixed(4);
 const check=(ok,tag,...row)=>{
    out.checks++;if(ok)return true;
    const next=out.issues[tag]=(out.issues[tag]||0)+1;
    if(next<=4&&out.failed.length<40)out.failed.push([tag,...row.map(v=>typeof v==='number'?f(v):v)]);
    return false
 };
 const sit=(road,id)=>check(road.width===48&&road.lanes===12&&road.laneWidth===3.25&&road.median===2,
    '断面',id,road.width,road.lanes);
 const lanes=Array.from({length:6},(_,i)=>1+3.25*(i+.5));
 const trace=(id,origin,length,points,city)=>{
    const steps=ceil(length/.389);
    for(const side of [-1,1])for(const k of [...lanes,22.15]){
       const walk=k===22.15,off=k*side;
       const start=points(origin,off);
       let ok=true;
       state.travel='';place(start.x,start.z,0,0,start.y);
       state.travel=walk?'':'scooter';
       for(let j=0;j<=steps;j++){
          const t=origin+length*j/steps,p=points(t,off);
          const foot=surfaceAt(p.x,p.z,p.y),soil=groundY(p.x,p.z);
          const hit=solidAtFoot(p.x,p.z,p.y+.097,walk?.351:1.076,walk?1.862:3.09,false);
          out.samples++;out.peak=max(out.peak,abs(foot-p.y));
          if(hit||!Number.isFinite(foot+p.y)||abs(foot-p.y)>.177||soil>p.y+.039){
             check(false,hit?'净空':'路床',id,off,t,p.x,p.z,p.y,foot,soil,hit?.kind||hit,hit?.x,hit?.z);
             ok=false;break
          }
          if(!j)continue;
          P.yaw=Math.atan2(p.x-P.x,P.z-p.z);
          if(!traverseGround(p.x,p.z)||!grounded||hypot(P.x-p.x,P.z-p.z)>.005||abs(P.y-p.y)>.245){
             const o=solidAtFoot(p.x,p.z,foot,.378,1.99,false);
             check(false,'步行与骑行',id,off,t,p.x,p.z,p.y,P.y,foot,o?.kind||o);
             ok=false;break
          }
       }
       if(ok)out[city?walk?'walks':'lanes':walk?'linkWalks':'linkLanes']++;
    }
 };
 const widths=(q,r,h)=>check(h===24&&S.pavement(q,r,r.a)===22.15,'街道宽度',q.key,r.orientation,h);
 try{
    for(const k of modes)partial9[k]=k==='passRoad'?Object.create(partial9[k],{contact:{value:()=>false}}):null;
    state.peer=null;state.seat=0;state.boat=false;clearKeys();stopMotion();
    for(const q of Boroughs10.towns){
       const axes=q.streets.filter(r=>r.j===0);
       check(axes.length===2&&axes[0].orientation!==axes[1].orientation,'主路双轴',q.key);
       const net=S.prepare(q),junction=net.nodes.find(n=>!n.h.j&&!n.v.j);
       check(junction?.edges.length===4&&junction.mouth10==='boulevard'&&
          junction.edges.every(s=>s.broad&&s.zebras.some(u=>abs(abs(u-(s.road.orientation?q.x:q.z))-22.15)<.01)),
          '中央十字',q.key);
       for(const r of axes){
          sit(r,q.key);out.roads++;
          for(const s of net.byRoad.get(r)){
             check(s.motor&&s.broad&&s.strips===12&&s.driveWidth===41&&s.width===41,'路段',q.key,r.orientation,s.a,s.b);
             for(const d of [s.a,.5*(s.a+s.b),s.b])widths(q,r,S.half(q,r,d))
          }
          trace(q.key+(r.orientation?' EW':' NS'),r.a+.08,r.b-r.a-.16,(d,k)=>S.at(r,d,k),true);
          out.metres+=r.b-r.a
       }
       check(q.avenue.trees.length>0&&q.avenue.lights.length>0,'绿化照明',q.key);
       check(Traffic10.boulevards.some(c=>c.q===q&&c.loops.length>=4&&c.cars.length>=12),'穿城车辆',q.key);
       out.towns++
    }
    const join=(id,port,p)=>{
       const q=Boroughs10.towns.find(o=>o.key===id),e=q.ways10.ends.find(s=>!s.r.j&&s.port===port);
       if(check(e&&e.r.width===48&&hypot(p.x-e.x,p.z-e.z,p.y-q.G)<.026,'入城接缝',id,port,p.x,p.z,p.y-q.G))out.joins++
    };
    for(const r of A.routes){
       sit(r,r.id);out.arteries++;out.links++;out.metres+=r.length;
       join(r.a,r.portA,r.at(0));join(r.b,r.portB,r.at(r.length));
       trace('R'+(r.id+1),.08,r.length-.16,(d,w)=>r.at(d,w),false)
    }
    for(const r of C.routes){
       sit(r,r.key);out.feeders++;out.links++;out.metres+=r.length;
       const map={airport:['south','N',r.n],east:['step','W',r.n],west:['woods','S',0],reef:['south','S',0]};
       const [id,port,j]=map[r.key],p=r.rows[j];
       join(id,port,{x:p.x,z:p.z,y:p.h});
       let i=0;
       const at=(d,w)=>{
          if(d<r.rows[i].d)i=0;
          while(i<r.n-1&&d>r.rows[i+1].d)i++;
          // Trace the lane as it tapers into the entrance. The survey
          // retains the former axis through the island, which is now solid.
          w=r.lateral(d,w);
          const a=r.rows[i],b=r.rows[i+1],f=(d-a.d)/(b.d-a.d),u=1-f;
          return {x:(a.x+w*a.u)*u+(b.x+w*b.u)*f,z:(a.z+w*a.v)*u+(b.z+w*b.v)*f,y:a.h*u+b.h*f}
       };
       check(r.rows.every(p=>p.w===24),'支线收窄',r.key);
       trace(r.key,r.landing+.08,r.length-r.landing-.16,at,false)
    }
    check(out.joins===66&&out.traffic>1000&&out.signals>=500&&out.trees>=3200&&out.lights>700,
       '全网覆盖',out.joins,out.traffic,out.signals,out.trees,out.lights)
 }finally{
    clearKeys();state.travel='';place(previous.x,previous.z,previous.yaw,previous.pitch,previous.y);Object.assign(P,previous);Object.assign(state,saved);
    modes.forEach((k,i)=>partial9[k]=active[i])
 }
 out.peak=f(out.peak);out.metres=f(out.metres);
 return out
})()
