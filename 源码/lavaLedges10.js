// 云瀑山南麓 · 风蚀熔岩岸。The unmodified regional and mountain
// triangles remain under the outcrop. Install after physics (all original
// trunk and structure colliders registered) and before travel.
const LavaLedges10=(()=>{
 'use strict';
 const {noise:N,hash,smooth:S,lerp:L,group,draw}=R8;
 const {abs,sin,cos,max,min,hypot,floor,ceil,sqrt,PI}=Math;
 const root=group('云瀑南麓 · 熔岩岬'),tiles=[],sites=[],springs=[];
 const lo=-988,hi=-500,back=-168,front=134,scale=1.5,step=1/scale;
 const w=(hi-lo)*scale+1,d=(front-back)*scale+1;
 const survey=new Float32Array(w*d).fill(-180);
 const rise=new Float32Array(w*d).fill(-2);
 const clearance=new Uint8Array(w*d).fill(255);
 const base=(x,z)=>max(groundY(x,z),Massif.height(x,z));
 const stats={tiles:0,tri:[0,0,0],samples:0,maxRise:0,area:0,ferns:0,guards:0};
 // An oriented ellipse here defines the domain of a flow unit, never
 // the surface of a rock. Neighbouring flows compete on the same height
 // field and are eroded by shared gullies before any triangles are built.
 // x, z, half strike, half cross-strike, dip direction offset, height
 const units=[
   [-939,-106,45,15,1.58,7.1],[-924,-80,36,12,.81,8.86],
   [-916,-67,29,14,.38,7.9],[-891,-62,39,12,.69,10.4],
   [-885,-47,24,9,.31,5.46],[-866,-48,31,15,.513,11.7],
   [-852,-31,25,9,.79,6.73],[-840,-54,34,10,.261,8.86],[-880,-43,43,16,.423,3.61],[-849,-26,21,13,.585,4.16],
   [-827,-28,21,13,.895,8.96],[-809,-17,21,11,1.018,7.17],
   [-798,-9,22,8,1.354,4.9],[-785,-25,29,10,-.91,6.18],[-801,-44,28,13,.213,6.575],
   [-771,-47,36,13,.04,6.9],[-748,-28,24,8,.36,5.18],
   [-721,-35,31,14,-.38,8.61],[-694,-19,33,9,.36,6.59],
   [-672,-21,28,8,-.13,4.27],[-646,-6,23,10,1.08,7.6],
   [-633,13,36,13,1.26,9.23],[-632,41,26,11,1.93,6.18],
   [-641,73,34,8,1.77,5.78],[-627,109,28,11,1.19,5.43],
   [-531,-18,32,8,1.43,5.93],[-514,21,20,9,1.28,4.11]
 ].map(([x,z,a,b,t,h],i)=>{
    const c=cos(t),s=sin(t);
    return {x,z,a,b,c,s,h,i,dx:abs(a*c)+abs(b*s)+10,dz:abs(a*s)+abs(b*c)+10}
 });
 // Easements are world-space, so a rotation, a local seed change, or
 // a new tree in the base game automatically clips this outcrop.
 function exclude(x,z,u,v,c,s,pad,blend){
    const halo=pad+blend;
    const dx=abs(c*u)+abs(s*v)+halo,dz=abs(s*u)+abs(c*v)+halo;
    if(x+dx<lo||x-dx>hi||z+dz<back||z-dz>front)return;
    const a=max(0,ceil((x-dx-lo)*scale)),b=min(w-1,floor((x+dx-lo)*scale));
    const k=max(0,ceil((z-dz-back)*scale)),l=min(d-1,floor((z+dz-back)*scale));
    for(let j=k;j<=l;j++)for(let i=a;i<=b;i++){
      const X=lo+i*step-x,Z=back+j*step-z,ix=j*w+i;
      const U=max(0,abs(c*X-s*Z)-u),V=max(0,abs(s*X+c*Z)-v);
      const q=S(pad,halo,sqrt(U*U+V*V));
      clearance[ix]=min(clearance[ix],floor(255*q))
    }
    stats.guards++
 }
 for(const r of bounds){
    if(r.top<0||r.x<lo-r.w-r.d-13||r.x>hi+r.w+r.d+13||r.z<back-r.w-r.d-13||r.z>front+r.w+r.d+13)continue;
    const plant=r.kind==='trunk',stone=r.kind==='rock';
    exclude(r.x,r.z,r.w,r.d,r.c,r.s,plant?2.07:stone?2.84:4.15,plant?4.331:stone?4.76:7.3)
 }
 for(const r of partial9.woodlandWalk10.walks){
    for(let i=0;i<=r.n;i+=4){
       const p=r.samples[i];exclude(p.x,p.z,0,0,1,0,p.w+6.71,6.41)
    }
 }
 for(const [x,z,,r] of Object.values(partial9.woodlandWalk10.junctions))exclude(x,z,0,0,1,0,r+8.03,5.56);
 // The beach and supports of any existing raised crossing are preserved.
 const clearSite=(x,z)=>{
    // The tapered, rotated skirt of the new rock shelf extends past the
    // original planning outline. Don't plant lava or choose touchdown pads
    // beneath it. Test the same triangles that are visible in the game.
    if(SummitArt104.reserved(x,z,2.4))return false;
    const summit=SummitArt104.current;
    if(summit&&summit.base.levelAt(x,z)>base(x,z)-.08)return false;
    if(z< -56&&partial9.passRoad?.reserved(x,z,6.4))return false;
    if(typeof karstReserve10==='function'&&karstReserve10(x,z,6.63))return false;
    if(partial9.tideLandings?.reserved(x,z,5.75))return false;
    return !coastalLinks100().reserved(x,z,5.92)
 };
 // Altered flow contacts have unequal spacing. Nearest and second-nearest
 // joint centres define a shear plane and the width of each weathered lip.
 function fault(u,v,seed){
   const x=floor(u),z=floor(v);
   let a=16,b=16,tilt=0;
   for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
     const dx=i+.074+.852*hash(i+seed,j)-u,dz=j+.066+.868*hash(i+37,j-seed)-v;
     const d=dx*dx+dz*dz;
     if(d<a){b=a;a=d;tilt=hash(i+seed+13,j-517)}else if(d<b)b=d
   }
   const lip=sqrt(b)-sqrt(a);
   return S(.009,.972,lip)*(.387+.613*tilt)-.267*(1-S(.021,.133,lip))
 }
 const benches=[[12,-.019,-.14],[19,.051,.046],[28,-.052,.113],[42,-.01,-.13],
    [51,.011,-.04],[64,.043,.127],[73,.137,.261],[80,.072,.04],[94,-.091,-.166],[107,-.156,-.043]];
 function carve(x,z,y,row){
    const a=N(.044*x,.049*z)-.5,b=N(.142*x+6,.122*z+15)-.5;
    const c=N(.357*x+21,.383*z)-.5;
    const u=x+10.713*a+2.14*b+.622*c;
    const v=z+8.772*(N(z*.056-129,x*.041)-.5)+2.114*b-.462*c;
    let shoulder=0,flank=0;
    for(const r of row){
       const X=u-r.x,Z=v-r.z;
       if(abs(X)>r.dx||abs(Z)>r.dz)continue;
       let s=(r.c*X+r.s*Z)/r.a,t=(r.c*Z-r.s*X)/r.b;
       t+=.156*sin(s*4.83+r.i*.671)+.154*a;
       const q=s*s+t*t;
       if(q>1.18)continue;
       const f=r.h*S(1.126,.055,q)*(.941+.132*cos(3.32*s+.86*r.i));
       if(f>shoulder){flank=shoulder;shoulder=f}else if(f>flank)flank=f
    }
    if(shoulder<.081)return -1.31;
    // Unequal beds follow the regional dip. The cross joints bend and
    // counter-dip through the fold. Only parts of a joint remain open.
    const grain=N(u*.077-71,v*.091+38);
    const fracture=N(.023*x-27,.022*z+83);
    const strike=u*.691+v*.366+y*.053;
    const dip=y+.206*x-.244*z+3.729*b+4.86*fracture;
    const delta=N(strike*.106+.14*grain,dip*.072-53);
    const a1=fault(.051*strike+.021*dip+.335*fracture,.041*dip+.018*u,134);
    const a2=fault(.144*strike-.032*dip+.218*grain,.117*dip,49);
    const cleft=S(.094,.014,abs(N(.033*u+.006*dip,52+v*.026)-.477));
    const wet=1-S(.027,.124,abs(N(.077*strike,.035*dip)-.589));
    const cut=N(.119*x+.019*y,v*.118-.022*x);
    const scar=N(.019*x+.0086*z+41,dip*.0261+137);
    const breakage=S(.083,.019,abs(scar-.591))*(.21+.79*S(.197,.75,cut));
    const face=.264+1.174*fracture+.217*a-.914*cleft-.531*wet-.99*breakage;
    const bevel=S(.18,.64,grain);
    const flake=1.593*(S(.334,.59,cut)-.509)+1.136*(S(.31,.58,delta)-.521);
    const rib=.15*flank+shoulder*(.719*face+.241*bevel+.193*b);
    const lobe=3.877*a1+1.732*a2+2.018*b+.684*c+flake;
    const bedding=N(.046*strike+7,.179*dip+.277*fracture);
    const jointed=rib+lobe+1.44*(S(.363,.651,bedding)-.513);
    const raw=min(13.453,max(-.34,jointed)*S(.019,3.768,shoulder))-.526;
    if(raw<.51)return raw;
    // Fault-bounded lava benches. Different pitch, depth, edge width
    // and level intervals avoid terracing the hill into parallel stairs.
    const plane=.11*(x+850)-.093*(z+52)+1.83*b+.92*c+2.973*a1;
    const top=y+raw,level=top-plane;
    let folded=0;
    for(let j=0;j<benches.length;j++){
       const [b,k,r]=benches[j];
       const dz=level-b-k*(x+853)-r*(z+39);
       if(abs(dz)>6.6)continue;
       const reach=3.72+1.982*sin(j*7.32+strike*.064);
       const force=(1-S(reach*.72,reach*1.17,abs(dz)))*S(.25,.593,scar+.29*sin(j*3.78+strike*.081));
       folded-=.429*dz*force
    }
    return min(14.19,max(.04,raw+folded*S(.51,3.3,raw)))
 }
 // All breaklines including the buried apron are sampled first. A spacing
 // of exactly 2/3 m subdivides each of the original two-metre triangles.
 for(let j=0;j<d;j++){
    const z=back+step*j,row=units.filter(r=>abs(r.z-z)<r.dz);
    if(!row.length)continue;
    for(let i=0;i<w;i++){
       const x=lo+step*i,k=j*w+i;
       if(!row.some(r=>abs(r.x-x)<r.dx))continue;
       const y=base(x,z);
       let q=-1.56;
       if(clearance[k]>0&&y>3.16&&-coast(x,z)>13.26&&clearSite(x,z)){
         const dx=base(x+1.45,z)-base(x-1.45,z),dz=base(x,z+1.45)-base(x,z-1.45);
         const g=sqrt(dx*dx+dz*dz)/2.9;
         const edge=min(x-lo,hi-x,z-back,front-z);
         const mask=S(3.16,14.39,y)*S(.426,1.286,g)*S(13.26,23.61,-coast(x,z))*S(2.1,11.8,edge)*clearance[k]/255;
         if(mask>.014)q=L(-1.364,carve(x,z,y,row),mask)
       }
       rise[k]=q;
       survey[k]=y+q
    }
 }
 // Query the exact A-B-C / A-C-D diagonal submitted for the closest LOD.
 // Negative means the original terrain owns the sample.
 function read(x,z){
    if(x<=lo||x>=hi||z<=back||z>=front)return -180;
    const X=(x-lo)*scale,Z=(z-back)*scale,i=floor(X),j=floor(Z),k=j*w+i;
    if(max(rise[k],rise[k+1],rise[k+w],rise[k+w+1])<0)return -180;
    const u=X-i,v=Z-j;
    return (1-max(u,v))*survey[k]+min(u,v)*survey[k+w+1]+abs(u-v)*survey[k+(u>v?1:w)]
 }
 function height(x,z){
    const a=read(x,z);
    return a>0&&a>base(x,z)+.001?a:-180
 }
 game.surface((x,z,ref)=>{
    const h=height(x,z);
    if(h<=0)return null;
    // Surfaces are queried in reverse order. Where a fragment meets the
    // upper shelf or lies below an overhang, use the higher reachable one.
    const upper=partial9.summitArt104?.ground(x,z,ref);
    return upper>h?upper:h
 });
 // The lenses below are remnants of the scarp, not separate rock objects.
 // Weld them into the parent surface. Both the small chips and the long
 // slabs inherit the same cut-outs, datum and collision interpolation.
 let fragments=0;
 for(let j=7;j<d-7;j+=3)for(let i=7;i<w-7;i+=3){
    const k=i+j*w,h=rise[k];
    if(h< -1.351||h>5.82||clearance[k]<221||survey[k]<6.45||hash(k,731)>.269)continue;
    if(max(rise[k+3],rise[k-3],rise[k+3*w],rise[k-3*w])<1.29)continue;
    const a=hash(511,k)*PI,s=sin(a),c=cos(a),dx=1.53+hash(139,k)*2.636,dz=.942+hash(k,21)*1.023;
    const v=.78+hash(k,388)*1.368;
    const skew=hash(k,863)-.5;
    for(let t=-5;t<=5;t++)for(let u=-5;u<=5;u++){
       const at=k+u+t*w;
       if(rise[at]< -1.354||survey[at]<4.81||clearance[at]<205)continue;
       const l=(u*c+t*s)/dx,m=(t*c-u*s)/dz;
       const r=l*l+m*m+.24*l*m+skew*m;
       if(r>=1)continue;
       const amount=(.51+.55*hash(k,6))*v*(1-S(.16,1,r));
       survey[at]+=amount;rise[at]+=amount
    }
    fragments++
 }
 stats.fragments=fragments;
 // Soften one-sample tips and leave the major changes of grade intact.
 const polished=rise.slice();
 for(let j=1;j<d-1;j++)for(let i=1;i<w-1;i++){
    const k=i+j*w,v=polished[k];if(v<=0)continue;
    const a=polished[k-1],b=polished[k+1],c=polished[k-w],f=polished[k+w];
    const jolt=max(0,v-max(a,b,c,f)-.393);
    const avg=(a+b+c+f)*.25;
    const shift=min(v*.41,.218*(v-avg)+.47*jolt);
    rise[k]-=shift;survey[k]-=shift;
    stats.samples++;stats.maxRise=max(stats.maxRise,rise[k])
 }
 stats.area=stats.samples*step*step;
 const at=(k,other)=>other<0||other>=survey.length||survey[other]<-10?survey[k]:max(survey[other],survey[other]-rise[other]);
 const spread=(k,s)=>at(k,k-s)-at(k,k+s);
 const edges=[1,w,w+1,w-1,-1,-w,-w-1,1-w];
 function normal(k){
    let u=spread(k,1),v=spread(k,w);
    if(rise[k]<1.72){
       const x=lo+k%w*step,z=back+floor(k/w)*step,t=S(.05,1.72,rise[k]);
       const dx=(base(x-2,z)-base(x+2,z))*.5*step,dz=(base(x,z-2)-base(x,z+2))*.5*step;
       u=L(dx,u,t);v=L(dz,v,t)
    }
    const q=1/hypot(u,v,step*2);
    return [q*u,q*2*step,q*v]
 }
 // One moisture map drives both the exposed rock and the plants. The
 // deep furrows retain soil, windward convexities lose it. The long
 // axis of the seep drains obliquely down the slope, never in bands.
 const damp=new Uint8Array(w*d),humus=new Uint8Array(w*d),patina=new Uint8Array(w*d);
 function microclimate(k){
    const x=lo+(k%w)*step,z=back+floor(k/w)*step,y=survey[k];
    const ny=2*step/hypot(spread(k,1),2*step,spread(k,w));
    const c=at(k,k-1)+at(k,k+1)+at(k,k-w)+at(k,k+w)-4*y;
    const m=at(k,k-4)+at(k,k+4)+at(k,k-4*w)+at(k,k+4*w)-4*y;
    const hollow=S(-.618,.937,c*ny+.134*m*ny);
    const warp=N(.076*x-.019*z,.039*y+.068*z);
    const basin=N(.031*x+.017*y-13,.036*z-.026*y+17);
    const u=.79*x+.373*z+.063*y+3.3*warp+2.15*basin;
    const v=.084*x-.671*z+.514*y-2.34*warp;
    const drip=N(u*.181-29,v*.053-3);
    const cluster=N(u*.099+1.3*drip,v*.108+73);
    const detritus=N(u*.313-.71*warp,v*.294+38);
    const seep=N(u*.047+.031*v+27,v*.084-.066*u-.5*drip);
    const wet=.175*basin+.239*drip+.208*cluster+.142*hollow+.086*detritus+.15*seep;
    const bank=.078*basin+.222*cluster+.191*hollow+.209*ny+.084*detritus+.074*drip+.142*seep;
    damp[k]=Math.round(255*S(.239,.761,wet));
    humus[k]=Math.round(255*S(.259,.719,bank));
    patina[k]=Math.round(255*clamp(.557*basin+.302*warp+.141*detritus,0,1))
 }
 for(let k=0;k<rise.length;k++){
    if(rise[k]<0&&rise[k-1]<0&&rise[k+1]<0&&rise[k-w]<0&&rise[k+w]<0&&
       rise[k+w+1]<0&&rise[k-w-1]<0)continue;
    if(rise[k]>-1.74)microclimate(k)
 }
 // Repurpose the terrain scan only in the narrow contact area. In the
 // interior, multiply the native basalt grain by dampness, old oxide,
 // leaf mould and lichen instead of superimposing a second bedding cycle.
 const mat=R8.phong('盐风岩岬 · 湿玄武岩与腐殖土',0xffffff,15,0x20251e,{vertexColors:true});
 mat.customProgramCacheKey=()=>'lavaCove10.v2';mat.userData.islandLight=true;
 mat.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{lavaStone:{value:islandTextures.rock},lavaNormal:{value:islandTextures.rockN},
     lavaGrit:{value:boulders.paint.crag},lavaGritN:{value:boulders.paint.cragN},
     lavaDust:{value:lut},lavaMeadow:{value:islandTextures.grass},lavaNight:nightMix});
   const vary='varying vec3 ledgeP,ledgeN;varying vec4 ledgeHabitat;\n';
   sh.vertexShader=vary+'attribute float relief10;attribute vec3 soil10;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     ledgeP=position;ledgeN=normal;ledgeHabitat=vec4(soil10,relief10);`);
   sh.fragmentShader=hillside10+vary+`
      uniform sampler2D lavaStone,lavaNormal,lavaGrit,lavaGritN,lavaDust,lavaMeadow;
      uniform float lavaNight;
   `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 ld=ledgeP,lsN=normalize(ledgeN),lsBump=vec3(.0);
      float lsDistance=distance(ld,cameraPosition);
      vec3 lsBase=terrainFace10(ld,lsN,lsDistance,lavaStone,lavaNormal,lavaMeadow,lavaDust,lsBump);
      vec2 lsFold=vec2(.728*ld.x+.532*ld.z+.154*ld.y,.177*ld.x-.453*ld.z+.731*ld.y);
      vec3 lsBroad=texture2D(lavaDust,lsFold*vec2(.011,.0079)).rgb;
      vec3 lsFineGrain=texture2D(lavaDust,lsFold*vec2(.051,.059)+lsBroad.rg*.145).rgb;
      vec3 lsUV=(ld+vec3(.16*ld.z,.124*ld.x+.038*ld.z,.061*ld.y))*vec3(.153,.172,.155)
              +.148*lsBroad.rrg+.073*lsFineGrain.grr;
      vec3 lsWeights=pow(abs(lsN),vec3(4.2));
      lsWeights/=max(.01,dot(lsWeights,vec3(1.)));
      vec3 lsStone=texture2D(lavaGrit,lsUV.zy).rgb*lsWeights.x+
           texture2D(lavaGrit,lsUV.xz).rgb*lsWeights.y+texture2D(lavaGrit,lsUV.xy).rgb*lsWeights.z;
      float lsGrain=dot(lsStone,vec3(.311,.527,.162));
      float lsAge=ledgeHabitat.b+.53*(lsBroad.r-.5)+.22*(lsFineGrain.g-.5);
      float lsWet=smoothstep(.151,.809,ledgeHabitat.r+.391*(lsBroad.g-.5)+.25*(lsFineGrain.r-.5));
      float lsShelf=ledgeHabitat.g+.242*(lsN.y-.48)+.361*(lsFineGrain.r-.5)+.164*(lsFineGrain.b-.5);
      float lsMoss=smoothstep(.419,.718,lsShelf+.172*(lsWet-.47)+.329*(.154-lsGrain));
      float lsLoam=smoothstep(.312,.591,lsShelf+.137*(lsAge-.51)-.087*(lsWet-.5));
      float lsSeam=abs(lsBroad.g-.493+.293*(lsFineGrain.r-.5)+.236*(lsGrain-.147));
      float lsSplit=(1.-smoothstep(.006,.039,lsSeam))*smoothstep(.39,.771,lsWet+.32*(lsBroad.r-.5))*(1.-.838*lsMoss);
      vec3 lsRock=mix(vec3(.078,.082,.073),vec3(.157,.125,.089),smoothstep(.19,.819,lsAge));
      lsRock*=clamp(.396+3.48*lsStone,vec3(.413),vec3(1.628));
      lsRock*=mix(vec3(1.12,1.087,1.046),vec3(.608,.712,.747),lsWet);
      vec3 lsEarth=vec3(.098,.073,.043)*(.585+2.07*lsGrain+.336*lsBroad.r);
      vec3 lsLeaves=texture2D(lavaMeadow,lsFold*.221+lsBroad.gr*.178).rgb;
      vec3 lsGreen=mix(vec3(.098,.147,.048),vec3(.047,.094,.031),lsWet);
      lsGreen*=clamp(.373+dot(lsLeaves,vec3(1.27,2.79,1.13))+.527*(lsFineGrain.g-.47),.471,1.669);
      vec3 lsCover=mix(lsRock,lsEarth,lsLoam*.749);
      lsCover=mix(lsCover,lsGreen,lsMoss);
      float lsLichen=smoothstep(.572,.741,lsFineGrain.r+.224*lsWet-.139*lsMoss)*smoothstep(.143,.52,lsN.y+.14*lsAge);
      lsCover=mix(lsCover,vec3(.137,.157,.074)*(.627+2.19*lsGrain),lsLichen*.581);
      lsCover*=(1.-.334*lsSplit)*(.782+.443*lsFineGrain.g);
      float lsAmount=smoothstep(.012,1.676,ledgeHabitat.w+.346*(lsFineGrain.r-.5));
      diffuseColor.rgb*=mix(lsBase,lsCover,lsAmount);
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 lsFacet=normalize(cross(dFdx(ld),dFdy(ld)));
      if(dot(lsN,lsFacet)<0.)lsFacet=-lsFacet;
      vec3 lsFine=vec3(.0);
      if(lsDistance<236.){
         vec2 na=texture2D(lavaGritN,lsUV.zy).rg*2.-1.;
         vec2 nb=texture2D(lavaGritN,lsUV.xz).rg*2.-1.;
         vec2 nc=texture2D(lavaGritN,lsUV.xy).rg*2.-1.;
         lsFine=vec3(0.,na.y,na.x)*lsWeights.x+vec3(nb.x,0.,nb.y)*lsWeights.y+vec3(nc,0.)*lsWeights.z;
         lsFine=(lsFine-lsN*dot(lsFine,lsN))*(1.-smoothstep(100.,236.,lsDistance));
      }
      vec3 lsDetail=(lsFine*.81+lsBump*.31+(.179+.18*lsSplit)*(lsFacet-lsN))*(1.-.535*lsMoss);
      normal=normalize(normal+mat3(viewMatrix)*mix(lsBump,lsDetail,lsAmount));
      specularStrength=.061+.119*lsWet*(1.-lsMoss)+.07*lsSplit;
    `).replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*(.089-.067*lavaNight);
      #include <opaque_fragment>`)
 };
 function shade(k){
    const h=survey[k],c=rise[k];
    if(c<=0)return 1;
    let occlusion=0;
    for(let e of edges){
       const m=max(0,at(k,k+e)-h,(at(k,k+4*e)-h)/4,(at(k,k+9*e)-h)/9);
       occlusion+=m/(step+m)
    }
    const lap=(at(k,k+1)+at(k,k-1)+at(k,k+w)+at(k,k-w))*.25-h;
    return L(1,clamp(1.219-.092*occlusion-.276*lap,.443,1.147),S(.01,.77,c))
 }
 // Reuse world vertices, normals, and the same edge subdivisions across
 // LOD boundaries. At no point is a view-dependent index used for physics.
 const chunk=72;
 function piece(left,j0){
    const W=min(chunk,w-1-left),D=min(chunk,d-1-j0);
    const p=[],n=[],c=[],a=[],soil=[],refs=new Map();
    function id(i,j){
       const k=i+j*w,old=refs.get(k);if(old!==undefined)return old;
       const idx=a.length;refs.set(k,idx);
       if(survey[k]< -10)survey[k]=base(lo+i*step,back+j*step)-.934;
       const shade0=shade(k);
       p.push(lo+i*step,survey[k],back+j*step);c.push(shade0,shade0,shade0);
       soil.push(damp[k],humus[k],patina[k]);n.push(...normal(k));a.push(rise[k]);return idx
    }
    function indices(inc){
       const ix=[];
       for(let j=j0;j<j0+D;j+=inc)for(let i=left;i<left+W;i+=inc){
          const dx=min(inc,left+W-i),dz=min(inc,j0+D-j),k=i+j*w;
          const u=max(rise[k],rise[k+dx],rise[k+dz*w],rise[k+dx+dz*w]);
          const boundary=i===left||j===j0||i+dx===left+W||j+dz===j0;
          if(u<0){
             if(!boundary||inc===1)continue;
             let on=false;for(let t=0;t<=inc;t++){
               if((t<=dx&&max(rise[k+t],rise[k+t+dz*w])>0)||(t<=dz&&max(rise[k+t*w],rise[k+t*w+dx])>0))on=true
             }
             if(!on)continue
          }
          if(!boundary||min(dx,dz)<2){
             const u=id(i,j),v=id(i,j+dz),t=id(i+dx,j+dz),b=id(i+dx,j);
             ix.push(u,v,t,u,t,b);continue
          }
          const m=id(i+floor(dx/2),j+floor(dz/2));
          for(let t=0;t<dx;t++){
             ix.push(id(i+t+1,j),id(i+t,j),m,id(i+t,j+dz),id(i+t+1,j+dz),m)
          }
          for(let t=0;t<dz;t++){
             ix.push(id(i,j+t),id(i,j+t+1),m,id(i+dx,j+t+1),id(i+dx,j+t),m)
          }
       }
       return new T.Uint16BufferAttribute(ix,1)
    }
    const high=indices(1);if(!high.count)return;
    const levels=[high,indices(2),indices(4)],g=new T.BufferGeometry();
    for(const [name,q,size] of [['position',p,3],['normal',n,3],['color',c,3],['relief10',a,1]])g.setAttribute(name,new T.Float32BufferAttribute(q,size));
    g.setAttribute("soil10",new T.Uint8BufferAttribute(soil,3,true));
    g.setIndex(high);g.computeBoundingSphere();g.computeBoundingBox();
    partial9.compress?.(g);
    const o=draw(root,g,mat,'熔岩岬 · 折层',false);
    for(let l=0;l<3;l++)stats.tri[l]+=levels[l].count/3;
    tiles.push({o,g,levels,box:g.boundingBox});
    stats.tiles++
 }
 for(let j=0;j+1<d;j+=chunk)for(let i=0;i+1<w;i+=chunk)piece(i,j);
 // A coarse maximum is used only for airspace planning, never as a
 // landing pad. Each 4 m cell includes all its rendered vertices.
 const bins=ceil((hi-lo)/4)+1,depth=ceil((front-back)/4)+1;
 const safety=new Float32Array(bins*depth).fill(-180);
 for(let j=0;j<d;j++)for(let i=0;i<w;i++){
    const k=i+j*w;
    if(rise[k]<=0)continue;
    const p=floor(i/6)+bins*floor(j/6);
    safety[p]=max(safety[p],survey[k])
 }
 function above(x,z){
    if(x<lo-7||x>hi+7||z<back-7||z>front+7)return -180;
    const a=floor((x-lo)*.25),b=floor((z-back)*.25);
    let h=-180;
    for(let j=max(0,b-2);j<=min(depth-1,b+2);j++)
    for(let i=max(0,a-2);i<=min(bins-1,a+2);i++)h=max(h,safety[j*bins+i]);
    return h
 }
 const worldBox=new T.Box3(new V(lo,-10,back),new V(hi,139,front));
 function refresh(camera,q){
    const eye=camera.position,dist=worldBox.distanceToPoint(eye);
    root.visible=dist<1007;
    if(!root.visible)return;
    const z=q===2?1:q===1?.873:.71;
    for(const t of tiles){
       const r=t.box.distanceToPoint(eye);
       t.o.visible=r<1011*z;
       if(!t.o.visible)continue;
       const level=r<215*z?0:r<474*z?1:2;
       if(t.g.index!==t.levels[level])t.g.setIndex(t.levels[level])
    }
 }
 detailCallbacks.push(refresh);
 const leaves=landscapeGroup('盐风岩隙 · 伏蕨',198);
 // Rooted arcuate pinnae. All three tiers use the same leaflet atlas
 // and pivot. With increasing distance the outer sprays keep their
 // spread and the short inner fronds merge into the mottled ground.
 function whorl(kind,level){
    const pos=[],nor=[],uv=[],col=[],ix=[];
    const upright=kind===1,parts=[12,7,4][level],segments=[4,2,1][level];
    for(let b=0;b<parts;b++){
       const seed=b+73*kind,tone=hash(seed,51),s=hash(seed,385);
       const yaw=b*2.39996+.56*(tone-.5),turn=(hash(119,seed)-.5)*.653;
       const radius=(upright?.33:.564)+(.371+.064*level)*s;
       const lift=(upright?.747:.383)+.39*hash(326,seed);
       const drop=(upright?.227:.468)+s*(upright?.317:.619);
       const atlas=(b+2*kind)%4;
       for(let j=0;j<=segments;j++){
          const t=j/segments,a=yaw+t*turn,X=cos(a),Z=sin(a);
          const x=radius*t*(.834+.166*t),y=lift*t-.057-drop*t*t*(upright?.63:level===2?.592:.947)+.19*sin(PI*t);
          const span=(upright?.273:.159)*(.823+.37*tone)*(1.+.263*level)*(.77+.23*sin(PI*t));
          for(const side of [-1,1]){
             const q=span*side;
             pos.push(x*X-q*Z,y+.116*q*cos(yaw+t*1.54),x*Z+q*X);
             const n=new V(X*(.29+.56*t)-.253*Z*side,.91-.423*t,Z*(.29+.56*t)+.253*X*side).normalize();
             nor.push(n.x,n.y,n.z);
             uv.push((atlas%2===1?.5:0)+(side===1?.496:.004),(atlas<2?.5:0)+.006+.488*t);
             // The atlas already carries a green albedo. Only darken the
             // basal stem, preserving the silver, sunlit new growth.
             const l=(.45+.636*t)*(.841+.312*tone);
             col.push(l*(1.041-.194*s),l,l*(1.05+.16*s))
          }
          if(j){const m=pos.length/3-4;ix.push(m,m+1,m+2,m+2,m+1,m+3)}
       }
    }
    const g=new T.BufferGeometry();
    for(const [name,values,size] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(values,size));
    g.setIndex(ix);g.name=(upright?'越崖小叶灌':'垂羽蕨')+' · '+level;
    return g
 }
 // Bent, tapering grass blades interrupt the silhouette at arm's length.
 function sedge(){
    const p=[],n=[],c=[],ix=[];
    for(let b=0;b<27;b++){
       const a=b*2.39996,t=hash(51,b),r=.091+.359*t;
       const h=.288+.254*hash(728,b),X=cos(a),Z=sin(a),q=.007+.013*hash(12,b);
       const k=p.length/3;
       for(const f of [0,.56,1]){
          const l=.164*t+r*f*f,y=h*(1.43*f-.45*f*f)-.071-.152*t*f*f;
          for(const j of f===1?[0]:[-1,1]){
             p.push(l*X-j*q*Z,y,l*Z+j*q*X);
             const norm=new V(X,.367+.54*f,Z).normalize();n.push(norm.x,norm.y,norm.z);
             c.push(.062+f*(.104+.103*t),.073+f*(.19+.081*t),.024+f*.064)
          }
       }
       ix.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
    }
    const g=new T.BufferGeometry();
    for(const [key,v] of [['position',p],['normal',n],['color',c]])g.setAttribute(key,new T.Float32BufferAttribute(v,3));
    g.setIndex(ix);g.name='岩隙薹草';return g
 }
 const grass=sedge(),grassMat=R8.phong('碎石薹草',0xffffff,12,0x1d2110,{vertexColors:true});
 const fronds=[0,1].map(k=>[0,1,2].map(l=>whorl(k,l)));
 const occupied=new Uint8Array(w*d);
 stats.grass=0;stats.scans=0;stats.shrubs=0;
 function fern(i,j,seed,dominant){
    const k=i+j*w;
    if(occupied[k]||rise[k]<.313||clearance[k]<194||humus[k]<88)return;
    const [nx,ny,nz]=normal(k);
    if(ny<.173)return;
    // Sample the exact sloping triangle below the collar, including at
    // off-grid sites. A slight inward offset hides its cut end in soil.
    const x=lo+(i+.576*(hash(seed,13)-.5))*step,z=back+(j+.52*(hash(seed,74)-.5))*step;
    const y=height(x,z);if(y<0||y<base(x,z)+.19)return;
    const wet=damp[k]/255,growth=humus[k]/255;
    const bush=dominant&&ny>.334&&hash(k,452)<.369;
    const h=(dominant?(bush?1.83:1.18):.637)*(.69+.481*hash(seed,14))*(.67+.637*growth);
    const a=hash(seed,19)*TAU;
    const up=new V(nx,ny+(bush?.872:.373),nz).normalize();
    const across=new V(nz,0,-nx);
    if(across.lengthSq()<.0001)across.set(1,0,0);else across.normalize();
    const axis=across.applyAxisAngle(up,a),f=new V().crossVectors(axis,up).normalize();
    const tr=new T.Matrix4().makeBasis(axis,up,f);
    tr.scale(new V((bush?1.117:1.26)*h,h*(.78+.353*hash(42,seed)),h));
    tr.setPosition(x,y-.026*h,z);
    const tint=color(wet>.71?0xc2d6eb:wet>.463?0xd6dccd:0xf2dfb2,.838+.341*hash(313,seed));
    const forms=fronds[+bush],mid=dominant?79:48,end=dominant?195:107;
    leaves.add(forms[0],Canopy10.leaf,tr,tint,0,24,false);
    leaves.add(forms[1],Canopy10.leaf,tr,tint,24,mid,false);
    leaves.add(forms[2],Canopy10.leaf,tr,tint,mid,end,false);
    if(ny>.52&&hash(k,593)<.276){
       nursery.fern(x,y-.049*h,z,.839*h,a,2+seed%2);
       stats.scans++
    }
    if(hash(k,759)<.511){
       leaves.add(grass,grassMat,tr,color(0xf6f6db,.73+.231*wet),0,36,false);
       stats.grass++
    }
    occupied[k]=1;
    springs.push([x,y,z,h]);
    if(bush)stats.shrubs++;else stats.ferns++
 }
 // Reserve the original flight probes even where a seed does not take.
 for(let j=12;j<d-12;j+=3)for(let i=12;i<w-12;i+=3){
    const k=i+j*w;if(rise[k]<.69)continue;
    const x=lo+i*step,z=back+j*step,y=survey[k],ny=normal(k)[1];
    const lap=at(k,k+1)+at(k,k-1)+at(k,k+w)+at(k,k-w)-4*y;
    if(ny>.81&&rise[k]>2.67&&lap<.08&&sites.every(p=>hypot(p.x-x,p.z-z)>16))sites.push({x,y,z});
 }
 for(let j=12;j<d-12;j++)for(let i=12;i<w-12;i++){
    const k=i+j*w;
    if(rise[k]<.673||clearance[k]<211||humus[k]<139)continue;
    const viable=S(132,244,.69*humus[k]+.31*damp[k]);
    if(hash(1763,k)>.018+.079*viable)continue;
    fern(i,j,k,true);
    const n=1+floor(4.658*hash(712,k));
    for(let b=1;b<=n;b++){
       const a=hash(k,b)*TAU,r=1.23+2.715*hash(b,k);
       fern(i+Math.round(cos(a)*r),j+Math.round(sin(a)*r),k+133*b,false)
    }
 }
 leaves.finish();if(stats.scans)nursery.finish();
 return {height,above,root,tiles,stats,springs,sites,refresh,base}
})();
partial9.lavaLedges=LavaLedges10;
