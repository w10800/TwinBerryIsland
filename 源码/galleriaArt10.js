// Gallery exteriors. The key is the surveyed town, never its generation order.
// Colours are sRGB. The promenade, interior joinery and local signs can use
// the same stone, brushed metal, ink and enamel as the building envelope.
const GalleriaArt10=(()=>{
 'use strict';
 const styles={};
 function house(key,name,en,stone,metal,ink,accent,glass,light){
    styles[key]={name,en,stone,metal,ink,accent,glass,light}
 }
 house('step','晴川环汇','RIVER LOOPS',0xefece5,0x9aaeb9,0x203645,0x247d8c,0x8dccda,0xbaf7ff);
 house('bay','蓝港穹境','HARBOUR VAULT',0xe8dfca,0xc59957,0x112d42,0x2c7098,0x75bad6,0xffdda0);
 house('aero','星羽之门','ASTRA WING',0xf1f2ee,0xaabac9,0x262d4d,0x475da1,0x9fbbdf,0xdadfff);
 house('work','赤铜机库','COPPER HALL',0xd1b299,0xac613e,0x273638,0x9a4a30,0x8db5b9,0xffba72);
 house('river','百川鎏庭','AUREL COURT',0xe3d5bd,0xc2985c,0x292831,0x875338,0x9eb7b5,0xffda85);
 house('east','碧波绸庭','BAY LOOM',0xe2e6de,0xc9ab70,0x123e48,0x148d90,0x78cfca,0x9cf6ea);
 house('south','一叶书湾','FOLIO GARDEN',0xece3cc,0x986a47,0x332b28,0x346461,0x9dc5bc,0xffdfad);
 house('pier','潮生双屿','TWIN TIDES',0xe9ede5,0x8d9ea2,0x1b3544,0x367b95,0x97dbe6,0xc8fbff);
 house('arts','棱镜艺坊','PRISM HOUSE',0xc4b9b2,0xb67454,0x372d33,0xa44936,0x7699b3,0xffb598);
 house('reef','白沙珊庭','CORAL COURT',0xf8efd8,0xc79668,0x224742,0xca6950,0x98cfbe,0xffceb0);
 house('grove','青藤森阶','VINE TERRACES',0xe6dec8,0x938061,0x223b2f,0x567745,0x9cbcb0,0xe5f4b2);
 house('lake','星环水镜','LAKE HALO',0xe4ebec,0x91b3c6,0x152a45,0x367fa6,0x8ccfe1,0xadf1ff);
 house('jade','玉泉流台','JADE CASCADE',0xe4e3d0,0xbca66d,0x173b39,0x328574,0x9fd4c4,0xb8f9d3);
 house('head','远岬灯廊','CAPE BEACON',0xeae7d9,0xb9bfc4,0x152a4f,0x375582,0x91accc,0xffe19d);
 house('north','风织原野','WIND WEFT',0xe9e1cb,0xaf9062,0x333b30,0x71804b,0xa6c0b5,0xffe5a4);
 house('fruit','万蕊花穹','BLOOM ARCADE',0xeee0db,0xc18864,0x482d3a,0xb54b70,0xe5a2ba,0xffcddd);
 house('woods','杉影长亭','SEQUOIA HALL',0xe6d9c1,0xa96742,0x282e28,0x725039,0x9db5ad,0xffcd8c);
 house('riverbend','月溪坊','MOON BROOK',0xe4ddcd,0x966446,0x252e31,0x97402e,0x90aeac,0xffbd72);
 house('falls','浮岚歌廊','MIST OPERA',0xe8ebec,0xa3adbc,0x202940,0x843e58,0xa3b9d8,0xdbd8ff);
 house('garden','丹霞云阙','VERMILION STEPS',0xe6cab0,0xb66d4d,0x482c2a,0xa4422d,0xa2bfc3,0xffaf76);
 house('resort','朱翎湾庭','IBIS TERRACE',0xf4e6da,0xca987c,0x513441,0xb45150,0xd5babe,0xffc5af);
 house('sail','珊瑚帆庭','SAIL COURT',0xf2eddb,0xacb2b8,0x173849,0x246877,0x87c4d0,0xc4f4ee);
 house('quiet','静杉文庐','SPRUCE PAVILION',0xdcd8c7,0x957658,0x203830,0x40685b,0x9dbdb6,0xe0f3d7);
 house('hearth','镜穹长廊','MIRROR GALLERIA',0xe8d6b5,0xb69355,0x273c41,0x387374,0x9bc6c8,0xffe6ab);
 house('seaside','赤礁瓷廊','TERRA QUAY',0xe3cebf,0xa45b46,0x3a2d2d,0xa33e26,0x91b1b7,0xffb98e);
 house('forest','蕨谷环庭','FERN FORUM',0xdedfd6,0x88a799,0x1c3e35,0x427860,0x92c7b4,0xa8f2cf);
 house('red','栖光织舍','LIGHT WEAVE',0xe7d7d5,0xbe8a70,0x382e40,0x9f4863,0xc1b0cf,0xffcca4);
 house('lodge','暮岭云舍','RIDGE LODGE',0xd7cfc4,0x936b56,0x283445,0x70556f,0xa3bad1,0xffdbac);
 const {sin,cos,max,min,abs,sqrt,pow,floor,ceil,PI,hypot}=Math,tau=2*PI,n=6.4;
 const {travertine:marble,brushed:alloy,plain,shadedGlass:pane,softGlass:clear,oak,luminous:lamp,hash}=R8;
 const both=[-1,1];
 const mix=(a,b,t)=>a+(b-a)*t;
 const dye=(a,b,t)=>((mix(a>>16,b>>16,t)+.5|0)<<16)|((mix((a>>8)&255,(b>>8)&255,t)+.5|0)<<8)|(mix(a&255,b&255,t)+.5|0);
 const mid=(a,b,t=.5)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
 const move=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
 const polar=(x,y,z,r,a)=>[x+r*cos(a),y,z+r*sin(a)];
 const hex=c=>'#'+c.toString(16).padStart(6,'0');
 // The roof has its own daylight exposure. The lighting used at the shop
 // counters would bleach the upper surface in the afternoon. Every wing
 // shares the shader, while the five well outlines are in its own metres.
 const finishes=new WeakMap();
 function enamel(o){
    if(finishes.has(o))return finishes.get(o);
    const {style:s,key,W,D,H,holes}=o;
    const family=key==='step'||key==='pier'||key==='north'||key==='jade'?0:
       key==='work'||key==='seaside'||key==='riverbend'||key==='quiet'||key==='south'?1:
       key==='head'||key==='fruit'||key==='river'||key==='reef'?2:
       key==='sail'||key==='lake'||key==='aero'||key==='lodge'||key==='woods'||key==='arts'?3:
       key==='grove'||key==='forest'||key==='garden'||key==='red'?4:5;
    const signatures={
       step:[0,2.24,.21],bay:[1,4.12,.36],aero:[2,19,.45],work:[3,4,.76],
       river:[4,14,.27],east:[5,5,.76],south:[6,7,.17],pier:[7,3,.86],
       arts:[8,5,.63],reef:[9,6,.52],grove:[10,5,.61],lake:[11,3,.64],
       jade:[12,3,.38],head:[4,24,.56],north:[6,11,.41],fruit:[9,10,.94],
       woods:[8,8,.83],riverbend:[1,7,.38],falls:[13,3,.71],garden:[3,5,.91],
       resort:[7,4,.59],sail:[2,8,.56],quiet:[1,3,.26],hearth:[4,8,.62],
       seaside:[5,9,.77],forest:[10,7,.69],red:[13,6,.79],lodge:[8,3,.57]
    };
    const [form,size,ratio]=signatures[key];
    const mat=R8.phong('天幕 · '+s.name,0xffffff,57,0x384549,{vertexColors:true});
    mat.customProgramCacheKey=()=>'galleria/upper/8';
    mat.userData.islandLight=mat.userData.hasShopFill=true;
    const wells=Array.from({length:5},(_,i)=>{
       const a=holes[i];
       return a?new T.Vector4(a.x,a.z,1/a.rx,1/a.rz):new T.Vector4(-997,-997,1,1)
    });
    mat.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{
          gaRoofGraphic:{value:new T.Vector4(form,size,ratio,o.index*.317)},
          gaRoofBounds:{value:new T.Vector4(2/W,2/D,H,family)},gaRoofWells:{value:wells},
          gaRoofInk:{value:new T.Color(s.ink)},gaRoofMetal:{value:new T.Color(s.metal)},
          gaRoofTint:{value:new T.Color(s.accent)},gaRoofLED:{value:new T.Color(s.light)},
          gaRoofSun:solar9,gaRoofEvening:nightMix,gaRoofLate:midnight9,gaRoofMap:{value:lut}
       });
       const vary='varying vec3 gaClad,gaNormal;\n';
       sh.vertexShader=vary+sh.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\ngaClad=position;gaNormal=normal;');
       sh.fragmentShader=vary+`
          uniform vec4 gaRoofBounds,gaRoofGraphic,gaRoofWells[5];
          uniform vec3 gaRoofInk,gaRoofMetal,gaRoofTint,gaRoofLED,gaRoofSun;
          uniform float gaRoofEvening,gaRoofLate;
          uniform sampler2D gaRoofMap;
          float gaStroke(float delta,float w,float aa){
             return 1.-smoothstep(max(.0,w-.58*aa),w+.68*aa,abs(delta));
          }
       `+sh.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 facet=abs(gaNormal);
          vec2 tile=facet.y>.31?gaClad.xz:vec2(facet.x>facet.z?gaClad.z:gaClad.x,gaClad.y);
          vec2 unitPlan=gaClad.xz*gaRoofBounds.xy;
          float kind=gaRoofBounds.w;
          float grade=clamp((gaClad.y-gaRoofBounds.z)*.067,.0,1.);
          float panel=0.,border=0.,grain=.5;
          vec2 coarse=tile*.268;
          vec2 footprint=clamp(fwidth(coarse),vec2(.00013),vec2(.86));
          float fw=max(footprint.x,footprint.y);
          float fade=1.-smoothstep(.172,.691,fw);
          if(kind<.5){
             vec2 unitCell=vec2(1.,1.7320508);
             vec2 p=mod(coarse,unitCell)-.5*unitCell;
             vec2 q=mod(coarse-.5*unitCell,unitCell)-.5*unitCell;
             vec2 h=dot(p,p)<dot(q,q)?p:q;
             float d=max(abs(h.x),dot(abs(h),vec2(.5,.8660254)));
             grain=texture2D(gaRoofMap,(coarse-h)*.0367).g;
             panel=1.-smoothstep(.355-fw*.33,.403+.55*fw,d);
             border=gaStroke(d-.445,.019,fw);
          }else if(kind<1.5){
             vec2 stepUV=coarse*vec2(.986,1.73);
             stepUV.x+=floor(stepUV.y)*.5;
             vec2 joint=abs(fract(stepUV)-.5);
             grain=texture2D(gaRoofMap,floor(stepUV)*.021).g;
             panel=smoothstep(.188,.372,joint.y);
             border=gaStroke(max(joint.x,joint.y)-.5,.032,fw*1.3);
          }else if(kind<2.5){
             float r=length(fract(coarse)-.5);
             grain=texture2D(gaRoofMap,floor(coarse)*.037).r;
             panel=1.-smoothstep(.235-.3*fw,.318+.3*fw,r);
             border=gaStroke(r-.383,.027,fw);
          }else if(kind<3.5){
             vec2 diagonal=vec2(coarse.x*.677+coarse.y*.738,coarse.y*.738-coarse.x*.677);
             vec2 v=abs(fract(diagonal)-.5);
             panel=1.-smoothstep(.144,.34,v.y);
             border=gaStroke(max(v.x,v.y)-.5,.047,fw);
             grain=texture2D(gaRoofMap,floor(diagonal)*.047).r;
          }else if(kind<4.5){
             vec2 bark=coarse+vec2(.368*sin(.481*coarse.y),.486*cos(.247*coarse.x));
             float r=length((fract(bark)-.5)*vec2(1.,.681));
             grain=texture2D(gaRoofMap,coarse*.094).g;
             panel=1.-smoothstep(.19,.38,r);
             border=gaStroke(r-.34,.025,fw);
          }else{
             float t=coarse.x*.661+.63*sin(.63*coarse.y)+.15*coarse.y;
             grain=texture2D(gaRoofMap,vec2(floor(t)*.0167,.014*coarse.y)).r;
             panel=.5+.5*cos(6.2831853*t);
             border=gaStroke(abs(fract(t)-.5)-.45,.033,fw);
          }
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float cloud=texture2D(gaRoofMap,ray.xz*.396+ray.y*.258).g;
          float sky=smoothstep(.03,.768,ray.y);
          vec3 reflected=mix(vec3(.029,.079,.078),mix(vec3(.349,.536,.697),vec3(.732,.783,.797),cloud),sky);
          reflected*=1.-.953*gaRoofLate;
          float shine=pow(max(0.,dot(gaRoofSun,ray)),87.)*(1.-gaRoofLate);
          vec3 c=diffuseColor.rgb;
          vec3 tone=mix(c,gaRoofTint,.18+.087*grade);
          tone=mix(tone,gaRoofInk,.112+.13*(1.-grade));
          float shineWeight=.082+.14*panel*fade;
          vec3 finish=outgoingLight/(1.+.852*outgoingLight)*.522+tone*(.153-.128*gaRoofLate);
          finish*=.826+.487*(grain-.43)*fade-.078*panel*fade;
          finish+=reflected*shineWeight+.475*shine*gaRoofLED;
          finish=mix(finish,gaRoofMetal*(.477-.226*gaRoofLate),.578*border*fade);
          float dMin=19.;
          vec2 local=unitPlan;
          for(int k=0;k<5;k++){
             vec4 well=gaRoofWells[k];
             vec2 st=(gaClad.xz-well.xy)*well.zw;
             float d=length(st);
             if(d<dMin){local=st;dMin=d;}
          }
          float form=gaRoofGraphic.x,scale=gaRoofGraphic.y;
          float weight=gaRoofGraphic.z,phase=gaRoofGraphic.w;
          float u=unitPlan.x,v=unitPlan.y;
          float angle=atan(local.y,local.x+.00001);
          float sector=angle*.1591549431;
          float t=.0,profile=1.,radius=dMin;
          if(form<.5){
             t=.773*u-.864*v+.394*sin(4.52*u+1.87*v+phase*.46);
             profile=.86;
          }else if(form<1.5){
             t=(v+.197*cos(u*2.77+phase*.44))*scale*.5;
             radius=length(local*vec2(.82,1.09));
             profile=.63;
          }else if(form<2.5){
             t=scale*(sector+.051*sin(angle*2.+phase));
             profile=.34;
          }else if(form<3.5){
             t=(abs(u+.103*phase)+v*.533)*scale*.514;
             radius=max(abs(local.x),abs(local.y));
             profile=.51;
          }else if(form<4.5){
             t=sector*scale+.211*radius;
             profile=.77;
          }else if(form<5.5){
             t=(u+.145*cos(v*4.31+phase*.56))*scale*.54;
             radius=length(local)+.069*cos(angle*scale);
             profile=.34;
          }else if(form<6.5){
             t=(v+.17*abs(u)+.066*sin(u*5.43+phase))*scale*.5;
             radius=max(abs(local.x),abs(local.y));
             profile=.218;
          }else if(form<7.5){
             t=(.42*u+.217*sin(3.14*v+phase)+.224*cos(3.11*u+phase*.32))*scale;
             radius+=.182*sin(3.*angle+phase);
             profile=.697;
          }else if(form<8.5){
             t=max(abs(u+v*.267),abs(v-u*.283))*scale;
             radius=max(max(abs(local.x),abs(local.y)),.7071*(abs(local.x)+abs(local.y)));
             profile=.32;
          }else if(form<9.5){
             radius-=.118*cos(scale*angle);
             t=radius*1.32;
             profile=.655;
          }else if(form<10.5){
             t=(.293*cos(3.82*u+phase)+.5*v)*scale;
             radius+=.079*sin(3.*angle+radius);
             profile=.43;
          }else if(form<11.5){
             t=(radius-1.19)*2.52;
             profile=.876;
          }else if(form<12.5){
             t=scale*sector+radius*1.63;
             profile=.37;
          }else{
             t=max(abs(fract((u+v)*.5*scale)-.5),abs(fract((u-v)*.5*scale)-.5));
             radius=length(local)+.114*sin(angle*4.);
             profile=.43;
          }
          float stripe=fract(t+.5);
          float f1=clamp(fwidth(t),.0001,.247);
          float f2=clamp(fwidth(radius),.0001,.237);
          float band=gaStroke(stripe-.5,.092,f1);
          float orbit=gaStroke(radius-1.234,.124,f2)*profile;
          float trim=gaStroke(radius-1.391,.024,f2)+gaStroke(radius-1.108,.018,f2);
          float path=gaStroke(stripe-.616,.011,f1);
          float hot=gaStroke(stripe-.374,.022,f1);
          float edgePlan=length(max(vec2(.0),abs(unitPlan)-.539));
          float shadow=smoothstep(.486,.691,edgePlan);
          float night=gaRoofEvening;
          float roof=step(.24,gaNormal.y*gaNormal.y);
          float bright=1.-.741*gaRoofLate;
          vec3 belt=gaRoofTint*.36+gaRoofInk*.56+gaRoofMetal*.14;
          finish=mix(finish,belt*bright,roof*min(.93,orbit*.98+band*.46));
          finish=mix(finish,gaRoofInk*bright*.694,shadow*.909);
          float led=roof*(profile*min(1.,trim)+(path+.81*hot)*(.47+.49*weight))+.052*fade*border;
          finish+=gaRoofLED*led*(.144+.389*night);
          finish+=gaRoofMetal*(1.-roof)*.076*(.5+night);
          outgoingLight=finish;
          #include <opaque_fragment>`);
    };
    finishes.set(o,mat);return mat
 }
 // Outside elevations reflect the sky more strongly than the shopfronts.
 // On the gallery side the same pane remains clear enough to see the town.
 const curtain=R8.phong('市廊 · 冷弯中空玻璃',0xffffff,85,0x8095a2,{
    transparent:true,depthWrite:false,forceSinglePass:true,vertexColors:true
 });
 curtain.customProgramCacheKey=()=>'galleria/glass/2';
 curtain.userData.islandLight=true;
 curtain.onBeforeCompile=sh=>{
    const io='varying vec3 gaFacePoint,gaFaceNormal;\n';
    Object.assign(sh.uniforms,{gaGlint:solar9,gaCloud:{value:lut},gaLate:midnight9,gaDusk:nightMix});
    sh.vertexShader=io+sh.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\ngaFacePoint=position;gaFaceNormal=normal;');
    sh.fragmentShader=io+`
       uniform vec3 gaGlint;
       uniform sampler2D gaCloud;
       uniform float gaLate,gaDusk;
    `+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 eye=normalize(vViewPosition);
       vec3 eyeRay=inverseTransformDirection(eye,viewMatrix);
       vec3 surfaceRay=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
       float grazing=pow(1.-clamp(abs(dot(eye,normal)),0.,1.),2.817);
       vec2 axes=abs(gaFaceNormal.xz);
       float exterior=step(.0,dot(sign(gaFacePoint.xz)*axes,eyeRay.xz));
       float a=dot(axes,gaFacePoint.zx),b=gaFacePoint.y;
       vec2 course=vec2(a/4.621,b/6.4);
       vec2 cell=fract(course),aa=clamp(fwidth(course),vec2(.001),vec2(.317));
       float seed=texture2D(gaCloud,floor(course)*.167).g;
       float dusk=gaDusk*.711+gaLate*.289;
       float lamp=step(.542,seed)*dusk;
       vec2 sight=vec2(atan(surfaceRay.x,surfaceRay.z)*.368,surfaceRay.y*.517);
       float cloud=texture2D(gaCloud,sight+gaFacePoint.xz*.0031).g;
       float ground=smoothstep(.061,.096,surfaceRay.y+.283*(cloud-.48));
       vec3 trees=mix(vec3(.024,.041,.047),vec3(.061,.147,.141),cloud);
       vec3 sky=mix(vec3(.384,.604,.716),vec3(.145,.304,.523),smoothstep(.053,.68,surfaceRay.y));
       sky=mix(sky,vec3(.687,.837,.906),smoothstep(.442,.762,cloud)*.593);
       vec3 environment=mix(trees,sky,ground);
       environment=mix(environment,vec3(.114,.153,.226),gaDusk*.479);
       environment*=1.-.857*gaLate;
       float transom=1.-smoothstep(.03,.066+aa.y,abs(cell.y-.82));
       float mullion=1.-smoothstep(.007,.014+aa.x,abs(cell.x-.5));
       float spec=pow(max(0.,dot(surfaceRay,gaGlint)),81.)*(1.-dusk);
       vec3 panel=mix(diffuseColor.rgb*.31,environment,.627+.231*grazing);
       panel+=vec3(1.,.741,.426)*spec*.813;
       panel*=.82+.19*seed;
       panel+=vec3(.513,.231,.081)*lamp*(.478+transom*.82);
       panel*=1.-.314*mullion;
       outgoingLight=mix(outgoingLight*.56,panel,.471+.529*exterior);
       diffuseColor.a=clamp(.166+exterior*.424+.276*grazing+.08*smoothstep(13.,137.,length(vViewPosition)),.12,.929);
       #include <opaque_fragment>`);
 };
 // On continuous exhibition vaults a single pane has two very different
 // jobs. From above, its soft reflection conceals the mechanical floor.
 // From the promenade it must transmit daylight and the actual night sky.
 const vault=R8.phong('天街 · 夹层彩釉',0xffffff,101,0x95b5c8,{
    transparent:true,depthWrite:false,forceSinglePass:true,vertexColors:true
 });
 vault.customProgramCacheKey=()=>'galleria/vault/1';
 vault.userData.islandLight=true;
 vault.onBeforeCompile=sh=>{
    const io='varying vec3 vaPoint;\n';
    Object.assign(sh.uniforms,{vaSun:solar9,vaCloud:{value:lut},vaNight:midnight9,vaDusk:nightMix});
    sh.vertexShader=io+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvaPoint=position;');
    sh.fragmentShader=io+`
       uniform vec3 vaSun;
       uniform sampler2D vaCloud;
       uniform float vaNight,vaDusk;
    `+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v=normalize(vViewPosition);
       vec3 ray=inverseTransformDirection(reflect(-v,normal),viewMatrix);
       vec3 look=inverseTransformDirection(v,viewMatrix);
       float outside=smoothstep(-.036,.126,look.y);
       float edge=pow(1.-clamp(abs(dot(v,normal)),.0,1.),2.);
       float day=1.-vaNight;
       vec2 uv=vec2(atan(ray.x,ray.z)*.473,ray.y*.522);
       float cloud=texture2D(vaCloud,uv+vaPoint.xz*.0026).g;
       vec3 horizon=mix(vec3(.025,.068,.073),vec3(.093,.211,.362),smoothstep(.0,.676,ray.y));
       vec3 sky=mix(horizon,vec3(.58,.724,.782),smoothstep(.429,.764,cloud)*.645);
       vec3 glass=mix(diffuseColor.rgb*.634,sky,.35+.32*edge);
       float glint=pow(max(.0,dot(vaSun,ray)),69.)*.868;
       vec3 ambient=mix(vec3(.01,.033,.077),glass,day);
       outgoingLight=ambient+vec3(.921,.742,.479)*glint*day;
       outgoingLight+=vec3(.083,.042,.023)*vaDusk;
       diffuseColor.a=clamp(.114+.657*outside+.136*edge,.106,.926);
       #include <opaque_fragment>`);
 };
 const leafSkin=R8.phong('退台园林 · 叶簇',0xffffff,11,0x152319,{vertexColors:true});
 leafSkin.userData.islandLight=leafSkin.userData.hasShopFill=true;
 function draw(ctx,g,m,lod){
    const {W,D,H,levels,key,style:s,index,doors=[],holes=[]}=ctx;
    if(ctx.onlyArt&&lod!==2)return;
    const {stone,metal,ink,accent,glass,light}=s;
    const high=lod===2,main=lod===1,far=lod===0;
    const brass=dye(metal,0xefbc6b,.48),pearl=dye(stone,0xffffff,.42),wood=dye(metal,0xb48155,.54);
    const sea=dye(glass,ink,.43),leaves=dye(accent,0x347347,.77);
    const face=m.face;
    const enamelRoof=ctx.onlyArt?null:enamel(ctx),outsideGlass=curtain;
    const tri=(a,b,c,k,t)=>face(a,b,c,a,k,t);
    // A strip aligned with the local frame, including sloping eaves.
    const ribbon=(a,b,x,y,z,k,t=alloy)=>face(a,b,move(b,x,y,z),move(a,x,y,z),k,t);
    const edge=(a,b,h,k,t=alloy)=>ribbon(a,b,0,-h,0,k,t);
    const beam=(a,b,w,k,t=alloy)=>{ // a square-section member, four quads
       const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],xz=hypot(x,z),length=hypot(x,y,z);
       if(length<.001)return;
       const u=xz>1e-5?z/xz:1,v=xz>1e-5?-x/xz:0,h=.5*w;
       const X=h*y*v/length,Y=h*xz/length,Z=-h*y*u/length;
       const p=(a,i,j)=>move(a,h*u*i+X*j,Y*j,h*v*i+Z*j);
       for(const i of both){
          face(p(a,i,1),p(a,i,-1),p(b,i,-1),p(b,i,1),k,t);
          face(p(a,-1,i),p(a,1,i),p(b,1,i),p(b,-1,i),k,t)
       }
    };
    // Outward distance d is always positive. The coordinate running along a
    // façade stays in the town's east / south axis, including on the returns.
    const sides=[
       ['N',W,-1,0,-D/2,PI],['E',D,1,W/2,0,PI/2],
       ['S',W,1,0,D/2,0],['W',D,-1,-W/2,0,-PI/2]
    ];
    const radii=ctx.cornerR;
    const roundedWall=!!(radii&&ctx.platePath?.length>=44);
    const endpoints={N:[0,1],E:[1,2],S:[3,2],W:[0,3]};
    function interval(side,L){
       if(!roundedWall)return [-L/2,L/2];
       const [a,b]=endpoints[side];
       return [-L/2+radii[a],L/2-radii[b]]
    }
    const quarter=(x,z)=>z<0?x<0?0:1:x<0?3:2;
    // Radial intersection with one *polygon* chord of the real floor,
    // rather than with an ideal circle outside its tenth of a quadrant.
    const halfStep=PI/40;
    const chord=(r,u,v)=>r*cos(halfStep)/cos(Math.atan2(v,u)%(halfStep*2)-halfStep);
    function streetEdge(X,Z){
       if(!roundedWall)return null;
       const i=quarter(X,Z),r=radii[i];
       const x=abs(X)-W/2+r,z=abs(Z)-D/2+r;
       if(x<=1e-7||z<=1e-7){
          const h=abs(X)>=W*.5-1e-7;
          return [X,Z,h?Math.sign(X):0,h?0:Math.sign(Z)]
       }
       const t=1/hypot(x,z),arc=chord(r,x,z)*t;
       return [X+Math.sign(X)*x*(arc-1),Z+Math.sign(Z)*z*(arc-1),Math.sign(X)*x*t,Math.sign(Z)*z*t]
    }
    function corners(){
       if(!roundedWall)return;
       const height=levels*n;
       const bays=key==='hearth'||key==='fruit'||key==='river'||key==='work';
       const ribs=['aero','pier','lake','bay','falls','lodge','arts'].includes(key);
       const frame=key==='riverbend'||key==='woods'||key==='quiet'||key==='south'?wood:metal;
       const polish=key==='aero'||key==='pier'?pearl:key==='falls'?accent:brass;
       for(let i=0;i<4;i++){
          const r=radii[i],cx=(i===0||i===3?-1:1)*(W/2-r),cz=(i<2?-1:1)*(D/2-r);
          const p=(j,y,d=0)=>{
             const [x,z]=ctx.platePath[i*11+j];
             return [x+d*(x-cx)/r,y,z+d*(z-cz)/r]
          };
          const stride=far?2:1;
          for(let j=0;j<10;j+=stride){
             const k=j+stride;
             if(far){
                face(p(j,0),p(k,0),p(k,height),p(j,height),dye(ink,glass,.41));
                continue
             }
             for(let b=0;b<levels;b++){
                const y=b*n;
                const h=(a,d=0)=>p(j,y+a,d),q=(a,d=0)=>p(k,y+a,d);
                if(main){
                   face(h(.021,.029),q(.021,.029),q(6.135,.029),h(6.135,.029),glass,outsideGlass);
                   edge(h(n,.066),q(n,.066),.479,frame);
                   edge(h(5.926,.081),q(5.926,.081),.083,light,lamp);
                   edge(h(.207,.084),q(.207,.084),.209,ink);
                   if(r>10||j%2===0)beam(h(0,.107),h(5.921,.107),ribs?.138:.183,frame);
                   if(ribs){
                      const a=j%2?h(5.916,.249):h(.172,.249),d=j%2?q(.172,.249):q(5.916,.249);
                      beam(a,d,key==='aero'?.367:.173,polish)
                   }else if(bays){
                      const A=h(j%2?5.708:3.757,.322),B=q(j%2?3.757:5.708,.322);
                      const C=move(mid(A,B),0,.524,0);
                      edge(A,C,.379,stone,marble);edge(C,B,.379,stone,marble);
                      if(j%2===0)beam(h(.151,.272),A,.288,stone,marble)
                   }else{
                      const bulge=.46+.376*sin(PI*(j+.5)/10);
                      face(h(5.472,.083),q(5.472,.083),q(5.67,bulge),h(5.67,bulge),stone,plain);
                      edge(h(5.671,bulge),q(5.671,bulge),.141,frame)
                   }
                }else{
                   if(r>19.2)beam(mid(h(.176),q(.176)),mid(h(5.973),q(5.973)),.097,metal);
                   edge(h(3.838,.083),q(3.838,.083),.061,metal);
                   if(j%2===0)beam(h(.23,.208),h(5.837,.208),.049,light,lamp)
                }
             }
          }
       }
    }
    // A shopfront panel sits directly over the real entrance of a street
    // pavilion. Prefer the lift hall, with the shortest walk to the avenue.
    // Slightly offset, duplicate signs over lanes were hidden by tree crowns.
    function frontage(){
       const {units=[],town,x:X=0,z:Z=0}=ctx;
       const choices=[];
       for(const c of units){
          const across=!c.h;
          const a=across?c.x-X:c.z-Z,b=across?c.z-Z:c.x-X;
          const side=across?D:W,width=across?W:D;
          if(abs(a)>width*.5-4.12)continue;
          for(const sign of both){
             const gap=.5*side-sign*b-(across?c.rz:c.rx);
             if(gap>11.01)continue;
             const position=sign*.5*side;
             const sideID=across?(sign>0?'S':'N'):(sign>0?'E':'W');
             const [from,to]=interval(sideID,width);
             if(to-from<5.33)continue;
             const available=min(to-from-1.34,width-.88);
             const safe=min(available*.5,index?7.16:11.12)+.25;
             const offset=clamp(a,from+safe,to-safe);
             const x=across?X+offset:X+position,z=across?Z+position:Z+offset;
             const distance=hypot(x-town.x,z-town.z);
             const axis=sign*(across?town.z-z:town.x-x);
             const trees=(town.trees||[]).filter(t=>{
                const forward=sign*(across?t[1]-z:t[0]-x);
                const along=across?t[0]-x:t[1]-z;
                return forward>0&&forward<32&&abs(along)<8.8
             }).length;
             const gate=c===town.mall?.gate&&sign<0;
             const weight=distance*.138+trees*48+(axis<0?21:0)+gap*.37+abs(offset-a)*1.17-(gate?133:c.core?54:0);
             choices.push({south:across,sign,offset,weight,gate,available})
          }
       }
       choices.sort((a,b)=>a.weight-b.weight);
       if(!choices.length){
          const dx=(town?.x??0)-X,dz=(town?.z??0)-Z;
          const south=abs(dz)-.5*D<=abs(dx)-.5*W||W>=D*2.4;
          const sign=south?(dz<0?-1:1):(dx<0?-1:1);
          choices.push({south,sign,offset:0})
       }
       return choices[0]
    }
    function identity(){
       if(!main)return;
       const {south,sign,offset,gate,available=Infinity}=frontage();
       const edge=south?D:W,width=south?W:D;
       const angle=south?(sign>0?0:PI):sign*PI*.5;
       const d=key==='grove'||key==='step'?2.405:2.172;
       const plate=(x,y,t)=>south?[offset+x,y,sign*(.5*edge+t)]:[sign*(.5*edge+t),y,offset+x];
       const L=min(available,index&&!gate?13.62:21.674,width-.6-2*abs(offset)),h=L*.149;
       const pane=(u,y,t,w,a,v,c,mat)=>m.panel(...plate(u,3.136+y,t),w,a,v,c,mat,0,[0,angle,0]);
       pane(0,0,d-.316,L+.298,h+.274,.58,ink,alloy);
       for(const k of both){
          pane(0,k*(.5*h+.053),d,L+.182,.083,.073,brass,alloy);
          pane(k*(.5*L+.058),0,d,.094,h+.17,.073,metal,alloy);
          pane(0,k*(.5*h+.134),d-.27,L+.27,.044,.356,light,lamp);
          pane(k*.337*L,0,(d-.5)*.5,.318,h*.756,d-.42,metal,alloy)
       }
       const wing=String.fromCharCode(65+index);
       R8.plaque(g,...plate(0,3.136,d+.045),s.name+(index?' · '+wing+'馆':''),s.en,L,angle,{
          drawing:'galleria/sign/'+key+'/'+index,pixels:114,paint:(p,w,h)=>{
            p.fillStyle=hex(ink);p.fillRect(0,0,w,h);
            p.strokeStyle=p.fillStyle=hex(light);
            p.textAlign='center';p.textBaseline='middle';
            p.font='500 51px "Songti SC",STSong,"Noto Serif CJK SC",serif';
            p.fillText([...s.name].join('  ')+(index?'   ·   '+wing+'馆':''),w/2,41,w*.659);
            p.font='18px Georgia,serif';
            p.fillText([...s.en].join(' '),w/2,88,w*.68);
            p.lineWidth=2.18;
            for(const j of both){
               const x=w*(.5+j*.378);
               p.save();p.translate(x,.5*h);
               const petals=4+floor(hash(17,key.charCodeAt(1)+key.charCodeAt(0))*6);
               p.rotate((j+1)*PI*.25);
               for(let i=0;i<petals;i++){
                  p.beginPath();p.moveTo(0,-36);p.quadraticCurveTo(-17,-24,0,-8);
                  p.quadraticCurveTo(17,-24,0,-36);p.stroke();
                  p.rotate(tau/petals)
               }
               p.beginPath();p.arc(0,0,4,0,tau);p.fill();p.restore();
               p.fillRect(x+j*47,h*.49,j*31,2)
            }
          }
       })
    }
    identity();

    function gate(p,ang,e){
       const base=e.floor*n,L=e.offset,half=e.width*.5,depth=.27;
       const box=(x,h,z,w,a,d,c,t)=>{
          const b=p(x,h+base,z);m.panel(...b,w,a,d,c,t,0,[0,ang,0])
       };
       if(main){
          // The luminous soffit is above the entire 4.90 m clear passage.
          box(L,5.66,.076,e.width,1.48,.244,ink,alloy);
          box(L,5.013,depth/2,e.width+.8,.176,depth,metal,alloy);
          box(L,4.951,depth*.882,e.width+.42,.052,.059,light,lamp);
          box(L,5.56,depth-.066,e.width+.62,1.023,.136,ink,alloy);
          for(const q of both){
             box(L,5.56+q*.493,depth+.023,e.width+.67,.042,.054,brass,alloy);
             box(L+q*(half+.189),2.472,.18,.31,4.947,.41,metal,alloy);
             box(L+q*(half+.094),2.494,.397,.047,4.83,.044,light,lamp)
          }
       }else if(high){
          for(const q of both){
             const x=L+q*(half+.24);
             box(x,2.45,.416,.062,4.9,.051,brass,alloy);
             box(x,1.198,.46,.134,.49,.054,ink,alloy);
             for(let j=0;j<3;j++)box(x,1.061+j*.106,.491,.052,.031,.008,light,lamp)
          }
       }
    }
    // Envelopes are split at every real door, also on elevated floors.
    // The pattern changes scale with each bay. A jamb never crosses a bridge.
    function facade(side,L,normal,xc,zc,ang,sideID){
       const horizontal=!xc;
       const p=horizontal?(u,y,d=0)=>[u,y,zc+d*normal]:(u,y,d=0)=>[xc+d*normal,y,u];
       const guard=doors.filter(a=>a.side===side).sort((a,b)=>a.offset-b.offset);
       const [west,east]=interval(side,L);
       if(far){
          face(p(west,0),p(east,0),p(east,H),p(west,H),dye(ink,glass,.32));
          for(let i=1;i<=levels;i++){
             const q=i*n;
             edge(p(west,q,.09),p(east,q,.09),1.22,stone,plain);
             edge(p(west,q-1.228,.09),p(east,q-1.228,.09),.086,light,lamp)
          }
          return
       }
       for(const e of guard)gate(p,ang,e);
       for(let k=0;k<levels;k++){
          let x=west;
          for(const e of guard){
             if(e.floor!==k)continue;
             const a=e.offset-e.width/2,b=e.offset+e.width/2;
             if(a>x+.02)section(x,a,k);
             x=max(x,b)
          }
          if(x<east-.02)section(x,east,k)
       }
       function section(l,r,k){
          const B=k*n,A=(k+1)*n;
          const ideal=key==='east'||key==='south'?3.92:
             key==='resort'||key==='garden'||key==='hearth'||key==='pier'?8.56:
             key==='aero'||key==='river'||key==='lodge'?5.02:6.22;
          const count=max(1,Math.round((r-l)/ideal)),span=(r-l)/count;
          const sheet=(u,v,y,h,d,colour,t=alloy)=>face(p(u,B+y,d),p(v,B+y,d),p(v,B+h,d),p(u,B+h,d),colour,t);
          if(main){
             sheet(l,r,.08,5.968,.017,glass,outsideGlass);
             sheet(l,r,0,.152,.031,ink);
             sheet(l,r,5.939,n,.033,ink);
             face(p(l,A-.06,-.13),p(r,A-.06,-.13),p(r,A-.06,.31),p(l,A-.06,.31),stone,marble);
             sheet(l,r,5.984,6.061,.048,light,lamp);
             for(let j=0;j<=count;j++){
                const x=clamp(l+j*span,l+.016,r-.016);
                sheet(max(l,x-.068),min(r,x+.068),.011,6.217,.061,metal)
             }
          }
          if(span<.6)return;
          for(let j=0;j<count;j++){
             const x=l+j*span,center=x+span/2,h=hash(floor(center*37)+k*223,index*19+sideID*571);
             const u=(f,y,d=.1)=>p(x+span*f,B+y,d);
             const tile=(a,b,y,z,d,c,t=alloy)=>sheet(x+a*span,x+b*span,y,z,d,c,t);
             const line=(a,b,w,c,t=alloy)=>edge(a,b,w,c,t);
             const sling=(a,b,d,c,t=alloy)=>ribbon(a,b,horizontal?d:0,0,horizontal?0:d,c,t);
             const ridge=(a,b,w,c,t=alloy)=>{
                const offset=v=>[v[0],v[1]-w,v[2]];
                const toward=v=>[v[0]-(xc?normal:0)*w,v[1],v[2]-(zc?normal:0)*w];
                face(a,b,offset(b),offset(a),c,t);face(a,b,toward(b),toward(a),c,t)
             };
             const fin=(f,w,depth,c,t=alloy)=>{
                tile(f,f+w,.046,6.312,depth,c,t);
                face(u(f,.046,.066),u(f,.046,depth),u(f,6.312,depth),u(f,6.312,.066),c,t)
             };
             const sill=(y,a,b,w,c,t=alloy)=>{
                face(u(0,y,a),u(0,y,b),u(1,y,b),u(1,y,a),c,t);
                tile(0,1,y-w,y,b,c,t)
             };
             const garden=(a,b,y,d,deep=false)=>{
                const f=(t,q)=>u(mix(a,b,t),y+q,d);
                const leaf=dye(leaves,0xa8b85a,h*.41),dark=dye(ink,leaves,.49);
                face(f(0,0),f(.02,.231),f(.49,.39+h*.32),f(.56,0),leaf,plain);
                face(f(.34,0),f(.58,.21),f(.94,.39),f(1,0),dark,plain);
                if(deep){
                   tri(f(.26,.114),f(.327,-.29-h*.81),f(.422,.14),leaf,plain);
                   tri(f(.71,.061),f(.806,-.56),f(.91,.173),dark,plain)
                }
             };
             const arch=(height,width,d,c,t=marble)=>{
                for(let l=0;l<6;l++){
                   const pt=(i,r)=>u(.5-.5*r*cos(PI*i/6),5.76-height+height*r*sin(PI*i/6),d);
                   face(pt(l,1),pt(l+1,1),pt(l+1,1-width),pt(l,1-width),c,t)
                }
             };
             const circle=(X,Y,R,d,c,t=alloy,steps=8)=>{
                const pt=i=>u(X+R*cos(tau*i/steps)/span,Y+R*sin(tau*i/steps),d);
                for(let i=1;i<steps-1;i+=2)face(pt(0),pt(i),pt(i+1),pt((i+2)%steps),c,t)
             };
             if(high){
                // Recessed mullions seen from both sides of a shop window.
                const top=5.94,half=.042;
                const X=x+span*.5;
                sheet(X-half,X+half,.13,top,.067,metal);
                sheet(x,x+span,3.704,3.754,.058,metal);
                if(h>.54)sheet(x,x+span,.273,.298,.047,brass);
                if(!k||h>.64){
                   face(u(.5,.171,-.064),u(.5,top,-.064),u(.5,top,.081),u(.5,.171,.081),ink,alloy);
                   tile(.023,.034,.36,5.767,.074,light,lamp)
                }
                continue
             }
             switch(key){
               case 'step':{ // a deep continuous alabaster band swelling towards the river
                  const v=f=>.55+.46*sin((x+span*f)*.059+k*.98+sideID*1.19);
                  const a=v(0),b=v(1),A=u(0,6.386-a*.28,.644+1.66*a),B=u(1,6.386-b*.28,.644+1.66*b);
                  ridge(A,B,.74,pearl,marble);
                  edge(move(A,0,-.744,0),move(B,0,-.744,0),.081,light,lamp);
                  face(move(A,0,-.828,0),move(B,0,-.828,0),u(1,4.702+b*.37),u(0,4.702+a*.37),stone,plain);
                  face(A,B,u(1,n),u(0,n),pearl,plain);
                  tile(0,.038,.116,5.01,.168,metal);
                  break
               }
               case 'bay':{ // a promenade under a double layer of bronze shrouds
                  const upper=.89+1.06*(1-abs(center/L)*1.51);
                  sill(6.372,.088,upper,.52,stone,marble);
                  tile(0,1,5.848,5.934,upper+.011,light,lamp);
                  for(const q of [.081,.92]){
                     const a=u(q,.13,.24),b=u(q,5.858,upper-.09);
                     sling(a,b,q<.21?.162:-.162,metal);
                     face(a,u(q,.13,.086),u(q,5.858,.086),b,brass,alloy)
                  }
                  line(u(.096,.39,.246),u(.903,5.728,upper-.147),.092,brass);
                  break
               }
               case 'aero':{ // rows of bifurcating structural feathers
                  const ft=u(.5,.038,.225),A=u(0,6.362,1.47),B=u(1,6.362,1.47);
                  tri(ft,u(.434,2.068,.645),A,stone,plain);
                  tri(ft,u(.566,2.068,.645),B,stone,plain);
                  for(const a of [A,B]){
                     sling(ft,a,a===A?.315:-.315,pearl,marble);
                     line(ft,a,.105,light,lamp)
                  }
                  face(A,B,u(1,6.389),u(0,6.389),metal,alloy);
                  tile(.438,.562,.053,.91,.276,pearl);
                  break
               }
               case 'work':{ // brick piers, the dark arris of a warehouse truss
                  fin(.0,.14,.66,accent,marble);
                  tile(.14,1,4.901,6.398,.548,dye(accent,wood,h*.41),marble);
                  tile(0,1,5.816,6.031,.731,ink);
                  tile(.16,.98,4.857,4.943,.557,light,lamp);
                  const left=u(.16,.367,.29),right=u(.978,.367,.29),apex=u(.57,4.854,.475);
                  line(left,apex,.257,ink);line(apex,right,.257,ink);
                  tile(.171,.982,2.322,2.441,.235,ink);
                  tile(.535,.598,.174,4.88,.236,ink);
                  break
               }
               case 'river':{ // deep stone portals, narrow bronze filigree and loggias
                  fin(0,.166,.86,stone,marble);
                  tile(.129,.16,.097,6.31,.89,brass);
                  tile(.194,.216,.132,6.12,.243,metal);
                  sill(6.358,.081,1.136,.88,stone,marble);
                  tile(0,1,5.443,5.522,1.149,light,lamp);
                  tile(.203,.96,.091,.736,.22,metal);
                  if(k&&(j+k+sideID)%3===1)garden(.1,.97,6.351,1.163,true);
                  for(const sign of both)line(u(.573,4.087,.34),u(.57+sign*.364,5.436,.34),.124,brass);
                  break
               }
               case 'east':{ // full-height pleated silk, two facets per pleat
                  const a=.28+1.51*pow(sin((k+1)/levels*PI*.5),2);
                  const b=.28+1.51*pow(sin(k/levels*PI*.5),2);
                  const lower=u(.5,0,b),upper=u(.5,n,a);
                  face(u(0,0),lower,upper,u(0,n),0xb8ede1,pane);
                  face(u(1,0),lower,upper,u(1,n),accent,pane);
                  sling(lower,upper,.116,metal);
                  for(const q of [0,1]){
                     line(u(q,6.37),upper,.27,brass);
                     line(u(q,.293),move(lower,0,.293,0),.054,light,lamp)
                  }
                  break
               }
               case 'south':{ // bands of open shelves with uneven book spines
                  sill(6.34,.05,1.39,.588,wood,oak);
                  tile(0,1,5.721,5.786,1.406,light,lamp);
                  const a=hash(13*j+index+9*k,53+sideID);
                  for(let i=0;i<3;i++){
                     const f=.05+i*.317,b=.57+.71*hash(j+i*23,k+index*43);
                     const c=[metal,accent,stone,wood,0x81703e,ink][floor((h*19+a*11+i*3.41)%6)];
                     const y=(i+k)%3===1?2.167:.13;
                     tile(f,f+.143,y,5.719,b,c,oak);
                     tile(f,f+.143,5.214,5.302,b+.009,brass)
                  }
                  break
               }
               case 'pier':{ // overlapping pearl scales
                  const y=4.724+.941*sin((center/L+1)*tau*2+index+k*.25);
                  const tip=u(.5,y-1.516,1.521),lid=u(.5,6.356,.289);
                  for(const q of [0,1]){
                     const a=u(q,6.351,.228),b=u(q,y,.37);
                     face(lid,a,b,tip,q?pearl:dye(stone,metal,.21),plain);
                     line(b,tip,.089,light,lamp);
                     line(a,tip,.126,metal)
                  }
                  tile(.47,.53,.134,1.336,.298,sea);
                  break
               }
               case 'arts':{ // cut stone strata traversed by a crystalline glass fault
                  const w=f=>.91+3.43*(.5+.5*sin((x+span*f)/L*3*PI-k*.58+sideID));
                  const a=w(0),b=w(1),X=u(0,a,.54),Y=u(1,b,.54);
                  const C=u(.53,.5*(a+b)+.613,1.727);
                  const rock=t=>dye(dye(stone,accent,t),ink,h*.25);
                  face(u(0,.008,.54),X,Y,u(1,.008,.54),rock(.53*h),marble);
                  face(u(0,6.393,.54),move(X,0,1.58,0),move(Y,0,1.58,0),u(1,6.393,.54),rock(.5-.33*h),marble);
                  tri(X,Y,C,glass,pane);
                  tri(X,move(X,0,1.58,0),C,sea,pane);
                  tri(move(X,0,1.58,0),move(Y,0,1.58,0),C,pearl,pane);
                  tri(Y,move(Y,0,1.58,0),C,accent,pane);
                  line(X,C,.103,light,lamp);line(C,move(Y,0,1.58,0),.13,brass);
                  break
               }
               case 'reef':{ // tropical colonnade with a coral soffit
                  sill(6.357,.082,2.02,.616,stone,marble);
                  tile(0,1,5.598,5.745,1.91,accent);
                  fin(.042,.102,.586,pearl,marble);
                  const A=u(.09,3.736,.573),B=u(.472,5.605,1.846);
                  sling(A,B,.341,wood,oak);
                  line(u(.099,3.35,.529),u(.951,5.616,1.698),.098,light,lamp);
                  if(h>.18)garden(.16,.941,6.331,2.053,true);
                  break
               }
               case 'grove':{ // a meandering planted rock ledge
                  const d=f=>1.216+1.046*cos((x+span*f)*.104+k*.731+sideID);
                  const a=d(0),b=d(1),A=u(0,6.352,a),B=u(1,6.352,b);
                  line(A,B,.79,dye(stone,wood,.39),marble);
                  line(move(A,0,-.805,0),move(B,0,-.805,0),.102,light,lamp);
                  face(u(0,5.407),u(1,5.407),move(B,0,-.91,0),move(A,0,-.91,0),wood,oak);
                  face(u(0,6.356),u(1,6.356),B,A,leaves,plain);
                  garden(0,1,6.359,max(a,b)+.024,true);
                  if(h>.513)garden(.091,.659,6.265,max(a,b)+.076,true);
                  fin(0,.068,.214,wood,oak);
                  break
               }
               case 'lake':{ // triangular steel-and-glass diagrid
                  const A=u(.5,6.368,.462),B=u(.5,.031,.462);
                  for(const j of [0,1]){
                     const p=u(j,3.2,1.026);
                     line(B,p,.172,pearl);line(p,A,.172,pearl);
                     tri(A,p,B,j?glass:sea,pane);
                     line(u(j,.131,.1),B,.072,light,lamp)
                  }
                  break
               }
               case 'jade':{ // diagonal garden ribbons on an upward spiral
                  const a=(j+sideID+k+index)%5,b=(a+1)%5;
                  const lo=a*1.06+.753,hi=b*1.06+.753;
                  const A=u(0,lo,1.43),B=u(1,hi,1.43);
                  ridge(A,B,.413,stone,marble);
                  line(move(A,0,-.451,0),move(B,0,-.451,0),.08,light,lamp);
                  face(u(0,lo),u(1,hi),B,A,leaves,plain);
                  if(b)garden(.24,.88,(lo+hi)*.5,1.471,true);
                  fin(.01,.061,.28,metal);
                  tile(.078,.149,.34,6.38,.139,accent);
                  break
               }
               case 'head':{ // discs set into a rounded ultramarine coat
                  const R=min(span*.199,1.241),d=.351+sin((k+.5)/levels*PI)*1.427;
                  const a=u(0,0,d),b=u(1,0,d);
                  face(a,b,move(b,0,n,0),move(a,0,n,0),dye(ink,accent,.31+h*.41),plain);
                  for(let i=0;i<4;i++){
                     const u0=.254+.49*(i%2),y=i<2?1.575:4.765;
                     circle(u0,y,R,d+.041,i===2&&h>.71?light:metal,i===2&&h>.71?lamp:alloy)
                  }
                  break
               }
               case 'north':{ // noren panels underneath thin, deep eaves
                  sill(6.363,.076,1.875,.28,metal);
                  tile(0,1,6.076,6.143,1.897,light,lamp);
                  for(let i=0;i<3;i++){
                     const f=i/3,a=u(f+.013,6.048,.634),b=u(f+.317,6.048,.634);
                     const y=1.003+1.81*hash(i+sideID*3,j+k*23);
                     const c=u(f+.322,y,1.068+i*.212),d=u(f+.011,y,1.019+i*.233);
                     face(a,b,c,d,h>.56?stone:dye(accent,pearl,i*.194),marble);
                     line(c,d,.088,brass)
                  }
                  break
               }
               case 'fruit':{ // a scalloped balcony and a fan of coloured glass
                  sill(6.358,.084,.793,.536,stone,marble);
                  arch(2.791,.154,.934,brass,alloy);
                  for(let i=0;i<4;i++){
                     const f=t=>u(.5-.406*cos(PI*t/4),2.967+2.258*sin(PI*t/4),.38);
                     tri(u(.5,2.958,.354),f(i),f(i+1),[accent,glass,metal,light][i],pane)
                  }
                  fin(.024,.078,.575,metal);
                  tile(.036,.317,.783,.879,.453,light,lamp);
                  break
               }
               case 'woods':{ // crossed laminations and a timber canopy
                  sill(6.341,.067,1.646,.732,wood,oak);
                  const F=u(.5,.043,.448),U=u(.5,2.041,.561);
                  for(let j of [0,1]){
                     const A=u(j,5.611,1.373);
                     sling(F,A,j?-.334:.334,wood,oak);
                     sling(U,A,j?-.193:.193,stone,oak);
                     line(A,u(.5,5.588,1.392),.095,light,lamp)
                  }
                  break
               }
               case 'riverbend':{ // tiled shop eaves and cinnabar columns
                  tile(0,1,5.01,6.396,.142,pearl,marble);
                  face(u(0,5.838,.193),u(1,5.838,.193),u(1,4.953,1.699),u(0,4.953,1.699),ink,plain);
                  tile(0,1,4.738,4.953,1.702,ink);
                  tile(0,1,4.675,4.741,1.708,light,lamp);
                  fin(.032,.081,.55,accent,oak);
                  tile(.124,.935,.158,.848,.141,stone,marble);
                  tile(.285,.31,.91,4.93,.177,wood,oak);
                  tile(.665,.69,.91,4.93,.177,wood,oak);
                  break
               }
               case 'falls':{ // colour-coded red compression trusses
                  sill(6.286,.161,1.016,.457,stone);
                  const A=u(.052,0,1.041),B=u(.94,6.336,1.041);
                  ridge(A,B,.429,accent);
                  ridge(u(.963,0,1.053),u(.046,6.337,1.053),.243,accent);
                  circle(.5,3.132,min(.4,span*.18),1.313,brass);
                  tile(0,1,5.608,5.682,.872,light,lamp);
                  break
               }
               case 'garden':{ // terraced sandstone scored by gold slots
                  const a=h*.931+.345;
                  for(let i=0;i<3;i++){
                     const y=1.168+i*1.499,d=.643+(2-i)*.506;
                     tile(.018,.983,y,y+a,d,dye(accent,stone,h*.4+.09*i),marble);
                     tile(.021,.979,y-.063,y,d,light,lamp);
                     face(u(.018,y+a,d),u(.983,y+a,d),u(.983,y+a),u(.018,y+a),metal,alloy)
                  }
                  break
               }
               case 'resort':{ // convex overlapping glass sails
                  const top=h>.24?6.25:5.717;
                  const curve=t=>.32+1.765*sin(PI*t);
                  for(let i=0;i<4;i++){
                     const a=i/4,b=(i+1)/4;
                     const left=u(a,.211+.836*a,curve(a)),right=u(b,.211+.836*b,curve(b));
                     face(left,right,u(b,top-.356*b,curve(b)),u(a,top-.356*a,curve(a)),i===1?pearl:glass,pane);
                     line(left,right,.115,light,lamp)
                  }
                  sling(u(.987,.973,.37),u(.984,top-.354,.37),-.129,accent);
                  break
               }
               case 'sail':{ // triangular light panels above the harbour
                  const A=u(.063,.308,.379),B=u(.958,5.925,.568),C=u(.381,2.683,1.683);
                  tri(A,C,u(.069,5.877,.441),h>.331?stone:accent,alloy);
                  tri(B,C,u(.942,.43,.452),h>.65?glass:sea,alloy);
                  line(A,C,.124,light,lamp);line(C,B,.122,light,lamp);
                  tile(0,1,6.022,6.326,.253,stone);
                  break
               }
               case 'quiet':{ // narrow rising bands in low concrete frames
                  tile(0,1,5.346,6.358,.31,stone,marble);
                  fin(.016,.171,.487,stone,marble);
                  const t=f=>3.311+1.676*sin((x+span*f)*.041+k*.703);
                  const a=u(0,t(0),.635),b=u(1,t(1),.635);
                  ridge(a,b,.592,wood,oak);
                  line(move(a,0,-.59,0),move(b,0,-.59,0),.068,light,lamp);
                  tile(.475,.543,.129,5.314,.259,accent);
                  break
               }
               case 'hearth':{ // a stone arcade, recessed arched lights and keystones
                  fin(0,.114,.765,stone,marble);
                  fin(.873,.127,.765,stone,marble);
                  arch(2.692,.194,.873,stone);
                  tile(.454,.546,5.028,5.951,.931,brass);
                  tile(0,1,5.743,6.355,.861,pearl,marble);
                  tile(0,1,5.796,5.884,.883,light,lamp);
                  tile(.148,.859,2.683,2.843,.345,metal);
                  break
               }
               case 'seaside':{ // alternating concave and projecting fired-clay tiles
                  for(let j=0;j<3;j++){
                     const a=j/3,b=(j+1)/3;
                     const x=u(a+.018,.281,.273),y=u(b-.018,.281,.81+h*.69);
                     const c=dye(accent,stone,.078+j*.089+h*.13);
                     face(x,y,move(y,0,5.761,0),move(x,0,5.761,0),c,marble);
                     line(move(x,0,5.768,0),move(y,0,5.768,0),.134,light,lamp)
                  }
                  break
               }
               case 'forest':{ // two-faced metal shingles patterned after a fiddlehead
                  for(let i=0;i<2;i++){
                     const a=3.126*i;
                     const lo=u(.5,a+.114,1.02+h*.642),hi=u(.5,a+3.364,.358);
                     tri(lo,u(.011,a+2.747,.256),hi,dye(stone,metal,h*.99),alloy);
                     tri(lo,u(.989,a+2.747,.256),hi,dye(glass,leaves,h*.49),alloy);
                     line(lo,u(.989,a+2.747,.256),.105,light,lamp)
                  }
                  break
               }
               case 'red':{ // round apertures within a split solid frame
                  const R=min(span*.394,1.576+h*.659),X=.5,Y=3.16;
                  const pt=i=>u(X+R*cos(tau*i/12)/span,Y+R*sin(tau*i/12),.713);
                  const rim=i=>{
                     const a=tau*i/12,r=.5/max(abs(cos(a)),abs(sin(a)));
                     return u(.5+r*cos(a),3.196+n*r*sin(a),.734)
                  };
                  for(let i=0;i<12;i++){
                     face(pt(i),rim(i),rim(i+1),pt(i+1),h>.37?stone:accent,marble);
                     if(i%2===0)line(pt(i),pt(i+1),.131,light,lamp)
                  }
                  break
               }
               case 'lodge':{ // triangular glazed enclosure below a mountain ridge
                  const C=u(.5,5.773,1.332),A=u(.028,.051,.164),B=u(.975,.051,.164);
                  tri(A,B,C,sea,pane);
                  for(const v of [A,B])ridge(v,C,.273,metal);
                  tile(.046,.935,.51,.669,.342,light,lamp);
                  fin(.017,.072,.533,wood,oak);
                  break
               }
             }
          }
       }
    }
    const wave=(x,k=1)=>.5+.5*cos(k*tau*x);
    const peak=(x,u,w)=>Math.exp(-(((x-u)/w)**2));
    const mottle=(x,k=1)=>abs((x*k-floor(x*k))-.5)*2;
    function cornice(x,z){
       const a=.5+.5*x,b=.5+.5*z,
          f=sin(PI*a),v=sin(PI*b),j=.17*index,
          phase=x*.37-z*.21+j;
       // Height expressed in units of the building's shorter span.
       switch(key){
          case 'step':return [.26+.36*wave(phase)+.16*sin(3*x+z),1.32+.97*wave(phase)];
          case 'bay':return [.16+.73*f+.39*v,1.76];
          case 'aero':return [.12+1.418*f*(.54+.46*a)+.34*v,1.176+2.6*f];
          case 'work':return [.19+.91*peak(x,z*.16,.267)+.42*v,.84+1.41*f];
          case 'river':return [.196+.146*floor(3.789*wave(phase)),1.31];
          case 'east':return [.378+.32*x*z+.54*f+.83*v,1.25+f*.946];
          case 'south':return [.17+.47*abs(x+.34*z)+.48*v,1.86];
          case 'pier':return [.176+.971*(f+.39*v)*wave(.5*z-.38*x+j+.45),1.586+.97*wave(phase)];
          case 'arts':return [.128+.614*mottle(x*.971+z*.693+j)+.38*mottle(x*.441-z*.829),.824+1.316*mottle(phase)];
          case 'reef':return [.174+.346*wave(x*1.5+z*.5),2.287];
          case 'grove':return [.277+.376*wave(phase)+.149*wave(x-.182*z),1.878+.817*wave(x+z*.5+j)];
          case 'lake':return [.122+.627*(f+v),1.211];
          case 'jade':return [.198+.668*wave(phase)+.164*wave(x*.78-z*.5+j),1.826];
          case 'head':return [.318+.41*f+.493*v,1.981+1.013*f];
          case 'north':return [.212+.07*z+.17*f+.121*v,2.45];
          case 'fruit':return [.29+.31*wave(1.86*x+.92*z)+.514*peak(x,.026,.372),1.095];
          case 'woods':return [.118+.917*wave(.726*x+.321*z)*(.6+.39*f),1.718+1.127*v];
          case 'riverbend':return [.093+.438*(x*z)**4,2.36];
          case 'falls':return [.164+.922*wave(x*.786+z*.243)*f+.32*v,1.375];
          case 'garden':return [.097+.096*floor(5*wave(.486*x-.227*z)),1.479];
          case 'resort':return [.213+.566*wave(x+z*.418+j)+.33*wave(phase),1.478+1.231*wave(phase)];
          case 'sail':return [.159+.783*(1-x*z)*.61+.626*f*a,1.889+.854*v];
          case 'quiet':return [.156+.194*a+.112*b,.961];
          case 'hearth':return [.24+.271*peak(x,0,.314)+.146*peak(z,0,.297),1.431];
          case 'seaside':return [.246+.541*mottle(.736*x+.68*z),1.283];
          case 'forest':return [.172+.783*wave(x*.371-z*.61+j)+.171*wave(phase),1.347+1.01*wave(phase)];
          case 'red':return [.155+.093*floor(8*a*b),1.717];
          case 'lodge':return [.183+.817*(1-abs(x))+.497*(1-abs(z)),1.132]
       }
    }
    // The whole roof is one lofted surface. The origins of all openings
    // stay at their surveyed positions, including the last short outer bay.
    const leafy=['river','grove','jade','red','garden','reef','quiet'].includes(key);
    const truss=['aero','bay','sail','lake','lodge','falls','east'].includes(key);
    const slate=key==='work'||key==='riverbend'||key==='hearth';
    const deepRoof=['work','woods','riverbend','north','south','seaside','head'].includes(key);
    const ridgeTint=slate?ink:key==='forest'?metal:key==='head'?accent:key==='garden'?accent:leafy?dye(stone,leaves,.39):stone;
    const heightUnit=min(24.5,min(W,D)*.249)*(index?.65+.069*(index%3):1);
    const canopyBase=.234;
    function roofProfile(x,z){
       const f=1-x*x,v=1-z*z,t=.17*index;
       const bend=wave(.384*x+.291*z+t);
       switch(key){
          case 'step':return .082+.68*peak(z,.41*sin(PI*x+t),.47)+.51*peak(x,.29*cos(PI*z+t),.54);
          case 'bay':return .138+1.04*sqrt(max(0,1-z*z))*(1-.29*x*x);
          case 'aero':return .071+.323*f+1.242*pow(abs(z),1.32)*f*(.94-.41*x);
          case 'work':return .17+.336*(1-abs(z))+.978*peak(x,.29*z,.254);
          case 'river':return .138+.267*floor(4*max(0,1-hypot(x-.269,z+.134)*.807));
          case 'east':return .102+.47*bend+.527*(1+sin(tau*(x-.273*z+t)))*v;
          case 'south':return .121+.632*abs(x+.216*z)*(.631+.34*v)+.347*abs(sin(tau*x));
          case 'pier':return .095+1.22*max(peak(x,.412*z-.34,.369)*peak(z,.32,.91),peak(x,.354*z+.49,.361)*peak(z,-.33,.748));
          case 'arts':return .069+.873*max(0,1-abs(z-.39*x))+.341*mottle(x*.88+z*.68+t);
          case 'reef':return .16+.423*wave(.783*x-.19*z+t)*v+.32*peak(z,-.34,.41);
          case 'grove':return .089+.178*floor(4.872*(1-abs(z-.16*sin(x*PI)))*(.79+.22*x));
          case 'lake':return .065+.893*sin(min(1,hypot(x*.72,z*.82))*PI);
          case 'jade':return .156+.476*bend+.25*cos(PI*z)+.24*wave(x+z+t);
          case 'head':return .171+.609*sqrt(max(0,v*f))+.52*peak(x,.476,.293)*v;
          case 'north':return .074+.219*(x+1)+.179*mottle(x*.996-z*.471+t);
          case 'fruit':return .187+.71*sqrt(max(0,v*f))+.214*wave(2*x-.128*z);
          case 'woods':return .061+.94*sqrt(max(0,v))*(.621+.52*sin(PI*x+z+t))+.157*f;
          case 'riverbend':return .068+.463*(1-abs(z))+.118*abs(x*z)**4;
          case 'falls':return .098+.581*(1-abs(x))+.684*wave(.873*x+.16+t)*(1-abs(z));
          case 'garden':return .137+.142*floor(4.72*wave(.354*x-.413*z+t));
          case 'resort':return .164+.792*wave(x+z*.281+t)*(.214+.61*v)+.27*f;
          case 'sail':return .056+1.23*max(0,1-abs(x*.78+z*.72+t))*(.462+.62*abs(z));
          case 'quiet':return .047+.103*(1+x)+.085*(1-z);
          case 'hearth':return .107+.744*sqrt(max(0,1-min(abs(x*1.657),abs(z*1.438))**2));
          case 'seaside':return .112+.58*mottle(x+z*.461+t)*(.5+.5*v);
          case 'forest':return .144+.784*peak(z,.418*sin(PI*x+t),.584)+.311*wave(x*.471-z*.561+t);
          case 'red':return .077+.137*floor(6*(1+x)*.5*(1-z)*.5);
          case 'lodge':return .111+1.44*max(0,1-max(abs(x-.096*z),abs(.221*x+z)))
       }
    }
    const cuts=holes.map(({x,z,rx,rz},i)=>{
       const v=clamp(roofProfile(x*2/W,z*2/D),.143,1.08);
       return {x,z,rx:rx+.223,rz:rz+.223,
          h:canopyBase+heightUnit*v*(i?.209:.313)}
    });
    const rounded=key==='step'||key==='lake'||key==='head'||key==='grove'||key==='pier'||key==='resort'||key==='jade'||key==='forest'||key==='reef';
    const bold=key==='aero'||key==='work'||key==='arts'||key==='sail'||key==='east';
    const cornerLimit=min(min(W,D)*.42,...cuts.map(c=>max(W/2-abs(c.x)-c.rx,D/2-abs(c.z)-c.rz)-.12));
    // The upper garden and setbacks are surveyed from the actual light
    // wells. A shallow wing with a narrow end still has a true continuous
    // opening. Long halls can pull the enclosure back by up to 15 m.
    const landscape=key!=='step'&&!ctx.onlyArt;
    const coastTree=['bay','east','pier','reef','sail','jade'].includes(key);
    const conifers=['woods','quiet','lodge','forest','north'].includes(key);
    const flowerTree=['fruit','red','riverbend','resort','garden'].includes(key);
    const deepGarden=leafy||flowerTree||key==='forest'||key==='woods';
    const angular=key==='work'||key==='arts'||key==='lodge'||key==='seaside';
    const wideGarden=key==='pier'||key==='grove'||key==='lake'||key==='jade'||key==='forest'||key==='reef';
    const gardenStone=dye(stone,ink,key==='head'||slate?.298:.09);
    const topsoil=dye(0x49704b,accent,.074);
    const springGreen=coastTree?0x699849:flowerTree?0x79934f:conifers?0x417765:0x608d54;
    const summerGreen=coastTree?0x21664f:flowerTree?0x396843:conifers?0x1a4b44:0x21523d;
    const limit=(xaxis,dir)=>{
       const r=(xaxis?W:D)/2;
       return max(.1,min(r*.413,wideGarden?18.3:deepGarden?17.1:14.2,
          ...cuts.map(c=>r-(xaxis?c.x:c.z)*dir-(xaxis?c.rx:c.rz)-1.26)))
    };
    const buffers=[limit(true,-1),limit(true,1),limit(false,-1),limit(false,1)];
    // A different planted edge follows the long axis of each complex.
    // The same function controls the gallery projection below and the
    // setback above. Corners are evaluated from the same x,z coordinates.
    function contours(X,Z){
       const x=W>D?X:Z,z=W>D?Z:X,t=index*.27;
       switch(key){
          case 'bay':return wave(x*.57+z*.216+t);
          case 'aero':return (1-x*x)*(.5+.42*z);
          case 'work':return peak(x,z*.157,.49);
          case 'river':return wave(x*.43-z*.46+t);
          case 'east':return .63*wave(x*.602+z*.19+t)+.37*wave(z*.71+t);
          case 'south':return abs(x*.71+z*.29);
          case 'pier':return max(peak(x,.413*z-.29,.347),peak(x,.476*z+.35,.438));
          case 'arts':return mottle(x*.73+z*.58+t);
          case 'reef':return .44+.296*sin(x*2.37+z*1.218+t)+.181*sin(z*4.81);
          case 'grove':return .52+.43*sin(PI*x+.96*z+t);
          case 'lake':return .57+.429*cos(x*PI-z*PI+t);
          case 'jade':return .5+.49*sin(2.73*x+.849*cos(PI*z)+t);
          case 'head':return .69*(1-x*x)+.31*(1-z*z);
          case 'north':return .79*wave(x*.55+t)+.21*(1-z*z);
          case 'fruit':return wave(x*1.238+z*.526);
          case 'woods':return .52+.46*sin(3.58*x+1.65*z-t);
          case 'riverbend':return .27+.68*abs(x*z);
          case 'falls':return .137+.763*wave(x*.727+z*.165+t);
          case 'garden':return .174+.198*floor(4*wave(x*.48-z*.33+t));
          case 'resort':return .496+.41*sin(5.49*x+1.453*z+t);
          case 'sail':return .68*peak(x,-.51*z,.63)+.32*(1-z*z);
          case 'quiet':return .43+.26*x-.24*z;
          case 'hearth':return .684*peak(x,0,.331)+.316*peak(z,0,.391);
          case 'seaside':return mottle(.579*x-.314*z+t);
          case 'forest':return .49+.481*cos(3.715*x+2.63*z+t);
          case 'red':return .451+.271*x+.178*z;
          case 'lodge':return .69*(1-abs(x))+.31*(1-abs(z));
          default:return .5
       }
    }
    const clearances=roundedWall?radii.map((r,i)=>{
       const sx=i===0||i===3?-1:1,sz=i<2?-1:1;
       return min(r-.17,max(.073*r,...cuts.map(c=>{
          const dx=sx*c.x+c.rx-W/2+r,dz=sz*c.z+c.rz-D/2+r;
          return dx>0&&dz>0?hypot(dx,dz)+.317:0
       })))
    }):[];
    function retreat(X,Z){
       if(!landscape)return [X,Z];
       // First round just the unoccupied corners. Then two successive
       // monotone maps compress the east/west and north/south edge bays.
       // No shared corner goes through its adjacent column.
       const turn=quarter(X,Z);
       const R=roundedWall?radii[turn]:max(0,min(cornerLimit,wideGarden?24:17))*(angular?.723:1);
       const dx=max(0,abs(X)-W/2+R),dz=max(0,abs(Z)-D/2+R);
       if(dx>.0001&&dz>.0001){
          const r=hypot(dx,dz),free=clearances[turn]||0;
          if(r>free){
             const reach=R*r/max(dx,dz);
             const radius=roundedWall?chord(R,dx,dz):angular?R*r/(dx+dz):R;
             const t=mix(free,radius,(r-free)/(reach-free))/r;
             X-=Math.sign(X)*(1-t)*dx;Z-=Math.sign(Z)*(1-t)*dz
          }
       }
       const sx=Math.sign(X),sz=Math.sign(Z);
       const W0=buffers[sx>0?1:0],D0=buffers[sz>0?3:2];
       const bx=max(0,W0+abs(X)-W*.5),bz=max(0,D0+abs(Z)-D*.5);
       const fraction=wideGarden?.912:deepGarden?.849:.731;
       if(bx)X-=sx*bx*fraction*(.487+.513*contours(sx,Z*2/D));
       if(bz)Z-=sz*bz*fraction*(.487+.513*contours(X*2/W,sz));
       return [X,Z]
    }
    // The trees belong to their own planting beds. Use open palm fronds
    // on the southern esplanades, slim evergreens in the hills and small
    // flowering trees where a market court opens onto the street.
    function tree(p,r,seed){
       if(!main)return;
       const variety=coastTree?'palm':conifers?'cedar':flowerTree&&hash(seed,91)>.401?'blossom':'olive';
       GalleriaGarden10.canopy(g,m,p,r,seed,variety,dye(springGreen,0x92b975,.327))
    }
    function gardens(){
       if(!landscape)return;
       const {town}=ctx,ox=ctx.x||0,oz=ctx.z||0;
       const reserved=[];
       for(const b of town?.buildings||[]){
          if(abs(b.x-ox)>W*.5+36||abs(b.z-oz)>D*.5+36)continue;
          reserved.push([b.x-ox,b.z-oz,b.rx+1.617,b.rz+1.617,b.level?.at(-1)??1e4])
       }
       for(const b of [...(town?.civicSites||[]),town?.eastCourt]){
          if(!b||b.type==='oasis')continue;
          reserved.push([b.x-ox,b.z-oz,(b.rx||29)+1.84,(b.rz||24)+1.84,1e4])
       }
       const base=ctx.ys?.[1]??0;
       const stoneEdge=slate?dye(gardenStone,wood,.443):key==='head'?metal:angular?dye(gardenStone,metal,.471):pearl;
       const outerLimit=min(9.511,min(W,D)*.236);
       const sight=(x,z,y)=>{
          let d=1e3;
          for(const [u,v,w,h,H] of reserved){
             if(H<base+y-1.6)continue;
             d=min(d,hypot(max(0,abs(x-u)-w),max(0,abs(z-v)-h)))
          }
          return d
       };
       function bough(X,Z,k,door){
          const y=n*k+.013,scale=1-.642*k/levels;
          const s=contours(2*X/W,2*Z/D),swing=.483+.517*s;
          const a=streetEdge(X,Z);
          const free=sight(a?a[0]:X,a?a[1]:Z,y);
          const reach=min(free*.731,outerLimit*(wideGarden?1:deepGarden?.91:.824)*scale*swing)*door;
          if(a)return [a[0]+reach*a[2],y,a[1]+reach*a[3]];
          // A radius outside the rectangular slab rounds the projected
          // corner while keeping the old occupied volume behind the glass.
          const r=min(reach*(angular?.89:1.765),min(W,D)*.326);
          const x=max(0,abs(X)-W/2+r),z=max(0,abs(Z)-D/2+r);
          const f=(r+reach)/max(.00001,hypot(x,z))-1;
          return [X+Math.sign(X)*x*f,y,Z+Math.sign(Z)*z*f]
       }
       function run(side,L,normal,xc,zc,ang,id){
          const guards=doors.filter(e=>e.side===side);
          const horizontal=!xc,half=L*.5;
          const total=max(6,ceil(L/(index?9.9:8.32)));
          const baseLine=Array.from({length:total+1},(_,i)=>L*(i/total-.5));
          const knots=[...baseLine];
          // Split at the actual arc chords. Every cap and every sill
          // then meets the rounded edge of the same occupied floor.
          if(roundedWall){
             const [i,j]=endpoints[side];
             for(const [s,r] of [[-1,radii[i]],[1,radii[j]]]){
                for(let n=0;n<5;n++)knots.push(s*(half-r+r*Math.tan(PI*n/20)))
             }
          }
          for(const g of guards)for(const sign of both)for(const d of [1.316,6.31]){
             const t=g.offset+sign*(g.width*.5+d);
             if(t>1.246-half&&t<half-1.246)knots.push(t)
          }
          const stations=knots.sort((a,b)=>a-b).filter((v,i,all)=>!i||v-all[i-1]>.017);
          const isOuter=(t,k)=>guards.reduce((v,e)=>{
             if(k!==e.floor&&k!==e.floor+1)return v;
             const dx=abs(t-e.offset)-e.width*.5;
             return min(v,clamp((dx-1.316)/4.994,0,1))
          },1);
          function section(t,k){
             const x=horizontal?t:xc,z=horizontal?zc:t;
             const guard=isOuter(t,k);
             // Preserve joins on the short return even beside a bridge.
             const end=half-abs(t)<.001;
             const tip=bough(x,z,k,end?1:guard);
             const [a,b]=streetEdge(x,z)||[x,z];
             const plate=[a,tip[1],b];
             const [u,v]=k===levels?retreat(x,z):[a,b];
             const inner=[u,tip[1]+.018,v];
             const depth=hypot(tip[0]-a,tip[2]-b);
             const topDepth=hypot(tip[0]-u,tip[2]-v);
             return {tip,plate,inner,depth,topDepth,guard}
          }
          const down=(p,d)=>move(p,0,-d,0);
          function course(a,b,k,i,distant,collide){
             const roof=k===levels,gap=min(a.guard,b.guard);
             const A=a.tip,B=b.tip,U=a.plate,V=b.plate;
             const lip=max(a.depth,b.depth);
             const span=hypot(A[0]-B[0],A[2]-B[2]);
             if(span<.013)return;
             // Physical surfaces are independent from all visibility
             // ranges. A full bridge opening retains its original sill.
             // A grove continues across the corner without becoming a
             // uniform hedge in front of every shop window.
             const strip=.5+.5*sin(.031*(A[0]+B[0])+.024*(A[2]+B[2])+1.837*k+index*.611);
             const planted=gap>.839&&min(a.topDepth,b.topDepth)>1.643&&span>1.747&&
                (roof||strip<(wideGarden?.821:deepGarden?.684:.436));
             const wide=roof?min(a.topDepth,b.topDepth):min(a.depth,b.depth);
             const width=min(roof?3.123:1.927,wide*(roof?.313:.436));
             const bed=(q,u)=>{
                const p=mid(q.tip,roof?q.inner:q.plate,u*width/max(.01,roof?q.topDepth:q.depth));
                return [p[0],q.tip[1]+.461,p[2]]
             };
             const p=bed(a,.114),q=bed(b,.114),r=bed(b,1),s=bed(a,1);
             if(collide){
                if(lip>.004)ctx.roof(U,V,B,A,.328+.006*k);
                if(planted)ctx.roof(p,q,r,s,.463+.004*k);
                return
             }
             const rim=k===0?.719:k===levels?.663:.527;
             const seed=ctx.index*521+id*149+i*13+k*771;
             const token=hash(seed,343+id);
             if(distant){
                face(roof?a.inner:U,roof?b.inner:V,B,A,roof&&deepGarden?topsoil:stoneEdge);
                edge(A,B,rim,stoneEdge);
                if(roof)edge(down(A,-.821),down(B,-.821),.836,summerGreen);
                return
             }
             if(main){
                if(lip>.004){
                   face(U,V,B,A,gardenStone,marble);
                   face(down(U,.321),down(V,.321),down(B,rim),down(A,rim),dye(wood,gardenStone,.542),plain);
                   edge(A,B,rim,stoneEdge,plain);
                   edge(down(A,rim-.103),down(B,rim-.103),.093,metal,alloy);
                   edge(down(A,rim-.149),down(B,rim-.149),.036,light,lamp)
                }
                if(roof){
                   face(a.inner,b.inner,move(V,0,.012,0),move(U,0,.012,0),deepGarden?dye(topsoil,springGreen,.241):gardenStone,deepGarden?leafSkin:marble);
                   const f=mid(a.inner,U,.398),t=mid(b.inner,V,.398);
                   face(down(f,-.058),down(t,-.058),down(mid(b.inner,V,.732),-.058),down(mid(a.inner,U,.732),-.058),wood,oak)
                }
                if(planted){
                   face(p,q,r,s,dye(springGreen,summerGreen,.406),leafSkin);
                   edge(p,q,.466,topsoil,plain);edge(s,r,.471,topsoil,plain);
                   GalleriaGarden10.bed(g,p,q,s,seed,roof?1.638:1.237,flowerTree,
                      token>(wideGarden?.112:deepGarden?.272:.487))
                }
             }
             if(!planted)return;
             if(roof&&span>3.74&&wide>4.96&&token>(deepGarden?.149:.369)){
                const rr=mid(mid(p,s,.556),mid(q,r,.556),.319+token*.312);
                tree(rr,min(3.116,wide*.29,span*.329)*(1+.14*token),seed)
             }else if(!roof&&span>5.067&&wide>3.13&&token>(deepGarden?.493:.767)){
                const rr=mid(mid(p,s,.513),mid(q,r,.513),.443);
                tree(rr,min(1.417,wide*.306),seed)
             }
          }
          for(let k=0;k<=levels;k++){
             if(main||high||far&&ctx.roof){
                let a=section(stations[0],k);
                for(let i=1;i<stations.length;i++){
                   const b=section(stations[i],k);
                   course(a,b,k,i,false,far);
                   a=b
                }
             }
             if(far&&k===levels){
                const n=5;
                let a=section(-half,k);
                for(let i=1;i<=n;i++){
                   const b=section((i/n-.5)*L,k);
                   course(a,b,k,i,true,false);
                   a=b
                }
             }
          }
       }
       for(let i=0;i<sides.length;i++)run(...sides[i],i)
    }
    function loft(X,Z){
       const x=X*2/W,z=Z*2/D;
       const q=max(abs(x),abs(z)),[edgeHeight,lip]=cornice(x,z);
       const m=clamp((q-.65)/.35,0,1);
       let rise=mix(max(.056,roofProfile(x,z)),edgeHeight*.59,m*m*(3-2*m));
       const Y=canopyBase+heightUnit*rise;
       let y=Y,best=1;
       for(const h of cuts){
          const d=hypot(max(0,abs(X-h.x)-h.rx),max(0,abs(Z-h.z)-h.rz));
          const drop=d/min(22.4,min(W,D)*.163,max(12.7,h.rx*.79+h.rz*.541));
          if(drop<best){best=drop;y=mix(h.h,Y,drop*drop*(3-2*drop))}
       }
       const l=rounded?min(6.71,lip*2.486):bold?min(6.32,lip*1.698):lip;
       const R=max(0,cornerLimit)*(rounded?1:bold?.619:.222);
       const sx=max(0,abs(X)-W/2+R),sz=max(0,abs(Z)-D/2+R);
       const radius=rounded?hypot(sx,sz):sx+sz;
       const clip=radius>0?max(sx,sz)/radius:1;
       const corner=R?min(sx,sz)/R:0;
       const reach=l*(1-.526*corner);
       if(landscape){
          const [u,v]=retreat(X,Z);
          const lip=wideGarden?.693:.974;
          return [u+(abs(x)>.999999?x*lip:0),H+y*(1-.311*corner),v+(abs(z)>.999999?z*lip:0)]
       }
       return [X+Math.sign(X)*sx*(clip-1)+(abs(x)>.999999?x*reach:0),
               H+y*(1-.611*corner),
               Z+Math.sign(Z)*sz*(clip-1)+(abs(z)>.999999?z*reach:0)]
    }
    function cornices(a,b,x0,z0,x1,z1,i,distant){
       if(landscape){
          [x0,z0]=retreat(x0,z0);
          [x1,z1]=retreat(x1,z1)
       }
       if(distant){
          face([x0,H,z0],[x1,H,z1],b,a,truss?sea:slate?ink:stone,enamelRoof);
          return
       }
       const base=p=>[p[0],H+.13,p[2]];
       const A=base(a),B=base(b);
       const coat=truss?glass:key==='head'?accent:key==='work'||key==='seaside'?dye(accent,metal,.44):
          key==='north'||key==='south'?wood:stone;
       if(main){
          face([x0,H-.047,z0],[x1,H-.047,z1],B,A,metal,alloy);
          face(A,B,b,a,coat,truss||wideGarden||key==='fruit'||key==='resort'?outsideGlass:enamelRoof);
          beam(a,b,.178,key==='falls'?accent:metal);
          const shift=(v,X,Z)=>move(v,(v[0]-X)*.026,-.273,(v[2]-Z)*.026);
          edge(shift(a,x0,z0),shift(b,x1,z1),.113,light,lamp);
          if(truss){
             beam(A,a,key==='falls'?.456:.238,key==='falls'?accent:pearl);
             if(key==='lake'||key==='east'||key==='sail')beam(A,b,.194,metal);
             if(key==='aero'){
                const tip=move(a,1.92*a[0]/W,1.208+.239*(a[1]-H),1.96*a[2]/D);
                tri(A,tip,mid(a,b,.282),pearl,plain);
                beam(a,tip,.423,pearl)
             }
          }else if(leafy){
             const lightGreen=dye(leaves,0xa1b361,hash(i,37)*.721);
             const p=move(a,0,.37,0),q=move(b,0,.37,0);
             edge(p,q,.39,leaves,plain);
             const canopy=move(mid(p,q,.413),0,.33+.856*hash(i,17),0);
             tri(p,canopy,q,lightGreen,plain);
             if(i%2===0){
               const tip=move(mid(p,q,.334),.176*(a[0]-x0),-1.82,.176*(a[2]-z0));
               tri(p,tip,mid(p,q,.609),leaves,plain)
             }
          }else if(key==='arts'||key==='seaside'){
             const c=move(mid(a,B),.163*(a[0]-x0),0,.163*(a[2]-z0));
             tri(A,b,c,metal,alloy);tri(A,a,c,accent,marble)
          }else if(key==='step'||key==='pier'){
             edge(move(mid(A,a,.426),.06*(a[0]-x0),0,.06*(a[2]-z0)),
                 move(mid(B,b,.426),.06*(b[0]-x1),0,.06*(b[2]-z1)),.46,metal)
          }
       }else if(high){
          if(truss||deepRoof){
             for(let j=1;j<=3;j++){
                const k=j*.25;
                beam(mid(A,B,k),mid(a,b,k),.074,slate?metal:wood,truss?alloy:oak)
             }
          }else{
             edge(move(a,0,.131,0),move(b,0,.131,0),.102,brass)
          }
       }
    }
    // Additional mesh rows occur at the rims of skylights. The canopy and
    // the glazing therefore share the tilt and elevation along each seam.
    function cover(distant,collide=false){
       function stations(size,horizontal){
          if(distant)return Array.from({length:6},(_,i)=>size*(i/5-.5));
          const lines=[-size/2,size/2];
          for(const h of cuts)for(const s of both)lines.push(horizontal?h.x+s*h.rx:h.z+s*h.rz);
          const step=clamp(size/(index?11:16),5.3,16.6);
          for(let t=-size/2+step;t<size/2-step*.36;t+=step)if(!lines.some(p=>abs(t-p)<step*.327))lines.push(t);
          lines.sort((a,b)=>a-b);
          return lines.filter((a,i)=>!i||a-lines[i-1]>.001)
       }
       const U=stations(W,true),V=stations(D,false),nx=U.length-1,nz=V.length-1;
       const net=U.map(u=>V.map(v=>loft(u,v)));
       const glazed=truss||key==='step'||key==='pier'||key==='fruit';
       const baseTint=key==='work'?dye(ink,metal,.419):key==='seaside'?accent:
          key==='south'||key==='north'?wood:key==='arts'?dye(stone,metal,.632):
          key==='hearth'?dye(ink,glass,.228):key==='lodge'?sea:
          key==='lake'||key==='sail'||key==='east'?dye(glass,metal,.26):
          key==='fruit'?dye(stone,metal,.53):ridgeTint;
       function upper(i,j){
          const a=net[i][j],b=net[i+1][j],c=net[i+1][j+1],d=net[i][j+1];
          const u=(U[i]+U[i+1])*.5,v=(V[j]+V[j+1])*.5;
          if(!distant&&cuts.some(h=>abs(u-h.x)<h.rx&&abs(v-h.z)<h.rz))return;
          if(orbitPlan&&(main||collide))orbitPlan.push([a,b,c,d]);
          if(collide){
             ctx.roof(a,b,c,d,.238);return
          }
          const contour=u/W+v/D*.331;
          const stripe=wave(contour*.953+.014*a[1]+.13*index);
          const edgeTile=!i||!j||i===nx-1||j===nz-1;
          const flat=key==='quiet'||key==='north';
          const green=leafy&&!edgeTile&&(stripe<.286||wave(u/W+.676*v/D+.189*index)>.844);
          const seam=i%3===0||j%4===0;
          const k=truss?dye(baseTint,sea,(j%4===3?.4:.111)*stripe):dye(baseTint,metal,.076*stripe);
          const skin=green?dye(leaves,0x98af5f,.251*stripe):edgeTile&&flat?ink:k;
          if(distant){
             face(a,b,c,d,skin,enamelRoof);return
          }
          if(main){
             if(key==='arts'||key==='sail'||key==='lodge'||key==='forest'){
                tri(a,b,c,skin,enamelRoof);tri(a,c,d,dye(k,glass,hash(i,j)*.448),enamelRoof)
             }else face(a,b,c,d,skin,green?plain:enamelRoof);
             if(glazed||slate||key==='woods'||key==='forest'){
                beam(a,b,glazed?.218:.138,key==='falls'&&seam?accent:slate?metal:pearl);
                if(truss||seam)beam(a,d,.153,key==='woods'?wood:metal);
                if((key==='lake'||key==='woods'||key==='sail')&&(seam||!index))beam(a,c,.172,pearl)
             }
             if(seam&&!edgeTile){
                const up=p=>move(p,0,.106,0);
                edge(up(a),up(b),.116,light,lamp)
             }
             if(green){
                const h=hash(19*i+index*187,j*103),root=mid(a,c),span=min(hypot(b[0]-a[0],b[2]-a[2]),hypot(d[0]-a[0],d[2]-a[2]));
                const hedge=(p,q,h,k)=>{
                   const u=move(p,0,.09,0),v=move(q,0,.09,0);
                   face(u,v,move(v,0,h,0),move(u,0,h*.83,0),k,plain)
                };
                hedge(a,b,.314+.31*h,dye(leaves,0x5d874e,h));
                hedge(a,d,.438,dye(leaves,0x316449,h));
                if(span>3.22&&h>.568){
                   const r=min(1.887,span*.266),height=1.936+h*.81;
                   const p=move(root,0,height,0),top=move(p,0,r*.729,0),base=move(p,0,-r*.731,0);
                   const around=i=>polar(p[0],p[1]+.236*sin(i),p[2],r,tau*i/6);
                   beam(root,p,.171,wood);
                   for(let n=0;n<6;n++){
                      const p=around(n),q=around(n+1);
                      tri(p,q,top,dye(leaves,0xa5b65c,hash(n,i)*.411),plain);
                      tri(p,q,base,dye(leaves,ink,.306),plain)
                   }
                }
             }
          }else if(slate||key==='north'||key==='woods'){
             for(const u of [.25,.5,.75]){
                const pa=mid(a,b,u),pb=mid(d,c,u);
                // Follow both triangles across the real diagonal.
                const center=mid(a,c,u);
                edge(move(pa,0,.071,0),move(center,0,.071,0),.075,metal);
                edge(move(center,0,.071,0),move(pb,0,.071,0),.075,metal)
             }
          }
       }
       if(distant&&cuts.length){
          // Coarse shells keep their real openings. An opaque shortcut
          // across a light well would slice off the glass crown at range.
          const rim=[];
          for(let i=0;i<nx;i++)rim.push(net[i][0]);
          for(let j=0;j<nz;j++)rim.push(net[nx][j]);
          for(let i=nx;i>0;i--)rim.push(net[i][nz]);
          for(let j=nz;j>0;j--)rim.push(net[0][j]);
          const eyes=cuts.map(({x,z,rx,rz,h})=>[
             [x-rx,H+h,z-rz],[x-rx,H+h,z+rz],[x+rx,H+h,z+rz],[x+rx,H+h,z-rz]
          ]);
          const shape=r=>r.map(p=>new T.Vector2(p[0],p[2]));
          const verts=[...rim,...eyes.flat()];
          for(const [a,b,c] of T.ShapeUtils.triangulateShape(shape(rim),eyes.map(shape))){
             tri(verts[a],verts[b],verts[c],baseTint,enamelRoof)
          }
       }else for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)upper(i,j);
       if(collide)return;
       for(const j of [0,nz])for(let i=0;i<nx;i++)cornices(net[i][j],net[i+1][j],U[i],V[j],U[i+1],V[j],i,distant);
       for(const i of [0,nx])for(let j=0;j<nz;j++)cornices(net[i][j],net[i][j+1],U[i],V[j],U[i],V[j+1],j,distant)
    }
    // Some halls have one daylight volume above several atriums. For
    // these, a single gridshell runs from eave to eave. In particular the
    // harbour galleria has a continuous barrel rather than separate domes.
    // Stations with different spans must still read as a single precinct.
    // Keep lanterns above the pavilions that need a domestic scale. The
    // public halls share an unbroken roof over several open courts.
    const spans={
       bay:[0,1,2,4],aero:[0,1,2,3,5],work:[0,1,2,3,5],east:[0,2,3,6],
       south:[0,1,3,5],pier:[0,1,3],arts:[0,1,2,3,5],reef:[0,1,4],
       grove:[0,1,2,4],lake:[0,1],north:[0,1,2,3,4,5],
       woods:[0,1,2,5],riverbend:[0,1,2,3,4],falls:[0,1,3],
       garden:[0,1,2,3],resort:[0,1,2,5],sail:[0,1,2,4],
       quiet:[0,1,2,3,4,6],hearth:[0,1,2],seaside:[0,1,2,3,5],
       forest:[0,1,2,3,5,7],red:[0,1,2,3,5],lodge:[0,1,2,3,4,5,6,7]
    };
    const fullSpan=spans[key]?.includes(index);
    function vaultRoof(distant,collide=false){
       const turn=D>W*1.26,A=(turn?D:W)*.5,B=(turn?W:D)*.5;
       const plantedSpan=['grove','garden','red','quiet','forest'].includes(key);
       const detailed=key==='hearth'||key==='lake'||plantedSpan;
       const NX=distant?10:index?16:detailed?30:24,NZ=distant?8:index?10:detailed?22:16;
       const hem=key==='riverbend',filigree=key==='lodge'||key==='aero'||key==='bay';
       const cross=key==='woods'||key==='lodge'||key==='arts'||key==='sail';
       const spine=key==='bay'||key==='pier'||key==='quiet'||key==='riverbend';
       const scale=min(index?23.1:34.69,B*(key==='lodge'?.793:.568))*
          (key==='south'||key==='woods'||key==='work'?.819:key==='forest'?.864:key==='seaside'?.77:1);
       const well=holes[0]||{x:0,z:0},cx=(turn?well.z:well.x)/A,cz=(turn?well.x:well.z)/B;
       const elliptical=(x,z)=>hypot((x-cx)/(1.07-abs(cx)*.48),(z-cz)/(1.07-abs(cz)*.48));
       // The two iron arcades meet under a glazed crossing with eight hips.
       const nave=(x,z)=>max(abs(x)*A/B,abs(z),(.707*abs(x)*A/B+.707*abs(z)));
       const eave=key==='aero'?5.391:hem?4.17:index?2.081:3.446;
       const dye1=key==='woods'||hem?wood:key==='work'?metal:key==='falls'?accent:filigree?pearl:brass;
       const dye2=key==='aero'?pearl:key==='work'||hem?ink:key==='sail'?sea:key==='pier'?glass:
          key==='seaside'?accent:key==='south'||key==='north'||key==='woods'?wood:stone;
       const shell=key==='aero'||key==='bay'||key==='pier'||key==='lodge'?dye(glass,ink,.254):glass;
       const world=(u,h,v)=>turn?[v,H+h,u]:[u,H+h,v];
       const warp=(x,z)=>{
          const t=max(0,1-x*x),v=max(0,1-z*z),curve=sqrt(v);
          const roof=1-abs(z),phase=.17*index;
          switch(key){
             case 'bay':return .117+(.972+.166*cos(x*PI*1.548+phase))*curve+.086*x*z;
             case 'aero':return .113+(.386+.134*curve)*t+(1.351-.493*x)*z*z*t+.16*curve;
             case 'work':return .134+.358*abs(1-abs(z)*2)+(.963+.272*v)*peak(x,.091*z,.244);
             case 'east':return .101+(.18+.739*wave(.764*x-.3*z+phase))*curve+.245*(1+x)+.156*abs(z);
             case 'south':return .112+.746*abs(z)*(.74+.349*t)+.361*abs(sin(PI*x))+.203*x*z;
             case 'pier':{
                const fish=(a,b,c)=>sqrt(max(0,1-((x-a)/.643)**2-((z-b+c*x)/.768)**2));
                return .124+.183*t+.793*max(fish(-.375,.083,-.39),fish(.375,-.083,-.39))
             }
             case 'arts':return .097+.629*(1-abs(z*.72+.28*x))+.695*mottle(x*.883+z*.282)+.211*x*z;
             case 'reef':{
                const fan=(u,v)=>sqrt(max(0,1-u*u-.891*v*v))*(.53+.487*v);
                return .119+.17*curve+max(fan(1.33*x+.37,.437+z),fan(1.37*x-.37,.396-z))+
                   .098*abs(sin(5.33*x+z))
             }
             case 'grove':{
                const canyon=abs(z-.352*sin(3.117*x+.612*index));
                return .098+.185*floor(min(5,5.258*canyon))*(.621+.352*t)+.109*wave(.59*x+.276*z)
             }
             case 'lake':{
                const r=min(1,elliptical(x,z));
                return index?.127+1.119*sqrt(max(0,1-r*r)):.082+1.297*max(0,sin(r*PI))**.67+.152*v
             }
             case 'north':return .13+.357*mottle(1.497*x+.13*z)+.123*curve+.073*x;
             case 'woods':return .16+.521*curve+.618*(.43+.57*sin(PI*x*1.31-.617*z))*sqrt(t)+.207*t;
             case 'riverbend':return .064+.644*max(0,1-max(abs(z),abs(x)*1.694-.694))**1.49+.43*abs(x*z)**4;
             case 'falls':return .221+.47*roof+.648*wave(.73*x+.163)*curve+.231*abs(x*z);
             case 'garden':{
                const terrace=min(1,.47*abs(1.372*x+.831*z)+.458*abs(z-.236*sin(PI*x)));
                return .081+floor(terrace*5.71)*.166+.059*(x+1)
             }
             case 'resort':{
                const wing=(u,d)=>max(0,1-abs(u))**.711*(1.02+d*.626);
                return .101+max(wing(1.73*x+.223*z+.49,z),wing(1.71*x+.27*z-.588,-z))
             }
             case 'hearth':{
                const h=nave(x,z);
                const aisle=.724*sqrt(max(0,1-(min(abs(x)*A/B,abs(z))/.477)**2));
                return .114+max(aisle,h<.736?.769+1.161*sqrt(max(0,1-(h/.736)**2)):0)
             }
             case 'red':{
                const terrace=(1+.483*x-.52*z)*.486;
                return .087+.158*floor(6.51*terrace)+.062*cos(PI*x*3+PI*z*2)
             }
             case 'sail':{
                const tent=(a,b)=>max(0,1-abs(x-a)*.949-abs(z-b)*.633);
                return .092+max(1.629*tent(-.367,.17),1.226*tent(.53,-.261))+.168*x*z
             }
             case 'quiet':return .055+.067*(1+x)+.24*(1+z)*.5;
             case 'seaside':return .141+.356*abs(cos(2.315*PI*x+.352*z))+.241*curve;
             case 'forest':return .124+.867*peak(z,.563*sin(PI*x),.671)+.283*wave(.72*x-.324*z);
             case 'lodge':return .083+1.947*(1-max(abs(x),abs(z)))+.124*t
          }
       };
       // Mid-rib movement is zero at the surveyed perimeter. Even on a
       // twisted span the order of stations on the short axis is preserved.
       function point(i,j,base=false){
          const x=2*i/NX-1,q=2*j/NZ-1;
          const z=key==='bay'||key==='woods'||key==='pier'?sin(q*PI*.5):q;
          const lean=key==='bay'?.097:!filigree&&!hem?.124:0;
          const v=B*(z+lean*sin(PI*x)*(1-z*z));
          const h=base?-.057:.43+scale*max(.057,warp(x,z));
          if(landscape){
             const [X,,Z]=world(A*x,0,v),[u,w]=retreat(X,Z);
             const lip=base?0:key==='aero'?2.43:1.188;
             return [u+lip*(2*X/W)**7,H+h,w+lip*(2*Z/D)**7]
          }
          const a=A*x+(base?0:eave*x*abs(x)**3*(.79+.19*z));
          const b=v+(base?0:eave*z*abs(z)**3*(.78+.197*x));
          return world(a,h,b)
       }
       const net=Array.from({length:NX+1},(_,i)=>Array.from({length:NZ+1},(_,j)=>point(i,j)));
       function bright(x,z,dx,dz){
          return holes.some(h=>abs(h.x-x)<h.rx+dx&&abs(h.z-z)<h.rz+dz)
       }
       const nodes=[];
       for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){
          const a=net[i][j],b=net[i+1][j],c=net[i+1][j+1],d=net[i][j+1];
          if(collide){ctx.roof(a,b,c,d,.289);continue}
          const x=(a[0]+b[0]+c[0]+d[0])*.25,z=(a[2]+b[2]+c[2]+d[2])*.25;
          const dx=max(abs(a[0]-x),abs(b[0]-x),abs(c[0]-x),abs(d[0]-x));
          const dz=max(abs(a[2]-z),abs(b[2]-z),abs(c[2]-z),abs(d[2]-z));
          const t=2*(i+.5)/NX-1,v=2*(j+.5)/NZ-1;
          const window=key==='lodge'||key==='lake'||
              key==='hearth'&&(min(abs(t)*A/B,abs(v))<.505||nave(t,v)<.808)||
              key==='east'&&abs(v*.837-t*.38)<.686||
              key==='grove'&&abs(v-.352*sin(3.117*t+.612*index))<.334||
              key==='garden'&&abs(v+.633*t-.163)<.267||
              key==='red'&&abs(v-.341*sin(4*t))<.188||
              key==='resort'&&abs(t+v*.286)<.86||
              key==='reef'&&abs(v)<.49||
              key==='work'&&abs(t)<.137||
              key==='forest'&&abs(v-.49*sin(t*PI))<.42||
              key==='north'&&abs(v+.184*cos(t*4))<.268||
              spine&&abs(v)<(hem?.166:key==='bay'?.474:.269)||
              key==='aero'&&abs(v)<.786||
              key==='sail'&&abs(v-.243*t)<.607||
              key==='woods'&&abs(v+.166*sin(PI*t))<.667||
              key==='arts'&&abs(t+v*.511)<.164||
              bright(x,z,dx,dz);
          const planted=plantedSpan&&!window&&(!index||i%6!==4)&&j!==0&&j!==NZ-1;
          const meadow=dye(summerGreen,0xa7ba67,.32+.484*wave(.984*t+.381*v+index));
          const edgeStone=hem?dye(ink,stone,.164):key==='north'?dye(wood,pearl,.42):key==='hearth'?dye(ink,metal,.275):dye2;
          const shade=window?dye(shell,pearl,.072*((i+j)%4)):planted?meadow:edgeStone;
          if(distant){
             face(a,b,c,d,window?dye(shell,ink,.183):shade,window||planted?plain:enamelRoof);
             continue
          }
          if(main){
             face(a,b,c,d,shade,window?vault:planted?leafSkin:enamelRoof);
             if(planted){
                const seed=i*1009+j*61+index*211,v=hash(seed,197),w=hash(seed,277);
                const r=min(dx,dz);
                const U=move(a,0,.068,0),V=move(b,0,.068,0);
                if((j+index)%3===0||abs(a[1]-b[1])>1.244){
                   edge(U,V,.628,wood,oak);
                   edge(move(U,0,.067,0),move(V,0,.067,0),.141,metal,alloy)
                }
                if(r>1.119&&v>.34&&i>0&&i<NX-1){
                   const stem=mid(a,c,.268+.43*w);
                   GalleriaGarden10.canopy(g,m,stem,min(2.728,r*.682)*(.819+.486*v),seed,
                     conifers?'cedar':flowerTree&&w>.41?'blossom':'olive',dye(springGreen,0x9cb462,.32))
                }
             }
             const r=key==='aero'?.583:key==='bay'?.333:key==='lodge'?.241:.236;
             const end=j===0||j===NZ-1;
             const structure=key==='hearth'?ink:key==='riverbend'?dye(ink,metal,.219):dye1;
             if(window||!planted&&(i%2===0||key==='aero'))beam(a,d,r,structure);
             if(key==='lake'&&window){
                beam((i+j)%2?a:b,(i+j)%2?c:d,.163,pearl);
                if((i+1)%4===0)edge(move(a,0,.13,0),move(d,0,.13,0),.09,light,lamp)
             }
             if(key==='hearth'&&window)beam(a,b,.193,ink);
             if(hem&&j===NZ/2)beam(a,b,.713,ink);
             if((key==='resort'||key==='east')&&i%4===1){
                const raised=move(a,0,.926,0),next=move(d,0,.926,0);
                edge(raised,next,.986,key==='resort'?pearl:metal);
                edge(raised,next,.117,light,lamp)
             }
             if((window||end)&&key!=='hearth')beam(a,b,r*.75,key==='falls'?metal:hem?ink:brass);
             if(cross&&window){
                if((i+j)%2)beam(a,c,.154,dye1);
                else beam(b,d,.154,metal)
             }
             if(i%4===0&&!planted||key==='aero'||key==='bay'&&abs(v)<.629){
                const u=move(a,0,.196,0),w=move(d,0,.196,0);
                edge(u,w,.127,light,lamp)
             }
             if(key==='bay'&&j===NZ/2)beam(a,b,.536,brass);
             if(key==='falls'&&(i===NX/4||i===3*NX/4)){
                const U=move(a,0,.73,0),V=move(d,0,.73,0);
                edge(U,V,.87,accent,alloy);
                beam(U,d,.31,accent)
             }
          }else{
             nodes.push(a,mid(a,c));
             if(!window)continue;
             const u=move(a,0,-.381,0),w=move(d,0,-.381,0);
             beam(u,w,.143,key==='woods'?wood:metal,key==='woods'?oak:alloy);
             if(i%2===0)edge(move(u,0,-.116,0),move(w,0,-.116,0),.073,light,lamp);
             if(j%3===0)edge(u,move(b,0,-.381,0),.097,light,lamp)
          }
       }
       if(collide)return;
       const skirt=(p,q,a,b,long,i,run)=>{
          const c=key==='bay'?sea:key==='riverbend'?ink:key==='south'?wood:dye2;
          if(distant){
             face(p,q,b,a,c);return
          }
          if(main){
             const lit=key==='aero'||filigree||cross&&!long||key==='falls'||
                !hem&&(long||max(a[1],b[1])>H+8.84);
             face(p,q,b,a,lit?glass:c,lit?curtain:enamelRoof);
             beam(a,b,.324,dye1);
             beam(p,a,key==='aero'?.552:.224,dye1);
             edge(move(a,0,.213,0),move(b,0,.213,0),.194,light,lamp);
             if(key==='aero'&&long){
                const t=i/run,f=sin(t*PI),sgn=turn?Math.sign(a[0]):Math.sign(a[2]);
                const blade=turn?move(a,sgn*1.82,.287+f*.469,.241):move(a,.241,.287+f*.469,sgn*1.82);
                const tip=mid(p,q,min(.876,.352+.44*f));
                tri(p,tip,blade,pearl,plain);
                tri(a,blade,mid(p,a,.32),metal,alloy);
                beam(p,blade,.43,pearl)
             }else if(key==='work'||key==='woods'||key==='falls'||key==='arts'){
                beam(p,b,key==='falls'?.416:.184,key==='falls'?accent:metal)
             }else if(key==='bay'&&!long){
                const center=mid(p,q,.46);
                beam(center,b,.116,brass)
             }
          }else{
             edge(move(a,0,-.298,0),move(b,0,-.298,0),.123,metal);
             if(hem){
                for(let j=1;j<5;j++){
                   const u=j*.2;
                   beam(mid(p,q,u),mid(a,b,u),.089,wood,oak)
                }
             }
          }
       };
       for(let j=0;j<NZ;j++)for(const i of [0,NX])skirt(point(i,j,true),point(i,j+1,true),net[i][j],net[i][j+1],false,j,NZ);
       for(let i=0;i<NX;i++)for(const j of [0,NZ])skirt(point(i,j,true),point(i+1,j,true),net[i][j],net[i+1][j],true,i,NX);
       if(high)for(const [id,h] of holes.entries()){
          const score=a=>((a[0]-h.x)/h.rx)**2+((a[2]-h.z)/h.rz)**2;
          hangs=nodes.filter(a=>score(a)<.253);
          if(!hangs.length)hangs=[nodes.reduce((a,b)=>score(a)<score(b)?a:b)];
          installation(h,id)
       }
    }
    // The spa's two planted rings are separate solid decks. The tilt
    // reverses between them and the player can fly below either sweep.
    // Their support points are sampled from the same triangles that carry
    // the glass. Keeping two sheet depths also preserves the passage below.
    const orbitPlan=key==='jade'&&!index&&!high?[]:null;
    function orbit(){
       if(!orbitPlan)return;
       const R=56;
       function elevation(X,Z){
          let roof=H;
          for(const face of orbitPlan){
             const a=face[0],dx=X-a[0],dz=Z-a[2];
             for(let j=1;j<3;j++){
                const b=face[j],c=face[j+1],p=b[0]-a[0],q=b[2]-a[2],u=c[0]-a[0],v=c[2]-a[2];
                const m=p*v-q*u;
                if(abs(m)<.000001)continue;
                const k=(dx*v-dz*u)/m,l=(dz*p-dx*q)/m;
                if(k>=-.00001&&l>=-.00001&&k+l<=1.00001)roof=max(roof,a[1]+k*(b[1]-a[1])+l*(c[1]-a[1]))
             }
          }
          return roof
       }
       for(let band=0;band<2;band++){
          const width=band?3.176:6.214,depth=band?.941:1.993;
          const rx=W*(band?.324:.409),rz=D*(band?.291:.405);
          const section=(i,u=0)=>{
             const a=tau*i/R,x=cos(a),z=sin(a);
             const X=x*(rx+u*width),Z=z*(rz+u*width);
             const y=H+(band?13.78-6.25*x+5.41*z:26.241+10.92*x-9.92*z)+1.918*cos(a*2+.91);
             return [X,y,Z]
          };
          const heights=Array.from({length:R},(_,i)=>{
             let top=section(i)[1];
             for(const s of [-.5,-.25,0,.25,.5]){
                const [x,,z]=section(i,s);
                top=max(top,elevation(x,z)+depth+3.04)
             }
             return top
          });
          // Spread a high support across its neighbours to avoid abrupt
          // chords around the shoulders of the lateral skylights.
          for(let j=0;j<6;j++){
             const old=heights.slice();
             for(let i=0;i<R;i++)heights[i]=max(old[i],.5*(old[(i+1)%R]+old[(i+R-1)%R]))
          }
          const at=(i,u,d=0)=>{
             const p=section(i%R,u);
             p[1]=heights[i%R]-d;return p
          };
          for(let i=0;i<R;i++){
             const a=at(i,-.5),b=at(i,.5),c=at(i+1,.5),d=at(i+1,-.5);
             if(far&&ctx.roof)ctx.roof(a,b,c,d,depth);
             if(far){
                if(i%4)continue;
                face(a,b,at(i+4,.5),at(i+4,-.5),band?metal:pearl);
                edge(b,at(i+4,.5),depth,band?light:metal,band?lamp:plain)
             }else{
                face(a,b,c,d,band?metal:0x7a9d5f,band?alloy:leafSkin);
                if(!band&&i%3===0)GalleriaGarden10.canopy(g,m,at(i,.017),1.533+hash(i,17),i*173,'palm',0x87b767);
                face(at(i,-.5,depth),at(i,.5,depth),at(i+1,.5,depth),at(i+1,-.5,depth),ink,alloy);
                for(const k of both){
                   const A=at(i,k*.5),B=at(i+1,k*.5);
                   edge(A,B,depth,band?pearl:accent);
                   const u=k*(.5+.018);
                   edge(at(i,u,depth*.124),at(i+1,u,depth*.124),depth*.139,light,lamp);
                   edge(at(i,u,depth*.664),at(i+1,u,depth*.664),depth*.22,pearl,alloy);
                   face(at(i,k*.256,-.042),at(i,k*.328,-.042),at(i+1,k*.328,-.042),at(i+1,k*.256,-.042),band?light:accent,band?lamp:alloy)
                }
             }
             if(i%7!==(band?3:0))continue;
             const low=at(i,0);
             low[1]=elevation(low[0],low[2])-.129;
             const top=at(i,0,depth);
             const y=mid(low,top,.311);
             if(!far)beam(low,y,band?.642:.892,metal);
             for(const k of both){
                const q=at(i+R+2*k,0,depth);
                if(far)edge(low,q,.742,stone,plain);
                else{
                   beam(y,q,band?.483:.729,pearl);
                   beam(mid(low,y,.61),at(i+R+k*3,0,depth),.187,brass)
                }
             }
          }
       }
    }

    // The final ring fans out to the four corners of the roof cut-out,
    // so a rounded or chamfered opening cannot leave an uncovered slit.
    // Both physical and visible surfaces use the same face diagonals.
    let hangs;
    function lantern(well,which,sides,rows,collide=false){
       const {x:X,z:Z,rx,rz}=well;
       const mainWell=!index&&!which;
       const base=H+cuts[which].h;
       const scale=min(20.64,min(rx,rz)*.842)*(mainWell?1.19:.974);
       const angle=(index*.29+which*.348);
       const point=(i,t)=>{
          const a=tau*(i%sides)/sides,co=cos(a),si=sin(a);
          const square=1/max(abs(co),abs(si));
          const s=mix(1,square,max(0,(t-.876)/.124));
          const x=co*t*s,z=si*t*s;
          const c=cos(a+angle),v=sin(a+angle);
          const globe=sqrt(max(0,1-t*t)),rise=(1-t),bow=sin(PI*t);
          let y=0;
          switch(key){
             case 'step':y=.14*rise+.514*bow+.24*globe+.134*bow*cos(3*a+angle+4*t);break;
             case 'bay':y=.917*sqrt(max(0,1-z*z))*(1-x*x*.634)-.287*peak(t,0,.241);break;
             case 'aero':y=1.197*(1-abs(z))*(1-.674*x*x)+.24*rise;break;
             case 'work':y=.17*rise+.827*(1-abs(z))*(.51+.49*wave(x*.514))+.307*bow*abs(c);break;
             case 'river':y=.814*globe+.249*rise+.201*bow*wave(a*5/PI);break;
             case 'east':y=.682*rise+.371*bow*(1+cos(a*8+angle))*.62+.21*(1+x*z);break;
             case 'south':y=.336+.484*abs(z)*(.68+.25*x)-.119*t+.27*bow*abs(v);break;
             case 'pier':y=.276*globe+(.372+.463*v)*bow+.404*bow*wave(a/PI);break;
             case 'arts':y=.892*rise+.61*bow*abs(c)+.248*max(0,(z*.68+x*.29))*bow;break;
             case 'reef':y=.361*globe+.302*pow(.5+.5*sin(5*a+angle),2)*bow;break;
             case 'grove':y=.096*rise+(t<.72?.294:0)+(t<.48?.28:0)+.178*bow*(1+c);break;
             case 'lake':y=.087*rise+.748*pow(max(0,sin(PI*pow(t,.826))),.692);break;
             case 'jade':y=.762*globe+.218*bow*sin(a+angle+tau*t)+.176*rise;break;
             case 'head':y=.74*globe+.561*peak(t,0,.294);break;
             case 'north':y=.269*rise+.183*(1+.961*cos(8*a))*bow+.193*globe;break;
             case 'fruit':y=1.036*globe+.145*bow*cos(10*a+angle)+.157*rise;break;
             case 'woods':y=.473*globe+.463*pow(abs(c),1.134)*bow+.147*bow*sin(3*a+angle);break;
             case 'riverbend':y=.693*(1-abs(z))+.316*abs(x*z)**3-.274*abs(x)*rise;break;
             case 'falls':y=.113*rise+.814*(1-abs(x)**2)*(1-.571*abs(z))+.14*bow*cos(a*3);break;
             case 'garden':y=.389*bow*(1+.51*cos(a*5))+.362*rise;break;
             case 'resort':y=.508*globe+.618*bow*pow(.5+.5*sin(a*3+angle),3.1);break;
             case 'sail':y=.996*rise+.584*bow*(.5+.5*cos(3*a+angle))+.278*bow*c;break;
             case 'quiet':y=.189+.202*(1+x)*(.81-.19*z);break;
             case 'hearth':y=.776*globe+.23*rise+.134*peak(t,0,.23);break;
             case 'seaside':y=.647*rise+.493*bow*abs(sin(a*4));break;
             case 'forest':y=.674*globe+.377*bow*wave(2*a/PI+.717*t+angle);break;
             case 'red':y=.411*rise+.241*globe+.331*bow*wave(a*3/PI+.427*t);break;
             case 'lodge':y=1.43*(1-max(abs(x),abs(z)))+.152*bow*c;break
          }
          // Readable, asymmetric silhouettes for the public hall. The
          // satellite lanterns use the lower section of the same family.
          if(mainWell)switch(key){
             case 'step':y+=.246*bow*(1+cos(2*a+2.71*t));break;
             case 'bay':y+=.243*(1-z*z)*sqrt(rise);break;
             case 'aero':y+=.64*bow*abs(si)*(1+.45*si);break;
             case 'work':y+=.681*(1-x*x)*bow*abs(si);break;
             case 'river':y+=.32*peak(t,0,.518);break;
             case 'east':y+=.671*bow*pow(.5+.5*cos(4*a+t*2),2);break;
             case 'south':y+=.29*pow(abs(z),.61)+.344*bow*abs(co);break;
             case 'pier':y+=.48*bow*abs(co+.861*si);break;
             case 'arts':y+=.757*max(0,1-abs(x-.32)-abs(z+.36));break;
             case 'reef':y+=.613*bow*pow(.5+.5*sin(5*a),2);break;
             case 'grove':y+=.549*peak(t,.449,.236);break;
             case 'lake':y+=.346*bow;break;
             case 'jade':y+=.339*bow*(1+.77*cos(a+tau*t));break;
             case 'head':y+=.843*peak(t,0,.407);break;
             case 'north':y+=.433*bow*abs(sin(3*a));break;
             case 'fruit':y+=.309*pow(globe,2);break;
             case 'woods':y+=.357*bow*(1+.667*sin(3*a+.45));break;
             case 'riverbend':y+=.321*rise+.512*abs(x*z)**2;break;
             case 'falls':y+=.463*abs(z)*bow+.176*(1-x*x);break;
             case 'garden':y+=.44*bow*abs(cos(PI*3*t));break;
             case 'resort':y+=.563*bow*pow(.5+.5*sin(3*a),3);break;
             case 'sail':y+=.83*max(0,1-abs(x-.23)-abs(z+.3));break;
             case 'quiet':y+=.249*rise-.043*abs(sin(a))*bow;break;
             case 'hearth':y+=.497*sqrt(globe);break;
             case 'seaside':y+=.447*bow*(1+.73*cos(4*a));break;
             case 'forest':y+=.493*bow*wave(2*a/PI+.63*t);break;
             case 'red':y+=.211*bow*wave(a*3/PI);break;
             case 'lodge':y+=.369*peak(t,0,.56);break
          }
          return [X+x*(rx+.223),base+max(0,y)*scale*(1-t**10),Z+z*(rz+.223)]
       };
       if(high){
          hangs=[point(0,0)];
          for(let i=0;i<sides;i++){
             hangs.push(point(i,rows[1]));
             hangs.push(point(i,rows[2]))
          }
       }
       function skeleton(i,j,a,b,c,d,last){
          if(!mainWell||last)return;
          const lever=sin(PI*rows[j]),u=tau*i/sides;
          // Surface-mounted ribs sit just above the glass. A solid gold
          // coffer, a wave of louvres and a radial sail canopy each read
          // differently when seen from a jet pack.
          const offset=p=>move(p,0,.127,0);
          const A=offset(a),B=offset(b),C=offset(c);
          const blade=key==='aero'||key==='resort'||key==='east'||key==='sail'||key==='forest';
          const fan=key==='reef'||key==='garden'||key==='red'||key==='pier'||key==='step'||key==='north';
          const old=key==='work'||key==='river'||key==='head'||key==='hearth'||key==='riverbend'||key==='seaside';
          const ring=key==='lake'||key==='jade'||key==='grove';
          if(blade){
             const extra=lever*(.864+1.874*abs(sin(u+.4*index)));
             const tip=move(mid(B,C,.18),0,extra,0);
             if(!(i%2)){
                tri(A,B,tip,key==='forest'?metal:pearl,alloy);
                tri(A,C,tip,key==='resort'?glass:metal,pane);
                beam(A,tip,.23,pearl)
             }
             edge(B,C,.283,light,lamp)
          }else if(fan){
             for(const [t,w,k] of [[.032,.137,metal],[.146,.188,light]]){
                const P=mid(A,offset(d),t),Q=mid(B,C,t),R=mid(B,C,w);
                face(P,Q,R,mid(A,offset(d),w),k,k===light?lamp:alloy)
             }
             if(j===2||i%3===0)beam(A,B,.292,pearl);
             if(key==='step'||key==='grove')beam(B,C,.361,metal)
          }else if(old){
             if(i%2===0)beam(A,B,key==='head'?.527:.377,brass);
             if(j===1||j===rows.length-2)beam(B,C,.337,light,lamp);
             else if(j%2===0)beam(B,C,.253,brass);
             if((i%4===2||key==='river'&&i%4===1)&&j<rows.length-2){
                const p=mid(B,C,.331);
                face(A,B,p,mid(A,offset(d),.331),dye(ink,brass,.673),alloy)
             }
          }else if(ring){
             beam(B,C,j%2===0?.439:.282,j===1?light:pearl,j===1?lamp:alloy);
             if(j>1)beam(A,C,.214,key==='jade'?brass:metal);
             if(key==='grove'&&j%2===0)face(B,C,mid(C,d,.233),mid(B,a,.233),leaves,plain)
          }else if(key==='fruit'){
             if(i%4===0)beam(A,B,.473,brass);
             if(i%2===0)beam(A,B,.219,light,lamp);
             if(j===1||j===rows.length-2)beam(B,C,.411,brass)
          }else if(key==='arts'){
             beam(A,C,.217,brass);
             if((i+j)%3===0)tri(A,B,C,dye(metal,glass,i/sides),alloy)
          }else{
             beam(A,B,.303,key==='woods'?wood:slate?metal:pearl,key==='woods'?oak:alloy);
             if(i%2===0)beam(B,C,.217,key==='falls'?accent:light,key==='falls'?alloy:lamp)
          }
       }
       // An oval drum and a lower cornice tie the glass cap to the exact
       // shape cut in the top slab. The unlit gap between the two bronze
       // reveals is deliberately wider than either strip of light.
       function drum(i,lastA,lastB){
          const lower=k=>{
             const t=tau*k/sides,a=cos(t),b=sin(t);
             const s=well.shape==='roundrect'?1/(abs(a)**4.16+abs(b)**4.16)**.24038:
                well.shape==='diamond'?1/max(abs(a),abs(b),abs(a+b)*Math.SQRT1_2,abs(a-b)*Math.SQRT1_2):1;
             return [X+a*s*(rx-.032),H-.257,Z+b*s*(rz-.032)]
          };
          const A=lower(i),B=lower(i+1);
          const offset=(p,t)=>[p[0]+(X-p[0])*t,p[1],p[2]+(Z-p[2])*t];
          const node=(a,b,factor,d=.0)=>offset(mid(a,b,factor),d);
          const lo=node(A,lastA,.149,.026),hi=node(A,lastA,.814,.021);
          const l=node(B,lastB,.149,.026),h=node(B,lastB,.814,.021);
          const gold=slate||key==='fruit'||key==='river';
          const beamColour=gold?brass:truss?pearl:metal;
          const wall=slate?dye(ink,wood,.33):gold?dye(wood,stone,.327):dye(stone,accent,.158);
          if(main){
             face(A,B,l,lo,slate?wood:stone,slate?oak:marble);
             face(lo,l,h,hi,i%2?wall:dye(wall,metal,.18),gold?oak:outsideGlass);
             face(hi,h,lastB,lastA,metal,alloy);
             const ring=(a,b,width,c,t=alloy,shift=.005)=>edge(offset(a,shift),offset(b,shift),width,c,t);
             ring(lo,l,.246,metal);
             ring(hi,h,.23,metal);
             ring(move(lo,0,-.286,0),move(l,0,-.286,0),.127,light,lamp,.017);
             ring(move(hi,0,-.274,0),move(h,0,-.274,0),.129,light,lamp,.017);
             const A1=offset(lo,.012),B1=offset(hi,.012),C1=offset(h,.012);
             if(i%2===0||gold||truss)beam(A1,B1,.198,beamColour);
             if(truss||key==='arts'||key==='forest'||key==='woods'){
                beam(A1,C1,.143,beamColour);
                if(!index&&i%2===0)beam(offset(l,.013),B1,.123,beamColour)
             }
             if(gold||key==='north'||key==='south'){
                const tip=offset(mid(hi,h),.071);
                const a=mid(A1,B1,.567),b=mid(offset(l,.012),C1,.567);
                face(a,tip,b,offset(mid(a,b),.058),gold?dye(ink,accent,.64):wood,gold?alloy:oak);
                edge(a,tip,.113,light,lamp);edge(tip,b,.113,light,lamp)
             }
          }else{
             beam(A,B,.164,brass);
             beam(offset(move(A,0,.116,0),.016),offset(move(B,0,.116,0),.016),.097,light,lamp);
             if(gold||key==='south'||key==='north'||key==='quiet'){
                for(const t of [.24,.5,.76]){
                   const a=offset(mid(lo,l,t),.019),b=offset(mid(hi,h,t),.019);
                   beam(a,b,.117,metal)
                }
             }
             if(!index&&i%2===0){
                const tip=offset(mid(lo,l),.039),up=move(tip,0,.341,0);
                beam(tip,up,.179,light,lamp)
             }
          }
       }
       const veil=key==='fruit'?[0xd18092,0x93c8cb,0xebbb74,0xa482be,0xefbcab]:null;
       let top=Array.from({length:sides},(_,i)=>point(i,0));
       for(let j=1;j<rows.length;j++){
          const last=j===rows.length-1;
          const rim=Array.from({length:sides},(_,i)=>point(i,rows[j]));
          for(let i=0;i<sides;i++){
             const k=(i+1)%sides;
             const a=top[i],b=rim[i],c=rim[k],d=top[k];
             if(orbitPlan&&(main||collide))orbitPlan.push([a,b,c,d]);
             if(collide){ctx.roof(a,b,c,j===1?a:d,.227);continue}
             const section=veil?veil[(floor(i/4)+j+which)%5]:i%4===0?dye(glass,stone,.41):glass;
             const skirt=last;
             const tinted=veil||key==='head'&&j===1||key==='riverbend'&&last||key==='garden'&&j===1;
             if(far){
                face(a,b,c,d,skirt?dye(stone,metal,.637):dye(section,sea,.47));
                continue
             }
             if(last)drum(i,a,d);
             if(main){
                skeleton(i,j,a,b,c,d,last);
                if(skirt)face(a,b,c,d,slate?ink:truss?metal:ridgeTint,enamelRoof);
                else face(a,b,c,d,section,tinted?pane:clear);
                // A thin layer of colour suspended under the rose window.
                if(veil&&!last&&(i%4===0||i%4===3))face(move(a,0,-.024,0),move(b,0,-.024,0),move(c,0,-.024,0),move(d,0,-.024,0),section,lamp);
                const rib=i%4===0||i%2===0&&truss;
                edge(b,c,last?.219:.126,last||j!==1?metal:light,j===1?lamp:alloy);
                if(rib)beam(a,b,i%4===0?.163:.101,key==='falls'?accent:key==='woods'?wood:metal,key==='woods'?oak:alloy);
                else edge(a,b,.106,metal);
                if(last){
                   edge(move(a,0,.199,0),move(d,0,.199,0),.187,light,lamp);
                   edge(move(a,0,.318,0),move(d,0,.318,0),.116,brass,alloy)
                }
             }else{
                const low=.164;
                if(j>1&&(truss||key==='woods'||key==='arts'||key==='forest'||key==='step')){
                   const rev=(i+j)%2;
                   beam(rev?a:b,rev?c:d,.068,metal)
                }
                const A=move(a,0,-low,0),B=move(b,0,-low,0),C=move(c,0,-low,0);
                if(i%2===0||veil)edge(A,B,.056,light,lamp);
                if(j===1||j===3||last)edge(B,C,.058,light,lamp);
                if(last&&i%4===0)beam(b,B,.208,brass)
             }
          }
          top=rim
       }
    }
    if(ctx.onlyArt){
       // A bespoke city shell supplies its own local roof height. The
       // art can be requested on its own without writing any physics.
       for(const [id,hole] of holes.entries()){
          hangs=[];
          const anchor=(x,z)=>{
             const y=ctx.anchorY?.(x,z,hole,id)??H;
             hangs.push([x,y,z])
          };
          anchor(hole.x,hole.z);
          for(const r of [.19,.43])for(let j=0;j<24;j++){
             const a=tau*j/24;
             anchor(hole.x+r*hole.rx*cos(a),hole.z+r*hole.rz*sin(a))
          }
          installation(hole,id)
       }
       return
    }
    if(fullSpan){
       if(far&&ctx.roof)vaultRoof(false,true);
       vaultRoof(far)
    }else{
       if(far&&ctx.roof)cover(false,true);
       cover(far);
       const detailRows=[0,.205,.448,.682,.868,1];
       for(let j=0;j<holes.length;j++){
          const panels=key==='fruit'&&j===0?40:key==='hearth'?16:(!index&&!j)?32:index||j>1?16:24;
          const rows=panels<=16?[0,.24,.526,.792,1]:detailRows;
          if(far&&ctx.roof)lantern(holes[j],j,panels,rows,true);
          lantern(holes[j],j,far?(j?8:16):panels,far?[0,.61,1]:rows);
          if(high)installation(holes[j],j)
       }
       orbit()
    }
    gardens();corners();
    for(let i=0;i<sides.length;i++)facade(...sides[i],i);
    // Small welded installations hang inside the clear centre of each void.
    // All suspension cables end at a real vertex of the lantern above.
    function installation(hole,id){
       const {x,z,rx,rz}=hole,radius=min(rx,rz),hero=!index&&!id;
       const R=min(13.26,radius*.504)*(hero?1:.916);
       const bottom=3.4+.02*H;
       const Y=(H+bottom)*.5,T=(H-bottom)*.46;
       const spin=(index*.23+id*.39)*PI,phase=(index+id*3)%7;
       const at=(u,y,v)=>[x+R*(u*cos(spin)+v*sin(spin)),Y+y*T,z+R*(v*cos(spin)-u*sin(spin))];
       const f=(a,y,r)=>at(r*cos(a),y,r*sin(a));
       const hang=(p,w=.043,c=metal)=>{
          let best=Infinity,node=hangs[0];
          for(const h of hangs){
             const q=(p[0]-h[0])**2+(p[2]-h[2])**2;
             if(q<best){best=q;node=h}
          }
          beam(p,node,w,c)
       };
       const strand=(count,fn,w,c,t=alloy)=>{
          let a=fn(0);
          for(let i=1;i<=count;i++){
             const b=fn(i/count);
             beam(a,b,w,c,t);a=b
          }
       };
       const hoop=(y,r,c,t=alloy,w=.193)=>strand(hero?32:20,u=>f(u*tau,y,r),w,c,t);
       const strip=(count,fn,k,t=alloy,trim=true)=>{
          let [a,b]=fn(0);
          for(let i=1;i<=count;i++){
             const [c,d]=fn(i/count);
             face(a,b,d,c,Array.isArray(k)?k[(i-1)%k.length]:k,t);
             if(trim)edge(a,c,.061,light,lamp);
             a=c;b=d
          }
       };
       // Multipoint prisms and leaf blades share a brass midrib.
       const gem=(p,r,h,c,t=alloy)=>{
          const top=move(p,0,h,0),lo=move(p,0,-h,0);
          const q=i=>polar(p[0],p[1],p[2],r,spin+tau*i/5);
          for(let i=0;i<5;i++){
             tri(top,q(i),q(i+1),i===0?light:c,i===0?lamp:t);
             tri(lo,q(i),q(i+1),i%2?brass:c,t)
          }
       };
       const blade=(a,y,r,b,v,d,w,c,t=alloy)=>{
          const root=f(a,y,r),tip=f(b,v,d),m=mid(root,tip,.544);
          const vec=.5*(a+b)-spin,u=R*w*sin(vec),z=R*w*cos(vec);
          const l=move(m,u,.22*w*R,-z),p=move(m,-u,.22*w*R,z),center=move(m,0,-.63*w*R,0);
          face(root,l,tip,center,c,t);face(root,p,tip,center,dye(c,pearl,.31),t);
          edge(root,center,.062,light,lamp);edge(center,tip,.062,light,lamp);
          return tip
       };
       const band=[accent,metal,stone,light,glass,brass];
       if(!hero){
          // The small galleries have companion works. Moving from one
          // court to the next should never present a second identical
          // sculpture — even where both domes have the same dimensions.
          const roles={
             step:0,bay:4,aero:5,work:3,river:6,east:2,south:7,pier:1,arts:5,reef:8,
             grove:8,lake:0,jade:2,head:4,north:7,fruit:1,woods:3,riverbend:6,
             falls:4,garden:5,resort:1,sail:2,quiet:7,hearth:6,seaside:3,forest:8,red:2,lodge:5
          };
          const part=(roles[key]+index*2+id-1)%9;
          const count=7+(phase%5),hands=3+phase%4;
          switch(part){
             case 0:{ // an open armillary sphere
                for(let i=0;i<hands;i++){
                   const t=tau*i/hands;
                   const path=v=>at(.784*cos(t)*cos(v*tau)-.213*sin(t)*sin(v*tau),
                     .719*sin(v*tau),.784*sin(t)*cos(v*tau)+.213*cos(t)*sin(v*tau));
                   strand(24,path,.123,i%2?brass:accent);
                   gem(path(.75),.154,.258,light,lamp);hang(path(.25))
                }
                gem(at(0,0,0),.178*R,.317*T,metal);hang(at(0,0,0));break
             }
             case 1:{ // glass bouquet
                for(let i=0;i<count;i++){
                   const a=i*tau/count;
                   const tip=blade(a,-.453,.113,a+.312,.12+.386*sin(a*3),.891,.163,i%2?glass:accent,i%2?pane:alloy);
                   gem(tip,.126,.242,light,lamp);hang(tip)
                }
                break
             }
             case 2:{ // double helix of woven colour
                for(const s of both){
                   const point=t=>f(t*tau*1.22,s*(.723-t*1.446),.556+.187*sin(PI*t));
                   strip(27,t=>[point(t),move(point(t),0,.107*T,0)],s===1?metal:accent);
                   for(let i=0;i<hands;i++)hang(point(i/hands))
                }
                break
             }
             case 3:{ // counterweighted open square frames
                for(let i=0;i<hands;i++){
                   const y=.68-1.301*i/(hands-1),a=i*.273;
                   const pt=k=>f(a+k*PI/2,y,.601+.22*sin(PI*i/(hands-1)));
                   for(let k=0;k<4;k++){
                      beam(pt(k),pt(k+1),.17,(i+k)%2?brass:wood,oak);
                      gem(pt(k),.133,.144,light,lamp);hang(pt(k),.021)
                   }
                }
                break
             }
             case 4:{ // a hanging rain chime
                const n=count*2;
                hoop(.771,.646,brass);
                for(let i=0;i<n;i++){
                   const a=tau*i/n,q=f(a,.771,.646),p=f(a,-.302-.33*sin(3*a),.646);
                   if(!(i%3))hang(q);beam(q,p,.103,i%3?glass:accent);
                   gem(p,.119,.129*T,i%2?brass:light,i%2?alloy:lamp)
                }
                break
             }
             case 5:{ // glass facets orbit an opaque core
                const n=count*2;
                for(let i=0;i<n;i++){
                   const p=f(tau*i*.38197,.58-1.196*i/n,.531+.192*cos(3*i));
                   gem(p,.147*R,.143*T,band[(i+phase)%6],i%3?alloy:pane);hang(p,.023)
                }
                gem(at(0,0,0),R*.21,T*.284,brass);hang(at(0,0,0));break
             }
             case 6:{ // suspended cloisonné lantern
                const n=8+phase%4;
                for(let j=0;j<n;j++){
                   const a=tau*j/n;
                   const pt=(t,v=0)=>f(a+v,.69-1.38*t,.173+.533*sin(PI*t));
                   strip(9,t=>[pt(t),pt(t,tau/n*.871)],j%3?glass:accent,j%3?pane:alloy,false);
                   strand(9,t=>pt(t),.093,j%2?metal:light,j%2?alloy:lamp);
                   if(j%2===0)hang(pt(0))
                }
                hoop(-.689,.176,brass);break
             }
             case 7:{ // a fan of pleated paper
                const n=count+4;
                for(let i=0;i<n;i++){
                   const t=tau*i/n,Y=.53*sin(t*3+.2*phase);
                   const A=f(t,Y,.886),B=f(t+.31,Y+.164,.816),C=f(t,-.193,.136);
                   tri(A,B,C,i%2?pearl:wood,i%2?plain:oak);
                   beam(A,C,.068,metal);hang(A,.024)
                }
                break
             }
             case 8:{ // young leaves descending through the opening
                const n=count+4;
                for(let i=0;i<n;i++){
                   const a=tau*i*.38197,h=.638-1.212*i/n;
                   const p=blade(a,h,.203,a+.352,h+.113,.879,.124,i%2?leaves:metal,i%2?plain:alloy);
                   hang(p,.029);gem(p,.099,.178,light,lamp)
                }
                break
             }
          }
          return
       }
       switch(key){
          case 'step':{
             const loops=3+phase%3;
             for(let i=0;i<loops;i++){
                const y=mix(-.738,.651,i/(loops-1)),a=1.843*i,r=.84-.118*(i%3);
                const p=(t,u)=>f(t,y+.164*sin(t+a)+u,r+.043*cos(2*t-a));
                strip(32,t=>[p(t*tau,0),p(t*tau,.106)],i%2?brass:pearl);
                for(let k=0;k<3;k++)hang(p(k*tau/3,.1))
             }
             gem(at(0,0,0),R*.223,min(R*.369,.58*T),glass,pane);
             hang(at(0,0,0));break
          }
          case 'bay':{
             // Glass blades descend into the inverted rain oculus.
             for(let i=0;i<24;i++){
                const a=tau*i/24,b=a+.688;
                const root=blade(a,.73,.897,b,-.26,.206,.071,i%2?glass:brass,i%2?pane:alloy);
                if(!(i%4))hang(f(a,.73,.897));
                const t=-.73+.14*sin(3*a+phase);
                const drop=f(b,t,.188);
                beam(root,drop,.044,glass,alloy);
                gem(drop,R*.047,T*.079,light,lamp)
             }
             hoop(.73,.897,metal);hoop(-.26,.203,light,lamp,.088);break
          }
          case 'aero':{
             // A flock of folded planes, rising above the concourse.
             const count=hero?19:11;
             for(let i=0;i<count;i++){
                const a=tau*i/count+sin(i+phase)*.231,y=.65-1.26*i/count;
                const r=.362+.27*hash(i+11,index+97);
                const nose=f(a+.542,y+.116,r),tail=f(a-.394,y,r),breast=f(a,y-.132,r);
                for(let j of both){
                   const wing=f(a-.101,y+.18+j*.062,r+j*.302);
                   tri(nose,wing,breast,j>0?pearl:glass,plain);
                   tri(wing,tail,breast,metal,alloy);
                   edge(nose,wing,.052,light,lamp)
                }
                hang(breast,.021)
             }
             break
          }
          case 'work':{
             const wheel=(x0,y,z0,d,teeth)=>{
                const cog=(t,depth)=>at(x0+d*cos(t),y+d*.776*sin(t),z0+depth);
                for(let i=0;i<teeth;i++){
                   const a=tau*i/teeth,b=tau*(i+1)/teeth;
                   const A=cog(a,.056),B=cog(b,.056);
                   beam(A,B,.21,metal);
                   beam(cog(a,-.056),cog(b,-.056),.157,brass);
                   beam(A,cog(a,-.056),.109,brass);
                   if(i%3===0)beam(A,at(x0,y,z0),.119,brass);
                   if(i%3===1)gem(A,.183,.216,light,lamp)
                }
                hang(cog(PI*.5,0),.078,metal);
                gem(at(x0,y,z0),.394,.426,accent)
             };
             wheel(-.42,.253,-.16,.482,18);wheel(.362,-.248,.06,.551,24);
             wheel(.312,.514,.428,.259,12);
             break
          }
          case 'river':{
             // Interlocking bands around a tessellated gold globe.
             const half=min(R*.65,T*.631);
             const q=(i,j)=>polar(x,Y+half*sin(j),z,half*cos(j),i);
             const count=hero?24:16;
             for(let i=0;i<count;i++)for(let j=0;j<10;j++){
                const a=tau*i/count,b=tau*(i+1)/count,u=PI*(j/10-.5),v=PI*((j+1)/10-.5);
                const A=q(a,u),B=q(b,u),C=q(b,v),D=q(a,v);
                const c=dye(0x855426,0xe9bd71,hash(i,j)*.71+.22);
                if((i+j)%7)face(A,B,C,D,c,alloy);
                else face(A,B,C,D,glass,pane);
                if(j%2===0)edge(D,C,.047,light,lamp)
             }
             for(let i=0;i<3;i++){
                const p=t=>f(t,.376*sin(t+i*tau/3),.871-.081*i);
                strand(28,t=>p(t*tau),.137,i===1?light:metal,i===1?lamp:alloy);
                hang(p(PI*.5-i*tau/3))
             }
             hang(q(0,PI/2),.153);break
          }
          case 'east':{
             for(let i=0;i<5;i++){
                const p=t=>t*tau*.427+i*tau/5;
                const weave=t=>[f(p(t),.74-1.52*t,.83-.281*sin(t*PI)),f(p(t)+.635,.74-1.52*t,.613+.214*sin(t*PI))];
                strip(14,weave,i%2?brass:glass,i%2?alloy:pane);
                for(const a of weave(0))hang(a)
             }
             break
          }
          case 'south':{
             // Curled pages of a suspended book.
             for(let k=0;k<3;k++){
                const offset=-.578+k*.527;
                for(let i of both){
                   for(let j=0;j<3;j++){
                      const page=t=>{
                         const h=offset+.289*sin(PI*t*.83)+j*(.067*t+.006)-.127*t;
                         return [at(i*.766*t,h,-.443),at(i*.766*t,h+.048*t,.443)]
                      };
                      strip(7,page,j===0?wood:j===1?brass:stone,j===0?oak:plain,j===0);
                      if(j===2)for(const a of page(.776))hang(a)
                   }
                }
             }
             break
          }
          case 'pier':{
             const fish=(a,y,r,k)=>{
                const head=f(a+.583,y+.062,r),neck=f(a+.236,y+.12,r),tail=f(a-.41,y-.122,r);
                const belly=f(a+.096,y-.157,r);
                const cap=f(a+.178,y+.312,r);
                for(let j of both){
                   const fin=f(a-.06,y+.188,r+j*.181),fluke=f(a-.791,y-.047,r+j*.29);
                   tri(head,neck,fin,k,alloy);
                   tri(head,belly,fin,k,alloy);
                   tri(belly,tail,fin,k,alloy);
                   tri(neck,tail,fin,k,alloy);
                   tri(tail,fluke,mid(tail,fin,.316),metal,alloy);
                   edge(fin,fluke,.062,light,lamp)
                }
                tri(neck,cap,mid(neck,tail,.614),accent,alloy);hang(neck)
             };
             fish(0,.258,.594,glass);fish(PI,-.279,.584,brass);
             for(let i=0;i<9;i++){
                const a=tau*i/9,p=f(a,.541*sin(2*a+phase),.862);
                gem(p,.184,.203,i%2?glass:pearl);hang(p,.018)
             }
             break
          }
          case 'arts':{
             const count=hero?37:23;
             for(let i=0;i<count;i++){
                const a=tau*i*.3819,r=.28+.52*hash(i,phase+19);
                const p=f(a,.493*cos(a*2)+.34*(hash(i,phase)-.5),r);
                gem(p,R*(.067+.107*hash(i,79)),T*(.091+.139*hash(i,17)),band[i%6],i%4===3?pane:alloy);
                hang(p,.018)
             }
             break
          }
          case 'reef':{
             // Branching pink coral, with pearl-like terminals.
             for(let i=0;i<7;i++){
                const a=tau*i/7;
                const foot=at(0,-.736,0),p=f(a,-.322,.356),top=f(a,.451+.262*cos(3*a),.663);
                beam(foot,p,.189,accent);beam(p,top,.167,accent);hang(top);
                for(let j of both){
                   const tip=f(a+j*.253,.337+.146*cos(3*a),.941);
                   beam(mid(p,top,.356),tip,.146,accent);
                   gem(tip,.2,.242,light,lamp)
                }
                gem(top,.247,.261,pearl)
             }
             break
          }
          case 'grove':case 'forest':{
             const fern=key==='forest',count=fern?15:10;
             const stem=t=>f((fern?1.34:2.259)*tau*t,.716-1.467*t,fern?.576*(1-t)+.131:.364);
             strand(41,stem,.137,brass);
             for(let j=0;j<count;j++){
                const t=j/count,a=(fern?1.34:2.259)*tau*t,v=.716-1.467*t;
                const r=fern?.576*(1-t)+.131:.364;
                for(const i of both){
                   const tip=blade(a,v,r,a+.47*i,v+(fern?.153:.237),fern?.958-.23*t:.843,fern?.093:.141,
                      i<0?leaves:metal,i<0?plain:alloy);
                   if(!(j%4))hang(tip,.02)
                }
             }
             hang(stem(0),.072);break
          }
          case 'lake':{
             // A freestanding fluted glass vortex with suspended drops.
             hoop(.82,.68,brass);hoop(-.796,.343,light,lamp);
             for(let i=0;i<21;i++){
                const a=tau*i/21;
                const p=(t,k)=>f(a+k+.56*t,.82-1.616*t,.136+.544*(1-t)**3+.207*t**4);
                strip(9,t=>[p(t,0),p(t,.217)],i%4===0?light:glass,i%4===0?lamp:pane,false);
                if(i%3===0)hang(p(0,0));
                const drop=f(a,.407*sin(3*a+phase),.79);
                hang(drop,.018);gem(drop,.102,.347,glass)
             }
             break
          }
          case 'jade':{
             const twist=t=>[f(t*tau*2.16,.709-1.437*t,.873),f(t*tau*2.16,.698-1.437*t,.624)];
             strip(57,twist,[metal,glass,glass],alloy);
             for(let j=0;j<13;j++){
                const p=twist(j/13)[0];
                hang(p,.021);gem(move(p,0,-.31,0),.146,.351,j%3===1?light:accent)
             }
             break
          }
          case 'head':{
             // Glowing lantern cage, horizon rings and Fresnel prism lips.
             for(let i=0;i<9;i++){
                const y=-.497+i*.126;
                hoop(y,.414+.154*cos(2*y),i%2?metal:light,i%2?alloy:lamp,.176)
             }
             for(let i=0;i<10;i++){
                const a=tau*i/10,top=f(a,.547,.61),low=f(a,-.536,.61);
                beam(top,low,.122,brass);beam(top,at(0,.819,0),.096,brass);
                beam(low,at(0,-.787,0),.092,brass);
                if(i%2)hang(top)
             }
             gem(at(0,0,0),.288,.516*T,light,lamp);break
          }
          case 'north':{
             const count=16+phase;
             for(let i=0;i<count;i++){
                const a=tau*i/count,y=.293*cos(3*a+phase*.39),r=.521+.283*sin(a*2);
                const q=f(a,y+.399,r),p=f(a+.479,y-.406,r);
                hang(q,.034);
                beam(q,p,.108,i%2?wood:brass,i%2?oak:alloy);
                gem(p,.132,.241,i%3?stone:light)
             }
             break
          }
          case 'fruit':{
             for(let i=0;i<10;i++){
                const a=tau*i/10;
                const tip=blade(a,-.471,.09,a+.271,.319,.933,.242,i%2?accent:glass);
                blade(a-.237,-.036,.057,a,.671,.589,.161,i%3?brass:pearl);
                hang(tip,.028)
             }
             gem(at(0,-.481,0),R*.161,T*.219,brass);hang(at(0,-.467,0));break
          }
          case 'woods':{
             // Layered cedar scales, turned about a single suspension.
             for(let j=0;j<5;j++){
                const y=.649-j*.281,r=.441+.49*sin(j*.682);
                for(let i=0;i<8;i++){
                   const a=tau*i/8+j*.352;
                   blade(a,y,.043,a+.216,y-.399,r,.137,i%3?wood:metal,i%3?oak:alloy)
                }
             }
             hang(at(0,-.75,0),.103);break
          }
          case 'riverbend':{
             const count=7+phase%3;
             for(let i=0;i<count;i++){
                const a=tau*i/count,y=.414*sin(a*2),r=.689,p=f(a,y,r);
                hang(p);const w=min(.156*R,.94);
                m.bulb(...p,w,w*1.269,w,i%3===1?accent:light,i%3===1?marble:lamp);
                beam(move(p,0,-w*1.24,0),move(p,0,-w*2.01,0),.079,brass)
             }
             const crescent=t=>[at(.563*cos(t*tau),.667*sin(t*tau),0),at(.47*cos(t*tau)+.09,.637*sin(t*tau),.058)];
             strip(32,crescent,brass);hang(crescent(.25)[0]);break
          }
          case 'falls':{
             // A descending waterfall of suspended organ pipes.
             for(let i=0;i<27;i++){
                const a=tau*i/27,y=-.46+.316*cos(a*3+phase),p=f(a,y,.641+.15*sin(a*2)),q=move(p,0,(.698-y)*T,0);
                beam(q,p,R*.043,i%5===0?accent:i%3?metal:glass);
                beam(p,move(p,0,-.31,0),R*.042,light,lamp);hang(q,.026)
             }
             break
          }
          case 'garden':{
             const count=6;
             for(let i=0;i<count;i++){
                const a=tau*i/count,q=f(a,.648-.22*sin(a),.62),p=move(q,0,-T*(1.044+.153*cos(2*a)),0);
                beam(q,p,.274,brass);hang(q,.071);
                for(let j=0;j<5;j++){
                   const v=j*tau/5,r=R*.102;
                   const A=move(q,r*cos(v),0,r*sin(v)),B=move(p,r*cos(v),.034,r*sin(v));
                   beam(A,B,.049,light,lamp);gem(B,.107,.227,glass)
                }
             }
             break
          }
          case 'resort':{
             const count=hero?9:6;
             for(let i=0;i<count;i++){
                const a=tau*i/count,t=i/count;
                const tip=blade(a,.59-1.13*t,.184,a+.662,.783-1.11*t,.877,.178,i%3===0?accent:pearl);
                const plume=blade(a,.57-1.13*t,.143,a-.359,.376-1.07*t,.716,.118,glass);
                hang(tip);hang(plume,.017)
             }
             break
          }
          case 'sail':{
             for(let i=0;i<5;i++){
                const a=tau*i/5,A=f(a,.791,.318),B=f(a,-.586,.833),C=f(a+.873,-.437,.533);
                const knot=move(mid(B,C),0,.406,0);
                hang(A);beam(A,B,.126,brass);beam(B,C,.087,light,lamp);
                tri(A,B,knot,i%2?glass:pearl,plain);tri(A,C,knot,i%2?pearl:glass,pane)
             }
             break
          }
          case 'quiet':{
             const count=7;
             for(let i=0;i<count;i++){
                const a=i*.451,v=.698-1.371*i/(count-1),s=.77-.32*(i%3)*.412;
                const p=f(a,v,s),q=f(a+PI,v,s),b=f(a+PI/2,v-.093,s*.61),c=f(a-PI/2,v-.09,s*.61);
                face(p,b,q,c,i%3?wood:pearl,i%3?oak:plain);edge(p,b,.125,light,lamp);edge(b,q,.113,metal);
                hang(p);hang(q)
             }
             break
          }
          case 'hearth':{
             // Three brass tiers with individual cut-glass lustres.
             for(let i=0;i<3;i++){
                const y=.518-i*.439,r=.798-.203*i,count=(4-i)*6;
                hoop(y,r,brass);hoop(y-.08,r,light,lamp,.07);
                for(let j=0;j<count;j++){
                   const a=tau*j/count,p=f(a,y-.211,r);
                   beam(p,f(a,y,r),.041,metal);gem(p,.108,.103*T,glass,pane);
                   if(!(j%6))beam(f(a,y,r),at(0,.747,0),.069,metal)
                }
             }
             hang(at(0,-.712,0),.123);gem(at(0,-.731,0),.337,.553,brass);break
          }
          case 'seaside':{
             for(let j=0;j<4;j++){
                const height=.56-j*.371;
                const cup=t=>[f(t*tau,height,.697+.082*j),f(t*tau,height-.237,.327+.038*j)];
                strip(24,cup,[metal,accent,accent,wood],marble);
                for(let i=0;i<3;i++)hang(cup(i/3)[0])
             }
             break
          }
          case 'red':{
             // Woven silk strips, lifting alternately over each crossing.
             for(let k=0;k<2;k++)for(let i=-4;i<=4;i++){
                const w=i*.136,y0=k?.086:-.086;
                const pt=(t,d)=>{
                   const b=t*1.29-.645,u=w+d;
                   const y=.536*sin(3*b+u*1.36)+y0*cos(PI*(b/.136+i));
                   return k?at(u,y,b):at(b,y,u)
                };
                strip(21,t=>[pt(t,.041),pt(t,-.041)],k?metal:i%2?accent:glass,alloy);
                hang(pt(0,0),.023);hang(pt(1,0),.023)
             }
             break
          }
          case 'lodge':{
             const count=7;
             for(let i=0;i<count;i++){
                const a=tau*i/count,r=i%2?.562:.689;
                const y=.372*sin(2*a+phase),p=f(a,y,r),rise=.346*T;
                gem(p,R*(i%2?.207:.267),rise,i%2?metal:glass,i%2?alloy:pane);
                hang(move(p,0,rise,0),.052)
             }
             gem(at(0,0,0),R*.238,.827*T,stone);
             hang(at(0,.821,0),.065);break
          }
       }
    }
 }
 return {styles,draw}
})();
