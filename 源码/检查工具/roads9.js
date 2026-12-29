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
   const rings=Roads9.circles;
   check(rings.length===2&&Roads9.heads.length===10,'roundabout inventory');
   for(const q of rings){
      const y=byId[q.ns].at(byId[q.ns].closest(q.x,q.z)).y;
      for(let i=0;i<48;i++){
         const t=PI*i/24,at=r=>[q.x+r*cos(t),q.z+r*sin(t)];
         for(const r of [0,1.31,1.93]){
            const [x,z]=at(r);
            check(!!solidAtFoot(x,z,y,.266,1.82,false),'island wall',q.x,q.z,i,r)
         }
         for(const r of [3.42,4.6,5.43]){
            const [x,z]=at(r),h=supportAt(x,z,y);
            check(!solidAtFoot(x,z,h,r===4.6?1.21:.266,2.66,false)&&abs(h-y)<.05,'clear annulus',q.x,q.z,i,r)
         }
      }
      // Include turns not made by scheduled services, at the same three
      // overhang probes as transit9.js, with a denser longitudinal pitch.
      for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])for(const [u,v] of [[x,z],[z,-x],[-z,x]]){
         const path=Roads9.orbit(q,x,z,u,v);
         for(let j=1;j<path.length;j++){
            const a=path[j-1],b=path[j],n=Math.ceil(a.distanceTo(b)/.194),dx=b.x-a.x,dz=b.z-a.z;
            const l=hypot(dx,dz);
            for(let i=0;i<n;i++)for(const k of [-2.228,0,2.228]){
               const X=a.x+(i/n+k/l)*dx,Z=a.z+(i/n+k/l)*dz,h=supportAt(X,Z,y,1.212);
               check(!solidAtFoot(X,Z,h,1.215,2.665,false)&&abs(h-y)<.269,'turn sweep',X,Z,q.x,q.z)
            }
         }
      }
   }
   for(let line of routes){
     // Both directions are exercised, including the real step limit. Each
     // main street has two pedestrian lanes and two vehicle paths.
     const shifts=line.kind==='road'?[0,-2.14,2.14,-5.46,5.46]:[0];
     for(let shift of shifts)for(let dir of [1,-1]){
       const ring=rings.find(q=>q.ew===line.id||q.ns===line.id);
       const station=ring?line.closest(ring.x,ring.z):0;
       const at=d=>{
          const t=dir<0?line.length-d:d,off=t-station;
          if(!ring||abs(shift)>2.14||abs(off)>=ring.circle.reach)return line.at(t,shift);
          // Follow exactly the tangent lanes for each side, swept in
          // both directions. The old median walk skirts the planted bed.
          const {reach,circulation:r}=ring.circle;
          if(!shift){
             const u=1-abs(off)/reach;
             return line.at(t,dir*3.45*u*u*(3-2*u))
          }
          const cut=(reach*reach-(r-2.14)**2)/(2*(r-2.14)),l=reach-abs(off);
          const lateral=abs(off)<reach*r/(r+cut)?sqrt(r*r-off*off):
              2.14+cut-sqrt(max(0,cut*cut-l*l));
          return line.at(t,Math.sign(shift)*lateral)
       };
       const p=at(0);
       place(p.x,p.z,p.yaw,0,supportAt(p.x,p.z,p.y));
       let gap=-1,displaced=-1,door=-1;
       const n=Math.ceil(line.length/.194);
       let prev=p;
       for(let j=1;j<=n;j++){
         const next=at(line.length*j/n),count=max(1,Math.ceil(hypot(next.x-prev.x,next.z-prev.z)/.194));
         for(let i=1;i<=count;i++){
         const s=line.length*(j-1+i/count)/n,q=at(s),h=P.y;
         walked++;
         if(!traverseGround(q.x,q.z,h)){gap=s;break}
         riseAndFall(.194/pace.walk);
         if(!Number.isFinite(P.y)||Math.abs(P.y-h)>.41||P.y<1.61||P.y>2.043||distance(P.x,P.z)>-.079){displaced=s;break}
         if(abs(shift)===2.14){
            const level=supportAt(q.x,q.z,q.y,1.21);
            if(solidAtFoot(q.x,q.z,level,1.21,2.66,false)){door=s;break}
         }
         }
         if(gap>=0||displaced>=0||door>=0)break;
         prev=next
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
