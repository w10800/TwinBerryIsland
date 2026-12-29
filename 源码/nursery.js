// Four scanned fern variants, two full-size terrace plants and a smaller
// ceramic succulent. All use real UV coverage, including gaps between leaves.
const nursery=(()=>{
 const batch=landscapeGroup('常绿植物'),mats={},a=flowers.paint;
 for(let key of ['figpot','figleaves','palmpot','palmleaves','aloe','fern']){
  const tissue=key==='fern'||key.endsWith('leaves');
  const m=mats[key]=new T.MeshPhongMaterial({map:a[key],normalMap:a[key+'N'],
    specular:tissue?0x262a20:0x1d1511,shininess:tissue?23:16,
    // The scanned fronds carry a 21-texel colour bleed under their
    // silhouette. Use the same cut value in the colour and shadow passes.
    side:tissue?T.DoubleSide:T.FrontSide,alphaTest:key.endsWith('leaves')?.421:0});
  m.name='Conservatory '+key;
  m.normalScale.setScalar(tissue?.617:1.13);
  m.customProgramCacheKey=()=>tissue?'garden-tissue103':'garden-pot';
  if(!tissue)continue;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{gardenT:waveTime,gardenSun:fx.dir,gardenDusk:nightMix});
   s.vertexShader='uniform float gardenT;varying vec3 bladePos;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    bladePos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    float flutter=sin(dot(bladePos,vec3(.85,1.45,.79))+gardenT*.91)+.19*cos(7.*position.y+gardenT*2.82);
    transformed.x+=flutter*.012*position.y;
    transformed.z+=.006*cos(gardenT*1.24+bladePos.x)*position.y;`);
   s.fragmentShader='uniform vec3 gardenSun; uniform float gardenDusk; varying vec3 bladePos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    // Transmitted sunlight follows the curved leaf instead of flashing
    // with the tiny specular ridges. Fade the glow indoors and after dusk.
    vec3 wN=inverseTransformDirection(nonPerturbedNormal,viewMatrix);
    vec3 view103=normalize(bladePos-cameraPosition);
    float forward103=pow(max(0.,dot(view103,gardenSun)),2.45);
    float thin103=clamp((diffuseColor.g-.023)*6.,0.,1.);
    float sun103=max(.0,-dot(wN,gardenSun));
    float scatter103=(.156+.39*forward103)*sun103*(.66+.34*thin103);
    vec3 lightThrough=diffuseColor.rgb*vec3(1.087,1.041,.562);
    outgoingLight+=lightThrough*(.106+scatter103)*(1.-.835*gardenDusk);
    #include <opaque_fragment>`)
  }
 }
 // Individual offsets in the fern file are the layout of the source library.
 for(let i=0;i<4;i++)flowers.geo['fern'+i].translate(i%2?-1:0,0,i>1?-1:0);
 function specimen(key,x,y,z,scale,angle,spread=1,hue='#ffffff',worldSpace=false,range=72){
  let m=new T.Matrix4().makeRotationY(angle).scale(new V(scale*spread,scale,scale*spread)).setPosition(x,y,z);
  if(!worldSpace)m.premultiply(frame);
  for(let [part,k] of flowers[key]){
   const leaf=k.endsWith('leaves');
   batch.add(flowers.geo[part],mats[k],m,leaf?hue:0xffffff,0,range,!/dirt/.test(part))
  }
 }
 function pot(x,y,z,r,option=''){
  const p=new V(x,y,z).applyMatrix4(frame),k=abs(sin(p.x*1.767+p.z*2.376+y*.8)),a=9.24*k+z;
  const selected=option||(r>.401&&k<.79||k<.19?'fig':'palm');
  const size=selected==='fig'?r*(3.15+.53*k):r*(3.87+.545*k);
  specimen(selected,x,y,z,size,a,selected==='fig'?1.16:1,k>.61?'#e7f3cc':'#d2eddb')
 }
 function fern(x,y,z,scale,angle,variant=0){
  const mat=new T.Matrix4().makeRotationY(angle).scale(new V(scale,scale*(1.+.19*cos(z)),scale)).setPosition(x,y,z);
  batch.add(flowers.geo['fern'+variant],mats.fern,mat,color('#e2e79c',.64+.43*abs(cos(x*5+z*2))),0,scale>1?48:33,scale>1.1)
 }
 function jungle(){
  let r0=seed;seed=62835;
  for(let i=0;i<128;i++){
   let bath=i%2,x=bath?132:-145,z=bath?-41:-34.45,rx=bath?6.32:8.76,rz=bath?4.86:6.56;
   let a=rng(0,TAU),d=rng(1.102,1.28);
   if(!bath&&a>2.35&&a<3.55||bath&&(a<.434||a>5.86||abs(a-PI*.5)<.27)||!bath&&(a<.49||a>4.15&&a<5.08))continue;
   let px=x+cos(a)*rx*d,pz=z+sin(a)*rz*d;
   fern(px,1.616,pz,rng(.61,2.45),rng(0,TAU),i%4);
  }
  for(let i=0;i<24;i++){
   let k=1;
   let x=-145+k*rng(8.9,11.21),z=rng(-38,-34.8);
   fern(x,1.626,z,rng(1.19,2.55),rng(0,TAU),i%4);
  }
  for(let i=0;i<40;i++)fern(rng(123,140),1.69,rng(-48.51,-46.83),rng(.81,2.36),rng(0,TAU),i%4);
  seed=r0
 }
 return {pot,fern,boxPlant:specimen,jungle,finish:batch.finish}
})();
