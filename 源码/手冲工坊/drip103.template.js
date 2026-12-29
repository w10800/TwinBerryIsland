// 珀澜 · 澄露鹅颈壶. Retain the original screen, controls and 185 ml pour.
// Keep the spout centre at the pivot. The two vertical segment transforms
// now solve from their actual endpoints on every tick, including shutdown.
const Drip103=(()=>{
 'use strict';
 const palette=/*glaze*/[];
 function meshData([n,nix,source],density){
    const str=atob(source),data=new Uint8Array(str.length);
    if(str.length!==n*18+nix*2)throw Error('鹅颈壶网格数据异常');
    for(let i=0;i<data.length;i++)data[i]=str.charCodeAt(i);
    const buf=new DataView(data.buffer);
    const p=new Float32Array(n*3),rgb=new Float32Array(n*3),surf=new Uint8Array(n*3);
    const norm=new Int8Array(n*3),tan=new Int8Array(n*4),uv=new Uint16Array(n*2),ix=new Uint16Array(nix);
    const linear=palette.map(([r,g,b])=>new T.Color(r*65536+g*256+b).toArray());
    for(let i=0;i<n;i++){
       const k=i*18,j=i*3,slot=data[k+17];
       for(let q=0;q<3;q++){
          p[j+q]=buf.getInt16(k+2*q,true)/density;
          norm[j+q]=buf.getInt8(k+6+q);tan[i*4+q]=buf.getInt8(k+9+q);
          rgb[j+q]=linear[slot][q];surf[j+q]=palette[slot][q+3]
       }
       tan[4*i+3]=127*buf.getInt8(k+12);
       uv[2*i]=buf.getUint16(k+13,true);uv[2*i+1]=buf.getUint16(k+15,true)
    }
    for(let i=0;i<nix;i++)ix[i]=buf.getUint16(n*18+i*2,true);
    const g=new T.BufferGeometry();
    for(let [tag,a,size,normalized] of [['position',p,3,false],['normal',norm,3,true],['color',rgb,3,false],
        ['tangent',tan,4,true],['uv',uv,2,true],['kettleFinish',surf,3,false]])
       g.setAttribute(tag,new T.BufferAttribute(a,size,normalized));
    g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere();g.computeBoundingBox();
    return g
 }
 function vessel(patch){
    const g=meshData(/*kettle*/[],40000);
    const rough=new Uint8Array(64*64*4),normal=new Uint8Array(64*64*4);
    let seed=769;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<rough.length;i+=4){
       rough[i]=rand()*255;rough[i+1]=90+rand()*73;rough[i+3]=255;
       normal[i]=123+rand()*9;normal[i+1]=109+rand()*37;normal[i+2]=254;normal[i+3]=255
    }
    function field(a,name){
       const t=new T.DataTexture(a,64,64);t.name=name;t.wrapS=t.wrapT=T.RepeatWrapping;
       t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
       return t
    }
    const m=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.11,
       roughnessMap:field(rough,'壶面 · 粗糙度'),normalMap:field(normal,'壶面 · 拉丝切线法线'),
       normalScale:new T.Vector2(.108,.108)}),'澄露鹅颈壶');
    const apply=m.onBeforeCompile;
    m.customProgramCacheKey=()=>'cafe/Drip103/v1';
    m.onBeforeCompile=(sh,...args)=>{
       apply.call(m,sh,...args);
       sh.uniforms.stillNight103=nightMix;
       sh.uniforms.stillSky103={value:islandTextures.skyDay};
       sh.uniforms.stillLevel103=fx.quality;
       const base='varying vec3 kettleMat;\n';
       sh.vertexShader='attribute vec3 kettleFinish;\n'+base+sh.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          kettleMat=vec3(kettleFinish.x,kettleFinish.yz/255.);
          vNormalMapUv=uv*vec2(1.,4.);
          vRoughnessMapUv=vNormalMapUv;`);
       sh.fragmentShader=base+'uniform float stillNight103;\n'+StillFinish10.room+sh.fragmentShader
          .replace('#include <metalnessmap_fragment>',`
             #include <metalnessmap_fragment>
             metalnessFactor=kettleMat.z;
             roughnessFactor=clamp(kettleMat.y*(.721+.553*texelRoughness.g),.09,.942);
             if(abs(kettleMat.x-8.)<.4){
                float w=134.*vNormalMapUv.x+2.8*sin(vNormalMapUv.y*1.92)+texelRoughness.r;
                float grain=sin(w)*(1.-smoothstep(.16,3.12,fwidth(w)));
                diffuseColor.rgb*=1.+.117*grain+.143*(texelRoughness.r-.5);
             }`)
          .replace('#include <opaque_fragment>',`
             vec3 kettleEye=normalize(vViewPosition);
             vec3 kettleOrigin=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
             vec3 kettleRay=inverseTransformDirection(reflect(-kettleEye,normal),viewMatrix);
             float facingK=1.-clamp(dot(kettleEye,normal),0.,1.);
             vec3 lightK=shopReturn103(kettleRay,.019+.574*roughnessFactor*roughnessFactor,kettleOrigin);
             vec3 fresK=mix(mix(vec3(.047),diffuseColor.rgb,metalnessFactor),vec3(1.),pow(facingK,4.));
             outgoingLight+=fresK*(lightK*1.124+vec3(.117,.101,.09))*(1.-.531*roughnessFactor);
             outgoingLight+=material.diffuseColor*vec3(.127,.137,.148);
             #include <opaque_fragment>`)
    };
    const obj=new T.Mesh(g,m);
    obj.name='澄露 · 松青漆面与铜镍鹅颈';obj.receiveShadow=true;obj.userData.keepFloats=true;
    return obj
 }
 // Source mesh uses the existing island host's right hand and UVs.
 // Preserve its camera-side palm texture. The cloth and shell button
 // share one draw and only the proximal rings receive wrist flexion.
 function holding(g,patch){
    const geo=meshData(/*grip*/[],19000);
    const skin=typeof makeup!=='undefined'&&makeup.young_asian_female;
    const mat=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.594,
       metalness:0,side:T.FrontSide,...(skin?{map:skin}:{})}),'手冲 · 葵的右手');
    const apply=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=>'cafe/holder103/'+Number(!!skin);
    mat.onBeforeCompile=(sh,...args)=>{
       apply.call(mat,sh,...args);
       const base='varying vec3 palmCode103,palmPt103;varying vec2 palmUV103;\n';
       sh.vertexShader='attribute vec3 kettleFinish;\n'+base+sh.vertexShader
          .replace('#include <begin_vertex>',`
             #include <begin_vertex>
             palmCode103=vec3(kettleFinish.x,kettleFinish.yz/255.);
             palmPt103=position;
             palmUV103=uv;
          `);
       sh.fragmentShader=base+sh.fragmentShader
         .replace('#include <map_fragment>',`
           #ifdef USE_MAP
             if(palmCode103.x<11.5){
                vec3 skin103=texture2D(map,vMapUv).rgb;
                float warmth=clamp(dot(skin103,vec3(.25,.54,.21))/.754,.813,1.064);
                diffuseColor.rgb*=mix(vec3(.989),skin103/vec3(.945,.65,.51),.453)*(.775+.225*warmth);
             }
           #endif`)
         .replace('#include <roughnessmap_fragment>',`
            float roughnessFactor=palmCode103.y;
            if(palmCode103.x<11.5){
               // Contact shadows on finger pads in the wooden curve's rest space.
               vec2 offset103=palmPt103.xz-vec2(.637+.211*(palmPt103.y+.017),.0015);
               float pad103=length(offset103*vec2(1.192,1.));
               float press103=1.-smoothstep(.022,.039,pad103);
               float warmth103=1.-smoothstep(.031,.084,abs(palmPt103.y+.01));
               diffuseColor.rgb*=1.-.319*press103;
               diffuseColor.rgb*=vec3(1.+.061*warmth103,1.-.028*warmth103,1.);
            }else{
               float w103=palmUV103.x*620.;
               float linen103=sin(w103)*sin(palmUV103.y*272.)*(1.-smoothstep(.6,3.,fwidth(w103)));
               diffuseColor.rgb*=1.+.044*linen103;
            }`)
         .replace('#include <opaque_fragment>',`
            float side103=1.-abs(dot(normal,normalize(vViewPosition)));
            float rim103=pow(max(0.,side103),2.46);
            if(palmCode103.x<11.5){
                outgoingLight+=diffuseColor.rgb*vec3(.207,.147,.142);
                outgoingLight+=rim103*vec3(.092,.054,.036);
            }else outgoingLight+=diffuseColor.rgb*(.099+.103*rim103);
            #include <opaque_fragment>`)
    };
    const obj=new T.Mesh(geo,mat);obj.name='手冲 · 握持';g.add(obj);
    obj.frustumCulled=false;obj.receiveShadow=true;obj.userData.keepFloats=true;
    const attr=geo.attributes,mutable=['position','normal','tangent'];
    const origin=mutable.map(k=>attr[k].array.slice());
    const weighted=[],p=attr.position;
    for(const k of mutable)attr[k].setUsage(T.DynamicDrawUsage);
    for(let i=0;i<p.count;i++){
       const local=.786*(p.getX(i)-.727)+.609*(p.getZ(i)-.018)+.21*(p.getY(i)+.008);
       const w=ease(.003,.126,local);
       if(w>0)weighted.push([i,w])
    }
    let previous=-1;
    function update(pot){
       obj.visible=pot.visible;if(!obj.visible)return;
       obj.position.copy(pot.position);obj.quaternion.copy(pot.quaternion);
       const pose=pot.rotation.z;
       if(previous===pose)return;
       previous=pose;
       for(const [i,w] of weighted){
          const angle=-.749*pose*w,c=Math.cos(angle),s=Math.sin(angle);
          for(let k=0;k<mutable.length;k++){
             const a=attr[mutable[k]],j=i*a.itemSize,src=origin[k];
             const u=k?0:.727,v=k?0:-.008;
             const x=src[j]-u,y=src[j+1]-v;
             a.array[j]=u+c*x-s*y;a.array[j+1]=v+s*x+c*y
          }
       }
       for(const k of mutable)attr[k].needsUpdate=true
    }
    return {obj,update}
 }

 // Retain the 348 mm reference transform for existing demos and probes.
 // The rendered length, however, spans the exact outlet-to-bed distance.
 const ref=.348,bed=.671,filter=.469;
 const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 function column(parent,name,coffee){
    const root=R8.group(name,parent);
    const uniforms={jetTime:{value:0},jetNight:nightMix,jetBrew:{value:coffee?1:0}};
    const m=new T.ShaderMaterial({
       name:coffee?'手冲 · 溢出滤液':'手冲 · 水柱折光',transparent:true,depthWrite:false,
       uniforms,vertexShader:`
       varying vec2 jetUV;
       varying vec3 jetNormal,jetEye;
       void main(){
         vec4 p=modelViewMatrix*vec4(position,1.);
         jetEye=-p.xyz;jetNormal=normalMatrix*normal;jetUV=uv;
         gl_Position=projectionMatrix*p;
       }`,
       fragmentShader:`
       uniform float jetTime,jetNight,jetBrew;
       varying vec2 jetUV;
       varying vec3 jetNormal,jetEye;
       void main(){
         vec3 n=normalize(jetNormal),e=normalize(jetEye);
         float facing=abs(dot(n,e));
         float streak=sin(54.*jetUV.y+jetTime*29.+3.6*n.x);
         float wave=sin(31.*jetUV.y+jetTime*23.);
         float centre=1.-smoothstep(.02,.44,abs(n.x+.235+.065*streak));
         float second=1.-smoothstep(.03,.29,abs(n.x-.585+.065*wave));
         float edge=smoothstep(.09,.71,facing);
         vec3 water=mix(vec3(.064,.137,.151),vec3(.492,.762,.802),edge);
         water+=vec3(1.,.929,.752)*(.812+.17*streak)*centre+vec3(.42,.621,.717)*second;
         water*=1.-.163*jetNight;
         vec3 brew=vec3(.064,.015,.006)+vec3(.241,.09,.019)*(.15+.76*centre)*edge;
         gl_FragColor=vec4(mix(water,brew,jetBrew),mix(.847+.116*centre,.97,jetBrew));
         #include <colorspace_fragment>
       }`
    });
    const rings=coffee?7:16,segments=10;
    const h=coffee ? .402 : ref;
    const g=new T.CylinderGeometry(1,1,h,segments,rings,true);
    const p=g.attributes.position,uv=g.attributes.uv;p.setUsage(T.DynamicDrawUsage);
    const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=coffee?0:2;
    mesh.name=name+' · 液芯';root.add(mesh);root.visible=false;
    function move(t,x,z,lo,hi,pressure){
       root.visible=pressure>.006;
       if(!root.visible)return;
       uniforms.jetTime.value=t;
       root.position.set(x,lo,z);root.scale.y=(hi-lo)/h;
       // Gravity accelerates the stream. The radius narrows in proportion
       // to the square root of speed. Motion lags in the free middle only.
       for(let i=0;i<p.count;i++){
          const a=uv.getX(i)*2*Math.PI,u=uv.getY(i),travel=1.-u;
          const taper=Math.pow(1.+travel*(hi-lo)*15.73,-.25);
          const slip=travel*u*4;
          const amp=coffee ? .0013 : .0042;
          const wave=.034*Math.sin(t*31.+u*17.6);
          const radius=(coffee ? .0042 : .0089)*pressure*taper*(1.+wave*slip);
          const bend=amp*slip;
          p.setXYZ(i,radius*Math.sin(a)+bend*Math.sin(5.271*t-travel),h*u,
            radius*Math.cos(a)+bend*Math.cos(5.271*t-travel))
       }
       p.needsUpdate=true
    }
    return {root,move}
 }
 // The actual Blender bed is flat inside 58 mm; it rises 2 mm towards
 // the coffee ring. Place the bloom on this profile, below the paper lip.
 function bloom(g,x,base,z){
    const p=[0,bed+.00051,0],index=[],n=32;
    for(const [j,[r,y]] of [[.058,.671],[.096,.673],[.11,.6708]].entries()){
       for(let i=0;i<n;i++){
          const a=i*2*Math.PI/n;
          p.push(r*Math.cos(a),y+.00051,-r*Math.sin(a));
          const u=1+j*n+i,v=1+j*n+(i+1)%n;
          if(j===0)index.push(0,u,v);else index.push(u-n,v-n,u,u,v-n,v)
       }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(index);
    const u={hit103:{value:new T.Vector2()},phase103:{value:0},wet103:{value:0},strength103:{value:0}};
    const m=new T.ShaderMaterial({name:'手冲 · 粉层湿润与水纹',transparent:true,depthWrite:false,uniforms:u,
       vertexShader:`
       varying vec2 local103;
       void main(){
         local103=position.xz;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
       fragmentShader:`
       varying vec2 local103;
       uniform vec2 hit103;
       uniform float phase103,wet103,strength103;
       void main(){
         float r=length(local103),d=length(local103-hit103);
         float water=1.-smoothstep(.004,.024,d);
         float foam=1.-smoothstep(.003,.009,abs(d-.016));
         float ring=.5+.5*sin(d*461.-phase103*26.);
         float mist=ring*(1.-smoothstep(.018,.051,d));
         float edge=wet103*.041+.051;
         float wet=1.-smoothstep(edge-.011,edge+.01,r);
         float grain=fract(sin(dot(floor(local103*802.),vec2(47.13,19.37)))*5796.8);
         vec3 ink=mix(vec3(.048,.016,.008),vec3(.288,.118,.032),grain*.441+wet103*.27);
         ink+=vec3(.79,.416,.185)*strength103*(.627*foam+.283*mist);
         ink+=vec3(.82,.737,.576)*strength103*water;
         gl_FragColor=vec4(ink,clamp(wet*wet103*.94+strength103*(water+.741*foam+.426*mist),0.,.966));
         #include <colorspace_fragment>
       }`});
    const mesh=new T.Mesh(geo,m);mesh.name='手冲 · 湿润落点';mesh.visible=false;mesh.position.set(x,base,z);
    g.add(mesh);
    return {mesh,u}
 }
 function install(g,x,base,z,patch){
    const pot=R8.group('手冲 · 细口壶',g,x,base,z);
    pot.add(vessel(patch));
    const hand=holding(g,patch);
    const flow=column(g,'手冲 · 水柱',false),drip=column(g,'手冲 · 滤液',true);
    const brew=R8.group('手冲 · 萃取',g,x,base+.086,z),level=Barista103.liquid(brew);
    const wet=bloom(g,x,base,z);
    const reset=()=>{
       pot.visible=hand.obj.visible=flow.root.visible=drip.root.visible=wet.mesh.visible=false;level(0);
       wet.u.wet103.value=wet.u.strength103.value=0
    };
    reset();
    g.userData.testPiece=()=>{
       const local=(u,h,v)=>g.localToWorld(new T.Vector3(x+u,base+h,z+v));
       let start=-12,amount=0;
       const s={title:'中庭咖啡 · 手冲台',kind:'rest9',buttons:[
          ['Space',()=>amount>.99?'再冲一杯':'绕圈注水',()=>{if(s.t-start>=4.46)start=s.t},'main'],
          ['KeyQ','重新准备',()=>{start=-12;amount=0;reset()}],['KeyE','离开',()=>Trips.leave(true)]]};
       s.tick=()=>{
          if(start<0){reset();Trips.status('手冲示范   ·   0 ml','空格绕圈注水   Q 重置   E 离开');return}
          const t=s.t-start;
          const tilt=ease(.165,.432,t)*(1.-ease(3.519,3.906,t));
          const pressure=ease(.432,.551,t)*(1.-ease(3.469,3.596,t));
          const wetting=ease(.436,.917,t);
          const spin=5.271*Math.min(t,3.59);
          const radius=.051*(.91+.09*Math.sin(2.62*t));
          const dx=radius*Math.cos(spin),dz=radius*Math.sin(spin);
          const lift=.017*Math.cos(2.25*t)+.062*(1.-tilt);
          const height=base+1.034+lift;
          // Decelerate as the tip reaches the bed. Let the stream stop
          // before releasing the wrist, then carry the whole assembly
          // through the upper-right edge. No alpha fade or camera cut.
          const enter=Math.max(0,1.-t/.431)**2;
          const leave=ease(3.803,4.454,t);
          const carry=enter+leave;
          const side=.901*carry+.107*Math.sin(Math.PI*carry);
          const back=.685*carry+.194*Math.sin(Math.PI*carry);
          const up=1.213*carry-.133*Math.sin(Math.PI*carry);
          pot.visible=t>=0&&t<4.454;pot.rotation.z=.639*tilt;
          pot.position.set(x+dx+side,height+up,z+dz+back);
          hand.update(pot);
          flow.move(t,x+dx,z+dz,base+bed,height,pressure);
          wet.mesh.visible=wetting>.002;
          wet.u.hit103.value.set(dx,dz);wet.u.phase103.value=t;
          wet.u.wet103.value=wetting;wet.u.strength103.value=pressure;
          amount=ease(.57,4.36,t);level(amount);
          const lower=base+.095+.155*amount;
          drip.move(t,x,z,lower,base+filter,ease(.578,.688,t)*(1.-ease(4.192,4.353,t)));
          Trips.status('手冲示范   ·   '+Math.round(185*amount)+' ml',amount>.99?'萃取完成   空格再冲一杯':'空格绕圈注水   Q 重置   E 离开')
       };
       // Compose at the working tilt. Rise over the near rim of the paper,
       // then account for the additional portrait field-of-view in Trips.gaze.
       let aspect=-1,eye,target;
       s.lens=()=>{
          const ratio=innerWidth/Math.max(1,innerHeight);
          if(aspect!==ratio){
             aspect=ratio;
             const shift=.251*(1.-ease(.49,.916,ratio));
             const distance=Math.max(1.798,.553/Math.max(.21,ratio*.613));
             eye=local(.113+shift,1.903+.624*(distance-1.798),distance);
             target=local(.031+shift,.834,0)
          }
          Trips.gaze(eye,target,52)
       };
       s.free=reset;Trips.begin(s)
    }
 }
 return {install}
})();
