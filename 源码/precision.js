// Preserve world positions, including millimetre gaps on shutters, at full
// precision. Unit normals and linear vertex colours do not need 32 bits each.
// Shared BufferGeometry objects are processed once and stay reusable.
const packScene9=(()=>{
 const done=new WeakSet();
 const half=ren.capabilities.isWebGL2&&T.DataUtils?.toHalfFloat;
 function compact(g){
   const count=g?.attributes?.position?.count;
   if(!count||count<140||done.has(g))return;
   done.add(g);
   for(let key of ['normal','color','finishUV']){
     const attr=g.getAttribute(key);
     if(!attr||attr.normalized||attr.isInterleavedBufferAttribute||attr.usage!==T.StaticDrawUsage||
        !(attr.array instanceof Float32Array)||attr.itemSize!==3)continue;
     const source=attr.array;
     if(key==='normal'){
       const target=new Int16Array(source.length);
       for(let i=0;i<target.length;i++)target[i]=Math.round(clamp(source[i],-1,1)*32767);
       g.setAttribute(key,new T.BufferAttribute(target,3,true))
     }else if(half){
       const target=new Uint16Array(source.length);
       for(let i=0;i<target.length;i++)target[i]=half(source[i]);
       g.setAttribute(key,new T.Float16BufferAttribute(target,3))
     }
   }
 }
 function finish(){
   scene.traverse(o=>{
     if(!o.isSkinnedMesh&&!o.userData?.keepFloats)compact(o.geometry)
   });
   // Runtime buildings use the same packing only after the initial authoring
   // passes have finished editing their geometry.
   partial9.compress=compact
 }
 return {compact,finish}
})();
