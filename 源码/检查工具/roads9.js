(()=>{
 // Run on the disposable test page. Park moving buses and bystanders for
 // the static sweep. The shelter columns, roofs, seats and barriers remain.
 const failed=[],traffic=partial9.road;
 const before={...P},seat=state.seat,peer=state.peer,travel=state.travel;
 const parked=(traffic?.fleet||[]).map(a=>a.p),bystanders=people.map(n=>n.act);
 let cases=0,walked=0;
 function check(ok,label,...args){
   cases++;
   if(!ok&&failed.length<24)failed.push([label,...args])
 }
 try{
   state.seat=0;state.peer=null;
   for(let a of traffic?.fleet||[])a.p=null;
   for(let n of people)n.act=null;
   const {byId,routes,distance,junctions,stops}=Roads9;
   check(routes.length>=12&&junctions.length>=8&&stops.length>=31,'network',routes.length,junctions.length,stops.length);
   for(let q of junctions)for(let k of [q.ns,q.ew]){
      const line=byId[k],p=line.at(line.closest(q.x,q.z));
      check(hypot(p.x-q.x,p.z-q.z)<.12,'junction',k,q.x,q.z)
   }
   for(let line of routes){
     // Both directions are exercised, including the real step limit. Each
     // main street has two pedestrian lanes and two vehicle paths.
     const shifts=line.kind==='road'?[0,-2.14,2.14,-5.46,5.46]:[0];
     for(let shift of shifts)for(let dir of [1,-1]){
       const at=d=>line.at(dir<0?line.length-d:d,shift);
       const p=at(0);
       place(p.x,p.z,p.yaw,0,supportAt(p.x,p.z,p.y));
       let gap=-1,displaced=-1,door=-1;
       const n=Math.ceil(line.length/.194);
       for(let j=1;j<=n;j++){
         const s=line.length*j/n,q=at(s),h=P.y;
         walked++;
         if(!traverseGround(q.x,q.z,h)){gap=s;break}
         riseAndFall(.194/pace.walk);
         if(!Number.isFinite(P.y)||Math.abs(P.y-h)>.41||P.y<1.61||P.y>2.043||distance(P.x,P.z)>-.079){displaced=s;break}
         if(abs(shift)===2.14){
            const level=supportAt(q.x,q.z,q.y,1.21);
            if(solidAtFoot(q.x,q.z,level,1.21,2.66,false)){door=s;break}
         }
       }
       check(gap<0&&displaced<0&&door<0,'route',line.id,shift,dir,{gap,displaced,door})
     }
   }
   for(let {id,line,d,half} of stops)for(let s of [-1,1]){
      const p=byId[line].at(d,s*5.394);
      check(!solidAtFoot(p.x,p.z,supportAt(p.x,p.z,p.y),.266,bodyHeight,false),'boarding curb',id,s)
   }
   for(let a of traffic?.stations||[]){
      const p=a.entry,y=supportAt(p.x,p.z,p.y);
      check(!solidAtFoot(p.x,p.z,y,.29,bodyHeight,false)&&abs(y-p.y)<.131,'station entry',a.id,p)
   }
 }finally{
   if(traffic)traffic.fleet.forEach((o,i)=>o.p=parked[i]);
   people.forEach((o,i)=>o.act=bystanders[i]);
   state.seat=seat;state.peer=peer;place(before.x,before.z,before.yaw,before.pitch,before.y);state.travel=travel
 }
 return JSON.stringify({cases:cases+walked,walked,failed})
})()
