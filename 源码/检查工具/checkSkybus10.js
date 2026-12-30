(()=>{
 'use strict';
 const failed=[],counts=[],stats={checks:0,maxGripMillimetres:0,cars:0,models:0,tiers:counts};
 const check=(ok,...detail)=>{stats.checks++;if(!ok&&failed.length<22)failed.push(detail)};
 const eye=new T.PerspectiveCamera(64,1.6,.11,2000),sim=Traffic10,was=nightMix.value;
 const people=(g,role)=>{const a=[];g.traverseVisible(o=>{if(o.userData.staffRole===role)a.push(o)});return a};
 const wheel=sim.batches.find(o=>o.name.startsWith('带转向的驾驶盘'));
 const beam=sim.batches.find(o=>o.name.startsWith('近光'));
 const light=sim.batches.find(o=>o.name.startsWith('行车灯'));
 const mat=new T.Matrix4(),point=new T.Vector3(),target=new T.Vector3(),tint=new T.Color();
 const rank=[2,3,5],fibres=new WeakMap();
 stats.groomed=0;stats.grips=0;
 // Current drivers use the same Blender strand material as other staff.
 // Inspect the actual bound shader sampler and the per-vertex attributes.
 // A one-pixel fallback or an untextured material must not pass.
 function hasHairTexture(o){
   if(!o?.isMesh)return false;
   const {geometry:g,material:m}=o,attr=g.attributes;
   if(!attr.finish103)return !!m.map?.isTexture&&m.map.image?.width>1;
   if(!fibres.has(m)){
     const s={uniforms:{},vertexShader:T.ShaderLib.phong.vertexShader,fragmentShader:T.ShaderLib.phong.fragmentShader};
     m.onBeforeCompile(s,ren);
     const image=s.uniforms.fibreMap103?.value?.image;
     const valid=m.vertexColors&&image?.width===512&&image.height===192&&image.data.length===512*192*4&&
       s.fragmentShader.includes('texture2D(fibreMap103')&&s.uniforms.comb103?.value?.isVector3;
     fibres.set(m,valid)
   }
   const n=attr.position.count;
   if(!fibres.get(m)||attr.fibreDir103?.count!==n||attr.finish103.count!==n||attr.color?.count!==n)return false;
   stats.groomed++;
   return true
 }
 try{
   check(sim.batches.length<45&&wheel&&light&&beam,'车辆批次',sim.batches.length);
   for(const s of sim.types){
     const c=sim.fleet.find(v=>v.spec===s);
     check(!!c,'车型',s.name);if(!c)continue;
     stats.models++;
     eye.position.set(c.x+c.tx*4.7+c.tz*2.33,c.y+1.69,c.z+c.tz*4.7-c.tx*2.33);
     eye.lookAt(c.x,c.y+1.13,c.z);eye.updateMatrixWorld(true);
     for(let q=0;q<=2;q++){
       nightMix.value=0;sim.refresh(eye,q,true);
       check(beam.count===0&&sim.nearby.includes(c),'白天近车',s.name,q);
       nightMix.value=1;sim.refresh(eye,q,true);
       check(beam.count>0&&beam.material.opacity>.6&&wheel.count===sim.close,'夜间近光',s.name,q);
       const drivers=people(sim.root,'driver'),visitors=people(sim.root,'visitor');
       check(drivers.length>0&&drivers.length<=rank[q]&&visitors.length<=(q===2?2:1),'分级人数',q,drivers.length,visitors.length);
       check(sim.nearby.every(v=>Math.hypot(v.x-eye.position.x,v.y-eye.position.y,v.z-eye.position.z)<56.0001),'近车范围',q);
       stats.cars+=drivers.length;
       counts[q]=Math.max(counts[q]||0,drivers.length);
       for(const actor of drivers){
         let skin,hair,uniform;
         actor.traverseVisible(o=>{
           if(o.name.endsWith(' · skin'))skin=o;
           if(o.name.endsWith(' · hairMesh'))hair=o;
           if(o.name.endsWith(' · uniform'))uniform=o
         });
         check(skin?.isSkinnedMesh&&skin.material.map?.isTexture&&uniform?.isSkinnedMesh,'皮肤与制服',actor.name);
         check(hasHairTexture(hair),'驾驶员发束与纹理',actor.name);
         const grasp=skin?.morphTargetDictionary?.grasp;
         check(grasp===3&&skin.morphTargetInfluences[grasp]>.9,'驾驶员握姿',actor.name,grasp,skin?.morphTargetInfluences?.[3]);
         stats.grips++;
         for(let k of [-1,1]){
           const wrist=actor.getObjectByName(k===1?'wrist.L':'wrist.R');
           wrist.localToWorld(point.set(0,-.075,0));
           let gap=Infinity;
           for(let j=0;j<wheel.count;j++){
             wheel.getMatrixAt(j,mat);
             target.set(k*Math.cos(.218),Math.sin(.218),0).applyMatrix4(mat);
             gap=Math.min(gap,target.distanceTo(point))
           }
           stats.maxGripMillimetres=Math.max(stats.maxGripMillimetres,1000*gap);
           check(gap<.003,'握点离盘',s.name,k,gap)
         }
       }
       let white=0,red=0;
       for(let j=0;j<light.count;j++){
         light.getMatrixAt(j,mat);point.setFromMatrixPosition(mat);
         const forward=(point.x-c.x)*c.tx+(point.z-c.z)*c.tz;
         if(Math.abs(point.x-c.x)>4||Math.abs(point.z-c.z)>4||Math.abs(point.y-c.y)>2.8)continue;
         light.getColorAt(j,tint);
         if(forward>s.hl-.09&&tint.b>1&&tint.g>1)white++;
         if(forward<.09-s.hl&&tint.r>tint.g*8)red++
       }
       check(white>=2&&red>=2,'灯组前白后红',s.name,white,red);
       for(const b of sim.batches)check(b.count<=b.instanceMatrix.count,'批次溢出',b.name)
     }
   }
   check(stats.groomed===stats.grips&&stats.grips>=15,'驾驶员与发束绑定',stats.grips,stats.groomed);
   check(Greenway10.cars.every(o=>o.stop?.name==='制动灯组'&&o.rim?.position.z>1.21),'T3 车头方向');
   const hull=Greenway10.cars[0].g;
   check(hull.getObjectByName('方向盘').position.x>0,'T3 左舵');
 }finally{nightMix.value=was;sim.refresh(cam,2,true)}
 stats.maxGripMillimetres=+stats.maxGripMillimetres.toFixed(4);
 return {summary:stats,failed}
})()
