// Twinberry Island V9 · editor, room patterns, furniture, navigation and editable blueprints.
const Build9=(()=>{
'use strict';
// Twinberry · modular pieces. The floor centre is (0,0,0), +Z is the usable face.
// draw(batch,id,tint,opts) appends to an R8.model. The caller flushes the batch.
// 'base' and 'moving' share coordinates. Suggested transforms on moving geometry:
// vat: rotate Y about the origin (2.2*t). belt: translate X by 0.30*sin(1.8*t).
// lathe: rotate X about (0,1.01,0), e.g. T(0,1.01,0) Rx(5*t) T(0,-1.01,0).
const Atelier9=(()=>{
 'use strict';
 const catalog={
  bed:    {name:'云被双人床',group:'起居',w:2.4,d:3,h:1.35,price:160,key:'rest'},
  sofa:   {name:'海湾双人沙发',group:'起居',w:3,d:1.25,h:1.04,price:115,key:'sit'},
  table:  {name:'双人早餐桌',group:'起居',w:1.6,d:1,h:1.16,price:58},
  chair:  {name:'曲背餐椅',group:'起居',w:.65,d:.65,h:.96,price:23,key:'sit'},
  lamp:   {name:'褶裙落地灯',group:'起居',w:.55,d:.55,h:1.76,price:28,key:'light'},
  plant:  {name:'陶盆鹤望兰',group:'起居',w:.75,d:.75,h:1.32,price:18},
  books:  {name:'橡木书架',group:'起居',w:1.6,d:.55,h:2.2,price:66},
  media:  {name:'影音电视柜',group:'起居',w:2,d:.5,h:1.7,price:135},
  kitchen:{name:'双灶料理台',group:'厨卫',w:3.2,d:1,h:2.25,price:168,key:'cook'},
  fridge: {name:'冷藏冰箱',group:'厨卫',w:.95,d:.9,h:1.91,price:86},
  tub:    {name:'石砌泡澡缸',group:'厨卫',w:2.15,d:1,h:.87,price:145,key:'bath'},
  tree:   {name:'金桔树',group:'庭院',w:1.3,d:1.3,h:2.7,price:42},
  farm:   {name:'草莓种植箱',group:'庭院',w:1.8,d:1.8,h:.7,price:78,key:'harvest'},
  pool:   {name:'庭院环形泡池',group:'庭院',w:3.6,d:3.6,h:.62,price:280,key:'swim'},
  bench:  {name:'木格长椅',group:'庭院',w:2,d:.8,h:.92,price:52,key:'sit'},
  shade:  {name:'海风遮阳伞',group:'庭院',w:2.5,d:2.5,h:2.65,price:72},
  flowers:{name:'滨海花箱',group:'庭院',w:1.6,d:.7,h:.78,price:36},
  counter:{name:'铜边收银台',group:'营业',w:2.6,d:1,h:1.62,price:125,key:'shop'},
  shelf:  {name:'选物展示架',group:'营业',w:2,d:.7,h:2.16,price:78,key:'stock'},
  vat:    {name:'铜釜熬煮机',group:'生产',w:1.7,d:1.7,h:2.17,price:230,key:'craft'},
  belt:   {name:'成品输送带',group:'生产',w:3,d:1,h:1.3,price:150,key:'craft'},
  lathe:  {name:'木工车床',group:'生产',w:2.6,d:1.25,h:1.54,price:205,key:'craft'},
  crate:  {name:'集货木箱',group:'生产',w:1,d:1,h:.93,price:24}
 };
 const {plain,brushed,luminous,oak,wool,travertine}=R8;
 const {sin,cos,PI}=Math,turn=2*PI,pair=[-1,1];
 const wood=0xb57b49,pale=0xe0b579,deep=0x66412e,iron=0x293941,gold=0xc38b51,
       tin=0xc0cac9,ivory=0xfff4dc,clay=0xbd6548,leaf=0x547449,glow=0xffdb8e;
 function draw(m,type,tint,opts={}){
  if(!Object.prototype.hasOwnProperty.call(catalog,type))return;
  const color=Number.isFinite(tint)?tint:0x387565,moving=opts.part==='moving';
  const {panel:b,pole,disc,face,pipe,hoop,bulb}=m;
  const stock=Number.isFinite(opts.stock)?Math.max(0,Math.floor(opts.stock)):12;
  const craft=opts.product==='craft',lit=opts.lit!==false;
  // Revolved profile, bottom to top then inward. sx and sz allow elliptical rims.
  function vessel(x,y,z,sx,sz,path,n,mat=plain){
   const point=([r,h],a)=>[x+sx*r*cos(a),y+h,z+sz*r*sin(a)];
   for(let j=1;j<path.length;j++){
    const prev=path[j-1],next=path[j];
    for(let i=0;i<n;i++){
     const a=i*turn/n,t=(i+1)*turn/n;
     const u=point(prev,a),v=point(next,a),w=point(next,t),d=point(prev,t);
     if(next[0]===0)face(u,v,d,d,next[2],mat);
     else face(u,v,w,d,next[2],mat)
    }
   }
  }
  function feet(x,z,y,dx=0,dz=0,r=.033,col=wood){
   for(const i of pair)for(const j of pair){
    const u=x*i,v=z*j;
    pole([u,.014,v],[u+dx*i,y,v+dz*j],r,col,oak,8);
    disc(u,.023,v,r+.005,.046,gold,brushed,8)
   }
  }
  function item(x,y,z,s=1){
   if(craft){
    vessel(x,y,z,s,s,[[.071,0],[.108,.105,wood],[.11,.16,color],[.051,.228,color],
      [.051,.264,ivory],[.035,.264,gold],[0,.232,deep]],10);
   }else{
    disc(x,y+.111*s,z,.1*s,.222*s,0xac3348,plain,10);
    disc(x,y+.114*s,z,.102*s,.084*s,ivory,plain,10);
    disc(x,y+.239*s,z,.104*s,.034*s,gold,brushed,10);
    b(x,y+.114*s,z+.102*s,.041*s,.041*s,.004*s,color,plain,0,[0,0,.785])
   }
  }
  function foliage(x,y,z,r,h,n,phase=0){
   for(let i=0;i<n;i++){
    const a=i*2.4+phase,u=cos(a),v=sin(a),k=((i*7)%11)/11;
    const d=r*(.98-k*.64),w=r*(.104+.047*k),l=h*(.45+.55*k);
    const at=(s,f,q=0)=>[x+d*s*u-w*v*q,y+l*f,z+d*s*v+w*u*q];
    const start=at(0,0),tip=at(1,1),rib=at(.51,.812);
    for(const side of pair){
     const edge=at(.53,.716,side),end=at(.851,.936,side*.55);
     face(start,edge,rib,rib,side>0?leaf:0x8aab59);
     face(edge,end,tip,rib,i%3===0?0x708947:side>0?0x426647:leaf)
    }
   }
  }
  function control(x,y,z){
   b(x,y,z,.34,.177,.048,iron);
   b(x-.065,y,z+.026,.152,.093,.009,0x83d5b8,luminous);
   for(const i of pair)pole([x+.059+.059*(i+1)/2,y,z+.022],[x+.059+.059*(i+1)/2,y,z+.048],.023,i<0?gold:clay,brushed,8)
  }
  if(moving){
   if(type==='vat'){
    disc(0,2.04,0,.062,.26,tin,brushed,14);
    hoop(0,2.102,0,.285,.024,color,brushed,'y',24);
    for(let i=0;i<3;i++)pole([0,2.102,0],[.28*cos(i*turn/3),2.102,.28*sin(i*turn/3)],.021,gold,brushed,8);
    disc(.267,2.126,0,.033,.082,ivory,brushed,10)
   }else if(type==='belt'){
    for(let i=-2;i<=2;i++)item(.49*i,.906,0,1.34)
   }else if(type==='lathe'){
    const axle=(a,d,r,c,mat)=>pole([a,1.01,0],[d,1.01,0],r,c,mat,18);
    axle(-.732,-.542,.254,tin,brushed);axle(-.543,.51,.148,pale,oak);
    axle(.507,.675,.094,tin,brushed);
    for(let i=0;i<3;i++){
     const a=i*turn/3;
     b(-.508,1.01+.185*cos(a),.185*sin(a),.101,.095,.068,iron,brushed,0,[a,0,0])
    }
    for(let i=0;i<8;i++)axle(-.431+i*.115,-.326+i*.115,.151+.046*cos(i*1.33)**2,i%3?wood:pale,oak);
    b(.266,1.161,0,.222,.015,.028,deep,oak)
   }
   return
  }
  switch(type){
   case 'bed':{
    b(0,.123,0,2.048,.246,2.746,deep,oak);
    b(0,.255,0,2.149,.031,2.804,glow,luminous);
    b(0,.31,0,2.395,.109,2.981,wood,oak);
    b(0,.778,-1.39,2.4,1.144,.213,color,wool,.088);
    for(let i=-8;i<=8;i++)b(i*.132,.943,-1.282,.008,.64,.008,pale,wool);
    b(0,.473,.077,2.238,.273,2.739,ivory,wool,.11);
    b(0,.641,.432,2.295,.162,2.092,0xede5d9,wool,.078);
    for(const i of pair)b(i*.533,.784,-.972,1.028,.424,.55,ivory,wool,.164,[-.32,.056*i,0]);
    b(.315,.827,-.574,.629,.316,.226,color,wool,.108,[-.424,.093,.124]);
    // A continuous folded coverlet extends beyond the foot of the bed.
    const duvet=(u,v)=>{
     const drop=Math.max(0,(Math.abs(u)-.91)/.09),foot=Math.max(0,(v-.89)/.11);
     return [1.179*u,.757-.268*drop-.294*foot+.204*drop*foot+.011*sin(17*u+8*v)+.007*cos(31*u-7*v),
       -.562+1.965*Math.min(1,v/.91)+.038*foot+.011*sin(19*u+4*v)]
    };
    for(let i=0;i<22;i++)for(let j=0;j<13;j++){
     const u=i/11-1,v=j/13,e=u+1/11,t=v+1/13;
     face(duvet(u,v),duvet(e,v),duvet(e,t),duvet(u,t),j===0?0xdecfbe:0xf2ece1,wool)
    }
    b(0,.775,.793,2.316,.044,.552,color,wool,.019);
    for(const i of pair){
     b(i*1.148,.53,.793,.038,.402,.546,color,wool);
     for(let j=0;j<12;j++)b(i*1.148,.313,.557+.043*j,.016,.067,.014,pale,wool);
     b(0,.799,.793+.2*i,2.262,.005,.014,pale,wool)
    }
    break
   }
   case 'sofa':{
    feet(1.281,.463,.202,0,0,.054,deep);
    b(0,.234,0,2.88,.199,1.112,wood,oak);
    b(0,.141,0,2.876,.028,1.106,iron,brushed);
    for(let u of pair)for(let v of pair){
     disc(u*1.281,.03,.463*v,.072,.038,deep,oak,10);
     disc(u*1.281,.112,.463*v,.059,.019,gold,brushed,10)
    }
    b(0,.586,-.486,2.875,.855,.272,color,wool,.092);
    for(const i of pair){
     b(1.35*i,.481,.053,.298,.638,1.14,color,wool,.107);
     b(.6*i,.426,.105,1.194,.259,1.025,0xf0e3cd,wool,.103);
     b(.598*i,.766,-.293,1.182,.497,.269,color,wool,.116,[-.126,0,-.025*i]);
     b(.922*i,.74,-.049,.411,.394,.224,i>0?0xd7bd99:0xe3ded0,wool,.102,[-.278,-.199*i,.187*i])
    }
    const fold=(j,k)=>{
      const prof=[[.021,.565],[.368,.575],[.54,.58],[.611,.519],[.619,.288],[.608,.136]];
      return [-.971+.055*j+.034*sin(k*.89),prof[k][1]+.011*sin(j*2.423+k*.281),prof[k][0]+.009*cos(k+j)]
    };
    for(let j=0;j<9;j++)for(let k=0;k<5;k++)face(fold(j,k),fold(j+1,k),fold(j+1,k+1),fold(j,k+1),j===1?color:0xddd4bd,wool);
    // Keep the fabric inside the original armrest's swept footprint.
    const toss=(i,j)=>{
     const path=[[1.027,.537],[1.16,.584],[1.196,.76],[1.243,.811],[1.377,.824],[1.451,.806],[1.497,.755],[1.503,.62],[1.502,.414],[1.499,.311]];
     const [x,y]=path[j],k=i/13,p=.007*sin(k*23+.35*j)+.003*cos(k*52);
     return [x+p*.62,y+p+(j===9?.017*sin(k*8):0),-.24+.533*k+.047*Math.sin(j*.49)]
    };
    for(let i=0;i<13;i++){
     for(let j=0;j<9;j++)face(toss(i,j),toss(i+1,j),toss(i+1,j+1),toss(i,j+1),j===8||i===1||i===11?0xb18d62:0xdac8aa,wool);
     const [x,y,z]=toss(i,9);
     face([x,y,z],[x,y,z+.026],[x+.004,y-.057,z+.029],[x+.006,y-.071,z+.007],0xf2dfbb,wool)
    }
    break
   }
   case 'table':{
    feet(.691,.399,.765,-.08,-.06,.045);
    b(0,.708,0,1.344,.124,.788,deep,oak);
    b(0,.796,0,1.598,.086,.997,pale,oak,.043);
    if(opts.tea){
     // A reading table with a linen mat, a stoneware tea set and an open book.
     b(.279,.842,-.016,.796,.006,.671,0xd4c3a4,wool,0,[0,-.047,0]);
     b(.342,.867,-.04,.567,.042,.395,0x77614a,oak,.019);
     for(let i of pair){
      b(.342,.894,-.04+.191*i,.58,.038,.018,pale,oak);
      const x=.342+i*.126;
      disc(x,.894,-.006,.103,.014,0xe4dbcd,plain,18);
      vessel(x,.901,-.006,1,1,[[.048,0],[.064,.033,ivory],[.073,.094,0x9ca99a],[.065,.099,ivory],[.064,.091,ivory],[0,.079,0x66452b]],16);
      hoop(x+.074*i,.953,-.006,.027,.006,0xd1c2a9,plain,'z',10)
     }
     vessel(-.498,.839,-.243,1,1,[[.06,0],[.082,.041,0x619689],[.067,.138,0x66938a],[.027,.181,0xc2af89],[.027,.197,0xd8c4a6],[0,.182,deep]],16);
     foliage(-.498,1.018,-.243,.128,.134,8,.32);
     const bx=-.348,bz=.176;
     b(bx,.852,bz,.538,.023,.311,0x57776f,wool,0,[0,.089,0]);
     for(let s of pair){
      const x=bx+.129*s,z=bz-.012*s;
      b(x,.869,z,.251,.022,.302,ivory,plain,0,[0,.089,.027*s]);
      if(s<0)b(x,.882,z-.042,.191,.004,.156,0x809b94,plain,0,[0,.089,.028*s]);
      for(let j=s<0?5:0;j<8;j++){
       const d=(j-3.5)*.031;
       b(x+.088*d,.885,z+d,j===7?.12:.184,.003,.007,j===0?clay:0x9d9a89,plain,0,[0,.089,.027*s])
      }
     }
     break
    }
    b(0,.846,0,.334,.013,.99,color,wool);
    for(const i of pair){
     disc(i*.45,.853,0,.23,.026,ivory,plain,20);
     disc(i*.45,.871,0,.195,.012,0xdddac7,plain,20);
     disc(i*.564,.91,-.329,.082,.142,color,plain,14);
     disc(i*.564,.981,-.329,.07,.005,deep,plain,14);
     hoop(i*.641,.918,-.329,.043,.011,color,plain,'z',12);
     for(const j of pair)b(i*.45+.27*j,.849,0,.026,.018,.312,gold,brushed)
    }
    vessel(0,.852,0,1,1,[[.072,0],[.122,.104,ivory],[.053,.222,ivory],[.053,.274,clay],[0,.274,deep]],14);
    break
   }
   case 'chair':{
    feet(.267,.263,.47,-.044,-.042,.03);
    b(0,.41,0,.591,.094,.568,wood,oak);
    b(0,.504,.017,.625,.136,.607,color,wool,.062);
    for(let i=-3;i<=3;i++){
     const x=i*.083;
     pole([x,.451,-.201],[x,.841,-.25+.68*x*x],.021,wood,oak,8)
    }
    b(0,.827,-.245,.631,.252,.14,pale,oak,.061,[-.069,0,0]);
    break
   }
   case 'lamp':{
    disc(0,.043,0,.245,.086,iron,brushed,28);
    disc(0,.097,0,.186,.028,gold,brushed,24);
    disc(0,.894,0,.027,1.63,gold,brushed,12);
    disc(0,1.307,0,.077,.142,color,brushed,16);
    for(let i=0;i<48;i++){
     const edge=(j,y,r)=>[r*(j%2?.916:1)*cos(j*turn/48),y,r*(j%2?.916:1)*sin(j*turn/48)];
     face(edge(i,1.268,.272),edge(i,1.714,.167),edge(i+1,1.714,.167),edge(i+1,1.268,.272),
          lit?(i%2?glow:ivory):color,lit?luminous:wool)
    }
    for(const [y,r] of [[1.266,.265],[1.715,.163]])hoop(0,y,0,r,.008,gold,brushed,'y',24);
    disc(0,1.732,0,.047,.056,gold,brushed,12);
    disc(0,1.283,0,.249,.016,lit?ivory:color,lit?luminous:plain,24);
    pole([.186,1.298,0],[.186,1.027,0],.006,gold,brushed,6);
    bulb(.186,1.026,0,.019,.036,.019,gold,brushed);
    break
   }
   case 'plant':{
    vessel(0,0,0,1,1,[[.134,0],[.149,.042,deep],[.21,.13,color],[.239,.419,color],
      [.244,.425,gold],[.244,.46,gold],[.224,.46,ivory],[0,.438,deep]],24);
    for(let j=0;j<24;j++){
     const a=j*turn/24;
     pole([.21*cos(a),.14,.21*sin(a)],[.238*cos(a),.414,.238*sin(a)],.006,pale,oak,5)
    }
    foliage(0,.44,0,.363,.92,19);
    foliage(0,.44,0,.245,.55,14,.35);
    break
   }
   case 'books':{
    b(0,1.1,-.237,1.596,2.2,.067,deep,oak);
    for(const i of pair)b(i*.762,1.1,0,.076,2.2,.543,wood,oak);
    for(let j=0;j<=5;j++){
     const y=.086+.415*j;
     b(0,y,.016,1.465,.073,.509,pale,oak);
     if(j===5)break;
     if(j===0){
      for(const i of pair){
       b(.36*i,.286,.02,.695,.314,.467,color,oak);
       b(.36*i,.308,.259,.17,.028,.028,gold,brushed)
      }
     }else for(let i=0;i<12;i++){
      const x=-.646+.112*i,h=.203+.108*(.5+.5*cos(i*21+j*1.3));
      b(x,y+.037+h/2,.004,.102,h,.314,[color,ivory,clay,leaf,pale,0x475069][(i+2*j)%6],wool);
      b(x,y+.098,.164,.091,.012,.008,gold,brushed)
     }
    }
    break
   }
   case 'media':{
    feet(.842,.167,.152,0,0,.032,iron);
    b(0,.289,0,2,.34,.5,wood,oak);
    b(0,.117,0,1.858,.039,.423,0x60554b,oak);
    b(0,.454,0,2,.033,.5,0xd4c4ae,travertine);
    for(const i of pair){
     b(.708*i,.071,.181,.064,.134,.069,0x9c7e5c,oak);
     b(.708*i,.023,.181,.073,.027,.073,0x735e44,brushed)
    }
    for(let j=-1;j<=1;j++){
     b(j*.644,.286,.232,.622,.279,.034,j?color:iron,oak);
     if(j)b(j*.644,.324,.243,.152,.022,.012,gold,brushed)
    }
    for(let j=-8;j<=8;j++)b(j*.033,.28,.248,.009,.21,.004,deep,oak);
    b(0,.482,0,.662,.046,.286,iron,brushed);
    b(0,.587,-.093,.12,.199,.089,iron,brushed);
    b(0,1.16,-.066,1.886,1.08,.119,iron,brushed,.037);
    b(0,1.162,-.001,1.841,1.028,.019,0x273c53,brushed);
    b(0,.635,.013,.083,.011,.011,glow,luminous);
    b(-.489,.493,.119,.244,.041,.123,0xf0e6d6,wool,0,[0,.151,0]);
    b(-.489,.518,.119,.253,.009,.131,0x697a76,oak,0,[0,.151,0]);
    b(.485,.488,.123,.19,.028,.064,0x2e3d44,brushed);
    for(let i=0;i<5;i++)b(.433+.025*i,.503,.123,.012,.003,.031,i===0?0xb06e52:0x859894,brushed);
    for(const i of pair){
     b(i*.812,.552,.137,.231,.18,.153,iron,plain,.026);
     pole([i*.812,.551,.21],[i*.812,.551,.23],.069,deep,plain,16);
     pole([i*.812,.551,.23],[i*.812,.551,.239],.031,gold,brushed,12)
    }
    break
   }
   case 'kitchen':{
    b(0,.465,-.013,3.099,.93,.916,deep,oak);
    for(let j=-2;j<=2;j++){
     const x=j*.618;
     b(x,.493,.439,.606,.802,.044,j===1?iron:color,oak);
     b(x,.782,.476,.216,.029,.036,gold,brushed);
     if(j!==1)b(x,.671,.463,.587,.013,.006,deep,oak)
    }
    b(.618,.446,.463,.537,.473,.009,0x4c5b62,brushed);
    b(0,.956,0,3.195,.087,.994,ivory,travertine,.032);
    b(0,1.528,-.467,3.091,1.153,.063,pale,travertine);
    b(0,2.063,-.255,3.136,.369,.453,wood,oak);
    for(let i=-2;i<=2;i++)b(i*.62,2.059,-.009,.603,.339,.053,color,oak);
    b(0,1.869,-.102,2.996,.033,.085,glow,luminous);
    b(-.808,1.002,.06,1.02,.024,.642,tin,brushed);
    b(-.808,1.017,.06,.928,.014,.563,iron,brushed);
    disc(-.828,1.027,.039,.062,.007,tin,brushed,14);
    pipe([[-.808,1,-.345],[-.808,1.313,-.345],[-.808,1.404,-.162],
      [-.808,1.323,.01],[-.808,1.241,.01]],.028,0xb4bdc0,brushed,8,14);
    b(.724,1.018,.032,1.286,.037,.749,iron,brushed);
    for(const i of pair)hoop(.724+.31*i,1.039,.032,.22,.011,tin,brushed,'y',24);
    b(.724,1.814,-.183,1.283,.129,.613,tin,brushed);
    b(.724,1.745,-.161,1.062,.011,.394,iron);
    break
   }
   case 'fridge':{
    b(0,.072,-.022,.794,.144,.768,iron);
    b(0,1,-.05,.941,1.818,.796,tin,brushed,.062);
    for(const [y,h] of [[.391,.554],[1.285,1.192]])
     b(0,y,.331,.922,h,.149,color,brushed,.047);
    for(const [x,y,h] of [[-.359,1.211,.731],[-.359,.405,.287]]){
     b(x,y,.429,.035,h,.037,gold,brushed);
     for(const i of pair)b(x,y+i*(h*.5-.037),.396,.028,.054,.087,gold,brushed)
    }
    control(.143,1.587,.397);
    for(let j=0;j<5;j++)b(0,.034+j*.014,.365,.674,.006,.012,tin,brushed);
    break
   }
   case 'tub':{
    vessel(-.081,0,0,.972,.498,[[.735,0],[.752,.073,color],[.96,.452,ivory],
      [1,.596,ivory],[.982,.629,ivory],[.88,.629,ivory],[.817,.453,color],[0,.453,0x67b9c6]],40);
    pipe([[.961,0,0],[.961,.677,0],[.93,.802,0],[.808,.835,0],[.701,.749,0]],
      .031,gold,brushed,8,12);
    disc(.96,.045,0,.082,.09,gold,brushed,16);
    for(let j=0;j<2;j++)hoop(-.18,.457,0,.131+.071*j,.005,0xbde6e2,plain,'y',24);
    break
   }
   case 'tree':{
    // The planting well, soil and a segment of curved seating all fit inside
    // the original 1.30 m placement square. The trunk grows from the soil.
    const bark=0x72523b,stone=0xd8d2c3,phase=opts.phase||0;
    vessel(0,.002,0,1,1,[[.523,0],[.523,.056,0x857e70],[.602,.074,stone],
     [.602,.344,stone],[.624,.347,0xb2a28d],[.624,.386,0xe4ddca],[.373,.386,0xe4ddca],[.373,.273,0x827664]],24,travertine);
    disc(0,.262,0,.377,.036,0x66513a,plain,24);
    const p=(a,r,y)=>[r*sin(a),y,r*cos(a)];
    for(let i=-5;i<=5;i++){
     const start=i*.177-.081,end=i*.177+.081;
     const wood=i%3===0?0xb58e66:0xc29f77;
     face(p(start,.335,.427),p(end,.335,.427),p(end,.647,.427),p(start,.647,.427),wood,oak);
     for(const r of [.335,.647])face(p(start,r,.388),p(end,r,.388),p(end,r,.427),p(start,r,.427),wood,oak);
     for(const a of [start,end])face(p(a,.335,.386),p(a,.647,.386),p(a,.647,.427),p(a,.335,.427),0x9b7758,oak)
    }
    for(let j=0;j<7;j++)foliage(.217*sin(j*.946),.278,.217*cos(j*.946),.126,.149,5,j*2.9+phase);
    pipe([[0,.257,0],[.041,.636,-.035],[-.071,1.018,.018],[.053,1.429,0],[-.041,2.051,-.032]],.068,bark,oak,8,10);
    for(let i=0;i<11;i++){
     const a=i*2.398+phase,r=.366-i*.024,x=r*cos(a),z=r*sin(a),y=1.186+i*.12+.085*cos(a);
     pole([.013,y-.373,-.008],[x,y,z],.04-i*.0017,bark,oak,6);
     // Curved, alternately arranged leaves, with the lighter tips facing up.
     for(let j=0;j<20;j++){
      const t=a+j*2.399,q=(j+.5)/20,k=Math.sqrt(1-q*q);
      const u=cos(t),v=sin(t),l=k*(.212+.054*sin(t*6.96));
      const base=[x+.027*u,y-.041+q*.123,z+.027*v],tip=[x+l*u,y+.332*q-.066*k,z+l*v];
      const leafAt=(n,b,h)=>[base[0]+(tip[0]-base[0])*n-b*v,base[1]+(tip[1]-base[1])*n+h,base[2]+(tip[2]-base[2])*n+b*u];
      const mid=leafAt(.51,0,.073);
      for(const s of pair){
       const co=s<0?color:j%4===0?0x86a355:j%2?0x567e49:0x67894c;
       face(base,leafAt(.51,s*.056,.043),tip,mid,co)
      }
     }
     if(i%3!==1){
      const u=x+.137*cos(a),v=z+.137*sin(a);
      pole([x,y,z],[u,y+.034,v],.009,leaf,plain,5);
      vessel(u,y-.102,v,1,1,[[0,0],[.059,.027,0xc97620],[.069,.074,0xf39828],
        [.051,.117,0xffb532],[.019,.126,0xeaa633],[0,.137,leaf]],8)
     }
    }
    break
   }
   case 'farm':
   case 'flowers':{
    const fruit=type==='farm',w=fruit?1.794:1.596,d=fruit?1.794:.698;
    b(0,.125,0,w-.062,.25,d-.062,fruit?deep:0x958b7b,fruit?oak:travertine);
    for(const j of pair){
     if(!fruit){
      b(0,.184,j*(d/2-.04),w,.293,.073,0xd6cebf,travertine);
      b(j*(w/2-.043),.184,0,.074,.293,d-.149,0xddd7cd,travertine);
      b(0,.333,j*(d/2-.045),w,.029,.088,0x9a8a72,brushed);
      b(j*(w/2-.046),.333,0,.089,.029,d-.171,0x9a8a72,brushed);continue
     }
     for(let k=0;k<3;k++){
      b(0,.069+.111*k,j*(d/2-.038),w,.105,.074,color,oak);
      b(j*(w/2-.038),.069+.111*k,0,.074,.105,d-.152,wood,oak)
     }
     b(0,.362,j*(d/2-.05),w,.054,.101,pale,oak);
     b(j*(w/2-.05),.362,0,.101,.054,d-.21,pale,oak)
    }
    b(0,.305,0,w-.154,.059,d-.154,0x533422);
    if(fruit){
     for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const x=i*.511,z=j*.511;
      foliage(x,.327,z,.259,.353,10,i+j*.648);
      for(const s of pair){
       const u=x+.113*s;
       pole([x,.338,z],[u,.482,z+.113],.009,leaf,plain,5);
       vessel(u,.369,z+.113,1,1,[[0,0],[.061,.067,0xcc2e3d],[.053,.105,0xef4448],[0,.118,leaf]],7)
      }
     }
    }else for(let i=0;i<7;i++){
     const x=(i-3)*.19,z=.101*cos(i*2.631),h=.623+.107*sin(i*5.3);
     foliage(x,.334,z,.211,.279,10,i);
     pole([x,.334,z],[x,h,z],.009,leaf,plain,5);
     const petal=[0xdf695b,ivory,0xf0a851][i%3];
     vessel(x,h-.058,z,1,1,[[.013,0],[.081,.036,petal],[.074,.071,petal],
       [.039,.079,petal],[0,.079,gold]],10)
    }
    break
   }
   case 'pool':{
    vessel(0,0,0,1,1,[[1.73,0],[1.73,.489,color],[1.793,.529,wood],
      [1.793,.612,wood],[1.49,.612,pale],[1.462,.566,ivory],[1.462,.486,0x469a9e],[0,.486,0x66c6cf]],48);
    for(let i=0;i<32;i++){
     const a=i*turn/32;
     b(1.637*cos(a),.615,1.637*sin(a),.291,.006,.011,deep,oak,0,[0,-a,0])
    }
    for(let j=0;j<2;j++)hoop(-.439,.493,.399,.271+.214*j,.007,0xbcebef,plain,'y',28);
    break
   }
   case 'bench':{
    for(const i of pair){
     const x=i*.784;
     for(const j of pair){
      b(x,.199,j*.26,.091,.394,.091,iron,brushed);
      b(x,.03,j*.26,.164,.06,.159,iron,brushed)
     }
     b(x,.39,0,.109,.085,.712,iron,brushed);
     b(x,.616,-.308,.081,.566,.064,iron,brushed,0,[-.172,0,0]);
     pipe([[x,.421,.278],[x,.609,.278],[x,.682,.182],[x,.682,-.214],[x,.615,-.254]],.026,gold,brushed,8,12)
    }
    for(let j=0;j<5;j++)b(0,.459,-.162+j*.122,1.994,.061,.109,wood,oak);
    for(let j=0;j<3;j++)b(0,.566+j*.136,-.244-j*.024,1.994,.129,.061,color,oak,0,[-.172,0,0]);
    for(const x of [-.755,.755])for(let i=0;i<5;i++)disc(x,.493,-.162+i*.122,.013,.01,gold,brushed,8);
    for(const x of [-.345,.345])b(x,.533,.062,.677,.084,.551,0xe3ddd0,wool,.04);
    b(-.465,.714,-.108,.393,.327,.159,0x81948a,wool,.07,[-.284,.186,-.119]);
    break
   }
   case 'shade':{
    disc(0,.071,0,.355,.142,iron,brushed,28);
    disc(0,.169,0,.132,.066,gold,brushed,14);
    disc(0,1.357,0,.039,2.454,wood,oak,12);
    disc(0,2.597,0,.066,.106,gold,brushed,14);
    for(let j=0;j<12;j++){
     const a=j*turn/12,e=a+turn/12,col=j%2?ivory:color;
     const point=(s,r,h)=>[r*cos(s),h,r*sin(s)];
     const path=[[.038,2.578],[.562,2.429],[1.038,2.207],[1.243,2.041],[1.243,1.887]];
     for(let i=1;i<path.length;i++)face(point(a,...path[i-1]),point(a,...path[i]),point(e,...path[i]),point(e,...path[i-1]),col,wool);
     pole([0,1.886,0],point(a,.741,2.323),.014,gold,brushed,6);
     pole(point(a,.551,2.407),point(a,1.229,2.026),.015,wood,oak,6);
     pole([0,2.547,0],point(a,.551,2.407),.016,wood,oak,6)
    }
    break
   }
   case 'counter':{
    b(0,.093,0,2.403,.186,.838,iron);
    b(0,.524,0,2.451,.871,.914,color,oak,.066);
    for(let i=-18;i<=18;i++)b(.062*i,.486,.464,.026,.629,.037,pale,oak);
    b(0,.897,.461,2.319,.034,.015,glow,luminous);
    b(0,.514,.482,.811,.307,.021,color);
    b(0,.514,.494,.15,.15,.009,gold,brushed,0,[0,0,.785]);
    b(0,.996,0,2.596,.104,.994,ivory,travertine,.046);
    disc(.661,1.072,-.148,.201,.047,iron,brushed,16);
    pole([.661,1.073,-.148],[.661,1.423,-.216],.047,gold,brushed,8);
    b(.661,1.409,-.198,.634,.401,.091,iron,brushed,.022,[-.155,0,0]);
    b(.661,1.413,-.149,.57,.339,.013,0x365765,brushed,0,[-.155,0,0]);
    for(let i=0;i<3;i++)b(.604,1.484-.073*i,-.125+.011*i,.31-.059*i,.021,.011,0xb4eabf,luminous);
    b(.661,1.084,.227,.512,.071,.287,iron);
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)b(.661+.088*i,1.128,.227+.084*j,.072,.023,.058,i===2?clay:tin);
    disc(-.97,1.063,0,.156,.03,deep,oak,16);
    vessel(-.97,1.078,0,1,1,[[.13,0],[.117,.06,gold],[.056,.116,gold],[0,.133,gold]],14,brushed);
    disc(-.97,1.229,0,.036,.052,gold,brushed,14);
    break
   }
   case 'shelf':{
    b(0,1.071,-.318,2,2.142,.058,0xab8865,oak);
    b(0,1.014,.34,.827,.193,.018,0x95775b,brushed);
    for(const i of pair)b(i*.951,1.08,0,.094,2.16,.692,color,oak);
    b(0,.249,0,1.864,.493,.591,deep,oak);
    for(const i of pair){
     b(.447*i,.244,.304,.872,.418,.042,color,oak);
     b(.447*i,.297,.333,.184,.024,.027,gold,brushed)
    }
    for(let i=0;i<4;i++){
     const y=.532+.529*i;
     b(0,y,0,1.927,.074,.673,pale,oak);
     if(i>0)b(0,y-.043,.221,1.734,.019,.063,glow,luminous);
     if(i<3){
      const order=[1,2,0,3];
      for(let j=0;j<4;j++)if(i+3*j<stock){
       const u=-.642+order[j]*.428,v=.034+(j%2?-.053:.058);
       Estate9.merchandise(m,u,y+.037,v,1.103,opts.sku||opts.product||'jam')
      }
     }
    }
    break
   }
   case 'vat':{
    for(const i of pair)for(const j of pair){
     disc(.399*i,.265,.399*j,.069,.53,iron,brushed,10);
     disc(.399*i,.041,.399*j,.104,.082,tin,brushed,12)
    }
    vessel(0,0,0,1,1,[[.03,.282],[.423,.33,clay],[.626,.506,clay],[.669,.69,clay],
       [.669,1.406,clay],[.618,1.634,clay],[.45,1.784,clay],[.206,1.839,clay],[0,1.84,tin]],28,brushed);
    for(const y of [.607,1.404,1.526])disc(0,y,0,.693,.067,y===1.404?color:gold,brushed,28);
    for(let i=0;i<12;i++)disc(.668*cos(i*turn/12),1.565,.668*sin(i*turn/12),.019,.026,tin,brushed,6);
    disc(0,1.888,0,.182,.157,color,brushed,18);
    pole([.173,1.149,.59],[.173,1.149,.749],.176,iron,brushed,24);
    pole([.173,1.149,.749],[.173,1.149,.766],.152,ivory,plain,24);
    b(.206,1.199,.769,.017,.118,.011,clay,plain,0,[0,0,-.588]);
    control(.16,.808,.672);
    b(-.27,1.028,.618,.126,.65,.122,tin,brushed);
    b(-.27,.967,.684,.049,.45,.014,0xb4384d);
    for(let i=0;i<7;i++)b(-.302,.835+i*.069,.694,.046,.01,.012,iron);
    break
   }
   case 'belt':{
    for(const i of pair){
     for(const j of pair){
      b(i*1.197,.379,j*.362,.109,.752,.104,iron,brushed);
      b(i*1.197,.045,j*.362,.197,.09,.156,tin,brushed)
     }
     b(i*1.197,.29,0,.09,.062,.801,color,brushed);
     b(0,.726,i*.426,2.957,.232,.088,color,brushed);
     b(0,1.067,.358*i,2.93,.046,.034,gold,brushed);
     for(let j=-2;j<=2;j++)b(.685*j,.932,.374*i,.037,.28,.046,iron,brushed)
    }
    b(0,.807,0,2.643,.198,.783,iron);
    for(let j=-1;j<=1;j+=2)pole([j*1.324,.783,-.399],[j*1.324,.783,.399],.121,tin,brushed,18);
    for(let j=-5;j<=5;j++)pole([.261*j,.741,.464],[.261*j,.741,.49],.057,gold,brushed,10);
    for(let j=-12;j<=12;j++)b(.106*j,.907,0,.008,.004,.649,0x5f6867);
    break
   }
   case 'lathe':{
    for(const i of pair){
     b(i*.982,.367,0,.536,.73,1.07,color,brushed);
     b(i*.982,.06,0,.592,.12,1.126,iron,brushed);
     for(let j=0;j<6;j++)b(i*.982,.211+j*.057,.537,.389,.024,.012,iron)
    }
    b(0,.712,0,2.59,.139,1.165,iron,brushed);
    b(0,.832,-.441,2.393,.187,.139,tin,brushed);
    b(-.991,1.127,0,.513,.731,.796,color,brushed,.051);
    b(.963,1.013,0,.593,.474,.673,color,brushed,.043);
    b(-.991,1.514,0,.451,.052,.671,iron,brushed);
    control(-.991,1.218,.391);
    pole([-.533,.873,.411],[.576,.873,.411],.041,tin,brushed,12);
    b(.134,.913,.312,.361,.244,.296,iron,brushed);
    b(.134,1.053,.307,.451,.054,.252,tin,brushed);
    hoop(.144,.531,.55,.167,.021,gold,brushed,'z',24);
    for(let j=0;j<3;j++)pole([.144,.531,.55],[.144+.16*cos(j*turn/3),.531+.16*sin(j*turn/3),.55],.011,tin,brushed,8);
    pole([.144,.531,.441],[.144,.531,.597],.051,color,brushed,12);
    b(.144,.639,.446,.103,.202,.076,iron,brushed);
    break
   }
   case 'crate':{
    b(0,.468,0,.897,.803,.893,deep,oak);
    for(let j=-3;j<=3;j++){
     b(j*.129,.881,0,.121,.049,.903,pale,oak);
     for(const i of pair){
      b(j*.129,.472,.451*i,.122,.783,.031,wood,oak);
      b(.452*i,.472,j*.129,.029,.783,.121,wood,oak)
     }
    }
    for(const i of pair){
     b(i*.306,.912,0,.078,.033,.932,color,brushed);
     for(const j of pair){
      b(.452*i,.465,.452*j,.087,.93,.088,pale,oak);
      b(i*.306,.472,.477*j,.078,.886,.02,color,brushed);
      for(const y of [.095,.831])pole([i*.306,y,.465*j],[i*.306,y,.499*j],.019,gold,brushed,8)
     }
    }
    b(0,.465,.479,.361,.236,.014,ivory);
    for(let j=-1;j<=1;j++)b(-.029,.46+j*.047,.489,.172+.058*j,.015,.009,deep);
    break
   }
  }
 }
 return {catalog,draw}
})();

;
// Editable plans. Dimensions are in metres, with north at -Z. Each call builds
// fresh arrays so the editor can move an item or repaint a wall in place.
const Patterns9=(()=>{
 'use strict';
 const rooms={
  living:{name:'海景客厅',w:8,d:6},
  bedroom:{name:'双人卧室',w:6,d:6},
  kitchen:{name:'早餐厨房',w:6,d:6},
  bath:{name:'泡澡间',w:4,d:4},
  garden:{name:'露天泡池',w:8,d:8},
  shop:{name:'橱窗小店',w:8,d:6},
  workshop:{name:'双莓工坊',w:8,d:8}
 };
 // In the room brush styles 3 and 4 match the brick and slate swatches.
 const palettes=[
  {trim:3,tile:1,roof:'tile', accent:0x32746d,soft:0xe4a177,wood:0xbc7943,light:0xffe6b8,bloom:0xca5845},
  {trim:4,tile:4,roof:'flat', accent:0x376782,soft:0xa7c8c7,wood:0xc59b6c,light:0xf5eddd,bloom:0xde8067},
  {trim:0,tile:1,roof:'green',accent:0x366350,soft:0xc5ce92,wood:0xad7750,light:0xf4e6c6,bloom:0xec9b58},
  {trim:0,tile:1,roof:'tile', accent:0x9c493a,soft:0xdfb68a,wood:0x985f43,light:0xffefd9,bloom:0xd25a54},
  {trim:1,tile:1,roof:'flat', accent:0x385578,soft:0x9ebcca,wood:0xad8058,light:0xe6e3d8,bloom:0xc47593}
 ];
 const types={W:'wall',D:'door',G:'glass',V:'window',R:'rail'};
 function plan(name,style){
  const mat=Math.max(0,Math.min(4,style|0)),p=palettes[mat];
  const data={v:1,name,roof:p.roof,cells:[],edges:[],items:[]};
  const tones={
   bed:p.soft,sofa:p.accent,table:p.wood,chair:p.soft,lamp:p.light,books:p.wood,media:p.wood,
   plant:p.bloom,kitchen:p.accent,fridge:p.light,tub:p.light,tree:0x597747,farm:p.wood,
   pool:0x56a6b3,bench:p.wood,shade:p.accent,flowers:p.bloom,counter:p.accent,shelf:p.wood,
   vat:0xc57445,belt:p.accent,lathe:p.accent,crate:p.wood,stairs:p.wood
  };
  let l=0;
  function floor(x,z,w,d,finish=mat){
   for(let i=x;i<x+w;i+=2)for(let j=z;j<z+d;j+=2)data.cells.push({x:i,z:j,l,mat:finish});
  }
  // One letter is one 2 m segment. A dot leaves that bay completely open.
  function run(axis,x,z,pattern,finish=mat){
   for(const mark of pattern){
    if(mark!=='.')data.edges.push({x,z,l,axis,type:types[mark],mat:finish});
    if(axis==='x')x+=2;else z+=2;
   }
  }
  const across=(x,z,s,m)=>run('x',x,z,s,m),along=(x,z,s,m)=>run('z',x,z,s,m);
  function put(type,x,z,q=0,tint=tones[type]){
   data.items.push({id:'i'+(data.items.length+1),type,x,z,l,q,tint});
  }
  function breakfast(x,z){
   put('table',x,z);
   put('chair',x-1.5,z,1);
   put('chair',x+1.5,z,3);
  }
  function bed(x,z){
   put('bed',x,z);
   for(const k of [-1,1])put('lamp',x+1.75*k,z-.75);
  }
  return {data,p,floor,across,along,put,breakfast,bed,up:()=>{l++}};
 }

 function house({p,floor,across,along,put,bed,breakfast}){
  // The bedroom and living room meet around an open pool court.
  floor(-10,-8,8,8);
  floor(-2,-8,4,4,p.tile);
  floor(2,-8,8,6,p.tile);
  floor(-2,-4,4,10);
  floor(2,-2,8,8);
  floor(-2,6,6,2,p.trim);
  across(-10,-8,'VWWVWWVVWW');
  along(-10,-8,'WVVW');
  along(10,-8,'WVWVGGW');
  across(-10,0,'WGGG',p.trim);
  along(-2,0,'GDG',p.trim);
  across(-2,6,'WDGGGW',p.trim);
  along(-2,6,'R'); along(4,6,'R');
  along(-2,-8,'WWDW'); along(2,-8,'WW');
  across(-2,-4,'WD',p.tile);
  bed(-6,-5.75);
  put('books',-9.25,-4,1);
  put('bench',-6,-1.5,2);
  put('plant',-9,-1);
  put('tub',0,-7); put('plant',-1.25,-5);
  put('kitchen',5,-7); put('fridge',8.25,-7);
  put('books',9.25,-4.25,3);
  breakfast(5.75,-3.25);
  put('sofa',5.75,4.5,2);
  put('media',5.75,.25);
  put('table',5.75,2.5);
  put('chair',8.25,2.25,3,p.accent);
  put('lamp',3.5,4.5); put('plant',9,5);
  put('books',-1.5,4.75,1);
  put('pool',-7.25,3.25);
  put('shade',-4,6.5); put('bench',-7.25,6.75,2);
  put('flowers',-7.25,8);
  put('tree',-10.25,5.75); put('tree',-11,-5.5);
  put('tree',11,-3); put('tree',10,8.75);
  for(const x of [5.5,8])put('flowers',x,7);
  for(const x of [6.75,9])put('farm',x,-10);
 }

 function shop({p,floor,across,along,put,breakfast}){
  // Two projecting shop windows flank the recessed entrance. Behind the
  // counter two separate doors lead to the stockroom and packing table.
  floor(-10,-8,20,4,p.tile);
  floor(-10,-4,8,10); floor(-2,-4,4,8,p.tile); floor(2,-4,8,10);
  across(-10,-8,'WVVWWWWVVW');
  along(-10,-8,'WDWWVVW'); along(10,-8,'WWWWVVW');
  across(-10,-4,'WWDWVVWDWW',p.trim);
  across(-10,6,'WGGG',p.trim); across(2,6,'GGGW',p.trim);
  along(-2,4,'G'); along(2,4,'G');
  across(-2,4,'GD',p.trim);
  put('counter',1,-2.25);
  put('lamp',-1.25,-2.75);
  for(const k of [-1,1]){
   for(const z of [-2,1,4])put('shelf',k*9.25,z,k<0?1:3);
   put('shelf',k*5.75,-1.75,k<0?1:3,p.accent);
   put('table',k*5.75,1.5);
   put('shelf',k*5.75,5);
   put('plant',k*3.25,5);
   put('flowers',k*3.5,6.75);
   put('tree',k*10.75,7.75);
  }
  for(const x of [-7.75,-6.5,-3.25,-2])put('crate',x,-7);
  put('books',.25,-7.25);
  breakfast(7,-6.25);
  put('plant',9.25,-7.25);
  put('shade',-5.75,8.25);
  put('bench',-8.5,8.25,1); put('bench',-3,8.25,3);
  put('bench',6.75,7.25); put('flowers',6.75,8.5);
 }

 function factory({p,floor,across,along,put}){
  // Visitors can follow the glazed gallery to either production line.
  // Freight enters through the north-west door or the open loading deck.
  floor(-10,-10,20,4,p.trim);
  floor(-10,-6,8,10,p.tile); floor(2,-6,8,10,p.tile);
  floor(-2,-6,4,10); floor(-4,4,8,2);
  floor(4,4,6,4,p.trim);
  across(-10,-10,'WVVWWWWVVW');
  along(-10,-10,'WDWVVWW'); along(10,-10,'WVVWVWW');
  across(-10,4,'WGG'); across(4,4,'WDW');
  along(-4,4,'G'); along(4,4,'GR');
  across(-4,6,'WGDW',p.trim);
  along(10,4,'RR'); across(4,8,'R.R');
  for(const k of [-1,1]){
   along(k*2,-6,'GDGGD',p.trim);
   put('plant',k*3,5);
   put('lamp',k*1.25,-5.25);
   for(const x of [4,5.5,7])put('crate',k*x,-9);
   put('tree',k*11,-3);
  }
  put('vat',-8,-4.5); put('vat',-4.75,-4.5);
  put('belt',-6.25,-1);
  put('crate',-9,1.75); put('crate',-7.75,1.75);
  put('books',-5.75,3.5,2);
  put('lathe',6,-4.5); put('lathe',6,-1);
  put('books',9.25,-3,3); put('books',9.25,.25,3);
  put('table',5.25,2.25); put('chair',4,2.25,1);
  put('crate',9,5); put('crate',9,6.5);
  put('bench',-7.5,5); put('flowers',-7.5,6.25);
  put('tree',-10,7.25); put('tree',10.75,8.75);
  put('flowers',-3,7); put('flowers',3,7);
 }

 function mixed({p,floor,across,along,put,up,bed,breakfast}){
  // Public shop to the right, private lobby to the left. The back store
  // is reached exclusively from the shop, never through the stair hall.
  floor(-8,-8,18,4,p.tile);
  floor(-8,-4,8,10); floor(0,-4,10,10,p.tile);
  across(-8,-8,'WVWWVVWVW');
  along(-8,-8,'WVWVGGW'); along(10,-8,'WVWWWVW');
  across(-8,-4,'WWWWVWWDW');
  along(0,-4,'WWWWW',p.trim);
  across(-8,6,'WVGDDGGGW',p.trim);
  put('stairs',-3,0);
  put('books',-7.25,-2.25,1);
  put('sofa',-6.75,1,1);
  put('lamp',-6.75,3.25); put('plant',-6.75,5);
  put('counter',3.5,-2);
  for(const z of [-2,1,4])put('shelf',9.25,z,3);
  put('shelf',5.5,1.25,3,p.accent); put('shelf',5.5,5);
  put('plant',3,5); put('lamp',7.75,5);
  for(const x of [-6.75,-5.25,-3.75,2.25,3.75])put('crate',x,-7);
  put('books',-.5,-7.25);
  put('table',-3,-5.25); put('chair',-1.5,-5.25,3);
  for(const k of [-1,1]){
   // A garden seat to the west and a street-facing bench to the east.
   // Only newly requested templates use this arrangement. Existing lots
   // are always constructed from their own serialized item coordinates.
   if(k<0){
    put('flowers',-4.25,6.75);put('bench',-7.75,8.25,1);put('tree',-10,7.25,1)
   }else{
    put('flowers',9.25,8.25,1);put('bench',6.75,6.75);put('tree',11.25,5.75)
   }
  }
  up();
  floor(-8,-8,4,4,p.tile); floor(-4,-8,6,4,p.tile);
  floor(-8,-4,10,8); floor(2,-8,8,12);
  floor(-8,4,18,2,p.trim);
  across(-8,-8,'VWWVVWVVW');
  along(-8,-8,'WWVGGGR'); along(10,-8,'WVVWGGR');
  across(-8,4,'GGGDGGDGW',p.trim);
  across(-8,6,'RRRRRRRRR',p.trim);
  along(-4,-8,'WW'); across(-8,-4,'DW');
  along(2,-8,'WWD'); across(2,-2,'WWWW');
  // All three upper guards are part of the stair model itself.
  put('tub',-6,-7); put('plant',-5,-5);
  put('kitchen',-1.75,-7); put('fridge',1,-7);
  bed(6,-5.75); put('plant',9,-3); put('books',9.25,-6,3);
  breakfast(-6,1);
  put('media',6,-1.5); put('table',6,.25);
  put('sofa',6,2.5,2);
  put('lamp',8.5,2.5);
  put('flowers',-6,5); put('bench',1,5); put('flowers',8.5,5);
 }

 function template(kind='house',style=0){
  const names={house:'桔树泳池小筑',shop:'双橱窗选物店',factory:'玻璃长廊工坊',mixed:'楼下小店楼上家',blank:'空白地块'};
  if(!Object.prototype.hasOwnProperty.call(names,kind))kind='house';
  const c=plan(names[kind],style);
  if(kind==='blank')c.data.roof='none';
  else ({house,shop,factory,mixed})[kind](c);
  return c.data;
 }

 function room(key,style=0){
  if(!Object.prototype.hasOwnProperty.call(rooms,key))return template('blank',style);
  const {name,w,d}=rooms[key],c=plan(name,style);
  const {floor,across,along,put,bed,breakfast,p}=c;
  floor(0,0,w,d);
  // Door bays share the same grid as the editor's wall tools.
  function walls(back,front,left,right){
   across(0,0,back); across(0,d,front,p.trim);
   along(0,0,left); along(w,0,right);
  }
  switch(key){
   case 'living':
    walls('WDVG','GDGG','WVW','WWW');
    put('sofa',4.5,3,1); put('media',7.5,3,3); put('table',6,3,1);
    put('lamp',4.5,1); put('plant',1,1); put('books',.75,3,1);
    put('plant',7,5.25);
    break;
   case 'bedroom':
    walls('WWW','GDG','VVW','WVW');
    bed(3,2.25); put('books',5.5,3,3);
    // Preserve a 65 cm walk to the left bedside switch in new room stamps.
    put('bench',.75,4.5,1); put('plant',5,5);
    break;
   case 'kitchen':
    walls('WVW','GDV','WDW','WVW');
    put('kitchen',2.25,1); put('fridge',5,1);
    breakfast(3,3.75); put('plant',5.25,5.25);
    break;
   case 'bath':
    walls('WV','WD','WW','VW');
    put('tub',1.75,1); put('plant',3.25,2.25); put('lamp',.75,3);
    break;
   case 'garden':
    walls('RR.R','R.RR','R.RR','RR.R');
    c.data.roof='none';
    put('pool',2.5,2.5); put('shade',6,2);
    put('bench',6,6.25,2); put('flowers',6,7.25);
    put('tree',1,6.75);
    break;
   case 'shop':
    walls('WWVW','GDGG','WVW','WWW');
    put('counter',3,1.5);
    put('shelf',.75,2.5,1); put('shelf',7.25,2.5,3);
    put('shelf',5.75,5); put('plant',1,5);
    break;
   case 'workshop':
    walls('WVVW','WDGG','WVVW','WWVW');
    put('vat',1.75,1.75); put('belt',2,4.25);
    put('lathe',5.75,1.75); put('books',7.25,4.25,3);
    put('crate',6.75,7); put('crate',5.25,7); put('lamp',1,7);
    break;
  }
  return c.data;
 }
 return {template,rooms,room};
})();

;
// Twinberry · local, editable construction. Units are metres. No world registration.
const Habitat9=(()=>{
 'use strict';
 const {group,model,plain,oak,brushed,travertine,softGlass,shadedGlass,luminous}=R8;
 const pitch=3.6,thick=.21,clear=pitch-thick,halfTurn=Math.PI,sides=[-1,1];
 const floor=l=>.22+l*pitch;
 const key=(x,z,l)=>x+':'+z+':'+l;
 // [cladding, floor, frame, reveal, finish, edging]
 const finishes=[
  [0xc49e78,0xd6b999,0x61564b,0xf4ece1,oak,0xa47f58],
  [0xeeeae1,0xe3ded2,0x635e56,0xf6f3ec,travertine,0xb39e80],
  [0x96a99a,0xd4d6c9,0x445951,0xe6ebe3,travertine,0x93a090],
  [0xb87d65,0xdcb99d,0x694f42,0xf3e3d5,travertine,0xab7d60],
  [0x97aab4,0xd8d8cf,0x536167,0xf2f1eb,travertine,0x8d999a]
 ];
 const palette=i=>finishes[i]||finishes[0];
 const turns=[[0,1],[1,0],[0,-1],[-1,0]];
 const labels={rest:'休息',cook:'做饭',shop:'柜台交易',stock:'管理货架',craft:'安排生产',sit:'坐下',light:'开关灯',bath:'泡澡',swim:'游泳',harvest:'采收',lift:'选择楼层'};
 // Interior finishes follow the built floor plan, not a plan name. Nothing
 // here changes a walkable surface, a collision record or a saved item.
 const Fitout=(()=>{
  const {phong,wool}=R8;
  const tan=0xc9ac8e,milk=0xf5f0e6,steel=0x676961,ochre=0xb88956,led=0xffedc7;
  const plaster=phong('桔庭 · 石灰抹面与檐下漫射',0xffffff,13,0x181715,{vertexColors:true});
  plaster.customProgramCacheKey=()=>'lot-interior-cove112';
  plaster.onBeforeCompile=sh=>{
   sh.uniforms.roomDusk=typeof nightMix==='undefined'?{value:0}:nightMix;
   sh.vertexShader='varying vec3 finishPoint;\n'+sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nfinishPoint=position;');
   sh.fragmentShader='varying vec3 finishPoint;uniform float roomDusk;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    float h=mod(finishPoint.y-.214,3.6);
    float gap=max(0.,3.202-h);
    float spot=cos(3.14159265*(finishPoint.x+finishPoint.z-1.));
    float soft=exp(-gap*1.67)*(.52+.34*spot);
    float edge=.98-.19*exp(-h*6.);
    float light=(.062+.136*soft+.091*exp(-gap*6.))*(1.+roomDusk*1.45);
    reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*edge+diffuseColor.rgb*vec3(1.,.759,.506)*light;
   `)
  };
  // Shallow lamps and linen shades have their own falloff. One shader for
  // the whole lot, without creating a realtime light per reading corner.
  const wash=phong('桔庭 · 壁灯光斑',0xffffff,3,0x000000,{vertexColors:true,transparent:true,depthWrite:false});
  wash.blending=T.AdditiveBlending;
  wash.customProgramCacheKey=()=>'lot-wall-wash112';
  wash.onBeforeCompile=sh=>{
   sh.uniforms.roomDusk=typeof nightMix==='undefined'?{value:0}:nightMix;
   sh.fragmentShader='uniform float roomDusk;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    float u=abs(vColor.r*2.-1.);
    float v=1.-vColor.g;
    float k=exp(-u*u*8./(.33+v))*pow(max(0.,1.-v),2.5)*(.194+.187*roomDusk);
    outgoingLight=vec3(1.,.592,.269)*k;
    diffuseColor.a=.36;
    #include <opaque_fragment>`)
  };
  function frame(m,x,y,z,nx,nz){
   const rot=Math.atan2(nx,nz),pt=(u,h,v)=>[x+nz*u+nx*v,y+h,z-nx*u+nz*v];
   const box=(u,h,v,w,H,d,c,mat=plain,r=0,turn=0)=>m.panel(...pt(u,h,v),w,H,d,c,mat,r,[0,rot+turn,0]);
   const face=(a,b,c,d,col,mat=plain)=>m.face(pt(...a),pt(...b),pt(...c),pt(...d),col,mat);
   const disc=(u,h,v,r,H,c,mat=plain,n=12)=>m.disc(...pt(u,h,v),r,H,c,mat,n);
   const pole=(a,b,r,c,mat=plain,n=7)=>m.pole(pt(...a),pt(...b),r,c,mat,n);
   const bulb=(u,h,v,w,H,d,c,mat=plain)=>m.bulb(...pt(u,h,v),w,H,d,c,mat,[0,rot,0]);
   return {pt,box,face,disc,pole,bulb}
  }
  // A relief panorama made of recessed, overlapping mineral veneers.
  function landscape(t,u,h,v,w,H){
   const {box,pole,face}=t;
   box(u,h,v,w+.104,H+.101,.048,0x9f805e,oak);
   box(u,h,v+.026,w+.057,H+.061,.016,milk,wool);
   box(u,h,v+.041,w,.016+H,.018,0xe5d8bc,wool);
   const p=(x,y,z)=>[u+x*w,h+y*H,v+z];
   pole(p(.173,.18,.052),p(.173,.18,.062),Math.min(w,H)*.138,0xbd7852,plain,27);
   for(let k=0;k<4;k++){
    const hi=x=>.048-.097*k+.084*Math.cos(5*x+1.941*k)+.047*Math.sin(13*x+2.59*k);
    const z=.063+.004*k;
    for(let j=0;j<22;j++){
     const a=j/22-.5,b=(j+1)/22-.5;
     face(p(a,-.5,z),p(b,-.5,z),p(b,hi(b),z),p(a,hi(a),z),[0xbbab86,0x83998d,0x547774,0x425959][k],wool)
    }
   }
  }
  function stack(t,u,h,v,s=1){
   for(let j=0;j<3;j++){
    const a=(j===1?.075:-.04)*s;
    t.box(u+j*.009,h+s*(.024+.051*j),v,.319*s,.047*s,.159*s,[0x7d9688,0xceba97,0x4e6360][j],wool,0,a);
    t.box(u+j*.009,h+s*(.024+.051*j),v+.007,.308*s,.033*s,.153*s,0xeee4d4,plain,0,a)
   }
  }
  function willow(t,u,h,v,s){
   const {face,disc,pole}=t;
   disc(u,h+.075*s,v,.084*s,.15*s,0xbfa480,travertine,16);
   disc(u,h+.152*s,v,.078*s,.009*s,0x604934,plain);
   for(let i=0;i<9;i++){
    const a=i*2.4,q=.175*Math.cos(a),b=.059*Math.sin(a),H=.309+.161*Math.cos(i*4.35);
    const p=(x,y,z)=>[u+x*s,h+y*s,v+z*s];
    pole(p(0,.144,0),p(q,H,b),.005*s,0x506545,plain,4);
    for(let j=0;j<3;j++){
     const l=(j%2?-1:1)*.071;
     const x=q*(.53+j*.188),y=.145+(H-.145)*(.53+j*.188);
     face(p(x,y,b),p(x+l*.864,y+.036,b+.02),p(x+l*1.339,y+.099,b+.015),p(x+l*.451,y+.067,b-.01),i%2?0x607c54:0x869560)
    }
   }
  }
  function display(t,u,base,w,side){
   const {box}=t;
   box(u,base+1.179,.113,w,2.358,.043,0xb89a77,oak);
   box(u,base+1.182,.149,w-.118,2.24,.031,0xd4c8b4,plaster);
   for(let s of sides)box(u+s*(w/2-.034),base+1.19,.2,.055,2.391,.213,0xb5956e,oak);
   for(let j=0;j<=3;j++){
    const y=base+.782*j;
    box(u,y,.193,w,.047,.212,0xcbb08f,oak);
    if(j>0)box(u,y-.022,.254,w-.15,.019,.018,led,luminous)
   }
   const q=w*.224*side;
   willow(t,u-q,base+.024,.208,.902);
   stack(t,u+q,base+.024,.212,.85);
   for(let i=0;i<7;i++){
    const x=u+q*.6+(i-3)*.053,H=.222+.078*Math.sin(7*i);
    box(x,base+.807+H/2,.214,.049,H,.143,[0x475f5d,0xe5ded1,0xa67f55,0x708692][i%4],wool);
    box(x,base+.846,.287,.032,.009,.005,milk)
   }
   t.disc(u-q,base+.874,.205,.079,.136,0x7b9684,travertine,16);
   t.disc(u-q,base+.972,.205,.05,.065,0x7b9684,travertine,16);
   landscape(t,u,base+1.92,.165,.43,.484)
  }
  function curtain(t,x,s,width,H){
   const {face}=t;
   const edge=(u,a)=>{
    const fold=u*31.416+Math.sin(a*3+u)*.337;
    const d=.039*Math.cos(fold)+.018*Math.cos(fold*2.2+a*1.71);
    return [x+s*(u*width*(.864+.129*a)+a*a*.016*Math.sin(fold)),H*(1-a)+.041+.011*a*Math.cos(fold),.177+d+a*a*.057]
   };
   for(let j=0;j<20;j++)for(let k=0;k<4;k++){
    const u=j*.05,v=(j+1)*.05,y=k*.25,r=y+.25;
    face(edge(u,y),edge(v,y),edge(v,r),edge(u,r),j%4===0?0xe3dbcc:0xf4ebdb,wool)
   }
  }
  // One original still life in the TV's ambient mode. Share the same print
  // and instanced mesh across the unit. The cabinet remains a saved item.
  let ink;
  function artScreen(parent,list){
   if(!list.length||typeof document==='undefined')return;
   if(!ink){
    const map=R8.canvasTexture(512,288,(p,W,H)=>{
     const sky=p.createLinearGradient(0,0,0,H);
     for(let [v,color]of [[0,'#557782'],[.48,'#c5c4aa'],[.61,'#efb586'],[.625,'#72a3aa'],[1,'#184658']])sky.addColorStop(v,color);
     p.fillStyle=sky;p.fillRect(0,0,W,H);
     p.fillStyle='#ffe0a4';p.beginPath();p.arc(327,126,29,0,Math.PI*2);p.fill();
     for(let i=0;i<3;i++){
      p.fillStyle=['#7c9083','#467374','#2c5458'][i];p.beginPath();
      p.moveTo(0,181);
      for(let j=0;j<=W;j+=4)p.lineTo(j,144+16*i+14*Math.cos(j*.038+i)+21*Math.sin(j*.018+i*.8)+17*Math.sin(j*.011-1.11));
      p.lineTo(W,180);p.closePath();p.fill()
     }
     for(let i=0;i<116;i++){
      const y=183+R8.hash(i,1)*H*.356;
      p.fillStyle=i%3?'#eed4a36b':'#a8dbdc66';
      p.fillRect(329+(R8.hash(i,4)-.5)*(y-148),y,2+17*R8.hash(i,8),1.21)
     }
     p.fillStyle='#eee3c4';p.beginPath();p.moveTo(228,147);p.lineTo(228,194);p.lineTo(203,194);p.fill();
     p.fillStyle='#283f45';p.fillRect(201,196,41,4);
     p.fillStyle='#e6ceb8';p.beginPath();p.moveTo(232,159);p.lineTo(232,194);p.lineTo(248,194);p.fill()
    },'家中 · 黄昏的帆');
    ink=new T.MeshBasicMaterial({map,color:0xe3e3df})
   }
   const mesh=new T.InstancedMesh(new T.PlaneGeometry(1.819,1.007),ink,list.length),rot=new T.Matrix4();
   mesh.name='家中 · 电视画屏';
   list.forEach(({x,z,q,l},i)=>{
    const [nx,nz]=turns[q];
    mesh.setMatrixAt(i,rot.makeRotationY(q*Math.PI/2).setPosition(x+.011*nx,floor(l)+1.162,z+.011*nz))
   });
   mesh.computeBoundingSphere();parent.add(mesh)
  }
  function assemble(opts){
   const {fittings,cells,has,key,holes,covers,edgeMap,edgeId,balconies,layer}=opts;
   if(!fittings.length)return;
   const near=layer('到户细部 · 灯槽与陈设',43),m=model(near,false);
   const occluded=(x,z,l)=>holes.has(key(x,z,l))||!has(x,z,l);
   const sheltered=(x,z,l)=>covers.has(key(x,z,l))||(has(x,z,l+1)&&!holes.has(key(x,z,l+1)));
   const light=(t,x,y,z,w,h)=>t.face([x-w*.5,y-h,z],[x+w*.5,y-h,z],[x+w*.5,y,z],[x-w*.5,y,z],0xffffff,wash);
   const inside=(x,z,l)=>has(x,z,l)&&!balconies.has(key(x,z,l));
   // Merge adjacent interior panels until a corner, cross partition, door,
   // material change or stairwell. Count both faces of shared partitions.
   const bands=new Map(),itemsByFloor=[[],[],[]];
   for(const it of fittings)itemsByFloor[it.l].push(it);
   for(const e of edgeMap.values()){
    if(e.type==='rail')continue;
    const X=e.axis==='x',l=e.l;
    for(const s of sides){
     const nx=X?0:s,nz=X?s:0;
     const x=e.x+(nx===-1?-2:0),z=e.z+(nz===-1?-2:0);
     if(!inside(x,z,l)||occluded(x,z,l))continue;
     const k=[l,e.axis,s,X?e.z:e.x,e.mat,e.type,Number(sheltered(x,z,l))].join('/');
     if(!bands.has(k))bands.set(k,[]);
     bands.get(k).push({x:e.x,z:e.z,u:X?e.x:e.z,nx,nz,l,type:e.type,mat:e.mat,top:sheltered(x,z,l)})
    }
   }
   for(const list of bands.values()){
    list.sort((a,b)=>a.u-b.u);
    for(let i=0;i<list.length;){
     const a=list[i],{nx,nz,l,type,top}=a;
     let j=i+1;
     while(j<list.length&&list[j].u===list[j-1].u+2){
      const e=list[j];
      if(edgeMap.has(edgeId(e.x+(nx<0?-2:0),e.z+(nz<0?-2:0),l,nx?'x':'z')))break;
      j++
     }
     const w=(j-i)*2,x=a.x+Math.abs(nz)*w*.5,z=a.z+Math.abs(nx)*w*.5;
     i=j;
     const t=frame(m,x,floor(l),z,nx,nz),{box,face,disc}=t,h=clear;
     const fixtures=itemsByFloor[l],room=fixtures.some(q=>q.type==='sofa'||q.type==='bed')&&!fixtures.some(q=>q.type==='counter'||q.type==='belt');
     const rel=it=>({it,u:(it.x-x)*nz-(it.z-z)*nx,v:(it.x-x)*nx+(it.z-z)*nz});
     const local=fixtures.map(rel).filter(a=>Math.abs(a.u)<w*.5+1.6&&a.v>0&&a.v<3.1);
     const free=(u,width,reach)=>!local.some(({it,u:k,v})=>{
      const dim=footprint(it),along=nz?dim.w:dim.d,deep=nz?dim.d:dim.w;
      return Math.abs(u-k)<(width+along)*.5+.011&&v-deep*.5<reach+.015
     });
     if(top){
      // A recessed slot above the dropped rim. The source sits behind a
      // continuous upstand, out of the direct line of sight from the floor.
      box(0,h-.062,.204,w-.119,.127,.256,0xece8df,plaster);
      box(0,h-.143,.264,w-.135,.061,.362,milk,plaster);
      box(0,h-.123,.428,w-.175,.081,.039,milk,plaster);
      box(0,h-.106,.379,w-.201,.025,.035,led,luminous);
      box(0,h-.176,.171,w-.171,.023,.039,0x9d927e,brushed);
      if(type==='wall')for(let k=1-w/2;k<w/2;k+=2){
       disc(k,h-.174,.302,.071,.019,steel,brushed,12);
       disc(k,h-.185,.302,.047,.01,led,luminous,12)
      }
     }
     if(type==='door')continue;
     if(type==='wall'){
      const tone=[0xdbcbb5,0xf4efe6,0xd5e0d6,0xf0e0d3,0xe7e2d8][a.mat];
      // An inner lining spans the whole wall, over the back of the frame.
      box(0,h*.5,.086,w-.138,h-.012,.021,tone,plaster);
      box(0,.061,.101,w-.141,.107,.041,0xb29d83,oak);
      box(0,.12,.109,w-.143,.012,.023,0x786e60,brushed);
      if(top)for(let u=1-w/2;u<w/2;u+=2)light(t,u,h-.181,.103,2.247,2.251);
      const media=local.find(({it,v,u})=>it.type==='media'&&turns[it.q][0]===nx&&turns[it.q][1]===nz&&v<1.86&&Math.abs(u)+1.537<w/2);
      if(media){
       const u=media.u,W=Math.min(3.41,w-2*Math.abs(u)-.42),base=.167;
       if(free(u,W,.204)){
        box(u,1.565,.114,W+.158,2.88,.026,0x837866,brushed);
        box(u,1.596,.144,W,2.816,.063,0xcdbfa8,plaster);
        for(const s of sides){
         box(u+s*(W*.5-.114),1.557,.181,.014,2.717,.014,0xae996d,brushed);
         box(u+s*(W*.5+.038),1.56,.135,.015,2.682,.016,led,luminous);
         box(u,1.575+s*1.398,.161,W-.034,.035,.058,0xb19b7a,oak)
        }
        box(u,2.677,.212,W-.256,.064,.113,tan,oak);
        box(u,2.631,.208,W-.364,.026,.036,led,luminous);
        light(t,u,2.621,.184,W-.233,1.018)
       }
       for(const s of sides){
        const gap=w/2-s*u-W/2;
        if(gap<1.423)continue;
        const step=Math.min(gap*.681,1.441),k=u+s*(W/2+.089+gap*.473);
        if(!free(k,step+.06,.309))continue;
        if(s===1)display(t,k,.388,step,s);
        else{
         box(k,1.578,.113,step+.053,2.862,.038,0xece6d7,plaster);
         landscape(t,k,1.86,.162,step*.786,1.312);
         box(k,.818,.195,step,.069,.222,tan,oak);
         box(k,.774,.261,step-.115,.021,.032,led,luminous);
         stack(t,k+.232,.852,.19,.892);willow(t,k-.297,.852,.206,1.156);
         light(t,k,.76,.139,step,.519)
        }
        for(let j=0;j<4;j++)box(u+s*(W*.5+.112+.074*j),1.573,.138,.042,2.86,.078,tan,oak)
       }
      }else if(w>=3.78){
       const sales=local.find(a=>a.it.type==='counter');
       const focus=sales||local.find(a=>a.it.type==='sofa'||a.it.type==='bed');
       if(focus){
        const u=Math.max(1.144-w/2,Math.min(w/2-1.144,focus.u));
        if(free(u,2.134,.243)){
         landscape(t,u,1.956,.123,1.786,.923);
         box(u,2.603,.173,1.483,.054,.159,tan,oak);
         box(u,2.571,.233,1.373,.018,.033,led,luminous);
         light(t,u,2.559,.209,2.074,1.36)
        }
       }
      }
     }else{
      const full=type==='glass',sill=full?.119:.939,head=full?h-.213:2.893;
      for(const s of sides){
       const a=s*(w*.5-.119);
       box(a,(sill+head)*.5,.073,.113,head-sill,.198,0xb8a389,oak);
       box(a-s*.053,(sill+head)*.5,.155,.024,head-sill,.041,steel,brushed)
      }
      box(0,head-.048,.079,w-.181,.088,.19,tan,oak);
      box(0,sill+.006,.082,w-.181,.072,.218,0xd2c6b0,travertine);
      for(let j=0;j<2;j++)box(0,sill+.048,.059+j*.056,w-.219,.015,.015,0x9b8e79,brushed);
      if(!full){
       box(0,.426,.081,w-.151,.811,.029,0xeee8de,plaster);
       box(0,.057,.101,w-.158,.101,.029,0xa89983,oak)
      }
      if(room&&top&&w>=1.93){
       const H=full?h-.25:h-.254,width=Math.min(.846,w*.197);
       box(0,h-.231,.239,w-.159,.094,.084,0x8b806e,brushed);
       for(const s of sides){
        const u=s*(w/2-.139);
        if(free(u-s*width*.5,width,.288))curtain(t,u,-s,width,H)
       }
      }
     }
    }
   }
   // An island rug or ceiling raft needs a continuous, supported area.
   // An open stair, missing upper floor or cross partition vetoes the piece.
   function region(x,z,w,d,l,top){
    const x0=x-w*.5,x1=x+w*.5,z0=z-d*.5,z1=z+d*.5;
    for(let u=Math.floor(x0/2)*2;u<x1;u+=2)for(let v=Math.floor(z0/2)*2;v<z1;v+=2){
     if(!inside(u,v,l)||occluded(u,v,l)||top&&!sheltered(u,v,l))return false;
     if((u>x0&&edgeMap.has(edgeId(u,v,l,'z')))||(v>z0&&edgeMap.has(edgeId(u,v,l,'x'))))return false
    }
    return true
   }
   function rug(t,w,d,dark){
    const {box,face}=t;
    const flax=dark?0xb8b8a2:0xd8c4a3,thread=dark?0x88998c:0xb49972;
    const trim=(x,z,W,D,y,c)=>face([x-W/2,y,z+D/2],[x+W/2,y,z+D/2],[x+W/2,y,z-D/2],[x-W/2,y,z-D/2],c,wool);
    box(0,.005,0,w,.006,d,flax,wool);
    for(let j=0;j<47;j++){
     const q=(j+.5)/47;
     trim((q-.5)*w,0,w/47-.002,d-.018,.0086,[flax,dark?0xb3b6a2:0xd7c3a1,flax,dark?0xb6b7a6:0xddc9ad][j%4])
    }
    for(const s of sides){
     for(let i=0;i<3;i++)trim(0,s*(d/2-.093-.051*i),w-.079,i===0?.044:.014,.0094,i===1?milk:thread);
     trim(s*(w/2-.091),0,.027,d-.18,.0092,thread);
     for(let j=0;j<58;j++){
      const x=w*((j+.27)/58-.5),z=s*d/2,l=.039+.046*R8.hash(j+7,s);
      face([x,.008,z],[x+.029,.008,z],[x+.033,.003,z+s*l],[x+.005,.003,z+s*(l+.018)],0xe0d5bd,wool)
     }
    }
   }
   function canopy(t,w,d){
    const {box,disc}=t,y=clear;
    box(0,y-.108,0,w-.191,.162,d-.19,0xf8f5ee,plaster);
    for(let s of sides){
     box(s*(w/2-.088),y-.091,0,.133,.129,d-.043,0xb29878,oak);
     box(0,y-.091,s*(d/2-.085),w-.217,.133,.128,0xb29878,oak);
     box(s*(w/2-.133),y-.153,0,.035,.024,d-.31,led,luminous);
     box(0,y-.153,s*(d/2-.131),w-.31,.024,.035,led,luminous);
     box(s*(w*.5-.084),y-.188,0,.172,.062,d,milk,plaster);
     box(0,y-.188,s*(d*.5-.083),w-.337,.062,.171,milk,plaster);
     for(let a of sides){
      const x=a*(w*.5-.533),z=s*(d*.5-.539);
      disc(x,y-.189,z,.087,.021,0x73695d,brushed,16);
      disc(x,y-.2,z,.055,.016,led,luminous,16)
     }
    }
   }
   function pendant(x,z,l,base,span){
    const t=frame(m,x,floor(l),z,0,1),{disc,face,pole}=t;
    const shade=(u,v,h,r)=>{
     pole([u,h,v],[u,base,v],.009,steel,brushed,6);
     disc(u,h+.059,v,.042,.119,ochre,brushed,12);
     const p=(j,w,y)=>[u+w*r*Math.cos(j*Math.PI/12),h+y*r,v+w*r*Math.sin(j*Math.PI/12)];
     for(let j=0;j<24;j++){
      for(let [a,b,c,d] of [[.104,.019,.723,-.171],[.723,-.171,1,-.359],[1,-.359,.964,-.466],[.964,-.466,.804,-.518]])
       face(p(j,a,b),p(j+1,a,b),p(j+1,c,d),p(j,c,d),j%3===1?0xe7ddcb:milk,wool)
     }
     disc(u,h-.487*r,v,.81*r,.024,led,luminous,23)
    };
    if(span){
     t.box(0,base-.022,0,1.679,.062,.296,0xb8a38b,oak);
     shade(-.544,-.062,2.531,.324);shade(.042,.044,2.355,.408);shade(.537,-.071,2.704,.247)
    }else{
     disc(0,base-.022,0,.118,.064,steel,brushed,16);
     shade(0,0,2.507,.498)
    }
   }
   for(const l of [0,1,2]){
    const all=itemsByFloor[l],spots=[],ceilings=[];
    for(const it of all){
     const [nx,nz]=turns[it.q],{x,z,type}=it;
     if(type==='media'||type==='bed'){
      const sofa=type==='media'?all.find(q=>q.type==='sofa'&&(q.q+2)%4===it.q&&
       Math.abs((q.x-x)*nz-(q.z-z)*nx)<1.456&&(q.x-x)*nx+(q.z-z)*nz>1.875&&Math.hypot(q.x-x,q.z-z)<6.225):null;
      if(type==='media'&&!sofa)continue;
      const cx=sofa?(sofa.x+x)/2:x+nx*.73,cz=sofa?(sofa.z+z)/2:z+nz*.73;
      const u=frame(m,cx,floor(l),cz,nx,nz),W=sofa?5.31:4.559,D=sofa?Math.hypot(sofa.x-x,sofa.z-z)+.298:3.966;
      const w=nz?W:D,d=nz?D:W;
      const clashes=(list,W,D)=>list.some(q=>Math.abs(cx-q.x)<(q.w+W)/2+.092&&Math.abs(cz-q.z)<(q.d+D)/2+.092);
      if(!clashes(spots,w,d)&&region(cx,cz,w,d,l,false)){
       rug(u,W,D,!sofa);spots.push({x:cx,z:cz,w,d})
      }
      if(!clashes(ceilings,w+.448,d+.448)&&region(cx,cz,w+.448,d+.448,l,true)){
       canopy(u,W+.448,D+.448);ceilings.push({x:cx,z:cz,w:w+.448,d:d+.448})
      }
     }
    }
    for(const it of all){
     const {x,z,type}=it;
     if(type!=='counter'&&type!=='table')continue;
     if(!region(x,z,1.733,1.157,l,true))continue;
     const ceiling=ceilings.find(q=>Math.abs(x-q.x)<q.w/2-.863&&Math.abs(z-q.z)<q.d/2-.546);
     const base=clear-(ceiling?.188:0);
     const nearTV=type==='table'&&all.some(a=>a.type==='media'&&Math.hypot(a.x-x,a.z-z)<2.246);
     if(!all.some(q=>q!==it&&['shade','stairs','tree','lift'].includes(q.type)&&Math.hypot(q.x-x,q.z-z)<2.29))
      pendant(x,z,l,base,nearTV||type==='counter')
    }
   }
   artScreen(near,fittings.filter(t=>t.type==='media'));
   m.end();
   for(const part of near.children){
    if(part.material!==wash)continue;
    const geo=part.geometry,n=geo.attributes.position.count;
    const values=new Uint8Array(n*3);
    for(let j=0;j<n;j+=4)values.set([0,0,0,255,0,0,255,255,0,0,255,0],j*3);
    geo.setAttribute('color',new T.BufferAttribute(values,3,true));
    part.renderOrder=1
   }
  }
  return {assemble}
 })();
 function titleOf(bp){
  return Array.from(String(bp?.name??'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,16).join('')||'双莓小筑'
 }
 function make(parent,plot,preview=false,options={}){
  const bp=plot.blueprint,cut=Number.isInteger(options.cut)?options.cut:null;
  const show=l=>cut===null||l<=cut;
  const root=group('双莓岛 · '+titleOf(bp),parent);
  const boxes=[],actions=[],items=new Map(),entry={x:0,y:0,z:11,yaw:0,pitch:.04};
  const add=(x,z,w,d,angle,bottom,top,kind='wall')=>{
   if(!preview)boxes.push([x,z,w,d,angle,bottom,top,kind])
  };
  // Keep the editor independent of perspective camera distance and zoom.
  function layer(name,distance){
   const g=new T.Group();g.name=name;
   if(preview||cut!==null)root.add(g);
   else{
    const lod=new T.LOD(),empty=new T.Group();empty.visible=false;
    lod.name=name+' · 距离';lod.addLevel(g,0);lod.addLevel(empty,distance,.085);root.add(lod)
   }
   return g
  }
  const shell=group('楼板与围护',root),details=layer('门窗与收边',63),contents=layer('陈设',66);
  const m=model(shell,!preview),f=model(details,false);
  const cells=new Map(),holes=new Set(),covers=new Map(),posts=new Map();
  const has=(x,z,l)=>cells.has(key(x,z,l));
  const fittings=(bp.items||[]).filter(it=>show(it.l));
  for(const cell of bp.cells||[])if(show(cell.l))cells.set(key(cell.x,cell.z,cell.l),cell);
  // An opening suppresses the floor directly above the stairs, never a second storey.
  for(const it of fittings)if(it.type==='stairs'){
   const [nx,nz]=turns[it.q&3];
   for(const a of sides)holes.add(key(it.x-1+a*nx,it.z-1+a*nz,it.l+1))
  }
  function slab(cell){
   const {x,z,l,mat}=cell,X=x+1,Z=z+1,y=floor(l);
   const [,wood,dark,,finish,edge]=palette(mat);
   if(!holes.has(key(x,z,l))){
    m.panel(X,y-.126,Z,2,.168,2,0xeee4cf,plain);
    m.panel(X,y-.021,Z,2,.042,2,wood,mat===0?oak:travertine);
    add(X,Z,2,2,0,y-thick,y,'slab');
    if(mat===0){
     for(let i=1;i<=6;i++)f.panel(X,y+.001,z+i/6,1.995,.002,.008,0x996c47,oak);
     for(let i=0;i<3;i++)f.panel(x+.47+(i%2)*1.06,y+.001,z+.33+i*2/3,.009,.002,.323,0xad835a,oak)
    }else{
     for(const i of [0,1]){
      f.panel(x+i+.008,y+.001,Z,.006,.002,1.985,0xbeb7aa);
      f.panel(X,y+.001,z+i+.008,1.985,.002,.006,0xbeb7aa)
     }
    }
    for(const [nx,nz] of turns)if(!has(x+nx*2,z+nz*2,l)){
     const panel=(along,h,t,y0,c,material)=>m.panel(X+nx*1.021,y+y0,Z+nz*1.021,nx?t:along,h,nz?t:along,c,material);
     panel(1.999,.193,.054,-.116,0xd6cfc1,travertine);
     panel(2,.041,.082,-.021,0x968e80,brushed)
    }
   }
   if(cut===null&&bp.roof!=='none'&&!has(x,z,l+1)&&!holes.has(key(x,z,l+1)))covers.set(key(x,z,l),cell)
  }
  // Only overhang a genuinely exterior bay. At steps the full bearing
  // stays flush with the parapet and the floor above retains all its space.
  function roof(cell){
   const {x,z,l,mat}=cell,X=x+1,Z=z+1,y=floor(l+1);
   const [,stone,dark,,,edge]=palette(mat),green=bp.roof==='green',tiled=bp.roof==='tile';
   m.panel(X,y-.112,Z,2,.196,2,0xf2eee7);
   m.panel(X,y-.008,Z,2,.016,2,green?0x708557:tiled?0x986a51:stone,green?plain:travertine);
   add(X,Z,2,2,0,y-thick,y,'slab');
   for(const [nx,nz] of turns){
    const rx=x+nx*2,rz=z+nz*2;
    if(has(rx,rz,l)||covers.has(key(rx,rz,l)))continue;
    // Corners are owned by the longitudinal member. End returns
    // terminate on the underside, never in an adjacent room.
    const range=(dx,dz)=>!has(x+2*dx,z+2*dz,l)&&!has(x+2*dx+2*nx,z+2*dz+2*nz,l);
    const reach=tiled?.225:nz===1?.753:nz? .487:.48;
    const left=nz&&range(-1,0)?(tiled?.225:.48):0,right=nz&&range(1,0)?(tiled?.225:.48):0;
    const span=2+left+right,u=(right-left)/2;
    const strip=(a,dy,wide,h,c,finish=plain,mesh=m,length=span)=>
     mesh.panel(X+nx*(1+a)+u,y+dy,Z+nz*(1+a),nx?wide:length,h,nz?wide:length,c,finish);
    strip(reach*.5,-.102,reach,.204,0xe3dfd5,travertine);
    strip(reach*.5,-.215,reach-.026,.038,0xc5a68a,oak);
    strip(reach-.054,-.134,.117,.23,0xe5e1d8,travertine);
    strip(reach-.021,-.024,.084,.046,0x888476,brushed);
    strip(reach-.132,-.239,.051,.024,0x73665a,brushed,f);
    if(!tiled){
     strip(reach*.5,.036,reach,.072,0xd1cec5,travertine);
     strip(reach-.047,.083,.147,.037,0x989587,brushed);
     if(nz===1){
      strip(.427,-.246,.068,.031,0x736d61,brushed,f,1.997);
      strip(.414,-.256,.031,.019,0xffe2bb,luminous,f,1.982)
     }
     add(X+u+nx*(1+reach/2),Z+nz*(1+reach/2),nx?reach:span,nz?reach:span,0,y-.233,y,'slab')
    }
   }
   if(green){
    m.panel(X,y+.037,Z,2,.076,2,0x76875e);
    for(let j=0;j<4;j++){
     const h=R8.hash(x+j*17,z+13*l),a=X+(j%2?.46:-.46)+.31*(h-.5);
     const b=Z+(j<2?-.49:.49)+.29*(.5-h);
     for(let k=0;k<6;k++){
      const u=Math.sin(k*2.4+h),v=Math.cos(k*2.4+h);
      f.face([a,y+.078,b],[a+.161*u-.087*v,y+.215,b+.161*v+.087*u],
       [a+.341*u,y+.21+.2*h,b+.341*v],[a+.144*u+.087*v,y+.194,b+.144*v-.087*u],
       [0x9aa368,0x658456,0x869970,0x83965e,0x58725b,0x779258][k])
     }
    }
   }
   if(tiled&&!covers.has(key(x,z-2,l)))gable(x,z,l,y)
  }
  // Each run uses the original rise, ridge axis and supported landing
  // profile. Pitched fascias, rafters and tile courses use the same angle.
  function gable(x,z,l,y){
   let end=z+2;
   while(covers.has(key(x,end,l)))end+=2;
   const half=(end-z)/2,mid=z+half,rise=Math.min(1.65,.31*half);
   const theta=Math.atan(rise/half),high=y+.089+rise;
   const tile=0xa56c56,shade=0x825545;
   let left=x,right=x+2;
   const ends=[];
   for(const s of sides){
    const next=x+s*2;
    let matching=!covers.has(key(next,z-2,l))&&!covers.has(key(next,end,l)),exposed=true;
    for(let j=z;j<end;j+=2){
     if(!covers.has(key(next,j,l)))matching=false;
     if(has(next,j,l))exposed=false
    }
    if(matching)continue;
    const u=x+1+s*.996;
    m.face([u,y-.004,z],[u,y-.004,end],[u,high,mid],[u,high,mid],0xe2d7c6,travertine);
    m.panel(u,high-rise-.036,mid,.112,.168,end-z,0xb3987b,oak);
    if(exposed){
     if(s<0)left-=.414;else right+=.414;
     ends.push(s);
     // The inset grille sits inside the existing triangular gable.
     const face=u+s*.045,W=Math.min(1.88,half*.446);
     m.panel(face,y+.024,mid,.156,.173,end-z+.087,0xe6dfd2,travertine);
     f.panel(face+s*.097,y-.052,mid,.046,.035,end-z-.08,0x927457,brushed);
     if(rise>.886){
      const h=rise*.315,cy=y+rise*.479;
      m.panel(face+s*.033,cy,mid,.084,h+.128,W+.128,0xad9270,oak);
      m.panel(face+s*.085,cy,mid,.031,h,W,0x4a463d,brushed);
      for(let i=0;i<5;i++)f.panel(face+s*.132,cy+h*(i-2)/5,mid,.129,.034,W-.064,0xb59e83,oak,0,[0,0,s*.334]);
      f.panel(face+s*.107,cy-h*.5-.039,mid,.244,.047,W+.221,0xded7ca,travertine)
     }
     for(let j=-1;j<=1;j+=2){
      const H=rise*.726,v=mid+j*half*.38;
      f.pole([face+s*.067,y+.082,mid+j*half*.18],[face+s*.067,y+H*.83,v],.036,0xbcaa91,oak,6)
     }
    }
   }
   const cx=(left+right)*.5,width=right-left;
   for(const s of sides){
    const edge=s>0?end:z-2,projection=has(x,edge,l)?0:s>0?.747:.574;
    const reach=half+projection,H=rise*reach/half,sloped=Math.hypot(reach,H);
    const rot=[theta*s,0,0],cy=high-H/2,cz=mid+s*reach/2;
    const plane=(offset,w,h,len,col,material=plain,b=m,u=cx)=>
      b.panel(u,cy+offset,cz,w,h,len,col,material,0,rot);
    plane(-.066,width,.187,sloped,0xbda78f,oak);
    plane(.037,width,.058,sloped,tile);
    for(const a of ends){
     const u=a<0?left+.041:right-.041;
     plane(-.076,.083,.238,sloped+.038,0xdad1c1,travertine,m,u);
     plane(.061,.098,.046,sloped+.067,shade,plain,f,u)
    }
    // Convex cover tiles and a tapered exposed clay lap. The tiny
    // rounded openings at the eaves catch daylight even at street level.
    const count=Math.max(3,Math.round(width/.274)),size=width/count;
    for(let j=0;j<count;j++){
     const u=left+size*(j+.5),tone=j%3===0?0xac6a54:j%3===1?0xb87a5e:0xb27358;
     const point=(k,v)=>{
      const a=k*Math.PI/5;
      return [u+.068*Math.cos(a),high+.064+.047*Math.sin(a)-v*rise/half,mid+s*v]
     };
     for(let k=0;k<5;k++){
      f.face(point(k,0),point(k+1,0),point(k+1,reach+.053),point(k,reach+.053),tone);
      if(projection&&k>0&&k<4)f.face(point(k,reach+.055),point(k+1,reach+.055),point(0,reach+.055),point(0,reach+.055),0x75442f)
     }
    }
    const courses=Math.ceil(sloped/.391);
    for(let j=1;j<courses;j++){
     const d=reach*j/courses,Y=high+.068-rise*d/half,t=mid+s*d;
     f.face([left,Y,t],[left,Y+.017,t],[right,Y+.017,t],[right,Y,t],0x85543e);
     f.face([left,Y+.017,t],[left,Y+.002+rise*.237/half,t-.237*s],[right,Y+.002+rise*.237/half,t-.237*s],[right,Y+.017,t],0xb97857)
    }
    if(projection){
     const tip=mid+s*reach,eave=high-H;
     m.panel(cx,eave-.036,tip,width,.218,.096,0xe3d9c8,travertine);
     m.panel(cx,eave+.061,tip+s*.044,width,.049,.054,shade,plain);
     m.panel(cx,eave-.116,tip-s*.062,width,.087,.093,0xa68b71,oak);
     f.panel(cx,eave-.163,tip-s*.059,width,.027,.086,0x706058,brushed);
     f.panel(cx,eave-.18,tip-s*.193,width,.036,.171,0xb39978,oak);
     for(let k of sides)f.panel(cx+k*.41,eave-.153,tip-s*.266,.107,.122,.239,0x8d7455,oak);
     for(let a of [-.724,0,.724]){
      f.panel(x+1+a,eave-.146+.5*rise*projection/half,tip-s*projection*.5,
       .089,.12,projection/Math.cos(theta)-.064,0x95765c,oak,0,rot)
     }
     add(cx,tip-s*projection/2,width,projection,0,eave-.187,eave+.065+.5*rise*projection/half,'slab')
    }
    for(let j=0;j<half*2;j++){
     const d=.25+.5*j;
     add(cx,mid+s*d,width,.5,0,y,high+.065-rise*d/half,'slab')
    }
   }
   m.pole([left,high+.049,mid],[right,high+.049,mid],.089,shade,plain,12)
  }
  const gateList=[],outerPane=Estate9.outer(parent),balconies=new Set(),edgeMap=new Map();
  const edgeId=(x,z,l,axis)=>key(x,z,l)+axis;
  // A railing can sit one tile beyond the sliding doors, even when the
  // outer gallery uses the very same floor and finish as the room.
  for(const e of bp.edges||[])if(show(e.l)){
   edgeMap.set(edgeId(e.x,e.z,e.l,e.axis),e);
   if(e.type==='rail'){
    const {x,z,l,axis}=e;
    for(const [i,j] of [[x,z],[x-(axis==='z'?2:0),z-(axis==='x'?2:0)]])if(has(i,j,l))balconies.add(key(i,j,l))
   }
  }
  let door=null;
  function wall(e){
   const {x,z,l,axis,mat,type}=e,along=axis==='x',y=floor(l);
   const X=x+Number(along),Z=z+Number(!along);
   const bx=x-(along?0:2),bz=z-(along?2:0),back=has(bx,bz,l),front=has(x,z,l);
   const gallery=back&&front&&balconies.has(key(x,z,l))!==balconies.has(key(bx,bz,l));
   const external=front!==back||gallery,outward=gallery?balconies.has(key(x,z,l)):back;
   const nx=along?0:outward?1:-1,nz=along?(outward?1:-1):0;
   const [tone,,dark,light,finish,edging]=palette(mat);
   const short=cut===l,rail=type==='rail',h=short?.55:rail?1.08:clear;
   const side=s=>edgeMap.get(edgeId(x+2*s*nz,z-2*s*nx,l,axis));
   const block=(b,u,v,a,w,H,d,color,material=plain)=>{
    b.panel(X+nz*u+nx*a,y+v,Z-nx*u+nz*a,along?w:d,H,along?d:w,color,material)
   };
   const body=(u,w,bottom,top,kind='wall')=>{
    add(X+nz*u,Z-nx*u,along?w:.17,along?.17:w,0,y+bottom,y+top,kind)
   };
   const face=(b,lo,hi,at,left,right,color,material)=>{
    const pt=(u,v)=>[X+nz*u+nx*at,y+v,Z-nx*u+nz*at];
    b.face(pt(left,lo),pt(right,lo),pt(right,hi),pt(left,hi),color,material)
   };
   for(const s of sides){
    const a=X+s*nz,b=Z-s*nx,k=key(a,b,l);
    // Stone jambs meet the cladding flush. The smaller mullion stays
    // confined to the glazing itself, with one post at a shared corner.
    const pier=type==='wall'||type==='door'||type==='window';
    const old=posts.get(k);
    if(!old||old.h<h||old.h===h&&pier&&!old.pier)
      posts.set(k,{a,b,y,h,pier,dark,edging,tone,finish})
   }
   function solid(lo,hi){
    const ht=hi-lo;
    const skin=external?.187:.146;
    block(m,0,(lo+hi)/2,(skin-.146)*.5,1.927,ht,skin,tone,finish);
    face(m,lo,hi,-.074,-.944,.944,light,plain);
    if(short)return;
    if(lo<.001){
      block(f,0,.05,-.081,1.932,.091,.025,0xb0a290,oak);
      face(f,.096,.104,-.088,-.966,.966,0x77746c,brushed)
    }
    if(!external)return;
    const out=skin-.073;
    if(lo===0)block(m,0,.113,out+.012,1.953,.225,.046,0xb3aa9c,travertine);
    if(ht>1.4){
      // A flush kerf or mortar joint at the actual module edge, avoiding
      // exposed dark strips through the full height of the wall.
      if(mat===0)for(let j=1;j<5;j++)face(f,lo+.237,hi-.079,out+.002,-.969+j*.386,-.963+j*.386,0xa18266,oak);
      if(mat===3)for(let j=1;j<12;j++){
        const v=lo+ht*j/12;
        face(f,v-.006,v+.006,out+.002,-.964,.964,0xc9a08b,travertine);
        for(const u of (j%2?[-.562,.297]:[-.177,.677]))face(f,v+.006,v+ht/12-.006,out+.002,u,u+.009,0xc9a08b,travertine)
      }
      if(mat!==3)face(f,hi-.32,hi-.31,out+.002,-.964,.964,edging,brushed)
    }
   }
   if(type==='door'){
    for(const s of sides){
     block(m,s*.881,h/2,0,.131,h,.215,dark,brushed);
     block(f,s*.879,h/2,.118,.091,h,.037,0xb99b7d,oak);
     body(s*.906,.188,0,h)
    }
    block(m,0,.012,0,1.635,.024,.207,edging,brushed);
    if(short)return;
    const sill=2.617;
    gateList.push({x:X,z:Z,nx,nz,y,w:.812,h:sill,inside:!external,wood:!external});
    for(const v of [-.041,0,.041])block(f,0,.026,v,1.623,.005,.008,0x655f56,brushed);
    block(f,0,sill-.049,-.041,1.712,.081,.068,0x7e8079,brushed);
    solid(sill,h);body(0,1.64,sill,h);
    block(m,0,sill+.015,0,1.796,.085,.242,dark,brushed);
    block(m,0,sill-.031,.049,1.554,.018,.078,0xffdda9,luminous);
    if(external){
     const canopy=l===0&&cut===null&&bp.roof!=='none';
     for(const s of sides){
      if(side(s)?.type==='door')continue;
      block(m,s*.911,h*.5,.136,.173,h,.146,0xddd4c5,travertine);
      block(f,s*.884,1.563,.224,.077,.548,.037,dark,brushed);
      block(f,s*.884,1.566,.247,.035,.394,.018,0xffe5bb,luminous);
      if(canopy)block(f,s*.91,h-.243,.456,.094,.103,.633,0x928574,brushed)
     }
     if(canopy){
      const depth=gallery?.912:1.139;
      block(m,0,h-.079,depth*.5+.06,2,.17,depth,0xe4e0d7,travertine);
      block(m,0,h-.179,depth*.5+.05,2,.047,depth-.049,0xc2a587,oak);
      block(f,0,h-.137,depth+.069,2,.087,.029,0x988f80,brushed);
      block(f,0,h-.204,depth-.078,1.989,.019,.033,0xffe3b9,luminous);
      add(X+nx*(depth*.5+.06),Z+nz*(depth*.5+.06),along?2:depth,along?depth:2,0,y+h-.203,y+h,'slab')
     }
    }
    const score=l*1000+Number(!external)*500+(1-nz)*80+Math.hypot(X,11-Z);
    if(!door||score<door.score)door={score,X,Z,nx,nz,y,dark,edging};
    return
   }
   body(0,2,0,h,type==='glass'?'glass':'wall');
   if(rail){
    block(m,0,.059,0,1.996,.118,.147,0xd6cfc1,travertine);
    face(m,.097,h-.046,0,-.964,.964,0xb0c9ce,shadedGlass);
    block(m,0,h-.038,0,1.968,.077,.124,0xa5896e,oak);
    block(f,0,h-.087,0,1.937,.022,.07,dark,brushed);
    for(const u of [-.933,.933])block(f,u,.116,.021,.093,.125,.104,edging,brushed);
    return
   }
   if(short||type==='wall'){
    if(type==='glass')block(m,0,h/2,0,1.934,h,.042,0x85bdcb,shadedGlass);
    else solid(0,h);
    block(m,0,h-.055,0,1.937,.111,.185,short?edging:light,short?brushed:travertine);
    if(!short&&external&&mat!==0&&side(1)?.type!=='wall'&&side(-1)?.type!=='wall'){
     const sign=side(-1)?.type==='door'?-1:1;
     block(m,sign*.607,h*.493,.124,.649,h-.223,.043,0xb2997d,oak);
     for(let j=0;j<4;j++)block(f,sign*(.364+j*.159),h*.497,.172,.072,h-.312,.103,0xb79f83,oak)
    }
    return
   }
   const window=type==='window',sill=window?.934:.116,head=window?2.891:h-.213;
   if(window){
    solid(0,sill);solid(head,h);
    block(m,0,sill,.054,1.942,.082,.281,light,travertine);
    block(m,0,head,.051,1.928,.093,.264,light,travertine)
   }else{
    block(m,0,sill/2,0,1.963,sill,.17,0xd0c7b8,travertine);
    block(m,0,(head+h)/2,.028,1.933,h-head,.216,0xe1dbcf,travertine)
   }
   face(m,sill,head,-.042,-.953,.953,0xb1c8d1,external?outerPane:softGlass);
   for(const s of sides){
    block(m,s*.923,(head+sill)*.5,-.018,.068,head-sill,.127,dark,brushed);
    block(m,0,s>0?head-.036:sill+.036,-.016,1.919,.072,.126,dark,brushed);
    block(f,0,s>0?head-.087:sill+.084,.009,1.787,.029,.057,edging,brushed)
   }
   if(window){
    block(m,.282,(sill+head)/2,-.011,.054,head-sill,.092,dark,brushed);
    block(f,.194,(sill+head)/2,-.071,.129,.027,.024,edging,brushed)
   }
   if(external){
    const edge=side(-1)?.type==='wall'?-1:side(1)?.type==='wall'?1:0;
    if(edge){
     block(m,edge*.942,h*.5,.105,.19,h,.167,0xe3ddd0,travertine);
     // Fine brise-soleil fitted between bearing plates. Keep the centre
     // of the display window and all door clearances unobstructed.
     const W=window?.412:.547;
     for(const y0 of [sill+.081,head-.086])block(f,edge*(.871-W/2),y0,.131,W,.059,.16,edging,brushed);
     for(let j=0;j<4;j++){
      const u=edge*(.838-W*(j+.23)/4),v=.137;
      f.panel(X+nz*u+nx*v,y+(head+sill)*.5,Z-nx*u+nz*v,.051,head-sill-.166,.146,
       0xc0a689,oak,0,[0,Math.atan2(nx,nz)+edge*.38,0])
     }
    }
   }
  }
  for(const cell of cells.values())slab(cell);
  // The lower roof of a setback can be the only landing outside an upper
  // door. Reserve the adjoining supported square before finding the gable
  // runs, on either axis, without creating a floor across a stair opening.
  if(bp.roof==='tile'||bp.roof==='green')for(const e of bp.edges||[]){
   if(e.type!=='door'||e.l<1||!show(e.l))continue;
   for(const [x,z] of [[e.x,e.z],[e.x-(e.axis==='z'?2:0),e.z-(e.axis==='x'?2:0)]]){
    const k=key(x,z,e.l-1);
    if(!covers.has(k))continue;
    covers.delete(k);
    const y=floor(e.l);
    m.panel(x+1,y-.123,z+1,2,.174,2,0xe6e0d3,travertine);
    m.panel(x+1,y-.018,z+1,2,.036,2,0xc19e77,oak);
    for(let j=1;j<10;j++)f.panel(x+1,y+.001,z+j*.2,1.985,.002,.009,0x957957,oak);
    add(x+1,z+1,2,2,0,y-thick,y,'slab')
   }
  }
  for(const cell of covers.values())roof(cell);
  for(const e of bp.edges||[])if(show(e.l))wall(e);
  for(const {a,b,y,h,dark,edging,tone,finish,pier} of posts.values()){
   const width=pier?.151:h>1.1?.103:.063;
   m.panel(a,y+h/2,b,width,h,width,pier?tone:dark,pier?finish:brushed);
   f.panel(a,y+.064,b,width+.025,.128,width+.025,pier?0xc9c3b6:edging,pier?travertine:brushed)
  }
  if(cut===null)Fitout.assemble({fittings,cells,has,key,holes,covers,edgeMap,edgeId,balconies,layer});
  const gates=Estate9.thresholds(details,gateList,outerPane);
  let ink,texture,oldTitle;
  if(door){
   const {X,Z,nx,nz,y,dark,edging}=door;
   const plate=(a,h,w,d,tone,material)=>m.panel(X+nx*a,y+2.953,Z+nz*a,nx?d:w,h,nz?d:w,tone,material);
   plate(.177,.518,1.629,.093,edging,brushed);
   plate(.233,.483,1.579,.025,dark,oak);
   if(typeof document!=='undefined'){
    texture=R8.canvasTexture(768,224,()=>{},'双莓岛 · 自建门牌');
    ink=new T.MeshBasicMaterial({map:texture});
    const label=R8.draw(details,new T.PlaneGeometry(1.524,.446),ink,'门牌',false);
    label.position.set(X+nx*.249,y+2.953,Z+nz*.249);label.rotation.y=Math.atan2(nx,nz)
   }
  }
  function rename(next){
   const title=titleOf(next);
   if(oldTitle===title)return;
   oldTitle=title;root.name='双莓岛 · '+title;
   if(!texture)return;
   const ctx=texture.image.getContext('2d');
   ctx.fillStyle='#'+door.dark.toString(16).padStart(6,'0');ctx.fillRect(0,0,768,224);
   ctx.strokeStyle='#efce8d';ctx.lineWidth=3;ctx.strokeRect(6,6,756,212);
   ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#fff2cd';
   const words=Array.from(title);
   const font=n=>{ctx.font='600 '+n+'px "PingFang SC","Microsoft YaHei",sans-serif'};
   if(words.length>9){
    font(71);const k=Math.ceil(words.length/2);
    ctx.fillText(words.slice(0,k).join(''),384,70,707);
    ctx.fillText(words.slice(k).join(''),384,156,707)
   }else{
    font(95);ctx.fillText(title,384,96,700);
    ctx.fillStyle='#e4bf83';ctx.font='32px Georgia,serif';ctx.fillText('T W I N B E R R Y',384,175)
   }
   texture.needsUpdate=true
  }
  m.end();f.end();
  function stairs(g,it){
   const b=model(g,!preview),[nx,nz]=turns[it.q&3],y=g.position.y;
   const brass=0xd7ac6b,dark=0x334343,top=show(it.l+1);
   function box(u,v,w,d,lo,hi,kind){
    add(it.x+nz*u+nx*v,it.z-nx*u+nz*v,w,d,it.q*90,y+lo,y+hi,kind)
   }
   for(let j=0;j<20;j++){
    const h=(j+1)*.18,z=1.9-j*.2;
    b.panel(0,(h-.048)/2,z,1.77,h-.048,.2,it.tint,oak);
    b.panel(0,h-.024,z+.005,1.84,.048,.21,0xe0b27b,oak);
    b.panel(0,h-.026,z+.112,1.609,.015,.009,j%5?brass:0xffedbf,j%5?brushed:luminous);
    box(0,z,1.84,.2,0,h,'stair');
    if(j%2===0||j===19)for(const s of sides){
     b.panel(s*.887,h+.461,z,.046,.975,.047,dark,brushed)
    }
   }
   for(const s of sides){
    const u=s*.904;
    for(const offset of [0,.541,.962]){
     b.pole([u,.18+offset,1.903],[u,pitch+offset,-1.903],offset===.541?.021:.046,offset===.962?brass:dark,brushed,8)
    }
    box(u,0,.126,4,0,pitch+1.02,'wall');
    if(top){
     // Protect the upstairs opening without putting a barrier across the exit.
     for(const v of [-1.92,0,1.92])b.panel(u,pitch+.497,v,.057,1,.067,dark,brushed);
     for(const h of [.046,1.013])b.panel(u,pitch+h,0,.083,.073,3.936,h<.1?dark:brass,brushed);
     b.panel(u,pitch+.528,0,.032,.936,3.807,0x90bcc5,softGlass)
    }
   }
   if(top){
    for(const h of [.046,1.013])b.panel(0,pitch+h,1.92,1.847,.073,.083,h<.1?dark:brass,brushed);
    b.panel(0,pitch+.528,1.92,1.793,.936,.032,0x90bcc5,softGlass);
    box(0,1.92,1.875,.097,pitch,pitch+1.05,'wall')
   }
   b.end()
  }
  function lift(g,it){
   const b=model(g,false),gold=0xe4b16a;
   b.panel(0,.023,0,1.591,.046,1.591,0x243b40,brushed);
   b.panel(0,.059,0,1.53,.027,1.53,it.tint,brushed);
   for(const s of sides){
    b.panel(s*.712,.075,0,.021,.006,1.44,gold,brushed);
    b.panel(0,.075,s*.712,1.44,.006,.021,gold,brushed);
    b.panel(s*.145,.081,-.132,.428,.008,.066,0xffda9b,luminous,0,[0,-s*.74,0]);
    b.panel(s*.145,.081,.132,.428,.008,.066,0xffda9b,luminous,0,[0,s*.74,0])
   }
   for(let j=0;j<=it.l;j++)b.disc((j-it.l*.5)*.114,.079,.518,.032,.008,0xffdfa4,luminous,10);
   b.end();add(it.x,it.z,1.59,1.59,0,g.position.y,g.position.y+.073,'slab')
  }
  // Bake rigid furniture straight into a single R8 batch in lot coordinates.
  // Item anchors keep their transforms and IDs. The cutaway editor still gets
  // individual meshes for ray picking. No temporary mesh or material is owned.
  const fixed=cut===null?model(contents,false):null;
  function furnish(it,y){
   const [sx,sz]=turns[it.q&3],yaw=it.q*halfTurn/2;
   const at=(u,h,v)=>[it.x+sz*u+sx*v,y+h,it.z-sx*u+sz*v];
   const point=v=>at(...v);
   // R8 uses YXZ, so the outer quarter turn composes by adding yaw.
   const turn=([a,b,c]=[0,0,0])=>[a,b+yaw,c];
   const local={
    panel:(u,h,v,w,H,d,c,m,r,o)=>fixed.panel(...at(u,h,v),w,H,d,c,m,r,turn(o)),
    bulb:(u,h,v,w,H,d,c,m,o)=>fixed.bulb(...at(u,h,v),w,H,d,c,m,turn(o)),
    disc:(u,h,v,...args)=>fixed.disc(...at(u,h,v),...args),
    pole:(a,b,...args)=>fixed.pole(point(a),point(b),...args),
    face:(a,b,c,d,...args)=>fixed.face(point(a),point(b),point(c),point(d),...args),
    pipe:(path,...args)=>fixed.pipe(path.map(point),...args),
    hoop:(u,h,v,r,t,c,m,axis='y',n)=>fixed.hoop(...at(u,h,v),r,t,c,m,
     sx&&axis!=='y'?(axis==='x'?'z':'x'):axis,n)
   };
   const tea=it.type==='table'&&fittings.some(q=>q.l===it.l&&q.type==='media'&&Math.hypot(q.x-it.x,q.z-it.z)<2.246);
   Atelier9.draw(local,it.type,it.tint,{part:'base',phase:it.x*.743+it.z*.245,tea})
  }
  const batches=new Map(),motors=[],targets=[];
  function append(g,it,part){
   // Identical items share only within this building. A stock or lighting change
   // replaces just the affected cluster, keeping all selectable groups stable.
   const key=it.type+'|'+it.tint+'|'+part;
   if(!batches.has(key))batches.set(key,{groups:[],it,part});
   batches.get(key).groups.push(g)
  }
  function place(it){
   const {type,id,l,x,z,q}=it,stairsItem=type==='stairs',liftItem=type==='lift';
   const spec=stairsItem?{name:'直跑楼梯'}:liftItem?{name:'升降台',key:'lift'}:Atelier9.catalog[type];
   if(!spec)return;
   const ground=!l&&!has(Math.floor(x/2)*2,Math.floor(z/2)*2,l);
   const y=ground?0:floor(l),g=group(spec.name,contents,x,y,z,q*halfTurn/2);
   g.userData.itemId=id;items.set(id,g);
   if(stairsItem){stairs(g,it);return}
   if(liftItem)lift(g,it);
   else{
    const motor=type==='vat'||type==='belt'||type==='lathe';
    if(fixed&&!motor&&type!=='lamp'&&type!=='shelf')furnish(it,y);
    else append(group('主体',g),it,'base');
    if(motor){
     const h=type==='lathe'?1.01:0,pivot=group(type+' · 轴心',g,0,h,0);
     append(group('运动件',pivot,0,-h,0),it,'moving');motors.push({pivot,type})
    }
    if(type==='shade'){
     add(x,z,.641,.641,0,y,y+2.58,'seat');
     add(x,z,2.39,2.39,0,y+1.887,y+2.65,'wall')
    }else add(x,z,spec.w,spec.d,q*90,y,y+spec.h,spec.h>=1.85?'wall':'seat')
   }
   if(spec.key&&!preview)targets.push({it,spec,y});
   if(type==='tree'&&!preview&&ground)targets.push({it,spec:{...spec,key:'sit'},y})
  }
  for(const it of fittings)place(it);
  fixed?.end();
  function action({it,spec,y}){
   const {x,z,q,id,l}=it,k=spec.key;
   if(k==='lift'){
    actions.push({id,x,y:y+.073,z,key:k,label:labels.lift,range:1.16});return
   }
   const [nx,nz]=turns[q&3];
   const free=(a,b)=>{
    if(a< -13||a>13||b< -13||b>11.4)return false;
    if(l>0){
     const t=key(Math.floor(a/2)*2,Math.floor(b/2)*2,l);
     if(!cells.has(t)||holes.has(t))return false
    }
    for(const [cx,cz,w,d,degrees,lo,hi] of boxes){
     if(lo>=y+1.822||hi<=y+.086)continue;
     const swap=degrees%180!==0;
     const u=Math.max(0,Math.abs(a-cx)-(swap?d:w)/2),v=Math.max(0,Math.abs(b-cz)-(swap?w:d)/2);
     if(u*u+v*v<.28*.28)return false
    }
    return true
   };
   // Prefer the usable face, then either side when a dining table or wall
   // occupies that spot. This is a local anchor, never a teleport target.
   let a=0,b=spec.d/2+.49;
   search:for(const pad of [.49,.328,.78]){
    for(const [u,v] of [[0,1],[1,0],[-1,0],[0,-1]])for(const s of [0,-.331,.331]){
     const ax=u*(spec.w/2+pad)+v*s*spec.w,az=v*(spec.d/2+pad)+u*s*spec.d;
     if(free(x+ax*nz+az*nx,z-ax*nx+az*nz)){a=ax;b=az;break search}
    }
   }
   const tree=it.type==='tree',u=x+a*nz+b*nx,v=z-a*nx+b*nz;
   if(tree&&(!free(u,v)||b<.693||Math.abs(a)>.46))return;
   actions.push({id,x:u,y,z:v,key:k,label:tree?'在桔树下坐坐':labels[k]||spec.name,range:tree?1.129:1.86})
  }
  for(const target of targets)action(target);
  // One live price label shared by the front edge of all display units.
  // The same local transform as the shelf keeps it on the usable face.
  function shelfCards(){
   const shelves=fittings.filter(it=>it.type==='shelf');
   if(!shelves.length||typeof document==='undefined'||cut!==null)return;
   const map=R8.canvasTexture(512,112,()=>{},'自建货架 · 品名与售价');
   const ink=new T.MeshBasicMaterial({map});
   const tags=new T.InstancedMesh(new T.PlaneGeometry(.804,.176),ink,shelves.length);
   tags.name='货架 · 品名与售价';
   const matrix=new T.Matrix4();
   shelves.forEach((it,i)=>{
    const [nx,nz]=turns[it.q&3];
    tags.setMatrixAt(i,matrix.makeRotationY(it.q*halfTurn*.5).setPosition(it.x+nx*.352,floor(it.l)+1.016,it.z+nz*.352))
   });
   tags.computeBoundingSphere();contents.add(tags);
   let last='',price,quantity;
   return {
    paint(p,id,n){
     const name=p.productName||(typeof civicSpec==='undefined'?null:civicSpec.items[id]?.name)||(id==='craft'?'手作陶器':'双莓果酱');
     if(price===p.price&&quantity===n&&last===name)return;
     last=name;price=p.price;quantity=n;
     const ctx=map.image.getContext('2d');
     ctx.fillStyle='#514c42';ctx.fillRect(0,0,512,112);
     ctx.fillStyle='#f5f1e6';ctx.fillRect(4,4,504,104);
     ctx.textBaseline='middle';ctx.fillStyle='#384640';ctx.textAlign='left';
     ctx.font='600 44px "PingFang SC",sans-serif';ctx.fillText(n?name:'暂时售罄',22,58,284);
     ctx.fillStyle='#926249';ctx.textAlign='right';ctx.font='600 35px "PingFang SC",sans-serif';
     ctx.fillText(n?(Number.isFinite(price)?price+' 岛币':'陈列'):'待补货',485,58,161);map.needsUpdate=true
    },
    dispose(){map.dispose();ink.dispose()}
   }
  }
  const cards=shelfCards();
  let current=plot,dead=false,lastStock,lastCraft,lastLit,lastName,lastSku;
  function refresh(batch,stock,craft,lit,sku){
   const {groups,it,part}=batch,first=groups[0];
   for(const mesh of first.children)mesh.geometry.dispose();
   for(const g of groups)g.clear();
   const b=model(first,false);
   Atelier9.draw(b,it.type,it.tint,{stock,product:craft?'craft':'jam',lit,part,sku});b.end();
   for(let i=1;i<groups.length;i++)for(const mesh of first.children)groups[i].add(mesh.clone(false))
  }
  function update(t,next=current){
   if(dead)return;
   current=next||current;
   const design=current.blueprint||bp;
   if(design.name!==lastName||!oldTitle){rename(design);lastName=design.name}
   const id=current.product?.id??current.product;
   const craft=id==='craft'||id==='soap'||id==='lamp'||id==='shell';
   const stock=Number.isFinite(current.stock)?Math.min(12,Math.max(0,Math.floor(current.stock))):12;
   const lit=current.lit!==false,sku=current.displayItem9||id||'jam';
   cards?.paint(current,sku,current.stock??stock);
   if(stock!==lastStock||craft!==lastCraft||lit!==lastLit||sku!==lastSku){
    for(const batch of batches.values()){
     const type=batch.it.type;
     if(lastLit===undefined||
      (type==='lamp'&&lit!==lastLit)||
      (type==='shelf'&&(stock!==lastStock||sku!==lastSku))||
      (type==='belt'&&batch.part==='moving'&&craft!==lastCraft))refresh(batch,stock,craft,lit,sku)
    }
    lastStock=stock;lastCraft=craft;lastLit=lit;lastSku=sku
   }
   if(!Number.isFinite(t))return;
   for(const {type,pivot} of motors){
    const active=!!current.batch&&craft===(type==='lathe');
    if(type==='belt')pivot.position.x=active?.3*Math.sin(1.8*t):0;
    else if(active){
     if(type==='vat')pivot.rotation.y=t*2.2;
     else pivot.rotation.x=5*t
    }
   }
  }
  function shadows(){
   if(!preview&&typeof ren!=='undefined'&&ren.shadowMap)ren.shadowMap.needsUpdate=true
  }
  function dispose(){
   if(dead)return;
   dead=true;root.removeFromParent();
   const own=new Set();
   root.traverse(o=>{if(o.geometry)own.add(o.geometry);if(o.isInstancedMesh)o.dispose()});
   for(const geo of own)geo.dispose();
   ink?.dispose();texture?.dispose();cards?.dispose();
   items.clear();batches.clear();motors.length=0;targets.length=0;
   root.clear();shadows()
  }
  update(0);shadows();
  return {root,boxes,entry,actions,items,update,dispose,gates}
 }
 return {make}
})();

;
// Data-only plans. No global world changes occur while a draft is edited.
const catalog={...Atelier9.catalog,
 stairs:{name:'直跑楼梯',group:'结构',w:2,d:4,h:3.6,price:120},
 lift:{name:'升降台',group:'结构',w:1.6,d:1.6,h:.1,price:185,key:'lift'}};
const copy=v=>JSON.parse(JSON.stringify(v));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const between=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const surface=(l)=>.22+3.6*l;
const cellKey=c=>c.l+':'+c.x+':'+c.z;
const edgeKey=e=>cellKey(e)+e.axis;
const cellAt=(b,l,x,z)=>b.cells.find(c=>c.l===l&&c.x===x&&c.z===z);
const floor2=v=>Math.floor(v/2)*2;
const grid2=v=>Math.round(v/2)*2;
const materialNames=['蜂蜜橡木','象牙白石','鼠尾草绿','赤陶红砖','雾蓝岩板'];
const paint=[0xc99461,0xf3ecdc,0x749888,0xbe6a53,0x667b99,0xe5b152,0x304e55,0xc68093];
const colorCode=n=>'#'+n.toString(16).padStart(6,'0');
const wallTypes=['wall','door','window','glass','rail'];
const roofTypes={flat:'平顶',green:'花园顶',tile:'瓦顶',none:'露天'};
const outdoors=new Set(['tree','farm','pool','bench','shade','flowers','plant']);
const uid=()=>('f'+Math.random().toString(36).slice(2,11));
function sizeOf(item){
 const spec=catalog[item.type];
 return item.q%2?[spec.d,spec.w]:[spec.w,spec.d]
}
function footprint(it){
 const [w,d]=sizeOf(it);return {x:it.x,z:it.z,w,d,l:it.l};
}
function wallRect(e){
 const along=e.axis==='x';
 return {x:e.x+Number(along),z:e.z+Number(!along),w:along?2:.14,d:along?.14:2,l:e.l}
}
function touches(a,b,pad=0){
 return a.l===b.l&&Math.abs(a.x-b.x)<(a.w+b.w)/2+pad-1e-6&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad-1e-6;
}
function stairCells(it){
 const [w,d]=sizeOf(it),x=it.x-w/2,z=it.z-d/2;
 return [{l:it.l,x,z},{l:it.l,x:x+(w===4?2:0),z:z+(d===4?2:0)}]
}
function adjacent(e){
 return [cellKey(e),cellKey({...e,x:e.x-(e.axis==='z'?2:0),z:e.z-(e.axis==='x'?2:0)})]
}
function inspectPlan(b){
 const record=(o,names)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>names.includes(k));
 if(!record(b,['v','name','roof','cells','edges','items'])||typeof b.roof!=='string')return '这份蓝图的格式不受支持。';
 if(!b||b.v!==1||typeof b.name!=='string'||!b.name.trim()||Array.from(b.name).length>16||/[\x00-\x1f\x7f]/.test(b.name)||!own(roofTypes,b.roof))return '请填写 1 至 16 字的名称，选择屋顶。';
 if(!Array.isArray(b.cells)||b.cells.length>240||!Array.isArray(b.edges)||b.edges.length>360||!Array.isArray(b.items)||b.items.length>100)return '设计上限为 240 格地板、360 段墙和 100 件物品。';
 const cells=new Set(),edges=new Set(),ids=new Set(),furniture=[],segments=[],openings=[];
 for(const c of b.cells){
  if(!record(c,['x','z','l','mat'])||!Number.isInteger(c.x)||!Number.isInteger(c.z))return '地板坐标无效。';
  if(!c||!between(c.x/2,-6,5)||!between(c.z/2,-6,4)||!between(c.l,0,2)||!between(c.mat,0,4))return '地板要放在地块边界内。';
  const k=cellKey(c);if(cells.has(k))return '地板重复。';cells.add(k)
 }
 for(const c of b.cells)if(c.l&&!cells.has(cellKey({...c,l:c.l-1})))return '楼板下方缺少支撑，请先在下一层铺地板。';
 for(const e of b.edges){
  if(!record(e,['x','z','l','axis','type','mat'])||!Number.isInteger(e.x)||!Number.isInteger(e.z))return '墙段坐标无效。';
  if(!e||!['x','z'].includes(e.axis)||!wallTypes.includes(e.type)||!between(e.l,0,2)||!between(e.mat,0,4)||
    !between(e.x/2,-6,e.axis==='x'?5:6)||!between(e.z/2,-6,e.axis==='z'?4:5))return '墙段超出可建范围。';
  const k=edgeKey(e);if(edges.has(k))return '同一条边只能有一段墙。';edges.add(k);
  if(!adjacent(e).some(k=>cells.has(k)))return '先铺地板，再沿地板边缘画墙。';
  segments.push(wallRect(e))
 }
 for(const item of b.items){
  if(!record(item,['id','type','l','x','z','q','tint'])||typeof item.type!=='string'||!Number.isFinite(item.x)||!Number.isFinite(item.z))return '物品数据无效。';
  if(!item||typeof item.id!=='string'||!/^[a-zA-Z0-9_-]{1,32}$/.test(item.id)||ids.has(item.id)||!own(catalog,item.type)||
    !between(item.l,0,2)||!between(item.tint,0,16777215)||!between(item.q,0,3)||!between(item.x*4,-48,48)||!between(item.z*4,-48,40))return '家具种类、位置或编号无效。';
  ids.add(item.id);
  const rect=footprint(item),stair=item.type==='stairs',label=catalog[item.type].name;
  const {x,z,w,d,l}=rect;
  if(x-w/2< -12||z-d/2< -12||x+w/2>12||z+d/2>10)return label+'超出地块。';
  if(furniture.some(r=>touches(rect,r,.012)))return label+'与另一件物品重叠。';
  if(segments.some(r=>touches(rect,r,stair?-.076:0)))return label+'与墙或门窗相交。';
  if(l||!outdoors.has(item.type)){
   for(let i=floor2(x-w/2+.001);i<x+w/2-.001;i+=2)
    for(let j=floor2(z-d/2+.001);j<z+d/2-.001;j+=2)
     if(!cells.has(cellKey({x:i,z:j,l})))return label+'需要完整的地板。';
  }
  if(stair){
   const steps=stairCells(item);
   if(l>1||steps.some(c=>c.x%2||c.z%2||!cells.has(cellKey({...c,l:l+1}))))return '楼梯必须对齐两格地板，且上层已铺板。';
   const dx=[0,-1,0,1][item.q],dz=[-1,0,1,0][item.q];
   const exit={l:l+1,x:x+dx*3-1,z:z+dz*3-1};
   if(!cells.has(cellKey(exit)))return '梯顶前方需要一格上层平台。';
   const opening={...rect,l:l+1};
   if(segments.some(r=>touches(opening,r,-.076)))return '楼梯洞口不能有横墙。';
   for(const k of [-1,1]){
    const end={x:x+dx*2*k,z:z+dz*2*k,l:k<0?l:l+1,w:1.2,d:1.2};
    if(b.edges.some(e=>e.type!=='door'&&touches(wallRect(e),end)))return '梯口被墙挡住，请先改成门洞。';
   }
   openings.push(opening)
  }
  furniture.push(rect)
 }
 if(openings.some(o=>furniture.some(r=>touches(o,r))))return '楼梯上方必须留空。';
 return ''
}
function validate(b){
 try{const message=inspectPlan(b);return {ok:!message,message}}
 catch(_){return {ok:false,message:'无法读取这份蓝图。'}}
}
function template(kind='house',style=0){
 return Patterns9.template(['house','shop','factory','mixed','blank'].includes(kind)?kind:'house',cap(style|0,0,2))
}
function shape(plot){
 const b=plot?.batch,until=+(b?.until??b?.endAt??b?.end);
 const active=!!b&&b.active!==false&&!b.done&&!b.ready&&(!(until>1e9)||until>(until>1e12?Date.now():Date.now()/1000));
 return {...plot,product:b?.item||plot.product||'jam',batch:active}
}
function make(parent,plot,preview=false){
 if(!validate(plot?.blueprint).ok)return Estate9.make(parent,plot,preview);
 const unit=Habitat9.make(parent,shape(plot),preview);
 const tick=unit.update;
 let current=plot;
 unit.update=(t,next=current)=>{current=next||current;tick(t,shape(current))};
 return unit
}
function edgeAt(x,z,l){
 const X=grid2(x),Z=grid2(z),horizontal=Math.abs(x-X)>=Math.abs(z-Z);
 return {x:horizontal?floor2(x):X,z:horizontal?Z:floor2(z),axis:horizontal?'x':'z',l}
}
function lineBetween(start,end,l){
 if(Math.hypot(start.x-end.x,start.z-end.z)<.58)return [edgeAt(start.x,start.z,l)];
 const X=grid2(start.x),Z=grid2(start.z),a=grid2(end.x),b=grid2(end.z),out=[];
 if(Math.abs(a-X)>Math.abs(b-Z)){
  for(let x=Math.min(a,X);x<Math.max(a,X);x+=2)out.push({x,z:Z,l,axis:'x'})
 }else for(let z=Math.min(b,Z);z<Math.max(b,Z);z+=2)out.push({x:X,z,l,axis:'z'});
 return out.length?out:[edgeAt(start.x,start.z,l)]
}
function roomAt(key,mat,q){
 const room=Patterns9.room(key,mat);
 let {w,d}=Patterns9.rooms[key];
 for(let i=0;i<q;i++){
  for(const cell of room.cells)[cell.x,cell.z]=[cell.z,w-cell.x-2];
  for(const e of room.edges){
   [e.x,e.z]=[e.z,w-e.x-(e.axis==='x'?2:0)];
   e.axis=e.axis==='x'?'z':'x'
  }
  for(const item of room.items){
   [item.x,item.z]=[item.z,w-item.x];
   item.q=(item.q+1)%4
  }
  [w,d]=[d,w]
 }
 return {room,size:{w,d}}
}
function change(b,tool,p,start,l,mat,q,tint,selected,snap){
 const next=copy(b),{cells,edges,items}=next;
 const x=floor2(p.x),z=floor2(p.z);
 let selection='',focus=null;
 function put(area,k,obj){
  const i=area.findIndex(a=>k(a)===k(obj));
  if(i<0)area.push(obj);else area[i]=obj
 }
 if(tool==='floor'||tool==='removeFloor'){
  const X=floor2(start.x),Z=floor2(start.z);
  for(let i=Math.min(x,X);i<=Math.max(x,X);i+=2)for(let j=Math.min(z,Z);j<=Math.max(z,Z);j+=2){
   if(tool==='floor')put(cells,cellKey,{x:i,z:j,l,mat});
   else{const idx=cells.findIndex(a=>a.x===i&&a.z===j&&a.l===l);if(idx>=0)cells.splice(idx,1)}
  }
  if(tool==='removeFloor'){
   const left=new Set(cells.map(cellKey));
   next.edges=edges.filter(e=>adjacent(e).some(k=>left.has(k)))
  }
  focus={x:(x+X)/2+1,z:(z+Z)/2+1,w:Math.abs(x-X)+2,d:Math.abs(z-Z)+2}
 }else if(wallTypes.includes(tool)||tool==='removeWall'){
  const line=lineBetween(start,p,l);
  for(const seg of line){
   if(tool==='removeWall'){
    const idx=edges.findIndex(a=>edgeKey(a)===edgeKey(seg));if(idx>=0)edges.splice(idx,1)
   }else put(edges,edgeKey,{...seg,mat,type:tool})
  }
  const r=wallRect(line[0]),s=wallRect(line[line.length-1]);
  focus={x:(r.x+s.x)/2,z:(r.z+s.z)/2,w:s.x-r.x+r.w,d:s.z-r.z+r.d}
 }else if(tool.startsWith('room:')){
  const key=tool.slice(5),{room,size}=roomAt(key,mat,q);
  const X=grid2(p.x-size.w/2),Z=grid2(p.z-size.d/2);
  focus={x:X+size.w/2,z:Z+size.d/2,w:size.w,d:size.d};
  for(const c of room.cells){
   const cell={...c,x:X+c.x,z:Z+c.z,l};
   if(cellAt(next,l,cell.x,cell.z))return {message:'房间需放在空地，接合处可共用一面墙。',focus};
   cells.push(cell)
  }
  for(const e of room.edges){
   const seg={...e,x:X+e.x,z:Z+e.z,l};
   const old=edges.find(o=>edgeKey(o)===edgeKey(seg));
   if(old?.type!=='door')put(edges,edgeKey,seg)
  }
  for(const it of room.items)items.push({...it,x:X+it.x,z:Z+it.z,l,id:uid()});
 }else if(own(catalog,tool)){
  const id=selected||uid(),round=v=>Math.round(v/snap)*snap;
  const it={id,type:tool,x:round(p.x),z:round(p.z),l,q,tint};
  if(tool==='stairs'){
   if(l===2)return {message:'请在一楼或二楼放置向上的楼梯。',focus:footprint(it)};
   const [w,d]=sizeOf(it);
   it.x=grid2(p.x-w/2)+w/2;it.z=grid2(p.z-d/2)+d/2;
   const dx=[0,-1,0,1][q],dz=[-1,0,1,0][q];
   for(const c of [...stairCells(it),{x:it.x+dx*3-1,z:it.z+dz*3-1,l}]){
    if(!cellAt(next,l,c.x,c.z))cells.push({...c,mat});
    if(!cellAt(next,l+1,c.x,c.z))cells.push({...c,l:l+1,mat})
   }
  }
  put(items,i=>i.id,it);
  focus=footprint(it);selection=id
 }else return {};
 return {next,selection,focus,message:validate(next).message}
}

;
// The builder owns the camera, sun and input. This miniature island is visual only.
function islet9(scene){
 'use strict';
 const {sin,cos,PI,hypot,max,min}=Math,turn=2*PI;
 const {plain,brushed,oak,luminous}=R8;
 const root=R8.group('双莓岛 · 营造沙盘',scene);
 const sand=0xffdda0,teak=0xb58156,husk=0x87543e,ivory=0xfff2d5,coral=0xe9664c,
       green=0x2e8066,seaGreen=0x397960,ink=0x325566,gold=0xd99f4b;
 const animated=[],time={value:0},materials=[];
 let seed=94423,disposed=false;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Rounded rectangle with a fine, non-periodic shoreline. Its inner ring
 // completely encloses [-12,12] × [-12,10]. Keep the entire worktop at y=0.
 function coast(x,z){
  const u=Math.abs(x)-10.15,v=Math.abs(z+1)-9.15;
  return hypot(max(u,0),max(v,0))+min(0,max(u,v))-3.3+
    .18*sin(.54*x+.14*z)+.15*cos(.84*z-.34*x)+.086*sin(1.38*x+.8*z)
 }
 const profile=[[-.16,0],[.12,-.022],[.348,-.07],[.58,-.098],[1.28,-.166],[1.723,-.236],[2.25,-.511]];
 function elevation(x,z){
  const d=coast(x,z);
  if(d<profile[0][0])return 0;
  for(let i=1;i<profile.length;i++){
   const [a,lo]=profile[i-1],[b,hi]=profile[i];
   if(d<=b)return lo+(hi-lo)*(d-a)/(b-a)
  }
  return -.511
 }
 const noise=`
  varying vec3 lotP;
  uniform float isletTime;
  float hashLot(vec2 c){
   vec3 q=fract(c.xyx*vec3(.113,.137,.092));
   q+=dot(q,q.zyx+17.23);
   return fract((q.x+q.y)*q.z);
  }
  float noiseLot(vec2 uv){
   vec2 c=floor(uv),a=fract(uv);a=a*a*(3.-2.*a);
   return mix(mix(hashLot(c),hashLot(c+vec2(1.,0.)),a.x),
              mix(hashLot(c+vec2(0.,1.)),hashLot(c+vec2(1.)),a.x),a.y);
  }
  float shoreLot(vec2 v){
   vec2 q=abs(v+vec2(0.,1.))-vec2(10.15,9.15);
   return length(max(q,0.))+min(max(q.x,q.y),0.)-3.3+
    .18*sin(.54*v.x+.14*v.y)+.15*cos(.84*v.y-.34*v.x)+.086*sin(1.38*v.x+.8*v.y);
  }`;
 function skin(name,body){
  const material=new T.MeshPhongMaterial({color:0xffffff,specular:0x101514,shininess:15,side:T.DoubleSide});
  material.name=name;
  material.customProgramCacheKey=()=>name+'-islet9';
  material.onBeforeCompile=shader=>{
   shader.uniforms.isletTime=time;
   shader.vertexShader='varying vec3 lotP;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n lotP=position;');
   shader.fragmentShader=noise+'\n'+shader.fragmentShader.replace('#include <color_fragment>',body)
  };
  materials.push(material);
  return material
 }
 const turf=skin('薄荷草坡与潮砂',`
  vec2 p9=lotP.xz;
  float salt9=noiseLot(p9*9.43),patch9=noiseLot(.83*p9);
  float d9=shoreLot(p9)+.16*(salt9-.5)+.23*(patch9-.5);
  vec3 lawn9=mix(vec3(.216,.484,.298),vec3(.284,.551,.316),patch9);
  lawn9=mix(lawn9,vec3(.15,.425,.253),.48*smoothstep(-2.1,.04,d9));
  vec3 sand9=mix(vec3(.862,.725,.479),vec3(.622,.484,.286),smoothstep(1.14,1.72,d9));
  sand9*=.964+.067*noiseLot(p9*2.72);
  diffuseColor.rgb=mix(lawn9,sand9,smoothstep(.04,.27,d9))*(.959+.082*salt9);
 `);
 const water=skin('浅滩 · 浪线',`
  vec2 p9=lotP.xz;
  float t9=isletTime;
  float d9=shoreLot(p9)-1.697;
  float swell9=noiseLot(p9*.47+vec2(-.052*t9,.09*t9));
  float chop9=noiseLot(p9*vec2(1.35,2.48)+vec2(.17*t9,.19*t9));
  float depth9=clamp((d9+1.55*(swell9-.5)+.31*chop9)/8.3,0.,1.);
  vec3 pool9=mix(vec3(.273,.752,.699),vec3(.055,.552,.598),smoothstep(0.,.37,depth9));
  pool9=mix(pool9,vec3(.037,.354,.489),smoothstep(.21,1.,depth9));
  float q9=d9+.25*(chop9-.47)+.08*sin(t9*1.23+4.6*swell9);
  float comb9=1.-smoothstep(.0,.105,abs(q9-.169));
  float tail9=1.-smoothstep(.0,.067,abs(q9-.657-.138*sin(.77*t9+2.53*swell9)));
  float foam9=clamp((1.-smoothstep(-.03,.25,q9))+.86*comb9+.57*tail9*smoothstep(.32,.72,swell9),0.,1.);
  vec2 streak9=p9*vec2(1.1,4.1);
  streak9.y+=.34*sin(2.6*p9.x+.76*t9)+.11*t9;
  float shimmer9=smoothstep(.79,.93,noiseLot(streak9))*smoothstep(.36,.9,chop9);
  pool9*=.92+.099*swell9+.083*chop9;
  diffuseColor.rgb=mix(pool9,vec3(.918,.986,.96),clamp(foam9+shimmer9*.72,0.,1.));
 `);
 const count=172,pts=[0,0,-1],index=[];
 for(let j=0;j<profile.length;j++){
  const [target,y]=profile[j];
  for(let i=0;i<count;i++){
   const a=i*turn/count,u=cos(a),v=sin(a);
   let low=0,high=25;
   for(let n=0;n<16;n++){
    const k=(low+high)/2;
    if(coast(u*k,v*k-1)<target)low=k;else high=k
   }
   pts.push(u*high,y,v*high-1);
   const r=1+j*count+i,s=1+j*count+(i+1)%count;
   if(j===0)index.push(0,s,r);
   else index.push(r-count,s-count,s,s,r,r-count)
  }
 }
 const beach=new T.BufferGeometry();
 beach.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 beach.setIndex(index);beach.computeVertexNormals();beach.computeBoundingSphere();
 R8.draw(root,beach,turf,'沙洲',false);
 const ocean=new T.PlaneGeometry(300,300);
 ocean.rotateX(-PI/2);ocean.translate(0,-.232,0);
 R8.draw(root,ocean,water,'薄荷海',false);
 const props=R8.group('岸边 · 椰林与栈桥',root);
 const m=R8.model(props,true);
 // Faceted oval pebbles and fruit, built in the same batch as the foliage.
 function pebble(b,x,y,z,w,h,d,col,n=7){
  function point(k,r,u){return [x+w*r*cos(k*turn/n),y+u*h,z+d*r*sin(k*turn/n)]}
  for(let i=0;i<n;i++){
   const a=point(i,.89,-.39),q=point(i+1,.89,-.39);
   const c=point(i,.947,.317),f=point(i+1,.947,.317);
   const g=point(i,.56,.855),j=point(i+1,.56,.855);
   b.face([x,y-h,z],a,q,q,col);b.face(a,c,f,q,col);
   b.face(c,g,j,f,col);b.face(g,[x,y+h,z],j,j,col)
  }
 }
 function clump(x,z,s){
  const y=elevation(x,z)-.034;
  for(let i=0;i<9;i++){
   const a=i*2.4+x,l=s*(.33+rand()*.5),r=s*(.218+rand()*.367),w=s*.096;
   const point=(v,h,b)=>[x+r*cos(a)*v+w*b*sin(a),y+h*l,z+r*sin(a)*v-w*b*cos(a)];
   const base=point(0,0,0),tip=point(1,1,0),rib=point(.41,.681,0);
   m.face(base,point(.52,.532,1),tip,rib,[0x7ea446,0x558944,0x7ba958][i%3]);
   m.face(base,rib,tip,point(.52,.532,-1),i%2?green:0x487640)
  }
 }
 function palm(x,z,h,dx,dz,s){
  const y=elevation(x,z)-.086;
  const base=t=>[x+dx*(.51*t+.49*t*t),y+h*t,z+dz*(1.39*t-.39*t*t)];
  for(let i=0;i<12;i++){
   const a=base(i/12),b=base((i+1)/12),r=s*(.184-.0062*i);
   m.pole(a,b,r,i%3===0?0xb28a5c:0xa1754c,oak,7);
   m.pole(base((i+.79)/12),b,r+.009,husk,oak,7)
  }
  const [cx,cy,cz]=base(1);
  for(let i=0;i<10;i++){
   const a=i*2.399+x,L=(1.56+.52*rand())*s*(i<7?1:.69),k=i<7?.86:.33;
   function leaf(t,j){
    const w=s*.242*j*Math.pow(sin(PI*t),.586);
    return [cx+L*t*cos(a)-w*sin(a),cy+s*((1.261+.071*i)*t-2.17*k*t*t-.142*Math.abs(j)),
      cz+L*t*sin(a)+w*cos(a)]
   }
   for(let j=0;j<7;j++){
    const u=j/7,v=(j+1)/7;
    for(const side of [-1,1]){
     const c=[0x4b9050,0x6fa747,0x397f57,0x599f60,0x70a14d][(i+(side<0?1:0))%5];
     m.face(leaf(u,0),leaf(u+.049,side*.883),leaf(v,side),leaf(v,0),c)
    }
   }
  }
  for(let i=0;i<3;i++){
   const a=turn*i/3;
   pebble(m,cx+.185*s*cos(a),cy-.136*s,cz+.185*s*sin(a),.139*s,.168*s,.139*s,i?0x967134:0xc09a46,6)
  }
  for(const k of [-1,1])clump(x+.383*k,z+.116,.79*s)
 }
 palm(-13.58,3.27,3.55,-.864,.252,1.02);
 palm(-13.67,5.212,2.418,-.384,.792,.69);
 palm(13.54,-5.79,3.306,1.073,-.338,.93);
 palm(-6.533,-13.56,3.63,-.399,-.883,.984);
 palm(7.074,-13.75,2.95,.602,-.661,.832);
 for(const [x,z,s] of [[-13.728,-7.37,1.11],[-13.48,2.41,.76],[-12.862,9.638,.85],
   [-8.6,-13.427,.76],[13.627,1.731,.952],[13.588,-6.845,.83],[12.476,11.303,.93],
   [7.862,-13.918,1.08],[-6.963,11.971,.616],[4.577,11.96,.61]]){
  for(let j=0;j<4;j++){
   const u=x+(.5-rand())*1.17,v=z+(.5-rand())*1.18,r=(.668-.105*j)*s;
   pebble(m,u,elevation(u,v),v,r,r*(.664+.35*rand()),r*.862,[0x9b9e93,0x7e968e,0xc4c5aa,0x919f99][j])
  }
  clump(x+.418,z+.344,s);
  clump(x-.38,z-.49,s*.773)
 }
 for(let i=0;i<56;i++){
  const a=turn*rand(),x=(13.09+rand()*1.108)*cos(a),z=-1+12.05*sin(a);
  if(Math.abs(x)<12.69&&z>-12.64&&z<10.6)continue;
  if(coast(x,z)>.67||coast(x,z)<-.783||Math.abs(x)<2)continue;
  clump(x,z,.24+rand()*.427)
 }
 // Small shells and five-pointed stars sit only on exposed tidal sand.
 for(let i=0;i<59;i++){
  const a=i*2.4,x=(14.014+rand()*.788)*cos(a),z=-1+(13.15+rand()*.722)*sin(a);
  const d=coast(x,z);
  if(d<.34||d>1.563)continue;
  const y=elevation(x,z)+.023;
  if(i%4)pebble(m,x,y,z,.096,.049,.072,i%2?ivory:sand,5);
  else for(let j=0;j<5;j++){
   const u=j*turn/5+a,point=(q,r)=>[x+r*cos(u+q),y,z+r*sin(u+q)];
   m.face([x,y+.041,z],point(-.62,.062),point(0,.196),point(.62,.062),coral)
  }
 }
 // Planked jetty. The first board stays clear of the lot's front edge.
 for(let i=0;i<22;i++){
  const z=10.308+.324*i,w=i<8?2.514:2.083;
  m.panel(0,.043,z,w,.076,.304,[0xd8ac76,0xc79562,0xcfa06e,0xe3b780][i%4],oak);
  for(const side of [-1,1])m.panel(.773*side,.083,z,.027,.008,.026,husk)
 }
 for(const side of [-1,1]){
  const x=1.154*side;
  m.panel(.764*side,-.073,13.886,.134,.158,7.316,husk,oak);
  for(let i=0;i<4;i++){
   const z=12.673+1.548*i;
   m.disc(x,.042,z,.114,1.159,teak,oak,10);
   m.disc(x,.521,z,.122,.136,sand,oak,10);
   m.disc(x,.636,z,.099,.03,husk,oak,10);
   if(i===3){
    m.disc(x,.754,z,.084,.205,ivory,luminous,10);
    m.disc(x,.865,z,.113,.045,ink,brushed,10)
   }
   if(i<3)m.pipe([[x,.514,z],[x,.348,z+.785],[x,.514,z+1.548]],.019,ivory,plain,5,8)
  }
 }
 // Distinct silhouettes seen from both the editor's orbit and walking camera.
 function floating(name,x,z,angle,model,amp){
  const hull=R8.group(name,root,x,-.232,z,angle),b=R8.model(hull,true);
  model(b);b.end();
  animated.push({hull,phase:rand()*turn,amp})
 }
 function skiff(b){
  const stations=[[-1.82,.012,.528],[-1.318,.467,.428],[-.369,.618,.387],
    [.647,.561,.384],[1.523,.354,.444],[1.695,.022,.468]];
  for(const k of [-1,1]){
   function hull(j,q){
    const [x,r,h]=stations[j];
    return [x,[ -.155,.171,h-.055,h ][q],k*r*[.65,.904,.983,1][q]]
   }
   for(let i=0;i<stations.length-1;i++){
    for(let j=0;j<3;j++)b.face(hull(i,j),hull(i,j+1),hull(i+1,j+1),hull(i+1,j),[seaGreen,ivory,teak][j]);
    const p=hull(i,3),q=hull(i+1,3);
    b.face(p,[p[0],p[1],0],[q[0],q[1],0],q,sand,oak)
   }
   b.pole([-.493,1.913,0],[.179,.405,k*.512],.016,ivory,plain,6)
  }
  b.panel(.553,.423,0,.754,.081,.623,teak,oak);
  b.panel(.553,.49,0,.51,.093,.376,ink);
  b.disc(-.493,1.727,0,.042,2.734,teak,oak,10);
  b.pole([-.493,.654,0],[1.293,.659,0],.032,husk,oak,7);
  // Curved canvas strips wrap the spar, with a narrow coral racing stripe.
  for(let j=0;j<2;j++){
   function sail(u,t){
    const l=j?-1.113:1.712;
    return [-.493+(j?-.063:.064)+u*l*(1-t),.704+t*(j?1.733:2.14),.391*sin(PI*u)*(1-t)]
   }
   for(let k=0;k<6;k++)for(let i=0;i<7;i++){
    const a=i/7,t=k/6;
    b.face(sail(a,t),sail(a+1/7,t),sail(a+1/7,t+1/6),sail(a,t+1/6),
      j?0x4d9687:(k===1||k===5?coral:ivory))
   }
  }
  b.face([-.493,2.869,0],[-.493,3.084,0],[.017,2.937,.051],[.017,2.937,.051],coral)
 }
 floating('礁外白帆',-11.95,-16.819,.369,skiff,.054);
 floating('泊舟',8.673,16.47,-.517,b=>{
  for(const k of [-1,1]){
   const p=(x,z,y)=>[x,y,k*z];
   const plan=[[-1.441,.018],[-.99,.423],[-.19,.546],[.981,.486],[1.331,.349]];
   for(let i=0;i<4;i++){
    const [x,z]=plan[i],[u,v]=plan[i+1];
    b.face(p(x,z*.7,-.118),p(x,z,.318),p(u,v,.318),p(u,v*.7,-.118),coral);
    b.pole(p(x,z,.318),p(u,v,.318),.029,ivory,plain,6);
    b.face(p(x,z*.825,.112),p(u,v*.825,.112),p(u,0,.112),p(x,0,.112),teak,oak)
   }
   b.panel(.512*k,.282,0,.288,.081,.932,sand,oak);
   b.pole([-.741,.326,k*.362],[.624,.38,k*.142],.027,husk,oak,6)
  }
  b.panel(1.295,.148,0,.058,.376,.69,coral)
 },.046);
 // A short catenary of markers beyond the swimming shore.
 const chain=[];
 for(let i=0;i<9;i++){
  const x=-13.151+1.046*i,z=12.541+.432*i+.863*sin(PI*i/8);
  chain.push([x,-.173,z]);
  floating('浮球',x,z,0,b=>{
   const c=i%2?ivory:coral;
   pebble(b,0,.082,0,.18,.195,.18,c,8);
   b.disc(0,.065,0,.182,.061,i%2?gold:ivory,plain,10)
  },.024)
 }
 m.pipe(chain,.019,ivory,plain,5,24);
 m.end();
 function update(t){
  if(disposed||!Number.isFinite(t))return;
  time.value=t;
  for(const {hull,phase,amp} of animated){
   hull.position.y=-.232+amp*sin(t*1.33+phase);
   hull.rotation.z=.042*sin(t*.85+phase);
   hull.rotation.x=.054*cos(t*1.124+phase)
  }
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  root.removeFromParent();
  root.traverse(o=>o.geometry?.dispose());
  for(const mat of materials)mat.dispose();
  root.clear();animated.length=materials.length=0
 }
 return {root,update,dispose}
}

;
// Offline storefront vignette. All navigation and animation live with this visitor.
function visitor9(scene,unit,plan,onSale,guest){
 'use strict';
 const {group,model,plain,shadedGlass}=R8;
 const {PI,cos,sin,abs,hypot,min,max}=Math;
 const none={route:false,update(){},dispose(){}};
 const wares=[],tills=[];
 const actions=new Map(unit.actions.map(a=>[a.id,a]));
 const normals=[[0,1],[1,0],[0,-1],[-1,0]];
 for(const it of plan.items){
  if(it.l!==0||!(it.type==='shelf'||it.type==='counter'))continue;
  const action=actions.get(it.id);
  if(action&&action.y<.43)(it.type==='shelf'?wares:tills).push({it,action})
 }
 if(!wares.length||!tills.length)return none;

 // Rasterize the ground once. Upper floors, glazed canopies and transoms do
 // not close a ground-level passage. Stairs are deliberately off this route.
 const step=.2,side=133,half=66,total=side*side;
 const grid=new Uint8Array(total),height=new Float32Array(total),barriers=[];
 const coord=k=>(k-half)*step,index=(x,z)=>Math.round(x/step+half)+side*Math.round(z/step+half);
 const point=id=>({x:coord(id%side),z:coord(Math.floor(id/side))});
 // Enter on the right side of the timber jetty, clear of the player's start.
 const start=index(.8,12.2);
 for(let id=0;id<total;id++){
  const x=coord(id%side),z=coord(Math.floor(id/side));
  if(abs(x)>12.6||z< -12.2||z>11.4&&abs(x)>1)grid[id]=1;
  if(abs(x)<1.19&&z>10.13)height[id]=.081
 }
 for(const [x,z,w,d,a,lo,hi,kind] of unit.boxes){
  if(lo>=2.04||hi<=.001)continue;
  const surface=kind==='slab'&&hi<=.428;
  const r=surface?.068:.328,angle=a*PI/180,c=cos(angle),s=sin(angle),u=w/2+r,v=d/2+r;
  const dx=abs(u*c)+abs(v*s),dz=abs(u*s)+abs(v*c);
  const first=k=>max(0,Math.ceil(k/step+half-1e-6)),last=k=>min(side-1,Math.floor(k/step+half+1e-6));
  const left=first(x-dx),right=last(x+dx),near=first(z-dz),far=last(z+dz);
  for(let i=left;i<=right;i++)for(let j=near;j<=far;j++){
   const m=coord(i)-x,n=coord(j)-z;
   if(abs(m*c-n*s)>u||abs(m*s+n*c)>v)continue;
   const id=i+j*side;
   if(surface)height[id]=max(height[id],hi);
   else grid[id]=1
  }
  if(!surface)barriers.push({x,z,u,v,c,s})
 }
 if(grid[start])return none;
 // Exact segment test in each obstacle's frame. It is also used to reject
 // interaction points on the wrong side of a partition or shop window.
 function clear(a,b,target=null){
  const dx=b.x-a.x,dz=b.z-a.z;
  for(const r of barriers){
   if(target&&abs(target.x-r.x)<.001&&abs(target.z-r.z)<.001)continue;
   const x=a.x-r.x,z=a.z-r.z;
   const u=x*r.c-z*r.s,v=x*r.s+z*r.c,p=dx*r.c-dz*r.s,q=dx*r.s+dz*r.c;
   if(abs(u+p*.5)>r.u+abs(p)*.5||abs(v+q*.5)>r.v+abs(q)*.5)continue;
   let lo=0,hi=1;
   if(abs(p)>1e-8){
    const t=-u/p,d=r.u/abs(p);lo=max(lo,t-d);hi=min(hi,t+d)
   }
   if(abs(q)>1e-8){
    const t=-v/q,d=r.v/abs(q);lo=max(lo,t-d);hi=min(hi,t+d)
   }
   if(lo<=hi)return false
  }
  return true
 }
 const parent=new Int32Array(total),queue=new Int32Array(total),distance=new Int32Array(total);
 function flood(first){
  parent.fill(-1);parent[first]=first;queue[0]=first;distance[first]=0;
  let n=1;
  function visit(i,j){
   if(grid[j]||parent[j]>=0)return;
   parent[j]=i;distance[j]=distance[i]+1;queue[n++]=j
  }
  for(let k=0;k<n;k++){
   const i=queue[k],col=i%side;
   if(i>=side)visit(i,i-side);
   if(col>0)visit(i,i-1);
   if(col+1<side)visit(i,i+1);
   if(i<total-side)visit(i,i+side)
  }
 }
 function choose(options){
  let best=null;
  for(const {it,action} of options){
   const [nx,nz]=normals[it.q&3];
   function test(x,z,penalty){
    const id=index(x,z);
    if(parent[id]<0)return;
    const score=distance[id]+penalty;
    if(best&&score>=best.score)return;
    if(clear(point(id),it,it))best={id,it,score}
   }
   test(action.x,action.z,0);
   const depth=it.type==='shelf'?.35:.5;
   for(const s of [0,.56,-.56])for(const d of [.56,.854]){
    test(it.x+nx*(depth+d)+nz*s,it.z+nz*(depth+d)-nx*s,5)
   }
  }
  return best
 }
 function path(id){
  const raw=[];
  while(true){
   raw.push(point(id));
   if(id===parent[id])break;
   id=parent[id]
  }
  raw.reverse();
  const points=[raw[0]];
  let length=0;
  for(let i=0;i<raw.length-1;){
   let j=raw.length-1;
   while(j>i&&!clear(raw[i],raw[j]))j--;
   if(j===i)return null;
   const a=raw[i],b=raw[j];
   length+=hypot(a.x-b.x,a.z-b.z);points.push(b);i=j
  }
  return {length,points}
 }
 flood(start);
 const shelf=choose(wares),counter=choose(tills);
 if(!shelf||!counter)return none;
 const enter=path(shelf.id),exit=path(counter.id);
 flood(shelf.id);
 const pay=path(counter.id);
 if(!enter||!pay||!exit)return none;
 exit.points.reverse();

 // A local +Z-forward rig, modelled in metres. Every joint is one small batch.
 const actor=group('双莓岛 · 到店游客',scene);
 if(unit.root&&unit.root.parent!==scene){
  scene.updateWorldMatrix(true,false);unit.root.updateWorldMatrix(true,false);
  actor.matrix.multiplyMatrices(scene.matrixWorld.clone().invert(),unit.root.matrixWorld);
  actor.matrixAutoUpdate=false
 }else if(unit.root){
  actor.position.copy(unit.root.position);actor.quaternion.copy(unit.root.quaternion);actor.scale.copy(unit.root.scale)
 }
 actor.visible=false;
 const rig=group('脚点',actor),body=group('步态',rig),head=group('观望',body,0,1.529,0);
 const shadow=model(rig,false);shadow.disc(0,.006,0,.266,.005,0x423426,shadedGlass,20);shadow.end();
 // Only the stand-alone preview uses the fallback model. In the live
 // street, parcels supplies a pooled, fully rigged actor and its own clothes.
 const limbs=[];let tote;
 if(!guest){
  const sand=0xffda8b,skin=0xd99063,hair=0x422d2b,sea=0x28535a,ivory=0xfff1d0;
  const red=0xe45b43,bag=0x508a80,ink=0x182f36,bronze=0x965330;
  const shirt=model(body,false),face=model(head,false);
  shirt.bulb(0,.892,0,.164,.16,.107,sea);
  shirt.bulb(0,1.113,0,.193,.284,.132,red);
  shirt.disc(0,1.373,0,.073,.144,skin,plain,10);
  shirt.panel(0,1.016,0,.339,.17,.216,red,plain,.046);
  for(let i=0;i<4;i++)shirt.bulb(0,1.047+i*.073,.129,.011,.011,.01,ivory);
  // Rolled canvas daypack, leather straps and a travel patch.
  shirt.panel(0,1.176,-.159,.316,.408,.154,bag,plain,.067);
  shirt.panel(0,1.096,-.236,.234,.149,.061,sand,plain,.024);
  shirt.pole([-.166,1.347,-.176],[.166,1.347,-.176],.054,ivory,plain,10);
  shirt.pole([0,1.211,-.254],[0,1.211,-.239],.047,red,plain,12);
  face.bulb(0,0,.011,.139,.173,.132,skin);
  face.bulb(0,.037,-.037,.154,.166,.121,hair);
  face.bulb(0,-.018,.143,.019,.022,.016,skin);
  face.panel(0,-.058,.137,.049,.009,.007,hair);
  face.panel(0,.027,.141,.141,.012,.014,ink);
  face.disc(0,.131,-.014,.274,.022,sand,plain,32);
  face.disc(0,.192,-.014,.161,.116,sand,plain,24);
  face.disc(0,.164,-.014,.165,.042,sea,plain,24);
  face.bulb(.148,.165,.069,.028,.029,.024,red);
  for(const s of [-1,1]){
   face.bulb(.139*s,-.018,-.002,.024,.036,.023,skin);
   face.bulb(.062*s,.017,.132,.06,.043,.017,ink);
   face.bulb(.062*s-.016,.027,.149,.018,.005,.004,ivory);
   shirt.pipe([[s*.117,1.025,.077],[s*.109,1.204,.115],[s*.125,1.342,.026],[s*.137,1.309,-.148]],.019,bronze,plain,6,10);
   shirt.panel(.098*s,1.3,.076,.105,.069,.034,ivory,plain,0,[0,0,-s*.54]);
   for(let j=0;j<3;j++)shirt.bulb(s*(.063+(j%2)*.031),1.03+.077*j,.121,.022,.03,.006,sand,plain,[0,0,.6*s]);
   const thigh=group('髋',body,.087*s,.843,0),leg=group('膝',thigh,0,-.391,0);
   const arm=group('肩',body,.198*s,1.285,0),hand=group('肘',arm,0,-.286,0);
   const a=model(thigh,false),b=model(leg,false),c=model(arm,false),d=model(hand,false);
   a.disc(0,-.131,0,.086,.263,sea,plain,12);a.disc(0,-.256,0,.087,.024,ivory,plain,12);
   a.disc(0,-.318,0,.066,.143,skin,plain,10);a.bulb(0,-.386,0,.062,.072,.066,skin);
   b.disc(0,-.187,0,.051,.373,skin,plain,10);
   b.bulb(0,-.133,-.009,.061,.131,.062,skin);
   b.disc(0,-.331,0,.054,.099,ivory,plain,10);
   b.bulb(0,-.391,.043,.066,.058,.123,ivory);
   b.panel(0,-.425,.039,.135,.03,.243,bronze,plain,.014);
   b.panel(0,-.376,.113,.126,.025,.061,bag);
   c.bulb(0,-.045,0,.076,.109,.085,red);
   c.disc(0,-.118,0,.076,.053,red,plain,12);
   c.disc(0,-.142,0,.077,.021,ivory,plain,12);
   c.disc(0,-.207,0,.049,.162,skin,plain,10);
   d.bulb(0,-.101,0,.046,.144,.044,skin);
   d.disc(0,-.192,0,.04,.094,skin,plain,10);
   d.bulb(0,-.269,0,.05,.069,.047,skin);
   d.disc(0,-.216,0,.043,.033,sea,plain,10);
   a.end();b.end();c.end();d.end();
   limbs.push({s,thigh,leg,arm,hand})
  }
  shirt.end();face.end();
  tote=group('选购提袋',limbs[0].hand,-.047,-.266,0);
  const paper=model(tote,false);
  paper.panel(0,-.24,0,.142,.267,.221,sand);
  paper.panel(-.072,-.24,0,.007,.128,.13,bag,plain,0,[.785,0,0]);
  paper.pipe([[0,-.129,-.067],[0,0,-.042],[0,0,.038],[0,-.124,.066]],.01,bronze,plain,6,8);paper.end();
 }
 // A typical visit reaches the till in about 15 s, then walks back to the street.
 const speed=max(1.52,min(2.16,(enter.length+pay.length+exit.length)/17));
 const inspect=max(2.34,15.16-(enter.length+pay.length)/speed-1.68);
 const phases=[
  {path:enter,duration:enter.length/speed},
  {item:shelf.it,duration:inspect},
  {path:pay,duration:pay.length/speed},
  {item:counter.it,duration:1.68},
  {path:exit,duration:exit.length/speed},
  {duration:.64}
 ];
 if(guest){
   body.visible=false;
   rig.add(guest.root);
   guest.root.visible=true
 }
 const first=point(start);
 let phase=0,clock=0,elapsed=0,pace=0,yaw=PI,dead=false;
 function locate(route,d){
  const pts=route.points;
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],x=b.x-a.x,z=b.z-a.z,len=hypot(x,z);
   if(d<=len){
    rig.position.x=a.x+x*d/len;rig.position.z=a.z+z*d/len;
    return Math.atan2(x,z)
   }
   d-=len
  }
  const end=pts[pts.length-1];rig.position.x=end.x;rig.position.z=end.z;return yaw
 }
 function pose(dt){
  const now=phases[phase],walk=!!now.path,look=now.item;
  actor.visible=phase!==5;
  const facing=walk?locate(now.path,speed*clock):look?Math.atan2(look.x-rig.position.x,look.z-rig.position.z):PI;
  yaw+=Math.atan2(sin(facing-yaw),cos(facing-yaw))*(1-Math.exp(-dt*13));
  rig.rotation.y=yaw;
  const y=height[index(rig.position.x,rig.position.z)];
  rig.position.y+=(y-rig.position.y)*(1-Math.exp(-dt*29));
  const stride=walk?min(1,clock*6,(now.duration-clock)*6):0;
  if(guest){
   guest.pose(elapsed,speed*stride,false,'',look?-.13:0,phase===3);return
  }
  const swing=sin(pace)*stride;
  const reach=look?sin(PI*clock/now.duration):0;
  body.position.y=.011+.026*stride*abs(sin(pace))+.004*sin(elapsed*3);
  body.rotation.z=swing*.028;body.rotation.y=swing*.064;
  head.rotation.y=look?.217*sin(clock*2):-.076*swing;head.rotation.x=.233*reach;
  tote.visible=phase>=2&&phase<=4;
  for(const {s,thigh,leg,arm,hand} of limbs){
   const knee=.53*max(0,-s*cos(pace))*stride;
   thigh.rotation.x=s*.46*swing-knee*.57;leg.rotation.x=knee;
   arm.rotation.z=s*.086;
   arm.rotation.x=-s*.363*swing-(s===1?reach*.891:.062);
   hand.rotation.x=-.196-(s===1?reach*.326:0);
   if(s===-1)tote.rotation.x=-arm.rotation.x-hand.rotation.x+.124*swing
  }
 }
 function update(dt,open){
  if(dead)return;
  if(!open){
   actor.visible=false;phase=clock=elapsed=pace=0;yaw=PI;
   rig.position.set(first.x,height[start],first.z);return
  }
  if(!Number.isFinite(dt)||dt<0)return;
  let left=dt;
  while(left>0){
   const state=phases[phase],take=min(left,state.duration-clock);
   left-=take;clock+=take;elapsed+=take;
   if(state.path)pace+=take*speed*4.72;
   pose(take);
   if(clock<state.duration)break;
   clock=0;phase=(phase+1)%phases.length;
   if(phase===4){onSale?.();if(dead)return}
  }
 }
 function dispose(){
  if(dead)return;
  dead=true;if(guest)guest.root.removeFromParent();actor.removeFromParent();
  actor.traverse(o=>{if(o.geometry)o.geometry.dispose()});actor.clear()
 }
 update(0,false);
 return {route:true,update,dispose,rig,actor}
}

;
// The studio has its own WebGL context. It never moves the live game camera.
function viewport(host){
 const r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 r.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
 const canvas=r.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','三维地块，拖动旋转，滚轮缩放');
 host.append(canvas);
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
 const world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,175),walker=new T.PerspectiveCamera(72,1,.05,180);
 const hemi=new T.HemisphereLight(0xfffaf4,0xe6d2bc,1.82),sun=new T.DirectionalLight(0xffedc9,2.45);
 sun.position.set(-14,28,16);sun.castShadow=true;
 sun.shadow.mapSize.set(1536,1536);
 Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.5,far:92});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.014;sun.shadow.bias=-.00018;
 world.background=new T.Color(0x92dcd6);world.fog=new T.FogExp2(0xb5e8e0,.003);
 world.add(hemi,sun,sun.target);
 const island=islet9(world),plots=new T.Group(),grid=new T.Group();
 world.add(plots,grid);
 const lines=[];
 for(let x=-12;x<=12;x+=2)lines.push(x,0,-12,x,0,10);
 for(let z=-12;z<=10;z+=2)lines.push(-12,0,z,12,0,z);
 const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.Float32BufferAttribute(lines,3));
 const lineMat=new T.LineBasicMaterial({color:0x315f58,transparent:true,opacity:.29,depthWrite:false});
 const net=new T.LineSegments(lineGeo,lineMat);grid.add(net);
 const frameGeo=new T.BufferGeometry().setFromPoints([new V(-12,.012,-12),new V(12,.012,-12),new V(12,.012,10),new V(-12,.012,10),new V(-12,.012,-12)]);
 const frameMat=new T.LineDashedMaterial({color:0xfff9d6,dashSize:.37,gapSize:.19,depthWrite:false});
 const perimeter=new T.Line(frameGeo,frameMat);perimeter.computeLineDistances();grid.add(perimeter);
 const box=new T.BoxGeometry(),fill=new T.MeshBasicMaterial({color:0x3eebac,transparent:true,opacity:.28,depthWrite:false,depthTest:false}),
       wire=new T.LineBasicMaterial({color:0xfff8c8,transparent:true,opacity:.94,depthTest:false});
 const cursor=new T.Group(),ghost=new T.Mesh(box,fill),border=new T.LineSegments(new T.EdgesGeometry(box),wire);
 ghost.renderOrder=90;border.renderOrder=92;cursor.add(ghost,border);world.add(cursor);cursor.visible=false;
 const ray=new T.Raycaster(),mouse=new T.Vector2(),aim=new V(0,0,-1),plane=new T.Plane(new V(0,1,0),0);
 let yaw=.31,tilt=.907,zoom=1,w=1,h=1,panel=0,level=0,walking=false,night=false;
 const thumbs=new Map();
 const sample=new T.Group(),guide=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.72,depthWrite:false});
 let sampleKey='',full=false,previousTilt=tilt;
 world.add(sample);
 function clearSample(){
  sample.traverse(mesh=>mesh.geometry?.dispose());sample.clear()
 }
 function ghostOf(type,tint){
  const id=type+'-'+tint;
  if(id===sampleKey)return;
  sampleKey=id;clearSample();
  const b=R8.model(sample,false);
  if(type.startsWith('room:')){
   const room=type.slice(5),bp=Patterns9.room(room,tint),{w,d}=Patterns9.rooms[room];
   for(const e of bp.edges)if(e.type!=='door'){
    const s=wallRect(e);b.panel(s.x-w/2,.415,s.z-d/2,s.w,.73,s.d,paint[e.mat])
   }
   for(const it of bp.items){
    const [a,c]=sizeOf(it);b.panel(it.x-w/2,.335,it.z-d/2,a,.54,c,it.tint)
   }
  }else if(type==='stairs'){
   for(let j=0;j<20;j++)b.panel(0,.18*j+.07,1.9-j*.2,1.83,.139,.19,tint)
  }else if(type==='lift')b.panel(0,.09,0,1.6,.18,1.6,tint);
  else Atelier9.draw(b,type,tint,{part:'base',stock:6});
  const d=type.startsWith('room:')?Patterns9.rooms[type.slice(5)].d:catalog[type].d;
  const z=type==='stairs'?-d*.5:d*.5,sign=type==='stairs'?-1:1;
  const tip=[0,.181,z+sign*.518];
  b.face([-.23,.181,z+sign*.08],[.23,.181,z+sign*.08],tip,tip,0xfffcbd);
  b.end();for(const o of sample.children){o.material=guide;o.renderOrder=89}
 }
 // Reuse unmodified V8 materials in the sandbox. In the full game, avoid
 // sampling the world's location-specific light probes on an editing island.
 const local=new Map();
 function materials(o){
  o.traverse(child=>{
   const m=child.material;
   if(!m?.userData?.islandLight||!m.vertexColors)return;
   if(!local.has(m)){const clone=m.clone();clone.userData.islandLight=false;local.set(m,clone)}
   child.material=local.get(m)
  })
 }
 materials(island.root);
 function position(){
  const canvasWidth=w-panel,area=Math.min(canvasWidth/33,h/29)*zoom;
  const dx=panel/2/area;camera.left=-w/2/area+dx;camera.right=w/2/area+dx;
  camera.top=h/2/area;camera.bottom=-h/2/area;
  aim.y=surface(level)+.52;
  camera.position.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(54).add(aim);
  camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  walker.aspect=w/h;walker.fov=w/h<1?86:70;walker.updateProjectionMatrix();
  host.parentNode.querySelector('.bcompass').style.transform='rotate('+(-yaw)+'rad)'
 }
 function resize(){
  w=Math.max(1,host.clientWidth);h=Math.max(1,host.clientHeight);
  const side=host.parentNode.querySelector('.bpanel');
  panel=side.offsetTop>=h?0:side.offsetWidth+15;
  if(side.offsetWidth>w*.72)panel=0;
  r.setSize(w,h,false);position()
 }
 function view(l,walk,showGrid,whole){
  level=l;walking=walk;
  if(whole!==full){if(whole){previousTilt=tilt;tilt=.441}else tilt=previousTilt;full=whole}
  grid.visible=showGrid&&!whole&&!walk;grid.position.y=surface(l)+.017;
  cursor.visible=sample.visible=false;r.shadowMap.needsUpdate=true;
  materials(plots);resize()
 }
 function project(x,z,l=level){
  const pt=new V(x,surface(l),z).project(camera),rect=canvas.getBoundingClientRect();
  return [rect.x+(pt.x+1)*rect.width/2,rect.y+(1-pt.y)*rect.height/2]
 }
 function xy(e){
  const rect=canvas.getBoundingClientRect();
  mouse.set((e.clientX-rect.x)*2/w-1,1-(e.clientY-rect.y)*2/h);
  ray.setFromCamera(mouse,camera);plane.constant=-surface(level);
  const p=ray.ray.intersectPlane(plane,new V());return p?{x:cap(p.x,-20,20),z:cap(p.z,-20,20)}:null
 }
 function pick(e,unit,bp){
  xy(e);
  const roots=bp.items.filter(i=>i.l===level).map(i=>unit.items.get(i.id)).filter(Boolean);
  const hits=ray.intersectObjects(roots,true);
  let item=hits[0]?.object;
  while(item&&!item.userData.itemId)item=item.parent;
  return item?.userData.itemId
 }
 function highlight(rect,invalid=false,height=.08,type='',tint,q=0){
  sample.visible=false;
  if(!rect){cursor.visible=false;return}
  if(own(catalog,type)||type.startsWith('room:')){
   ghostOf(type,tint);
   sample.visible=true;sample.position.set(rect.x,surface(level)+.033,rect.z);sample.rotation.y=q*Math.PI/2;
   guide.color.setHex(invalid?0xff6555:0xffffff)
  }
  cursor.visible=true;
  cursor.position.set(rect.x,surface(level)+.05+height*.5,rect.z);
  cursor.scale.set(rect.w+.025,height,rect.d+.025);
  fill.color.setHex(invalid?0xfc543c:0x4ce2ab);wire.color.setHex(invalid?0xff5035:0xfffedd)
 }
 function orbit(dx,dy){
  yaw-=dx*.009;tilt=cap(tilt+dy*.007,.13,Math.PI/2-.001);position()
 }
 function pan(dx,dy){
  const k=(camera.right-camera.left)/w;dx*=k;dy*=k/Math.sin(tilt);
  aim.x=cap(aim.x-dx*Math.cos(yaw)-dy*Math.sin(yaw),-15,15);
  aim.z=cap(aim.z+dx*Math.sin(yaw)-dy*Math.cos(yaw),-15,15);position()
 }
 function scale(mult){zoom=cap(zoom*mult,.62,4.7);position()}
 function sky(){
  night=!night;
  world.background.setHex(night?0x635078:0x92dcd6);
  world.fog.color.setHex(night?0xc68483:0xb5e8e0);
  sun.position.set(-14,night?6:28,16);sun.color.setHex(night?0xff9452:0xffedc9);
  hemi.color.setHex(night?0xbdaeff:0xfffaf4);hemi.intensity=night?.83:1.82;
  sun.intensity=night?1.77:2.45;r.shadowMap.needsUpdate=true;return night
 }
 function command(k){
  if(k==='fit'){tilt=.907;yaw=.31;zoom=1;aim.set(0,0,-1)}
  if(k==='plan')tilt=tilt>1.55?.907:Math.PI/2-.001;
  if(k==='left'||k==='right')yaw+=(k==='left'?-1:1)*Math.PI/4;
  if(k==='zoom'||k==='out')scale(k==='zoom'?1.22:1/1.22);
  position()
 }
 function thumbnail(key){
  if(thumbs.has(key))return thumbs.get(key);
  const sc=new T.Scene(),g=new T.Group(),m=R8.model(g,false);
  Atelier9.draw(m,key,defaultTint(key),{part:'base',stock:8,product:'jam'});
  if(['belt','lathe','vat'].includes(key))Atelier9.draw(m,key,defaultTint(key),{part:'moving',stock:8,product:'jam'});
  m.end();materials(g);
  const light=new T.DirectionalLight(0xffefd8,2.15);light.position.set(-3,6,4);
  sc.add(g,new T.HemisphereLight(0xffffff,0xe3d1bf,1.94),light);
  const a=1.52,eye=new T.OrthographicCamera(-a,a,1,-1,.01,72);
  const center=new T.Box3().setFromObject(g).getCenter(new V());
  eye.position.copy(center).add(new V(5,4.7,10));eye.lookAt(center);eye.updateMatrixWorld(true);
  const rect=new T.Box3().setFromObject(g).applyMatrix4(eye.matrixWorldInverse).getSize(new V());
  eye.zoom=1.95/Math.max(rect.y,rect.x/a,.1);eye.updateProjectionMatrix();
  const px=r.getPixelRatio(),W=Math.min(Math.round(w*px),184),H=Math.round(W/a);
  r.setClearColor(0xeff1e8);r.setViewport(0,0,W/px,H/px);r.render(sc,eye);
  const flat=document.createElement('canvas');flat.width=W;flat.height=H;
  flat.getContext('2d').drawImage(canvas,0,canvas.height-H,W,H,0,0,W,H);
  r.setViewport(0,0,w,h);
  const url=flat.toDataURL();thumbs.set(key,url);
  g.traverse(o=>o.geometry?.dispose());return url
 }
 function frame(t){
  island.update(t);
  r.render(world,walking?walker:camera)
 }
 function dispose(){
  island.dispose();clearSample();guide.dispose();
  for(const asset of [lineGeo,lineMat,frameGeo,frameMat,box,fill,border.geometry,wire,...local.values()])asset.dispose();
  thumbs.clear();r.dispose();r.forceContextLoss()
 }
 resize();
 return {canvas,plots,walker,world,resize,view,project,xy,pick,highlight,orbit,pan,scale,sky,command,thumbnail,frame,dispose}
}
function defaultTint(type){
 if(['plant','tree','farm','flowers'].includes(type))return 0x679562;
 if(['sofa','chair','media','shade','shelf','lathe'].includes(type))return 0x418779;
 if(['vat','counter','bed','belt'].includes(type))return 0xb9624e;
 return 0xd7ae7e
}

;
// Original line icons for the building tools.
const glyphs={
 exit:'M14 5V3H4v18h10v-2M10 12h11m-4-4 4 4-4 4',
 pen:'M4 20l4-1 12-12-4-4L4 15zM14 5l4 4',
 undo:'M8 4l-5 5 5 5M3 9h11a6 6 0 010 12h-3',
 redo:'M16 4l5 5-5 5m5-5H10a6 6 0 000 12h3',
 save:'M3 5v14q0 2 2 2h14q2 0 2-2V7l-4-4H5Q3 3 3 5zM7 3v6h9V3M7 21v-8h10v8',
 pick:'M4 3l15 9-7 1-3 7zM13 13l6 7',
 pan:'M12 2v20M9 5l3-3 3 3M9 19l3 3 3-3M2 12h20M5 9l-3 3 3 3m14-6 3 3-3 3',
 rotate:'M4 13a8 8 0 118 7M4 5v8h7',
 zoom:'M5 12h14M12 5v14',out:'M5 12h14',
 eye:'M2 12Q12-3 22 12 12 27 2 12zM9 12a3 3 0 106 0 3 3 0 10-6 0',
 walk:'M13 5a1.5 1.5 0 100-3 1.5 1.5 0 100 3M6 13l2-4 5-2 2 4 4 1m-6-5-2 7 4 3 1 5M11 14l-2 5-4 3',
 folder:'M3 18V5h7l2 3h9v10q0 2-2 2H5q-2 0-2-2zM4 11h16',
 help:'M2 12a10 10 0 1020 0 10 10 0 10-20 0M9 9a3 3 0 116 0c0 3-3 2-3 5m0 3v.2',
 erase:'M4 11l9-9 9 9-9 10H8l-6-6zM7 8l9 9M11 21h11',
 clone:'M8 8h13v13H8zM4 16H3V3h13v1',
 floor:'M2 11l10-6 10 6-10 6zM2 15l10 6 10-6M7 8l10 6m0-6L7 14',
 wall:'M4 6l16-3v15l-16 3zM4 11l16-3M4 16l16-3M9 5v5m6-1v5m-6 1v5',
 window:'M3 4h18v16H3zM3 12h18M12 4v16',
 glass:'M4 3h16v18H4zM12 3v18M7 10l2-2m6 8 2-2',
 door:'M3 21h18M5 20V3h14v17M5 3l10 3v14M12 13v-2',
 rail:'M3 5v15M21 5v15M3 8h18M3 17h18M9 8v9m6-9v9',
 stairs:'M2 21v-5h5v-5h5V6h5V2h5v19z',
 lift:'M4 3h16v18H4zM12 7v10M9 10l3-3 3 3m-6 4 3 3 3-3',
 removeWall:'M4 21V3h16v6M4 9h5m4 5 7 7m-7 0 7-7',
 removeFloor:'M12 17L2 11l10-6 10 6m-7 4 6 6m-6 0 6-6',
 grid:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
 home:'M2 11L12 3l10 8M5 9v12h14V9M10 21v-8h4v8',
 plan:'M3 3h18v18H3zM3 12h9V3m0 9v4m4-4h5',
 fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 sun:'M7 12a5 5 0 1010 0 5 5 0 10-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 close:'M5 5l14 14M19 5L5 19',tick:'M4 12l5 5L20 5'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(glyphs[k]||glyphs.home)+'"/></svg>';
const mark='<svg viewBox="0 0 48 40" aria-hidden="true"><path fill="#d86354" d="M3 15Q4 7 15 10Q27 7 29 15Q28 25 17 35Q13 38 8 30Q1 20 3 15"/><circle cx="33" cy="23" r="13" fill="#496dae"/><path fill="#2c467c" d="M29 15l3 2 4-2-1 4 3 3-4 .3-2 4-1-4-5-1 4-2"/><path fill="#438063" d="M16 10Q4 12 5 3Q12 2 16 10Q19 2 26 3Q24 12 16 10M32 10q0-9 10-8-1 9-10 8"/><path stroke="#ffddb0" stroke-width="2.2" d="M9 17l.5 1m6-3 .5 1m-3 7 .5 1m4 4 .5 1"/></svg>';
function btn(code,label='',sym='',cls='',tip=''){
 return '<button type="button" data-do="'+code+'" class="'+cls+'" title="'+(tip||label)+'" aria-label="'+(tip||label)+'">'+(sym?icon(sym):'')+(label?'<span>'+label+'</span>':'')+'</button>'
}
const ib=(k,title,sym=k,cls='')=>btn(k,'',sym,'icon '+cls,title);
const modes={template:'整屋方案',room:'拼房间',free:'自由建造'};
const presets={house:'海风小筑',shop:'临街小铺',factory:'果酱工坊',mixed:'楼上楼下',blank:'空白地块'};
const tools={floor:'铺地板',wall:'画墙',door:'门洞',window:'窗户',glass:'落地玻璃',rail:'栏杆',stairs:'楼梯',lift:'升降台',removeWall:'拆墙',removeFloor:'拆地板'};
const tabs=['结构','起居','厨卫','庭院','营业','生产'];
const safe=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const heading=(s,t='')=>'<div class="bh">'+s+'<small>'+t+'</small></div>';
const section=(kind,body)=>'<div class="bgrid '+kind+'">'+body+'</div>';
const sep='<i class="sep"></i>';
function diagram(bp){
 const cells=bp.cells.filter(c=>!c.l);
 if(!cells.length)return icon('zoom');
 const a=Math.min(...cells.map(c=>c.x)),b=Math.min(...cells.map(c=>c.z)),w=Math.max(...cells.map(c=>c.x))+2-a,d=Math.max(...cells.map(c=>c.z))+2-b;
 let g='<svg class="diagram" viewBox="'+[a-1,b-1,w+2,d+2].join(' ')+'" aria-hidden="true">';
 for(const c of cells)g+='<rect stroke="none" fill="'+['#e5c69b','#fffcf3','#bed3b6','#ebc7aa','#c7d2d5'][c.mat]+'" x="'+c.x+'" y="'+c.z+'" width="2.02" height="2.02"/>';
 for(const it of bp.items)if(!it.l&&catalog[it.type]){
  const [W,D]=sizeOf(it);
  g+='<rect x="'+(it.x-W/2)+'" y="'+(it.z-D/2)+'" width="'+W+'" height="'+D+'" fill="'+colorCode(it.tint)+'" rx=".2" stroke="#264841" stroke-width=".08"/>'
 }
 for(const e of bp.edges)if(!e.l&&e.type!=='door')g+='<path stroke="'+(['glass','window'].includes(e.type)?'#63b1b2':'#365c53')+'" stroke-width=".29" d="M'+e.x+' '+e.z+(e.axis==='x'?'h':'v')+'2"/>';
 return g+'</svg>'
}
function interface9(){
 return '<div class="bbar"><div class="bbrand">'+mark+'<span>双莓岛</span></div>'+sep+
  '<label class="btitle"><input aria-label="建筑名称" maxlength="16" spellcheck="false">'+icon('pen')+'</label><div class="bstat"></div><i class="grow"></i>'+
  '<div class="bedits">'+ib('undo','撤销 ⌘ Z')+ib('redo','重做 ⌘ ⇧ Z')+sep+
  ib('folder','我的蓝图')+ib('help','建造指南','help','fold')+sep+
  btn('walk','漫游','walk')+btn('save','保存设计','save','primary')+'</div>'+
  btn('back','返回设计','pen','bret primary')+ib('exit','退出设计','close')+'</div>'+
  '<div class="bstage"></div><div class="bfly btools">'+btn('pick','选择','pick')+btn('pan','平移','pan')+ib('rotate','旋转物品 R')+ib('erase','移除物品')+
  sep+ib('grid','显示网格')+btn('snap','0.5 m','','hidePhone','切换吸附间距')+'</div>'+
  '<div class="bfly bfloor">'+[1,2,3].map(n=>btn('level:'+(n-1),n+'F').replaceAll(/<\/?span>/g,'')).join('')+sep+ib('whole','完整外观','eye')+'</div>'+
  '<div class="bfly bcam">'+ib('left','向左旋转','rotate')+ib('right','向右旋转','rotate')+ib('plan','俯视平面')+sep+ib('out','缩小')+ib('zoom','放大')+ib('fit','视角复位')+ib('sun','切换昼夜')+'</div>'+
  '<div class="bcompass"><i>N</i><u></u></div><div class="bnotice"><span></span></div>'+
  '<aside class="bpanel"><div class="bmodes">'+Object.entries(modes).map(([k,name])=>btn('mode:'+k,name)).join('')+'</div><div class="bscroll"></div><div class="bsel"></div></aside>'+
  '<div class="bhelp" hidden><section class="bcard" role="dialog" aria-modal="true"></section></div>'+
  '<div class="bplay"></div><div class="bpad"><i></i><button data-walk="KeyW">↑</button><i></i><button data-walk="KeyA">←</button><button data-walk="KeyS">↓</button><button data-walk="KeyD">→</button></div>'
}

;
// Walk a draft before committing it. The optional standalone demo uses a
// separate save slot and cannot spend a player's balance in Citizen.
function playSession(scene,unit,plan,host,persist,notice,plot,openMenu,closeMenu){
 const displayBar=host.querySelector('.bplay'),eye=scene.walker,foot={x:0,z:11,y:0,yaw:0,pitch:0};
 const storage='twinberry.sandbox9.business',clock=()=>Date.now()/1000;
 const play={cash:240,berries:8,wood:4,jam:5,craft:2,stock:4,product:'jam',price:26,open:true,harvest:0,batch:null,energy:80,lit:true};
 if(persist)try{Object.assign(play,JSON.parse(localStorage.getItem(storage)||'{}'))}catch(_){}
 const sync=()=>{if(persist)try{localStorage.setItem(storage,JSON.stringify(play))}catch(_){}};
 const has=type=>plan.items.some(it=>it.type===type);
 let action=null,prior='',tick=0,dead=false;
 const name=id=>id==='jam'?'双莓果酱':'手作陶器';
 const display=()=>({blueprint:plan,product:play.batch?.item||play.product,stock:play.stock,price:play.price,lit:play.lit,batch:!!play.batch});
 const visitor=visitor9(scene.world,unit,plan,()=>{
  if(!play.open||!play.stock)return;
  play.stock--;play.cash+=play.price;sync();
  notice('游客带走了'+name(play.product)+' · 收入 '+play.price+' 岛币')
 });
 function status(){
  const left=play.batch?Math.max(0,Math.ceil(play.batch.until-clock())):0;
  const text=[persist?'试营':'试用',play.cash+' 岛币',play.stock+' 件在售',left?'加工 '+left+'s':''].filter(Boolean).join(' · ');
  const title=action?('E '+action.label):'E 经营';
  const fingerprint=text+title;
  if(prior===fingerprint)return;
  prior=fingerprint;
  displayBar.innerHTML='<small>'+text+'</small>'+btn('action',title,'','primary')+(action?btn('manage','经营'):'')+ib('reset','回到入口','home')
 }
 const solid=unit.boxes.map(([x,z,w,d,q,b,t,k])=>({x,z,w:(q%180?d:w)/2,d:(q%180?w:d)/2,b,t,k}));
 function touch(b,x,z){
  const u=Math.max(0,Math.abs(b.x-x)-b.w),v=Math.max(0,Math.abs(b.z-z)-b.d);return u*u+v*v<.266**2
 }
 function move(x,z){
  if(Math.abs(x)>12.68||z< -12.32||z>11.84)return;
  let y=0;
  for(const b of solid)if(b.t>y&&b.t<=foot.y+(b.k==='stair'?.269:b.k==='slab'?.428:.021)&&touch(b,x,z))y=b.t;
  for(const b of solid)if(y<b.t-.012&&y+1.822>b.b+.003&&!(b.k==='stair'&&y+.268>=b.t)&&touch(b,x,z))return;
  foot.x=x;foot.z=z;foot.y=y
 }
 function step(dt,keys,t){
  if(dead)return;
  const k=key=>Number(keys.has(key));
  foot.yaw+=(k('ArrowRight')-k('ArrowLeft'))*dt*2.12;
  foot.pitch=cap(foot.pitch+dt*(k('ArrowUp')-k('ArrowDown'))*1.6,-1.22,1.22);
  const f=k('KeyW')-k('KeyS'),s=k('KeyD')-k('KeyA'),n=Math.ceil(dt*79)||1;
  const a=foot.yaw,dist=dt*4.16/Math.max(1,Math.hypot(f,s))/n;
  for(let j=0;j<n&&(f||s);j++){
   move(foot.x+(Math.sin(a)*f+Math.cos(a)*s)*dist,foot.z);
   move(foot.x,foot.z+(Math.sin(a)*s-Math.cos(a)*f)*dist)
  }
  tick+=dt;eye.position.set(foot.x,eye.position.y+(foot.y+1.6-eye.position.y)*Math.min(1,dt*24),foot.z);
  eye.rotation.set(foot.pitch,-foot.yaw,0,'YXZ');
  action=null;let nearest=Infinity;
  for(const o of unit.actions){
   const d=Math.hypot(foot.x-o.x,foot.z-o.z);
   if(Math.abs(o.y-foot.y)<.83&&d<=o.range&&d<nearest){nearest=d;action=o}
  }
  if(play.batch&&clock()>=play.batch.until){
   const {item}=play.batch;play[item]+=3;play.batch=null;sync();
   notice(name(item)+'已完成 · 背包 +3')
  }
  visitor.update(dt,play.open&&play.stock>0&&!play.batch&&play.price<=42);
  unit.gates?.tick(dt,foot,null,visitor.actor?.visible?visitor.rig.position:null);
  unit.update(t,display());status()
 }
 function command(k){
  if(k==='reset'){Object.assign(foot,{x:0,z:11,y:0,yaw:0,pitch:0});return}
  if(k==='manage'||(k==='action'&&!action)){business();return}
  if(k!=='action'||!action)return;
  switch(action.key){
   case 'lift':{
    const stops=unit.actions.filter(o=>o.key==='lift').sort((a,b)=>a.y-b.y);
    if(stops.length<2)return notice('请在另一层放一座升降台。',true);
    const dest=stops[(stops.indexOf(action)+1)%stops.length];
    Object.assign(foot,{x:dest.x,y:dest.y,z:dest.z});notice('抵达 '+(Math.round((dest.y-.293)/3.6)+1)+'F');break
   }
   case 'harvest':
    if(clock()<play.harvest)return notice('果实还要 '+Math.ceil(play.harvest-clock())+' 秒成熟。',true);
    play.harvest=clock()+20;play.berries+=5;notice('采收了 5 份双莓鲜果');break;
   case 'cook':
    if(!play.berries)return notice('需要一份鲜果，请先采收或采购。',true);
    play.berries--;play.energy=100;notice('双莓早餐出炉 · 精力恢复至 100');break;
   case 'light':play.lit=!play.lit;notice(play.lit?'灯已打开':'灯已关闭');break;
   case 'rest':case 'sit':case 'bath':case 'swim':
    play.energy=Math.min(100,play.energy+16);
    notice(action.label+'片刻 · 精力 '+play.energy);break;
   default:business();return
  }
  sync()
 }
 function business(){
  const card=host.querySelector('.bcard');
  const order=(key,label)=>btn(key,label,'','small');
  function draw(note=''){
   const route=!has('counter')||!has('shelf')?'一层需要收银台与货架。':!visitor.route?'游客进不来，请留出连通入口、货架与柜台的过道。':play.price>42?'游客接受的最高单价为 42 岛币。':play.stock?(play.open?'营业中，游客可进店购买。':'已暂停营业。'):'请先上架商品。';
   const rows='<h3>'+(persist?'小岛试营业':'试运营 · 与正式账户分开')+'</h3><p>余额 '+play.cash+' 岛币　精力 '+play.energy+'<br>鲜果 '+play.berries+'　木料 '+play.wood+'　果酱 '+play.jam+'　陶器 '+play.craft+'</p>'+
    '<b>备料与加工</b><div class="bline">'+order('berry','鲜果 ×4 · 12 币')+order('wood','木料 ×2 · 16 币')+'</div>'+
    '<div class="bline">'+order('jam','铜釜 · 2 鲜果制果酱')+order('craft','车床 · 2 木料做手作')+'</div>'+
    '<p>'+(play.batch?'正在加工'+name(play.batch.item):'每批产出 3 件。加装输送带可缩短工时。')+'</p>'+
    '<b>'+name(play.product)+' · 在售 '+play.stock+' 件 · 单价 '+play.price+'</b>'+
    '<div class="bline">'+order('addjam','上架果酱')+order('addcraft','上架陶器')+order('off','全部下架')+'</div>'+
    '<div class="bline">'+order('less','降价 2')+order('more','提价 2')+order('open',play.open?'暂停营业':'开始营业')+'</div>'+
    '<p>'+route+'</p><strong>'+safe(note)+'</strong><footer>'+btn('dismiss','回到店里','tick','primary')+'</footer>';
   sessionMenu(rows,code=>{
    if(code==='dismiss')return;
    let reply='';
    if(code==='berry'||code==='wood'){
     const price=code==='wood'?16:12;
     if(play.cash<price)return draw('岛币不足');
     play.cash-=price;
     if(code==='wood')play.wood+=2;else play.berries+=4
    }else if(code==='jam'||code==='craft'){
     if(play.batch)return draw('请等待上一批完成。');
     const isJam=code==='jam';
     if(!has(isJam?'vat':'lathe'))return draw('请先在生产分类放置'+(isJam?'铜釜。':'车床。'));
     if(play[isJam?'berries':'wood']<2)return draw('原料不足，请先采购。');
     play[isJam?'berries':'wood']-=2;
     play.batch={item:code,until:clock()+(has('belt')?6:10)};reply='已经开工，走到机器旁查看进度。'
    }else if(code.startsWith('add')){
     const item=code.slice(3);
     if(!has('shelf'))return draw('请先在营业分类放置货架。');
     if(play.stock&&play.product!==item)return draw('先下架原有商品。');
     const n=Math.min(3,play[item],24-play.stock);
     if(n<=0)return draw(play.stock>=24?'货架已满。':'没有可上架的存货。');
     play[item]-=n;play.product=item;play.stock+=n
    }else if(code==='off'){play[play.product]+=play.stock;play.stock=0}
    else if(code==='open')play.open=!play.open;
    else if(code==='more'||code==='less')play.price=cap(play.price+(code==='more'?2:-2),2,80);
    sync();draw(reply)
   })
  }
  draw()
 }
 function sessionMenu(html,cb){
  openMenu(html,code=>{closeMenu();cb(code)})
 }
 eye.position.set(0,1.6,11);status();
 return {step,command,look(dx,dy){foot.yaw+=dx*.005;foot.pitch=cap(foot.pitch-dy*.005,-1.22,1.22)},display,dispose(){dead=true;visitor.dispose();sync();displayBar.replaceChildren()}}
}

;
let studio=null;
function edit(opts={}){
 if(studio)return studio;
 const plot=opts.plot||{},initial=opts.blueprint??plot.blueprint;
 const source=validate(initial).ok?initial:template(plot.kind,plot.style);
 let plan=copy(source),base=copy(plan),mode=opts.mode||(initial?'free':'template');
 let tab='结构',mat=cap(plot.style|0,0,2),tint=paint[2],tool='pick',selected='',q=0,l=0,snap=.5;
 let grid=true,whole=false,walk=false,busy=false,closed=false,down=null,draft=null,dialog=null,unit;
 let frameId,noticeTimer,prev=0,was=0,episode=null,playing=!!opts.playable;
 const undo=[],redo=[],pointers=new Map(),buttons=new Set();
 const box=document.createElement('section');
 box.id='b9';box.setAttribute('aria-label','双莓岛自由建造');box.innerHTML=interface9();
 const find=q=>box.querySelector(q),control=k=>find('[data-do="'+k+'"]');
 const field=find('input'),scroll=find('.bscroll'),selection=find('.bsel'),help=find('.bhelp'),card=find('.bcard');
 const stage=find('.bstage'),message=find('.bnotice span');
 const focusBefore=document.activeElement;
 document.exitPointerLock?.();document.body.append(box);
 let scene;
 try{scene=viewport(stage)}catch(err){box.remove();throw err}
 const {canvas}=scene;
 const savedKey='twinberry.design9.library'+(opts.residentKey&&opts.residentKey!=='guest'?'.'+opts.residentKey:'');
 const library=()=>{try{return (JSON.parse(localStorage.getItem(savedKey))||[]).filter(p=>validate(p).ok)}catch(_){return []}};
 const item=()=>plan.items.find(o=>o.id===selected);
 const walkData=()=>({blueprint:plan,stock:8,batch:false,product:'jam',lit:true,...episode?.display()});
 const activeTool=()=>!['pick','pan','erase'].includes(tool);
 const currentAction=()=>tool.startsWith('room:')?Patterns9.rooms[tool.slice(5)]?.name:catalog[tool]?.name||tools[tool];
 function hint(){
  if(walk)return 'WASD 移动 · 拖动画面转身 · E 互动';
  if(whole)return '拖动环看外观 · 点眼睛返回剖面';
  if(tool==='pick')return item()?'拖动物品移动 · R 旋转 · Delete 收回':'拖动空地旋转 · 滚轮缩放 · 点选家具';
  if(tool==='pan')return '拖动画面平移视角';
  if(tool==='erase')return '点选要移除的物品';
  if(tool==='stairs')return '梯箭头朝向高处 · R 转向 · 自动开洞';
  if(tool==='floor'||tool==='removeFloor')return '拖出矩形区域 · 每格 2 × 2 米';
  if(wallTypes.includes(tool)||tool==='removeWall')return '沿地板边拖画 · 同一段可直接替换';
  if(tool.startsWith('room:'))return '在空地上点按放置房间 · 可与相邻房间共墙';
  return '点按放置'+currentAction()+' · R 旋转'
 }
 function notice(text='',bad=false,duration=2450){
  clearTimeout(noticeTimer);
  message.textContent=text||hint();message.className=bad?'bad':text?'ok':'';
  if(text&&duration)noticeTimer=setTimeout(()=>notice(),duration)
 }
 function overlay(html,handler){
  buttons.clear();dialog=handler;card.innerHTML=html;help.hidden=false;
  card.querySelector('button')?.focus()
 }
 function hide(){help.hidden=true;card.replaceChildren();dialog=null;canvas.focus({preventScroll:true})}
 function ask(title,what,label,yes){
  overlay('<h3>'+title+'</h3><p>'+what+'</p><footer>'+btn('dismiss','返回')+btn('yes',label,'tick','primary')+'</footer>',code=>{
   hide();if(code==='yes')yes()
  })
 }
 function libraryView(){
  const saved=library();
  const list=saved.map((b,i)=>'<div class="file"><b>'+safe(b.name)+'</b><i class="grow"></i><small>'+b.cells.length*4+' m²</small>'+btn('load:'+i,'载入','','small')+ib('drop:'+i,'删除蓝图','close')+'</div>').join('');
  overlay('<h3>我的蓝图</h3><p>保存在此浏览器，可在其他地块复用。载入仅替换编辑草稿。</p>'+list+'<footer>'+btn('dismiss','返回')+btn('export','导出')+btn('import','导入')+btn('store','收藏当前','','primary')+'</footer>',code=>{
   const [cmd,n]=code.split(':');hide();
   if(cmd==='load')replace(saved[n]);
   if(cmd==='store'||cmd==='drop'){
    const put=()=>{
     try{localStorage.setItem(savedKey,JSON.stringify(saved));libraryView()}catch(_){notice('本机存储空间不足，可导出蓝图。',true)}
    };
    if(cmd==='store'){
     if(saved.length>=20)return notice('蓝图库已满，请先移除一份。',true);
     saved.unshift(copy(plan));put()
    }else ask('移除收藏','仅删除这份本机蓝图。','移除',()=>{saved.splice(+n,1);put()})
   }
   if(cmd==='export'){
    const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(plan)],{type:'application/json'}));
    link.download='双莓岛_'+plan.name+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
   }
   if(cmd==='import'){
    const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
    input.onchange=async()=>{
     try{
      const file=input.files[0];if(!file)return;
      if(file.size>65536)throw Error('蓝图超过 64 KB。');
      const design=JSON.parse(await file.text());
      if(!closed)replace(design)
     }catch(_){notice('请载入 64 KB 以内的双莓岛蓝图。',true)}
    };input.click()
   }
  })
 }
 function rebuild(){
  unit?.dispose();
  unit=Habitat9.make(scene.plots,walkData(),false,whole||walk?{}:{cut:l});
  scene.view(l,walk,grid,whole);scene.plots.updateMatrixWorld(true);
  if(item())scene.highlight(footprint(item()));
 }
 function commit(next,selectedId='',msg=''){
  const v=validate(next);if(!v.ok){notice(v.message,true);return false}
  if(!same(plan,next)){
   undo.push(plan);if(undo.length>60)undo.shift();redo.length=0;plan=next;
   selected=selectedId;rebuild();sync();notice(msg)
  }
  return true
 }
 function resetAction(){
  tool='pick';selected='';q=0;down=null;draft=null;scene.highlight();canvas.classList.remove('draw')
 }
 function replace(b){
  const v=validate(b);if(!v.ok)return notice(v.message,true);
  resetAction();l=0;whole=false;
  if(!same(plan,b))commit(copy(b),'','已载入 '+b.name+' · 可撤销');else{rebuild();sync()}
 }
 function history(reverse){
  const list=reverse?redo:undo;if(!list.length)return;
  (reverse?undo:redo).push(plan);plan=list.pop();resetAction();
  if(!plan.cells.some(c=>c.l===l))l=0;
  rebuild();sync();notice(reverse?'已重做':'已撤销')
 }
 function modify(changes){
  const it=item();if(!it)return;
  const next=copy(plan);
  if(changes)Object.assign(next.items.find(o=>o.id===it.id),changes);
  else next.items=next.items.filter(o=>o.id!==it.id);
  commit(next,changes?it.id:'',changes?'':'物品已移除 · 可以撤销')
 }
 function pick(id){
  resetAction();selected=id||'';
  if(item()){
   q=item().q;tint=item().tint;
   scene.highlight(footprint(item()))
  }
  sync();notice()
 }
 function turn(){
  if(item())modify({q:(item().q+1)%4});
  else if(own(catalog,tool)||tool.startsWith('room:')){
   q=(q+1)%4;sync();notice('已旋转至 '+q*90+'°')
  }else scene.command('right')
 }
 function choose(k){
  if(whole){whole=false;rebuild()}
  resetAction();tool=k;
  if(own(catalog,k))tint=defaultTint(k);
  canvas.classList.toggle('draw',activeTool());sync();notice()
 }
 function restoreFloor(){
  if(whole){whole=false;rebuild()}
 }
 function swatches(forItems=false){
  const n=forItems?8:5;
  return '<div class="bsw">'+paint.slice(0,n).map((p,i)=>'<button type="button" aria-label="'+(materialNames[i]||['向日葵','深海','玫瑰'][i-5])+'" title="'+(materialNames[i]||'自选配色')+'" data-do="'+(forItems?'tint:':'mat:')+i+'" style="--swatch:'+colorCode(p)+'" class="'+((forItems?(item()?.tint??tint)===p:mat===i)?'on':'')+'"></button>').join('')+'</div>'
 }
 function sync(keepScroll=true){
  const top=keepScroll?scroll.scrollTop:0;
  box.dataset.view=walk?'walk':whole?'full':'cut';
  field.value=plan.name;field.readOnly=walk;
  find('.bstat').textContent=plan.cells.length*4+' m²   ·   '+plan.items.length+' 件物品';
  control('undo').disabled=!undo.length;
  control('redo').disabled=!redo.length;
  control('save').disabled=busy;
  control('snap').querySelector('span').textContent=snap+' m';
  let html='';
  if(mode==='template'||mode==='room'){
   const roomMode=mode==='room',items=roomMode?Patterns9.rooms:presets;
   html=heading(roomMode?'按房间搭建':'选择起点',roomMode?'点地块放置':'可继续拆改')+
    section('',Object.keys(items).map(key=>{
     const b=roomMode?Patterns9.room(key,mat):Patterns9.template(key,mat);
     const label=roomMode?items[key].name:items[key];
     const area=roomMode?items[key].w+' × '+items[key].d+' m':key==='blank'?'从头设计':b.cells.length*4+' m²';
     return '<button data-do="'+(roomMode?'room:':'template:')+key+'">'+diagram(b)+'<span>'+label+'</span><small>'+area+'</small></button>'
    }).join(''))+heading('主材',materialNames[mat])+swatches()+
    '<p class="bnote">'+(roomMode?'房间能共用一面墙。选门洞，点共有墙即可打通。':'点方案替换当前草稿，可随时撤销。切到自由建造可逐件移动家具。')+'</p>'
  }else{
   html='<div class="bcats">'+tabs.map((k,i)=>btn('tab:'+i,k,'',k===tab?'on':'')).join('')+'</div>';
   if(tab==='结构'){
    html+=section('tools',Object.entries(tools).map(([k,name])=>btn('tool:'+k,name,k,k.startsWith('remove')?'danger':'')).join(''))+
    heading('地板与墙面',materialNames[mat])+swatches()+heading('屋顶','点眼睛查看外观')+
    '<div class="broof">'+Object.entries(roofTypes).map(([key,name])=>btn('roof:'+key,name,'',plan.roof===key?'on':'')).join('')+'</div>'+
    '<p class="bnote">先铺地板，再拖出墙线。门窗可直接覆盖墙段。楼梯占两格，自动铺上层平台。</p>'
   }else{
    html+=section('',Object.entries(catalog).filter(([,o])=>o.group===tab).map(([key,it])=>
     '<button data-do="tool:'+key+'"><img alt="" src="'+scene.thumbnail(key)+'"><span>'+it.name+'</span><small>'+it.w+' × '+it.d+' m</small></button>').join(''))+
     '<p class="bnote">选中后在地块上点按放置。按 R 转向，或选择已放下的家具拖动。</p>'
   }
  }
  scroll.innerHTML=html;scroll.scrollTop=top;
  const chosen=item(),current=chosen?.type||tool;
  if(tool.startsWith('room:')){
   selection.innerHTML='<div class="row"><b>'+currentAction()+' '+q*90+'°</b>'+btn('rotate','旋转','rotate')+btn('pick','完成','tick')+'</div>'
  }else if(own(catalog,current)){
   const label=catalog[current].name;
   selection.innerHTML=heading(label,(chosen?.q??q)*90+'° · '+(chosen?'已选中':'放置中'))+
    swatches(true)+'<div class="row">'+btn('rotate','旋转','rotate')+
    (chosen?btn('clone','复制','clone')+btn('delete','移除','erase','danger'):'')+btn('pick','完成','tick')+'</div>'
  }else selection.replaceChildren();
  const lit=new Set(['mode:'+mode,'level:'+l,'tool:'+tool,tool]);
  if(grid)lit.add('grid');if(whole)lit.add('whole');
  for(const el of box.querySelectorAll('[data-do]')){
   const cmd=el.dataset.do;
   if(/^(mat|tab|tint|roof):/.test(cmd))continue;
   el.classList.toggle('on',lit.has(cmd))
  }
 }
 function close(cancel=true){
  if(closed||busy)return;closed=true;
  clearTimeout(noticeTimer);cancelAnimationFrame(frameId);
  observer.disconnect();listeners.abort();episode?.dispose();unit?.dispose();scene.dispose();box.remove();studio=null;
  focusBefore?.focus?.({preventScroll:true});if(cancel)opts.onCancel?.()
 }
 function exit(){
  if(!same(plan,base))ask('退出设计？','尚未保存的改动将丢失。你也可以先将草稿收藏为本机蓝图。','放弃改动',()=>close());
  else close()
 }
 async function save(confirmed=false){
  if(busy||closed)return;
  if(!plan.cells.length&&!plan.items.length&&!plan.edges.length)return notice('空白草稿不会扣款。请先铺地或摆放物件。',true);
  if(opts.buildPrice&&!confirmed){
    return ask('确认建造？','在 '+safe(plot.id)+' 地块建造「'+safe(plan.name)+'」，将从钱包支付 '+Number(opts.buildPrice)+' 岛币。后续修改户型免费。','确认支付并建造',()=>save(true))
  }
  const v=validate(plan);
  if(!v.ok)return notice(v.message,true);
  busy=true;control('save').disabled=true;buttons.clear();notice('正在保存…',false,0);
  try{
   const result=await opts.onSave?.(copy(plan));
   if(result===false||result?.ok===false)throw Error(result?.message||'保存未成功，草稿仍在。');
   busy=false;
   if(opts.keepOpen){base=copy(plan);sync();notice('设计已保存')}
   else close(false)
  }catch(err){busy=false;control('save').disabled=false;notice(err?.message||'保存未成功，草稿仍在。',true,4800)}
 }
 function startWalk(){
  resetAction();walk=true;
  sync();rebuild();
  episode=playSession(scene,unit,plan,box,playing,notice,plot,overlay,hide);
  notice();canvas.focus({preventScroll:true})
 }
 function endWalk(){
  buttons.clear();episode?.dispose();episode=null;walk=false;whole=false;
  sync();rebuild();notice()
 }
 function command(code){
  if(busy||closed)return;
  if(dialog){dialog(code);return}
  const [cmd,k]=code.split(':');
  if(cmd==='exit'){if(walk)endWalk();else exit();return}
  if(walk){if(cmd==='back')endWalk();else episode?.command(cmd);return}
  switch(cmd){
   case 'mode':mode=k;resetAction();restoreFloor();sync(false);notice();break;
   case 'tab':tab=tabs[k];resetAction();restoreFloor();sync(false);notice();break;
   case 'tool':choose(k);break;
   case 'room':choose(code);break;
   case 'template':replace(Patterns9.template(k,mat));break;
   case 'level':resetAction();whole=false;l=+k;rebuild();sync();notice();break;
   case 'roof':commit({...plan,roof:k},selected,'屋顶已更新');break;
   case 'mat':mat=+k;sync();notice('已选 '+materialNames[mat]+' · 应用于接下来放置的构件');break;
   case 'tint':tint=paint[k];if(item())modify({tint});else sync();break;
   case 'undo':case 'redo':history(cmd==='redo');break;
   case 'pick':case 'pan':case 'erase':choose(cmd);break;
   case 'rotate':turn();break;
   case 'delete':modify(null);break;
   case 'clone':{
    const it=item();if(!it)break;choose(it.type);q=it.q;tint=it.tint;sync();break
   }
   case 'grid':grid=!grid;scene.view(l,false,grid,whole);sync();break;
   case 'whole':whole=!whole;resetAction();rebuild();sync();notice();break;
   case 'snap':snap=snap===.5?.25:snap===.25?1:.5;sync();notice('家具吸附间距 '+snap+' 米');break;
   case 'sun':notice(scene.sky()?'傍晚光线':'白昼光线');break;
   case 'walk':startWalk();break;
   case 'save':save();break;
   case 'folder':libraryView();break;
   case 'help':
    overlay('<h3>从一片空地开始</h3><p>先选整屋方案，或用房间拼出户型。自由建造里可拖出成片地板，再沿网格画墙，门窗可以直接替换墙段。</p><p>点选家具后拖动，按 R 旋转。右键或双指平移，滚轮或双指缩放。楼梯高端要留出一格平台。</p><p>点眼睛看完整外观，漫游时用 WASD 移动，拖动转身，E 互动。保存前可以收藏蓝图，随时载入。</p><footer>'+btn('dismiss','开始设计','tick','primary')+'</footer>',hide);break;
   default:scene.command(cmd)
  }
 }
 const listeners=new AbortController();
 function on(el,event,fn,opts={}){el.addEventListener(event,fn,{...opts,signal:listeners.signal})}
 on(field,'change',()=>{
  const name=Array.from(field.value.trim().replace(/[\x00-\x1f\x7f]/g,'')).slice(0,16).join('');
  if(name)commit({...plan,name},selected);field.value=plan.name
 });
 on(box,'click',e=>{
  e.stopPropagation();
  if(e.target===help){hide();return}
  const b=e.target.closest('[data-do]');if(b&&!b.disabled)command(b.dataset.do)
 });
 on(box,'contextmenu',e=>{if(e.target!==field)e.preventDefault()});
 const clear=()=>{buttons.clear();pointers.clear();down=null;draft=null};
 on(window,'blur',clear);
 for(const event of ['keydown','keyup'])on(window,event,e=>{
  e.stopImmediatePropagation();
  const code=e.code;
  if(event==='keyup'){buttons.delete(code);return}
  if(busy)return;
  if(e.target===field){
   if(code==='Escape')field.value=plan.name;
   if(code==='Enter'||code==='Escape')field.blur();
   return
  }
  if(code==='Tab'||((code==='Space'||code==='Enter')&&e.target.closest?.('button')))return;
  if(!/^(Key|Arrow|Digit[123]|Delete|Backspace|Escape|Space)/.test(code))return;
  if((e.ctrlKey||e.metaKey)&&code!=='KeyZ'&&code!=='KeyY')return;
  e.preventDefault();
  if(dialog){if(code==='Escape')hide();return}
  if(walk){
   if(code==='Escape')endWalk();
   else if(code==='KeyE'&&!e.repeat)episode?.command('action');
   else buttons.add(code);
   return
  }
  if(e.repeat)return;
  if(code==='Escape'){if(selected||tool!=='pick'||whole)choose('pick');else exit();return}
  if((e.ctrlKey||e.metaKey)&&(code==='KeyZ'||code==='KeyY'))history(e.shiftKey||code==='KeyY');
  else if(code==='KeyR')turn();
  else if(code==='Backspace'||code==='Delete')modify(null);
  else if(code==='KeyV')command('whole');
  else if(code.startsWith('Digit'))command('level:'+(Number(code.slice(-1))-1));
  else if(code==='KeyG')command('grid')
 },{capture:true});
 for(const pad of box.querySelectorAll('[data-walk]')){
  on(pad,'pointerdown',e=>{pad.setPointerCapture(e.pointerId);buttons.add(pad.dataset.walk)});
  for(const end of ['pointerup','pointercancel','lostpointercapture'])on(pad,end,()=>buttons.delete(pad.dataset.walk))
 }
 function preview(p){
  if(!p||whole||walk||busy)return;
  const move=down?.kind==='move'?item():null;
  if(!move&&!activeTool())return;
  if(move)p={x:p.x-down.at.x+move.x,z:p.z-down.at.z+move.z};
  draft=change(plan,move?.type||tool,p,down?.at||p,l,mat,move?.q??q,move?.tint??tint,move?.id,snap);
  scene.highlight(draft.focus,!!draft.message,wallTypes.includes(tool)?.45:.11,move?.type||tool,
   tool.startsWith('room:')?mat:move?.tint??tint,move?.q??q)
 }
 on(canvas,'pointerdown',e=>{
  if(dialog||busy)return;
  canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);
  if(pointers.size>1){down=null;draft=null;scene.highlight();return}
  const at=scene.xy(e);let kind='orbit',id=null;
  if(walk)kind='look';
  else if(e.button===2||tool==='pan'||e.shiftKey)kind='pan';
  else if(!whole&&activeTool())kind='draw';
  else if(!whole&&(id=scene.pick(e,unit,plan)))kind=tool==='erase'?'erase':'move';
  if(kind==='move')pick(id);
  down={at,kind,id,e,dragged:false};draft=null;
  if(kind==='draw')preview(at)
 });
 on(canvas,'pointermove',e=>{
  const prior=pointers.get(e.pointerId);
  if(!prior){if(!down&&activeTool()&&e.pointerType!=='touch')preview(scene.xy(e));return}
  pointers.set(e.pointerId,e);
  const dx=e.clientX-prior.clientX,dy=e.clientY-prior.clientY;
  if(pointers.size===2&&!walk){
   const other=[...pointers.values()].find(o=>o.pointerId!==e.pointerId);
   const dist=t=>Math.hypot(t.clientX-other.clientX,t.clientY-other.clientY);
   scene.scale(dist(e)/Math.max(dist(prior),2));scene.pan(dx/2,dy/2);return
  }
  if(!down||e.pointerId!==down.e.pointerId)return;
  if(Math.hypot(e.clientX-down.e.clientX,e.clientY-down.e.clientY)>4)down.dragged=true;
  if(!down.dragged)return;
  if(down.kind==='look')episode?.look(dx,dy);
  if(down.kind==='pan')scene.pan(dx,dy);
  if(down.kind==='orbit')scene.orbit(dx,dy);
  if(down.kind==='draw'||down.kind==='move')preview(scene.xy(e))
 });
 on(canvas,'pointerup',e=>{
  pointers.delete(e.pointerId);
  if(!down||e.pointerId!==down.e.pointerId)return;
  const {id,kind,dragged}=down;
  if(kind==='draw'||kind==='move'&&dragged){
   preview(scene.xy(e));const op=draft;
   down=null;draft=null;scene.highlight();
   if(op?.message){notice(op.message,true);if(item())scene.highlight(footprint(item()));return}
   if(op?.next){
    if(op.selection)resetAction();
    commit(op.next,op.selection);
    if(item())scene.highlight(footprint(item()))
   }
  }else{
   down=null;
   if(kind==='erase'){const d=copy(plan);d.items=d.items.filter(o=>o.id!==id);commit(d,'','已移除 · 可以撤销')}
   if(kind==='orbit'&&!dragged&&selected)pick(null)
  }
 });
 on(canvas,'pointercancel',()=>{clear();scene.highlight()});
 on(canvas,'pointerleave',()=>{if(!down&&!selected)scene.highlight()});
 on(canvas,'wheel',e=>{
  e.preventDefault();e.stopPropagation();if(!walk)scene.scale(Math.exp(-cap(e.deltaY,-130,130)*.0018))
 },{passive:false});
 const observer=new ResizeObserver(scene.resize);observer.observe(stage);
 function render(now){
  if(closed)return;
  frameId=requestAnimationFrame(render);
  if(now-was<1000/(walk||down?60:30)||document.hidden)return;
  const t=now*.001,dt=Math.min(.073,t-prev);prev=t;was=now;
  if(walk)episode.step(dt,buttons,t);
  else unit.update(t);
  scene.frame(t)
 }
 studio={close:()=>close(),getBlueprint:()=>copy(plan),project:scene.project};
 try{sync(false);rebuild();notice();canvas.focus({preventScroll:true});frameId=requestAnimationFrame(render)}
 catch(e){close();throw e}
 return studio
}

return {make,edit,validate,template,visitor:visitor9,get active(){return studio!==null}}
})();
