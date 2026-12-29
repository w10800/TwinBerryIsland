// 双莓岛 · Café Perle, tideShop_1_0. Blender 4.5 LTS source and editable
// runtime template live in 中庭咖啡工坊. Rebuild with export_perle.py.
const Barista103=(()=>{
 'use strict';
 // sRGB8, perceptual roughness, metalness, surface family, print ID.
 const palette=/*palette*/[];
 const stamps=[
   [977,978,1,1], [6,6,500,500], [522,7,484,153], [522,171,484,189],
   [8,521,233,287], [261,521,233,287], [515,521,233,287],
   [775,521,233,287], [523,378,117,117], [10,821,309,176], [659,378,117,117]
 ];
 function graphics(){
   return R8.canvasTexture(1024,1024,(p)=>{
     const dark='#163c3c',cream='#fff0cc',brass='#b07d4f';
     p.fillStyle='#ffffff';p.fillRect(0,0,1024,1024);
     function tile(id,bg,fn){
       const [x,y,w,h]=stamps[id];p.save();p.translate(x,y);
       p.fillStyle=bg;p.fillRect(-4,-4,w+8,h+8);
       p.beginPath();p.rect(0,0,w,h);p.clip();fn(w,h);p.restore()
     }
     function txt(t,x,y,px,col,font='Georgia,serif'){
       p.fillStyle=col;p.font=px+'px '+font;p.textAlign='center';p.textBaseline='middle';p.fillText(t,x,y)
     }
     function circle(x,y,r,color,w=0,a=0,b=2*Math.PI){
       p.beginPath();p.arc(x,y,r,a,b);
       if(w){p.strokeStyle=color;p.lineWidth=w;p.stroke()}else{p.fillStyle=color;p.fill()}
     }
     function stroke(a,b,x,y,col,w){
       p.beginPath();p.moveTo(a,b);p.lineTo(x,y);p.strokeStyle=col;p.lineWidth=w;p.stroke()
     }
     function crest(x,y,k,col){
       p.save();p.translate(x,y);p.scale(k,k);p.strokeStyle=col;p.lineWidth=2.9;p.lineCap='round';
       circle(0,-12,10,col);circle(0,0,28,col,2.9,Math.PI*1.044,Math.PI*1.956);
       for(let j=0;j<3;j++){
         const d=6+j*9;p.beginPath();p.moveTo(-39+j*6,d);p.bezierCurveTo(-19,d-13,19,d+13,39-j*6,d);p.stroke()
       }
       p.restore()
     }
     tile(1,'#fff3df',()=>{
       circle(250,250,238,brass,4);
       const a=i=>.75*Math.PI+i*Math.PI*1.5/16;
       for(let k=0;k<=64;k++){
         const t=a(k/4),r=k%4?195:177,sc=k>49?'#b14331':dark;
         stroke(250+Math.cos(t)*r,250+Math.sin(t)*r,250+Math.cos(t)*212,250+Math.sin(t)*212,sc,k%4?2.7:5);
         if(k%8===0)txt(String(k/4),250+Math.cos(t)*146,250+Math.sin(t)*146,37,sc)
       }
       circle(250,250,219,'#458c82',8,a(8),a(10));
       txt('P E R L E',250,203,27,dark);txt('bar',250,302,32,brass);
       crest(250,392,1.05,dark)
     });
     tile(2,dark,(w,h)=>{crest(75,h/2,1.26,cream);txt('P E R L E',301,h*.514,62,cream)});
     tile(3,'#122322',(w,h)=>{
       txt('18.0',130,79,86,'#b4edcb','Menlo,monospace');txt('g',259,94,40,'#addbcb');
       txt('2.7 s',393,81,40,cream,'Menlo,monospace');
       for(let i=0;i<27;i++){p.fillStyle=i<20?'#73cbae':'#375b57';p.fillRect(27+16*i,144,12,14)}
     });
     for(let i=0;i<3;i++)tile(4+i,'#f9edce',(w,h)=>{
       const color=['#ae5335','#256665','#525a80'][i];
       crest(w*.5,65,1.24,color);txt('P E R L E',w*.5,136,34,dark);
       txt('0'+(i+1),w*.5,198,49,color);
       txt(['NATURAL','WASHED','HONEY'][i],w*.5,253,21,dark,'Arial,sans-serif')
     });
     tile(7,cream,(w,h)=>crest(w/2,h/2,1,dark));
     tile(8,'#eee1c9',()=>{
       p.strokeStyle=dark;p.lineWidth=7;p.beginPath();p.moveTo(18,41);p.lineTo(25,85);p.lineTo(76,85);p.lineTo(83,41);p.closePath();p.stroke();
       circle(86,57,13,dark,6,-1.32,1.47);stroke(18,98,84,98,dark,5)
     });
     tile(9,dark,(w,h)=>{txt('P E R L E',w*.5,65,50,cream);txt('RESERVE   /   02',w*.5,127,23,'#e5b779')})
   },'珀澜 · 表盘与烘焙标')
 }
 // Linear, periodic pore field. Filtered UVs keep the brushed grain locked
 // to the object. The cap and shell have separate Blender tangent frames.
 function microMaps(){
   const n=128,n2=n*n,d=new Uint8Array(n2*4),a=new Uint8Array(n2*4),h=new Float32Array(n2);
   let seed=1034;
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   for(let i=0;i<n2;i++)h[i]=rand();
   const get=(x,y)=>h[(y&127)*128+(x&127)];
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=y*n+x,j=i*4,dx=get(x+1,y)-get(x-1,y),dy=get(x,y+1)-get(x,y-1);
      const broad=(get(x+2,y)+get(x-2,y)+get(x,y-2)+get(x,y+2)+2*h[i])/6;
      a[j]=127+dx*29;a[j+1]=127+dy*29;a[j+2]=252;a[j+3]=255;
      d[j]=broad*255;d[j+1]=89+78*h[i];d[j+2]=rand()*255;d[j+3]=255
   }
   function tex(bytes,name){
     const t=new T.DataTexture(bytes,n,n);t.name=name;
     t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
     t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
   }
   return [tex(a,'珀澜 · 微表面法线'),tex(d,'珀澜 · 研磨纹理和粗糙度')]
 }
 const varying='varying vec3 perleSurface;\n';
 const vs=String.raw`
   #include <uv_vertex>
   perleSurface=vec3(perleData.xy/255.,perleData.z);
   vMapUv=perlePrint;
   vec2 grain=vec2(3.1);
   if(abs(perleData.z-1.)<.45)grain=vec2(.7,6.4);
   if(abs(perleData.z-2.)<.45)grain=vec2(4.6,.72);
   if(abs(perleData.z-3.)<.45)grain=vec2(1.27);
   vNormalMapUv=grain*uv;
   vRoughnessMapUv=grain*uv;
 `;
 const surfaces=String.raw`
   #include <roughnessmap_fragment>
   float perleFinish=perleSurface.z;
   vec2 perleUV=vRoughnessMapUv;
   vec3 perleTex=texelRoughness.rgb;
   float perleRipple=.5;
   float perlePores=perleTex.r-.5;
   // Fresnel is handled once by the Standard BRDF. The pore contribution
   // falls to its mean over each mip level, including on the stone returns.
   roughnessFactor=clamp(perleSurface.x*(.745+.51*roughnessFactor),.075,.98);
   if(abs(perleFinish-1.)<.45){
     perleRipple=.23;diffuseColor.rgb*=1.+.071*perlePores;
   }else if(abs(perleFinish-2.)<.45){
     float whorl=texture2D(roughnessMap,perleUV*.054).r;
     float w=perleUV.x*126.+perleUV.y*5.2+sin(perleUV.y*20.)*1.56+whorl*10.;
     float grain=(1.-smoothstep(.5,2.92,fwidth(w)))*sin(w);
     diffuseColor.rgb*=vec3(1.)+vec3(.103,.151,.176)*grain+vec3(.45,.762,.872)*(whorl-.5)+.33*perlePores;
     perleRipple=.84;
   }else if(abs(perleFinish-3.)<.45){
     float chip=smoothstep(.899,.974,perleTex.b);
     float cloud=texture2D(roughnessMap,perleUV*.142).r;
     float vein=1.-smoothstep(.011,.061,abs(.45-cloud*.27-.19*perleTex.r-.117*perleTex.g));
     diffuseColor.rgb*=1.-.222*chip+.42*(cloud-.5)+.17*perlePores-.102*vein;
     perleRipple=.52;
   }else if(abs(perleFinish-6.)<.45){
     perleRipple=.16;diffuseColor.rgb*=1.-.23*smoothstep(.978,1.,perleTex.b);
   }else if(abs(perleFinish-5.)<.45){
     perleRipple=1.;diffuseColor.rgb*=1.+.18*perlePores;
   }else perleRipple=.061;
 `;
 // Local reflected radiance, analytic blur width follows roughness. Project
 // into the room in metres, moving with each eye. No global capture passes.
 const room=String.raw`
 vec3 perleRoom(vec3 p, vec3 r,float rough,float dusk){
    float blur=.058+.83*rough*rough;
    vec3 skylight=mix(vec3(.87,1.009,1.218),vec3(.16,.176,.21),dusk);
    vec3 lamp=mix(vec3(1.11,.92,.69),vec3(1.38,.936,.482),dusk);
    vec3 base=mix(vec3(.19,.135,.095),vec3(.42,.386,.339),smoothstep(-.62,.688,r.y));
    vec2 shop=p.xy+(5.702-p.z)*r.xy/max(.12,r.z);
    float win=abs(shop.x),hi=shop.y,edge=blur*4.2;
    float rect=max(max(abs(win-4.71)-1.86,hi-3.63),.11-hi);
    float door=max(max(win-1.731,hi-3.53),-hi);
    float pane=1.-smoothstep(-edge,.06+edge,min(door,rect));
    float entry=smoothstep(.15,.4,r.z);
    float strip=max(abs(hi-3.585)-.065,abs(win-4.71)-2.351);
    base+=entry*(pane*skylight*1.25+lamp*(1.-smoothstep(.0,edge,strip))*1.68);
    // The shelf emitter spans x = ±2.08; its centre is 4.2 m behind the till.
    vec2 rear=p.xy+(4.2+p.z)*r.xy/max(.1,-r.z);
    float wall=max(abs(rear.x)-2.08,abs(rear.y-2.26)-.026);
    base+=smoothstep(.22,.65,-r.z)*lamp*(1.-smoothstep(.0,blur*1.5,wall))*1.86;
    vec2 ceiling=p.xz+(4.54-p.y)*r.xz/max(.1,r.y);
    float bars=max(abs(abs(ceiling.x)-1.54)-.078,abs(ceiling.y+.32)-1.28);
    base+=smoothstep(.16,.38,r.y)*(1.-smoothstep(.0,blur*4.43,bars))*lamp*2.05;
    float gloss=1.-smoothstep(.004,.027+blur*.25,abs(r.y-.634));
    return base+lamp*gloss*smoothstep(.32,.59,r.z)*.771;
 }
 float perlePrintContact(vec2 q,vec2 size,float radius){
    vec2 d=abs(q)-size+radius;
    float sd=length(max(d,vec2(0.)))+min(max(d.x,d.y),0.)-radius;
    return 1.-smoothstep(-.013,.088,sd);
 }
 `;
 const localLight=`
   #include <aomap_fragment>
   vec3 perleP=vec3(10.-tideP.z,tideP.y-5.5,tideP.x+29.);
   vec3 perleE=normalize(vViewPosition);
   vec3 perleR=inverseTransformDirection(reflect(-perleE,normal),viewMatrix);
   vec3 perleEnv=perleRoom(perleP,vec3(-perleR.z,perleR.y,perleR.x),material.roughness,tideDusk);
   float perleEdge=pow(1.-clamp(dot(perleE,normal),0.,1.),5.);
   vec3 perleF=mix(material.specularColor,vec3(1.),perleEdge);
   float perleMetal=metalnessFactor;
   reflectedLight.indirectDiffuse*=1.-.73*perleMetal;
   reflectedLight.indirectSpecular+=perleF*perleEnv*(.87-.65*material.roughness);
   vec3 lampPerle=vec3(1.,.808,.589)*(.74+.27*tideDusk);
   float rearShelf=exp(-2.81*abs(perleP.z+4.264));
   float underShelf=exp(-1.937*abs(perleP.y-2.26))*(1.-smoothstep(2.251,2.373,perleP.y));
   float shelfLights=rearShelf*(.79*underShelf+.64*exp(-2.4*abs(perleP.y-2.949)));
   float toeGlow=exp(-14.5*abs(perleP.y-.904))*smoothstep(.34,.48,perleP.z);
   float groupLight=exp(-4.6*abs(perleP.z+3.703)-5.38*abs(perleP.y-1.397));
   groupLight*=1.-smoothstep(.343,.61,abs(perleP.x+.868));
   reflectedLight.indirectDiffuse+=lampPerle*material.diffuseColor*
     (shelfLights+.59*toeGlow+.675*groupLight+.097);
   if(abs(perleFinish-4.)<.4)totalEmissiveRadiance+=diffuseColor.rgb*(.72+tideDusk*.43);
   float perleAO=1.;
   if(abs(perleP.y-1.017)<.008&&perleP.z< -3.15){
      vec2 barP=perleP.xz+vec2(.868,3.821);
      perleAO-=.56*perlePrintContact(barP,vec2(.508,.298),.065);
      perleAO-=.37*perlePrintContact(barP-vec2(.849,.023),vec2(.171,.222),.058);
      perleAO-=.33*perlePrintContact(barP-vec2(1.951,0.),vec2(.753,.335),.061);
      perleAO-=.27*perlePrintContact(barP+vec2(.915,0.),vec2(.301,.322),.043);
   }
   if(perleP.z< -4.39)perleAO-=.12*exp(-12.*abs(perleP.y-1.026));
   if(perleP.z< -4.15)perleAO-=.24*exp(-20.*abs(perleP.y-2.369));
   if(perleP.z< -3.26&&abs(perleP.y-1.1)<.023){
     perleAO-=.372*(1.-smoothstep(.127,.197,abs(abs(perleP.x-1.083)-.321)))*(1.-smoothstep(.061,.175,abs(perleP.z+3.821)));
   }
   if(perleP.y<.22)perleAO-=.32*(1.-smoothstep(.03,.22,perleP.y));
   reflectedLight.indirectDiffuse*=perleAO;
   reflectedLight.directDiffuse*=perleAO;
   reflectedLight.indirectSpecular*=perleAO;
   if(perleFinish>6.5){
      float clearEdge=1.-clamp(abs(dot(perleE,normal)),0.,1.);
      float clearF=pow(clearEdge,2.7);
      float tune=dot(perleEnv,vec3(.24,.53,.23));
      float rim=smoothstep(1.352,1.382,perleP.y)*step(.32,perleP.x);
      diffuseColor.a=clamp(.097+.509*clearF+.116*tune+.124*rim,.103,.73);
      reflectedLight.indirectDiffuse=.13*diffuseColor.rgb;
      reflectedLight.directDiffuse*=.13;
      reflectedLight.indirectSpecular+=perleEnv*(.49+.188*clearF);
   }
 `;
 function finish(patch){
    const [normalMap,roughnessMap]=microMaps(),map=graphics();
    function make(glass){
       const m=patch(new T.MeshStandardMaterial({
          map,normalMap,roughnessMap,roughness:1,metalness:0,vertexColors:true,
          transparent:glass,depthWrite:!glass,side:T.FrontSide
       }),glass?'珀澜 · 玻璃':'珀澜 · 器具');
       const apply=m.onBeforeCompile,cache=m.customProgramCacheKey();
       m.customProgramCacheKey=()=>cache+'-perle103-v1';
       m.onBeforeCompile=function(sh,...args){
          apply.call(m,sh,...args);
          sh.vertexShader='attribute vec3 perleData; attribute vec2 perlePrint;\n'+varying+sh.vertexShader
             .replace('#include <uv_vertex>',vs);
          sh.fragmentShader=varying+room+sh.fragmentShader
             .replace('#include <roughnessmap_fragment>',surfaces)
             .replace('#include <metalnessmap_fragment>','float metalnessFactor=perleSurface.y;')
             .replace('#include <normal_fragment_maps>',
                'vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;mapN.xy*=perleRipple;normal=normalize(tbn*mapN);')
             .replace('#include <aomap_fragment>',localLight)
       };
       return m
    }
    return [make(false),make(true)]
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
 function read([n,k,payload]){
    const str=atob(payload),bytes=new Uint8Array(str.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=str.charCodeAt(i);
    const v=new DataView(bytes.buffer),g=new T.BufferGeometry();
    const pos=new Float32Array(n*3),norm=new Int16Array(n*3),tan=new Int16Array(n*4),info=new Uint8Array(n*3);
    const uv=new Float32Array(n*2),print=new Uint16Array(n*2),col=new Uint16Array(n*3);
    const linear=palette.map(([r,b,a])=>new T.Color(r*65536+b*256+a).multiplyScalar(65535).toArray());
    for(let i=0;i<n;i++){
       const j=i*15,e=bytes[j+14],t=e&127,kind=palette[t],c=linear[t];
       for(let l=0;l<3;l++){
          pos[3*i+l]=v.getInt16(j+2*l,true)/6000;
          col[3*i+l]=Math.round(c[l]);info[3*i+l]=kind[3+l]
       }
       spherical(v.getInt8(j+6),v.getInt8(j+7),norm,3*i);
       spherical(v.getInt8(j+8),v.getInt8(j+9),tan,4*i);tan[4*i+3]=e>=128?-32767:32767;
       const u=uv[2*i]=v.getInt16(j+10,true)/2048,w=uv[2*i+1]=v.getInt16(j+12,true)/2048;
       const stamp=kind[6],[x,y,width,height]=stamps[stamp];
       print[2*i]=Math.round((x+(stamp?u:0)*width)*65535/1024);
       print[2*i+1]=Math.round((1-(y+(stamp?1-w:0)*height)/1024)*65535)
    }
    const index=new Uint16Array(k);
    for(let j=0;j<k;j++)index[j]=v.getUint16(15*n+j*2,true);
    for(let [key,b,size,normalize] of [
      ['position',pos,3,false],['normal',norm,3,true],['tangent',tan,4,true],
      ['uv',uv,2,false],['color',col,3,true],['perleData',info,3,false],['perlePrint',print,2,true]
    ])g.setAttribute(key,new T.BufferAttribute(b,size,normalize));
    g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere();return g
 }
 // An open liquid surface with a raised meniscus. Update existing vertices
 // only during the short demonstration. Servers have an identical inner wall.
 function liquid(anchor){
    const n=28,rows=8,verts=new Float32Array((rows*n+1)*3),colors=new Float32Array(verts.length);
    const indices=[],g=new T.BufferGeometry(),a=new T.BufferAttribute(verts,3);
    const ct=new T.Color(0x453023),rim=new T.Color(0xa16536);
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
       const k=j*n+i,l=j*n+(i+1)%n;
       if(j>0)indices.push(k-n,l-n,k,k,l-n,l);
       (j===rows-2?rim:ct).toArray(colors,k*3);
       if(j===rows-1)indices.push(k,l,rows*n)
    }
    ct.toArray(colors,rows*n*3);
    g.setIndex(indices);g.setAttribute('position',a);g.setAttribute('color',new T.BufferAttribute(colors,3));
    const mesh=new T.Mesh(g,StillFinish10.get('brew'));mesh.name='珀澜 · 手冲液面';
    mesh.frustumCulled=false;anchor.add(mesh);anchor.position.y+=.009;
    const profile=[[0,.11],[.004,.127],[.016,.135],[.038,.139],[.057,.138],[.093,.129],[.146,.114],[.18,.102]];
    function radius(y){
       for(let j=1;j<profile.length;j++)if(y<=profile[j][0]){
          const [h,r]=profile[j-1],[b,f]=profile[j];return r+(f-r)*(y-h)/(b-h)
       }
       return .102
    }
    let previous=-1;
    return amount=>{
       if(amount===previous)return;
       previous=amount;anchor.visible=amount>.002;
       if(!anchor.visible)return;
       const h=.155*amount;
       for(let j=0;j<rows;j++){
          const t=Math.min(h*Math.min(j/(rows-2),1),h);
          const r=radius(t)-(j===rows-1 ? .007 : 0);
          for(let i=0;i<n;i++){
             const ang=2*Math.PI*i/n;
             a.setXYZ(j*n+i,r*Math.cos(ang),t+(j===rows-2?.0015:0),-r*Math.sin(ang))
          }
       }
       a.setXYZ(n*rows,0,h,0);a.needsUpdate=true;g.computeVertexNormals()
    }
 }
 function fit(g,patch,proxy){
    const tiers=/*tiers*/[];
    const m=finish(patch),group=new T.Group();group.name='珀澜 · 中庭咖啡工坊';
    const batch=i=>{
       const part=new T.Mesh(read(tiers[i]),m[i===2?1:0]);
       part.name=['珀澜 · 研磨与萃取','珀澜 · 近景五金与器物','珀澜 · 玻璃与豆仓'][i];
       part.receiveShadow=true;part.userData.keepFloats=true;group.add(part);return part
    };
    batch(0);batch(2);g.add(group);
    let close=null;
    proxy.visible=false;
    return (p,q,visible)=>{
       proxy.visible=!visible;
       if(!visible)return;
       const metres=Math.hypot(p.x-42.179,p.z+307.769,p.y-8.834);
       if(metres<(q===0?4.3:8.1)+(close?.visible ? .94 : 0)){
          if(!close)close=batch(1);
          close.visible=true
       }else if(close)close.visible=false
    }
 }
 return {fit,liquid}
})();
