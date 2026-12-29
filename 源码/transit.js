// Electric shuttles follow the same centre lines as the road surface.
// At a junction, enter and exit in the correct lane, joined by a fillet.
// Positions, steering, camera and the live vehicle body share one curve.
const Transit9=(()=>{
 const {byId:lines,junctions,stops}=Roads9;
 const group=R8.group('双莓岛 · 观光接驳');
 const timetable=[
   ['west1','岚谷山门','列车与上山步道'],['west4','温泉花园','沿南侧入口到岩木温泉旅馆'],
   ['main1','海湾银行','银行、邮件和旅行服务'],['hub1','海风客运港','快船往燕尾洲和蓝莓西码头'],
   ['hub2','双莓医院','门诊、药房和康复服务'],['hub3','旅客中心','行李寄存与邮局'],
   ['hub4','迎宾湾','沿步桥回月牙湾'],['main2','潮汐商场','购物、鲜市、面包和咖啡'],
   ['shop2','帆影商街','岛民店铺和手工艺品'],['hotel2','海镜酒店','海景客房与天际酒廊'],
   ['east4','榕荫里西','邻里生活和样板间'],['east7','贝帆海滩','沿步道往海岸俱乐部'],
   ['east8','榕荫里南','蓝莓岛合院区'],['harbor1','蓝莓西码头','往中央港和海洋自然站'],
   ['house2','风铃庭院','岛民自建住宅区'],['factory2','双莓工坊','果品与工艺品生产区'],
   ['factory1','风车果丘','往北走到果园和农贸集市']
 ];
 const stations=[],graph=new Map(),areas=new Map(),memo=new Map();
 const mark=(line,vertex)=>{
    if(!areas.has(line))areas.set(line,[]);
    areas.get(line).push({...vertex,d:lines[line].closest(vertex.x,vertex.z)});
    graph.set(vertex.id,[])
 };
 for(let [i,q] of junctions.entries()){
   let node={x:q.x,z:q.z,q,id:'cross'+i};mark(q.ns,node);mark(q.ew,node)
 }
 setFrame();
 for(let [i,[id,title,desc]] of timetable.entries()){
   let a=stops.find(q=>q.id===id);if(!a)continue;
   const line=lines[a.line];
   const direction=['hub1','hub2','main2','east8','hotel2','harbor1','west4','factory2'].includes(a.id)?-1:1;
   let offset=direction*(a.half-.616);
   const pad=line.at(a.d,offset);
   Roads9.platform?.(a,direction);
   const angle=Math.atan2(direction*pad.tz,-direction*pad.tx);
   const o=R8.group('站台 · '+title,group,pad.x,pad.y,pad.z,angle);
   const north=i>12,hue=+north;
   const names=(north?timetable.slice(13):timetable.slice(0,13)).map(q=>q[1]);
   const stop=Shuttle9.stop(o,title,a.line==='main'?'TWIN BERRY   /   CENTRAL':north?'BLUEBERRY   /   NORTH':'TWIN BERRY   /   COAST',
     {stations:names,index:names.indexOf(title),line:north?'T2':'T1',accentIndex:hue});
   for(let [u,v,w,d,yaw,b,h,k] of stop.boxes)bodyAt(pad.x+u*cos(angle)+v*sin(angle),pad.z-u*sin(angle)+v*cos(angle),w,d,b+pad.y,h+pad.y,k,yaw+angle/rad);
   const entry=line.at(a.d,offset-direction*.794),key='bus'+id;
   const opposite=line.at(a.d,-direction*5.471);
   const s={...a,num:i,title,desc,angle,key,entry,opposite,dir:direction,stop};
   mark(a.line,s);stations.push(s);
   Trips.point(key,'接驳 · '+title,entry.x,entry.y,entry.z,Math.atan2(-sin(angle),cos(angle)),.03,desc,4.6);
   const act=()=>Life9.open('shuttle',i);
   R8.action(entry.x,entry.y,entry.z,3.66,'免费乘车 · '+title,act,()=>abs(P.y-entry.y)<1,.61);
   R8.action(opposite.x,opposite.y,opposite.z,1.852,'免费乘车 · '+title,act,()=>abs(P.y-opposite.y)<1,.61);
   Trips.shortcuts[key]=act;
   recorded.lamps.push([pad.x,pad.y+2.69,pad.z])
 }
 for(let [name,nodes] of areas){
    nodes.sort((a,b)=>a.d-b.d);
    for(let i=1;i<nodes.length;i++){
      const a=nodes[i-1],b=nodes[i];
      graph.get(a.id).push({name,from:a,to:b,dir:1,weight:b.d-a.d});
      graph.get(b.id).push({name,from:b,to:a,dir:-1,weight:b.d-a.d})
    }
 }
 function shortest(a,b){
   const cost=new Map([[a.id,0]]),prior=new Map(),pending=new Set(graph.keys());
   while(pending.size){
     let node=null,low=Infinity;
     for(const k of pending){
       const m=cost.get(k)??Infinity;
       if(m<low){node=k;low=m}
     }
     if(!node||node===b.id)break;
     pending.delete(node);
     for(const link of graph.get(node)){
      const k=link.to.id,v=low+link.weight;
      if(pending.has(k)&&v<(cost.get(k)??Infinity)){cost.set(k,v);prior.set(k,link)}
     }
   }
   if(!prior.has(b.id))return [];
   let links=[],k=b.id;
   while(k!==a.id){
     const step=prior.get(k);links.unshift({...step});k=step.from.id
   }
   for(let i=links.length-1;i>0;i--)if(links[i-1].name===links[i].name&&!links[i].from.q?.circle){
     links[i-1].to=links[i].to;links[i-1].weight+=links[i].weight;links.splice(i,1)
   }
   return links
 }
 // Geometric tangent stations are shared with the painted circulation
 // lanes. Keep these vertices even on a through service.
 function connector(e,next){
   const q=e.to.q;
   const a=lines[e.name].at(e.to.d),b=lines[next.name].at(next.from.d);
   if(q.circle){
      const pts=Roads9.orbit(q,e.dir*a.tx,e.dir*a.tz,next.dir*b.tx,next.dir*b.tz);
      return {inset:q.circle.reach,outset:q.circle.reach,pts,circle:true}
   }
   const inset=min(9.7,e.weight*.362),outset=min(9.7,next.weight*.362);
   const start=position(e,e.weight-inset),target=position(next,outset);
   const f=position(e,e.weight),g=position(next,0);
   const control=new V(f.x+g.x-q.x,(f.y+g.y)/2,f.z+g.z-q.z);
   return {inset,outset,pts:new T.QuadraticBezierCurve3(start,control,target).getPoints(14)}
 }
 function position(leg,d){
   // Pull up parallel to the kerb on the service's own side. A bus
   // at rest leaves a 25 cm door gap instead of stopping in traffic.
   const remaining=min(leg.from.q?Infinity:d,leg.to.q?Infinity:leg.weight-d);
   const lane=3.53-1.39*R8.smooth(2.4,17.2,remaining);
   const p=lines[leg.name].at(leg.from.d+leg.dir*d,lane*leg.dir);
   return new V(p.x,p.y+.008,p.z)
 }
 // A bounded longitudinal acceleration at every approach and departure.
 // The distance clock is shared by ambient traffic, passengers and peers.
 function schedule(length,slow){
   const cap=12.8,rate=3.27,segments=[];
   let duration=0,d=0,v=0;
   function leg(l,a){
      if(l<1e-7)return;
      const speed=sqrt(max(0,v*v+2*a*l)),t=2*l/(v+speed);
      segments.push({d,v,a,start:duration,end:duration+t});
      d+=l;v=speed;duration+=t
   }
   function run(end,speed){
      const len=end-d,peak=min(cap,sqrt(rate*len+.5*(v*v+speed*speed)));
      const rise=(peak*peak-v*v)/(2*rate),fall=(peak*peak-speed*speed)/(2*rate);
      leg(rise,rate);leg(len-rise-fall,0);leg(fall,-rate);
      v=speed;d=end
   }
   for(const a of slow){
      run(a.a,a.ring?3.41:3.92);leg(a.b-d,0)
   }
   run(length,0);
   const meters=time=>{
      if(time<=0)return 0;
      for(const l of segments)if(time<l.end){
         const t=time-l.start;
         return min(length,l.d+t*(l.v+t*.5*l.a))
      }
      return length
   };
   return {duration,meters,speed:cap}
 }
 // Offset lanes have different lengths on the inner and outer arcs.
 // Share the same chord samples with the trip planner, once per arm.
 const runs=new Map();
 function roadLength(e,start,end){
    const key=[e.name,e.dir,e.from.id,e.to.id,start,end].join('/');
    if(runs.has(key))return runs.get(key);
    const n=Math.ceil((end-start)/2.8);
    let p=position(e,start),l=0;
    for(let j=1;j<=n;j++){
       const q=position(e,start+(end-start)*j/n);
       l+=q.distanceTo(p);p=q
    }
    runs.set(key,l);return l
 }
 function plan(a,b){
   const legs=shortest(a,b),slow=[];
   let length=0,from=0;
   for(let [i,e] of legs.entries()){
      const c=legs[i+1]?connector(e,legs[i+1]):null;
      length+=roadLength(e,from,e.weight-(c?.inset||0));
      if(!c)break;
      from=c.outset;
      const start=length;
      for(let j=1;j<c.pts.length;j++)length+=c.pts[j].distanceTo(c.pts[j-1]);
      slow.push({a:start,b:length,ring:c.circle})
   }
   return length?{length,duration:schedule(length,slow).duration}:{length:Infinity,duration:Infinity}
 }
 function trace(a,b){
   const k=a.id+'/'+b.id;if(memo.has(k))return memo.get(k);
   const legs=shortest(a,b);if(!legs.length)return null;
   const points=[],segments=[];
   const add=p=>{
      if(!points.length||points.at(-1).distanceTo(p)>.024)points.push(p)
   };
   let start=0;
   for(let [i,e] of legs.entries()){
      const next=legs[i+1],turn=next?connector(e,next):null;
      const end=e.weight-(turn?.inset||0),n=Math.ceil((end-start)/2.8);
      for(let j=0;j<n;j++)add(position(e,start+(end-start)*j/n));
      add(position(e,end));
      if(turn){
         const a=points.length-1;
         for(const p of turn.pts)add(p);
         segments.push({a,b:points.length-1,ring:turn.circle});
         start=turn.outset
      }
   }
   const curve=new T.CatmullRomCurve3(points,false,'centripetal');
   const resolution=4;
   curve.arcLengthDivisions=(points.length-1)*resolution;
   const lengths=curve.getLengths(curve.arcLengthDivisions),length=lengths.at(-1);
   const slow=segments.map(s=>({a:lengths[s.a*resolution],b:lengths[s.b*resolution],ring:s.ring}));
   const {duration,meters,speed}=schedule(length,slow);
   const sample=d=>curve.getPointAt(clamp(d/length,0,1));
   const map=()=>{
      const line=[],add=(lo,hi,stride)=>{
         const n=Math.ceil((hi-lo)/stride);
         for(let j=0;j<n;j++){
            const p=sample(lo+(hi-lo)*j/n);line.push([p.x,p.z])
         }
      };
      let d=0;
      for(const seg of slow){add(d,seg.a,8);add(seg.a,seg.b,.811);d=seg.b}
      add(d,length,8);const p=sample(length);line.push([p.x,p.z]);
      return line
   };
   const yaw=d=>{const p=sample(d-.5),q=sample(d+.5);return Math.atan2(q.x-p.x,p.z-q.z)};
   function pose(d){
    const p=sample(d),dir=yaw(d);
    const steer=clamp(-shortAngle(yaw(d+2)-yaw(d-2))*.943,-.42,.42);
    return {x:p.x,y:p.y,z:p.z,yaw:dir,steer}
   }
   const route={a,b,length,duration,speed,pose,meters,curve,legs,slow,map};
   if(memo.size>24)memo.delete(memo.keys().next().value);
   memo.set(k,route);return route
 }
 const fleet=Array.from({length:3},(_,k)=>{
   const bus=Shuttle9.bus(group,k);
   bus.root.visible=false;
   return {bus,p:null,speed:0,last:-1,active:false}
 });
 function display(car,p,t,speed,name,brake=false){
   const {bus}=car;
   car.p=p;car.speed=speed;car.active=true;
   bus.root.visible=hypot(cam.position.x-p.x,cam.position.z-p.z)<624||car===fleet[0];
   bus.root.position.set(p.x,p.y,p.z);bus.root.rotation.y=PI-p.yaw;
   if(bus.root.visible)bus.update(t,speed,p.steer,brake,name);
   else bus.root.updateMatrix()
 }
 function remove(car){
   car.bus.root.visible=false;car.p=null;car.active=false;car.speed=0;car.bus.setView('exterior')
 }
 function touch(car,x,z,y,r=.31,h=bodyHeight,extra=0){
    const p=car.p;if(!p||y>p.y+2.72||y+h<p.y+.078||abs(x-p.x)>6+extra||abs(z-p.z)>6+extra)return false;
    const dx=x-p.x,dz=z-p.z;
    return abs(dx*cos(p.yaw)+dz*sin(p.yaw))<1.217+r&&abs(dx*sin(p.yaw)-dz*cos(p.yaw)-.5*extra)<3.307+r+.5*extra
 }
 function contact(x,z,y,r,h){return fleet.some(c=>touch(c,x,z,y,r,h))}
 function ceiling(x,z){
    for(const car of fleet)if(car.p&&abs(car.p.x-x)<7.9&&abs(car.p.z-z)<7.9)return car.p.y+3.8;
    return 0
 }
 const nearest=(x=P.x,z=P.z)=>stations.reduce((a,b)=>hypot(x-b.entry.x,z-b.entry.z)<hypot(x-a.entry.x,z-a.entry.z)?b:a);
 // Two circulating services use independent travel clocks and yield at
 // crossings. They re-enter at the other side of each terminal after a stop.
 const loops=[['main1','main2','west1','west4'],['east7','east4','hotel2','house2','factory2']];
 const drives=loops.map((x,i)=>{
  const ids=x.map(id=>stations.find(s=>s.id===id)).filter(Boolean);
  return {links:ids.map((a,i)=>trace(a,ids[(i+1)%ids.length])),k:0,age:i?6.3:1.73}
 });
 function traffic(t,dt){
  for(let [i,run] of drives.entries()){
   const car=fleet[i+1],route=run.links[run.k];
   if(!route)continue;
   const age=run.age-1.4,d=route.meters(age);
   const p=route.pose(d),speed=max(0,(d-route.meters(age-.12))/.12);
   const proposed={p};
   const waiting=!Trips.active?.isBus&&touch(proposed,P.x,P.z,P.y,.451,bodyHeight,1.35+speed*.285);
   const vehicle=fleet.some(a=>car!==a&&a.p&&touch(proposed,a.p.x,a.p.z,a.p.y,1.71,2.76,2.6+speed*.19));
   if(!waiting&&!vehicle)run.age+=dt*.765;
   if(run.age>route.duration+4.44){
     // Only change direction while the end bay is out of the foreground.
     if(hypot(cam.position.x-p.x,cam.position.z-p.z)>63){run.k=(run.k+1)%run.links.length;run.age=0;remove(car);continue}
     run.age=route.duration+4.44
   }
   if(fleet[0].p&&touch(fleet[0],p.x,p.z,p.y,1.473,2.67,4.08)){
     remove(car);continue
   }
   display(car,p,t,waiting||vehicle?0:speed*.765,route.b.title,waiting||vehicle||age>route.duration-2.27)
  }
 }
 function seated(car,seat,t,visible){
   const {p}=car;if(!p)return;
   const actor=partnerModels[seat],a=PI-p.yaw,u=seat===0?-.569:.569,v=seat===0?1.958:.063;
   const x=p.x+u*cos(a)+v*sin(a),z=p.z-u*sin(a)+v*cos(a);
   const y=p.y+.517;
   actor.root.visible=visible&&hypot(x-cam.position.x,y+1.12-cam.position.y,z-cam.position.z)>.54;
   if(!actor.root.visible)return;
   actor.root.position.set(x,y,z);actor.root.rotation.set(0,a,-.031*p.steer,'YXZ');
   actor.pose(t,0,false,'休息',-.027);
   for(let j of [7,13]){
     actor.bones[j].rotation.x=-1.34;actor.bones[j+1].rotation.x=1.35
   }
 }
 let observing=false;
 Trips.handlers.push(t=>{
   const other=Trips.peer(),car=fleet[0];
   if(Trips.active?.kind==='bus9'){observing=false;return}
   if(other?.kind!=='bus9'||other.done||!stations[other.from]||!stations[other.to]){
     if(observing)remove(car);
     observing=false;return
   }
   const route=trace(stations[other.from],stations[other.to]);
   if(!route)return;
   const age=Trips.clock()-other.start-.9,d=route.meters(age);
   const p=route.pose(d),v=(d-route.meters(age-.13))/.13;
   display(car,p,t,v,route.b.title,age>route.duration-2.9);observing=true;
   seated(car,1-state.seat,t,cam.position.distanceTo(car.bus.root.position)<53)
 });
 function ride(from,to,peer=null){
  if(!from||!to||from===to||state.full)return false;
  const route=trace(from,to);if(!route){toast('请在换乘站重新选一班车。');return false}
  const car=fleet[0],bus=car.bus;
  const start=peer?.start??Trips.clock();
  let last=0;
  const s={title:from.title+' → '+to.title,kind:'bus9',isBus:true,token:peer?.id,start,from,to,route,
    view:0,age:0,exit:from.key,done:false};
  const modes=['seat','right','aisle','driver','exterior'];
  const nextView=()=>{s.view=(s.view+1)%modes.length;s.pan=s.tilt=0;bus.setView(modes[s.view]);optics.reset()};
  function arrive(){
   if(s.done||Trips.active!==s)return;
   s.done=true;s.exit=to.key;Trips.leave(true,to.key);chime();
   toast('已到站 · '+to.title+'　'+to.desc,3.2)
  }
  s.buttons=[
   ['KeyC',()=>['侧窗','车厢','驾驶位','看外景','前排'][s.view],nextView],
   ['Space','拍照',()=>Trips.snapshot('接驳车 · '+to.title)],
   ['KeyE','直接到站',arrive,'main']
  ];
  s.tick=(dt,j)=>{
    s.pan=clamp(s.pan+j.h*dt*1.2,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-.74,.68);
    const age=max(0,Trips.clock()-start-.9);
    s.age=age;
    let d=route.meters(age);
    if(age>route.duration+.52){arrive();return}
    const p=route.pose(d),speed=dt>0&&last?min(14,max(0,(d-last)/dt)):0;last=d;
    if(!Number.isFinite(p.x+p.y+p.z)){Trips.leave(true,from.key);return}
    display(car,p,state.time,speed,to.title,age>route.duration-2.9);
    P.x=p.x;P.z=p.z;P.y=p.y+.426;P.yaw=p.yaw;P.pitch=-.13;
    Trips.status(Math.ceil(route.length-d)+' m　·　'+Math.round(speed*3.6)+' km/h','环顾沿线风景　·　C 切换机位　·　E 直接到站',d/route.length)
  };
  s.lens=()=>{
    if(!car.p)return;
    const mode=modes[s.view],p=car.p;
    if(mode==='exterior'){
     const target=route.pose(min(route.length,last+3)),a=p.yaw+s.pan;
     const d=10.42+2.12*sin(s.tilt);
     const h=4.816+4.02*s.tilt;
     Trips.gaze(new V(p.x-sin(a)*d,p.y+h,p.z+cos(a)*d),new V(target.x,p.y+1.18,target.z),56);
     return
    }
    const c=bus.cameras[mode];
    const angle=PI-p.yaw;
    Trips.camera(p.x+cos(angle)*c.x+sin(angle)*c.z,p.y+c.y,p.z-sin(angle)*c.x+cos(angle)*c.z,
     c.yaw-angle+s.pan,c.pitch+s.tilt,c.fov,-.029*p.steer)
  };
  s.cast=t=>{
    seated(car,state.seat,t,!['seat','right'].includes(modes[s.view]));
    if(Trips.together(s))seated(car,1-state.seat,t,true)
  };
  s.free=()=>{remove(car);state.speed=0};
  s.net=()=>({from:from.num,to:to.num,start:s.start,age:s.age,done:+s.done});
  Trips.begin(s);bus.setView('seat');s.tick(.016,{h:0,v:0});return true
 }
 Trips.receivers.bus9=p=>ride(stations[p.from],stations[p.to],p);
 game.tick(traffic);
 // The map asks for service costs before anyone has boarded. Survey the
 // road graph only, and construct the spline just for the chosen journey.
 function metres(a,b){
   return plan(a,b).length||Infinity
 }
 return {stations,trace,metres,plan,ride,contact,ceiling,nearest,group,fleet,traffic}
})();
partial9.road=Transit9;
