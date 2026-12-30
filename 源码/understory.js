// Mixed coastal underplanting and low areas of cut grass near walking paths.
// Stems run continuously from the ground into the leaf. Petals and leaves have
// different light transmission. Placement is tied to the world's planting beds.
(()=>{
 const initialSeed=seed;seed=616830;
 const plantMat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:19,specular:0x23241d});
 plantMat.name='Coccoloba and frangipani';
 plantMat.customProgramCacheKey=()=>'underplant6';
 plantMat.onBeforeCompile=s=>{
  s.uniforms.breezeT=waveTime;s.uniforms.footlight=nightMix;s.uniforms.tissueMap={value:lut};s.uniforms.solar=fx.dir;
  const vary='varying vec2 organ;varying vec3 shoot;varying float age;\n';
  s.vertexShader=vary+'uniform float breezeT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 root=instanceMatrix[3].xyz;float angle=dot(root.xz,vec2(.29,.37));
   organ=uv;age=max(.0,position.y);
   transformed.x+=age*.021*(sin(angle+breezeT*.96)+.27*cos(breezeT*2.42+position.z*12.+angle));
   transformed.z+=age*.013*sin(angle+breezeT*1.46+position.y*4.);
   shoot=(instanceMatrix*vec4(transformed,1.)).xyz;`);
  s.fragmentShader=vary+'uniform sampler2D tissueMap;uniform vec3 solar;uniform float footlight;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float damp=smoothstep(.08,.76,age);
   float isLeaf=step(.0,organ.x);float petal=step(1.25,organ.y);
   vec2 uv=vec2(organ.x,fract(organ.y));
   vec2 veins=texture2D(tissueMap,uv*.247).rg;
   float xleaf=abs(uv.x-.5);
   float mainVein=1.-smoothstep(.004,.025,xleaf);
   float network=sin(64.*(uv.y-.71*xleaf+.77*xleaf*xleaf)+1.5*veins.r);
   network*=1.-smoothstep(.07,.35,fwidth(uv.y));
   diffuseColor.rgb*=.773+veins.g*.333+.078*network*isLeaf;
   diffuseColor.rgb+=vec3(.053,.067,.018)*mainVein*isLeaf*step(.064,uv.y);
   diffuseColor.rgb*=.654+.352*damp;
  `).replace('#include <opaque_fragment>',`
    float lightDot=dot(-normal,mat3(viewMatrix)*solar);
    float scattered=pow(max(0.,dot(normalize(shoot-cameraPosition),solar)),3.);
    outgoingLight+=diffuseColor.rgb*(.15+.29*max(0.,lightDot)+.65*scattered)*vec3(1.23,1.,.477)*(1.-.74*footlight)*isLeaf;
    outgoingLight+=diffuseColor.rgb*petal*.26*(1.-footlight);
    #include <opaque_fragment>`)
 };
 function geomKit(){
  const p=[],ix=[],c=[],uv=[];
  function vert(P,a,b,C,k){
   p.push(...P);uv.push(a,b);c.push(C.r*k,C.g*k,C.b*k);return p.length/3-1
  }
  function branch(A,B,r,C){
   const axis=new V(...B).sub(new V(...A)).normalize(),X=new V(1,0,0).cross(axis).normalize(),Z=X.clone().cross(axis);
   let start=p.length/3;
   for(let k=0;k<5;k++){
    const t=k*TAU/5,v=X.clone().multiplyScalar(cos(t)*r).addScaledVector(Z,sin(t)*r);
    vert(new V(...A).add(v).toArray(),-1,0,C,.67);
    vert(new V(...B).addScaledVector(v,.7).toArray(),-1,0,C,.95);
    let a=start+2*k,b=start+2*((k+1)%5);ix.push(a,a+1,b,b,a+1,b+1)
   }
  }
  function blade(A,angle,len,height,w,arch,twist,C,petal=false){
   const X=cos(angle),Z=sin(angle),bias=rng(-.33,.33),n=petal?5:6;
   const pale=petal?color('#f2b340'):C;
   for(let j=0;j<=n;j++){
    let u=j/n,sweep=u*(1-u)*bias,across=w*pow(sin(PI*u),petal?.62:.71)*(.655+.68*u);
    let col=pale.clone().lerp(C,min(1,2.66*u));
    for(let k of [-1,0,1]){
     const z=sweep*len+k*across;
     const dx=len*u+(petal&&k===0?.035*len*sin(PI*u):0);
     const h=height*u+arch*sin(PI*u)+across*(twist*k-.39*abs(k))+.017*w*k*sin(u*13);
     const P=[A[0]+X*dx-Z*z,A[1]+h,A[2]+Z*dx+X*z];
     const o=vert(P,k*.5+.5,(petal?2.:0)+u,col,(petal?.88:.53)+.49*u+.06*k);
     if(k>=0&&j)ix.push(o-4,o-1,o,o-4,o,o-3)
    }
   }
  }
  function finish(){
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
   g.setIndex(ix);g.computeVertexNormals();return g
  }
  return {branch,blade,finish}
 }
 const batch=landscapeGroup('野生花木');
 const varieties=[];
 for(let k=0;k<5;k++){
  let {branch,blade,finish}=geomKit();
  const bush=k<2,flowers=k===2||k===3;let count=bush?14:flowers?7:9;
  for(let j=0;j<count;j++){
   const angle=j*2.4+rng(-.309,.27),len=rng(.15,bush?.78:.54),y=rng(.52,1.28)*(1.-.37*j/count);
   let origin=[0,0,0],brown=color('#715936');
   for(let i=0;i<3;i++){
    let t=(i+1)/3,q=[len*(t*.78+.22*t*t)*cos(angle),y*t,len*(t*.78+.22*t*t)*sin(angle)];
    branch(origin,q,i===0?.015:.009,brown);origin=q;
    if(i===0&&!bush)continue;
    const leaves=bush?5:flowers?3:2;
    for(let m=0;m<leaves;m++){
      let ang=m*2.399+j*.655+i*.89;
      let colorG=color(pick(k===0?['#436333','#848c36','#5d803b','#709443']:k===1?['#3e6a4a','#477c41','#8c9241']:['#41662f','#547341','#65923d','#8b9e46']),rng(.71,1.09));
      const length=bush?rng(.149,.286):flowers?rng(.17,.31):rng(.49,.84);
      blade(q,ang,length,rng(-.13,.19)+(bush?.01:.103),length*rng(.23,.452),length*.29,rng(-.68,.65),colorG)
    }
   }
   if(flowers){
    for(let i=0;i<(j%3===0?3:1);i++){
      const a=2.399*i+j;
      const tip=[origin[0]+.051*cos(a),origin[1]+.082+.043*sin(j),origin[2]+.05*sin(a)];
      branch(origin,tip,.004,color('#667135'));
      for(let m=0;m<5;m++){
       let t=a+m*TAU/5,C=color(k===2?'#fff6d2':m===0?'#fb9962':'#ed7555');
       blade(tip,t,rng(.049,.083),rng(.022,.041),.022,.013,.48,C,true)
      }
    }
   }
  }
  const g=finish();g.name=bush?'Sea grape':flowers?'Plumeria':'Pandanus';varieties.push(g)
 }
 function plant(x,z,k,s,rot=rng(0,TAU),y=groundY(x,z)){
  let pose=new T.Matrix4().makeRotationY(rot).scale(new V(s*rng(.87,1.17),s*rng(.87,1.18),s)).setPosition(x,y-.018,z);
  batch.add(varieties[k],plantMat,pose,color('#ffffff',rng(.71,1.16)),0,s>1.24?65:44,s>.52)
 }
 function clear(x,z,s){
  if(x> -46-s&&x< -35+s&&z>38.7-s&&z<51.95+s)return false;
  if((x<-85&&z<-20)||(abs(x+53)<10&&abs(z-52)<22))return false;let y=groundY(x,z);return y>1.12&&abs(surfaceAt(x,z)-y)<.09&&!blocked(x,z,y,s*.66)&&!groundRoutes.some(r=>r.segments.some(p=>abs(x-p.x)<s+r.width*.5+.3&&abs(z-p.z)<s+r.width*.5+.3))
 }
 for(let i=0;i<trees.length;i++){
   let [x,z]=trees[i],s=rng(.77,2.26);
   if(groundY(x,z)<1.5||i%2===1||!clear(x+s*.65,z-.32,s*.5))continue;
   plant(x+s*.65,z-.32,i%5,s);
   for(let j=0;j<2;j++){
    let u=x+rng(-1.73,1.52),v=z+rng(-1.45,1.84);
    if(clear(u,v,.56))plant(u,v,j===0?1:3,rng(.32,.92))
   }
 }
 // Interrupted courtyard planting leaves the central view and the entrance open.
 for(let s of data.sites){
  if(!['A','F','B','J','C1','C2','P','H'].includes(s.id))continue;
  const end=frontEdge(s);
  for(let sign of [-1,1]){
    let start=s.id==='A'?8.6:4.77;
    for(let u=start;u<halfDeck(s)+.68;u+=rng(.67,1.23)){
     const [px,pz]=local(s,u*sign,(s.id==='P'?10.82:end)+rng(.59,1.22));
     if(!clear(px,pz,.23))continue;
     const h=rng(.25,.86);
     plant(px,pz,pick([0,1,2,3,4]),h);
     if(rng()>.6)plant(px-.32,pz+.22,0,h*.75);
    }
  }
 }
 for(const [x,z,size,k] of [[11.48,-15.93,1.31,1],[9.56,-15.91,.86,2],[8.71,-16.81,.57,3],[10.71,-15.1,.69,0],[-10.5,-18.7,1.18,4],[-11.63,-21,1.87,1],[39,7.33,.85,3],[124.5,-39.31,1.48,2],[137.87,-45.19,1.26,3],[128.5,-47.26,1.69,0],[-153.91,-31.42,2.34,4],[-136.93,-32.23,1.62,2],[-148.53,-28.52,.692,2],[-151.97,-32.8,1.57,1],[-132.2,-34.86,2.22,1]]){
  plant(x,z,k,size)
 }
 for(let i=0;i<88;i++){
  let x=i<40?rng(123,141):rng(-156,-135),z=i<40?rng(-49.44,-46.8):rng(-38.54,-36.53);
  if(x<0&&x>-149&&x<-141)continue;
  plant(x,z,i%5,rng(.46,2.19))
 }
 batch.finish();
 seed=initialSeed
})();

// Terrain-following ground cover. The old botanicals above keep their exact
// random stream. This sampler uses only integer coordinates and local hashes.
(()=>{
 'use strict';
 const {min,max,floor,abs,sin,cos,sqrt,PI,imul,fround}=Math,tau=2*PI;
 const sat=x=>max(0,min(1,x)),fade=x=>{x=sat(x);return x*x*(3-2*x)};
 function unit(n){
  n=imul(n^(n>>>16),0x7feb352d);n=imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296
 }
 const hash=(x,z,s=0)=>unit(imul(x,0x27d4eb2d)^imul(z,0x165667b1)^s);
 function field(x,z,s){
  const i=floor(x),j=floor(z),a=fade(x-i),b=fade(z-j);
  return (hash(i,j,s)*(1-a)+hash(i+1,j,s)*a)*(1-b)+(hash(i,j+1,s)*(1-a)+hash(i+1,j+1,s)*a)*b
 }
 const root=new T.Group();root.name='双莓岛 · 林缘和草甸';scene.add(root);
 if(typeof mirrorExcluded!=='undefined')mirrorExcluded.push(root);
 // The ground already has a PBR lawn and noise atlas. Preserve all existing
 // terrain, shore, material and lighting hooks. Additional frequencies are
 // sampled from the same two samplers and limited to turf within walking range.
 function grain(){
  if(typeof landMat==='undefined'||!landMat)return;
  const previous=landMat.onBeforeCompile,key=landMat.customProgramCacheKey();
  landMat.customProgramCacheKey=()=>key+'/meadow-fibre-1';
  landMat.onBeforeCompile=function(sh,...rest){
   previous.call(this,sh,...rest);
   const mark='diffuseColor.rgb=mix(sand,turf,grass)';
   if(!sh.fragmentShader.includes('float slope100')||!sh.fragmentShader.includes(mark))return;
   sh.fragmentShader=sh.fragmentShader.replace(mark,`
    float swMeadow=grass*smoothstep(.825,.974,slope100)*(1.-smoothstep(86.,151.,distCam));
    if(swMeadow>.002){
      vec2 swPos=wPos.xz+vec2(.093,-.16)*wPos.y;
      vec3 swFine=texture2D(lawnD,turnV*(swPos*.456)+.057*granule.rg).rgb;
      vec3 swMiddle=texture2D(lawnD,swPos*vec2(-.134,.178)+.134*terrainA.gb).rgb;
      vec3 swZone=texture2D(turbulence,turnV*(swPos*.035)+.117*moss.rg).rgb;
      float swWeave=clamp((swFine.g-.157)*2.23+(swMiddle.r-.123)*1.35,-.33,.35);
      float swBand=smoothstep(.345,.67,swZone.g*.56+swZone.b*.44+granule.r*.121-.06);
      vec3 swGrass=turf*mix(vec3(.812,.924,.947),vec3(1.19,1.067,.948),swBand);
      swGrass*=.942+swWeave*(1.-.49*smoothstep(12.,84.,distCam))+.135*(granule.b-.46);
      turf=mix(turf,swGrass,swMeadow);
    }
    `+mark)
  }
 }
 grain();

 // A single tiny local atlas for the two outer bands. The colour channels
 // contain leaf transmission, dry seed tips and flowers. No scene image is
 // baked in. Transparent space between stems is kept down to the root.
 function meadowAtlas(){
  const canvas=document.createElement('canvas'),size=192;
  canvas.width=size*4;canvas.height=size*2;
  const p=canvas.getContext('2d');let seq=171;
  const rnd=()=>unit(++seq);
  for(let k=0;k<8;k++){
   p.save();p.translate(size*(k%4),size*floor(k/4));
   p.beginPath();p.rect(3,3,size-6,size-5);p.clip();
   const count=64+(k%3)*17;
   for(let j=0;j<count;j++){
    const x=size*(.127+.746*rnd()),bias=(x/size-.5)*2;
    const h=(.39+.57*rnd())*size*(1-.44*bias*bias);
    const lean=(rnd()-.5)*39+22*bias;
    const w=1.36+rnd()*2.31,tip=x+lean,base=size-1,top=base-h;
    const bend=lean*(.05+.35*rnd())+6*(rnd()-.5);
    const red=92+floor(rnd()*150),yellow=(k===3||k===5)&&j%4===0?190:floor(rnd()*46);
    p.fillStyle='rgb('+red+','+yellow+',0)';
    p.beginPath();p.moveTo(x-w,base);
    p.quadraticCurveTo(x+bend-w*.64,base-h*.67,tip,top);
    p.quadraticCurveTo(x+bend+w*.67,base-h*.66,x+w,base);p.closePath();p.fill();
    if(j%19===0&&k>=3){
     p.fillStyle=k>=6?'rgb(250,40,255)':'rgb(194,230,44)';
     for(let t=0;t<5;t++){
      p.beginPath();
      if(k>=6)p.arc(tip+3*cos(t*tau/5),top+3*sin(t*tau/5),2.41,0,tau);
      else p.ellipse(tip+(t%2?2:-2),top+t*3,1.66,4.8,t%2?.56:-.56,0,tau);
      p.fill()
     }
     if(k>=6){p.beginPath();p.arc(tip,top,2.37,0,tau);p.fillStyle='rgb(255,250,0)';p.fill()}
    }
   }
   p.restore()
  }
  const tex=new T.CanvasTexture(canvas);
  tex.name='草束 · 叶脉与穗';tex.anisotropy=2;tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;return tex
 }
 const atlas=meadowAtlas(),clock={value:0};
 // The geometry below has metre-scale horizontal offsets. Grass stems
 // bend from a planted base. The alternate clumps stay fixed in world
 // space as the view moves; no clump rotates to face the camera.
 function tuft(type){
  const g=new T.InstancedBufferGeometry(),p=[],a=[],ids=[];
  function vert(x,y,z,u,v,t){
   p.push(x,y,z);a.push(u,v,t);return p.length/3-1
  }
  if(type==='blade'){
   for(let j=0;j<16;j++){
    const phase=j*2.399963+unit(1203+j)*.398,A=cos(phase),B=sin(phase);
    const r=.038+.167*sqrt(unit(937+j)),u=r*A,v=r*B;
    const theta=phase+.93*(unit(772+j)-.5),ax=cos(theta),az=sin(theta);
    const len=.476+.59*unit(311+j),width=.0031+.0047*unit(717+j);
    const sweep=.024+.128*unit(293+j),t=.674+.51*unit(517+j);
    const n=p.length/3;
    for(const [s,k] of [[0,-1],[0,1],[.565,-.717],[.565,.717],[1,0]]){
     const w=width*k*(1-.21*s),d=sweep*s*s;
     vert(u+ax*d+az*w,len*s,v+az*d-ax*w,s,k,t)
    }
    ids.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4)
   }
  }else if(type==='flower'){
   for(let j=0;j<2;j++){
    const A=cos(j*2.4),B=sin(j*2.4),h=1-.23*j;
    const x=.087*A,z=.087*B,u=x+.066*B,v=z+.066*A;
    for(let k=0;k<2;k++){
     const w=k?.004:0,b=k?0:.004,n=p.length/3;
     vert(x-w,0,z-b,0,0,.54);vert(x+w,0,z+b,0,0,.57);
     vert(u+w,h,v+b,1,0,.95);vert(u-w,h,v-b,1,0,.96);ids.push(n,n+1,n+2,n,n+2,n+3)
    }
    for(let k=0;k<5;k++){
     const a0=k*tau/5+j,dx=cos(a0),dz=sin(a0),n=p.length/3;
     vert(u,h,v,1,0,2);vert(u+.046*dx-.023*dz,h+.043,v+.046*dz+.023*dx,1,0,3);
     vert(u+.063*dx,h+.098,v+.063*dz,1,0,3);
     vert(u+.046*dx+.023*dz,h+.043,v+.046*dz-.023*dx,1,0,3);
     ids.push(n,n+1,n+2,n,n+2,n+3)
    }
    for(let k=0;k<2;k++){
     const n=p.length/3,d=k?1:-1;
     vert(x+.01*B,h*.24,z+.01*A,.24,0,.78);
     vert(x+d*.071*A-.032*B,.41*h,z+d*.071*B+.032*A,.4,-1,.98);
     vert(x+d*.157*A,.446*h,z+d*.157*B,.6,0,1.13);
     vert(x+d*.071*A+.032*B,.41*h,z+d*.071*B-.032*A,.4,1,.76);
     ids.push(n,n+1,n+2,n,n+2,n+3)
    }
   }
  }else if(type==='shadow'){
   for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])vert(x,0,z,x,z,0);
   ids.push(0,1,2,0,2,3)
  }else{
   for(let k=0;k<2;k++){
    const n=p.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
     const dx=(u-.5)*(k?.946:1),angle=k?1.673:.0;
     vert(dx*cos(angle),v,dx*sin(angle),u,v,k)
    }
    ids.push(n,n+1,n+2,n,n+2,n+3)
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('ear',new T.Float32BufferAttribute(a,3));g.setIndex(ids);g.instanceCount=0;
  return g
 }
 function material(type,layer){
  const shadow=type==='shadow',card=type==='tuft'||type==='haze';
  const uniforms={
   ...T.UniformsUtils.clone(T.UniformsLib.fog),
   swClock:clock,swBreeze:waveTime,swDir:fx.dir,swLimits:layer.limits,swAtlas:{value:atlas},
   swNight:nightMix,swDark:typeof midnight9==='undefined'?nightMix:midnight9
  };
  const vs=`
   #include <fog_pars_vertex>
   attribute vec3 ear;
   attribute vec4 swOrigin,swShape,swColor,swMotion;
   uniform vec4 swLimits;
   uniform vec3 swDir;
   uniform float swClock,swBreeze,swDark,swNight;
   varying vec3 vDye;
   varying vec3 vTex;
   void main(){
    vec3 origin=swOrigin.xyz;
    vec3 offset=origin-cameraPosition;
    float dist=length(offset);
    float start=swLimits.x<.001?1.:smoothstep(swLimits.x,swLimits.y,dist);
    float end=1.-smoothstep(swLimits.z,swLimits.w,dist);
    float age=smoothstep(0.,.334,swClock-swMotion.z);
    float growth=start*end*age;
    if(growth<.009){gl_Position=vec4(3.,3.,3.,1.);return;}
    float night=clamp(max(swNight*.68,swDark),0.,1.);
    float dry=swColor.x,shade=swColor.y,seed=swOrigin.w;
    mat2 turn=mat2(swMotion.x,swMotion.y,-swMotion.y,swMotion.x);
    vec2 drift=turn*position.xz*swShape.w;
    float tall=position.y;
    float sink=.009;
    vTex=vec3(0.);
    #ifdef SW_SHADOW
     drift=drift*vec2(.39,.275)-swDir.xz*(swShape.z*.18);
     float opacity=.286*growth*(1.-smoothstep(6.,19.,dist))*(1.-.75*night);
     vTex=vec3(ear.xy,opacity);
     vDye=vec3(.012,.024,.013);
     sink=-.009;
    #else
     float flow=swBreeze*.87+dot(origin.xz,vec2(.386,.296));
     float pulse=sin(flow)*.703+.297*sin(.567*flow+seed*6.28+swBreeze*.346);
     float light=clamp(.41+.71*dot(normalize(vec3(-swShape.x,1.,-swShape.y)),swDir),.42,1.16);
     float t=position.y;
     vec3 fern=mix(vec3(.069,.168,.047),vec3(.185,.302,.079),dry);
     vec3 clover=mix(vec3(.099,.207,.043),vec3(.326,.363,.091),dry);
     vec3 pigment=mix(clover,fern,shade);
     #ifdef SW_CARD
      float variant=swColor.z<6.?mod(swColor.z+ear.z*3.,6.):6.+mod(swColor.z+ear.z,2.);
      vec2 cell=vec2(mod(variant,4.),1.-floor(variant*.25));
      vec2 uv=vec2(mix(ear.x,1.-ear.x,step(.53,seed)),ear.y);
      vTex=vec3((cell+.011+uv*.978)*vec2(.25,.5),growth);
      pigment*=.456+.812*t;
      tall*=mix(.84,1.076,fract(seed*21.+.71*ear.z));
      sink=.016;
     #else
      t=ear.x;
      pigment*=ear.z*(.353+1.173*t)*(.95+.079*ear.y);
      #ifdef SW_FLOWER
       if(ear.z>1.38){
        vec3 petals=seed<.34?vec3(.846,.807,.637):seed<.68?vec3(.977,.613,.09):vec3(.607,.496,.858);
        pigment=mix(vec3(.83,.346,.033),petals,step(2.4,ear.z));
       }
      #else
       pigment+=vec3(.089,.064,.013)*smoothstep(.78,1.,t)*dry;
      #endif
     #endif
     float scatter=pow(max(0.,dot(normalize(offset+vec3(.0001)),swDir)),4.);
     vDye=pigment*(light+scatter*.166*t)*(.798+.32*swMotion.w)*(1.-.304*shade);
     vDye*=mix(vec3(1.),vec3(.159,.217,.321),night);
     vDye*=vec3(1.,1.-.145*swNight,1.-.138*swNight);
     tall*=swShape.z*growth;
    #endif
    vec3 pos=origin+vec3(drift.x,dot(swShape.xy,drift)+tall-sink,drift.y);
    #ifndef SW_SHADOW
     pos.xz+=vec2(.152,.091)*pulse*tall*t;
    #endif
    vec4 mvPosition=viewMatrix*vec4(pos,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`;
  const fs=`
   #include <fog_pars_fragment>
   varying vec3 vTex;
   varying vec3 vDye;
   #ifdef SW_CARD
    uniform sampler2D swAtlas;
    uniform float swNight,swDark;
   #endif
   void main(){
    #ifdef SW_SHADOW
     float u=max(0.,1.-dot(vTex.xy,vTex.xy));
     gl_FragColor=vec4(vDye,u*u*vTex.z);
    #else
     vec3 col=vDye;
     #ifdef SW_CARD
      vec4 stamp=texture2D(swAtlas,vTex.xy);
      if(stamp.a<.30+.245*(1.-vTex.z))discard;
      col*=.731+.524*stamp.r;
      col=mix(col,col*vec3(1.84,1.164,.791),stamp.g*.719);
      vec3 daisies=vec3(.796,.714,.451)*(1.-.746*max(swNight*.67,swDark));
      col=mix(col,daisies,smoothstep(.203,.831,stamp.b));
     #endif
     gl_FragColor=vec4(col,1.);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`;
  const mat=new T.ShaderMaterial({name:'草甸 · '+type,vertexShader:vs,fragmentShader:fs,uniforms,
   side:T.DoubleSide,transparent:shadow,depthWrite:!shadow,fog:true,
   defines:shadow?{SW_SHADOW:1}:card?{SW_CARD:1}:type==='flower'?{SW_FLOWER:1}:{}});
  mat.forceSinglePass=true;
  return mat
 }

 // Index the existing coastal meshes once. Sample the chosen grid itself:
 // province meshes use the NW/SE diagonal and may have been regraded when
 // a road was installed. Discard any spot whose physics and mesh disagree.
 const terrain=new Map(),code=(i,j)=>i*32768+j;
 if(typeof landTiles!=='undefined')for(const o of landTiles.children){
  const g=o.geometry,p=g?.attributes?.position,n=g?.userData?.grid;
  if(!p||!n)continue;
  const x=p.getX(0),z=p.getZ(0),size=Math.round(p.getX(n)-x);
  if(size!==96&&size!==288)continue;
  for(let a=0;a<size;a+=96)for(let b=0;b<size;b+=96)terrain.set(code((x+a)/96,(z+b)/96),o)
 }
 function land(x,z){
  const o=terrain.get(code(floor(x/96),floor(z/96)));
  if(!o)return groundY(x,z);
  const g=o.geometry,n=g.userData.grid,p=g.attributes.position.array;
  const t=n/(p[3*n]-p[0]),u=(x-p[0])*t,v=(z-p[2])*t;
  const i=min(n-1,max(0,floor(u))),j=min(n-1,max(0,floor(v)));
  const a=u-i,b=v-j,k=3*(i+j*(n+1))+1,h=p[k],m=p[k+3*(n+2)];
  return a>b?h*(1-a)+p[k+3]*(a-b)+m*b:h*(1-b)+p[k+3*(n+1)]*(b-a)+m*a
 }
 function elevation(x,z){
  let h=land(x,z);
  const mountain=partial9.massif,orchard=partial9.orchard;
  if(mountain?.contains(x,z))h=max(h,mountain.height(x,z));
  if(orchard?.contains(x,z))h=max(h,orchard.height(x,z));
  if(Ridge.within(x,z))h=max(h,Ridge.height(x,z));
  return h
 }
 // The old promenades include interleaved walkways and underpasses.
 // Index line segments, not just their sampled knots.
 const routes=new Map();
 const links=groundRoutes.slice();
 for(const a of architecture.ramps){
  links.push({width:2*a.r,segments:[a,{x:a.x+a.s*a.l,z:a.z+a.c*a.l}]})
 }
 // A sampled street surface rejects roots directly on the road. Also
 // keep the wind-blown tips off flush paving. Index only the edges at
 // ground level, so grass remains below elevated spans and on the verge.
 if(typeof Canal10!=='undefined')for(const street of Canal10.streets||[]){
  for(const segments of street.verges||[])links.push({segments,roadEdge:true});
  if(street.kind==='shore')for(const side of [-1,1]){
    let edge=[];
    for(const p of street.sections){
      if(p.y>2.24){edge=[];continue}
      edge.push({x:p.x+side*p.half*cos(p.a),z:p.z-side*p.half*sin(p.a)});
      if(edge.length===2)links.push({segments:edge,roadEdge:true})
    }
  }
 }
 for(const p of links){
  const r=p.roadEdge?.021:.5*p.width+.47;
  for(let i=1;i<p.segments.length;i++){
   const a=p.segments[i-1],b=p.segments[i],u=b.x-a.x,v=b.z-a.z;
   const e={x:a.x,z:a.z,u,v,k:1/max(.00001,u*u+v*v),r};
   for(let j=floor((min(a.x,b.x)-r-2)/16);j<=floor((max(a.x,b.x)+r+2)/16);j++)
   for(let l=floor((min(a.z,b.z)-r-2)/16);l<=floor((max(a.z,b.z)+r+2)/16);l++){
    const id=code(j,l);if(!routes.has(id))routes.set(id,[]);routes.get(id).push(e)
   }
  }
 }
 const noList=[];
 function inStreet(q,x,z,r){
  const near=(p,w,d)=>p&&abs(p.x-x)<(p.rx||w)+r&&abs(p.z-z)<(p.rz||d)+r;
  if(near(q.ravine,31,29)||near(q.eastCourt,29,24)||near(q.sideSquare,34,27))return true;
  if(q.mall&&GalleriaPlan10.reserved(q,x,z,r))return true;
  for(const p of q.centres||noList)if(near(p,29,24))return true;
  for(const p of q.circles10||noList)if(abs(x-p.x)<p.wx+r+1.5&&abs(z-p.z)<p.wz+r+1.5)return true;
  for(const p of q.parks||noList)if(near(p,9,9))return true;
  for(const p of q.courts||noList)if(near(p,q.sx*.5,q.sz*.5))return true;
  for(const street of q.streets||noList){
   const u=street.orientation?x:z,v=street.orientation?z:x;
   if(u<street.a-r-2||u>street.b+r+2)continue;
   const axis=street.cross+(street.bend?street.bend(u):0);
   if(abs(v-axis)<=street.width*.5+r+1.44)return true
  }
  return !!partial9.boroughs?.lotAt(x,z,r+1.36)
 }
 function excluded(x,z,r){
    if(partial9.civicLand104?.reserved(x,z,1.33))return true;
  if(partial9.community104?.reserved(x,z,r+.51))return true;
  if(partial9.airportOverlook?.paved(x,z,r))return true;
  if(partial9.pocketVale?.reserved(x,z,r)||partial9.meadowParks?.reserved(x,z,r))return true;
  if(x>1834-r&&x<4870+r&&z> -503-r&&z<108+r)return true;
  if(Arteries10.distance(x,z)<r+.52||CoastLink100.reserved(x,z,r+.57)||
     partial9.roads?.distance(x,z)<r+.59||TownWays10.reserved(x,z,r+.63)||
     partial9.flyover?.reserved(x,z,r+.71)||partial9.passRoad?.reserved(x,z,r+.67))return true;
  if(partial9.walk100?.reserved(x,z,r+.35)||partial9.footbridge?.reserved(x,z,r+.49)||
     partial9.groves?.reserve(x,z,r)||partial9.jadeWest?.reserved(x,z,r+.33)||
     partial9.karst10?.reserved(x,z,r+.9)||Province.star10?.reserve(x,z,r+.5))return true;
  if(partial9.pearlBanks?.reserved(x,z,r+.51)||partial9.estuaryTown?.reserved(x,z,r+.54)||
     partial9.flowerAxis?.reserved(x,z,r+.4)||partial9.tideLandings?.reserved(x,z,r+.58)||
     partial9.pearlParks?.reserved(x,z,r+.52)||partial9.pearlCruise?.reserved(x,z,r+.62))return true;
  for(const e of routes.get(code(floor(x/16),floor(z/16)))||noList){
   const u=x-e.x,v=z-e.z,t=sat((u*e.u+v*e.v)*e.k);
   if((u-t*e.u)**2+(v-t*e.v)**2<=(e.r+r)**2)return true
  }
  if(Ridge.within(x,z)&&Ridge.protectedArea(x,z,r))return true;
  const mt=partial9.massif;
  if(mt?.contains(x,z)&&!mt.unrestricted(x,z,r))return true;
  const q=partial9.boroughs?.districtAt(x,z,r+1.5);
  return q&&inStreet(q,x,z,r)
 }
 function sealed(x,z,h,r){
  const key=locKey(x,z);
  for(const b of walls.get(key)||noList)if(b.top>=h-.166&&hit(b,x,z,r))return true;
  for(const b of floors.get(key)||noList)if(b.top>=h-.166&&hit(b,x,z,r))return true;
  if(Skins10.support(x,z,1e4,r,-100)>h-.166)return true;
  if((partial9.lavaLedges?.height(x,z)??-100)>h-.14||stoneTop(x,z,min(.231,r))>h-.108)return true;
  // A material surface can be registered without a collision box. Include
  // even flush ones, which cannot be distinguished by a height delta.
  for(let i=surfaces.length-1;i>=0;i--)if(Number.isFinite(surfaces[i](x,z,h)))return true;
  if(Cladding.top(x,z,h)>h+.012)return true;
  const natural=max(groundY(x,z),Ridge.height(x,z),partial9.massif?.height(x,z)??-100,partial9.orchard?.height(x,z)??-100);
  if(abs(natural-h)>.038)return true;
  return false
 }
 // Local canopy variation uses the very same origin survey as the trees.
 // A 16 m neighbourhood is read once, not once per blade. Trees on the
 // central beach are covered separately by the legacy planting list.
 const canopy=new Map(),heritage=new Map();
 for(const t of trees){
  const id=code(floor(t[0]/16),floor(t[1]/16));
  if(!heritage.has(id))heritage.set(id,[]);
  heritage.get(id).push(t)
 }
 function grove(i,j){
  const key=code(i,j);
  if(canopy.has(key))return canopy.get(key);
  const list=[],x0=i*16+8,z0=j*16+8;
  const add=(x,y,z,h)=>list.push(x,z,min(7.5,.297*h),.021*h);
  partial9.trees100?.forTrees(x0,z0,20,add);
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
   const old=heritage.get(code(a,b));if(!old)continue;
   for(const t of old)add(t[0],0,t[1],min(16,max(4,t[2]||7)))
  }
  if(canopy.size>=392)canopy.delete(canopy.keys().next().value);
  canopy.set(key,list);return list
 }
 // Instance rows are packed in the active prefix. Removing one row costs
 // one copy; the moved row retains its seed, slope, timestamp and placement.
 const stride=16;
 const domains=new Map(),hands=[[1,0],[-1,0],[0,1],[0,-1]];
 function domain(r){
  if(domains.has(r))return domains.get(r);
  const all=[],enter=hands.map(()=>[]),leave=hands.map(()=>[]),inside=(x,z)=>x*x+z*z<=r*r;
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   if(!inside(i,j))continue;
   const d=code(i,j);all.push(d);
   for(let k=0;k<4;k++){
    const [u,v]=hands[k];
    if(!inside(i+u,j+v))enter[k].push(d);
    if(!inside(i-u,j-v))leave[k].push(d)
   }
  }
  const rank=d=>{const i=Math.round(d/32768);return i*i+(d-i*32768)**2};
  all.sort((a,b)=>rank(a)-rank(b));
  const disk={all,enter,leave};domains.set(r,disk);return disk
 }
 function create(type,span,side,radii,limits,pad,seed){
  const N=side*side,cap=domain(radii[2]).all.length*N;
  const raw=new Float32Array(cap*stride),buffer=new T.InstancedInterleavedBuffer(raw,stride,1);
  buffer.setUsage(T.DynamicDrawUsage);
  const owners=new Array(cap),where=new Uint8Array(cap),pages=new Map();
  const layer={type,span,radii,N,pad,raw,buffer,owners,where,pages,n:0,cap,seed,limits:{value:new T.Vector4()},
   range:limits,batches:[],queue:[],next:0,count:0,dirtyFrom:cap,dirtyTo:0,cur:null,disk:null,ix:0,iz:0,active:false};
  function append(kind){
   const g=tuft(kind);
   for(const [j,attr] of ['swOrigin','swShape','swColor','swMotion'].entries())
     g.setAttribute(attr,new T.InterleavedBufferAttribute(buffer,4,j*4));
   const o=new T.Mesh(g,material(kind,layer));o.name='草甸 · '+kind+' / '+type;
   o.frustumCulled=false;o.visible=false;o.castShadow=o.receiveShadow=false;o.userData.keepFloats=true;
   if(kind==='shadow')o.renderOrder=-1;
   root.add(o);layer.batches.push(o);layer.count+=g.index.count/3
  }
  append(type);if(type==='blade'||type==='tuft')append('shadow');
  layer.sample=(page,j)=>{
   const a=j%side,b=floor(j/side),I=page.i*side+a,J=page.j*side+b;
   const h=imul(I,73856093)^imul(J,19349663)^seed;
   // Quantize before height sampling, especially on the northern island.
   const x=fround((I+.046+.908*unit(h^73281))*span/side);
   const z=fround((J+.046+.908*unit(h^93321))*span/side);
   const patch=field(x*.119,z*.119,1133),stripe=field(.421*x+.123*z,.261*z-.138*x,379);
   const fertile=sat(patch*.747+stripe*.474-.102);
   const blossom=fade((field(x*.172+64.2,z*.172-18.5,4444)-.523)*4.62);
   const flower=type==='flower',near=type==='blade',broad=type==='haze';
   if(unit(h^51971)>(flower?.016+blossom*.722:near?.743+.371*fertile:.367+.847*fertile))return;
   const shore=-coast(x,z);
   if(shore<13.82+pad||!inLagoon(x,z))return;
   if(excluded(x,z,pad))return;
   const y=elevation(x,z);
   if(!Number.isFinite(y)||y<1.315||sealed(x,z,y,pad))return;
   const size=.278*pad+.097;
   const L=elevation(x-size,z),R=elevation(x+size,z),B=elevation(x,z-size),A=elevation(x,z+size);
   const gx=(R-L)/(2*size),gz=(A-B)/(2*size),grade=gx*gx+gz*gz;
   if(!Number.isFinite(grade)||grade>.49||abs(L+R-2*y)+abs(A+B-2*y)>.068)return;
   const slope=1-fade((grade-.074)/.408);
   if(unit(h^7716)>slope*(1-.76*fade((y-304)/221)))return;
   let shade=0;
   if(!page.trees)page.trees=grove(floor(x/16),floor(z/16));
   const copses=page.trees;
   for(let j=0;j<copses.length;j+=4){
    const r=(x-copses[j])**2+(z-copses[j+1])**2;
    if(r<(copses[j+3]+.164)**2)return;
    shade=max(shade,1-r/(copses[j+2]*copses[j+2]+.01))
   }
   const wind=unit(h^332561),angle=unit(h^91361)*tau;
   const low=1-fade((y-1.6)/72),coastal=.51+.49*fade((shore-14)/13.6);
   const woodland=sat(shade*.83+page.woods*.38);
   const golden=sat(.312*low+.59*page.dry+.327*stripe-.372*woodland-.125);
   const growth=(.678+.62*fertile)*coastal*(.75+.25*slope)*(1-.21*woodland);
   const height=(near?.156+.173*wind:flower?.229+.195*wind:broad?.34+.353*wind:.241+.227*wind)*growth;
   const scale=near?.821+.333*unit(h^2467):flower?.81+.247*wind:broad?1.017+.614*wind:.695+.384*wind;
   const c=cos(angle),s=sin(angle);
   // Reject a tuft spanning a ridge or a mesh seam, even if its centre
   // is perfectly plantable. The shader uses this same tilted root plane.
   const extent=scale*(near?.26:flower?.217:.5),dx=c*extent,dz=s*extent;
   const e1=gx*dx+gz*dz,e2=-gx*dz+gz*dx;
   const tolerance=near?.018:flower?.017:.029;
   if(abs(elevation(x+dx,z+dz)-y-e1)>tolerance||abs(elevation(x-dx,z-dz)-y+e1)>tolerance||
      abs(elevation(x-dz,z+dx)-y-e2)>tolerance||abs(elevation(x+dz,z-dx)-y+e2)>tolerance)return;
   const idx=layer.n++,off=idx*stride;
   owners[idx]=page;where[idx]=page.ids.length;page.ids.push(idx);
   raw[off]=x;raw[off+1]=y;raw[off+2]=z;raw[off+3]=unit(h^79831);
   raw[off+4]=gx;raw[off+5]=gz;raw[off+6]=height;raw[off+7]=scale;
   raw[off+8]=golden;raw[off+9]=woodland;
   raw[off+10]=unit(h^13387)<.178*blossom?6+floor(unit(h^87)*2):floor(unit(h^754)*6);
   raw[off+11]=blossom;
   raw[off+12]=c;raw[off+13]=s;raw[off+14]=clock.value;raw[off+15]=stripe;
   layer.dirtyFrom=min(layer.dirtyFrom,idx);layer.dirtyTo=idx+1
  };
  return layer
 }
 const layers=[
  create('blade',2,5,[3,5,6],[[0,0,2.61,4.46],[0,0,5.21,8.42],[0,0,6.17,10.43]],.566,0x203091),
  create('tuft',4,5,[6,8,11],[[1.17,3.93,13,20.94],[1.61,6.67,18.1,29],[2.49,8.88,26.64,40.97]],.793,0x239834),
  create('haze',4,3,[11,17,22],[[8,14,25,40.9],[11,20,42,64.8],[15.14,26.2,58.48,84.99]],1.054,0x52136),
  create('flower',4,2,[3,4,6],[[0,0,6,9.06],[0,0,8,13],[0,0,12.38,21]],.364,0x74a091)
 ];
 function reset(l){
  l.pages.clear();l.n=l.next=l.queue.length=0;l.disk=l.cur=null;
  l.dirtyFrom=l.cap;l.dirtyTo=0
 }
 function erase(l,key){
  const page=l.pages.get(key);if(!page)return;
  if(page===l.cur)l.cur=null;
  const ids=page.ids;
  while(ids.length){
   const row=ids.pop(),last=--l.n;
   if(row!==last){
    l.raw.copyWithin(row*stride,last*stride,last*stride+stride);
    const other=l.owners[last],i=l.where[last];other.ids[i]=row;
    l.owners[row]=other;l.where[row]=i;
    l.dirtyFrom=min(l.dirtyFrom,row);l.dirtyTo=max(l.dirtyTo,row+1)
   }
   l.owners[last]=null
  }
  l.pages.delete(key)
 }
 function queueDisk(l,d,centre){
  l.queue.length=l.next=0;
  for(const offset of d.all)l.queue.push(centre+offset)
 }
 function follow(l,eye,q){
  const i=floor(eye.x/l.span),j=floor(eye.z/l.span),r=l.radii[q];
  if(l.disk&&l.ix===i&&l.iz===j&&l.radius===r)return;
  const grid=domain(r);l.limits.value.fromArray(l.range[q]);
  if(l.disk&&grid!==l.disk&&abs(i-l.ix)+abs(j-l.iz)<=4){
   // Re-use overlap when adaptive quality changes. A one-frame full-quality
   // still should not replace an already populated foreground with a cold ring.
   if(r<l.radius)for(const d of l.disk.all){
    const x=Math.round(d/32768),z=d-x*32768;
    if(x*x+z*z>r*r)erase(l,code(l.ix,l.iz)+d)
   }
   l.disk=grid;l.radius=r;queueDisk(l,grid,code(l.ix,l.iz))
  }
  if(l.disk!==grid||abs(i-l.ix)+abs(j-l.iz)>4){
   reset(l);l.disk=grid;l.ix=i;l.iz=j;l.radius=r;
   queueDisk(l,grid,code(i,j));return
  }
  // Advancing one cell touches just the two thin crescents of a disk.
  // Even a diagonal step never iterates the set of resident cells.
  while(i!==l.ix||j!==l.iz){
   const dir=i>l.ix?0:i<l.ix?1:j>l.iz?2:3;
   let centre=code(l.ix,l.iz);
   for(const offset of grid.leave[dir])erase(l,centre+offset);
   l.ix+=hands[dir][0];l.iz+=hands[dir][1];centre=code(l.ix,l.iz);
   for(const offset of grid.enter[dir])l.queue.push(centre+offset)
  }
  if(l.next===l.queue.length)l.queue.length=l.next=0;
  else if(l.next>192&&l.next*2>l.queue.length){l.queue=l.queue.slice(l.next);l.next=0}
  if(l.queue.length-l.next>grid.all.length*2)queueDisk(l,grid,code(i,j))
 }
 function step(l){
  if(!l.cur){
   let stale=0;
   while(l.next<l.queue.length){
    const key=l.queue[l.next++],i=Math.round(key/32768),j=key-32768*i;
    if(l.pages.has(key)||(i-l.ix)**2+(j-l.iz)**2>l.radius*l.radius){
     if(++stale>=16)return true;continue
    }
    const x=(i+.5)*l.span,z=(j+.5)*l.span;
    const page={i,j,ids:[],next:0,trees:null,woods:field(x*.027,z*.027,157),dry:field(x*.055,z*.055,79)};
    l.pages.set(key,page);
    l.cur=page;break
   }
   if(!l.cur)return false
  }
  const work=l.cur,stop=min(work.next+7,l.N);
  while(work.next<stop)l.sample(work,work.next++);
  if(stop===l.N)l.cur=null;
  return true
 }
 function publish(l){
  const n=l.n;
  for(const mesh of l.batches){mesh.visible=n>0;mesh.geometry.instanceCount=n}
  if(n>0&&l.dirtyFrom<min(n,l.dirtyTo)){
   const attr=l.buffer;
   // If a draw was skipped, retain its dirty prefix for the next upload.
   const first=attr.updateRanges?.[0],lo=first?min(first.start,l.dirtyFrom*stride):l.dirtyFrom*stride;
   let hi=min(n,l.dirtyTo)*stride;
   if(first)hi=max(hi,first.start+first.count);
   attr.clearUpdateRanges?.();attr.addUpdateRange?.(lo,hi-lo);attr.needsUpdate=true
  }
  l.dirtyFrom=l.cap;l.dirtyTo=0;
  if(!l.cur&&l.next===l.queue.length)l.queue.length=l.next=0
 }
 const order=[0,1,2,0,3,1,2,0,1,2,1,2];
 let cursor=0,hidden=true,quality=-1,lastPlan,lastVersion,checks=0,ms=0;
 const now=()=>performance.now();
 function invalidate(){
  for(const l of layers){reset(l);publish(l)}
  canopy.clear();hidden=true;root.visible=false
 }
 function update(camera,q=2,still=false){
  const begin=now(),eye=camera.position;clock.value=begin*.001;checks=0;
  q=q<=0?0:q===1?1:2;
  if(still&&quality>=0&&!hidden)q=quality;else quality=q;
  const parks=partial9.meadowParks;
  if(lastPlan!==parks||lastVersion!==parks?.revision){invalidate();lastPlan=parks;lastVersion=parks?.revision}
  const clearance=eye.y-elevation(eye.x,eye.z);
  if(game.inside()||clearance>118||clearance< -1.13||!inLagoon(eye.x,eye.z)){
   if(!hidden)invalidate();ms=now()-begin;return
  }
  hidden=false;root.visible=true;
  let waiting=false;
  for(const l of layers){
   follow(l,eye,q);
   if(l.cur||l.next<l.queue.length)waiting=true
  }
  if(waiting){
   const deadline=begin+(q===2?1.42:q===1?1.03:.76);
   const maxSteps=q===2?126:q===1?88:55;
   let idle=0;
   while(checks<maxSteps&&idle<order.length&&now()<deadline){
    const l=layers[order[cursor]];
    cursor=(cursor+1)%order.length;
    if(step(l)){checks++;idle=0}else idle++
   }
  }
  for(const l of layers)publish(l);
  ms=now()-begin
 }
 function stats(){
  const detail=layers.map(l=>({type:l.type,count:l.n,capacity:l.cap,faces:l.n*l.count,submitted:l.pages.size,
    waiting:l.queue.length-l.next+Number(!!l.cur),maxFaces:l.cap*l.count,range:l.limits.value.toArray()}));
  return {visible:root.visible,faces:detail.reduce((n,d)=>n+d.faces,0),budget:detail.reduce((n,d)=>n+d.maxFaces,0),
    ms,checks,waiting:detail.reduce((n,d)=>n+d.waiting,0),detail}
 }
 // Allow a new survey or a changed reservation to discard old roots without
 // restarting the world. The camera stream owns no collision or action state.
 root.visible=false;
 partial9.sward10={root,stats,invalidate,update};
 detailCallbacks.push(update)
})();
