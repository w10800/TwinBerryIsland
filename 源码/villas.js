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
  c=color(shade),n=max(4,Math.ceil(rises/.338));
  for(let j=0;j<n;j++){
   const t=j/n,k=(j+1)/n,p=ofs(mix(a,u,t),.079),q=ofs(mix(b,v,t),.079),r=ofs(mix(b,v,k),.039),s=ofs(mix(a,u,k),.039);
   const w=pos.length/3,lum=.973+.025*sin(j*1.638);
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
  const mat=new T.MeshPhongMaterial({polygonOffset:true,polygonOffsetFactor:-.37,polygonOffsetUnits:-2,side:T.DoubleSide,vertexColors:true,shininess:11,specular:0x171614});
  mat.customProgramCacheKey=()=> 'resort-shingles-v6';
  mat.onBeforeCompile=shader=>{
   const roof=atlas.roof||null,raised=!!(roof&&atlas.roofN);
   shader.uniforms.cedarTex={value:roof||lut};
   shader.uniforms.cedarRelief={value:raised?atlas.roofN:lut};
   shader.vertexShader='attribute float lipDepth; varying vec2 roofUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n roofUV=uv;transformed.y+=.021-lipDepth*mix(.23,1.,smoothstep(7.,17.,distance(cameraPosition,position)));');
   shader.fragmentShader='varying vec2 roofUV; uniform sampler2D cedarTex; uniform sampler2D cedarRelief;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=roofUV*vec2(.213,.249);vec2 q=roofUV*vec2(4.5,2.91);
    vec3 raw=texture2D(cedarTex,p).rgb;
    float varyN=${roof?'clamp(.43+dot(raw,vec3(.98,2.24,.65)),.42,1.8)':'(.64+raw.r*.52+raw.g*.18)'};
    q.x+=.5*mod(floor(q.y),2.);
    vec2 cellUV=fract(q);
    float edge=1.-smoothstep(.0,.015+min(.067,fwidth(q.x)*.31),min(cellUV.x,1.-cellUV.x));
    float seam=1.-smoothstep(.0,.029+min(.042,fwidth(q.y)*.16),min(cellUV.y,1.-cellUV.y));
    float tileN=fract(sin(dot(floor(q),vec2(13.89,77.93)))*4685.23);
    float distFade=1.-smoothstep(.114,.59,max(fwidth(q.x),fwidth(q.y)));
    diffuseColor.rgb*=varyN*mix(.94,.88+tileN*.21-.21*edge-.13*seam,distFade);
    diffuseColor.rgb*=vec3(.622,.70,.772)*(1.+.038*sin(roofUV.x*1.23+roofUV.y));`);
   if(raised)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 rx=dFdx(-vViewPosition),ry=dFdy(-vViewPosition);vec2 ux=dFdx(p),uy=dFdy(p);
    vec3 tt=cross(ry,normal)*ux.x+cross(normal,rx)*uy.x;
    vec3 bb=cross(ry,normal)*ux.y+cross(normal,rx)*uy.y;
    vec2 relief=(texture2D(cedarRelief,p).xy-.5)*1.27;
    normal=normalize(normal+(tt*relief.x+bb*relief.y)*inversesqrt(max(1e-10,max(dot(tt,tt),dot(bb,bb)))));`);
  };
  const mesh=new T.Mesh(g,mat);mesh.name='Cedar roof courses';mesh.receiveShadow=false;group.add(mesh);
  pos.length=cols.length=ix.length=uv.length=reliefDepth.length=0
 }
 return {sides,curvy,end}
})();


const furnishings=(()=>{
// Surface depth, corner occlusion, sheen and linen. Read the same online/offline
// material atlas as the rest of the island; no per-room assets or shader variants.
 const samples=typeof islandTextures!=='undefined'?islandTextures:{};
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:18,specular:0x151311});
 mat.customProgramCacheKey=()=> 'woven-residence-v6';
 mat.onBeforeCompile=shader=>{
  const uniforms=shader.uniforms;
  uniforms.linenDusk=nightMix;uniforms.sunPanel=fx.dir;uniforms.finWeave={value:lut};uniforms.breeze=waveTime;
  for(const k of ['wood','woodN','fabric','fabricN','stone','stoneN'])uniforms['decor_'+k]={value:samples[k]||lut};
  shader.vertexShader='attribute vec3 finishUV; varying vec3 woven; varying vec3 centrePos; uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   woven=finishUV;
   if(finishUV.z>3.5 && finishUV.z<4.5){
    float rise=finishUV.y,loose=(1.-rise)*(1.-exp(-pow(abs(rise-.34)*11.,2.)));
    transformed.x+=loose*.046*sin(position.y*1.12+position.x*.55+breeze*.81)*sin(position.y*.62+position.x*.16+breeze*.45);
    transformed.z+=loose*.029*cos(position.x*.44+breeze*.93);
   }
   centrePos=transformed;`);
  shader.fragmentShader=`
  varying vec3 woven; varying vec3 centrePos;
  uniform float linenDusk; uniform vec3 sunPanel;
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
   }else if((kind>.5&&kind<2.5)||abs(kind-4.)<.25||abs(kind-10.)<.25||abs(kind-15.)<1.45||abs(kind-21.)<.32){
    vec2 coord=localUV*.92;bumpCoord=coord;
    vec3 thread=texture2D(decor_fabric,coord).rgb;
    vec2 warp=sin(coord*465.);
    float tweed=min(1.,21.*viewAttenuation)*.026*warp.x*warp.y;
    diffuseColor.rgb*=1.+tweed+.22*(nthread.b-.5);
    diffuseColor.rgb*=${samples.fabric?'clamp(.72+.67*pigment(thread),.52,1.27)':'(.77+.47*pigment(thread))'};
    relief=${samples.fabricN?'(texture2D(decor_fabricN,coord).xy-.5)*1.11':'(nthread.rg-.5)*.31'};
    clothSheen=.02;
    if(kind<1.5||abs(kind-10.)<.25){
     vec2 distEdge=min(fuv,1.-fuv);
     float seamLine=min(distEdge.x,distEdge.y);
     float crease=exp(-abs(seamLine)*13.)*sin(fuv.y*57.+sin(fuv.x*21.)*1.5+6.*fuv.x);
     diffuseColor.rgb*=1.-.11*crease-.09*exp(-136.*abs(seamLine-.067));
     relief.y+=.14*crease;
     if(kind>9.5){
      vec2 mosaic=fuv*vec2(5.,5.);
      float medallion=dot(abs(fract(mosaic)-.5),vec2(1.));
      float accent=1.-smoothstep(.024,.044+fwidth(medallion)*.25,abs(medallion-.4));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.82,.58),.31*accent*viewAttenuation);
     }
    }else if(kind<2.5){
     vec2 border=abs(fuv-.5)*2.;
     float r=max(border.x,border.y);
     vec2 diamond=abs(fract(fuv*vec2(23.,15.))-.5);
     float zig=abs(diamond.x+diamond.y-.5);
     float edge=min(abs(r-.899),abs(r-.93));
     if(r>.96||edge<.013||abs(r-.76)<.014||r>.771&&r<.88&&zig<.116)diffuseColor.rgb*=.40;
     else diffuseColor.rgb*=.922+.14*sin(zig*20.);
    }else if(abs(kind-4.)<.2){
     float hem=1.-smoothstep(.046,.052,fuv.y);
     diffuseColor.rgb*=1.13-.25*hem-.109*(1.-smoothstep(.005,.026,min(fuv.x,1.-fuv.x)));
     float t=abs(fuv.y-.054);diffuseColor.rgb*=1.-.299*(1.-smoothstep(.0015,.0038,t));
     clothSheen=.088;
    }else if(abs(kind-15.)<.3){
     float band=min(fuv.y,1.-fuv.y);
     float bead=min(abs(band-.127),abs(band-.078));
     float over=1.-smoothstep(.004,.009,bead);
     float fig=abs(fract(fuv.x*37.)-.5)+abs(fract(fuv.y*5.7)-.5);
     float yarn=1.-smoothstep(.0,.043,abs(fig-.375));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.613,.326),over*.81+yarn*.17);
     diffuseColor.rgb*=.86+.15*thread.r;
    }else if(abs(kind-16.)<.4){
     float border=1.-smoothstep(.002,.005,abs(fuv.y-.11));
     diffuseColor.rgb*=1.-.069*border+.033*cos(36.*fuv.y);
     clothSheen=.049;
    }else if(abs(kind-21.)<.4){
     float line=1.-smoothstep(.912,.952,fuv.y);
     diffuseColor.rgb*=.78+.215*line;
     clothSheen=.052;
    }
   }else if(abs(kind-3.)<.3||abs(kind-8.)<.3){
    vec2 meshUV=fuv*(kind>7.5?vec2(71.,29.):vec2(49.,23.));
    float lattice=abs(sin(meshUV.x*3.14159+.35*sin(meshUV.y*3.14159)))*abs(cos(meshUV.y*3.14159));
    if(lattice>.698&&fuv.y>.08&&fuv.y<.946&&max(fwidth(meshUV.x),fwidth(meshUV.y))<.7)discard;
    diffuseColor.rgb*=.413+.767*lattice+.121*nthread.g;
    relief=(fract(meshUV)-.5)*.14;
   }else if(abs(kind-18.)<.3){
    vec3 husk=texture2D(finWeave,fuv*vec2(5.13,.64)).rgb;
    diffuseColor.rgb*=.617+.735*husk.b+.284*(husk.r-.5);
    relief=(husk.bg-.5)*.39;
   }else if(abs(kind-17.)<.3){
    vec2 uvStone=localUV*.395;vec3 hard=texture2D(decor_stone,uvStone).rgb;
    diffuseColor.rgb*=.521+1.16*pigment(hard)+.126*nthread.y;
    relief=(texture2D(decor_stoneN,uvStone).rg-.5)*.89;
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
   specularStrength=abs(kind-13.)<.23?1.62:kind<.5?.72:.31;
   `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   if(abs(kind-5.)<.35)totalEmissiveRadiance+=vec3(1.,.59,.22)*(.48+linenDusk*1.54);
   if(abs(kind-3.)<.35)totalEmissiveRadiance+=vec3(.75,.31,.045)*(.183+linenDusk*.43);
   float sheen=1.-clamp(abs(dot(normal,normalize(vViewPosition))),.0,1.);
   if(abs(kind-4.)<.24||abs(kind-21.)<.21){
     vec3 incoming=mat3(viewMatrix)*sunPanel;
     float back=.5+.5*dot(-normal,incoming);
     totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.94,.818)*(.077+.338*pow(back,2.))*(1.-.67*linenDusk);
   }
   totalEmissiveRadiance+=vec3(.85,.64,.46)*clothSheen*sheen*sheen;`).replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
    if(abs(kind-19.)<.21){material.specularColor=vec3(.12,.093,.061);material.specularShininess=64.;material.specularStrength=.73;}
    if(abs(kind-13.)<.21){material.specularColor=vec3(.52,.315,.126);material.specularShininess=51.;}
   `);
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
  const fixed=M.clone(),b=bucket(fixed.elements[12],fixed.elements[14]),offset=b.p.length/3,cc=color(c);
  return {p:(a,h,d,u,w,k=1)=>{
    v.set(a,h,d).applyMatrix4(fixed);b.p.push(v.x,v.y,v.z);
    b.f.push(u,w,m);b.c.push(cc.r*k,cc.g*k,cc.b*k)
   },t:(...idx)=>{for(const i of idx)b.i.push(i+offset)}}
 }
 const textiles=createTextiles(vertices,cube,lathe);
 const {cord,runner,duvet,curtain,grid}=textiles;
 function cube(x,y,z,w,h,d,c,r=0,m=0,rx=0,ry=0,rz=0){
  if(m===1&&r>=.047&&w>.32&&min(h,d)>.113&&h<1.26){
   const throwPillow=d<h&&w<.93&&h>.3&&r>.07;
   return textiles.cushion(x,y,z,w,h,d,c,r,throwPillow?10:1,rx,ry,rz)
  }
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
 function tapestry(x,y,z,w,d,hue){runner(x,y,z,d,w,hue)}
 // Thin limestone panels have continuous block joints across each wall.
 function face(x,y,z,w,h,col,angle=0){
  const {p,t}=vertices(x,y,z,col,9,0,angle);
  p(-w/2,-h/2,0,0,0,.56);p(w/2,-h/2,0,w,0,.56);p(-w/2,h/2,0,0,h,.91);p(w/2,h/2,0,w,h,.91);t(0,1,2,2,1,3)
 }
 function floorboards(x,y,z,w,d,col){
  flooring(x,y,z,w,d,true)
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
 function vessel(x,y,z,r,h,c){
  const profile=[[.54,.0],[.57,.03],[.55,.08],[.91,.22],[.99,.41],[1,.48],[.94,.6],[.75,.68],[.55,.72],[.41,.80],[.42,.922],[.51,.976],[.50,1.],[.34,1.],[.302,.78],[.0,.711]];
  lathe(x,y,z,profile.map(([s,t])=>[r*s,h*t]),c,19,26)
 }
 function pendant(x,y,z,r,top,ring=false){
  bodyAt(x,z,r*1.69,r*1.69,y-.441*r,y+.91*r,'pendant');
  pointLamp(x,y-.276*r,z,3.95+r*2.9,.87+r*1.25);
  if(top>y){lathe(x,top-.047,z,[[.069,-.084],[.119,-.025],[.128,.033],[.064,.055]],'#77512e',13,17)}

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
  cube(x,y+.01,z,.664*w,.016,.47,theme,.006,14);
  for(let sign of [-1,1])cube(x,y+.021,z+.207*sign,.654*w,.006,.012,'#dfba7a',0,14);
  vessel(x,y+.02,z,.124,.315,'#4e8378');bouquet(x,y+.32,z,.24);
  for(let m of [-1,1]){
   const X=x+w*.261*m;
   for(let q of [0,1,2]){
    const XX=X+m*(q-1)*.173,height=.082+.083*(q===1)+.017*q;
    lathe(XX,y+.02,z,[[0,0],[.065,.003],[.065,.041],[.054,.048],[.052,.033],[0,.024]],'#956435',13,20);
    lathe(XX,y+.036,z,[[.049,0],[.051,height-.008],[.048,height],[.044,height+.004],[.023,height-.006],[0,height-.009]],'#fff2d7',19,18);
    lathe(XX,y+.036+height,z,[[.0,-.002],[.009,.007],[.008,.021],[.001,.046]],'#ffbf6e',5,10)
   }
   pointLamp(X,y+.24,z,1.17,.38);
  }
  for(let j of [-1,1,-.333,.333])for(let k of [-1,1]){
   let xx=x+j*w*.358,zz=z+k*.519,to=theme;
   const mat=vertices(xx,y+.009,zz,'#bf9164',14);
   grid(mat,12,2,(a,b)=>[(.303*b)*cos(TAU*a),.0,.216*b*sin(TAU*a),.75+.12*b]);
   for(let l=0;l<2;l++){
    let s=.186-l*.039;
    lathe(xx,y+.015+l*.017,zz,[[.0,.0],[s*.64,.0],[s*.83,.016],[s,.029],[s*.99,.035],[s*.84,.029],[s*.61,.014],[0,.014]],'#fff5e6',19,25);
    lathe(xx,y+.015+l*.017,zz,[[s*.985,.034],[s*.95,.035]],'#b79862',13,25)
   }
   const angle=j*.09*k;
   cube(xx,y+.069,zz,.104,.022,.214,k===1?to:'#c07951',.008,14,0,angle);
   cube(xx,y+.083,zz,.113,.008,.044,'#b08e56',.003,13,0,angle);
   for(let side of [-1,1]){
    const X=xx+.224*side;
    cube(X,y+.026,zz+.03*k,.014,.011,.13,'#d0b180',.004,13);
    if(side===k){
     cube(X,y+.029,zz-.068*k,.024,.008,.082,'#d7d3c4',.003,13)
    }else{
     cube(X,y+.03,zz-.042*k,.031,.006,.024,'#d7d3c4',.002,13);
     for(let a=-1;a<=1;a++)cube(X+.012*a,y+.032,zz-.079*k,.004,.006,.054,'#d7d3c4',0,13)
    }
   }
   const X=xx-.235*k,Z=zz-.192*k;
   lathe(X,y+.018,Z,[[.048,0],[.049,.006],[.009,.014],[.006,.105],[.028,.114],[.053,.144],[.052,.178],[.044,.216],[.041,.218],[.035,.17],[0,.145]],'#acc7b6',19,18);
   lathe(X,y+.018,Z,[[0,.144],[.042,.182],[0,.182]],'#f4b757',19,18)
  }
 }
 function bouquet(x,y,z,r){
  const bloom=(x,y,z,ang,C,n)=>{
    for(let j=0;j<n;j++){
     const t=j*TAU/n+ang,p=vertices(x,y,z,C,19,-.31,t,.06);
     grid(p,3,4,(u,v)=>[(u-.5)*r*.234*pow(sin(PI*v),.659),r*(v*.148+sin(PI*v)*.074-.036*abs(u-.5)),r*.233*v,.711+.57*v])
    }
    lathe(x,y,z,[[.018,0],[.022,.016],[0,.028]],'#e3a13b',19,8)
  };
  for(let i=0;i<12;i++){
   let a=i*2.398,reach=(.493+.314*sin(7.8*i+z))*r,h=(.852+.323*sin(i*3.9+x))*r;
   const A=[x+.02*cos(a),y-.088,z+.02*sin(a)],B=[x+reach*sin(a)*.38,y+h*.68,z+reach*cos(a)*.38],C=[x+reach*sin(a),y+h,z+reach*cos(a)];
   cord(0,0,0,[A,B,C],.0052,'#5d7244',11,0,0,0,4);
   if(i%4===0||i===11)bloom(...C,a,i===4?'#ed996a':'#fffadf',5);
   else{
     const leaf=vertices(x,y,z,['#607840','#778e47','#526e36','#365c33'][i%4],11,0,a,0);
     grid(leaf,4,7,(u,v)=>{
      let f=r*.307*pow(sin(PI*v),.829);
      return [(u-.5)*f,h*v+sin(PI*v)*r*.222-.125*f*abs(2.*u-1),reach*v*v,.57+.53*v]
     })
   }
  }
 }

 function lamp(x,y,z,r=.19){
  pointLamp(x,y+.27,z,2.33,.85);
  lathe(x,y,z,[[.72*r,0],[.73*r,.048],[.11*r,.06],[.11*r,.34]],coal);
  lathe(x,y,z,[[r,.155],[r*.78,.445],[0,.445]],'#ffd695',5,14);
  lathe(x,y,z,[[r*1.016,.15],[r*1.017,.18]],oak)
 }
 function glassware(x,y,z,w){
  const tint=color(theme,1.347);
  const pickM=sin(frame.elements[12]*3.85+x+z*3.034);
  const side=x-w*.322,mid=x+.093;
  lathe(mid,y,z,[[.0,.007],[.291,.007],[.317,.017],[.318,.038],[.308,.046],[.30,.048],[.29,.027],[0,.024]],'#64452d',0,32);
  lathe(mid,y,z,[[.316,.031],[.319,.035],[.319,.042]],'#c99553',13,32);
  for(let j of [-1,1]){
    const xx=mid+j*.134,zz=z+j*.038;
    lathe(xx,y+.025,zz,[[0,0],[.073,.0],[.092,.011],[.095,.016],[.091,.018],[.081,.013],[.043,.008],[0,.008]],'#fff3df',19,24);
    lathe(xx,y+.035,zz,[[.026,0],[.031,.006],[.034,.016],[.052,.041],[.061,.071],[.061,.081],[.058,.082],[.053,.076],[.051,.061],[0,.033]],j===1||pickM<0?'#fff7e9':tint,19,26);
    lathe(xx,y+.092,zz,[[.0,0],[.052,.001],[.052,.009],[.0,.009]],'#733f23',19,22);
    lathe(xx,y+.114,zz,[[.062,0],[.062,.0034]],'#d1a665',13,24);
    const L=[];for(let i=0;i<=10;i++)L.push([j*(.047+.039*sin(PI*i/10)),.046+.026*cos(PI*i/10),0]);
    cord(xx,y+.036,zz,L,.0064,'#f3e5d0',19);
  }
  if(pickM>-.16)nursery.boxPlant('aloe',side,y,z,1.22,x+z,1.,0xffffff,false,28);
  else{vessel(side,y,z,.135,.34,pickM<-.59?'#d6c4ad':'#55867c');bouquet(side,y+.31,z,.29)}
  if(w>1.79){
   const W=x+w*.328;
   for(let j=0;j<2;j++){
    let q=j?.26:-.148,yy=y+.004+.041*j;
    cube(W,yy,z,.43,.007,.252,j?theme:'#985a42',0,14,0,q);
    cube(W,yy+.017,z,.425,.033,.248,'#e6d6b6',.003,19,0,q);
    cube(W,yy+.035,z,.436,.006,.254,j?theme:'#985a42',0,14,0,q)
   }
   cube(W,y+.082,z,.171,.003,.014,'#cbab69',0,13,0,.26);
   cube(W+.02,y+.082,z+.033,.12,.003,.006,'#e0c78f',0,13,0,.26)
  }
 }
 function finish(complete=true){
  for(const b of buckets.values()){
   if(!b.i.length)continue;
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
   g.setAttribute('finishUV',new T.Float32BufferAttribute(b.f,3));g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
   let m=new T.Mesh(g,mat);m.receiveShadow=m.castShadow=true;
   const c=g.boundingSphere.center.clone();g.translate(-c.x,-c.y,-c.z);
   packScene9.compact(g);
   const detail=new T.LOD();detail.name='Residential details';detail.position.copy(c);m.name='Veranda fittings';
   detail.addLevel(m,0);detail.addLevel(new T.Group(),64,.07);scene.add(detail)
  }
  if(complete&&contact.length){
   let m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),soft,contact.length);
   for(let [i,a] of contact.entries())m.setMatrixAt(i,a);scene.add(m);contact.length=0
  }
  buckets.clear()
 }
 return {shadow,cord,runner,duvet,grid,shawl:textiles.shawl,parasol:textiles.parasol,cube,tapestry,face,floorboards,lathe,rug,pendant,glassware,lamp,bouquet,vessel,tableware,curtain,finish,vertices,get color(){return theme},set color(c){theme=c}}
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
  if(roof)railBody([a.x,a.z],[b.x,b.z],2*reach,roofEdge-.402,ridge+.155,'roof');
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
     railBody([a.q(postW)[0],a.q(postW)[2]],[b.q(postW)[0],b.q(postW)[2]],.086,min(a.y,b.y),max(a.y,b.y)+.989);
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
 stepAt(x,z,w+.09,d+.09,y);
 box(x,y-.22,z,w,.37,d,water?eave:'#dbbe94');
 box(x,y-.056,z,w+.10,.095,d+.10,water?'#cfab81':'#e6cfad');
 flooring(x,y,z,w+.102,d+.102,false,water);
 if(water)joinery.stiltDeck(x,z,y,w,d);
 else box(x,1.28,z,w-.30,.97,d-.30,'#c8ae86')
}
function pool(x,z,w,d,y=2){
 pools.push([x,z,w,d]);if(capturing){const [xx,zz,a]=getPose(x,z);recorded.pools.push([xx,zz,w,d,a])}
 box(x,y+.07,z,w+.50,.15,d+.50,'#fff3de');box(x,y+.132,z,w+.05,.065,d+.05,'#328d98');box(x,y+.154,z,w,.04,d,'#ffffff',0,matPool);
 joinery.coping(x,z,y,w,d)
}
function lounge(x,z,ang=0,y=2){
 bodyAt(x,z,.928,2.126,y,y+.454,'seat',ang);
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
  furnishings.runner(0,.453,.556,.954,.44,hue,.24);
  for(let k of [-1,1]){
   furnishings.cord(0,0,0,[[.372*k,.195,-1],[.372*k,.473,-.82],[.372*k,.195,-.54]],.028,'#d6a46a',13);
   for(let i=0;i<7;i++)cube(.452*k,.217,-.611+.105*i,.028,.066,.071,teak,.009)
  }
 })
}
function parasol(x,z,r,y=2){
 bodyAt(x,z,.155,.155,y,y+2.801,'post');
 ceilingAt(x,z,1.77*r,1.77*r,y+1.97,y+3.045);
 furnishings.parasol(x,z,r,y)}
function sofa(x,z,w=3,y=2){
 bodyAt(x,z,w,1.047,y,y+.544,'seat');
 bodyAt(x,z-.363,w,.351,y+.45,y+1.048,'seat');
 bodyAt(x,z+1.5,w*.62,.842,y,y+.46,'seat');
 for(let dir of [-1,1])bodyAt(x+dir*(w*.5-.11),z,.227,1.031,y,y+.82,'seat');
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
  const motif=sin(x*15.+y+z*3.+frame.elements[12]*.036);
  const fabric=m===1?furnishings.color:motif>.02?'#bb694d':motif<-.72?'#819d85':'#deb480';
  cube(x+m*(w/2-.537),y+.752,z+.023,.539,.491,.218,fabric,.083,1,-.225,-.236*m,.113*m+.15*motif);

  if(w>3.3)cube(x+m*(w/2-.95),y+.706,z+.069,.437,.389,.162,'#cab58c',.072,1,-.241,-.18*m,-.1*m)
 }
 cube(x,y+.38,z+1.5,w*.62,.116,.82,teak,.033);
 for(let k of [-1,1])cube(x+k*w*.21,y+.17,z+1.5,.145,.34,.63,eave);
 glassware(x,y+.438,z+1.47,w*.62)
}

function hip(x,y,z,w,d,h,shade='#b48154',openTruss=false){
 if(d>w+.025)return shifted(x,0,z,90,()=>hip(0,y,0,d,w,h,shade,openTruss));
 const thatch=thatcher.active;
 if(thatch)h*=1.32;
 ceilingAt(x,z,w,d,y-.342,y+h+(thatch?.407:.138));
 let x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,r=max(.15,(w-d)*.5),a=[x0,y,z0],b=[x1,y,z0],c=[x1,y,z1],f=[x0,y,z1],u=[x-r,y+h,z],v=[x+r,y+h,z];
 if(openTruss)joinery.spanRoof(x,y,z,w,d,h);
 else{box(x,y-.135,z,w,.26,d,'#603d2c');box(x,y-.28,z,w-.25,.11,d-.24,teak)}
 for(let [p,q,ap,bp] of [[a,b,u,v],[b,c,v,v],[c,f,v,u],[f,a,u,u]]){
 let steps=Math.ceil(d/.53);
 const pt=(s,t,i)=>s.map((m,j)=>m+(t[j]-m)*i);
 for(let i=0;i<steps;i++){let t=i/steps,k=(i+1)/steps;quad(pt(p,ap,t),pt(q,bp,t),pt(q,bp,k),pt(p,ap,k),color(shade,rng(.87,1.025)))}
 if(thatch)thatcher.slope(p,q,ap,bp);
 else houseSkin.sides(p,q,ap,bp,hypot(h,d*.5),shade);
 const edge=bar;edge([p[0],p[1]-.135,p[2]],[q[0],q[1]-.135,q[2]],.079,'#a67750',true);
 bar([p[0],p[1]-.266,p[2]],[q[0],q[1]-.266,q[2]],.041,'#472b1c',true);
 bar(p,q,.09,eave,true);bar(p,ap,.084,eave)
 if(thatch){
   const from=[p[0],p[1]+.216,p[2]],to=[ap[0],ap[1]+.252,ap[2]];
   bar(from,to,.106,'#795836')
 }
 }bar(u,v,.11,eave);
 if(thatch){
  joinery.member(x,y+h+.27,z,max(.5,2*r+.453),.246,.34,'#69482d');thatcher.done()
 }
}
function planter(x,z,r=.46,y=2){
 bodyAt(x,z,r*1.71,r*1.71,y,y+r*1.92,'pot');
 furnishings.shadow(x,y,z,r*3.74,r*3.51);
 nursery.pot(x,y,z,r)
}
function bench(x,z,y,w){
 bodyAt(x,z,w,1.632,y,y+.79,'seat');
 for(let j=0;j<4;j++)for(let k of [-1,1]){
  bodyAt(x+w*(j-1.5)/4,z+k*1.132,.665,.645,y,y+.576,'seat');
  bodyAt(x+w*(j-1.5)/4,z+k*1.409,.653,.118,y,y+1.085,'seat')
 }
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
// The wicker surface is finished before inserting the frame. Every rib follows
// its own elliptical arc and the hand rail wraps around the shoulder.
function caneSeat(x,y,z,yaw,palette){
 bodyAt(x,z,1.024,.915,y,y+.641,'seat',yaw);
 const {cube,vertices,shadow,cord,grid}=furnishings;
 shifted(x,y,z,yaw,()=>{
  function rim(a,v){
   const curve=.522+.057*v,angle=a*3.96-1.98;
   return [curve*sin(angle),.329+v*(.566+.178*cos(angle)),(-.43-.109*v)*cos(angle)]
  }
  const back=vertices(0,0,0,'#b88049',8);
  grid(back,46,5,(u,v)=>[...rim(u,v),.65+.31*v+.072*sin(u*36.)]);
  for(let f of [.06,.93,1.]){
    const path=[];
    for(let i=0;i<=48;i++)path.push(rim(i/48,f));
    cord(0,0,0,path,f===1?.026:.018,f===1?'#603a22':'#84552f',0,0,0,0,8)
  }
  for(let i=0;i<=8;i++){
    const t=i/8;
    cord(0,0,0,[rim(t,0),rim(t,.34),rim(t,.8),rim(t,1)],i===0||i===8?.026:.011,'#866043',0)
  }
  for(let i of [-1,1])for(let j of [-1,1]){
   cube(.316*i,.187,.251*j,.06,.419,.063,pillar,.014,0,-.18*j,0,.194*i);
   cube(.344*i,.032,.279*j,.059,.035,.063,'#af804a',.008,13)
  }
  cube(0,.357,.016,.996,.139,.814,'#955b32',.057);
  cube(0,.488,.044,.963,.21,.836,'#f8efdf',.101,1);
  cube(.084,.778,-.207,.559,.477,.22,palette,.095,1,-.216,.229,-.093);
  shadow(0,0,.0,1.84,1.66)
 })
}
function houseFern(x,y,z,r){
 bodyAt(x,z,r*1.77,r*1.77,y,y+r*1.86,'pot');
 furnishings.shadow(x,y,z,r*3.8,r*3.49);
 nursery.pot(x,y,z,r,'palm')
}
function ceilingFan(x,y,z,h,r){
 bodyAt(x,z,1.61*r,1.61*r,y-.055,y+.126,'ceiling');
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
 bodyAt(x,z,w,.166,y,y+h+.069);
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
    pointLamp(x,y,z+.125,2.63,1.22);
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
    bodyAt(bx,cz+.237,3.421,.512,base,base+.862,"seat");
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
  cube(u,y+.823,z+.302,2.707,.214,2.01,'#fdf4e5',.09,1);
  furnishings.duvet(u,y+.993,z+.342,2.83,2.145,.426);

  cube(u,y+1.026,z-1.359,3.164,1.464,.188,'#724730',.053);
  cube(u,y+1.278,z-1.227,2.837,.852,.136,'#c69d6d',.052,8);
  for(let j of [-1,1]){
   cube(u+j*.65,y+1.08,z-.834,1.196,.659,.366,'#fdf7e6',.14,1,-.32);
   cube(u+j*.55,y+1.14,z-.566,.983,.561,.267,'#fdf3e2',.132,1,-.365,j*.074);
   cube(u+j*.412,y+1.154,z-.333,.58,.465,.235,palette,.092,1,-.316,.059*j,-.085*j);
   cube(u+j*1.93,y+.506,z-1.013,.616,.61,.675,pillar,.036);
   cube(u+j*1.93,y+.625,z-.662,.523,.209,.039,teak);
   cube(u+j*1.93,y+.609,z-.623,.116,.025,.018,'#f8d09a',.004,13);
   for(let k=-4;k<=4;k++)cube(u+j*1.93+.059*k,y+.398,z-.665,.032,.192,.023,pillar,.005);
   for(let k of [-1,1])cube(u+j*1.93+.26*k,y+.274,z-.737,.046,.137,.056,'#875335',.007);
   lamp(u+j*1.93,y+.809,z-1,.2);
  }
  furnishings.tapestry(u,y+1.056,z+.871,.657,2.959,palette);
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
 if(isThrough&&open&&h>5.29&&w<23){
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
 if(base>3)bodyAt(x,z,w,d,base-.19,base+.2,'slab');
 if(!roof)ceilingAt(x,z,w,d,base+h-.569,base+h-.02,'ceiling');
 architecture.buildings.push([...getPose(x,z),w,d,base,base+h]);
 const top=base+h;
 if(base<3)stepAt(x,z,w,d,base+.2);box(x,base+.1,z,w,.20,d,'#dec4a2');
 if(!roof)box(x,top-.27,z,w,.48,d,eave);
 else{
  joinery.member(x,top-.355,z+d*.5,w+.57,.25,.285,'#704121');
  joinery.member(x,top-.35,z-d*.5,w+.52,.26,.27,'#784929');
  for(let j of [-1,1])joinery.member(x+j*(w*.5-.16),top-.312,z,.23,.23,d+.45,'#754328')
 }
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
 if(hasBed){
  bodyAt(x+w*.28,z+.073,2.74,2.722,base+.16,base+1.06,'seat');
  bodyAt(x+w*.28,z-1.413,3.413,.417,base,base+2.363);
  for(let j of [-1,1])bodyAt(x+w*.28+j*1.93,z-1.013,.616,.675,base+.149,base+.81,'seat');
  if(d>11)bodyAt(x+w*.322,z-d/2+.67,3.42,.76,base,base+2.89);
  if(w>14)bodyAt(x+w*.355,z+d*.268,.92,.92,base+.17,base+.755,'seat')
 }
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
 solidAt(xx,z+d/2,.22,.23,0,base,base+h);
 joinery.member(xx,base+h/2,z+d/2,.22,h,.23,pillar);
 joinery.capital(xx,z+d*.5,base+.2,top,1,false);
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
 if(through&&open&&h>5.29&&w<23)for(let j of [-1,1]){
  const ZZ=z+d*.5-.28;
  reedScreen(x+j*(w*.5-1.06),base+.21,ZZ,1.63,h-.764,eave)
 }
 for(let face of [-1,1])for(let i=0;i<=bays;i++){
 let xx=x-w/2+i*bay,zz=z+face*(d/2+1.18);
 solidAt(xx,zz,.19,.19,0,base,base+h);
 joinery.member(xx,base+h*.50,zz,.208,h,.208,pillar);
 joinery.capital(xx,zz,base,top,face,true)
 }
 for(let k of [-1,1]){
   joinery.member(x,top-.401,z+k*(d*.5+1.18),w+1.75,.243,.231,'#6d472d');
   joinery.member(x,top-.524,z+k*(d*.5+1.18),w+1.86,.042,.258,'#936744')
 }
 if(!roof)for(let j=0;j<Math.ceil(w/1.2);j++)box(x-w*.5+.3+j*1.2,top-.41,z,.102,.17,d+3.48,pillar);
 if(roof)hip(x,top,z,w+3.1,d+3.95,min(h*.89,(d+3.95)*.194),roofTone,true)
}
function swimsteps(x,z,y=2){
 recordSlope([x,-.02,z+2.536],[x,y,z],1.36);
 for(let j=0;j<9;j++)for(let k of [-1,1])bodyAt(x+.701*k,z+.26*(j+.5),.108,.28,y-(j+1)*.205-.13,y-j*.201+.89,'rail');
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
 stepAt(x,z,w,d,1.95);
 for(let i=-w/2;i<=w/2;i+=.16){bar([x+i,1.95,z-d/2],[x+i,1.95,z+d/2],.017,linen)}
 for(let i=-d/2;i<=d/2;i+=.16)bar([x-w/2,1.95,z+i],[x+w/2,1.95,z+i],.017,linen);
 for(let k of [-1,1]){
 box(x,1.89,z+k*d/2,w+.2,.22,.2,eave);box(x+k*w/2,1.89,z,.2,.22,d,eave)
 }
}
// A continuous moulded chute with rounded rolled lips. Its UVs follow distance
// along the ride so rivulets travel through the bends without texture jumps.
const flumeSkin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:71,specular:0x686e69});
flumeSkin.name='Glazed flume';
flumeSkin.customProgramCacheKey=()=>'Water chute';
flumeSkin.onBeforeCompile=sh=>{
 sh.uniforms.flumeT=waveTime;sh.uniforms.droplet={value:lut};
 sh.vertexShader='varying vec2 track;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n track=uv;');
 sh.fragmentShader='uniform float flumeT;uniform sampler2D droplet;varying vec2 track;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 waterUV=vec2(track.x,track.y-flumeT*2.8);
   float eddy=texture2D(droplet,waterUV*vec2(1.27,.164)).r;
   float trail=abs(track.x)+.084*eddy;
   float center=1.-smoothstep(.153,.293,trail);
   float stream=.5+.5*sin((eddy+.22)*14.267+waterUV.y*4.77);
   vec3 surf=vec3(.58,.869,.843)+.083*stream;
   diffuseColor.rgb=mix(diffuseColor.rgb,surf,.78*center);
   diffuseColor.rgb+=.11*smoothstep(.74,.873,eddy)*(1.-smoothstep(.061,.26,trail));
  `);
};
function smoothChute(curve,r,trim,shell){
 const g=new T.BufferGeometry(),xyz=[],uv=[],paint=[],index=[],sides=44,steps=134;
 const arc=curve.getLength(),rails=[[],[]];
 const white=color(shell),band=color(trim),edge=color('#92b8ad');
 for(let face=0;face<2;face++){
  for(let i=0;i<=steps;i++){
   const t=i/steps,p=curve.getPointAt(t),d=curve.getTangentAt(t);d.y=0;d.normalize();
   for(let j=0;j<=sides;j++){
    const s=j/sides-.5,u=PI*s,R=r+face*.069;
    let pt=[p.x+d.z*R*sin(u),p.y+r-R*cos(u),p.z-d.x*R*sin(u)];
    if(!face&&(j===0||j===sides))rails[j===0?0:1].push(pt);
    xyz.push(...pt);uv.push(s*2,t*arc);
    const c=abs(s)>.472?band:face&&abs(s)>.441?edge:white;
    paint.push(c.r,c.g,c.b);
    if(i&&j){
      const k=xyz.length/3-1,a=k-sides-1;
      if(face)index.push(a-1,k-1,k,a-1,k,a);
      else index.push(a-1,k,k-1,a-1,a,k)
    }
   }
  }
 }
 const n=(sides+1)*(steps+1);
 for(let i of [0,steps])for(let j=0;j<sides;j++){
  const k=i*(sides+1)+j;index.push(k,k+1,k+n+1,k,k+n+1,k+n)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(paint,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeVertexNormals();
 put(g,'#ffffff',[0,0,0],[1,1,1],null,flumeSkin);
 for(let path of rails){
  const rail=new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new V(...p))),133,.069*r+.011,14,false);
  put(rail,trim,[0,0,0],[1,1,1]);
  const cap=new T.SphereGeometry(.069*r+.011,20,13);
  for(let end of [path[0],path[path.length-1]])put(cap,trim,end,[1,1,1])
 }
}
function flume(){
 // Concave curved waterslide and two edge rolls.
 const points=[[-5,6.4,5.5],[-5,6.16,6.9],[-6.8,5.7,8.3],[-8,4.9,10],[-8.05,3.8,11.45],[-7.1,2.97,12.6],[-5.8,2.55,13.1],[-4.2,2.44,13.14]];
 for(let p of points)p[1]+=(levels.slide-6.4)*clamp((p[1]-2.44)/3.96,0,1);
 points[0][1]+=.089;points[0][2]+=.058;
 architecture.flume=points.map(p=>new V(...p).applyMatrix4(frame));
 const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
 smoothChute(curve,.78,'#69b7b0','#fff6e4');
 for(let i=0;i<=58;i++){
  const p=curve.getPointAt(i/58),d=curve.getTangentAt(i/58);
  if(i%2===0&&i>=4)bodyAt(p.x,p.z,1.509,.617,p.y-.096,p.y+.781,'slide',Math.atan2(d.x,d.z)/rad);
  if([14,30,43].includes(i))bar([p.x,2,p.z],[p.x,p.y-.04,p.z],.14,teak)
 }
}
function kayak(x,y,z,ang=0,col='#f2b24a',size=1){
 bodyAt(x,z,.844*size,3.31*size,y-.182,y+.31,'seat',ang);
 const craft=makeCanoe(col);
 let [u,v,a]=getPose(x,z,ang);
 craft.root.position.set(u,y-.078,v);craft.root.rotation.y=a*rad;craft.root.scale.setScalar(size);
 craft.root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 const lod=new T.LOD();lod.position.copy(craft.root.position);craft.root.position.set(0,0,0);
 lod.addLevel(craft.root,0);lod.addLevel(new T.Group(),70,.07);scene.add(lod)
}
function shifted(x,y,z,a,fn,s=1){
 let save=frame.clone();frame.multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(a*rad)).multiply(new T.Matrix4().makeScale(s,1,s));fn();frame.copy(save)
}
function rail(x0,z0,x1,z1,y=2,h=.98){
 railBody([x0,z0],[x1,z1],.11,y-.03,y+h+.05);
 let n=Math.ceil(hypot(x1-x0,z1-z0)/1.81);
 for(let i=0;i<=n;i++){let x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;box(x,y+h/2,z,.091,h,.091,pillar)}
 for(let v of [.29,.63,1])bar([x0,y+h*v,z0],[x1,y+h*v,z1],v===1?.082:.048,v===1?pillar:teak,true)
}
function yoke(x,z,h,w,d,tint='#bd8757',airy=true){
 for(let j of [-1,1])for(let k=0;k<=Math.ceil(w/4.5);k++){
 let a=x-w/2+w*k/Math.ceil(w/4.5),b=z+j*d/2;
 if(w===34&&b<0&&abs(a-8)<2.56)continue;if(w===17&&abs(a)<.2)continue;if(w===20&&abs(a)<.2)continue;
 solidAt(a,b,.254,.254,0,2,2+h);
 joinery.member(a,2+h/2,b,.254,h,.254,pillar);
 joinery.capital(a,b,2,h+2,j,false);
 for(let t of [-1,1])bar([a,h+.94,b],[a+t*.91,h+1.67,b],.144,pillar,true)
 }
 for(let j=0;j<=Math.ceil(w/1.15);j++)furnishings.cube(x-w/2+w*j/Math.ceil(w/1.15),h+1.62,z,.143,.173,d+2.03,'#784830');
 for(let j of [-1,0,1])furnishings.cube(x,h+1.454,z+j*(d*.48),w+1.83,.223,.224,'#693d26');
 if(w!==34){
  for(let j of [-1,1])furnishings.pendant(x+j*w*.26,h+.407,z+.26,.49,h+1.55,true);
  for(let j of [-1,1])for(let k of [-1,1])furnishings.curtain(x+j*(w/2-.19),z+k*d/2,2.025,h-.73,-j,.92)
 }
 hip(x,h+2,z,w+2.4,d+2.4,(d+2.4)*.192,tint,true);
 if(airy){
 let wy=w*.69,dy=d*.58,yt=2+h+(d+2.4)*.135;
 box(x,yt,z,wy,1.6,dy,'#5c5143');
 for(let f of [-1,1])for(let k=0;k<=Math.ceil(wy/.89);k++)box(x-wy/2+wy*k/Math.ceil(wy/.89),yt,z+f*dy/2,.093,1.38,.19,teak);
 hip(x,yt+.83,z,wy+2.6,dy+2,min(2.5,(dy+2)*.185),'#ae784e')
 }
}
function awning(x,z,center,w,d,tint='#f7edce',stilts=2){
 ceilingAt(x,z,w,d,center-.424,center+.51);
 const point=(u,v)=>{
   let side=abs(2*u),rim=abs(2*v);
   let U=u*w*(1.-.061*(1.-rim*rim)),V=v*d*(1.-.049*(1.-side*side));
   let high=center+u*v*1.69-.224*(1.-side*side)-.184*(1.-rim*rim);
   const tip=pow(max(side,rim),4.)*pow(min(side,rim),.86);
   high+=.033*tip*sin(63.*(u-v))+.012*sin(9.31*u+27.3*v);
   return [x+U,high,z+V]
 };
 let g=new T.BufferGeometry(),p=[],uv=[],idx=[];
 const nx=44,ny=30;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const a=i/nx,b=j/ny;
   p.push(...point(a-.5,b-.5));uv.push(a,b);
   const k=j*(nx+1)+i;if(i&&j)idx.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const cloth=new T.MeshPhongMaterial({map:islandTextures.fabric,side:T.DoubleSide,specular:0x25241c,shininess:14});
 cloth.customProgramCacheKey=()=>'shade-sail';
 cloth.onBeforeCompile=s=>{
   s.uniforms.haze=nightMix;
   s.fragmentShader='uniform float haze;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec2 at=vMapUv;
    vec2 ed=min(at,1.-at);
    float binding=1.-smoothstep(.012,.018,min(ed.x,ed.y));
    float warp=abs(fract(at.x*6.)-.5);
    float seam=1.-smoothstep(.008,.014,warp);
    vec3 flax=texture2D(map,at*vec2(6.41,4.3)).rgb;
    diffuseColor.rgb*=mix(vec3(.72),vec3(.48,.33,.19),binding)*(.896+.963*flax)*(1.-seam*.163);
    totalEmissiveRadiance+=diffuseColor.rgb*.135*(1.-.68*haze);`)
 };
 put(g,tint,[0,0,0],[1,1,1],null,cloth);
 for(let k of [-.5,.5]){
  for(let m of [-.5,.5]){
   let [a,b,c]=point(k,m);bar([a,stilts,c],[a,b+.134,c],.061,pillar);
   for(let z of [.11,.148,.183])bar([a,b-z,c],[a,b-z+.026,c],.067,'#c4ab85')
  }
  for(let d of [0,1]){
   let edge=[];for(let i=0;i<=32;i++)edge.push(d?point(k,i/32-.5):point(i/32-.5,k));
   furnishings.cord(0,0,0,edge,.022,'#f0d495',14)
  }
 }
}

function sunpair(x,z,y=2){for(let i of [-1,1])lounge(x+i*.98,z,-i*5,y);parasol(x,z-1.31,1.66,y)}
function wallJoin(x,y,z,w,d){box(x,y,z,w,.32,d,pillar);box(x,y+.18,z,w-.08,.08,d-.08,teak)}
function stepFront(w,z){
 for(let j=0;j<3;j++){box(0,1.906-.105*j,z+.21+j*.405,w,.172,.43,cream);stepAt(0,z+.21+j*.405,w,.426,1.992-.105*j)}
}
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
 if(sea&&!main)railedSideDeck(l-.10,rear);
 if(main){rail(-l+.1,-rear+.3,-l+.1,rear-1.9);rail(l-.1,-rear+.3,l-.1,-6.56);rail(l-.1,-3.78,l-.1,rear-1.9);for(let k of [-1,1])rail((l-.1)*k,-rear+.3,2.35*k,-rear+.3)}
 if(main){
 room(0,0,28,15,2,5.392,true,'#ab7046',false);
 sunsetLevel()
 }else if(spa){
 yoke(0,-.36,5.282,23.5,12.3,'#b88355',true);
 for(let k of [-1,1]){box(k*7,4.08,-2.2,9.4,4.16,.22,cream);for(let j=-3;j<=3;j++)box(k*7+j*1.2,4.04,-1.94,.28,4.08,.3,pillar)}
 }else room(0,0,s.w,s.d,2,5.24,s.id!=='B',s.id.startsWith('E')?'#b0794d':'#ad7b4f');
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
 thatcher.choose(['E1','E2','E3','B','G','Q'].includes(s.id));
 furnishings.color=({A:'#347672',E1:'#41738a',E2:'#28766e',E3:'#ae6745',D:'#a55638',G:'#80926b',F:'#c67354',J:'#364c66',C2:'#87703e',L:'#588776'})[s.id]||'#367b7e';
 switch(s.id){
 case 'A':{
 const l=halfDeck(s),front=frontEdge(s),rear=12.2;
 deck(2*l,rear+front,0,(front-rear)/2);
 // Continuous upper galleries, an open third storey and a sheltered launch platform.
 room(0,-.51,20.3,18.7,2,5.59,true,'#ad7448',false,true);
 for(let k of [-1,1]){
  room(k*18.43,-.25,15.1,19.5,2,5.574,false,'#b98754',false,true);
  for(let j of [-1,1])sofa(k*12.6+5.7*j,11.46,4.3)
 }
 highHouse();
 pool(-7,17,32,6);pool(16,16.5,10,5);
 lounge(-25.44,17.14,6);sunpair(24.55,16.77);planter(-25.8,14,.52);
 for(let x of [-12.2,.2,11.8]){planter(x,12,.39);planter(x+.86,12.12,.29)}
 rimGarden(l*2,20.3);stepFront(15.8,front);break
 }
 case 'C1':case 'C2':case 'E1':case 'E2':case 'E3':case 'D':case 'G':makeGuestDeck(s);break;
 case 'F':{
 let front=frontEdge(s),p=s.d/2+4;
 deck(35.8,front+9.5,0,(front-9.5)/2);
 const level=levels.slide;
 room(0,0,32,15,2,5.182,true,'#996941',false,true);
 terraceSlab(0,-.05,34.6,17.82,level);
 for(let [x0,x1] of [[-17.2,-10.89],[-8.86,13.29],[15.62,17.2]])rail(x0,8.73,x1,8.73,level);
 for(let j of [-1,1])rail(17.17*j,8.75,17.17*j,-8.79,level);
 rail(-17.17,-8.79,17.17,-8.79,level);
 room(0,-1.42,20,12,level,4.687,true,'#b47a48');
 sofa(-13.5,-.26,3.7,level);planter(-11.81,4.75,.46,level);planter(11.8,4.75,.46,level);
 stairsBetween([14.44,2.006,16.05],[14.44,level,8.73],2.007);
 pool(0,p+6,22,12);
 shifted(-4.85,0,3.26,0,flume);
 sofa(2.34,9.15,4.2);sofa(-4.05,9.15,3.66);
 sunpair(-14.4,21.67);sunpair(14.6,21.2);stepFront(8,front);
 break
 }
 case 'J':
 deck(23,18,0,0);room(0,0,20,14,2,5.683,true,'#97663f',true,true);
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
 deck(38,21,0,.3);yoke(0,0,6.26,34,16,'#b68152',true);
 for(let j of [-1,1]){
 bench(j*8.43,1.79,2,7.29);sofa(6*j,6.53,5);
 for(let k=-1;k<=1;k++){
 let x=j*8.43+1.9*k;
 furnishings.pendant(x,4.98+.21*abs(k),1.79,k===0?.624:.503,7.945,k===0)
 }
 }
 ceilingFan(-1,6.773,.807,1.185,2.066);
 furnishings.floorboards(0,2.008,.3,37.98,20.96,'#f1ddbf');
 box(-1,3.55,-5.2,14,3.1,.66,teak);box(-1,2.59,-3.8,12.8,1.18,1.13,linen);
 bodyAt(-1,-3.8,12.99,1.356,2,3.27,'seat');
 for(let j=-4;j<=4;j++)bodyAt(1.13*j,-2.72,.566,.568,2,2.837,'seat');
 for(let k of [-1,1]){
  houseFern(k*14.36,2.0,4.976,.569);
  houseFern(k*11.81,2.0,-6.631,.553);
  furnishings.rug(8.43*k,2.024,1.79,8.0,4.41,'#d4ad76');
  furnishings.rug(6*k,2.024,7.145,5.845,3.32,'#c9b07d');
  for(let j of [-1,1])furnishings.curtain(k*16.63,j*7.92,2,5.775,-k,1.47)
 }
 for(let j=0;j<3;j++){
  box(-1,3.62+.476*j,-4.373,12.7,.079,.548,pillar);
  for(let a=-16;a<=16;a++){
   if((a*j+a+3)%9===0)continue;
   const color=['#31675b','#cb9152','#495d51','#894033','#e6d7b4','#2b575a'][(30+a+j*7)%6];
   const x=-1+a*.351,y=3.672+j*.476;
   furnishings.lathe(x,y,-4.299,[[.064,0],[.076,.015],[.076,.193],[.061,.229],[.028,.259],[.027,.342],[.032,.353],[.032,.363],[0,.363]],color,19,16);
   furnishings.lathe(x,y,-4.299,[[.077,.048],[.077,.157]],linen,14,16)
  }
 }
 for(let j=-4;j<=4;j++){
  const x=j*1.13;
  furnishings.lathe(x,2,-2.72,[[.27,0],[.27,.077],[.065,.123],[.063,.661],[.27,.667],[.27,.712],[0,.714]],'#805432');
  furnishings.lathe(x,2.715,-2.72,[[.27,0],[.283,.032],[.282,.092],[.257,.112],[.214,.126],[0,.132]],'#427e78',14,26);
  furnishings.lathe(x,2.324,-2.72,[[.207,0],[.217,.019],[.182,.038]],'#e7b970',13,26)
 }
 for(let i=-6;i<=6;i++){box(-1+i,3.83,-4.71,.146,3.26,.377,pillar)}
 // Warm reflected light above the glass shelves and a slatted bar apron.
 for(let i=-2;i<=2;i++){
   pointLamp(-1+i*2.42,4.47,-3.91,2.85,.92);
   furnishings.pendant(-1+i*2.45,4.907,-3.23,.327,7.937)
 }
 for(let j of [3.558,4.034,4.51])furnishings.cube(-1,j,-4.141,12.63,.021,.049,'#ffecbe',0,5);
 for(let i=0;i<66;i++)furnishings.cube(-7.25+i*.193,2.546,-3.229,.116,.99,.039,i%2?'#81552f':'#976234',.014);
 furnishings.cube(-1,2.104,-3.214,12.61,.099,.074,'#b59760',.014,13);
 furnishings.cube(-1,3.207,-3.798,12.94,.106,1.355,'#e1c6a4',.014,17);
 for(let j of [-1,1]){
  box(j*5.1,3.19,-3.8,2.1,.09,1.21,teak);
  for(let i=0;i<3;i++)bar([j*5.1+i*.417-.42,3.21,-3.82],[j*5.1+i*.417-.42,3.39,-3.82],.141,linen)
 }
 

 rimGarden(37,9.58);stepFront(8.4,10.8);break;
 case 'Q':
 deck(21.7,17.55,0,.05,true);yoke(0,0,5.14,18,12,'#b17a46',true);
 sofa(0,-2.6,4.1);for(let k of [-1,1]){
 shifted(k*5.78,0,.05,-k*90,()=>sofa(0,0,4.1));
 rail(10.66*k,-8.5,10.66*k,8.67);planter(8.7*k,7.4,.69);
 rail(10.66*k,-8.5,3.4*k,-8.5)
 }
 furnishings.rug(0,2.013,3.95,5.89,4.0,'#a9bcad');
 furnishings.pendant(0,4.56,3.965,.539,6.931);
 for(let k of [-1,1]){furnishings.rug(k*5.37,2.017,0,3.86,5.46);furnishings.lamp(k*4.11,2.026,-4.67,.23)}
 ceilingFan(0,5.905,-2.742,.949,1.48);
 for(const j of [-1,1])houseFern(7.25*j,2.0,-4.35,.488);
 bench(0,3.96,2,4.46);swimsteps(5.97,8.78);net(-4.1,10.02,4,2.6);
 break;
 case 'K':
 deck(36,22,0,0);room(-8.74,0,15,17,2,4.866,false,'#94765a');room(8.55,-.37,14,16,2,4.44,false,'#8f7554');break;
 }
 furnishings.finish(false)
}
thatcher.choose(false);setFrame();flush();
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
 const scale=guest?1:.84;
 for(let i=1;i<cross.length;i++){
  const [a,wa]=cross[i-1],[b,wb]=cross[i];
  bodyAt(0,(a+b)*.5*scale,scale*(wa+wb),scale*(b-a),-1.3,1.14*scale,'craft')
 }
 bodyAt(0,-.69*scale,scale*2.86,scale*5.04,.88*scale,2.83*scale,'craft');
 bodyAt(0,-2.04*scale,scale*.46,scale*.21,2.6*scale,3.46*scale,'craft');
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
 bodyAt(x,z,.813,3.75,y-.077,y+.164,'seat',a);
 shifted(x,y,z,a,()=>{
 const line=[];
 const {grid,vertices,cube,cord}=furnishings;
 const body=vertices(0,0,0,linen,19);
 const tape=vertices(0,0,0,hue,19);
 function pt(u,v){
   const a=u*TAU,r=.524*pow(max(.0,sin(v*PI)),.44)*(1.042-.18*v);
   const x=r*cos(a),y=.055+.069*sin(a)+.119*pow(v,7),z=4.06*(v-.5);
   return [x,y,z]
 }
 grid(body,16,40,(u,v)=>pt(u,v));
 grid(tape,10,36,(u,v)=>{let [X,Y,Z]=pt(.073+.354*u,.022+.934*v);return [X,Y+.007,Z]});
 cube(0,.133,-.27,.605,.031,1.473,'#f1ead6',.014,14);
 for(let i=-4;i<=4;i++)cube(.061*i,.151,-.27,.009,.005,1.304,color(hue,.6));
 cord(0,0,0,[[-.307,.186,-1.51],[.278,.197,1.324]],.017,'#553f32',0);
 cube(.283,.201,1.305,.211,.037,.055,dark,.015,0,0,.194);
 const blade=vertices(-.307,.187,-1.51,dark,19);
 grid(blade,10,6,(u,v)=>[(u-.5)*(.156+.071*sin(v*PI))-.068*v,.018*sin(u*PI),-.388*v]);
 for(let k of [-1,1])cord(0,0,0,[[.28*k,.151,.744],[-.225*k,.156,1.17],[.171*k,.161,1.46]],.0064,'#554735',14)
 })
}
const clearHull=new T.MeshPhongMaterial({transparent:true,opacity:.32,color:0xd2f6fb,shininess:69,specular:0x6e858e,depthWrite:false,side:T.DoubleSide});
function clearBoat(x,z,a){
 bodyAt(x,z,1.02,3.57,-1.3,.4,'craft',a);
 shifted(x,.17,z,a,()=>{
 const p=(t,y=1)=>[.541*sin(t)*(.771+.229*y),-.186+.361*y+.068*pow(abs(cos(t)),5),2.08*cos(t)*(.964+.036*y)];
 const a=[],idx=[];
 for(let k=0;k<=6;k++)for(let i=0;i<=40;i++){
   let q=i*TAU/40,[X,Y,Z]=p(q,k/6);a.push(X,Y,Z);
   if(k&&i){let s=k*41+i;idx.push(s-42,s-1,s,s-42,s,s-41)}
 }
 const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(a,3));shape.setIndex(idx);shape.computeVertexNormals();
 put(shape,'#d2fafe',[0,0,0],[1,1,1],null,clearHull);
 let rim=[];for(let i=0;i<=48;i++)rim.push(p(i*TAU/48));
 furnishings.cord(0,0,0,rim,.024,linen,13);
 for(let i of [-1,1]){
  furnishings.cube(0,.129,i*.739,.96,.066,.43,'#bb7845',.022);
  for(let j of [-1,1])furnishings.cube(.135*j,.169,i*.739,.012,.016,.41,'#62472d');
  furnishings.cord(0,0,0,[[-.78,.221,i*.738-.31],[.79,.236,i*.738+.33]],.021,'#b69356',13);
  furnishings.cube(.867,.231,i*.738+.368,.342,.024,.119,'#e3d6c1',.009,13,0,-.317)
 }
 })
}
{
 const h=byId.H;setFrame(h.x,h.z,h.rotation);
 deck(23.3,16,0,0);
 yoke(0,-.40,5.16,20,11.5,'#ad8051',false);
 for(let k of [-1,1]){
 box(k*6.15,3.74,-3.55,7.4,3.48,.32,cream);
 for(let j=0;j<5;j++){
 let xc=k*(3.58+j*1.38);
 bodyAt(xc,-2.862,.82,.267,2.046,5.439);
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
 thatcher.choose(true);yoke(0,0,5.74,17,10.09,'#bb8353',true);thatcher.choose(false);
 ceilingFan(0,6.314,0,1.084,1.72);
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
