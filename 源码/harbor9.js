// Three public jetties and the field station on Swallow Cay.
// World coordinates are metres. Local -Z always points out of a berth.
const Harbor9=(()=>{
 const {group,model,draw,phong,visibility,canvasTexture,printOn,plaque,action,floor,plain,brushed,
        luminous,softGlass,shadedGlass,ipe,oak,travertine,wool,frameMat,lerp:L,smooth:S}=R8;
 const sea=group('北海峡 · 燕尾洲'),saved=frame.clone();
 const white=0xf5f4ea,teal=0x14777b,deep=0x163e48,keel=0x133440,alum=0xb9cacc,brass=0xd8ac69,
       red=0xe65433,black=0x1f2d32,sand=0xe6dbc5,wood=0xbb8959,glow=0xffd69d;
 const pierTop=1.68,boatTop=1.56;
 const piers=[
  {id:'harborHub',name:'海风客运港',en:'NORTH  PIER',x:0,z:-542,yaw:0,len:46,code:'01',note:'滨港街区北门。乘双体船去燕尾洲或蓝莓西码头。'},
  {id:'harborCay',name:'燕尾洲码头',en:'SWALLOW  CAY',x:0,z:-782,yaw:PI,len:55,code:'02',note:'沿木栈道进海洋自然站。穿过椰林，北岬可以观鲸。'},
  {id:'harborEast',name:'蓝莓西码头',en:'WEST  LANDING',x:179,z:-748,yaw:-PI*.5,len:51,code:'03',note:'渡船的蓝莓岛站。向东连接岛上的北环路。'}
 ];
 let stream=489216;
 const random=()=>((stream=Math.imul(1664525,stream)+1013904223>>>0)/4294967296);
 const between=(a,b)=>L(a,b,random());
 const night=phong('舷窗和泊位灯',0xffedbf,41,0x858786,{emissive:0xffb968,emissiveIntensity:.3});
 const twoTone=phong('船用纳米涂层',0xffffff,104,0x7e858b,{vertexColors:true});
 const windowPane=phong('隔热曲面玻璃',0xffffff,123,0x69b6c5,{vertexColors:true,transparent:true,opacity:.32,depthWrite:false});
 const frosted=phong('海湾防滑玻璃',0xffffff,66,0x8d9b91,{vertexColors:true,transparent:true,opacity:.53,depthWrite:false});
 const at=(p,x,z)=>[p.x+x*cos(p.yaw)-z*sin(p.yaw),p.z+x*sin(p.yaw)+z*cos(p.yaw)];
 const loc=(x,y,z,a=0)=>new T.Matrix4().makeRotationY(a).setPosition(x,y,z);
 const far=(tag,parent,rng,x,y,z)=>visibility(group(tag,parent),x,y,z,rng);
 const localFrame=(f,x,z,a)=>{setFrame(x,z,-a/rad);f();setFrame()};
 function buoy(m,x,y,z,s=1,horizontal=false){
   m.hoop(x,y,z,.317*s,.078*s,red,plain,horizontal?'x':'z',32);
   m.hoop(x,y,z,.462*s,.0125*s,sand,plain,horizontal?'x':'z',32);
   for(let j=0;j<4;j++){
     let q=(j+.5)*PI*.5,u=cos(q),v=sin(q);
     const pos=a=>horizontal?[x,y+.317*s*sin(a),z+.317*s*cos(a)]:[x+.317*s*cos(a),y+.317*s*sin(a),z];
     m.pole(pos(q-.19),pos(q+.19),.084*s,white,plain,12);
     let A=horizontal?[x,y+.388*s*v,z+.388*s*u]:[x+.388*s*u,y+.388*s*v,z];
     let B=horizontal?[x,y+.462*s*v,z+.462*s*u]:[x+.462*s*u,y+.462*s*v,z];
     m.pole(A,B,.021*s,sand,plain,7)
   }
 }
 function rail(m,a,b,y,h=.992,stops=true){
   const d=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/2.75);
   if(stops)railBody(a,b,.102,y-.08,y+h+.044);
   for(let j=0;j<=n;j++){
     let x=L(a[0],b[0],j/n),z=L(a[1],b[1],j/n);
     m.pole([x,y-.03,z],[x,y+h,z],.039,deep,brushed,7);
     m.disc(x,y+.05,z,.075,.09,alum,brushed,7)
   }
   for(let q of [.26,.52,.78,1]){
     m.pole([a[0],y+h*q,a[1]],[b[0],y+h*q,b[1]],q===1?.046:.013,q===1?wood:alum,q===1?ipe:brushed,7)
   }
 }
 function seat(m,x,z,y,dir){
   bodyAt(x,z,.725,3.45,y-.08,y+.954,'seat');
   for(let k of [-1,1]){
     m.panel(x,y+.223,z+k*1.31,.51,.411,.124,deep,brushed);
     m.panel(x+.31*dir,y+.623,z+k*1.31,.077,.713,.099,deep,brushed)
   }
   for(let k=-2;k<=2;k++)m.panel(x+k*.135,y+.443,z,.123,.082,3.43,wood,ipe);
   for(let k=0;k<3;k++)m.panel(x+dir*(.315+.018*k),y+.634+.124*k,z,.069,.108,3.43,wood,ipe,0,[0,0,-.14*dir]);
 }
 // Continuous shallow barrel roofs. Raised outer ribs, wood soffits, white
 // waterproof panels and copper drip edges use the very same section curve.
 function shell(m,near,z0,w,d,y,raise,tint=white){
   function point(t,end,dy=0){
     const wisp=sin(t*PI),swell=cos(t*PI*2);
     return [(t-.5)*w,y+raise*wisp+.34*end*swell+dy,z0+end*(d*.5+.68*wisp)]
   }
   for(let i=0;i<24;i++){
    let a=i/24,b=(i+1)/24;
    m.face(point(a,-1),point(a,1),point(b,1),point(b,-1),tint,twoTone);
    m.face(point(a,-1,-.246),point(b,-1,-.246),point(b,1,-.246),point(a,1,-.246),wood,oak);
    for(let k of [-1,1]){
     m.face(point(a,k),point(b,k),point(b,k,-.246),point(a,k,-.246),white,twoTone);
     near.pole(point(a,k,-.169),point(b,k,-.169),.032,brass,brushed,7)
    }
    near.pole(point(a,-1,-.31),point(a,1,-.31),.083,0x845433,ipe,7);
    if(i%2===0)near.pole(point(a,-1,.019),point(a,1,.019),.039,alum,brushed,7);
    if(i%6===3)near.pole(point(a,-1,-.397),point(a,1,-.397),.025,white,night,6);
    bodyAt((a+b-1)*w/2,z0,w/24,d+1.28,y+raise*sin(a*PI)-.684,y+raise*sin(a*PI)+.33,'roof')
   }
   for(let k of [0,1])m.face(point(k,-1),point(k,-1,-.246),point(k,1,-.246),point(k,1),white,twoTone)
 }
 const boards103=[];
 function stationMap103(p){
    const map=canvasTexture(656,448,()=>{},'海燕号 · 航线图和里程');
    boards103.push({p,map,stamp:'',wasLive:false});
    return map
 }
 function repaint103(board,trip=null,clock=0){
    const {p,map}=board,i=piers.indexOf(p),local=!!trip;
    const stamp=local?trip.from+'>'+trip.to+'/'+Math.floor(clock*2):'static';
    if(board.stamp===stamp)return;
    board.stamp=stamp;board.wasLive=local;
    const c=map.image.getContext('2d'),{ink}=HarborStudio103;
    const pos=(x,z)=>[144+.884*x,206+.961*(z+682)];
    const fare=civicSpec.services.ferry.price;
    c.fillStyle='#14353e';c.fillRect(0,0,656,448);
    ink(c,p.name,25,54,39,'#f2efe0',280,600);
    ink(c,'北海峡   /   海燕号',387,50,25,'#fbd69d',260);
    c.fillStyle='#234d57';c.fillRect(21,83,344,294);
    for(let j=1;j<9;j++){
      c.fillStyle='#315960';c.fillRect(22+j*38,83,1,294);
      c.fillRect(22,84+j*32,344,1)
    }
    for(let r of routes){
       c.beginPath();
       for(let j=0;j<=48;j++){
          const t=r.curve.getPointAt(j/48),a=pos(t.x,t.z);
          if(j)c.lineTo(...a);else c.moveTo(...a)
       }
       c.strokeStyle=(i===r.a||i===r.b)?'#f1c56b':'#58818a';
       c.lineWidth=(i===r.a||i===r.b)?4:2;c.stroke()
    }
    for(let [j,v] of piers.entries()){
      const [x,y]=pos(...v.berth);
      c.fillStyle='#f9d9a2';c.beginPath();c.arc(x,y,7,0,TAU);c.fill();
      ink(c,v.name,x-75,j===0?y+35:y-21,21,j===i?'#ffd986':'#f2efe0',140,600)
    }
    let row=0;
    for(let j=0;j<3;j++)if(j!==i){
       const r=find(i,j),Y=114+103*row++;
       ink(c,'→ '+piers[j].name,383,Y,26,'#d0ede3',245,600);
       ink(c,Math.round(r.length)+' 米 · 约 '+Math.ceil(r.duration)+' 秒',385,Y+41,22,'#fff8e4',248);
       c.fillStyle='#4b7476';c.fillRect(386,Y+62,237,1)
    }
    ink(c,'单程   '+fare+' 岛币',385,356,30,'#ffd586',244,600);
    if(local){
       const r=find(trip.from,trip.to),u=clamp((clock-trip.start)/r.duration,0,1),boat=pose(r,u,trip.from,clock);
       const [x,y]=pos(boat.x,boat.z);
       c.beginPath();c.arc(x,y,10,0,TAU);c.fillStyle='#fff7e0';c.fill();
       ink(c,'航行中    '+piers[trip.from].name+'  →  '+piers[trip.to].name+'    剩余约 '+Math.ceil((1-u)*r.duration)+' 秒',24,419,23,'#b9eee3',610)
    }else ink(c,'在柜台或栈桥闸口选站登船',24,419,24,'#b9eee3',600);
    map.needsUpdate=true
 }
 function quaySeats103(p,index,m,k,z){
    const x=k*7.73,y=pierTop;
    const skin=[0x76958d,0x6e8fa7,0xc3976f][index];
    m.panel(x,y+.221,z,.23,.166,3.47,deep,brushed);
    for(let v of [-1,1]){
       const u=z+v*1.239;
       m.panel(x,y+.078,u,.617,.151,.136,deep,brushed);
       m.panel(x,y+.23,u,.167,.372,.101,alum,brushed)
    }
    for(let l=-1;l<=1;l++){
       const u=z+l*1.093;
       // Steam-bent bucket shells; section dimensions are in metres.
       const section=[[-.337,.412],[-.309,.347],[.174,.348],[.289,.423],[.358,.814],[.351,.962]];
       for(let j=1;j<section.length;j++){
          const pt=(q,t)=>[x+k*section[q][0],y+section[q][1],u+.475*t];
          m.face(pt(j-1,-1),pt(j,-1),pt(j,1),pt(j-1,1),wood,ipe);
          for(let s of [-1,1])m.pole(pt(j-1,s),pt(j,s),.016,wood,ipe,5)
       }
       m.panel(x-.033*k,y+.426,u,.584,.131,.927,l===-1&&index===2?0x77928d:skin,wool,.046);
       m.panel(x+.235*k,y+.706,u,.093,.479,.926,skin,wool,0,[0,0,-k*.144]);
       for(let t of [-1,1]){
          const v=u+.49*t;
          m.pole([x+.189*k,y+.217,v],[x+.188*k,y+.656,v],.017,deep,brushed,6);
          m.panel(x,y+.659,v,.486,.052,.049,brass,brushed)
       }
    }
    bodyAt(x,z,.811,3.441,y-.022,y+1.003,'seat');
    const [px,pz]=at(p,x-k*1.176,z);
    action(px,y,pz,1.115,'候船座 · 休息与看航线',()=>{
       const [u,v]=at(p,x-k*.054,z);
       const ride={kind:'rest9',title:p.name+' · 临窗候船',buttons:[
          ['KeyR','选站购票',()=>{Trips.leave(true);choose(index)}],
          ['Space','拍照',()=>Trips.snapshot(p.name+' · 候船')],
          ['KeyE','起身',()=>Trips.leave(true),'main']
       ]};
       ride.tick=()=>Trips.status(p.name,'拖动环顾 · 可在此选站购票');
       ride.lens=()=>Trips.camera(u,y+1.313,v,p.yaw-k*1.319+ride.pan,-.152+ride.tilt,66);
       Trips.begin(ride)
    },()=>abs(P.y-y)<.89,.437)
 }
 function terminalHall103(p,index,m,g){
    // A quiet edge behind the seats and a clearly lit boarding spine.
    for(const k of [-1,1]){
       for(let i=0;i<13;i++){
          const v=-6.051+i*1.01;
          m.panel(k*7.961,5.337+.058*v,v,1.827,.091,.124,0xc5a071,oak,
            0,[0,0,-.213*k])
       }
       m.panel(k*7.933,5.326,0,.114,.181,12.366,deep,brushed,0,[-.066,0,0]);
       m.panel(k*7.061,5.311,0,.066,.048,12.327,glow,night,0,[-.056,0,0]);
       bodyAt(k*7.926,0,1.911,12.49,4.737,5.988,'shade');
       m.panel(k*1.758,pierTop+.011,-1.437,.041,.013,11.319,brass,brushed);
       for(let j=0;j<6;j++){
          const v=3.425-1.853*j;
          m.panel(k*1.634,pierTop+.011,v,.152,.014,.057,0x72948b,plain)
       }
       // Two upholstered ends protect the side glass.
       m.panel(k*8.292,pierTop+.554,0,.094,1.103,8.952,0x739d99,plain);
       m.panel(k*8.298,pierTop+1.139,0,.183,.069,8.994,wood,ipe);
       bodyAt(k*8.291,0,.165,8.967,pierTop,pierTop+1.19,'wall')
    }
    const shade=HarborStudio103.grounding(g);
    shade(-4.78,pierTop+.011,-1.71,5.044,2.561);
    // A valance, projecting receipt lip, ticket blank drawer and a real
    // passage behind the pod for a clerk, including at the turned pier.
    m.panel(-4.782,1.755,-1.722,3.571,.147,1.397,0x526666,brushed);
    m.panel(-4.782,2.704,-1.757,3.559,.068,1.395,0xc3b699,oak);
    for(let j of [-1,1]){
       m.panel(-4.782+j*1.746,2.239,-1.718,.106,.951,1.362,0x846447,ipe);
       m.panel(-4.782+j*1.779,2.317,-1.732,.063,.501,.771,0x2e5761,brushed);
       m.panel(-4.782+j*1.813,2.442,-1.732,.037,.029,.531,0xdcb37a,brushed);
       for(let i=0;i<2;i++){
         const x=-4.781+.801*j,u=2.01+.379*i;
         m.panel(x,u,-2.404,1.493,.349,.058,0x66857e,brushed);
         m.panel(x,u,-2.441,.343,.039,.049,alum,brushed)
       }
    }
    HarborStudio103.folded(m,-6.215,2.809,-1.481,0x815f42);
    m.panel(-3.61,2.845,-2.124,.534,.073,.437,0x25454b,brushed);
    for(let j=0;j<4;j++)m.panel(-3.611,2.891+j*.019,-2.108,.472,.018,.339,[sand,white,white,0xecc78d][j],plain);
    m.panel(-3.597,2.966,-2.079,.361,.008,.037,teal,brushed);
    for(const s of [-1,1]){
       for(const v of [-2.59,2.58])shade(s*7.73,pierTop+.014,v,1.641,4.849);
       // Perforated end caps and a folded timber magazine ledge.
       const x=s*7.621;
       m.panel(x,2.113,0,.846,.867,1.105,0x9b866e,ipe);
       bodyAt(x,0,.852,1.117,pierTop,2.632,'counter');
       m.panel(x,2.585,0,.89,.079,1.159,0xd9c5a5,travertine);
       for(let j=0;j<4;j++)m.panel(x-s*.128,2.637+.03*j,.23,.339,.029,.374,j%2?0xd9ba79:0x24756e,plain,0,[0,.057*j,0]);
       HarborStudio103.sprig(m,x,2.627,-.237,1.063,0xb4d0c3);
       bodyAt(x,0,.891,1.165,2.543,3.246,'counter');
       shade(x,pierTop+.014,0,1.481,1.858)
    }
    // Individual boarding numbers set into an opaque bulkhead.
    const gateZ=1.104;
    m.panel(4.27,2.423,gateZ,1.439,1.491,.151,0x1a4c58,brushed);
    m.panel(4.27,3.211,gateZ,1.508,.096,.197,wood,ipe);
    bodyAt(4.27,gateZ,1.533,.201,pierTop,3.263,'sign');
    plaque(g,4.27,2.871,gateZ+.083,p.code+' 号候船区','BOARDING   /   '+p.code,1.299,0,{bg:'#184b56',rim:'#edcca2'});
    for(let j=0;j<3;j++){
       const u=4.27+(j-1)*.383;
       m.panel(u,2.279,gateZ+.118,.336,.429,.044,[0xb9aa7c,0xa5b9ab,0x996552][j],plain);
       m.panel(u,2.368,gateZ+.144,.239,.036,.022,white,plain)
    }
    shade(4.27,pierTop+.014,gateZ,2.186,.952);
    shade.end();
    // Station-specific original prints below the rolled roof.
    const z=3.412;
    m.panel(8.328,3.791,z,.132,1.603,2.384,0x7f6247,ipe);
    m.panel(8.251,3.791,z,.038,1.541,2.312,0xf6ead8,plain);
    HarborStudio103.art(g,8.222,3.791,z,2.112,1.288,[0,3,2][index],-PI/2);
    bodyAt(8.276,z,.154,2.411,2.939,4.624,'wall');
    // Ticket tray beside the printer and queue markers. The central
    // landing point and the existing accessible aisle stay on x = 0.
    for(let j=0;j<4;j++){
       m.panel(-5.09,2.811+.009*j,-1.548,.344,.009,.219,j%2?white:sand,plain,0,[0,-.041*j,0]);
    }
    m.panel(-5.19,2.851,-1.549,.018,.006,.21,teal,plain);
    for(let j=0;j<5;j++)m.panel(-5.039,2.85,-1.609+j*.034,.154,.007,.009,deep,plain)
 }

 // A raised, pile-supported gallery crosses the tidal zone. Leave enough
 // headroom beneath the centre of each span for a swimmer or a kayak.
 function buildPier(p,index){
  const [x,z]=at(p,0,-p.len*.47),hall=group(p.name,sea,p.x,0,p.z,-p.yaw);
  const shellG=far('候船厅与栈桥',hall,675,x,2,z),detailG=far('护轮、候船椅、闸机与泊灯',hall,171,x,2,z);
  const m=model(shellG),n=model(detailG),y=pierTop,len=p.len;
  const deck=(x,z,w,d,mat,col)=>{
    m.panel(x,y-.271,z,w,.448,d,deep,plain);
    m.panel(x,y-.039,z,w+.01,.078,d+.01,col,mat);
    floor(x,z,w,d,y,.506)
  };
  deck(0,0,18,18,travertine,0xe4dfcf);
  deck(0,-(len+9)*.5,5.81,len-9,ipe,0xccac83);
  for(let k of [-1,1]){
    for(let t=-1;t<=1;t++)for(let v of [-1,1]){
      let u=k*6.953,a=v*6.086;
      if(!t){
        m.pole([u,y-.13,a],[u,5.32,a],.146,white,twoTone,10);
        m.disc(u,y+.229,a,.272,.48,teal,twoTone,12);
        m.disc(u,y+.482,a,.267,.044,brass,brushed,12);
        bodyAt(u,a,.41,.41,y-.13,5.9,'post');
      }
      n.pole([u,4.098,a],[u+t*1.561,5.432+raiseAt(u+t*1.561)+.327*v,a+.327*v],.08,white,twoTone,8)
    }
    function raiseAt(x){return 1.962*cos(x/20*PI)}
    m.panel(8.52*k,3.235,.035,.081,3.08,13.27,0x9dc6cc,softGlass);
    bodyAt(8.52*k,.035,.092,13.27,y-.13,4.91,'glass');
    for(let j=-3;j<=3;j++){
      let u=k*8.52,v=j*2.195,h=5.1+.058*v;
      m.pole([u,y,v],[u,h,v],.047,alum,brushed,7);
      n.panel(u-k*.03,2.98,v,.035,.044,2.185,white,plain);
      n.panel(u-k*.03,2.91,v,.035,.018,2.185,white,plain)
    }
    quaySeats103(p,index,n,k,2.58);quaySeats103(p,index,n,k,-2.59);
    n.panel(k*8.021,y+.306,-7.491,1.48,.65,1.4,0xbfc5b5,travertine);
    bodyAt(k*8.021,-7.491,1.49,1.42,y,y+.902,'pot');
    for(let j=0;j<8;j++){
      const a=j*2.4,b=.588;
      n.bulb(k*8.021+cos(a)*b,y+.782+random()*.238,-7.491+sin(a)*b,.166,.426,.281,j%2?0x526339:0x6f8f4c,plain,[cos(a)*.742,a,sin(a)*.742])
    }
    rail(n,[k*2.916,-8.872],[k*8.842,-8.872],y);
    rail(n,[k*2.842,-8.91],[k*2.842,-len+.149],y);
    for(let i=0;i<=7;i++){
      let v=L(-9.44,-len+.752,i/7),u=k*2.478;
      m.pole([u,-2.662,v],[u,1.372,v],.207,0x514434,ipe,8);
      bodyAt(u,v,.404,.401,-2.683,y,'post');
      if(i%2===0){
        m.pole([u,y+.009,v],[u,y+1.31,v],.085,teal,twoTone,8);
        m.disc(u,y+1.36,v,.113,.21,white,night,8);
        m.disc(u,y+1.504,v,.12,.098,deep,plain,8);
        bodyAt(u,v,.17,.17,y-.04,y+1.53,'post')
      }
      n.disc(u,.78,v,.26,.467,0x382e26,ipe,8);
      n.disc(u,.35,v,.249,.201,0x575844,frameMat,8)
    }
    for(let i=0;i<5;i++){
      let v=L(-10.49,-len+.946,i/4);
      n.panel(k*2.09,y+.016,v,.081,.012,1.183,0xe8c891,brushed)
    }
    const zGate=-len+1.151;
    n.panel(k*1.664,y+.568,zGate,.31,1.125,1.237,white,twoTone,.084);
    n.panel(k*1.664,y+1.141,zGate,.254,.04,.973,deep,plain);
    n.panel(k*1.664,y+1.168,zGate+.28,.167,.021,.196,0x62f8da,luminous);
    bodyAt(k*1.664,zGate,.321,1.261,y-.08,y+1.21);
    rail(n,[k*1.691,-len+.807],[k*2.871,-len+.807],y);
    n.panel(k*.76,y+.565,zGate,1.486,.813,.034,0xaacdd1,frosted);
    n.panel(k*.76,y+.984,zGate,1.486,.059,.071,teal,twoTone);
    n.disc(k*2.246,y+.139,-len+.223,.115,.234,alum,brushed,10);
    n.pole([k*2.05,y+.249,-len+.223],[k*2.429,y+.249,-len+.223],.048,brass,brushed,9);
    n.panel(k*1.97,.969,-len-.036,.577,.994,.178,black,plain,.072)
  }
  bodyAt(0,-len+1.151,3.134,.054,y-.05,y+1.033,'glass');
  m.panel(0,y-.514,-len+.106,5.67,.257,.21,black,plain);
  m.panel(0,y+.016,-len+1.871,5.21,.019,.116,0xe2b044);
  // Sculptural roof and a clear, through centreline from road to gangway.
  shell(m,n,0,20,16.5,5.721,1.962);
  for(let s of [-1,1]){
    m.panel(0,5.48,7.92*s,5.82,1.545,.159,deep,twoTone);
    n.panel(0,4.696,7.92*s,5.8,.031,.177,brass,brushed);
    plaque(detailG,0,5.48,8.021*s,p.name,p.code+'     /     '+p.en,5.631,s>0?0:PI,{bg:'#153b44',rim:'#e6bd80'});
    for(let k of [-1,1])m.pole([2.5*k,5.432,7.92*s],[2.5*k,7.69-.307*s,7.92*s],.051,brass,brushed,8)
  }
  for(let side of [-1,1]){
    plaque(detailG,0,5.48,7.815*side,side<0?'登 船  口':index===1?'海洋自然站':'前往街区',
      side<0?'B O A R D I N G     ↑':index===1?'F I E L D   S T A T I O N    ↑':'T O W N   C E N T R E    ↑',5.245,side>0?PI:0,{bg:'#143840',rim:'#d9bb80'});
    bodyAt(0,side*7.92,5.811,.169,4.682,6.27,'pendant');
    for(let a of [-1,1]){
      const v=side*6.911,u=4.975*a;
      for(let j=0;j<3;j++)n.panel(u+j*.117-.117,y+.012,v,.071,.016,.286,0xa47a45,brushed)
    }
    // A continuous curb, reflective rib and powder-coated base finish the pier.
    m.panel(side*2.848,y+.081,-(len+9)*.5,.092,.131,len-9,teal,twoTone);
    m.panel(side*2.857,y+.156,-(len+9)*.5,.079,.021,len-9,brass,brushed);
    n.panel(side*2.028,y+.019,-(len+9)*.5,.027,.011,len-9,0xf4d797,brushed);
    n.panel(side*2.715,.94,-(len+9)*.5,.178,.25,len-9,0x6a5243,ipe);
    for(let v=-len+4.91;v< -10;v+=6.44){
      n.panel(side*2.858,y+.279,v,.177,.285,.176,deep,brushed);
      n.panel(side*2.761,y+.299,v,.041,.136,.131,white,night)
    }
    for(let j=0;j<8;j++){
      let u=(j-3.5)*.117;
      n.panel(u,y+.027,-len+4.532,.061,.014,.13,0xd8b676,brushed);
      n.panel(u+side*1.809,y+.027,-10.344,.061,.014,.13,0xd8b676,brushed);
    }
    n.panel(side*1.197,.432,-len-.13,.328,1.482,.267,black,plain,.104);
    n.panel(side*1.197,.522,-len-.13,.341,.098,.279,0xe6ddd2);
    n.panel(side*1.197,.209,-len-.13,.341,.098,.279,0xe6ddd2);
  }
  for(let j=0;j<6;j++){
    const a=j*PI/3;let xa=cos(a),za=sin(a);
    n.pole([xa*.384,y+.019,za*.384+5.733],[xa*.54,y+.019,za*.54+5.733],.013,brass,brushed,6)
  }
  n.hoop(0,y+.027,5.733,.592,.012,brass,brushed,'y',56);
  n.hoop(0,y+.027,5.733,.635,.012,brass,brushed,'y',56);
  n.face([-.181,y+.028,5.992],[0,y+.029,5.873],[.181,y+.028,5.992],[0,y+.029,5.317],brass,brushed);
  m.panel(-4.78,2.216,-1.71,3.49,1.046,1.365,0xe3dacf,travertine);
  n.panel(-4.78,2.756,-1.71,3.617,.104,1.509,0x967050,oak,.033);
  bodyAt(-4.78,-1.71,3.58,1.47,y-.019,2.81);
  m.panel(-4.78,3.655,-3.509,3.865,3.921,.182,deep,twoTone);
  bodyAt(-4.78,-3.509,3.865,.199,y-.072,5.622);
  terminalHall103(p,index,n,detailG);
  printOn(detailG,stationMap103(p),-4.78,3.977,-3.403,3.531,2.39);
  plaque(detailG,-4.78,2.22,-.988,'客轮船票','F E R R Y     T I C K E T S',2.317);
  // Slated counter, call bell, ticket printer and backlit ticket console.
  for(let j=0;j<17;j++)n.panel(-6.416+j*.205,2.211,-1.020,.111,.957,.026,0xb58b65,oak);
  n.panel(-4.78,1.773,-.978,3.481,.113,.041,brass,brushed);
  n.panel(-4.78,2.672,-.962,3.478,.035,.041,glow,night);
  n.disc(-3.522,2.832,-1.447,.138,.052,black,brushed,20);
  n.bulb(-3.522,2.858,-1.447,.116,.098,.116,brass,brushed);
  n.disc(-3.522,2.951,-1.447,.019,.041,brass,brushed,9);
  n.disc(-3.522,2.981,-1.447,.034,.024,brass,brushed,12);
  n.panel(-4.31,2.863,-1.464,.748,.105,.361,deep,brushed,.035);
  n.panel(-4.31,3.093,-1.547,.748,.411,.075,black,plain,.021,[-.162,0,0]);
  n.panel(-4.31,3.093,-1.493,.641,.349,.018,0x96d5dd,luminous,0,[-.162,0,0]);
  const checkin=canvasTexture(512,270,(q,w,h)=>{
   q.fillStyle='#164754';q.fillRect(0,0,w,h);
   q.fillStyle='#96f3d1';q.font='600 29px "PingFang SC",sans-serif';q.fillText('海燕号    /    自助购票',27,47);
   q.fillStyle='#f3e3bd';q.font='600 82px Georgia';q.fillText('15',28,147);
   q.font='500 25px "PingFang SC",sans-serif';q.fillText('岛币',119,142);
   q.fillStyle='#438d90';q.fillRect(27,191,458,52);
   q.fillStyle='#effdeb';q.font='500 25px "PingFang SC",sans-serif';q.fillText('选择目的地　　→',59,225);
   q.font='500 22px "PingFang SC",sans-serif';q.fillStyle='#f4dfad';q.fillText(p.name,291,107,187);
   q.fillStyle='#baded9';q.fillText('单程客票',291,141)
  },'港口自助购票');
  printOn(detailG,checkin,-4.31,3.095,-1.478,.615,.334,0,true,-.162);
  n.panel(-5.722,2.991,-1.362,.481,.39,.378,teal,twoTone,.053);
  n.panel(-5.723,3.205,-1.362,.391,.019,.241,brass,brushed);
  n.panel(-5.722,3.017,-1.161,.381,.065,.025,black,plain);
  n.panel(-5.736,3.023,-1.096,.319,.015,.157,white,plain,0,[-.122,0,0]);
  for(let j=0;j<3;j++)n.bulb(-5.826+.041*j,3.127,-1.165,.011,.011,.013,j===2?0x9affce:0xffca7a,luminous);
  n.panel(4.265,2.981,-.29,1.62,2.625,.367,deep,twoTone,.048);
  bodyAt(4.265,-.29,1.62,.372,y-.071,4.312);
  plaque(detailG,4.265,3.932,-.084,'救生设备','L I F E R I N G',1.456,0,{bg:'#b94d32'});
  buoy(n,4.265,2.963,.057,1.331);
  for(let k=0;k<5;k++)n.panel(3.913+k*.166,2.029,-.061,.083,.396,.061,0xa2a293,brushed);
  if(index===2){
    deck(0,25,9.94,32,travertine,0xd6d7c8);
    for(let k of [-1,1]){
      n.panel(k*3.14,y+.012,25,.096,.014,31.97,white);
      for(let i=0;i<5;i++){
       let v=10.5+7.2*i;
       n.disc(4.75*k,2.188,v,.075,1.03,teal,brushed,8);
       n.disc(4.75*k,2.737,v,.109,.166,white,night,8);
       bodyAt(4.75*k,v,.162,.162,y-.05,2.821,'post')
      }
    }
  }
  plaque(detailG,-4.78,3.464,-3.618,'海峡客运','S W A L L O W   0 9',2.878,PI);
  m.end();n.end();
  const [ax,az]=at(p,-1,1.762);
  Trips.point(p.id,p.name,ax,y,az,p.yaw-.24,-.016,p.note,6.2);
  for(let [xx,zz,r] of [[-1,1.762,3.95],[-4.6,.273,2.651],[0,-len+3.251,3.244]]){
    const [u,v]=at(p,xx,zz);action(u,y,v,r,'选站乘双体船',()=>choose(index),()=>abs(P.y-y)<.98,.43)
  }
  Trips.shortcuts[p.id]=()=>choose(index);
  p.berth=at(p,0,-len-9.937)
 }
 piers.forEach((p,i)=>localFrame(()=>buildPier(p,i),p.x,p.z,p.yaw));
 // The catamaran is double-ended. Both landings reach the same passenger
 // deck. Lofting across changing stations keeps the two fine entries curved.
 function hull(parent,shift){
   const profile=[[0,-1.092],[.347,-.923],[.596,-.646],[.751,-.272],[.833,-.04],[.892,.32],[.994,.718],[1.028,1.171],[1.011,1.411],[.88,1.496],[0,1.496]];
   const section=profile.concat(profile.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
   const xyz=[],inks=[],ix=[],n=section.length,spans=42;
   function width(t){return .974*(1.-.951*pow(abs(t),3.56))}
   for(let j=0;j<=spans;j++){
    const a=-cos(PI*j/spans),r=width(a),z=a*8.842;
    section.forEach(([x,y],i)=>{
      const up=pow(abs(a),3.451);
      xyz.push(shift+x*r,y+.286*up+(y<.3?.643*(.3-y)*up:0),z);
      inks.push(...color(y<.35?keel:y<.9?0xb5d8d7:0xf5f4ef).toArray());
      if(!j)return;
      const A=j*n+i,B=j*n+(i+1)%n;
      ix.push(A-n,B-n,B,B,A,A-n)
    })
   }
   for(let j of [0,spans])for(let i=1;i<n-1;i++)ix.push(j*n,j*n+(j?i:i+1),j*n+(j?i+1:i));
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(inks,3));
   g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();draw(parent,g,twoTone,'双向穿浪片体',false);
   return (t,b,y)=>[shift+b*width(t),y+.286*pow(abs(t),3.451),8.842*t]
 }
 // Both helms share the same pair of navigational displays. The active
 // course and bearing are redrawn at 4 Hz only while viewed from the cabin.
 const displays=[0,1].map(i=>canvasTexture(720,342,()=>{},i?'航向和动力':'电子海图'));
 let displayKey='';
 function instrument(v,journey){
   let speed=v?v.speed:0,heading=v?(Math.round(v.yaw/rad)+360)%360:0;
   const key=v&&journey?Math.floor(Trips.clock()*4)+'/'+journey.token:'idle';
   if(displayKey===key)return;displayKey=key;
   for(let [i,tex] of displays.entries()){
    const ctx=tex.image.getContext('2d'),w=720,h=342;
    ctx.fillStyle='#0d2f3c';ctx.fillRect(0,0,w,h);
    ctx.textAlign='left';ctx.fillStyle='#7ae3d3';ctx.font='600 28px "PingFang SC",sans-serif';
    ctx.fillText(i?'双电机   /   DRIVE':'北海峡   /   NAV',25,43);
    ctx.fillStyle='#acc9b2';ctx.font='500 22px "PingFang SC",sans-serif';ctx.fillText(journey?'前往  '+piers[journey.to].name:'海燕号   •   09',492,42);
    if(i===0){
      ctx.fillStyle='#15546b';ctx.fillRect(18,62,475,260);
      ctx.strokeStyle='#25738a';ctx.lineWidth=1;
      for(let k=0;k<16;k++){ctx.beginPath();ctx.moveTo(18+k*31,67);ctx.lineTo(18+k*31,321);ctx.stroke()}
      for(let k=0;k<9;k++){ctx.beginPath();ctx.moveTo(18,67+k*31);ctx.lineTo(493,67+k*31);ctx.stroke()}
      ctx.save();ctx.beginPath();ctx.rect(18,63,475,257);ctx.clip();
      const pair=(x,z)=>[175+x*2.14,295+(z+598)*1.306];
      ctx.fillStyle='#508982';ctx.beginPath();ctx.moveTo(63,63);ctx.lineTo(228,63);ctx.lineTo(213,91);ctx.lineTo(180,102);ctx.lineTo(124,91);ctx.fill();
      ctx.beginPath();ctx.moveTo(472,63);ctx.lineTo(492,223);ctx.lineTo(492,63);ctx.fill();
      for(let [x,z] of [[-51,-707],[29,-661],[56,-694],[86,-632]]){
        ctx.fillStyle='#2a8293';ctx.beginPath();ctx.ellipse(...pair(x,z),13,7,0,0,TAU);ctx.fill()
      }
      if(journey)for(let route of routes){
        const selected=route===find(journey.from,journey.to);ctx.strokeStyle=selected?'#ffe6a6':'#69b1a1';ctx.lineWidth=selected?5:2;
        ctx.beginPath();for(let j=0;j<=60;j++){
         let c=route.curve.getPoint(j/60);ctx.lineTo(...pair(c.x,c.z))
        }ctx.stroke()
      }
      for(let p of piers){
        if(!p.berth)continue;ctx.fillStyle='#fbe79a';ctx.beginPath();ctx.arc(...pair(...p.berth),5,0,TAU);ctx.fill()
      }
      if(v){ctx.translate(...pair(v.x,v.z));ctx.rotate(v.yaw);ctx.fillStyle='#fafff5';ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(11,13);ctx.lineTo(0,7);ctx.lineTo(-11,13);ctx.fill()}
      ctx.restore();ctx.fillStyle='#70c1bd';ctx.font='500 21px Georgia';ctx.fillText('SOG   /   KT',526,117);ctx.fillText('HDG   /   °',526,242);
      ctx.fillStyle='#e7ffe9';ctx.font='600 53px monospace';ctx.fillText((speed*1.94384).toFixed(1),520,180);ctx.fillText(String(heading).padStart(3,'0'),520,302)
    }else{
      ctx.textAlign='center';
      for(let k=0;k<2;k++){
        const x=182+349*k,y=220;
        ctx.strokeStyle='#275962';ctx.lineWidth=24;ctx.beginPath();ctx.arc(x,y,114,.93*PI,2.07*PI);ctx.stroke();
        ctx.strokeStyle=k?'#7acdd9':'#88efc8';ctx.lineWidth=24;ctx.beginPath();ctx.arc(x,y,114,.93*PI,PI*(.98+speed/12));ctx.stroke();
        ctx.strokeStyle='#ddfdd9';ctx.lineWidth=3;
        for(let j=0;j<=14;j++){
          let a=PI*(.93+1.14*j/14);ctx.beginPath();ctx.moveTo(x+98*cos(a),y+98*sin(a));ctx.lineTo(x+87*cos(a),y+87*sin(a));ctx.stroke()
        }
        ctx.fillStyle='#d6fffb';ctx.font='600 46px monospace';ctx.fillText(String(Math.round(speed*140+(speed>1?7*k:0))),x,y+5);
        ctx.font='23px Georgia';ctx.fillText(k?'R    /    RPM':'L    /    RPM',x,y+75)
      }
    }
    tex.needsUpdate=true
   }
 }
 instrument();
 function craft(){
  const ship=group('海燕号 · 双向穿浪片体',sea),small=group('甲板与驾驶台',ship),m=model(ship,false),n=model(small,false);
  const y=boatTop;
  m.panel(0,y-.19,0,4.846,.322,14.91,white,twoTone,.129);
  m.panel(0,y-.048,0,4.837,.096,14.887,0xc49163,ipe,.026);
  for(let j=-9;j<=9;j++)n.panel(j*.256,y+.003,0,.014,.009,14.752,0x806145,ipe);
  for(let j=-6;j<=6;j++)n.panel(0,y+.007,j*1.082,4.831,.011,.018,0x735844,ipe);
  for(let b of [-1,1]){
   const strake=hull(ship,b*2.146);
   for(let k of [-1,1]){
     const pts=(u,h)=>Array.from({length:21},(_,i)=>strake(i/10-1,u*k,h));
     m.pipe(pts(1.033,1.12),.078,teal,twoTone,7,32);
     n.pipe(pts(1.037,1.311),.044,alum,brushed,7,31);
     n.pipe(pts(.966,.533),.023,brass,brushed,6,28)
   }
   for(let j=0;j<7;j++){
    let z=-4.5+j*1.5,[x,yc]=strake(z/8.842,.996*b,.816);
    n.pole([x-.073*b,yc,z],[x+.024*b,yc,z],.178,alum,brushed,18);
    n.pole([x+.021*b,yc,z],[x+.046*b,yc,z],.132,keel,twoTone,18)
   }
   // Curved sheer edge and longitudinal bulwarks.
   for(let q of [-1,1]){
     const u=(t,w=.958,y=.36)=>[b*(2.109+w*(1.-.813*pow(abs(t),3.41))),1.176+y+.251*pow(abs(t),3.883),t*8.829*q];
     for(let j=0;j<10;j++){
      const t=j/10,r=(j+1)/10;
      m.face(u(t),u(r),u(r,-.988),u(t,-.988),white,twoTone);
      m.face(u(t,.958,.355),u(r,.958,.355),u(r,.99,.713),u(t,.99,.713),white,twoTone);
      m.face(u(t,.99,.713),u(r,.99,.713),u(r,.873,.713),u(t,.873,.713),teal,twoTone);
      m.face(u(t,.873,.713),u(r,.873,.713),u(r,.89,.346),u(t,.89,.346),white,twoTone);
      if(j===9)m.face(u(1,.99,.713),u(1,.958,.355),u(1,.873,.355),u(1,.873,.713),teal,twoTone)
     }
    }
   for(let k of [-1,1]){
    // A timber sheer stripe with a solid end cap and polished top.
    let edge=(q,h)=>[b*(2.985-.487*pow(q,3.836)),h+.176*q**4.12,k*7.323*q];
    for(let j=0;j<12;j++){
      let a=j/12,c=(j+1)/12;
      m.face([b*2.39,1.56,k*7.323*a],edge(a,1.554),edge(c,1.554),[b*2.39,1.56,k*7.323*c],wood,ipe);
      n.face(edge(a,1.958),edge(a,1.882),edge(c,1.882),edge(c,1.958),0x986745,ipe)
    }
    n.pipe(Array.from({length:10},(_,j)=>edge(j/9,1.973)),.032,brass,brushed,7,14);
    n.panel(1.662*b,1.778,5.529*k,.593,.411,1.461,teal,twoTone,.049);
    n.panel(1.662*b,2.034,5.529*k,.606,.165,1.497,0xe0d4c2,wool,.065);
    n.panel(1.943*b,2.252,5.529*k,.076,.512,1.486,0x75b9b0,wool,.033,[0,0,-.12*b]);
    n.panel(1.927*b,2.285,k*5.498,.131,.105,1.435,white,wool,.047);
    for(let i of [-1,1])n.pole([1.879*b,1.521,k*5.531+i*.588],[1.927*b,2.335,k*5.531+i*.588],.033,teal,brushed,7);
    m.pipe([[2.967*b,2.623,0],[2.933*b,2.645,k*3.9],[2.782*b,2.679,k*5.831],[2.485*b,2.762,k*7.13],[2.21*b,2.766,k*7.374],[.716*b,2.766,k*7.374]],.039,alum,brushed,7,23);
    n.pipe([[2.967*b,2.269,0],[2.933*b,2.28,k*3.9],[2.782*b,2.293,k*5.831],[2.485*b,2.369,k*7.13],[2.21*b,2.369,k*7.374],[.716*b,2.369,k*7.374]],.015,alum,brushed,6,18);
    for(let j=0;j<5;j++){
     let z=(j+.57)*1.536*k,x=(2.971-.479*pow(abs(z)/7.13,3.61))*b;
     n.pole([x,1.493,z],[x,2.633+.112*abs(z)/7,z],.027,alum,brushed,7)
    }
    n.disc(b*1.946,1.723,k*7.017,.071,.221,deep,brushed,9);
    n.pole([b*1.732,1.852,k*7.017],[b*2.16,1.852,k*7.017],.04,brass,brushed,8)
   }
   for(let side of [-1,1]){
      const X=b*2.109;
      const p=(t,dist,y=1.885)=>[X+b*dist*(1-.813*pow(abs(t),3.41)),y+.251*pow(abs(t),3.883),t*8.829*side];
      const c=p(1,.33);
      n.pole(p(.844,.92),p(.998,.92),.039,teal,brushed,7);
      n.pole(p(.847,-.928),p(1,-.928),.042,teal,brushed,7);
      n.pole(p(1,.958),p(1,-.957),.044,teal,brushed,7);
      n.face(p(.83,-.942),p(1,-.942),p(1,-.956,1.502),p(.83,-.956,1.502),white,twoTone);
      n.face(p(1,-.978),p(1,.971),p(1,.951,1.421),p(1,-.975,1.421),white,twoTone);
      n.panel(X,1.823,7.961*side,.503,.149,1.029,0xe0cab1,ipe,.056,[side*-.091,0,0]);
      n.bulb(c[0],2.165,c[2],.081,.041,.082,0xffb451,luminous)
   }
   m.panel(0,1.81,b*7.426,4.677,.522,.128,white,twoTone,.057);
   n.panel(0,2.369,b*7.391,1.384,.803,.023,0x8ab0bf,windowPane);
   n.pole([-.759,2.767,b*7.391],[.759,2.767,b*7.391],.023,brass,brushed,9);
   for(let side of [-1,1]){
     n.pole([side*.724,1.91,b*7.391],[side*.724,2.776,b*7.391],.036,alum,brushed,8);
     n.disc(side*2.361,1.652,b*5.113,.18,.169,white,twoTone,13);
     n.disc(side*2.361,1.782,b*5.113,.144,.158,deep,twoTone,13);
     n.hoop(side*2.361,1.904,b*5.113,.167,.034,white,brushed,'y',20)
   }
   // Saloon glazing wraps the chamfers at both bows. Most trim is only
   // drawn close up. The bevels and windows stay visible at shore distance.
   m.panel(b*2.419,1.991,0,.112,.874,6.461,white,twoTone,.033);
   m.panel(b*2.49,2.297,0,.044,.156,6.392,teal,twoTone);
   m.panel(b*2.406,3.245,0,.046,1.651,6.451,0x3b8697,windowPane);
   m.panel(0,1.997,b*3.932,3.541,.879,.126,white,twoTone,.038);
   m.face([-1.801,2.419,b*3.982],[1.801,2.419,b*3.982],[1.801,4.048,b*3.596],[-1.801,4.048,b*3.596],0x478c9f,windowPane);
   m.pole([0,2.421,b*3.983],[0,4.062,b*3.596],.059,black,brushed,8);
   for(let v of [-1,1]){
     m.face([v*1.751,1.55,b*3.96],[v*2.463,1.55,b*3.2],[v*2.463,2.434,b*3.2],[v*1.751,2.434,b*3.96],white,twoTone);
     m.face([v*1.758,2.43,b*3.981],[v*2.402,2.43,b*3.219],[v*2.402,4.043,b*3.219],[v*1.758,4.043,b*3.585],0x3b8697,windowPane);
     m.pole([v*1.765,2.414,b*3.982],[v*1.765,4.073,b*3.579],.056,white,brushed,8);
     n.pole([v*1.413,2.46,b*4.027],[v*.896,3.27,b*3.841],.019,black,plain,6);
     n.pole([v*.693,2.861,b*3.952],[v*1.084,3.538,b*3.789],.022,black,plain,6);
     n.panel(v*1.327,2.191,b*4.029,.472,.129,.088,white,night,.036)
   }
   // Slatted cushioned seats and the steering console at either end.
   for(let j=-2;j<=2;j++){
    let z=j*1.586;
    m.pole([2.415*b,2.361,z],[2.415*b,4.097,z],.055,white,twoTone,8);
    n.pole([2.415*b,2.391,z+.026],[2.415*b,4.074,z+.026],.066,black,plain,7)
   }
   n.panel(1.847*b,1.802,0,.635,.472,4.637,teal,twoTone,.066);
   n.panel(2.286*b,2.224,0,.125,.765,4.655,0x91bbba,wool,.048,[0,0,-b*.135]);
   for(let i=-2;i<=2;i++){
    n.panel(1.847*b,2.083,i*.929,.758,.178,.891,0xe8dfcb,wool,.064);
    n.panel(2.197*b,2.407,i*.929,.173,.628,.884,0x86bcb6,wool,.066,[0,0,-b*.135])
   }
   n.panel(0,2.011,b*3.319,2.744,.914,.741,deep,twoTone,.087);
   n.panel(0,2.486,b*3.298,2.926,.147,.851,wood,ipe,.056);
   for(let k of [-1,1]){
    n.panel(.715*k,2.638,b*3.361,.86,.476,.059,black,plain,.02,[b*1.088,0,0]);
    printOn(small,displays[b*k>0?0:1],.715*k,2.677,b*3.341,.783,.373,b>0?PI:0,true,-1.088);
    n.panel(.719*k,2.568,b*2.972,.805,.031,.111,black,brushed);
    for(let j=0;j<7;j++)n.disc(.717*k+(j-3)*.108,2.612,b*2.972,.015,.011,j===5?red:j%2?0x98ffdc:0x839498,j%2?luminous:brushed,9);
    for(let j=0;j<7;j++)n.disc(.717*k+(j-3)*.108,2.575,b*2.972,.029,.059,j===5?red:j%2?white:alum,j===5?luminous:brushed,9)
   }
   n.hoop(0,2.593,b*2.788,.234,.029,0x3c312c,wool,'z',28);
   for(let i=0;i<3;i++){
    let a=i*TAU/3+PI/2;n.pole([0,2.593,b*2.788],[.231*cos(a),2.593+.231*sin(a),b*2.788],.019,alum,brushed,6)
   }
   n.pole([0,2.593,b*2.829],[0,2.593,b*2.751],.054,0x907449,brushed,18);
   n.pole([0,2.593,b*2.752],[0,2.593,b*2.746],.043,deep,plain,18);
   n.pole([0,2.593,b*2.746],[0,2.593,b*2.737],.017,brass,brushed,14);
   n.pole([0,2.593,b*2.788],[0,2.48,3.223*b],.072,black,brushed);
   n.pole([b*2.812,1.558,1.157],[b*2.812,2.617,1.157],.036,white,brushed);
   buoy(n,b*2.993,2.115,1.157,1.09,true);
   m.disc(b*2.431,4.384,0,.123,.218,b===1?0x48db92:0xff5633,luminous,10)
  }
  m.panel(0,4.151,0,5.435,.248,8.844,white,twoTone,.102);
  m.panel(0,4.026,0,5.126,.104,8.318,0xb68a58,oak,.039);
  m.panel(0,4.272,0,5.273,.054,8.707,teal,twoTone,.025);
  for(let k of [-1,1]){
   n.panel(1.382*k,3.966,0,.108,.022,7.613,glow,night);
   m.panel(1.349*k,4.33,0,1.92,.071,6.741,0x294358,twoTone,.029);
   for(let j=-7;j<=7;j++)n.panel(1.349*k,4.371,j*.448,1.916,.015,.018,alum,brushed);
   for(let j=-2;j<=2;j++)n.panel(1.349*k+.356*j,4.377,0,.018,.015,6.741,alum,brushed);
   m.pole([k*1.672,4.301,.021],[.283*k,5.163,.021],.096,white,twoTone,10);
   plaque(small,0,2.059,k*4.01,'海 燕  09','SWALLOW   /   09',1.631,k>0?0:PI,{bg:'#145051',rim:'#ffd69b'})
  }
  m.disc(0,4.952,0,.121,1.441,white,brushed,12);
  m.disc(0,5.284,0,.337,.197,deep,twoTone,18);
  m.disc(0,5.431,0,.319,.129,white,twoTone,18);
  n.pole([0,5.41,0],[0,6.628,0],.026,white,brushed,7);
  n.bulb(0,6.637,0,.089,.088,.089,glow,night);
  for(let s of [-1,1])n.pole([s*.863,4.73,.032],[s*.967,5.989,.032],.014,black,brushed,7);
  n.end();m.end();return ship
 }
 const prototype=craft();
 function cloneVessel(i){
  const o=i?prototype.clone():prototype;
  if(i)sea.add(o);
  const detail=o.children[0];
  detailCallbacks.push((camera,q)=>{
    let d2=camera.position.distanceToSquared(o.position);
    o.visible=o.userData.berthed&&d2<(q===0?374:577)**2;
    detail.visible=d2<(q===0?58:126)**2
  });
  o.userData.berthed=false;o.visible=false;
  return o
 }
 const ferries=piers.map((p,index)=>{
  const boat=cloneVessel(index);boat.position.set(p.berth[0],0,p.berth[1]);boat.rotation.y=-p.yaw;boat.userData.berthed=true;return boat
 });
 const traveler=cloneVessel(3);
 const foams=[waterTrail(),waterTrail()];
 const stationIds=piers.map(a=>a.id);
 const edges=[
  [0,1,[[-.01,-611],[-14,-635],[-20,-658],[-7,-686],[0,-704]]],
  [0,2,[[.016,-611],[18,-642],[43,-674],[58,-716],[78,-742],[104,-748]]],
  [1,2,[[.012,-705],[11,-688],[32,-680],[56,-692],[78,-730],[98,-746],[107,-748]]]
 ];
 const routes=edges.map(([a,b,waypoints])=>{
  const curve=new T.CatmullRomCurve3([piers[a].berth,...waypoints,piers[b].berth].map(([x,z])=>new V(x,0,z)),false,'centripetal');
  curve.arcLengthDivisions=550;
  const length=curve.getLength(),duration=4.42+length/11.32;
  return {curve,a,b,length,duration}
 });
 const find=(a,b)=>routes.find(e=>e.a===min(a,b)&&e.b===max(a,b));
 function valid(q){
   return q?.kind==='harborFerry'&&Number.isInteger(q.from)&&Number.isInteger(q.to)&&!!find(q.from,q.to)&&Number.isFinite(q.start)
 }
 // Integrate a cosine acceleration profile, then sample by arc length.
 // Both travellers use a timestamp in the same room clock.
 function progress(u){
  const r=.2,x=min(u,1-u),a=x>r?x-r*.5:.5*(x-sin(PI*x/r)*r/PI);
  return {distance:u<=.5?a/(1-r):1-a/(1-r),speed:(x>=r?1:.5-.5*cos(PI*x/r))/(1-r)}
 }
 function pose(route,u,from,clock){
  const f=progress(clamp(u,0,1)),a=route.a===from?1:-1;
  const d=a>0?f.distance:1-f.distance,c=route.curve;
  const loc=c.getPointAt(d),tangent=c.getTangentAt(d).multiplyScalar(a);
  const yaw=Math.atan2(tangent.x,-tangent.z),speed=f.speed*route.length/route.duration;
  const t1=c.getTangentAt(max(0,d-.012)),t2=c.getTangentAt(min(1,d+.012));
  const bank=clamp((t1.x*t2.z-t1.z*t2.x)*a*.468,-.081,.081)*f.speed;
  const bob=.059*sin(1.543*clock+loc.x*.11)+.034*sin(2.221*clock+loc.z*.113);
  const rock=.0084*cos(1.768*clock+d*8)+.0031*cos(3.618*clock);
  return {x:loc.x,y:bob+.008*speed,z:loc.z,yaw,bank:bank+rock,tilt:.0075*sin(2.687*clock)+.00054*speed,speed}
 }
 for(const board of boards103)repaint103(board);
 function fleet(boat,p){
  boat.position.set(p.x,p.y,p.z);boat.rotation.set(p.tilt,-p.yaw,p.bank,'YXZ');boat.updateMatrix()
 }
 function boardPos(p,point){return new V(...point).applyMatrix4(p.matrix)}
 function riderPos(boat,i){return boardPos(boat,[i?.736:-.736,boatTop,-5.611])}
 function updateBoats(t){
   const riding=Trips.active?.kind==='harborFerry',p=riding?Trips.active:Trips.peer(),now=Trips.clock();
   night.emissiveIntensity=.26+1.79*nightMix.value;
   let dest=-1,origin=-1,ready=false,place;
   if(valid(p)){
     const path=find(p.from,p.to),u=clamp((now-p.start)/path.duration,0,1);
     if(!p.done&&now>=p.start-.333&&now-p.start<path.duration+.55){
       ready=true;dest=p.to;origin=p.from;
       place=pose(path,u,p.from,now);fleet(traveler,place)
     }
   }
   traveler.userData.berthed=ready;
   for(const v of boards103){
      if(abs(P.x-v.p.x)>23||abs(P.z-v.p.z)>23||P.y>15)continue;
      if(ready||v.wasLive)repaint103(v,ready?p:null,now)
   }
   for(const [i,o] of ferries.entries()){
     // An occupied berth is vacated before the arriving vessel enters.
     // Inactive hulls cannot be touched by swimmers or flying players.
     o.userData.berthed=!ready||(origin!==i&&dest!==i);
     if(o.userData.berthed){
       o.position.y=.046*sin(t*1.638+i);
       o.rotation.set(.004*sin(t*1.69+i),-piers[i].yaw,.009*cos(t*1.806+i),'YXZ')
     }
   }
   for(let i=0;i<2;i++){
     if(!ready||place.speed<.18){foams[i](t,false);continue}
     const v=boardPos(traveler,[i?2.14:-2.14,0,5.255]);
     foams[i](t,true,v.x,v.z,place.yaw,place.speed)
   }
   churn(ready?p:null,now,place?.speed||0);
   if(ready&&riding&&p.view===2)instrument(place,p);
   else if(displayKey!=='idle')instrument();
   if(ready&&!riding&&state.peer&&hypot(P.x-place.x,P.z-place.z)<145){
     const rider=partnerModels[1-state.seat];
     rider.root.visible=true;rider.root.position.copy(riderPos(traveler,1-state.seat));
     rider.root.rotation.set(place.tilt,PI-place.yaw,-place.bank,'YXZ');rider.pose(t,0,false,'')
   }
 }
 Trips.handlers.push(updateBoats);
 const allBoats=[traveler,...ferries];
 function testBoat(x,z,r){
  if(z> -581||z< -777||x< -49||x>142)return false;
  for(const o of allBoats){
   if(!o.userData.berthed)continue;
   let dx=x-o.position.x,dz=z-o.position.z;
   if(dx*dx+dz*dz>(10+r)**2)continue;
   let c=cos(o.rotation.y),s=sin(o.rotation.y),v=abs(dx*s+dz*c),u=abs(dx*c-dz*s);
   if(v>8.88+r)continue;
   if(u<3.27+r&&v<7.563+r||u<2.836+r&&u>1.49-r)return true
  }
  return false
 }
 const contact=(x,z,y,r=.26,h=1.82)=>y<6.73&&y+h>-.924&&testBoat(x,z,r);
 const ceiling=(x,z)=>testBoat(x,z,4.645)?8.59:0;
 function choose(i){
   const p=piers[i],items=[],q=Trips.peer();
   if(valid(q)&&Trips.canJoin()){
     items.push(['与同伴同乘 · 15 岛币','加入开往'+piers[q.to].name+'的海燕号',()=>reserve(q.from,q.to,q),true])
   }
   for(let j=0;j<3;j++)if(j!==i){
     const r=find(i,j);
     items.push(['开往'+piers[j].name+' · 15 岛币',Math.round(r.length)+' 米，约 '+Math.ceil(r.duration)+' 秒。'+piers[j].note,()=>reserve(i,j),j===1])
   }
   if(i===1){
     items.push(['去海洋自然站','调校水听器，寻找鲸的踪迹。',()=>navigateTo('harborLab')]);
     items.push(['去北岬看鲸','登上灯塔，用长焦镜头记录出水瞬间。',()=>navigateTo('harborWatch')])
   }
   Trips.pick(p.name,'单程船票每人 15 岛币。选站后扣费登船，可环顾甲板、切换外景或直达到站。',items)
 }
 let paying=false;
 async function reserve(from,to,companion=null){
   const route=find(from,to);
   if(paying||!route)return false;
   const active=Trips.peer();
   // The purchase sheet can stay open for longer than the crossing. Verify
   // the invitation at confirmation, then keep this ticket tied to that run.
   if(companion&&(!valid(active)||!Trips.canJoin()||active.id!==companion.id||
      active.from!==from||active.to!==to||active.start!==companion.start||
      active.u>=1||Trips.clock()-active.start>=route.duration)){
     toast('这班船已经结束，未扣船费。可在码头重新选班次。',3.1);
     return false
   }
   paying=true;
   try{
    if(!(await Life9.pay('ferry')))return false;
    if(state.ride){const ride=state.ride;state.ride=null;ride.done?.()}
    sail(from,to,companion?active:null);return true
   }finally{paying=false}
 }
 function sail(from,to,peer=null){
   const route=find(from,to);if(!route)return;
   const ride={kind:'harborFerry',title:'海燕号 · 北海峡',from,to,start:peer?.start??Trips.clock(),token:peer?.id,
      u:0,view:0,exit:piers[from].id,endMessage:'已离船，返回最近的码头。',pad:true};
   let vessel,heading;
   function land(){
     if(Trips.active!==ride)return;
     ride.done=true;Trips.leave(true,piers[to].id);chime();
     toast('已抵达'+piers[to].name+(to===1?' · 穿过站厅，沿木栈道去海洋自然站':' · 旅途愉快'),3.34)
   }
   function disembark(){
     if(Trips.active!==ride||!vessel)return;
     // Always leave on the open-water side. A failed water check returns
     // the guest to a staffed pier rather than onto an obstructed hull.
     for(let k of [1,-1]){
       const a=boardPos(traveler,[k*9.68,0,0]);
       if(coast(a.x,a.z)<6.4)continue;
       const safe=safeSite(a.x,a.z,-1.16,false,2.36,state.peer);
       if(safe&&safe.y<-.434){
         Trips.leave(true,{...safe,yaw:heading,pitch:-.028});toast('已在开阔水面下船 · 可以换冲浪板',3.2);return
       }
     }
     Trips.leave()
   }
   function tick(dt,input){
     let now=Trips.clock();ride.u=clamp((now-ride.start)/route.duration,0,1);
     ride.exit=piers[ride.u<.5?from:to].id;
     if(ride.u>=1){land();return}
     vessel=pose(route,ride.u,from,now);heading=vessel.yaw;fleet(traveler,vessel);
     const player=riderPos(traveler,state.seat);
     ride.pan=shortAngle(ride.pan+input.h*dt*1.41);
     ride.tilt=clamp(ride.tilt+input.v*dt*.94,-.91,.94);
     P.x=player.x;P.y=player.y;P.z=player.z;P.yaw=heading+ride.pan;P.pitch=-.087+ride.tilt;
     Trips.status(piers[to].name+'　·　'+Math.ceil((1-ride.u)*route.duration)+' 秒',
       ['船首甲板','外景跟拍','驾驶舱'][ride.view]+'　·　拖动环顾，随时留影',ride.u)
   }
   ride.enter=()=>tick(0,{h:0,v:0});
   ride.tick=tick;
   ride.lens=()=>{
    if(ride.view===1){
      const a=heading+ride.pan+2.283,l=clamp(18.671*innerHeight/innerWidth,19.246,49.4);
      const h=clamp(9.236+(l-19.246)*.237+ride.tilt*12.2,4.115,23.931);
      const eye=new V(vessel.x-l*sin(a),h,vessel.z+l*cos(a));
      Trips.gaze(eye,new V(vessel.x+sin(heading)*1.641,1.74,vessel.z-cos(heading)*1.641),49)
    }else{
      const pos=ride.view===2?boardPos(traveler,[state.seat?.731:-.731,3.231,-1.681]):new V(P.x,P.y+1.628,P.z);
      Trips.camera(pos.x,pos.y,pos.z,P.yaw,P.pitch+vessel.tilt*.56,ride.view===2?73:67,-vessel.bank*.28)
    }
   };
   ride.cast=t=>{
     const together=!!Trips.together(ride);
     for(let i of [0,1]){
       if(i!==state.seat&&!together)continue;
       let actor=partnerModels[i];
       actor.root.visible=i!==state.seat||ride.view===1;
       if(!actor.root.visible)continue;
       actor.root.position.copy(riderPos(traveler,i));
       actor.root.rotation.set(-vessel.tilt,PI-heading,-vessel.bank,'YXZ');actor.pose(t,0,false,'')
     }
   };
   ride.net=()=>({from,to,start:ride.start,u:ride.u,done:+!!ride.done});
   ride.buttons=[
    ['KeyC',()=>['看外景','进驾驶舱','回到甲板'][ride.view],()=>{ride.view=(ride.view+1)%3;ride.pan=ride.tilt=0;optics.reset()}],
    ['KeyF','留影',()=>Trips.snapshot('北海峡 · '+piers[to].name)],
    ['KeyQ','下水',disembark],['KeyE','直达到站',land,'main']
   ];
   return Trips.begin(ride)
 }
 Trips.receivers.harborFerry=p=>{
   if(valid(p))Trips.pick('与同伴同乘','海燕号开往'+piers[p.to].name+'。每位乘客需购一张单程票。',[
     ['购票上船 · 15 岛币','双方可独立切换镜头，抵达后在候船厅会合。',()=>reserve(p.from,p.to,p),true]
   ])
 };
 // Swallow Cay has a low shell-sand spine with two protected corridors.
 // The walking surface samples the exact diagonal used by the ground mesh.
 const pathNodes=[[0,-791],[-.5,-803],[-10,-816],[-26,-831],[-28,-843],[-28,-877],[-37,-902],[-47,-928],[-43,-947],[-30,-961],[-17,-988],[-17,-1010],[-34,-1042],[-40,-1069],[-40,-1084]];
 function pathX(z){
   for(let i=1;i<pathNodes.length;i++){
    const [a,u]=pathNodes[i-1],[b,v]=pathNodes[i];
    if(z>=v)return L(a,b,S(u,v,z))
   }
   return -40
 }
 function reserved(x,z,r=0){
   return abs(x-pathX(z))<3.1+r||abs(x)<10.72+r&&z> -793-r||
     abs(x+28)<17.9+r&&abs(z+860)<15.34+r||abs(x+40)<11.91+r&&abs(z+1095)<13.082+r
 }
 const dunes=(()=>{
  const x0=-105,z0=-1134,step=1.5,width=108,height=257;
  const y=new Float32Array(width*height),xyz=[],tints=[],ix=[],noise=R8.noise;
  const lobes=[[-41,-809,18,27,3.97],[20,-839,16,62,4.63],[-63,-882,20,46,6.76],
    [4,-936,27,59,8.92],[-68,-974,25,54,7.42],[-59,-1026,19,41,4.68],[-6,-1057,22,35,5.137]];
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const x=x0+step*i,z=z0+step*j,d=-coast(x,z),k=i+j*width;
    let h=0;
    if(d>8.6&&!reserved(x,z,1.18)){
      let X=x+5.1*(noise(x*.037,z*.037)-.5),Z=z+6.45*(noise(z*.023,x*.028)-.5);
      for(let [u,v,w,t,a] of lobes)h+=a*max(0,1-((X-u)/w)**2-((Z-v)/t)**2)**2.16;
      h*=S(8.6,19,d)*S(4.26,17,abs(x-pathX(z)))*(.857+.294*noise(.067*x,z*.042));
      h*=S(18,28,max(abs(x+28),1.125*abs(z+860)))*S(16,25,max(abs(x+40),abs(z+1095)))
    }
    y[k]=1.57+h;
    xyz.push(x,y[k],z);tints.push(1,clamp((d-7.9)/13.8-.352*noise(x*.085,z*.086),0,1),1);
    if(!(i&&j))continue;
    if(max(y[k],y[k-1],y[k-width],y[k-width-1])<=1.623)continue;
    ix.push(k-width-1,k-1,k,k-width-1,k,k-width);
    if(!(j%3||i%3)&&y[k]>1.954)canopyAt(x,z,3.29,1.618,y[k]+.05)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  g.setIndex(ix);g.computeVertexNormals();draw(sea,g,landMat,'燕尾洲灰白沙脊',false);
  function sample(x,z){
   let a=(x-x0)/step,b=(z-z0)/step;
   if(a<0||b<0||a>=width-1||b>=height-1)return -100;
   const i=a|0,j=b|0,k=i+j*width; a-=i;b-=j;
   const q=y[k],r=y[k+1],s=y[k+width],t=y[k+width+1];
   return b>a?q+(s-q)*b+(t-s)*a:q+(r-q)*a+(t-r)*b
  }
  game.surface((x,z)=>{
    if(x<x0||x>55||z<z0||z> -750)return null;
    const h=sample(x,z);return h>1.622?h:null
  });
  return sample
 })();
 const islandY=(x,z)=>{let h=dunes(x,z);return h>1.622?h:groundY(x,z)};
 function grove(){
   const batch=landscapeGroup('燕尾洲 · 岸林');
   const shadowG=new T.PlaneGeometry(2,2).rotateX(-PI*.5);
   const underShade=new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,opacity:.506,depthWrite:false});
   function shade(x,y,z,r){
    const tr=new T.Matrix4().makeScale(r,1,r);
    tr.elements[1]=(islandY(x+.222,z)-islandY(x-.222,z))/.444*r;
    tr.elements[9]=(islandY(x,z+.222)-islandY(x,z-.222))/.444*r;
    batch.add(shadowG,underShade,tr.setPosition(x,y+.026,z),0x0a2e1e,0,118,false)
   }
   function palm(x,z,h,a){
     const y=islandY(x,z),idx=Math.floor(random()*5),tr=loc(x,y-.074,z,a).scale(new V(h,h,h)),hue=color('#eaffed',between(.74,1.071));
     batch.add(palms[idx],leaf,tr,hue,30,726,true);batch.add(pinnate[idx],archipelagoPlants.solidLeaf,tr,hue,0,30);
     const {lean,h:height,sw}=palms[idx].userData.trunk;
     const at=k=>new V(lean*k*k,height*k,sw*sin(k*PI)).applyMatrix4(tr);
     let last=at(0);
     for(let j=1;j<=6;j++){
       const q=at(j/6),w=h*(.051-.00295*j);
       bodyAt((q.x+last.x)*.5,(q.z+last.z)*.5,w+abs(last.x-q.x),w+abs(last.z-q.z),last.y-.01,q.y+.021,'trunk');
       last=q
     }
     canopyAt(last.x,last.z,h*.35,last.y-.215*h,last.y+.297*h);shade(x,y,z,h*.346)
   }
   function shrub(x,z,h,style=-1,level=NaN){
    const y=Number.isFinite(level)?level:islandY(x,z);
    if(y<.105)return;
    const tr=loc(x,y-.079*h,z,random()*TAU).scale(new V(h,h*between(.81,1.43),h));
    batch.add(archipelagoPlants.shrubs[style>=0?style:Math.floor(random()*6)],archipelagoPlants.shrub,tr,color('#e8fbd4',between(.705,1.124)),0,h>1.45?154:74,h>.751);
    if(!Number.isFinite(level)&&h>.8)shade(x,y,z,h*1.167)
   }
   function limestone(x,z,r){
     const y=islandY(x,z),h=r*between(.38,.921),a=between(0,TAU),w=r*between(.78,1.19);
     const tr=loc(x,y-.013,z,a).scale(new V(w,h,r));
     const id='stone'+Math.floor(random()*6),tone=color('#daddd0',between(.755,1.172));
     const close=r>.46?31:0;
     if(close)batch.add(boulders.geo[id],outcrops.materials.stone,tr,tone,0,close);
     batch.add(boulders.geo[id+'L'],outcrops.materials.stone,tr,tone,close,r>1.12?296:69,r>.79);
     if(h>.195)bodyAt(x,z,w*1.32,r*1.32,y-.44,y+h*.746,'rock',a/rad)
   }
   const points=[];
   for(let i=0;i<2832&&points.length<154;i++){
     const x=between(-99,51),z=between(-1110,-755),d=-coast(x,z),h=between(6.7,17.52);
     if(d<3.42||reserved(x,z,h*.26)||points.some(([u,v])=>(x-u)**2+(z-v)**2<45))continue;
     if(d>30&&random()<.42)continue;
     palm(x,z,h,between(0,TAU));points.push([x,z]);
     for(let j=0;j<6;j++){
       const a=TAU*random(),r=between(.41,3.639);
       const u=x+cos(a)*r,v=z+sin(a)*r;
       if(!reserved(u,v,.74))shrub(u,v,between(.39,1.979))
     }
   }
   for(let i=0;i<830;i++){
     const x=between(-104,54),z=between(-1127,-751),d=-coast(x,z);
     if(d<-.74||d>18||reserved(x,z,2))continue;
     const h=between(.42,1.859);
     if(i%3===0){
      limestone(x,z,h);
      for(let j=0;j<4;j++)limestone(x+between(-1.3,1.3)*h,z+between(-1.14,1.14)*h,h*between(.14,.54))
     }else shrub(x,z,h*.66)
   }
   for(let [j,p] of piers.entries()){
    for(let k of [-1,1]){
      for(let a of [11.351,15.72,20.891]){
        const [x,z]=at(p,k*a,between(-5.51,4.516));
        if(coast(x,z)>-5.01)continue;
        palm(x,z,between(8.061,12.09),between(.16,PI));
        for(let i=0;i<8;i++)shrub(x+between(-1.3,1.3),z+between(-1.3,1.3),between(.458,1.409))
      }
      const [x,z]=at(p,8.021*k,-7.491);
      shrub(x,z,1.091,1,2.291);
      if(j===2)for(let i=0;i<5;i++){
        const [u,v]=at(p,k*8.115,13.515+5.91*i);palm(u,v,between(6.2,9.5),between(.41,5.92));
        for(let n=0;n<7;n++)shrub(u+between(-2.5,2.5),v+between(-1.83,1.83),between(.47,1.167),n%3)
      }
    }
   }
   for(let [x,z] of [[-9,-846],[-47,-846],[-8,-865],[-45,-878],[-55,-1097],[-15,-889],[3,-785]]){
     if(abs(x)<10&&z> -793)continue;
     palm(x,z,between(9,13.74),between(0,TAU))
   }
   for(let i=0;i<362;i++){
     const z=between(-1080,-796);if(abs(z+860)<17)continue;
     let x=pathX(z)+(i%2?1:-1)*between(4.14,7.57);
     if(abs(x+40)<12&&z< -1079)continue;
     if(i%7===1){
       limestone(x,z,between(.265,.941));
     }else shrub(x,z,between(.375,1.869),[1,2,2,3,0,5,1][i%7])
   }
   batch.finish()
 }
 grove();
 function boardwalk(start,end){
   const mid=(start+end)*.5,x=pathX(mid);
   const structure=model(far('自然步道',sea,494,x,1.642,mid)),trim=model(far('步道边石与引导灯',sea,235,x,1.642,mid),false);
   const n=Math.ceil(abs(start-end)/1.42),y=1.694;
   const rim=(z,x,dy=0)=>[pathX(z)+x,y+dy,z];
   let dist=0;
   for(let j=0;j<n;j++){
    let a=L(start,end,j/n),b=L(start,end,(j+1)/n);
    let X=pathX(a),Z=pathX(b),dx=Z-X,dz=b-a,d=hypot(dx,dz);
    let sign=j%2?0xcea172:0xc79a6e;
    structure.face(rim(a,-2.523),rim(a,2.523),rim(b,2.523),rim(b,-2.523),sign,ipe);
    floor((X+Z)*.5,(a+b)*.5,5.01+abs(dx),abs(dz)+.016,y,.127);
    for(let k of [-1,1]){
     structure.face(rim(a,k*2.521),rim(a,k*2.521,-.141),rim(b,k*2.521,-.141),rim(b,k*2.521),0x765c45,ipe);
     structure.face(rim(a,k*2.385,.011),rim(a,k*2.526,.011),rim(b,k*2.526,.011),rim(b,k*2.385,.011),0xdbc9a5,travertine);
     trim.face(rim(a,k*2.207,.015),rim(a,k*2.264,.015),rim(b,k*2.264,.015),rim(b,k*2.207,.015),0xb59666,brushed)
    }
    trim.pole(rim(a,-2.379,.002),rim(a,2.379,.002),.011,0x705b48,ipe,5);
    if(!(j%10)){
      const X=pathX(a)+(j%20?1:-1)*2.806;
      trim.disc(X,2.157,a,.117,.992,deep,brushed,9);
      trim.disc(X,2.653,a,.119,.075,wood,ipe,9);
      trim.disc(X,2.735,a,.096,.188,white,night,9);
      trim.disc(X,2.866,a,.13,.084,deep,brushed,9);
      bodyAt(X,a,.234,.233,1.604,2.91,'post')
    }
    dist+=d
   }
   structure.end();trim.end();return dist
 }
 boardwalk(-791,-847.95);boardwalk(-872,-952);boardwalk(-952,-1031);boardwalk(-1031,-1084.94);
 function sign(x,z,txt,sub,angle=0){
   let p=far('海峡路标',sea,104,x,2.7,z);
   p.position.set(x,0,z);p.rotation.y=angle;
   const m=model(p);
   m.pole([0,1.58,0],[0,3.359,0],.069,deep,brushed,8);
   m.panel(0,3.024,0,2.941,.789,.179,deep,plain,.046);
   m.disc(0,3.483,0,.117,.141,0xe8b668,brushed,8);
   bodyAt(x,z,.155,.155,1.617,2.779,'post');
   bodyAt(x,z,2.96,.201,2.594,3.51,'post',angle/rad);
   plaque(p,0,3.011,.096,txt,sub,2.822);
   m.end()
 }
 sign(-4.72,-798.706,'海洋自然站　↑','FIELD  STATION    •    54 M',.27);
 sign(-34.691,-884.179,'北岬灯塔　↑','NORTH  LIGHT    •    205 M',.16);
 sign(-21.63,-1009.821,'北岬灯塔　↑','NORTH  LIGHT    •    82 M',.24);
 sign(-36,-1073.915,'燕尾洲码头　↑','SWALLOW  CAY    •    286 M',PI+.156);
 // Natural history hall. The suspended skeleton runs from snout to flukes,
 // with vertebral bodies, paired ribs and articulated fin rays.
 function skeleton(o){
   const g=group('须鲸骨骼模型',o,0,7.054,1.327);g.rotation.z=.048;
   const m=model(g,false),bone=0xe4d7b9,distal=0xc4b28e;
   const spine=t=>[-3.814+10.371*t,.376*cos(t*PI*1.551)-.651*t+.833*t*t,.264*sin(4.381*t)];
   for(let i=0;i<39;i++){
     const t=i/38,[x,y,z]=spine(t),rad=.166*(1-.638*t*t);
     m.pole([x-.091,y,z],[x+.088,y,z],rad,bone,plain,9);
     m.pole([x-.036,y,z],[x+.027,y+.14+.466*sin(.15+PI*t),z],rad*.461,bone,plain,7);
     for(let k of [-1,1]){
       m.pole([x-.011,y,z],[x+.043,y-.048,z+k*rad*2.231],rad*.332,distal,plain,6);
       if(i<14){
         const stretch=.621+.453*sin(PI*t*2.857),f=.423+.527*sin(t*6.427);
         m.pipe([[x,y,z+k*.19],[x+.16,y-.08,z+k*.671*stretch],[x+.25,y-.525,z+k*.919*stretch],[x+.294,y-f*.992-.36,z+k*.673*stretch],[x+.294,y-f*1.116-.471,z+k*.501*stretch]],.048,bone,plain,6,9)
       }
     }
   }
   for(let k of [-1,1]){
     m.pipe([[-3.93,.47,k*.29],[-4.526,.666,k*.672],[-5.97,.443,k*.54],[-7.03,.17,k*.07]],.106,bone,plain,7,12);
     m.pipe([[-3.81,.191,k*.44],[-4.548,-.107,k*.937],[-6.093,-.506,k*.719],[-7.067,-.675,k*.047]],.105,bone,plain,8,12);
     m.bulb(-4.041,.21,.337*k,.545,.339,.309,bone,plain);
     m.hoop(-4.375,.326,.674*k,.136,.051,bone,plain,'z',16);
     for(let j=0;j<3;j++){
       m.pole([-4.123,.66,.219*k],[-4.283-j*.215,.334,k*(.637-j*.041)],.121,bone,plain,7)
     }
     let xo=-2.67;
     m.pole([xo-.236,.246,k*.714],[xo+.882,-.757,k*1.078],.131,bone,plain,7);
     for(let i=0;i<2;i++)m.pole([xo+.946,-.758,k*1.119],[xo+1.227+.243*i,-1.094,k*1.764],.073,bone,plain,7);
     for(let i=0;i<4;i++){
       let a=xo+1.106+.174*i,z=1.879;
       for(let j=0;j<5-i%2;j++){
        m.pole([a,-1.164-.123*j,k*z],[a+.064+.035*i,-1.268-.123*j,k*(z+.166)],.046-.006*j,bone,plain,6);
        a+=.085+.035*i;z+=.191
       }
     }
     for(let i=0;i<4;i++){
       let z=.247+i*.119;
       m.pole([5.319+i*.268,-.132,-.19],[5.446+i*.243,-.176,k*z-.256],.033,bone,plain,6)
     }
   }
   for(let k of [-5.3,-1.31,3.245,6.181]){
     let t=clamp((k+3.814)/10.371,0,1);
     m.pole([k,spine(t)[1],spine(t)[2]],[k,.464+3.41*cos(k/34.799*PI)-.048*k,spine(t)[2]],.011,alum,brushed,5)
   }
   m.end();return g
 }
 function tank(detail,x,z){
   const host=group('潮礁展示缸',detail,x,0,z),n=model(host);
   const water=phong('浅水光幕',0xffffff,51,0x75dcef,{emissive:0x054051,emissiveIntensity:.643,vertexColors:true});
   n.panel(0,2.235,0,6.81,1.102,2.721,0x234554,twoTone,.115);
   n.panel(0,2.789,0,6.88,.153,2.761,0xd1ad77,ipe,.035);
   n.panel(0,4.22,-1.211,6.631,2.802,.083,0x0f5661,water);
   n.panel(0,4.18,1.279,6.664,2.731,.027,0x75ecee,softGlass);
   n.panel(0,2.885,0,6.627,.143,2.515,0xd5c59d,travertine);
   for(let s of [-1,1]){
    n.panel(s*3.338,4.18,0,.031,2.725,2.582,0x8be7ed,softGlass);
    for(let j of [-1,1])n.pole([s*3.337,2.78,j*1.275],[s*3.337,5.647,j*1.275],.058,alum,brushed,9)
   }
   n.panel(0,5.618,0,6.872,.242,2.76,deep,twoTone,.058);
   n.panel(0,5.466,0,6.64,.031,2.483,0x8cebea,luminous);
   for(let i=0;i<52;i++){
     const u=between(-3.13,3.13),v=between(-1.01,.937),r=between(.087,.233);
     n.primitive(bushG,u,2.99,v,r*1.241,r,r,random()<.5?0x696662:0x877762,frameMat,[.2,random()*PI,.179])
   }
   const shades=[0xdd8159,0xe59f50,0xb585ae,0x67b3ac,0xc96f56];
   function branch(x,y,z,angle,len,c,level){
      let end=[x+len*cos(angle),y+len*sin(angle),z+len*.22*sin(4.311*angle)];
      n.pole([x,y,z],end,.014+.013*level,c,plain,5);
      if(level>0)for(let k of [-1,1])branch(...end,clamp(angle+between(.31,.777)*k,.137,3.04),len*.733,c,level-1);
      else n.bulb(...end,.026,.036,.029,0xffdca1,plain)
   }
   for(let i=0;i<13;i++)branch(between(-2.569,2.569),2.98,between(-.843,.63),between(1.22,1.79),between(.139,.396),shades[i%5],3);
   n.end();
   bodyAt(x,z,6.855,2.767,1.64,5.76,'glass');
   const swimmers=[],species=[];
   for(let j=0;j<3;j++){
    const g=group('近礁游鱼',host),f=model(g,false);
    const tint=[0xf8b03d,0xc1ccbe,0x5cd0cc][j],rim=[0x784332,0x364a4a,0x175075][j];
    f.bulb(0,0,0,.213,.101,.053,tint,plain);
    f.bulb(-.191,0,0,.061,.106,.012,tint,plain,[0,0,.07]);
    f.bulb(-.03,.089,0,.094,.049,.011,rim,plain,[0,0,-.083]);
    for(let k of [-1,1]){
      f.bulb(.137,.029,k*.036,.014,.014,.005,black,plain);
      f.bulb(-.012,-.031,k*.057,.056,.027,.016,rim,plain,[0,0,.18])
    }
    f.end();g.visible=false;species.push(g)
   }
   for(let j=0;j<16;j++){
     let g=species[j%3].clone();g.scale.setScalar(between(.561,1.261));host.add(g);g.visible=true;
     swimmers.push({g,start:random()*TAU,speed:between(.273,.637),depth:between(-.201,.829),height:between(3.474,5.136),scale:between(1.647,2.819)})
   }
   Trips.handlers.push(t=>{
     if(!detail.visible)return;
     for(let {g,start,speed,depth,height,scale} of swimmers){
       let a=speed*t+start;
       g.position.set(scale*sin(a),height+.134*cos(a*2.58),depth+.239*cos(a));
       g.rotation.set(0,Math.atan2(.239*sin(a),scale*cos(a))+.127*sin(12*t+start),.11*sin(a*3.189),'YXZ')
     }
   });
   plaque(host,0,2.27,1.371,'近 礁 群 落','R E E F   W I N D O W',2.284)
 }
 const labX=-28,labZ=-860;
 let echoScreen;
 function lab(){
  const g=group('海洋自然站',sea,labX,0,labZ);
  const space=far('潮汐展厅',g,713,labX,4,labZ),detail=far('自然观察展项',g,126,labX,4,labZ);
  const m=model(space),n=model(detail),y=pierTop;
  m.panel(0,y-.209,0,33.421,.337,24.002,0x685941,frameMat);
  m.panel(0,y-.038,0,33.472,.076,24.01,0xe4dac0,travertine);
  floor(0,0,33.461,24.019,y,.382);
  for(let k of [-1,1]){
    m.panel(k*13.782,y+.022,0,4.843,.048,23.846,0xc09c70,ipe);
    m.panel(k*11.34,y+.033,0,.106,.064,23.951,brass,brushed);
    for(let j=0;j<5;j++){
      let x=k*13.731,z=-9.214+4.602*j;
      m.pole([x,1.61,z],[x,8.025,z],.144,deep,brushed,9);
      m.disc(x,2.059,z,.253,.754,0x917453,ipe,9);
      m.disc(x,2.49,z,.264,.118,brass,brushed,9);
      bodyAt(x,z,.446,.447,1.653,8.461,'post');
      n.pole([x,5.387,z],[x+k*1.832,7.968,z],.128,white,twoTone,9);
      n.pole([x,5.831,z],[x-k*1.92,8.779,z],.146,white,twoTone,9);
      n.pole([x,6.181,z],[x-k*4.954,9.602,z],.138,white,twoTone,9)
    }
    for(let j=-6;j<=6;j++){
      let u=14.63*k,v=j*1.396;
      m.panel(u,4.378,v,.052,5.378,1.378,0x73b5c7,shadedGlass);
      m.panel(u+.04*k,4.342,v+.69,.123,5.31,.072,0x487b80,twoTone);
      n.panel(u+.067*k,3.207,v,.061,.066,1.388,white,plain)
    }
    bodyAt(14.63*k,0,.137,18.153,1.641,7.08,'glass');
    m.panel(14.63*k,7.33,0,.19,.453,18.366,deep,twoTone);
    m.panel(k*9.938,3.056,10.432,7.669,2.751,.616,0xbf976d,oak);
    bodyAt(k*9.938,10.432,7.669,.641,1.64,4.503);
    for(let i=0;i<20;i++){
      m.panel(k*(6.931+i*.321),5.892,10.45,.094,3.098,.316,0x9b794e,ipe)
    }
    m.panel(k*10.166,4.437,10.451,6.57,.176,.703,0x976739,ipe);
    plaque(detail,k*9.951,3.31,10.776,k<0?'01  水听器实验室':'02  北岬观鲸',
       k<0?'A C O U S T I C   L A B':'W H A L E   W A T C H',4.142,0,{bg:'#185965',rim:'#d7bd8b'});
    n.panel(k*9.9,2.11,11.385,7.667,.867,1.052,0x8e9c8e,travertine);
    bodyAt(k*9.9,11.385,7.667,1.055,y-.107,2.615,'pot');
    for(let i=0;i<11;i++){
      const x=k*(6.544+.672*i);
      for(let j of [-1,1])n.bulb(x,2.839,11.381+j*.19,.307,.59,.181,i%3?0x3f7050:0x65833b,plain,[j*.562,i*.867,.218*i]);
      if(!(i%2))n.bulb(x,3.175,11.361,.111,.211,.091,0xeb9576,plain)
    }
    m.panel(k*10.841,4.129,-10.313,5.902,4.905,.184,deep,twoTone);
    bodyAt(k*10.841,-10.313,5.927,.197,1.618,6.612);
    m.panel(k*12.163,4.118,-4.207,2.613,4.873,.19,teal,twoTone);
    bodyAt(k*12.163,-4.207,2.641,.205,1.631,6.59);
    for(let j of [-1,1])seat(n,k*12.226,2.326+j*2.349,y,k);
    for(let i=0;i<4;i++){
      let v=(i-1.5)*4.606;
      for(let u of [6.88,11.464]){
        let x=k*u;
        n.pole([x,6.823,v],[x,9.951,v],.013,brass,brushed,6);
        n.disc(x,6.749,v,.286,.14,deep,brushed,12);
        n.disc(x,6.653,v,.236,.052,white,night,12)
      }
    }
    for(let j=0;j<12;j++){
      const u=6.041+.476*j;
      n.panel(k*u,4.151,-10.162,.219,4.846,.734,0xc9a467,oak)
    }
    n.panel(k*10.91,4.153,-9.741,4.995,1.691,.237,teal,twoTone);
    plaque(detail,k*10.91,4.153,-9.607,k<0?'北海峡 · 近礁鱼群':'亲海课堂 · 鲸歌',
      k<0?'S W A L L O W   C A Y     •     R E E F':'F I E L D   S C H O O L     •     W H A L E',4.831)
  }
  shell(m,n,0,34.799,23.2,7.58,3.48,0xf1f3e6);
  for(let k of [-1,1]){
    m.panel(0,6.785,11.643*k,7.594,1.992,.163,teal,twoTone);
    bodyAt(0,11.643*k,7.609,.197,5.779,7.801,'pendant');
    n.panel(0,5.78,11.637*k,7.58,.054,.196,brass,brushed);
    plaque(detail,0,6.785,11.739*k,k>0?'燕尾洲 · 海洋自然站':'燕尾洲码头　↑',
      k>0?'S W A L L O W   C A Y    /    F I E L D   H A L L':'S O U T H   P I E R    /    7 2   M',7.227,k>0?0:PI);
    plaque(detail,0,6.785,11.538*k,k>0?'燕尾洲码头　↑':'北岬灯塔　↑',
      k>0?'S O U T H   P I E R':'W H A L E   W A T C H     /     2 2 0   M',7.225,k>0?PI:0);
    for(let a of [-1,1])m.pole([a*2.487,7.31,11.643*k],[a*2.487,10.911,11.643*k],.048,brass,brushed,8)
  }
  skeleton(detail);
  tank(detail,-8.021,-4.715);
  // Paired research benches on the other side, with field optics, sample
  // jars and a small backlit map of the transect.
  const X=8.277;
  for(let k of [-1,1]){
    n.panel(X,2.184,-3.156+2.155*k,6.04,1.019,1.463,teal,twoTone,.047);
    n.panel(X,2.741,-3.156+2.155*k,6.151,.146,1.566,0xd9c8a8,oak,.036);
    bodyAt(X,-3.156+2.155*k,6.161,1.561,1.68,2.87);
    for(let j=-2;j<=2;j++){
      n.panel(X+j*1.146,2.184,-2.377+2.155*k,1.098,.916,.055,0x387678);
      n.panel(X+j*1.146,2.474,-2.339+2.155*k,.331,.046,.055,brass,brushed)
    }
  }
  for(let i=0;i<7;i++){
    let x=6.961+.581*i,z=-5.544+.221*sin(2.441*i);
    n.disc(x,3.198,z,.208,.729,0xa6e7db,softGlass,18);
    n.disc(x,3.557,z,.216,.077,deep,twoTone,18);
    n.disc(x,3.123,z,.192,.578,0x70cfbe,windowPane,18);
    for(let j=0;j<4;j++){
     n.primitive(bushG,x+between(-.06,.06),2.971+.076*j,z,.106,.111,.073,j%2?0x835b41:0xd58850,frameMat,[between(0,PI),.237,.534])
    }
  }
  for(let j=0;j<3;j++){
   let u=6.322+1.823*j,v=-1.121;
   n.panel(u,2.867,v,.592,.11,.641,white,twoTone,.041);
   n.pipe([[u,2.909,v-.243],[u,3.347,v-.41],[u,3.572,v-.212],[u,3.612,v+.041]],.061,teal,twoTone,8,13);
   n.disc(u,3.166,v,.239,.036,black,plain,18);
   n.pole([u,3.349,v+.053],[u,3.778,v+.051],.111,white,twoTone,12);
   n.pole([u,3.699,v+.036],[u,3.912,v+.263],.062,deep,brushed,9);
   n.pole([u,3.87,v+.219],[u,3.973,v+.324],.076,black,plain,9);
   bodyAt(u,v,.584,.816,2.798,3.991,'equipment')
  }
  // Main sonar desk. The chart is a live texture on a real display.
  const z=-2.18;
  m.panel(0,2.181,z,5.33,.99,1.128,deep,twoTone,.084);
  m.panel(0,2.733,z+.311,5.627,.151,1.965,wood,oak,.057);
  m.panel(0,3.89,z,4.691,2.503,.214,black,twoTone,.071);
  bodyAt(0,z+.311,5.64,1.987,1.67,2.829);
  bodyAt(0,z,4.708,.234,2.636,5.162);
  n.panel(0,5.092,z+.093,4.477,.044,.035,brass,brushed);
  n.panel(0,2.202,z+.564,4.614,.681,.087,brass,brushed);
  plaque(detail,0,2.202,z+.619,'海峡水听器  /  三组回波','H Y D R O P H O N E     •     0 1',2.527);
  for(let k of [-1,1]){
    n.disc(k*1.883,2.913,z+.812,.199,.192,deep,brushed,22);
    n.disc(k*1.883,3.012,z+.812,.186,.044,alum,brushed,22);
    n.disc(k*1.883,3.037,z+.812,.149,.028,teal,twoTone,22);
    n.panel(k*1.883,3.053,z+.733,.025,.01,.119,white,luminous);
    for(let i=0;i<17;i++){
      const a=i*PI/12+.82*PI;
      n.disc(k*1.883+.267*cos(a),2.818,z+.812+.267*sin(a),.012,.011,white,luminous,6)
    }
  }
  for(let i=0;i<14;i++)n.panel((i-6.5)*.161,2.839,z+.859,.126,.058,.178,i%3?teal:white,twoTone,.017);
  const notes=canvasTexture(896,440,(q,w,h)=>{
    q.fillStyle='#123d45';q.fillRect(0,0,w,h);
    q.fillStyle='#d8b77e';q.font='600 22px Georgia';q.fillText('FIELD NOTES     /    OBSERVATION DECK',39,49);
    q.fillStyle='#f7eccf';q.font='600 50px "PingFang SC",sans-serif';q.fillText('北岬观鲸手记',38,119);
    q.font='500 26px "PingFang SC",sans-serif';q.fillStyle='#bae8dd';q.fillText('从灯塔看海，试着拍到这三种动作。',39,169);
    for(let j=0;j<3;j++){
      let x=45+j*282;q.strokeStyle='#76c5bf';q.lineWidth=5;q.lineCap='round';
      q.beginPath();q.moveTo(x,316);q.lineTo(x+231,316);q.stroke();
      q.beginPath();
      if(!j){
       q.moveTo(x+30,310);q.quadraticCurveTo(x+111,272,x+192,310);
       q.moveTo(x+135,275);q.quadraticCurveTo(x+136,228,x+98,225);
       q.moveTo(x+139,273);q.quadraticCurveTo(x+157,222,x+181,239)
      }else if(j===1){
       q.moveTo(x+53,310);q.quadraticCurveTo(x+98,207,x+177,215);q.quadraticCurveTo(x+151,268,x+64,310);
       q.moveTo(x+138,259);q.lineTo(x+118,293)
      }else{
       q.moveTo(x+114,310);q.bezierCurveTo(x+113,275,x+54,286,x+33,219);
       q.quadraticCurveTo(x+86,254,x+114,238);q.quadraticCurveTo(x+153,256,x+201,219);q.bezierCurveTo(x+177,279,x+117,275,x+114,310)
      }q.stroke();q.fillStyle='#f2dbb0';q.font='600 30px "PingFang SC",sans-serif';
      q.fillText(['喷  气','鲸  跃','尾  鳍'][j],x+72,381)
    }
  },'北岬观鲸图谱');
  printOn(detail,notes,0,3.922,z-.127,4.506,2.216,PI);
  m.end();n.end();
  echoScreen=printOn(detail,echoMap,0,3.923,z+.117,4.489,2.226);
 }
 const echoMap=canvasTexture(1120,556,()=>{},'海洋自然站 · 方位图');
 localFrame(lab,labX,labZ,0);
 const frequencies=[
   {a:-33,r:75,name:'浅礁碎浪',desc:'近岸的水花，瞬时的杂波。'},
   {a:27,r:122,name:'海豚群',desc:'连续的小脉冲来自海峡东侧。'},
   {a:-11,r:172,name:'座头鲸',desc:'沿北岬的方向找到低频声迹。'}
 ];
 // A fictional passive-array exercise. All marks, including touch picks,
 // are mapped to the same polar coordinates on the 3-D console.
 const sx=353,sy=501;
 function sweep(a,r){
    return [sx+1.901*r*sin(a*rad),sy-1.901*r*cos(a*rad)]
 }
 function paintChart(s){
    const ctx=echoMap.image.getContext('2d'),w=1120,h=556;
    const t=s?.t??0,index=s?.index??0,target=frequencies[min(index,2)];
    const aim=sweep(s?.a||0,s?.r??89);
    const ok=s?.done||s?.hit,ink=ok?'#ffcc79':'#77f6d2';
    ctx.fillStyle='#0d3840';ctx.fillRect(0,0,w,h);
    const bg=ctx.createLinearGradient(15,0,w,400);bg.addColorStop(0,'#112e3a');bg.addColorStop(1,'#133947');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#84c4c4';ctx.font='bold 21px Georgia';ctx.fillText('SWALLOW   /   FIELD  01',31,41);
    ctx.fillStyle='#83cbbd';ctx.font='500 23px "PingFang SC",sans-serif';ctx.fillText('方位扫描',569,41);
    ctx.fillStyle='#b4fff2';ctx.font='600 25px "PingFang SC",sans-serif';ctx.fillText('海峡水听器',727,49);
    ctx.fillStyle='#326275';ctx.fillRect(27,62,1068,2);
    ctx.strokeStyle='#29606b';ctx.lineWidth=1;
    for(let j=0;j<30;j++){ctx.beginPath();ctx.moveTo(30+22*j,77);ctx.lineTo(30+22*j,515);ctx.stroke()}
    for(let j=0;j<20;j++){ctx.beginPath();ctx.moveTo(30,79+j*22);ctx.lineTo(682,79+j*22);ctx.stroke()}
    for(let j=1;j<=5;j++){
      ctx.beginPath();ctx.strokeStyle='#4a858d';ctx.lineWidth=j===5?2:1;
      ctx.arc(sx,sy,1.901*j*40,-PI*.812,-PI*.188);ctx.stroke()
    }
    for(let a=-54;a<=54;a+=18){
      const q=sweep(a,200),l=sweep(a,213);ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(...q);ctx.stroke();
      ctx.fillStyle='#71a9b4';ctx.font='500 15px monospace';ctx.fillText(a+'°',l[0]-10,l[1])
    }
    for(let j=0;j<103;j++){
     const q=sweep(51*sin(j*348.146),49+132*abs(cos(j*6.488)));
     ctx.fillStyle='rgba(88,205,185,.34)';ctx.fillRect(...q,2,2)
    }
    if(!s?.done){
     const a=-49+98*((t*.44)%1),pt=sweep(a,200);
     let fan=ctx.createLinearGradient(sx,sy,pt[0],pt[1]);fan.addColorStop(0,'#48ecc900');fan.addColorStop(1,'#46cfb537');
     ctx.fillStyle=fan;ctx.beginPath();ctx.moveTo(sx,sy);ctx.arc(sx,sy,380,(a-99)*rad,(a-90)*rad);ctx.fill()
    }
    for(let j=0;j<=min(2,index);j++){
      let q=sweep(frequencies[j].a,frequencies[j].r),last=j===index;
      ctx.fillStyle=last?'#ffc46a':'#70bfad';ctx.beginPath();ctx.arc(...q,last?8:5,0,TAU);ctx.fill();
      if(last){
       ctx.strokeStyle='#efbc6b';ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(...q,16+6*sin(4*t),0,TAU);ctx.stroke()
      }
    }
    ctx.lineWidth=2;ctx.strokeStyle=ink;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(...aim);ctx.stroke();
    ctx.beginPath();ctx.arc(...aim,11,0,TAU);ctx.stroke();
    for(let k of [-1,1]){
     ctx.beginPath();ctx.moveTo(aim[0]+24*k,aim[1]);ctx.lineTo(aim[0]+5*k,aim[1]);ctx.stroke();
     ctx.beginPath();ctx.moveTo(aim[0],aim[1]+24*k);ctx.lineTo(aim[0],aim[1]+5*k);ctx.stroke()
    }
    ctx.fillStyle='#10303c';ctx.fillRect(701,91,397,414);
    ctx.fillStyle='#e9c284';ctx.font='500 19px Georgia';ctx.fillText('N O R T H     /     0'+min(index+1,3),732,132);
    ctx.font='600 41px "PingFang SC",sans-serif';ctx.fillStyle='#fff2ce';ctx.fillText(s?.done?'信号已归档':target.name,727,191);
    ctx.font='500 22px "PingFang SC",sans-serif';ctx.fillStyle='#95cbbb';ctx.fillText(target.desc,728,235,337);
    ctx.strokeStyle='#345d64';ctx.beginPath();ctx.moveTo(731,313);ctx.lineTo(1070,313);ctx.stroke();
    ctx.beginPath();ctx.strokeStyle=ink;ctx.lineWidth=2;
    for(let j=0;j<=346;j++){
      const a=.096*j-.86*t,f=Math.exp(-1.8*sin(1.9*a)**2);
      const y=index===0?sin(a*13.72+cos(52*a))*.391:index===1?sin(a*16)*f:sin(3*a+.36*sin(9*a))*.8;
      ctx.lineTo(731+j,313+y*(s?.hit?42:24))
    }
    ctx.stroke();ctx.fillStyle='#ffe1a0';ctx.font='600 29px monospace';
    ctx.fillText(Math.round(s?.a||0)+'°     /     '+Math.round(s?.r??89)+' m',731,394);
    ctx.font='500 25px "PingFang SC",sans-serif';ctx.fillStyle=ink;
    ctx.fillText(s?.done?'北岬灯塔　↑':ok?'已锁定 · 确认记录':s?'触碰图中金色信号':'体验 · 靠近后互动',731,462);
    ctx.fillStyle='#49878d';ctx.fillRect(28,529,1066,4);
    ctx.fillStyle='#ffe1a0';ctx.fillRect(28,529,1066*index/3,4);echoMap.needsUpdate=true
 }
 paintChart();
 function hydrophone(){
   const s={kind:'cayEcho',title:'海洋自然站 · 寻找声源',a:0,r:89,index:0,done:false,hit:false,pad:true,exit:'harborLab'};
   const sensor=new T.Raycaster(),uv=new T.Vector2();
   const target=()=>frequencies[min(2,s.index)];
   let last=-1;
   const aim=(a,r)=>{
     if(s.done)return;
     s.a=clamp(a,-55,55);s.r=clamp(r,27,200);
     s.hit=hypot(...sweep(s.a,s.r).map((x,i)=>x-sweep(target().a,target().r)[i]))<22.5
   };
   function record(){
     if(!s.hit){toast('将青色准星移到脉动的金色回波。',2.17);return}
     chime();s.index++;
     if(s.index===3){
       s.done=true;Trips.book.cayEcho=true;Trips.store();
       Trips.panel([['KeyQ','回到展厅',()=>Trips.leave(true)],['KeyF','留存记录',()=>Trips.snapshot('海峡回波 · 水听器')],['KeyE','到北岬观鲸',()=>{Trips.leave(true);Trips.play('harborWatch')},'main']])
     }else aim(s.a,s.r);
     paintChart(s)
   }
   s.buttons=[['KeyQ','提示',()=>toast('方位 '+target().a+'° · 距离 '+target().r+' 米',2.5)],['KeyE','记录回波',record,'main']];
   s.spin=(x,y)=>aim(s.a+x*81,s.r+y*136);
   s.tap=(x,y)=>{
     if(s.done)return;
     sensor.setFromCamera(uv.set(x,y),cam);
     const v=sensor.intersectObject(echoScreen,false)[0]?.uv;if(!v)return;
     const dx=v.x*1120-sx,dz=sy-(1-v.y)*556;
     if(dx<334)aim(Math.atan2(dx,dz)/rad,hypot(dx,dz)/1.901);else if(s.hit)record();
     paintChart(s)
   };
   s.tick=(dt,input)=>{
     if(s.done){Trips.status('3 / 3　海峡回波已就绪','北岬出现鲸迹。登上灯塔，可以拍下海面上的鲸尾。',1);return}
     if(input.h||input.v)aim(s.a+input.h*41*dt,s.r+input.v*82*dt);
     if(s.t-last>.07){paintChart(s);last=s.t}
     Trips.status(target().name+'　·　'+(s.index+1)+' / 3',
       s.hit?'已对准 · 记录这组回波':touchMode?'轻点金色回波，或用摇杆移动准星':'点击金色回波，或用 WASD 调整方位和距离',s.index/3)
   };
   s.lens=()=>{
     const ratio=innerWidth/innerHeight;
     const d=clamp(3.822/ratio,3.237,10);
     Trips.camera(labX,3.923,labZ-2.063+d,0,0,ratio<1?55:ratio<1.36?63:59)
   };
   s.enter=()=>s.tick(0,{h:0,v:0});s.free=()=>paintChart();
   return Trips.begin(s)
 }
 Trips.point('harborLab','海洋自然站',labX,pierTop,labZ+5.52,0,.14,'从三组回波中定位鲸迹，看看须鲸骨骼和礁鱼。',8.97);
 action(labX,pierTop,labZ+3.42,4.56,'调校海峡水听器',hydrophone,()=>abs(P.y-pierTop)<1.3,.56);
 Trips.shortcuts.harborLab=hydrophone;
 npc('ranger','阿澜 · 自然观察员',labX-5.941,labZ+4.579,1.54,.726,[
   ['抬头看，骨架从吻部一直延伸到尾柄。旁边的水听器能显示三组海峡回波。','harborLab'],
   ['北边的观景台可以看到鲸喷气、跃出水面和下潜。想拍照就用塔上的望远镜。','harborWatch'],
   ['回程沿木栈道往南。搭海燕号去游客中心，或者转去蓝莓岛西岸。','harborCay']
 ]);
 people[people.length-1].ground=diskShadow();
 // A working headland light. The fluted tower and raised gallery surround
 // an exterior glass lift, leaving the line of sight to the north unobstructed.
 const beaconX=-40,beaconZ=-1095,galleryY=20.68;
 const lightBase=group('北岬 · 海洋观察灯塔',sea,beaconX,0,beaconZ);
 const towerDetail=far('北岬灯塔 · 近景',lightBase,183,beaconX,15,beaconZ);
 const carriage=group('玻璃观景升降舱',lightBase,0,1.68,4.518);
 let rotor;
 const doorPairs=[];
 function ringFloor(x,z,r,y,h,n=36){
   for(let i=0;i<n;i++){
     let a=(i+.5)*TAU/n;
     floor(x+.5*r*sin(a),z+.5*r*cos(a),2*r*Math.tan(PI/n),r,y,h,a/rad)
   }
 }
 function tapercore(m,lo,hi,r1,r2,col,mat=travertine){
   const g=new T.CylinderGeometry(r2,r1,hi-lo,48);
   const a=g.attributes.position;
   for(let j=0;j<a.count;j++)if(a.getZ(j)>3.395)a.setZ(j,3.395);
   m.primitive(g,0,.5*(hi+lo),0,1,1,1,col,mat);g.dispose();
   for(let j=0;j<8;j++){
    const a=(j+.5)*PI/8,r=(r1+r2)*.5;
    bodyAt(0,0,.397*r,1.984*r,lo,hi,'tower',a/rad)
   }
 }
 function lighthouse(){
  const g=far('北岬灯塔 · 航标',lightBase,1359,beaconX,14,beaconZ),m=model(g),n=model(towerDetail);
  const y=pierTop,h=galleryY,carmine=0xc34f38;
  m.disc(0,1.493,0,10.128,.374,0xebddc5,travertine,56);
  ringFloor(0,0,10.128,y,.33,40);
  n.hoop(0,1.695,0,9.71,.043,brass,brushed,'y',64);
  for(let j=0;j<42;j++){
    const a=TAU*j/42;
    for(let r of [9.444,9.273])n.disc(r*sin(a),1.697,r*cos(a),.043,.022,brass,brushed,6)
  }
  const bands=[[1.68,4.361,0x717974],[2.144,4.075,0x997953],[2.511,3.704,white],
    [6.783,3.336,0xb94939],[9.418,3.112,white],[14.617,2.795,0xcb4e37],
    [16.966,2.588,white],[18.949,2.396,white],[20.421,2.396,white]];
  for(let j=1;j<bands.length;j++){
    const [lo,w,c]=bands[j-1],[hi,u]=bands[j];
    tapercore(m,lo,hi,w,u,c,j<3?frameMat:c===white?travertine:plain);
    if(u<3.41)m.hoop(0,hi,0,u+.027,.041,j<3?alum:brass,brushed,'y',48);
    else{
      const cut=Math.acos(3.385/u);
      const rim=Array.from({length:41},(_,k)=>[u*sin(L(cut,TAU-cut,k/40)),hi,u*cos(L(cut,TAU-cut,k/40))]);
      m.pipe(rim,.043,j<3?alum:brass,brushed,6,40)
    }
  }
  for(let j=0;j<16;j++){
    const a=TAU*(j+.5)/16,s=sin(a),c=cos(a);
    if(c<.837)n.pole([2.599*s,18.582,2.599*c],[6.767*s,20.232,6.767*c],.141,white,twoTone,8);
    if(c>.712)continue;
    for(let z of [1.873,7.421]){
     n.pole([s*z,1.699,c*z],[s*(z+.55),1.699,c*(z+.55)],.032,brass,brushed,6)
    }
    if(j%2===1)for(let [h1,r] of [[4.785,3.554],[11.527,3.047],[16.053,2.711]]){
      n.pole([(r-.23)*s,h1,(r-.23)*c],[r*s,h1,r*c],.449,brass,brushed,22);
      n.pole([r*s,h1,r*c],[(r+.04)*s,h1,(r+.04)*c],.337,0x194a58,twoTone,22);
      n.pole([(r+.05)*s,h1-.262,(r+.05)*c],[(r+.05)*s,h1+.262,(r+.05)*c],.026,alum,brushed,6);
      n.pole([(r+.05)*s-.259*c,h1,(r+.05)*c+.259*s],[(r+.05)*s+.259*c,h1,(r+.05)*c-.259*s],.026,alum,brushed,6)
    }
    if(!(j%3)){
      const r=8.41,u=r*s,v=r*c;
      n.disc(u,2.059,v,.196,.788,teal,twoTone,11);
      n.disc(u,2.549,v,.193,.219,glow,night,11);
      n.disc(u,2.707,v,.224,.126,deep,twoTone,11);
      bodyAt(u,v,.412,.411,y-.05,2.776,'post')
    }
  }
  const deckR=8.501;
  // The front part of the observation deck has a real cutout for the lift.
  for(let j=0;j<64;j++){
   const a=TAU*j/64,b=TAU*(j+1)/64;
   const inner=t=>cos(t)>.953?max(3.471,min(6.38,1.437/max(.001,abs(sin(t))))):2.172;
   const ring=(a,r,y)=>[sin(a)*r,y,cos(a)*r],A=inner(a),B=inner(b);
   m.face(ring(a,A,h),ring(a,deckR,h),ring(b,deckR,h),ring(b,B,h),0xcc9971,ipe);
   m.face(ring(a,A,h-.471),ring(b,B,h-.471),ring(b,deckR,h-.471),ring(a,deckR,h-.471),0xd3d8cb,plain);
   m.face(ring(a,deckR,h),ring(a,deckR,h-.471),ring(b,deckR,h-.471),ring(b,deckR,h),white,twoTone);
   const angle=(a+b)*.5,from=min(A,B),r=.5*(from+deckR);
   floor(sin(angle)*r,cos(angle)*r,.844,deckR-from,h,.463,angle/rad);
   const u=sin(a)*(deckR-.128),v=cos(a)*(deckR-.128);
   n.pole([u,h-.027,v],[u,h+1.186,v],.036,deep,brushed,8);
   const edge=ring(b,deckR-.128,h),start=ring(a,deckR-.128,h);
   railBody([u,v],[edge[0],edge[2]],.105,h-.066,h+1.194);
   n.face(start,edge,ring(b,deckR-.128,h+1.134),[u,h+1.134,v],0x9dddde,windowPane)
  }
  m.hoop(0,h-.417,0,8.461,.102,teal,twoTone,'y',72);
  m.hoop(0,h+1.176,0,8.371,.054,brass,brushed,'y',72);
  m.hoop(0,h+1.107,0,8.365,.022,glow,night,'y',72);
  tapercore(m,h,h+3.627,2.655,2.556,white);
  for(let j=0;j<16;j++){
   let a=j*TAU/16,x=2.654*sin(a),z=2.654*cos(a);
   n.pole([x,h+.171,z],[x,h+3.626,z],.092,0x996741,ipe,8)
  }
  m.disc(0,h+3.774,0,3.188,.347,deep,brushed,48);
  m.hoop(0,h+3.793,0,3.176,.068,brass,brushed,'y',64);
  const lensY=h+5.713;
  m.disc(0,lensY,0,2.417,3.536,0x80b4bf,windowPane,28);
  m.disc(0,lensY,0,.391,3.696,alum,brushed,16);
  for(let j=0;j<12;j++){
   const a=TAU*j/12,x=2.435*sin(a),z=2.435*cos(a);
   m.pole([x,lensY-1.822,z],[x,lensY+1.811,z],.073,deep,twoTone,7)
  }
  for(let j=-7;j<=7;j++){
   const r=.671+.46*cos(.178*j);
   m.disc(0,lensY+j*.181,0,r,.188,j%2?white:0xffd6a1,night,24)
  }
  m.disc(0,lensY+1.847,0,2.971,.283,deep,twoTone,40);
  tapercore(m,lensY+1.954,lensY+3.65,2.973,.234,carmine,plain);
  m.hoop(0,lensY+2.008,0,2.917,.074,brass,brushed,'y',48);
  m.pole([0,lensY+3.593,0],[0,lensY+5.716,0],.078,brass,brushed,8);
  m.bulb(0,lensY+5.749,0,.139,.153,.139,0xff9780,luminous);
  bodyAt(0,0,5.153,5.153,h+3.611,lensY+3.705,'beacon');
  canopyAt(beaconX,beaconZ,2.737,lensY+1.614,lensY+5.97);
  // Fine numerical azimuth scale and the two binocular eyepieces.
  for(let j=-24;j<=24;j++){
    const a=j*PI/56;
    n.pole([sin(a)*6.734,h+.018,-cos(a)*6.734],[sin(a)*(6.866+(j%6===0?.227:0)),h+.018,-cos(a)*(6.866+(j%6===0?.227:0))],.019,brass,brushed,5)
  }
  for(let k of [-1,1]){
    const x=k*1.248,z=-7.039;
    n.disc(x,h+.057,z,.361,.119,deep,brushed,18);
    n.disc(x,h+.701,z,.099,1.377,teal,twoTone,12);
    n.disc(x,h+.936,z,.154,.068,brass,brushed,12);
    n.panel(x,h+1.407,z,.517,.259,.379,0x234942,twoTone,.081);
    for(let s of [-1,1]){
       const u=x+.112*s;
       n.pole([u,h+1.438,z+.152],[u,h+1.497,z-.358],.117,brass,brushed,14);
       n.pole([u,h+1.493,z-.355],[u,h+1.501,z-.417],.125,black,plain,14);
       n.pole([u,h+1.502,z-.414],[u,h+1.505,z-.423],.091,teal,twoTone,14);
       n.pole([u,h+1.43,z+.137],[u,h+1.419,z+.282],.065,black,plain,12);
       n.pole([u,h+1.419,z+.281],[u,h+1.419,z+.296],.047,0x577987,twoTone,12)
    }
    bodyAt(x,z,.611,.72,h-.051,h+1.628,'equipment')
  }
  // Externally glazed lift, sliding landing doors and tactile thresholds.
  for(let k of [-1,1]){
    m.panel(1.448*k,11.903,4.716,.071,22.481,2.893,0xbce0de,windowPane);
    for(let j of [-1,1])m.panel(1.474*k,11.997,4.721+1.459*j,.188,22.854,.194,deep,twoTone);
    n.panel(1.453*k,11.993,4.407,.105,22.74,.137,brass,brushed);
    n.panel(1.453*k,11.993,4.737,.107,22.724,.08,glow,night)
  }
  m.panel(0,12.528,6.154,2.828,16.127,.061,0x8dc0bc,windowPane);
  bodyAt(0,4.896,2.957,2.843,1.614,23.632,'lift');
  for(let j=0;j<=7;j++){
    const Y=4.65+j*2.254;
    n.panel(0,Y,6.171,2.933,.07,.099,brass,brushed);
    for(let k of [-1,1])n.panel(k*1.471,Y,4.681,.139,.105,2.926,brass,brushed)
  }
  for(let high of [0,1]){
    const Y=high?h:y;
    m.panel(0,Y+2.811,5.34,3.309,.486,2.09,deep,twoTone,.041);
    bodyAt(0,5.34,3.329,2.092,Y+2.567,Y+3.114,'roof');
    plaque(towerDetail,0,Y+2.831,6.409,high?'下 行　/　步道':'北岬观鲸台',high?'G  /  C O A S T   T R A I L':'L I F T     ↑    2 1  M',2.011);
    for(let k of [-1,1]){
      let door=group('滑移门',towerDetail,.704*k,Y,6.236);
      const q=model(door,false);
      q.panel(0,1.266,0,1.378,2.524,.074,0x82bcc4,frosted);
      q.panel(-.704*k,1.273,0,.064,2.546,.104,deep,twoTone);
      q.panel(0,.91,.057,1.409,.084,.036,brass,brushed);
      q.panel(0,.785,.057,1.409,.029,.036,brass,brushed);
      q.end();doorPairs.push({door,k,high});
      n.panel(1.476*k,Y+1.285,6.312,.267,2.576,.087,0xd3bb85,brushed);
      n.panel(1.478*k,Y+1.325,6.391,.157,.316,.079,black,plain);
      n.bulb(1.476*k,Y+1.357,6.432,.041,.049,.029,0x8bf4c4,luminous)
    }
    for(let j=-3;j<=3;j++)n.disc(j*.192,Y+.028,6.621,.039,.017,0xeac992,brushed,7)
  }
  const cabin=model(carriage,false);
  cabin.panel(0,-.066,.367,2.759,.177,2.523,0xc9b08e,ipe);
  cabin.panel(0,2.535,.389,2.781,.139,2.564,white,twoTone);
  cabin.panel(0,2.454,.351,1.926,.055,1.592,white,night);
  for(let k of [-1,1]){
   cabin.panel(k*1.338,1.22,.38,.074,2.424,2.431,0x91cdcc,windowPane);
   cabin.panel(k*1.191,.948,.357,.066,.073,2.376,brass,brushed);
   for(let j of [-1,1])cabin.pole([1.328*k,0,.375+1.207*j],[1.328*k,2.439,.375+1.207*j],.047,deep,brushed,8)
  }
  for(let k of [-1,1])for(let j of [-1,1]){
   cabin.pole([k*1.198,.948,.357+j*.911],[k*1.353,.948,.357+j*.911],.022,black,brushed,6)
  }
  cabin.panel(0,1.273,-.846,2.6,2.551,.052,0x225261,twoTone);
  cabin.panel(0,1.488,-.773,2.121,1.51,.075,brass,brushed,.034);
  cabin.panel(0,1.486,-.721,2.052,1.439,.056,deep,twoTone,.026);
  plaque(carriage,0,1.814,-.689,'北岬灯塔','N O R T H     L I G H T',1.874);
  plaque(carriage,0,1.216,-.689,'环廊　·　观鲸台','W H A L E    W A T C H',1.791);
  for(let k of [-1,1]){
   cabin.panel(1.182*k,1.43,-.729,.101,.958,.072,0x434941,brushed);
   for(let j=0;j<3;j++)cabin.pole([k*1.181,1.247+j*.169,-.693],[k*1.181,1.247+j*.169,-.667],.031,j===1?glow:alum,j===1?night:brushed,10)
  }
  cabin.end();carriage.visible=false;
  m.end();n.end();
  rotor=group('旋转标灯',lightBase,0,lensY,0);
  const lens=new T.CylinderGeometry(1.132,4.91,74,16,1,true).rotateZ(PI*.5).translate(-38,0,0);
  const beam=draw(rotor,lens,new T.ShaderMaterial({
    uniforms:{night:nightMix},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`varying float lengthA;varying float rimA;
      void main(){
       vec4 pt=modelViewMatrix*vec4(position,1.);
       lengthA=clamp((-position.x-1.)/74.,0.,1.);
       rimA=abs(dot(normalize(normalMatrix*normal),normalize(pt.xyz)));
       gl_Position=projectionMatrix*pt;
      }`,
    fragmentShader:`uniform float night; varying float lengthA;varying float rimA;
      void main(){
       float f=pow(1.-lengthA,2.55)*smoothstep(.01,.21,rimA);
       gl_FragColor=vec4(1.,.834,.58,.094*f*night);
      }`
  }),'标灯薄雾',false);
  beam.renderOrder=3;
  Trips.handlers.push(()=>{
    rotor.visible=nightMix.value>.12&&abs(cam.position.z-beaconZ)<740;rotor.rotation.y=Trips.clock()*.57
  })
 }
 localFrame(lighthouse,beaconX,beaconZ,0);
 const lowerLanding={x:beaconX,y:pierTop,z:beaconZ+7.626,yaw:0,pitch:.047};
 const upperLanding={x:beaconX,y:galleryY,z:beaconZ+7.626,yaw:-1.176,pitch:-.059};
 function lighthouseLift(up=true){
   const from=up?lowerLanding:upperLanding,to=up?upperLanding:lowerLanding;
   const land=()=>{
      const safe=safeSite(to.x,to.z,to.y,false,2.72,state.peer);
      return {...to,...safe}
   };
   const s={kind:'cayLift',title:'北岬灯塔 · 玻璃观景梯',exit:from};
   const end=()=>{Trips.leave(true,land());chime();toast(up?'沿环廊到海侧的双筒望远镜。':'沿步道向南，返回海洋自然站。',2.583)};
   s.buttons=[['KeyE',up?'直接上楼':'直接下楼',end,'main']];
   s.enter=()=>{carriage.visible=true;s.tick(0,{h:0,v:0})};
   s.tick=(dt,input)=>{
     const u=clamp(s.t/8.63,0,1),walk=S(.059,.205,u)-S(.814,.946,u),rise=S(.246,.782,u);
     const enter=S(.0,.069,u)-S(.164,.24,u),exit=S(.777,.846,u)-S(.929,1,u);
     for(let {door,k,high} of doorPairs)door.position.x=k*(.704+1.331*(!!high===up?exit:enter));
     carriage.position.y=L(from.y,to.y,rise);
     P.x=beaconX;P.y=carriage.position.y;P.z=beaconZ+L(7.626,4.952,walk);
     P.yaw=PI*S(.186,.295,u)+s.pan;P.pitch=-.082+s.tilt;
     Trips.status((up?'上行':'下行')+'　·　'+P.y.toFixed(1)+' 米','玻璃观景梯 · 拖动环顾',u);
     if(u===1)end()
   };
   s.lens=()=>Trips.camera(P.x,P.y+1.63,P.z,P.yaw,P.pitch,72);
   s.free=()=>{carriage.visible=false;for(let {door,k} of doorPairs)door.position.x=k*.704};
   return Trips.begin(s)
 }
 Trips.point('harborLift','北岬灯塔',beaconX,pierTop,beaconZ+7.626,0,.08,'乘玻璃观景梯上环廊，观看海鸟和鲸群。',5.79);
 Trips.point('harborWatch','北岬观鲸台',beaconX,galleryY,beaconZ-5.534,0,-.156,'两架海用望远镜，寻找喷雾、鲸跃和下潜的鲸尾。',6.56);
 action(beaconX,pierTop,beaconZ+7.626,2.987,'乘梯到观鲸台',()=>lighthouseLift(true),()=>abs(P.y-pierTop)<1.015,.63);
 action(beaconX,galleryY,beaconZ+7.626,2.621,'乘梯下到步道',()=>lighthouseLift(false),()=>abs(P.y-galleryY)<1.05,.66);
 Trips.shortcuts.harborLift=()=>lighthouseLift(true);
 // Northern sound. The whale is a closed loft with a separate lower jaw,
 // pleats under the throat, scalloped pectoral fins and a divided fluke.
 const seaLife=group('北海峡 · 过境鲸群',sea);
 function whaleForm(){
   const o=group('座头鲸',seaLife),m=model(o,false);
   const skin=phong('湿润鲸皮',0xffffff,46,0x536065,{vertexColors:true});
   skin.userData.islandLight=true;
   skin.customProgramCacheKey=()=>'harbor-whale-epidermis';
   skin.onBeforeCompile=sh=>{
     sh.uniforms.whaleMottle={value:lut};
     sh.vertexShader='varying vec3 whaleP;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       whaleP=position;`);
     sh.fragmentShader='varying vec3 whaleP; uniform sampler2D whaleMottle;\n'+sh.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
       vec2 p=whaleP.xy+vec2(whaleP.z*.26,.47*whaleP.z);
       vec3 a=texture2D(whaleMottle,p*.63).rgb,b=texture2D(whaleMottle,p*2.32).rgb;
       vec3 pat=texture2D(whaleMottle,p*.097).rgb;
       float stain=smoothstep(.29,.74,pat.g*.54+a.r*.21+b.b*.25);
       float underside=smoothstep(-.42,.22,-whaleP.y+.37*(pat.r-.5))*smoothstep(-3.7,.7,whaleP.x);
       float theta=atan(whaleP.z,-whaleP.y+.069);
       float rib=smoothstep(-1.71,2.521,whaleP.x)*smoothstep(-.18,.53,-whaleP.y);
       float ridge=pow(abs(sin(21.*theta+.171*whaleP.x+.35*pat.r)),9.);
       diffuseColor.rgb*=.52+.476*stain+.339*a.r;
       diffuseColor.rgb+=vec3(.083,.071,.05)*underside;
       diffuseColor.rgb*=1.-.68*rib*ridge;
       float splash=smoothstep(.37,.69,pat.r*.53+a.g*.41+.06*b.r);
       float flukes=smoothstep(4.3,5.638,-whaleP.x)*smoothstep(.22,1.313,abs(whaleP.z));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.024,.044,.049),flukes*splash);
       float mark=smoothstep(.572,.71,a.g*.48+pat.b*.52);
       diffuseColor.rgb+=vec3(.147,.154,.14)*mark*(.21+splash*.85);
       float border=smoothstep(.004,.089,abs(stain-.441));
       diffuseColor.rgb+=vec3(.043,.04,.031)*(1.-border)*a.g;`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       normal=normalize(normal+.137*(a-.5)+.162*(b-.5));
       specularStrength=.24+.321*a.b+.108*pat.g;`)
      .replace('#include <opaque_fragment>',`
       float rim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
       outgoingLight+=vec3(.062,.089,.114)*rim;
       #include <opaque_fragment>`)
   };
   function surface(n,u,point,closed=false){
      const p=[],ix=[],c=[],ny=closed?u:u+1;
      for(let j=0;j<=n;j++)for(let i=0;i<ny;i++){
        const [x,y,z,q]=point(j/n,i/u);
        p.push(x,y,z);c.push(q.r,q.g,q.b);
        if(!j||i===0&&!closed)continue;
        const a=j*ny+i,b=j*ny+((i+ny-1)%ny);
        ix.push(a-ny,b-ny,b,a-ny,b,a)
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);
      g.computeVertexNormals();g.computeBoundingSphere();draw(o,g,skin,'鲸身',false);
      return g
   }
   const cross=[[-6.027,-.117,.124,.214],[-4.974,-.071,.319,.291],[-4.123,.006,.557,.473],
    [-3.181,.097,.742,.677],[-2.173,.14,.992,.98],[-1.12,.141,1.19,1.173],[.399,.124,1.314,1.318],
    [1.556,.061,1.319,1.389],[2.618,-.027,1.141,1.308],[3.406,-.014,1.087,1.194],[4.392,.021,.866,1.138],
    [5.237,.064,.687,.992],[5.796,.128,.435,.693],[6.078,.156,.023,.027]];
   const sample=(v,pos)=>{
     let t=clamp(v,0,1)*(cross.length-1),j=min(cross.length-2,Math.floor(t));
     let a=t-j,b=cross[max(0,j-1)][pos],c=cross[j][pos],d=cross[j+1][pos],e=cross[min(cross.length-1,j+2)][pos];
     return c+.5*a*(d-b+a*(2*b-5*c+4*d-e+a*(3*(c-d)-b+e)))
   };
   const dusk=color(0x14212c),slate=color(0x2b3e49),grey=color(0x657a7e),ivory=color(0xdce3d9);
   function field(v,t){
     const x=sample(v,0),a=TAU*t,X=cos(a),Z=sin(a);
     const folds=S(-1.96,1.586,x)*S(.131,-.468,X);
     const d=.028*cos(41*a+.147*x)*folds;
     const body=slate.clone().lerp(dusk,S(-.863,.878,X));
     const white=S(-.417,-.791,X+.164*(R8.noise(1.43*x,4.561*t)-.5))*S(-3.76,.75,x);
     body.lerp(ivory,white*.873).multiplyScalar(1.+d*8.81);
     return [x,sample(v,1)+(sample(v,2)+d)*X,(sample(v,3)+d)*Z,body]
   }
   surface(87,84,field,true);
   for(let s of [-1,1]){
    // Each flipper has its own articulated sweep and a pale scalloped edge.
    surface(25,14,(t,a)=>{
     const q=sin(t*PI)**.51,b=TAU*a,scallop=.107*sin(36.783*t)*q;
     const x=1.947-2.96*t+(q*.659+.176*(1-t))*cos(b)+scallop;
     const z=s*(1.009+3.627*t+.334*sin(PI*t));
     const y=-.236-1.183*t-.443*sin(PI*t)+(.17-.143*t)*sin(b);
     const top=S(.096,.636,t+.124*cos(36.161*t));
     return [x,y,z,grey.clone().lerp(ivory,top).multiplyScalar(.744+.179*sin(b)+.083*cos(34*t))]
    },true);
    // The central notch and recurved tips are actual cross-sections.
    surface(25,16,(t,a)=>{
      let b=TAU*a,width=.804*pow(max(0,1.-t**2.93),.68)+.037;
      const x=-5.589-1.552*t+.323*sin(t*PI)+width*cos(b)+.572*S(.223,0,t)*(1-cos(b))*.5+.072*sin(37.163*t)*S(.18,.572,t);
      const y=-.111+.322*t-.34*sin(PI*t)+(.188-.153*t)*sin(b);
      const z=s*3.151*t;
      const q=dusk.clone().lerp(grey,S(.31,-.491,sin(b))*.823);
      q.lerp(ivory,S(.212,.406,R8.noise(x*2.8,z*3.52))*S(.05,-.33,sin(b))*.533);
      return [x,y,z,q]
    },true);
    const points=[];
    for(let j=0;j<19;j++){
      const q=j/18,t=.563+.431*q,p=field(t,.5+s*(.219+.029*sin(q*PI)));
      points.push([p[0],p[1],p[2]*1.009])
    }
    m.pipe(points,.043,0x0f1d27,skin,7,26);
    m.bulb(2.105,-.174,1.365*s,.118,.061,.064,0x132533,skin);
    m.bulb(2.156,-.161,1.417*s,.041,.035,.031,0x080e16,twoTone);
    m.bulb(2.17,-.15,1.441*s,.012,.011,.009,0x92c3c9,twoTone);
    for(let j=0;j<37;j++){
      let f=.619+.337*random(),a=.5+s*between(.244,.448);
      let [x,y,z]=field(f,a),r=between(.038,.081);
      m.bulb(x,y,z,r,.8*r,r,j%3?0x5b6568:0x87918b,skin)
    }
    m.bulb(1.943,1.341,.101*s,.148,.026,.053,0x192933,skin,[0,.229*s,0])
   }
   // A swept dorsal fin on the posterior third of the back.
   surface(13,11,(t,a)=>[-2.606-.514*t+.219*sin(PI*t)+(.739-.727*t)*pow(1.018-t,.25)*cos(TAU*a),
      .873+.602*t,.159*(1.01-t)*sin(TAU*a),dusk],true);
   m.end();
   const parts=o.children.filter(x=>x.geometry).map(v=>{
      const p=v.geometry.attributes.position,n=v.geometry.attributes.normal;
      p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
      v.frustumCulled=false;
      return {p,n,P:p.array.slice(),N:n.array.slice()}
   });
   function wag(t,dive){
    for(let part of parts){
      const {p,n,P,N}=part;
      for(let j=0;j<P.length;j+=3){
        let x=P[j],y=P[j+1],z=P[j+2];
        let tail=clamp((-x-.781)/6.23,0,1),angle=t*2.49+x*.413;
        const pulse=.819*sin(angle)+dive*.321;
        const flap=(x> -3.6?max(0,abs(z)-1.173):0)*.191;
        const rise=tail*tail*pulse+flap*sin(t*1.548+z*.184);
        p.array[j+1]=y+rise;
        n.array[j]=N[j]-N[j+1]*tail*(.337*tail*cos(angle)-.321*pulse)
      }
      p.needsUpdate=n.needsUpdate=true
    }
   }
   return {o,wag}
 }
 const behemoth=whaleForm();
 function marineSpray(label,count,scale){
   const g=new T.BufferGeometry(),data=[];
   for(let i=0;i<count;i++)data.push(random(),random(),random());
   g.setAttribute('position',new T.Float32BufferAttribute(data,3));
   const material=new T.ShaderMaterial({
     uniforms:{stateW:{value:new T.Vector4()},dusk:nightMix},
     depthWrite:false,transparent:true,blending:T.NormalBlending,
     vertexShader:`
       uniform vec4 stateW;
       varying float alphaW;
       void main(){
        float t=fract(position.z+stateW.x*1.032);
        float angle=6.2831853*position.x;
        float density=stateW.y;
        float r=(.086+stateW.w*position.y)*t;
        float h=4.*t*(1.-t)*density*(.324+.676*position.y);
        vec3 v=vec3(r*cos(angle)+t*t*density*.36,h,r*sin(angle));
        vec4 clip=modelViewMatrix*vec4(v,1.);
        float size=(.019+.117*pow(fract(position.x*37.77),4.)+t*t*.117)*stateW.z;
        gl_PointSize=clamp(size/max(.2,-clip.z),1.,76.);
        gl_Position=projectionMatrix*clip;
        alphaW=(.24+.76*smoothstep(0.,.137,t))*(1.-smoothstep(.39,.997,t))*smoothstep(.0,.175,density);
       }`,
     fragmentShader:`varying float alphaW; uniform float dusk;
       void main(){
        float f=1.-smoothstep(.054,.485,length(gl_PointCoord-.5));
        gl_FragColor=vec4(mix(vec3(.948,.996,.993),vec3(.806,.732,.787),dusk),.67*f*alphaW);
       }`
   });
   const o=new T.Points(g,material);o.name=label;o.frustumCulled=false;o.renderOrder=6;seaLife.add(o);
   mirrorExcluded.push(material);
   return (x,y,z,t,strength,range)=>{
     o.visible=strength>.046;
     if(!o.visible)return;
     material.uniforms.stateW.value.set(t,strength,canv.height*scale/max(.09,Math.tan(.5*cam.fov*rad)),range);
     o.position.set(x,y,z)
   }
 }
 const spout=marineSpray('呼气水雾',2685,.834),crash=marineSpray('拍水飞沫',2597,.979);
 const launchMist=marineSpray('跃起飞沫',1689,.862),tailMist=marineSpray('尾鳍水滴',837,.503);
 function displacement(){
   const g=new T.PlaneGeometry(2,2).rotateX(-PI/2);
   const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{tW:{value:new T.Vector2()},wind:{value:lut},dark:nightMix},
    vertexShader:`varying vec2 pW;
     void main(){pW=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 pW;uniform sampler2D wind;uniform vec2 tW;uniform float dark;
     void main(){
      vec3 n=texture2D(wind,pW*.381+vec2(tW.y*.04,-tW.y*.014)).rgb;
      vec3 q=texture2D(wind,pW*.929+n.gr*.181-tW.y*.038).rgb;
      float r=length(pW+(n.rg-.5)*.31);
      float a=1.-smoothstep(.72,1.,r);
      float line=cos(21.*r-4.17*tW.y+n.r*18.71+q.g*12.)*.094;
      float foam=smoothstep(.439,.869,n.g*.619+.367*q.g+.124*n.r+line)*a;
      gl_FragColor=vec4(mix(vec3(.907,.998,.973),vec3(.58,.586,.731),dark),tW.x*foam*(.541+.41*q.r));
     }`
   });
   const o=draw(seaLife,g,m,'鲸迹涟漪',false);o.renderOrder=3;mirrorExcluded.push(m);
   return (x,z,t,w,d,strength)=>{
     o.position.set(x,.159,z);o.scale.set(w,1,d);o.visible=strength>.016;
     m.uniforms.tW.value.set(strength,t)
   }
 }
 const slick=displacement(),impact=displacement(),launchWash=displacement(),tailWash=displacement(),whalePeriod=33;
 const fieldNotes=['喷气','鲸跃','尾鳍'];
 const observer=new V(beaconX,22.451,beaconZ-8.59);
 function profile9(clock){
   const t=((clock%whalePeriod)+whalePeriod)%whalePeriod;
   const locX=q=>-94+4.564*q+3.72*Math.tanh((q-14.14)/1.612)-14.872*S(22,31.12,q);
   const x=locX(t),z=-1214-t*.371-20.662*S(20.67,28.662,t);
   let y=-9,roll=0,pitch=0,dive=0,spout=0,impact=0,code=-1;
   if(t<8.6){
     y=-4.815+4.132*S(.1,1.531,t)-4.45*S(5.811,8.42,t);pitch=.021+.066*cos(.619*t);
     spout=5.306*S(1.161,1.869,t)*(1.-S(3.827,5.038,t));
     if(spout>1.462)code=0
   }else if(t>10.55&&t<18.89){
     let q=t-14.29;
     y=max(-8.94,3.27-3.68*q*q);
     roll=-.094-1.336*S(-1.281,1.641,q);pitch=1.163-1.76*S(-1.498,1.856,q);
     impact=4.381*S(.564,1.2,q)*(1.-S(1.476,3.214,q))+
       1.852*S(-2.03,-1.52,q)*(1.-S(-1.34,-.42,q));
     if(q> -1.057&&q<1.032)code=1
   }else if(t>=20.52){
     dive=S(22.81,25.77,t);
     y=-6.527+5.928*S(20.8,22.665,t)-2.36*dive-6.017*S(26.413,29.129,t);
     pitch=-1.044*dive;roll=.133*sin(1.453*t);
     if(t>24.395&&t<27.388)code=2
   }
   const yaw=.079+1.071*S(21.614,26.282,t);
   const mark=t<8.655?0:t<19.161?1:2;
   const target=new V(mark===2?-5.934:mark===0?1.953:0,mark===0?2.598:0,0).applyEuler(new T.Euler(roll,yaw,pitch,'YZX')).add(new V(x,y,z));
   target.y=max(.906,target.y);
   const dir=target.clone().sub(observer);
   let az=Math.atan2(dir.x,-dir.z),alt=Math.atan2(dir.y,hypot(dir.x,dir.z));
   return {t,x,y,z,pitch,roll,yaw,dive,spout,impact,code,mark,target,az,alt,impactX:locX(15.412)}
 }
 let lastPose=-1;
 function oceanLife(){
   const active=Trips.active?.kind==='cayWatch';
   seaLife.visible=active||(cam.position.z< -804&&abs(cam.position.x+46)<489&&cam.position.y<421);
   if(!seaLife.visible)return;
   const p=profile9(active?Trips.active.phase:Trips.clock()),o=behemoth.o;
   o.visible=p.y> -7.58;
   if(o.visible){
     o.position.set(p.x,p.y,p.z);
     o.rotation.set(p.roll,p.yaw,p.pitch,'YZX');
     o.updateMatrix();
     if(abs(p.t-lastPose)>(active?.011:.062)){behemoth.wag(p.t,p.dive);lastPose=p.t}
   }
   const a=boardPos(o,[1.901,1.368,0]);
   spout(a.x,max(.021,a.y),a.z,p.t,p.spout,2.863);
   const surfacing=S(11.873,12.86,p.t)*(1.-S(14.042,15.754,p.t));
   launchMist(-38.74,.09,-1218.847,1.487*p.t,2.131*surfacing,8.73);
   launchWash(-38.43,-1218.847,p.t,4.3+2.349*max(.0,p.t-12.45),4.497+1.24*max(0,p.t-12.325),surfacing);
   const tip=boardPos(o,[-5.492,0,0]),pulse=S(23.2,24.563,p.t)*(1.-S(26.831,29.845,p.t));
   tailWash(tip.x,tip.z-2.751,p.t,5.914,7.511,.873*pulse);
   tailMist(tip.x,.031,tip.z-1.847,p.t*1.81,.654*pulse,5.331);
   let x=p.t<14?p.x:p.impactX;
   crash(x,.042,p.z,2.411*p.t,p.impact,8.41);
   slick(p.x,p.z,p.t,7.45,2.86,.655*S(-3.77,-.455,p.y)*(1-S(1.35,2.967,p.y)));
   impact(p.impactX,-1219.79,p.t,7.4+(p.t-15.417)*1.59,5.233+(p.t-15.417)*1.36,
     .953*S(14.925,15.689,p.t)*(1-S(16.127,19.008,p.t)))
 }
 Trips.handlers.push(oceanLife);
 function watch(){
   const mask=Number.isFinite(Trips.book.cayWhale)?Trips.book.cayWhale&7:0;
   const s={kind:'cayWatch',title:'北岬观鲸 · 海上相册',phase:mask===1?11.6:mask===3?22.5:1.621,
     shots:mask===7?0:mask,follow:false,zoom:1,slow:false,pad:true,exit:'harborWatch'};
   const scope=document.createElement('div');
   scope.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse closest-side at center,transparent 66%,#041b230e 88%,#0518236e 148%);z-index:-1';
   const ret=document.createElement('i');
   ret.style.cssText='width:7.6vmin;height:7.6vmin;min-width:32px;min-height:32px;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:1px solid #fefff48c;border-radius:50%;box-shadow:0 0 0 1px #1323263f';
   scope.append(ret);$('hud').append(scope);
   let f=profile9(s.phase);s.a=f.az;s.e=f.alt;
   let aligned=false;
   const count=()=>[1,2,4].filter(v=>s.shots&v).length;
   const zoomF=()=>[21.9,12.3,7.36][s.zoom];
   function photograph(){
     const k=f.code;
     if(k<0){toast('先等鲸浮出水面，留意下一次提示。',2);return}
     if(!aligned){toast('将准星移近鲸，或开启跟踪。',1.8);return}
     if(s.shots&(1<<k)){toast('已经拍到了'+fieldNotes[k]+'，试试其他动作。',1.8);return}
     s.shots|=1<<k;Trips.book.cayWhale=s.shots|mask;
     Trips.snapshot('北岬观鲸 · '+fieldNotes[k]);
     Trips.store();chime();
     if(s.shots===7){
       s.done=true;
       Trips.panel([['KeyQ','看照片',()=>{Trips.leave(true);Trips.album()}],['KeyE','回到环廊',()=>Trips.leave(true),'main']])
     }
   }
   function steer(x,y){
     if(!x&&!y)return;
     s.follow=false;s.a=clamp(s.a+x,-.732,.638);s.e=clamp(s.e+y,-.419,.071)
   }
   s.buttons=[
    ['KeyQ',()=>s.follow?'手动取景':'跟踪鲸迹',()=>{s.follow=!s.follow}],
    ['KeyC',()=>['放大至 6×','放大至 9×','回到 3×'][s.zoom],()=>s.zoom=(s.zoom+1)%3],
    ['Space',()=>s.slow?'正常速度':'慢动作',()=>s.slow=!s.slow],
    ['KeyE','拍摄',photograph,'main']
   ];
   s.spin=(x,y)=>steer(x*zoomF()*.021,y*zoomF()*.021);
   s.tap=(x,y)=>{
     const v=new V(x,y,0).unproject(cam).sub(cam.position).normalize();
     steer(Math.atan2(v.x,-v.z)-s.a,Math.asin(v.y)-s.e)
   };
   s.tick=(dt,input)=>{
     if(!s.done)steer(dt*input.h*zoomF()*.022,dt*input.v*zoomF()*.018);
     s.phase+=dt*(s.slow?.379:1);f=profile9(s.phase);
     if(s.follow||s.done){
       let w=1.-Math.exp(-dt*6.343);s.a=L(s.a,f.az,w);s.e=L(s.e,f.alt,w)
     }
     const dx=f.az-s.a,dy=f.alt-s.e,k=zoomF()*rad;
     aligned=abs(dx)<k*.28&&abs(dy)<k*.263;
     const ready=aligned&&f.code>=0;
     ret.style.borderColor=ready?'#ffce73':'#eaf7f1aa';
     ret.style.boxShadow=ready?'0 0 0 2px #21323541,0 0 13px #ffb9568e':'0 0 0 1px #10273430';
     if(s.done){Trips.status('3 / 3　鲸迹已拍齐','回到环廊或打开相册，查看这次观鲸的记录。',1);return}
     let hint='';
     if(!aligned){
      if(abs(dx)>k*.18)hint+=dx>0?'右移 →　':'左移 ←　';
      if(abs(dy)>k*.17)hint+=dy>0?'抬高 ↑　':'压低 ↓　'
     }else if(f.code<0){
       const edge=[1.551,13.245,24.406,34.552].find(t=>t>f.t);
       hint='留意水面，约 '+Math.ceil((edge-f.t)/(s.slow?.379:1))+' 秒后出现鲸迹'
     }else hint=s.shots&(1<<f.code)?'已经记录，等待下一种动作。':'按拍摄键捕捉'+fieldNotes[f.code]+'！';
     const label=fieldNotes.map((v,i)=>(s.shots&(1<<i)?'✓ ':'')+v).join('　');
     Trips.status(label+'　'+count()+'/3',hint,count()/3)
   };
   s.enter=()=>s.tick(0,{h:0,v:0});
   s.free=()=>scope.remove();
   s.lens=()=>Trips.camera(observer.x,observer.y,observer.z,s.a,s.e,zoomF());
   return Trips.begin(s)
 }
 Trips.shortcuts.harborWatch=watch;
 action(beaconX,galleryY,beaconZ-6.33,3.241,'用望远镜观鲸',watch,()=>abs(P.y-galleryY)<.96,.71);
 // Turbulent twin slipstreams. A sampled strip follows the recently sailed
 // arc, not the current heading, so the foam does not pivot at a turn.
 function slipstream(){
   const N=54,xyz=new T.BufferAttribute(new Float32Array(4*N*3),3),uv=[],indices=[],g=new T.BufferGeometry();
   xyz.setUsage(T.DynamicDrawUsage);
   for(let k=0;k<2;k++)for(let j=0;j<N;j++){
    const a=k*2*N+j*2;
    uv.push(-1,j/(N-1),1,j/(N-1));
    if(j)indices.push(a-2,a-1,a,a-1,a+1,a)
   }
   g.setAttribute('position',xyz);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
   const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{churn:{value:new T.Vector2()},wind9:{value:lut},dusk:nightMix},
    vertexShader:`varying vec4 map9;
      void main(){
       map9=vec4(uv,position.xz);
       gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec4 map9;uniform sampler2D wind9;uniform vec2 churn;uniform float dusk;
      void main(){
       vec3 n=texture2D(wind9,map9.zw*.074+churn.y*vec2(.007,-.018)).rgb;
       vec3 cell=texture2D(wind9,map9.zw*.204+n.rg*.089+churn.y*.026).rgb;
       float wave=abs(map9.x+(n.g-.5)*.544);
       float band=1.-smoothstep(.058,.31,abs(wave-.516));
       float core=.7*exp(-4.3*wave)+.417*band+.334*(1.-smoothstep(.57,.962,wave));
       float a=core*churn.x*smoothstep(.0,.061,map9.y)*(1.-smoothstep(.038,.985,map9.y));
       float crest=smoothstep(.286,.723,.52*n.g+.21*n.b+.37*cell.g);
       vec3 tone=mix(vec3(.731,.934,.908),vec3(.998,.998,.964),crest);
       gl_FragColor=vec4(mix(tone,tone*vec3(.64,.55,.69),dusk),min(.91,a*(.11+.876*crest)));
      }`
   });
   const o=draw(sea,g,m,'双线航迹',false);o.frustumCulled=false;o.renderOrder=4;o.visible=false;mirrorExcluded.push(m);
   const seeds=[];
   for(let j=0;j<1204;j++)seeds.push(random(),random(),random());
   const dust=new T.BufferGeometry();
   dust.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
   const spray=new T.Points(dust,new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{live:{value:new T.Vector3()},dusk:nightMix},
    vertexShader:`uniform vec3 live;varying float alpha;
      void main(){
       float age=fract(position.z+live.y*2.133),side=sign(position.x-.5),v=abs(position.x-.5)*2.;
       float f=position.y;
       float h=.07+4.*age*(1.-age)*(.063+f*.388)*live.x;
       vec3 p=vec3(side*(2.659+.333*age+v*age*1.56),h,-6.632+age*(4.732+f*2.41)+v);
       vec4 pt=modelViewMatrix*vec4(p,1.);
       gl_PointSize=clamp((.017+.044*v)*live.z/max(.341,-pt.z),1.,14.);
       gl_Position=projectionMatrix*pt;
       alpha=live.x*pow(sin(age*3.14159),.68);
      }`,
    fragmentShader:`uniform float dusk;varying float alpha;
      void main(){
       float c=1.-smoothstep(.03,.5,length(gl_PointCoord-.5));
       gl_FragColor=vec4(mix(vec3(.975,.993,.986),vec3(.713,.633,.701),dusk),alpha*c*.813);
      }`
   }));
   spray.frustumCulled=false;spray.renderOrder=5;spray.visible=false;sea.add(spray);mirrorExcluded.push(spray.material);
   return (ride,now,speed)=>{
     let level=S(1.24,9.86,speed);
     o.visible=spray.visible=!!ride&&level>.018;
     if(!o.visible)return;
     const route=find(ride.from,ride.to),curve=route.curve,way=route.a===ride.from?1:-1;
     const position=progress(clamp((now-ride.start)/route.duration,0,1)).distance;
     const sailed=position*route.length;
     for(let j=0;j<N;j++){
       const d=clamp((sailed-4.417-.756*j)/route.length,0,1),v=way>0?d:1-d;
       const q=curve.getPointAt(v),t=curve.getTangentAt(v);
       const halfwidth=.576+.091*j,along=2.166+j*.078;
       for(let k=0;k<2;k++)for(let side=0;side<2;side++){
        const l=way*((k?1:-1)*along+(side?1:-1)*halfwidth);
        xyz.setXYZ(2*(k*N+j)+side,q.x-l*t.z,.135+.052*sin(.71*j+now*2.01),q.z+l*t.x)
       }
     }
     xyz.needsUpdate=true;m.uniforms.churn.value.set(level,now);
     spray.position.set(traveler.position.x,0,traveler.position.z);spray.rotation.y=traveler.rotation.y;
     spray.material.uniforms.live.value.set(level,now,canv.height)
   }
 }
 const churn=slipstream();
 // Wind-borne terns share one animated mesh. The outer primaries flex more
 // than the arm of the wing, with a short glide on every third beat.
 function terns(){
   const o=new T.Group(),n=model(o,false);
   const small=new T.SphereGeometry(1,9,6),black=0x343d46,feather=0xe0dfcf;
   n.primitive(small,0,0,0,.086,.084,.269,white);
   n.primitive(small,0,.059,-.206,.076,.068,.096,white);
   n.primitive(small,0,.088,-.216,.078,.052,.086,black);
   n.primitive(small,0,.033,-.337,.022,.02,.112,0xca6232,[.143,0,0]);
   for(let k of [-1,1]){
     n.face([k*.016,.04,.108],[k*.113,.037,.264],[k*.187,.071,.526],[k*.036,.044,.357],white);
     const a=[k*.047,.029,-.122],b=[k*.061,.031,.182],c=[k*.52,.14,.154],d=[k*.446,.131,-.177];
     n.face(a,b,c,d,feather);n.face(d,c,[k*.814,.128,.239],[k*.687,.138,.002],0xaeb6bb);
     for(let i=0;i<6;i++){
       const u=.461+.036*i,v=-.155+.067*i;
       n.face([k*u,.127,v],[k*(u+.059),.128,v+.072],[k*(.854+.022*i),.061,.336+.039*i],[k*(.85+.02*i),.072,.255+.038*i],i<2?black:i<4?0x64717d:0xaaafb0)
     }
   }
   small.dispose();n.end();
   const m=phong('燕鸥双翼',0xffffff,7,0x121211,{vertexColors:true});
   m.userData.islandLight=true;
   m.customProgramCacheKey=()=>'swallow-cay-terns-v1';
   m.onBeforeCompile=sh=>{
     sh.uniforms.tide9=waveTime;
     sh.vertexShader='uniform float tide9;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float seed=instanceMatrix[3].x*.14+instanceMatrix[3].z*.16;
      float p=smoothstep(.073,.94,abs(position.x));
      float theta=(.307+.683*max(.0,sin(.916*tide9+seed)))*sin(tide9*9.34+seed-.74*p);
      transformed.y+=p*theta*.478;
      transformed.x*=1.-p*theta*theta*.094;
     `)
   };
   const groups=[[-33,-650,55,37,14,9],[67,-711,24,51,20,6],[-72,-1173,51,28,15,8],[-57,-1002,77,81,32,7]];
   const list=[];
   groups.forEach(([x,z,a,b,h,n])=>{
    for(let j=0;j<n;j++)list.push({x,z,a:a*between(.84,1.08),b:b*between(.83,1.18),h:h+between(-2.61,4.93),t0:between(0,1.81),size:between(.796,1.281)})
   });
   const birds=new T.InstancedMesh(o.children[0].geometry,m,list.length);
   birds.name='北海峡 · 燕鸥';birds.frustumCulled=false;birds.visible=false;
   birds.instanceMatrix.setUsage(T.DynamicDrawUsage);sea.add(birds);
   const tmp=new T.Object3D();let previous=-1;
   Trips.handlers.push(t=>{
     const eye=cam.position;
     birds.visible=!game.subsea()&&eye.z< -211&&abs(eye.x)<539&&eye.y<263;
     if(!birds.visible||t-previous<.046&&t>=previous)return;
     previous=t;
     let count=0;
     for(let {x,z,a,b,h,t0,size} of list){
       if((x-eye.x)**2+(z-eye.z)**2>415*415)continue;
       const phase=t0+t*.149;
       tmp.position.set(x+a*cos(phase),h+1.72*sin(.474*t+t0*3),z+b*sin(phase));
       tmp.rotation.set(.04*cos(.474*t+t0*3),Math.atan2(a*sin(phase),b*cos(phase)),.167+.102*cos(.153*t+t0),'YXZ');
       tmp.scale.setScalar(size);tmp.updateMatrix();birds.setMatrixAt(count++,tmp.matrix)
     }
     birds.count=count;birds.instanceMatrix.needsUpdate=true
   })
 }
 terns();
 // Local pools of light are instanced, so neither building count nor
 // individual bollards change the number of lights in the scene.
 function landingLights(){
   const glints=[],power=[],plates=[];
   function lamp(x,y,z,size,a){glints.push(x,y,z);power.push(size,a);Skyline9.lamp(x,y,z,.73*a,.493,.95)}
   function wash(x,y,z,w,d){plates.push(new T.Matrix4().makeScale(w,1,d).setPosition(x,y,z))}
   for(let p of piers){
    for(let k of [-1,1]){
      for(let j=0;j<=7;j+=2){
        const v=L(-9.44,-p.len+.752,j/7);
        const [x,z]=at(p,2.478*k,v),[u,t]=at(p,1.918*k,v);
        lamp(x,3.061,z,1.637,.863);wash(u,1.717,t,2.58,2.518)
      }
      for(let j=0;j<3;j++){
        const [x,z]=at(p,k*3.784,5.608*(j-1));
        lamp(x,5.351,z,2.449,.536);wash(x,1.701,z,4.061,4.325)
      }
    }
   }
   for(let j=0;j<4;j++)for(let k of [-1,1]){
     const z=labZ+(j-1.5)*4.606;
     for(let a of [6.88,11.464])lamp(labX+a*k,6.583,z,2.281,.932);
     wash(labX+8.596*k,1.705,z,4.476,4.263)
   }
   for(let j=0;j<16;j+=3){
    const a=(j+.5)*TAU/16;
    if(cos(a)>.712)continue;
    lamp(beaconX+8.41*sin(a),2.597,beaconZ+8.41*cos(a),2.21,.681);
    wash(beaconX+7.634*sin(a),1.706,beaconZ+7.634*cos(a),2.34,2.32)
   }
   for(let j=0;j<10;j++){
    const a=TAU*j/10;
    wash(beaconX+5.316*sin(a),20.702,beaconZ+5.316*cos(a),3.953,3.341)
   }
   for(let a of [0,1,2,3]){
    lamp(beaconX+1.316*sin(a*PI*.5),26.436,beaconZ+1.316*cos(a*PI*.5),9.733,.87)
   }
   const floorGlow=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI*.5),new T.ShaderMaterial({
     depthWrite:false,transparent:true,blending:T.AdditiveBlending,uniforms:{evening:nightMix},
     vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
     fragmentShader:`varying vec2 p;uniform float evening;
       void main(){
        float core=max(0.,1.-dot(p,p));
        gl_FragColor=vec4(1.,.626,.278,evening*core*core*core*.246);
       }`
   }),plates.length);
   plates.forEach((m,i)=>floorGlow.setMatrixAt(i,m));floorGlow.computeBoundingSphere();sea.add(floorGlow);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(glints,3));g.setAttribute('aGlow',new T.Float32BufferAttribute(power,2));
   const flashes=new T.Points(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{evening:nightMix,screenH:{value:540}},
    vertexShader:`attribute vec2 aGlow;varying float glow;uniform float screenH,evening;
      void main(){
       vec4 pt=modelViewMatrix*vec4(position,1.);
       glow=aGlow.y*evening*smoothstep(1.68,4.21,-pt.z);
       pt.z+=.16;
       gl_PointSize=clamp(aGlow.x*screenH/max(1.,-pt.z),1.,142.);
       gl_Position=projectionMatrix*pt;
      }`,
    fragmentShader:`varying float glow;
      void main(){
        float r=length(gl_PointCoord-.5);
        float a=.76*exp(-12.6*r)+.273*exp(-51.*r*r);
        gl_FragColor=vec4(1.,.576,.197,a*glow);
      }`
   }));
   sea.add(flashes);flashes.renderOrder=7;
   detailCallbacks.push(camera=>{
     let on=nightMix.value>.01&&camera.position.z< -77&&abs(camera.position.x)<647;
     floorGlow.visible=flashes.visible=on;
     if(on)flashes.material.uniforms.screenH.value=canv.height*.79
   })
 }
 landingLights();
 frame.copy(saved);
 return {sea,piers,stationIds,routes,pose,sail,contact,ceiling,choose,reserve};
})();
partial9.harbor=Harbor9;
