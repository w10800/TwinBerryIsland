// 琥珀电召车. Right-hand traffic, +Z forward in the cab, the accessible
// sliding door is on −X. Distances below are actual lane arclengths.
const Car104=(()=>{
 'use strict';
 const sim=Traffic10,{abs,hypot,min,max,sin,cos,PI}=Math;
 const wrap=(x,n)=>x-n*Math.floor(x/n),ease=u=>(u=clamp(u,0,1),u*u*(3-2*u));
 const stops=[],loops=[],taxis=new Map(),byId=new Map(),byTown=new Map();
 const cardinal={W:'西',E:'东',S:'南',N:'北'};
 const root=R8.group('琥珀 · 路缘乘车点',scene);
 const index=new Map();
 const point=(p,x,y,z)=>({x:p.x+p.tz*x+p.tx*z,y:p.y+y-(p.pitch||0)*z+(p.roll||0)*x,z:p.z-p.tx*x+p.tz*z});
 const heading=p=>Math.atan2(p.tx,-p.tz);
 const seats=[.411,-.411].map(x=>({x,y:.685,z:-.653,floor:.323,eye:1.48}));
 const measured=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 function register(b){
    const l=b.loop,p=sim.pose(l,b.d,{}),e=b.e,q=e.q;
    const terminal=b.kind==='platform',local=b.kind==='street';
    const label=local?b.name:cardinal[e.port]+'口'+(terminal?
       e.kind==='trail'?'林道站':e.kind==='garden'?'花园站':'泊车场':
       (b.local?'街坊':'中心')+(e.side===b.dir?'外行站':'进城站'));
    const taper=local&&q.key==='riverbend'&&l.seed===16138&&b.leg===0;
    const offset=terminal?2.99:local?b.offset+(taper?.86:0):2.79;
    if(taper)b.offset=offset;
    const a=point(p,-offset,0,-.311);
    const id='cab104_'+q.key+'_'+(local?'L'+l.seed+'_'+b.leg:e.port+'_'+(terminal?'P':(b.dir===1?'A':'B')+(b.local?'2':'')));
    const yaw=Math.atan2(p.x-a.x,a.z-p.z);
    Object.assign(b,{...a,id,p,q,offset,yaw,pitch:-.12,label,name:q.name+' · '+label,index:stops.length});
    if(typeof surfaceAt==='function')b.y=surfaceAt(b.x,b.z,b.y);
    stops.push(b);byId.set(id,b);
    if(!byTown.has(q.key))byTown.set(q.key,[]);
    byTown.get(q.key).push(b)
 }
 // Every town also has a hail point on a neighbourhood block. Do not use
 // a through coach lane, a turn pocket, a crosswalk, or a graded corner.
 for(const zone of [...sim.cities,...sim.boulevards,...sim.highways]){
    for(const l of zone.loops){
       index.set(l,loops.length);loops.push(l);
       for(const c of l.cars)if(c.spec.taxi)taxis.set(c.id,c);
       if(l.highway){
          for(const b of l.bays)if(b.public)register(b);
          continue
       }
       if(!l.cars.some(c=>c.spec.taxi))continue;
       const q=zone.q,sites=[];
       for(const [i,leg] of l.legs.entries()){
          const r=leg.road;
          if(!r.j||leg.end-leg.d<36)continue;
          const h=r.orientation;
          let best,score=-1e5;
          for(let d=leg.d+14;d<leg.end-14;d+=1.5){
             const p=sim.pose(l,d,{}),u=h?p.x:p.z;
             const segment=SlowStreets10.section(q,r,u);
             if(!segment?.motor||min(u-segment.a,segment.b-u)<11||abs(p.k)>.014||
                l.gates.some(g=>abs(wrap(g.d-d+l.length/2,l.length)-l.length/2)<15))continue;
             const offset=SlowStreets10.shape(segment,u)[1]-abs((h?p.z:p.x)-r.cross-(r.bend?.(u)||0))+1.08;
             if(offset<2.36||offset>4.84)continue;
             const a=point(p,-offset,0,-.311);
             // Use only fixed architecture for this index. A passing pedestrian
             // must never change a station number on one of two clients.
             if(typeof walls!=='undefined'&&(walls.get(locKey(a.x,a.z))||[]).some(
                o=>o.top>p.y+.117&&o.bottom<p.y+1.99&&hit(o,a.x,a.z,.423)))continue;
             const k=min(u-segment.a,segment.b-u)-abs(p.k)*231-abs(p.pitch||0)*32;
             if(k<=score)continue;
             const name=(h?r.j<0?'北':'南':r.j<0?'西':'东')+Math.abs(r.j)+'街 · 往'+(h?leg.s>0?'东':'西':leg.s>0?'南':'北');
             best={loop:l,e:{q,r},name,d,leg:i,dir:leg.s,public:true,offset,kind:'street'};score=k
          }
          if(best)sites.push(best)
       }
       if(sites.length>=2){
          l.bays=sites;
          for(const b of sites)register(b)
       }
    }
 }
 // Pre-position the first shift before rendering, preserving the original
 // number of vehicles. Never take a driver who already owns a junction.
 for(const b of stops){
    if(b.kind!=='platform')continue;
    const l=b.loop;
    const order=l.cars.slice().sort((a,c)=>abs(wrap(a.d-b.d+l.length*.5,l.length)-l.length*.5)-
       abs(wrap(c.d-b.d+l.length*.5,l.length)-l.length*.5));
    const c=order[0];
    if(!c||c.meter40||order.slice(1).some(v=>abs(wrap(v.d-b.d+l.length*.5,l.length)-l.length*.5)<7.5))continue;
    c.spec=sim.types[2];c.paint.set(0xffb323);taxis.set(c.id,c);
    c.d=b.d;c.vel=c.speed=0;c.brake=true;c.park104=b;c.pause104=9.5;c.open104=1;
    b.calls104=1;
    c.gate=max(0,l.gates.findIndex(g=>g.d>c.d+c.spec.hl+.5));
    sim.pose(l,c.d,c);sim.orderLane(l)
 }
 function describe(b,off=0){
    const a=point(b.p,-b.offset,0,-.311+off);
    return {...a,y:b.y,yaw:b.yaw,pitch:b.pitch}
 }
 function landing(b,slot=0,other=state.peer){
    if(!b)return null;
    const primary=slot?landing(b,0,null):null;
    for(const off of [slot?.83:-.51,0,slot?1.53:-1.26,slot?-1.23:1.64,-2,2,-1.6,1.91,-2.29,2.29,-.85,1.23,-1.9,2.51,-2.51]){
       const a=describe(b,off);
       if(primary&&hypot(primary.x-a.x,primary.z-a.z)<1.22)continue;
       if(other&&abs(other.y-a.y)<1.89&&hypot(other.x-a.x,other.z-a.z)<1.22)continue;
       if(typeof surfaceAt==='function'){
          const y=surfaceAt(a.x,a.z,b.y);
          if(!Number.isFinite(y)||abs(y-b.p.y)>.29||solidAtFoot(a.x,a.z,y,.375,1.87))continue;
          a.y=y
       }
       return a
    }
    return null
 }
 function places(){
    return stops.map(b=>{
       const a=landing(b,0,null);
       return a&&!b.arrivalOnly&&{id:b.id,name:b.name,region:b.q.name,category:'交通',...a,
          description:'在琥珀色乘车标记旁选站。到车后从步道上车，按 C 切换车内外视角。',
          levels:[{id:0,name:'街面 · 乘车处',...a}]}
    }).filter(Boolean)
 }
 function nearest(p=P){
    let a=null,d=Infinity;
    for(const b of stops){
       if(b.arrivalOnly)continue;
       const u=measured(b,p);
       if(u<d){d=u;a=b}
    }
    return a
 }
 // Search successive directed portions of the same physical service.
 // The two directions of an open road share a survey, never a shortcut.
 function itinerary(l,d,exclude=null,cap=6){
    const rows=[],visited=new Set();
    let total=0;
    for(let j=0;j<=loops.length&&total<16000;j++){
       const cuts=l.cuts||[],cut=cuts.length?(cuts.length===1||d<cuts[0].d?cuts[0]:cuts[1]):null;
       const span=cut?wrap(cut.d-d,l.length)||l.length:l.length;
       const list=[];
       for(const b of l.bays||[]){
          if(!b.public||exclude===b||visited.has(b))continue;
          const gap=wrap(b.d-d,l.length);
          if(gap>span||gap<.04)continue;
          list.push({stop:b,distance:total+gap});visited.add(b)
       }
       rows.push(...list.sort((a,b)=>a.distance-b.distance));
       if(!cut||rows.length>=cap||visited.has(cut))break;
       visited.add(cut);total+=span;l=cut.next.loop;d=cut.next.inlet
    }
    return rows.slice(0,cap)
 }
 const destinations=b=>itinerary(b.loop,b.d,b).filter(r=>r.distance<3600);
 for(const b of stops)b.arrivalOnly=!destinations(b).length;
 function onApproach(c,b){
    const l=c.loop;
    if(l!==b.loop)return Infinity;
    if(c.park104===b&&(c.pause104>.98||c.hold104))return 0;
    if(c.park104===b)return Infinity;
    const d=wrap(b.d-c.d,l.length);
    if(d<.16||l.cuts?.some(t=>wrap(t.d-c.d,l.length)<d))return Infinity;
    return d
 }
 function next(b){
    let car=null,dist=Infinity;
    for(const c of b.loop.cars){
       if(!c.spec.taxi||c.remote104||c.booked104||c.hold104)continue;
       const d=onApproach(c,b);
       if(d<dist){car=c;dist=d}
    }
    return {car,dist}
 }
 function valid(b){
    return b&&byId.get(b.id)===b&&measured(P,b)<3.74&&!state.travel&&!state.boat&&!state.ride&&!state.airborne&&
       (!globalThis.document||Interaction10.clear(P.x,P.y+1.41,P.z,b.x,b.y+1.21,b.z,true))
 }
 function menu(b=nearest()){
    if(typeof b==='string')b=byId.get(b);
    if(!valid(b)||Trips.active){toast('请走到路缘的琥珀色乘车标记旁');return false}
    const list=destinations(b),pick=next(b);
    const items=list.map(({stop,distance},i)=>[stop.name,
       Math.round(distance)+' 米'+(i?'':' · 下一站'),()=>board(b,stop),!i]);
    if(Trips.peer()?.kind==='car104'&&Trips.canJoin())items.unshift(['同乘','坐到同伴身边',()=>Trips.join(),true]);
    if(!items.length)return false;
    const note=pick.dist===0?'琥珀车已到，右侧滑门上车。':pick.car?'最近一辆距站约 '+Math.ceil(pick.dist)+' 米。':'下一辆到站后自动上车。';
    Trips.pick(b.name+' · 琥珀电召',note+'选好目的地后在标记处候车。',items);
    return true
 }
 for(const b of stops){
    if(b.arrivalOnly)continue;
    R8.action(b.x,b.y,b.z,3.65,()=>next(b).dist===0?'打开车门 · 坐进琥珀车':'乘琥珀车 · '+b.label,
       ()=>menu(b),()=>!Trips.active&&valid(b),1.23)
 }
 // Instanced curb inlays. The two offset squares and a small brass arrow
 // show both the boarding point and direction of travel without a HUD.
 function inlays(){
    const g=new T.Group(),m=R8.model(g,false);
    const mat=R8.phong('琥珀站 · 搪瓷',0xffffff,45,0x768885,{vertexColors:true});
    const plate=(x,z,w,d,c,y=.004,r=0)=>m.panel(x,y,z,w,.009,d,c,mat,0,[0,r,0]);
    plate(0,0,.79,1.363,0x244951);
    plate(0,0,.731,1.302,0xeaa041,.015);
    plate(0,0,.663,1.217,0x245057,.024);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)plate((i-1.5)*.144,-.43+j*.139,.135,.133,(i+j)%2?0xffb331:0xfff0ca,.033);
    plate(0,.124,.114,.397,0xffefcb,.035);
    for(const k of [-1,1])plate(k*.089,.326,.103,.314,0xffefcb,.036,-k*.78);
    m.end();
    const o=new T.InstancedMesh(g.children[0].geometry,mat,stops.length);
    o.frustumCulled=false;root.add(o);
    const mx=new T.Matrix4(),e=new T.Euler();
    detailCallbacks.push(camera=>{
       o.count=0;
       for(const b of stops){
          if(b.arrivalOnly||measured(camera.position,b)>125)continue;
          mx.makeRotationFromEuler(e.set(b.p.pitch||0,PI-heading(b.p),b.p.roll||0,'YXZ'));
          const paving=b.kind==='platform'?.044:b.kind==='kerb'?.032:.026;
          o.setMatrixAt(o.count++,mx.setPosition(b.x,max(b.y,b.p.y+paving)+.003,b.z))
       }
       o.visible=!!o.count;if(o.count)o.instanceMatrix.needsUpdate=true
    })
 }
 if(typeof R8.model==='function')inlays();
 // Each room sees the actual active car, berth, or charging post. The
 // non-service vehicles in the plug bays cannot be mistaken for a taxi.
 const courts=stops.filter(b=>b.kind==='platform'&&b.e.end.court104);
 function status104(b){
    if(typeof b==='string')b=byId.get(b);
    if(!b?.e.end?.court104)return null;
    const a=b.e.end.court104;
    const parked=[...a.parking,...a.aux104].filter(p=>p.driver104);
    const motion=sim.stands104.filter(s=>s.e.end===b.e.end&&s.kind==='platform');
    const vehicles=motion.map(s=>s.loop.cars.find(c=>c.park104===s));
    return {id:b.id,total:a.parking.length+a.aux104.length,occupied:parked.length,
       charge:parked.filter(p=>p.socket).map(p=>({id:p.driver104.id,percent:Math.floor(100*p.driver104.power104)})),
       stopped:vehicles.map(c=>c?.id??null),boardable:vehicles[2]?.spec.taxi&&vehicles[2].open104>.72&&!vehicles[2].booked104?vehicles[2].id:null,
       arrivals:motion.reduce((n,p)=>n+(p.calls104||0),0),departures:motion.reduce((n,p)=>n+(p.depart104||0),0),
       boards:b.boards104||0,alighted:b.off104||0}
 }
 function information(b){
    const a=status104(b);
    const title=a.boardable===null?'琥珀车候车区':'琥珀车 '+a.boardable+' 已停稳';
    const info=a.charge.map((p,i)=>'充电位 '+(i+1)+' · '+p.percent+'%').join('　');
    Trips.pick(b.name+' · 停车换乘','泊位 '+a.occupied+' / '+a.total+'　'+info+'。充电车和短停车不载客。请去黄黑格雨棚下，找车顶亮薄荷绿灯的琥珀车。',[
       [title,'在棚下的琥珀色乘车标记旁按 E 选站',()=>{if(valid(b))menu(b);else toast('沿步道走到黄黑格雨棚正中')},true],
       ['查看可达站点',destinations(b).map(s=>s.stop.label).join(' · '),()=>toast('请到雨棚正中乘车')]
    ])
 }
 for(const b of courts){
    const a=b.e.end.court104;
    for(const p of a.parking){
       if(!p.socket)continue;
       const offset=17.25*Math.sign(p.v);
       const u=point(b.p,-3.05,0,-offset);
       R8.action(u.x,u.y,u.z,2.54,()=>p.driver104?
          '查看充电桩 · '+Math.floor(p.driver104.power104*100)+'%':'停车换乘 · 站场信息',
          ()=>information(b),()=>!Trips.active&&!state.travel&&abs(P.y-u.y)<.68,.31)
    }
    for(const seat of a.benches){
       R8.action(seat.x,seat.y,seat.z,1.79,'候车长椅 · 坐下',()=>{
          const s={kind:'cabSeat104',title:b.name+' · 候车长椅',buttons:[
             ['KeyF','留影',()=>Trips.snapshot(b.name)],['KeyE','起身',()=>Trips.leave(true),'main']],
             tick(){
                const a=status104(b),d=next(b).dist;
                Trips.status(a.boardable?'琥珀车已到站':Number.isFinite(d)?'琥珀车距站约 '+Math.round(d)+' 米':'等待下一班',
                   '起身后走到黄黑格棚下乘车 · 私家车泊位 '+a.occupied+' / '+a.total)
             },
             lens(){Trips.camera(...seat.eye,seat.yaw+s.pan,-.141+s.tilt,66)}};
          return Trips.begin(s)
       },()=>!Trips.active&&!state.travel&&abs(P.y-seat.y)<.67,.38)
    }
 }
 let remote=null,mirror=null;
 const phases=['候车','上车','关门','行驶','开门','下车'];
 const seatPose=(c,i)=>{
    const s=seats[i];
    return {...point(c,s.x,s.y-.396,s.z),yaw:heading(c),pitch:-(c.pitch||0)-.064}
 };
 function doorBlocked(c,reopen=false){
    // Test the slider's swept strip, including its outward kick. Its
    // threshold leads to the kerb, never to a lane on the opposite side.
    function blocks(v){
       if(!v||abs(v.y-c.y)>1.94)return false;
       const dx=v.x-c.x,dz=v.z-c.z,x=dx*c.tz-dz*c.tx,z=dx*c.tx+dz*c.tz;
       // Once the outward kick is complete a leaf can retract safely
       // away from a person in front of it. A person beside the rear
       // quarter or beside the outward stroke must freeze the drive.
       if(reopen&&c.open104>=.2&&z>=.265-1.133*clamp((c.open104-.08)/.92,0,1))return false;
       return x<-.49&&x> -1.5&&z> -2.48&&z<.71
    }
    const ride=Trips.active?.cab104,peer=state.peer?.trip;
    const own=ride?.seated&&ride.car?.id===c.id;
    const joined=peer?.kind==='car104'&&peer.ready&&peer.slot===c.id;
    if(!own&&blocks(P))return true;
    if(!joined&&blocks(state.peer))return true;
    if(typeof Crowd10!=='undefined'&&Crowd10.list.some(blocks))return true;
    if(partial9.guests?.travellers?.some(blocks))return true;
    if(typeof people!=='undefined'&&people.some(a=>blocks(a.act)))return true;
    return false
 }
 function lock(c,b){
    if(c){c.booked104=b;c.nextBay104=null;c.hold104=c.park104===b;c.door104=c.hold104}
 }
 function release(c){
    if(!c)return;
    c.booked104=c.nextBay104=null;c.hold104=c.door104=false;
    c.pause104=0
 }
 function passenger(m,t,c,i){
    const a=seats[i];m.root.visible=true;
    CabinCrew10.passenger(m,t,{...c,c:-c.tz,s:c.tx,yaw:heading(c),pitch:-(c.pitch||0)},a.x,a.y,a.z,a.floor-(m.scale>1?.008:.003));
    // Preserve the grade frame on a banked side street.
    if(c.roll){
       m.root.rotation.z=c.roll;
       const p=point(c,a.x,a.y-.396*m.scale,a.z);
       m.root.position.set(p.x,p.y,p.z)
    }
 }
 // Third-person camera only. The walking collision grid omits thin
 // canopies, sign faces and tree crowns. Gather those as camera obstacles
 // without adding solids to the road or changing the passenger's pose.
 function makeChase104(){
    const seen=new Set(),items=[],crowns=[],back={},lead={},prev=new V(),probe=new V();
    const zones=[...sim.cities,...sim.boulevards,...sim.highways];
    let count=0,lastX=Infinity,lastZ=Infinity,lastTime=-1,angle=0,radius=0,height=0,oldYaw=0;
    const turn=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
    function box(x,z,w,d,base,top,c=1,s=0){
       const p=items[count]||(items[count]={});count++;
       p.x=x;p.z=z;p.w=w;p.d=d;p.base=base;p.top=top;p.c=c;p.s=s
    }
    let terminal=0;
    function obstacles(car){
       const {x,y,z}=car;count=0;seen.clear();terminal=0;
       if(typeof walls!=='undefined'){
          for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
             const list=walls.get(locKey(x+5*i,z+5*j));
             if(!list)continue;
             for(const p of list){
                if(p.top<y+.65||p.bottom>y+7.9||seen.has(p))continue;
                seen.add(p);
                if(abs(p.x-x)>13+p.w+p.d||abs(p.z-z)>13+p.w+p.d)continue;
                const pole=(p.kind==='streetlight'||p.kind==='post') ? .088 : 0;
                box(p.x,p.z,p.w+pole,p.d+pole,p.bottom,p.top,p.c,p.s)
             }
          }
       }
       // A short local cache keeps the global crown survey off the frame path.
       if(typeof architecture!=='undefined'&&(abs(x-lastX)>16||abs(z-lastZ)>16)){
          lastX=x;lastZ=z;crowns.length=0;
          for(const a of architecture.crowns)
             if(abs(a[0]-x)<31+a[2]&&abs(a[1]-z)<31+a[2])crowns.push(a)
       }
       for(const a of crowns)if(abs(a[0]-x)<13+a[2]&&abs(a[1]-z)<13+a[2])
          box(a[0],a[1],a[2],a[2],a[3]-.22,a[4]+.18);
       for(const b of courts){
          if(abs(b.x-x)>44||abs(b.z-z)>44)continue;
          const e=b.e.end,h=e.r.orientation,k=e.side,f=b.q.G;
          const u=k*(h?x-e.x:z-e.z),v=h?z-e.z:x-e.x;
          // Enter the sheltered bend below the eave and foliage. Keep
          // this height through the last curbside trees on the way out.
          terminal=max(terminal,1-ease((hypot(max(0,-u-23),max(0,abs(v)-20))-1)/19));
          function at(u,v,w,d,lo,hi){
             box(e.x+k*(h?u:-v),e.z+k*(h?v:u),h?w:d,h?d:w,f+lo,f+hi)
          }
          // Conservative envelope around both LODs of the curved roof,
          // including its lower lip, ribs and the cantilever braces.
          at(1.61,0,1.978,8.95,2.923,4.214);
          for(const v of [-4.82,4.82])at(1.26,v,1.75,.179,2.125,3.45);
          const court=e.court104;
          for(const p of court.signs)at(p.u,p.v,.174,p.w*.5+.081,p.bottom-.055,p.bottom+p.H+.09);
          for(const p of court.posts)if(p.y+p.d>.7)at(p.u,p.v,p.a*.5,p.b*.5,p.y,p.y+p.d+.17);
          for(const p of court.trees){
             at(p.u,p.v,.165,.165,-.1,4.6);
             const r=(p.kind===3?1.66:2.05)*p.size;
             at(p.u,p.v,r,r,2.62,7.79*p.size)
          }
       }
       // Use live vehicle transforms even on a camera switch, before
       // Traffic10.refresh has populated its view-dependent nearby list.
       for(const zone of zones){
          const q=zone.q;
          if(abs(q.x-x)>q.w*.826+16||abs(q.z-z)>q.d*.826+16)continue;
          for(const v of zone.visibleCars||zone.cars){
             if(v.id===car.id||v.remote104||abs(v.x-x)>15||abs(v.z-z)>15)continue;
             box(v.x,v.z,v.spec.hw,v.spec.hl,v.y-.15,v.y+v.spec.height+.13,v.tz,v.tx)
          }
       }
       for(const l of partial9.liner?.lines||[]){
          if(x<l.x0-16||x>l.x1+16||z<l.z0-16||z>l.z1+16)continue;
          for(const bus of l.cars){
             const p=bus.p;
             if(p&&abs(p.x-x)<16&&abs(p.z-z)<16)box(p.x,p.z,1.22,2.61,p.y-.19,p.y+3,-p.c,p.s)
          }
       }
       function walker(p){
          if(p&&abs(p.x-x)<12&&abs(p.z-z)<12)box(p.x,p.z,.38,.38,p.y,p.y+1.96)
       }
       if(state.peer?.trip?.slot!==car.id)walker(state.peer);
       if(typeof Crowd10!=='undefined')for(const p of Crowd10.list)walker(p);
       for(const p of partial9.guests?.travellers||[])walker(p);
       if(typeof people!=='undefined')for(const p of people)walker(p.act)
    }
    // Exact segment/slab interval in each obstacle's local frame.
    // A padded sweep protects the near plane and the view of the body.
    function clear(x,y,z,dx,dy,dz,pad){
       for(let i=0;i<count;i++){
          const b=items[i],u=x-b.x,v=z-b.z;
          if(y+dy+pad<b.base||y-pad>b.top)continue;
          let lo=max(0,(b.base-y-pad)/dy),hi=min(1,(b.top-y+pad)/dy);
          if(lo>hi)continue;
          const a=u*b.c-v*b.s,g=dx*b.c-dz*b.s,w=b.w+pad;
          if(abs(g)<1e-8){if(abs(a)>w)continue}
          else{
             const l=(-w-a)/g,h=(w-a)/g;
             lo=max(lo,min(l,h));hi=min(hi,max(l,h));if(lo>hi)continue
          }
          const d=u*b.s+v*b.c,k=dx*b.s+dz*b.c,r=b.d+pad;
          if(abs(k)<1e-8){if(abs(d)>r)continue}
          else{
             const l=(-r-d)/k,h=(r-d)/k;
             if(max(lo,min(l,h))>min(hi,max(l,h)))continue
          }
          return false
       }
       return true
    }
    // Do not interpolate a local road table across the gap between
    // opposite carriageways. Fall back to the tangent at an open seam.
    function along(c,step,out){
       sim.pose(c.loop,c.d+step,out);
       if(hypot(out.x-c.x,out.z-c.z)>abs(step)+.12||
          (out.x-c.x)*c.tx*Math.sign(step)+(out.z-c.z)*c.tz*Math.sign(step)<abs(step)*.24){
          out.x=c.x+step*c.tx;out.y=c.y;out.z=c.z+step*c.tz
       }
    }
    return function follow(c,pan,tilt,now,dt){
       now=Number.isFinite(now)?now:state.time;
       const delta=clamp(Number.isFinite(dt)?dt:now-lastTime,0,.16);
       const fresh=!radius||now-lastTime>.32||now<lastTime||prev.distanceToSquared(c)>12**2;
       lastTime=now;prev.set(c.x,c.y,c.z);obstacles(c);
       // The chord of the travelled lane naturally follows a curved
       // departure. It is independent of frame rate or the local seat.
       along(c,-6.86,back);
       const track=Math.atan2(c.x-back.x,back.z-c.z);
       // Between the two planted islands constrain the orbit to the
       // running strip. Outside the bend restore the whole requested yaw.
       const rotor=pan+terminal*(.107*Math.tanh(pan/.107)-pan);
       const desired=track+.123*(1-terminal)+rotor;
       const yaw=fresh?desired:oldYaw+turn(desired,oldYaw)*(1-Math.exp(-delta*11));
       oldYaw=yaw;
       const slope=clamp((back.y-c.y)*.8,-.58,.58);
       const Y=clamp(3.82+slope+tilt*1.65,2.44,5.89)*(1-terminal)+(2.05+tilt*.157)*terminal;
       const aim=point(c,0,1.147,.063),pos=new V(aim.x,aim.y,aim.z);
       const {x,y,z}=aim;
       const advance=clamp(c.vel*.37,0,3.64);
       along(c,advance,lead);
       const ahead=clamp(-c.k*advance,-.58,.58);
       const nextY=lead.y+1.147;
       const free=(a,r,h,pad,predict=false)=>{
          const t=a+(predict?ahead:0);
          return clear(predict?lead.x:x,predict?nextY:y,predict?lead.z:z,
             -r*sin(t),h-1.147,r*cos(t),pad)
       };
       // Select a nearby boom before an obstruction reaches the eye.
       // Prefer continuing the last clear side over changing shoulders.
       let cost=Infinity,A=yaw,R=6.86,H=Y;
       const consider=(a,r,h,penalty)=>{
          let score=penalty+(fresh?0:.64*abs(turn(a,angle))+.091*abs(h-height)+.063*abs(r-radius));
          if(score>=cost||!free(a,r,h,.28))return;
          if(!free(a,r,h,.56))score+=.58;
          if(advance>.1&&!free(a,r,h,.44,true))score+=.75;
          if(score<cost){cost=score;A=a;R=r;H=h}
       };
       consider(yaw,6.86,Y,0);
       if(cost>.2&&!(terminal>.99&&abs(rotor)<.21&&free(yaw,6.86,Y,.24))){
          for(const v of [0,.17,-.17,.36,-.36,.62,-.62,.92,-.92,1.28,-1.28]){
             const d=abs(v);
             consider(yaw+v,6.86,Y,d);
             consider(yaw+v,5.69,min(5.62,Y+.94),d+.22);
             consider(yaw+v,5.86,2.55,d+.33);
             consider(yaw+v,4.46,5.46,d+.47)
          }
          if(cost>.85){
             for(const v of [0,.56,-.56,1.53,-1.53,2.42,-2.42,PI]){
                consider(yaw+v,3.08,6.22,.845+.22*abs(v));
                consider(yaw+v,5.34,3.447,1.07+.27*abs(v))
             }
          }
       }
       if(!Number.isFinite(cost)){A=yaw;R=1.39;H=5.37}
       const rate=fresh?1:1-Math.exp(-delta*8.8);
       const blend=turn(A,angle);
       const canSee=(a,r,h)=>{
          if(!free(a,r,h,.179))return false;
          if(typeof cameraClear!=='function')return true;
          const dx=-r*sin(a),dz=r*cos(a),dy=h-1.147;
          for(let i=3;i<=13;i++){
             const f=i/13;
             if(!cameraClear(x+dx*f,y+dy*f,z+dz*f,.157))return false
          }
          return true
       };
       // Interpolation itself can cut a corner. Stop on the nearest
       // clear arm instead of pushing the eye through the vehicle.
       let placed=false;
       for(let f=rate;f<1;f+=.125){
          const a=angle+blend*f,r=radius+(R-radius)*f,h=height+(H-height)*f;
          if(!canSee(a,r,h))continue;
          angle=a;radius=r;height=h;placed=true;break
       }
       if(!placed){
          angle=A;radius=R;height=H;
          if(!canSee(A,R,H)){
             for(const r of [5.75,4.45,3.21,1.82,.62]){
                radius=r;height=5.49;
                if(canSee(angle,r,height))break
             }
          }
       }
       probe.set(x-radius*sin(angle),c.y+height,z+radius*cos(angle));
       Trips.gaze(probe,pos,59)
    }
 }
 function board(a,b,guest=null){
    if(Number.isInteger(a))a=stops[a];
    if(Number.isInteger(b))b=stops[b];
    if(!a||!b||Trips.active||!guest&&!valid(a))return false;
    const choice=destinations(a).find(r=>r.stop===b);
    if(!choice&&!guest)return false;
    const slot=state.seat?1:0,host=!guest;
    const ride={from:a,to:b,phase:0,slot,host,view:0,elapsed:0,seated:false,car:null};
    const s={kind:'car104',cab104:ride,title:'琥珀电召 · '+a.q.name,token:guest?.id,
       transferGoal:state.nav,endMessage:'已返回安全站台'};
    let platform=landing(a,slot),exiting=null,boarding=0,lost=0,last=a,approach=0;
    const start={...P};
    if(!guest&&platform&&measured(start,platform)<.045)approach=1;
    if(!platform&&!guest){toast('乘车点有人，请稍后再试');return false}
    if(!guest&&Trips.peer()?.kind==='car104'&&Trips.peer().from===a.index&&Trips.peer().driver){
       if(Trips.canJoin())return Trips.join();
       toast('同伴正从这里上车，发车后可按 Y 同乘');return false
    }
    const status=(text,hint,progress)=>Trips.status(text,hint,progress);
    const change=k=>{ride.phase=k;ride.elapsed=0};
    function setTravel(p){
       P.x=p.x;P.y=p.y;P.z=p.z;P.yaw=p.yaw;P.pitch=p.pitch
    }
    const seated=()=>seatPose(ride.car,slot);
    const alight=1.89;
    // The passenger beside the sliding door clears the sill first.
    // Both peers evaluate the same elapsed boarding clock.
    const delayFor=i=>ride.split&&i===0?alight:0;
    const duration=()=>ride.split?2*alight:alight;
    function crossing(seconds,i,edge){
       // Allocate time by actual walking distance so the long first
       // step along the kerb takes more time than the final pivot.
       const u0=clamp(seconds/1.89,0,1);
       const t=u0<.371?u0*.25/.371:u0<.552?.25+(u0-.371)*.23/.181:
          u0<.804?.48+(u0-.552)*.28/.252:.76+(u0-.804)*.24/.196;
       const c=ride.car,seat=seats[i];
       const p1=point(c,-1.39,.016,-.289),p2=point(c,-.793,.293,-.174);
       const p3=point(c,seat.x,.318,-.201),p4=seatPose(c,i);
       const lerp=(a,b,t)=>a+(b-a)*t;
       const yaw=heading(c),phase=t<.25?0:t<.48?1:t<.76?2:3;
       const ts=[0,.25,.48,.76,1],p=[edge,p1,p2,p3,p4];
       const a=p[phase],b=p[phase+1],u=ease((t-ts[phase])/(ts[phase+1]-ts[phase]));
       const h=.086*sin(PI*u)*(phase===1?1:phase===0?.29:0)+.019*ease(t/.165)*(1-ease((t-.4)/.18));
       const theta=yaw-1.571*(1-ease((t-.53)/.33));
       const turn=theta+Math.atan2(sin(edge.yaw-theta),cos(edge.yaw-theta))*(1-ease(t/.2));
       return {x:lerp(a.x,b.x,u),z:lerp(a.z,b.z,u),y:lerp(a.y,b.y,u)+h,yaw:turn,pitch:-.04,fold:t}
    }
    function path(seconds){
       const p=crossing(seconds,slot,exiting||platform);
       setTravel(p);boarding=p.fold
    }
    function findNext(c){
       const next=itinerary(c.loop,c.d,null,6);
       return next.find(r=>r.distance>c.vel*c.vel/6+7&&r.distance<=(next.find(r=>r.stop===ride.to)?.distance??Infinity))
    }
    function request(){
       if(!ride.phase){Trips.leave(true,s.origin);return}
       if(!host){ride.ask=true;toast('已请同伴在下一站停靠');return}
       if(ride.phase===1||ride.phase===2){
          exiting=platform;ride.to=a;ride.car.door104=true;
          if(ride.phase===1){const reverse=max(0,1.89-ride.elapsed);change(5);ride.elapsed=reverse}
          else change(4);
          return
       }
       if(ride.phase!==3)return;
       const r=findNext(ride.car);
       if(r){
          ride.to=r.stop;lock(ride.car,ride.to);
          toast('已预约下车 · '+ride.to.label)
       }else toast('已接近目的地，将在站台开门')
    }
    let chase104=null;
    function camera(now,dt){
       const c=ride.car;
       if(!c||!ride.phase){
          const yaw=a.yaw+s.pan;
          Trips.camera(P.x,P.y+1.586,P.z,yaw,s.tilt-.19,68);return
       }
       if(ride.phase===3)setTravel(seated());
       if(ride.phase===3&&ride.view===2){
          (chase104??=makeChase104())(c,s.pan,s.tilt,now,dt);
          return
       }
       chase104=null;
       if(ride.phase===3&&ride.view!==2){
          const seat=seats[slot],p=point(c,ride.view?seat.x:seat.x*.18,seat.eye+.064,seat.z+.121);
          Trips.camera(p.x,p.y,p.z,P.yaw+s.pan+(ride.view?slot?1.27:-1.27:0),P.pitch+s.tilt,74,c.roll||0)
       }else{
          const inMotion=ride.phase===3;
          const a=heading(c)+(inMotion?-.57:1.41)+s.pan,r=inMotion?7.73:5.1;
          const aim=point(c,inMotion?0:-.56,1.026,-.126);
          const eye=new V(aim.x-r*sin(a),c.y+(inMotion?3.68:1.94)+s.tilt*(inMotion?1.81:.68),aim.z+r*cos(a));
          if(!inMotion){
             eye.x=aim.x+r*sin(a);eye.z=aim.z-r*cos(a)
          }
          const target=new V(aim.x,aim.y,aim.z);
          if(typeof cameraClear==='function'){
             const sample=new V();
             for(let i=3;i<=15;i++){
                sample.lerpVectors(target,eye,i/15);
                if(!cameraClear(sample.x,sample.y,sample.z,.108)){
                   eye.lerpVectors(target,eye,(i-1)/15);break
                }
             }
          }
          Trips.gaze(eye,target,inMotion?59:57)
       }
    }
    function finish(){
       const p=landing(ride.to,slot)||exiting;
       if(!p){status('等候步道空出','车门保持开启');return}
       if(host&&ride.to!==a)ride.to.off104=(ride.to.off104||0)+1;
       last=ride.to;Trips.leave(true,p);toast('已到'+last.name+' · 在步道下车')
    }
    function remotePose(p){
       const loop=loops[p.route],v=taxis.get(p.slot);
       if(!loop||!v||!Number.isFinite(p.d)||p.d<0||p.d>loop.length||!Number.isInteger(p.mode)||p.mode<1||p.mode>5)return false;
       const c=ride.car||(ride.car={id:v.id,spec:sim.types[2],paint:v.paint,booked104:b});
       if(mirror!==v){if(mirror)mirror.remote104=false;mirror=v;v.remote104=true}
       c.loop=loop;c.vel=clamp(p.speed||0,0,24);
       const age=p.mode===3?clamp(Trips.clock()-(p.sync||0),0,.185):0;
       const limit=(loop.cuts||[]).reduce((d,k)=>min(d,wrap(k.d-p.d,loop.length)),loop.length);
       c.d=wrap(p.d+min(max(0,limit-.001),age*c.vel),loop.length);
       sim.pose(loop,c.d,c);c.spin=c.d/c.spec.wheel;c.open104=clamp(p.u||0,0,1);
       c.brake=p.brake>0;c.indicator=p.sign||0;
       remote=c;ride.seated=true;
       if(stops[p.to])ride.to=stops[p.to];
       ride.phase=p.mode;ride.elapsed=max(0,p.age||0);ride.split=p.split===1;
       if(ride.phase===1){platform=landing(a,slot)||describe(a,.86);path(ride.elapsed)}
       else if(ride.phase===5){exiting=landing(ride.to,slot)||describe(ride.to,.86);path(alight+delayFor(slot)-ride.elapsed)}
       else setTravel(seated());
       return true
    }
    function tick(dt){
       const other=Trips.together(s);
       ride.elapsed+=dt;
       if(host&&ride.phase<=2&&slot===1){
          const peer=Trips.peer();
          if(peer?.kind==='car104'&&peer.driver&&peer.from===a.index&&peer.seat===0&&peer.id!==s.token){
             Trips.leave(true,landing(a,slot)||s.origin);toast('同伴已叫到车，发车后按 Y 入座');return
          }
       }
       if(!host){
          if(other?.done&&other.mode===5&&other.age>(other.split?3.72:1.83)){finish();return}
          if(!other&&ride.phase===5&&exiting){
             if(ride.elapsed>=duration()){finish();return}
             path(alight+delayFor(slot)-ride.elapsed);return
          }
          if(other&&remotePose(other)){lost=0}
          else if((lost+=dt)>.95){
             const dest=ride.phase>=4?ride.to:a;
             Trips.leave(true,landing(dest,slot)||platform||s.origin);
             toast('同伴离开，已在安全站台结束同乘');return
          }
          status('同乘 · '+ride.to.name,ride.ask?'已预约下车':phases[ride.phase]+' · C 换视角');return
       }
       if(ride.phase===0){
          // Move along the clear part of the kerb first. Never start a
          // vehicle with the passenger still on the near side of its door.
          if(platform&&approach<1){
             const span=max(.01,measured(start,platform));
             approach=min(1,approach+dt*2.95/span);
             const u=ease(approach),x=start.x+u*(platform.x-start.x),z=start.z+u*(platform.z-start.z);
             if(typeof surfaceAt==='function'){
                const y=surfaceAt(x,z,P.y);
                if(abs(y-P.y)>.34||solidAtFoot(x,z,y,.27,1.83)){
                   Trips.leave(true,s.origin);toast('请走到路缘标记旁，避开障碍再上车');return
                }
                P.y=y
             }
             P.x=x;P.z=z;P.yaw=start.yaw+u*Math.atan2(sin(a.yaw-start.yaw),cos(a.yaw-start.yaw));
             if(approach<1){status('走到乘车点','在步道上候车');return}
          }
          if(!ride.car){
             const pick=next(a);
             if(!pick.car){status('候车 · '+a.label,'等候下一辆琥珀车到站');return}
             ride.car=pick.car;lock(ride.car,a)
          }
          const c=ride.car;
          if(c.park104!==a){
             const d=onApproach(c,a);
             if(!Number.isFinite(d)||c.loop!==a.loop){release(c);ride.car=null;return}
             status('已叫车 · 还有 '+Math.ceil(d)+' 米',c.reason==='signal'?'司机在等绿灯':'前往'+ride.to.name+' · 到站后自动上车');return
          }
          c.door104=c.hold104=true;
          if(c.open104<.995||doorBlocked(c)){status('靠站 · 等待车门打开','请稍候');return}
          platform=landing(a,slot);
          if(!platform){status('等候上车','步道有人，请稍候');return}
          change(1);ride.seated=true
       }
       const c=ride.car;
       if(ride.phase===1){
          path(ride.elapsed);status('右侧上车','跨过门槛，坐到后排');
          if(ride.elapsed>=1.89)change(2)
       }else if(ride.phase===2){
          setTravel(seated());
          c.door104=doorBlocked(c);c.pause104=0;
          status(c.door104?'车门旁有人':'车门关闭中','前往'+ride.to.name);
          if(!c.door104&&c.open104<.002){a.boards104=(a.boards104||0)+1;release(c);lock(c,ride.to);change(3)}
       }else if(ride.phase===3){
          if(other?.hold&&!ride.peerAsked){ride.peerAsked=true;request()}
          setTravel(seated());
          const pace=c.reason==='signal'?'红灯停车':c.reason==='queue'?'跟车缓行':c.reason==='yield'?'礼让通行':
             c.park104?'中途停靠':Math.round(c.vel*3.6)+' 公里/时';
          status('前往'+ride.to.name,pace+' · 拖动环顾 · C 换视角');
          if(c.park104===ride.to){c.hold104=c.door104=true;change(4)}
       }else if(ride.phase===4){
          setTravel(seated());c.hold104=c.door104=true;
          status('已停稳 · '+ride.to.label,'确认步道安全后开门下车');
          if(c.open104>=.995&&!doorBlocked(c)&&(exiting=landing(ride.to,slot))){ride.split=!!other;boarding=1;change(5)}
       }else{
          if(doorBlocked(c)||!landing(ride.to,slot)){
             ride.elapsed-=dt;status('等待步道空出','车门保持开启');return
          }
          path(alight+delayFor(slot)-ride.elapsed);status('下车 · '+ride.to.name,'从右侧走上步道');
          if(ride.elapsed>=duration())finish()
       }
    }
    // Save local joints, not world-space skin vertices. The same fold
    // is evaluated backwards on departure and on a cancelled boarding.
    const crouched=Array.from({length:17},()=>({p:new V(),q:new T.Quaternion()}));
    function settle(m,c,t,w,i){
       const count=m.bones.length;
       for(let j=0;j<=count;j++){
          const bone=j<count?m.bones[j]:m.root,k=crouched[j];
          k.p.copy(bone.position);k.q.copy(bone.quaternion)
       }
       passenger(m,t,c,i);
       const root=crouched[count];
       // The root has already travelled along the last piece of the
       // walking path. Transfer its height to the actual scaled pelvis.
       const target=seatPose(c,i);
       root.p.x+=w*(m.root.position.x-target.x);
       root.p.y+=w*(m.root.position.y-target.y);
       root.p.z+=w*(m.root.position.z-target.z);
       m.root.position.copy(root.p);
       m.root.quaternion.slerp(root.q,1-w);
       for(let j=0;j<count;j++){
          const bone=m.bones[j],k=crouched[j];
          bone.position.lerp(k.p,1-w);bone.quaternion.slerp(k.q,1-w)
       }
    }
    const footJoints=[7,8,9,13,14,15];
    const steps=[{y:0,z:0},{y:0,z:0}];
    function body(m,t,c,i,pose,fold){
       if(fold<1){
          m.root.visible=true;
          m.root.position.set(pose.x,pose.y,pose.z);m.root.rotation.set(0,PI-pose.yaw,0,'YXZ');
          m.pose(t,1.1*ease(fold/.118),false,'');
          const crouch=ease((fold-.14)/.25);
          // Duck before the jamb, not after the crown has passed
          // through the grip. The planted ankles are solved below.
          const duck=ease((fold-.239)/.092)*(1-ease((fold-.597)/.168));
          m.bones[0].position.y-=.251*crouch+.087*duck;
          m.bones[1].rotation.x+=.317*crouch+.246*duck;
          m.bones[2].rotation.x+=.098*duck;
          for(const j of [4,10]){
             m.bones[j].rotation.x-=.274*duck;
             m.bones[j+1].rotation.x-=.346*duck
          }
          for(const j of [7,13]){
             m.bones[j].rotation.x-=.86*crouch;
             m.bones[j+1].rotation.x+=1.61*crouch;
             m.bones[j+2].rotation.x-=.75*crouch
          }
          const w=ease((fold-.683)/.317);
          if(w>0)settle(m,c,t,w,i);
          // The leading shoe lifts while the pelvis is still outside.
          // Keep the trailing shoe on the kerb, then clear the rocker
          // with its toe before either ankle settles onto the carpet.
          // All keys run on the reversible boarding path, not wall time.
          if(fold>.152&&CabinCrew10.feet){
             for(const j of footJoints)crouched[j].q.copy(m.bones[j].quaternion);
             const reach=ease((fold-.152)/.091);
             const heel=seats[i].floor-(m.scale>1?.008:.003)+.005*(1-ease((fold-.714)/.124));
             const stride=.149+.242*ease((fold-.75)/.25);
             const u=m.root.position.x-c.x,v=m.root.position.z-c.z;
             const floor=c.y-(u*c.tx+v*c.tz)*(c.pitch||0)+(u*c.tz-v*c.tx)*(c.roll||0);
             const base=floor-m.root.position.y-m.bones[0].position.y*m.scale;
             // Hold each support foot in vehicle space as the hips
             // cross the rail. Both feet meet their respective surfaces
             // before transferring weight to the other leg.
             const side=u*c.tz-v*c.tx,release=ease((fold-.469)/.081);
             const weight=ease((fold-.172)/.071)*(1-release);
             for(let k=0;k<2;k++){
                const ankle=steps[k],lift=ease((fold-(k?.344:.207))/(k?.061:.07));
                const apex=ease((fold-(k?.342:.207))/.059)*(1-ease((fold-(k?.417:.298))/.052));
                const move=ease((fold-(k?.387:.245))/(k?.097:.108));
                const toe=(k?-1.28:-1.42)*(1-move)+(k?-.622:-.656)*move;
                ankle.y=base+.036+(heel-.036)*lift+.044*apex;
                ankle.z=stride*(1-weight)+(toe-side)*weight
             }
             CabinCrew10.feet(m,base+heel,stride,false,steps);
             for(const j of footJoints)m.bones[j].quaternion.slerp(crouched[j].q,1-reach)
          }
       }else passenger(m,t,c,i)
    }
    s.cast=t=>{
       const c=ride.car,m=partnerModels[slot];
       if(!c||!ride.phase){m.root.visible=false;return}
       const transition=ride.phase===1||ride.phase===5;
       if(ride.phase!==3||ride.view===2)body(m,t,c,slot,P,transition?boarding:1);
       else m.root.visible=false;
       if(Trips.together(s)){
          const other=1-slot;
          if(ride.phase===5&&ride.split){
             const edge=describe(ride.to,other?.83:-.51);
             const pose=crossing(alight+delayFor(other)-ride.elapsed,other,edge);
             body(partnerModels[other],t,c,other,pose,pose.fold)
          }else passenger(partnerModels[other],t,c,other)
       }
    };
    s.buttons=[
       ['KeyC',()=>['看侧窗','看车外','回后座'][ride.view],()=>{ride.view=(ride.view+1)%3;s.pan=s.tilt=0}],
       ['KeyF','留影',()=>Trips.snapshot('琥珀电召 · '+ride.to.name)],
       ['KeyE',()=>!ride.phase?'取消候车':ride.phase>=4?'下车中':'下一站下车',request,'main']
    ];
    s.net=()=>{
       const c=ride.car;
       return {from:a.index,to:ride.to.index,driver:+host,route:index.get(c?.loop),slot:c?.id,seat:slot,mode:ride.phase,
         d:c?.d,speed:c?.vel,sync:Trips.clock(),age:ride.elapsed,u:c?.open104,brake:+!!c?.brake,sign:c?.indicator,
         ready:+ride.seated,hold:+!!ride.ask,split:+!!ride.split,done:+(!host||ride.phase!==3)}
    };
    s.enter=()=>{if(guest)remotePose(guest);else tick(0)};
    s.tick=tick;s.lens=camera;s.requestStop104=request;
    s.exit=()=>landing(ride.phase>=4?ride.to:last,slot)||platform||s.origin;
    s.free=()=>{
       if(host)release(ride.car);
       else{if(mirror)mirror.remote104=false;mirror=remote=null}
       partnerModels[slot].root.visible=false;state.speed=0
    };
    return Trips.begin(s)
 }
 function canJoin(p){
    const l=loops[p?.route];
    return !!(p?.kind==='car104'&&p.id>0&&p.driver&&p.ready&&!p.done&&p.mode===3&&
       taxis.has(p.slot)&&l&&Number.isFinite(p.d)&&p.d>=0&&p.d<=l.length&&
       stops[p.from]&&stops[p.to]&&p.seat!==state.seat&&p.id!==Trips.active?.token)
 }
 Trips.receivers.car104=p=>{
    if(!canJoin(p))return false;
    return board(stops[p.from],stops[p.to],p)
 };
 return {root,stops,loops,taxis,byId,byTown,seats,nearest,menu,places,landing,next,board,destinations,doorBlocked,canJoin,courts,status104,
    get remote(){return remote}}
})();
partial9.car104=Car104;
