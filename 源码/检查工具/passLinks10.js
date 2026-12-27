(()=>{
 const graph=typeof IslandLines10==='undefined'?walks:IslandLines10.survey().walks;
 const legs=graph.filter(e=>/pass(West|East)10/.test(e.from.id??e.from)||/pass(West|East)10/.test(e.to.id??e.to));
 const before={...P},oldTime=state.time,oldEye=cam.position.clone();
 const saved={},report=[],failed=[];let count=0;
 const f=n=>Math.round(n*1000)/1000;
 if(legs.length!==4)failed.push(['M1 步行换乘',legs.length]);
 try{
   for(const k of ['road','greenway','liner','coastRide','riverRide']){saved[k]=partial9[k];partial9[k]=null}
   clearKeys();place(0,-9,0,0,1.72);cam.position.set(0,4,0);PassRoad10.tick(state.time,0);
   for(const {points} of legs)for(let mode of ['','scooter']){
     const s=points[0],t=points.at(-1);
     place(s.x,s.z,0,0,s.y);state.travel=mode;
     let distance=0,err=0,ok=true,grade=0;
     for(let i=1;i<points.length&&ok;i++){
       const a=points[i-1],b=points[i],dist=hypot(b.x-a.x,b.z-a.z);
       const n=Math.ceil(dist/.146);
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);distance+=hypot(dist,b.y-a.y);
       for(let j=1;j<=n;j++){
         const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,expected=a.y+(b.y-a.y)*j/n;
         const y0=P.y;count++;
         const moved=traverseGround(x,z);
         if(!moved||hypot(P.x-x,P.z-z)>.059||abs(P.y-expected)>1.426){
           const y=supportAt(x,z,P.y),o=solidAtFoot(x,z,y,.394,1.987,false)||[-.38,.515].map(d=>solidAtFoot(x+d*sin(P.yaw),z-d*cos(P.yaw),y,.166,1.22,false)).find(Boolean);
           failed.push([s.id,t.id,mode||'步行',i,f(x),f(z),f(y0),f(y),f(expected),o?.kind||o||null,o?.x,o?.z]);ok=false;break
         }
         grade=max(grade,abs(P.y-y0));
         err=max(err,abs(P.y-expected))
       }
     }
     if(ok&&abs(P.y-t.y)>.162)failed.push(['抵达',s.id,t.id,f(P.y),f(t.y)]);
     report.push([s.id,t.id,mode||'步行',f(distance),f(err),f(grade),points.length])
   }
 }finally{
   Object.assign(partial9,saved);clearKeys();state.time=oldTime;
   place(before.x,before.z,before.yaw,before.pitch,before.y);cam.position.copy(oldEye);PassRoad10.tick(state.time,0)
 }
 return {failed,count,report}
})()
