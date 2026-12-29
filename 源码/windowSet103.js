// Ocean Mirror · six two-seat tables. Shared Blender meshes keep both the
// original wrap UVs and a second, unique Cycles atlas. Axes are +Y up, +Z
// towards the sitter's knees. All distances are metres in the lobby frame.
const WindowSet103=(()=>{
 'use strict';
 const T3=WindowSculpt103,meshCache=new Map(),batches=new Map(),tables=[];
 const decoded={},coffee=[],roomLoads=[];
 let satin,frame,cloth,sharedFloor,anchor,ready=false;
 function maps(){
   if(decoded.Stone)return decoded;
   for(const [k,bytes] of Object.entries(T3.maps)){
     const room=k==='Day'||k==='Evening';
     const tex=modelMap('海镜 · '+k,bytes,!room&&k!=='Stone',!room,false,room?roomLoads:null);
     if(room){
       tex.mapping=T.CubeUVReflectionMapping;tex.generateMipmaps=false;
       tex.magFilter=tex.minFilter=T.LinearFilter;tex.anisotropy=1
     }
     decoded[k]=tex
   }
   return decoded
 }
 // r160 reads CubeUV image.height when compiling a material, before
 // the first frame. A cached build or a direct camera export can reach
 // this point in the very task that started the two image decodes.
 async function prepareRoom(){
    if(!decoded.Day||decoded.Day.image&&decoded.Evening.image)return;
    await Promise.all(roomLoads);
    const {Day,Evening}=decoded;
    if(Day.image&&Evening.image)return;
    // On an image error, keep lighting with the surviving capture. If
    // both decodes failed, use a neutral 128px-face CubeUV of equal size.
    let fill=Day.image||Evening.image;
    if(!fill){
       fill=document.createElement('canvas');fill.width=384;fill.height=512;
       const ctx=fill.getContext('2d');ctx.fillStyle='#857e73';ctx.fillRect(0,0,fill.width,fill.height)
    }
    for(const tex of [Day,Evening])if(!tex.image){
       tex.image=fill;tex.needsUpdate=true;tex.userData.degraded=true
    }
 }
 function geometry(group,level){
    const id=group+level;
    if(meshCache.has(id))return meshCache.get(id);
    if(group==='vessel'||group==='saucer'){
       // The Blender objects interleave in the exported index stream.
       // Share the source attributes. The uncut service (also used by the
       // liner's tea trolley) keeps its original index and draw range.
       const source=geometry('cup',level),g=new T.BufferGeometry();
       for(const [k,attr] of Object.entries(source.attributes))g.setAttribute(k,attr);
       // Optional fourth byte: 0 for liquid, 1…254 to ease out the baked
       // cup-foot shadow on the empty saucer. Untouched vec3 attributes
       // supply 1.0 for w in GLSL. The spoon starts outside the cleared area.
       const {surface103:src,position:p,normal:n}=source.attributes,dst=new Uint8Array(src.count*4);
       for(let i=0;i<src.count;i++){
          dst[4*i]=src.array[3*i];dst[4*i+1]=src.array[3*i+1];dst[4*i+2]=src.array[3*i+2];
          let mark=255;
          if(group==='vessel'&&coffee[level][i])mark=0;
          if(group==='saucer'&&n.getY(i)>.5&&p.getY(i)>.009&&p.getY(i)<.015){
             mark=1+Math.round(254*R8.smooth(.045,.067,Math.hypot(p.getX(i),p.getZ(i))))
          }
          dst[4*i+3]=mark
       }
       g.setAttribute('surface103',new T.BufferAttribute(dst,4,true));
       const parts=T3.setting[level][group];
       const indices=new Uint16Array(parts.reduce((n,[,count])=>n+count,0));
       let offset=0;
       for(const [first,count] of parts){
          indices.set(source.index.array.subarray(first,first+count),offset);
          offset+=count
       }
       g.setIndex(new T.BufferAttribute(indices,1));
       g.name=source.name+(group==='saucer'?' · 留碟':' · 手持');
       g.boundingSphere=source.boundingSphere.clone();g.boundingBox=source.boundingBox.clone();
       meshCache.set(id,g);return g
    }
    const [sx,sy,lods]=T3.groups[group],[n,ne,raw]=lods[level];
    const buf=islandBytes(raw),u16=new Uint16Array(buf),s16=new Int16Array(buf),s8=new Int8Array(buf);
    const xyz=new Float32Array(n*3),normal=new Int8Array(n*3),tangent=new Int8Array(n*4);
    const uv=new Uint16Array(n*2),grain=new Float32Array(n*2),pigment=new Float32Array(n*3),finish=new Uint8Array(n*3);
    if(group==='cup')coffee[level]=new Uint8Array(n);
    for(let i=0;i<n;i++){
      const j=i*11,k=i*22,y=i*3;
      xyz[y]=s16[j]/sx;xyz[y+1]=s16[j+1]/sy;xyz[y+2]=s16[j+2]/sx;
      for(let t=0;t<3;t++)normal[y+t]=s8[k+6+t];
      for(let t=0;t<4;t++)tangent[i*4+t]=s8[k+9+t];
      const [title,c,r,m,paint]=T3.swatches[s8[k+13]];
      if(group==='cup'&&(title==='坚果棕咖啡'||title==='牛乳'))coffee[level][i]=1;
      uv[i*2]=u16[j+7];uv[i*2+1]=u16[j+8];
      grain[i*2]=u16[j+9]/32000-.2;grain[i*2+1]=u16[j+10]/32000-.2;
      pigment.set(c,y);finish[y]=Math.round(r*255);finish[y+1]=Math.round(m*255);finish[y+2]=paint?255:0
    }
    const g=new T.BufferGeometry();
    for(const [name,val,num,unit=false] of [
      ['position',xyz,3],['normal',normal,3,true],['tangent',tangent,4,true],
      ['uv',uv,2,true],['uv1',grain,2],['color',pigment,3],['surface103',finish,3,true]
    ])g.setAttribute(name,new T.BufferAttribute(val,num,unit));
    g.setIndex(new T.BufferAttribute(new Uint16Array(buf,n*22,ne),1));
    g.name='汐线 · '+group+' · '+['近','中','远'][level];
    g.computeBoundingSphere();g.computeBoundingBox();meshCache.set(id,g);
    return g
 }
 function finishMat(district){
    const t=maps();
    const base=new T.MeshStandardMaterial({vertexColors:true,side:T.FrontSide,
       roughness:1,metalness:1,envMapIntensity:1.17});
    const m=district(base,'汐线 · 开放木孔、上釉瓷与缎铜');
    // A clone of the material must not clone a partially decoded Texture.
    base.dispose();
    Object.assign(m,{map:t.Stone,roughnessMap:t.Orm,aoMap:t.Orm,aoMapIntensity:.64,
       normalMap:t.Tangent,envMap:t.Day});
    m.normalScale.set(.75,.75);
    const patch=m.onBeforeCompile;
    m.customProgramCacheKey=()=> 'oceanMirror-oblique-v6';
    m.onBeforeCompile=(sh,...a)=>{
       patch.call(m,sh,...a);
       sh.uniforms.diningEvening103={value:t.Evening};
       const vary='varying vec4 vFinish103; varying vec2 fibers103;\n';
       // The model matrix follows the wrist. Project the coffee, meniscus
       // and milk back onto gravity, expanding only the wetted edge to meet
       // the bowl's tapered inner wall (radius 47–50 mm over 28 mm height).
       sh.vertexShader=vary+'attribute vec4 surface103;\n'+sh.vertexShader
          .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
            vec2 slope103=vec2(0.);
            if(surface103.w==0.){
               slope103=vec2(modelMatrix[0].y,modelMatrix[2].y)/modelMatrix[1].y;
               objectNormal.xz+=objectNormal.y*slope103;
               #ifdef USE_TANGENT
                  objectTangent.y-=dot(slope103,objectTangent.xz);
               #endif
            }`)
          .replace('#include <begin_vertex>',`#include <begin_vertex>
            if(surface103.w==0.){
               float edge103=smoothstep(.036,.046,length(position.xz));
               transformed.xz/=1.+edge103*2.18*dot(slope103,position.xz);
               transformed.y-=dot(slope103,transformed.xz);
            }`)
          .replace('ptExchange=(modelMatrix*vec4(transformed,1.)).xyz;',`
            vFinish103=vec4(surface103.xyz,surface103.w==0.?0.:1.-surface103.w);
            fibers103=uv1;
            ptExchange=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`);
       // PMREMGenerator treats the six raw in-memory images as a cubemap
       // texture, which has the opposite x direction to a render target.
       const room=T.ShaderChunk.envmap_physical_pars_fragment
        .replace('textureCubeUV( envMap, worldNormal, 1.0 )','windowRay103(worldNormal,1.)')
        .replace('textureCubeUV( envMap, reflectVec, roughness )','windowRay103(reflectVec,roughness)');
       sh.fragmentShader=vary+'uniform sampler2D diningEvening103;\n'+sh.fragmentShader
        .replace('#include <envmap_physical_pars_fragment>',`
          vec4 windowRay103(vec3 r,float blur){
             r.x=-r.x;
             return mix(textureCubeUV(envMap,r,blur),textureCubeUV(diningEvening103,r,blur),live9);
          }
          `+room)
        .replace('#include <map_fragment>',`
          float detail103=1.-smoothstep(3.4,10.5,length(vViewPosition));
          float mapped103=vFinish103.z*detail103;
          vec3 paint103=texture2D(map,vMapUv).rgb;
          vec2 layer103=texture2D(roughnessMap,vRoughnessMapUv).rg;
          layer103.x=mix(layer103.x,.845,vFinish103.w);
        `)
        .replace('#include <color_fragment>',`#include <color_fragment>
          diffuseColor.rgb=mix(diffuseColor.rgb,paint103,mapped103);
          float weave103=step(.71,vFinish103.x)*vFinish103.z;
          // The yarn repeats are independent of the atlas and fade before
          // the two directions become subpixel at the camera's distance.
          vec2 f103=fibers103*vec2(94.,129.);
          float resolve103=1.-smoothstep(.16,.491,max(fwidth(f103.x),fwidth(f103.y)));
          diffuseColor.rgb*=1.+weave103*resolve103*.097*cos(f103.x*6.283185)*cos(f103.y*6.283185);
          if(weave103>.5&&ptExchange.x<355.){
             float dark103=1.-step(.39,vColor.r);
             diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.989,1.017,1.047),
               vec3(.43,.16,.076)*(.84+diffuseColor.g*2.48),dark103);
          }
        `)
        .replace('#include <roughnessmap_fragment>',
           'float roughnessFactor=clamp(mix(vFinish103.x,layer103.y,mapped103),.129,.98);')
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish103.y;')
        .replace('#include <normal_fragment_maps>',`
          vec3 grain103=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;
          grain103.xy*=normalScale*mapped103;
          normal=normalize(tbn*normalize(vec3(grain103.xy,max(.63,grain103.z))));`)
        .replace('#include <aomap_fragment>',`
          float cut103=1.-(1.-layer103.x)*mapped103*aoMapIntensity;
          reflectedLight.indirectDiffuse*=cut103;
          reflectedLight.indirectSpecular*=mix(.27,1.,cut103);
          reflectedLight.directDiffuse*=mix(.73,1.,cut103);
          float pile103=1.-clamp(dot(normal,normalize(vViewPosition)),.0,1.);
          reflectedLight.indirectDiffuse*=1.+.195*weave103*pile103*pile103;`)
    };
    m.defines={...(m.defines||{}),USE_UV1:''};
    return m
 }
 function tray(code,key,g,m,cap){
    const o=new T.InstancedMesh(g,m,cap);
    o.name='海镜 · '+code+' · '+key;o.count=0;
    o.castShadow=false;o.receiveShadow=true;o.userData.windowDetail103=true;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);anchor.add(o);
    const b={o,select:packScene9.selected(o),n:0};batches.set(key,b);return b
 }
 function runner(district){
    const material=district(new T.MeshStandardMaterial({roughness:.95,metalness:0,side:T.FrontSide}),'织毯 · 回潮');
    const patch=material.onBeforeCompile;
    material.customProgramCacheKey=()=> 'oceanMirror-carpet-v3';
    material.onBeforeCompile=(sh,...a)=>{
       patch.call(material,sh,...a);
       sh.uniforms.tableContact103={value:decoded.Contact};
       sh.vertexShader='varying vec2 carpet103;\n'+sh.vertexShader.replace('ptExchange=(modelMatrix*vec4(transformed,1.)).xyz;',`
         carpet103=uv;
         ptExchange=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`);
       sh.fragmentShader='varying vec2 carpet103;uniform sampler2D tableContact103;\n'+sh.fragmentShader
         .replace('#include <color_fragment>',`
          vec2 local103=(carpet103-.5)*2.;
          float seat103=step(355.,ptExchange.x);
          float rank103=step(-578.,ptExchange.z)+step(-572.,ptExchange.z);
          float mirror103=2.*seat103-1.;
          vec2 e103=local103*vec2(1.108,1.048);
          e103.y+=.049*cos(3.7*e103.x+rank103)*mirror103;
          float round103=length(pow(abs(e103),vec2(1.57)));
          if(round103>1.)discard;
          float edge103=1.-smoothstep(.008,.026,abs(round103-.894));
          float fringe103=1.-smoothstep(.002,.009,abs(round103-.933));
          vec3 sea103=mix(vec3(.205,.246,.247),vec3(.072,.171,.176),seat103);
          vec3 sand103=vec3(.618,.482,.328);
          float band103=local103.y+.45*local103.x*mirror103+.176*sin(3.29*local103.x+rank103);
          vec3 tuft103=mix(sea103*.67,sea103*1.29,smoothstep(-.33,-.30,band103));
          tuft103=mix(tuft103,mix(sea103,vec3(.476,.457,.366),.52),smoothstep(.3,.319,band103));
          float detail103=1.-smoothstep(2.7,9.,length(vViewPosition));
          float thread103=1.-smoothstep(.014,.042,abs(fract(3.95*band103)-.45));
          float rim103=smoothstep(.977,.991,round103);
          tuft103=mix(tuft103,sand103,.51*edge103+.92*fringe103+.71*rim103+.22*thread103*detail103);
          float weave103=sin(local103.x*547.)*cos(local103.y*452.);
          float knit103=1.-smoothstep(.004,.009,max(fwidth(carpet103.x),fwidth(carpet103.y)));
          diffuseColor.rgb=tuft103*(.98+.102*weave103*knit103);
          vec3 tex103=texture2D(tableContact103,carpet103).rgb;
          float shadow103=dot(tex103,vec3(.31,.23,.46));
         `)
         .replace('#include <aomap_fragment>',`
            reflectedLight.indirectDiffuse*=pow(shadow103,1.49);
            reflectedLight.directDiffuse*=mix(.29,1.,shadow103);
            reflectedLight.indirectSpecular*=shadow103;
         `)
    };
    return material
 }
 function seatMatrix(x,y,z,yaw){
   return new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)
 }
 function install(foyer,district,points){
    if(anchor)throw Error('Duplicate lobby furniture');
    anchor=R8.group('海镜 · 窗边汐线茶席',foyer.node);
    frame=[foyer.x,foyer.y,foyer.z];
    satin=finishMat(district);cloth=runner(district);
    sharedFloor=new T.PlaneGeometry(4.582,2.796);sharedFloor.rotateX(-PI/2);
    const seatHeight=.006;
    const carpets=tray('织毯','inlay',sharedFloor,cloth,points.length);
    for(const [x,z]of points){
        const n=tables.length;
        const list=[];
        const add=(key,X,Y,Z,yaw=0)=>{
           const part={id:n*8+list.length,key,t:seatMatrix(X,Y,Z,yaw)};
           list.push(part);return part
        };
        add('chair',x-1.234,seatHeight,z,PI/2);
        const chair=add('chair',x+1.234,seatHeight,z,-PI/2);
        add('table',x,seatHeight,z);
        add('cup',x-.397,.8235+seatHeight,z+.035,2.31);
        const cup=add('cup',x+.407,.8235+seatHeight,z-.062,-.328);
        add('posy',x+.027,.8235+seatHeight,z-.282,.02+n*1.327);
        tables.push({x,z,list,tier:-1,chair,cup});
        carpets.o.setMatrixAt(n,seatMatrix(x,seatHeight,z,0))
    }
    carpets.o.count=points.length;carpets.o.instanceMatrix.needsUpdate=true;carpets.o.computeBoundingSphere();
    ready=true
 }
 function update(cam,q,force){
    if(!ready)return;
    const p=cam.position;
    anchor.visible=frame[1]-.83<p.y&&p.y<frame[1]+9.2&&Math.hypot(p.x-frame[0],p.z-frame[2])<61.9;
    if(!anchor.visible)return;
    let changed=!!force;
    for(const table of tables){
       const d=Math.hypot(p.x-frame[0]-table.x,p.z-frame[2]-table.z,p.y-frame[1]-.77);
       const near=[1.87,3.14,4.81][q]||3.14;
       const mid=[6.11,9.2,13.586][q]||9.2;
       const tier=d<near+(table.tier===0?.71:0)?0:d<mid+(table.tier<=1?.91:0)?1:2;
       if(tier!==table.tier){changed=true;table.tier=tier}
    }
    if(!changed)return;
    arrange()
 }
 // Guest recycling runs independently of the camera. Update both halves
 // in the same tick even when the camera has not crossed a LOD boundary.
 function tea(x,z,take){
    const table=tables.find(a=>{
       const m=a.chair.t.elements;
       return Math.hypot(frame[0]+m[12]-x,frame[2]+m[14]-z)<.02
    });
    if(!table)return null;
    const cup=table.cup;
    if(take&&!cup.hand){
       // Keep the same instance shader for the room probes and local
       // lighting. The guest animates this object's world transform.
       cup.hand=new T.InstancedMesh(geometry('vessel',table.tier<0?2:table.tier),satin,1);
       cup.hand.name='海镜 · 水青釉咖啡杯';
       cup.hand.receiveShadow=true;cup.hand.userData.windowDetail103=true
    }
    cup.key=take?'saucer':'cup';
    if(table.tier>=0)arrange();
    return take?cup.hand:null
 }
 function arrange(){
    for(const b of batches.values())b.n=0;
    for(const a of tables)for(const {id,key,t,hand} of a.list){
       const name=key+a.tier;
       if(key==='saucer')hand.geometry=geometry('vessel',a.tier);
       if(key==='posy'&&a.tier===2)continue;
       const g=batches.get(name)||tray(key,name,geometry(key,a.tier),satin,tables.length*2);
       if(g.select.set(g.n,id))g.o.setMatrixAt(g.n,t);
       g.n++
    }
    for(const [name,b]of batches)if(name!=='inlay')b.select.flush(b.n)
 }
 function audit(){
    return {anchor,tables,batches,geometry,decoded,satin,cloth}
 }
 return {install,update,audit,tea,prepareRoom}
})();
