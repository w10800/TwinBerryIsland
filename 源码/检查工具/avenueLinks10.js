// Flood from an open point on the covered boulevard. Every tested destination
// needs a route on the same component as the street, with a 36 cm clearance.
(()=>{
 const x0=224,z0=-495,step=.39,w=604,h=266,
       status=new Int8Array(w*h),path=new Int32Array(w*h),fifo=new Int32Array(w*h),bad=[],goals=[];
 let tail=0,front=0,visits=0;
 const X=k=>x0+(k%w)*step,Z=k=>z0+Math.floor(k/w)*step,K=(x,z)=>Math.round((z-z0)/step)*w+Math.round((x-x0)/step);
 const tryIt=(k,from)=>{
    if(k<0||k>=w*h||status[k])return;
    status[k]=-1;
    const x=X(k),z=Z(k);
    if(x<=224||x>456.86||z<=-495||z>=-395.216)return;
    visits++;
    const y=supportAt(x,z,1.79,.361);
    if(y<1.48||y>2.1||solidAtFoot(x,z,y,.361,bodyHeight,false))return;
    path[k]=from;status[k]=1;fifo[tail++]=k
 };
 tryIt(K(347,-449),-1);
 while(front<tail){
   const k=fifo[front++];for(let d of [1,-1,w,-w])tryIt(k+d,k)
 }
 function test(name,x,z,slack=.71){
   let best=-1,d=slack;
   for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
      const k=K(x,z)+w*j+i;
      if(status[k]!==1)continue;
      const q=hypot(X(k)-x,Z(k)-z);
      if(q<d){best=k;d=q}
   }
   if(best<0){bad.push([name,x,z,supportAt(x,z,1.79,.361),solidAtFoot(x,z,supportAt(x,z,1.79,.361),.361,bodyHeight,false)?.kind]);return}
   let n=0;while(best!==-1){n++;best=path[best]}
   goals.push([name,+((n-1)*step).toFixed(2)])
 }
 for(let b of CivicQuarter10.sites){
    for(let s of [-1,1])test(b.id+(s===1?' front':' rear'),b.x,b.z+15.679*s*b.s);
    test(b.id+' lift',b.x,b.z-5.941*b.s);
    test(b.id+' service',b.locations[0].loc[0],b.locations[0].loc[2])
 }
 for(let a of CivicQuarter10.actions)if(a.y<2.42)test(String(a.label),a.x,a.z);
 for(let [name,x,z] of [['port',226,-397],['main 3',254,-396.04],['main 4',411,-396.04],
    ['hotel 1',258,-493.83],['hotel 2',376,-493.83],['east',455.97,-444]])test(name,x,z,1.388);
 return {bad,visits,reachable:tail,targets:goals.length,examples:goals.slice(-6)}
})()
