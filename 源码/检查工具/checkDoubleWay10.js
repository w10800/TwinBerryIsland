(()=>{
 // For districts.cjs. The stopped world supplies actual collision cells,
 // kerbs, the road grade and both sets of arclength tables.
 const S=SlowStreets10,D=DoubleWay10,T10=Traffic10;
 const targets={step:[0,-1],bay:[1,1],pier:[1,-1],arts:[1,-1],seaside:[0,-1],sail:[1,1]};
 const failed=[],seen=new Set(),details=[],summary={checks:0,towns:0,retained:0,signals:0,zebras:0,signs:0,
    vehicles:0,walks:0,steps:0,lanes:0,tyres:0,samples:0,curved:0,roadBends:0,profile:0,graded:0,km:0,arms:0,lit:0};
 let key='',maxRise=0,minimum=Infinity,maxY=0,walked=0;
 const round=n=>+n.toFixed(4);
 function check(ok,k,...why){
   summary.checks++;
   const id=key+'/'+k;
   if(!ok&&!seen.has(id)&&failed.length<37){seen.add(id);failed.push([id,...why])}
 }
 const current={p:{...P},seat:state.seat,peer:state.peer,started:state.started,nav:state.nav,time:state.time};
 const retained={};
 // Isolate fixed obstacles just as the transit network audit does.
 // Moving actors are checked separately against their occupied road space.
 const none=['traffic','road','greenway','liner','coastRide','riverRide','passRoad'];
 const support=(r,t,u)=>S.at(r,t,u);
 function probe(label,len,at){
    const p=at(0);place(p.x,p.z,0,0,surfaceAt(p.x,p.z,p.y));stopMotion();
    const count=Math.ceil(len/.151);let rise=0;
    for(let i=1;i<=count;i++){
       const f=i/count,q=at(f),h=P.y;
       P.yaw=Math.atan2(q.x-P.x,P.z-q.z);
       if(!traverseGround(q.x,q.z)||hypot(q.x-P.x,q.z-P.z)>.042){
         const y=supportAt(q.x,q.z,P.y),ob=solidAtFoot(q.x,q.z,y);
         check(false,'通路 '+label,round(q.x),round(y),round(q.z),ob?.kind||ob||null,ob?.x,ob?.z);return
       }
       rise=max(rise,abs(P.y-h));maxY=max(maxY,abs(P.y-q.y));
       check(abs(P.y-q.y)<.244&&Number.isFinite(P.y),'道路标高 '+label,round(P.x),round(P.z),round(P.y),round(q.y));
       summary.steps++
    }
    check(rise<.344,'单步高差 '+label,round(rise));
    maxRise=max(maxRise,rise);walked+=len;summary.walks++
 }
 function through(r,a,b,d,tag){
    for(let k of [-1,1]){
       const u=k>0?a:b,v=k>0?b:a;
       probe(tag+' '+k,abs(v-u),t=>support(r,u+(v-u)*t,k*d))
    }
 }
 function cars(q,data,line,r){
   const lanes=new Set(),v={spec:T10.types[4]},N=Math.ceil(line.length/.419);
   const y=v.spec.height;
   for(let i=0;i<N;i++){
     const d=line.length*i/N;T10.pose(line,d,v);
     check([v.x,v.y,v.z,v.pitch,v.roll,v.tx,v.tz].every(Number.isFinite),'车辆位置',d);
     const u=r.orientation?v.x:v.z,e=r.orientation?v.z:v.x,bend=r.bend?.(u)||0;
     if(abs(v.k)>.041)summary.curved++;
     const dir=(r.orientation?v.tx:v.tz)>0?1:-1;
     if(abs(u-(r.orientation?data.x:data.z))<4.821){
       const side=(e-r.cross-bend)*(r.orientation?dir:-dir);
       check(r.j?side>1.618&&side<2.183:abs(side-2.625)<.043,'路口右侧行驶',u,side);
       lanes.add(dir)
     }
     for(let a of [-1,1])for(let b of [-1,1]){
        const x=v.x+v.tx*a*v.spec.hl-v.tz*b*v.spec.hw,z=v.z+v.tz*a*v.spec.hl+v.tx*b*v.spec.hw;
        const along=r.orientation?x:z,cross=r.orientation?z:x;
        const edge=r.width*.5-abs(cross-r.cross-(r.bend?.(along)||0));
        minimum=min(minimum,edge);
        check(edge>.286&&along>r.a&&along<r.b,'后视镜路缘余量',d,edge,x,z);
        const nominal=r.grade(along);
        const obstruction=solidAtFoot(x,z,nominal+.176,.066,y-.111,false);
        check(!obstruction,'车身碰撞',d,x,z,obstruction?.kind||obstruction||null,obstruction?.x,obstruction?.z,obstruction?.top);
        summary.tyres++
     }
     summary.samples++
   }
   check(lanes.size===2&&line.cars.length>=6,'双向车辆',line.seed,line.cars.length);
   summary.lanes+=lanes.size;summary.vehicles+=line.cars.length;
   for(let c of line.cars)check(T10.fleet[c.id]===c&&c.loop===line&&c.lead?.loop===line,'车辆归属',c.id)
 }
 try{
   if(Trips.active||state.ride||state.boat||state.travel)throw Error('请在空闲的陆地状态运行');
   for(let n of none){retained[n]=partial9[n];partial9[n]=null}
   state.started=true;state.peer=null;clearKeys();
   for(const city of T10.cities){
     const q=city.q;key=q.key;
     const expected=targets[key],v=q.slow10?.doubleWay,drift=city.doubleWay;
     if(!expected){
       check(!v&&!drift&&!D.enabled(q),'未选城区没有变化');summary.retained++;continue
     }
     check(v&&drift&&D.profiles.get(key)===v&&D.enabled(q),'实际路网');
     if(!v||!drift)continue;
     const {n,h,x,z,main,cross}=v;
     const walk=key==='sail';
     check(h===!!expected[0]&&main.j===expected[1]&&cross.j===(walk?1:0)&&city.core===drift.stem,'主次路选择');
     const centre=q.slow10.nodes.find(a=>!a.v.j&&!a.h.j);
     check(centre?.edges.length===4&&centre.edges.every(b=>b.motor&&b.broad&&b.driveWidth===41),'中心路权');
     check(n.edges.length===4&&n.edges.every(a=>a.motor&&a.traffic),'第二十字四臂');
     const dx=q.dense?q.sx+7.25:q.sx,dz=q.dense?q.sz+7.25:q.sz;
     check(abs(hypot(x-q.x,z-q.z)-(walk?hypot(dx,dz):h?dz:dx))<.01,'街角地块尺寸');
     if(walk)check(v.walk===centre.v&&n.edges.every(s=>s.driveWidth<=8)&&city.core.legs.every(k=>k.road===cross),'归帆街慢行与支路');
     check(v.streets.length>=4&&v.streets.every(s=>s.motor&&s.width>=7.6&&s.width<=8&&!s.beds.length),'路面连续性');
     check(v.art.filter(e=>e.type==='split').length===2&&v.art.filter(e=>e.type==='turn').length===2,'分流与回转区');
     check(v.signs.length===2&&v.signs[0].dir!==v.signs[1].dir,'方向指引');
     for(const a of v.signs){
       const [x,z]=a.centre,p=solidAtFoot(x,z,a.y+4.414,.025,.181,false);
       check(p&&p.kind==='sign','指示牌实体',p?.kind||null,x,z);
       check(!solidAtFoot(x,z,a.y+.12,.186,2.64,false),'牌下净空',x,z);
       summary.signs++
     }
     const gates=[...drift.service.gates,...drift.stem.gates].filter(g=>abs(g.x-x)<.013&&abs(g.z-z)<.013);
     check(gates.length===4&&new Set(gates.map(g=>+g.h*3+g.s)).size===4,'四向交通灯',gates.length);
     summary.signals+=gates.length;
     for(let t=0;t<24;t+=.25){
        const green=gates.filter(g=>T10.phase(g,t)<9);
        check(green.length===0||green.length===2&&green[0].h===green[1].h,'红绿相位',t);
        summary.lit+=green.length
     }
     for(const a of v.junctions[0].arms){
       const {road:r,d,R}=a,m=r.j?r.width*.5-2.08:22.15;
       const s=S.section(q,r,d);
       check(s?.zebras.some(k=>abs(k-d)<.001)&&a.dir*(d-a.stop)>1.682,'停止线与行人先后');
       summary.arms++;summary.zebras++;
       for(let k of [-1,1])probe('过街 '+r.orientation+' '+a.dir,2*m,t=>support(r,d,k*m*(2*t-1)))
     }
     // Include the outer lead-ins, even where a return vehicle has
     // already turned into the opposite lane at the terminal crossroads.
     for(const s of v.streets){
        const count=Math.ceil((s.b-s.a)/.443);
        for(let i=0;i<=count;i++){
           const d=s.a+(s.b-s.a)*i/count,p=support(main,d,0);
           const y=surfaceAt(p.x,p.z,p.y);
           check(abs(y-p.y)<.166,'接坡与高程',d,y,p.y);
           check(!solidAtFoot(p.x,p.z,p.y+.082,.68,2.737,false),'外段行车净空',d,round(p.x),round(p.z));
           if(abs(main.bend?.(d)||0)>.056)summary.roadBends++;
           if(abs(p.y-q.G)>.31)summary.graded++;
           summary.profile++
        }
     }
     const lo=v.start.cross+5.131,hi=v.end.cross-5.131;
     through(main,lo,hi,h?1.873:-1.873,'次主路');
     through(main,lo,hi,main.width*.5-2.08,'沿街步道');
     const a=h?q.z:q.x,b=v.edge.cross-v.sign*15.6;
     through(cross,min(a,b),max(a,b),cross.orientation?2.625:-2.625,'中心连接');
     cars(q,v,drift.service,main);cars(q,v,drift.stem,cross);
     details.push({key,x,z,height:round(main.grade(cross.cross)),axis:h?'EW':'NS',
       effectiveWidth:round(v.width),road:round(v.span[1]-v.span[0]),vehicles:drift.service.cars.length,
       run:round(drift.service.length),link:round(drift.stem.length)});
     summary.towns++
   }
   key='all';
   check(T10.fleet.length>1000&&new Set(T10.fleet.map(c=>c.id)).size===T10.fleet.length,'保留车队规模');
   check(summary.retained===22&&summary.towns===6&&summary.zebras===24&&summary.lanes===24&&summary.signs===12,'覆盖范围');
   check(summary.walks===84&&summary.steps>41000&&summary.samples>10000&&summary.curved>600&&summary.profile>3900&&summary.roadBends>120,'样本量');
   summary.km=round(walked/1000);summary.minEdge=round(minimum);summary.maxRise=round(maxRise);summary.heightError=round(maxY)
 }finally{
   for(let k of Object.keys(retained))partial9[k]=retained[k];
   clearKeys();state.time=current.time;state.seat=current.seat;state.started=current.started;
   state.peer=current.peer;state.nav=current.nav;
   const p=current.p;place(p.x,p.z,p.yaw,p.pitch,p.y)
 }
 return {summary,details,failed}
})()
