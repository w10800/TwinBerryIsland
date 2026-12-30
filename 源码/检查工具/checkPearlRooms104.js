// Evaluate in a RAF-paused solo walking session, just as checkPearlD10.js.
// No travel is confirmed and no sale is made. The active pose is restored.
(()=>{
 if(Trips.active||state.travel||state.ride||state.boat||state.airborne||state.peer||state.modal||dialogueNPC)
    throw Error('请使用空闲的单人步行测试存档');
 const start={...P},pick=Trips.pick,way=state.nav,down=[...keys],axis=[stick.x,stick.y];
 const report={buildings:0,levels:0,rooms:0,legs:0,failed:[]},fail=(...args)=>report.failed.push(args);
 const safe=p=>abs(surfaceAt(p.x,p.z,p.y)-p.y)<.025&&!solidAtFoot(p.x,p.z,p.y,.266,1.822,false);
 try{
   clearKeys();keys.clear();stick.x=stick.y=0;
   for(let site of PearlRooms104.sites){
     const place=ShoreVenues10.byId.get(site.site.id);report.buildings++;
     if(!safe(place.entry))fail(site.site.id,'entry');
     for(let q of site.floors){
       const {dir}=q,from=dir.panel;report.levels++;
       if(!safe(dir)||!safe(from))fail(q.code,'landing');
       placeAt(from);
       const a=place.actions.find(t=>t.label.includes('全部楼层')&&abs(t.y-from.y)<.01&&hypot(t.x-from.x,t.z-from.z)<.03);
       let menu;
       if(a&&Interaction10.valid(a)){
          Trips.pick=(name,desc,items)=>menu=items;
          try{a.fn()}finally{Trips.pick=pick}
       }
       if(!menu||menu.length!==site.floors.length||menu.some((m,i)=>!m[0].includes(site.info.names[i])))fail(dir.id,'all stops');
       for(const r of q.rooms){
          report.rooms++;
          if(!safe(r.data)||!safe(r.data.entry))fail(r.id,'room');
          placeAt(r.data);if(!Interaction10.valid(r.action))fail(r.id,'action');
          const {s,u,v,x,arrival}=r;
          const route=r.river?[[0,-1.76],[0,v],[u,v],[u+s*.705,v],[u+s*.705,arrival],[x,arrival]]:
                               [[0,-1.76],[u,-1.76],[u,v],[u,arrival],[x,arrival]];
          for(let path of [route,[...route].reverse()]){
             report.legs++;
             const pts=path.map(([x,z])=>place.at(x,q.h,z));placeAt(pts[0]);
             for(let j=1;j<pts.length;j++){
                const p=pts[j-1],to=pts[j],count=Math.ceil(p.distanceTo(to)/.173);
                for(let i=1;i<=count;i++){
                   const test=p.clone().lerp(to,i/count);
                   if(!traverseGround(test.x,test.z)||abs(P.y-test.y)>.025){fail(r.id,'blocked',test.toArray());break}
                }
             }
          }
       }
     }
   }
 }finally{
   Trips.pick=pick;placeAt(start);state.nav=way;keys.clear();for(let key of down)keys.add(key);
   [stick.x,stick.y]=axis
 }
 function placeAt(point){place(point.x,point.z,point.yaw??0,point.pitch??-.08,point.y)}
 report.ok=report.buildings===12&&report.levels===76&&report.rooms===160&&report.legs===320&&!report.failed.length;
 return report
})()
