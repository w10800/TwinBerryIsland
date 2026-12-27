(()=>{
 // Injectable in an idle game. No screenshot, network or save calls.
 const K=Karst10,{stops,route}=K,failed=[],walk=[],rides=[],checks=new Set(),shown=[];
 const old={p:{...P},seat:state.seat,peer:state.peer,joined:state.joined,time:state.time,started:state.started,audio:sound.enabled,nav:state.nav};
 let cases=0;
 const fmt=n=>+n.toFixed(3),where=()=>[P.x,P.y,P.z].map(fmt);
 const assert=(cond,tag,...args)=>{cases++;if(!cond&&!checks.has(tag)){checks.add(tag);failed.push([tag,...args])}};
 function walkLine(o,reverse,dt,sprint){
   const x=reverse?0:o.end+2.376,to=reverse?o.end+2.376:0;
   let p=o.at(x,0,0),goal=o.at(to,0,0);
   place(p.x,p.z,0,0,surfaceAt(p.x,p.z,o.h));P.yaw=bearing(goal.x,goal.z);
   keys.add('KeyW');if(sprint)keys.add('ShiftLeft');
   let n=0,last=P.y,highest=0;
   for(let j=0;j<9/dt;j++){
     const d=hypot(P.x-goal.x,P.z-goal.z);
     if(d<.1)break;
     seek(min(dt,d/(sprint?pace.sprint:pace.walk)));
     n++;highest=max(highest,abs(P.y-last));last=P.y
   }
   clearKeys();stopMotion();
   const dist=hypot(P.x-goal.x,P.z-goal.z),x1=P.x+.166*sin(P.yaw),z1=P.z-.166*cos(P.yaw),obs=solidAtFoot(x1,z1,supportAt(x1,z1,P.y));
   assert(dist<.191&&highest<.426&&!blocked(P.x,P.z,P.y),'栈桥 '+o.id+' '+reverse,dt,sprint,fmt(dist),where(),fmt(highest),obs?.kind,obs?.x,obs?.z);
   walk.push([o.id,+reverse,dt,+sprint,n,fmt(highest),fmt(dist)])
 }
 function tick(dt,withView=true){
   state.time+=dt;Trips.tick(dt);
   if(withView&&Trips.active){Trips.lens(state.time,dt);Trips.cast(state.time,dt)}
 }
 function run(id,seat){
   state.seat=seat;const o=stops[id],end=stops[1-id];
   assert(warpTo(o.id,{silent:true}),'warp'+id+seat);discover();
   const name=state.nearest?.label;
   assert(typeof name==='string'&&name.includes('地下河')&&!blocked(P.x,P.z,P.y),'board '+id+seat,name,where());
   if(typeof name!=='string'||!name.includes('地下河'))return;
   state.nearest.fn();const s=Trips.active;
   if(!s||s.kind!=='karst10'){assert(false,'session');return}
   let frames=0,last=0,largest=0,transitions=0,mid=0,prev=false,pcam=cam.position.clone();
   const dt=.038;
   for(let i=0;i<6600&&Trips.active;i++){
     if(i===137)Trips.press('KeyW');
     if(i===158)Trips.press('KeyW');
     if(i===218)Trips.press('KeyS');
     if(i===382||i===481)Trips.press('Space');
     if(i===476)assert(s.hold&&s.speed<.07,'停船',s.speed);
     if(i===500)Trips.press('KeyW');
     if(i%311===232)Trips.press('KeyC');
     if(i%311===281)Trips.look(.026,.031);
     tick(dt);frames++;
     if(!Trips.active)break;
     const p=Trips.net(),eye=cam.position;
     assert(p.d>=last&&p.d<=route.length+.001,'逆向',last,p.d);
     assert([P.x,P.y,P.z,eye.x,eye.y,eye.z,s.speed,s.at].every(Number.isFinite)&&eye.y>.922,'目视坐标',where(),eye.toArray(),s.at);
     assert(p.kind==='karst10'&&p.id>0&&p.from===id&&p.mode===s.mode,'协议',p);
     if(!!s.draw!==prev)transitions++;
     if(i>0)largest=max(largest,eye.distanceTo(pcam));
     prev=!!s.draw;pcam.copy(eye);last=p.d;
     if(s.blend>.01&&s.blend<.99)mid++;
   }
   const delta=hypot(P.x-end.x,P.y-end.y,P.z-end.z);
   assert(!Trips.active&&delta<2.146&&!blocked(P.x,P.z,P.y)&&transitions===2&&mid>12,'到达'+id+seat,where(),delta,transitions,mid);
   assert(largest<1.636,'镜头连续',largest);
   rides.push({id,seat,time:fmt(frames*dt),maxStep:fmt(largest),mid,landing:where()});
   if(Trips.active)Trips.leave(true)
 }
 try{
   if(Trips.active||state.ride)throw Error('Needs idle game');
   state.started=true;state.peer=null;state.joined=false;sound.enabled=false;
   for(let [id,o] of stops.entries()){
     for(let reverse of [false,true])for(let sprint of [false,true])for(let dt of [1/60,1/105])walkLine(o,reverse,dt,sprint);
     for(let seat of [0,1])run(id,seat)
   }
   const gfx=K.graphics;
   for(const g of [K.root,K.boat,gfx.world]){
     let triangles=0,meshes=0;
     g.traverse(o=>{
       if(!o.isMesh)return;
       const geo=o.geometry;meshes++;triangles+=(geo.index?.count||geo.attributes.position.count)/3;
       for(let a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite),'geometry',o.name);
     });
     shown.push({name:g.name,triangles,meshes})
   }
   for(let f of [.12,.214,.49,.62,.75,.86]){
     Trips.play('karstEast');const s=Trips.active;
     if(!s)continue;
     s.mode=1;s.d=f*route.length;tick(.01);Trips.press('KeyE');
     assert(!Trips.active&&!blocked(P.x,P.z,P.y),'提前归港',f,where())
   }
 }finally{
   if(Trips.active)Trips.leave(true);
   clearKeys();const p=old.p;place(p.x,p.z,p.yaw,p.pitch,p.y);
   Object.assign(state,{seat:old.seat,peer:old.peer,joined:old.joined,time:old.time,started:old.started,nav:old.nav});
   sound.enabled=old.audio
 }
 return JSON.stringify({cases,failed,shown,walk,rides})
})()
