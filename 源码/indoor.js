// Six individually accessible suites, plus a shared kitchen, darkroom and public arcade.
const Retreat=(()=>{
 R8.seed(54);
 const {group,model,ipe,oak,wool,brushed,plain,luminous,softGlass,shadedGlass,travertine,frameMat,plaque,floor,action,visibility,smooth:S,lerp:L}=R8;
 const {warm,cove,smoke,copper,blue,stone,lightOak,plate,decor,drape,lodge}=Haven;
 const {tea:cup,folio:book,pendant}=lodge;
 // Honed limestone above the headrest. A low-profile reading optic at
 // the opposite bedside balances the hanging diffuser.
 function coastRelief(m,x,y,z,w,h,k){
   function edge(j,t){
     const s=j/40;
     const form=sin(PI*s),wave=sin(8.4*s+.742*k)+.41*cos(15.7*s+.831*k);
     return [x+w*(s-.5),y+h*(.138*wave+(t-.5)*(.293+.23*form+.074*wave)),
             z-.004+.036*form*sin(PI*t)+.006*form]
   }
   for(let j=0;j<40;j++){
     const b=edge(j,0),l=edge(j,1),d=edge(j+1,0),r=edge(j+1,1),p=edge(j,.616),q=edge(j+1,.616);
     m.face(b,d,q,p,0xb1b6af,stone);
     m.face(p,q,r,l,0xe0dfd4,stone)
   }
 }
 function reader(m,light,u,v,angle){
   const along=(t,h)=>[u+t*sin(angle),h,v+t*cos(angle)];
   m.pole(along(-.018,1.31),along(.041,1.31),.072,silver,brushed,20);
   m.pole(along(.034,1.31),along(.179,1.236),.017,0x9f988b,brushed,10);
   m.pole(along(.131,1.317),along(.201,1.186),.048,0x8d908b,brushed,20);
   light.pole(along(.201,1.186),along(.203,1.182),.036,0xffeaca,luminous,16);
 }
 const {x:X,face:front,level}=Ridge.lodge;
 const building=group('云瀑山居'),shell=model(group('退台外墙',building)),rooms=[],access=[];
 const names=['林梢西居','林梢东居','观瀑西居','观瀑东居','远海西居','远海东居'],gold=0xc48949;
 const trims=[0x5d766f,0x698184,0xa87b63,0x587983,0x936d58,0x506575];
 const scenes=['日常','看瀑','睡眠','柔光'];
 const YH=4.811;
 let publicTray=null,publicMeal=0,chosen=clamp(Trips.book.home|0,0,5),visit=null;
 const defaults=()=>({light:0,shade:false,meal:0,played:0,share:false});
 const home8=Trips.book;
 function stampCard(which){chosen=which;home8.home=which;Trips.store();Trips.finish('lodge')}
 const silver=0x696d68,ash=0xc4ac8b,cream=0xe8e4db,felt=0x454746;
 const exterior=typeof Veranda10==='undefined'?softGlass:
   Veranda10.glass(softGlass,{x:X,z:(front(0)+front(4)-10.88)*.5,rx:9.32,rz:12.62,angle:0,low:level(0),high:level(4)+YH});
 const fine=group('山居 · 窗套与五金',building),detail=model(fine,false);
 visibility(fine,X,28,-43,59);
 function wall(x,z,w,d,y,h,tone,material=stone){
   shell.panel(x,y+h*.5,z,w,h,d,tone,material,.018);
   bodyAt(x,z,w,d,y-.02,y+h,'wall');
   const cross=w>d;
   shell.panel(x,y+.046,z,w+(cross?0:.042),.092,d+(cross?.042:0),0xafa491,oak);
   detail.panel(x,y+.097,z,w+(cross?0:.028),.011,d+(cross?.028:0),felt,brushed)
 }
 function slab(x,z,w,d,y,c=0xd7c9ad){
   shell.panel(x,y-.211,z,w,.401,d,c,travertine,.068);
   shell.panel(x,y-.032,z,w-.048,.061,d-.048,0xf2e8d6,stone);
   floor(x,z,w,d,y,.411)
 }
 function jamb(x,y,z,w,h,d,c=0x78614a,m=oak){
    shell.panel(x,y,z,w,h,d,c,m,.015)
 }
 // A window run occupies its existing wall line. Positive normal points
 // outside. Each bay has its own actual opening, seal and glass edge.
 function glazing(x,z,length,y,side,count){
   const part=(m,t,h,q,w,H,d,c,material=brushed)=>{
     if(side)m.panel(x+q*side,y+h,z+t,d,H,w,c,material);
     else m.panel(x+t,y+h,z+q,w,H,d,c,material)
   };
   const a=length/2,head=4.251,heel=.129,pitch=(length-.16)/count;
   const h=head-heel,mid=heel+h*.5;
   bodyAt(x,z,side?.184:length,side?length:.184,y-.018,y+YH,'glass');
   part(shell,0,.058,0,length,.116,.183,0xcec8b9,stone);
   part(shell,0,4.532,.053,length,.566,.305,cream,stone);
   for(const t of [-1,1]){
      part(shell,t*(a-.04),mid,0,.08,h,.183,silver);
      part(shell,0,t<0?heel+.04:head-.04,0,length,.08,.195,silver);
      part(detail,0,t<0?.212:4.165,-.01,length-.15,.013,.15,0x323937);
      for(const q of [-.061,.053])part(detail,0,t<0?.219:4.157,q,length-.16,.026,.013,0xacaeaa)
   }
   for(let i=0;i<count;i++){
     const center=-a+.08+pitch*(i+.5),q=(i%2?.025:-.025);
     const H=h-.17;
     part(shell,center,mid,q,pitch-.111,H-.106,.026,0xb5d0de,exterior);
     for(const s of [-1,1]){
       const stile=center+s*(pitch*.5-.032);
       part(shell,stile,mid,q,.06,H,.063,0x525956);
       part(shell,center,mid+s*(H*.5-.03),q,pitch-.123,.06,.063,0x59625f);
       part(detail,stile-s*.034,mid,q,.009,H-.116,.037,0x2b3434);
       part(detail,center,mid+s*(H*.5-.063),q,pitch-.121,.008,.037,0x303735);
       if(i%2===0&&s===1){
         part(detail,stile,1.182,q-.039,.035,.302,.019,0x3b4141);
         for(let k of [-1,1])part(detail,stile,1.182+k*.116,q-.063,.019,.022,.061,0xaba99e);
         part(detail,stile,1.182,q-.091,.024,.258,.026,0xb9b8b1)
       }
     }
   }
 }
 function curtainsAndSoffit(o,r){
   const {x,y,z,side}=r;
   // A wide insulated pier shields the bed head, away from the window seat.
   const bay=r.id===3?1.281:r.i===1?1.936:1.715;
   wall(x-side*(4.395-bay*.5),z+.112,bay,.412,y,YH,cream,travertine);
   glazing(x+side*bay*.5,z,8.79-bay,y,0,3);
   shell.panel(x-side*(4.395-bay+.047),y+2.121,z+.267,.095,4.242,.288,ash,oak);
   shell.panel(x-side*(4.395-bay*.5),y+4.362,z+.321,bay,.14,.179,0xd2d1c8,stone);
   // Pale side return at the shower end. One metre of privacy at full
   // height covers the vanity without sacrificing the sightline to water.
   const sideWall=.923;
   glazing(x+side*4.436,z-3.104+sideWall*.5,6.171-sideWall,y,side,3);
   wall(x+4.486*side,z-6.189+sideWall*.5,.354,sideWall,y,YH,cream,stone);
   const span=(8.735-bay)*.5;
   r.drapes=[drape(o,-side*(4.32-bay),.012,-.263,span,4.289,0,side,true),
      drape(o,side*4.307,.012,-.263,span,4.289,0,-side,true),
      drape(o,side*4.251,.012,-5.304,4.847,4.289,-PI/2,1,true)];
   for(const g of r.drapes)g.scale.z=.636;
   const ceiling=group('山居 · 反射灯槽',o),m=model(ceiling,false),fix=model(o);
   shell.panel(x,y+4.666,z-4.27,8.827,.154,8.374,0xeeeae1,plain);
   // Movable sheers disappear into a fixed two-piece pelmet.
   for(const [u,v,w,d] of [[side*bay*.5,-.263,8.676-bay,.069],[side*4.251,-2.889,.067,4.896]]){
      fix.panel(u,4.333,v,w,.071,d,silver,brushed);
      fix.panel(u,4.456,v,w,.226,d,ash,oak)
   }
   const rail=(u,v,n,vertical,hand)=>{
      const plank=(target,q,Y,w,h,c,mat)=>target.panel(u+(vertical?q:0),Y,v+(vertical?0:q),vertical?w:n,h,vertical?n:w,c,mat);
      plank(fix,0,4.326,.431,.1,ash,oak);
      plank(fix,-hand*.179,4.449,.071,.286,ash,oak);
      plank(fix,hand*.197,4.39,.037,.084,0xd4c9b6,plain);
      plank(m,hand*.054,4.386,.083,.017,cove,luminous)
   };
   rail(0,-.646,8.762,false,-1);
   rail(-side*3.939,-4.531,7.369,true,side);
   rail(side*3.93,-3.169,4.627,true,-side);
   // Lower service ceiling, outside the projected star field.
   fix.panel(0,3.562,-6.795,8.727,.139,3.238,0xe6e1d8,plain);
   fix.panel(0,4.077,-5.228,8.746,1.046,.114,cream,stone);
   fix.panel(0,3.572,-5.128,8.738,.154,.168,ash,oak);
   fix.panel(0,3.655,-5.058,8.738,.098,.029,ash,oak);
   m.panel(0,3.666,-5.116,8.62,.02,.041,cove,luminous);
   for(let u of [-2.495,0,2.614]){
     fix.disc(u,3.469,-6.912,.094,.048,silver,brushed,24);
     m.disc(u,3.444,-6.912,.068,.004,0xffebc5,luminous,24)
   }
   bodyAt(x,z-6.794,8.72,3.238,y+3.485,y+4.78,'ceiling');
   const suite=r.id===3;
   pendant(fix,m,suite?-4.016:-side*3.39,suite?1.826:1.766,suite?-4.196:-1.179,4.593,.219);
   if(suite)reader(fix,m,-.398,-4.645,0);
   else reader(fix,m,-3.883*side,-4.771,side*PI/2);
   fix.end();m.end();r.lit=ceiling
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
   m.panel(cx,1.583,-4.591,4.153,.114,.049,ash,oak);
   m.panel(cx,1.532,-4.613,4.08,.025,.028,0xb89d79,brushed);
   m.panel(cx,.701,-4.461,4.173,.067,.421,0xd6b288,oak,.031);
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
     book(m,u-.032,.743,-4.213,.368,.256,0x697d70,.097,.043);
     cup(m,u+.092,.743,-3.914,0xe8d0a9,0x995825,-.68)
    }
   }
   Haven.blueprints(o,-.551,1.994,-4.591,0,4);
   // One long, offset limestone relief. The edge is returned into the wall.
   m.panel(-2.511,2.477,-4.59,2.374,.881,.061,0xd2d0c4,travertine,.027);
   coastRelief(m,-2.511,2.477,-4.5595,2.293,.744,4);
   m.panel(cx,.103,cz,2.756,.198,2.891,0x4e3c31,oak,.069);
   m.panel(cx,.224,cz,2.733,.036,2.913,felt,ipe);
   m.panel(cx,.294,cz,2.917,.149,2.989,0xa7845f,oak,.046);
   m.panel(cx,.534,cz,2.719,.368,2.814,0xf1e8d8,wool,.121);
   m.panel(cx,.706,cz,2.677,.102,2.796,0xfff3de,wool,.064);
   bodyAt(x+cx,z+cz,2.924,3.021,y,y+.838,'seat');
   shifted(x+cx,y,z+cz,0,()=>{
     const f=furnishings;
     lodge.mat(f,0,.298,3.894,4.119,0xc1b8a8);
     f.duvet(0,.809,.324,2.837,2.386,.431,'#fffbef');
     f.shawl(0,.874,.667,2.972,.997,'#b39468',.51);
     for(let k of [-1,1]){
       f.cube(.641*k,.996+.023*k,-1.043-.046*k,1.191,.731,.282,'#fff7e9',.119,1,-.21,.004,.051*k);
       f.cube(.631*k,.981,-.826-.04*k,1.146,.549,.302,'#eddac4',.109,1,-.42,.028,.035*k);
       if(k<0)f.cube(-.493,1.002,-.619,.645,.434,.254,0x698285,.103,1,-.257,.106,-.131)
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
      cup(m,u,0,-.247,j===4?0xad7154:0x4c7275,j===4?0x7f3114:0xd89b3c,-.624*side);
      for(let i=0;i<6;i++)m.bulb(u+.036*sin(2.1*i),.108,-.247+.025*cos(3.713*i),.006,.002,.004,j===4?0xdf694c:0xffd357)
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
  make(-2.51,.107,cz,2.46,.208,2.481,0x634631,oak);
  make(-2.51,.214,cz,2.621,.043,2.601,felt,ipe);
  make(-2.51,.29,cz,2.962,.145,2.914,0xaf8c65,oak,.044);
  make(-2.51,.493,cz,2.677,.322,2.593,warm,wool,.114);
  make(-2.51,.699,cz,2.663,.17,2.597,0xfffdf7,wool,.082);
  bodyAt(x+cx,z+cz,2.912,2.856,y,y+.82,'seat');
  make(-4.171,1.296,cz,.316,2.592,5.164,0xe2d9ca,plain,.069);
  make(-4.337,1.296,cz,.213,2.592,4.948,0xcbbfa9,oak,.009);
  make(-4.092,.052,cz,.29,.098,5.137,0x807460,oak);
  make(-3.963,.657,cz,.156,1.013,5.17,0xc1a384,oak,.042);
  make(-3.964,1.23,cz,.118,.052,5.142,0x705f4a,ipe,.009);
  make(-3.978,1.32,cz,.197,.107,5.183,0xb69b76,oak);
  make(-3.918,1.49,cz,.027,.31,2.869,0xe5d8c0,plain);
  shifted(x+cx,y,z+cz,heading/rad,()=>{
    const f=furnishings;
    lodge.mat(f,0,.299,3.88,4.014,id<2?0xc5c6b8:0xc5bdb1);
    f.duvet(0,.802,.314,2.783,2.31,.433,'#fffcf2');
    f.shawl(0,.858,.635,2.934,.986,id%3===0?'#cba97d':id%3===1?'#a9b1a0':'#b8a58e',.492);
    for(let dir of [-1,1]){
      f.cube(.632*dir,1.012+.017*dir,-1.094+.031*sin(id+dir),1.139,.673,.285,'#fff6e3',.118,1,-.233,.057*dir);
      f.cube(.567*dir,.973+.036*dir,-.853+.047*cos(id+dir),1.019,.486,.329,dir<0?'#e5caa5':'#faf2df',.138,1,-.24,-dir*.077);
      if(dir===side)f.cube(.651*dir,.99,-.649,.58,.445,.248,trims[id],.103,1,-.352,.142*dir,-dir*.114)
    }
  });
  for(let k of [-1,1]){
    let W=-3.45*side,d=cz+k*1.847;
    m.panel(W,.456,d,.834,.302,.621,lightOak,oak,.068);
    m.panel(W,.614,d,.851,.056,.659,warm,travertine,.026);
    m.panel(W+.42*side,.447,d,.036,.043,.18,copper,brushed,.016);
    bodyAt(x+W,z+d,.871,.694,y+.038,y+.664,'seat');
    m.panel(W-.127*side,.156,d,.579,.316,.474,0x817567,oak);
    if(k===1){
      book(m,W+.064*side,.643,d,.259,.201,0x768681,.12*side);
      book(m,W+.04*side,.687,d+.012,.214,.154,0xd9c7b2,-.187*side,.027)
    }else cup(m,W+.095*side,.643,d-.044,0xb4a895,0x895331,-.65*side)
  }
  make(-3.97,1.701,-4.991,.161,.558,.308,0xafa598,brushed,.021);
  Haven.blueprints(o,-3.884*side,1.728,-4.991,heading,id+1);
  }
  // A cantilevered reading bench. The recessed shadow plinth and four
  // ash bearers carry two separate padded seat inserts at the same height.
  make(3.628,.089,-2.351,.821,.18,3.579,0x484541,ipe,.019);
  for(const v of [-4.126,-3.019,-1.617,-.576])make(3.593,.221,v,1.028,.177,.086,ash,oak);
  make(3.578,.324,-2.351,1.082,.133,3.93,ash,oak,.034);
  make(4.036,.748,-2.351,.113,.897,3.886,0xad9476,oak,.034);
  shifted(x+side*3.578,y,z-2.351,-90*side,()=>{
    const f=furnishings;
    for(let k of [-1,1]){
       const a=k*.964;
       f.cube(a,.495,.017,1.912,.212,.989,0xeee9dc,.078,1);
       f.cube(a,.881,-.341,1.922,.707,.196,0xdddacf,.069,1,-.156,k*.013,.007);
    }
    f.cube(-1.268+.061*cos(id),.831,-.093,.596,.519,.217,trims[id],.113,1,-.296,.131,-.096);
    f.cube(-.854,.763,.024,.553,.358,.204,0xcabfab,.106,1,-.315,-.221,.143);
    f.cube(1.435,.811,-.122,.486,.47,.204,0xd5d8c8,.097,1,-.203,-.243,-.187);
    lodge.textile(f,id,.832+.091*sin(id*2))
  });
  bodyAt(x+3.555*side,z-2.351,1.106,3.93,y,y+.614,'seat');
  const u=side*2.474,v=-2.29;
  m.disc(u,.024,v,.26,.048,silver,brushed,32);
  m.disc(u,.286,v,.137,.503,0x998d7a,oak,32);
  m.disc(u,.534,v,.364,.062,ash,oak,36);
  m.disc(u,.593,v,.479,.071,0xe1ddd2,travertine,48);
  m.disc(u,.559,v,.463,.014,0x918777,brushed,48);
  const drift=.021*sin(1.8*id);
  cup(m,u+.196*side,.629,v+.112+drift,0xc8c9bf,0x965e32,side>0?-.421:3.553);
  cup(m,u-.196*side,.629,v-.037,0x608185,0xb77539,side>0?2.86+drift:.251+drift);
  lodge.pot(m,u+.055*side,.629,v-.203,side);
  book(m,u-.109*side,.629,v+.229,.231,.155,0x8d978c,.161*side+drift,.025);
  bodyAt(x+u,z+v,.961,.939,y,y+.72,'seat');
  // The live photo wall is UV-mapped at furniture scale.
  make(2.855,1.749,-5.389,1.941,1.166,.083,copper,brushed);
  decor(o,side*2.855,1.748,-5.342,1.86,1.078);
  make(2.85,.852,-5.212,2.501,.112,.397,0xc2a275,oak);
  make(2.85,.768,-5.044,2.487,.076,.047,ash,oak,.009);
  for(const t of [1.829,3.719])make(t,.707,-5.319,.074,.251,.264,silver,brushed,.006);
  book(m,2.139*side,.909,-5.203,.31,.189,0x78867e,.081*side,.046);
  book(m,2.158*side,.955,-5.218,.272,.182,0xd0c5b4,-.123*side,.032);
  bodyAt(x+2.85*side,z-5.211,2.48,.412,y+.686,y+.931,'seat')
 }
 function kitchen(m,o,r){
  const {id,side,x,y,z}=r;
  const cube=(u,Y,v,w,h,d,c,mat=oak,rd=.015)=>m.panel(side*u,Y,v,w,h,d,c,mat,rd);
  // Compact pantry: slatted doors, metal pulls, recessed sink and induction rings.
  cube(-3.815,.479,-6.998,.947,.948,2.523,lightOak);
  // Counter and sink share a real opening. A recessed steel pan sits
  // between four pieces of stone cut to the rim.
  const counter=(a,b,w,d)=>cube(a,.967,b,w,.097,d,0xe6e1d7,stone,.008);
  counter(-3.749,-6.47,1.134,1.548);
  counter(-3.749,-8.143,1.134,.382);
  counter(-4.124,-7.598,.384,.708);
  counter(-3.339,-7.598,.314,.708);
  bodyAt(x-side*3.74,z-7.014,1.17,2.672,y,y+1.134,'seat');
  cube(-4.142,1.599,-7.015,.131,1.257,2.586,0xf4e9d4,travertine);
  cube(-3.969,2.464,-7.019,.666,.982,2.63,0xc9b89e,oak,.037);
  cube(-3.684,1.931,-7.019,.055,.094,2.583,ash,oak);
  for(let k=0;k<=4;k++){
    let a=-8.297+.638*k;
    cube(-3.339,.471,a,.017,.87,.008,0x837968,plain,0);
    cube(-3.638,2.427,a,.015,.941,.012,smoke,plain,.001);
    if(k<4)cube(-3.307,.781,a+.36,.077,.026,.276,0x867e71,brushed,.006)
  }
  cube(-3.714,.957,-7.598,.439,.019,.714,0x636963,brushed,0);
  for(let k of [-1,1]){
    cube(-3.714+k*.216,.987,-7.598,.019,.066,.724,silver,brushed,0);
    cube(-3.714,.987,-7.598+k*.352,.452,.066,.019,silver,brushed,0)
  }
  m.disc(-3.767*side,.969,-7.71,.039,.009,0x303c3b,brushed,16);
  m.pipe([[-4.03*side,1.016,-7.47],[-4.03*side,1.292,-7.47],[-3.88*side,1.409,-7.47],[-3.77*side,1.315,-7.47]],.022,0xc39b61,brushed);
  cube(-3.727,1.024,-6.354,.746,.021,.907,0x292f2e,brushed);
  for(let t of [-1,1])m.hoop(-3.72*side,1.042,-6.351+t*.211,.151,.008,0x9b9382,brushed);
  m.pole([-3.463*side,.355,-5.986],[-2.475*side,.907,-6.093],.021,copper,brushed);
  cube(-2.624,.936,-6.372,1.229,.079,.936,0xdac3a3,oak,.038);
  cube(-2.347,.452,-6.338,.094,.904,.696,0xb8a892,oak,.019);
  cube(-2.347,.026,-6.338,.136,.052,.721,silver,brushed,.006);
  bodyAt(x-2.625*side,z-6.372,1.236,.96,y,y+.983,'seat');
  plate(m,-2.582*side,.976,-6.43,0xd4b27d,.26*side);
  r.dish=traySelection(o,-2.582*side,.976,-6.43,side);
  // Sliding closet at the entrance, hand basin, rain shower and blue glass.
  // A pocket door covers the left bay. The other bay is visibly lined,
  // with a garment rail, shoulders, a folded robe and a low luggage shelf.
  const cx=-2.073;
  cube(cx,.082,-8.076,2.258,.164,.559,felt,ipe,0);
  cube(cx,1.622,-8.371,2.259,2.962,.105,0x988977,oak,0);
  for(const a of [-3.171,-2.056,-.976])cube(a,1.532,-8.044,.062,2.817,.606,ash,oak,.006);
  for(const h of [.175,.68,2.42,2.936])cube(cx,h,-8.051,2.219,.052,.571,ash,oak,.006);
  cube(cx,3.219,-8.11,2.261,.533,.49,cream,plain,0);
  bodyAt(x+cx*side,z-8.049,2.274,.704,y,y+3.465);
  for(let k of [0,1])cube(cx,.214+k*2.656,-7.732,2.242,.024,.095,silver,brushed,0);
  cube(-2.666,1.538,-7.71,1.054,2.655,.055,0xc4b295,oak,.011);
  cube(-2.214,1.366,-7.677,.043,.631,.015,0x605a51,brushed,.007);
  for(let k of [-1,1])cube(-2.214,1.366+.266*k,-7.653,.024,.021,.051,silver,brushed,.005);
  cube(-2.214,1.366,-7.625,.021,.555,.021,0xaba392,brushed,.005);
  m.pole([-2.04*side,2.218,-8.053],[-.988*side,2.218,-8.053],.017,0x9a9588,brushed);
  for(let j=0;j<3;j++){
    const a=(-1.872+.235*j)*side;
    m.pipe([[a,2.19,-8.081],[a,2.248,-8.054],[a,2.212,-8.023],[a,2.126,-8.055]],.007,silver,brushed,5,8);
    m.pipe([[a,2.018,-8.274],[a,2.129,-8.05],[a,2.018,-7.849]],.022,ash,oak,6,7);
    m.pole([a,2.017,-8.273],[a,2.017,-7.85],.009,ash,oak,6);
    if(j!==1)continue;
    const robe=(t,u)=>{
       const a=TAU*t,shoulder=S(0,.12,u),skirt=S(.29,.98,u);
       const fold=sin(a*6+.84*u)*.014+.01*cos(a*8+u);
       return [(.046+.038*shoulder+.023*skirt+fold)*sin(a),2.121-1.195*u-.013*cos(3*a),(.063+.149*shoulder+.024*skirt+fold)*cos(a),.859+.111*sin(a*6+.84*u)]
    };
    shifted(x+a,y,z-8.05,0,()=>{
       const f=furnishings;f.grid(f.vertices(0,0,0,0xecebe5,14),32,14,robe);
       for(const h of [.423,.452,.957]){
         const pts=[];for(let b=0;b<=32;b++)pts.push(robe(b/32,h).slice(0,3));
         f.cord(0,0,0,pts,.006,0xbeb8a9,14,0,0,0,4)
       }
    })
  }
  for(const k of [0,1,2])cube(-1.547+.021*sin(k),.252+.101*k,-8.02,.694-.017*k,.106,.414,k===2?0xb8c3bd:0xeeeae1,wool,.046);
  cube(-1.592,2.599,-8.049,.734,.303,.456,0xb9af9f,wool,.038);
  cube(-1.59,2.614,-7.82,.163,.043,.017,0x867662,oak,.008);
  cube(2.956,1.752,-5.515,2.91,3.504,.135,0xcfc4b3,travertine);
  bodyAt(x+side*2.96,z-5.515,2.952,.156,y,y+4.82);
  cube(1.539,1.51,-6.128,.062,3.022,1.238,0x70a8a4,shadedGlass);
  bodyAt(x+1.534*side,z-6.126,.104,1.237,y,y+3.04,'glass');
  cube(1.547,1.518,-6.731,.067,3.027,.064,silver,brushed);
  for(let h of [.032,3.011])cube(1.539,h,-6.128,.084,.064,1.284,silver,brushed,0);
  cube(2.956,.049,-5.515,2.928,.098,.181,ash,oak,0);
  cube(3.995,1.488,-7.334,.09,2.434,1.339,0xd0bb94,travertine);
  cube(3.758,.678,-7.66,.811,.374,1.114,0xbea98e,oak);
  cube(4.155,1.39,-7.633,.365,2.78,1.513,cream,stone);
  cube(2.946,1.51,-5.634,.14,.871,.113,silver,brushed);
  m.pole([3.909*side,.969,-7.329],[3.909*side,1.182,-7.329],.019,silver,brushed);
  m.pipe([[3.909*side,1.156,-7.329],[3.899*side,1.241,-7.382],[3.708*side,1.235,-7.56],[3.68*side,1.176,-7.594]],.017,silver,brushed,7,10);
  m.bulb(3.608*side,.887,-7.659,.292,.132,.383,warm);
  m.bulb(3.607*side,.957,-7.652,.245,.064,.333,0xd2d1ba);
  cube(3.925,1.72,-7.642,.016,1.176,.957,0x788987,brushed);
  for(let k of [-1,1])cube(3.911,1.704,-7.647+.513*k,.036,1.194,.023,silver,brushed);
  bodyAt(x+3.775*side,z-7.614,1.112,1.396,y,y+1.138,'seat');
  bodyAt(x+4.13*side,z-7.633,.415,1.513,y+1.13,y+2.794);
  m.pole([2.941*side,2.412,-5.691],[2.941*side,2.412,-6.19],.026,0x987654,brushed);
  m.disc(2.937*side,2.382,-6.187,.192,.041,copper,brushed,24);
  for(let j=0;j<6;j++)cube(2.592+.016*cos(j),1.147+j*.088,-5.703,.697,.09,.231,0xe9ded0,wool,.035);
  cube(2.592,1.071,-5.72,.817,.068,.311,ash,oak);
  m.pole([2.941*side,1.739,-5.692],[2.941*side,2.412,-5.691],.023,silver,brushed)
 }
 // Each projecting edge bears on a pair of stone returns and a central
 // shear pier. The rim beam carries the exposed ends of the roof joists.
 function terrace(i,y,z){
   const end=i%2===0?1:-1;
   for(const side of [-1,1]){
     const w=side===end?.966:.674;
     const x=X+side*(9.208-w*.5);
     wall(x,z+.269,w,.406,y,4.606,cream,travertine);
     shell.panel(x,y+4.527,z+.383,w+.062,.185,.619,0xaba190,stone);
     shell.panel(X+side*9.054,y+2.374,z-.272,.327,4.746,.727,0xe1dbcd,stone);
     bodyAt(X+side*9.054,z-.272,.327,.727,y,y+4.746);
     shell.panel(X+side*8.996,y+4.376,z-3.795,.239,.276,6.825,ash,oak);
     // Side louvres cast a real shadow on the end of the bench, clear of
     // the forward waterfall view and the west cable envelope.
     const run=side===end?5:3;
     for(let j=0;j<run;j++){
       const v=z-5.998+.29*j;
       shell.panel(X+side*9.009,y+2.204,v,.239,4.196,.068,ash,oak,0,[0,.331*side,0])
     }
     shell.panel(X+side*8.997,y+.085,z-6.137+.145*run,.251,.121,.29*run+.055,silver,brushed);
     bodyAt(X+side*8.997,z-6.137+.145*run,.268,.29*run+.055,y,y+4.37);
   }
   const central=[1,2,4].includes(i);
   const piers=central?[0]:[-3.778,3.778];
   for(let t of piers){
     const w=central?.642:.479;
     wall(X+t,z+(central?.391:.265),w,central?.188:.39,y,4.576,cream,stone);
     shell.panel(X+t,y+4.52,z+.276,w+.103,.188,.613,0xbab4a7,stone)
   }
   shell.panel(X,y+4.669,z+.335,18.526,.316,.287,0xa18c71,oak);
   shell.panel(X,y+4.874,z+1.038,18.461,.193,1.452,0xd9d9ce,stone);
   shell.panel(X,y+4.921,z+1.758,18.506,.237,.103,0xd6d6ce,plain);
   shell.panel(X,y+4.845,z+1.677,18.433,.054,.056,silver,brushed);
   shell.panel(X,y+4.985,z+1.283,18.466,.061,.953,silver,brushed);
   bodyAt(X,z+1.065,18.506,1.51,y+4.599,y+5.034,'ceiling');
   for(let j=-14;j<=14;j++)shell.panel(X+j*.642,y+4.706,z+1.017,.102,.168,1.372,ash,oak);
   shell.panel(X,y+4.694,z+1.633,18.373,.172,.112,0x987e63,oak);
   // Cap and liner are kept behind the overhang, clear of the planter.
   shell.panel(X,y+5.345,z+.947,18.49,.522,.086,0xd6d3c9,stone);
   shell.panel(X,y+5.597,z+.944,18.516,.069,.124,0xccccc5,plain);
   bodyAt(X,z-.958,18.485,3.933,y+5.095,y+5.789,'ceiling');
   if(!central)return;
   // The internal access gallery shares a full length recessed ceiling.
   const rear=z-9.732;
   shell.panel(X,y+3.589,rear,17.937,.178,2.237,0xdfd9cd,plain);
   for(const k of [-1,1]){
      const p=X+5.82*k;
      shell.panel(p,y+1.484,z-10.788,3.63,1.515,.143,0xbfb8ab,stone);
      detail.panel(p,y+.703,z-10.718,3.701,.039,.096,0x857f76,brushed);
      detail.panel(p,y+2.256,z-10.715,3.698,.043,.154,ash,oak);
      coastRelief(detail,p,y+1.484,z-10.716,3.54,1.137,i+k);
   }
   bodyAt(X,rear,17.937,2.237,y+3.493,y+4.78,'ceiling');
   for(const a of [-8.738,-5.812,-3.185,-.19,.19,3.185,5.812,8.738]){
     shell.panel(X+a,y+3.4,rear,.111,.237,2.216,ash,oak);
     detail.panel(X+a,y+3.282,rear,.113,.016,2.218,silver,brushed)
   }
   for(const t of [-6,-3,0,3,6]){
     detail.disc(X+t,y+3.465,rear,.089,.07,silver,brushed,16);
     detail.disc(X+t,y+3.429,rear,.046,.006,0xffedd2,luminous,16)
   }
 }
 function one(i,side){
   const y=level(i),z=front(i),x=X+4.5*side,id=[1,2,4].indexOf(i)*2+(side===1?1:0);
   const parent=group(names[id],building,x,y,z);const m=model(parent);
   const r={id,i,x,z,y,side,parent,slot:'r'+id,config:{...defaults(),...home8.flats[id]},lastInvite:0,touched:0};
   rooms.push(r);
   const rear=z-8.539;
   // Wall set back from a shared internal gallery. Centre opening leads to
   // the kitchenette, dry bathroom and bed. An occupied suite can be locked.
   for(let k of [-1,1])wall(x+2.69*k,rear,3.46,.197,y,YH,0xe1ddd4,stone);
   wall(x+side*4.426,z-7.33,.193,2.372,y,YH,warm,stone);
   for(let k of [-1,1])jamb(x+.978*k,y+1.57,rear,.091,3.193,.326,copper,brushed);
   shell.panel(x,y+3.961,rear,2.009,1.799,.203,0xe5d7bc,oak);
   bodyAt(x,rear,1.953,.209,y+3.043,y+4.82,'ceiling');
   const slide=group('电子门',parent,0,0,-8.748),door=model(slide,false);
   door.panel(0,1.523,0,1.936,3.043,.073,0xb89d7b,oak,.011);
   for(let s of [-1,1]){
     door.panel(-.804,1.398,.044*s,.074,.436,.021,0x5b5d57,brushed,.006);
     door.panel(-.804,1.399,.058*s,.033,.324,.009,0x343a39,brushed);
     door.panel(-.804,1.544,.066*s,.018,.007,.003,0xcce2d4,luminous);
     m.panel(.993,s===1?3.111:.012,-8.749,4.038,s===1?.113:.025,.088,0x686a68,brushed)
   }
   m.panel(.99,3.17,-8.739,4.232,.142,.264,ash,oak);
   m.panel(-1.934,1.535,-8.655,.092,.246,.043,0x454946,brushed,.006);
   m.panel(-1.934,1.613,-8.68,.049,.009,.008,0xc3dcdd,luminous);
   door.end();r.door=slide;
   block(x,z-8.748,1.949,.104,0,y,y+3.058,'room-door');r.lock=bounds.at(-1);r.doorTime=0;
   plaque(parent,-1.989,1.967,-8.674,'0'+(id+1)+'　'+names[id],'CLOUDFALL     SUITE',1.247,PI);
   curtainsAndSoffit(parent,r);linens(m,parent,r);kitchen(m,parent,r);
   m.end();visibility(parent,x,y+2,z-3.23,71);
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
    glazing(X+side*8.842,z-4.031,7.97,y,side,4);
    wall(X+side*8.826,z-9.515,.297,3.004,y,YH,cream,stone);
    jamb(X+side*8.819,y+2.33,z,.138,4.684,.188,smoke,brushed);
    for(let j=0;j<2;j++){
      let a=side*(5.174+2.475*j);
      m.panel(a,.079,-2.22,1.95,.158,.891,ash,oak,.016);
      m.panel(a,.317,-2.22,2.012,.337,.946,0xe2ddd0,wool,.072);
      m.panel(a,.752,-1.812,2.023,.856,.259,0xc5bda9,wool,.118);
      m.panel(a,.742,-3.872,1.962,.091,.969,lightOak,oak,.041);
      m.panel(a,.348,-3.872,.425,.697,.414,0x8a867e,brushed,.047);
      for(let h of [-1,1]){plate(m,a+h*.505,.788,-3.882+.027*h,warm);cup(m,a+h*.508+.287,.788,-3.626-.031*j,side===1?0x648189:0x996b55,0x875033,.6*h)}
      bodyAt(X+a,z-2.17,2.068,.973,y,y+.979,'seat');
      bodyAt(X+a,z-3.85,1.994,.984,y,y+.823,'seat');
      pendant(m,m,a,2.383+.082*sin(j+side),-3.88,4.784,.292);
    }
   }
   for(const k of [-1,1])wall(X+k*8.023,z+.103,1.576,.388,y,YH,cream,stone);
   glazing(X,z,14.48,y,0,6);
   m.panel(0,.569,-6.36,6.236,1.15,1.331,0xb49e82,oak,.064);
   m.panel(0,.088,-6.364,6.27,.171,1.36,silver,brushed,.022);
   m.panel(0,1.159,-6.36,6.5,.129,1.62,warm,stone,.057);
   m.panel(0,1.047,-5.667,6.318,.088,.105,ash,oak);
   bodyAt(X,z-6.36,6.49,1.622,y,y+1.21,'seat');
   for(let i=-4;i<=4;i++){

    if(kitchenSpace){
     const k=i*.622;
     plate(m,k,1.224,-6.207,0xf6d8a9);
     if(i===0)publicTray=traySelection(o,0,1.224,-6.207,1);
     else for(let j=0;j<3;j++)m.bulb(k+sin(j*2.1)*.067,1.321,-6.21+cos(j*2.1)*.061,.076,.063,.072,[0x9f3923,0xf1ae4d,0x779827][Math.abs(i+j)%3])
    }else book(m,i*.645,1.224,-6.36+.095*sin(i*1.541),.462,.607,i%2?0x60747a:0x996e58,.16*sin(3.846*i),.062)
   }
   for(let k of [-1,1])decor(o,3.573*k,2.326,-10.726,3.62,2.063);
   plaque(o,0,2.76,-10.691,kitchenSpace?'山居餐厨':'影像工作室',kitchenSpace?'TABLE   /   14 M':'PHOTOGRAPHY   /   32 M',2.4);
   m.end();
   action(X,y,z-4.32,3.481,kitchenSpace?'做双莓早餐':'翻看纪念册',kitchenSpace?()=>breakfast(chosen,true):Trips.album,()=>abs(P.y-y)<1.756);
   visibility(o,X,y+2,z-4.6,78)
 }
 for(let i=0;i<6;i++){
   const y=level(i),z=front(i);
   const depth=11.233;
   // Carry the floor through the gallery into the rear wall rebate.
   if(i<5)slab(X,z-5.259,18.432,depth+.158,y);
   else slab(X,z-5.18,18.432,depth,y);
   // Dark reveals, thin bronze trims, raised planters and a planted roof.
   shell.panel(X,y-.448,z+.226,18.423,.486,.61,0x736b5f,ipe,.047);
   shell.panel(X,y-.276,z+.549,18.318,.052,.053,0xa29e90,brushed);
   shell.panel(X,y+4.943,z-5.348,18.79,.313,depth+.681,0xd6c2a8,travertine,.062);
   bodyAt(X,z-5.348,18.79,depth+.68,y+4.75,y+5.12,'ceiling');
   if(i===5)wall(X+2.567,z-10.968,12.91,.237,y,4.841,warm,stone);
   else wall(X,z-10.968,18.049,.237,y,4.841,warm,stone);
   if(i!==5){
    shell.panel(X,y+5.366,z-.961,18.45,.479,3.827,0x76624d,frameMat,.05);
    shell.panel(X,y+5.679,z-.886,18.406,.214,3.683,0x575b4c,ipe,.044);
    terrace(i,y,z);
    for(let k=0;k<35;k++){
     let u=-8.625+k*.505+.121*sin(k*3.571+i*2.053);
     const pocket=.798+.218*sin(.41*k+.078*k*k+1.1*i);
     const offset=.295*sin(.747*k+1.39*i)-.071;
     wildStone.grow(X+u,y+5.66,z+offset+R8.rnd(-.73,.012),pocket*R8.rnd(.448,.859),k,1.08,k%3,.854);
     if(k%2===1)nursery.fern(X+u,y+5.721,z+offset+.024,pocket*R8.rnd(.463,.801),k,k%4)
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
     for(let k of [-1,1]){
       jamb(X+k*.85,y+1.486,z-10.788,.105,3.057,.12,silver,brushed);
       shell.panel(X+k*.39,y+1.458,z-10.801,.766,2.911,.053,0x999b94,brushed)
     }
     detail.panel(X+1.084,y+1.291,z-10.819,.133,.31,.078,0x323e40,brushed);
     detail.panel(X+1.084,y+1.323,z-10.776,.073,.047,.01,0xd5edea,luminous);
     jamb(X,y+1.488,z-10.851,1.667,2.968,.071,0x696862,brushed)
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
   const u=X+j*2.311;
   wall(u,-29.816,.443,2.184,2,3.924,0xd4d1c8,travertine);
   const post=X+j*2.417;
   shell.panel(post,2.162,-27.336,.508,.324,.549,cream,stone,.021);
   shell.panel(post,2.379,-27.336,.412,.152,.42,silver,brushed,.013);
   for(const dz of [-.103,.103])shell.panel(post,4.039,-27.336+dz,.336,3.256,.164,ash,oak,.012);
   shell.panel(post,5.677,-27.336,.416,.162,.473,silver,brushed,.011);
   bodyAt(post,-27.336,.507,.549,2,5.757);
   shell.panel(post,5.874,-28.976,.341,.358,4.116,0xaf987d,oak,.014);
   const a=X+j*.926;
   shell.panel(a,3.532,-30.706,1.842,3.066,.145,0xa2a59f,brushed,.018);
   shell.panel(a,3.546,-30.631,1.449,2.869,.011,0x858b86,brushed);
   shell.panel(X+j*1.958,3.601,-30.655,.174,3.204,.263,silver,brushed);
   shell.panel(X+j*1.944,3.438,-30.506,.08,.409,.041,0x344344,plain);
   shell.panel(X+j*1.944,3.514,-30.484,.043,.016,.005,0xbdeccf,luminous);
   // A recessed seat/fern pocket changes length on the two sides.
   const length=j<0?1.628:2.23,b=X+j*3.271,v=-27.83-j*.421;
   shell.panel(b,2.21,v,.859,.417,length,0xd6d1c6,travertine,.041);
   shell.panel(b,2.421,v,.737,.032,length-.143,0x524d41,ipe);
   shell.panel(b,2.47,v+length*.302,.926,.098,.411,ash,oak,.022);
   bodyAt(b,v,.905,length,2,2.52,'seat');
   for(let l=0;l<5;l++){
      const h=R8.hash(j*793,l+5);
      nursery.fern(b+.149*sin(2.13*l),2.406,v+length*(-.342+l*.115),.812+.566*h,5*h,l%4)
   }
   for(let i=0;i<7;i++){
     const x=X+j*(2.58+i*1.079);wildStone.crown(x,10.88+R8.rnd(-1.16,1.101),-29.91,1.32,1.537)
   }
 }
 // A continuous stone threshold meets a slatted, flush access deck.
 shell.panel(X,2.005,-30.378,4.164,.013,.511,0xaaa89f,stone);
 for(let j=0;j<20;j++)shell.panel(X,2.003,-30.002+j*.228,4.164,.012,.219,j%3?0xb5a28d:0xac9982,oak);
 for(let k of [-1,1])shell.panel(X+2.114*k,2.002,-27.835,.059,.011,4.549,silver,brushed);
 shell.panel(X,5.547,-30.738,4.222,.992,.314,cream,stone);
 shell.panel(X,5.076,-30.549,4.184,.072,.094,silver,brushed);
 plaque(building,X,5.531,-30.562,'云瀑山居','THE CASCADE   /   RESIDENCES',2.814);
 shell.panel(X,5.893,-27.324,5.732,.369,.338,0xa28d74,oak,.013);
 for(let j=-5;j<=5;j++)shell.panel(X+j*.552,6.132,-28.735,.121,.192,4.444,ash,oak);
 shell.panel(X,6.32,-28.693,6.158,.197,4.575,cream,stone,.024);
 shell.panel(X,6.304,-26.404,6.183,.246,.091,cream,plain);
 shell.panel(X,6.194,-26.491,6.114,.061,.037,silver,brushed);
 shell.panel(X,6.436,-28.72,6.129,.036,4.473,0x7e807c,brushed);
 bodyAt(X,-28.691,6.173,4.59,5.699,6.458,'ceiling');
 shell.panel(X,6.06,-29.013,4.416,.11,2.816,0xdbd1bd,oak);
 for(const j of [-1,1]){
    detail.disc(X+j*1.32,5.954,-28.931,.122,.115,silver,brushed,20);
    detail.disc(X+j*1.32,5.895,-28.931,.087,.004,0xffe5bb,luminous,20)
 }
 bodyAt(X,-30.712,4.297,.25,1.87,6.413);
 Trips.point('lodge','云瀑山居',X,2,-27.66,0,.071);
 action(X,2,threshold,3.59,'刷卡 · 进入云瀑山居',lift);
 detail.end();shell.end();furnishings.finish();wildStone.flush();setFrame();flush();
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

