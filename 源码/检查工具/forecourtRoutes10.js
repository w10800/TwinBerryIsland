{
 let count=0,steps=0,metres=0;const failures=[];
 const check=(v,...tag)=>{count++;if(!v&&failures.length<25)failures.push(tag)};
 function walk(tag,path,scooter=false,h=1.704){
   const [u,v]=path[0];place(u,v,0,0,h);state.travel=scooter?'scooter':'';
   for(let i=1;i<path.length;i++){
      let [x,z]=path[i-1],[xx,zz]=path[i],l=hypot(x-xx,z-zz),n=Math.ceil(l/.089);
      P.yaw=Math.atan2(xx-x,z-zz);
      for(let j=1;j<=n;j++){
         const p=x+(xx-x)*j/n,q=z+(zz-z)*j/n;steps++;
         if(!traverseGround(p,q)){
            const o=solidAtFoot(p,q,supportAt(p,q,P.y));
            check(false,tag,p,q,P.y,o?.kind,o?.x,o?.z);return
         }
      }
      metres+=l
   }
   check(true)
 }
 for(let k of [0,3,-3]){
   walk('rail to gate',[[2700+k,75.3],[2700+k,-142],[2700+k,-174]]);
   walk('gate to rail',[[2700+k,-174],[2700+k,75.31]])
 }
 walk('rail ramp',[[2700,71.2],[2700,126.5],[2700,135.32],[2692.254,135.32]]);
 walk('ramp to airport',[[2692.254,135.32],[2700,135.32],[2700,126.735],[2700,71.28]],false,9.704);
 const road=a.roads[1].points;
 walk('loop',[[2844,175.55],...road,[2836,175.91]],true);
 walk('loop reverse',[[2836,175.91],...road.slice().reverse(),[2844,175.62]],true);
 for(let k of [-1,1])walk('pedestrian gate',[[2700+k*18.84,52.71],[2700+k*12.424,52.71],[2700,52.71],[2700,-16]]);

 for(let gate of a.stations)check(!blocked(gate.x,gate.z,gate.y),'service',gate.label);
 for(let v of a.vehicles)check(blocked(v.x,v.z,1.704),'no collision',v.kind,v.x,v.z);
 for(let x=2832;x<=2848;x+=.5)check(abs(surfaceAt(x,176,1.704)-1.704)<.01,'entry',x);
 for(let [x,z] of Express10.piers)if(x>2100){
    check(a.vehicles.every(q=>hypot(q.x-x,q.z-z)>9),'rail pier',x,z)
 }
 for(const r of arterySurvey100())for(const [x,z] of r.points){
    if(x>2250&&x<3270&&z> -245&&z<198)check(false,'arterial road',x,z)
 }
 const pieces=architecture.solids.slice(a.firstSolid,a.solidEnd);
 const exterior=(p,u,v)=>Math.hypot(Math.max(0,Math.abs(u-p[0])-p[2]/2),Math.max(0,Math.abs(v-p[1])-p[3]/2));
 for(let p of pieces){
   check(p[1]-Math.max(p[2],p[3])/2> -247,'taxiway',p[0],p[1],p[7]);
   for(let x of [2638,2700,2762])check(exterior(p,x,-192)>17,'stand',x,p[0],p[1],p[7]);
   check(exterior(p,2700,-142)>7,'gate',p[0],p[1])
 }
 // Account for each vehicle's orientation when testing the protected
 // pedestrian strip and neighbouring parked vehicles.
 for(let i=0;i<a.vehicles.length;i++){
   const u=a.vehicles[i],w=Math.abs(Math.cos(u.yaw))*u.w+Math.abs(Math.sin(u.yaw))*u.d,
     d=Math.abs(Math.cos(u.yaw))*u.d+Math.abs(Math.sin(u.yaw))*u.w;
   check(Math.abs(u.x-2700)>=8+w*.5,'central walk',u.x,u.z);
   for(let j=0;j<i;j++){
     const v=a.vehicles[j],l=Math.abs(Math.cos(v.yaw))*v.w+Math.abs(Math.sin(v.yaw))*v.d,
       h=Math.abs(Math.cos(v.yaw))*v.d+Math.abs(Math.sin(v.yaw))*v.w;
     if(Math.abs(u.x-v.x)<(l+w)*.5&&Math.abs(u.z-v.z)<(h+d)*.5)check(false,'vehicle overlap',u.x,u.z,v.x,v.z)
   }
 }
 let tri=0,bytes=0,units=0;const unique=new Set();
 a.root.traverse(o=>{
   const g=o.geometry;if(!g)return;
   units++;if(unique.has(g))return;
   unique.add(g);tri+=(g.index?.count||g.attributes.position.count)/3;
   for(let b of [...Object.values(g.attributes),g.index])if(b){
      bytes+=b.array.byteLength;check(b.array.every(Number.isFinite),o.name)
   }
 });
 console.log({count,steps,metres:Math.round(metres),models:a.totals,bodies:pieces.length,uniqueTriangles:Math.round(tri),KiB:Math.round(bytes/1024),units});
 console.log(JSON.stringify(failures));if(failures.length)process.exitCode=1
}
