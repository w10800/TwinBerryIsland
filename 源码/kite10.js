// 浮光百货 · The roof, eave, outer wall and skylights share a single UV net.
// Called once per city site. The host owns the three batches and placement.
function Kite10(ctx){
 const {m,far,fine:f,group}=ctx;
 const {plain,brushed,luminous,softGlass,shadedGlass,travertine:stone,oak,ipe,wool,hash}=R8;
 const {sin,cos,PI,max,min,sqrt,hypot,abs,exp}=Math,TAU=2*PI;
 const k=ctx.variant&7;
 const clamp=(x,a,b)=>max(a,min(x,b));
 const mix=(a,b,t)=>a+(b-a)*t;
 const tint=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getHex();
 // Each setting has a different section, plan, celadon, metal and interior grain.
 const names=['潮翼','云螺','蝶谷','三汀','晶脊','织帆','月晕','星冠'];
 const [roof,base,alloy,accent,wood]=[
  [0xe8ece9,0xd1ddd4,0x916f51,0x327675,0xbda17f],
  [0xead8c3,0xc8b6a0,0x905539,0x954e42,0xba8963],
  [0xd6e0e0,0xa5b5bc,0x776955,0x315987,0xb09473],
  [0xf2e7d1,0xd6ccb2,0xa37d46,0x577d52,0xb8926e],
  [0xd2dae2,0x93a1ae,0x4a616f,0x2a475e,0xa48572],
  [0xe4ddd3,0xbfb9ad,0x9e604b,0x974337,0x9a6d54],
  [0xe7e4e9,0xc4c0ce,0x766255,0x654763,0xbb9878],
  [0xdfe7e0,0xa3b4aa,0x836840,0x246066,0xc39670]
 ][k];
 const dye=tint(accent,ctx.hue,.16),warm=0xffe2ae,chalk=0xfff4df,dark=0x183b3d,brass=0xdfb571;
 // Pale lacquer on the underside returns daylight to the sales floor. Reserve
 // the darker timber for ribs, handrails and recessed cabinet interiors.
 const milk=tint(0xfff8e8,roof,.22),ash=tint(0xf6d3a3,wood,.26),bronze=tint(0xb98756,alloy,.32);
 const pool=[0x397e76,0x276a69,0x47739c,0x78853e,0x37677b,0x9d5141,0x805577,0x356964][k];
 const lining=tint(0xffe4bf,roof,.32),lagoon=tint(pool,0x75b3ac,.36);
 const service={back:1.30,side:.46};
 const spread=(u,v,c,d,w,l)=>exp(-(((u-c)/w)**2+((v-d)/l)**2));
 // Different eave cuts, a bifurcating ridge, asymmetric crests, saddle and ring.
 function shell(u,v){
   const a=u*u,b=v*v,r=hypot(u,v);
   let x,z,h;
   switch(k){
    case 0: // A swept manta saddle, kicked up along both ends.
     x=26.3*u*(1-.24*b);z=19.2*v*(1-.28*a)+3.16*a;
     h=11.8+6.86*a+4.31*(1-b)+3.28*cos(PI*u)*v;break;
    case 1: // Offset shell with a canted pearl at its shoulder.
     x=23.46*u*(1-.223*b)+2.93*v;
     z=19.74*v*(1-.206*a)-1.1*u;
     h=12.63+13.92*spread(u,v,-.424,-.03,.558,.85)+3.86*u-2.91*u*v;break;
    case 2: // Pinched waist, twin crests and a recessed central lantern.
     x=25.7*u*(1-.087*b);
     z=16.7*v*(1+.234*sin(PI*u)**2-.074*a)+1.36*u;
     h=10.09+4.86*(1-b)+10.03*sin(u*PI*.786)**2+3.41*u*v;break;
    case 3: // The plan and the three raised eyes follow the same rhythm.
     x=25.75*u*(1-.129*b);
     z=v*(18.63+1.87*cos(PI*3*u)-2.01*a);
     h=10.5+13.9*spread(u,v,0,-.19,.343,.75)
       +9.27*spread(abs(u),v,.677,.176,.286,.752)+1.87*v;break;
    case 4: // A cut ridge with a faceted trapezoidal plan.
     x=u*(24.27+1.73*v)-1.038*v;
     z=v*(19.69-2.23*abs(u))+.949*u;
     h=26.7-10.2*abs(u-.31*v)-6.667*abs(v+.164*u)+2.21*u;break;
    case 5: // Three folded ribbons run out to unequal eaves.
     x=24.2*u*(1-.094*b)+1.551*sin(PI*v);
     z=v*(18.52+1.771*cos(3*PI*u))+.668*sin(TAU*u);
     h=14.61+2.11*(1-b)+4.142*cos(3*PI*u+1.025*v)+2.521*u*v;break;
    case 6: // Pitched torus, low translucent centre and elliptical skirt.
     x=26.14*u*sqrt(1-.439*b);z=20.62*v*sqrt(1-.437*a);
     h=10.881+12.023*exp(-(((r-.554)/.321)**2))-.945*v+1.671*(1-r);break;
    default: // A four-lobed crown raised on the diagonals.
     x=22.554*u*(1+.166*sin(PI*v)**2-.086*b);
     z=18.266*v*(1+.132*sin(PI*u)**2-.075*a);
     h=10.94+5.68*spread(u,v,0,0,.481,.512)
       +13.156*spread(abs(u),abs(v),.532,.492,.333,.387)+1.064*v
   }
   return [x,max(9.884,h),z]
 }
 const lower=([x,y,z],h)=>[x,y-h,z],at=(p,y)=>[p[0],y,p[2]];
 const midpoint=(a,b,u=.5)=>a.map((x,i)=>mix(x,b[i],u));
 const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(TAU*i/n,i));
 function edges(p,fn){for(let i=0;i<p.length;i++)fn(p[i],p[(i+1)%p.length],i)}
 const wall=(x,z,w,d,lo,hi,a=0,kind='wall')=>ctx.box(x,z,w,d,lo,hi,kind,a);
 function edge(a,b,d,lo,hi){
   const x=b[0]-a[0],z=b[2]-a[2];wall((a[0]+b[0])/2,(a[2]+b[2])/2,d,hypot(x,z)+.012,lo,hi,Math.atan2(x,z))
 }
 const band=(model,a,b,lo,hi,c,t)=>model.face(at(a,lo),at(a,hi),at(b,hi),at(b,lo),c,t);
 function trim(model,a,b,h,c,t){
   model.face(a,b,lower(b,h),lower(a,h),c,t)
 }
 function bar(model,a,b,y,h,d,c,t){
   const x=b[0]-a[0],z=b[2]-a[2];
   model.panel((a[0]+b[0])/2,y,(a[2]+b[2])/2,d,h,hypot(x,z)+.005,c,t,0,[0,Math.atan2(x,z),0])
 }
 // Clip a staggered hex grid before projecting it, keeping shared edge points
 // identical even at the half cells of the north/south cornices.
 function clip(p,j,limit,sign){
   const q=[];
   edges(p,(a,b)=>{
     const u=sign*(a[j]-limit),v=sign*(b[j]-limit);
     if(u<=0)q.push(a);
     if(u*v<0)q.push(midpoint(a,b,u/(u-v)))
   });
   return q
 }
 const roofDepth=.364,skin=ctx.skin(roofDepth),boundary=[],triangles=[];
 function facet(a,b,c,d,tint,mat){
   m.face(a,b,c,d||a,tint,mat);
   skin(a,b,c,d||a);triangles.push([a,b,c]);if(d)triangles.push([a,c,d])
 }
 function octants(p,fn){
   for(let i=1;i+1<p.length;i+=2)fn(p[0],p[i],p[i+1],p[i+2])
 }
 for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
   const cx=2*i+(j&1),cz=1.5*j;
   if(cx>10)continue;
   let p=[[cx,cz-1],[cx+1,cz-.5],[cx+1,cz+.5],[cx,cz+1],[cx-1,cz+.5],[cx-1,cz-.5]];
   for(let s of [-1,1]){
     p=clip(p,0,10*s,s);p=clip(p,1,7.5*s,s)
   }
   if(p.length<3)continue;
   let u=0,v=0;
   for(let a of p){u+=a[0]/(10*p.length);v+=a[1]/(7.5*p.length)}
   const pts=p.map(a=>shell(a[0]/10,a[1]/7.5));
   const C=shell(u,v);
   const atrium=(u/.49)**2+(v/.64)**2<1;
   const seed=hash(41*k+i,73+j);
   const open=atrium||seed>(.72-.17*cos((j-k)*1.35));
   const aperture=open?(atrium?.847:.634+.157*seed):.46;
   const glassTint=tint(0x97c7ca,dye,.19+.13*seed);
   const faceTone=tint(roof,base,.14+.63*seed);
   const window=pts.map(a=>midpoint(C,a,aperture));
   // Deep stone reveals, clear glass through the nave, and insulated
   // metal panels away from it. The glass does not cast a false ceiling shadow.
   edges(pts,(A,B,e)=>{
     const a=window[e],b=window[(e+1)%p.length];
     facet(A,B,b,a,roof,stone);
     m.face(lower(A,roofDepth),lower(B,roofDepth),lower(b,roofDepth),lower(a,roofDepth),milk,plain);
     if(open){
       trim(m,a,b,roofDepth,alloy,brushed);
       trim(f,lower(midpoint(a,C,.012),.298),lower(midpoint(b,C,.012),.298),.045,seed<.57?brass:warm,seed<.57?brushed:luminous);
     }
     if(open&&atrium&&seed<.38)trim(m,lower(midpoint(a,C,.044),.027),lower(midpoint(b,C,.044),.027),.037,warm,luminous);
     if(e<3){
       const A1=lower(A,.369),B1=lower(B,.369);
       f.pole(A1,B1,.049,bronze,brushed,5)
     }
     const aa=p[e],bb=p[(e+1)%p.length];
     if((aa[0]===bb[0]&&abs(aa[0])===10)||(aa[1]===bb[1]&&abs(aa[1])===7.5)){
       boundary.push({A,B,front:aa[1]===bb[1],u:aa[0],v:aa[1],i,j})
     }
   });
   octants(window,(a,b,c,d)=>{
      facet(a,b,c,d,open?glassTint:faceTone,open?softGlass:plain);
      if(!open)m.face(lower(a,roofDepth),lower(b,roofDepth),lower(c,roofDepth),lower(d||a,roofDepth),lining,oak)
   });
   octants(pts,(a,b,c,d)=>far.face(a,b,c,d||a,open?tint(glassTint,roof,.41):faceTone,plain))
 }
 // Sample the tessellated roof rather than evaluating a smooth patch between
 // vertices. Columns stop exactly at the underside of the hexagonal truss.
 function height(x,z){
   for(let [a,b,c] of triangles){
     const dx=b[0]-a[0],dz=b[2]-a[2],u=c[0]-a[0],v=c[2]-a[2],det=dx*v-dz*u;
     if(abs(det)<1e-10)continue;
     const h=((x-a[0])*v-(z-a[2])*u)/det,l=((z-a[2])*dx-(x-a[0])*dz)/det;
     if(h>=-.00001&&l>=-.00001&&h+l<=1.00001)return a[1]+h*(b[1]-a[1])+l*(c[1]-a[1])-roofDepth
   }
   return 0
 }
 // A recessed curtain wall behind the outer fascia. Both public entrances
 // are cut at the same X coordinates even on the eccentric shell.
 const inset=.856;
 const pad=(a,u)=>[a[0]*u,a[1],a[2]*u];
 function mullion(p,bottom,top,w){
   if(top-bottom<.02)return;
   m.panel(p[0],(top+bottom)/2,p[2],w,top-bottom,w,bronze,brushed)
 }
 function wallSegment(a,b,main){
   const mid=midpoint(a,b);
   const front=main&&mid[2]>0,door=main&&abs(mid[0])<3.595;
   const topA=height(a[0],a[2]),topB=height(b[0],b[2]);
   const left=at(a,topA),right=at(b,topB);
   const length=hypot(a[0]-b[0],a[2]-b[2]);
   const lid=door?4.91:0;
   const solid=!door&&(!main||abs(mid[0])>12.5)&&((mid[0]>0&&mid[2]<-5)||(!main&&mid[2]>3.5)||abs(mid[2])<3.25);
   const plinth=door?lid:solid?5.232:.68;
   if(!door){
    band(m,a,b,0,plinth,solid?ash:lining,solid?oak:plain);
    bar(f,a,b,.137,.221,.163,alloy,brushed);
    bar(f,a,b,plinth-.032,.062,.188,brass,brushed);
   }
   const highSolid=!door&&!main&&abs(mid[2])<6.5;
   m.face(at(a,plinth),at(b,plinth),right,left,highSolid?milk:0x88aab0,highSolid?plain:shadedGlass);
   far.face(at(a,lid),at(b,lid),right,left,solid?tint(base,alloy,.23):tint(dye,0x789399,.48),plain);
   trim(m,left,right,.39,alloy,brushed);
   trim(m,lower(pad(left,1.006),.361),lower(pad(right,1.006),.361),.052,warm,luminous);
   const splits=max(1,Math.ceil(length/1.534));
   for(let i=0;i<splits;i++){
    const p=midpoint(left,right,i/splits);
    mullion(p,lid,p[1],.102);
    if(solid||highSolid){
      const n=k%3===0?2:3;
      for(let j=0;j<n;j++){
        const g=midpoint(left,right,(i+(j+.5)/n)/splits);
        const u=pad(g,1.016),h=highSolid?g[1]-.57:5.004;
        f.panel(u[0],.21+h/2,u[2],.088,h,.373,wood,oak,0,[0,Math.atan2(a[2]-b[2],b[0]-a[0])+.305,0])
      }
    }
   }
   if(door)bar(m,a,b,5.082,.36,.252,alloy,brushed);
   else{
     bar(m,a,b,5.242,.195,.166,bronze,brushed);
     if(!solid)bar(f,a,b,2.503,.036,.146,brass,brushed);
     if(abs(abs(a[0])-3.6)<.002||abs(abs(b[0])-3.6)<.002){
       const p=abs(abs(a[0])-3.6)<.002?a:b;
       mullion(p,0,5.167,.264);
       f.panel(p[0],2.373,p[2]+(front?.151:-.151),.046,4.713,.031,warm,luminous)
     }
   }
   // A sloped head is subdivided for vertical capsule clearance.
   const nr=max(1,Math.ceil(abs(topA-topB)/1.31));
   for(let j=0;j<nr;j++){
     const u=midpoint(left,right,j/nr),v=midpoint(left,right,(j+1)/nr);
     edge(u,v,highSolid||solid?.823:.132,lid,max(u[1],v[1]))
   }
 }
 for(let {A,B,front} of boundary){
   trim(m,A,B,.658,roof,stone);
   trim(m,lower(A,.662),lower(B,.662),.106,alloy,brushed);
   trim(f,lower(pad(A,1.001),.54),lower(pad(B,1.001),.54),.045,warm,luminous);
   trim(far,A,B,.764,base,plain);
   const a=pad(A,inset),b=pad(B,inset);
   // Finish the exact non-rectangular footprint. The shared plaza immediately
   // outside both automatic doors still has its original stone paving.
   const h=.006,centre=[0,h,0],i=at(pad(a,.949),h),j=at(pad(b,.949),h);
   m.face(centre,i,j,centre,lining,oak);
   m.face(i,at(a,h),at(b,h),j,tint(0x855438,wood,.28),oak);
   f.face(at(i,.01),at(j,.01),at(pad(b,.952),.01),at(pad(a,.952),.01),brass,brushed);
   let cuts=[0,1];
   if(front)for(let x of [-3.6,3.6]){
     const u=(x-a[0])/(b[0]-a[0]);
     if(u>.00001&&u<.99999)cuts.push(u)
   }
   cuts.sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j++)wallSegment(midpoint(a,b,cuts[j-1]),midpoint(a,b,cuts[j]),front);
   // Fanned rafters project from the wall to the tips of the canopy.
   const ax=at(a,height(a[0],a[2])-.249);
   m.pole(ax,lower(A,.501),.121,alloy,brushed,5);
   const count=max(1,Math.ceil(abs(A[1]-B[1])/.48));
   for(let i=0;i<count;i++){
      const u=midpoint(A,B,i/count),v=midpoint(A,B,(i+1)/count);
      edge(u,v,.043,min(u[1],v[1])-.774,min(u[1],v[1])-.146)
   }
   f.pole(ax,lower(midpoint(A,B),.446),.048,wood,oak,5)
 }
 // An interlocking arch over the door. The crown picks up the terminal
 // colour and rise. Every branch has its own sloped collision profile.
 function strut(a,b,r,color,material,n=8){
   m.pole(a,b,r,color,material,n);
   const count=max(1,Math.ceil(hypot(b[0]-a[0],b[2]-a[2])/.719));
   for(let i=0;i<count;i++){
     let p=midpoint(a,b,i/count),q=midpoint(a,b,(i+1)/count);
     if(hypot(p[0]-q[0],p[2]-q[2])<.001)
       wall(a[0],a[2],r*2,r*2,min(p[1],q[1])-r,max(p[1],q[1])+r);
     else edge(p,q,r*2,min(p[1],q[1])-r,max(p[1],q[1])+r)
   }
 }
 function portal(s){
   const e=s*(shell(0,s)[2]*s*inset+1.627),curve=x=>5.724+.286*cos(.785*x)+.093*k;
   for(let side of [-1,1]){
     let x=4.22*side;
     const joint=[x,3.729,e];
     strut([x,0,e],joint,.212,pool,brushed,12);
     m.disc(x,.277,e,.361,.554,bronze,brushed,16);
     wall(x,e,.686,.686,0,.56);
     for(let t of [-1,1]){
       let tip=x+1.11*t;
       strut(joint,[tip,curve(tip)-.148,e+.326*s],.098,alloy,brushed)
     }
   }
   for(let j=0;j<16;j++){
     const a=-5.61+j*.70125,b=a+.70125;
     const x=[a,curve(a),e-2.05*s],u=[b,curve(b),e-2.05*s];
     const z=[a,curve(a),e+.883*s],v=[b,curve(b),e+.883*s];
     m.face(x,u,v,z,j%4===0?pool:roof,j%4===0?brushed:plain);
     m.face(lower(x,.178),lower(u,.178),lower(v,.178),lower(z,.178),ash,oak);
     trim(m,z,v,.187,brass,brushed);
     f.pole(lower(z,.201),lower(v,.201),.029,warm,luminous,6);
     f.pole(lower(x,.205),lower(z,.205),.038,alloy,brushed,6);
     wall((a+b)/2,e-.584*s,.705,2.941,min(x[1],u[1])-.221,max(x[1],u[1]),0,'slab')
   }
   {
     const h=4.947;
     m.panel(0,h,e+.449*s,4.52,1.081,.087,dark,brushed);
     wall(0,e+.449*s,4.52,.091,h-.55,h+.55);
     for(let t of [-1,1])m.panel(1.772*t,5.584,e+.451*s,.037,1.063,.037,brass,brushed);
     R8.plaque(group,0,h,e+.504*s,'浮 光 百 货','L U M E N    /    '+names[k],4.16,s>0?0:PI,{bg:'#153f41',rim:'#deb77d',ink:'#fff1d4'});
     R8.plaque(group,0,h,e+.397*s,s>0?'出 口    ·    主 街':'出 口    ·    后 庭',
       s>0?'M A I N    S T R E E T':'C O U R T Y A R D',4.12,s>0?PI:0,{bg:'#153f41',rim:'#deb77d',ink:'#fff1d4'})
   }
 }
 portal(1);portal(-1);
 // Six tree columns, bell plinths, three spreading upper branches apiece.
 for(let s of [-1,1])for(let j=-1;j<=1;j++){
   const x=(j?15.812:17.221)*s,z=9.108*j;
   const top=height(x,z);
   const split=min(top*.638,8.123);
   strut([x,.119,z],[x,split,z],.274,milk,plain,12);
   m.disc(x,.48,z,.504,.963,alloy,brushed,14);
   wall(x,z,1,1,0,.98);
   for(let u=0;u<10;u++){
     const a=u*TAU/10;
     f.panel(x+.271*cos(a),split*.5+.49,z+.271*sin(a),.041,split-.936,.041,brass,brushed)
   }
   for(let h of [-1,0,1]){
    const a=x-s*(h?2.36:-.65),b=z+h*2.18;
    const t=height(a,b);
    if(t>split+.19){
      strut([x,split,z],[a,t,b],.165,ash,oak,8);
      f.pole([x+.093*s,split+.069,z],[a+.05*s,t,b],.049,brass,brushed,6)
    }
   }
   far.pole([x,.1,z],[x,top,z],.325,base,plain,5)
 }
 // Two broad flights meet a gallery with a bowed balcony over the nave.
 const deck=4.94,back=-10.42,front=-4.34,stairX=12.206,width=2.724;
 const rail=(a,b,y)=>{
   band(m,a,b,y+.102,y+1.146,0xb2cbd3,softGlass);
   bar(m,a,b,y+.078,.156,.105,alloy,brushed);
   bar(f,a,b,y+1.174,.059,.072,brass,brushed);
   const n=Math.ceil(hypot(a[0]-b[0],a[2]-b[2])/2.31);
   for(let j=0;j<n;j++){
     const p=midpoint(a,b,j/n);
     f.panel(p[0],y+.623,p[2],.039,1.093,.047,alloy,brushed)
   }
   edge(a,b,.102,y-.031,y+1.198)
 };
 const balcony=ctx.skin(.351);
 for(let j=0;j<28;j++){
   const lip=x=>[x,deck,front+1.166*max(0,1-x*x/73)**2];
   const a=lip(j-14),b=lip(j-13),c=[b[0],deck,back],d=[a[0],deck,back];
   m.face(a,b,c,d,ash,oak);balcony(a,b,c,d);
   m.face(lower(a,.351),lower(d,.351),lower(c,.351),lower(b,.351),milk,plain);
   trim(m,a,b,.351,pool,brushed);trim(m,d,c,.351,ash,oak);
   trim(f,lower(a,.046),lower(b,.046),.037,brass,brushed);
   f.pole(lower(a,.362),lower(b,.362),.035,warm,luminous,6);
   if(j>=4&&j<24)rail(a,b,deck);
 }
 rail([-10,deck,front],[-stairX+width/2,deck,front],deck);
 rail([10,deck,front],[stairX-width/2,deck,front],deck);
 rail([-14,deck,back],[14,deck,back],deck);
 for(let s of [-1,1]){
   rail([14*s,deck,back],[14*s,deck,front],deck);
   trim(m,[14*s,deck,back],[14*s,deck,front],.351,ash,oak);
   const x=stairX*s,steps=26,d=.403,rise=deck/steps,foot=front+d*steps;
   for(let i=0;i<steps;i++){
     const z=foot-(i+.5)*d,y=rise*(i+1);
     const depth=min(y,.252);
     m.panel(x,y-depth/2,z,width,depth,d,ash,oak);
     f.panel(x,y-.063,z+.203,width-.04,.028,.017,alloy,brushed);
     f.panel(x,y-.107,z+.204,width-.221,.018,.017,warm,luminous);
     wall(x,z,width,d+.002,y-depth,y,0,'slab');
     // Walnut spandrels carry the upper landing and keep feet clear
     // of the taper where there is less than standing headroom.
     if(i>0)wall(x,z,width-.12,d+.004,0,y-.25);
     for(let dir of [-1,1]){
       const u=x+dir*(width/2-.029);
       wall(u,z,.067,d+.015,y-.073,y+1.143);
       if(i%3===0)f.panel(u,y+.491,z,.052,1.208,.052,alloy,brushed);
       f.panel(u+dir*.027,y*.5,z,.077,max(.082,y-.363),.052,wood,oak)
     }
   }
   for(let dir of [-1,1]){
     const u=x+dir*(width*.5-.029);
     const a=[u,0,foot],b=[u,deck,front];
     m.face(a,b,lower(b,deck),a,pool,brushed);
     m.face(a,lower(b,.009),lower(b,.308),a,milk,plain);
     trim(m,lower(a,-1.125),lower(b,-1.125),1.058,0xc1dadd,shadedGlass);
     f.pole(lower(a,-1.137),lower(b,-1.137),.051,brass,brushed,9);
   }
   m.panel(x,deck*.5-.143,front-.011,width-.061,deck-.294,.068,ash,oak);
   for(let z of [-9.68,-4.91])for(let t of [4.05,10.06]){
     const u=t*s;
     m.disc(u,2.293,z,.169,4.59,alloy,brushed,10);
     f.disc(u,.224,z,.255,.442,base,stone,14);
     wall(u,z,.443,.443,0,deck-.31);
     f.disc(u,4.448,z,.291,.218,wood,oak,14);
     f.disc(u,4.336,z,.299,.042,warm,luminous,14)
   }
   f.panel(s*7,4.523,-4.958,13.442,.078,.203,alloy,brushed);
   for(let j=0;j<6;j++)f.disc(s*(1.219+j*2.313),4.435,-4.96,.115,.112,warm,luminous,10)
 }
 // The sign cache is shared by all addresses. Six display families, the
 // café and the luggage desk keep the same names as the checkout records.
 const sales=[
  ['岛屿衣橱',['breeze','orchid','grove'],'ISLAND LINEN',0x315f78],
  ['花与信笺',['flowers','postcard','jam','shell'],'FLEURS & PAPIER',0x9e4854],
  ['海风户外',['sun','goggles','socks','lens'],'SURF & TRAIL',0x175b59],
  ['居家香氛',['lamp','tea','soap','towel'],'MAISON',0x945337],
  ['早安烘焙',['loaf','bun','bread'],'BOULANGERIE',0x81442e],
  ['果园小铺',['berry','juice','milk','water'],'FRESH PRESS',0x4b6435],
  ['云廊咖啡',['coffee','cake','meal'],'CAFÉ NUAGES',0x34544e],
  ['随行小物',['kit','sunscreen','water'],'BON VOYAGE',0x3d5278]
 ];
 const prints=Kite10.prints||(Kite10.prints=new Map());
 function ink(id,w,h,paint){
   if(!prints.has(id))prints.set(id,R8.signTexture(w,h,paint,'浮光 · '+id));
   return prints.get(id)
 }
 function print(tex,p,w,h,turn){
   const o=R8.printOn(group,tex,...p,w,h,turn);
   o.userData.signRange10=42*42;o.onBeforeRender=R8.signCache.read
 }
 function wordmark(n){
   const [name,,title,tone]=sales[n];
   return ink(name,640,116,(g,W,H)=>{
     g.fillStyle='#'+tone.toString(16).padStart(6,'0');g.fillRect(0,0,W,H);
     g.fillStyle='#fff8df';g.textAlign='center';
     g.font='500 49px "Songti SC","Noto Serif CJK SC",serif';
     g.fillText([...name].join('  '),320,61,444);
     g.font='500 21px Georgia,serif';g.fillStyle='#ffe5af';
     g.fillText([...title].join(' '),320,98,470);
     g.strokeStyle='#eaca94';g.lineWidth=2;
     for(const j of [-1,1]){
       g.beginPath();g.moveTo(320+j*298,58);g.lineTo(320+j*196,58);g.stroke();
       g.beginPath();g.arc(320+j*184,58,4,0,TAU);g.fill()
     }
   })
 }
 // Street-facing windows have a return toward the entrance axis. Print
 // each programme once even when a different district reuses the case.
 function guide(side){
   const n=side>0?1:0,stops=n?[1,3,5,7]:[0,2,4,6];
   return ink(n?'花廊':'衣廊',336,712,(g,W,H)=>{
     const title=n?'花与果园':'岛屿假日';
     g.fillStyle=n?'#65453d':'#183e43';g.fillRect(0,0,W,H);
     g.fillStyle='#f3d3a4';g.textAlign='left';
     g.font='normal 23px Georgia,serif';g.fillText('L U M E N',32,57);
     g.font='500 46px "Songti SC",serif';g.fillStyle='#fff5dd';g.fillText(title,30,119,280);
     g.fillStyle='#dfa574';g.fillRect(32,152,W-64,2);
     for(let i=0;i<4;i++){
       const y=225+i*102,t=sales[stops[i]];
       g.fillStyle='#ffc68f';g.font='28px Georgia,serif';g.fillText(i<3?'1F':'2F',31,y);
       g.font='500 33px "PingFang SC",sans-serif';g.fillStyle='#fff1ce';g.fillText(t[0],98,y,213);
       g.font='18px Georgia,serif';g.fillStyle='#f3d1aa';g.fillText(t[2],98,y+30,210)
     }
     g.fillStyle='#dfa574';g.fillRect(32,607,W-64,2);
     g.fillStyle='#ffe6bc';g.font='26px "PingFang SC",sans-serif';g.fillText('2F    中庭取景廊',32,667,268)
   })
 }
 // A pair of hand-drawn textile prints. Each vein tracks its leaf's
 // centreline. An inlet runs behind the blossoms and out to the headland.
 function textile(flower){
   return ink(flower?'芙蓉':'海湾',400,760,(g,W,H)=>{
     const grad=(y,h,a,b)=>{const p=g.createLinearGradient(0,y,0,h);p.addColorStop(0,a);p.addColorStop(1,b);return p};
     g.fillStyle=grad(0,420,flower?'#efb8a0':'#88c7c5','#ffebba');g.fillRect(0,0,W,H);
     const seed=flower?92:305;
     g.fillStyle='#fff2cf';g.beginPath();g.arc(seed,218,78,0,TAU);g.fill();
     g.fillStyle=grad(332,H,'#88cdc4','#196575');g.fillRect(0,332,W,H);
     for(let j=0;j<3;j++){
       g.fillStyle=['#95b3a6','#538d83','#226467'][j];
       g.beginPath();g.moveTo(W,337+36*j);
       g.bezierCurveTo(337,238+24*j,232,276+43*j,36+j*103,337+37*j);
       g.lineTo(W,339+39*j);g.fill()
     }
     g.fillStyle='#fff4c788';
     for(let j=0;j<76;j++){
       const t=j*.013;g.fillRect(seed-25+sin(j*17)*53*t,338+201*t,12+36*hash(j,167),1+2*t)
     }
     function leaf(x,y,a,l,w,c){
       g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();
       g.moveTo(0,0);g.bezierCurveTo(-w,-l*.32,-w*.28,-l*.81,0,-l);
       g.bezierCurveTo(w*.81,-l*.57,w*.87,-l*.25,0,0);g.fill();
       g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w*.094,-l*.46,0,-l*.93);
       for(let j=1;j<10;j++){
         const t=j/12;g.moveTo(w*.061,-t*l);
         g.quadraticCurveTo(w*.19,-t*l-5,w*.41*sin(PI*(t+.12)),-t*l-l*.107)
       }
       g.strokeStyle='#fff7c759';g.lineWidth=1.3;g.stroke();g.restore()
     }
     for(let i=0;i<19;i++){
       const j=i%2?1:-1;
       leaf(200+j*224,771-243*hash(91,i),-j*(.24+1.43*hash(i,28)),124+254*hash(i,86),35+60*hash(i,6),
          ['#246558','#347e67','#143f45','#609460','#1a534f'][i%5])
     }
     if(flower)for(const [x,y,r] of [[128,482,111],[265,626,136],[364,420,73]]){
       g.save();g.translate(x,y);g.scale(r/100,r/100);
       for(let i=0;i<6;i++){
         g.rotate(PI/3+.044);
         g.fillStyle=grad(-106,0,i%2?'#fff0c1':'#ffce9c','#c72f4a');
         g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-67,-43,-48,-112,-1,-99);
         g.bezierCurveTo(50,-130,63,-72,0,0);g.fill();
         g.strokeStyle='#ffd07f';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-16,-39,10,-65);g.stroke()
       }
       for(let i=0;i<22;i++){
         g.fillStyle=i%2?'#ffd76b':'#fff4b4';g.beginPath();g.arc(4+i*.83+cos(i*2.4)*9,-i*2.56+sin(i*2.4)*6,2.7,0,TAU);g.fill()
       }
       g.restore()
     }else{
       g.strokeStyle='#244c54';g.lineWidth=3;
       for(const [x,y,u] of [[69,181,28],[169,233,21],[114,262,17]]){
         g.beginPath();g.moveTo(x-u,y-8);g.quadraticCurveTo(x-6,y-10,x,y);
         g.quadraticCurveTo(x+10,y-14,x+u,y-14);g.stroke()
       }
       for(let j=0;j<13;j++)leaf(366,105,-2.25+j*.183,196+29*sin(j*2),19,j%2?'#165048':'#35735b')
     }
   })
 }
 // Local +V faces the customer. No part of a booth spans the stair
 // opening. A walk-through service aisle runs between two separate cases.
 function boutique(n,x,y,z,a){
   const [name,goods,,tone]=sales[n],fashion=n===0,food=n===4||n===5||n===6;
   const c=cos(a),s=sin(a),w=fashion?5.26:5.04,H=[3.02,2.78,2.82,2.91,2.79,2.88,2.72,2.8][n];
   const P=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u];
   const part=(batch,u,h,v,W,L,D,col,t=plain,r=0)=>{
     batch.panel(...P(u,h,v),W,L,D,col,t,r,[0,a,0])
   };
   const B=(...args)=>part(f,...args);
   const rod=(u,h,v,l,q,b,r,col,t=brushed,segments=7)=>f.pole(P(u,h,v),P(l,q,b),r,col,t,segments);
   const disk=(u,h,v,r,d,col,t=plain,N=12)=>f.disc(...P(u,h,v),r,d,col,t,N);
   const hit=(u,v,W,D,lo,hi)=>{
     const p=P(u,0,v);wall(p[0],p[2],W,D,y+lo,y+hi,a)
   };
   // Radius only in plan. Four short sweeps replace a fully tessellated
   // bevel, and the front kick can be read from below the balcony.
   function radius(u,h,v,W,D,r,L,col,t,batch=f){
     const R=[];
     for(let q=0;q<4;q++)for(let i=0;i<=4;i++){
       const a=PI*.5*(q+i/4);
       R.push(P(u+(q===0||q===3?1:-1)*(W*.5-r)+r*cos(a),h,v+(q<2?1:-1)*(D*.5-r)+r*sin(a)))
     }
     const mid=P(u,h,v);
     edges(R,(p,q)=>{
       batch.face(mid,q,p,mid,col,t);trim(batch,p,q,L,col,t)
     })
   }
   const top=fashion?.55:n===1?.812:n===2?.924:n===3?.893:food?.865:.91;
   const grain=[ash,0xe9b6a2,lagoon,0xf3c6a2,0xce8951,0xabc588,0x709e8d,0xa0bcd1][n];
   const timber=fashion||n===4||n===6;
   const fabric=n===1||n===3||n===7;
   part(m,0,.061,0,w-.38,.122,.864,dark,brushed);
   radius(0,top-.069,0,w-.106,.991,.212,top-.187,timber?ash:grain,timber?oak:plain,m);
   radius(0,top-.052,0,w-.037,1.056,.221,.028,brass,brushed);
   radius(0,top,0,w,1.08,.232,.052,milk,plain);
   hit(0,0,w,1.08,0,top);
   B(0,.133,.502,w-.571,.028,.023,warm,luminous);
   if(n===1||n===5||n===7){
     const span=(w-.62)/4;
     for(let j=0;j<4;j++){
       const u=(j-1.5)*span;
       B(u,(top+.043)*.5,.498,span-.021,top-.267,.023,tint(grain,milk,.19),fabric?wool:oak);
       B(u,(top+.043)*.5,.515,span-.07,top-.316,.016,grain,plain);
       B(u,top-.185,.54,.242,.016,.041,bronze,brushed)
     }
   }else for(let j=-20;j<=20;j++)
     B(j*(w-.619)/40,(top+.08)*.5,.503,.054,top-.25,.029,j%10===0?brass:timber?wood:grain,j%10===0?brushed:timber?oak:plain);
   B(0,top-.107,.503,w-.551,.021,.029,warm,luminous);
   // Low plinths or three garment stands with a clear sight
   // line to the wrapping surface. All price cards rest on their own plinths.
   const row=[];
   const samples=fashion?[-1.91,-.694,1.79]:goods.length===3?[-1.603,-.296,1.575]:[-1.759,-.582,.586,1.756];
   goods.forEach((key,j)=>{
     const u=samples[j],d=fashion?0:food?.048:j%2?.034:.095,W=fashion?1.151:goods.length===3?1.11:1.03;
     const h=top+d;
     if(d)radius(u+(j===0?.009:0),h,0,W,.891,.095,d,n===5||n===4?ash:tint(grain,milk,.53),n===5||n===4?oak:plain);
     row.push({key,x:u,y:h,z:-.053,scale:fashion?1:n===5?1.12:1.07,turn:0,tagZ:.36,shelf:0,room:W*.46,packDepth:-.067})
   });
   // Folded gussets, two silk cord handles and a brass eyelet on each side.
   function bag(u,h,v,t,body){
     const pt=(i,d,z)=>P(u+i*t,h+d*t,v+z*t);
     for(let j of [-1,1]){
       const A=pt(-.196,0,.081*j),D=pt(.196,0,.081*j);
       const B=pt(-.207,.312,.094*j),C=pt(.207,.312,.094*j);
       f.face(A,B,C,D,body,wool);
       f.face(pt(-.207,.311,.094*j),pt(.207,.311,.094*j),pt(.207,.288,.093*j),pt(-.207,.288,.093*j),brass,brushed);
       for(let l of [-1,1])
         f.face(pt(.196*j,0,.081*l),pt(.207*j,.312,.094*l),pt(.154*j,.31,0),pt(.196*j,0,0),tint(body,bronze,.27),wool);
       for(let l=0;l<7;l++){
         const c=l=>pt(.101*cos(l*PI/7),.292+.154*sin(l*PI/7),.097*j);
         f.pole(c(l),c(l+1),.006*t,lining,plain,4)
       }
       f.face(pt(-.049,.107,.095*j),pt(.049,.107,.095*j),pt(.049,.164,.095*j),pt(-.049,.164,.095*j),milk,plain)
     }
   }
   if(fashion){
     radius(.48,.924,0,1.041,1.038,.11,.374,tone,brushed);
     radius(.48,.961,0,1.073,1.063,.12,.037,ash,oak);
     hit(.48,0,1.06,1.06,top,.96);
     bag(.177,.961,.033,.873,0x337c7b)
   }
   // The back panels are freestanding, with one open end at *both*
   // extremities. The waist-high stock drawer faces the clerk.
   const width=w-.132,back=-2.513,shelf=-2.195;
   part(m,0,(H-.126)/2,back,width,H-.126,.124,fabric?tint(grain,milk,.56):timber?0xe9bd8c:tint(grain,milk,.53),timber?oak:plain);
   part(m,0,.452,-2.197,width-.066,.903,.507,timber?wood:tone,timber?oak:plain);
   B(0,.911,shelf,width,.044,.563,ash,oak);
   for(let i=0;i<6;i++){
     const u=(i-2.5)*(width-.133)/6;
     B(u,.467,-1.932,(width-.18)/6,.777,.026,timber?ash:grain,timber?oak:plain);
     B(u,.728,-1.888,.22,.029,.052,brass,brushed)
   }
   hit(0,back,width,.124,0,H);
   hit(0,shelf,width,.608,0,.933);
   hit(0,-2.349,2.86,.171,H-.632,H-.085);
   const cap=H-.081;
   part(m,0,cap,-2.254,w,.155,.808,tone,brushed);
   hit(0,-2.254,w,.808,H-.163,H);
   B(0,H-.168,-1.888,w-.08,.021,.017,warm,luminous);
   for(let j of [-1,1]){
     const u=j*(width/2-.026);
     B(u,cap*.5,-2.202,.074,cap,.711,tone,brushed);
     B(u,cap*.5,-1.838,.045,cap,.027,brass,brushed);
     B(u-j*.048,1.588,-1.927,.021,1.287,.026,warm,luminous);
     hit(u,-2.209,.099,.754,0,H);
     // Short blind side returns conceal the stock edges from the stairs.
     for(let l=0;l<5;l++)B(u-j*(.11+l*.086),H/2,-2.604,.039,H-.25,.046,ash,oak)
   }
   B(0,H-.358,-2.349,2.86,.543,.169,bronze,brushed);
   print(wordmark(n),P(0,H-.358,-2.253),2.79,2.79*116/640,a);
   for(let j of [-1,1]){
     B(j*1.927,H-.361,-2.433,.817,.021,.016,bronze,brushed);
     B(j*1.944,H-.411,-2.433,.71,.014,.016,bronze,brushed)
   }
   // Simple back lighting on the reverse face is visible from the side
   // aisles. The shallow face avoids a second high fascia over the clerk.
   B(0,H-.183,-2.604,width-.064,.038,.037,warm,luminous);
   for(let j=-6;j<=6;j++)B(j*.277,H*.466,-2.586,.154,H-.361,.024,j%2?grain:ash,oak);
   // Back stock and the display windows use duplicate entries of the same
   // SKU. Shopfront deduplicates the checkout list by key. No new prices.
   function stock(key,u,h,v,scale=.89,head=H-.642,turn=0){
     row.push({key,x:u,y:h,z:v,scale,shelf:1,head,turn,label:false,pack:false})
   }
   function ledge(u,h,W){
     hit(u,shelf,W,.589,h-.06,h);
     B(u,h-.023,shelf,W,.046,.569,ash,oak);
     B(u,h-.031,shelf+.281,W,.032,.022,brass,brushed);
     B(u,h-.052,shelf+.242,W-.057,.015,.033,warm,luminous);
     for(let j of [-1,1])B(u+j*(W/2-.113),h-.12,-2.417,.03,.212,.087,bronze,brushed)
   }
   // Intermediate rails stay outside the central wrapping / service bay.
   const board=(u,H,h,col,flip)=>{
     const pt=(t,s,v)=>P(u+.089*t*flip+s*.221*Math.pow(max(0,sin(PI*t)),.56),h+t*H,-2.239+v);
     for(let i=0;i<12;i++){
       const r=i/12,q=(i+1)/12;
       for(let j of [-1,1]){
         f.face(pt(r,0,.091),pt(q,0,.091),pt(q,j,.047),pt(r,j,.047),i===3||i===4?milk:col,plain);
         f.face(pt(r,j,.047),pt(q,j,.047),pt(q,j,-.019),pt(r,j,-.019),bronze,brushed)
       }
     }
     rod(u,h+.02,-2.145,u+flip*.089,h+H-.012,-2.145,.008,brass)
   };
   const scent=(u,h,v,r,col)=>{
     disk(u,h+.106,v,r,.212,col);
     disk(u,h+.229,v,r*.498,.059,brass,brushed,8);
     disk(u,h+.124,v,r+.002,.081,milk);
     for(let j=-2;j<=2;j++)
       rod(u,h+.239,v,u+j*.063,h+.55-.031*abs(j),v+.035*sin(j),.006,dark,oak,4)
   };
   if(fashion){
     // Folded ivory drapery, open brass clothes rails and full-size samples.
     for(let j=-32;j<32;j++){
       const a=t=>P(t*.073,.932,-2.423+.035*(t&1));
       f.face(a(j),a(j+1),at(a(j+1),y+2.367),at(a(j),y+2.367),j%2?lining:milk,wool)
     }
     for(let j of [-1,1]){
       const u=j*1.67;
       stock(j<0?'grove':'breeze',u,.933,shelf,1);
       ledge(u,2.178,1.23);
       for(let l of [-1,1])rod(u+l*.568,.93,shelf,u+l*.568,2.162,shelf,.018,brass)
     }
   }else if(n===1){
     for(let j of [-1,1]){
       ledge(j*1.801,1.599,1.056);
       stock('flowers',j*1.779,1.599,shelf,.94);
       stock(j<0?'jam':'postcard',j*1.78,.933,shelf,.984,1.538);
       bloom(P(j*.954,.933,shelf),j<0?.84:.675,j<0?1:0)
     }
   }else if(n===2){
     for(let j of [-1,1])board(-1.729+j*.264,1.231,.933,j<0?0xe68c56:lagoon,j);
     B(1.773,1.547,-2.434,1.197,1.206,.027,0x38665e,brushed);
     B(-1.73,1.238,-2.087,1.164,.026,.042,bronze,brushed);
     hit(-1.73,-2.239,1.164,.351,.933,2.184);
     ledge(1.749,1.569,1.223);
     stock('goggles',1.751,1.569,shelf,.864);stock('lens',1.784,.933,shelf,.93,1.502)
   }else if(n===3){
     for(let j of [-1,1]){
       ledge(j*1.671,1.571,1.38);
       stock(j<0?'towel':'lamp',j*1.642,1.571,shelf,.918);
       stock(j<0?'soap':'tea',j*1.725,.933,shelf,.974,1.493);
       for(let i=0;i<2;i++)scent(j*(.851+.27*i),.933,shelf,.098,i?0xc88038:0x8c4c33)
     }
   }else if(n===4){
     for(let j of [-1,1]){
       ledge(j*1.576,1.481,1.583);ledge(j*1.576,1.953,1.583);
       for(let t of [-1,1]){
         stock(t<0?'loaf':'bun',j*1.576+t*.379,1.481,shelf,.965,1.871);
         stock(t<0?'bread':'loaf',j*1.576+t*.379,.933,shelf,1.015,1.419)
       }
       for(let k=0;k<3;k++){
         const u=j*(.923+k*.631);
         B(u,2.006,-2.156,.037,.122,.488,wood,oak);
         if(k<2)stock('loaf',u+j*.313,1.953,shelf,.884,2.116)
       }
     }
     breadBasket(P(-.273,.933,shelf),a);
     bag(.706,top,-.127,1.021,0xa66c3d);
     B(0,1.12,.498,w-.359,.478,.018,0xc1e4dc,softGlass);
     B(0,1.364,.498,w-.348,.019,.021,brass,brushed);
     hit(0,.498,w-.348,.035,top,1.375);
     for(let j of [-1,1])B(j*(w*.5-.188),1.122,.498,.024,.476,.031,bronze,brushed)
   }else if(n===5){
     for(let j of [-1,1]){
       ledge(j*1.662,1.541,1.44);
       for(let t=-1;t<=1;t++)stock(j<0?'juice':'milk',j*1.66+t*.409,1.541,shelf,1.048);
       stock('berry',j*1.67,.933,shelf,1.192,1.461);
       B(j*1.667,.979,-1.934,1.402,.103,.025,ash,oak);
       for(let k=0;k<4;k++){
         const u=j*(.436+(k%2)*.278),v=shelf+(.094-k*.061),h=.933+(k>=2?.161:0);
         f.bulb(...P(u,h+.102,v),.104,.105,.104,k===2?0xc14321:0xf8a635,plain);
         const A=P(u,h+.208,v),D=P(u+.121,h+.246,v-.036);
         f.face(A,P(u+.036,h+.23,v-.046),D,P(u+.056,h+.232,v+.025),0x52743c,plain)
       }
     }
   }else if(n===6){
     for(let j of [-1,1]){
       ledge(j*1.594,1.511,1.441);
       stock(j<0?'cake':'coffee',j*1.76,1.511,shelf,.99);
       stock(j<0?'coffee':'meal',j*1.51,.933,shelf,.972,1.431);
       for(let l=0;l<3;l++){
         const u=j*(.394+l*.234);
         for(let r=0;r<4-l;r++){
           const h=.933+r*.071;
           disk(u,h+.06,shelf,.081,.116,milk,plain,10);
           disk(u,h+.119,shelf,.083,.011,tone,brushed,10);
           disk(u,h+.126,shelf,.071,.004,0x78543e,plain,10)
         }
       }
     }
     // Hand-brew service on a wood tray. The dripper drains into the
     // handled server. The fluted paper cone is visible from above.
     B(.65,top+.021,-.071,.502,.042,.467,ash,oak);
     const pot=(r,h)=>ring(14,a=>P(.65+r*cos(a),top+h,-.071+r*sin(a)));
     const profile=[[.083,.046],[.131,.087],[.092,.242],[.081,.265],[.141,.278],[.038,.297],[.149,.485],[.128,.488],[.027,.301]];
     for(let j=1;j<profile.length;j++){
       const A=pot(...profile[j-1]),B=pot(...profile[j]);
       edges(A,(a,b,i)=>f.face(a,b,B[(i+1)%14],B[i],j<4?0x9baeb0:j<6?bronze:j===6&&i%2?0xeadfcb:milk,j<4?shadedGlass:plain))
     }
     disk(.65,top+.118,-.071,.103,.111,0x713e23,plain,14);
     rod(.741,top+.233,-.071,.813,top+.213,-.071,.014,dark);
     rod(.813,top+.213,-.071,.836,top+.093,-.071,.014,dark);
     rod(.836,top+.093,-.071,.757,top+.083,-.071,.014,dark)
   }else{
     for(let j of [-1,1]){
       ledge(j*1.645,1.619,1.482);
       stock(j<0?'sunscreen':'kit',j*1.53,1.619,shelf,.91);
       for(let i=0;i<2;i++){
         const u=j*(1.134+i*.645),col=i?tone:0xb46442;
         B(u,1.197,shelf,.487,.449,.263,col,wool,.044);
         B(u,1.197,shelf+.135,.41,.341,.023,tint(col,milk,.17),wool);
         for(let t of [-1,1]){
           B(u+t*.151,1.195,shelf+.155,.024,.438,.021,wood,oak);
           disk(u+t*.179,.958,shelf,.041,.056,dark,brushed,7);
           B(u+t*.083,1.463,shelf,.018,.092,.039,brass,brushed)
         }
         B(u,1.514,shelf,.193,.031,.046,dark,wool)
       }
     }
   }
   if(n<=1)windowBay(n?1:-1,stock);
   const buy=ctx.counter(name,x,y,z,a,row);
   const A=P(0,0,1.933);
   ctx.action(A[0],y,A[2],2.376,'挑选 · '+name,buy)
 }
 // Flared pot, branching stems and hand-folded petals. The folds cast
 // alternating shadows even in the diffuse daylight underneath a canopy.
 function bloom([x,y,z],size,kind){
   const p=(u,h,v)=>[x+u*size,y+h*size,z+v*size];
   const around=(h,r)=>ring(12,a=>p(cos(a)*r,h,sin(a)*r));
   let low=around(0,.095);
   for(const [h,r,c] of [[.044,.113,bronze],[.286,.154,kind?0x569988:0xf0c390],[.301,.159,brass]]){
     const next=around(h,r);edges(low,(a,b,j)=>f.face(a,b,next[(j+1)%12],next[j],c,brushed));low=next
   }
   f.disc(...p(0,.294,0),.149*size,.011*size,dark,plain,10);
   for(let i=0;i<7;i++){
     const a=i*2.4+kind,R=i===0?0:.157+.063*sin(i*1.29);
     const u=cos(a)*R,h=.963-.074*i+.089*sin(i*1.81),v=sin(a)*R;
     f.pole(p(u*.26,.3,v*.26),p(u,h,v),.007*size,0x3a7851,plain,4);
     const t=p(u*.477,.31+.288*(h-.3),v*.477),tip=p(u+.161*cos(a),h*.83,v+.161*sin(a));
     const leaf=j=>p(u+.051*j*sin(a),h*.653,v-.046*j*cos(a));
     f.face(t,leaf(1),tip,leaf(-1),i%2?0x438358:0x889c42,plain);
     for(let j=0;j<6;j++){
       const angle=a+j*TAU/6;
       const petal=(w,t,y)=>p(u+cos(angle)*t+sin(angle)*w,h+y,v+sin(angle)*t-cos(angle)*w);
       const A=petal(0,.021,-.014),B=petal(.052,.084,.073),C=petal(0,.129,.091),D=petal(-.053,.082,.072);
       f.face(A,B,C,D,[0xe35b57,0xffb490,0xffede2,0xf19167,0xffeedf][(i+kind*2)%5],plain)
     }
     f.disc(...p(u,h+.019,v),.027*size,.052*size,0xf6ba43,plain,6)
   }
 }
 function breadBasket([x,y,z],a){
   const p=(u,h,v)=>[x+cos(a)*u+sin(a)*v,y+h,z-sin(a)*u+cos(a)*v];
   for(let i=0;i<4;i++){
     f.disc(...p(0,.034+.061*i,0),.201+i*.013,.066,i%2?0xa36434:0xc38b54,oak,12)
   }
   for(let i=-2;i<=2;i++){
     const end=i*.151,h=.761+.117*cos(i*2.4),t=i*.237;
     const pt=(q,r=0)=>p(i*.059+end*q,.185+q*(h-.185),.078*sin(i*2)+r);
     f.pole(pt(0),pt(1),.067,0xd08233,plain,9);
     f.bulb(...pt(1),.066,.089,.065,0xe09840,plain,[0,a,-t]);
     for(let j=0;j<3;j++)f.panel(...pt(.4+j*.221,.065),.081,.024,.009,0xffd38a,plain,0,[0,a,.47+t])
   }
 }
 // A viewing bay sits one full aisle away from the counter, on the
 // inside of the front glazing. Give the low plinth a continuous curved end
 // and run the fine bronze framing behind, not through, the garments.
 function windowBay(side,stock){
   const X=side*7.886,Z=13.226,up=side<0;
   const pos=(u,h,d)=>[X+u*side,h,Z+d];
   const box=(u,h,d,w,H,D,col,t=plain)=>f.panel(...pos(u,h,d),w,H,D,col,t);
   const goods=(u,h,key,scale)=>{
     const [x,,z]=pos(u,h,-.142);
     stock(key,side*(z-7.274),h,-side*(x-7.551*side),scale,3.12,PI+side*PI/2)
   };
   m.panel(X,.192,Z,4.877,.384,1.045,ash,oak);
   box(0,.422,0,4.943,.076,1.113,milk);
   box(0,.089,-.523,4.763,.021,.027,warm,luminous);
   wall(X,Z,4.944,1.107,0,.46);
   for(const j of [-1,1]){
     box(j*2.36,1.802,.377,.057,2.786,.057,brass,brushed);
     wall(X+j*2.36*side,Z+.377,.062,.067,.454,3.214);
     box(0,3.186,.194+j*.201,4.774,.048,.044,bronze,brushed);
     box(j*2.359,3.186,.194,.048,.048,.492,bronze,brushed)
   }
   box(0,3.162,-.01,4.716,.018,.019,warm,luminous);
   wall(X,Z+.192,4.808,.5,3.139,3.218);
   const u=-1.582;
   box(u,1.813,.04,1.435,2.732,.106,bronze,brushed);
   print(textile(!up),pos(u,1.813,-.022),1.387,2.635,PI);
   print(textile(up),pos(u,1.813,.103),1.387,2.635,0);
   wall(X+side*u,Z+.04,1.437,.113,.46,3.184);
   box(-2.373,1.81,0,.078,2.738,1.082,bronze,brushed);
   print(guide(side),pos(-2.418,1.881,0),1.023,2.169,-side*PI/2);
   wall(X-2.373*side,Z,.086,2*.54,.46,3.201);
   const stem=X-side*3.029,vaseZ=Z-.644;
   f.disc(stem,.354,vaseZ,.407,.695,lagoon,brushed,18);
   f.disc(stem,.708,vaseZ,.422,.048,brass,brushed,18);
   f.disc(stem,.728,vaseZ,.375,.024,0x553526,plain,16);
   wall(stem,vaseZ,.788,.792,0,.751);
   planting(stem,.743,vaseZ,.497,.52,17);
   for(let i of [-1,1])bloom([stem,.741,vaseZ+.19*i],.537+.081*i,i===1?1:0);
   for(let j=0;j<3;j++){
     const u=-.316+j*1.052,h=(up?[.702,.968,.592]:[.804,.564,1.121])[j];
     f.disc(...pos(u,h-.026,-.107),.461,.052,brass,brushed,20);
     f.disc(...pos(u,(h+.408)/2,-.107),.427,h-.512,j===1?lagoon:lining,j===1?brushed:oak,20);
     if(up)goods(u,h,['orchid','breeze','grove'][j],.939);
     else{
       goods(u,h,['flowers','postcard','flowers'][j],j===1?1.224:1.27);
       if(j!==1)bloom(pos(u+.409,h,.067),.649,j%3===0?1:0)
     }
     wall(X+u*side,Z-.107,.895,.918,.45,h)
   }
   // Graduated wood fins frame the back of the glazing.
   for(let j=0;j<14;j++){
     const u=-.751+j*.221;
     box(u,1.194+.281*sin(j*.611+k),.374,.031,1.458+.562*sin(j*.611+k),.035,ash,oak)
   }
 }
 for(let sign of [-1,1]){
   const side=sign===1?1:0;
   boutique(side,7.551*sign,0,7.274,-sign*PI/2);
   boutique(2+side,7.551*sign,0,.128,-sign*PI/2);
   boutique(4+side,7.11*sign,0,-8.149,0);
   boutique(6+side,6.735*sign,deck,-7.561,0)
 }
 // Woven aisle runners and a rippled brass inlay lie just above the light
 // wood. The circular garden preserves the direct line through both doors.
 const cz=1.075,cy=8.18;
 const count=[8,9,6,9,8,12,10,8][k];
 function circle(x,y,z,r,a){return [x+r*sin(a),y,z+r*cos(a)]}
 function annulus(x,y,z,r,w,c,t,n=64){
   for(let i=0;i<n;i++){
     const a=TAU*i/n,b=TAU*(i+1)/n;
     f.face(circle(x,y,z,r,a),circle(x,y,z,r,b),circle(x,y,z,r-w,b),circle(x,y,z,r-w,a),c,t)
   }
 }
 function runner(x,z,w,d,col,y=.013,mat=wool){
   const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
   f.face([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],col,mat)
 }
 for(const j of [-1,1]){
   runner(7.474*j,3.987,5.165,13.8,lagoon);
   runner(7.474*j,7.256,4.998,7.092,tint(lagoon,milk,.534),.016);
   runner(7.474*j,.388,4.998,6.426,tint(lagoon,milk,.396),.016);
   runner(7.14*j,-8.277,5.584,5.236,tint(wood,0xb97854,.573),.014,oak);
   runner(7.14*j,-5.732,5.584,.052,brass,.018,brushed);
   for(let t of [-1,1]){
     runner((7.48+2.26*t)*j,3.941,.034,13.128,lining,.023);
     runner((7.48+2.331*t)*j,3.941,.012,13.128,milk,.023)
   }
   for(let l=0;l<5;l++)runner(4.604*j,18.967+l*.603,2.294,.032,bronze,.019,brushed)
 }
 for(let dir of [-1,1]){
   const end=abs(shell(0,dir)[2])*inset-1.257,z0=cz+dir*3.25;
   const L=end-dir*z0,Z=(dir*end+z0)*.5;
   runner(0,Z,4.461,L,tint(0xe7eecb,lagoon,.139),.012,plain);
   for(const j of [-1,1]){
     runner(j*2.23,Z,.106,L,tint(lagoon,pool,.395),.016,brushed);
     runner(j*2.34,Z,.023,L,brass,.016,brushed)
   }
   runner(0,dir*(end-.69),5.994,1.314,pool,.019);
   for(let l=-14;l<=14;l++)runner(l*.194,dir*(end-.69),.024,1.254,lagoon,.021)
 }
 annulus(0,.024,cz,4.24,4.24,milk,plain);
 annulus(0,.027,cz,4.312,.072,brass,brushed);
 annulus(0,.029,cz,4.185,.383,lagoon,brushed);
 annulus(0,.03,cz,3.686,.056,brass,brushed);
 for(let j=0;j<count;j++){
   const a=TAU*j/count;
   for(let i=0;i<10;i++){
     const p=(t,b)=>circle(0,.031,cz,.419+3.128*t,a+.41*t+b*sin(PI*t)*2.29/count);
     for(const b of [-1,1])f.face(p(i*.1,b),p(i*.1,0),p((i+1)*.1,0),p((i+1)*.1,b),b<0?tint(0xfbc980,milk,.34):lining,plain)
   }
 }
 // Crescent banquettes frame the nave without occupying the direct walk.
 // A continuous tapered midrib and drooping pairs of leaflets give the
 // dwarf palms their silhouette at the foot of the glass rotor.
 function fanPalm(x,y,z,h,lean,spin){
   const A=[x,y,z],B=[x+lean*.31,y+h*.55,z-.119],C=[x+lean,y+h,z-.17];
   f.pole(A,B,.067,0x9b6741,oak,8);f.pole(B,C,.054,0xa37c4d,oak,8);
   for(let j=0;j<11;j++){
     const p=j<6?midpoint(A,B,j/6):midpoint(B,C,(j-6)/5);
     f.disc(...p,j<6?.07:.058,.019,0xcd9a63,oak,7)
   }
   for(let i=0;i<12;i++){
     const a=spin+i*2.4,dx=cos(a),dz=sin(a),r=(h<1.5?.477:1)*(1.037+.471*hash(i,35))*(i<8?1:.627);
     const H=i<8?.671+.195*sin(i*5.04):1.075+.22*cos(i),droop=i<8?1.34:.704;
     const q=(t,s=0)=>{
       const width=s*.291*Math.pow(max(0,sin(PI*t)),.64);
       const l=r*t+abs(width)*.417;
       return [C[0]+dx*l-dz*width,C[1]+t*(H*1.36-droop*t)-abs(width)*.64,C[2]+dz*l+dx*width]
     };
     const c=[0x477557,0x578b4c,0x307154,0x849b4a,0x387956][(i+k)%5];
     for(let j=0;j<8;j++){
       const t=j/8,u=(j+1)/8;
       f.face(q(t,-.061),q(t,.061),q(u,.061),q(u,-.061),0x779344,plain);
       for(let s of [-1,1])f.face(q(t),q(u-.02),q(min(1,u+.039),s*.885),q(t+.067,s),s===1?c:tint(c,0x275343,.213),plain)
     }
   }
 }
 function crescent(j){
   const X=j*2.054,Z=cz+.507,r=.551;
   const pos=(a,rad,h)=>[X+rad*cos(a)*j,h,Z+rad*sin(a)];
   const from=-1.615,to=1.615;
   m.disc(X,.417,Z,r,.783,ash,oak,24);
   wall(X,Z,1.055,1.055,0,.854);
   f.disc(X,.806,Z,r+.021,.069,brass,brushed,24);
   f.disc(X,.848,Z,r-.041,.038,0x614237,plain,24);
   for(let i=0;i<24;i++){
      const [x,,z]=pos(i*TAU/24,r,.452);
      f.panel(x,.442,z,.028,.663,.028,wood,oak)
   }
   for(let i=0;i<24;i++){
     const a=mix(from,to,i/24),b=mix(from,to,(i+1)/24);
     const shell=(r,R,h,H,col,mat)=>{
       const u=pos(a,R,H),v=pos(b,R,H),p=pos(a,r,H),q=pos(b,r,H);
       f.face(p,q,v,u,col,mat);trim(f,u,v,H-h,col,mat);
       for(const [A,B,show] of [[u,p,!i],[v,q,i===23]])if(show)trim(f,A,B,H-h,col,mat)
     };
     const col=i<8?0xc78061:i<16?lagoon:0x4e8281;
     shell(.54,1.035,.035,.357,bronze,brushed);
     shell(.536,1.104,.358,.531,col,wool);
     shell(1.084,1.112,.465,.482,lining,wool);
     shell(1.023,1.045,.105,.123,warm,luminous)
   }
   for(let i=0;i<6;i++){
     const a=mix(from,to,(i+.5)/6),[x,,z]=pos(a,.805,0);
     wall(x,z,.603,.575,0,.532,-a*j,'seat')
   }
   for(let l=0;l<5;l++){
     const a=TAU*l/5;
     planting(X+.281*cos(a),.855,Z+.281*sin(a),.386,.473+.181*sin(l*2.7),7)
   }
   fanPalm(X,.856,Z,j<0?2.378:2.106,-.283*j,.27*k+j);
   fanPalm(X+.182*j,.856,Z+.028,j<0?1.136:1.382,.18*j,.4*k-j)
 }
 for(let j of [-1,1])crescent(j);
 // The side salons each have a single hanging, open-centred lighting
 // rail. It turns before the first stringer, leaving the entire rise open.
 for(const j of [-1,1]){
   const h=3.554+.134*cos(k*.85),mid=3.654,X=8.227*j;
   const rays=[];
   for(let q=0;q<4;q++)for(let i=0;i<=6;i++){
     const a=(q+i/6)*PI*.5;
     rays.push(r=>[X+(q===0||q===3?1:-1)*.665+r*cos(a),h,mid+(q<2?1:-1)*5.069+r*sin(a)])
   }
   edges(rays,(p,q)=>{
     const a=p(1.097),b=q(1.097),u=p(.781),v=q(.781);
     trim(f,a,b,.178,brass,brushed);trim(f,u,v,.178,wood,oak);
     f.face(a,b,v,u,ash,oak);
     f.face(lower(a,.176),lower(b,.176),lower(v,.176),lower(u,.176),milk,plain);
     trim(f,lower(p(1.101),.113),lower(q(1.101),.113),.036,warm,luminous);
     f.face(lower(p(1.026),.182),lower(q(1.026),.182),lower(q(.924),.182),lower(p(.924),.182),warm,luminous);
     const e=p(.942),g=q(.942);
     edge(e,g,.328,h-.188,h+.003)
   });
   for(let t of [-1,1])for(let i of [-1,0,1]){
     const x=X+1.589*t,z=mid+4.931*i,Y=height(x,z);
     f.panel(x,(Y+h)*.5,z,.023,Y-h,.023,bronze,brushed);
     wall(x,z,.024,.024,h,Y)
   }
   // A slim divider perpendicular to the sales cases. Both cabinet ends
   // stay open to the staff aisle and the two public bays have separate rugs.
   for(let i=0;i<10;i++){
     const u=6.976+.137*i,z=mid+.144*cos(i*.38);
     f.panel(u*j,(h-.171)/2,z,.052,h-.171,.138,i%3?ash:brass,i%3?oak:brushed,0,[0,.318*j,0])
   }
   wall(7.591*j,mid,1.311,.433,0,h-.167);
   f.panel(7.591*j,.088,mid,1.314,.155,.474,pool,brushed);
   f.panel(7.591*j,h-.201,mid,1.314,.057,.472,bronze,brushed);
   f.panel(X,h-.083,mid,3.311,.166,.529,ash,oak);
   wall(X,mid,3.311,.531,h-.171,h);
   const X0=9.794*j;
   f.panel(X0,(h-.135)*.5,mid,.13,h-.135,.293,ash,oak);
   wall(X0,mid,.131,.302,0,h-.12);
   for(let i of [-1,1])f.panel(X0+i*.069,h*.49,mid,.018,h-.479,.045,warm,luminous)
 }
 // A pair of curved dining nooks on the upper gallery leave the entire
 // cross-aisle between the two landings, camera and kinetic controls free.
 function salon(x,y,z,turn,colour){
   const P=(u,h,v)=>[x+cos(turn)*u+sin(turn)*v,y+h,z+cos(turn)*v-sin(turn)*u];
   const fit=(u,v,w,d,h,rot=0,kind='wall')=>{
     const [a,,b]=P(u,0,v);wall(a,b,w,d,y,y+h,turn+rot,kind)
   };
   const disk=(u,h,v,r,H,col,M=plain,N=18)=>f.disc(...P(u,h,v),r,H,col,M,N);
   disk(0,.023,0,1.515,.011,tint(colour,milk,.623),wool,40);
   annulus(x,y+.032,z,1.442,.022,colour,wool,44);
   disk(0,.061,0,.299,.067,bronze,brushed);
   disk(0,.378,0,.074,.601,brass,brushed,9);
   disk(0,.684,0,.422,.046,bronze,brushed,28);
   disk(0,.728,0,.447,.057,milk,plain,32);
   fit(0,0,.831,.833,.759);
   bloom(P(.142,.757,.087),.506,x>0?0:1);
   disk(-.155,.768,-.099,.118,.021,lining);
   disk(-.155,.836,-.099,.074,.119,colour);
   disk(-.155,.898,-.099,.066,.005,0x563b2a);
   f.hoop(...P(-.236,.842,-.099),.031,.009,colour,plain,'z',8);
   for(let j of [-1,1]){
     const u=.917*j;
     const at=(a,t,h)=>P(u+j*t*cos(a),h,t*sin(a));
     for(let k of [-1,1])for(let l of [-1,1])
       f.pole(P(u+.248*k,.029,.248*l),P(u+.155*k,.401,.155*l),.025,bronze,brushed,6);
     disk(u,.393,0,.352,.069,ash,oak,20);
     disk(u,.462,0,.344,.092,colour,wool,20);
     fit(u,0,.725,.724,.536,0,'seat');
     for(let k=0;k<14;k++){
       const a=-1.366+k*.195,b=a+.195;
       const top=(t,r)=>at(t,r,.756+.226*cos(t));
       const start=top(a,.391),end=top(b,.391),back=top(b,.339),front=top(a,.339);
       f.face(at(a,.309,.411),at(b,.309,.411),end,start,ash,oak);
       f.face(at(a,.286,.462),at(b,.286,.462),back,front,colour,wool);
       f.face(start,end,back,front,lining,wool);
       if(k===0||k===13){
         const t=k?b:a;
         f.face(at(t,.309,.403),at(t,.286,.46),top(t,.339),top(t,.391),bronze,brushed)
       }
     }
     fit(u+j*.296,0,.151,.626,.992)
   }
 }
 for(let j of [-1,1]){
   salon(j*1.886,deck,-8.443,-j*.558,j<0?pool:0xc37555);
   salon(j*15.837,0,-7.035,j*.363,j<0?0x966453:pool);
 }
 // Soft folded dividers give the bright side windows a human scale.
 // Their bottom rail doubles as the back of the upholstered window seats.
 for(let j of [-1,1])for(let v of [-1,1]){
   const X=j*16.961,Z=v*3.314,T=3.263+.413*sin(k*.91+j+v);
   const point=(t,h)=>[X-.044*j*cos(TAU*t*9),h,Z+(t-.5)*4.381];
   for(let i=0;i<36;i++){
     const l=i/36,r=(i+1)/36;
     const top=t=>T+.334*sin(PI*t)+v*.418*(t-.5);
     f.face(point(l,.116),point(r,.116),point(r,top(r)),point(l,top(l)),i%4<2?lining:milk,wool);
     trim(f,point(l,top(l)),point(r,top(r)),.052,bronze,brushed)
   }
   for(let i of [-1,1]){
     f.panel(X,T*.514,Z+2.207*i,.117,T+.256,.067,brass,brushed);
     f.panel(X-.067*j,T*.514,Z+2.207*i,.019,T+.123,.022,warm,luminous)
   }
   wall(X,Z,.162,4.477,0,T+.424);
   for(let i of [-1,1]){
     bloom([X-j*.917,.682,Z+1.419*i],.931,i===j?1:0)
   }
 }
 // A pair of suspended fabric panels, well outside the stair wells.
 // Reuse the same two printed silks as the windows without duplicating
 // canvases. Ropes terminate at the surveyed underside of each shell.
 for(let j of [-1,1]){
   const X=j*15.317,Z=5.681,a=-j*.773,W=2.264,H=W*1.9,h=6.203;
   const pos=(u,y,v)=>[X+cos(a)*u+sin(a)*v,y,Z-sin(a)*u+cos(a)*v];
   f.panel(X,h,Z,W+.046,H+.064,.036,ash,wool,0,[0,a,0]);
   print(textile(j>0),pos(0,h,.023),W,H,a);
   print(textile(j<0),pos(0,h,-.023),W,H,a+PI);
   wall(X,Z,W+.172,.105,h-H/2-.058,h+H/2+.058,a);
   for(let t of [-1,1]){
     const y=h+t*(H/2+.034),[u,,v]=pos(t*W*.422,0,0),Y=height(u,v);
     f.panel(X,y,Z,W+.171,.058,.097,brass,brushed,0,[0,a,0]);
     const start=h+H/2+.054;
     if(Y>start){
       f.panel(u,(Y+start)/2,v,.023,Y-start,.023,bronze,brushed);
       wall(u,v,.026,.026,start,Y)
     }
   }
 }
 const header=ink('上层导视',736,80,(g,W,H)=>{
   g.fillStyle='#153f41';g.fillRect(0,0,W,H);g.textAlign='center';
   g.font='600 40px Georgia,serif';g.fillStyle='#ffd28e';g.fillText('2F',62,54);
   g.font='500 33px "PingFang SC",sans-serif';g.fillStyle='#fff2ca';
   g.fillText('云廊咖啡      ·      中庭取景廊      ·      随行小物',417,52,591)
 });
 f.panel(0,4.403,-3.117,4.69,.554,.136,brass,brushed);
 print(header,[0,4.403,-3.042],4.626,.503,0);
 wall(0,-3.117,4.69,.143,4.124,4.683);
 for(let j of [-1,1])f.panel(j*2.131,4.604,-3.319,.089,.102,.461,bronze,brushed);
 // Fixed brass gantry and a single lightweight, centre-pivoted cut-glass
 // rotor. The cut facets share one geometry and one stock R8 material.
 const radius=2.942;
 const top=height(0,cz);
 m.disc(0,(cy+top)*.5,cz,.055,top-cy,alloy,brushed,10);
 wall(0,cz,.117,.117,cy,top);
 m.disc(0,cy,cz,.323,.551,brass,brushed,18);
 f.hoop(0,cy-.168,cz,radius,.053,brass,brushed,'y',68);
 f.hoop(0,cy+.361,cz,radius+.056,.033,warm,luminous,'y',68);
 m.hoop(0,cy+.394,cz,radius,.087,alloy,brushed,'y',38);
 for(let i=0;i<6;i++){
   const a=i*TAU/6,p=circle(0,cy+.438,cz,radius,a);
   const h=height(p[0],p[2]);
   if(h>cy+.493){
     f.panel(p[0],(p[1]+h)/2,p[2],.024,h-p[1],.024,brass,brushed);
     wall(p[0],p[2],.03,.03,p[1],h)
   }
   f.pole(p,lower(p,.62),.031,alloy,brushed,6)
 }
 // The rotating swept volume is restricted to the thickness of the fan.
 for(let i=0;i<18;i++){
   const z=(i-8.5)*.348;
   wall(0,cz+z,2*sqrt(max(.1,3.113**2-z*z)),.35,cy-.491,cy+.508)
 }
 for(let s of [-1,1]){
   const tip=[0,cy-.37,cz+2.593];
   f.face(tip,[s*.271,cy-.389,cz+3.39],[0,cy-.538,cz+3.31],tip,s<0?0xffae46:0xffcb74,luminous)
 }
 wall(0,cz+3.123,.493,.711,cy-.552,cy-.33);
 const rotor=(()=>{
   const pos=[],colors=[],ids=[];
   function kite(a,b,c,d,col){
     const idx=pos.length/3,C=new T.Color(col);
     for(let p of [a,b,c,d]){pos.push(...p);colors.push(C.r,C.g,C.b)}
     ids.push(idx,idx+1,idx+2,idx,idx+2,idx+3)
   }
   for(let i=0;i<count;i++){
     const a=i*TAU/count;
     const point=(r,h,b)=>circle(0,h,0,r,a+b*TAU/count);
     let last;
     for(let j=0;j<=14;j++){
       const t=j/14,r=.26+2.521*t;
       const twist=.26*sin(PI*t)*(k%2?1:-1),width=.017+.356*powSafe(t);
       const h=.163*sin(t*TAU+.49*k);
       const row=[point(r,h-.142,twist-width),point(r,h+.231,twist),point(r,h-.123,twist+width)];
       if(last){
         for(let v=0;v<2;v++){
           const col=i===0?(j>10?0xffebad:v?0xe56732:0xffb13c):
             v?tint(0x517b86,dye,.76):tint(0xc3e7e6,dye,.35+.106*cos(a*2));
           kite(last[v],last[v+1],row[v+1],row[v],col)
         }
       }
       last=row
     }
   }
   function powSafe(t){return Math.pow(max(0,sin(PI*t)),.702)}
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ids);g.computeVertexNormals();g.computeBoundingSphere();
   const o=new T.Mesh(g,luminous);o.name='浮光百货 · 飞梭';o.position.set(0,cy,cz);o.rotation.y=.352;
   group.add(o);return o
 })();
 let playing=false;
 if(ctx.tick)ctx.tick((t,dt=0)=>{if(!playing)rotor.rotation.y=(rotor.rotation.y+min(.18,dt)*.096)%TAU});
 function snap(label){
   return ()=>Trips.snapshot(ctx.town.name+' · 浮光百货 · '+label)
 }
 // Align the amber vane with the fixed arrow. Each successful alignment
 // reverses the mechanism. Misses do not erase a successful round.
 function play(){
   const s={kind:'kiteRotor10',title:'浮光百货 · 飞梭',step:0,angle:-1.936,freeze:0,say:''};
   const paint=()=>{
     const delta=Math.atan2(sin(s.angle),cos(s.angle));
     const half=[.325,.254,.211][s.step]||.211;
     const hint=s.step===3?'三次合拍，飞梭停在金色箭头下。按 F 留影。':
       s.freeze>0?s.say:abs(delta)<=half?'就是现在！':'等橙色风翼旋到画面下方的金色箭头，按 E 合拍。';
     Trips.status(names[k]+'　'+s.step+' / 3',hint,s.step/3)
   };
   s.enter=()=>{playing=true;rotor.rotation.y=s.angle;paint()};
   s.tick=dt=>{
     if(s.step<3){
       if(s.freeze>0)s.freeze=max(0,s.freeze-dt);
       else s.angle=(s.angle+dt*[.938,-1.18,1.397][s.step])%TAU
     }
     rotor.rotation.y=s.angle;paint()
   };
   const catchIt=()=>{
     if(s.step===3){s.step=0;s.freeze=0;s.angle=-1.936;rotor.rotation.y=s.angle;paint();return}
     if(s.freeze>0)return;
     const delta=Math.atan2(sin(s.angle),cos(s.angle));
     if(abs(delta)<=[.325,.254,.211][s.step]){
       s.step++;chime();s.say='合拍！下一轮反向旋转。';s.freeze=.657;
       s.angle=s.step===3?0:(s.step%2?1.628:-1.997)
     }else{
       s.say='错开了，再等它转一圈。';s.freeze=.297
     }
     rotor.rotation.y=s.angle;paint()
   };
   s.buttons=[['KeyE',()=>s.step===3?'再来':'合拍',catchIt,'main'],['KeyF','留影',snap('飞梭')],['KeyQ','离开',()=>Trips.leave()]];
   // Look up from the nave: a positive Z marker is below the pivot.
   s.lens=()=>Trips.gaze(ctx.at(0,1.042,cz-.627),ctx.at(0,cy,cz),typeof innerWidth!=='undefined'&&innerWidth<innerHeight?77:58);
   s.free=()=>{playing=false};
   Trips.begin(s)
 }
 ctx.action(0,deck,-4.42,1.924,'中庭装置 · 飞梭合拍',play);
 // Three architectural studies from standing eye level. Use only local
 // coordinates until ctx.at, so a rotated site has identical framing.
 function look(){
   const views=[
     ['云桥俯瞰',[0,deck+1.71,-3.79],[0,3.96,4.522],73],
     ['天光与桁架',[0,1.592,7.8],[0,cy+2.011,-1.19],78],
     ['沿街拱廊',[.715,1.718,22.265],[.18,6.03,.667],71]
   ];
   const s={kind:'kiteView10',title:'浮光百货 · 取景廊',frame:0,zoom:false};
   const status=()=>Trips.status(views[s.frame][0]+'　'+(s.frame+1)+' / 3','拖动取景。按 F 把照片收入纪念册。');
   s.enter=status;
   s.buttons=[['KeyE','下一处',()=>{s.frame=(s.frame+1)%3;s.pan=s.tilt=0;status()}],
     ['KeyC',()=>s.zoom?'广角':'拉近',()=>{s.zoom=!s.zoom}],
     ['KeyF','拍照',()=>snap(views[s.frame][0])()],['KeyQ','离开',()=>Trips.leave()]];
   s.lens=()=>{
     const [,a,b,angle]=views[s.frame];
     Trips.gaze(ctx.at(...a),ctx.at(b[0]+clamp(s.pan,-1.61,1.61)*5,b[1]+s.tilt*5,b[2]),s.zoom?angle*.58:angle)
   };
   Trips.begin(s)
 }
 ctx.action(-4.74,deck,-4.76,1.736,'取景廊 · 中庭摄影',look);
 // Seating alcoves: stone planters with individual blade clusters, loose
 // fabric seat pads, shadow gap, timber slats and a bronze toe kick.
 function planting(x,y,z,r,h,n){
   for(let i=0;i<n;i++){
     const a=2.399*i+z,dx=cos(a),dz=sin(a);
     const w=r*(.105+.102*hash(i,1+x)),len=h*(.644+.493*hash(i+71,z)),reach=r*(.487+.61*hash(i+3,z));
     const pt=(u,s)=>{
       const b=w*(.02+sin(u*PI))*s;
       return [x+dx*reach*u-b*dz,y+len*u*(1.97-u*(1.15+.23*hash(x,i)))-.43*abs(b),z+dz*reach*u+b*dx]
     };
     for(let j=0;j<3;j++)for(let s of [-1,1]){
       f.face(pt(j/3,s),pt(j/3,0),pt((j+1)/3,0),pt((j+1)/3,s),
         (s===1?[0x477056,0x689156,0x355e4a]:[0x35533d,0x688356,0x427259])[i%3],plain)
     }
   }
 }
 function island(x,z,turn,foyer){
   const ca=cos(turn),sa=sin(turn),L=foyer?5.012:4.018;
   const point=(u,v)=>[x+ca*u+sa*v,z-sa*u+ca*v];
   function piece(batch,u,h,v,w,height,d,c,t,bevel=0){
     const [a,b]=point(u,v);batch.panel(a,h,b,w,height,d,c,t,bevel,[0,turn,0])
   }
   piece(m,0,.327,-.386,L,.654,1.014,pool,brushed);
   piece(m,0,.299,.418,L-.18,.247,.677,wood,ipe);
   piece(f,0,.141,.278,L-.223,.219,.694,alloy,brushed);
   piece(f,0,.614,-.386,L+.027,.074,1.043,alloy,brushed);
   piece(f,0,.658,-.386,L-.119,.031,.898,dark,plain);
   piece(f,0,.277,.769,L-.238,.016,.024,warm,luminous);
   for(let j=0;j<3;j++){
     piece(f,(j-1)*(L-.189)/3,.497,.44,(L-.257)/3,.141,.619,j===1?lining:lagoon,wool,.061)
   }
   for(let i=0;i<5;i++){
     const u=L*(i-2)/5;
     const [a,b]=point(u,-.386);
     planting(a,.649,b,.638,i%2?1.108:1.632,12)
   }
   const [a,b]=point(0,-.391),[u,v]=point(0,.424);
   wall(a,b,L,1.031,0,1.107,turn);wall(u,v,L-.161,.729,0,.568,turn)
 }
 for(let s of [-1,1]){
   island(s*12.668,19.849,0,true);
   island(s*15.755,3.339,-s*PI/2,false);
   island(s*15.755,-3.247,-s*PI/2,false);
   const X=s*6.341;
   // Lanterns illuminate the seam between the external drop-off and
   // the entrance. No point lights or per-instance shadow maps.
   for(let j=0;j<2;j++){
     const z=20.844-1.711*j;
     m.disc(X,.487,z,.119,.974,alloy,brushed,10);
     f.disc(X,.913,z,.19,.077,dark,brushed,12);
     f.disc(X,1.034,z,.151,.186,warm,luminous,12);
     f.disc(X,1.157,z,.189,.066,brass,brushed,12);
     wall(X,z,.332,.332,0,1.19)
   }
 }
 // Continuous low-level guide strips and wayfinding outside the lift-free
 // upper arcade. Stair landings stay clear to the full width of the steps.
 for(let s of [-1,1]){
   const x=stairX*s;
   for(let j=0;j<3;j++){
     for(let t of [-1,1]){
       f.panel(x+.261*t,.022,7.404+j*.385,.686,.022,.072,alloy,brushed,0,[0,-t*.512,0])
     }
   }
   const y=deck+.895,z=-5.31,u=s*9.211;
   f.panel(u,y,z,.85,.039,.417,alloy,brushed,0,[-.18,0,0]);
   for(let j=0;j<5;j++)f.panel(u-.249+j*.113,y+.028,z,.063,.014,.251,j%2?dye:chalk,wool,0,[-.18,0,0]);
   f.panel(u,deck+.459,z,.077,.896,.077,alloy,brushed);
   wall(u,z,.854,.454,deck,y+.095)
 }
 // Integral task lighting, recessed coves in the warm underside, and
 // the roof light's cut edge. These fittings are never standalone lights.
 for(let side of [-1,1])for(let j=0;j<6;j++){
   const z=10.108-j*3.782,x=side*6.015,y=height(x,z);
   const end=((z<front)?deck:0)+3.756+.209*sin(k+j);
   if(y<end+.7)continue;
   f.panel(x,(end+y)*.5,z,.019,y-end,.019,brass,brushed);
   const radius=.377;
   f.disc(x,end+.212,z,.137,.116,alloy,brushed,14);
   const lamp=ring(16,a=>[x+radius*cos(a),end,z+radius*sin(a)]);
   edges(lamp,(a,b)=>{
     const u=midpoint(a,[x,end+.302,z],.636),v=midpoint(b,[x,end+.302,z],.636);
     f.face(a,b,v,u,warm,luminous);trim(f,a,b,.038,brass,brushed)
   });
   wall(x,z,.684,.684,end-.044,end+.263);
   wall(x,z,.024,.024,end+.259,y)
 }
 return {deck,service,doorLead:8.3}
}
