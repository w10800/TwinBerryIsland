// Materials and furnishings shared by the cove library, the promenade and
// the summit transfer. Distances are in metres. All UVs use the object frame.
const Finish10=(()=>{
 const {group,model,phong,plain,draw,hash,noise}=R8;
 const pearl=0xede9dd,ash=0xc4b8a8,iron=0x243d42,teal=0x216968,sea=0x385c71;
 const brass=0xb98e56,ink=0x24302f,chalk=0xfff4d5,sand=0xe7d6b8,claret=0x994931;
 // The centre of the reflected prospect is near the waterline. Record the
 // true relief in cylindrical bins, including the west ridge and old station.
 const bands=new Uint8Array(512*4);
 const skyline=new T.DataTexture(bands,512,1,T.RGBAFormat);
 skyline.wrapS=T.RepeatWrapping;skyline.minFilter=skyline.magFilter=T.LinearFilter;
 const centre=[-318,-81];
 for(let i=0;i<512;i++){
   const a=(i+.5)/512*TAU-PI;
   let top=0,near=2000;
   for(let d=14;d<1478;d+=max(3.5,d*.045)){
     const x=centre[0]+d*cos(a),z=centre[1]+d*sin(a);
     const level=max(Ridge.height(x,z),Massif.height(x,z),groundY(x,z));
     if((level-14)/d>top){top=(level-14)/d;near=d}
   }
   const p=i*4;
   bands[p]=Math.round(255*clamp(Math.atan(top)/1.571,0,1));
   bands[p+1]=Math.round(255*clamp(near/2000,0,1));
   bands[p+2]=Math.round(hash(i,321)*255);bands[p+3]=255
 }
 skyline.needsUpdate=true;

 const footprint10=new Uint8Array(512*256*4);
 const pools10=new T.DataTexture(footprint10,512,256,T.RGBAFormat);
 pools10.minFilter=pools10.magFilter=T.LinearFilter;pools10.needsUpdate=true;
 // Bounce pools sit underneath the actual luminaires and tree wells. These
 // are a small regular grid and do not add draw calls or fragment lights.
 function light(x,z,r=.5,energy=1,channel=0,minor=r){
    const u=(x+452)*2,v=(z+159)*2;
    for(let i=max(0,Math.floor(u-r*2));i<min(512,u+r*2);i++)
    for(let j=max(0,Math.floor(v-minor*2));j<min(256,v+minor*2);j++){
       let d=((u-i-.5)/r)**2+((v-j-.5)/minor)**2;
       if(d>=4)continue;
       const k=(j*512+i)*4+channel;
       const f=pow(1-d*.25,2.33)*energy*255;
       footprint10[k]=min(255,Math.round(footprint10[k]+f))
    }
    pools10.needsUpdate=true
 }
 const lamp=phong('无眩光 · 灯芯',0xffffff,17,0x77686b,{vertexColors:true,emissive:0xffdda0});
 lamp.userData.islandLight=true;
 detailCallbacks.push(()=>{lamp.emissiveIntensity=.26+nightMix.value*.953+midnight9.value*.437});
 function surface(name,type,shine,spec){
   const m=phong(name,0xffffff,shine,spec,{vertexColors:true});
   m.customProgramCacheKey=()=>'atelier10-'+type;
   m.onBeforeCompile=sh=>{
     Object.assign(sh.uniforms,{lightfield10:{value:pools10},islandCloud10:{value:lut},islandClock10:waveTime,skyscraper10:{value:skyline},
       rock10:{value:islandTextures.stone},oak10:{value:islandTextures.wood},twill10:{value:islandTextures.fabric},
       sunset10:nightMix,nights10:midnight9,rays10:solar9,limestone10:{value:islandTextures.rock}});
     sh.vertexShader='varying vec3 objectP10,objectN10,venue10;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      objectP10=position;objectN10=normal;venue10=(modelMatrix*vec4(position,1.)).xyz;`);
     const coat=type===2||type===3,brick=type===4,cloth=type===5;
     const sample=type===1?`
      vec2 raw10=coord10*vec2(.277,.36)+.032*cloud10.rg;
      vec3 grain10=texture2D(oak10,raw10).rgb;
      float pore10=dot(grain10,vec3(.33,.5,.17));
      float reed10=.99-.092*pow(abs(sin(coord10.x*296.+grain10.r*17.)),13.)*focus10;
      diffuseColor.rgb*=mix(.58,1.346,smoothstep(.024,.418,pore10))*vec3(1.+(grain10.r-.1)*.54,1.,1.+(grain10.b-.1)*.62)*reed10;
      bump10=.039*cloud10.g+.071*pore10;`:coat?`
      float grain10=sin(coord10.y*623.+cloud10.b*7.11+cloud10.g*2.19);
      diffuseColor.rgb*=1.+.08*focus10*grain10+.036*(cloud10.b-.5);
      bump10=.002*grain10;`:cloth?`
      vec3 warp10=texture2D(twill10,coord10*.637).rgb;
      float nap10=dot(warp10,vec3(.227,.712,.061));
      float weave10=cos(631.*coord10.y+.872*sin(coord10.x*257.))*sin(311.*coord10.x);
      diffuseColor.rgb*=clamp(.782+.68*nap10+.049*weave10*focus10+.147*(cloud10.b-.5),.56,1.378);
      bump10=nap10*.085+.027*weave10;`:`
      vec2 tile10=coord10*vec2(${brick?'.727,1.321':'.426,.738'});
      tile10.x+=floor(tile10.y)*.5;
      vec2 edge10=min(fract(tile10),1.-fract(tile10));
      vec2 hashTile10=fract(floor(tile10)*vec2(.3772246,.6731279));
      float key10=fract((hashTile10.x+.315)*hashTile10.y*17.87);
      float joint10=1.-smoothstep(.0008,.003+.73*length(fwidth(tile10)),min(edge10.x*1.667,edge10.y));
      joint10*=1.-smoothstep(.02,.15,length(fwidth(tile10)));
      vec3 stat10=texture2D(rock10,coord10*.297+key10*.126).rgb;
      vec3 chips10=texture2D(limestone10,coord10*1.329+key10*.81).rgb;
      vec3 sediment10=texture2D(islandCloud10,coord10*.018+cloud10.xy*.007).rgb;
      float dye10=sediment10.r*.578+sediment10.g*.258+.155*cloud10.r;
      float vein10=1.-smoothstep(.006,.056,abs(dye10-.528));
      float veins10=1.-smoothstep(.001,.01,abs(dye10-.537));
      diffuseColor.rgb*=clamp(.827+.61*dot(stat10,vec3(.312,.554,.134))+.154*(chips10.b-.33)+key10*.066-.049,.6,1.34);
      diffuseColor.rgb*=vec3(1.016,.995,.965)-joint10*.211-vec3(.092,.083,.06)*vein10+.061*veins10;
      bump10=.044*chips10.r+.026*cloud10.b+.036*joint10;`;
     sh.fragmentShader=`varying vec3 objectP10,objectN10,venue10;
     uniform sampler2D lightfield10,islandCloud10,skyscraper10,rock10,limestone10,oak10,twill10;
     uniform float islandClock10,sunset10,nights10;
     uniform vec3 rays10;
     `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 abs10=abs(objectN10);
      vec2 coord10=abs10.y>max(abs10.x,abs10.z)?objectP10.xz:vec2(abs10.x>abs10.z?objectP10.z:objectP10.x,objectP10.y);
      float focus10=1.-smoothstep(.0006,.0063,length(fwidth(coord10)));
      vec3 cloud10=texture2D(islandCloud10,coord10*.124).rgb;
      float bump10=.0;
      ${sample}
      `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
         vec2 jitter10=vec2(dFdx(bump10),dFdy(bump10));
         normal=normalize(normal+vec3(jitter10,0.)*.834);
       `).replace('#include <opaque_fragment>',`
         vec3 eye10=normalize(vViewPosition);
         vec3 court10=texture2D(lightfield10,(venue10.xz+vec2(452.,159.))/vec2(256.,128.)).rgb;
         float shade10=court10.g*(1.-smoothstep(1.91,3.06,venue10.y));
         float incidence10=max(0.,dot(normal,eye10));
         float edgeMat10=pow(clamp(1.-incidence10,0.,1.),3.);
         ${coat?`
         vec3 ray10=inverseTransformDirection(reflect(-eye10,normal),viewMatrix);
         float alt10=asin(clamp(ray10.y,-1.,1.));
         float bearing10=atan(ray10.z,ray10.x)*.15915494309+.5;
         vec3 cut10=texture2D(skyscraper10,vec2(bearing10,.5)).rgb;
         float head10=cut10.r*1.57;
         float shimmer10=texture2D(islandCloud10,ray10.xz*.87+ray10.y*.46).r;
         vec3 cloudTone10=mix(vec3(.735,.818,.876),vec3(.132,.372,.671),smoothstep(.0,.743,alt10));
         cloudTone10=mix(cloudTone10,vec3(.921,.885,.789),smoothstep(.537,.685,shimmer10)*.504);
         vec3 coast10=mix(vec3(.039,.085,.071),vec3(.165,.302,.326),cut10.g*.952);
         vec3 ground10=mix(vec3(.104,.121,.097),vec3(.064,.232,.237),smoothstep(-.416,.0,ray10.y));
         vec3 reflection10=mix(ground10,coast10,smoothstep(-.013,.018,ray10.y));
         reflection10=mix(reflection10,cloudTone10,smoothstep(-.025,.035,alt10-head10));
         float south10=pow(max(.0,dot(rays10,ray10)),4.);
         reflection10=mix(reflection10,reflection10*vec3(.87,.56,.72)+south10*vec3(.79,.35,.144),sunset10);
         reflection10=mix(reflection10,vec3(.012,.022,.058)+reflection10*.035,nights10);
         float glint10=pow(max(.0,dot(rays10,ray10)),137.)*(1.-nights10);
         reflection10+=vec3(.973,.797,.644)*2.016*glint10;
         ${type===3?`
         float inside10=dot(inverseTransformDirection(normal,viewMatrix),vec3(.056,.03,.07));
         outgoingLight=mix(diffuseColor.rgb*.162,reflection10,.717+.237*edgeMat10);
         outgoingLight+=vec3(.125,.077,.025)*sunset10*max(.0,inside10+.279);
         diffuseColor.a=clamp(.172+edgeMat10*.716+.061*shimmer10+.068*smoothstep(27.,111.,length(vViewPosition)),.154,.92);
         `:`
         outgoingLight=mix(outgoingLight,reflection10*diffuseColor.rgb*1.365,.384+.384*edgeMat10);
         outgoingLight+=diffuseColor.rgb*.053*(.59+.41*sunset10);
         `}
         `:`
         float inside10=1.-smoothstep(35.,130.,length(vViewPosition));
         outgoingLight+=diffuseColor.rgb*(.047+.031*edgeMat10)*inside10;
         outgoingLight+=vec3(.112,.051,.019)*diffuseColor.rgb*inside10*sunset10;
         float lowLevel10=1.-smoothstep(4.13,10.1,venue10.y);
         float bulb10=court10.r*lowLevel10;
         float reflected10=court10.b*smoothstep(1.91,3.93,venue10.y)*(1.-smoothstep(6.,9.,venue10.y));
         float under10=(1.-smoothstep(1.54,3.63,venue10.y))*abs(objectN10.y);
         vec3 amber10=mix(vec3(.98,.42,.162),vec3(.664,.484,.292),court10.b);
         vec3 wallLight10=amber10*(.135*bulb10+.33*reflected10)*(.31+.69*sunset10);
         outgoingLight+=diffuseColor.rgb*(amber10*(.487*bulb10+reflected10*.318)*sunset10+wallLight10);
         outgoingLight*=1.-shade10*.395;
         ${brick?'outgoingLight+=vec3(.034,.035,.036)*edgeMat10*(1.-nights10);':''}
         ${cloth?'outgoingLight+=diffuseColor.rgb*edgeMat10*.134;':''}
         `}
         #include <opaque_fragment>`)
   };
   if(type===3){m.transparent=true;m.depthWrite=false;m.forceSinglePass=true;m.userData.islandLight=true}
   return m
 }
 const chalkstone=surface('暖白洞石',0,24,0x34383a);
 const walnut=surface('直纹胡桃',1,34,0x3d3630);
 const bronze=surface('缎面古铜',2,118,0x928575);
 const lowE=surface('弧面夹层玻璃',3,94,0x8da1b2);
 const tile=surface('磨面石灰石',4,63,0x4f4c47);
 const linen=surface('亚麻与羊毛',5,14,0x251e18);
 const stamped=new Map();
 function typeface(text,english,warm=false){
   const key=text+english+warm;
   if(stamped.has(key))return stamped.get(key);
   const t=R8.canvasTexture(768,160,(g,w,h)=>{
     g.textAlign='center';g.textBaseline='middle';
     g.fillStyle=warm?'#ffedc9':'#213a3b';
     g.font='600 75px "Songti SC","Noto Serif SC",serif';g.fillText(text,w*.5,56,739);
     g.font='500 25px "Avenir Next",Arial,sans-serif';g.fillText(english,w*.5,130,725);
   },text);
   stamped.set(key,t);return t
 }
 function letters(parent,x,y,z,name,en,w,a=0,warm=true){
   const o=R8.printOn(parent,typeface(name,en,warm),x,y,z,w,w*.208333,a);
   o.material.polygonOffset=true;o.material.polygonOffsetFactor=-2;o.material.polygonOffsetUnits=-1;
   o.renderOrder=4;return o
 }
 function shape(x,z,w,d,r,n=6){
   const a=[],u=w*.5-r,v=d*.5-r;
   for(let i=0;i<4;i++){
     const p=x+(i===0||i===3?u:-u),q=z+(i<2?v:-v);
     for(let k=0;k<=n;k++){
       const angle=(i+k/n)*PI*.5;a.push([p+r*cos(angle),q+r*sin(angle)])
     }
   }
   return a
 }
 function rim(m,points,b,y,h,c,material=chalkstone){
   for(let i=0;i<points.length;i++){
     const [x,z]=points[i],[u,v]=points[(i+1)%points.length];
     m.face([u,y,v],[x,y,z],[x,y+h,z],[u,y+h,v],c,material);
     if(b){
       m.face([x,y+h,z],[u,y+h,v],[b[0],y+h,b[1]],[b[0],y+h,b[1]],c,material);
       m.face([u,y,v],[x,y,z],[b[0],y,b[1]],[b[0],y,b[1]],c,material)
     }
   }
 }
 // Mesh winding keeps exposed stone bevels, including the lip under an eave.
 function round(m,x,y,z,w,d,h,r,c=pearl,mat=chalkstone,n=5){
   const edge=shape(x,z,w,d,min(r,w*.497,d*.497),n);
   rim(m,edge,null,y,h,c,mat);
   for(let i=0;i<edge.length;i++){
    let [u,v]=edge[i],[p,q]=edge[(i+1)%edge.length];
    m.face([p,y+h,q],[u,y+h,v],[x,y+h,z],[x,y+h,z],c,mat);
    m.face([u,y,v],[p,y,q],[x,y,z],[x,y,z],c,mat)
   }
 }
 // Each apparent curved surface has its own series of short oriented
 // colliders. The open interval of a door is omitted from this series.
 function segment(m,a,b,y,h,t,c,mat=plain,solid=false){
   let l=hypot(a[0]-b[0],a[1]-b[1]),angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
   const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
   m.panel(x,y+h*.5,z,l+.013,h,t,c,mat,0,[0,angle,0]);
   if(solid)bodyAt(x,z,l+.024,t,y,y+h,typeof solid==='string'?solid:'wall',angle/rad)
 }
 const geometry=new Map();
 function spin(m,x,y,z,profile,c,mat=chalkstone,n=24){
   const key=n+'|'+profile.flat().join('/');
   if(!geometry.has(key)){
     const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n);
     geometry.set(key,g)
   }
   m.primitive(geometry.get(key),x,y,z,1,1,1,c,mat)
 }
 function plinth(m,x,y,z,w,h,d,r=.025,tone=pearl,surface=tile){
   m.panel(x,y+h*.5,z,w,h,d,tone,surface,r);
   bodyAt(x,z,w,d,y,y+h,'counter')
 }
 const tag=(name,x,y,z,r,parent,cast=true,minDist=0)=>{
   const g=R8.visibility(group(name,parent),x,y,z,r,minDist);
   return model(g,cast)
 };
 return {pearl,ash,iron,teal,sea,brass,ink,chalk,sand,claret,walnut,bronze,lowE,tile,
   linen,lamp,plain,stone:chalkstone,shape,rim,round,segment,spin,plinth,letters,tag,light}
})();
