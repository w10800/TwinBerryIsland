const review={tagged:0,labels:{},count:0,edges:0,unknown:[],issues:[],wrong:[],nearest:0,reach:0,sameLevel:0};
for(let r of A.floors){
 for(let [sign,name] of Object.entries(r.wings||{})){
   const side=Number(sign),items=r.parts.filter(p=>p.z>1.3&&p.x*side>1.59);
   const has=key=>items.some(p=>p.kind===key);
   review.labels[name]=(review.labels[name]||0)+1;
   review.tagged++;
   if(name==='共享书房'||name==='档案阅览室'){
      if(!has('reading')||!has('shelf')||!has('stool'))review.wrong.push([r.id,name])
   }
   if(name==='会商厅'&&(!has('conference')||!has('stool'))||name==='报告厅'&&(!has('lectern')||!has('stool'))||name==='工作室'&&(!has('display')||!has('stool')))review.wrong.push([r.id,name])
 }
 for(let q of r.seats){
   review.count++;if(!q.edge.length){review.unknown.push([r.id,q.title,q.kind]);continue}
   let wins=0;
   for(let p of q.edge){
      place(p.x,p.z,0,0,q.y);discover();
      const a=state.nearest;
      if(a?.label===q.title&&Interaction10.valid(a)){
         wins++;review.reach++;a.fn();Trips.tick(.03);Trips.lens();
         if(Trips.active?.kind!=='twinRest104'||!cameraClear(...cam.position.toArray(),.046))review.issues.push([r.id,'lens',q.title]);
         Trips.leave(true)
      }
      review.edges++;
      place(p.x,p.z,0,0,q.y+.628);if(!a||!Interaction10.valid(a))review.sameLevel++
   }
   if(!wins)review.issues.push([r.id,q.title,'not selected',q.kind])
 }
}
const legacy={seats:0,unchanged:0,ok:0,missing:[],moved:0};
for(const p of testReference){
 const r=A.floors.find(r=>r.id===p.id);
 const chair=r.seats.find(q=>hypot(q.x-p.chair[0],q.z-p.chair[2])<.086);
 const [x,y,z]=p.stand;
 legacy.seats++;
 if(!chair||solidAtFoot(x,z,y,.266,1.82,false)){legacy.moved++;continue}
 legacy.unchanged++;place(x,z,0,0,y);discover();
 if(state.nearest?.label===chair.title)legacy.ok++;else legacy.missing.push([p.id,chair.title,p.stand,chair.edge,state.nearest?.label])
}
console.log('seats',review.count,review.edges,review.reach,review.sameLevel,review.issues.length,review.wrong.length,review.unknown.length);
console.log('legacy',legacy.unchanged,legacy.ok,legacy.missing.length);
write('chairs',review);if(testReference.length)write('seatReference',legacy);
