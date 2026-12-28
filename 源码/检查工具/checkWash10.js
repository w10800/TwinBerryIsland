(()=>{
 // Disposable game-page expression; also run in the offline ship harness.
 const before={...state},saved={...P},lens=cam.clone(false),fail=[],shots={};
 let cases=0,steps=0;
 const ok=(passed,...note)=>{cases++;if(!passed)fail.push(note)};
 const quit=()=>{if(Trips.active)Trips.leave(true);state.peer=null};
 function tick(n,dt=.05){
  for(let i=0;i<n&&Trips.active;i++){
   state.time+=dt;Trips.tick(dt);steps++;
   if(Trips.active)Trips.lens(state.time,dt)
  }
 }
 function surfaces(m){
   const trails=m.root.children.filter(o=>o.geometry?.attributes.wash10),drops=m.root.children.filter(o=>o.name.endsWith('浪尖飞沫'));
   ok(trails.length===1&&drops.length===1,'batches',m.root.name);
   return {mesh:trails[0],drops:drops[0]}
 }
 function stats(w){
  const {mesh,drops}=w,G=mesh.geometry,A=G.attributes.position,W=G.attributes.wash10;
  const cols=W.count>1100?19:13,rows=cols===19?68:54;
  let active=0,power=0,bow=0,peak=0,far=0,floor=1e6;
  for(let i=0;i<W.count;i++){
    const u=W.getZ(i)*mesh.visible;if(u<=.003)continue;
    if(W.getW(i)===0){active++;power+=u;far=Math.max(far,W.getY(i))}
    else bow+=u;
    floor=Math.min(floor,A.getY(i));peak=Math.max(peak,A.getY(i))
  }
  const centre=i=>new V().fromBufferAttribute(A,cols*i+(cols>>1));
  const distance=(i,j)=>centre(i).distanceTo(centre(j));
  const spread=i=>new V().fromBufferAttribute(A,cols*i).distanceTo(new V().fromBufferAttribute(A,cols*i+cols-1));
  const q={active,power,bow,peak,floor,far,length:distance(0,rows-1),head:spread(0),tail:spread(17),spray:drops.visible};
  return Object.fromEntries(Object.entries(q).map(([k,v])=>[k,typeof v==='number'?+v.toFixed(4):v]))
 }
 try{
  quit();state.started=true;state.seat=0;state.modal='';state.joined=false;state.full=false;
  const ship=PearlCruise10,river=surfaces(ship),sea=surfaces(Ferry10);
  for(let wake of [river,sea]){
   for(const obj of [wake.mesh,wake.drops]){
    ok(obj.material.blending===T.NormalBlending&&!obj.material.depthWrite&&obj.material.depthTest,'foam blending',obj.name);
    ok(mirrorExcluded.includes(obj.material),'reflection leak',obj.name)
   }
   ok(wake.mesh.geometry.index.array.every(i=>i<wake.mesh.geometry.attributes.position.count),'invalid index')
  }
  const s=ship.board(0,0);ok(s===Trips.active,'board');
  tick(1);ok(!river.drops.visible,'departure spray');
  tick(400);
  const steady=shots.cruise=stats(river);
  ok(steady.power>80&&steady.bow>1&&steady.tail>steady.head*1.38&&steady.peak>.1,'developed wake',steady);
  const w=river.mesh.geometry.attributes.wash10;
  ok(w.getZ(1)>w.getZ(52*19+1)&&w.getZ(67*19)===0,'tail decay');
  const left=w.getZ(68*19+6*7+2),right=w.getZ(68*19+(33+6)*7+2);
  ok(left>0&&right>0,'bow pair');
  for(let j=0;j<5;j++){
   Trips.press('KeyC');tick(1);
   ok(cam.position.toArray().every(Number.isFinite),'cameras',j)
  }
  Trips.press('KeyQ');tick(38);
  shots.coast=stats(river);ok(!river.drops.visible&&shots.coast.bow===0,'hold spray');
  tick(10);shots.drift=stats(river);ok(shots.drift.power>0&&shots.drift.power<shots.coast.power,'ageing');
  tick(107);ok(!river.mesh.visible&&!river.drops.visible,'hold fade');
  Trips.press('KeyQ');tick(60);ok(river.mesh.visible&&river.drops.visible,'restart');
  s.age=46.5;tick(1);const jump=stats(river);
  ok(jump.length<1.1,'seek stretched wake',jump);
  tick(57);shots.bend=stats(river);
  const p=s.p,C=river.mesh.geometry.attributes.position,j=19*18+9;
  const dx=C.getX(j)-C.getX(9),dz=C.getZ(j)-C.getZ(9);
  const lateral=dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw);
  ok(Math.abs(lateral)>.84,'turn history',lateral);
  const peer={...Trips.net(),kind:s.kind,id:s.token,mode:3,revision:0,host:0};
  state.peer={trip:peer,mode:s.title,x:P.x,y:P.y,z:P.z};state.joined=true;
  s.view=3;Trips.lens(state.time,.05);Trips.cast(state.time,.05);
  ok(partnerModels.every(a=>a.root.visible),'co-rider cruise');
  ok(ship.root.children.filter(o=>o.visible&&o.geometry?.attributes.wash10).length===1,'double trail');
  state.peer=null;s.age=ship.legs[0].duration-.31;tick(9);
  ok(s.p.stopped&&!river.drops.visible,'intermediate stop');
  tick(108);ok(!river.mesh.visible,'dwell fade');
  quit();ok(!river.mesh.visible&&!river.drops.visible&&!ship.vessel.visible,'cleanup');
  const trip=Ferry10.sail(0,2);tick(188);
  shots.ferry=stats(sea);ok(sea.mesh.visible&&sea.drops.visible&&!river.mesh.visible,'ferry wake');
  state.peer={trip:{...Trips.net(),kind:trip.kind,id:trip.token},x:P.x,y:P.y,z:P.z};trip.view=1;Trips.lens(state.time,.05);Trips.cast(state.time,.05);
  ok(partnerModels.every(a=>a.root.visible),'co-rider launch');
  state.peer=null;Trips.press('KeyF');Trips.press('KeyF');tick(22,.1);
  ok(trip.rate===4&&sea.mesh.visible&&stats(sea).length<31.5,'fast launch');
  quit();ok(!sea.mesh.visible&&!sea.drops.visible,'ferry cleanup')
 }catch(e){fail.push([String(e.stack||e)])}
 finally{quit();Object.assign(state,before);Object.assign(P,saved);cam.copy(lens,false)}
 return JSON.stringify({cases,steps,shots,failed:fail})
})()
