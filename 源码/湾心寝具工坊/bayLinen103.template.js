// 湾心 · 潮痕寝具与黄铜旅钟。由「湾心寝具工坊/export_linen.py」从可编辑源导出。
// One shared pair of bed meshes per width. No decoding on the island map.
const BayLinen103=(()=>{
 'use strict';
 const data=/*woven103*/{};
 const geometry=new Map(),dyed=new Map();
 let grain,rough,tide,clockMetal;
 function bytes(code){
   const s=atob(data[code]),b=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
   return b
 }
 function tile(bytes,n,name,repeat=1,format=T.RGBAFormat){
   const t=new T.DataTexture(bytes,n,n,format);
   t.name='湾心 · '+name;t.colorSpace=T.NoColorSpace;
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);
   t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
   t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;
   return t
 }
 function swatches(){
   if(grain)return;
   const a=bytes('grain'),b=new Uint8Array(128*128*4),c=new Uint8Array(b.length);
   for(let i=0,j=0;i<b.length;i+=4,j+=3){
     const x=a[j]/127.5-1,y=a[j+1]/127.5-1;
     b[i]=a[j];b[i+1]=a[j+1];b[i+2]=Math.round((1+Math.sqrt(Math.max(0,1-x*x-y*y)))*127.5);b[i+3]=255;
     c[i+1]=a[j+2];c[i+3]=255
   }
   grain=tile(b,128,'平纹 · 法线',1/.072);
   rough=tile(c,128,'平纹 · 糙度',1/.072);
   const mono=typeof ren!=='undefined'&&!ren.capabilities.isWebGL2?T.LuminanceFormat:T.RedFormat;
   tide=tile(bytes('tide'),256,'潮痕 · 提花选纬',1,mono)
 }
 function unfold(key){
   if(geometry.has(key))return geometry.get(key);
   const [scale,N,blob]=data[key],raw=atob(blob),p=new Uint8Array(raw.length);
   for(let i=0;i<p.length;i++)p[i]=raw.charCodeAt(i);
   const view=new DataView(p.buffer);
   const pos=new Float32Array(3*N),nrm=new Int16Array(3*N),tan=new Int16Array(4*N);
   const uv=new Float32Array(2*N),col=new Uint8Array(3*N),cut=new Float32Array(4*N);
   const sn=x=>Math.round(x*32767);
   function vector(target,j,k,source=view){
     let x=source.getInt8(k)/127,y=source.getInt8(k+1)/127;
     const z=1-Math.abs(x)-Math.abs(y),t=Math.max(-z,0);
     x+=x<0?t:-t;y+=y<0?t:-t;
     const l=1/Math.sqrt(x*x+y*y+z*z);
     target[j]=sn(x*l);target[j+1]=sn(y*l);target[j+2]=sn(z*l)
   }
   for(let i=0;i<N;i++){
     const k=i*20,flag=p[k+19],tone=data.palette[flag&127],occl=p[k+18];
     for(let c=0;c<3;c++){
       pos[3*i+c]=view.getInt16(k+2*c,true)/scale;
       col[3*i+c]=Math.round(occl*(tone[5]===1?1:tone[c]))
     }
     vector(nrm,i*3,k+6);vector(tan,i*4,k+8);tan[i*4+3]=flag&128?-32767:32767;
     for(let c=0;c<2;c++){
       uv[i*2+c]=view.getInt16(k+10+2*c,true)/2048;
       cut[i*4+c]=view.getInt16(k+14+2*c,true)/4096
     }
     cut[i*4+2]=tone[5]===1?1:0;cut[i*4+3]=tone[6];
     if(scale>8192){cut[i*4]=tone[5]===3?1:0;cut[i*4+2]=tone[3];cut[i*4+3]=tone[4]}
   }
   const g=new T.BufferGeometry();g.name='湾心 · '+key;
   g.setAttribute('position',new T.BufferAttribute(pos,3));
   g.setAttribute('normal',new T.BufferAttribute(nrm,3,true));
   g.setAttribute('tangent',new T.BufferAttribute(tan,4,true));
   g.setAttribute('color',new T.BufferAttribute(col,3,true));
   g.setAttribute('uv',new T.BufferAttribute(uv,2));
   g.setAttribute('cut103',new T.BufferAttribute(cut,4));
   // Blender key 近侧 · 晚潮. The compact ranges carry the displacement
   // and the normal and tangent of the sculpted target. The base twin,
   // UVs, index buffer and all the brassware stay byte-for-byte identical.
   if(data.pose[key]){
     const delta=new Float32Array(N*3),n=nrm.slice(),t=new Int16Array(N*3);
     for(let i=0;i<N;i++)for(let j=0;j<3;j++)t[i*3+j]=tan[i*4+j];
     for(const [first,chunk] of data.pose[key]){
       const raw=atob(chunk),buf=new Uint8Array(raw.length);
       for(let i=0;i<buf.length;i++)buf[i]=raw.charCodeAt(i);
       const src=new DataView(buf.buffer);
       for(let offset=0,j=first*3;offset<buf.length;offset+=10,j+=3){
         for(let a=0;a<3;a++)delta[j+a]=src.getInt16(offset+2*a,true)/scale;
         vector(n,j,offset+6,src);vector(t,j,offset+8,src)
       }
     }
     g.setAttribute('bayOffset103',new T.BufferAttribute(delta,3));
     g.setAttribute('bayNormal103',new T.BufferAttribute(n,3,true));
     g.setAttribute('bayTangent103',new T.BufferAttribute(t,3,true))
   }
   g.setIndex(new T.BufferAttribute(new Uint16Array(p.buffer.slice(20*N)),1));
   g.computeBoundingBox();g.computeBoundingSphere();geometry.set(key,g);
   return g
 }
 // Keep the same switches, lighting cove, shutter attenuation and colour
 // output as the room. Only the very short pile and the dyed weft vary.
 function fabric(finish,style,stack,dye){
   const code=style+stack*4;
   if(dyed.has(code))return dyed.get(code);
   swatches();
   const silk=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,
      normalMap:grain,roughnessMap:rough,side:T.DoubleSide,normalScale:new T.Vector2(.43,.43)});
   const tint=new T.Color(dye).lerp(new T.Color([0x466c70,0x8f7153,0x435977,0x51766b][stack]),.12);
   const thread=new T.Color([0xe5c697,0xe3ceac,0xede0c8,0xd5cbb1][stack]);
   silk.customProgramCacheKey=()=>'bayLinen103/cotton-2';
   silk.onBeforeCompile=s=>{
     s.uniforms.bayDye103={value:tint};s.uniforms.bayThread103={value:thread};
     s.uniforms.tideLoom103={value:tide};s.uniforms.bayWeft103={value:stack*.21};
     s.uniforms.baySettle103={value:[1,.91,.96,.935][stack]};
     const v='varying vec3 loom103;\n';
     s.vertexShader=`
       attribute vec4 cut103;
       uniform vec3 bayDye103;
       uniform float bayWeft103;
       #ifdef USE_INSTANCING
         attribute vec3 bayOffset103, bayNormal103, bayTangent103;
         uniform float baySettle103;
       #endif
       `+v+s.vertexShader
       .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
         #ifdef USE_INSTANCING
           float settle103=step(0.,instanceMatrix[3].x)*baySettle103;
           objectNormal=normalize(mix(objectNormal,bayNormal103,settle103));
           #ifdef USE_TANGENT
             objectTangent=mix(objectTangent,bayTangent103,settle103);
             objectTangent=normalize(objectTangent-dot(objectNormal,objectTangent)*objectNormal);
           #endif
         #endif`)
       .replace('#include <begin_vertex>',`#include <begin_vertex>
         #ifdef USE_INSTANCING
           transformed+=bayOffset103*settle103;
         #endif`)
       .replace('#include <color_vertex>',`#include <color_vertex>
         loom103=vec3(cut103.xy,cut103.w);
         loom103.x+=bayWeft103;
         vec3 dye103=bayDye103;
         #ifdef USE_INSTANCING
           if(instanceMatrix[3].x<0.){
              loom103.x+=.32;
              dye103*=vec3(1.056,.917,.879);
           }
         #endif
         vColor.rgb*=mix(vec3(1.),dye103,cut103.z);`);
     s.fragmentShader=v+'uniform sampler2D tideLoom103; uniform vec3 bayThread103;\n'+s.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
         float brocade103=texture2D(tideLoom103,loom103.xy).r*loom103.z;
         diffuseColor.rgb=mix(diffuseColor.rgb,bayThread103,.74*brocade103);
       `)
       .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
         roughnessFactor-=.13*brocade103;
       `)
       .replace('#include <opaque_fragment>',`
         // Fine cotton nap catches the oblique light of the two windows.
         float edgeLinen103=1.-abs(dot(normal,normalize(vViewPosition)));
         outgoingLight+=totalDiffuse*(.11*edgeLinen103*edgeLinen103);
         #include <opaque_fragment>`)
   };
   const m=finish(silk,'潮痕提花与棉缎');dyed.set(code,m);return m
 }
 function brass(finish){
   if(clockMetal)return clockMetal;
   const metal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
   metal.customProgramCacheKey=()=>'bayLinen103/brass-1';
   metal.onBeforeCompile=s=>{
     s.vertexShader='attribute vec4 cut103; varying vec3 alloy103;\n'+s.vertexShader.replace('#include <color_vertex>',
        '#include <color_vertex>\n alloy103=cut103.zwx;');
     s.fragmentShader='varying vec3 alloy103;\n'+s.fragmentShader
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=alloy103.x;')
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=alloy103.y;')
        .replace('#include <opaque_fragment>',`
          vec3 r103=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float window103=smoothstep(.24,1.,max(-r103.x,r103.z))*(1.-sw10.y)*(1.-bayNight);
          float lamp103=smoothstep(.61,.99,r103.y)*sw10.x;
          outgoingLight+=diffuseColor.rgb*metalnessFactor*(vec3(.71,.81,.93)*window103+
              vec3(.94,.71,.42)*lamp103)*(.74-roughnessFactor*.3);
          // Low-frequency window and lamp reflections on clear-fired glaze.
          float pane103=pow(max(0.,dot(r103,normalize(vec3(-.58,.19,.78)))),35.);
          float highlight103=pow(max(0.,dot(r103,normalize(vec3(.11,.924,.36)))),47.);
          outgoingLight+=alloy103.z*(
            vec3(.29,.38,.44)*pane103*(1.-sw10.y)*(1.-bayNight)+
            vec3(.54,.46,.31)*highlight103*sw10.x);
          #include <opaque_fragment>`)
   };
   clockMetal=finish(metal,'贝白珐琅和黄铜旅钟');return clockMetal
 }
 function clockAt(parent,finish,x){
   const g=new T.Group();g.name='床头 · 潮汐旅钟';g.position.set(x,.845,.483);
   const body=brass(finish);
   function part(key){
     const mesh=new T.Mesh(unfold(key),body);
     mesh.name='旅钟 · '+key;g.add(mesh);return mesh
   }
   part('clock');const hour=part('hour'),minute=part('minute');parent.add(g);
   const vase=new T.Mesh(unfold('porcelain'),body);
   vase.name='右柜 · 汀青釉白兰';vase.position.set(x-.317,.691,.219);
   parent.add(vase);
   return {g,hour,minute,vase}
 }
 function read(r,x,allowed){
   if(!allowed())return;
   const X=r.x+x,Y=r.y+.845,Z=r.z+.483;
   const item={kind:'rest9',title:r.code+' · 床头旅钟',exit:{...P},buttons:[
     ['KeyE','返回',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot('湾心 · 床头旅钟')]]};
   item.tick=()=>{
     if(!allowed()){Trips.leave(true);return}
     Trips.status(IslandClock.time(IslandClock.minutes)+'　·　'+IslandClock.name(),
       IslandClock.rate?'拖动查看表盘　·　E 返回':'岛上时间已暂停　·　E 返回')
   };
   item.lens=()=>{
     const a=Math.max(-.74,Math.min(.74,item.pan)),b=Math.max(.08,Math.min(.59,.27-item.tilt));
     const d=.528*Math.max(1,.804/Math.max(.26,cam.aspect));
     Trips.camera(X+d*Math.sin(a)*Math.cos(b),Y+d*Math.sin(b),Z+d*Math.cos(a)*Math.cos(b),-a,-b,43)
   };
   Trips.begin(item)
 }
 function install(v,r,finish,dye,action,inside){
   const twin=r.style===2,key=twin?'twin':'king',x=-5.61+(twin?2.316:2.174)+.236;
   // Separate from the existing bed and from the dressing-room entrance.
   action(r.x+x,r.y,r.z+1.134,'床头旅钟 · 查看岛时',()=>read(r,x,inside),.711,inside);
   let mesh,dial,fine=false;
   return (p,q)=>{
     const dx=p.x-r.x,dz=p.z-r.z,dy=p.y-r.y;
     const d2=(dx+5.61)**2+(dz-1.64)**2+(dy-.948)**2;
     const limit=(q===2?11.6:7.45)+(fine?1.45:0);
     const next=q>0&&dy>-.38&&dy<4.27&&d2<limit*limit;
     if(!mesh){
       const m=fabric(finish,r.style,r.lounge,dye),g=unfold(key+(next?1:0));
       mesh=twin?new T.InstancedMesh(g,m,2):new T.Mesh(g,m);
       if(twin){
         mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(-.922,0,0));
         mesh.setMatrixAt(1,new T.Matrix4().makeTranslation(.922,0,0));
         mesh.instanceMatrix.needsUpdate=true
       }
       mesh.name='湾心 · '+r.code+'寝具';mesh.position.x=-5.61;
       mesh.receiveShadow=true;v.add(mesh)
     }else if(next!==fine){
       mesh.geometry=unfold(key+(next?1:0));
       if(twin){mesh.boundingBox=null;mesh.boundingSphere=null}
     }
     fine=next;
     const visible=(dx-x)**2+(dz-.483)**2+(dy-.845)**2<(q?144:68);
     if(!dial&&visible)dial=clockAt(v,finish,x);
     if(dial)dial.vase.visible=dial.g.visible=visible;
     if(visible){
        const time=IslandClock.minutes;
        dial.hour.rotation.z=-time*Math.PI/360;
        dial.minute.rotation.z=-time*Math.PI/30
     }
   }
 }
 return {install}
})();
