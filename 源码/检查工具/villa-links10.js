// Reachability audit. Each floor gets a separate obstacle map at its true
// elevation. The flood fill starts beside the elevator and never crosses
// guardrails, stairs, glass or furniture. The walking tests cover level changes.
(()=>{
 const missed=[],reached=[],stats=[];
 for(let id of ['A','D','C1','C2']){
  const s=byId[id],{actions,heights}=Villa10.homes[id];
  for(let y of heights){
   let span=id==='A'?31:18,step=.224,n=Math.ceil(span*2/step)+1,l=Math.ceil(41/step);
   const to=(u,v)=>Math.round((u+span)/step)+n*Math.round((v+15)/step);
   const uv=i=>[(i%n)*step-span,Math.floor(i/n)*step-15];
   let area=new Uint8Array(l*n),q=[to(-3.81,-3.17)],k=0;area[q[0]]=1;
   const ok=i=>{
    if(i<0||i>=area.length||area[i])return false;
    let [u,v]=uv(i);
    if(abs(u)>span-.24||v<=-14.5)return false;
    let [x,z]=local(s,u,v);
    area[i]=2;
    if(abs(surfaceAt(x,z,y)-y)>.224||solidAtFoot(x,z,y,.29,1.84,false))return false;
    area[i]=1;q.push(i);return true
   };
   while(k<q.length){const i=q[k++];for(let d of [1,-1,n,-n])ok(i+d)}
   stats.push([id,+y.toFixed(3),k]);
   const list=actions.filter(o=>o.y===y).map(r=>[r.key,r.x,r.z]);
   if(y===2)list.push(['entry',0,-7.11],['pool',0,id==='A'?13.65:11.09]);
   if(y===heights.at(-1))list.push(['roof',...project(s,...entries['villa10'+id].slice(0,2))]);
   if(y===levels.lookout)list.push(['compass',0,7.15],['topstair',-19.8,7.76]);
   if(y===levels.sunset)list.push(['sun',0,7.31]);
   if(y===heights[1]&&id!=='A')list.push(['topstair',-13.895,7.83]);
   if(y===heights.at(-1))list.push(['toplanding',id==='A'?-19.8:-13.895,-3.6]);
   for(let [key,x,z] of list){
    let i=to(x,z);
    if(![0,1,-1,n,-n].some(d=>area[i+d]===1))missed.push([id,y,key,x,z]);
    else reached.push(key)
   }
  }
 }
 return JSON.stringify({stats,reached:reached.length,missed})
})()
