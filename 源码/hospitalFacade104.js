// Parallel offsets follow the same parametric cornice as the fascia. A
// scalloped tile arcade distinguishes the community centre from the long
// aluminium shade wings and the set-back glass lantern of the main hospital.
function HospitalFacade104(B,N,community,title,far){
 const {PI,sin,cos}=Math,H=N*4.2;
 const sand=community?0xf4dabe:0xe5eadd,ink=community?0x375e52:0x1d4858,wall=community?0xc98563:0x92b8b7;
 const eave=community?0xe8b583:0xede7d7,edge=community?0x935739:0x297786,glint=0xffdea2,white=0xf4eddf,lead=0x83999e;
 const q=B.box,h=B.hit,pole=B.pole;
 function card(x,y,z,w,d,H,c,m='paint'){q(x,y,z,w,H,d,c,m)}
 function wave(x){return community?.42+.78*(.5+.5*cos(x*PI/4.5)):1.3+.635*cos(x*.231)}
 function ribbon(y,front,depth,thick,top,lip,light){
  const n=far?26:82;
  for(let j=0;j<n;j++){
   const a=-27.161+j*54.322/n,b=-27.161+(j+1)*54.322/n;
   const pa=[a,y,front+wave(a)*depth],pb=[b,y,front+wave(b)*depth],A=[a,y,17.88],C=[b,y,17.88],up=p=>[p[0],p[1]+thick,p[2]];
   B.face(pa,pb,up(pb),up(pa),lip);
   B.face(up(pa),up(pb),up(C),up(A),top);
   B.face(A,C,pb,pa,top);
   if(j===0)B.face(A,pa,up(pa),up(A),top);
   if(j===n-1)B.face(pb,C,up(C),up(pb),top);
   if(light){
    const offset=(p,d)=>[p[0],p[1]+d,p[2]+.021];
    B.face(offset(pa,.054),offset(pb,.054),offset(pb,.094),offset(pa,.094),glint,'light')
   }
  }
 }
 if(far){
  card(0,H/2,0,53.92,35.95,H,ink);
  for(let i=0;i<N;i++){
   ribbon(3.685+i*4.2,18.31,1,.596,eave,sand);
   for(const j of [-1,1]){
    card(j*27,3.68+i*4.2,0,.683,36.35,.928,sand);
    card(0,3.68+i*4.2,j*18,54,.681,.928,sand);
    card(j*18,.5*H,18.49,2.228,1.15,H,wall)
   }
  }
  card(0,H-.067,0,54.14,36.321,.282,community?0xc4b193:0xbfc5bf);
  HospitalRoof104(B,null,community,H+.074);
  card(0,3.301,20.796,16.64,5.676,.507,eave);
  return
 }
 // At the ground floor the sill disappears at the three open portals.
 for(let k=0;k<N;k++){
  const y=k*4.2;
  for(let j of [-1,1]){
   const segments=k?[[-27,27]]:j>0?[[-27,-20.61],[-17.39,-2.467],[2.467,27]]:[[-27,17.68],[20.32,27]];
   for(const [l,r] of segments){
    const w=r-l,x=(l+r)/2,v=18*j;
    const base=k?.84:.373;
    card(x,y+base/2,v,w,.256,base,sand,'stone');
    card(x,y+base,v,w,.319,.052,lead,'metal');
    card(x,y+(base+3.39)/2,v,w,.039,3.39-base,0x77b4c4,'glass');
    card(x,y+2.892,v,w,.181,.069,lead,'metal');
    card(x,y+3.676,v,w,.291,.594,ink);
    card(x,y+3.391,v,w,.254,.077,edge);
    const m=Math.ceil(w/2.578);
    for(let i=0;i<=m;i++){
     const X=l+w*i/m;
     card(X,y+1.826,v,.095,.214,3.46,ink,'metal');
     card(X,y+1.826,v+.139*j,.042,.068,3.465,lead)
    }
   }
   card(j*27,y+.454,0,.267,36,.908,sand,'stone');
   card(j*27,y+2.122,0,.04,36,2.438,0x86b8be,'glass');
   card(j*27,y+3.63,0,.254,36,.579,ink);
   card(j*27,y+3.983,0,.934,36.55,.631,eave,'stone');
   card(0,y+3.989,-18,54,.905,.612,eave,'stone');
   for(let m=-8;m<=8;m++){
    card(j*27.001,y+2.094,2.228*m,.226,.081,2.646,lead,'metal');
    if(m%2===0)card(j*27.262,y+1.87,2.228*m,.38,.214,3.745,wall)
   }
   for(let x of [5.45,10.72,15.88,21.46,26.85])card(j*x,y+1.864,-18.196,.411,.357,3.728,wall)
  }
  ribbon(y+3.676,18.31,1,.568,eave,sand,true);
  for(let i=-12;i<=12;i++){
   const x=i*2.23;
   if(k===0&&(Math.abs(x)<8||Math.abs(x+19)<4.952))continue;
   if(community){
    if(i%2!==0)continue;
    card(x,y+1.883,18.538,.339,.708,3.741,edge,'oak');
    // Timber fins fan into an arcade, springing from the upright.
    for(const j of [-1,1])if(Math.abs(x+j*2.23)<27)for(let s=0;s<6;s++){
     const P=t=>[x+j*2.23*(1-cos(t*PI/12)),y+2.21+1.562*sin(t*PI/12),18.782];
     pole(P(s),P(s+1),.107,edge,'oak')
    }
   }else{
    for(let j of [-1,1]){
     const offset=Math.sin((i+k)*.69)*.49+j*.111;
     q(x+offset,y+1.916,18.497,.104,3.707,.781,i%3?wall:edge,'metal',0,.43*sin(i*.371))
    }
   }
  }
 }
 // Recessed spandrels, lighting coves and end returns carry the roof
 // rhythm down to the street. More opaque screens protect imaging windows.
 for(let i=0;i<N;i++){
  const y=i*4.2;
  for(let j of [-1,1]){
   const v=18*j;
   card(0,y+3.44,v+j*.204,54.077,.18,.097,lead,'metal');
   card(0,y+3.318,v-j*.366,53.81,.31,.078,glint,'light');
   for(let k=0;k<12;k++){
    const x=-24.75+k*4.5;
    if(!i&&j>0&&x<9)continue;
    if(!i&&j<0&&x>15)continue;
    const opaque=(j<0&&x<-11&&i<2)||i===2&&!community;
    if(opaque){
     card(x,y+1.499,v-j*.213,4.451,.065,1.592,0x92acae);
     for(let t=0;t<6;t++)card(x,y+.944+.19*t,v+j*.215,4.426,.177,.052,lead,'metal')
    }
    if((k+i*3)%4===0||community&&k%3===0){
     for(let t=0;t<6;t++)card(x-1.764+.181*t,y+1.969,v+j*.255,.078,.308,2.817,community?0x935539:0x346373,'oak')
    }
    card(x,y+3.36,v-j*.646,3.231,.042,.105,(i+k)%3?glint:0xfff1dc,'light')
   }
  }
 }
 // The public portal is wrapped in cast stone reveals and a timber return.
 for(const j of [-1,1]){
  const a=j*8.494;
  card(a,1.614,18.436,.467,1.139,3.352,wall,'stone');
  h(a,18.436,.467,1.139,-.06,3.306,'pier');
  for(let i=0;i<8;i++)card(a+j*(.436+i*.137),1.628,18.493,.057,.711,3.293,edge,'oak');
  h(a+j*.906,18.493,1.062,.72,-.06,3.308,'pier');
  const v=community?21.777:21.063;
  card(j*6.106,3.022,v,2.89,.214,.147,lead,'metal');
  for(let i=0;i<7;i++)card(j*(4.901+i*.401),3.118,20.438,.129,4.437,.155,community?edge:lead,'oak')
 }
 // Glass headlights extend over each entrance, which always has a clear path.
 for(const [x,j,w,txt] of [[0,1,4.934,'门诊入口'],[-19,1,3.22,community?'急症接待':'急诊入口'],[19,-1,2.64,'后勤收发']]){
  const z=18*j,color=x<0?0xae5548:ink;
  card(x,3.45,z,w,.327,1.009,ink);
  for(const s of [-1,1]){
   card(x+s*(w/2+.128),1.5,z,.239,.413,3.05,color,'metal');
   card(x+s*(w/2+.211),1.369,z+j*.216,.043,.035,2.588,glint,'light');
   // Held-open automatic leaves stack over the adjacent fixed glazing.
   card(x+s*(w*.69+.31),1.482,z+j*.25,w*.368,.059,2.826,0x80afba,'glass');
   card(x+s*(w*.69+.31),1.027,z+j*.288,w*.368,.021,.139,edge);
   card(x+s*(w*.69+.31),.144,z+j*.258,w*.368,.099,.114,lead,'metal');
   h(x+s*(w/2+.128),z,.239,.463,0,3.048,'doorPocket10')
  }
  const span=x===0?16.92:x<0?9.456:6.236,depth=j===1?5.169:3.148;
  card(x,3.356,z+j*depth/2,span,depth,.364,color,'metal');
  card(x,3.568,z+j*depth/2,span+.216,depth+.114,.129,eave);
  h(x,z+j*depth/2,span+.216,depth+.114,3.112,3.633,'slab');
  card(x,3.273,z+j*(depth+.108),w+.75,.235,.91,color);
  B.sign(x,3.286,z+j*(depth+.241),w+.491,.759,j>0?0:PI,txt,x<0?'#aa4d42':community?'#3d6252':'#1c4654','#fff6dc',x<0?community?'URGENT CARE':'EMERGENCY':x===0?'OUTPATIENT':'DELIVERIES');
  for(let t of [-1,1]){
   const u=x+t*(span/2-.782),v=z+j*(depth-.941);
   card(u,1.521,v,.294,.391,3.223,lead,'metal');
   h(u,v,.314,.421,-.08,3.356,'pier');
   for(let a of [-1,1])pole([u,1.989,v],[u+1.397*a,3.251,v],.105,eave,'metal');
   card(u,.16,v,.482,.51,.48,ink,'metal');
   for(let a=1;a<5;a++)card(x+t*(.43+a*.633),3.135,z+j*depth*.531,.152,depth*.772,.095,a===3?glint:eave,a===3?'light':'oak')
  }
 }
 // The detailed and distant roof share a single datum and pitched silhouette.
 card(0,H-.067,0,54.478,36.611,.282,community?0xc4b193:0xbfc5bf,'stone');
 h(0,0,54.478,36.611,H-.208,H+.074,'slab');
 for(let j of [-1,1]){
  card(j*27.149,H+.339,0,.176,36.531,.582,ink,'metal');
  card(0,H+.339,j*18.199,54.446,.139,.588,ink,'metal')
 }
 if(!community){
  // An asymmetrical glazed lantern at the east end meets the ribbon eaves.
  for(let x of [18.341,23.637]){
   card(x,H*.511,19.101,.443,1.87,H*1.022,ink,'metal');
   h(x,19.101,.443,1.87,-.06,H*1.022,'pier')
  }
  for(let k=0;k<N;k++){
   card(20.989,.489+k*4.2,19.936,5.26,.237,.977,edge,'metal');
   card(20.989,2.228+k*4.2,19.972,5.26,.073,2.645,0x72a1b4,'glass');
   for(let i=-3;i<=3;i++)card(20.989+.698*i,k*4.2+2.185,20.039,.046,.194,2.977,lead,'metal');
   card(20.989,3.781+k*4.2,19.646,5.69,1.637,.81,ink)
  }
  h(20.989,19.029,5.23,2.058,-.06,H,'outer');
  card(20.989,H+.451,19.088,5.921,2.347,.315,eave)
 }
 h(0,18.403,16.581,.513,H-.518,H+1.921,'outer');
 const Y=H+.696;
 card(0,Y,18.403,16.581,.419,2.428,ink,'metal');
 B.sign(.981,Y,18.621,13.727,1.994,0,title,community?'#375e52':'#1d4858','#fff4da',community?'COMMUNITY   /   CARE':'ISLAND   /   GENERAL HOSPITAL');
 for(const [w,H] of [[1.451,.416],[.416,1.451]])card(-6.746,Y,18.691,w,.206,H,glint,'light');
 // A continuous paved forecourt and rear dock. The 60 mm lobby step is flush
 // with the mat. The acute lane never crosses the central pedestrian strip.
 card(0,-.143,0,67.948,57.942,.166,0xc1b8a9,'stone');
 h(0,0,67.948,57.942,-.226,-.06,'slab');
 for(const [x,z,w,d] of [[-19,23.56,9.612,10.772],[30.95,.027,5.964,57.814],[18.263,-24.098,19.429,9.616]]){
  card(x,-.056,z,w,d,.012,0x879190);
  for(let j of [-1,1])card(x+j*(w*.5-.166),-.043,z,.124,d-.129,.009,white)
 }
 for(let j=0;j<8;j++)card(0,-.041,26.366+j*.322,6.024,.134,.013,white);
 for(let j of [-1,1]){
  card(2.214*j,-.048,23.61,.188,10.057,.015,lead);
  for(let m=0;m<8;m++)card(j*11.113,-.045,18.813+1.315*m,13.189,.025,.013,lead)
 }
 for(const x of [-11.872,11.184,24.665,-29.415]){
  const z=x===-29.415?7.186:24.196;
  card(x,.198,z,3.232,3.651,.509,sand,'stone');h(x,z,3.232,3.651,-.06,.491,'fixture');
  card(x,.466,z,2.952,3.36,.061,0x527355);
  B.tree(x,.497,z,community);
  if(x>-15){
   for(let t of [-1,1]){
    card(x+t*1.021,.162,z+2.092,.208,.557,.451,lead);
    card(x,.457,z+2.092,2.743,.592,.148,eave,'oak')
   }
   h(x,z+2.092,2.743,.592,-.06,.53,'fixture')
  }
 }
 for(const [x,z] of [[5.967,24.648],[-25.097,22.781],[23.656,-20.978]]){
  card(x,1.339,z,1.967,.341,2.796,ink,'metal');
  h(x,z,1.967,.341,-.06,2.743,'fixture');
  for(let j=0;j<3;j++)B.sign(x,2.188-j*.698,z+.179,1.883,.52,0,
   x<0?['急诊  →','←  停靠','门诊  →'][j]:x<10?['←  门诊','←  急诊','后勤  →'][j]:['←  物资','←  入口','车道  →'][j],'#244956','#ffead1')
 }
}

// Roof datum = top face of the slab. Only the public car reaches RF.
// The community roof retains the original five street gables. Three slopes
// terminate at the garden return and the two end bays continue to the rear.
function HospitalRoof104(B,R,valley,offset=0){
 const {PI,sin,cos,abs,hypot,max}=Math,far=!R;
 const pine=valley?0x355749:0x205460,teal=valley?0x587b67:0x397e82;
 const clay=valley?0xa85c40:0xa17143,oak=valley?0xbd895a:0xc5986a,cream=0xe9dec6;
 const gray=0x7a9193,shadow=0x3b4d52,white=0xeee9dc,gold=0xe4ad57,ice=0xb5c9c5;
 const box=(x,y,z,w,h,d,col,m='paint',angle=0)=>B.box(x,y+offset,z,w,h,d,col,far?'paint':m,0,angle);
 const hit=(x,z,w,d,lo,hi,k='fixture',a=0)=>{if(!far)B.hit(x,z,w,d,lo,hi,k,a)};
 const pole=(a,b,r,c,m='metal',n=7)=>{if(!far)B.pole(a,b,r,c,m,n)};
 const face=(pts,c,m='paint')=>B.face(...pts.map(([x,y,z])=>[x,y+offset,z]),c,far?'paint':m);
 const sign=(x,y,z,w,h,a,text,bg='#264c50',fg='#ffefd4',en='')=>{if(!far)B.sign(x,y,z,w,h,a,text,bg,fg,en)};
 const roofLimit=valley?2.406:2.486;
 // Expansion joints on the gravel deck, shallow channel covers near the stage.
 if(!far){
  for(let i=-8;i<=8;i++)box(3*i,.005,0,.023,.008,35.995,0x8f9489);
  for(let i=-5;i<=5;i++)box(0,.006,3*i,53.916,.009,.024,0x8f9489);
  for(let side of [-1,1]){
   box(0,.017,side*17.395,53.112,.026,.217,gray,'metal');
   for(let i=-6;i<=6;i++)box(i*4.144,.034,side*17.394,.388,.018,.281,shadow,'metal')
  }
 }
 // The flat maintenance substrate is divided at the flashings; fall lines
 // collect in the dark recessed gutters at each folded eave.
 const pitch=10.711,half=pitch*.5,crest=2.309,low=.287;
 if(valley)for(let j=-2;j<=2;j++){
  const x=j*pitch,back=abs(j)===2?-17.81:11.891,front=17.88;
  for(const side of [-1,1]){
   const edge=x+side*half,Y=u=>crest+(low-crest)*u;
   const pts=[[x,crest,back],[x,crest,front],[edge,low,front],[edge,low,back]];
   if(side<0)pts.reverse();
   face(pts,(j+side)%2?0xa9573a:0xb26545);
   if(far)continue;
   B.slope(.335,pts);
   for(const end of [-1,1]){
    const z=end===1?front:back;
    const gable=[[x,crest,z],[x,.004,z],[edge,.004,z],[edge,low,z]];
    if(end*side<0)gable.reverse();
    face(gable,end>0?0xbc7954:0xbd8963);
    pole([x,crest,z],[edge,low,z],.084,0xe6b882,'oak');
    for(let n=0;n<9;n++){
     const t=(n+.5)/9,h=Y(t)-.076;
     box(x+side*t*half,h*.5,z+.062*end,.074,h,.133,clay,'oak')
    }
   }
   for(let t=1;t<=7;t++){
    const u=t/8,X=x+side*half*u,h=Y(u)+.019;
    pole([X,h,back],[X,h,front],.031,0xd18c60,'metal',5)
   }
   // Discrete low heel walls fill only under the skin. They feed the
   // skyline field while the continuous surface handles slope contact.
   for(let q=0;q<7;q++){
    const u=(q+.5)/7;
    hit(x+side*half*u,(front+back)*.5,half/7,front-back,0,Y((q+1)/7)-.164,'outer')
   }
   if(side===1||j===-2){
    const mid=(front+back)*.5;
    box(edge,.287,mid,.179,.081,front-back,shadow,'metal');
    box(edge,.337,mid,.121,.028,front-back,gray,'metal')
   }
   // Two flush banks of blue-grey photovoltaic modules on the long slopes.
   if(abs(j)===2&&side===-1){
    for(const row of [-10.6,-1.46,7.68])for(let i=0;i<4;i++)for(let v=0;v<2;v++){
     const u0=.137+.363*v,u1=u0+.345,b=row-3.88+i*1.977;
     const p=(u,z)=>[x+side*u*half,Y(u)+.079,z];
     const pv=[p(u0,b),p(u1,b),p(u1,b+1.89),p(u0,b+1.89)];
     face(pv,(i+v)%2?0x324e67:0x405976,'metal');B.slope(.097,pv);
     for(const u of [u0+.04,u1-.04])box(x+side*u*half,Y(u)+.036,b+.944,.063,.081,1.817,gray,'metal');
     for(const k of [u0,u1])pole(p(k,b),p(k,b+1.89),.027,ice,'metal',5);
     for(const z of [b,b+1.89])pole(p(u0,z),p(u1,z),.023,ice,'metal',5)
    }
   }
  }
  pole([x,crest,back],[x,crest,front],.081,0xe2a46b);
 }
 // Walkable service cabinet, with louvres and fan guards over the actual
 // coil housings. Cable and water circuits remain inside the plant perimeter.
 function fan(X,Z,y,rad){
  const position=(r,t,h)=>[X+r*cos(t),y+h,Z+r*sin(t)];
  pole([X,y-.012,Z],[X,y+.043,Z],rad,shadow,'paint',20);
  pole([X,y+.043,Z],[X,y+.147,Z],.202,ice,'metal',12);
  for(let k=0;k<6;k++){
   const a=k*PI/3;
   face([position(.136,a,.081),position(.203,a+.79,.094),position(rad*.88,a+.496,.11),position(rad*.86,a-.156,.069)],gray,'metal');
   pole(position(.164,a,.15),position(rad,a,.15),.019,white,'metal',5)
  }
  for(let n=0;n<16;n++){
   const a=PI*n/8,b=PI*(n+1)/8;
   for(const r of [.56,1])pole(position(rad*r,a,.16),position(rad*r,b,.16),r===1?.043:.015,r===1?ice:gray,'metal',5)
  }
 }
 const lineZ=valley?-9.61:-8.718;
 for(const side of [-1,1]){
  const X=side*(valley?6.74:7.173),Z=lineZ,W=valley?7.12:8.31,D=valley?4.261:5.49;
  box(X,.109,Z,W+.45,.218,D+.35,gray);
  box(X,1.039,Z,W,1.676,D,pine);
  box(X,1.917,Z,W+.23,.14,D+.23,ice);
  if(!far){
   hit(X,Z,W+.45,D+.35,0,2.198,'outer');
   R.plant.push({x:X,z:Z,w:W,d:D});
   for(const j of [-1,1]){
    for(let k=0;k<7;k++)box(X,.421+k*.198,Z+j*(D*.5+.028),W-.111,.063,.143,k%2?gray:ice,'metal');
    for(let k=-2;k<=2;k++)box(X+k*(W-.163)/4,1.043,Z+j*(D*.5+.116),.074,1.685,.104,white,'metal');
    for(const t of [-1,1]){
     const u=X+j*W*.235,v=Z+t*D*.241;
     fan(u,v,1.987,valley?.814:.986)
    }
    box(X+j*(W*.5+.013),1.033,Z,.119,1.521,D-.121,teal,'metal');
    for(let k=-3;k<=3;k++)box(X+j*(W*.5+.091),1.028,Z+k*.514,.078,1.452,.067,leadColor(k),'metal')
   }
   sign(X,1.292,Z+D*.5+.176,1.495,.361,0,side===-1?'AHU   01':'AHU   02');
   const back=Z-D*.5-.851;
   for(let i=0;i<2;i++){
    const x=X+side*(.637+i*.444),z=back-.43*i,c=i?0xb2764c:0x729495;
    pole([x,.68,Z-D*.5],[x,.68,z+.178],.132,c);
    pole([x,.68,z+.178],[x-side*.19,.68,z],.132,c);
    pole([x-side*.19,.68,z],[side*1.81,.68,z],.132,c);
    pole([side*1.81,.68,z],[side*1.81,.052,z],.132,c);
    for(let k=0;k<3;k++){
     const u=side*(2.186+k*1.832);
     pole([u-.049,.68,z],[u+.049,.68,z],.163,gray);
     box(u,.278,z,.111,.555,.124,shadow,'metal')
    }
   }
   const farEnd=abs(X)+1.34;
   hit(side*(farEnd+1.594)*.5,back-.204,farEnd-1.594,1.641,0,.858);
   hit(X+side*.842,Z-D*.5-.611,.817,1.317,0,.858);
   // Weatherproof inspection hatch with a pull, label and striped jamb.
   const u=X-side*(W*.5+.116);
   box(u,1.038,Z,.092,1.462,1.364,shadow,'metal');
   box(u-side*.061,1.039,Z,.039,1.303,1.216,gray,'metal');
   box(u-side*.109,1.007,Z+.366,.06,.308,.072,cream,'metal');
   sign(u-side*.088,1.367,Z,1.035,.316,-side*PI*.5,side===1?'机组 02':'机组 01','#254459','#ffeca7');
   for(let i=0;i<9;i++)box(u-side*.077,.203,Z-.664+i*.161,.058,.095,.095,i%2?shadow:gold,'metal');
   hit(u-side*.055,Z,.126,1.36,.129,1.813);
   for(const j of [-1,1]){
    const u=X+W*.361*j;
    box(u,.266,Z+D*.5+.268,.364,.458,.558,gray,'metal');
    box(u,.519,Z+D*.5+.268,.392,.066,.577,gold,'metal')
   }
  }
 }
 function leadColor(k){return k%2?gray:ice}
 // A penthouse above the public car, aligned with the 4.8 m door axis.
 const H=roofLimit;
 box(-4,H*.486,2.409,4.245,H*.972,4.739,pine);
 box(-4,H-.066,2.409,4.714,.132,5.041,cream);
 hit(-4,2.409,4.245,4.739,0,H,'shaft');
 if(!far){
  for(let j=0;j<7;j++){
   box(-5.774+j*.59,H+.003,2.386,.03,.006,4.79,gray,'metal')
  }
  for(let s of [-1,1]){
   box(-4+s*.586,1.094,4.804,1.157,2.143,.047,0x99acac,'metal');
   box(-4+s*1.246,1.086,4.841,.071,2.168,.064,0xffdb9c,'light');
   box(-4+s*1.624,1.187,4.862,.324,.65,.117,teal,'metal');
   box(-4+s*1.624,1.173,4.93,.113,.113,.03,0xffefb4,'light');
   for(let j=0;j<11;j++)box(-4+s*2.175,1.153,.241+j*.423,.115,2.234,.105,oak,'oak')
  }
  sign(-4,2.223,4.851,2.026,.234,0,'RF    ·    客  梯');
  const stop={...R.toWorld(-4,6.55),y:R.y+.048,yaw:PI-R.angle,pitch:-.046};
  R.arrival=stop;R.lifts.push({dir:1,x:-4,z:4.8,front:6.55,stop,name:'病床及客梯'});
  B.action('屋顶客梯 · 选择楼层',-4,6.55,1.928,{kind:'lift',which:1},null)
 }
 const width=valley?12.5:17.564,front=valley?6.55:12.216;
 function walk(x,z,w,d,technical=false){
  box(x,.024,z,w,.048,d,technical?0xa1a9a4:oak,technical?'paint':'oak');
  if(far)return;
  hit(x,z,w,d,0,.048,'slab');R.walks.push({x,z,w,d,technical});
  const cross=w>d,hx=cross?1:0,hz=1-hx;
  const n=Math.ceil(max(w,d)/(technical?2.12:.694));
  for(let k=1;k<n;k++){
   const t=(k/n-.5)*max(w,d);
   box(x+hx*t,.052,z+hz*t,cross?.024:w-.109,.008,cross?d-.109:.024,technical?gray:clay)
  }
  for(let j of [-1,1]){
   const k=j*(Math.min(w,d)*.5-.08);
   box(x+hz*k,.054,z+hx*k,cross?w:.081,.009,cross?.081:d,technical?gold:cream)
  }
 }
 // Maintenance branch through the gate. A separate public promenade
 // passes in front of the lift and returns around paired planting beds.
 walk(0,6.55,2*width+2.22,2.22);
 walk(0,-4.4645,2.128,19.809,true);
 walk(0,-15.294,22.88,1.852,true);
 for(let s of [-1,1])walk(s*6.401,-4.629,10.674,1.961,true);
 for(let s of [-1,1]){
  if(valley)walk(s*width,1.567,2.22,7.746);
  else walk(s*width,.411,2.22,10.058);
  if(!valley){
   walk(s*width,9.375,2.22,3.43);
   walk(s*width,-10.062,2.22,10.888,true)
  }
 }
 if(!valley){
  walk(0,front,2*width+2.22,2.25);
  walk(0,9.375,2.128,3.43)
 }
 // A shallow planting return with a twig canopy and shadowed leaf folds.
 function planter(x,z,w,d,seed,perennial){
  const cap=perennial?.508:.377;
  box(x,cap*.5,z,w,cap,d,cream,'stone');
  box(x,cap+.028,z,w-.157,.076,d-.157,perennial?0x547252:0x748757);
  hit(x,z,w,d,0,perennial?1.618:.956);
  if(far){box(x,.556,z,w-.236,.413,d-.224,0x627f54);return}
  for(const sign of [-1,1]){
   box(x,cap*.87,z+sign*d*.5,w-.109,.046,.041,clay,'oak');
   box(x+sign*w*.5,cap*.87,z,.042,.046,d-.11,clay,'oak')
  }
  const n=Math.ceil(w*d*.77);
  for(let j=0;j<n;j++){
   const X=x+(R8.hash(j+seed,1)-.5)*(w-.68),Z=z+(R8.hash(j+seed,2)-.5)*(d-.68);
   const h=cap+.144+.21*R8.hash(j,seed);
   if(j%2){
    const a=[X-.384,cap+.065,Z-.137],b=[X-.22,h+.052,Z+.184],c=[X+.242,h+.037,Z+.26],e=[X+.317,cap+.071,Z-.163];
    face([a,b,c,e],j%3?0x739453:0x9da865,'oak')
   }
   for(let m=0;m<5;m++){
    const a=m*2.417+j*1.335,r=.268+.209*R8.hash(m,j);
    const end=[X+sin(a)*r,h+.044,Z+cos(a)*r];
    const p=[X,cap+.044,Z],q=[X+sin(a)*r*.661,h+.168,Z+cos(a)*r*.661];
    for(let sign of [-1,1]){
     const b=[q[0]+sign*.172*cos(a),h+.078,q[2]-sign*.172*sin(a)];
     face([p,q,end,b],[0x3d6648,0x688c56,0x8c9e59,0x507c54,0x99af72][(seed+j+m)%5],'oak')
    }
   }
   if(j%3===0){
    pole([X,h-.038,Z],[X,h+.116,Z],.055,gold,'paint',6);
    for(let f=0;f<5;f++){
     const a=f*PI*.4;
     const local=(u,v,g)=>[X+u*sin(a)+v*cos(a),h+g,Z+u*cos(a)-v*sin(a)];
     face([local(.01,0,.078),local(.088,-.069,.141),local(.154,0,.133),local(.088,.069,.141)],valley?0xf8cc76:j%2?0xe9886c:0xf7e9c2,'oak')
    }
   }
  }
  if(perennial){
   for(let j=0;j<3;j++){
    const u=x+(j-1)*Math.min(w*.226,.84),v=z+.243*sin(j*2.88),h=1.11+.217*R8.hash(j,seed);
    pole([u,cap,v],[u,h,v],.04,clay,'oak');
    for(let q=0;q<7;q++){
     const a=q*PI/3.5,t=a+PI/3.5;
     const edge=k=>[u+.626*cos(k),h-.091+.086*cos(k*3),v+.597*sin(k)];
     const pts=[[u,h+.28,v],edge(a),[u+.53*cos((a+t)/2),h-.183,v+.548*sin((a+t)/2)],edge(t)];
     face(pts,[0x426c4c,0x7d9959,0x849858][(q+j)%3],'oak')
    }
   }
  }
 }
 function bench(x,z,back,word){
  const A=back*PI*.5;
  const place=(u,y,v,w,h,d,c,m='oak')=>box(x+back*v,y,z-back*u,w,h,d,c,m,A);
  if(far)return;
  // A timber apron closes the gap from the bench feet to the walk.
  const depth=valley?.954:1.988;
  place(0,.014,depth*.5,3.131,.028,depth,oak);
  for(let j=-4;j<=4;j++)place(j*.329,.03,depth*.5,.017,.008,depth,clay);
  for(let s of [-1,1]){
   place(s*1.011,.239,0,.113,.478,.516,pine,'metal');
   place(s*1.011,.659,-.267,.076,.574,.077,pine,'metal');
   place(s*1.011,.603,.203,.056,.273,.062,pine,'metal');
   place(s*1.011,.742,-.028,.074,.054,.485,oak)
  }
  for(let j=0;j<5;j++)place(0,.484,-.223+.11*j,2.532,.074,.099,oak);
  for(let j=0;j<3;j++)place(0,.656+j*.126,-.291,2.532,.109,.08,oak);
  hit(x,z,2.55,.687,0,.982,'fixture',A);
  B.action(word+' · 小坐',x+back*1.02,z,1.171,{kind:'seat',x,z,yaw:PI-A},null);
  R.seats.push({x,z,a:A})
 }
 for(let s of [-1,1]){
  if(valley){
   planter(s*14.718,2.766,1.669,13.531,46+s,false);
   planter(s*8.593,1.638,2.793,5.134,36+s,true);
   bench(s*10.455,1.871,s,'屋脊花园');
   planter(s*6.396,9.738,9.568,1.885,17+s,false)
  }else{
   planter(s*23.951,1.482,3.92,18.117,55+s,true);
   planter(s*11.273,2.087,4.581,4.735,15+s,true);
   planter(s*8.734,9.39,11.907,2.082,23+s,false);
   planter(s*18.72,15.36,11.76,2.236,68+s,false);
   bench(s*20.9,1.451,-s,'临海花园');
   bench(s*14.38,1.332,s,'林冠长椅');
   // Parallel low collectors have a 6° rake and a visible pair of sleepers.
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const x=s*(20.117+i*2.343),z=-14.78+j*1.717;
    face([[x-1.126,.512,z-.765],[x-1.126,.344,z+.765],[x+1.126,.344,z+.765],[x+1.126,.512,z-.765]],(j+i)%2?0x365069:0x2c4056,'metal');
    if(!far){
     for(let side of [-1,1]){
      box(x+side*.97,.11,z,.172,.216,1.418,gray,'metal');
      pole([x+side*.97,.491,z-.716],[x+side*.97,.329,z+.716],.047,gray);
      for(let t of [-1,1])box(x+side*.97,.261-.027*t,z+.614*t,.086,.31-.147*t,.104,gray,'metal')
     }
     for(let side of [-1,1])box(x,.43-side*.084,z+side*.765,2.307,.053,.054,ice,'metal');
     for(let l=-1;l<=1;l++)pole([x+l*1.122,.516,z-.765],[x+l*1.122,.348,z+.765],.019,ice)
    }
   }
   hit(s*22.46,-13.063,7.024,5.006,0,.547)
  }
 }
 if(far)return;
 // Double-sided orientation bollards and a curved band of planting.
 for(const j of [-1,1]){
  const z=valley?8.355:10.238,x=j*(width-1.541);
  box(x,.36,z,.211,.71,.214,pine,'metal');
  box(x,.718,z,.186,.134,.187,0xffde9d,'light');
  box(x,.806,z,.25,.05,.249,clay,'metal');
  hit(x,z,.248,.248,0,.847)
 }
 if(!valley){
  const N=17;
  for(let k=0;k<N;k++){
   const a=k*2*PI/N,b=(k+1)*2*PI/N;
   const arc=(t,h,r)=>[5.608+2.36*r*cos(t),h,1.376+1.654*r*sin(t)];
   const p=arc(a,.051,1),q=arc(b,.051,1),v=arc(a,.421,1),w=arc(b,.421,1);
   face([p,v,w,q],cream);face([v,arc(a,.421,.92),arc(b,.421,.92),w],oak,'oak');
   face([arc(a,.407,.94),arc(a,.407,.02),arc(b,.407,.02),arc(b,.407,.94)],0x547449);
   pole([p[0],.235,p[2]],[q[0],.235,q[2]],.035,clay);
   const u=(a+b)*.5;
   hit(5.608+Math.cos(u)*1.736,1.376+Math.sin(u)*1.095,.763,.92,0,.431,'fixture',-u);
   for(let l=0;l<3;l++){
    const r=.128+l*.286,W=arc(u,.378,r),U=arc(u,.986+.38*cos(u*3+l),r+.131);
    face([W,arc(a,.73,r+.073),U,arc(b,.667,r+.101)],l===1?0x85a660:0x417957,'oak')
   }
  }
  hit(5.608,1.376,2.87,2.21,0,1.387,'fixture')
 }
 // The warm guard light is low enough to retain views from the seats.
 function rail(x,z,w,d,top,screen=false){
  const across=w>d,n=Math.ceil(max(w,d)/2.131);
  hit(x,z,w,d,0,top,'wall');
  for(let i=0;i<=n;i++){
   const t=i/n-.5;
   box(x+(across?w*t:0),top/2,z+(across?0:d*t),.084,top,.084,pine,'metal')
  }
  for(let i=0;i<(screen?6:3);i++){
   const h=top-.061-(screen?.198:.331)*i;
   box(x,h,z,w,.069,d,i?gray:pine,'metal')
  }
  box(x,top-.115,z,w,.023,d,screen?gold:0xffdead,screen?'paint':'light')
 }
 for(let s of [-1,1]){
  rail(0,s*18.107,54.122,.107,1.241);
  rail(s*27.052,0,.104,36.242,1.241);
  // Gate is 2.24 m clear, with a second visual boundary inside the gables.
  rail(s*7.735,-3.014,13.23,.138,1.362,true);
  rail(s*14.334,-9.855,.141,13.681,1.362,true);
  rail(s*7.14,-16.647,14.321,.147,1.362,true);
  if(valley){
   rail(15.8*s,.61,.141,34.426,1.198);
   rail(7.924*s,11.51,15.864,.141,1.204)
  }
 }
 const plaques=[[-7.37,5.216,'空中花园','GARDEN   /   RF'],[2.432,-2.988,'设备检修','SERVICE   /   RF'],[9.116,4.969,'←   客梯','LIFT   /   RF']];
 for(const [x,z,txt,en] of plaques){
  box(x,.863,z,.091,1.724,.139,pine,'metal');
  box(x,1.669,z,1.929,.555,.154,pine,'metal');
  hit(x,z,1.929,.166,1.39,1.954,'fixture');hit(x,z,.112,.166,0,1.407,'pier');
  sign(x,1.669,z+.084,1.856,.491,0,txt,'#244549','#ffe6bb',en);
  sign(x,1.669,z-.084,1.856,.491,PI,x>5?'客梯  →':x>0?'花园步道':'客梯  ←','#244549','#ffe6bb','GARDEN   /   RF')
 }
 B.action('RF · 花园导览',-7.37,6.33,1.291,{kind:'roof'},null)
}
