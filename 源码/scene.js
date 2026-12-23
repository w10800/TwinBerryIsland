const T=THREE,V=T.Vector3,$=id=>document.getElementById(id),{PI,sin,cos,min,max,abs,hypot,sqrt,pow}=Math,rad=PI/180,TAU=PI*2,clamp=(a,b,c)=>max(b,min(a,c));
let seed=4231;
function rng(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
const pick=l=>l[Math.floor(rng(0,l.length))],color=(s,f=1)=>new T.Color(s).multiplyScalar(f);
const recorded={walls:[],floors:[],pools:[],lamps:[]};let capturing=true;
function getPose(x,z,ang=0){
 const v=new V(x,0,z).applyMatrix4(frame);
 return [v.x,v.z,ang+Math.atan2(frame.elements[8],frame.elements[10])/rad]
}
function solidAt(x,z,w,d,ang,bot,top){
 if(!capturing)return;
 let [xx,zz,a]=getPose(x,z,ang);recorded.walls.push([xx,zz,w,d,a,bot+frame.elements[13],top+frame.elements[13]])
}
function stepAt(x,z,w,d,y){
 if(!capturing)return;let [xx,zz,a]=getPose(x,z);
 recorded.floors.push([xx,zz,w,d,a,y+frame.elements[13]])
}
const waveTime={value:0},nightMix={value:0};
const canv=document.querySelector('canvas'),ren=new T.WebGLRenderer({canvas:canv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false}),scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.085,5000);
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true;
scene.background=color('#abdaeb');scene.fog=new T.FogExp2(0xd7eee9,.0008);
const hemi=new T.HemisphereLight(0xfffbf3,0xbaced1,1.88),sun=new T.DirectionalLight(0xfff1d5,2.46);
sun.position.set(-218,303,187);sun.castShadow=true;sun.shadow.mapSize.set(Math.min(ren.capabilities.maxTextureSize,3072),Math.min(ren.capabilities.maxTextureSize,3072));Object.assign(sun.shadow.camera,{left:-227,right:227,bottom:-218,top:218,near:120,far:720});sun.shadow.normalBias=.061;sun.shadow.bias=-.00012;sun.shadow.camera.updateProjectionMatrix();
scene.add(hemi,sun,sun.target);
const sky=new T.Mesh(new T.SphereGeometry(3700,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 w;void main(){float v=max(normalize(w).y,0.);gl_FragColor=vec4(mix(vec3(.91,.97,.98),vec3(.29,.68,.86),pow(smoothstep(0.,.58,v),.64)),1.);}'}));scene.add(sky);
const wood=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),glass=new T.MeshPhongMaterial({vertexColors:true,shininess:50,specular:0xa7dad2,side:T.DoubleSide}),leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),pathGroup=new T.Group();scene.add(pathGroup);
const instWood=new T.MeshLambertMaterial({side:T.DoubleSide});glass.vertexColors=false;
const world=new T.Group();scene.add(world);
const boxG=new T.BoxGeometry(),roundG=new T.CylinderGeometry(1,1,1,10),bushG=new T.IcosahedronGeometry(1,1),stoneG=new T.IcosahedronGeometry(1,0);
let group=world,frame=new T.Matrix4(),store=new Map(),faces=[],inks=[],Y=new V(0,1,0);
function setFrame(x=0,z=0,d=0,y=0){frame.makeRotationY(d*rad);frame.setPosition(x,y,z)}
function put(g,c,p,size,q=null,m=wood){
 if(m===wood)m=instWood;let a=store.get(g);if(!a)store.set(g,a=new Map());let b=a.get(m);if(!b)a.set(m,b=[]);
 let matrix=new T.Matrix4().compose(new V(...p),q||new T.Quaternion(),new V(...size)).premultiply(frame);b.push([matrix,color(c)]);
}
function flush(){
 if(faces.length){
  let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(faces,3));geom.setAttribute('color',new T.Float32BufferAttribute(inks,3));geom.computeVertexNormals();let mesh=new T.Mesh(geom,wood);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);faces=[];inks=[]
 }
 for(let [g,a] of store){for(let [m,b] of a){
 let inst=new T.InstancedMesh(g,m,b.length);b.forEach(([mm,c],i)=>{inst.setMatrixAt(i,mm);inst.setColorAt(i,c)});inst.castShadow=inst.receiveShadow=true;group.add(inst)
 }}store.clear()
}
function box(x,y,z,w,h,d,c,a=0,m=wood){
 if(capturing&&h>1.1&&y+h/2>2.55&&y-h/2<4.2&&(w<2||d<2))solidAt(x,z,w,d,a,y-h/2,y+h/2);
 put(boxG,c,[x,y,z],[w,h,d],a?new T.Quaternion().setFromAxisAngle(Y,a*rad):null,m)}
function bar(p1,p2,w,c,rect=false,dep=w){
 if(capturing&&p1[1]<2.6&&p2[1]>4.3&&hypot(p1[0]-p2[0],p1[2]-p2[2])<.1)solidAt(p1[0],p1[2],max(.17,w),max(.17,w),0,p1[1],p2[1]);
 let from=new V(...p1),to=new V(...p2),delta=to.clone().sub(from),mid=from.lerp(to,.5),n=delta.length();if(n<.001)return;
 put(rect?boxG:roundG,c,mid.toArray(),[w,n,dep],new T.Quaternion().setFromUnitVectors(Y,delta.normalize()))
}
function tri(a,b,c,col){let tint=color(col);for(let p of [a,b,c]){let v=new V(...p).applyMatrix4(frame);faces.push(v.x,v.y,v.z);inks.push(tint.r,tint.g,tint.b)}}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
// Shared signed-distance field for all shore geometry, material transitions, and pilings.
// Segment projections are exact within a few metres of the beach. Inland/outside
// distances are extended with two chamfer passes, preserving the open lagoon.
const shoreN=1024,cell=.75,mid=shoreN/2,meters=shoreN*cell;
const shoreGrid=new Float32Array(shoreN*shoreN).fill(1000),pack=new Uint8Array(shoreGrid.length*4);
const beachTex=new T.DataTexture(pack,shoreN,shoreN);
{
 const edges=data.shore.map(([x,z])=>[mid+x/cell,mid+z/cell]),rows=Array.from({length:shoreN},()=>[]);
 for(let j=0;j<edges.length;j++){
 let [a,b]=edges[j],[c,d]=edges[(j+1)%edges.length],vx=c-a,vz=d-b,dd=vx*vx+vz*vz;if(dd<1e-10)continue;
 for(let y=Math.ceil(min(b,d));y<max(b,d);y++)rows[y].push(a+vx*(y-b)/vz);
 for(let y=Math.floor(min(b,d))-4;y<=max(b,d)+4;y++)for(let u=Math.floor(min(a,c))-4;u<=max(a,c)+4;u++){
 let s=clamp(((u-a)*vx+(y-b)*vz)/dd,0,1),i=y*shoreN+u;
 shoreGrid[i]=min(shoreGrid[i],sqrt((u-a-vx*s)**2+(y-b-vz*s)**2))
 }}
 const N=shoreN,B=shoreGrid;
 for(let j=1;j<N-1;j++)for(let i=N*j+1;i<N*j+N-1;i++){
 let m=min(B[i],B[i-1]+1,B[i-N]+1,B[i-N-1]+1.41421,B[i-N+1]+1.41421);
 if(j>=2&&i%N>=2&&i%N<N-2)m=min(m,B[i-2*N-1]+2.236,B[i-2*N+1]+2.236,B[i-N-2]+2.236,B[i-N+2]+2.236);
 B[i]=m
 }
 for(let j=N-2;j>0;j--)for(let i=N*j+N-2;i>N*j;i--){
 let m=min(B[i],B[i+1]+1,B[i+N]+1,B[i+N+1]+1.41421,B[i+N-1]+1.41421);
 if(j<N-2&&i%N>=2&&i%N<N-2)m=min(m,B[i+2*N-1]+2.236,B[i+2*N+1]+2.236,B[i+N-2]+2.236,B[i+N+2]+2.236);
 B[i]=m
 }
 for(let j=0;j<N;j++){
 let r=rows[j].sort((a,b)=>a-b);
 for(let k=0;k<r.length-1;k+=2)for(let i=Math.ceil(r[k]);i<r[k+1];i++)B[j*N+i]*=-1
 }
 for(let i=0;i<B.length;i++){
 B[i]*=cell;
 let scaled=Math.round(clamp(B[i]+95.5,0,511)*128);
 pack[i*4]=scaled>>8;pack[i*4+1]=scaled&255;pack[i*4+3]=255
 }
}
beachTex.minFilter=beachTex.magFilter=T.LinearFilter;beachTex.needsUpdate=true;
function coast(x,z){
 let fx=mid+x/cell,fz=mid+z/cell;
 if(fx<1||fz<1||fx>=shoreN-2||fz>=shoreN-2)return 1000;
 let u=fx|0,v=fz|0,i=v*shoreN+u,dx=fx-u,dz=fz-v,B=shoreGrid;
 return (B[i]*(1-dx)+B[i+1]*dx)*(1-dz)+(B[i+shoreN]*(1-dx)+B[i+shoreN+1]*dx)*dz
}
function groundY(x,z){let d=-coast(x,z);return d<0?max(-1.5,.17*d):d<8?d*.169:d<11?1.352+(d-8)*.09:1.622}


const N=512,noiseBytes=new Uint8Array(4*N*N);
function level(n){
 let a=Float32Array.from({length:n*n},()=>rng(0,1));
 return (x,z)=>{let u=x*n/N,v=z*n/N,i=u|0,j=v|0,du=u-i,dv=v-j,s=du*du*(3-2*du),t=dv*dv*(3-2*dv),m=j*n,k=((j+1)%n)*n,b=(i+1)%n;
 return (a[m+i]*(1-s)+a[m+b]*s)*(1-t)+(a[k+i]*(1-s)+a[k+b]*s)*t}
}
const fns=[4,8,16,32,64,128,256].map(level);
for(let i=0;i<N*N;i++){
 let x=i%N,z=i/N|0,[a,b,c,d,e,f,g]=fns.map(fn=>fn(x,z));
 noiseBytes[i*4]=clamp((a*.38+b*.29+c*.14+d*.09+e*.06+f*.03+g*.01)*255,0,255);
 noiseBytes[i*4+1]=clamp((c*.34+d*.3+e*.16+f*.15+g*.05)*255,0,255);
 noiseBytes[i*4+2]=clamp((.45*g+.25*f+.3*e)*255,0,255);noiseBytes[i*4+3]=255
}
const lut=new T.DataTexture(noiseBytes,N,N);lut.wrapS=lut.wrapT=T.RepeatWrapping;lut.minFilter=T.LinearMipMapLinearFilter;lut.magFilter=T.LinearFilter;lut.generateMipmaps=true;lut.needsUpdate=true;
// The same sky function supplies the sky dome, the water reflection and the glazing.
const liteDevice=matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency||8)<=4;
let fxPreference='auto';
try{fxPreference=localStorage.getItem('isles.graphics.v5')||'auto'}catch(_){}
const fx={quality:{value:liteDevice?.62:1},dir:{value:new V(-.57,.79,.3).normalize()},bounce:{value:0},matrix:{value:new T.Matrix4()},reflection:{value:null},waterline:{value:0},disturb:{value:new T.Vector4(0,0,0,0)},foot:{value:new V(0,0,0)}};
// Panoramas are already band-limited at capture resolution. No anisotropic sampling
// across +/-pi, so the longitude wrap does not produce a dark vertical seam.
for(let m of [islandTextures.skyDay,islandTextures.skyGlow]){
 m.anisotropy=1;m.generateMipmaps=false;m.minFilter=T.LinearFilter;
}
const skyCode=`
uniform sampler2D islandNoise;
uniform float sundown;
uniform float islandClock;
uniform vec3 lightRay;
uniform float fidelity;
const mat2 turnV=mat2(.799,.602,-.602,.799);
float islandFBM(vec2 p){
 vec3 v=texture2D(islandNoise,p).rgb;
 return .72*v.x+.26*v.y+.02*v.z;
}
// Turn the panoramas to the same azimuth as the direct light. Photo-based
// cloud detail remains in world space when the viewer walks or turns.
uniform sampler2D noonMap;
uniform sampler2D amberMap;
vec3 skyPaint(vec3 w,float detail) {
 float h=clamp(w.y,0.,.999999);
 float a=atan(w.z,w.x)/6.28318531;
 // At longitude +/- pi the unwrapped coordinate jumps by an entire turn.

 
 float y=asin(h)/3.14159265;
 float timeDrift=.0027*sin(.041*islandClock);
 vec2 uvNoon=vec2(a+.17615+timeDrift,.517+y*.93);
 vec2 uvEven=vec2(a+.1529+timeDrift*.45,.505+y*.94);
 float ca=max(.0,dot(normalize(w),lightRay));
 float along=clamp(.5+.5*dot(normalize(w.xz+vec2(.00001)),normalize(lightRay.xz)),0.,1.);
 float sunDown=smoothstep(.01,1.,sundown);
 vec3 col=vec3(0.);
 if(sunDown<.999){
   vec3 d=texture2D(noonMap,uvNoon).rgb;
   float horizon=exp(-13.*h);
   float air=pow(1.-h,2.);
   vec3 radiance=mix(vec3(.24,.47,.80),vec3(.80,.90,.98),air);
   vec3 blue=pow(max(.001*vec3(1.),d),vec3(.49));
   blue.r=max(.03,blue.r*1.50-.384);
   blue.g=max(.1,blue.g*1.24-.130);
   blue.b=min(1.,blue.b*1.11+.056);
   col+=mix(mix(blue,radiance,.095+.15*horizon),vec3(.91,.93,.925),.24*horizon)*(1.-sunDown);
 }
 if(sunDown>.001){
   vec3 p=pow(max(vec3(.001),texture2D(amberMap,uvEven).rgb),vec3(.49));
   vec3 cloud=mix(p*vec3(.78,.74,1.02),p*vec3(1.33,.894,.63),exp(-2.21*h));
   vec3 twilight=mix(vec3(.245,.29,.456),vec3(.93,.526,.325),.87*exp(-4.4*h));
   cloud+=vec3(.115,.021,.024)*along*(.4+h);
   col+=sunDown*mix(cloud,twilight,.29);
 }
 float halo=.058*pow(ca,13.)+.097*pow(ca,145.)+.165*pow(ca,540.);
 float sunCore=smoothstep(.999925,.999973,ca);
 col+=mix(vec3(.96,.97,1.),vec3(1.,.67,.285),sundown)*halo+vec3(1.,.92,.68)*sunCore;
 return min(col,vec3(1.));
}
`;
function commonSky(sh){
 Object.assign(sh.uniforms,{noonMap:{value:islandTextures.skyDay},amberMap:{value:islandTextures.skyGlow},islandNoise:{value:lut},islandClock:waveTime,sundown:nightMix,lightRay:fx.dir,fidelity:fx.quality});
}
commonSky(sky.material);
sky.material.fragmentShader='varying vec3 w;\n'+skyCode+`
void main(){vec3 dir=normalize(w-cameraPosition);gl_FragColor=vec4(skyPaint(dir,1.),1.0);}`;
sky.frustumCulled=false;sky.renderOrder=50;
sky.material.depthWrite=false;
sky.material.vertexShader=sky.material.vertexShader.replace('vec4(w,1.);','vec4(w,1.);gl_Position.z=gl_Position.w;');
const waterCode=`
uniform sampler2D mirrorLookup;
uniform mat4 mirrorProjection;
uniform float mirrorWeight;
uniform float waterline;
uniform vec4 wake;
uniform sampler2D seaTiles;
float horizonWave(vec2 p,float t){
 return texture2D(islandNoise,p+vec2(.027,.013)*t).r+
        texture2D(islandNoise,turnV*p*1.42+vec2(.53,-.038*t)).g*.12;
}
vec2 swell(vec2 uv,float t,float farF){
 uv+=.45*(texture2D(islandNoise,uv*.098+.022*t).gb-.5);vec2 v=texture2D(seaTiles,uv*.103+vec2(.0058,.0138)*t).rg-.5;
 vec2 r=texture2D(seaTiles,turnV*uv*.22+vec2(-.026,.006)*t).rg-.5;
 vec2 j=texture2D(seaTiles,mat2(.53,.848,-.848,.53)*uv*.39+vec2(.022,-.017)*t+v*.018).rg-.5;
 return v*.61+r*(.55-.40*farF)+j*(.40-.34*farF);
}
float causticNetwork(vec2 p,vec2 w, float t) {
 vec2 q=p*.104+vec2(-.002,.002)*t+w*.058;
 vec2 a=texture2D(seaTiles,q).ba;
 vec2 b=texture2D(seaTiles,turnV*q*1.56+vec2(t*.004,t*.0093)).ba;
 return a.x*(.17+.95*b.y)+b.x*(.26+.46*a.y);
}
vec3 reflectionAt(vec3 pos,vec3 ray,vec2 n,vec3 skyTone,float height){
 if(mirrorWeight<.005||abs(waterline-height)>.8) return skyTone;
 vec4 p=mirrorProjection*vec4(pos,1.);
 vec2 uv=p.xy/max(p.w,1e-6)*.5+.5;
 float ed=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
 vec2 ab=clamp(uv+vec2(.122,.255)*n.yx*(1.-ray.y*.60)*mix(1.,.42,smoothstep(14.,72.,length(cameraPosition-pos))),.001,.999);
 vec3 sampleCol=texture2D(mirrorLookup,ab).rgb;
 return mix(skyTone,sampleCol,smoothstep(.0,.048,ed)*mirrorWeight);
}
`;
// A periodic height gradient and a refracted-light atlas. All channels are tileable.
const seaTiles=(()=>{
 const n=384,b=new Uint8Array(n*n*4),cells=11,A=TAU/n;
 function offset(ix,iz){const id=(ix+cells)%cells+cells*((iz+cells)%cells);return [.5+.37*sin(id*15.314),.5+.34*cos(id*33.589)]}
 const seeds=Array.from({length:cells*cells},(_,i)=>offset(i%cells,Math.floor(i/cells)));
 const texel=(v)=>clamp(Math.floor(255*v),0,255);
 const height=new Float32Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let x=i*A,y=j*A,L=(i+j*n)*4,dx=x+.071*sin(3*y+x)+.09*sin(4*x-y),dy=y+.13*sin(x-2*y)+.05*cos(4*y+x);
  height[L>>2]=sin(3*dx+dy)*.8+cos(5*dy-3*dx)*.6+sin(9*dx+5*dy)*.37+sin(11*dy+dx*7)*.25+cos(17*x+3*y+sin(y*7))*.19+cos(24*dy-12*dx)*.12;
  let X=dx*cells/TAU+.13*sin(8*y+2*x),Y=dy*cells/TAU+.12*sin(8*x-y*3);
  let X0=Math.floor(X),Y0=Math.floor(Y),r0=10,r1=10;
  for(let z=Y0-1;z<=Y0+1;z++)for(let u=X0-1;u<=X0+1;u++){
   let f=seeds[(u+cells)%cells+((z+cells)%cells)*cells];
   const d=(X-u-f[0])**2+(Y-z-f[1])**2;
   if(d<r0){r1=r0;r0=d}else if(d<r1)r1=d
  }
  const diff=sqrt(r1)-sqrt(r0);
  b[L+2]=texel(.58*Math.exp(-diff*23)+.42*Math.exp(-diff*6));
  b[L+3]=texel(.52+.23*sin(3*dx+y)+.17*sin(dy*8-x*3)+.06*height[L>>2])
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let f=i+j*n;b[f*4]=texel(.5+1.19*(height[(i+1)%n+j*n]-height[f]));
  b[f*4+1]=texel(.5+1.19*(height[i+((j+1)%n)*n]-height[f]))
 }
 let t=new T.DataTexture(b,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
})();
function finish(mat,body,k){
 const poolMode=k==='pool',wet=k==='lagoon'||poolMode;
 mat.customProgramCacheKey=()=>k;
 mat.onBeforeCompile=sh=>{
  commonSky(sh);
  for(let [key,material] of Object.entries({sandD:'sand',sandN:'sandN',lawnD:'grass',lawnN:'grassN',shoalD:'sandfall',shoalN:'sandfallN'}))sh.uniforms[key]={value:islandTextures[material]};
  Object.assign(sh.uniforms,{moment:waveTime,turbulence:{value:lut},coastmap:{value:beachTex},seaTiles:{value:seaTiles},mirrorLookup:fx.reflection,mirrorProjection:fx.matrix,mirrorWeight:fx.bounce,waterline:fx.waterline,wake:fx.disturb});
  sh.vertexShader='varying vec3 wPos;\n'+sh.vertexShader.replace('#include <worldpos_vertex>',`
   #include <worldpos_vertex>
   vec4 pIsland=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   pIsland=instanceMatrix*pIsland;
   #endif
   wPos=(modelMatrix*pIsland).xyz;
  `);
  if(k==='lagoon'){
   sh.vertexShader='uniform float moment;uniform sampler2D coastmap;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 anchor=(modelMatrix*vec4(position,1.)).xyz;
    vec2 shoreSample=texture2D(coastmap,anchor.xz/768.+vec2(.5+.5/1024.)).rg;
    float walkOut=shoreSample.x*510.+shoreSample.y*1.9921875-95.5;
    vec2 w=anchor.xz;
    float sw=.028*sin(2.21*w.y+w.x+1.6*moment)+.012*sin(3.41*w.x-.9*w.y-3.1*moment);
    sw+=.034*sin(1.27*w.x+1.32*w.y+1.4*moment);
    float nearSurf=sin(walkOut*1.46+moment*1.29+sin(w.y*.56+w.x*.24)*.32);
    sw=mix(.055*nearSurf,sw,smoothstep(1.,6.,walkOut));
    transformed.z+=sw*(1.-smoothstep(25.,68.,distance(cameraPosition,anchor)));
    `)
  }
  sh.fragmentShader='uniform sampler2D sandD,sandN,lawnD,lawnN,shoalD,shoalN;\n'+skyCode+(wet?waterCode:'')+'varying vec3 wPos;uniform float moment;uniform sampler2D turbulence;uniform sampler2D coastmap;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+body);
  if(k==='grass')sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(normal+mat3(viewMatrix)*vec3(terrainNormal.x,0.,terrainNormal.z)*.98);
   `);
  if(wet)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   float directWater=clamp(reflectedLight.directDiffuse.r/(diffuseColor.r+.001)*1.5,0.,1.);
   float daylit=mix(.32,1.,directWater);
   vec3 refraction=diffuseColor.rgb*(.34+.66*daylit)*mix(vec3(1.),vec3(.286,.28,.36),sundown);
   vec3 refl=reflectionAt(wPos,eyeRay,wn,skyHue,${poolMode?'2.174':'0.'});
   outgoingLight=mix(refraction,pow(max(refl,vec3(.001)),vec3(2.2)),glance);
   outgoingLight+=sunlight*mix(vec3(1.,.972,.85),vec3(1.,.59,.28),sundown)*daylit;
   outgoingLight+=vec3(.6,.87,.90)*surfGlow*daylit*mix(1.,.45,sundown);
   #include <opaque_fragment>
  `)
 };
 return mat
}
const facetWater=`
 vec3 eyeRay=normalize(cameraPosition-wPos);
 float distW=distance(cameraPosition,wPos);
 float farF=smoothstep(10.,110.,distW);
 vec2 uSea=wPos.xz;
 float tSea=moment;
 vec2 wn=swell(uSea,tSea,farF);
 float radius=length(uSea-wake.xy);
 float ripPhase=sin(radius*12.-moment*4.);
 float impulse=wake.z*(1.-smoothstep(.15,3.8,radius));
 wn+=normalize(uSea-wake.xy+vec2(.0001))*impulse*ripPhase*.10;
 float powerW=mix(.286,.142,farF);
 vec3 nrm=normalize(vec3(wn.x*powerW,1.,wn.y*powerW));
 vec3 reflRay=reflect(-eyeRay,nrm);
 float flatness=clamp(dot(eyeRay,nrm),.0,1.);
 float glance=.037+.817*pow(1.-flatness,4.68);
 vec3 skyHue=skyPaint(normalize(vec3(reflRay.x,max(reflRay.y,.014),reflRay.z)),.0);
 float sunDisc=max(dot(reflRay,lightRay),.0);
 float sunlight=.38*pow(sunDisc,96.)+2.7*pow(sunDisc,1136.);
 float surfGlow=impulse*max(.0,ripPhase-.38)*.15;
`;
const seaMat=finish(new T.MeshLambertMaterial({color:0xffffff}),facetWater+`
 vec2 sd=texture2D(coastmap,uSea/768.+vec2(.5+.5/1024.)).rg;
 float d=sd.x*510.+sd.y*1.9921875-95.5;
 vec3 n=texture2D(turbulence,uSea/161.).rgb;
 vec3 g=texture2D(turbulence,uSea/12.+wn*.014).rgb;
 float rough=(n.r-.5)*1.3+(n.g-.5)*.35;
 float depth=max(.0,d*(1.0+rough*.88)+.3*(g.g-.5));
 depth+=max(0.,max(abs(uSea.x),abs(uSea.y))-293.);
 vec3 c=mix(vec3(.805,.917,.849),vec3(.281,.854,.811),smoothstep(-.5,12.,depth));
 // The sand bed appears shifted at grazing angles by the refracted viewing ray.
 vec3 under=refract(-eyeRay,nrm,.7502);
 vec2 sandUV=uSea+under.xz*min(3.6,depth*.082)/max(.24,-under.y)+wn*.115;
 vec3 trough=texture2D(shoalN,turnV*sandUV*.187).rgb;
 vec3 bedLight=texture2D(shoalD,turnV*sandUV*.187).rgb;
 vec3 quartz=texture2D(sandD,sandUV*.206).rgb;
 float lith=smoothstep(.0,1.25,depth)*(1.-smoothstep(9.,31.,depth));
 c*=1.+clamp((dot(quartz,vec3(.26,.47,.27))-.145)*.42+(bedLight.r-.33)*.83+(trough.g-.50)*.59,-.26,.18)*lith;
 c+=lith*.053*vec3(.83,.68,.36);
 c=mix(c,vec3(.046,.718,.745),smoothstep(6.,42.,depth));
 c=mix(c,vec3(.016,.471,.588),smoothstep(28.,121.,depth));
 c=mix(c,vec3(.044,.235,.40),smoothstep(60.,212.,depth));
 float coral=(1.-smoothstep(.29,.42,n.r+.132*(g.g-.5)+.06*wn.y))*smoothstep(17.,66.,depth);
 c=mix(c,vec3(.024,.41,.446),.73*coral);
 float caustic=causticNetwork(sandUV,wn,moment);
 // Small shoals crossing the inner lagoon. Offset the apparent depth under water.
 vec2 bent=uSea-(eyeRay.xz/max(.43,eyeRay.y))*1.1+wn*.23;
 if(abs(bent.x)<41.&&bent.y<65.&&bent.y>-10.&&distW<36.){
  float shoals=0.;
  for(int j=0;j<3;j++){
   float id=float(j);
   float a=moment*(.108+.026*id)+2.094*id+.5;
   vec2 centre=vec2(-3.,22.)+vec2(27.,23.)*vec2(sin(a),cos(a));
   vec2 local=bent-centre;
   if(dot(local,local)<15.){
    vec2 axis=vec2(cos(a),-sin(a));
    local=vec2(dot(axis,local),dot(axis.yx*vec2(-1.,1.),local));
    for(int k=0;k<6;k++){
     float b=float(k);
     vec2 q=local-vec2(.59*b-1.42,sin(b*3.51)*1.25+.25*sin(b+moment*1.47));
     q.y+=.039*sin(q.x*9.+moment*9.+b);
     float body=1.-smoothstep(.75,1.30,length(q*vec2(4.5,15.)));
     float tail=1.-smoothstep(.77,1.2,length((q+vec2(.256,0.))*vec2(14.,11.)));
     shoals=max(shoals,max(body,tail));
    }
   }
  }
  c*=1.-shoals*.49*smoothstep(2.,6.,d)*(1.-smoothstep(12.,33.,distW));
 }
 float shallowView=(1.-smoothstep(12.,70.,depth))*(1.-smoothstep(17.,75.,distW));
 c+=(caustic-.23)*.238*shallowView*vec3(.82,1.,1.);
 c+=vec3(.66,.87,1.)*(.185*rough+.098*(g.b-.50)+.09*wn.x+.06*wn.y);
 float breaker=d+.35*sin(moment*1.29+sin(uSea.y*.56+uSea.x*.24)*.32)+.24*sin(uSea.x*1.6+moment+wn.y);
 float foam=(1.-smoothstep(.0,.51,abs(breaker-.25)))+(.54-.36*g.g)*(1.-smoothstep(.0,.34,abs(breaker-1.54)));
 float fizz=texture2D(sandN,uSea*.69+wn*.13).x;
 foam*=clamp(.53+2.85*(fizz-.438)+.31*ripPhase,.15,1.4);
 surfGlow+=max(0.,foam*(.24+1.24*smoothstep(.32,.77,g.b+.30*wn.y)))+.42*smoothstep(.49,.64,wn.y)*shallowView;
 float glitter=pow(max(.0,wn.y*1.92+wn.x*.54),5.)*.39;
 sunlight+=min(glitter,.55)*(1.-farF)*(.05+.95*abs(dot(normalize(-eyeRay.xz+vec2(.001)),normalize(lightRay.xz))));
 glance*=mix(.21,1.,smoothstep(.0,5.,depth));
 glance=mix(glance,min(.76,glance+.10),sundown);
 diffuseColor.rgb=pow(clamp(c,.005,1.),vec3(2.2));
`,'lagoon');
// Close mesh follows the eye on a half-metre grid, with a single continuous skirt.
function tideGrid(){
 const coords=[-3550,-540,-180,-90,-69,-62,-56,-51,-47,-44,-42];
 const l=coords.length;
 for(let i=-80;i<=80;i++)coords.push(i*.50);
 for(let i=l-1;i>=0;i--)coords.push(-coords[i]);
 const xyz=[],indices=[],s=coords.length;
 for(let row=0;row<s;row++)for(let i=0;i<s;i++){
  const j=row*s+i;xyz.push(coords[i],coords[row],0);
  if(i&&row)indices.push(j-s-1,j-s,j,j-s-1,j,j-1)
 }
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));shape.setIndex(indices);shape.computeVertexNormals();return shape
}
let sea=new T.Mesh(tideGrid(),seaMat);sea.rotation.x=-PI/2;sea.receiveShadow=true;scene.add(sea);
const landMat=finish(new T.MeshLambertMaterial({vertexColors:true}),`
 vec2 uv=wPos.xz;
 float distCam=distance(cameraPosition,wPos);
 vec3 moss=texture2D(turbulence,uv/42.).rgb;
 vec3 granule=texture2D(turbulence,uv/3.6).rgb;
 float grass=smoothstep(.37,.56,vColor.g+(.54-moss.r)*.50+.37*(granule.g-.5)+.15*(granule.b-.50));
 vec2 duneCoord=(uv+.11*(moss.rg-.5))/2.55;
 vec2 duneDetail=turnV*uv*.284;
 vec3 grains=texture2D(sandD,duneCoord).rgb;
 vec3 micro=texture2D(sandD,duneDetail).rgb;
 float meanSand=dot(grains,vec3(.32,.5,.18));
 float glint=dot(micro,vec3(.36,.56,.08));
 vec3 lawn=texture2D(lawnD,uv*.091).rgb;
 vec3 lawn2=texture2D(lawnD,duneDetail*.95).rgb;
 float irregularity=(.88+1.42*(meanSand-.16)+.66*(glint-.18));
 float swash=.55*sin(.47*uv.y-.28*uv.x+moment*1.25)+.85*(granule.r-.5);
 float wet=smoothstep(.022,.47,wPos.y+.074*swash+.08*(meanSand-.2));
 float grainFall=1.-smoothstep(18.,55.,distCam);
 vec3 sand=mix(vec3(.487,.397,.277),vec3(.814,.718,.602),wet)*clamp(irregularity,.36,1.27);
 sand*=.98+.09*(moss.r-.47)+.125*(granule.y-.5);
 float lawnDetail=clamp(1.+2.7*(lawn.g-.165)+1.4*(lawn2.r-.15),.48,1.35);
 vec3 grassBase=mix(vec3(.044,.099,.024),vec3(.241,.325,.092),smoothstep(.31,.77,moss.r+.34*(granule.y-.5)));
 vec3 turf=grassBase*lawnDetail;
 vec3 bumps=mix(texture2D(sandN,duneCoord).rgb,texture2D(lawnN,duneDetail).rgb,grass)*2.-1.;
 vec3 terrainNormal=normalize(vec3(bumps.x*grainFall*.84,1.,-bumps.y*grainFall*.84));
 vec3 viewN=normalize(cameraPosition-wPos);
 float roughGlint=pow(max(.0,dot(normalize(lightRay+viewN),terrainNormal)),39.)*(1.-wet);
 diffuseColor.rgb=mix(sand,turf,grass)*(.90+grainFall*.074*granule.b);
 totalEmissiveRadiance+=.087*roughGlint*mix(vec3(1.,.95,.91),vec3(1.,.51,.28),sundown);

`,'grass');

{
 let geo=new T.BufferGeometry(),xyz=[],c=[],ix=[],x0=-188,z0=-134,nx=317,nz=225;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
 let x=x0+1.2*i,z=z0+1.2*j,d=-coast(x,z),y=groundY(x,z);
 xyz.push(x,y,z);c.push(1,clamp((d-7.8)/13.4,0,1),1);
 if(i&&j&&d> -3){let a=j*(nx+1)+i,b=a-nx-1;ix.push(a,b,b-1,b-1,a-1,a)}
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(ix);geo.computeVertexNormals();let island=new T.Mesh(geo,landMat);island.receiveShadow=true;scene.add(island)
}

const matPool=finish(new T.MeshLambertMaterial({side:T.DoubleSide}),facetWater+`
 vec2 poolUV=wPos.xz+.10*wn;
 vec2 cellUV=fract(poolUV*6.);
 vec2 fineness=fwidth(poolUV*6.);
 float line=clamp(max(fineness.x,fineness.y)*2.4,0.,1.);
 float tile=1.-smoothstep(.0,.018+line*.12,min(abs(cellUV.x-.5),abs(cellUV.y-.5)));
 float lightFringe=causticNetwork(poolUV*1.42,wn,tSea);
 vec3 tileBlue=mix(vec3(.067,.509,.605),vec3(.19,.816,.82),clamp(.43+.98*wn.x+.70*wn.y,0.,1.));
 tileBlue+=vec3(.36,.32,.28)*lightFringe-.048+tile*(1.-line)*.095;
 glance=mix(.076,.85,glance);
 diffuseColor.rgb=pow(max(tileBlue,vec3(.01)),vec3(2.16));
`,'pool');
function withFinish(m,key){
 m.customProgramCacheKey=()=>key;
 m.onBeforeCompile=shader=>{
  commonSky(shader);
  shader.uniforms.pattern={value:lut};
  for(let [id,map] of Object.entries({woodGrain:'wood',woodRidges:'woodN',plankMap:'deck',plankRelief:'deckN'}))shader.uniforms[id]={value:islandTextures[map]};
  
  shader.vertexShader='varying vec3 modelPoint; varying vec3 surfaceAxis;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`
   #include <worldpos_vertex>
   vec4 homeVertex=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   homeVertex=instanceMatrix*homeVertex;
   #endif
   modelPoint=(modelMatrix*homeVertex).xyz;
   surfaceAxis=inverseTransformDirection(transformedNormal,viewMatrix);
  `);
  shader.fragmentShader=skyCode+'uniform sampler2D woodGrain,woodRidges,plankMap,plankRelief;varying vec3 modelPoint; varying vec3 surfaceAxis;uniform sampler2D pattern;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 normalAxis=normalize(surfaceAxis);
   vec3 axis=abs(normalAxis);
   float luminance=dot(diffuseColor.rgb,vec3(.299,.587,.114));
   vec2 coords=axis.y>.72?modelPoint.xz:vec2(axis.z>axis.x?modelPoint.x:modelPoint.z,modelPoint.y);
   float weight=smoothstep(.13,.28,diffuseColor.r-diffuseColor.b+.085);
   float timberness=smoothstep(.06,.24,diffuseColor.r-diffuseColor.b)*(1.-smoothstep(.55,.92,luminance));
   float nearBlend=1.-smoothstep(26.,87.,distance(modelPoint,cameraPosition));
   vec2 tim=coords*vec2(.449,.342);
   float planks=step(.77,axis.y)*step(.15,luminance)*smoothstep(.024,.26,diffuseColor.r-diffuseColor.b)*smoothstep(-.48,1.9,modelPoint.y);
   vec2 course=vec2(coords.y*.38,coords.x*.19);
   vec3 scanned=texture2D(woodGrain,tim).rgb;
   vec3 drift=texture2D(plankMap,course).rgb;
   float woody=clamp(.55+dot(scanned,vec3(2.32,4.03,1.21)),.42,1.53);
   float deckValue=clamp(.37+dot(drift,vec3(1.21,1.76,1.20)),.26,1.55);
   vec3 normalPlanks=mix(texture2D(woodRidges,tim).rgb,texture2D(plankRelief,course).rgb,planks);
   vec3 surfacePaint=texture2D(pattern,coords*.762).rgb;
   float panelNoise=clamp(1.+.33*(surfacePaint.y-.49)+.117*(surfacePaint.b-.5),.75,1.27);
   float baseGrain=mix(panelNoise,woody,timberness);
   float woodMod=mix(baseGrain,deckValue,planks*.88);
   diffuseColor.rgb*=mix(.95,woodMod,nearBlend)*mix(vec3(1.),vec3(.95,.886,.806),timberness);
   diffuseColor.rgb*=mix(.76,1.,smoothstep(.05,.96,abs(modelPoint.y)));
   vec3 woodNormal=normalize(normalPlanks*2.-1.);
   vec3 viewVec=normalize(cameraPosition-modelPoint);
   float glancing=pow(max(.0,1.-abs(dot(normalAxis,viewVec))),4.);
   vec3 windowRay=reflect(-viewVec,normalAxis);
   float skyf=smoothstep(-.055,.35,windowRay.y);
   float amberK=timberness;float hueK=diffuseColor.r-diffuseColor.b;

  `+(key==='reflections'?`
   // Glazed panels pick up the color of lagoon and sky at grazing angles.
   vec3 reflectedSky=skyPaint(vec3(windowRay.x,abs(windowRay.y),windowRay.z),.0);
   vec3 tint=mix(vec3(.10,.55,.56),vec3(.35,.74,.77),smoothstep(.08,1.,-windowRay.y));
   vec3 col=mix(tint,reflectedSky,skyf)*mix(vec3(1.),vec3(1.,.66,.5),sundown*.43);
   diffuseColor.rgb=mix(diffuseColor.rgb,pow(col,vec3(2.2)),.52+.34*glancing);
   totalEmissiveRadiance+=col*(.045+.10*glancing)+vec3(.156,.05,.012)*sundown;
  `:`
   totalEmissiveRadiance+=vec3(.059,.049,.032)*amberK*glancing*.43;
   float honey=step(.65,diffuseColor.r)*step(.35,diffuseColor.g)*step(.22,hueK);
   totalEmissiveRadiance+=sundown*vec3(.165,.070,.023)*honey*step(2.8,modelPoint.y);
  `));
  if(key!=='reflections')shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 relief=axis.y>.72?vec3(woodNormal.y,0.,woodNormal.x):(axis.z>axis.x?vec3(woodNormal.x,woodNormal.y,0.):vec3(0.,woodNormal.y,woodNormal.x));
   normal=normalize(normal+mat3(viewMatrix)*relief*min(1.,timberness+planks)*.52);
  `);
 } 
}
withFinish(wood,'trim');withFinish(instWood,'timber');withFinish(glass,'reflections');
// Keep a single display curve for the main and offscreen buffers. The custom
// ocean/underwater sky shaders, canvas labels and particles are in display space.
T.ShaderChunk.colorspace_fragment='gl_FragColor=sRGBTransferOETF(gl_FragColor);';

