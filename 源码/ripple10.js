// 云贝剧场 · local coordinates in metres. The host owns all three batches.
function Ripple10(ctx){
 const {m,far,fine:f,variant:V}=ctx;
 const {PI,sin,cos,sqrt,pow,abs,min,max,exp,atan2,hypot}=Math,TAU=2*PI;
 const {plain,travertine:stone,oak,ipe,brushed:metal,softGlass,shadedGlass,wool,luminous:lit,hash}=R8;
 const clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,t)=>a+(b-a)*t;
 const tint=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getHex();
 const editions=['汐峰','开扇','交风','月井','涟漪','回湾','云瓣','折雪'];
 const accent=tint([0x277477,0xac6649,0x3b587e,0x7370a3,0x407b96,0x437d6a,0xb76774,0x39628c][V],ctx.hue,.26);
 const snow=[0xf7f5ef,0xf9f3e8,0xeaf0f2,0xf4f3fb,0xe9f2f0,0xf2f3e8,0xf8eeec,0xe8eef9][V];
 const gold=V===2||V===7?0xb4c1c4:0xc6a467,pearl=0xe3e1d8,dusk=0x35494d,ink=0x1e3035;
 const cedar=[0xb78662,0xc58e65,0x956f59,0xa47c67,0xd0a17a,0xb38967,0xbd8766,0xab8c71][V];
 const bark=tint(cedar,0x412c29,.68),cream=0xffdfad,deep=tint(accent,0x151622,.81);
 const lantern=tint(0xffe2ad,ctx.hue,.14);
 const up=(p,y)=>[p[0],p[1]+y,p[2]],atY=(p,y)=>[p[0],y,p[2]];
 function run(a,b,w,lo,hi,kind='wall'){
  const dx=b[0]-a[0],dz=b[2]-a[2];
  ctx.box((a[0]+b[0])/2,(a[2]+b[2])/2,hypot(dx,dz)+.018,w,lo,hi,kind,-atan2(dz,dx))
 }
 function strip(k,a,b,h,col,mat=plain){k.face(a,b,up(b,h),up(a,h),col,mat)}
 function trace(k,a,b,width,col,mat=metal){
  const dx=b[0]-a[0],dz=b[2]-a[2],d=width*.5/hypot(dx,dz);
  let p=(v,j)=>[v[0]-j*dz*d,v[1],v[2]+j*dx*d];
  k.face(p(a,-1),p(b,-1),p(b,1),p(a,1),col,mat)
 }
 function oval(k,x,y,z,rx,rz,w,col,mat,n=48){
  for(let j=0;j<n;j++){
   const p=(i,v)=>[x+(rx+v)*sin(i*TAU/n),y,z+(rz+v)*cos(i*TAU/n)];
   k.face(p(j,0),p(j,w),p(j+1,w),p(j+1,0),col,mat)
  }
 }
 // A graph over the plaza keeps the roof walkable even in the saddles.
 // Each family has a different generating line and a matching glazed cut.
 const G=x=>exp(-x*x),bump=(x,c,w)=>G((x-c)/w);
 function point(u,v){
  const u2=u*u,v2=v*v,r=hypot(u,v*.83),a=atan2(v,u),s=sin(PI*v);
  let plan=1-.168*v2*v2,depth=20.17-3.2*u2*u2,offset=0,h;
  switch(V){
   case 0: // two offset crests either side of a river of glass
    plan-=.043*sin(PI*v+.45);offset=1.05*u;
    h=7.3+15*bump(u,.31+.13*s,.33)*bump(v,-.18,.86)+12*bump(u,-.46+.112*v,.335)*bump(v,.38,.92);break;
   case 1: // shell flutes diverge towards the audience
    plan*=.894+.126*v;depth-=.82*cos(PI*u*3.5)*v2*(1-u2);
    h=7.2+(9.3-5.6*v)*bump(u,0,.81)+3.2*cos(PI*3.6*u)*(.8+.15*v);break;
   case 2: // tensile saddle
    plan-=.025*s;offset=1.3*u*(1-v2);
    h=8.1+7.6*G(v*.93)+12.1*bump(u-.63*v,0,.413)+6.9*u*v;break;
   case 3: // raised toroidal light well
    plan=1-.269*v2;depth=20.7-4.05*u2;
    h=7.15+14.74*bump(r,.494,.308)+1.88*sin(3*a)*r;break;
   case 4: // successive breaking waves
    plan-=.042*cos(2*PI*v);depth-=.715*cos(2*PI*u);
    h=11.2+6.2*cos((v+.21*u)*2.51*PI)+5.42*G(1.6*v)-3.1*v;break;
   case 5: // spiral bay
    plan-=.033*s;offset=1.196*u;
    h=11.5+8.6*G(1.51*r)+7.7*sin(2*a+4.46*r)*min(1,3*r)+4.3*u;break;
   case 6: // triple petal
    plan-=.066*cos(PI*v);depth-=1.28*cos(3.5*PI*u+.5)*(1-u2*u2);
    h=6.8+14.8*bump(u,.115*s,.244)*bump(v,-.16,1.067)+13*bump(abs(u),.587+.047*s,.215)*bump(v,.198,.888);break;
   default: // asymmetric folded-plate crown
    plan-=.064*v;offset=-1.226*u;
    h=6.82+max(19.12-33*abs(u+.199+.129*v)-6*abs(v+.17),16-29*abs(u-.43+.182*v)-5*abs(v-.34),0);
  }
  const envelope=1-u2*u2;
  const minimum=5.25+6.5*G(.93*u)*G(1.45*(v+.36));
  const toe=.8+2.61*(.5+.5*cos(PI*(v+.195*V)*1.418+u*.883));
  const peak=V===7?max(h,minimum):.5*(h+minimum+sqrt((h-minimum)**2+3.5));
  return [25.58*u*plan,toe+(peak-toe)*envelope,v*depth+offset]
 }
 function skylight(u,v){
  switch(V){
   case 0:return abs(u+.12-.125*sin(PI*v))<.102&&abs(v)<.84;
   case 1:return abs(u)<.736&&abs(v)<.774&&cos(u*PI*3.6)<-.712;
   case 2:return abs(u-.62*v+.31)<.093&&abs(u)<.74&&abs(v)<.84;
   case 3:return hypot(u,v*.83)<.31;
   case 4:return abs(u)<.755&&cos((v+.217*u)*2.51*PI)<-.781;
   case 5:return abs(u)<.696&&abs(v)<.8&&abs(u-.363*sin(4.53*v+.66))<.11;
   case 6:return abs(abs(u-.075*sin(PI*v))-.327)<.082&&abs(v)<.874;
   default:return abs(u+.264*v-.075)<.096&&abs(v)<.819
  }
 }
 const W=32,D=24,skin=ctx.skin(.62);
 function roof(k,n,l,low){
  const grid=[],light=[],idx=[[],[]],src=[];
  for(let j=0;j<=l;j++)for(let i=0;i<=n;i++){
   const p=point(i*2/n-1,j*2/l-1);grid.push(p);src.push(...p)
  }
  const ix=(i,j)=>i+j*(n+1);
  for(let j=0;j<l;j++)for(let i=0;i<n;i++)light.push(+skylight((i+.5)*2/n-1,(j+.5)*2/l-1));
  for(let j=0;j<l;j++)for(let i=0;i<n;i++){
   const A=ix(i,j),B=ix(i,j+1),C=ix(i+1,j+1),E=ix(i+1,j),window=light[i+j*n];
   const a=grid[A],b=grid[B],c=grid[C],d=grid[E];
   if(!low)skin(a,b,c,d);
   idx[window].push(A,B,C,A,C,E);
   if(window&&!low){
    trace(k,up(a,.032),up(c,.032),.087,gold);
    for(let [p,q] of [[a,b],[a,d],...[j===l-1||!light[i+(j+1)*n]?[b,c]:null,i===n-1||!light[i+j*n+1]?[d,c]:null].filter(Boolean)]){
     strip(k,p,q,-.618,pearl);trace(k,up(p,.033),up(q,.033),.097,snow);
     trace(f,up(p,-.632),up(q,-.632),.044,cream,lit)
    }
   }else if(!low){
    if(i%2===0)trace(f,up(a,.013),up(b,.013),.027,0xbec5c0);
    if(j%3===0)trace(f,up(a,.014),up(d,.014),.024,0xbec5c0)
   }
   if(!low&&!window&&i%2===0)strip(f,up(a,-.62),up(b,-.62),-.128,cedar,oak);

  }
  for(let w=0;w<2;w++){
   if(!idx[w].length)continue;
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(src,3));g.setIndex(idx[w]);

   g.computeVertexNormals();
   k.primitive(g,0,0,0,1,1,1,w?(low?0x82a8b5:0xb4d8df):snow,w&&!low?shadedGlass:plain);
   if(!low&&!w)k.primitive(g,0,-.62,0,1,1,1,0xd5b58a,oak);
   g.dispose()
  }
  function eave(a,b){
   strip(k,a,b,-.62,snow);
   if(!low){
    strip(k,up(a,-.614),up(b,-.614),-.115,gold,metal);
    strip(k,up(a,-.728),up(b,-.728),-.043,cream,lit)
   }
  }
  for(let j of [0,l])for(let i=0;i<n;i++)eave(grid[ix(i,j)],grid[ix(i+1,j)]);
  for(let i of [0,n])for(let j=0;j<l;j++)eave(grid[ix(i,j)],grid[ix(i,j+1)]);
  return grid
 }
 const grid=roof(m,W,D,false);roof(far,16,12,true);
 // The glazed envelope sits two full structural bays behind the shell.
 let bayNumber=0;
 function facade(a,b,door){
  let p=up(a,-.621),q=up(b,-.621);
  const A=atY(p,0),B=atY(q,0);
  let bottom=door?5.154:.114;
  m.face(atY(p,bottom),atY(q,bottom),q,p,0x93b5c2,shadedGlass);
  far.face(atY(p,bottom),atY(q,bottom),q,p,0x648591,plain);
  if(!door){
   strip(m,A,B,.19,dusk,metal);
   // Subdivide sloped heads so no tall end pokes above a low eave.
   const bays=Math.ceil(abs(p[1]-q[1])/1.26)||1;
   const at=t=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)];
   for(let j=0;j<bays;j++){
    const u=at(j/bays),v=at((j+1)/bays);
    run(u,v,.146,0,min(u[1],v[1])-(V===4?.64:0),'glass')
   }
   if(min(p[1],q[1])>5.32)strip(m,atY(p,4.97),atY(q,4.97),.088,gold,metal);
   const n=Math.ceil(max(p[1],q[1])/3);
   for(let i=1;i<n;i++){
    const l=atY(p,mix(.19,p[1],i/n)),r=atY(q,mix(.19,q[1],i/n));
    strip(f,l,r,.036,0x9fa9a4,metal)
   }
   m.pole(A,p,.068,0x8b9a9e,metal,5);
   if(bayNumber%4===0){
    const top=min(p[1],q[1])-.04;
    f.pole(atY(p,.11),atY(q,top),.033,Ti,metal,5);
    f.pole(atY(q,.11),atY(p,top),.033,Ti,metal,5)
   }
  }else{
   strip(m,atY(p,4.876),atY(q,4.876),.284,gold,metal);
   strip(m,atY(p,4.835),atY(q,4.835),.045,cream,lit);
   run(A,B,.267,4.83,max(5,min(p[1],q[1])));
   m.pole(atY(p,5.12),p,.062,Ti,metal,5)
  }
  bayNumber++
 }
 const Ti=0x9aaaaa;
 const P=(i,j)=>grid[i+j*(W+1)];
 for(let i=2;i<W-2;i++){
  facade(P(i,2),P(i+1,2),false);facade(P(i,D-2),P(i+1,D-2),i>=14&&i<18)
 }
 for(let j=2;j<D-2;j++)for(let i of [2,W-2])facade(P(i,j),P(i,j+1),false);
 for(let side of [-1,1]){
  let p=P(16+2*side,D-2);
  m.pole(atY(p,0),atY(p,4.99),.18,gold,metal,10);
  ctx.box(p[0],p[2],.37,.37,0,5,'post');
  for(let i=0;i<6;i++){
   let u=side*(.215+i*.098);
   f.panel(p[0]+u,2.381,p[2],.061,4.762,.263,cedar,oak);
   ctx.box(p[0]+u,p[2],.065,.265,0,4.762,'post')
  }
 }

 // The side folds roll down to splayed feet, anchored outside the glass.
 for(let side of [-1,1])for(let j of [4,9,15,20]){
  let i=side>0?W:0,a=P(i,j-1),b=P(i,j+1);
  const start=(p,l)=>[p[0]-side*(.37+.54*l),0,p[2]*.94+l*.14];
  const p=(a,t,l)=>[mix(start(a,l)[0],a[0],t)-.49*side*sin(t*PI),t*(a[1]-.605),mix(start(a,l)[2],a[2],t)];
  for(let l=0;l<2;l++){
   for(let n=0;n<5;n++){
    const q=n/5,r=(n+1)/5;
    m.face(p(a,q,l),p(a,r,l),p(b,r,l),p(b,q,l),l?pearl:snow,plain);
    if(!l)for(let k of [a,b])m.face(p(k,q,0),p(k,q,1),p(k,r,1),p(k,r,0),gold,metal)
   }
   far.face(start(a,l),start(b,l),up(b,-.604),up(a,-.604),snow,plain)
  }
  run(start(a,1),start(b,1),1.169,0,min(a[1],b[1])-.53)
 }
 // Scarf-like bronze trim following the deep south eave.
 for(let j of [0,D-1])for(let i=0;i<W;i++){
  const p=(k,d)=>up(P(k,j+d),-.779);
  trace(m,p(i,0),p(i+1,0),.208,bark,oak);
  trace(m,p(i,1),p(i+1,1),.064,cream,lit);
  if(j)trace(f,p(i,0),p(i,1),.083,gold,metal)
 }
 // A sheltered brass and porcelain threshold floats below the main eave.
 // Only its feet touch the plaza. The upper arc clears both walking lanes.
 const entrance=P(16,D-2)[2];
 function crest(i,w=0,z=0){
  const a=PI*i/36,t=cos(a),r=sin(a);
  return [(5.602+w)*t,(4.249+w)*r+.457*r*sin(a*(2+V%3)+V),entrance+1.152+z+.519*r]
 }
 for(let j=0;j<36;j++){
  const a=crest(j),b=crest(j+1),c=crest(j+1,.416),d=crest(j,.416);
  const u=crest(j,0,-.614),v=crest(j+1,0,-.614),w=crest(j+1,.416,-.614),q=crest(j,.416,-.614);
  for(let k of [m,far]){
   k.face(a,b,c,d,snow,stone);
   k.face(a,u,v,b,cedar,oak);
   k.face(d,c,w,q,snow,plain)
  }
  m.face(q,w,v,u,pearl,stone);
  m.face(crest(j,.097,.008),crest(j+1,.097,.008),crest(j+1,.145,.008),crest(j,.145,.008),gold,metal);
  if(j>0&&j<35)strip(f,up(a,-.015),up(b,-.015),-.028,cream,lit);
  const low=max(0,min(a[1],b[1])-.043),high=max(c[1],d[1]);
  ctx.box((a[0]+b[0]+c[0]+d[0])*.25,(a[2]+b[2])*.5-.305,
      max(a[0],d[0])-min(c[0],b[0])+.02,.688,low,high+.026,'arch')
 }
 for(let side of [-1,1]){
  // Tilted fins and diamond sun breakers give the front elevation depth.
  for(let i=3;i<14;i++){
   const a=P(W/2+side*i,D-2),b=P(W/2+side*(i-1),D-2);
   const low=atY(a,0),high=up(a,-.647);
   let e=.23+.171*sin(PI*i/12+V*.65);
   const shift=(p,v)=>[p[0]+side*v*.371,p[1],p[2]+v];
   const t1=shift(low,.148),t2=shift(high,.126);
   const q=shift(atY(a,high[1]*.45),.369+e);
   m.face(low,t1,q,atY(a,q[1]),pearl,plain);
   m.face(atY(a,q[1]),q,t2,high,snow,plain);
   ctx.box(a[0]+side*.101,a[2]+.207,.155,.623,0,high[1]-.792,'post',side*.354);
   if(i%3===1){
    m.pole(shift(low,.13),shift(high,.119),.074,gold,metal,6);
    f.pole(shift(atY(a,.114),.218),shift(atY(a,min(3,high[1]-.01)),.218),.018,lantern,lit,5)
   }
   if(i>=6&&min(a[1],b[1])>6.3){
    const l=atY(a,2.711),r=atY(b,2.711),mid=up(b,-.671);
    m.pole(l,mid,.057,Ti,metal,5);
    m.pole(r,high,.057,Ti,metal,5)
   }
  }
  // Paired shallow water lenses, etched concentric rings and porcelain rims.
  const x=side*14.614,z=20.362,rx=6.39+.485*cos(V),rz=1.265+.119*sin(V);
  const edge=(i,j,h)=>[x+(rx+j)*sin(i*TAU/44),h,z+(rz+j)*cos(i*TAU/44)];
  for(let i=0;i<44;i++){
   let a=edge(i,0,.242),b=edge(i+1,0,.242),p=edge(i,.218,.314),q=edge(i+1,.218,.314);
   m.face(a,b,[x,.242,z],[x,.242,z],tint(accent,0xa6dedb,.42),plain);
   m.face(up(a,.012),up(b,.012),[x,.254,z],[x,.254,z],0xaddde4,softGlass);
   m.face(a,p,q,b,pearl,stone);strip(m,p,q,-.312,pearl,stone);
   if(!(i%2))strip(f,up(p,-.097),up(q,-.097),-.035,cream,lit);
   if(i%4===0)far.face(edge(i,0,.253),edge(i+4,0,.253),[x,.253,z],[x,.253,z],accent,plain)
  }
  for(let j=0;j<10;j++){
   let t=(j+.5)*.2-1;
   ctx.box(x+t*rx*1.023,z,(rx+.225)/5,(rz+.193)*2*sqrt(1-t*t),0,.316,'slab')
  }
  for(let l of [1,1.61,2.324,2.64])oval(f,x,.265,z,l,.307*l,.017,0xbcddd9,plain,32);
  // A pair of crossed metal strips folded like the valves of a shell.
  for(let hand of [-1,1]){
   let q=(i,r)=>{
    let a=TAU*i/32,c=cos(a);
    return [x+hand*(.927+r)*sin(a)*(.775+.45*c),1.682+(1.277+r)*c,z+.389*hand*sin(a)+r*sin(a*2)]
   };
   for(let i=0;i<32;i++){
    let a=q(i,-.111),b=q(i+1,-.111),c=q(i+1,.111),d=q(i,.111);
    m.face(a,b,c,d,hand>0?gold:snow,metal);
    if(i%2===0)far.face(a,q(i+2,-.111),q(i+2,.111),d,snow,plain);
    f.pole(q(i,0),q(i+1,0),.022,lantern,lit,5)
   }
  }
  ctx.box(x,z,2.069,.981,.234,3.137,'sculpture');
  // Four simple leaf whorls further down each flanking promenade.
  for(let j=0;j<2;j++){
   const u=side*(23.263+j*1.812),v=17.793-j*2.69;
   m.disc(u,.308,v,.819,.616,snow,stone,16);m.disc(u,.628,v,.701,.068,0x465b44,plain,14);
   ctx.box(u,v,1.53,1.53,0,1.073,'pot');
   for(let i=0;i<35;i++){
    const a=i*2.4+V,s=.542+.528*hash(i,j+V);
    const p=(t,b)=>{
     let w=.122*b*(sin(PI*t)+.063);
     return [u+t*cos(a)*s+w*sin(a),.63+s*(1.039+.416*cos(i))*sin(t*2.1)-abs(w)*.41,v+t*sin(a)*s-w*cos(a)]
    };
    for(let n=0;n<3;n++)for(let b of [-1,1])f.face(p(n/3,0),p(n/3,b),p((n+1)/3,b),p((n+1)/3,0),b<0?0x507d57:0x789573,plain);
    if(i%3===0)m.face(p(0,-1),p(.5,-1),p(1,0),p(.5,1),i%2?0x53795b:0x709862,plain)
   }
  }
 }

 // Folded timber auditorium. The wood bands are successively inset, then
 // bell out again towards their open rim. Daylight passes behind the crown.
 const count=56,zc=-3.064,rx=13.89,rz=12.239;
 const curve=(i,t=0)=>{
  let a=TAU*i/count,x=rx*sin(a),z=zc+rz*cos(a);
  let top=8.271+1.013*cos(a*3+V*.71)+.537*sin(2*a-.174*V)-(V===4?.884:0);
  let dr=.473*sin(PI*t*1.16)-.134*t;
  return [x+dr*sin(a),top*t,z+dr*cos(a)]
 };
 const band=[0,.059,.34,.57,.75,.901,1];
 for(let i=0;i<count;i++){
  let a=curve(i),b=curve(i+1),c=curve(i,1),d=curve(i+1,1);
  const front=i<2||i>=count-2,side=abs((i+.5)%28-14)<1.1,open=front||side;
  const h=front?4.698:3.32;
  let edge=(i,t)=>open?atY(curve(i,t),mix(h,curve(i,1)[1],t)):curve(i,t);
  for(let j=0;j<band.length-1;j++){
   let q=band[j],r=band[j+1];
   m.face(edge(i,q),edge(i+1,q),edge(i+1,r),edge(i,r),[bark,cedar,cedar,cedar,cedar,bark][j],oak);
   if(j>0)strip(f,edge(i,q),edge(i+1,q),.038,j===4?cream:bark,j===4?lit:ipe);
   // Fine projecting ribs shade the radial wooden shell.
   for(let k=0;k<4;k++){
    let s=i+k/4,p=edge(s,q),u=edge(s,r),v=TAU*s/count;
    let step=(pt,l)=>[pt[0]+sin(v)*l,pt[1],pt[2]+cos(v)*l];
    const width=.208+.033*cos(s*11);
    f.face(step(p,-width),step(p,width),step(u,width),step(u,-width),k%2?cedar:0x956349,oak);
    f.face(step(p,width),step(u,width),step(edge(s+.043,r),width),step(edge(s+.043,q),width),0xe0b282,oak);
    f.face(step(p,-width),step(u,-width),step(edge(s+.053,r),-width),step(edge(s+.053,q),-width),k%2?gold:cedar,oak)
   }
  }
  run(a,b,1.313,open?h-.112:0,max(c[1],d[1])+.131);
  if(open){
   strip(m,atY(a,h),atY(b,h),-.131,cream,lit);
   if(front)trace(f,atY(a,h-.101),atY(b,h-.101),.811,gold)
  }
  strip(m,c,d,.117,gold,metal);
  strip(m,up(c,.119),up(d,.119),.054,lantern,lit);
  if(i%2===0&&!open){
   const r=curve(i,.573),s=curve(i,.77),a=i*TAU/count;
   const p=(b,w)=>[b[0]+w*sin(a),b[1],b[2]+w*cos(a)];
   m.pole(p(r,.236),p(s,.236),.044,lantern,lit,5)
  }
  if(i%2===0)far.face(curve(i),curve(i+2),curve(i+2,1),curve(i,1),cedar,plain)
 }
 // Front proscenium and acoustic reveals, set back from the public axis.
 for(let s of [-1,1]){
  for(let i=0;i<5;i++){
   const x=s*(3.101+i*.114),z=9.054+i*.042;
   f.panel(x,2.283,z,.066,4.566,.474,i===0?gold:cedar,i===0?metal:oak);
  }
  ctx.box(3.341*s,9.128,.536,.674,0,4.59,'post')
 }
 // A hand-inlaid contour crosses the threshold; the centre remains level.
 oval(f,0,.011,12.412,4.38,1.967,.06,gold,metal);
 oval(f,0,.012,12.412,4.207,1.843,.021,gold,metal);
 for(let i=0;i<17;i++){
  const z=11.17+i*.154,d=1.67*sqrt(1-((i-8)/9)**2);
  trace(f,[-d,.014,z],[d,.014,z],.065,i%4?accent:gold)
 }
 for(let side of [-1,1])for(let j of [0,1]){
  const x=side*(1.345+j*.093);
  trace(f,[x,.017,14.523],[x,.017,21.691],.026,gold);
  trace(f,[x,.017,10.281],[x,.017,-5.049],.031,gold)
 }
 // Lobby mobiles, with a pair of shell benches along the perimeter.
 for(let s of [-1,1]){
  let x=s*9.467,z=11.032;
  for(let j=0;j<5;j++){
   let a=.311*j+.423*V;
   let u=x+1.811*cos(a*3.21),v=z+.89*sin(a*4.19),h=4.611+1.18*sin(a*4.8);
   let nearest=P(16+s*(6+Math.round(1.81*cos(a*3.21))),19);
   f.pole([u,h,v],up(nearest,-.658),.012,Ti,metal,5);
   // A closed folded section puts the diffuser on the underside.
   for(let l=0;l<24;l++){
    const p=(i,r,d)=>[u+(.43+.076*j+r)*sin(i*TAU/24),h+d,v+(.43+.076*j+r)*cos(i*TAU/24)];
    for(let w of [-.031,.031])strip(f,p(l,w,-.039),p(l+1,w,-.039),.081,gold,metal);
    f.face(p(l,-.031,-.039),p(l,.031,-.039),p(l+1,.031,-.039),p(l+1,-.031,-.039),cream,lit);
    f.face(p(l,-.031,.042),p(l,.031,.042),p(l+1,.031,.042),p(l+1,-.031,.042),gold,metal)
   }
   f.disc(u,h,v,.122,.513,lantern,lit,14)
  }
  for(let j=0;j<8;j++){
   const edge=(i,l)=>[s*(9.624+(4.636+l)*sin(-.83+.217*i)),0,8.018+(4.636+l)*cos(-.83+.217*i)];
   const p=edge(j,0),q=edge(j+1,0);
   for(let r of [-.403,.403])strip(f,edge(j,r),edge(j+1,r),.447,bark,oak);
   f.face(atY(edge(j,-.413),.447),atY(edge(j+1,-.413),.447),atY(edge(j+1,.413),.447),atY(edge(j,.413),.447),cedar,oak);
   run(p,q,.834,0,.448,'seat')
  }
 }
 // A scale model under the glass canopy anchors the architecture walk.
 const mx=4.761,mz=12.185;
 f.disc(mx,.391,mz,.656,.764,cedar,oak,36);
 for(let i=0;i<26;i++){
  let t=i*TAU/26;
  f.panel(mx+.654*sin(t),.412,mz+.654*cos(t),.037,.651,.032,gold,metal,0,[0,t,0])
 }
 f.disc(mx,.796,mz,1.161,.106,pearl,stone,44);
 f.hoop(mx,.842,mz,1.141,.019,gold,metal,'y',48);
 ctx.box(mx,mz,2.068,2.068,0,1.741,'exhibit');
 const mini=(i,j)=>{
  let [x,y,z]=point(i/9-1,j/7-1);
  return [mx+x*.033,.861+y*.033,mz+z*.033]
 };
 for(let i=0;i<18;i++)for(let j=0;j<14;j++){
  const a=mini(i,j),b=mini(i,j+1),c=mini(i+1,j+1),d=mini(i+1,j);
  f.face(a,b,c,d,skylight((i+.5)/9-1,(j+.5)/7-1)?accent:snow,plain);
  if(j===1||j===13)f.face(a,d,atY(d,.85),atY(a,.85),gold,metal)
 }
 // Services occupy the perimeter between the timber auditorium and the
 // glass shell. The two shell side openings stay clear through both wings.
 PlazaRooms1042.add(ctx,'programme',-4.718,0,12.117,0,{mode:'programme',title:'节目单 · 咨询',subtitle:'PROGRAMME',hand:-1});
 for(const j of [-1,1]){
   PlazaRooms1042.add(ctx,'arrival'+j,j*16.445,0,5.716,0,{
     mode:j<0?'cloak':'foyer',title:j<0?'衣帽寄存':'候场阅览',subtitle:j<0?'CLOAKROOM':'INTERMISSION',hand:j});
   PlazaRooms1042.add(ctx,'wing'+j,j*14.394,0,-11.885,0,{
     mode:j<0?'costume':'lighting',title:j<0?'舞台服装':'灯具展台',subtitle:j<0?'COSTUME ARCHIVE':'LIGHTING ATELIER',hand:j,
     trigger:[0,0,2.048],views:[['侧廊',[0,1.563,2.692],[0,1.234,.33],63],['近看',[.718,1.426,1.57],[.116,1.28,.563],49]]})
 }
 // Stage and a five-step apron, flush at the top. The curved face of the
 // shell surrounds an inset dark cyclorama with three gold reveal rings.
 const stage=.852;
 function slab(x,z,w,d,h,c){
  f.panel(x,h/2,z,w,h,d,c,oak);
  ctx.box(x,z,w,d,0,h,'slab');
  f.panel(x,h-.041,z+d/2+.006,w,.043,.014,gold,metal)
 }
 slab(0,-9.06,14.512,5.821,stage,bark);
 for(let j=0;j<4;j++){
  const h=stage*(4-j)/5,z=-5.962+j*.373;
  slab(0,z,5.742,.374,h,cedar);
  for(let s of [-1,1])f.panel(s*2.497,h-.063,z+.197,.388,.034,.02,cream,lit)
 }
 const zz=-11.598;
 m.panel(0,4.079,zz,14.285,6.506,.262,deep,plain);
 ctx.box(0,zz,14.306,.295,stage,7.366);
 function arch(i,j){
  const a=PI*i/34;
  return [(7.164-j*.318)*cos(a),.822+(6.801-j*.344)*sin(a),zz+.201+j*.072]
 }
 for(let i=0;i<34;i++){
  let p=arch(i,0),q=arch(i+1,0);
  m.face(p,q,atY(q,7.695),atY(p,7.695),bark,oak);
  if(i%2===0){
   const l=arch(i,0),r=arch(i,2);
   f.pole(l,r,.028,gold,metal,6)
  }
  for(let j=0;j<3;j++){
   const a=arch(i,j),b=arch(i+1,j);
   f.pole(a,b,j===0?.088:.028,j===1?cream:gold,j===1?lit:metal,6)
  }
 }
 ctx.box(0,zz+.256,14.352,.366,stage,7.695);
 for(let s of [-1,1]){
  // Timber wings and pleated side curtains.
  for(let j=0;j<16;j++){
   const q=i=>[s*(6.651+i*.061),.844,-11.176+.132*sin(1.56*i)];
   strip(f,q(j),q(j+1),5.89,j%4<2?accent:tint(accent,ink,.47),wool)
  }
  ctx.box(7.146*s,-11.176,1.032,.315,stage,6.762);
  for(let i=0;i<7;i++){
   let u=s*(7.381+.613*i),z=-10.226+.597*i,h=5.453+.41*sin(.82*i+V);
   f.panel(u,h/2,z,.362,h,.43,cedar,oak,0,[0,-s*.75,0]);
   f.panel(u,h*.592,z+.221,.063,h*.722,.049,lantern,lit);
   ctx.box(u,z,.382,.467,0,h,'post',-s*.75)
  }
 }
 oval(f,0,stage+.013,-8.317,3.12,1.692,.031,gold,metal);
 for(let i=-6;i<=6;i++)f.disc(i*.989,.866,-6.42,.076,.025,cream,lit,10);
 // Two raked banks. A couple can sit together without obstructing either
 // the central aisle or the lateral access at the front of the stage.
 const pitch=1.361,chairs=[];
 function chair(x,y,z,a){
  const C=cos(a),S=sin(a),p=(u,h,v)=>[x+C*u+S*v,y+h,z-S*u+C*v];
  let back=[[-.41,.418],[-.374,.332],[.282,.332],[.371,.418],[.48,1.028],[.437,1.082],[.327,1.082],[.263,.521],[.19,.469],[-.365,.469]];
  for(let i=0;i<back.length;i++){
   const [v,h]=back[i],[v2,h2]=back[(i+1)%back.length],q=(j,w,t)=>p(j*(.386-.041*max(0,t-.854)),t,w);
   const col=i<5?cedar:i===5?gold:accent;
   f.face(q(-1,v,h),q(1,v,h),q(1,v2,h2),q(-1,v2,h2),col,i<5?oak:wool);
   for(let j of [-1,1]){
    let mid=q(j,i>=3&&i<=6?.334:0,i>=3&&i<=6?.498:.414);
    f.face(q(j,v,h),q(j,v2,h2),mid,mid,i<5?bark:accent,i<5?oak:wool)
   }
  }
  f.panel(...p(0,.177,.041),.366,.344,.195,ink,metal,0,[0,a,0]);
  for(let j of [-1,1]){
   f.panel(...p(j*.407,.516,.014),.066,.178,.654,cedar,oak,0,[.039,a,0]);
   f.panel(...p(j*.407,.614,.014),.069,.032,.633,accent,wool,0,[.039,a,0])
  }
  // Curved upholstered head roll and double welt at the timber edge.
  for(let i=0;i<6;i++){
   let r=t=>.992-.115*(t/3-1)**2;
   const q=(t,b)=>p((t-3)*.119,r(t)+b,.274+b*.12);
   f.face(q(i,0),q(i+1,0),q(i+1,-.216),q(i,-.216),tint(accent,0xffefd9,.077),wool);
   f.face(q(i,.006),q(i+1,.006),q(i+1,-.015),q(i,-.015),gold,metal)
  }
  f.panel(...p(0,.966,.482),.651,.013,.018,accent,wool,0,[.164,a,0]);
  f.panel(...p(0,.876,.475),.113,.052,.014,gold,metal,0,[.164,a,0]);
  ctx.box(x,z,.861,.89,y,y+1.086,'seat',a)
 }
 for(let side of [-1,1])for(let j=0;j<7;j++){
  const z=-3.027+j*pitch,y=.111*(j+1),n=j===6?6:7;
  const x0=1.615,w=n*1.032+.206;
  slab(side*(x0+w/2),z,w,pitch,y,bark);
  f.panel(side*(x0+.081),y+.009,z,.038,.016,pitch-.101,cream,lit);
  for(let i=0;i<n;i++){
   let x=(x0+.637+i*1.032)*side;
   chair(x,y,z-.042,-.062*x/4);
   if(i===0&&side>0)chairs.push([x,y,z])
  }
 }
 // Flush ribbons of brass lead to the two crew desks.
 for(let side of [-1,1]){
  const x=5.631*side,z=-5.176;
  f.panel(x,.549,z,1.224,1.082,.649,bark,oak,.053);
  f.panel(x,1.115,z,1.287,.088,.726,ink,metal,.042,[-.105,0,0]);
  ctx.box(x,z,1.323,.766,0,1.221,'desk');
  for(let i=-3;i<=3;i++){
   let u=x+i*.145;
   f.panel(u,1.164,z,.024,.033,.376,Ti,metal,0,[-.105,0,0]);
   f.panel(u,1.194,z+.131*cos(i),.068,.031,.062,i%2?cream:0x74ebe8,lit);
   f.disc(u,1.19,z+.247,.031,.044,Ti,metal,8)
  }
 }

 // Two dynamic batches, no lights, render targets, or independent timers.
 // The forms stay composed when idle; only a running session updates them.
 function stream(name,n,mat){
  const geom=new T.BufferGeometry(),array=new Float32Array(12*n),rgb=new Float32Array(array.length),idx=[];
  let pos=new T.BufferAttribute(array,3),color=new T.BufferAttribute(rgb,3),off=0;
  for(let j=0;j<n;j++){const i=j*4;idx.push(i,i+1,i+2,i,i+2,i+3)}
  geom.setIndex(idx);
  // The translucent light fans use Phong glass. Their common normal
  // faces the auditorium, while the self-lit silk needs no normals.
  if(mat===R8.softGlass){
   const normals=new Float32Array(12*n);
   for(let i=0;i<normals.length;i+=3){normals[i+1]=.287;normals[i+2]=.958}
   geom.setAttribute('normal',new T.BufferAttribute(normals,3))
  }
  geom.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));
  geom.setAttribute('color',color.setUsage(T.DynamicDrawUsage));
  geom.boundingSphere=new T.Sphere(new T.Vector3(0,4,-9.7),8.61);
  const obj=new T.Mesh(geom,mat);obj.name=name;obj.userData.keepFloats=true;ctx.group.add(obj);
  const c=new T.Color();
  function quad(a,b,d,e,tone,amp=1){
   c.set(tone).multiplyScalar(amp);
   for(const p of [a,b,d,e]){
    array[off]=p[0];rgb[off++]=c.r;
    array[off]=p[1];rgb[off++]=c.g;
    array[off]=p[2];rgb[off++]=c.b
   }
  }
  function commit(){pos.needsUpdate=color.needsUpdate=true;geom.setDrawRange(0,off/2);off=0}
  return {quad,commit}
 }
 const silk=stream('云贝 · 流光织幕',5*40+72+48,R8.luminous);
 const mist=stream('云贝 · 光束',12,R8.softGlass);
 const palettes=[
  [0x4eebce,0x86dfea,0x6275dc,0xb396fa,0xffecc8],
  [0xe8878d,0xfcb275,0xffdf9d,0xffb6bc,0xf2828d],
  [0xbab0ff,0x96abff,0xeee5ce,0x80def3,0x6599c9],
  [0xabed91,0x75e6bb,0xfcdf82,0x50bcbb,0x80dabc]
 ];
 const chapters=['潮线初醒','归鸟越海','星轮相遇'],colours=['碧湾','落霞','月色','青林'];
 function paint(time,act,hue,spread=1,angle=0){
  const palette=palettes[hue],phase=time*1.084+.36*V;
  for(let j=0;j<5;j++){
   const ribbon=(i,s)=>{
    const t=i/40,a=t*TAU,k=phase+.729*j;
    let x,y,z;
    if(act===0){
     x=11.68*(t-.5);
     y=2.34+j*.265+spread*(.574*sin(a*1.27+k)+.31*cos(a*2.572-phase));
     z=-10.317+.37*sin(a+k)+.085*j
    }else if(act===1){
     x=(8.27+.581*j)*(t-.5);
     y=2.311+j*.336+spread*(.223*sin(2*a+k)+abs(sin(a*.5-PI*.5))*(1.09+.375*cos(phase+.223*j)));
     z=-10.348+.577*cos(a*1.54+phase)+.084*j
    }else{
     x=(2.98+.384*j)*sin(a+phase*.46);
     y=3.48+spread*(1.286+.162*j)*sin(2*a+phase+.448*j);
     z=-10.034+.514*cos(a+.928*j)
    }
    const bend=angle*.129,xx=x*cos(bend)-(y-3)*sin(bend),yy=3+x*sin(bend)+(y-3)*cos(bend);
    return [xx,clamp(yy+s*(.066+.081*sin(a*.5)),1.171,6.37),z+s*.049]
   };
   let p=ribbon(0,-1),q=ribbon(0,1);
   for(let i=1;i<=40;i++){
    let r=ribbon(i,1),s=ribbon(i,-1);
    silk.quad(p,q,r,s,palette[j],.774+.392*cos(i*.201+phase+j));p=s;q=r
   }
  }
  const ox=act===2?0:1.897*sin(phase*.316),oy=act===2?3.514:4.936+.319*cos(phase*.471);
  for(let j=0;j<48;j++){
   const p=(i,r)=>[ox+r*cos(i*TAU/48),oy+r*sin(i*TAU/48),-10.938];
   silk.quad(p(j,.831),p(j+1,.831),p(j+1,act===2?.636:.063),p(j,act===2?.636:.063),0xffe2b0,1.111)
  }
  for(let j=0;j<72;j++){
   const a=j*2.4+phase*.129,x=5.951*sin(a)*sqrt(hash(19,j)),z=-10.939+.91*hash(j,11);
   const y=1.463+(5.19-abs(x)*.36)*((hash(j,8)+time*.037)%1);
   const r=.023+.052*(.5+.5*sin(6.19*j+time*2.73));
   silk.quad([x-r,y,z],[x,y+r*1.711,z],[x+r,y,z],[x,y-r*1.711,z],palette[j%5],1.194)
  }
  for(let j=0;j<6;j++){
   let x=(j-2.5)*1.79,z=-9.714+.18*sin(j),u=clamp(x*.63+spread*2.72*cos(phase*.794+.702*j)+angle,-5.76,5.76);
   for(let k of [0,1]){
    const w=k?.308:.901;
    mist.quad([x-.042,6.667,z],[x+.042,6.667,z],[u+w,.879,-7.923],[u-w,.879,-7.923],palette[(j+act)%5],k?1.921:1)
   }
  }
  silk.commit();mist.commit()
 }
 for(let i=0;i<6;i++){
  let x=(i-2.5)*1.79,z=-9.714+.18*sin(i);
  f.pole([x,7.029,zz+.233],[x,7.029,z],.036,ink,metal,7);
  f.disc(x,6.845,z,.149,.368,ink,metal,14);
  f.disc(x,6.661,z,.132,.023,cream,lit,14);
  ctx.box(x,z,.3,.326,6.638,7.07,'pendant')
 }
 const idle=V%3;
 paint(1.72,idle,V%4);
 R8.plaque(ctx.group,0,4.059,9.847,'云 贝 剧 场','R I P P L E   /   '+editions[V],2.32,0,{bg:'#323f3f',rim:'#c5ae78'});
 ctx.box(0,9.846,2.32,.054,3.759,4.375,'sign');
 for(let x of [-.917,.917])f.pole([x,4.331,9.847],[x,5.182,9.847],.018,gold,metal,6);
 R8.plaque(ctx.group,5.631,.803,-4.84,'灯光台','L I G H T',.866);
 const watch=[
  [[chairs[3][0],chairs[3][1]+1.253,chairs[3][2]],[0,3.468,-10.33],51],
  [[0,2.297,4.91],[0,3.155,-10.073],45],
  [[-4.382,2.379,-3.917],[0,3.08,-9.851],78]
 ];
 const tour=[
  [[11.6,3.02,23.75],[0,7.064,1.732],74],
  [[-.914,3.23,14.682],[1.156,8.128,6.281],77],
  [[-17.131,2.279,5.663],[-9.788,5.202,2.3],74],
  [[23.81,39.519,30.674],[0,6.326,-1.123],63]
 ];
 const shot=(v)=>Trips.gaze(ctx.at(...v[0]),ctx.at(...v[1]),v[2]);
 function tourStart(){
  let i=0;
  const s={kind:'rippleWalk10',title:ctx.name+' · '+editions[V],buttons:[
   ['KeyD','下一站',()=>{i=(i+1)%tour.length},'main'],
   ['KeyA','上一站',()=>{i=(i+tour.length-1)%tour.length}],
   ['Space','拍照',()=>Trips.snapshot(ctx.name+' · '+editions[V])],['KeyE','回门厅',()=>Trips.leave()]],
   lens(){shot(tour[i])},
   tick(){Trips.status(['街角 · 悬挑白檐','门厅 · 日光穿过玻璃肋','环廊 · 弯曲的木壳','空中 · '+editions[V]+'天窗'][i],'A / D 换机位　·　空格拍照',(i+1)/4)}
  };Trips.begin(s)
 }
 function perform(crew){
  let elapsed=0,act=crew?idle:0,hue=crew?V%4:0,view=crew?1:0,paused=false,spread=1,angle=0;
  const swap=()=>{act=(act+1)%3;elapsed=act*10};
  const s={kind:'rippleStage10',title:ctx.name+(crew?' · 执灯':' · 《海的三封信》'),pad:crew,
   buttons:crew?[
    ['KeyR','换光形',swap,'main'],['KeyC','换灯色',()=>hue=(hue+1)%4],
    ['Space','拍照',()=>Trips.snapshot(ctx.name+' · '+colours[hue])],['KeyE','离开',()=>Trips.leave()]]:[
    ['KeyC','换座',()=>view=(view+1)%3,'main'],['KeyR',()=>paused?'继续':'暂停',()=>paused=!paused],
    ['Space','拍照',()=>Trips.snapshot(ctx.name+' · '+chapters[act])],['KeyE','离席',()=>Trips.leave()]],
   lens(){shot(watch[view])},
   tick(dt,input){
    if(!paused)elapsed=(elapsed+dt)%30;
    if(!crew){act=Math.floor(elapsed/10);hue=(act+V)%4}
    else{
     spread=clamp(spread+input.v*dt*.734,.42,1.29);
     angle=clamp(angle+input.h*dt*1.518,-1.64,1.64)
    }
    paint(elapsed,act,hue,spread,angle);
    if(crew)Trips.status(chapters[act]+' · '+colours[hue],'摇杆或 WASD 调整光幅与角度　·　R 换光形');
    else Trips.status((act+1)+' / 3　'+chapters[act],paused?'已暂停 · R 继续':'C 换座　·　空格拍照　·　E 离席',elapsed/30)
   },
   free(){paint(1.72,idle,V%4)}
  };
  Trips.begin(s)
 }
 ctx.action(4.761,0,13.934,1.755,'看剧场模型 · 游览四处机位',tourStart);
 ctx.action(.569,0,2.47,1.925,'入座 · 看无声光影剧',()=>perform(false));
 ctx.action(5.631,0,-4.151,1.442,'操作舞台灯光',()=>perform(true));
}
