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
const canv=document.querySelector('canvas'),ren=new T.WebGLRenderer({canvas:canv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false}),scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.065,5000);
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true;
scene.background=color('#abdaeb');scene.fog=new T.FogExp2(0xd7eee9,.0008);
const hemi=new T.HemisphereLight(0xfffbf3,0xbaced1,1.88),sun=new T.DirectionalLight(0xfff1d5,2.46);
sun.position.set(-218,303,187);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-227,right:227,bottom:-218,top:218,near:120,far:720});sun.shadow.normalBias=.035;sun.shadow.bias=-.00012;sun.shadow.camera.updateProjectionMatrix();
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
function finish(mat,body,k){
 mat.customProgramCacheKey=()=>k;
 mat.onBeforeCompile=sh=>{
 sh.uniforms.moment=waveTime;sh.uniforms.turbulence={value:lut};sh.uniforms.coastmap={value:beachTex};
 sh.vertexShader='varying vec3 wPos;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwPos=(modelMatrix * vec4(transformed,1.)).xyz;');
 sh.fragmentShader='varying vec3 wPos;uniform float moment;uniform sampler2D turbulence;uniform sampler2D coastmap;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+body)}
 return mat
}
const seaMat=finish(new T.MeshLambertMaterial({color:0xffffff}),`
vec2 uv=wPos.xz;
vec2 sd=texture2D(coastmap,uv/768.+vec2(.5+.5/1024.)).rg;
float d=sd.x*510.+sd.y*1.9921875-95.5;
d=min(d,174.)+.65*max(0.,max(abs(uv.x),abs(uv.y))-309.);

vec3 n=texture2D(turbulence,uv/187.).rgb;
vec3 g=texture2D(turbulence,uv/23.+.024*vec2(moment,-moment)).rgb;
vec3 v=texture2D(turbulence,uv*vec2(.035,.082)+g.rg*.028+.012*vec2(moment,.72*moment)).rgb;
float rough=n.r*.5+n.g*.35+g.r*.15-.5;
d+=.24*(g.g-.45)+.77*(n.g-.50);

float dist=distance(cameraPosition,wPos);
float depth=max(d+rough*min(150.,max(0.,d)),0.);
vec3 shallow=mix(vec3(.80,.98,.89),vec3(.334,.885,.851),smoothstep(-1.,22.,depth));
vec3 water=mix(shallow,vec3(.017,.736,.797),smoothstep(10.,85.,depth));
water=mix(water,vec3(.014,.50,.684),smoothstep(22.,132.,depth));
water=mix(water,vec3(.022,.276,.505),smoothstep(76.,245.,depth));
float shoal=(1.-smoothstep(.295,.43,n.r+.1*(n.g-.5)+.15*(n.b-.5)))*smoothstep(15.,75.,d);
water=mix(water,vec3(.065,.49,.535),.6*shoal);
float foam=pow(.5+.5*sin(d*2.+moment*1.6+g.g*2.+n.g*7.),6.)*(1.-smoothstep(.1,7.,d));
float ripple=pow(1.-abs(v.r*2.-1.),8.)*.1+pow(1.-abs(v.g*2.-1.),9.)*.055;
float sparkle=smoothstep(.69,.78,v.b*.7+g.b*.3)*(.25+.5*smoothstep(.3,.7,g.r));
water+=vec3(.8,1.,1.)*(.067*(g.g-.5)+.045*(n.b-.5)+.11*(g.b-.5)+.15*rough+smoothstep(.5,.8,g.b)*.09);
water+=vec3(.8,.94,1.)*((ripple-.020)*(1.-smoothstep(10.,195.,dist))+foam*.28+.76*sparkle);
water+=.31*smoothstep(.66,.89,v.b)*smoothstep(.36,.56,g.g)*vec3(.75,1.,1.);
float sky=pow(1.-max(0.,normalize(cameraPosition-wPos).y),9.);
water=mix(water,vec3(.56,.86,.95),sky*.32);
diffuseColor.rgb=pow(clamp(water,.01,1.),vec3(2.15))*.86;`,'lagoon');
let sea=new T.Mesh(new T.PlaneGeometry(7000,7000),seaMat);sea.rotation.x=-PI/2;sea.receiveShadow=true;scene.add(sea);
const landMat=finish(new T.MeshLambertMaterial({vertexColors:true}),`
vec3 moss=texture2D(turbulence,wPos.xz/67.).rgb;
vec3 grain=texture2D(turbulence,wPos.xz/4.).rgb;
float meadow=smoothstep(.36,.56,vColor.g+(.52-moss.g)*.36+.22*(grain.g-.5));
vec3 turf=mix(vec3(.27,.458,.24),vec3(.63,.768,.415),moss.r*.84+moss.g*.3);
vec3 pale=mix(vec3(.82,.77,.61),vec3(1.,.969,.884),smoothstep(-.1,.50,wPos.y));
vec3 beach=mix(pale,turf,meadow);
beach+=vec3(.07*(grain.b-.50)+.085*(moss.b-.50));
diffuseColor.rgb=pow(beach,vec3(2.20))*.91;`,'grass');
{
 let geo=new T.BufferGeometry(),xyz=[],c=[],ix=[],x0=-188,z0=-134,nx=317,nz=225;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
 let x=x0+1.2*i,z=z0+1.2*j,d=-coast(x,z),y=groundY(x,z);
 xyz.push(x,y,z);c.push(1,clamp((d-7.8)/13.4,0,1),1);
 if(i&&j&&d> -3){let a=j*(nx+1)+i,b=a-nx-1;ix.push(a,b,b-1,b-1,a-1,a)}
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(ix);geo.computeVertexNormals();let island=new T.Mesh(geo,landMat);island.receiveShadow=true;scene.add(island)
}

const matPool=finish(new T.MeshLambertMaterial({side:T.DoubleSide}),`
vec3 rip=texture2D(turbulence,wPos.xz/12.+moment*vec2(.022,-.015)).rgb;
vec3 bf=texture2D(turbulence,wPos.xz/5.+rip.rg*.085).rgb;
float caustic=pow(1.-abs(2.*bf.r-1.),10.)*.22+pow(1.-abs(2.*bf.g-1.),8.)*.17;
vec3 col=mix(vec3(.025,.52,.68),vec3(.15,.81,.88),rip.r);
col+=caustic+.08*(rip.b-.50)+.11*(bf.b-.50);
diffuseColor.rgb=pow(col,vec3(2.2))*.75;`,'pool');
// Horizon and mesh materials use the same local noise texture. No network assets.
sky.material.uniforms.dusk=nightMix;sky.material.uniforms.skyGrain={value:lut};
sky.material.fragmentShader=`varying vec3 w;
uniform sampler2D skyGrain;uniform float dusk;
void main(){
 vec3 n=normalize(w);
 float y=clamp(n.y,0.,1.);
 vec2 c=n.xz/(y+.087)*.103;
 float puff=texture2D(skyGrain,c).r+.23*texture2D(skyGrain,c*1.72).g;
 vec3 bg=mix(vec3(.89,.955,.977),vec3(.297,.698,.892),pow(smoothstep(-.021,.62,y),.41));
 bg=mix(bg,vec3(1.,.996,.962),smoothstep(.62,.832,puff)*smoothstep(.032,.18,y)*.82);
 vec3 d=mix(vec3(.91,.48,.37),vec3(.08,.11,.26),pow(smoothstep(0.,.47,y),.47));
 float sol=max(dot(n,normalize(vec3(-.81,.20,.48))),0.);
 d+=pow(sol,48.)*vec3(.42,.22,.04)+smoothstep(.999,.9994,sol)*vec3(.94,.80,.49);
 bg=mix(bg,d,dusk);gl_FragColor=vec4(bg,1.);
}`;
function withFinish(m,key){
 m.customProgramCacheKey=()=>key;
 m.onBeforeCompile=shader=>{
  shader.uniforms.pattern={value:lut};
  shader.vertexShader='varying vec3 modelPoint;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nmodelPoint = worldPosition.xyz;');
  shader.fragmentShader='varying vec3 modelPoint;uniform sampler2D pattern;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uvWood=modelPoint.xz+modelPoint.y*vec2(.49,.71);
   vec3 pat=texture2D(pattern,uvWood*vec2(.082,.432)).rgb;
   float deep=(.68+.29*clamp(modelPoint.y-1.20,0.,1.));
   diffuseColor.rgb*=deep*(.974+.088*pat.g+.145*(pat.b-.5));
   `+(key==='reflections'?`
   float glow=clamp((modelPoint.y-2.0)*.18,0.,1.);
   diffuseColor.rgb+=.125*vec3(.35,.575,.728)*glow;
   diffuseColor.rgb+=.067*vec3(.92,.77,.48)*pat.r;
   `:''))
 }
}
withFinish(wood,'trim');withFinish(instWood,'timber');withFinish(glass,'reflections');


const eave='#674633',pillar='#885c39',teak='#be9165',linen='#fef3de',cream='#efdeb9',dark='#51382c',edge='#eedaac',green='#597956',clay='#b4624b';
const byId=Object.fromEntries(data.sites.map(s=>[s.id,s]));
const roofRoutes=[],groundRoutes=[],halfDeck=s=>s.w*.5+1.9,frontEdge=s=>s.d/2+(s.pools.length?5.5+Math.max(...s.pools.map(p=>p[1])):2.5);
function project(s,x,z){
 let t=s.rotation*rad,dx=x-s.x,dz=z-s.z;
 return [dx*cos(t)-dz*sin(t),dx*sin(t)+dz*cos(t)]
}
function local(s,u,v){let t=s.rotation*rad;return[s.x+u*cos(t)+v*sin(t),s.z-u*sin(t)+v*cos(t)]}
function footprint(s,x,z,offset=0){
 let [u,v]=project(s,x,z);return abs(u)<s.w*.5+offset&&abs(v)<s.d*.5+offset
}
const colonnade=new T.Group();
pathGroup.add(colonnade);
function bridge({pts:route,width:w=2.6,kind},idx){
 let roof=kind==='roof',pier=kind==='pier',service=kind==='service',swatch=service?'#d7b387':'#f1d5a9';
 const crv=new T.CatmullRomCurve3(route.map(([x,z])=>new V(x,0,z)),false,'catmullrom',.34),length=crv.getLength(),N=Math.ceil(length/.93),pts=crv.getSpacedPoints(N),sides=[-1,1];
 if(roof)roofRoutes.push(crv);
 const segments=pts.map((p,i)=>{
  let [x,z]=[p.x,p.z],d=coast(x,z),t=crv.getTangentAt(i/N),y=roof||pier?1.998:1.68+.264*clamp((d+14)/12,0,1);
  return {x,z,d,y,t,q:(side,h=y)=>[x+t.z*side,h,z-t.x*side],land:d<-9,under:data.sites.some(s=>footprint(s,x,z,.32))}
 });
 groundRoutes.push({segments,width:w,kind});
 let lastPost=-5,roofEdge=5.22+min(.58,.14*w),pitch=.4,reach=w/2+.63,ridge=roofEdge+reach*pitch;
 function top(at,s){return at.q(s,ridge-abs(s)*pitch)}
 for(let i=1;i<=N;i++){
  let a=segments[i-1],b=segments[i],water=!a.land,wooden=water||roof||pier,post=i-lastPost>=4,st=roof?2:1;
  let y0=a.y-.30,y1=b.y-.30;
  if(a.under&&b.under){continue}
  let amber=wooden?color(roof&&!water?'#dfc094':'#c39870',rng(.94,1.045)):swatch;
  quad(a.q(-w/2),b.q(-w/2),b.q(w/2),a.q(w/2),amber);
  if(wooden){
   for(let k=0;k<3;k++){
    const l=k/3,wt=.012;
    const mix=(u,j)=>{let g=a.q(u,a.y+.004),h=b.q(u,b.y+.004);return g.map((x,i)=>x+(h[i]-x)*j)};
    quad(mix(-w/2,l),mix(-w/2,l+wt),mix(w/2,l+wt),mix(w/2,l),'#916b4c')
   }
  }
  for(let k of sides){
   let edge=k*w/2,postW=k*(w/2-.15);
   let [cx,_,cz]=b.q(postW),crossing=false;
   for(let {width,segments} of groundRoutes){
    if(crossing||segments===groundRoutes[groundRoutes.length-1].segments)continue;
    if(kind==='roof')continue;
    const margin=width*.5+1.21;
    if(segments.some(v=>abs(v.x-cx)<margin&&abs(v.z-cz)<margin&&((v.x-cx)**2+(v.z-cz)**2<margin*margin)))crossing=true
   }
   if(roof&&(hypot(cx-177,cz+14)<2.77||hypot(cx-168,cz-13)<3.75||hypot(cx-175.1,cz-25.4)<3.1))crossing=true;
   if(roof&&abs(cx-9.0)<4&&cz> -77&&cz< -69)crossing=true;
   if(roof&&data.sites.some(s=>footprint(s,cx,cz,1.88)))crossing=true;
   quad(a.q(edge),a.q(edge,y0),b.q(edge,y1),b.q(edge),wooden?eave:swatch);
   if(wooden&&!crossing&&!b.under&&!a.under&&(!pier||hypot(b.x-11,b.z+127)>2.16&&hypot(b.x-33,b.z-31)>2.44)){
    bar(a.q(edge,a.y+.025),b.q(edge,b.y+.025),.055,pillar);
    if(water&&(roof||!pier)&&hypot(b.x-177,b.z+14)>2.9&&hypot(b.x-168,b.z-13)>3.7&&hypot(b.x-175.1,b.z-25.4)>2.7){
     bar(a.q(postW,a.y+.93),b.q(postW,b.y+.93),.043,pillar);
     for(let h of [.46,.71])bar(a.q(postW,a.y+h),b.q(postW,b.y+h),.016,'#d9c497')
    }
   }
   if(roof&&!(a.under&&b.under)){
    let shade=idx%3?'#a46e43':'#b78054';
    for(let h=0;h<7;h++){
     let u=k*reach*h/7,v=k*reach*(h+1)/7;
     quad(top(a,u),top(a,v),top(b,v),top(b,u),color(shade,1-(h%2)*.073))
    }
    let e=k*reach;
    quad(top(a,e),top(b,e),aFix(b,e,roofEdge-.19),aFix(a,e,roofEdge-.19),dark);
    function aFix(m,t,y){return m.q(t,y)}
    bar(a.q(e,roofEdge-.24),b.q(e,roofEdge-.24),.07,teak);
    bar(a.q(postW,roofEdge-.23),b.q(postW,roofEdge-.23),.112,eave,true)
   }
   if(post&&!crossing&&!b.under){
    let foot=water?-.18:1.52;
    if(water||roof||pier){
     bar(b.q(postW,foot),b.q(postW,b.y-.1),.138,dark);
     if(roof){
      bar(b.q(postW,b.y-.1),b.q(postW,roofEdge-.22),.183,pillar,true);
      bar(b.q(postW,b.y+.04),b.q(postW,b.y+.44),.26,cream,true);
      bar(b.q(postW,roofEdge-.94),b.q(postW*.44,roofEdge-.20),.135,teak,true)
     } else{
      bar(b.q(postW,b.y-.15),b.q(postW,b.y+(pier?.42:1.03)),.09,pillar);
      bar(b.q(postW,b.y+(pier?.42:1.03)),b.q(postW,b.y+(pier?.50:1.11)),.093,linen)
     }
    }
   }
  }
  if(roof){
   bar(a.q(0,ridge),b.q(0,ridge),.102,eave);
   if(post&&!b.under){
    bar(b.q(-w/2,roofEdge-.21),b.q(w/2,roofEdge-.21),.23,pillar,true);
    for(let k of sides)bar(b.q(k*reach,roofEdge-.14),b.q(0,ridge-.14),.11,teak,true);
    if(i%8===5){
     bar(b.q(0,roofEdge-.2),b.q(0,roofEdge-.6),.015,dark);
     put(bushG,'#f9d794',b.q(0,roofEdge-.72),[.25,.27,.25]);let lamp=b.q(0,roofEdge-.72);recorded.lamps.push(lamp);for(let j of [-1,1])bar([lamp[0],lamp[1]+.14*j,lamp[2]],[lamp[0],lamp[1]+.14*j+.026,lamp[2]],.233,teak)
    }
   }
  }
  if(post)lastPost=i
 }
}
group=pathGroup;data.routes.forEach(bridge);flush();group=world;setFrame();

const pools=[];
function deck(w,d,x=0,z=0,water=false,y=2){
 stepAt(x,z,w+.09,d+.09,y);box(x,y-.22,z,w,.37,d,water?eave:'#e6cfad');
 box(x,y-.05,z,w+.10,.10,d+.10,water?'#cfab81':'#f0debc');
 if(water){
  for(let xi=-w/2+.64;xi<w/2;xi+=3.4)for(let zi=-d/2+.62;zi<d/2;zi+=3.4)bar([x+xi,-.15,z+zi],[x+xi,y-.28,z+zi],.17,dark);
  for(let z1=-d/2+.22;z1<d/2;z1+=.23)box(x,y+.006,z+z1,w,.004,.009,'#ae855e')
 }else box(x,1.28,z,w-.30,.97,d-.30,'#d3b993')
}
function pool(x,z,w,d,y=2){
 pools.push([x,z,w,d]);if(capturing){const [xx,zz,a]=getPose(x,z);recorded.pools.push([xx,zz,w,d,a])}
 box(x,y+.07,z,w+.50,.15,d+.50,'#fff3de');box(x,y+.132,z,w+.05,.065,d+.05,'#328d98');box(x,y+.154,z,w,.04,d,'#ffffff',0,matPool);
 for(let i=0;i<3;i++)box(x-w/2+.15+.30*i,y+.190,z,.285,.008,d-.03,['#abe9e0','#86d8d1','#5dc6c8'][i]);
 for(let i of [-1,1]){let xx=x+w/2-1+i*.26;bar([xx,y+.1,z-d/2-.14],[xx,y+.54,z-d/2-.14],.032,'#e0dbce');bar([xx,y+.54,z-d/2-.14],[xx,y+.56,z-d/2+.30],.032,'#e0dbce');bar([xx,y+.56,z-d/2+.30],[xx,y+.15,z-d/2+.30],.032,'#e0dbce')}
}
function lounge(x,z,ang=0,y=2){
 box(x,y+.18,z,.91,.27,2.1,pillar,ang);box(x,y+.39,z,.89,.19,2.02,linen,ang);
 put(boxG,'#fcf2de',[x-.68*sin(ang*rad),y+.56,z-.68*cos(ang*rad)],[.9,.19,.77],new T.Quaternion().setFromEuler(new T.Euler(.41,ang*rad,0,'YXZ')));
 box(x+.48*sin(ang*rad),y+.50,z+.48*cos(ang*rad),.895,.031,.35,pick(['#c96757','#638ba1','#9fa372']),ang)
}
function parasol(x,z,r,y=2){
 bar([x,y,z],[x,y+2.9,z],.047,pillar);bar([x,y,z],[x,y+.12,z],.292,edge);
 for(let i=0;i<10;i++){let a=i*TAU/10,b=(i+1)*TAU/10,pt=(t,h)=>[x+r*cos(t),y+h,z+r*sin(t)];tri([x,y+2.84,z],pt(a,2.16),pt(b,2.16),i%2?linen:'#e9d9b6');quad(pt(a,2.16),pt(b,2.16),pt(b,2.02),pt(a,2.02),linen)}
}
function sofa(x,z,w=3,y=2){
 solidAt(x,z,w,1.02,0,y,y+1.06);
 box(x,y+.26,z,w,.45,1.02,pillar);box(x,y+.49,z,w,.24,1,linen);box(x,y+.83,z-.39,w,.69,.24,'#f7ead5');
 for(let m of [-1,1]){box(x+(w/2-.11)*m,y+.56,z,.22,.64,1.03,linen);box(x+m*(w/2-.57),y+.83,z-.13,.49,.47,.19,m===1?'#4b7b87':'#d37c65',m*8)}
 box(x,y+.3,z+1.5,w*.62,.40,.82,teak)
}
function hip(x,y,z,w,d,h,shade='#b48154'){
 let x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,r=max(.15,(w-d)*.5),a=[x0,y,z0],b=[x1,y,z0],c=[x1,y,z1],f=[x0,y,z1],u=[x-r,y+h,z],v=[x+r,y+h,z];
 box(x,y-.135,z,w,.26,d,'#603d2c');box(x,y-.28,z,w-.25,.11,d-.24,teak);
 for(let [p,q,ap,bp] of [[a,b,u,v],[b,c,v,v],[c,f,v,u],[f,a,u,u]]){
 let steps=Math.ceil(d/.53);
 const pt=(s,t,i)=>s.map((m,j)=>m+(t[j]-m)*i);
 for(let i=0;i<steps;i++){let t=i/steps,k=(i+1)/steps;quad(pt(p,ap,t),pt(q,bp,t),pt(q,bp,k),pt(p,ap,k),color(shade,rng(.87,1.025)))}
 bar(p,ap,.067,eave)
 }bar(u,v,.11,eave)
}
function planter(x,z,r=.46,y=2){
 const h=r*1.14;
 bar([x,y,z],[x,y+h,z],r,'#ab6847');bar([x,y+h*.91,z],[x,y+h*1.11,z],r*1.073,'#e2ae7b');
 for(let j=0;j<11;j++){
 let a=j*2.4,b=(.9+j*.087)*r,top=(3.87-j*.23)*r,
 p=[x,y+h,z],m=[x+cos(a)*b*.47,y+h+top*.77,z+sin(a)*b*.47],q=[x+cos(a)*b,y+h+top*.87,z+sin(a)*b],c=j%2?'#609043':'#486d35';
 for(let k of [-1,1]){
 let s=[m[0]+k*r*.34*sin(a),m[1]-.067,m[2]-k*r*.34*cos(a)];tri(p,s,m,c);tri(m,s,q,c)
 }
 }
}
function bench(x,z,y,w){
 solidAt(x,z,w,2.79,0,y,y+1.04);
 box(x,y+.54,z,w,.18,1.6,teak);
 for(let j of [-1,1])box(x+j*w*.36,y+.26,z,.21,.54,1.52,eave);
 for(let j=0;j<4;j++)for(let k of [-1,1]){
 let xx=x+w*(j-1.5)/4;box(xx,y+.31,z+k*1.09,.76,.46,.64,pillar);
 box(xx,y+.54,z+k*1.09,.76,.14,.64,linen);box(xx,y+.74,z+k*1.37,.74,.68,.1,teak);
 bar([xx,y+.615,z+k*.5],[xx,y+.65,z+k*.5],.16,linen)
 }
}
function room(x,z,w,d,base=2,h=3.65,open=false,roofTone='#ad794e',roof=true,through=false){
 const top=base+h;
 if(base<3)stepAt(x,z,w,d,base+.2);box(x,base+.1,z,w,.20,d,'#dec4a2');
 box(x,top-.27,z,w,.48,d,eave);
 // Recessed open doors and a two-leaf entrance.
 const leafWidth=(w-3.5)*.5;
 for(let side of [-1,1]){
   box(x+side*(w*.25+.875),base+h/2,z-d/2+.13,leafWidth,h,.26,cream);
   box(x,base+h-.35,z-d/2+.13,3.5,.70,.26,pillar);
   box(x+side*1.75,base+(h-.5)*.5,z-d/2+.12,.14,h-.5,.4,pillar);
   box(x+side*w*.29,base+h*.49,z-d*.50-.018,w*.19,h*.65,.09,'#395f5c',0,glass);
   for(let i=0;i<6;i++)box(x+side*w*(.20+i*.036),base+h*.49,z-d*.50-.12,.085,h*.69,.17,teak);
   planter(x+side*(w*.5-.54),z+d*.5+.91,.48,base)
 }
 box(x,base+3.14,z-d*.5-.19,3.8,.235,.74,eave);
 if(open){
  bench(x-w*.227,z+1,base+.195,min(w*.29,5.6));
  for(let j=0;j<8;j++)box(x+w*.28+.34*(j-3.5),base+1.78,z-d*.5+.48,.15,3.09,.14,teak)
 }
 if(base<=2.2&&(!through||!open)){
  const u=x+w*.28;
  box(u,base+.46,z,2.65,.52,2.55,teak);box(u,base+.79,z,2.66,.23,2.58,linen);
  box(u,base+1,z-1.29,2.9,1.15,.14,pillar);
  box(u,base+.924,z+.71,2.69,.052,.67,'#579295');
  for(let side of [-1,1]){box(u+side*.57,base+.986,z-.77,1.01,.18,.61,cream);box(u+side*1.75,base+.51,z-.93,.64,.63,.65,pillar)}
  solidAt(u,z,2.67,2.6,0,2,3.4);
 }
 if(!through)for(let dir of [-1,1]){
 let xx=x+dir*(w/2-.19);
 box(xx,base+h*.48,z-.4*d,.42,h*.96,d*.25,'#dcbd90');
 box(xx,base+h*.46,z+.08*d,.21,h*.9,d*.73,'#436c69',0,glass);
 for(let j=0;j<=7;j++)box(xx+dir*.12,base+h*.45,z-d*.28+j*d*.109,.14,h*.93,.128,pillar)
 }
 let bays=Math.ceil(w/4.3),bay=w/bays;
 for(let i=0;i<=bays;i++){
 let xx=x-w/2+i*bay;
 box(xx,base+h/2,z+d/2,.22,h,.23,pillar);
 if(i===bays)continue;
 let fill=(!open&&abs(i+.5-bays*.5)>.9)||(!through&&(i<1||i===bays-1));
 if(fill){
 box(xx+bay/2,base+h*.46,z+d/2-.25,bay-.05,h*.90,.075,i%2?'#48706a':'#385a57',0,glass);
 box(xx+bay/2,base+h*.46,z+d/2-.16,.073,h*.89,.11,teak);
 box(xx+.31,base+h*.45,z+d/2-.17,.36,h*.86,.08,'#e6dabe');
 box(xx+bay-.24,base+h*.45,z+d/2-.17,.23,h*.86,.08,'#fff3db')
 }else{if(!through&&abs(i+.5-bays*.5)>1)box(xx+bay/2,base+.64,z-2.6,bay-.1,1.22,.80,teak);bar([xx+bay/2,top-1.55,z+.75],[xx+bay/2,top,z+.75],.02,eave);bar([xx+bay/2,top-1.55,z+.75],[xx+bay/2,top-1.03,z+.75],.37,cream)}
 }
 for(let face of [-1,1])for(let i=0;i<=bays;i++){
 let xx=x-w/2+i*bay,zz=z+face*(d/2+1.18);
 box(xx,base+h*.50,zz,.19,h,.19,pillar);
 box(xx,base+.24,zz,.29,.48,.29,edge)
 }
 for(let j=0;j<Math.ceil(w/1.2);j++)box(x-w*.5+.3+j*1.2,top-.41,z,.102,.17,d+3.48,pillar);
 if(roof)hip(x,top,z,w+3.1,d+3.95,min(h*.77,(d+3.95)*.168),roofTone)
}
function swimsteps(x,z,y=2){
 for(let i=0;i<9;i++){
 box(x,y-.204*(i+1),z+.26*(i+1),1.42,.15,.27,teak);
 }
 for(let k of [-1,1]){
 let xx=x+.7*k;
 bar([xx,y-.32,z],[xx,y-2.08,z+2.38],.064,eave,true);
 bar([xx,y+.86,z],[xx,y-.98,z+2.38],.041,cream);bar([xx,y-2.05,z+2.38],[xx,y-.98,z+2.38],.041,cream);
 bar([xx,y,z],[xx,y+.87,z],.043,cream)
 }
}
function net(x,z,w,d){
 for(let i=-w/2;i<=w/2;i+=.16){bar([x+i,1.95,z-d/2],[x+i,1.95,z+d/2],.017,linen)}
 for(let i=-d/2;i<=d/2;i+=.16)bar([x-w/2,1.95,z+i],[x+w/2,1.95,z+i],.017,linen);
 for(let k of [-1,1]){
 box(x,1.89,z+k*d/2,w+.2,.22,.2,eave);box(x+k*w/2,1.89,z,.2,.22,d,eave)
 }
}
function tube(points,r,c){
 let g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),50,r,10,false);put(g,c,[0,0,0],[1,1,1])
}
function flume(){
 // Concave curved waterslide and two edge rolls.
 const points=[[-5,6.4,5.5],[-5,6.16,6.9],[-6.8,5.7,8.3],[-8,4.9,10],[-8.05,3.8,11.45],[-7.1,2.97,12.6],[-5.8,2.55,13.1],[-4.2,2.44,13.14]];
 const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p))),rim=[[],[]],edges=[];
 for(let i=0;i<=44;i++){
  let p=curve.getPointAt(i/44),d=curve.getTangentAt(i/44);d.y=0;d.normalize();
  let strip=[];
  for(let j=-6;j<=6;j++){let v=j*PI/12,x=.78*sin(v),y=.78*(1-cos(v));strip.push([p.x+d.z*x,p.y+y,p.z-d.x*x])}
  for(let j=0;j<12;j++)if(i)quad(edges[i-1][j],edges[i-1][j+1],strip[j+1],strip[j],linen);
  edges.push(strip);rim[0].push(strip[0]);rim[1].push(strip[12]);
  if(i===11||i===24||i===32)bar([p.x,2,p.z],[p.x,p.y-.04,p.z],.14,teak)
 }
 rim.forEach(path=>tube(path,.067,'#f9f3e5'))
}
function kayak(x,y,z,ang=0,col='#f2b24a',size=1){
 put(bushG,col,[x,y,z],[.395*size,.23*size,1.9*size],new T.Quaternion().setFromAxisAngle(Y,ang*rad));
 put(bushG,'#465b56',[x,y+.16*size,z],[.26*size,.11*size,.58*size],new T.Quaternion().setFromAxisAngle(Y,ang*rad));
 box(x,y+.34,z,1.8*size,.036,.073,eave,ang+5)
}
function shifted(x,y,z,a,fn,s=1){
 let save=frame.clone();frame.multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(a*rad)).multiply(new T.Matrix4().makeScale(s,1,s));fn();frame.copy(save)
}
function rail(x0,z0,x1,z1,y=2,h=.98){
 let n=Math.ceil(hypot(x1-x0,z1-z0)/1.81);
 for(let i=0;i<=n;i++){let x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;box(x,y+h/2,z,.091,h,.091,pillar)}
 for(let v of [.29,.63,1])bar([x0,y+h*v,z0],[x1,y+h*v,z1],v===1?.082:.048,v===1?pillar:teak,true)
}
function yoke(x,z,h,w,d,tint='#bd8757',airy=true){
 for(let j of [-1,1])for(let k=0;k<=Math.ceil(w/4.5);k++){
 let a=x-w/2+w*k/Math.ceil(w/4.5),b=z+j*d/2;
 if(w===34&&b<0&&abs(a-8)<2.56)continue;if(w===17&&abs(a)<.2)continue;if(w===20&&abs(a)<.2)continue;
 box(a,2+h/2,b,.254,h,.254,pillar);box(a,2.4,b,.41,.8,.41,'#f4dcad');
 for(let t of [-1,1])bar([a,h+.94,b],[a+t*.91,h+1.67,b],.144,pillar,true)
 }
 hip(x,h+2,z,w+2.4,d+2.4,(d+2.4)*.174,tint);
 if(airy){
 let wy=w*.69,dy=d*.58,yt=2+h+(d+2.4)*.135;
 box(x,yt,z,wy,1.6,dy,'#5c5143');
 for(let f of [-1,1])for(let k=0;k<=Math.ceil(wy/.89);k++)box(x-wy/2+wy*k/Math.ceil(wy/.89),yt,z+f*dy/2,.093,1.38,.19,teak);
 hip(x,yt+.83,z,wy+2.6,dy+2,min(2.5,(dy+2)*.185),'#ae784e')
 }
}
function awning(x,z,center,w,d,tint='#f7edce',stilts=2){
 let point=(u,v)=>[x+u*w,z+v*d],fall=(u,v)=>center+u*v*1.69-.224*(1.0-u*u*4)-.184*(1.-4*v*v);
 for(let k of [-.5,.5])for(let m of [-.5,.5]){
  let [a,b]=point(k,m);bar([a,stilts,b],[a,fall(k,m)+.11,b],.063,pillar)
 }
 let cloth=(i,j)=>[x+i*w,fall(i,j),z+j*d];
 for(let i=-.5;i<.48;i+=.1)for(let j=-.5;j<.48;j+=.1)quad(cloth(i,j),cloth(i+.1,j),cloth(i+.1,j+.1),cloth(i,j+.1),tint)
}
function sunpair(x,z,y=2){for(let i of [-1,1])lounge(x+i*.98,z,-i*5,y);parasol(x,z-1.31,1.66,y)}
function wallJoin(x,y,z,w,d){box(x,y,z,w,.32,d,pillar);box(x,y+.18,z,w-.08,.08,d-.08,teak)}
function stepFront(w,z){for(let j=0;j<3;j++)box(0,1.906-.105*j,z+.21+j*.405,w,.172,.43,cream)}
function railedSideDeck(w,d){
 for(let k of [-1,1]){
 rail(w*k,-d+.3,w*k,d-1.9);
 rail(w*k,-d+.3,2.35*k,-d+.3)
 }
}
function rimGarden(w,z){for(let side of [-1,1]){planter(side*(w*.5-.91),z,.49);planter(side*(w*.5-2.07),z-.45,.34)}}
function makeGuestDeck(s){
 const sea=['D','E1','E2','E3','G'].includes(s.id),l=halfDeck(s),rear=s.d*.5+2,front=frontEdge(s),[pw,pd]=s.pools[0],p=s.d/2+4,main=s.id==='D',spa=s.id==='G',offset=p+pd*.5;
 deck(l*2,front+rear,0,(front-rear)*.5,sea);
 if(sea)railedSideDeck(l-.10,rear);
 if(main){
 room(.0,0,28,15,2,4.27,true,'#ab7046',false);
 box(0,6.27,0,30.7,.29,18.6,eave);
 hip(0,6.58,0,31,19.2,2.12,'#ae784a');
 room(0,-.54,10,4,8.34,2.77,false,'#bd8852')
 }else if(spa){
 yoke(0,-.36,4.36,23.5,12.3,'#b88355',true);
 for(let k of [-1,1]){box(k*7,4.08,-2.2,9.4,4.16,.22,cream);for(let j=-3;j<=3;j++)box(k*7+j*1.2,4.04,-1.94,.28,4.08,.3,pillar)}
 }else room(0,0,s.w,s.d,2,4.18,s.id!=='B',s.id.startsWith('E')?'#b0794d':'#ad7b4f');
 pool(0,offset,pw,pd);sofa(0,p-2.55,main?5.6:4.92);
 let sx=(l+pw/2)/2;
 if(spa){
 for(let i of [-1,1]){
 let xx=-sx+i*.94;box(xx,2.30,offset,1.05,.6,2.44,pillar);box(xx,2.69,offset,1.14,.18,2.59,linen);box(xx,2.815,offset-.83,.86,.09,.54,cream);box(xx,2.79,offset+.69,1.16,.04,.43,'#7bab9a')
 }
 awning(-sx,offset,5.23,4.39,4.03)
 }else sunpair(-sx,offset-.5);
 sunpair(sx,offset-.5);
 if(sea){
 swimsteps(l-1.09,front);net(sx-.53,front+1.24,main?3.91:3.36,2.51);
 }else stepFront(6.74,front);
 rimGarden(l*2,front-1.25)
}
for(let s of data.sites){
 setFrame(s.x,s.z,s.rotation);
 switch(s.id){
 case 'A':{
 const l=halfDeck(s),front=frontEdge(s),rear=12.2;
 deck(2*l,rear+front,0,(front-rear)/2);
 // Two 12 × 15 m upper wings enclose the taller family hall.
 room(0,-.51,20.3,18.7,2,6.37,true,'#ad7448',false,true);
 hip(0,8.47,-.41,22.2,21.2,3.36,'#a8724b');box(0,10.98,-.55,12,1.73,7.42,'#5c5345');hip(0,11.87,-.55,14.44,9.64,1.53,'#b37c48');
 for(let k of [-1,1]){
 let x=k*18.43;
 room(x,-.25,15.1,19.5,2,4.33,false,'#b98754',false,true);
 box(x,6.32,-.25,16.39,.32,21.18,eave);box(x,6.53,-.25,16.2,.14,21.02,'#dec59b');
 room(x,-1,12,15,6.6,3.63,false,'#b67f4d');
 rail(x-8,10,x+8,10,6.61);rail(x+k*8,10,x+k*8,-10.42,6.61);
 sofa(x,8.1,3.13,6.61);planter(x-5.21,9.02,.43,6.61);
 planter(x+5.16,9.02,.43,6.61);
 wallJoin(k*10.56,6.07,0,2.4,20);
 for(let j of [-1,1])sofa(k*12.6+5.7*j,11.46,4.3)
 }
 pool(-7,17,32,6);pool(16,16.5,10,5);
 lounge(-25.44,17.14,6);sunpair(24.55,16.77);planter(-25.8,14,.52);
 for(let x of [-12.2,.2,11.8]){planter(x,12,.39);planter(x+.86,12.12,.29)}
 rimGarden(l*2,20.3);stepFront(15.8,front);break
 }
 case 'C1':case 'C2':case 'B':case 'E1':case 'E2':case 'E3':case 'D':case 'G':makeGuestDeck(s);break;
 case 'F':{
 let front=frontEdge(s),p=s.d/2+4;
 deck(35.8,front+9.5,0,(front-9.5)/2);
 room(0,0,32,15,2,4.02,true,'#996941',false,true);
 box(0,6.217,-.05,34.6,.33,17.82,teak);
 for(let [x0,x1] of [[-17.2,-10.89],[-8.86,13.29],[15.62,17.2]])rail(x0,8.73,x1,8.73,6.39);
 for(let j of [-1,1])rail(17.17*j,8.75,17.17*j,-8.79,6.39);
 rail(-17.17,-8.79,17.17,-8.79,6.39);
 room(0,-1.42,20,12,6.4,3.86,true,'#b47a48');
 sofa(-13.5,-.26,3.7,6.4);planter(-11.81,4.75,.46,6.4);planter(11.8,4.75,.46,6.4);
 for(let i=0;i<19;i++)box(14.44,6.33-i*.216,8.75+i*.33,1.9,.23,.36,teak);
 for(let j of [-1,1]){
  let xx=14.44+j*.9;
  bar([xx,7.47,8.76],[xx,3.3,15.02],.055,eave);
  for(let i=0;i<19;i+=3)bar([xx,6.3-i*.216,8.76+i*.33],[xx,7.42-i*.216,8.76+i*.33],.047,eave)
 }
 pool(0,p+6,22,12);
 shifted(-4.85,0,3.26,0,flume);
 sofa(2.34,9.15,4.2);sofa(-4.05,9.15,3.66);
 sunpair(-14.4,21.67);sunpair(14.6,21.2);stepFront(8,front);
 break
 }
 case 'J':
 deck(23,18,0,0);room(0,0,20,14,2,4.75,true,'#97663f',true,true);
 for(let i of [-1,1]){sofa(4.17*i,3,3.87);box(8*i,4,-4.65,3.8,4,.56,pillar);for(let t=0;t<=5;t++){
 let yh=2.30+.6*t;box(8*i,yh,-4.14,3.77,.076,.59,teak);
 if(t===5)continue;
 for(let k=0;k<23;k++){
 let x=8*i-1.67+k*.149;if((k+t)%13===0)continue;
 const h=.31+.17*(.5+.5*sin(k*4+t*3)),hue=['#58716d','#b26549','#f4d8ac','#c8875e','#35595a','#b4bc9d','#e7ab74'][(k*3+t*5)%7];
 box(x,yh+h/2+.04,-4.05,.136,h,.31,hue);
 box(x,yh+.119,-3.886,.109,.016,.017,linen)
 }
 }}
 break;
 case 'P':
 deck(38,21,0,.3);yoke(0,0,5.16,34,16,'#b68152',true);
 for(let j of [-1,1]){
 bench(j*8.43,1.79,2,7.29);sofa(6*j,6.53,5);
 for(let k=-1;k<=1;k++){
 let x=j*8.43+1.9*k;
 bar([x,5.14,1.79],[x,7.05,1.79],.022,dark);put(bushG,cream,[x,5.08,1.79],[.57,.44,.57])
 }
 }
 box(-1,3.55,-5.2,14,3.1,.66,teak);box(-1,2.59,-3.8,12.8,1.18,1.13,linen);
 for(let i=-6;i<=6;i++){box(-1+i,3.83,-4.71,.146,3.26,.377,pillar)}
 for(let j of [-1,1]){
  box(j*5.1,3.19,-3.8,2.1,.09,1.21,teak);
  for(let i=0;i<3;i++)bar([j*5.1+i*.417-.42,3.21,-3.82],[j*5.1+i*.417-.42,3.39,-3.82],.141,linen)
 }
 
 for(let i=-4;i<=4;i++)bar([1.11*i,2,-2.72],[1.11*i,2.75,-2.72],.266,pillar);
 rimGarden(37,9.58);stepFront(8.4,10.8);break;
 case 'Q':
 deck(21.7,17.55,0,.05,true);yoke(0,0,4.04,18,12,'#b17a46',true);
 sofa(0,-2.6,4.1);for(let k of [-1,1]){
 shifted(k*5.78,0,.05,-k*90,()=>sofa(0,0,4.1));
 rail(10.66*k,-8.5,10.66*k,8.67);planter(8.7*k,7.4,.69);
 rail(10.66*k,-8.5,3.4*k,-8.5)
 }
 bench(0,3.96,2,4.46);swimsteps(5.97,8.78);net(-4.1,10.02,4,2.6);
 break;
 case 'K':
 deck(36,22,0,0);room(-8.74,0,15,17,2,3.62,false,'#94765a');room(8.55,-.37,14,16,2,3.28,false,'#8f7554');break;
 }
}
setFrame();flush();
group=pathGroup;
// Four sheltered landings give the branching gallery a place to pause.
for(let [x,z,rot,r] of [[-95,-21,20,3.46],[54,-31,9,3.37],[98,-6,23,3.02],[-43,87,-14,3.20],[168,13,-22,3.1]]){
 setFrame(x,z,rot);let atSea=coast(x,z)>-8;
 deck(r*2,r*2,0,0,atSea,2.016);
 for(let i of [-1,1])for(let j of [-1,1]){
 let u=i*(r-.23),v=j*(r-.23);
 bar([u,2,v],[u,6.55,v],.129,pillar);
 bar([u,2,v],[u,2.55,v],.195,cream)
 }
 hip(0,6.54,0,2*r+1.18,2*r+1.18,1.6,'#b57b4e')
}
setFrame(-39.7,-39.27,-15);
deck(8.05,3.31,0,0,false,2.016);
sofa(0,-.42,4.77,2.016);planter(-3.24,-.28,.49);planter(3.22,-.28,.46);
for(let i of [-1,1])box(i*3.85,3.82,-1.38,.181,3.62,.181,pillar);
for(let i=-18;i<=18;i++)box(.198*i,3.84,-1.54,.099,3.83,.11,teak,28);
hip(0,5.83,0,9.1,4.92,1.08,'#b07a49');
setFrame();flush();group=world;
function launch(x,z,a,guest=true){
 setFrame(x,z,a);
 // A tapered, flared hull with waterline stripe and a covered helm.
 let cross=[[-5.2,1.31],[-3.55,1.68],[1.68,1.69],[3.05,1.49],[4.3,1.04],[5.45,.28],[5.66,.01]];
 if(!guest)frame.multiply(new T.Matrix4().makeScale(.84,.84,.84));
 let water=(p,j,y)=>[j*p[1]*(y<.08?.77:.89+y*.082),y+max(0,p[0]-2.75)*.082,p[0]];
 for(let i=1;i<cross.length;i++){
 let p=cross[i-1],q=cross[i];
 for(let k of [-1,1]){
 for(let [h,b,c] of [[-.45,.335,'#1d4149'],[.335,.95,guest?'#fffbec':'#405f63'],[.95,1.08,teak]])quad(water(p,k,h),water(q,k,h),water(q,k,b),water(p,k,b),c);
 bar(water(p,k,1.1),water(p,k,1.75),.027,cream);
 bar(water(p,k,1.77),water(q,k,1.77),.031,linen)
 }
 quad(water(p,1,1.078),water(p,-1,1.078),water(q,-1,1.078),water(q,1,1.078),teak)
 }
 box(0,.56,-5.15,2.53,1.12,.15,linen);
 box(0,1.26,-.63,2.69,.53,5.22,linen);
 box(0,1.92,-.84,2.56,1.04,3.90,'#35565f',0,glass);
 for(let i of [-1,1])for(let j of [-1,1])bar([i*1.32,1.36,-.8+j*2.37],[i*1.29,2.67,-.9+j*1.93],.079,linen);
 box(0,2.66,-.82,3.04,.18,4.88,linen);
 box(0,2.80,-.48,1.55,.12,1.63,'#52747b');
 box(0,1.41,2.83,1.92,.37,1.56,linen);box(0,1.67,2.22,1.86,.22,.28,cream);
 box(0,1.23,-4.08,2.37,.27,.64,linen);
 bar([0,2.58,-2.04],[0,3.44,-2.04],.06,linen);
 bar([-.35,3.35,-2.04],[.36,3.35,-2.04],.097,linen);
 for(let i of [-1,1]){bar([i*.61,.13,-5.37],[i*.61,1.02,-5.37],.27,'#334952');for(let zc of [-3.05,-1.06,.94])bar([i*1.77,.37,zc],[i*1.77,1.13,zc],.13,linen)}
 setFrame()
}
function cleat(x,z,y=2){bar([x,y,z],[x,y+.22,z],.133,dark);bar([x,y+.22,z],[x,y+.275,z],.183,teak)}
function board(x,y,z,a,hue){
 shifted(x,y,z,a,()=>{
 put(bushG,linen,[0,.02,0],[.51,.099,2.12]);
 put(bushG,hue,[0,.085,0],[.447,.089,1.94]);
 box(0,.182,-.27,.53,.033,1.43,linen);
 bar([-.29,.18,-1.22],[.27,.18,1.09],.023,pillar);
 put(bushG,dark,[-.30,.192,-1.28],[.12,.032,.26])
 })
}
const clearHull=new T.MeshPhongMaterial({transparent:true,opacity:.41,color:0xc3f3f9,shininess:47,depthWrite:false});
function clearBoat(x,z,a){
 shifted(x,.17,z,a,()=>{
 put(bushG,'#ffffff',[0,0,0],[.58,.246,2.18],null,clearHull);
 const p=t=>[.52*sin(t),.146,2.1*cos(t)];
 for(let i=0;i<22;i++)bar(p(i*TAU/22),p((i+1)*TAU/22),.023,linen);
 for(let i of [-1,1]){box(0,.126,i*.72,.81,.07,.43,'#c88751');bar([-.92,.176,i*.73-.32],[.92,.176,i*.73+.32],.024,linen)}
 })
}
{
 const h=byId.H;setFrame(h.x,h.z,h.rotation);
 deck(23.3,16,0,0);
 yoke(0,-.40,4.1,20,11.5,'#ad8051',false);
 for(let k of [-1,1]){
 box(k*6.15,3.74,-3.55,7.4,3.48,.32,cream);
 for(let j=0;j<5;j++){
 let xc=k*(3.58+j*1.38);
 put(bushG,['#e3bd55','#419799','#bf714a','#6ca48a','#dd9563'][j],[xc,3.76,-2.86],[.434,1.73,.12]);
 box(xc,3.59,-2.77,.51,1.21,.109,linen)
 }
 bar([k*2.82,2.72,-2.53],[k*9.72,2.72,-2.53],.084,pillar);
 }
 for(let i=0;i<4;i++){kayak(-8.55+i*1.47,2.225,4.36,-6,i%2?'#d78149':'#efc660');board(3.73+i*1.46,2.13,4.78,4,i%2?'#78c1bc':'#cf8751')}
}
{
 const s=byId.L;setFrame(s.x,s.z,s.rotation);
 deck(19.68,12.62,0,0,true);
 yoke(0,0,4.55,17,10.09,'#bb8353',true);
 for(let k of [-1,1]){
 shifted(6.82*k,0,0,-k*90,()=>sofa(0,0,5.18));
 for(let j of [-1,1]){planter(7.62*k,4.05*j,.53);rail(9.68*k,j*6.15,2.87*k,j*6.15)}
 rail(k*9.68,-6.07,k*9.68,6.07)
 }
 setFrame();
 for(let j=0;j<10;j++)cleat(-9.25+j*4.27,-128.29);
 for(let x of [-9.81,30.35]){bar([x,0,-127],[x,2.78,-127],.144,pillar);bar([x,2.78,-127],[x,3.12,-127],.136,linen)}
 for(let x of [-2,7])bar([x,2.14,-128.17],[x-.78,1.13,-129.87],.036,linen);
 launch(2.1,-130.88,90);
 setFrame(-63,-126,180);deck(12,6,0,0,true);
 for(let x of [-5,-2,2,5])cleat(x,2.7);launch(-63,-131.1,-90,false)
}
// Water sports run from the east bank. Each motor vessel remains outside the bay.
setFrame(33,30,0);
deck(4.5,4.09,0,0,true);setFrame(26,31,-90);box(0,1.91,0,2.56,.17,.42,teak);
for(let i=0;i<8;i++)box(0,1.891-i*.208,.25+i*.37,2.37,.19,.41,teak);
box(0,.345,4.03,5.77,.33,2.55,teak);box(0,.145,4.03,5.45,.24,2.36,eave);
setFrame();clearBoat(18.17,26.33,-39);clearBoat(11.36,37.33,-76);clearBoat(27.83,22.84,37);
board(10.57,.036,21.2,-29,'#d4814c');board(15.26,.036,16,4,'#a1a952');


{
 let arc=new T.CatmullRomCurve3([[-39,-20],[-21,-10],[-14,5],[-12,22],[-32,37]].map(([x,z])=>new V(x,.145,z)));
 let pts=arc.getSpacedPoints(31);
 pts.forEach((p,i)=>{
 let c=i%2?'#ff813e':linen;
 if(i)bar(pts[i-1].toArray(),p.toArray(),.056,'#f3e4b7');
 put(bushG,c,p.toArray(),[.383,.41,.383])
 })
}
{
 setFrame(17,54,-18);
 box(0,.161,0,9.88,.56,6.88,eave);box(0,.465,0,10,.09,7,'#d1ae82');
 for(let i=0;i<29;i++)box(0,.515,-3.38+i*.242,9.94,.012,.012,teak);
 awning(-2.2,-1.24,3.84,4.98,3.88,'#fff2d9',.52);
 sofa(-2.15,-2.16,3.38,.52);lounge(1.74,-1.17,2,.52);lounge(3.46,-1.17,2,.52);
 for(let j=0;j<4;j++)box(-3.26+j*2.13,.553,2.05,1.91,.052,.73,['#7faaa5','#ce9177','#817d96','#e7c575'][j]);
 bar([4.96,.53,-1.81],[4.96,1.13,-1.81],.053,linen);bar([4.96,.53,-.58],[4.96,1.13,-.58],.053,linen);
 setFrame();clearBoat(11.12,51.62,11);
}
{
 const x=2,z=91,y=groundY(x,z)+.056;
 setFrame(x,z,98);sunpair(0,0,y);setFrame()
}
flush();


// Canopy models have distinct lean, crown and leaf angles and are instanced throughout the garden.
function palmGeo(){
 let geo=new T.BufferGeometry(),xyz=[],rgb=[];
 function facet(a,b,c,t){xyz.push(...a,...b,...c);for(let k=0;k<3;k++)rgb.push(t.r,t.g,t.b)}
 let lean=rng(.06,.28),height=rng(.83,1.08);
 function trunk(f,theta,r){return [lean*f*f+cos(theta)*r,height*f,sin(theta)*r]}
 for(let i=0;i<10;i++){let s=i/10,e=s+.10,r=.023-.009*s,shade=color(i<2?'#775a37':'#a48b5f',rng(.66,1.11));
 for(let j=0;j<6;j++){let a=TAU*j/6,b=a+TAU/6,p=trunk(s,a,r),q=trunk(s,b,r),m=trunk(e,a,r-.0004),n=trunk(e,b,r-.0004);facet(p,m,q,shade);facet(q,m,n,shade)}}
 for(let j=0;j<15;j++){
  let angle=j*2.4+rng(-.2,.2),factor=j/15,len=rng(.40,.55)*(.57+.71*factor),X=cos(angle),Z=sin(angle),elev=.57-.85*factor;
  let tint=color(pick(['#6d933a','#558235','#64943a','#699144','#5d873a','#647939']),rng(.63,1.3)*(1.33-factor*.62));
  const point=(u,k)=>{let b=u*len,off=k*(.05*sin(u*PI)+.006);return[lean+X*b+Z*off,height+len*((.87+elev)*u-1.05*u*u)-abs(off)*.76,Z*b-X*off]};
  for(let i=0;i<6;i++){
   let s=i/6,e=s+1/6;
   for(let k of [-1,1]){let p=point(s,0),q=point(e,0),a=point(s+.02,k),b=point(e-.005,k),t=tint.clone().multiplyScalar(k===-1?.86:1.08);facet(p,q,a,t);facet(q,b,a,t)}
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();return geo
}
const palms=Array.from({length:9},palmGeo),trees=[],shadows=[];
function free(x,z,gap){
 if((x>-163-gap&&x<-120+gap&&z>-66-gap&&z<-23+gap)||(x>-146-gap&&x<-105+gap&&z>=-23-gap&&z<1+gap)||(x>116-gap&&x<150+gap&&z>-57-gap&&z<-22+gap)||(x>-11-gap&&x<2+gap&&z>-29-gap&&z<-10+gap))return false;
 const c=coast(x,z);
 if(c>-8.5-gap)return false;
 if(hypot(x-2,z-91)<5+gap)return false;
 for(let s of data.sites){
  const [u,v]=project(s,x,z),w=halfDeck(s),d=frontEdge(s);
  if(abs(u)<w+gap&&v> -s.d/2-2.4-gap&&v<d+gap)return false;
  if((s.pools.length||['P','L','J','H','Q'].includes(s.id))&&v>0&&v<60&&abs(u)<w*.95+gap)return false
 }
 for(let {segments,width,kind} of groundRoutes)for(let {x:a,z:b} of segments){
   let r=gap+width/2+(kind==='roof'?1.83:.71);
   if(abs(x-a)>r||abs(z-b)>r)continue;
   if((x-a)**2+(z-b)**2<r*r)return false
 }
 return true
}

function palm(x,z,h){
 put(pick(palms),color('#ffffff',rng(.83,1.13)),[x,1.18,z],[h,h,h],new T.Quaternion().setFromAxisAngle(Y,rng(0,TAU)),leaf);trees.push([x,z]);shadows.push([x,z,h*.42])
}
for(let i=0;i<8400&&trees.length<423;i++){
 let x=rng(-173,164),z=rng(-108,109),h=rng(5.3,13.7);
 if(!free(x,z,h*.405)||trees.some(([a,b])=>((x-a)**2+(z-b)**2)<20))continue;
 palm(x,z,h)
}
for(let i=0;i<2000;i++){
 let x=rng(-173,164),z=rng(-109,110),h=rng(.32,1.57);
 if(!free(x,z,h*.94))continue;
 let col=pick(['#436d3d','#609647','#517636','#355d39','#83a74d','#285839','#426635']);
 for(let j=0;j<3;j++){
 let y=h*rng(.54,1.2)*(.75+sin(.17*x+.1*z)*.27);
 put(j===0?bushG:stoneG,color(col,rng(.88,1.16)),[x+rng(-h,h),1.62+y*.39,z+rng(-h,h)],[h*rng(.8,1.4),y,h],new T.Quaternion().setFromAxisAngle(Y,rng(0,TAU)))
 }
 shadows.push([x,z,h*2.1])
}
flush();
const aoMat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 f;void main(){f=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 f;void main(){gl_FragColor=vec4(.07,.16,.035,.46*pow(max(0.,1.-2.*length(f)),1.4));}'});
const ao=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),aoMat,shadows.length);shadows.forEach(([x,z,r],i)=>ao.setMatrixAt(i,new T.Matrix4().makeScale(r,1,r).setPosition(x,1.649,z)));scene.add(ao);


capturing=false;setFrame();group=world;
