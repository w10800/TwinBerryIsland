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
    piece(cut,{resort:'linen',shorts:'khaki',trousers:'trouser',skirt:'pleat',waist:'pleat',canvas:'sneaker'}[cut]);
    push(pos,a.position);push(cols,a.color);push(ids,a.skinIndex);
    if(cut==='skirt'||cut==='waist'){
      // Deep returns are partly occluded even when the beach key light
      // faces the skirt directly. Keep both white hem tapes untinted.
      const rows=cut==='skirt'?19:8;
      const shade=[.525,.72,1.073,1.046,1.025,.978,.61];
      for(let j=0;j<rows*85;j++){
        const gain=shade[(j%85)%7];
        for(let k=0;k<3;k++)cols[3*(offset+j)+k]*=gain
      }
    }
    for(const n of a.skinWeight.array)weights.push(n/255);
    for(const u of a.uv.array)uvs.push(u/65535);
    for(const v of a.finish103.array){
      // Shirt stripes, pearl buttons and rubber use distinct responses.
      kinds.push(v===14?6:v===8?5:v===4||v===3?4:v===12?3:v===11?2:0)
    }
    for(const i of g.index.array)index.push(offset+i)
 }
 let atlas;
 function coverage(){
   if(atlas)return atlas;
   const data=artData103.fibres;
   const [w,h,raw]=data||[1,1,'/////w=='];
   atlas=new T.DataTexture(new Uint8Array(islandBytes(raw)),w,h);
   atlas.generateMipmaps=true;atlas.minFilter=T.LinearMipMapLinearFilter;
   atlas.magFilter=T.LinearFilter;atlas.anisotropy=4;atlas.needsUpdate=true;
   return atlas
 }
 const dye={ink:[.41,.43,.68],chestnut:[2.04,1.27,.904],tea:[4.026,2.94,1.77],ash:[3.42,4.07,4.3]};
 // Bézier sweeps use either 4 or 8 profile samples. Reconstruct
 // longitudinal strand directions once per cut, including the reverse
 // side of a lock, so thin highlights follow it across triangle seams.
 function hairGeometry(shape){
   const g=mesh(shape),a=g.attributes;
   if(a.fibreDir103)return g;
   const p=a.position,uv=a.uv;
   const flow=new Int8Array(3*p.count);
   const d=new T.Vector3(),b=new T.Vector3();
   for(let i=0;i<p.count;i++){
     if(a.finish103.getX(i)!==1&&a.finish103.getX(i)!==15)continue;
     const u=uv.getX(i),v=uv.getY(i);
     const short=(i>=4&&uv.getX(i-4)===u&&uv.getY(i-4)<v)||
                 (i+4<p.count&&uv.getX(i+4)===u&&uv.getY(i+4)>v);
     const ring=short?4:8;
     const prev=i>=ring&&uv.getX(i-ring)===u&&uv.getY(i-ring)<v?i-ring:i;
     const next=i+ring<p.count&&uv.getX(i+ring)===u&&uv.getY(i+ring)>v?i+ring:i;
     if(next===prev)continue;
     d.fromBufferAttribute(p,next).sub(b.fromBufferAttribute(p,prev)).normalize();
     for(let j=0;j<3;j++)flow[i*3+j]=Math.round(127*d.getComponent(j))
   }
   g.setAttribute('fibreDir103',new T.BufferAttribute(flow,3,true));
   return g
 }
 function locks(hair,asset,root,phase){
   const basic=hair.material,base=hair.position.clone();
   let strand=null;
   const head=asset.joints[3],pose={value:new T.Vector3()},color={value:new T.Color()};
   function material(){
     const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x0b090e,shininess:28});
     m.name='发束 · 海风';m.defines={PORTRAIT_9:1};
     m.customProgramCacheKey=()=>'island-hair-105';
     m.onBeforeCompile=sh=>{
        Object.assign(sh.uniforms,{fibreMap103:{value:coverage()},strandDye103:color,comb103:pose,duskHair103:nightMix});
        const common='varying vec3 lock103,flow103;\n';
        sh.vertexShader=common+'attribute vec3 fibreDir103;attribute float finish103;uniform vec3 comb103;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
           // Project each elliptical section onto its width. This closes
           // the UV seam without a discontinuity through the highlights.
           lock103=vec3(finish103>14.5?uv.x:cos(uv.x*6.283185),uv.y,finish103);
           flow103=mat3(modelViewMatrix)*fibreDir103;
           float tail103=(1.-smoothstep(1.442,1.675,position.y))*(1.-smoothstep(-.1,-.048,position.z));
           float strand103=tail103*tail103;
           float trailing103=sin(comb103.x*2.03+position.y*19.);
           float loose103=smoothstep(.035,.161,abs(position.x));
           float air103=sin(31.*position.x+comb103.x*2.51+position.y*17.);
           transformed.x+=strand103*loose103*.0088*air103;
           transformed.y+=strand103*loose103*.006*air103;
           float wisp103=(1.-smoothstep(1.616,1.671,position.y))*smoothstep(.064,.105,position.z);
           // Only the free end of a fine strip catches a second breeze.
           if(finish103>14.5){
              float drift103=uv.y*uv.y*sin(18.325*position.z+comb103.x*2.294+position.y*11.);
              transformed.x+=(.00074+.00112*wisp103+.007*strand103)*drift103;
              transformed.z+=.00092*drift103;
           }
           transformed.x+=strand103*(.012*trailing103+.032*comb103.y);
           transformed.y+=strand103*(.006*trailing103-.008*comb103.y);
           transformed.z-=strand103*(.016*cos(comb103.x*2.54+position.y*11.)+.084*comb103.z);
        `);
        sh.fragmentShader=common+'uniform sampler2D fibreMap103;uniform vec3 strandDye103;uniform float duskHair103;\n'+sh.fragmentShader
          .replace('#include <color_fragment>',`#include <color_fragment>
            bool card103=lock103.z>14.5;
            vec4 fibre103=texture2D(fibreMap103,lock103.xy);
            float coverage103=card103?fibre103.a:1.;
            if(coverage103<.396)discard;
            bool hair103=lock103.z<1.5||card103;
            float u103=card103?fract(4.*lock103.x)*2.-1.:lock103.x;
            float v103=lock103.y;
            float stroke103=1.86*u103+.074*sin(8.*v103+u103);
            float detail103=1.-smoothstep(.09,.42,fwidth(stroke103));
            float phase103=(sin(13.83*stroke103)+.53*sin(24.11*stroke103+v103))*detail103;
            float shift103=card103?fibre103.b-.5:0.;
            float threads103=(fibre103.g-.48)*.83+phase103*.121;
            float tip103=smoothstep(.69,1.,v103);
            float pigment103=card103?.52+1.05*fibre103.g+.29*fibre103.r:.845+.12*phase103;
            float gradient103=mix(.61,1.18,smoothstep(.0,.67,v103));
            if(hair103)diffuseColor.rgb*=strandDye103*gradient103*pigment103;
          `)
          .replace('#include <opaque_fragment>',`
            vec3 view103=normalize(vViewPosition);
            vec3 tangent103=flow103/max(.00001,length(flow103));
            float rim103=pow(1.-clamp(abs(dot(view103,normal)),0.,1.),2.35);
            vec3 h103=normalize(view103+normalize(vec3(-.56,.68,.54)));
            float j103=.062*shift103+.012*phase103+.012*sin(6.*stroke103);
            float t103=dot(h103,tangent103)+j103;
            float crest103=exp(-37.*(t103-.049)*(t103-.049))+.47*exp(-67.*(t103+.21)*(t103+.21));
            float face103=smoothstep(-.13,.85,dot(h103,normal));
            float streak103=crest103*(1.-.34*u103*u103)*face103*smoothstep(.05,.46,length(flow103));
            if(hair103){
               vec3 sheen103=mix(vec3(1.,.781,.736),vec3(.814,.871,1.),smoothstep(.0,.008,diffuseColor.b-diffuseColor.r));
               float lustre103=card103?.81+threads103:.65+.086*phase103;
               float edgeTint103=.0036*tip103+.002*max(0.,phase103);
               outgoingLight+=sheen103*lustre103*(.068*streak103+.014*rim103+edgeTint103)*(1.-.75*duskHair103);
               outgoingLight+=diffuseColor.rgb*(.144+.54*streak103);
            }else outgoingLight+=diffuseColor.rgb*(.081+.12*rim103);
            #include <opaque_fragment>`)
     };
     return m
   }
   function select(shape,tint){
     if(!shape||!artData103.cuts[shape]){
        hair.material=basic;hair.position.copy(base);hair.scale.setScalar(1);return false
     }
     const from=shape==='wind'?casts.blue:shape==='ribbon'?casts.red:shape==='hostGroom'?casts.host:asset,anchor=from.eyes[0],target=asset.eyes[0];
     const z=target[2]-anchor[2],d=1+z*2.69;
     hair.geometry=hairGeometry(shape);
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
