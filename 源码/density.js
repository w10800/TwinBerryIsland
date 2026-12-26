Skyline9.finish();
// Keep structural silhouettes visible across the lagoon and only submit small
// objects near the player's sightline. Instance matrices are copied at a coarse
// spatial interval, independent of animation and the mirror's eye.
const density=(()=>{
 const bulk=[],leafBatch=landscapeGroup('椰林'),smallRound=new T.CylinderGeometry(1,1,1,6,1,true);
 for(let g of [world,pathGroup]){
  for(let o of [...g.children]){
   if(!o.isInstancedMesh||!o.instanceColor)continue;
   const m=o.material,a=o.geometry;
   if(m===leaf){
    const k=palms.indexOf(a);
    if(k<0)continue;
    for(let i=0;i<o.count;i++){
     const pose=new T.Matrix4();o.getMatrixAt(i,pose);
     const shade=new T.Color();o.getColorAt(i,shade);
     let gap=clamp(pose.elements[5]*2.47,19,34);
     leafBatch.add(pinnate[k],archipelagoPlants.solidLeaf,pose,shade,0,gap,true);
     leafBatch.add(a,m,pose,shade,gap,10000,true)
    }
    g.remove(o);
    continue
   }
   if(m!==instWood&&m!==joinery.beam&&m!==archipelagoPlants.shrub)continue;
   if(m===archipelagoPlants.shrub&&!o.frustumCulled)continue;
   if(o.count<34)continue;
   const mesh=o.instanceMatrix.array.slice(),ink=o.instanceColor.array.slice();
   const coarse=a===joinery.beamGeometry?new T.InstancedMesh(boxG,instWood,o.count):
      a===roundG?new T.InstancedMesh(smallRound,instWood,o.count):null;
   if(coarse){
    coarse.setColorAt(0,color('#fff'));coarse.receiveShadow=coarse.castShadow=true;
    coarse.name='Distance timber';coarse.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(coarse)
   }
   const ranges=new Float32Array(o.count*3);
   for(let i=0;i<o.count;i++){
    let j=i*16;
    const w=hypot(mesh[j],mesh[j+1],mesh[j+2]),h=hypot(mesh[j+4],mesh[j+5],mesh[j+6]),d=hypot(mesh[j+8],mesh[j+9],mesh[j+10]);
    const size=max(w,h,d),thick=min(w,h,d),round=a===roundG;
    let reach=(round?(w>.114?284:w>.052?145:w>.026?89:56):size>2&&thick>.05?354:size>.8?209:size>.3?108:61);
    if(m===archipelagoPlants.shrub)reach=size>.7?71:56;
    if(a===joinery.beamGeometry)reach=size>2?388:144;
    ranges[i*3]=reach;ranges[i*3+1]=size*1.29+4.35;ranges[i*3+2]=round?23+min(13,w*56):23+min(15,thick*54)
   }
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);
   bulk.push({o,mesh,ink,coarse,ranges})
  }
 }
 leafBatch.finish();
 const pos=new V(1e6,0,0),prev=new V(),dir=new V();
 let old=-3,prevHidden=false;
 detailCallbacks.push((camera,q,force)=>{
  camera.getWorldDirection(dir);
  const eye=camera.position,hidden=game.inside()&&eye.y< -2.6&&P.z> -11.7;
  world.visible=pathGroup.visible=!hidden;
  if(hidden!==prevHidden){prevHidden=hidden;old=-1}
  if(hidden)return;
  if(!force&&pos.distanceToSquared(eye)<2.31*2.31&&old===q&&dir.dot(prev)>.994)return;
  pos.copy(eye);prev.copy(dir);old=q;
  const factor=q===0?.53:q===1?.81:1;
  const half=Math.atan(Math.tan(camera.fov*rad*.5)*hypot(1,camera.aspect));
  const angle=cos(half+.233);
  const overview=eye.y>33;
  for(let {o,mesh,ink,coarse,ranges} of bulk){
   let i0=0,i1=0;
   for(let i=0;i<mesh.length/16;i++){
    let k=i*16,dx=mesh[k+12]-eye.x,dy=mesh[k+13]-eye.y,dz=mesh[k+14]-eye.z,r2=dx*dx+dy*dy+dz*dz;
    let maxR=ranges[i*3];
    if(r2>sq(overview?maxR*1.54:maxR*(maxR>230?1:factor)))continue;
    const margin=ranges[3*i+1];
    // Allow a surrounding caster margin for objects just beyond the frame.
    if(!overview&&r2>sq(24+margin)&&dx*dir.x+dy*dir.y+dz*dir.z<angle*sqrt(r2)-margin)continue;
    const cheap=coarse&&r2>sq(ranges[i*3+2]*factor);
    const target=cheap?coarse:o,j=cheap?i1++:i0++;
    target.instanceMatrix.array.set(mesh.subarray(k,k+16),16*j);
    target.instanceColor.array.set(ink.subarray(i*3,i*3+3),3*j)
   }
   for(let target of coarse?[o,coarse]:[o]){
    target.count=target===o?i0:i1;target.visible=target.count>0;
    if(!target.visible)continue;
    target.instanceMatrix.needsUpdate=target.instanceColor.needsUpdate=true;
    target.computeBoundingSphere()
   }
  }
 });
 function sq(n){return n*n}
 return bulk.length
})();
