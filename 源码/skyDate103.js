// Wind Garden, west bay. The instrument and set are authored in metres.
// +u points north, +v looks east across the existing reflecting pool.
const SkyDate103=(()=>{
 'use strict';
 const {sin,cos,PI,abs,sqrt,hypot,min,max,exp,floor}=Math,TAU=PI*2;
 const OX=-55.046,OZ=-78.777,Y=95.2,seat=.467;
 const point=(u,h,v)=>[OX+v,Y+h,OZ-u];
 const sides=[-1,1],sat=t=>max(0,min(1,t)),ease=(a,b,t)=>{const f=sat((t-a)/(b-a));return f*f*(3-2*f)};
 const {group,model,visibility,hash,brushed,plain,travertine,oak,wool,softGlass,luminous}=R8;
 const root=visibility(group('风庭 · 两颗星的航程',R8.root,OX,Y,OZ,PI/2),OX,Y+1.4,OZ,111);
 const fine=visibility(group('铜饰、茶席与经纬',root),OX,Y+1.1,OZ,42);
 const dial=group('可翻式黄铜星盘',fine);
 const gold=0xc19c63,champagne=0xe8cd94,warm=0xffdda0,ivory=0xf2e9d9,blue=0x205064,night=0x102d40,
       ash=0xb7a992,patina=0x568784,linen=0xd7cdb9,umber=0x63473a,slate=0x284551;
 const colors=[0xffbc8b,0x86e3f3],seeds=[0xba765e,0x547e9b];
 const saved=frame.clone(),lamp={value:0};
 // Local indirect wash from the two reading lights and from the sill.
 // No dynamic island light or private change of time is necessary.
 function wash(base){
  const b=base.clone(),original=base.onBeforeCompile,key=base.customProgramCacheKey();
  b.name='风庭 · '+base.name;b.userData.islandLight=true;
  b.customProgramCacheKey=()=>key+'/west-observatory-103';
  b.onBeforeCompile=function(sh,...args){
   original.call(this,sh,...args);
   sh.uniforms.skyGardenDusk=nightMix;sh.uniforms.skyGardenBeat=lamp;
   sh.vertexShader='varying vec3 westBay103;\n'+sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nwestBay103=position;');
   sh.fragmentShader='varying vec3 westBay103; uniform float skyGardenDusk,skyGardenBeat;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 gp=westBay103;
     vec3 gd=vec3(abs(gp.x)-1.51,gp.y-.886,gp.z-.022);
     float so=1./(1.+2.42*dot(gd,gd));
     float si=exp(-2.1*abs(gp.y-1.18)-1.3*abs(gp.z+.514));
     float bounce=(.103+.74*so+.226*si)*(.081+.919*skyGardenDusk)+.094*skyGardenBeat;
     outgoingLight+=diffuseColor.rgb*bounce*vec3(1.,.766,.507);
     #include <opaque_fragment>`);
  };
  return b
 }
 const cloth=wash(wool),timber=wash(oak),ceramic=wash(travertine);
 const A=model(root,false),B=model(fine,false);
 function solid(u,v,w,d,lo,hi,kind='skyFurniture'){
  return block(OX+v,OZ-u,w,d,90,Y+lo,Y+hi,kind)
 }
 function beam(m,a,b,r,c=gold,M=brushed,n=7){m.pole(a,b,r,c,M,n)}
 function lathe(m,x,y,z,path,c,M,n=16,sx=1,sz=1){
  const geo=new T.LatheGeometry(path.map(([w,h])=>new T.Vector2(w,h)),n);
  m.primitive(geo,x,y,z,sx,1,sz,c,M);geo.dispose()
 }
 function band(m,at,n,c,M){
  for(let i=0;i<n;i++)m.face(at(i/n,-1),at(i/n,1),at((i+1)/n,1),at((i+1)/n,-1),c,M)
 }
 const ellipse=(m,u,y,v,r,t,c,M,n=40,start=0,end=TAU)=>{
  band(m,(f,s)=>{
    const a=start+f*(end-start);
    return [u+sin(a)*(r+s*t/2),y+cos(a)*(r+s*t/2),v]
  },n,c,M)
 };
 // Rounded sections with a continuous piping line and a crowned centre.
 function cushion(m,x,h,z,w,H,d,r,c,M,slope=0){
  const loop=[];
  for(let j=0;j<4;j++)for(let k=0;k<=4;k++){
   const a=PI*(j+k/4)*.5;
   loop.push([(j===0||j===3?1:-1)*(w*.5-r)+r*cos(a),(j<2?1:-1)*(d*.5-r)+r*sin(a)])
  }
  const at=(i,t,e)=>{
   const q=loop[i%loop.length];
   return [x+q[0]*e,h+H*t,z+q[1]*e+slope*t]
  };
  const path=[[0,.922],[.146,.996],[.725,1],[.873,.978],[.961,.917]];
  for(let i=0;i<loop.length;i++){
   for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j];
    m.face(at(i,...a),at(i,...b),at(i+1,...b),at(i+1,...a),c,M)
   }
   if(!(i%2)){
    m.face([x,h+H,z+slope],at(i+2,.961,.917),at(i+1,.961,.917),at(i,.961,.917),c,M);
    m.face([x,h,z],at(i,0,.922),at(i+1,0,.922),at(i+2,0,.922),c,M)
   }
   if(M===cloth)m.face(at(i,.761,1),at(i,.789,.999),at(i+1,.789,.999),at(i+1,.761,1),linen,cloth)
  }
 }
 // A soft grounding shadow follows the bench, plinth and foot positions.
 const contact=(()=>{
  const rgba=new Uint8Array(48*48*4);
  for(let i=0;i<2304;i++){
   const x=(i%48-23.5)/24,z=(floor(i/48)-23.5)/24;
   rgba.set([34,27,23,Math.round(170*max(0,1-x*x-z*z)**2)],i*4)
  }
  const tex=new T.DataTexture(rgba,48,48);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  const M=new T.MeshBasicMaterial({transparent:true,map:tex,depthWrite:false});
  const g=new T.PlaneGeometry(1,1),poses=[];
  return {
   add(x,y,z,w,d){poses.push(new T.Matrix4().makeRotationX(-PI/2).scale(new T.Vector3(w,d,1)).setPosition(x,y,z))},
   end(){
    const mesh=new T.InstancedMesh(g,M,poses.length);
    poses.forEach((p,i)=>mesh.setMatrixAt(i,p));
    mesh.name='坐垫与脚边的投影';mesh.computeBoundingSphere();fine.add(mesh)
   }
  }
 })();
 const arch=(t,h,v)=>[(2.195+h)*sin(t),1.38+(2.279+h)*cos(t),v];
 function surround(){
  const n=64,t=i=>(i/n-.5)*PI;
  for(let i=0;i<n;i++){
   const p=(r,z)=>arch(t(i),r,z),q=(r,z)=>arch(t(i+1),r,z);
   A.face(p(-.099,-.967),p(.106,-.967),q(.106,-.967),q(-.099,-.967),umber,timber);
   A.face(p(-.099,-.628),q(-.099,-.628),q(.106,-.628),p(.106,-.628),ash,timber);
   for(const h of [-.099,.106])A.face(p(h,-.967),q(h,-.967),q(h,-.628),p(h,-.628),gold,brushed);
   for(const [h,c,M] of [[-.08,champagne,brushed],[.061,gold,brushed],[-.044,warm,luminous]]){
    const y=h===-.044?.009:.023;
    A.face(p(h,-.621),q(h,-.621),q(h+y,-.621),p(h+y,-.621),c,M)
   }
   for(let j=0;j<2;j++){
    const u=t(i+j/2),dy=(2*i+j)%8===0?.072:.033;
    B.face(arch(u,.025,-.619),arch(u+.0028,.025,-.619),arch(u+.0028,.025-dy,-.619),arch(u,.025-dy,-.619),night,plain)
   }
  }
  for(let side of sides){
   const u=side*2.195;
   A.panel(u,.69,-.797,.205,1.38,.339,ash,timber);
   A.panel(u,.124,-.797,.276,.248,.408,gold,brushed);
   A.panel(u,.823,-.624,.036,1.143,.011,champagne,brushed);
   A.panel(u,.807,-.618,.009,1.116,.009,warm,luminous);
   solid(u,-.793,.284,.407,0,1.572);
   for(let j of [.093,.165,1.332])B.panel(u,j,-.795,.281,.027,.41,slate,brushed);
   // A side return, hand gathered into a short brass passementerie band.
   const N=42,D=12;
   function hem(i,j){
    const t=i/N,q=j/D,pull=exp(-((q-.39)**2)*16);
    const x=1.626+.632*t+.286*(1-t)*pull+.071*t*q;
    const a=TAU*(5*t+.069*q+.073*sin(5*q)),v=-.572+.967*t-.172*pull+.083*sin(a)*(1-.525*pull);
    const y=.061+.02*cos(a)+q*(2.784-.711*t-.029*sin(a));
    return [side*x,y,v]
   }
   for(let i=0;i<N;i++){
    for(let j=0;j<D;j++)A.face(hem(i,j),hem(i+1,j),hem(i+1,j+1),hem(i,j+1),
      i%8<2?0xb6aea2:i%8<5?0xecdfc3:0xd0bf9e,cloth);
    if(i%2===0){
     beam(B,hem(i,0),hem(i+2,0),.009,umber,cloth,4);
     beam(B,hem(i,D),hem(i+2,D),.021,gold,brushed,5)
    }
   }
   for(let i=0;i<12;i++){
    const a=i*PI/24;
    beam(B,[side*2.045,.956+.051*cos(a),-.293],[side*(2.034+.031*sin(a)),.517+.029*i,-.22+.017*i],.004,champagne,brushed,4)
   }
   for(let j of [-1,1])beam(B,[side*1.877,1.126+j*.021,-.538],[side*2.289,.892+j*.021,.218],.019,champagne);
   beam(A,hem(0,D),arch(side*.81,.012,-.67),.038);
   beam(A,hem(N,D),arch(side*1.216,.004,-.661),.037);
   solid(side*1.996,-.118,.66,1.132,.015,2.786,'partition')
  }
  for(let j=-7;j<=7;j++){
   const a=j*.185;
   beam(B,arch(a,.006,-.637),arch(a,.006,-.581),j%3?.013:.025,champagne,brushed,8)
  }
  // The laminated glass contains a navy silk interlayer; the rest of the
  // roof and the sky remain open. Pinholes follow two ecliptic curves.
  const skyGlass=R8.phong('靛蓝夹绢 · 观星窗',0xffffff,31,0x424f59,{vertexColors:true,transparent:true,opacity:.879,depthWrite:false});
  const v='varying vec3 chartGlass103;\n';
  skyGlass.userData.islandLight=true;
  skyGlass.customProgramCacheKey=()=>'star-aperture103/1';
  skyGlass.onBeforeCompile=s=>{
   s.uniforms.archDusk=nightMix;
   s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nchartGlass103=position;');
   s.fragmentShader=v+'uniform float archDusk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 a=chartGlass103.xy-vec2(0.,1.46);
     float lower=1.-smoothstep(.32,2.08,a.y);
     float veil=sin(14.*a.y+2.27*sin(2.*a.x))*.028+.031*sin(21.*a.x+1.4*cos(8.*a.y));
     vec3 dye=mix(vec3(.011,.026,.057),vec3(.018,.088,.119),lower+veil);
     outgoingLight=mix(dye,dye*1.26+.067*outgoingLight,.43-.31*archDusk);
     #include <opaque_fragment>`);
  };
  A.face([-2.102,.023,-.828],[-2.102,1.38,-.828],[2.102,1.38,-.828],[2.102,.023,-.828],night,skyGlass);
  A.panel(0,.079,-.828,4.235,.106,.077,slate,timber);
  for(let i=0;i<n;i++){
   const a=arch(t(i),-.092,-.828),b=arch(t(i+1),-.092,-.828);
   const p=[0,1.379,-.828];
   A.face(p,b,a,p,blue,skyGlass)
  }
  solid(0,-.829,4.365,.181,.01,2.375,'glass');
  // Approximate the arched upper edge by narrow physical strips.
  for(let i=-6;i<=6;i++){
   const h=1.38+2.387*sqrt(max(0,1-(i*.338/2.301)**2));
   solid(i*.338,-.792,.34,.342,2.36,max(2.38,h),'glass')
  }
  for(let j=0;j<88;j++){
   const angle=PI*(hash(j,771)-.5),R=.613+1.386*sqrt(hash(38,j));
   const x=R*sin(angle),y=1.412+R*cos(angle),r=.005+.009*hash(j,10);
   if(y>1.59)B.face([x-r,y,-.795],[x,y+r*1.31,-.795],[x+r,y,-.795],[x,y-r*1.31,-.795],j%5?0xc6bb99:warm,j%5?brushed:luminous)
  }
  for(let s of sides)for(let j=0;j<54;j++){
   const p=(q,b)=>{const a=(q/54-.5)*2.617;return [2.064*sin(a),1.414+2.135*cos(a)+s*.059+.004*b,-.787]};
   B.face(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),s>0?gold:patina,brushed)
  }
 }
 function wire(k,t){
  return [k*(1.51+.099*sin(PI*t)-.041*t),1.028+.088*t+.096*sin(PI*t),.036-.719*t]
 }
 function salon(){
  const rugPoint=(a,r,h)=>[2.21*r*Math.sin(a),h,.132+1.447*r*cos(a)];
  for(let i=0;i<56;i++){
   const a=TAU*i/56,b=TAU*(i+1)/56;
   A.face([0,.012,.132],rugPoint(a,1,.012),rugPoint(b,1,.012),[0,.012,.132],0x738f8c,cloth);
   for(const r of [.886,.925,.985])B.face(rugPoint(a,r,.015),rugPoint(a,r+.009,.015),rugPoint(b,r+.009,.015),rugPoint(b,r,.015),r===.925?ash:ivory,cloth)
  }
  contact.add(0,.019,-.153,4.253,2.017);
  cushion(A,0,.037,-.222,3.086,.155,.89,.281,slate,timber);
  cushion(A,0,.167,-.207,3.228,.103,.951,.284,ash,timber);
  A.panel(0,.186,.269,2.741,.027,.03,champagne,brushed);
  cushion(A,0,.209,-.547,3.027,.846,.265,.123,blue,cloth,-.094);
  solid(0,-.207,3.157,.959,.015,.526,'seat');
  solid(0,-.591,3.128,.294,.456,1.085,'seat');
  for(let side of sides){
   const x=.669*side;
   cushion(A,x,.248,-.096,1.327,.224,.735,.177,0xe5dcc9,cloth);
   cushion(A,x,.434,-.321,1.32,.576,.229,.109,0xaeccc2,cloth,-.127);
   cushion(A,side*1.459,.254,-.101,.245,.403,.988,.113,blue,cloth);
   solid(side*1.459,-.106,.261,.994,.39,.678,'seat');
   B.panel(side*1.054,.703,-.121,.457,.466,.179,side<0?seeds[0]:0x64889a,cloth,.073,[-.256,.246*side,.109*side]);
   for(let j of [-1,1]){
    const a=side*1.052+j*.163;
    beam(B,[a-.027,.513,-.074],[a+.006,.874,-.168],.007,champagne,cloth,5)
   }
   contact.add(.543*side,seat+.007,.005,.833,.694);
   for(let j of [-1,1])contact.add(.534*side+.127*j,.023,.477,.346,.532);
   B.panel(side*1.17,.193,.278,.078,.079,.019,0x8e7556,brushed,0,[0,0,.785])
  }
  // A tapered fringed throw falls over the outer arm, out of the lap.
  for(let i=0;i<21;i++){
   const pt=(j,k)=>{
    const x=1.13+j*.019,a=.031*sin(j*1.28);
    return [x,.516+max(0,(x-1.208)*1.49)*.473+a-.325*max(0,k-1),-.017+.434*min(1,k)+.044*k]
   };
   for(let j=0;j<2;j++)B.face(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),i%9===0?champagne:0x547874,cloth);
   beam(B,pt(i,2),pt(i,2.197+.12*hash(16,i)),.004,ivory,cloth,4)
  }
  // Paired blown glass reading lamps rest on the seat shoulders.
  for(let side of sides){
   const u=side*1.51;
   A.disc(u,.699,.036,.109,.079,gold,brushed,14);
   A.disc(u,.774,.036,.036,.11,champagne,brushed,10);
   lathe(B,u,.788,.036,[[.062,0],[.116,.033],[.128,.123],[.096,.219],[.04,.237],[0,.24]],ivory,softGlass,20);
   lathe(A,u,.803,.036,[[.056,0],[.083,.036],[.091,.101],[.061,.166],[0,.179]],warm,luminous,16);
   B.disc(u,1.033,.036,.046,.017,gold,brushed,12);
   for(let j=0;j<12;j++)beam(B,wire(side,j/12),wire(side,(j+1)/12),.012,champagne,brushed,5)
  }
  // A walk-up brass refractor, with a fork mount and three spread feet.
  const u=-1.666,z=.891;
  for(let i=0;i<3;i++){
   const a=i*TAU/3;
   const x=u+.318*sin(a),v=z+.318*cos(a);
   beam(A,[x,.043,v],[u,.974,z],.035,ash,timber);
   A.disc(x,.041,v,.053,.049,gold,brushed,9);
   beam(B,[u,.36,z],[(x+u)*.5,.495,(z+v)*.5],.011,gold,brushed,5)
  }
  A.disc(u,1.024,z,.103,.131,slate,brushed,14);
  for(let s of sides)beam(B,[u+s*.091,.969,z],[u+s*.115,1.235,z],.024);
  const scope=q=>[u-.24*q,1.225+.463*q,z+.852*q];
  beam(A,scope(-.383),scope(.381),.091,gold,brushed,18);
  beam(A,scope(-.561),scope(-.381),.051,night,brushed,12);
  for(let q of [-.56,-.402,.081,.264,.327])beam(B,scope(q),scope(q+.042),q<-.45?.06:.102,slate,brushed,16);
  beam(A,scope(.36),scope(.437),.128,champagne,brushed,20);
  beam(A,scope(.438),scope(.443),.107,0x347683,brushed,20);
  contact.add(u,.022,z,1.061,1.025);
  solid(u,z,.642,.641,.012,1.542,'post');
  // A matching ceramic tea service on a narrow figured stone pedestal.
  const t=1.692,w=.907;
  lathe(A,t,.036,w,[[.3,0],[.31,.023],[.261,.079],[.089,.411],[.164,.516],[.212,.536]],patina,ceramic,19);
  A.disc(t,.596,w,.401,.058,ash,timber,25);
  B.disc(t,.621,w,.397,.016,gold,brushed,25);
  A.disc(t,.634,w,.384,.017,ivory,ceramic,24);
  solid(t,w,.77,.77,.01,.92);
  contact.add(t,.021,w,1.187,1.021);
  for(let s of sides){
   const x=t+.146*s;
   B.disc(x,.656,w+.084,.107,.023,gold,brushed,16);
   lathe(B,x,.67,w+.084,[[.045,0],[.057,.021],[.067,.117],[.06,.119],[.052,.091]],s<0?seeds[0]:seeds[1],ceramic,16);
   B.disc(x,.779,w+.084,.058,.008,0x7e4631,plain,13);
   for(let j=0;j<5;j++){
    const l=i=>[x+s*(.057+.037*sin(i*PI/5)),.727+.038*cos(i*PI/5),w+.084];
    beam(B,l(j),l(j+1),.006,champagne,brushed,4)
   }
  }
  lathe(B,t,.645,w-.144,[[.081,0],[.12,.047],[.11,.099],[.058,.147],[.091,.161],[.042,.173],[.026,.225],[0,.234]],ivory,ceramic,15);
  beam(B,[t-.076,.721,w-.144],[t-.196,.811,w-.144],.022,patina,ceramic);
  for(let i=0;i<12;i++){
   const p=j=>[t+.143*cos(PI*j/12),.75+.184*sin(PI*j/12),w-.144];
   beam(B,p(i),p(i+1),.01,champagne)
  }
 }
 // The compass opens on its lower edge. The pin stays in the same pair
 // of bearings throughout the reveal and the tabletop never moves.
 const radDisc=.337,hinge=1.439;
 function hingeAt(open){
  const a=-PI/2+1.083*open;
  dial.rotation.x=a;dial.position.set(0,.443+radDisc*cos(a),hinge+radDisc*sin(a))
 }
 function planisphere(){
  contact.add(0,.02,1.128,1.49,.943);
  cushion(A,0,.039,1.149,.918,.092,.728,.137,slate,timber);
  cushion(A,0,.126,1.15,.856,.236,.711,.12,umber,timber);
  cushion(A,0,.355,1.149,.966,.067,.829,.131,blue,ceramic);
  B.panel(0,.372,1.556,.713,.016,.009,champagne,brushed);
  B.panel(0,.244,1.511,.657,.171,.026,gold,brushed);
  for(let k of sides)beam(B,[k*.306,.243,1.52],[k*.306,.243,1.539],.009,champagne,brushed,8);
  for(const k of sides){
   A.panel(k*.218,.434,hinge,.098,.062,.082,gold,brushed);
   beam(B,[0,.445,hinge],[k*.273,.445,hinge],.017,champagne)
  }
  solid(0,1.148,.959,.812,.014,.438);
  const d=model(dial,false);
  const disc=(r,h,z,c,M,n=54)=>beam(d,[0,0,z-h*.5],[0,0,z+h*.5],r,c,M,n);
  disc(radDisc,.046,0,gold,brushed);
  disc(.316,.016,.026,night,plain);
  ellipse(d,0,0,.0348,.301,.013,champagne,brushed,60);
  for(let r of [.277,.241,.112,.091])ellipse(d,0,0,.0356,r,.0028,gold,brushed,54);
  for(let j=0;j<96;j++){
   const a=j*TAU/96,b=.293-(j%8===0?.032:j%4===0?.021:.011);
   const p=(r,t)=>[r*sin(a)+t*cos(a),r*cos(a)-t*sin(a),.0369];
   d.face(p(.294,-.0016),p(.294,.0016),p(b,.0016),p(b,-.0016),j%4?ash:champagne,brushed)
  }
  for(const side of sides){
   ellipse(d,side*.067,0,.037,.161,.0022,patina,brushed,41);
   for(let j=0;j<2;j++){
    const a=TAU*j/4+(side<0?PI:0);
    const x=.311*sin(a),y=.311*cos(a);
    beam(d,[x,y,.029],[x,y,.041],.0085,champagne,brushed,9)
   }
  }
  disc(.028,.027,.051,champagne,brushed,19);
  disc(.013,.009,.069,patina,brushed,17);
  d.end();hingeAt(0);
  // Pivoting alidade, with cut-outs instead of solid triangular hands.
  const n=group('照准尺',dial),b=model(n,false);
  for(const side of sides){
   const tip=side>0?.204:.188;
   for(let k of sides){
    b.face([k*.009,side*.026,.054],[k*.027,side*(tip-.055),.054],[0,side*tip,.054],[k*.012,side*(tip-.059),.054],side>0?champagne:patina,brushed)
   }
   b.panel(0,side*(tip-.063),.058,.047,.008,.012,champagne,brushed)
  }
  b.end();n.rotation.z=.337;return n
 }
 let hand;
 try{
  surround();salon();hand=planisphere();contact.end();A.end();B.end()
 }finally{frame.copy(saved)}
 // The coordinates are original nautical drawings, not sky-catalogue
 // positions. Each route starts at the outer jamb and ends near the pin.
 const names=['风帆','海燕','月螺','灯塔'];
 const drawings=[
  [[1.481,2.171],[1.274,1.947],[.584,1.935],[.347,2.195],[.867,2.173],[1.343,2.254],[.951,2.937],[.885,2.257],[.333,2.346],[.934,2.943]],
  [[1.508,2.564],[1.159,2.409],[.923,2.257],[.613,2.785],[.238,2.998],[.421,2.483],[.866,2.183],[1.336,1.893],[1.023,2.227],[.568,2.097],[.33,2.261]],
  [[1.477,2.09],[1.413,2.472],[1.175,2.748],[.843,2.855],[.511,2.671],[.375,2.346],[.487,2.047],[.854,1.938],[1.133,2.116],[1.157,2.403],[.912,2.557],[.716,2.408],[.856,2.246]],
  [[1.505,1.923],[1.121,2.024],[1.003,2.498],[1.223,2.632],[.902,2.953],[.593,2.625],[1.193,2.638],[.738,2.496],[.648,2.012],[.287,1.918],[.557,2.23]]
 ];
 // The cartouche belongs to this place, including its number in a set
 // of sixteen. Only the selected inscription uses a resident sign texture.
 const stamps=new Map();
 function stamp(key){
  if(!stamps.has(key)){
   const selected=key>=0,number=String(key+1).padStart(2,'0');
   const label=selected?names[key>>2]+'   ·   '+names[key%4]:'两颗星的航程';
   const caption=selected?'OUR  SKY      /      '+number+'  OF  16':'WIND  GARDEN     /     XX';
   stamps.set(key,R8.signTexture(416,98,(c,w,h)=>{
    c.fillStyle='#162f39';c.fillRect(0,0,w,h);
    c.fillStyle='#f6d7a3';c.textAlign='center';c.font='500 42px "Songti SC",serif';c.fillText(label,w*.5,48,w-33);
    c.font='500 17px Georgia';c.fillText(caption,w*.5,78,w-18);
    c.fillRect(14,55,68,1.5);c.fillRect(w-82,55,68,1.5)
   },'星盘 · '+label))
  }
  return stamps.get(key)
 }
 const stampPlate=R8.printOn(fine,stamp(-1),0,.244,1.525,.571,.1346,0);
 const tracks=drawings.map((shape,j)=>{
  const entry=shape[0],end=shape[shape.length-1];
  return {
   shape,
   approach:[[1.469,1.116],[1.601,1.38],[1.673,1.631],[1.637,1.801+.071*j],entry],
   join:[end,[.231,2.219+.113*j],[0,2.462]]
  }
 });
 function sparkGeometry(){
  const p=[],ix=[];
  p.push(0,0,.24);
  for(let i=0;i<16;i++){
   const r=i%4===0?1:i%2?.227:.456,t=TAU*i/16;
   p.push(r*cos(t),r*sin(t),0);ix.push(0,1+i,1+(i+1)%16)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g
 }
 function flareMap(){
  const bytes=new Uint8Array(48*48*4);
  for(let i=0;i<2304;i++){
   const r=((i%48-23.5)**2+(floor(i/48)-23.5)**2)/576;
   bytes.set([255,255,255,Math.round(211*(exp(-5*r)+exp(-29*r)*.32)*max(0,1-r)*.728)],i*4)
  }
  const t=new T.DataTexture(bytes,48,48);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
  return t
 }
 // The reveal owns these small buffers. Traces share one mesh per kind,
 // including the chart engraved on the instrument's upward-facing disk.
 function stage(){
  const set=group('归航 · 双人星图',root),mini=group('铜盘 · 星图铭刻',dial);
  const disposal=new Set(),batches=[];
  const mtx=new T.Matrix4(),p=new T.Vector3(),axis=new T.Vector3(0,1,0),dir=new T.Vector3(),size=new T.Vector3(),q=new T.Quaternion(),dye=new T.Color();
  const solidMat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,toneMapped:false});
  const tex=flareMap(),glowMat=new T.MeshBasicMaterial({map:tex,blending:T.AdditiveBlending,side:T.DoubleSide,
    transparent:true,depthWrite:false,toneMapped:false});
  const dotGeo=sparkGeometry(),tube=new T.CylinderGeometry(1,1,1,5,1,true),plate=new T.PlaneGeometry(1,1);
  function batch(parent,g,m,maxCount,name){
   const o=new T.InstancedMesh(g,m,maxCount);o.name=name;parent.add(o);o.count=0;
   o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
   o.setColorAt(0,dye.set(white));o.instanceColor.setUsage(T.DynamicDrawUsage);
   if(m===glowMat)o.renderOrder=4;
   batches.push(o);disposal.add(g);disposal.add(m);disposal.add(o);return o
  }
  const white=0xfff1ca;
  const traces=batch(set,tube,solidMat,171,'星轨细线'),stars=batch(set,dotGeo,solidMat,96,'珐琅星针');
  const halo=batch(set,plate,glowMat,92,'透镜星芒'),marks=batch(mini,tube,solidMat,52,'刻线'),inlay=batch(mini,dotGeo,solidMat,38,'珠母星点');
  function add(o,c,value){
   const i=o.count++;o.setMatrixAt(i,mtx);o.setColorAt(i,dye.set(c).multiplyScalar(value))
  }
  function line(o,x,y,z,a,b,d,r,c,intensity){
   if(r<=.00004||intensity<.005)return;
   dir.set(a-x,b-y,d-z);const len=dir.length();if(len<.00002)return;
   q.setFromUnitVectors(axis,dir.multiplyScalar(1/len));
   p.set((x+a)*.5,(y+b)*.5,(z+d)*.5);size.set(r,len,r);
   mtx.compose(p,q,size);add(o,c,intensity)
  }
  function glint(o,x,y,z,r,c,value,bloom=0,a=0){
   if(value<.005||r<.00009)return;
   mtx.makeRotationZ(a);mtx.scale(size.set(r,r,r));mtx.setPosition(x,y,z);add(o,c,value);
   if(bloom>.002){
    const w=r*5.63;
    mtx.makeScale(w,w,w);mtx.setPosition(x,y,z+.018);add(halo,c,bloom)
   }
  }
  // Two miniature folded-metal boats on the existing pool. Their luminous
  // waterlines are partial ellipses directly above the moving water shader.
  function skiff(side,index){
   const body=group('归舟 · '+(side<0?'晚霞':'晨雾'),set),m=model(body,false);
   for(let k of sides){
    const a=[-.423,.192,0],b=[-.272,.039,.092*k],c=[.237,.041,.092*k],d=[.412,.194,0],peak=[0,.146,.131*k];
    m.face(a,b,c,d,k<0?champagne:gold,brushed);
    m.face(a,b,peak,a,seeds[index],plain);
    m.face(d,c,peak,d,ivory,plain);
    m.face(a,peak,d,[.008,.138,0],champagne,brushed);
    beam(m,a,peak,.007,ivory,luminous,5);beam(m,d,peak,.007,ivory,luminous,5);
    m.face(b,c,[.228,-.014,.043*k],[-.233,-.014,.043*k],patina,plain)
   }
   beam(m,[-.041,.063,0],[-.041,.656,0],.009,gold);
   for(let j=0;j<6;j++){
    const p=(t,k)=>[-.037+.303*t*(1-.837*k),.218+.373*k-.064*t*k,.082*sin(t*PI)*(1-.78*k)];
    const q=(t,k)=>[-.076-.23*t*(1-.98*k),.207+.278*k,-.04*sin(t*PI)*(1-k)];
    const a=j/6,b=(j+1)/6;
    m.face(p(a,0),p(a,1),p(b,1),p(b,0),j===1?champagne:ivory,plain);
    m.face(q(a,0),q(a,1),q(b,1),q(b,0),seeds[index],plain)
   }
   m.disc(-.041,.662,0,.028,.045,colors[index],luminous,8);
   m.end();body.traverse(o=>{if(o.geometry)disposal.add(o.geometry)});
   return body
  }
  const boats=[skiff(-1,0),skiff(1,1)];
  const colorFor=(side,i)=>i===0||i===3?colors[side]:i===1?(side?0x91d2ff:0xffb890):(side?0x98ecdf:0xf4ce85);
  function update(s){
   for(const b of batches)b.count=0;
   const e=s.elapsed,started=e>=0,t=Number.isFinite(s.time)?s.time:s.t||0;
   const key=s.pick[0]*4+s.pick[1],phase=.85*key+(s.round||0)*.762;
   const joint=ease(6.435,7.904,e),open=ease(9.014,12.788,e);
   const surge=joint*(1-ease(8.103,10.324,e));
   const engraving=stamp(e>=9.17?key:-1);
   if(stampPlate.material.map!==engraving)stampPlate.material.map=engraving;
   hingeAt(open);
   lamp.value=.157+.287*joint+.489*surge;
   hand.rotation.z=.337+open*(TAU-.5695+key*.031)+.018*open*sin(t*1.027);
   for(let i=0;i<2;i++){
    const k=sides[i],pick=s.pick[i],q=tracks[pick],c=colorFor(i,pick),ready=s.ready[i];
    const level=started?.27+(1-ease(0,.849,e))*.394:ready?.869:.61;
    const a=ease(.13+i*.23,2.831+i*.16,e),b=ease(2.231+i*.17,5.856+i*.252,e),f=ease(5.758,7.635,e);
    function path(pts,progress,base,symbol){
     const step=progress*(pts.length-1);
     for(let j=0;j<pts.length;j++){
      const x=k*pts[j][0],y=pts[j][1],pulse=.945+.055*sin(t*2.422+j*1.73+i);
      const w=ease(j-.44,j+.08,step);
      const light=base+(1-base)*w;
      const badge=symbol&&(j%3===0||j===pts.length-1);
      const scale=badge?.078:symbol?.053:.028;
      glint(stars,x,y,-.692,scale*(.731+.377*light),badge?white:c,pulse*light,.52*light);
      if(symbol&&open>.011)glint(inlay,.138*x,(y-2.362)*.164,.045,.0104*open,badge?white:c,1);
      if(!j)continue;
      const u=k*pts[j-1][0],v=pts[j-1][1];
      const j0=sat(step-j+1),X=u+(x-u)*j0,Y=v+(y-v)*j0;
      if(j0<1)line(traces,X,Y,-.714,x,y,-.714,.0051,c,base*.618);
      if(j0>0)line(traces,u,v,-.711,X,Y,-.711,symbol?.0098:.0072,c,.84);
      if((symbol||pts===q.join)&&open>.011)line(marks,u*.138,(v-2.362)*.164,.043,x*.138,(y-2.362)*.164,.043,.00212*open,c,.822);
      if(j0>0&&j0<1)glint(stars,X,Y,-.662,.094,white,1,.887)
     }
    }
    for(let j=0;j<6;j++){
     const r0=(j+.46)/6,pt=wire(k,r0);
     const value=started?.19+.793*ease(r0-.11,r0,e/1.28):ready?.811:.197;
     glint(stars,...pt,.026,c,value,.254*value)
    }
    path(q.approach,a,started?.169:ready?.729:.156,false);
    path(q.shape,b,level,true);
    if(started&&e>5.751)path(q.join,f,0,false);
    if(!started||e<2){
     const bright=ready?1:.548;
     const r=.084+.012*sin(3*t+phase);
     glint(stars,k*1.429,1.212,-.583,r,c,bright,bright);
     if(ready)for(let j=0;j<16;j++){
      const p=t=>[k*1.429+.109*cos(t*TAU/16),1.212+.109*sin(t*TAU/16)];
      const a=p(j),b=p(j+1);line(traces,...a,-.594,...b,-.594,.0051,c,.681)
     }
    }
   }
   if(joint>.001){
    const size=.119+surge*.097+.009*sin(t*2.1);
    glint(stars,0,2.462,-.638,size*joint,white,1,1.166,.312*phase);
    const N=6+2*((key+(s.round||0))%4);
    for(let j=0;j<N;j++){
     const angle=TAU*j/N+.074*sin(t*.63)+phase*.54+2.51*(1-open);
     const x=.241*joint*sin(angle),y=.241*joint*cos(angle);
     line(traces,x*.421,2.462+y*.421,-.689,x,2.462+y,-.689,.0043*joint,white,.81);
     glint(stars,x,2.462+y,-.665,.022*joint,j%2?white:colors[j%4===0?0:1],.85,.365)
    }
   }
   // Sweeping trails are evaluated from the session clock, never frame
   // history. The final chart remains visible until the callers leave.
   for(let i=0;i<3;i++){
    const u=(e-7.19-i*.658)/1.648;
    if(u<=0||u>1.408)continue;
    const point=t=>{
     const x=(i===1?-1:1)*(1.493-t*2.902);
     return [x,3.272-.264*x*x-.173*t+.123*i-.09*sin(5*t+phase)]
    };
    const a0=point(min(1,u));
    if(u<=1)glint(stars,...a0,-.658,.073*(.101+.899*sin(u*PI)),white,1,.894,u);
    for(let j=0;j<14;j++){
     const v=u-j*.028;if(v>1||v<0)continue;
     const a=point(v),b=point(max(0,v-.028));
     line(traces,...a,-.686,...b,-.686,.009*(1-j/15),i===2?white:colors[i],(1-j/14)*sin(v*PI))
    }
   }
   const sail=ease(11.036,15.988,e);
   for(let i=0;i<2;i++){
    const k=sides[i],boat=boats[i],rise=ease(11.077+.341*i,12.829+.341*i,e);
    const x=k*(1.681-sail*.977)+.031*sin(t*.98+phase+i),z=3.943-.438*sail+.169*i+.043*sin(t*.686+i);
    boat.visible=rise>.001;
    if(!boat.visible)continue;
    boat.scale.setScalar(rise);
    boat.position.set(x,.362+.008*sin(t*1.547+i),z);
    boat.rotation.set(.037*sin(t*1.561+i),-.491*k+.082*sin(t*.624+phase),.034*sin(t*1.353+phase+i),'YXZ');
    for(let j=0;j<22;j++){
     const p=u=>[x+(.57+.041*sin(t*2)) * cos(u*TAU/22),.363,z+.257*sin(u*TAU/22)];
     if(j%7!==0)line(traces,...p(j),...p(j+1),.005*rise,colors[i],.513*rise)
    }
    for(let j=0;j<5;j++){
     const w=.156*rise*(1-.139*j);
     line(traces,x-w,.362,z+.307+j*.055,x+w,.362,z+.307+j*.055,.009,colors[i],rise*(.49-j*.065))
    }
   }
   for(const o of batches){
    o.visible=o.count!==0;
    if(o.visible){
     o.instanceMatrix.clearUpdateRanges?.();o.instanceMatrix.addUpdateRange?.(0,o.count*16);o.instanceMatrix.needsUpdate=true;
     o.instanceColor.clearUpdateRanges?.();o.instanceColor.addUpdateRange?.(0,o.count*3);o.instanceColor.needsUpdate=true
    }
   }
  }
  return {update,clear(){
   set.removeFromParent();mini.removeFromParent();disposal.add(tex);
   for(const o of disposal)o.dispose();disposal.clear()
  }}
 }
 let performance103=null;
 const location=point(0,0,2.10);
 const options={
  id:2,title:'两颗星的航程',place:'湾心酒店 · 20F 风庭西侧',
  cue:'来水镜边选一组星星，让两条航线在窗前相遇',
  at:location,range:1.466,seated:true,
  poses:[point(-.547,seat,.012).concat(PI/2+.108),point(.547,seat,.012).concat(PI/2-.108)],
  options:names,verb:'点亮星图',reveal:'铜盘记住了我们的星座。看水面，两只小船也靠在了一起。',duration:16,views:5,
  enter(s){
   if(performance103)performance103.clear();
   performance103=stage();performance103.update(s)
  },
  update(s,dt){if(performance103)performance103.update(s)},
  shot(s){
   const e=s.elapsed,t=Number.isFinite(s.time)?s.time:s.t||0;
   const pull=ease(8.447,13.012,e),rise=ease(9.014,12.788,e);
   const ratio=typeof innerWidth==='number'&&typeof innerHeight==='number'?innerWidth/max(1,innerHeight):16/9;
   const lens=(eye,look,angle,w=1.05)=>{
    const v=min(92,Math.atan(Math.tan(angle*PI/360)*max(1,w/ratio))*360/PI);
    return {eye:point(...eye),look:point(...look),fov:v}
   };
   switch(s.view){
    case 1:return lens([1.395,1.336,3.024],[0,1.162,-.057],37.2,1.21);
    case 2:return lens([2.013,1.778,7.411],[.193,1.246,-.027],42.6,1.093);
    case 3:return lens([.319,1.304,2.644],[0,.449+.212*rise,1.173+.15*rise],43.3,1.043);
    case 4:return lens([-.713,1.398,.733],[.06,1.175,4.611],51,1.086);
    default:return lens([.133*sin(t*.208),1.509-.132*pull,5.367+1.077*pull],
     [0,1.729-.425*pull,-.235+.061*pull],43.55+3.56*pull)
   }
  },
  leave(){
   performance103?.clear();performance103=null;
   hingeAt(0);hand.rotation.z=.337;lamp.value=0;stampPlate.material.map=stamp(-1)
  }
 };
 MoonDate103.register(options);
 return {root}
})();
