(()=>{
 // No GPU readback. Run in the disposable game harness after terrain setup.
 const system=LakeShore10,failed=[],frames=[],moon=waveTime.value;
 const check=(ok,name,where)=>{if(!ok&&failed.length<17)failed.push([name,where])};
 const camera=cam.clone(),amount=system.footprints.length;
 const visits=[
   [-4616,25,-2977,-2.63875,-.25705,61],
   [-4809.07,5.225,-2993.35,1.26168,-.15525,58],
   [-4794.658,2.557,-3000.861,-1.20153,-.129,59],
   [3863.954,3.066,-2817.097,.2375,-.129,59]
 ];
 let tested=0,beach=0,trees=0,animals=0;
 const drive=(x,y,z,a,p,fov,q=2)=>{
   camera.position.set(x,y,z);camera.rotation.set(p,-a,0,'YXZ');camera.fov=fov;
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   system.refresh(camera,q,true);
   let n=0;
   for(let mesh of system.root.children)if(mesh.visible){
     check(mesh.count<=mesh.instanceMatrix.count,'instance cap',mesh.name);
     for(let j=0;j<mesh.count;j++){
        const d=mesh.instanceMatrix.array,k=j*16;
        check(Number.isFinite(d[k]+d[k+5]+d[k+10]+d[k+12]+d[k+13]+d[k+14]),'non-finite matrix',mesh.name);
        if(mesh.name.includes('涟漪')||mesh.name.includes('微波')||mesh.name.includes('睡莲')||mesh.name.includes('䴙')){
           if(x<0)check(!system.corridor(d[k+12],d[k+14],.41),'throwing corridor',mesh.name)
        }
        if(mesh.name.includes('䴙'))animals++;
        if(mesh.name.includes('卵石')||mesh.name.includes('香蒲'))beach++;
        if(mesh.name.includes('露根'))trees++;
        n++
     }
   }
   check(n>0&&system.states.active,'missing detail',x);
   check(system.states.draws<=14&&system.states.triangles<(q===0?42000:86000),'submission budget',{...system.states});
   tested+=n;return {...system.states}
 };
 try{
    for(const u of visits){
       const mobile=drive(...u,0),high=drive(...u,2);
       frames.push({eye:u.slice(0,3),mobile,high})
    }
    for(const a of system.footprints){
       check(system.clear(a.x,a.z,a.r*1.208),'stone setback',[a.x,a.z]);
       check(!system.corridor(a.x,a.z,a.r),'stone in throw',[a.x,a.z]);
       check(a.y-a.height<groundY(a.x,a.z)+.182,'ungrounded stone',[a.x,a.z])
    }
    for(const site of LakeWalk100.sites){
       for(let q of [site.entry,site.station,site.extra].filter(Boolean)){
          check(!solidAtFoot(q.x,q.z,q.y,.3,1.81,false),'occupied stop',q.toArray())
       }
    }
    for(let j=0;j<7;j++){
       waveTime.value=j*3.941;drive(...visits[2])
    }
    check(trees>0,'tree anchor coverage');check(beach>0,'shoreline coverage');check(animals>0,'bird visibility');
    camera.position.set(1,3,1);system.refresh(camera,0,true);
    check(!system.root.visible&&system.root.children.every(o=>!o.visible&&!o.count),'distance culling')
 }finally{waveTime.value=moon;system.refresh(cam,2,true)}
 return JSON.stringify({count:tested,bedrock:amount,trees,beach,animals,placements:system.counts,frames,failed})
})()
