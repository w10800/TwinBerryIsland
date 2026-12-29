// Moon Bay: a continuous staircase, private screening salon and glazed sleeping gallery.
(()=>{
setFrame();group=world;
const X=-5,B=-6.35,S=1.65,quartz='#fff2cf',brass='#e8b878',mahogany='#73452d',cedar='#bd8656',seaGlass='#207878',ink='#113f48';
// Deep tropical water and reflected caustics share a clock and the scene's seamless noise.
const reefAtlas=typeof islandTextures!=='undefined'?islandTextures:{};
const suiteTexture=k=>({value:reefAtlas[k]||lut});
const reefUniforms={timber:suiteTexture('wood'),timberN:suiteTexture('woodN'),linenMap:suiteTexture('fabric'),linenN:suiteTexture('fabricN'),rockLayer:suiteTexture('rock'),rockLayerN:suiteTexture('rockN'),seabed:suiteTexture('sand'),t:waveTime,night:nightMix,pattern:{value:lut},film:{value:0},bedLight:{value:new T.Vector2(1,1)}};
const reefMath=`
uniform float t,night,film;
uniform vec2 bedLight;
uniform sampler2D pattern,timber,timberN,linenMap,linenN,rockLayer,rockLayerN,seabed;
varying vec3 wp,nt,paint;
float speck(vec2 p){return texture2D(pattern,p).b;}
float cloud(vec2 p){return texture2D(pattern,p).r;}
float refractLines(vec2 p) {
 vec2 uv=p*.044+vec2(t*.006,-t*.003);
 vec2 drift=texture2D(pattern,uv*.29).gr;
 vec3 m=texture2D(pattern,uv*.7+drift*.123+vec2(.008,.005)*t).rgb;
 vec3 k=texture2D(pattern,mat2(.8,.6,-.6,.8)*uv*.63-.13*drift-vec2(.002,.006)*t).rgb;
 vec2 v=abs(vec2(m.g+.19*k.r,k.g+.25*m.r)-vec2(.599,.624));
 return 1.-smoothstep(.003,.062,min(v.x,v.y));
}
vec3 finishLuma(vec3 c){return pow(max(c,vec3(0.)),vec3(.45454));}
vec3 hueFalloff(vec3 c,float d){
 float h=clamp((wp.y+8.6)*.122,0.,1.);
 c*=vec3(.55,.77,.88)+h*.5;
 vec3 haze=mix(vec3(.018,.16,.255),vec3(.006,.55,.60),h);
 return mix(c,haze,1.-exp(-d*vec3(.059,.033,.029)))*mix(1.,.43,night);
}
`;
const reefVert=`
varying vec3 wp,nt,paint;
void main(){
 vec4 p=vec4(position,1.);vec3 n=normal;
 paint=vec3(1.);
 #ifdef USE_COLOR
 paint=color;
 #endif
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 mat3 b=mat3(instanceMatrix);
 n=b*(n/max(vec3(1e-8),vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]))));
 #endif
 #ifdef USE_INSTANCING_COLOR
 paint=instanceColor;
 #endif
 nt=normalize(mat3(modelMatrix)*n);
 wp=(modelMatrix*p).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
const reefMat=(frag,extra={})=>new T.ShaderMaterial({uniforms:reefUniforms,side:T.DoubleSide,vertexShader:reefVert,fragmentShader:reefMath+frag,...extra});
const loungeFrag=`
float cone(vec3 p,vec3 n,vec3 v){
 vec3 l=p-wp;float d=dot(l,l);
 float rim=pow(max(0.,dot(reflect(-normalize(l),n),v)),22.);
 return (.24+.76*max(.0,dot(normalize(l),n))+.42*rim)/(1.+d*1.63);
}
void main(){
 vec3 n=normalize(nt);if(!gl_FrontFacing)n=-n;
 vec3 q=wp+vec3(5.,6.35,0.);
 vec3 v=normalize(cameraPosition-wp);
 vec3 base=paint;
 float edge=.3+.7*abs(dot(n,normalize(vec3(-.25,1.,-.2))));
 float expo=1.-.58*night;
 // Very fine horizontal timber fibre, alternating the board cuts at their seams.
 vec2 rect=vec2(wp.x+.6*wp.z,wp.z+.2*wp.y);
 if(abs(n.y)<.67)rect=vec2(wp.y,wp.x*.68+wp.z);
 vec3 ptex=texture2D(pattern,rect*.22).rgb;
 vec3 p2=texture2D(pattern,rect*vec2(.095,1.12)+ptex.r*.148).rgb;
 float grain=sin(rect.y*98.+15.*p2.g+29.*ptex.r);
 vec2 texUV=vec2(rect.y,rect.x)*vec2(.29,.183);
 vec3 timberSample=texture2D(timber,texUV).rgb;
 vec2 relief=texture2D(timberN,texUV).rg-.5;
 float lum=.78+.16*p2.g+.13*(p2.b-.5)+.035*grain;
 lum*=clamp(.73+sqrt(dot(timberSample,vec3(.26,.64,.10)))*1.71,.6,1.53);
 n=normalize(n+.24*vec3(relief.y,relief.x*.72,relief.x));
 #ifdef FABRIC
 vec2 f=vec2(wp.x+.37*wp.y,wp.z+.72*wp.y);
 vec2 weaveUV=vec2(f.x*.86,f.y*1.30);
 vec3 fabricSample=texture2D(linenMap,weaveUV).rgb;
 vec2 threads=texture2D(linenN,weaveUV).rg-.5;
 n=normalize(n+.31*vec3(threads.x,threads.y,threads.x));
 lum=.72+.19*(speck(f*.326)-.41)+.35*sqrt(fabricSample.r)+.053*abs(sin(f.x*178.)*cos(f.y*197.));
 lum+=.03*sin(21.*f.x+9.*ptex.g)*sin(14.*f.y+ptex.g);
 #endif
 #ifdef CHALK
 vec3 mineral=texture2D(rockLayer,rect*.351).rgb;
 lum=clamp(.779+.537*dot(mineral,vec3(.26,.64,.1))+.165*ptex.g,.68,1.215);
 #endif
 #ifdef ALLOY
 lum=.934+.118*ptex.g+.018*grain;
 #endif
 vec3 rgb=vec3(0.);float occ=1.;
 if(q.z>=0.) {
  vec3 lp=vec3(abs(q.x)-2.35,q.y-1.12,q.z-4.49);
  float inset=length(lp);
  vec3 bounce=vec3(.148,.408,.504)*(.64+.74*edge);
  float glint=refractLines(vec2(q.x*.86+q.y*.58,q.z-q.y*.27));
  rgb=(vec3(.23,.17,.12)+bounce*(.96+glint*.54)*expo)*base;
  rgb+=glint*vec3(.007,.04,.045)*expo;
  float bedside=bedLight.x*cone(vec3(-7.498,-5.261,4.410),n,v)
               +bedLight.y*cone(vec3(-2.743,-5.196,4.508),n,v);
  rgb+=vec3(1.,.522,.205)*(base+.066)*bedside*2.86;
  float e0=exp(-abs(q.y-.16)*2.);
  float aisle=exp(-abs(q.z-5.7)*.45)*exp(-abs(abs(q.x)-3.)*.86);
  rgb+=vec3(.03,.077,.072)*e0*aisle*expo;
  float ledge=pow(max(0.,abs(q.x)*.175),5.);
  rgb+=ledge*(.43+.32*glint)*vec3(.06,.26,.26);
  float rim=pow(max(0.,dot(n,normalize(vec3(.375,.87,-.39)+v))),21.);
  rgb+=rim*vec3(.038,.091,.10)*expo;
  float softBounce=pow(max(.0,dot(normalize(n+v*.63),normalize(vec3(.32,.70,.68)))),4.);
  rgb+=base*vec3(.08,.14,.13)*softBounce*expo;
  float arch=min(abs(wp.z-3.16),min(abs(wp.z-7.13),abs(wp.z-10.36)));
  occ*=.856+.144*smoothstep(.0,.71,arch);
  if(q.y>.1&&q.y<.95){
   vec2 p=abs(q.xz-vec2(0.,5.73))-vec2(1.61,1.52);
   occ*=.65+.35*smoothstep(.12,.93,q.y);
   if(q.y<.66)occ*=.76+.24*smoothstep(.0,.41,length(max(vec2(.0),p)));
  }
  occ*=mix(.51,1.,smoothstep(.0,.51,5.61-abs(q.x)));
  if(q.y<.11) {
   vec2 b=abs(vec2(q.x,q.z-5.8))-vec2(1.65,1.47);
   occ*=.44+.56*smoothstep(.0,.67,length(max(vec2(.0),b)));
   occ*=.46+.54*smoothstep(.38,.87,length(lp.xz));
   occ*=.62+.38*smoothstep(.45,1.05,length(vec2(abs(q.x)-4.,(q.z-7.65)*.52)));
  }else occ*=.64+.36*smoothstep(.03,.67,q.y);
  occ*=.69+.31*smoothstep(.0,.43,min(abs(q.z),abs(q.z-10.3)));
 } else if(q.z> -10.12) {
  // Cove strips, wall grazers, carpet bounce and screen spill.
  float edgeZ=min(-q.z,q.z+10.);
  float down=clamp((3.63-q.y)*.24,.015,.95);
  float roomLight=mix(1.26,.45,film);
  rgb=(vec3(.30,.25,.19)*(.69+.44*edge)+vec3(.046,.10,.122))*base;
  float lamps=0.;
  for(int i=0;i<4;i++){
   float xx=(i==0?-13.:(i==1?-8.:(i==2?1.16:3.)));
   float zz=i==2?clamp(floor((q.z+7.86)/1.92),0.,2.)*1.92-6.896:(q.z<-5.?-8.704:-1.296);
   lamps+=cone(vec3(xx,i==2?-3.774:-3.152,zz),n,v);
  }
  float grazing=(.35+.65*smoothstep(.24,.81,sin(q.x*2.53)*.5+.5))*exp(-max(0.,edgeZ)*1.85);
  float lstrip=exp(-max(0.,edgeZ)*1.45-abs(3.3-q.y)*.77);
  float lwall=exp(-abs(q.x-8.7)*1.1);
  rgb+=vec3(1.,.566,.248)*(base+.055)*(lamps*2.6+grazing*(1.-down)*.82+lstrip*2.5+lwall*.81);
  rgb*=roomLight;
  rgb+=mix(vec3(.012,.062,.074),vec3(.46,.24,.13),film)*exp(-abs(q.x+9.56)*.42-abs(q.z+5.)*.14);
  rgb+=vec3(.04,.14,.17)*exp(-abs(q.z)*.55-abs(q.x)*.73);
  occ*=.52+.48*smoothstep(.0,.34,edgeZ);
  float floorBounce=exp(-q.y*1.7)*exp(-abs(q.x+4.)*.38);
  rgb+=floorBounce*(1.-film*.6)*vec3(.071,.039,.022);
  occ*=1.-.29*smoothstep(.78,1.,cos(19.635*q.x))*(1.-smoothstep(.04,.51,edgeZ));
  occ*=.61+.39*smoothstep(.0,.36,q.y);
  if(q.y<.065)occ*=.5+.5*smoothstep(.1,1.,length(max(abs(vec2(q.x+5.55,q.z+5.))-vec2(.59,3.1),vec2(0.))));
 } else {
  float side=abs(q.x);
  float top=clamp((-q.z-12.)*.075,.0,1.);
  float stairGlow=pow(.5+.5*cos((q.z+22.84)*6.444),5.);
  rgb=base*(vec3(.27,.26,.22)+edge*vec3(.26,.31,.34)+top*vec3(.56,.46,.35)*expo);
  rgb+=vec3(1.,.53,.19)*(base+.12)*exp(-abs(side-1.73)*2.7)*(.36+stairGlow*.83);
  rgb+=vec3(.015,.12,.15)*exp(-(abs(q.z+10.))*.34);
 }
 #ifdef ALLOY
 float reflection=dot(reflect(-v,n),normalize(vec3(.48,.861,.458)));
 rgb+=vec3(.128,.164,.168)*(.39*pow(1.-abs(dot(n,v)),3.)+pow(max(.0,reflection),12.));
 #endif
 #ifdef BRASS
 float glare=pow(1.-abs(dot(n,v)),3.);
 rgb+=vec3(.26,.18,.07)*(.15+glare);
 #endif
 rgb*=lum*occ*.852;
 // Broad shoulder on bright cushions keeps the weave visible under caustics.
 rgb/=1.+.53*max(vec3(.0),rgb-.61);
 gl_FragColor=vec4(finishLuma(rgb),1.);
}`;
const timberM=reefMat(loungeFrag);
const timberC=reefMat(loungeFrag,{vertexColors:true});
const clothM=reefMat(loungeFrag,{defines:{FABRIC:1}});
const goldM=reefMat(loungeFrag,{defines:{BRASS:1}});
const gball=new T.SphereGeometry(1,26,18), canG=new T.CylinderGeometry(1,1,1,48);
const puck=(x,y,z,r,h,c,m=wood)=>put(canG,c,[x,y,z],[r,h,r],null,m);
const cloudP=[];
function aura(x,y,z,s){cloudP.push([x,y,z,s])}
function tintRoom(g){
 g.traverse(m=>{
  if(m.material===instWood)m.material=timberM;
  if(m.material===wood)m.material=timberC;
  if(m.isMesh){m.castShadow=false;m.receiveShadow=false}
 })
}



const glow=new T.MeshBasicMaterial({color:0xffdb99,toneMapped:false});
const pearl=new T.MeshBasicMaterial({color:0xbefcee,toneMapped:false});
const stairs=z=>S-clamp((z+23)/13,0,1)*8;
const hidden=(x,z)=>x>-15&&x<5&&z>=-10&&z<0.1||x>-10.66&&x<.66&&z>=0&&z<10.45;
const shaft=(x,z)=>Math.abs(x-X)<1.8&&z> -24&&z< -9.9;
game.subsea=(x=P.x,y=P.y,z=P.z)=>{return y< -2.15&&hidden(x,z)||shaft(x,z)&&(y< -2.15||z< -15.85&&y<2.2)&&!state.travel};
game.surface((x,z,ref)=>{
 if(shaft(x,z)&&(z< -15.85||ref< -2.15))return stairs(z);
 if(ref< -2.15&&hidden(x,z))return B;
 return null
});
// The flat inlet is viewed from BELOW its front-sided terrain. At x=0
// the adjacent core tiles both append a vertical LOD skirt, from -1.5
// down to -2.712. That ribbon faces the eye even though the bed does not.
// Weld only duplicate skirt vertices on the matched, flat stretch inside
// the reef shell. Keep the survey, top grid, shared index and LOD intact.
function settleReefSeams(tiles){
 if(!tiles)return;
 for(const tile of tiles.children){
   const g=tile.geometry,n=g?.userData.grid,b=g?.boundingBox;
   if(!b||n!==80||b.min.x>0||b.max.x<0||b.min.z>0||b.max.z<0)continue;
   const p=g.attributes.position,stride=n+1,K=stride*stride;
   if(p.count!==K+4*stride)continue;
   let dirty=false;
   for(let i=0;i<stride;i++){
     for(const [j,a] of [[K+i,i],[K+stride+i,K-1-i],
          [K+2*stride+i,K-stride-i*stride],[K+3*stride+i,n+i*stride]]){
       const x=p.getX(j),z=p.getZ(j);
       if(!((x===0&&z>=0&&z<45)||(z===0&&abs(x-X)<40)))continue;
       if(p.getY(a)!==-1.5||p.getX(a)!==x||p.getZ(a)!==z||p.getY(j)>=-1.5)continue;
       p.setY(j,p.getY(a));dirty=true
     }
   }
   if(dirty)p.needsUpdate=true
 }
}
if(typeof landTiles!=='undefined')settleReefSeams(landTiles);
// Discard only within the stair enclosure. The rest of the bay remains swimmable.
for(let m of [seaMat,landMat]){
 let old=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'-suite';
 m.onBeforeCompile=function(s,...args){old.call(this,s,...args);
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(abs(wPos.x+5.)<1.81 && wPos.z> -23.04 && wPos.z< -15.68)discard;\n')
 };m.needsUpdate=true
}
const block=(x,z,w,d)=>game.block(x,z,w,d,0,-9,-2.12);
const lamp=(x,y,z,w,h,d,mat=glow)=>box(x,y,z,w,h,d,'#ffffff',0,mat);
const orb=(x,y,z,r,c,m=wood)=>put(bushG,c,[x,y,z],[r,r,r],null,m);
function ring(x,y,z,rx,ry,c,r=.05,arc=PI){
 for(let i=0;i<64;i++){let p=j=>[x+rx*cos(arc*j/64),y+ry*sin(arc*j/64),z];bar(p(i),p(i+1),r,c)}
}
function sign(x,y,z,words,size=3,a=0){
 const paper=signPaper10(),tex=paper.texture(768,160,g=>{
 g.fillStyle='#163f43';g.fillRect(0,0,768,160);g.strokeStyle='#e7c282';g.lineWidth=5;g.strokeRect(6,6,756,148);g.textAlign='center';g.fillStyle='#ffe6ac';g.font='bold 72px "PingFang SC", sans-serif';g.fillText(words,384,105);
 },words);
 const signMat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});paper.bind(signMat);
 let mesh=new T.Mesh(new T.PlaneGeometry(size,size*160/768),signMat);mesh.rotation.y=a;mesh.position.set(x,y,z);(y< -2?group:scene).add(mesh)
}
flush();const porch=new T.Group();scene.add(porch);group=porch;
box(X,1.49,-23.72,5.5,.32,1.46,quartz);
game.floor(X,-23.72,5.5,1.46,0,1.65);
hip(X,4.86,-19.98,6.5,10.5,1.41,cedar);
box(X,4.72,-19.96,4.3,.31,8.4,mahogany);
// The entrance is visible from the strand and the dining terrace.
for(let k of [-1,1]){
 const x=X+2.123*k;
 for(let q of [1.874,4.156])box(x,q,-19.88,.107,.101,8.174,'#543321');
 for(let q of [1.94,4.09])box(x+.023*k,q,-19.88,.095,.031,8.19,'#c89044');
 for(let j=0;j<3;j++){
  const z=-22.814+j*2.58;
  if(k>0||j===1){
    box(x,3.08,z,.174,1.51,.435,mahogany);
    box(x+.127*k,3.125,z,.18,.709,.223,'#dcc9a8');
    lamp(x+.198*k,3.107,z,.112,.631,.212);
    pointLamp(x+.31*k,3.1,z,1.82,.71);
    for(let t of [-1,1]){
     box(x+.20*k,3.103,z+.11*t,.135,.711,.027,mahogany);
     box(x+.18*k,3.104+.344*t,z,.228,.047,.284,mahogany)
    }
  }
 }
 for(let i=0;i<12;i++)box(x,4.389,-23.67+i*.707,1.557,.087,.091,'#94603c');
}
sign(X,4.23,-24.23,'月下眠   ·   海底套房',3.07,PI);
sign(X,.16,-16.025,'月牙湾  ·  B1',2.37,PI);
for(let k of [-1,1]){
 let x=X+1.88*k;
 box(x,2.11,-19.89,.25,5.58,8.04,cedar);
 game.block(x,-19.89,.25,8.04,0,-3.38,4.91);
 for(let i=0;i<=12;i++){
  let z=-23.79+i*.644;
  box(x+k*.145,2.33,z,.126,4.87,.113,mahogany);
 }
 box(x,3.16,-24,.33,3.35,.37,mahogany);
 planter(X+2.35*k,-23.91,.51,1.65);
 lamp(x,3.45,-24.32,.27,.51,.28);aura(x,3.47,-24.45,1.24);for(let j of [-1,1]){box(x+.137*j,3.45,-24.47,.036,.58,.03,mahogany);box(x,3.45+j*.26,-24.47,.337,.04,.03,mahogany)}
 box(x,3.19,-24.32,.34,.08,.29,mahogany);
}
box(X,2.1,-15.81,3.8,5.21,.22,mahogany);game.block(X,-15.81,3.88,.26,0,-.54,7);
for(let j=-8;j<=8;j++)box(X+j*.218,2.69,-15.66,.119,3.94,.091,cedar);
box(X,2.74,-15.562,3.11,2.27,.14,ink);
ring(X,3.02,-15.444,.51,.51,brass,.035,TAU);
orb(X,3.02,-15.406,.316,'#fff',pearl);
for(let i=0;i<14;i++){
 let p=j=>[X-1.24+.177*j,2.70+.046*sin(.87*j),-15.418];
 bar(p(i),p(i+1),.028,brass);
}
sign(X,2.19,-15.468,'海底卧室 · 绕至背面',2.87);
// Ceiling and wall screens slope with the enclosed stair below the sand.
let H=z=>stairs(z)+2.91;
for(let i=0;i<40;i++){
 let z=-23+(i+.5)*13/40,y=stairs(z);
 box(X,y-.109,z,3.67,.217,.328,i%2?cedar:'#c99766');
 box(X,y+.008,z+.142,3.55,.016,.029,brass);
 for(let k of [-1,1]){
  box(X+1.84*k,y+1.23,z,.2,4.01,.34,ink);
  box(X+1.72*k,y+1.38,z,.06,3.18,.09,mahogany);
  if(i%3===0)lamp(X+1.675*k,y+.29,z,.058,.067,.23)
 }
 if(i>22){box(X,y+2.99,z,3.8,.2,.35,cedar);ceilingAt(X,z,3.8,.35,y+2.89,y+3.1,"ceiling")}
}
for(let k of [-1,1]){
 game.block(X+k*1.82,-12.96,.29,6.54,0,-8,-1.43);
 bar([X+1.56*k,S+.92,-23],[X+1.56*k,B+.92,-10],.055,brass);
 for(let n=0;n<=10;n++)bar([X+1.56*k,S-.8*n,-23+1.3*n],[X+1.56*k,S+.92-.8*n,-23+1.3*n],.03,brass)
}
for(let i=0;i<5;i++){
 let z=-11.85+i*.45;
 box(X,B+3.56,z,3.62,.16,.58,mahogany)
}
flush();tintRoom(porch);const sub=new T.Group();scene.add(sub);group=sub;
const cushG=new T.BoxGeometry(1,1,1,15,8,12);
let vtx=cushG.attributes.position;
for(let j=0;j<vtx.count;j++){
 let v=new V().fromBufferAttribute(vtx,j),q=v.clone().clampScalar(-.38,.38);
 v.sub(q).normalize().multiplyScalar(.12).add(q);
 v.y+=Math.sign(v.y)*.043*(1.-4.*v.z*v.z)*(1.-4.*v.x*v.x);
 v.y+=.011*sin(v.x*32.+sin(7.*v.z)*.84)*sin(v.z*6.1);
 v.z+=.006*sin(45.*v.x+8.*v.y);vtx.setXYZ(j,v.x,v.y,v.z)
}
cushG.computeVertexNormals();
function pad(dx,dy,z,w,h,d,c,angle=0){put(cushG,c,[X+dx,B+dy,z],[w,h,d],new T.Quaternion().setFromEuler(new T.Euler(angle,0,0)),clothM)}

// All of the curved millwork, ceramics and matte metal fittings live in
// local indexed buffers. Draw once per finish, only inside the dry shell.
const shale=0x31464b,slate=0x586466,reed=0xbfaa8c,ivory=0xf0eada,brine=0x467a7c,
      shellWhite=0xe4ded0,copper=0xc49b71,carbon=0x233039,fig=0x8b5e4f;

const fittings=new T.Group();fittings.name='月下眠 · 弧面家具与器物';sub.add(fittings);
const localBatches=new Map();
const lampShade=new T.MeshBasicMaterial({color:0xffe2ab,toneMapped:false});
const glassLamp=new T.MeshBasicMaterial({color:0x182532,toneMapped:false});
glassLamp.name='影院 · 镜头指示';lampShade.name='影院 · 遮光灯';
function layer(kind){
   if(!localBatches.has(kind))localBatches.set(kind,{v:[],n:[],c:[],i:[]});
   return localBatches.get(kind)
}
const mat4=new T.Matrix4(),norm3=new T.Matrix3(),Mrot=new T.Quaternion(),pt=new V(),normal=new V();
function part(g,x,y,z,sx,sy,sz,col,kind='pot',q=null){
   const b=layer(kind),start=b.v.length/3,{position:p,normal:n}=g.attributes,C=color(col);
   if(q?.isQuaternion)Mrot.copy(q);
   else Mrot.setFromEuler(new T.Euler(...(q||[0,0,0]),'YXZ'));
   mat4.compose(pt.set(x,B+y,z),Mrot,normal.set(sx,sy,sz));norm3.getNormalMatrix(mat4);
   for(let j=0;j<p.count;j++){
      pt.fromBufferAttribute(p,j).applyMatrix4(mat4);
      normal.fromBufferAttribute(n,j).applyMatrix3(norm3).normalize();
      b.v.push(pt.x,pt.y,pt.z);b.n.push(normal.x,normal.y,normal.z);b.c.push(C.r,C.g,C.b)
   }
   for(let k=0;k<(g.index||p).count;k++)b.i.push(start+(g.index?g.index.getX(k):k))
}
function sealFittings(){
   for(const [name,b] of localBatches){
      const g=new T.BufferGeometry();
      for(const [name,a] of [['position',b.v],['color',b.c],['normal',b.n]])g.setAttribute(name,new T.Float32BufferAttribute(a,3));
      g.setIndex(b.i);g.computeBoundingSphere();
      const defines=name==='pot'?{CHALK:1}:name==='cloth'?{FABRIC:1}:name==='wood'?{}:{ALLOY:1};
      const material=reefMat(loungeFrag,{vertexColors:true,defines});
      const o=new T.Mesh(g,material);o.name='海底 · '+name;fittings.add(o)
   }
   localBatches.clear()
}
const cylinder=new T.CylinderGeometry(1,1,1,16),ellipsoid=new T.SphereGeometry(1,18,11),stemG=new T.CylinderGeometry(1,1,1,7);
const piece=(x,y,z,w,h,d,c,m='metal',rot)=>part(boxG,x,y,z,w,h,d,c,m,rot);
const roundel=(x,y,z,r,h,c,m='metal',rot)=>part(cylinder,x,y,z,r,h,r,c,m,rot);
const oval=(x,y,z,r,h,d,c,m='pot',rot)=>part(ellipsoid,x,y,z,r,h,d,c,m,rot);
function rod(p,q,r,c,k='metal'){
   const dir=new V(q[0]-p[0],q[1]-p[1],q[2]-p[2]),h=dir.length();
   if(h<.0001)return;
   part(stemG,(p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,r,h,r,c,k,
        new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()))
}
function bend(points,r,c,k='metal',segments=12){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new V(...a))),segments,r,6,false);
   part(g,0,0,0,1,1,1,c,k);g.dispose()
}
function turn(x,y,z,profile,c,k='pot',n=24,s=1,rot){
   const g=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),n);
   part(g,x,y,z,s,s,s,c,k,rot);g.dispose()
}
function edgeTop(x,y,z,w,d,h,r,c,k='wood'){
   const outline=new T.Shape(),u=w*.5,v=d*.5;
   outline.moveTo(-u+r,-v);outline.lineTo(u-r,-v);outline.quadraticCurveTo(u,-v,u,r-v);
   outline.lineTo(u,v-r);outline.quadraticCurveTo(u,v,u-r,v);outline.lineTo(-u+r,v);outline.quadraticCurveTo(-u,v,-u,v-r);
   outline.lineTo(-u,-v+r);outline.quadraticCurveTo(-u,-v,r-u,-v);
   const bead=min(.009,h*.21),g=new T.ExtrudeGeometry(outline,{depth:h-2*bead,bevelEnabled:true,bevelSize:bead,bevelThickness:bead,bevelSegments:2,curveSegments:5});
   part(g,x,y+bead,z,1,1,1,c,k,[-PI*.5,0,0]);g.dispose()
}
// Small printed matter is drawn only on first approach, like the wall
// studies. Type, diagrams and the index use the actual chapter or SKU.
function insetPrint(name,w,h,pixelW,pixelH,x,y,z,rotation,paint){
   const paper=signPaper10(),tex=paper.texture(pixelW,pixelH,paint,name);
   const mat=new T.MeshBasicMaterial({map:tex,side:T.FrontSide});paper.bind(mat);
   const frame=new T.Mesh(new T.PlaneGeometry(w,h),mat);
   frame.name=name;frame.position.set(x,y+B,z);
   frame.rotation.set(...rotation,'YXZ');sub.add(frame);return frame
}
function bookPrint(x,y,z,w,d,h,a,chapter){
   const name=['榕叶观察','海面上的燕鸥','','','','晚霞色谱'][chapter];
   insetPrint('手帐 · '+name,d-.01,w-.012,288,384,x,y+h+.0014,z,[-PI*.5,a+PI*.5,0],g=>{
      const dusk=chapter===5;
      g.fillStyle=dusk?'#48516b':chapter?'#e5e3cc':'#315b54';g.fillRect(0,0,288,384);
      g.save();g.beginPath();g.ellipse(144,172,108,117,0,0,TAU);g.clip();
      const sky=g.createLinearGradient(0,55,0,274);
      sky.addColorStop(0,dusk?'#987d99':'#8fb6ba');
      sky.addColorStop(1,dusk?'#f4b486':'#e6ead5');
      g.fillStyle=sky;g.fillRect(10,30,268,286);
      if(dusk){
         g.fillStyle='#ffe4a6';g.beginPath();g.arc(169,161,33,0,TAU);g.fill();
         for(let j=0;j<6;j++){
            g.beginPath();g.moveTo(10,305);
            for(let i=12;i<=288;i+=3){
               const t=i*.018+j*.86;
               g.lineTo(i,183+j*16+15*cos(t)+4*sin(t*3.1))
            }
            g.lineTo(281,310);g.fillStyle=['#846a7a','#7b7087','#695b78','#4a5776','#384866','#24374c'][j];g.fill()
         }
      }else if(chapter===1){
         g.fillStyle='#315562';g.beginPath();g.moveTo(53,196);
         g.quadraticCurveTo(94,136,139,145);g.quadraticCurveTo(165,115,228,96);
         g.quadraticCurveTo(192,129,161,160);g.lineTo(213,173);g.lineTo(145,177);
         g.quadraticCurveTo(104,161,53,196);g.fill();
         g.strokeStyle='#fffeef';g.lineWidth=6;g.beginPath();g.moveTo(79,173);g.quadraticCurveTo(112,149,142,154);g.stroke();
         for(let j=0;j<5;j++){
           g.strokeStyle=j%2?'#7fa7a8':'#588c98';g.lineWidth=2.6;
           g.beginPath();g.moveTo(22,220+j*10);g.bezierCurveTo(93,191+j*12,167,258+j,271,185+j*15);g.stroke()
         }
      }else{
         for(let j=0;j<5;j++){
            g.save();g.translate(146,249);g.rotate(-1.19+j*.61);
            g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-58,-65,-19,-119,0,-151);g.bezierCurveTo(41,-97,39,-55,0,0);
            g.fillStyle=['#7f9657','#346954','#52795c','#355c4f','#9da764'][j];g.fill();
            g.strokeStyle='#ebdeab';g.lineWidth=1.8;g.beginPath();g.moveTo(0,0);g.lineTo(0,-143);
            for(let n=2;n<7;n++){g.moveTo(0,-n*17+8);g.lineTo(16,-n*17-7);g.moveTo(0,-n*17);g.lineTo(-14,-n*17-16)}
            g.stroke();g.restore()
         }
      }
      g.restore();g.textAlign='center';g.fillStyle=chapter===1?'#204350':'#fff3ce';
      g.font='bold 32px "Songti SC","STSong",serif';g.fillText(name,144,343,254);
      g.font='16px Georgia';g.fillText('FIELD   /   0'+(chapter+1),144,32)
   })
}
function paperback(x,y,z,w,d,h,tint,a=0,chapter=-1){
   const p=(u,v,w0,W,H,D,C,K)=>piece(x+u*cos(a)+w0*sin(a),y+v,z-u*sin(a)+w0*cos(a),W,H,D,C,K,[0,a,0]);
   p(0,h*.5,0,w-.012,h-.008,d-.011,ivory,'pot');
   for(let t of [.002,h-.002])p(0,t,0,w,.004,d,tint,'cloth');
   p(-w*.5+.003,h*.5,0,.009,h,d,tint,'cloth');
   for(let f of [-.34,.34])p(-w*.5-.002,h*.5,d*f,.003,h*.764,.008,copper,'metal');
   if(chapter>=0)bookPrint(x,y,z,w,d,h,a,chapter)
}
function teacup(x,y,z,c,scale=1,dir=1){
   turn(x,y,z,[[.001,.001],[.063,.001],[.101,.015],[.1,.022],[.074,.014],[.001,.012]],ivory,'pot',20,scale);
   turn(x,y,z,[[.033,.011],[.036,.022],[.055,.031],[.067,.085],[.064,.098],[.059,.098],[.052,.067],[.011,.025]],c,'pot',24,scale);
   roundel(x,y+.083*scale,z,.058*scale,.004,0x74442d,'pot');
   const at=(u,h)=>[x+dir*scale*u,y+h*scale,z];
   bend([at(.058,.078),at(.09,.08),at(.099,.064),at(.083,.043),at(.052,.04)],.0058*scale,c,'pot',8)
}
function vase(x,y,z,c,h){
   const w=.31;
   turn(x,y,z,[[.001,0],[w*.881,0],[w,.057],[w,.593],[w*.961,.677],[.101,.791],[.092,.948],[.119,.958],[.092,.975],[.073,.944]],c,'pot',16,h);
   roundel(x,y+.904*h,z,.072*h,.018*h,shale);

}
function pinSpot(x,y,z,r=.069,mat=lampShade){
   roundel(x,y,z,r+.015,.054,slate);
   put(canG,0xffffff,[x,B+y-.029,z],[r,.006,r],null,mat)
}
function objectBlock(x,z,w,d,h,lo=0,k='seat'){game.block(x,z,w,d,0,B+lo,B+h,k)}
// Two signed marine studies, printed on a recessed paper ground. They
// are rasterised by the existing sign cache only when in camera range.
function tidePanel(x,y,z,w,h,a,plate){
   const tex=signPaper10().texture(960,512,(g,W,H)=>{
     let seed=253121+plate*99;
     const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
     g.fillStyle=plate?'#e6e2d4':'#0d3948';g.fillRect(0,0,W,H);
     g.save();g.translate(42,42);g.beginPath();g.rect(0,0,876,404);g.clip();
     const sea=g.createLinearGradient(0,0,260,410);
     sea.addColorStop(0,plate?'#dce6d6':'#315c67');sea.addColorStop(.54,plate?'#91bfb0':'#0e4653');sea.addColorStop(1,plate?'#3d7e81':'#092839');
     g.fillStyle=sea;g.fillRect(0,0,876,404);
     for(let i=0;i<310;i++){
       const u=rnd()*940-51,v=rnd()*425;
       g.strokeStyle='rgba(233,245,207,'+(.014+.103*rnd())+')';g.lineWidth=.37+3*rnd();
       g.beginPath();g.moveTo(u,v);g.bezierCurveTo(u+40,v-25,u+90,v+34,u+233,v-22);g.stroke()
     }
     if(plate){
       // Two rays banking over sand. The long fins curl toward the tip.
       for(const [u,v,t,s] of [[337,193,-.322,1.046],[638,294,.291,.602]]){
         g.save();g.translate(u,v);g.rotate(t);g.scale(s,s);
         g.fillStyle='#214953';g.beginPath();g.moveTo(-233,-114);
         g.bezierCurveTo(-144,-80,-67,-132,-31,-87);g.quadraticCurveTo(-20,-103,-19,-56);
         g.bezierCurveTo(-4,-64,2,-73,19,-56);g.quadraticCurveTo(22,-100,32,-85);
         g.bezierCurveTo(59,-91,194,-73,229,-104);g.bezierCurveTo(156,21,84,13,25,77);
         g.quadraticCurveTo(-1,102,-29,71);g.bezierCurveTo(-76,14,-147,20,-233,-114);g.fill();
         g.strokeStyle='#254751';g.lineWidth=4;g.beginPath();g.moveTo(0,71);g.bezierCurveTo(-6,168,164,113,188,215);g.stroke();
         for(const q of [-1,1]){
           g.fillStyle='#b4cdbc';g.beginPath();g.moveTo(q*32,-81);g.quadraticCurveTo(q*86,-26,q*171,-87);
           g.quadraticCurveTo(q*90,-67,q*32,-81);g.fill();
           for(let i=0;i<86;i++){
              g.fillStyle='rgba(220,237,211,'+(.04+.32*rnd())+')';
              g.beginPath();g.arc(q*(17+rnd()*65),rnd()*63-57,.6+1.7*rnd(),0,TAU);g.fill()
           }
         }
         g.restore()
       }
     }else{
       // A turn of silver fish. Flow direction and fish size evolve
       // together round a spiral, with distinct tails, fins and eyes.
       for(let i=0;i<126;i++){
         const t=-.713+5.8*i/125,R=144+i*.86;
         g.save();g.translate(419+(R+46*rnd())*1.58*cos(t),211+(.52*R+82*rnd())*sin(t));
         g.rotate(Math.atan2(.61*cos(t),-1.38*sin(t))+.24*rnd());
         const s=.335+.24*rnd()+.46*(i/125);g.scale(s,s);
         g.fillStyle=i%9===0?'#cf9c64':i%3===0?'#ffe9bd':'#accec7';g.beginPath();
         g.moveTo(36,0);g.bezierCurveTo(21,-13,6,-10,-22,-1.4);g.lineTo(-36,-11);
         g.lineTo(-32,1);g.lineTo(-37,10);g.lineTo(-22,1.4);
         g.bezierCurveTo(7,10,24,10,36,0);g.fill();
         g.fillStyle='#2d616b';g.beginPath();g.arc(25,-1.6,1.7,0,TAU);g.fill();
         g.beginPath();g.moveTo(12,0);g.lineTo(-7,3);g.lineTo(-4,0);g.fill();g.restore()
       }
     }
     g.restore();
     g.fillStyle=plate?'#254f54':'#ede3c9';g.font='16px Georgia';g.fillText(plate?'02     /     MANTA':'01     /     SILVER TIDE',45,495);
     g.font='15px "Songti SC",serif';g.fillText('双莓岛    月牙湾',783,495)
   },plate?'海图 · 掠沙':'海图 · 银潮');
   const paper=new T.MeshBasicMaterial({map:tex,color:0xf6f0e4,side:T.FrontSide});signPaper10().bind(paper);
   const print=new T.Mesh(new T.PlaneGeometry(w,h),paper);print.position.set(x,B+y,z);print.rotation.y=a;print.name=tex.name;sub.add(print);
   const mount=(u,t,d,W,H,D,C,K='metal')=>piece(x+u*cos(a)+d*sin(a),y+t,z-u*sin(a)+d*cos(a),W,H,D,C,K,[0,a,0]);
   mount(0,0,-.022,w+.085,h+.085,.038,carbon,'wood');
   for(let k of [-1,1]){
      mount(k*(w*.5+.016),0,.004,.034,h+.064,.048,copper);
      mount(0,k*(h*.5+.016),.004,w,.034,.048,copper)
   }
}
// Screening salon. A clear north/south spine joins the two rooms. The
// rear baffle leaves the original landing (-7.9,-5) on the screen side.
box(X,B-.12,-5,20.2,.24,10.2,0xa7876c);
box(X,B+3.62,-5,20.2,.18,10.12,0x737f7b,0,clothM);
ceilingAt(X,-5,20.2,10.12,B+3.355,B+3.73,'ceiling');
ceilingAt(X,5.15,11.34,10.36,B+3.596,B+3.774,'ceiling');
ceilingAt(X,0,3.41,.22,B+2.945,B+3.67,'ceiling');
for(let k of [-1,1]){
 const x=X+k*10;
 box(x,B+1.8,-5,.21,3.6,10,ink);block(x,-5,.21,10);
 for(let z of [-10,0]){
   const face=z<0?1:-1;
   box(X+5.85*k,B+1.8,z,8.31,3.6,.21,k<0?carbon:0xc5b598);block(X+5.85*k,z,8.31,.22);
   for(let i=0;i<6;i++){
      const u=X+k*(2.41+i*1.335);
      piece(u,1.703,z+.144*face,1.319,3.065,.083,k<0?0x496062:0xc1b6a3,'cloth');
      piece(u,.087,z+.154*face,1.337,.164,.102,shale,'wood');
      if(i===0||i===5)piece(u,1.727,z+.196*face,.762,2.734,.042,k<0?0x3d5155:0xb2a893,'cloth')
   }
   piece(X+5.852*k,3.34,z+.261*face,8.243,.199,.316,k<0?carbon:reed,'wood');
   lamp(X+5.852*k,B+3.321,z+.434*face,8.116,.025,.034,lampShade);
   piece(X+5.847*k,3.288,z+.481*face,8.15,.154,.072,slate)
 }
 box(X+1.62*k,B+1.08,0,.11,2.16,.43,0x9c927b);
 objectBlock(X+1.62*k,0,.112,.43,2.169,0,'wall')
}
ring(X,B+1.9,0,1.62,1.52,0xb6a488,.089);
sign(X,B+3.14,-9.872,'↑   登 岛',2.17);
sign(X-2.818,B+1.592,-.234,'观影   /   01',1.147,PI);
sign(X+2.818,B+1.592,-.234,'茶席   /   02',1.147,PI);
// Fabric absorbers over the seating float on short ceiling clips. The
// projection path runs below the centre field with no hanging fixtures.
for(let i=0;i<4;i++){
 const u=-13.994+1.64*i;
 piece(u,3.415,-5,1.546,.23,8.414,i%2?0x526266:0x53656b,'cloth');
 for(let q of [-1,1])pinSpot(u,3.287,-5+3.704*q,.043)
}
piece(-5,3.427,-5,3.511,.213,9.881,0xc6bba9,'pot');
for(let s of [-1,1]){
 piece(-5+1.59*s,3.319,-5,.093,.031,9.543,shale);
 lamp(-5+1.59*s,B+3.301,-5,.044,.009,9.34,lampShade)
}
edgeTop(-11.334,.006,-5,6.624,8.372,.007,.328,0x344f57,'cloth');
for(let q of [-1,1])piece(-11.287,.017,-5+3.958*q,5.987,.005,.031,0x8fa4a4,'cloth');
// The aisle face carries a framed print. The reverse side hides the
// ventilated rack, which is accessible between the seats and the baffle.
const baffle=-7.061;
piece(baffle,1.747,-5,.194,3.495,3.521,0x455458,'cloth');
piece(baffle,.081,-5,.271,.162,3.614,slate);
for(let s of [-1,1]){
 piece(baffle,1.701,-5+1.747*s,.277,3.405,.096,reed,'wood');
 for(let i=0;i<3;i++){
    const u=baffle-.061*i,z=-5+s*(1.884+.106*i);
    piece(u,1.704,z,.158,3.391,.064,0x977e61,'wood',[0,s*.362,0])
 }
 objectBlock(baffle-.064,-5+1.943*s,.347,.373,3.413,0,'wall')
}
objectBlock(-7.102,-5,.349,3.599,3.42,0,'wall');
tidePanel(-6.931,1.719,-5,2.731,1.462,PI*.5,0);
piece(-7.214,.977,-5,.124,1.517,1.744,0x1d2d33);
for(let j=0;j<3;j++){
 const u=-7.287,y=.672+j*.268;
 piece(u,y,-5,.043,.237,1.431,0x344144);
 for(let k=0;k<17;k++)piece(u-.024,y,-5.563+k*.052,.008,.101,.023,0x101d1f);
 roundel(u-.034,y,-4.526,.057,.031,0x7f8278,'metal',[0,0,PI/2]);
 put(roundG,0xffffff,[u-.039,B+y,-4.779],[.013,.011,.013],new T.Quaternion().setFromAxisAngle(new V(0,0,1),PI/2),glassLamp)
}
// The projector hangs from an actual two-axis bracket. Recessed lens,
 // annular focus ring, vents, rear shroud and power conduit.
const projectorX=-8.554;
roundel(projectorX,3.475,-5,.211,.12,carbon);
roundel(projectorX,3.328,-5,.061,.281,slate);
piece(projectorX,3.206,-5,.471,.042,.471,carbon);
for(let t of [-1,1])piece(projectorX,3.138,-5+.197*t,.313,.144,.037,slate);
edgeTop(projectorX,2.869,-5,.725,.912,.219,.113,carbon,'metal');
edgeTop(projectorX,3.081,-5,.731,.926,.04,.116,shale,'metal');
for(let side of [-1,1])for(let i=0;i<10;i++)
 piece(projectorX-.251+i*.051,2.991,-5+.459*side,.026,.106,.013,0x0e171b);
bend([[projectorX+.316,3,-5.126],[projectorX+.417,3.123,-5.133],[projectorX+.242,3.31,-5.093],[projectorX,3.431,-5.018]],.014,ink);
for(const [u,r,h,c] of [[-.352,.147,.044,slate],[-.398,.128,.066,0x0d181c],[-.443,.122,.029,0x90968e],[-.469,.113,.038,carbon]]){
 roundel(projectorX+u,2.979,-5,r,h,c,'metal',[0,0,PI/2])
}
put(gball,0xffffff,[projectorX-.486,B+2.979,-5],[.018,.092,.092],null,glassLamp);
ceilingAt(projectorX,-5,1.051,.934,B+2.826,B+3.538,'ceiling');
// Five recliners and six shared armrests with inlaid cup wells.
for(let i=0;i<5;i++){
 const z=-7.41+i*1.22;
 piece(-10.585,.182,z,.899,.323,.964,carbon);
 edgeTop(-10.644,.313,z,1.18,1.145,.136,.099,0x5b4540,'wood');
 piece(-10.031,.843,z,.116,.953,1.052,0x704d41,'cloth',[0,0,-.133]);
 piece(-9.951,.873,z,.049,.741,.927,0x55433a,'wood',[0,0,-.133]);
 piece(-9.89,.537,z,.026,.074,.617,0xb0a089);
 lamp(-10.027,B+.141,z,.021,.019,.473,lampShade);
 for(let t of [-1,1])rod([-10.926,.236,z+t*.312],[-11.411,.318,z+t*.312],.034,slate);
 edgeTop(-11.372,.248,z,.447,.988,.123,.092,0x65534b,'wood');
 pad(-6.389,.431,z,.454,.152,1.012,'#b2856a');
}
for(let j=0;j<=5;j++){
 const z=-8.02+j*1.22;
 edgeTop(-10.596,.024,z,1.115,.136,.691,.063,0x59473d,'wood');
 edgeTop(-10.62,.713,z,1.173,.153,.074,.071,0x956955,'cloth');
 roundel(-10.987,.792,z,.061,.013,copper);
 roundel(-10.987,.796,z,.053,.012,carbon);
 roundel(-10.305,.794,z,.049,.015,carbon);
 put(roundG,0xffffff,[-10.305,B+.806,z],[.031,.011,.031],null,glassLamp);
 piece(-10.305,.819,z,.027,.019,.004,ivory);
 piece(-10.305,.819,z+.011,.027,.019,.004,ivory)
}
game.block(-10.741,-4.97,1.78,6.273,0,B,B+1.331,'seat');
block(-14.72,-5,.333,5.5);
box(-14.74,B+1.72,-5,.29,2.94,5.45,0x16272d);
for(const k of [-1,1]){
 piece(-14.578,1.72,-5+2.628*k,.054,2.794,.081,0x192328,'cloth');
 piece(-14.578,1.72+1.394*k,-5,.054,.093,5.338,0x192328,'cloth');
 const z=-5+3.419*k;
 edgeTop(-14.404,.015,z,.518,.786,.119,.078,carbon,'metal');
 piece(-14.404,1.254,z,.391,2.257,.695,0x20343b,'cloth');
 objectBlock(-14.404,z,.52,.78,2.39,0,'speaker');
 for(const [h,r] of [[.576,.207],[1.172,.179],[1.923,.099]]){
   turn(-14.228,h,z,[[r,.004],[r+.021,.026],[r,.056],[r*.792,.033],[r*.38,.02],[.003,.018]],0x46504d,'metal',26,1,[0,0,-PI/2]);
   oval(-14.197,h,z,.037,r*.35,r*.35,0x121a1d,'metal');
 }
}
const screen=new T.Mesh(new T.PlaneGeometry(5.15,2.69),new T.ShaderMaterial({
 uniforms:{t:{value:0},show:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float t,show;
 void main(){
 vec2 a=(u-.5)*vec2(1.92,1.);
 float k=t*.14;
 vec3 sun=vec3(1.,.87,.5),col=mix(vec3(1.,.56,.39),vec3(.12,.23,.46),smoothstep(-.1,.48,a.y));
 vec2 p=vec2(.3*sin(k),.1+.16*sin(k*.74));
 col=mix(col,sun,1.-smoothstep(.109,.115,length(a-p)));
 if(a.y< .034+.042*sin(10.*a.x-k)+.02*cos(a.x*19.+1.4*k))col=vec3(.16,.3,.42);
 if(a.y<-.032){col=mix(vec3(.31,.56,.66),vec3(.05,.21,.34),-a.y*1.9);col+=sun*.55*smoothstep(.7,1.,sin(a.y*290.+8.*sin(a.x*3.+t)))*(1.-smoothstep(0.,.28,abs(a.x-p.x)));}
 vec3 moon=vec3(.95,.83,.61);float cres=length(a)<.19&&length(a-vec2(.096,.032))>.178?1.:0.;
 gl_FragColor=vec4(mix(mix(vec3(.06,.19,.22),moon,cres),col,show),1.);}`}));
screen.position.set(-14.582,B+1.72,-5);screen.rotation.y=PI/2;sub.add(screen);
game.screenOn=()=>!!screen.material.uniforms.show.value;
game.setScreen=v=>{screen.material.uniforms.show.value=+!!v};
game.action(-11.1,B,-5,4.38,()=>screen.material.uniforms.show.value?'关闭海岛短片':'播放海岛短片',()=>{screen.material.uniforms.show.value=1-screen.material.uniforms.show.value;game.chime()});
// The original screen remains the single source of truth, including
// network changes. Per-seat controls call that same setter.
// The faceplate is on the projector rack facing the seats. One texture
// is redrawn only on a state change. The film itself remains unchanged.
const deckPanel=document.createElement('canvas');
deckPanel.width=448;deckPanel.height=176;
const deckInk=new T.CanvasTexture(deckPanel);deckInk.colorSpace=T.SRGBColorSpace;
deckInk.generateMipmaps=false;deckInk.minFilter=T.LinearFilter;
const deckDisplay=new T.Mesh(new T.PlaneGeometry(.689,.271),new T.MeshBasicMaterial({map:deckInk}));
deckDisplay.name='影院 · 播放控制';
deckDisplay.position.set(-7.331,B+1.592,-5);deckDisplay.rotation.y=-PI/2;
sub.add(deckDisplay);
piece(-7.272,1.592,-5,.106,.314,.741,carbon);
function displayFilm(on){
   const g=deckPanel.getContext('2d');
   g.fillStyle='#0b2027';g.fillRect(0,0,448,176);
   g.fillStyle=on?'#78d9c0':'#f4cd84';g.beginPath();g.arc(66,87,44,0,TAU);g.fill();
   g.fillStyle='#14242d';
   if(on){g.fillRect(51,66,10,42);g.fillRect(71,66,10,42)}
   else{g.beginPath();g.moveTo(55,62);g.lineTo(55,111);g.lineTo(89,87);g.closePath();g.fill()}
   g.fillStyle='#f9eed2';g.font='600 33px "Songti SC",serif';g.fillText('海岛短片',135,71);
   g.font='25px "PingFang SC","Songti SC",sans-serif';
   g.fillText(on?'正在放映   ·   E 关闭':'已待机   ·   E 播放',136,125);
   deckInk.needsUpdate=true;
   deckDisplay.userData.playing=on;
   lampShade.color.setHex(on?0x82694d:0xffe5b4);
   glassLamp.color.setHex(on?0xffedd2:0x29404e);
   reefUniforms.film.value=+on
}
displayFilm(game.screenOn());
function screenSeat(){
 const z=-5+.61*(state.seat?1:-1)+.03;
 const x=-10.65,angle=Math.atan2(-14.582-x,z+5);
 const q={kind:'moonSeat10',title:'休息',pad:true,buttons:[
   ['KeyE','起身',()=>Trips.leave(true),'main'],
   ['KeyR',()=>game.screenOn()?'关闭海岛短片':'播放海岛短片',()=>game.setScreen(!game.screenOn())],
   ['Space','拍照',()=>Trips.snapshot('月下放映厅')]
 ]};
 q.tick=(dt,input)=>{
   const a=clamp(q.t/.53,0,1),k=a*a*(3-2*a),home=q.origin;
   q.pan=clamp(q.pan+input.h*dt,-1.233,1.233);
   q.tilt=clamp(q.tilt+input.v*dt,-.736,.824);
   P.x=home.x+(x-home.x)*k;P.z=home.z+(z-home.z)*k;P.y=B+.091*k;
   P.yaw=angle+q.pan;P.pitch=.094+q.tilt;
   Trips.status('月下放映厅','R 播放或关闭　·　空格拍照　·　E 起身')
 };
 q.lens=()=>Trips.camera(P.x,P.y+1.281+.336*sin(PI*min(1,q.t/.53)),P.z,P.yaw,P.pitch,59);
 Trips.begin(q)
}
for(let z of [-8.572,-1.381])game.action(-10.193,B,z,1.204,'入座 · 月下放映厅',screenSeat)
// Work runs from the recessed sink, through the hot-water and steeping
// station, to the draining rack. Nothing crosses the 1.45 m staff aisle.
const barTop=1.14,prepH=1.018;
const rearWood=0x97795b,teaGreen=0x355e57,celadon=0x86a99e;
piece(4.566,1.759,-5,.394,3.489,8.328,0x849d91,'cloth');
piece(4.318,2.137,-5,.111,2.347,8.092,0xc5c8b6,'pot');
objectBlock(4.155,-5,1.495,8.285,3.5,0,'wall');
for(const side of [-1,1]){
   piece(3.976,1.745,-5+side*4.065,.981,3.491,.093,reed,'wood');
   piece(3.574,2.225,-5+side*4.003,.127,2.374,.027,copper);
   for(let j=0;j<3;j++){
      const z=-5+side*(.682+1.313*j);
      piece(3.987,.486,z,.961,.914,1.307,rearWood,'wood');
      for(let k of [-1,1]){
         piece(3.493,.524,z+.318*k,.049,.772,.624,reed,'wood');
         piece(3.458,.827,z+.318*k,.034,.023,.232,slate)
      }
   }
}
piece(3.935,3.311,-5,.944,.222,8.067,reed,'wood');
piece(3.661,3.191,-5,.096,.019,7.918,slate);
lamp(3.661,B+3.176,-5,.055,.012,7.863,lampShade);
piece(3.53,.074,-5,.177,.141,7.934,shale);
const marble=(u,z,w,d)=>piece(u,prepH-.044,z,w,.088,d,0xdedbce,'pot');
marble(3.909,-4.404,.994,6.896);
marble(3.909,-8.847,.994,.304);
marble(3.486,-8.274,.148,.844);marble(4.259,-8.274,.294,.844);
// A lowered rinse bowl has four cut faces and a drain below the stone lip.
piece(3.836,.951,-8.274,.553,.019,.842,0x39474a);
for(let d of [-1,1]){
   piece(3.836,.987,-8.274+d*.417,.577,.086,.014,slate);
   piece(3.836+d*.272,.987,-8.274,.014,.086,.849,slate)
}
roundel(3.841,.963,-8.419,.058,.012,carbon);
bend([[4.189,prepH,-8.392],[4.189,1.397,-8.392],[4.132,1.476,-8.392],[3.957,1.476,-8.392],[3.905,1.401,-8.392]],.021,slate,'metal',21);
roundel(4.189,1.035,-8.392,.052,.038,copper);
rod([4.16,1.154,-8.391],[4.11,1.214,-8.266],.012,copper);
for(let i=0;i<6;i++)piece(3.837,1.022,-7.778+i*.061,.56,.008,.018,slate);
function teaShelf(x,y,z,w){
   edgeTop(x,y-.072,z,.587,w,.071,.076,reed);
   for(const s of [-1,1]){
      piece(4.198,y-.093,z+s*w*.36,.174,.186,.032,slate);
      rod([3.761,y-.075,z+s*w*.36],[4.201,y-.192,z+s*w*.36],.012,copper)
   }
   lamp(x+.116,B+y-.081,z,.031,.017,w-.21,lampShade)
}
teaShelf(4.005,1.602,-6.74,2.981);
teaShelf(4.005,2.348,-7.44,2.296);
teaShelf(4.005,1.843,-2.764,2.699);
teaShelf(4.005,2.477,-2.257,1.772);
// The curved labels are a single print. Their UVs follow the three
// canisters around horizontal arcs, rather than floating in front.
function teaCaddies(){
   const stock=signPaper10();
   const wrap=stock.texture(768,192,g=>{
      for(let j=0;j<3;j++){
         g.save();g.translate(j*256,0);
         g.fillStyle=['#193f42','#f1dfbd','#7b493f'][j];g.fillRect(0,0,256,192);
         g.fillStyle=j===1?'#433f2c':'#fff3d9';g.textAlign='center';
         g.font='bold 19px Georgia';g.fillText('0'+(j+1)+'     /     TEA',128,38);
         g.font='bold 42px "Songti SC","STSong",serif';g.fillText(['云岭花茶','桂花乌龙','晚香红茶'][j],128,105,206);
         g.font='20px Georgia';g.fillText(['MOUNTAIN','OSMANTHUS','BLACK TEA'][j],128,153,194);
         g.restore()
      }
   },'茶仓 · 三款茶签');
   const p=[],uv=[],ix=[];
   for(let i=0;i<3;i++){
      const x=3.979,z=-7.797+.435*i,y=1.602,r=[.154,.145,.149][i],h=[.401,.356,.386][i];
      const tint=[teaGreen,0xe6deca,0x965647][i];
      turn(x,y,z,[[.018,0],[r-.01,0],[r,.026],[r,h-.063],[r-.012,h-.047],[r-.021,h-.023]],tint,'pot',28);
      roundel(x,y+h-.018,z,r+.002,.043,copper);
      roundel(x,y+h+.016,z,.041,.032,rearWood,'wood');
      for(let j=0;j<=16;j++){
         const a=1.756*(j/16-.5),n=p.length/3;
         for(let k of [0,1]){
            p.push(x-(r+.0018)*cos(a),B+y+.066+k*.192,z+(r+.0018)*sin(a));
            uv.push((i+.008+.984*j/16)/3,.011+k*.978)
         }
         if(j)ix.push(n-2,n,n+1,n-2,n+1,n-1)
      }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setIndex(ix);geo.computeVertexNormals();
   const paper=new T.MeshBasicMaterial({map:wrap,side:T.DoubleSide});stock.bind(paper);
   const o=new T.Mesh(geo,paper);o.name='茶仓 · 三款茶签';sub.add(o)
}
teaCaddies();
function servicePot(x,y,z,s,shade){
   const pt=(u,h,d)=>[x+u*s,y+h*s,z+d*s];
   turn(x,y,z,[[.001,0],[.099,0],[.111,.016],[.151,.054],[.182,.121],[.176,.165],[.126,.218],[.103,.221],[.101,.236],[.021,.264]],shade,'pot',24,s);
   roundel(x,y+s*.268,z,.035*s,.027*s,rearWood,'wood');
   bend([pt(0,.062,.116),pt(0,.113,.211),pt(0,.223,.266),pt(0,.238,.323)],s*.03,shade,'pot');
   bend([pt(0,.073,-.131),pt(0,.124,-.271),pt(0,.21,-.244),pt(0,.205,-.103)],s*.022,shade,'pot');
   roundel(x,y+.239*s,z+.323*s,.021*s,.004*s,carbon,'metal',[PI/2,0,0])
}
function tastingBowl(x,y,z,s,tint){
  turn(x,y,z,[[.001,0],[.057,0],[.056,.015],[.083,.034],[.124,.116],[.116,.121],[.091,.07],[.066,.038],[.001,.026]],tint,'pot',19,s)
}
servicePot(3.981,1.602,-6.019,1.147,ivory);
for(let i=0;i<3;i++)tastingBowl(3.979,1.602+.045*i,-5.573,.879,celadon);
for(let i=0;i<2;i++){
   const z=-8.117+.556*i;
   turn(4.016,2.348,z,[[.001,0],[.115,0],[.164,.11],[.153,.29],[.087,.354],[.079,.398],[.088,.412],[.073,.418],[.067,.383]],i?teaGreen:0x98634b,'pot',24);
   roundel(4.016,2.739,z,.074,.023,rearWood);
}
tastingBowl(3.979,2.348,-6.884,1.42,ivory);
for(let i=0;i<4;i++)rod([3.986+.026*i,2.403,-6.866],[3.838+.046*i,2.634+sin(i)*.03,-6.75],.009,reed,'wood');
// Hot-water urn, dial, curved brass spout and a functional dispensing arm.
const kettleX=3.927,kettleZ=-5.048,spout=3.549;
edgeTop(3.82,prepH,kettleZ,.732,.844,.058,.084,shale,'metal');
roundel(kettleX,1.127,kettleZ,.274,.105,carbon);
turn(kettleX,1.172,kettleZ,[[.256,0],[.264,.029],[.272,.117],[.268,.538],[.247,.573],[.167,.61]],ivory,'pot',36);
roundel(kettleX,1.763,kettleZ,.237,.034,copper);
roundel(kettleX,1.812,kettleZ,.058,.064,slate);
for(const s of [-1,1])bend([[3.929,1.536,kettleZ+.226*s],[3.93,1.529,kettleZ+.347*s],[3.941,1.649,kettleZ+.339*s],[3.941,1.693,kettleZ+.229*s]],.021,carbon);
for(const [u,r,h,c] of [[3.651,.079,.043,copper],[3.626,.067,.014,carbon],[3.615,.06,.007,ivory]])roundel(u,1.589,kettleZ,r,h,c,'metal',[0,0,PI/2]);
rod([3.605,1.589,kettleZ],[3.605,1.621,kettleZ+.022],.004,fig);
for(let i=-3;i<=3;i++)rod([3.607,1.589+.046*cos(.614*i),kettleZ+.046*sin(.614*i)],[3.607,1.589+.052*cos(.614*i),kettleZ+.052*sin(.614*i)],.002,slate);
bend([[3.718,1.416,kettleZ],[3.592,1.416,kettleZ],[spout,1.378,kettleZ],[spout,1.352,kettleZ]],.022,copper);
for(let i=-3;i<=3;i++)piece(3.553,1.079,kettleZ+.031*i,.172,.008,.016,slate);
tastingBowl(spout,1.082,kettleZ,.793,ivory);
const brewGroup=new T.Group();brewGroup.name='茶席 · 注水演示';sub.add(brewGroup);
const handleM=new T.MeshBasicMaterial({color:0xb68c60});
const teaM=new T.MeshBasicMaterial({color:0xaa6021});
const valve=new T.Group();valve.position.set(3.593,B+1.428,kettleZ);brewGroup.add(valve);
const lever=new T.Mesh(new T.CylinderGeometry(.026,.013,.103,12),handleM);
lever.position.y=.045;valve.add(lever);
const thread=new T.Mesh(new T.CylinderGeometry(.007,.005,1,7),new T.MeshBasicMaterial({color:0xbcd6cf,transparent:true,opacity:.72,depthWrite:false}));
const surface=new T.Mesh(new T.CircleGeometry(1,26).rotateX(-PI*.5),teaM);
thread.name='茶席 · 水流';surface.name='茶席 · 茶汤';valve.name='茶席 · 阀杆';brewGroup.add(thread,surface);surface.visible=thread.visible=false;
let steep=0;
function brewStep(dt){
   if(steep<=0)return;
   steep=max(0,steep-dt);
   const t=6-steep;
   const end=clamp((t-2.63)*4,0,1),f=clamp((t-.245)/2.39,0,1)*(1-clamp((t-5.29)/.71,0,1));
   valve.rotation.z=.821*clamp(t*4,0,1)*(1-end);
   const top=1.103+.06*f;
   surface.visible=f>.001;surface.position.set(spout,B+top,kettleZ);surface.scale.setScalar(.027+.051*f);
   const fall=clamp((t-.153)*8,0,1),h=(1.343-top)*max(0,fall-end);
   thread.visible=h>.001;thread.position.set(spout,B+top+h*.5+(1-fall)*(1.343-top),kettleZ);thread.scale.y=h
}
game.action(2.674,B,kettleZ,.867,'茶席 · 演示冲泡',()=>{if(steep<=0)steep=6});
// A hand filter on its own stand and a paper-filter stack beside it.
edgeTop(3.825,prepH,-6.228,.546,1.136,.034,.084,rearWood);
for(let i=0;i<2;i++){
   const z=-6.426+i*.454;
   turn(3.781,1.052,z,[[.001,0],[.115,0],[.13,.048],[.113,.095],[.074,.172],[.086,.191],[.077,.196],[.061,.177],[.003,.028]],i?ivory:celadon,'pot',19);
   rod([3.991,1.054,z],[3.991,1.471,z],.013,slate);
   rod([3.991,1.318,z],[3.772,1.318,z],.016,slate);
   roundel(3.781,1.317,z,.101,.018,slate);
   turn(3.781,1.321,z,[[.024,-.042],[.032,.013],[.142,.185],[.132,.187],[.019,.022]],i?fig:ivory,'pot',18)
}
// Clean wares. Drip rack, upside-down shallow cups, stacked saucers,
// folded cloths, a tall bamboo whisk and a single cut tea branch.
edgeTop(3.896,prepH,-2.573,.672,1.373,.033,.057,slate,'metal');
for(let j=0;j<9;j++)piece(3.892,1.067,-3.136+j*.143,.608,.027,.029,reed,'wood');
for(let i=0;i<4;i++){
   const x=3.868,z=-3.094+.144*i;
   roundel(x,1.232,z,.153,.017,ivory,'pot',[1.418,0,0]);
   roundel(x,1.242,z+.013,.084,.011,celadon,'pot',[1.418,0,0])
}
for(let i=0;i<2;i++)teacup(3.763,1.078,-2.36+.281*i,ivory,.944);
servicePot(4,1.843,-3.643,1.116,teaGreen);
for(let i=0;i<3;i++)tastingBowl(3.92,1.843,-3.098+.252*i,.891,i===1?0xc19d76:ivory);
for(let i=0;i<3;i++)edgeTop(3.979,1.843+i*.078,-2.004,.384,.568,.078,.064,i===2?0xa7bdb1:ivory,'cloth');
turn(3.937,2.477,-2.654,[[.001,0],[.099,0],[.112,.171],[.117,.208],[.1,.211],[.094,.14]],fig,'pot',20);
for(let j=0;j<17;j++){
   const t=j*TAU/17;
   bend([[3.94,2.516,-2.654],[3.94+.057*cos(t),2.782,-2.654+.057*sin(t)],[3.94+.082*cos(t),2.883,-2.654+.082*sin(t)]],.004,reed,'wood',5)
}
tastingBowl(3.951,2.477,-2.061,1.207,celadon);
vase(3.791,1.018,-3.841,teaGreen,.311);
for(let s of [-1,1]){
   const z=-3.836;
   bend([[3.79,1.312,z],[3.814,1.586,z+.133*s],[3.869,1.732,z+s*.252]],.006,0x4e6547,'wood');
   for(let i=0;i<7;i++){
      const f=i/7;
      oval(3.8+.064*f,1.404+f*.353,z+s*(.073+.187*f),.065,.017,.115,i%2?0x65805d:0x496858,'cloth',[.224*s,.492*(i%2?1:-1),.172*s])
   }
}
// Wall menu comes from the same catalogue as the three live goods.
piece(4.224,2.367,-4.713,.085,1.505,1.031,0x966f4b,'wood');
insetPrint('月下眠 · 今日茶单',.961,1.434,432,648,4.177,2.367,-4.713,[0,-PI/2,0],g=>{
   g.fillStyle='#254744';g.fillRect(0,0,432,648);g.fillStyle='#e5c999';
   g.textAlign='center';g.font='18px Georgia';g.fillText('M O O N    B A Y',216,61);
   g.fillStyle='#fcf5db';g.font='600 45px "Songti SC",serif';g.fillText('月 下 茶 席',216,126);
   for(const [i,key] of ['tea','cake','juice'].entries()){
      const item=civicSpec.items[key],h=226+i*84;
      g.textAlign='left';g.fillStyle='#f5f1d8';g.font='32px "Songti SC",serif';g.fillText(item.name,42,h,220);
      g.textAlign='right';g.fillStyle='#f3cb8f';g.font='28px "Songti SC",serif';g.fillText(item.price+' 岛币',391,h,126)
   }
   g.save();g.translate(82,589);g.rotate(-.389);
   g.strokeStyle='#dccd94';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(168,15,291,-24);g.stroke();
   for(let j=0;j<7;j++){
      g.save();g.translate(j*34+19,j<4?1:-9);g.rotate(j%2?.711:-.935);
      g.fillStyle=j%2?'#7a9f74':'#96ad72';g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(30,-34,75,-8,87,0);g.bezierCurveTo(68,7,38,28,0,0);g.fill();
      g.strokeStyle='#dddeb2';g.lineWidth=1.8;g.beginPath();g.moveTo(0,0);g.lineTo(79,-1);g.stroke();g.restore()
   }
   g.restore()
});
edgeTop(1.16,.004,-5,1.061,5.823,.137,.226,carbon,'metal');
edgeTop(1.16,.138,-5,1.264,5.994,.897,.286,0xb19b7b,'wood');
edgeTop(1.16,1.032,-5,1.48,6.193,.108,.364,shellWhite,'pot');
piece(.511,.957,-5,.041,.096,5.221,copper);
lamp(.495,B+.908,-5,.023,.013,5.14,lampShade);
objectBlock(1.16,-5,1.482,6.211,1.154);
for(let i=0;i<4;i++){
 let z=-7.28+i*1.51;
 roundel(-.21,.046,z,.292,.083,slate);
 roundel(-.21,.426,z,.046,.706,copper);
 roundel(-.21,.712,z,.286,.062,shale);
 oval(-.21,.782,z,.319,.095,.321,0x7e9287,'cloth');
 roundel(-.21,.27,z,.191,.017,slate);
 objectBlock(-.21,z,.67,.67,.875);
}
 // This shell is built before the common shop module. Defer the first
 // registration until the shop exists. The product origins sit on stone.
 let serviceId=null;
 function service(){
    if(!serviceId&&partial9.shopfront){
      serviceId=partial9.shopfront.register({id:'subseaRefreshment10',name:'月下眠 · 观影茶席',
        x:1.061,y:B,z:-5,a:-PI/2,goods:[
          {key:'tea',x:-2.28,y:barTop,z:.052,scale:1.072,tagZ:.353},
          {key:'cake',x:-.77,y:barTop,z:.067,scale:1.05,tagZ:.34},
          {key:'juice',x:2.25,y:barTop,z:.071,scale:1.09,tagZ:.325}
        ]})
    }
    return serviceId
 }
 game.action(-1.066,B,-5.69,1.927,'茶席 · 挑选茶点',()=>{
    const id=service();if(id)partial9.shopfront.browse(id)
 });
edgeTop(1.022,1.14,-4.238,.731,.987,.038,.082,shale);
turn(1.138,1.178,-4.178,[[.064,0],[.147,.049],[.163,.118],[.137,.169],[.096,.19],[.119,.207],[.027,.232]],brine);
roundel(1.138,1.414,-4.178,.026,.034,copper);
bend([[1.14,1.24,-4.048],[1.14,1.372,-3.903],[1.14,1.372,-3.868]],.024,brine,'pot');
bend([[1.14,1.233,-4.29],[1.14,1.308,-4.392],[1.14,1.346,-4.292]],.014,brine,'pot');
teacup(.847,1.178,-4.378,ivory,.844,-1);
for(let i=0;i<3;i++){
 const z=-6.896+1.92*i;
 roundel(1.16,3.475,z,.093,.123,slate);
 rod([1.16,3.475,z],[1.16,2.71,z],.008,carbon);
 turn(1.16,2.58,z,[[.298,.009],[.299,.042],[.256,.113],[.139,.174],[.037,.186],[.015,.203]],i===1?brine:reed,'metal',32);
 put(gball,0xffffff,[1.16,B+2.604,z],[.237,.074,.237],null,lampShade)
}
// Ocean suite: arched glazing, teak floor, fabric details and luminous perimeter.
box(X,B-.17,5.15,11.34,.34,10.36,cedar);
for(let i=0;i<=38;i++)box(X,B+.002,.27*i,11.3,.004,.012,mahogany);
for(let z of [.08,3.16,7.13,10.36]){
 ring(X,B,z,5.6,4.82,'#185159',.119);
 ring(X,B,z,5.49,4.72,brass,.046);
}
for(let k of [-1,1]){
 let x=X+k*5.59;
 box(x,B+.115,5.14,.23,.46,10.42,mahogany);
 lamp(x-k*.13,B+.29,5.14,.08,.062,10.42,pearl);
 block(x-k*.47,5.2,.24,10.38);
 // Fixed panels above the bedroom doorway close the gap at the vault.
 for(let i=0;i<16;i++){
  let q=j=>[X+k*5.64*cos(j*PI/32),B+4.84*sin(j*PI/32),.02],p=q(i),r=q(i+1);
  if(p[1]>B+3.37)quad([p[0],B+3.35,.02],p,r,[r[0],B+3.35,.02],ink);
  else if(r[1]>B+3.37)tri([p[0],B+3.35,.02],r,[r[0],B+3.35,.02],ink)
 }
}
box(X,B+.06,10.34,11.27,.36,.17,mahogany);lamp(X,B+.26,10.33,10.94,.044,.11,pearl);
block(X,10.33,11.33,.22);
// The air side of the shell receives a restrained reflection of the suite lights.
const glassy=reefMat(`
void main(){
 vec3 i=normalize(wp-cameraPosition),n=normalize(nt);
 vec3 r=reflect(i,n);
 float fresnel=pow(1.-abs(dot(i,n)),3.);
 float edge=abs(n.z);
 vec3 v=mix(vec3(.23,.65,.70),vec3(.78,.92,.89),fresnel);
 float marks=.0;
 for(int j=0;j<2;j++){
  vec3 p=j==0?vec3(-7.498,-5.261,4.410):vec3(-2.743,-5.196,4.508);
  float d=distance(normalize(p-wp),r);
  marks+=(j==0?bedLight.x:bedLight.y)*(.26*exp(-d*10.)+.40*(1.-smoothstep(.018,.037,d)));
 }
 float line=abs(r.y-.052*sin(wp.z));
 float tint=.14*(1.-smoothstep(.0,.21,line));
 vec3 c=v+vec3(1.,.51,.13)*(marks*1.25+tint);
 gl_FragColor=vec4(c,.026+fresnel*.36+.46*marks+.40*tint);
}`,{transparent:true,depthWrite:false,side:T.BackSide});
const vault=new T.Mesh(new T.CylinderGeometry(1,1,10.2,72,1,true,-PI/2,PI),glassy);
vault.scale.set(5.57,1,4.8);vault.rotation.x=-PI/2;vault.position.set(X,B,5.2);sub.add(vault);
const endGlass=new T.Mesh(new T.CircleGeometry(1,48,0,PI),glassy);endGlass.position.set(X,B,10.355);endGlass.scale.set(5.57,4.8,1);sub.add(endGlass);


// The central bed keeps its sight line under the glass. The dark reveal
// lets the oak perimeter float visually while the inset base meets the rug.
edgeTop(X,.005,5.837,6.698,5.546,.007,.316,0xd3c9b4,'cloth');
for(let s of [-1,1]){
 piece(X+.014,.015,5.834+s*2.548,6.096,.004,.032,0x779490,'cloth');
 piece(X+s*3.212,.015,5.833,.017,.004,4.984,0x789893,'cloth')
}
edgeTop(X,.012,5.792,3.331,2.98,.197,.104,shale);
edgeTop(X,.208,5.733,3.617,3.229,.129,.141,0xbea382);
pad(0,.504,5.84,3.43,.39,2.974,'#ede4d4');
edgeTop(X,.019,4.124,3.565,.233,1.142,.074,0x4d6969,'cloth');
piece(X,.148,4.023,3.525,.234,.062,reed,'wood');
for(let side of [-1,1]){
   // Low stone wings and an inlaid timber wave on the approach side.
   const node=(n,j)=>{let u=n/25;return [X+side*1.73*u,.56+.136*sin(u*7.3+side*1.23+j*.24)+j*.066,3.998]};
   for(let j=0;j<3;j++){
      const line=Array.from({length:26},(_,i)=>node(i,j));
      bend(line,j===1?.012:.007,j===1?copper:reed,'metal',28)
   }
}
piece(X,1.166,4.114,3.502,.025,.175,reed,'wood');
// The soft furniture of the submerged suite is cut with the same patterns
// as the stilt villas. Its textile shader receives the moving caustics and lamps.
{
 const coords=[],colour=[],idx=[],sew=[];
 function points(x,y,z,tone,m,rx=0,ry=0,rz=0){
  const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));mat.setPosition(x,y,z);
  const first=coords.length/3,C=color(tone);
  return {p(a,h,d,u,v,k=1){const q=new V(a,h,d).applyMatrix4(mat);
    coords.push(...q.toArray());colour.push(C.r*k,C.g*k,C.b*k);sew.push(u,v,m)
   },t(...v){for(let n of v)idx.push(first+n)}}
 }
 const {cushion,duvet,runner,cord}=createTextiles(points);
 const pad=(x,y,z,w,h,d,col,angle=0,turn=0,lean=0,r=.085,kind=1)=>cushion(X+x,B+y,z,w,h,d,col,r,kind,angle,turn,lean);
 // Ivory quilt and the double binding of the teal runner.
 duvet(X,B+.748,6.15,3.573,2.438,.427,'#fff7eb');
 runner(X,B+.816,6.721,3.703,.806,'#226a6c',.415);
 for(let s of [-1,1]){
   pad(s*.797,.968+s*.023,4.512-.031*s,1.49,.642,.317,'#fff5db',-.236,s*.089,.042*s,.138);
   pad(s*.641,.946,4.762+.034*s,1.137,.624,.291,'#fff8e7',-.348,-s*.046,.042*s,.155);
   if(s>0)pad(.751,.961,5.001,.688,.514,.249,'#477675',-.282,-.116,.076,.098,1);
   pad(s*4,.473,7.62,1.056,.279,2.153,'#fcf2db');
   pad(s*4,.871,6.747,.996,.714,.249,'#367878',-.374,.117*s);
   pad(s*4+.081,.804,7.072,.624,.446,.211,s<0?'#cdad82':'#aebfb7',-.276,-.136*s,.163,.081,10);
   runner(X+s*4,B+.631,8.144,1.12,.431,s<0?'#b95748':'#468181',.236);
   // Horizontal piping on the headboard and the adjoining side panels.
   for(let level of [.88,1.04])cord(X,B,4.236,[[0,level,0],[s*1.47,level,0],[s*1.761,level,-.013]],.012,'#bda16e');
   pad(s*.863,.82,4.196,1.708,.683,.116,'#456668',-.012,0,0,.063);
 }
 for(let j=0;j<5;j++){
   const z=-7.41+j*1.22;
   pad(-5.712,.539,z,.913,.206,1.045,'#956b52');
   pad(-5.144,.901,z,1.053,.857,.264,'#895f4b',-.062,-1.571,.0);
   pad(-5.304,1.147,z,.847,.311,.207,'#bf9e7e',.12,-1.571);
   if(j===0||j===4)pad(-5.427,.746,z,.844,.243,.232,'#455e60',-.129,-1.57)
 }
 const g=new T.BufferGeometry();for(let [name,a] of [['position',coords],['color',colour],['cut',sew]])g.setAttribute(name,new T.Float32BufferAttribute(a,3));
 g.setIndex(idx);g.computeVertexNormals();
 const linen=reefMat('varying vec3 trim;\n'+loungeFrag.replace('vec3 base=paint;',`vec3 base=paint;
  vec2 e=min(trim.xy,1.-trim.xy);
  float edgeSq=min(e.x,e.y);
  if(trim.z==15.){
   float line=min(abs(e.y-.071),abs(e.y-.116));
   float border=1.-smoothstep(.009,.017,line);
   base=mix(base,vec3(.82,.534,.211),border);
   base*=.85+.093*sin(trim.x*335.);
  }
  if(trim.z==10.){
    float bead=abs(dot(abs(fract(trim.xy*6.)-.5),vec2(1.))-.43);
    base=mix(base,vec3(.782,.531,.262),.276*(1.-smoothstep(.017,.033,bead)));
  }
  if(trim.z==1.||trim.z==10.)base*=.863+.194*smoothstep(.0,.096,edgeSq);`),
  {vertexColors:true,defines:{FABRIC:1},vertexShader:'varying vec3 trim;attribute vec3 cut;\n'+reefVert.replace('void main(){','void main(){trim=cut;')});
 const soft=new T.Mesh(g,linen);soft.name='Suite textiles';sub.add(soft)
}
objectBlock(X,5.73,3.592,3.261,1.182);
for(let k of [-1,1]){
 const u=X+2.35*k,dx=X+4*k;
 // Night tables. Separate shadow foot, drawer box, stone cap and ledge.
 edgeTop(u,.014,4.49,.719,.641,.099,.107,carbon,'metal');
 edgeTop(u,.107,4.49,.831,.717,.463,.109,k<0?0x9e7962:0xa88a71);
 edgeTop(u,.569,4.49,.863,.77,.061,.124,ivory,'pot');
 for(let j of [0,1]){
   piece(u,.23+.213*j,4.852,.624,.194,.023,reed,'wood');
   piece(u+.144*k,.254+.21*j,4.87,.195,.018,.027,slate)
 }
 objectBlock(u,4.49,.863,.79,.633);
 const lx=u+.148*k,z=4.41;
 const switchIndex=cloudP.length,axis=k<0?'x':'y',power=reefUniforms.bedLight.value;
 const shade=glow.clone();
 shade.name=k<0?'西榻 · 阅读灯':'东榻 · 阅读灯';
 const lampButton=new T.Mesh(new T.CylinderGeometry(.041,.044,.011,19),shade);
 lampButton.name=k<0?'西榻 · 灯键':'东榻 · 灯键';
 lampButton.position.set(lx,B+.646,4.186);sub.add(lampButton);
 roundel(lx,.636,4.186,.061,.013,slate);
 const label=k<0?'左侧阅读灯':'右侧阅读灯';
 game.action(u,B,3.493,.986,()=>(power[axis]?'关灯 · ':'开灯 · ')+label,()=>{
    const on=power[axis]=1-power[axis];
    shade.color.setHex(on?0xffdb99:0x756f64);
    lampButton.position.y=B+(on?.646:.641);
    const diam=glowGeo.attributes.diam;
    diam.setX(switchIndex,on?.939:0);diam.needsUpdate=true
 });
 roundel(lx,.656,z,.135,.052,slate);
 rod([lx,.668,z],[lx,1.171,z],.014,copper);
 if(k<0){
    turn(lx,1.083,z,[[.04,0],[.166,.063],[.167,.169],[.123,.204],[.058,.229],[.007,.229]],shale,'metal',28);
    put(gball,0xffffff,[lx,B+1.089,z],[.144,.097,.144],null,shade);
    paperback(u+.122,.631,4.576,.239,.174,.031,brine,.167,0);
    paperback(u+.14,.662,4.574,.194,.139,.023,0xb4a68c,-.094,1);
 }else{
    // Pivoting task light, with a gimbal and inset diffuser.
    rod([lx,1.139,z],[lx-.232,1.306,z+.094],.013,slate);
    roundel(lx,1.141,z,.033,.057,copper,'metal',[PI/2,0,0]);
    turn(lx-.241,1.153,z+.098,[[.118,0],[.119,.027],[.094,.104],[.068,.146],[.019,.162]],ivory,'metal',24);
    put(canG,0xffffff,[lx-.241,B+1.154,z+.098],[.097,.015,.097],null,shade);
    teacup(u-.161,.631,4.664,0x6e8786,.84,-1);
 }
 aura(k<0?lx:lx-.241,B+(k<0?1.089:1.154),k<0?z:z+.098,.939);
 // Outer benches rest against the glazing foot, leaving a loop around
 // the bed. Upholstery and throws are cut by the common textile kit.
 edgeTop(dx,.004,7.61,.897,1.98,.279,.156,shale,'wood');
 edgeTop(dx,.277,7.61,1.048,2.143,.072,.146,reed);
 piece(dx,.501,6.637,.996,.684,.088,reed,'wood');
 for(let t of [-1,1])piece(dx+k*.467,.452,7.651+t*.746,.062,.552,.052,copper);
 piece(dx+k*.467,.723,7.65,.082,.071,1.579,reed,'wood');
 objectBlock(dx,7.614,1.058,2.151,.878);
 const x=X+k*3.904;
 roundel(x,.047,5.87,.243,.067,slate);
 roundel(x,.311,5.87,.066,.469,reed,'wood');
 turn(x,.502,5.87,[[.065,0],[.193,.035],[.379,.04],[.401,.064],[.401,.089],[0,.09]],ivory,'pot',32);
 objectBlock(x,5.87,.797,.797,.594);
 if(k<0){
    // Half-folded spectacles next to the book.
    paperback(x+.074,.592,5.823,.291,.234,.034,0x476e71,-.113);
    const print=signPaper10(),jelly=print.texture(384,496,(g,w,h)=>{
       const fade=g.createLinearGradient(0,0,w,h);
       fade.addColorStop(0,'#0c5160');fade.addColorStop(1,'#15384f');
       g.fillStyle=fade;g.fillRect(0,0,w,h);
       g.translate(197,211);g.lineWidth=2.8;
       for(let j=-6;j<=6;j++){
         const x=j*17;
         g.strokeStyle=j%2?'#7ebfc7':'#e5c9c4';
         g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+32,61,x-42,83,x+11,113+27*cos(j*4));g.stroke()
       }
       g.fillStyle='#afcecb';g.beginPath();g.moveTo(-127,0);g.bezierCurveTo(-117,-168,81,-177,127,-24);
       g.bezierCurveTo(54,-53,-24,-43,-127,0);g.fill();
       g.strokeStyle='#fcf3df';g.lineWidth=3;
       for(let j=-4;j<=4;j++){
         g.beginPath();g.moveTo(-21,-124);g.quadraticCurveTo(j*24,-93,j*27,-26);g.stroke()
       }
       g.font='bold 39px "Songti SC",serif';g.fillStyle='#f8f1da';g.textAlign='center';g.fillText('水 母 随 笔',0,204);
       g.font='18px Georgia';g.fillText('FIELD    /    04',0,248)
    },'床边 · 水母随笔');
    const paper=new T.MeshBasicMaterial({map:jelly,side:T.FrontSide});print.bind(paper);
    const front=new T.Mesh(new T.PlaneGeometry(.216,.271),paper);
    front.name='手帐 · 水母随笔';front.position.set(x+.074,B+.629,5.823);
    front.rotation.set(-PI/2,-.113+PI/2,0,'YXZ');sub.add(front);
    for(let t of [-1,1]){
       const points=[];for(let i=0;i<=20;i++)points.push([x+.062*t+.049*cos(i*PI/10),.618,6.071+.034*sin(i*PI/10)]);
       bend(points,.003,slate,'metal',20);
       rod([x+.108*t,.617,6.068],[x+.081*t,.614,6.204],.0035,slate)
    }
    rod([x-.026,.619,6.07],[x+.026,.619,6.07],.003,copper)
 }else{
    turn(x+.124,.592,5.767,[[.004,0],[.059,0],[.081,.074],[.077,.148],[.044,.19],[.029,.256],[.042,.271],[.02,.277]],brine,'pot',22);
    roundel(x+.124,.877,5.767,.031,.037,rearWood,'wood');teacup(x-.116,.592,5.942,ivory,.873,1)
 }
}
// The reader can open the actual jellyfish chapter from the wet-side table.
game.action(X-3.013,B,5.943,1.031,'床边读物 · 水母随笔',()=>Library10.read(3));
// The pressure wall carries a shallow luggage bench at port and a writing
// desk to starboard. Neither fitting stands in the centre of the arch.
for(let side of [-1,1]){
 const u=X+side*3.337;
 piece(u,1.279,.178,2.443,2.551,.124,side<0?0x8dafa8:0xc8bdad,'cloth');
 for(let k of [-1,1])piece(u+k*1.206,1.28,.248,.059,2.56,.077,reed,'wood');
 piece(u,2.548,.344,2.415,.061,.244,reed,'wood');
 lamp(u,B+2.515,.392,2.331,.014,.057);
 piece(u,.062,.238,2.471,.124,.126,shale);
 objectBlock(u,.208,2.477,.218,2.564,0,'wall')
}
const port=X-3.352;
edgeTop(port,.014,.759,2.284,.821,.334,.131,shale,'wood');
edgeTop(port,.342,.759,2.413,.883,.079,.154,reed);
for(let j=0;j<3;j++){
 const w=.736-.08*j;
 edgeTop(port+.599,.419+.119*j,.764,w,.493,.119,.092,j===1?0x9ab3ae:ivory,'cloth');
 piece(port+.599,.465+.119*j,1.014,w-.176,.014,.01,0xbbac91,'cloth')
}
// A rounded carry-on with a retractable handle, leather edge, latches
// and rubber wheels set down on the luggage ledge.
const cx=port-.492;
for(let d of [-1,1])for(let k of [-1,1])roundel(cx+d*.369,.467,.708+k*.191,.049,.05,carbon,'metal',[0,0,PI/2]);
edgeTop(cx,.512,.708,.93,.531,.716,.098,0x547375,'cloth');
for(let t of [-1,1]){
  piece(cx+t*.264,.871,.973,.049,.706,.023,copper);
  piece(cx+t*.264,.968,.991,.072,.091,.026,carbon);
  rod([cx+.146*t,1.219,.634],[cx+.146*t,1.448,.634],.015,slate)
}
piece(cx,1.446,.634,.351,.046,.052,carbon);
objectBlock(port,.756,2.396,.889,.756);
objectBlock(cx,.716,.941,.588,1.461,.705);
for(let i=0;i<4;i++){
 const a=port+.162+i*.215;
 rod([a,1.939,.227],[a,1.939,.321],.017,copper);
 roundel(a,1.939,.324,.031,.026,copper,'metal',[PI/2,0,0])
}
const deskX=X+3.347;
tidePanel(deskX,1.786,.275,2.118,1.128,0,1);
edgeTop(deskX,.778,.739,2.438,.784,.088,.082,reed);
for(let k of [-1,1]){
 piece(deskX+k*.896,.398,.712,.089,.778,.673,0x8a7e6d,'wood');
 piece(deskX+k*.896,.047,.739,.174,.084,.701,slate)
}
objectBlock(deskX,.736,2.466,.821,.873);
roundel(deskX+.396,.175,1.263,.238,.341,0x8e7760,'wood');
oval(deskX+.396,.399,1.263,.31,.107,.312,brine,'cloth');
objectBlock(deskX+.396,1.263,.609,.621,.503);
paperback(deskX-.23,.867,.812,.388,.312,.041,brine,.071,5);
game.action(deskX-.29,B,1.853,.952,'书桌 · 晚霞色谱',()=>Library10.read(5));
game.action(X-2.367,B,5.324,.624,'床头 · 海面上的燕鸥',()=>Library10.read(1));
rod([deskX+.096,.882,.939],[deskX+.206,.882,.67],.009,carbon);
vase(deskX+.875,.867,.691,ivory,.321);
bend([[deskX+.875,1.153,.691],[deskX+.852,1.349,.65],[deskX+.674,1.514,.711]],.005,0x547254);
for(let j=0;j<6;j++)oval(deskX+.812-.023*j,1.351+.027*j,.691,.061,.018,.041,j%2?0x537661:0x77946c,'cloth',[0,.187*j,j%2?.619:-.634]);
flush();
sealFittings();
const glowGeo=new T.BufferGeometry();glowGeo.setAttribute('position',new T.Float32BufferAttribute(cloudP.flatMap(o=>o.slice(0,3)),3));
glowGeo.setAttribute('diam',new T.Float32BufferAttribute(cloudP.map(o=>o[3]),1));
// Two emitters belong to the entrance lanterns above the waterline.
// Leave the small light cloud available even when the dry room is hidden.
const lampHalos=new T.Points(glowGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute float diam;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(384.,diam*480./max(.1,-p.z));}`,
 fragmentShader:`void main(){float f=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.49,.15,.19*pow(1.-smoothstep(.0,.5,f),2.5));}`
}));
lampHalos.name='月下眠 · 门廊光晕';porch.add(lampHalos);

flush();tintRoom(sub);
// A shallow, refracting ocean ceiling, with shafts estimated along the view ray.
const waterShell=new T.Mesh(new T.SphereGeometry(1,52,28),reefMat(`
void main(){
 
 vec3 n=normalize(wp-cameraPosition);
 vec3 light=normalize(vec3(.34,.78,.63));
 float v=clamp(.43+n.y*.76,0.,1.);
 vec3 c=mix(vec3(.008,.13,.22),vec3(.018,.53,.64),v);
 vec2 uv=(n.xz/(max(n.y,.0)+.17))*.76;
 float sun=pow(max(.0,dot(n,light)),7.);
 vec2 p=((cameraPosition.xz+vec2(4.,-6.))*.055+uv)*vec2(.45,1.0);
 vec3 t1=texture2D(pattern,p*.22+vec2(t*.008,-t*.005)).rgb;
 vec3 t2=texture2D(pattern,p*.64+vec2(t*.004,t*.013)+t1.rg*.091).rgb;
 vec3 t3=texture2D(pattern,p*.34+vec2(-t*.004,t*.012)+t2.rg*.097).rgb;
 float wav=(.58*t1.r+.26*t2.g+.16*t3.b);
 float roof=smoothstep(.28,.78,n.y+t1.g*.21-.15);
 float glint=smoothstep(.51,.691,wav*.72+.28*t2.r);
 float sh=1.-smoothstep(.01,.060,abs(.57*t2.g+.43*t3.g-.5));
 float beams=.0;
 // Parallel rays through a moving refractive surface, bright under crests.
 vec3 axis=normalize(vec3(.408,.89,.24));
 vec3 d=normalize(n-axis*dot(axis,n)+vec3(.00001));
 vec2 streak=vec2(d.x+d.z*.36,d.z*.6);
 float contour=.0;
 for(int k=0;k<3;k++){
  vec2 coord=streak*vec2(.128,.031)*(1.+.84*float(k))+.0028*t+cameraPosition.xz*.0012;
  float deflect=texture2D(pattern,coord+vec2(.014,.0)).r;
  contour+=smoothstep(.41,.78,texture2D(pattern,coord+vec2(.0,.069*deflect)).g);
 }
 contour*=.3333;

 vec3 o=cameraPosition;
 for(int i=0;i<6;i++){
  vec3 at=o+n*(2.+float(i)*1.68);
  vec2 uv=(at.xz-light.xz*at.y*.85)*vec2(.095,.036);
  uv+=.064*texture2D(pattern,.43*uv-.009*t).gr;
  float a=texture2D(pattern,uv*.24+t*.004).r;
  beams+=smoothstep(.434,.688,a);
 }
 beams=beams/6.;
 c+=vec3(.023,.21,.223)*beams;
 c+=vec3(.19,.26,.21)*contour*smoothstep(-.26,.39,n.y)*(.39+.79*sun);
 c+=vec3(.12,.14,.11)*contour*beams*.76;
 c+=vec3(.23,.235,.16)*sun*beams;
 c+=vec3(.10,.16,.16)*(wav-.45)*5.7*roof;
 c+=vec3(.57,.31,.27)*(glint*.58+.113*sh)*roof;
 c+=vec3(1.,.89,.65)*sun*(.26+.19*glint);
 c*=mix(vec3(1.),vec3(.91,.40,.53),night);
 c+=vec3(.10,.15,.34)*night*sun;
 c*=vec3(1.00,.958,1.013);
 c*=.874+.096*n.y;
 gl_FragColor=vec4(c,1.);
}`,{side:T.BackSide}));
waterShell.position.set(X,B,5);waterShell.scale.set(37,6.17,37);sub.add(waterShell);
// The closed back wall masks the island geometry from the dry side windows.
// Only outside the shell ellipse is shaded, so the door remains unobstructed.
const seaReturn=new T.Mesh(new T.PlaneGeometry(88,9.4),waterShell.material.clone());
seaReturn.material.side=T.DoubleSide;
seaReturn.material.uniforms=reefUniforms;
seaReturn.material.fragmentShader=seaReturn.material.fragmentShader.replace("vec3 n=normalize(wp-cameraPosition);",`
 vec2 b=(wp.xy+vec2(5.,6.35))/vec2(5.6,4.83);
 if(dot(b,b)<1.)discard;
 vec3 n=normalize(wp-cameraPosition);`);
seaReturn.position.set(X,B+1.49,.03);
sub.add(seaReturn);
const surfaceReturn=new T.Mesh(new T.PlaneGeometry(80,80),waterShell.material.clone());
surfaceReturn.material.side=T.DoubleSide;
surfaceReturn.material.uniforms=reefUniforms;
surfaceReturn.material.fragmentShader=surfaceReturn.material.fragmentShader.replace("vec3 n=normalize(wp-cameraPosition);",`
 if(wp.z<.02)discard;
 vec3 n=normalize(wp-cameraPosition);`);
surfaceReturn.rotation.x=-PI*.5;surfaceReturn.position.set(X,-.285,20);
sub.add(surfaceReturn);
const bottomMat=reefMat(`
void main(){
 vec2 p=wp.xz;float dist=length(wp-cameraPosition);
 float rip=sin(18.*p.y+1.86*sin(p.x*1.7)+cloud(p*.13)*17.);
 vec3 sand=vec3(.22,.57,.646)+vec3(.04,.052,.06)*rip+vec3(.11,.092,.06)*(speck(.36*p)-.53);
 sand*=vec3(.73)+.68*texture2D(seabed,p*.16).rgb;
 sand+=vec3(.19,.24,.22)*refractLines(p);
 float fade=length(vec2((p.x+5.)*.8,p.y-5.));
 sand*=mix(.37,.88,smoothstep(5.9,10.5,fade));
 gl_FragColor=vec4(mix(sand,vec3(.012,.24,.36),smoothstep(1.,26.,dist))*mix(1.,.39,night),1.);
}`);
const sandBed=new T.Mesh(new T.PlaneGeometry(68,68),bottomMat);sandBed.position.set(X,-8.64,6);sandBed.rotation.x=-PI/2;sub.add(sandBed);
const reefGroup=new T.Group();sub.add(reefGroup);group=reefGroup;
let gseed=57;
const dice=()=>((gseed=1664525*gseed+1013904223>>>0)/4294967296);
const corals=['#f36956','#be4f8b','#e5b868','#91c99b','#409981','#76caac','#c3568b'];
const reefFragment=`
void main(){
 if(wp.z<.18)discard;
 vec3 n=normalize(nt);if(!gl_FrontFacing)n=-n;
 vec3 tint=finishLuma(paint);
 float d=distance(wp,cameraPosition);
 vec3 light=normalize(vec3(-.25,1.,.52));
 float caustics=refractLines(wp.xz+wp.y*.31);
 float grit=texture2D(pattern,wp.xz*.53+wp.y*.28).g-.49;
 vec2 mineralUV=(wp.xz+vec2(.67,.58)*wp.y)*.43;
 vec3 stone=texture2D(rockLayer,mineralUV).rgb;
 float cavity=smoothstep(.073,.57,stone.r);
 vec3 bump=texture2D(rockLayerN,mineralUV).xyz-.5;
 n=normalize(n+vec3(bump.x,bump.y,bump.y)*.81);
 tint*=clamp(.61+.73*cavity+.26*stone.r,.62,1.34);
 float front=.57*max(.0,dot(n,light))+.31*max(.0,n.y)+.37;
 float exposure=smoothstep(-8.72,-5.47,wp.y);
 tint=tint*(front+caustics*.27+grit*.3)*(.72+.60*exposure)+vec3(.01,.055,.079);
 gl_FragColor=vec4(hueFalloff(tint,d),1.);
}`;
const lamellaG=new T.CylinderGeometry(1,.88,1.3,32,2,false);
const touch=lamellaG.attributes.position;
for(let i=0;i<touch.count;i++){
 let x=touch.getX(i),z=touch.getZ(i),y=touch.getY(i),angle=Math.atan2(z,x),r=1+.104*sin(angle*5)+.079*cos(angle*7)+.035*sin(angle*13);
 touch.setXYZ(i,x*r,y+.51*sin(angle*3)+.276*sin(angle*5)-.88*(1.-Math.hypot(x,z)),z*r)
}
lamellaG.computeVertexNormals();
const staghornG=new T.CylinderGeometry(.61,1,1,8);
function stem(a,b,r,c){
 let v=new V().subVectors(b,a);
 put(staghornG,c,a.clone().lerp(b,.5).toArray(),[r,v.length()+.026,r],new T.Quaternion().setFromUnitVectors(Y,v.normalize()))
}
function fanOrigin(x,y,z,w,hue,angle){
 let side=new V(cos(angle),0,sin(angle));
 const stemBranch=(p,dir,l,r,depth)=>{
  let q=p.clone().addScaledVector(side,l*sin(dir));q.y+=l*cos(dir);q.z+=(dice()-.5)*l*.29;
  stem(p,q,r,hue);if(depth<=0)return;
  for(let k of [-1,1])stemBranch(q,dir*.69+k*(.24+.4*dice()),l*(.54+.34*dice()),r*.66,depth-1)
 };
 for(let j=-1;j<=1;j++)stemBranch(new V(x,y,z),j*.83,w*.46,w*.04,4);
}
function rosette(x,y,z,w,hue){
 for(let n=0;n<4;n++){
  let a=n*2.4,h=.36+(.5*dice()),k=(1-.084*n)*w;
  let q=[x+cos(a)*k*.61,y+w*.132*n,z+sin(a)*k*.56];
  put(lamellaG,hue,q,[k,.091*k,k*.83],new T.Quaternion().setFromEuler(new T.Euler(.44*sin(a),a,.4*cos(a))))
 }
}
for(let i=0;i<62;i++){
 const a=dice()*PI*2,d=8.6+dice()*16,x=X+d*cos(a),z=5+d*sin(a);
 if(z<.5||abs(x-X)<7.3&&z<12.6)continue;
 const sy=(.92+dice()*3.64)*(abs(x-X)<3?.65:1.);
 put(boulders.geo['stone'+(i%6)+'L'],['#457d72','#3c8b83','#3a7865','#316279'][i%4],[x,-8.62,z],[.87+dice()*2.8,sy,.85+dice()*2.75]);
 const paint=corals[i%corals.length],by=-8.62+sy*.71;
 if(i%3===0)fanOrigin(x,by,z,.64+.79*dice(),paint,dice()*PI);
 for(let j=0;j<4;j++)rosette(x+(dice()-.5)*2,by-.37+dice()*.36,z+(dice()-.5)*2,.28+dice()*.68,corals[(i+j+3)%corals.length]);
}
for(let k of [-1,1])for(let i=0;i<14;i++){
 let along=i<6?i*1.79+1:11.93+dice()*2,x=X+(i<6?6.86+dice()*.86:i-6)*k,z=along;
 if(i===6&&k===1)continue;
 let y=-6.64+sin(i*3.42+k*3)*.66+abs(x-X)*.141+dice()*.74;
 put(boulders.geo['stone'+(i%6)],k===1?'#447575':'#477065',[x,-8.42,z],[1.41,8.5+y,1.48]);
 fanOrigin(x,y-.37,z,.79+dice()*.99,corals[(i*2+k+8)%7],i<6?1.08:.034);
 for(let j=0;j<4;j++)rosette(x+dice()-.5,y-.52+dice()*.34,z+dice()-.4,.31+dice()*.41,corals[(i+j+2)%corals.length]);
}
// Reef ribbons are two-sided strips of leaves rooted around the glass footings.
for(let j=0;j<548;j++){
 const a=dice()*PI,r=7.3+dice()*6.2,x=X+r*cos(a)*1.10,z=5+r*sin(a),y=-8.58;
 let p=[x,y,z],h=1.8+dice()*1.95,c=['#3bbca5','#2b897b','#65b1ae','#549b71'][j%4];
 for(let k=1;k<=5;k++){
  let v=k/5,q=[x+v*.17+sin(v*PI+.04*j)*v*.44,y+h*v,z+v*.25];
  quad([p[0]-.041,p[1],p[2]],[p[0]+.041,p[1],p[2]],[q[0]+.04*(1.-v),q[1],q[2]],[q[0]-.04*(1.-v),q[1],q[2]],c);p=q
 }
}
flush();
const reefTint=reefMat(reefFragment),reefPaint=reefMat(reefFragment,{vertexColors:true});
reefGroup.traverse(m=>{if(m.isMesh)m.material=m.material===wood?reefPaint:reefTint});
sub.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false}});
group=sub;


// Multi-part tropical fish share geometry by species. Body and caudal fin
// bend relative to the fish head, while the complete fish follows a 3-D path.
const shoals=[];
const seaSkin=reefMat(`
void main(){
 vec3 n=normalize(nt);
 vec3 pigment=finishLuma(paint);
 float lf=.73+.46*n.y+.15*abs(n.z);
 float ca=refractLines(wp.xz-wp.y*.42);
 vec2 scaleUV=wp.xy+vec2(.27,.38)*wp.z;
 float pearls=texture2D(pattern,scaleUV*.87).g;
 pigment*=.819+.24*pearls;
 float glint=.5+.5*cos(155.*wp.x+sin(wp.y*265.)*4.+.6*wp.z);
 pigment*=.98+.044*glint;
 vec3 fresh=pigment*(lf+.24*ca);
 vec3 v=normalize(cameraPosition-wp);
 vec3 shimmer=normalize(vec3(-.29,.79,.45));
 fresh+=vec3(.20,.24,.25)*pow(abs(dot(n,normalize(shimmer+v))),26.);
 fresh+=vec3(.14,.19,.21)*pow(1.-abs(dot(n,v)),5.);
 vec3 d=hueFalloff(fresh,.67*length(cameraPosition-wp));
 gl_FragColor=vec4(d,1.);
}`,{vertexColors:true,vertexShader:reefVert.replace('varying vec3 wp','uniform float t;varying vec3 wp').replace('paint=vec3(1.);',`
 float tail=pow(clamp(.21-position.x,.0,1.),1.55);
 p.z+=tail*.20*sin(t*7.+instanceMatrix[3].x*.41+position.x*4.);
 paint=vec3(1.);`)});
const smoothstepJS=k=>Math.min(1,Math.max(0,(k-.07)*2.34));
function school(count,type,width,phase,y,z,span){
 const pos=[],rgb=[],skin=[
 ['#fcd23a','#202939','#fef0bb','#efaa22'],['#3776e4','#111e38','#ffef66','#f8d525'],
 ['#f57f35','#ffe7bb','#251a24','#f78a30'],['#93e4d0','#4e95af','#daf7f6','#98d5dc']
 ][type];
 const face=(p,q,r,c)=>{let tint=color(c);pos.push(...p,...q,...r);for(let i=0;i<3;i++)rgb.push(tint.r,tint.g,tint.b)};
 const stripe=(x,h)=>type===0?(x>.17&&x<.27||x<-.11&&x>-.24?skin[1]:h<-.82?skin[2]:skin[0]):type===1?(h>.38&&x<.26||x<-.32?skin[1]:skin[0]):type===2?(x<-.08&&x>-.17||x>.14&&x<.22||x<-.31?skin[1]:skin[0]):h<.05&&h>-.23?skin[1]:h<-.75?skin[2]:skin[0];
 const level=[.30,.248,.188,.123][type];let p=(i,a)=>{
  const k=i/26,g=a*PI/11;
  const b=(.22+.78*smoothstepJS(k))*(1.-Math.pow(k,3.7));
  return [-.46+.92*k,sin(g)*level*(.049*(1.-k)+.52*pow(sin(PI*k),.63)+.51*b),cos(g)*(.015*(1.-k)+level*.414*pow(sin(k*PI),.88))]
 };
 for(let i=0;i<26;i++)for(let j=0;j<22;j++){
  let c=stripe(p(i,0)[0]+.061*sin((j+.5)*PI/11),sin((j+.5)*PI/11));face(p(i,j),p(i,j+1),p(i+1,j),c);face(p(i+1,j),p(i,j+1),p(i+1,j+1),c)
 }
 for(let k of [-1,1]){
  face([-.388,0,0],[-.70,k*level*.74,0],[-.57,0,0],skin[3]);
  const h=level*.92;
  face([-.4,h*.33*k,0],[-.112,h*1.18*k,.012],[.16,h*.71*k,0],skin[3]);
  face([-.36,h*.70*k,0],[-.112,h*1.18*k,.012],[-.28,h*.53*k,0],skin[0]);
  face([.068,.0,k*h*.44],[-.08,-.34*h,k*.22],[-.16,-.044,k*h*.44],skin[3]);
  for(let [r,c,m]of [[.040,'#f9ead6',.0],[.025,'#101722',.006],[.011,'#ffffff',.009]]){
   const centre=[.292+m,.049+m,k*(level*.25+.011+m)],q=i=>[centre[0]+r*cos(i*TAU/10),centre[1]+r*sin(i*TAU/10),centre[2]];
   for(let j=0;j<10;j++)face(centre,q(j),q(j+1),c)
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
 const swarm=new T.InstancedMesh(geo,seaSkin,count);swarm.frustumCulled=false;sub.add(swarm);
 const list=Array.from({length:count},(_,j)=>[j*.21+dice()*.1,(dice()-.5)*1.28,(dice()-.5)*3.1,width*(.64+dice()*.63)]);
 shoals.push({swarm,list,phase,y,z,span})
}
school(14,0,.75,.2,-4.14,14.3,13);
school(16,1,.89,2.9,-3.61,17.3,15);
school(12,2,.60,1.8,-2.47,12.27,13.54);
school(22,3,.65,4.5,-.86,6.48,8);
school(12,0,.56,3.84,-5.33,15.35,10);
const temp=new T.Object3D();
// A ray's wing is swept and tapered from the nose. A traveling wave runs from
// root to tip independently of the swimming path and the trailing whip.
const rayMesh=(()=>{
 const body=[],cols=[];
 const facet=(a,b,c,hue)=>{
  body.push(...a,...b,...c);
  const c0=color(hue);
  for(let k=0;k<3;k++)cols.push(c0.r,c0.g,c0.b)
 };
 for(let side of [-1,1]){
  const point=(u,d)=>{
   const w=1.66*side*u;
   const nose=.88-.72*pow(u,1.6)-.052*sin(11*u),tail=-.83+u*.81+.12*sin(PI*u);
   const v=d/9;
   return [nose*(1-v)+tail*v,.24*(1-u*u)*sin(PI*v)-.09*u,w]
  };
  for(let i=0;i<16;i++)for(let j=0;j<9;j++){
   let c=j===0?'#748e94':j===8?'#365367':i<4?'#507583':'#2e515e';
   const a=point(i/16,j),b=point((i+1)/16,j),d=point(i/16,j+1),e=point((i+1)/16,j+1);
   facet(a,b,d,c);facet(b,e,d,c)
  }
  const z=.31*side;
  facet([.81,.03,z],[1.14,.01,z*1.53],[.84,-.13,z*1.19],'#34545d');
  facet([.81,.03,z],[1.14,.01,z*1.53],[.55,.12,z*1.61],'#507f89');
  for(let j=0;j<5;j++){
   let x=.52-j*.09;
   facet([x,.01,.07*side],[x+.008,.027,.29*side],[x+.025,.036,.077*side],'#a5c1be');
  }
 }
 facet([-.69,.09,0],[-1.05,.36,.007],[-.89,.036,.042],'#355462');
 for(let j=0;j<12;j++){
  let q=(n,s)=>[-.75-n*.126,.047-n*.009,s*(.041-.0025*n)];
  facet(q(j,1),q(j,-1),q(j+1,-1),'#3f5e63');
  facet(q(j,1),q(j+1,-1),q(j+1,1),'#3f5e63')
 }
 let shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(body,3));shape.setAttribute('color',new T.Float32BufferAttribute(cols,3));shape.computeVertexNormals();
 const wing=reefMat(`
 void main(){
  vec3 n=normalize(nt);
  float k=length(wp-cameraPosition);
  vec3 c=finishLuma(paint)*(.69+.15*n.z)+.05*refractLines(wp.xz);
  gl_FragColor=vec4(hueFalloff(c,k*.72),1.);
 }`,{vertexColors:true,vertexShader:reefVert.replace('varying vec3 wp','uniform float t;varying vec3 wp').replace('paint=vec3(1.);',`
 float flank=abs(position.z)*.60;
 p.y+=pow(flank,1.67)*(.84*sin(t*1.84-flank*1.96+position.x*.86));
 p.z+=.16*clamp(-position.x-.85,0.,1.3)*sin(position.x*1.56+t*1.84);
 paint=vec3(1.);`)});
 const ray=new T.Mesh(shape,wing);sub.add(ray);return ray
})();
const silt=(()=>{
 const path=[];
 for(let i=0;i<580;i++)path.push(-5+(dice()-.5)*22,-7.6+dice()*7,11+dice()*11);
 const dustG=new T.BufferGeometry();dustG.setAttribute('position',new T.Float32BufferAttribute(path,3));
 const dust=new T.Points(dustG,new T.ShaderMaterial({uniforms:reefUniforms,transparent:true,depthWrite:false,
 vertexShader:`uniform float t;varying float a;
 void main(){
 vec3 p=position;float cc=t*.18+p.z*4.;
 p.x+=.27*sin(cc*.34);p.y+=.24*cos(cc*.42);
 vec4 view=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*view;
 gl_PointSize=clamp(18./-view.z,1.,3.);
 a=.08+.23*sin(cc)*sin(cc);
 }`,fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.73,.94,1.,a*(1.-smoothstep(.1,.50,length(gl_PointCoord-.5))));}`}));
 sub.add(dust)
})();


function reefLife(t){
 let theta=.149*t-.86;
 rayMesh.position.set(X+10*sin(theta),-1.18+.079*sin(theta*4),12.83+4.18*cos(theta));
 rayMesh.rotation.set(.0,Math.atan2(4.18*sin(theta),10*cos(theta)),.075*sin(theta));

 for(let {swarm,list,phase,y,z,span}of shoals){
  const top=y>-1,sign=phase<2||phase>4?1:-1;
  list.forEach(([off,dy,dz,w],j)=>{
   const a=t*.15*sign+phase+off;
   temp.position.set(X+span*cos(a),y+dy*(top?.24:1)+sin(t*.74+a*4)*.17,z+sin(a)*(top?2.7:.69)+dz*(top?.78:.53));
   temp.rotation.set(.07*sin(t+.2*j),Math.atan2(-cos(a)*(top?2.7:.69)*sign,-span*sin(a)*sign)+.052*sin(t*3+j),.062*sin(a*4));
   temp.scale.setScalar(w);temp.updateMatrix();swarm.setMatrixAt(j,temp.matrix)
  });swarm.instanceMatrix.needsUpdate=true
 }
}


// The enclosure is entirely below the sea plane. From above it is
// visible only down the stairs, through two parallel side walls. The
// stair and its timber canopy belong to porch and are always present.
sub.name='月下眠 · 海底影院和卧室';
mirrorExcluded.push(sub);
let closeToDoor=false;
detailCallbacks.push(camera=>{
 const eye=camera.position;
 // Use a generous sight cone through the door, even in third person.
 const throat=2.31+.53*max(0,-23.27-eye.z);
 sub.visible=game.subsea()||closeToDoor&&eye.z< -13.57&&abs(eye.x-X)<throat
});
sub.visible=false;
game.poi('suite','海底卧室',X,-23.8,'朝海走下楼梯，穿过影音厅，进入玻璃穹顶下的卧室。',2.6);
game.poi('lounge','地下影院',X-6,-5,'循海底卧室楼梯下到地下一层，向西走可播放海岛短片。',3.4);
game.tick(function moonBayRoomTick(t,dt){
 let p=game.P;
 closeToDoor=hypot(p.x-X,p.z+22)<14;
 lampHalos.visible=game.subsea()||closeToDoor;
 if(!lampHalos.visible)return;
 if(!serviceId&&game.subsea())service();
 brewStep(dt);
 
 reefUniforms.film.value=screen.material.uniforms.show.value;
 screen.material.uniforms.t.value+=dt*screen.material.uniforms.show.value;
 if(deckDisplay.userData.playing!==game.screenOn())displayFilm(game.screenOn());
 if(p.y<-4.5&&game.subsea()){
  if(p.z>-9.65&&p.z<0&&!game.seen.has('lounge'))game.stamp('lounge');
  if(p.z>1&&!game.seen.has('suite'))game.stamp('suite')
 }
 reefLife(t);
});
game.action(X,B,5.67,3.36,'躺下看鱼群',()=>{
 let p=game.P,{x,y,z,yaw,pitch}=p,turn=Math.atan2(sin(PI-yaw),cos(PI-yaw));
 game.chime();
 game.ride(7.8,(u,person)=>{
  let a=clamp(min(u,1-u)*6,0,1);a=a*a*(3-2*a);
  person.x=x+(X-x)*a;person.z=z+(4.98-z)*a;
  person.y=y-.46*a+.32*sin(a*PI);
  person.yaw=yaw+(turn+.15*sin(TAU*u))*a;person.pitch=pitch+(.48+.41*sin(PI*u)-pitch)*a
 },()=>{},'躺在穹顶下 · 观鱼')
});
flush();setFrame();group=world;
})();

