const U=office;
const report={games:0,finish:0,acts:0,taste:0,release:0,maxD:0,maxT:0,passes:[],tiers:0},issues=[];
function assertOk(v,...p){if(!v)issues.push(p)}
function view(root){
 let draws=0,triangles=0;
 root.traverseVisible(o=>{
  if(!o.geometry)return;
  const g=o.geometry;
  assertOk(!!g.attributes.position&&Object.values(g.attributes).every(a=>a.array.every(Number.isFinite)),o.name,'NaN');
  draws++;triangles+=g.index.count*(o.isInstancedMesh?o.count:1)/3
 });
 report.maxD=max(report.maxD,draws);report.maxT=max(report.maxT,triangles)
}
for(const s of sites){
 for(const a of s.actions){
   go(a);
   if(/观景梯|挑选|选购/.test(a.label))continue;
   a.fn();const ses=Trips.active;
   assert(ses?.lens,a.label);
   report.acts++;ses.lens();assert(cam.position.toArray().every(Number.isFinite));
   if(ses.kind==='office104'){
     report.games++;
     const r=s.info.offices.rooms.find(r=>hypot(r.address.x-a.x,r.address.z-a.z,r.address.y-a.y)<.01);
     const b=r.board;assert(r.live);view(r.live.group);
     Trips.press('KeyE');assert(!b.done&&b.note.length>2);
     for(let i=0;i<4&&!b.done;i++){
      for(let j=0;j<=12&&b.goalAt()!==b.index;j++)Trips.press('KeyD');
      Trips.press('KeyE')
     }
     if(b.done)report.finish++;else issues.push([a.label,'not solvable']);
     Trips.press('KeyE');assert(!b.done)
   }
   if(/餐桌|餐席|茶桌/.test(a.label)){
     for(let j=0;j<3;j++){
       Trips.press('KeyD');ses.lens();U.update(cam,2);assert(cam.position.toArray().every(Number.isFinite));
     }
     report.taste++
   }
   Trips.leave();cam.position.set(0,0,0);U.update(cam,2);assert.equal(U.metrics.active,0)
 }
}
for(let pass=0;pass<3;pass++){
 for(const s of sites){
   const r=s.info.offices.rooms[pass];
   for(const quality of [0,1,2]){
     go(r.address);U.update(cam,quality);const loads=U.metrics.loads;
     for(let i=0;i<30;i++)U.update(cam,quality);
     assert.equal(U.metrics.loads,loads);view(r.live.group);report.tiers++;
     cam.position.set(0,0,0);U.update(cam,quality);
     assert.equal(U.metrics.active,0);assert.equal(U.metrics.buffers,0);report.release++
   }
 }
 report.passes.push([U.metrics.loads,U.metrics.drops,U.metrics.buffers])
}
console.log(JSON.stringify({report,metrics:U.metrics,issues:issues.slice(0,5)},null,2));assert(!issues.length);assert.equal(report.finish,119)
