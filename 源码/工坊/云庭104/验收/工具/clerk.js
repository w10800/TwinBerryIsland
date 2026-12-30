let staff=null,seen=0,errors=[];
for(const r of A.floors.filter(r=>r.open||!r.n||r.n===2||r.top)){
 const p=r.office;
 cam.position.set(p.x,r.y+1.642,p.z);cam.lookAt(r.clerk.x,r.y+1.4,r.clerk.z);
 state.time+=.26;A.update(cam,1);
 const actor=scene.getObjectByName('云庭 · 窗口值班员');
 if(!actor?.visible){errors.push([r.id,'missing']);continue}
 actor.updateMatrixWorld(true);const bones=[];actor.traverse(o=>{if(o.isBone)bones.push(o)});
 if(bones.length<16||!bones.every(o=>o.matrixWorld.elements.every(Number.isFinite)))errors.push([r.id,'bones',bones.length]);
 if(staff&&staff!==actor)errors.push([r.id,'repeated allocation']);
 staff=actor;seen++
}
cam.position.set(16000,444,18000);A.update(cam,1);
if(staff?.visible)errors.push('not culled');
console.log('staff',seen,errors.length,errors.slice(0,2));write('staff',{seen,errors})
