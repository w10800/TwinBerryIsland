// 东湾水街 · six buildings on the surveyed landing decks. +Z is the street.
// Host: jadeWest10, R8 and the CITY building context. No world side effects at load.
function JadeE10(ctx){
 const {lot,m,fine:f,far,group}=ctx,i=lot.index;
 if(lot.group!=='E'||!(i>=0&&i<6))throw Error('JadeE10: expected jwE1..6');
 const {PI,sin,cos,atan2,hypot,abs,min,max,sqrt,floor,pow}=Math,TAU=2*PI;
 const {plain:mat,oak,ipe,travertine:stone,wool,brushed:metal,softGlass:glass,shadedGlass:tint,luminous:lit,hash,lerp:L}=R8;
 const [title,en,desc,deep,dye,trim,ivory]=[
 ['星鹭观测馆','HERON   /   OBSERVATORY','在展厅辨认白鹭与翠鸟。西侧上楼，试用临湖望远镜和星穹仪。',0x163442,0x397e83,0xb68d51,0xe8ede7],
 ['折帆游艇会','EAU   /   YACHT CLUB','看手工游艇，驾驶模型帆船绕过三道浮标，挑战无碰撞靠港。',0x17314c,0x296788,0xaf7248,0xfff4dd],
 ['汀火炉端','EMBER   /   ROBATA','坐在炭炉前给湖鱼翻面，再到窗边尝尝热食与花茶。',0x452a24,0xa5452e,0x966035,0xf1dbb9],
 ['柠花水院','CITRON   /   LAKE KITCHEN','柠檬树下选餐，给湖畔双人桌换一道甜点，拍下自己的摆盘。',0x1b5361,0x387da3,0xdb9d36,0xfdf4dc],
 ['涟漪夜航','IRIS   /   NIGHT BAR','在吧台调一杯三色无酒精特饮。上楼听风，坐进湖景卡座。',0x352645,0x735578,0xbb7a67,0xe7d9cc],
 ['回光灯塔','BEACON   /   LIGHT ART','在微缩水道里给小艇引航，沿西侧折梯参观光雕，在四层调节灯塔色光。',0x133846,0xbe5938,0xc1945d,0xfff6dc]
 ][i];
 const brass=0xc89757,cream=0xffedd1,lemon=0xf1b739,sky=0x92c8ce,white=0xf3f1e7,
   sun=0xffd792,frost=0xb4f8ff,ink=0x203438,ash=0xb59b81,wood=0x85523b,sea=0x197892,fern=0x466f4c,pink=0xe16763;
 const H=4.32,K=[-1,1],zero=[0,0,0],cube=new T.BoxGeometry(),grape=new T.SphereGeometry(1,9,6);
 const clampE=(x,a,b)=>max(a,min(b,x)),pt=(a,r,h,x=0,z=0)=>[x+r*sin(a),h,z+r*cos(a)],
  up=(p,h)=>[p[0],p[1]+h,p[2]],lerp=(p,q,u)=>p.map((x,j)=>L(x,q[j],u)),
  pose=(x,y,z,a=0)=>(u,v,w)=>[x+u*cos(a)+w*sin(a),y+v,z+w*cos(a)-u*sin(a)];
 const box=(...args)=>ctx.box(...args),act=(...args)=>ctx.action(...args);
 const eye=(a,b,fov=58)=>Trips.gaze(ctx.at(...a),ctx.at(...b),fov);
 const photo=tag=>Trips.snapshot(title+' · '+tag),leave=()=>Trips.leave(true);
 function segment(p,q,w,lo,hi,kind='wall'){
  const x=q[0]-p[0],z=q[2]-p[2];
  box((p[0]+q[0])/2,(p[2]+q[2])/2,hypot(x,z)+.007,w,lo,hi,kind,-atan2(z,x))
 }
 function bar(g,p,q,w,d,c,s=metal){
  const v=new T.Vector3().subVectors(new T.Vector3(...q),new T.Vector3(...p)),l=v.length();
  if(l>.0001)g.primitive(cube,...lerp(p,q,.5),w,l,d,c,s,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 }
 function band(g,p,q,lo,hi,c,s=mat){g.face(up(p,lo),up(q,lo),up(q,hi),up(p,hi),c,s)}
 function lathe(g,x,y,z,profile,c,s=mat,n=20,sx=1,sz=1){
  const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
  g.primitive(geo,x,y,z,sx,1,sz,c,s);geo.dispose()
 }
 function loop(q,fn){q.forEach((a,j)=>fn(a,q[(j+1)%q.length],j))}
 function oval(x,y,z,w,d,r,n=6){
  const q=[];
  for(let k=0;k<4;k++)for(let j=0;j<=n;j++){
   const a=(k+j/n)*PI/2;
   q.push([x+(k<2?1:-1)*(w/2-r)+sin(a)*r,y,z+(k===0||k===3?1:-1)*(d/2-r)+cos(a)*r])
  }
  return q
 }
 function dais(g,x,y,z,w,h,d,r,c,s=stone,n=5,hit=false){
  const p=[x,y+h,z],q=oval(x,y+h,z,w,d,r,n);
  loop(q,(a,b)=>{
   band(g,a,b,-h,0,c,s);
   g.face(p,a,b,p,c,s);g.face(up(p,-h),up(b,-h),up(a,-h),up(p,-h),c,s);
   if(hit)hit(p,a,b,p)
  })
 }
 function screen(g,p,q,h,flag=true,rail=false,shiny=false){
  const n=max(1,Math.ceil(hypot(p[0]-q[0],p[2]-q[2])/2.15));
  band(g,p,q,0,.15,deep,metal);band(g,p,q,.15,h-.079,sky,shiny?tint:glass);
  band(g,p,q,h-.079,h,trim,metal);
  if(flag)segment(p,q,.109,min(p[1],q[1])-.01,max(p[1],q[1])+h,rail?'rail':'wall');
  bar(g,up(p,h),up(q,h),rail?.064:.124,.108,rail?brass:deep);
  for(let j=0;j<n;j++){
   const a=lerp(p,q,j/n);
   bar(g,a,up(a,h),rail?.048:.091,rail?.048:.103,rail?trim:deep)
  }
 }
 function pier(x,z,y,h,r=.21,c=deep){
  lathe(m,x,y,z,[[r*1.32,0],[r*1.32,.216],[r,.34],[r,h-.505],[r*1.42,h-.16],[r*1.46,h]],c,metal,12);
  for(let k of [.34,h-.447])f.disc(x,y+k,z,r*1.164,.066,brass,metal,14);
  f.disc(x,y+h-.336,z,r*1.288,.043,sun,lit,14);
  box(x,z,2.2*r,2.2*r,y,y+h)
 }
 function sign(text,sub,x,y,z,w,a=0){
  R8.plaque(group,x,y,z,text,sub,w,a,{bg:'#163439',rim:'#eac483',ink:'#fff6df'})
 }
 function pendant(x,ceiling,z,length,r=.264,style=0){
  const y=ceiling-length;
  f.pole([x,ceiling,z],[x,y,z],.016,deep,metal,6);
  f.disc(x,ceiling-.05,z,.127,.093,brass,metal,10);
  if(style===1){
   lathe(f,x,y,z,[[.102,-.37],[r*.896,-.282],[r,0],[r*.896,.248],[.087,.364]],sun,lit,15);
   for(let j=-2;j<=2;j++)f.disc(x,y+.132*j,z,r*(1.016-.026*j*j),.019,wood,metal,18)
  }else{
   lathe(f,x,y,z,[[r,-.069],[r,.036],[.091,.241],[.061,.301]],style?dye:trim,metal,18);
   f.bulb(x,y-.08,z,r*.714,.164,r*.714,sun,lit)
  }
  box(x,z,1.91*r,1.91*r,y-(style===1?.371:.228),ceiling)
 }
 function tuft(g,x,y,z,s,seed,count=18){
  for(let j=0;j<count;j++){
   const a=seed+j*2.399,len=s*(.43+.642*hash(j,seed)),r=s*(.24+.543*hash(seed+3,j));
   const point=(t,v)=>pt(a+v*.24,r*t,y+len*(1.91*t-1.14*t*t)-abs(v)*s*.07,x,z);
   for(let k of K){
    const c=[0x365e44,0x619054,0x88a559,0x347765,0x427648][(j+1+k)%5];
    g.face([x,y,z],point(.57,k),point(1,0),point(.54,0),c,mat)
   }
  }
 }
 function pot(x,y,z,s=1,c=ivory,tall=false){
  lathe(f,x,y,z,[[.239,0],[.39,.11],[.448,.551],[.383,.716],[.336,.716],[.324,.608]],c,stone,15,s,s);
  f.disc(x,y+.627,z,.337*s,.031,wood,mat,14);
  tuft(f,x,y+.609,z,s,floor(73*abs(x+z)));
  box(x,z,s*.826,s*.826,y,y+1.25);
  if(!tall)return;
  const base=[x,y+.581,z],top=[x+.111,y+2.703,z-.08];
  m.pole(base,top,.076,wood,oak,8);box(x,z,.274,.274,y+.51,y+2.868);
  for(let j=0;j<9;j++){
   const a=j*2.4,t=pt(a,.641,y+2.443+.514*cos(j*3.03),x,z);
   f.pole(lerp(base,top,.472+j*.038),t,.039,wood,oak,7);
   tuft(f,...t,.781,j+4,11);
   for(let k=0;k<4;k++){
    const p=pt(a+.57*k,.315,t[1]+.168*cos(k),t[0],t[2]);
    f.primitive(grape,...p,.071,.095,.076,lemon,mat,[.079,a,.34])
   }
  }
 }
 // Heights are shared by visual tiles and Skins10; do not flip the underside diagonal.
 function panelRoof(g,A,B,C,D,h,c,s,hit){
  g.face(A,B,C,D,c,s);g.face(up(A,-h),up(D,-h),up(C,-h),up(B,-h),s===glass?sky:trim,s===glass?glass:oak);
  if(hit)hit(A,B,C,D)
 }
 function plate(x,z,w,d,y,h=.356,c=ivory){
  m.panel(x,y-h/2,z,w,h,d,c,stone);box(x,z,w,d,y-h,y,'slab')
 }
 // Lake-facing segment remains open at its centre. Wide doors at both ends
 // let the whole street be traversed without stepping through glass.
 function foyer(x0,x1,z0,z1,h,tall=0){
  const y=0,door=2.103;
  const floorZ=(z0+z1)/2;
  m.panel((x0+x1)/2,.012,floorZ,x1-x0,.024,z1-z0,i===2?0xbf9163:0xe0d6c3,i===2?ipe:stone);
  for(let z of [z0,z1]){
   for(let k of K){
    const end=k<0?x0:x1,a=[end,y,z],b=[k*door,y,z];
    screen(m,a,b,h,true,false,z===z1);
    pier(b[0],z,0,h,.125);
    const width=abs(end-k*door),part=floor(width*.45);
    for(let j=1;j<=part;j++){
     const u=L(k*door,end,j/(part+1));
     if(z===z1)for(let r=-1;r<=1;r++){
      const x=u+r*.185;
      m.panel(x,h/2,z+.127,.082,h,.251,r===0?dye:trim,i===2?oak:metal,0,[0,k*.327,0]);
      if(r===0)f.panel(x,h/2,z+.272,.031,h*.843,.035,sun,lit)
     }
    }
    far.panel((end+k*door)/2,h/2,z,width,h,.108,z===z1?dye:sky,mat)
   }
   m.panel(0,h-.36,z,4.346,.729,.326,deep,metal);box(0,z,4.36,.342,h-.731,h);
   m.panel(0,h-.754,z,4.391,.052,.342,sun,lit);
   if(z===z1)sign(title,en,0,h-.357,z+.179,2.726)
  }
  for(let x of [x0,x1]){
   screen(m,[x,0,z0],[x,0,z1],h,true,false,true);
   far.panel(x,h/2,floorZ,.112,h,z1-z0,deep,mat);
   for(let z of [z0,z1])pier(x,z,0,h,.228)
  }
  for(let k of K){
   pot(3.202*k,0,z1+.786,.843);
   f.panel(k*1.971,1.399,z1+.136,.086,.675,.087,brass,metal);
   f.panel(k*1.971,.12,z1+.136,.108,.226,.102,dye,metal)
  }
  for(let k of [-1,1])f.panel(k*1.61,.033,0,.034,.008,z1-z0,brass,metal);
  for(let j=-6;j<=6;j++){
   if(i===2||i===4)f.panel(0,.028,j*.879,x1-x0-.31,.006,.015,trim,oak)
  }
  if(tall){
   // Behind the taller glazing a blind frieze conceals the edge beam.
   for(let z of [z0,z1])m.panel((x0+x1)/2,h-.274,z,(x1-x0)+.264,.546,.249,trim,oak)
  }
 }
 function edgeLights(x1,x2,z,y){
  for(let j=0;j<2;j++){
   const x=j?x2:x1;
   f.panel(x,y+.41,z,.152,.82,.152,deep,metal);
   f.panel(x,y+.962,z,.169,.302,.169,sun,lit);
   f.panel(x,y+1.131,z,.211,.056,.211,trim,metal);
   box(x,z,.19,.19,y,y+1.172)
  }
 }
 // 24 treads at 18 cm per storey. Open landing on the gallery side.
 function stair(x,y,dir,width=2.557){
  const steps=24,run=8.64;
  for(let j=0;j<steps;j++){
   const h=y+.18*(j+1),z=dir*(-4.32+.36*(j+.5));
   m.panel(x,h-.178,z,width,.356,.36,j%2?ash:0xcfbda4,stone);
   box(x,z,width,.36,h-.356,h,'slab');
   f.panel(x,h+.005,z-dir*.136,width,.013,.022,brass,metal);
   f.panel(x,h-.089,z-dir*.182,width,.037,.016,amberOrIce(),lit)
  }
  for(let k of K){
   const p=[x+k*width/2,y,-dir*4.32],q=[p[0],y+H,dir*4.32];
   band(m,p,q,-.365,.176,deep,metal);band(m,p,q,.176,1.148,sky,glass);
   band(far,p,q,-.35,1.12,dye);
   bar(m,up(p,1.166),up(q,1.166),.077,.089,brass);
   for(let j=0;j<12;j++){
    const a=lerp(p,q,j/12),b=lerp(p,q,(j+1)/12);
    segment(a,b,.102,a[1]-.349,b[1]+1.217,'rail');
    f.pole(up(a,.128),up(a,1.146),.026,deep,metal,6)
   }
  }
  const a=[x-width/2,y,-dir*4.32],b=up([a[0],y,dir*4.32],H);
  for(let g of [m,far])g.face(up(a,-.34),up(b,-.34),[b[0]+width,b[1]-.34,b[2]],[a[0]+width,a[1]-.34,a[2]],ivory,stone)
 }
 function amberOrIce(){return i===0||i===1?frost:sun}
 function landing(left,right,y,k,entry){
  const p=k*4.32,q=k*8.316;
  plate((left+right)/2,(p+q)/2,right-left,3.996,y);
  screen(m,[left,y,p],[left,y,q],1.14,true,true);
  screen(m,[left,y,q],[right,y,q],1.14,true,true);
  const gap=entry[0],last=entry[1];
  if(gap>left+.12)screen(m,[left,y,p],[gap,y,p],1.14,true,true);
  if(last<right-.12)screen(m,[last,y,p],[right,y,p],1.14,true,true);
  m.disc(left+.302,(y-.396)/2,q-k*.414,.18,y-.396,deep,metal,8);
  box(left+.302,q-k*.414,.361,.361,0,y-.39)
 }
 function shop(x,y,z,label,keys,a=0){
  const N=keys.length,w=N*.856+.726,O=pose(x,y,z,a);
  const panel=(u,h,v,B,C,D,c,s=mat)=>f.panel(...O(u,h,v),B,C,D,c,s,0,[0,a,0]);
  const hull=(u,h,v,B,C,D)=>{const [x0,y0,z0]=O(u,h,v);box(x0,z0,B,D,y0,y0+C,'wall',a)};
  panel(0,.53,0,w,.95,1.132,deep,oak);
  panel(0,.079,0,w+.022,.158,1.189,trim,metal);
  panel(0,1.032,0,w+.096,.109,1.247,ivory,stone);
  hull(0,0,0,w+.059,1.086,1.231);
  for(let j=-11;j<=11;j++){
   const u=(w-.147)*j/22;
   panel(u,.554,.573,.052,.727,.039,j%4?trim:brass,metal)
  }
  panel(0,.936,.581,w+.042,.033,.042,sun,lit);
  panel(0,1.717,-2.096,w+.21,3.434,.207,deep,oak);
  hull(0,0,-2.096,w+.21,3.434,.234);
  panel(0,.521,-1.848,w+.076,1.042,.398,trim,oak);
  hull(0,0,-1.839,w+.108,1.042,.412);
  for(let k of K){
   panel(k*(w/2-.089),1.701,-1.786,.158,3.402,.389,trim,metal);
   for(let j=0;j<3;j++){
    const h=1.099+j*.626;
    panel(k*w*.33,h,-1.749,w*.307,.066,.539,ivory,stone);
    panel(k*w*.33,h-.054,-1.557,w*.31,.029,.038,sun,lit);
    for(let n=-2;n<=2;n++){
     const u=k*w*.33+n*w*.054,p=O(u,h+.038,-1.728),height=.331+.121*hash(n+j,k*i);
     lathe(f,...p,[[.069,0],[.078,.065],[.072,height*.69],[.036,height*.79],[.031,height]],(j+n)%2?dye:brass,mat,9);
     f.disc(...up(p,height),.032,.047,ivory,metal,8)
    }
   }
   const u=k*(w/2-.194);
   panel(u,1.621,-.35,.068,3.242,.075,brass,metal);
   hull(u,0,-.35,.087,3.243,.095)
  }
  panel(0,3.219,-.931,w+.157,.141,2.405,dye,metal);
  panel(0,3.115,-.051,w-.199,.063,.094,sun,lit);
  hull(0,3.051,-.95,w+.168,.261,2.382);
  const p=O(0,2.239,-1.967);
  if(i!==3)sign(label,'S E L E C T    /    0'+(i+1),...p,w*.35,a);
  const goods=keys.map((key,n)=>({key,x:(n-(N-1)/2)*.856,y:1.0865,z:-.057,scale:1.042}));
  const browse=ctx.counter(label,x,y,z,a,goods);
  act(...O(0,0,1.889),2.03,label+' · 选购',browse)
 }

 // A single dynamic mesh per moving part. Batches are local and parented
 // only to the near group. The host retains ownership of its three models.
 function moving(tag,paintPart){
  const holder=new T.Group(),b=R8.model(holder,false);
  paintPart(b);b.end();
  const node=holder.children.length===1?holder.children[0]:holder;
  node.name=tag;group.add(node);return node
 }
 function pause(label,x,y,z,angle,pitch=-.12,extra=null){
  const s={title:label,kind:'rest9',pad:true};
  s.tick=(dt,j)=>{
   s.pan=clampE(s.pan+dt*j.h,-1.33,1.33);s.tilt=clampE(s.tilt+dt*j.v,-1.03,.933);
   Trips.status(label,'拖动环顾 · 空格拍照 · E 起身')
  };
  s.lens=()=>{
   const a=angle+s.pan,p=clampE(pitch+s.tilt,-1.24,1.19);
   eye([x,y,z],[x+sin(a)*cos(p),y+sin(p),z-cos(a)*cos(p)],61)
  };
  s.buttons=[['Space','拍照',()=>photo(label),'main'],['KeyE','起身',leave]];
  if(extra)extra(s);
  Trips.begin(s)
 }
 function sofa(x,y,z,a,w,c,t){
  const O=pose(x,y,z,a);
  function pad(u,h,v,b,j,d,col,r,tilt=0){
   f.panel(...O(u,h,v),b,j,d,col,wool,r,[tilt,a,0])
  }
  f.panel(...O(0,.188,0),w-.212,.277,.85,deep,oak,0,[0,a,0]);
  pad(0,.381,0,w,.242,1.046,c,.119);
  pad(0,.699,-.416,w,.787,.279,c,.132,-.167);
  for(let k of K){
   pad(k*(w/2-.117),.579,.015,.234,.289,.941,c,.112);
   pad(k*(w/2-.557),.736,-.102,.516,.546,.218,k<0?ivory:dye,.096,-.257)
  }
  box(x,z,w,1.041,y,y+1.103,'wall',a);
  act(...O(0,0,1.483),1.691,t+' · 小坐',()=>pause(t,...O(0,1.321,0),PI-a))
 }
 // Ceramic charger, courses, stemware and stitched place mat.
 function setMeal(x,y,z,a,style){
  const O=pose(x,y,z,a);
  f.panel(...O(0,.009,0),.697,.015,.587,style?dye:wood,wool,0,[0,a,0]);
  lathe(f,...O(0,.02,0),[[.01,0],[.181,0],[.241,.037],[.22,.048],[.168,.023],[.01,.023]],white,stone,20);
  f.disc(...O(0,.043,0),.178,.007,style?cream:0x934b24,mat,18);
  if(!style){
   for(let j=0;j<5;j++){
    const p=O(-.122+.054*j,.083,.039);
    f.primitive(grape,...p,.037,.044,.098,j%2?0xc86f45:0xe38b52,mat,[0,a,.199]);
    f.panel(...up(p,.042),.012,.004,.119,cream,mat,0,[0,a-.197,0])
   }
   f.primitive(grape,...O(.076,.079,-.096),.084,.059,.058,white,mat)
  }else{
   for(let j=-1;j<=1;j++){
    const u=.079*j;
    f.primitive(grape,...O(u,.071,.023),.077,.031,.125,lemon,mat,[0,a+.418,.103]);
    f.primitive(grape,...O(u,.121,.023),.049,.061,.042,j===0?pink:cream,mat);
    f.primitive(grape,...O(u,.169,.029),.031,.016,.046,fern,mat,[0,a,.32])
   }
  }
  for(let k of K){
   const u=style?k*.292:.29+k*.023;
   f.pole(O(u,.031,-.171),O(u,.039,.217),.009,style?brass:trim,metal,6);
   if(style)f.panel(...O(u,.041,-.183),.032,.013,.061,brass,metal,0,[0,a,0])
  }
  const p=O(-.347,.018,-.241);
  lathe(f,...p,[[.064,0],[.063,.013],[.012,.023],[.009,.122],[.069,.166],[.071,.282],[.066,.289]],white,glass,12);
  f.disc(...up(p,.185),.059,.051,style?lemon:0xa34a33,mat,12)
 }
 function dining(x,z,style,y=0){
  const h=y+.813;
  lathe(f,x,y,z,[[.424,.02],[.435,.074],[.233,.135],[.081,.236],[.092,.693],[.447,.716]],deep,metal,16);
  if(style){
   f.disc(x,h-.053,z,.946,.106,ivory,stone,32);
   f.disc(x,h-.097,z,.952,.027,brass,metal,32)
  }else{
   dais(f,x,h-.113,z,1.814,.113,1.461,.172,trim,oak);
   for(let k of K)f.panel(x+.891*k,h-.076,z,.023,.048,1.25,brass,metal)
  }
  box(x,z,1.769,style?1.74:1.437,y,h);
  for(let k of K){
   const u=x+k*1.341;
   for(let j of K)for(let b of K)f.pole([u+j*.256,y+.033,z+b*.277],[u+j*.205,y+.471,z+b*.206],.031,trim,oak,7);
   f.disc(u,y+.39,z,.372,.064,trim,oak,22);
   f.disc(u,y+.471,z,.366,.121,style?dye:ivory,wool,22);
   const back=(a,q,d)=>[u+k*d*cos(a),y+q,z+d*sin(a)];
   for(let j=-7;j<7;j++){
    const a=j*.184,b=a+.184,r=.899+.116*cos(2*a),s=.899+.116*cos(2*b);
    f.face(back(a,.452,.361),back(a,r,.404),back(b,s,.404),back(b,.452,.361),style?liningColor():wood,oak);
    f.pole(back(a,r,.406),back(b,s,.406),.029,brass,metal,6);
    f.pole(back(a,.488,.352),back(a,r-.04,.394),.013,cream,metal,5)
   }
   box(u,z,.837,.783,y,y+1.039);
   setMeal(x+k*.498,h,z,k*PI*.5,style)
  }
  lathe(f,x,h,z,[[.066,0],[.107,.083],[.058,.194],[.053,.266]],dye,metal,14);
  for(let j=0;j<4;j++){
   const p=pt(j*2.399,.082,h+.447+.097*sin(j*1.341),x,z);
   f.pole([x,h+.151,z],p,.007,fern,mat,4);
   f.primitive(grape,...p,.054,.072,.053,j%2?pink:cream,mat)
  }
  act(x,y,z+1.461,1.79,'湖景双人桌 · 落座',()=>{
   let k=1,detail=false;
   pause('临水双人席',x+1.34,y+1.291,z,-1.571,-.441,s=>{
    s.buttons.unshift(['KeyQ','换座',()=>{k=-k;s.pan=s.tilt=0}],['KeyR',()=>detail?'看风景':'看餐点',()=>{detail=!detail;s.pan=s.tilt=0}]);
    s.lens=()=>{
     const a=(detail?-1.57:-.751)*k+s.pan,p=(detail?-.446:-.091)+s.tilt,u=x+k*1.324;
     eye([u,y+1.31,z],[u+sin(a)*cos(p),y+1.31+sin(p),z-cos(a)*cos(p)],detail?45:63)
    }
   })
  })
 }
 function liningColor(){return 0xb99068}
 // Raised gallery: the straight western chord fits the paired stair heads.
 function gallery(y,left,right,zr,entry=true){
  const d=8.316,N=8,r=zr,hit=ctx.skin(.356),p=[(left+right)*.5,y,0];
  const q=[[left,y,-d],[left,y,-4.32],[left,y,4.32],[left,y,d]];
  for(let k of [1,-1])for(let j=0;j<=N;j++){
   const a=(k===1?j/N:1-j/N)*PI/2;
   q.push([right-r+r*sin(a),y,k*(d-r+r*cos(a))])
  }
  if(i===5){
   // A crescent balcony steps back around the optical barrel. The western
   // chord and its two landing cuts remain identical on all three levels.
   q.length=4;
   const ecc=7.42-.527*(y/H-1),dz=7.493-.643*(y/H-1);
   for(let j=0;j<=18;j++){
    const a=-.232+j*(PI+.464)/18;
    q.push([5.414+ecc*sin(a),y,dz*cos(a)])
   }
  }
  loop(q,(a,b,j)=>{
   m.face(p,a,b,p,ivory,stone);m.face(up(p,-.356),up(b,-.356),up(a,-.356),up(p,-.356),trim,oak);
   hit(p,a,b,p);
   band(m,a,b,-.356,-.249,deep,metal);band(m,a,b,-.249,-.199,amberOrIce(),lit);
   band(m,a,b,-.199,0,ivory,stone);
   far.face(p,a,b,p,ivory);far.face(up(p,-.356),up(b,-.356),up(a,-.356),up(p,-.356),trim);
   band(far,a,b,-.356,.718,ivory);
   const gate=entry&&((j===0&&entry<0)||(j===2&&entry>0));
   if(!gate)screen(m,a,b,1.142,true,true);
   if(i===5&&j>=3){
    const u=lerp(a,b,.5);
    f.pole(up(u,-.361),up(u,-.412),.056,sun,lit,7)
   }
  })
 }
 function galleryStart(){
  foyer(-9.458,12.288,-6.682,6.682,H-.357);
  gallery(H,-9.855,13.184,3.89,-1);stair(-11.913,0,-1,2.94);
  landing(-13.76,-9.855,H,-1,[-13.382,-10.441]);
  for(let z of [-6.16,6.16])edgeLights(-7.747,11.074,z<0?-7.724:z,H);

 }
 // Roof curves are sampled only once per resolution. Radial and Cartesian
 // patches share a diagonal and their actual collision surface.
 function patch(g,at,n,k,depth,c,hit,style=0){
  const fine=g===m;
  for(let a=0;a<n;a++)for(let b=0;b<k;b++){
   const u=a/n,v=(a+1)/n,p=b/k,q=(b+1)/k;
   const A=at(u,p),B=at(v,p),C=at(v,q),D=at(u,q);
   const pane=fine&&style===1&&a%10<2&&b>0&&b<k-1;
   if(fine)panelRoof(g,A,B,C,D,depth,pane?sky:c,pane?glass:metal,hit);
   else{g.face(A,B,C,D,c,mat);g.face(up(A,-depth),up(D,-depth),up(C,-depth),up(B,-depth),trim,mat)}
   const trimEdge=(a,b)=>{
    if(!fine){band(g,a,b,-depth,0,c);return}
    band(g,a,b,-depth-.061,-depth+.111,deep,metal);
    band(g,a,b,-depth+.111,-depth+.148,sun,lit);
    band(g,a,b,-depth+.148,.034,ivory,stone)
   };
   if(!a)trimEdge(A,D);if(a===n-1)trimEdge(B,C);
   if(!b)trimEdge(A,B);if(b===k-1)trimEdge(D,C);
   if(fine&&a%4===0){
    bar(f,up(A,-depth-.048),up(D,-depth-.048),.142,.151,trim,oak);
    bar(f,up(A,-depth-.131),up(D,-depth-.131),.032,.026,sun,lit)
   }
  }
 }
 function telescope(x,y,z,large){
  const h=y+(large?1.66:1.478);
  f.disc(x,y+.103,z,.338,.188,deep,metal,18);
  f.pole([x,y+.134,z],[x,h,z],.087,brass,metal,12);
  for(let k of K)f.pole([x+k*.194,h-.32,z],[x+k*.194,h+.161,z],.043,deep,metal,9);
  for(let k of (large?[0]:K)){
   const u=x+k*.123,r=large?.191:.107;
   const q=t=>[u,h+.11+(large?.341:-.136)*t,z-t];
   f.pole(q(-.334),q(.635),r,deep,metal,18);
   for(let j of [-.295,.272,.614])f.pole(q(j),q(j+.031),r*1.046,brass,metal,18);
   f.pole(q(.651),q(.669),r*.826,sky,glass,16)
  }
  box(x,z,.716,1.061,y,h+.39);
  act(x,y,z+1.248,1.641,large?'天文望远镜 · 巡天':'观鸟镜 · 远眺',()=>{
   let zoom=1;
   const s={kind:'rest9',title:large?'望星天文台':'白鹭湾观鸟镜',pad:true};
   s.buttons=[['Space','拍摄',()=>photo(s.title),'main'],['KeyQ',()=>zoom===1?'放大':'还原',()=>{zoom=3-zoom}],['KeyE','离开',leave]];
   s.tick=(dt,j)=>{s.pan=clampE(s.pan+dt*j.h*.45,-1.15,1.15);s.tilt=clampE(s.tilt+dt*j.v*.386,-.44,.537);
    Trips.status(zoom===2?'高倍观察':'广角观察','拖动取景 · Q 调节倍率 · 空格拍摄')};
   s.lens=()=>{
    const a=s.pan,b=clampE((large?.571:-.119)+s.tilt,-.436,1.352);
    eye([x,h+.21,z-.772],[x+sin(a)*cos(b),h+.21+sin(b),z-.772-cos(a)*cos(b)],(large?35:44)/zoom)
   };
   Trips.begin(s)
  })
 }

 function bird(x,y,z,h,j){
  const c=[white,0x88a4ac,0x269b9c][j],O=pose(x,y,z,j===1?-.761:.512);
  for(let k of K){
   f.pole(O(k*.112,0,.07),O(.081*k,h*.35,.012),.016,brass,metal,6);
   f.pole(O(.081*k,h*.35,.012),O(k*.079,h*.54,-.09),.02,ink,metal,6)
  }
  f.bulb(...O(0,.558*h,0),.221,.241,.422,c,wool,[.25,.531,0]);
  for(let k of K)for(let a=0;a<8;a++){
   const t=a*.047;
   f.bulb(...O(k*(.179-.09*t),.637*h-.397*t,-.119-.355*t),.051,.084,.384-t*.29,a%2?c:ivory,wool,[.182-t,.531+.086*k,.02])
  }
  const top=O(0,h,.223);
  f.pipe([O(0,.578*h,.181),O(0,.662*h,.31),O(0,.879*h,.138),top],.065,c,wool,9,19);
  f.bulb(...top,.123,.118,.158,c,wool);
  for(let k of K)f.primitive(grape,...O(k*.119,h+.023,.252),.023,.024,.024,ink);
  f.primitive(new T.ConeGeometry(.059,.356,11),...O(0,h-.019,.468),1,1,1,lemon,metal,[1.708,j===1?-.761:.512,0])
 }
 function birds(){
  const x=-4.92;
  dais(f,x,0,-2.145,6.854,.489,3.612,1.33,deep);
  dais(f,x,.49,-2.145,6.758,.071,3.509,1.29,sea,metal);
  box(x,-2.145,6.547,3.271,0,.621);
  const targets=[];
  for(let j=0;j<3;j++){
   const u=x+(j-1)*1.958,z=-2.363+.384*cos(j*3.19),h=[1.967,1.719,1.412][j];
   f.bulb(u,.603,z,.874,.297,.677,ash,stone);
   bird(u,.842,z,h,j);
   tuft(f,u-.639,.546,z-.426,.851,j+5);
   targets.push([u,1.023+.561*h,z]);
   for(let t=0;t<7;t++){
    const y=1.188+.811*hash(j,t),p=[u-.691+t*.187,y,z-.691];
    f.pole([p[0],.526,p[2]],p,.012,fern,mat,5);
    f.primitive(grape,...p,.038,.158,.039,trim,oak)
   }
  }
  act(x,0,.749,1.998,'湿地小窗 · 辨认水鸟',()=>{
   let n=0;
   const s={kind:'rest9',title:'湖畔鸟志'};
   s.buttons=[['KeyQ','下一只',()=>{n=(n+1)%3;s.pan=s.tilt=0}],['Space','收进相册',()=>photo(['白鹭','苍鹭','翠鸟'][n]),'main'],['KeyE','离开',leave]];
   s.tick=()=>Trips.status(['白鹭 · 纯白蓑羽','苍鹭 · 灰蓝翼背','翠鸟 · 蓝绿羽色'][n],'Q 换展品 · 拖动观察细节 · 空格拍照');
   s.lens=()=>{
    const p=targets[n];eye([p[0]+1.84*sin(s.pan),p[1]+.32+s.tilt*.55,p[2]+2.431*cos(s.pan)],p,51)
   };Trips.begin(s)
  })
 }
 function observatory(){
  galleryStart();birds();
  shop(6.47,0,2.08,'候鸟手记',['lens','postcard','lamp','tea','water']);
  sofa(6.432,0,-3.61,PI,3.234,sky,'西汀窗畔');
  for(let x of [-4.78,5.647])pendant(x,H-.364,4.437,1.166,.326);
  // Octagonal copper rim and a slotted hemispherical observatory.
  for(let k of K){pier(-8.21,4.41*k,H,3.536,.143);pier(10.441,4.591*k,H,3.536,.143)}
  const cap=ctx.skin(.394),X=3.174,Y=8.217,R=5.231;
  // Inlaid compass rose between the gallery and the north lookout.
  for(let j=0;j<32;j++){
   const p=(k,r)=>pt(k*TAU/32,r,H+.019,X,0);
   f.face(p(j,2.422),p(j+1,2.422),p(j+1,2.508),p(j,2.508),brass,metal);
   f.face(p(j,1.94),p(j+.22,2.41),p(j+.4,1.94),p(j+.22,1.53),j%4?dye:brass,stone);
   if(j%4===0)f.disc(...p(j,2.46),.066,.012,frost,lit,9)
  }
  function crown(g,N,K,near){
   const at=(j,b)=>{
    const a=j*TAU/N,d=b*1.543;
    return pt(a,R*cos(d),Y+R*sin(d),X,0)
   };
   const edge=j=>{
    const a=j*TAU/N,x=sin(a),z=cos(a);
    const t=min((x<0?12.456:9.16)/max(.0001,abs(x)),6.511/max(.0001,abs(z)));
    return pt(a,t,Y,X,0)
   };
   for(let j=0;j<N;j++){
    const a=edge(j),b=edge(j+1);
    panelRoof(g,a,b,at(j+1,0),at(j,0),.394,dye,metal,near?cap:null);
    band(g,a,b,-.394,.117,ivory,stone);
    if(near)band(g,a,b,.117,.17,sun,lit);
    const visor=abs(j+.5-N/2)<N*.063;
    for(let k=0;k<K;k++){
     const p=at(j,k/K),q=at(j+1,k/K),r=at(j+1,(k+1)/K),t=at(j,(k+1)/K);
     panelRoof(g,p,q,r,t,.394,visor?sky:j%3?ivory:0xc9d8d9,visor?glass:metal,near?cap:null);
     if(near&&j%3===0){
      bar(m,p,t,.071,.068,brass);
      bar(f,up(p,-.407),up(t,-.407),.043,.046,frost,lit)
     }
    }
    if(near){
     band(f,at(j,0),at(j+1,0),-.086,.164,brass,metal);
     bar(m,at(j,.25),at(j+1,.25),.076,.076,dye)
    }
    const tip=[X,Y+R,0],l=at(j,1),r=at(j+1,1);
    g.face(l,tip,r,l,brass,metal);if(near)cap(l,tip,r,l)
   }
  }
  for(let k of K){
   for(let j=0;j<11;j++){
    const x=(k<0?-8.68:7.017)+j*.409;
    m.panel(x,H+1.772,5.721,.104,3.557,.426,j%3?dye:trim,metal,0,[0,k*.397,0]);
    if(j%2===0)f.panel(x,H+1.719,5.982,.045,3.091,.026,sun,lit)
   }
   box((k<0?-8.68:7.017)+2.045,5.721,4.292,.479,H,H+3.567)
  }
  crown(m,48,10,true);crown(far,24,5,false);
  m.disc(X,Y+R+.068,0,.297,.181,brass,metal,18);
  for(let k of K){
   pier(X+k*5.97,0,H,3.539,.162,trim);
   if(k===1)screen(m,[-6.251,H,5.78],[-2.578,H,5.78],3.55,true,false,true)
  }
  // Armillary on a fluted basalt plinth.
  lathe(m,X,H,0,[[1.26,.019],[1.311,.194],[1.01,.287],[.545,.411],[.496,.821],[.841,.931]],deep,stone,24);
  const globe=[X,H+2.56,0];
  box(X,0,3.281,3.442,H,H+4.526);
  for(let j=0;j<4;j++){
   const r=1.448+.116*j,g=new T.TorusGeometry(r,.039,7,64);
   m.primitive(g,...globe,1,1,1,j%2?trim:brass,metal,[.38+j*.74,.56*j,.39]);
   g.dispose()
  }
  f.bulb(...globe,.497,.497,.497,sun,lit);
  for(let n=0;n<38;n++){
   const a=n*TAU/38;
   f.primitive(grape,X+1.684*cos(a),globe[1]+1.684*sin(a),.012,.051,.046,.045,n%4?brass:frost,n%4?metal:lit)
  }
  m.pole([X,H+.862,0],[X,H+4.622,0],.043,brass,metal,12);
  telescope(-3.976,H,-6.917,false);telescope(7.262,H,-6.961,true);
  sofa(-4.446,H,2.373,PI,3.416,dye,'星穹下');
  for(let k of K)pot(9.687,H,k*3.719,1.349);
  act(X,H,2.728,1.76,'浑仪 · 环绕观测',()=>{
   const s={kind:'rest9',title:'星穹浑仪'};
   let orbit=true;
   s.buttons=[['KeyQ',()=>orbit?'停住':'继续',()=>{orbit=!orbit}],['Space','拍照',()=>photo('星穹浑仪'),'main'],['KeyE','离开',leave]];
   s.tick=dt=>{if(orbit)s.pan+=dt*.269;Trips.status('浑仪与星穹','拖动改变视角 · Q 停住 · 空格拍照')};
   s.lens=()=>eye(pt(s.pan,4.303,H+2.478+1.272*sin(s.tilt),X,0),globe,58);
   Trips.begin(s)
  })
 }
 // A carved touring launch. Sections run from a broad transom to the
 // flared stem. The teak sole, boot stripe and gunwale follow the same loft.
 function launch(){
  const x=-5.912,z=-.499;
  const point=(u,t,k)=>{
   const b=(1-u**3.76)*(.856+.174*sin(PI*u));
   return [x+k*(.018+b*t*1.49),.531+t*.854+.247*u*u,z+4.393-8.713*u]
  };
  for(let k of K){
   for(let j=0;j<32;j++){
    const a=j/32,b=(j+1)/32;
    for(let [t,h,c] of [[0,.31,deep],[.31,.371,brass],[.371,.872,ivory],[.872,.937,dye],[.937,1,trim]]){
     f.face(point(a,t,k),point(b,t,k),point(b,h,k),point(a,h,k),c,t===0?metal:mat)
    }
    f.pole(point(a,1,k),point(b,1,k),.055,brass,metal,7);
    if(j%4===0&&j>=16){
     f.pole(point(a,1,k),up(point(a,1,k),.425),.016,brass,metal,6);
     f.pole(up(point(a,1,k),.425),up(point(a+.125,1,k),.425),.026,brass,metal,7)
    }
    const l=u=>point(u,1,k),c=u=>point(u,1,0);
    if(j>18||j<5)f.face(l(a),l(b),c(b),c(a),trim,ipe);
    else{
     f.face(l(a),l(b),point(b,.659,k),point(a,.659,k),trim,oak);
     f.face(point(a,.659,k),point(b,.659,k),point(b,.659,0),point(a,.659,0),ash,ipe)
    }
   }
   f.face(point(0,0,k),point(0,1,k),point(0,1,0),point(0,0,0),deep,mat);
   for(let n=0;n<3;n++){
    const u=.281+n*.111,p=point(u,1,k);
    f.panel(p[0],p[1]-.179,p[2],.072,.169,.539,deep,glass,.031,[0,.01*k,.687*k])
   }
   for(let j of [0,1]){
    f.panel(x+k*.486,1.297,z+.113+j*1.586,.714,.239,.683,ivory,wool,.113);
    f.panel(x+k*.486,1.519,z+.401+j*1.586,.701,.654,.219,sky,wool,.108,[.15,0,0])
   }
   const a=point(.584,1,k),b=[x+k*.891,2.092,z-.438];
   f.pole(a,b,.033,brass,metal,8);
   f.face(a,b,[x,b[1],b[2]],[x,a[1],a[2]],sky,glass);
   f.pole(b,[x,b[1],b[2]],.029,metalColor(),metal,7)
  }
  for(let k of [-2.5,2.32]){
   f.panel(x,.283,z+k,3.26,.53,.397,wood,oak,.079);
   for(let s of K)f.panel(x+s*.783,.736,z+k,.396,1.083,.269,trim,oak,.029,[0,0,-s*.751])
  }
  f.panel(x,1.332,z-.629,1.923,.54,.48,deep,oak,.073);
  f.hoop(x+.542,1.651,z-.329,.228,.023,brass,metal,'z',26);
  for(let j=0;j<5;j++){
   const a=TAU*j/5;
   f.pole([x+.542,1.651,z-.329],[x+.542+sin(a)*.228,1.651+cos(a)*.228,z-.329],.012,brass,metal,5)
  }
  box(x,z+.46,3.102,7.853,0,2.127);box(x,z-3.988,1.451,.793,0,2.031);
  act(x+2.249,0,z+.62,1.74,'柚木快艇 · 试坐驾驶席',()=>pause('柚木驾驶席',x+.521,2.349,z+.032,0,-.217))
 }
 function metalColor(){return 0xc7cecc}
 function regatta(){
  const x=6.287,z=-1.116,y=.947;
  dais(m,x,0,z,7.318,.831,9.922,.803,deep);
  dais(m,x,.832,z,7.562,.105,10.052,.819,trim,oak);
  dais(m,x,.937,z,7.019,.023,9.587,.711,sea,metal);
  dais(f,x,.961,z,6.979,.028,9.551,.69,sky,glass);
  box(x,z,7.449,9.984,0,1.09);
  for(let k of K){
   f.panel(x+3.317*k,1.001,z,.054,.024,8.107,frost,lit);
   for(let j=0;j<3;j++){
    const a=2.449*j-2.51;
    f.panel(x+k*3.778,.495,z+a,.063,.258,1.573,dye,metal);
    f.panel(x+k*3.814,.541,z+a,.012,.026,1.441,sun,lit)
   }
  }
  const gate=[[-1.173,2.08],[1.258,-.36],[-.765,-2.912]];
  for(let [j,[u,w]] of gate.entries()){
   for(let k of K){
    const p=[x+u+k*.943,1.002,z+w];
    lathe(f,...p,[[.151,0],[.158,.104],[.104,.184],[.045,.347],[.011,.358]],k<0?pink:ivory,mat,12);
    f.disc(...up(p,.208),.108,.047,amberOrIce(),lit,12)
   }
   for(let i=0;i<6;i++)f.panel(x+u+(i-2.5)*.267,1.001,z+w,.132,.011,.039,white,lit)
  }
  for(let k of K)for(let j=-9;j<=9;j++)f.panel(x+k*3.593, .952,z+j*.497,j%3?.069:.147,.021,.032,ivory,mat);
  const skiff=moving('三门赛 · 练习帆船',b=>{
   for(let k of K){
    for(let j=0;j<12;j++){
     const p=(n,h)=>[k*(.012+.179*sin(n*PI/12)**.68)*(.67+2*h),h,.399-.067*n];
     b.face(p(j,0),p(j,.15),p(j+1,.15),p(j+1,0),deep,mat);
     b.face(p(j,.15),p(j+1,.15),[0,.15,p(j+1,0)[2]],[0,.15,p(j,0)[2]],ivory,mat)
    }
   }
   b.pole([0,.141,0],[0,.893,0],.017,wood,mat,6);
   b.face([0,.865,0],[.17,.246,.286],[0,.221,0],[0,.865,0],cream,mat);
   b.face([0,.736,0],[0,.211,-.337],[-.096,.197,-.06],[0,.736,0],pink,mat)
  });
  function home(){skiff.position.set(x,1.02,z+4.113);skiff.rotation.set(0,0,0)}
  home();
  act(x,0,z+6.185,1.956,'模型帆船 · 三门绕标赛',()=>{
   const s={kind:'rest9',title:'折帆杯 · 三门绕标',pad:true};
   let u,w,vx,passed,run,done,note,age,trim10;
   function reset(){
    u=vx=age=passed=trim10=0;w=4.113;run=done=false;note='左右移舵，依次穿过三道浮标门';home()
   }
   reset();
   s.buttons=[['Space',()=>done?'再试一轮':run?'暂停':'扬帆',()=>{if(done)reset();else run=!run},'main'],
    ['KeyQ','左舵',()=>{trim10=-.39}],['KeyR','右舵',()=>{trim10=.39}],
    ['KeyC','拍照',()=>photo('三门绕标赛')],['KeyE','离开',leave]];
   s.tick=(dt,j)=>{
    if(run){
     dt=min(.08,dt);age+=dt;
     const side=j.h||Math.sign(trim10);
     trim10=Math.sign(trim10)*max(0,abs(trim10)-dt);
     vx+=(side*2.372-vx)*(1-Math.exp(-dt*8.37));
     u+=vx*dt;w-=1.147*dt;
     if(abs(u)>3.04){done=true;note='触到池边，提前回舵再试'}
     const g=gate[passed];
     if(g&&w<=g[1]){
      if(abs(u-g[0])<.691)passed++;
      else{done=true;note='错过第 '+(passed+1)+' 道门'}
     }
     if(w< -4.061){done=true;note='顺利靠港 · 三道门全部通过'}
     if(done)run=false;
     skiff.position.set(x+u,1.019+.021*sin(age*4),z+w);
     skiff.rotation.set(.054*cos(age*3),-.24*vx,-.061*vx,'YXZ')
    }
    Trips.status(done?note:'通过 '+passed+' / 3 道门',done?'空格重置 · C 拍照 · E 离场':run?'A / D 或左右摇杆掌舵，空格暂停':note,passed/3)
   };
   s.lens=()=>eye([x+u*.47,4.441,z+w+1.857],[x+u*.47,.97,z+w-1.064],71);
   s.free=home;
   Trips.begin(s)
  })
 }
 function club(){
  foyer(-12.251,12.251,-7.563,7.563,4.61);
  const at=(u,v)=>{
   const a=u*2-1,b=v*2-1;
   return [a*13.703,5.137+5.37*(a*b)**2+2.309*(1-a*a)*(1-b*b)+1.76*a*b,b*9.173]
  };
  patch(m,at,24,12,.39,ivory,ctx.skin(.39),1);patch(far,at,12,7,.39,ivory);
  for(let k of K){
   for(let j of K){
    const p=at(k===1?1:0,j===1?1:0);
    m.pole([k*12.251,4.352,j*7.563],p,.159,trim,metal,10);
    segment([k*12.251,4.352,j*7.563],p,.251,4.322,p[1]);
    m.pole(p,[k*13.703,p[1]+.641,j*9.173],.091,brass,metal,7);
    m.disc(k*13.703,p[1]+.641,j*9.173,.126,.117,sun,lit,10)
   }
   for(let j=-5;j<=5;j++){
    const a=j/6,b=(j+1)/6;
    const p=at((a+1)/2,(k+1)/2),q=at((b+1)/2,(k+1)/2);
    m.face([p[0],4.603,k*7.563],[q[0],4.603,k*7.563],up(q,-.39),up(p,-.39),sky,glass);
    f.pole([p[0],4.603,k*7.563],up(p,-.39),.045,brass,metal,6)
   }
  }
  // Three reefing lines under each hem, with a mooring bollard at the foot.
  for(let k of K)for(let j of K){
   const x=12.679*k,z=8.48*j;
   const end=at(k>0?1:0,j>0?1:0);
   f.disc(x,.167,z,.294,.334,deep,metal,12);
   f.disc(x,.356,z,.354,.054,brass,metal,15);
   f.pole([x,.31,z],end,.042,ivory,metal,6);
   for(let h of [.984,1.111,1.237])f.disc(x,h-.578,z,.163,.043,brass,metal,12);
   box(x,z,.544,.544,0,1.341)
  }
  for(let j=0;j<=12;j++){
   const u=j/12,a=at(u,.25),b=at(u,.75);
   f.pipe([up(a,-.419),up(at(u,.5),-.422),up(b,-.419)],.067,deep,metal,6,7)
  }
  for(let k of K){
   const x=k*9.33;
   for(let j=0;j<4;j++){
    const u=x+.322*j,top=at((u/13.703+1)/2,.5);
    pendant(u,top[1]-.397,.013,1.217+j*.141,.148)
   }
  }
  // Bundled mooring line, stainless cleats and two toroidal rescue rings.
  for(let k of K){
   const x=k*8.762;
   for(let j=0;j<8;j++)f.hoop(x,.096+.069*j,6.812,.491+.061*sin(2.711*j),.048,ash,oak,'y',25);
   box(x,6.811,1.137,1.133,0,.659);
   f.hoop(x,2.023,7.413,.498,.119,pink,mat,'z',40);
   for(let n=0;n<4;n++){
    const a=n*PI*.5;
    f.pole([x+.498*cos(a)-.082*sin(a),2.023+.498*sin(a)+.082*cos(a),7.413],
     [x+.498*cos(a)+.082*sin(a),2.023+.498*sin(a)-.082*cos(a),7.413],.123,ivory,stone,11)
   }
   f.panel(x,2.546,7.479,.147,.143,.217,brass,metal);
   box(x,7.393,1.21,.234,1.389,2.657)
  }
  launch();regatta();shop(-9.879,0,.373,'帆手补给',['sun','goggles','water','sunscreen','towel'],PI/2);
  for(let k of K)pot(10.883*k,0,-6.214,1.071)
 }

 // Cedar fish hearth. Timing controls two independent faces of the skewer.
 function hearth(){
  const x=-6.272,z=-3.367;
  dais(f,x,.024,z,6.227,.719,3.447,.376,ink,stone);
  dais(f,x,.74,z,6.409,.191,3.494,.384,wood,ipe);
  box(x,z,6.33,3.5,0,.935);
  f.panel(x,.943,z,4.991,.073,2.302,0x373634,stone);
  for(let j=0;j<12;j++)for(let k=0;k<4;k++){
   const p=[x-2.21+j*.4,.98,z-.693+k*.46];
   f.primitive(grape,...p,.184,.109,.214,(j+k)%4?0x763223:0xfe8252,(j+k)%4?stone:lit,[.31,0,.1])
  }
  for(let j=-12;j<=12;j++)f.pole([x+.19*j,1.094,z-1.09],[x+.19*j,1.094,z+1.09],.022,ink,metal,7);
  for(let k of K)for(let b of K){
   const u=x+k*2.74,v=z+b*1.081;
   f.pole([u,.95,v],[u,3.023,v],.057,brass,metal,8);
   box(u,v,.123,.123,.93,3.23)
  }
  for(let k of K){
   f.face([x-3.064,2.842,z+1.42*k],[x+3.064,2.842,z+1.42*k],[x+1.648,3.804,z+.37*k],[x-1.648,3.804,z+.37*k],trim,metal);
   f.face([x+3.064*k,2.842,z-1.42],[x+3.064*k,2.842,z+1.42],[x+1.648*k,3.804,z+.37],[x+1.648*k,3.804,z-.37],wood,metal);
   f.panel(x,2.838,z+1.382*k,6.124,.09,.094,sun,lit)
  }
  f.panel(x,4.411,z,3.306,1.237,.76,deep,metal);
  box(x,z,6.112,2.831,2.793,3.812);box(x,z,3.32,.76,3.807,5.05);
  const food=moving('松木串 · 湖鱼',b=>{
   b.pole([0,0,-1.545],[0,0,1.617],.022,ash,mat,7);
   b.bulb(0,0,0,.242,.136,.622,0xce8252,mat);
   b.bulb(0,.019,.49,.163,.103,.179,0xc08967,mat);
   for(let k of K){
    b.face([0,0,-.368],[k*.257,.035,-.858],[0,.026,-.756],[-k*.027,0,-.476],0xb66a46,mat);
    b.primitive(grape,k*.125,.079,.581,.032,.026,.032,ink,mat);
    for(let j=-3;j<=3;j++){
     const h=.138*sqrt(1-(j*.168)**2);
     b.panel(0,k*h,.122*j,.272,.019,.021,0x965136,mat,0,[0,.41,0])
    }
   }
  });
  food.position.set(x,1.331,z);
  for(let k of K){
   setMeal(x+k*1.688,.947,z+1.384,0,0);
   for(let n=0;n<4;n++){
    const u=x+k*(.642+n*.421);
    f.pole([u,1.203,z-.951],[u,1.203,z+.937],.016,ash,oak,5);
    for(let j=0;j<5;j++)f.primitive(grape,u,1.196,z+.274*j-.628,.136,.08,.113,
     [0xd88c52,fern,0x974528,cream,pink][(n+j)%5],mat,[0,.46,.151])
   }
  }
  act(x,0,z+2.686,1.84,'炉端 · 双面炭烤',()=>{
   let side=0,p=[0,0],running=false,done=false,spin=0;
   const s={title:'炭烤湖鱼',kind:'rest9'};
   const restart=()=>{side=spin=0;p=[0,0];running=true;done=false};
   s.buttons=[['Space',()=>done?'重新烤':!running?'放上烤架':side?'出炉':'翻面',()=>{
    if(!running)restart();else if(!side)side=1;else{running=false;done=true}
   },'main'],['KeyQ','拍照',()=>photo('炉火正旺')],['KeyE','离开',leave]];
   s.tick=dt=>{
    if(running)p[side]=min(100,p[side]+min(dt,.08)*(side?23:18));
    spin+=((side?PI:0)-spin)*(1-Math.exp(-dt*11));food.rotation.z=spin;
    const ready=p.every(q=>q>=62&&q<=86);
    Trips.status(done?(ready?'外脆里嫩 · 两面都刚好':'再试一次 · '+(max(...p)>86?'火候过了':'火候还欠一点')):'正面 '+floor(p[0])+'%　背面 '+floor(p[1])+'%',
     '两面都要在 62% 至 86% 时按空格 · Q 拍照',p[side]/100)
   };
   s.lens=()=>eye([x+.273,2.644,z+2.283],[x,1.187,z],53);
   s.free=()=>{food.rotation.z=0};Trips.begin(s)
  })
 }
 function ember(){
  foyer(-12.013,12.013,-6.884,6.824,4.394);
  const at=(u,v)=>{
   const a=2*u-1,b=2*v-1,t=1-abs(b);
   return [a*14.079,4.82+3.758*t*t+.941*pow(a,8)*abs(b)**2,9.326*b]
  };
  patch(m,at,32,14,.396,0x46505a,ctx.skin(.396));patch(far,at,12,8,.396,0x46505a);
  for(let k of K){
   for(let j=0;j<14;j++){
    const a=at(k<0?0:1,j/14),b=at(k<0?0:1,(j+1)/14);
    m.face([k*12.013,4.287,a[2]*.732],[k*12.013,4.287,b[2]*.732],up(b,-.34),up(a,-.34),wood,oak)
   }
   for(let j=0;j<32;j++){
    const a=at(j/32,k===1?1:0),b=at((j+1)/32,k===1?1:0);
    m.face([a[0]*.854,4.283,k*6.824],[b[0]*.854,4.283,k*6.824],up(b,-.392),up(a,-.392),deep,oak)
   }
   for(let j=0;j<=60;j++){
    const t=j/60;
    for(let b=0;b<7;b++){
     const a=at(t,.5+k*b/14),q=at(t,.5+k*(b+1)/14);
     bar(f,up(a,.037),up(q,.037),.089,.079,0x515b63)
    }
   }
   for(let j=0;j<5;j++){
    const x=k*(3.045+1.783*j);
    pendant(x,4.469,7.833,.965+.23*sin(j),.249,1);
    f.panel(x,4.353,7.833,.167,.207,2.344,trim,oak)
   }
   for(let j=0;j<16;j++){
    const x=k*(2.243+.261*j);
    f.panel(x,3.253,7.229,.243,1.417+(j%4)*.034,.034,j%4?dye:0x8b3127,wool);
    f.panel(x,3.991,7.219,.265,.087,.086,trim,oak);
    f.panel(x,2.687,7.254,.245,.058,.019,cream,wool)
   }
   box(4.194*k,7.233,4.141,.092,2.448,4.07);
   dining(6.843,k*3.246,0);
   f.pole([6.843,5.069,k*3.246],[6.843,6.137,k*3.246],.022,deep,metal,7);
   pendant(6.843,5.144,k*3.246,2.311,.446,1)
  }
  m.pole([-14.198,8.619,0],[14.198,8.619,0],.19,deep,metal,12);
  box(0,0,28.46,.372,8.526,8.804,'slab');
  for(let k of K)for(let j of K)pier(k*12.765,j*7.889,0,4.7,.177,trim);
  shop(-6.307,0,3.975,'汀火食笺',['fish','meal','tea','salt','bread']);
  hearth()
 }
 function patisserie(){
  // The dessert trolley is separated from the till, so arranging a sampler
  // never changes inventory or generates a transaction.
  const x=6.781,z=2.476;
  dais(f,x,.154,z,4.563,.659,1.538,.439,dye,oak);
  dais(f,x,.812,z,4.764,.117,1.724,.475,ivory,stone);
  box(x,z,4.696,1.699,0,.945);
  for(let k of K)for(let t of K)f.pole([x+1.72*k,.183,z+.552*t],[x+1.72*k,.183,z+.698*t],.162,brass,metal,16);
  const slots=[];
  for(let j=0;j<3;j++){
   const u=x+(j-1)*1.29;
   f.disc(u,.969,z,.538,.069,brass,metal,32);
   f.disc(u,1.013,z,.507,.036,white,stone,36);
   const dessert=moving('柠花 · 甜点 '+j,g=>{
    g.disc(0,.094,0,.308,.187,0xb77047,mat,28);
    g.disc(0,.191,0,.301,.074,j===0?pink:j===1?lemon:0x7d7092,mat,28);
    for(let k=0;k<10;k++){
     const p=pt(k*TAU/10,.25,.239);
     g.primitive(grape,...p,.058,.067,.057,cream,mat);
     g.primitive(grape,...up(p,.05),.04,.041,.04,j===0?0xc73941:j===1?lemon:0x374676,mat)
    }
    for(let k of K)g.bulb(k*.047,.271,.018,.043,.025,.099,fern,mat,[.116,k*.47,.116])
   });
   dessert.position.set(u,1.033,z);slots.push(dessert)
  }
  const names=['草莓挞','柠檬塔','蓝莓酥'];
  act(x,0,z+1.701,1.832,'柠花餐车 · 摆盘拍照',()=>{
   let order=[0,1,2],zoom=0,target=0;
   const s={title:'湖风甜点车',kind:'rest9'};
   s.buttons=[['KeyQ','左中对调',()=>{[order[0],order[1]]=[order[1],order[0]]}],
    ['KeyR','中右对调',()=>{[order[1],order[2]]=[order[2],order[1]]}],
    ['KeyF',()=>target?'全景':'看主盘',()=>{target=1-target}],
    ['Space','拍照',()=>photo(names[order[1]]),'main'],['KeyE','离开',leave]];
   s.tick=dt=>{
    const a=1-Math.exp(-6.267*dt);
    zoom+=(target-zoom)*a;
    for(let j=0;j<3;j++){
     const p=slots[order[j]].position,delta=x+(j-1)*1.29-p.x;
     p.x+=delta*a;p.y=1.033+max(0,sin(abs(delta)/1.29*PI))*(j===1?.516:.064);
     p.z=z+.284*sin(delta*2.436)
    }
    Trips.status('主盘 · '+names[order[1]],'Q / R 调整顺序 · F 近看 · 空格拍照')
   };
   s.lens=()=>eye([x,2.853-zoom*.847,z+2.18-zoom*1.216],[x,1.138,z],59-zoom*21);
   s.free=()=>slots.forEach((o,j)=>o.position.set(x+(j-1)*1.29,1.033,z));
   Trips.begin(s)
  })
 }
 function citron(){
  foyer(-12.456,12.456,-7.156,6.921,4.541);
  const hit=ctx.skin(.368);
  for(let j=-1;j<=1;j++){
   const r=4.552,x=2*r*j,h=j?3.027:5.461;
   const at=(u,v)=>[x-r*cos(PI*u),4.933+h*sin(PI*u),L(-8.559,8.326,v)];
   patch(m,at,24,8,.368,ivory,hit,1);patch(far,at,12,4,.368,ivory);
   for(let k of K){
    const z=k===1?6.921:-7.156;
    for(let n=0;n<24;n++){
     const p=at(n/24,k===1?1:0),q=at((n+1)/24,k===1?1:0);
     const a=[p[0],p[1]-.363,z],b=[q[0],q[1]-.363,z];
     m.face(a,b,[b[0],4.526,z],[a[0],4.526,z],sky,glass);
     bar(m,a,b,.118,.118,trim);
     bar(f,up(p,-.397),up(q,-.397),.072,.074,sun,lit);
     if(n%3===0)bar(m,[a[0],4.392,z],a,.071,.084,dye)
    }
    if(j!==0){
     pier(x-r*j,z+.791*k,0,4.593,.261,ivory);
     for(let n=0;n<7;n++){
      const u=x+.549*(n-3);
      f.panel(u,4.172,k*7.297,.537,.043,1.741,n%2?ivory:lemon,wool,0,[.266*k,0,0]);
      f.panel(u,3.811,k*8.132,.537,.287,.043,n%2?ivory:lemon,wool)
     }
     box(x,k*7.293,3.819,1.832,3.692,4.407);
     pot(x+k*.89,0,5.503,1.15,ivory,true)
    }
   }
   for(let n=0;n<24;n++)for(let k of K){
    const a=at(n/24,.5+.29*k),b=at((n+1)/24,.5+.29*k);
    bar(f,up(a,-.439),up(b,-.439),.173,.172,dye)
   }
  }
  dining(6.636,-3.871,1);dining(-6.636,-3.871,1);
  for(let k of K){
   f.pole([6.636*k,6.9,-3.871],[6.636*k,7.351,-3.871],.019,deep,metal,7);
   pendant(6.636*k,6.928,-3.871,4.007,.468,2);
   pot(11.26*k,0,-4.421,1.18,ivory,true)
  }
  shop(-6.611,0,3.162,'柠花小厨',['meal','juice','cake','oil','jam']);
  patisserie()
 }

 function mixBar(){
  const x=-5.567,z=.538;
  dais(f,x,0,z,5.339,.992,2.302,.922,deep,oak,8);
  dais(f,x,.961,z,5.412,.084,2.418,1.002,brass,metal,8);
  dais(f,x,1.044,z,5.462,.106,2.453,1.036,ivory,stone,8);
  box(x,z,5.367,2.341,0,1.151);
  for(let j=-12;j<=12;j++)f.panel(x+j*.131,.534,z+1.154,.049,.752,.023,j%4?trim:sun,j%4?metal:lit);
  // A cut-glass shaker, copper jigger and three weighted pourers.
  const colors=[0xc63b64,0xf0ac4c,0x4ccfc3];
  for(let j=0;j<3;j++){
   const u=x+(j-1)*1.354;
   lathe(f,u,1.15,z-.793,[[.112,0],[.156,.119],[.134,.449],[.061,.539],[.053,.67]],colors[j],metal,18);
   f.disc(u,1.824,z-.793,.058,.036,goldTone(),metal,15);
   f.pipe([[u,1.842,z-.793],[u,1.933,z-.794],[u+.109,1.953,z-.79]],.014,brass,metal,6);
   lathe(f,u,1.153,z+.579,[[.147,0],[.139,.038],[.034,.058],[.022,.177],[.179,.231],[.199,.641],[.194,.654]],white,glass,24);
   f.disc(u,1.157,z+.579,.244,.012,deep,metal,18);
   for(let n=0;n<3;n++)f.panel(u-.1+n*.103,1.18,z+.967,.078,.046,.044,colors[n],lit)
  }
  const fluid=moving('夜航 · 三杯分层',b=>{
   for(let j=0;j<3;j++){
    const u=(j-1)*1.354;
    b.disc(u,.172,0,.169,.34,colors[j],mat,28);
    for(let k=0;k<6;k++)b.primitive(grape,...pt(k*1.047,.126,.328,u),.039,.019,.036,cream,mat)
   }
  });
  fluid.position.set(x,1.383,z+.579);
  const atLevel=(u,v,w)=>{
   const heights=[u,v,w];
   const geo=fluid.geometry,A=geo.attributes.position;
   if(!geo.userData.base)geo.userData.base=A.array.slice();
   const ref=geo.userData.base;
   for(let n=0;n<A.count;n++)A.setY(n,ref[n*3+1]*heights[Math.round(A.getX(n)/1.354)+1]);
   A.needsUpdate=true
  };
  atLevel(.632,.883,.478);
  lathe(f,x+2,1.16,z,[[.109,0],[.181,.469],[.111,.559],[.091,.681],[.01,.696]],brass,metal);
  lathe(f,x-2,1.162,z,[[.118,0],[.053,.16],[.114,.337],[.094,.337],[.046,.23]],brass,metal);
  act(x,0,z+2.099,1.94,'夜航吧台 · 三色特饮',()=>{
   const s={title:'夜航 · 三色无酒精特饮',kind:'rest9'},targets=[.625,.869,.48],cups=[0,0,0];
   let n=0,busy=false;
   function pour(){
    if(n===3){cups.fill(0);n=0;busy=false;return}
    if(busy)n++;busy=!busy&&n<3
   }
   s.buttons=[['Space',()=>n===3?'再调一组':busy?'停杯':'倒入',pour,'main'],['KeyQ','拍照',()=>photo('夜航特饮')],['KeyE','离开',leave]];
   s.tick=dt=>{
    if(busy){cups[n]=min(1,cups[n]+dt*.361);if(cups[n]===1){n++;busy=false}}
    atLevel(...cups.map(t=>max(.012,t)));
    const error=cups.reduce((s,v,j)=>s+abs(v-targets[j]),0);
    Trips.status(n===3?'配比得分 '+max(0,Math.round(100-error*76))+' / 100':
     ['莓果','金橘','薄荷'][n]+'　目标 '+Math.round(targets[n]*100)+'%　当前 '+Math.round(cups[n]*100)+'%',
     n===3?'空格重新调饮 · Q 拍照':'空格倒入或停杯 · 三杯分别对准目标刻度',n===3?1:cups[n])
   };
   s.lens=()=>eye([x,2.501,z+3.032],[x,1.486,z+.149],53);
   s.free=()=>atLevel(.632,.883,.478);Trips.begin(s)
  })
 }
 function goldTone(){return 0xd9b785}
 function lounge(){
  galleryStart();mixBar();
  shop(6.046,0,2.76,'水色吧台',['juice','milk','coffee','berry','water']);
  sofa(5.982,0,-2.482,PI,4.036,trim,'水色包厢');
  for(let j=-4;j<=4;j++){
   pendant(-5.556+j*.538,H-.356,-.766,1.065+.41*cos(j*1.23),.194,2);
   f.panel(-5.566+j*.551,1.889,-4.388,.207,3.777,.244,j%3===0?brass:trim,metal,0,[0,.413,0])
  }
  box(-5.566,-4.388,4.712,.332,0,3.806);
  const roof=(u,v)=>{
   const a=TAU*u,r=.108+.892*v;
   return [1.594+11.864*r*sin(a)*(1+.22*cos(a)**2),H+5.216+(.97*cos(3*a-.3)+.584*sin(a))*r+.61*cos(v*PI),
    8.986*r*cos(a)*(1+.26*sin(a)**2)]
  };
  const hit=ctx.skin(.298);
  patch(m,roof,60,6,.298,dye,hit,1);patch(far,roof,24,3,.298,dye);
  for(let j=0;j<60;j++){
   const a=roof(j/60,0),b=roof((j+1)/60,0),p=[1.594,H+6.286,0];
   panelRoof(m,p,a,b,p,.298,sky,glass,hit);
   if(j%5===0)bar(f,up(a,-.296),up(p,-.296),.043,.043,brass)
  }
  for(let j=0;j<8;j++){
   const u=(j+.5)/8,p=up(roof(u,.812),-.19),[x,h,z]=p;
   const base=[x,H,z];
   m.pole(base,p,.117,brass,metal,9);box(x,z,.246,.246,H,h);
   for(let k of K){
    const q=up(roof(u+k*.046,.83),-.306);
    m.pole(lerp(base,p,.565),q,.072,trim,metal,7)
   }
   far.pole(base,p,.16,ivory,mat,5)
  }
  for(let k of K){
   for(let j=0;j<19;j++){
    const u=1+k*(.974+j*.439),z=7.667-.863*(j/18)**4;
    const s=.621+.262*cos(j*.91);
    f.panel(u,H+.257,z,.456,.511,.637,brass,metal);
    tuft(f,u,H+.504,z,s,27+j,9);
    box(u,z,.442,.641,H,H+.892)
   }
   for(let j=0;j<9;j++){
    const a=(k<0?.83:.027)+j*.016,p=roof(a,.818);
    const h=.637+.351*cos(7.23*j);
    if(p[1]-H>h+3.174)pendant(p[0],p[1]-.305,p[2],h,.123)
   }
   sofa(k*4.203+1,H,2.123,PI,4.42,k>0?trim:dye,'露台听风');
   pot(1+k*6.916,H,2.03,1.257,deep);
   const x=1+k*4.207;
   lathe(f,x,H,-1.117,[[.579,0],[.468,.127],[.246,.35],[.742,.439]],brass,metal);
   f.disc(x,H+.483,-1.117,.787,.087,ivory,stone,30);
   box(x,-1.117,1.55,1.55,H,H+.538);
   setMeal(x,H+.531,-1.117,0,1)
  }
 }
 // A compact lighthouse with an arc gallery and three alternating public stair runs.
 // The optical assembly sits inside a fully glazed lantern. Its light is an
 // emissive mesh on the moving drum, without an unbounded beam across the lake.
 function beacon(){
  const X=5.414,Y=H*3,Z=0;
  const lamp=moving('回光 · 棱镜芯',b=>{
   for(let j=0;j<9;j++){
    const a=TAU*j/9;
    b.panel(...pt(a,.787,0),.221,2.081,.184,[sun,frost,pink][j%3],lit,0,[0,a,0]);
    b.panel(...pt(a,.694,0),.35,1.748,.132,[ivory,dye,frost][j%3],lit,0,[0,a+.37,0])
   }
  });
  lamp.position.set(X,Y+1.956,Z);
  let phase=0,omega=.327;
  ctx.tick?.((t,dt=0)=>{phase=(phase+omega*min(.087,dt))%TAU;lamp.rotation.y=phase});
  for(let n=0;n<4;n++){
   const y=n*H,r=6.117-n*.475,top=n<3?H-.355:4.343;
   for(let j=0;j<32;j++){
    const a=j*TAU/32,b=a+TAU/32,p=pt(a,r,y,X),q=pt(b,r,y,X);
    const sector=(j+32)%32;
    if(sector>=20&&sector<=27)continue;
    const solid=n<3&&(j%8===0||j%8===7);
    if(solid){
     band(m,p,q,0,top,n%2?dye:ivory,stone);segment(p,q,.136,y,y+top)
    }else{
     band(m,p,q,0,.46,deep,metal);
     band(m,p,q,.46,top-.28,sky,n===3?glass:tint);
     band(m,p,q,top-.28,top,brass,metal);
     segment(p,q,.125,y,y+top)
    }
    m.pole(p,up(p,top),.064,n%2?dye:deep,metal,6);
    if(j%4===0)f.pole(up(p,.11),up(p,top-.113),.071,amberOrIce(),lit,6)
   }
   const U=n===3?Y+top:y+H-.356;
   for(let j=0;j<32;j++){
    const a=TAU*j/32,b=a+TAU/32;
    const p=pt(a,r+.108,U,X),q=pt(b,r+.108,U,X);
    band(m,p,q,-.118,-.077,sun,lit);band(m,p,q,-.077,.123,dye,metal);
    const aa=pt(a,r+.137,y,X),bb=pt(b,r+.137,y,X);
    if(j<20||j>=28)band(far,aa,bb,0,top,solidTone(j,n),mat)
   }
   if(n<3){
    // Bicolour fluted walls on the staircase wing. Vertical windows look
    // down the pier between the brick fins.
    for(let k of K){
     const z=7.337*k;
     const a=[-6.941,y,z],b=[-2.347,y,z];
     if(n>0){
      band(m,a,b,.287,top-.33,sky,tint);
      segment(a,b,.195,y,y+top)
     }
     for(let j=0;j<9;j++){
      const u=-6.772+j*.53;
      m.panel(u,y+1.973,z+.311*k,.232,3.969,.464,j%3?ivory:dye,metal,0,[0,k*.484,0]);
      f.panel(u+.079,y+1.94,z+.573*k,.057,3.851,.037,j%3?brass:sun,j%3?metal:lit)
     }
     box(-4.661,z+.381*k,4.631,.749,y,y+top)
    }
    // White spiral ribbon turns around the east facade.
    for(let j=0;j<24;j++){
     const a=-PI*.235+j*PI*.059,b=a+PI*.059;
     const h=.636+j*.105,u=pt(a,r+.238,y+h,X),v=pt(b,r+.238,y+h+.105,X);
     band(m,u,v,0,.426,dye,metal);
     bar(f,u,v,.048,.076,sun,lit)
    }
   }
  }
  const cap=ctx.skin(.33);
  function lid(g,count,solid){
   const h=Y+4.51;
   for(let j=0;j<count;j++){
    const a=TAU*j/count,b=TAU*(j+1)/count;
    const A=pt(a,5.427,h,X),B=pt(b,5.427,h,X),C=pt(b,1.271,h+3.443,X),D=pt(a,1.271,h+3.443,X);
    const apex=[X,h+4.126,0];
    panelRoof(g,A,B,C,D,.33,j%4?deep:dye,metal,solid);
    panelRoof(g,D,C,apex,D,.33,trim,metal,solid);
    band(g,A,B,-.441,.121,ivory,metal);
    if(solid)bar(f,A,D,.054,.096,brass)
   }
   g.pole([X,h+3.964,0],[X,h+5.593,0],.084,brass,metal,9);
   g.disc(X,h+5.534,0,.199,.172,sun,lit,12)
  }
  for(let j=0;j<32;j++){
   const a=j*TAU/32,b=(j+1)*TAU/32;
   const p=pt(a,5.12,Y+4.041,X),q=pt(b,5.12,Y+4.041,X);
   band(m,p,q,-.19,.096,dye,metal);
   band(m,p,q,-.23,-.19,sun,lit);
   if(j%4===0&&j!==24){
    const a=pt(j*TAU/32,4.799,Y,X);
    m.pole(a,p,.074,dye,metal,7);segment(a,p,.171,Y,Y+4.187)
   }
  }
  lid(m,48,cap);lid(far,16,null);box(X,0,.196,.196,Y+8.39,Y+10.172);
  lathe(m,X,Y,0,[[1.298,0],[1.394,.333],[.894,.664],[.883,1.095]],deep,metal,24);
  for(let j=0;j<14;j++){
   const r=1.094+.212*sin(j*.237);
   lathe(f,X,Y+1.041+.136*j,0,[[r-.103,0],[r,.064],[r-.103,.136]],sky,glass,36)
  }
  for(let j of [1.024,2.993,3.213])m.disc(X,Y+j,0,1.181,.119,brass,metal,28);
  m.disc(X,Y+3.78,0,.325,1.095,deep,metal,16);
  box(X,0,2.667,2.722,Y,Y+4.313);
  act(X-2.441,Y,0,1.739,'回光灯室 · 操作棱镜',()=>{
   const s={kind:'rest9',title:'回光 · 菲涅耳灯室'};
   let rate=1,direction=1,view=false;
   s.buttons=[['Space',()=>rate?'定格':'转动',()=>{rate=1-rate},'main'],['KeyQ','反转',()=>direction=-direction],
    ['KeyR',()=>view?'灯芯':'全塔',()=>view=!view],['KeyC','拍照',()=>photo('回光灯室')],['KeyE','离开',leave]];
   s.tick=()=>{omega=rate*direction*.721;Trips.status('棱镜方位 '+Math.round((phase/TAU+1)%1*360)+'°','空格定格 · Q 切换旋向 · R 切换取景 · C 拍照')};
   s.lens=()=>{const a=(view?.843:-1.56)+s.pan;
    eye(pt(a,view?25.2:3.593,Y+(view?3.489:2.167)+s.tilt*1.125,X),[X,view?Y*.844:Y+2.092,0],view?59:48)};
   s.free=()=>{omega=.327};Trips.begin(s)
  })
 }
 function solidTone(j,n){return n===3?sky:j%8<2?dye:ivory}
 function galleryArt(n){
  const y=H*n,x=5.414,p=[x,y+1.881,0];
  dais(f,x,y,0,3.756,.586,3.756,1.871,deep,stone,10);
  f.disc(x,y+.609,0,1.616,.074,sun,lit,36);box(x,0,3.632,3.632,y,y+3.312);
  if(n===1){
   for(let j=0;j<36;j++){
    const a=j*TAU/36,r=1.26+.228*cos(a*3);
    const q=pt(a,r,y+.728,x),v=pt(a+.714,r*.594,y+2.527+.542*sin(3*a),x);
    f.pole(q,v,.046,j%3?brass:sun,j%3?metal:lit,7);
    f.pole(v,pt(a+.934,r*.682,y+2.613+.537*sin(3*a),x),.031,brass,metal,7)
   }
  }else{
   for(let j=0;j<12;j++){
    const g=new T.TorusGeometry(1.149+.127*sin(j*.656),.037,8,46);
    f.primitive(g,...p,1,1,1,j%4?brass:frost,j%4?metal:lit,[.18+j*.173,.152*j,.427]);
    g.dispose()
   }
   f.bulb(...p,.33,.33,.33,pink,lit)
  }
  const tag=n===1?'流体之翼':'潮汐经纬';
  act(x-2.88,y,0,1.846,tag+' · 绕行取景',()=>{
   const s={title:tag,kind:'rest9',pad:true};let auto=true;
   s.buttons=[['KeyQ',()=>auto?'定格':'转动',()=>auto=!auto],['Space','拍照',()=>photo(tag),'main'],['KeyE','离开',leave]];
   s.tick=(dt,j)=>{s.pan+=dt*(j.h+(auto?.311:0));s.tilt=clampE(s.tilt+dt*j.v,-1,1);Trips.status(tag,'Q 定格 · 拖动环顾 · 空格拍照')};
   s.lens=()=>eye(pt(s.pan,3.127,p[1]+.03+s.tilt,x),p,56);
   Trips.begin(s)
  });
  sofa(-4.177,y,n===2?2.277:-2.286,n===2?PI:0,3.597,n===1?dye:trim,'光影廊')
 }

 // A recessed tide table; all water, markers, light and animated craft
 // remain on the exhibition plinth. Match the entrance channel when it flashes.
 function pilot(){
  const x=5.299,z=0;
  dais(m,x,0,z,6.462,.893,7.236,1.224,deep,stone);
  dais(f,x,.894,z,6.362,.063,7.109,1.201,brass,metal);
  dais(f,x,.958,z,6.113,.027,6.851,1.2,sea,metal);
  box(x,z,6.439,7.161,0,1.038);
  const bays=[-1.828,0,1.828];
  for(let j=0;j<3;j++){
   const u=x+bays[j];
   for(let k of K){
    f.panel(u+.591*k,1.071,-2.711,.166,.203,1.193,trim,oak);
    f.disc(u+.591*k,1.232,-2.152,.09,.124,[pink,sun,frost][j],lit,9)
   }
   for(let k=0;k<4;k++)f.panel(u,.994,-1.689+.347*k,.033,.01,.147,[pink,sun,frost][j],lit);
   f.disc(u,1.001,-3.03,.237,.012,[pink,sun,frost][j],lit,12)
  }
  const boat=moving('灯塔 · 引航艇',b=>{
   for(let j=0;j<18;j++){
    const a=TAU*j/18,h=TAU*(j+1)/18;
    const p=(t,y)=>[.227*sin(t),y,.431*cos(t)];
    band(b,p(a,0),p(h,0),0,.163,ivory,mat);
    b.face([0,.164,0],p(a,.164),p(h,.164),[0,.164,0],wood,mat)
   }
   b.panel(0,.239,0,.261,.226,.338,dye,mat);
   b.panel(0,.351,0,.289,.032,.381,ivory,mat)
  });
  boat.position.set(x,1,2.673);
  act(x,0,4.718,1.711,'微缩水道 · 泊艇引航',()=>{
   let stage=0,bay=1,go=false,t=0,wrong=0;
   const s={title:'三色航灯',kind:'rest9'};
   const order=[2,0,1],names=['左侧红港','中间金港','右侧蓝港'];
   function route(u){if(!go&&stage<3)bay=clampE(bay+u,0,2)}
   s.buttons=[['KeyQ','向左',()=>route(-1)],['KeyR','向右',()=>route(1)],
    ['Space',()=>stage===3?'再来一趟':'入港',()=>{
     if(stage===3){stage=wrong=t=0;bay=1;return}
     if(!go){go=true;t=0}
    },'main'],['KeyC','拍照',()=>photo('三色航灯')],['KeyE','离开',leave]];
   s.tick=dt=>{
    if(go)t=min(1,t+dt*.41);
    const u=clampE(t*1.517,0,1),d=u*u*(3-2*u);
    boat.position.set(x+bays[bay]*d,1.004+.017*sin(4*s.t),2.67-5.46*t);
    boat.rotation.y=-.687*bays[bay]*u*(1-u)*2.66;
    if(t===1&&go){
     if(bay===order[stage])stage++;else wrong++;
     go=false;if(stage<3)t=0
    }
    Trips.status(stage===3?'全部靠港 · 误泊 '+wrong+' 次':'目的地 '+names[order[stage]]+'　当前 '+names[bay],
     stage===3?'C 拍照 · 空格重玩':go?'小艇进港中':'Q 左移 · R 右移 · 空格入港',stage/3)
   };
   s.lens=()=>eye([x,3.667,5.112],[x,1.031,.851],72);
   s.free=()=>{boat.position.set(x,1,2.673);boat.rotation.y=0};Trips.begin(s)
  })
 }
 function lighthouse(){
  const a=-7.419,b=12.643,L=-13.839;
  // A continuous ground portico links the west stair and beacon.
  m.panel(-3.13,.012,0,8.572,.024,15.677,ivory,stone);
  for(let k of K){
   screen(m,[-7.157,0,7.611*k],[-2.195,0,7.611*k],H-.348,true,false,true);
   m.panel(0,H-.752,7.611*k,5.182,.796,.369,deep,metal);
   box(0,7.611*k,5.19,.381,H-1.153,H-.35);
   m.panel(0,H-1.178,7.611*k,5.192,.052,.388,sun,lit);
   for(let x of [-6.963,-2.327,2.327,9.577]){
    const z=(x>6?4.687:x>0?6.18:7.414)*k;
    pier(x,z,0,H-.342,.186);
    for(let n=1;n<3;n++)pier(x,z,H*n,H-.335,.153,n%2?dye:ivory)
   }
  }
  sign(title,en,0,H-.744,7.812,2.771);
  for(let n=0;n<3;n++){
   const y=n*H,k=n===1?1:-1;
   const x=n===1?-9.054:-12.162;
   stair(x,y,k,2.684);gallery(y+H,a,b,2.108,k);
   landing(L,a,y+H,k,n<2?[-13.501,-7.706]:[-13.501,-10.824]);
   if(n<2)galleryArt(n+1);
   for(let j=0;j<5;j++){
    const z=-3.19+j*1.61;
    m.panel(a+.153,y+1.992,z,.269,3.996,.142,j%2?deep:dye,metal);
    m.panel(a-.01,y+1.907,z,.085,3.618,.042,sun,lit)
   }
   box(a+.136,0,.362,6.683,y,y+4.019)
  }
  // A permanent windbreak on the west gallery.
  screen(m,[a+.231,0,-4.351],[a+.231,0,4.351],3.981,true,false,true);
  shop(-4.169,0,3.367,'光艺手信',['lamp','shell','postcard','soap']);
  pot(-3.687,0,-4.876,1.301);
  for(let k of K)pot(-3.423,H*3,k*4.293,1.152);
  telescope(-2.286,H*3,-6.858,false);
  pilot();beacon()
 }
 [observatory,club,ember,citron,lounge,lighthouse][i]();
 cube.dispose();grape.dispose();
 return {title,desc,levels:[2,1,1,1,2,4][i]}
}
