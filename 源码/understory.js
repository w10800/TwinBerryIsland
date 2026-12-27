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
 // Grass blades are seeded in metre cells. Crossing a cell never changes the
 // arrangement of the blades already in view.
 const blades=new T.BufferGeometry(),p=[],c=[],idx=[];
 for(let n=0;n<33;n++){
  const a=rng(0,TAU),x=rng(-.302,.302),z=rng(-.302,.302),h=rng(.35,.93),l=rng(.014,.085),w=rng(.007,.015);
  const X=cos(a),Z=sin(a);let tint=color(pick(['#648438','#819245','#88a554','#71803a','#95a357']));
  const u=p.length/3;
  for(let [b,s] of [[-1,0],[1,0],[-.6,.62],[.6,.62],[0,1]]){
   p.push(x+X*l*s*s+Z*w*b,h*s,z+Z*l*s*s-X*w*b);
   let k=.21+.601*s;c.push(tint.r*k,tint.g*k,tint.b*k)
  }
  idx.push(u,u+1,u+2,u+1,u+3,u+2,u+2,u+3,u+4)
 }
 blades.setAttribute('position',new T.Float32BufferAttribute(p,3));blades.setAttribute('color',new T.Float32BufferAttribute(c,3));blades.setIndex(idx);blades.computeVertexNormals();
 const grassM=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 grassM.customProgramCacheKey=()=>'coastal-sward';
 grassM.onBeforeCompile=s=>{
  s.uniforms.lawnTime=waveTime;s.uniforms.shortGrass=fx.quality;
  s.vertexShader='uniform float lawnTime,shortGrass;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 root=instanceMatrix[3].xyz;
   float fall=1.-smoothstep(7.,(shortGrass>.76?17.:10.),distance(root,cameraPosition));
   transformed.y*=fall;
   transformed.x+=position.y*position.y*.032*fall*sin(lawnTime*1.65+.74*root.x+.26*root.z+position.z*6.);
  `);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.086;\n#include <opaque_fragment>')
 };
 const grass=new T.InstancedMesh(blades,grassM,4700);grass.count=0;grass.name='Beach grass';grass.frustumCulled=false;grass.receiveShadow=true;
 grass.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(grass);
 const prev=new V(1e5,0,0),m=new T.Matrix4();let last=-1;
 detailCallbacks.push((camera,q)=>{
  let eye=camera.position;
  grass.visible=q!==0&&!game.inside()&&eye.y<10.6;
  if(!grass.visible){last=-1;return}
  if(last===q&&prev.distanceToSquared(eye)<2.3)return;
  prev.copy(eye);last=q;
  let saved=seed,lim=q===2?36:22,count=0;
  const xx=Math.round(eye.x*2),zz=Math.round(eye.z*2);
  for(let i=-lim;i<=lim;i++)for(let j=-lim;j<=lim;j++){
   if(i*i+j*j>lim*lim)continue;
   let l=xx+i,t=zz+j;
   seed=(Math.imul(l,73856093)^Math.imul(t,19349663))>>>0;
   const x=l*.5+rng(-.189,.189),z=t*.5+rng(-.189,.189);
   let distance=-coast(x,z);
   if(distance<13.88+rng(-.98,1.8)||abs(surfaceAt(x,z)-1.622)>.021)continue;
   let depth=clamp((distance-13)*.26,.24,1.);
   let h=rng(.036,.106)*depth*(.82+.24*sin(x*1.2+z*.83));
   m.makeRotationY(rng(0,TAU)).scale(new V(1.,h,1.)).setPosition(x,1.615,z);
   grass.setMatrixAt(count++,m)
  }
  grass.count=count;grass.instanceMatrix.needsUpdate=true;seed=saved
 });
 seed=initialSeed
})();
