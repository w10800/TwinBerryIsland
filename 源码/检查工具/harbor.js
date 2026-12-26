(()=>{
 // All checks run on an isolated browser copy. No tickets are bought,
 // albums written, or room updates sent by the geometric tests.
 const prior={p:{...P},time:state.time,seat:state.seat,peer:state.peer,joined:state.joined,
  started:state.started,clock:Trips.clock,enabled:sound.enabled,store:Trips.store};
 if(Trips.active)Trips.leave(true);
 if(state.modal)closeSheet();
 try{
  state.joined=false;state.peer=null;state.started=true;sound.enabled=false;
  Trips.clock=()=>state.time;Trips.store=()=>{};
  const routes=JSON.parse((()=>{
 let visits=[],failed=[],checks=0;
 const h=Harbor9,test=(b,label,info=0)=>{checks++;if(!b)failed.push([label,info])};
 sound.enabled=false;state.started=true;state.modal='';if(Trips.active)Trips.leave(true);
 for(let seat of [0,1]){
  state.seat=seat;state.peer=null;
  for(let id of atlasOrder.filter(s=>s.startsWith('harbor'))){
   let a=warpSite(id);if(!a){test(false,'no landing '+id);continue}
   warpTo(id);for(let n=0;n<60;n++)seek(.016);discover();
   let moved=Math.hypot(P.x-a.x,P.z-a.z,P.y-a.y);
   test(moved<.15&&!blocked(P.x,P.z,P.y),'standing '+id,moved);
   test(!!state.nearest,'action '+id);visits.push([seat,id,...['x','y','z'].map(k=>+P[k].toFixed(3)),!!state.nearest,state.nearest?.label])
  }
 }
 const lines=[];
 for(let r of h.routes){
  let minD=1e5,hitCount=0,first=null;
  let prev=null,dmax=0,rot=0;
  for(let from of [r.a,r.b]){
   prev=null;
   for(let j=0;j<=500;j++){
     const p=h.pose(r,j/500,from,0);
     if(prev){dmax=max(dmax,hypot(p.x-prev.x,p.z-prev.z));rot=max(rot,abs(shortAngle(p.yaw-prev.yaw)))}
     prev=p;
     for(let dx=-3.14;dx<3.2;dx+=1.57)for(let dz=-8.81;dz<8.82;dz+=2.2025){
       let x=p.x+dx*cos(p.yaw)-dz*sin(p.yaw),z=p.z+dx*sin(p.yaw)+dz*cos(p.yaw);
       minD=min(minD,coast(x,z));
       for(let w of walls.get(locKey(x,z))||[])if(w.top>-.94&&w.bottom<6.35&&hit(w,x,z,.153)){
         hitCount++;first=first||[j,x,z,w.kind,w.x,w.z,w.top,w.bottom]
       }
     }
   }
  }
  test(minD>9,'clear water',minD);test(!hitCount,'wall',first);test(rot<.042,'angle',rot);
  lines.push([r.a,r.b,Math.round(r.length),r.duration,minD,hitCount,first,dmax,rot]);
 }
 const runs=[];
 for(let i=0;i<3;i++){
  let p=h.piers[i],at=(x,z)=>[p.x+cos(p.yaw)*x-sin(p.yaw)*z,p.z+sin(p.yaw)*x+cos(p.yaw)*z];
  for(let d of [-1,1]){
   place(...at(0,d<0?(i===2?43:12):-p.len+3.2),p.yaw+(d<0?0:PI),0,1.68);
   let prev,stuck=0,end=d<0?p.len-2:i===2?42:11;
   keys.add('KeyW');
   for(let j=0;j<1200;j++){
      let old={...P};seek(.016);if(hypot(P.x-old.x,P.z-old.z)<.001)stuck++;else stuck=0;
      if(stuck>=4||((P.z-p.z)*cos(p.yaw)-(P.x-p.x)*sin(p.yaw))*d>=end)break
   }
   clearKeys();let pos=(P.z-p.z)*cos(p.yaw)-(P.x-p.x)*sin(p.yaw);
   test(pos*d>=end-.2,'walk '+p.id+' '+d,[P.x,P.z,pos,end]);
   runs.push([p.id,d,+pos.toFixed(2),+P.y.toFixed(3)]);
  }
 }
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j)for(let mode=0;mode<4;mode++){
   warpTo(h.piers[i].id);let ride=h.sail(i,j);
   for(let step=0;step<900&&Trips.active;step++){
     state.time+=.04;Trips.tick(.04);Trips.cast(state.time,.04);
     if(step===70&&mode===1)Trips.leave();
     if(step===170&&mode===2)Trips.press('KeyQ');
     if(step===185&&mode===3)Trips.press('KeyE')
   }
   test(!Trips.active,'exit '+i+j+' '+mode);
   for(let n=0;n<10;n++){seek(.041);state.time+=.041;Trips.cast(state.time,.041)}
   test(!blocked(P.x,P.z,P.y),'blocked '+i+j+' '+mode,[P.x,P.y,P.z]);
   if(mode===2)test(state.swim,'water '+i+j,[P.x,P.y,P.z]);
   else test(rangeOf(h.piers[mode===1?i:j])<5,'pier '+i+j+' '+mode,[P.x,P.y,P.z])
 }
 return JSON.stringify({checks,visits,lines,runs,failed});
})());
  const cay=JSON.parse((()=>{
 const checks=[],failed=[],report=[];
 const ok=(v,tag,info=null)=>{checks.push(tag);if(!v)failed.push([tag,info])};
 const f=x=>+x.toFixed(3);
 const here=()=>[f(P.x),f(P.y),f(P.z)];
 state.ride=null;state.joined=false;state.peer=null;state.started=true;state.modal='';state.seat=0;
 if(Trips.active)Trips.leave(true);clearKeys();sound.enabled=false;
 function update(sec,cast=true){
   for(let j=0;j<Math.round(sec*30);j++){
    state.time+=1/30;if(Trips.active)Trips.tick(1/30);else seek(1/30);
    if(cast)moveView(state.time,1/30)
   }
   if(cast){moveView(state.time,1/30);Trips.cast(state.time,1/30)}
   discover()
 }
 function walk(path,tag=''){
   let n=0;
   for(let [x,z,y] of path){
     let d=hypot(P.x-x,P.z-z);if(d<.09)continue;
     P.yaw=bearing(x,z);keys.add('KeyW');let stuck=0;
     for(let j=0;j<Math.ceil(120*(d/7+.89));j++){
       const a={...P};seek(1/120);
       if(hypot(x-P.x,z-P.z)<.056)break;
       if(hypot(P.x-a.x,P.z-a.z)<.002)stuck++;else stuck=0;
       if(stuck>7)break
     }
     clearKeys();stopMotion();let err=hypot(x-P.x,z-P.z);
     let dx=P.x+.094*sin(P.yaw),dz=P.z-.094*cos(P.yaw),at=solidAtFoot(dx,dz,P.y);
     ok(err<.208&&!blocked(P.x,P.z,P.y)&&abs(P.y-y)<.281,tag+':'+n,[here(),x,z,y,at?.kind,at?.x,at?.z]);
     if(err>.208)break;
     n++
   }
   report.push([tag,n,path.length,here()])
 }
 const lab=[[-1,-793],[0,-803],[-5,-809.5],[-10,-816],[-18,-823.5],[-26,-831],[-28,-843],[-28,-854.484],[-24.449,-855.154],[-24.449,-871],[-28,-877],[-32.5,-889.5],[-37,-902],[-42,-915],[-47,-928],[-43,-947],[-36.5,-954],[-30,-961],[-23.5,-974.5],[-17,-988],[-17,-1010],[-25.5,-1026],[-34,-1042],[-37,-1055.5],[-40,-1069],[-40,-1087.374]].map(([x,z])=>[x,z,1.68]);
 warpTo('harborCay');walk(lab,'into-cay');walk(lab.slice().reverse(),'from-cay');
 warpTo('harborLift');discover();interact();
 ok(Trips.active?.kind==='cayLift','board lift');update(4.54);
 ok(P.y>6&&P.y<18,'ascending',here());update(5);
 ok(!Trips.active&&abs(P.y-20.68)<.09&&!blocked(P.x,P.z,P.y),'gallery',here());
 const gallery=[[0,7.626],[2.34,7.371],[4.751,5.448],[5.85,1.169],[5.391,-1.944],[3.528,-4.191],[0,-5.534]];
 const side=k=>gallery.map(([x,z])=>[-40+k*x,-1095+z,20.68]);
 walk(side(-1),'west');walk(side(1).reverse(),'east');
 discover();interact();ok(Trips.active?.kind==='cayLift','return lift',state.nearest?.label);
 update(1.5);Trips.press('KeyE');update(.16);
 ok(abs(P.y-1.68)<.09&&!blocked(P.x,P.z,P.y),'lift return',here());
 for(let r of [4.813,5.45,6.271,7.841]){
   let unsafe=[];
   for(let i=0;i<=480;i++){
    const a=i/480*TAU,x=-40+sin(a)*r,z=-1095+cos(a)*r;
    if(solidAtFoot(x,z,20.68,.254,1.81,false))continue;
    let h=supportAt(x,z,20.68);
    if(abs(h-20.68)>.04)unsafe.push([i,f(h)])
   }
   ok(!unsafe.length,'balcony floor at '+r,unsafe.slice(0,3))
 }
 const saved={book:JSON.stringify(Trips.book),snap:Trips.snapshot};let photos=[];
 Trips.snapshot=(label,cb)=>{photos.push(label);cb?.('')};
 delete Trips.book.cayWhale;
 try{
   Trips.play('harborLab');update(.12);
   let s=Trips.active;
   ok(s?.kind==='cayEcho','echo session');scene.updateMatrixWorld();
   for(let [a,r] of [[-33,75],[27,122],[-11,172]]){
     let u=(353+1.901*r*sin(a*rad))/1120,v=1-(501-1.901*r*cos(a*rad))/556;
     const q=new V(-28+(u-.5)*4.489,3.923+(v-.5)*2.226,-862.063).project(cam);
     s.tap(q.x,q.y);update(.13);
     ok(abs(q.x)<1&&abs(q.y)<1&&s.hit,'tap sonar '+a,[q.toArray().map(f),s.a,s.r]);
     Trips.press('KeyE');update(.13)
   }
   ok(s.done&&Trips.book.cayEcho,'sonar log');
   Trips.press('KeyE');update(.31);s=Trips.active;
   ok(s.kind==='cayWatch','move to tower');
   Trips.press('KeyQ');ok(s.follow,'follow');
   for(let [j,at] of [3.34,14.05,25.72].entries()){
     update(at-s.phase);Trips.press('KeyE');update(.07);ok((s.shots&(1<<j))>0,'whale stage '+j,[s.phase,s.a,s.e,s.shots]);
   }
   ok(s.done&&s.shots===7&&Trips.book.cayWhale===7&&photos.length===3,'field log',[s.shots,photos]);
   Trips.press('KeyE');update(.148);ok(!Trips.active&&abs(P.y-20.68)<.047,'scope release',here());
   Trips.play('harborWatch');update(.16);Trips.press('Space');let before=Trips.active.phase;update(1.04);
   ok(Trips.active.phase-before<.436,'slow motion');Trips.press('KeyC');ok(Trips.active.zoom===2,'zoom');
   Trips.leave(true);ok(!$('hud').querySelector('[style*="closest-side"]'),'reticle cleanup');
 }finally{
   if(Trips.active)Trips.leave(true);
   for(let key of Object.keys(Trips.book))delete Trips.book[key];
   Object.assign(Trips.book,JSON.parse(saved.book));Trips.store();Trips.snapshot=saved.snap
 }
 return JSON.stringify({checks:checks.length,report,photos,failed})
})());
  return JSON.stringify({cases:routes.checks+cay.checks,failed:[...routes.failed,...cay.failed],
    routes:routes.lines.map(([a,b,metres,seconds,minClearance])=>({a,b,metres,seconds,minClearance})),
    observations:cay.photos})
 }finally{
  if(Trips.active)Trips.leave(true);
  if(state.modal)closeSheet();
  const {p}=prior;place(p.x,p.z,p.yaw,p.pitch,p.y);
  state.time=prior.time;state.seat=prior.seat;state.peer=prior.peer;
  state.joined=prior.joined;state.started=prior.started;sound.enabled=prior.enabled;
  Trips.clock=prior.clock;Trips.store=prior.store;clearKeys()
 }
})()
