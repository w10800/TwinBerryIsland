(()=>{
 let fails=[],visit=[];
 Guests9.clear();sound.enabled=false;
 const step=.38,w=234,d=191;
 let missing=0;
 for(let n=0;n<13;n++){
   let y=1.9+5.5*n,queue=[[117,39]],seen=new Set(),access=0,possible=0;
   while(queue.length){
     let [i,j]=queue.pop(),k=i*d+j;
     if(i<0||i>=w||j<0||j>=d||seen.has(k))continue;
     seen.add(k);let x=75+(i-117)*step,z=-335.7+(j-39)*step,h=surfaceAt(x,z,y);
     if(abs(h-y)>.15||solidAtFoot(x,z,h,.279,1.825,false))continue;
     access++;
     queue.push([i-1,j],[i+1,j],[i,j-1],[i,j+1]);seen.add(k+100000)
   }
   for(let a of Mall10.features.filter(a=>abs(a.y-y)<.1)){
     let i=Math.round((a.x-75)/step)+117,j=Math.round((a.z+335.7)/step)+39;
     if(!seen.has(i*d+j+100000)){
       missing++;
       if(![[1,0],[0,1],[-1,0],[0,-1]].some(([dx,dz])=>seen.has((i+dx)*d+j+dz+100000)))fails.push([a.label,a.x,y,a.z])
     }else possible++
   }
   visit.push([n+1,access,possible])
 }
 return {visit,missing,fails}
})()
