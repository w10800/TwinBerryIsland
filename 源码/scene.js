const T=THREE,V=T.Vector3,$=id=>document.getElementById(id),{PI,sin,cos,min,max,abs,hypot,sqrt,pow}=Math,rad=PI/180,TAU=PI*2,clamp=(a,b,c)=>max(b,min(a,c));
let seed=4231;
function rng(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
const pick=l=>l[Math.floor(rng(0,l.length))],color=(s,f=1)=>new T.Color(s).multiplyScalar(f);
const partial8={},partial9={};
const recorded={walls:[],floors:[],pools:[],lamps:[],accents:[]};let capturing=true;
function pointLamp(x,y,z,range,power){
 const p=new V(x,y,z).applyMatrix4(frame);
 recorded.accents.push([p.x,p.y,p.z,range,power])
}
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
const detailCallbacks=[];
const waveTime={value:0},nightMix={value:0};
const canv=document.querySelector('canvas'),ren=new T.WebGLRenderer({canvas:canv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false}),scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.085,5000);
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true;
scene.background=color('#abdaeb');scene.fog=new T.FogExp2(0xd7eee9,.0008);
const hemi=new T.HemisphereLight(0xfffbf3,0xbaced1,1.88),sun=new T.DirectionalLight(0xfff1d5,2.46);
sun.position.set(-218,303,187);sun.castShadow=true;sun.shadow.mapSize.set(Math.min(ren.capabilities.maxTextureSize,matchMedia('(pointer:coarse)').matches?2048:4096),Math.min(ren.capabilities.maxTextureSize,matchMedia('(pointer:coarse)').matches?2048:4096));Object.assign(sun.shadow.camera,{left:-227,right:227,bottom:-218,top:218,near:120,far:720});sun.shadow.normalBias=.061;sun.shadow.bias=-.00012;sun.shadow.camera.updateProjectionMatrix();
scene.add(hemi,sun,sun.target);
const sky=new T.Mesh(new T.SphereGeometry(3700,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 w;void main(){float v=max(normalize(w).y,0.);gl_FragColor=vec4(mix(vec3(.91,.97,.98),vec3(.29,.68,.86),pow(smoothstep(0.,.58,v),.64)),1.);}'}));scene.add(sky);
const wood=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:30,specular:0x29221b}),glass=new T.MeshPhongMaterial({vertexColors:true,shininess:50,specular:0xa7dad2,side:T.DoubleSide}),leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),pathGroup=new T.Group();scene.add(pathGroup);
const instWood=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:32,specular:0x28221c});glass.vertexColors=false;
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
 let inst=new T.InstancedMesh(g,m,b.length);b.forEach(([mm,c],i)=>{inst.setMatrixAt(i,mm);inst.setColorAt(i,c)});inst.castShadow=!m.transparent&&m!==matPool;inst.receiveShadow=true;group.add(inst)
 }}store.clear()
}
function box(x,y,z,w,h,d,c,a=0,m=wood){
 if(capturing&&h>.59&&y+h/2>2.32&&y-h/2<21.5&&(w<2||d<2))solidAt(x,z,w,d,a,y-h/2,y+h/2);
 put(boxG,c,[x,y,z],[w,h,d],a?new T.Quaternion().setFromAxisAngle(Y,a*rad):null,m)}
function bar(p1,p2,w,c,rect=false,dep=w){
 if(capturing&&abs(p2[1]-p1[1])>.87&&hypot(p1[0]-p2[0],p1[2]-p2[2])<.1&&w>.04){
   const thick=rect?w:2*w;
   solidAt(p1[0],p1[2],max(.11,thick),max(.11,thick),0,min(p1[1],p2[1]),max(p1[1],p2[1]))
 }
 let from=new V(...p1),to=new V(...p2),delta=to.clone().sub(from),mid=from.lerp(to,.5),n=delta.length();if(n<.001)return;
 put(rect?boxG:roundG,c,mid.toArray(),[w,n,dep],new T.Quaternion().setFromUnitVectors(Y,delta.normalize()))
}
function tri(a,b,c,col){let tint=color(col);for(let p of [a,b,c]){let v=new V(...p).applyMatrix4(frame);faces.push(v.x,v.y,v.z);inks.push(tint.r,tint.g,tint.b)}}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
const Province=surveyIsland9(data);
const {coast,groundY,beachTex}=Province;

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
let fxPreference=startup10.quality;
startup10.changed=quality=>{fxPreference=quality};
const fx={quality:{value:liteDevice?.62:1},dir:{value:new V(-.57,.79,.3).normalize()},bounce:{value:0},matrix:{value:new T.Matrix4()},reflection:{value:null},waterline:{value:0},disturb:{value:new T.Vector4(0,0,0,0)},foot:{value:new V(0,0,0)}};
// Pool and ocean have different reflecting planes and may both be in view.
const offshore={bounce:{value:0},matrix:{value:new T.Matrix4()},reflection:{value:null},waterline:{value:0}};
const mirrorExcluded=[];
// Panoramas are already band-limited at capture resolution. No anisotropic sampling
// across +/-pi, so the longitude wrap does not produce a dark vertical seam.
for(let m of [islandTextures.skyDay,islandTextures.skyGlow]){
 m.anisotropy=1;m.generateMipmaps=false;m.minFilter=T.LinearFilter;
}
const duskMix={value:new V(1,0,0)},pinkLight={value:null},plumLight={value:null};
const solar9={value:new V(-.4,.83,.32)},lunar9={value:new V(0,.83,-.5)},midnight9={value:0},skyMotion9={value:new T.Vector4(1,0,0,0)};
const skyCode=`
uniform sampler2D islandNoise;
uniform float sundown,midnightBlend;
uniform vec3 solarRay,lunarRay;
uniform vec4 celestial;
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
uniform sampler2D blushMap,violetMap;
uniform vec3 sunsetWeight;
// The peach band is low over the water. Recover warm edges and shaded cloud
// faces separately so the sunlight breaks around actual cloud boundaries.
vec3 pinkAtmosphere(vec3 p,float h,float along){
 float Y=dot(p,vec3(.355,.465,.18));
 float pale=exp(-8.9*h);
 float edge=p.r-p.b;
 float neutral=smoothstep(.327,.76,Y+.387*edge);
 float high=smoothstep(.028,.675,h);
 vec3 clear=mix(vec3(1.,.573,.664),vec3(.416,.457,.736),high);
 clear=mix(clear,vec3(.261,.354,.577),smoothstep(.49,.98,h));
 clear=mix(clear,vec3(.967,.57,.437),pale*along*.87);
 vec3 dark=mix(vec3(.471,.288,.466),vec3(.309,.264,.503),high);
 vec3 lit=mix(vec3(.998,.466,.549),vec3(1.,.625,.783),smoothstep(.035,.576,h));
 vec3 cloud=mix(dark,lit,neutral);
 cloud+=.124*(Y-.54)*vec3(1.,.81,.71);
 float bright=smoothstep(.693,.982,Y);
 cloud=mix(cloud,vec3(1.,.682,.472),bright*exp(-1.35*h));
 float weight=clamp(.617+edge*2.22+(Y-.53)*.546,.23,.97);
 vec3 rose=mix(clear,cloud,weight);
 rose+=(Y-.526)*vec3(.292,.185,.19);
 rose*=.82+.18*along;
 rose=mix(rose,vec3(.995,.606,.426),pale*.517*(.45+.55*along));
 return min(rose,vec3(.991,.711,.803));
}
vec3 violetAtmosphere(vec3 p,float h,float along){
 float Y=dot(p,vec3(.327,.522,.151));
 float clear=smoothstep(.024,.144,p.b-p.r);
 float upper=smoothstep(.019,.441,h);
 vec3 sky=mix(vec3(.682,.402,.694),vec3(.319,.298,.659),upper);
 sky=mix(sky,vec3(.146,.146,.391),smoothstep(.36,1.,h));
 sky+=.236*(Y-.456)*vec3(.855,.818,1.);
 vec3 dark=mix(vec3(.277,.152,.379),vec3(.175,.149,.368),upper);
 vec3 lit=mix(vec3(.974,.469,.616),vec3(.527,.432,.783),upper);
 vec3 cloud=mix(dark,lit,smoothstep(.366,.823,Y));
 cloud+=vec3(.18,.164,.289)*(Y-.557);
 float gold=smoothstep(.808,.991,Y)*exp(-.93*h);
 cloud=mix(cloud,vec3(1.,.722,.521),gold);
 vec3 plum=mix(cloud,sky,clear*.854);
 float horizon=exp(-13.*h);
 plum=mix(plum,vec3(.967,.508,.406),horizon*(.13+.44*along));
 return plum*(.66+.34*along);
}
// A stereographic projection avoids a seam at longitude 180 and pinching
// near the zenith. Stars rotate with the sky, not with the viewing camera.
vec3 skyHash9(vec2 cell){
 vec3 p=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.xxy+p.yzz)*p.zyx);
}
float stars9(vec2 point,float size,float density){
 vec3 rnd=skyHash9(floor(point));
 vec2 d=fract(point)-(.16+.68*rnd.xy);
 float luminosity=smoothstep(density,1.,rnd.z);
 float flicker=.905+.095*sin(celestial.w*1.87+82.*rnd.y);
 float r=dot(d,d)*size/(.32+luminosity*.79);
 return (exp(-r)+.126*exp(-r*.154))*luminosity*luminosity*flicker;
}
vec3 constellations9(vec3 w,float h,float detail){
 vec2 s=mat2(celestial.x,celestial.y,-celestial.y,celestial.x)*w.xz/(1.+h);
 float horizon=exp(-h*4.16);
 vec3 zenith=mix(vec3(.033,.056,.132),vec3(.192,.263,.375),horizon);
 float dm=length(w-lunarRay),halo=exp(-10.*dm);
 vec2 uv=w.xz/(.146+h);
 vec2 motion=vec2(celestial.z,.36*celestial.z);
 vec3 vapour=texture2D(islandNoise,uv*.065+motion).rgb;
 vec3 streak=texture2D(islandNoise,uv*.267+motion*1.8).rgb;
 float vapourWeight=smoothstep(.454,.722,.73*vapour.r+.2*streak.g+.07*streak.b);
 if(detail>.5){
   float stars=stars9(s*84.,92.,.938)+.52*stars9(s.yx*177.,43.,.907);
   float clouds=texture2D(islandNoise,s*.914).r*.65+texture2D(islandNoise,s*4.8).g*.35;
   float arm=exp(-12.*abs(dot(s,vec2(.442,.897))-.184+.059*clouds));
   vec3 celestialGlow=arm*clouds*vec3(.095,.085,.128);
   zenith+=(celestialGlow+stars*mix(vec3(.868,.924,1.),vec3(.995,.858,.625),streak.b))*
     smoothstep(.015,.247,h)*(1.-.91*vapourWeight);
 }
 zenith+=vec3(.178,.24,.34)*halo+vec3(.148,.146,.201)*exp(-dm*45.);
 if(dm<.023){
   vec3 east=normalize(cross(lunarRay,vec3(0.,1.,0.)));
   vec2 disc=vec2(dot(w,east),dot(w,cross(east,lunarRay)))/.017;
   float shadow=sqrt(max(0.,1.-dot(disc,disc)));
   float craters=.56*texture2D(islandNoise,disc*.31).r+.44*texture2D(islandNoise,disc*.93).b;
   float face=smoothstep(-.066,.104,.68*shadow-.53*disc.x+.173*disc.y);
   vec3 lit=vec3(.984,.946,.833)*(.76+.33*craters+.05*shadow);
   zenith=mix(zenith,mix(vec3(.187,.25,.343),lit,face),1.-smoothstep(.0158,.0177,dm));
 }
 return mix(zenith,vec3(.17,.22,.325)+vec3(.293,.286,.27)*halo,vapourWeight*(.41-.26*horizon));
}
// The water skirt and the visible terrain must converge on the same
// ray colour at a streaming boundary, including at sunset. No panorama
// samplers are needed for the lower hemisphere of the sky.
vec3 oceanHorizon10(vec3 w,float along,float sunDown) {
   float towards=along*along;
   vec3 coast=mix(vec3(.76,.855,.937),vec3(.92,.931,.925),towards);
   vec3 blush=mix(vec3(.743,.493,.645),vec3(1.,.68,.605),towards);
   vec3 plum=mix(vec3(.444,.336,.585),vec3(.815,.495,.574),towards);
   vec3 gold=mix(vec3(.701,.546,.558),vec3(.996,.705,.462),towards);
   coast=mix(coast,blush*sunsetWeight.x+plum*sunsetWeight.y+gold*sunsetWeight.z,sunDown);
   coast=mix(coast,vec3(.169,.228,.348),midnightBlend);
   vec3 deep=mix(vec3(.357,.582,.713),vec3(.66,.361,.492)*sunsetWeight.x+vec3(.342,.209,.389)*sunsetWeight.y+vec3(.56,.354,.304)*sunsetWeight.z,sunDown);
   deep=mix(deep,vec3(.051,.091,.164),midnightBlend);
   float below=1.-exp(-10.*max(0.,-w.y-.007));
   vec3 seaAir=mix(coast,deep,below);
   float glint=pow(towards,29.)*exp(-9.*abs(w.y+solarRay.y));
   seaAir+=vec3(.153,.11,.061)*glint*(1.-midnightBlend);
   return min(seaAir,vec3(1.));
}
vec3 skyPaint(vec3 w,float detail) {
 float h=clamp(w.y,0.,.999999);
 float a=atan(w.z,w.x)/6.28318531;
 float y=asin(h)/3.14159265;
 float timeDrift=.0027*sin(.041*islandClock)+.017*sin(celestial.z*62.831853);
 vec2 uvNoon=vec2(a+.17615+timeDrift,.517+y*.93);
 vec2 uvEven=vec2(a+.1529+timeDrift*.45,.505+y*.94);
 float ca=max(.0,dot(normalize(w),solarRay));
 float along=clamp(.5+.5*dot(normalize(w.xz+vec2(.00001)),normalize(solarRay.xz)),0.,1.);
 float sunDown=smoothstep(.01,1.,sundown);
 vec3 col=vec3(0.);
 if(sunDown<.999){
   vec3 d=texture2D(noonMap,uvNoon).rgb;
   float horizon=exp(-13.*h);
   float air=pow(1.-h,2.);
   vec3 radiance=mix(vec3(.24,.47,.80),vec3(.80,.90,.98),air);
   vec3 blue=pow(max(.001*vec3(1.),d),vec3(.47));
   blue.r=max(.03,blue.r*1.51-.402);
   blue.g=max(.1,blue.g*1.30-.176);
   blue.b=min(1.,blue.b*1.10+.04);
   col+=mix(mix(blue,radiance,.088+.17*horizon),vec3(1.,.963,.90),.35*horizon)*(1.-sunDown);
 }
 if(sunDown>.001){
   vec3 dusk=vec3(.0);
   if(sunsetWeight.x>.001){
    vec2 uvPink=vec2(a+.1432+.63*timeDrift,.502+.71*y+.56*y*y);
    vec3 p=pow(max(vec3(.0001),texture2D(blushMap,uvPink).rgb),vec3(.455));
    vec3 roseField=pinkAtmosphere(p,h,along);
    vec2 wispyUV=vec2(a+.179-.38*timeDrift,.512+.893*y);
    vec3 lilac=pow(max(vec3(.0001),texture2D(violetMap,wispyUV).rgb),vec3(.455));
    vec3 skyRose=violetAtmosphere(lilac,h,along);
    vec3 crossLight=mix(roseField,skyRose*vec3(1.098,1.078,1.011),.476+.223*smoothstep(.028,.338,h));
    crossLight+=vec3(.019,.046,.042)*(1.-smoothstep(.22,.666,h));
    dusk+=min(vec3(1.),crossLight)*sunsetWeight.x;
   }
   if(sunsetWeight.y>.001){
    vec2 uvPlum=vec2(a+.1393-.54*timeDrift,.509+.972*y);
    vec3 p=pow(max(vec3(.0001),texture2D(violetMap,uvPlum).rgb),vec3(.455));
    dusk+=violetAtmosphere(p,h,along)*vec3(1.,1.018,1.)*sunsetWeight.y;
   }
   if(sunsetWeight.z>.001){
    vec3 p=pow(max(vec3(.001),texture2D(amberMap,uvEven).rgb),vec3(.49));
    vec3 cloud=mix(p*vec3(.78,.74,1.02),p*vec3(1.33,.894,.63),exp(-2.21*h));
    vec3 twilight=mix(vec3(.245,.29,.456),vec3(.93,.526,.325),.87*exp(-4.4*h));
    cloud+=vec3(.115,.021,.024)*along*(.4+h);
    dusk+=mix(cloud,twilight,.29)*sunsetWeight.z;
   }
   col+=sunDown*dusk;
 }
 float halo=.052*pow(ca,9.)+.069*pow(ca,82.)+.136*pow(ca,560.);
 float sunCore=smoothstep(.999919,.999967,ca);
 col+=(mix(vec3(.96,.97,1.),vec3(1.,.726,.346),sundown)*halo+vec3(1.,.921,.777)*sunCore)*smoothstep(-.08,.01,solarRay.y);
 if(midnightBlend>.0001)col=mix(col,constellations9(w,h,detail),midnightBlend);
 // Below the horizon the panorama has no more rows. Use the same optical
 // continuation as the ocean skirt so its last row never stretches into bands.
 if(w.y<.012){
   vec3 seaAir=oceanHorizon10(w,along,sunDown);
   col=mix(col,seaAir,1.-smoothstep(-.021,.012,w.y));
 }
 return min(col,vec3(1.));
}
`;
function commonSky(sh){
 Object.assign(sh.uniforms,{solarRay:solar9,lunarRay:lunar9,midnightBlend:midnight9,celestial:skyMotion9,blushMap:pinkLight,violetMap:plumLight,sunsetWeight:duskMix,noonMap:{value:islandTextures.skyDay},amberMap:{value:islandTextures.skyGlow},islandNoise:{value:lut},islandClock:waveTime,sundown:nightMix,lightRay:fx.dir,fidelity:fx.quality});
}
commonSky(sky.material);
sky.material.fragmentShader='varying vec3 w;\n'+skyCode+`
void main(){vec3 dir=normalize(w);gl_FragColor=vec4(skyPaint(dir,1.),1.0);}`;
sky.frustumCulled=false;sky.renderOrder=50;
sky.material.depthWrite=false;
// Keep the sky at infinite distance, also in the lagoon mirror.
sky.material.vertexShader='varying vec3 w;void main(){w=position;vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=clip.xyww;}';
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
 float openWater=1.-step(.65,height);
 float smoothed=smoothstep(14.,79.,length(cameraPosition-pos));
 vec2 delta=vec2(.078,.145)*n.yx*(1.-ray.y*.60)*mix(1.,.45,smoothed);
 delta+=openWater*smoothed*vec2(.104,.297)*n.yx*(1.-.764*ray.y);
 vec2 ab=clamp(uv+delta,.001,.999);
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
// Both grids share one atlas. Keep the seam at the same world coordinates
// as the movement query, including the half-texel offset on both layers.
const landUse10={value:lut},treeCentre10={value:new T.Vector2()};
// Identical world-space stone, forest floor and crevice coordinates on all
// mountain meshes. In particular the local summit and regional land have
// distinct vertex colours: one records occlusion, the other sand depth.
const hillside10=`
vec3 terrainFace10(vec3 p,vec3 n,float dist,
   sampler2D stone,sampler2D grainN,sampler2D leaves,sampler2D field,
   out vec3 normalDelta) {
   // Follow a gently folded stratum. The tangential coordinate changes
   // along a cliff as well as across it, including on a near-vertical face.
   vec2 fold=vec2(.794*p.x+.539*p.z-.17*p.y,p.y+.108*p.x-.181*p.z);
   vec3 coarse=texture2D(field,(p.xz+p.y*vec2(.219,-.571))*.00587).rgb;
   vec3 broken=texture2D(field,fold*vec2(.043,.067)+coarse.br*.581).rgb;
   vec2 slope=vec2(.65*p.x-.782*p.z+.285*p.y,p.y+.192*p.z+.059*p.x);
   vec3 flank=texture2D(field,slope*vec2(.0215,.013)+coarse.rg*.388).rgb;
   float age=.5*(flank.g+broken.r);
   float y=p.y+.103*p.x-.167*p.z+5.263*(coarse.g-.491)+.511*(broken.b-.497);
   vec3 pos=vec3(p.x,y,p.z)*vec3(.0631,.0863,.0622);
   vec2 shift=(flank.rb-.5)*.38+(broken.rg-.5)*.062;
   vec2 X=pos.zy+shift,Y=pos.xz-shift,Z=pos.xy+shift.yx;
   vec3 weight=pow(abs(n),vec3(3.7));
   weight/=max(.0001,dot(weight,vec3(1.)));
   vec3 blockTone=texture2D(stone,X).rgb*weight.x+texture2D(stone,Y).rgb*weight.y+texture2D(stone,Z).rgb*weight.z;
   vec2 coarseUV=vec2(.781*X.x+.619*Z.x,.713*pos.y+.155*pos.x-.24*pos.z);
   vec3 cut=texture2D(stone,coarseUV*.448+coarse.rg*.165).rgb;
   float tilt=clamp(abs(n.y),0.,1.);
   float grade=1.-smoothstep(.39,.933,tilt);
   float bed=y*.168+.364*flank.r+.413*coarse.b;
   float gap=abs(fract(bed)-.5);
   float exposed=smoothstep(.35,.66,broken.g*.49+flank.r*.51);
   float crack=1.-smoothstep(.005,.057,gap);
   float ledge=smoothstep(.021,.046,gap)*(1.-smoothstep(.046,.093,gap));
   float shade=1.-.443*exposed*crack+.135*ledge*exposed;
   vec3 solid=mix(vec3(.080,.090,.092),vec3(.229,.206,.158),smoothstep(.231,.733,coarse.b+.317*(age-.5)));
   solid*=clamp(.351+2.45*blockTone+1.27*cut,vec3(.316),vec3(1.77));
   solid*=shade*(.677+.702*age);
   float seam=smoothstep(.06,.27,gap)*.22+.78;
   float drenched=smoothstep(.35,.697,.69*coarse.r+.31*flank.b);
   solid*=mix(vec3(1.071,.984,.885),vec3(.629,.739,.829),drenched*.836);
   vec2 patchUV=(p.xz+vec2(.58,-.92)*p.y)*.238+coarse.gb*.349;
   vec3 meadow=texture2D(leaves,patchUV).rgb;
   float strands=texture2D(field,patchUV*.421+vec2(.34,.77)*age).g;
   float moss=clamp(.62*coarse.g+.366*flank.b+.328*(broken.g-.456)+.349*(strands-.493),.0,1.);
   float forest=smoothstep(.276,.683,tilt*.898+moss*.861-.315+.052*drenched-.116*exposed*crack);
   vec3 green=mix(vec3(.024,.072,.029),vec3(.147,.226,.071),smoothstep(.212,.772,.53*moss+.47*broken.b));
   green=mix(green,green*vec3(1.285,.948,.831),.69*smoothstep(214.,513.,p.y));
   green*=clamp(.406+dot(meadow,vec3(.916,2.12,.826))+.65*(strands-.5),.38,1.636);
   green*=mix(.776,1.118,coarse.r)*seam;
   // Root pockets and moss run along the contours. Interrupt the strata
   // where plants have established instead of painting the whole face.
   vec3 result=mix(solid,green,forest);
   float lichen=(1.-forest)*smoothstep(.59,.763,moss)*smoothstep(.12,.44,tilt);
   result=mix(result,vec3(.118,.163,.072)*(.79+.57*age),lichen*.83);
   normalDelta=vec3(.0);
   if(dist<362.){
      vec2 a=texture2D(grainN,X).rg*2.-1.;
      vec2 b=texture2D(grainN,Y).rg*2.-1.;
      vec2 c=texture2D(grainN,Z).rg*2.-1.;
      vec3 bump=weight.x*vec3(0.,a.y,a.x)+weight.y*vec3(b.x,0.,b.y)+weight.z*vec3(c.x,c.y,0.);
      bump+=(broken-.5)*(.099+.132*grade);
      normalDelta=(bump-n*dot(bump,n))*mix(.913,.33,forest)*(1.-smoothstep(86.,362.,dist));
   }
   return result;
}
`;
const coastalGrid10=`
vec4 atlasCoast10(vec2 xy){
  if(xy.x< -9616.||xy.x>9616.||xy.y< -9135.||xy.y>3211.)return vec4(1.,1.,0.,1.);
  float edge=max(abs(xy.x)-1734.,abs(xy.y+480.)-1254.);
  vec2 uv0=((xy+vec2(1824.))/1.5+vec2(.5))/vec2(2432.,3376.);
  vec2 uv1=((xy+vec2(9728.,9280.))*.125+vec2(.5,1792.5))/vec2(2432.,3376.);
  if(edge<.001)return texture2D(coastmap,uv0);
  vec4 outer=texture2D(coastmap,uv1);
  if(edge>47.999)return outer;
  return mix(texture2D(coastmap,uv0),outer,smoothstep(0.,48.,edge));
}
`;
function finish(mat,body,k){
 const poolMode=k==='pool',wet=k==='lagoon'||poolMode;
 mat.customProgramCacheKey=()=>k;
 mat.onBeforeCompile=sh=>{
  commonSky(sh);
  if(k==='grass'){
    sh.uniforms.landUse10=landUse10;
    sh.uniforms.treeCentre10=treeCentre10;
    sh.uniforms.rock100={value:islandTextures.rock};
    sh.uniforms.rockN100={value:islandTextures.rockN};
    sh.uniforms.scarpShade10={value:partial9.scarp10?.shadeMap||null}
  }
  for(let [key,material] of Object.entries({sandD:'sand',sandN:'sandN',lawnD:'grass',lawnN:'grassN',shoalD:'sandfall',shoalN:'sandfallN'}))sh.uniforms[key]={value:islandTextures[material]};
  const view=k==='lagoon'?offshore:fx;
  Object.assign(sh.uniforms,{moment:waveTime,turbulence:{value:lut},coastmap:{value:beachTex},seaTiles:{value:seaTiles},mirrorLookup:view.reflection,mirrorProjection:view.matrix,mirrorWeight:view.bounce,waterline:view.waterline,wake:fx.disturb});
  sh.vertexShader='varying vec3 wPos;\n'+sh.vertexShader.replace('#include <worldpos_vertex>',`
   #include <worldpos_vertex>
   vec4 pIsland=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   pIsland=instanceMatrix*pIsland;
   #endif
   wPos=(modelMatrix*pIsland).xyz;
  `);
  if(poolMode){
   const declarations='varying vec3 bathAxes;varying vec4 bathEdge;\n';
   sh.vertexShader=declarations+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec2 bounds=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));
    bathAxes=normalize(instanceMatrix[0].xyz);
    bathEdge=vec4(position.xz*bounds,.5*bounds);`);
   sh.fragmentShader=declarations+sh.fragmentShader;
  }
  if(k==='lagoon'){
   Object.assign(sh.uniforms,EstuaryFlow10.uniforms);
   sh.fragmentShader='#define TIDAL_PASSAGE10\n'+EstuaryFlow10.code+'\n'+sh.fragmentShader.replace('#include <fog_fragment>',`
   float overheadSea=smoothstep(530.,1476.,cameraPosition.y);
   float distanceSea=smoothstep(92.,1160.,distW)*(1.-overheadSea*.921);
   vec3 mistSea=mix(vec3(.431,.629,.731),vec3(.739,.423,.54)*sunsetWeight.x+vec3(.433,.263,.457)*sunsetWeight.y+vec3(.629,.399,.36)*sunsetWeight.z,sundown);
   mistSea=mix(mistSea,vec3(.064,.122,.205),midnightBlend);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,mistSea,distanceSea*.74);
   float farHaze=smoothstep(2140.,4170.,distW)*(1.-smoothstep(1120.,2580.,cameraPosition.y));
   if(farHaze>.0)gl_FragColor.rgb=mix(gl_FragColor.rgb,skyPaint(-eyeRay,0.),farHaze);
   `);
   sh.vertexShader='uniform float moment;uniform sampler2D coastmap;\n'+coastalGrid10+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 anchor=(modelMatrix*vec4(position,1.)).xyz;
    vec2 shoreSample=atlasCoast10(anchor.xz).rg;
    float walkOut=shoreSample.x*510.+shoreSample.y*1.9921875-95.5;
    vec2 w=anchor.xz;
    float sw=.028*sin(2.21*w.y+w.x+1.6*moment)+.012*sin(3.41*w.x-.9*w.y-3.1*moment);
    sw+=.034*sin(1.27*w.x+1.32*w.y+1.4*moment);
    float nearSurf=sin(walkOut*1.46+moment*1.29+sin(w.y*.56+w.x*.24)*.32);
    sw=mix(.055*nearSurf,sw,smoothstep(1.,6.,walkOut));
    transformed.z+=sw*(1.-smoothstep(25.,68.,distance(cameraPosition,anchor)));
    `)
  }
  sh.fragmentShader='uniform sampler2D sandD,sandN,lawnD,lawnN,shoalD,shoalN;\n'+skyCode+(wet?waterCode:'')+'varying vec3 wPos;uniform float moment;uniform sampler2D turbulence;uniform sampler2D coastmap;\n'+coastalGrid10+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+body);
  if(k==='grass')sh.fragmentShader=hillside10+'uniform vec2 treeCentre10; uniform sampler2D landUse10,rock100,rockN100,scarpShade10;\n'+sh.fragmentShader.replace('#include <fog_fragment>',`
    vec3 groundSignal10=gl_FragColor.rgb;
    #include <fog_fragment>
    float altitude100=smoothstep(1120.,2580.,cameraPosition.y);
    float distant100=smoothstep(2140.,4170.,distCam)*(1.-altitude100);
    vec3 air100=mix(vec3(.747,.847,.910),vec3(.915,.552,.489)*sunsetWeight.x+vec3(.486,.37,.566)*sunsetWeight.y+vec3(.988,.717,.477)*sunsetWeight.z,sundown);
    air100=mix(air100,vec3(.131,.168,.264),midnightBlend);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,air100,distant100);
    // Streamed tiles are selected by centre distance. Fade before
    // their closest possible edge, giving the largest tile (288 m)
    // its half diagonal, vertical relief and a travel margin.
    if(cameraPosition.y>64. && distCam>780. && altitude100<1.){
       vec3 viewRay10=(wPos-cameraPosition)/max(.001,distCam);
       float flight10=smoothstep(64.,195.,cameraPosition.y)*(1.-altitude100)
         *smoothstep(.008,.021,-viewRay10.y)*smoothstep(780.,1550.,distCam);
       float limit10=min(6200.,3730.+max(0.,cameraPosition.y-312.)*4.3);
       float approach10=smoothstep(.47*limit10,limit10,distCam);
       float mass10=distCam*mix(.000394,.000274,smoothstep(118.,673.,cameraPosition.y));
       float along10=clamp(.5+.5*dot(normalize(viewRay10.xz+vec2(.00001)),normalize(solarRay.xz)),0.,1.);
       vec3 background10=oceanHorizon10(viewRay10,along10,smoothstep(.01,1.,sundown));
       float transmittance10=exp(-mass10)*(1.-approach10);
       vec3 layer10=mix(background10,groundSignal10,transmittance10);
       gl_FragColor.rgb=mix(gl_FragColor.rgb,layer10,flight10);
    }
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(normal+mat3(viewMatrix)*(vec3(terrainNormal.x,0.,terrainNormal.z)*.98*(1.-coverage100)+rockRelief100));
   // At cruise height, subpixel ravines no longer cast a black
   // checkerboard. Retain the real landform and its broad lighting.
   float smoothHill100=smoothstep(1480.,6370.,cameraPosition.y);
   vec3 pole100=mat3(viewMatrix)*vec3(0.,1.,0.);
   normal=normalize(mix(normal,pole100,.463*smoothHill100));
   `);
  if(wet)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   float directWater=clamp(reflectedLight.directDiffuse.r/(diffuseColor.r+.001)*1.5,0.,1.);
   float daylit=mix(.151,1.,directWater);
   vec3 dim=vec3(.24,.182,.378)*sunsetWeight.x+vec3(.135,.104,.236)*sunsetWeight.y+vec3(.21,.206,.317)*sunsetWeight.z;
   vec3 refraction=diffuseColor.rgb*(.18+.82*daylit)*mix(vec3(1.),dim,sundown);
   refraction+=sundown*(vec3(.046,.012,.057)*sunsetWeight.x+vec3(.028,.008,.041)*sunsetWeight.y);
   refraction=mix(refraction,refraction*vec3(.067,.19,.323)+vec3(.001,.003,.008),midnightBlend);
   vec3 refl=reflectionAt(wPos,eyeRay,wn,skyHue,${poolMode?'2.174':'0.'});
   outgoingLight=mix(refraction,pow(max(refl,vec3(.001)),vec3(2.2)),glance);
   vec3 sunBand=mix(vec3(1.,.972,.85),vec3(1.,.59,.28)+vec3(.0,-.146,.17)*sunsetWeight.y+vec3(.0,-.073,.107)*sunsetWeight.x,sundown);
   outgoingLight+=sunlight*mix(sunBand,vec3(.17,.257,.368),midnightBlend)*daylit;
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
 // Each mask ends on dry land well outside the shoreline. Neither
 // salt-water breakers nor a reef band should appear on the two lakes.
 vec2 mirrorR=abs(uSea-vec2(-4780.,-3310.))/vec2(720.,740.);
 vec2 starR=abs(uSea-vec2(4120.,-3405.))/vec2(1330.,1395.);
 float mirrorLake=1.-step(1.,max(mirrorR.x,mirrorR.y));
 vec4 coastField10=atlasCoast10(uSea);
 vec4 reachInfo=vec4(0.);
 #ifdef TIDAL_PASSAGE10
   reachInfo=reach10(uSea);
 #endif
 float inland10=reachInfo.z;
 float fresh10=mirrorLake+1.-step(1.,max(starR.x,starR.y));
 float sheltered10=max(fresh10,inland10*.862);
 float tSea=moment*(1.-.273*sheltered10);
 vec2 wn=swell(uSea,tSea,farF);
 vec2 longWaves=texture2D(seaTiles,uSea*.037+vec2(.005,.0038)*tSea).gr-.5;
 vec2 ripples=texture2D(seaTiles,turnV*uSea*.067+vec2(-.008,.015)*tSea).rg-.5;
 wn+=(longWaves*.785+ripples*.482)*smoothstep(7.,61.,distW);
 wn*=1.-sheltered10*(.258+.134*mirrorLake);
 if(inland10>.001){
    vec2 tideRipples10=texture2D(seaTiles,reachInfo.xy*vec2(.0625,.146)).gr-.5;
    wn+=inland10*tideRipples10*(.058+.154*abs(reachInfo.w));
 }
 
 float radius=length(uSea-wake.xy);
 float ripPhase=sin(radius*12.-moment*4.);
 float impulse=wake.z*(1.-smoothstep(.15,3.8,radius));
 wn+=normalize(uSea-wake.xy+vec2(.0001))*impulse*ripPhase*.10;
 float powerW=mix(.235,.268,farF);
 vec3 nrm=normalize(vec3(wn.x*powerW,1.,wn.y*powerW));
 vec3 reflRay=reflect(-eyeRay,nrm);
 float flatness=clamp(dot(eyeRay,nrm),.0,1.);
 float glance=.029+.958*pow(1.-flatness,4.8);
 vec3 skyHue=skyPaint(normalize(vec3(reflRay.x,max(reflRay.y,.014),reflRay.z)),.0);
 float sunDisc=max(dot(reflRay,lightRay),.0);
 float sunlight=.33*pow(sunDisc,165.)+4.13*pow(sunDisc,1210.);
 float surfGlow=impulse*max(.0,ripPhase-.38)*.15;
`;
const seaMat=finish(new T.MeshLambertMaterial({color:0xffffff}),facetWater+`
 vec2 sd=coastField10.rg;
 float d=sd.x*510.+sd.y*1.9921875-95.5;
 vec3 n=texture2D(turbulence,uSea/161.).rgb;
 vec3 g=texture2D(turbulence,uSea/12.+wn*.014).rgb;
 float rough=(n.r-.5)*1.3+(n.g-.5)*.35;
 // Broken reef shelf outside the seaward piers. Keep the coast field
 // intact for surf contact, land measurement and navigation.
 vec2 lagoon10=(uSea-vec2(2447.,2048.))/vec2(274.,142.);
 float edge10=length(lagoon10)+rough*.29+(g.r-.5)*.078;
 float shelf10=mix(18.,242.,smoothstep(.82,1.96,edge10));
 float depth=max(.0,min(d,shelf10)*(1.0+rough*.88)+.3*(g.g-.5));
 depth+=max(0.,max(abs(uSea.x)-9072.,abs(uSea.y+2880.)-5912.));
 vec3 c=mix(vec3(.827,.884,.765),vec3(.327,.786,.71),smoothstep(-.5,12.,depth));
 // The sand bed appears shifted at grazing angles by the refracted viewing ray.
 vec3 under=refract(-eyeRay,nrm,.7502);
 vec2 sandUV=uSea+under.xz*min(3.6,depth*.082)/max(.24,-under.y)+wn*.115;
 vec3 trough=texture2D(shoalN,turnV*sandUV*.187).rgb;
 vec3 bedLight=texture2D(shoalD,turnV*sandUV*.187).rgb;
 vec3 quartz=texture2D(sandD,sandUV*.206).rgb;
 float lith=smoothstep(.0,1.25,depth)*(1.-smoothstep(9.,31.,depth));
 c*=1.+clamp((dot(quartz,vec3(.26,.47,.27))-.145)*.42+(bedLight.r-.33)*.83+(trough.g-.50)*.59,-.26,.18)*lith;
 c+=lith*.053*vec3(.83,.68,.36);
 c=mix(c,vec3(.034,.614,.639),smoothstep(6.,42.,depth));
 c=mix(c,vec3(.009,.368,.457),smoothstep(28.,121.,depth));
 c=mix(c,vec3(.044,.235,.40),smoothstep(60.,212.,depth));
 float patchiness=(texture2D(turbulence,sandUV*.016).r-.5)*.86+(texture2D(turbulence,sandUV*.042).g-.5)*.352;
 float spot=smoothstep(.0,.22,patchiness)*smoothstep(7.,33.,depth);
 c*=1.+.40*patchiness;
 c=mix(c,c*vec3(.47,.55,.49),spot*(.87+.13*g.z));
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
 c+=(caustic-.23)*.135*shallowView*vec3(.82,1.,1.);
 c+=vec3(.66,.87,1.)*(.185*rough+.098*(g.b-.50)+.09*wn.x+.06*wn.y);
 float breaker=d+.35*sin(moment*1.29+sin(uSea.y*.56+uSea.x*.24)*.32)+.24*sin(uSea.x*1.6+moment+wn.y);
 float foam=(1.-smoothstep(.0,.51,abs(breaker-.25)))+(.54-.36*g.g)*(1.-smoothstep(.0,.34,abs(breaker-1.54)));
 float fizz=texture2D(sandN,uSea*.69+wn*.13).x;
 foam*=clamp(.53+2.85*(fizz-.438)+.31*ripPhase,.15,1.4);
 surfGlow+=max(0.,foam*(.24+1.24*smoothstep(.32,.77,g.b+.30*wn.y)))+.42*smoothstep(.49,.64,wn.y)*shallowView;
 float glitter=pow(max(.0,wn.y*1.60+wn.x*.52),6.)*.14;
 sunlight+=min(glitter,.55)*(1.-farF)*(.05+.95*abs(dot(normalize(-eyeRay.xz+vec2(.001)),normalize(lightRay.xz))));
 float offshoreAngle=smoothstep(29.,174.,distW);
 float windMark=texture2D(islandNoise,vec2(uSea.x*.0117+moment*.002,uSea.y*.01)).r;
 glance*=1.-.44*offshoreAngle*(.63+.81*windMark);
 sunlight+=offshoreAngle*pow(max(0.,dot(reflRay,lightRay)),95.)*(.29+.78*windMark);
 glance*=mix(.225,.984,smoothstep(.0,7.,depth));
 glance+=.041*smoothstep(5.,17.,depth);
 glance=clamp(mix(glance,min(.903,glance+.081+.037*sunsetWeight.x+.039*sunsetWeight.y),sundown),.015,.963);
 float ridge=clamp(.53+wn.x*.89+wn.y*.78,.0,1.);
 glance*=1.-sundown*smoothstep(5.,26.,depth)*(.211+.265*ridge);
 glance=mix(glance,min(.91,glance+.145),midnightBlend);
 float flare=pow(max(.0,dot(reflRay,lightRay)),2800.);
 sunlight+=sundown*flare*1.14;
 // Beyond the wave scale the eye resolves sand bars and channels. Warp
 // their two axes independently to avoid a repeated square tile at 2 km.
 float drone10=smoothstep(226.,1163.,cameraPosition.y);
 if(drone10>.002){
    float orbit10=smoothstep(1300.,3800.,cameraPosition.y);
    vec2 whole10=(uSea+vec2(1193.,1241.))*mix(.000293,.0000537,orbit10);
    vec2 seen10=texture2D(turbulence,whole10+vec2(.38,.19)).rg-.5;
    vec2 bed10=uSea+seen10*224.;
    float streaks10=texture2D(turbulence,bed10*.000971+turnV*whole10).r;
    float bank10=texture2D(turbulence,turnV*(bed10*.00171)+seen10*.34).g;
    float sandbar10=texture2D(turbulence,turnV*uSea*.00476+seen10*.46).b;
    float current10=(.498*streaks10+.281*bank10+.221*sandbar10)-.426;
    float level10=max(0.,d+min(91.,max(.0,d)*.687)*current10*2.236);
    vec3 ocean10=mix(vec3(.012,.237,.363),vec3(.059,.345,.487),clamp(.386+1.719*streaks10-.632*bank10,0.,1.));
    ocean10*=.973+.086*seen10.y;
    vec3 reef10=mix(vec3(.632,.851,.753),vec3(.085,.684,.673),smoothstep(.24,27.,level10));
    reef10=mix(reef10,vec3(.027,.534,.617),smoothstep(22.,96.,level10));
    reef10=mix(reef10,ocean10,smoothstep(39.,259.,level10));
    float arc10=1.-smoothstep(.02,.153,abs(bank10-.513-.091*(sandbar10-.5)));
    float sand10=smoothstep(.37,.657,sandbar10)*smoothstep(6.,32.,d)*(1.-smoothstep(46.,134.,d));
    reef10+=vec3(.026,.08,.061)*arc10*sand10;
    reef10*=.937+.226*current10+.049*mix(wn.x,wn.y,.839);
    vec2 latitude10=vec2(whole10.x+.52*whole10.y,whole10.y-.47*whole10.x);
    float wash100=texture2D(turbulence,latitude10*vec2(.98,3.16)+seen10*.077).r;
    float fringe100=texture2D(turbulence,latitude10*vec2(2.54,7.116)+.116*seen10).g;
    vec3 offshore100=mix(vec3(.016,.158,.263),vec3(.032,.327,.403),.791*wash100+.209*fringe100);
    reef10=mix(reef10,offshore100,orbit10*.925*smoothstep(52.,392.,d));
    c=mix(c,reef10,drone10*mix(.717,.981,smoothstep(37.,216.,d)));
    glance*=1.-(.459+.397*orbit10)*drone10;
    sunlight*=1.-.763*drone10;
 }

 // Fine silt, shadowed vegetation and slate gravel replace the coral
 // tint. Grazing angles travel farther through the water column. The
 // true reflection, contact wake, sky and sunset still come from above.
 if(sheltered10>.001){
    float reeds10=smoothstep(.275,.746,.563*n.g+.267*g.b+.17*bedLight.g);
    float ripple10=(trough.g-.5)*.17+(bedLight.g-.364)*.492+(quartz.r-.164)*.417;
    vec3 silt10=mix(vec3(.767,.729,.584),vec3(.451,.496,.354),reeds10);
    silt10*=max(.61,1.04+ripple10);
    float dark10=smoothstep(15.,134.,d+39.*patchiness);
    vec3 deep10=mix(vec3(.068,.394,.43),vec3(.079,.326,.282),mirrorLake);
    deep10=mix(deep10,vec3(.053,.201,.254),.797*dark10);
    // The tide transports a narrow slick of silt. Islands remain
    // separate pieces of land. The two enclosed lakes have no current.
    if(inland10>.001){
       vec2 currentUV=vec2(reachInfo.x,reachInfo.y+1.49*n.r+1.25*sin(reachInfo.x*.073631));
       float flow=texture2D(turbulence,currentUV*vec2(.015625,.087)).g;
       float froth=texture2D(turbulence,currentUV*vec2(.0390625,.185)+flow*.206).b;
       vec3 pool=mix(vec3(.134,.482,.492),vec3(.047,.262,.351),smoothstep(5.,104.,d+15.*n.g));
       pool=mix(pool,vec3(.074,.378,.37),(.5-.5*reachInfo.w)*.365);
       pool*=.972+.159*(flow-.44)+.092*rough;
       pool+=vec3(.13,.217,.198)*smoothstep(.49,.723,.56*flow+.44*froth)*abs(reachInfo.w)*smoothstep(1.,7.,d);
       deep10=mix(deep10,pool,inland10);
       silt10=mix(silt10,silt10*vec3(.728,.856,.873),inland10);
    }
    deep10*=.936+.146*n.b+.141*(n.r-.5);
    float path10=max(.0,d+.306*(g.r-.49))*(.593+.692*n.r)/(1.-.27*(1.-flatness));
    vec3 trans10=exp(-path10*vec3(.132,.073,.098));
    vec3 lake10=mix(deep10,silt10,trans10);
    lake10+=.061*(caustic-.17)*shallowView;
    lake10+=vec3(.54,.78,.77)*(.064*rough+.043*(g.r-.5)+.061*wn.y);
    c=mix(c,lake10,(.915+.062*inland10)*sheltered10);
    glance=clamp(glance+sheltered10*(.055+.063*inland10)*smoothstep(.0,11.,d)*(1.-drone10*.78),.014,.95);
    surfGlow=mix(surfGlow,impulse*max(.0,ripPhase-.38)*.15,.884*sheltered10);
 }
 diffuseColor.rgb=pow(clamp(c,.005,1.),vec3(2.2));
`,'lagoon');
// Close mesh follows the eye on a half-metre grid, with a single continuous skirt.
function tideGrid(){
 const coords=[-3760,-2810,-1900,-1280,-875,-540,-324,-180,-90,-69,-62,-56,-51,-47,-44,-42];
 const l=coords.length;
 for(let i=-80;i<=80;i++)coords.push(i*.50);
 for(let i=l-1;i>=0;i--)coords.push(-coords[i]);
 const xyz=[],indices=[],s=coords.length;
 for(let row=0;row<s;row++)for(let i=0;i<s;i++){
  const j=row*s+i,u=coords[i],v=coords[row];
  const r=max(abs(u),abs(v)),curved=clamp((r-695)/2700,0,1);
  const gain=1-curved+curved*r/max(.001,hypot(u,v));
  xyz.push(u*gain,v*gain,0);
  if(i&&row)indices.push(j-s-1,j-s,j,j-s-1,j,j-1)
 }
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));shape.setIndex(indices);shape.computeVertexNormals();return shape
}
let sea=new T.Mesh(tideGrid(),seaMat);sea.rotation.x=-PI/2;sea.receiveShadow=true;scene.add(sea);
const landMat=finish(new T.MeshLambertMaterial({vertexColors:true}),`
 vec2 uv=wPos.xz;
 float distCam=distance(cameraPosition,wPos);
 vec3 terrainA=texture2D(turbulence,uv*.0023).rgb;
 vec2 displaced=uv+(terrainA.rg-.5)*67.;
 vec3 moss=texture2D(turbulence,displaced/45.).rgb;
 moss=mix(moss,texture2D(turbulence,turnV*displaced*.00764).gbr,.45);
 vec3 region=texture2D(turbulence,turnV*uv*.00149).rgb;
 vec3 granule=texture2D(turbulence,uv/3.6).rgb;
 float grass=smoothstep(.37,.56,max(vColor.g,smoothstep(2.,3.42,wPos.y))+(.54-moss.r)*.50+.37*(granule.g-.5)+.15*(granule.b-.50));
 vec2 duneCoord=(uv+.11*(moss.rg-.5))/2.55;
 vec2 duneDetail=turnV*uv*.284;
 vec3 grains=texture2D(sandD,duneCoord).rgb;
 vec3 micro=texture2D(sandD,duneDetail).rgb;
 float meanSand=dot(grains,vec3(.32,.5,.18));
 float glint=dot(micro,vec3(.36,.56,.08));
 vec3 lawn=texture2D(lawnD,uv*.091+.091*(moss.rg-.5)).rgb;
 lawn=mix(lawn,texture2D(lawnD,turnV*uv*.077+.167*terrainA.gb).rgb,.49*smoothstep(.16,.83,terrainA.x));
 vec3 lawn2=texture2D(lawnD,duneDetail*.95).rgb;
 float irregularity=(.88+1.42*(meanSand-.16)+.66*(glint-.18));
 float swash=.55*sin(.47*uv.y-.28*uv.x+moment*1.25)+.85*(granule.r-.5);
 float wet=smoothstep(.022,.47,wPos.y+.074*swash+.08*(meanSand-.2));
 float grainFall=1.-smoothstep(18.,55.,distCam);
 vec3 sand=mix(vec3(.487,.397,.277),vec3(.814,.718,.602),wet)*clamp(irregularity,.36,1.27);
 sand*=.98+.09*(moss.r-.47)+.125*(granule.y-.5);
 float lawnDetail=clamp(1.+2.7*(lawn.g-.165)+1.4*(lawn2.r-.15),.48,1.35);
 vec3 grassBase=mix(vec3(.046,.085,.022),vec3(.195,.27,.076),smoothstep(.31,.77,moss.r+.34*(granule.y-.5)));
 vec3 turf=grassBase*lawnDetail*mix(vec3(.73,.91,.86),vec3(1.14,1.08,.84),smoothstep(.32,.623,region.y));
 turf=mix(turf,vec3(.109,.149,.052)*(.846+.338*region.z),smoothstep(46.,312.,distCam)*.43);
 turf*=mix(1.,.83+terrainA.y*.21,smoothstep(2.,24.,wPos.y));
 turf=mix(turf,turf*vec3(.741,1.04,.817),smoothstep(3.1,37.,wPos.y));
 vec3 guide100=texture2D(landUse10,(uv+vec2(9728.,9280.))/vec2(19456.,12672.)).rgb;
 vec3 slopen100=inverseTransformDirection(normalize(vNormal),viewMatrix);
 vec3 flat100=normalize(cross(dFdx(wPos),dFdy(wPos)));
 vec3 rockRelief100=vec3(0.);
 float slope100=mix(abs(slopen100.y),abs(flat100.y),.186);
 float layer100=smoothstep(133.,986.,distCam);
 vec2 humid100=uv*.000519-.000038*wPos.y;
 vec3 drainage100=texture2D(turbulence,humid100+region.xy*.088).rgb;
 float reserve100=1.-smoothstep(.025,.683,guide100.g+guide100.r);
 float woody100=smoothstep(.264,.602,.61*drainage100.r+.219*moss.r+.171*terrainA.r);
 float diffuse100=.556+.408*region.r+.287*granule.g+.124*drainage100.g;
 vec3 broadleaf100=mix(vec3(.049,.113,.056),vec3(.116,.191,.062),smoothstep(.3,.68,terrainA.r));
 broadleaf100*=diffuse100*(.775+.295*drainage100.r);
 float meadow100=smoothstep(.38,.64,drainage100.g);
 vec3 heath100=mix(vec3(.162,.217,.078),vec3(.258,.267,.107),meadow100)*diffuse100;
 vec3 forest100=mix(heath100,broadleaf100,woody100);
 forest100=mix(forest100,forest100*vec3(.74,.876,.96),smoothstep(50.,248.,wPos.y));
 // Read the broader drifts and the finer crown relief at different
 // physical scales. Tree cover carries past the last individual silhouette.
 if(cameraPosition.y>72. && distCam>568. && reserve100>.01){
    vec2 brushUv10=turnV*(uv*.000385)+.027*(region.br-.5);
    vec3 patches10=texture2D(turbulence,brushUv10).rgb;
    float stemTone10=texture2D(turbulence,uv*.000637+vec2(.437,.189)).b;
    float coverNoise10=texture2D(turbulence,turnV*uv*.000113+.042*(region.gb-.5)).b;
    float belt10=smoothstep(.322,.576,.4*drainage100.r+.205*region.g+.395*coverNoise10);
    float canopy10=.69*patches10.b+.31*stemTone10;
    float facing10=texture2D(turbulence,brushUv10-.0016*lightRay.xz).b;
    float structure10=clamp(.78+1.61*(canopy10-.48)+1.59*(patches10.b-facing10),.23,1.48);
    vec3 leafHue10=mix(vec3(.015,.052,.036),vec3(.096,.163,.046),smoothstep(.23,.824,patches10.g));
    vec3 understory10=mix(vec3(.012,.042,.032),leafHue10*structure10,smoothstep(.24,.564,canopy10));
    float grad10=smoothstep(568.,1178.,distCam)*smoothstep(72.,204.,cameraPosition.y)
          *(1.-smoothstep(1730.,3400.,cameraPosition.y));
    forest100=mix(forest100,understory10,belt10*grad10);
 }
 turf=mix(turf,forest100,layer100*.924*reserve100);
 // A single geological layer follows both islands. Higher ground near
 // the Cloudfall massif is shaded in the same frame as the detailed mesh.
 float steep100=1.-smoothstep(.698,.958,slope100+.079*(moss.r-.461));
 float massifR=max(abs(uv.x+840.)-694.,abs(uv.y+857.)-799.);
 float rim100=(1.-smoothstep(56.,176.,massifR))*smoothstep(2.1,6.7,wPos.y);
 float coverage100=max(.96*steep100,rim100)*(1.-.39*smoothstep(1505.,6150.,cameraPosition.y));
 if(coverage100>.002){
    vec3 normalDelta10;
    vec3 flank10=terrainFace10(wPos,normalize(slopen100),distCam,rock100,rockN100,lawnD,turbulence,normalDelta10);
    turf=mix(turf,flank10,coverage100);
    rockRelief100=normalDelta10*coverage100;
 }
 // Baked contact shadow and moss below the overhangs of Mirror Lake.
 vec2 ledge10=(wPos.xz+vec2(5472.,3456.))/576.;
 if(min(ledge10.x,ledge10.y)>.0&&max(ledge10.x,ledge10.y)<1.){
    vec3 contact10=texture2D(scarpShade10,ledge10).rgb;
    vec3 moss10=vec3(.067,.101,.037)*(.67+.742*granule.r);
    turf=mix(turf,moss10,contact10.g*.37);
    turf*=1.-.39*contact10.r-.057*contact10.b;
 }
 // Pads and farm terraces follow the same anchored bounds as the district.
 float beyond100=smoothstep(253.,1590.,distCam);
 turf=mix(turf,vec3(.242,.284,.181)*(.643+.676*moss.g),beyond100*guide100.g*.732);
 turf=mix(turf,mix(vec3(.186,.194,.178),vec3(.38,.346,.271),drainage100.b),beyond100*guide100.r*.936);
 // The dynamic shadow map covers the nearest trees. At middle
 // distances keep soft contact at the roots and follow the moving
 // daylight with a broader, displaced shade along the same hillside.
 if(distCam>38. && distCam<1190. && grass>.025){
    vec2 footprintUV10=(uv-treeCentre10)/3072.+.5;
    vec2 projection10=lightRay.xz*(.00298/(.38+max(.08,lightRay.y)));
    float floorShade10=texture2D(scarpShade10,footprintUV10).a;
    float leafShade10=texture2D(scarpShade10,footprintUV10+projection10).a;
    float canopyContact10=smoothstep(38.,81.,distCam)*(1.-smoothstep(799.,1190.,distCam));
    float canopyDiffuse10=.358*floorShade10+(.37-.141*sundown)*leafShade10;
    turf*=1.-canopyContact10*canopyDiffuse10*vec3(.992,.913,.788);
 }
 vec4 shoreSample10=atlasCoast10(uv);
 float bank10=1.-shoreSample10.a;
 float canopyShade9=shoreSample10.b;
 if(bank10>.001){
    float gravel10=smoothstep(.18,1.47,wPos.y+.5*(moss.g-.5)+.28*(granule.x-.5));
    sand=mix(sand,mix(vec3(.128,.133,.107),vec3(.292,.263,.183),gravel10)
                   *max(.42,irregularity)*(.68+.48*moss.r),bank10);
    grass=max(grass,bank10*smoothstep(.615,1.711,wPos.y+.467*(moss.r-.41)+.247*(granule.g-.41)));
 }
 turf*=1.-.793*canopyShade9*(1.-.962*layer100);
 sand*=1.-.661*canopyShade9;
 vec3 bumps=mix(texture2D(sandN,duneCoord).rgb,texture2D(lawnN,duneDetail).rgb,grass)*2.-1.;
 vec3 terrainNormal=normalize(vec3(bumps.x*grainFall*.84,1.,-bumps.y*grainFall*.84));
 vec3 viewN=normalize(cameraPosition-wPos);
 float roughGlint=pow(max(.0,dot(normalize(lightRay+viewN),terrainNormal)),39.)*(1.-wet);
 diffuseColor.rgb=mix(sand,turf,grass)*(.90+grainFall*.074*granule.b);
 totalEmissiveRadiance+=.087*roughGlint*mix(vec3(1.,.95,.91),vec3(1.,.51,.28),sundown);

`,'grass');

const landTiles=Province.mesh(landMat);

// Trace the submerged floor, the tiled step shelf and all four walls in pool-local space.
const matPool=finish(new T.MeshLambertMaterial({side:T.DoubleSide}),facetWater.replace('float radius=', 'wn*=.21;float radius=')+`
 vec3 under=refract(-eyeRay,nrm,.75019);
 vec2 U=bathAxes.xz,V=vec2(-U.y,U.x);
 vec2 uv0=bathEdge.xy,side=bathEdge.zw;
 vec2 dir=vec2(dot(U,under.xz),dot(V,under.xz));
 vec2 reach=(side-sign(dir)*uv0)/max(abs(dir),vec2(.0001));
 float wallDist=min(reach.x,reach.y);
 float bottom=1.36;
 for(int j=0;j<3;j++){
  float testZ=.218+.298*float(j);
  float at=uv0.x+dir.x*(testZ/-under.y)+side.x;
  if(at<.39*(float(j)+1.))bottom=min(bottom,testZ);
 }
 float travel=min(bottom/-under.y,wallDist);
 vec2 floorP=uv0+dir*travel;
 float height=-under.y*travel;
 bool rim=wallDist+.001<bottom/-under.y;
 vec2 uvT=rim?vec2(reach.x<reach.y?floorP.y:floorP.x,height):floorP;
 vec2 mosaics=uvT*9.5;
 vec2 cell=fract(mosaics);
 float f=max(fwidth(mosaics.x),fwidth(mosaics.y));
 float aa=1.-smoothstep(.19,1.1,f);
 vec2 gap=min(cell,1.-cell);
 float grout=1.-smoothstep(.001,.021+.29*min(.16,f),min(gap.x,gap.y));
 float fired=texture2D(islandNoise,floor(mosaics)*.031).b;
 vec3 tile=mix(vec3(.033,.349,.336),vec3(.339,.692,.647),clamp(.22+.42*mix(.53,fired,aa)+.12*sin(uvT.y*2.7),0.,1.));
 tile=mix(tile,vec3(.095,.214,.226),rim?.49:.0);
 float border=rim?1.-smoothstep(.08,.165,height):0.;
 tile=mix(tile,vec3(.027,.227,.284),border*.85);
 tile+=.102*grout*aa;
 vec3 flux=texture2D(turbulence,(wPos.xz+under.xz*travel)*.136).rgb;
 float gloss=causticNetwork((wPos.xz+under.xz*travel)*1.35,wn*.44,tSea*.73);
 float gradient=smoothstep(.0,1.,height);
 float shoreline=min(side.x-abs(uv0.x),side.y-abs(uv0.y));
 float topEdge=1.-smoothstep(.003,.056,shoreline);
 vec3 poolColor=tile*(1.015+(.43*flux.g-.225)+.285*(gloss-.24));
 poolColor=mix(poolColor,vec3(.017,.49,.499),.185+.385*gradient);
 poolColor+=vec3(.17,.193,.157)*(1.-gradient)*(rim?.04:1.);
 poolColor*=.81+.19*smoothstep(.005,.27,shoreline);
 glance=.068+.903*pow(1.-flatness,3.37);
 glance=mix(glance,.57,topEdge*.51);
 sunlight*=.70;
 diffuseColor.rgb=pow(max(poolColor,vec3(.006)),vec3(2.16));
 diffuseColor.rgb+=sundown*vec3(.017,.178,.191)*(.35+.47*flux.r);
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
// An energy-preserving highlight shoulder for bright timber, white cloth and sun glitter.
T.ShaderChunk.colorspace_fragment=`
vec3 linearHDR=max(vec3(0.),gl_FragColor.rgb);
float photoMax=max(max(linearHDR.r,linearHDR.g),linearHDR.b);
float hairline=max(.0,photoMax-.584);
float ceiling=.584+.452*(1.-exp(-hairline*2.21));
linearHDR*=min(1.,ceiling/max(.0001,photoMax));
linearHDR=mix(linearHDR,vec3(max(max(linearHDR.r,linearHDR.g),linearHDR.b)),.21*smoothstep(1.05,2.05,photoMax));
gl_FragColor=vec4(linearHDR,gl_FragColor.a);
gl_FragColor=sRGBTransferOETF(gl_FragColor);`;

