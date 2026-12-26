// A 36 m wheel with sixteen levelled cabins. Each visit takes ownership of
// the next cabin at the loading deck. The photo book stays on this device.
const MoonWheel=(()=>{
 const {group,model,phong,ipe,wool,softGlass,brushed,luminous,travertine,plain,oak,plaque,floor,fence,lerp:L,smooth:S,action}=R8;
 const angle=81*rad,s=sin(angle),c=cos(angle),[X,H,Z]=Ridge.wheel;
 const title='月牙湾摩天轮',ivory=0xfff3d7,gold=0xca9058,bronze=0xc99458,pearl=0xe6e2d7,steel=0x5d685f,cedar=0x6e4731;
 const wheel=group(title,R8.root,X,H,Z,angle),platform=group('月湾茶屋',R8.root,X,0,Z,angle);
 function xyz(u,h,v){return new V(X+u*c+v*s,h,Z-u*s+v*c)}
 const rim=group('月轮',wheel),deck=model(platform);
 function seat(t){const a=t*PI/60;return xyz(-18*sin(a),H-18*cos(a),0)}
 function volume(x,z,w,d,lo,hi,kind='wall'){
  const p=xyz(x,0,z);bodyAt(p.x,p.z,w,d,lo,hi,kind,81)
 }
 function balustrade(a,b){
   fence(deck,a,b,3.758,1.036,false,cedar);const p=xyz(a[0],0,a[1]),q=xyz(b[0],0,b[1]);railBody([p.x,p.z],[q.x,q.z],.123,3.69,4.816)
 }
 deck.panel(0,2.466,.96,14.57,2.33,10.826,0xa69c80,travertine,.121);
 deck.panel(0,3.661,.96,14.83,.184,11.04,0xe1bf89,ipe);
 volume(0,.96,14.84,11.04,1.531,3.753,'slab');
 for(let j=0;j<37;j++)deck.panel(-7.193+j*.3995,3.754,.953,.013,.008,10.854,0x856042);
 for(let k of [-1,1]){
  balustrade([k*7.302,-4.412],[k*7.302,6.327]);balustrade([k*7.302,6.327],[k*2.306,6.327]);
  balustrade([k*6.799,1.98],[k*1.23,1.98]);
  volume(k*2.957,0,5.76,4.02,1.41,5.673,'wheel');
  for(let j of [-1,1]){
    let a=[k*5.71,3.653,3.062*j],b=[0,23,j*2.218];
    deck.pole(a,b,.427,pearl,brushed,26);
    deck.pole([k*6.156,3.77,3.162*j],b,.198,0xaa8e67,brushed,18);
    deck.disc(a[0],3.91,a[2],.758,.56,steel,brushed,21);
    deck.disc(a[0],4.214,a[2],.691,.094,gold,brushed);
    for(let i=0;i<8;i++)deck.disc(a[0]+.591*sin(i*PI/4),4.285,a[2]+.591*cos(i*PI/4),.047,.061,0x625649,brushed,6);
    volume(a[0],a[2],1.37,1.37,3.4,6.09,'post')
  }
  const u=k*2.39;
  deck.panel(u,4.349,2.762,1.52,1.178,.883,0xa36646,ipe,.081);
  for(let j=0;j<6;j++)deck.panel(u-.65+.26*j,4.39,3.224,.051,1.03,.053,gold,brushed,.012);
  deck.panel(u,4.987,2.762,1.66,.138,.941,0xf1e4cb,travertine,.056);
  volume(u,2.76,1.612,.914,3.749,5.06);
  deck.panel(u,5.176,2.824,.401,.246,.085,steel,brushed,.018,[-.31,0,0]);
  deck.panel(u,5.224,2.884,.343,.128,.018,0xa7f0df,luminous,0,[-.31,0,0]);
  deck.panel(k*3.78,5.68,4.752,.169,3.856,.172,cedar,ipe,.018);volume(k*3.78,4.752,.206,.199,3.74,7.64);
  deck.panel(k*3.78,5.792,4.848,.067,1.262,.026,0xffca68,luminous);
  deck.panel(k*3.781,4.312,4.752,.245,1.02,.24,0xb48656,brushed,.026)
 }
 balustrade([-7.26,-4.382],[7.232,-4.382]);
 deck.panel(0,7.421,4.758,8.498,.304,1.485,0x573727,ipe,.127);
 deck.panel(0,7.222,5.278,8,.061,.046,0xffdda2,luminous);
 plaque(platform,0,7.469,5.524,'月牙湾摩天轮','SUNSET   /   TEA CABINS',3.31);
 for(let k=-5;k<=5;k++)if(abs(k)>2){
   deck.disc(k*.688,7.06,4.823,.29,.047,gold,brushed);
   deck.bulb(k*.688,6.94,4.823,.16,.18,.16,0xffcd73,luminous)
 }
 for(let i=0;i<=54;i++){
  const x=6.23*L(-1,1,i/54);
  deck.panel(x,7.691,4.822,.057,.135,2.18+.47*cos(i*.116),0xc39667,ipe)
 }
 // Stairs, rails, the cabin dock and the moving wheel all share the same frame.
 shifted(X,0,Z,81,()=>stairsBetween([0,1.622,10.65],[0,3.753,6.403],4.249));
 deck.pole([0,H,-2.996],[0,H,2.996],1.61,steel,brushed,48);
 for(let s of [-1,1]){
  deck.pole([0,H,s*2.972],[0,H,s*3.114],1.537,gold,brushed,48);
  deck.pole([0,H,s*3.11],[0,H,s*3.176],1.26,ivory,brushed,48);
  deck.pole([0,H,s*3.17],[0,H,s*3.241],.931,0x3e6060,brushed,48)
 }
 deck.end();
 const lights8=R8.phong('日落茶灯',0xffdc87,30,0x744327,{emissive:0xffbb5d,emissiveIntensity:.25,vertexColors:true});
 const frame=model(rim,false),bulbs=model(rim,false);
 for(let d of [-1,1]){
  frame.hoop(0,0,1.935+d*.497,18,.172,ivory,brushed,'z',160);
  frame.hoop(0,0,1.935+d*.497,17.35,.082,gold,brushed,'z',160);
  frame.hoop(0,0,1.935+d*.472,2.92,.12,ivory,brushed,'z',56);
  for(let j=0;j<64;j++){
    let a=TAU*j/64,b=a+TAU/64;
    const q=(r,t,v)=>[r*cos(t),r*sin(t),1.935+d*(v-1.107)];
    frame.pole(q(17.35,a,1.606),q(18,b,1.606),.048,ivory,brushed,7);
    if(j%2===0)frame.pole(q(1.59,a+.1,1.955),q(17.41,a,1.606),.038,0xd8b27a,brushed,8);
    if(j%4===2&&d>0)frame.pole(q(17.73,a,.61),q(17.73,a,1.6),.092,steel,brushed,10);
    if(j%4===0&&d>0){
      frame.pole(q(18,a,.12),q(18,a,1.73),.164,steel,brushed,12);
      frame.pole(q(18,a,.191),q(18,a,.44),.254,bronze,brushed,18)
    }
    if(j%4===2)frame.pole(q(2.9,a,1.097),q(17.33,a,1.606),.047,ivory,brushed,7);
    bulbs.bulb(...q(18,a,1.79),.074,.074,.074,0xffeab9,lights8)
  }
 }
 frame.end();bulbs.end();
 for(let i=0;i<32;i++){
   let a=TAU*i/32,p=xyz(18*cos(a),H+18*sin(a),1.935);
   Skyline9.lamp(p.x,p.y,p.z,.82,.18,.941)
 }
 for(let i=-19;i<=19;i++){
  const p=xyz(i,0,0);canopyAt(p.x,p.z,2.98,2,H+sqrt(max(0,19.35**2-i*i)))
 }
 for(let k of [-1,1])for(let h=1;h<21;h+=1.3){
  const p=xyz(5.71*(1-h/23)*k,0,0);canopyAt(p.x,p.z,3.64,h,h+2.85)
 }
 const podBase=group('全景座舱',wheel),p=model(podBase,false);
 const goldBand=0xce9f64;
 const teakettle=phong('烤漆金属',0xffffff,67,0x877459,{vertexColors:true,emissive:0x542307,emissiveIntensity:.067});
 const tableMat=phong('贝壳釉面',0xffffff,82,0x9e8a74,{vertexColors:true,emissive:0x7e5026,emissiveIntensity:.033});
 const bowlMat=R8.finish('手作茶碗',islandTextures.stone,[5.681,7.193,6.2],4.88,.109,75,0x8e8f8d,.29);
 bowlMat.emissive.setHex(0x421510);
 const curved=(t,y,extra=0)=>{
   let r=1.311-.203*pow(min(1,abs(y)*.941),2.69)+extra;
   return [r*cos(t),y,r*sin(t)]
 };
 for(let i=0;i<32;i++){
    const a=i*TAU/32,b=(i+1)*TAU/32;
    for(let j=0;j<12;j++){
      let y=-1+j*2.095/12,q=-1+(j+1)*2.095/12;
      if(j===0||j===11)p.face(curved(a,y),curved(b,y),curved(b,q),curved(a,q),j?ivory:bronze,teakettle);
      else p.face(curved(a,y),curved(b,y),curved(b,q),curved(a,q),0xc5e5e7,softGlass);
      if([0,3,6,10,13,16,19,31].includes(i))p.pole(curved(a,y),curved(a,q),.025,goldBand,teakettle,7)
    }
 }
 for(let [y0,heights] of [[1,[[1.116,.984],[1.041,1.163],[.771,1.359],[.528,1.415],[.254,1.471],[0,1.47]]],[-1,[[1.132,-.956],[1.049,-1.105],[.888,-1.157],[.471,-1.202],[.08,-1.21],[0,-1.21]]]]){
    for(let i=1;i<heights.length;i++)for(let n=0;n<36;n++){
      const v=(j,k)=>[heights[j][0]*cos(k*TAU/36),heights[j][1],heights[j][0]*sin(k*TAU/36)];
      p.face(v(i-1,n),v(i-1,n+1),v(i,n+1),v(i,n),i%3===0?goldBand:y0>0?ivory:0x84604a,teakettle)
    }
 }
 p.disc(0,-1.007,0,1.104,.063,0xd4af75,ipe);
 p.disc(0,1.052,0,1.141,.104,0xf1d9bc,oak);
 p.hoop(0,.973,0,1.01,.026,0xffe49b,lights8);
 p.hoop(0,1.071,0,1.137,.046,0xffd683,lights8,'y',42);
 p.hoop(0,-.967,0,1.157,.032,0xffcb72,lights8,'y',42);
 p.pole([0,0,1.24],[0,0,2.005],.131,bronze,brushed,18);
 p.pole([0,.0,1.213],[0,0,1.354],.231,0xc99056,brushed,26);
 p.disc(0,.959,0,.125,.083,0xf1a957,teakettle,23);
 p.disc(0,.914,0,.109,.034,0xffe4b3,lights8,24);
 p.hoop(0,-.802,0,1.217,.048,goldBand);
 p.hoop(0,-.436,0,1.293,.023,bronze);
 for(let k of [-1,1]){
    p.panel(.873*k,-.534,.209,.294,.186,.823,ivory,wool,.074);
    p.panel(.993*k,-.268,.216,.119,.569,.786,0xdcb48d,wool,.049);
    for(let j of [-1,1]){
      p.disc(.783*k,-.451,.973*j,.035,.04,0xc09866,brushed);
      p.disc(.783*k,-.427,.973*j,.021,.015,0x57422e,brushed)
    }
 }
 p.panel(0,-.499,.582,1.512,.189,.442,ivory,wool,.086);
 p.panel(0,-.237,.829,1.523,.69,.144,0xd2ad89,wool,.063);
 p.disc(0,-.614,-.232,.065,.804,bronze,brushed,16);
 p.bulb(0,-.221,-.232,.675,.038,.39,goldBand,brushed);
 const polished=new T.CylinderGeometry(1,1,.033,58);
 p.primitive(polished,0,-.191,-.232,.648,1,.372,0xe4cda4,tableMat);polished.dispose();
 for(let j=0;j<48;j++){
   const a=j*TAU/48,b=(j+1)*TAU/48;
   p.pole([.652*cos(a),-.183,-.232+.375*sin(a)],[.652*cos(b),-.183,-.232+.375*sin(b)],.011,0xd4ac71,teakettle,8)
 }
 p.end();
 const cars=[podBase,...Array.from({length:15},()=>{let car=podBase.clone();wheel.add(car);return car})];
 let eTime=0,courseStart=0,pendingReset=null;
 const desk=group('双莓茶席',wheel),cups=[],teaNames=['山野红茶','青柠气泡水','桂花乌龙'],drinkColors=[0x814022,0xa3bf49,0xe9a236];
 const drinks=[];
 for(let s of [-1,1]){
  const spot=group('双莓茶杯',desk,s*.273,-.173,-.073),b=model(spot,false);
  let clay=s<0?0x963c2b:0x22446a;
  const profile=[[0,.002],[.04,.002],[.045,.006],[.045,.011],[.058,.017],[.069,.029],[.077,.054],[.079,.078],[.078,.096],[.074,.098],[.071,.095],[.071,.082],[.066,.042],[.041,.014]];
  const lathe=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),54);
  b.primitive(lathe,0,0,0,1,1,1,clay,bowlMat);
  b.hoop(0,.096,0,.076,.0024,s>0?0xe5ba7b:0xefa15c,teakettle,'y',40);
  b.hoop(0,.011,0,.046,.004,0xaf7346,teakettle,'y',24);
  b.end();lathe.dispose();
  const tea=new T.Mesh(new T.CylinderGeometry(.071,.069,.003,48),phong('杯中茶',drinkColors[0],91,0xcba86d,{emissive:0x340c02,emissiveIntensity:.39}));
  tea.position.y=.085;spot.add(tea);cups.push(tea);
  let lime=group('青柠汽泡',spot),q=model(lime,false);
  q.disc(.026,.089,-.003,.036,.006,0xb9ca46,plain,20);
  q.disc(.026,.093,-.003,.031,.004,0xece689,plain,20);
  for(let k=0;k<7;k++){
    q.pole([.026,.096,-.003],[.026+.032*cos(k*.898),.096,-.003+.032*sin(k*.898)],.0012,0xfff7cb,plain,5);
    q.bulb(-.045+.014*sin(k*1.4),.088,.031*cos(k*1.44),.0041,.0039,.004,k%2?0xe5db9e:0xe9fbac)
  }
  q.end();
  const petals=group('桂花',spot),h=model(petals,false);
  for(let k=0;k<11;k++)h.bulb(.04*cos(k*1.66),.088,.054*sin(k*2.448),.007,.0018,.0034,k%2?0xffce44:0xffaa38,plain,[0,k*.31,0]);
  h.end();
  const shadowTexture=R8.canvasTexture(96,96,(p,w)=>{
    const dark=p.createRadialGradient(48,48,0,48,48,48);
    dark.addColorStop(0,'#271806bb');dark.addColorStop(.32,'#37250c8f');dark.addColorStop(1,'#70432400');
    p.fillStyle=dark;p.fillRect(0,0,w,w)
  },'茶托投影');
  const shadow=R8.printOn(desk,shadowTexture,.273*s,-.172,-.073,.203,.203,0,true,-PI/2);
  drinks.push({spot,side:s,lime,petals,shadow})
 }
 const photoMat=new T.MeshBasicMaterial({color:0xffffff}),print=new T.Mesh(new T.PlaneGeometry(.231,.133),photoMat);
 print.rotation.x=-PI/2;print.position.set(0,-.172,-.231);desk.add(print);
 const b=model(desk,false);b.panel(0,-.177,-.226,.244,.006,.161,ivory,plain);b.end();
 let card=null;
 function refreshPic(){
  const p=Trips.book.photos[Trips.book.postcard]||{jpg:firstPrint};
  print.visible=!!p;if(!p||card===p.jpg)return;card=p.jpg;
  const pic=new Image();pic.onload=()=>{if(card!==p.jpg)return;photoMat.map?.dispose();photoMat.map=new T.Texture(pic);photoMat.map.colorSpace=T.SRGBColorSpace;photoMat.map.needsUpdate=true;photoMat.needsUpdate=true};pic.src=p.jpg
 }
 Trips.snapshots.add(refreshPic);
 function rotate(t){
  eTime=t;const a=t*PI/60;
  rim.rotation.z=-a;
  for(let i=0;i<16;i++){let phi=a+TAU*i/16;cars[i].position.set(-18*sin(phi),-18*cos(phi),0)}
  desk.position.copy(cars[0].position);lights8.emissiveIntensity=.069+2.786*state.night;
  teakettle.emissiveIntensity=.073+.57*state.night;
  tableMat.emissiveIntensity=.053+.62*state.night;
  bowlMat.emissiveIntensity=.036+.526*state.night;
 }
 Trips.handlers.push(()=>{
  const now=Trips.clock(),s=Trips.active,p=Trips.peer();
  if(s?.kind==='wheel')rotate(s.clock);
  else if(p?.kind==='wheel')rotate(p.age||0);
  else rotate(now-courseStart);
  desk.visible=s?.kind==='wheel'||p?.kind==='wheel'
 });
 const land=xyz(0,3.753,3.416);
 Trips.point('wheel',title,land.x,3.753,land.z,-1.435,.062);
 function board(peer=null){
   const mine=state.seat,start=peer?.start??Trips.clock();
   const s={kind:'wheel',title:'月牙湾摩天轮',token:peer?.id,start,clock:peer?.age||0,exit:'wheel',tea:Trips.book.tea||0,done:0,revision:peer?.revision||0,
    view:0,photo:0,flash:0,salute:0,sip:0,offset:peer?.sync||0,pad:true};
   function out(){
    Trips.finish('wheel');Trips.leave(true,'wheel');toast('茶舱回到月牙湾 · 纪念照收在手记里')
   }
   function skip(){
    s.offset+=max(0,60-s.clock);s.revision++;s.pan=0;s.tilt=0;s.view=1;
    if(s.clock>61)out()
   }
   function serve(){
    s.tea=(s.tea+1)%3;Trips.book.tea=s.tea;Trips.store();toast(teaNames[s.tea]+' · 请慢用',1.44)
   }
   function cheers(sync=0){
    if(s.salute>0||s.flash>0||s.delay>0)return;
    let now=Trips.clock();s.sip=sync||now;
    s.salute=max(0,2.655-max(0,now-s.sip));
    s.toastPair=!!Trips.together(s);s.blend=0
   }
   function compose(fromPeer=false){
    if(s.flash>0||s.salute>0)return;
    s.photo++;s.flash=3.19;s.beforeView=s.view;s.view=3;s.pan=0;s.tilt=0;
    if(!fromPeer)s.sign=Date.now()%100000000;
   }
   s.buttons=[['KeyE',()=>teaNames[s.tea],serve],['KeyC',()=>['望瀑布','看外景','看落日','看落日'][s.view],()=>{
      s.view=(s.view+1)%3;s.pan=0;s.tilt=0
   }],['KeyR',()=>s.clock>61?'回到站台':'直达轮顶',skip],['KeyF',()=>Trips.together(s)?'碰杯':'举杯',()=>cheers()],['Space','拍合照',()=>compose(),'main']];
   s.tick=(dt,input)=>{
    let now=Trips.clock(),partner=Trips.together(s);
    if(partner&&partner.revision>s.revision){s.offset=partner.sync;s.revision=partner.revision}
    if(partner?.sign&&partner.sign!==s.remote){s.remote=partner.sign;compose(true)}
    if(partner?.toast&&partner.toast>s.sip)cheers(partner.toast);
    if(s.salute>0){
     const prev=s.salute;s.salute=max(0,s.salute-dt);if(s.toastPair&&prev>1.47&&s.salute<=1.47)chime()
    }
    for(let [i,d] of drinks.entries()){
      const a=i===mine?s.tea:partner?.tea||0;
      d.lime.visible=a===1;d.petals.visible=a===2;
      // Approach, grip, raise, toast and replace. The second cup stays on
      // its coaster if the other player has left the room.
      let raising=s.salute>0&&(i===mine||partner);
      const phase=raising?1.-s.salute/2.655:0;
      const lift=S(.13,.45,phase)*S(.894,.58,phase);
      const roll=S(.146,.451,phase)*S(.78,.54,phase);
      const grip=S(.003,.15,phase)*S(.998,.814,phase);
      if(i===mine)s.blend=grip;
      d.shadow.material.opacity=1-lift*.919;
      d.spot.position.set(d.side*(.273-(partner?.1934:.241)*roll),-.173+(partner?.293:.245)*lift,-.073+(partner?.172:.372)*lift);
      d.spot.rotation.x=partner?0:-.278*roll;
      d.spot.rotation.z=d.side*.041*roll
    }
    print.rotation.z=s.view===3?PI:0;
    s.clock=clamp(now-s.start+s.offset,0,120);
    s.pan+=input.h*dt*1.57;s.tilt=clamp(s.tilt+input.v*dt,-.85,.866);
    const pos=seat(s.clock);P.x=pos.x;P.y=pos.y-.972;P.z=pos.z;
    P.yaw=(s.view===1?Math.atan2(-141.1-P.x,P.z+49.24):-1.764)+s.pan;P.pitch=(s.view===1?Math.atan2(31-pos.y,hypot(P.x+141.1,P.z+49.24)):-.175)+s.tilt;
    cups[mine].material.color.set(drinkColors[s.tea]);cups[1-mine].material.color.set(drinkColors[partner?.tea||0]||drinkColors[0]);
    if(s.flash>0){
     s.flash=max(0,s.flash-dt);
     if(!s.flash){
      Trips.snapshot('月牙湾合影',()=>{s.delay=1.28;Trips.finish('wheel','',true)})
     }
    }else if(s.delay>0&&((s.delay-=dt)<=0))s.view=s.beforeView;
    if(s.clock>=60)Trips.finish('wheel');
    Trips.status('+'+pos.y.toFixed(1)+' m　·　'+(s.view===3?'合影':s.view===0?'西侧海面':s.view===1?'三叠瀑':'舱外')+'　'+Math.floor(s.clock)+' / 120 秒',
     s.flash>0?'一起看镜头　'+Math.ceil(s.flash):s.clock>51&&s.clock<73?'到轮顶了 · 切换望瀑视角，或拍一张合照':'拖动环顾 · 按 E 换饮品，N 看日落，B 换晚霞',s.clock/120);
    if(s.clock>=120&&!s.flash&&!(s.delay>0))out()
   };
   s.lens=()=>{
    const pos=seat(s.clock);
    if(s.view===2&&s.salute<=0){
      const a=angle+.34+s.pan,dist=innerWidth<innerHeight?75:47;
      Trips.gaze(new V(X+sin(a)*dist,H+2.76+s.tilt*30,Z+cos(a)*dist),new V(X,H,Z),52)
    }else if(s.view===3||s.salute>0){
      const camP=pos.clone().add(new V(-sin(angle)*1.095,.327,-cos(angle)*1.095));
      Trips.gaze(camP,pos.clone().add(new V(0,.028,0)),s.salute>0?61:73)
    }else{
      let u=s.view===1?-.194:.206,z=s.view===1?.519:.637;
      Trips.camera(pos.x+sin(angle)*z+cos(angle)*u,pos.y+.299,pos.z+cos(angle)*z-sin(angle)*u,P.yaw,P.pitch,s.view===1?69:65)
    }
   };
   s.cast=t=>{
    // Put the seat in its new world transform before solving the arm joints.
    rotate(s.clock);
    const joined=Trips.together(s);
    for(let j=0;j<2;j++){
     if(j!==mine&&!joined)continue;
     const player=partnerModels[j];
     player.root.visible=s.view>=2||j!==mine||s.salute>0;
     if(!player.root.visible)continue;
     let side=joined?(j?.328:-.328):0;
     let pos=seat(s.clock);
     player.root.position.set(pos.x+.58*sin(angle)+side*cos(angle),pos.y-.932,pos.z+.58*cos(angle)-side*sin(angle));
     player.root.rotation.set(0,angle+PI,0);player.pose(t,0,s.view===3,s.view===3&&joined?'合影':'休息',-.056);
     if(s.salute>0){
       let grip=s.blend||0,part=joined?(j===0?1:0):(j===0?0:1);
       let lean=grip*(1.-.61*sin(PI*s.salute/2.655));
       player.root.position.addScaledVector(new V(-sin(angle),0,-cos(angle)),.128*lean);
       player.bones[1].rotation.x+=.398*grip;
       player.bones[1].rotation.y+=(j===0?.183:-.183)*grip;
       player.bones[3].rotation.x-=.104*grip;
       if(joined)player.rowWith(drinks[j].spot,0,part,.046,.046,grip);
       else player.rowWith(drinks[j].spot,0,part,.047,.041,grip)
     }
    }
   };
   s.net=()=>({start,age:s.clock,tea:s.tea,sync:s.offset,revision:s.revision,sign:s.sign||0,toast:s.sip});
   s.free=()=>{courseStart=Trips.clock()-s.clock};s.enter=()=>s.tick(0,{h:0,v:0});
   Trips.begin(s)
 }
 action(land.x,land.y,land.z,3.32,'登上摩天轮 · 双人茶舱',()=>board(Trips.peer()?.kind==='wheel'?Trips.peer():null));
 Trips.shortcuts.wheel=board;Trips.receivers.wheel=board;
 furnishings.finish();flush();setFrame();return {board,seat,rotate,cars,platform,wheel}
})();

