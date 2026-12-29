// Close counter finishes. Coordinates for surface grain are in object metres,
// before the stock instance matrix. For reflections use world-space rays.
// Nothing is captured each frame, and the sky and noise already live on GPU.
const StillFinish10=(()=>{
 'use strict';
 const cache=new Map();
 // The Tide Court side windows are 5.702 m towards the aisle from the till.
 // Use the 3.327 m lintel, paired showcase lights and timber reveals to
 // project a compact room reflection. The side and rear walls have their
 // own softer light. A shop on the opposite bank reverses the entire room.
 const room=`
 uniform sampler2D stillSky103;
 uniform float stillLevel103;
 vec3 shopReturn103(vec3 ray, float blur, vec3 eye103){
   float wing103=sign(eye103.x-75.);
   float zRoom103=eye103.z< -316.?-324.:-308.;
   vec3 p103=vec3((eye103.z-zRoom103)*wing103,mod(eye103.y-1.9,5.5),29.-abs(eye103.x-75.));
   float inside103=step(max(abs(p103.z)/6.3,abs(p103.x)/7.7),1.)*step(1.7,eye103.y)*step(eye103.y,34.9);
   vec3 r103=vec3(ray.z*wing103,ray.y,-ray.x*wing103);
   vec2 uv103=vec2(.17615+atan(ray.z,ray.x+.000001)*.15915494,.517+asin(clamp(ray.y,0.,.9999))*.29603);
   vec3 sky103=mix(.48*texture2D(stillSky103,uv103).rgb+vec3(.16,.27,.36),vec3(.018,.032,.078),stillNight103);
   vec3 table103=mix(vec3(.091,.138,.151),vec3(.075,.054,.038),stillNight103);
   vec3 outside103=mix(table103,sky103,smoothstep(-.19,.33,ray.y));
   vec3 lamps103=mix(vec3(1.13,1.01,.844),vec3(1.32,.891,.478),stillNight103);
   vec2 face103=p103.xy+(5.702-p103.z)*r103.xy/max(.09,r103.z);
   float u103=abs(face103.x);
   float y103=face103.y;
   float rcp103=1./max(.09,r103.z);
   float f103=blur*rcp103+.015;
   float pane103=1.-smoothstep(.94-f103,1.13+f103,abs(fract((u103-2.61)/2.089)*2.-1.));
   float opening103=(1.-smoothstep(1.65-f103,1.78+f103,u103))*(1.-smoothstep(3.29-f103,3.36+f103,y103));
   float glass103=(1.-smoothstep(1.95-f103,2.11+f103,abs(u103-4.713)))*pane103*(1.-smoothstep(3.-f103,3.14+f103,y103));
   vec3 walls103=vec3(.042,.059,.082)+.066*lamps103*(.5+r103.y*.5);
   vec3 return103=mix(walls103,sky103*(1.21+.172*r103.y),clamp(opening103+.68*glass103,0.,1.));
   float strip103=abs(y103-3.084)+max(0.,abs(u103-4.713)-2.05);
   float top103=abs(y103-3.327)+max(0.,u103-1.731);
   float light103=(1.-smoothstep(.047+f103*.15,.109+f103,min(strip103,top103)))/ (1.+f103*3.);
   return103+=lamps103*light103*2.6;
   return103=mix(walls103,return103,smoothstep(.14,.52,r103.z)*smoothstep(-.2,.33,y103));
   // Return shelving behind the till, seen especially in a horizontal liquid.
   vec2 back103=p103.xy+(4.824+p103.z)*r103.xy/max(.15,-r103.z);
   float shelf103=abs(fract((back103.y-.55)/.619)-.5)*.619;
   float frame103=abs(abs(back103.x)-1.804);
   float soft103=.022+blur*.52;
   float backLight103=(1.-smoothstep(.011,.036+soft103,shelf103))*(1.-smoothstep(3.38,3.62,back103.y))
                    +.97*(1.-smoothstep(.057,.117+soft103,frame103));
   return103+=lamps103*backLight103*(1.-smoothstep(2.82,3.1,abs(back103.x)))
       *smoothstep(.42,.82,-r103.z)*smoothstep(.13,.33,back103.y);
   float ceiling103=abs(ray.y-.726)+max(0.,abs(r103.x)-.68);
   return103+=lamps103*(1.-smoothstep(.011,.044+blur*.18,ceiling103))*.931;
   return103=mix(table103,return103,smoothstep(-.36,-.018,ray.y));
   return mix(outside103,return103,inside103);
 }
 `;
 const base=`
 varying vec3 stillP103;
 uniform float stillNight103,stillKind103;
 uniform sampler2D stillNoise103;
 `;
 const grain=`
 // Preserve density under non-uniform screen projection. Filter very fine
 // thread and knurl bands instead of letting them shimmer at shelf distance.
 vec3 px103=dFdx(stillP103),py103=dFdy(stillP103);
 float footprint103=max(length(px103),length(py103));
 float close103=1.-smoothstep(.0012,.0058,footprint103);
 vec2 weave103=vec2(stillP103.x+stillP103.z*.718,stillP103.y-stillP103.z*.813);
 vec3 nap103=texture2D(stillNoise103,weave103*2.92).bgr;
 `;
 const emboss=`
 vec3 dx103=dFdx(-vViewPosition),dy103=dFdy(-vViewPosition);
 vec3 side103=cross(dy103,normal),up103=cross(normal,dx103);
 float det103=dot(dx103,side103);
 vec3 slope103=side103*dFdx(relief103)+up103*dFdy(relief103);
 normal=normalize(normal-sign(det103)*slope103/max(1.e-10,abs(det103)));
 `;
 const micro=grain+`
 float rubber103=step(.5,stillKind103);
 float line103=sin(weave103.x*2700.)*sin(weave103.y*2380.);
 float tufts103=nap103.x-.5+.15*line103;
 float cord103=sin(stillP103.y*389.);
 float thumb103=rubber103*(1.-smoothstep(.021,.048,abs(stillP103.x+.201)))
   *smoothstep(.063,.081,stillP103.y)*(1.-smoothstep(.153,.173,stillP103.y))*step(.01,stillP103.z);
 float relief103=close103*tufts103*mix(.00124,.00071,rubber103)+thumb103*cord103*.00106;
 diffuseColor.rgb*=1.+thumb103*cord103*.113;
 if(stillKind103<.5){
    float upper103=step(.112,stillP103.y);
    float band103=abs(abs(stillP103.x+.008-.016*upper103)-mix(.176,.158,upper103));
    float contact103=1.-smoothstep(.203,.246,stillP103.y);
    float thread103=clamp(fwidth(band103),.00041,.0047);
    float stripes103=1.-smoothstep(.0038-thread103,.0046+thread103,min(band103,abs(band103-.015)));
    vec3 jacquard103=mix(vec3(.79,.636,.354),vec3(.087,.381,.417),upper103);
    diffuseColor.rgb=mix(diffuseColor.rgb,jacquard103,stripes103*contact103*.87);
    float seam103=abs(mod(stillP103.y,.112)-.055);
    float valley103=smoothstep(.127,.147,abs(stillP103.z))*(1.-smoothstep(.002,.018,seam103));
    float crush103=(1.-smoothstep(.026,.102,abs(stillP103.x-.024)))*(1.-smoothstep(.205,.263,stillP103.y))*smoothstep(.184,.205,stillP103.y);
    float stack103=smoothstep(.83,1.03,diffuseColor.r/max(.001,diffuseColor.g));
    diffuseColor.rgb*=1.-.42*valley103*contact103-.24*crush103*stack103;
 }
 diffuseColor.rgb*=1.+(.131+.287*close103)*tufts103;
 `+emboss;
 const cloth=`
 float fres103=clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
 float soft103=1.-step(.5,stillKind103);
 outgoingLight+=diffuseColor.rgb*(.116+.072*stillNight103)+vec3(.24,.31,.37)*(.027+.014*stillNight103);
 outgoingLight+=pow(fres103,2.63)*mix(vec3(.027,.031,.034),sqrt(max(vec3(0.),diffuseColor.rgb))*.238,soft103);
 `;
 const cut=grain+`
 vec2 polar103=stillP103.xy-vec2(.033,.157);
 float angle103=atan(polar103.y,polar103.x+.000001);
 float l103=length(polar103);
 float zoom103=smoothstep(.037,.041,stillP103.z)*(1.-smoothstep(.078,.084,stillP103.z));
 float focus103=smoothstep(.157,.16,stillP103.z)*(1.-smoothstep(.186,.192,stillP103.z));
 float grip103=step(.113,l103)*(zoom103+focus103);
 float grooves103=.5+.5*cos(angle103*(64.+step(.15,stillP103.z)*28.));
 float trace103=sin((l103+stillP103.z*.76)*2800.)*.18+nap103.x-.5;
 float relief103=close103*trace103*.00036+grip103*(1.-smoothstep(.003,.009,footprint103))*grooves103*.0016;
 diffuseColor.rgb*=1.+.14*trace103-.32*grip103*grooves103;
 `+emboss;
 const reflection=`
 vec3 sight103=normalize(vViewPosition);
 vec3 origin103=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 float v103=clamp(dot(normal,sight103),.0,1.);
 float edge103=1.-v103;
 vec3 ray103=inverseTransformDirection(reflect(-sight103,normal),viewMatrix);
 `;
 const alloy=reflection+`
 float metal103=clamp(dot(diffuseColor.rgb,vec3(.6,.99,.45))+.11,0.,1.);
 float ring103=step(.105,l103)*(1.-smoothstep(.0002,.0018,abs(stillP103.z-.11)));
 diffuseColor.rgb+=ring103*vec3(.077,.08,.083);
 vec3 lit103=shopReturn103(ray103,.17+grip103*.171,origin103);
 vec3 alloy103=mix(vec3(.112,.151,.188),diffuseColor.rgb,metal103);
 outgoingLight=outgoingLight*.78+diffuseColor.rgb*(.14+.035*stillNight103)
    +lit103*alloy103*(.54+.38*edge103)+vec3(.044,.051,.059)*edge103*edge103;
 `;
 const glass=reflection+`
 float vessel103=step(.5,stillKind103);
 vec3 outer103=shopReturn103(ray103,.025,origin103);
 float fres103=.036+.964*pow(edge103,5.);
 // The return from the inner surface is weaker and changes parallax with
 // the angle of incidence. Keep the opaque diaphragm visible through it.
 vec3 axis103=inverseTransformDirection(normal,viewMatrix);
 vec3 inner103=.36*outer103;
 if(stillLevel103>.24&&vessel103<.5){
    inner103=shopReturn103(normalize(ray103+.162*axis103),.087,origin103);
 }
 vec3 film103=mix(vec3(.191,.603,.528),vec3(.224,.197,.662),smoothstep(.047,.46,edge103));
 vec3 glassTint103=mix(film103,vec3(.69,.862,.918),vessel103);
 float energy103=dot(outer103,vec3(.213,.715,.072));
 float rim103=vessel103*smoothstep(.301,.322,stillP103.y);
 float opacity103=clamp(.093+fres103*.68+energy103*.186+rim103*.126,.106,.76);
 outgoingLight=outgoingLight*.117+glassTint103*(.088+.19*rim103)
    +(outer103*(.68+fres103)*glassTint103+.142*inner103*glassTint103.bgr)*(1.-.32*vessel103);
 diffuseColor.a=opacity103;
 `;
 const dish=reflection+`
 vec3 env103=shopReturn103(ray103,mix(.113,.053,stillKind103),origin103);
 float f103=pow(edge103,4.);
 float fres103=mix(.038,.022,stillKind103);
 vec3 bounce103=diffuseColor.rgb*(.19+stillNight103*.132);
 // Thin porcelain transmits a warm, attenuated strip around the lip.
 float lip103=(1.-stillKind103)*smoothstep(.142,.173,stillP103.y);
 outgoingLight+=bounce103+vec3(.114,.076,.041)*lip103*(.43+edge103);
 outgoingLight+=env103*(fres103+f103*.35+stillKind103*.063);
 if(stillKind103>.5){
    float d103=length(stillP103.xz);
    float arc103=sin(stillP103.x*93.+stillP103.z*41.)+.44*sin(stillP103.z*301.);
    float oil103=smoothstep(.081,.093,d103+.0016*arc103);
    outgoingLight+=oil103*vec3(.071,.033,.007)*(1.+.35*arc103);
 }
 `;
 const modes={
    rubber:['相机 · 微粒橡胶',14,0x1d2123,'grain',1],
    terry:['浴巾 · 毛圈与压边',11,0x171717,'grain',0],
    metal:['相机 · 车削镜筒与切边',76,0x606971,'alloy',0],
    optic:['相机 · 增透前组',119,0x4d555c,'glass',0],
    tumbler:['气泡饮 · 薄壁玻璃',101,0x56595b,'glass',1],
    china:['手冲 · 青瓷釉',64,0x515053,'dish',0],
    brew:['手冲 · 咖啡液面',108,0x453d32,'dish',1]
 };
 function get(id){
    if(cache.has(id))return cache.get(id);
    const [name,shine,spec,type,kind]=modes[id],clear=type==='glass';
    const mat=R8.phong(name,0xffffff,shine,spec,{vertexColors:true,transparent:clear,depthWrite:!clear,
       side:clear?T.FrontSide:T.DoubleSide});
    mat.extensions={...mat.extensions,derivatives:true};
    mat.customProgramCacheKey=()=>'counter103/'+type;
    mat.onBeforeCompile=sh=>{
       sh.uniforms.stillNight103=nightMix;
       sh.uniforms.stillKind103={value:kind};
       if(type==='grain'||type==='alloy')sh.uniforms.stillNoise103={value:lut};
       if(type!=='grain'){
          sh.uniforms.stillSky103={value:islandTextures.skyDay};
          sh.uniforms.stillLevel103=fx.quality
       }
       sh.vertexShader='varying vec3 stillP103;\n'+sh.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\nstillP103=position;');
       const detail=type==='grain'?micro:type==='alloy'?cut:'';
       const colour=type==='grain'?cloth:type==='alloy'?alloy:clear?glass:dish;
       sh.fragmentShader=base+(type==='grain'?'':room)+sh.fragmentShader
         .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+detail)
         .replace('#include <opaque_fragment>',colour+'\n#include <opaque_fragment>')
    };
    cache.set(id,mat);return mat
 }
 return {get,room}
})();
// Offline print workshop. Shared 1024 x 512 sheet, no per-shop canvases.
// Geometry and lighting are in the same local space as the counter samples.
const CounterArt10=(()=>{
 'use strict';
 const {sin,cos,PI,max,min,abs}=Math,turn=PI*2;
 const motifs={
   water:['山泉水','SPRING WATER','#f8f6e5','#13495c','#60babe'],
   milk:['鲜奶','ISLAND DAIRY','#f8f2db','#2b5382','#8abbbd'],
   jam:['双莓果酱','BERRY PRESERVE','#f9e2c0','#751934','#cc4653'],
   tea:['云岭花茶','MOUNTAIN TEA','#163f38','#ffe3a0','#e6ab62'],
   oil:['椰子油','COCONUT OIL','#fcf1cf','#235044','#749554'],
   salt:['海盐','SEA SALT','#dcf5ef','#24576b','#689caa'],
   coffee:['手冲咖啡','HAND DRIP','#efe1c8','#522e22','#ae7141'],
   juice:['双莓岛','BERRY SODA','#f9efdb','#7e2547','#d94949'],
   sunscreen:['日晒护理','SUN CARE','#fff6d8','#764432','#f29829'],
   after:['水润乳','HYDRATE','#e8f6e6','#164e5a','#4ab4ad'],
   soap:['海盐皂','SEA SALT SOAP','#f8ecd4','#2a5a55','#3e9486'],
   glass:['回收玻璃','RETURN GLASS','#f4edcc','#254835','#639f83'],
   wood:['认证木料','ISLAND TIMBER','#f2deb4','#2a4935','#998042'],
   breeze:['南风','SAND & SEA','#f7f1d6','#214768','#5c94ae'],
   orchid:['小满','BEGONIA','#fbeacb','#7c2733','#de7061'],
   grove:['海松','FOREST LINEN','#e3eed3','#214938','#5e8d59'],
   fish:['码头鲜鱼','QUAYSIDE CATCH','#ecf6de','#234f5e','#48a296'],
   meal:['海岛便当','ISLAND BENTO','#feedd4','#803728','#e19042'],
   bakery:['烘焙所','ISLAND BAKERY','#f6dfb4','#6c391e','#b67731'],
   sun:['遮阳帽','WOVEN BRIM','#faf1d9','#405a44','#ecae42'],
   shell:['贝壳挂坠','TIDAL SHELL','#fff5e3','#984f40','#dc826c'],
   goggles:['浮潜面镜','CORAL DIVE','#f8e8c5','#1c536b','#58b8b5'],
   kit:['旅行补给','TRAVEL KIT','#fcf3d9','#1f5b53','#6d9657'],
   towel:['泳池浴巾','POOL LINEN','#f7f0de','#235c72','#7abdbc'],
   socks:['登山袜','RIDGE KNIT','#fae9ca','#254e51','#be6c43'],
   flowers:['海风花束','ISLAND BLOOM','#fff5d2','#903e4c','#e3867e'],
   gift:['双莓岛','TWIN BERRY ISLE','#fdf4d8','#366b67','#d88d6b'],
   scale:null,straw:null,crumb:null,citrus:null,ice:null,optics:null
 };
 const keys=Object.keys(motifs);
 let material;
 function paint(g){
   let seed=103;
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const ellipse=(x,y,w,h,c,r=0)=>{
     g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,r,0,turn);g.fill()
   };
   const path=(p,c,w=0)=>{
     g.beginPath();g.moveTo(...p[0]);for(let j=1;j<p.length;j++)g.lineTo(...p[j]);
     if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.closePath();g.fill()}
   };
   g.fillStyle='#fff';g.fillRect(0,0,1024,512);
   keys.forEach((key,j)=>{
     g.save();g.translate(j%5*204+3,Math.floor(j/5)*64+2);g.scale(.795,.638);
     g.beginPath();g.rect(0,0,248,94);g.clip();
     if(key==='optics'){
       g.fillStyle='#1b2835';g.fillRect(0,0,248,94);
       g.fillStyle='#ebdbb6';g.textAlign='center';g.font='600 41px "Avenir Next",sans-serif';
       g.fillText('C A P E   /   4×    F 2.8',124,70,222)
     }else if(key==='scale'){
       for(let v=0;v<13;v++)for(let i=-1;i<26;i++){
          const x=11*i+(v%2)*5.5,y=v*8;
          ellipse(x,y,7,5,rand()<.32?'#dbece6':'#e8eef2',-.23);
          g.beginPath();g.ellipse(x,y,6,4.7,-.23,-1.23,1.18);
          g.lineWidth=.88;g.strokeStyle='#91b3bc';g.stroke();
          ellipse(x+4,y-1,1.2,.89,'#ffffff')
       }
     }else if(key==='straw'){
       // A seed sits below the flesh with a warm lip and a shaded hollow.
       g.fillStyle='#ed3042';g.fillRect(0,0,248,94);
       for(let k=0;k<1100;k++)ellipse(rand()*248,rand()*94,.63,.84,'#ff6861');
       for(let v=0;v<7;v++)for(let i=0;i<14;i++){
          const x=(i+.21+(v%2)*.49)*17.9+rand()*2,y=6+v*13.8+rand()*2;
          ellipse(x,y+1.3,3.4,4.5,'#ff7263',.23);ellipse(x,y,3.1,4.3,'#923e49',.23);
          ellipse(x+.52,y-.1,1.61,2.87,'#fff1ad',.23);
          ellipse(x,y-.89,.84,1.16,'#fffbc6',.23)
       }
     }else if(key==='crumb'){
       for(let k=0;k<1550;k++)ellipse(rand()*248,rand()*94,.18+rand()*1.17,.29+rand()*.81,
         ['#ddba86','#fef9d8','#b4783f','#fffefd'][k%4],rand()*turn)
     }else if(key==='ice'){
       // Sky reflection on polished edges, tiny inclusions and fine fractures.
       g.fillStyle='#daeffa';g.fillRect(0,0,248,94);
       for(let k=0;k<7;k++){
          const x=35*k+6,h=12+rand()*31;
          path([[x,84],[x+12,h],[x+27,2],[x+20,h+7]],k%2?'#acd8ec':'#fff');
          path([[x+9,h+11],[x+21,h+4],[x+18,h-8]],'#fff',1.6);
       }
       for(let k=0;k<49;k++)ellipse(rand()*248,rand()*74+9,rand()*2+.5,rand()*1.4+.6,'#fff');
     }else if(key==='citrus'){
       for(let i=0;i<400;i++){
         const a=turn*rand(),v=44*Math.sqrt(rand());
         ellipse(124+2.59*v*cos(a),47+v*sin(a),2.4+rand()*5,.84,i%2?'#ffea90':'#f7bb4a',Math.atan2(sin(a),2.59*cos(a)))
       }
     }else{
       const [title,sub,bg,ink,dye]=motifs[key];
       g.fillStyle=bg;g.fillRect(0,0,248,94);
       g.fillStyle=ink;g.textAlign='center';
       g.font='600 12px "Avenir Next",sans-serif';g.fillText('T W I N   B E R R Y',156,19,131);
       g.font='700 34px "Songti SC","STSong","PingFang SC",serif';g.fillText(title,156,57,146);
       g.font='600 13px "Avenir Next",sans-serif';g.fillText(sub,156,79,143);
       g.beginPath();g.arc(48,47,31,0,turn);g.strokeStyle=dye;g.lineWidth=1.3;g.stroke();
       if(['jam','juice'].includes(key)){
          ellipse(56,53,13,13,'#495677');ellipse(38,51,12,16,dye,-.21);
          ellipse(43,33,5,11,'#527952',-.76);ellipse(53,33,4,9,'#416b4c',.98);
          for(let n=0;n<8;n++)ellipse(34+(n%3)*4,43+Math.floor(n/3)*6,.8,1.52,bg,.1)
       }else if(key==='milk'||key==='after'){
          g.beginPath();g.moveTo(48,21);g.bezierCurveTo(45,31,29,46,32,55);g.bezierCurveTo(37,74,64,70,64,52);
          g.bezierCurveTo(64,42,52,32,48,21);g.fillStyle=ink;g.fill();
          ellipse(41,54,3,6,bg,-.44);ellipse(52,35,7,2.5,dye,-.6);
       }else if(['tea','orchid','grove','oil','coffee','flowers','bakery'].includes(key)){
          path([[36,69],[49,49],[55,27]],dye,2);
          for(let k=0;k<2;k++)ellipse(44+k*9,57-k*9,10,4,dye,k?-.38:.88);
          if(key==='tea'||key==='orchid'||key==='flowers'){
            for(let k=0;k<5;k++){const a=k*turn/5;ellipse(52+8*sin(a),37+8*cos(a),5.2,9,dye,-a)}
            ellipse(52,37,5,5,ink)
          }else if(key==='coffee'){
            ellipse(45,40,10,13,ink,.73);path([[50,29],[49,38],[41,42],[40,51]],bg,2)
          }else for(let k=0;k<3;k++)ellipse(47+k*5,31+k*4,3.9,11,ink,k*.92-.58)
       }else if(key==='fish'||key==='goggles'){
          ellipse(51,46,17,9,dye);
          path([[40,46],[27,37],[29,54]],ink);ellipse(60,44,2,2,ink);
          path([[31,62],[41,59],[52,62],[63,59]],ink,2)
       }else if(key==='shell'){
          for(let i=0;i<7;i++){
             const t=.211*(i-3);ellipse(48+15*sin(t),64-15*cos(t),5,18,i%2?ink:dye,t)
          }
       }else if(key==='glass'){
          for(let i=0;i<3;i++){
            const a=i*turn/3,b=a+1.68;
            path([[48+19*cos(a),48+19*sin(a)],[48+19*cos(b),48+19*sin(b)]],ink,4);
            ellipse(48+19*cos(b),48+19*sin(b),4,4,dye)
          }
       }else if(key==='wood'||key==='kit'||key==='socks'){
         for(let i=0;i<3;i++)path([[30+i*5,61-12*i],[48,36-7*i],[66-5*i,61-12*i]],i===1?ink:dye);
         path([[48,43],[48,68]],ink,3)
       }else{
         ellipse(54,35,10,10,key==='sunscreen'?dye:'#e49f48');
         if(key==='water'||key==='milk')path([[22,57],[39,29],[51,44],[59,36],[74,57]],ink);
         for(let k=0;k<3;k++)path(Array.from({length:32},(_,i)=>[26+i*1.44,53+6*k+2.2*sin(i*.21+k*.51)]),k===1?ink:dye,2.4)
       }
     }
     g.restore()
   })
 }
 function stock(){
    if(!material){
      const map=R8.canvasTexture(1024,512,paint,'双莓岛 · 在地物产小版画');
      material=R8.phong('双莓岛 · 贴花与釉面',0xffffff,35,0x242929,{map,vertexColors:true})
    }
    return material
 }
 // R8 merges by finish. Append the printed faces at the end of the opaque
 // batch and supply 16-bit UVs there, preserving all other material groups.
 function stage(q){
    const wrapper=q.parent?.isObject3D&&R8.model?new T.Group():null;
    const m=wrapper?R8.model(wrapper,false):q;
    const patches=[],display=new T.Color();
    function grid(n,h,point,key=null,flip=false,weldSeam=false){
       const p=[],ix=[],uv=[],colors=[],k=keys.indexOf(key),stride=n+1;
       for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
          const u=i/n,v=j/h,[x,y,z,t=0xffffff]=point(u,v,i,j);
          p.push(x,y,z);display.set(t);colors.push(display.r,display.g,display.b);
          uv.push(k<0?0:(k%5*204+5+193*u)/1024,k<0?1:1-(Math.floor(k/5)*64+61-58*v)/512);
          if(i*j){
            const d=i+j*stride,c=d-1,a=c-stride,b=d-stride;
            if(flip)ix.push(a,c,b,c,d,b);else ix.push(a,b,c,c,b,d)
          }
       }
       patches.push({p,ix,uv,colors,key,seam:weldSeam?stride:0})
    }
    function mark(key,x,y,z,w,h,r=0){
       grid(r?14:1,1,(u,v)=>{
          const a=(u-.5)*w;
          return [x+(r?r*sin(a/r):a),y+h*(v-.5),z+(r?r*(cos(a/r)-1):0)]
       },key)
    }
    function end(){
       let count=0,hasMap=false;
       for(const p of patches){
          const g=new T.BufferGeometry();
          g.setAttribute('position',new T.Float32BufferAttribute(p.p,3));g.setIndex(p.ix);g.computeVertexNormals();
          // UV endpoints must stay distinct. Match the normal at the
          // section seam on the round liquid column, including under zoom.
          if(p.seam){
             const a=g.attributes.normal,n=new T.Vector3(),t=new T.Vector3();
             for(let i=0;i<a.count;i+=p.seam){
                const j=i+p.seam-1;
                n.fromBufferAttribute(a,i).add(t.fromBufferAttribute(a,j)).normalize();
                a.setXYZ(i,n.x,n.y,n.z);a.setXYZ(j,n.x,n.y,n.z)
             }
          }
          m.primitive(g,0,0,0,1,1,1,0xffffff,R8.plain);g.dispose();
          count+=p.p.length/3;hasMap||=!!p.key
       }
       if(!wrapper)return;
       m.end();
       for(const o of [...wrapper.children]){
          if(count&&o.material===R8.plain){
             const g=o.geometry,c=g.getAttribute('color');
             const uv=hasMap?new T.Uint16BufferAttribute(new Uint16Array(c.count*2),2,true):null;
             let i=c.count-count;
             for(const p of patches)for(let j=0;j<p.colors.length/3;j++,i++){
                c.setXYZ(i,p.colors[j*3],p.colors[j*3+1],p.colors[j*3+2]);
                if(uv)uv.setXY(i,p.uv[j*2],p.uv[j*2+1])
             }
             if(uv){g.setAttribute('uv',uv);o.material=stock()}
          }
          q.parent.add(o)
       }
    }
    return {m,mark,grid,end}
 }
 return {stage}
})();
// Tide Court · a reusable counter collection in metres. Every piece faces
// local +Z. Geometry is copied into the caller's existing material batches.
const Pantry10=(()=>{
 'use strict';
 const {plain,brushed,wool,oak,softGlass,shadedGlass}=R8;
 const {PI,cos,sin,abs,pow,sqrt,min,max}=Math,tau=2*PI;
 const porcelain=0xf3ede1,cream=0xfff2ce,custard=0xf3d38b,amber=0xc7772d,
       crust=0xad5221,dough=0xe19a43,cocoa=0x5d3120,latte=0x9b6852,
       copper=0xb78147,gold=0xe5b85e,steel=0xc0c9c7,coal=0x202934,
       foam=0xfbf8ec,berry=0xc22c39,red=0xe13a35,plum=0x73203d,blue=0x394573,
       leaf=0x46743a,herb=0x809643,mint=0xa6bb6d,ink=0x183f4c,lagoon=0x167d84,
       salt=0xf6f3e4,ice=0xb6deea,pearl=0xd5dbc9;
 const mix=(a,b,t)=>a+(b-a)*t,sg=x=>Math.sign(x)*pow(abs(x),.77);
 const kinds=['water','bread','berry','milk','coffee','meal','juice','cake','jam','tea','salt','oil','fish','loaf','bun'];
 function make(q,key){
   const which=kinds.indexOf(key);
   if(which<0)return 0;
   const art=CounterArt10.stage(q);q=art.m;
   let seed=7621+15387*which,high=0;
   const rand=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const parts=new Map();
   function part(c,m){
      const id=c+'_'+m.id;
      if(!parts.has(id))parts.set(id,{c,m,p:[],ix:[]});
      return parts.get(id)
   }
   function vertex(g,p){
      const i=g.p.length/3;g.p.push(p[0],p[1],p[2]);high=max(high,p[1]);return i
   }
   function tri(g,a,b,c){if(a!==b&&b!==c&&a!==c)g.ix.push(a,b,c)}
   function face(a,b,c,d,col,mat=plain){
      const g=part(col,mat),u=vertex(g,a),v=vertex(g,b),w=vertex(g,c);
      tri(g,u,v,w);if(d)tri(g,u,w,vertex(g,d))
   }
   // Closed rings can start or end at a single point. Splitting by colour
   // keeps metallic seams sharp without making the rest of the bottle faceted.
   function rings(n,rows,at,col,mat=plain){
      let last,prior;
      const ring=(g,j)=>{
         const a=[],first=at(0,j);
         for(let i=0;i<n;i++){
            const p=i?at(tau*i/n,j):first;
            if(i&&abs(p[0]-first[0])+abs(p[1]-first[1])+abs(p[2]-first[2])<.000000001)a.push(a[0]);
            else a.push(vertex(g,p))
         }
         return a
      };
      for(let j=1;j<=rows;j++){
         const c=Array.isArray(col)?col[j-1]:col,g=part(c,mat);
         if(prior!==g)last=ring(g,j-1);
         const next=ring(g,j);
         for(let i=0;i<n;i++){
            const k=(i+1)%n;
            tri(g,last[i],next[i],next[k]);tri(g,last[i],next[k],last[k])
         }
         last=next;prior=g
      }
   }
   const turn=(x,y,z,profile,c,m=plain,n=24,k=1)=>rings(n,profile.length-1,(a,i)=>{
      const [r,h]=profile[i];return [x+r*cos(a),y+h,z+r*k*sin(a)]
   },c,m);
   const cylinder=(x,y,z,r,h,c,m=plain,n=20)=>turn(x,y,z,[[0,0],[r,0],[r,h],[0,h]],c,m,n);
   function oval(x,y,z,rx,ry,rz,c,n=9,rows=5,roll=0,mat=plain){
      const A=cos(roll),B=sin(roll);
      rings(n,rows,(a,i)=>{
         const t=i*PI/rows,u=rx*sin(t)*cos(a),v=-ry*cos(t);
         return [x+u*A-v*B,y+v*A+u*B,z+rz*sin(t)*sin(a)]
      },c,mat)
   }
   function box(x,y,z,w,h,d,c,m=plain,rot=0){
      q.panel(x,y+h/2,z,w,h,d,c,m,0,rot?[0,rot,0]:null);high=max(high,y+h)
   }
   function stroke(points,r,c,m=plain,n=5,steps=0){
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal');
      const g=new T.TubeGeometry(curve,steps||max(2,points.length),r,n,false);
      for(let i=0;i<g.attributes.position.count;i++)high=max(high,g.attributes.position.getY(i));
      q.primitive(g,0,0,0,1,1,1,c,m);g.dispose()
   }
   function bead(x,y,z,r,w,c,m=brushed,n=24,stretch=1){
      // The inner half of each moulding is embedded in the vessel.
      rings(n,3,(a,i)=>{
         const b=PI*(i/3-.5),k=r+w*cos(b);return [x+k*cos(a),y+w*sin(b),z+k*stretch*sin(a)]
      },c,m)
   }
   function band(x,y,z,r,h,c,m=plain,n=28){
      turn(x,y,z,[[r,-h*.5],[r,h*.5]],c,m,n)
   }
   function sprig(x,y,z,s,a,c=leaf,lift=.5){
      const at=(u,w,h)=>[x+s*(cos(a)*u-sin(a)*w),y+s*(h+u*lift),z+s*(sin(a)*u+cos(a)*w)];
      for(const e of [-1,1]){
         const base=at(0,0,0),mid=at(.473,0,.18),tip=at(1,0,.116);
         const a=at(.31,.174*e,.087),b=at(.643,.185*e,.091);
         face(base,a,mid,null,e<0?c:herb);face(a,b,tip,mid,e<0?c:herb)
      }
   }
   function plate(r,c=porcelain,material=plain){
      turn(0,0,0,[[0,0],[r*.525,0],[r*.544,.008],[r*.786,.014],[r,.036],[r,.044],[r*.952,.048],[r*.751,.026],[0,.024]],
         [c,c,c,c,c,c,c,c],material,28);
      bead(0,.047,0,r*.969,.0026,c===porcelain?gold:cream,brushed,27)
   }
   // Radiused corners on the lacquer box, salt bowl and serving boards.
   function tray(w,d,h,r,c,m=plain){
      const profile=[[.017,0],[.004,.005],[0,h-.004],[.007,h],[.014,h-.002],[.023,.014]];
      rings(20,profile.length-1,(a,i)=>{
         const j=Math.round(a*20/tau),q=Math.floor(j/5),angle=q*PI/2+(j%5)*PI/8;
         const [b,y]=profile[i],R=r-b;
         return [(q===0||q===3?1:-1)*(w/2-r)+R*cos(angle),y,(q<2?1:-1)*(d/2-r)+R*sin(angle)]
      },c,m);
      box(0,0,0,w-.044,.014,d-.044,c,m)
   }
   function bilberry(x,y,z,r,mark=true){
      oval(x,y,z,r,r*.907,r,0x3f5383,9,5);
      if(mark){
         const at=(j,R,h)=>[x+r*R*cos(j*PI/5),y+r*h,z+r*R*sin(j*PI/5)];
         for(let j=0;j<10;j++)face(at(j,j%2?.192:.398,.877),at(j+1,j%2?.398:.192,.877),[x,y+.937*r,z],null,0x141d3e)
      }
   }
   function strawberry(x,y,z,r){
      const n=key==='berry'?14:18;
      const form=[[.001,-1.05,0xc695a1],[.454,-.823,0xe5aab2],[.835,-.297,0xffc4bd],
        [1,.231,0xffe6d1],[.908,.559,0xfff5e2],[.645,.788,0xffd7c4],[.289,.864,0xea9a87],[.002,.785,0xa87862]];
      art.grid(n,7,(u,v,i,j)=>{
         const [w,h,c]=form[j],a=u*tau+x*2.3+v*.23,rho=w*r*(1+.023*cos(a*5+.921));
         return [x+rho*sin(a)+.062*r*(1-v),y+r*h,z+rho*.94*cos(a),c]
      },'straw');
      for(let k=0;k<6;k++)sprig(x,y+.799*r,z,(.7+.124*sin(7*k))*r,k*tau/6+.36,0x307548,k%2?-.166:.023)
   }
   function crystal(x,y,z,r,c){
      const phase=rand(0,tau);
      const rows=[[0,-.49],[.81,-.217],[1,.318],[.627,.684],[0,.821]];
      rings(5,4,(a,i)=>{
         const [w,h]=rows[i],v=a+phase;
         return [x+r*(w*cos(v)+h*.144),y+r*(h+.153*w*cos(a)),z+r*w*.824*sin(v)]
      },c)
   }
   // Rounded ice chips with a submerged blue foot, a clear pale core,
   // fractured corners and a small plane of white reflected light.
   function cube(x,y,z,r,a,blush=false){
      const A=cos(a),B=sin(a),tilt=rand(-.32,.36),skew=rand(-.4,.4);
      const cap=[[-.59,.64],[-.013,1],[.448,.88],[.661,.525],[.72,.003]];
      const colors=blush?[0xce8076,0xffac93,0xffe7dc,0xf0faf6,0xfff8ee]:[0x407593,0x85b5c4,0xb5e0ec,0xecf9fa,0xd7f6ff];
      const at=(u,v,i,j)=>{
         const t=u*tau,[h,w]=cap[j],s=w*(1+.093*sin(3*t+a));
         const k=x=>Math.sign(x)*pow(abs(x),.599);
         const b=k(sin(t))*r*s,c=k(cos(t))*r*s;
         const xr=b*A+c*B,zr=c*A-b*B;
         return [x+xr,y+h*r+tilt*xr+skew*zr,z+.748*zr,j===2&&i%3===0?colors[3]:colors[j]]
      };
      art.grid(8,4,at,'ice');
      for(let i=0;i<2;i++){
        const t=i*.292+.469,p=at(t,0,0,2);
        face(at(t+.04,0,0,3),[p[0],p[1]+.001,p[2]],at(t-.082,0,0,3),null,0xf4fbff)
      }
   }
   function citrus(x,y,z,r){
      // A tilted, fully backed wheel. The yellow peel rolls round the pith.
      const p=(a,R,v=0)=>{
         const h=r*R*sin(a),u=r*R*cos(a);
         return [x+.959*u+.283*v,y+.966*h+.259*v,z-.264*h+.925*v-.284*u]
      };
      const profile=[[.013,-.017],[.899,-.017],[.973,-.014],[1,-.01],[1,-.003],[.969,0],[.892,.001],[.817,.0003]];
      const tones=[0xffedb3,0xf5b321,0xe99916,0xffc12b,0xffda32,0xfff1b2,0xfff4ce];
      for(let i=0;i<32;i++)for(let j=0;j<7;j++){
         const pt=(t,k)=>p(t*tau/32,...profile[k]);
         face(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),tones[j])
      }
      art.grid(8,8,(u,v)=>{
         const s=2*u-1,t=2*v-1,dx=s*sqrt(1-t*t*.5),dy=t*sqrt(1-s*s*.5);
         return [...p(Math.atan2(dy,dx),.832*sqrt(dx*dx+dy*dy),.0002),0xffeda8]
      },'citrus');
      for(let k=0;k<9;k++){
         const a=k*tau/9+.15;
         face(p(a-.018,.844,.0015),p(a+.018,.844,.0015),p(a+.1,.078,.003),p(a-.08,.078,.003),cream);
         for(let j=1;j<=3;j++){
            const b=a+j*.17;
            face(p(b-.03,.765,.0014),p(b+.044,.725,.0015),p(b,.233,.0038),null,j%2?0xffd543:0xffe77b)
         }
         face(p(a,.14,.002),p(a+.703,.14,.002),p(0,0,.004),null,0xfff5dc)
      }
      for(let a of [.511,2.671,5.385]){
         const t=p(a,.43,.004);oval(...t,.0027,.0051,.0013,cream,7,3,a-1.57)
      }
   }


   if(key==='water'){
      turn(0,0,0,[[0,0],[.061,0],[.072,.009],[.073,.031],[.071,.088],[.071,.252],[.074,.277],
         [.071,.296],[.057,.317],[.035,.331],[.031,.344],[.031,.372],[0,.372]],0x9dcdd9,softGlass,28);
      turn(0,.011,0,[[0,0],[.062,0],[.068,.021],[.066,.258],[.066,.274],[.064,.281],[0,.281]],
          [0x86c7d3,0x65bdca,0x74c4d4,0x93cfdb,0xbae1e4,0x68afbe],plain,26);
      for(let h of [.036,.064,.267])bead(0,h,0,.0715,.0025,0xcce8ed,softGlass,26);
      band(0,.1635,0,.0731,.121,porcelain,plain,32);
      band(0,.106,0,.0737,.005,lagoon);
      band(0,.221,0,.0737,.005,0x89c7c8);
      art.mark('water',0,.163,.07445,.204,.094,.07445);
      turn(0,.289,0,[[.064,0],[.051,.021],[.032,.036],[.028,.041],[.028,.064]],
        [0xb2dbe0,0xa4d8df,0xe1f2ed,0x8fbfc7],plain,22);
      cylinder(0,.341,0,.035,.009,foam);cylinder(0,.353,0,.036,.031,lagoon,plain,27);
      for(let i=0;i<24;i++){
         const a=tau*i/24,p=(u,h)=>[.0373*sin(a+u),h,.0373*cos(a+u)];
         face(p(-.033,.357),p(.033,.357),p(.033,.38),p(-.033,.38),0x62bcc2)
      }
      band(0,.38,0,.0366,.0025,0x9bcdd1)
   }
   if(key==='milk'){
      turn(0,0,0,[[0,0],[.069,0],[.083,.012],[.084,.041],[.083,.236],[.079,.262],
         [.059,.284],[.051,.296],[.051,.328],[0,.328]],0xf5f1dc,plain,30);
      bead(0,.017,0,.082,.0031,0xc5ded6,softGlass);
      bead(0,.307,0,.052,.005,0xd3e5d9,shadedGlass);
      turn(0,.316,0,[[.05,0],[.057,.002],[.058,.014],[.05,.019],[0,.019]],0x35719d,brushed,28);
      for(let i=0;i<26;i++){
         const a=i*tau/26,p=(u,h)=>[.059*sin(a+u),h,.059*cos(a+u)];
         face(p(-.023,.319),p(.023,.319),p(.023,.33),p(-.023,.33),0x99b7d7)
      }
      band(0,.1335,0,.084,.119,0x25567a,plain,30);
      for(let y of [.076,.191])band(0,y,0,.0848,.004,0xd1e9d9,plain,30);
      art.mark('milk',0,.134,.086,.215,.099,.086);
   }
   if(key==='coffee'){
      const china=StillFinish10.get('china'),brew=StillFinish10.get('brew');
      plate(.209,porcelain,china);
      // Continuous glaze on the round belly. A narrow burnished rim,
      // returned inner wall and foot are parts of the same fired section.
      turn(0,.024,0,[[0,0],[.059,0],[.065,.006],[.065,.016],[.074,.03],[.088,.045],
        [.102,.082],[.11,.122],[.112,.143],[.11,.149],[.104,.149],[.101,.138],[.097,.103],[0,.101]],
        [ink,ink,ink,0x217579,0x217579,0x217579,0x217579,0x217579,0x217579,gold,cream,porcelain,porcelain],china,32);
      stroke([[.1,.157,0],[.161,.151,.001],[.178,.119,.001],[.16,.083,0],[.091,.074,0]],
        .0124,0x217579,china,8,14);
      // Raised wetting edge. The reflected opening breaks into an amber
      // meniscus against the porcelain. Bubbles gather along one side.
      turn(0,.157,0,[[.101,0],[.1,.0064],[.097,.0052],[.093,.0042],[.091,.004],[0,.0038]],
         [0x67321a,0xc27735,0x925025,0x562710,0x351909],brew,32);
      for(let i=0;i<14;i++){
         const a=rand(.49,2.77),d=rand(.089,.096),r=rand(.0007,.0028);
         oval(d*cos(a),.1622,d*sin(a),r,.00085,r,0xddaa68,5,2,0,brew)
      }
      oval(-.125,.038,-.065,.024,.006,.037,steel,10,4,0,brushed);
      stroke([[-.125,.039,-.039],[-.137,.043,.036],[-.158,.057,.13]],.0062,steel,brushed,6,6);
      for(let i=0;i<3;i++){
         const x=.045+.025*i,z=.144-.015*i;
         oval(x,.041,z,.014,.01,.021,cocoa,8,4,0,china);
         stroke([[x,.045,z-.017],[x-.003,.051,z],[x,.045,z+.017]],.0016,0x351c12,china,3,4)
      }
   }
   if(key==='juice'){
      // One smooth surface on the liquid, with actual glass thickness at
      // the rim, a meniscus and a dark layer of fruit settling at the base.
      turn(0,0,0,[[0,0],[.068,0],[.077,.008],[.079,.03],[.096,.316],[.095,.321],
         [.092,.323],[.091,.319],[.09,.305],[.088,.28]],0xb7d5d9,StillFinish10.get('tumbler'),36);
      const mixRows=[[.066,.018,0x581136],[.073,.024,0x661337],[.074,.058,0x97133b],[.076,.104,0xbd2547],
         [.079,.15,0xdd3352],[.083,.21,0xf26365],[.087,.271,0xff9777],[.087,.281,0xffb489],[.081,.279,0xffdcb4],[.001,.278,0xfc8870]];
      art.grid(34,9,(u,v,i,j)=>{
         const [r,y,t]=mixRows[j],a=u*tau;
         return [r*sin(a),y,r*cos(a),t]
      },null,false,true);
      for(let i=0;i<5;i++){
         const a=i*tau/5;
         cube(.044*cos(a),.289,.045*sin(a),rand(.025,.033),a*.47,true)
      }
      for(let j=0;j<28;j++){
         const a=rand(.07,3.069),y=rand(.044,.273),k=.073+.055*y,r=rand(.0011,.0026);
         oval(k*cos(a),y,k*sin(a),r,r*1.16,r,0xffefda,4,2)
      }
      stroke([[-.018,.215,-.011],[.017,.327,-.038],[.04,.419,-.043],[.107,.45,-.047]],.007,cream,plain,8,14);
      strawberry(-.069,.331,.027,.042);
      bilberry(.015,.316,.05,.021);
      sprig(-.039,.319,-.003,.112,-2.424,0x447738,.63);sprig(-.041,.308,.012,.094,-1.571,leaf,.812)
   }
   if(key==='jam'){
      turn(0,0,0,[[0,0],[.089,0],[.104,.016],[.105,.037],[.104,.168],[.091,.193],[.091,.214],[0,.214]],0xc6ede7,softGlass,30);
      turn(0,.011,0,[[0,0],[.096,0],[.1,.016],[.098,.156],[.086,.183],[0,.183]],
         [plum,0x581e30,0x92243d,0xae3143,plum],plain,28);
      band(0,.095,0,.1054,.098,0xf2dfbf,plain,30);
      art.mark('jam',0,.094,.1071,.219,.088,.1071);
      for(const y of [.052,.137])band(0,y,0,.1064,.003,copper,brushed,32);
      const hat=[[.125,.157],[.117,.174],[.095,.19],[.097,.2],[.094,.215],[.089,.227],[.001,.23]];
      rings(54,6,(a,j)=>{
        const [w,h]=hat[j],c=cos(13*a+.34*sin(4*a)),r=w+c*(j<2?.009:.0025);
        return [r*cos(a),h+(j===0?.012*c+.008*sin(4*a):.0),r*sin(a)]
      },0xdfb997,wool);
      for(let y of [.187,.193])bead(0,y,0,.101,.0035,cocoa,plain);
      for(let e of [-1,1]){
         stroke([[0,.188,.105],[e*.027,.209,.112],[e*.043,.196,.111],[e*.026,.188,.114],[0,.188,.105]],.0029,cocoa,plain,4,11);
         stroke([[0,.19,.105],[e*.006,.177,.132],[e*.017,.14,.135]],.0033,cocoa,plain,4,6)
      }
   }
   if(key==='berry'){
      tray(.395,.289,.077,.046,lagoon);
      for(let s of [-1,1]){
        for(let j=-4;j<=4;j++)box(j*.037,.024,s*.145,.022,.041,.002,ink);
        box(0,.061,s*.144,.316,.012,.009,0xa5ccad)
      }
      for(let j=0;j<6;j++){
        const x=(j%3-1)*.119,y=.086+.009*(j%2),z=j<3?-.062:.06;
        strawberry(x,y,z,.0545)
      }
      for(let [x,z] of [[-.146,-.012],[.143,-.013],[.036,-.013],[-.055,-.013],[.064,.075],[-.058,.088],[.104,.111],[-.119,.11]]){
        bilberry(x,.133+rand(-.005,.011),z,rand(.02,.03))
      }
      for(let s of [-1,1])sprig(s*.084,.128,-.047,.101,s===1?-.407:3.535,leaf,.437)
   }
   if(key==='oil'){
      tray(.461,.281,.032,.047,0xa9704c,oak);
      const x=-.076;
      turn(x,.014,0,[[0,0],[.078,0],[.091,.013],[.089,.206],[.083,.233],[.064,.254],[.037,.263],[.031,.284],
        [.031,.336],[0,.337]],0xd2dbb9,softGlass,27);
      turn(x,.03,0,[[0,0],[.081,0],[.083,.168],[.077,.2],[0,.2]],[0x976529,0xdba942,0xeac661,0xf3d179],plain,26);
      turn(x,.224,0,[[.077,0],[.069,.016],[.056,.024],[.028,.036],[.025,.046],[.025,.106]],
        [0xe1b14b,0xc59233,0xdcb35a,0xb8b58e,0xe4db9e],plain,22);
      bead(x,.303,0,.031,.0028,0xc9b175,brushed,20);
      cylinder(x,.324,0,.037,.048,copper,brushed,22);cylinder(x,.329,0,.038,.036,0xbb8350,oak,22);
      band(x,.14,0,.092,.102,0x345d4a,plain,32);
      for(const y of [.087,.192])band(x,y,0,.0926,.005,gold,brushed,32);
      art.mark('oil',x,.14,.0936,.219,.089,.0936);
      turn(.124,.014,.013,[[0,0],[.038,.007],[.067,.027],[.085,.054],[.091,.096],[.085,.104],[.071,.104],[.064,.067],[.039,.04],[0,.028]],
         [cocoa,0x724526,latte,cocoa,cocoa,foam,cream,cream,porcelain],plain,19);
      sprig(.107,.055,-.016,.148,-.654,leaf,.195)
   }


   if(key==='bread'){
      tray(.496,.328,.027,.052,0xb28354,oak);
      const P=(t,a,k)=>{
         const r=pow(max(0,sin(PI*t)),.296),p=2.87*tau*t+k;
         return [(t-.5)*.443,.097+r*(.018*cos(p)+.067*cos(a)),r*(.053*sin(p)+.065*sin(a))]
      };
      for(const k of [0,PI]){
         art.grid(29,14,(t,u)=>{
           const v=.00002+.99996*t;
           return [...P(v,u*tau,k),cos(v*2.87*tau+k)>.38?0xebaa53:0xd46c31]
         },'crumb',true);
         for(let j=0;j<45;j++){
            const t=rand(.07,.94),a=rand(-.827,.738);
            const [x,y,z]=P(t,a,k);if(cos(t*2.87*tau+k)<-.37)continue;
            const r=rand(.0036,.0073);
            face([x-r,y+.001,z],[x+r*.379,y+.004,z-r*.487],
               [x+1.377*r,y+.003,z+r*.381],[x,y+.001,z+r*.616],j%3?cream:custard)
         }
      }
   }
   if(key==='loaf'){
      tray(.585,.216,.024,.045,0xb27a42,oak);
      // An elongated split crust with overlapping, offset cuts. Each lip
      // follows the same ellipsoidal section as the surface beneath.
      const R=t=>pow(max(.0,sin(PI*t)),.343)*(.984+.032*sin(21*t));
      const loaf=(t,a,h=0)=>{
         const r=R(t);
         return [.544*(t-.5),.081+.068*r*cos(a)+h,.071*r*sin(a)+.009*sin(6.3*t)]
      };
      art.grid(28,16,(t,u)=>[...loaf(.000001+.999998*t,u*tau),t<.065||t>.935?crust:0xe89a48],'crumb',true);
      for(let j=0;j<5;j++){
         const mark=(f,side,h)=>{
            const t=.062+.169*j+.174*f;
            const a=1.297*f-.664+side*.264*sin(PI*f);
            return loaf(t,a,h)
         };
         for(let k=0;k<10;k++){
            const a=k*.1,b=(k+1)*.1;
            face(mark(a,-1,.001),mark(a,0,.013),mark(b,0,.013),mark(b,-1,.001),0xe8ab58);
            face(mark(a,0,.013),mark(a,1,.003),mark(b,1,.003),mark(b,0,.013),custard)
         }
         stroke(Array.from({length:9},(_,i)=>mark(i/8,-.92,.004)),.0018,crust,plain,4,8)
      }
      for(let j=0;j<67;j++){
         const t=rand(.083,.919),a=rand(-1.17,1.21);
         const [x,y,z]=loaf(t,a,.001);let r=rand(.001,.0037);
         face([x-r,y,z],[x+.6*r,y+.001,z-r],[x+r,y,z+r],null,0xf9d79f)
      }
   }
   if(key==='bun'){
      plate(.196);
      turn(0,.024,0,[[0,0],[.118,0],[.144,.016],[.151,.072],[.146,.106],[.127,.117],[0,.12]],
         [crust,amber,dough,amber,0xe79848,dough],plain,27);
      const spiral=(t,rise=0,delta=0)=>{
         const a=tau*3.016*t,r=.009+t*.121+delta;
         return [r*cos(a),.15+.013*(1-t)+.002*sin(8*a)+rise,r*sin(a)]
      };
      for(let [d,h,c,r,n]of [[.0,.0,plum,.012,5],[.016,.005,custard,.0136,6]]){
         stroke(Array.from({length:46},(_,i)=>spiral(i/45,h,d)),r,c,plain,n,47)
      }
      for(let k=0;k<3;k++){
        const z=-.052+.052*k;
        stroke(Array.from({length:13},(_,i)=>{
           const x=(i-6)*.023;return [x,.18-.037*(x/.14)**4+.005*sin(i*2),z+.013*sin(i*.67)]
        }),.0042,cream,plain,4,13)
      }
      bilberry(.032,.189,.023,.029);bilberry(-.014,.191,-.006,.033);
      bilberry(-.048,.18,.033,.022);sprig(0,.188,.011,.084,-.713,leaf,.276)
   }
   if(key==='cake'){
      plate(.238);
      const layers=[[.024,.019,0xe8b372],[.043,.039,0xedc184],[.082,.021,foam],[.103,.012,berry],
         [.115,.032,0xe6af61],[.147,.022,cream],[.169,.013,plum],[.182,.033,custard],[.215,.025,porcelain]];
      for(let [y,h,c]of layers){
         const sponge=h>.026;
         art.grid(32,1,(u,v)=>{
            const a=tau*u,r=(c===foam||c===cream?.164:.162)+.0007*sin(7*a+y*81);
            const ripple=.0012*cos(a*4)+.001*cos(a*7);
            return [r*sin(a),y+v*h+ripple,r*cos(a),c]
         },sponge?'crumb':null)
      }
      turn(0,.231,0,[[.163,0],[.169,.008],[.163,.016],[.15,.021],[0,.021]],foam,plain,28);
      for(let i=0;i<8;i++){
        const a=i*tau/8,x=.128*sin(a),z=.128*cos(a);
        rings(14,5,(t,j)=>{
           const r=[.024,.04,.035,.026,.013,0][j]*(1+.12*cos(7*t));
           return [x+r*cos(t+.185*j)+.009*(j/5)**2,.245+.011*j,z+r*sin(t+.185*j)]
        },i%2?0xfbe9d0:foam)
      }
      strawberry(-.046,.303,.032,.054);strawberry(.049,.301,-.039,.049);
      for(let a of [0,1.138,2.963,4.313])bilberry(.076*cos(a),.272,.08*sin(a),.027);
      sprig(.022,.307,-.02,.093,-1.468,leaf,.53);sprig(.027,.305,-.018,.081,.025,leaf,.48)
   }
   if(key==='tea'){
      tray(.481,.298,.034,.051,0xb08456,oak);
      const x=-.078,z=-.02;
      turn(x,.014,z,[[0,0],[.088,0],[.104,.008],[.106,.031],[.106,.249],[.102,.273],[0,.273]],
        [ink,copper,ink,0x20564e,ink,0x1c564d],plain,28);
      cylinder(x,.266,z,.109,.043,0x264c42,brushed,28);
      for(let y of [.039,.265,.309])band(x,y,z,y===.309?.1091:.107,.0052,gold,brushed,28);
      cylinder(x,.31,z,.082,.003,0xcc9d5d,brushed);
      cylinder(x,.313,z,.079,.004,0x345b4b);
      art.mark('tea',x,.163,z+.1077,.273,.132,.1077);
      for(const y of [.094,.231])band(x,y,z,.107,.003,gold,brushed);
      turn(.121,.014,.032,[[0,0],[.047,0],[.051,.013],[.069,.032],[.078,.096],[.071,.1],[.068,.088],[.059,.052],[0,.037]],
         [0x387e76,0xd8c491,porcelain,0xebe2cc,gold,cream,cream,cream],plain,20);
      cylinder(.121,.083,.032,.068,.014,0xaf671d);
      for(let j=0;j<5;j++)sprig(.124,.098,.032,.035,1.27*j,j%2?0xd39037:leaf,.007);
      for(let j=0;j<12;j++){
         const a=j*2.41;
         sprig(.134+.037*cos(a),.019,-.087+.014*sin(a),.047,j*1.613,j%3?0xad7945:0x6c8143,.187)
      }
   }
   if(key==='salt'){
      tray(.423,.263,.033,.049,0xaf8154,oak);
      turn(-.064,.014,0,[[0,0],[.07,0],[.115,.044],[.132,.117],[.125,.142],[.112,.143],[.111,.115],[0,.086]],
       [0x385d60,0x41858a,0x48767e,0x2e575e,cream,porcelain,porcelain],plain,22,.912);
      bead(-.064,.146,0,.124,.0027,copper,brushed,24,.912);
      oval(-.064,.137,0,.11,.052,.095,salt,11,5);
      for(let j=0;j<34;j++){
         const a=j*2.399,d=.095*sqrt((j+.321)/34);
         const r=rand(.009,.021);
         crystal(-.064+d*cos(a),.138+.05*sqrt(1-(d/.112)**2),d*.858*sin(a),r,
           [0xfaf3e7,0xd1e5e8,0xffe4cb,0xf4eee6][j%4])
      }
      oval(.113,.03,.022,.041,.012,.061,0xd1a679,11,4,0,oak);
      stroke([[.116,.034,-.01],[.131,.043,-.063],[.15,.049,-.107]],.012,0xad7949,oak,7,8);
      for(let j=0;j<8;j++)crystal(.112+.017*cos(j*2.4),.046,.028+.031*sin(j*2.4),.012,porcelain)
   }


   if(key==='fish'){
      tray(.557,.331,.053,.053,0x184b59);
      // Chip bed is kept inside a low enamel tray so the eye, lobe and
      // silver lateral line remain visible at a standing customer's height.
      art.grid(14,8,(u,v)=>[.496*(u-.5),.038+rand(-.007,.008),.267*(v-.5),
         [0x75aab6,0xc9e3e4,0xe0f0ec,0xa6d2df][Math.floor(4*rand())]],null,true);
      for(let j=0;j<20;j++){
         const a=tau*j/20;
         cube(.218*sg(cos(a))+.009*sin(7*a),.04+rand(-.004,.006),.105*sg(sin(a)),rand(.022,.036),a*1.78)
      }
      for(let k=0;k<2;k++)cube(-.146+.064*k,.047,.067,.032,k*.933);
      // Longitudinal stations are interpolated across a lifted flank.
      const sections=[[-.16,.009,.011,.091],[-.139,.014,.016,.091],[-.114,.029,.029,.093],
        [-.078,.047,.044,.097],[-.036,.058,.059,.101],[.014,.063,.073,.103],[.057,.064,.077,.101],
        [.099,.059,.073,.101],[.129,.053,.066,.103],[.154,.045,.059,.105],[.183,.034,.045,.105],
        [.209,.021,.029,.104],[.227,.011,.015,.101],[.236,.003,.004,.101]];
      const fish=(j,a,s=1)=>{
         const i=min(12,Math.floor(j)),r=sections[i].map((v,k)=>mix(v,sections[i+1][k],j-i));
         const [x,h,d,y]=r;
         return [x,y+h*s*cos(a),.021+d*s*sin(a)]
      };
      const paint=[0x1f525e,0x235963,0x33737a,0x61a6a3,0x84c7bf,0xc3e5d8,0xe1eace,0xfff2d4,0xfff6d9,0xe9e1c6,0xc8cbbb,
        0xc6d5d3,0xb0d5d6,0x83a4ad,0x678991,0x487687,0x386679,0x2f6379,0x22525b,0x164655,0x1f525e];
      art.grid(13,20,(u,v,i,j)=>[...fish(i,v*tau),paint[j]],'scale',true);
      const curve=(n,point,w,c)=>stroke(Array.from({length:n},(_,i)=>point(i/(n-1))),w,c,plain,4,n);
      curve(10,t=>fish(1.06+7.66*t,1.459-.203*sin(t*PI),1.017),.00144,0xffebc5);
      for(let k=0;k<9;k++){
         const u=2.55+k*.68;
         const pt=fish(u,k%2?.672:.796,1.012);
         oval(...pt,.0036,.0021,.0021,0x234557,5,2)
      }
      // Separated lobes, pleated web and stepped rays on the caudal fin.
      for(let e of [-1,1]){
         const web=(u,v)=>{
           const h=(.014+.045*v+.006*v*v)*e;
           return [-.136-u*(.069+.048*v*v),.09+h*(.17+u*.83),.014+.724*h*u+.006*sin(11*v)]
         };
         art.grid(3,6,(u,v,i,j)=>[...web(u,v),[0x234956,0x477583,0x558c93,0x91bfba][i]]);
         for(let j=0;j<5;j++){
            const v=.18+j*.18;
            face(web(.11,v),web(.98,v),web(.975,v+.033),null,0xcbdfd1)
         }
      }
      const fin=(u,v)=>[-.094+.181*u-.033*v,.113+.03965*sin(.48+2.358*u)+v*(.018+.009*u),-.003-.055*v];
      art.grid(10,1,(u,v,i,j)=>[...fin(u,v),j?0x57989f:0x164659]);
      for(let j=0;j<8;j++){const t=j*.12;face(fin(t+.015,0),fin(t+.043,0),fin(t,1),null,0xa8cfd1)}
      const flap=(u,v)=>[.105-.102*u,.123+.018*sin(PI*u)+.018*v*(1-u),.09+.014*u+.012*sin(PI*u)-.013*v];
      art.grid(6,2,(u,v,i,j)=>[...flap(u,v),[0x34636c,0x79ada4,0xc1d9be][j]]);
      for(let j=0;j<4;j++)face(flap(0,j*.241),flap(0,j*.241+.071),flap(.91,.6),null,0xdcdbba);
      // Gill fold, lip, metallic limbus, curved pupil and off-axis glint.
      curve(9,t=>fish(8.36-1.063*sin(t*PI),.338+2.02*t,1.032),.0033,0x335764);
      curve(8,t=>fish(8.66-1.072*sin(t*PI),.456+1.897*t,1.031),.0021,0xd5bc86);
      curve(6,t=>fish(11.14+t*1.81,1.882+.25*sin(t*3.1),1.073),.002,0x483736);
      for(let [d,r,c] of [[0,.0178,0x163742],[.0036,.0156,0xf4ba60],[.009,.0103,0x091c25]])
        oval(.17,.123,.068+d,r,.947*r,.68*r,c,13,5,0);
      oval(.165,.127,.0842,.0037,.003,.002,0xfcfffb,8,3);
      for(let j=0;j<5;j++)sprig(-.153,.073,-.043,.078,2.79+.355*j,j%2?leaf:herb,.46);
      citrus(-.156,.10953,-.056,.0669)
   }
   if(key==='meal'){
      tray(.503,.346,.083,.045,0x362728);
      box(-.011,.014,0,.013,.067,.317,0x9e5436);
      box(.113,.014,-.025,.23,.067,.011,0x9e5436);
      // Rice with black sesame, glazed salmon, rolled egg and greens.
      for(let i=0;i<4;i++)for(let j=0;j<6;j++){
         const x=-.201+i*.05,z=-.118+j*.048;
         oval(x,.063,z,.032,.054,.036,j%2?cream:porcelain,7,4);
         for(let k=0;k<3;k++)oval(x+rand(-.019,.019),.115,z+rand(-.016,.016),.008,.003,.004,
            rand()<.29?coal:0xfff5dd,5,2,rand(-.17,.17))
      }
      oval(-.123,.128,-.004,.036,.026,.036,berry,9,5);
      const salmon=(a,t,y=0)=>{
         const z=(a-.5)*.149,x=.115+(t-.5)*.195+.022*z;
         return [x,.091+y+.016*sin(t*PI)+.009*sin(PI*a),.07+z*.808]
      };
      for(let i=0;i<13;i++){
         const a=i/13,b=(i+1)/13;
         face(salmon(0,a),salmon(1,a),salmon(1,b),salmon(0,b),i%4?0xe38b59:0xc66e38);
         face(salmon(1,a,-.045),salmon(1,a),salmon(1,b),salmon(1,b,-.045),0xa45231)
      }
      for(let i=0;i<5;i++){
         let t=.044+i*.184;
         stroke([salmon(.04,t,.005),salmon(.434,t+.11,.011),salmon(.96,t,.003)],.003,0xffce95,plain,4,6)
      }
      for(let j=0;j<3;j++){
        box(.056+.036*j,.047,-.094,.033,.065,.077,custard);
        box(.056+.036*j,.11,-.106,.033,.004,.027,0xd59339)
      }
      for(let i=0;i<6;i++)sprig(.169,.056,-.084,.072,i*1.13,leaf,.521);
      oval(.189,.097,-.078,.032,.031,.032,red,9,5);
      for(let j=0;j<2;j++)stroke([[-.221,.089,.146+j*.011],[-.004,.106,.146+j*.011],[.224,.089,.146+j*.011]],.0048,0xc59b71,oak,6,9)
   }
   for(const {p,ix,c,m}of parts.values()){
      if(!ix.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setIndex(ix);g.computeVertexNormals();
      q.primitive(g,0,0,0,1,1,1,c,m);g.dispose()
   }
   art.end();
   return Math.fround(key==='fish'?.175:key==='salt'?.20343985:key==='berry'?.183853:high)
 }
 return {make}
})();
