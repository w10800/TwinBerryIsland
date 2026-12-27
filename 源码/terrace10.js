// 潮园市集 · Garden Exchange. All coordinates are local, in metres.
// The host owns m, fine, far, shop displays and the public paving.
function Terrace10(ctx){
 const {m,fine:f,far,group,variant:v}=ctx;
 const {sin,cos,PI,abs,max,min,sqrt,hypot,atan2,floor}=Math,TAU=PI*2;
 const {hash,lerp:L,plain:paint,oak,ipe,travertine:stone,brushed:metal,wool,softGlass:clear,shadedGlass:glass,luminous:lit}=R8;
 const cream=0xf8f0db,chalk=0xe7e5df,fog=0xccd7d4,sea=0x719fa6,amber=0xffdc98,ice=0xd1fbff,
 gold=0xc2985e,sand=0xd6b688,soil=0x44382d,ink=0x193532,slate=0x36464a;
 // Roof enamel, underside, shadow colour, tile, cut profile and accent flower.
 const [roof,lining,dark,tile,square,flower]=[
  [0xe9ede9,0xc7935b,0x123e50,0x338e9c,.26,0xea8160],
  [0xb4dad4,0xe0b487,0x1c5248,0x65af91,.11,0xd9636e],
  [0xdbc397,0x9f6950,0x463d47,0xa45137,.44,0xe89c42],
  [0xf3f0de,0xb6c8d1,0x203d69,0x467da9,.32,0xf7ba56],
  [0x749a8a,0xccaa78,0x2b3c31,0x577642,.07,0xe57e53],
  [0xf1c2a1,0xc88859,0x623d45,0xc56353,.41,0xe590ba],
  [0x9db7d7,0xd2b494,0x394967,0x6a7ab0,.17,0xeabda3],
  [0xecd9bd,0x9e7056,0x203d41,0x287970,.35,0xdf735c]
 ][v];
 const accent=new T.Color(tile).lerp(new T.Color(ctx.hue),.24).getHex(),H=6.12;
 const both=[-1,1],mix=(a,b,u)=>a.map((x,i)=>L(x,b[i],u)),up=(p,h)=>[p[0],p[1]+h,p[2]];
 const xy=(a,y,r,x=0,z=0)=>[x+r*sin(a),y,z+r*cos(a)];
 const rect=(...p)=>ctx.box(...p);
 function wall(a,b,w,y,h,kind='wall'){
  const dx=b[0]-a[0],dz=b[2]-a[2];
  rect((a[0]+b[0])/2,(a[2]+b[2])/2,hypot(dx,dz)+.008,w,y,h,kind,-atan2(dz,dx))
 }
 // A flat strip can turn a corner or lie on a pitched face.
 function band(g,a,b,h,k,c,s=paint){g.face(up(a,h),up(b,h),up(b,k),up(a,k),c,s)}
 function beam(g,a,b,w,h,c,s=metal){
  const d=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)),len=d.length();
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  g.primitive(unit,...mix(a,b,.5),w,len,h,c,s,q)
 }
 const unit=new T.BoxGeometry(1,1,1);
 // Revolved forms have an explicit hollow profile and no coincident end caps.
 function vessel(g,x,y,z,points,c,s=paint,n=12){
  for(let i=0;i<n;i++){
   const p=(j,k)=>xy(j*TAU/n,y+points[k][1],points[k][0],x,z);
   for(let k=1;k<points.length;k++)g.face(p(i,k-1),p(i+1,k-1),p(i+1,k),p(i,k),c,s)
  }
 }
 function tileDisk(g,x,y,z,r,c,s=paint,n=16){
  for(let j=0;j<n;j++){
   const a=TAU*j/n,b=TAU*(j+1)/n;
   g.face([x,y,z],xy(a,y,r,x,z),xy(b,y,r,x,z),[x,y,z],c,s)
  }
 }
 function annulus(g,x,y,z,r,w,c,s,n=24){
  for(let j=0;j<n;j++){
   const a=TAU*j/n,b=TAU*(j+1)/n;
   g.face(xy(a,y,r,x,z),xy(b,y,r,x,z),xy(b,y,r-w,x,z),xy(a,y,r-w,x,z),c,s)
  }
 }
 function edge(g,p,q,height=1.19){
  band(g,p,q,.114,height-.043,sea,clear);
  band(g,p,q,0,.131,dark,metal);
  band(g,p,q,height-.053,height,gold,metal);
  const a=up(p,height),b=up(q,height),dx=b[0]-a[0],dz=b[2]-a[2],t=.073/hypot(dx,dz);
  const offset=[-dz*t,0,dx*t];
  g.face(a,b,b.map((n,i)=>n+offset[i]),a.map((n,i)=>n+offset[i]),gold,metal);
  wall(p,q,.098,min(p[1],q[1])-.013,max(p[1],q[1])+height,'rail')
 }
 // Each canopy is a ruled annulus about the same daylight court. The radial
 // sheets are monotone in plan. Glass strips carry the same loads as stone.
 function canopy(a,u){
  const c=cos(a),s=sin(a),t=1-u,b=sin(PI*u);
  let h,e=1,lean=0,dx=0,dz=0;
  switch(v){
   case 0: // Saddle with two lifted corners and a timber underwing
    h=16.2+3.98*cos(2*a-.41)*(.51+.49*u)+4*b+1.9*t;
    e=1-.124*s*s;break;
   case 1: // Five dished petals with a scalloped perimeter
    e=.929+.071*cos(5*a+.31);
    h=14.92+4.86*t+3.1*b+2.83*cos(5*a+.31)*(.69+.31*u);
    lean=.41;break;
   case 2: // Alternating peaks of a folded textile crown
    h=12.77+6.64*t+3.1*b+(1+cos(8*a))*(1.72+1.41*t);
    e=.955+.045*cos(8*a);lean=1;break;
   case 3: // Single spinnaker, high on the western shoulder
    h=12.88+1.59*s+(1-c)**2*(2.54+1.91*t)+2.62*t+.76*b;
    e=.934+.062*cos(a+.3);dx=-2.12*t;dz=.96*t;break;
   case 4: // Nested drum with a crown opening
    h=12.25+12.39*cos(1.571*u)+.79*sin(4*a)+.61*b;
    e=.951+.044*sin(4*a);break;
   case 5: // Twin wings lifted at the outer ends
    h=11.92+(5.1+9.17*u)*abs(c)**2.4+1.78*sin(a)+2.1*t;
    e=.929+.068*cos(2*a);lean=.93;break;
   case 6: // Triple breaker. The crests sweep clockwise across the roof.
    h=15.13+3.37*cos(3*a-2.82*u)+3.43*t+1.9*b;
    e=.925+.07*cos(3*a-2.82);dz=-1.41*t;break;
   default: // Off-centre conch, with the highest edge facing the ocean
    h=13.41+5.2*t+(1+sin(a+.65))**2*(1.61+.81*t)+1.77*b;
    e=.94+.051*sin(a+.65);dx=1.76*t;dz=1.22*t;lean=.36
  }
  const q=.36*lean;
  return [dx+c*L(7.96+v%3*.58,25.84*e,u)*(1+q*s*s),h,
          dz+s*L(5.772+(v%2)*.59,20.452*e,u)*(1+q*c*c)]
 }
 const roofHit=ctx.skin(.58),deckHit=ctx.skin(.56);
 function skin(g,a,b,c,d,h,color,s,below,under,hit){
  g.face(a,b,c,d,color,s);
  // Keep the same diagonal even on the underside of a non-planar panel.
  g.face(up(a,-h),up(d,-h),up(c,-h),up(b,-h),below,under);
  if(hit)hit(a,b,c,d)
 }
 function sail(g,small){
  const N=small?32:64,us=small?[0,.29,.75,1]:[0,.071,.246,.466,.59,.76,.921,1];
  const pos=(i,j)=>canopy(TAU*i/N,us[j]);
  for(let i=0;i<N;i++){
   const pitch=[4,3,2,4,4,5,3,6][v];
   const bay=floor(i*64/N);
   for(let j=1;j<us.length;j++){
    const a=pos(i,j-1),b=pos(i+1,j-1),c=pos(i+1,j),d=pos(i,j);
    const skylight=!small&&((j===2&&bay%4!==0)||(j===5&&bay%pitch!==0)||(j===3&&v===4&&bay%4===1));
    const crown=v===4&&j===3;
    if(skylight){
     skin(g,a,b,c,d,.58,sea,glass,ice,clear,roofHit);
     if((j===2&&bay%4===1)||j===5)band(g,a,d,-.58,0,silver,metal)
    }else{
     const tint=!small&&j===1?accent:crown?gold:roof;
     skin(g,a,b,c,d,.58,tint,small?paint:metal,bay%4===0?dark:lining,small?paint:oak,small?null:roofHit)
    }
    if(!small&&bay%2===0){
     band(g,a,d,-.84,-.56,bay%4?lining:dark,oak);
     if(!skylight)band(g,a,d,.001,.074,cream,metal);
     if(bay%4===0)beam(f,up(a,-.824),up(d,-.824),.112,.104,gold)
    }
   }
   for(let j of [0,us.length-1]){
    const a=pos(i,j),b=pos(i+1,j);
    if(small){band(g,a,b,-.86,.09,cream);continue}
    band(g,a,b,-.89,-.69,dark,metal);
    band(g,a,b,-.69,-.59,j?amber:ice,lit);
    band(g,a,b,-.59,.035,cream,stone);
    band(g,a,b,.035,.118,gold,metal)
   }
  }
 }
 const silver=0x99b2b7;
 // Two concentric balcony edges; the outer edge has two landings for the
 // street stairs. The top curve, underside and collision all use these edges.
 function deck(i,inner=false){
  const a=i*TAU/32,c=cos(a),s=sin(a),q=inner?square*.65:square;
  return [(inner?9.91:21.16)*c*(1+q*s*s),H,(inner?6.97:16.68)*s*(1+q*c*c)]
 }
 function portico(){
  for(let i=0;i<32;i++){
   const a=deck(i,true),b=deck(i+1,true),c=deck(i+1),d=deck(i);
   skin(m,a,b,c,d,.56,0xe2d8be,stone,lining,oak,deckHit);
   skin(far,a,b,c,d,.56,sand,paint,lining,paint);
   for(let [p,q] of [[a,b],[d,c]]){
    band(far,p,q,-.56,.62,i%2?cream:fog);
    band(m,p,q,-.56,-.398,dark,metal);
    band(m,p,q,-.398,-.333,amber,lit);
    band(m,p,q,-.333,0,cream,stone)
   }
   edge(m,a,b);
   if(i!==16&&i!==31)edge(m,d,c);
   const l=mix(d,a,.128),r=mix(c,b,.128);
   // Four breaks between shop windows. Main portals are almost eight metres wide.
   const front=[6,7,8,9].includes(i),back=i===23||i===24,side=[0,15,16,31].includes(i);
   if(!front&&!back&&!side){
    band(m,l,r,-H,-H+.417,cream,stone);
    band(m,l,r,-H+.417,-1.146,skyTint,glass);
    band(m,l,r,-1.146,-.59,accent,metal);
    wall(l,r,.176,0,H-.56);
    const mid=mix(l,r,.5);
    for(const p of [l,mid]){
     m.panel(p[0],2.753,p[2],.094,5.483,.097,dark,metal);
     f.panel(p[0],2.753,p[2],.118,5.473,.029,gold,metal)
    }
    band(far,l,r,-H,-.59,skyTint)
   }else{
    band(m,l,r,-1.297,-.552,accent,metal);
    band(m,l,r,-1.394,-1.297,amber,lit);
    wall(l,r,.178,H-1.398,H-.56)
   }
   if(i%2===0){
    m.panel(a[0],H+.571,a[2],.064,1.148,.079,gold,metal);
    m.panel(d[0],H+.571,d[2],.076,1.148,.064,silver,metal)
   }
   // Date palm trunks branch under the fascia; selected bays are glazed
   // above the gallery, leaving its seaward side open to the breeze.
   if(i%4===2){
    const angle=i*TAU/32,u=mix(d,a,.19),foot=[u[0],0,u[2]],top=canopy(angle,.611);
    const head=up(top,-.573),joint=[u[0],H+2.81,u[2]];
    m.pole(foot,joint,.346,cream,stone,8);
    m.pole([u[0],H,u[2]],joint,.354,accent,metal,8);
    rect(u[0],u[2],.738,.738,0,joint[1]);
    far.pole(foot,head,.48,dark,paint,4);
    for(let k of both){
     const end=up(canopy(angle+k*TAU/32,.59),-.682);
     m.pole(joint,end,.203,lining,oak,6);
     for(let j=0;j<4;j++){
      const aa=mix(joint,end,j/4),bb=mix(joint,end,(j+1)/4);
      wall(aa,bb,.4,aa[1]-.15,bb[1]+.162)
     }
     f.pole(mix(joint,end,.17),mix(joint,end,.864),.049,gold,metal,6)
    }
    for(let y of [.17,.54,5.321,H+.206,H+2.61]){
     f.disc(u[0],y,u[2],.392,.119,y>5?gold:dark,metal,12)
    }
   }
   if([0,2,7,9,14,16,18,23,25,30].includes(i)){
    const base=mix(d,a,.895);
    if(i%2===0&&i%16!==0)base[2]*=.795;
    if(i%2){base[0]=Math.sign(base[0])*5.417;base[2]=Math.sign(base[2])*8.796;}
    m.pole([base[0],0,base[2]],up(base,-.55),.247,dark,metal,8);
    rect(base[0],base[2],.523,.523,0,H-.56);
    for(let side of both){
     const outer=deck(i+side,true);
     m.pole(up(base,-2.073),up(outer,-.543),.114,gold,metal,5)
    }
   }
   if((i>=18&&i<=29)||(i>=2&&i<=4&&v%2===0)||(i>=11&&i<=13&&v%2===1)){
    const l=mix(d,a,.053),r=mix(c,b,.053);
    const A=up(canopy(TAU*i/32,.76),-.591),B=up(canopy(TAU*(i+1)/32,.76),-.591);
    m.face(l,r,B,A,skyTint,glass);
    m.pole(l,A,.073,dark,metal,5);
    m.pole(A,B,.095,lining,oak,5);
    for(let j=0;j<4;j++){
     const aa=mix(l,A,j/4),bb=mix(r,B,j/4),cc=mix(l,A,(j+1)/4),dd=mix(r,B,(j+1)/4);
     const thickness=.128+max(hypot(aa[0]-cc[0],aa[2]-cc[2]),hypot(bb[0]-dd[0],bb[2]-dd[2]));
     wall(mix(aa,cc,.5),mix(bb,dd,.5),thickness,min(aa[1],bb[1]),max(cc[1],dd[1]))
    }
    f.pole(mix(l,A,.494),mix(r,B,.494),.048,gold,metal,6)
   }
  }
 }
 const skyTint=new T.Color(0x8abdc2).lerp(new T.Color(accent),.18).getHex();

 // Two uninterrupted public stairways. Both faces of the landings share
 // the exact boundary of the balcony rather than projecting through its rail.
 function stairs(k){
  const n=34,t=.413,rise=H/n,w=4.02,x=23.62*k,run=n*t;
  const A=deck(k===1?0:16),D=deck(k===1?31:17);
  const B=[k*25.63,H,0],C=[k*25.63,H,D[2]];
  skin(m,A,B,C,D,.56,0xe2d8be,stone,lining,oak,deckHit);
  far.face(A,B,C,D,cream);
  for(let [p,q] of [[B,C],[C,D]]){
   edge(m,p,q);band(m,p,q,-.56,0,cream,stone);
   band(far,p,q,-.56,.93,cream)
  }
  for(let i=0;i<n;i++){
   const y=rise*(i+1),z=run-(i+.5)*t;
   m.panel(x,y-.207,z,w,.414,t,i%2?0xdec9ac:0xd5c3a6,stone);
   rect(x,z,w,t,y-.414,y,'slab');
   f.panel(x,y+.004,z+.142,w,.011,.043,dark,metal);
   if(i%2===0)f.panel(x,y-.08,z+.209,w-.332,.03,.018,amber,lit)
  }
  const wing=(s,u)=>[x+s*(w/2-.046),H*u,run*(1-u)];
  for(let s of both){
   const p=wing(s,0),q=wing(s,1);
   band(m,p,q,-.455,.224,dark,metal);
   band(m,p,q,.21,.345,lining,oak);
   band(m,p,q,.345,1.175,skyTint,glass);
   band(far,p,q,-.39,1.158,accent);
   beam(m,up(p,1.189),up(q,1.189),.097,.097,gold);
   for(let j=0;j<12;j++){
    const a=wing(s,j/12),b=wing(s,(j+1)/12);
    wall(a,b,.121,a[1]-.336,b[1]+1.205,'rail');
    f.pole(up(a,.192),up(a,1.175),.035,dark,metal,5)
   }
  }
  const z=D[2]/2;
  m.disc(x,2.781,z,.317,5.562,accent,metal,8);
  rect(x,z,.658,.658,0,5.562);
  for(const p of [.47,.72]){
   m.disc(x,H*p/2-.216,run*(1-p),.234,H*p-.412,lining,oak,7);
   rect(x,run*(1-p),.471,.471,0,H*p-.411)
  }
  far.face(wing(-1,0),wing(1,0),wing(1,1),wing(-1,1),lining);
  // Structural soffit and a cool light trace inlaid in the outer stringer.
  m.face(...[-1,1,1,-1].map((s,i)=>up(wing(s,+(i>1)),-.434)),cream,stone);
  beam(f,up(wing(k,0),.264),up(wing(k,1),.264),.143,.044,ice,lit)
 }
 // Narrow, folded leaves for the planters. Different colours either side of
 // each vein keep foliage legible when direct sunlight passes behind a sail.
 const greens=[0x34634a,0x518355,0x638939,0x317463,0x85a84c];
 function tuft(g,x,y,z,h,num,seed){
  for(let i=0;i<num;i++){
   const a=seed*.7+2.399*i,b=h*(.46+.76*hash(i+1,seed)),l=h*(.28+.61*hash(seed+74,i));
   const base=[x,y,z],tip=xy(a,y+b*.687,l,x,z),mid=xy(a,y+b*.83,l*.53,x,z);
   for(let k of both){
    const edge=xy(a+k*1.571,mid[1]-.12*h,h*.114,mid[0],mid[2]);
    g.face(base,edge,tip,mid,greens[(seed+i+(k+1))%5],paint)
   }
  }
 }
 const pebble=new T.IcosahedronGeometry(1,0);
 function tree(x,y,z,h,seed){
  const u=x+.31*cos(seed),w=z+.294*sin(seed);
  m.pole([x,y,z],[u,y+h*.67,w],.132,0x78593e,oak,6);
  rect(x,z,.56,.56,y,y+h*.72);
  for(let i=0;i<5;i++){
   const a=i*2.4+seed,s=h*(.19+.051*hash(seed,i)),p=xy(a,y+h*(.733+.17*hash(i,seed)),i===4?0:h*.19,u,w);
   f.pole([u,y+h*(.459+.027*i),w],p,.083,0x826141,oak,5);
   m.primitive(pebble,...p,s,s*.658,s*.839,greens[(i+seed)%5],paint,[.138,a,.213]);
   for(let j=0;j<5;j++){
    const b=TAU*j/5,pos=xy(b,p[1]+s*(.217-.473*hash(j,i+seed)),s*.693,p[0],p[2]);
    f.primitive(pebble,...pos,s*.574,s*.394,s*.511,greens[(j+seed)%5],paint,[0,b,.3]);
    if(j%2===0)f.primitive(pebble,...up(pos,.351*s),s*.228,s*.101,s*.168,flower,paint,[0,b,.2])
   }
  }
  rect(u,w,h*.591,h*.564,y+h*.657,y+h*.993)
 }
 function pot(x,y,z,s,seed,tall=false){
  vessel(f,x,y,z,[[.43,0],[.552,.126],[.688,.657],[.61,.815],[.537,.815],[.528,.712]],cream,stone,14);
  tileDisk(f,x,y+.75,z,.557,soil);
  tuft(f,x,y+.74,z,s,12,seed);
  rect(x,z,1.183,1.189,y,y+1.04);
  if(tall)tree(x,y+.709,z,s*3.26,seed)
 }
 function garden(){
  // Recessed pocket gardens alternate with full-height views into the atrium.
  const starts=[[1,5,9,13,19,23,27],[2,6,10,12,18,22,26],[1,4,7,10,13,21,25],
   [4,6,10,12,14,19,27],[1,5,9,13,18,22,27],[2,4,10,12,18,21,26],
   [1,4,8,11,14,20,26],[2,6,9,13,19,23,27]][v];
  for(let corner of starts){
   for(let i=corner;i<=corner+1;i++){
    const arc=(j,t)=>mix(deck(j),deck(j,true),t);
    const p=arc(i,.117),q=arc(i+1,.117),a=deck(i),b=deck(i+1);
    band(m,p,q,0,.719,cream,stone);
    // Offset fascia forward of the balustrade kick plate.
    const out=t=>[t[0]*1.002,t[1],t[2]*1.002];
    band(m,out(a),out(b),.018,.625,accent,metal);
    m.face(up(p,.702),up(q,.702),up(b,.702),up(a,.702),soil,paint);
    wall(mix(p,a,.5),mix(q,b,.5),1.327,H,H+.971);
    if(i===corner&&!starts.includes(i-2))band(f,p,a,0,.706,cream,stone);
    if(i!==corner&&!starts.includes(i+1))band(f,q,b,0,.706,cream,stone);
    for(let j=0;j<6;j++){
     const u=(j+.5)/6,seed=i*19+j;
     const x=mix(mix(p,a,.663),mix(q,b,.663),u);
     const h=.44+.379*hash(i,j);
     m.primitive(pebble,...up(x,.751),.522,h*.549,.476,greens[(i+j)%5],paint,[.21,j,.273]);
     tuft(f,...up(x,.762),h,6,seed);
     // Trailing vines extend past the lip but do not cross the walkway.
     const w=mix(a,b,u),tip=up(w,-.294-h);
     const off=d=>[w[0]*1.026+d,w[1]+.14,w[2]*1.027-d];
     m.face(up(x,.922),off(.136),tip,off(-.136),greens[(i+j+1)%5],paint)
    }
   }
  }
  for(let k of both){
   // Arrival garden: twin sinuous low walls contain the palm-like trees.
   const x=k*13.474,z=18.517;
   vessel(m,x,0,z,[[2.169,0],[2.327,.534],[2.31,.69],[2.136,.69]],cream,stone,16);
   tileDisk(m,x,.614,z,2.14,soil);
   for(let i=0;i<8;i++){
    const a=TAU*i/8,p=xy(a,.612,1.67,x,z);
    tuft(f,...p,.758+.294*hash(i,v),10,i+v);
    const q=xy(a,0,2.214,x,z);
    rect(q[0],q[2],1.86,.291,0,.709,'wall',a)
   }
   rect(x,z,3.137,3.137,0,.678);
   tree(x,.626,z,5.701+.887*hash(v,k),v+3+k);
   for(let j=0;j<2;j++){
    const angle=(j-.5)*.768,p=xy(angle,.686,2.19,x,z);
    f.panel(...p,1.53,.141,.496,lining,ipe,0,[0,angle,0])
   }
   pot(k*5.135,0,14.788,1.294,4+k);
   pot(k*5.082,0,-14.26,1.36,9+k);
   pot(k*16.03,H,4.91,1.097,12+k,true)
  }
 }
 // Four retail ateliers on the garden floor plus an open kitchen on the roof.
 // +Z in this little frame is always the public side of the counter.
 function stall(name,x,y,z,a,items,index){
  const c=cos(a),s=sin(a),loc=(u,h,w)=>[x+u*c+w*s,y+h,z+w*c-u*s];
  const apparel=index===3,bar=index===4;
  const colors=[0x377665,0xb96448,0x22658a,0x83604d,accent];
  const coat=colors[index],w=bar?6.674:5.123,Y=apparel?.757:.953;
  function panel(u,h,t,b,k,d,C,S=paint,rot=0){
   f.panel(...loc(u,h,t),b,k,d,C,S,0,[0,a+rot,0])
  }
  function box(u,h,t,b,k,d){
   const [l,base,r]=loc(u,h,t);rect(l,r,b,d,base,base+k,'wall',a)
  }
  panel(0,.079,0,w-.37,.158,.918,dark,metal);
  panel(0,Y*.52,0,w-.123,Y-.152,1.037,coat,paint);
  for(let j=-18;j<=18;j++)panel(j*(w-.311)/36,Y*.49,.536,.047,Y-.216,.045,j%5?lining:gold,oak);
  panel(0,Y-.068,0,w,.136,1.228,cream,stone);
  panel(0,Y-.163,.544,w-.14,.043,.052,amber,lit);
  box(0,0,0,w,Y,1.223);
  // Lacquered blade sign, framed end displays and raised fabric valance.
  const alto=bar?3.765:3.595;
  for(let k of both){
   const u=k*(w*.5-.189);
   panel(u,alto*.5,-1.913,.198,alto,.195,gold,metal);box(u,0,-1.913,.216,alto,.226);
   f.pole(loc(u,alto-.97,-1.91),loc(u,alto-.155,.344),.048,gold,metal,6);
   for(let j=0;j<3;j++)panel(u,1.347+j*.673,-1.9,.226,.057,.212,dark,metal);
   panel(u,.546,-1.717,.442,1.051,.373,coat,oak)
  }
  panel(0,1.414,-2.165,w-.399,2.828,.148,dark,oak);
  box(0,0,-2.14,w-.328,2.929,.273);
  panel(0,.567,-1.913,w-.439,1.135,.419,lining,oak);
  box(0,0,-1.916,w-.433,1.136,.412);
  for(let j=0;j<2;j++){
   const h=1.157+j*.807;
   panel(0,h,-1.89,w-.378,.087,.511,cream,stone);
   panel(0,h-.075,-1.73,w-.45,.038,.049,amber,lit);
   for(let i=-5;i<=5;i++){
    const u=i*(w-.897)/11;
    if(bar&&abs(i)>=2&&abs(i)<=3)continue;
    if(index===3){
     // Folded sample fabrics, separate from the three purchasable garments.
     for(let b=0;b<=2;b++)panel(u,h+.087+.091*b,-1.88,.319,.086,.338,[cream,coat,fog][(i+6+b)%3],wool)
    }else{
     const P=loc(u,h+.046,-1.873),hi=.318+.23*hash(i+index,j);
     vessel(f,...P,[[.104,0],[.118,.073],[.105,hi*.78],[.051,hi*.86],[.05,hi],[.019,hi+.009]],i%2?coat:sand,paint,7);
     f.disc(...up(P,hi),.057,.043,gold,metal,6)
    }
   }
  }
  box(0,alto-.468,-.851,w+.421,.487,2.814);
  panel(0,alto-.115,-.852,w+.421,.164,2.832,coat,metal);
  panel(0,alto-.256,.473,w+.474,.388,.144,coat,metal);
  panel(0,alto-.471,.476,w+.437,.043,.169,gold,metal);
  for(let j=-9;j<=9;j++){
   const u=j*(w+.19)/19;
   panel(u,alto-.013,-.918,.116,.053,2.598,lining,oak);
   if(j%2)panel(u,alto-.218,-.941,.057,.043,2.414,amber,lit)
  }
  for(let k of both){
   const u=k*(w*.5-.408);
   f.pole(loc(u,alto-.194,-.594),loc(u,2.514,-.594),.016,dark,metal,5);
   vessel(f,...loc(u,2.397,-.594),[[.211,0],[.201,.05],[.054,.232],[.01,.245]],gold,metal,10);
   f.disc(...loc(u,2.392,-.594),.173,.025,amber,lit,10)
  }
  if(index<3)R8.plaque(group,...loc(0,alto-.282,.558),name,['S E E D    &    S A L T','B A K E    L A B','T I D E    S U P P L Y'][index],1.736,a,
   {bg:'#193c3d',rim:'#dbb778',ink:'#fff8ec'});
  else for(let j=-5;j<=5;j++)panel(j*.264,alto-.261,.56,.109,.112,.019,amber,lit,.6);
  // The hood repeats the stall's craft. Shallow folds above the sample
  // dishes leave a clear camera wedge all the way to the end price tags.
  const cells=[10,14,8,7,16][index],span=(w+.311)/cells;
  for(let j=0;j<cells;j++){
   const u=(j-(cells-1)*.5)*span,b=j%2?coat:cream;
   const tip=(t,h,d)=>loc(u+t*span,alto+h,d);
   if(index===0||index===1){
    for(let n=0;n<5;n++){
     const u=n*PI/5,v=(n+1)*PI/5;
     const p=a=>tip(-.492*cos(a),-.427-sin(a)*.171,.551);
     f.face(tip(-.492*cos(u),-.414,.531),tip(-.492*cos(v),-.414,.531),p(v),p(u),b,wool)
    }
   }else{
    const l=tip(-.48,-.418,.55),r=tip(.48,-.418,.55);
    const m=tip(0,index===3?-.721:-.614,.579);
    f.face(l,m,r,tip(0,-.434,.552),b,wool)
   }
   if(index===1||index===3){
    f.face(tip(-.49,-.035,-1.792),tip(.49,-.035,-1.792),
     tip(.49,-.148,.512),tip(-.49,-.148,.512),b,wool)
   }
  }
  // A tea caddy, porcelain cup rack and two built-in ovens on the back bar.
  if(bar){
   for(const k of both){
    panel(k*1.345,1.855,-1.732,1.361,1.419,.382,dark,metal);
    box(k*1.345,1.104,-1.732,1.36,1.485,.38);
    for(let j=0;j<2;j++){
     panel(k*1.345,1.539+j*.658,-1.53,1.223,.528,.046,gold,metal);
     panel(k*1.345,1.498+j*.658,-1.494,1.134,.36,.039,ink,paint);
     panel(k*1.344,1.648+j*.658,-1.466,1.048,.038,.039,amber,lit)
    }
    for(let j=0;j<4;j++){
     const u=k*(2.181+.199*j);
     f.pole(loc(u,2.547,-1.557),loc(u,2.762,-1.557),.013,gold,metal,6);
     vessel(f,...loc(u,2.41,-1.555),[[.078,0],[.073,.139],[.032,.162]],cream,stone,9)
    }
   }
  }
  // The full ledge is 1.23m deep. No lip in front of the built-in price tags.
  const goods=items.map((key,i)=>({key,x:(i-(items.length-1)/2)*(apparel?1.409:bar?.937:.867),
      y:Y,z:-.038,scale:apparel?.988:1.067,turn:0}));
  const browse=ctx.counter(name,x,y,z,a,goods);
  ctx.action(...loc(0,0,1.964),2.342,name+' · 挑选商品',browse)
 }
 function retail(){
  const herbs=[['flowers','tea','soap','oil','salt'],['flowers','tea','lamp','postcard','shell']];
  const shelf=[['lens','sun','goggles','towel','sunscreen'],['kit','sun','socks','goggles','lens']];
  const rot=v%2?1:-1;
  stall('枝盐花铺',rot*10.371,0,6.717,-rot*PI/2,herbs[v%2],0);
  stall('岛风烘焙',-rot*10.371,0,6.717,rot*PI/2,['loaf','cake','jam','bun','bread'],1);
  stall('海岬行装',-rot*10.371,0,-6.717,rot*PI/2,shelf[(v>>1)%2],2);
  stall('南风衣社',rot*10.371,0,-6.717,-rot*PI/2,['breeze','orchid','grove'],3);
  stall('露台食堂',0,H,-11.662,0,['water','meal','juice','coffee','tea','cake','milk'],4)
 }

 // The index flower, not a screen overlay, marks a true point on the pool.
 // A folded kingfisher circles the five nectar stations. One low-cost mesh,
 // no per-object timer or private render loop.
 function aviary(){
  const colors=[0xed6963,0xf9cc50,0x9581ce,0x82d9ed,0xfff1dd];
  const names=['珊瑚红','柠檬黄','藤萝紫','海水蓝','珍珠白'];
  const bearing=i=>(i+.5)*TAU/5,station=i=>xy(bearing(i),.568,2.042);
  vessel(m,0,0,0,[[2.722,0],[2.966,.218],[2.975,.452],[2.745,.569],[2.616,.569],[2.472,.341]],cream,stone,32);
  vessel(f,0,0,0,[[2.98,.31],[2.98,.373]],gold,metal,40);
  tileDisk(m,0,.43,0,2.596,0x1f6969,metal,32);
  tileDisk(f,0,.478,0,2.57,sea,glass,40);
  annulus(f,0,.493,0,2.05,.018,amber,lit,48);
  annulus(f,0,.024,0,3.411,.038,gold,metal,48);
  annulus(f,0,.018,0,3.556,.067,accent,stone,48);
  const n=14;
  for(let i=0;i<n;i++){
   const a=xy(i*TAU/n,0,2.8),b=xy((i+1)*TAU/n,0,2.8);
   wall(a,b,.407,0,.557);
   f.disc(a[0],.592,a[2],.063,.046,amber,lit,8)
  }
  // Capped basin with a narrow stem of mirror-polished rings.
  rect(0,0,4.062,4.062,0,.527);
  rect(0,0,1.788,1.788,.48,2.388);
  vessel(m,0,.467,0,[[.686,0],[.593,.162],[.19,.356],[.143,1.071],[.662,1.297],[.695,1.383],[.28,1.394]],gold,metal,14);
  tileDisk(f,0,1.852,0,.645,0x469697,metal);
  for(let j=0;j<12;j++){
   const a=j*TAU/12;
   const p=xy(a,1.805,.639),q=xy(a,.51,.724);
   const r=xy(a+.115,.506,.734),s=xy(a+.115,1.805,.639);
   f.face(p,q,r,s,ice,clear);
   f.pole(p,q,.013,skyTint,metal,5);
   f.face(xy(a,1.832,.168),xy(a+.38,2.05,.354),xy(a,2.414,.471),xy(a-.05,2.147,.149),j%2?amber:cream,j%2?lit:metal)
  }
  const petals=(i,x,y,z,r,rot)=>{
   const p=(a,u,h)=>xy(a+rot,y+h*r,r*u,x,z);
   for(let j=0;j<9;j++){
    const a=j*TAU/9;
    const root=p(a,.03,0),left=p(a-.439,.644,.19),right=p(a+.439,.644,.19);
    const tip=p(a,1,.586),mid=p(a,.599,.258);
    f.face(root,left,tip,mid,colors[i],paint);
    f.face(root,mid,tip,right,new T.Color(colors[i]).multiplyScalar(.74),metal)
   }
   f.disc(x,y+.154,z,.117,.084,colors[i],lit,10)
  };
  for(let i=0;i<5;i++){
   const [x,y,z]=station(i);
   f.disc(x,.508,z,.499,.038,greens[i],paint,12);
   for(let j=0;j<4;j++){
    const p=xy(bearing(i),.502,1.341+j*.191);
    f.disc(...p,.049,.036,colors[i],lit,7)
   }
   petals(i,x,y,z,.473,i*1.664);
   const theta=bearing(i);
   for(let k=-4;k<4;k++){
    const a=theta+.07*k,b=a+.07;
    f.face(xy(a,.578,2.61),xy(a,.578,2.731),xy(b,.578,2.731),xy(b,.578,2.61),colors[i],lit)
   }
  }
  const pos=[],rgb=[];
  function facet(a,b,c,col,tone){
   const shade=new T.Color(col).multiplyScalar(tone);
   for(const p of [a,b,c]){pos.push(p[0],p[1],p[2]+2.042);rgb.push(shade.r,shade.g,shade.b)}
  }
  const nose=[.279,.118,0],back=[-.419,.042,0],belly=[.062,-.104,0];
  for(let k of both){
   const wing=[-.22,.296,k*.565],fin=[-.307,.066,k*.262],elbow=[.053,.163,k*.274],
     ear=[.117,.078,.126*k],tip=[-.602,.027,k*.139];
   facet(nose,ear,belly,amber,.716);
   facet(ear,back,belly,gold,.931);
   facet(ear,elbow,wing,amber,.91);
   facet(wing,elbow,fin,cream,.871);
   facet(ear,wing,back,amber,.7);
   facet(back,fin,wing,ice,.631);
   facet(elbow,nose,ear,cream,1);
   facet(nose,[.454,.063,0],ear,gold,.64);
   facet(back,tip,belly,amber,.917)
  }
  facet(nose,[.117,.078,.126],[.117,.078,-.126],ice,.812);
  facet(back,[.117,.078,.126],[.117,.078,-.126],cream,.993);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  const bird=new T.Mesh(geo,lit);bird.name='潮园 · 金翅采蜜鸟';group.add(bird);
  const home=.81+.229*v;
  function placeBird(angle,y){bird.rotation.y=angle;bird.position.y=y}
  placeBird(home,1.331);
  let playing=false;
  ctx.tick?.((t,dt)=>{if(!playing)placeBird(home+t*.291,1.328+.093*sin(t*2.72))});
  ctx.action(0,0,4.317,1.979,'莲池 · 采蜜挑战',()=>{
   const s={kind:'rest9',title:'潮园 · 金翅采蜜鸟'};
   let head=bird.rotation.y,round=0,slow=false,dip=0,goal=0,tries=0,token=v,message='',notice=0;
   function next(){
    goal=round===0?token%5:(goal+1+floor(hash(17+round,token)*4))%5
   }
   function reset(){
    round=0;tries=0;dip=0;message='';notice=0;token++;next()
   }
   function catchFlower(){
    if(round>=3){Trips.snapshot(ctx.town.name+' · 金翅采蜜鸟');return}
    if(dip>0)return;
    tries++;
    const delta=atan2(sin(head-bearing(goal)),cos(head-bearing(goal)));
    if(abs(delta)<.287){
     dip=.617;head=bearing(goal);round++;
     message='采到了 '+names[goal]+' 莲花';notice=.57;
     if(round<3)next()
    }else{
     message=delta<0?'再等一会儿，让鸟飞到花心上方':'飞过了，下一圈再试';notice=.863
    }
   }
   s.enter=()=>{playing=true;next()};
   s.buttons=[['Space',()=>round===3?'拍照留念':'俯冲采蜜',catchFlower,'main'],
    ['KeyQ',()=>round===3?'再来一局':slow?'恢复速度':'放慢飞行',()=>{if(round===3)reset();else slow=!slow}],
    ['KeyE','离开',()=>Trips.leave(true)]];
   s.tick=dt=>{
    notice-=dt;
    if(dip>0)dip=max(0,dip-dt);
    else if(round<3)head+=(slow?.744:1.452+round*.292)*dt;
    placeBird(head,1.329-.399*sin(PI*dip/.617)+.042*sin(s.t*4));
    if(round===3)Trips.status('三朵花都采到了 · 共出手 '+tries+' 次','空格拍照 · Q 再来一局 · E 离开',1);
    else Trips.status('目标 '+names[goal]+' 莲花　'+round+' / 3',notice>0?message:'飞到对应色带正上方按空格 · Q 调速 · E 离开',round/3)
   };
   s.lens=()=>Trips.gaze(ctx.at(0,8.563,3.704),ctx.at(0,.784,0),54);
   s.free=()=>{playing=false;placeBird(home,1.328)};
   Trips.begin(s)
  })
 }
 // Tables carry a made-up tasting setting and an operable sitting camera.
 function cafe(x,z,k){
  vessel(f,x,H,z,[[.491,.012],[.501,.063],[.202,.131],[.122,.647],[.479,.722]],dark,metal,16);
  f.disc(x,H+.756,z,.879,.092,cream,stone,28);
  f.disc(x,H+.722,z,.899,.032,gold,metal,28);
  rect(x,z,1.633,1.633,H,H+.812);
  for(let j of both){
   const u=x+j*1.324;
   for(let a of both)for(let b of both)f.pole([u+a*.267,H+.042,z+b*.277],[u+a*.213,H+.475,z+b*.241],.033,lining,oak,6);
   f.disc(u,H+.48,z,.386,.143,accent,wool,18);
   rect(u,z,.798,.811,H,H+1.118);
   for(let i=0;i<14;i++){
    const P=(idx,y,r)=>[u+j*r*cos(idx*.184-.184*7),H+y,z+r*sin(idx*.184-.184*7)];
    f.face(P(i,.431,.384),P(i+1,.431,.384),P(i+1,1.023,.443),P(i,1.023,.443),lining,oak);
    f.pole(P(i,1.023,.443),P(i+1,1.023,.443),.026,gold,metal,5);
    f.pole(P(i,.45,.356),P(i,.971,.449),.013,dark,metal,4)
   }
   const p=x+j*.489;
   tileDisk(f,p,H+.811,z,.238,0xfffcdb,stone,21);
   annulus(f,p,H+.819,z,.208,.014,gold,metal);
   f.disc(p,H+.879,z,.138,.113,0xe9b679,paint,14);
   f.disc(p,H+.927,z,.139,.043,cream,paint,14);
   for(let i=0;i<5;i++)f.primitive(pebble,...xy(i*1.257,H+.981,.077,p,z),.043,.062,.046,i%2?0x4c467c:0xb9253f,paint,[.21,0,.32]);
   for(let a of both){
    const t=z+a*.282;
    f.panel(p,H+.824,t,.301,.013,.016,gold,metal);
    f.panel(p+.119*j,H+.831,t,.131,.017,.036,dark,metal)
   }
   const b=z+.411*j;
   f.disc(p,H+.824,b,.131,.021,accent,paint,12);
   vessel(f,p,H+.832,b,[[.063,0],[.106,.093],[.103,.155],[.093,.156]],cream,stone,13);
   tileDisk(f,p,H+.965,b,.093,0x673619);
   f.pole([p+.12,H+.919,b],[p+.09,H+.964,b],.018,gold,metal,6)
  }
  vessel(f,x,H+.806,z,[[.108,0],[.149,.097],[.082,.207],[.058,.281]],accent,metal,12);
  for(let i=0;i<5;i++){
   const top=xy(i*1.256,H+1.261+.091*cos(i*3.07),.132,x,z);
   f.pole([x,H+1.031,z],top,.009,greens[0],paint,4);
   f.primitive(pebble,...top,.063,.068,.074,i%2?flower:cream,paint)
  }
  ctx.action(x,H,z+1.478,1.823,'花廊餐座 · 落座',()=>{
   const s={kind:'rest9',title:'花廊 · 双莓下午茶',pad:true};
   let seat=k,view=0;
   s.buttons=[['KeyQ','换座',()=>{seat=-seat;s.pan=0;s.tilt=0}],
    ['KeyR',()=>view?'看茶点':'看花园',()=>{view=1-view;s.pan=0;s.tilt=0}],
    ['Space','拍照',()=>Trips.snapshot(ctx.town.name+' · 花廊下午茶'),'main'],['KeyE','起身',()=>Trips.leave(true)]];
   s.tick=(dt,j)=>{
    s.pan=max(-1.39,min(1.39,s.pan+j.h*dt));s.tilt=max(-.71,min(.71,s.tilt+j.v*dt));
    Trips.status(seat===k?'靠窗座':'靠中庭座','拖动环顾 · Q 换座 · R 切换视角 · 空格拍照')
   };
   s.lens=()=>{
    const a=(view?-.69*seat:-1.57*seat)+s.pan,p=(view?-.064:-.425)+s.tilt;
    const u=x+seat*1.292;
    Trips.gaze(ctx.at(u,H+1.318,z),ctx.at(u+sin(a)*cos(p),H+1.318+sin(p),z+cos(a)*cos(p)),view?62:54)
   };
   Trips.begin(s)
  })
 }

 // At street level each canopy has a second, human-scale expression of the
 // same profile. The passage between the two cast capitals stays 14m wide.
 function gate(){
  const cover=ctx.skin(.394);
  function curve(t,b){
   const h=[7.087+1.12*cos(PI*t),6.46+1.083*cos(2.5*PI*t),
    7.366+1.183*cos(PI*t*3),6.995+1.616*(1-t)**1.5*.59,
    5.02+3.386*sqrt(max(0,1-t*t)),5.642+2.643*t*t,
    6.926+sin(t*PI*2+.29+b*.614),7.03+.903*sin(PI*t)+1.17*(1-t*t)][v];
   return [8.227*t,h+.317*b,17.104+b*(4.379-1.185*t*t)]
  }
  for(let i=0;i<24;i++){
   const a=i/12-1,b=(i+1)/12-1;
   const A=curve(a,0),B=curve(b,0),C=curve(b,1),D=curve(a,1);
   skin(m,A,B,C,D,.394,i%4===0?skyTint:roof,i%4===0?glass:metal,i%4===0?skyTint:lining,i%4===0?clear:oak,cover);
   band(m,D,C,-.469,-.381,amber,lit);
   band(m,D,C,-.381,.059,cream,stone);
   band(m,A,B,-.395,0,dark,metal);
   const lip=up(D,-.421),back=up(A,-.421);
   beam(f,lip,back,.149,.114,accent);
   beam(f,up(lip,-.057),up(back,-.057),.041,.044,amber,lit);
   if(i%2===0){
    const end=curve((i+2)/12-1,1);
    far.face(A,curve((i+2)/12-1,0),end,D,roof);
    band(far,D,end,-.541,0,cream)
   }
  }
  // Three-dimensional brass lotus over the arrival lane. Its rim follows
  // the actual eave height instead of a fixed sign elevation.
  const e=curve(0,1),cy=e[1]-1.463,cz=e[2]+.037;
  rect(0,cz,2.083,.259,cy-1.034,e[1]-.352);
  for(let k of both){
   const p=curve(.047*k,.996);
   f.pole([.411*k,cy+.611,cz],up(p,-.372),.027,gold,metal,6)
  }
  for(let j=0;j<32;j++){
   const p=(i,r)=>[r*cos(i*TAU/32),cy+r*sin(i*TAU/32),cz];
   f.face(p(j,1.012),p(j+1,1.012),p(j+1,.966),p(j,.966),amber,lit);
   m.face([0,cy,cz-.076],p(j,.965),p(j+1,.965),[0,cy,cz-.076],dark,metal)
  }
  for(let j=-2;j<=2;j++){
   const a=j*.624;
   const q=(b,r,w)=>[sin(a+b)*r,cy-.572+cos(a+b)*r,cz+w];
   const root=q(0,.063,.056),tip=q(0,1.228-.118*abs(j),.059);
   for(let k of both){
    m.face(root,q(k*.243,.679,.072),tip,q(0,.714,.108),k===1?amber:gold,k===1?lit:metal)
   }
  }
  for(let k of both){
   const x=k*7.545,z=18.825;
   const a=[x,0,z],h=curve(k*.916,.5)[1],y=3.183;
   m.pole(a,[x,y,z],.323,dark,metal,9);
   rect(x,z,.671,.671,0,y+.12);
   far.pole(a,[x,h,z],.335,lining,paint,5);
   vessel(f,x,0,z,[[.59,0],[.59,.227],[.441,.41],[.375,.587],[.319,.6]],cream,stone,16);
   rect(x,z,1.059,1.049,0,.584);
   for(let b of [.057,.961])for(let t of [.75,1]){
    const end=up(curve(t*k,b),-.325),stem=[x,y-.138,z];
    m.pole(stem,end,.139,lining,oak,6);
    for(let j=0;j<3;j++){
     const u=mix(stem,end,j/3),w=mix(stem,end,(j+1)/3);
     wall(u,w,.285,u[1]-.027,w[1]+.023)
    }
   }
   for(let j=0;j<3;j++)f.disc(x,2.868+j*.079,z,.354,.034,j===1?amber:gold,j===1?lit:metal,14);
   // Arrival seats and an illuminated inlay turn towards the courtyard.
   const u=k*5.551;
   for(let j of both){
    f.panel(u, .216,z+j*1.06,.798,.408,.204,dark,metal);
    f.panel(u,.352,z+j*1.06,.839,.042,.239,gold,metal)
   }
   rect(u,z,.826,2.812,0,.511);
   for(let j=-2;j<=2;j++)f.panel(u+j*.168,.471,z,.146,.094,2.79,lining,ipe);
   for(let j=0;j<6;j++){
    const p=curve(k*(.224+.079*j),.51),h=1.181+.592*sin(.916*j);
    const q=up(p,-h-.331);
    f.pole(q,up(p,-.34),.013,dark,metal,5);
    vessel(f,...up(q,-.182),[[.07,0],[.165,.057],[.135,.278],[.045,.344]],amber,lit,10);
    f.disc(q[0],q[1]+.157,q[2],.087,.06,gold,metal,10);
    rect(q[0],q[2],.242,.242,q[1]-.179,p[1]-.32)
   }
   for(let j=0;j<=10;j++){
    const p=(i,d)=>[k*(2.132+.31*sin(.62*i)+d),.021,21.49-1.406*i];
    if(j<10){
     f.face(p(j,0),p(j,.15),p(j+1,.15),p(j+1,0),accent,stone);
     f.face(p(j,.184),p(j,.217),p(j+1,.217),p(j+1,.184),gold,metal)
    }
   }
  }
 }
 // Floor inlays mark each entrance to the stepped promenade. Hanging drops
 // outline the lightwell from the indoor market, including in evening light.
 function finishGallery(){
  for(let i=0;i<32;i++){
   const p=(j,t,h)=>up(mix(deck(j,true),deck(j),t),h);
   for(let d of [.105,.149,.748]){
    f.face(p(i,d,.011),p(i+1,d,.011),p(i+1,d+.015,.011),p(i,d+.015,.011),d===.149?gold:accent,d===.149?metal:stone)
   }
   if(i%2)continue;
   const a=p(i,.06,-.562),b=p(i,.835,-.562);
   beam(f,a,b,.094,.094,dark);
   for(let d of [.241,.781])f.disc(...up(mix(a,b,d),-.046),.128,.058,amber,lit,9);
   if(i%4!==0)continue;
   for(let j=-1;j<=1;j++){
    const p=up(mix(deck(i,true),deck(i),.116),-.551);
    p[0]+=cos(i*TAU/32+PI/2)*j*.529;
    p[2]+=sin(i*TAU/32+PI/2)*j*.529;
    const d=1.292+.39*cos(i+2*j),q=up(p,-d);
    f.pole(p,q,.014,gold,metal,5);
    vessel(f,q[0],q[1]-.229,q[2],[[.05,0],[.197,.201],[.169,.39],[.027,.459]],j===0?amber:ice,lit,10);
    f.disc(...q,.206,.043,gold,metal,9);
    rect(q[0],q[2],.358,.358,q[1]-.224,p[1])
   }
  }
  // Bronze drip grooves and narrow edge lighting, following the folded rim.
  for(let j=0;j<64;j++){
   const a=j*TAU/64,b=(j+1)*TAU/64;
   beam(f,up(canopy(a,.035),-.632),up(canopy(b,.035),-.632),.069,.069,amber,lit);
   for(const d of [.246,.59]){
    const p=up(canopy(a,d),-.591),q=up(canopy(b,d),-.591);
    beam(f,p,q,.091,.091,dark)
   }
   if(j%2===1){
    const i=(j-1)/2,p=deck(i),q=deck(i+1);
    if(i%4===0||i===31||i===16)continue;
    const a=mix(p,q,.5),b=up(a,-.541);
    far.pole(up(a,-H),b,.113,dark,paint,4);
    if(i%4===3)far.pole(up(p,-.378),up(q,-.378),.084,amber,lit,4)
   }
  }
  // Lower arcades on the far model retain the tiled kiosk fronts.
  for(let j of both)for(let k of both){
   far.panel(j*11.041,1.81,k*6.658,2.659,3.62,5.116,accent,paint);
   far.panel(j*10.912,3.566,k*6.658,3.091,.303,5.437,lining,paint)
  }
  for(let k of both){
   far.pole([k*13.474,0,18.517],[k*13.474,5.3,18.517],.189,lining,paint,5);
   far.primitive(pebble,k*13.474,5.86,18.517,2.481,1.642,2.218,greens[2],paint);
   for(let i of [4,9,19,24]){
    const p=deck(i),q=deck(i+2);
    const a=k>0?p:q,b=k>0?q:p;
    far.primitive(pebble,...up(mix(a,b,.308),.909),1.573,.738,1.413,greens[i%5],paint)
   }
   // The dining-end border opens at the stair head and at both benches.
   const x=k*5.894,z=11.408;
   for(let u of both)f.panel(x+u*1.282,H+.199,z,.192,.398,.847,dark,metal);
   for(let j=-2;j<=2;j++){
    f.panel(x,H+.429,z+.164*j,3.361,.112,.141,lining,ipe);
    f.panel(x,H+.827+.114*j,z+.418,3.322,.095,.089,lining,ipe)
   }
   for(let u of both)f.panel(x+u*1.282,H+.746,z+.444,.081,.711,.102,gold,metal);
   rect(x,z,3.372,.922,H,H+1.105);
   f.panel(x,H+.552,z-.086,2.944,.119,.656,accent,wool,.053);
   f.panel(x+.976*k,H+.816,z+.126,.513,.502,.166,cream,wool,.072,[.23,0,.061*k]);
   ctx.action(x,H,z-1.496,1.848,'花园长椅 · 看中庭',()=>{
    const s={kind:'rest9',title:'潮园 · 午后',pad:true};
    s.tick=(dt,j)=>{
     s.pan=max(-1.53,min(1.53,s.pan+j.h*dt));s.tilt=max(-.966,min(.889,s.tilt+j.v*dt));
     Trips.status('花园长椅','拖动环顾 · 空格拍照 · E 起身')
    };
    s.buttons=[['Space','取景',()=>Trips.snapshot(ctx.town.name+' · 潮园')],['KeyE','起身',()=>Trips.leave(true),'main']];
    s.lens=()=>{
     const a=-k*.461+s.pan,b=-.288+s.tilt;
     Trips.gaze(ctx.at(x,H+1.363,z),ctx.at(x+sin(a)*cos(b),H+1.363+sin(b),z-cos(a)*cos(b)),63)
    };
    Trips.begin(s)
   })
  }
 }
 // A tethered photo kite. Its camera starts over the lily pond, travels out
 // of the oculus and then orbits the roof. The avatar stays by the windlass.
 function kite(){
  const z=9.579;
  vessel(f,0,H,z,[[.68,0],[.691,.121],[.315,.269],[.254,1.015],[.516,1.113],[.523,1.178]],accent,metal,18);
  f.disc(0,H+1.177,z,.532,.056,cream,stone,24);
  for(let k of both){
   f.panel(.274*k,H+1.406,z,.045,.466,.158,gold,metal);
   f.pole([k*.294,H+1.611,z],[k*.213,H+1.611,z],.201,dark,metal,12);
   const tip=[0,H+2.672,z+.042],base=[0,H+1.824,z+.042],side=[k*.461,H+2.207,z+.042];
   f.face(tip,side,base,[0,H+2.179,z-.133],k===1?flower:gold,wool);
   f.pole(tip,side,.015,cream,metal,5);
   f.pole(base,side,.015,cream,metal,5)
  }
  f.pole([-.216,H+1.611,z],[.216,H+1.611,z],.147,sand,oak,18);
  f.pole([0,H+1.684,z],[0,H+2.662,z+.036],.014,amber,lit,5);
  rect(0,z,1.103,1.103,H,H+2.682);
  ctx.action(0,H,z+1.634,1.942,'潮园 · 放飞取景风筝',()=>{
   const s={kind:'rest9',title:'潮园 · 风筝相机',pad:true};
   let a=.448,h=39.5,zoom=0,close=false,reverse=false,spin=1;
   const sat=u=>max(0,min(1,u)),ease=t=>sat(t)**2*(3-2*sat(t));
   s.spin=(u,w)=>{a+=u;h=min(62,max(36.5,h+w*16))};
   s.tick=(dt,j)=>{
    zoom+=(+close-zoom)*(1-Math.exp(-4.1*dt));
    a+=dt*((reverse?-.183:.183)*spin+j.h*.797);
    h=min(62,max(36.5,h+dt*j.v*8.54));
    Trips.status(s.t<4.6?'从莲池上方穿过天井':'风筝高度 '+Math.round(h)+' 米',
     '拖动调高低和朝向 · 空格拍照 · E 收线',s.t<4.6?s.t/4.6:undefined)
   };
   s.lens=()=>{
    const lift=ease(s.t/3.32),out=ease((s.t-3.32)/2.83),r=out*L(26.631,16.5,zoom),
          height=L(7.282,h,lift);
    Trips.gaze(ctx.at(sin(a)*r,height,cos(a)*r+.144),ctx.at(0,L(.08,9,out),-1.23+out*1.21),L(79,55,zoom))
   };
   s.buttons=[['Space','拍照',()=>Trips.snapshot(ctx.town.name+' · 风筝航拍'),'main'],
     ['KeyQ',()=>spin?'定格':'环绕',()=>{spin=1-spin}],
     ['KeyR',()=>close?'看全景':'看近景',()=>{close=!close}],
     ['KeyF','反向',()=>{reverse=!reverse}],['KeyE','收线',()=>Trips.leave(true)]];
   Trips.begin(s)
  })
 }
 sail(m,false);sail(far,true);portico();gate();
 for(let k of both)stairs(k);
 garden();retail();aviary();finishGallery();kite();
 for(let k of both)cafe(k*7.51,-9.742,k);
 unit.dispose();pebble.dispose();
}
