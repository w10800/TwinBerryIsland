// Whitewater is divided by the rock lips into dynamically aerated tongues,
// a dense body of water, gravity-accelerated droplets, spindrift and pool spray.
const cascades=(()=>{
 R8.seed(3529);
 const {group,rnd,lerp:L,draw}=R8,site=group('三叠瀑 · 云瀑山'),time=waveTime,uniforms={flowTime:time,noiseFlow:{value:lut},speedMap:{value:seaTiles},duskFall:nightMix,solar8:fx.dir,sunset8:duskMix};
 const falls=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`attribute vec4 data;
 varying vec4 params;varying vec2 tex;varying vec3 worldP;
 uniform float flowTime;
 void main(){
  vec3 p=position;tex=uv;params=data;
  float v=uv.y,x=p.x;float q=flowTime*2.75+v*-7.4;
  float billow=.078*sin(q*1.91+uv.x*9.+x*2.)+.062*cos(q+x*3.7);
  p.z+=(.12+v*.87)*(billow+.097*sin(q*1.38+uv.x*41.+v*5.15));
  p.x+=v*v*.15*sin(uv.x*4.7+q*3.2+x*3.63);
  worldP=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
 fragmentShader:`
 varying vec2 tex;varying vec4 params;varying vec3 worldP;
 uniform float flowTime,duskFall;uniform sampler2D noiseFlow,speedMap;uniform vec3 solar8,sunset8;
 void main(){
   float u=tex.x,v=tex.y,t=v-flowTime/params.x;
   float stripe=params.y+worldP.x*.116;
   float body=params.z,offset=params.w;
   float X=worldP.x+.073*sin(t*7.841+stripe*5.)+.12*offset;
   vec2 p=vec2(X*.0876+offset*.73,t*.803);
   vec3 raw=texture2D(noiseFlow,p*vec2(.95,.71)).xyz;
   float broken=smoothstep(.05,.91,v);
   vec2 twist=(raw.xy-.5)*vec2(.096,.15)*(.18+.94*broken);
   vec3 air=texture2D(noiseFlow,p*vec2(3.12,1.72)+twist).rgb;
   vec3 trickle=texture2D(noiseFlow,p*vec2(4.81,.51)+.21*twist).rgb;
   vec4 turbulence=texture2D(speedMap,p*vec2(.95,.61)+twist*.36);
   vec3 fleck=texture2D(noiseFlow,p*vec2(8.07,3.31)+twist).rgb;
   vec2 drizzle=texture2D(speedMap,p*vec2(3.69,2.84)+twist).xy;
   // Longitudinal streaks follow parcels of water, with independent small
   // travelling crests and a stable footprint on the rock sill.
   float f8=texture2D(noiseFlow,vec2(X*.273+offset,offset+.012*flowTime)).r;
   float stream8=smoothstep(.154,.847,trickle.g*.727+trickle.r*.284+drizzle.x*.391-.144);
   float foam=clamp(air.g*.667+turbulence.y*.483+turbulence.b*.255+.424*(fleck.r-.55)-.112,.0,1.);
   float scatter8=clamp(foam*.731+raw.g*.227+.3*stream8+.19*broken-.061,.0,1.);
   float fray=.083*(air.g-.53)+(.021+.24*broken)*(raw.b-.5)+.096*(f8-.5);
   float edge8=min(u,1.-u)+fray+.083*(fleck.r-.48);
   float rim=smoothstep(.007,mix(.132,.236,broken),edge8);
   float hollow8=1.-.951*smoothstep(.456,.813,f8*.706+.28*air.g+.149*drizzle.x);
   float sheen8=.711+.317*foam+.103*stream8;
   vec3 tint=mix(vec3(.081,.204,.26),vec3(.829,.922,.951),smoothstep(.12,.872,scatter8));
   tint=mix(tint,vec3(.981,.995,1.),clamp((stream8*.373+.413*broken)*(.36+.72*fleck.r),.0,1.));
   float edgeShadow=1.-.18*smoothstep(.31,.81,abs(u-.5)*1.27+.245*f8);
   float ambient8=.88+.124*raw.g-.106*(1.-body);
   tint*=sheen8*edgeShadow*ambient8;
   tint*=mix(vec3(1.),vec3(.843,.708,.801)+.046*sunset8.x-.09*sunset8.y,duskFall*.716);
   vec3 local8=normalize(vec3(drizzle.x-.5,.603,drizzle.y+.41));
   tint+=vec3(1.,.995,.982)*pow(max(.0,dot(normalize(cameraPosition-worldP),reflect(-solar8,local8))),18.)*.296;
   float w=rim*mix(.32,.82,body)*(.46+.69*scatter8)*(.641+.394*stream8)*hollow8;
   w*=mix(.86,1.31,body)*(.9-.284*broken+.354*foam);
   if(w<.014)discard;
   gl_FragColor=vec4(tint,w);
 }`});
 const pixels={value:800};
 const mist=new T.ShaderMaterial({uniforms:{...uniforms,pixels},transparent:true,depthWrite:false,
 vertexShader:`attribute vec4 meta;attribute vec4 motion8;
 varying float opacity8;varying float kind8;varying float rand8;
 uniform float flowTime,pixels;
 void main(){
  float t=fract(meta.x+flowTime*meta.y);vec3 p=position;kind8=meta.z;rand8=meta.x;
  float fade=smoothstep(.01,.21,t)*(1.-smoothstep(.56,.98,t));
  if(kind8>1.5){
   p.x+=motion8.x*t;
   p.z+=motion8.z*t;
   p.y+=motion8.y*t+.28*sin(7.*t+meta.x*9.);
   opacity8=fade*.197;
  }else if(kind8>.5){
   p.x+=motion8.x*t;
   p.y+=motion8.y*4.*t*(1.-t);p.z+=motion8.z*t;
   opacity8=.26+.51*fade;
  }else{
   p.x+=motion8.x*t*t+.12*t*cos(meta.x*48.+t*4.);
   p.y-=motion8.y*t*t;p.z+=motion8.z*t;
   opacity8=fade*.486;
  }
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp((kind8>1.5?.47+t:1.)*pixels*meta.w/max(.47,-mv.z),1.,kind8>1.5?178.:14.);
 }`,
 fragmentShader:`varying float opacity8,kind8,rand8;
 uniform float duskFall;uniform sampler2D noiseFlow;uniform float flowTime;
 void main(){
   vec2 coord=gl_PointCoord-.5;
   if(kind8<.5)coord.x*=1.403;
   float a=1.-smoothstep(.021,.497,length(coord));if(kind8<1.5)a*=.781;
   vec3 col=mix(vec3(.909,.978,.991),vec3(.759,.665,.815),duskFall);
   if(kind8>1.5){
    float q=texture2D(noiseFlow,coord*.45+vec2(rand8*3.,flowTime*.034)).g;
    a*=smoothstep(.13,.812,q)*.958;
   }
   gl_FragColor=vec4(col,a*opacity8);
 }`});
 const geometry=()=>{let g=new T.BufferGeometry(),xyz=[],uv=[],data=[],ix=[];
  return {xyz,uv,data,ix,finish(){
   for(let [key,v,k] of [['position',xyz,3],['uv',uv,2],['data',data,4]])g.setAttribute(key,new T.Float32BufferAttribute(v,k));
   g.setIndex(ix);return g
  }}
 };
 const bodies=geometry(),sprays=[],meta=[],motion=[];
 function particle(x,y,z,type,w,t,dx,dy,dz){
   sprays.push(x,y,z);meta.push(rnd(),1/t,type,w);motion.push(dx,dy,dz,0)
 }
 const water=new T.ShaderMaterial({uniforms,transparent:false,side:T.DoubleSide,
 vertexShader:`uniform float flowTime;varying vec3 p8;varying vec2 uv8;
 void main(){p8=position;uv8=uv;
 p8.y+=.043*sin(uv.x*17.+uv.y*12.+flowTime*3.14)+.037*cos(uv.y*40.-flowTime*2.1);
 gl_Position=projectionMatrix*viewMatrix*vec4(p8,1.);}`,
 fragmentShader:`uniform sampler2D noiseFlow,speedMap;uniform float flowTime,duskFall;
 varying vec3 p8;varying vec2 uv8;
 void main(){
  vec3 n=texture2D(noiseFlow,p8.xz*.18-vec2(.03,.098)*flowTime).rgb;
  vec2 g=texture2D(speedMap,p8.xz*.25+n.yx*.056-vec2(.014,.162)*flowTime).xy;
  vec2 k=texture2D(speedMap,p8.zx*.33-n.xy*.09+vec2(.069,.031)*flowTime).xy;
  float fres=pow(1.-abs(dot(normalize(cameraPosition-p8),normalize(vec3(.6*(g.x-.5),1.,.5*(k.x-.5))))),2.3);
  vec3 c=mix(vec3(.11,.419,.385),vec3(.68,.851,.878),.147+fres*.67+(g.y-.5)*.189);
  float foam=max(1.-smoothstep(.0,.53,uv8.y),smoothstep(.682,.963,uv8.y));
  c=mix(c,vec3(.893,.969,.969),smoothstep(.31,.71,n.x*.55+g.x*.15+k.y*.31+foam*.35-.13));
  gl_FragColor=vec4(c*(1.-duskFall*.31),1.);
 }`});
 const under=R8.model(site);
 for(let [j,f] of Ridge.stages.entries()){
   const {x,hi,lo,z,w,dx,l}=f,ht=hi-lo,T0=sqrt(2*ht/9.81);
   // The widths and velocities differ after every bifurcation. In particular
   // the west stream on the middle drop reaches the foreground of suite 04.
   const strands=[
    [[-.441,.126,-.36,.963,-.188],[-.242,.257,.274,.985,.296],[.019,.374,.118,.956,.012],[.287,.226,-.334,1.044,-.176],[.465,.061,.216,.912,.395]],
    [[-.492,.104,.406,1.085,-.213],[-.336,.226,.224,1.082,.314],[-.091,.217,-.485,.962,-.248],[.134,.256,-.276,.953,.129],[.339,.103,.482,.914,-.317],[.466,.071,-.472,.812,.631]],
    [[-.481,.063,-.374,.847,.553],[-.357,.117,.136,.957,-.189],[-.168,.219,-.316,.858,.021],[.119,.328,.149,1.062,.452],[.346,.186,.226,.895,-.416],[.493,.093,-.612,.824,.841]]
   ][j];
   function lip(q){
     return .311*sin(q*24.143+.83*j)+.271*sin(q*14.-j)+.081*sin(q*58.7+1.352*j)
   }
   const trail=(offset,span,depth,key,body,velocity,fan)=>{
    const n=body?28:10,m=body?42:34,base=bodies.xyz.length/3;
    const distance=l*velocity;
    for(let h=0;h<=m;h++)for(let i=0;i<=n;i++){
     const u=i/n,t=h/m,u2=u-.5;
     const drift=t*t;
     const q=offset+span*u2;
     const break8=.091*sin(key*8.+u*9.513)+.172*sin(key+u*3.9);
     const X=x+w*(offset+span*u2*(.947+.431*drift+.079*sin(key+2.2*t)))+dx*t+fan*drift+break8*t+.083*sin(11*t+key)+.147*drift*sin(5*t+7.*key);
     const Y=hi-(ht+.248)*drift+.039*cos(i*1.482)*t+.046;
     let Z=z+lip(q)+depth+distance*t+t*break8+.163*t*sin(q*61.+t*1.452+key);
     if(j===0&&Y<50.48)Z=max(Z,-56.353+.105*t);
     bodies.xyz.push(X,Y,Z);bodies.uv.push(u,t);
     bodies.data.push(T0,key,body?1:0,key*.14);
     if(i&&h){
      let a=base+h*(n+1)+i;bodies.ix.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
     }
    }
   };
   for(let [k,[q,a,p,v,fan]] of strands.entries()){
      let seed8=k*.713+j*1.221+.31;
      trail(q,a,p,seed8,true,v,fan);
      trail(q+a*.078,a*.911,p-.271,seed8+.541,true,v*.97,fan-.108);
      for(let n=0;n<3;n++){
       let u=q+(n-1)*a*.361;
       trail(u,a*rnd(.267,.508),p+rnd(.047,.496),seed8+n*.346,false,v*rnd(.941,1.034),fan+rnd(-.238,.19))
      }
      for(let n=0;n<Math.floor(a*(liteDevice?2490:5250));n++){
       const u=q+a*rnd(-.642,.683),dX=(u-q)*4.11;
       particle(x+w*u,hi,z+lip(u)+p+rnd(.123,.635),0,rnd(.008,.073),T0*rnd(.947,1.073),dx+fan+rnd(-.91,.89)+dX,ht+.106,l*v*rnd(.913,1.117))
      }
      for(let n=0;n<Math.floor(a*(liteDevice?1153:2930));n++){
       const u=q+a*rnd(-.68,.67);
       particle(x+w*u+dx+fan,lo+.094,z+p+l*v+rnd(-.248,.847),1,rnd(.023,.139),rnd(.473,1.433),rnd(-1.551,1.621),rnd(.135,2.247),rnd(-.814,2.971))
      }
      for(let n=0;n<Math.floor(a*(liteDevice?72:174));n++){
       const u=q+a*rnd(-.82,.82);
       particle(x+w*u+dx+fan,lo+.351,z+p+l*v+rnd(-.27,1.67),2,rnd(2.311,6.697),rnd(2.13,5.828),rnd(-2.829,2.852)+dx*.431,rnd(.852,4.766),rnd(.469,4.667))
      }
   }
   // Clefts in the cliff are visible through thin parts of the fall.
   if(j!==0){
     for(let k=0;k<12;k++){
       let t=k/11,X=x+(t-.5)*w;
       for(let i=0;i<4;i++){
        let b=rnd(3.17,5.52),d=rnd(1.097,2.059),h=lo+(i+.451)*ht/4;
        let Z=z-.975+(1.-(h-lo)/ht)*.44*l;
        if(X< -146.8)X=-146.744;
        wildStone.stone(X,h-b*.112,Z,rnd(1.033,1.576),b,d,rnd(-.13,.113),-.086,rnd(-.343,.283),k%5===1?'wall0':k%3?'bank0':null,rnd(.416,.772),true)
       }
     }
   }
   let P=[],uv=[],ix=[];
   const start=j===1?-56.722:j===2?-44.69:z-6.313;
   for(let i=0;i<=14;i++)for(let k=0;k<=54;k++){
    const u=k/54,v=i/14;
    P.push(x+(u-.5)*(w+.475+.18*sin(v*5)),hi+.016,L(start,z+.136+lip(u-.5),v));uv.push(u,v);
    if(i&&k){let a=i*55+k;ix.push(a-56,a-55,a,a-56,a,a-1)}
   }
   const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(P,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix);
   let stream=draw(site,geom,water,'湍流',false);
   if(j){
    // Complete the shelf below the water surface and return the ends into
    // the rock, including the reveal visible from inside the gallery.
    const dz=z-start,reach=w+.91;
    under.panel(x,hi-.681,start+dz*.478,reach,1.202,dz+.451,0x463f35,R8.frameMat,.077);
    bodyAt(x,start+dz*.478,reach,dz+.451,hi-1.282,hi-.08,'slab');
    for(let side of [-1,1]){
      for(let n=0;n<=6;n++){
        let X=x+side*(reach*.506+rnd(-.17,.68)),Z=start+.642+n*(dz-.731)/6;
        if(j===1&&side===-1)X=max(X,-147.37);
        let a=rnd(.633,1.151),b=rnd(.801,1.353);
        wildStone.stone(X,hi-.394,Z,a,b,1.073,-.147,.073,rnd(-.29,.29),null,.664,true);
        if(n%2===0)wildStone.grow(X,hi+b*.355,Z,.627,n,1.145,n%3,.876)
      }
    }
    if(j===1){
      for(let a=0;a<30;a++){
        let x1=-148.81+a*.53,b=rnd(.192,.479);
        wildStone.stone(x1,43.911,-56.37,rnd(.277,.687),b,rnd(.243,.434),rnd(-.1,.1),.07,rnd(-.37,.86),null,.581,true);
        if(a<6||a>23)wildStone.grow(x1,44+b*.467,-56.262,rnd(.361,.617),a*.71,.857,a%3,.738);
      }
    }
   }
   if(j===0){
    under.panel(x,hi-1.,z-3.81,w+3.74,1.847,7.39,0x786c57,R8.frameMat);
    bodyAt(x,z-3.81,w+3.74,7.39,hi-1.924,hi,'roof')
   }
   for(let a=0;a<13;a++){
    let off=(a/12-.5)*w;
    let separate=!strands.some(([p,s])=>abs(p-off/w)<s*.32);
    let height8=separate?rnd(.67,1.629):rnd(.395,.839);
    wildStone.stone(x+off,hi-.617,z+lip(off/w)-.452,rnd(.516,1.08),height8,rnd(.644,1.268),rnd(-.17,.12),rnd(.01,.362),rnd(-.71,.71),null,rnd(.47,.847),true);
    if(separate){
      wildStone.stone(x+off+.228,hi-.14,z+lip(off/w)+.31,rnd(.338,.751),rnd(.32,.847),rnd(.75,1.396),rnd(-.121,.239),.23,rnd(-.68,.61),null,.549,true)
    }
   }
 }
 under.end();wildStone.flush();
 const columns=draw(site,bodies.finish(),falls,'跌水',false);columns.renderOrder=3;
 const sprayGeo=new T.BufferGeometry();
 for(const [n,a,r] of [['position',sprays,3],['meta',meta,4],['motion8',motion,4]])sprayGeo.setAttribute(n,new T.Float32BufferAttribute(a,r));
 const haze=new T.Points(sprayGeo,mist);haze.frustumCulled=false;haze.renderOrder=4;site.add(haze);
 detailCallbacks.push((eye,q)=>{const d=hypot(eye.position.x+143,eye.position.z+48);
   haze.visible=d<221;pixels.value=canv.height*.762;sprayGeo.setDrawRange(0,meta.length/4)
 });
 return {site,columns,haze}
})();

