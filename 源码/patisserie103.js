// Blender 4.5 master 甜点工坊/双莓岛·甜点工坊.blend. Preserve the artist's
// seams, loop normals, MikkTSpace handedness, measured UVs and surface slots.
// The plate is part of the SKU: one stock transform moves every material.
const Patisserie103=(()=>{
 'use strict';
 const {models,materials}=Plated103;
 const finishes=new Map(),shelves=new Map(),assignments=new WeakMap();
 const bytes=s=>{
    const src=atob(s),a=new Uint8Array(src.length);
    for(let i=0;i<a.length;i++)a[i]=src.charCodeAt(i);
    return a
 };
 const convert=new Float32Array(256);
 for(let i=0;i<256;i++){
    const c=i/255;
    convert[i]=c<.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)
 }
 // Linear data only. One tile, reused in two samplers across all counters.
 function detailMaps(){
   const src=bytes(Plated103.map),n=new Uint8Array(src.length),r=new Uint8Array(src.length);
   for(let i=0;i<n.length;i+=4){
      const x=src[i]/127.5-1,y=src[i+1]/127.5-1;
      n[i]=src[i];n[i+1]=src[i+1];n[i+2]=Math.round(127.5*(1+Math.sqrt(Math.max(0,1-x*x-y*y))));
      n[i+3]=r[i+3]=255;r[i]=src[i+2];r[i+1]=src[i+3];r[i+2]=0
   }
   function tile(data,name){
      const t=new T.DataTexture(data,128,128);
      t.name=name;t.wrapS=t.wrapT=T.RepeatWrapping;
      t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;
      t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
      return t
   }
   // Diffuse attenuation follows the actual contact surfaces read from
   // Blender. Four 128² tiles share the second UV set in both tiers.
   const atlas=expand(Plated103.contacts,256*256);
   const contactPixels=new Uint8Array(atlas.length*4);
   for(let i=0;i<atlas.length;i++){
      contactPixels[i*4]=contactPixels[i*4+1]=contactPixels[i*4+2]=atlas[i];
      contactPixels[i*4+3]=255
   }
   const contacts=new T.DataTexture(contactPixels,256,256);
   contacts.name='甜点 · 果肉与糕胚接触';contacts.channel=1;
   contacts.colorSpace=T.NoColorSpace;contacts.magFilter=contacts.minFilter=T.LinearFilter;
   contacts.needsUpdate=true;
   return {normalMap:tile(n,'甜点 · 气孔切线法线'),roughnessMap:tile(r,'甜点 · 明暗和粗糙度'),contacts}
 }
 const tiles=detailMaps();
 // Use the same moving, local shop-window return as the coffee beside the
 // display. Physical direct light stays intact. The ground/sky irradiance
 // pass is attached once by irradiance.js when it sees the seed batches.
 const finishCode=`
 vec3 pastryView=normalize(vViewPosition);
 vec3 pastryOrigin=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 vec3 pastryRay=inverseTransformDirection(reflect(-pastryView,normal),viewMatrix);
 float pastryNoV=clamp(dot(normal,pastryView),0.,1.);
 float pastryEdge=pow(1.-pastryNoV,4.);
 vec3 pastryWorld=inverseTransformDirection(normal,viewMatrix);
 float pastryUp=.5+.5*pastryWorld.y;
 vec3 pastryFill=mix(vec3(.154,.144,.135),vec3(.247,.188,.146),stillNight103);
 float pastryRough=clamp(roughnessFactor,.08,.99);
 vec3 pastryLight=shopReturn103(pastryRay,.029+.466*pastryRough*pastryRough,pastryOrigin);
 vec3 pastryF=mix(vec3(.038),diffuseColor.rgb,metalnessFactor);
 pastryF+=(1.-pastryF)*pastryEdge*.43;
 outgoingLight+=pastryLight*pastryF*(.94-.75*pastryRough);
 outgoingLight+=diffuseColor.rgb*pastryFill*(.62+.63*pastryUp)*(1.-.72*metalnessFactor);
 `;
 function finish(kind){
   if(finishes.has(kind))return finishes.get(kind);
   const shelf=kind==='shelf',d=materials[kind];
   const mat=new T.MeshStandardMaterial({
     name:shelf?'甜点 · 橱窗':d.title,
     vertexColors:true,side:T.FrontSide,map:tiles.contacts,roughness:shelf?1:d.rough,metalness:shelf?0:d.metal,
     ...(shelf?{}:{normalMap:tiles.normalMap,roughnessMap:tiles.roughnessMap,normalScale:new T.Vector2(d.relief,d.relief)})
   });
   mat.userData.plated103=kind;
   mat.customProgramCacheKey=()=>shelf?'pastry103/shelf':kind==='board'?'pastry103/wood':'pastry103/detail';
   mat.onBeforeCompile=sh=>{
     sh.uniforms.stillSky103={value:islandTextures.skyDay};
     sh.uniforms.stillLevel103=fx.quality;sh.uniforms.stillNight103=nightMix;
     const coeff='varying vec2 pastryCoeff;\n';
     if(shelf){
       sh.vertexShader=coeff+'attribute vec2 finish103;\n'+sh.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n pastryCoeff=finish103;');
       sh.fragmentShader=coeff+sh.fragmentShader.replace('#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\n roughnessFactor=pastryCoeff.x;metalnessFactor=pastryCoeff.y;')
     }else{
       sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         #ifdef USE_ROUGHNESSMAP
            diffuseColor.rgb*=mix(1.,texelRoughness.r+.048,smoothstep(.31,.84,roughness));
         #endif`)
     }
     if(kind==='board'){
       const v='varying vec3 bakeryWood;\n';
       sh.vertexShader=v+sh.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\n bakeryWood=position;');
       sh.fragmentShader=v+sh.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         float ringB=bakeryWood.z+bakeryWood.y*.537+.005*sin(bakeryWood.x*21.+bakeryWood.z*36.);
         float openB=1.-smoothstep(.001,.006,fwidth(ringB));
         float poreB=sin(731.*ringB+1.31*cos(162.*ringB));
         diffuseColor.rgb*=1.+.113*sin(142.*ringB)+openB*.125*poreB;
       `)
     }
     sh.fragmentShader='uniform float stillNight103;\n'+StillFinish10.room+sh.fragmentShader
       .replace('#include <opaque_fragment>',finishCode+'\n#include <opaque_fragment>')
   };
   finishes.set(kind,mat);return mat
 }
 // Per-attribute byte planes and differential indices keep the playable
 // asset small without requiring streaming APIs, fetch or a worker.
 function expand(data,length){
    const src=bytes(data),raw=new Uint8Array(length);
    let i=0,out=0;
    while(i<src.length){
       const op=src[i++];
       if(op<128){
          raw.set(src.subarray(i,i+op+1),out);out+=op+1;i+=op+1
       }else{
          const off=src[i++]|(src[i++]<<8);
          if(!off||off>out)throw Error('甜点资产引用越界');
          for(let j=0;j<op-124;j++,out++)raw[out]=raw[out-off]
       }
    }
    if(out!==raw.length)throw Error('甜点资产长度不符');
    return raw
 }
 function unpack(unit,pitch){
    const {n,count}=unit,size=n*pitch;
    const raw=expand(unit.packed,size+2*count),packed=new Uint8Array(size);
    for(let k=0;k<pitch;k++)
       for(let j=0;j<n;j++)packed[j*pitch+k]=raw[n*k+j];
    const ix=new Uint16Array(count);
    for(let j=0,last=0;j<count;j++)
       last=ix[j]=last+raw[size+j]+(raw[size+count+j]<<8);
    return {packed,ix}
 }
 function read(unit,height,id){
    const unitSize=1/models[id].scale;
    const {n,kind}=unit,shelf=kind==='shelf',pitch=shelf?13:20;
    const {packed,ix}=unpack(unit,pitch),d=new DataView(packed.buffer);
    const p=new Float32Array(3*n),normal=new Int8Array(3*n),c=new Float32Array(3*n);
    const uv=shelf?null:new Float32Array(2*n),tan=shelf?null:new Int8Array(4*n);
    const coeff=shelf?new Uint8Array(2*n):null,kinds=Object.values(materials);
    for(let i=0;i<n;i++){
       const off=i*pitch,k=3*i;
       p[k]=d.getInt16(off,true)*unitSize;
       p[k+1]=d.getUint16(off+2,true)*(height/65535);
       p[k+2]=d.getInt16(off+4,true)*unitSize;
       for(let j=0;j<3;j++){
          normal[k+j]=d.getInt8(off+6+j);
          c[k+j]=convert[packed[off+(shelf?9:17)+j]]
       }
       if(shelf){
          const m=kinds[packed[off+12]];
          coeff[2*i]=Math.round(m.rough*.9*255);coeff[2*i+1]=Math.round(m.metal*255)
       }else{
          for(let j=0;j<3;j++)tan[i*4+j]=d.getInt8(off+9+j);
          tan[i*4+3]=127*d.getInt8(off+12);
          uv[2*i]=d.getUint16(off+13,true)/2048;
          uv[2*i+1]=d.getUint16(off+15,true)/2048
       }
    }
    const contact=new Uint16Array(2*n);
    // The first texel in the atlas is white. Only the targeted surface
    // (top of a cake or exposed ceramic/wood) receives a contact UV.
    const tile=Plated103.islands[id.replace(/Mid$/,'')];
    if(tile&&unit.pieces[tile.tag]){
       let offset=0;
       for(const [part,tris] of Object.entries(unit.pieces)){
          const next=offset+3*tris;
          if(part===tile.tag){
             const factor=64/tile.span;
             for(let j=offset;j<next;j++){
                const i=ix[j];
                contact[2*i]=Math.round((tile.x+p[i*3]*factor)*65535/256);
                contact[2*i+1]=Math.round((tile.z+p[i*3+2]*factor)*65535/256)
             }
          }
          offset=next
       }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('uv1',new T.BufferAttribute(contact,2,true));
    g.setIndex(new T.BufferAttribute(ix,1));
    g.setAttribute('position',new T.BufferAttribute(p,3));
    g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
    g.setAttribute('color',new T.BufferAttribute(c,3));
    if(shelf)g.setAttribute('finish103',new T.BufferAttribute(coeff,2,true));
    else{
       g.setAttribute('tangent',new T.BufferAttribute(tan,4,true));
       g.setAttribute('uv',new T.BufferAttribute(uv,2))
    }
    g.name='双莓甜点 · '+id+'/'+kind;
    g.userData.plated103=id;g.userData.pieces=unit.pieces;
    g.computeBoundingBox();g.computeBoundingSphere();
    return g
 }
 function batches(id,batch){
    if(!shelves.has(id)){
       const obj=models[id],title=civicSpec.items[id.replace(/2?(?:Mid)?$/,'')].name;
       const groups=obj.surfaces.map(s=>batch(read(s,obj.height,id),finish(s.kind),'实物 · '+title,8));
       shelves.set(id,groups)
    }
    return shelves.get(id)
 }
 function edition(v){
    if(v.key==='loaf'||v.key==='bread')return v.key;
    if(assignments.has(v))return assignments.get(v);
    // A customer buying a given recipe always receives the original SKU.
    // The café, bakery and dessert bar have their own plating throughout.
    const id=v.table.id;
    let alternate;
    if(id.startsWith('tideShop_1_0_'))alternate=v.key==='bun';
    else if(id.startsWith('tideShop_1_1_'))alternate=v.key==='cake';
    else if(id.startsWith('tideShop_5_2_'))alternate=true;
    else{
       let hash=v.index;
       for(let i=0;i<id.length;i++)hash=(Math.imul(hash,31)+id.charCodeAt(i))|0;
       alternate=(hash&1)===1
    }
    const result=v.key+(alternate?'2':'');
    assignments.set(v,result);return result
 }
 function product(key,batch,selected){
    if(key!=='cake'&&key!=='bun'&&key!=='bread'&&key!=='loaf')return null;
    const display=(v,fine)=>batches((v?edition(v):key)+(fine?'':'Mid'),batch);
    return {key,height:models[key].height,display,
       get detail(){const v=selected();return display(v?.key===key?v:null,true)}}
 }
 function seed(batch){
   // Both material layouts must be encountered by the startup survey even
   // when quick launch defers texture warm-up. No extra witness geometry.
   batches('cake',batch);batches('cakeMid',batch);batches('loaf',batch)
 }
 return {product,seed,edition,tiles}
})();
