// Blender exports one indexed surface per cut, keeping the full editable
// Bézier curves, materials and bone groups in the artist file.
const Atelier103=(()=>{
 'use strict';
 const resources=new Map();
 function mesh(id){
   if(resources.has(id))return resources.get(id);
   const data=artData103.cuts[id],g=new T.BufferGeometry();
   const packed=new Uint16Array(islandBytes(data.points)),ink=new Uint8Array(islandBytes(data.shade));
   const n=packed.length/5,p=new Float32Array(n*3),normal=new Int8Array(n*3);
   const uv=new Uint16Array(n*2),rgb=new Float32Array(n*3),finish=new Uint8Array(n);
   const indices=data.skinned?new Uint8Array(n*4):null,weights=indices&&new Uint8Array(n*4);
   const tint=new T.Color();
   for(let i=0;i<n;i++){
     const a=5*i,b=(data.skinned?10:7)*i;
     p[i*3]=packed[a]/29000-.8;p[i*3+1]=packed[a+1]/29000-.2;p[i*3+2]=packed[a+2]/29000-.8;
     uv[i*2]=packed[a+3];uv[2*i+1]=packed[a+4];
     for(let j=0;j<3;j++)normal[i*3+j]=ink[b+j]-128;
     tint.setRGB(ink[b+3]/255,ink[b+4]/255,ink[b+5]/255,T.SRGBColorSpace).toArray(rgb,3*i);
     finish[i]=ink[b+6];
     if(indices){
        indices[4*i]=ink[b+7];indices[4*i+1]=ink[b+8];
        weights[4*i]=ink[b+9];weights[4*i+1]=255-weights[4*i]
     }
   }
   const set=(key,buf,k,norm=false)=>g.setAttribute(key,new T.BufferAttribute(buf,k,norm));
   set('position',p,3);set('normal',normal,3,true);set('uv',uv,2,true);set('color',rgb,3);set('finish103',finish,1);
   if(indices){set('skinIndex',indices,4);set('skinWeight',weights,4,true)}
   g.setIndex(new T.BufferAttribute(new Uint16Array(islandBytes(data.ix)),1));
   g.name='双莓岛 · '+id;g.computeBoundingSphere();resources.set(id,g);
   return g
 }
 // Unpack the tailored pieces into the same skinned draw as the
 // sailor shirt, wristwatch and skirts. Colour classes stay independent.
 function stitch(id,cut,piece,{pos,cols,index,weights,ids,uvs,kinds}){
    const g=mesh(id),a=g.attributes,offset=pos.length/3;
    const push=(dest,attr)=>{for(const x of attr.array)dest.push(x)};
    piece(cut,{resort:'linen',shorts:'khaki',trousers:'trouser',skirt:'pleat',canvas:'sneaker'}[cut]);
    push(pos,a.position);push(cols,a.color);push(ids,a.skinIndex);
    for(const n of a.skinWeight.array)weights.push(n/255);
    for(const u of a.uv.array)uvs.push(u/65535);
    for(const v of a.finish103.array){
      // Shirt stripes, pearl buttons and rubber use distinct responses.
      kinds.push(v===8?5:v===4||v===3?4:v===12?3:v===11?2:0)
    }
    for(const i of g.index.array)index.push(offset+i)
 }
 const dye={ink:[.41,.43,.68],chestnut:[2.04,1.27,.904],tea:[4.026,2.94,1.77],ash:[3.42,4.07,4.3]};
 function locks(hair,asset,root,phase){
   const basic=hair.material,base=hair.position.clone();
   let strand=null;
   const head=asset.joints[3],pose={value:new T.Vector3()},color={value:new T.Color()};
   function material(){
     const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x201e25,shininess:39});
     m.name='发束 · 海风';m.defines={PORTRAIT_9:1};
     m.customProgramCacheKey=()=>'island-hair-103';
     m.onBeforeCompile=sh=>{
        Object.assign(sh.uniforms,{strandDye103:color,comb103:pose,duskHair103:nightMix});
        const common='varying vec3 lock103;\n';
        sh.vertexShader=common+'attribute float finish103;uniform vec3 comb103;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
           lock103=vec3(uv,finish103);
           float tail103=(1.-smoothstep(1.28,1.68,position.y))*(1.-smoothstep(-.128,-.052,position.z));
           float strand103=tail103*tail103;
           transformed.x+=strand103*(.018*sin(comb103.x*1.93+position.y*14.)+.047*comb103.y);
           transformed.z-=strand103*(.017*cos(comb103.x*2.54+position.y*11.)+.116*comb103.z);
        `);
        sh.fragmentShader=common+'uniform vec3 strandDye103;uniform float duskHair103;\n'+sh.fragmentShader
          .replace('#include <color_fragment>',`#include <color_fragment>
            float weave103=lock103.x*10.3+.073*sin(lock103.y*11.);
            float fine103=1.-smoothstep(.23,1.72,fwidth(weave103));
            float fibre103=(.216*cos(weave103*6.283)+.188*sin(weave103*9.417)+.105*cos(weave103*16.21))*fine103;
            if(lock103.z<1.5)diffuseColor.rgb*=strandDye103*(.815+.292*lock103.y+fibre103);
          `)
          .replace('#include <opaque_fragment>',`
            vec3 view103=normalize(vViewPosition);
            vec3 tangent103=dFdx(vViewPosition)*dFdy(lock103.x)-dFdy(vViewPosition)*dFdx(lock103.x);
            float norm103=length(tangent103);
            tangent103/=max(.00000001,norm103);
            float rim103=pow(1.-clamp(abs(dot(view103,normal)),0.,1.),2.38);
            vec3 h103=normalize(view103+normalize(vec3(-.48,.817,.371)));
            float t103=dot(h103,tangent103);
            float streak103=exp(-27.*t103*t103)+.27*exp(-54.*(t103-.27)*(t103-.27));
            streak103*=smoothstep(.0000004,.000021,norm103)*(.8+fibre103)*smoothstep(-.14,.71,dot(h103,normal));
            if(lock103.z<1.5){
               vec3 sheen103=mix(vec3(.89,.748,.786),vec3(.657,.774,1.),smoothstep(.0,.008,diffuseColor.b-diffuseColor.r));
               outgoingLight+=sheen103*(.036*streak103+.026*rim103)*(1.-.68*duskHair103);
               outgoingLight+=diffuseColor.rgb*(.214+.71*streak103);
            }else outgoingLight+=diffuseColor.rgb*(.081+.12*rim103);
            #include <opaque_fragment>`)
     };
     return m
   }
   function select(shape,tint){
     if(!shape||!artData103.cuts[shape]){
        hair.material=basic;hair.position.copy(base);hair.scale.setScalar(1);return false
     }
     const from=shape==='wind'?casts.blue:shape==='ribbon'?casts.red:asset,anchor=from.eyes[0],target=asset.eyes[0];
     const z=target[2]-anchor[2],d=1+z*2.69;
     hair.geometry=mesh(shape);
     hair.scale.set(1,target[1]>1.617?.986:1,d);
     hair.position.set(-head[0],target[1]-head[1]-anchor[1]*hair.scale.y,target[2]-head[2]-anchor[2]*d);
     if(!strand){
        strand=material();hair.material=strand;
        partial9.lantern?.lighting?.actor(hair)
     }
     hair.material=strand;
     color.value.setRGB(...(dye[tint]||[1,1,1]));
     return true
   }
   function animate(t,stride,step){
     if(strand&&hair.material===strand)pose.value.set(t+phase,step*stride,stride)
   }
   return {select,animate}
 }
 // Reuse the Blender head and eye landmarks in the existing crowd draw.
 // Work uniforms provide their own headwear on top of this silhouette.
 function distant(type,positions,colours,parts,index,tone,hair){
    const raw=artData103.distant[type];
    const xyz=new Uint16Array(islandBytes(raw.v)),c=new Uint8Array(islandBytes(raw.c)),ix=new Uint16Array(islandBytes(raw.i));
    const offset=positions.length/3;
    const palette=[new T.Color(tone),new T.Color(hair),new T.Color(0x342321)];
    for(let i=0,j=0;i<xyz.length;i+=3,j+=4){
       const color=palette[c[j+3]];
       positions.push(xyz[i]/29000-.8,xyz[i+1]/29000-.2,xyz[i+2]/29000-.8);
       parts.push(1,0);
       colours.push(color.r*c[j]/192,color.g*c[j+1]/192,color.b*c[j+2]/192)
    }
    for(const i of ix)index.push(i+offset)
 }
 return {mesh,locks,stitch,distant}
})();
