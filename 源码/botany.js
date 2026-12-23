// Coastal planting — fronds use a hand-shaped procedural cutout with a second atlas region for bark.
const trees=[],shadows=[],palms=[];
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
 // Tissue density, lateral vein relief and the pale central rib are baked once.
 const nLeaf=384,lamina=new Uint8Array(nLeaf*nLeaf*4);
 for(let y=0;y<nLeaf;y++)for(let x=0;x<nLeaf;x++){
  let i=(x+nLeaf*y)*4,u=x/nLeaf,v=abs(2*y/nLeaf-1),side=y<nLeaf*.5?-1:1;
  let axis=u-.127*v-.082*v*v+.009*sin(19*u+side*3.4)*v;
  let line=(1+cos(142*axis+2.5*side+.62*sin(37*axis)))*.5;
  let micro=.5+.5*sin(831*axis+4*sin(90*axis));
  let vein=pow(line,8),rib=Math.exp(-v*max(27,u*75));
  let fleck=.056*sin(96*x+sin(17.44*y))+.017*sin(472.1*x+334.8*y);
  let edge=pow(v,11),b=.67+.16*cos(v*2.88)+fleck+.17*micro+.17*line+.17*vein+.36*edge;
  let base=clamp(.76+.33*u,0,1);
  lamina[i]=clamp(226*b*base+94*rib+19*edge,0,255);
  lamina[i+1]=clamp(231*b*base+46*rib,0,255);
  lamina[i+2]=clamp(208*b*base+26*rib,0,255);lamina[i+3]=255;
 }
 const tissue=new T.DataTexture(lamina,nLeaf,nLeaf);tissue.minFilter=T.LinearMipMapLinearFilter;
 tissue.magFilter=T.LinearFilter;tissue.generateMipmaps=true;tissue.needsUpdate=true;
 const shrub=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 function wind(m,type){
  m.customProgramCacheKey=()=>type+'v5';
  m.onBeforeCompile=sh=>{
   const coconut=type==='coconut';
   Object.assign(sh.uniforms,{timeFronds:waveTime,treeDusk:nightMix,sunToward:fx.dir,isleGrain:{value:lut},tissue:{value:tissue}});
   if(barkSet){sh.uniforms.barkTile={value:barkSet.bark};sh.uniforms.barkNor={value:barkSet.barkN||lut}}
   const vary='varying vec2 botanical;varying vec3 folP;varying vec3 folN;\n';
   sh.vertexShader='uniform float timeFronds;\n'+vary+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 base=instanceMatrix[3].xyz;botanical=uv;
   float phase=dot(base.xz,vec2(.263,.374));
   float bend=sin(timeFronds*1.16+phase)+.53*sin(2.15*timeFronds+phase*.65+position.z*9.);
   ${coconut?`float spread=smoothstep(.43,.97,position.y);
      transformed.x+=spread*.010*bend;
      transformed.z+=spread*.006*sin(phase*.6+.72*timeFronds);
      transformed.y+=step(.235,uv.y)*spread*.015*sin(position.x*15.+phase+timeFronds*2.6)*uv.x;`:`transformed.x+=.024*max(0.,position.y)*bend;
      transformed.z+=.013*max(0.,position.y)*sin(timeFronds*1.72+phase+position.y*2.7);`}
   folP=(instanceMatrix*vec4(transformed,1.)).xyz;
   folN=normalize(mat3(instanceMatrix)*normal);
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
    if(leafMask>.5) {
     vec2 leafUV=botanical.xy;
     vec3 t=texture2D(tissue,leafUV).rgb;
     diffuseColor.rgb*=t*(.84+.35*sieve);
     float rib=1.-smoothstep(.0,.018,abs(leafUV.y-.5));
     diffuseColor.rgb+=vec3(.035,.041,.012)*rib;
     float g=abs(leafUV.y-.5)*2.;
     float tear=smoothstep(.94,.973,sin(leafUV.x*44.-g*4.32));
     if(g>.925&&tear>.55&&leafUV.x>.32)discard;
    }
   `}
   `);
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eyeF=normalize(cameraPosition-folP);
    float edgeGlow=.27+.73*pow(1.-abs(dot(eyeF,normalize(folN))),2.);
    float forward=pow(max(.0,dot(-eyeF,sunToward)),4.);
    outgoingLight+=diffuseColor.rgb*vec3(1.33,1.,.53)*(.052+forward*.69)*(.35+edgeGlow)*leafMask;
    float wax=pow(abs(dot(normalize(folN),normalize(eyeF+sunToward))),22.);
    outgoingLight+=leafMask*vec3(.09,.122,.079)*wax*(1.-treeDusk*.5);
    #include <opaque_fragment>`);
  }
 }
 wind(leaf,'coconut');wind(shrub,'broadleaf');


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
       const v=n.clone();for(let h of old)if(n.dot(h)>.51)v.add(h);
       if(v.lengthSq()>.001){v.normalize();norm.setXYZ(bucket[i],v.x,v.y,v.z)}
     });
   }
   return g}
  return {tri,strip,finish}
 }
 function palmGeo(){
  let {tri,strip,finish}=meshBuilder();
  let lean=rng(.09,.34),h=rng(.87,1.05),sw=rng(-.14,.13);
  function trunk(f,j){let a=j*TAU/8,r=.023-.009*f+.013*exp(-f*25)+.005*exp(-(1-f)*25);return [lean*f*f+cos(a)*r,h*f,sw*sin(f*PI)+sin(a)*r,j/8,(.01+.197*f)]}
  const exp=Math.exp;
  for(let i=0;i<9;i++){
   for(let j=0;j<8;j++){
    let s=i/9,e=(i+1)/9,tone=rng(.91,1.1)*(.65+.45*min(1,s*4))*(1-.48*pow(s,6));
    strip(trunk(s,j+1),trunk(s,j),trunk(e,j),trunk(e,j+1),color('#d4c2b6',tone))
   }}
  for(let j=0;j<19;j++){
   let a=j*2.399+rng(-.23,.23),f=j/18,l=rng(.40,.56)*(.66+.54*sin(PI*f*.86)),X=cos(a),Z=sin(a),curl=rng(-.24,.24),twist=rng(-.62,.62);
   let tint=color(pick(['#6a913a','#97ad49','#577e37','#397349','#618d44','#8da64a']),rng(.71,1.1)*(1.14-f*.64));
   if(j===18)tint=color('#b19943',.49);
   const point=(u,k)=>{let d=u*l*(.62+.37*min(1,f*4)),q=k*l*.16,r=q+curl*u*u*l;
    return[lean+X*d+Z*r,h+l*((1.42-.91*f)*u-(.77+.41*f)*u*u)-abs(q)*(.33+.6*u)+q*(twist+.19*sin(7*u)),Z*d-X*r,clamp(u,.005,.995),(.61035+k*.355)]};
   let at=u=>tint.clone().multiplyScalar(.56+.76*u);
   for(let i=0;i<5;i++){let s=i/5,e=(i+1)/5;
    for(let k of [-1,1])strip(point(s,0),point(s,k),point(e,k),point(e,0),at(s),at(e))}
  }
  // Small bunches of coconuts hang tight to the crown.
  for(let j=0;j<4;j++){
   const a=j*2.4, x=lean+.027*cos(a),z=.027*sin(a);
   const fruit=(i,n)=>[x+.013*cos(i*TAU/5)*sin(n*PI/3),h-.015-.033*n/3,z+.013*sin(i*TAU/5)*sin(n*PI/3),.23,.157];
   for(let i=0;i<5;i++)for(let n=0;n<3;n++)strip(fruit(i+1,n),fruit(i,n),fruit(i,n+1),fruit(i+1,n+1),color(j%2?'#a99c3a':'#87903e'))
  }
  return finish()
 }
 for(let i=0;i<5;i++)palms.push(palmGeo());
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
   let curveH=h*rng(.21,.51);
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
    let span=pow(max(0.,sin(PI*u)),.79)*width;
    if(style===3)span*=.6+.5*sin(PI*u)+.1*sin(u*PI*8);
    let d=reach*u,roll=slant+twist*u,across=span*k,drop=-.28*abs(across)+sin(roll)*across;
    const x=origin[0]+dx*d+dz*across*cos(roll);
    const y=origin[1]+u*h+curveH*sin(PI*u)+drop-(bamboo?0:.13*u*u*q);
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
   let N=bamboo||grass?3:8;
   const shade=(u,k)=>hue.clone().multiplyScalar((bamboo?.81+.27*u:.22+.93*pow(u,.68))*(1+k*.043));
   for(let j=0;j<N;j++){
    const u=j/N,t=(j+1)/N;
    if(grass||bamboo)strip(p(u,-1),p(u,1),p(t,1),p(t,-1),shade(u,0),shade(t,0));
    else for(let side of [-1,1])strip(p(u,0),p(u,side),p(t,side),p(t,0),shade(u,side),shade(t,side));
   }
  }
  if(style===2)for(let i=0;i<3;i++){
   let a=i*2.4,X=.37*cos(a),Z=.37*sin(a),h=rng(.87,1.27),v=[X,h,Z];
   strip([0,0,0],[.016,0,.015],[X+.012,h,Z+.013],v,color('#637734'));
   for(let j=0;j<5;j++){
    let u=j*TAU/5,r=.126,amber=color('#ffb030'),rim=color(i===1?'#fbf1cd':i===0?'#ef5036':'#d92a2d');
    const p=(d,t,dd)=>[X+cos(u+t)*d,h+dd,Z+sin(u+t)*d];
    let a=p(.082,-.50,.062),b=p(.09,.41,.066),C=p(r,-.34,.088),D=p(r,.13,.076);
    const gene=rim.clone().multiplyScalar(1.17);
    const Q=p(.086,.03,.085),R=p(.127,-.12,.11);
    tri(v,a,Q,amber,rim,gene);tri(v,Q,b,amber,gene,rim);
    strip(a,Q,R,C,rim,gene);strip(Q,b,D,R,gene,rim);
    tri(C,R,p(.144,-.127,.083),gene);tri(R,D,p(.144,-.127,.083),gene);
    tri(v,p(.012,-.46,.083),p(.012,.56,.082),amber);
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
  put(shrubs[k],color('#ffffff',rng(.75,1.07)),[x,y-.08*s,z],[s,s*rng(.83,1.15),s],new T.Quaternion().setFromAxisAngle(Y,rot),shrub)
 }
 function free(x,z,gap,shore=false){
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
 for(let [x,z,h,r] of [[10,-14.5,8.6,1.97],[13,-14.7,10.8,1.13],[-12,-22.4,9.33,1.95],[-16,-22,11.5,1.64],[29,-6.3,9.5,1.46],[32,-6.4,7.2,1.22],[38,2,10.8,.88],[-58,18,10,.55],[-46,34,8.1,1.44],[-41,40,10.5,1.65],[-26,81,9.6,.73],[4,91,7,1.27],[48,42,10.9,3.07],[49,37,8.5,3.62],[53,50,11,2.97],[65,61,8,2.65],[-15,82,8.55,2.75]]){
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
   let limit=y>26?215:liteDevice||innerWidth<750||fxPreference==="light"?45:71;
   if(prev[2]===limit&&hypot(prev[0]-x,prev[1]-z)<5.)return;
   for(let patch of patches)patch(x,z,limit);prev=[x,z,limit]
 }
 seed=oldSeed;return{clump,shrub,update}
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

