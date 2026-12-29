// A 110 m wheel with thirty-two levelled cabins. Each visit takes ownership of
// the next cabin at the loading deck. The photo book stays on this device.
const MoonWheel=(()=>{
 const {group,model,phong,ipe,wool,softGlass,brushed,luminous,travertine,plain,oak,plaque,floor,fence,lerp:L,smooth:S,action}=R8;
 const {radius,count,yaw}=Ridge.wheelSpec,angle=yaw*rad,s=sin(angle),c=cos(angle),[X,H,Z]=Ridge.wheel;
 const title='月牙湾摩天轮',ivory=0xfff3d7,gold=0xca9058,bronze=0xc99458,pearl=0xe6e2d7,steel=0x5d685f,cedar=0x6e4731;
 const wheel=group(title,R8.root,X,H,Z,angle),platform=group('月湾茶屋',R8.root,X,0,Z,angle);
 function xyz(u,h,v){return new V(X+u*c+v*s,h,Z-u*s+v*c)}
 const rim=group('月轮',wheel),deck=model(platform);
 function seat(t){const a=t*PI/60;return xyz(-radius*sin(a),H-radius*cos(a),0)}
 function volume(x,z,w,d,lo,hi,kind='wall'){
  const p=xyz(x,0,z);bodyAt(p.x,p.z,w,d,lo,hi,kind,yaw)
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
  balustrade([k*6.799,3.61],[k*1.23,3.61]);
  volume(k*3.645,.912,7.286,5.377,1.41,5.673,'wheel');
   // The foundations stand outside the boarding deck. Wider, paired feet
   // articulate a real load path, leaving the glass cabins a clear sweep.
   for(const j of [-1,1]){
     const a=[k*12.66,2.50,j<0?-4.68:6.77],b=[0,H,j<0?-2.85:4.91];
     const pt=(u,side=0)=>[L(a[0],0,u)+k*side,L(a[1],H,u),L(a[2],b[2],u)];
     const first=pt(0),last=pt(1);
     deck.disc(a[0],1.182,a[2],1.661,2.676,0xccbba3,travertine,38);
     deck.disc(a[0],2.72,a[2],1.386,.472,steel,brushed,36);
     deck.disc(a[0],2.992,a[2],1.302,.097,gold,brushed,36);
     deck.disc(a[0],3.059,a[2],1.101,.061,pearl,brushed,36);
     for(let i=0;i<12;i++)deck.disc(a[0]+1.211*sin(i*PI/6),3.08,a[2]+1.211*cos(i*PI/6),.055,.118,steel,brushed,6);
     deck.pole(first,last,.819,pearl,brushed,26);
     deck.pole(pt(.009,.843),pt(.982,.842),.185,0xcfaf78,brushed,16);
     deck.pole(pt(.01,-.795),pt(.982,-.795),.117,0xffe2a2,luminous,10);
     for(let i=1;i<10;i++){
       const f=i/10;
       deck.pole(pt(f-.002),pt(f+.002),.863,i===1||i===9?gold:0xf8f1de,brushed,24);
       deck.pole(pt(f-.005,.716),pt(f+.005,.716),.311,ivory,brushed)
     }
     volume(a[0],a[2],2.645,2.645,.02,3.108,'post');
     for(let i=0;i<54;i++){
       const q=pt((i+.5)/54);volume(q[0],q[2],1.932,1.671,q[1]-.55,q[1]+.55,'post')
     }
   }
  const u=k*2.39;
  deck.panel(u,4.349,4.167,1.52,1.178,.883,0xa36646,ipe,.081);
  for(let j=0;j<6;j++)deck.panel(u-.65+.26*j,4.39,4.629,.051,1.03,.053,gold,brushed,.012);
  deck.panel(u,4.987,4.167,1.66,.138,.941,0xf1e4cb,travertine,.056);
  volume(u,4.16,1.612,.914,3.749,5.06);
  deck.panel(u,5.176,4.229,.401,.246,.085,steel,brushed,.018,[-.31,0,0]);
  deck.panel(u,5.224,4.289,.343,.128,.018,0xa7f0df,luminous,0,[-.31,0,0]);
  deck.panel(k*3.78,5.68,4.752,.169,3.856,.172,cedar,ipe,.018);volume(k*3.78,4.752,.206,.199,3.74,7.64);
  deck.panel(k*3.78,5.792,4.848,.067,1.262,.026,0xffca68,luminous);
  deck.panel(k*3.781,4.312,4.752,.245,1.02,.24,0xb48656,brushed,.026)
 }
 balustrade([-7.26,-4.382],[7.232,-4.382]);
 deck.panel(0,7.421,4.758,8.498,.304,1.485,0x573727,ipe,.127);
 volume(0,4.758,8.498,1.485,7.269,7.573,'roof');
 // The glazed screen protects the boarding staff beneath the rim.
 // Keep the moving drive and the public side of the platform separate.
 for(const k of [-1,1]){
   deck.panel(4.22*k,5.195,3.588,5.993,2.876,.052,0xb6d6db,softGlass);
   deck.panel(4.22*k,6.648,3.588,6.02,.051,.099,bronze,brushed);
   volume(k*4.22,3.588,6.02,.099,3.708,6.678,'glass')
 }
 deck.panel(0,6.923,3.704,13.52,.101,1.217,0xdde8e6,softGlass);
 volume(0,3.704,13.52,1.217,6.872,6.974,'roof');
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
 const approach=1.764;
 // Three paths converge before the first riser. One end follows the
 // shoreline, one meets the baths, one descends onto the natural sand.
 const sand=xyz(6.758,0,12.497);
 const toeY=groundY(sand.x,sand.z);
 deck.panel(0,approach-.212,12.497,6.704,.38,3.926,steel,brushed);
 volume(0,12.497,6.704,3.927,approach-.404,approach,'slab');
 for(let k=0;k<28;k++)deck.panel(-3.24+k*.24,approach-.022,12.497,.237,.044,3.941,
   k%3?0xc39462:0xba8750,ipe);
 for(const j of [-1,1]){
   for(const sign of [-1,1]){
     const u=j*3.207,v=12.497+sign*1.823;
     deck.disc(u,.383,v,.137,2.248,steel,brushed,11);
     deck.disc(u,1.423,v,.196,.309,gold,brushed,11);
     volume(u,v,.294,.294,-.854,1.52,'post')
   }
   for(let k=0;k<3;k++){
     const u=j*(2.36+.385*k);
     deck.panel(u,approach+.003,12.497,.019,.016,3.747,bronze,brushed)
   }
   deck.panel(j*2.775,approach-.036,10.579,1.031,.092,.098,gold,brushed);
   deck.panel(j*2.851,approach-.036,14.409,.901,.092,.098,gold,brushed)
 }
 for(const t of [10.818,14.168]){
   deck.panel(0,approach+.005,t,6.524,.016,.058,bronze,brushed);
   for(let k of [-1,1])deck.panel(k*2.639,approach+.009,t,.563,.021,.049,0xffda92,luminous)
 }
 // Stairs and their edge stringers use the same transform as the landings.
 shifted(X,0,Z,yaw,()=>{
    stairsBetween([0,approach,10.65],[0,3.753,6.403],4.249);
    stairsBetween([6.758,toeY,12.497],[3.319,approach,12.497],3.088)
 });
 // Fixed hub caps. A pearl crescent over deep enamel marks both faces.
 deck.pole([0,H,-3.74],[0,H,5.71],3.16,steel,brushed,56);
 volume(0,1,5.9,9.48,H-3.14,H+3.14,'hub');
 for(let d of [-1,1]){
   const face=d>0?5.66:-3.69;
   const cap=(u,v,t)=>[u,H+v,face+t*d];
   for(const [a,b,r,col] of [[0,.37,3.34,ivory],[.36,.59,3.172,gold],[.58,.635,2.956,0x16464b]]){
     deck.pole(cap(0,0,a),cap(0,0,b),r,col,brushed,64)
   }
   deck.hoop(0,H,face+d*.65,2.672,.043,0xffe4ab,luminous,'z',72);
   for(let j=0;j<32;j++){
      const a=TAU*j/32;
      deck.pole(cap(2.83*sin(a),2.83*cos(a),.631),cap(2.83*sin(a),2.83*cos(a),.69),.067,ivory,brushed,8)
   }
   const arc=(j,inside)=>{const a=PI*j/42;return cap(d*(.31-1.985*sin(a)+(inside?1.23*pow(max(0,sin(a)),.61):0)),1.92*cos(a),.712)};
   for(let i=0;i<42;i++)deck.face(arc(i,0),arc(i+1,0),arc(i+1,1),arc(i,1),0xffdc89,luminous);
   for(const [u,w,r] of [[1.182,.624,.62],[.448,-.484,.372],[1.325,-.946,.216]]){
     const at=i=>cap((u+r*(i%2?.286:1)*sin(.25*PI*i))*d,w+r*(i%2?.286:1)*cos(.25*PI*i),.71);
     for(let j=0;j<8;j+=2)deck.face(cap(d*u,w,.71),at(j),at(j+1),at(j+2),ivory,luminous)
   }
 }
 deck.end();
 const lights8=R8.phong('日落茶灯',0xffdc87,30,0x744327,{emissive:0xffbb5d,emissiveIntensity:.25,vertexColors:true});
 const frame=model(rim,false),bulbs=model(rim,false);
 const inner=radius-1.92,front=2.953,rear=1.693,segments=count*4;
 const at=(r,t,z)=>[r*cos(t),r*sin(t),z];
 for(const d of [-1,1]){
   const depth=d>0?front:rear;
   frame.hoop(0,0,depth,radius,.246,ivory,brushed,'z',256);
   frame.hoop(0,0,depth,inner,.169,gold,brushed,'z',256);
   frame.hoop(0,0,depth,4.75,.17,ivory,brushed,'z',72);
   bulbs.hoop(0,0,depth+d*.222,radius,.072,0xffdf9f,lights8,'z',256);
   for(let j=0;j<segments;j++){
     const a=TAU*j/segments,b=a+TAU/segments;
     frame.pole(at(inner,a,depth),at(radius,(a+b)*.5,depth),.066,ivory,brushed,6);
     frame.pole(at(radius,(a+b)*.5,depth),at(inner,b,depth),.066,ivory,brushed,6);
     if(j%2===0){
       frame.pole(at(2.71,a+d*.27,depth),at(4.75,a+d*.23,depth),.119,ivory,brushed,8);
       frame.pole(at(4.75,a+d*.23,depth),at(inner,a,depth),.051,j%4?0xdac6a0:0xfff4dd,brushed,7)
     }
     if(j%2===0&&d>0)frame.pole(at(inner,a,rear),at(inner,a,front),.127,steel,brushed,8);
     if(j%4===0&&d>0){
       frame.pole(at(radius,a,1.242),at(radius,a,front+.249),.238,steel,brushed,12);
       frame.pole(at(radius,a,front+.231),at(radius,a,front+.365),.424,bronze,brushed,17);
       frame.pole(at(radius,a,1.251),at(radius,a,rear),.263,gold,brushed,14);
       for(const k of [-1,1])frame.pole(at(radius,a,2.38),at(inner,a+k*TAU/segments,2.38),.12,ivory,brushed,9)
     }
     bulbs.bulb(...at(inner,a,depth+d*.186),.111,.111,.111,0xffebb2,lights8)
   }
 }
 frame.end();bulbs.end();
 for(let i=0;i<count*2;i++){
   const a=TAU*i/(count*2),p=xyz(radius*cos(a),H+radius*sin(a),2.43);
   Skyline9.lamp(p.x,p.y,p.z,.96,i%4?.187:.41,.98)
 }
 // Conservative height for aerial surveying. Jet flight uses the hollow
 // ring plus the support legs, not a solid wall across the whole wheel.
 for(let i=-radius-1;i<=radius+1;i++){
   const p=xyz(i,0,1);
   canopyAt(p.x,p.z,2.71,3.75,H+sqrt(max(0,(radius+1.51)**2-i*i)))
 }
 partial9.wheelGuard=(x,z,y,r,h)=>{
   if(y>H+radius+1.51||y+h<3.74||abs(x-X)>19||abs(z-Z)>radius+3)return false;
   const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c;
   if(v< -1.34-r||v>front+.41+r)return false;
   const near=hypot(max(0,abs(u)-r),max(0,y-H,H-y-h)),far=hypot(abs(u)+r,max(abs(y-H),abs(y+h-H)));
   if(v<=1.35+r&&near<radius+1.49&&far>radius-1.47)return true;
   if(v<rear-r-.299)return false;
   if(near<=radius+.38&&far>=inner-.21||near<=4.91)return true;
   // Actual crossed tension cables, leaving the broad openings passable.
   if(far>inner||near<4.23)return false;
   const t=Math.atan2(y+.5*h-H,u)-rim.rotation.z,step=TAU/(segments/2);
   for(let d of [-1,1]){
     if(abs(v-(d>0?front:rear))>r+.074)continue;
     const mid=Math.round((t-d*.23*(inner-(near+far)*.5)/(inner-4.75))/step);
     for(let k=mid-2;k<=mid+2;k++){
       const a=k*step+rim.rotation.z,x0=4.75*cos(a+d*.23),y0=4.75*sin(a+d*.23),dx=inner*cos(a)-x0,dy=inner*sin(a)-y0;
       const depth=abs((u-x0)*dy-(y+.5*h-H-y0)*dx);
       if(depth<=abs(dx)*.5*h+abs(dy)*r+.066*hypot(dx,dy))return true
     }
   }
   return false
 };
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
 const cars=[podBase,...Array.from({length:count-1},()=>{let car=podBase.clone();wheel.add(car);return car})];
 let courseStart=0;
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
  const pic=new Image();pic.onload=()=>{if(card!==p.jpg)return;photoMat.map?.dispose();photoMat.map=new T.Texture(Trips.mountPhoto(pic,.231/.133));photoMat.map.colorSpace=T.SRGBColorSpace;photoMat.map.needsUpdate=true;photoMat.needsUpdate=true};pic.src=p.jpg
 }
 Trips.snapshots.add(refreshPic);
 function rotate(t){
  const a=t*PI/60;
  rim.rotation.z=-a;
  for(let i=0;i<count;i++){let phi=a+TAU*i/count;cars[i].position.set(-radius*sin(phi),-radius*cos(phi),0)}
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
 const land=xyz(0,3.753,4.515);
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
     s.flash>0?'一起看镜头　'+Math.ceil(s.flash):s.clock>51&&s.clock<73?'到轮顶了 · 切换望瀑视角，或拍一张合照':'拖动环顾 · 按 E 换饮品，N 看日落，Shift + B 换晚霞',s.clock/120);
    if(s.clock>=120&&!s.flash&&!(s.delay>0))out()
   };
   s.lens=()=>{
    const pos=seat(s.clock);
    if(s.view===2&&s.salute<=0){
      const a=angle+.214+s.pan,ratio=innerWidth/innerHeight;
      const dist=(radius+5.1)/(.39*min(1,ratio*(ratio<1?1.22:1)));
      Trips.gaze(new V(X+sin(a)*dist,H+3.16+s.tilt*51,Z+cos(a)*dist),new V(X,H,Z),52)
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
 furnishings.finish();flush();setFrame();return {board,seat,rotate,cars,platform,wheel,xyz,radius,count,angle,rim,land}
})();
