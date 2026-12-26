(()=>{
 const {stations,trace,ride,fleet}=Transit9;
 const failed=[],prior={...P},keep={time:state.time,peer:state.peer,seat:state.seat,started:state.started,clock:Trips.clock};
 let routes=0,points=0,cases=0;const clear=new Map();
 const ok=(yes,id,...detail)=>{cases++;if(!yes&&failed.length<15)failed.push([id,...detail])};
 const snapshot=fleet.map(q=>[q.p,q.active,q.bus.root.visible]);
 const total=stations.length;
 try{
  if(Trips.active)Trips.leave(true);
  if(state.modal)closeSheet();
  state.peer=null;state.started=true;Trips.clock=()=>state.time;
  for(const q of fleet)q.p=null;
  ok(total===17,'stations',total);
  for(const a of stations){
   for(let i=0;i<=1;i++){
    state.seat=i;warpTo(a.key);discover();
    ok(state.nearest?.label?.includes?.('乘车'),a.id+' station',i,P.x,P.z,String(state.nearest?.label).slice(0,48));
   }
   // Warping to a shelter advances the autonomous services once. Separate
   // the static road sweep from the live traffic test below.
   for(const q of fleet)q.p=null;
   for(const b of stations){
    if(a===b)continue;
    const route=trace(a,b);routes++;
    ok(!!route&&route.length>=25&&route.duration>3.1&&route.length<3100,'path',a.id,b.id);
    if(!route)continue;
    ok(abs(route.meters(route.duration)-route.length)<.01&&route.meters(-1)===0,'time',a.id,b.id);
    // Three overlapping circles include both overhangs and a half-width.
    let last=null;
    for(let i=0;i<route.length;i+=.94){
      const p=route.pose(i);points++;
      if(last&&hypot(last.x-p.x,last.z-p.z)>1.64)ok(false,'discontinuous',a.id,b.id,i,p);
      last=p;
      const key=Math.round(p.x*2)+'/'+Math.round(p.z*2)+'/'+Math.round(p.yaw*10);
      if(clear.has(key))continue;
      clear.set(key,true);
      for(const h of [-2.228,0,2.228]){
        const x=p.x+sin(p.yaw)*h,z=p.z-cos(p.yaw)*h,y=supportAt(x,z,p.y,1.212);
        const obj=solidAtFoot(x,z,max(y,p.y),1.215,2.665,false);
        if(obj||abs(y-p.y)>.269){
          ok(false,'vehicle',a.id,b.id,i,...[x,y,z,p.y].map(n=>+n.toFixed(3)),obj?.kind||obj,obj?.x,obj?.z);
          break
        }
      }
    }
   }
  }
  for(let i=0;i<total;i++){
    const a=stations[i],b=stations[(i+5)%total];state.seat=0;warpTo(a.key);
    const start=state.time;
    ok(ride(a,b)&&Trips.active?.kind==='bus9','board',a.id);
    const s=Trips.active;
    for(let j=0;j<5;j++){
      state.time=start+1+s.route.duration*(j+.1)/5;
      Trips.tick(.04);Trips.lens(state.time,.04);
      ok([P.x,P.y,P.z,cam.position.x,cam.position.y,cam.position.z,cam.fov].every(Number.isFinite),'view',a.id,j);
      ok(Trips.net()?.to===b.num&&Trips.net()?.from===a.num,'network',a.id,j);
      Trips.press('KeyC')
    }
    if(i%2)Trips.press('KeyE');else{state.time=start+s.route.duration+1.62;Trips.tick(.04)}
    ok(!Trips.active&&rangeOf(b.entry)<2.5&&!blocked(P.x,P.z,P.y),'arrival',b.id)
  }
  Transit9.traffic(state.time,.14);
  for(const bus of fleet.slice(1)){
    const p=bus.p;ok(!!p&&Transit9.contact(p.x,p.z,p.y,.266,1.82),'physical bus');
    if(!p)continue;
    ok(!Transit9.contact(p.x+5.7*cos(p.yaw),p.z+5.7*sin(p.yaw),p.y,.266,1.82),'free sidewalk')
  }
  ok(routes===total*(total-1)&&points>1e5,'coverage',routes,points)
 }finally{
   if(Trips.active)Trips.leave(true);
   Trips.clock=keep.clock;Object.assign(state,{time:keep.time,peer:keep.peer,seat:keep.seat,started:keep.started});
   place(prior.x,prior.z,prior.yaw,prior.pitch,prior.y);
   fleet.forEach((c,i)=>{[c.p,c.active,c.bus.root.visible]=snapshot[i]})
 }
 return JSON.stringify({cases:cases+points,points,routes,failed})
})()
