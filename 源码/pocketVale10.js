// 蝶汀谷 · upper meadow, spring run and the ridge canopy.
// A survey line is shared by each foot deck, the forest exclusion test
// and the public walking itinerary. All dimensions are in world metres.
const PocketVale10=(()=>{
 'use strict';
 const {abs,min,max,sin,cos,hypot,atan2,PI,sqrt,floor,ceil}=Math,tau=2*PI;
 const {hash,noise,lerp:L,smooth:S,group,model,draw,plain,ipe:timber,oak,brushed:bronze,luminous:lit,frameMat:rock,
       travertine:stone,visibility:lod}=R8;
 const root=group('蝶汀谷 · 观蝶花溪',scene);
 const far=model(group('花溪与林径',root),false),mid=model(lod(group('近水花径',root),-3679,4,17,257),false);
 const fine=model(lod(group('石缝与茎叶',root),-3678,4,18,147),false);
 const wayside=model(lod(group('入口与林道灯',root),-3802,17,241,366),false);
 const decks=group('木桥与冠层',root),steel=0x355452,slate=0x5a675e,soil=0x937559,
    copper=0xc79455,vanilla=0xf2e5cb,moss=0x83a06d,cedar=0xb27c4e,light=0xffdfa8;
 const flora=landscapeGroup('蝶汀谷 · 林荫与花境',1903);
 const step=t=>clamp(t,0,1),norm=n=>n-floor(n);
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const pos=(x,z,y)=>({x,y,z}),pt=(a,h=0)=>[a.x,a.y+h,a.z];
 const edge=(a,s,h=0)=>[a.x+a.nx*s,a.y+h,a.z+a.nz*s];
 const up=(a,h)=>[a[0],a[1]+h,a[2]],shade=(n,r=1)=>new T.Color(n).multiplyScalar(r);
 const blend=(p,q,t)=>[L(p[0],q[0],t),L(p[1],q[1],t),L(p[2],q[2],t)];
 const tag=(x,z,w,d,lo,hi,k,a=0)=>block(x,z,w,d,a/rad,lo,hi,k);
 const link=(a,b,w,lo,hi,k='rail')=>{
    const x=b[0]-a[0],z=b[2]-a[2];
    if(hi>lo&&hypot(x,z)>.001)tag((a[0]+b[0])/2,(a[2]+b[2])/2,w,hypot(x,z)+.006,lo,hi,k,atan2(x,z))
 };
 const see=(a,b)=>atan2(b.x-a.x,a.z-b.z);
 const woods=[],flowers=[],landings=[],lights=[],routes=[],steps=[],book={},actionList=[],views=[],marks=[];
 const P1=[-3669.848,68.338,2.123],P2=[-3671.481,-33.291,2.002],P3=[-3725.49,-16.42,9.142];
 const bio=pos(...P1),head=pos(...P2),nest=pos(...P3);
 const gallery=[-3700.1,94.58],east=[-3654,3,2.211],west=[-3694,3,2.405];
 const cells=new Map(),cell=(i,j)=>i*1024+j;
 function keep(a,b,r,type){
    const dx=b.x-a.x,dz=b.z-a.z,k={x:a.x,z:a.z,dx,dz,r,type,den:1/max(.00001,dx*dx+dz*dz)};
    for(let i=floor((min(a.x,b.x)-r-10)/24);i<=floor((max(a.x,b.x)+r+10)/24);i++)
      for(let j=floor((min(a.z,b.z)-r-10)/24);j<=floor((max(a.z,b.z)+r+10)/24);j++){
         const id=cell(i,j);if(!cells.has(id))cells.set(id,[]);
         cells.get(id).push(k)
      }
 }
 function near(x,z,r=0,type=''){
    const list=cells.get(cell(floor(x/24),floor(z/24)));if(!list)return false;
    for(const a of list){
       if(type&&a.type!==type)continue;
       const dx=x-a.x,dz=z-a.z,t=clamp((dx*a.dx+dz*a.dz)*a.den,0,1);
       if((dx-a.dx*t)**2+(dz-a.dz*t)**2<(a.r+r)**2)return true
    }
    return false
 }
 const reserve=(x,z,r,type='court')=>keep({x,z},{x,z},r,type);
 function reserved(x,z,r=0){
    if(x< -3930-r||x> -3572+r||z< -112-r||z>424+r)return false;
    return near(x,z,r)
 }
 function arc(nodes,spacing){
    const line=new T.CatmullRomCurve3(nodes.map(([x,z,y=groundY(x,z)+.086])=>new V(x,y,z)),false,'centripetal');
    line.arcLengthDivisions=max(261,ceil(line.getLength()/.232));line.updateArcLengths();
    const n=ceil(line.getLength()/spacing),data=line.getSpacedPoints(n);let distance=0;
    return data.map((p,i)=>{
       const a=data[max(0,i-1)],b=data[min(n,i+1)],dx=b.x-a.x,dz=b.z-a.z,g=hypot(dx,dz);
       if(i)distance+=gap(p,data[i-1]);
       return {x:p.x,y:p.y,z:p.z,l:distance,nx:dz/g,nz:-dx/g}
    })
 }
 function at(pts,d){
    let lo=0,hi=pts.length-1;
    while(hi-lo>1){let j=(lo+hi)>>1;if(pts[j].l>d)hi=j;else lo=j}
    const p=pts[lo],q=pts[hi],t=step((d-p.l)/(q.l-p.l));
    return {x:L(p.x,q.x,t),z:L(p.z,q.z,t),y:L(p.y,q.y,t),nx:L(p.nx,q.nx,t),nz:L(p.nz,q.nz,t),w:L(p.w,q.w,t),l:d}
 }
 function lamp(x,z,y,h=1.016){
    const s=h*.082,post=z>145?wayside:mid;
    post.panel(x,y+h*.447,z,s,h*1.114,s,steel);
    post.disc(x,y+h-.063,z,.086,.226,light,lit,7);
    post.disc(x,y+h+.052,z,.127,.046,copper,bronze,8);
    tag(x,z,.137,.137,y-.152,y+h+.081,'post');lights.push(pos(x,z,y+h));
    Skyline9.lamp(x,y+h,z,.62,.374,.892)
 }
 function path(id,w,nodes,mode='gravel'){
    const pts=arc(nodes,mode==='gravel'?1.662:1.312),len=pts.at(-1).l;
    const r={id,w,pts,len,mode};routes.push(r);book[id]=r;
    const deck=Skins10.create(0,0,0,mode==='gravel'?.177:.23);
    const wooden=mode!=='gravel',full=mode==='ramp'||mode==='span';
    for(let j=0;j<pts.length;j++){
       const p=pts[j];p.w=w*.5;
       if(id!=='orchard'){
          if(p.l<4.6)p.y=pts[0].y;
          if(len-p.l<4.6)p.y=pts.at(-1).y
       }
       for(let hand of [-1,-.64,0,.64,1]){
          const x=p.x+p.nx*p.w*hand,z=p.z+p.nz*p.w*hand;
          p.y=max(p.y,groundY(x,z)+.064)
       }
    }
    const limit=full?.126:.144;
    for(let i=1;i<pts.length;i++){
       let p=pts[i],q=pts[i-1];
       p.y=max(p.y,q.y-limit*(p.l-q.l))
    }
    for(let i=pts.length-2;i>=0;i--){
       let p=pts[i],q=pts[i+1];
       p.y=max(p.y,q.y-limit*(q.l-p.l))
    }
    for(let j=1;j<pts.length;j++){
       const a=pts[j-1],b=pts[j],l=a.w;
       const A=edge(a,-l),B=edge(b,-l),C=edge(b,l),D=edge(a,l);
       keep(a,b,l,'path');deck(A,B,C,D);
       far.face(A,B,C,D,shade(wooden?0xbb9065:0xc7af86,.933+.099*hash(j+104,411)),wooden?timber:stone);
       if(full)far.face(up(A,-.236),up(D,-.236),up(C,-.236),up(B,-.236),steel);
       const W=wooden?.151:.106;
       for(let k of [-1,1]){
          const s=l*k,p=edge(a,s),q=edge(b,s),G=groundY(p[0],p[2]),J=groundY(q[0],q[2]);
          const u=full?-.229:min(-.175,G-a.y-.151),v=full?-.229:min(-.175,J-b.y-.151);
          far.face(p,q,up(q,v),up(p,u),wooden?0x76644f:soil);
          if(wooden)far.face(up(p,.008),up(q,.008),edge(b,s-k*W,.008),edge(a,s-k*W,.008),0x906344);
          const shield=(full||!wooden&&max(a.y-G,b.y-J)>.634)&&a.l>4.243&&len-b.l>4.243;
          if(shield){
             const I=edge(a,k*(l-.087)),K=edge(b,k*(l-.087));
             far.face(up(I,.979),up(I,1.066),up(K,1.066),up(K,.979),0x805a41,timber);
             far.face(up(I,.913),up(I,.975),up(K,.975),up(K,.913),steel);
             mid.face(up(I,.885),up(I,.906),up(K,.906),up(K,.885),light,lit);
             for(let g of [.197,.437,.673])fine.face(up(I,g),up(I,g+.02),up(K,g+.02),up(K,g),copper,bronze);
             const base=mode==='span'?(j%5===2&&abs(a.l-.5*len)>6.456):full&&j%4===1;
             const low=base?min(-.046,G-a.y-.317):-.056;
             far.panel(I[0],a.y+(1+low)*.5,I[2],.113,1-low,.114,steel);
             if(low<-.23){
                far.panel(I[0],a.y+(low-.2)*.5,I[2],.278,-low-.17,.278,0x655447,timber);
                tag(I[0],I[2],.284,.284,a.y+low,a.y-.211,'pier')
             }
             link(I,K,.107,min(a.y,b.y)-.068,max(a.y,b.y)+1.069);
             if(j%9===4)Skyline9.lamp(I[0],a.y+.933,I[2],.616,.244,.939)
          }
       }
       if(wooden){
          const u=edge(a,-l+W,.01),v=edge(a,l-W,.01),U=edge(b,-l+W,.01),V=edge(b,l-W,.01);
          for(let j=0;j<5;j++)fine.face(blend(u,U,j/5),blend(v,V,j/5),blend(v,V,j/5+.011),blend(u,U,j/5+.011),0x6e5846)
       }
    }
    return r
 }
 const route=path('orchard',2.934,[[-3910,414.262,25.762],[-3910,399.12],[-3904,383],[-3895,370],[-3869,354],[-3836,342],
    [-3804,315],[-3777,301],[-3762,285],[-3746,263],[-3732,245],[-3723,221],[-3713,191],[-3708,168],[-3712,151],[-3724,135],[-3713,107],gallery]);
 const A=path('willow',2.75,[gallery,[-3689.4,88.16],[-3679.5,82.63],P1],'wood');
 const R=path('bloom',2.65,[P1,[-3656,65,2.048],[-3646,54],[-3644,39],[-3651.62,24.86],[-3658,13.92],east]);
 const H=path('spring',2.651,[east,[-3647.5,-7],[-3646,-20],[-3656.81,-31.636],P2]);
 const bridge=path('arc',2.894,[east,[-3662,3.85,2.668],[-3673,4.121,3.85],[-3684,4.322,3.074],west],'span');
 const upper=path('rise',2.871,[west,[-3703.4,14,3.451],[-3715,30.82,5.126],[-3730.3,29.5,6.439],
    [-3739.3,13.86,7.54],[-3738.7,-4.33,8.651],[-3732.518,-15.163,9.126],P3],'ramp');
 const lower=path('run',2.731,[west,[-3692.6,24.765],[-3699.47,40,2.119],[-3701.53,52.97,2.633],
     [-3699.11,68.627,3.741],[-3699.28,81.64,3.435],gallery],'span');
 reserve(nest.x+2.761,nest.z-1.26,10.892);reserve(head.x,head.z,4.499);reserve(bio.x,bio.z,6.1);reserve(west[0],west[1],2.86);

 // A bed of river cobbles, from a seep in the north bank to a shallow
 // reed pool. Walkers stand on the bed, never on a pane across the top.
 const stones=[],run=arc([[-3677.4,-60],[-3675,-54],[-3679,-44.9],[-3679.676,-34.21],
   [-3673.61,-27.236],[-3666,-23],[-3662,-17],[-3664,-10],[-3674.722,1.12],[-3679.18,9.821],
   [-3678,17.7],[-3670.479,27.484],[-3661.473,33.763],[-3658.9,42.759],[-3665.27,49.982],
   [-3682,53.931],[-3690.174,59.477],[-3697,68.22],[-3707.26,73.881],[-3721.667,76.34],[-3732.586,83.732]],.944);
 const length=run.at(-1).l,Tw={value:0};
 const input=run.reduce((a,b)=>abs(b.z+33.291)<abs(a.z+33.291)?b:a),sink=length-11.948;
 const bed=Skins10.create(0,0,0,.144),hill=Skins10.create(0,0,0,.113);
 const shore=(x,z)=>noise(x*.188+21,z*.15+71);
 const layers=[-1,-.824,-.572,-.205,0,.317,.667,.922,1],margins=[[],[]];
 const posW=[],attrs=[],idx=[],depths=[];
 const rushBanks=[[],[]],rushRocks=[],rushBlooms=[];
 // A small, local, linear field. Its channels hold crown coverage, wet
 // rock contact, sky occlusion and lantern throw for the river reflection.
 const widthF=256,heightF=384,spanF=152/widthF,localRaw=new Uint8Array(widthF*heightF*4);
 const hint=new T.DataTexture(localRaw,widthF,heightF,T.RGBAFormat);
 hint.magFilter=T.LinearFilter;hint.minFilter=T.LinearMipmapLinearFilter;hint.generateMipmaps=true;
 hint.name='溪谷 · 林冠与水痕';
 function fieldAt(x,z,r,c,gain=1){
    const u=(x+3752)/spanF-.5,v=(z+86)/spanF-.5,w=r/spanF;
    for(let j=max(0,floor(v-w));j<=min(heightF-1,ceil(v+w));j++)
    for(let i=max(0,floor(u-w));i<=min(widthF-1,ceil(u+w));i++){
       const d=((u-i)**2+(v-j)**2)/(w*w);if(d>1)continue;
       const k=4*(j*widthF+i)+c;
       localRaw[k]=min(255,localRaw[k]+floor(gain*(1-d)*(1-.42*d)*255))
    }
 }
 const riverMat=R8.phong('一叶溪 · 天光与河床',0xffffff,77,0x495e58,{vertexColors:true});
 riverMat.customProgramCacheKey=()=>'vale/reflect-stone';
 riverMat.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{runTime:Tw,runSky:solar9,runDark:midnight9,runEvening:nightMix,runFlow:{value:seaTiles},
      runMirror:fx.reflection,runVP:fx.matrix,runMix:fx.bounce,runPlane:fx.waterline,
      runNoise:{value:lut},runBed:{value:islandTextures.sandfall},runRock:{value:islandTextures.stone},runPool:{value:hint}});
   sh.vertexShader='attribute vec3 ripple;varying vec3 vBrook;varying vec3 vBend;\n'+sh.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n vBrook=ripple;vBend=position;');
   sh.fragmentShader=`varying vec3 vBrook,vBend;
     uniform sampler2D runMirror;
     uniform mat4 runVP;
     uniform float runMix,runPlane;
     uniform vec3 runSky;
     uniform float runDark,runEvening,runTime;
     uniform sampler2D runFlow,runNoise,runBed,runRock,runPool;
     vec4 valeField(vec2 p){return texture2D(runPool,(p+vec2(3752.,86.))/vec2(152.,228.));}
     `+sh.fragmentShader.replace('#include <opaque_fragment>',`
     float bankB=abs(vBrook.y),lenB=vBrook.x,deepB=vBrook.z;
     float quietB=smoothstep(182.,207.,lenB);
     float fastB=1.-smoothstep(5.,21.,lenB);
     vec3 eyeB=normalize(cameraPosition-vBend);
     float farB=smoothstep(87.,232.,length(cameraPosition-vBend));
     vec2 shoreB=vBend.xz+vec2(3694.,16.);
     mat2 turnB=mat2(.819,.574,-.574,.819);
     vec4 coverB=valeField(vBend.xz);
     vec3 nB=texture2D(runNoise,shoreB*.047).rgb;
     vec2 flowB=mix(vec2(lenB*.161-runTime*.061,vBrook.y*.331),turnB*shoreB*.143-.011*runTime,quietB);
     vec3 wetB=texture2D(runNoise,flowB*.29+shoreB*.013).rgb;
     flowB+=(wetB.gb-.5)*.105+(nB.rg-.5)*.11;
     vec4 rippleB=texture2D(runFlow,flowB),rippleC=texture2D(runFlow,turnB*flowB*1.87+vec2(.022,-.013)*runTime);
     vec2 shiftB=(rippleB.rg-.5)*.97+(rippleC.gr-.5)*.39+(wetB.gb-.5)*.222;
     float contactB=valeField(vBend.xz+shiftB*.336).g;
     float speedB=(1.016-.452*quietB)*(.89+.844*fastB+.351*contactB);
     vec3 nrmB=normalize(vec3(shiftB.x*.293*speedB,1.,shiftB.y*.248*speedB));
     vec3 underB=refract(-eyeB,nrmB,.751);
     vec2 bedUv=shoreB+underB.xz*deepB/max(.433,-underB.y)+.087*shiftB;
     vec3 gritB=texture2D(runBed,turnB*bedUv*.437).rgb;
     vec3 cobbleB=texture2D(runRock,bedUv*.764).rgb;
     float depthB=deepB*(.42+1.69*nB.r)*(.996-.332*contactB);
     depthB*=.65+.35*smoothstep(.1,.5,1.-bankB+.23*(wetB.r-.5));
     vec3 bedB=mix(gritB*vec3(.852,.923,.856),cobbleB*vec3(.739,.997,.794),.156+.488*nB.b);
     float causticB=rippleB.b*(.144+.71*rippleC.a)+rippleC.b*(.164+.477*rippleB.a);
     bedB*=.926+1.296*causticB*(1.-farB);
     vec3 transmitB=exp(-depthB*vec3(4.114,2.47,2.218));
     vec3 bodyB=mix(vec3(.019,.112,.085),vec3(.012,.061,.062),.717*quietB+.25*nB.g);
     vec3 rinseB=bodyB*(1.-transmitB)+bedB*transmitB;
     float sunB=smoothstep(-.067,.631,runSky.y);
     float shadowB=clamp(dot(reflectedLight.directDiffuse,vec3(.273,.557,.17))/.193,0.,1.);
     rinseB*=.711+.443*sunB+.231*shadowB;
     rinseB*=1.-.31*coverB.b;
     vec3 mirrorB=reflect(-eyeB,nrmB);
     vec4 treesB=valeField(vBend.xz+mirrorB.xz*(8.691/max(.236,mirrorB.y))+shiftB*.282);
     vec3 skyB=mix(vec3(.497,.743,.812),vec3(.149,.367,.541),clamp(mirrorB.y,0.,1.));
     skyB=mix(skyB,vec3(.543,.259,.271),.731*runEvening);
     float forestB=clamp(treesB.r+.62*(1.-smoothstep(.15,.41,mirrorB.y+shiftB.y*.25)),0.,1.);
     vec3 reflB=mix(skyB,vec3(.019,.087,.053)*(.73+wetB.g),forestB);
     float fB=pow(1.-clamp(dot(eyeB,nrmB),0.,1.),3.79);
     float localMix=0.;
     if(runMix>.004&&abs(runPlane-1.942)<.005){
        vec4 probe=runVP*vec4(vBend.x,runPlane,vBend.z,1.);
        vec2 offsetB=probe.xy/max(.0001,probe.w)*.5+.5;
        float edgeDistance=min(min(offsetB.x,offsetB.y),min(1.-offsetB.x,1.-offsetB.y));
        float amplitude=(1.-.52*farB)*(.63+.32*fastB+.52*contactB);
        vec2 distorted=offsetB+vec2(.037,.103)*shiftB.yx*amplitude;
        vec3 localB=texture2D(runMirror,clamp(distorted,.002,.998)).rgb;
        localMix=runMix*smoothstep(.008,.056,edgeDistance);
        reflB=mix(reflB,localB*.889,localMix);
     }
     float visibilityB=smoothstep(.013,.154,depthB+.03*wetB.b);
     float coatB=clamp(.029+.795*fB+.047*quietB+.165*localMix*(1.-mirrorB.y),.026,.866);
     vec3 resultB=mix(rinseB,reflB,coatB*(.53+.47*visibilityB));
     float foamB=max(0.,contactB*.76+fastB*.583+.31*wetB.g+.29*rippleB.a-.628);
     resultB=mix(resultB,vec3(.538,.651,.623),clamp(foamB*(.386+.73*wetB.b),0.,.617));
     resultB+=vec3(.716,.626,.458)*sunB*pow(max(0.,dot(mirrorB,runSky)),179.)*.326;
     vec3 litB=mix(resultB,resultB*vec3(.492,.536,.719),runEvening);
     litB=mix(litB,litB*vec3(.248,.384,.636)+vec3(.005,.008,.012),runDark);
     vec2 flashB=vBend.xz+mirrorB.xz*(1.39/max(.251,mirrorB.y))+.886*shiftB;
     float lampB=valeField(flashB).a;
     float streakB=smoothstep(.36,.91,.55*rippleB.r+.35*rippleC.b+.44*wetB.b);
     litB+=vec3(1.,.504,.139)*runEvening*(lampB*(.034+.374*streakB)+.038*coverB.a);
     outgoingLight=litB;
     #include <opaque_fragment>`)
 };
 // Blotches of wet gravel feather into the same grass grain as the
 // adjoining lawn. The perimeter falls below the terrain at its edge.
 const shingle=R8.phong('溪畔 · 湿砂和腐殖土',0xffffff,14,0x151713,{vertexColors:true});
 shingle.customProgramCacheKey=()=>'vale/moist';
 shingle.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{vTurf:{value:islandTextures.grass},vShale:{value:islandTextures.sandfall},vN:{value:lut}});
    sh.vertexShader='varying vec2 vSlope;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSlope=position.xz;');
    sh.fragmentShader='varying vec2 vSlope;uniform sampler2D vTurf,vShale,vN;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 maskM=texture2D(vN,vSlope*.081).rgb;
      vec3 clayM=texture2D(vShale,vSlope*.336+.023*maskM.gb).rgb;
      vec3 leafM=texture2D(vTurf,vSlope*.247-.068*maskM.gr).rgb;
      vec3 siltM=texture2D(vN,vSlope*.571+.071*maskM.gr).rgb;
      float bloomM=smoothstep(.133,.427,diffuseColor.g+.69*(maskM.r-.478)+.534*(maskM.g-.5)+.338*(siltM.y-.5));
      vec3 sandM=mix(clayM*vec3(.541,.578,.516),vec3(.128,.094,.064),.328);
      vec3 grassM=leafM*vec3(.726,1.094,.917)*(.493+.752*maskM.r);
      diffuseColor.rgb=mix(sandM,grassM,bloomM)*(.66+.679*maskM.b);`)
 };

 for(let i=0;i<run.length;i++){
    const q=run[i],D=q.l;
    const pool=S(length-35,length-13,D);
    const width=(1.436+1.334*S(4,25,D)+.41*sin(.17*D+.18)+.391*sin(.38*D+.813)+
       .851*Math.exp(-((D-144)**2)/146)+4.66*pool)*(.059+.941*S(0,5,D))*(1.-.98*S(length-12,length,D));
    q.y=max(2.027-.168*D/length,groundY(q.x,q.z)+.094+.072*sin(.49*D));
    const sides=[];
    for(let k of [-1,1]){
       let r=width*(.823+.317*shore(q.x+k*5,q.z))+.317*(noise(q.x*.74+7*k,q.z*.73)-.5);r=max(.055,r);
       for(let t=0;t<22;t++){
          const [x,,z]=edge(q,k*r);
          if(groundY(x,z)+.067<q.y||r<.29)break;
          r*=.911
       }
       sides.push(r);
       let shoreBand=[];
       const span=1.231+2.144*shore(q.x+k*7,q.z+k*1.57)+.53*cos(D*.726+k);
       for(let j=0;j<5;j++){
          const u=[0,.161,.348,.713,1][j],p=edge(q,k*(r+span*u));
          const base=groundY(p[0],p[2]);
          p[1]=L(q.y+.036,q.y-.066,S(0,1,u))*(1-u)+u*(base-.04)+sin(u*PI)*(.047+.179*noise(i*.537,j*11.2+k*23));
          if(j===0)p[1]=q.y;
          if(j<4)p[1]=max(p[1],base+.011);
          shoreBand.push(p)
       }
       rushBanks[k>0?1:0].push(shoreBand);
       const last=margins[k>0?1:0];margins[k>0?1:0]=shoreBand;
       if(i>0)for(let j=0;j<4;j++){
          const a=last[j],b=shoreBand[j],c=shoreBand[j+1],d=last[j+1];
          far.face(a,b,c,d,shade([0x54371d,0x876a53,0x86a445,0x96d785][j],.618+.684*noise(i*.356,k+j)),shingle);
          hill(a,b,c,d)
       }
    }
    q.left=sides[0];q.right=sides[1];q.w=min(...sides);
    if(i>0)keep(run[i-1],q,max(...sides),'water');
    for(let j=0;j<layers.length;j++){
       const k=layers[j],w=k<0?q.left:q.right;
       const p=edge(q,k*w),depth=max(.022,clamp(q.y-groundY(p[0],p[2])-.043,.039,.347)*(1-.75*S(.643,1,abs(k)))*(.883+.117*noise(i*.28,j*.51)));
       const a=abs(k),h=.86+.163*noise(D*.15,k*8.48);
       const col=shade(0x36776e,h).lerp(shade(0xacb485),S(.414,1,a)*.79).lerp(shade(0x255e65),pool*.56);
       posW.push(...p);attrs.push(D,k,depth);depths.push(col.r,col.g,col.b);
       const n=posW.length/3-1,l=layers.length;
       const base=up(p,-depth);
       if(!q.bed)q.bed=[];q.bed.push(base);
       if(j>0&&i>0){
          idx.push(n-l-1,n-l,n,n-l-1,n,n-1);
          const last=run[i-1].bed;
          bed(last[j-1],last[j],base,q.bed[j-1])
       }
    }
 }
 const waterGeo=new T.BufferGeometry();
 waterGeo.setAttribute('position',new T.Float32BufferAttribute(posW,3));
 waterGeo.setAttribute('ripple',new T.Float32BufferAttribute(attrs,3));
 waterGeo.setAttribute('color',new T.Float32BufferAttribute(depths,3));
 waterGeo.setIndex(idx);waterGeo.computeVertexNormals();waterGeo.computeBoundingSphere();
 const brook=draw(root,waterGeo,riverMat,'水芹滩 · 溪流',false);
 mirrorExcluded.push(brook);
 // Reuse the pool reflection only near the creek. The 17 cm fall over
 // the whole run is much smaller than the ripple distortion at this scale.
 function reflection(eye){
    if(eye.x< -3763||eye.x> -3620||eye.z< -89||eye.z>115||eye.y<2.065||eye.y>18.3)return false;
    const reach=10+eye.y*.71;
    for(let i=0;i<run.length;i+=4){
       const p=run[i];if((p.x-eye.x)**2+(p.z-eye.z)**2<(reach+p.w)**2)return true
    }
    return false
 }
 // Water-worn stones. Deform the ellipsoid just once per family, preserving
 // the polar seams. Sample the actual exposed, upward-facing triangles.
 const chips=Array.from({length:5},(_,j)=>{
    const g=new T.SphereGeometry(1,10,6),v=g.attributes.position;
    for(let i=0;i<v.count;i++){
       const x=v.getX(i),z=v.getZ(i),y=v.getY(i);
       const d=.896+.221*noise(x*1.67+33*j+y,z*1.3-j)+.088*y;
       v.setXYZ(i,d*x+.133*y,y*(1.-.161*y*y)+.076*x,d*z+.114*y)
    }
    g.computeVertexNormals();return g
 });
 const gravel=new T.SphereGeometry(1,9,6),riverRocks=model(lod(group('苔砾 · 溪沿',root),-3686,3,11,171),false);
 // Instanced gravel shares a vertex-colour material with the river rocks.
 // A white attribute keeps the instance tint intact on both WebGL paths.
 const gravelTone=new T.BufferAttribute(new Float32Array(gravel.attributes.position.count*3),3);
 for(let i=0;i<gravelTone.count;i++){
    const p=gravel.attributes.position,k=.721+.283*noise(3*p.getX(i),3*p.getZ(i))+.128*p.getY(i);
    gravelTone.setXYZ(i,k,k,k)
 }
 gravel.setAttribute('color',gravelTone);
 function pebble(x,y,z,r,h,k,heavy=false){
    const tone=[0x948671,0x898062,0xb29c81,0x746e62,0x787864][k%5];
    const base=supportAt(x,z,y+.103,.033);
    const rise=heavy?h*.813:r*(.258+.227*hash(k,115)),axis=r*(.691+.256*hash(k,198));
    const a=hash(k,726)*tau;
    rushRocks.push({x,z,r:max(r,axis)*(heavy?1.38:1),heavy});
    if(!heavy){
       flora.add(gravel,rock,Canopy10.frame(x,base-.017,z,r,rise,axis,a),tone,0,52,false);
       return
    }
    const t=Canopy10.frame(x,base-.053,z,r,rise,axis,a);
    const src=chips[k%5],cut=Skins10.create(0,0,0,rise+.18);
    const p=src.attributes.position,idx=src.index.array;
    const v=Array.from({length:p.count},(_,i)=>new V().fromBufferAttribute(p,i).applyMatrix4(t).toArray());
    riverRocks.primitive(src,x,base-.053,z,r,rise,axis,tone,rock,[0,a,0]);
    for(let i=0;i<idx.length;i+=3){
       const A=v[idx[i]],B=v[idx[i+1]],C=v[idx[i+2]];
       if((B[2]-A[2])*(C[0]-A[0])>(B[0]-A[0])*(C[2]-A[2]))cut(A,B,C)
    }
    stones.push(pos(x,z,base+rise));fieldAt(x,z,r*1.89+.737,1,.921)
 }

 for(let i=1;i<run.length;i++){
    const q=run[i];
    for(let k of [-1,1]){
       const r=k<0?q.left:q.right,n=i*937+79*k;
       const spring=q.l<18;
       const size=spring?.536+.846*hash(n,47):.117+.48*hash(n,54);
       if(!spring&&hash(n,31)<.374)continue;
       const point=edge(q,k*(r+.214+hash(n,14)*.62));
       const [x,y,z]=point;
       if(near(x,z,size+.63,'path')||near(x,z,size+.127,'court'))continue;
       const height=(.511+.42*hash(n,3))*size;
       pebble(x,y+.112,z,size,height,n,spring||size>.41);
       if(hash(2,n)>.314)for(let j=0;j<3;j++)pebble(x+.63*cos(j*2.4+n),y+.146,z+.504*sin(j*2.4+n),.071+.139*hash(j,n),.102,j+n)
    }
 }


 riverRocks.end();
 // Split-board piers. The seams run up to a pegged curved rim, with
 // separate piers beneath each landing and a walkable top surface.
 function landing(x,z,y,w,d,rails=null){
    const cap=Skins10.create(0,0,0,.296);
    const at=t=>[x+w*cos(t),y,z+d*sin(t)],centre=[x,y,z],n=44;
    for(let i=0;i<n;i++){
       const a=at(tau*i/n),b=at(tau*(i+1)/n);
       cap(centre,b,a);
       far.face(centre,b,a,centre,0xbb916b,timber);
       far.face(a,b,up(b,-.292),up(a,-.292),0x69503a,timber);
       if(y-groundY(a[0],a[2])>.437)far.face(up(centre,-.292),up(a,-.292),up(b,-.292),up(centre,-.292),soil);
       mid.pole(up(a,-.087),up(b,-.087),.017,copper,bronze,5);
       if(i%4===1&&y-groundY(a[0],a[2])>.338){
          const u=blend(a,centre,.102),base=groundY(u[0],u[2])-.269;
          far.pole([u[0],base,u[2]],up(u,-.242),rails?.169:.105,0x6e5842,timber,8);
          tag(u[0],u[2],.282,.282,base,y-.231,'pier');
          if(rails)far.pole(up(u,-1.742),up(blend(u,centre,.34),-.341),.102,cedar,timber,7)
       }
       if(!rails||!rails(i*tau/n))continue;
       const P=blend(a,centre,.025),Q=blend(b,centre,.025);
       far.pole(P,up(P,1.097),.056,steel,bronze,7);
       far.pole(up(P,1.057),up(Q,1.057),.076,cedar,timber,7);
       for(let h of [.266,.517,.779])fine.pole(up(P,h),up(Q,h),.014,copper,bronze,4);
       link(P,Q,.122,y-.028,y+1.108);
       if(i%4===0)Skyline9.lamp(P[0],y+1,P[2],.425,.247,.675)
    }
    for(let j=-d+.219;j<d-.18;j+=.237){
       const a=w*sqrt(1-(j/d)**2)*.978;
       fine.face([x-a,y+.012,z+j],[x+a,y+.012,z+j],[x+a,y+.012,z+j+.014],[x-a,y+.012,z+j+.014],0x71523a)
    }
    landings.push({x,y,z,w,d});reserve(x,z,max(w,d)+.25)
 }
 landing(bio.x,bio.z,bio.y,5.27,3.794);
 landing(head.x,head.z,head.y,3.334,2.861);
 landing(...east,2.701,2.697);landing(...west,3.084,3.177);
 landing(gallery[0],gallery[1],route.pts.at(-1).y+.021,3.124,3.075);
 const X=-3722.441,Z=-18.624,Y=nest.y;
 landing(X,Z,Y,6.983,6.217,a=>!(a>2.02&&a<3.317));
 const canopy=model(lod(group('梣木叶檐',decks),X,Y,Z,1118),true);
 const joinery=model(lod(group('风铃屋 · 细作',decks),X,Y,Z,96),false);
 const railstone=R8.phong('云母檐口',0xffffff,61,0x828477,{vertexColors:true});
 const treeTrunk=pos(X+.94,Z-1.167,groundY(X+.94,Z-1.167)),height=23.611;
 function plant(x,z,h,k,species,major=false){
    const y=groundY(x,z),r=h*(.307+.047*hash(k,103));
    const v=shade([0xacbd88,0x96b891,0x99a96c,0x949e75][species],.824+.227*hash(k,12));
    Canopy10.plant(flora.add,Canopy10.frame,x,y-.079,z,h,r,.961,hash(k,55)*tau,v,
         shade(0xb99c7b,.987),species,23,107,1447);
    tag(x,z,.053*h,.053*h,y-.386,y+h*.755,'trunk');
    canopyAt(x,z,r*.927,y+h*.43,y+h*1.146);woods.push({x,y,z,h,r,major});
    reserve(x,z,max(1.54,r*.724),'tree')
 }
 plant(treeTrunk.x,treeTrunk.z,height,203,2,true);
 // Four independent timber legs, skewed to meet the deck at the opening.
 for(let i=0;i<4;i++){
    const a=.844+i*PI*.5,x=X+cos(a)*3.85,z=Z+sin(a)*3.23;
    const base=groundY(x,z)-.454;
    far.disc(x,base+.352,z,.395,.842,0x8e8576,stone,8);
    far.pole([x,base,z],[x,Y-.143,z],.196,cedar,timber,9);
    tag(x,z,.464,.464,base,Y-.149,'post');
    for(let u of [-1,1])far.pole([x,Y-2.751,z],[x+1.29*cos(a+.733*u),Y-.231,z+1.29*sin(a+.733*u)],.107,cedar,timber,6)
 }
 // Two opposite pitched shells retain a gap around the live trunk.
 for(let side of [-1,1]){
    const top=Skins10.create(0,0,0,.128),n=18;
    const wing=(s,t,h=0)=>{
       const crest=sin(PI*s);
       const x=X+.94+side*(.884+t*(3.796+2.298*crest-.762*s));
       const z=Z-6.022+10.683*s+.43*t*sin(tau*s+.337);
       const y=Y+3.146+t*(1.109+.763*crest)+.334*sin(tau*s+.384*side)+.432*(1-s)**2+.109*side*cos(t*PI);
       return [x,y+h,z]
    };
    for(let j=1;j<=n;j++){
       const a=(j-1)/n,b=j/n;
       for(let i=0;i<4;i++){
          const A=wing(a,i/4),B=wing(b,i/4),C=wing(b,(i+1)/4),D=wing(a,(i+1)/4);
          top(A,B,C,D);
          canopy.face(A,B,C,D,j%3?0x7a9c8d:0x819986,railstone);
          canopy.face(up(B,-.128),up(A,-.128),up(D,-.128),up(C,-.128),0xd4ad79,oak);
          if(j%2)joinery.pole(up(A,-.148),up(D,-.148),.052,0x8f653f,timber,6);
          if(i===3||i===0){
             const p=i?C:B,q=i?D:A;
             canopy.face(p,q,up(q,-.148),up(p,-.148),copper,bronze);
             joinery.pole(up(p,-.165),up(q,-.165),.022,light,lit,5)
          }
          if(j===1||j===n){
             const p=j===1?A:B,q=j===1?D:C;
             canopy.face(p,q,up(q,-.127),up(p,-.127),copper,bronze)
          }
       }
    }
    for(let i of [.186,.803]){
       const p=wing(i,.431),x=p[0],z=p[2];
       if(near(x,z,.45,'path'))continue;
       canopy.pole([x,Y,z],p,.107,cedar,oak,8);
       canopy.pole([x,Y+2.114,z],wing(i,.805,-.142),.072,steel,bronze,6);
       tag(x,z,.223,.223,Y-.049,p[1],'post');
       Skyline9.lamp(x,Y+2.72,z,.813,.61,1.067)
    }
 }
 const chimes=lod(group('檐下风铃',decks,X+3.593,Y+3.328,Z+2.594),X,Y,Z,84),ch=model(chimes,false);
 ch.disc(0,-.041,0,.417,.066,copper,bronze,21);
 for(let i=0;i<11;i++){
    const a=tau*i/11,x=.329*cos(a),z=.329*sin(a),h=.375+.389*hash(i,388);
    ch.pole([x,0,z],[x,-.298,z],.004,0x51513d,plain,4);
    ch.pole([x,-.273,z],[x,-.273-h,z],.024,i%3?0xdbb06c:0xd6ded4,bronze,7)
 }
 ch.panel(0,-1.332,0,.147,.386,.016,0xf0c38d);ch.pole([0,0,0],[0,-1.197,0],.008,copper,bronze,4);
 ch.end();
 function seat(x,y,z,a,w){
    const c=cos(a),s=sin(a),p=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c];
    for(let i=0;i<6;i++)fine.panel(...p(0,.471,i*.103-.264),w,.069,.097,i%2?0xc0986e:0xac7751,oak,0,[0,a,0]);
    for(let i=0;i<3;i++)fine.panel(...p(0,.717+.112*i,-.267),w,.103,.077,cedar,oak,0,[0,a,0]);
    mid.panel(...p(0,.421,0),w,.107,.639,0x805839,timber,0,[0,a,0]);
    for(let k of [-1,1]){
       mid.panel(...p(w*k*.387,.23,0),.09,.463,.61,steel,bronze,0,[0,a,0]);
       mid.panel(...p(w*k*.387,.667,-.286),.079,.64,.068,steel,bronze,0,[0,a,0])
    }
    tag(x,z,w,.731,y-.121,y+.973,'bench',a)
 }
 seat(X+1.381,Y,Z+3.924,-.443,2.968);
 seat(X-2.727,Y,Z-3.651,2.52,2.533);
 seat(bio.x+2.252,bio.y,bio.z+2.312,-2.923,2.264);
 const table=[X-.884,Y,Z+3.582];
 mid.disc(...up(table,.337),.099,.682,steel,bronze,7);
 mid.disc(...up(table,.678),.642,.083,0xbe8b5e,oak,26);
 tag(table[0],table[2],1.033,1.017,Y-.061,Y+.759,'table');
 for(let k of [-1,1]){
    const x=table[0]+k*.244,z=table[2]+.104,y=Y+.742;
    fine.disc(x,y,z,.135,.022,vanilla,plain,16);
    fine.disc(x,y+.068,z,.081,.129,0xd4eadc,plain,18);
    fine.disc(x,y+.134,z,.069,.006,0x4b2d17,plain,15);
    fine.hoop(x+.092,y+.072,z,.043,.009,0xc2e0c8,plain,'z',13)
 }
 const sign=(x,y,z,a,title,caption)=>{
    const u=(H,W=0)=>[x+W*sin(a),y+H,z+W*cos(a)],post=z>145?wayside:mid;
    post.panel(...u(.661),.153,1.38,.137,0x64452e,timber);
    post.panel(...u(1.224),2.043,.578,.097,0x164d45,plain,0,[0,a,0]);
    R8.plaque(root,...u(1.233,.061),title,caption,1.976,a,{bg:'#17493c',rim:'#dec698'});
    tag(x,z,.192,.157,y-.084,y+1.472,'post');
    tag(x,z,2.051,.132,y+.929,y+1.521,'sign',a)
 };
 sign(-3673.43,bio.y,70.084,2.492,'蝶汀谷','VALE    /    BUTTERFLIES');
 sign(-3669.61,head.y,-31.811,2.876,'一叶溪','LEAF    /    RUN');

 // Broadleaf margins frame the meadow, keeping the sunniest part
 // over the water open to the sky. Adjacent existing routes remain clear.
 const pockets=[[-3724,-52,20,34],[-3682,-68,26,17],[-3622,-29,18,24],[-3624,29,17,46],
     [-3629,72,29,19],[-3735,61,16,26],[-3713,111,25,17],[-3679,111,22,22],[-3718,32,22,15]];
 for(let i=0;i<306&&woods.length<63;i++){
    const [X,Z,u,v]=pockets[i%pockets.length];
    const a=i*2.399,r=sqrt(hash(474,i));
    const x=X+u*r*cos(a),z=Z+v*r*sin(a),h=6.18+7.157*hash(66,i),size=h*.329;
    const y=groundY(x,z);
    if(near(x,z,size+.86)||x< -3749||x> -3593||z< -91)continue;
    if(woods.some(t=>hypot(x-t.x,z-t.z)<size+t.r+1.522))continue;
    if(hypot(groundY(x,z+.883)-groundY(x,z-.883),groundY(x+.883,z)-groundY(x-.883,z))>.628)continue;
    plant(x,z,h,i+314,i%4)
 }
 // Sun-facing umbels and thin spikes use one sway shader. The amount
 // of detail changes by distance; the stem and root position do not.
 const swaying=R8.phong('鸢尾与洋甘菊',0xffffff,12,0x192218,{vertexColors:true});
 swaying.customProgramCacheKey=()=>'vale/grasses';
 swaying.onBeforeCompile=sh=>{
   sh.uniforms.grassSeconds=Tw;
   sh.vertexShader='uniform float grassSeconds;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     vec2 pSeed=instanceMatrix[3].xz;
     float pulse=1.076*grassSeconds+.473*pSeed.x+.282*pSeed.y;
     float age0=max(0.,position.y);
     transformed.x+=age0*age0*(.114*sin(pulse)+.051*sin(pulse*1.74+position.z*9.));
     transformed.z+=.088*age0*age0*cos(.948*pulse);`)
 };
 function bouquet(id,detail){
    const node=new T.Group(),m=model(node,false),count=detail?9:5;
    const flower=[0xffe0a1,0xf2b6be,0xd4c1ff,0xffedda,0xffb765,0xe8d5a0][id];
    const leaf=id>3?0x72813e:id%2?0x678144:0x739151;
    const quad=(...q)=>m.face(...q,swaying);
    for(let i=0;i<count;i++){
       const a=i*2.399+id+.63,d=.648*sqrt((i+.5)/count),x=cos(a)*d,z=sin(a)*d;
       const h=.32+.34*hash(35*i+id,18),spike=id===2||id===5;
       const stem=(v,l=0)=>[x*(.463+.537*v)+l,h*v-.035,z*(.463+.537*v)];
       const B=stem(1.01),tip=(q,k,y)=>[B[0]+k*cos(q),B[1]+y,B[2]+k*sin(q)];
       if(!detail){
          // A split bunch of five blooms above a folded leaf blade.
          // The silhouette remains volumetric in both plan and elevation.
          const w=.058+.033*hash(i,id);
          if(i%2===0)quad(stem(-.36,-.026),stem(-.36,.027),stem(1,.007),stem(1,-.014),leaf);
          if(spike)quad(tip(a,.031,.0),tip(a+1.5,w*.282,.108),tip(a,.041,.221),tip(a-1.5,w*.291,.11),flower);
          else quad(tip(a,w,.013),tip(a+1.53,w,.076),tip(a+3.21,w,.048),tip(a+4.781,w,.087),flower);
          continue
       }
       const w=.004;
       quad(stem(-.44,-w),stem(-.441,w),stem(1,w),stem(1,-w),leaf);
       for(let k=0;k<4;k++){
          const az=a+k*2.844,l=.126+.117*hash(k,i+74);
          const side=(u,h,v)=>[.79*x+u*cos(az)+v*sin(az),h,.79*z+u*sin(az)-v*cos(az)];
          const w=.017+.011*hash(i,k+46);
          quad(side(0,-.084,0),side(l*.212,h*.359,w),side(l*.767,h*.651,w*.403),side(l*.261,h*.341,-w*.436),leaf);
          quad(side(l*.212,h*.359,w),side(l*.733,h*.671,w*.553),side(l,h*.618,0),side(l*.267,h*.321,-w*.437),k%2?leaf:0x849552)
       }
       if(spike){
          for(let k=0;k<7;k++){
             const d=k/7,q=i*.668+k*2.399,w=.023;
             const A=tip(q,d*.071,.29*d);
             quad([A[0]-.02,A[1]-.031,A[2]],tip(q+.173,d*.079+w,.29*d+.023),
                tip(q,(d+.21)*.083,.29*d+.074),tip(q-1.041,d*.053-.019,.29*d+.041),k%3?flower:0xffd89e)
          }
       }else{
          const n=6;
          for(let h=0;h<n;h++){
             const t=h*tau/n+a,e=PI/n;
             const r=.051+.021*hash(h,i);
             quad(B,tip(t-e-.09,.76*r,.015),tip(t,r,.043),tip(t+e+.12,.767*r,.021),flower)
          }
          quad(tip(0,.019,.015),tip(1.571,.018,.012),tip(3.142,.018,.013),tip(4.712,.017,.011),0xea983a)
       }
    }
    m.end();return node.children[0].geometry
 }
 const types=Array.from({length:6},(_,i)=>[bouquet(i,true),bouquet(i,false)]);
 const patches=[[-3663,57,16,11,1],[-3653,67,11,12,3],[-3675,77,16,7,0],[-3658,16,9,12,2],
    [-3673,40,8,9,4],[-3670,-4,12,7,3],[-3672,-35,13,8,2],[-3642,-21,11,18,0],
    [-3692,-24,8,14,1],[-3704,0,11,7,3],[-3693,38,17,9,4],[-3713,60,17,19,2],
    [-3728,96,9,11,4],[-3641,26,16,21,1],[-3707,87,14,9,5],[-3691,-44,19,11,0]];
 function sprig(x,z,id,k,r,h=groundY(x,z)){
    if(near(x,z,3.44,'water')){rushBlooms.push({x,z,h,id,k,r});return}
    const a=hash(k,101)*tau,y=r*(.69+.37*hash(k,512));
    const mat=Canopy10.frame(x,h-.015,z,r,y,r*(.83+.16*hash(46,k)),a);
    const col=shade(0xfff9f0,.721+.34*hash(k,184));
    flora.add(types[id][0],swaying,mat,col,0,14.5,false);
    flora.add(types[id][1],swaying,mat,col,14.5,92,false);
    flowers.push({x,y:h,z,id})
 }
 let density=0;
 for(let [u,v,w,d,type] of patches){
    for(let i=0;i<112;i++){
       const k=density++,a=i*2.4+.31*type,r=sqrt(hash(k,62));
       const x=u+w*r*cos(a),z=v+d*r*sin(a);
       if(near(x,z,.576)||groundY(x,z)>8.25)continue;
       if(noise(x*.321,z*.29)*1.127+.316*hash(k,29)<.367)continue;
       const size=.911+.887*hash(k,251);
       sprig(x,z,hash(i,65)>.78?(type+2)%6:type,k,size);
       if(k%9===4)Canopy10.clump(flora.add,Canopy10.frame(x,groundY(x,z)-.068,z,1.11,.813,1.16,a),
            0x93b76d,k%3,123,21,false)
    }
 }
 // Shore plants are rooted on the *same* triangle pair as hill(). The
 // short-lived survey and gravel footprint lists are released below.
 (()=>{
    const range=16.8;
    const mat=R8.phong('蝶汀谷 · 水岸蒲苇与鸢尾',0xffffff,21,0x24261b,{vertexColors:true});
    mat.customProgramCacheKey=()=>'vale/reeds103';
    mat.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{rushT:Tw,rushQ:fx.quality,rushDay:nightMix,rushSun:fx.dir});
       const vary='varying vec2 blade103;\n';
       sh.vertexShader=vary+'attribute vec3 reedFold; uniform float rushT,rushQ;\n'+sh.vertexShader
       .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
          // Scale the transition the same way as landscapeGroup. Both
          // meshes agree before its camera movement hysteresis kicks in.
          vec3 foot103=instanceMatrix[3].xyz;
          float stop103=${range.toFixed(1)}*(rushQ<.25?.53:rushQ<.75?.78:1.);
          float far103=smoothstep(.54*stop103,stop103-2.3,distance(foot103,cameraPosition));
          vec3 shape103=position+reedFold*far103;
          blade103=uv;
          // One travelling breeze in world space. Transform the offset
          // back into each yawed tuft so neighbours bend together. The
          // two harmonics close exactly at the valley clock rollover.
          float phase103=dot(foot103.xz+vec2(3672.,-13.),vec2(.473,.282));
          float secs103=rushT*.0046199892;
          float gust103=.036+.039*sin(233.*secs103+phase103)+.017*sin(397.*secs103+phase103*1.54);
          vec2 sway103=vec2(.871,.491)*gust103+vec2(-.491,.871)*.012*sin(301.*secs103+.843*phase103);
          vec2 ax103=instanceMatrix[0].xz,az103=instanceMatrix[2].xz;
          vec2 wind103=vec2(dot(sway103,ax103)/dot(ax103,ax103),dot(sway103,az103)/dot(az103,az103));
          float height103=max(0.,shape103.y*instanceMatrix[1].y-.035);
          objectNormal.y-=dot(objectNormal.xz,wind103)*(2.*height103*instanceMatrix[1].y);
       `).replace('#include <begin_vertex>',`#include <begin_vertex>
          transformed=shape103;
          transformed.xz+=wind103*height103*height103;`);
       sh.fragmentShader=vary+'uniform float rushDay; uniform vec3 rushSun;\n'+sh.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
          float x103=blade103.x,t103=clamp(blade103.y,0.,1.);
          float dx103=fwidth(x103),dt103=fwidth(t103);
          // No cutout mask. Fade subpixel veins before a blade gets
          // thinner than the screen sample, including in the reflection.
          if(x103<1.01){
             float central103=1.-smoothstep(.018,.061+dx103,abs(x103-.5));
             float fibre103=sin(x103*53.+1.7*sin(6.*t103))*(1.-smoothstep(.018,.075,dx103));
             float edge103=pow(min(1.,abs(2.*x103-1.)),6.)*(1.-smoothstep(.26,1.2,dx103));
             diffuseColor.rgb*=1.+.055*fibre103+.135*edge103;
             diffuseColor.rgb+=vec3(.094,.092,.033)*central103*(1.-smoothstep(.03,.28,dx103))*(.32+.68*t103);
          }else if(x103>2.99){
             float seed103=sin(t103*591.+sin(x103*61.)*2.3);
             diffuseColor.rgb*=1.+.134*seed103*(1.-smoothstep(.002,.009,dt103));
          }
       `).replace('#include <opaque_fragment>',`
          float back103=max(0.,-dot(normal,mat3(viewMatrix)*rushSun));
          float scatter103=(x103<1.01?.201:.073)*back103+.045;
          outgoingLight+=diffuseColor.rgb*vec3(1.24,1.,.54)*scatter103*(1.-.813*rushDay);
          #include <opaque_fragment>`)
    };
    // The fine mesh contains the coarse samples exactly. Each intermediate
    // vertex stores the offset to its own triangle on the distant mesh.
    function tuft(id,detail){
       const positions=[],colours=[],uv=[],fold=[],faces=[];
       function point(p,target,c,u,v){
          const j=positions.length/3;
          for(let i=0;i<3;i++){
             positions.push(p[i]);fold.push(Math.round((target[i]-p[i])*32767))
          }
          for(let t of [c.r,c.g,c.b])colours.push(Math.round(255*step(t)));
          uv.push(u,v);return j
       }
       // A ribbon is sampled in arc length and across the folded blade.
       function ribbon(bands,segments,shape,tint,kind=0){
          const rows=detail?segments:1,cols=detail?2:1;
          const control=Array.from({length:bands+1},(_,i)=>[shape(i/bands,-1),shape(i/bands,1)]);
          let prev=[];
          for(let j=0;j<=bands*rows;j++){
             const t=j/(bands*rows),i=min(bands-1,floor(j/rows)),s=j/rows-i;
             const [a,b]=control[i],[c,d]=control[i+1],row=[];
             for(let side=0;side<=cols;side++){
                const v=side/cols,k=v*2-1,base=a.map((x,m)=>s>v?
                   x*(1-s)+c[m]*(s-v)+d[m]*v:x*(1-v)+d[m]*s+b[m]*(v-s));
                const p=detail?shape(t,k):base;
                row.push(point(p,base,tint(t,k),kind+v,t));
                if(side&&j){
                   const l=side-1;
                   faces.push(prev[l],row[l],row[side],prev[l],row[side],prev[side])
                }
             }
             prev=row
          }
       }
       const bloom=id>=3,spike=id===1||id===2,n=[6,7,5,6,6][id];
       const palettes=[0x7c913e,0x899a49,0x587836,0x73934c,0x67833a,0x859753];
       for(let j=0;j<n;j++){
          const a=2.39996*j+id*.976+.632*hash(j,37+id),c=cos(a),s=sin(a),age=j/(n-1);
          const rand=hash(11*j+id,71),reach=(.71+.32*hash(j+71,id))*(1.-.32*age);
          const tilt=.031+.188*age+.039*rand,bend=.284+age*1.721+.273*rand;
          const width=(.0149+.0107*hash(j,37+id))*(bloom?1.36:1);
          const roll=1.479*(rand-.5),base=shade(palettes[(j+id*2)%6],.83+.198*rand);
          const dark=shade(0x5b572e),dry=shade(0xb69b50);
          const shape=(t,k)=>{
             // Integrate tangent angle for a continuous arc. The tip can
             // hang below the crest without ever turning back to the soil.
             const b=tilt+t*bend,r=reach/bend;
             const f=.021+r*(cos(tilt)-cos(b)),y=r*(sin(b)-sin(tilt));
             const w=width*(.017+.983*(1.-t)**.66)*(.31+.85*S(0,.31,t));
             const q=roll*t+.22*sin(t*3.7+a);
             const v=k*w*cos(q)+.056*t*t*sin(a+.918*t),h=w*(k*sin(q)-.281*abs(k));
             const out=f+h*cos(b);
             return [c*out-s*v,y-h*sin(b),s*out+c*v]
          };
          ribbon(3,bloom?2:3,shape,(t,k)=>base.clone().lerp(dark,.734*(1.-S(0,.44,t)))
             .lerp(dry,(.083+.507*age**4)*S(.67,1,t)).multiplyScalar(.631+.558*S(0,.79,t)+k*.026))
       }
       // Round stems and velvet seed heads share the bank shader. Ring
       // seams are indexed once. A slim central spike closes each head.
       function stem(a,lean,h,r,head){
          const c=cos(a),s=sin(a),body=shade(0x809044),tip=shade(0x9d6636);
          const smooth=head?[[0,.005],[.691,.0046],[.796,.0041],[.808,r*.758],
            [.837,r],[.935,r*.914],[.957,r*.617],[.969,.002],[1,.0006]]:
            [[0,.0042],[.56,.0038],[1,.0027]];
          const main=head?[0,2,4,5,8]:[0,2];
          const levels=detail?smooth:main.map(i=>smooth[i]);
          const sides=detail?6:3;
          let prev=[];
          const axis=t=>[c*lean*t*t,h*t,s*lean*t*t];
          for(let i=0;i<levels.length;i++){
             const [t,w]=levels[i],p=axis(t),row=[];
             const stage=detail?i:main[i];
             const tint=head&&stage>=3&&stage<7?tip.clone().multiplyScalar(stage===4?.763:stage===5?.877:1.21):body.clone().multiplyScalar(.63+.376*t);
             const edgeAt=(u,q=p,radius=w)=>[q[0]+radius*cos(u*tau),q[1],q[2]+radius*sin(u*tau)];
             let strip=0;
             while(strip+2<main.length&&main[strip+1]<stage)strip++;
             const [t0,r0]=smooth[main[strip]],[t1,r1]=smooth[main[strip+1]];
             const lo=axis(t0),hi=axis(t1),along=(t-t0)/(t1-t0);
             for(let k=0;k<sides;k++){
                const f=k/sides,j=floor(f*3);
                const start=j/3,stop=(j+1)/3,v=f*3-j;
                const A=edgeAt(start,lo,r0),B=edgeAt(stop,lo,r0),C=edgeAt(start,hi,r1),D=edgeAt(stop,hi,r1);
                const base=A.map((x,m)=>along>v?x*(1-along)+C[m]*(along-v)+D[m]*v:
                   x*(1-v)+D[m]*along+B[m]*(v-along));
                row.push(point(edgeAt(f),base,tint,stage>=3?3+f:2+f,t))
             }
             if(i)for(let k=0;k<sides;k++){
                const v=(k+1)%sides;
                faces.push(prev[k],row[k],row[v],prev[k],row[v],prev[v])
             }
             prev=row
          }
          return axis(1)
       }
       if(spike)stem(id*2.1,.081+.094*hash(id,71),id===1?1.233:1.108,id===1?.015:.012,true);
       if(bloom)for(let j=0;j<2;j++){
          const a=.251+j*2.729,p=stem(a,.136+j*.103,.78-j*.119,0,false);
          // Arching outer falls and shorter upright standards.
          for(let k=0;k<6;k++){
             const theta=a+k*tau/6,c=cos(theta),s=sin(theta),outer=k%2===0;
             const root=shade(id===3?0xc66820:0x8c5599),rim=shade(id===3?(outer?0xffca58:0xffdf8e):(outer?0xbea7ff:0xf2ceff));
             ribbon(2,2,(t,b)=>{
                const r=t*(outer?.082:.035),v=b*(.002+.024*sin(PI*t)**.73);
                const u=t*(outer?.106-.139*t:.073)-.292*abs(v);
                return [p[0]+r*c-v*s,p[1]+u,p[2]+r*s+v*c]
             },(t,b)=>root.clone().lerp(rim,S(0,.91,t)).multiplyScalar(1.-.066*abs(b)),1.18)
          }
       }
       const geo=new T.BufferGeometry();
       geo.name='芦岸 '+id+(detail?' · 近':' · 远');
       geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
       geo.setAttribute('color',new T.Uint8BufferAttribute(colours,3,true));
       geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
       geo.setAttribute('reedFold',new T.Int16BufferAttribute(fold,3,true));
       geo.setIndex(faces);geo.computeVertexNormals();geo.computeBoundingSphere();
       geo.boundingSphere.radius+=.27; // include the outermost tip in a gust
       return geo
    }
    const kinds=Array.from({length:5},(_,i)=>[tuft(i,true),tuft(i,false)]);
    // Large deformed cobbles already have surveyed upper faces, so
    // use their actual footprint near the margins. Loose gravel has
    // no collision sheet and instead uses its outer radius.
    const occupied=[];
    function clearOfRock(x,y,z){
       for(let i=0;i<rushRocks.length;i++){
          const a=rushRocks[i];
          if((x-a.x)**2+(z-a.z)**2>=(a.r+.092)**2)continue;
          if(!a.heavy||Skins10.support(x,z,y+2,.092,y)>y+.012)return false
       }
       return true
    }
    for(let i=2;i<run.length;i++)for(let k of [-1,1]){
       const p=run[i],n=i*713+k*132,side=k<0?0:1;
       const density=noise(.154*p.l+38,k*11.394);
       if(hash(n,51)>.225+.691*density)continue;
       const prior=rushBanks[side][i-1],row=rushBanks[side][i];
       const count=2+floor(3.031*density+.659*hash(n,671));
       let placed=0;
       for(let j=0;j<count||(!placed&&density>.574&&j===count);j++){
          const m=n*7+j,repair=j===count;
          const along=repair?.975:.057+.862*hash(m,716),lane=j===2||j===1&&hash(n,602)>.61?1:0;
          const across=repair?.196:.112+.833*hash(m,673);
          const a=prior[lane],b=row[lane],c=row[lane+1],d=prior[lane+1];
          const [x,y,z]=a.map((u,g)=>along>across?u*(1-along)+b[g]*(along-across)+c[g]*across:
             u*(1-across)+c[g]*along+d[g]*(across-along));
          if(near(x,z,.92,'path')||near(x,z,.683,'court')||near(x,z,.149,'tree'))continue;
          const h=Skins10.support(x,z,y+.17,0,groundY(x,z));
          if(abs(h-y)>.018||abs(p.y-y)>.364)continue;
          if(!clearOfRock(x,y,z))continue;
          if(occupied.some(a=>(x-a[0])**2+(z-a[1])**2<.165**2))continue;
          const r=.79+.31*hash(m,79),H=(.62+.46*hash(m,29))*(.79+.385*density);
          const id=lane===1&&i%3===1?3:hash(m,57)<.394?0:hash(m,31)>.498?1:2;
          const t=Canopy10.frame(x,h-.026,z,r,H,r*(.87+.195*hash(m,426)),tau*hash(m,85));
          const tint=shade(hash(m,135)<.55?0xf7f4dc:0xeafaed,.802+.261*hash(m,912));
          flora.add(kinds[id][0],mat,t,tint,0,range,false);
          // Only the tall plumes read beyond the bend. Keep lower fans
          // and meadow petals in the existing local flower distance band.
          flora.add(kinds[id][1],mat,t,tint,range,id===1?191:id===2?113:68,false);
          if(id===3)flowers.push({x,y:h,z,id:5});
          occupied.push([x,z]);placed++
       }
    }
    // The old meadow flowers overlap the bank from the landward side.
    // Keep the broad meadow untouched. Only the narrow fringe uses these
    // cupped blooms, seated on the final gravel/silt support surface.
    for(const {x,z,h,id,k,r} of rushBlooms){
       if(near(x,z,.71,'path')||near(x,z,.62,'court'))continue;
       if(!clearOfRock(x,h,z))continue;
       if(occupied.some(a=>(x-a[0])**2+(z-a[1])**2<.23**2))continue;
       const u=Skins10.support(x,z,h+.771,0,h),B=kinds[id===2||id===1?4:3];
       const s=.322+.54*r,H=s*(.702+.353*hash(k,512));
       const t=Canopy10.frame(x,u-.027,z,s,H,s*(.83+.168*hash(46,k)),hash(k,101)*tau);
       const tint=shade(0xfff7ee,.827+.24*hash(k,184));
       flora.add(B[0],mat,t,tint,0,range,false);
       flora.add(B[1],mat,t,tint,range,68,false);
       flowers.push({x,y:u,z,id});
       occupied.push([x,z])
    }
    rushBanks.length=rushRocks.length=rushBlooms.length=0
 })();
 // Ferns in the shade of the access route, with the centre kept open.
 let next=9;
 for(let r of routes){
    if(r.mode==='ramp'||r.mode==='span')continue;
    for(let i=3;i<r.pts.length-3;i++){
       const p=r.pts[i];
       for(let s of [-1,1]){
          const k=++density,u=s*(p.w+.974+1.495*hash(k,51)),x=p.x+p.nx*u,z=p.z+p.nz*u;
          if(near(x,z,.687)||z>407||hash(k,721)>.556)continue;
          const g=groundY(x,z);
          if((k%3)===0)Canopy10.clump(flora.add,Canopy10.frame(x,g-.077,z,1.917,1.432,1.904,k*.373),
             k%2===1?0xabb583:0x879b63,k%3,127,19,false);
          else sprig(x,z,k%6,k,1.477)
       }
       if(r===route&&p.l>next){
          const u=(i%2?1:-1)*(p.w+.552),x=p.x+p.nx*u,z=p.z+p.nz*u;
          lamp(x,z,groundY(x,z),1.297);next=p.l+22.23+.7*i%7
       }
    }
 }
 for(let i of [1,2,3]){
    const p=at(route.pts,110*i),x=p.x+2.39*p.nx,z=p.z+2.39*p.nz;
    sign(x,groundY(x,z),z,atan2(-p.nx,-p.nz),'蝶汀谷 ↑','BUTTERFLY    MEADOW')
 }
 sign(-3906.361,groundY(-3906,407),406.763,.217,'蝶汀谷 ↑','WOODLAND    TRAIL');

 // Water lilies gather outside the current, along the still backwater.
 // Leave both pilot sight lines and the landing clear.
 for(let k=0;k<72;k++){
    const d=length-26.7+23.16*hash(825,k),a=at(run,d);
    const w=a.w*(.735+.196*hash(k,39)),h=.118+.177*hash(k,35);
    const [x,y,z]=edge(a,k%2?w:-w,.025+.0054*(k%3));
    if(a.w-w<h*.95||near(x,z,.552,'path'))continue;
    const green=[0x567951,0x5d8853,0x85994f][k%3];
    const p=t=>[x+h*sin(t+.371*k),y+.008*cos(4*t),z+h*.89*cos(t+.371*k)];
    for(let i=0;i<9;i++)mid.face([x,y,z],p(i*.63),p(i*.63+.63),[x,y,z],green);
    if(k%6!==2)continue;
    for(let i=0;i<9;i++){
       const t=i*2.399+.954,v=(i+3)/11;
       const blade=(a,w,d)=>[x+w*cos(a),y+d,z+w*sin(a)];
       fine.face([x,y,z],blade(t-.733,.07,.081),blade(t,.123*v,.076+.062*(1-v)),blade(t+.616,.074,.062),i%2?0xe6a7be:0xffedd3)
    }
 }
 const motes=(()=>{
    const g=new T.BufferGeometry(),pos=[],size=[];
    for(let i=0;i<282;i++){
       const f=flowers[(i*101+67)%flowers.length];
       if(f.z>134)continue;
       pos.push(f.x,f.y+.433+hash(i,771)*1.132,f.z);
       size.push(i*2.39993,.85+hash(10,i))
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('firefly',new T.Float32BufferAttribute(size,2));
    const m=new T.PointsMaterial({size:.112,color:0xffeb99,depthWrite:false,transparent:true,blending:T.AdditiveBlending});
    m.customProgramCacheKey=()=>'vale/amber';
    m.onBeforeCompile=sh=>{
       sh.uniforms.tFire=Tw;sh.uniforms.evening=nightMix;
       sh.vertexShader='attribute vec2 firefly;uniform float tFire,evening;varying float vGlow;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float arc=tFire*firefly.y+firefly.x;
        transformed+=vec3(.42*sin(.842*arc),.221*cos(.762*arc),.37*sin(.61*arc));
        vGlow=evening*smoothstep(-.39,.87,sin(1.716*arc)*.612+.511*cos(arc));`);
       sh.fragmentShader='varying float vGlow;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        diffuseColor.a*=vGlow*(1.-smoothstep(.048,.49,length(gl_PointCoord-.5)));`)
    };
    const o=new T.Points(g,m);o.name='蝶汀 · 草间流萤';o.visible=false;
    root.add(o);return o
 })();
 // A spreading pool of lamplight under the leaf eaves, plus a brass
 // casing and warm paper diffuser. No additional dynamic lights.
 for(let k of [-1,1]){
    const x=X+.923+k*2.681,z=Z-3.13;
    joinery.pole([x,Y+2.994,z],[x,Y+3.871,z],.009,copper,bronze,5);
    joinery.disc(x,Y+2.916,z,.153,.386,light,lit,14);
    for(let h of [2.719,3.114])joinery.disc(x,Y+h,z,.187,.048,copper,bronze,13);
    Skyline9.lamp(x,Y+2.91,z,.841,.546,1.14)
 }
 joinery.end();

 // Luminous rice-paper screens under the eaves. Bronze ribs and an oil
 // finish carry the same warm colour along the low river lanterns.
 const glowNode=lod(group('檐下与芦汀灯',root),-3685,7,9,307),metalwork=model(glowNode,false);
 const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 paper.customProgramCacheKey=()=>'vale/paper';
 paper.onBeforeCompile=sh=>{
    sh.uniforms.nValeShade=nightMix;
    sh.fragmentShader='uniform float nValeShade;\n'+sh.fragmentShader.replace('#include <color_fragment>',
       '#include <color_fragment>\n diffuseColor.rgb*=mix(vec3(.64,.703,.764),vec3(1.221,.947,.644),nValeShade);')
 };
 const gPos=[],gUv=[],gIx=[];
 function wash(x,y,z,r,power,deck=false){
    const n=14,t=gPos.length/3;
    gPos.push(x,y+.036,z);gUv.push(0,power);
    for(let j=0;j<n;j++){
       const a=j*tau/n,u=x+cos(a)*r,v=z+sin(a)*r;
       let h=deck?y:clamp(supportAt(u,v,y,.046),y-.31,y+.042);
       gPos.push(u,h+.039,v);gUv.push(1,0);
       gIx.push(t,t+1+j,t+1+(j+1)%n)
    }
 }
 for(let j=0;j<3;j++){
    const x=X-2.963+j*1.186,z=Z-4.648;
    metalwork.panel(x,Y+1.662,z,1.17,2.962,.085,0xffd097,paper);
    metalwork.panel(x,Y+.382,z,1.22,.771,.126,cedar,timber);
    for(let s of [-1,1])metalwork.panel(x+s*.568,Y+1.644,z,.092,3.202,.175,steel,bronze);
    for(let k=0;k<7;k++)metalwork.panel(x,Y+.736+.407*k,z,1.187,.046,.126,cedar,oak);
    for(let k of [-1,1])metalwork.panel(x+k*.197,Y+1.943,z,.022,2.378,.163,cedar,oak);
    tag(x,z,1.194,.144,Y-.026,Y+3.233,'screen')
 }
 for(let side of [-1,1]){
    const x=X+.923+side*2.681,z=Z-3.13;
    wash(x,Y,z,2.568,1.057,true)
 }
 wash(X+.5,Y,Z+2.456,3.29,.843,true);
 for(let [x,z]of [[X-4.376,Z-2.948],[X+3.998,Z-1.531],[X+1.063,Z+4.549]]){
    metalwork.disc(x,Y+1.211,z,.054,2.512,steel,bronze,7);
    metalwork.bulb(x,Y+2.186,z,.193,.313,.193,0xffcf85,paper);
    metalwork.disc(x,Y+2.458,z,.18,.046,copper,bronze,10);
    tag(x,z,.133,.133,Y-.025,Y+2.478,'post');
    wash(x,Y,z,1.85,.728,true)
 }
 for(let t of woods){
    fieldAt(t.x,t.z,t.r*1.397,0,1.274);
    fieldAt(t.x-1.772,t.z+.743,t.r*1.423,2,1.22)
 }
 for(let i=2;i<run.length-2;i++){
    const p=run[i];
    if(p.l<177?i%19!==3:i%4!==2)continue;
    for(let k of [-1,1]){
       if(hash(i+41,45*k)<.263)continue;
       const e=k*(k<0?p.left:p.right),[x,,z]=edge(p,e+k*1.218);
       if(near(x,z,1.133,'path')||near(x,z,.816,'court'))continue;
       const h=supportAt(x,z,p.y+.233,.062),y=max(groundY(x,z),h);
       const H=.664+.38*hash(i,4*k);
       metalwork.disc(x,y+.054,z,.173,.183,slate,rock,9);
       metalwork.pole([x,y,z],[x,y+H,z],.049,0x294342,bronze,7);
       metalwork.disc(x,y+H-.12,z,.126,.311,0xffce7f,paper,12);
       for(let h of [.057,-.294])metalwork.disc(x,y+H+h,z,.163,.041,copper,bronze,11);
       tag(x,z,.168,.168,y-.097,y+H+.109,'post');
       fieldAt(x,z,3.164,3,1.097);wash(x,y,z,2.813,.969);
       lights.push(pos(x,z,y+H))
    }
 }
 for(let r of [bridge,upper,lower]){
    for(let j=4;j<r.pts.length-2;j+=7){
       const p=r.pts[j],e=j%2?1:-1,U=edge(p,e*(p.w-.133),1.034);
       metalwork.disc(...up(U,.084),.086,.172,0xffd699,paper,8);
       metalwork.disc(...up(U,.179),.107,.03,copper,bronze,9);
       wash(p.x,p.y,p.z,1.173,.858,true);
       fieldAt(p.x,p.z,4.401,3,.815)
    }
 }
 hint.needsUpdate=true;metalwork.end();
 const glowGeo=new T.BufferGeometry();
 glowGeo.setAttribute('position',new T.Float32BufferAttribute(gPos,3));glowGeo.setAttribute('uv',new T.Float32BufferAttribute(gUv,2));
 glowGeo.setIndex(gIx);
 const glowMat=new T.MeshBasicMaterial({color:0xffaa51,transparent:true,side:T.DoubleSide,depthWrite:false,
    blending:T.AdditiveBlending,fog:false,opacity:.36});
 glowMat.customProgramCacheKey=()=>'vale/low-glow';
 glowMat.onBeforeCompile=sh=>{
    sh.vertexShader='varying float softness;\n'+sh.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n softness=uv.y;');
    sh.fragmentShader='varying float softness;\n'+sh.fragmentShader.replace('#include <color_fragment>',
       '#include <color_fragment>\n diffuseColor.a*=pow(max(softness,.0),1.47);')
 };
 const fireBank=draw(glowNode,glowGeo,glowMat,'檐下投影',false);fireBank.renderOrder=2;

 // A naturalist's shelf. Pigment, scalloped edges, veins, paired
 // ocelli and antennae are geometry, including through the macro lens.
 const standZ=bio.z-1.758,standY=bio.y+.757,Fx=bio.x;
 mid.panel(Fx,standY-.068,standZ,2.834,.146,.716,cedar,oak);
 for(let k of [-1,1])mid.panel(Fx+.953*k,standY-.437,standZ,.146,.746,.464,steel);
 tag(Fx,standZ,2.886,.757,bio.y-.083,standY+.216,'table');
 const ink=0x231e21,focus=[],names=['琥珀眼蝶','蓝尾凤蝶','月白粉蝶'];
 const wingMat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 wingMat.customProgramCacheKey=()=>'butterfly/foil';
 wingMat.onBeforeCompile=sh=>{
    sh.uniforms.tWing=Tw;sh.uniforms.nWing=nightMix;
    sh.vertexShader='uniform float tWing;varying float gleamWing;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float t=tWing+fract(dot(instanceMatrix[3].xz,vec2(.024,.071)))*2.7;
      float k=sin(t*28.+sin(t*7.9)*.74);
      float spread=(.71+.29*sin(t*4.78))*(.65+.51*k);
      float v=abs(position.x);
      float gate=smoothstep(.003,.015,v);
      transformed.y+=gate*v*sin(spread);
      transformed.x*=mix(1.,cos(spread),gate);
      gleamWing=.77+.23*cos(spread*1.47);`);
    sh.fragmentShader='uniform float nWing;varying float gleamWing;\n'+sh.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb*=gleamWing*mix(vec3(.942),vec3(.486,.523,.725),nWing);')
 };
 function insects(j){
    const g=new T.Group(),kit=model(g,false),c=[0xee8b38,0x359bd8,0xfff2d6][j];
    const shape=[[.004,-.023],[.032,-.059],[.062,-.071],[.096,-.066],[.104,-.049],
       [.097,-.029],[.081,-.01],[.069,.002],[.084,.025],[.078,.043],[.063,.046],
       [j===1?.063:.049,j===1?.081:.055],[.039,.047],[.023,.059],[.016,.044],[.003,.016]];
    for(let s of [-1,1]){
       const point=(x,z,h=0)=>[s*x,h,z],A=point(.005,.004);
       const spot=(x,z,r,tone,h)=>{
          const X=point(x,z,h);
          const p=a=>point(x+r*cos(a),z+r*sin(a),h);
          for(let k=0;k<9;k++)kit.face(X,p(k*tau/9),p((k+1)*tau/9),X,tone,wingMat)
       };
       for(let i=1;i<shape.length;i++){
          let a=point(...shape[i-1]),b=point(...shape[i]);
          // Pigment is part of the wing, visible from either side. Leave
          // black veins only between adjacent colour cells.
          const r=j===2?.826:.834;
          const p=blend(A,a,r),q=blend(A,b,r),v=blend(p,q,.057);
          kit.face(a,b,q,p,ink,wingMat);
          kit.face(A,p,v,A,ink,wingMat);
          const stripe=blend(v,q,.773);
          kit.face(A,v,stripe,A,i%4?c:j===1?0x88dee9:0xf3c98b,wingMat);
          kit.face(A,stripe,q,A,shade(c,1.073),wingMat);
          if(i===3||i===4||i===6||i===9)for(let t of [-1,1])spot((a[0]+b[0])*.46*s,(a[2]+b[2])*.46,.0031,j?0xdbebdf:0xffc65a,.00069*t)
       }
       for(let t of [-1,1]){
          spot(.044,.025,.0126,ink,.0014*t);
          spot(.044,.025,.0082,j===1?0xf89739:0x6794a8,.0017*t);
          spot(.044,.025,.0047,0xefe5da,.0022*t)
       }
       kit.pole([0,0,-.031],point(.016,-.047,.013),.00052,ink,wingMat,4);
       kit.pole(point(.016,-.047,.013),point(.023,-.062,.014),.00046,ink,wingMat,4);
       kit.pole(point(.023,-.062,.014),point(.0234,-.065,.012),.00116,ink,wingMat,4)
    }
    kit.pole([0,.004,-.032],[0,.003,.009],.0046,ink,wingMat,7);
    kit.pole([0,.003,.009],[0,.002,.041],.0031,0x4f3425,wingMat,6);
    kit.end();
    const swarm=new T.InstancedMesh(g.children[0].geometry,wingMat,7);
    swarm.instanceMatrix.setUsage(T.DynamicDrawUsage);swarm.frustumCulled=false;
    swarm.name=names[j];root.add(swarm);
    const p=pos(Fx+.885*(j-1),standZ,standY+.457);
    // Three wheel-thrown pots, flared rims and a damp granular surface.
    const hue=[0xb47558,0x567b76,0x916458][j];
    const rim=[[.108,0],[.136,.008],[.144,.033],[.172,.049],[.204,.128],
      [.219,.136],[.224,.158],[.219,.174],[.199,.181],[.183,.164],[.177,.135]];
    const vessel=new T.LatheGeometry(rim.map(([x,z])=>new T.Vector2(x,z)),34);
    mid.primitive(vessel,p.x,standY+.002,p.z,1,1,1,hue,stone);vessel.dispose();
    fine.hoop(p.x,standY+.134,p.z,.21,.0049,0xedd39c,plain,'y',29);
    mid.disc(p.x,standY+.157,p.z,.187,.021,0x4d3f2f,rock,29);
    for(let k=0;k<13;k++){
       const a=k*2.399+.61*j,r=k===0?0:.158*sqrt(k/13),x=p.x+cos(a)*r,z=p.z+sin(a)*r;
       const h=p.y-(k?.036+.083*hash(k,j):.014);
       const start=[p.x+cos(a)*r*.51,standY+.154,p.z+sin(a)*r*.51],tip=[x,h,z];
       fine.pole(start,tip,.0027,0x537449,plain,5);
       for(let u of [-1,1]){
          const A=blend(start,tip,u<0?.22:.574),az=a+u*1.041;
          const part=(v,w,d)=>[A[0]+cos(az)*v+sin(az)*w,A[1]+d,A[2]+sin(az)*v-cos(az)*w];
          for(let t of [-1,1]){
             fine.face(A,part(.043,.018*t,.031),part(.089,0,.043),part(.044,0,.047),t<0?0x609b51:0x4e7e45)
          }
       }
       const radius=.039+.018*hash(k+4,j+114),body=[0xf2a9a8,0xf7d08a,0xdfacce][j];
       for(let n=0;n<8;n++){
          const b=n*PI/4+a,dl=radius*(.953+.18*hash(k,n)),d=.011+.018*hash(n,j+9);
          const face=(v,w)=>[x+dl*(v*cos(b)+w*sin(b)),h+v*d+.006*sin(v*PI)+.023*abs(w),z+dl*(v*sin(b)-w*cos(b))];
          const tint=n%3?body:[0xffdcbd,0xffe3ab,0xfbe2ec][j];
          const l=face(.422,.259),m=face(.422,-.259),q=face(.837,.228),s=face(.837,-.228);
          fine.face(tip,l,m,tip,tint);
          fine.face(l,q,s,m,tint);
          fine.face(q,face(1,.118),face(.999,-.091),s,tint)
       }
       fine.bulb(x,h+.016,z,.0137,.0107,.0137,k%3?0xd99636:0xe4b548);
       if(k<4)for(let i=0;i<13;i++){
          const a=i*2.4,r=.012*sqrt(i/13);
          fine.disc(x+cos(a)*r,h+.026-r*.37,z+sin(a)*r,.00186,.0041,0xffe398,plain,5)
       }
    }
    const aims=Array.from({length:6},(_,i)=>flowers[(j*71+i*73+5)%flowers.length]);
    focus.push({swarm,p,display:new V(),aims})
 }
 for(let j=0;j<3;j++)insects(j);
 const agent=new T.Object3D();
 function flutter(t){
    for(let j=0;j<focus.length;j++){
       const {swarm,p,display,aims}=focus[j];
       const phi=1.72*t+.94*j,drift=(.5+.5*sin(phi))**3;
       display.set(p.x+.057*drift*cos(phi*1.11),p.y+.031+drift*.093,p.z+.038*sin(phi*.64));
       agent.position.copy(display);agent.rotation.set(-.119,.149+.371*sin(phi*.13),-.13*cos(phi));
       agent.scale.setScalar(1);agent.updateMatrix();swarm.setMatrixAt(0,agent.matrix);
       for(let h=0;h<aims.length;h++){
          const q=aims[h],a=phi*.618+h*3.33,r=.616+.619*hash(h,j);
          agent.position.set(q.x+r*cos(a),q.y+.944+.371*sin(3.3*a)+.185*cos(a*7.15),q.z+r*sin(2*a)*.7);
          agent.rotation.set(.16*cos(a*2.19),a+.78,.411*sin(a));agent.scale.setScalar(.943+.24*hash(h,j));
          agent.updateMatrix();swarm.setMatrixAt(h+1,agent.matrix)
       }
       swarm.instanceMatrix.needsUpdate=true
    }
 }
 const live={active:null,drift:0};
 function record(id,name,p,yaw,pitch,desc,label,use,r=2.471){
    Trips.point(id,name,p.x,p.y,p.z,yaw,pitch,desc,r);
    const a=R8.action(p.x,p.y,p.z,r,label,use,()=>abs(P.y-p.y)<.913&&!state.travel&&!state.boat,.57);
    Trips.shortcuts[id]=use;actionList.push(a);marks.push({id,name,p,a,use})
 }
 function start(s){
    s.enter=()=>{live.active=s};
    const done=s.free;
    s.free=()=>{live.active=null;done?.()};
    Trips.begin(s);s.tick?.(0,{h:0,v:0});return s
 }
 const photo=title=>['KeyF','留影',()=>Trips.snapshot(title)];
 const leave=()=>['KeyE','离开',()=>Trips.leave()];
 function lens(eye,target,s,angle){
    const a=target.x-eye.x,b=target.y-eye.y,c=target.z-eye.z;
    Trips.camera(eye.x,eye.y,eye.z,atan2(a,-c)+s.pan,atan2(b,hypot(a,c))+s.tilt,angle)
 }
 function watch(){
    const s={kind:'lakeRest100',n:0,index:0,note:'',title:'蝶汀谷 · 观蝶手册'};
    const tasks=['找带着两条细尾的蓝色蝴蝶','找后翅有蓝色圆斑的橙蝶','找翅面乳白的粉蝶'],answer=[1,0,2];
    function shift(k){
       s.index=(s.index+k+3)%3;s.pan=s.tilt=0;s.note=''
    }
    function mark(){
       if(s.n===3){s.n=0;s.note='';return}
       if(s.index!==answer[s.n]){s.note='再看看翅尾和眼斑，试试另一盆花。';return}
       s.n++;s.note='已辨认 · '+names[s.index]
    }
    s.buttons=[['KeyQ','左一盆',()=>shift(-1)],['KeyC','右一盆',()=>shift(1)],['Space',()=>s.n===3?'重看':'记入手册',mark,'main'],photo(s.title),leave()];
    s.tick=()=>Trips.status(s.n===3?'三种蝴蝶都找到了':'第 '+(s.n+1)+' 种 · '+tasks[s.n],s.note||'切换花盆，认准花纹后记入手册。',s.n/3);
    s.lens=()=>{
       const q=focus[s.index].display;
       lens(pos(q.x+.039,standZ+.643,standY+.794),q,s,32)
    };
    return start(s)
 }
 record('valeWing','蝶汀谷 · 溪畔观蝶台',bio,0,-.055,'从归帆步行街北端出发，沿林道走到花溪，在花台用微距镜辨认三种蝴蝶。','打开观蝶手册',watch);
 const flotilla=group('一叶溪 · 水上小舟',root),leafNode=group('木兰叶',flotilla),craft=model(leafNode,false);
 for(let j=0;j<19;j++){
    const point=(k,v)=>{
       const u=k/19,s=sin(u*PI)**.714;
       return [.19*s*v,.034+.059*abs(v)*s+.066*(1-s),.367-.774*u]
    };
    for(let side of [-1,1]){
       craft.face(point(j,side),point(j+1,side),point(j+1,0),point(j,0),side>0?0xb4cc53:0x7baf57);
       if(j%2)craft.pole(point(j-1,0),point(j,side),.0046,0xdce496,plain,4)
    }
    craft.pole(point(j,0),point(j+1,0),.008,0x608143,plain,4)
 }
 craft.pole([0,.049,.081],[0,.34,-.03],.008,0x8e6537,plain,5);
 craft.face([0,.076,.082],[0,.312,-.024],[.014,.219,-.208],[.014,.145,-.188],0xffd8ac);
 craft.end();
 const pickups=Array.from({length:7},(_,i)=>{
    const d=L(input.l,sink,(i+.693)/7.36),a=at(run,d),s=(i%2===0?1:-1)*.451;
    const p=edge(a,s*a.w,.091),obj=group('蒲公英种子',flotilla,...p),kit=model(obj,false);
    kit.disc(0,0,0,.187,.037,0xd69339,plain,14);
    kit.pole([0,.01,0],[0,.297,0],.011,copper,plain,5);
    for(let m=0;m<11;m++){
       const b=m*tau/11,q=[.146*cos(b),.337,.146*sin(b)];
       kit.pole([0,.237,0],q,.007,vanilla,plain,4);kit.disc(q[0],q[1],q[2],.023,.019,light,lit,5)
    }
    kit.end();return {d,s,obj}
 });
 flotilla.visible=false;
 function drift(){
    const s={kind:'lakeRest100',title:'一叶溪 · 送种子回到浅滩',pad:true};
    function reset(){
       s.d=input.l;s.side=0;s.n=0;s.i=0;s.paused=true;s.done=false;s.pan=s.tilt=0;s.view=false;
       flotilla.visible=true;for(let v of pickups)v.obj.visible=true
    }
    function hold(){if(s.done)reset();else s.paused=!s.paused}
    s.buttons=[['Space',()=>s.done?'再漂一次':s.paused?'放叶':'停舟',hold,'main'],['KeyC',()=>s.view?'跟舟':'贴水',()=>s.view=!s.view],photo('一叶溪'),leave()];
    function put(){
       const p=at(run,s.d),coord=edge(p,p.w*s.side,.012);
       leafNode.position.set(...coord);
       leafNode.rotation.set(-.046+.041*sin(4.154*s.t),atan2(p.nz,-p.nx),-.091*sin(3.4*s.t),'YXZ');
       for(let j=s.i;j<pickups.length;j++)pickups[j].obj.rotation.y=.76*s.t+j
    }
    s.tick=(dt,j)=>{
       if(!s.done&&!s.paused){
          s.d=min(sink,s.d+dt*(4.726+1.58*j.v+.547*cos(s.d*.114)));
          s.side=clamp(s.side-dt*j.h*.87+dt*.091*sin(s.d*.25),-.651,.651);
          if(s.i<pickups.length&&s.d>=pickups[s.i].d){
             const v=pickups[s.i++];
             if(abs(s.side-v.s)<.314)s.n++;
             v.obj.visible=false
          }
          if(s.d>=sink)s.done=true
       }
       put();
       const msg=s.done?'种子已到达芦苇滩':s.paused?'放叶后操纵左右，接住七颗金色种子。':'A / D 掌舵 · W / S 调速 · 空格停舟';
       Trips.status('蒲公英种子   '+s.n+' / 7',msg,(s.d-input.l)/(sink-input.l))
    };
    s.lens=()=>{
       const a=at(run,s.d-(s.view?1.331:2.691)),q=edge(a,a.w*s.side*.779),h=q[1];
       q[1]=min(h+(s.view?.541:1.403),Skins10.underside(q[0],q[2],h+.131,.132,1000)-.183);
       const target=at(run,s.d+.331),v=edge(target,target.w*s.side,.196);
       lens(new V(...q),new V(...v),s,s.view?69:61)
    };
    s.free=()=>flotilla.visible=false;
    reset();return start(s)
 }
 record('valeDrift','蝶汀谷 · 一叶溪',head,-1.461,-.166,'在溪边放下一叶小舟，接住金色种子，顺流穿过两座桥。','在溪边放叶舟',drift);
 function listen(){
    const title='林梢屋 · 檐下看风',s={kind:'lakeRest100',title,k:0};
    const eyes=[pos(X+1.426,Z+3.794,Y+1.357),pos(X+3.351,Z+2.011,Y+1.418),pos(X-2.713,Z-3.592,Y+1.436)];
    const goals=[bio,pos(X+3.593,Z+2.594,Y+2.487),head];
    s.buttons=[['KeyC','换座',()=>{s.k=(s.k+1)%3;s.pan=s.tilt=0}],['Space','拨动风铃',()=>live.drift=1,'main'],photo(title),leave()];
    s.tick=(dt,j)=>{
       s.pan+=dt*j.h;s.tilt=clamp(s.tilt+dt*j.v,-.782,.826);
       Trips.status(['花溪南滩','黄铜风铃','柳叶桥与溪源'][s.k],'C 换座 · 空格拨动风铃 · F 留影')
    };
    s.lens=()=>lens(eyes[s.k],goals[s.k],s,s.k===1?56:67);
    return start(s)
 }
 record('valeNest','蝶汀谷 · 林梢风铃屋',nest,2.328,-.144,'沿西岸坡道登到树屋，在三处座位看风穿过树林。','坐下看风铃',listen);
 function update(t,dt=.033){
    const d=cam.position,h=(d.x+3672)**2+(d.z-13)**2+(d.y-3)**2;
    root.visible=h<1954**2;
    Tw.value=t%1360;
    motes.visible=h<149**2&&nightMix.value>.128;
    fireBank.visible=nightMix.value>.128;glowMat.opacity=nightMix.value*.479;
    const visible=h<89**2||live.active?.title==='蝶汀谷 · 观蝶手册';
    for(let g of focus)g.swarm.visible=visible;
    if(visible)flutter(t);
    if(h<121**2){
       live.drift=max(0,live.drift-dt*.375);
       chimes.rotation.z=.057*sin(2.344*t)+live.drift*.32*sin(6.63*t);
       chimes.rotation.x=.091*sin(t*1.511+1.54)
    }
 }
 game.tick(update);flutter(0);

 far.end();mid.end();fine.end();wayside.end();canopy.end();flora.finish();
 const north=pos(-3910,417.49,25.734);
 const city=[pos(-3887.6,690.4,25.734),pos(-3887.85,645.85,25.734),pos(-3887.85,629.65,25.734)];
 const outbound=[city.at(-1),pos(-3887.85,420.713,25.734),north,...route.pts,...A.pts];
 const itinerary=[
   ['wardsail','sailWalk10',city,'穿过主路斑马线，进入归帆步行街','从归帆步行街返回观光车站'],
   ['sailWalk10','valeWing',outbound,'沿步行街向北，循木标下到蝶汀谷','经花溪南口返回归帆步行街'],
   ['valeWing','valeDrift',[...R.pts,...H.pts],'沿开花的溪岸找放叶台','沿溪岸回到观蝶台'],
   ['valeWing','valeNest',[...A.pts.slice().reverse(),...lower.pts.slice().reverse(),...upper.pts],'过木桥上林梢屋','沿林梢坡道返回南滩'],
   ['valeDrift','valeNest',[...H.pts.slice().reverse(),...bridge.pts,...upper.pts],'过柳叶桥，沿西坡上林梢屋','下坡过柳叶桥到放叶台']
 ];
 function connect(stop,walk){
   for(let k of ['sailWalk10','valeWing','valeDrift','valeNest'])stop(k);
   for(let [a,b,t,u,v]of itinerary)walk(a,b,t,u,true,v)
 }
 const sections=[];
 for(let r of routes)for(let i=0;i<r.pts.length-1;i+=30){
    const list=r.pts.slice(i,i+31);
    sections.push({pt:list[list.length>>1],line:list.map(p=>[p.x,p.z]),w:r.w,c:r.mode==='gravel'?'#e7d2a0':'#cb905b'})
 }
 function map(path,rect,inside){
    if(!inside(-3748,154,359))return;
    if(inside(-3679,17,128))for(let i=1;i<run.length;i+=3){
       const pts=run.slice(i-1,i+3);
       path(pts.map(p=>[p.x,p.z]),max(.41,(run[i].left+run[i].right)*.98),'#50a69a')
    }
    for(let q of sections)if(inside(q.pt.x,q.pt.z,55))path(q.line,q.w,q.c);
    if(inside(nest.x,nest.z,12))rect(nest.x+2.7,nest.z-1.24,12.55,10.73,'#ab6d3f',-12)
 }
 return {root,reserved,map,connect,reflection,run,input,sink,routes,book,steps,woods,flowers,stones,marks,
   views,landings,actionList,itinerary,bio,head,nest,lights,at,focus,pickups,live,update}
})();
partial9.pocketVale=PocketVale10;
