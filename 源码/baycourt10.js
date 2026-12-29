// Bay Court | 双莓岛 · 酒店庭院。After gateway10, before physics.
// A narrow shore parcel, a shared waterside apron and a small conservatory.
// The surface, wall grid and activity anchors are all in world metres.
const BayCourt10=(()=>{
 const {model,group,visibility,lerp,hash,canvasTexture,printOn}=R8;
 const root=group('湾心 · 滨水院落'),actions=[],levels=[2,7.4,12.8];
 const white=0xefece2,pearl=0xe1ded1,slate=0x263c43,oak=0xad9175,walnut=0x655141,brass=0xb2976d,
       steel=0x778989,foam=0x86b5ac,pine=0x15514b,ocean=0x266071,fig=0xac7265,gold=0xffe4af;
 const light=R8.luminous;
 function coat(t,name){
  const b=t.clone(),src=t.onBeforeCompile;b.userData.islandLight=true;
  b.name='湾心院 · '+name;const key=t.customProgramCacheKey();b.customProgramCacheKey=()=>'court10g-'+key;
  b.onBeforeCompile=(s,...a)=>{
   src.call(b,s,...a);
   s.uniforms.lateCT=nightMix;
   const head='varying vec3 courtPoint;\n';
   s.vertexShader=head+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n courtPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=head+'uniform float lateCT;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    vec3 ct=courtPoint;vec3 Nct=inverseTransformDirection(normal,viewMatrix);
    float fy=mod(ct.y-1.953,5.4);
    float wall=.11+.23*max(0.,-Nct.y)+.107*exp(-abs(fy-1.38));
    float glowCT=0.;
    if(ct.z< -99.8&&ct.z> -115.8&&ct.x> -35.79&&ct.x< -15.5){
      if(ct.y<7.21){
        vec2 ringCT=abs(ct.xz-vec2(-26.938,-106.655))-vec2(4.348,1.872);
        glowCT+=.39*exp(-1.85*length(ringCT))+.37*exp(-1.67*abs(ct.z+112.14)-.84*abs(fy-1.31));
        glowCT+=.46*exp(-1.38*length((ct.xz-vec2(-26.63,-106.32))*vec2(.53,.324)));
      }else if(ct.y<12.58){
        float bedX=abs(abs(ct.x+25.143)-2.326);
        glowCT=.52*exp(-.98*bedX-.58*abs(ct.z+109.523));
        glowCT+=.46*exp(-2.41*abs(ct.z+107.479)-1.16*abs(fy-2.39));
        glowCT+=.55*exp(-1.29*abs(ct.z+109.72)-.56*abs(ct.x+18.45));
      }else{
        glowCT=.346*exp(-.72*abs(abs(ct.x+24.178)-4.291)-.48*abs(ct.z+107.06));
      }
    }
    if(ct.z> -93.2&&ct.z< -79.3){
      glowCT=.54*exp(-.44*abs(ct.z+90.009)-.39*abs(abs(ct.x+10.682)-2.162));
      glowCT+=.31*exp(-.61*abs(abs(ct.x+10.682)-1.82)-.82*abs(fy-.48));
    }
    if(ct.z> -56.7&&ct.z< -47.1)glowCT=.41*exp(-.47*distance(ct.xz,vec2(-57.69,-51.746)))+.239*exp(-.56*abs(distance(ct.xz,vec2(-51.796,-51.646))-2.38));
    wall+=glowCT;
    if(ct.x< -40.8&&ct.x> -56.82&&ct.y<1.98&&ct.z< -107.11&&ct.z> -116.29){
       vec2 tileCT=abs(fract(ct.xz*6.)-.5);
       float seamCT=smoothstep(.46,.495,max(tileCT.x,tileCT.y));
       reflectedLight.indirectDiffuse+=vec3(.022,.174,.148)*(1.-.67*seamCT);
       reflectedLight.directDiffuse*=1.-.34*seamCT;
    }
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.072,.068,.057)+
      vec3(1.,.726,.483)*wall*(.237+.86*lateCT));
   `)
  };
  return b
 }
 const stone=coat(Haven.stone,'米灰细石'),wood=coat(R8.oak,'白蜡木'),linen=coat(R8.wool,'亚麻'),
       metal=coat(R8.brushed,'青铜'),solid=coat(R8.plain,'釉面');
 const glass=new T.ShaderMaterial({uniforms:{},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec3 eyeC,nC;void main(){
    vec4 w=modelMatrix*vec4(position,1.);eyeC=cameraPosition-w.xyz;nC=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:skyCode+`varying vec3 eyeC,nC;void main(){
    vec3 E=normalize(eyeC),N=normalize(nC),R=reflect(-E,N);
    float fres=pow(clamp(1.-abs(dot(E,N)),.0,1.),3.);
    vec3 c=skyPaint(R,0.);
    c=mix(vec3(.123,.29,.284)*(1.-.77*sundown),c,smoothstep(-.35,.03,R.y));
    float outsideCT=smoothstep(5.,17.,length(eyeC));
    gl_FragColor=vec4(c*vec3(.66,.811,.862),.093+.304*fres+(.139-.076*sundown)*outsideCT);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 commonSky(glass);
 const water=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{timeC:waveTime,nightC:nightMix,grainC:{value:lut}},side:T.DoubleSide,
  vertexShader:`varying vec3 wpC;void main(){vec4 w=modelMatrix*vec4(position,1.);wpC=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float timeC,nightC;uniform sampler2D grainC;varying vec3 wpC;
  void main(){
   vec3 e=normalize(cameraPosition-wpC);vec2 p=wpC.xz;
   float a=texture2D(grainC,p*.071+timeC*.008).r;
   float b=texture2D(grainC,p*.118-timeC*.011).g;
   float h=sin(4.9*p.y+8.*b+.9*timeC)+cos(6.*p.x+11.*a+timeC);
   vec3 n=normalize(vec3(.091*sin(7.*p.x+b*16.),1.,.064*h));
   float k=pow(max(.0,1.-abs(dot(e,n))),2.87);
   float caustic=pow(abs(sin(a*19.+b*7.+.6*h)),13.);
   vec3 c=mix(vec3(.011,.212,.24),vec3(.044,.612,.599),a)+vec3(.101,.18,.153)*caustic;
   c=mix(c,vec3(.648,.829,.956),k*.78);
   c=mix(c,c*vec3(.29,.56,.61),nightC)+vec3(.886,.782,.534)*pow(max(0.,.5*h),17.)*.716;
   float pond=step(1.,wpC.y)*step(wpC.z,-100.);
   float alpha=mix(1.,.39+.505*k+.084*nightC,pond);
   gl_FragColor=vec4(c,alpha);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });
 const batch=(name,x,y,z,r,parent=root,cast=false)=>model(visibility(group(name,parent),x,y,z,r),cast);
 const body=(x,y,z,w,h,d,kind='bayCourt',a=0)=>block(x,z,w,d,a/rad,y,y+h,kind);
 const floor=(x,y,z,w,d,h=.36)=>body(x,y-h,z,w,h,d,'slab');
 function edge(a,b,y,h,w=.095){
  body((a[0]+b[0])*.5,y,(a[1]+b[1])*.5,w,h,hypot(a[0]-b[0],a[1]-b[1]),'rail',Math.atan2(b[0]-a[0],b[1]-a[1]))
 }
 const call=(x,y,z,r,title,fn)=>{
  const a=R8.action(x,y,z,r,title,fn,()=>abs(P.y-y)<1.02,.59);actions.push(a);return a
 };
 function arrive(x,y,z,yaw=0){
  if(Trips.active)Trips.leave(true);
  if(state.modal)closeSheet();
  const a=safeSite(x,z,y,false,1.67,state.peer);
  if(!a||abs(a.y-y)>.314){toast('请等前面的旅客离开。');return false}
  clearKeys();state.ride=null;place(a.x,a.z,yaw,-.069,a.y);optics.reset();miniTime=-1000;return true
 }
 function pause(title,x,y,z,a,pitch=-.066,fov=61,extra=[]){
  const s={kind:'rest9',exit:{...P},title,pad:true,buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],...extra,['Space','拍照',()=>Trips.snapshot(title)]]};
  s.tick=(dt,j)=>{s.pan+=dt*j.h;s.tilt=clamp(s.tilt+dt*j.v,-.97,.914);Trips.status(title,'拖动环顾 · 空格拍照 · E 起身')};
  s.lens=t=>Trips.camera(x,y+.007*sin(t*1.523),z,a+s.pan,pitch+s.tilt,fov);
  Trips.begin(s)
 }
 const at=(p,y)=>[p[0],y,p[1]],each=(q,f)=>q.forEach((a,i)=>f(a,q[(i+1)%q.length],i));
 function plan(x,z,w,d,r,n=7){
  const q=[];
  for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
   const a=(j+i/n)*PI*.5;
   q.push([x+(j===0||j===3?1:-1)*(w*.5-r)+r*cos(a),z+(j<2?1:-1)*(d*.5-r)+r*sin(a)])
  }
  return q
 }
 function skin(m,q,y,h,c,M){
  each(q,(a,b)=>m.face(at(a,y),at(a,y+h),at(b,y+h),at(b,y),c,M))
 }
 function plate(m,q,x,y,z,c,M,bottom=false){
  const o=[x,y,z];
  each(q,(a,b)=>m.face(o,at(bottom?a:b,y),at(bottom?b:a,y),o,c,M))
 }
 function arc(m,x,y,z,w,h,d,r,c,M=stone,n=7){
  const q=plan(x,z,w,d,min(r,d*.495,w*.495),n);
  skin(m,q,y,h,c,M);plate(m,q,x,y+h,z,c,M);plate(m,q,x,y,z,c,M,true);return q
 }
 function deck(m,x,y,z,w,d,r,h=.487){
  const q=plan(x,z,w,d,r,11);
  skin(m,q,y-h,h,white,stone);plate(m,q,x,y,z,white,stone);plate(m,q,x,y-h,z,oak,wood,true);
  for(let [u,H,C,M] of [[.033,.041,brass,metal],[h-.086,.076,slate,metal],[h-.137,.03,gold,light]])
   skin(m,plan(x,z,w+.022,d+.022,r+.011,11),y-u,H,C,M);
  floor(x,y,z,w,d-r*2,h);
  for(let k of [-1,1])for(let i=0;i<7;i++)floor(x,y,z+k*(d*.5-r+(i+.5)*r/7),w-r*2+r*2*sqrt(1-((i+.5)/7)**2),r/7,h)
 }
 function fen(m,a,b,y,h=1.149,guard=true,span=2.178){
  const l=hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(l/span);
  if(l<.03)return;
  m.face(at(a,y+.075),at(a,y+h-.032),at(b,y+h-.032),at(b,y+.075),foam,glass);
  if(guard)edge(a,b,y,h);
  for(let t of [.068,h-.039])m.pole(at(a,y+t),at(b,y+t),t<.1?.049:.033,t<.1?slate:brass,metal,6);
  for(let j=0;j<n;j++){
   const x=lerp(a[0],b[0],j/n),z=lerp(a[1],b[1],j/n);
   m.panel(x,y+h/2,z,.048,h,.054,slate,metal)
  }
 }
 function handrail(m,x,y,z,w,d,r,opening=()=>false){
  each(plan(x,z,w-.38,d-.38,r-.19,5),(a,b,i)=>{if(!opening(i,a,b))fen(m,a,b,y)})
 }
 function lathe(m,x,y,z,s,c,M=solid,n=24){
  const g=new T.LatheGeometry(s.map(([r,h])=>new T.Vector2(r,h)),n);
  m.primitive(g,x,y,z,1,1,1,c,M);g.dispose()
 }
 function needle(m,x,y,z,s=1,t=0,flower=false){
  const greens=[0x346b54,0x809458,0x315c49,0x478464,0x6e934f];
  for(let j=0;j<14;j++){
   const a=j*2.399+t,c=cos(a),b=sin(a),r=s*(.439+.56*hash(j,t)),h=s*(.374+.616*hash(j+1,t+18));
   const p=(u,v,l)=>[x+r*(u*c-v*b),y+h*l,z+r*(u*b+v*c)];
   for(let k of [-1,1]){
    const C=greens[(j+(k===1?1:0))%5];
    m.face(p(0,0,0),p(.237,.171*k,.538),p(.644,.223*k,.775),p(.493,0,.878),C,solid);
    m.face(p(.493,0,.878),p(.644,.223*k,.775),p(1.05,0,.654),p(.842,0,.8),C,solid)
   }
   if(flower&&j%5===0){
    const [u,v,w]=p(.377,0,1.45);
    m.face([x-.006*s,y,z],[x+.006*s,y,z],[u+.006*s,v,w],[u-.006*s,v,w],pine,solid);
    for(let i=0;i<5;i++){
     const g=a+i*TAU/5,pt=(x,z,h)=>[u+s*(x*cos(g)+z*sin(g)),v+s*h,w+s*(x*sin(g)-z*cos(g))];
     m.face(pt(0,0,0),pt(.083,.059,.046),pt(.159,.009,.064),pt(.073,-.048,.014),i===1?0xeab183:white,solid)
    }
   }
  }
 }
 function trough(m,x,y,z,w,s=.78){
  arc(m,x,y,z,w,.592,.956,.432,pearl);
  arc(m,x,y+.54,z,w-.133,.08,.819,.348,slate,solid);
  for(let i=.411;i<w-.3;i+=.535)needle(m,x-w/2+i,y+.613,z,s*(.724+.497*hash(Math.floor(i*39),16)),Math.floor(i*19),i%1<.35);
  body(x,y,z,w,.923,.942)
 }
 function urn(m,x,y,z,s=.85){
  lathe(m,x,y,z,[[.27*s,.01],[.39*s,.084*s],[.463*s,.816*s],[.427*s,.917*s],[.341*s,.918*s],[.322*s,.856*s],[0,.851*s]],pearl,stone);
  m.disc(x,y+.195*s,z,.414*s,.068*s,brass,metal,22);
  needle(m,x,y+.83*s,z,s,31,true);body(x,y,z,.83*s,1.334*s,.83*s)
 }
 function post(m,x,y,z,h,r=.218){
  m.disc(x,y+h*.5,z,r,h,pearl,stone,20);
  for(let u of [.115,h-.117])m.disc(x,y+u,z,r+.027,.207,brass,metal,18);
  m.disc(x,y+.244,z,r+.019,.031,gold,light,18);
  body(x,y,z,1.77*r,h,1.77*r)
 }
 function lamp(m,x,y,z,H,r=.311){
  m.pole([x,H,z],[x,y,z],.011,brass,metal,5);
  lathe(m,x,y,z,[[.4*r,0],[.867*r,.167*r],[r,.502*r],[.81*r,.881*r],[.32*r,1.184*r],[0,1.184*r]],gold,light,24);
  for(let i=0;i<15;i++){
   const p=(h,u)=>[x+r*u*cos(i*TAU/15),y+h*r,z+r*u*sin(i*TAU/15)];
   m.pole(p(.011,.43),p(.502,1.024),.009,walnut,wood,4);
   m.pole(p(.502,1.024),p(1.192,.318),.009,walnut,wood,4)
  }
  Skyline9.lamp(x,y+r*.517,z,.527,.095,.621)
 }
 function sign(m,x,y,z,text,en,a=0,w=2.036){
  m.panel(x,y,z,w+.042,.236*w+.043,.065,brass,metal,0,[0,a,0]);
  const img=canvasTexture(640,152,(p,W,H)=>{
   p.fillStyle='#193f43';p.fillRect(0,0,W,H);
   p.fillStyle='#eee3bd';p.textAlign='center';p.font='500 54px "Songti SC",serif';p.fillText(text,W/2,76,W-16);
   p.font='21px Georgia';p.fillText(en,W/2,124,W-30)
  },text);
  printOn(m.parent,img,x+.036*sin(a),y,z+.036*cos(a),w,w*.236,a)
 }
 // Pleated linen and slatted ash daybeds with removable bolsters.
 function chaise(m,x,y,z,a,colour=foam,clinic=false){
  const p=(u,h,v)=>[x+u*cos(a)+v*sin(a),y+h,z+v*cos(a)-u*sin(a)];
  const h=clinic?.688:.36;
  for(let k of [-1,1])for(let i of [-1,1])m.pole(p(k*.379,.002,i*.796),p(k*.298,h,i*.717),.047,walnut,wood,8);
  for(let j=-7;j<=7;j++)m.panel(...p(0,h,j*.147),.962,.078,.124,oak,wood,0,[0,a,0]);
  m.panel(...p(0,h+.126,.309),.916,.196,1.428,white,linen,.093,[0,a,0]);
  m.panel(...p(0,h+(clinic?.126:.252),-.704),.916,.196,.769,white,linen,.089,[clinic?0:.379,a,0]);
  m.panel(...p(0,h+.245,.568),.928,.042,.441,colour,linen,.019,[0,a,0]);
  for(let k of [-1,1])m.panel(...p(0,h+.267,.568+k*.139),.928,.009,.017,white,linen,0,[0,a,0]);
  m.pole(p(-.386,h+(clinic?.299:.498),-.821),p(.386,h+(clinic?.299:.498),-.821),.102,colour,linen,19);
  body(x,y,z,1.013,h+.381,2.245,'seat',a);
  const P0=p(.886,0,0),eye=p(0,clinic?1.187:1.001,-.426);
  call(...P0,1.439,clinic?'理疗榻 · 休息':'日光床 · 看海',()=>pause(clinic?'澜庭 · 理疗':'澜庭 · 日光浴',...eye,PI-a,-.116))
 }
 function counter(m,x,y,z,w,txt,en){
  arc(m,x,y,z,w,1.051,1.133,.483,pearl);
  arc(m,x,y+1.018,z,w+.149,.108,1.219,.532,slate);
  arc(m,x,y+.142,z,w+.032,.083,1.161,.497,brass,metal);
  m.panel(x,y+.983,z+.568,w-.8,.019,.021,gold,light);
  for(let i=-16;i<=16;i++)m.panel(x+i*(w-.947)/33,y+.616,z+.576,.042,.696,.034,oak,wood);
  sign(m,x,y+.666,z+.651,txt,en,0,min(w*.42,1.926));
  m.panel(x+.846,y+1.281,z,.414,.292,.042,slate,metal,.014,[-.126,0,0]);
  m.panel(x+.846,y+1.139,z+.052,.31,.031,.266,brass,metal);
  m.panel(x+.846,y+1.281,z+.023,.369,.251,.009,0x37645f,solid,0,[-.126,0,0]);
  for(let i=0;i<3;i++)m.panel(x+.797,y+1.333-i*.047,z+.023+i*.006,.177-i*.024,.008,.007,sand,solid,0,[-.126,0,0]);
  m.panel(x+.949,y+1.24,z+.033,.057,.046,.01,mint,solid,0,[-.126,0,0]);
  lathe(m,x-1.114,y+1.136,z,[[.069,0],[.118,.153],[.043,.264],[.041,.29]],ocean,solid,18);
  needle(m,x-1.114,y+1.406,z,.265,39,true);
  body(x,y,z,w+.16,1.227,1.241)
 }
 // The north shore shares a thin stone apron. Leave a real recess in the
 // slab for the pool (no water shader floating over a normal walking floor).
 function apron(){
  const m=batch('海堤 · 水院基座',-35,2,-107,401,root,true);
  for(let [a,b,c,e] of [[-59.58,-10.821,-118.664,-116.282],[-59.58,-10.821,-107.113,-95.741],
    [-59.58,-56.775,-116.282,-107.113],[-40.875,-10.821,-116.282,-107.113]])
    m.panel((a+b)*.5,1.424,(c+e)*.5,b-a,.46,e-c,slate,stone);
  for(let i=0;i<9;i++)for(let z of [-116.88,-103.719])m.disc(-57.168+5.421*i,.41,z,.315,1.894,steel,stone,12);
  const strip=(x0,x1,z0,z1,h=2,c=white)=>{
   m.panel((x0+x1)/2,h-.207,(z0+z1)/2,x1-x0,.414,z1-z0,c,stone);
   floor((x0+x1)/2,h,(z0+z1)/2,x1-x0,z1-z0,.418)
  };
  strip(-59.5,-10.89,-118.61,-116.284);
  strip(-59.5,-10.89,-107.114,-95.74);
  strip(-59.5,-56.775,-116.284,-107.114);
  strip(-40.875,-10.89,-116.284,-107.114);
  strip(-59.4,-22.971,-95.74,-93.889,1.986);
  strip(-22.971,-10.89,-95.74,-93.892,1.824);
  fen(m,[-11.022,-110.001],[-11.022,-101.379],2);
  for(let x of [-59.504,-10.886])m.panel(x,1.812,-107.146,.046,.075,22.922,brass,metal);
  for(let x of [-56.416,-53.416,-50.416,-47.416,-44.416,-41.416,-38.416,-35.416,-32.416,-29.416,-26.416,-23.416,-20.416,-17.416,-14.416]){
   m.panel(x,2.006,-101.506,.012,.005,11.113,0xc5c5bc,solid)
  }
  for(let k=0;k<6;k++)m.panel(-35.174,2.008,-96.887-1.856*k,48.594,.005,.012,0xbbc0b9,solid);
  fen(m,[-59.368,-118.418],[-11.022,-118.418],2);
  fen(m,[-59.368,-118.418],[-59.368,-104.609],2);
  fen(m,[-11.022,-118.418],[-11.022,-110.001],2);
  fen(m,[-11.022,-101.379],[-11.022,-97.662],2);
  for(let x of [-58.27,-39.651,-14.199]){
   m.disc(x,2.396,-117.349,.132,.816,slate,metal,12);
   m.disc(x,2.836,-117.349,.137,.212,gold,light,12);
   m.disc(x,2.967,-117.349,.151,.053,brass,metal,12);
   body(x,2,-117.349,.283,.993,.283)
  }
  m.end()
 }
 function cabana(){
  const m=batch('澜庭 · 无边水院',-49,2,-109,238,root,true),d=batch('澜庭 · 日光席',-49,3,-108,154);
  const cx=-48.825,cz=-111.699;
  // Raised coping and submerged continuous access steps on the short sides.

  // Continuous submerged treads, in a local surface override only. The
  // original shore is retained beyond the coping and under the other venues.
  game.surface((x,z)=>{
   const d=min(7.946-abs(x-cx),4.581-abs(z-cz));
   if(d<0)return null;
   return 1.7-.221*min(3,Math.floor(d/.663))
  });
  for(let j=0;j<3;j++)for(let k of [-1,1]){
   const yu=1.7-.221*j,inset=(j+.5)*.663;
   m.panel(cx,yu-.11,cz+k*(4.581-inset),15.89-2*j*.663,.22,.663,foam,stone);
   m.panel(cx+k*(7.946-inset),yu-.11,cz,.663,.22,9.162-2*(j+1)*.663,foam,stone)
  }
  for(let k of [-1,1]){
   const z=cz+k*4.657;
   m.panel(cx,2.043,z,16.075,.084,.168,0xcee3d8,stone);
   for(let j=0;j<6;j++)m.panel(cx,1.781+j*.042,z-.076*k,15.881,.031,.019,j%2?pine:foam,solid);
   floor(cx,2.084,z,16.074,.164,.083);
   const x=cx+k*7.99;
   m.panel(x,2.043,cz,.112,.084,9.392,white,stone);
   floor(x,2.084,cz,.113,9.39,.083);
   m.panel(x-.331*k,1.773,cz,.562,.196,9.138,0x38777c,stone);
   floor(x-.331*k,1.871,cz,.562,9.138,.166)
  }
  plate(d,plan(cx,cz,15.891,9.16,.031),cx,2.038,cz,foam,water);
  for(let x of [-55.723,-53.878]){
   d.pipe([[x,2,-106.442],[x,2.684,-106.59],[x,2.724,-107.065],[x,2.61,-107.462],[x,1.732,-107.513]],.038,0xbac9cb,metal,8);
   body(x,1.67,-106.996,.084,1.089,1.171)
  }
  for(let j=0;j<3;j++)m.pole([-55.723,1.745+.147*j,-107.515],[-53.878,1.745+.147*j,-107.515],.049,steel,metal,10);
  for(let j=0;j<4;j++)chaise(d,-52.941+j*3.071,2,-104.63,PI,j%2?pine:fig);
  for(let j=0;j<2;j++){
   const x=-51.438+6.142*j,z=-103.578;
   d.disc(x,3.478,z,.037,2.957,walnut,wood,12);
   body(x,2,z,.165,2.749,.165);
   lathe(d,x,2,z,[[.259,0],[.242,.1],[.085,.161]],brass,metal,16);
   for(let k=0;k<18;k++){
    const a=k*TAU/18,p=(a,r,h)=>[x+cos(a)*r,4.956-h,z+sin(a)*r];
    const b=a+TAU/18;
    d.face(p(a,.039,0),p(a,1.663,.504),p(b,1.663,.504),p(b,.039,0),k%3?white:0x6d988e,linen);
    d.face(p(a,1.663,.504),p(a,1.655,.682),p(b,1.655,.682),p(b,1.663,.504),k%3?white:0x779f92,linen);
    d.pole(p(a,.079,.065),p(a,1.648,.535),.014,oak,wood,5)
   }
   body(x,4.29,z,2.924,.663,2.924,'roof')
  }
  // A changing alcove with duckboards, towel shelf, shower valves and brass rain head.
  arc(m,-57.637,2,-100.971,.537,3.441,6.118,.248,slate);
  body(-57.637,2,-100.971,.548,3.441,6.118);
  for(let i=0;i<24;i++)m.panel(-57.328,3.716,-103.625+i*.238,.114,3.411,.077,oak,wood);
  for(let z of [-102.18,-99.769]){
   for(let j=0;j<12;j++)d.panel(-56.517,2.041,z-.862+j*.156,1.411,.067,.139,oak,wood);
   for(let j of [-1,1])d.pole([-57.261,3.139,z+j*.141],[-57.056,3.139,z+j*.141],.071,steel,metal,14);
   d.pipe([[-57.214,3.201,z],[-57.17,4.26,z],[-57.021,4.425,z],[-56.462,4.412,z],[-56.418,4.339,z]],.023,steel,metal,8);
   d.disc(-56.416,4.329,z,.223,.065,steel,metal,24)
  }
  for(let z of [-103.55,-100.977,-98.46]){
   screen(m,-56.604,2,z,1.445,2.66,0,0xb1c9bf);
   m.panel(-55.958,3.323,z,.073,2.631,.096,brass,metal)
  }
  sign(d,-57.189,4.974,-101.04,'澜庭水院','P O O L     /     S H O W E R',PI/2,2.41);
  call(-55.496,2,-100.126,1.749,'水院 · 冲洗',()=>Life9.service('shower'));
  call(-54.751,1.479,-108.17,1.986,'澜庭 · 水边小憩',()=>pause('澜庭 · 水边小憩',-54.68,2.784,-109.239,.497,-.099));
  call(cx,1.037,cz,3.187,'澜庭 · 临水看船',()=>pause('澜庭 · 听潮',cx,2.562,cz-.714,0,-.057));
  poolHouse(d);
  shadeDeck(d);
  m.end();d.end()
 }
 const landings=[[-19.3,2,-102.27],[-19.3,7.4,-102.27],[-19.3,12.8,-102.27]];
 function ride(){
  Trips.pick('澜庭会所 · 电梯','三层朝海，一层西边是泳池。',landings.map(([x,y,z],i)=>[i+1+'F　'+['临海西点房','芳疗与理疗','日落花园'][i],i===0?'去泳池可走西廊':i===1?'也可走楼梯到一楼':'露台取景与双人休息',()=>Lift10.ride({id:'bayClub',title:'澜庭会所',levels,to:i+1,x,z,yaw:PI,pitch:-.052,depth:1.686,half:.926,clearance:13.97}),abs(P.y-y)<.7]))
 }
 function club(){
  const g=visibility(group('澜庭会所 · 海阶',root),-25,8,-107,421),m=model(g),d=batch('澜庭 · 室内陈设',-25,8,-107,76,g);
  // Two off-centre volumes wrap around a west terrace stair.
  deck(m,-25.57,7.4,-107.769,22.55,18.748,3.471);
  deck(m,-23.93,12.8,-107.886,19.032,16.387,4.84,.642);
  const q=plan(-25.57,-107.769,22.19,18.38,3.291,5);
  each(q,(a,b,i)=>{
   if(i===11)fen(m,a,[-36.665,-111.847],7.4);
   else if(i===0||i===17||i===23||i===5)fen(m,a,b,7.4);
   else if(i>=14||i<=10)fen(m,a,b,7.4)
  });
  handrail(m,-23.93,12.8,-107.886,19.032,16.387,4.84);
  // Glass bays have three open axes at street level and a central door upstairs.
  for(let i=0;i<2;i++){
   const y=levels[i],x=i?-24.016:-25.638,z=-107.914,W=i?16.761:19.936,D=i?13.588:15.557,h=i?4.747:4.913;
   const f=plan(x,z,W,D,3.113,7);
   each(f,(a,b,j)=>{
    if(j===7){
     const mid=i?-25.091:-26.678;
     fen(m,a,[mid+2.32,a[1]],y,h);fen(m,[mid-2.32,a[1]],b,y,h)
    }else if(j===15){
     const mid=i?-110.544:-106.059;
     fen(m,a,[a[0],mid+1.827],y,h);fen(m,[b[0],mid-1.827],b,y,h)
    }else if(j===31&&!i){
     fen(m,a,[a[0],-108.562],y,h);fen(m,[b[0],-104.427],b,y,h)
    }else fen(m,a,b,y,h)
   });
   for(let k of [-1,1])for(let u of [-1,1])post(m,x+k*(W/2-1.867),y,z+u*(D/2-1.948),h,.268);
   for(let k of [-1,1]){
    for(let j=0;j<11;j++){
     let u=x+k*(W*.5+.128),v=z-4.096+.431*j;
     if(k===-1||!i&&v> -108.812)continue;
     m.panel(u,y+h*.5,v,.291,h,.087,oak,wood,0,[0,.381,0])
    }
   }
   for(let j=-7;j<=7;j++){
    m.panel(x+j*.83,y+h-.115,z,.078,.167,D-1.393,walnut,wood);
    if(j%2===0)m.panel(x+j*.83+.045,y+h-.186,z,.018,.024,D-1.46,gold,light)
   }
  }
  // Twin window seats and a ribbon light advertise the sea-facing facade.
  for(let k of [-1,1]){
   const u=-25.66+k*5.931;
   arc(d,u,2,-113.981,2.347,.135,.751,.291,slate,wood);
   arc(d,u,2.133,-113.981,2.541,.368,.879,.34,oak,wood);
   d.panel(u,2.584,-113.981,2.474,.197,.813,pearl,linen,.086);
   d.panel(u,2.839,-114.25,2.521,.728,.234,pine,linen,.077);
   body(u,2,-113.981,2.518,.964,.894);
   call(u,2,-112.938,1.165,'临窗软席 · 看水院',()=>pause('澜庭 · 窗边',u,3.394,-113.936,-k*2.715,-.107,68));
   urn(d,u-k*1.879,2,-114.174,.841)
  }
  for(let i=0;i<4;i++){
   const x=-32.049+1.712*i;
   d.panel(x,6.074,-115.727,1.634,.053,.114,gold,light);
   Skyline9.lamp(x,6.074,-115.727,.331,.129,.776)
  }
  // Accessible west promenade steps and a folded brass spine.
  const sx=-38.194,sz=-100.132,rise=5.4/30,run=12.138/30;
  for(let i=0;i<30;i++){
   const y=2+(i+1)*rise,z=sz-(i+.5)*run;
   m.panel(sx,y-.157,z,2.503,.314,run+.002,pearl,stone);
   body(sx,y-.326,z,2.504,.326,run,'stair');
   m.panel(sx,y-.076,z+run*.5,2.48,.031,.015,brass,metal);
   for(let k of [-1,1])body(sx+k*1.197,y-.181,z,.092,1.218,run,'rail')
  }
  for(let k of [-1,1]){
   const x=sx+k*1.197;
   m.pole([x,3.156,sz],[x,8.556,sz-12.138],.042,brass,metal,10);
   m.face([x,2.079,sz],[x,3.136,sz],[x,8.536,sz-12.138],[x,7.473,sz-12.138],foam,glass);
   m.pole([x,1.937,sz],[x,7.34,sz-12.138],.118,walnut,wood,9)
  }
  m.panel(-37.455,7.173,-113.836,4.128,.433,3.138,pearl,stone);
  floor(-37.455,7.4,-113.836,4.128,3.138,.448);
  fen(m,[-39.416,-112.27],[-39.416,-115.278],7.4);
  fen(m,[-39.416,-115.278],[-34.796,-115.278],7.4);
  for(let x of [-39.04,-36.179])post(m,x,2,-114.562,4.979,.151);
  for(let i=0;i<3;i++){
   const y=levels[i],h=i===2?3.351:4.819;
   arc(m,-19.3,y,-104.738,3.446,h,1.334,.532,slate,solid);
   body(-19.3,y,-104.738,3.471,h,1.337);
   for(let k of [-1,1]){
    m.panel(-19.3+.475*k,y+1.342,-104.031,.931,2.661,.075,steel,metal);
    m.panel(-19.3+.973*k,y+1.356,-103.982,.049,2.709,.036,gold,light)
   }
   sign(d,-19.3,y+2.991,-103.971,'电 梯','L I F T   /   '+(i+1),0,1.644);
   call(-19.3,y,-102.27,1.988,'澜庭 · 电梯',ride)
  }
  const pastryX=-26.321,pastryZ=-112.196,pastryId='bayPastry';
  counter(d,pastryX,2,pastryZ,7.943,'澜 庭','P Â T I S S E R I E');
  // Open-front glass vitrines. Keep the existing vase and till in the gap.
  const pastryGoods=[];
  for(let j of [-1,1]){
   const u=pastryX+j*2.537;
   d.panel(u,3.468,pastryZ-.458,2.198,.664,.029,foam,glass);
   d.panel(u,3.818,pastryZ,2.261,.046,.961,brass,metal);
   d.panel(u,3.785,pastryZ+.293,2.076,.018,.042,gold,light);
   for(let k of [-1,1]){
    d.panel(u+1.084*k,3.463,pastryZ,.024,.671,.916,foam,glass);
    d.panel(u+1.084*k,3.463,pastryZ+.444,.029,.671,.029,brass,metal)
   }
   const keys=j<0?['loaf','bread','bun']:['coffee','cake','juice'];
   keys.forEach((key,i)=>pastryGoods.push({key,x:j*2.537+(i-1)*.683,y:1.018+.108,z:-.048,scale:.933,tagZ:.356}))
  }
  for(let j=-2;j<=2;j++)lamp(d,pastryX+j*1.417,4.558-.166*cos(j),-112.003,6.91,.393);
  partial9.shopfront?.register({id:pastryId,name:'澜庭 · 西点房',x:pastryX,y:2,z:pastryZ,a:0,goods:pastryGoods});
  const pastrySale=call(pastryX,2,-110.373,4.284,'澜庭 · 选购西点',()=>{
   const dx=P.x-pastryX;
   const near=pastryGoods.reduce((a,b)=>abs(b.x-dx)<abs(a.x-dx)?b:a);
   return partial9.shopfront?.browse(pastryId,abs(dx)<1.39?'cake':near.key)
  });
  pastrySale.when=()=>abs(P.y-2)<.631&&P.z>pastryZ+.61&&P.z<pastryZ+3.017;
  for(let x of [-31.286,-22.59]){
   for(let z of [-108.527,-104.783]){
    lathe(d,x,2,z,[[.325,0],[.331,.046],[.166,.143],[.076,.639],[.556,.714]],brass,metal,24);
    d.disc(x,2.777,z,.684,.127,white,stone,32);
    body(x,2,z,1.21,.862,1.21);
    for(let k of [-1,1]){
     const u=x+k*1.076;
     d.disc(u,2.281,z,.262,.526,oak,wood,20);d.disc(u,2.577,z,.338,.129,foam,linen,22);
     for(let i=-6;i<6;i++){
      const p=(j,h)=>[u+.361*k*cos(.206*j),2+h,z+.368*sin(.206*j)];
      d.face(p(i,.486),p(i,.936),p(i+1,.936),p(i+1,.486),pine,linen)
     }
     body(u,2,z,.669,.927,.72);
     china(d,x+k*.291,2.842,z-.147*k,white);
     d.disc(x+k*.198,2.851,z+.244*k,.15,.018,white,solid,20);d.disc(x+k*.198,2.862,z+.244*k,.126,.007,sand,solid,20)
    }
    lamp(d,x,4.458,z,6.924,.452);
    call(x,2,z+1.07,1.591,'西点房 · 下午茶',()=>pause('澜庭 · 下午茶',x+.96,3.301,z,-PI/2,-.359,61,[
     ['KeyR','下午茶套餐',()=>{Trips.leave(true);Life9.open('service','bakery')}]
    ]))
   }
  }
  for(let x of [-27.47,-22.817]){
   chaise(d,x,7.4,-109.262,PI,x<-24?pine:fig,true);
   arc(d,x,7.413,-109.263,3.232,.024,4.718,.289,0xafb9a3,linen);
   lamp(d,x,9.608,-109.617,12.153,.394)
  }
  counter(d,-28.486,7.4,-104.899,4.653,'芳 疗','A R O M A');
  call(-28.486,7.4,-103.414,1.848,'芳疗 · 舒缓护理',()=>Trips.pick('澜庭 · 芳疗室','选择护理后可在窗边的理疗榻上休息。',[
   ['芳疗护理 · '+Citizen.catalog.services.wellness.price+' 岛币','恢复精力和饱腹，由岛民账户结算',async()=>{if(await Life9.pay('wellness'))pause('澜庭 · 芳疗护理',-27.47,8.607,-108.836,0,-.124)},true],
   ['静坐看海','免费休息，不扣费',()=>pause('澜庭 · 静坐',-22.817,8.587,-108.836,0,-.124)]
  ]));
  for(let k of [-1,1])urn(d,-24.592+k*5.097,7.4,-112.761,1.112);
  // Labelling, terry rolls and a stone oil tray on each treatment bed.
  for(let x of [-27.47,-22.817]){
   const u=x+.243;
   for(let i=0;i<2;i++){
    const a=u-i*.474;
    d.pole([a,8.427,-109.848],[a,8.427,-109.499],.114,white,linen,19);
    d.pole([a,8.427,-109.722],[a,8.427,-109.678],.117,pine,linen,18)
   }
   d.panel(x,8.339,-109.239,.683,.051,.383,walnut,wood,.023);
   for(let i=-1;i<=1;i++){
    const a=x+i*.159;
    lathe(d,a,8.365,-109.243,[[.048,0],[.061,.053],[.042,.135],[.031,.161],[0,.164]],i===1?fig:ocean,solid,12);
    d.disc(a,8.545,-109.243,.036,.051,brass,metal,10)
   }
  }
  // Crescent of timber rafters over a free-standing sunset garden.
  const timberTop=Skins10.create(0,0,0,.446);
  for(let j=0;j<35;j++){
   const u=j/34,{x,back,front}=sunProfile(u),z=.5*(back+front);
   const len=(front-back)/cos(.091),h=vaultPoint(u,z)[1]+.219;
   m.panel(x,h,z,.216,.443,len,oak,wood,0,[.091,0,0]);
   const cap=(k,s)=>[x+.108*k,h+.2215*cos(.091)-s*len*.5*sin(.091),z+.2215*sin(.091)+s*len*.5*cos(.091)];
   timberTop(cap(-1,-1),cap(-1,1),cap(1,1),cap(1,-1));
   if(j%4===0)m.panel(x+.103,h-.182,z,.019,.026,len-.041,gold,light,0,[.091,0,0])
  }
  vault(m);
  for(let x of [-27.95,-20.797]){
   chaise(d,x,12.8,-112.032,PI,pine);
   trough(d,x,12.8,-114.59,3.714,.921)
  }
  call(-24.131,12.8,-113.659,2.314,'会所 · 看海',()=>Trips.pick('澜庭 · 日落花园','远处是北向步桥和游艇泊位。',[
   ['临海坐坐','沿屋顶花园眺望海面',()=>pause('澜庭 · 北岸',-24.18,14.432,-115.714,.027,-.224),true],
   ['黄昏时刻','选择今天的光线',skyMenu]
  ]));
  sign(m,-26.628,5.912,-99.923,'澜 庭 会 所','T H E   S H O R E    /    1 – 3',0,3.621);
  for(let k of [-1,1])m.pole([-26.628+k*1.362,6.332,-99.93],[-26.628+k*1.362,6.92,-99.93],.018,brass,metal,6);
  ceilingTide(d);
  grounds(d);
  m.end();d.end()
 }
 // Flower conservatory. Curved glass ribs are fitted to a shallow catenary.
 const petals=[],jets=[];
 let scheme=0,fountainOn=true;
 function chapel(){
  const m=batch('栖花 · 婚礼温室',-10,6,-86,306,root,true),d=batch('栖花 · 花桌与长椅',-10,4,-86,75);
  const x=-10.682,z=-86.281;
  arc(m,x,1.502,z,18.584,.312,15.952,2.196,pearl);
  floorArea(x,z,18.526,16.481,0,1.814);
  deck(m,x,2,z,17.643,15.046,2.013,.254);
  m.panel(x,1.711,-94.889,3.527,.538,2.588,pearl,stone);
  floorArea(x,-94.889,3.527,2.588,0,1.982);
  for(let k of [-1,1]){
   m.panel(x+k*1.292,2.017,z,.032,.021,14.346,brass,metal);
   const u=x+k*6.889;
   if(k===1){
     // Move just the work bay outside the existing florist footprint.
     // The retained deck has enough depth for this projecting window.
     const a=z-4.353,b=z-.779,q=-2.779;
     fen(m,[u,z-6.303],[u,a],2,3.971);
     fen(m,[u,a],[q,a],2,3.971);fen(m,[q,a],[q,b],2,3.971);
     fen(m,[q,b],[u,b],2,3.971);fen(m,[u,b],[u,z+6.303],2,3.971);
     m.panel((u+q)*.5,5.966,(a+b)*.5,u-q<0?q-u+.117:u-q+.117,.164,b-a+.147,oak,wood);
     for(let side of [a,b])post(m,q,2,side,3.932,.098)
   }else fen(m,[u,z-6.303],[u,z+6.303],2,3.971);
   for(let j=0;j<7;j++){
    const v=z-5.98+j*1.989;
    if(k<0||v<z-4.353||v>z-.779)post(m,u,2,v,3.992,.096)
   }
   for(let j of [-1,1]){
    fen(m,[u,z+j*5.956],[x+k*2.112,z+j*5.956],2,3.938);
    post(m,x+k*2.076,2,z+j*5.956,3.978,.142)
   }
  }
  const shellSurface=Skins10.create(0,0,0,.148);
  for(let i=0;i<11;i++)for(let j=0;j<22;j++){
   const f=(a,b,h=0)=>{const u=(a+j)*PI/22;
    return [x+6.978*cos(u),5.873+4.807*sin(u)+.48*sin(u)*cos(PI*(i+b)/11)+h,z+((i+b)/11-.5)*12.193]
   };
   m.face(f(0,0),f(0,1),f(1,1),f(1,0),foam,glass);
   shellSurface(f(0,0),f(0,1),f(1,1),f(1,0));
   if(i%2===0||i===5){
    m.face(f(0,0,.127),f(0,.197,.127),f(1,.197,.127),f(1,0,.127),white,stone);
    m.face(f(0,0,-.165),f(1,0,-.165),f(1,0,.13),f(0,0,.13),white,stone);
    m.face(f(0,0,-.165),f(1,0,-.165),f(1,.19,-.165),f(0,.19,-.165),i%4?brass:gold,i%4?metal:light)
   }
   if(j%2===0)m.face(f(0,0,.039),f(0,1,.039),f(.058,1,.039),f(.058,0,.039),brass,metal);
   if(i===0||i===10){
    const j0=i===0?0:1,a=f(0,j0),b=f(1,j0);
    m.face(a,b,[b[0],5.873,b[2]],[a[0],5.873,a[2]],foam,glass);
    m.pole(a,b,.123,pearl,stone,8);
    if(j%2===0&&j!==0)m.pole(a,[a[0],5.88,a[2]],.032,brass,metal,7)
   }
  }
  for(let j of [-1,1]){
   m.panel(x,5.919,z+6.084*j,13.894,.183,.237,white,stone);
   sign(m,x,5.766,z+6.294*j,'栖 花','G L A S S H O U S E',j===1?0:PI,2.641)
  }
  for(let k of [-1,1]){
   for(let j=-1;j<=1;j++){
    const u=x+k*3.464,v=z+.582+j*1.527+(j===-1?.196:0);
    arc(d,u,2.378,v,2.347,.149,.648,.159,oak,wood);
    d.panel(u,2.579,v,2.212,.135,.581,white,linen,.061);
    d.panel(u,2.771,v+.305,2.336,.567,.126,oak,wood,.06,[.16,0,0]);
    for(let i of [-1,1])d.panel(u+i*.799,2.204,v,.092,.416,.567,brass,metal);
    body(u,2,v,2.341,1.044,.77)
   }
   for(let j of [-1,1])urn(d,x+k*5.783,2,z+4.746*j,.992);
   // Two east planters give way to a low counter facing the centre aisle.
   for(let j=k===1?2:0;j<5;j++){
    const u=x+k*5.954,v=z-2.977+j*1.436;
    arc(d,u,2,v,1.276,.732,1.532,.421,pearl);
    needle(d,u,2.736,v,1.166,j+7,true);
    body(u,2,v,1.237,1.246,1.532)
   }
   call(x+k*3.27,2,z+3.619,1.516,'花房 · 观礼席',()=>pause('栖花 · 观礼席',x+k*3.32,3.459,z+2.076,-k*.427,.054))
  }
  const florId='bayFlowers',florX=x+5.954,florZ=z-2.649;
  // Keep the sales face exactly in place and recess the case into its base.
  // Allow working clearance between the guest side and the wrapping bench.
  const caseX=florX-.075;
  arc(d,caseX,2,florZ,.927,.888,2.72,.213,pine,wood);
  arc(d,caseX,2.882,florZ,.991,.117,2.796,.206,white,stone);
  arc(d,caseX,2.12,florZ,.948,.053,2.761,.217,brass,metal);
  body(caseX,2,florZ,.991,.999,2.796,'counter');
  sign(d,florX-.581,2.571,florZ,'栖花 · 花礼','B O U Q U E T',-PI/2,1.54);
  const gifts=['postcard','flowers','shell'];
  partial9.shopfront?.register({id:florId,name:'栖花 · 花礼',x:florX,y:2,z:florZ,a:-PI/2,
   goods:gifts.map((key,i)=>({key,x:(i-1)*.833,y:.882+.117,z:-.036,scale:1.083,tagZ:.356}))});
  const flowerSale=call(florX-1.457,2,florZ,1.706,'栖花 · 选购花礼',()=>{
   const i=clamp(Math.round((P.z-florZ)/.833)+1,0,2);
   return partial9.shopfront?.browse(florId,gifts[i])
  });
  flowerSale.when=()=>abs(P.y-2)<.631&&P.x<florX-.571;
  const az=z-3.728;
  for(let k of [-1,1]){
   d.pole([x+k*2.162,2,az],[x+k*2.162,4.674,az],.054,brass,metal,10);
   body(x+k*2.162,2,az,.471,3.222,.674)
  }
  for(let j=0;j<34;j++){
   const p=t=>[x+2.162*cos(t*PI/34),4.674+2.162*sin(t*PI/34),az];
   d.pole(p(j),p(j+1),.059,brass,metal,8);
   needle(d,...p(j+.5),.298,6+j)
  }
  for(let j=0;j<3;j++){
   const b=model(group('婚礼花材 '+j,d.parent),false),c=[0xf1dfd6,0xe6a8a6,0xb5bfd7][j];
   for(let k=0;k<47;k++){
    const a=PI*(k+.25)/47,s=.149+.083*hash(k,5);
    const u=x+2.162*cos(a),v=4.674+2.162*sin(a),h=az+.144+.123*sin(7*a);
    for(let i=0;i<7;i++){
     const theta=i*TAU/7;
     const p=(t,w,f)=>[u+s*(t*cos(theta)-w*sin(theta)),v+s*(t*sin(theta)+w*cos(theta)),h+s*f];
     b.face(p(0,0,0),p(.39,.32,.29),p(.92,.217,.156),p(.756,-.39,.16),k%4?c:white,solid)
    }
    b.pole([u,v,h],[u,v,h+.055],.048,gold,metal,8)
   }
   extraBloom(b,j,c);const g=b.end();g.visible=j===0;petals.push(g)
  }
  for(let i=-2;i<=2;i++)for(let j of [-1,1]){
    const dx=j*(3.467+.18*sin(i));
    const cap=5.873+(4.807+.48*cos(PI*(.5+1.513*i/12.193)))*sqrt(1-(dx/6.978)**2);
    lamp(d,x+dx,5.407+.219*cos(i),z+1.513*i,cap,.251)
  }
  function bouquet(){
   Trips.pick('栖花 · 花艺布置','选择拱门上的花材，按空格把照片留在旅行纪念册。',[
    ...['白栀与金蕊','玫瑰粉','鸢尾蓝'].map((name,i)=>[name,'更换现场花材并取景',()=>{
     scheme=i;petals.forEach((g,k)=>g.visible=k===i);
     pause('栖花 · '+name,x,4.23,z+3.781,0,.031,54)
    },i===scheme]),
    ['花礼柜台','花房东侧可挑选花束、挂坠和明信片',()=>toast('沿观礼席外侧走到东窗下的花礼柜台。',3)]
   ])
  }
  call(x,2,z-1.717,2.236,'花房 · 选花与取景',bouquet);
  glassGarden(d);
  m.end();d.end()
 }
 // South forecourt: a small open pergola frames the approach. The old
 // library and the overhead pedestrian bridge have independent clearances.
 function court(){
  const m=batch('露庭 · 喷泉与花廊',-51,4,-51,238,root,true),d=batch('露庭 · 茶席',-51,3,-51,75);
  const x=-51.93,z=-51.746;
  arc(m,x,1.394,z,20.43,.404,9.278,2.618,pearl);
  floorArea(x,z,20.346,9.197,0,1.798);
  m.panel(-45,1.621,-57.521,5.127,.21,2.683,pearl,stone);
  floorArea(-45,-57.521,5.123,2.713,0,1.726);
  deck(m,x,1.943,z,19.519,8.422,2.421,.214);
  const fx=-51.796,fz=-51.646;
  lathe(m,fx,1.923,fz,[[2.176,.0],[2.396,.167],[2.34,.311],[2.526,.411],[2.514,.531],[2.332,.563],[2.261,.414]],pearl,stone,60);
  m.disc(fx,2.418,fz,2.349,.033,foam,water,64);
  m.hoop(fx,2.276,fz,2.423,.025,brass,metal,'y',60);
  m.hoop(fx,2.374,fz,2.504,.018,gold,light,'y',60);
  for(let j=0;j<20;j++){
   const p=t=>[fx+2.418*cos(t*TAU/20),fz+2.418*sin(t*TAU/20)];
   edge(p(j),p(j+1),1.94,.547,.22)
  }
  body(fx,1.943,fz,3.353,.534,3.353);
  fountain(m,fx,fz);
  const spray=new T.MeshBasicMaterial({color:0xb0e2e2,transparent:true,opacity:.612,depthWrite:false,side:T.DoubleSide});
  const b=model(group('泉线',m.parent,fx,2.449,fz),false);
  for(let i=0;i<14;i++){
   const a=TAU*i/14;
   const path=Array.from({length:10},(_,j)=>{
    const t=j/9,u=1.954-1.313*t;return [u*cos(a),(.83+.16*(i%3))*4*t*(1-t),u*sin(a)]
   });
   b.pipe(path,.0175,white,spray,5,12);
   for(let j=0;j<4;j++){
     const t=.73+.081*j,u=1.954-1.313*t;
     const p=[u*cos(a-.012),(.83+.16*(i%3))*4*t*(1-t)-.052,u*sin(a-.012)];
     for(let k=0;k<2;k++){
       const x=k?.012:0,z=k?0:.012;
       b.face([p[0]-x,p[1],p[2]-z],[p[0],p[1]+.028,p[2]],[p[0]+x,p[1],p[2]+z],[p[0],p[1]-.011,p[2]],white,spray)
     }
   }
   m.disc(fx+1.954*cos(a),2.463,fz+1.954*sin(a),.068,.06,brass,metal,12)
  }
  jets.push(b.end());
  call(fx+3.114,1.943,fz,1.716,()=>fountainOn?'露庭 · 暂停喷泉':'露庭 · 开启喷泉',()=>{fountainOn=!fountainOn;jets[0].visible=fountainOn;toast(fountainOn?'水声又回到了露庭。':'露庭的喷泉已暂停。')});
  for(let k of [-1,1])for(let j of [-1,1])post(m,-57.712+k*1.619,1.943,z+2.731*j,3.831,.15);
  for(let i=0;i<18;i++){
   const u=-60.542+i*.333,v=z+.22*cos(i*.34),h=5.988+.265*cos(i*.32);
   m.panel(u,h,v,.159,.361,6.774,oak,wood,0,[.041,0,0]);
   body(u,h-.322,v,.194,.623,6.715,'roof');
   if(i%3===1)m.panel(u,h-.193,v,.071,.023,6.722,gold,light,0,[.041,0,0])
  }
  for(let k of [-1,1])m.panel(-57.729,5.792,z+k*2.731,6.051,.252,.194,brass,metal);
  trough(d,-57.683,1.943,z+3.372,4.858,.853);
  for(let k of [-1,1]){
   const v=z+1.344*k;
   arc(d,-57.698,2.201,v,3.126,.264,.978,.331,oak,wood);
   d.panel(-57.698,2.536,v,3.056,.195,.921,pearl,linen,.096);
   d.panel(-57.698,2.749,v+k*.43,3.145,.667,.171,foam,linen,.082);
   for(let j of [-1,1])d.panel(-57.698+j*1.092,2.842,v+k*.198,.49,.499,.203,j===k?fig:pine,linen,.099,[.212*k,j*.194,.154]);
   body(-57.698,1.943,v,3.137,1.157,1.064,'seat')
  }
  d.disc(-57.698,2.227,z,.483,.557,oak,wood,27);
  d.disc(-57.698,2.543,z,.667,.109,white,stone,32);

  body(-57.698,1.943,z,1.162,.732,1.151,'seat');
  lamp(d,-57.698,4.216,z,5.776,.552);
  call(-56.473,1.943,z,1.657,'花廊 · 看喷泉',()=>pause('露庭 · 竹影茶席',-56.706,3.336,z+1.253,1.374,-.117));
  teaHouse(d);
  m.end();d.end()
 }
 // The canopy and perimeter planting are medium-distance geometry, so an
 // arrival by boat still reads the pool and the planted terraces.
 function borders(){
  const m=batch('澜庭 · 立体植栽与遮阳',-33,8,-105,165,root,true);
  for(let [x,y,z,w,s] of [[-24.672,7.4,-116.419,11.462,.72],[-28.883,7.4,-99.207,5.993,.65],
   [-22.14,7.4,-99.213,4.527,.59],[-24.673,12.8,-100.562,6.482,.651],
   [-43.743,2,-94.858,2.296,.766],[-52.637,2,-95.122,7.637,.856],
   [-53.791,2,-117.584,3.114,.671],[-44.742,2,-117.592,5.773,.736],
   [-27.341,2,-117.311,8.887,.696],[-17.149,2,-117.019,3.456,.723],
   [-18.296,2,-98.728,5.114,.813],[-31.817,2,-98.683,5.144,.754]]){
   trough(m,x,y,z,w,s);
   if(y>3)for(let j=.359;j<w-.29;j+=.437){
    const px=x-w/2+j,k=z< -107?-1:1,drop=.428+.655*hash(Math.floor(j*19),21);
    for(let t=0;t<6;t++){
     const p=(a,b)=>[px+a+.087*sin(t),y+.743-(t+b)*drop/5,z+k*(.571+.617*t/5)];
     m.face(p(0,0),p(-.22,.72),p(-.067,1.36),p(.20,.428),t%2?0x406942:0x649052,solid)
    }
   }
  }
  for(let j of [-1,1]){
   // Rhythm of the terrace nosings and the curved bronze sun screens.
   const y=j===1?7.4:12.8,x=j===1?-25.57:-23.93,z=j===1?-107.769:-107.886;
   const W=j===1?22.55:19.032,D=j===1?18.748:16.387,R=j===1?3.471:4.84;
   const q=plan(x,z,W+.297,D+.297,R+.149,10);
   skin(m,q,y-.431,.291,pearl,stone);
   skin(m,q,y-.139,.021,brass,metal);
   skin(m,q,y-.474,.038,slate,metal);
   const start=j===1?-30.988:-28.633;
   for(let t=0;t<10;t++){
    const u=start+t*.377,v=j===1?-115.918:-114.826;
    m.panel(u,y-2.837,v,.12,4.963,.383,t%3?oak:brass,t%3?wood:metal,0,[0,.397,0])
   }
   body(start+1.691,y-5.372,j===1?-115.918:-114.826,3.612,4.997,.376);
   if(j===1)for(let k of [-1,1])for(let z of [-115.25,-100.272]){
    const u=-25.638+k*7.669;
    lamp(m,u,4.968,z,6.82,.294)
   }
  }
  for(let x of [-58.413,-42.092,-13.115]){
   urn(m,x,2,-99.072,1.072);
   m.disc(x+.52,2.72,-99.043,.051,1.411,brass,metal,11);
   m.disc(x+.52,3.496,-99.043,.147,.422,gold,light,13);
   m.disc(x+.52,3.717,-99.043,.162,.046,brass,metal,12)
  }
  for(let j of [-1,1])for(let k of [-1,1]){
   const x=-10.682+j*6.151,z=-86.281+6.936*k;
   trough(m,x,2,z,3.526,.852);
   post(m,x+j*.591,2,z,1.491,.076);
   m.disc(x+j*.591,3.644,z,.138,.41,gold,light,14)
  }
  // A small sculpted corner marker and a low woven barrier at the water.
  for(let k of [-1,1]){
   const x=-10.682+k*1.586;
   m.pole([x,2,-79.505],[x,3.02,-79.505],.038,brass,metal,10);
   m.disc(x,3.059,-79.505,.09,.131,gold,light,14);
   body(x,2,-79.505,.117,1.12,.117)
  }
  m.end()
 }
 // Low silver-green trees with asymmetrical crowns soften the join to the
 // hotel. Independent from the procedural palms and the road system.
 function gardenTree(m,x,y,z,s,t){
  lathe(m,x,y,z,[[.538,0],[.643,.136],[.758,.731],[.734,.786],[.571,.786],[.562,.764],[0,.764]],pearl,stone,24);
  m.disc(x,y+.197,z,.675,.05,brass,metal,22);
  m.pipe([[x,y+.728,z],[x+.016,y+1.557*s,z+.031],[x-.234*s,y+2.032*s,z-.185],[x-.319*s,y+2.811*s,z-.156]],.083*s,walnut,wood,7,8);
  for(let j=0;j<8;j++){
   const a=j*2.399+t,u=x+1.072*cos(a)*s,v=z+1.172*sin(a)*s,h=y+s*(1.938+hash(j,t)*1.047);
   m.pole([x-.072,y+1.581*s,z],[u,h,v],.041*s,walnut,wood,6);
   needle(m,u,h-.103,v,.641*s,j+197,j%3===1)
  }
  needle(m,x,y+.733,z,.785,t,true);
  body(x,y,z,1.352,2.849*s,1.352)
 }
 function accents(){
  const m=batch('澜庭 · 花台与门庭',-28,7,-103,129,root,true);
  for(let [x,y,z,s,t] of [[-17.39,12.8,-110.724,.842,1],[-30.889,12.8,-106.49,.998,2],[-58.297,2,-108.561,1.2,3],[-35.618,2,-97.889,1.124,4],[-14.313,2,-115.892,1.116,5],[-41.73,2,-102.708,.959,6]])gardenTree(m,x,y,z,s,t);
  // Narrow moulded soffit on the upper terrace.
  for(let side of [-1,1]){
   const p=(a,h)=>{
     const {x,back,front}=sunProfile(a),z=side===1?front:back;
     return [x,vaultPoint(a,z)[1]+.219+h,z+.026*side]
   };
   for(let j=0;j<34;j++){
    const a=j/34,b=(j+1)/34;
    m.face(p(a,-.287),p(a,.224),p(b,.224),p(b,-.287),white,stone);
    m.face(p(a,-.323),p(a,-.289),p(b,-.289),p(b,-.323),gold,light)
   }
  }
  // A screen wraps the back of the courtyard shower, toward the arrival jetty.
  for(let j=0;j<28;j++){
   const z=-103.763+.21*j;
   m.panel(-57.969,3.701,z,.221,3.351,.062,oak,wood,0,[0,.343,0])
  }
  for(let j of [2.186,5.248])m.panel(-58.035,j,-100.941,.149,.062,5.71,brass,metal);
  // Warm ivory ribbons, petals, wax tapers and a continuous silk runner.
  const x=-10.682;
  m.panel(x,2.019,-85.923,2.197,.021,11.242,0xeee5d2,linen);
  for(let k of [-1,1]){
   for(let j=0;j<3;j++)m.panel(x+k*(.937+j*.051),2.034,-85.923,.021,.008,11.147,j===1?oak:brass,linen);
   for(let j=0;j<4;j++){
    const u=x+k*1.823,z=-83.184-j*1.161;
    m.disc(u,2.062,z,.21,.1,brass,metal,15);
    for(let i=-1;i<=1;i++){
     const h=.321+.126*(i+1);
     m.disc(u+.109*i,2.124+h/2,z,.049,h,white,linen,12);
     m.bulb(u+.109*i,2.149+h,z,.016,.039,.017,gold,light)
    }
    body(u,2,z,.35,.633,.329)
   }

   for(let j=0;j<17;j++){
    const v=j/16;
    const p=(u,h)=>[x+k*(2.103+.273*sin((v+h)*PI*1.5)+u),4.737-2.633*(v+h),-89.777+.078*cos(5*(v+h))];
    if(j<16)m.face(p(-.073,0),p(.089,0),p(.083,.069),p(-.082,.069),white,linen)
   }
  }
  m.end()
 }
 // Close-range joinery shares material batches per room. Keep the sunshades,
 // walls, counters and circulation in the normal building distance pass.
 const cedar=0x965839,ink=0x1d3237,sand=0xe9cfac,mint=0xa1c4b8,petal=0xe7a49b,apricot=0xd48759;
 const pair=[-1,1],rooms=[];
 function layer(label,x,y,z,r){
   const g=group(label,root);
   rooms.push({g,x,y,z,r,skin:true});return model(g,false)
 }
 function studio(label,x,y,z,r,f,above=6.8){
   const g=group(label,root),m=model(g,false);
   f(m);m.end();rooms.push({g,x,y,z,r,above});return g
 }
 detailCallbacks.push((cam,quality)=>{
   const {x,y,z}=cam.position,k=quality===0?.73:quality===1?.87:1;
   for(const a of rooms){
     const near=(x-a.x)**2+(z-a.z)**2<(a.r*k)**2;
     const inClub=x> -32&&x< -16.4&&z> -114&&z< -101.7;
     a.g.visible=near&&(a.skin?(!inClub||y>=a.y-.1&&(a.y>12||y<a.y+5.4)):y>a.y-.25&&y<a.y+a.above)
   }
 });
 function braid(m,p,n,w,c,M){
   for(let j=0;j<n;j++)m.face(p(j/n,-w),p(j/n,w),p((j+1)/n,w),p((j+1)/n,-w),c,M)
 }
 function rod(m,a,b,r,c=brass,M=metal,n=6){m.pole(a,b,r,c,M,n)}
 function tile(m,x,y,z,w,d,a,c,M=solid){
   const p=(u,v)=>[x+u*cos(a)+v*sin(a),y,z+v*cos(a)-u*sin(a)];
   m.face(p(-w/2,-d/2),p(-w/2,d/2),p(w/2,d/2),p(w/2,-d/2),c,M)
 }
 function turned(m,x,y,z,w,h,c,M=solid,n=16){
   lathe(m,x,y,z,[[0,0],[.68*w,0],[w,h*.35],[w,h*.62],[w*.51,h*.86],[w*.45,h],[.33*w,h],[.29*w,h*.86]],c,M,n)
 }
 function stopper(m,x,y,z,c,h=.19,pump=false){
   const w=h*.273;
   lathe(m,x,y,z,[[w*.73,0],[w,.013],[w,h*.681],[w*.49,h*.77],[.39*w,h*.807],[0,h*.807]],c,solid,12);
   m.disc(x,y+h*.411,z,w+.001,h*.31,white,linen,12);
   m.disc(x,y+h*.877,z,w*.527,h*.188,brass,metal,10);
   if(pump){
     m.disc(x,y+h,z,.009,.057,steel,metal,7);
     m.panel(x,y+h+.031,z+.024,.024,.012,.078,ink,metal)
   }
 }
 function bathRoll(m,x,y,z,r=.079,w=.35,c=white){
   rod(m,[x-w/2,y+r,z],[x+w/2,y+r,z],r,c,linen,12);
   rod(m,[x-.029,y+r,z],[x+.029,y+r,z],r+.003,0xb69669,linen,12);
   for(let k of pair){
      const u=x+k*(w/2+.001);
      rod(m,[u,y+r,z],[u+k*.003,y+r,z],r*.649,pearl,linen,10);
      rod(m,[u+k*.003,y+r,z],[u+k*.005,y+r,z],r*.294,oak,linen,8)
   }
 }
 function china(m,x,y,z,c,tea=true,s=1){
   m.disc(x,y+.009,z,.112*s,.018,white,solid,18);
   lathe(m,x,y+.018,z,[[.04*s,0],[.046*s,.018],[.069*s,.091],[.071*s,.103],[.065*s,.103],[.057*s,.074],[0,.071]],c,solid,16);
   m.disc(x,y+.105,z,.062*s,.006,tea?0x9b5929:0x442612,solid,16);
   m.pipe([[x+.066*s,y+.111,z],[x+.103*s,y+.106,z],[x+.107*s,y+.078,z],[x+.059*s,y+.053,z]],.007,c,solid,5,7)
 }
 function kettle(m,x,y,z,c){
   lathe(m,x,y,z,[[.081,0],[.131,.034],[.137,.11],[.101,.169],[.066,.173],[.081,.184],[0,.202]],c,solid,20);
   m.disc(x,y+.21,z,.024,.026,brass,metal,10);
   m.pipe([[x+.11,y+.129,z],[x+.176,y+.143,z],[x+.193,y+.077,z],[x+.121,y+.043,z]],.014,c,solid,7,13);
   const mouth=[x-.241,y+.192,z];
   m.pipe([[x-.102,y+.059,z],[x-.166,y+.088,z],[x-.208,y+.172,z],mouth],.021,c,solid,7,10);
   rod(m,mouth,[mouth[0]-.004,mouth[1]+.006,z],.017,ink,solid,8)
 }
 function sprayStem(m,x,y,z,s,a,c){
   const bend=(t,u=0)=>[x+s*(.153*t*t*cos(a)+u),y+t*s,z+.149*s*t*t*sin(a)];
   rod(m,bend(0),bend(.61),s*.008,0x526d43,solid,4);
   rod(m,bend(.61),bend(1),s*.006,0x526d43,solid,4);
   for(let j=0;j<3;j++){
     const h=.3+j*.168,t=a+j*2.33;
     const leaf=(u,v)=>{const p=bend(h);return [p[0]+s*(u*cos(t)-v*sin(t)),p[1]+s*.62*u,p[2]+s*(u*sin(t)+v*cos(t))]};
     for(let k of pair)m.face(leaf(0,0),leaf(.09,.06*k),leaf(.22,0),leaf(.102,0),k===1?0x637d54:0x89a567,solid)
   }
   blossom(m,...bend(1),.123*s,c,a)
 }
 function blossom(m,x,y,z,r,c,a=0){
   for(let j=0;j<6;j++){
     const q=j*PI/3+a;
     const p=(u,v,h)=>[x+r*(u*cos(q)-v*sin(q)),y+r*(h+.42*u*sin(q)),z+r*(u*sin(q)+v*cos(q))];
     for(let k of pair){
       m.face(p(0,0,0),p(.39,.284*k,.071),p(.88,.327*k,.32),p(1,0,.257),c,solid)
     }
   }
   m.disc(x,y+.057*r,z,r*.237,r*.189,0xe0b775,solid,7)
 }
 function vaseSet(m,x,y,z,c=foam,s=1){
   turned(m,x,y,z,.121*s,.268*s,c,solid);
   for(let i=0;i<5;i++)sprayStem(m,x+.014*sin(i),y+.233*s,z+.014*cos(i),(.302+.156*hash(i,11))*s,i*2.4,i%3?white:petal)
 }
 // Double returns terminate the soft fabric edges at a metal ceiling rail.
 function screen(m,x,y,z,w,h,a,c,kind='screen'){
   const p=(u,H,d)=>[x+u*cos(a)+d*sin(a),y+H,z+d*cos(a)-u*sin(a)];
   const n=Math.ceil(w/.242);
   m.panel(x,y+h-.059,z,w+.051,.12,.218,oak,wood,0,[0,a,0]);
   m.panel(x,y+.056,z,w+.022,.112,.179,walnut,wood,0,[0,a,0]);
   for(let k of pair)rod(m,p(k*w*.5,0,0),p(k*w*.5,h,0),.035,brass,metal,8);
   const cloth=(t,f)=>p(w*(t-.5)+.008*sin(t*19+f),.112+f*(h-.224),.067*cos(TAU*n*t+.214*f));
   for(let j=0;j<3;j++)for(let i=0;i<4*n;i++){
      const u=i/(4*n),v=(i+1)/(4*n);
      m.face(cloth(u,j/3),cloth(v,j/3),cloth(v,(j+1)/3),cloth(u,(j+1)/3),c,linen)
   }
   body(x,y,z,w,h,.163,kind,a)
 }
 function unit(m,x,y,z,w,d,h,C,doors=4,front=1){
   m.panel(x,y+.067,z,w-.123,.134,d-.114,ink,wood);
   m.panel(x,y+h*.5+.033,z,w,h-.147,d-.068,walnut,wood);
   m.panel(x,y+h-.048,z,w+.047,.096,d+.023,white,stone);
   const span=(w-.064)/doors;
   for(let i=0;i<doors;i++){
     const u=x+(i-(doors-1)/2)*span;
     m.panel(u,y+h*.5,z+front*(d*.5-.026),span-.014,h-.239,.046,C,wood);
     m.panel(u,y+h-.19,z+front*(d*.5+.024),min(.196,span*.44),.016,.052,brass,metal)
   }
   body(x,y,z,w+.026,h,d,'counter')
 }
 function basin(m,x,y,z,width=.668){
   m.disc(x,y+.021,z,width*.401,.042,slate,solid,22);
   lathe(m,x,y+.039,z,[[.162,0],[.28,.023],[.324,.143],[.297,.149],[.254,.061],[0,.059]],white,solid,22);
   m.disc(x,y+.105,z,.046,.01,steel,metal,12);
   m.pipe([[x+.27,y,z-.236],[x+.27,y+.354,z-.236],[x+.239,y+.392,z-.219],[x+.141,y+.384,z-.147],[x+.12,y+.339,z-.132]],.018,brass,metal,7,11);
   m.disc(x+.27,y+.046,z-.236,.048,.085,brass,metal,10)
 }
 function bakery(){
   const m=layer('澜庭 · 焦糖釉开放烘焙间',-26,2,-112,51);
   unit(m,-25.87,2,-114.951,5.891,.85,.93,0x704331,8);
   // Reeded dark bronze backsplash and two shelves, the centre is a clear
   // harbour window behind a pair of slender uprights.
   for(let k of pair){
     const x=-25.87+k*2.044;
     m.panel(x,4.083,-115.383,1.806,2.457,.088,0x8e6654,wood);
     for(let j=0;j<11;j++)m.panel(x+(j-5)*.154,4.08,-115.325,.141,2.419,.024,j%3?0x356966:0x477b74,solid);
     for(let t of [4.183,4.922]){
       m.panel(x,t,-115.097,1.88,.065,.516,oak,wood);
       m.panel(x,t-.044,-114.946,1.78,.018,.025,gold,light);
       for(let i of pair)m.panel(x+i*.748,t-.132,-115.23,.027,.205,.204,brass,metal)
     }
   }
   const x=-28.173;
   for(let k=0;k<2;k++){
     const y=3.18+k*.527;
     m.panel(x,y+.013,-114.927,1.055,.524,.735,steel,metal);
     m.panel(x,y,-114.544,.933,.39,.036,ink,solid);
     m.panel(x-.081,y,-114.523,.686,.286,.01,0x44291d,solid);
     for(let j of pair){
       m.panel(x-.081,y+j*.073,-114.511,.637,.016,.009,0xaf744e,metal);
       rod(m,[x+.356,y+.09*j,-114.514],[x+.356,y+.09*j,-114.461],.045,brass,metal,9)
     }
     m.panel(x-.077,y+.149,-114.444,.762,.026,.043,brass,metal);
     for(let j of pair)m.panel(x-.077+j*.34,y+.149,-114.484,.033,.026,.08,brass,metal)
   }
   // Back counter espresso machine, portafilters and rinse drain.
   const u=-23.968;
   arc(m,u,2.93,-114.946,1.278,.112,.718,.063,ink,metal,3);
   m.panel(u,3.241,-115.187,1.195,.533,.237,0x245b54,solid);
   arc(m,u,3.488,-114.96,1.298,.172,.673,.061,0x23534d,solid,3);
   m.panel(u,3.628,-114.612,1.19,.033,.027,brass,metal);
   for(let k of pair){
      const j=u+.261*k;
      m.disc(j,3.442,-114.804,.103,.101,steel,metal,12);
      rod(m,[j,3.433,-114.795],[j+.168*k,3.4,-114.61],.022,ink,solid);
      china(m,j,3.044,-114.797,white,false)
   }
   for(let j=0;j<19;j++)m.panel(u+(j-9)*.061,3.047,-114.798,.031,.009,.351,steel,metal);
   m.end();
   studio('澜庭 · 裱花工具和冲煮器具',-26,2,-112,24,d=>{
     for(let j=0;j<3;j++){
       for(let i=0;i<3;i++){
         const x=-24.383+j*.398,y=4.218+i*.066;
         d.disc(x,y+.028,-115.063,.143,.046,pearl,solid,12);
         d.disc(x,y+.054,-115.063,.173,.012,white,solid,14)
       }
     }
     for(let j=0;j<6;j++){
        let x=-28.61+j*.261,y=4.96;
        const h=.194+(j%3)*.053;
        d.disc(x,y+.5*h,-115.091,.098,h,[ink,0x885743,mint][j%3],solid,14);
        d.disc(x,y+h,-115.091,.103,.021,brass,metal,14)
     }
     for(let j=0;j<4;j++)china(d,-24.365+j*.315,4.955,-115.013,j%2?mint:pearl,false);
     for(let j=0;j<3;j++)rod(d,[-27.488+j*.105,4.216,-115.034],[-27.43+j*.105,4.641,-115.147],.026,walnut,wood);
     d.disc(-27.385,4.3,-115.019,.148,.173,foam,solid,14);
     arc(d,-26.822,2.93,-114.897,1.141,.033,.531,.053,oak,wood,3);
     for(let j of pair)rod(d,[-26.836+j*.289,3.051,-114.856],[-26.836+j*.462,3.051,-114.856],.031,walnut,wood);
     rod(d,[-27.137,3.051,-114.856],[-26.536,3.051,-114.856],.088,0xcb9d66,wood,14);
     const x=-25.899;
     lathe(d,x,2.931,-114.834,[[.109,0],[.166,.077],[.192,.194],[.178,.201],[.152,.092],[0,.052]],steel,metal,17);
     for(let j=0;j<3;j++)d.pipe([[x-.113,3.118,-114.868],[x-.056,3.018,-114.833],[x+.096,3.147,-114.8+.039*(j-1)]],.004,brass,metal,4,7);
     rod(d,[x+.086,3.138,-114.798],[x+.249,3.32,-114.726],.019,walnut,wood);
     turned(d,-24.992,2.93,-114.88,.149,.229,pearl,solid);
     for(let j of pair)d.disc(-24.992+j*.066,3.163,-114.881,.008,.216,oak,wood,6);
     const grinder=-23.164;
     d.disc(grinder,3.137,-114.81,.122,.414,ink,metal,14);
     lathe(d,grinder,3.344,-114.81,[[.097,0],[.144,.153],[.139,.274],[0,.278]],0x614538,solid,14);
     d.disc(grinder,3.634,-114.81,.146,.029,brass,metal,16);
     for(let k of pair){
       const x=-26.321+k*2.537;
       // Fascia clips and stone runners stop before the price cards.
       for(let i of pair)d.panel(x+i*1.089,3.157,-112.212,.041,.047,.898,brass,metal);
       d.panel(x,3.17,-112.668,2.184,.087,.048,brass,metal)
     }
     for(let x of [-31.286,-22.59])for(let z of [-108.527,-104.783]){
        vaseSet(d,x,2.841,z,.5*(x+z)<-67?ocean:apricot,.674);
        for(let k of pair){
           tile(d,x+k*.406,2.844,z+k*.21,.107,.242,-.19*k,k>0?mint:sand,linen);
           rod(d,[x+.407*k,2.852,z+.156*k],[x+.387*k,2.852,z+.337*k],.007,brass,metal);
           d.disc(x+.403*k,2.856,z+.147*k,.018,.007,steel,metal,9)
        }
     }
   },5.25);
 }
 function ceilingTide(m){
   // Individually folded ceramic fins on two continuous tension rails.
   const at=(t,k)=>{
      const a=TAU*t,r=1+.144*cos(3*a);
      return [-26.63+(1.769+k)*r*cos(a),5.89+.232*sin(2*a)+k*.128,-106.317+(2.781+k)*r*sin(a)]
   };
   for(let i=0;i<42;i++){
     const t=i/42,a=TAU*t;
     for(let k of [-.199,.199]){
       const p=at(t,k);
       rod(m,p,at(t+1/42,k),.024,brass,metal,6);
       if(i%7===0)rod(m,p,[p[0],6.921,p[2]],.009,steel,metal,4)
     }
     const p=(u,h)=>{
       const b=at(t+u*.012+h*.008,u*.256);
       b[1]-=h*(.611+.319*cos(2*a+.82))-.04;return b
     };
     for(let k of pair){
       m.face(p(0,0),p(k,0),p(k*.61,.702),p(0,1),k===1?white:0xd7b38d,solid);
       rod(m,p(0,1),p(k*.61,.702),.009,k===1?gold:brass,k===1?light:metal,4)
     }
   }
   for(let i=0;i<3;i++){
     const y=levels[i];
     if(i===2){
        arc(m,-19.3,y+3.312,-104.738,3.572,.142,1.441,.582,0x947053,metal,6);
        for(let side of pair)for(let j=-3;j<=3;j++){
           const u=-19.3+side*(1.552+.176*cos(j*.349));
           m.panel(u,y+1.68,-104.742+.148*j,.074,3.199,.069,oak,wood)
        }
     }
     // Deep recessed portal, a visible threshold and closed edge returns.
     const h=i===2?3.351:(i===1?4.752:4.918);
     for(let j of pair){
       m.panel(-19.3+j*1.075,y+1.398,-103.979,.161,2.796,.204,brass,metal);
       m.panel(-19.3+j*.414,y+1.334,-103.99,.017,2.567,.018,0xb4bfb9,metal)
     }
     m.panel(-19.3,y+.013,-103.893,2.311,.026,.292,steel,metal);
     for(let j of pair)m.panel(-19.3,y+.028,-103.899+j*.044,2.213,.008,.013,ink,metal);
     m.panel(-19.3,y+2.745,-103.979,2.338,.121,.194,brass,metal);
     m.panel(-19.3,y+h-.077,-104.733,3.112,.154,1.36,slate,metal);
     m.panel(-18.007,y+1.265,-104.021,.137,.31,.124,ink,metal);
     for(let u of pair)rod(m,[-18.007,y+1.265+.066*u,-103.968],[-18.007,y+1.265+.066*u,-103.943],.031,gold,light,10)
   }

 }
 function sanctuary(){
   const m=layer('澜庭 · 香柏疗室',-25,7.4,-108,56);
   // Return wings shield the treatment beds without obstructing the
   // stair approach at the west edge. Each entry has an off-axis reveal.
   for(let x of [-27.47,-22.817]){
      const s=x<-24?-1:1,tone=s<0?0xb7c8b9:0xd5b6aa;
      screen(m,x+.693,7.4,-107.47,2.47,2.618,0,tone);
      screen(m,x-1.843,7.4,-108.235,1.615,2.618,PI/2,tone);
      m.panel(x,10.03,-107.47,3.91,.114,.187,walnut,wood);
      m.panel(x,9.981,-107.569,3.78,.027,.025,gold,light);
      m.panel(x-1.855,8.71,-107.47,.105,2.62,.184,oak,wood);
      for(let z of [-107.477,-111.531]){
        m.panel(x,10.141,z,3.892,.138,.124,oak,wood);
        for(let k of pair)rod(m,[x+k*1.659,10.21,z],[x+k*1.659,12.166,z],.019,brass,metal,6)
      }
      for(let k of pair){
         const u=x+k*1.902;
         m.panel(u,10.097,-109.47,.105,.129,4.153,oak,wood);
         m.panel(u-k*.053,10.049,-109.47,.033,.039,4.056,gold,light)
      }
      // Perforated sail: alternating pleats stop short of the pendant.
      for(let j of pair)for(let i=0;i<16;i++){
        const p=(t,h)=>[x+j*(.51+1.377*t),10.13+.179*sin(PI*h)-.059*sin(9.425*t),-107.511-4.021*h];
        for(let a=0;a<6;a++)m.face(p(i/16,a/6),p((i+1)/16,a/6),p((i+1)/16,(a+1)/6),p(i/16,(a+1)/6),i%4===0?sand:white,linen)
      }
      // A low slatted screen and ferns protect the seaward end at bed level.
      trough(m,x,7.4,-112.623,3.136,.786);
      for(let i=-8;i<=8;i++){
         const u=x+i*.191;
         m.panel(u,8.25,-112.974,.161,1.696,.08,oak,wood,0,[0,.192,0])
      }
      m.panel(x,9.105,-112.971,3.282,.059,.141,walnut,wood);
      for(let i=0;i<2;i++){
        const u=x+1.37,z=-110.642+i*.373;
        m.panel(u,7.847,z,.686,.89,.36,i?pine:ocean,wood);
        m.panel(u,8.201,z,.69,.027,.391,brass,metal)
      }
      m.panel(x+1.37,8.346,-110.451,.727,.108,.831,white,stone);
      body(x+1.37,7.4,-110.451,.722,1.133,.842,'counter');
      // Clear a path for the bed's west access and keep the window bench free.
      for(let k of pair){
        m.panel(x+.36*k,8.052,-109.28,.073,.127,2.114,walnut,wood);
        for(let j of pair)m.disc(x+.379*k,7.427,-109.262+.796*j,.069,.054,brass,metal,8)
      }
   }
   // Frosted privacy screens toward the full-height street glass.
   screen(m,-20.878,7.4,-109.55,4.16,2.62,PI/2,0xd9cdb9);
   screen(m,-25.182,7.4,-109.542,3.968,2.61,PI/2,0xe5d4b6);
   // An ingredient counter rather than a second retail till.
   unit(m,-18.425,7.4,-109.423,3.651,.797,.878,0x596e67,5);
   m.panel(-18.425,8.983,-109.81,3.604,1.521,.099,0x657e75,solid);
   for(let k=0;k<2;k++){
      m.panel(-18.425,8.891+k*.599,-109.611,3.628,.067,.443,oak,wood);
      m.panel(-18.425,8.848+k*.599,-109.456,3.522,.021,.029,gold,light)
   }
   m.end();
   studio('澜庭 · 调油与备品',-24,7.4,-109,24,d=>{
     basin(d,-19.313,8.278,-109.407);
     for(let j=0;j<2;j++){
        bathRoll(d,-18.21,8.283,-109.613+j*.218,.101,.478);
        for(let i=0;i<6;i++)stopper(d,-19.94+i*.251,8.927+.599*j,-109.604,[0x764331,0x393337,mint][Math.floor(i/2)],.21+.03*(i%3),i%2===0);
        for(let i=0;i<3;i++){
           const x=-17.962+i*.386,y=8.927+.599*j;
           d.disc(x,y+.082,-109.587,.13,.164,i===1?foam:pearl,solid,13);
           d.disc(x,y+.168,-109.587,.135,.026,walnut,wood,13)
        }
     }
     vaseSet(d,-17.106,8.282,-109.404,fig,1.17);
     for(let x of [-27.47,-22.817]){
        const u=x+1.37;
        for(let k of pair){
          rod(d,[u+k*.34,8.406,-110.743],[u+k*.34,8.678,-110.743],.012,brass,metal);
          stopper(d,u+.207*k,8.401,-110.269,k===1?fig:pine,.188,true);
          bathRoll(d,u,8.402,-110.544+k*.089,.081,.459)
        }
        rod(d,[u-.34,8.678,-110.743],[u+.34,8.678,-110.743],.014,brass,metal);
        turned(d,u,8.402,-110.202,.091,.084,slate);
        for(let i=0;i<3;i++)rod(d,[u-.025+i*.021,8.466,-110.211],[u-.056+i*.05,8.704,-110.215],.003,oak,wood,4)
     }
     // A low consultation folio and oil comparison tray, clear of the terminal.
     tile(d,-28.603,8.529,-104.89,.546,.377,-.092,0xddc79e,linen);
     for(let j=0;j<3;j++)stopper(d,-28.752+j*.161,8.531,-104.91,[ink,cedar,foam][j],.142);
     for(let i=0;i<4;i++)d.panel(-30.211,8.536+.016*i,-104.766,.427,.016,.264,i%2?white:mint,linen,0,[0,.066*i,0])
   },4.77)
 }
 // Set every saddle and its bracket from the same pitched rafter section.
 function sunProfile(t){
   const x=-29.16+12.374*t,z=-108.58-.913*sin(PI*t);
   const half=(3.1365+3.1055*sin(PI*t))*cos(.091);
   const fillet=R8.smooth(2.063,3.036,abs(x+19.3));
   const back=z-half,front=lerp(min(z+half,-105.794),z+half,fillet);
   return {x,back,front}
 }
 function vaultPoint(t,z){
    const h=16.559+.832*cos(1.61*PI*t);
    return [-29.16+12.374*t,h-(z+108.58+.913*sin(PI*t))*Math.tan(.091)-.219,z]
 }
 function vault(m){
   for(let side of pair){
      const z=-108.74+side*2.48;
      for(let i=0;i<34;i++){
         const a=vaultPoint(i/34,z),b=vaultPoint((i+1)/34,z);
         const p=(q,v,h)=>[q[0],q[1]+h,z+v];
         for(let j of pair)m.face(p(a,j*.119,0),p(b,j*.119,0),p(b,j*.119,-.243),p(a,j*.119,-.243),walnut,wood);
         m.face(p(a,.119,-.243),p(a,-.119,-.243),p(b,-.119,-.243),p(b,.119,-.243),brass,metal);
         m.face(p(a,.119,0),p(b,.119,0),p(b,-.119,0),p(a,-.119,0),walnut,wood);
         if(i===0||i===33){
           const q=i?b:a;
           m.face(p(q,.119,-.243),p(q,.119,0),p(q,-.119,0),p(q,-.119,-.243),brass,metal)
         }
      }
      for(let k of pair){
        const x=k===1?-22.186:-26.147,u=(x+29.16)/12.374;
        const h=vaultPoint(u,z)[1]-.204;
        post(m,x,12.8,z,h-12.8,.116);
        for(let i of pair){
           const v=vaultPoint(u+i*.069,z);
           rod(m,[x,h-.522,z],[v[0],v[1]-.127,z],.051,brass,metal,8)
        }
      }
   }
 }
 function sunset(){
   const m=layer('日落花园 · 弧席和铜晷',-24,12.8,-108,92);
   // Dry-set brick planters with an integral curved bench open to the sea.
   for(let side of pair){
      const x=side===1?-19.887:-28.469,z=-107.064;
      const p=(t,r,h)=>[x+side*r*sin(t),12.8+h,z+r*cos(t)];
      const band=(a,b,r0,r1,h0,h1,c,M)=>{
        m.face(p(a,r0,h0),p(a,r1,h1),p(b,r1,h1),p(b,r0,h0),c,M)
      };
      for(let j=0;j<21;j++){
         const a=-1.062+j*.096,b=a+.096;
         for(let [r0,r1,h0,h1,c,M] of [[1.332,1.332,.005,.357,cedar,wood],[1.333,2.072,.357,.357,oak,wood],[1.321,1.321,.354,.541,side>0?mint:fig,linen],[1.321,2.052,.541,.541,side>0?mint:fig,linen],[2.072,2.072,.006,.93,0xb89879,stone],[2.072,2.518,.93,.93,slate,solid],[2.518,2.518,0,.93,0xb78465,stone]])band(a,b,r0,r1,h0,h1,c,M);
         if(j%2===1)needle(m,...p(a,2.303,.941),.421+.129*hash(j,17),j+51,j%3===1);
         if(j%4===0)rod(m,p(a,1.32,.351),p(a,2.071,.351),.015,brass,metal);
         if(j%3===0){
            const h=a+.144;
            body(p(h,1.92,0)[0],12.8,p(h,1.92,0)[2],.563,.986,1.177,'seat',side*h)
         }
      }
      for(let t of [-1.062,.954]){
        m.face(p(t,1.331,.004),p(t,2.074,.004),p(t,2.074,.536),p(t,1.331,.536),oak,wood);
        m.face(p(t,2.074,.004),p(t,2.519,.004),p(t,2.519,.933),p(t,2.074,.933),0xb78465,stone)
      }
      for(let j of pair){
         const t=j*.451,pad=p(t,1.953,.728);
         m.panel(...pad,.587,.421,.219,j===1?sand:pine,linen,.074,[-.13,side*t,.064])
      }
      lathe(m,x,12.8,z,[[.33,0],[.282,.068],[.166,.352],[.239,.434],[.516,.455]],0x326c69,solid,17);
      m.disc(x,13.289,z,.552,.077,white,stone,24);
      body(x,12.8,z,.975,.539,.98,'seat');
      china(m,x+.202,13.329,z,side<0?fig:pine);
      vaseSet(m,x-.185,13.329,z+.045,white,.683);
      call(x,12.8,z-.927,1.167,'花园弧席 · 听海',()=>pause('澜庭 · 晚风',x,14.078,z+1.592,.078*side,-.144,68))
   }
   // An equatorial dial stands west of the axial overlook.
   const x=-31.431,z=-110.103;
   lathe(m,x,12.8,z,[[.398,0],[.376,.169],[.213,.867],[.34,.946],[0,.946]],0x588682,solid,21);
   body(x,12.8,z,1.094,2.316,1.032,'sculpture');
   m.hoop(x,14.401,z,.676,.045,brass,metal,'z',42);
   m.hoop(x,14.401,z,.649,.027,steel,metal,'x',36);
   for(let i=0;i<19;i++){
     let a=PI*(.03+i/19);
     rod(m,[x+.643*cos(a),14.401+.643*sin(a),z],[x+.558*cos(a),14.401+.558*sin(a),z],.01,brass,metal,4)
   }
   rod(m,[x,14.02,z-.813],[x,14.782,z+.813],.023,brass,metal);
   m.bulb(x,14.401,z,.11,.11,.11,gold,light);
   m.end()
 }
 // The deep centre and access treads are genuine horizontal surfaces. A
 // lowered structural tray holds the tile, leaving the water body clear.
 function poolHouse(m){
   const x=-48.825,z=-111.699;
   m.panel(x,.926,z,15.932,.18,9.163,0x315960,stone);
   m.panel(x,1.024,z,11.927,.026,5.187,0x4eaea9,solid);
   for(let k of pair){
      m.panel(x,1.499,z+4.578*k,15.882,1.006,.027,0x398084,solid);
      m.panel(x+7.944*k,1.514,z,.029,1.014,9.141,0x398084,solid);
      for(let j=0;j<3;j++){
        const d=.665+j*.663,y=1.7-.221*j;
        m.panel(x,y+.002,z+k*(4.613-d),15.84-j*1.326,.008,.062,0x23536a,solid);
        m.panel(x+k*(7.981-d),y+.002,z,.062,.008,9.152-(j+1)*1.326,0x23536a,solid)
      }
      for(let j=0;j<3;j++){
         const u=x-5.09+5.094*j,v=z+k*2.58;
         rod(m,[u,1.157,v],[u,1.157,v-.027*k],.084,steel,metal,12);
         rod(m,[u,1.157,v-.026*k],[u,1.157,v-.035*k],.064,0xb7f8ec,light,12)
      }
   }
   for(let i=0;i<7;i++){
      const u=x+(i-3)*2.242;
      m.panel(u,2.023,-116.572,2.233,.026,.182,ink,metal);
      for(let j of [-1,0,1])m.panel(u,2.041,-116.572+j*.054,2.218,.019,.022,steel,metal)
   }
   // Privacy blades bend in front of the two showers, leaving a
   // staggered opening. Both original valve positions remain usable.
   for(let [v,s] of [[-102.18,1],[-99.769,-1]]){
      const t=v+.62*s;
      screen(m,-55.854,2,t,1.098,2.189,PI/2,0x88a69f);
      m.panel(-56.951,3.255,v+.743*s,.536,.048,.265,oak,wood);
      for(let j of pair)stopper(m,-56.976+j*.117,3.281,v+.743*s,j>0?pine:apricot,.204,true);
      for(let j=-2;j<=2;j++)rod(m,[-56.413+j*.056,4.292,v],[-56.413+j*.056,4.282,v],.009,ink,metal,5)
   }
   // A recessed linen return, with a split clean shelf and wicker hamper.
   const tx=-51.846,tz=-99.298;
   unit(m,tx,2,tz,3.257,.751,.84,0x607971,4,-1);
   for(let k of pair)m.panel(tx+k*1.56,3.677,tz+.041,.094,1.679,.644,oak,wood);
   for(let t of [3.61,4.48]){
     m.panel(tx,t,tz+.041,3.178,.099,.654,oak,wood);
     m.panel(tx,t-.061,tz-.176,2.991,.018,.034,gold,light)
   }
   m.panel(tx,3.62,tz+.391,3.226,1.781,.054,0x457773,solid);
   body(tx,2,tz,3.263,2.524,.752,'counter');
   for(let j=0;j<2;j++){
      let xx=-51.438+j*6.142;
      m.disc(xx,2.161,-104.63,.107,.321,brass,metal,11);
      m.disc(xx,2.348,-104.63,.319,.074,pearl,stone,21);
      body(xx,2,-104.63,.612,.391,.623,'seat')
   }

   studio('水院 · 净巾架',tx,2,tz,29,d=>{
      for(let j=0;j<4;j++){
        const xx=tx+(j-1.5)*.718;
        for(let i=0;i<3+(j%2);i++){
           d.panel(xx,2.896+.112*i,tz,.532-.009*i,.111,.422,(i+j)%2?white:mint,linen);
           for(let k of pair)d.panel(xx+k*.193,2.901+.112*i,tz-.211,.023,.095,.004,i%2?oak:pine,linen)
        }
        for(let i=0;i<2;i++){
           bathRoll(d,xx,3.661+.174*i,tz-.048,.087,.484,i===1?mint:white)
        }
      }
      for(let j=0;j<2;j++){
        let xx=-51.438+j*6.142;
        china(d,xx+.09,2.386,-104.675,white);
        d.panel(xx-.114,2.402,-104.542,.153,.033,.199,oak,wood,0,[0,.237,0]);
        tile(d,xx-.114,2.421,-104.542,.143,.193,.237,j?ocean:fig,linen)
      }
   })
 }
 function glassGarden(m){
   const x=-10.682,z=-86.281;
   // The twin edges of a folded organza ribbon approach but do not
   // conceal the aisle or the view through the seaward opening.
   for(let k of pair){
      const sail=(t,w)=>{
         const q=PI*t,r=2.009-1.31*sin(q),turn=.326+1.64*cos(q);
         return [x+k*(r+.531*w*cos(turn)),7.715+.763*cos(2*q)+.31*k*sin(q)+.556*w*sin(turn),z-4.759+9.426*t]
      };
      for(let j=0;j<49;j++){
         let t=j/49,s=(j+1)/49;
         for(let i of pair){
            const a=sail(t,i),b=sail(s,i),c=sail(s,0),e=sail(t,0);
            c[1]-=.105;e[1]-=.105;
            m.face(a,b,c,e,i===k?0xedd2ac:0xfff8ed,linen);
            rod(m,a,b,.013,i===1?brass:gold,i===1?metal:light,4)
         }
         if(j%7===0||j===48){
            const a=sail(t,0);
            const dz=(a[2]-z)/12.193+.5,dx=(a[0]-x)/6.978;
            const top=5.873+(4.807+.48*cos(PI*dz))*sqrt(1-dx*dx);
            rod(m,[a[0],a[1]-.112,a[2]],[a[0],top,a[2]],.009,brass,metal,4);
            m.disc(a[0],top-.057,a[2],.073,.119,brass,metal,9)
         }
      }
      // Frosted service windows, low work ledge in the oriel.
      const u=x+6.889*k;
      for(let j=0;j<7;j++){
        const v=z-5.98+j*1.989;
        m.panel(u,5.769,v,.274,.076,.253,brass,metal);
        m.panel(u,2.19,v,.256,.38,.278,0x917056,metal)
      }
      for(let j of pair){
        const v=z+j*5.962;
        m.panel(x+k*2.065,4.181,v,.079,4.176,.175,walnut,wood);
        m.panel(x+k*4.361,5.741,v,4.553,.039,.214,brass,metal)
      }
      // A pair of graduated stems creates a base for the selectable arch.
      const u0=x+2.162*k,v=z-3.728;
      lathe(m,u0,2,v,[[.174,0],[.217,.108],[.198,.325],[.126,.521],[.139,.561],[0,.564]],0xb7aa8d,metal,15);
      for(let j=-2;j<=2;j++){
         const a=j*.168;
         m.pipe([[u0,2.312,v],[u0+.222*k,3.363,v+.23*a],[u0+.079*k,4.666,v+a],[u0-.689*k,6.222,v+.022]],.012,brass,metal,5,13)
      }
      for(let j=-1;j<=1;j++){
         const u=x+2.445*k,v=z+.895+j*1.527+(j===-1?.196:0);
         lathe(m,u,2.996,v,[[.053,0],[.091,.09],[.047,.173],[0,.18]],0x9e7a53,metal,10);
         for(let a=0;a<3;a++)sprayStem(m,u,3.145,v,.296+.087*a,a*2.43,white)
      }
   }
   const sx=-3.05;
   m.panel(sx,3.101,-88.96,.164,2.19,3.656,0x8f9f86,solid);
   m.panel(sx-.087,3.147,-88.96,.062,2.251,3.648,walnut,wood);
   for(let j=0;j<9;j++)m.panel(sx-.124,3.905,-90.458+j*.371,.024,.648,.045,oak,wood);
   m.panel(sx-.223,3.576,-88.96,.36,.057,3.646,oak,wood);
   m.panel(sx-.338,3.542,-88.96,.022,.018,3.465,gold,light);
   m.panel(sx-.203,2.936,-88.96,.411,.117,3.556,white,stone);
   m.panel(sx-.161,2.443,-88.96,.313,.885,3.541,pine,wood);
   body(sx-.151,2,-88.96,.507,2.312,3.637,'counter');

   studio('栖花 · 花剪丝带和誓册',-8,2,-88,26,d=>{
     // Long florist working rail with ribbon reels, paper cones and shears.
     const a=-3.231;
     for(let j=0;j<5;j++){
        const z=-90.382+j*.239;
        d.disc(a,3.683,z,.097,.152,[pearl,fig,oak,mint,0xc59a77][j],linen,15);
        for(let k of pair)d.disc(a,3.683+k*.078,z,.111,.012,white,solid,14);
        d.disc(a,3.761,z,.034,.012,walnut,wood,10)
     }
     for(let j=0;j<3;j++){
        const v=-88.523+j*.477;
        turned(d,a,3.604,v,.121,.26,[pearl,foam,fig][j]);
        for(let i=0;i<4;i++)sprayStem(d,a,3.826,v,.297+.07*i,i*2.4,[white,petal,0xcc9581][j])
     }
     const t=-90.241;
     for(let j=0;j<4;j++){
        const u=a+.041*sin(j*2.391),v=t+.054*cos(j*2.391);
        rod(d,[u,3,v],[u+.021,3.351+.02*j,v+.031*j],.031,j===1?petal:sand,linen,10)
     }
     d.disc(a,3.059,t,.12,.125,foam,solid,14);
     for(let k of pair){
        d.hoop(-3.297+k*.031,3.006,-88.852,.027,.006,walnut,wood,'y',13);
        rod(d,[-3.297+k*.031,3.006,-88.836],[-3.297-k*.012,3.006,-88.702],.008,steel,metal)
     }
     for(let i=0;i<4;i++)tile(d,-3.241,2.998+i*.002,-87.777,.282,.395,.098*i,i%2?pearl:sand,linen);
     // A brass pen and a bound vow book rest on two designated end seats.
     for(let k of pair){
        const u=x+k*3.809;
        d.panel(u,2.673,-84.172,.328,.045,.231,k>0?pine:fig,linen,0,[0,.131*k,0]);
        d.panel(u,2.698,-84.172,.315,.008,.214,white,solid,0,[0,.131*k,0]);
        rod(d,[u-.086,2.711,-84.179],[u+.05,2.711,-84.137],.009,brass,metal)
     }
   })
 }
 function extraBloom(b,index,c){
   const x=-10.682,z=-90.009;
   for(let side of pair){
     // One swathe at the crown and an asymmetric fall down each jamb.
     for(let j=0;j<12;j++){
        const s=.255+.109*hash(j,18);
        let h=2.358+.184*j;
        const u=x+side*(2.15+.112*sin(j*1.19));
        const w=z+.092+.1*cos(j*.714);
        rod(b,[x+side*2.162,h,z],[u,h+.2,w],.017,0x466549,solid,5);
        if(j<6||j>8)blossom(b,u,h+.19,w,s*.59,j%3?c:white,j*1.29)
     }
     for(let j=0;j<23;j++){
        const t=(j+.35)*PI/48,u=x+side*2.162*cos(t),h=4.674+2.162*sin(t);
        if(j<9||j>18&&side<0){
          const v=h+.145*sin(2.376*j),w=z+.192+.111*cos(j*2.21);
          rod(b,[u,h,z],[u,v,w],.016,0x56724e,solid,5);
          blossom(b,u,v,w,.104+.067*hash(j,12),j%4?c:white,1.76*j)
        }
     }
     for(let j=-1;j<=1;j++){
        const u=x+side*2.445,v=-85.386+j*1.527+(j===-1?.196:0);
        for(let a=0;a<3;a++)sprayStem(b,u,3.151,v,.283+.083*a,a*2.47+.735,c)
     }
   }
 }
 // A cast bronze sea anemone grows from the pump housing. The copper inner
 // face reflects the pool spill and the notched blades share a radial root.
 function fountain(m,x,z){
    lathe(m,x,2.334,z,[[.718,0],[.727,.128],[.654,.214],[.436,.289],[.294,.427],[.192,.826],[0,.846]],0x315753,solid,32);
    m.disc(x,2.586,z,.544,.041,brass,metal,32);
    for(let i=0;i<8;i++){
      const a=i*TAU/8,H=1.648+.648*cos(a*2+.51);
      function pt(t,w,lip){
        const u=a+t*.87+w*.269*(.1+.9*sin(t*PI));
        const r=.16+.187*t+.842*pow(t,1.497)+.178*sin(TAU*t)+lip;
        return [x+r*cos(u),2.649+H*t-.14*w*w*sin(t*PI),z+r*sin(u)]
      }
      for(let n=0;n<14;n++){
        const t=n/14,b=(n+1)/14;
        for(let k of pair){
          for(let j of [0,.031])m.face(pt(t,0,j),pt(t,k,j),pt(b,k,j),pt(b,0,j),
             j===0?0xcd9961:k===1?0x478a80:0x24635d,metal);
          m.face(pt(t,k,0),pt(t,k,.031),pt(b,k,.031),pt(b,k,0),brass,metal)
        }
        if(i%2===0)rod(m,pt(t,0,.032),pt(b,0,.032),.009,brass,metal,5)
      }
      m.face(pt(1,-1,0),pt(1,1,0),pt(1,1,.031),pt(1,-1,.031),brass,metal)
    }
    for(let j=0;j<40;j++){
       const a=j*TAU/40,b=(j+.957)*TAU/40;
       const p=(t,r,h)=>[x+r*cos(t),h,z+r*sin(t)];
       m.face(p(a,2.36,2.246),p(a,2.41,2.094),p(b,2.41,2.094),p(b,2.36,2.246),j%3?0x3b7777:0x57928c,solid)
    }
    body(x,2.44,z,1.522,2.401,1.523,'sculpture');
    // Discreet bronze override at the touch point.
    const u=x+2.535;
    m.panel(u,2.369,z,.152,.202,.268,walnut,wood);
    rod(m,[u+.059,2.375,z],[u+.098,2.375,z],.057,brass,metal,14);
    rod(m,[u+.095,2.375,z],[u+.101,2.375,z],.036,foam,solid,12)
 }
 function teaHouse(m){
   const x=-57.698,z=-51.746,y=1.943;
   for(let j of pair){
     const v=z+j*1.344;
     arc(m,x,y,v,2.917,.263,.776,.238,walnut,wood,4);
     for(let k of pair){
        const u=-57.712+k*1.619,w=z+j*2.731;
        // A woody stem winds up the column before spreading into a fan.
        const stem=t=>[u+.183*cos(t*8.6+j),y+.083+3.524*t,w+.176*sin(t*8.6+j)];
        for(let i=0;i<21;i++){
          const a=stem(i/21),b=stem((i+1)/21);
          rod(m,a,b,.032-.014*i/21,walnut,wood,5);
          if(i%2&&i>=5)sprayStem(m,...a,.343+.19*hash(i,2),i+j,k===1?white:petal)
        }
        for(let a=0;a<2;a++)rod(m,[u,5.233,w],[u+.463*(a?1:-1),5.771,w],.052,oak,wood,7)
     }
     // Tapered glazing of the tea screen uses a lower blocked zone.
     for(let i=-7;i<=7;i++){
       const h=2.209+.373*cos(.22*i);
       m.panel(x+i*.202,y+h*.5,z+j*2.655,.092,h,.106,0x9d6b4a,wood,0,[0,.361*j,0])
     }
     m.panel(x,y+2.705,z+j*2.656,3.149,.079,.116,oak,wood);
     body(x,y,z+2.659*j,3.17,2.604,.124,'screen')
   }
   // Coordinate the uneven rafters on two stepped bearing plates.
   for(let k of pair)for(let i=0;i<18;i++){
     const u=-60.542+i*.333,v=z+.22*cos(i*.34),h=5.988+.265*cos(i*.32)-.178;
     const foot=h-(z+k*2.731-v)*Math.tan(.041);
     if(foot>5.89)m.panel(u,(foot+5.839)*.5,z+k*2.731,.141,foot-5.839,.176,walnut,wood)
   }
   // A reachable tray for the attendant and a tea fire below the kettle.
   const a=-60.411;
   arc(m,a,y,z,.674,.784,2.316,.223,cedar,wood,4);
   arc(m,a,2.726,z,.746,.092,2.353,.242,slate,stone,4);
   body(a,y,z,.741,.889,2.347,'counter');
   for(let j=0;j<5;j++){
     const v=z-.864+j*.37;
     m.panel(a+.346,2.343,v,.033,.54,.324,j%2?oak:0x94694d,wood);
     m.panel(a+.368,2.457,v,.023,.031,.103,brass,metal)
   }
   vaseSet(m,a,2.821,z-.785,pine,1.214);
   kettle(m,a,2.821,z+.262,pearl);
   for(let j=0;j<3;j++){
     const v=z+.561+j*.177;
     m.disc(a,2.938,v,.081,.231,j===1?pine:fig,solid,13);
     m.disc(a,3.056,v,.086,.023,brass,metal,13)
   }

   studio('露庭 · 茶道',x,y,z,19,d=>{
      const h=2.599;
      arc(d,x,h,z,.912,.041,.563,.068,walnut,wood,4);
      for(let j=-9;j<=9;j++)d.panel(x+.045*j,h+.046,z,.033,.011,.492,oak,wood);
      kettle(d,x-.082,h+.053,z-.023,0x396862);
      for(let k of pair)china(d,x+.257*k,h+.002,z+.385*k,k===1?mint:pearl,true,.862);
      for(let j of pair){
         const u=x+.28,v=z+j*.119;
         lathe(d,u,h+.054,v,[[.041,0],[.068,.05],[.074,.077],[.068,.081],[.063,.074],[0,.057]],pearl,solid,13);
         d.disc(u,h+.118,v,.058,.009,0xbc6f27,solid,13)
      }
      tile(d,x-.344,h+.002,z+.371,.242,.141,.041,0x927864,linen);
      rod(d,[x-.441,h+.012,z+.363],[x-.263,h+.01,z+.379],.009,brass,metal)
   })
 }
 function grounds(m){
   // Flamed blue-grey fillets trace the clear route to the sea. Discrete
   // timber rafts and a small threshold lip mark the lounges.
   const h=12.816;
   for(let k of pair){
      const u=-24.13+k*1.173;
      tile(m,u,h,-107.864,.158,12.986,0,0x49746d,stone);
      tile(m,u+k*.106,h+.001,-107.864,.024,12.986,0,brass,metal);
      for(let j=0;j<13;j++)tile(m,u,h+.002,-101.921-j*.996,.136,.022,0,oak,wood);
      const x=k===1?-19.887:-28.469,z=-107.064;
      const disc=plan(x,z,4.944,5.299,2.431,12);
      skin(m,disc,12.8,.027,0x694839,wood);
      plate(m,disc,x,12.827,z,0xbd936f,wood);
      for(let j=-8;j<=8;j++){
         const dx=j*.28;
         tile(m,x+dx,12.829,z,.012,.339+2*sqrt(2.426**2-dx*dx),0,0x75583c,wood)
      }
      // Open-corner view from the lift. Planted troughs frame the
      // passage instead of crowding the path to either chaise.
      for(let j=0;j<8;j++){
         const angle=-.446+j*.131,p=(v,d)=>[x+k*d*sin(v),12.8,z+d*cos(v)];
         const a=p(angle,2.518),b=p(angle+.119,2.518);
         m.face(a,[a[0],13.552,a[2]],[b[0],13.552,b[2]],b,j%3===1?0xaa6e53:0xc38a68,wood)
      }
      for(let j=0;j<7;j++){
         const v=-109.82+.853*j;
         tile(m,-26.631+k*1.622,2.015,v,.046,.811,0,0xb69e78,metal)
      }
   }
   for(let x of [-31.286,-22.59])for(let z of [-108.527,-104.783]){
      const tint=x< -25?0x709691:0xc08b74;
      for(let [w,d,c,h] of [[3.547,2.237,tint,2.013],[3.472,2.162,0xd6b68f,2.015],[3.4,2.09,0xe3d2b6,2.017]]){
        plate(m,plan(x,z,w,d,.904,5),x,h,z,c,stone)
      }
   }
   // Quieter border and raised piping in the two treatment bays.
   for(let x of [-27.47,-22.817])for(let j of pair){
      tile(m,x+j*1.417,7.441,-109.263,.042,4.418,0,white,linen);
      tile(m,x,7.441,-109.263+j*2.177,2.879,.041,0,white,linen)
   }
   // Each shell is a convex double curve, supported by the reception
   // screen. A second layer catches the reflected light at the edge.
   for(let x of [-26.779,-22.124]){
     for(let j=0;j<12;j++){
        const a=(j-5.5)*.157,t=.884-.031*abs(j-5.5);
        const p=(u,b)=>[x+u*t*sin(a+b),8.148+u*t*cos(a+b),-107.371+.211*u*(1-u)+.047*sin(PI*u)];
        for(let i=0;i<7;i++){
          const u=i/7,v=(i+1)/7;
          m.face(p(u,-.069),p(v,-.069),p(v,.069),p(u,.069),j%3===0?brass:white,j%3===0?metal:solid)
        }
     }
     rod(m,[x,8.148,-107.419],[x,8.148,-107.269],.094,brass,metal,16)
   }

 }
 function shadeDeck(m){
   for(let j=0;j<21;j++){
      const v=-107.005+j*.247;
      m.panel(-48.38,2.009,v,13.245,.028,.239,[0xba946f,0xc5a07c,0xb48b68,0xbc9a78][j%4],wood)
   }
   for(let j=0;j<10;j++)tile(m,-54.243+j*1.28,2.026,-104.528,.012,5.148,0,0x886346,wood);
   for(let j=0;j<4;j++){
      const x=-52.941+j*3.071;
      for(let k of pair)m.panel(x+.347*k,2.294,-104.624,.062,.097,2.153,walnut,wood);
      for(let k of pair)for(let s of pair)m.disc(x+.379*k,2.041,-104.63+.796*s,.059,.05,brass,metal,7)
   }

 }
 apron();cabana();club();chapel();court();borders();accents();
 bakery();sanctuary();sunset();
 Trips.handlers.push(t=>{if(fountainOn&&jets[0].parent.visible)jets[0].scale.y=.908+.107*sin(1.73*t)+.043*sin(4.23*t)});
 Trips.point('bayClub','澜庭会所',-26.58,2,-102.569,0,.057,'西点房、芳疗室和屋顶花园。沿西边石阶去二层，也可乘电梯。');
 Trips.point('baySwim','澜庭水院',-47.971,2,-101.232,0,-.061,'从主塔北门来泳池，西侧能冲洗，池边有日光床。');
 Trips.point('bayChapel','栖花礼堂',-10.682,2,-82.529,0,.152,'沿花径向前，在花拱门前换一束花拍合影。');
 Trips.point('bayCourt','露庭花廊',-46.157,1.943,-51.84,-1.494,-.018,'靠近水池可以开关喷泉，西侧花廊有茶席。');
 return {root,actions,levels,landings,ride,get fountainOn(){return fountainOn},get scheme(){return scheme}}
})();
