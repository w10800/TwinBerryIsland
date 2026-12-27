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
 const dye=tint(accent,ctx.hue,.16),warm=0xffdfaa,chalk=0xf2eada,dark=0x273b40,brass=0xc6a36c;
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
     m.face(lower(A,roofDepth),lower(B,roofDepth),lower(b,roofDepth),lower(a,roofDepth),k%2?wood:base,k%2?oak:stone);
     if(open){
       trim(m,a,b,roofDepth,alloy,brushed);
       trim(f,lower(midpoint(a,C,.012),.298),lower(midpoint(b,C,.012),.298),.045,seed<.57?brass:warm,seed<.57?brushed:luminous);
     }
     if(open&&atrium&&seed<.38)trim(m,lower(midpoint(a,C,.044),.027),lower(midpoint(b,C,.044),.027),.037,warm,luminous);
     if(e<3){
       const A1=lower(A,.369),B1=lower(B,.369);
       f.pole(A1,B1,.057,alloy,brushed,5)
     }
     const aa=p[e],bb=p[(e+1)%p.length];
     if((aa[0]===bb[0]&&abs(aa[0])===10)||(aa[1]===bb[1]&&abs(aa[1])===7.5)){
       boundary.push({A,B,front:aa[1]===bb[1],u:aa[0],v:aa[1],i,j})
     }
   });
   octants(window,(a,b,c,d)=>{
      facet(a,b,c,d,open?glassTint:faceTone,open?softGlass:plain);
      if(!open)m.face(lower(a,roofDepth),lower(b,roofDepth),lower(c,roofDepth),lower(d||a,roofDepth),tint(wood,base,.32),oak)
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
   m.panel(p[0],(top+bottom)/2,p[2],w,top-bottom,w,alloy,brushed)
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
    band(m,a,b,0,plinth,solid?base:roof,stone);
    bar(f,a,b,.137,.221,.163,alloy,brushed);
    bar(f,a,b,plinth-.032,.062,.188,brass,brushed);
   }
   const highSolid=!door&&!main&&abs(mid[2])<6.5;
   m.face(at(a,plinth),at(b,plinth),right,left,highSolid?dye:0x7c9da1,highSolid?ipe:shadedGlass);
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
     bar(m,a,b,5.242,.195,.166,alloy,brushed);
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
     strut([x,0,e],joint,.212,dye,brushed,12);
     m.disc(x,.277,e,.361,.554,roof,stone,16);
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
     m.face(x,u,v,z,j%4===0?dye:roof,j%4===0?brushed:stone);
     m.face(lower(x,.178),lower(u,.178),lower(v,.178),lower(z,.178),wood,oak);
     trim(m,z,v,.187,brass,brushed);
     f.pole(lower(z,.201),lower(v,.201),.029,warm,luminous,6);
     f.pole(lower(x,.205),lower(z,.205),.038,alloy,brushed,6);
     wall((a+b)/2,e-.584*s,.705,2.941,min(x[1],u[1])-.221,max(x[1],u[1]),0,'slab')
   }
   if(s>0){
     const h=4.947;
     m.panel(0,h,e+.449,4.52,1.081,.087,dark,brushed);
     wall(0,e+.449,4.52,.091,h-.55,h+.55);
     for(let t of [-1,1])m.panel(1.772*t,5.584,e+.451,.037,1.063,.037,brass,brushed);
     R8.plaque(group,0,h,e+.504,'浮 光 百 货','L U M E N    /    '+names[k],4.16,0,{bg:'#243a3c',rim:'#cbaf83',ink:'#eee6d0'})
   }
 }
 portal(1);portal(-1);
 // Six tree columns, bell plinths, three spreading upper branches apiece.
 for(let s of [-1,1])for(let j=-1;j<=1;j++){
   const x=(j?15.812:17.221)*s,z=9.108*j;
   const top=height(x,z);
   const split=min(top*.638,8.123);
   strut([x,.119,z],[x,split,z],.274,base,stone,12);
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
      strut([x,split,z],[a,t,b],.165,wood,oak,8);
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
   m.face(a,b,c,d,base,stone);balcony(a,b,c,d);
   m.face(lower(a,.351),lower(d,.351),lower(c,.351),lower(b,.351),wood,oak);
   trim(m,a,b,.351,roof,stone);trim(m,d,c,.351,roof,stone);
   f.pole(lower(a,.362),lower(b,.362),.035,warm,luminous,6);
   if(j>=4&&j<24)rail(a,b,deck);
 }
 rail([-10,deck,front],[-stairX+width/2,deck,front],deck);
 rail([10,deck,front],[stairX-width/2,deck,front],deck);
 rail([-14,deck,back],[14,deck,back],deck);
 for(let s of [-1,1]){
   rail([14*s,deck,back],[14*s,deck,front],deck);
   trim(m,[14*s,deck,back],[14*s,deck,front],.351,base,stone);
   const x=stairX*s,steps=26,d=.403,rise=deck/steps,foot=front+d*steps;
   for(let i=0;i<steps;i++){
     const z=foot-(i+.5)*d,y=rise*(i+1);
     const depth=min(y,.252);
     m.panel(x,y-depth/2,z,width,depth,d,roof,stone);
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
     m.face(a,b,lower(b,deck),a,dye,ipe);
     m.face(a,lower(b,.009),lower(b,.308),a,base,stone);
     trim(m,lower(a,-1.125),lower(b,-1.125),1.058,0xc1dadd,shadedGlass);
     f.pole(lower(a,-1.137),lower(b,-1.137),.051,brass,brushed,9);
   }
   m.panel(x,deck*.5-.143,front-.011,width-.061,deck-.294,.068,dye,ipe);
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
 // Local fixture coordinates match the sale system. A positive V is
 // always the customer's side. Cases have a solid top, a reveal, a
 // chamfered plinth, a lined back, fluted side returns and a lit valance.
 function boutique(name,x,y,z,a,goods,style){
   const garment=goods[0]==='breeze',top=garment?.367:.889;
   const c=cos(a),s=sin(a),w=garment?5.291:5.098;
   const uv=(u,v)=>[x+c*u+s*v,0,z+c*v-s*u];
   const P=(u,h,v)=>at(uv(u,v),y+h);
   const mat=style%3===0?wood:style%3===1?base:tint(dye,alloy,.13);
   const block=(batch,u,h,v,W,H,D,color,finish,bevel=0)=>{
     const b=P(u,h,v);
     batch.panel(b[0],b[1],b[2],W,H,D,color,finish,bevel,[0,a,0])
   };
   const post=(u,h,v,W,H,D,cc,finish)=>block(f,u,h,v,W,H,D,cc,finish);
   function tray(W,D,r,h,t,col,finish){
     const curve=ring(20,(_,i)=>{
       const q=i/5|0,b=PI*.5*(q+(i%5)/4);
       return P((q===0||q===3?1:-1)*(W*.5-r)+r*cos(b),h,(q<2?1:-1)*(D*.5-r)+r*sin(b))
     });
     edges(curve,(a,b)=>{
       f.face([x,y+h,z],b,a,[x,y+h,z],col,finish);
       trim(f,a,b,t,col,finish)
     })
   }
   // Counter bodies are part of the architectural LOD. Tag faces and
   // wearable stands are deliberately left to ctx.counter.
   block(m,0,(top-.07)*.5,0,w-.347,top-.07,1.155,mat,style%3?stone:oak);
   tray(w-.045,1.334,.202,top-.068,.037,brass,brushed);
   tray(w,1.386,.221,top,.068,chalk,stone);
   post(0,.053,.018,w-.281,.105,1.182,dark,brushed);
   for(let j=-18;j<=18;j++){
     const u=j*(w-.512)/36;
     post(u,top*.479,.584,.035,top-.207,.044,j%4===0?brass:wood,j%4===0?brushed:oak)
   }
   const scan=style%2?-.086:.086;
   post(0,top-.121,.597,w-.38,.025,.025,warm,luminous);
   const H=garment?2.624:2.338;
   block(m,0,H/2,-.783,w-.067,H,.145,tint(mat,base,.432),style%2?oak:stone);
   for(let j=-8;j<=8;j++)post(j*(w-.412)/16,H*.5,-.874,.059,H-.043,.052,wood,oak);
   for(let sign of [-1,1]){
     const u=sign*(w*.5-.085);
     post(u,H*.5,-.348,.091,H,.991,alloy,brushed);
     post(u,H*.5,.139,.104,H,.034,brass,brushed);
     post(u-sign*.054,H*.54,.051,.013,H*.86,.014,warm,luminous);
     const B=uv(u,-.286);
     wall(B[0],B[2],.13,1.058,y,y+H,a)
   }
   block(m,0,H,-.244,w+.118,.139,1.231,dye,ipe);
   post(0,H-.091,.241,w-.248,.023,.032,warm,luminous);
   post(0,H+.026,.391,w+.141,.037,.033,brass,brushed);
   // Folded brass marquetry behind the stock; no placeholder products.
   const cy=H-.532;
   for(let j=-4;j<=4;j++){
     const u=j*.451,dy=.145*sin(j*.81+k+style);
     const A=P(u-.219,cy+dy,-.698),B=P(u,cy+.266+dy,-.689),C=P(u+.21,cy+dy,-.698),D=P(u,cy-.262+dy,-.686);
     f.face(A,B,C,D,j%2===0?dye:brass,j%2===0?wool:brushed)
   }
   for(let j=-2;j<=2;j++){
     const u=j*.884;
     f.pole(P(u,H-.062,-.099),P(u,H-.171,-.035),.062,alloy,brushed,8);
     f.pole(P(u,H-.165,-.036),P(u,H-.189,-.021),.046,warm,luminous,8)
   }
   wall(x,z,w,1.388,y,y+top,a);
   const b=uv(0,-.802);
   wall(b[0],b[2],w,.206,y,y+H,a);
   const l=uv(0,-.246);wall(l[0],l[2],w+.133,1.275,y+H-.088,y+H+.088,a);
 // Distinct silhouette for each stall: a folded ribbon, a fabric scallop,
 // or a rising bronze rail. Slim luminous edges identify the counter from
 // the opposite side of the atrium without obstructing the stock.
   const wave=(p,v)=>{
     const a=p*PI,b=style%4;
     const h=b===0?.279*sin(a):b===1?.161*(1-cos(6*a)):b===2?.313*abs(1-2*p):.173+.143*sin(4*a);
     return P((p-.5)*(w+.153),H+.042+h+(v-.5)*.093,-.812+v*1.285)
   };
   for(let j=0;j<16;j++){
     const a=j/16,b=(j+1)/16,l=wave(a,1),r=wave(b,1);
     f.face(wave(a,0),l,r,wave(b,0),j%4===0?alloy:mat,j%4===0?brushed:oak);
     trim(f,l,r,.051,brass,brushed);
     trim(f,lower(l,.048),lower(r,.048),.017,warm,luminous)
   }
   wall(l[0],l[2],w+.164,1.376,y+H+.088,y+H+.419,a);
   // End-grain detailing and a shallow backlight inside the reveals.
   for(let side of [-1,1]){
     const u=side*(w/2-.189);
     for(let i=0;i<5;i++){
       const b=P(u,H*.474,-.643+i*.124);
       f.panel(...b,.058,H*.884,.028,wood,oak,0,[0,a,0])
     }
   }

   const row=goods.map((key,j)=>({
      key,x:(j-(goods.length-1)/2)*(garment?1.475:goods.length===4?1.066:1.293),
      y:top,z:garment?-.048:scan-.085,scale:garment?1:1.06,turn:0,tagZ:garment?.371:.362
   }));
   const buy=ctx.counter(name,x,y,z,a,row);
   const A=uv(0,1.933);
   ctx.action(A[0],y,A[2],2.376,'挑选 · '+name,buy)
 }
 const sales=[
  ['岛屿衣橱',['breeze','orchid','grove']],['花与信笺',['flowers','postcard','jam','shell']],
  ['海风户外',['sun','goggles','socks','lens']],['居家香氛',['lamp','tea','soap','towel']],
  ['早安烘焙',['loaf','bun','bread']],['果园小铺',['berry','juice','milk','water']],
  ['云廊咖啡',['coffee','cake','meal']],['随行小物',['kit','sunscreen','water']]
 ];
 for(let sign of [-1,1]){
   const side=sign===1?1:0;
   const run=(index,x,y,z,a)=>{
     const [name,goods]=sales[index];
     boutique(name,x*sign,y,z,a,goods,index+k)
   };
   run(side,7.551,0,7.274,-sign*PI/2);
   run(2+side,7.551,0,.128,-sign*PI/2);
   run(4+side,7.11,0,-8.149,0);
   run(6+side,6.735,deck,-9.019,0);
 }
 // Hand-set floor inlay. The compass motif echoes the hanging vanes;
 // an uninterrupted stone strip runs through both doors.
 const cz=1.075,cy=8.18;
 const count=[8,9,6,9,8,12,10,8][k];
 function circle(x,y,z,r,a){return [x+r*sin(a),y,z+r*cos(a)]}
 function annulus(x,y,z,r,w,c,t,n=64){
   for(let i=0;i<n;i++){
     const a=TAU*i/n,b=TAU*(i+1)/n;
     f.face(circle(x,y,z,r,a),circle(x,y,z,r,b),circle(x,y,z,r-w,b),circle(x,y,z,r-w,a),c,t)
   }
 }
 annulus(0,.014,cz,4.327,.079,brass,brushed);
 annulus(0,.014,cz,4.171,.482,dye,stone);
 annulus(0,.014,cz,3.617,.062,alloy,brushed);
 for(let i=0;i<count;i++){
   const a=TAU*i/count;
   for(let s of [-1,1])f.face(circle(0,.015,cz,.264,a),circle(0,.015,cz,1.872,a+.17*s),
    circle(0,.015,cz,3.446,a),circle(0,.015,cz,2.258,a+.071*s),s<0?base:roof,stone);
   const q=circle(0,.023,cz,3.941,a);
   f.panel(...q,.078,.016,.317,brass,brushed,0,[0,a,0])
 }
 for(let s of [-1,1]){
   for(let v of [-1,1]){
     f.panel(2.867*s,.009,cz+10.071*v,.031,.015,13.364,brass,brushed);
     f.panel(2.992*s,.009,cz+10.071*v,.109,.015,13.364,dye,stone)
   }
   for(let j=0;j<6;j++){
     const z=17.677+j*.688;
     f.panel(s*4.648,.012,z,2.715,.022,.043,alloy,brushed)
   }
 }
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
   piece(m,0,.327,-.386,L,.654,1.014,base,stone);
   piece(m,0,.299,.418,L-.18,.247,.677,wood,ipe);
   piece(f,0,.141,.278,L-.223,.219,.694,alloy,brushed);
   piece(f,0,.614,-.386,L+.027,.074,1.043,alloy,brushed);
   piece(f,0,.658,-.386,L-.119,.031,.898,dark,plain);
   piece(f,0,.277,.769,L-.238,.016,.024,warm,luminous);
   for(let j=0;j<3;j++){
     piece(f,(j-1)*(L-.189)/3,.497,.44,(L-.257)/3,.141,.619,j===1?roof:dye,wool,.061)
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
   const z=10.108-j*3.782,x=side*9.015,y=height(x,z);
   const end=((z<front)?deck:0)+3.381+.294*sin(k+j);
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
}
