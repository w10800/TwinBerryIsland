// Timber boards use the axes of their host deck. This avoids diagonal grain
// across the many different orientations of the villas.
const flooring=(()=>{
 const mats=[];
 for(let inside=0;inside<2;inside++){
  const m=new T.MeshPhongMaterial({map:inside?mill.inside:mill.outside,shininess:inside?41:25,specular:inside?0x544433:0x473c31,polygonOffset:true,polygonOffsetFactor:-.86,polygonOffsetUnits:-2});
  m.name=inside?'Waxed teak':'Salted boards';
  m.customProgramCacheKey=()=>inside?'teak-in':'teak-out';
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{porous:{value:inside?mill.insideN:mill.outsideN},noiseGrain:{value:lut},tabNight:nightMix});
   const vary='varying vec3 pDeck,axisDeck,tDeck;varying vec2 plank;\n';
   s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    pDeck=(instanceMatrix*vec4(position,1.)).xyz;
    axisDeck=normalize(instanceMatrix[0].xyz);
    tDeck=normalize(instanceMatrix[2].xyz);
    plank=position.xz*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));`);
   s.fragmentShader=vary+'uniform sampler2D porous,noiseGrain;uniform float tabNight;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec2 coords=plank*vec2(${inside?'.22,.295':'.274,.383'});
    float runs=coords.y*13.;
    float row=floor(runs+.46);
    float hash=fract(sin(row*17.83)*7523.832);
    float across=plank.x*.304+hash;
    vec2 vBoard=vec2(coords.x,coords.y);
    vec3 board=texture2D(map,vBoard).rgb;
    vec2 detailN=texture2D(porous,vBoard).rg-.5;
    vec3 foggy=texture2D(noiseGrain,vec2(.11,.35)*plank).rgb;
    float lum=.32*board.r+.53*board.g+.15*board.b;
    float bleach=${inside?'clamp(.43+3.85*lum,.36,1.41)':'clamp(.54+5.02*lum,.28,1.44)'};
    float seamDist=abs(fract(across)-.5);
    float scratch=1.-smoothstep(.0001,.00097+.33*min(.005,fwidth(across)),seamDist);
    float dist=length(pDeck-cameraPosition);
    float pin=1.-smoothstep(.001,.006,abs(seamDist-.011));
    float peg=pin*(1.-smoothstep(.018,.038,abs(abs(fract(runs+.46)-.5)-.303)));
    float lightness=.905+hash*.175+.162*(foggy.r-.52);
    diffuseColor.rgb*=mix(.937,bleach,.868)*lightness*(1.-(.216*scratch+.265*peg)*(1.-smoothstep(8.,25.,dist)));
    diffuseColor.rgb*=${inside?'mix(vec3(1.),vec3(1.05,.987,.912),.54)':'mix(vec3(1.),vec3(1.091,.996,.923),.61)'};
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 grainWorld=axisDeck*detailN.x+tDeck*detailN.y;
    normal=normalize(normal+mat3(viewMatrix)*grainWorld*1.2);
    specularStrength=${inside?'.54':'.333'}+(.35-foggy.g*.44);
   `).replace('#include <opaque_fragment>',`
    vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float grazing=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),4.21);
    float sheen=${inside?'.064':'.029'}*smoothstep(-.11,.24,ray.y)*grazing;
    outgoingLight+=vec3(.92,.966,1.)*sheen*(1.-tabNight*.725)*(.63+.64*foggy.g);
    #include <opaque_fragment>`);
  };
  mats.push(m)
 }
 return (x,y,z,w,d,inside=false,sea=false)=>{
   const c=inside?'#cb9d70':sea?'#c19875':'#d5b38a';
   put(boxG,c,[x,y-.005,z],[w,.01,d],null,mats[inside?1:0])
 }
})();
const thatcher=(()=>{
 let selected=false;
 const pos=[],uv=[],colorV=[],index=[];
 const mat=new T.MeshPhongMaterial({map:mill.reed,normalMap:mill.reedN,vertexColors:true,side:T.DoubleSide,shininess:11,specular:0x16120c});
 mat.name='Reed roof';mat.normalScale.setScalar(.945);
 mat.customProgramCacheKey=()=>'palm-fringe';
 mat.onBeforeCompile=s=>{
  s.uniforms.greenReed={value:lut};
  s.fragmentShader='uniform sampler2D greenReed;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 wind=texture2D(greenReed,vMapUv*vec2(.62,.22)).rgb;
   float uneven=.914+.311*(wind.r-.41)+.183*(wind.g-.51);
   diffuseColor.rgb=clamp(diffuseColor.rgb,vec3(.005),vec3(1.))*uneven*vec3(2.37,1.83,1.47);
  `);
 };
 function point(p,u,v,g){
   let a=new V(...p).applyMatrix4(frame);
   pos.push(a.x,a.y,a.z);uv.push(u,v);
   colorV.push(g,g*.914,g*.84)
 }
 function slope(a,b,u,v){
  let len=hypot(a[0]-b[0],a[2]-b[2]),width=hypot(u[0]-v[0],u[2]-v[2]),shoulder=(len-width)*.5;
  let h=hypot(a[1]-u[1],max(.5,shoulder));
  if(h<1)h=5;
  const x=(U,V,top)=>{
   const span=U*(1-V)+V*.5;
   const A=[0,1,2].map(i=>blend(blend(a[i],b[i],U),blend(u[i],v[i],U),V));
   const variation=.028*sin(span*len*5.32+6.9*V)+.019*sin(span*len*12.62+4*V);
   A[1]+=.249+variation*.62+.091*V*V+top;
   return A
  };
  const blend=(m,n,t)=>m+(n-m)*t;
  const n=Math.ceil(len/.32),steps=Math.ceil(h/.33);
  for(let k=0;k<steps;k++){
   let bottom=k/steps,edge=(k+1.14)/steps;edge=min(edge,1);
   let start=pos.length/3;
   for(let j=0;j<=n;j++){
    let t=j/n;
    for(let m of [bottom,edge]){
     let widthAt=len-2*shoulder*m;
     point(x(t,m,m===bottom?.024:-.019),(t*widthAt+shoulder*m)*.83,m*h*.425,(m===bottom?1.01:.869)*(.95+.06*sin(t*len*.8+k)))
    }
    if(j){let i=start+2*j;index.push(i-2,i-1,i,i,i-1,i+1)}
   }
  }
  // A comb of three-sided bundles in front of the timber fascia. The ends
  // overlap, but their tips are separate so the skyline stays irregular.
  const fringe=Math.ceil(len/.057),s=seed;
  seed=93835+Math.floor(abs(a[0]*113.+b[2]*63.));
  let X=(b[0]-a[0])/len,Z=(b[2]-a[2])/len;
  for(let k=0;k<fringe;k++){
   let t=(k+rng(.1,.98))/fringe;
   let dr=rng(.048,.247)+.054*sin(t*len*3.9),ds=rng(.046,.153);
   let light=rng(.55,1.09);
   let start=pos.length/3;
   for(let q of [0,1]){
    for(let direction of [-1,0,1]){
     let width=direction*(q?.033:.058),p=x(t,0,q?.16*(-1)-dr:.087);
     p[0]+=width*X+Z*(q?ds:-.036)+Z*.021*(1-abs(direction));
     p[2]+=width*Z-X*(q?ds:-.036)-X*.021*(1-abs(direction));
     p[1]+=q*.032*abs(direction);
     point(p,k*.07+direction*.042,q?-.21:.03,(q?.714:1.)*light)
    }
   }
   index.push(start,start+1,start+3,start+3,start+1,start+4,start+1,start+2,start+4,start+4,start+2,start+5)
  }
  seed=s
 }
 function done(){
   if(!index.length)return;
   const g=new T.BufferGeometry();
   for(let [k,v,n] of [['position',pos,3],['color',colorV,3],['uv',uv,2]]){g.setAttribute(k,new T.Float32BufferAttribute(v,n));v.length=0}
   g.setIndex(index);index.length=0;g.computeVertexNormals();
   const o=new T.Mesh(g,mat);o.name='Reed roof';o.castShadow=o.receiveShadow=true;world.add(o)
 }
 return {slope,done,get active(){return selected},choose(v){selected=v}}
})();
