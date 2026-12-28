(()=>{
 // An independent check on the real indexed geometry. Sampling the water
 // vertices alone misses a submerged rim or a strip ending short of a bed.
 const M=Massif,c=M.catchment11,out=M.cataract,mesh=out.children.find(o=>o.isMesh);
 const g=mesh.geometry,{position:p,detail10:q,course10:f}=g.attributes;
 const map=new Map(),keys=(s,k)=>Math.floor(s/4)*10000+Math.floor(k/4);
 const vertex=Array.from({length:p.count},(_,i)=>[...M.local(p.getX(i),p.getZ(i)),p.getY(i),q.getX(i),f.getX(i)]);
 for(let i=0;i<g.groups[0].count;i+=3){
    const [A,B,C]=[0,1,2].map(n=>vertex[g.index.getX(i+n)]);
    const xs=[A[0],B[0],C[0]],zs=[A[1],B[1],C[1]];
    const X=B[0]-A[0],Z=B[1]-A[1],U=C[0]-A[0],V=C[1]-A[1],D=X*V-Z*U;
    if(Math.abs(D)<1e-8)continue;
    const tri={A,B,C,X,Z,U,V,D};
    for(let x=Math.floor(Math.min(...xs)/4);x<=Math.floor(Math.max(...xs)/4);x++)
    for(let z=Math.floor(Math.min(...zs)/4);z<=Math.floor(Math.max(...zs)/4);z++){
       const id=x*10000+z;
       if(!map.has(id))map.set(id,[]);
       map.get(id).push(tri)
    }
 }
 function water(s,k){
    for(const {A,B,C,X,Z,U,V,D} of map.get(keys(s,k))||[]){
       const a=s-A[0],b=k-A[1],u=(a*V-b*U)/D,v=(b*X-a*Z)/D;
       if(u<-.00007||v<-.00007||u+v>1.00007)continue;
       const at=n=>A[n]*(1-u-v)+B[n]*u+C[n]*v;
       return [at(2),at(4)]
    }
 }
 const failed=[],results=[],round=n=>Math.round(n*10000)/10000;
 function check(label,n,loc,age=true){
    let gaps=0,dry=0,peak=0,back=0,low=999,prev,prevT,first,peakD,backD,minFly=999,rocks=0;
    for(let i=0;i<=n;i++){
      const [s,k]=loc(i/n),pair=water(s,k),P=M.spot(s,k);
      if(!pair){gaps++;first??=[s,k,'gap'];continue}
      let [y,t]=pair,d=y-M.height(P.x,P.z);
      if(d<.016){dry++;first??=[s,k,y,d]}
      low=Math.min(low,d);
      minFly=Math.min(minFly,M.clear(P.x,P.z)-y);
      if(prev!==undefined&&y-prev>peak){peak=y-prev;peakD=[s,k]}
      if(prev!==undefined&&prevT-t>back){back=prevT-t;backD=[s,k]}
      prev=y;prevT=t;
      if(typeof solidAtFoot==='function'&&solidAtFoot(P.x,P.z,y+.126,.043,.149,false))rocks++
    }
    results.push({label,n,gaps,dry,low:round(low),peak:round(peak),back:round(back),minFly:round(minFly),rocks});
    if(dry||gaps||peak>.016||age&&back>.001)failed.push([label,first,peakD,backD])
 }
 for(let [j,r] of c.streams.entries()){
   const a=j===2?11:2,b=[41,42,83.7][j];
   check(r.name,Math.ceil((b-a)*9),v=>{const p=r.at(a+v*(b-a));return [p.s,p.k]},true)
 }
 check('横湖',512,t=>[-33+45*t,-77],true);
 check('汇入口',122,t=>[55+t*7,M.streamCentre(55+t*7)]);
 check('旧溪',681,t=>{const s=c.join+(145-c.join)*t;return [s,M.streamCentre(s)]});
 let clearance=999,landings=0,miss=0;
 for(let i=0;i<vertex.length;i++){
   const [s,k,y,id]=vertex[i];
   if(id<3||id>5||q.getW(i)!==1)continue;
   const pair=water(s,k);landings++;
   if(!pair||pair[0]<y)miss++;
   else clearance=Math.min(clearance,pair[0]-y)
 }
 if(miss)failed.push(['dry landing',miss,landings]);
 return JSON.stringify({triangles:g.index.count/3,results,landings,miss,waterOverImpact:round(clearance),failed})
})()
