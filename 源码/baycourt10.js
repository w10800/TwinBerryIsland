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
    float lamp=pow(.5+.5*cos(ct.x*1.29)*cos(ct.z*1.29),3.);
    float wall=(.12+.42*lamp+.27*max(0.,-Nct.y)+.129*exp(-abs(fy-1.38)));
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.072,.068,.057)+
      vec3(1.,.633,.338)*wall*(.117+lateCT));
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
    gl_FragColor=vec4(c*vec3(.61,.79,.83),.143+.381*fres+.115*smoothstep(20.,49.,length(eyeC)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 commonSky(glass);
 const water=new T.ShaderMaterial({uniforms:{timeC:waveTime,nightC:nightMix,grainC:{value:lut}},side:T.DoubleSide,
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
   gl_FragColor=vec4(c,1.);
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
  const greens=[0x316548,0x739459,0x375f38,0x4d7841,0x7c9852];
  for(let j=0;j<19;j++){
   const a=j*2.399+t,c=cos(a),b=sin(a),r=s*(.439+.56*hash(j,t)),h=s*(.374+.616*hash(j+1,t+18));
   const p=(u,v,l)=>[x+r*(u*c-v*b),y+h*l,z+r*(u*b+v*c)];
   for(let k of [-1,1]){
    const C=greens[(j+(k===1?1:0))%5];
    m.face(p(0,0,0),p(.237,.144*k,.538),p(.644,.187*k,.775),p(.493,0,.878),C,solid);
    m.face(p(.493,0,.878),p(.644,.187*k,.775),p(1.05,0,.654),p(.842,0,.8),C,solid)
   }
   if(flower&&j%4===0){
    const [u,v,w]=p(.377,0,1.45);
    m.pole([x,y,z],[u,v,w],.008*s,pine,solid,5);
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
  for(let k of [-1,1])for(let i of [-1,1])m.pole(p(k*.379,.047,i*.796),p(k*.298,h,i*.717),.047,walnut,wood,8);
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
  lathe(m,x-1.114,y+1.136,z,[[.069,0],[.118,.153],[.043,.264],[.041,.29]],ocean,solid,18);
  needle(m,x-1.114,y+1.406,z,.265,39,true);
  body(x,y,z,w+.16,1.227,1.241)
 }
 // The north shore shares a thin stone apron. Leave a real recess in the
 // slab for the pool (no water shader floating over a normal walking floor).
 function apron(){
  const m=batch('海堤 · 水院基座',-35,2,-107,401,root,true);
  arc(m,-35.2,1.194,-107.19,48.83,.463,22.94,2.488,slate);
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
  const m=batch('澜庭 · 无边水院',-49,2,-109,238,root,true),d=batch('澜庭 · 日光席',-49,3,-108,205);
  const cx=-48.825,cz=-111.699;
  // Raised coping and submerged continuous access steps on the short sides.
  m.panel(cx,.975,cz,15.902,.054,9.171,0x27616a,stone);
  // Continuous submerged treads, in a local surface override only. The
  // original shore is retained beyond the coping and under the other venues.
  game.surface((x,z)=>{
   const d=min(7.946-abs(x-cx),4.581-abs(z-cz));
   if(d<0)return null;
   return 1.7-.221*min(3,Math.floor(d/.663))
  });
  for(let j=0;j<4;j++)for(let k of [-1,1]){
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
  plate(d,plan(cx,cz,15.891,9.16,.141),cx,2.038,cz,foam,water);
  for(let x of [-55.723,-53.878]){
   d.pipe([[x,2,-106.442],[x,2.684,-106.59],[x,2.724,-107.065],[x,2.61,-107.462],[x,1.732,-107.513]],.038,0xbac9cb,metal,8);
   body(x,1.67,-106.996,.084,1.089,1.171)
  }
  for(let j=0;j<3;j++)m.pole([-55.723,1.745+.147*j,-107.515],[-53.878,1.745+.147*j,-107.515],.049,steel,metal,10);
  for(let j=0;j<4;j++)chaise(d,-52.941+j*3.071,2,-104.63,PI,j%2?pine:fig);
  for(let j=0;j<2;j++){
   const x=-51.438+6.142*j,z=-103.578;
   d.disc(x,3.376,z,.037,2.753,walnut,wood,12);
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
   fen(m,[-57.326,z],[-55.89,z],2,2.66);
   m.panel(-55.958,3.323,z,.073,2.631,.096,brass,metal)
  }
  sign(d,-57.189,4.974,-101.04,'澜庭水院','P O O L     /     S H O W E R',PI/2,2.41);
  call(-55.496,2,-100.126,1.749,'水院 · 冲洗',()=>Life9.service('shower'));
  call(-54.751,1.479,-108.17,1.986,'澜庭 · 水边小憩',()=>pause('澜庭 · 水边小憩',-54.68,2.784,-109.239,.497,-.099));
  call(cx,1.037,cz,3.187,'澜庭 · 临水看船',()=>pause('澜庭 · 听潮',cx,2.562,cz-.714,0,-.057));
  m.end();d.end()
 }
 const landings=[[-19.3,2,-102.27],[-19.3,7.4,-102.27],[-19.3,12.8,-102.27]];
 function ride(){
  Trips.pick('澜庭会所 · 电梯','三层朝海，一层西边是泳池。',landings.map(([x,y,z],i)=>[i+1+'F　'+['临海西点房','芳疗与理疗','日落花园'][i],i===0?'去泳池可走西廊':i===1?'也可走楼梯到一楼':'露台取景与双人休息',()=>Lift10.ride({id:'bayClub',title:'澜庭会所',levels,to:i+1,x,z,yaw:PI,pitch:-.052,depth:1.686,half:.926,clearance:13.97}),abs(P.y-y)<.7]))
 }
 function club(){
  const g=visibility(group('澜庭会所 · 海阶',root),-25,8,-107,421),m=model(g),d=batch('澜庭 · 室内陈设',-25,8,-107,132,g);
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
    if(j%2===0)m.panel(x+j*.83,y+h-.212,z,.041,.043,D-1.46,gold,light)
   }
  }
  // Twin window seats and a ribbon light advertise the sea-facing facade.
  for(let k of [-1,1]){
   const u=-25.66+k*5.931;
   arc(d,u,2.133,-113.981,2.541,.368,.879,.34,oak,wood);
   d.panel(u,2.584,-113.981,2.474,.197,.813,pearl,linen,.086);
   d.panel(u,2.839,-114.25,2.521,.728,.234,pine,linen,.077);
   body(u,2,-113.981,2.518,.964,.894);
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
    lathe(d,x,2,z,[[.331,.046],[.166,.143],[.076,.639],[.556,.714]],brass,metal,24);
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
     Haven.cup(d,x+k*.287,2.842,z-.121*k,white);
     Haven.plate(d,x+k*.198,2.842,z+.244*k,brass)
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
   lamp(d,x,10.452,-109.617,12.153,.431)
  }
  for(let i=-8;i<=8;i++)m.panel(-25.182,9.263,-109.537+i*.231,.077,3.723,.144,oak,wood);
  body(-25.182,7.4,-109.537,.089,3.727,3.829);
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
    d.pole([a,8.497,-109.848],[a,8.497,-109.499],.114,white,linen,19);
    d.pole([a,8.497,-109.722],[a,8.497,-109.678],.117,pine,linen,18)
   }
   d.panel(x,8.357,-109.239,.683,.051,.383,walnut,wood,.023);
   for(let i=-1;i<=1;i++){
    const a=x+i*.159;
    lathe(d,a,8.385,-109.243,[[.048,0],[.061,.053],[.042,.135],[.031,.161],[0,.164]],i===1?fig:ocean,solid,12);
    d.disc(a,8.565,-109.243,.036,.051,brass,metal,10)
   }
  }
  // Crescent of timber rafters over a free-standing sunset garden.
  for(let j=0;j<35;j++){
   const u=j/34,x=-29.16+12.374*u,z=-108.58-.913*sin(PI*u);
   const len=6.273+6.211*sin(PI*u),h=16.559+.832*cos(1.61*PI*u);
   m.panel(x,h,z,.216,.443,len,oak,wood,0,[.091,0,0]);
   body(x,h-.551,z,.251,1.213,len,'roof');
   if(j%4===0)m.panel(x,h-.229,z,.076,.027,len-.041,gold,light,0,[.091,0,0])
  }
  for(let k of [-1,1])for(let j of [-1,1])post(m,-22.986+k*4.421,12.8,-108.74+j*2.48,k===1?3.382:4.236,.116);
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
  m.end();d.end()
 }
 // Flower conservatory. Curved glass ribs are fitted to a shallow catenary.
 const petals=[],jets=[];
 let scheme=0,fountainOn=true;
 function chapel(){
  const m=batch('栖花 · 婚礼温室',-10,6,-86,306,root,true),d=batch('栖花 · 花桌与长椅',-10,4,-86,124);
  const x=-10.682,z=-86.281;
  arc(m,x,1.502,z,18.584,.312,15.952,2.196,pearl);
  floorArea(x,z,18.526,16.481,0,1.814);
  deck(m,x,2,z,17.643,15.046,2.013,.254);
  m.panel(x,1.711,-94.889,3.527,.538,2.588,pearl,stone);
  floorArea(x,-94.889,3.527,2.588,0,1.982);
  for(let k of [-1,1]){
   m.panel(x+k*1.292,2.017,z,.032,.021,14.346,brass,metal);
   const u=x+k*6.889;
   fen(m,[u,z-6.303],[u,z+6.303],2,3.971);
   for(let j=0;j<7;j++){
    const v=z-5.98+j*1.989;
    post(m,u,2,v,3.992,.096)
   }
   for(let j of [-1,1]){
    fen(m,[u,z+j*5.956],[x+k*2.112,z+j*5.956],2,3.938);
    post(m,x+k*2.076,2,z+j*5.956,3.978,.142)
   }
  }
  for(let i=0;i<11;i++)for(let j=0;j<22;j++){
   const f=(a,b,h=0)=>{const u=(a+j)*PI/22;
    return [x+6.978*cos(u),5.873+4.807*sin(u)+.48*sin(u)*cos(PI*(i+b)/11)+h,z+((i+b)/11-.5)*12.193]
   };
   m.face(f(0,0),f(0,1),f(1,1),f(1,0),foam,glass);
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
   if(i%2===0&&j%2===0){
    const p=f(1,.64);body(p[0],p[1]-.392,p[2],1.86,.879,2.427,'roof')
   }
  }
  for(let j of [-1,1]){
   m.panel(x,5.919,z+6.084*j,13.894,.183,.237,white,stone);
   sign(m,x,5.766,z+6.294*j,'栖 花','G L A S S H O U S E',j===1?0:PI,2.641)
  }
  for(let k of [-1,1]){
   for(let j=-1;j<=1;j++){
    const u=x+k*3.464,v=z+.582+j*1.527;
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
  arc(d,florX,2,florZ,1.077,.888,2.72,.213,pine,wood);
  arc(d,florX,2.882,florZ,1.141,.117,2.796,.206,white,stone);
  arc(d,florX,2.12,florZ,1.098,.053,2.761,.217,brass,metal);
  body(florX,2,florZ,1.141,.999,2.796,'counter');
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
   const g=b.end();g.visible=j===0;petals.push(g)
  }
  for(let i=-2;i<=2;i++)for(let j of [-1,1])lamp(d,x+j*(2.834+.3*sin(i)),5.491+.637*cos(i),z+1.513*i,9.834,.283);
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
  m.end();d.end()
 }
 // South forecourt: a small open pergola frames the approach. The old
 // library and the overhead pedestrian bridge have independent clearances.
 function court(){
  const m=batch('露庭 · 喷泉与花廊',-51,4,-51,238,root,true),d=batch('露庭 · 茶席',-51,3,-51,57);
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
  for(let j=0;j<6;j++){
   const a=j*TAU/6;
   const g=new T.TorusGeometry(1,.053,6,39,PI*1.698);
   m.primitive(g,fx+.341*sin(a),3.693,fz+.364*cos(a),.752,1.34,.987,j%2?brass:steel,metal,[.251,a,.251]);g.dispose()
  }
  const spray=new T.MeshBasicMaterial({color:0xb0e2e2,transparent:true,opacity:.612,depthWrite:false,side:T.DoubleSide});
  const b=model(group('泉线',m.parent,fx,2.449,fz),false);
  for(let i=0;i<14;i++){
   const a=TAU*i/14;
   const path=Array.from({length:10},(_,j)=>{
    const t=j/9,u=1.954-1.313*t;return [u*cos(a),(.83+.16*(i%3))*4*t*(1-t),u*sin(a)]
   });
   b.pipe(path,.0195,white,spray,5,11);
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
  for(let k of [-1,1])Haven.cup(d,-57.698+k*.267,2.613,z,foam);
  body(-57.698,1.943,z,1.162,.732,1.151,'seat');
  lamp(d,-57.698,4.216,z,5.776,.552);
  call(-56.473,1.943,z,1.657,'花廊 · 看喷泉',()=>pause('露庭 · 竹影茶席',-56.706,3.336,z+1.253,1.374,-.117));
  m.end();d.end()
 }
 // The canopy and perimeter planting are medium-distance geometry, so an
 // arrival by boat still reads the pool and the planted terraces.
 function borders(){
  const m=batch('澜庭 · 立体植栽与遮阳',-33,8,-105,293,root,true);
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
  const m=batch('澜庭 · 花台与门庭',-28,7,-103,199,root,true);
  for(let [x,y,z,s,t] of [[-17.39,12.8,-110.724,.842,1],[-30.889,12.8,-106.49,.998,2],[-58.297,2,-108.561,1.2,3],[-35.618,2,-97.889,1.124,4],[-14.313,2,-115.892,1.116,5],[-41.73,2,-102.708,.959,6]])gardenTree(m,x,y,z,s,t);
  // Narrow moulded soffit on the upper terrace.
  for(let side of [-1,1]){
   const p=(a,h)=>[-29.16+12.374*a,16.559+.832*cos(1.61*PI*a)+h-.091*side*(3.136+3.106*sin(PI*a)),-108.58-.913*sin(PI*a)+side*(3.136+3.106*sin(PI*a))];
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
   for(let j=0;j<5;j++){
    const u=x+k*1.823,z=-83.184-j*1.161;
    m.disc(u,2.062,z,.21,.1,brass,metal,15);
    for(let i=-1;i<=1;i++){
     const h=.321+.126*(i+1);
     m.disc(u+.109*i,2.124+h/2,z,.049,h,white,linen,12);
     m.bulb(u+.109*i,2.149+h,z,.016,.039,.017,gold,light)
    }
    body(u,2,z,.35,.633,.329)
   }
   for(let j=0;j<3;j++)needle(m,x+k*2.461,3.088,-85.287+(j-1)*1.528,.367,j+99,true);
   for(let j=0;j<17;j++){
    const v=j/16;
    const p=(u,h)=>[x+k*(2.103+.273*sin((v+h)*PI*1.5)+u),4.737-2.633*(v+h),-89.777+.078*cos(5*(v+h))];
    if(j<16)m.face(p(-.073,0),p(.089,0),p(.083,.069),p(-.082,.069),white,linen)
   }
  }
  m.end()
 }
 apron();cabana();club();chapel();court();borders();accents();
 Trips.handlers.push(t=>{if(fountainOn)jets[0].scale.y=.908+.107*sin(1.73*t)+.043*sin(4.23*t)});
 Trips.point('bayClub','澜庭会所',-26.58,2,-102.569,0,.057,'西点房、芳疗室和屋顶花园。沿西边石阶去二层，也可乘电梯。');
 Trips.point('baySwim','澜庭水院',-47.971,2,-101.232,0,-.061,'从主塔北门来泳池，西侧能冲洗，池边有日光床。');
 Trips.point('bayChapel','栖花礼堂',-10.682,2,-82.529,0,.152,'沿花径向前，在花拱门前换一束花拍合影。');
 Trips.point('bayCourt','露庭花廊',-46.157,1.943,-51.84,-1.494,-.018,'靠近水池可以开关喷泉，西侧花廊有茶席。');
 return {root,actions,levels,landings,ride,get fountainOn(){return fountainOn},get scheme(){return scheme}}
})();
