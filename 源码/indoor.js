// Six individually accessible suites, plus a shared kitchen, darkroom and public arcade.
const Retreat=(()=>{
 R8.seed(54);
 const {group,model,ipe,oak,wool,brushed,plain,luminous,softGlass,shadedGlass,travertine,frameMat,plaque,floor,action,visibility,smooth:S,lerp:L}=R8;
 const {warm,cove,smoke,copper,blue,stone,lightOak,plate,cup,book,decor,drape}=Haven;
 const {x:X,face:front,level}=Ridge.lodge;
 const building=group('云瀑山居'),shell=model(group('退台外墙',building)),rooms=[],access=[];
 const names=['林梢西居','林梢东居','观瀑西居','观瀑东居','远海西居','远海东居'],gold=0xc48949;
 const trims=[0x446458,0x305f52,0xa95d42,0x2d5361,0x96604b,0x31526d];
 const scenes=['日常','看瀑','睡眠','柔光'];
 const YH=4.811;
 let publicTray=null,publicMeal=0,chosen=clamp(Trips.book.home|0,0,5),visit=null;
 const defaults=()=>({light:0,shade:false,meal:0,played:0,share:false});
 const home8=Trips.book;
 function stampCard(which){chosen=which;home8.home=which;Trips.store();Trips.finish('lodge')}
 function edging(x,z,w,d,y){
   shell.panel(x,y,z,w,.114,d,0x8a6c4d,brushed,.029);
   shell.panel(x,y-.063,z,w-.041,.021,d-.021,cove,luminous)
 }
 function wall(x,z,w,d,y,h,tone,material=stone){
   shell.panel(x,y+h*.5,z,w,h,d,tone,material,.018);
   bodyAt(x,z,w,d,y-.02,y+h,'wall')
 }
 function vertical(x,y,z,c=0x4b4a43,h=YH){
   shell.panel(x,y+h*.5,z,.078,h,.087,c,brushed,.013)
 }
 function slab(x,z,w,d,y,c=0xd7c9ad){
   shell.panel(x,y-.211,z,w,.401,d,c,travertine,.068);
   shell.panel(x,y-.032,z,w-.048,.061,d-.048,0xf2e8d6,stone);
   floor(x,z,w,d,y,.411)
 }
 function glazed(x,z,w,d,y,h=YH,angle=0){
   shell.panel(x, y+h/2,z,w,h,d,0xaccdcf,softGlass);
   bodyAt(x,z,w,d,y-.018,y+h,'glass',angle)
 }
 function jamb(x,y,z,w,h,d,c=0x78614a,m=oak){
    shell.panel(x,y,z,w,h,d,c,m,.015)
 }
 function curtainsAndSoffit(o,room){
   const {x,y,z,id,side}=room;
   // Curtain tracks are hidden above the slot. The side faces overlook different terrain.
   room.drapes=[drape(o,-4.32,.026,-.325,4.369,4.591,0,1),drape(o,4.32,.026,-.325,4.369,4.591,0,-1),
     drape(o,side*4.219,.025,-6.021,5.842,4.591,-PI/2,1)];
   for(let k of [-1,1]){
     vertical(x+k*4.4,y,z);vertical(x+k*1.879,y,z,0x9f967b);
     jamb(x,y+(k>0?4.69:.054),z,8.85,k>0?.21:.1,.149,smoke,brushed);
     jamb(x+side*4.427,y+(k>0?4.69:.054),z-3.12,.138,k>0?.18:.11,6.28,smoke,brushed)
   }
   vertical(x+side*4.441,y,z-2.427);
   glazed(x,z,8.79,.045,y);
   glazed(x+side*4.436,z-3.104,.042,6.171,y);
   const ceiling=group('卧室线灯',o),m=model(ceiling,false);
   shell.panel(x,y+4.662,z-4.217,8.728,.144,7.934,0xeee4d3,plain,.056);
   m.panel(0,4.576,-.638,8.303,.047,.07,cove,luminous);
   m.panel(-3.679,4.589,-4.652,.042,.036,7.212,cove,luminous);
   m.panel(.423,4.588,-4.458,.045,.03,6.475,cove,luminous);
   for(let i=0;i<6;i++){
     let x=-2.64+.095*i;
     m.panel(x,4.588,-6.215,.03,.022,1.416,smoke,brushed)
   }
   for(let k of [-1,1])for(let n=0;n<4;n++){
    const u=k*2.888,v=-1.33-n*1.91;
    m.disc(u,4.576,v,.086,.044,0x594b3d,brushed,14);
    m.disc(u,4.546,v,.059,.015,cove,luminous,14);
   }
   m.end();room.lit=ceiling
 }
 function suite04(m,o,r){
   const {x,y,z}=r,cx=-2.231,cz=-3.20;
   // Rear of the lounge is a full-height limestone return with a recessed
   // bronze shadow gap. Pantry and wardrobe remain accessible at its side.
   m.panel(cx,2.312,-4.961,4.284,4.623,.169,0xc9ac8e,stone,.033);
   m.panel(cx,3.135,-4.764,4.278,2.946,.327,0xeeeadf,stone,.047);
   m.panel(cx,.731,-4.779,4.276,1.453,.239,0xdbc298,oak,.038);
   m.panel(cx,1.019,-4.629,3.144,.791,.163,0xdcccb7,wool,.071);
   m.panel(cx,1.652,-4.753,4.179,.043,.315,0x755334,brushed,.016);
   m.panel(cx,1.621,-4.662,4.121,.031,.091,0xffdc95,luminous);
   m.panel(cx,4.593,-4.421,4.179,.052,.094,0xffe4ac,luminous);
   m.panel(cx,.717,-4.461,4.173,.086,.474,0xd6b288,oak,.031);
   bodyAt(x+cx,z-4.817,4.298,.414,y,y+4.73,'wall');
   for(let k of [-1,1]){
    let u=cx+1.788*k;
    m.panel(u,.367,-4.19,.687,.717,.984,0xc6a47d,oak,.06);
    m.panel(u,.702,-4.151,.713,.081,1.012,0xe6d6bf,travertine,.026);
    m.panel(u,.426,-3.683,.57,.017,.017,0x614933,brushed);
    m.panel(u,.568,-3.671,.099,.012,.019,copper,brushed);
    bodyAt(x+u,z-4.19,.715,1.02,y,y+.74,'seat');
    if(k>0){
     m.bulb(u,.857,-4.219,.117,.136,.115,0x816947,travertine);
     m.disc(u,.976,-4.219,.063,.083,0x916e48,travertine,28);
     m.hoop(u,1.018,-4.219,.061,.005,0xc8a462,brushed,'y',26);
     for(let j=0;j<5;j++){
       let a=TAU*j/5,tip=[u+.163*cos(a),1.265+.174*sin(j*2.384),-4.21+.093*sin(a)];
       m.pipe([[u,.98,-4.219],[u+.032*cos(a),1.114,-4.203],tip],.0065,0x5d6739,plain,4,7);
       for(let f=0;f<5;f++)m.bulb(tip[0]+.026*cos(f*1.257),tip[1],tip[2]+.029*sin(f*1.257),.022,.016,.016,0xfff3c5)
     }
    }else{
     book(m,u,.754,-4.211,.368,.287,0x5d7a6e,.047,.043);
     cup(m,u+.032,.758,-3.94,0xe8d0a9)
    }
   }
   Haven.blueprints(o,-.551,1.994,-4.591,0,4);
   m.panel(cx,.127,cz,2.786,.158,2.982,0x4e3c31,oak,.069);
   m.panel(cx,.224,cz,2.784,.036,2.935,cove,luminous,.012);
   m.panel(cx,.294,cz,2.917,.149,2.989,0xa7845f,oak,.046);
   m.panel(cx,.534,cz,2.719,.368,2.814,0xf1e8d8,wool,.121);
   m.panel(cx,.706,cz,2.677,.102,2.796,0xfff3de,wool,.064);
   bodyAt(x+cx,z+cz,2.924,3.021,y,y+.838,'seat');
   shifted(x+cx,y,z+cz,0,()=>{
     const f=furnishings;
     f.rug(0,.015,.298,3.894,4.119,'#b69a70');
     f.duvet(0,.809,.324,2.837,2.386,.431,'#fffbef');
     f.shawl(0,.874,.667,2.972,.997,'#b39468',.51);
     for(let k of [-1,1]){
       f.cube(.641*k,1.061,-1.096,1.191,.731,.282,'#fff7e9',.119,1,-.21,.004,.051*k);
       f.cube(.659*k,.981,-.897,1.146,.549,.302,'#eddac4',.109,1,-.42,.028,.035*k);
       f.cube(.781*k,1.042,-.657,.705,.477,.247,k>0?'#30485e':'#e6d8bb',.093,1,-.083,-.112*k,-.042*k)
     }
   })
 }
 function traySelection(parent,x,y,z,side){
   const g=group('厨房出品',parent,x,y,z),options=[];
   for(let j=0;j<6;j++){
     const part=group(['手煎松饼','烤厚吐司','草莓与薄荷','蓝莓与柠檬','玫瑰红茶','桂花乌龙'][j],g),m=model(part,false);
     if(j===0){
       for(let h=0;h<3;h++){
        let H=.046+h*.033;
        m.disc(0,H,0,.113,.032,h%2?0xd19c56:0xe9b271,plain,32);
        m.disc(0,H+.016,0,.102,.004,0xab6629,oak,32);
        m.hoop(0,H+.001,0,.112,.003,0xd07f3c,plain,'y',36)
       }
       m.bulb(.017,.136,.009,.084,.008,.076,0xba5c21,brushed);
       m.panel(.051,.148,-.028,.051,.017,.063,0xffdd8d,plain,.005,[0,.371,0])
     }else if(j===1){
       for(let k=0;k<2;k++){
        m.panel(.011,.055+.05*k,0,.174,.049,.176,0xba6e35,ipe,.012,[0,.464-.642*k,0]);
        m.panel(.011,.079+.05*k,0,.158,.008,.162,0xf6cf92,oak,.004,[0,.464-.642*k,0]);
        m.bulb(.003,.139,.008,.062,.004,.059,0xbd5128,brushed);
        for(let u of [-1,0,1])m.panel(.02+u*.034,.136,.009,.005,.004,.12,0x995127,oak,0,[0,-.22,0])
       }
     }else if(j===2){
       for(let i=0;i<3;i++){
        const a=i*2.093+.713,px=.057*sin(a),pz=.049*cos(a);
        m.bulb(px,.164,pz,.031,.035,.03,i===1?0xbd3126:0xd83626,plain,[.291,i,.013]);
        for(let k=0;k<8;k++){
         const angle=k*TAU/8;
         m.bulb(px+.029*sin(angle),.17+.009*sin(k*1.348),pz+.028*cos(angle),.0014,.0021,.0016,0xffdb9b,plain)
        }
        for(let k=0;k<4;k++)m.bulb(px+.017*sin(k*1.57),.194,pz+.016*cos(k*1.57),.008,.003,.014,0x59762e,plain,[.157*k,.941*k,.211])
       }
     }else if(j===3){
       for(let i=0;i<12;i++){
        const a=i*2.4,d=.083*sqrt(i/12),u=d*cos(a),v=d*sin(a);
        m.bulb(u,.155,v,.018,.018,.018,0x2c3960);
        m.hoop(u,.171,v,.005,.0017,0x161b2d,plain,'y',11)
       }
       for(let i of [-1,1])m.bulb(.034*i,.173,.013,.038,.004,.012,0x668c3d,plain,[.121,.581*i,-.21*i])
     }else{
      const u=.276*side;
      cup(m,u,0,-.114,j===4?0x923c29:0x164659,j===4?0x7f3114:0xd89b3c);
      for(let i=0;i<6;i++)m.bulb(u+.036*sin(2.1*i),.119,-.114+.025*cos(3.713*i),.006,.002,.004,j===4?0xdf694c:0xffd357)
     }
     options.push(part);m.end()
   }
   g.visible=false;g.userData.serve=meal=>{
     g.visible=!!meal;
     for(let i=0;i<options.length;i++)options[i].visible=!!meal&&((meal-1)>>(i>>1)&1)===(i&1)
   };
   return g
 }

 function linens(m,o,r){
  const {x,y,z,id,side}=r;
  const cx=-side*2.524,cz=-2.974,heading=side*PI/2;
  const make=(a,h,d,w,g,k,c,mat=plain,round=.024)=>m.panel(side*a,h,d,w,g,k,c,mat,round);
  // A recessed, softly lit platform with independent duvets, pillow piping and throw.
  if(id===3)suite04(m,o,r);
  else{
  make(-2.51,.115,cz,2.46,.205,2.481,0x634631,oak);
  make(-2.51,.214,cz,2.749,.043,2.703,cove,luminous);
  make(-2.51,.29,cz,2.962,.145,2.914,0xaf8c65,oak,.044);
  make(-2.51,.493,cz,2.677,.322,2.593,warm,wool,.114);
  make(-2.51,.699,cz,2.663,.17,2.597,0xfffdf7,wool,.082);
  bodyAt(x+cx,z+cz,2.912,2.856,y,y+.82,'seat');
  make(-4.171,1.318,cz,.316,2.549,5.246,0xe6d5bc,plain,.098);
  make(-3.963,.657,cz,.156,1.013,5.17,0xc1a384,oak,.042);
  make(-3.964,1.23,cz,.118,.052,5.142,cove,luminous,.016);
  make(-3.978,1.32,cz,.197,.107,5.183,0xb69b76,oak);
  make(-3.918,1.49,cz,.027,.31,2.869,0xe5d8c0,plain);
  shifted(x+cx,y,z+cz,heading/rad,()=>{
    const f=furnishings;
    f.rug(0,.014,.277,3.88,4.102,id<2?'#c5c6a5':'#c5b6a4');
    f.duvet(0,.802,.314,2.783,2.31,.433,'#fffcf2');
    f.shawl(0,.858,.635,2.934,.986,id%3===0?'#cba97d':id%3===1?'#a9b1a0':'#b8a58e',.492);
    for(let dir of [-1,1]){
      f.cube(.642*dir,.99,-1.142,1.139,.673,.285,'#fff6e3',.118,1,-.233,.057*dir);
      f.cube(.536*dir,.931,-.87,1.019,.486,.329,dir<0?'#e5caa5':'#faf2df',.138,1,-.24,-dir*.077);
      f.cube(.784*dir,.966,-.627,.53,.488,.226,dir>0?trims[id]:'#bb9c71',.103,1,-.393,.14*dir,-dir*.054)
    }
  });
  for(let k of [-1,1]){
    let W=-3.45*side,d=cz+k*1.847;
    m.panel(W,.456,d,.834,.302,.621,lightOak,oak,.068);
    m.panel(W,.614,d,.851,.056,.659,warm,travertine,.026);
    m.panel(W+.42*side,.447,d,.036,.043,.18,copper,brushed,.016);
    bodyAt(x+W,z+d,.871,.694,y+.038,y+.664,'seat');
    m.disc(W-.119*side,.72,d,.095,.12,copper,brushed);
    m.pole([W-.12*side,.75,d],[W-.12*side,.966,d],.016,0x382d23,brushed);
    m.bulb(W-.12*side,.985,d,.175,.201,.175,0xffebbc,luminous);
    if(k===1)book(m,W+.139*side,.674,d,.145,.217,blue,.21);
    else cup(m,W+.139*side,.65,d-.038,copper)
  }
  Haven.blueprints(o,-3.88*side,1.728,-4.991,heading,id+1);
  }
  make(3.578,.222,-2.351,1.082,.414,3.93,0xc4aa84,oak,.096);
  make(3.578,.49,-2.351,1.097,.213,3.87,0xe9decb,wool,.104);
  make(4.021,.849,-2.351,.209,.902,3.858,0xf6ede0,wool,.097);
  bodyAt(x+3.555*side,z-2.351,1.106,3.93,y,y+.614,'seat');
  for(let k of [-1,1])shifted(x+3.766*side,y,z-2.352+1.19*k,-90*side,()=>furnishings.cube(0,.865,0,.643,.619,.21,k===1?blue:trims[id],.112,1,-.182,.085*k,.043*k));
  const u=side*2.474,v=-2.29;
  m.disc(u,.297,v,.212,.588,copper,brushed);m.disc(u,.585,v,.479,.089,0xf0d8b2,travertine);
  m.hoop(u,.569,v,.468,.021,gold);
  cup(m,u+.174,.635,v+.072,0xaa4c34);cup(m,u-.165,.633,v-.106,blue);
  book(m,u+.023,.636,v+.254,.247,.145,0xab4734,.235,.026);
  bodyAt(x+u,z+v,.961,.939,y,y+.72,'seat');
  // The live photo wall is UV-mapped at furniture scale.
  make(2.855,1.749,-5.389,1.941,1.166,.083,copper,brushed);
  decor(o,side*2.855,1.748,-5.342,1.86,1.078);
  make(2.85,.852,-5.212,2.501,.112,.397,0xc2a275,oak);
  make(2.85,.783,-5.071,2.457,.021,.043,cove,luminous,.009);
  bodyAt(x+2.85*side,z-5.211,2.48,.412,y+.686,y+.931,'seat')
 }
 function kitchen(m,o,r){
  const {id,side,x,y,z}=r;
  const cube=(u,Y,v,w,h,d,c,mat=oak,rd=.015)=>m.panel(side*u,Y,v,w,h,d,c,mat,rd);
  // Compact pantry: slatted doors, metal pulls, recessed sink and induction rings.
  cube(-3.815,.479,-6.998,.947,.948,2.523,lightOak);
  cube(-3.749,.967,-7.015,1.134,.097,2.638,0xe9dfce,stone,.041);
  bodyAt(x-side*3.74,z-7.014,1.17,2.672,y,y+1.134,'seat');
  cube(-4.142,1.599,-7.015,.131,1.257,2.586,0xf4e9d4,travertine);
  cube(-3.969,2.464,-7.019,.666,.982,2.63,0xd3b788,oak,.037);
  cube(-3.756,1.958,-7.019,.088,.043,2.583,cove,luminous);
  for(let k=0;k<=4;k++){
    let a=-8.297+.638*k;
    cube(-3.312,.471,a,.023,.87,.009,smoke,plain,.002);
    cube(-3.638,2.427,a,.015,.941,.012,smoke,plain,.001);
    if(k<4)cube(-3.279,.781,a+.36,.055,.026,.276,copper,brushed)
  }
  cube(-3.714,1.017,-7.598,.516,.021,.76,0x474c47,brushed);
  cube(-3.714,1.029,-7.598,.419,.014,.681,0x1a2c2b,brushed);
  m.pipe([[-4.03*side,1.016,-7.47],[-4.03*side,1.292,-7.47],[-3.88*side,1.409,-7.47],[-3.77*side,1.315,-7.47]],.022,0xc39b61,brushed);
  cube(-3.727,1.024,-6.354,.746,.021,.907,0x292f2e,brushed);
  for(let t of [-1,1])m.hoop(-3.72*side,1.042,-6.351+t*.211,.151,.008,0x9b9382,brushed);
  m.pole([-3.463*side,.355,-5.986],[-2.475*side,.907,-6.093],.021,copper,brushed);
  cube(-2.624,.936,-6.372,1.229,.079,.936,0xdac3a3,oak,.038);
  bodyAt(x-2.625*side,z-6.372,1.236,.96,y+.422,y+.983,'seat');
  plate(m,-2.582*side,.98,-6.43,0xd4b27d);
  r.dish=traySelection(o,-2.582*side,.981,-6.43,side);
  // Sliding closet at the entrance, hand basin, rain shower and blue glass.
  cube(-1.936,1.472,-8.071,2.518,2.904,.582,0xc4a987,oak,.037);
  bodyAt(x-1.936*side,z-8.071,2.527,.586,y,y+2.93);
  for(let k=0;k<32;k++)cube(-3.157+k*.078,1.45,-7.781,.032,2.81,.043,0xac8c63);
  for(let k of [-1,1])cube(-1.934+k*.113,1.313,-7.729,.024,.452,.033,0x664b2f,brushed);
  cube(2.956,2.36,-5.515,2.91,4.731,.135,0xcfc4b3,travertine);
  bodyAt(x+side*2.96,z-5.515,2.952,.156,y,y+4.82);
  cube(1.539,1.51,-6.128,.062,3.022,1.238,0x70a8a4,shadedGlass);
  bodyAt(x+1.534*side,z-6.126,.104,1.237,y,y+3.04,'glass');
  cube(1.547,1.351,-6.731,.057,2.714,.059,copper,brushed);
  cube(3.995,1.488,-7.334,.09,2.434,1.339,0xd0bb94,travertine);
  cube(3.758,.678,-7.66,.811,.374,1.114,0xab8157,oak);
  m.bulb(3.608*side,.887,-7.659,.292,.132,.383,warm);
  m.bulb(3.607*side,.957,-7.652,.245,.064,.333,0xd2d1ba);
  cube(3.925,1.72,-7.642,.016,1.176,.957,0x547176,brushed);
  for(let k of [-1,1])cube(3.911,1.704,-7.647+.513*k,.036,1.194,.023,cove,luminous);
  bodyAt(x+3.775*side,z-7.614,1.112,1.396,y,y+1.138,'seat');
  m.pole([2.941*side,2.412,-5.691],[2.941*side,2.412,-6.19],.026,0x987654,brushed);
  m.disc(2.937*side,2.382,-6.187,.192,.041,copper,brushed,24);
  for(let j=0;j<6;j++)cube(2.254,1.147+j*.111,-5.703,.771,.084,.231,0xe9ded0,wool,.035)
 }
 function one(i,side){
   const y=level(i),z=front(i),x=X+4.5*side,id=[1,2,4].indexOf(i)*2+(side===1?1:0);
   const parent=group(names[id],building,x,y,z);const m=model(parent);
   const r={id,i,x,z,y,side,parent,slot:'r'+id,config:{...defaults(),...home8.flats[id]},lastInvite:0,touched:0};
   rooms.push(r);
   const rear=z-8.539;
   // Wall set back from a shared internal gallery. Centre opening leads to
   // the kitchenette, dry bathroom and bed. An occupied suite can be locked.
   for(let k of [-1,1])wall(x+2.69*k,rear,3.46,.197,y,YH,0xd6c3a4,oak);
   wall(x+side*4.426,z-7.33,.193,2.372,y,YH,warm,stone);
   for(let k of [-1,1])jamb(x+.978*k,y+1.57,rear,.091,3.193,.326,copper,brushed);
   shell.panel(x,y+3.961,rear,2.009,1.799,.203,0xe5d7bc,oak);
   bodyAt(x,rear,1.953,.209,y+3.043,y+4.82,'ceiling');
   const slide=group('电子门',parent,0,0,-8.594),door=model(slide,false);
   door.panel(0,1.522,0,1.936,3.065,.09,0x9b7d56,oak,.021);
   door.panel(-.84,1.418,-.067,.046,.774,.06,0xccab6d,brushed,.016);
   for(let i=0;i<3;i++)door.panel(.077+i*.056,1.492,-.053,.021,2.972,.021,0x694434);
   door.end();r.door=slide;
   block(x,rear,1.949,.152,0,y,y+3.058,'room-door');r.lock=bounds.at(-1);r.doorTime=0;
   plaque(parent,-1.989,1.683,-8.674,'0'+(id+1)+'　'+names[id],'CLOUDFALL     SUITE',1.247,PI);
   curtainsAndSoffit(parent,r);linens(m,parent,r);kitchen(m,parent,r);
   m.end();visibility(parent,x,y+2,z-3.23,98);
   const card=new T.Group();parent.add(card);
   // Lamp-night mode projects the constellation onto the sleeping alcove.
   const stars=R8.canvasTexture(512,384,(p,w,h)=>{
    const gradient=p.createRadialGradient(245,190,32,258,177,258);
    gradient.addColorStop(0,'#536882b8');gradient.addColorStop(.68,'#283b5466');gradient.addColorStop(1,'#1b293500');p.fillStyle=gradient;p.fillRect(0,0,w,h);
    for(let i=0;i<167;i++){const px=26+R8.rnd(0,460),py=32+R8.rnd(0,309);p.globalAlpha=R8.rnd(.19,.94);p.fillStyle=whiteTone();p.beginPath();p.arc(px,py,R8.rnd(.39,2.115),0,TAU);p.fill()}
    function whiteTone(){return '#fff2cd'}
    p.globalAlpha=.87;p.beginPath();p.strokeStyle='#8ee0ff';p.lineWidth=1.5;
    for(let [a,b] of [[123,189],[176,106],[207,182],[320,219],[395,113]]){
     p.lineTo(a,b);p.stroke();p.beginPath();p.arc(a,b,5.79,0,TAU);p.fill();p.beginPath();p.moveTo(a,b)
    }
   });
   const bedLook=id===3?1.792:side*1.49;
   const proj=R8.printOn(parent,stars,id===3?-.643:-1.425*side,4.462,id===3?-2.704:-3.15,3.176,2.185,-bedLook,true,PI/2);
   r.proj=proj;r.baseStars=stars;proj.visible=false;
   r.near=()=>abs(P.y-y)<1.49&&abs(P.x-x)<4.537&&P.z<z+.17&&P.z>z-8.56;
   r.ownerLoc=id===3?{x:x-3.54,y,z:z-.692,yaw:.935,pitch:-.083}:
     side===1?{x:x+.29,y,z:z-1.324,yaw:1.217,pitch:-.056}:
     {x:x-.13*side,y,z:z-4.434,yaw:PI+side*.204,pitch:-.132};
   action(x,y,z-4.169,6.63,()=>names[id]+' · 房间控制',()=>controls(id),r.near,-.62);
   action(x,y,rear-.758,2.23,()=>names[id]+' · 入住',()=>enter(id),()=>abs(P.y-y)<1.38&&P.z<rear+.15,.56)
 }
 function common(i){
   const y=level(i),z=front(i),kitchenSpace=i===0;
   const o=group(kitchenSpace?'山居餐厨':'影像工作室',building,X,y,z),m=model(o);
   for(let side of [-1,1]){
    glazed(X+side*8.842,z-4.031,.05,7.97,y);
    wall(X+side*8.826,z-9.764,.171,3.514,y,YH,0xc4865d,ipe);
    jamb(X+side*8.819,y+2.33,z,.138,4.684,.188,smoke,brushed);
    for(let j=0;j<2;j++){
      let a=side*(5.174+2.707*j);
      m.panel(a,.249,-2.22,2.012,.475,.946,0xe7d6ba,wool,.098);
      m.panel(a,.752,-1.812,2.023,.856,.259,0xd4bd98,wool,.118);
      m.panel(a,.742,-3.872,1.962,.091,.969,lightOak,oak,.041);
      m.panel(a,.363,-3.872,.425,.688,.414,copper,brushed,.092);
      for(let h of [-1,1]){plate(m,a+h*.52,.792,-3.86,warm);cup(m,a+h*.521+.349,.797,-3.62,side===1?blue:0xae4d32)}
      bodyAt(X+a,z-2.17,2.068,.973,y,y+.979,'seat');
      bodyAt(X+a,z-3.85,1.994,.984,y,y+.823,'seat');
      m.pole([a,4.736,-3.88],[a,2.892,-3.88],.0085,copper,brushed);
      m.bulb(a,2.867,-3.88,.316,.268,.316,0xffdda0,luminous);
      m.hoop(a,3.011,-3.88,.318,.036,copper);
    }
   }
   glazed(X,z,17.627,.046,y);
   for(let i=-2;i<=2;i++)vertical(X+i*3.34,y,z);
   m.panel(0,.578,-6.36,6.236,1.126,1.331,0x9c6947,oak,.09);
   m.panel(0,1.159,-6.36,6.5,.129,1.62,warm,stone,.057);
   m.panel(0,.954,-5.651,6.09,.058,.046,cove,luminous);
   bodyAt(X,z-6.36,6.49,1.622,y,y+1.21,'seat');
   for(let i=-4;i<=4;i++){
    m.pole([i*.67,.3,-5.679],[i*.67,1.127,-5.682],.021,copper,brushed);
    if(kitchenSpace){
     const k=i*.622;
     plate(m,k,1.237,-6.207,0xf6d8a9);
     if(i===0)publicTray=traySelection(o,0,1.238,-6.207,1);
     else for(let j=0;j<3;j++)m.bulb(k+sin(j*2.1)*.067,1.321,-6.21+cos(j*2.1)*.061,.076,.063,.072,[0x9f3923,0xf1ae4d,0x779827][Math.abs(i+j)%3])
    }else book(m,i*.64,1.232,-6.36,.508,.633,i%2?blue:0xb0643f,i*.08,.062)
   }
   for(let k of [-1,1])decor(o,3.573*k,2.326,-10.726,3.62,2.063);
   plaque(o,0,2.76,-10.691,kitchenSpace?'山居餐厨':'影像工作室',kitchenSpace?'TABLE   /   14 M':'PHOTOGRAPHY   /   32 M',2.4);
   m.end();
   action(X,y,z-4.32,3.481,kitchenSpace?'做双莓早餐':'翻看纪念册',kitchenSpace?()=>breakfast(chosen,true):Trips.album,()=>abs(P.y-y)<1.756);
   visibility(o,X,y+2,z-4.6,104)
 }
 for(let i=0;i<6;i++){
   const y=level(i),z=front(i);
   const depth=11.233;
   slab(X,z-5.18,18.432,depth,y);
   // Dark reveals, thin bronze trims, raised planters and a planted roof.
   shell.panel(X,y-.448,z+.226,18.423,.486,.61,0x60442c,ipe,.047);
   shell.panel(X,y-.276,z+.549,18.318,.096,.053,gold,brushed);
   shell.panel(X,y+4.943,z-5.348,18.79,.313,depth+.681,0xd6c2a8,travertine,.062);
   bodyAt(X,z-5.348,18.79,depth+.68,y+4.75,y+5.12,'ceiling');
   if(i===5)wall(X+2.567,z-10.968,12.91,.237,y,4.841,warm,stone);
   else wall(X,z-10.968,18.049,.237,y,4.841,warm,stone);
   if(i!==5){
    shell.panel(X,y+5.366,z-.961,18.45,.479,3.827,0x76624d,frameMat,.05);
    shell.panel(X,y+5.679,z-.886,18.406,.214,3.683,0x4f5e36,ipe,.044);
    shell.panel(X,y+4.737,z+.316,18.32,.052,.045,cove,luminous);
    for(let k=0;k<35;k++){
     let u=-8.721+k*.507;
     wildStone.grow(X+u,y+5.66,z+R8.rnd(-.73,.012),R8.rnd(.448,.859),k,1.08,k%3,.854);
     if(k%2===1)nursery.fern(X+u,y+5.721,z+.024,R8.rnd(.463,.801),k,k%4)
    }
   }
   if([1,2,4].includes(i)){
    wall(X,z-4.24,.148,8.66,y,YH,0xdac9af);
    for(let k of [-1,1]){
     wall(X+k*8.988,z-9.401,.176,3.189,y,YH,0xac8964,ipe);one(i,k)
    }
   }else if(i!==5)common(i);
   if(i!==5){
     plaque(building,X,y+2.017,z-10.714,'升降梯   '+(i+1)+' F','RIDGE  /  +'+y+' M',1.65);
     action(X,y,z-9.63,2.23,'选择其他楼层',lift,()=>abs(P.y-y)<1.91,.37);
     for(let k of [-1,1])jamb(X+k*.85,y+1.486,z-10.788,.105,3.057,.12,copper,brushed);
     jamb(X,y+1.488,z-10.851,1.667,2.968,.071,0x8b8478,brushed)
   }
   for(let k of [-1,1]){
     const u=X+k*9.126;
     if(i<5){
      shell.panel(u,y+2.361,z-.011,.292,4.886,.642,0x5f4129,ipe,.056);
      shell.panel(u,y+2.348,z+.339,.058,4.242,.026,0xffe3a3,luminous);
      if(k<0){
        shell.panel(u-.257,y-.263,z-4.931,.421,.471,10.332,0x78604b,ipe,.053);
        shell.panel(u-.461,y-.217,z-4.936,.053,.081,10.293,gold,brushed);
        for(let l=0;l<14;l++){
          const v=z-.319-6.631*l/14;
          shell.panel(u-.033,y+4.195,v,.464,1.187,.052,0x916c52,ipe,.016,[0,.151,.217])
        }
      }
      else wildStone.grow(u+.031,y-.213,z+.366,.722,1,1,0,.941)
     }
   }
 }
 // A stone porch marks the residential core. Guests enter through a different threshold.
 const threshold=-29.204;
 slab(X,-28.128,8.202,5.62,2);
 wall(X,-31.308,18.104,.766,1.47,12.29,0x4c4840,frameMat);
 for(let j of [-1,1]){
   for(let i=0;i<7;i++){
     let x=X+j*R8.rnd(3.5,8.801),z=R8.rnd(-32.25,-30.09);
     wildStone.stone(x,R8.rnd(3.61,7.83),z,R8.rnd(1.11,2.55),R8.rnd(4.28,7.64),R8.rnd(1.186,2.07),R8.rnd(-.18,.23),-.031,R8.rnd(-.138,.326),i%2?'bank0':'wall0',.691,true)
   }
   shell.panel(X+j*2.296,4.74,-29.953,.389,5.513,2.463,0x847052,brushed,.05);
   shell.panel(X+j*1.996,4.35,-30.328,.075,4.671,.064,cove,luminous);
   shell.panel(X+j*.939,3.937,-30.706,1.864,3.895,.161,0x716557,brushed,.02);
   for(let i=0;i<7;i++){
     const x=X+j*(2.58+i*1.079);wildStone.crown(x,10.88+R8.rnd(-1.16,1.101),-29.91,1.32,1.537)
   }
   bodyAt(X+j*2.296,-29.953,.42,2.45,1.69,7.37);
 }
 shell.panel(X,7.431,-29.961,6.447,.433,3.397,0x80644b,ipe,.091);
 plaque(building,X,6.662,-29.609,'云瀑山居','THE CASCADE   /   RESIDENCES',3.224);
 bodyAt(X,-30.712,4.297,.25,1.87,7.59);
 Trips.point('lodge','云瀑山居',X,2,-27.66,0,.071);
 action(X,2,threshold,3.59,'刷卡 · 进入云瀑山居',lift);
 shell.end();furnishings.finish();wildStone.flush();setFrame();flush();
 let previousChart=null,currentChart=null;
 Trips.adjustBook.add(book=>{
    chosen=clamp(book.home|0,0,5);
    for(const r of rooms){
      Object.assign(r.config,defaults(),book.flats[r.id]||{});r.touched=0;r.lastInvite=0;
      r.proj.material.map=r.baseStars;r.proj.material.needsUpdate=true;
      r.proj.material.opacity=1;r.proj.userData.chart=false
    }
    currentChart?.dispose();currentChart=null;previousChart=null
 });
 Trips.snapshots.add(()=>{
   const imageData=Trips.book.skyChart;
   if(!imageData||previousChart===imageData)return;
   previousChart=imageData;
   const photo=new Image();
   photo.onload=()=>{
     const map=new T.Texture(photo);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
     if(imageData!==Trips.book.skyChart){map.dispose();return}
     currentChart?.dispose();currentChart=map;
     for(const room of rooms){
       room.proj.material.map=map;room.proj.material.opacity=.869;room.proj.material.needsUpdate=true;
       room.proj.userData.chart=true
     }
   };
   photo.src=imageData
 });
 function inside(){return rooms.find(r=>r.near())||null}
 function stillHere(){return abs(P.x-X)<9.25&&P.z< -28&&P.y>12&&P.y<49}
 function config(i,change){
   const r=rooms[i];Object.assign(r.config,change);r.touched=Date.now()%1e11;
   home8.flats[i]=r.config;home8.home=chosen=i;Trips.store();Trips.finish('lodge')
 }
 function denied(i){
   let p=Trips.peer();
   return (p?.kind==='home'||p?.kind==='lodge')&&p.room===i&&p.lock===1&&!p.invite
 }
 function transfer(target,options={}){
  if(!target)return;
  clearKeys();stopMotion();state.ride=null;state.travel='';state.boat=false;
  let x=target.x,z=target.z,y=target.y;
  const a=safeSite(x+(state.seat?.543:0),z,y,false,2.2,state.peer);
  if(!a){toast('前方有人，请稍候再试。');return false}
  place(a.x,a.z,target.yaw??PI,target.pitch??-.074,a.y);
  miniTime=-1000;optics.reset();document.body.classList.remove('liftTransit');
  void document.body.offsetWidth;document.body.classList.add('liftTransit');
  return true
 }
 function enter(i){
   if(denied(i)){toast('这间房已上锁，等同伴打开邀请后再来。');return}
   const r=rooms[i];r.doorTime=0;
   if(transfer(r.ownerLoc)){
    stampCard(i);
    visit=i;
    home8.flats[i]=r.config;Trips.store();toast(r.id===3?'观瀑东居 · 转身看瀑布，按 E 控制房间':names[i]+' · 按 E 控制灯光、窗帘和早餐',3.15)
   }
 }
 function other(i){
    visit=null;
    if(i===-1)Trips.arrive('lodge');
    else if(i===5)Trips.arrive('hall');
    else if(transfer({x:X,y:level(i),z:front(i)-9.55,yaw:PI,pitch:-.088}))toast((i===0?'餐厨 · 走到长桌做早餐':'影像工作室 · 走近长桌翻看纪念册'))
 }
 function lift(){
  let list=[];
  if(inside()||stillHere())list.push(['回到山脚','入口广场 · +2 m',()=>other(-1)]);
  list.push(['去我的房间 · '+names[chosen],'记住上一次的房间和设置',()=>enter(chosen),true]);
  for(let [j,f] of [1,2,4].entries())list.push([['林梢层 · 两套','观瀑层 · 两套','远海层 · 两套'][j],'+'+level(f)+' m　选择东居或西居',()=>{
   Trips.pick('选择住宅','每层两户，入户后按 E 可以拉帘、调灯、休息和准备早餐。',[
    [names[j*2+1],f===2?'东侧玻璃面向三叠瀑':'清晨光线和林谷',()=>enter(j*2+1),true],
    [names[j*2],'面向缆车和西侧外海',()=>enter(j*2)],['返回选层','更换房型',lift]
   ])
  }]);
  list.push(['住户餐厨','+14 m · 做一份双莓早餐',()=>other(0)],['影像工作室','+32 m · 选择纪念照片',()=>other(3)],['水幕公共层','+44 m · 沙盘与缆车中站',()=>other(5)]);
  Trips.pick('山居电梯','六层山居，六套住宅。房卡仅用于本次游戏。',list)
 }
 function controlAndReturn(i,change){
  config(i,change);const q=rooms[i].config;toast(scenes[q.light]+'模式 · '+(q.shade?'窗帘关闭':'窗帘打开'),1.72)
 }
 function controls(i){
   const r=rooms[i],cfg=r.config;
   Trips.pick(names[i],'+'+r.y+' m　·　'+scenes[cfg.light]+'照明　·　'+(cfg.shade?'已合帘':'窗外可见'),[
    ['调节照明','日常、观瀑、熄灯观星、柔光',()=>{
      Trips.pick('床头灯控','当晚的星图可以投在卧室顶面。',scenes.map((name,k)=>[name,['暖光灯槽与窗景','降低窗面反光','合上窗帘，在床边投星图','保留床头与地脚光'][k],()=>controlAndReturn(i,{light:k,shade:k===2}),cfg.light===k]))
    },true],
    [cfg.shade?'收起窗帘':'拉上窗帘','窗边与侧窗同步移动',()=>controlAndReturn(i,{shade:!cfg.shade})],
    ['躺下休息','床头看风景 · 睡眠模式可看星图',()=>relaxRoom(r,false)],
    ['坐到窗边','喝杯茶，看水雾与树影',()=>relaxRoom(r,true)],
    ['做双莓早餐',cfg.meal?'上一份早餐已摆上桌':'到小厨房选择食材',()=>breakfast(i,false)],
    ['更换家中照片','用本机保存的纪念图装饰房间',Trips.album],
    [cfg.share?'启用私密模式':'邀请同伴进来',cfg.share?'锁门后不再接待新访客':'解除房门限制',()=>{config(i,{share:!cfg.share});toast(cfg.share?'已允许同伴来访':'房门已锁，室内同伴可离开')}],
    ['乘电梯离开','去其他房间或回到山脚',lift]
   ])
 }
 function relaxRoom(r,windowSeat){
    const a={...P},u=r.side,y=r.y,offset=state.seat?-.414:.414;
    const x=r.x+(windowSeat?u*3.593:r.id===3?-2.104+offset:-u*2.651),z=r.z+(windowSeat?-2.181+offset:r.id===3?-3.335:-3.061+offset);
    const face=windowSeat?(u>0?1.118:-1.31):r.id===3?1.792:u*1.49;
    let s={kind:'lodge',title:names[r.id],exit:a,buttons:[['KeyE','起身',()=>Trips.leave(),'main'],['Space','留张纪念',()=>Trips.snapshot(names[r.id])]],pad:true};
    s.tick=(dt,j)=>{
     s.pan+=j.h*dt;s.tilt+=j.v*dt;
     let t=S(0,.52,s.t);P.x=L(a.x,x,t);P.z=L(a.z,z,t);P.y=y;P.yaw=face+s.pan;P.pitch=(windowSeat?.131:r.config.light===2?1.247:.054)+s.tilt;
     Trips.status(windowSeat?'窗边小坐':'倚着靠枕','拖动环顾　·　E 起身')
    };
    s.lens=()=>{
      const eyeHeight=P.y+(windowSeat?1.593:1.426)+sin(s.t*2)*.009;
      if(!windowSeat&&r.config.light===2){
        const mid=r.proj.position,dx=r.x+mid.x-P.x,dz=r.z+mid.z-P.z;
        const aimY=Math.atan2(r.y+mid.y-eyeHeight,hypot(dx,dz));
        let yaw= Math.atan2(dx,-dz);
        const view=S(.19,.76,s.t);
        const pitch=L(.6,aimY,view)+s.tilt;
        const direction=face+shortAngle(yaw-face)*view+s.pan;
        Trips.camera(P.x,eyeHeight,P.z,direction,pitch,56,clamp(shortAngle(face-yaw),-.593,.593)*view);
      }else Trips.camera(P.x,eyeHeight,P.z,P.yaw,P.pitch,62)
    };
    s.net=()=>({room:r.id,lock:+!r.config.share,invite:+r.config.share,seat:+windowSeat,ready:+(s.t>.541),done:1});
    Trips.begin(s)
 }
 function breakfast(i,common){
   const recipe=[['松饼','吐司'],['草莓','蓝莓'],['红茶','乌龙']];
   const labels=['选一份主食','加上水果','配一杯热茶'],chosen=[];
   function step(j){
    if(j===3){
      config(i,{meal:1+chosen.reduce((v,n,k)=>v+n*(1<<k),0)});
      const txt=chosen.map((a,k)=>recipe[k][a]).join(' · ');
      if(common){
       publicMeal=rooms[i].config.meal;publicTray.userData.serve(publicMeal);
       transfer({x:X,y:14,z:front(0)-4.338,yaw:0,pitch:-.49})
      }else{
       const r=rooms[i];
       transfer({x:r.x-1.506*r.side,y:r.y,z:r.z-6.383,yaw:-r.side*1.582,pitch:-.561})
      }
      toast('已摆上桌　'+txt,4.4);chime();return
    }
    Trips.pick(labels[j],(j+1)+' / 3　'+chosen.map((a,k)=>recipe[k][a]).join('　'),recipe[j].map((k,m)=>[k,j===2?'完成早餐':'继续配餐',()=>{chosen.push(m);step(j+1)},m===0]))
   }
   step(0)
 }
 Trips.receivers.home=p=>{
   if(!rooms[p.room]||!p.invite||p.lock){toast('同伴的房门已关闭');return}
   enter(p.room)
 };
 Trips.extras.net=()=>{
   let r=inside();if(!r)return null;
   return {kind:'home',id:r.config.share?r.id+1:0,room:r.id,lamp:r.config.light,curtain:+r.config.shade,meal:r.config.meal,revision:r.touched,lock:+!r.config.share,invite:+r.config.share}
 };
 Trips.extras.sync=peer=>{
   if(peer.kind!=='home'||!rooms[peer.room])return;
   let r=rooms[peer.room];
   if(peer.revision>r.touched||!r.near()&&peer.revision===0&&r.touched===0){
    r.touched=peer.revision;r.config.light=clamp(peer.lamp|0,0,3);r.config.shade=!!peer.curtain;r.config.meal=clamp(peer.meal|0,0,8);r.config.share=!!peer.invite
   }
 };
 Trips.handlers.push((t,dt)=>{
  let room=inside();if(room)visit=room.id;
  const p=Trips.peer(),peer=state.peer;
  if(p?.kind==='lodge'&&p.ready&&peer&&rooms[p.room]&&!Trips.active?.draw){
    const guest=partnerModels[1-state.seat],r=rooms[p.room];
    guest.root.visible=true;guest.root.position.set(peer.x,r.y+(p.seat?.119:.436),peer.z);
    const yaw=p.seat?-r.side*PI/2:r.id===3?PI:r.side*PI/2;
    guest.root.rotation.set(0,PI-yaw,0);
    guest.pose(t,0,peer.wave,'休息',.073);
    if(!p.seat){
      guest.bones[1].rotation.x=-.473;
      guest.bones[3].rotation.x=.183;
      for(let k=0;k<2;k++){guest.bones[7+k*6].rotation.x=-1.578;guest.bones[8+k*6].rotation.x=.084}
    }
  }
  for(let r of rooms){
    let o=r.config,v=Haven.light.value[r.id],blend=1-Math.exp(-dt*5.44);
    const power=[.8,.176,.024,.482][o.light];
    v.x+=(power-v.x)*blend;v.y+=(+o.shade-v.y)*blend;
    for(let g of r.drapes)g.scale.x=.093+.916*v.y;
    r.proj.visible=o.light===2;
    const windowScale=clamp((innerWidth/innerHeight-.055)*1.157,.315,1);
    r.proj.scale.set(windowScale,(r.proj.userData.chart?.818:1.)*windowScale,1);
    r.lit.visible=o.light!==2;
    r.dish.userData.serve(o.meal);
    const d=hypot(P.x-r.x,P.z-r.z+8.441);
    const want=(abs(P.y-r.y)<1.27&&d<2.5&&!denied(r.id)||d<1.31&&P.z>r.z-8.475&&abs(P.y-r.y)<1.4||r.doorTime>0)?1.981:0;
    r.doorTime-=dt;
    r.door.position.x+=(want-r.door.position.x)*min(1,dt*9.973);
    r.lock.top=r.door.position.x>1.425?r.y:r.y+3.06
  }
 });
 return {rooms,inside,controls,enter,lift,transfer,building,denied,breakfast,common:other};
})();
Trips.shortcuts.lodge=()=>Retreat.lift();

