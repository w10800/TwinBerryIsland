(()=>{
 const {actions,targets}=Portside10;let results=[];
 for(let [id,p] of Object.entries(targets)){
   let feats=actions.filter(a=>hypot(a.x-p.x,a.z-p.z)<(id==='portFilm'?21.93:17));
   let levels=[...new Set(feats.map(a=>a.y))];
   for(let y of levels){
     let group=feats.filter(a=>a.y===y),lift=group.find(a=>a.label.endsWith('电梯'));
     if(!lift)continue;
     let k=.278,N=106,originX=lift.x,originZ=lift.z;
     let start=[0,0],stack=[start],seen=new Set(),valid=new Set(),K=(i,j)=>(i+200)*400+(j+200);
     while(stack.length){
       let [i,j]=stack.pop(),t=K(i,j);
       if(seen.has(t)||abs(i)>N||abs(j)>N)continue;
       seen.add(t);
       let x=originX+i*k,z=originZ+j*k,h=surfaceAt(x,z,y);
       if(abs(h-y)>.034||solidAtFoot(x,z,h,.27,1.822,false))continue;
       valid.add(t);
       stack.push([i-1,j],[i+1,j],[i,j-1],[i,j+1])
     }
     for(let a of group){
       if(!valid.has(K(Math.round((a.x-originX)/k),Math.round((a.z-originZ)/k))))results.push([id,y,a.label,a.x,a.z,valid.size])
     }
   }
 }
 return results
})()
