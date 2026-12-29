// Worktop-sized fittings. Coordinates are in metres from the finished
// stone surface, with +Z towards the visitor. The existing counter owns
// its footprint, clerk, service screen, queue and interaction.
const ServiceCounter42=(()=>{
 'use strict';
 const {PI,sin,cos,min,max,abs}=Math,TAU=2*PI,S=[-1,1];
 const porcelain=0xf2f3e9,paper=0xf7f1df,aluminium=0xa2aba9,nickel=0x68716f,
       ink=0x222e33,liner=0x141d22,brass=0xb89864,walnut=0x795641,
       tan=0xc2986f,rope=0xd6b888,vermilion=0x9a4135,clinic=0x216f72,
       sea=0x225854,mute=0x88aa9d;
 // A local frame maps a flat tool, a tilted panel or a standing face
 // to the same swept profile. A positive pitch tilts the top away.
 function mount(x,y,z,pitch=0,yaw=0){
  const s=sin(pitch),c=cos(pitch),u=sin(yaw),v=cos(yaw);
  return (a,b,h=0)=>[x+a*v+u*(h*c-b*s),y+b*c+h*s,z-a*u+v*(h*c-b*s)]
 }
 const flat=(x,y,z,angle=0)=>mount(x,y,z,PI/2,angle);
 function local(at,x,y,z){return (u,v,t)=>at(u+x,v+y,t+z)}
 function fillet(w,h,r,n){
  const loop=[];r=min(w*.49,h*.49,r);
  for(let k=0;k<4;k++){
   const cx=(k===0||k===3?1:-1)*(w*.5-r),cy=(k<2?1:-1)*(h*.5-r);
   for(let j=0;j<=n;j++){
    const a=(k+j/n)*PI*.5;loop.push([cx+cos(a)*r,cy+sin(a)*r])
   }
  }
  return loop
 }
 // Closed edge loft. The first and last section are the actual bearing
 // surfaces. The intermediate rings include the small rolled return.
 function shell(m,at,w,h,d,r,bevel,c,M,n=3){
  const e=min(d*.39,r*.76,bevel);
  const levels=e>0?[[0,e],[e,0],[d-e,0],[d,e]]:[[0,0],[d,0]];
  let lower=null;
  for(const [t,b] of levels){
   const a=fillet(w-2*b,h-2*b,r-b,n).map(([u,v])=>at(u,v,t));
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length,k=(i+2)%a.length;
    if(lower)m.face(lower[i],lower[j],a[j],a[i],c,M);
    if(i%2===0){
     if(t===d)m.face(at(0,0,d),a[i],a[j],a[k],c,M);
     if(t===0)m.face(at(0,0,0),a[k],a[j],a[i],c,M)
    }
   }
   lower=a
  }
 }
 function rolled(m,x,y,z,path,c,M,n=24){
  const g=new T.LatheGeometry(path.map(([r,h])=>new T.Vector2(r,h)),n);
  m.primitive(g,x,y,z,1,1,1,c,M);g.dispose()
 }
 function wire(m,pts,r,c,M,n=6,steps=16){
  m.pipe(pts,r,c,M,n,steps)
 }
 function ring(m,at,r,w,c,M,n=32){
  const p=(i,r)=>at(sin(i*TAU/n)*r,cos(i*TAU/n)*r,0);
  for(let i=0;i<n;i++)m.face(p(i,r),p(i+1,r),p(i+1,r-w),p(i,r-w),c,M)
 }
 // One demand-painted atlas for each desk. Mapping a subrectangle on a
 // curved receipt uses the same texture and draw as all flat lettering.
 function stationery(node,title){
  const a=[],uv=[],idx=[],tiles=[];
  function inked(at,w,h,paint,steps=1,cut=[0,0,1,1],lift=.00029,cols=1){
   let k=tiles.indexOf(paint);
   if(k===-1){k=tiles.length;tiles.push(paint)}
   const left=(k%3)*256,top=Math.floor(k/3)*128,first=a.length/3;
   for(let j=0;j<=steps;j++)for(let i=0;i<=cols;i++){
    const t=j/steps,x=i/cols;
    a.push(...at((x-.5)*w,(.5-t)*h,lift));
    uv.push((left+3+(cut[0]+cut[2]*x)*250)/768,1-(top+3+(cut[1]+cut[3]*t)*122)/512);
    const n=first+j*(cols+1)+i;
    if(j&&i)idx.push(n-cols-2,n-1,n,n,n-cols-1,n-cols-2)
   }
  }
  function finish(){
   const tex=R8.signTexture(768,512,g=>{
    tiles.forEach((draw,k)=>{
     g.save();g.translate(256*(k%3),128*Math.floor(k/3));draw(g);g.restore()
    })
   },title+' · 器物印字');
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(a,3));
   geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(idx);
   geometry.computeBoundingSphere();
   const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.43,toneMapped:false,color:0xf7f4e8});
   mat.forceSinglePass=true;R8.signCache.bind(mat);
   R8.draw(node,geometry,mat,title+' · 票签',false)
  }
  return {inked,finish}
 }
 const fill=(g,c,x=0,y=0,w=256,h=128)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function text(g,t,x,y,h,c,w=228,align='center',face='"PingFang SC",sans-serif'){
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.font='600 '+h+'px '+face;g.fillText(t,x,y,w)
 }
 const caption=(a,b,bg,fg='#fffae8')=>g=>{
  fill(g,bg);text(g,a,128,48,46,fg);text(g,b,128,98,19,fg,222,'center','Georgia,serif')
 };
 function rule(g,x,y,c,w=122){
  for(let j=0;j<3;j++)fill(g,c,x,y+j*10,w-(j===2?34:0),2)
 }
 function assemble(parent,x,z,top,M,shade,name){
  const holder=R8.visibility(R8.group(name,parent.node,x,top,z),parent.x+x,parent.y+top+.162,parent.z+z,29);
  const close=R8.visibility(R8.group('近看 · 机件和纸品',holder),parent.x+x,parent.y+top+.162,parent.z+z,10.8);
  const main=R8.model(holder,false),fine=R8.model(close,false),sheet=stationery(close,name),ao=shade(close);
  const dark=(u,v,w,d,h=.00038)=>ao(u,h,v,w,d);
  const end=()=>{main.end();fine.end();sheet.finish();ao.end()};
  return {main,fine,dark,end,...M,inked:sheet.inked}
 }
 // A thermal queue dispenser with two-part casing, canted face,
 // undercut ticket mouth and a strip of roll stock curving over the lip.
 function clinicDesk({main:m,fine:f,plain,metal,glass,dark,inked}){
  const x=-.332,z=.039;
  dark(x,z,.444,.332);
  shell(m,flat(x,0,z),.307,.233,.015,.037,.003,ink,metal,4);
  shell(m,flat(x,.015,z),.302,.226,.235,.038,.008,porcelain,plain,5);
  shell(m,flat(x,.25,z),.291,.217,.013,.034,.003,mute,metal,4);
  const fascia=mount(x,.15,z+.101,.151);
  shell(m,fascia,.279,.183,.034,.026,.005,clinic,metal,4);
  shell(f,local(fascia,0,.019,.034),.249,.112,.005,.01,.001,ink,plain);
  inked(local(fascia,0,.019,.039),.235,.1,g=>{
   fill(g,'#163b40');fill(g,'#6cd5c2',14,19,34,91);
   fill(g,'#fffdf1',20,60,22,8);fill(g,'#fffdf1',27,51,8,26);
   text(g,'分诊号',143,30,30,'#d5f0e7');
   text(g,'A 016',145,81,58,'#fff6d6',181,'center','Georgia,serif')
  });
  const port=local(fascia,0,-.067,.034);
  shell(m,port,.128,.018,.007,.006,.001,liner,plain,2);
  for(let j=-11;j<=11;j++){
   const u=j*.0039;
   f.face(port(u-.0014,.0065,.0071),port(u+.0014,.0065,.0071),
    port(u,.0039,.0072),port(u,.0039,.0072),aluminium,metal)
  }
  // The 80 mm ticket peels away below the serrated lip.
  const start=port(0,0,.0068),h=.083;
  const curl=(u,v,t=0)=>{
   const a=(.5-v/h)*1.52;
   return [start[0]+u,start[1]-(1-cos(a))*.0546+t*cos(a),start[2]+sin(a)*.0546+t*sin(a)]
  };
  for(let i=0;i<12;i++){
   const a=h*(.5-i/12),b=a-h/12;
   m.face(curl(-.04,a),curl(-.04,b),curl(.04,b),curl(.04,a),paper,plain)
  }
  inked(curl,.078,h,g=>{
   fill(g,'#fff7e2');text(g,'双莓医院',128,19,22,'#226561');
   text(g,'A 016',128,54,43,'#234354',208,'center','Georgia,serif');
   for(let j=0;j<39;j++)fill(g,'#264747',35+4.7*j,81,j%3===1?3:1.5,18);
   fill(g,'#349481',11,108,234,7)
  },12);
  dark(x,z+.141,.136,.14);
  const button=local(fascia,.102,-.065,.034);
  f.pole(button(0,0,-.001),button(0,0,.004),.013,aluminium,metal,16);
  f.pole(button(0,0,.004),button(0,0,.006),.0103,mute,plain,14);
  ring(f,local(button,0,0,.0064),.007,.0014,porcelain,plain,12);
  inked(flat(x,.263,z+.038),.132,.058,caption('取号','TICKETS','#265954'));
  for(let i=-4;i<=4;i++)f.panel(x+i*.014,.2632,z-.044,.005,.0006,.051,nickel,plain);
  // Three compact DL pockets. Each folded leaflet rests on the raised
  // shelf. Four offset bundles expose three paper edges and a spine.
  const U=.392,V=.073;
  dark(U,V,.562,.228);
  shell(m,flat(U,0,V),.392,.132,.013,.017,.002,clinic,metal);
  shell(m,flat(U,.013,V),.381,.124,.006,.013,.001,mute,metal);
  m.panel(U,.114,V-.059,.367,.19,.004,0xa2d3d3,glass);
  for(let i=0;i<4;i++)m.panel(U+(i-1.5)*.12,.061,V,.004,.084,.114,0xa5cfcb,glass);
  const places=['门诊','病房','理疗'];
  for(let i=0;i<3;i++){
   const u=U+.12*(i-1),height=.21;
   const c=[clinic,0x537d97,0x678979][i];
   for(let j=0;j<4;j++){
    const H=height+j*.0025;
    const zp=V+.044-j*.014;
    m.panel(u,.019+H/2,zp,.099,H,.013,j===0?c:paper,plain);
    f.panel(u,.019+H-.026,zp+.0068,.098,.052,.0006,c,plain);
    f.panel(u,.019+H+.00032,zp,.099,.00064,.013,c,plain);
    for(let k of S)f.panel(u+.047*k,.019+H/2,zp,.0007,H+.0004,.0136,c,plain)
   }
   inked(mount(u,.179,V+.0511),.095,.093,g=>{
    const bg=['#15716e','#40677d','#537762'][i];fill(g,bg);
    g.save();g.translate(128,0);g.scale(1.84,1);
    text(g,(i+1)+'F',0,33,51,'#ffeed2',111,'center','Georgia,serif');
    text(g,places[i],0,84,42,'#ffffff',117);g.restore();
    fill(g,'#cde1d9',35,112,186,2)
   });
   f.panel(u+.046,.124,V+.051,.0019,.208,.0009,0xe9e8cb,plain)
  }
  m.panel(U,.051,V+.059,.364,.064,.004,0x94bfbd,glass);
  f.panel(U,.084,V+.059,.367,.003,.006,aluminium,metal);
  // Metering pump, captive neck and a translucent fluted over-bottle.
  const X=-.636,Z=.031;
  dark(X,Z,.21,.202);
  shell(m,flat(X,0,Z),.133,.127,.008,.018,.001,mute,metal);
  rolled(m,X,.008,Z,[[0,0],[.032,0],[.041,.007],[.041,.124],[.036,.137],[.019,.149],[.017,.165]],0xc3dfda,plain);
  rolled(f,X,.008,Z,[[.04,0],[.043,.011],[.043,.121],[.039,.136],[.022,.149],[.018,.162]],0xbadbd7,glass);
  m.disc(X,.172,Z,.021,.022,clinic,metal,18);
  m.disc(X,.194,Z,.007,.022,aluminium,metal,12);
  shell(m,flat(X-.017,.205,Z),.076,.026,.01,.012,.002,porcelain,plain);
  f.disc(X-.048,.201,Z,.004,.009,aluminium,metal,10);
  for(let j=0;j<4;j++)f.disc(X,.123+j*.0018,Z,.0435,.0009,mute,metal,16);
  const wrap=(u,v,h)=>{
   const th=u/.043;
   return [X+(.043+h)*sin(th),.078+v,Z+(.043+h)*cos(th)]
  };
  inked(wrap,.051,.076,g=>{
   fill(g,'#eef3e8');fill(g,'#226569',0,79,256,49);
   fill(g,'#297c78',49,31,158,17);fill(g,'#297c78',102,14,51,52);
   g.save();g.translate(128,97);g.scale(2.7,1);
   text(g,'净手',0,0,20,'#fffcf1',76);g.restore();
   text(g,'HAND CARE',128,116,10,'#c9e2db',201)
  },1,[0,0,1,1],.00046,10)
 }
 function postal({main:m,fine:f,plain,metal,oak,cloth,dark,inked}){
  const x=-.364,z=.031;
  // Bench parcel scale. A separate load cell supports the full pan,
  // with a space under its rim and a bearing pad at each foot.
  dark(x,z,.539,.452);
  for(const i of S)for(const j of S){
   const u=x+i*.153,v=z+j*.105;
   dark(u,v,.082,.077);
   m.disc(u,.0065,v,.021,.013,ink,plain,10)
  }
  shell(m,flat(x,.013,z),.397,.31,.09,.027,.007,vermilion,metal,4);
  shell(m,flat(x,.103,z),.371,.283,.009,.023,.002,aluminium,metal);
  m.disc(x,.127,z-.024,.079,.03,nickel,metal,18);
  shell(m,flat(x,.142,z-.024),.375,.269,.019,.029,.003,aluminium,metal,4);
  shell(m,flat(x,.161,z-.024),.356,.254,.003,.025,.0007,porcelain,plain);
  const face=mount(x,.059,z+.149,.303);
  shell(m,face,.355,.078,.025,.013,.002,ink,plain);
  inked(local(face,-.049,0,.025),.222,.061,g=>{
   fill(g,'#102c29');text(g,'0.324',102,63,88,'#b9f5cb',171,'center','monospace');
   text(g,'kg',222,77,43,'#91c8a9',46)
  });
  for(let j=0;j<3;j++){
   const button=local(face,.084+.032*j,-.001,.025);
   shell(f,button,.022,.024,.004,.004,.001,j===2?tan:porcelain,plain,2);
   if(j===2)ring(f,local(button,0,0,.0043),.0046,.0009,ink,plain,12);
   else for(let k=0;k<=j;k++){
    f.pole(button(-.004*(1-k),-.004*k,.0043),button(.004*(1-k),.004*k,.0043),.00053,ink,plain,5)
   }
  }
  // Wrapped kraft parcel. The cord changes direction at the eased edges.
  const Z=z-.022,Y=.164;
  dark(x,Z,.349,.232,Y+.00026);
  shell(m,flat(x,Y,Z),.278,.186,.112,.005,.002,0xbb8858,cloth,2);
  for(let sign of S){
   const u=x+sign*.1392;
   const a=[u,Y+.01,Z-.084],b=[u,Y+.01,Z+.084],c=[u,Y+.069,Z];
   f.face(a,b,c,c,0x9f714d,plain);
   f.panel(x+sign*.101,Y+.057,Z+.093,.067,.005,.0012,0xaf794b,cloth)
  }
  const tied=(outer,side)=>{
   const p=(q,h)=>outer?[x+q,Y+h,Z+side]:[x+side,Y+h,Z+q];
   const a=outer?.141:.095;
   const pts=[[-a+.009,.002],[-a,.008],[-a,.103],[-a+.006,.114],[a-.006,.114],[a,.103],[a,.008],[a-.009,.002]];
   for(let i=1;i<pts.length;i++)m.pole(p(...pts[i-1]),p(...pts[i]),.00185,rope,cloth,6)
  };
  tied(false,-.071);tied(true,.034);
  for(let k of S)wire(f,[[x-.071,Y+.116,Z+.034],[x-.071+.024*k,Y+.128,Z+.058],
   [x-.071+.044*k,Y+.13,Z+.037],[x-.071+.022*k,Y+.118,Z+.022],[x-.071,Y+.117,Z+.034],
   [x-.068+.024*k,Y+.115,Z-.017],[x-.068+.044*k,Y+.114,Z-.046]],.0016,rope,cloth,5,16);
  f.disc(x-.071,Y+.12,Z+.034,.009,.01,vermilion,plain,10);
  f.panel(x+.038,Y+.11235,Z-.03,.147,.0007,.082,paper,plain);
  inked(flat(x+.038,Y+.1127,Z-.03),.142,.078,g=>{
   fill(g,'#f6ecd4');text(g,'双莓邮局',84,23,25,'#8f392d',148);
   rule(g,18,44,'#66564a',122);fill(g,'#aa4f42',167,14,66,58);
   for(let j=0;j<26;j++)fill(g,'#343432',18+j*7.9,84,j%4?3:5,21)
  });
  const strap=mount(x+.039,Y+.057,Z+.093);
  shell(f,strap,.13,.074,.0012,.003,.0002,vermilion,plain,2);
  inked(local(strap,0,0,.0012),.126,.07,caption('岛内邮递','PARCEL','#914235'));

  // Walnut cancellation board with an inlaid writing surface. All other
  // heights use the actual top of that board as their contact plane.
  const U=.362,B=.081,boardY=.011;
  dark(U,B,.491,.386);
  shell(m,flat(U,0,B),.353,.278,.008,.016,.0015,walnut,oak);
  shell(m,flat(U,.008,B),.343,.268,.003,.012,.0006,0xb3875f,cloth);
  for(const k of S){
   f.panel(U,boardY+.00022,B+k*.126,.32,.00042,.001,0x926c47,cloth);
   f.panel(U+k*.162,boardY+.00022,B,.001,.00042,.25,0x926c47,cloth);
   for(const j of S)f.disc(U+.162*k,boardY+.00014,B+.126*j,.0021,.00058,brass,metal,8)
  }
  const X=.282,V=.013;
  dark(X,V,.136,.119,boardY+.00023);
  shell(m,flat(X,boardY,V),.1,.089,.004,.008,.0008,0x694636,oak);
  shell(m,flat(X,boardY+.004,V),.094,.083,.002,.006,.0005,0xc6a075,cloth);
  // 108 mm from the rubber die to the crown, 44 mm across the knob.
  const foot=boardY+.006;
  dark(X,V,.073,.07,foot+.00023);
  m.disc(X,foot+.002,V,.021,.004,ink,plain,24);
  m.disc(X,foot+.009,V,.023,.01,brass,metal,28);
  rolled(m,X,foot+.014,V,[[.023,0],[.022,.002],[.018,.005],[.013,.009],[.011,.014],[.011,.021]],
    vermilion,metal,24);
  rolled(m,X,foot+.035,V,[[.011,0],[.012,.004],[.009,.02],[.01,.028],[.016,.036],[.021,.044],
   [.022,.052],[.021,.059],[.017,.066],[.011,.071],[.004,.0724],[0,.0724]],0x905134,oak,24);
  f.disc(X,foot+.1076,V,.0046,.0006,brass,metal,16);
  f.disc(X,foot+.10789,V,.0033,.00022,vermilion,plain,14);
  for(const [h,r] of [[.014,.0234],[.031,.0127],[.035,.012],[.071,.0164]])f.disc(X,foot+h,V,r,.0015,brass,metal,18);
  f.pole([X,foot+.029,V+.011],[X,foot+.029,V+.014],.0029,aluminium,metal,10);
  f.pole([X-.0019,foot+.029,V+.014],[X+.0019,foot+.029,V+.014],.00042,ink,plain,5);
  const I=.426;
  dark(I,V,.172,.121,boardY+.00025);
  shell(m,flat(I,boardY,V),.122,.081,.013,.012,.0016,brass,metal);
  shell(m,flat(I,boardY+.013,V),.111,.071,.003,.008,.0006,0x7d2e2a,cloth);
  // A soft, slightly worn ink surface inside the brass rim.
  inked(flat(I,boardY+.016,V),.103,.062,g=>{
   fill(g,'#80312b');
   const r=g.createRadialGradient(113,62,5,113,62,94);
   r.addColorStop(0,'#622026');r.addColorStop(.84,'#83312b');r.addColorStop(1,'#7c2825');
   fill(g,r);
   for(let j=0;j<440;j++)fill(g,j%2?'#923d30':'#732429',R8.hash(j,1)*255,R8.hash(j,3)*127,1.05,.63)
  });
  // The inner lip of the raised lid rotates about this actual pivot.
  const pivot=V-.041,theta=.371,h=boardY+.014;
  m.pole([I-.047,h,pivot],[I+.047,h,pivot],.004,brass,metal,10);
  const cap=mount(I,h+.04*cos(theta),pivot-.04*sin(theta),theta);
  shell(m,cap,.122,.08,.006,.01,.001,vermilion,metal);
  shell(f,local(cap,0,0,.006),.111,.069,.0012,.007,.0003,0x672821,plain,2);
  ring(f,local(cap,0,0,.00745),.026,.0011,brass,metal,26);
  ring(f,local(cap,0,0,.00745),.023,.00055,tan,metal,24);
  inked(local(cap,0,0,.0072),.038,.031,g=>{
   fill(g,'#672821');
   g.save();g.translate(128,63);g.scale(1.49,1);
   text(g,'双莓',0,0,49,'#d9b077',118);g.restore();
   for(const y of [28,99])fill(g,'#ca9c5b',65,y,126,2)
  });
  // A6 correspondence. The postmark sits on the same stock carrying the
  // current catalogue postage. The two cards below are blank on the back.
  const rate=(Citizen.catalog?.services||civicSpec.services).post.price;
  const cx=.351,cz=.144;
  dark(cx,cz,.248,.144,boardY+.00021);
  for(let j=0;j<3;j++){
   const a=flat(cx+.004*(j-2),boardY+.00052*j,cz+.002*(j-2),.056-j*.074);
   shell(f,a,.148,.105,.00052,.0016,.00009,j===1?tan:paper,plain,1)
  }
  const a=flat(cx,boardY+.00156,cz,-.092);
  inked(a,.145,.102,g=>{
   fill(g,'#fbefd7');text(g,'海岛明信片',72,23,20,'#8b3e35',116);
   fill(g,'#477978',177,11,60,47);text(g,String(rate),206,34,31,'#fff0d4',43);
   fill(g,'#a89278',131,9,2,112);rule(g,147,69,'#83634a',91);
   g.strokeStyle='#9c4130';g.lineWidth=3;
   for(let r of [24,30]){g.beginPath();g.ellipse(67,74,r*1.4,r,0,0,TAU);g.stroke()}
   text(g,'双莓岛',67,74,16,'#9c4130',63);
   for(let k=0;k<3;k++){
    g.beginPath();g.moveTo(97,69+k*6);g.bezierCurveTo(108,45+k*6,120,76+k*6,160,53+k*6);g.stroke()
   }
  });
  // Twine spindle, eased wood flanges and a ceramic guide eye.
  const t=-.742,v=-.006;
  dark(t,v,.285,.225);
  shell(m,flat(t,0,v),.187,.143,.013,.015,.002,walnut,oak);
  m.disc(t,.021,v,.054,.016,tan,oak,18);
  m.disc(t,.072,v,.046,.086,rope,cloth,16);
  m.disc(t,.122,v,.054,.014,tan,oak,18);
  m.disc(t,.137,v,.008,.016,brass,metal,10);
  for(let j=0;j<12;j++)rolled(f,t,.031+j*.0069,v,[[.046,0],[.0469,.001],[.0469,.0025],[.046,.0034]],j%3?0xb59371:0x957554,cloth,16);
  f.disc(t+.069,.037,v+.043,.004,.048,brass,metal,8);
  f.hoop(t+.069,.074,v+.043,.012,.0027,porcelain,plain,'z',12);
  wire(f,[[t+.023,.069,v+.04],[t+.06,.074,v+.034],[t+.069,.074,v+.045],
    [t+.079,.018,v+.064],[t+.082,.0016,v+.102]],.0015,rope,cloth,5,14)
 }
 function banking({main:m,fine:f,plain,metal,oak,cloth,dark,inked}){
  const x=.306,z=.098,w=.144,d=.21,pitch=1.046;
  const top=mount(x,.082,z,pitch),base=flat(x,0,z);
  dark(x,z,.232,.293);
  shell(m,base,.152,.214,.011,.013,.002,ink,plain,3);
  // A horizontal card return. Its bearing rail, two cheeks, rear stop
  // and hood leave a real 88.4 x 2.8 mm opening. The sloping keypad
  // starts above it, so neither the shell nor a button crosses the card.
  const lo=.0138,hi=.0166,lip=z+.096,back=lip-.024;
  shell(m,flat(x,.011,z),.145,.212,lo-.011,.011,.0005,nickel,metal,2);
  m.panel(x,(lo+hi)/2,back-.086,.14,hi-lo,.172,liner,plain);
  for(const s of S){
   m.panel(x+.0571*s,(lo+hi)/2,lip-.012,.0258,hi-lo,.024,liner,plain);
   f.panel(x+.0571*s,lo+.00017,lip+.002,.024,.00034,.003,brass,metal);
   // The guides extend past the centre of the presented card.
   shell(m,flat(x+.027*s,.011,z+.114),.018,.016,lo-.011,.002,.00032,nickel,metal,2)
  }
  shell(m,flat(x,hi,z),.145,.192,.004,.006,.0006,ink,plain,2);
  const rim=fillet(w,d,.011,4);
  const low=([u,v])=>[x+u,hi+.004,z-v*sin(pitch)],high=([u,v])=>top(u,v,0);
  rim.forEach((a,j)=>{
   const b=rim[(j+1)%rim.length];
   m.face(low(a),high(a),high(b),low(b),nickel,metal)
  });
  shell(m,top,w,d,.006,.011,.0016,0x273839,metal,4);
  // This lip joins the deck to the mouth without capping the opening.
  f.panel(x,.0212,lip-.002,.127,.0026,.004,liner,plain);
  const screen=local(top,0,.063,.006);
  shell(f,screen,.107,.043,.003,.004,.0008,liner,plain,2);
  inked(local(screen,0,0,.003),.099,.039,g=>{
   fill(g,'#132e2a');text(g,'海湾银行',130,63,81,'#d4efcf',214)
  });
  function digits(g){
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    const X=43+i*256/3,Y=j*32+16,control=j===3&&i!==1;
    fill(g,control?(i?'#16664d':'#9c4237'):'#ecede3',i*256/3,j*32,86,33);
    if(control){
     g.strokeStyle='#fff5dd';g.lineWidth=4.2;g.beginPath();
     if(i){g.moveTo(X-18,Y);g.lineTo(X-4,Y+7);g.lineTo(X+18,Y-9)}
     else{g.moveTo(X-13,Y-8);g.lineTo(X+13,Y+8);g.moveTo(X+13,Y-8);g.lineTo(X-13,Y+8)}
     g.stroke()
    }else{
     g.save();g.translate(X,Y);g.scale(1.86,1);
     text(g,String(j===3?0:1+i+j*3),0,0,27,'#243734',26,'center','Arial,sans-serif');g.restore()
    }
   }
  }
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const key=local(top,(i-1)*.026,.02-.024*j,.006),tone=j===3&&i!==1?(i?sea:vermilion):porcelain;
   shell(f,key,.019,.017,.0046,.0028,.00078,tone,plain,2);
   inked(local(key,0,0,.0046),.0168,.0139,digits,1,[(i+.091)/3,(j+.059)/4,.814/3,.879/4],.00019);
   if(i===1&&j===1)f.pole(key(-.0028,-.007,.00465),key(.0028,-.007,.00465),.00059,nickel,metal,6)
  }
  // Inset chevrons guide the hand to the card aperture.
  for(let k of S){
   f.pole(top(.012*k,-.079,.0063),top(0,-.085,.0063),.00073,brass,metal,6);
   for(let i=0;i<7;i++)f.pole(top(.048*k,.02-.006*i,.0058),top(.048*k,.02-.006*i,.0063),.00115,liner,plain,6)
  }
  // Folded privacy shields with rolled hems and an aperture facing the
  // visitor. Stay below the sightline between the reader and its screen.
  for(const k of S){
   const profile=[[-.085,.005],[-.081,.011],[-.046,.029],[.012,.048],[.071,.052],[.094,.047],[.094,.005]];
   const edge=(i,h)=>top(k*(.06+h),...profile[i]);
   for(let i=0;i<profile.length;i++){
    const j=(i+1)%profile.length;
    m.face(edge(i,0),edge(i,.004),edge(j,.004),edge(j,0),ink,metal);
    for(let side of [0,.004]){
     const a=top(k*(.06+side),.034,.021);
     m.face(a,edge(j,side),edge(i,side),a,side?sea:ink,plain)
    }
    if(i<5)f.pole(edge(i,.002),edge(j,.002),.0021,aluminium,metal,6)
   }
  }
  shell(m,local(top,0,.094,.006),.123,.008,.039,.003,.0009,sea,plain,2);
  shell(m,local(top,0,.085,.045),.128,.025,.004,.003,.0007,sea,metal,2);
  for(let j of S)f.pole(top(.048*j,.085,.048),top(.048*j,.085,.0495),.0022,brass,metal,8);
  // ID-1 card, long-edge presentation, eleven millimetres still captive.
  const W=.0856,H=.05398,D=.00076,cy=lo,cz=lip+H*.5-.011;
  shell(f,flat(x,cy,cz),W,H,D,.00318,.00015,sea,plain,4);
  inked(flat(x,cy+D,cz+.0055),.081,.038,g=>{
   fill(g,'#184b4b');
   g.strokeStyle='#397169';g.lineWidth=2.5;
   for(let k=0;k<6;k++){
    g.beginPath();g.moveTo(3,90+6*k);g.bezierCurveTo(96,38+8*k,104,166-6*k,256,46-6*k);g.stroke()
   }
   text(g,'海湾银行',163,55,36,'#f0e6c8',148);
   fill(g,'#c8a259',23,33,42,39);
   for(const y of [46,59])fill(g,'#88673c',23,y,42,2);
   for(const u of [34,51])fill(g,'#916d40',u,33,2,39);
   fill(g,'#e7c585',36,44,15,18)
  },1,[0,0,1,1],.00015);
  dark(x,cz+.004,.136,.081);
  for(let i=-1;i<=1;i++)f.panel(x+i*.011,.023,lip-.001,.007,.0016,.002,i===1?brass:mute,metal);
  // Cable, strain relief and flush metal cable entry.
  const tail=[x+.182,.0035,z-.192];
  wire(f,[[x+.041,.072,z-.09],[x+.041,.065,z-.118],[x+.051,.016,z-.152],[x+.059,.0035,z-.164],
    [x+.083,.0038,z-.179],[x+.133,.0029,z-.193],tail],.0023,liner,plain,6,19);
  f.disc(tail[0],.00165,tail[2],.013,.0033,nickel,metal,14);
  f.disc(tail[0],.0031,tail[2],.007,.001,liner,plain,12);
  dark(tail[0],tail[2],.043,.043);
  dark(x+.117,z-.186,.182,.04);

  // A compact voucher printer. The slip comes off a real roller,
  // touches the lined tray and curls slightly upwards at its leading edge.
  const u=-.308,front=.052;
  dark(u,.034,.438,.488);
  shell(m,flat(u,0,.034),.309,.339,.015,.022,.003,sea,metal);
  shell(m,flat(u,.015,.125),.28,.135,.004,.011,.001,0x544a42,cloth,2);
  shell(m,flat(u,.015,-.034),.294,.172,.12,.022,.005,0x395958,metal,4);
  shell(m,flat(u,.135,-.034),.294,.172,.019,.023,.003,aluminium,metal);
  for(let sign of S){
   f.panel(u+.117*sign,.116,front,.022,.004,.003,sign<0?mute:brass,plain);
   shell(m,flat(u+.142*sign,.015,.127),.018,.148,.027,.008,.0014,brass,metal,2);
   f.pole([u+.113*sign,.065,front],[u+.113*sign,.065,front+.002],.0055,brass,metal,10)
  }
  shell(m,mount(u,.092,front-.001),.197,.028,.007,.009,.0015,liner,plain);
  f.pole([u-.087,.083,front+.007],[u+.087,.083,front+.007],.0047,nickel,metal,10);
  for(let j=-13;j<=13;j++)f.panel(u+j*.0063,.102,front+.006,.003,.004,.003,aluminium,metal);
  inked(flat(u,.154,-.021),.18,.087,caption('回单槽','RECEIPTS','#304b48'));
  const strip=(a,t,h=0)=>{
    const k=.5-t/.132,s=min(1,k/.875);
    return [u+a,.092-.07285*(3-2*s)*s*s+.0019*max(0,k-.875)*8+h,front+.005+k*.11]
  };
  for(let i=0;i<16;i++){
   const a=.132*(.5-i/16),b=a-.132/16;
   m.face(strip(-.074,a),strip(.074,a),strip(.074,b),strip(-.074,b),paper,plain)
  }
  dark(u,.149,.21,.069,.01908);
  inked(strip,.144,.132,g=>{
   fill(g,'#f8f0db');text(g,'海湾银行',128,20,27,'#254947');
   fill(g,'#496660',19,39,218,2);
   text(g,'业务回单',64,56,19,'#254947',97);
   rule(g,23,75,'#79897a',136);
   g.lineWidth=3;g.strokeStyle='#ac6154';g.beginPath();g.ellipse(185,88,40,25,-.19,0,TAU);g.stroke();
   text(g,'样张',185,87,21,'#ac6154',49);
   for(let j=0;j<30;j++)fill(g,'#7e7d74',10+8*j,119,4,1.6)
  },16);
  // Leather pad, deposit slips and a pen attached to a captive cord.
  const X=-.746,V=.031;
  dark(X,V,.536,.356);
  shell(m,flat(X,0,V),.384,.251,.005,.014,.001,walnut,oak);
  shell(m,flat(X,.005,V),.376,.244,.003,.011,.0006,sea,cloth);
  for(let k of S)f.panel(X,.00821,V+k*.11,.336,.00041,.0015,tan,plain);
  for(let j=0;j<4;j++)f.panel(X-.044,.00825+j*.0005,V+.005,.18,.0005,.092,paper,plain,0,[0,-.042+.024*j,0]);
  inked(flat(X-.044,.01,V+.005,.03),.172,.086,g=>{
   fill(g,'#f5eee0');text(g,'存取凭单',128,23,27,'#244641');rule(g,23,54,'#61898c',201);
   for(let j=0;j<9;j++)fill(g,'#b9b19e',23+j*22,88,19,23)
  });
  const px=X+.113,pz=V-.044;
  dark(px,pz,.117,.114,.00824);
  rolled(m,px,.008,pz,[[0,0],[.039,0],[.043,.008],[.031,.015],[.017,.017],[.012,.031],[.008,.034],[0,.034]],brass,metal,18);
  const tip=[px+.026,.172,pz-.03];
  m.pole([px,.037,pz],tip,.0054,ink,metal,12);
  f.pole(tip,[tip[0]+.0013,tip[1]+.0066,tip[2]-.0015],.0059,brass,metal,10);
  wire(f,[tip,[px+.043,.166,pz-.018],[px+.05,.115,pz+.038],[px+.032,.041,pz+.078],[px+.008,.011,pz+.109]],.00165,liner,plain,5,22);
  const turns=Array.from({length:67},(_,t)=>[px+.008-.00136*t,.013-.002*cos(t*PI/3),pz+.109+.01*sin(t*PI/3)]);
  wire(f,turns,.0012,ink,plain,5,88);
  f.disc(px-.082,.011,pz+.109,.006,.006,brass,metal,12)
 }
 function install(m,x,z,desk,top,materials,shade){
  let build,label;
  if(m.x===-74&&desk==='RECEPTION'){build=clinicDesk;label='门诊 · 导诊台'}
  else if(m.x===-51&&desk==='POST OFFICE'){build=postal;label='邮政 · 称量与盖戳'}
  else if(m.x===-101&&desk==='ISLAND BANK'){build=banking;label='银行 · 回单与签字'}
  else return false;
  const kit=assemble(m,x,z,top,materials,shade,label);
  build(kit);kit.end();return true
 }
 return {install}
})();
