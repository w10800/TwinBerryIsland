// 一叶溪 · 泥汀。Blender 4.5 LTS source, UVs and repack tool in 溪岸工坊.
// Stream positions stay in world metres. Only a palm-sized patch is quantised.
const Bank103=(()=>{
 'use strict';
 const {abs,min,max,cos,sin,hypot,floor,PI}=Math,{noise,hash,smooth}=R8;
 const reach=14.8;
 const art=/*LITTORAL*/[];
 function decode([title,r,raw,faces]){
    const b=new DataView(islandBytes(raw)),n=b.byteLength/20;
    const p=new Float32Array(3*n),v=new Int16Array(3*n),u=new Uint16Array(2*n);
    const c=new Uint8Array(3*n),surface=new Uint8Array(2*n),tint=new T.Color();
    for(let i=0;i<n;i++){
       const l=i*20;
       for(let k=0;k<3;k++){
          p[3*i+k]=b.getInt16(l+2*k,true)*.00001;
          v[3*i+k]=b.getInt16(l+6+2*k,true)
       }
       u[2*i]=b.getUint16(l+12,true);u[2*i+1]=b.getUint16(l+14,true);
       tint.setRGB(b.getUint8(l+16)/255,b.getUint8(l+17)/255,b.getUint8(l+18)/255,T.SRGBColorSpace);
       c[3*i]=Math.round(255*tint.r);c[3*i+1]=Math.round(255*tint.g);c[3*i+2]=Math.round(255*tint.b);
       const s=b.getUint8(l+19);
       surface[2*i]=s>>6;surface[2*i+1]=s&63
    }
    const g=new T.BufferGeometry();
    g.name='泥汀 · '+title;
    g.setAttribute('position',new T.BufferAttribute(p,3));
    g.setAttribute('normal',new T.BufferAttribute(v,3,true));
    g.setAttribute('uv',new T.BufferAttribute(u,2,true));
    g.setAttribute('color',new T.BufferAttribute(c,3,true));
    g.setAttribute('siltKind',new T.BufferAttribute(surface,2));
    g.setIndex(new T.BufferAttribute(new Uint16Array(islandBytes(faces)),1));
    g.computeBoundingSphere();g.boundingSphere.radius+=.094;
    return {g,r}
 }
 // In the light tier the little objects withdraw into the bank between
 // 4.0 and 5.8 m, before landscapeGroup's 1.58 m camera hysteresis.
 const lod=`
    uniform float siltQuality;
    float siltFade103(float d){
       float r=${reach.toFixed(1)}*(siltQuality<.25?.53:siltQuality<.75?.78:1.);
       return smoothstep(.51*r,r-2.,d);
    }`;
 function litter(){
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:0,side:T.DoubleSide});
    m.name='一叶溪 · 泥汀露根与水磨石';
    m.customProgramCacheKey=()=>'vale/loft-103';
    m.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{siltQuality:fx.quality,siltNoise:{value:lut},siltGrain:{value:islandTextures.stone}});
       const vary='varying vec4 siltData; varying vec3 siltLocal;\n';
       sh.vertexShader=vary+lod+'\nattribute vec2 siltKind;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          siltData=vec4(uv,siltKind);
          siltLocal=position;
          float ebb103=siltFade103(distance(cameraPosition,instanceMatrix[3].xyz));
          transformed.y-=.082*ebb103;`);
       sh.fragmentShader=vary+'uniform sampler2D siltNoise,siltGrain;\n'+sh.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
          vec2 leafUV=siltData.xy;
          float type103=siltData.z;
          float xv103=leafUV.x-.5;
          vec2 fineUV103=siltLocal.xz+siltLocal.y*vec2(.57,.88);
          vec3 fleck103=texture2D(siltNoise,2.94*fineUV103).rgb;
          vec3 shale103=texture2D(siltGrain,fineUV103*1.71+fleck103.rg*.009).rgb;
          float wet103=1.-smoothstep(-.004,.028,siltLocal.y+.018*(fleck103.g-.5));
          float chan103=leafUV.y*7.2-.81*abs(xv103)+.18*xv103*xv103;
          float vc103=fwidth(chan103),uc103=fwidth(leafUV.x);
          if(type103>.5&&type103<1.5){
             // Both sides of the leaf have veins and foxing. Remove the
             // fine ridges as soon as their spacing falls below a pixel.
             float t103=1.-smoothstep(.014,.062+uc103,abs(xv103));
             float side103=(1.-smoothstep(.012,.058+vc103,abs(fract(chan103)-.5)))*(1.-smoothstep(.09,.52,vc103));
             float pin103=smoothstep(.63,.75,fleck103.b+.13*(fleck103.g-.5));
             diffuseColor.rgb*=1.+.179*side103+.19*t103*(1.-smoothstep(.065,.31,uc103))-.28*pin103;
          }else if(type103>1.5&&type103<2.5){
             float vein103=sin(91.*siltLocal.z+273.*siltLocal.y+7.*fleck103.r);
             diffuseColor.rgb*=clamp(.616+shale103*1.43,vec3(.62),vec3(1.49));
             diffuseColor.rgb*=1.+.085*vein103+.14*(fleck103.b-.5);
          }else{
             float rib103=sin(56.54867*leafUV.x+1.6*fleck103.g)*(1.-smoothstep(.019,.074,uc103));
             diffuseColor.rgb*=1.+.116*rib103+.14*(fleck103.g-.5);
          }
          diffuseColor.rgb*=1.-.183*wet103;`)
       .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=clamp(siltData.w/63.-.167*wet103+.163*(fleck103.b-.5),.28,.89);`)
    };
    return m
 }
 // A common, opaque colour on the shared line. Distances are interpolated
 // in metres and independent of channel width, so no second water sheet,
 // depth bias or alpha sorting is needed. Only the last handspan is mixed.
 const cap=`
    vec3 brim103(vec3 src,vec3 wp,float across,vec3 soil,vec3 grain,float sun,float dusk,float night){
       vec3 eye=normalize(cameraPosition-wp);
       float gleam=pow(1.-clamp(abs(eye.y),0.,1.),3.);
       vec3 bankTone=mix(soil*vec3(.314,.312,.251),vec3(.083,.053,.031),.41);
       vec3 film=mix(vec3(.075,.114,.077),vec3(.25,.355,.382),gleam);
       vec3 fringe=mix(bankTone,film,.153+.43*gleam+.18*grain.g);
       fringe*=(.594+.522*sun)*(.777+.468*grain.b);
       fringe*=mix(vec3(1.),vec3(.623,.586,.762),dusk)*mix(vec3(1.),vec3(.245,.342,.53),night);
       float radius=mix(.059,.218,clamp(grain.g+.38*(grain.r-.5)+.41*(grain.b-.5),0.,1.));
       float h=smoothstep(.0,1.,abs(across)/(radius*(across<0.?1.29:.88)));
       return mix(fringe,src,h);
    }
 `;
 // The two banks have separate channels. Existing rock / reed shade and
 // the withdrawing close-ups fade independently. No extra sampler in water.
 const W=2048,H=32,along=8,across=10;
 function shadeMap(banks,dots){
    const bytes=new Uint8Array(W*H*4),bins=new Map();
    for(const {x,z,r,a,s} of dots){
       for(let i=floor(x-r);i<=floor(x+r);i++)
       for(let j=floor(z-r);j<=floor(z+r);j++){
          const k=1024*i+j;
          let list=bins.get(k);if(!list)bins.set(k,list=[]);
          list.push({x,z,inv:1/(r*r),a,s})
       }
    }
    for(let side=0;side<2;side++){
       const rows=banks[side];
       for(let i=1;i<rows.length;i++){
          for(let x=0;x<along;x++){
             const t=(x+.5)/along;
             for(let y=0;y<3*across;y++){
                const lane=floor(y/across),f=(y+.5)/across-lane;
                const a=rows[i-1][lane],b=rows[i][lane],c=rows[i][lane+1],d=rows[i-1][lane+1];
                const u=t>f?a[0]*(1-t)+b[0]*(t-f)+c[0]*f:a[0]*(1-f)+c[0]*t+d[0]*(f-t);
                const v=t>f?a[2]*(1-t)+b[2]*(t-f)+c[2]*f:a[2]*(1-f)+c[2]*t+d[2]*(f-t);
                const list=bins.get(1024*floor(u)+floor(v));
                if(!list)continue;
                const p=4*(y*W+(i-1)*along+x)+side;
                for(let j=0;j<list.length;j++){
                   const q=list[j],w=1.-((u-q.x)**2+(v-q.z)**2)*q.inv;
                   if(w<=0)continue;
                   bytes[p+q.s]=max(bytes[p+q.s],Math.round(q.a*w*w*255))
                }
             }
          }
       }
    }
    const tex=new T.DataTexture(bytes,W,H,T.RGBAFormat);
    tex.name='花溪 · 贴岸阴影';tex.magFilter=T.LinearFilter;
    tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
    return tex
 }
 function margin(parent,banks,spots){
    const contact=shadeMap(banks,spots);
    const p=[],uv=[],facets=[];
    function up(a,b,c){
       const A=3*a,B=3*b,C=3*c;
       const y=(p[B+2]-p[A+2])*(p[C]-p[A])-(p[B]-p[A])*(p[C+2]-p[A+2]);
       if(y<0)facets.push(a,c,b);else facets.push(a,b,c)
    }
    for(let side=0;side<2;side++){
       const rows=banks[side];
       for(let i=0;i<rows.length;i++)for(let j=0;j<5;j++){
          const A=rows[i][j],B=rows[i][0],k=p.length/3;
          p.push(...A);
          uv.push((i*along/W+.01)*(side?1:-1),j*across/H,hypot(A[0]-B[0],A[2]-B[2]),
                  [.036,.084,.218,.494,.714][j]*(.68+.57*noise(.356*i,2*side-1+j)));
          if(!i||!j)continue;
          // Same diagonal as Skins10. Orient the two banks toward the sky.
          const a=k-6,b=k-1,c=k,d=k-5;
          up(a,b,c);up(a,c,d)
       }
    }
    const g=new T.BufferGeometry();
    g.name='花溪 · 退水线';
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('siltCoord',new T.Float32BufferAttribute(uv,4));
    g.setIndex(facets);g.computeVertexNormals();g.computeBoundingSphere();
    const m=R8.phong('溪畔 · 湿砂和腐殖土',0xffffff,14,0x151713);
    m.customProgramCacheKey=()=>'vale/loam-103';
    m.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{vTurf:{value:islandTextures.grass},vShale:{value:islandTextures.sandfall},
           vN:{value:lut},siltContact:{value:contact},siltQuality:fx.quality,
           siltSun:solar9,siltDusk:nightMix,siltNight:midnight9});
       const vary='varying vec3 siltWorld;varying vec4 siltRow;\n';
       sh.vertexShader=vary+'attribute vec4 siltCoord;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          siltWorld=position;siltRow=siltCoord;`);
       sh.fragmentShader=vary+lod+cap+`
          uniform sampler2D vN,vTurf,vShale,siltContact;
          uniform vec3 siltSun;
          uniform float siltNight,siltDusk;
          `+sh.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 vSlope=siltWorld.xz;
          vec2 vCoast=vSlope+vec2(3694.,16.);
          float taper103=siltFade103(distance(cameraPosition,siltWorld));
          float distM=siltRow.z;
          vec3 maskM=texture2D(vN,vSlope*.081).rgb;
          vec3 clayM=texture2D(vShale,vSlope*.336+.023*maskM.gb).rgb;
          vec3 leafM=texture2D(vTurf,vSlope*.247-.068*maskM.gr).rgb;
          vec3 siltM=texture2D(vN,vSlope*.571+.071*maskM.gr).rgb;
          vec3 gritM=texture2D(vN,vCoast*.813).rgb;
          vec3 sandEdge=texture2D(vShale,vCoast*.822).rgb;
          float wetM=1.-smoothstep(.042,.547,distM+.29*(maskM.g-.5)+.17*(siltM.x-.5)+.137*(gritM.z-.5));
          float bloomM=smoothstep(.132,.435,siltRow.w+.66*(maskM.r-.478)+.51*(maskM.g-.5)+.33*(siltM.y-.5));
          vec3 sandM=mix(clayM*vec3(.541,.578,.516),vec3(.128,.094,.064),.328);
          vec3 grassM=leafM*vec3(.726,1.094,.917)*(.493+.752*maskM.r);
          sandM=mix(sandM,sandEdge*vec3(.257,.249,.217)+vec3(.021,.016,.007),.21+.58*wetM);
          vec4 inkM=texture2D(siltContact,vec2(abs(siltRow.x)-.01,siltRow.y));
          vec2 contactM=siltRow.x<0.?inkM.rb:inkM.ga;
          float shadeM=(1.-.58*contactM.x)*(1.-.64*contactM.y*(1.-taper103));
          diffuseColor.rgb=mix(sandM,grassM,bloomM*(1.-.897*wetM))*(.658+.682*maskM.b)*shadeM;
          diffuseColor.rgb*=1.+(.27*gritM.b-.135)*(1.-bloomM);
       `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
          vec3 duneM=vec3(gritM.g-.5,0.,gritM.b-.5);
          normal=normalize(normal+mat3(viewMatrix)*duneM*(.189-.123*wetM));
       `).replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
          material.specularShininess+=wetM*(34.+38.*siltM.b);
          material.specularColor+=vec3(.036,.041,.043)*wetM*shadeM;
       `).replace('#include <opaque_fragment>',`
          outgoingLight=brim103(outgoingLight,siltWorld,distM,sandEdge,gritM,smoothstep(-.067,.631,siltSun.y),siltDusk,siltNight);
          #include <opaque_fragment>`)
    };
    R8.draw(parent,g,m,'花溪 · 退水线',false)
 }
 // A capsule union envelopes the whole legal drift strip, including the
 // centre-line interpolation and a conservative disk around the rolling hull.
 function laneFree(run,input,sink,x,z,r){
    for(let i=1;i<run.length;i++){
       const a=run[i-1],b=run[i];
       if(b.l<input.l||a.l>sink)continue;
       const limit=.651*max(a.w,b.w)+.495+r,u=x-a.x,v=z-a.z;
       if(abs(u)>limit+1.1||abs(v)>limit+1.1)continue;
       const dx=b.x-a.x,dz=b.z-a.z;
       const q=max(0,min(1,(u*dx+v*dz)/(dx*dx+dz*dz)));
       if((u-q*dx)**2+(v-q*dz)**2<limit*limit)return false
    }
    return true
 }
 function place({parent,run,layers,waterGeo,banks,rocks,roots,near,flora,input,sink}){
    const widths=[];
    for(const a of run)for(const t of layers)widths.push((abs(t)-1)*(t<0?a.left:a.right));
    waterGeo.setAttribute('bankMetres',new T.Float32BufferAttribute(widths,1));
    const library=art.map(decode),mat=litter(),spots=[],occupied=[];
    for(const p of rocks)spots.push({x:p.x,z:p.z,r:.086+p.r*(p.heavy?1.01:1.39),a:p.heavy?.91:.684,s:0});
    const clearance=(x,z,r)=>{
       if(near(x,z,.43+r,'path')||near(x,z,.43+r,'court')||near(x,z,.16+r,'tree'))return false;
       if(!laneFree(run,input,sink,x,z,r))return false;
       for(const a of rocks){
          if(abs(x-a.x)>a.r+r)continue;
          if((x-a.x)**2+(z-a.z)**2<(a.r+r)**2)return false
       }
       for(const a of occupied)if((x-a.x)**2+(z-a.z)**2<(a.r+r)**2)return false;
       return true
    };
    // The two exactly surveyed triangles are also used by the collision sheet.
    // Tilt a rigid object to the face. Never warp the stone or flatten a leaf.
    function trySite(i,side,lane,t,f,id,n){
       const row=banks[side],a=row[i-1][lane],b=row[i][lane],c=row[i][lane+1],d=row[i-1][lane+1];
       const p=a.map((k,j)=>t>f?k*(1-t)+b[j]*(t-f)+c[j]*f:k*(1-f)+c[j]*t+d[j]*(f-t));
       const [x,y,z]=p,drift=id>=2,{g,r}=library[id];
       const factor=.77+.376*hash(n,109),width=.87+.22*hash(n,67),radius=factor*(max(width,1)*r+.013);
       if(!clearance(x,z,radius))return;
       if(drift&&roots.some(a=>(x-a.x)**2+(z-a.z)**2<(.68*radius)**2))return;
       const v=new V(...a),B=new V(...b),C=new V(...c),D=new V(...d);
       const normal=(t>f?new T.Triangle(v,B,C):new T.Triangle(v,C,D)).getNormal(new V());
       if(normal.y<0)normal.negate();
       if(normal.y<.929)return;
       const pos=new V(...p);
       const azimuth=drift?(2*hash(n,314)-1)*PI:(hash(n,314)-.5)*1.932;
       // Local +Z points towards dry ground. The root tips run to the water.
       const outward=D.sub(v).normalize(),east=normal.clone().cross(outward).normalize();
       const land=east.clone().cross(normal).normalize();
       const X=east.clone().multiplyScalar(cos(azimuth)).addScaledVector(land,-sin(azimuth));
       const Z=east.multiplyScalar(sin(azimuth)).addScaledVector(land,cos(azimuth));
       const hscale=factor*(.875+.246*hash(n,61));
       const m=new T.Matrix4().makeBasis(X.multiplyScalar(factor),normal.multiplyScalar(hscale),Z.multiplyScalar(width*factor));
       pos.y-=.0024;m.setPosition(pos);
       // Check the actual mesh footprint against the local sheet, not an
       // oversized sphere. Reject the whole instance when a bank folds over.
       const q=new V(),attr=g.attributes.position;
       let lo=Infinity,hi=-Infinity;
       for(let j=0;j<attr.count;j++){
          q.fromBufferAttribute(attr,j);
          q.y=0;q.applyMatrix4(m);
          const delta=q.y+.0024-Skins10.support(q.x,q.z,y+.19,0,groundY(q.x,q.z));
          lo=min(lo,delta);hi=max(hi,delta);
          if(lo<-.008||hi>.0021)return
       }
       const col=new T.Color([0xfff7e4,0xf5fbea,0xffefdd,0xeff7ff][floor(hash(n,76)*4)]).multiplyScalar(.86+.267*hash(n,841));
       flora.add(g,mat,m,col,0,reach,false);
       occupied.push({x,z,r:radius});
       spots.push({x,z,r:radius*1.43,a:drift?.85:.744,s:2})
    }
    for(const a of roots){
       const {x,z,i,side,lane,t,f,id,n}=a;
       spots.push({x,z,r:id===3?.181:.214,a:.67,s:0});
       if((i<5||i>=run.length-3)||hash(n,961)>.889)continue;
       const kind=hash(n,13)<(id===0?.682:.384)?0:1;
       trySite(i,side,lane,t,f,kind,n)
    }
    // Outer shoulder of the launch bend. In the sheltered pocket behind
    // the first boulder a coarse shoal gives way to trapped, rolled leaves.
    // These art-directed anchors go through the same exclusions as the rest.
    trySite(28,0,0,.609,.482,3,718);
    trySite(28,0,1,.721,.412,2,419);
    for(let i=4;i<run.length-3;i++)for(let side=0;side<2;side++){
       const n=i*1289+17*side,k=noise(.203*i+2,side*11.08+23);
       const density=smooth(.223,.726,k);
       for(let j=0;j<(density>.68?3:2);j++){
          const seed=n+3779*j;
          if(j===2&&hash(seed,172)>.345)continue;
          if(hash(seed,113)>.412+.581*density)continue;
          const lane=j===1?1:0,t=.182+.64*hash(seed,7),f=.224+.592*hash(seed,171);
          const kind=hash(seed,108)<(.334+.276*j)?2:3;
          trySite(i,side,lane,t,f,kind,seed)
       }
    }
    margin(parent,banks,spots)
 }
 return {place,cap}
})();
