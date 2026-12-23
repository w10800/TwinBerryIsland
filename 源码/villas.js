// Each little furnishing shares one indexed batch with the others in its vicinity.
// A second, empty level culls the fine joinery far from the first-person camera.
// The exposed roof skin is a continuous set of overlapping cedar courses.
// Keep its own UVs in real metres so it also reads correctly across curved galleries.
const houseSkin=(()=>{
 const atlas=typeof islandTextures==='undefined'?{}:islandTextures;
 const pos=[],cols=[],ix=[],uv=[],reliefDepth=[];
 function point(v,tx,ty,c,t,lip=0){
  reliefDepth.push(lip);
  const p=new V(...v).applyMatrix4(frame);
  pos.push(p.x,p.y,p.z);cols.push(c.r*t,c.g*t,c.b*t);uv.push(tx,ty)
 }
 function quad1(p,q,r,s,a,b,e,f,c,g=1,h=1,lip=false){
  const j=pos.length/3;
  point(p,a,e,c,g,lip?-.02:0);point(q,b,e,c,g,lip?-.02:0);point(r,b,f,c,h,lip?.029:0);point(s,a,f,c,h,lip?.029:0);
  ix.push(j,j+1,j+3,j+3,j+1,j+2)
 }
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const ofs=(a,h)=>[a[0],a[1]+h,a[2]];
 function sides(a,b,u,v,rises,shade){
  const L=hypot(a[0]-b[0],a[2]-b[2]),M=hypot(u[0]-v[0],u[2]-v[2]),inset=(L-M)/2,
  c=color(shade),n=max(4,Math.ceil(rises/.31));
  for(let j=0;j<n;j++){
   const t=j/n,k=(j+1)/n,p=ofs(mix(a,u,t),.079),q=ofs(mix(b,v,t),.079),r=ofs(mix(b,v,k),.039),s=ofs(mix(a,u,k),.039);
   const w=pos.length/3,lum=.976+.047*sin(j*1.638);
   point(p,t*inset,t*rises,c,lum,.029);point(q,L-t*inset,t*rises,c,lum,.029);
   point(r,L-k*inset,k*rises,c,lum*.93,-.011);point(s,k*inset,k*rises,c,lum*.93,-.011);
   if(j<n-1||M>.01)ix.push(w,w+1,w+3,w+3,w+1,w+2);else ix.push(w,w+1,w+3);
   quad1(ofs(p,-.049),ofs(q,-.049),q,p,t*inset,L-t*inset,t*rises-.049,t*rises,c,.29,.66,true);
  }
 }
 function curvy(a,b,sa,sb,c,L1,L2,w){
  quad1(ofs(a,.028),ofs(b,.028),ofs(sb,.028),ofs(sa,.028),L1,L2,0,w,color(c),1.12,.8)
 }
 function end(){
  if(!pos.length)return;
  const g=new T.BufferGeometry();
  for(const [name,l,d] of [['position',pos,3],['color',cols,3],['uv',uv,2],['lipDepth',reliefDepth,1]])g.setAttribute(name,new T.Float32BufferAttribute(l,d));
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
  const mat=new T.MeshPhongMaterial({polygonOffset:true,polygonOffsetFactor:-.55,polygonOffsetUnits:-3,side:T.DoubleSide,vertexColors:true,shininess:11,specular:0x171614});
  mat.customProgramCacheKey=()=> 'resort-shingles-v5';
  mat.onBeforeCompile=shader=>{
   const roof=atlas.roof||null,raised=!!(roof&&atlas.roofN);
   shader.uniforms.cedarTex={value:roof||lut};
   shader.uniforms.cedarRelief={value:raised?atlas.roofN:lut};
   shader.vertexShader='attribute float lipDepth; varying vec2 roofUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n roofUV=uv;transformed.y-=lipDepth*smoothstep(18.,38.,distance(cameraPosition,position));');
   shader.fragmentShader='varying vec2 roofUV; uniform sampler2D cedarTex; uniform sampler2D cedarRelief;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=roofUV*vec2(.268,.303);vec2 q=roofUV*vec2(5.58,3.238);
    vec3 raw=texture2D(cedarTex,p).rgb;
    float varyN=${roof?'clamp(.43+dot(raw,vec3(.98,2.24,.65)),.42,1.8)':'(.64+raw.r*.52+raw.g*.18)'};
    q.x+=.5*mod(floor(q.y),2.);
    vec2 cellUV=fract(q);
    float edge=1.-smoothstep(.0,.018+fwidth(q.x)*.35,min(cellUV.x,1.-cellUV.x));
    float seam=1.-smoothstep(.0,.045+fwidth(q.y)*.2,min(cellUV.y,1.-cellUV.y));
    float tileN=fract(sin(dot(floor(q),vec2(13.89,77.93)))*4685.23);
    float distFade=1.-smoothstep(.14,.97,max(fwidth(q.x),fwidth(q.y)));
    diffuseColor.rgb*=varyN*mix(.94,.88+tileN*.21-.21*edge-.13*seam,distFade);
    diffuseColor.rgb*=vec3(.79,.84,.89);`);
   if(raised)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 rx=dFdx(-vViewPosition),ry=dFdy(-vViewPosition);vec2 ux=dFdx(p),uy=dFdy(p);
    vec3 tt=cross(ry,normal)*ux.x+cross(normal,rx)*uy.x;
    vec3 bb=cross(ry,normal)*ux.y+cross(normal,rx)*uy.y;
    vec2 relief=(texture2D(cedarRelief,p).xy-.5)*1.27;
    normal=normalize(normal+(tt*relief.x+bb*relief.y)*inversesqrt(max(1e-10,max(dot(tt,tt),dot(bb,bb)))));`);
  };
  const mesh=new T.Mesh(g,mat);mesh.name='Cedar roof courses';mesh.receiveShadow=true;group.add(mesh);
  pos.length=cols.length=ix.length=uv.length=reliefDepth.length=0
 }
 return {sides,curvy,end}
})();


const furnishings=(()=>{
// Surface depth, corner occlusion, sheen and linen. Read the same online/offline
// material atlas as the rest of the island; no per-room assets or shader variants.
 const samples=typeof islandTextures!=='undefined'?islandTextures:{};
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:18,specular:0x151311});
 mat.customProgramCacheKey=()=> 'woven-residence-v5';
 mat.onBeforeCompile=shader=>{
  const uniforms=shader.uniforms;
  uniforms.linenDusk=nightMix;uniforms.finWeave={value:lut};uniforms.breeze=waveTime;
  for(const k of ['wood','woodN','fabric','fabricN','stone','stoneN'])uniforms['decor_'+k]={value:samples[k]||lut};
  shader.vertexShader='attribute vec3 finishUV; varying vec3 woven; varying vec3 centrePos; uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   woven=finishUV;
   if(finishUV.z>3.5 && finishUV.z<4.5) transformed.x+=.098*(1.-finishUV.y)*sin(position.y*1.12+position.x*.55+breeze*.81)*sin(position.y*.62+position.x*.16+breeze*.45);
   centrePos=transformed;`);
  shader.fragmentShader=`
  varying vec3 woven; varying vec3 centrePos;
  uniform float linenDusk;
  uniform sampler2D decor_wood, decor_woodN, decor_fabric, decor_fabricN, decor_stone, decor_stoneN, finWeave;
  float pigment(vec3 c){return dot(c,vec3(.29,.60,.11));}
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 fuv=woven.xy;float kind=woven.z;
   vec3 axial=abs(cross(dFdx(centrePos),dFdy(centrePos)));
   vec2 localUV=axial.y>max(axial.x,axial.z)?centrePos.xz:vec2(centrePos.y,axial.x>axial.z?centrePos.z:centrePos.x);
   vec3 nthread=texture2D(finWeave,localUV*.74).rgb;
   vec2 relief=vec2(.0);vec2 bumpCoord=localUV;
   float viewAttenuation=1.-smoothstep(8.,32.,length(vViewPosition));
   float clothSheen=0.;
   if(kind<.5||abs(kind-6.)<.25||abs(kind-12.)<.25){
    bool boarding=kind>5.5;
    vec2 tile=fuv*vec2(7.,15.);
    vec2 coord=boarding?fuv*vec2(3.5,1.16):localUV*vec2(.42,.37);
    tile.x+=fract(floor(tile.y)*.37);
    if(boarding){
      vec2 edgeDist=min(fract(tile),1.-fract(tile));
      float d=min(edgeDist.x*7.,edgeDist.y);
      float seam=1.-smoothstep(.002,.019+min(.06,fwidth(tile.y)*.18),d);
      float timberShade=fract(sin(dot(floor(tile),vec2(32.41,17.41)))*7991.53);
      diffuseColor.rgb*=(1.-.49*seam)*(.91+timberShade*.18);
      coord+=timberShade*vec2(.247,.081);
    }
    bumpCoord=coord;
    vec3 grain=texture2D(decor_wood,coord).rgb;
    vec3 woodN=${samples.wood?'clamp(vec3(.56)+grain.bgr*.72+grain*2.72+pigment(grain)*4.36,vec3(.31),vec3(1.46))':'vec3(.544+grain.r*.46+grain.g*.35)'};
    diffuseColor.rgb*=woodN*vec3(.98,.956,.91);
    relief=${samples.woodN?'(texture2D(decor_woodN,coord).xy-.5)*1.54':'(nthread.rg-.5)*.25'};
   }else if(kind>8.7&&kind<9.5){
    vec2 coord=fuv*vec2(.6,.72);bumpCoord=coord;
    vec3 coarse=texture2D(decor_stone,coord).rgb;
    vec2 cell=fuv*vec2(.96,2.72);cell.x+=.33*mod(floor(cell.y),3.);
    vec2 edge=min(fract(cell),1.-fract(cell));
    float width=min(edge.x*2.72,edge.y);
    float join=1.-smoothstep(.001,.014+min(.05,fwidth(cell.y)*.37),width);
    float block=fract(sin(dot(floor(cell),vec2(2.687,3.893)))*87.83);
    diffuseColor.rgb*=(.864+.164*block)*(1.-.28*join)*${samples.stone?'(.55+1.21*pigment(coarse))':'(.4+1.12*pigment(coarse))'};
    relief=${samples.stoneN?'(texture2D(decor_stoneN,coord).xy-.5)*1.41':'(nthread.rg-.5)*.37'};
   }else if((kind>.5&&kind<2.5)||abs(kind-4.)<.25||abs(kind-10.)<.25){
    vec2 coord=localUV*.92;bumpCoord=coord;
    vec3 thread=texture2D(decor_fabric,coord).rgb;
    vec2 warp=sin(coord*465.);
    float tweed=min(1.,21.*viewAttenuation)*.026*warp.x*warp.y;
    diffuseColor.rgb*=1.+tweed+.22*(nthread.b-.5);
    diffuseColor.rgb*=${samples.fabric?'clamp(.72+.67*pigment(thread),.52,1.27)':'(.77+.47*pigment(thread))'};
    relief=${samples.fabricN?'(texture2D(decor_fabricN,coord).xy-.5)*1.11':'(nthread.rg-.5)*.31'};
    clothSheen=.02;
    if(kind<1.5||kind>9.5){
     vec2 distEdge=min(fuv,1.-fuv);
     float seamLine=min(distEdge.x,distEdge.y);
     float crease=exp(-seamLine*14.)*sin(fuv.y*57.+sin(fuv.x*21.)*1.5+6.*fuv.x);
     diffuseColor.rgb*=1.-.12*crease-.18*exp(-140.*abs(seamLine-.083));
     relief.y+=.14*crease;
     if(kind>9.5){
      vec2 mosaic=fuv*vec2(9.,9.);
      float medallion=dot(abs(fract(mosaic)-.5),vec2(1.));
      float accent=1.-smoothstep(.024,.044+fwidth(medallion)*.25,abs(medallion-.4));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.82,.58),.53*accent*viewAttenuation);
     }
    }else if(kind<2.5){
     vec2 border=abs(fuv-.5)*2.;
     float r=max(border.x,border.y);
     vec2 diamond=abs(fract(fuv*vec2(23.,15.))-.5);
     float zig=abs(diamond.x+diamond.y-.5);
     float edge=min(abs(r-.899),abs(r-.93));
     if(r>.96||edge<.013||abs(r-.76)<.014||r>.771&&r<.88&&zig<.116)diffuseColor.rgb*=.40;
     else diffuseColor.rgb*=.922+.14*sin(zig*20.);
    }else{
     diffuseColor.rgb*=.862+.145*cos(fuv.x*31.4)-.14*step(fuv.y,.06);
     if(abs(fuv.y-.063)<.005||abs(fuv.y-.076)<.002)diffuseColor.rgb*=.51;
    }
   }else if(abs(kind-3.)<.3||abs(kind-8.)<.3){
    vec2 meshUV=fuv*vec2(39.,21.);
    float lattice=abs(sin(meshUV.x*3.14159+.35*sin(meshUV.y*3.14159)))*abs(cos(meshUV.y*3.14159));
    if(lattice>.648&&fuv.y>.08&&fuv.y<.96)discard;
    diffuseColor.rgb*=.53+.55*lattice;
    relief=(fract(meshUV)-.5)*.14;
   }else if(kind>10.5&&kind<11.5){
    float fibre=.75+.24*sin(fuv.x*25.+.5*sin(fuv.y*29.));
    diffuseColor.rgb*=fibre;
   }
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);
   vec2 gx=dFdx(bumpCoord),gy=dFdy(bumpCoord);
   vec3 t1=cross(vy,normal)*gx.x+cross(normal,vx)*gy.x;
   vec3 t2=cross(vy,normal)*gx.y+cross(normal,vx)*gy.y;
   vec3 dv=(t1*relief.x+t2*relief.y)*inversesqrt(max(1e-12,max(dot(t1,t1),dot(t2,t2))));
   normal=normalize(normal+viewAttenuation*dv);
   `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   if(abs(kind-5.)<.35)totalEmissiveRadiance+=vec3(1.,.59,.22)*(.48+linenDusk*1.54);
   if(abs(kind-3.)<.35)totalEmissiveRadiance+=vec3(.75,.31,.045)*(.183+linenDusk*.43);
   float sheen=1.-clamp(abs(dot(normal,normalize(vViewPosition))),.0,1.);
   totalEmissiveRadiance+=vec3(.85,.64,.46)*clothSheen*sheen*sheen;`);
 };


 // Lightweight contact falloff, batched once for the entire property.
 const contact=[];
 function shadow(x,y,z,w,d){
  contact.push(new T.Matrix4().makeScale(w,1,d).setPosition(x,y+.031,z).premultiply(frame))
 }
 const soft=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 localUV;void main(){localUV=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 localUV;void main(){float u=dot(localUV,localUV);gl_FragColor=vec4(.055,.03,.013,.41*(1.-smoothstep(.03,.95,u)));}'
 });
 const buckets=new Map(),M=new T.Matrix4(),v=new V();
 const ecru='#f2e7d0',sienna='#944c38',sea='#367670',oak='#a16d43',coal='#544030',rope='#d6ab70';
 let theme=sea;
 const meshBox=new T.BoxGeometry(1,1,1),meshPad=new T.BoxGeometry(1,1,1,3,3,3);
 function bucket(x,z){
  const key=Math.floor((x+14)/32)+Math.floor((z+14)/32)*36;
  let b=buckets.get(key);if(!b)buckets.set(key,b={p:[],f:[],c:[],i:[]});return b
 }
 function vertices(x,y,z,c,m,rotX=0,rotY=0,rotZ=0){
  M.makeRotationFromEuler(new T.Euler(rotX,rotY,rotZ,'YXZ'));M.setPosition(x,y,z);M.premultiply(frame);
  const b=bucket(M.elements[12],M.elements[14]),offset=b.p.length/3,cc=color(c);
  return {p:(a,h,d,u,w,k=1)=>{
    v.set(a,h,d).applyMatrix4(M);b.p.push(v.x,v.y,v.z);
    b.f.push(u,w,m);b.c.push(cc.r*k,cc.g*k,cc.b*k)
   },t:(...idx)=>{for(const i of idx)b.i.push(i+offset)}}
 }
 // Cloth uses a rounded superellipsoid with a depressed seam and varying
 // cushion loft. Closed edges follow the face grid, avoiding an open box corner.
 const cushionTemplate=new T.BoxGeometry(1,1,1,7,7,7);
 function pillow(x,y,z,w,h,d,c,r,m,rx,ry,rz){
  const geo=cushionTemplate,P=geo.attributes.position,U=geo.attributes.uv;
  const {p,t}=vertices(x,y,z,c,m,rx,ry,rz);
  for(let i=0;i<P.count;i++){
   const a=2*P.getX(i),b=2*P.getY(i),f=2*P.getZ(i);
   const end=1-hypot(pow(a,6),pow(b,6),pow(f,6))*.22;
   const L=pow(pow(a,6)+pow(b,6)+pow(f,6),-1/6),along=d>h?f:b;
   const edgeFalloff=max(abs(a),abs(along)),fold=.5*sin(15.*a+along*1.2+x*3.7)+.5*cos(12.*along+z+2.*a);
   const press=1.+.098*fold*pow(edgeFalloff,3)+.16*(1-a*a)*(1-along*along);
   const A=a*L*(1-.047*pow(along,4)),D=f*L*(d>h?1-.047*pow(a,4):press),B=b*L*(d>h?press:1-.047*pow(a,4));
   p(w*.5*A,h*.5*B,d*.5*D,U.getX(i),U.getY(i),.76+.22*end+.16*B+.073*fold)
  }
  t(...geo.index.array)
 }
 function cube(x,y,z,w,h,d,c,r=0,m=0,rx=0,ry=0,rz=0){
  if(m===1&&r>.05&&w>.3&&min(h,d)>.14&&w<=1.21&&h>.23)return pillow(x,y,z,w,h,d,c,r,r<.105?10:1,rx,ry,rz);
  let g=r?meshPad:meshBox,P=g.attributes.position,U=g.attributes.uv;
  const {p,t}=vertices(x,y,z,c,m,rx,ry,rz);
  for(let i=0;i<P.count;i++){
   let a=P.getX(i),b=P.getY(i),f=P.getZ(i);
   if(r){
    const j=abs(a)>.4?Math.sign(a):0,k=abs(b)>.4?Math.sign(b):0,l=abs(f)>.4?Math.sign(f):0,v=r/hypot(j,k,l);
    const lift=m===1?.96+.12*b:.985+.08*b;
    p(Math.sign(a)*(w*.5-r)+j*v,Math.sign(b)*(h*.5-r)+k*v,Math.sign(f)*(d*.5-r)+l*v,U.getX(i),U.getY(i),lift)
   }else p(a*w,b*h,f*d,U.getX(i),U.getY(i),m===0?.972+.076*b:1)
  }
  t(...g.index.array)
 }
 function tapestry(x,y,z,w,d,hue){
  const {p,t}=vertices(x,y,z,hue,1);
  const nx=36,nz=13;
  for(let j=0;j<=nz;j++){
   for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/nz,edgeFalloff=pow(abs(u-.5)*2,5);
    const a=u<.15||u>.85,b=u<.15?u/.15:(1.-u)/.15;
    const droop=a?(1.-b):0;
    const pinch=sin(u*47.+x+1.23*v)+.71*sin(77.*u+z+v*5.);
    const scale=(u<.5?-1:1)*(a?.5*d+.027*cos(b*PI*.5):(abs(u-.5)/.7)*d);
    const h=.014*sin(u*31.+3*v)+.008*pinch-.52*droop+.023*v;
    p(scale,h,(v-.5)*w+.018*sin(35.*u),u,v,(j===2||j===3||j===10||j===11)?.56:.97+.064*pinch);
    const k=j*(nx+1)+i;if(i&&j)t(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)
   }
  }
 }
 // Thin limestone panels have continuous block joints across each wall.
 function face(x,y,z,w,h,col,angle=0){
  const {p,t}=vertices(x,y,z,col,9,0,angle);
  p(-w/2,-h/2,0,0,0,.56);p(w/2,-h/2,0,w,0,.56);p(-w/2,h/2,0,0,h,.91);p(w/2,h/2,0,w,h,.91);t(0,1,2,2,1,3)
 }
 function floorboards(x,y,z,w,d,col){
  const {p,t}=vertices(x,y,z,col,6);
  p(-w/2,0,-d/2,0,0);p(w/2,0,-d/2,w/17,0);p(-w/2,0,d/2,0,d/3.3);p(w/2,0,d/2,w/17,d/3.3);t(0,2,3,0,3,1)
 }


 function lathe(x,y,z,shape,c,m=0,n=12){
  const {p,t}=vertices(x,y,z,c,m);let j=0;
  for(let [r,h] of shape){
   for(let i=0;i<=n;i++){
    let a=i*TAU/n,l=j*(n+1)+i;
    p(r*cos(a),h,r*sin(a),i/n,j/(shape.length-1),.87+.12*(j/(shape.length-1)));
    if(j&&i)t(l-n-2,l-1,l,l-n-2,l,l-n-1)
   }
   j++;
  }
 }
 function vessel(x,y,z,r,h,c){lathe(x,y,z,[[r*.58,0],[r,h*.52],[r*.58,h*.83],[r*.51,h],[r*.38,h],[r*.36,h*.80],[0,h*.73]],c,0,10)}
 function pendant(x,y,z,r,top,ring=false){
  cube(x,(top+y)*.5,z,.015,top-y,.015,coal);
  lathe(x,y,z,[[.72*r,-r*.45],[r,-.34*r],[r,.02*r],[r*.78,.51*r],[r*.20,.82*r],[.10*r,.93*r]],ring?'#e6b978':'#f1cca2',3,24);
  lathe(x,y,z,[[0,-.32*r],[.18*r,-.27*r],[.26*r,0],[.14*r,.29*r],[.09*r,.68*r]],'#fde5ab',5,10);
  lathe(x,y,z,[[.71*r,-.46*r],[.72*r,-.40*r]],'#724c31',0,20);
  lathe(x,y,z,[[.25*r,.79*r],[.25*r,.84*r],[.12*r,.94*r],[.12*r,1.02*r]],oak,0,10)
 }
 function rug(x,y,z,w,d,t='#deb880'){
   const {p,t:tri}=vertices(x,y,z,t,2);
   p(-w/2,0,-d/2,0,0);p(w/2,0,-d/2,1,0);p(-w/2,0,d/2,0,1);p(w/2,0,d/2,1,1);tri(0,2,3,0,3,1)
 }
 function tableware(x,y,z,w){
  cube(x,y+.011,z,.6*w,.012,.41,theme,0,1);
  vessel(x,y+.02,z,.123,.31,'#5e8b81');bouquet(x,y+.32,z,.26);
  for(let m of [-1,1]){
   const X=x+w*.285*m;
   for(let q of [0,1,2]){
    const XX=X+m*(q-1)*.176;
    lathe(XX,y+.026,z,[[.048,0],[.056,.132],[.041,.147],[0,.149]],'#ffdea1',5,8);
    lathe(XX,y+.024,z,[[.057,0],[.066,.044]],'#985d3d')
   }
  }
  for(let j of [-1,1,-.333,.333])for(let k of [-1,1]){
   let xx=x+j*w*.358,zz=z+k*.515;
   lathe(xx,y+.01,zz,[[0,0],[.147,.01],[.18,.04],[.173,.043],[.13,.021],[0,.021]],linen,0,14);
   cube(xx,y+.046,zz,.103,.029,.19,k===1?theme:'#c18465',0,1,0,.18);
   cube(xx+.224,y+.018,zz,.018,.014,.180,'#e0c48f');
   lathe(xx-.26,y+.01,zz-.127*k,[[.051,0],[.047,.114],[.037,.115],[.035,.097],[0,.092]],'#fbf6e2',0,10)
  }
 }
 function bouquet(x,y,z,r){
  for(let i=0;i<9;i++){
   let h=(.75+.55*sin(i*3.72))*r,ang=i*2.4;
   const {p,t}=vertices(x,y,z,['#4b7151','#87a360','#597948','#b14828','#f3bb67'][i%5],1,0,ang);
   p(0,0,0,.5,0);p(-.19*r,h*.63,r*.39,0,.5);p(0,h*.64,.63*r,.5,.5);p(.19*r,h*.63,r*.39,1,.5);p(0,h,.95*r,.5,1);
   t(0,1,2,0,2,3,1,4,2,2,4,3);
  }
 }
 function curtain(x,z,y,h,dir,width=.82){
  const {p,t}=vertices(x,y,z,ecru,4);
  // Pulled-back, double-hemmed linen, gathered at hand height.
  for(let j=0;j<10;j++)for(let i=0;i<=25;i++){
   const a=i/25,b=j/9,k=j*26+i;
   const seam=Math.exp(-pow((b-.35)*4,2));
   const wave=sin(a*PI*10+.29*sin(b*6));
   p(dir*(a*width*(1.17-.91*seam)+.02),h*b+.015*sin(a*6),(.097-.068*seam)*wave+.12*sin(b*PI*2),a,b,.89+.115*wave);
   if(i&&j)t(k-27,k-1,k,k-27,k,k-26)
  }
  cube(x+dir*.15,y+.35*h,z+.093,.36,.083,.081,'#b38b52');
  cube(x+dir*.15,y+.365*h,z+.105,.36,.027,.081,'#e5d3ae');
  cube(x+dir*.15,y+.30*h,z+.094,.018,.347,.021,'#b7a076');
  lathe(x+dir*.15,y+.30*h-.236,z+.092,[[.047,0],[.023,.153],[.034,.171],[0,.187]],'#a4753b',0,8);
  cube(x+dir*.55*width,y+h+.015,z,1.24*width,.126,.232,'#714328');
  for(let j=0;j<6;j++)cube(x+dir*(j+.47)*.195*width,y+h-.047,z+.093,.028,.128,.069,'#a58054')
 }
 function lamp(x,y,z,r=.19){
  lathe(x,y,z,[[.72*r,0],[.73*r,.048],[.11*r,.06],[.11*r,.34]],coal);
  lathe(x,y,z,[[r,.155],[r*.78,.445],[0,.445]],'#ffd695',5,14);
  lathe(x,y,z,[[r*1.016,.15],[r*1.017,.18]],oak)
 }
 function glassware(x,y,z,w){
  lathe(x,y,z,[[0,.006],[.29,.006],[.30,.044],[.282,.049],[.276,.023],[0,.023]],coal);
  for(let j of [-1,1])lathe(x+j*.13,y+.025,z,[[.06,0],[.078,.083],[.069,.088],[.056,.064],[0,.064]],linen,0,10);
  const side=x-w*.34;
  vessel(side,y,z,.115,.28,'#618985');bouquet(side,y+.25,z,.22)
 }
 function finish(){
  for(const b of buckets.values()){
   if(!b.i.length)continue;
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
   g.setAttribute('finishUV',new T.Float32BufferAttribute(b.f,3));g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
   let m=new T.Mesh(g,mat);m.receiveShadow=true;
   const c=g.boundingSphere.center.clone();g.translate(-c.x,-c.y,-c.z);
   const detail=new T.LOD();detail.name='Residential details';detail.position.copy(c);
   detail.addLevel(m,0);detail.addLevel(new T.Group(),64,.07);scene.add(detail)
  }
  if(contact.length){
   let m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),soft,contact.length);
   for(let [i,a] of contact.entries())m.setMatrixAt(i,a);scene.add(m);contact.length=0
  }
  buckets.clear()
 }
 return {shadow,cube,tapestry,face,floorboards,lathe,rug,pendant,glassware,lamp,bouquet,vessel,tableware,curtain,finish,vertices,get color(){return theme},set color(c){theme=c}}
})();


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
    if(roof){
     const corner=(t,f)=>t.q(edge-k*f,t.y+.015);
     quad(corner(a,.297),corner(a,.425),corner(b,.425),corner(b,.297),'#985e39');
     quad(corner(a,.444),corner(a,.463),corner(b,.463),corner(b,.444),'#673c2b');
    }
    if(water&&(roof||!pier)&&hypot(b.x-177,b.z+14)>2.9&&hypot(b.x-168,b.z-13)>3.7&&hypot(b.x-175.1,b.z-25.4)>2.7){
     bar(a.q(postW,a.y+.93),b.q(postW,b.y+.93),.043,pillar);
     for(let h of [.46,.71])bar(a.q(postW,a.y+h),b.q(postW,b.y+h),.016,'#d9c497')
    }
   }
   if(roof&&!(a.under&&b.under)){
    if(!post && i%2===1)bar(b.q(k*reach,roofEdge-.06),b.q(0,ridge-.06),.083,'#875431',true);
    houseSkin.curvy(top(a,0),top(b,0),top(a,k*reach),top(b,k*reach),idx%3?'#9d6843':'#a9734d',(i-1)*length/N,i*length/N,reach);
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
      bar(b.q(postW,b.y+.04),b.q(postW,b.y+.44),.26,'#ecdfbf',true);
      bar(b.q(postW,b.y+.425),b.q(postW,b.y+.49),.237,'#714929',true);
      bar(b.q(postW,roofEdge-.526),b.q(postW,roofEdge-.44),.265,'#d7ad77',true);
      if(i%12===5&&w>=3.9){
       const [tx,ty,tz]=b.q(postW-k*.31,b.y+.006);
       furnishings.lamp(tx,ty,tz,.157);
       for(let i=0;i<4;i++)furnishings.cube(tx+.161*cos(PI*.5*i+.735),ty+.28,tz+.161*sin(PI*.5*i+.735),.014,.474,.014,'#5b432e');
       furnishings.cube(tx,ty+.486,tz,.31,.044,.31,'#74583b')
      }
      bar(b.q(postW,roofEdge-.94),b.q(postW*.44,roofEdge-.20),.135,teak,true)
     } else{
      bar(b.q(postW,b.y-.15),b.q(postW,b.y+(pier?.42:1.03)),.09,pillar);
      bar(b.q(postW,b.y+(pier?.42:1.03)),b.q(postW,b.y+(pier?.50:1.11)),.093,linen)
     }
    }
   }
  }
  if(roof){
   if(i%2===0){
    for(let dir of [-1,1])bar(b.q(dir*reach,roofEdge-.11),b.q(.05*dir,ridge-.12),.071,'#7e543e',true);
   }
   bar(a.q(0,ridge),b.q(0,ridge),.102,eave);
   if(post&&!b.under){
    bar(b.q(-w/2,roofEdge-.21),b.q(w/2,roofEdge-.21),.23,pillar,true);
    for(let k of sides)bar(b.q(k*reach,roofEdge-.14),b.q(0,ridge-.14),.11,teak,true);
    if(i%8===5){
     let lamp=b.q(0,roofEdge-.88);recorded.lamps.push(lamp);furnishings.pendant(...lamp,.328,roofEdge-.18,true)
    }
   }
  }
  if(post)lastPost=i
 }
}
group=pathGroup;data.routes.forEach(bridge);houseSkin.end();flush();group=world;setFrame();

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
 const {cube}=furnishings,hue=pick(['#c96a50','#447782','#879d74']);
 shifted(x,y,z,ang,()=>{
  furnishings.shadow(0,0,0,1.68,2.83);
  for(let d of [-1,1]){
   cube(.406*d,.198,0,.077,.118,2.16,'#905536');
   for(let k of [-1,1])cube(.396*d,.12,.83*k,.064,.24,.079,eave)
  }
  cube(0,.166,.03,.91,.065,2.04,teak);
  cube(0,.329,.316,.91,.207,1.401,linen,.061,1);
  cube(0,.478,-.715,.91,.22,.848,linen,.07,1,.419);
  cube(0,.701,-.893,.664,.122,.286,'#f3e0b9',.056,1,.419);
  cube(0,.449,.56,.95,.042,.426,hue,.018,1);
  for(let k of [-1,1]){
   cube(0,.472,.56+.15*k,.95,.008,.02,linen);
   cube(.484*k,.287,.56,.029,.323,.426,hue,0,1)
  }
 })
}
function parasol(x,z,r,y=2){
 bar([x,y,z],[x,y+2.9,z],.047,pillar);bar([x,y,z],[x,y+.12,z],.292,edge);
 for(let i=0;i<10;i++){
  let a=i*TAU/10,b=(i+1)*TAU/10,pt=(t,h,m=1)=>[x+r*m*cos(t),y+h,z+r*m*sin(t)];
  let top=[x,y+2.84,z],col=i%2?linen:'#e9d9b6';
  tri(top,pt(a,2.16),pt(b,2.16),col);
  bar([x,y+2.81,z],pt(a,2.137),.026,oakColor(),true);
  bar([x,y+1.98,z],pt(a,2.47,.49),.019,oakColor(),true);
  for(let j=0;j<4;j++){
   const v=(m,k)=>{let t=m/4,l=pt(a,2.16),u=pt(b,2.16);return [l[0]+(u[0]-l[0])*t,y+(k?2.06-.083*sin(PI*t):2.16),l[2]+(u[2]-l[2])*t]};
   quad(v(j,0),v(j+1,0),v(j+1,1),v(j,1),col)
  }
 }
 function oakColor(){return '#ba8a56'}
}
function sofa(x,z,w=3,y=2){
 solidAt(x,z,w,1.02,0,y,y+1.06);
 const {cube,glassware}=furnishings;
 furnishings.shadow(x,y,z,w*1.37,1.93);furnishings.shadow(x,y,z+1.5,w*.872,1.47);
 // timber slats and hand-sewn welting on the return side
 for(let j=0;j<Math.ceil(w/.124);j++)cube(x-w/2+.06+j*.124,y+.52,z-.526,.086,.583,.049,'#986240');
 cube(x,y+.836,z-.52,w,.083,.14,'#6d4930');
 let count=Math.max(2,Math.round(w/1.44)),length=(w-.331)/count;
 cube(x,y+.20,z,w,.191,1.02,'#84512e');
 cube(x,y+.503,z-.43,w,.67,.126,pillar);
 for(let i=0;i<count;i++){
  let u=x+length*(i-(count-1)*.5);
  cube(u,y+.402,z+.07,length-.012,.23,.895,linen,.051,1);
  cube(u,y+.715,z-.298,length-.019,.671,.225,'#f7ead5',.068,1,-.13)
 }
 for(let m of [-1,1]){
  cube(x+m*(w/2-.113),y+.54,z,.207,.54,1.03,linen,.053,1);
  cube(x+m*(w/2-.11),y+.118,z-.326,.101,.236,.117,dark);
  cube(x+m*(w/2-.11),y+.118,z+.392,.101,.236,.117,dark);
  cube(x+m*(w/2-.533),y+.748,z+.009,.51,.485,.19,m===1?furnishings.color:'#d78266',.083,1,-.21,-.25*m,.173*m);
  if(w>3.3)cube(x+m*(w/2-.95),y+.706,z+.069,.437,.389,.162,'#cab58c',.072,1,-.241,-.18*m,-.1*m)
 }
 cube(x,y+.38,z+1.5,w*.62,.116,.82,teak,.033);
 for(let k of [-1,1])cube(x+k*w*.21,y+.17,z+1.5,.145,.34,.63,eave);
 glassware(x,y+.438,z+1.47,w*.62)
}

function hip(x,y,z,w,d,h,shade='#b48154'){
 let x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,r=max(.15,(w-d)*.5),a=[x0,y,z0],b=[x1,y,z0],c=[x1,y,z1],f=[x0,y,z1],u=[x-r,y+h,z],v=[x+r,y+h,z];
 box(x,y-.135,z,w,.26,d,'#603d2c');box(x,y-.28,z,w-.25,.11,d-.24,teak);
 for(let [p,q,ap,bp] of [[a,b,u,v],[b,c,v,v],[c,f,v,u],[f,a,u,u]]){
 let steps=Math.ceil(d/.53);
 const pt=(s,t,i)=>s.map((m,j)=>m+(t[j]-m)*i);
 for(let i=0;i<steps;i++){let t=i/steps,k=(i+1)/steps;quad(pt(p,ap,t),pt(q,bp,t),pt(q,bp,k),pt(p,ap,k),color(shade,rng(.87,1.025)))}
 houseSkin.sides(p,q,ap,bp,hypot(h,d*.5),shade);
 const edge=bar;edge([p[0],p[1]-.135,p[2]],[q[0],q[1]-.135,q[2]],.079,'#a67750',true);
 bar([p[0],p[1]-.266,p[2]],[q[0],q[1]-.266,q[2]],.041,'#472b1c',true);
 bar(p,q,.09,eave,true);bar(p,ap,.084,eave)
 }bar(u,v,.11,eave)
}
function planter(x,z,r=.46,y=2){
 const h=r*1.14;furnishings.shadow(x,y,z,r*3.91,r*3.70);
 furnishings.lathe(x,y,z,[[.62*r,0],[.74*r,.035],[.98*r,h*.67],[r,h],[r*.894,h*1.06],[r*.822,h*.92],[.84*r,h*.87]],'#b8774f',0,16);
 furnishings.lathe(x,y,z,[[r,h*.87],[1.04*r,h*.91],[1.02*r,h],[.92*r,h*1.049]],'#f2d6b1',0,16);
 furnishings.lathe(x,y,z,[[.85*r,h*.91],[0,h*.90]],'#563a2c');
 for(let j=0;j<11;j++){
 let a=j*2.4,b=(.9+j*.087)*r,top=(3.87-j*.23)*r,
 p=[x,y+h,z],m=[x+cos(a)*b*.47,y+h+top*.77,z+sin(a)*b*.47],q=[x+cos(a)*b,y+h+top*.87,z+sin(a)*b],c=j%2?'#609043':'#486d35';
 for(let k of [-1,1]){
   let s=[m[0]+k*r*.311*sin(a),m[1]-.067,m[2]-k*r*.311*cos(a)];tri(p,s,m,k===1?c:'#3a7047');tri(m,s,q,k===1?'#7ca951':c)
 }
 }
}
function bench(x,z,y,w){
 solidAt(x,z,w,2.79,0,y,y+1.04);
 const {cube,tableware}=furnishings;
 cube(x,y+.721,z,w,.111,1.6,'#a97448',.032);
 for(let j of [-1,1]){
  cube(x+j*w*.36,y+.339,z,.217,.679,1.38,eave);
  cube(x+j*w*.36,y+.082,z,.305,.128,1.47,'#84552c')
 }
 cube(x,y+.44,z,w*.72,.18,.12,pillar);
 tableware(x,y+.781,z,w);
 for(let j=0;j<4;j++)for(let k of [-1,1]){
  let xx=x+w*(j-1.5)/4;furnishings.shadow(xx,y,z+k*1.18,1.1,1.12);
  cube(xx,y+.406,z+1.128*k,.66,.071,.613,eave);
  cube(xx,y+.494,z+1.128*k,.66,.141,.613,'#f4e5cd',.038,1);
  for(let m of [-1,1]){
   cube(xx+m*.27,y+.205,z+k*.924,.056,.41,.057,eave);
   cube(xx+m*.27,y+.543,z+k*1.418,.053,1.078,.058,eave,0,0,.089*k)
  }
  cube(xx,y+.81,z+k*1.416,.512,.367,.063,'#bd935e',0,8,.087*k);
  cube(xx,y+1.039,z+k*1.45,.624,.09,.078,pillar,.025);
  cube(xx,y+.634,z+k*1.413,.573,.051,.061,pillar)
 }
}
// One thin, front-facing glazing pass per window. Side-facing sheets
// stay translucent from both rooms and terraces, while their bronze tracks
// draw opaque first. Back-of-house and cabin screens keep the smoked tint.
const villaGlass=new T.MeshPhongMaterial({side:T.FrontSide,transparent:true,depthWrite:false,opacity:.186,shininess:85,specular:0x82afb7});
withFinish(villaGlass,'reflections');
const villaShade=villaGlass.onBeforeCompile;
villaGlass.customProgramCacheKey=()=> 'twin-bay-house-glass';
villaGlass.onBeforeCompile=function(program){
 villaShade.call(this,program);
 program.fragmentShader=program.fragmentShader.replace('#include <alphatest_fragment>',`
 diffuseColor.a+=.46*glancing;
 #include <alphatest_fragment>`);
};
function caneSeat(x,y,z,yaw,palette){
 const {cube,vertices,shadow}=furnishings;
 shifted(x,y,z,yaw,()=>{
  const {p,t}=vertices(0,0,0,'#b57a41',8);
  for(let i=0;i<=24;i++){
   const a=-1.86+3.72*i/24,X=.54*sin(a),Z=-.48*cos(a),h=.95+.16*cos(a);
   p(X*.96,.35,Z*.94,i/24,0,.65);
   p(X*1.04,h,Z*1.09,i/24,1);
   const j=i*2;
   if(i)t(j-2,j-1,j,j,j-1,j+1);
   if(i%4===0)cube(X,.35+(h-.36)/2,Z,.033,h-.35,.042,'#946036');
   if(i>0)cube(.56*sin(a-.077),.949+.16*cos(a-.077),-.521*cos(a-.077),.099,.044,.05,'#805738',0,0,0,.077-a)
  }
  for(let i of [-1,1])for(let j of [-1,1]){
   cube(.337*i,.186,.277*j,.061,.438,.066,pillar,0,0,-.179*j,0,.195*i)
  }
  cube(0,.356,0,.946,.131,.81,'#996439',.057);
  cube(0,.483,.037,.936,.238,.851,'#f1e7cf',.104,1);
  cube(.05,.771,-.212,.608,.467,.185,palette,.091,1,-.22,.31,-.09);
  shadow(0,0,.0,1.84,1.66)
 })
}
function houseFern(x,y,z,r){
 const {lathe,vertices,shadow}=furnishings;
 shadow(x,y,z,r*4,r*3);
 lathe(x,y,z,[[.62*r,.0],[.63*r,.058],[.98*r,1.17*r],[.96*r,1.39*r],[.875*r,1.414*r],[.78*r,1.19*r],[0,r]],'#9f6148',0,20);
 lathe(x,y,z,[[.97*r,1.12*r],[.991*r,1.18*r],[.999*r,1.26*r]],cream,0,20);
 for(let j=0;j<15;j++){
  const len=r*(1.21+.192*j),full=.35+.02*(15-j),{p,t}=vertices(x,y+1.19*r,z,['#528348','#669053','#305b31','#63863f'][j%4],11,0,j*2.359);
  for(let k=0;k<10;k++){
   const u=k/9,A=full*r*pow(sin(u*PI),.66);
   const h=(u*.87+.33*sin(u*PI))*len,Z=u*r*(2.56-.108*j);
   for(let sign of [-1,0,1]){
    p(A*sign+.077*u*sin(j*1.42),h-.245*A*abs(sign),Z+.33*A*abs(sign),.5+sign*.5,u,.56+.42*u+.08*sign)
   }
   if(k)for(let o=0;o<2;o++){const i=k*3+o;t(i-3,i,i-2,i-2,i,i+1)}
  }
 }
}
function ceilingFan(x,y,z,h,r){
 // Thin, reversible five-blade resort fan and cylindrical rose.
 const {cube,lathe,vertices}=furnishings;
 lathe(x,y,z,[[.103,-.154],[.234,-.085],[.228,.032],[.108,.088],[.028,.139],[.028,h],[.133,h],[.139,h+.075]],'#635143',0,16);
 for(let i=0;i<5;i++){
  const {p,t}=vertices(x,y,z,i%2?pillar:'#916039',0,.0,i*TAU/5,.0);
  for(let j=0;j<=4;j++){
   const d=j*.25,K=d*(1-d);
   for(let m of [-1,1])p((.062+.37*K)*m+.073*d,.03*m+.058*K,.16+d*r,d,.5+.5*m);
   let k=j*2;if(j)t(k-2,k-1,k,k,k-1,k+1)
  }
 }
}
function reedScreen(x,y,z,w,h,endColor){
 const {cube}=furnishings;
 for(let i=0;i<14;i++)cube(x+w*((i+.5)/14-.5),y+h*.5,z,.075,h,.134,i%2?pillar:'#815734',0,0,0,.14);
 cube(x,y+.15,z,w,.188,.167,endColor);
 cube(x,y+h,z,w,.146,.172,endColor)
}

function dressRoom(x,z,w,d,y,h,hasBeds,open,isThrough){
 const {cube,lamp,vessel,curtain,bouquet,rug,pendant}=furnishings,base=y+.204;
 const palette=furnishings.color;
 // Planks inside, offset from the underside of the enclosed floor.
 furnishings.floorboards(x,base+.005,z,w,d,'#f0d6b2');
 // Stone sill and reveal. Antiglare backing underneath the louvres.
 const half=(w*.5-1.77)/2;
 for(let dir of [-1,1]){
  const xx=x+dir*(1.77+half),zz=z-d*.5;
  furnishings.face(xx,base+h*.5-.15,zz+.271,2*half,h-.30,'#f4e6d0');
  furnishings.face(xx,base+h*.5-.15,zz-.022,2*half,h-.30,'#ebdfcc',PI);
  cube(xx,base+.116,zz+.307,2*half,.227,.09,'#594432');
  cube(xx,base+h-.81,zz+.31,2*half,.146,.14,pillar);
  cube(x+dir*1.743,base+.13,zz+.083,.33,.26,.634,'#ae926d');
  for(let m of [.32,.387])cube(x+dir*1.75,base+m,zz+.083,.246,.044,.50,'#a77b42');
 }
 if(y<3)rug(x,base+.020,z+1.61,2.3,min(d*.62,7),palette==='#347672'?'#d3bc92':'#d6c2a0');
 // Rafters and an open valance across the window head.
 for(let i=-1;i<=1;i++)cube(x,y+h-.584,z+i*d*.426,w+.42,.245,.20,'#805335');
 for(let u=-w*.5+.7;u<w*.5;u+=1.25)cube(x+u,y+h-.565,z,.069,.168,d+.2,teak);
 cube(x,y+h-.604,z+d/2+.18,w-.02,.231,.13,'#af7a48');
 for(let side of [-1,1]){
  const left=x+side*(w/2-.275);
  if(h>3.6&&w>13&&y<3){
   const u=x+side*2.26,v=z-d*.5+.439;
   cube(u,base+1.96,v,.198,.728,.123,'#614632');
   latheLamps(u,base+1.95,v+.14);
   function latheLamps(x,y,z){
    furnishings.lathe(x,y,z,[[.136,-.263],[.136,.26],[.10,.31]],'#e2b780',5,12);
    for(let j of [-1,1])furnishings.lathe(x,y,z,[[.143,j*.174],[.143,j*.23]],'#946338',0,12)
   }
  }
  curtain(left,z+d/2+.28,base,h-.812,-side,1.12);
  const bx=x+side*w*.298;
  // Carved sun medallions inset in shallow timber frames on the return wall.
  if(!open||side===-1){
   const cz=z-d*.5+.315;
   cube(bx,base+1.81,cz,2.89,2.08,.088,'#6e442a');
   cube(bx,base+1.81,cz+.062,2.756,1.942,.048,'#f9eac7');
   cube(bx,base+1.81,cz+.095,2.46,1.68,.044,palette);
   // Paired wall wash lamps. An open console sits flush with the back wall.
   if(y<3&&d>=12){
    cube(bx,base+.81,cz+.237,3.41,.076,.51,pillar,.02);
    cube(bx,base+.18,cz+.232,3.05,.068,.50,teak);
    for(let k of [-1,1]){
     cube(bx+k*1.50,base+.405,cz+.213,.109,.87,.455,eave);
     lamp(bx+k*1.079,base+.853,cz+.227,.152);
    }
    vessel(bx-.3,base+.85,cz+.192,.166,.38,palette);bouquet(bx-.3,base+1.15,cz+.196,.36);
    for(let j=0;j<4;j++)cube(bx+.247,base+.874+j*.037,cz+.231,.47-j*.013,.036,.277,[linen,teak,cream,palette][j],0,1,0,.112*j)
   }
   for(let k=-8;k<=8;k++){
    const q=.36+.245*cos(k*.44);
    cube(bx+k*.132,base+1.747,cz+.122,.055,q*2,.025,'#e7c886')
   }
  }
 }
 if(open){
  const w0=min(w*.29,5.6);
  rug(x-w*.227,base+.026,z+1,w0+1.08,3.83,palette==='#9c5945'?'#dbbd96':'#cdb290');
  for(let i=-1;i<=1;i++)pendant(x-w*.227+i*w0*.293,y+2.73+.18*abs(i),z+1,.42+.034*(1-abs(i)),y+h-.45,i===0)
 }
 if(hasBeds){
  const u=x+w*.28;furnishings.shadow(u,base,z,4.17,3.72);
  rug(u,base+.022,z+.41,4.643,4.331,'#e0c093');
  cube(u,y+.354,z,2.65,.323,2.55,'#936138',.065);
  cube(u,y+.617,z,2.68,.258,2.61,linen,.095,1);
  cube(u,y+.856,z+.381,2.715,.284,2.03,'#fff5e3',.115,1);
  cube(u,y+1.026,z-1.359,3.164,1.464,.188,'#724730',.053);
  cube(u,y+1.278,z-1.227,2.837,.852,.136,'#c69d6d',.052,8);
  for(let j of [-1,1]){
   cube(u+j*.65,y+.928,z-.869,1.132,.467,.47,'#fdf7e6',.14,1,-.32);
   cube(u+j*.535,y+1.005,z-.557,.93,.44,.31,palette,.132,1,-.412);
   cube(u+j*1.93,y+.506,z-1.013,.616,.61,.675,pillar,.036);
   cube(u+j*1.93,y+.625,z-.662,.523,.209,.039,teak);
   cube(u+j*1.93,y+.609,z-.623,.116,.025,.018,'#f8d09a');
   lamp(u+j*1.93,y+.809,z-1,.2);
  }
  furnishings.tapestry(u,y+1.051,z+.87,.76,2.78,palette);
  pendant(u,y+h-1.298,z-.22,.53,y+h-.50,true);
  // Woven divider on the existing headboard, reads from both sides.
  cube(u,y+1.26,z-1.478,3.39,2.1,.203,'#784b31',.037);
  for(let i=-8;i<=8;i++){
   const len=.74+.258*cos(i*.33);
   cube(u+i*.182,y+1.78,z-1.592,.141,len,.083,teak,0,0,0,.08);
  }
  for(let k of [-1,1])cube(u+k*1.68,y+1.247,z-1.479,.134,2.21,.233,'#5b402c');
  if(d>11){
   // Fluted linen trunk and an open wardrobe behind the sleeping pavilion.
   const sx=x+w*.322,sz=z-d/2+.67;
   cube(sx,y+.392,sz,3.31,.398,.625,pillar,.036);
   for(let i=-11;i<=11;i++)cube(sx+i*.14,y+.38,sz+.343,.098,.396,.035,teak);
   for(let i of [-1,1])cube(sx+1.57*i,y+1.52,sz,.137,2.65,.595,pillar);
   cube(sx,y+2.84,sz,3.42,.141,.651,teak);
   cube(sx,y+2.536,sz,3.14,.044,.053,teak);
   for(let i of [-1,0,1]){
    const X=sx+.793*i;
    cube(X,y+2.364,sz,.018,.32,.029,'#b29a71');
    for(let a of [-1,1])cube(X+a*.153,y+2.16,sz,.33,.047,.023,teak,0,0,0,0,-.27*a);
    cube(X,y+1.45,sz,.568,1.454,.198,[linen,'#95a6a1','#daad90'][i+1],.057,1,0,i*.096);
    cube(X,y+1.34,sz+.10,.564,.063,.023,cream,0,1)
   }
   furnishings.shadow(sx,y+.215,sz,4.72,1.5)
  }
  if(w>14){
   const window=x+w*.355,v=z+d*.268;
   rug(window,base+.015,v,3.146,2.53,'#d5b68c');
   caneSeat(window-1.161,base+.013,v+.09,.646*180/PI,palette);
   caneSeat(window+1.131,base+.013,v-.18,-.986*180/PI,'#ac7856');
   houseFern(x+w*.44,base,z+d*.137,.317);
   pendant(window,y+h-1.518,v,.357,y+h-.49);
   // Low round table for a book and a drink near the window, away from main path.
   furnishings.lathe(window,base,v,[[.376,0],[.4,.071],[.143,.18],[.12,.41],[.485,.444],[.49,.501],[0,.504]],'#936544',0,20);
   furnishings.shadow(window,base,v,1.63,1.28);
   for(let n=0;n<2;n++)cube(window-.099,base+.528+n*.043,v,.37,.041,.256,n?linen:palette,0,1,0,.18*n);
   vessel(window+.265,base+.51,v-.08,.077,.124,'#bb7249')
  }
 }else if(y>6){
  rug(x,y+.211,z,w*.68,d*.74,'#d0b78e');
  sofa(x,z-.81,3.59,base)
 }
 if(isThrough&&h>5){
  houseFern(x+8.557,base,z+5.631,.524);
  houseFern(x-8.545,base,z+4.3,.481);
  ceilingFan(x,y+h-1.23,z-2.51,.768,2.27);
  // Family lounge, leaving a 3.5m gallery along the axis of the bedroom wings.
  rug(x+5.247,base+.012,z+1.91,7.7,6.7,'#e6cba3');
  shifted(x+5.71,0,z+.533,0,()=>{
   let cap=capturing;capturing=false;
   sofa(0,0,3.75,base);
   for(let k of [-1,1])shifted(k*2.716,0,1.12,-90*k,()=>sofa(0,0,2.677,base));
   capturing=cap
  });
  for(let k=-1;k<=1;k++)pendant(x+5.7+1.48*k,y+3.9+.38*abs(k),z+2,.77,y+h-.42,true)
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
 let hasBed=base<=2.2&&(!through||!open);
 dressRoom(x,z,w,d,base,h,hasBed,open,through);
 if(hasBed)solidAt(x+w*.28,z,2.67,2.6,0,2,3.4);
 if(!through)for(let dir of [-1,1]){
 let xx=x+dir*(w/2-.19);
 box(xx,base+h*.48,z-.4*d,.42,h*.96,d*.25,'#dcbd90');
 furnishings.face(xx-dir*.23,base+h*.5,z-.385*d,d*.215,h*.96,'#ded3c2',-dir*PI/2);
 furnishings.face(xx+dir*.23,base+h*.5,z-.385*d,d*.22,h*.96,'#decaaf',dir*PI/2);
 const footTrim=xx-dir*.182;
 furnishings.cube(footTrim,base+.215,z,.18,.13,d,'#65452b');
 furnishings.cube(footTrim,base+h-.526,z,.15,.168,d,'#5a3726');
 box(xx,base+h*.46,z+.08*d,.21,h*.9,d*.73,'#436c69',0,villaGlass);
 const lintel=(u,v,dy,hh,ww=.07)=>furnishings.cube(u,base+dy,v,ww,hh,.078,'#593829');
 for(let i=0;i<=7;i++)lintel(xx-dir*.119,z-d*.28+i*d*.109,h*.46,h*.92);
 for(let k of [.07,.84])furnishings.cube(xx-dir*.122,base+h*k,z+.08*d,.118,.092,d*.739,pillar);
 furnishings.cube(xx,base+h*.45,z+.467*d,.435,h*.90,d*.064,'#795034');
 shifted(xx-dir*.316,0,z+d*.09,-dir*90,()=>{
  for(let k of [-1,1])furnishings.curtain(k*d*.323,0,base+.216,h-.823,-k,.93)
 });
 for(let j=0;j<=7;j++)box(xx+dir*.12,base+h*.45,z-d*.28+j*d*.109,.14,h*.93,.128,pillar)
 }
 let bays=Math.ceil(w/4.3),bay=w/bays;
 for(let i=0;i<=bays;i++){
 let xx=x-w/2+i*bay;
 box(xx,base+h/2,z+d/2,.22,h,.23,pillar);
 furnishings.cube(xx,base+.392,z+d/2,.307,.38,.324,'#c3a07a');
 furnishings.cube(xx,base+.65,z+d/2,.263,.048,.262,'#563924');
 furnishings.cube(xx,base+h-.81,z+d/2,.322,.152,.367,'#563924');
 furnishings.shadow(xx,base+.218,z+d/2-.13,.97,.73);
 if(i===bays)continue;
 let fill=(!open&&abs(i+.5-bays*.5)>.9)||(!through&&(i<1||i===bays-1));
 if(i>0&&i<bays&&(!through||h>5)&&abs(i-.5*bays)>=.71){
  furnishings.curtain(xx+.105,z+d/2+.18,base+.201,h-.81,1,.728);
  furnishings.curtain(xx-.105,z+d/2+.18,base+.201,h-.81,-1,.562);
 }
 if(fill){
 box(xx+bay/2,base+h*.46,z+d/2-.25,bay-.05,h*.90,.075,i%2?'#48706a':'#385a57',0,villaGlass);
 furnishings.cube(xx+bay/2,base+h*.46,z+d/2-.31,.077,h*.907,.105,'#51382c');
 for(let k of [.07,.84])furnishings.cube(xx+bay*.5,base+h*k,z+d/2-.31,bay,.092,.114,pillar);
 box(xx+bay/2,base+h*.46,z+d/2-.16,.073,h*.89,.11,teak);
 box(xx+.31,base+h*.45,z+d/2-.17,.36,h*.86,.08,'#e6dabe');
 box(xx+bay-.24,base+h*.45,z+d/2-.17,.23,h*.86,.08,'#fff3db')
 }else if(through&&open){
   let u=xx+bay/2;
   if(i===0||i===bays-1)furnishings.pendant(u,top-1.82,z+d*.36,.41,top-.45)
  }
 }
 if(through&&h>5)for(let j of [-1,1]){
  const ZZ=z+d*.5-.28;
  reedScreen(x+j*(w*.5-1.06),base+.21,ZZ,1.63,h-.764,eave)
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
 for(let j=0;j<=Math.ceil(w/1.15);j++)furnishings.cube(x-w/2+w*j/Math.ceil(w/1.15),h+1.62,z,.143,.173,d+2.03,'#784830');
 for(let j of [-1,0,1])furnishings.cube(x,h+1.454,z+j*(d*.48),w+1.83,.223,.224,'#693d26');
 if(w!==34){
  for(let j of [-1,1])furnishings.pendant(x+j*w*.26,h+.407,z+.26,.49,h+1.55,true);
  for(let j of [-1,1])for(let k of [-1,1])furnishings.curtain(x+j*(w/2-.19),z+k*d/2,2.025,h-.73,-j,.92)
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
 furnishings.color=({A:'#347672',B:'#707d47',E1:'#41738a',E2:'#28766e',E3:'#ae6745',D:'#a55638',G:'#80926b',F:'#c67354',J:'#364c66',C2:'#87703e',L:'#588776'})[s.id]||'#367b7e';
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
 furnishings.pendant(x,4.98+.21*abs(k),1.79,k===0?.624:.503,6.94,k===0)
 }
 }
 ceilingFan(-1,6.02,.807,.81,2.066);
 furnishings.floorboards(0,2.008,.3,37.98,20.96,'#f1ddbf');
 box(-1,3.55,-5.2,14,3.1,.66,teak);box(-1,2.59,-3.8,12.8,1.18,1.13,linen);
 for(let k of [-1,1]){
  houseFern(k*14.36,2.0,4.976,.569);
  houseFern(k*11.81,2.0,-6.631,.553);
  furnishings.rug(8.43*k,2.024,1.79,8.0,4.41,'#d4ad76');
  furnishings.rug(6*k,2.024,7.145,5.845,3.32,'#c9b07d');
  for(let j of [-1,1])furnishings.curtain(k*16.63,j*7.92,2,4.33,-k,1.47)
 }
 for(let j=0;j<3;j++){
  box(-1,3.62+.476*j,-4.373,12.7,.079,.548,pillar);
  for(let a=-16;a<=16;a++){
   if((a*j+a+3)%9===0)continue;
   const color=['#31675b','#cb9152','#495d51','#894033','#e6d7b4','#2b575a'][(30+a+j*7)%6];
   const x=-1+a*.351,y=3.672+j*.476;
   furnishings.lathe(x,y,-4.299,[[.078,0],[.078,.216],[.036,.256],[.036,.356],[0,.356]],color,0,8);
   furnishings.lathe(x,y,-4.299,[[.08,.048],[.08,.157]],linen,0,8)
  }
 }
 for(let j=-4;j<=4;j++){
  const x=j*1.13;
  furnishings.lathe(x,2,-2.72,[[.27,0],[.27,.077],[.065,.123],[.063,.661],[.27,.667],[.27,.712],[0,.714]],'#805432');
  furnishings.lathe(x,2.715,-2.72,[[.27,0],[.283,.096],[.24,.118],[0,.118]],'#427e78');
  furnishings.lathe(x,2.324,-2.72,[[.207,0],[.217,.019],[.182,.038]],'#e7b970')
 }
 for(let i=-6;i<=6;i++){box(-1+i,3.83,-4.71,.146,3.26,.377,pillar)}
 for(let j of [-1,1]){
  box(j*5.1,3.19,-3.8,2.1,.09,1.21,teak);
  for(let i=0;i<3;i++)bar([j*5.1+i*.417-.42,3.21,-3.82],[j*5.1+i*.417-.42,3.39,-3.82],.141,linen)
 }
 

 rimGarden(37,9.58);stepFront(8.4,10.8);break;
 case 'Q':
 deck(21.7,17.55,0,.05,true);yoke(0,0,4.04,18,12,'#b17a46',true);
 sofa(0,-2.6,4.1);for(let k of [-1,1]){
 shifted(k*5.78,0,.05,-k*90,()=>sofa(0,0,4.1));
 rail(10.66*k,-8.5,10.66*k,8.67);planter(8.7*k,7.4,.69);
 rail(10.66*k,-8.5,3.4*k,-8.5)
 }
 furnishings.rug(0,2.013,3.95,5.89,4.0,'#a9bcad');
 furnishings.pendant(0,4.56,3.965,.539,5.746);
 for(let k of [-1,1]){furnishings.rug(k*5.37,2.017,0,3.86,5.46);furnishings.lamp(k*4.11,2.026,-4.67,.23)}
 ceilingFan(0,5.03,-2.742,.612,1.48);
 for(const j of [-1,1])houseFern(7.25*j,2.0,-4.35,.488);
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
 furnishings.pendant(0,5.02,0,.48,6.34,true);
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
  for(let m of [3.65,6.32,9.01]){
   const x=k*m;
   furnishings.cube(x,3.64,-2.729,.227,.528,.05,'#fff7d0',0,1);
   furnishings.cube(x,3.91,-2.702,.247,.037,.047,'#c17948');
  }
  for(let a=0;a<3;a++){
   let x=k*(4.13+a*1.9);
   furnishings.cube(x,4.671,-2.695,.366,.318,.045,'#f3c373',0,1,0,0,.71)
  }
 }
 for(let i=0;i<4;i++){kayak(-8.55+i*1.47,2.225,4.36,-6,i%2?'#d78149':'#efc660');board(3.73+i*1.46,2.13,4.78,4,i%2?'#78c1bc':'#cf8751')}
}
{
 const s=byId.L;setFrame(s.x,s.z,s.rotation);
 deck(19.68,12.62,0,0,true);
 yoke(0,0,4.55,17,10.09,'#bb8353',true);
 ceilingFan(0,5.337,0,.828,1.72);
 furnishings.rug(0,2.027,0,3.4,10.763,'#a47952');
 for(let side of [-1,1]){
  houseFern(3.64*side,2,4,.463);
  furnishings.lamp(3.041*side,2,4.447,.29);
 }
 for(let k of [-1,1]){
 shifted(6.82*k,0,0,-k*90,()=>sofa(0,0,5.18));
  furnishings.rug(6.16*k,2.026,0,3.62,6.24,'#d2bd96');
  for(let j of [-1,1]){planter(7.62*k,4.05*j,.53);rail(9.68*k,j*6.15,2.87*k,j*6.15)}
 rail(k*9.68,-6.07,k*9.68,6.07)
 }
 setFrame();
 for(let j=0;j<10;j++){
  cleat(-9.25+j*4.27,-128.29);
  if(j%2===0)furnishings.lamp(-9.25+j*4.27,2.268,-128.29,.136)
 }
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
 furnishings.lamp(x+1.19,groundY(x+1.19,z+2.3),z+2.3,.25);
 setFrame(x,z,98);sunpair(0,0,y);setFrame()
}
flush();



furnishings.finish();houseSkin.end();
