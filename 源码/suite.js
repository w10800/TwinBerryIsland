// Moon Bay: a continuous staircase, private screening salon and glazed sleeping gallery.
(()=>{
setFrame();group=world;
const X=-5,B=-6.35,S=1.65,quartz='#fff2cf',brass='#e8b878',mahogany='#73452d',cedar='#bd8656',seaGlass='#207878',ink='#113f48';
// Deep tropical water and reflected caustics share a clock and the scene's seamless noise.
const reefAtlas=typeof islandTextures!=='undefined'?islandTextures:{};
const suiteTexture=k=>({value:reefAtlas[k]||lut});
const reefUniforms={timber:suiteTexture('wood'),timberN:suiteTexture('woodN'),linenMap:suiteTexture('fabric'),linenN:suiteTexture('fabricN'),rockLayer:suiteTexture('rock'),rockLayerN:suiteTexture('rockN'),seabed:suiteTexture('sand'),t:waveTime,night:nightMix,pattern:{value:lut},film:{value:0}};
const reefMath=`
uniform float t,night,film;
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
 vec3 rgb=vec3(0.);float occ=1.;
 if(q.z>=0.) {
  vec3 lp=vec3(abs(q.x)-2.35,q.y-1.12,q.z-4.49);
  float inset=length(lp);
  vec3 bounce=vec3(.148,.408,.504)*(.64+.74*edge);
  float glint=refractLines(vec2(q.x*.86+q.y*.58,q.z-q.y*.27));
  rgb=(vec3(.23,.17,.12)+bounce*(.96+glint*.54)*expo)*base;
  rgb+=glint*vec3(.007,.04,.045)*expo;
  float bedside=cone(vec3(-5.+(q.x>0.?2.35:-2.35),-5.2,4.49),n,v);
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
  float roomLight=mix(1.,.51,film);
  rgb=(vec3(.30,.25,.19)*(.69+.44*edge)+vec3(.046,.10,.122))*base;
  float lamps=0.;
  for(int i=0;i<4;i++){
   float xx=(i==0?-13.:(i==1?-8.:(i==2?.0:3.)));
   lamps+=cone(vec3(xx,-3.4,q.z<-5.?-7.7:-2.2),n,v);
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
function pend(x,y,z,r){
 puck(x,y+.91*r,z,r*.33,.18*r,mahogany);
 puck(x,y-.68*r,z,r*.75,.068*r,brass,goldM);
 put(gball,'#ffe0ae',[x,y,z],[r*.76,r*.77,r*.76],null,glow);
 for(let j=0;j<31;j++){
  const p=t=>{
   let a=(j+.86*t)*TAU/31,b=t*1.978-.77,R=.19+.816*cos(b);
   return [x+r*R*cos(a),y+r*(1.007*t*1.534-.707),z+r*R*sin(a)]
  };
  for(let i=0;i<7;i++)bar(p(i/7),p((i+1)/7),.0084,j%3===0?brass:cedar)
 }
 for(let d of [-.72,-.676,.812,.848]){
  const size=r*(d>0?.457:.765);
  for(let i=0;i<28;i++){
   const p=t=>[x+size*cos(t*TAU/28),y+d*r,z+size*sin(t*TAU/28)];
   bar(p(i),p(i+1),.012,d===-.72||d===.848?mahogany:brass)
  }
 }
 aura(x,y,z,r*5.25);
}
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
game.inside=()=>{let {x,y,z}=game.P;return y< -2.15&&hidden(x,z)||shaft(x,z)&&(y< -2.15||z< -15.85&&y<2.2)&&!state.travel};
game.surface((x,z,ref)=>{
 if(shaft(x,z)&&(z< -15.85||ref< -2.15))return stairs(z);
 if(ref< -2.15&&hidden(x,z))return B;
 return null
});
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
 let c=document.createElement('canvas');c.width=768;c.height=160;
 const g=c.getContext('2d');g.fillStyle='#163f43';g.fillRect(0,0,768,160);g.strokeStyle='#e7c282';g.lineWidth=5;g.strokeRect(6,6,756,148);g.textAlign='center';g.fillStyle='#ffe6ac';g.font='bold 72px "PingFang SC", sans-serif';g.fillText(words,384,105);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 let mesh=new T.Mesh(new T.PlaneGeometry(size,size*160/768),new T.MeshBasicMaterial({map:tex}));mesh.rotation.y=a;mesh.position.set(x,y,z);scene.add(mesh)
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

// Main screening salon
box(X,B-.12,-5,20.2,.24,10.2,cedar);
box(X,B+3.62,-5,20.2,.18,10.12,ink);
ceilingAt(X,-5,20.2,10.12,B+3.355,B+3.73,"ceiling");
ceilingAt(X,5.15,11.34,10.36,B+3.596,B+3.774,"ceiling");
ceilingAt(X,0,3.41,.22,B+2.945,B+3.67,"ceiling");
for(let i=0;i<26;i++)box(X,B+.002,-10+i*.396,20,.006,.014,mahogany);
for(let k of [-1,1]){
 let x=X+k*10;
 box(x,B+1.8,-5,.21,3.6,10,ink);block(x,-5,.21,10);
 for(let z of [-10,0]){
  box(X+5.85*k,B+1.8,z,8.31,3.6,.21,mahogany);block(X+5.85*k,z,8.31,.22);
  for(let i=0;i<26;i++)box(X+k*(1.82+i*.32),B+1.78,z+(z<0?.14:-.14),.1,3.55,.17,cedar)
 }
 for(let z of [-9.7,-.3])lamp(X+k*5.85,B+3.35,z,8.3,.055,.061);
 box(X+1.62*k,B+1.08,0,.11,2.16,.43,brass);
}
ring(X,B+1.9,0,1.62,1.52,brass,.089);
for(let x=X-9.6;x<X+10;x+=2.34)box(x,B+3.45,-5,.18,.19,10,cedar);
for(let x of [-13,-8,0,3]){
 for(let z of [-7.7,-2.2]){bar([x,B+3.56,z],[x,B+3.13,z],.017,brass);pend(x,B+2.95,z,.294)}
}
sign(X,B+3.14,-9.87,'↑   登 岛',2.17);
box(-1.67,B+1.42,-.2,2.78,1.26,.15,ink);sign(-1.67,B+1.45,-.29,'卧室   →',2.15,PI);
box(-8.3,B+1.42,-.2,2.78,1.26,.15,ink);sign(-8.3,B+1.45,-.29,'←   卧室',2.15,PI);
box(-11.9,B+.02,-5,5.85,.039,7.43,seaGlass);
for(let i=0;i<5;i++){
 let z=-7.41+i*1.22;
 box(-10.62,B+.24,z,1.19,.38,1.13,mahogany);
 box(-10.08,B+.78,z,.112,.52,.93,'#784432');

 for(let k of [-1,1])box(-10.68,B+.64,z+k*.555,1.18,.47,.093,brass)
}
game.block(-10.55,-5,1.48,6.1,0,B,B+1.053,"seat");
block(-14.72,-5,.333,5.5);
box(-14.74,B+1.72,-5,.29,2.94,5.45,mahogany);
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
// Tea bar and shelves
box(4.36,B+1.66,-5,.42,3.28,8,ink);
for(let i=0;i<5;i++){
 let ht=B+.66+i*.56;
 box(3.86,ht,-5,1,.084,7.98,cedar);
 lamp(3.37,ht+.053,-5,.05,.035,7.84);
 for(let j=0;j<18;j++){let z=-8.45+j*.409,r=.28+.07*sin(j+i);bar([3.78,ht+.04,z],[3.78,ht+r,z],.085,[seaGlass,quartz,brass][(i+j)%3]);bar([3.78,ht+r,z],[3.78,ht+r+.11,z],.033,quartz)}
}
block(4,-5,.95,8);box(1.16,B+.52,-5,1.23,1.04,6,ink);box(1.16,B+1.08,-5,1.49,.12,6.21,quartz);
for(let j=0;j<4;j++){
 let z=-7.28+j*1.51;bar([.88,B+1.15,z],[.88,B+1.31,z],.078,seaGlass);
 bar([.88,B+1.138,z],[.88,B+1.147,z],.139,brass)
}
game.block(1.16,-5,1.46,6.21,0,B,B+1.154,"seat");
for(let i=0;i<4;i++){
 let z=-7.28+i*1.51;
 bar([-.21,B,z],[-.21,B+.67,z],.079,mahogany);
 bar([-.21,B+.67,z],[-.21,B+.84,z],.37,brass);
 game.block(-.21,z,.67,.67,0,B,B+.84,"seat")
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
  vec3 p=vec3(float(j)*4.70-7.35,-5.2,4.49);
  float d=distance(normalize(p-wp),r);
  marks+=.26*exp(-d*10.)+.40*(1.-smoothstep(.018,.037,d));
 }
 float line=abs(r.y-.052*sin(wp.z));
 float tint=.14*(1.-smoothstep(.0,.21,line));
 vec3 c=v+vec3(1.,.51,.13)*(marks*1.25+tint);
 gl_FragColor=vec4(c,.026+fresnel*.36+.46*marks+.40*tint);
}`,{transparent:true,depthWrite:false,side:T.BackSide});
const vault=new T.Mesh(new T.CylinderGeometry(1,1,10.2,72,1,true,-PI/2,PI),glassy);
vault.scale.set(5.57,1,4.8);vault.rotation.x=-PI/2;vault.position.set(X,B,5.2);sub.add(vault);
const endGlass=new T.Mesh(new T.CircleGeometry(1,48,0,PI),glassy);endGlass.position.set(X,B,10.355);endGlass.scale.set(5.57,4.8,1);sub.add(endGlass);


// Reading nook at the flank, rugs and rounded linen on the bed.
pad(0,.035,5.84,6.87,.045,5.69,'#f7dbaa');
for(let i of [-1,1])for(let j of [.03,.19])box(X,B+.061,5.84+i*(2.69-j),6.57,.009,.062,seaGlass);
pad(0,.185,5.73,3.61,.31,3.23,mahogany);
pad(0,.423,5.84,3.42,.29,2.98,quartz);
pad(0,.683,4.12,3.65,.89,.19,ink);
for(let j=-16;j<=16;j++){
 let x=X+j*.108;box(x,B+.661,4.014,.061,.815,.03,j%2?cedar:mahogany)
}
box(X,B+1.093,3.996,3.51,.045,.044,brass);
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
   pad(s*.813,.926,4.532,1.49,.642,.317,'#fff5db',-.224,s*.089,.022*s,.138);
   pad(s*.593,.949,4.796,1.137,.624,.291,'#fff8e7',-.348,-s*.046,.042*s,.155);
   pad(s*.392,.986,4.991,.706,.526,.241,s===1?'#b4694b':'#227676',-.273,-s*.13,.069*s,.082,10);
   pad(s*4,.473,7.62,1.056,.279,2.153,'#fcf2db');
   pad(s*4,.871,6.747,.996,.714,.249,'#367878',-.374,.117*s);
   pad(s*4,.804,7.072,.624,.446,.211,'#db9953',-.276,-.136*s,.163,.081,10);
   runner(X+s*4,B+.631,8.144,1.12,.431,s<0?'#b95748':'#468181',.236);
   // Horizontal piping on the headboard and the adjoining side panels.
   for(let level of [.88,1.04])cord(X,B,4.236,[[0,level,0],[s*1.47,level,0],[s*1.761,level,-.013]],.012,'#bda16e');
   for(let n=0;n<9;n++){
    let x=s*(.089+n*.191);pad(x,.811,4.196,.212,.78,.109,'#255252',-.041,0,0,.035);
   }
 }
 for(let j=0;j<5;j++){
   const z=-7.41+j*1.22;
   pad(-5.712,.532,z,.913,.206,1.045,'#ae593b');
   pad(-5.144,.901,z,1.053,.857,.264,'#97432d',-.062,-1.571,.0);
   pad(-5.304,1.147,z,.847,.311,.207,'#d39258',.12,-1.571);
   for(let side of [-1,1])pad(-5.698,.829,z+.545*side,1.14,.101,.163,'#854632')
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
game.block(X,5.73,3.52,3.21,0,B,B+.758,"seat");
for(let k of [-1,1]){
 let x=X+2.35*k;
 puck(x,B+.31,4.49,.422,.56,mahogany);
 puck(x,B+.596,4.49,.465,.044,brass,goldM);
 puck(x,B+.63,4.49,.459,.04,'#d7b481');
 for(let i=0;i<42;i++){
   let a=i*TAU/42,Xs=x+.426*cos(a),Zs=4.49+.426*sin(a);
   bar([Xs,B+.107,Zs],[Xs,B+.498,Zs],.0112,i%3===0?cedar:'#925e3b');
 }
 bar([x,B+.65,4.49],[x,B+1,4.49],.042,ink);
 pend(x,B+1.13,4.49,.313);
 block(x,4.49,.72,.72);
 pad(4*k,.21,7.61,1.03,.32,2.13,mahogany);
 block(X+4*k,7.61,.84,1.98);
}
for(let i of [-1,1])box(X+i*4.12,B+1.11,1.04,.38,2.22,.29,brass);
flush();
// Porcelain, hand-turned carafes and folded linen give the room scale.
for(let k of [-1,1]){
 let dx=k*4,x=X+dx;
 // Slatted reading daybeds and decorative cushions.
 for(let d of [-1,1]) {
   box(x+k*.481,B+.44,7.65+d*.73,.06,.54,.06,brass);
 }
 box(x+k*.481,B+.74,7.65,.084,.084,1.57,cedar);
 let tableX=X+3.7*k;
 puck(tableX,B+.31,5.87,.094,.5,ink);puck(tableX,B+.539,5.87,.403,.041,brass,goldM);
 puck(tableX,B+.57,5.87,.392,.037,mahogany);
 for(let i=0;i<2;i++)box(tableX,B+.621+.069*i,5.87,.32,.061,.23,i>0?'#d07859':'#eec98f',.07*i);
 puck(x-k*.29,B+.63,5.67,.057,.099,quartz);
 // Nightstands with bronze feet and luminous edges.
 x=X+2.35*k;
 puck(x,B+.047,4.49,.486,.086,ink);puck(x,B+.527,4.49,.424,.031,brass,goldM);
 puck(x,B+.696,4.49,.178,.039,mahogany);
 puck(x+k*.25,B+.71,4.25,.055,.14,seaGlass);
 puck(x+k*.25,B+.793,4.25,.037,.031,brass,goldM);
 for(let j=0;j<9;j++){
  const z=4.2+j*.36;
  box(X+1.759*k,B+.263,z,.08,.11,.324,cedar);
 }
 // Layered rug border and ottoman foot roll.
 box(X+3.35*k,B+.06,5.82,.043,.021,5.46,mahogany);
 for(let i=0;i<2;i++)box(X+(3.23-i*.081)*k,B+.061,5.82,.032,.022,5.38,seaGlass);
 // Light slats which graze the doorway from below.
 for(let i=0;i<3;i++){
  box(X+(2+i*.269)*k,B+1.68,.129,.145,3.27,.137,cedar);
 }
 lamp(X+(2.21)*k,B+1.72,.153,.032,3.34,.024);
 for(let i=0;i<11;i++)box(X+(2.9+i*.227)*k,B+.68,.164,.116,1.35,.076,mahogany);
}
for(let side of [-1,1]){
 let z=-5+side*3.51;
 // narrow column speakers and leather-fronted recliners
 box(-14.37,B+1.25,z,.39,2.32,.73,'#231e19');
 box(-14.16,B+1.27,z,.056,2.22,.69,'#25272a');
 for(let n of [.56,1.12,1.87]){
  bar([-14.126,B+n,z],[-14.08,B+n,z],n<1.4?.237:.121,brass);
  bar([-14.078,B+n,z],[-14.067,B+n,z],n<1.4?.221:.10,'#18212a');
  bar([-14.065,B+n,z],[-14.05,B+n,z],.087,'#5e6664');
 }
}
for(let j=0;j<5;j++){
 let z=-7.41+j*1.22;
 for(let k of [-1,1])box(-9.98,B+.835,z+.462*k,.033,.628,.028,'#e1a16a');
 box(-9.979,B+.532,z,.033,.026,.923,'#e1a16a');
 lamp(-9.967,B+.193,z,.021,.02,.62);
 box(-11.38,B+.26,z,.464,.278,1.055,mahogany);pad(-6.39,.431,z,.455,.15,1.021,'#d9955a',.0);
 puck(-10.49,B+.897,z-.56,.082,.068,ink);
}
for(let k of [-1,1]){
 for(let i=0;i<20;i++){
  let x=-13.99+.966*i,z=k===1?-.42:-9.58;
  puck(x,B+3.438,z,.077,.064,'#402a18');puck(x,B+3.38,z,.052,.038,quartz,glow);
 }
 lamp(X+6*k,B+.18,-.274,7.76,.023,.014);
 lamp(X+6*k,B+.18,-9.728,7.76,.023,.014);
}
for(let k=0;k<6;k++)box(.523,B+.557,-7.564+k*.974,.137,.96,.068,cedar);
for(let k=0;k<5;k++){
 let z=-7.1+k*1.02;
 puck(.45,B+3.15,z,.035,.63,brass);
 pend(.45,B+2.68,z,.265)
}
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
 sub.visible=game.inside()||closeToDoor&&eye.z< -13.57&&abs(eye.x-X)<throat
});
sub.visible=false;
game.poi('suite','海底卧室',X,-23.8,'朝海走下楼梯，穿过影音厅，进入玻璃穹顶下的卧室。',2.6);
game.poi('lounge','地下影院',X-6,-5,'循海底卧室楼梯下到地下一层，向西走可播放海岛短片。',3.4);
game.tick((t,dt)=>{
 let p=game.P;
 closeToDoor=hypot(p.x-X,p.z+22)<14;
 lampHalos.visible=game.inside()||closeToDoor;
 if(!lampHalos.visible)return;
 
 reefUniforms.film.value=screen.material.uniforms.show.value;
 screen.material.uniforms.t.value+=dt*screen.material.uniforms.show.value;
 if(p.y<-4.5&&game.inside()){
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

