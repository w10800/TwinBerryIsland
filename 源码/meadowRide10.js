// 草甸骑旅 · local exhibits. +Z faces the footpath. No world-space constants.
// The host owns all three static batches, the ground and the public way.
function MeadowRide10(ctx){
 const {lot,m,fine:f,far,group}=ctx,I=lot.index;
 const {PI,sin,cos,abs,atan2,hypot,min,max,sqrt,floor,round}=Math,tau=2*PI;
 const {plain:mat,oak,ipe,brushed:steel,travertine:stone,wool,softGlass:glass,shadedGlass:tint,luminous:lit,hash}=R8;
 const [title,desc,surface,signText,dark,paint,accent]=[
  ['赤岭踏频环','交替踩动左右脚踏，沿林间训练环道完成两圈计时。','grass','RIDGE   /   VELODROME',0x353838,0xc74824,0xffb436],
  ['珊风补给吧','在玻璃水吧按刻度调配柑橘、薄荷和莓果骑行饮。','stone','CORAL   /   REFILL',0x104c55,0x31958c,0xfc905d],
  ['青藤驮包营','到帐前试装四件旅行装备，平衡车尾两侧的重量。','grass','GROVE   /   BIKEPACK',0x253d37,0x548361,0xe69a50],
  ['云杉调轮所','转动校正台上的车轮，调节三束辐条让轮圈平稳运转。','wood','SPRUCE   /   TRUING',0x263b4d,0x417993,0xd39953],
  ['碧湾印记车','选印版，在手压印台上叠出落日、松林和山路的旅行卡。','wood','BAY   /   LETTERPRESS',0x293f52,0x247596,0xeb7048]
 ][I];
 const info={title,desc,surface,actions:[],views:[]},K=[-1,1],up=(p,h)=>[p[0],p[1]+h,p[2]];
 const pale=0xf6efd9,paper=0xfaf6e8,iron=0x273234,tire=0x242b2c,chrome=0xb6c8ca,teak=0xa37349,honey=0xcd9a64,
       brass=0xc79a50,night=0x162638,warm=0xffd394,sky=0x9bd7dd,blue=0x45798e,leaf=0x53774c;
 const mx=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((x,j)=>mx(x,b[j],t)),cut=(v,a,b)=>max(a,min(v,b));
 const O=(x,y,z,a=0)=>(u,h,v)=>[x+u*cos(a)+v*sin(a),y+h,z-u*sin(a)+v*cos(a)];
 // A portrait lens needs extra room to include both panniers and side trays.
 const portrait=()=>typeof innerWidth==='number'&&innerWidth<innerHeight*.83;
 const cube=new T.BoxGeometry(),small=new T.SphereGeometry(1,10,6);
 const box=(...args)=>ctx.box(...args);
 function line(a,b,w,y,h,k='wall'){
  const x=b[0]-a[0],z=b[2]-a[2];
  box((a[0]+b[0])/2,(a[2]+b[2])/2,hypot(x,z)+.005,w,y,h,k,-atan2(z,x))
 }
 function view(id,eye,target,fov=54){info.views.push({id,eye,target,fov})}
 function act(x,z,r,label,fn){
  info.actions.push({x,y:0,z,r,label});ctx.action(x,0,z,r,label,fn)
 }
 function gaze(p,q,fov=54,roll=0){Trips.gaze(ctx.at(...p),ctx.at(...q),fov,roll)}
 function play(name,buttons,tick,lens,free){
  const s={kind:'rest9',title:name,buttons:[...buttons,['KeyE','离开',()=>Trips.leave(true)]],
   tick:dt=>tick(min(dt,.1),s),lens:()=>lens(s),free};
  Trips.begin(s)
 }
 // Exactly one material per moving mesh, owned by the local close group.
 function moving(tag,fn){
  const b=R8.model(new T.Group(),false);fn(b);
  const model=b.end(),obj=model.children.length===1?model.children[0]:model;
  group.add(obj);obj.name=tag;return obj
 }
 function plaque(x,y,z,w=2.2){
  R8.plaque(group,x,y,z,title,signText,w,0,{bg:'#163844',rim:'#e5b673',ink:'#fff4d9'})
 }
 function beam(b,p,q,w,d,c,S=steel){
  const v=new T.Vector3().subVectors(new T.Vector3(...q),new T.Vector3(...p)),L=v.length();
  if(L>.0001)b.primitive(cube,...blend(p,q,.5),w,L,d,c,S,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 }
 function post(x,z,h,r=.103,c=teak){
  m.panel(x,h/2,z,2*r,h,2*r,c,oak);box(x,z,2*r,2*r,0,h);
  f.panel(x,.162,z,2*r+.061,.324,2*r+.061,dark,steel);
  f.panel(x,.318,z,2*r+.072,.029,2*r+.072,brass,steel)
 }
 function bollard(x,z){
  m.disc(x,.352,z,.095,.7,dark,steel,8);
  m.disc(x,.79,z,.101,.183,warm,lit,8);
  m.disc(x,.899,z,.118,.042,teak,oak,8);
  box(x,z,.195,.195,0,.918)
 }
 function pot(x,z,s){
  m.disc(x,.194*s,z,.294*s,.388*s,teak,oak,9);
  f.disc(x,.367*s,z,.31*s,.045*s,dark,steel,14);
  f.disc(x,.393*s,z,.287*s,.021*s,0x584331,mat,14);
  box(x,z,.549*s,.55*s,0,.702*s);
  for(let j=0;j<21;j++){
   const a=j*2.3991+z,k=s*(.29+.442*hash(j,6)),h=(.27+.647*hash(8,j))*s;
   const p=(t,w)=>[x+k*t*cos(a)+w*s*sin(a),.38*s+h*t*(2.14-1.312*t)-abs(w)*s*.61,z+k*t*sin(a)-w*s*cos(a)];
   for(let sign of K)f.face(p(0,0),p(.511,.081*sign),p(1,0),p(.581,0),sign<0?0x406848:j%2?0x8ba957:0x5d9257,mat)
  }
 }
 function bench(x,z,w,az,tag){
  const p=O(x,0,z,az);
  box(x,z,w,.767,0,1.002,'seat',az);
  for(let k of K){
   m.panel(...p(k*(w/2-.317),.223,0),.116,.446,.628,dark,steel,0,[0,az,0]);
   beam(f,p(k*(w/2-.317),.35,-.237),p(k*(w/2-.317),.993,-.396),.082,.062,dark)
  }
  for(let j=-2;j<=2;j++)m.panel(...p(0,.456,j*.127),w,.073,.11,honey,ipe,0,[0,az,0]);
  for(let j=0;j<3;j++)m.panel(...p(0,.664+j*.13,-.28-j*.033),w,.114,.063,teak,oak,0,[-.233,az,0]);
  const [u,,v]=p(0,0,1.227);
  act(u,v,1.36,tag,()=>{
   let pan=0;
   play(tag,[['KeyQ','转向',()=>{pan=pan?0:.967}]],(dt,s)=>{
    s.look=mx(s.look||0,pan,min(1,dt*4));
    Trips.status(title,'拖动环顾 · Q 转向 · E 起身')
   },s=>{
    const a=(s.look||0)-s.pan,h=s.tilt-.133;
    gaze(p(0,1.277,0),p(sin(a)*cos(h),1.277+sin(h),cos(a)*cos(h)),66)
   })
  })
 }
 // Skin and visible top have exactly the same triangulation and thickness.
 function roof(fn,n,l,h,color,lining,glassPanel=null){
  const hit=ctx.skin(h);
  for(let j=0;j<n;j++)for(let k=0;k<l;k++){
   const P=(a,b)=>fn((j+a)/n,(k+b)/l),a=P(0,0),b=P(1,0),c=P(1,1),d=P(0,1),
         C=typeof color==='function'?color(j,k):color,clear=glassPanel&&glassPanel(j,k);
   m.face(a,b,c,d,clear?sky:C,clear?glass:wool);
   m.face(up(a,-h),up(d,-h),up(c,-h),up(b,-h),clear?sky:lining,clear?glass:oak);
   hit(a,b,c,d);
   function rim(p,q){
    m.face(p,q,up(q,-h),up(p,-h),C,steel);
    beam(f,up(p,-h-.015),up(q,-h-.015),.043,.043,brass)
   }
   if(!j)rim(a,d);if(j===n-1)rim(b,c);if(!k)rim(a,b);if(k===l-1)rim(d,c)
  }
  const U=min(n,10),W=min(l,6);
  for(let j=0;j<U;j++)for(let k=0;k<W;k++){
   const q=(a,b)=>fn((j+a)/U,(k+b)/W);
   far.face(q(0,0),q(1,0),q(1,1),q(0,1),typeof color==='function'?color(j,k):color,mat)
  }
 }
 // Wheel section in XY. The spoke crossings alternate their flange; the
 // silver ferrules terminate on the inner rim, not on the tyre tread.
 function tireRing(b,p,r,t,c,N=28,S=mat,sides=6){
  const g=new T.TorusGeometry(r,t,sides,N);
  b.primitive(g,...p,1,1,1,c,S);g.dispose()
 }
 function wheel(b,x,y,z,N=28){
  tireRing(b,[x,y,z],.335,.023,tire,N);
  tireRing(b,[x,y,z],.306,.011,chrome,N,mat,4);
  b.pole([x,y,z-.057],[x,y,z+.057],.035,chrome,mat,8);
  for(let j=0;j<20;j++){
   const a=j*tau/20,w=j%2?1:-1;
   const A=[x+.028*cos(a+w*.412),y+.028*sin(a+w*.412),z+w*.038],B=[x+.301*cos(a),y+.301*sin(a),z];
   const off=p=>[p[0]-.0027*sin(a),p[1]+.0027*cos(a),p[2]];
   b.face(A,B,off(B),off(A),j%3?chrome:dark,mat)
  }
 }
 function frame(b,x,y,z,c,rot=0){
  const p=O(x,y,z,rot);
  const tube=(a,d,r,col=c,n=7)=>b.pole(p(...a),p(...d),r,col,mat,n);
  const seat=[-.179,.836,0],low=[-.078,.303,0],stem=[.386,.832,0],fork=[.426,.704,0];
  tube(low,seat,.024);tube(seat,stem,.021);tube(stem,fork,.027);tube(fork,low,.026);
  for(let k of K){
   const back=[-.53,.358,k*.052],front=[.55,.358,k*.05];
   tube(back,low,.013);tube(back,seat,.014);tube(fork,front,.018);
   tube([.467,1.008,.189*k],[.443,1.032,.324*k],.021,tire);
   tube([.465,1.004,.224*k],[.527,.962,.196*k],.009,chrome,5)
  }
  tube([-.22,.995,0],seat,.016,chrome);
  b.primitive(small,...p(-.217,1.002,0),.132,.038,.079,tire,mat,[.02,rot,.049]);
  tube(stem,[.367,.981,0],.017,chrome);tube([.365,.973,0],[.467,1.005,0],.021,tire);
  tube([.468,1.006,-.208],[.468,1.006,.208],.016,chrome);
  b.pipe([p(.517,.975,.207),p(.583,.876,.091),p(.439,.78,.067),p(.158,.724,.037)],.006,tire,mat,4,8);
  tube([-.078,.303,.067],[-.078,.303,.079],.089,iron,12);
  tube([-.53,.358,.054],[-.53,.358,.082],.044,chrome,9);
  for(let k of K){
   tube([-.53,.358+k*.041,.078],[-.078,.303+k*.083,.078],.006,chrome,4)
  }
  tube([.021,.436,0],[.073,.583,0],.037,pale);
  tube([.073,.583,0],[.082,.612,0],.022,accent);
  tube([-.178,.804,0],[-.021,.814,0],.022,pale)
 }
 function pedals(b,p){
  for(let k of K){
   b.pole(p(0,0,.085*k),p(.113*k,.116*k,.085*k),.013,chrome,mat,6);
   b.panel(...p(.113*k,.116*k,.136*k),.072,.026,.118,tire,mat)
  }
 }
 function cycle(x,z,c){
  frame(f,x,0,z,c);
  for(let u of [-.53,.55])wheel(f,x+u,.358,z,24);
  pedals(f,O(x-.078,.303,z))
 }
 // Cross-rail parking stands, wheel cradle, locking hoops and rubber feet.
 function rack(x,z,count=2){
  for(let k of K){
   const u=x+k*1.055;
   for(let t of K){
    const v=z+t*(count*1.109+.244)/2;
    m.panel(u,.431,v,.083,.862,.082,dark,steel);
    f.panel(u,.066,v,.169,.073,.152,chrome,steel)
   }
   m.panel(u,.18,z,.083,.084,count*1.109+.273,dark,steel);
   m.panel(u,.859,z,.122,.062,count*1.109+.388,honey,oak);
   box(u,z,.117,count*1.109+.361,0,.903)
  }
  for(let n=0;n<count;n++){
   const v=z+(n-(count-1)/2)*1.109;
   cycle(x,v,[paint,accent,pale][n]);
   // Opaque inner hoops and down tube retain a silhouette at the 60 m switch.
   for(let j of [-.53,.55]){
    const pt=(i,r)=>[x+j+r*cos(tau*i/20),.358+r*sin(tau*i/20),v];
    for(let i=0;i<20;i++)m.face(pt(i,.353),pt(i+1,.353),pt(i+1,.311),pt(i,.311),tire,steel)
   }
   for(const [a,b] of [[[.425,.704],[-.078,.303]],[[-.078,.303],[-.18,.836]],[[.386,.832],[-.18,.836]]])
    beam(m,[x+a[0],a[1],v],[x+b[0],b[1],v],.019,.014,paint,steel);

   box(x,v,1.849,.644,0,1.079);
   for(let k of K){
    m.panel(x+.548,.047,v+k*.089,.911,.084,.061,chrome,steel);
    f.pipe([[x+.212,.063,v+k*.079],[x+.212,.423,v+k*.079],[x+.447,.659,v+k*.079],
     [x+.798,.496,v+k*.079],[x+.859,.073,v+k*.079]],.018,dark,steel,5,10)
   }
  }
 }

 function ridge(){
  // A small two-lap pedal circuit at grade. Only the current exhibit
  // moves; player position, vehicles, account and inter-player state stay put.
  const X=-5.526,Z=-1.483,A=7.313,B=5.812;
  const on=(a,d=0,h=.027)=>[X+(A+d)*sin(a),h,Z+(B+d)*cos(a)];
  for(let j=0;j<48;j++){
   const a=tau*j/48,b=tau*(j+1)/48;
   function trace(g,l,r,h,c,S){g.face(on(a,l,h),on(b,l,h),on(b,r,h),on(a,r,h),c,S)}
   trace(m,-1.089,1.089,.018,j%2?0xaa6041:0xb16544,stone);
   for(let k of K){
    trace(m,.976*k,1.087*k,.023,pale,mat);
    trace(f,.772*k,.799*k,.024,accent,mat)
   }
   if(j%3===0)trace(f,-.031,.031,.021,paper,mat)
  }
  for(let j=0;j<24;j++){
   const a=tau*j/24,b=tau*(j+1)/24;
   far.face(on(a,-1.08),on(b,-1.08),on(b,1.08),on(a,1.08),paint,mat)
  }
  for(let j=-5;j<=5;j++)for(let k of K)f.panel(X+k*.086,.032,Z+B+j*.168,.173,.012,.166,(j+(k>0))%2?pale:dark);
  const start=Z+B;
  for(let k of K){
   const z=start+k*1.536;
   post(X,z,3.648,.128,paint);
   beam(m,[X,2.364,z],[X,3.459,z-.784*k],.164,.158,dark);
   far.panel(X,1.857,z,.233,3.714,.233,paint);
   m.panel(X,2.361,z,.281,.09,.281,warm,lit)
  }
  m.panel(X,3.584,start,.52,.589,3.519,paint,steel);
  m.panel(X,3.312,start,.53,.067,3.213,warm,lit);
  far.panel(X,3.584,start,.521,.589,3.519,paint);
  box(X,start,.525,3.51,3.27,3.89);
  for(let j=-7;j<=7;j++)for(let k of K)m.panel(X+.272*k,3.596,start+j*.217,.018,.339,.105,j%2?accent:pale);
  // Finish-line clock and carved kilometre stakes.
  for(let j=1;j<=7;j++){
   const [x,,z]=on(j*tau/8,-1.434);
   m.disc(x,.293,z,.09,.586,teak,oak,8);
   m.disc(x,.493,z,.094,.086,j%2?paper:accent,mat,8);box(x,z,.178,.178,0,.599)
  }
  for(let k of K){
   const u=X+k*2.221;
   m.panel(u,1.228,Z,.087,2.451,.087,dark,steel);
   box(u,Z,.103,.105,0,2.477);
   for(let j=0;j<6;j++){
    const a=[u+k*j*.26,2.386-j*.029,Z+.084*sin(j*1.7)],b=[u+k*(j+1)*.26,2.357-j*.029,Z+.084*sin((j+1)*1.7)];
    m.face(a,b,up(b,-.834+.122*j),up(a,-.956+.122*j),j%2?paint:pale,wool)
   }
   pot(u,1.174,1.311)
  }
  // Each rim revolves about its own axle; lean and steering follow the curvature.
  const body=moving('山脊公路车',b=>{
   frame(b,0,0,0,0xff5723);
   // Brake housings, textured lock-on grips, chainring and twin cables.
   for(let k of K){
    for(let j=0;j<8;j++){
     const shaft=u=>[.469-.025*u,1.004+.027*u,k*(.192+.126*u)];
     b.pole(shaft(j/8),shaft(j/8+.035),.0225,j===0||j===7?chrome:iron,mat,8)
    }
    b.pipe([[.529,.963,.197*k],[.572,.872,.155*k],[.524,.794,.098*k],[.428,.745,.031*k]],.005,iron,mat,4,10);
    b.pole([-.361,1,.038*k],[-.155,.972,.038*k],.007,chrome,mat,6);
    b.pole([-.271,.956,.032*k],[-.224,.992,.032*k],.008,chrome,mat,6)
   }
   b.panel(.41,1.043,0,.093,.032,.068,dark);
   b.panel(.41,1.061,0,.073,.007,.051,sky);
   for(let j=0;j<16;j++){
    const p=a=>[-.078+.091*cos(a),.303+.091*sin(a),.075];
    b.panel(...p(j*PI/8),.013,.016,.014,chrome,mat,0,[0,0,j*PI/8])
   }
  });
  const rims=[-.53,.55].map((u,j)=>{
   const g=moving('辐条轮 '+j,b=>{wheel(b,0,0,0,32);b.panel(0,.313,0,.099,.014,.025,accent)});
   body.add(g);g.position.set(u,.358,0);return g
  });
  const crank=moving('曲柄',b=>pedals(b,O(0,0,0)));
  body.add(crank);crank.position.set(-.078,.303,0);
  function position(a,d,v){
   const len=hypot(A*cos(a),B*sin(a)),curve=A*B/len**3;
   body.position.set(...on(a));
   body.rotation.set(-Math.atan(curve*v*v/9.81)*.58,atan2(B*sin(a),A*cos(a)),0,'YXZ');
   for(let j=0;j<2;j++)rims[j].rotation.set(0,j?Math.atan(curve*1.08):0,-d/.358,'YXZ');
   crank.rotation.z=-d/2.018
  }
  const park=()=>position(0,0,0);park();
  // At rest the bike sits in this low, open wheel slot. The lane stays passable.
  for(let k of K)f.panel(X-.527,.067,start+k*.049,.341,.087,.029,dark,steel);
  box(X-.527,start,.334,.122,0,.11,'slab');
  for(let k of K){
   const q=start+k*.53;
   m.panel(X,.079,q,1.768,.158,.107,iron,steel);
   m.panel(X,.17,q,1.761,.032,.097,accent,steel);
   box(X,q,1.771,.12,0,.178,'slab');
   for(let j of K)f.disc(X+j*.817,.199,q,.034,.027,chrome,steel,7)
  }
  // A timing loop remains in the starting bay when the bike is on course.
  for(let k of K){
   f.pipe([[X-.883,.116,start+.061*k],[X-.883,.26,start+.087*k],[X-.792,.453,start+.088*k],
    [X-.594,.609,start+.096*k],[X-.456,.542,start+.093*k],[X-.334,.123,start+.083*k]],.017,chrome,steel,7,12)
  }
  box(X-.608,start,.569,.234,0,.602);
  act(X+.848,6.331,1.724,'踏频环 · 上车',()=>{
   let speed=0,angle=0,distance=0,age=0,last=0,started=false,won=false,miss=0,photo=false;
   function reset(){speed=angle=distance=age=last=miss=0;started=won=false;park()}
   function pedal(foot){
    if(won)return;
    if(last===foot){miss=.47;return}
    last=foot;started=true;speed=min(5.96,speed+1.147)
   }
   play('赤岭 · 两圈计时',[
    ['KeyA','左踏',()=>pedal(-1),'main'],['KeyD','右踏',()=>pedal(1),'main'],
    ['KeyQ',()=>photo?'车上':'全景',()=>{photo=!photo}],['KeyR','重来',reset]
   ],dt=>{
    if(started&&!won){
     const n=Math.ceil(dt/.018);
     for(let j=0;j<n&&angle<tau*2;j++){
      const step=dt/n,metric=hypot(A*cos(angle),B*sin(angle));
      age+=step;speed=max(0,speed-step*(.36+.082*speed*speed));
      const dx=min(speed*step,(2*tau-angle)*metric);
      distance+=dx;angle+=dx/metric
     }
     miss-=dt;won=angle>=2*tau-.00001;
     position(angle,distance,won?0:speed)
    }
    Trips.status(won?'两圈完成 · '+age.toFixed(2)+' 秒':(angle<tau?'第一圈':'第二圈')+'　'+round(speed*3.6)+' km/h　'+age.toFixed(1)+' 秒',
     won?'R 再骑一次 · E 下车':miss>0?'换另一只脚踏':'交替点按 A / D 踩踏 · Q 切换视角',angle/(2*tau))
   },()=>{
    if(photo)gaze(portrait()?[X+2.2,17.453,Z+14.433]:[X+3.03,13.671,Z+11.351],[X,0,Z],portrait()?78:58);
    else{
     const pos=body.position,az=body.rotation.y,bank=body.rotation.x;
     const p=O(pos.x,pos.y,pos.z,az);
     gaze(p(-.241,1.482,.7*sin(bank)),blend(p(2.05,.863,0),on(angle+.393,0,1.127),.476),76,-bank*.43)
    }
   },park)
  });
  // Slatted, split butterfly rest shelter on the outside straight.
  const shade=(u,v)=>[4.452+8.238*u,3.661+1.206*(2*u-1)**2+.331*v,-6.45+9.065*v];
  roof(shade,14,4,.168,(n,k)=>n%7?paint:accent,teak);
  for(let x of [5.303,11.817])for(let z of [-5.562,1.849]){
   const y=shade((x-4.452)/8.238,(z+6.45)/9.065)[1]-.121;
   post(x,z,y,.144);
   far.panel(x,y*.5,z,.245,y,.245,teak)
  }
  for(let i=1;i<14;i++){
   const a=up(shade(i/14,0),-.197),b=up(shade(i/14,1),-.197);
   beam(f,a,b,.106,.104,teak,oak);
   if(i%3===1)beam(f,up(a,-.055),up(b,-.055),.043,.037,warm,lit)
  }
  rack(8.331,-3.292,2);
  bench(8.672,.642,3.877,0,'赤岭 · 看台休息');
  plaque(8.591,3.164,2.674,2.864);
  m.panel(8.591,3.154,2.622,3.052,.807,.088,dark,oak);
  box(8.591,2.622,3.053,.149,2.738,3.596);
  for(let k of K){
   const u=8.591+k*1.223;
   f.pole([u,3.42,2.621],[u,4.017,2.621],.023,brass,steel,8);
   const ax=8.481+k*1.363,az=-3.271;
   f.pole([ax-.337,3.06,az],[ax+.337,3.06,az],.035,brass,steel,8);
   f.panel(ax,3.011,az,.751,.046,.121,warm,lit);
   for(let j of K)f.pole([ax+j*.298,3.061,az],[ax+j*.298,3.885,az],.011,chrome,steel,6)
  }
  // Alternating outside-distance blocks and directional chevrons.
  for(let j=0;j<64;j++){
   const a=j*tau/64,b=a+tau/72;
   f.face(on(a,1.132),on(b,1.132),on(b,1.238),on(a,1.238),j%2?paper:paint,mat);
   if(j%8===3)for(let k of K){
    const p=on(a,k*.212,.034),q=on(a+.049,0,.034);
    f.face(p,q,on(a+.031,0,.034),on(a-.017,k*.212,.034),pale,mat)
   }
  }
  // Timber baffle cut to a ridge line. The narrow metal splice and
  // glass droplets sit behind the two parked road bicycles.
  for(let i=0;i<31;i++){
   const u=5.501+.199*i,h=1.29+sin(i*.471)*.351+.616*abs(sin(i*.162))+.69*abs(i/15-1);
   m.panel(u,h*.5,-5.528,.142,h,.128,i%4?teak:honey,oak);
   f.panel(u,h-.046,-5.448,.114,.035,.02,accent,steel);
   if(i%4===0)f.disc(u,h+.092,-5.517,.037,.189,warm,lit,7)
  }
  box(8.49,-5.531,6.145,.163,0,2.37);
  for(const k of K){
   const x=8.33+2.344*k;
   m.panel(x,.806,-3.203,.094,1.612,.181,dark,steel);
   f.panel(x,1.643,-3.203,.471,.09,.207,honey,oak);
   f.pole([x,1.661,-3.203],[x,1.748,-3.203],.093,chrome,steel,12);
   // A vented shell helmet resting on a hook.
   const p=(i,j)=>{
    const a=i*tau/16,b=j*PI*.5/4;
    return [x+.167*cos(a)*cos(b),1.736+.151*sin(b),-3.203+.121*sin(a)*cos(b)]
   };
   for(let i=0;i<16;i++)for(let j=0;j<4;j++)if(i%3||j===0||j>2)
    f.face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),k>0?pale:accent,mat);
   f.pipe([[x+.131,1.73,-3.104],[x+.022,1.469,-3.024],[x-.107,1.718,-3.101]],.009,tire,mat,5,9);
   box(x,-3.203,.326,.246,0,1.883)
  }
  bollard(4.707,4.79);bollard(12.411,4.73);
  view('circuit',[11.4,11.71,19.88],[-.79,1,-1.7],56);
  view('line',[-2.383,1.47,7.481],[X,1.18,4.39],59)
 }

 function lathe(g,x,y,z,points,c,s=mat,N=16){
  for(let i=0;i<N;i++){
   const p=(j,k)=>[x+points[k][0]*sin(j*tau/N),y+points[k][1],z+points[k][0]*cos(j*tau/N)];
   for(let j=1;j<points.length;j++)g.face(p(i,j-1),p(i+1,j-1),p(i+1,j),p(i,j),c,s)
  }
 }
 function bar(){
  const x=-2.062,z=-.523;
  // Canopy rolls up into a translucent clerestory over the service side.
  const cover=(u,v)=>[x-7.671+15.342*u,3.838+1.18*sin(PI*v)+.312*cos(2*PI*u)+.54*u,-6.754+9.735*v];
  roof(cover,12,14,.177,(j,k)=>j%3?paint:pale,honey,(a,b)=>b>4&&b<9);
  for(let k of K){
   const u=x+6.885*k;
   for(let v of [.074,.859]){
    const [X,h,Z]=cover((u-x+7.671)/15.342,v);
    post(X,Z,h-.17,.096,dark);far.panel(X,h*.5,Z,.16,h,.16,dark)
   }
  }
  for(let j=0;j<=6;j++)for(let k=0;k<14;k++){
   const a=cover(j/6,k/14),b=cover(j/6,(k+1)/14);
   beam(f,up(a,-.217),up(b,-.217),.144,.116,honey,oak);
   if(j%2)beam(f,up(a,-.285),up(b,-.285),.049,.046,warm,lit)
  }
  const panes=[[-6.886,1.557],[-6.886,-4.725],[-5.679,-6.024],[5.541,-6.024],[6.881,-4.725],[6.881,-.263]];
  for(let i=1;i<panes.length;i++){
   const a=[x+panes[i-1][0],0,panes[i-1][1]],b=[x+panes[i][0],0,panes[i][1]];
   const n=Math.ceil(hypot(a[0]-b[0],a[2]-b[2])/1.475);
   for(let j=0;j<n;j++){
    const p=blend(a,b,j/n),q=blend(a,b,(j+1)/n);
    const height=r=>cover((r[0]-x+7.671)/15.342,(r[2]+6.754)/9.735)[1]-.192;
    const h=height(p),l=height(q);
    m.face(up(p,.41),up(q,.41),up(q,l),up(p,h),sky,glass);
    beam(m,up(p,.232),up(q,.232),.443,.146,paint,steel);
    beam(m,p,up(p,h),.094,.094,dark);
    beam(m,up(p,h),up(q,l),.121,.119,dark);
    line(p,q,.146,0,max(h,l))
   }
   far.face(a,b,up(b,3.598),up(a,3.598),sky,mat)
  }
  const H=1.098;
  m.panel(x,.526,z,8.514,1.052,1.316,paint,oak);
  m.panel(x,H-.049,z,8.692,.098,1.463,pale,stone);
  box(x,z,8.692,1.46,0,H);
  far.panel(x,.523,z,8.529,1.062,1.351,paint);
  for(let n=-24;n<=24;n++)f.panel(x+.172*n,.514,z+.671,.061,.87,.066,n%6?paint:honey,oak);
  m.panel(x,.977,z+.707,8.44,.034,.039,warm,lit);
  m.panel(x,1.344,-4.441,8.726,2.688,.417,dark,steel);
  box(x,-4.294,8.784,.84,0,2.701);
  for(let j=0;j<3;j++){
   const y=1.107+.679*j;
   f.panel(x,y,-4.072,8.683,.097,.424,honey,oak);
   f.panel(x,y-.057,-3.967,8.525,.025,.04,warm,lit);
   for(let n=0;n<11;n++){
    const u=x+(n-5)*.757,h=.254+.2*hash(j,n);
    lathe(f,u,y+.052,-4.094,[[.086,0],[.109,.039],[.101,h*.62],[.046,h*.786],[.039,h]],
     [sky,pale,paint,accent][(n+j)%4],n%2?tint:mat,8);
    f.disc(u,y+h+.069,-4.094,.047,.04,brass,steel,8)
   }
  }
  plaque(x,3.102,-4.177,3.089);
  m.panel(x,3.102,-4.246,3.327,.864,.12,dark,oak);
  box(x,-4.246,3.33,.121,2.658,3.542);
  // Triple dispenser with a common copper spout and one graduated carafe.
  const tones=[0xf99721,0x5dcfb3,0xd54069];
  for(let j=0;j<3;j++){
   const u=x+[-1.433,-.723,.82][j];
   f.disc(u,H+.096,z-.213,.242,.193,brass,steel,19);
   f.disc(u,H+.497,z-.213,.19,.614,tones[j],mat,22);
   f.disc(u,H+.504,z-.213,.213,.644,sky,glass,22);
   f.disc(u,H+.855,z-.213,.222,.081,pale,mat,22);
   f.pipe([[u,H+.843,z-.211],[u,H+1.112,z-.213],[x+.061,H+1.203+.097*j,z-.164],[x,H+1.153,z+.236],[x,H+.951,z+.236]],.028,brass,steel,7,12);
   box(u,z-.213,.463,.483,H,H+1.141);
   for(let k of K)f.panel(u+k*.17,H+.449,z-.213,.029,.482,.083,paper,steel)
  }
  box(x,z+.182,.439,.541,H,H+1.221);
  for(let k of K){
   for(let n=0;n<3;n++){
    const u=x+k*(2.123+n*.371),v=z+.19;
    f.disc(u,H+.028,v,.143,.056,teak,ipe,12);
    f.disc(u,H+.169,v,.089,.212,tones[n],mat,14);
    lathe(f,u,H+.046,v,[[.093,0],[.119,.288],[.109,.291],[.082,.012]],sky,glass,14);
    f.pole([u,H+.167,v],[u+.082,H+.455,v],.011,paper,mat,5)
   }
   pot(x+k*5.11,.14,1.491);
   for(let j=0;j<3;j++){
    const u=x+k*(2.41+.368*j),v=-2.016-.194*j,h=cover((u-x+7.671)/15.342,(v+6.754)/9.735)[1]-.176;
    f.pole([u,2.774,v],[u,h,v],.013,dark,steel,6);
    lathe(f,u,2.724,v,[[.228,0],[.206,.128],[.051,.262]],brass,steel,12);
    f.disc(u,2.721,v,.226,.031,warm,lit,12);
    box(u,v,.456,.456,2.697,h)
   }
  }
  const X=x,Y=H+.052,Z=z+.211;
  f.disc(X,H+.03,Z,.279,.051,dark,steel,22);
  lathe(f,X,Y,Z,[[.183,0],[.189,.708],[.183,.741],[.171,.741],[.169,.015]],pale,glass,32);
  for(let j=0;j<=20;j++){
   f.panel(X+.138,Y+.034*j,Z+.14,j%5?.038:.078,.006,.009,night,steel,0,[0,.717,0])
  }
  const levels=[.331,.708,1];
  for(let j=0;j<3;j++)f.panel(X-.128,Y+.681*levels[j],Z+.146,.119,.011,.009,tones[j],lit,0,[0,-.691,0]);
  const layers=tones.map((c,n)=>moving('气泡补给 · '+n,b=>b.disc(0,.5,0,.166,1,c,mat,28)));
  const pour=moving('玻璃龙头 · 流柱',b=>b.disc(0,.5,0,.014,1,pale,mat,9));
  const fill=(v,active=false)=>{
   let h=0;
   for(let j=0;j<3;j++){
    const a=layers[j];a.position.set(X,Y+h,Z);a.visible=v[j]>.002;a.scale.y=max(.0001,.681*v[j]);h+=.681*v[j]
   }
   pour.visible=active;pour.position.set(X,Y+h,Z);pour.scale.y=.894-h
  };
  const reset=()=>fill([.31,.36,.259]);reset();
  act(x,1.648,1.725,'珊风补给 · 调一瓶骑行饮',()=>{
   let n=0,pouring=false,amount=[],score=0;
   function start(){n=score=0;pouring=false;amount=[0,0,0];fill(amount)}
   function stop(){
    pouring=false;const target=levels[n]-(levels[n-1]||0);
    score+=max(0,1-abs(amount[n]-target)*4.6);
    n++;fill(amount)
   }
   start();
   play('珊风 · 三味气泡水',[
    ['Space',()=>n===3?'再调一瓶':pouring?'停杯':'开龙头',()=>{if(n===3)start();else if(pouring)stop();else pouring=true},'main'],
    ['KeyR','清空重来',start]],dt=>{
     let total=amount.reduce((a,b)=>a+b,0);
     if(pouring){
      amount[n]+=min(1-total,dt*.254);total=amount.reduce((a,b)=>a+b,0);
      if(total>=.99999){stop();while(n<3)stop()}
     }
     fill(amount,pouring);
     Trips.status(n===3?'配比得分 '+round(score*100/3)+' / 100':['柑橘','薄荷','莓果'][n]+' · 总液面 '+round(total*100)+'% / 目标 '+round(levels[n]*100)+'%',
      n===3?'空格再调一瓶 · E 离开':'按一下开始，看到液面接近左侧色标再按一下',total)
    },()=>gaze([X+.083,Y+.749,Z+1.872],[X,Y+.468,Z],42),reset)
  });
  rack(8.432,-2.421);
  bench(7.519,3.622,3.274,.291,'玻璃吧 · 休息');
  for(let k of K)bollard(x+5.36*k,4.639);
  view('bar',[11.71,7.781,16.439],[-.748,1.021,-1.81],55);
  view('pour',[x+.51,1.777,1.856],[x,1.566,z],49)
 }

 // A timber A-frame with tensioned sides and an open fly, not a solid tent.
 function bivouac(x,z){
  const sheet=(u,v)=>{
   const t=2*u-1,a=abs(t);
   return [x+2.486*t,.125+2.776*(1-a)-.116*sin(PI*a)-.103*sin(PI*v)+.091*cos(PI*2*v)*(1-a),z+5.026*(v-.5)]
  };
  roof(sheet,10,8,.051,(n,j)=>j===0||j===7?honey:paint,paint);
  for(let k of K){
   for(let b of K){
    const p=sheet(k>0?1:0,b>0?1:0),q=sheet(.5,b>0?1:0);
    beam(m,p,q,.104,.104,honey,oak);
    beam(f,up(p,.119),up(q,.134),.026,.026,pale);
    const r=sheet(.5+k*.272,b>0?1:0),anchor=[p[0]+k*.621,.063,p[2]+.491*b];
    f.pole(r,anchor,.014,pale,mat,5);
    f.pole(anchor,up(anchor,.174),.043,dark,steel,7);
    line(anchor,p,.111,0,.328)
   }
   // The foot latch and the side seam meet at the ground.
   m.panel(x+2.466*k,.076,z,.097,.142,5.068,honey,oak);
   box(x+2.466*k,z,.146,5.063,0,.158);
   const u=x+.991*k;
   m.panel(u,.201,z-.689,1.07,.296,2.24,teak,ipe);
   f.panel(u,.408,z-.671,1.044,.179,2.177,k<0?pale:accent,wool,.079);
   f.panel(u,.568,z-1.396,.781,.177,.511,paper,wool,.086);
   f.panel(u,.512,z-.003,.997,.065,.338,paint,wool,.03);
   box(u,z-.69,1.05,2.253,0,.519);
   const t=sheet(k>0?1:0,1),p=sheet(.5,1);
   m.face(t,p,[x+.822*k,1.149,z+2.414],[x+1.116*k,.106,z+2.391],honey,wool);
   line([x+1.116*k,0,z+2.39],t,.121,0,1.243);
   f.pipe([t,blend(t,p,.42),[x+.835*k,1.214,z+2.511],[x+1.099*k,.096,z+2.403]],.028,pale,wool,6,12)
  }
  const a=sheet(0,0),b=sheet(1,0),c=sheet(.5,0);
  m.face(a,b,c,a,paint,wool);far.face(a,b,c,a,paint);
  line(a,b,.101,0,2.924);
  f.pole(up(sheet(.5,0),-.151),up(sheet(.5,1),-.17),.045,teak,oak,7);
  f.pole([x,2.179,z+.874],[x,2.683,z+.874],.012,dark,steel,5);
  f.disc(x,2.087,z+.874,.118,.228,warm,lit,12);
  f.disc(x,2.231,z+.874,.178,.061,dark,steel,12);
  box(x,z+.874,.318,.327,1.957,2.684);
  // The sleeping bay stands on a sealed groundsheet. A removable mat
  // follows the existing aisle. Both pillow cameras stay inside the fly.
  m.panel(x,.006,z,4.892,.012,4.939,0x6a5847,ipe);
  f.panel(x,.016,z+.055,.876,.009,4.521,0x99755a,wool);
  for(let d of K)f.panel(x+d*.387,.022,z+.055,.026,.004,4.458,0xd6ba83,wool);
  for(let i=-10;i<=10;i++)for(let d of K){
    const Z=z+.195*i+.077;
    f.face([x,.023,Z],[x+.336*d,.023,Z-.08],[x+.336*d,.023,Z-.049],[x,.023,Z+.031],
      i%4?0xd2ae75:0x26493a,wool)
  }
  for(let k of K){
    const u=x+k*.991;
    m.panel(u,.041,z-.689,.939,.059,2.094,0x543e2f,ipe);
    for(let j=0;j<6;j++)f.panel(u,.536,z-.12+j*.046,.937,.009,.009,j%2?0xb8bc96:paper,wool);
    f.panel(u,.519,z-.694,1.022,.054,.923,k===1?0xac6345:0x365351,wool,.025);
    for(let r of K){
       f.panel(u+r*.397,.551,z-.691,.032,.009,.879,honey,wool);
       f.panel(u+r*.331,.551,z-.691,.012,.009,.879,paper,wool)
    }
    for(let j=-2;j<=2;j++)f.panel(u+j*.107,.549,z-.637,.06,.012,.062,k===1?paper:accent,wool,0,[0,.785,0]);
    // Cross-grain tape sewn to the same pitched panel. Keep every pocket
    // close to the cloth and well above the sleeping pad.
    const hem=(t,v,d=.047)=>{
      const a=sheet(.5+k*(.113+.142*t),.546+.311*v);
      return [a[0]-k*d,a[1]-d*.66,a[2]]
    };
    for(let j=0;j<6;j++){
       const a=j/6,b=(j+1)/6;
       f.face(hem(a,0),hem(b,0),hem(b,1),hem(a,1),k===1?0x896646:0x284141,wool)
    }
    for(let i=0;i<3;i++){
       const a=(i+.066)/3,b=(i+.933)/3;
       const face=(u,v)=>hem(u,a+(b-a)*v,.055+.044*sin(PI*v));
       for(let j=0;j<5;j++){
          let v=j/5,w=(j+1)/5;
          f.face(face(.373,v),face(.962,v),face(.962,w),face(.373,w),i===1?paint:k===1?0xd1b684:0x7b9b85,wool);
          f.pole(face(.373,v),face(.373,w),.008,honey,steel,5)
       }
       for(let r of [a,b])f.pole(hem(.039,r,.062),hem(.985,r,.062),.011,teak,ipe,5);
       const P=(t,d=.059)=>hem(t,(a+b)*.5,d);
       if(i===0){
          f.pole(P(.089),P(.416),.038,paper,wool,16);
          for(const t of [.116,.261])f.pole(P(t),P(t+.032),.041,t===.116?teak:paint,ipe,13)
       }else if(i===1){
          f.pole(P(.193),P(.429),.043,iron,steel,14);
          f.pole(P(.118),P(.212),.064,dark,steel,14);
          f.pole(P(.109),P(.129),.055,chrome,steel,18);
          f.pole(P(.106),P(.113),.043,pale,lit,18);
          for(let j=0;j<4;j++)f.pole(P(.228+j*.032),P(.242+j*.032),.046,paint,steel,12)
       }else{
          f.pole(P(.187),P(.414),.047,accent,steel,14);
          f.bulb(...P(.191),.041,.041,.051,accent,steel);
          f.pole(P(.132),P(.211),.023,chrome,steel,11);
          f.pole(P(.124),P(.163),.027,dark,steel,12)
       }
       const p=face(.478,.5);
       f.pole(p,[p[0]-.017*k,p[1]-.01,p[2]],.016,brass,steel,9);
    }
    for(let i of [0,1])f.pole(hem(i,0,.052),hem(i,1,.052),.014,honey,ipe,6);
    // Recessed bed end storage: rolled ground pad and the retaining straps.
    const V=z+.792;
    f.pole([u-.373,.157,V],[u+.373,.157,V],.139,k>0?sky:honey,wool,20);
    for(let d of K)f.pole([u+d*.23,.157,V],[u+d*.282,.157,V],.148,night,ipe,18);
    box(u,V,.748,.295,.012,.311,'equipment')
  }
  const chart=R8.signTexture(512,304,(g,W,H)=>{
    g.fillStyle='#e8d8ad';g.fillRect(0,0,W,H);
    g.strokeStyle='#b98445';g.lineWidth=2;g.strokeRect(9,9,W-18,H-18);
    g.save();g.beginPath();g.rect(18,18,W-36,H-81);g.clip();
    const G=g.createLinearGradient(0,0,0,214);G.addColorStop(0,'#87a8a3');G.addColorStop(1,'#fae0a5');
    g.fillStyle=G;g.fillRect(0,0,W,H);
    g.fillStyle='#ffcf6b';g.beginPath();g.arc(348,91,44,0,tau);g.fill();
    for(let j=0;j<4;j++){
       g.fillStyle=['#899c7c','#598077','#315952','#1e4241'][j];g.beginPath();g.moveTo(0,H);
       for(let i=0;i<=94;i++)g.lineTo(5.6*i,104+31*j+21*sin(i*.134+j*2.1)+26*hash(i>>2,j+1));
       g.lineTo(W,H);g.fill()
    }
    g.strokeStyle='#f5d496';g.lineWidth=3;
    g.beginPath();g.moveTo(96,251);g.bezierCurveTo(431,174,5,199,218,133);g.stroke();
    g.restore();g.font='bold 24px "Songti SC",serif';g.fillStyle='#214a43';g.textAlign='center';g.fillText('青 藤 园   ·   骑 行 手 记',256,278,451)
  },'青藤园 · 双床帐挂布');
  const art=R8.printOn(group,chart,x,1.179,z-2.41,1.588,.942,0,false);
  art.material.emissiveMap=chart;art.material.emissive.setHex(0x625942);
  for(let d of K){
    f.pole([x-.844,1.179+d*.477,z-2.419],[x+.844,1.179+d*.477,z-2.419],.023,honey,oak,9);
    f.pole([x+d*.694,1.652,z-2.418],[x,2.752,z-2.458],.009,paper,wool,5)
  }
  act(x,z+1.383,1.287,'营帐 · 靠坐听风',()=>{
   let side=-1;
   play('青藤 · 山林双床帐',[['KeyQ','换铺位',()=>side=-side]],(dt,s)=>Trips.status(side>0?'东侧铺位':'西侧铺位','拖动环顾 · E 回帐前'),s=>{
    const a=-side*.299-s.pan,h=cut(s.tilt-.113,-.6,.682),u=x+.763*side;
    gaze([u,1.152,z-1.085],[u+sin(a)*3,1.152+sin(h)*3,z-1.085+cos(a)*3],71)
   })
  })
 }
 function camp(){
  bivouac(-6.71,-3.674);
  // The right-hand ridge cloth opens up over the reading seat.
  const cover=(u,v)=>[3.445+7.078*u,2.578+.594*u+.58*cos(PI*2*v)-.267*sin(PI*u),-6.124+6.471*v];
  roof(cover,6,10,.052,accent,honey);
  for(let u of [0,1])for(let v of [0,1]){
   const [x,y,z]=cover(u,v);
   post(x,z,y,.07,teak);far.panel(x,y/2,z,.128,y,.131,teak)
  }
  bench(6.984,-2.104,3.24,.063,'林下长椅 · 歇脚');
  for(let j=0;j<=8;j++){
   const a=cover(j/8,1),p=up(a,-.265-.113*sin(j*2.411));
   f.pole(p,a,.01,iron,steel,5);f.disc(...p,.069,.112,warm,lit,10);
   box(p[0],p[2],.128,.117,p[1]-.082,a[1])
  }
  // Touring bicycle facing into the trees with an open rear luggage carrier.
  const x=0,z=-1.619,angle=PI/2;
  frame(f,x,0,z,accent,angle);
  for(let u of [-.53,.55]){
   const Z=z-u;
   for(let r of [.335,.307]){
    const g=new T.TorusGeometry(r,r>.324?.024:.013,6,28);
    f.primitive(g,x,.358,Z,1,1,1,r>.324?tire:chrome,mat,[0,angle,0]);g.dispose()
   }
   for(let j=0;j<17;j++){
    const a=j*tau/17;
    f.pole([x+(j%2?.046:-.046),.358,Z],[x,.358+.299*sin(a),Z-.299*cos(a)],.0034,chrome,steel,4)
   }
  }
  pedals(f,O(x,.303,z+.078,angle));
  box(x,z,.82,1.924,0,1.079);
  const rear=z+.616;
  m.panel(x,.835,rear,1.174,.073,.637,teak,oak);
  for(let k of K){
   const u=x+k*.38;
   m.panel(u,.546,rear,.385,.522,.546,paint,wool);
   f.panel(u,.819,rear,.422,.074,.592,honey,wool,.032);
   for(let j of K){
    f.panel(u+.128*j,.564,rear+.281,.046,.486,.028,dark,mat);
    f.panel(u+.128*j,.702,rear+.306,.074,.068,.031,brass,steel);
    f.pole([x+.084*k,.351,z+.53],[u+.123*k,.804,rear+.241*j],.024,chrome,steel,6)
   }
   box(u,rear,.431,.59,.258,1.328);
   const table=k*1.69;
   m.panel(table,.642,rear,1.119,.116,.655,honey,oak);
   box(table,rear,1.134,.657,0,.939);
   for(let t of K)m.panel(table+t*.406,.319,rear,.099,.638,.583,dark,oak)
  }
  // Tool-roll retention straps and the top of each weatherproof pannier.
  for(let k of K){
   for(let j of K){
    const u=k*.38+.131*j;
    f.panel(u,.924,rear-.269,.037,.244,.041,teak,oak);
    f.panel(u,.994,rear-.244,.063,.054,.012,brass,steel)
   }
   const u=k*1.69;
   f.panel(u,.551,rear+.338,1.111,.077,.028,honey,oak);
   for(let j=0;j<9;j++)f.panel(u-.431+j*.106,.551,rear+.355,.031,.045,.012,j%2?dark:pale)
  }
  // Folding kitchen by the reading seat, outside the packing aisle.
  const X=9.432,Z=-2.297;
  for(let k of K){
   for(let j of K)f.pole([X-.51*k,.052,Z+j*.317],[X+.561*k,.604,Z+j*.317],.031,chrome,steel,7);
   m.panel(X+k*.482,.041,Z,.119,.08,.802,dark,steel)
  }
  for(let j=-3;j<=3;j++)m.panel(X,.64,Z+j*.111,1.591,.081,.099,teak,oak);
  box(X,Z,1.583,.78,0,.709);
  const h=X+.374;
  f.disc(h,.725,Z,.146,.113,dark,steel,18);
  f.disc(h,.913,Z,.111,.341,warm,lit,16);
  lathe(f,h,1.047,Z,[[.209,0],[.188,.067],[.047,.174]],paint,steel,16);
  f.pipe([[h-.127,.826,Z],[h-.177,1.23,Z],[h,1.376,Z],[h+.177,1.23,Z],[h+.127,.826,Z]],.009,brass,steel,6,18);
  const t=X-.361;
  lathe(f,t,.682,Z,[[.153,0],[.208,.061],[.203,.211],[.149,.282],[.117,.312]],chrome,steel,21);
  f.disc(t,1.006,Z,.139,.025,dark,steel,18);
  f.disc(t,1.043,Z,.049,.049,teak,oak,14);
  f.pipe([[t-.138,.778,Z],[t-.243,.817,Z],[t-.322,.98,Z],[t-.393,1.017,Z]],.057,chrome,steel,8,10);
  f.pipe([[t-.174,.886,Z],[t-.171,1.111,Z],[t,1.206,Z],[t+.167,1.106,Z],[t+.174,.899,Z]],.018,dark,steel,6,16);
  box(X,Z,1.475,.431,.702,1.264);
  for(let k of K){
   const p=[-6.71+2.294*k,.239,-1.203],q=[p[0]+k*.517,.133,p[2]+.366];
   f.pole(p,q,.014,pale,wool,6);
   f.disc(q[0],.124,q[2],.041,.244,brass,steel,9)
  }
  const loads=[3,1.5,.5,2],names=['赤色帐包','蓝色睡垫','随身药包','炊具包'];
  const from=loads.map((_,j)=>[(j<2?-1:1)*1.684+(j%2?.246:-.246),.702,rear]);
  const colors=[0xbb4629,blue,paper,accent],gear=loads.map((weight,j)=>moving(names[j],b=>{
   if(j<2)b.pole([-.19,.109,0],[.19,.109,0],.109,colors[j],mat,18);
   else if(j===2){
    b.panel(0,.099,0,.347,.191,.236,paper,mat,.046);
    b.panel(0,.1,.121,.096,.027,.013,paint);b.panel(0,.1,.121,.026,.101,.013,paint)
   }else{
    b.disc(0,.09,0,.167,.177,colors[j],mat,18);b.disc(0,.179,0,.172,.024,dark,mat,18);
    b.pole([-.047,.21,0],[.047,.21,0],.022,chrome,mat,7)
   }
   if(j<2)for(let k of K)b.pole([.124*k,.109,0],[.146*k,.109,0],.114,dark,mat,14)
  }));
  function unload(){gear.forEach((g,j)=>g.position.set(...from[j]))}
  unload();
  // Two retaining bars form the slotted bike stand.
  for(let k of K)m.panel(k*.063,.081,z-.501,.057,.162,.941,dark,steel);
  m.panel(x,1.868,-3.259,2.625,.701,.091,dark,oak);
  plaque(x,1.878,-3.196,2.456);
  for(let k of K)post(1.15*k,-3.269,1.907,.059);
  box(x,-3.251,2.625,.109,1.516,2.222);
  for(let k of K){pot(3.54*k,2.75,1.228);bollard(5.361*k,4.567)}
  act(x,.589,1.41,'驮包营 · 平衡装车',()=>{
   const slots=[],sums=[0,0];let move=null,full=-1;
   function load(side){
    const n=slots.length;
    if(move||n===4)return;
    const stack=slots.filter(s=>s===side).length;
    if(stack>=2){full=side;return}
    full=-1;
    const dest=[side?.38:-.38,.875+stack*.249,rear];
    slots.push(side);sums[side]+=loads[n];move={n,dest,t:0}
   }
   function reset(){slots.length=0;sums.fill(0);move=null;full=-1;unload()}
   function undo(){
    if(move||!slots.length)return;
    full=-1;const side=slots.pop(),n=slots.length;sums[side]-=loads[n];gear[n].position.set(...from[n])
   }
   play('青藤 · 驮包平衡',[
    ['KeyA','装左边',()=>load(0),'main'],['KeyD','装右边',()=>load(1),'main'],['KeyQ','撤回',undo],['KeyR','重新打包',reset]
   ],dt=>{
    if(move){
     const u=move.t=min(1,move.t+1.993*dt),n=move.n;
     gear[n].position.set(...up(blend(from[n],move.dest,u*u*(3-2*u)),sin(u*PI)*.624));
     if(u===1)move=null
    }
    const n=slots.length,done=n===4&&!move;
    Trips.status('左 '+sums[0]+' kg    右 '+sums[1]+' kg',
     done?(sums[0]===sums[1]?'正好平衡，整装出发！ · R 重玩':'左右相差 '+abs(sums[0]-sums[1])+' kg · Q 撤回'):
     full>=0?(full?'右侧已满，改装左侧或撤回':'左侧已满，改装右侧或撤回'):move?'正在装车':names[n]+' '+loads[n]+' kg · 每侧限两件，目标各 3.5 kg',n/4)
   },()=>gaze(portrait()?[0,2.518,4.257]:[0,2.166,2.189],[0,.934,rear-.143],portrait()?77:53),unload)
  });
  view('canvas',[13.273,6.992,16.44],[0,1.26,-1.05],56);
  view('panniers',[1.3,1.73,2.216],[0,.956,-1.161],55)
 }

 function spruce(){
  // Open-front timber bays, clerestories and a long shared bench.
  for(let k of K){
   const ridge=(u,v)=>[k*4.76+(u-.5)*9.52,3.011+1.378*(1-abs(2*u-1))+.132*v,-6.117+8.85*v];
   roof(ridge,8,6,.163,paint,honey,(u,v)=>u===2&&v<5);
   for(let j=0;j<4;j++){
    const v=.084+.271*j;
    for(let q of [0,1]){
     const p=up(ridge(q,v),-.191),b=up(ridge(.5,v),-.191);
     beam(m,p,b,.116,.162,honey,oak);
     beam(f,up(p,-.098),up(b,-.098),.046,.043,warm,lit)
    }
    beam(m,up(ridge(0,v),-.312),up(ridge(1,v),-.312),.106,.128,dark,steel)
   }
   for(let j of K){
    const u=k*4.76+4.284*j;
    if(k*j<0)continue;
    for(let z of [-5.41,1.88]){
     post(u,z,3.098,.139);
     far.panel(u,1.515,z,.192,3.03,.19,honey)
    }
   }
   for(let n=0;n<6;n++){
    const u=k*4.76+(n-2.5)*1.418;
    m.panel(u,1.437,-5.464,1.383,2.852,.078,n%3?sky:paint,n%3?glass:oak);
    f.panel(u-.717,1.466,-5.413,.064,2.941,.064,dark,steel)
   }
   box(k*4.76,-5.464,8.53,.122,0,2.905);
   far.panel(k*4.76,1.383,-5.441,8.666,2.765,.097,paint)
  }
  for(let z of [-5.432,-1.327])post(0,z,2.967,.172,teak);
  const x=-4.36,z=-1.44;
  // Pegboard, hanging hex keys, spanners and retainer clips.
  m.panel(x,1.582,z-1.223,6.599,2.635,.148,dark,oak);
  m.panel(x,.882,z,6.769,.141,1.459,honey,oak);
  box(x,z-1.233,6.623,.202,0,2.936);box(x,z,6.782,1.471,0,.961);
  for(let k of K){
   const u=x+2.413*k;
   m.panel(u,.425,z,1.631,.811,1.348,paint,steel);
   for(let j=0;j<4;j++){
    f.panel(u,.169+j*.183,z+.684,1.569,.151,.043,dark,steel);
    f.panel(u,.187+j*.183,z+.724,.731,.043,.044,chrome,steel)
   }
   for(let j=0;j<8;j++){
    const p=x+k*(1.233+j*.267),h=2.215-.056*j;
    f.pole([p,h,z-1.079],[p,2.396,z-1.079],.027,chrome,steel,8);
    tireRing(f,[p,2.442,z-1.079],.055,.012,chrome,12,steel,4);
    f.pole([p,2.474,z-1.172],[p,2.474,z-1.035],.016,brass,steel,5);
    if(k>0){
     for(let b of K)f.pole([p,h,z-1.079],[p+b*.041,h-.083,z-1.079],.019,chrome,steel,6)
    }else f.pole([p,h,z-1.079],[p+.127,h,z-1.079],.024,accent,steel,6)
   }
   f.panel(u,1.436,z-1.109,1.984,.038,.102,teak,oak);
   for(let j=0;j<4;j++){
    const p=u+j*.317-.501;
    f.disc(p,1.159,z-.312,.109,.371,j%2?accent:pale,mat,11);
    f.disc(p,1.394,z-.312,.048,.107,iron,steel,9)
   }
  }
  plaque(x,2.633,z-1.122,1.872);
  f.panel(x,2.937,z-.704,6.611,.123,1.31,dark,steel);
  f.panel(x,2.861,z-.151,6.414,.042,.091,warm,lit);
  box(x,z-.692,6.612,1.308,2.817,2.999);
  // Axle on a forked truing stand. Only an adjustment deforms the rim;
  // spinning the wheel never allocates new geometry.
  const y=1.614;
  f.panel(x,1.001,z,.919,.101,.634,dark,steel);
  for(let k of K){
   const p=[x+k*.237,1.043,z-.126],q=[x,y,z-.091];
   f.pole(p,q,.051,chrome,steel,8);
   f.pole([x+.519*k,1.044,z],[x+.519*k,y,z],.028,brass,steel,7);
   f.panel(x+.464*k,y,z,.126,.031,.091,accent,steel)
  }
  box(x,z,1.132,.661,.951,2.186);
  const keyColor=[0xf8ad3d,0x42c9ce,0xee655b];
  const rotor=moving('三色辐条 · 校正轮',b=>{
   wheel(b,0,0,0,56);
   for(let j=0;j<3;j++){
    const a=sectorAngle(j),u=cos(a),v=sin(a);
    b.pole([.061*u,.061*v,.014],[.3*u,.3*v,.016],.007,keyColor[j],mat,5);
    b.primitive(small,.287*u,.287*v,.034,.019,.019,.019,keyColor[j],mat)
   }
  });
  function sectorAngle(j){return PI*.5+j*tau/3}
  rotor.position.set(x,y,z);
  const point=moving('校正游标',b=>{
   b.face([0,.376,.045],[.052,.437,.045],[0,.431,.074],[-.052,.437,.045],pale,mat);
   b.pole([0,.437,.045],[0,.457,.045],.031,accent,mat,6)
  });
  point.position.set(x,y,z);
  tireRing(f,[x,y,z-.068],.36,.009,pale,36,steel,4);
  // Keep floating point normals on this one deforming wheel during packScene9.
  rotor.userData.keepFloats=true;
  const A=rotor.geometry.attributes.position,reference=A.array.slice();
  rotor.geometry.computeBoundingSphere();rotor.geometry.boundingSphere.radius+=.058;
  const turns=[2,-2,1];
  function shape(){
   for(let j=0;j<A.count;j++){
    const a=reference[j*3],b=reference[j*3+1],r=hypot(a,b);
    if(r<.179)continue;
    const angle=atan2(b,a);
    let error=0;
    for(let p=0;p<3;p++)error+=turns[p]*.012*max(0,cos(angle-sectorAngle(p)))**6;
    A.setXYZ(j,a*(1+error/r),b*(1+error/r),reference[j*3+2])
   }
   A.needsUpdate=true;rotor.geometry.computeVertexNormals()
  }
  function reset(){rotor.rotation.z=point.rotation.z=0;turns.splice(0,3,2,-2,1);shape()}
  reset();
  act(x,z+1.748,1.811,'校轮台 · 调整辐条',()=>{
   let j=0,spinning=false,time=0,ok=false;
   function adjust(d){
    if(ok||spinning)return;
    turns[j]=cut(turns[j]+d,-3,3);shape()
   }
   function begin(){
    if(spinning)return;
    if(ok){ok=false;reset();j=0;return}
    spinning=true;time=0
   }
   play('云杉 · 校轮台',[
    ['KeyA','收紧',()=>adjust(-1)],['KeyD','放松',()=>adjust(1)],
    ['KeyQ','换色',()=>{if(!spinning&&!ok)j=(j+1)%3}],
    ['Space',()=>ok?'重玩':'试转',begin,'main']
   ],dt=>{
    if(spinning){
     time=min(1,time+dt/2.27);
     rotor.rotation.z=-2*tau*time*(2-time);
     if(time===1){spinning=false;rotor.rotation.z=0;ok=turns.every(t=>t===0)}
    }
    point.visible=!spinning&&!ok;point.rotation.z=j*tau/3;
    const n=turns[j],total=turns.reduce((s,n)=>s+abs(n),0);
    Trips.status(ok?'试转完成 · 轮圈已校正':spinning?'试转中 · 看两侧间隙':['黄','青','红'][j]+' 区　'+(n>0?'外凸 '+n+' 格':n<0?'内缩 '+(-n)+' 格':'已对齐'),
     ok?'空格重玩 · E 离开':'外凸收紧，内缩放松 · Q 换区 · 调平三色后试转',1-total/9)
   },()=>gaze([x+.036,y+.182,z+1.614],[x,y,z],portrait()?62:42),()=>{point.visible=true;reset()})
  });
  rack(5.491,-2.673,2);
  bench(5.12,1.239,3.437,-.343,'工房 · 看车歇脚');
  for(let k of K){pot(k*8.309,3.184,1.512);bollard(k*3.016,4.868)}
  view('workshop',[-13.24,6.21,16.58],[0,1.084,-.72],54);
  view('truing',[x+.764,1.99,z+2.328],[x,1.523,z],49)
 }

 function postVan(){
  // Aluminium teardrop, hand-crimped seams and two painted gooseneck fenders.
  const x=-1.823,z=-2.478,w=5.462,d=2.372;
  const contour=(j,v)=>{
   const a=PI*j/24;
   return [x-(w/2)*cos(a),1.441+1.667*sin(a)+.254*sin(2*a),z+v*d/2]
  };
  const top=ctx.skin(.143);
  for(let k of K){
   const front=z+k*d/2;
   m.panel(x,1.029,front,w,.832,.081,paint,steel);
   m.panel(x,.662,front,w,.11,.131,chrome,steel);
   m.panel(x,.82,front,w,.038,.107,accent);
   m.panel(x,1.453,front,w,.117,.135,pale);

   for(let j=0;j<24;j++){
    const a=contour(j,k),b=contour(j+1,k);
    if(j===0||j===23){
     const u=j===0?b:a;
     m.face(a,b,[u[0],1.441,u[2]],a,pale,steel);continue
    }
    const A=[a[0],1.442,a[2]],B=[b[0],1.442,b[2]];
    const pane=k>0&&j>5&&j<18;
    m.face(A,B,b,a,pane?sky:pale,pane?tint:steel);
    if(j%3===0)beam(f,A,a,.052,.062,chrome)
   }
   for(let j=0;j<12;j++){
    const a=contour(2*j,k),b=contour(2*j+2,k),c=[x,1.161,front];
    far.face(a,b,c,a,pale)
   }
   far.panel(x,1.015,front,w,.866,.069,paint)
  }
  for(let j=0;j<24;j++){
   const a=contour(j,-1),b=contour(j+1,-1),c=contour(j+1,1),q=contour(j,1);
   m.face(a,b,c,q,pale,steel);
   top(a,b,c,q);
   if(j%2===0)beam(f,up(a,.003),up(q,.003),.021,.034,chrome);
   beam(f,q,c,.037,.038,chrome);
   if(j%2===0)far.face(a,contour(j+2,-1),contour(j+2,1),q,pale)
  }
  for(let k of K){
   m.panel(x+k*w/2,1.014,z,.058,.796,d,paint,steel);
   f.panel(x+1.651*k,.371,z,.147,.729,1.475,dark,steel);
   f.panel(x+1.651*k,.047,z,.437,.094,1.734,teak,oak);
   tireRing(f,[x+.926,.433,z+k*(d*.5+.119)],.362,.069,tire,32);
   f.pole([x+.926,.433,z+k*d*.5],[x+.926,.433,z+k*(d*.5+.175)],.307,paper,steel,22);
   f.pole([x+.926,.433,z+k*(d*.5+.179)],[x+.926,.433,z+k*(d*.5+.207)],.117,brass,steel,16);
   for(let j=0;j<12;j++){
    const p=t=>[x+.926+.484*cos(t*PI/12),.433+.484*sin(t*PI/12),z+k*1.453];
    beam(f,p(j),p(j+1),.086,.132,accent,steel)
   }
  }
  box(x,z,w+.054,d+.119,0,1.493);box(x+.926,z,1.023,2.947,0,.935);
  // Fold-out striped fabric awning is an independent walkable skin.
  const awning=(u,v)=>[x-2.35+4.699*u,2.768-.393*v+.054*cos(PI*2*v),-1.522+v*1.932];
  roof(awning,13,5,.059,j=>j%2?pale:accent,honey);
  for(let j=0;j<13;j++){
   const a=awning(j/13,1),b=awning((j+1)/13,1);
   f.face(a,b,up(b,-.224),up(a,-.224),j%2?pale:accent,wool)
  }
  for(let k of K){
   const u=x+2.286*k;
   f.pole([u,1.442,-1.224],[u,2.364,.386],.027,brass,steel,9);
   box(u,-.424,.073,1.589,1.426,2.39);
   post(x+k*1.576,-.298,.954,.067);
   f.panel(x+k*1.576,.587,-.296,.121,.076,1.287,teak,oak)
  }
  plaque(x,1.803,-1.223,2.212);
  m.panel(x,1.806,-1.301,2.34,.673,.116,dark,oak);
  m.panel(x,.982,-.594,3.853,.116,1.716,honey,oak);
  box(x,-.593,3.861,1.724,0,1.051);
  f.panel(x,1.043,-.331,1.391,.019,.864,dark,wool);
  const Z=-.281,Y=1.059;
  f.panel(x,Y-.004,Z,1.048,.011,.673,paper);
  for(let k of K){
   f.panel(x,Y+.003,Z+.308*k,.999,.008,.009,paint);
   f.panel(x+.497*k,Y+.003,Z,.009,.008,.624,paint)
  }
  f.panel(x+1.133,1.339,Z-.083,.139,.606,.138,paint,steel);
  f.panel(x+.914,1.624,Z-.083,.491,.097,.137,chrome,steel);
  f.panel(x-1.14,1.104,Z,.499,.108,.349,chrome,steel);
  f.panel(x-1.14,1.165,Z,.469,.021,.311,paint,wool);
  f.panel(x-1.096,1.209,Z,.437,.026,.212,brass,steel,0,[0,.413,0]);
  box(x+.914,Z-.083,.587,.225,1.033,1.811);
  for(let j=0;j<3;j++){
   const u=x-.726+j*.184;
   f.disc(u,1.143,-.997,.078,.179,[accent,paint,teak][j],mat,14);
   f.disc(u,1.251,-.997,.077,.042,chrome,steel,14)
  }
  // Original three-cut landscape. The printed layers lie on the paper,
  // so the impression stays in place while inspecting it from either side.
  const cuts=['山路','松林','落日'].map((tag,n)=>moving(tag+' · 印版',b=>{
   if(n===0){
    for(let j=0;j<25;j++){
     const point=(i,l)=>[-.463+i*.0366,.003,l? .257:.022+.061*sin(i*.398)-.067*cos(i*.508)];
     b.face(point(j,0),point(j+1,0),point(j+1,1),point(j,1),paint)
    }
    for(let j=0;j<14;j++){
     const line=(i,k)=>[-.116+.126*sin(i*.461)+k*(.007+i*.0026),.005,.121+i*.00974];
     b.face(line(j,-1),line(j,1),line(j+1,1),line(j+1,-1),pale)
    }
   }else if(n===1){
    for(let j=0;j<11;j++){
     const u=-.421+j*.046,r=.126+.108*hash(j,2);
     for(let t=0;t<3;t++){
      const w=.042-.007*t,z=.071-.043*t;
      b.face([u-w,.008,z],[u+w,.008,z],[u+.006,.008,z-r*.613],[u-.001,.008,z-r*.699],j%2?leaf:dark)
     }
    }
   }else{
    const p=i=>[.218+.101*cos(i*tau/24),.008,-.138+.103*sin(i*tau/24)];
    for(let j=1;j<23;j+=2)b.face(p(0),p(j),p(j+1),p(j+2),accent);
    for(let j=0;j<3;j++)b.panel(.372,.009,-.202+.032*j,.121,.004,.011,brass)
   }
  }));
  const head=moving('铜质手压印章',b=>{
   b.disc(0,.004,0,.139,.01,dark,mat,22);
   b.disc(0,.037,0,.148,.074,brass,mat,24);
   b.disc(0,.173,0,.047,.244,chrome,mat,14);
   b.primitive(small,0,.317,0,.143,.086,.143,teak)
  });
  const keys10=['山路','松林','落日'];
  function idle(){
   head.position.set(x+.752,1.183,Z-.083);
   cuts.forEach(g=>{g.visible=true;g.scale.x=1;g.position.set(x,Y+.004,Z)})
  }
  idle();
  act(x,1.261,1.403,'碧湾 · 手压旅行卡',()=>{
   let done=0,n=0,u=0,busy=false,zoom=false;
   const start=()=>{done=n=u=0;busy=zoom=false;idle();cuts.forEach(g=>g.visible=false)};
   start();
   function press(){
    if(busy)return;
    if(done===7){start();return}
    if(done&(1<<n))while(done&(1<<n))n=(n+1)%3
    busy=true;u=0
   }
   play('碧湾 · 三色套印',[
    ['KeyQ',()=>done===7?'翻转构图':'换印版',()=>{
     if(busy)return;
     if(done===7){for(let g of cuts)g.scale.x*=-1;return}
     do{n=(n+1)%3}while(done&(1<<n))
    }],['Space',()=>done===7&&!busy?'换新卡':'盖印',press,'main'],
    ['KeyF',()=>zoom?'全景':'看成品',()=>zoom=!zoom],['KeyR','重印',start]
   ],dt=>{
    if(busy){
     u=min(1,u+dt*.976);
     const w=sin(PI*u),t=min(1,w*1.247);
     head.position.set(x+mx(.752,[.083,-.214,.218][n],t),1.183+.244*w-.36*w**5,Z+mx(-.083,[.136,-.086,-.128][n],t));
     if(u>=.48){cuts[n].visible=true;done|=1<<n}
     if(u===1){busy=false;if(done!==7)while(done&(1<<n))n=(n+1)%3}
    }
    const count=cuts.filter(o=>o.visible).length;
    Trips.status(done===7?'三版套印完成 · 碧湾纪念卡':keys10[n]+' 版　'+count+' / 3',done===7?'Q 翻转构图 · F 近看 · 空格重印 · E 离开':'Q 选版 · 空格压印 · F 近看',count/3)
   },()=>gaze(zoom?[x,2.027,Z+(portrait()?.951:.447)]:[x+.133,2.012,Z+1.089],[x,1.096,Z],portrait()?(zoom?78:74):(zoom?45:52)),idle)
  });
  // Two formed aluminium gutter rails, running lights and deck hardware.
  for(let k of K){
   const u=x+k*2.22;
   m.panel(u,1.655,-1.162,.126,.421,.136,dark,steel);
   f.panel(u,1.654,-1.079,.139,.252,.042,warm,lit);
   m.panel(u,.889,-1.135,.246,.101,.104,k>0?accent:warm,lit);
   for(let i=0;i<7;i++)f.disc(u,1.203+i*.139,-1.135,.031,.019,brass,steel,8);
   f.pipe([[u,2.344,.394],[u,2.504,.217],[u,2.649,-.384],[u,2.779,-1.41]],.024,teak,oak,7,16);
   const y=2.239;
   f.panel(u,y,-1.189,.287,.315,.085,paint,steel,.031);
   for(let j=-2;j<=2;j++)f.panel(u,y+.051*j,-1.128,.242,.023,.058,dark,steel)
  }
  f.panel(x,2.368,-.663,2.514,.061,.074,dark,steel);
  f.panel(x,2.327,-.663,2.483,.029,.059,warm,lit);
  for(let k of K)f.pole([x+k*1.167,2.334,-.663],[x+k*1.167,2.721,-.663],.013,chrome,steel,7);
  for(let i=0;i<26;i++){
   const u=x-2.35+i*.188;
   f.panel(u,.952,.273,.088,.047,.026,i%2?dark:accent);
   f.disc(u,.982,.161,.016,.089,chrome,steel,7)
  }
  // Ink wells, spare stamp handles and two stacked envelopes.
  for(let j=0;j<3;j++){
   const u=x+1.601-.151*j;
   f.disc(u,1.123,-.873,.066,.167,teak,oak,12);
   f.primitive(small,u,1.227,-.873,.077,.06,.071,[paint,accent,honey][j],mat)
  }
  for(let j=0;j<4;j++){
   const h=1.052+j*.017;
   f.panel(x-1.383,h,-.886,.517,.014,.241,j%2?paper:pale,wool,0,[0,.111*j,0])
  }
  // The rubber pad contacts the page on the downstroke.
  m.panel(x,1.036,.223,3.81,.028,.063,brass,steel);
  m.panel(x,.873,-.428,3.739,.064,.079,teak,oak);
  for(let k of K){
   f.pole([x+k*1.657,.191,-1.142],[x+k*1.656,.879,.125],.036,dark,steel,7);
   f.disc(x+1.565*k,.041,-.297,.146,.078,chrome,steel,12)
  }
  rack(3.319,-1.47,1);pot(4.716,.368,.863);
  bench(3.433,1.313,2.271,.095,'邮车旁 · 望远');
  view('trailer',[-6.776,3.768,7.779],[-.41,1.194,-.664],50);
  view('print',[x+.691,1.903,1.038],[x,1.099,Z],51)
 }
 [ridge,bar,camp,spruce,postVan][I]();
 small.dispose();cube.dispose();
 return info
}
