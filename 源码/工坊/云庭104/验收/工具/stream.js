const stats={samples:0,objects:0,triangles:0,peak:0,peakMeshes:0,peakActive:0,peakCached:0,glass:0,meshKinds:0,firstPerson:0,roots:0,fail:[]};
const assert104=(p,...tags)=>{if(!p)stats.fail.push(tags)};
for(const key of Object.keys(TwinAssets104[1]))for(let t=0;t<2;t++){
 const g=TwinFurniture104.geometry(key,t),P=g.attributes.position;
 assert104(['position','normal','uv','cast104'].every(k=>g.attributes[k].count===P.count&&g.attributes[k].array.every(Number.isFinite)),key,t,'bad UVs/normals');
 assert104(g.index.array.every(i=>i>=0&&i<P.count),key,t,'index');
 stats.meshKinds++
}
const batch=+args.find(a=>a.startsWith('--chunk='))?.split('=')[1];
const include=r=>isNaN(batch)?[1,2,5,8,r.t.n].includes(r.floor):r.host.variant===batch;
for(const r of A.floors.filter(include)){
 const p=r.stop;
 cam.position.set(p.x,r.y+1.61,p.z);cam.lookAt(r.x,r.y+1.3,r.z+2);
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 for(const q of [0,1,2]){
   A.update(cam,q);
   const t=A.stats();
   assert104(t.focus.includes(r.id),r.id,q,'no room',t);
   assert104(t.visible<=[4,6,9][q]&&t.cached<=[6,9,13][q],r.id,q,'stream budget');
   stats.peakActive=max(stats.peakActive,t.visible);stats.peakCached=max(stats.peakCached,t.cached);
   stats.samples++;
   if(!r.live)continue;
   let m=0,count=0;
   r.live.node.traverse(o=>{
     if(!o.isMesh)return;
     if(o.geometry.attributes.position.count<3)stats.fail.push([r.id,'invalid mesh']);
     count+=(o.geometry.index?.count||o.geometry.attributes.position.count)*(o.isInstancedMesh?o.count:1)/3;m++
   });
   stats.triangles+=count;stats.peak=max(stats.peak,count);stats.objects+=m;stats.peakMeshes=max(stats.peakMeshes,m);
   if(!r.open&&(r.n||!r.wing)){
      const layer=r.host.root.getObjectByName('云庭 · '+r.name),window=layer.getObjectByName('云庭 · 可见楼层');
      assert104(window.visible&&window.geometry.drawRange.count>0,r.id,q,'opaque inner window');stats.glass++
   }
 }
 if(!r.live)continue;
 if(r.parts.some(q=>q.kind==='landmark'&&q.style==='grove')){
   assert104(r.live.trees104?.length===7,r.id,'tree count');
   for(const t of r.live.trees104){
      assert104(t.root===.785&&t.tip>t.canopyBottom+.11,r.id,'tree section',t);
      stats.roots++
   }
 }
 for(const p of r.points.filter(p=>['office','study','pause','table','exhibit','terrace'].includes(p.kind))){
    place(p.x,p.z,0,0,p.y);discover();state.nearest.fn();if(!Trips.active){stats.fail.push([r.id,p.kind,'missing']);continue}
    Trips.tick(.05);Trips.lens();
    const mesh=[];r.host.root.updateMatrixWorld(true);r.live.node.traverseVisible(o=>{if(o.isMesh)mesh.push(o)});
    const dir=cam.getWorldDirection(new V());
    const rays=new T.Raycaster(cam.position,dir,.016,.262);
    const hit=rays.intersectObjects(mesh,false)[0];if(hit)stats.fail.push([r.id,p.kind,'lens obstructed',hit.object.name]);
    Trips.leave(true);stats.firstPerson++
 }
 if(!(stats.samples%45))await new Promise(f=>setTimeout(f,14))
}
cam.position.set(20652,456,-394);A.update(cam,0);
assert104(!A.stats().visible,'release');
write('stream'+(isNaN(batch)?'':batch),stats);console.log(JSON.stringify({...stats,fail:stats.fail.length}),JSON.stringify(stats.fail.slice(0,7)));
