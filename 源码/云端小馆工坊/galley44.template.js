// 云端小馆 · two service plans from the same editable Blender master.
// Front is +Z. Do not run the surface meshes through R8.model().end().
const Galley44=(()=>{
 'use strict';
 const palette=/*palette*/[],shift=/*shift*/[],layers=/*layers*/[],contacts=/*contacts*/[];
 const counters=[],masters=[],materials=[],empty=new T.BufferGeometry();
 empty.setAttribute('position',new T.BufferAttribute(new Float32Array(0),3));
 const stamps=[
    [0,0,0,0],[8,8,274,274],[295,8,427,120],[295,144,363,136],
    [8,297,229,217],[248,297,229,217],[488,297,229,217],
    [739,8,274,95],[731,135,145,145],[8,537,1005,58],[8,619,447,95],
    [8,744,732,113],[733,296,275,223]
 ];
 function labels(){
    return R8.canvasTexture(1024,1024,p=>{
       const blue='#15354d',aqua='#195d60',cream='#fff3d5',gold='#cd9a53';
       p.fillStyle='white';p.fillRect(0,0,1024,1024);
       function tile(i,bg,fn){
          const [x,y,w,h]=stamps[i];
          p.save();p.translate(x,y);p.fillStyle=bg;p.fillRect(-4,-4,w+8,h+8);
          p.beginPath();p.rect(0,0,w,h);p.clip();fn(w,h);p.restore()
       }
       function text(s,x,y,size,dye,width,font='600 '){
          p.font=font+size+'px "PingFang SC","Microsoft YaHei",Arial,sans-serif';
          p.textAlign='center';p.textBaseline='middle';p.fillStyle=dye;p.fillText(s,x,y,width)
       }
       function rule(x,y,u,v,w,c){
          p.lineWidth=w;p.strokeStyle=c;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
       }
       function circle(x,y,r,c,pen=0){
          p.beginPath();p.arc(x,y,r,0,TAU);
          if(pen){p.strokeStyle=c;p.lineWidth=pen;p.stroke()}else{p.fillStyle=c;p.fill()}
       }
       function wing(x,y,size,dye){
          p.save();p.translate(x,y);p.scale(size,size);p.fillStyle=dye;
          for(const k of [-1,1]){
             p.beginPath();p.moveTo(0,13);p.quadraticCurveTo(k*18,-24,k*55,-11);
             p.quadraticCurveTo(k*24,-10,k*4,17);p.closePath();p.fill()
          }
          circle(0,-9,7,gold);p.restore()
       }
       tile(1,cream,()=>{
          circle(137,137,132,gold,3);circle(137,137,127,blue,1);
          const a=i=>(.748+1.504*i/32)*PI;
          for(let i=0;i<=32;i++){
             const c=cos(a(i)),s=sin(a(i)),r=i%2?106:96;
             rule(137+c*r,137+s*r,137+c*117,137+s*117,i%2?1.6:3,i>=25?'#b0493a':blue);
             if(i%4===0)text(''+i/2,137+83*c,137+83*s,17,blue,24)
          }
          text('bar',137,113,20,aqua,68);wing(137,195,.54,aqua);
          rule(137,137,137+92*cos(a(17)),137+92*sin(a(17)),4,'#b0493a');circle(137,137,7,blue)
       });
       tile(2,cream,(w,h)=>{wing(81,61,1,aqua);text('云 贝   /   Y U N B E I',270,62,34,blue,272)});
       tile(3,'#142b35',()=>{
          text('18.0 g',108,53,53,'#b8f2d5',190);text('2.8 s',278,54,35,cream,116);
          for(let i=0;i<20;i++)rule(21+i*17,99,21+i*17,111,11,i>15?'#345457':'#76c8b7')
       });
       for(let i=0;i<3;i++)tile(i+4,cream,(w,h)=>{
          const ink=['#aa353a','#a05e15','#22658a'][i];
          rule(0,12,w,12,8,ink);rule(0,h-12,w,h-12,8,ink);wing(w/2,51,.66,ink);
          text(['杨  梅','柚  茶','岛  泉'][i],w/2,110,41,ink,171);
          text(['BERRY','CITRUS','SPRING'][i],w/2,157,22,ink,175)
       });
       tile(7,'#152e33',()=>{
          text('04 °C',102,49,54,'#8ef2d2',164);circle(210,46,10,'#83d6b4');circle(246,46,10,'#456155')
       });
       tile(8,cream,()=>{
          rule(34,104,105,104,8,blue);circle(96,69,17,blue,8);
          p.fillStyle=blue;p.fillRect(35,49,58,44);rule(60,16,60,36,6,gold)
       });
       tile(9,cream,(w,h)=>{
          wing(453,28,1,aqua);text('冰 鲜 饮 品',274,30,37,aqua,252);
          text('C O L D    /    D R I N K S',695,30,30,aqua,344);
          rule(32,28,141,28,3,gold);rule(w-111,28,w-32,28,3,gold)
       });
       tile(10,'#141c23',()=>{
          text('68°C',112,47,58,'#ffa36c',179);text('65°C',333,47,58,'#ffa36c',179);
          rule(224,22,224,71,3,'#8e6a53')
       });
       tile(11,cream,(w,h)=>{wing(87,h*.5,.97,'#845339');text('云端烘焙  /  B A K E R Y',431,57,48,'#70412a',528)});
       tile(12,aqua,(w,h)=>{
          for(let j=0;j<13;j++){const a=(.74+j*.124)*PI;
             rule(w*.5+109*cos(a),h*.5+88*sin(a),w*.5+126*cos(a),h*.5+104*sin(a),4,cream)}
       })
    },'云贝 · 机铭、瓶标与刻度')
 }
 // Per-attribute byte planes and differential indices keep the playable
 // asset small without requiring streaming APIs, fetch or a worker.
 function expand(data,length){
    const src=new Uint8Array(islandBytes(data)),raw=new Uint8Array(length);
    let i=0,out=0;
    while(i<src.length){
       const op=src[i++];
       if(op<128){
          raw.set(src.subarray(i,i+op+1),out);out+=op+1;i+=op+1
       }else{
          const off=src[i++]|(src[i++]<<8);
          if(!off||off>out)throw Error('空港设备资产引用越界');
          for(let j=0;j<op-124;j++,out++)raw[out]=raw[out-off]
       }
    }
    if(out!==raw.length)throw Error('空港设备资产长度不符');
    return raw
 }
 function spherical(a,b,d,i){
    let x=a/127,y=b/127,z=1-Math.abs(x)-Math.abs(y);
    if(z<0){
       const u=(1-Math.abs(y))*(x<0?-1:1);
       y=(1-Math.abs(x))*(y<0?-1:1);x=u
    }
    const r=32767/Math.hypot(x,y,z);
    d[i]=Math.round(x*r);d[i+1]=Math.round(y*r);d[i+2]=Math.round(z*r)
 }
 const dyes=palette.map(([r,g,b])=>new T.Color(r*65536+g*256+b).multiplyScalar(65535).toArray());
 function geometry(layer,east){
    let pair=masters[layer];
    if(!pair){
       const [n,k,bays,data]=layers[layer],size=17*n,planes=expand(data,size+2*k);
       const bytes=new Uint8Array(size),v=new DataView(bytes.buffer);
       for(let i=0;i<17;i++)for(let j=0;j<n;j++)bytes[j*17+i]=planes[i*n+j];
       const pos=new Float32Array(n*3),tan=new Int16Array(n*4),norm=new Int16Array(n*3);
       const info=new Uint8Array(n*4),uv=new Float32Array(n*2),print=new Int16Array(n*2),col=new Uint16Array(n*3);
       for(let i=0;i<n;i++){
          const j=17*i,e=bytes[j+14],t=e&127,kind=palette[t],c=dyes[t];
          pos[3*i]=v.getInt16(j,true)/5200;pos[3*i+1]=1+v.getInt16(j+2,true)/19000;pos[3*i+2]=v.getInt16(j+4,true)/56000;
          for(let l=0;l<3;l++){col[3*i+l]=Math.round(c[l]);info[4*i+l]=kind[3+l]}
          info[4*i+3]=bytes[j+15];
          spherical(v.getInt8(j+6),v.getInt8(j+7),norm,3*i);
          spherical(v.getInt8(j+8),v.getInt8(j+9),tan,4*i);tan[4*i+3]=e>=128?-32767:32767;
          const u=uv[2*i]=v.getInt16(j+10,true)/1024,w=uv[2*i+1]=v.getInt16(j+12,true)/1024;
          const shelf=bytes[j+16];
          if(shelf){
             const [a,b,du,dv,x,z]=contacts[4][shelf-1];
             print[2*i]=-Math.round((a+(pos[3*i]-x)*du)*32767);
             print[2*i+1]=Math.round((b+(pos[3*i+2]-z)*dv)*32767)
          }else if(kind[6]){
             const [x,y,width,height]=stamps[kind[6]];
             print[2*i]=Math.round((x+u*width)*32767/1024);
             print[2*i+1]=Math.round((1-(y+(1-w)*height)/1024)*32767)
          }
       }
       const index=new Uint16Array(k);
       for(let j=0,last=0;j<k;j++)last=index[j]=last+planes[size+j]+(planes[size+k+j]<<8);
       const g=new T.BufferGeometry();
       for(const [name,a,len,normal] of [
          ['position',pos,3,false],['normal',norm,3,true],['tangent',tan,4,true],['uv',uv,2,false],
          ['color',col,3,true],['equipment44',info,4,false],['mark44',print,2,true]
       ])g.setAttribute(name,new T.BufferAttribute(a,len,normal));
       g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere();g.computeBoundingBox();
       pair=masters[layer]=[g]
    }
    if(east&&!pair[1]){
       const source=pair[0],g=new T.BufferGeometry();
       for(const [key,a] of Object.entries(source.attributes))g.setAttribute(key,key==='position'?a.clone():a);
       const p=g.attributes.position,sections=layers[layer][2];
       for(let j=0;j<sections.length;j++){
          const [first,bay]=sections[j],end=sections[j+1]?.[0]??p.count;
          const dx=2.287*shift[bay+2];
          for(let i=first;i<end;i++)p.setX(i,p.getX(i)+dx)
       }
       g.setIndex(source.index);g.computeBoundingSphere();g.computeBoundingBox();pair[1]=g
    }
    return pair[+east]
 }
 function linear(name,w,h,pixels,repeat){
    const t=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.UnsignedByteType);
    t.name=name;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;
    t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
    t.needsUpdate=true;return t
 }
 function detail(){
    const [w,h,,encoded]=contacts,field=expand(encoded,w*h),occ=new Uint8Array(4*w*h);
    for(let i=0;i<field.length;i++){
       const j=4*i;occ[j]=occ[j+1]=occ[j+2]=field[i];occ[j+3]=255
    }
    const n=128,raw=new Uint8Array(n*n*4),hills=new Float32Array(n*n);
    let seed=44871;
    for(let i=0;i<hills.length;i++)hills[i]=((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const at=(x,y)=>hills[(x&127)+n*(y&127)];
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
       const k=(n*y+x)*4,dx=at(x+1,y)-at(x-1,y),dy=at(x,y+1)-at(x,y-1);
       raw[k]=127+dx*21;raw[k+1]=127+dy*21;raw[k+2]=252;raw[k+3]=255*at(x,y)
    }
    return {labels:labels(),contact:linear('后场 · 双布局接触',w,h,occ,false),pore:linear('后场 · 釉孔与磨丝',n,n,raw,true)}
 }
 // A local angular lobe around each of the five pendant shades, the
 // rear shelf lights and the open hall. Width is in metres on the hit
 // surface. A rough reflection broadens without adding an offscreen pass.
 const functions=`
    uniform float evening44;
    uniform sampler2D counter44,stone44,wood44;
    vec3 room44(vec3 p,vec3 r,float a){
       vec3 day=mix(vec3(.73,.89,1.04),vec3(.116,.159,.235),evening44);
       vec3 lamp=mix(vec3(.99,.84,.613),vec3(1.337,.91,.536),evening44);
       float blur=.132+1.39*a*a;
       float entry=smoothstep(.16,.51,r.z);
       vec2 front=p.xy+(3.27-p.z)*r.xy/max(.12,r.z);
       vec2 q=vec2(abs(fract(front.x/2.287+.5)-.5)*2.287,front.y-2.12);
       float edge=max(q.x-.258,abs(q.y)-.146);
       float shade=(1.-smoothstep(-blur,blur,edge))*(1.-smoothstep(5.04,5.77,abs(front.x)));
       float aperture=1.-smoothstep(-blur,blur,max(abs(front.x)-6.88,abs(front.y-2.)-1.983));
       vec2 rear=p.xy+(-.728-p.z)*r.xy/min(-.1,r.z);
       float led=abs(fract((rear.y-1.177)/.616+.5)-.5)*.616;
       float line=(1.-smoothstep(.0,.026+.42*blur,led))*(1.-smoothstep(.621,.814,abs(rear.y-1.793)));
       vec3 floor44=mix(vec3(.246,.209,.166),vec3(.168,.177,.194),.5+.46*r.y);
       float bounce44=exp(-abs(r.y+.307)*5.83);
       float soffit44=exp(-abs(r.y-.57)*4.22);
       floor44+=bounce44*vec3(.292,.239,.204)+soffit44*vec3(.174,.189,.191);
       vec3 room=floor44*(1.-.419*evening44);
       room+=entry*(day*aperture*.878+lamp*shade*1.96);
       room+=smoothstep(.1,.4,-r.z)*lamp*line*(1.374-.761*a);
       room+=lamp*(.27+.218*evening44)*pow(max(0.,r.y),3.);
       return room;
    }`;
 const shading=`
    #include <aomap_fragment>
    vec3 p44=station44.xyz;
    float east44=station44.w;
    float d44=evening44;
    vec3 eye44=normalize(vViewPosition);
    vec3 ray44=inverseTransformDirection(reflect(-eye44,normal),viewMatrix);
    vec3 return44=room44(p44,ray44,roughnessFactor);
    float fresnel44=pow(1.-clamp(dot(eye44,normal),0.,1.),5.);
    vec3 F44=mix(material.specularColor,vec3(1.),fresnel44);
    reflectedLight.indirectSpecular+=return44*F44*(1.-.68*roughnessFactor);
    // Both wings have the same utility connections. Only the four dry
    // stations exchange positions. Their lights travel with the equipment.
    float cold44=abs(p44.x-mix(-4.669,-2.382,east44));
    float warm44=abs(p44.x-mix(2.22,-4.641,east44));
    float pass44=abs(p44.x-mix(4.33,2.043,east44));
    float brew44=abs(p44.x-mix(-2.329,4.532,east44));
    float level44=station44.y-1.0745;
    float ice44=(1.-smoothstep(.61,.92,cold44))*smoothstep(.094,.241,level44)*(1.-smoothstep(.91,1.151,level44));
    float bake44=(1.-smoothstep(.739,.952,warm44))*smoothstep(.112,.229,level44)*(1.-smoothstep(.73,.972,level44));
    float dish44=exp(-4.14*abs(pass44-.364)-2.93*abs(level44-.374));
    float shot44=exp(-5.6*abs(level44-.223))*(1.-smoothstep(.318,.531,brew44));
    vec3 lamp44=vec3(1.,.77,.492);
    vec3 fill44=lamp44*(bake44*.462+dish44*1.063+shot44*.343+.102+.14*d44)+vec3(.706,.894,1.)*ice44*.374;
    reflectedLight.indirectDiffuse+=fill44*material.diffuseColor;
    reflectedLight.indirectDiffuse*=1.-.391*metalnessFactor;
    float contact44=finish44.w;
    if(vMapUv.x<0.)contact44*=texture2D(counter44,vec2(-vMapUv.x,vMapUv.y)).r;
    if(abs(level44)<.024&&abs(kind44-3.)<.37){
       vec2 at44=p44.xz/vec2(12.161,1.116)+.5;
       at44.y=${(contacts[2]/contacts[1]).toFixed(9)}*(east44+clamp(at44.y,.012,.988));
       contact44*=mix(texture2D(counter44,at44).r,1.,smoothstep(.002,.021,abs(level44)));
    }
    reflectedLight.indirectDiffuse*=contact44;
    reflectedLight.indirectSpecular*=mix(.43,1.,contact44);
    reflectedLight.directDiffuse*=mix(.202,1.,contact44);
    if(abs(kind44-4.)<.37)totalEmissiveRadiance+=diffuseColor.rgb*(.57+.518*d44);
    if(abs(kind44-7.)<.37){
       float oblique44=1.-clamp(abs(dot(eye44,normal)),0.,1.);
       float f44=oblique44*oblique44;
       diffuseColor.a=clamp(.074+.329*f44+.059*return44.g,.071,.48);
       reflectedLight.indirectDiffuse=.086*diffuseColor.rgb;
       reflectedLight.directDiffuse*=.107;
       reflectedLight.indirectSpecular+=return44*(.319+.218*f44);
    }`;
 function make(glass,maps){
    const m=new T.MeshStandardMaterial({
       name:glass?'云贝 · 防雾热弯玻璃':'云贝 · 金工、烘焙与手作釉',
       vertexColors:true,roughness:1,metalness:0,side:glass?T.DoubleSide:T.FrontSide,
       map:maps.labels,normalMap:maps.pore,roughnessMap:maps.pore,transparent:glass,depthWrite:!glass
    });
    m.forceSinglePass=true;
    m.customProgramCacheKey=()=>glass?'cloud-galley44-glass-v1':'cloud-galley44-opaque-v1';
    m.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{evening44:nightMix,counter44:{value:maps.contact},
          wood44:{value:islandTextures.wood},stone44:{value:islandTextures.stone}});
       const vary='varying vec4 finish44,station44;\n';
       sh.vertexShader=vary+'attribute vec4 equipment44; attribute vec2 mark44;\n'+sh.vertexShader
         .replace('#include <uv_vertex>',`#include <uv_vertex>
           finish44=vec4(equipment44.xy/255.,equipment44.z,equipment44.w/255.);
           station44=vec4(position,step(2700.,modelMatrix[3].x));
           vMapUv=mark44;
           vec2 grain44=abs(equipment44.z-1.)<.42?vec2(.713,6.86):vec2(3.218);
           vNormalMapUv=uv*grain44;
           vRoughnessMapUv=vNormalMapUv;`);
       sh.fragmentShader=vary+functions+'\n'+sh.fragmentShader
        .replace('#include <map_fragment>',`
           float kind44=finish44.z;
           vec2 tex44=vNormalMapUv;
           vec4 micro44=texture2D(roughnessMap,tex44);
           float grit44=micro44.a-.5;
           if(vMapUv.x>.0)diffuseColor.rgb*=texture2D(map,vMapUv).rgb;
        `)
        .replace('#include <color_fragment>',`#include <color_fragment>
           float bump44=.061;
           if(abs(kind44-1.)<.44){
              diffuseColor.rgb*=1.+.073*grit44;bump44=.092;
           }else if(abs(kind44-2.)<.44){
              vec3 growth44=texture2D(wood44,station44.xy*vec2(.579,1.23)+station44.z*vec2(.427,.707)).rgb;
              diffuseColor.rgb*=vec3(.62)+.924*sqrt(growth44);bump44=.557;
           }else if(abs(kind44-3.)<.44){
              vec3 salt44=texture2D(stone44,station44.xz*.428+station44.y*.65).rgb;
              diffuseColor.rgb*=vec3(.621)+.647*sqrt(salt44);bump44=.33;
           }else if(abs(kind44-6.)<.44){
              diffuseColor.rgb*=1.-.238*smoothstep(.932,.989,micro44.a);bump44=.186;
           }else if(abs(kind44-8.)<.44){
              float crust44=texture2D(roughnessMap,tex44*.061).a-.5;
              float crumb44=texture2D(roughnessMap,tex44*.258).a-.5;
              diffuseColor.rgb*=1.+.224*grit44+.422*crumb44+.294*crust44;
              float baked44=smoothstep(.52,.87,diffuseColor.r);
              float heat44=.33+.327*inverseTransformDirection(normalize(vNormal),viewMatrix).y+.37*crust44;
              diffuseColor.rgb*=mix(vec3(1.),vec3(.99,.708,.494),heat44*baked44);
              bump44=1.416;
           }else if(abs(kind44-9.)<.44){
              diffuseColor.rgb*=1.+.246*grit44;bump44=1.;
           }else if(abs(kind44-10.)<.44){
              // Separate the steamed grains at close distance. The grain
              // centres are locked to the serving pan, not to the camera.
              vec2 tile44=station44.xz*vec2(143.,241.);
              tile44+=vec2(.72,.48)*sin(station44.zx*141.+station44.xz*42.);
              float lod44=1.-smoothstep(.19,.82,max(fwidth(tile44.x),fwidth(tile44.y)));
              tile44.x+=floor(tile44.y)*.414;
              vec2 cell44=floor(tile44);
              vec2 id44=texture2D(roughnessMap,(cell44+.5)/128.).ar;
              vec2 local44=fract(tile44)-.5;
              local44+=.26*vec2(id44.x-.5,(id44.y-.5)*4.);
              float turn44=(id44.x-.5)*1.277;
              local44.x+=turn44*local44.y;
              local44.y-=turn44*local44.x;
              float radius44=length(local44*vec2(1.,1.23));
              float edge44=1.-smoothstep(.121,.531,radius44);
              float fine44=(.332*edge44-.109+(id44.x-.5)*.294)*lod44;
              diffuseColor.rgb*=1.+fine44+grit44*.231;
              bump44=1.6;
           }else if(abs(kind44-11.)<.44){
              vec2 coord44=station44.xz;
              float fibre44=1.-smoothstep(.1,.45,fwidth(coord44.x)*104.);
              float seam44=sin(617.*coord44.x+abs(sin(coord44.y*22.6))*8.+grit44*1.69);
              diffuseColor.rgb*=1.+grit44*.245+.119*fibre44*seam44;
              bump44=.831;
           }`)
        .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(finish44.x*(1.+.231*grit44),.126,.968);`)
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=finish44.y;')
        .replace('#include <normal_fragment_maps>',`
           vec3 relief44=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;
           normal=normalize(tbn*normalize(vec3(relief44.xy*bump44,relief44.z)));`)
        .replace('#include <aomap_fragment>',shading)
    };
    return m
 }
 function fit(root,origin,x,y,z){
    const east=x>0;
    if(!materials.length){
       const maps=detail();
       materials.push(make(false,maps),make(true,maps))
    }
    const node=R8.group('云端小馆 · '+(east?'东':'西')+'翼后场',root,x,y,z);
    // Register the two real materials during construction so that the
    // island's spatial light pass sees them. Decode ranges on approach.
    const meshes=['机柜与设备','餐具与标签','热弯防雾罩','五金与刻线','候机廊轮廓'].map((name,i)=>{
       const o=new T.Mesh(empty,materials[+(i===2)]);
       o.name='云端 · '+name;o.frustumCulled=true;o.receiveShadow=true;
       o.visible=false;o.userData.galley44=true;node.add(o);return o
    });
    node.visible=false;
    counters.push({node,meshes,east,x:origin+x,y,z})
 }
 function update(camera,quality=1){
    const p=camera.position;
    for(const a of counters){
       const dx=max(0,abs(p.x-a.x)-6.081),dy=p.y-a.y-1.17;
       const distance=Math.hypot(dx,dy*1.92,p.z-a.z);
       const far=[41,58,72][quality]||58;
       a.node.visible=dy>-3.9&&dy<6.12&&distance<far+(a.node.visible?2:0);
       if(!a.node.visible)continue;
       // Higher-detail and decimated bodies exchange in one callback.
       // The thin glass shell never changes at the swap.
       const full=distance<[9.1,14.23,19.8][quality]+(a.meshes[0].visible?1.13:0);
       const detail=distance<[5.18,11.08,16.72][quality]+(a.meshes[1].visible?.97:0);
       const fine=distance<[3.42,5.08,8.64][quality]+(a.meshes[3].visible?.72:0);
       for(let i=0;i<a.meshes.length;i++){
          const o=a.meshes[i];
          o.visible=i===0?full:i===1?detail:i===2?true:i===3?fine:!full;
          if(o.visible&&o.geometry===empty)o.geometry=geometry(i,a.east)
       }
    }
 }
 detailCallbacks.push(update);
 return {fit,update,audit:()=>({counters,materials,geometry,masters})}
})();
