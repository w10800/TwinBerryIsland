(()=>{
 let groups=[],fail=[],visible=[],counts=[];
 Villa10.root.traverse(o=>{if(o.isGroup&&o.name.startsWith('手工细部'))groups.push(o)});
 const near=y=>{
  let v=0,tris=0;
  cam.position.copy(y);cam.updateMatrixWorld(true);
  for(let fn of detailCallbacks)fn(cam,2,true);
  for(let g of groups)if(g.visible){v++;g.traverseVisible(o=>{if(o.isMesh)tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3})}
  return [v,Math.round(tris)]
 };
 for(let [id,site] of Object.entries(Villa10.homes)){
  let s=byId[id];
  for(let [label,x,y,z] of [['entry',0,3.63,-5.4],['landing',id==='A'?27.76:16.4,site.heights[1]+1.63,id==='A'?2.53:8.33]]){
   let [u,v]=local(s,x,z),q=near(new V(u,y,v));
   visible.push([id,label,...q]);if(!q[0])fail.push([id,label])
  }
  let water=[];
  site.home.traverse(o=>{if(o.material?.name==='浴池 · 折射、天光与水纹')water.push(o)});
  let p=site.actions.find(a=>a.key==='tub');
  place(...local(s,p.x,p.z),0,0,p.y);discover();
  if(state.nearest!==p.act){fail.push('tap'+id);continue}
  if(site.settings.tub)interact();
  for(let i=0;i<90;i++)ticks.forEach(fn=>fn(i*.04,.04));
  if(site.settings.tub||water.some(m=>m.parent.visible))fail.push('initial drain '+id);
  discover();
  interact();
  for(let i=0;i<20;i++)ticks.forEach(fn=>fn(i*.04,.04));
  for(let m of water){
   const u=m.material.uniforms;
   if(!m.parent.visible||u.depth10.value<.2||u.depth10.value>.6||u.pour10.value!==1)fail.push('flow'+id)
  }
  for(let i=0;i<90;i++)ticks.forEach(fn=>fn(i*.04,.04));
  for(let m of water){
   if(!m.parent.visible||m.material.uniforms.depth10.value<.99||m.material.uniforms.pour10.value!==0)fail.push('fill'+id)
  }
  discover();interact();for(let i=0;i<90;i++)ticks.forEach(fn=>fn(i*.04,.04));
  if(!water.length||water.some(m=>m.parent.visible))fail.push('drain'+id);
  counts.push([id,water.length])
 }
 let far=near(new V(0,225,0));if(far[0]||far[1])fail.push('far LOD');
 return JSON.stringify({groups:groups.length,visible,far,baths:counts,bad:fail})
})()
