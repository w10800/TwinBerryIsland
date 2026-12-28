// Stage large, fixed vertex buffers while the loading screen or the map
// is open. This uses the same geometry references as the live renderer.
// Three's invisible material skips the draw after syncing the attributes.
// Neither simulation time nor the original scene graph is stepped here.
const Stage10=(()=>{
 'use strict';
 const enabled=!liteDevice&&ren.capabilities.isWebGL2&&(navigator.deviceMemory||8)>=8;
 const records=[],sent=new WeakSet();
 let ticket=0,timer=0,allowance=108*1048576;
 const set=new T.Scene(),camera=new T.PerspectiveCamera(),skip=new T.MeshBasicMaterial({visible:false});
 const target=enabled?new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false}):null;
 const idle=[];
 function collect(){
    const v=new V(),seen=new Set();
    scene.traverse(o=>{
       if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return;
       const g=o.geometry,p=g?.attributes.position;
       if(!p||p.count<1050||!g.index||seen.has(g)||g.morphAttributes.position||
          p.usage!==T.StaticDrawUsage||g.index.usage!==T.StaticDrawUsage)return;
       seen.add(g);
       let size=0;
       for(let a of Object.values(g.attributes)){
          if(a.usage!==T.StaticDrawUsage||a.isInterleavedBufferAttribute)return;
          size+=a.array.byteLength
       }
       if(size<43008)return;
       if(!g.boundingSphere)g.computeBoundingSphere();
       o.updateWorldMatrix(true,false);
       const r=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis();
       const {x,y,z}=v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
       if(!Number.isFinite(r+x+y+z)||r>1670)return;
       records.push({x,y,z,r,g,size})
    })
 }
 function rank(x,y,z,opening){
    const selection=[];
    for(const t of records){
       if(sent.has(t.g))continue;
       const d=hypot(x-t.x,z-t.z),v=max(0,abs(y-t.y)-t.r-6);
       // Nearer buildings already appear on the first frame. Prioritise
       // the next concentric band and reachable street-level interiors.
       if(opening?(d<144&&t.r<73||d>783+t.r||v>461):(d>112+t.r||v>39))continue;
       const cost=(d*.66+max(0,d-t.r)+v*4.3)/(1+min(t.r/17,2));
       const weight=(Math.log1p(t.size/55000)+.38)/((opening?116:16)+cost*.375);
       selection.push({t,weight})
    }
    return selection.sort((a,b)=>b.weight-a.weight)
 }
 async function send(queue,cap,batch,serial){
    let i=0;
    while(i<queue.length&&cap>=43008){
       if(serial!==ticket||fxPreference==='light'||document.hidden||ren.getContext().isContextLost()||ren.getRenderTarget())return;
       if(serial&&state.modal!=='map')return;
       let n=0,bytes=0;
       while(i<queue.length&&bytes<batch){
          const {t}=queue[i++];
          if(t.size>cap)continue;
          let o=idle[n];
          if(!o){
             o=new T.Mesh(t.g,skip);
             o.frustumCulled=false;o.matrixAutoUpdate=false;
             idle.push(o)
          }
          o.geometry=t.g;set.add(o);n++;sent.add(t.g);
          bytes+=t.size;cap-=t.size
       }
       if(!n)return;
       const shadow=ren.shadowMap.needsUpdate;
       try{
          ren.shadowMap.needsUpdate=false;
          ren.setRenderTarget(target);ren.render(set,camera);
          if(serial)allowance-=bytes
       }finally{
          ren.setRenderTarget(null);ren.shadowMap.needsUpdate=shadow;
          set.clear()
       }
       await new Promise(done=>setTimeout(done,serial?14:0))
    }
 }
 // Large road and skyline meshes can enter the view together during
 // a flight. Use a slice of the existing GPU upload allowance for the
 // nearest regional skylines while other resources are being decoded.
 function skyline(x,z){
   const choices=[];
   for(const t of records){
      const d=hypot(t.x-x,t.z-z),outside=d-t.r;
      if(outside<=655||outside>3100||t.r<119||t.size<320000||sent.has(t.g))continue;
      const weight=(t.r+min(t.size/12000,490))/(d+335);
      choices.push({t,weight})
   }
   return choices.sort((a,b)=>b.weight-a.weight)
 }
 function start(){
    if(!enabled||document.hidden||fxPreference==='light')return;
    // The microtask follows the other synchronous layout and LOD passes.
    mapLoad.push(Promise.resolve().then(()=>{
       collect();
       const x=P.x,y=P.y,z=P.z;
       return send(rank(x,y,z,true),112*1048576,9*1048576,0).then(()=>{
          const size=min(allowance,36*1048576);
          allowance-=size;
          return send(skyline(x,z),size,8*1048576,0)
       })
    }).catch(()=>{}))
 }
 function focus(id){
    if(!enabled||!records.length||allowance<43008||fxPreference==='light')return;
    const serial=++ticket;
    clearTimeout(timer);
    timer=setTimeout(()=>{
       const p=entries[id];
       if(serial!==ticket||!p||state.modal!=='map'||id!==selID)return;
       send(rank(p[0],p[2],p[1],false),min(54*1048576,allowance),3145728,serial).catch(()=>{})
    },96)
 }
 return {start,focus}
})();
