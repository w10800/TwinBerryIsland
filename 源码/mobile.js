// Touch devices keep full, 32-bit positions for the collision-independent
// scene graph. Static normals, material coordinates and colours are smaller
// on the GPU. Animation streams, skin weights and index buffers are unchanged.
if(liteDevice&&ren.capabilities.isWebGL2){
 const packed=new Set();
 scene.traverse(o=>{
  const g=o.geometry;
  if(!g||packed.has(g)||!g.attributes.position||g.attributes.position.count<128)return;
  packed.add(g);
  for(const key of ['normal','color','finishUV']){
   const a=g.getAttribute(key);
   if(!a||a.isInterleavedBufferAttribute||a.usage!==T.StaticDrawUsage||!(a.array instanceof Float32Array))continue;
   const count=a.array.length;
   if(key==='normal'){
    const v=new Int16Array(count);
    for(let i=0;i<count;i++)v[i]=Math.round(clamp(a.array[i],-1,1)*32767);
    g.setAttribute(key,new T.BufferAttribute(v,a.itemSize,true))
   }else{
    const v=new Uint16Array(count);
    for(let i=0;i<count;i++)v[i]=T.DataUtils.toHalfFloat(a.array[i]);
    g.setAttribute(key,new T.Float16BufferAttribute(v,a.itemSize))
   }
  }
 });
 packed.clear()
}
