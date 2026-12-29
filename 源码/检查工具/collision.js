(()=>{
 let total=0,negative=[],swept=0,unsteady=[];
 let jet=1231;
 const rnd=()=>(jet=Math.imul(jet,1664525)+1013904223>>>0)/4294967296;
 const check=(test,name,data)=>{if(!test)negative.push([name,data]);else total++};
 const f=a=>+a.toFixed(3),pt=()=>[f(P.x),f(P.y),f(P.z)];
 const direction=id=>byId[id].rotation*rad;
 const yawFeet=(id,x,z,foot,face)=>place(...local(byId[id],x,z),PI-direction(id)+face,-.065,foot);
 function walk(n=52,dt=.056,sprint=true){
  keys.add('KeyW');if(sprint)keys.add('ShiftLeft');
  for(let i=0;i<n;i++){seek(dt);state.time+=dt}
  keys.clear()
 }
 state.started=true;state.ride=null;state.modal='';dialogueNPC=null;state.peer=null;sound.enabled=false;state.seat=0;keys.clear();
 // A real side window, a hard wall on the library, a bed, timber railing, tree and bar.
 for(let dt of [.0167,.05,.145,.16]){
  yawFeet("F",-3.45,-2.5,2.2,PI);walk(55,dt);
  let uv=project(byId.F,P.x,P.z);
  // The staffed reception counter now stands on the original line to
  // the rear glazing. Probe it, then walk from the working aisle to the
  // same wall. Both collisions must hold under all four time steps.
  check(uv[1]>-4.036&&uv[1]<-3.89,'F reception',uv);
  yawFeet('F',-3.45,-5.763,2.2,PI);walk(55,dt);
  uv=project(byId.F,P.x,P.z);
  check(uv[1]>-7.306&&uv[1]<-6.22,'F rear',uv);
  // Test the new seat as well as the old glazed leaf. Start the
  // glass sweep in its clear approach, outside the bench footprint.
  yawFeet('E2',-8.38,3.814,2.2,PI);walk(39,dt);
  const seat=project(byId.E2,P.x,P.z);
  check(seat[1]>3.27&&seat[1]<3.413,'E2 seat',seat);
  yawFeet("E2",-8.38,3.814,2.2,PI/2);walk(39,dt);
  let localPos=project(byId.E2,P.x,P.z);
  check(localPos[0]<-9.47&&localPos[0]>-10.79,'glass E',localPos);
  yawFeet('A',0,7.15,13.42,0);walk(47,dt);
  uv=project(byId.A,P.x,P.z);
  check(P.y>13.40&&uv[1]<10.067&&uv[1]>9.41,'upper rail',pt());
  yawFeet('E2',4.1,0,2.2,-PI/2);walk(42,dt);
  uv=project(byId.E2,P.x,P.z);
  check(uv[0]<4.62&&uv[0]>4.22,'bed',uv);
  place(3,-24.6,Math.atan2(people[0].act.x-3,-24.6-people[0].act.z),0);
  walk(77,dt);check(hypot(people[0].act.x-P.x,people[0].act.z-P.z)>.543,'NPC',pt());
  place(-5,2.627,PI,.04,-6.35);walk(48,dt);
  check(P.z>3.633&&P.z<3.954&&P.y< -6.3,'suite bed',pt());
  yawFeet('A',0,7.1,13.42,0);jumpQueue=.16;walk(Math.ceil(1.55/dt),dt);
  check(project(byId.A,P.x,P.z)[1]>10.77&&P.y<8.61,'jump over rail',pt());
 }
 // A ring floor may have no slab at its centre. Use the centroid of
 // its largest rendered triangle for contact, and also assert that every
 // real opening remains clear through the full thickness of this deck.
 const sample=new Map();
 for(const m of Galleria10.malls)for(const o of m.wings)for(const p of o.plates){
    const y=o.ys[1]+p.y;
    const r=(walls.get(locKey(o.x,o.z))||[]).find(a=>a.apertures===p.cuts);
    check(r&&abs(r.top-y)<.002,'floor survey',[m.title,o.index,p.k]);
    if(!r)continue;
    let largest=0;
    for(const tri of p.tris){
       const [a,b,c]=tri.map(i=>p.points[i]);
       const area=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
       if(area<=largest)continue;
       largest=area;
       sample.set(r,{x:o.x+(a[0]+b[0]+c[0])/3,z:o.z+(a[1]+b[1]+c[1])/3})
    }
    check(largest>0&&hit(r,sample.get(r).x,sample.get(r).z,0),'floor triangle',[m.title,o.index,p.k]);
    for(const cut of p.cuts)check(!hit(r,r.x+cut.x,r.z+cut.z,.213),'blocked opening',[m.title,o.index,p.k])
 }
 for(const r of bounds){
  if(!['trunk','wall','rail','seat','pot','slab','slide','structure','roof','post','craft','pendant'].includes(r.kind))continue;
  const feet=r.bottom+min((r.top-r.bottom)*.28,.021);
  if(r.top-r.bottom<.075||feet< -6.5)continue;
  const {x,z}=sample.get(r)||r;
  check(!!solidAtFoot(x,z,feet,.213,1.64,false),'missing '+r.kind,[x,z]);
 }
 // Repeated head checks beneath every accessible low overhang.
 let topHits=0,passed=0;
 for(let r of bounds){
   if(r.bottom<2.4||r.top-r.bottom<.08||!['roof','ceiling','pendant','slab','stair'].includes(r.kind))continue;
   const {x,z}=sample.get(r)||r;
   let y=surfaceAt(x,z,r.bottom-2.002);if(blocked(x,z,y)||r.bottom>y+3.31)continue;
   place(x,z,0,0,y);jumpQueue=.175;
   let limit=headroom(P.x,P.z,P.y);if(limit>y+1.53)continue;
   for(let i=0;i<38;i++){
    seek(.027);if(P.y>limit+.016){negative.push(['head',[pt(),r.kind,f(limit)]]);break}
    if(abs(P.y-limit)<.003)topHits++
   }
   passed++;check(grounded,'after headroom',pt())
 }
 // Walk near more demanding slopes. Check each physics time slice, not the
 // total rise over several stair treads during a long render frame.
 for(let j=0;j<140;j++){
  const site=['spring','falls','zip','tower','park','paddle','lookout','flume'][j%8];
  const point=warpSite(site);place(point.x,point.z,TAU*rnd(),-.042,point.y);
  if(j%3===0)toggleTravel();
  keys.add('KeyW');keys.add('ShiftLeft');
  for(let i=0;i<582;i++){
   const a={...P};if(i%47===0)P.yaw+=rnd()*1.92-.96;
   if(i%137===0&&j%2===1)jumpQueue=.175;
   seek(.004);
   let b=solidAtFoot(P.x,P.z,P.y);
   if(b||P.y-a.y>.429&&a.y>.199){
    if(unsteady.length<6)unsteady.push([site,f(a.y),pt(),b?.kind||b])
   }
   swept++;
  }
  keys.clear()
 }
 return JSON.stringify({total,passed,topHits,swept,unsteady,failed:negative.length,first:negative.slice(0,15)})
})()
