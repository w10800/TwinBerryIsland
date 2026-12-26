(()=>{
 const failed=[],reports=[];let steps=0,legs=0,uses=0,completed=0;
 const f=v=>+v.toFixed(3),show=()=>[P.x,P.y,P.z].map(f);
 state.started=true;state.peer=null;sound.enabled=false;clearKeys();
 const save={...P};
 for(let s of Islets10.sites){
  const c=cos(s.yaw),sn=-sin(s.yaw),{x:X,z:Z}=s.hub;
  const at=(x,z)=>[X+c*x+sn*z,Z-sn*x+c*z];
  let summary={n:s.n,trees:s.trees,features:s.clearings.length,coast:f(coast(s.landing.x,s.landing.z)),land:groundY(X,Z),t:0};reports.push(summary);
  const assert=(test,k)=>{if(!test)throw Error(JSON.stringify([k,show()]))};
  function tick(dt=.01){state.time+=dt;if(Trips.active)Trips.tick(dt);else seek(dt);s.advance(state.time,dt)}
  function walk(x,z,h=null,run=false){
   let [a,b]=at(x,z),d=hypot(P.x-a,P.z-b);
   if(d<.057)return;
   P.yaw=Math.atan2(a-P.x,P.z-b);keys.add('KeyW');if(run)keys.add('ShiftLeft');
   let stop=0;
   for(let i=0;i<100*(d/6+.72)&&hypot(P.x-a,P.z-b)>(run?.08:.049);i++){
    let old={...P};tick();steps++;
    const obj=solidAtFoot(P.x,P.z,P.y);assert(!obj,['contact',obj?.kind,x,z]);
    if(hypot(P.x-old.x,P.z-old.z)<.0001){if(++stop>14)break}else stop=0
   }
   clearKeys();
   let u=P.x+.08*sin(P.yaw),v=P.z-.08*cos(P.yaw);
   const obs=(walls.get(locKey(u,v))||[]).filter(r=>hit(r,u,v,.33)&&r.top>P.y+.011&&r.bottom<P.y+1.83).map(r=>[r.kind,f(r.x),f(r.z),f(r.top)]);
   assert(hypot(P.x-a,P.z-b)<.168&&(h==null||abs(P.y-h)<.127),['walk',x,z,h,obs]);stopMotion();legs++
  }
  function use(a){discover();assert(state.nearest===a,['action',String(a.label),String(state.nearest?.label)]);interact();uses++}
  const key=k=>Trips.press(k),advance=d=>{for(let i=0;i<d;i++)tick(.025)};
  try{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();

   for(let slot of [0,1]){
    const x=s.entry.x+slot*1.32*cos(s.yaw),z=s.entry.z+slot*1.32*sin(s.yaw);
    let y=surfaceAt(x,z,s.entry.y);assert(abs(y-s.entry.y)<.132&&!blocked(x,z,y),['arrival',slot]);
    if(typeof warpSite==='function')assert(!!warpSite(s.id,slot),['warp',slot])
   }
   for(let i=0;i<12;i++){
    let [x,z]=at(0,s.L+4.2+2.2*i);
    const blockedBy=solidAtFoot(x,z,-.36,.7,1.71,false);
    // The dock is now served by a moored boat. Check its swept volume
    // independently of the clear swimming lane alongside the hull.
    const moored=Ferry10.contact(x,z,-.36,.7,1.71);
    assert(coast(x,z)>4&&(moored?blockedBy==='ferry':!blockedBy),['berth',i,blockedBy?.kind]);
    const [u,v]=at(2.646,s.L+4.2+2.2*i);
    assert(!solidAtFoot(u,v,-.36,.45,1.71,false),['swim lane',i]);
    if(i===1)assert(moored,'moored boat')
   }
   for(let k of [-1,1]){
    let side=at(k*7.576,s.L);
    place(...side,s.yaw,0,groundLevel(...side,-1.16));assert(P.y<0,'side start');walk(0,s.L,.62)
   }
   const wet=at(2.703,s.L+4.132);
   place(...wet,s.yaw,0,groundLevel(...wet,-1.16));
   assert(P.y<0&&!blocked(P.x,P.z,P.y),'wet');walk(2.69,s.L,.62);
   for(let row of s.access)walk(...row);
   use(s.desk);assert(Trips.active?.kind==='cay10','game');
   Trips.lens(state.time,.01);assert(cam.position.toArray().every(Number.isFinite),'camera');
   if(s.n===1){for(let i=1;i<=3;i++){for(let j=0;j<2*i;j++)key('KeyD');key('Space')}}
   if(s.n===2)for(let i=0;i<3;i++){advance(24);key('Space');advance(17)}
   if(s.n===3)for(let i=0;i<320&&!Trips.active.done;i++){advance(1);if(i%2===0)key('Space')}
   if(s.n===4)for(let i=0;i<3;i++){key('KeyA');key('Space')}
   if(s.n===5){key('Space');key('KeyA');advance(65);key('KeyD');key('KeyD');advance(65);key('KeyA');advance(65);key('KeyD');key('KeyD');advance(65)}
   if(s.n===6||s.n===8){
    let offset=Math.floor(state.time)%3,sel=0;
    if(s.n===8)advance(155);
    for(let j of [1,2,0,2].slice(0,s.n===8?4:3)){
     while(sel!==(j+offset)%3){key('KeyD');sel=(sel+1)%3}
     key('Space')
    }
   }
   if(s.n===7){key('KeyD');key('Space');key('KeyA');key('Space')}
   assert(Trips.active.done,'not complete');completed++;key('Space');assert(!Trips.active.done,'replay');key('KeyE');
   assert(!Trips.active&&!blocked(P.x,P.z,P.y),'exit');
   use(s.desk);tick();Trips.leave();assert(!blocked(P.x,P.z,P.y),'interrupted exit');
   walk(0,11);walk(-2.029,12.691);use(s.race);use(s.race);use(s.race);walk(0,11);
   for(let j=1;j<s.path.length;j++){
    walk(...s.path[j],1.622,true);
    const token=s.tokens.find(b=>b.j===j);if(token){use(token.act);use(token.act)}
   }
   walk(0,11);walk(-2.029,12.691);assert(s.best&&s.found===3,['run',s.best,s.found]);summary.t=f(s.best);
   walk(0,11);
   for(let j=1;j<=s.lookPath;j++)walk(...s.path[j]);
   let dx=s.lookout.x-X,dz=s.lookout.z-Z;walk(dx*c-dz*sn,dx*sn+dz*c);use(s.rest);key('KeyQ');Trips.lens(state.time,.01);key('KeyE');
   assert(!Trips.active,'rest exit');
   for(let j=s.lookPath;j>=0;j--)walk(...s.path[j]);
   for(let row of s.access.slice(0,-2).reverse())walk(...row);
   assert(!blocked(P.x,P.z,P.y),'dock return');
   assert(s.actions.length===6&&s.trees>=20&&s.clearings.length>0,'amenities');
   assert(abs(s.hub.y-1.726)<.001,'hub');
   assert(coast(s.berth.x,s.berth.z)>8,'fast boat');
   if(s.n===3){
    s.zone.updateWorldMatrix(true,true);const box=new T.Box3().setFromObject(s.zone);assert(box.max.z< -188,['runway',box.max.z]);
    summary.south=f(box.max.z)
   }
  }catch(e){failed.push([s.n,e.message]);clearKeys()}
 }
 if(Trips.active)Trips.leave(true);
 place(save.x,save.z,save.yaw,save.pitch,save.y);
 let meshes=0,triangles=0;
 Islets10.root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){meshes++;let g=o.geometry;triangles+=(g.index?.count||g.attributes.position.count)/3;if(!g.attributes.position.array.every(Number.isFinite))failed.push(['NaN',o.name])}});
 return JSON.stringify({failed,steps,legs,uses,completed,meshes,triangles,reports})
})()
