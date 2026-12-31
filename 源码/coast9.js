// 蓝莓岛南岸 | V9. Geometry, walks and collisions share the south shoreline.
// All coordinates below are metres. +Z points out to sea. No dependency on Life9 at load time.
const Beach9=(()=>{
 const {model,group,ipe,oak,plain,brushed,travertine,wool,shadedGlass,softGlass,luminous,visibility,lerp:L}=R8;
 const root=group('蓝莓岛 · 南岸贝帆俱乐部');
 const cream=0xffefd0,salt=0xfffaf0,lag=0x138788,ink=0x123e49,gold=0xe2ab60,cedar=0x9b5933,teak=0xc78249,
       papaya=0xf47545,citrus=0xffbf34,berry=0xa8414f,steel=0xc2d6d2,deep=0x173139,seafoam=0x79cabe;
 const ground=1.622,deckY=1.84,walkY=1.687;
 const shoreline=new Map();
 function shore(x){
   if(shoreline.has(x))return shoreline.get(x);
   let a=-121,b=105;
   for(let i=0;i<19;i++){let c=(a+b)/2;if(coast(x,c)>0)b=c;else a=c}
   const z=(a+b)*.5;shoreline.set(x,z);return z
 }
 function service(id){
   if(typeof Life9!=='undefined'&&typeof Life9.service==='function')return Life9.service(id);
   toast('服务台暂未开放，海边活动可以直接参加。')
 }
 function win(id){
   if(typeof Life9!=='undefined'&&typeof Life9.award==='function')Life9.award(id)
 }
 let data9=Trips.book.southBeach||(Trips.book.southBeach={});
 Trips.adjustBook.add(book=>{data9=book.southBeach||(book.southBeach={})});
 const feature=(id,title,x,y,z,yaw,pitch,desc,fn,label,r=3.8)=>{
   Trips.point(id,title,x,y,z,yaw,pitch,desc,r);
   Trips.shortcuts[id]=()=>fn();
   R8.action(x,y,z,r,label,fn,()=>abs(P.y-y)<1.1)
 };
 const green=landscapeGroup('南岸 · 风吹椰林');
 function palm(x,z,h,a){
   let y=groundY(x,z),j=Math.floor(R8.hash(Math.round(x*10),Math.round(z*10))*min(4,palms.length));
   let m=new T.Matrix4().makeRotationY(a).scale(new V(h,h,h)).setPosition(x,y-.062*h,z);
   const tint=0xeff7d8;
   green.add(palms[j],leaf,m,tint,24,345);green.add(pinnate[j],archipelagoPlants.solidLeaf,m,tint,0,24);
   let {lean,h:H,sw}=palms[j].userData.trunk;
   let tip=f=>new V(lean*f*f,H*f,sw*sin(f*PI)).applyMatrix4(m),p=tip(0);
   for(let i=1;i<=6;i++){
    const q=tip(i/6),w=h*(.049-.003*i);
    bodyAt((q.x+p.x)*.5,(q.z+p.z)*.5,w+abs(p.x-q.x),w+abs(p.z-q.z),p.y,q.y,'trunk');p=q
   }
   canopyAt(p.x,p.z,h*.415,p.y-h*.242,p.y+h*.31)
 }
 function planting(x,z,size,count=7){
   for(let i=0;i<count;i++){
    let a=i*2.4+x,d=.61*size*sqrt(i),u=x+cos(a)*d,v=z+sin(a)*d,h=size*(1.-.47*R8.hash(i,Math.round(x)));
    let m=new T.Matrix4().makeRotationY(a).scale(new V(h*1.2,h,h*1.2)).setPosition(u,groundY(u,v)-.08,v);
    green.add(archipelagoPlants.shrubs[i%3],archipelagoPlants.shrub,m,i%3?0xe9fbc5:0xb8dcb0,0,78,h>1.1)
   }
 }
 function plantPot(x,z,r=.4,y=deckY){
   nursery.pot(x,y,z,r,'palm');bodyAt(x,z,1.56*r,1.56*r,y,y+1.7*r,'pot')
 }
 const batch=(name,x,z,range=140,parent=root)=>model(visibility(group(name,parent),x,3,z,range));
 function board(parent,x,y,z,title,small,w=3,a=0,red=false){
   const o=visibility(group(title,parent),x,y,z,86);
   return R8.plaque(o,x,y,z,title,small,w,a,red?{bg:'#9d3731',rim:'#ffc889'}:{bg:'#103d49',rim:'#e9c27b'})
 }
 function sign(m,x,y,z,title,en,w=3,rev='',red=false){
   m.panel(x,y,z,w+.17,w*.258+.14,.135,red?berry:ink,plain,.042);
   m.panel(x,y+w*.129+.048,z,w+.24,.042,.184,gold,brushed);
   board(m.parent,x,y,z+.074,title,en,w,0,red);
   if(rev)board(m.parent,x,y,z-.074,rev,en,w,PI,red)
 }
 function deck(m,x,z,w,d,y=deckY,piles=false){
   m.panel(x,y-.228,z,w,.288,d,0x6c412e,ipe);
   const n=Math.ceil(d/.313),h=d/n;
   for(let i=0;i<n;i++)m.panel(x,y-.056,z-d/2+h*(i+.5),w,.112,h-.008,[0xe5b07c,0xdfa875,0xd09660,0xd89d65][(i*7+Math.floor(i*.68))%4],ipe);
   for(let k of [-1,1])m.panel(x+k*w*.5,y-.105,z,.083,.22,d,teak,ipe);
   R8.floor(x,z,w,d,y,.373);
   if(piles){
    const nx=Math.ceil(w/4.5),nz=Math.ceil(d/4.5);
    for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
      const u=x+(i/nx-.5)*(w-.51),v=z+(j/nz-.5)*(d-.51);
      m.pole([u,-2,v],[u,y-.154,v],.154,0x735342,ipe,9);
      m.disc(u,y-.47,v,.185,.172,ink,plain,9);
      bodyAt(u,v,.29,.29,-2,y-.21,'post')
    }
   }
 }
 function rail(m,x1,z1,x2,z2,y=deckY){
   const n=Math.ceil(hypot(x2-x1,z2-z1)/2.73);
   for(let i=0;i<=n;i++){
    let x=L(x1,x2,i/n),z=L(z1,z2,i/n);
    m.disc(x,y+.41,z,.072,1.36,teak,ipe,8);m.disc(x,y+1.094,z,.08,.079,gold,brushed,8)
   }
   for(let [h,r,c] of [[1.03,.049,teak],[.77,.016,cream],[.49,.016,cream],[.21,.016,cream]])
     m.pole([x1,y+h,z1],[x2,y+h,z2],r,c,h===1.03?ipe:plain,7);
   railBody([x1,z1],[x2,z2],.116,y-.06,y+1.14)
 }
 function ringBuoy(m,x,y,z,r=.372){
   m.hoop(x,y,z,r,r*.227,papaya,plain,'z',28);
   m.hoop(x,y,z,r*1.32,.012,cream,plain,'z',28);
   for(let a=0;a<4;a++){
    let b=(a+.5)*PI*.5;
    m.pole([x+r*cos(b-.201),y+r*sin(b-.201),z],[x+r*cos(b+.201),y+r*sin(b+.201),z],r*.261,salt,plain,10)
   }
 }
 function lamp(m,x,y,z,h=.92){
   recorded.lamps.push([x,y+h*.87,z]);
   m.disc(x,y+h*.39,z,.097,h*.78,cedar,ipe,8);
   m.disc(x,y+h*.87,z,.08,h*.19,0xffdf98,luminous,8);
   m.disc(x,y+h*.98,z,.112,.064,ink,brushed,8)
 }
 function pennant(m,x,y,z,h,c,flip=1){
   m.pole([x,y,z],[x,y+h,z],.039,steel,brushed,8);m.bulb(x,y+h,z,.065,.065,.065,gold);
   const p=(v,j)=>[x+flip*v*1.62,y+h-.105-.14*v-j*(.874-.34*v),z+.178*sin(5.8*v)];
   for(let i=0;i<10;i++)for(let j=0;j<3;j++)m.face(p(i/10,j/3),p((i+1)/10,j/3),p((i+1)/10,(j+1)/3),p(i/10,(j+1)/3),i===1?ink:j===1?cream:c,wool);
   bodyAt(x,z,.083,.083,y,y+h,'post')
 }
 // A folded timber shell. Two wave crests turn up towards the bay. Curved
 // glulam ribs split into branches below the skylights, leaving the centre open.
 function shell(m,x,z,W,D,H,amplitude,mood=0){
   const w=W*.5,d=D*.5,Y0=deckY+H,wide=W>20;
   const wave=(u,v)=>wide?1.24-.69*cos(2.11*PI*u+.24*v)+.42*v+.48*v*v-.92*u*u+.34*u*v:
                           .97-.87*u*u+.4*v*v+.28*v+.47*u*v;
   const p=(u,v,h=0)=>[x+w*u*(1-.066*v*v),Y0+amplitude*wave(u,v)+h,z+d*v*(1-.098*u*u)+.093*d*sin(PI*u*1.9)];
   const N=wide?52:22,M=wide?14:8;
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){
     const a=2*i/N-1,b=2*(i+1)/N-1,v=2*j/M-1,t=2*(j+1)/M-1;
     const skylight=wide&&abs(abs((a+b)/2)-.461)<.072&&j>1&&j<M-2;
     const skin=skylight?shadedGlass:plain;
     const c=skylight?0x71a5b2:(mood?0xe6d3af:(i%4===1?0xfff0cf:0xf7ebd7));
     m.face(p(a,v),p(a,t),p(b,t),p(b,v),c,skin);
     if(!skylight)m.face(p(a,v,-.182),p(b,v,-.182),p(b,t,-.182),p(a,t,-.182),i%3===0?teak:0xbd804c,oak);
     if(i===0||i===N-1){const u=i?1:-1;m.face(p(u,v),p(u,t),p(u,t,-.2),p(u,v,-.2),teak,ipe)}
     if(!j||j===M-1){
       let s=j?1:-1;
       m.face(p(a,s),p(a,s,-.28),p(b,s,-.28),p(b,s),cedar,ipe);
       m.pole(p(a,s,.009),p(b,s,.009),.043,gold,brushed,6);
       m.pole(p(a,s,-.258),p(b,s,-.258),.027,0xffd389,luminous,5)
     }
     if(i%2===0)m.pole(p(a,v,.019),p(a,t,.019),.018,0xc9b798,plain,5)
   }
   const trusses=wide?9:5;
   for(let i=0;i<trusses;i++){
     let u=L(-.96,.96,i/(trusses-1));
     let rows=Array.from({length:11},(_,j)=>p(u,j*.2-1,-.264));
     m.pipe(rows,wide?.128:.083,cedar,ipe,8,12)
   }
   for(let s of [-1,1]){
     let v=.685*s,rows=Array.from({length:N+1},(_,j)=>p(j*2/N-1,v,-.332));
     m.pipe(rows,wide?.16:.114,teak,ipe,9,N);
     for(let u of (wide?[-.84,-.28,.28,.84]:[-.782,.782])){
       let [tx,ty,tz]=p(u,v,-.32),bx=tx-Math.sign(u)*.34,bz=tz-s*.25;
       m.pole([bx,deckY-.05,bz],[tx,ty,tz],wide?.172:.124,cedar,ipe,12);
       m.disc(bx,deckY+.178,bz,wide?.224:.173,.39,ink,brushed,12);
       m.disc(bx,deckY+.382,bz,wide?.227:.175,.048,gold,brushed,12);
       for(let k of [-1,1]){
        const h=(ty+deckY)*.5;
        m.pipe([[(tx+bx)/2,h,(tz+bz)/2],[tx+k*w*.036,h+.24*(ty-h),tz],p(u+k*.154,v,-.32)],wide?.115:.086,teak,ipe,8,7)
       }
       bodyAt((tx+bx)/2,(tz+bz)/2,.521,.461,deckY,ty,'post')
     }
   }
   // Sectional roof envelopes allow walking underneath both the saddle and eaves.
   for(let i=0;i<10;i++)for(let j=0;j<3;j++){
    const u=(i+.5)*.2-1,v=(j-1)*2/3,[a,b,c]=p(u,v);
    let hi=b,lo=b;
    for(let di of [-.1,.1])for(let dj of [-1/3,1/3]){let h=p(u+di,v+dj)[1];hi=max(hi,h);lo=min(lo,h)}
    bodyAt(a,c,W*.1,D/3*(1-.09*u*u),lo-.44,hi,'roof')
   }
   return p
 }
 function lantern(m,x,y,z,drop,r=.35){
   m.pole([x,y,z],[x,y-drop,z],.015,ink,brushed,6);
   let b=y-drop;recorded.lamps.push([x,b,z]);
   m.bulb(x,b,z,r*.67,r*.81,r*.67,0xffe6aa,luminous);
   for(let k=0;k<12;k++){
    let a=k*TAU/12,u=r*cos(a),v=r*sin(a);
    m.pipe([[x+u*.13,b+r,z+v*.13],[x+u,b-.11*r,z+v],[x+u*.68,b-.74*r,z+v*.68]],.019,cedar,ipe,5,6)
   }
   m.hoop(x,b-.74*r,z,r*.68,.021,teak,ipe,'y',16)
 }
 function drinks(m,x,y,z,c){
   m.disc(x,y+.016,z,.135,.022,salt,plain,16);
   m.disc(x,y+.139,z,.073,.212,c,plain,12);m.disc(x,y+.249,z,.075,.015,cream,plain,12);
   m.pole([x,y+.19,z],[x+.039,y+.363,z],.008,ink,plain,5);
   m.pole([x-.048,y+.251,z],[x-.048,y+.251,z+.024],.056,citrus,plain,9)
 }
 function sofa(m,x,z,w,s=1){
   m.panel(x,deckY+.21,z,w,.399,1.086,cedar,ipe,.082);
   m.panel(x,deckY+.464,z,w,.21,1.075,cream,wool,.089);
   m.panel(x,deckY+.843,z-s*.449,w,.795,.266,cream,wool,.106,[-s*.17,0,0]);
   for(let k of [-1,1]){
     m.panel(x+k*(w*.5-.117),deckY+.635,z,.194,.41,1.06,teak,ipe,.077);
     m.panel(x+k*(w*.5-.528),deckY+.863,z-s*.139,.597,.58,.231,k===s?lag:papaya,wool,.108,[-s*.253,0,-k*.131])
   }
   bodyAt(x,z,w,1.113,deckY,deckY+1.15,'seat')
 }
 function table(m,x,z,h=.49,r=.62){
   m.disc(x,deckY+.054,z,r*.592,.082,ink,brushed,16);
   m.disc(x,deckY+h/2,z,.096,h,teak,ipe,12);
   m.disc(x,deckY+h,z,r,.109,cream,travertine,26);
   m.disc(x,deckY+h-.062,z,r,.028,gold,brushed,26);
   bodyAt(x,z,r*1.71,r*1.71,deckY,deckY+h+.057,'table');
   drinks(m,x+.144,deckY+h+.057,z+.108,berry);drinks(m,x-.183,deckY+h+.057,z-.041,citrus)
 }
 function parasol(m,x,y,z,r,tint){
   const apex=y+2.36+.489*r;
   m.pole([x,y,z],[x,apex+.09,z],.045,teak,ipe,9);
   m.disc(x,y+.041,z,.277,.088,ink,plain,10);
   m.bulb(x,apex+.031,z,.094,.083,.094,gold);
   for(let i=0;i<12;i++){
     let a=i*TAU/12,p=(v,f,drop=0)=>[x+r*f*cos(a+v*PI/6),apex-r*(.64*f-.15*f*f+.041*sin(v*PI)*f)-drop,z+r*f*sin(a+v*PI/6)];
     let col=i%2?salt:tint;
     for(let j=0;j<3;j++){
       const k=j/3,b=(j+1)/3;
       for(let n=0;n<3;n++)m.face(p(k,n/3),p(b,n/3),p(b,(n+1)/3),p(k,(n+1)/3),col,wool);
       m.face(p(k,1),p(b,1),p(b,1,.127+.052*sin(b*PI)),p(k,1,.127+.052*sin(k*PI)),col,wool)
     }
     m.pole([x,apex-.037,z],p(0,1),.018,cedar,ipe,6)
   }
   bodyAt(x,z,.116,.116,y,apex,'post');canopyAt(x,z,r,y+2.07,apex)
 }
 function rest(x,z,y,title,yaw=PI){
   const s={kind:'beachRest',title,buttons:[['KeyE','留影',()=>Trips.snapshot(title),'main'],['KeyQ','起身',()=>Trips.leave()]]};
   s.tick=()=>Trips.status('海风徐徐','拖动画面环顾海湾，按退出回到原处。');
   s.lens=()=>Trips.camera(x,y,z,yaw+s.pan,-.11+s.tilt,64);
   Trips.begin(s)
 }
 const C=556,CZ=shore(C)-30,W=578,WZ=shore(W)-33,B=445,BZ=shore(B),D=688,DZ=shore(D),S=628,SZ=shore(S),R=598,RZ=shore(R);
 function directory(){
   Trips.pick('贝帆海滩俱乐部','向海看，左边是冲浪与潜水码头，右边是球场和海钓长堤。选一站直接前往。',[
    ['穿过浪门','电动冲浪板 · 七道浮标',()=>Trips.play('beachSurf')],
    ['潜游摄礁','租潜具下水，寻找三位海底居民',()=>Trips.play('beachDive')],
    ['去钓鱼','选钓点、提竿，控制鱼线张力',()=>Trips.play('beachFish')],
    ['练习抛圈','岸边教练的救生圈投掷训练',()=>Trips.play('beachRescue')],
    ['沙滩排球','五次发球打准',()=>Trips.play('beachBall')],
    ['亲子沙堡','带上小桶和沙铲',()=>warpTo('beachKids')],
    ['贝帆小餐吧','西翼吧台点餐',()=>warpTo('beachBar')],
    ['冲洗与寄存','淋浴、饮水、储物与洗手间',()=>warpTo('beachWash')],
    ['风帆日光湾','安静的看海躺椅',()=>warpTo('beachCove')]
   ])
 }
 function clubhouse(){
   const x=C,z=CZ,m=batch('贝帆 · 胶合木双波顶',x,z,321),n=batch('贝帆 · 酒吧与会客廊',x,z,86);
   deck(m,x,z,30,22);
   // From the air, retain the furniture silhouettes without the glassware.
   const far=model(visibility(group('贝帆 · 远景家具',root),x,3,z,233,86),false);
   far.panel(x,deckY+.579,z-4.33,6.07,1.152,1.32,teak);
   far.panel(x-9.24,deckY+.55,z-.07,6.66,1.11,1.57,ink);
   far.panel(x-9.24,deckY+1.11,z-.07,6.69,.135,1.62,cream);
   far.panel(x-9.24,deckY+1.541,z-2.731,6.68,3.11,.53,cedar);
   for(let [u,v] of [[8.91,-3.76],[8.91,1.136],[8.91,5.53],[-8.96,5.53]]){
     far.panel(x+u,deckY+.324,z+v,4.19,.646,1.08,cream);
     far.panel(x+u,deckY+.843,z+v+(v===1.136?.448:-.448),4.19,.802,.261,cream)
   }
   far.end();
   const roof=shell(m,x,z,33.8,19.4,5.19,1.43);
   for(let s of [-1,1]){
     // Low scalloped light runs follow the lounge bays below each shell.
     const hanging=t=>[x+s*(4.59+8.924*t),deckY+3.749-1.873*t*(1-t),z+6.452-.38*t];
     n.pipe([0,.25,.5,.75,1].map(hanging),.017,ink,plain,5,13);
     for(let i=1;i<12;i++){
       let [a,b,c]=hanging(i/12);n.disc(a,b-.079,c,.023,.165,deep,plain,6);
       n.bulb(a,b-.204,c,.076,.092,.076,0xffdb89,luminous);
       if(i%2===1)recorded.lamps.push([a,b-.205,c])
     }
     for(let k of [-1,1]){
       let u=x+s*14.63,v=z+k*9.694;
       m.disc(u,deckY+.255,v,.81,.53,cream,travertine,24);
       m.disc(u,deckY+.529,v,.766,.049,0x544333,plain,20);
       palm(u,v,7.52+s*.73,k*1.52)
     }
     for(let i=0;i<32;i++){
       let a=i/31,px=x+s*(14.51-.862*cos(a*PI*2)),pz=z-5.4+a*10.6;
       m.panel(px,deckY+1.854,pz,.246,3.71+.549*cos(PI*2*a),.104,teak,oak,0,[0,s*.64,0])
     }
     bodyAt(x+s*14.38,z,1.76,10.83,deckY,deckY+3.83,'screen');
     sign(m,x,deckY+3.51,z+s*8.977,'贝 帆 海 滩 俱 乐 部','B L U E B E R R Y    /    S A I L    C L U B',5.77,'贝 帆 海 滩 俱 乐 部');
     for(let i of [-1,1]){
       let p=roof(i*.162,s*.942,-.2);
       m.pole([x+i*2.53,deckY+4.21,z+s*8.977],p,.036,gold,brushed);
       plantPot(x+i*4.46,z+s*8.763,.466)
     }
     for(let j of [-1,0,1]){
       const [u,v,t]=roof(s*(.457+j*.081),-.09,-.18);
       lantern(n,u,v,t,v-deckY-3.186-.45*cos(j*2),.409)
     }
     for(let k=0;k<5;k++){
       let u=x+s*(2.87+.43*k),v=z-5.95;
       n.panel(u,deckY+1.422,v,.136,2.843,.08,k===4?gold:teak,ipe)
     }
   }
   // Inlaid path to a bowed welcome desk and orientation wall.
   for(let side of [-1,1])n.panel(x+side*2.03,deckY+.009,z, .041,.014,21.98,gold,brushed);
   const desk=(a,l,h)=>[x+3.16*sin(a)*l,deckY+h,z-3.38-1.758*cos(a)*l];
   for(let i=0;i<40;i++){
     const a=(i/20-1)*1.335,b=a+.06675;
     for(let [h1,h2,k,c,mat] of [[0,.131,1,ink,plain],[.131,1.07,1,i%2?teak:cedar,oak],[1.07,1.176,1.038,cream,travertine]]){
       n.face(desk(a,k,h1),desk(b,k,h1),desk(b,k,h2),desk(a,k,h2),c,mat)
     }
     n.face(desk(a,1.038,1.176),desk(b,1.038,1.176),desk(b,.609,1.176),desk(a,.609,1.176),cream,travertine)
   }
   n.panel(x,deckY+.566,z-3.93,5.965,1.145,.97,cedar,ipe,.067);
   bodyAt(x,z-4.36,6.31,1.867,deckY,deckY+1.196,'counter');
   for(let s of [-1,1]){
    n.panel(x+s*1.42,deckY+1.219,z-4.664,.396,.067,.326,deep,plain,.025);
    n.panel(x+s*1.42,deckY+1.389,z-4.619,.43,.312,.035,ink,plain,.016,[-.33,0,0])
   }
   n.panel(x,deckY+.685,z-5.16,2.27,.671,.092,ink,plain,.043);
   board(n.parent,x,deckY+.684,z-5.217,'海 岸 向 导','SOUTH SHORE  /  WELCOME',2.21,PI);
   // Curved bar, working side, bottle shelving, terrazzo stools and pendant menu.
   let bx=x-9.24,bz=z-.07;
   n.panel(bx,deckY+.504,bz,6.431,1.104,1.491,ink,plain,.361);
   n.panel(bx,deckY+1.098,bz,6.712,.146,1.633,cream,travertine,.07);
   n.panel(bx,deckY+.832,bz-2.66,6.68,1.664,.533,cedar,ipe,.076);
   n.panel(bx,deckY+2.397,bz-2.87,6.68,1.79,.13,ink,plain);
   board(n.parent,bx,deckY+2.338,bz-2.941,'潮汐小餐吧','KITCHEN   /   海侧点餐',3.28,PI);
   for(let i=-19;i<=19;i++)n.panel(bx+.151*i,deckY+.535,bz+.744,.071,.963,.044,teak,ipe);
   for(let j=0;j<3;j++){
     let b=deckY+1.694+j*.501;
     n.panel(bx,b,bz-2.632,6.76,.074,.481,teak,ipe);
     n.panel(bx,b-.04,bz-2.484,6.64,.023,.032,0xffd69a,luminous);
     for(let i=0;i<21;i++){
       let u=bx-2.942+i*.294;if((j*7+i)%8>=6)continue;
       let k=.215+.101*R8.hash(i,j);
       n.disc(u,b+.041+k*.5,bz-2.619,.075,k,[lag,berry,gold,seafoam][(i+j)%4],plain,7);
       n.disc(u,b+k+.077,bz-2.619,.039,.12,cream,plain,7);
       n.disc(u,b+.14,bz-2.619,.078,.08,cream,plain,7)
     }
   }
   bodyAt(bx,bz,6.55,1.585,deckY,deckY+1.148,'counter');
   bodyAt(bx,bz-2.67,6.681,.538,deckY,deckY+3.24,'shelf');
   sign(n,bx,deckY+3.456,bz-2.429,'潮 汐 小 餐 吧','TIDE TABLE    /    KITCHEN  &  JUICE',3.122);
   for(let i of [-2,-1,1,2]){
    const u=bx+i*1.121,v=bz+1.397;
    n.disc(u,deckY+.373,v,.062,.744,gold,brushed,8);n.disc(u,deckY+.063,v,.228,.126,ink,brushed,12);
    n.hoop(u,deckY+.257,v,.173,.019,gold,brushed,'y',12);
    n.disc(u,deckY+.754,v,.283,.129,papaya,wool,18);
    bodyAt(u,v,.47,.47,deckY,deckY+.833,'seat');
    drinks(n,u,deckY+1.172,bz+.406,i>0?citrus:berry)
   }
   for(let i=0;i<3;i++){
    let u=bx-1.192+i*.158;
    n.disc(u,deckY+1.23,bz-.314,.074,.117,cream,plain,12)
   }
   for(let [u,v,s] of [[8.91,-3.76,1],[8.91,1.136,-1],[8.91,5.53,1],[-8.96,5.53,1]]){
     sofa(n,x+u,z+v,4.19,s);
     if(v>0&&s<0)continue;
     table(n,x+u,z+v+(v<0?2.44:1.422));
     if(v>0){
       parasol(m,x+u+2.48,deckY,z+v+2.627,1.975,u<0?lag:papaya);
       R8.action(x+u,deckY,z+v+.59,2.03,'坐在海景沙发上',()=>rest(x+u,z+v+.22,deckY+1.369,'贝帆 · 海景露台'))
     }
   }
   for(let j=0;j<2;j++){
    const sx=x+9.014+j*2.384,sz=z-7.716;
    table(n,sx,sz,.794,.549);
    for(let k of [-1,1]){
      n.disc(sx,deckY+.253,sz+k*.877,.197,.507,teak,ipe,12);
      n.disc(sx,deckY+.497,sz+k*.877,.313,.152,lag,wool,16);
      bodyAt(sx,sz+k*.877,.514,.514,deckY,deckY+.571,'seat')
    }
   }
   for(let i of [-1,1])pennant(m,x+i*11,deckY,z-10.4,4.73,i>0?lag:papaya,i);
   feature('beachClub','贝帆海滩俱乐部',x,deckY,z-9,PI,.037,'接待台选活动。穿过大厅到海景露台，西翼吧台可以点餐。',directory,'海岸向导 · 选择活动',4.64);
   R8.action(x,deckY,z-5.54,3.21,'贝帆 · 海岸向导',directory);
   feature('beachBar','贝帆小餐吧',bx,deckY,bz+3.31,0,-.042,'在俱乐部西翼点餐。',()=>service('restaurant'),'小餐吧 · 看菜单');
   m.end();n.end()
 }

 // The promenade follows the coast on dry ground, with a north entrance at x=556.
 function avenues(){
   const m=batch('南岸 · 椰林步道',580,-42,430);
   const pathZ=x=>shore(x)-49;
   function strip(x,z,X,Z,w,y){
     const d=hypot(X-x,Z-z),yaw=Math.atan2(X-x,Z-z),u=(x+X)*.5,v=(z+Z)*.5;
     m.panel(u,y-.056,v,w,.112,d+.11,0xe8c798,travertine,0,[0,yaw,0]);
     bodyAt(u,v,w,d+.112,y-.117,y,'slab',yaw/rad);
     for(let s of [-1,1])m.panel(u+s*w*.485*cos(yaw),y+.002,v-s*w*.485*sin(yaw),.104,.014,d+.09,teak,ipe,0,[0,yaw,0])
   }
   for(let i=0;i<59;i++){
     let x=413+i*6,b=min(766,x+6),z=pathZ(x);
     strip(x,z,b,pathZ(b),4.6,walkY+(i%2)*.002);
     if(x<755&&i%2===1&&[445,486,512,556,578,598,628,688,737].every(u=>abs(u-x)>4.2)){
       lamp(m,x,ground,z+3.07);
       palm(x+1.6,z-5.54,7.43+2.54*sin(x),x*.8);
       planting(x+1.5,z-5.72,1.67)
     }
   }
   for(let [x,to] of [[445,BZ-17],[486,shore(486)-39.36],[512,shore(512)-36.97],[556,CZ-10.91],[578,WZ-5],[598,RZ-19],[628,SZ-28],[688,DZ-20],[737,shore(737)-22]]){
     strip(x,pathZ(x),x,to,3.04,walkY-.004)
   }
   strip(556,-120,556,pathZ(556),5.11,walkY-.006);
   for(let k of [-1,1]){
     for(let i=0;i<10;i++){
       let x=C+k*(4.704+.41*sin(i)),z=-111.8+i*10.41;
       lamp(m,C+k*2.924,ground,z);
       palm(x,z,6.2+2.42*R8.hash(i,k),k*1.54);
       planting(x,z,1.57);
       for(let j=1;j<=4;j++){
        let u=x+k*(5.13+j*9.08+4.46*sin(j*i)),v=z+6.48*sin(j*53+i);
        if(v>pathZ(u)-8)continue;
        palm(u,v,7.862+3.09*sin(j*13-i*2.48),i-j);
        planting(u,v,2.61,9)
       }
     }
     for(let i=0;i<48;i++){
       const x=560+k*(51+i*3.248+11.61*sin(2*i)),z=L(-111,pathZ(x)-12,R8.hash(i,k*14));
       if(x>766||x<418||z>pathZ(x)-9)continue;
       palm(x,z,8.19+2.05*cos(13*i),i);
       planting(x,z,2.31,6)
     }
   }
   // Entry markers sit just off the clear width of the route.
   for(let [x,z,zh,en] of [[552,-15,'海钓　·　沙滩球　→','WEST   /   FISHING & SPORTS'],[560,-15,'←　救护　·　潜水','EAST   /   LIFEGUARD & DIVE'],[552.08,-110,'贝帆海滩俱乐部','SOUTH SHORE   /   100 m']]){
    m.disc(x,ground+.993,z,.1,2.01,cedar,ipe,8);bodyAt(x,z,2.698,.197,ground,ground+2.28,'sign');
    sign(m,x,ground+1.749,z,zh,en,2.553,zh)
   }
   // Grouped windbreaks leave open corridors in front of each destination.
   for(let [x,f] of [[415,29],[425,21],[433,33],[457,36],[459,23],[465,17],[470,39],[497,23],[518,39],[530,27],[534,35],[537,20],[570,17],[585,22],[589,36],[608,33],[614,21],[644,28],[649,19],[652,39],[668,23],[674,34],[704,19],[709,26],[716,34],[750,28],[756,39],[766,24]]){
    const z=shore(x)-f;
    palm(x,z,7.49+2.77*cos(x),x*.61);planting(x,z,1.573);
    palm(x+2.9,z+.74,5.21+1.63*sin(x),x);planting(x+2.9,z,1.3,6)
   }
   // Every second path lamp gets a slatted bench facing the water.
   for(let x of [423,459,531,607,656,712,749]){
    let z=pathZ(x)+4.59;
    for(let j=0;j<5;j++)m.panel(x,2.089,z-.254+j*.127,2.97,.097,.117,teak,ipe);
    for(let k of [-1,1])m.panel(x+k*1.074,1.821,z,.167,.423,.503,ink,plain);
    bodyAt(x,z,2.977,.631,ground,2.136,'seat');
    R8.action(x,ground,z,2.01,'坐在椰树下',()=>rest(x,z,2.98,'南岸 · 椰影长椅'))
   }
   m.end()
 }
 function attendant(kind,x,y,z,angle=0){
   const figure=makeActor(kind),o=figure.root;
   o.position.set(x,y,z);o.rotation.y=angle;root.add(o);o.visible=false;
   bodyAt(x,z,.486,.451,y,y+1.81,'staff');
   Trips.handlers.push(t=>{
     const d=(cam.position.x-x)**2+(cam.position.z-z)**2;
     o.visible=d<37**2&&abs(cam.position.y-y)<31&&!Trips.active?.draw;
     if(o.visible)figure.pose(t+x*.33,0,d<31&&d>9&&sin(t*1.18+x)>.3,'',.038,d<9&&!!state.modal)
   })
 }
 // Tide house: the public approach, locker choices, dry walk on the
 // east side and the original four wet cubicle approaches remain clear.
 function wash1042(m,n,x,y,z){
   const f=batch('潮间屋 · 洁具与干湿收边',x,z,36),pearl=0xeae8df,green=0x547770;
   function lathe(u,h,v,s,d,points,c){
    const mesh=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),23);
    f.primitive(mesh,u,h,v,s,1,d,c,plain);mesh.dispose()
   }
   for(const j of [0,1]){
    const u=x+.309+j*2.377,X=u+1.573,Z=z+.527,W=u+.688;
    // The mixer passes over the basin rather than ending in the rear panel.
    n.panel(X,y+.436,Z,.641,.778,.492,green,ipe,.031);
    n.panel(X,y+.816,Z,.782,.067,.574,cream,travertine,.024);
    lathe(X,y+.85,Z,1.265,.963,[[.128,0],[.177,.057],[.208,.124],[.208,.143],[.192,.143],[.181,.099],[.112,.031],[0,.026]],salt);
    f.disc(X,y+.882,Z,.022,.007,steel,brushed,12);
    f.pipe([[X,y+.829,Z-.226],[X,y+1.103,Z-.226],[X,y+1.155,Z-.083],[X,y+1.124,Z]],.017,steel,brushed,8,11);
    f.disc(X+.254,y+.933,Z-.177,.047,.159,0xb38757,brushed,12);
    f.panel(X+.254,y+1.033,Z-.147,.027,.028,.098,steel,brushed);
    f.panel(X,y+.71,Z+.254,.188,.019,.036,steel,brushed);
    n.panel(X,y+1.631,z+.226,.758,.833,.036,0x869a9b,brushed,.014);
    for(let e of [-1,1]){
     f.panel(X+.378*e,y+1.629,z+.251,.017,.848,.018,gold,brushed);
     f.panel(X,y+1.624+e*.423,z+.258,.783,.019,.028,e<0?gold:0xffebbc,e<0?brushed:luminous)
    }
    // A recessed bowl and ring seat, with a narrow tiled service wall.
    n.panel(W,y+.694,z+.389,.516,.761,.245,pearl,plain,.056);
    lathe(W,y,z+.783,1,1.373,[[.164,.005],[.194,.041],[.164,.166],[.199,.262],[.244,.328],[.248,.449],[.227,.46],[.191,.457],[.174,.354],[.104,.271],[.063,.235],[0,.231]],salt);
    lathe(W,y+.456,z+.783,1,1.366,[[.247,0],[.253,.018],[.237,.039],[.175,.041],[.173,0]],pearl);
    f.disc(W,y+.237,z+.783,.096,.006,0x94bcb8,brushed,17);
    f.panel(W,y+.964,z+.511,.166,.061,.026,steel,brushed);
    f.panel(W,y+.966,z+.526,.006,.052,.008,ink,plain);
    for(let i=0;i<9;i++){
      let a=u+.143+.251*i;
      n.panel(a,y+1.627,z+.217,.247,1.503,.012,i%2?0xd9d6c5:0xe6e3d6,travertine)
    }
    for(let k of [0,1]){
     const U=u+.245+.231*k;
     f.pole([U,y+1.691,z+4.315],[U,y+1.691,z+4.213],.014,steel,brushed,7);
     f.disc(U,y+1.713,z+4.219,.021,.064,gold,brushed,9)
    }
    for(let t=0;t<4;t++){
     let v=z+.773+t*.414;
     f.panel(u+.091,y+.428,v,.036,.82,.399,0xb1c0b7,travertine)
    }
    const a=x-3.992+2.436*j;
    // Bolted shower column with an inset control panel, drain and shelf.
    n.panel(a,y+1.207,z+.154,1.247,2.399,.126,green,travertine,.047);
    for(let i=-2;i<=2;i++)f.panel(a+i*.238,y+1.191,z+.221,.211,2.308,.029,0x86a49a,travertine);
    f.panel(a,y+1.708,z+.245,.25,.123,.036,pearl,travertine);
    f.panel(a+.054,y+1.145,z+.334,.139,.037,.041,steel,brushed);
    f.hoop(a,y+2.268,z+1.011,.187,.011,gold,brushed,'y',21);
    for(let k=-3;k<=3;k++)for(let r=-3;r<=3;r++)if(k*k+r*r<=9)
      f.disc(a+.046*k,y+2.266,z+1.011+.046*r,.005,.012,deep,plain,5);
    n.panel(a+.864,y+1.186,z+.598,.364,.039,.801,pearl,travertine);
    for(let k=0;k<3;k++){
     const v=z+.413+.179*k,h=1.313+.032*k;
     f.disc(a+.857,y+h,v,.055,2*(h-1.205),k?green:0x9e6c41,brushed,10);
     f.disc(a+.857,y+2*h-1.205,v,.026,.072,steel,brushed,9)
    }
    f.panel(a,y+.074,z+2.323,1.698,.012,.079,steel,brushed);
    for(let i=-10;i<=10;i++)f.panel(a+.077*i,y+.081,z+2.323,.039,.004,.045,deep,plain);
    // Stall doors have an offset opening towards the sea. The rain head and
    // access marker lie in the clear half of the approach.
    const wingX=a-.752;
    for(let k=-4;k<=4;k++)n.panel(wingX+k*.085,y+1.235,z+3.188,.061,2.193,.095,teak,ipe);
    for(let h of [.279,2.154])n.panel(wingX,y+h,z+3.191,.784,.05,.099,steel,brushed);
    bodyAt(wingX,z+3.188,.793,.109,y,y+2.338,'divider')
   }
   for(let u of [x-3.992,x-1.556,x+1.452,x+3.83])n.panel(u,y+2.683,z+1.387,1.827,.049,.081,0xffedbc,luminous);
   f.end()
 }
 function tackle1042(x,y,z){
   const m=batch('海钓长堤 · 浮标与线轮',x,z,46);
   for(let k=0;k<6;k++){
    const X=x-1.673+k*.659;
    const h=y+1.401;
    for(let j=0;j<3;j++){
     const a=X+.107*(j-1);
     m.disc(a,h+.131,z,.008,.266,steel,brushed,7);
     m.bulb(a,h+.164,z,.032,.063,.032,j===1?cream:k%2?lag:papaya);
     m.disc(a,h+.221,z,.018,.032,deep,plain,7)
    }
    for(let v of [-1,1])m.hoop(X,y+1.264+.083*v,z,.127,.007,gold,brushed,'y',15);
    const u=X+.077,V=z-1.116;
    m.pole([u,y+1.009,V-.047],[u,y+1.009,V+.074],.079,steel,brushed,12);
    m.pole([u,y+1.006,V+.079],[u+.063,y+.992,V+.093],.009,ink,brushed,6);
    m.pole([u+.066,y+.992,V+.092],[u+.07,y+.989,V+.151],.017,teak,ipe,7);
    for(let j=1;j<=3;j++){
     const a=X+.063+.043*j;
     m.hoop(a+.022,y+1.146+j*.378,V,.019,.004,steel,brushed,'x',9)
    }
   }
   // Rod butts rest in an elevated rack. A continuous lip keeps spools in place.
   m.panel(x,y+.321,z-1.19,4.236,.146,.47,cedar,ipe);
   for(let k of [-1,1])m.panel(x+k*1.836,y+.143,z-1.19,.237,.286,.372,ink,plain);
   for(let h of [.127,.994])m.panel(x,y+h,z+.445,4.334,.044,.037,gold,brushed);
   for(let i=-14;i<=14;i++)m.panel(x+i*.139,y+.564,z+.437,.062,.811,.057,0x487a73,ipe);
   bodyAt(x,z-1.18,4.199,.47,y,y+.445,'rack');
   m.end()
 }
 // Red Sail • the watch floor has a clear sightline from the north stair to
 // the seaward rail. Both cabinets stay on the existing locker footprints.
 function guard1042(n,x,y,z){
   const f=batch('红帆 · 值守日志与器材',x,z,32),oakTint=0xc09b74,blue=0x456d72;
   const chart=R8.canvasTexture(768,384,p=>{
    const line=(pts,c,w=1,fill=false)=>{
     p.beginPath();p.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)p.lineTo(...pts[i]);
     p.lineWidth=w;p.strokeStyle=p.fillStyle=c;fill?p.fill():p.stroke()
    };
    const word=(s,u,v,w,c='#1f3d42')=>{p.fillStyle=c;p.font='500 '+w+'px "PingFang SC", sans-serif';p.fillText(s,u,v)};
    p.fillStyle='#f0e9d4';p.fillRect(0,0,768,384);
    word('贝帆南岸   /   值守区位',31,47,26);
    word('S O U T H    S H O R E',538,47,14);
    const draw=(u,k)=>[u,142+41*sin(1.43+u*.008)+14*cos(u*.026)+k];
    const shore=Array.from({length:97},(_,j)=>draw(8*j,0));
    line([...shore,[768,384],[0,384]],'#6cabb0',2,true);
    for(let k=0;k<6;k++)line(shore.map(([u,v])=>[u,v+9+23*k]),k?'#a4c5c0':'#fff0ce',k?1:6);
    for(let j=0;j<=16;j++)line([[j*48,65],[j*48,384]],'#395b5a2e',1);
    const stations=[[58,'海钓长堤'],[232,'贝帆会所'],[389,'红帆站'],[517,'冲浪营'],[662,'潜水码头']];
    stations.forEach(([u,name],j)=>{
      const [X,Y]=draw(u,0);
      line([[u,Y],[u,Y+66]],'#203c42',2);
      p.beginPath();p.fillStyle=j===2?'#b84833':'#295563';p.arc(X,Y,9,0,TAU);p.fill();
      word(name,u-33,Y+91,20,'#112f37')
    });
    p.fillStyle='#214957';p.fillRect(0,324,768,60);
    word('海岸巡望记录',32,363,21,'#ffebca');word('01    贝帆海滩    /    02    东侧栈桥',324,364,18,'#e6d5b3')
   },'红帆 · 南岸值守图');
   for(let k of [-1,1]){
    const u=x+2.317*k,V=z-.85;
    n.panel(u,y+.081,V,1.114,.154,.584,deep,plain);
    n.panel(u,y+.35,V,1.244,.474,.687,blue,ipe);
    for(let i=0;i<2;i++){
     n.panel(u,y+.254+i*.221,V+.353,1.177,.196,.034,cream,travertine);
     f.panel(u,y+.302+i*.221,V+.389,.323,.025,.047,steel,brushed)
    }
    n.panel(u,y+.587,V,1.294,.11,.741,oakTint,oak,.036);
    for(let j of [-1,1]){
     n.panel(u+j*.534,y+1.211,V-.323,.038,1.381,.052,steel,brushed);
     n.disc(u+j*.534,y+.662,V-.323,.046,.033,gold,brushed,8)
    }
    n.panel(u,y+1.554,V-.327,1.35,.742,.079,deep,plain);
    n.panel(u,y+1.948,V-.29,1.422,.071,.162,ink,brushed);
    f.panel(u,y+1.911,V-.213,1.362,.024,.029,0xffe8bd,luminous);
    bodyAt(u,V-.327,1.363,.092,y+.61,y+1.985,'cabinet');
    if(k<0){
     R8.printOn(f.parent,chart,u,y+1.554,V-.28,1.272,.636);
     // Paired binocular barrels, centre focus wheel and captive neck strap.
     for(let s of [-1,1]){
      const X=u+s*.075;
      for(let [a,b,r,c] of [[-.145,.024,.061,ink],[.018,.114,.047,deep],[.111,.164,.043,steel]])
       f.pole([X,y+.717,V+a],[X,y+.717,V+b],r,c,brushed,11);
      f.pole([X,y+.718,V+.164],[X,y+.718,V+.166],.029,0x45628a,brushed,10)
     }
     f.panel(u,y+.711,V,.166,.044,.093,0x394749,brushed);
     f.disc(u,y+.754,V,.028,.046,steel,brushed,10);
     f.pipe([[u-.123,y+.717,V],[u-.241,y+.65,V+.116],[u,y+.647,V+.292],[u+.182,y+.65,V+.233],[u+.117,y+.717,V]],.007,deep,wool,5,14);
     f.panel(u+.397,y+.665,V,.281,.025,.418,0xe7d5ad,wool);
     for(let j=0;j<8;j++)f.panel(u+.397,y+.68,V+.121-.031*j,.211,.002,.002,blue,plain);
     f.pole([u+.548,y+.671,V-.182],[u+.562,y+.672,V+.107],.009,ink,brushed,6);
     n.disc(u-.423,y+.668,V+.038,.091,.051,0x394749,brushed,13);
     n.panel(u-.423,y+.814,V+.038,.125,.266,.086,deep,plain,.018);
     f.panel(u-.423,y+.852,V+.086,.102,.062,.013,0xb7ddc6,luminous);
     f.disc(u-.454,y+1.074,V+.038,.009,.291,deep,plain,6);
     for(let j=0;j<5;j++)f.panel(u-.421,y+.738+j*.013,V+.082,.083,.005,.009,steel,brushed);
     bodyAt(u,V,1.251,.601,y+.634,y+.957,'counter')
    }else{
     // Ventilated rack for two tethered rescue floats and two towel rolls.
     for(let j of [-1,1]){
      const X=u+j*.362;
      n.bulb(X,y+1.517,V-.202,.102,.374,.09,j<0?papaya:cream,plain);
      n.disc(X,y+1.527,V-.202,.109,.109,j<0?cream:papaya,plain,11);
      f.pipe([[X-.039,y+1.769,V-.192],[X,y+1.87,V-.114],[X+.039,y+1.77,V-.192]],.012,ink,wool,5,9);
      f.pole([X,y+.812,V-.149],[X,y+.812,V+.198],.157,salt,wool,15);
      f.pole([X,y+.812,V+.022],[X,y+.812,V+.079],.162,blue,wool,15);
      f.hoop(X,y+.812,V+.2,.117,.009,0xd8cfb9,wool,'z',15)
     }
     n.panel(u,y+1.532,V-.236,.31,.304,.041,berry,plain);
     for(let k=0;k<2;k++)n.panel(u,y+1.534,V-.207,k?.221:.062,k?.062:.222,.027,salt,plain);
     bodyAt(u,V,1.248,.533,y+.63,y+1.011,'counter')
    }
   }
   for(let i=-1;i<=1;i++){
     n.panel(x+i*1.961,y+2.426,z,.071,.093,5.687,oakTint,oak);
     n.panel(x+i*1.961,y+2.369,z,.041,.024,5.313,0xffe8bf,luminous)
   }
   const H=ground+1.228;
   // Lower first-aid counter: recessed hand pulls, latch, buckles and straps.
   for(let k of [-1,1]){
    for(let j=0;j<4;j++){
     const u=x+(j-1.5)*1.113;
     f.panel(u,ground+.607,z+k*.682,1.091,.856,.036,0xba574b,ipe);
     f.panel(u,ground+.933,z+k*.711,.334,.038,.026,steel,brushed)
    }
    const u=x+1.424*k;
    for(let i of [-1,1]){
     f.panel(u,ground+1.462,z+.173*i,.214,.053,.024,berry,plain);
     f.panel(u,ground+1.461,z+.173*i,.057,.211,.025,berry,plain);
     f.panel(u+.258*i,ground+1.708,z,.061,.021,.291,steel,brushed);
     f.panel(u+.258*i,ground+1.651,z-.172,.073,.091,.031,steel,brushed)
    }
   }
   for(let j of [-1,1])f.disc(x+j*.37,H+.16,z,.027,.194,cream,wool,7);
   f.end()
 }
 function amenities(){
   const x=W,z=WZ,y=deckY,m=batch('潮间屋 · 淋浴与更衣',x,z,152),n=batch('潮间屋 · 储物与补水',x,z,53);
   deck(m,x,z,12,12);
   shell(m,x,z,13.43,12.42,3.042,.716,1);
   sign(m,x,y+2.91,z-5.475,'更衣　·　冲洗　·　饮水','LOCKERS   /   SHOWERS   /   WC',3.37,'更衣　·　冲洗　·　饮水');
   for(let s of [-1,1])m.disc(x+s*1.48,y+3.35,z-5.475,.022,.685,gold,brushed,6);
   // Lockers and benches face the garden path.
   m.panel(x-2.76,y+1.121,z-.28,4.845,2.266,.612,ink,plain,.052);
   bodyAt(x-2.76,z-.28,4.862,.637,y,y+2.27,'locker');
   const lockLight=group('01 号柜 · 已锁',n.parent),dot=model(lockLight,false);
   dot.bulb(x-4.657,y+.597,z-.693,.037,.037,.026,0x9affc0,luminous);
   dot.end();lockLight.visible=!!data9.locker;
   Trips.adjustBook.add(()=>{lockLight.visible=!!data9.locker});
   for(let j=0;j<2;j++)for(let i=0;i<8;i++){
     let u=x-4.835+i*.594,b=y+.628+1.044*j;
     n.panel(u,b,z-.612,.566,1.019,.06,(j+i)%3?0x367d7f:0x1c6067,plain);
     n.panel(u+.183,b,z-.657,.047,.127,.041,gold,brushed);
     for(let k=0;k<3;k++)n.panel(u,b+.307+.04*k,z-.646,.283,.013,.021,deep,plain)
   }
   board(n.parent,x-2.71,y+1.711,z-.676,'寄 存 柜','LOCKERS   /   01  –  16',1.818,PI);
   for(let i=0;i<4;i++)n.panel(x-3,y+.487,z-3.591+i*.132,3.48,.079,.123,teak,ipe);
   for(let i of [-1,1])n.panel(x-3+i*1.141,y+.246,z-3.386,.131,.489,.462,ink);
   bodyAt(x-3,z-3.39,3.45,.522,y,y+.534,'seat');
   const locker=()=>{
    data9.locker=!data9.locker;lockLight.visible=data9.locker;Trips.store();tone(522,.16);
    toast(data9.locker?'01 号柜已锁好，干毛巾和换洗衣物已寄存。':'01 号柜已打开，取回了干毛巾和换洗衣物。')
   };
   const drink=()=>{tone(852,.132);tone(641,.236,.067,.134);service('refill')};
   R8.action(x-2.61,y,z-1.121,2.734,()=>data9.locker?'01 号柜 · 取回衣物':'01 号柜 · 寄存衣物',locker);
   for(let i=0;i<2;i++){
     let u=x+.83+1.142*i;
     m.panel(u,y+.636,z-.328,1.089,1.263,.741,cream,travertine,.066);
     m.panel(u,y+1.206,z-.747,.751,.094,.468,steel,brushed,.031);
     n.panel(u,y+1.255,z-.777,.514,.021,.311,deep);
     n.pipe([[u,y+1.212,z-.494],[u,y+1.671,z-.494],[u,y+1.667,z-.761],[u,y+1.574,z-.761]],.035,steel,brushed,7,10);
     n.disc(u+.322,y+1.294,z-.751,.065,.043,lag)
   }
   board(n.parent,x+1.382,y+.847,z-.716,'饮用水','DRINKING WATER',1.24,PI);
   bodyAt(x+1.397,z-.327,2.189,.853,y,y+1.28,'basin');
   R8.action(x+1.39,y,z-1.034,2.342,'补充饮用水',drink);
   wash1042(m,n,x,y,z);
   // Private cubicles keep their original doors, fixtures and action sites.
   const wc=()=>{tone(431,.185);toast('洗手间 · 已用清水洗手并烘干。')};
   for(let k=0;k<=2;k++){
    const u=x+.309+k*2.377;
    m.panel(u,y+1.226,z+2.311,.133,2.446,4.36,teak,ipe);
    bodyAt(u,z+2.311,.14,4.361,y,y+2.451,'divider');
    if(k===2)break;
    m.panel(u+1.184,y+1.226,z+.137,2.388,2.446,.136,teak,ipe);
    bodyAt(u+1.184,z+.137,2.387,.137,y,y+2.451,'wall');
    bodyAt(u+1.155,z+.743,1.632,1.281,y,y+1.03,'basin');
    m.panel(u+.619,y+1.231,z+4.401,1.247,2.442,.131,lag);
    board(m.parent,u+.613,y+1.67,z+4.473,'洗手间','WC    '+(k+1),1.211);
    bodyAt(u+.619,z+4.401,1.247,.14,y,y+2.45,'divider');
    for(let j=0;j<4;j++)n.panel(u+1.185,y+2.54+j*.12,z+4.401,2.337,.077,.113,teak,ipe);
    R8.action(u+1.438,y,z+4.068,2.374,'洗手间 · 洗手',wc)
   }
   const drops=group('冲淋水流',m.parent),water=model(drops,false);
   let rinse=-10;
   const shower=()=>{rinse=state.time+5;drops.visible=true;tone(641,.192);service('shower')};
   for(let k=0;k<3;k++){
     const u=x-5.202+k*2.436;
     for(let j=0;j<12;j++)m.panel(u,y+1.157,z+.227+j*.262,.101,2.311,.206,teak,ipe);
     bodyAt(u,z+1.657,.135,3.139,y,y+2.323,'divider');
     if(k===2)break;
     const a=u+1.21;
     n.pipe([[a,y,z+.266],[a,y+2.176,z+.266],[a,y+2.378,z+.429],[a,y+2.378,z+.981]],.042,steel,brushed,8,16);
     n.disc(a,y+2.309,z+1.011,.199,.08,steel,brushed,16);
     n.bulb(a,y+1.141,z+.284,.1,.1,.102,papaya);
     for(let i=0;i<13;i++)n.panel(a,y+.034,z+.451+i*.167,1.858,.066,.156,0x986340,ipe);
     for(let j=0;j<30;j++){
       const b=j*2.4,r=.216*sqrt(j/30),h=(j*11%30)/15;
       water.pole([a+r*cos(b),y+.117+h,z+1.011+r*sin(b)],[a+.912*r*cos(b),y+.289+h,z+1.011+.912*r*sin(b)],.009,0xc9f5fb,luminous,4)
     }
     R8.action(a,y,z+1.917,1.815,'打开海边淡水淋浴',shower,()=>P.z>z)
   }
   water.end();drops.visible=false;
   game.tick(t=>{if(drops.visible){drops.visible=t<rinse;drops.position.y=.02-.147*((t*8)%1)}});
   board(m.parent,x-2.774,y+1.849,z+.044,'冲　淋','FRESH WATER',1.577);
   feature('beachWash','淋浴与寄存',x,y,z-4.286,PI,-.063,'靠北是储物柜与饮水机，往海边走有淋浴和洗手间。',()=>Trips.pick('潮间屋','沿侧廊绕到海边，可使用淋浴和洗手间。',[
     [data9.locker?'取回换洗衣物':'寄存换洗衣物','北侧 01 号柜',locker],
     ['补充饮用水','北侧饮水机',drink],
     ['去淋浴间','走到南侧冲淋区',()=>place(x-3.992,z+2.379,0,-.13,y)],
     ['去洗手间','南侧第一间',()=>place(x+2.113,z+3.011,-.38,-.13,y)]
   ]),'潮间屋 · 冲洗与寄存',2.883);
   m.end();n.end()
 }
 function loungeBeach(){
   const m=batch('风帆日光湾 · 条纹伞与帆架',735,shore(735)-17,167),n=batch('日光湾 · 躺椅',735,shore(735)-17,72);
   const sand=R8.finish('日光湾 · 珊瑚砂',islandTextures.sand,[.37,.42,.34],5.36,.158,12,0x141107);
   // Rounded sandy crescent underneath the loungers, fading back into the grass.
   const dune=(i,j)=>{
     const x=719+36*i/36,z=shore(x)-12-j*(16+.851*sin(i))/10;
     const k=min(1,i*.5,(36-i)*.5,j,10-j);
     return [x,groundY(x,z)+L(-.082,.038,k),z]
   };
   for(let i=0;i<36;i++)for(let j=0;j<10;j++)m.face(dune(i,j),dune(i+1,j),dune(i+1,j+1),dune(i,j+1),0xffe5c3,sand);
   for(let i=-2;i<=2;i++){
     const x=737+i*6.31,z=shore(x)-17.43-(i%2?2:0),y=ground+.04;
     parasol(m,x,y,z-1.613,2.188,[lag,papaya,lag,citrus,lag][i+2]);
     for(let s of [-1,1]){
       const u=x+s*.937;
       for(let k of [-1,1])n.panel(u+k*.347,y+.147,z,.086,.313,1.927,teak,ipe);
       n.panel(u,y+.286,z,.834,.107,2.194,cedar,ipe);
       n.panel(u,y+.375,z+.419,.831,.122,1.438,cream,wool,.044);
       n.panel(u,y+.666,z-.653,.831,.118,.951,cream,wool,.037,[.588,0,0]);
       n.panel(u,y+.919,z-.851,.629,.154,.286,seafoam,wool,.061,[.588,0,0]);
       n.panel(u,y+.452,z+.568,.818,.036,.414,s>0?lag:papaya,wool);
       bodyAt(u,z,.833,2.152,ground,y+.882,'seat');
       if(i)R8.action(u,y,z,1.892,'在遮阳伞下看海',()=>rest(u,z-.478,y+1.011,'风帆日光湾'))
     }
     n.disc(x,y+.239,z,.095,.482,teak,ipe,9);n.disc(x,y+.489,z,.328,.069,cream,travertine,16);
     drinks(n,x,y+.524,z,citrus);bodyAt(x,z,.476,.476,ground,y+.524,'table')
   }
   const z=shore(737)-17.43;
   feature('beachCove','风帆日光湾',737,walkY-.004,z-4.789,PI,-.153,'条纹伞下有躺椅，可以坐下观海、留影。',()=>rest(736.063,z-.478,ground+1.091,'风帆日光湾'),'日光湾 · 躺下看海',5.127);
   m.end();n.end()
 }

 // A shallow buoy enclosure leaves the surf gates outside the bathing cove.
 // Small sails are curved in both directions and attached to a real boom.
 function tideline(){
   const buoy=batch('贝帆 · 浅水泳区',541,shore(541)+10,188);
   const path=[];
   for(let j=0;j<=6;j++)path.push([515,shore(515)+2+j*2.53]);
   for(let j=1;j<=21;j++){
     const u=515+j*2.653;path.push([u,shore(u)+17.18+3.24*sin(j*PI/21)])
   }
   for(let j=1;j<=6;j++)path.push([570.713,shore(570.713)+17.18-j*2.53]);
   for(let j=0;j<path.length;j++){
     let [x,z]=path[j];
     buoy.disc(x,.088,z,.165,.28,j%3?citrus:cream,plain,8);
     if(j>0)buoy.pole([path[j-1][0],.071,path[j-1][1]],[x,.071,z],.024,cream,plain,5)
   }
   for(let u of [515,570.713]){
     let z=shore(u)-6.09,y=groundY(u,z);
     buoy.disc(u,y+1.044,z,.053,2.088,teak,ipe,8);
     sign(buoy,u,y+1.781,z,'浅水泳区','SWIMMING',1.548,'浅水泳区');
     bodyAt(u,z,.137,.131,y,y+2.099,'post')
   }
   buoy.end();
   for(let [location,sites] of [[502,[471.69,501,522,529,539]],[621,[576,584,611,647,654]],[725,[703,713,762]]]){
    let m=batch('南岸 · 遮阳伞与沙滩巾',location,shore(location)-9,151);
    for(let [i,x] of sites.entries()){
     let z=shore(x)-10.53-(i%2?1.07:0),y=groundY(x,z),c=[lag,papaya,citrus,lag,papaya][i%5];
     parasol(m,x,y,z-1.08,1.738,c);
     for(let k of [-1,1]){
       let u=x+.734*k,v=z+.169*k;
       const point=(a,b,dy=.033)=>{
        let X=u+a+.111*b*k,Z=v+b-.111*a*k;
        return [X,groundY(X,Z)+dy,Z]
       };
       for(let j=0;j<11;j++){
        const a=j*.192-1.056,b=a+.192;
        m.face(point(-.431,a),point(-.431,b),point(.431,b),point(.431,a),j===1||j===9?cream:k>0?seafoam:c,wool)
       }
       m.pole(point(-.319,-.74,.132),point(.319,-.74,.132),.112,cream,wool,10)
     }
     R8.action(x,y,z,2.416,'在伞下歇一会儿',()=>rest(x-.745,z-.288,y+.944,'贝帆 · 伞下休息'))
    }
    m.end()
   }
   for(let [x,k] of [[454,1],[481,-1],[632,1],[639,-1],[665,1],[698,-1]]){
    const z=shore(x)-8.138,y=groundY(x,z)+.29;
    const m=batch('搁滩的小帆板',x,z,166);
    const col=k<0?lag:papaya;
    const p=(u,t)=>[x+k*(u*2.194*(1-t)+.451*t),y+.231+4.594*t+.58*u*(1-t),z-.414*sin(PI*u)*sin(PI*(.22+.78*t))-.501*t];
    for(let i=0;i<6;i++)for(let j=0;j<11;j++){
      let a=i/6,b=a+1/6,c=j/11,d=c+1/11;
      const c1=i===0?ink:j===1||j===8?cream:j===2?citrus:j>=3&&j<7&&i<5?seafoam:col;
      m.face(p(a,c),p(b,c),p(b,d),p(a,d),c1,c1===seafoam?shadedGlass:wool)
    }
    m.pole([x,y-.074,z],p(0,1),.043,ink,brushed,9);
    m.pipe([p(0,.283),p(.47,.25),p(1,.19)],.042,deep,brushed,8,8);
    m.pole(p(0,0),p(1,0),.024,cream,plain,7);
    m.bulb(x+.511*k,y-.102,z,1.817,.129,.409,col,plain,[0,0,-.084]);
    m.bulb(x+.511*k,y-.061,z,1.661,.101,.329,cream,plain,[0,0,-.084]);
    bodyAt(x+.471*k,z,3.42,.759,y-.392,y+.018,'board');
    bodyAt(x+.78*k,z-.254,1.678,.301,y,y+3.717,'sail');
    m.end()
   }
 }
 // Warm pools share a single additive batch. There are no per-lamp point lights.
 function porchLight(){
   const xy=[],indices=[],uv=[],col=[];
   function spot(x,y,z,r,strength){
     const i=xy.length/3;
     for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       xy.push(x+a*r,y+.019,z+b*r);uv.push(a,b);col.push(strength)
     }
     indices.push(i,i+2,i+1,i+2,i,i+3)
   }
   for(let [x,z,w,d] of [[C,CZ,26,17],[D,DZ+17,15,12],[S,SZ-22,15,10],[W,WZ,9,9],[B,BZ+32,13,11]]){
     for(let i of [-1,1])for(let k of [-1,1])spot(x+w*.276*i,deckY,z+d*.251*k,min(w,d)*.335,.332)
   }
   for(let [x,y,z] of recorded.lamps)if(x>410&&x<774&&z>=-121&&z<=110&&y<3.7){
     const h=y>deckY+1.02?deckY:ground;spot(x,h,z,2.21,.442)
   }
   const geom=new T.BufferGeometry();geom.setIndex(indices);
   geom.setAttribute('position',new T.Float32BufferAttribute(xy,3));
   geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geom.setAttribute('power',new T.Float32BufferAttribute(col,1));
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{dusk9:nightMix},
    vertexShader:'attribute float power;varying vec3 glow;void main(){glow=vec3(uv,power);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 glow;uniform float dusk9;void main(){float t=max(0.,1.-length(glow.xy));gl_FragColor=vec4(1.,.494,.146,glow.z*t*t*dusk9);}'});
   const centre=new V(590,0,0),o=R8.draw(root,geom,mat,'南岸暖光',false);
   detailCallbacks.push(camera=>{o.visible=nightMix.value>.01&&camera.position.distanceToSquared(centre)<317**2})
 }

 // Piers: the outer boards sit above the water on paired piles. Small
 // craft have a separate low floating stage with a climbable return from sea.
 function pier(m,x,z,w,length){
   let a=z-20,b=z+length;
   deck(m,x,(a+b)*.5,w,b-a,deckY,true);
   for(let s of [-1,1]){
    let p=x+s*(w*.5-.127);
    rail(m,p,z-9.515,p,b-.1);
    for(let v=z-8.511;v<b;v+=8)lamp(m,p,deckY,v,1.352);
    pennant(m,p,deckY,z-11.31,4.515,s>0?lag:papaya,s)
   }
 }
 function steps(m,x,z,w){
   for(let j=0;j<7;j++){
    let v=z+.21+j*.42,y=deckY-.195*(j+1);
    m.panel(x,y-.103,v,w,.206,.423,teak,ipe);
    m.panel(x,y-.02,v+.16,w,.029,.038,gold,brushed);
    R8.floor(x,v,w,.424,y,.211)
   }
   deck(m,x,z+4.939,w+1.4,4,.475,true);
   for(let s of [-1,1]){
    const a=x+s*(w/2-.037);
    m.pole([a,deckY+.948,z-.03],[a,1.36,z+3.029],.038,steel,brushed,9);
    for(let k=0;k<4;k++){
      const y=deckY-.478*k;
      m.pole([a,y-.32,z+k],[a,y+.949,z+k],.034,steel,brushed,8);
      bodyAt(a,z+k,.084,1.025,y-.29,y+.96,'rail')
    }
    m.pipe([[x+s*.42,.48,z+6.52],[x+s*.42,1.16,z+6.633],[x+s*.42,1.132,z+7.193],[x+s*.42,.46,z+7.317],[x+s*.42,-1.42,z+7.317]],.042,steel,brushed,8,14)
   }
   for(let k=0;k<4;k++)m.pole([x-.42,.169-k*.37,z+7.311],[x+.42,.169-k*.37,z+7.311],.034,steel,brushed,9);
   R8.action(x,.16,z+7.28,2.612,'沿扶梯回到浮台',()=>place(x,z+5.665,0,-.094,.475),()=>P.y<.085)
 }
 function tacklePier(){
   let x=B,z=BZ,y=deckY,m=batch('海钓长堤 · 双排桩桥',x,z+10,247),n=batch('海钓长堤 · 饵具屋',x,z+31,76);
   pier(m,x,z,3.42,25);deck(m,x,z+32,15,14,y,true);
   for(let k of [-1,1]){
    rail(m,x+7.3*k,z+25.191,x+7.3*k,z+38.862);
    rail(m,x+7.3*k,z+25.191,x+1.634*k,z+25.191);
    if(k<0)rail(m,x-7.3,z+38.862,x-3.79,z+38.862);
    lamp(m,x+7.147*k,y,z+38.731,1.39);
    if(k<0)ringBuoy(n,x-5.863,y+.609,z+38.747);
    pennant(m,x+k*7,y,z+25.473,4.47,k>0?lag:papaya,k)
   }
   steps(m,x+5.246,z+39,2.369);
   // Main casting gap remains open. Move the ladder and low stage to the east.
   const u=x-4.864,v=z+29.749;
   shell(m,u,v,6.42,6.93,2.941,.57,1);
   tackle1042(u,y,v);
   n.panel(u,y+.522,v,4.363,1.047,.878,lag,ipe,.087);
   n.panel(u,y+1.078,v,4.583,.127,1.068,cream,travertine,.058);
   bodyAt(u,v,4.515,1.059,y,y+1.156,'counter');
   n.panel(u,y+1.232,v-1.602,4.31,2.453,.136,teak,ipe);
   bodyAt(u,v-1.602,4.31,.138,y,y+2.463,'shelf');
   sign(n,u,y+2.617,v-1.48,'公用渔具','PIER   /   TACKLE & BAIT',2.574,'海钓长堤');
   for(let i=0;i<6;i++){
    let a=u-1.673+i*.659;
    n.pole([a,y+.444,v-1.176],[a+.219,y+2.453,v-1.176],.016,ink,plain,6);
    n.pole([a,y+.391,v-1.176],[a+.054,y+.941,v-1.176],.036,cream,plain,8);
    n.hoop(a+.126,y+1.008,v-1.116,.097,.028,i%2?papaya:steel,brushed,'z',12);
    n.disc(a,y+1.254,v,.123,.214,i%2?papaya:seafoam,plain,10);
    n.disc(a,y+1.378,v,.131,.041,salt,plain,10)
   }
   R8.action(u,y,v+1.386,3.351,'渔具屋 · 领用公用钓具',()=>service('fishing'));
   parasol(m,x+4.64,y,z+29.93,2.493,lag);
   sofa(n,x+4.64,z+28.481,3.413);
   for(let k of [-1,1]){
    let a=x+k*5.23;
    n.panel(a,y+.239,z+35.15,1.464,.491,.829,ink,plain,.105);
    n.panel(a,y+.513,z+35.15,1.522,.136,.849,cream,plain,.064);
    bodyAt(a,z+35.15,1.52,.85,y,y+.577,'seat');
    n.disc(a-.996,y+.208,z+35.239,.254,.416,seafoam,plain,14);
    n.hoop(a-.996,y+.423,z+35.239,.254,.023,salt,plain,'y',16);
    n.pipe([[a-1.251,y+.365,z+35.239],[a-.996,y+.683,z+35.239],[a-.741,y+.365,z+35.239]],.015,steel,brushed,6,10);
    if(k<0)n.pole([a,y,z+38.337],[a+.43*k,y+1.973,z+39.657],.023,deep,plain,8)
   }
   for(let i=-3;i<=3;i++)n.panel(x+i*.697,y+.014,z+38.873,.49,.018,.082,gold,brushed);
   m.end();n.end();
   feature('beachFish','海钓长堤',x,y,z+38,PI,-.245,'在长堤尽头瞄准鱼群，等浮漂下沉后提竿。',startFishing,'海钓 · 抛竿收线',4.2)
 }
 function surfRack(m,x,y,z,k){
   for(let i of [-1,1])m.disc(x+i*1.901,y+.772,z-.187,.067,1.558,teak,ipe,8);
   m.panel(x,y+1.22,z-.189,3.986,.139,.133,cedar,ipe);
   m.panel(x,y+.072,z,4.18,.142,.726,cedar,ipe);
   bodyAt(x,z,4.13,.721,y,y+2.574,'boards');
   for(let i=-2;i<=2;i++){
    let u=x+i*.75,h=2.392+.196*cos(i*3.17+k);
    let p=(v,e,g=0)=>[u+.35*e*pow(max(0,sin(PI*v)),.463),y+.084+v*h,z+.237-.297*v+.18*v**7+g];
    const c=[papaya,lag,citrus,berry,seafoam][(i+2+k)%5];
    for(let j=0;j<18;j++){
     let a=j/18,b=(j+1)/18;
     for(let s of [-1,1]){
       m.face(p(a,s),p(b,s),p(b,.139*s,.037),p(a,.139*s,.037),j===13?cream:j===12?ink:c);
       m.face(p(a,s),p(b,s),p(b,s,-.086),p(a,s,-.086),cream);
     }
     m.face(p(a,-.139,.037),p(a,.139,.037),p(b,.139,.037),p(b,-.139,.037),salt);
     m.face(p(a,-1,-.086),p(b,-1,-.086),p(b,1,-.086),p(a,1,-.086),c)
    }
    m.face(p(.07,0,-.095),p(.049,0,-.236),p(.103,0,-.217),p(.18,0,-.092),deep)
   }
 }
 // Lower counter and floats stay within the existing service footprint.
 function float1042(n,x,h,z){
   const v=h+1.398;
   for(let s of [-1,1]){
    n.pipe([[x+s*.559,v+.069,z],[x+s*.439,v+.219,z],[x+s*.263,v+.216,z],[x+s*.186,v+.142,z]],.021,papaya,plain,7,11);
    for(let k=0;k<2;k++){
     const X=x+s*(.56+.06*k);
     n.pole([X-.014,v,z],[X+.014,v,z],k?.107:.124,salt,wool,13)
    }
   }
   for(let i=0;i<5;i++)n.hoop(x+.086*i,v-.152,z+.291,.156-.008*i,.013,0xe6b379,wool,'y',16);
   n.pipe([[x+.752,v,z],[x+.851,v-.079,z+.184],[x+.507,v-.148,z+.317],[x+.081,v-.144,z+.306]],.012,cream,wool,6,13)
 }
 function surfDisplay1042(n,x,y,z){
   // Ripstop pockets, leash cuffs and vent details fit the existing counter.
   for(let s of [-1,1]){
    const U=x+s*5.073,V=z+.351;
    for(let i=-8;i<=8;i++)n.panel(U+i*.243,y+.487,V+.434,.168,.814,.028,i%2?0x3e8077:0x4b9286,ipe);
    for(let k of [-1,1]){
      const a=U+1.681*k;
      for(let j=0;j<4;j++)n.hoop(a,y+1.139+.031*j,V,.182,.014,j===0?deep:gold,wool,'y',17);
      n.panel(a+.101,y+1.279,V-.063,.189,.039,.238,ink,wool,.018);
      n.panel(a+.124,y+1.302,V-.047,.029,.014,.217,steel,brushed)
    }
    for(let j=-1;j<=1;j++){
      const a=x+s*(5.073+j*.88);
      n.panel(a,y+1.216,V+.156,.226,.059,.069,deep,plain,.023);
      for(let e of [-1,1])n.panel(a+e*.061,y+1.36,V+.029,.026,.015,.088,deep,plain,0,[.189,0,-.219*e]);
      n.pipe([[a-.141,y+1.256,V+.066],[a-.121,y+1.131,V+.216],[a+.071,y+1.14,V+.226],[a+.138,y+1.235,V+.103]],.009,deep,wool,5,8)
    }
   }
 }
 function surfCamp(){
   const x=S,z=SZ-22,y=deckY,m=batch('追浪 · 冲浪营',x,z,203),n=batch('追浪 · 板架与桨具',x,z,88);
   surfDisplay1042(n,x,y,z);
   deck(m,x,z,18,13,y,true);shell(m,x,z,19.48,12.198,3.51,1.23);
   for(let k of [-1,1]){
     surfRack(n,x+k*4.923,y,z-2.059,k>0?1:0);
     pennant(m,x+8.713*k,y,z+5.951,4.843,k>0?papaya:lag,k);
     n.panel(x+k*5.073,y+.475,z+.351,4.594,.946,.871,lag,ipe,.041);
     n.panel(x+k*5.073,y+1.023,z+.351,4.695,.174,.971,cream,travertine,.078);
     bodyAt(x+k*5.073,z+.351,4.687,.972,y,y+1.11,'counter');
     for(let j=-1;j<=1;j++){
       let u=x+k*(5.073+j*.88);
       n.disc(u,y+1.18,z+.351,.183,.148,ink,plain,14);
       n.bulb(u,y+1.25,z+.351,.175,.133,.174,j?seafoam:papaya);
       n.hoop(u,y+1.237,z+.493,.073,.012,cream,plain,'z',12)
     }
     R8.action(x+k*5.073,y,z+1.774,3.141,'领用冲浪板与头盔',()=>service('surf'));
     n.panel(x+5.342*k,y+.418,z+4.741,3.956,.187,.746,teak,ipe);
     for(let j of [-1,1])n.panel(x+5.342*k+j*1.417,y+.193,z+4.741,.129,.413,.63,ink);
     bodyAt(x+5.342*k,z+4.741,3.956,.746,y,y+.519,'seat')
   }
   sign(m,x,y+3.029,z+4.824,'追 浪 冲 浪 营','BREAKERS    /    SURF  &  FOIL',4.176,'追 浪 冲 浪 营');
   for(let s of [-1,1])m.disc(x+s*1.753,y+4.029,z+4.824,.031,1.984,gold,brushed,6);
   m.end();n.end();
   feature('beachSurf','追浪冲浪营',x,y,z+2.37,PI,-.071,'踏上电动冲浪板，左右转向穿过七道浮标。',startSurf,'冲浪计时 · 穿过七道浮标',4.92);
   R8.action(x,y,z-4.6,3.14,'冲浪营 · 公用装备',()=>service('surf'))
 }
 function diveScow(x,z){
   // Twin hull launch with a rub rail, split windscreen, antenna and bimini.
   const boat=visibility(group('蓝洞号 · 双体潜水船',root,x,0,z),x,1,z,163),m=model(boat,false);
   const bow=(f,s,k,h)=>[s*1.09+.49*k*min(1,pow(1-f,.61)*2.63),h+f**5*.43,8.4*f-4.2];
   for(let s of [-1,1]){
     for(let i=0;i<24;i++){
      let a=i/24,b=(i+1)/24;
      for(let k of [-1,1])for(let [h,q,c] of [[-.45,.193,ink],[.193,.324,lag],[.324,.444,papaya],[.444,.998,salt]])
       m.face(bow(a,s,k,h),bow(a,s,k,q),bow(b,s,k,q),bow(b,s,k,h),c);
      m.face(bow(a,s,-1,1),bow(a,s,1,1),bow(b,s,1,1),bow(b,s,-1,1),teak,ipe);
      m.pole(bow(a,s,s,.944),bow(b,s,s,.944),.041,ink,plain,6)
     }
     m.panel(s*1.086,.275,-4.147,.91,1.428,.104,cream);
     m.panel(s*1.083,.669,-4.483,.507,.866,.642,deep,plain,.107);
     m.panel(s*1.083,.826,-4.495,.511,.057,.647,papaya);
     for(let k of [-1,1]){
       m.pole([s*1.26,1,k*1.564],[s*1.252,3.178,k*1.816],.054,steel,brushed);
       m.panel(s*.99,1.289,k*.977,.473,.561,1.572,cream,plain,.091)
     }
     m.pipe([[s*1.46,.948,-3.751],[s*1.46,1.517,-3.603],[s*1.46,1.519,1.893],[s*1.193,1.777,3.99]],.029,steel,brushed,7,19)
   }
   m.panel(0,.896,-.274,2.145,.289,7.867,cream);
   m.panel(0,1.539,1.37,1.44,.991,.876,lag,plain,.164);
   m.panel(0,2.371,1.611,2.15,.898,.069,seafoam,shadedGlass,0,[-.441,0,0]);
   m.panel(0,3.216,0,2.87,.134,4.061,salt,plain,.064);
   m.panel(0,3.149,0,2.903,.086,4.094,lag);
   m.disc(0,3.634,0,.039,.834,steel,brushed);m.disc(0,3.99,0,.234,.087,cream);
   ringBuoy(m,0,1.434,-3.833);
   m.end();bodyAt(x,z,3.11,8.24,-.6,3.34,'boat');
   Trips.handlers.push(t=>{if(boat.visible){boat.position.y=.058*sin(t*1.34);boat.rotation.z=.027*sin(.92*t)}})
 }
 function diveHarbour(){
   const x=D,z=DZ,y=deckY,m=batch('蓝洞潜水码头 · 栈桥与船坞',x,z,275),n=batch('蓝洞潜水码头 · 气瓶与脚蹼',x,z+15,74);
   pier(m,x,z,4.026,10);deck(m,x,z+17.5,18,15,y,true);
   shell(m,x,z+16.451,18.04,11.536,3.712,1.154);
   for(let k of [-1,1]){
     rail(m,x+8.81*k,z+10.2,x+8.81*k,z+24.877);
     rail(m,x+8.81*k,z+10.2,x+2.036*k,z+10.2);
     rail(m,x+8.81*k,z+24.877,x+1.52*k,z+24.877);
     lamp(m,x+8.71*k,y,z+24.681,1.411);
     pennant(m,x+k*8.591,y,z+10.523,5.378,k>0?lag:papaya,k);
     ringBuoy(n,x+k*4.976,y+.598,z+24.781);
     const u=x+k*5.273,v=z+16.871;
     n.panel(u,y+.517,v+1.036,4.618,1.05,1.018,ink,ipe,.091);
     n.panel(u,y+1.053,v+1.036,4.726,.127,1.169,cream,travertine,.058);
     bodyAt(u,v+1.036,4.664,1.143,y,y+1.15,'counter');
     n.panel(u,y+.247,v-1.129,4.526,.492,.64,cedar,ipe);
     bodyAt(u,v-1.129,4.58,.651,y,y+1.56,'tanks');
     for(let j=-3;j<=3;j++){
      let a=u+j*.567,b=v-1.153;
      n.disc(a,y+.98,b,.158,.882,j%2?steel:citrus,brushed,12);
      n.bulb(a,y+1.406,b,.155,.118,.155,j%2?steel:citrus,brushed);
      n.disc(a,y+.885,b,.164,.139,deep,plain,12);
      n.disc(a,y+1.51,b,.048,.137,steel,brushed,8);
      n.pole([a-.099,y+1.581,b],[a+.104,y+1.581,b],.044,deep,plain,8);
      n.pipe([[a,y+1.581,b],[a+.194,y+1.656,b+.133],[a+.245,y+.781,b+.195],[a+.114,y+.732,b+.215]],.022,ink,plain,6,10);
      n.bulb(a,y+1.186,v+1.22,.166,.093,.123,j%2?lag:deep);
      for(let s of [-1,1])n.hoop(a+s*.071,y+1.212,v+1.319,.061,.017,j%2?papaya:cream,plain,'z',12);
      n.pipe([[a+.118,y+1.18,v+1.168],[a+.23,y+1.174,v+1.118],[a+.23,y+1.42,v+.831]],.024,papaya,plain,6,6)
     }
     R8.action(u,y,v+2.841,3.712,'领用潜水面镜',()=>service('diving'))
   }
   steps(m,x,z+25,2.96);
   diveScow(x-11.353,z+20.241);
   sign(m,x,y+3.671,z+11.843,'蓝 洞 潜 水 码 头','BLUE HOLE   /   DIVING CENTRE',4.787,'蓝 洞 潜 水 码 头');
   for(let s of [-1,1])m.disc(x+s*2.093,y+4.503,z+11.843,.028,.953,gold,brushed,6);
   m.end();n.end();
   feature('beachDive','蓝洞潜水码头',x,y,z+18.807,PI,-.142,'从双体船边下水，游近海龟、鹰鳐与镰鱼，完成三次拍摄。',startReef,'潜游 · 追光摄礁',5.891);
   R8.action(x,.475,z+30.23,3.236,'潜游 · 追光摄礁',startReef,()=>P.y<1.16);
   R8.action(x,y,z+12.131,3.265,'潜水码头 · 公用装备',()=>service('diving'))
 }

 // Race distance and lateral displacement are orthogonal, in metres. Gates
 // are crossed by the whole motion segment so a slow frame cannot skip one.
 const courseStart=new V(S+4,0,SZ+39),forward=new V(-.954,0,.3).normalize(),right=new V(-forward.z,0,forward.x);
 const track=(d,x,y=0)=>new V(courseStart.x,y,courseStart.z).addScaledVector(forward,d).addScaledVector(right,x);
 const lineYaw=Math.atan2(forward.x,-forward.z),raceLen=151;
 const gates=[4.8,-3.9,5.87,-5.86,-.9,6.13,-4.17].map((x,i)=>({x,d:19+i*20}));
 const signal=group('追浪 · 当前浮标',root);signal.visible=false;
 function buoyRun(){
   const m=batch('追浪 · 七道海上浮标',559,SZ+63,287),n=model(signal,false);
   for(let g of gates)for(let k of [-1,1]){
     let {x,z}=track(g.d,g.x+2.785*k),c=k<0?papaya:lag;
     m.disc(x,.214,z,.414,.802,c,plain,16);
     m.disc(x,.369,z,.421,.148,salt,plain,16);
     m.disc(x,.644,z,.193,.148,ink,plain,12);
     m.hoop(x,.088,z,.509,.079,c,plain,'y',18);
     m.pole([x,.659,z],[x,2.937,z],.03,steel,brushed,8);
     for(let j=0;j<3;j++){
       let a=track(g.d,g.x+2.785*k,2.876-j*.335),b=track(g.d-.112,g.x+3.747*k,2.779-j*.247);
       m.face(a.toArray(),b.toArray(),b.addScaledVector(Y,-.247).toArray(),a.addScaledVector(Y,-.335).toArray(),j===1?salt:c)
     }
     m.disc(x,2.995,z,.069,.147,0xffd061,luminous,8)
   }
   for(let k of [-1,1]){
    n.pole([1.104*k,.779,0],[0,.059,0],.105,0xffd65f,luminous,8);
    n.hoop(2.785*k,-2.82,0,.709,.039,0xfde272,luminous,'y',24)
   }
   signal.rotation.y=PI-lineYaw;m.end();n.end()
 }
 function startSurf(){
   const s={kind:'beachSurf',title:'追浪 · 七门计时赛',exit:'beachSurf',gates,run:false,done:false,d:0,x:0,v:0,side:0,next:0,hits:0,elapsed:0,msg:'',until:0};
   const wake=startSurf.wake||(startSurf.wake=waterTrail());
   function launch(){
    s.run=true;tone(825,.218);Trips.panel([['KeyA','左转',null,'hold'],['KeyW','加速',null,'hold'],['KeyD','右转',null,'hold']])
   }
   function finish(){
    s.done=true;s.run=false;s.v=0;s.side=0;signal.visible=false;
    const total=s.elapsed+3*(7-s.hits);
    s.result=total.toFixed(2);
    if(s.hits>=6){
     if(!data9.best||total<data9.best){data9.best=total;Trips.store()}
     win('surf');chime()
    }else tone(211,.334);
    Trips.panel([['KeyQ','再来一次',()=>startSurf(),'main'],['KeyE','上岸',()=>Trips.leave()]])
   }
   s.buttons=[['KeyE','出发',launch,'main']];
   s.down=(x)=>{s.finger=x};
   s.drag=(x)=>{if(s.run)s.dragX=clamp((x-s.finger)*3.05,-1,1)};
   s.up=()=>{s.dragX=0};
   s.tick=(dt,axis)=>{
    if(s.run){
     const steer=clamp(axis.h+(s.dragX||0),-1,1);
     let left=dt;
     while(left>1e-6&&s.run){
      const t=min(left,.025),oldD=s.d,oldX=s.x;
      s.v+=((8.14+2.58*max(0,axis.v))-s.v)*(1-Math.exp(-3.18*t));
      s.side+=(steer*8.81-s.side)*(1-Math.exp(-8.82*t));
      s.x=clamp(s.x+s.side*t,-9,9);s.d=min(raceLen,s.d+s.v*t);s.elapsed+=t;
      let g=gates[s.next];
      if(g&&s.d>=g.d){
       const at=L(oldX,s.x,(g.d-oldD)/max(1e-6,s.d-oldD)),good=abs(at-g.x)<=2.58;
       s.next++;s.hits+=+good;s.until=s.t+.539;s.msg=good?'穿标成功':'漏标　+3 秒';
       tone(good?726:174,.181);if(good)tone(951,.114,.053,.084)
      }
      if(s.d>=raceLen)finish();
      left-=t
     }
    }
    let g=gates[s.next];
    if(g){
     signal.visible=true;signal.position.copy(track(g.d,g.x,3.218+.126*sin(s.t*4)));
    }else signal.visible=false;
    let p=track(s.d,s.x,.022);
    P.x=p.x;P.z=p.z;P.y=p.y;P.yaw=lineYaw+.42*Math.atan2(s.side,max(s.v,4));P.pitch=-.125;
    if(s.done){
     const best=data9.best?'　个人最佳 '+data9.best.toFixed(2)+' 秒':'';
     Trips.status((s.hits>=6?'完赛':'再试一次')+'　'+s.hits+' / 7　'+s.result+' 秒','用时 '+s.elapsed.toFixed(2)+' 秒，漏标罚时 '+(7-s.hits)*3+' 秒'+best,1)
    }else if(!s.run)Trips.status('穿过 6 道浮标即可过关','出发后自动前进。按住 A / D 或左右滑动转向，穿过金色箭头下方。');
    else{
     const gap=g?g.x-s.x:0,dir=abs(gap)<1.22?'对准了':(gap<0?'← 左移 ':'右移 → ')+abs(gap).toFixed(1)+' 米';
     Trips.status('命中 '+s.hits+' / 7　'+s.elapsed.toFixed(1)+' 秒　'+Math.round(s.v*3.6)+' km/h',
       s.until>s.t?s.msg:g?'第 '+(s.next+1)+' 门　'+Math.ceil(g.d-s.d)+' 米　·　'+dir:'冲过终点！',s.d/raceLen)
    }
   };
   s.enter=()=>s.tick(0,{h:0,v:0});
   s.lens=()=>{
    if(s.done){Trips.gaze(track(s.d+3.98,s.x+2.931,1.945),track(s.d,s.x,1.019),49);return}
    const d=s.d,x=s.x,offset=innerWidth<innerHeight?.244:.116;
    const centre=L(x,gates[s.next]?.x??x,offset);
    Trips.gaze(track(d-5.681,x,3.219),track(d+6.897,centre,1.088),61,-s.side*.006)
   };
   s.cast=t=>{
    positionRider(state.seat,P.x,P.y,P.z,P.yaw,'电动冲浪板',s.v,t,false,true,-s.side*.0246);
    wake(t,s.run,P.x,P.z,P.yaw,s.v)
   };
   s.net=()=>({done:+s.done,d:s.d,x:s.x,angle:s.side,speed:s.v});
   s.free=()=>{
    signal.visible=false;wake(s.t,false);
    partnerModels[state.seat].root.visible=fleets[state.seat].foil.root.visible=false
   };
   return Trips.begin(s)
 }
 // Spectators see the other rider standing on their board. Keep interpolation
 // from actorsUpdate, even when a room packet arrives between renders.
 Trips.handlers.push(t=>{
   const peer=Trips.peer();
   if(peer?.kind!=='beachSurf'||Trips.active?.draw)return;
   const i=1-state.seat,avatar=partnerModels[i].root;
   if(!avatar.visible)return;
   const p=avatar.position,bank=clamp(Number(peer.angle)||0,-9,9)*-.0246;
   positionRider(i,p.x,p.y,p.z,PI-avatar.rotation.y,'电动冲浪板',clamp(Number(peer.speed)||0,0,11),t,false,true,bank)
 });
 function rescueStation(){
   const x=R,z=RZ-18.1,m=batch('红帆 · 岸上救护站',x,z,217),n=batch('红帆 · 救护设备',x,z,77),y=4.648;
   deck(m,x,z,7.419,5.82,y);guard1042(n,x,y,z);
   for(let k of [-1,1]){
    let u=x+k*3.174;
    for(let s of [-1,1]){
     m.pole([u+.305*k,1.463,z+s*2.47],[u,y,z+s*2.264],.173,papaya,ipe,10);
     m.disc(u+.305*k,1.744,z+s*2.47,.244,.324,cream,travertine,10);
     bodyAt(u+.21*k,z+s*2.34,.53,.526,1.47,y,'post');
     m.pole([u,1.697,z+s*2.358],[u,y-.273,z-s*2.264],.09,cream,ipe,8)
    }
    rail(m,u+.39*k,z-2.622,u+.39*k,z+2.722,y);
    rail(m,u+.39*k,z-2.622,x+k*.937,z-2.622,y);
    m.panel(u,y+1.16,z-1.41,.173,2.341,2.35,berry,ipe);
    bodyAt(u,z-1.411,.19,2.341,y,y+2.355,'wall');
    m.disc(u,y+1.242,z+2.087,.089,2.539,cream,ipe,10);
    bodyAt(u,z+2.087,.19,.19,y,y+2.529,'post');
    pennant(m,u,y+2.66,z+2.012,2.336,k>0?papaya:citrus,k);
    ringBuoy(n,x+k*2.432,y+.527,z+2.983);
    // The communications and towel cabinets occupy the original seats.
    bodyAt(x+k*2.317,z-.85,1.267,.727,y,y+.642,'seat')
   }
   rail(m,x-3.54,z+2.793,x+3.54,z+2.793,y);
   m.panel(x,y+2.571,z,8.82,.199,6.674,cream,ipe,.076);
   m.panel(x,y+2.675,z,8.874,.096,6.75,berry,plain);
   bodyAt(x,z,8.862,6.715,y+2.472,y+2.734,'roof');
   sign(m,x,y+2.379,z+3.307,'海 岸 救 护 站','LIFEGUARD    /    SOUTH BEACH',3.888,'',true);
   n.panel(x,y+1.356,z+2.831,1.16,1.16,.09,berry);
   for(let k=0;k<2;k++)n.panel(x,y+1.356,z+2.889,k?.847:.269,k?.269:.847,.028,salt);
   // Solid stairs meet the north landing without an abrupt last step.
   let bottom=z-2.91-14*.392;
   for(let j=0;j<14;j++){
    const b=L(ground,y,(j+1)/14),v=bottom+.392*(j+.5);
    m.panel(x,b-.081,v,1.853,.162,.396,teak,ipe);R8.floor(x,v,1.851,.397,b,.178)
   }
   for(let k of [-1,1]){
    let u=x+k*.91;
    m.pole([u,ground+1.117,bottom],[u,y+1.077,z-2.871],.046,cream,ipe,8);
    m.pole([u,ground-.083,bottom],[u,y-.254,z-2.871],.112,cedar,ipe,8);
    for(let j=0;j<=7;j++){
     let b=L(ground,y,j/7),v=bottom+.784*j;
     m.disc(u,b+.51,v,.046,1.14,cream,ipe,8);
     bodyAt(u,v,.112,.794,b-.259,b+1.12,'rail')
    }
   }
   // First aid packs, folded stretcher and rescue torpedo.
   n.panel(x,ground+.573,z,4.67,1.149,1.36,berry,ipe,.149);
   n.panel(x,ground+1.167,z,4.84,.119,1.418,cream,travertine,.05);
   bodyAt(x,z,4.74,1.394,ground,ground+1.24,'counter');
   for(let k of [-1,1]){
    const u=x+1.424*k;
    n.panel(u,ground+1.469,z,.786,.473,.342,salt,plain,.082);
    n.panel(u,ground+1.469,z+.182,.264,.076,.018,berry);
    n.panel(u,ground+1.469,z+.181,.076,.264,.018,berry);
    n.pipe([[u-.157,ground+1.659,z],[u-.119,ground+1.798,z],[u+.119,ground+1.798,z],[u+.157,ground+1.659,z]],.021,ink,plain,6,10);
    n.pole([x-1.73,ground+.53,z+1.491+.319*k],[x+1.73,ground+.53,z+1.491+.319*k],.044,steel,brushed)
   }
   n.panel(x,ground+.536,z+1.491,2.581,.103,.637,citrus,wool,.038);
   n.bulb(x,ground+1.398,z,.829,.156,.168,papaya);float1042(n,x,ground,z);
   bodyAt(x,z+1.491,3.36,.663,ground,ground+.624,'stretcher');
   R8.action(x,y,z+.809,2.41,'瞭望台 · 眺望海岸',()=>rest(x,z+1.768,y+1.635,'红帆 · 瞭望台'),()=>P.y>4);
   R8.action(x,ground,z+2.483,3.115,'救护站 · 海岸服务',()=>service('rescue'));
   for(let k of [-1,1]){
    let u=x+k*2.75,v=RZ-9.838;
    pennant(m,u,groundY(u,v),v,3.813,papaya,k);
    ringBuoy(n,u,groundY(u,v)+1.131,v+.126);
   }
   sign(m,x+5.433,3.298,z+3.87,'救生圈训练','THROWING   /   PRACTICE',2.478,'救生圈训练',true);
   m.disc(x+5.433,2.487,z+3.87,.092,1.929,cedar,ipe,8);
   bodyAt(x+5.433,z+3.87,2.574,.148,ground,3.73,'sign');
   m.end();n.end();
   feature('beachRescue','南岸救护站',x,ground,z+5.437,0,-.017,'高脚屋下提供救护服务。对准海上的训练浮标，练习投掷救生圈。',startRescue,'救生圈 · 瞄准浮标',2.941);
   R8.action(x,ground,RZ-8.927,3.239,'救生圈 · 瞄准浮标',startRescue)
 }
 function rescueKit(){
   const kit=group('救生圈 · 靶标演练',root,R,0,RZ-2);
   const mark=group('训练浮标',kit),aim=group('预判落点',kit),lifering=group('投掷圈',kit),ripple=group('入水波纹',kit);
   let m=model(mark,false);
   m.bulb(0,.186,0,.312,.587,.312,citrus);m.disc(0,.484,0,.271,.087,berry,plain,14);
   m.disc(0,.924,0,.036,.616,ink,plain,8);m.panel(.192,1.078,0,.393,.25,.034,papaya);m.hoop(0,.086,0,1.237,.039,0xffdb76,luminous,'y',32);m.end();
   m=model(aim,false);m.hoop(0,0,0,.454,.044,0xffffff,luminous,'y',32);m.disc(0,0,0,.075,.099,0xffffff,luminous,12);m.end();
   m=model(lifering,false);ringBuoy(m,0,0,0,.445);m.end();
   m=model(ripple,false);m.hoop(0,0,0,.642,.021,salt,luminous,'y',32);m.end();
   kit.visible=false;return {kit,mark,aim,lifering,ripple}
 }
 function startRescue(){
   const {kit,mark,aim,lifering,ripple}=startRescue.asset||(startRescue.asset=rescueKit());
   const s={kind:'beachRescue',title:'南岸救护站 · 抛圈训练',exit:'beachRescue',phase:'aim',x:0,z:6.5,hits:0,round:0,age:0,done:false};
   const goals=[[2.481,10.81],[-2.26,13.779],[1.932,8.53]];
   function toss(){
    if(s.phase!=='aim')return;
    s.phase='throw';s.age=0;s.launch=s.z*.046+.632;tone(452,.132)
   }
   s.drag=(x,y,dx)=>{if(s.phase==='aim')s.x=clamp(s.x+dx*10/min(innerWidth,innerHeight),-4.6,4.6)};
   s.tap=toss;
   s.buttons=[['KeyA','向左',null,'hold'],['KeyE','抛圈',toss,'main'],['KeyD','向右',null,'hold']];
   s.enter=()=>{kit.visible=true;s.tick(0,{h:0})};
   s.tick=(dt,input)=>{
     s.age+=dt;
     const goal=goals[min(2,s.round)];
     const span=min(1,cam.aspect*1.38);
     s.targetX=goal[0]*span+.339*sin(s.t*1.351);s.targetZ=goal[1]+.174*sin(s.t*1.876);
     mark.position.set(-s.targetX,.085+.059*sin(s.t*3),s.targetZ);
     aim.visible=s.phase==='aim';ripple.visible=s.phase==='splash';
     if(s.phase==='aim'){
       s.x=clamp(s.x+input.h*dt*3.721,-4.6*span,4.6*span);s.z=10.882-4.349*cos(1.277*s.age);
       aim.position.set(-s.x,.134,s.z);
       lifering.position.set(-.674,1.511,1.742);lifering.rotation.set(1.153,.15,s.t*.134)
     }else if(s.phase==='throw'){
       const a=clamp(s.age/s.launch,0,1);
       lifering.position.set(L(-.674,-s.x,a),L(1.511,.105,a)+4.905*s.launch**2*a*(1-a),L(1.742,s.z,a));
       lifering.rotation.set(L(1.153,PI/2,a),.15*(1-a),s.age*5.9);
       if(a>=1){
        s.hit=hypot(s.targetX-s.x,s.targetZ-s.z)<=1.237;
        s.hits+=+s.hit;s.phase='splash';s.age=0;tone(s.hit?882:183,.271)
       }
     }else if(s.phase==='splash'){
       ripple.position.set(-s.x,.084,s.z);ripple.scale.setScalar(1+s.age*1.772);
       lifering.position.y=.122+.039*sin(s.t*5.3);
       if(s.age>1.232){
         if(s.hit)s.round++;
         if(s.hits===3){
           s.phase='done';s.done=true;win('rescue');chime();
           Trips.panel([['KeyQ','再练一轮',startRescue],['KeyE','返回救护站',()=>Trips.leave(),'main']])
         }else{s.age=0;s.phase='aim'}
       }
     }
     const d=hypot(s.targetX-s.x,s.targetZ-s.z);
     const text=s.done?'三次命中，训练完成':s.phase==='throw'?'救生圈飞行中':s.phase==='splash'?s.hit?'命中！':'落点偏了，再试一次':d<1.068?'白圈进了金环，现在抛圈！':'左右调整方向，等白圈移进金环再抛出。';
     Trips.status('抛圈命中　'+s.hits+' / 3',text,s.hits/3)
   };
   s.lens=()=>Trips.gaze(new V(R,5.192,RZ-5.207),new V(R,1.271,RZ+6.65),48);
   s.free=()=>{kit.visible=false};
   return Trips.begin(s)
 }

 // Fishing rig is local to the last metre of the pier. It is built only once.
 // In this south-facing view a rightward gesture decreases local X.
 function startFishing(){
  const {group,model,plain,brushed,luminous,lerp:L,smooth:S}=R8;
  const X=445,Z=shore(X)+38,radius=1.32;
  function build(){
   const root=group('南岸 · 海钓',scene,X,0,Z);
   function part(name,fn,parent=root){
    const g=group(name,parent),m=model(g,false);fn(m);m.end();return g
   }
   const gold=0xd79845,carbon=0x182e35,silver=0xe1e7d9;
   const rod=part('海竿 · 导环与软木手柄',m=>{
    m.pole([0,0,0],[0,0,.66],.046,0xad7445,R8.oak);
    for(let z of [.05,.24,.3,.48,.61,.65])m.pole([0,0,z],[0,0,z+.023],.048,z>.6?gold:carbon,brushed);
    const p=f=>[0,-.16*f*f, .66+1.96*f];
    for(let i=0;i<12;i++){
     const f=i/12,b=p(f);
     m.pole(b,p(f+1/12),.027-.018*f,i%4===3?0x257478:carbon,brushed,10);
     if(i%2===0){
      m.pole(b,p(f+.019),.029-.018*f,gold,brushed);
      m.hoop(0,b[1]-.06+.028*f,b[2],.035-.019*f,.006,silver,brushed,'z',14)
     }
    }
    m.hoop(0,-.18,2.62,.015,.005,gold,brushed,'z',16);
    m.pole([0,-.02,.5],[0,-.151,.589],.021,carbon);
    m.bulb(0,-.157,.58,.074,.082,.095,carbon,brushed);
    m.pole([0,-.132,.597],[0,-.132,.753],.072,gold,brushed,20);
    m.pole([0,-.132,.665],[0,-.132,.737],.075,silver,brushed,20);
    m.pipe([[-.062,-.12,.641],[-.092,-.09,.746],[0,-.045,.786],[.087,-.079,.74],[.062,-.12,.641]],.008,silver,brushed)
   });
   const handle=part('摇柄',m=>{
    m.pole([0,0,0],[.105,0,0],.015,gold,brushed);
    m.pole([.105,0,0],[.158,.105,0],.013,carbon);
    m.pole([.14,.105,0],[.23,.105,0],.026,carbon)
   },rod);
   handle.position.set(.042,-.15,.583);
   const bob=part('丹顶浮子',m=>{
    m.disc(0,.072,0,.016,.56,carbon,plain,8);
    m.bulb(0,.015,0,.089,.157,.089,0xfff3ca);
    m.disc(0,.033,0,.091,.058,0xe44d24,luminous,20);
    m.disc(0,.227,0,.029,.144,0xff5721,luminous,12);
    m.disc(0,.304,0,.029,.036,0xffed75,luminous,12);
    m.bulb(0,.353,0,.048,.051,.048,0xff5d32,luminous)
   });
   const thread=new T.BufferAttribute(new Float32Array(25*3),3).setUsage(T.DynamicDrawUsage);
   const line=new T.Line(new T.BufferGeometry().setAttribute('position',thread),
     new T.LineBasicMaterial({color:0xfff8d2,transparent:true,opacity:.89,depthWrite:false}));
   line.frustumCulled=false;root.add(line);
   const mark=new T.MeshBasicMaterial({color:0xffcf6c,vertexColors:true});
   const aim=part('落点',m=>{
    m.hoop(0,0,0,.45,.033,0xffffff,mark,'y',48);
    m.disc(0,0,0,.087,.051,0xffffff,mark,16);
    for(let i of [-1,1]){
     m.panel(.49*i,0,0,.34,.054,.058,0xffffff,mark);
     m.panel(0,0,.49*i,.058,.054,.34,0xffffff,mark)
    }
   });
   const shoal=part('觅食水圈',m=>{
    for(let j=0;j<12;j++){
     const p=k=>[radius*cos(k),.003,radius*sin(k)];
     const a=j*PI/6;
     m.pipe([p(a),p(a+.21),p(a+.41)],.024,0xfff3d1,luminous,5,6)
    }
   });
   const shade=new T.MeshBasicMaterial({color:0x063f4c,transparent:true,opacity:.41,side:T.DoubleSide,depthWrite:false});
   const shadows=part('游鱼剪影',m=>{
    for(let [x,z] of [[-.37,-.16],[.28,.26],[-.02,-.55],[.42,-.19]]){
     m.bulb(x,0,z,.239,.012,.057,0xffffff,shade);
     m.face([x-.19,0,z-.016],[x-.315,0,z-.075],[x-.315,0,z+.075],[x-.19,0,z+.016],0xffffff,shade)
    }
   },shoal);
   const foam=part('涟漪',m=>{
    for(let j=0;j<16;j++){
     const a=j*TAU/16,k=.68+.27*cos(3.18*j);
     m.bulb(k*cos(a),.036,k*sin(a),.031,.035,.083,0xe4fff6,luminous,[0,-a,0]);
     m.bulb(.42*cos(a),.16+.17*sin(5.8*j),.42*sin(a),.017,.045,.018,0xe4fff6,luminous)
    }
   });
   // Cross sections from tail stock to jaw, with the gold stripe following the flank.
   const fish=part('金线鲷',m=>{
    const body=[[-.25,.009,.023],[-.169,.008,.056],[-.08,.007,.097],[.026,.01,.116],[.124,.008,.108],[.207,.004,.084],[.265,-.005,.053],[.313,-.018,.017]];
    const point=([x,y,r],a)=>[x,y+r*sin(a),r*.568*cos(a)];
    const colors=[0xffbb32,0xfeaa5e,0xf68d70,0xe47052,0xbe5b48,0xad5246,0xad5246,0xbe5b48,0xe47052,0xf68d70,0xfeaa5e,0xffbb32];
    for(let i=1;i<body.length;i++)for(let j=0;j<24;j++){
     const a=j*PI/12,b=(j+1)*PI/12;
     const c=colors[j]||(j===12||j===23?0xffdc63:j===13||j===22?0xffd7bd:0xe3e3cf);
     m.face(point(body[i-1],a),point(body[i],a),point(body[i],b),point(body[i-1],b),c,brushed)
    }
    for(let k of [-1,1]){
     m.bulb(.226,.026,.038*k,.025,.026,.011,0xfde18f,brushed);
     m.bulb(.226,.026,.046*k,.018,.018,.009,0x0c1921,brushed);
     m.bulb(.232,.034,.054*k,.004,.004,.002,0xfff4d2,luminous);
     m.pipe([[.143,.067,.043*k],[.123,.021,.062*k],[.153,-.056,.044*k]],.004,0xbb634b);
     m.face([.107,.006,.065*k],[.084,-.021,.065*k],[-.043,-.067,.094*k],[-.011,-.041,.09*k],0xda8152);
     m.pipe([[.255,-.038,.022*k],[.293,-.025,.014*k],[.316,-.017,0]],.003,0x873d35)
    }
    m.face([-.194,.044,0],[-.102,.119,0],[.081,.167,0],[.116,.089,0],0xef9059);
    for(let i=0;i<10;i++)m.pole([.11-.024*i,.081,0],[.08-.024*i,.169-.0063*i,0],.0025,0xfbb678,plain,5);
    m.face([-.17,-.029,0],[-.144,-.112,0],[-.048,-.112,0],[.011,-.076,0],0xee9767)
   });
   const tail=part('尾鳍',m=>{
    for(let k of [-1,1]){
     m.face([.013,0,0],[.01,k*.022,0],[-.138,k*.112,0],[-.099,k*.023,0],0xe87545);
     m.face([.009,.018*k,0],[.011,.023*k,0],[-.145,.12*k,0],[-.137,.101*k,0],0xffc948)
    }
   },fish);
   tail.position.set(-.245,.009,0);
   return {root,rod,handle,bob,thread,mark,aim,shoal,shadows,foam,fish,tail}
  }
  const s={kind:'beachFish',exit:'beachFish',title:'栈桥海钓 · 金线鲷',pad:true,
   phase:'aim',age:0,aimX:0,aimZ:8,schoolX:0,schoolZ:12,onTarget:false,tension:0,range:0,won:false};
  const rodTip=new V(),lip=new V(),eye=new V(X,3.47,Z),focus=new V(),ray=new T.Raycaster(),pointer=new T.Vector2();
  const labels={miss:'鱼群散开了',early:'提竿太早',late:'鱼饵被叼走了',snap:'鱼线绷断了',loose:'鱼脱钩了'};
  const action=['KeyE',()=>s.phase==='aim'?'抛竿':s.phase==='caught'?'放流':labels[s.phase]?'重投':'提竿',press,'main'];
  const reset=['KeyQ','重选落点',()=>change('aim')];
  function change(phase){
   s.phase=phase;s.age=0;
   if(phase==='fight'){
    s.range=s.aimZ;s.tension=.34;s.strain=0;s.slack=0;tone(724);
    Trips.panel([['Space','按住收线',null,'hold'],reset])
   }else if(phase==='caught'){
    Trips.panel([action,['KeyF','拍照',()=>Trips.snapshot('蓝莓岸 · 金线鲷')]]);
    if(!s.won){s.won=true;win('fishing')}
   }else if(phase==='land'||phase==='release')Trips.panel([]);
   else if(phase==='aim'||labels[phase]){
    Trips.panel([action]);
    if(phase!=='aim')tone(186,.33);else{target();s.tension=0}
   }else if(phase==='bite'){tone(960,.19);tone(1250,.2,.08,.16)}
   else if(phase==='cast'){s.won=false;Trips.panel([reset]);tone(308,.15)}
   else if(phase==='wait'){Trips.panel([action,reset]);tone(452,.12)}
  }
  function press(){
   if(s.phase==='aim'){
    s.cm=Math.round(41+6*cos(s.t*1.24+s.aimX));s.hit=s.onTarget;s.delay=1.35+.56*(1+sin(s.t*1.7));change('cast')
   }else if(s.phase==='wait')change('early');
   else if(s.phase==='bite')change('fight');
   else if(s.phase==='caught')change('release');
   else if(labels[s.phase])change('aim')
  }
  function target(){
   const span=min(3.3,cam.aspect*3.7);
   s.aimX=clamp(s.aimX,-span,span);s.aimZ=clamp(s.aimZ,6.5,15);
   s.schoolX=span*.7*sin(.44*s.t+.95);
   s.schoolZ=11.6+1.16*sin(.57*s.t);
   s.onTarget=hypot(s.aimX-s.schoolX,s.aimZ-s.schoolZ)<=radius
  }
  s.down=s.drag=(x,y)=>{
   if(s.phase!=='aim')return;
   ray.setFromCamera(pointer.set(x,y),cam);
   const d=ray.ray.direction,r=3.35/max(.05,-d.y);
   s.aimX=r*d.x;s.aimZ=r*d.z;target()
  };
  function step(dt,axis){
   s.age+=dt;
   if(s.phase==='aim'){
    s.aimX-=axis.h*dt*3.25;s.aimZ+=axis.v*dt*4.52;target()
   }else if(s.phase==='cast'&&s.age>=.84)change(s.hit?'wait':'miss');
   else if(s.phase==='wait'&&s.age>=s.delay)change('bite');
   else if(s.phase==='bite'&&s.age>2.1)change('late');
   else if(s.phase==='fight'){
    // Reel against alternating runs. Slack and overload each have a grace period.
    const pull=.5+.5*sin(3.64*s.age+.45),reeling=keys.has('Space');
    s.tension=clamp(s.tension+dt*((reeling?.265:-.566)+.263*pull),0,1);
    s.strain=s.tension>.96?s.strain+dt:0;s.slack=s.tension<.055?s.slack+dt:0;
    s.range=clamp(s.range+dt*((reeling?-3.66:.22)+.84*pull),2.52,15);
    if(reeling)rig.handle.rotation.x-=dt*12;
    if(s.strain>.29)change('snap');
    else if(s.slack>2.15)change('loose');
    else if(s.range<=2.52)change('land')
   }else if(s.phase==='land'&&s.age>=.88)change('caught');
   else if(s.phase==='release'&&s.age>=1.19){s.aimX=0;s.aimZ=8;change('aim')}
  }
  function status(){
   const p=s.phase;
   if(p==='aim')Trips.status(s.onTarget?'落点合适 · 可以抛竿':s.aimZ.toFixed(1)+' 米 · 对准鱼群',
    s.onTarget?'鱼群就在绿圈下方，趁现在抛竿。':'点水面或用摇杆、WASD 移动准星，对准白圈。');
   else if(p==='cast')Trips.status('抛竿 · '+s.aimZ.toFixed(1)+' 米','');
   else if(p==='wait')Trips.status('等鱼咬钩','先别提竿，等浮漂沉下去。');
   else if(p==='bite')Trips.status('咬钩了！','现在提竿！',1-s.age/2.1);
   else if(p==='fight')Trips.status(s.range.toFixed(1)+' 米 · 张力 '+Math.round(s.tension*100)+'%',
    s.tension>.72?'太紧！松手放线，降到 35% 再收。':s.tension<.24?'鱼线松了，马上按住收线！':'按住收线，松手降张力。保持在 25% 到 75%。',s.tension);
   else if(p==='land')Trips.status('上鱼了！','');
   else if(p==='caught')Trips.status('金线鲷 · '+s.cm+' 厘米','拍张照片，放它回到海里吧。');
   else if(p==='release')Trips.status('回到鱼群','');
   else Trips.status(labels[p],p==='miss'?'对准白圈，准星变绿再抛竿。':p==='snap'||p==='loose'?'下一次试试收一秒，松一秒。':'浮漂沉入水中后再提竿。')
  }
  function render(){
   const p=s.phase,t=s.t,a=s.age,aiming=p==='aim',cast=p==='cast',fight=p==='fight',release=p==='release';
   const land=p==='land'?S(0,.88,a):p==='caught'||release?1:0,q=release?clamp(a/.86,0,1):0;
   const {rod,bob,aim,mark,shoal,shadows,foam,fish,tail,thread}=rig;
   const f=cast?clamp(a/.84,0,1):aiming||labels[p]||release?0:1;
   const d=fight?s.range:land||p==='land'?2.52:s.aimZ;
   const surge=fight?(a+.26)%2.26:0,jump=surge<.71?sin(PI*surge/.71):0;
   const h=fight?s.tension:0;
   const x=fight?(s.aimX*.72+.94*sin(a*2.52))*S(2.52,10,d):p==='land'||land?0:s.aimX;
   rod.position.set(-min(.32,cam.aspect*.39),2.99,.201);
   rod.rotation.set(-.194-.018*sin(t*2.73)+.142*h-(cast?.43*sin(PI*min(1,f*2.46)):0),-.148+.045*x,0,'YXZ');
   rodTip.set(0,-.18,2.62).applyQuaternion(rod.quaternion).add(rod.position);
   aim.visible=aiming;aim.position.set(s.aimX,.119,s.aimZ);mark.color.set(s.onTarget?0x77ff95:0xffb72c);
   shoal.visible=aiming||cast;shoal.position.set(s.schoolX,.097,s.schoolZ);
   shadows.position.set(.16*sin(1.7*t),-.014,.12*cos(1.39*t));shadows.rotation.y=t*.86;
   const off=p==='bite'?-.57*S(0,.21,a):.045+.032*sin(3.87*t)-.098*pow(max(0,sin(t*6)),8);
   bob.visible=!fight&&!land&&p!=='land';
   bob.position.set(L(rodTip.x,x,f),L(rodTip.y-.77,off,f)+3.67*f*(1-f),L(rodTip.z,d,f));
   bob.rotation.z=.14*sin(t*4);
   fish.visible=(fight||p==='land'||land>0)&&q<1;
   fish.scale.setScalar((s.cm||41)/70);
   const lift=land*(1-q);
   fish.position.set(L(x,L(.057,-.41,q),land),L(-.065+jump*.83,2.52,lift)+4.52*q*(1-q),L(d,L(1.62,5.37,q),land));
   fish.rotation.set(.092*sin(12*t),.29+.23*sin(t*4),L(.16+.27*sin(t*7),1.01+.118*sin(6*t),lift)-q*.72,'YXZ');
   tail.rotation.y=.52*sin(22*t);
   foam.visible=aiming||p==='bite'||p==='wait'||fight||release&&q>.91;
   const scale=.52+.48*sin(t*5.3);
   foam.position.set(aiming?s.schoolX:release?-.41:x,.084,aiming?s.schoolZ:release?5.37:d);
   foam.scale.setScalar(fight?.64+.47*jump:p==='bite'||release?1:aiming?.45+.53*scale:.22+.28*scale);
   if(fish.visible&&!release)lip.set(.313,-.018,0).multiplyScalar(fish.scale.x).applyQuaternion(fish.quaternion).add(fish.position);
   else lip.copy(bob.position).y+=.34;
   for(let j=0;j<thread.count;j++){
    const k=j/(thread.count-1);
    thread.setXYZ(j,L(rodTip.x,lip.x,k),L(rodTip.y,lip.y,k)-k*(1-k)*(.98-.857*h)*f,L(rodTip.z,lip.z,k))
   }
   thread.needsUpdate=true;
   const track=fight?S(0,.43,a):p==='land'||land?1:0;
   focus.set(X+.31*x*track,L(.63,2.52,land),Z+L(10.4,L(d,1.62,land),track));
   if(release)focus.set(X-.1*q,L(2.52,.63,q)+2.07*q*(1-q),Z+L(1.62,10.4,q*q))
  }
  // Trips.begin frees an earlier trip before enter, including a manual restart.
  let rig;
  s.enter=()=>{
   rig=startFishing.rig||(startFishing.rig=build());rig.root.visible=true;
   target();change('aim');render();status()
  };
  s.tick=(dt,axis)=>{step(dt,axis);render();status()};
  s.lens=()=>Trips.gaze(eye,focus,53);
  s.free=()=>{rig.root.visible=false};
  s.net=()=>({done:+s.won});
  return Trips.begin(s)
 }

 // Court, open equipment hut and tidal sand garden. Coordinates inside each
 // precinct are metres above a shallow bed of raked sand.
 function sportsBeach(){
  const {group,model,plain,ipe,oak,brushed,wool,luminous,plaque,visibility,action}=R8;
  const cream=0xfff2d4,sunflower=0xffb636,melon=0xeb5b3c,seaGlass=0x09ada4,
    petrol=0x145559,bay=0x227497,copper=0xc48a55,timber=0xa5643f,night=0x163442;
  const ink=[melon,seaGlass,sunflower,bay],Y0=1.68,B=shore(486)-28,K=shore(512)-27;
  const sand=R8.finish('排球场 · 珊瑚砂',islandTextures.sand,[.41,.43,.41],5.57,.172,11,0x10100c,.9);
  function site(name,X,Z,reach=189){
   const base=visibility(group(name,root,X,Y0,Z),X,Y0,Z,reach),
     close=visibility(group(name+' · 细部',base),X,Y0,Z,64);
   function body(x,z,w,d,h,lo=-.08,kind='structure',yaw=0){
    bodyAt(X+x,Z+z,w,d,Y0+lo,Y0+h,kind,yaw)
   }
   function bed(w,d,corner,col){
    const m=model(base,false),a=[];
    for(let i=0;i<4;i++)for(let j=0;j<=6;j++){
     const t=PI*.5*(i+j/6);
     a.push([(w-corner)*(i===0||i===3?1:-1)+corner*cos(t),(d-corner)*(i<2?1:-1)+corner*sin(t)])
    }
    for(let i=0;i<a.length;i++){
     const p=a[i],q=a[(i+1)%a.length];
     const at=(v,t,h)=>[v[0]*t,h,v[1]*t];
     m.face([0,0,0],at(q,1,0),at(p,1,0),[0,0,0],col,sand);
     m.face(at(p,1,0),at(q,1,0),at(q,1.022,-.082),at(p,1.022,-.082),col,sand)
    }
    body(0,0,2*w,2*d,0,-.14,'slab');m.end()
   }
   return {base,close,body,bed,m:model(base),fine:model(close)}
  }
  const court=site('海风排球场',486,B),hut=site('海风运动屋',472.12,shore(472.12)-32),park=site('小小筑城师',512,K);
  court.bed(10.55,11.53,3.7,0xffead4);
  hut.bed(3.852,4.22,1.28,0xf5dfbe);
  park.bed(11.93,10.01,5.25,0xffecd4);
  // A cord that sags under cloth pennants.
  function flags(m,a,b,count,drop,size){
   const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-drop*4*t*(1-t),a[2]+(b[2]-a[2])*t];
   m.pipe([at(0),at(.25),at(.5),at(.75),at(1)],.012,cream,plain,5,16);
   for(let j=0;j<count;j++){
    const t=(j+.5)/count,p=at(t-.39/count),q=at(t+.39/count),r=at(t);
    r[1]-=size*(.96+.05*sin(j));r[0]+=.09*cos(j*1.8);r[2]+=.109;
    m.face(p,q,r,r,ink[j%4],wool)
   }
  }
  const practiceBall=new T.SphereGeometry(1,11,7),stripe=new T.TorusGeometry(.984,.088,4,12);
  function ball(m,x,y,z,r,j){
   m.primitive(practiceBall,x,y,z,r,r,r,ink[j%4]);
   m.primitive(stripe,x,y,z,r,r,r,cream,plain,[j*.253,j%2?1.14:.172,.3])
  }
  function perch(s,x,z,w,clr){
   s.m.panel(x,.395,z,w,.13,.64,timber,ipe);
   for(const k of [-1,1])s.m.panel(x+k*(w*.5-.23),.18,z,.11,.42,.51,petrol);
   s.m.panel(x,.494,z,w-.07,.116,.595,clr,wool,.046);
   s.m.panel(x,.747,z-.313,w,.47,.092,timber,oak,0,[-.174,0,0]);
   s.body(x,z,w,.73,1)
  }
  // Striped barrel awning, scalloped hem, slat screen and a rental counter.
  {
   const {m,fine:f,base,body}=hut;
   m.panel(0,.062,0,6.43,.172,4.76,timber,ipe);
   body(0,0,6.43,4.76,.148,-.06,'slab');
   for(let k of [-1,1])for(let l of [-1,1]){
    const x=k*2.865,z=l*1.996;
    m.disc(x,1.697,z,.111,3.152,timber,ipe,12);
    f.disc(x,.303,z,.132,.316,copper,brushed,12);body(x,z,.239,.239,3.26)
   }
   const sail=(t,v)=>[3.432*t,3.135+.836*cos(t*PI*.5)-v*.115,2.69*v];
   for(let j=0;j<18;j++){
    const a=j/9-1,b=(j+1)/9-1,clr=j%2?cream:seaGlass;
    m.face(sail(a,-1),sail(a,1),sail(b,1),sail(b,-1),clr,wool);
    for(let k of [-1,1])for(let l=0;l<5;l++){
     const hem=(n,h)=>{const r=sail(a+n/45,k);r[1]-=h*(.167+.111*sin(n*PI/5));return r};
     m.face(hem(l,0),hem(l,1),hem(l+1,1),hem(l+1,0),clr,wool)
    }
   }
   for(let v of [-.748,0,.748]){
    let pts=[];for(let i=-6;i<=6;i++){let p=sail(i/6,v);p[1]-=.072;pts.push(p)}
    m.pipe(pts,.077,timber,ipe,8,24)
   }
   body(0,0,6.86,5.36,3.94,2.93,'roof');
   for(let i=-17;i<=17;i++)m.panel(i*.159,1.628,-1.969,.137,3.115,.062,i%3?timber:copper,ipe);
   body(0,-1.969,5.65,.08,3.235);
   m.panel(0,.618,1.36,5.214,.952,.732,petrol);
   m.panel(0,1.14,1.36,5.432,.121,.921,0xe0b17b,oak,.043);
   body(0,1.36,5.39,.89,1.201);
   for(let i=-17;i<=17;i++)f.panel(i*.146,.628,1.731,.056,.875,.032,seaGlass);
   for(let i=0;i<3;i++){
    const h=.53+i*.52;
    m.panel(-1.54,h,-1.662,2.125,.068,.515,0xefc796,oak);
    for(let j=0;j<6;j++)ball(f,-2.407+j*.343,h+.183,-1.615,.149,i+j)
   }
   body(-1.54,-1.62,2.12,.58,1.94);
   // Rounded paddle blades, wrapped handles, hanging discs, coiled rope.
   for(let j=0;j<6;j++){
    const x=.14+.417*j;
    f.pole([x,1.135,-1.8],[x,1.749,-1.8],.032,cream,oak,8);
    f.pole([x,1.131,-1.8],[x,1.384,-1.8],.046,night,plain,8);
    f.bulb(x,1.841,-1.79,.188,.236,.035,ink[j%4]);
    for(let k=0;k<3;k++)f.disc(x,.36+k*.061,-1.627,.191,.058,ink[(j+k)%4],plain,16)
   }
   m.panel(1.184,.277,-1.622,2.787,.092,.546,0xefc796,oak);
   body(1.184,-1.62,2.79,.55,.547);
   for(let k=0;k<4;k++)f.hoop(-1.88,1.224+.039*k,1.26,.223,.021,cream,wool,'y',18);
   f.panel(1.795,1.295,1.36,.442,.17,.315,night,plain,.03);
   f.panel(1.795,1.501,1.356,.465,.322,.042,petrol,plain,0,[.223,0,0]);
   f.panel(1.795,1.501,1.391,.402,.254,.008,0x9ae0c1,luminous,0,[.223,0,0]);
   m.panel(0,2.78,2.115,3.436,.919,.102,petrol);
   for(let x of [-1.41,1.41])m.pole([x,3.19,2.115],[x,3.735,2.115],.017,copper,brushed,7);
   plaque(base,0,2.78,2.174,'海风运动屋','BALLS   /   PADDLES   /   RINGS',3.35);
   action(472.12,Y0+.148,shore(472.12)-30,3.05,'领用沙滩排球',()=>service('sports'));
   m.end();f.end()
  }
  {
   const {m,fine:f,close,body}=court;
   for(const k of [-1,1]){
    m.panel(k*3.965,.014,0,.074,.017,16,petrol);
    m.panel(0,.015,k*7.965,8,.019,.07,petrol);
    const x=k*4.57;
    m.disc(x,1.325,0,.054,2.65,cream,brushed,10);
    m.disc(x,.83,0,.147,1.661,seaGlass,wool,14);
    for(let j=0;j<3;j++)m.disc(x,.143+j*.59,0,.149,.055,sunflower,plain,14);
    m.bulb(x,2.652,0,.083,.083,.083,melon);
    body(x,0,.3,.3,2.742);
    for(let j=0;j<9;j++)f.disc(k*4.02,2.43+j*.093,0,.016,.094,j%2?melon:cream,plain,6);
    // Low grandstand with alternating wood risers.
    for(let j=0;j<3;j++){
     const x=-6.817-j*.952,z=k*3.362,h=.412+.319*j;
     m.panel(x,h*.5,z,.891,h,5.331,timber,ipe);
     m.panel(x,h,z,.933,.091,5.327,copper,oak);
     for(let i=-3;i<=3;i++)m.panel(x+.077,h+.077,z+i*.728,.533,.092,.666,(i+j)%2?cream:seaGlass,wool);
     body(x,z,.931,5.329,h+.123)
    }
    m.disc(-9.47,1.989,k*6.421,.081,4.03,timber,ipe,10);
    body(-9.47,k*6.421,.155,.155,4.01);
    f.pole([-9.47,2.29,k*6.421],[-7.301,3.424,k*6.421],.071,timber,ipe,8);
    perch(court,7.13,k*7.49,3.8,k===1?cream:seaGlass)
   }
   // Leaves a clear passage between the two grandstands.
   flags(f,[-6.33,3.46,-6.42],[-6.33,3.46,6.42],22,.338,.489);
   for(let i=0;i<16;i++){
    const cover=(u,v)=>[-9.78+3.45*u,3.926-u*.579+.23*sin(u*PI)-.197*(1-v*v),6.495*v];
    let v=i/8-1,w=(i+1)/8-1;
    for(let j=0;j<4;j++){
     const a=j*.25,b=a+.25;
     m.face(cover(a,v),cover(a,w),cover(b,w),cover(b,v),i%2?cream:0xf0a842,wool)
    }
   }
   body(-8.048,0,3.46,12.98,3.92,3.16,'roof');
   for(let z of [-6.42,6.42])m.pole([-9.59,3.899,z],[-6.324,3.34,z],.079,timber,ipe,8);
   // A true catenary-like net, open between each cord.
   const line=x=>2.278+.077*(x/4.57)**2;
   for(let j=0;j<32;j++){
    const x=-4.57+j*9.14/32,u=x+9.14/32;
    for(const v of [0,1])m.face([x,line(x)-v,0],[u,line(u)-v,0],[u,line(u)-v-.058,0],[x,line(x)-v-.058,0],v?petrol:cream,wool)
   }
   for(let j=0;j<77;j++){
    let x=-4.431+.1166*j;
    f.panel(x,line(x)-.512,0,.009,1.023,.007,night)
   }
   for(let i=1;i<9;i++){
    let last;
    for(let j=0;j<=8;j++){
     const x=(j-4)*1.108,pt=[x,line(x)-i*.112-.04,0];
     if(last)f.face(last,pt,[x,pt[1]+.009,0],[last[0],last[1]+.009,0],night);
     last=pt
    }
   }
   body(0,0,9.144,.065,2.34,1.227,'rail');
   // A rolling ball cart and the umpire's high chair.
   for(let k of [-1,1]){
    for(let l of [-1,1]){
     const x=5.789+k*.398,z=-5.46+l*.559;
     f.disc(x,.581,z,.027,1.034,night,plain,6);
     f.pole([x-.046,.1,z],[x+.046,.1,z],.09,night,plain,10);
     m.pole([6.254+k*.427,.012,l*.627],[6.254+k*.364,1.723,l*.368],.045,cream,brushed,8)
    }
    for(let i=0;i<5;i++)f.panel(5.79+k*.398,.256+i*.194,-5.46,.044,.046,1.11,cream);
    for(let i=0;i<4;i++)f.panel(5.79,.33+i*.224,-5.46+k*.55,.793,.055,.031,seaGlass)
   }
   for(let i=0;i<5;i++)f.panel(6.254,.239+i*.311,-.584+i*.046,.856,.062,.112,timber,ipe);
   m.panel(6.251,1.758,0,.856,.121,.855,melon,wool,.041);
   m.panel(6.251,2.088,.378,.856,.637,.1,cream,wool,.041);
   m.panel(5.789,.268,-5.46,.818,.097,1.136,petrol);
   for(let i=0;i<2;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)
    ball(f,5.616+.346*i,.478+j*.287,-5.8+.342*k,.159,k+j+i);
   body(5.789,-5.46,.831,1.14,1.212);body(6.25,0,.873,1.11,2.41);
   m.panel(5.793,1.89,-5.348,2.523,.674,.101,petrol);
   for(let x of [4.915,6.67]){
    m.disc(x,.788,-5.348,.052,1.61,timber,ipe,8);
    body(x,-5.348,.104,.104,1.67)
   }
   body(5.793,-5.348,2.523,.105,2.227,1.553);
   plaque(close,5.793,1.89,-5.405,'沙滩排球','FIVE SERVES   /   BEACH VOLLEY',2.423,PI);
   m.end();f.end()
  }
  // Each rally is a measured overhand serve. Aiming controls lateral direction,
  // timing controls depth. The preview and the contact test use the same flight.
  const play=group('定点发球',court.base),pad=group('彩靶',play),aim=group('白色落点',play);
  play.visible=false;
  {
   const marks=model(pad,false),cursor=model(aim,false);
   for(let [i,r] of [1.29,1.208,.824,.539,.444].entries())
    marks.disc(0,.011+i*.003,0,r,.006,[cream,petrol,seaGlass,cream,melon][i],plain,44);
   for(const [r,w,col] of [[.522,.041,night],[.415,.053,0xfff7b5]])
    cursor.hoop(0,.081,0,r,w,col,luminous,'y',32);
   cursor.disc(0,.087,0,.079,.027,0xffffff,luminous,16);
   marks.end();cursor.end()
  }
  const panelMap=R8.canvasTexture(512,256,(g,w,h)=>{
   g.fillStyle='#fff0cf';g.fillRect(0,0,w,h);
   for(let i=-2;i<=9;i++){
    g.beginPath();
    for(let j=0;j<=32;j++)g.lineTo(i*64+34*sin(j*PI/32),j*8);
    for(let j=32;j>=0;j--)g.lineTo((i+1)*64+34*sin(j*PI/32),j*8);
    g.closePath();g.fillStyle=['#1881ac','#faf5d7','#ffb522','#ff5839'][i+4&3];g.fill();
    g.strokeStyle='#8f6848';g.lineWidth=1.6;g.stroke()
   }
  },'彩色排球');
  const orb=R8.draw(play,new T.SphereGeometry(.132,24,16),R8.phong('比赛用球',0xffffff,29,0x232323,{map:panelMap}),'比赛用球',false);
  const shadow=R8.draw(play,new T.PlaneGeometry(1,1).rotateX(-PI/2),shadowMat,'球影',false);
  const dots=new T.InstancedMesh(new T.SphereGeometry(.052,6,4),new T.MeshBasicMaterial({color:0xe36740}),16);
  dots.frustumCulled=false;play.add(dots);
  const transform=new T.Matrix4(),hand=new T.Object3D();
  function serve(){
   const targets=[[0,5.68],[-2.35,3.47],[2.23,6.34],[-1.74,6.47],[2.26,3.56]];
   const s={kind:'beachBall',title:'沙滩排球 · 五球定点赛',exit:'beachBall',round:0,score:0,hits:0,
    phase:'aim',age:0,x:0,z:.85,target:targets[0],done:false,flight:0};
   const startZ=-8.25,launch=1.963;
   const flightTime=()=>1.459+.064*s.z;
   const height=u=>launch*(1-u)+.132*u+4.905*flightTime()**2*u*(1-u);
   const netT=()=>-startZ/(s.z-startZ);
   const short=()=>height(netT())<2.41;
   function showTarget(){
    s.target=targets[s.round];pad.position.set(-s.target[0],0,s.target[1]);s.age=0;s.phase='aim';s.z=.85;s.flight=0
   }
   function shoot(){
    if(s.phase!=='aim')return;
    s.phase='toss';s.age=0;s.fault=short();tone(430,.13,.055)
   }
   function finish(){
    s.done=true;s.phase='done';
    const prev=Number(Trips.book.beachBallBest)||0;
    if(s.score>prev){Trips.book.beachBallBest=s.score;Trips.store()}
    if(s.hits>=3)chime();
    Trips.panel([['KeyQ','再来一局',()=>{Trips.leave(true);serve()}],['KeyE','回到球场',()=>Trips.leave(true),'main']])
   }
   function land(){
    const d=hypot(s.x-s.target[0],s.z-s.target[1]);
    const pts=s.fault||d>1.29?0:d<=.539?2:1;
    s.note=s.fault?'触网 · 下一球打远一点':pts===2?'正中靶心　+2':pts?'落入彩靶　+1':'偏离靶心 '+d.toFixed(1)+' 米';
    s.score+=pts;if(pts)s.hits++;
    s.phase='land';s.age=0;tone(pts?660:127,.21,.102);if(pts===2)tone(890,.21,.089,.127)
   }
   s.buttons=[['KeyA','向左',null,'hold'],['KeyE','发球',shoot,'main'],['KeyD','向右',null,'hold']];
   s.tap=()=>{if(s.phase==='aim')shoot()};
   s.drag=(x,y,dx)=>{if(s.phase==='aim')s.x=clamp(s.x+dx*11/min(innerWidth,innerHeight),-3.83,3.83)};
   s.enter=()=>{
    play.visible=true;showTarget();Object.assign(P,{x:486,y:Y0,z:B-8.8,yaw:PI,pitch:-.113});
    s.tick(0,{h:0})
   };
   s.tick=(dt,input)=>{
    s.age+=dt;
    if(s.phase==='aim'){
     s.x=clamp(s.x+input.h*3.86*dt,-3.83,3.83);s.z=.85+3.46*(1-cos(1.427*s.age));
     aim.position.set(-s.x,0,s.z);
     for(let j=0;j<dots.count;j++){
      const u=(j+1)/17;
      dots.setMatrixAt(j,transform.makeTranslation(-s.x*u,height(u),startZ+(s.z-startZ)*u))
     }
     dots.instanceMatrix.needsUpdate=true;
     orb.position.set(0,1.249,startZ)
    }else if(s.phase==='toss'){
     const u=min(1,s.age/.423);
     orb.position.set(0,1.249+(launch-1.249)*u+.385*sin(PI*u),startZ);
     if(u===1){s.phase='flight';s.age=0;tone(163,.167,.138)}
    }else if(s.phase==='flight'){
     const u=min(s.fault?netT():1,s.age/flightTime());
     s.flight=u;orb.position.set(-s.x*u,height(u),startZ+(s.z-startZ)*u);
     if(s.fault&&u>=netT()){
      s.phase='net';s.contact=orb.position.clone();s.age=0;tone(101,.125,.081)
     }else if(u>=1)land()
    }else if(s.phase==='net'){
     orb.position.z=-s.age*1.31;
     orb.position.y=max(.132,s.contact.y-.32*s.age-4.905*s.age*s.age);
     if(orb.position.y<=.132)land()
    }else if(s.phase==='land'){
     const u=min(1,s.age/.57);
     orb.position.y=.132+4.905*.57*.57*u*(1-u);
     orb.position.z+=(s.fault?-1.1:1.52)*(1-min(1,s.age))*dt;
     if(s.age>=1.16){if(++s.round===targets.length)finish();else showTarget()}
    }
    if(s.phase!=='aim'&&!s.done){orb.rotation.x+=dt*11.71;orb.rotation.y+=dt*s.x}
    shadow.position.set(orb.position.x,.031,orb.position.z);shadow.scale.setScalar(.57+.082*orb.position.y);
    aim.visible=dots.visible=s.phase==='aim';
    const over=s.done,ok=s.hits>=3,xy=abs(s.x-s.target[0])<.97;
    const direction=s.target[0]<s.x?'← 左移':'右移 →';
    const hint=xy&&abs(s.z-s.target[1])<.74?'现在发球！':!xy?direction+(touchMode?' · 按住左右或拖动瞄准':' · A / D 选方向'):(short()?'等白环越过球网':'白环进靶时'+(touchMode?'点发球':'按 E 发球'));
    const tip=s.phase==='aim'?hint:s.phase==='land'?s.note:'五球命中三球过关 · 靶心 2 分';
    Trips.status(over?(ok?'挑战成功':'再试一次')+'　'+s.hits+' / 5 球　'+s.score+' 分':
      '第 '+(s.round+1)+' / 5 球　命中 '+s.hits+' 球　'+s.score+' 分',
      over?'个人最高 '+(Trips.book.beachBallBest||0)+' 分　·　'+(ok?'五球完成':'命中三球即可过关'):tip,over?1:s.z/8)
   };
   s.lens=()=>{
    const u=s.phase==='land'||s.done?1:s.flight,zoom=R8.smooth(0,1,u)*(s.phase==='land'?1-R8.smooth(.59,1.16,s.age):s.done?0:1);
    Trips.gaze(new V(486,10.56-2.3*zoom,B-14.36+9.24*zoom),new V(486-.71*s.x*zoom,Y0+1.04-.62*zoom,B-4.13+7.2*zoom),62)
   };
   s.cast=t=>{
    const a=partnerModels[state.seat],u=s.phase==='toss'?clamp(s.age/.423,0,1):0;
    a.root.visible=true;a.root.position.set(P.x,Y0,P.z);a.root.rotation.set(0,0,0,'YXZ');a.pose(t,0,false,'',-.19*u);
    if(s.phase==='aim'||s.phase==='toss'){
     hand.position.copy(orb.position).add(court.base.position);
     a.rowWith(hand,.115,0,-.057,0,1-R8.smooth(0,.7,u));
     if(u<.09)a.rowWith(hand,.115,1,-.057,0,1-u/.09);
     else{
      const wind=sin(PI*(u-.09)/.91);
      a.bones[10].rotation.set(-2.51*u,-.29,-.42*wind);
      a.bones[11].rotation.x=-1.11*wind;
      a.rowWith(hand,.061,1,-.096,-.11,R8.smooth(.6,.98,u))
     }
    }else if(s.phase==='flight'&&s.age<.47){
     const weight=1-R8.smooth(.064,.47,s.age);
     a.bones[10].rotation.x=-weight*(2.31-3.18*s.age);a.bones[11].rotation.x=-.04-weight*.38
    }
   };
   s.net=()=>({done:+s.done});
   s.free=()=>{play.visible=false;partnerModels[state.seat].root.visible=false};
   return Trips.begin(s)
  }
  Trips.point('beachBall','海风沙滩排球',486,Y0,B-7.25,PI,-.132,'球场北侧练习定点发球。白环与彩靶重合时出手，五球命中三球即可过关。',5);
  Trips.shortcuts.beachBall=serve;
  for(const k of [-1,1])for(const i of [-1,0,1])
   action(486+i*3.72,Y0,B+k*4.88,5.066,'沙滩排球 · 五球定点赛',serve);
  // A timber play boat with a walkable deck and a grooved return chute.
  {
   const {m,fine:f,body,close}=park;
   const X=8,H=1.176;
   const rib=(k,t,v)=>[X+k*(1.47-.37*t*t)*(.67+.33*v),H*v-.046*(1-v),2.61*t];
   for(let k of [-1,1]){
    for(let j=0;j<16;j++){
     const a=j/8-1,b=(j+1)/8-1;
     if(k===-1)m.face(rib(-1,a,1),rib(-1,b,1),[X,H,2.61*b],[X,H,2.61*a],timber,ipe);
     if(k===1)m.face([X,H,2.61*a],[X,H,2.61*b],rib(1,b,1),rib(1,a,1),timber,ipe);
     for(const [lo,hi,col] of [[0,.21,petrol],[.21,.71,bay],[.71,.8,cream],[.8,1,melon]])
      m.face(rib(k,a,lo),rib(k,b,lo),rib(k,b,hi),rib(k,a,hi),col)
    }
    m.face(rib(-1,k,0),rib(-1,k,1),rib(1,k,1),rib(1,k,0),bay);
    for(let j=-2;j<=2;j++){
     const z=j*.845,x=X+k*(1.237-.306*(z/2.61)**2);
     f.pole([x,.53,z],[x+.119*k,.493,z],.123,night,plain,14);
     f.hoop(x+.131*k,.494,z,.136,.025,sunflower,brushed,'x',16);
     m.pole([X+k*1.088,H-.022,j*1.229],[X+k*1.088,H+.757,j*1.229],.056,copper,ipe,8)
    }
    for(let h of [.345,.713])m.pole([X+k*1.088,H+h,-2.466],[X+k*1.088,H+h,2.466],.042,cream,wool,7);
    body(X+k*1.118,0,.178,5.025,H+.772,.017,'rail');
    for(let t of [0,1]){
     const z=-5.48+2.94*t;
     m.pole([X+.861*k,0,z],[X+.861*k,.761+1.15*t,z],.049,timber,ipe,8);
     body(X+.861*k,z,.088,.097,.761+1.15*t)
    }
    m.pipe([[X+.86*k,.627,-5.801],[X+.86*k,.868,-5.231],[X+.86*k,H+.735,-2.697],[X+.86*k,H+.731,-2.451]],.047,copper,ipe,7,14)
   }
   body(X,0,2.177,5.22,H,-.06,'slab');
   for(let j=0;j<6;j++){
    const z=-5.25+j*.48,h=(j+1)*H/6;
    m.panel(X,h/2,z,1.64,h,.48,timber,ipe);
    m.panel(X,h-.021,z,1.669,.045,.473,copper,oak);
    body(X,z,1.67,.48,h,-.07,'slab')
   }
   const mast=X+.924;
   m.disc(mast,2.821,-.15,.077,5.767,timber,ipe,12);body(mast,-.15,.19,.19,5.758);
   m.pole([X-1.259,3.477,-.15],[X+1.344,3.477,-.15],.057,copper,ipe,8);
   body(X,-.15,2.568,.133,3.548,3.388,'roof');
   const sail=(t,v)=>[mast-.07-2.03*(1-v)*t,3.544+1.739*v,.205*sin(PI*t)*(1-v)-.148];
   for(let i=0;i<12;i++)for(let j=0;j<4;j++){
    let a=i/12,b=(i+1)/12,c=j*.25,d=c+.25;
    m.face(sail(a,c),sail(a,d),sail(b,d),sail(b,c),i<2||i>=10?melon:cream,wool)
   }
   m.face([mast,5.789,-.15],[mast+.98,5.663,-.107],[mast+.73,5.327,-.073],[mast,5.419,-.15],sunflower,wool);
   m.pole([X-.74,H,.277],[X-.74,H+.789,.277],.067,timber,ipe);
   f.hoop(X-.74,H+.882,.204,.264,.033,sunflower,plain,'z',21);
   for(let j=0;j<8;j++)f.pole([X-.74,H+.882,.204],[X-.74+.354*cos(j*PI/4),H+.882+.354*sin(j*PI/4),.204],.021,copper,ipe,7);
   body(X-.765,.219,.517,.175,H+1.156,.126);
   function chute(t,k){
    return [X+k*(.571+.107*t),H-(H-.064)*t*t*(3-2*t)+.258*k**4,2.609+3.647*t]
   }
   for(let j=0;j<18;j++){
    const a=j/18,b=(j+1)/18;
    for(let i=-4;i<4;i++){
     const p=i/4,q=p+.25;
     m.face(chute(a,p),chute(b,p),chute(b,q),chute(a,q),abs(i+.5)>3?melon:sunflower)
    }
    body(X,chute(a+.5/18,0)[2],1.19,.206,chute(a,0)[1],-.053,'slab')
   }
   for(let k of [-1,1]){
    const pts=Array.from({length:13},(_,j)=>chute(j/12,k));m.pipe(pts,.064,melon,plain,8,24);
    for(let j=0;j<3;j++){
     const p=chute(j*.29,k);
     m.pole([p[0],0,p[2]],p,.05,timber,ipe,7)
    }
   }
   for(let k of [-1,1])m.panel(X+k*.881,H+.108,2.56,.527,.249,.084,melon);
   action(512+X,Y0+H,K+1.574,1.94,'从船头滑下',()=>{
    const from={...P};
    game.ride(2.08,(u,p)=>{
     const b=R8.smooth(0,.283,u),r=R8.smooth(.283,.894,u),v=chute(r,0);
     p.x=R8.lerp(from.x,512+v[0],b);
     p.y=R8.lerp(from.y,Y0+v[1]-.515*(1-R8.smooth(.816,1,u))-.064*R8.smooth(.894,1,u),b);
     p.z=R8.lerp(from.z,K+v[2]+.851*R8.smooth(.795,1,u),b);
     p.yaw=from.yaw+shortAngle(PI-from.yaw)*b;p.pitch=R8.lerp(from.pitch,-.133-.331*sin(PI*r),b)
    },()=>{stopMotion();tone(634,.18,.064)},'船头滑梯')
   },()=>P.y>=Y0+H-.06&&P.z<K+2.61);
   // A shaded patch for shells, buckets, moulds and tools.
   for(const k of [-1,1]){
    perch(park,-7.36,k*3.08,3.728,k<0?cream:sunflower);
    for(let q of [-1,1]){
     const x=-7.43+q*2.809,z=k*4.125,h=3.72+q*k*.629;
     m.disc(x,h*.5,z,.093,h+.18,timber,ipe,10);
     m.bulb(x,h+.1,z,.114,.114,.114,melon);body(x,z,.193,.193,h+.212)
    }
   }
   for(let i=0;i<12;i++)for(let j=0;j<16;j++){
    const awning=(u,v)=>[-7.43+2.806*u*(.867+.133*v*v),3.624+.629*u*v-.788*(1-u*u)*(1-v*v),4.126*v*(.82+.18*u*u)];
    const a=i/6-1,b=a+1/6,p=j/8-1,q=p+.125;
    m.face(awning(a,p),awning(a,q),awning(b,q),awning(b,p),i<1||i>10||j===0||j===15?seaGlass:cream,wool)
   }
   body(-7.43,0,5.32,7.96,3.753,2.819,'roof');
   function pail(x,z,col){
    const v=new T.CylinderGeometry(.215,.152,.352,15,1,true);
    f.primitive(v,x,.179,z,1,1,1,col);v.dispose();
    f.hoop(x,.352,z,.209,.022,cream,plain,'y',15);
    f.disc(x,.272,z,.194,.03,0xe1c391,sand,14);
    f.pipe([[x-.217,.321,z],[x-.126,.533,z+.113],[x+.118,.533,z+.119],[x+.214,.321,z]],.014,cream,plain,6,10);
    f.pole([x,.253,z],[x+.23,.72,z-.217],.024,petrol,plain,7);
    f.hoop(x+.23,.736,z-.211,.069,.017,col,plain,'z',10)
   }
   pail(-7.16,.63,melon);pail(-6.709,.22,bay);pail(-2.486,-1.957,seaGlass);pail(2.358,.069,melon);
   for(let i=0;i<4;i++)ball(f,-8.8+i*.431,.189,-1.886,.188,i);
   for(let k of [-1,1]){
    m.disc(3.72*k,1.912,-6.82,.084,3.94,timber,ipe,9);
    body(3.72*k,-6.82,.167,.167,3.957)
   }
   flags(f,[-3.72,3.855,-6.82],[3.72,3.855,-6.82],14,.299,.419);
   m.panel(-3.098,1.69,-6.848,2.333,.654,.102,petrol);
   body(-3.098,-6.848,2.33,.105,2.01,1.357);
   plaque(close,-3.098,1.69,-6.907,'小小筑城师','SANDCASTLE   /   PLAY DECK',2.275,PI)
  }
  // Four interchangeable turrets share three sets of moulded geometry. Store
  // only each tower's cap and pennant, never a reference to a Three object.
  const turrets=[],saved=Trips.book.beachCastle,design=Array.from({length:4},(_,i)=>
    Number.isInteger(saved?.[i])&&saved[i]>=0&&saved[i]<12?saved[i]:[1,3,8,10][i]);
  const select=group('选中塔楼',park.base),topNames=['城垛','尖塔','灯塔'],hues=['木瓜橙','薄荷绿','向日黄','深海蓝'];
  {
   const {m,fine:f,body,base}=park;
   const sand1=0xeabe85,sand2=0xffdb9c,shade=0x945626;
   const taper=new T.CylinderGeometry(.786,1,1,19),spire=new T.ConeGeometry(1,1,21);
   function mould(b,x,z,r,h){
    b.primitive(taper,x,h*.5,z,r,h,r,sand1,sand);
    b.disc(x,.079,z,r*1.042,.157,sand2,sand,19);
    b.disc(x,h-.06,z,r*.867,.129,sand2,sand,19);
    for(let j=0;j<7;j++){
     const a=j*TAU/7;
     b.panel(x+r*.844*sin(a),h*.704,z+r*.844*cos(a),r*.179,h*.209,.033,shade,sand,0,[.18,a,0])
    }
   }
   function crown(b,r,y,n){
    b.disc(0,y+.058,0,r,.127,sand1,sand,20);
    for(let i=0;i<n;i++){
     const a=i*TAU/n;
     b.panel(.859*r*sin(a),y+.143,.859*r*cos(a),r*3.014/n,.198,r*.32,sand2,sand,0,[0,a,0])
    }
   }
   const top=[];
   for(let i=0;i<3;i++){
    const b=model(new T.Group());
    if(i===0)crown(b,.476,0,10);
    else if(i===1)b.primitive(spire,0,.325,0,.498,.666,.498,sand2,sand);
    else{
     b.disc(0,.213,0,.326,.42,0xca9458,sand,16);
     for(let j=0;j<8;j++)b.disc(.308*cos(PI*j/4),.246,.308*sin(PI*j/4),.039,.391,sand2,sand,6);
     b.primitive(spire,0,.536,0,.447,.296,.447,sand1,sand)
    }
    top.push(b.end())
   }
   mould(m,0,0,.899,2.197);m.primitive(spire,0,2.532,0,.897,.717,.897,sand2,sand);
   m.disc(0,3.048,0,.021,.748,timber,ipe,7);
   m.face([0,3.395,0],[.726,3.299,.096],[.606,3.02,.123],[0,3.111,0],melon,wool);
   for(let k of [-1,1]){
    m.panel(1.529*k,.421,0,.326,.853,2.701,sand1,sand);
    m.panel(0,.421,1.343*k,3.02,.853,.343,sand1,sand);
    for(let j=-3;j<=3;j++){
     m.panel(1.529*k,.9,.298*j,.331,.224,.155,sand2,sand);
     m.panel(.326*j,.9,1.343*k,.179,.224,.351,sand2,sand)
    }
   }
   for(let j=0;j<11;j++){
    const t=j*PI/10;
    f.panel(.428*cos(t),.395+.431*sin(t),-1.564,.12,.127,.209,sand2,sand,0,[0,0,t])
   }
   f.panel(0,.202,-1.524,.75,.399,.04,shade,sand);
   f.bulb(0,.393,-1.53,.372,.365,.014,shade,sand);
   for(let j=-3;j<=3;j++)f.panel(j*.093,.217,-1.554,.021,.634-.017*j*j,.031,copper,ipe);
   for(let j=0;j<4;j++)f.panel(0,.159-j*.043,-1.718-j*.144,.862+.089*j,.084,.154,sand2,sand);
   body(0,0,3.215,2.864,2.264);
   const pennantGeometry=new T.BufferGeometry();
   pennantGeometry.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.251,-.027,.037,.473,-.133,-.035,.232,-.2,.053,0,-.201,0],3));
   pennantGeometry.setIndex([0,4,3,0,3,1,1,3,2]);pennantGeometry.computeVertexNormals();
   for(const [x,z] of [[1.53,-1.343],[-1.53,-1.343],[-1.53,1.343],[1.53,1.343]]){
    mould(m,x,z,.556,1.227);
    body(x,z,.912,.913,1.836);m.disc(x,1.767,z,.017,1.124,timber,ipe,7);
    const flag=R8.draw(base,pennantGeometry,R8.phong('小队旗'), '队旗',false);
    flag.position.set(x,2.319,z);
    const caps=top.map(proto=>{const t=proto.clone();t.position.set(x,1.227,z);base.add(t);return t});
    turrets.push({x,z,caps,flag})
   }
   spire.dispose();taper.dispose();
   for(let i=0;i<47;i++){
    const t=i*TAU/47,x=2.957*cos(t),z=2.617*sin(t);
    if(abs(x)<.946&&z<0)continue;
    const v=.55+R8.hash(i,37)*.67;
    f.primitive(bushG,x,.021,z,v*.107,.044,v*.08,[cream,0xe59470,0xacb89a,0xc19368][i%4],plain,[.238,t,.4])
   }
   const b=model(select,false);
   b.hoop(0,0,0,.613,.026,sunflower,luminous,'y',32);
   for(let i=0;i<4;i++)b.disc(.611*sin(i*PI/2),0,.611*cos(i*PI/2),.062,.039,cream,luminous,7);
   b.end();select.visible=false;
   m.end();f.end();practiceBall.dispose();stripe.dispose()
  }
  function applyDesign(){
   turrets.forEach(({caps,flag},i)=>{
    caps.forEach((o,j)=>o.visible=j===design[i]%3);
    flag.material.color.setHex(ink[Math.floor(design[i]/3)])
   })
  }
  applyDesign();
  function build(){
   const s={kind:'beachKids',title:'小小筑城师 · 沙堡工坊',exit:'beachKids',index:0,design};
   const point=new V();
   function choose(i){
    s.index=(i+4)%4;const a=turrets[s.index];
    select.position.set(a.x,1.246,a.z);tone(410,.117,.042)
   }
   function reshape(color){
    const i=s.index,v=design[i];
    design[i]=color?(v+3)%12:v-v%3+(v+1)%3;
    applyDesign();Trips.book.beachCastle=design.slice();Trips.store();
    tone(color?765:574,.198,.058)
   }
   s.buttons=[['KeyA','上一座',()=>choose(s.index-1)],['KeyD','下一座',()=>choose(s.index+1)],['KeyE','换塔顶',()=>reshape(false),'main'],['KeyQ','换旗',()=>reshape(true)],['Space','留影',()=>{
    select.visible=false;Trips.snapshot('亲子沙堡 · 四座小塔',()=>{if(Trips.active===s)select.visible=true})
   }]];
   s.tap=(x,y)=>{
    let nearest=-1,d=.188;
    for(let i=0;i<4;i++){
     const a=turrets[i];
     point.set(512+a.x,Y0+1.336,K+a.z).project(cam);
     const dist=hypot((x-point.x)*cam.aspect,y-point.y);
     if(dist<d){nearest=i;d=dist}
    }
    if(nearest===s.index)reshape(false);else if(nearest!==-1)choose(nearest)
   };
   s.enter=()=>{select.visible=true;choose(0);s.tick()};
   s.tick=()=>{
    select.position.y=1.297+.071*sin(s.t*3);
    let v=design[s.index];
    Trips.status('第 '+(s.index+1)+' 座　'+topNames[v%3]+' · '+hues[Math.floor(v/3)],'拖动环顾 · 轻点选塔，再点换塔顶')
   };
   s.lens=()=>{
    const a=s.pan,p=clamp(.349+s.tilt,.083,1.02);
    // Pull in before the shade sail, compensating with the lens so the
    // closest turrets still fit in a narrow portrait viewport.
    const r=min(6.231,4.36/max(.01,-sin(a)*cos(p)));
    const tanHalf=max(.65,.572/max(.32,cam.aspect))*6.231/r;
    const lens=2*Math.atan(tanHalf)/rad-(cam.aspect<1?11:0);
    Trips.gaze(new V(512+sin(a)*r*cos(p),Y0+1.22+sin(p)*r,K-cos(a)*r*cos(p)),new V(512,Y0+1.223,K),lens)
   };
   s.free=()=>{select.visible=false};return Trips.begin(s)
  }
  Trips.point('beachKids','小小筑城师',512,Y0,K-4.5,PI,-.094,'在沙堡前换塔顶、挂小旗，拍一张纪念照。沿旁边的木阶上船，船头有滑梯。',4);
  Trips.shortcuts.beachKids=build;
  action(512,Y0,K,5.46,'亲子沙堡 · 换塔顶与旗帜',build)
 }
 sportsBeach();

 // An isolated dive pocket. Its camera and depth never replace the onshore body.
 // Lazily built, then reused for every dive. No island seed or material is changed.
 function makeBeachReef(){
  const {draw,group,model,phong}=R8,water=new T.Scene();
  let seed=741204;
  const range=(a,b)=>a+(b-a)*(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  water.background=new T.Color(0x117f97);
  water.fog=new T.FogExp2(0x147b94,.085);
  const light=new T.DirectionalLight(0xfffbd6,2.3);
  light.position.set(-5,11,4);
  water.add(new T.HemisphereLight(0xc5fff9,0x7ccbd7,1.73),light);
  const uniforms={diveTime:waveTime,diveSea:{value:seaTiles},diveNoise:{value:lut}};
  const sky=draw(water,new T.SphereGeometry(48,48,24),new T.ShaderMaterial({
   uniforms,side:T.BackSide,
   vertexShader:`varying vec3 direction;
    void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 direction;uniform sampler2D diveSea;uniform float diveTime;
    void main(){
     vec3 d=normalize(direction);
     vec2 uv=d.xz/max(d.y,.13)*.58;
     vec4 n=texture2D(diveSea,uv+vec2(.021,.008)*diveTime);
     vec4 f=texture2D(diveSea,uv.yx*1.84-.01*diveTime+n.rg*.15);
     float glow=pow(max(.0,dot(d,normalize(vec3(-.43,.83,-.37)))),23.);
     vec3 deep=vec3(.007,.198,.296),surface=vec3(.125,.677,.698);
     vec3 rgb=mix(deep,surface,smoothstep(.0,.96,d.y)*(.64+.29*n.a+.17*f.g));
     rgb+=smoothstep(.31,.89,d.y)*(.15*n.b+.10*f.b)+vec3(1.,1.,.87)*glow*(.28+.79*f.a);
     gl_FragColor=vec4(rgb,1.);
     #include <colorspace_fragment>
    }`
  }),'波面透光',false);
  // Refracted light on sand, fins and reef plates shares the ocean's own atlas.
  function tissue(id,deform='',detail='',spec=0x29484e){
   const mat=phong('潜湾 · '+id,0xffffff,34,spec,{vertexColors:true});
   mat.customProgramCacheKey=()=> 'beach9.dive.'+id;
   mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,uniforms);
    const vars='varying vec3 diveP,diveL;uniform float diveTime;\n';
    sh.vertexShader=vars+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     diveL=position;
     ${deform}
     vec4 pos9=vec4(transformed,1.);
     #ifdef USE_INSTANCING
      pos9=instanceMatrix*pos9;
     #endif
     diveP=(modelMatrix*pos9).xyz;`);
    sh.fragmentShader=vars+'uniform sampler2D diveSea,diveNoise;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 seaP=(diveP.xz+vec2(.32,.24)*diveP.y)*.093;
     vec4 waveA=texture2D(diveSea,seaP-vec2(.005,.008)*diveTime);
     vec4 waveB=texture2D(diveSea,seaP.yx*1.47+.054*waveA.rg+vec2(.009,.005)*diveTime);
     ${detail}
     float luster=waveA.b*(.12+.55*waveB.a)+waveB.b*.28;
     diffuseColor.rgb*=vec3(.85,.96,.96)+vec3(.57,.93,1.)*luster;
     diffuseColor.rgb+=vec3(.025,.071,.085)*luster;`);
   };
   return mat
  }
  const sand=tissue('沙纹','',`
   vec3 grit=texture2D(diveNoise,diveP.xz*.43).rgb;
   float dunes=sin(25.*diveP.z+sin(diveP.x*2.7)+grit.r);
   diffuseColor.rgb*=.73+.44*grit.g+.055*dunes;`,0x142427);
  const sandAt=(x,z)=>-3.58+.25*sin(.72*x+.41*z)+.16*cos(1.37*z-.79*x)+.07*cos(2.6*x+2.2*z);
  const bed=new T.PlaneGeometry(68,68,94,94);bed.rotateX(-PI/2);bed.translate(0,0,-5);
  const values=bed.attributes.position,tones=[];
  for(let i=0;i<values.count;i++){
   const x=values.getX(i),z=values.getZ(i),y=sandAt(x,z),tone=.93+.11*(y+3.5);
   values.setY(i,y);tones.push(.69*tone,.76*tone,.58*tone)
  }
  bed.setAttribute('color',new T.Float32BufferAttribute(tones,3));bed.computeVertexNormals();
  draw(water,bed,sand,'细浪沙洲',false);
  const reef=tissue('海扇','',`
   float pore=texture2D(diveNoise,4.5*diveL.xy+diveL.z).g;
   diffuseColor.rgb*=.75+.42*pore;`);
  const seaweed=tissue('海草',`
    transformed.x+=position.y*position.y*.098*sin(1.7*diveTime+instanceMatrix[3].x+position.z*3.);
    transformed.z+=position.y*.054*sin(1.9*diveTime+position.x*2.);`);
  // Build each branching colony once. Only its transform and tint vary on the reef.
  function repeat(name,make){
   const source=new T.Group(),k=model(source,false),list=[];
   make(k);k.end();
   return {
    at(x,y,z,size,angle,c){list.push([new T.Matrix4().makeRotationY(angle).scale(new V(size,size,size)).setPosition(x,y,z),c])},
    end(){
     for(const part of source.children){
      const mesh=new T.InstancedMesh(part.geometry,part.material,list.length);
      mesh.name=name;
      list.forEach(([pose,c],i)=>{mesh.setMatrixAt(i,pose);mesh.setColorAt(i,new T.Color(c))});
      mesh.computeBoundingSphere();water.add(mesh)
     }
    }
   }
  }
  const fans=repeat('金丝海扇',k=>{
   function fork(a,angle,len,n){
    const b=[a[0]+sin(angle)*len,a[1]+cos(angle)*len,a[2]+range(-.04,.04)];
    k.pole(a,b,.006+n*.004,n>2?0xb27069:n?0xffb58e:0xfff4bb,reef,5);
    if(n)for(let sign of [-1,1])fork(b,angle*.93+sign*range(.23,.62),len*range(.62,.86),n-1)
   }
   for(let i=-1;i<=1;i++)fork([0,0,0],i*1.11,.37,3)
  });
  const plates=repeat('卷边层礁',k=>{
   for(let i=0;i<6;i++){
    const a=2.4*i,x=.21*cos(a),z=.21*sin(a),y=.05+.118*i,w=.47-.028*i;
    const p=(j,r)=>{
     const b=j*TAU/22,l=w*r*(1+.085*sin(5*b+a)+.061*cos(3*b));
     return [x+l*cos(b),y+r*r*(.112+.028*cos(6*b+a)+.061*sin(b-a)),z+l*sin(b)]
    };
    for(let j=0;j<22;j++){
     k.face(p(j,0),p(j,.91),p(j+1,.91),p(j+1,0),i%2?0x83b995:0x85c8ab,reef);
     k.face(p(j,.91),p(j,1),p(j+1,1),p(j+1,.91),0xfdf2d2,reef)
    }
    k.pole([0,0,0],p(0,0),.072,0x6f8671,reef,7)
   }
  });
  const sponges=repeat('管海绵',k=>{
   for(let i=0;i<8;i++){
    const a=i*2.4,r=.124-.004*i,h=range(.41,.87);
    const p=(j,v,l)=>[.29*cos(a)*v+l*r*cos(j*PI/5),h*v+.026*cos(j*PI/5+a),.29*sin(a)*v+l*r*sin(j*PI/5)];
    for(let j=0;j<10;j++){
     k.face(p(j,0,.67),p(j+1,0,.67),p(j+1,1,1),p(j,1,1),0xe59892,reef);
     k.face(p(j,1,1),p(j+1,1,1),p(j+1,1,.74),p(j,1,.74),0xffe7af,reef);
     k.face(p(j,1,.74),p(j+1,1,.74),p(j+1,.45,0),p(j,.45,0),0x672547,reef)
    }
   }
  });
  const grass=repeat('海草甸',k=>{
   for(let i=0;i<12;i++){
    const a=i*2.4,h=range(.36,1.16),x=range(-.34,.34),z=range(-.33,.33);
    const p=(v,d)=>[x+.21*v*v*cos(a)+d*.032*sin(a),h*v,z+.21*v*v*sin(a)-d*.032*cos(a)];
    k.face(p(0,-1),p(0,1),p(.62,1),p(.62,-1),0x2e7651,seaweed);
    k.face(p(.62,-1),p(.62,1),p(.94,.33),p(1,-.33),0x9cc858,seaweed)
   }
  });
  const rock=Pocket.scatter(water),colonies=[fans,plates,sponges];
  for(let i=0;i<118;i++){
   const x=range(-19,19),z=range(-22,10),y=sandAt(x,z),a=range(0,TAU);
   const rim=abs(x)>11.5||z< -16||z>7.3;
   const w=rim?range(1.5,3.6):range(.44,1.6),h=rim?range(1.8,4.7):range(.38,1.05);
   rock.stone(x,y-.07,z,w,h,w*.91,range(.47,.84),a,0,0,'stone'+(i%4));
   colonies[i%3].at(x,y+.59*h,z,rim?1.32:range(.66,1.11),a,[0xff987a,0xfaddee,0xdbb0fe,0xfeb186,0x97e9fc][i%5]);
   grass.at(x+.66*w,y-.15,z+.55*w,range(.61,1.17),a,0xc5eee4)
  }
  // Gardens along the route; leave the swim band above the tallest nearby branch.
  for(const [x,z] of [[-1,-2],[-5,-8],[4,-11],[3,1],[-7,-3],[0,-6]]){
   for(let i=0;i<8;i++){
    const a=i*2.4,X=x+1.34*cos(a),Z=z+1.21*sin(a),y=sandAt(X,Z);
    rock.stone(X,y,Z,.91,.68,.91,.67,a,0,0,'stone'+(i%4));
    colonies[i%3].at(X,y+.41,Z,range(.69,1.04),a*.16,[0xffb38d,0xa7fbef,0xffabb9][i%3])
   }
  }
  for(let k of [...colonies,grass,rock])k.end();
  for(let i=0;i<9;i++){
   const x=(i%3)*6-6+range(-1,1),z=Math.floor(i/3)*6-13;
   Pocket.beam(water,[x-5.4,9,z-4.7],[x+1.5,-4,z+.6],range(.66,1.96),0x72eafc,.043)
  }
  const bits=Pocket.motes(water,1270,()=>[range(-13,13),range(-3.25,5),range(-16,8)],0xb3ffef,.037);
  // Three specimens all face local +X. Flexible fins use local coordinates so
  // the phase of a wing beat stays continuous throughout a turn.
  const swim=`
    transformed.z+=.113*sin(5.4*position.x+6.1*diveTime)*smoothstep(.0,.69,-position.x);`;
  const fish=tissue('鳞光',swim);
  const ink=0x102432,ivory=0xfef4d7,gold=0xffc631;
  function eye(m,x,y,z,r,mat){
   for(const k of [-1,1]){
    m.bulb(x,y,z*k,r,r,.7*r,0xd79c46,mat);
    m.bulb(x,y,(z+.31*r)*k,.77*r,.77*r,.68*r,0x05111a,mat);
    m.bulb(x+.21*r,y+.34*r,(z+.92*r)*k,.187*r,.187*r,.143*r,ivory,mat)
   }
  }
  const banner=group('长鳍镰鱼',water),b=model(banner,false);
  const stripe=tissue('镰鱼鳞片',swim,`
    float band=diveL.x+.39*diveL.y+.047*sin(diveL.y*7.34);
    float rim9=min(min(abs(band+.201)-.073,abs(band-.119)-.078),abs(diveL.x-.336)-.042);
    vec3 base9=mix(vec3(.98,.53,.031),vec3(.99,.93,.741),smoothstep(-.298,-.284,band));
    diffuseColor.rgb=mix(vec3(.009,.034,.048),base9,smoothstep(-.005,.005,rim9));
    float scale9=sin(diveL.x*176.+sin(117.*diveL.y));
    diffuseColor.rgb*=.97+.042*scale9;`);
  const profile=(i,j)=>{
   const a=j*TAU/24,f=i/36,h=pow(max(0,sin(f*PI)),.73);
   return [f-.49,h*.317*sin(a),h*.121*cos(a)]
  };
  for(let i=0;i<36;i++)for(let j=0;j<24;j++){
   b.face(profile(i,j),profile(i+1,j),profile(i+1,j+1),profile(i,j+1),ivory,stripe)
  }
  for(let k of [-1,1]){
   b.face([-.387,.084*k,0],[-.657,.163*k,.005],[-.61,0,0],[-.423,0,0],gold,fish);
   b.face([-.34,.156*k,0],[-.28,.347*k,0],[-.041,.335*k,0],[.07,.249*k,0],k>0?gold:ink,fish);
   b.bulb(.056,-.055,k*.136,.131,.046,.013,gold,fish,[0,k*.37,.47])
  }
  b.pipe([[.032,.267,0],[-.088,.49,0],[-.294,.58,.014],[-.617,.61,.026]],.021,ivory,fish);
  b.bulb(.457,-.061,0,.096,.035,.043,ivory,fish);
  eye(b,.32,.042,.082,.042,fish);b.end();
  const body=banner.children[0].geometry.attributes;
  const normal=new V();
  for(let i=0;i<body.position.count;i++){
   const x=clamp(body.position.getX(i)+.49,.002,.998);
   const slope=.73*PI*pow(sin(PI*x),.46)*cos(PI*x);
   normal.set(-slope,body.position.getY(i)/(.317*.317),body.position.getZ(i)/(.121*.121)).normalize();
   body.normal.setXYZ(i,normal.x,normal.y,normal.z)
  }
  const turtle=group('绿海龟',water),t=model(turtle,false);
  const shell=tissue('龟甲','',`
   vec2 q=diveL.xz*vec2(4.3,5.7);
   vec2 step9=vec2(1.,1.732);
   vec2 s1=mod(q,step9)-.5*step9,s2=mod(q+.5*step9,step9)-.5*step9;
   vec2 p9=dot(s1,s1)<dot(s2,s2)?s1:s2;
   float cell=max(abs(p9.x),dot(abs(p9),vec2(.5,.866)));
   float grain=texture2D(diveNoise,diveL.xz*2.4).g;
   vec3 amber=mix(vec3(.106,.077,.022),vec3(.387,.324,.062),grain+.12*sin(cell*61.));
   diffuseColor.rgb=mix(amber,vec3(.65,.48,.21),smoothstep(.447,.493,cell));`);
  const flippers=tissue('鳍足',`
    transformed.y+=.52*sin(2.57*diveTime+position.x*.96)*pow(max(0.,abs(position.z)-.21),1.3);`,`
    float dot9=texture2D(diveSea,(diveL.xz+diveL.y*.61)*1.91).b;
    diffuseColor.rgb*=.73+.79*dot9;`);
  t.bulb(0,-.032,0,.641,.123,.461,0xf8dda8,fish);
  t.bulb(-.021,.064,0,.623,.201,.433,0x847a36,shell);
  t.bulb(.573,.037,0,.228,.108,.133,0x887b4c,flippers);
  t.bulb(.756,.079,0,.186,.136,.142,0xadb060,flippers);
  t.bulb(.829,.025,0,.131,.066,.116,0xf4d49c,fish);
  eye(t,.814,.11,.118,.037,fish);
  for(const k of [-1,1]){
   t.bulb(-.524,-.042,k*.309,.246,.034,.105,0x717443,flippers,[0,.43*k,0]);
   t.bulb(.348,-.028,k*.513,.139,.044,.334,0xbfa664,flippers,[0,-.13*k,0]);
   t.bulb(.207,-.031,k*.884,.107,.033,.337,0xbfa664,flippers,[0,-.55*k,0])
  }
  t.end();
  const ray=group('白点鹰鳐',water),r=model(ray,false);
  const wing=tissue('鳐翼',`
    transformed.y+=.33*pow(abs(position.z),1.58)*sin(2.6*diveTime+1.43*position.x-1.22*abs(position.z));
    transformed.z+=.117*sin(2.6*diveTime+2.73*position.x)*smoothstep(.42,2.2,-position.x);`,`
    vec2 spot9=(diveL.xz+.046*texture2D(diveNoise,diveL.xz*1.04).rg)*7.9;
    spot9.x+=floor(spot9.y)*.5;
    float da=length(fract(spot9)-.5);
    float white9=1.-smoothstep(.079,.132,da);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.89,.63),white9*.89*step(.0,diveL.y));`);
  const wingAt=(i,j,k,side)=>{
   const u=i/23,v=j/14,row=pow(u,.89);
   const nose=.69-1.126*row,tail=-.65-.18*sin(row*PI)+.21*row;
   return [tail+(nose-tail)*v,.011+.074*sin(u*PI)+side*(.008+.147*pow(1-u,1.28)*sin(v*PI)),k*1.42*u]
  };
  for(let k of [-1,1])for(let side of [-1,1])for(let i=0;i<23;i++)for(let j=0;j<14;j++){
   const p=(u,v)=>wingAt(u,v,k,side);
   r.face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),side<0?ivory:0x224e68,wing)
  }
  r.bulb(.483,.026,0,.309,.138,.219,0x224e68,wing);
  r.bulb(.729,-.017,0,.182,.057,.139,ivory,fish);
  eye(r,.586,.096,.177,.047,fish);
  r.pipe([[-.51,.016,0],[-.94,.012,0],[-1.65,-.123,.019],[-2.08,-.087,-.14]],.018,ink,wing);
  r.end();
  const targets=[banner,turtle,ray];
  const shoals=[],little=new T.SphereGeometry(1,10,6);
  for(let j=0;j<2;j++){
   const k=model(new T.Group(),false),hue=j?0xff9c39:0x81ddee;
   k.primitive(little,0,0,0,.257,.091,.064,hue,fish);
   k.primitive(little,0,-.031,0,.207,.063,.059,ivory,fish);
   for(let d of [-1,1]){
    k.face([-.183,.036*d,0],[-.378,.112*d,0],[-.309,0,0],[-.22,0,0],gold,fish);
    k.face([-.215,0,.061*d],[.106,0,.061*d],[.134,.022,.061*d],[-.187,.022,.061*d],j?0xfc5624:0x146c9f,fish);
    k.primitive(little,.165,.023,.049*d,.017,.019,.012,ink,fish)
   }
   const mesh=new T.InstancedMesh(k.end().children[0].geometry,fish,28);
   mesh.frustumCulled=false;water.add(mesh);shoals.push(mesh)
  }
  little.dispose();
  const pose=new T.Matrix4(),size=new V();
  function move(t){
   bits.position.set(.31*sin(t*.77),.33*sin(t*.55),.4*cos(t*.47));
   banner.position.set(-.96+.71*sin(.76*t),-.35+.17*sin(.99*t),-2+.45*cos(.76*t));
   banner.rotation.set(0,.64*sin(.76*t)+PI*(.5-.5*Math.tanh(5*cos(.76*t))),.092*cos(1.11*t),'YXZ');
   const phase=.49*t-1.66;
   turtle.position.set(-5+1.24*sin(phase),-.44+.19*cos(.88*t),-8.43+.76*cos(phase));
   turtle.rotation.set(-.17+.088*sin(t*2.57),Math.atan2(.76*sin(phase),1.24*cos(phase)),.117*sin(t*.83),'YXZ');
   ray.position.set(4.65+1.64*cos(.43*t),.26+.27*sin(.96*t),-11.37+1.26*sin(.43*t));
   ray.rotation.set(.19*sin(.86*t),Math.atan2(-1.26*cos(.43*t),-1.64*sin(.43*t)),.097*sin(t*.68),'YXZ');
   for(let j=0;j<2;j++){
    const m=shoals[j],a=t*(j?-.26:.28),b=(j?PI:0)+a;
    for(let i=0;i<m.count;i++){
     const k=i*2.37,u=b+.26*sin(k*3.41)+i*.012,w=.51+.24*cos(3.1*k);
     pose.makeRotationY(Math.atan2((j?-1:1)*.51*sin(u),(j?-1:1)*cos(u)));
     pose.scale(size.setScalar(w)).setPosition(10*sin(u)+1.54*sin(k),j?-.86+.45*cos(k+t*.8):1.17+.63*sin(k+t*.54),5.1*cos(u)+(j?-5.2:-9.39)+1.14*cos(3*k));
     m.setMatrixAt(i,pose)
    }
    m.instanceMatrix.needsUpdate=true
   }
  }
  return {targets,move,draw(){sky.position.copy(cam.position);Pocket.drawScene(water)}}
 }

 function startReef(){
  const pool=startReef.pool||(startReef.pool=makeBeachReef());
  const s={kind:'beachDive',title:'潜游 · 追光摄礁',exit:'beachDive',pad:true,
   targets:pool.targets,eye:new V(0,.14,4.8),caught:0,done:false,ready:false,follow:false};
  const xAxis=new V(1,0,0),delta=new V(),projected=new V(),album=document.createElement('canvas');
  album.width=720;album.height=405;
  const ctx=album.getContext('2d');
  ctx.fillStyle='#f9f3df';ctx.fillRect(0,0,720,405);
  ctx.textAlign='left';ctx.fillStyle='#0d444c';ctx.font='600 28px "PingFang SC",sans-serif';
  ctx.fillText('蓝洞潜游 · 追光摄礁',21,53);
  ctx.textAlign='right';ctx.fillStyle='#35757a';ctx.font='16px Georgia,serif';ctx.fillText('BLUEBERRY   /   REEF LOG',694,52);
  ctx.textAlign='center';
  const visor=document.createElement('div');
  visor.setAttribute('aria-hidden','true');
  visor.style.cssText='position:absolute;top:50%;left:50%;width:28vmin;height:28vmin;transform:translate(-50%,-50%);pointer-events:none;filter:drop-shadow(0 1px 2px #042e4566)';
  for(let i=0;i<4;i++){
   const corner=document.createElement('i');
   corner.style.cssText='position:absolute;left:0;top:0;width:21%;height:21%;border:solid currentColor;border-width:2px 0 0 2px;border-radius:39% 0 0 0;transform-origin:14vmin 14vmin;transform:rotate('+90*i+'deg)';
   visor.appendChild(corner)
  }
  const here=()=>s.targets[min(2,s.caught)].position;
  const guide=()=>{s.follow=true;aim();update()};
  function aim(){
   delta.subVectors(here(),s.eye);
   s.pan=Math.atan2(delta.x,-delta.z);s.tilt=clamp(Math.atan2(delta.y,hypot(delta.x,delta.z)),-1.3,1.3)
  }
  function update(){
   if(s.done)return;
   delta.subVectors(here(),s.eye);const dist=delta.length(),aspect=innerWidth/innerHeight;
   projected.copy(delta).applyAxisAngle(Y,s.pan).applyAxisAngle(xAxis,-s.tilt);
   const tangent=Math.tan((aspect<1?68:57)*rad*.5);
   const reach=-projected.z*tangent*min(1,aspect)*.28;
   const framed=abs(projected.x)<=reach&&abs(projected.y)<=reach;
   s.ready=framed&&dist>=1.85&&dist<=4.65;
   visor.style.color=s.ready?'#8bffbe':'#fff1bd';
   const turn=projected.z>0?'向后':abs(projected.x)>abs(projected.y)?(projected.x<0?'向左':'向右'):(projected.y>0?'向上':'向下');
   const hint=s.ready?'已合焦 · 按快门或点画面拍摄':dist<1.85?'太近了，后退一些':!framed?turn+'转动镜头，或点「追踪」':touchMode?'向上推摇杆游近，拖动画面对焦':'WASD 游近，拖动或用方向键对焦';
   Trips.status(hereName()+'　'+dist.toFixed(1)+' m　'+s.caught+' / 3',hint,s.caught/3)
  }
  const hereName=()=>s.targets[min(2,s.caught)].name;
  // Capture the exact unobstructed frame on shutter, before tracking the next
  // animal. Only the player's explicit save places a single print in the journal.
  function shoot(){
   if(s.done)return;
   update();
   if(!s.ready){tone(173,.082,.042);return}
   s.lens();pool.draw();
   const w=canv.width,h=canv.height,i=s.caught;
   const p=projected.copy(here()).project(cam);
   const size=min(w,h),sx=clamp((1+p.x)*w*.5-size*.5,0,w-size),sy=clamp((1-p.y)*h*.5-size*.5,0,h-size);
   ctx.drawImage(canv,sx,sy,size,size,21+228*i,79,222,222);
   const center=132+228*i;
   ctx.fillStyle='#a56e40';ctx.font='italic 16px Georgia,serif';ctx.fillText('0'+(i+1),center,333);
   ctx.fillStyle='#0d444c';ctx.font='600 22px "PingFang SC",sans-serif';ctx.fillText(hereName(),center,368);
   tone(941,.102,.065);tone(1322,.075,.039,.071);
   s.caught++;s.follow=s.ready=false;visor.style.color='#fff1bd';
   if(s.caught<3){update();return}
   s.done=true;visor.hidden=true;
   Trips.status('三种海洋生物都拍到了','可继续潜游，或把三联照收进纪念册。',1);
   const leave=['KeyE','回码头',()=>Trips.leave()];
   Trips.panel([['KeyR','收藏三联照',()=>{
    Trips.keep('追光摄礁 · 蓝洞潜水码头',album.toDataURL('image/jpeg',.91));
    Trips.panel([leave]);Trips.status('三联照已收藏','退出后可在纪念册里查看。',1)
   },'main'],leave]);
   win('reef')
  }
  s.enter=()=>{$('experience').appendChild(visor);pool.move(0);aim();update()};
  s.spin=(u,v)=>{if(u||v){s.follow=false;s.pan+=u;s.tilt=clamp(s.tilt+v,-1.3,1.3)}};
  s.tap=shoot;s.buttons=[['KeyQ','追踪',guide],['KeyE','快门',shoot,'main']];
  s.tick=(dt,{h,v})=>{
   pool.move(s.t);
   if(s.follow)aim();
   if(s.follow&&v>0)v*=clamp((s.eye.distanceTo(here())-3)*1.63,0,1);
   const speed=2.83*dt/max(1,hypot(h,v)),z=v*cos(s.tilt);
   s.eye.x=clamp(s.eye.x+speed*(sin(s.pan)*z+cos(s.pan)*h),-8.6,8.6);
   s.eye.z=clamp(s.eye.z+speed*(sin(s.pan)*h-cos(s.pan)*z),-13.7,5.4);
   s.eye.y=clamp(s.eye.y+speed*v*sin(s.tilt),-.56,1.8);
   if(s.follow)aim();
   update()
  };
  s.lens=()=>Trips.camera(s.eye.x,s.eye.y,s.eye.z,s.pan,s.tilt,57);
  s.draw=pool.draw;s.free=()=>visor.remove();
  return Trips.begin(s)
 }

 clubhouse();avenues();amenities();loungeBeach();
 tacklePier();diveHarbour();surfCamp();buoyRun();rescueStation();
 attendant('host',C-9.24,deckY,CZ-1.58);
 attendant('guide',C,deckY,CZ-2.802,PI);
 attendant('coach',D+4.99,deckY,DZ+16.84);
 tideline();porchLight();green.finish();nursery.finish();
 return {root,shore,directory,gates,track,startSurf,startFishing,startReef,startRescue}
})();
