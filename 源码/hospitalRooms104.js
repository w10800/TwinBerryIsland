// Differential room layouts, relative to the room door. Positive v is toward
// the corridor. Positions also register the actual furniture footprint once.
function HospitalRooms104(B,F,community){
 const {PI}=Math,ink=0x1c454b,steel=0x859ca3,clay=0xcd7355,ice=0xb5d6d2,oak=0xc7996f,milk=0xf5eee1;
 const accent=community?0x4e7666:0x126e76,main=community?'#395d4e':'#135a63',gold=0xffd99b;
 const use=(label,x,z,fn,r=1.3,info=null)=>B.action(label,x,z,r,fn,info);
 for(const room of F.rooms){
  const {l,r,t,b,x,z,title,type,number,dir,opening,tag,door}=room,s=type==="lobby"?1:dir,w=r-l,d=b-t;
  const angle=s>0?0:PI,pt=(u,v)=>[x+s*u,z+s*v];
  function box(u,y,v,a,h,c,color,mat='paint',solid=false,rad=0,turn=0){
   const [X,Z]=pt(u,v);
   B.box(X,y,Z,a,h,c,color,mat,rad,angle+turn);
   if(solid)B.hit(X,Z,a,c,Math.max(0,y-h/2-.015),y+h/2,'fixture',angle+turn)
  }
  function object(name,u,v,turn=0,h=0,solid=true){
   const [X,Z]=pt(u,v);B.prop(name,X,Z,angle+turn,h,solid)
  }
  function label(u,y,v,a,h,txt,bg=main,fg='#fff5dd',sub='',turn=0){
   if(txt==='~')sub=number*7+(community?11:0)+(turn<0?1:0);
   const [X,Z]=pt(u,v);B.sign(X,y,Z,a,h,angle+turn,txt,bg,fg,sub)
  }
  function interact(u,v,info,range=1.28,label=title){
   const [X,Z]=pt(u,v);
   const a=use(label,X,Z,info,range,number);
   if(!room.anchor||tag&&info.key===tag)room.anchor=a
  }
  function staff(u,v,key='RECEPTION'){
   const [X,Z]=pt(u,v);
   B.staff.push({x:X,z:Z,a:angle,key,number});
   B.hit(X,Z,.52,.56,0,1.76,'fixture',angle)
  }
  function art(u=0,v=.151-d/2){
   box(u,1.93,v,2.428,.99,.097,oak,'oak');
   label(u,1.93,v+.054,2.32,.887,'~',community?'#e0d6ba':'#b4d5d3','#91b6ab')
  }
  function desk(u,v,k=1.76,a=0){
   box(u,.757,v,k,.082,.787,oak,'oak',true,.032,a);
   for(const j of [-1,1])box(u+j*(k/2-.103)*Math.cos(a),.365,v-j*(k/2-.103)*Math.sin(a),.085,.73,.751,steel,'metal',true,0,a)
  }
  function file(u,v,k=1.6,mode='files',turn=0){
   const [X,Z]=pt(u,v);
   B.cabinet(X,Z,k,mode,angle+turn,number)
  }
  function counter(u,v,name,code,agent=true){
   object('station',u,v);object('pc',u+.986,v-.11,PI,1.011,false);
   object('books',u-1.096,v-.031,0,1.011,false);
   if(agent)staff(u,v-.94,code==='pharmacy'?'PHARMACY':'RECEPTION');
   label(u,2.491,v+.124,3.33,.663,name,main,'#ffeed2',number+'   /   '+(community?'NEIGHBOURHOOD':'HARBOR'));
   box(u,2.488,v+.072,3.416,.737,.086,oak,'metal');
   for(let j of [-1,1])box(u+j*1.41,3.36,v+.074,.023,1.043,.023,steel,'metal');
   interact(u,v+1.419,{kind:'task',key:code},1.548,name)
  }
  function sit(u,v,turn=0,what='窗边休息',bank=true){
   object(bank?'bank':'lounge',u,v,turn);
   const a=angle+turn,[X,Z]=pt(u,v),A=Math.sin(turn),D=Math.cos(turn);
   interact(u+A*.994,v+D*.994,{kind:'seat',x:X,z:Z,yaw:PI-a},1.047,what)
  }
  function plant(u,v,k=1){const [X,Z]=pt(u,v);B.plant(X,Z,k,number)}
  function basin(u,v,a=0){object('basin',u,v,a)}
  function lamp(u,v,k=1){
   box(u,3.881,v,1.515*k,.094,.557,steel);
   box(u,3.824,v,1.445*k,.035,.487,0xfff1d3,'light')
  }
  function bed(u,v,j,icu=false){
   object('headwall',u,v-1.864,0,0,false);object('bed',u,v);
   const a=j===1?-1:1;
   const code=number+' · '+(j===1?'B':'A');
   label(u-.756,1.841,v-1.713,.864,.243,code,main,'#fff5dd');
   box(u-.756,1.841,v-1.777,.921,.298,.105,milk,'metal');
   box(u-.756,1.841,v-1.857,.21,.142,.089,steel,'metal');
   label(u-.917,1.447,v-1.778,.373,.094,'呼叫',main,'#ffeed5');
   label(u+.077,.803,v+1.156,.365,.121,code,'#205761','#ffedc9');
   object('cabinet',u+a*.966,v-.766);
   if(icu)object('echo',u-a*.962,v-.19);
   else object('books',u+a*.966,v-.768,0,.835,false);
   if(!room.anchor)interact(u,v+1.998,{kind:'task',key:tag},1.24,title+' · 探望')
  }
  const edge=d*.5-.54,side=w*.5-.559;
  const publicHall=opening>6;
  // A narrow wood casing, contrasting kick and translucent observation strip.
  const signColor=/急诊|急症/.test(title)?'#a5483e':main;
  const signW=Math.min(w-.34,publicHall?3.3:2.19);
  for(let back of room.openBack?[0,1]:[0]){
   const j=(back?-1:1)*s*dir,v=j*d/2;
   box(0,2.88,v+j*.108,signW+.087,.594,.096,milk);
   label(0,2.88,v+j*.161,signW,.515,number+'  '+title,signColor,'#fff4de','',j<0?PI:0);
   if(!publicHall||back){
    const span=back?2.28:opening;
    for(let k of [-1,1]){
     box(k*(span/2+.039),1.317,v,.078,2.634,.232,accent);
     box(k*(span/2+.11),1.201,v+j*.104,.057,.306,.048,oak,'metal');
     if(!back&&w>=5.3){
      const d0=(w-span)/4;
      box(k*(span/2+d0),1.594,v+j*.084,d0*.91,.967,.025,ice);
      box(k*(span/2+d0),1.594,v+j*.106,d0*.76,.794,.028,0x547881,'glass')
     }
    }
    box(0,2.586,v,span,.12,.231,accent)
   }
  }
  if(w<7)lamp(0,0);else for(const j of [-1,1])lamp(j*w*.254,0);
  for(let j of [-1,1])box(j*(w/2-.104),.081,0,.052,.153,d-.278,0x839b99);
  box(0,.009,0,w-.191,.018,d-.174,
    /gym|garden|family|sun|dining|play|home/.test(type)?0xdfc4a1:
    /single|double|icu|child/.test(type)?0xe4e3d1:0xe2e8df,/gym|garden|family|sun|dining|play|home/.test(type)?'oak':'stone');
  // Layered ceiling and wall trim, window pockets and shore prints.
  for(const j of [-1,1]){
   box(0,3.786,j*(d/2-.186),w-.186,.268,.227,oak,'oak');
   box(j*(w/2-.231),3.742,0,.284,.356,d-.341,milk);
   box(j*(w/2-.329),3.549,0,.049,.028,d-.452,0xffe2ad,'light');
   if(w>5&&d>6&&Math.abs(x+s*j*w*.5)<26.991){
    box(j*(w/2-.117),.677,0,.069,1.171,d-.271,community?0xe0c59f:0xc0d5cb);
    box(j*(w/2-.119),1.283,0,.079,.057,d-.296,oak,'oak');
    for(let l=-2;l<=2;l++)box(j*(w/2-.153),.696,l*1.614,.02,1.093,.028,milk);
    if(!['files','store','stock','locker','rx','dock','theatre','icu'].includes(type)&&!(type==='lobby'&&j<0)){
     const a=-j*PI/2;
     box(j*(w/2-.124),2.15,.815,.091,1.024,2.711,oak,'oak');
     label(j*(w/2-.174),2.149,.815,2.574,.887,'~',community?'#f3cfaa':'#bad5dd','#77a790','',a)
    }
   }
  }
  if(d>8&&w>=5.24&&room.t!==-4.8){
   const v=type==='lobby'?1:-1;
   for(let i=0;i<4;i++)box(0,3.081+i*.144,v*(d/2-.302),w-.287,.041,.168,community?oak:steel,'metal');
   if(type!=='lobby'&&type!=='dock'&&type!=='triage'){
    for(let j of [-1,1])for(let i=0;i<4;i++){
     box(j*(w/2-.314-.128*i),2.118,-d/2+.337+.042*(i%2),.156,2.931,.102,
       i%2?0xf2ecdb:0xcbd4c7,'fabric')
    }
   }
  }
  if(type==='lobby'){
   // The central strip stays continuously clear from the approach to the lifts.
   const u=s*4.78;
   counter(-4.6*s,.611,'问询挂号','start');
   // The public counter faces the entrance. Seats face the call display.
   for(let j of [-1,1]){
    lamp(5.59*j,-2.46);lamp(5.59*j,2.45);
    plant(8.816*j,-3.39,1.07)
   }
   for(const i of [-1,1])for(const j of [-1,1])object('bank',u+1.38*i,.662+1.697*j,PI);
   interact(u-1.38,-2.164,{kind:'task',key:'wait'},1.26,'候诊 · 叫号屏');
   label(u,2.454,-3.212,3.22,.737,'候诊  ·  叫号屏','#203e4a','#afe8d8','WAITING   /   A 01      A 02');
   box(u,2.454,-3.276,3.295,.795,.107,ink);
   for(let i of [-1,1])box(u+i*1.221,3.349,-3.276,.022,1.015,.022,steel);
   object('kiosk',-7.612*s,-.592);interact(-7.612*s,.425,{kind:'guide'},1.041,'自助查询 · 楼层导览');
   object('chair',-8.514*s,1.881);
   label(0,3.018,-2.825,3.22,.632,'↑  客梯    ·    护理','#f1e4cc',main);
   box(0,3.018,-2.865,3.284,.703,.064,oak);
   for(let j of [-1,1])box(j*1.407,3.62,-2.876,.023,.56,.023,steel);
   // A fluted information wall, a book ledge and waiting-room rug.
   for(let i=0;i<25;i++)box(-9.819,1.774,-2.038+i*.16,.113,3.505,.061,i%2?accent:oak,'oak');
   box(-9.611,1.015,0,.312,.092,3.95,oak,'oak');
   for(let j of [-1,1]){
    for(let t of [-1,1]){
     box(j*4.961,.02,.391+t*2.851,6.884,.004,.058,community?0xbb8053:0x538880);
     box(j*4.961+t*3.422,.02,.391,.058,.004,5.662,community?0xbb8053:0x538880)
    }
    box(j*1.296,.023,0,.052,.008,8.827,accent);
    box(j*1.412,.023,0,.019,.009,8.827,oak);
    if(j===1)for(let k=0;k<8;k++)box(0,.021,-3.761+k*1.074,w-.246,.004,.013,0x9faead)
   }
   for(let i=-8;i<=8;i++)box(.2*i,3.689,0,.083,.167,8.511,oak,'oak');
   plant(7.613,1.651,.89);
   B.lobby(x,z,number);continue
  }
  switch(type){
   case 'triage':
    object('kiosk',-side,.61);object('chair',side,-1.898);plant(-side,-3.546,.811);
    desk(1.635,1.236,1.552);object('pc',1.843,1.208,PI,.779,false);staff(1.547,.408);
    interact(.033,2.131,{kind:'task',key:tag},1.344,title);break;
   case 'urgent':
    desk(-1.679,1.312,1.531);object('pc',-1.707,1.319,PI,.779,false);
    object('lounge',-1.62,2.452,PI);
    object('trolley',1.931,-1.815);object('echo',.882,-1.967);
    basin(-side,-edge+.163);file(-side,-1.773,1.753,'supply',PI/2);
    box(1.853,1.256,-.476,1.663,2.467,.107,ice,'paint',true);
    label(1.848,1.644,-.41,1.357,.464,'~','#dae8db','#86a68c');
    interact(.03,2.143,{kind:'task',key:tag},1.456,title+' · 留言');break;
   case 'consult':case 'child':case 'pre':case 'echo':
    desk(-.836,1.046,1.66);object('pc',-1.211,1.063,PI,.779,false);
    object('lounge',-.574,2.26,PI);object('lounge',-.707,.19);
    object(type==='pre'?'trolley':'exam',side-.22,-1.873);
    if(type==='echo')object('echo',side-1.207,-1.941);
    if(!room.openBack)basin(-side+.119,-edge+.015);
    else basin(-side+.021,-edge+1.161,PI/2);
    box(side-.74,1.299,-.429,2.358,2.554,.083,ice,'paint',true);
    box(side-1.918,1.294,-1.88,.112,2.548,2.996,milk,'paint',true);
    for(let j=0;j<11;j++)box(side-1.316+j*.17,1.339,-.368,.027,2.124,.046,milk);
    box(side-.516,1.613,-.315,1.429,.423,.083,accent,'oak');
    label(side-.516,1.613,-.265,1.381,.385,'检查区',main,'#fff5dd','PRIVACY');
    if(w>6.743)file(-side,-1.316,1.62,'files',PI/2);
    object('books',-.343,1.156,0,.779,false);
    if(type==='child')for(let j=0;j<4;j++)box(-side+.12,.256,1.122+.472*j,.43,.51,.429,[clay,ice,gold,accent][j],'paint',true,.093);
    interact(.655,1.976,{kind:'task',key:tag},1.485,title+' · 会面');break;
   case 'ct':case 'dr':
    if(type==='ct'){object(F.index?'mri':'ct',.37,F.index?-2.42:-1.96);object('scanTable',.37,-.138)}
    else {object('dr',.37,-1.963);object('exam',1.25,.489,PI/2)}
    file(-side,-1.697,1.647,'supply',PI/2);object('cart',side-.18,-1.689);
    desk(-side+.663,1.066);object('pc',-side+.381,1.03,0,.779,false);
    box(-side+.654,1.647,.617,1.995,1.582,.051,ice,'glass',true);
    box(-side+.654,1.633,.61,2.01,.052,.071,steel);
    interact(.097,2.33,{kind:'task',key:tag},1.431,'影像室 · 透光拼图');break;
   case 'theatre':
    object('surgical',0,-.544);object('lamp',0,-.544,0,2.11,false);
    object('echo',1.566,-1.435);object('cart',-1.644,-1.747);
    file(-side,-1.421,2.117,'supply',PI/2);file(side,-1.315,2.14,'supply',-PI/2);basin(-side,edge-1.5,PI/2);
    box(0,.025,-.54,3.034,.011,4.201,ice);
    break;
   case 'single':case 'double':case 'icu':{
    // A headwall service spine and two curtain tracks give the ward a
    // bed-sized centre aisle even with the visitor chairs in use.
    const two=type==='double'||type==='icu';
    const v=room.openBack?-1.354:-2.319;
    if(room.openBack){
     for(let j of [-1,1])box(j*1.95,1.261,v-1.986,2.647,2.521,.13,milk,'paint',true);
    }else box(0,1.103,v-1.991,w-.25,2.189,.162,milk,'paint',true);
    for(const j of two?[-1,1]:[-1]){
     const u=two?j*1.805:-1.811;
     bed(u,v,j,type==='icu');
     box(u,3.76,v,2.469,.052,2.557,steel,'metal');
     box(u,3.719,v,2.351,.048,2.479,milk);
     for(let i=0;i<6;i++)box(u+j*(1.039+(i%2)*.045),2.068,v-.99+.148*i,.068,3.228,.181,ice,'fabric',false,.022);
     box(u+j*1.073,3.704,v-.624,.1,.063,1.431,steel,'metal')
    }
    if(two&&!room.openBack){object('lounge',side-.276,.884,-PI/2)}
    if(!two){sit(2.16,-.834,-PI/2,'陪护座位',false);plant(2.64,-3.229)}
    object('chair',-side+.163,2.508,-.4);
    if(!room.openBack)basin(side+.041,2.7,-PI/2);
    if(!two&&!room.openBack){
     // A privacy curtain and an overhead recessed rail replace the old
     // print beside the equipment spine.
     for(let j=0;j<7;j++)box(2.324+j*.118,2.833,v-1.797,.149,1.293,.084,j%2?0xa6c9bf:0xcfded0,'fabric');
     box(2.682,3.553,v-1.819,1.189,.062,.146,steel,'metal')
    }
    break
   }
   case 'rx':case 'nurse':case 'imaging':
    counter(room.openBack?-1.523:0,.13,title,tag);
    if(!room.openBack)for(let j of [-1,0,1])file(j*2.384,-edge,2.242,'stock');
    else {
     file(-side,-1.691,2.17,'supply',PI/2);
     file(side,-1.734,2.179,'files',-PI/2);
     object(type==='nurse'?'cart':'kiosk',2.561,-.383);plant(side,3.279,.86)
    }
    if(type==='rx'){object('cart',side,-1.61);object('kiosk',-side,1.594)}
    break;
   case 'waiting':case 'sun':case 'dining':
    if(type==='waiting'){
     counter(-.2,-1.572,community?'家庭中心':'医技接待',null);
     for(let j of [-1,1])for(let i of [-1,1])sit(j*5.278,i*1.872,0,'候诊席')
    }else if(type==='dining'){
     for(let j of [-1,1])for(let i of [-1,1]){
      desk(j*4.875,i*1.924,2.21);for(let k of [-1,1])object('lounge',j*4.875+k*.593,i*1.924-.935);
      for(let k of [-1,1])object('tray',j*4.875+k*.593,i*1.924,PI,.779,false)
     }
    }else{
     for(let j of [-1,1]){
      sit(j*5.287,-2.76,0,'日光厅 · 看海');
      for(let i of [-1,1])object('lounge',j*5.287+i*1.665,-.73,-i*PI/2);
      box(j*5.287,.301,-.63,1.595,.6,.876,oak,'oak',true,.078)
     }
    }
    for(let j of [-1,1]){
     plant(j*7.801,-3.401,1.25);plant(j*7.801,3.013);
     file(j*8.345,.018,2.4,'files',-j*PI/2);lamp(j*6,-2.723);lamp(2*j,2.73)
    }
    B.lobby(x,z,number);break;
   case 'dock':
    object('cart',-side,-.946,PI/2);file(side,.032,2.094,'cartons',-PI/2);
    interact(0,.08,{kind:'task',key:'dock'},1.648,'收货 · 配送布草');break;
   case 'wash':case 'return':case 'plant':
    for(let j of [-1,1])object('washer',.743*j,-edge+.156);
    basin(-side,-.66,PI/2);object('cart',side-.061,1.014,-PI/2);
    if(type==='return')for(let i of [-1,1])box(i*.632,.542,-1.442,.851,1.08,.711,i===1?clay:steel,'metal',true,.07);
    if(type==='plant')for(let j=0;j<3;j++)box(0,3.427+j*.152,-edge-.09,w-.148,.066,.073,steel,'metal');
    break;
   case 'wc':
    object('toilet',-.714,-edge+.181);basin(.961,-edge);
    box(.944,1.6,-edge-.318,.868,.996,.049,0x95b6bd,'metal');
    for(let j of [-1,1])box(-.713+j*.452,.755,-edge+.216,.049,.046,.812,steel,'metal');
    break;
   case 'mobility':
    for(let j of [-1,1])object('chair',j*1.226,-.797);
    file(side,-.66,1.317,'linen',-PI/2);break;
   case 'locker':
    for(let j of [-1,1])file(j*side,-1.051,d<5?1.76:3.21,'locker',-j*PI/2);
    if(d>5)sit(0,-2.721);else object('lounge',0,-.947);break;
   case 'gym':case 'bike':case 'garden':case 'play':case 'home':case 'craft':case 'family':case 'mother':case 'tea':case 'class':case 'duty':
    if(type==='gym'){
     file(side,-1.626,2.19,'linen',-PI/2);
     for(let i=0;i<10;i++)box(-side-.316,.581+i*.191,-1.076,.058,.05,2.074,oak,'oak');
     for(let j of [-1,1])box(-side-.311,1.422,-1.076+j*.978,.128,2.07,.099,steel,'metal');
     object('walker',-1.799,-.662);object('walker',1.793,-.662);object('chair',-side,1.173)}
    if(type==='bike'){for(let j=0;j<3;j++)object('cycle',-1.939+j*1.931,-1.551,PI);object('walker',side,.338)}
    if(type==='garden'){for(let j of [-1,1])for(let i of [-1,0,1])plant(2.567*j,i*2.497,1+i*.225);sit(0,-3.051)}
    if(type==='class'){for(let j of [-1,1])for(let i of [-1,0,1])object('bank',1.656*j,i*1.436,PI);art(0,-3.91);box(0,1.713,-3.991,3.818,1.767,.099,ink,'paint',true)}
    if(type==='play'){object('stack',-.788,-1.21);object('stack',.849,-.971);for(let i=0;i<7;i++)box(-2.772+i*.831,.306,-2.449,.774,.593,.757,[accent,ice,clay,gold][i%4],'paint',true,.139);sit(-2.211,.224,PI/2,'绘本长椅');file(side,-.344,2.063,'files',-PI/2)}
    if(/home|family|craft|mother|tea|duty/.test(type)){
     sit(-side+.334,-.71,PI/2,'休息座椅',false);
     desk(.241,-.531,1.432);object('lounge',.307,-1.414);
     file(side,-1.483,2.481,'files',-PI/2);
     if(type==='duty')object('exam',-1.324,-3.117,PI/2);
     if(type==='home'||type==='tea'){basin(-1.198,-edge);object('washer',1.054,-edge+.11)}
     if(type==='mother')object('exam',-1.24,-2.839,PI/2);
     if(type==='craft')for(let i=0;i<6;i++)box(-.201+i*.162,.862,-.43,.13,.123,.129,[clay,ice,gold][i%3],'paint',false,.015);
     if(type==='family')plant(-side+.206,2.602)
    }
    if(type!=='garden'&&type!=='family')plant(side-.09,3.234,.93);
    break;
   case 'office':case 'read':case 'lab':case 'sample':
    desk(0,-.626,Math.min(2.6,w-1.24));object('pc',.264,-.632,0,.779,false);
    object('lounge',.36,.24,PI);
    if(w>5){
     file(-side,-1.168,2.14,'files',PI/2);
     if(type==='lab'||type==='sample'){
      desk(0,-3.596,3.231);for(const j of [-1,0,1])object('scope',j*.89,-3.557,0,.779,false);
      basin(side,-.176,-PI/2)
     }else{
      if(type==='read')for(const j of [-1,1])object('pc',j*.75+.264,-.716,0,.779,false);
      file(side,-1.41,2.145,'files',-PI/2);sit(-side+.48,2.038,PI/2,'会谈席',false)
     }
    }
    break;
   case 'files':case 'store':case 'stock':
    for(const j of [-1,1])file(j*side,d<5?-.316:-.988,d<5?2.624:4.79,
     type==='files'?'files':type==='store'?'linen':'supply',-j*PI/2);
    if(d>5){object('cart',-1.093,2.307);file(0,-edge,2.016,'cartons')}
    break;
   default:throw Error('Unknown clinic room '+type)
  }
  if(!room.anchor||tag&&!room.anchor.info.key){
   interact(0,d/2-.91,{kind:'task',key:tag},1.22,title+' · 查看')
  }
 }
}
