// Coastal planting — fronds use a hand-shaped procedural cutout with a second atlas region for bark.
const trees=[],shadows=[],palms=[],pinnate=[];
const archipelagoPlants=(()=>{
 const oldSeed=seed;seed=22714;
 const texture=document.createElement('canvas');texture.width=1024;texture.height=1024;
 const c=texture.getContext('2d');
 const fill=(v)=>'rgb('+v+','+v+','+v+')';
 c.fillStyle='#a48459';c.fillRect(0,0,1024,230);
 for(let j=0;j<22;j++){
  let x=0,y=j*10.6,g=c.createLinearGradient(0,y,0,y+10.6);
  g.addColorStop(0,'#675341');g.addColorStop(.17,'#d5bf9d');g.addColorStop(.56,'#b3997a');g.addColorStop(.93,'#8f795d');g.addColorStop(1,'#564835');
  c.fillStyle=g;c.fillRect(0,y,1024,11);
 }
 for(let i=0;i<19000;i++){c.fillStyle=rng(0,1)<.55?'#4b331f30':'#f4d7aa57';c.fillRect(rng(0,1024),rng(0,222),rng(.5,11),rng(.4,3.4))}
 const ym=625;
 for(let side of [-1,1]){
 for(let i=0;i<52;i++){
  const u=i/52,x=13+u*956+rng(-3,3),span=pow(sin((u*.917+.063)*PI),.64);
  let forward=rng(28,74)+112*u,edge=rng(.81,1)*span*side*358;
  if(rng(0,1)<.082)edge*=.56;
  let X=min(x+forward,1016),Y=ym+edge,W=(1-u*.13)*rng(14,24);
  c.fillStyle=fill(Math.floor(rng(162,255)));c.beginPath();c.moveTo(x-W*.5,ym);
  c.quadraticCurveTo(x+forward*.01,Y-edge*.38,X,Y);
  c.quadraticCurveTo(x+W+forward*.04,Y-edge*.47,x+W*.64,ym);c.fill();
  c.strokeStyle='#40542199';c.lineWidth=1.75;c.beginPath();c.moveTo(x,ym);c.quadraticCurveTo(x+W*.32,Y-edge*.39,X,Y);c.stroke();
 }}
 c.fillStyle='#d0b473';c.beginPath();c.moveTo(0,ym-12);c.lineTo(1024,ym);c.lineTo(0,ym+12);c.fill();
 const map=new T.CanvasTexture(texture);map.flipY=false;map.anisotropy=min(4,ren.capabilities.getMaxAnisotropy());
 leaf.map=map;leaf.alphaTest=.39;leaf.shadowSide=T.DoubleSide;leaf.flatShading=false;
 const barkSet=typeof islandTextures!=='undefined'&&islandTextures.bark?islandTextures:null;
 // Local UVs follow the midrib, not the largely empty margins of the
 // scanned potted-palm atlas. One shared mip chain carries pigment,
 // two slopes of the embossed vein network, and tissue translucence.
 const nLeaf=384,lamina=new Uint8Array(nLeaf*nLeaf*4);
 for(let y=0;y<nLeaf;y++)for(let x=0;x<nLeaf;x++){
  const i=(x+nLeaf*y)*4,u=(x+.5)/nLeaf,v=abs(2*(y+.5)/nLeaf-1),side=y<nLeaf*.5?-1:1;
  const axis=u-.117*v-.079*v*v+.011*sin(18*u+side*3.4)*v;
  const a=87*axis+.63*side+.74*sin(31*axis),b=431*axis+2.38*sin(79*axis);
  const wave=.5+.5*cos(a),vein=pow(wave,7),rib=Math.exp(-v*max(26,u*61));
  const speckle=.029*sin(96*x+sin(17.44*y))+.013*sin(472.1*x+334.8*y);
  const margin=v*v*v*v,flow=sin(a)*(.26+vein)+.094*sin(b);
  const pigment=.697+.117*wave+.023*cos(b)+speckle-.05*margin+.062*u;
  lamina[i]=Math.round(255*pigment);
  lamina[i+1]=Math.round(128+68*flow);
  lamina[i+2]=Math.round(128-side*(94*rib+(17+13*v)*flow));
  lamina[i+3]=Math.round(255*min(1,rib+.247*vein+.066*margin));
 }
 const tissue=new T.DataTexture(lamina,nLeaf,nLeaf);tissue.minFilter=T.LinearMipMapLinearFilter;
 tissue.magFilter=T.LinearFilter;tissue.generateMipmaps=true;tissue.needsUpdate=true;
 const shrub=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 function wind(m,type){
  m.customProgramCacheKey=()=>type+(type==='broadleaf'?'/lamina103':'v6');
  m.onBeforeCompile=sh=>{
   const coconut=type.startsWith('coconut');
   Object.assign(sh.uniforms,{timeFronds:waveTime,treeDusk:nightMix,sunToward:fx.dir,isleGrain:{value:lut},tissue:{value:tissue}});
   if(barkSet){sh.uniforms.barkTile={value:barkSet.bark};sh.uniforms.barkNor={value:barkSet.barkN||lut}}
   const vary='varying vec2 botanical;varying vec3 folP;varying vec3 folN;\n';
   sh.vertexShader='uniform float timeFronds;\n'+vary+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   botanical=uv;
   #ifdef USE_INSTANCING
   vec3 base=instanceMatrix[3].xyz;
   float phase=dot(base.xz,vec2(.263,.374));
   float bend=sin(timeFronds*1.16+phase)+.53*sin(2.15*timeFronds+phase*.65+position.z*9.);
   ${coconut?`float spread=smoothstep(.43,.97,position.y);
      transformed.x+=spread*.010*bend;
      transformed.z+=spread*.006*sin(phase*.6+.72*timeFronds);
      transformed.y+=step(.235,uv.y)*spread*.015*sin(position.x*15.+phase+timeFronds*2.6)*uv.x;`:`transformed.x+=.024*max(0.,position.y)*bend;
      transformed.z+=.013*max(0.,position.y)*sin(timeFronds*1.72+phase+position.y*2.7);`}
   folP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
   #else
   // Sheltered hotel plants are batched in local coordinates. Keep the
   // blade bases fixed to the pots, even high on a balcony.
   folP=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif
   folN=inverseTransformDirection(transformedNormal,viewMatrix);
   `);
   sh.fragmentShader=vary+'uniform float treeDusk;uniform vec3 sunToward;uniform sampler2D isleGrain,tissue;'+(barkSet?'uniform sampler2D barkTile,barkNor;':'')+'\n'+sh.fragmentShader;
   sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float leafMask=${coconut?'step(.22,botanical.y)':'step(.0001,botanical.x)'};
   vec2 baseUv=folP.xz*.055+folP.y*.034;
   float sieve=texture2D(isleGrain,baseUv).r;
   ${coconut?`
    if(leafMask<.5) {
      vec2 trunkUV=vec2(botanical.x,botanical.y*26.);
      vec3 noise=texture2D(isleGrain,trunkUV*.81).rgb;
      float ring=fract(folP.y*9.2+.57*noise.g+.47*sin(folP.y*3.8+folP.x*2.5));
      float crack=smoothstep(.01,.12,ring);
      float ridge=1.-smoothstep(.11,.29,abs(ring-.23));
      float wet=1.-smoothstep(.85,2.08,folP.y);
      diffuseColor.rgb*=(.44+.39*crack+.29*ridge+.47*(noise.b-.45))*(1.-.42*wet);
      ${barkSet?`
         vec3 outer=texture2D(barkTile,trunkUV).rgb;
         vec2 rill=texture2D(barkNor,trunkUV).rg-.5;
         diffuseColor.rgb*=mix(vec3(1.),clamp(outer*4.9+.28+dot(rill,vec2(1.,.5)),.34,1.68),.61);`:''}
    }else diffuseColor.rgb*=.86+sieve*.14;
   `:`
    // Gradients remain defined at leaf/flower boundaries. Filtered
    // relief fades to neutral automatically on distant, thin blades.
    vec4 cells103=texture2D(tissue,botanical);
    vec2 slope103=(cells103.gb-vec2(128./255.))*.49*leafMask;
    float rib103=cells103.a*leafMask;
    vec3 tint103=vec3(1.282,1.244,1.087)*cells103.r*(1.+.26*(sieve-.4));
    diffuseColor.rgb*=mix(vec3(1.),tint103,leafMask);
    diffuseColor.rgb+=rib103*(diffuseColor.rgb*vec3(.35,.24,.09)+vec3(.043,.045,.009));
   `}
   `);
   if(!coconut)sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     // Resolve the micro-slopes along the local veins, so a camera
     // turn cannot make a specular highlight move to another edge.
     vec3 px103=dFdx(-vViewPosition),py103=dFdy(-vViewPosition);
     vec3 dx103=cross(py103,normal),dy103=cross(normal,px103);
     vec2 ux103=dFdx(botanical),uy103=dFdy(botanical);
     vec3 U103=dx103*ux103.x+dy103*uy103.x,V103=dx103*ux103.y+dy103*uy103.y;
     float norm103=inversesqrt(max(max(dot(U103,U103),dot(V103,V103)),1.e-14));
     normal=normalize(normal+(U103*slope103.x+V103*slope103.y)*norm103);`);
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eyeF=normalize(cameraPosition-folP);
    float edgeGlow=.27+.73*pow(max(0.,1.-abs(dot(eyeF,normalize(folN)))),2.);
    float forward=pow(max(.0,dot(-eyeF,sunToward)),4.);
    vec3 Lsun=mat3(viewMatrix)*sunToward;
    float litBack=max(.0,dot(-normal,Lsun));
    float transparency=(.135*litBack+.49*forward)*(.51+edgeGlow);
    ${coconut?'':`
    transparency=(.236*litBack+.35*forward)*(.58+.52*edgeGlow)*(1.-.45*rib103);
    outgoingLight+=diffuseColor.rgb*vec3(.075,.093,.052)*leafMask*(1.-.67*treeDusk);
    `}
    outgoingLight+=diffuseColor.rgb*vec3(1.46,1.22,.51)*(.063+transparency)*leafMask*(1.-treeDusk*.68);
    float wax=pow(clamp(abs(dot(normal,normalize(mat3(viewMatrix)*(eyeF+sunToward)))),0.,1.),24.);
    outgoingLight+=leafMask*vec3(.079,.093,.051)*wax*(1.-treeDusk*.5);
    #include <opaque_fragment>`);
  }
 }
 wind(leaf,'coconut');wind(shrub,'broadleaf');
 const solidLeaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 solidLeaf.name='Palm leaflets';wind(solidLeaf,'coconut-solid');



 function meshBuilder(){
  const xyz=[],rgb=[],uv=[];
  function tri(p,q,r,c,d=c,e=c){for(let v of [p,q,r]){xyz.push(v[0],v[1],v[2]);uv.push(v[3]??0,v[4]??0)}
   for(let v of [c,d,e])rgb.push(v.r,v.g,v.b)}
  function strip(a,b,c,d,l,h=l){tri(a,b,c,l,l,h);tri(a,c,d,l,h,h)}
  function finish(){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   const pos=g.attributes.position,norm=g.attributes.normal,cache=new Map();
   for(let i=0;i<pos.count;i++){
     const key=[pos.getX(i),pos.getY(i),pos.getZ(i)].map(x=>Math.round(x*10000)).join('/');
     if(!cache.has(key))cache.set(key,[]);
     cache.get(key).push(i)
   }
   for(let bucket of cache.values()){
     if(bucket.length<2)continue;
     let old=bucket.map(i=>new V().fromBufferAttribute(norm,i));
     old.forEach((n,i)=>{
       const v=n.clone(),j=bucket[i]*2;
       const spine=uv[j]>.004&&abs(uv[j+1]-.5)<.001;
       for(let h of old){
         const same=n.dot(h);
         if(same>.51)v.add(h);
         else if(spine&&same<-.5)v.addScaledVector(h,-.55)
       }
       if(v.lengthSq()>.001){v.normalize();norm.setXYZ(bucket[i],v.x,v.y,v.z)}
     });
   }
   return g}
  return {tri,strip,finish}
 }

 function palmGeo(near=false){
   const trunk={lean:rng(.09,.34),h:rng(.87,1.05),sw:rng(-.14,.13)};
   const drawSeed=seed;
   // Keep the placement stream of the original generator. Its nine trunk
   // strips each spent eight samples; each frond used six. Everything inside
   // the replacement runs on a local copy of the same state.
   for(let i=0;i<9*8+19*6;i++)rng();
   return Palms10.build(trunk,drawSeed,near,leaf,solidLeaf)
 }
 for(let i=0;i<5;i++){
  let original=seed;palms.push(palmGeo());let next=seed;
  seed=original;pinnate.push(palmGeo(true));seed=next;
 }
 function leafGeo(style){
  const {tri,strip,finish}=meshBuilder();
  const blades=[12,22,10,11,24,8][style];
  const palettes=[
   ['#357454','#458144','#2d6849','#83a53c'],
   ['#72974c','#91a645','#5c8e35','#789342'],
   ['#367742','#396b43','#85ab48','#599043'],
   ['#255e44','#477346','#4d853e','#759f54'],
   ['#498340','#63894a','#789c54','#718f3b'],
   ['#447c39','#699043','#669944','#416b3f']
  ];
  const bamboo=style===4,fern=style===5,grass=style===1;
  for(let i=0;i<blades;i++){
   let q=i/blades,a=i*2.399+rng(-.37,.37),dx=cos(a),dz=sin(a),reach=rng(.57,1.10)*(.38+.87*q),h=rng(.84,1.35)*(1-q*.63);
   let origin=[0,0,0],slant=rng(-.65,.65),twist=rng(-.55,.55);
   let curveH=h*rng(.24,.583);
   if(bamboo){
    let cluster=Math.floor(i/6),k=i%6,phi=cluster*2.4,tip=k/5;
    origin=[.68*cos(phi)*tip,.5*tip+cluster*.18,.68*sin(phi)*tip];
    a=phi+(k%2?-.72:.75)+rng(-.32,.32);dx=cos(a);dz=sin(a);
    reach=rng(.32,.64);h=rng(-.28,.12);curveH=.082;
    if(k){
     let w=[origin[0]-.136*cos(phi),origin[1]-.1,origin[2]-.136*sin(phi)];
     strip([w[0]-.014,w[1],w[2]],w,origin,[origin[0]-.014,origin[1],origin[2]],color('#596433'))
    }
   }
   const width=([.124,.023,.081,.14,.047,.165][style])*rng(.78,1.21);
   const hue=color(pick(palettes[style]),rng(.79,1.19));
   const p=(u,k)=>{
    // The reduced mesh reads the end rows of the full strips, including
    // their normals. Keep a sub-millimetre neck and tip instead of a
    // collapsed end row whose zero normal survives into the reduced LOD.
    let span=(.0048+pow(max(0.,sin(PI*u)),.67))*width*(.79+.514*u);
    if(style===3)span*=(.728+.39*sin(PI*u)+.045*sin(u*PI*8+a))*(1.+.047*k*sin(u*25.+q));
    let d=reach*u,roll=slant+twist*u+.21*cos(7*u+slant),across=span*k,drop=-.37*abs(across)+sin(roll)*across;
    drop+=.031*sin(36*u+a)*span*k+.063*sin(19*u+4*a)*across;
    const x=origin[0]+dx*d+dz*across*cos(roll);
    const y=origin[1]+u*h+curveH*sin(PI*u)+drop-(bamboo?0:.234*u*u*q);
    const z=origin[2]+dz*d-dx*across*cos(roll);
    return [x,y,z,.001+.997*u,.5+.49*k]
   };
   if(fern){
    const pc=u=>p(u,0);
    for(let j=0;j<9;j++){
     let u=j/9,e=(j+1)/9,A=pc(u),B=pc(e),W=.014*(1-u*.65);
     strip(A,[A[0]+dz*W,A[1],A[2]-dx*W],[B[0]+dz*W,B[1],B[2]-dx*W],B,color('#556734'));
     if(!j)continue;
     for(let k of [-1,1]){
      const l=p(u,k),t=p((u+e)*.48,k);
      t[0]+=.087*dx;t[2]+=.087*dz;t[1]-=.02;
      const a0=p(u-.032,0),a1=p(u+.047,0);
      strip(a0,a1,t,l,hue,hue.clone().multiplyScalar(1.33))
     }
    }
    continue
   }
   let N=bamboo||grass?4:15;
   const shade=(u,k)=>hue.clone().multiplyScalar((bamboo?.81+.27*u:.16+1.06*pow(u,.69))*(1+k*.043));
   for(let j=0;j<N;j++){
    const u=j/N,t=(j+1)/N;
    if(grass||bamboo)strip(p(u,-1),p(u,1),p(t,1),p(t,-1),shade(u,0),shade(t,0));
    else for(let side of [-1,1])strip(p(u,0),p(u,side),p(t,side),p(t,0),shade(u,side),shade(t,side));
   }
  }
  if(style===2)for(let i=0;i<2;i++){
   let a=i*2.4,X=.37*cos(a),Z=.37*sin(a),h=rng(.854,1.226),v=[X,h,Z];
   strip([0,0,0],[.016,0,.015],[X+.012,h,Z+.013],v,color('#637734'));
   for(let j=0;j<5;j++){
    let u=j*TAU/5+i,r=.126,amber=color('#efa02d'),rim=color(i?'#fff8da':j%2?'#ef7650':'#f69459');
    function petal(t,k){
      let z=r*t,x=-.022*t+.039*k*pow(sin(t*PI),.59)*(.55+t);
      return [X+cos(u)*z-sin(u)*x,h+.089*t+.022*sin(PI*t)-.021*abs(k)*sin(t*PI)+.009*k,Z+sin(u)*z+cos(u)*x]
    }
    for(let i=0;i<6;i++)for(let d of [-1,1]){
     let s=i/6,t=(i+1)/6;
     strip(petal(s,0),petal(s,d),petal(t,d),petal(t,0),amber.clone().lerp(rim,min(1.,s*2.1)),amber.clone().lerp(rim,min(1.,t*2.1)))
    }
   }
  }
  return finish()
 }
 const randomBeforeShrubs=seed;
 const shrubs=Array.from({length:6},(_,i)=>leafGeo(i));
 // Preserve the tested tree positions and collisions from the approved build.
 seed=randomBeforeShrubs;
 for(let j=0;j<250;j++)rng();


 function clump(x,z,y,s,k,rot=rng(0,TAU)){
  const tone=rng(.75,1.07),stretch=rng(.83,1.15);
  if(x> -55&&x< -30&&z>33&&z<58){
     if(x>=-47.8&&x<=-34&&z>38.88&&z<51.99)return;
     const beach=groundY(x,z);if(beach<.194)return;
     y=min(y,beach)
  }
  put(shrubs[k],color('#ffffff',tone),[x,y-.08*s,z],[s,s*stretch,s],new T.Quaternion().setFromAxisAngle(Y,rot),shrub)
 }
 function free(x,z,gap,shore=false){
  if(x> -46-gap&&x< -35+gap&&z>38.7-gap&&z<51.95+gap)return false;
  if(x>=82-gap&&x<=117+gap&&z>=44-gap&&z<=74+gap||x>=95-gap&&x<=105+gap&&z>=37-gap&&z<=45+gap)return false;
  if(x>=-99-gap&&x<=-41+gap&&z>=86-gap&&z<=149+gap||x>=-80-gap&&x<=-64+gap&&z>=76-gap&&z<=88+gap)return false;
  if(x>=-60-gap&&x<=-12+gap&&z>=-119-gap&&z<=-95+gap)return false;
  if(x>=-21-gap&&x<=1+gap&&z>=-96-gap&&z<=-78+gap)return false;
  if(x>=-61-gap&&x<=-39+gap&&z>=-57-gap&&z<=-46+gap)return false;
  // View corridors, wing doors, cantilevered floor plates and the
  // entrance fan are reserved before the random understory is sown.
  if(x>=-70-gap&&x<=-20+gap&&z>=-96-gap&&z<=-55+gap)return false;
  if(x>=-39-gap&&x<=-17+gap&&z>=-65-gap&&z<=-40+gap)return false;
  if(x>=-24-gap&&x<=20+gap&&z>=-52-gap&&z<=-24+gap)return false;
  if(x>=-12-gap&&x<=34+gap&&z>=-126-gap&&z<=-88+gap)return false;
  if(abs(x-57.9)<1.716+gap&&abs(z-15)<16.45+gap)return false;
  if(hypot(x-1.5,z+23.1)<9+gap||hypot(x-55.52,z-57.77)<2.047+gap)return false;
  if(x>-133-gap&&x<-50+gap&&z> -14-gap&&z<61+gap){
    let [u,v]=project(byId.A,x,z);
    if(abs(u)<30.32+gap&&v> -14.25-gap&&v<25.6+gap)return false
  }
  if(hypot(x+134.519,z+14.217)<6.5+gap||hypot(x+37.01,z-8)<6.1+gap)return false;
  if(x< -153+gap&&x> -189-gap&&z> -29-gap&&z< -5+gap)return false;
  if(x< -86+gap&&z< -19+gap||abs(x+53)<10+gap&&abs(z-52)<21.77+gap)return false;
  if(z> -20&&z<32&&x< -91&&x> -143&&abs(x+.991*z+108)<5.8)return false;
  if(z> -41&&z< -6&&abs(x+115)<6.4)return false;
  if((x>-163-gap&&x<-120+gap&&z>-66-gap&&z<-23+gap)||(x>-146-gap&&x<-105+gap&&z>=-23-gap&&z<1+gap)||(x>116-gap&&x<150+gap&&z>-57-gap&&z<-22+gap)||(x>-11-gap&&x<2+gap&&z>-29-gap&&z<-10+gap))return false;
  if(coast(x,z)>(shore?-3.5:-8.5)-gap)return false;
  if(hypot(x-2,z-91)<5+gap)return false;
  for(let s of data.sites){
   const [u,v]=project(s,x,z),w=halfDeck(s),d=frontEdge(s);
   if(abs(u)<w+gap&&v> -s.d/2-2.4-gap&&v<d+gap)return false;
   if(!shore&&(s.pools.length||['P','L','J','H','Q'].includes(s.id))&&v>0&&v<60&&abs(u)<w*.9+gap)return false
  }
  for(let {segments,width,kind} of groundRoutes)for(let {x:a,z:b} of segments){
   let r=gap+width/2+(kind==='roof'?1.61:.55);
   if(abs(x-a)>r||abs(z-b)>r)continue;
   if((x-a)**2+(z-b)**2<r*r)return false
  }
  return true
 }
 function shadow(x,z,r){shadows.push([x,z,r])}
 function palm(x,z,h,a=rng(0,TAU)){
  put(pick(palms),color('#ffffff',rng(.8,1.09)),[x,groundY(x,z)-.07,z],[h,h,h],new T.Quaternion().setFromAxisAngle(Y,a),leaf);trees.push([x,z]);shadow(x,z,h*.43)
 }
 for(let [x,z,h,r] of [[10,-14.5,8.6,1.97],[13,-14.7,10.8,1.13],[-12,-22.4,9.33,1.95],[-16,-22,11.5,1.64],[29,-6.3,9.5,1.46],[32,-6.4,7.2,1.22],[38,2,10.8,.88],[-58,18,10,.55],[-46,34,8.1,1.44],[-41.8,37.75,10.5,1.65],[-26,81,9.6,.73],[4,91,7,1.27],[48,42,10.9,3.07],[49,37,8.5,3.62],[53,50,11,2.97],[65,61,8,2.65],[-15,82,8.55,2.75]]){
  if(coast(x,z)<-2.5&&free(x,z,.3,true))palm(x,z,h,r)
 }
 for(let i=0;i<11800&&trees.length<421;i++){
  let x=rng(-173,164),z=rng(-108,109),h=rng(5.3,14.7),seaside=i%5===0;
  if((x>85&&x<111&&z>-88&&z<-55)||(x>-80&&x<-46&&z>-3&&z<27)||!free(x,z,h*(seaside?.17:.37),seaside)||trees.some(([a,b])=>((x-a)**2+(z-b)**2)<24))continue;
  palm(x,z,h)
 }
 for(let i=0;i<1250;i++){
  let x=rng(-173,164),z=rng(-109,110),h=rng(.67,1.74);
  if(!free(x,z,h*.62))continue;
  clump(x,z,1.62,h,3);shadow(x,z,h*1.25)
 }
 for(let [x,z] of trees){
  const y=groundY(x,z);if(y<.56)continue;
  for(let j=0;j<3;j++){
   let a=rng(0,TAU),r=rng(.35,1.85),u=x+r*cos(a),v=z+r*sin(a);
   clump(u,v,groundY(u,v),rng(.37,1.23),j===0?0:j===1?1:rng(0,1)<.27?2:1)
  }
 }
 for(let [x,z] of [[7.6,-14],[8.4,-16.5],[9.4,-18.2],[12,-14.4],[-12,-23],[24,-8.6],[34,-6.2],[42,3],[-56,7],[51,30],[45,48],[0,93],[-3,88],[-12,87],[-35,32],[-53,27],[-59,-1],[57,-16],[107,0],[33,-28]]){
  for(let k=0;k<13;k++){
   let u=x+rng(-2.4,2.4),v=z+rng(-1.8,1.8);
   if(!free(u,v,.25,true))continue;let s=rng(.36,1.04);clump(u,v,groundY(u,v),s,k%4);shadow(u,v,s)
  }
 }
 // A lower layer of ferns and strappy grasses breaks the isolated plant silhouettes.
 // Low plantings follow the eaves without entering the walking corridor.
 for(let [idx,route] of groundRoutes.entries()){
  if(idx>13||idx===5||idx===11)continue;
  for(let j=6;j<route.segments.length-6;j+=3){
   let seg=route.segments[j],side=(idx===1?-1:idx%2?1:-1);
   if(seg.d> -6)continue;
   for(let a=0;a<3;a++){
    let k=side*(route.width/2+rng(2.7,4)),x=seg.x+seg.t.z*k+rng(-.44,.44),z=seg.z-seg.t.x*k+rng(-.44,.44);
    if(!free(x,z,.18,true))continue;
    let r=rng(.29,.74);
    clump(x,z,groundY(x,z),r,[0,1,5,3,1,2][Math.floor(rng(0,6))]);shadow(x,z,r)
   }
  }
 }
 for(let j=0;j<690;j++){
  let [x,z]=pick(trees);
  for(let i=0;i<2;i++){
   let dx=x+rng(-2.17,2.14),dz=z+rng(-1.86,1.91);
   if(!free(dx,dz,.32,true))continue;
   let size=rng(.21,.66);clump(dx,dz,groundY(dx,dz),size,i?1:5);shadow(dx,dz,size*1.3)
  }
 }
 for(let [x,z] of [[9,-17],[13,-11],[-12,-22],[28,-9],[33,-8],[0,91],[-17,82],[-34,21],[-116,3]])for(let i=0;i<17;i++){
  const u=x+rng(-2.95,2.95),v=z+rng(-1.82,1.88);
  if(free(u,v,.18,true))clump(u,v,groundY(u,v),rng(.25,.61),i%5===0?2:i%2===0?1:5)
 }
 flush();
 // Keep a compact near set of understory instances. Rebuild it only after a
 // five-metre move, so distant shrubs consume neither draw calls nor triangles.
 const patches=world.children.filter(m=>m.material===shrub&&m.isInstancedMesh).map(m=>{
   const rgb=m.instanceColor.array.slice(),mat=m.instanceMatrix.array.slice();
   m.frustumCulled=false;
   return (x,z,r)=>{
    const a=m.instanceMatrix.array,c=m.instanceColor.array;
    let slots=0;
    for(let j=0;j<mat.length;j+=16){
      const dx=mat[j+12]-x,dz=mat[j+14]-z;
      if(dx*dx+dz*dz>r*r)continue;
      a.set(mat.subarray(j,j+16),16*slots);
      let col=j/16*3;c.set(rgb.subarray(col,col+3),3*slots);
      slots++;
    }
    m.count=slots;m.visible=slots>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
   }
 });
 let prev=[1e3,1e3,0];
 function update(x,y,z){
   // At balcony height a 196 m shrub batch was filling both stereo-like
   // reflection passes with over a million subpixel leaves.
   let limit=fxPreference==='light'?35:liteDevice&&fxPreference!=='high'?43:y>18?79:61;
   if(prev[2]===limit&&hypot(prev[0]-x,prev[1]-z)<5.)return;
   for(let patch of patches)patch(x,z,limit);prev=[x,z,limit]
 }
 seed=oldSeed;return{clump,shrub,update,solidLeaf,shrubs}
})();
const aoMat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 f;void main(){f=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 f;void main(){gl_FragColor=vec4(.05,.13,.025,.68*pow(max(0.,1.-2.*length(f)),1.6));}'});
const ao=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),aoMat,shadows.length);shadows.forEach(([x,z,r],i)=>{
 const y=groundY(x,z);
 const m=new T.Matrix4().makeScale(r,1,r);
 if(y<1.615){
   const d=.22;m.elements[1]=(groundY(x+d,z)-groundY(x-d,z))*.5/d*r;
   m.elements[9]=(groundY(x,z+d)-groundY(x,z-d))*.5/d*r;
 }
 ao.setMatrixAt(i,m.setPosition(x,y+.033,z))
});scene.add(ao);
capturing=false;setFrame();group=world;
