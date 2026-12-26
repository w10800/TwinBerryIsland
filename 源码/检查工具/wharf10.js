(()=>{
 const {root,buildings,actions,targets,solidList,lanes}=Wharf10;
 const errors=[],routes=[],rides=[],batches=[],interactions=[];
 const fail=(...args)=>{if(errors.length<40)console.log('FAIL',...args);errors.push(args)};
 const out=(n)=>+n.toFixed(4),spot=()=>[P.x,P.y,P.z].map(out);
 if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
 state.peer=null;state.ride=null;state.started=true;state.third=false;sound.enabled=false;Guests9.clear();
 const vols=solidList.map(([x,z,w,d,a,bottom,top,kind])=>({x,z,w:w/2,d:d/2,c:cos(a*rad),s:sin(a*rad),bottom,top,kind}));
 const own=new Set(vols.map(r=>JSON.stringify(r)));
 const prior=bounds.filter(b=>abs(b.x)<151&&b.z<-65&&b.z>-289&&!own.has(JSON.stringify(b)));
 function overlap(a,b){
   if(a.top<=b.bottom||a.bottom>=b.top)return false;
   for(let u of [a,b])for(let [x,z] of [[u.c,-u.s],[u.s,u.c]]){
     const radius=p=>p.w*abs(p.c*x-p.s*z)+p.d*abs(p.s*x+p.c*z);
     if(abs(x*(a.x-b.x)+z*(a.z-b.z))>=radius(a)+radius(b)-.008)return false
   }return true
 }
 for(let r of vols){
   if(![r.x,r.z,r.w,r.d,r.bottom,r.top,r.c,r.s].every(Number.isFinite)||r.w<=0||r.d<=0||r.bottom>r.top)fail('volume',r);
   for(let b of prior)if(abs(r.x-b.x)<r.w+r.d+b.w+b.d&&abs(r.z-b.z)<r.w+r.d+b.w+b.d&&overlap(r,b))fail('overlap',r,b)
 }
 let steps=0,metres=0,flights=0,frames=0;
 const stop=()=>{clearKeys();stopMotion()};
 function walk(tag,path,init=true,step=1/60,fast=false){
   if(init){let [x,z,h=2.03]=path[0];place(x,z,0,0,supportAt(x,z,h))}
   stop();
   let start=steps,total=0;
   for(let i=init?1:0;i<path.length;i++){
     let [x,z]=path[i],len=hypot(P.x-x,P.z-z);
     if(len<.09)continue;
     P.yaw=bearing(x,z);keys.add('KeyW');if(fast)keys.add('ShiftLeft');
     for(let j=0;j<(len/6.93+.67)/step;j++){
       let old=P.y,px=P.x,pz=P.z;
       seek(step);steps++;total+=hypot(P.x-px,P.z-pz);
       if(P.y<1.27||!grounded||abs(P.y-old)>.4281){fail(tag,'height',spot(),[x,z],old,grounded);stop();return false}
       if(hypot(P.x-x,P.z-z)<max(.048,step*(fast?7.7:4.31)))break
     }
     stop();
     let dist=hypot(P.x-x,P.z-z);
     if(dist>.202||blocked(P.x,P.z,P.y)){
       const q=solidAtFoot(P.x+.2*sin(P.yaw),P.z-.2*cos(P.yaw),P.y);
       fail(tag,'walk',i,spot(),[x,z],q&&[q.kind,q.x,q.z]);return false
     }
   }
   routes.push([tag,steps-start,out(total)]);metres+=total;return true
 }
 let barrierChecks=0;
 for(let b of buildings){
   const d=b.d*.5;
   for(let i=0;i<b.levels.length;i++){
     const y=b.levels[i];
     const cases=[[0,d,i!==0&&i!==b.levels.length-1],[1.91,d,true],[-4.2,d,true],[b.w*.5,0,true],[-b.w*.5,1.6,true],[0,-d+2.26,true],[0,-d+4.1,false],[0,0,false],[-3.55,0,true]];
     if(i===b.levels.length-1)cases.push([0,d+3,true],[4.9,d+1.6,true]);
     for(let [dx,dz,isWall] of cases){
       const x=b.x+b.s*dx,z=b.z+b.s*dz,a=solidAtFoot(x,z,y,.264,1.822,false);
       if(!!a!==isWall)fail('wall',b.id,i,x,z,y,isWall,a?.kind);
       barrierChecks++
     }
   }
 }
 const legacy=[];
 for(let id of ['L','bayClub','baySwim','portMotion','portBloom','skyCable','bushub4','bank','mall'])for(let seat of [0,1]){
   const p=warpSite(id,seat);
   if(!p||solidAtFoot(p.x,p.z,p.y,.266,1.822,false))fail('old landing',id,seat);
   legacy.push([id,seat,p?.x,p?.z,p?.y])
 }
 const crowd=Crowd10.survey();
 if(crowd.some(c=>!c[4]))fail('crowd',crowd.filter(c=>!c[4]).slice(0,4));
 const street=[
   ['bank',[[-101,-297],[-101,-281],[-85,-281],[-85,-178.6],[-74,-178.6],[-74,-126],[-63,-126],[-63,-96]]],
   ['mall',[[75,-297],[75,-281],[86.5,-281],[86.5,-264.5],[83.75,-264.5],[83.75,-177.9],[70,-177.9],[70,-80],[73.5,-80],[74.57,-83.05]]],
   ['avenueW',[[-123,-178.6],[-30,-178.6]]],['avenueE',[[46,-177.9],[109,-177.9]]]
 ];
 for(let [k,path] of street)for(let j of [0,1])for(let sprint of [true,false])walk(k+j+(sprint?'run':'walk'),j?path.slice().reverse():path,true,1/60,sprint);
 for(let [i,[x,z,u,v]] of lanes.entries())walk('guests'+i,[[x,z],[u,v]]);
 function enter(a,name){
    discover();
    if(state.nearest!==a){fail(name,'focus',state.nearest?.label,spot());return false}
    interact();return true
 }
 function ride(b,i,j){
   const k=b.id+' '+i+'-'+j;
   let a=b.stops[i].elevator;
   if(!enter(a,k))return false;
   $('choice'+j).onclick();
   let steps=0,lo=1e4,hi=-1,delta=0;
   const h=P.y;
   if(!Lift10.active){fail(k,'boarding');return false}
   for(;Lift10.active&&steps<1400;steps++){
     const y=P.y;
     state.time+=.033;Trips.tick(.033);Trips.cast(state.time,.033);
     if(!Number.isFinite(P.y))throw Error(k+' NAN');
     lo=min(P.y,lo);hi=max(P.y,hi);delta=max(delta,abs(P.y-y));
   }
   if(steps<20||Lift10.active||abs(P.y-b.levels[j])>.04||hypot(P.x-b.x,P.z-b.landing)>.08||delta>1.17||solidAtFoot(P.x,P.z,P.y)){
     fail(k,'ride',steps,delta,spot());return false
   }
   rides.push([k,out(h),out(P.y),steps,out(delta)]);flights++;frames+=steps;return true
 }
 for(let b of buildings){
   const t=targets[b.key],x=b.x,z=b.z,entry=[x,x<0?-178.6:-177.9],top=b.levels.length-1;
   const prefix=b.id;
   for(let seat of [0,1]){state.seat=seat;warpTo(b.key,{silent:true});if(blocked(P.x,P.z,P.y)||abs(P.y-t.y)>.06||hypot(P.x-t.x,P.z-t.z)>(seat?1.34:.18))fail(prefix,'warp',seat,spot())}
   state.seat=0;
   if(!walk(prefix+' door',[entry,[t.x,t.z],[x,z]]))continue;
   for(let i=0;i<=top;i++){
     const a=b.stops[i].service;let y=b.levels[i];
     if(!walk(prefix+' desk '+i,[[x,z],[a.x,a.z]],false))break;
     if(enter(a,prefix+i)){
       if(!state.modal)fail(prefix,'no panel',i);
       interactions.push([prefix,i,spot(),a.label]);closeSheet()
     }
     cam.position.set(P.x,P.y+1.63,P.z);Wharf10.update(cam,2,true);
     if(!walk(prefix+' hall '+i,[[x,z],[x,b.landing]],false))break;
     if(i===top){
       if(!walk(prefix+' terrace',[[x,z+b.s*(b.d/2+1.64)],[x+3.61,z+b.s*(b.d/2+1.64)],[x,z+b.s*(b.d/2+1.64)],[x,b.landing]],false))break;
       if(!ride(b,i,0))break;
     }else if(!ride(b,i,i+1))break
   }
   walk(prefix+' exit',[[x,z],[t.x,t.z],entry],false)
 }
 for(let [x,y,z] of [[-106,3,-199],[90,3,-170],[86,23,-157],[0,4,-36],[-525,20,-390],[-2232,12,-148]]){
   cam.position.set(x,y,z);Wharf10.update(cam,2,true);
   let count=0,tris=0,bytes=0;
   root.traverseVisible(o=>{if(!o.geometry)return;count++;tris+=(o.geometry.index||o.geometry.attributes.position).count/3});
   root.traverse(o=>{if(!o.geometry)return;for(let a of Object.values(o.geometry.attributes))bytes+=a.array.byteLength;bytes+=o.geometry.index?.array?.byteLength||0});
   batches.push([[x,y,z],count,Math.round(tris),out(bytes/1048576)])
 }
 const summary={barrierChecks,crowd:crowd.length,legacy:legacy.length,errors:errors.length,steps,metres:out(metres),flights,frames,interactions:interactions.length,routes:routes.length,solids:vols.length,prior:prior.length,cache:Wharf10.rooms,batches};
 const result={summary,legacy,routes,rides,interactions,errors};
 if(typeof save==='function')save('verify',result);console.log(JSON.stringify(summary));return result
})()
