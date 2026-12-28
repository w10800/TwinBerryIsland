(()=>{
 // With a downwards camera, all directions are in the candidate set.
 // Compare the real forest records with the instance matrices submitted
 // at flight height. Street rows alone cannot stand in for wild trees.
 const camera=cam.clone(),saved=cam.clone(),layer=Nature10.root.children.filter(m=>m.name==='天际 · 林海');
 const report={views:0,near:0,middle:0,edge:0,visible:0,visits:[],failed:[]};
 const key=(x,z)=>x+';'+z;
 function crowns(){
   const ids=new Set();
   for(const mesh of layer){
     const m=mesh.instanceMatrix.array;
     for(let i=0;i<mesh.count;i++)ids.add(key(m[i*16+12],m[i*16+14]))
   }
   return ids
 }
 try{
   for(const [x,z] of [[-4390,-3260],[4380,-3650],[2260,-2100]]){
     camera.position.set(x,606,z);camera.lookAt(x,1,z);camera.updateMatrixWorld();
     for(const q of [1,2]){
        const far=(q===2?1188:989)*1.42;
        Nature10.update(camera,q,true);
        const ids=crowns(),rings=[[0,0],[0,0],[0,0]];
        Nature10.forTrees(x,z,far,(u,h,v,height,type)=>{
           if(type===4)return;
           const d=Math.hypot(x-u,z-v,606-h-.46*height)/far;
           const j=d<.55?0:d>.67&&d<.76?1:d>.93&&d<.997?2:-1;
           if(j<0)return;
           rings[j][0]++;
           if(ids.has(key(u,v)))rings[j][1]++
        });
        const [[a,b],[c,d],[e,f]]=rings;
        report.near+=a;report.middle+=c;report.edge+=e;report.visible+=b+d+f;
        report.views++;report.visits.push({x,z,q,rings});
        if(a<50||c<50||e<50||b!==a||d<c*.25||d>c*.90||f)report.failed.push(['林缘密度',x,z,q,rings]);
        Nature10.update(camera,q,true);
        const again=crowns();
        if(again.size!==ids.size||[...again].some(id=>!ids.has(id)))report.failed.push(['静止镜头闪烁',x,z,q])
     }
   }
 }finally{Nature10.update(saved,2,true)}
 return report
})()
