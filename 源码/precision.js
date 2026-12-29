// Preserve world positions, including millimetre gaps on shutters, at full
// precision. Unit normals and linear vertex colours do not need 32 bits each.
// Shared BufferGeometry objects are processed once and stay reusable.
const packScene9=(()=>{
 const done=new WeakSet();
 const half=ren.capabilities.isWebGL2&&T.DataUtils?.toHalfFloat;
 // Use normalised bytes for matte static meshes. Polished or transparent
 // pieces retain finer normals. Keep HDR colours and the shadow end of
 // the sRGB curve in half precision, where a linear 8-bit step is visible.
 function matteColor(a){
    for(let i=0;i<a.length;i++){
       const c=a[i];
       if(c>1||c<0||c<.096&&abs(c*255-Math.round(c*255))>(c<.012?.061:c<.033?.19:.32))return false
    }
    return true
 }
 function compact(g,mat){
   const count=g?.attributes?.position?.count;
   if(!count||count<140||done.has(g))return;
   done.add(g);
   for(let key of ['normal','color','finishUV','zone100']){
     const attr=g.getAttribute(key);
     if(!attr||attr.normalized||attr.isInterleavedBufferAttribute||attr.usage!==T.StaticDrawUsage||
        !(attr.array instanceof Float32Array)||attr.itemSize!==3)continue;
     const source=attr.array;
     if(key==='normal'){
       const matte=mat&&!mat.transparent&&(mat.isMeshLambertMaterial||mat.isMeshBasicMaterial||
         mat.isMeshPhongMaterial&&mat.shininess<=34);
       const target=matte?new Int8Array(source.length):new Int16Array(source.length);
       const unit=matte?127:32767;
       for(let i=0;i<target.length;i++)target[i]=Math.round(clamp(source[i],-1,1)*unit);
       g.setAttribute(key,new T.BufferAttribute(target,3,true))
     }else if(key==='color'&&matteColor(source)){
       const target=new Uint8Array(source.length);
       for(let i=0;i<target.length;i++)target[i]=Math.round(source[i]*255);
       g.setAttribute(key,new T.BufferAttribute(target,3,true))
     }else if(half){
       const out=new T.Float16BufferAttribute(source.length,3),target=out.array;
       for(let i=0;i<target.length;i++)target[i]=half(source[i]);
       g.setAttribute(key,out)
     }
   }
 }
 function sweep(){
   scene.traverse(o=>{
     if(!o.isSkinnedMesh&&!o.userData?.keepFloats)compact(o.geometry,o.material)
   });
 }
 function finish(){
   sweep();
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
         if(!a)continue;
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


 // Traversing every building once per shadow, sea, pool and full-colour
 // pass is costly on the expanded map. Update the visible branches once,
 // with parents before children, before any pass hides reflective surfaces.
 // Rigs, camera overrides and other specialised nodes keep Three's traversal.
 const ordinary=T.Object3D.prototype.updateMatrixWorld,signCentre=new V();
 function visibleWorld(o){
   const reach=o.userData.signRange10;
   if(reach&&o.parent){
      signCentre.copy(o.position).applyMatrix4(o.parent.matrixWorld);
      o.visible=signCentre.distanceToSquared(cam.position)<reach
   }
   if(!o.visible)return;
   if(o.updateMatrixWorld!==ordinary||o.isBone){o.updateMatrixWorld(true);return}
   o.updateWorldMatrix(false,false);
   const list=o.children;
   for(let i=0;i<list.length;i++)visibleWorld(list[i])
 }
 return {compact,finish,sweep,horizon,selected,visibleWorld}
})();
