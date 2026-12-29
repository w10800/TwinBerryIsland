// Four free-standing screens in 海镜. A printing spans one gently bowed
// sheet. Each folding leaf has its own drape and hinge, without a backing
// wall through the two outer aisles. The masters are in 海镜工坊/screens.py.
const WindowScreens103=(()=>{
 'use strict';
 const master=SilkMasters103,cache=new Map(),pieces=[];
 let root;
 function meshOf(code,layer){
   const rec=master[code][layer];
   if(typeof rec==='string')return meshOf(rec,layer);
   const key=code+'/'+layer;
   if(cache.has(key))return cache.get(key);
   const [n,nI,encoded]=rec,buffer=islandBytes(encoded);
   const signed=new Int16Array(buffer),u=new Uint16Array(buffer);
   const byte=new Uint8Array(buffer),sb=new Int8Array(buffer);
   const xyz=new Float32Array(3*n),nor=new Int8Array(3*n),col=new Float32Array(3*n);
   const uv=new Uint16Array(2*n),rm=new Uint8Array(2*n);
   for(let i=0;i<n;i++){
     const p=i*9,j=i*18;
     for(let d=0;d<3;d++){
        xyz[3*i+d]=signed[p+d]/12000;
        nor[3*i+d]=sb[j+6+d];
        // These are Blender diffuse_color values stored with a 1/2.2 power.
        col[3*i+d]=(byte[j+9+d]/255)**2.2
     }
     uv[2*i]=u[p+6];uv[2*i+1]=u[p+7];
     rm[2*i]=byte[j+16];rm[2*i+1]=byte[j+17]
   }
   const geo=new T.BufferGeometry();
   for(const [attr,array,size,norm=false] of [['position',xyz,3],['normal',nor,3,true],
     ['color',col,3],['uv',uv,2,true],['inlay103',rm,2,true]]){
     geo.setAttribute(attr,new T.BufferAttribute(array,size,norm))
   }
   geo.setIndex(new T.BufferAttribute(new Uint16Array(buffer,n*18,nI),1));
   geo.computeBoundingSphere();geo.computeBoundingBox();cache.set(key,geo);
   return geo
 }
 function material(district,key,caption){
   const silk=key!=='frame',print=silk&&master[key].image;
   const base=new T.MeshStandardMaterial({vertexColors:true,
     side:silk?T.DoubleSide:T.FrontSide,roughness:1,metalness:0,transparent:silk&&!print,
     opacity:silk&&!print?.709:1,depthWrite:!silk||!!print});
   const m=district(base,caption);base.dispose();
   if(print)m.map=modelMap(caption,print,false,true);
   // Printed silk is backed with fine paper and scatters light. Write
   // its own depth so occlusion from the wall louvers stays behind
   // the painting. Only the two open linen screens pass a silhouette.
   m.forceSinglePass=true;
   const fix=m.onBeforeCompile;
   m.customProgramCacheKey=()=> 'twin-weave-v4/'+(print?'print':silk?'gauze':'timber');
   m.onBeforeCompile=(sh,...args)=>{
      fix.call(m,sh,...args);
      const vary='varying vec4 thread103; varying vec2 panel103;\n';
      sh.vertexShader=vary+'attribute vec2 inlay103;\n'+sh.vertexShader
        .replace('#include <uv_vertex>','#include <uv_vertex>\nthread103=vec4(uv,inlay103);panel103=position.xy;');
      sh.fragmentShader=vary+sh.fragmentShader
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(thread103.z+textureVariation103,.04,1.);')
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=thread103.w;')
        .replace('#include <color_fragment>',`#include <color_fragment>
          float textureVariation103=0.;
          vec2 fiber103=${print?'thread103.xy*vec2(451.,225.)':silk?'panel103*vec2(128.,148.)':'thread103.xy*vec2(37.,19.)'};
          float clarity103=1.-smoothstep(.127,.498,max(fwidth(fiber103.x),fwidth(fiber103.y)));
          ${silk?`
          float weft103=cos(6.283185*fiber103.x)*cos(6.283185*fiber103.y);
          float hem103=smoothstep(.0,.024,min(thread103.y,1.-thread103.y));
          diffuseColor.rgb*=.891+.109*hem103+.083*weft103*clarity103;
          ${print?'':`
          // Undyed flax has heavier warp bundles at irregular intervals.
          // The two yarns fade independently at grazing angles.
          vec2 cords103=panel103*vec2(39.6,46.3);
          vec2 jitter103=texture2D(shuffle9,panel103*vec2(.73,.89)).rb-.5;
          cords103+=.374*jitter103+.038*sin(panel103.yx*vec2(7.2,5.03));
          vec2 thin103=1.-smoothstep(vec2(.14),vec2(.482),fwidth(cords103));
          vec2 slub103=cos(6.283185*cords103)*thin103;
          float weight103=dot(slub103,vec2(.059,.028))+.037*jitter103.r;
          diffuseColor.rgb*=1.+weight103;
          diffuseColor.a*=1.-.038*clarity103*(1.-weft103)+.627*weight103;
          textureVariation103=.62*weight103;
          `}
          `:`
          float grain103=sin(fiber103.x*6.283185+.86*sin(fiber103.y));
          diffuseColor.rgb*=1.+clarity103*.069*grain103*(1.-thread103.w);
          `}`);
      if(silk)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
          // Scatter light through the textile on the side facing away
          // from the window. Retain the room's day and evening light.
          float hemShade103=1.-.32*pow(abs(thread103.y*2.-1.),7.);
          outgoingLight+=diffuseColor.rgb*mix(vec3(.18,.19,.19),vec3(.219,.155,.096),live9)*hemShade103;
          #include <opaque_fragment>`)
   };
   return m
 }
 function install(m,district,block,shade){
   if(root)throw Error('海镜 · 重复安装屏风');
   root=R8.group('海镜 · 双汀四屏',m.node);
   const brass=material(district,'frame','烟熏白蜡 · 铜榫与影青收头');
   // On either side of the elevator there is a full-width corridor.
   // Stagger the glazed paintings and the airy accordion screens.
   for(const [key,title,x,z,angle] of [
      ['herons','随潮 · 鹭影',18.235,-.94,.113],
      ['wings','银流 · 飞鱼',-18.281,6.481,-.087],
      ['reed','海雾 · 透青',-18.409,-.758,.157],
      ['linen','晚汐 · 杏纱',18.061,6.564,-.143]
   ]){
      const g=R8.group(title,root,x,0,z);
      g.rotation.y=angle;
      const wood=meshOf(key,'joinery'),leaf=meshOf(key,'silk');
      const textile=material(district,key,title);
      for(const [geo,mat,what] of [[wood,brass,'骨架'],[leaf,textile,'绢面']]){
         const o=new T.Mesh(geo,mat);o.name=title+' · '+what;
         o.castShadow=false;o.receiveShadow=true;g.add(o)
      }
      // The centre of the timber outline is not at each object's pivot.
      const bb=wood.boundingBox.clone().union(leaf.boundingBox);
      const d=bb.getSize(new V()),b=bb.getCenter(new V());
      const cx=x+b.x*cos(angle)+b.z*sin(angle),cz=z+b.z*cos(angle)-b.x*sin(angle);
      block(m,cx,cz,d.x,d.z,0,bb.max.y,'screen',angle);
      // Find the turned feet in the exported wood mesh itself. Cluster
      // the coplanar bottom rims along local X and ground each separately.
      const pos=wood.attributes.position,rims=[];
      for(let i=0;i<pos.count;i++)if(pos.getY(i)<.0002)rims.push([pos.getX(i),pos.getZ(i)]);
      rims.sort((a,b)=>a[0]-b[0]);
      const feet=[];
      for(let [u,v] of rims){
         const f=feet.at(-1);
         if(!f||u-f.r>.116)feet.push({l:u,r:u,a:v,b:v});
         else{f.r=u;f.a=min(f.a,v);f.b=max(f.b,v)}
      }
      for(let rim of feet){
         const u=.5*(rim.l+rim.r),v=.5*(rim.a+rim.b);
         shade(m,x+u*cos(angle)+v*sin(angle),z+v*cos(angle)-u*sin(angle),
             .75*(rim.r-rim.l),.78*(rim.b-rim.a),0,.15,'shoe',angle)
      }
      pieces.push({key,title,x,z,cx,cz,angle,d,g,wood,leaf,textile,feet})
   }
 }
 return {install,audit:()=>({root,pieces})}
})();
