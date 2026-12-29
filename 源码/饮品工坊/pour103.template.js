// 珀澜 · 雪沫与莓露. Source + editable shader template in 饮品工坊.
// The sales system still owns every SKU, tag, price, transform and purchase.
const Pour103=(()=>{
 'use strict';
 const assets=/*drinks*/{},palette=/*glaze*/[];
 const groups=new Map(),mats=new Map(),linear=palette.map(([r,g,b])=>new T.Color(r*65536+g*256+b).toArray());
 const layout={
   china:['手冲 · 海水青瓷与金边',.221,0,.102],
   brew:['手冲 · 咖啡液面与羽纹',.122,0,.043],
   spoon:['手冲 · 磨面细匙',.195,.838,.083],
   glass:['气泡饮 · 厚底玻璃',.086,0,.015],
   fruit:['气泡饮 · 双莓与冰晶',.325,0,.136]
 };
 // A folded fern drawn on the curved meniscus, in the object's UV plane.
 // Every stroke stays attached to the rotating SKU. The white centre is
 // warm milk foam over a golden, irregular band of crema.
 function rosetta(){
    return R8.canvasTexture(512,512,p=>{
       const grad=p.createRadialGradient(241,247,18,256,256,257);
       for(const [u,c] of [[0,'#894521'],[.66,'#995229'],[.82,'#a66132'],[.89,'#bf7b41'],[.936,'#d09559'],[.966,'#b86c33'],[1,'#6a321c']])grad.addColorStop(u,c);
       p.fillStyle=grad;p.fillRect(0,0,512,512);
       let seed=2196;
       const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
       for(let i=0;i<850;i++){
          const a=rand()*6.283185,r=rand()<.73?210+rand()*37:rand()*233;
          p.beginPath();p.arc(256+r*Math.cos(a),256+r*Math.sin(a),.41+rand()**3*2.12,0,Math.PI*2);
          p.fillStyle=i%2?'#fff3bd66':'#6b311b52';p.fill()
       }
       p.translate(256,265);p.rotate(-.194);
       function feather(x,y,w,delta,col){
          p.beginPath();p.moveTo(x,y+27);
          p.bezierCurveTo(w*.39,y+21,w*1.26,y-21,w*.83,y-52-delta);
          p.bezierCurveTo(w*.63,y-66-delta,w*.51,y+6,x,y+6);
          p.closePath();p.fillStyle=col;p.fill()
       }
       for(let i=0;i<8;i++){
          const y=119-i*26,w=[146,173,177,166,153,125,96,65][i];
          for(let s of [-1,1]){
             const v=w*s*(s>0 ? .99 : 1.01);
             feather(-s*2,y,v,8+s*2,'#eab274');
             feather(-s*1.5,y-3,v*.963,4,'#fff0cc');
             feather(-s,y-5,v*.9,1,'#fff6dc')
          }
       }
       p.beginPath();p.moveTo(0,-65);p.bezierCurveTo(-37,-105,-86,-128,-39,-153);
       p.bezierCurveTo(-13,-167,0,-145,0,-136);p.bezierCurveTo(5,-169,42,-167,52,-143);
       p.bezierCurveTo(64,-120,29,-97,0,-65);p.fillStyle='#fff2ce';p.fill();
       p.beginPath();p.moveTo(-4,-126);p.bezierCurveTo(-9,-21,-21,61,0,162);
       p.bezierCurveTo(22,63,5,-9,-4,-126);p.fillStyle='#fff6df';p.fill()
    },'珀澜 · 雪沫羽纹')
 }
 function grain(){
    const n=128,normal=new Uint8Array(4*n*n),rough=new Uint8Array(4*n*n);
    let seed=287;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let j=0;j<normal.length;j+=4){
       const x=rand()-.5,y=rand()-.5;
       normal[j]=128+x*54;normal[j+1]=128+y*54;normal[j+2]=252;normal[j+3]=255;
       rough[j]=rand()*255;rough[j+1]=96+66*rand();rough[j+2]=0;rough[j+3]=255
    }
    function make(bytes,name){
       const map=new T.DataTexture(bytes,n,n);map.name=name;
       map.colorSpace=T.NoColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
       map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
       map.needsUpdate=true;return map
    }
    return {normalMap:make(normal,'饮品 · 微表面切线法线'),roughnessMap:make(rough,'饮品 · 釉面与果粉粗糙度')}
 }
 const maps=grain();
 const base='varying vec3 cupP103,cupCode103;\n';
 const terms=`
    #include <metalnessmap_fragment>
    float role=cupCode103.x;
    vec2 frameUV=vNormalMapUv;
    float texGrain=texelRoughness.r;
    roughnessFactor=clamp(cupCode103.y*(.74+.52*texelRoughness.g),.056,.97);
    metalnessFactor=cupCode103.z;
 `;
 const pottery=`
    float cups=length(cupP103.xz);
    if(abs(role-1.)<.42){
       float edge=smoothstep(.113,.189,cups);
       float a=atan(cupP103.z,cupP103.x+.00003);
       float flutes=pow(max(0.,.5+.5*cos(a*28.)),5.);
       diffuseColor.rgb*=1.-.107*edge*flutes;
       diffuseColor.rgb*=.78+.22*smoothstep(.066,.141,cups);
    }else if(abs(role-3.)<.42){
       float glaze=smoothstep(.046,.149,cupP103.y);
       float kiln=texGrain*.17+.91+.28*glaze;
       diffuseColor.rgb*=kiln;
       float a=atan(cupP103.z,cupP103.x+.001);
       float w=cupP103.y+.0011*sin(12.*a)+.0007*cos(7.*a);
       float wave=abs(w-.059);
       float fw=max(.0002,fwidth(w));
       float line=1.-smoothstep(.00068,.0012+fw,wave);
       float rim=smoothstep(.152,.167,w);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.009,.061,.079),line*.77+rim*.48);
       diffuseColor.rgb*=1.-.22*smoothstep(.953,1.,texGrain);
    }else if(abs(role-8.)<.42){
       float groove=abs(frameUV.x-.5);
       diffuseColor.rgb*=.7+.42*smoothstep(.0,.088,groove);
    }
 `;
 const soda=`
    if(abs(role-11.)<.42||abs(role-12.)<.42){
       float u=frameUV.x,level=cupP103.y;
       float a=u*6.283185;
       float h=level+.004*sin(a*4.+level*49.)+.0027*sin(a*7.-level*29.);
       vec3 syrup=mix(vec3(.126,.004,.026),vec3(.487,.011,.059),smoothstep(.027,.139,h));
       syrup=mix(syrup,vec3(.941,.138,.166),smoothstep(.108,.225,h));
       syrup=mix(syrup,vec3(1.,.467,.236),smoothstep(.197,.277,h));
       float foam=smoothstep(.269,.282,h);
       if(abs(role-11.)<.42)diffuseColor.rgb*=syrup;
       diffuseColor.rgb*=.989+.037*texGrain+.103*foam;
       // A field of adhered bubbles drawn on the submerged wall. One
       // exterior glass hit is enough for picking, even around the back.
       vec2 cell=vec2(29.*u,level*59.);
       vec2 id=floor(cell);
       float hash103=fract(sin(dot(id,vec2(17.123,71.93)))*16372.671);
       vec2 q=fract(cell)-.5+.53*(fract(vec2(7.433,12.317)*hash103)-.5);
       float rad=.052+.112*hash103;
       float fw=clamp(fwidth(cell.x)+fwidth(cell.y),.005,.213);
       float ring=1.-smoothstep(.028,.039+.35*fw,abs(length(q)-rad));
       float glint=1.-smoothstep(.029,.058+.35*fw,length(q-vec2(-.035,.034)));
       float gate=step(.376,hash103)*smoothstep(.019,.04,level)*(1.-smoothstep(.265,.282,level));
       gate*=clamp(.15/fw,.18,1.);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.895,.667),gate*(ring*.303+glint*.41));
       roughnessFactor*=1.-.35*ring;
    }else if(abs(role-13.)<.42){
       // Elliptical achene, recessed throat and pale shoulder. UV row
       // counts narrow toward the blossom and calyx ends.
       float t=frameUV.y;
       float row=floor(t*8.);
       float count=16.-2.*floor(abs(row-3.)*.77);
       vec2 cell=vec2(frameUV.x*count+.5*mod(row,2.),t*8.);
       vec2 pt=fract(cell)-.5;
       float hash103=fract(sin(dot(floor(cell),vec2(3.43,9.317)))*4357.3);
       pt+=.136*(vec2(hash103,fract(hash103*17.31))-.5);
       float aa=min(.114,max(.017,fwidth(t)*3.6));
       float cavity=length(pt*vec2(1.296,.88));
       float recess=1.-smoothstep(.099,.281+aa,cavity);
       float seed=1.-smoothstep(.061,.105+aa,length((pt-vec2(.002,.016))*vec2(1.35,.71)));
       float seedFade103=smoothstep(.08,.15,t)*(1.-smoothstep(.815,.914,t));
       diffuseColor.rgb*=vec3(.91+t*.29,.58+t*.8,.68+t*.5)*(.94+texGrain*.12);
       diffuseColor.rgb*=1.-.56*seedFade103*recess;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.481,.138),seedFade103*seed*.851);
       roughnessFactor=clamp(.29+.18*texGrain-.14*recess,.13,.57);
    }else if(abs(role-14.)<.42){
       float bloom=.78+.24*sin(6.283185*frameUV.y*.59)+.351*texGrain;
       diffuseColor.rgb*=bloom;
    }else if(abs(role-16.)<.42){
       float vein=1.-smoothstep(.023,.055,abs(frameUV.x-.5));
       float ribs=1.-smoothstep(.037,.116,abs(fract(5.12*frameUV.y-abs(frameUV.x-.5)*2.11)-.5));
       diffuseColor.rgb*=.758+.561*frameUV.y+.541*vein+.173*ribs;
    }else if(abs(role-18.)<.42){
       diffuseColor.rgb*=.663+.38*smoothstep(.277,.311,cupP103.y);
    }
 `;
 const light=`
   vec3 sight103=normalize(vViewPosition);
   vec3 origin103=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec3 rr103=inverseTransformDirection(reflect(-sight103,normal),viewMatrix);
   float edge103=1.-clamp(abs(dot(normal,sight103)),0.,1.);
   vec3 sky103=shopReturn103(rr103,.021+.56*roughnessFactor*roughnessFactor,origin103);
   vec3 fres103=mix(mix(vec3(.039),diffuseColor.rgb,metalnessFactor),vec3(1.),pow(edge103,4.)*.51);
   vec3 fill103=mix(vec3(.23,.202,.175),vec3(.302,.204,.138),stillNight103);
   outgoingLight+=diffuseColor.rgb*fill103*(1.-.82*metalnessFactor);
   outgoingLight+=sky103*fres103*(.97-.72*roughnessFactor);
 `;
 const effects={
   china:`
     if(abs(role-3.)<.45)outgoingLight+=vec3(.014,.081,.089)*smoothstep(.094,.171,cupP103.y);
     if(abs(role-1.)<.45)outgoingLight*=.72+.28*smoothstep(.048,.11,length(cupP103.xz));
   `,
   brew:`
     float foam=diffuseColor.r;
     outgoingLight+=diffuseColor.rgb*vec3(.224,.164,.109);
     outgoingLight+=sky103*(.097-.071*smoothstep(.61,.931,foam));
   `,
   spoon:`
     outgoingLight+=sky103*diffuseColor.rgb*.196+vec3(.071,.046,.026);
   `,
   fruit:`
     float backGlow=pow(edge103,2.1);
     if(role<12.41)outgoingLight+=diffuseColor.rgb*(.226+.12*backGlow);
     if(abs(role-13.)<.41)outgoingLight+=diffuseColor.rgb*vec3(.27,.091,.071);
     if(abs(role-14.)<.41)outgoingLight+=vec3(.038,.047,.096)*(.4+.9*backGlow);
     if(abs(role-18.)<.41)outgoingLight+=sky103*.16;
   `,
   glass:`
     float foot=1.-smoothstep(.013,.038,cupP103.y);
     float rim=smoothstep(.311,.323,cupP103.y);
     float energy103=dot(sky103,vec3(.213,.715,.072));
     float glassF=pow(edge103,3.);
     vec3 coolTint=vec3(.717,.928,.957);
     float flute=cos(22.*atan(cupP103.z,cupP103.x+.0001));
     outgoingLight=outgoingLight*.101+coolTint*(.084+.156*rim+.067*foot)+
       sky103*coolTint*(.694+.71*glassF+.16*foot*flute);
     diffuseColor.a=clamp(.084+.621*glassF+.167*energy103+.204*rim+.149*foot,.107,.761);
   `
 };
 function finish(kind){
    if(mats.has(kind))return mats.get(kind);
    const [name,roughness,metalness,d]=layout[kind],glass=kind==='glass';
    const m=new T.MeshStandardMaterial({name,roughness,metalness,side:T.FrontSide,
       transparent:glass,depthWrite:!glass,vertexColors:true,...maps,
       normalScale:new T.Vector2(d,d),...(kind==='brew'?{map:rosetta()}:{} )});
    m.userData.pour103=kind;
    m.customProgramCacheKey=()=>'pour103/'+kind;
    m.onBeforeCompile=sh=>{
       sh.uniforms.stillNight103=nightMix;
       sh.uniforms.stillSky103={value:islandTextures.skyDay};
       sh.uniforms.stillLevel103=fx.quality;
       sh.vertexShader=base+'attribute vec3 drinkSlot;\n'+sh.vertexShader
         .replace('#include <begin_vertex>','#include <begin_vertex>\n cupP103=position;cupCode103=vec3(drinkSlot.x,drinkSlot.yz/255.);');
       sh.fragmentShader=base+'uniform float stillNight103;\n'+StillFinish10.room+sh.fragmentShader
         .replace('#include <metalnessmap_fragment>',terms+(kind==='china'?pottery:kind==='fruit'?soda:''))
         .replace('#include <opaque_fragment>',light+effects[kind]+'\n#include <opaque_fragment>')
    };
    mats.set(kind,m);return m
 }
 function decode(id,[kind,n,count,src]){
    const s=atob(src),bytes=new Uint8Array(s.length);
    if(n*18+2*count!==s.length)throw Error('饮品网格数据异常');
    for(let k=0;k<s.length;k++)bytes[k]=s.charCodeAt(k);
    const d=new DataView(bytes.buffer),positions=new Float32Array(3*n),normal=new Int8Array(3*n);
    const uv=new Uint16Array(2*n),colors=new Float32Array(3*n),tangent=new Int8Array(4*n);
    const tags=new Uint8Array(3*n),height=assets[id].height;
    for(let i=0;i<n;i++){
       const o=i*18,k=3*i,slot=bytes[o+17];
       positions[k]=d.getInt16(o,true)*.00001;
       positions[k+1]=d.getUint16(o+2,true)*height/65535;
       positions[k+2]=d.getInt16(o+4,true)*.00001;
       for(let j=0;j<3;j++){
          normal[k+j]=d.getInt8(o+6+j);tangent[i*4+j]=d.getInt8(o+9+j);
          colors[k+j]=linear[slot][j];tags[k+j]=palette[slot][3+j]
       }
       tangent[4*i+3]=127*d.getInt8(o+12);
       uv[2*i]=d.getUint16(o+13,true);uv[2*i+1]=d.getUint16(o+15,true)
    }
    const g=new T.BufferGeometry();
    for(let [name,array,size,norm] of [['position',positions,3,false],['normal',normal,3,true],['color',colors,3,false],
         ['tangent',tangent,4,true],['uv',uv,2,true],['drinkSlot',tags,3,false]])g.setAttribute(name,new T.BufferAttribute(array,size,norm));
    const index=new Uint16Array(count);
    for(let i=0;i<count;i++)index[i]=d.getUint16(18*n+2*i,true);
    g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingBox();g.computeBoundingSphere();
    g.name='珀澜 · '+id+'/'+kind;g.userData.pour103=id;return g
 }
 function batches(key,batch){
    if(!groups.has(key)){
       const title=civicSpec.items[key.startsWith('coffee')?'coffee':'juice'].name;
       groups.set(key,assets[key].units.map(unit=>batch(decode(key,unit),finish(unit[0]),'实物 · '+title,12)))
    }
    return groups.get(key)
 }
 function product(key,batch){
    if(key!=='coffee'&&key!=='juice')return null;
    return {key,height:assets[key].height,detail:batches(key,batch),
       display:(_,close)=>batches(key+(close?'':'Mid'),batch)}
 }
 function seed(batch){
    // Register every material once, before the global irradiance walk.
    batches('coffee',batch);batches('juice',batch)
 }
 return {product,seed}
})();
