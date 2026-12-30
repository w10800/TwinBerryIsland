// Standalone, isolated test render. No network and no shared-profile state.
const riverRenderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
globalThis.riverRenderer=riverRenderer;
function tile104(n){
 const a=new Uint8Array(96*96*4);
 for(let i=0;i<96*96;i++){
  const u=(i%96)/96,v=Math.floor(i/96)/96;
  const k=n===.5?4:12;
  const x=Math.round(n*255+k*Math.sin(117.69*i+31)*Math.cos(164.5*i)+(n===.18?6*Math.sin(151*u+3*Math.sin(v*12.57)):0));
  a.set([x,x,x,255],i*4)
 }
 const tex=new THREE.DataTexture(a,96,96);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.needsUpdate=true;return tex
}
globalThis.maps104={grain:tile104(.5),wood:tile104(.18),deck:tile104(.23),stone:tile104(.29),rock:tile104(.24),fabric:tile104(.44),skyDay:tile104(.45)};
globalThis.capture104=(photos,{T,M,cam,scene,nightMix,frameStep,place,R8,ren,S})=>{
 const keys=location.hash.slice(1).split(','),images=document.createElement('canvas');
 const w=928,h=522,n=keys.length===1?1:2;images.width=n*w;images.height=Math.ceil(keys.length/n)*h;
 document.body.appendChild(images);const ctx=images.getContext('2d');
 ren.setSize(w,h);ren.debug.onShaderError=(gl,program,v,f)=>{throw Error(gl.getShaderInfoLog(v)+gl.getShaderInfoLog(f))};
 const hemi=new T.HemisphereLight(0xfff6eb,0xb4c8d9,1.85),sun=new T.DirectionalLight(0xfff0ce,1.29),warm=new T.PointLight(0xffeac3,3,12,1.1);
 sun.position.set(112,238,-124);scene.add(hemi,sun,warm);
 for(let [i,key] of keys.entries()){
   const p=photos[key],night=p.minute>1100;
   nightMix.value=night?.88:.02;hemi.intensity=night?.836:1.92;sun.intensity=night?.233:1.17;warm.intensity=night?4.22:2.44;
   scene.background=new T.Color(night?0x172342:0xbddde8);
   place(...p.pose);cam.position.set(...p.eye);cam.lookAt(...p.look);cam.fov=p.fov;
   warm.position.set(...p.eye);warm.position.y+=.85;
   frameStep(2);frameStep(p.quality==='light'?0:2);
   for(let m of ['plain','brushed','wool','oak','travertine'])R8[m].needsUpdate=true;
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.map&&o.material.map.image?.width===1)o.material.onBeforeRender()});
   ren.render(scene,cam);
   ctx.drawImage(ren.domElement,i%n*w,Math.floor(i/n)*h)
 }
}
