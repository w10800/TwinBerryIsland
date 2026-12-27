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

 // A changed view can select exactly the same static trees and rocks.
 // Track immutable source indices, not floating-point matrix values.
 // Only the active prefix is sent, even if the previous update was culled.
 function selected(o){
   const ids=new Uint32Array(o.instanceMatrix.count);
   let dirty=false;
   function set(n,id){
      if(!o.userData.split10&&ids[n]===id+1)return false;
      ids[n]=id+1;dirty=true;
      return true
   }
   function flush(n){
      const changed=dirty||o.count!==n;
      dirty=false;o.count=n;o.visible=n>0;
      if(!n||!changed)return;
      for(const a of [o.instanceMatrix,o.instanceColor]){
         a.clearUpdateRanges?.();
         a.addUpdateRange?.(0,n*a.itemSize);
         a.needsUpdate=true
      }
      if(o.frustumCulled)o.computeBoundingSphere()
   }
   return {set,flush}
 }

 // Conservative horizontal cone shared by direct and reflected cameras.
 // The water reflection can see height reversed, never the opposite shore
 // behind the camera. Leave a separate margin for nearby shadow casters.
 function horizon(){
    const front=new V(),last=new V(0,0,-2);
    let minDot=-1,dx=0,dz=0,lastRatio=0;
    function moved(camera,forced){
      camera.getWorldDirection(front);
      const ratio=camera.aspect*Math.tan(camera.fov*PI/360);
      if(!forced&&front.dot(last)>.9937&&abs(lastRatio-ratio)<.016)return false;
      last.copy(front);lastRatio=ratio;
      const len=hypot(front.x,front.z);
      if(len<.375||abs(camera.rotation.z)>.133&&abs(abs(camera.rotation.z)-PI)>.133){
        minDot=-1;return true
      }
      dx=front.x/len;dz=front.z/len;
      const taper=len-abs(front.y)*Math.tan(camera.fov*PI/360);
      minDot=taper<.08?-1:cos(Math.atan2(ratio,taper)+.242);
      return true
    }
    function outside(x,z,margin,shadow){
      if(minDot<0)return false;
      const d=x*x+z*z,stop=shadow?22+margin:6+margin;
      if(d<=stop*stop)return false;
      const reach=x*dx+z*dz+margin;
      return reach<0||reach*reach<minDot*minDot*d
    }
    return {moved,outside}
 }


 return {compact,finish,horizon,selected}
})();
