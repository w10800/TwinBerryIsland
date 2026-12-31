// Skyline courts. All points, collision outlines and landings are in the host's lot frame.
// Calling Twin10 has no side effects outside its ctx. Only the host flushes the batches.
function Twin10(ctx){
 'use strict';
 const {m,far,fine:f,group,variant:variantIndex}=ctx;
 const {plain,brushed,softGlass,shadedGlass,luminous,oak,travertine,wool}=R8;
 const {sin,cos,abs,PI,min,max,hypot,atan2,floor}=Math,TAU=2*PI,sides=[-1,1];
 const v=variantIndex&7,triple=!!(v&1),portal=7.94,half=2.64;
 const east=v<4;
 // The observation galleries stay clear. Metallic fins and back-painted
 // panels on remote floors continue the colours of the opposite mall.
 const [theme,N,g,delta,glass,band,accent,frame,stone]=[
  ['白帆',32,2.1,1.42,0x2b788a,0x9ab8b6,0xfff5dc,0x324d53,0xe1e5e7],
  ['澄湾',37,2.7,-1.67,0x155da6,0x6d8cad,0xd4e5f6,0x335472,0xe1e5ec],
  ['潮旋',28,2.4,-1.38,0x859dac,0xc7d4d8,0xf6fcff,0x344b63,0xe5eaed],
  ['银弦',41,2.2,1.34,0x74624f,0xb39269,0xffde96,0x422f27,0xe7e8e9],
  ['星峡',35,2.6,-1.91,0x125164,0x517c88,0xcffbff,0x1b4558,0xe4e9ee],
  ['流霞',43,2.8,1.74,0x5e978f,0x658d84,0xebf3db,0x2b5b51,0xf0edea],
  ['蓝瓷',39,2.3,1.82,0x404a54,0x985b48,0xe29869,0x353232,0xd4dfef],
  ['折页',30,2.4,-1.16,0x4b435d,0x793240,0xf0876e,0x452c3a,0xe2e7ee]
 ][v];
 const first=floor(N*.36),second=floor(N*.606),step=[3.72,3.55,3.91,3.58,3.83,3.53,3.65,3.89][v];
 const H=[0];for(let i=0;i<N;i++)H.push(H[i]+(i===0?7.84:i===first?5.87:i===second?5.64:step));
 const pearl=0xffefd6,gold=0xe1b674,strip=0xffd392,wood=0xb77d4e,ink=0x23363b;
 const leaf=[0x438052,0x638f55,0x9bb16c,0x306949],lot=ctx.id;
 const name=ctx.name||theme+'云庭',city=ctx.town.name,mainSide=[-1,1,1,-1,-1,1,1,-1][v];
 const towers=sides.map((sign,index)=>{
  const primary=sign===mainSide,rx=primary?8.96+.124*cos(v):8.18+.132*sin(v);
  return {key:index?'B':'A',i:index,sign,x:sign*(portal+rx),z:g+sign*delta,rx,rz:primary?9.91:9.58,n:primary?N:floor(N*(.754+.047*cos(v+1)))}
 });
 if(triple)towers.push({key:'C',i:2,sign:0,x:0,z:-14.04,rx:6.43,rz:6.87,n:floor(N*(.526+.025*sin(v)))});
 if(east)towers.push({key:'D',i:3,sign:1,x:84,z:g,rx:9.42,rz:9.72,n:[22,25,16,27][v]});
 for(const t of towers){
  t.open=[0,first,...(t.i<2?[second]:[]),t.n-1];
  t.lz=t.z-(t.sign?2.62:2.02);t.stop=t.lz+1.51;
  t.south=t.z+t.rz;t.north=t.z-t.rz
 }
  const volumes=Array.from({length:6},(_,j)=>{
   const t=towers.find(t=>t.i===j);
   if(j>3)return new T.Vector4(j===4?67.27:101.37,g+9.72-(j===4?8.31:10.71),6.7,28);
   return t?new T.Vector4(t.x,t.z,Math.min(t.rx,t.rz),H[t.n-1]+4):new T.Vector4(0,0,0,-1)
  });
 const {bay,clear,metal}=skyGlazing10('tower/'+v,v,glass,volumes,accent);
 const bayCode=(t,y,pitch)=>glazingBay10(t.i,y,pitch);

 const northEnd=triple?towers[2].south:0;
 const world=(x,y,z)=>ctx.at(x,y,z);
 const localYaw=(x,y,z)=>{
  const p=world(x,y,z),q=world(x,y,z+1);return PI-atan2(q.x-p.x,q.z-p.z)
 };
 const mix=(a,b,k)=>a+(b-a)*k;
 const delta3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
 const up=(p,h)=>[p[0],p[1]+h,p[2]];
 const blend=(a,b,u)=>new T.Color(a).lerp(new T.Color(b),u).getHex();
 const hash=(a,b)=>R8.hash(a+v*223,b+v*71);
 const hue=blend(ctx.hue??accent,accent,.47);
 const skins=new Map();
 function sheet(y,depth){
  const k=y+'/'+depth;
  if(!skins.has(k))skins.set(k,ctx.skin(depth));
  return skins.get(k)
 }
 const solid=(x,z,w,d,b,t,k='wall',ang=0)=>ctx.box(x,z,w,d,b,t,k,ang);
 // A joinery piece and its physical envelope share endpoints and orientation.
 function beam(batch,a,b,h,d,color,mat=plain,kind=''){
  const dx=b[0]-a[0],dz=b[2]-a[2],L=hypot(dx,dz),angle=atan2(-dz,dx);
  if(L<.001)return;
  const [x,y,z]=delta3(a,b,.5);
  batch.panel(x,y,z,L+.011,h,d,color,mat,0,[0,angle,0]);
  if(kind)solid(x,z,L+.011,d,y-h/2,y+h/2,kind,angle)
 }
 function physical(batch,x,z,w,d,lo,hi,color,mat=plain,kind='wall',r=0){
  batch.panel(x,(lo+hi)/2,z,w,hi-lo,d,color,mat,r);
  solid(x,z,w,d,lo,hi,kind)
 }
 function rod(batch,x,z,lo,hi,r,col,mat=brushed,n=8){
  batch.disc(x,(hi+lo)/2,z,r,hi-lo,col,mat,n);solid(x,z,2*r,2*r,lo,hi)
 }
 // Ring starts on the eastern flat and moves south, west, north, east.
 // One straight span and three curved facets per quadrant keep doors on flats.
 // A continuous spline-like setback between the actual public floors.
 // No step or rigid body moves at a lift or across a bridge landing.
 function ring(t,i){
  const y=H[i],s=t.sign||1;
  let lo=1,hi=t.n-1;
  for(const k of t.open.slice(0,-1)){if(i>k)lo=k+1;else{hi=k;break}}
  const u=hi>lo?max(0,min(1,(i-lo)/(hi-lo))):0;
  const q=(t.open.includes(i)||t.open.includes(i-1))?0:sin(PI*u)**2;
  const phase=i/(t.n-1),c=t.i===2?.44:t.i===3?.63:1,top=max(0,(phase-.62)/.38);
  // A broader shoulder carries the upper floors. The northern light well
  // between the street-facing towers is kept free of projecting fins.
  let x=t.x,z=t.z,rx=t.rx,rz=t.rz,turn=0;
  let corner=[3.69,4.17,3.99,3.84,3.29,4.1,4.01,3.08][v];
  if(v===0){x+=s*q*.53*c;rx-=q*.85;rz-=q*1.13;z-=1.26*q}
  if(v===1){x+=s*.26*q*c;rx+=.34*q*c;rz+=.174*q;z+=s*.627*q*c;corner+=q*.265}
  if(v===2){turn=s*q*.343;rx-=.97*q;rz-=1.128*q;corner-=q*1.173}
  if(v===3){rx-=q*.63;rz+=q*.19;corner-=q*1.94;z-=s*q*.687}
  if(v===4){rx-=q*1.92;rz-=q*1.518;x+=s*q*1.063;corner+=q*1.131}
  if(v===5){z+=q*(lo===1?-1:1)*1.947*c;rx-=.736*q;rz-=1.04*q;x+=s*1.174*q*c;turn=-s*.176*q}
  if(v===6){rx-=q*1.033;rz-=q*1.09;corner-=q*2.716}
  if(v===7){turn=q*s*.218;rx-=q*1.248;rz-=q*1.45;z+=s*q*1.111}
  if(!t.sign)corner=min(corner,2.86);
  if(t.i===3)corner=min(4.47,corner+.51);
  // The crown flutes narrow around the public observation pavilion.
  corner+=top*.41;
  const a=[];
  for(let k=0;k<4;k++){
   const ax=k===0||k===3?1:-1,az=k<2?1:-1;
   const r=min(rx-2.92,rz-2.92,corner+((v===7||v===0)?.66*ax*az:0));
   for(let n=0;n<=3;n++){
    const theta=(3*k+n)*PI/6,X=ax*(rx-r)+r*cos(theta),Z=az*(rz-r)+r*sin(theta);
    a.push([x+X*cos(turn)+Z*sin(turn),y,z-X*sin(turn)+Z*cos(turn)])
   }
  }
  return {a,x,y,z}
 }

 const out=(p,o,d)=>[p[0]+(p[0]-o.x)*d,p[1],p[2]+(p[2]-o.z)*d];
 // Exact floor triangles for Skins10. Shared sheets at each storey avoid a
 // stack of coincident support samples along the bridge thresholds.
 function slab(r,bottomVisible,topVisible){
  const {a,x,y,z}=r,O=[x,y,z],put=sheet(y,.29),bot=up(O,-.29);
  for(let i=0;i<16;i++){
   const A=a[i],B=a[(i+1)%16];
   put(O,B,A,A);
   // A planar convex cap needs only n-2 triangles. The sampled skin uses
   // the same perimeter and its centre fan for fast point queries.
   if(i%2===1&&i<15)m.face(a[0],a[i+2],a[i+1],a[i],topVisible?stone:frame,topVisible?travertine:plain);
   if(bottomVisible)m.face(bot,up(A,-.29),up(B,-.29),up(B,-.29),pearl,plain)
  }
 }
 // Conservative envelope of a sloping curtain bay along the mean tangent.
 // These panels guard the usable workplace inside each setback.
 function shield(a,b,c,d){
  const dx=b[0]-a[0]+c[0]-d[0],dz=b[2]-a[2]+c[2]-d[2],ang=atan2(-dz,dx);
  const C=cos(ang),S=sin(ang);
  let lo=Infinity,hi=-Infinity,left=Infinity,right=-Infinity;
  for(const p of [a,b,c,d]){
   const u=p[0]*C-p[2]*S,w=p[0]*S+p[2]*C;
   lo=min(lo,u);hi=max(hi,u);left=min(left,w);right=max(right,w)
  }
  const u=(lo+hi)/2,w=(left+right)/2;
  solid(u*C+w*S,u*S*-1+w*C,hi-lo+.041,right-left+.138,a[1],c[1],'wall',ang)
 }
 // A fine physical joint at the floor slab. The silver reveal is narrow
 // enough to retain a continuous read of the curved glazing from the air.
 function sealed(t,r,s,i){
  const h=s.y-r.y,code=bayCode(t,r.y,h);
  for(let j=0;j<16;j++){
   const k=(j+1)%16,a=r.a[j],b=r.a[k],c=s.a[k],d=s.a[j];
   shield(a,b,c,d);
   t.office.pane(i,a,b,c,d,code);
   if(i%[4,6,5,7,5,6,3,4][v]===0){
    const A=out(d,s,.012),B=out(c,s,.012);
    m.face(up(A,-.127),up(B,-.127),B,A,accent,metal)
   }
  }
 }
 function distant(t,rings){
  const stops=new Set([0,...t.open,t.n-1]);
  for(const j of t.open.slice(0,-1))stops.add(j+1);
  for(let i=4;i<t.n-1;i+=6)stops.add(i);
  const list=[...stops].sort((a,b)=>a-b);
  for(let p=1;p<list.length;p++){
   const lo=list[p-1],hi=list[p],r=rings[lo],s=rings[hi];
   const code=bayCode(t,r.y,(s.y-r.y)/(hi-lo));
   for(let j=0;j<16;j++){
    const k=(j+1)%16,a=r.a[j],b=r.a[k],c=s.a[k],d=s.a[j];
    far.face(a,b,c,d,code,bay);
    if(t.open.includes(lo)){
     const left=out(d,s,.015),right=out(c,s,.015);
     far.face(up(left,-.28),up(right,-.28),right,left,band,metal)
    }
   }
  }
 }
 // Profiled external mullions. The narrow edge, deep return and tapered
 // section are independent of the shader's sub-pixel glazing beads.
 function filigree(t,rings){
  const keys=[[1,4,9,12],[0,2,5,6,9,10,13,15],[2,6,10,14],[0,1,4,5,8,9,12,13],
              [2,3,6,7,10,11,14,15],[1,5,9,13],[0,3,4,7,8,11,12,15],[2,5,8,13]][v];
  for(const j of keys){
   const points=(i)=>{
    const r=rings[i],a=r.a[j],n=r.a[(j+1)%16],k=r.a[(j+15)%16];
    const dx=n[0]-k[0],dz=n[2]-k[2],l=hypot(dx,dz);
    const wave=sin(i/(t.n-1)*PI);
    const width=[.247,.138,.309,.266,.283,.218,.332,.313][v]+.191*wave;
    const f0=(w,d)=>[a[0]+(w*dx+d*dz)/l,a[1],a[2]+(w*dz-d*dx)/l];
    const d=(.196+.181*wave)*(t.i===2?.6:1);
    return [f0(0,-.014),f0(-width*.5,d),f0(width*.5,d)]
   };
   for(let i=1;i<t.n-1;i++){
    const a=points(i),b=points(i+1);
    m.face(a[1],a[2],b[2],b[1],accent,metal);
    m.face(a[0],a[1],b[1],b[0],frame,metal);
    m.face(a[2],a[0],b[0],b[2],band,metal)
   }
   for(let i=1;i<t.n-1;i+=5){
    const a=points(i),b=points(min(i+5,t.n-1));
    far.face(a[1],a[2],b[2],b[1],accent,metal)
   }
  }
 }

 // A wall segment is defined by its two sill points. Portals are made by
 // removing a real bay from both the mesh and the collision perimeter.
 function glazing(a,b,h,edge=frame,rail=false){
  const L=hypot(a[0]-b[0],a[2]-b[2]);
  if(L<.01)return;
  m.face(a,b,up(b,h),up(a,h),0xaccded,clear);
  // Slim open profiles on the inside and outside of the glass. Outer
  // weather caps and recessed returns are continuous around each bay.
  const normal=[(b[2]-a[2])/L,(a[0]-b[0])/L];
  const pt=(p,k,y)=>[p[0]+normal[0]*k,p[1]+y,p[2]+normal[1]*k];
  for(const side of [-.087,.087]){
   m.face(pt(a,side,0),pt(b,side,0),pt(b,side,.176),pt(a,side,.176),edge,metal);
   m.face(pt(a,side,h-.181),pt(b,side,h-.181),pt(b,side,h),pt(a,side,h),edge,metal)
  }
  m.face(pt(a,-.087,.176),pt(b,-.087,.176),pt(b,.087,.176),pt(a,.087,.176),accent,metal);
  m.face(pt(a,-.087,h-.181),pt(b,-.087,h-.181),pt(b,.087,h-.181),pt(a,.087,h-.181),edge,metal);
  beam(f,up(a,h-.293),up(b,h-.293),.033,.213,strip,luminous);
  if(rail){
   beam(f,up(a,1.06),up(b,1.06),.068,.194,gold,brushed);
   beam(f,up(a,.93),up(b,.93),.021,.122,edge,brushed)
  }
  const count=Math.ceil(L/(rail?2.33:2.84));
  for(let j=0;j<count;j++){
   const [x,y,z]=delta3(a,b,j/count);
   m.face([x-.094,y,z],[x+.094,y,z],[x+.094,y+h,z],[x-.094,y+h,z],edge,metal);
   m.face([x,y,z-.094],[x,y,z+.094],[x,y+h,z+.094],[x,y+h,z-.094],frame,metal)
  }
  const az=atan2(a[2]-b[2],b[0]-a[0]),[x,y,z]=delta3(a,b,.5);
  solid(x,z,L+.028,.182,y,y+h,'glass',az)
 }
 function opening(a,b,h,axis,centre,rise,radius=half){
  const A=a[axis]<b[axis]?a:b,B=A===a?b:a;
  const p=A.slice(),q=B.slice();p[axis]=centre-radius;q[axis]=centre+radius;
  glazing(A,p,h);glazing(q,B,h);
  for(const [x,y,z] of [p,q]){
   physical(m,x,z,.276,.276,y,y+h,accent,brushed);
   f.panel(x,y+rise/2,z,.296,rise-.096,.096,strip,luminous)
  }
  if(h>rise)beam(m,up(p,(rise+h)/2),up(q,(rise+h)/2),h-rise,.243,frame,brushed,'wall');
  beam(f,up(p,rise+.077),up(q,rise+.077),.062,.271,strip,luminous)
 }
 function atriumWall(t,r,i){
  const h=H[i+1]-r.y-.29;
  for(let j=0;j<16;j++){
   const a=r.a[j],b=r.a[(j+1)%16];
   if(t.i===3&&i===0){
    if(j===3)opening(a,b,h,0,84,5.11,3.115);else glazing(a,b,h)
   }else if(t.i===1&&j===15&&east&&i===first){
    opening(a,b,h,2,g,4.21)
   }else if(j===(t.i===0?15:t.i===1?7:t.i===3?7:3)){
    opening(a,b,h,t.sign?2:0,t.sign?g:0,i?4.21:5.11)
   }else glazing(a,b,h,frame,i>0);
   if(j%4===1){
    const s=out(a,r,-.031);
    rod(m,s[0],s[2],r.y,r.y+h,.204,stone,travertine,8);
    f.disc(s[0],r.y+.197,s[2],.225,.31,accent,brushed,10)
   }
  }
 }
 function deck104(t,y){
    const x=t.x,z=t.south,D=2.846,W=4.676;
    physical(m,x,z+D*.5,W,D+.006,y-.39,y,stone,travertine,'slab');
    far.panel(x,y-.184,z+D*.5,W,.381,D,band,metal);
    for(let i=0;i<17;i++)f.panel(x,y+.007,z+(i+.5)*D/17,W-.067,.014,D/17-.008,i%2?wood:0xa37955,oak);
    for(let s of sides){
       const X=x+s*W/2;
       glazing([X,y,z],[X,y,z+D],1.434,frame,true);
       m.pole([X,y-.311,z+D],[X,y-2.016,z],.107,gold,brushed,9)
    }
    glazing([x-W/2,y,z+D],[x+W/2,y,z+D],1.434,frame,true);
    solid(x+1.044,z+1.574,.621,.772,y,y+1.773,'telescope');
    solid(x-1.098,z+1.784,1.476,.582,y,y+.553,'bench');
    // Slatted headrest, bronze compass rail and windward post stay
    // inside the existing bench footprint. The scope keeps its full arc.
    solid(x-1.098,z+1.563,1.478,.123,y+.53,y+1.029,'bench');
    for(let i=-5;i<=5;i++){
       const u=x-1.098+i*.127;
       f.panel(u,y+.754,z+1.562,.112,.477,.089,i%3?wood:pearl,oak,0,[.064,0,0])
    }
    f.panel(x-1.098,y+.991,z+1.576,1.465,.071,.106,gold,brushed);
    const U=x+2.091;
    solid(U,z+.881,.171,1.16,y,y+1.349,'partition');
    for(let j=-3;j<=3;j++){
       const v=z+.881+j*.164;
       f.panel(U,y+.631,v,.089,1.262,.122,j%2?accent:wood,oak);
       f.panel(U-.048,y+1.143,v,.015,.153,.052,strip,luminous)
    }
    f.panel(U,y+1.296,z+.881,.163,.079,1.167,pearl,travertine);
    for(let j=-12;j<=12;j++)f.panel(x+j*.161,y+.034,z+.217,.022,.015,j%3?.084:.176,gold,brushed);
    f.panel(x-1.098,y+.484,z+1.784,1.476,.098,.582,wood,oak,.039);
    for(let s of sides)f.panel(x-1.098+s*.55,y+.224,z+1.784,.091,.45,.461,frame,brushed)
 }
 function crown(t,r){
  const {x,y,z,a}=r,underside=.274,roof=ctx.skin(underside),sgn=t.sign||1;
  const rim=[],inner=[],O=[x,y+[10.72,5.1,9.71,12.71,9.25,8.36,13.4,8.88][v],z];
  for(let i=0;i<16;i++){
   const p=a[i],u=(p[0]-x)/t.rx*sgn,w=(p[2]-z)/t.rz,hueAngle=atan2(w,u);
   const lift=[
    4.6+10.76*(1-u)*.5,5.74+1.56*u+1.09*w+.49*sin(2*hueAngle),
    8.29+3.48*sin(2*hueAngle),5.23+4.22*(.5+.5*cos(3*hueAngle)),
    4.56+8.74*abs(u),7.17+2.41*sin(hueAngle+t.i)+1.76*(1-w),
    4.92+.26*cos(2*hueAngle),4.53+6.21*abs(u+w*.53)
   ][v];
   rim.push(up(p,lift));
   const lip=delta3(O,rim[i],.433);
   if(v===6)lip[1]=O[1]-.688;
   inner.push(lip)
  }
  const cover=t.office.levels[t.n-1].roof104=[];
  function roofFace(A,B,C,D,col,mat){
   cover.push([A,B,C],[A,C,D]);
   m.face(A,B,C,D,col,mat);
   m.face(up(A,-underside),up(B,-underside),up(C,-underside),up(D,-underside),mat===softGlass?col:pearl,mat===softGlass?mat:plain);
   roof(A,B,C,D)
  }
  for(let j=0;j<16;j++){
   const k=(j+1)%16,A=a[j],B=a[k],P=rim[j],Q=rim[k],U=inner[j],W=inner[k];
   const h=P[1]-y;
   if(v===3||v===1||v===6){
    const span=out(P,r,.035),tip=out(Q,r,.035);
    m.face(up(span,-.867),up(tip,-.867),up(tip,-.703),up(span,-.703),v===3?accent:frame,brushed);
   }
   const dx=Q[0]-P[0],dz=Q[2]-P[2];
   // Sloping upper lights above a continuous glass guard. No fictitious
   // horizontal wall projects past the stepped/swept crown silhouette.
   const waist=3.28;
   if(j===3&&t.i!==2){
      opening(A,B,waist,0,t.x,2.775,1.133);
      deck104(t,y)
   }else glazing(A,B,waist,frame,true);
   m.face(up(A,waist),up(B,waist),Q,P,0x91bddf,clear);
   const n=Math.ceil(abs(Q[1]-P[1])/.42)||1;
   for(let i=0;i<n;i++){
    const mid=(i+.5)/n;
    solid(P[0]+dx*mid,P[2]+dz*mid,hypot(dx,dz)/n+.015,.115,y+waist,mix(P[1],Q[1],mid)-.17,'glass',atan2(-dz,dx))
   }
   m.panel(P[0],y+h/2,P[2],.212,h,.212,accent,brushed);
   const light=up(P,-.59),other=up(Q,-.59);
   m.face(out(up(P,-.52),r,.014),out(up(Q,-.52),r,.014),out(Q,r,.014),out(P,r,.014),band,plain);
   m.face(up(P,-.628),up(Q,-.628),up(Q,-.539),up(P,-.539),0xaedcff,luminous);
   if(v===6){
    // A glazed porcelain lantern. Segmented arches support two circular
    // cornices and a transparent skylight at the summit.
    const a=delta3(O,P,.821),b=delta3(O,Q,.821);
    a[1]=b[1]=O[1]-2.459;
    roofFace(P,a,b,Q,band,metal);
    roofFace(a,U,W,b,glass,shadedGlass);
    m.pole(P,a,.083,accent,brushed,6);m.pole(a,U,.083,accent,brushed,6);
    m.face(a,b,up(b,.128),up(a,.128),strip,luminous);
    far.face(P,a,b,Q,band);far.face(a,O,b,b,glass)
   }else{
    roofFace(P,U,W,Q,j%4===3?band:frame,metal);
    far.face(P,O,Q,Q,j%4===3?band:frame,metal)
   }
   if(v===3||v===4){
    // Individually collidable silver ribs / tapered double crests. Keep
    // the edge above the continuous observation glazing.
    const p=out(P,r,.03),g=v===3?1.25+.72*cos(3*j):.79+.53*cos(2*j);
    const base=P[1]-(v===3?1.26:.72);
    const size=v===3?.177:.115;
    physical(m,p[0],p[2],1.1*size,1.47*size,base,P[1]+g,accent,metal);
    m.panel(p[0],P[1]+g-.184,p[2],1.16*size,.124,1.53*size,0xcce9ff,luminous);
    const lo=[p[0]-size,base,p[2]-size],hi=[p[0]+size,base,p[2]+size];
    far.face(lo,hi,up(hi,P[1]+g-base),up(lo,P[1]+g-base),accent,metal)
   }
   roofFace(U,O,W,W,0xacd3dd,softGlass);
   // Radial blades and warm soffit, reflected in the glazed central oculus.
   if(v!==6)rail(f,up(P,-.356),up(U,-.356),.126,.071,frame,brushed);
   rail(f,up(U,-.358),up(W,-.358),.091,.046,strip,luminous);
   rail(f,up(U,-.285),up(O,-.285),.071,.038,accent,brushed);
   if(j%4===3)for(let b=1;b<5;b++){
    const u=b/5,x=delta3(A,B,u),q=delta3(P,Q,u);
    m.panel(x[0],(q[1]+y+waist)/2,x[2],.118,q[1]-y-waist,.118,accent,brushed)
   }
   far.face(A,B,other,light,bayCode(t,y,6),bay);
   far.face(light,other,Q,P,accent,metal);

  }
 }
 // Cantilevers follow the real edge of the glass at each storey. The
 // visible top and the landing skin always use the same triangle diagonal.
 // The light well and both sides used for transfers remain clear.
 const shell=[0xf2eee3,0xefe8d9,0xb3e2ec,0xdbe6f2,0xfff5e2,0xdfe8e6,0xf7f3ec,0xe6eef6][v];
 const copper=[0xbf8b4f,0xa17246,0x3b7d89,0xc4945e,0xb58c53,0xb6826c,0x315a87,0x927468][v];
 const coreTrim=[0x335975,0x526453,0x214861,0x284469,0x1e3648,0x556776,0x26456e,0x273c5c][v];
 const warmEdge=[0xffdfa3,0xffe6c9,0xb9f5fc,0xf8deb0,0xffe5b8,0xffd0af,0xd4f4ff,0xf6dabb][v];
 // A bevelled rail with the end grain hidden in the posts or next
 // member. No extra mesh, and no closed cylinder at every joint.
 function rail(batch,A,B,w,h,c,material=metal,d=c){
   const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],l=hypot(x,z),r=hypot(l,y);
   if(r<.0001)return;
   const dx=l?z/l:1,dz=l?-x/l:0;
   const u=(p,o,k)=>[p[0]+dx*w*o+dz*y*h*k/r,p[1]+l*h*k/r,p[2]+dz*w*o-dx*y*h*k/r];
   const a=u(A,-.5,0),b=u(A,.5,0),c0=u(A,0,1),p=u(B,-.5,0),q=u(B,.5,0),r0=u(B,0,1);
   batch.face(a,p,q,b,c,material);
   batch.face(b,q,r0,c0,d,material);
   batch.face(c0,r0,p,a,c,material)
 }
 function rim(r,j,s,t,dy=0){
   const A=r.a[(j+16)%16],B=r.a[(j+17)%16],x=B[0]-A[0],z=B[2]-A[2],u=t/hypot(x,z);
   return [A[0]+x*s+z*u,r.y+dy,A[2]+z*s-x*u]
 }
 function ledge(t,r,i,n){
   const top=i===1,wrap=t.i!==3,drop=top?[.644,.83,.557,.711,.902,.549,.776,.64][v]:
      [.432,.547,.313,.449,.537,.326,.502,.431][v];
   const skin=sheet(r.y+.016,drop);
   // The west return of B ends on facet 6. Facet 7 is its open bridge
   // portal, as is facet -1 on the opposite face at the east market.
   const west=t.i===0,low=wrap?(west||east&&i===first?0:-3):1,high=west?10:6;
   let last=null;
   const length=[3.121,2.759,2.492,2.489,3.157,2.744,2.354,2.881][v];
   for(let j=low;j<=high;j++){
      const count=j===3||j===7||j===-1?(v===5||v===2||v===7?6:3):1;
      for(let k=0;k<count+(j===high);k++){
         const u=k/count,s=j+u;
         const p=rim(r,j,u,.012),dx=p[0]-r.x,dz=p[2]-r.z,L=hypot(dx,dz);
         const U=dx/t.rx,Z=dz/t.rz;
         const corner=min(1,max(.164,(s-low)*.85),max(.164,(high+1-s)*.85));
         // Taper near the inner returns, rather than narrowing the portals.
         const bound=t.i<2&&U*t.sign<-.612?.78:1e3;
         let w=top?length:[1.39,1.822,.712,1.138,1.391,1.693,1.156,1.52][v],h=.016;
         const lobe=sin((U*2.4+Z*1.773)+n*.967+t.i*.944);
         if(v===0){w*=.862+.271*Z-.218*U*t.sign;h+=.237*(1.-U*U)}
         if(v===1){w*=n%2===0?1+.28*U:.923-.31*U}
         if(v===2){w*=.857+.33*lobe;h+=.445*lobe}
         if(v===3){w*=.931+.122*cos(PI*U);h+=.127*cos(PI*U)}
         if(v===4){w*=.952+.162*U*t.sign;h+=.562*abs(U)}
         if(v===5){w*=.867+.282*lobe;h+=.423*lobe}
         if(v===6){w*=.811+.35*Z}
         if(v===7){w*=.936+.165*(k%2?1:-1);h+=(j===3||j===7||j===-1)?.49*(k%2):.18}
         const reach=min(bound,corner*w,abs(U)>.5&&t.i<2?(28.787-abs(p[0]))*L/abs(dx):1e3);
         const point=(d,y)=>[p[0]+dx*d/L,p[1]+y,p[2]+dz*d/L];
         const cur={a:point(-.041,.016),b:point(reach,h),lip:point(reach+.012,h-drop*.668),
            lip2:point(reach+.014,h-drop*.766),foot:point(reach,h-drop),back:point(-.041,.016-drop)};
         if(last){
            const A=last,B=cur;
            const trim=v===7&&k%2?band:shell;
            skin(A.a,A.b,B.b,B.a);
            m.face(A.a,A.b,B.b,B.a,top?stone:band,metal);
            m.face(A.foot,A.back,B.back,B.foot,top?copper:coreTrim,top?oak:metal);
            m.face(A.b,A.lip,B.lip,B.b,trim,metal);
            m.face(A.lip,A.foot,B.foot,B.lip,coreTrim,metal);
            if(top||v===1||v===5){
               f.face(A.lip,A.lip2,B.lip2,B.lip,warmEdge,luminous);
               if(top){
                 const u=delta3(A.foot,A.back,.47),w=delta3(B.foot,B.back,.47);
                 f.face(up(u,-.014),up(w,-.014),up(delta3(w,B.back,.073),-.014),up(delta3(u,A.back,.073),-.014),warmEdge,luminous);
                 f.face(A.foot,up(A.foot,-.054),up(A.back,-.054),A.back,frame,brushed)
               }
            }
            if(top||n%2===0)far.face(A.b,A.foot,B.foot,B.b,trim,metal)
         }
         if(!last||j===high&&k===count)m.face(cur.a,cur.b,cur.foot,cur.back,coreTrim,metal);
         last=cur
      }
   }
 }
 // Form a triangular, sun-facing metal or stone return on the tangent of
 // one bay. A top and bottom coordinate belong to their own surveyed ring.
 function mullion(t,r,j,u,height,w,d,lean=0){
    const a=rim(r,j,u,.049),b=rim(r,j,u+w,.049),k=rim(r,j,u+w*.542,d);
    const A=up(rim(r,j,u-lean,.051),height),B=up(rim(r,j,u+w+lean,.051),height);
    const K=up(rim(r,j,u+w*.542,d*1.216),height);
    m.face(a,k,K,A,v===3?copper:stone,travertine);
    m.face(k,b,B,K,coreTrim,metal);
    const t1=delta3(a,k,.84),t2=delta3(A,K,.84);
    f.face(up(t1,.182),up(k,.182),up(K,-.106),up(t2,-.106),copper,brushed);
    shield(a,k,K,A);shield(k,b,B,K)
 }
 function lower(t,rings){
   if(t.i===2)return;
   const A=t.i===0,annex=t.i===3;
   const bands=[
      [1,5,9,first],[1,2,4,6,8,10,first],[1,6,first],[1,2,8,first],
      [1,5,9,first],[1,3,4,7,8,12,13],[1,4,7,10,first],[1,4,8,first]
   ][v];
   let n=0;
   for(let i of new Set(bands)){
      if(i>=t.n||annex&&i!==1&&i!==first&&i!==bands[2])continue;
      ledge(t,rings[i],i,n++)
   }
   if(annex)return;
   arcade(t,rings[0]);
   const face=A?7:15;
   const flutes=[2,3,2,6,3,2,4,3][v];
   if(v!==1&&v!==3&&v!==5&&v!==6)for(let j of [3,face]){
      for(let k=0;k<flutes;k++){
         const u=(k+.5)/flutes,d=v===3?.037:v===6?.061:.048;
         mullion(t,rings[0],j,u-d*.5,7.334,d,v===3?.289:.434,v===0||v===4?.087:0)
      }
      // The glazed podium reads as a tall, recessed lobby. The supports
      // splay out to meet the soffit without adding any ground footprints.
      if(v===0||v===4||v===7){
         for(let k of [-1,1]){
            const u=k===-1?.5/flutes:1-.5/flutes;
            for(let wing of [-1,1]){
               const p=rim(rings[0],j,u,.317,4.512),q=rim(rings[0],j,u+wing*.14,1.121,7.052);
               rail(m,p,q,.276,.151,copper,brushed,frame);brace(p,q,.281)
            }
         }
      }
   }
   // Keep the lower rooms open behind the blue glass. The fine seam is
   // on the skin; the leading edge and shadow return are real geometry.
   for(let j of [3,face]){
      const count=[2,3,3,6,2,2,4,4][v];
      for(let k=0;k<count;k++){
         const blade=(i)=>{
            const r=rings[i],z=(i-1)/max(first-1,1);
            let u=(k+.5)/count;
            if(v===0)u=.5+(u-.5)*(.612+.889*z);
            if(v===1)u=(k+1)/4+.049*sin((i-1)*PI*.5);
            if(v===2)u=.497+(u-.5)*.701+.236*sin(z*PI*1.53+.653*t.i-.78);
            if(v===4)u=.5+(u-.5)*1.64*cos(PI*(i-1)/4);
            if(v===5)u=.5+(u-.5)*1.26+.081*sin(i*.677);
            if(v===6)u=[.052,.333,.667,.948][k];
            if(v===7)u+=((i-1)%4<2?1:-1)*.072;
            u=max(.036,min(.964,u));
            const width=[.044,.051,.061,.026,.047,.033,.063,.069][v],h=(k%2?.444:.309);
            const d=v===3?.627:v===4?.669:h;
            const l=rim(r,j,u-width*.5,.029),q=rim(r,j,u+width*.5,.029);
            const m=rim(r,j,u,d);
            return [l,m,q]
         };
         let lo=blade(1);
         for(let i=1;i<min(15,t.n-1);i++){
            const hi=blade(i+1);
            if(!t.open.includes(i)){
               const bright=k%2===1||v===2?copper:shell;
               m.face(lo[0],lo[1],hi[1],hi[0],bright,metal);
               bladeBody(lo,hi);
               if(v===2||v===4||v===7){
                  const a=delta3(lo[1],lo[2],.132),b=delta3(hi[1],hi[2],.132);
                  m.face(lo[1],a,b,hi[1],shell,metal);
                  m.face(a,lo[2],hi[2],b,coreTrim,metal)
               }else m.face(lo[1],lo[2],hi[2],hi[1],v===6?0x39708e:coreTrim,metal)
            }
            lo=hi
         }
      }
   }
 }


 // The canopy has a continuous waterproof skin, a warm underside,
 // folded fascia and a narrow rain ledge. Its outer edge varies with
 // the section, so the eight streets do not share an entrance outline.
 function roofArc(u){
   const a=abs(u),rise=1-u*u;
   switch(v){
    case 0:return 1.546*rise*(1-.827*u);
    case 1:return a<=.41?1.121:a<=.71?.683*(.7-a)/.3+.461:.461*(1-a)/.3;
    case 2:return rise*(1.121+.729*sin(4.551*u));
    case 3:return 1.843*sqrt(max(0,rise));
    case 4:return .219*rise+1.69*max(0,1-2*abs(a-.5));
    case 5:return rise*(1.163+.801*cos(5.581*u));
    case 6:return 1.233*abs(sin((u+1)*PI*1.5));
    default:return .427*rise+1.157*(1-abs(2*(u*2.5+.5-floor(u*2.5+.5))-1))
   }
 }
 function porch(a,z,arc){
   const depth=[.351,.56,.387,.438,.561,.309,.542,.406][v];
   const put=ctx.skin(depth),brow=u=>{
      const e=1-u*u,h=arc(u);
      const length=[2.957+1.223*u,2.247+.976*e,2.378+1.295*sin(2.61*u),
         1.434+2.413*sqrt(e),1.06+3.349*abs(u),2.911+.859*cos(5.74*u),
         1.793+1.292*abs(sin((u+1)*PI*1.5)),1.716+.946*abs(sin(2.5*PI*u))][v];
      const lift=[1.181*u,-.14,.64*u,.26,.847*abs(u),.449*cos(6.13*u),.238,.623*abs(u)][v];
      const A=[a*u,h,z],B=[(a+[.433,.283,.389,.264,.597,.616,.231,.433][v])*u,h+lift,z+length];
      return {A,B,C:up(B,-depth),D:up(A,-depth)}
   };
   let p=brow(-1);
   for(let k=0;k<20;k++){
      const q=brow((k+1)/10-1);
      put(p.A,p.B,q.B,q.A);
      m.face(p.A,p.B,q.B,q.A,v===4||v===0?shell:band,metal);
      m.face(p.C,p.D,q.D,q.C,k%4===0?copper:wood,oak);
      m.face(p.B,p.C,q.C,q.B,v===7&&k%2?band:shell,metal);
      const a0=up(p.C,.109),b0=up(q.C,.109);
      rail(m,a0,b0,.089,.044,coreTrim);
      rail(f,up(a0,-.079),up(b0,-.079),.052,.023,warmEdge,luminous);
      if(k===0)m.face(p.A,p.D,p.C,p.B,coreTrim,metal);
      if(k===19)m.face(q.A,q.B,q.C,q.D,coreTrim,metal);
      if(k%2===0){
         const A=delta3(p.C,p.D,.111),B=delta3(p.C,p.D,.963);
         rail(f,up(A,-.069),up(B,-.069),.072,.069,gold,brushed,frame)
      }
      far.face(p.A,p.B,q.B,q.A,shell,metal);
      far.face(p.B,p.C,q.C,q.B,accent,metal);
      p=q
   }
   for(let s of sides){
      const anchor=[s*5.71,3.156,14.56];
      for(let j of [.713,.938]){
         const p=brow(j*s).C;
         rail(m,anchor,p,.225,.147,v===4?copper:accent,metal,frame);
         brace(anchor,p,.225)
      }
   }
 }


 // The lower chord is profiled in elevation. Each bridge carries an
 // independent soffit, with its actual underside available to Flight10.
 // No suspended fitting crosses the two glazed floor strips.
 function soffit(x0,x1,y,wide,main){
   const n=wide?28:16,bottom=wide?.466:.41,w=main?2.43:1.066;
   const thickness=.127,cast=ctx.skin(thickness);
   const colour=blend(coreTrim,band,.384);
   const station=(k,s)=>{
      const u=k/n,t=2*u-1,a=abs(t);
      const sag=[.681*sin(PI*u),.342+.286*abs(sin(PI*u*3)),.567+.297*s*sin(TAU*u),
         .974*(1.-t*t),.891*(1.-a),.39+.368*sin(2.5*PI*u+s*.64),
         .387+.276*abs(cos(TAU*u)),k%2?.667:.114][v];
      return [mix(x0,x1,u),y-bottom-.14-(main?1:.32)*sag*(wide?1.39:1),g+w*s]
   };
   for(let k=1;k<=n;k++){
      const a=station(k-1,-1),b=station(k-1,1),c=station(k,1),d=station(k,-1);
      const material=v===1||v===4||v===5?oak:metal;
      cast(up(a,thickness),up(b,thickness),up(c,thickness),up(d,thickness));
      // On the asymmetric soffit both physical and rendered triangles
      // are divided along a-c; the air above is outside the walkway.
      m.face(a,b,c,d,k%3===0?band:colour,material);
      for(let [p,q,s] of [[a,d,-1],[b,c,1]]){
         m.face(p,q,up(q,thickness),up(p,thickness),shell,metal);
         const A=[p[0],y-bottom-.022,p[2]],B=[q[0],y-bottom-.022,q[2]];
         if(main){
            const C=up(p,.081),D=up(q,.081);
            m.face(C,A,B,D,coreTrim,metal);
            solid((p[0]+q[0])*.5,p[2],q[0]-p[0]+.011,.076,min(p[1],q[1]),A[1],'beam');
            far.face(p,q,B,A,accent,metal)
         }
         const shift=(a,d,b=0)=>[a[0],a[1]+b,a[2]-s*d];
         f.face(shift(p,.151,-.012),shift(q,.151,-.012),shift(q,.205,-.012),shift(p,.205,-.012),warmEdge,luminous);
         if(main){
            const xx=v===7||v===4?k%2===0?1:.02:s>0?.28:.69;
            const u=delta3(up(p,.04),up(q,.04),xx);
            const arm=delta3(A,B,1-xx);
            rail(f,[u[0],u[1],u[2]+s*.062],[arm[0],arm[1],arm[2]+s*.062],.083,.055,copper,brushed,accent)
         }
      }
      const u=delta3(a,d,.066),t=delta3(b,c,.066);
      f.face(up(a,-.019),up(b,-.019),up(t,-.019),up(u,-.019),v%2?wood:copper,brushed)
   }
 }


 // Short envelope segments track both the rake of each exposed strut and
 // the lateral drift of the louvres. No collider spans a full window.
 function brace(A,B,w){
    const dx=B[0]-A[0],dz=B[2]-A[2],L=hypot(dx,dz),N=max(1,Math.ceil(L/.71));
    for(let i=0;i<N;i++){
       const a=delta3(A,B,i/N),b=delta3(A,B,(i+1)/N);
       solid((a[0]+b[0])/2,(a[2]+b[2])/2,L/N+w*.96,w+.012,min(a[1],b[1])-w/2,max(a[1],b[1])+w/2,'brace',atan2(-dz,dx))
    }
 }
 function bladeBody(lo,hi){
    const dx=lo[2][0]-lo[0][0]+hi[2][0]-hi[0][0],dz=lo[2][2]-lo[0][2]+hi[2][2]-hi[0][2];
    const angle=atan2(-dz,dx),c=cos(angle),s=sin(angle);
    const n=max(1,Math.ceil(hypot(hi[1][0]-lo[1][0],hi[1][2]-lo[1][2])/1.037));
    for(let k=0;k<n;k++){
       let x0=Infinity,x1=-Infinity,z0=x0,z1=x1;
       for(let p of [k/n,(k+1)/n])for(let j=0;j<3;j++){
          const [x,y,z]=delta3(lo[j],hi[j],p);
          const X=x*c-z*s,Z=x*s+z*c;
          x0=min(x0,X);x1=max(x1,X);z0=min(z0,Z);z1=max(z1,Z)
       }
       const x=(x0+x1)/2,z=(z0+z1)/2;
       solid(x*c+z*s,-x*s+z*c,x1-x0+.019,z1-z0+.016,mix(lo[0][1],hi[0][1],k/n),mix(lo[0][1],hi[0][1],(k+1)/n),'wall',angle)
    }
 }


 // A plinth follows the outward-facing bays only. Leave the two portal
 // faces, the concourse and the inner returns clear. The back of each
 // reveal coincides with the outside plane of the glazed shopfront.
 function arcade(t,r){
   if(![1,2,3,5,6].includes(v))return;
   const j0=t.i===0?3:-1;
   const shelter=v===3?ctx.skin(.362):null;
   const corner=k=>k>0&&k<4;
   const wall=v===1?0xd3bca3:v===3?0x213c57:v===5?0x8b5145:0x245a78;
   for(let k=0;k<=4;k++){
     const j=j0+k,a=r.a[(j+16)%16],b=r.a[(j+17)%16],isTip=corner(k);
     const L=hypot(b[0]-a[0],b[2]-a[2]),ang=atan2(a[2]-b[2],b[0]-a[0]);
     const p=(u,y,d)=>rim(r,j,u,d,y);
     const cover=(l,h,lo,hi,d)=>{
        const a=p((l+h)/2,(lo+hi)/2,.5*d);
        solid(a[0],a[2],(h-l)*L+.014,d+.023,lo,hi,'wall',ang)
     };
     const strip=(batch,l,h,lo,hi,d,c,mat=metal)=>{
        batch.face(p(l,lo,d),p(h,lo,d),p(h,hi,d),p(l,hi,d),c,mat)
     };
     const panel=(l,h,lo,hi,d,c,mat=travertine)=>{
        const A=p(l,lo,d),B=p(h,lo,d),C=p(h,hi,d),D=p(l,hi,d);
        m.face(A,B,C,D,c,mat);
        m.face(A,D,p(l,hi,.041),p(l,lo,.041),c,mat);
        m.face(C,B,p(h,lo,.041),p(h,hi,.041),c,mat);
        if(lo>.12)m.face(A,p(l,lo,.041),p(h,lo,.041),B,coreTrim,metal);
        if(hi<7.106)m.face(C,p(h,hi,.041),p(l,hi,.041),D,c,mat);
        cover(l,h,lo,hi,d)
     };
     // With two mitred returns make an unbroken corner. A narrow metal
     // joint keeps the individual stone/ceramic modules legible up close.
     const joint=(y0,y1,d,c)=>{
        if(!k)return;
        const A=p(0,y0,d),B=rim(r,j-1,1,d,y0),C=up(B,y1-y0),D=up(A,y1-y0);
        m.face(A,B,C,D,c,metal);shield(A,B,C,D)
     };
     if(v===1){
        const ivory=0xede5cf,beige=0xb29477;
        if(isTip){
           panel(.001,.999,.017,7.343,.488,k===2?beige:ivory);joint(.017,7.343,.488,wall);
           for(let i=0;i<7;i++){
              strip(f,.008,.992,.412+i*.961,.435+i*.961,.495,wall);
           }
           if(k===2){
              panel(.11,.89,.954,5.978,.539,coreTrim,metal);
              for(let i=0;i<5;i++){
                 const u=(i+.5)/5;
                 rail(f,p(.14+u*.72,1.239,.547),p(.14+u*.72,5.658,.547),.091,.053,copper,brushed,gold)
              }
           }
           continue
        }
        // Recessed two-storey masonry loggia with a real soffit, an
        // arched intrados, individual voussoirs and a lit brass liner.
        joint(.014,7.341,.488,wall);
        const n=j===3?2:3,w=.43/L;
        for(let i=0;i<=n;i++){
           const u=i/n,l=max(0,u-w),h=min(1,u+w);
           panel(l,h,.026,7.331,.488,ivory);
           panel(l,h,.021,.496,.566,wall);
           panel(l,h,3.121,3.331,.587,beige);
           strip(f,l,h,3.252,3.291,.594,gold,brushed)
        }
        for(let i=0;i<n;i++){
           const l=i/n+w,h=(i+1)/n-w;
           const bend=(u,d,offset)=>p(mix(l,h,(1-cos(PI*u))*.5),3.219+2.608*sin(PI*u)+offset,d);
           for(let a=0;a<8;a++){
              const u=a/8,s=(a+1)/8,A=bend(u,.488,0),B=bend(s,.488,0);
              m.face(A,B,p(.5*(l+h)-.5*(h-l)*cos(PI*s),7.332,.488),
                 p(.5*(l+h)-.5*(h-l)*cos(PI*u),7.332,.488),ivory,travertine);
              m.face(A,bend(u,.053,0),bend(s,.053,0),B,wall,travertine);
              f.face(bend(u,.499,0),bend(s,.499,0),bend(s,.499,.305),bend(u,.499,.305),a%2?beige:wall,travertine);
              f.face(bend(u,.411,-.016),bend(s,.411,-.016),bend(s,.476,-.016),bend(u,.476,-.016),warmEdge,luminous)
           }
           // Nothing protrudes beyond the .5 m deep stone jambs.
           cover(l,h,3.219,7.332,.494)
        }
        strip(f,0,1,6.519,6.62,.495,beige,brushed);
        strip(f,0,1,6.65,6.69,.498,0xfbf0dc,brushed)
     }else if(v===2){
        if(!isTip)continue;
        for(let n=0;n<4;n++){
           const level=i=>(n?4.123+.663*n:.38)+.397*sin((i-.566)*1.494);
           const d=.47+.098*n;
           const a=level(k),b=level(k+1),h=n?.278:.464;
           const A=p(0,a,d),B=p(1,b,d),C=up(B,h),D=up(A,h);
           m.face(A,B,C,D,n===3?accent:coreTrim,metal);
           m.face(B,A,p(0,a,.046),p(1,b,.046),copper,metal);
           m.face(C,D,p(0,a+h,.046),p(1,b+h,.046),accent,metal);
           f.face(A,B,up(B,.043),up(A,.043),warmEdge,luminous);
           cover(0,1,min(a,b),max(a,b)+h,d);
           if(k>1)joint(a,a+h,d,accent)
        }
     }else if(v===3){
        // A projecting curved rainwalk turns the corner. The sprung edge
        // picks up the brass flutes of the double-height music room.
        const station=(i,l)=>{
            const I=(j+i+16)%16;
            const a=r.a[I],E=rim(r,I-1,1,1),F=rim(r,I,0,1);
            const X=(E[0]+F[0])*.5-a[0],Z=(E[2]+F[2])*.5-a[2],d=l/(X*X+Z*Z);
            return [a[0]+X*d,4.278+.339*sin((k+i)*PI/5),a[2]+Z*d]
        };
        const A=station(0,.023),B=station(0,1.99),C=station(1,1.99),D=station(1,.023);
        const lo=p=>up(p,-.362);
        shelter(A,B,C,D);
        m.face(A,B,C,D,frame,metal);
        m.face(lo(A),lo(B),lo(C),lo(D),copper,oak);
        m.face(B,C,up(C,-.139),up(B,-.139),shell,metal);
        m.face(up(B,-.291),up(C,-.291),lo(C),lo(B),shell,metal);
        m.face(up(B,-.139),up(C,-.139),up(C,-.291),up(B,-.291),coreTrim,metal);
        if(k===0)m.face(A,B,lo(B),lo(A),frame,metal);
        if(k===4)m.face(D,C,lo(C),lo(D),frame,metal);
        f.face(up(B,-.369),up(C,-.369),up(delta3(C,D,.102),-.369),up(delta3(B,A,.102),-.369),warmEdge,luminous);
        for(let i=0;i<(isTip?2:7);i++){
           const u=(i+.5)/(isTip?2:7);
           rail(f,up(delta3(B,C,u),-.379),up(delta3(A,D,u),-.379),.078,.053,frame)
        }
        if(isTip){
           panel(.002,.998,.014,7.202,.25,0x1d3145,metal);
           joint(.014,7.202,.25,band)
        }else{
           panel(0,1,.023,.727,.179,coreTrim,metal);
           panel(0,1,5.433,7.228,.197,coreTrim,metal)
        }
        const n=isTip?4:12;
        for(let i=0;i<n;i++){
           const u=(i+.5)/n,a=k+u;
           const base=isTip?.263:3.82+1.347*abs(sin(a*6.83)),c=isTip||i%3?0xd1a771:accent;
           const d=.436+.25*cos(a*2.447)**2;
           const l=u-.196/n,h=u+.196/n;
           panel(l,h,base,7.238,d,c,metal);
           if(isTip)strip(f,l,h,base+.28,base+1.074+.71*cos(1.64*a),d+.01,warmEdge,luminous)
        }
     }else if(v===5){
        if(isTip){
           panel(.001,.999,.012,7.227,.322,wall);joint(.012,7.227,.322,wall);
           for(let k=0;k<9;k++){
              strip(f,.007,.993,.937+.672*k,.969+.672*k,.33,0x573731,brushed);
              for(let i=0;i<2;i++){
                 const l=.011+.5*i;
                 strip(f,l,l+.478,.976+.672*k,1.485+.672*k,.327,[0xa86447,0x754039,0xaa6b50][(k+i)%3],travertine)
              }
           }
        }else{
           panel(0,1,.015,.923,.296,wall);
           panel(0,1,5.96,7.204,.251,wall);
           const n=8;
           for(let i=0;i<n;i++){
              const l=i/n,h=(i+1)/n;
              if(i<2||i>5)panel(l,h,.917,6.395,.291,i%2?0x744337:wall,travertine);
              const top=i%2===0?6.749:4.375;
              {
                 const A=p(l,top,.322),B=p(h,i%2===0?4.375:6.749,.322);
                 rail(m,A,B,.229,.124,0xc4855a,metal,0x6b4b48);
                 rail(m,up(A,-2.37),up(B,-2.37),.166,.091,copper,metal,0xb66746)
              }
              cover(l,h,2.005,6.899,.446)
           }
           for(let k=0;k<5;k++){
              const Y=k===0?1.976:k===1?4.34:5.622+(k-2)*.494;
              beam(m,p(0,Y,.369),p(1,Y,.369),.161,.327,k>1?0xbb7856:0x5d453f,metal,'wall');
              strip(f,0,1,Y-.073,Y-.051,.54,k===1?warmEdge:copper,k===1?luminous:brushed)
           }
        }
     }else if(v===6){
        // A hand-set ceramic corner. Shift the glazed openings between
        // courses so the base and the top read as one sculpted object.
        const nc=isTip?2:8;
        for(let i=0;i<nc;i++){
           const q=i/nc,u=(i+.5)/nc,l=q+.012/L,h=(i+1)/nc-.012/L;
           const opening=!isTip&&i>=1&&i<nc-1;
           const bottom=(i===3||i===4)?.54:i%3===0?2.118:.967;
           const top=(i===3||i===4)?6.392:i%3===0?4.059:5.506;
           for(const [lo,hi] of opening?[[.022,bottom],[top,7.218]]:[[.022,7.218]]){
              const d=.296+.169*(1+cos((k+u)*6.707));
              panel(l,h,lo,hi,d,i%2?0xe9e2ce:0xb9d5d4);
              const n=Math.ceil((hi-lo)/.994);
              for(let z=0;z<n;z++){
                 const y=mix(lo,hi,z/n),w=mix(lo,hi,(z+1)/n);
                 const c=hash(k+i*23+14,z*13);
                 const glaze=[0x2c5d75,0x548f9c,0xbed8cf,0xe5eee3,0x24516e][floor(c*4.999)];
                 const A=p(l,y+.024,d+.01),B=p(h,y+.024,d+.01),C=p(h,w-.024,d+.01),D=p(l,w-.024,d+.01);
                 const M=p(u,mix(y,w,.51),d+.093);
                 f.face(A,B,M,M,glaze,brushed);
                 f.face(B,C,M,M,blend(glaze,coreTrim,.229),brushed);
                 f.face(C,D,M,M,blend(glaze,shell,.433),brushed);
                 f.face(D,A,M,M,glaze,brushed)
              }
           }
        }
        joint(.022,7.195,.289,wall)
     }
   }
 }


 // A vaulted, top-lit concourse. The east and west mouths are aligned
 // with the lobby openings. The third entrance only exists on odd plots.
 function hall(){
  const a=5.71,front=14.56,end=15.92,rear=g-half,south=g+half;
  const H0=5.91,arc=u=>H0+roofArc(u),vault=ctx.skin(.246);
  porch(a,end,arc);
  const faceAt=(u,z)=>[u*a,arc(u),z];
  for(let i=0;i<20;i++){
   const u=i*.1-1,w=u+.1;
   const A=faceAt(u,rear),B=faceAt(w,rear),C=faceAt(w,end),D=faceAt(u,end);
   const sky=abs(u+.05)<.41;
   vault(A,D,C,B);
   for(const [p,q,r,s] of [[A,D,C,B],[up(A,-.246),up(B,-.246),up(C,-.246),up(D,-.246)]]){
    m.face(p,q,r,s,sky?0x9abfc4:stone,sky?softGlass:travertine)
   }
   m.face(D,C,up(C,-.246),up(D,-.246),accent,brushed);
   m.face(up(A,-.246),up(B,-.246),B,A,band,plain);
   for(const z of [rear,front]){
    const p=faceAt(u,z),q=faceAt(w,z),h=H0-.35;
    m.face([p[0],h,z],[q[0],h,z],up(q,-.246),up(p,-.246),0xb5d3da,softGlass);
    solid((p[0]+q[0])/2,z,a*.1,.137,h,max(p[1],q[1])-.21,'glass')
   }
   if(i%2===0){
    f.pole(up(A,-.294),up(D,-.294),.049,wood,oak,6);
    f.pole(up(A,.02),up(D,.02),.041,frame,brushed,6)
   }
   for(const z of [rear,3.53,7.64,11.02,14.494,15.87]){
    const p=up(faceAt(u,z),-.315),q=up(faceAt(w,z),-.315);
    rail(f,p,q,.172,.109,frame,brushed,band);
    if(z>7)rail(f,up(p,-.033),up(q,-.033),.042,.026,strip,luminous)
   }
   far.face(A,D,C,B,sky?glass:stone,plain)
  }
  opening([-a,0,front],[a,0,front],H0-.35,0,0,4.31,2.66);
  if(triple)opening([-a,0,rear],[a,0,rear],H0-.35,0,0,4.61);
  else glazing([-a,0,rear],[a,0,rear],H0-.35);
  for(const s of sides){
   const x=a*s;
   glazing([x,0,south],[x,0,front],H0-.246);
   physical(m,(a+portal)*.5*s,g,portal-a,2*half,H0-.246,H0,stone,travertine,'slab');
   for(const z of [rear,south])glazing([x,0,z],[s*portal,0,z],H0-.246);
   for(const z of [south,9.57,front]){
    rod(m,x,z,0,H0-.24,.189,accent);
    f.disc(x,.232,z,.202,.434,frame,brushed,12)
   }
   m.panel(s*2.478,2.082,front,.089,4.164,.26,frame,brushed);
   solid(s*2.478,front,.089,.26,0,4.164);
   f.panel(s*2.478,2.16,front+.156,.047,3.66,.085,strip,luminous);
   f.panel(s*1.411,.014,9.327,.049,.017,12.918,gold,brushed);
   for(let i=0;i<6;i++)f.panel(s*1.22,.011,15.32+i*.64,.056,.017,.373,frame,plain)
  }
  if(triple){
   const d=rear-northEnd;
   physical(m,0,(rear+northEnd)*.5,2*half,d,4.735,4.953,band,plain,'slab');
   for(const s of sides)glazing([s*half,0,northEnd],[s*half,0,rear],4.735);
   far.panel(0,2.46,(rear+northEnd)/2,half*2,4.92,d,glass)
  }
  far.panel(0,2.81,(front+rear)/2,2*a,5.62,front-rear,glass);
  far.panel(0,2.81,g,portal*2,5.62,half*2,glass);
  m.panel(0,4.936,front+.132,5.32,1.26,.136,accent,brushed);
  R8.plaque(group,0,4.936,front+.209,towers[0].office.name+'  ·  '+towers[1].office.name,'A    /    B     •     '+(first+1)+'F    /    SKY MARKET',4.72,0,{bg:'#173c40',rim:'#f6ce87'});
  // Thin suspended blades wind around a skylight. Safe to walk under.
  for(let i=0;i<36;i++){
   const t=i*TAU/36;
   const orbit=[1,.91+.31*cos(3*t),1-.26*sin(2*t),.67+.43*abs(cos(4*t)),.97-.34*cos(2*t),.91+.19*cos(5*t),1,.82+.27*cos(4*t)][v];
   const x=1.82*cos(t)*orbit,z=9.3+1.515*sin(t)*orbit;
   const h=4.364+[.62*sin(2*t),.39*cos(3*t),1.75*(i/36-.5),.94*cos(4*t),.728*abs(sin(t)),.73*sin(3*t),.797*(i%2-.5),.73*cos(2*t)][v],top=arc(x/a)-.38;
   f.pole([x,h+.39,z],[x,top,z],.009,accent,brushed,5);
   if(v===1||v===4||v===6){
    f.pole([x,h-.349,z],[x,h+.39,z],.063,gold,brushed,6);
    for(let k=0;k<7;k++){
     const edge=n=>[x+.139*cos(n*TAU/7),h-.178,z+.139*sin(n*TAU/7)];
     f.face([x,h-.467,z],edge(k),[x,h+.016,z],edge(k+1),i%3?hue:strip,i%3?brushed:luminous)
    }
   }else f.panel(x,h,z,.225,.924,.041,i%3?accent:strip,i%3?brushed:luminous,0,[0,-t+.43,.117]);
   solid(x,z,.235,.11,h-.49,top,'wall',-t+.43)
  }
 }
 function bridge(i){
  const y=H[i],market=i===first,spur=market&&triple;
  const bottom=y-.41,roof=y+4.57;
  soffit(-portal,portal,y,false,market);
  const rear=g-half,south=g+half;
  function deck(x,z,w,d,glazed=false){
   physical(m,x,z,w,d,glazed?y-.097:bottom,y,glazed?0x80acda:stone,glazed?shadedGlass:travertine,'slab');
   far.panel(x,y-.258,z,w,.516,d,band);
   if(!glazed)f.panel(x,bottom-.027,z,w-.04,.048,d-.074,accent,brushed)
  }
  if(market)deck(0,g,portal*2,half*2);
  else{
   deck(0,g,portal*2,2.36);
   for(const k of sides){
    deck(0,g+k*1.744,portal*2,1.128,true);
    deck(0,g+k*2.474,portal*2,.332);
    for(let j=-3;j<=3;j++)f.panel(j*2,y-.05,g+k*1.744,.048,.104,1.132,accent,brushed)
   }
  }
  physical(m,0,g,2*portal,half*2,roof-.182,roof,band,plain,'slab');
  far.panel(0,roof-.186,g,2*portal,.396,half*2,band);
  far.panel(0,y+2.06,g,portal*2,4.2,half*2,0x739bd4,clear);
  // Side trusses bow out in elevation. The bottom edge is a light ribbon.
  function side(a,b){
   glazing(a,b,roof-y-.182,frame,true);
   const n=Math.ceil(hypot(a[0]-b[0],a[2]-b[2])/1.48);
   beam(m,up(a,-.218),up(b,-.218),.446,.259,frame,brushed);
   beam(m,up(a,-.178),up(b,-.178),.085,.281,strip,luminous);
   beam(f,up(a,4.165),up(b,4.165),.058,.247,strip,luminous);
   beam(far,up(a,-.216),up(b,-.216),.198,.163,strip,luminous);
   for(let j=0;j<n;j++){
    const p=delta3(a,b,j/n),q=delta3(a,b,(j+1)/n);
    const rise=u=>{
     const r=u/n;
     if(v===1)return market?(u%3?.749:3.899):2.249+1.51*cos(r*TAU);
     if(v===7)return market?(u%2?3.757:.639):3.99-(u%2)*1.49;
     if(v===2||v===5)return market?2.239+1.81*sin(r*TAU):3.2+.86*cos(r*TAU);
     if(v===3)return market?3.95-2.341*sin(PI*r):3.99-1.54*abs(2*r-1);
     if(v===4)return market?.479+3.479*(1-abs(2*r-1)):3.989-(u%2)*1.581;
     if(v===6)return market?.486+3.167*abs(sin(r*PI*3)):1.95-.884*cos(PI*r*4);
     return market?.3+3.611*sin(PI*r):3.97-1.551*sin(r*TAU)**2
    };
    const A=up(p,rise(j)),B=up(q,rise(j+1));
    rail(m,A,B,.294,.153,shell,metal,copper);
    if(j%2===1)rail(f,A,up(p,4.44),.069,.032,frame,brushed);
    if(!market&&j%3===0)rail(m,up(p,.294),B,.152,.077,band,metal)
   }
  }
  side([-portal,y,south],[portal,y,south]);
  if(spur){
   for(const s of sides){
    side([s*half,y,rear],[s*portal,y,rear]);
    side([s*half,y,rear],[s*half,y,northEnd])
   }
   const d=rear-northEnd;
   deck(0,(rear+northEnd)/2,2*half,d);
   physical(m,0,(rear+northEnd)/2,2*half,d,roof-.18,roof,band,plain,'slab');
   far.panel(0,y+2.09,(rear+northEnd)/2,2*half,4.55,d,glass)
  }else side([-portal,y,rear],[portal,y,rear]);
  for(const k of sides){
   f.panel(0,y+.005,g+k*.999,portal*2,.009,.054,gold,brushed);
   f.panel(0,roof-.244,g+k*1.197,portal*2,.054,.093,strip,luminous)
  }
  for(let j=-5;j<=5;j++){
   const x=1.361*j;
   f.panel(x,roof-.276,g,.083,.199,5.2,wood,oak);
   for(const s of sides)f.panel(x,y+.007,g+s*.768,.097,.012,.248,ink,brushed,0,[0,.626*s,0])
  }
 }
 // Camera positions stay local until the last step, including views for a
 // block that has been turned round to face the opposite side of a street.
 function cameraAt(pos,aim,fov){
  Trips.gaze(world(...pos),world(...aim),fov)
 }
 function lookout(label,pos,heading,angle=-.138,wide=61,scope104=false){
  let lens=0;
  const zoom=[wide,34,16],title=city+' · '+label;
  Trips.begin({kind:'twinScope',title,...(scope104?{scope104:true}:{}),buttons:[
   ['KeyQ',()=>['广角','中焦','远摄'][lens],()=>{lens=(lens+1)%3}],
   ['KeyF','拍照',()=>Trips.snapshot(title),'main'],['KeyE','离开',()=>Trips.leave()]],
   tick(){Trips.status(label+'　'+zoom[lens]+'°','拖动环顾，切换焦段。拍下的照片会收进纪念册。')},
   lens(){
    const s=Trips.active,t=heading-s.pan,b=max(-1.29,min(1.15,angle+s.tilt));
    cameraAt(pos,[pos[0]+20*sin(t)*cos(b),pos[1]+20*sin(b),pos[2]+20*cos(t)*cos(b)],zoom[lens])
   }
  })
 }
 function modelTour(x,z){
  let shot=0,clock=0,run=true;
  const labels=['沙盘近看','临街全景','双桥同框','塔顶俯瞰'];
  const main=towers.find(t=>t.n===N),h=H[N-1],title=city+' · '+theme+'建筑镜头';
  Trips.begin({kind:'twinSurvey',title,buttons:[
    ['KeyQ','换机位',()=>{shot=(shot+1)%4;clock=0;Trips.active.pan=Trips.active.tilt=0}],
    ['Space',()=>run?'定格':'缓移',()=>{run=!run}],
    ['KeyF','拍照',()=>Trips.snapshot(title+' · '+labels[shot]),'main'],['KeyE','返回大堂',()=>Trips.leave()]],
   tick(dt){if(run)clock+=dt;Trips.status(labels[shot]+'　'+(shot+1)+' / 4','拖动调整方位，换镜头看真实建筑与微缩模型。')},
   lens(){
    const s=Trips.active,a=.29+.23*sin(clock*.19)-s.pan*.32,p=s.tilt;
    if(shot===0)cameraAt([x+2.09*sin(a),2.412+p*.37,z+2.09*cos(a)],[x,1.544,z],52);
    if(shot===1)cameraAt([min(31,26*sin(a)*2),9.3+3.2*p,43.2],[0,H[first]-.41,g],80);
    if(shot===2)cameraAt([sin(a)*20,H[first]+14+10*p,38.2],[0,(H[second]+H[first])*.5,g],65);
    if(shot===3)cameraAt([main.x+24*sin(a),h+36+9*p,main.z+29*cos(a)],[0,h*.643,g],55)
   }
  })
 }
 // The three enamel discs are real in-world targets suspended inside the
 // upper bridge. The alignment check compares angular displacement, not time.
 function lensHunt(){
  const y=H[second],eye=[0,y+1.57,g-1.52],dz=3.719;
  const targets=[[-3.62,2.92,0xf09b56,'橘日'],[.23,3.364,0xa6dbc3,'青叶'],[3.67,2.734,0xebe1ad,'月轮']];
  for(const [x,h,col] of targets){
   const z=eye[2]+dz;
   f.pole([x,y+h,z],[x,y+4.385,z],.024,accent,brushed,6);
   f.hoop(x,y+h,z,.352,.029,gold,brushed,'z',22);
   f.pole([x,y+h,z-.036],[x,y+h,z+.036],.219,col,luminous,18);
   for(let j=0;j<6;j++){
    const a=j*PI/3;
    f.panel(x+.27*cos(a),y+h+.27*sin(a),z,.098,.05,.052,accent,brushed,0,[0,0,a])
   }
   solid(x,z,.771,.119,y+h-.389,y+4.389)
  }
  ctx.action(0,y,g-.71,1.937,'云桥寻光 · 对准三枚吊饰',()=>{
   let idx=0,correct=0,total=0;
   const title=theme+' · 云桥寻光';
   function diff(){
    const s=Trips.active,[x,h]=targets[idx];
    const da=atan2(x,dz)+s.pan,db=atan2(h-1.57,hypot(x,dz))-(.19+s.tilt);
    return {da,db,err:hypot(da,db)}
   }
   function hit(){
    if(correct===3){Trips.snapshot(city+' · '+title);return}
    total++;
    if(diff().err>.069)return;
    correct++;if(correct<3)idx++;
   }
   Trips.begin({kind:'twinHunt',title,buttons:[
     ['KeyF',()=>correct===3?'拍照':'锁定',hit,'main'],['KeyR','再来一次',()=>{correct=idx=total=0}],
     ['KeyE','离开',()=>Trips.leave()]],
    tick(){
     const {da,db,err}=diff();
     const hint=err<=.069?'已对准 · 按 F 锁定':(abs(da)>.045?da>0?'向左':'向右':'')+(abs(db)>.045?db>0?' 抬高':' 降低':'');
     Trips.status(correct===3?'三枚集齐 · 尝试 '+total+' 次':targets[idx][3]+'　'+correct+' / 3　'+hint,
      correct===3?'按 F 收进纪念册，或按 R 重玩。':'拖动画面或使用方向键，依次把吊饰对准画面中央。',correct/3)
    },
    lens(){
     const s=Trips.active;
     s.pan=max(-1.21,min(1.21,s.pan));s.tilt=max(-.47,min(.76,s.tilt));
     const a=-s.pan,b=.19+s.tilt;
     cameraAt(eye,[10*sin(a),eye[1]+10*Math.tan(b),eye[2]+10*cos(a)],correct===3?65:47)
    }
   })
  })
 }
 function lift(t,i){
  const y=H[i],x=t.x,z=t.lz;
  const h=i===t.n-1?3.53:i===0?5.764:4.316;
  const back=t.north+.326;
  physical(m,x,(z+back)*.5,4.257,z-back,y,y+h,frame,plain);
  f.panel(x,y+1.518,z+.009,3.612,3.008,.025,ink,brushed);
  for(const s of sides){
   f.panel(x+s*.566,y+1.291,z+.042,1.117,2.582,.054,0x998c7e,brushed);
   f.panel(x+s*1.21,y+1.319,z+.067,.093,2.653,.104,gold,brushed);
   f.panel(x+s*1.345,y+1.322,z+.036,.046,2.641,.089,strip,luminous);
   for(let j=0;j<6;j++)f.panel(x+s*(1.478+j*.115),y+h/2,z+.065,.07,h,.11,wood,oak);
   for(let j=0;j<3;j++)f.panel(x+s*(.098+j*.065),y+1.31,z+.079,.018,2.563,.015,gold,brushed)
  }
  f.panel(x+1.625,y+1.24,z+.13,.25,.523,.038,ink,brushed);
  for(const j of sides)f.pole([x+1.625,y+1.24+.115*j,z+.15],[x+1.625,y+1.24+.115*j,z+.173],.063,j>0?strip:gold,luminous,10);
  f.panel(x,y+2.66,z+.073,2.324,.061,.077,gold,brushed);
  f.panel(x,y+2.97,z+.094,1.567,.465,.07,ink,plain);
  // Real storey numbers as segmented luminous inlays, one batch, no atlases.
  const segments=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgcde','abc','abcdefg','abfgcd'];
  const number=String(i+1)+'F';
  for(let j=0;j<number.length;j++){
   const glyph=number[j]==='F'?'afge':segments[+number[j]],u=(j-(number.length-1)/2)*.301;
   for(const [s,dx,dy,width,height] of [['a',0,2,2,0],['b',1,1,0,2],['c',1,-1,0,2],['d',0,-2,2,0],['e',-1,-1,0,2],['f',-1,1,0,2],['g',0,0,2,0]]){
    if(glyph.includes(s))f.panel(x+u+dx*.083,y+2.97+dy*.081,z+.138,width*.077+.023,height*.077+.023,.013,strip,luminous)
   }
  }
  if(i===0&&t.i!==3){
   m.panel(x,y+4.063,z+.089,3.785,.997,.115,accent,brushed);
   R8.plaque(group,x,y+4.063,z+.15,t.office.name,t.key+'    /    1 — '+t.n+' F',3.55,0,{bg:'#20393b'})
  }
  ctx.action(x,y,t.stop,2.217,t.key+' 座电梯 · '+(i+1)+'F',()=>TwinOffices104.select(t.office,i))
 }
 function planter(x,y,z,r,tree=false){
  const h=tree?.719:.57,n=tree?14:10;
  m.disc(x,y+h/2,z,r,h,stone,travertine,n);
  solid(x,z,1.9*r,1.9*r,y,y+h,'seat');
  f.disc(x,y+h-.046,z,r+.027,.071,gold,brushed,n);
  m.disc(x,y+h+.008,z,r*.904,.038,0x544036,plain,n);
  if(tree){
   rod(m,x,z,y+h,y+3.22,.139,wood,oak,8);
   // Small kentia palms in the raised planters. Each leaf has a separate
   // drooping tip, folded blade and three staggered cuts along the edge.
   const seed=(x*41+z*61)|0;
   const c0=[0x284f3b,0x3a6645,0x3d6d52,0x32614b][v%4];
   const c1=[0x7e9c55,0x749b62,0x95a666,0x89ac65][v%4];
   const n=14+(v%2),tilt=hash(seed,3)*TAU;
   for(let i=0;i<n;i++){
      const a=tilt+i*2.401+.34*hash(seed,i*93),t=i/n,dx=cos(a),dz=sin(a);
      const R=(1.526+.63*hash(seed,i*5))*(1-.589*t*t);
      const base=y+2.812+.412*t,h=1.127+.896*t+.264*hash(seed,i*23);
      const sag=1.587-.913*t;
      const c=blend(c0,c1,.142+.511*t+.267*hash(seed,i*7));
      const w=.209+.144*hash(seed,i*29),roll=.602-.811*hash(seed,i*11);
      const pt=(u,s,cut=0)=>{
         const k=w*s*(u<.642?sin(PI*min(.49,u*.866)):max(0,(1-u)*2.54));
         const d=u*R+cut;
         return [x+d*dx-k*dz,base+h*u*(2-u)-sag*u*u*u+k*roll-.364*abs(k),z+d*dz+k*dx]
      };
      for(let j=0;j<4;j++){
         const l=j/4,u=(j+1)/4;
         const A=pt(l,0),D=pt(u,0);
         for(const s of sides){
            const B=pt(l,s,0),C=pt(u,s,u<1?.052:0),F=pt((l+u)*.5,s*.56,-.03);
            const col=s>0?c:blend(c,c0,.419);
            if(j===3)m.face(A,B,D,D,col);
            else if(j===0)m.face(A,C,D,D,col);
            else m.face(A,B,C,D,col);
            if(j>0)f.face(F,pt(l,s*.926,.051),pt(l+.168,s*1.424,.059),pt(l+.135,s,.045),blend(c,c1,.358))
         }
      }
   }


   far.disc(x,y+1.27,z,.157,2.56,wood,plain,5);
   for(let i=0;i<8;i++){
    const point=(j,q,h)=>[x+q*cos(j*PI/4),y+h,z+q*sin(j*PI/4)];
    far.face(point(i,1.051,2.56),point(i+1,1.051,2.56),point(i+1,2.066,3.48),point(i,2.066,3.48),leaf[0]);
    far.face(point(i,2.066,3.48),point(i+1,2.066,3.48),[x,y+4.51,z],[x,y+4.51,z],leaf[1])
   }
  }
  // Ribbed leaves with a rising petiole, broad centre, and a turned-down tip.
  for(let i=0;i<18;i++){
     const a=i*2.399+v*.38,K=hash(i,z),S=hash(x,i),R=r*(.61+.393*K),rise=r*(.61+1.223*S),droop=rise*(.37+.326*K);
     const p=(u,b)=>{
        const w=(.011+r*.179*sin(PI*u)**.69)*b*(1+.14*cos(u*10+i));
        const d=.098*r+R*u,turn=a+.401*sin(u*2+i);
        return [x+cos(turn)*d+w*sin(turn),y+h-.025+rise*(2*u-u*u)-droop*u**3+.057*abs(b)*sin(PI*u),z+sin(turn)*d-w*cos(turn)]
     };
     for(let k=0;k<8;k++){
        const u=k*.125,w=u+.125;
        for(let side of sides)f.face(p(u,0),p(u,side),p(w,side),p(w,0),leaf[(i+(side<0?1:0))%4],plain)
     }
  }

 }
 function seat(x,y,z,s,wide=false){
  const w=wide?3.72:2.44;
  physical(f,x,z,w,1.061,y,y+.39,wood,oak,'seat');
  f.panel(x,y+.466,z,w+.046,.176,1.064,pearl,wool,.065);
  f.panel(x,y+.786,z-.437*s,w,.779,.214,hue,wool,.093,[-.119*s,0,0]);
  solid(x,z,w+.05,1.103,y+.376,y+.555,'seat');
  solid(x,z-.441*s,w,.313,y+.391,y+1.178,'seat');
  for(const k of sides){
   const cx=x+k*(w/2-.211),cz=z-.148*s;
   // A folded, stitched cushion, with a soft central crown.
   const vertex=(i,project)=>{
    const a=i*PI/6,dx=.191*cos(a),dy=.194*sin(a);
    return [cx+dx,y+.693+dy,cz+project*s-dx*k*.214+dy*.071*s]
   };
   for(let i=0;i<12;i++){
    const p=vertex(i,.065),u=vertex(i+1,.065),c=[cx,y+.693,cz+.158*s];
    f.face(p,u,c,c,k>0?accent:stone,wool);
    f.face(p,vertex(i,-.106),vertex(i+1,-.106),u,hue,wool)
   }
   f.panel(x+k*(w/2-.218),y+.185,z+.013,.115,.324,1.086,frame,brushed)
  }
 }
 function market(t){
  const y=H[first],x=t.x+(t.sign||1)*(t.i===2?2.94:2.64),z=east&&t.i===1?g+3.157:t.z+2.219;
  const shop=['云上咖啡','天际选物','北庭花茶','东岸书吧'][t.i];
  physical(m,x,z,4.492,1.085,y,y+1.072,hue,oak,'wall');
  physical(f,x,z,4.613,1.229,y+1.059,y+1.17,stone,travertine,'wall',.037);
  for(let j=-13;j<=13;j++)f.panel(x+j*.151,y+.56,z+.549,.071,.821,.072,wood,oak);
  for(const j of sides){
   f.panel(x+2.15*j,y+1.979,z-.498,.066,3.934,.081,accent,brushed);
   solid(x+2.15*j,z-.498,.092,.092,y+1.13,y+4.103)
  }
  f.panel(x,y+3.493,z,4.69,.177,1.203,frame,brushed);
  for(let j=-2;j<=2;j++){
   f.disc(x+j*.817,y+3.383,z,.113,.051,strip,luminous,10)
  }
  const stock=[['coffee','cake','juice','bread'],['postcard','shell','jam','lamp'],['tea','flowers','soap','water'],['postcard','coffee','tea','cake']][t.i];
  const goods=stock.map((key,i)=>({key,x:(i-1.5)*1.051,y:1.17,z:.015,scale:1}));
  const browse=ctx.counter(shop,x,y,z,0,goods);
  ctx.action(x,y,z+1.481,1.877,shop+' · 挑选商品',browse)
 }
 // The two alcoves behind the lifts stay outside the walking axes. Each
 // is a framed miniature relief, assembled like timber marquetry in depth.
 function alcoves(t,i){
  const y=H[i],lobby=i===0;
  for(const sign of sides){
   const x=t.x+sign*(t.sign?4.168:3.625),z=t.north+(t.sign?1.984:1.813);
   const w=t.sign?3.232:2.357,r=w*.5;
   const ground=t.i+v+(sign<0?1:0),theme=ground%4;
   const tall=lobby?3.785:2.538;
   physical(f,x,z,w,.774,y,y+.748,wood,oak,'seat');
   f.panel(x,y+.781,z,w+.069,.092,.811,stone,travertine);
   physical(f,x,z-.291,w,.185,y+.748,y+tall,frame,brushed,'wall');
   for(const k of sides){
    f.panel(x+k*(r-.04),y+tall/2,z-.144,.091,tall,.497,accent,brushed);
    f.panel(x+k*(r-.096),y+(tall+.83)/2,z-.087,.033,tall-.83,.056,strip,luminous)
   }
   f.panel(x,y+tall,z-.087,w,.115,.582,accent,brushed);
   f.panel(x,y+tall-.072,z+.039,w-.138,.027,.067,strip,luminous);
   for(let j=-4;j<=4;j++)f.panel(x+j*w*.104,y+.379,z+.406,.059,.612,.044,gold,brushed);
   if(theme===0||theme===3){
    const pole=(u,h)=>[x+u*w*.414,y+1.041+(tall-1.324)*h,z-.027];
    for(let k=0;k<3;k++){
     const ridge=u=>.721-.179*k+.106*cos(u*(k+1)*2.28+v)+.046*sin(u*8.232+i);
     for(let j=0;j<21;j++){
      const l=(j-10.5)/10.5,r=(j-9.5)/10.5;
      const at=(u,h)=>{const a=pole(u,h);a[2]+=.048*k;return a};
      f.face(at(l,0),at(r,0),at(r,ridge(r)),at(l,ridge(l)),[hue,theme===0?accent:leaf[1],glass][k]);
     }
    }
    const p=pole(.51,.768);
    f.pole([p[0],p[1],z-.176],[p[0],p[1],z-.117],w*.078,strip,luminous,18)
   }else if(theme===1){
    const rows=lobby?5:3;
    for(let j=0;j<rows;j++){
     const h=(tall-.835)/rows,Y=y+.837+j*h;
     if(j)f.panel(x,Y,z,w-.19,.042,.529,wood,oak);
     for(let k=0;k<13;k++){
      const u=x+(k-6)*w*.064,h1=h*(.52+.406*hash(j+11*i,k)),tone=[pearl,accent,glass,wood,hue][(k+j+v)%5];
      f.panel(u,Y+.022+h1/2,z,w*.055,h1,.314,tone,plain);
      f.panel(u,Y+.123,z+.161,w*.041,.024,.016,gold,brushed)
     }
    }
   }else{
    for(let j=-3;j<=3;j++){
     const off=x+j*w*.108,high=(tall-.927)*(.426+.474*cos(j*.454));
     f.panel(off,y+.846+high/2,z,w*.089,high,.235,j%2?hue:accent,brushed);
     f.panel(off,y+.858+high,z,w*.09,.024,.24,strip,luminous)
    }
   }
   solid(x,z+.058,w+.066,.71,y+.689,y+tall+.071);
   if(lobby){
    // Backlit tiered fins above each niche.
    for(let j=-5;j<=5;j++){
     const h=1.09+1.024*(.5+.5*sin(j*.767+v));
     f.panel(x+j*w*.083,y+tall+.14+.5*h,z,.097,h,.251,sign>0?wood:accent,sign>0?oak:brushed);
     f.panel(x+j*w*.083,y+tall+.136+.5*h,z+.134,.041,h,.029,strip,luminous)
    }
    solid(x,z,w,.303,y+tall,y+tall+2.3)
   }
  }
  // Inlaid compass. The number of rays and the colour follow the district.
  const n=8+2*(v%4),x=t.x,z=t.z+1.112;
  for(let i=0;i<n;i++){
   const a=TAU*i/n;
   const pt=(da,r)=>[x+r*cos(a+da),y+.019,z+r*sin(a+da)];
   const p=pt(0,.394),q=pt(0,i%2?1.224:1.696);
   f.face(p,pt(PI/n,.743),q,q,accent,brushed);
   f.face(p,pt(-PI/n,.743),q,q,frame,plain)
  }
  f.disc(x,y+.021,z,.356,.009,hue,plain,24);
  for(let i=0;i<32;i++){
   const edge=(j,r)=>[x+r*cos(j*PI/16),y+.019,z+r*sin(j*PI/16)];
   f.face(edge(i,1.76),edge(i+1,1.76),edge(i+1,1.818),edge(i,1.818),gold,brushed)
  }
 }
 function gallery(t,k){
  alcoves(t,k);
  const y=H[k],s=t.sign||1,x=t.x-s*(t.sign?3.54:3.162),z=t.z+(t.sign?4.87:4.019);
  if(k!==t.n-1){seat(x,y,z,1);planter(x-1.924*s,y,z,.514)}
  if(k===0||k===second){
   ctx.action(x,y,z+1.08,1.508,k===0?'落座 · 看庭院':'临窗 · 俯瞰街区',
    ()=>lookout(city+' · '+t.key+' 座窗边',[x,y+1.337,z+.192],s*.135,k===0?-.063:-.351));
   f.disc(x+1.62*s,y+.352,z+.718,.083,.69,frame,brushed,8);
   f.disc(x+1.62*s,y+.739,z+.718,.424,.094,gold,brushed,18);
   solid(x+1.62*s,z+.718,.794,.794,y,y+.79,'seat')
  }
  if(k===first)market(t);
  // The public guide island occupies the former lone planter bay.
  if(k===t.n-1){
   const X=t.x,Z=t.z+4.488;
   rod(f,X,Z,y,y+1.34,.079,frame);
   f.disc(X,y+.056,Z,.421,.105,accent,brushed,18);
   solid(X,Z,.797,.797,y,y+.104,'seat');
   f.hoop(X,y+1.309,Z,.281,.037,gold,brushed,'z',18);
   for(const k of sides){
    f.pole([X+.118*k,y+1.423,Z-.396],[X+.118*k,y+1.549,Z+.408],.131,frame,brushed,14);
    f.pole([X+.118*k,y+1.526,Z+.381],[X+.118*k,y+1.561,Z+.516],.153,accent,brushed,14)
   }
   solid(X,Z,.559,.968,y+1.119,y+1.728);
   ctx.action(X,y,Z-.93,1.801,t.key+' 座 · 城市望远镜',()=>lookout(t.key+' 座 · 云冠',[X,y+1.572,Z+.586],0,-.146,57,true))
  }
 }
 // The timber map panels face the route, not the glass. Their lettering
 // comes from this lot's real lifts. A second, low writing ledge takes
 // folded route maps. No duplicate destinations or fake shop controls.
 const court1042=[];
 function observe(name,x,y,z,X,Y,Z,a,angle=-.146){
    const p=world(x,y,z);
    const act=R8.action(p.x,p.y,p.z,.941,name,()=>lookout(name,[X,Y,Z],a,angle,67),()=>abs(P.y-p.y)<.249,.404);
    act.reach10=()=>abs(P.y-p.y)<.249&&Interaction10.clear(P.x,P.y+1.554,P.z,p.x,p.y+1.421,p.z);
    court1042.push({x:p.x,y:p.y,z:p.z,name,act})
 }
 function mapRoom(X,Z,a,keys){
    const C=cos(a),S=sin(a),p=(u,y,d)=>[X+u*C+d*S,y,Z+d*C-u*S];
    const piece=(u,y,d,w,h,b,c,t=oak)=>f.panel(...p(u,y,d),w,h,b,c,t,0,[0,a,0]);
    const list=keys.map(k=>TwinOffices104.index.get(lot+'-'+k)),w=2.296;
    const pane=R8.canvasTexture(704,448,(g,W,D)=>{
       g.fillStyle='#133e47';g.fillRect(0,0,W,D);
       g.fillStyle='#ffdfa2';g.font='bold 43px sans-serif';g.fillText(city+'　/　云庭',29,68,626);
       g.fillStyle='#d5e0ce';g.font='24px sans-serif';
       g.fillText('连廊　'+(first+1)+'F　　画廊　'+(second+1)+'F　A ↔ B',30,115,626);
       list.forEach(({key,name,levels},i)=>{
          const y=182+i*94;
          g.fillStyle='#e4ba7c';g.fillRect(31,y-32,59,55);g.fillStyle='#143e48';
          g.font='bold 46px sans-serif';g.fillText(key,43,y+11);
          g.fillStyle='#fff3d0';g.font='bold 38px sans-serif';g.fillText(name,115,y+6,392);
          g.font='30px sans-serif';g.fillText('1–'+levels.length+' F',532,y+6,149);
          g.fillStyle='#80aaaf';g.fillRect(29,y+38,W-59,2)
       })
    },'云庭导览');
    solid(X,Z,w,.767,0,2.458,'display',a);
    piece(0,.493,-.07,w-.191,.986,.442,wood);
    piece(0,.981,.023,w,.084,.691,pearl,travertine);
    piece(0,1.717,-.239,w,1.488,.128,frame);
    R8.printOn(group,pane,...p(0,1.721,-.169),2.082,1.326,a,false);
    for(let j of sides){
       piece(j*1.085,1.73,-.17,.059,1.416,.145,gold,brushed);
       piece(j*.859,.485,-.142,.071,.965,.451,accent,metal)
    }
    piece(0,2.466,-.094,w,.084,.392,accent,metal);
    piece(0,2.409,.004,2.147,.026,.079,strip,luminous);
    for(let i=-3;i<=3;i++){
       piece(i*.262,.48,.168,.042,.817,.036,accent,metal);
       const h=.041+.033*cos(i*1.702+v);
       piece(i*.262,1.024+h/2,.109,.203,h,.254,pearl,wool);
       piece(i*.262,1.029+h,.109,.201,.011,.248,i%2?accent:hue,wool);
       piece(i*.262,1.038+h,.154,.158,.008,.016,gold,brushed)
    }
    const [x,,z]=p(0,0,1.481);
    observe('云庭导览 · '+keys.join('、')+' 座',x,0,z,x,1.671,z,a+PI,.027)
 }
 function windowBay(x,y,z,dir,tag,tall){
    // A low curved back and two independently bent end fins keep the
    // sightline across the street open from the central walking lane.
    seat(x,y,z,dir);
    const shape=(u,h)=>[x+1.255*u,y+h,z-dir*(.467-.109*u*u)];
    for(let j=0;j<14;j++){
       const a=j/7-1,b=a+1/7;
       const h=tall?1.454:1.124;
       f.face(shape(a,.461),shape(b,.461),shape(b,h),shape(a,h),wood,oak);
       f.pole(shape(a,h),shape(b,h),.033,accent,metal,6);
       f.pole(shape(a,h-.045),shape(b,h-.045),.013,strip,luminous,6)
    }
    for(let s of sides){
       const u=x+s*1.343;
       solid(u,z,.217,1.02,y,y+(tall?2.603:1.101),'partition');
       if(!tall){
          f.panel(u,y+.398,z,.216,.796,.855,wood,oak);
          f.panel(u,y+.845,z,.219,.103,.881,stone,travertine,.032)
       }else{
          for(let j=0;j<6;j++){
             const h=2.503-j*.161,d=z+dir*(j-2.5)*.17;
             f.panel(u,y+h*.5,d,.118,h,.141,j%2?accent:wood,oak);
             f.panel(u-.067*s,y+h-.108,d,.021,.099,.112,strip,luminous)
          }
          f.pole([u,y+2.49,z-dir*.428],[u,y+2.719,z-dir*.428],.047,gold,brushed,8)
       }
    }
    if(tall){
       for(let j=0;j<19;j++){
          const u=x+(j-9)*.147,h=y+2.683+.217*cos(j*.677+v);
          f.panel(u,h,z,.108,.064,1.326,ash1042(j),oak,0,[.087*dir,0,0]);
          if(j%4===1)f.panel(u,h-.046,z,.036,.029,1.107,strip,luminous)
       }
       for(let s of sides)f.panel(x,y+2.64,z+s*.429,2.807,.082,.093,frame,metal)
    }
    observe(tag,x,y,z+1.037*dir,x,y+1.302,z+.131*dir,dir===1?0:PI,-.09)
 }
 function ash1042(j){return j%3?wood:pearl}
 function courts(){
    mapRoom(-4.377,6.922,PI*.5,triple?['A','B','C']:['A','B']);
    observe('市民门厅 · 靠窗等候',3.777,0,10.585,3.777,1.316,9.746,-.416);
    // A bank of woven timber blades hugs the back of the old waiting bay.
    for(let i=-7;i<=7;i++){
       const x=3.75+i*.172,h=2.053+.497*cos(i*.581+v);
       f.panel(x,h*.5,8.695,.068,h,.147,i%3?wood:accent,oak,0,[0,i*.054,0]);
       f.panel(x,h-.064,8.784,.044,.091,.024,strip,luminous)
    }
    solid(3.75,8.695,2.52,.203,0,2.55,'partition');
    if(east){
       const d=H[first];
       for(let s of sides){
          const X=84+s*9.623;
          windowBay(X,0,17.412,-1,s<0?'东区西侧 · 等候':'东区东侧 · 等候',true);
          mapRoom(X+s*3.471,17.695,PI,s<0?['E','D','B']:['F','D','B']);
          windowBay(s<0?38.073:46.428,d,g-s*1.911,s,s<0?'桥上西席 · 车流':'桥上东席 · 远望',false)
       }
    }
 }
 function plaza(){
  // A sectional model, with the actual offsets and both decks.
  const X=-3.814,Z=9.748;
  physical(f,X,Z,2.382,2.069,0,.869,hue,oak,'seat',.061);
  f.panel(X,.923,Z,2.485,.133,2.138,stone,travertine,.054);
  solid(X,Z,2.491,2.147,.857,.999,'seat');
  for(const t of towers.filter(t=>t.i<3)){
   const x=X+t.x*.04,z=Z+t.z*.04,h=H[t.n-1]*.009+.103;
   f.panel(x,1+h/2,z,t.rx*.077,h,.075*t.rz,glass,brushed,.083);
   for(let j=0;j<t.n;j+=2)f.panel(x,1+H[j]*.009,z,t.rx*.078,.017,t.rz*.077,accent,brushed);
   f.panel(x,.971+h,z,t.rx*.076,.061,t.rz*.073,strip,luminous);
   solid(x,z,t.rx*.078,t.rz*.078,1,1+h)
  }
  for(const k of [first,second]){
   f.panel(X,.981+H[k]*.009,Z+g*.04,.668,.047,.19,gold,brushed);
   if(k===first&&triple)f.panel(X,.981+H[k]*.009,Z+(northEnd+g)*.02,.19,.047,(g-northEnd)*.04,gold,brushed)
  }
  ctx.action(X,0,Z+1.786,1.667,'建筑沙盘 · 四个摄影机位',()=>modelTour(X,Z));
  seat(3.777,0,9.54,1);planter(3.907,0,7.312,.762);
  for(const s of sides){
   const x=16.32*s,z=18.115;
   planter(x,0,z,1.64,true);planter(x+s*3.83,0,z-.382,1.033);
   planter(s*22.58,0,-15.487,1.563,true);
   const u=9.81*s;
   physical(m,u,z,5.398,.934,0,.365,stone,travertine,'seat');
   for(let i=-2;i<=2;i++)f.panel(u,.404,z+.178*i,5.344,.078,.155,wood,oak);
   solid(u,z,5.354,.94,.356,.451,'seat');
   for(let j=0;j<4;j++){
    const xi=s*(3.38+j*.769);
    f.panel(xi,.009,19.158,.016,.012,5.54,gold,brushed)
   }
   for(const X of [5.74*s,23.68*s]){
    rod(m,X,z,0,2.94,.066,frame);
    m.disc(X,3.004,z,.339,.186,accent,brushed,12);
    f.disc(X,2.914,z,.279,.077,strip,luminous,12)
   }
   for(let j=0;j<7;j++){
    const u=4.54*s,x=-.82+j*.27;
    f.panel(u+x,.524,frontEdge,.088,1.017,.189,wood,oak)
   }
   physical(m,4.54*s,frontEdge,2.01,.457,0,1.111,frame,plain,'wall');
   f.panel(4.54*s,1.174,frontEdge,2.062,.127,.507,gold,brushed);
   for(let i=-2;i<=2;i++){
    const u=4.54*s+i*.358;
    for(let k=0;k<6;k++){
     const a=k*PI/3,b=(k+1)*PI/3;
     f.face([u,1.237,frontEdge],[u+.241*cos(a),1.464,frontEdge+.193*sin(a)],
      [u+.344*cos(a+.5),1.562+.086*sin(k),frontEdge+.29*sin(a+.5)],
      [u+.24*cos(b),1.46,frontEdge+.18*sin(b)],leaf[(i+2+k)%4])
    }
   }
  }
 }
 // East campus. The west elevation of D faces the real east portal of B.
 // The only geometry spanning the public street is the elevated gallery.
 function crossing(D){
  const B=towers[1],x0=B.x+B.rx,x1=D.x-D.rx,w=x1-x0,cx=(x1+x0)/2,y=H[first];
  const top=y+4.57;
  soffit(x0,x1,y,true,true);
  physical(m,cx,g,w,2*half,y-.466,y,stone,travertine,'slab');
  physical(m,cx,g,w,2*half,top-.19,top,0x91a8bf,metal,'slab');
  far.panel(cx,y-.27,g,w,.548,2*half,band,metal);
  far.panel(cx,top-.13,g,w,.259,2*half,accent,metal);
  far.panel(cx,y+2.16,g,w,4.32,2*half,0x95b5d7,clear);
  for(const sign of sides){
   const face=g+sign*half,z=face+.139*sign;
   glazing([x0,y,face],[x1,y,face],4.38,frame,true);
   beam(m,[x0,y-.243,z],[x1,y-.243,z],.526,.314,frame,metal);
   beam(m,[x0,top-.109,z],[x1,top-.109,z],.296,.311,accent,metal);
   beam(m,[x0,y-.179,z+.161*sign],[x1,y-.179,z+.161*sign],.046,.021,0xabdbff,luminous);
   // Two continuous bowstrings swap their high points between elevations.
   // No secondary pier or invisible collision field extends down to the road.
   const members=24;
   for(let j=0;j<members;j++){
    const pt=(j,upper)=>{
     const u=j/members,arc=sin(u*PI);
     const a=(.48+.1*sign)*sin(u*TAU);
     let curve;
     if(v===0)curve=upper?4.021-1.134*arc:.367+2.749*arc;
     if(v===1)curve=upper?(j%4===2?2.039:4.041):.441+.333*(1-(j%2));
     if(v===2)curve=upper?4.063-arc*(2.89+a):.082+arc*(2.81-a);
     if(v===3)curve=upper?3.877-2.096*arc:1.337+.845*cos(2*TAU*u);
     return [x0+u*w,y+curve,z+sign*(upper?.056:.162)]
    };
    for(const upper of [true,false]){
     const a=pt(j,upper),b=pt(j+1,upper);
     const color=upper?accent:0x638bb2;
     m.face(up(a,-.132),up(b,-.132),up(b,.132),up(a,.132),color,metal);
     m.face(up(a,.132),up(b,.132),[b[0],b[1]+.132,b[2]+sign*.132],[a[0],a[1]+.132,a[2]+sign*.132],frame,metal);
     far.face(up(a,-.18),up(b,-.18),up(b,.18),up(a,.18),color,metal);
    }
    if(j%2===1)rail(f,pt(j,true),pt(j,false),.094,.036,accent,metal)
   }
   // These narrow continuous members bound the outer truss and sill.
   solid(cx,z+sign*.16,w,.338,y-.509,top+.044);
   for(let i=0;i<2;i++)f.panel(cx,y+.012,g+sign*(1.66+i*.122),w,.014,.041,i?ink:accent,metal);
   f.panel(cx,top-.229,g+sign*1.763,w,.051,.123,pearl,luminous)
  }
  for(let j=0;j<=18;j++){
   const x=x0+(j+.5)*w/19;
   f.panel(x,top-.33,g,.094,.211,5.24,accent,metal);
   f.panel(x,y+.007,g,.018,.009,5.21,frame,metal);
   for(const side of sides){
    f.disc(x,top-.472,g+side*1.111,.081,.044,strip,luminous,8);
    f.panel(x+side*.22,y+.018,g+side*1.212,.36,.013,.041,accent,metal,0,[0,-.72,0])
   }
  }
  ctx.action(42,y,g+.53,1.85,'跨街云廊 · 看主街车流',
   ()=>lookout('跨街云廊',[42,y+1.676,g+1.119],0,-.487,69))
 }
 function eastCourt(){
  const D=towers.find(t=>t.i===3);
  crossing(D);
  // The gallery connects the residential shoulders and tower at ground
  // level. Their front thresholds lie on exactly the same plane.
  const L=59.52,R=108.48,back=D.south,front=18.606,h=5.31;
  const z=(front+back)/2,depth=front-back;
  const wings=[
   {x:67.27,z:back-8.31,rx:6.636,rz:8.31,n:[7,8,6,9][v],i:4},
   {x:101.37,z:back-10.71,rx:6.931,rz:10.71,n:[10,11,9,12][v],i:5}
  ];
  // Cantilevered podium fascia and a continuous band of sheltered retail.
  for(const wing of wings){
    const key=wing.i===4?'E':'F',title=TwinDesk104.profile(ctx.town.key,key).name;
    m.panel(wing.x,4.562,front+.094,5.113,1.112,.112,ink,brushed);
    R8.plaque(group,wing.x,4.562,front+.161,title,key+'   /   '+wing.n+' F',4.191,0,{bg:'#163f42'})
  }
  m.panel(84,4.96,front+.059,4.284,.728,.139,ink,brushed);
  R8.plaque(group,84,4.96,front+.141,D.office.name,'D   /   '+D.n+' F',3.074,0,{bg:'#163f42'});
  physical(m,84,z,49.64,depth+.078,h,h+.478,0xb2c3d2,metal,'slab');
  physical(m,84,front+.532,50.01,1.144,h+.092,h+.412,frame,metal,'slab');
  far.panel(84,h+.169,z+.511,50,.477,depth+1.113,accent,metal);
  far.panel(84,h*.5,z,R-L,h,depth,0xa0c9ee,clear);
  opening([L,0,front],[R,0,front],h,0,84,4.46,3.1);
  for(const x of [L,R])glazing([x,0,back],[x,0,front],h);
  // Seal the short returns between the three curved blocks at the back
  // of the podium. Each block retains a true opening into this spine.
  let last=L;
  for(const part of [wings[0],D,wings[1]]){
   const flat=part.rx-2.36;
   const a=part===D?84-3.58:part.x-flat,b=part===D?84+3.58:part.x+flat;
   glazing([last,0,back],[a,0,back],h);last=b
  }
  glazing([last,0,back],[R,0,back],h);
  for(const side of sides){
   const x=84+side*12.854;
   m.panel(x,h+.123,front+1.089,24.147,.091,.061,0xdaf2ff,luminous);
   f.panel(x,.008,z,21.23,.014,.066,0x6784a1,metal);
   for(let i=0;i<8;i++){
    const u=84+side*(3.31+2.961*i);
    rod(m,u,front+.337,0,h+.092,.14,accent,metal,8);
    f.disc(u,.182,front+.337,.169,.364,frame,metal,10);
    f.panel(u,h-.073,z,.081,.142,depth-.124,accent,metal)
   }
   // Raised rooftop planters on the plinth rather than a third tower.
   for(let i=0;i<4;i++){
    const u=84+side*(5.247+i*5.12);
    physical(f,u,z+.33,4.38,1.417,h+.478,h+.918,band,metal,'seat');
    for(let j=-3;j<=3;j++){
     const p=u+.57*j;
     const c=leaf[(i+j+4)%4],v=z+.33;
     for(let b=0;b<8;b++){
        const a=b*TAU/8+.71*j,H=.367+.337*hash(b+i,j);
        const q=(u,k)=>[p+u*u*.47*cos(a)-k*sin(a),h+.915+H*(1.84*u-.958*u*u),v+u*u*.47*sin(a)+k*cos(a)];
        for(let n=0;n<4;n++){
           const t=n/4,r=t+.25,span=u=>.139*sin(u*PI)+.012;
           f.face(q(t,-span(t)),q(t,span(t)),q(r,span(r)),q(r,-span(r)),b%3?c:leaf[2],plain)
        }
     }
    }
   }
   const x0=84+side*17.143;
   for(let j=-1;j<=1;j++){
    const u=x0+2.012*j;
    physical(f,u,21.364,1.828,.774,.003,.46,stone,travertine,'seat');
    for(let k=-1;k<=1;k++)f.panel(u,.483,21.364+.199*k,1.812,.062,.174,wood,oak)
   }
   planter(84+side*8.991,0,21.397,.936);
   for(let i=-2;i<=2;i++)f.panel(84+side*(2.45+.117*i),.011,19.308,.04,.018,5.46,accent,metal)
  }
  // One sign budget is reserved for each original tower. A geometric
  // letter D identifies the arriving building without another text mesh.
  function markD(x,y,z){
   f.panel(x-.301,y,z,.119,.922,.067,pearl,luminous);
   for(let sign of sides)f.panel(x-.157,y+sign*.412,z,.373,.104,.063,pearl,luminous);
   for(let j=0;j<12;j++){
    const point=k=>[x+.412*cos(k*PI/12-PI/2),y+.412*sin(k*PI/12-PI/2),z];
    f.pole(point(j),point(j+1),.054,pearl,luminous,6)
   }
  }
  markD(84,4.919,front+.134);
  markD(84,4.119,D.lz+.189);
  for(const t of wings)eastWing(t)
 }
 function eastWing(t){
  const {x,z,rx,rz,n,i}=t,front=z+rz,flip=i===4?-1:1;
  // Rounded corners, a glass arcade, three-storey recesses and winter
  // balconies. The two wings face the common concourse, not a blank wall.
  const levels=[0,6.24];
  while(levels.length<=n)levels.push(levels.at(-1)+3.217);
  const rings=levels.map((y,j)=>{
   const a=[],r=2.36,setback=j>n-2?.57:j<=1?0:.176;
   const W=rx-setback,D=rz-setback;
   for(let k=0;k<4;k++){
    const sx=k===0||k===3?1:-1,sz=k<2?1:-1;
    for(let b=0;b<=2;b++){
     const angle=k*PI/2+b*PI/4;
     a.push([x+(W-r)*sx+r*cos(angle),y,z+(D-r)*sz+r*sin(angle)])
    }
   }
   return a
  });
  t.key=i===4?'E':'F';t.sign=flip;t.open=[];
  t.lz=z-rz+2.8955;t.stop=t.lz+1.51;
  t.office=TwinOffices104.create(ctx,t,levels,rings,first,second,bay,clear);
  for(let j=0;j<n;j++){
   const r=rings[j],s=rings[j+1],bottom=levels[j],top=levels[j+1];
   const code=bayCode(t,bottom,top-bottom);
   for(let k=0;k<12;k++){
    const next=(k+1)%12,a=r[k],b=r[next],c=s[next],d=s[k];
    if(j===0){
     if(k===2)opening(a,b,top-.237,0,x,4.462,2.18);
     else glazing(a,b,top-.237,frame)
    }else{
     shield(a,b,c,d);t.office.pane(j,a,b,c,d,code)
    }
    const l=out(d,t,.051),u=out(c,t,.051),wide=k%3===2;
    m.face(l,u,c,d,stone,metal);
    m.face(up(l,-.31),up(u,-.31),u,l,j===0||j===n-1?frame:accent,metal);
    if(wide&&j>0&&j<n-1){
     const tall=(k===2&&i===4)||(k===5&&i===5);
     const step=tall?1.082:.52;
     m.face(l,u,up(u,step),up(l,step),glass,clear);
     m.face(up(l,step-.057),up(u,step-.057),up(u,step),up(l,step),accent,metal);
     for(let p=0;p<4;p++){
      const pt=delta3(l,u,(p+.5)/4);
      f.panel(pt[0],pt[1]+step/2,pt[2],.055,step,.055,accent,metal)
     }
    }
    {
     const o=[x,top,z];
     m.face(o,c,d,d,stone,travertine);
     m.face(up(o,-.237),up(c,-.237),up(d,-.237),up(d,-.237),pearl,plain);
     if(j===n-1)far.face(o,c,d,d,band,metal)
    }
    const o=[x,top,z];
    sheet(top,.237)(o,c,d,d);
    if(j===0||j===n-1){
     const start=j===0?0:1;
     far.face(rings[start][k],rings[start][next],c,d,bayCode(t,levels[start],j===0?6.24:3.217),bay)
    }
   }
  }
  t.office.finish();
  const high=levels[n];
  // The service plinth is a non-enterable plant screen. All louvers,
  // edge flashings and inspection covers stay in the solid footprint.
  const W=rx*.994,D=rz*.983;
  solid(x,z,W,D,high,high+1.681,'wall');
  m.panel(x,high+.836,z,W-.258,1.654,D-.258,ink,metal);
  m.panel(x,high+.084,z,W,.168,D,frame,metal);
  m.panel(x,high+1.608,z,W,.146,D,stone,metal);
  far.panel(x,high+.84,z,rx,1.681,rz,band,metal);
  for(let j=-2;j<=2;j++){
   const U=x+j*1.034;
   m.panel(U,high+1.718,z,.951,.077,rz*.715,0x294d73,metal);
   for(let i=-4;i<=4;i++)f.panel(U,high+1.759,z+i*rz*.079,.928,.006,.013,0xacc3c6,brushed);
   for(let s of sides)f.panel(U+s*.461,high+1.755,z,.022,.028,rz*.715,accent,brushed)
  }
  for(let k=0;k<4;k++){
     const a=k*PI/2,C=cos(a),S=sin(a),span=(k%2?D:W)-.122,edge=(k%2?W:D)*.5;
     const panel=(u,h,v,w,l,d,col,tilt=0,mat=metal)=>f.panel(x+C*u+S*(edge+v),high+h,z-S*u+C*(edge+v),w,l,d,col,mat,0,[tilt,a,0]);
     const N=Math.ceil(span/(i===4?1.31:1.628)),pitch=span/N;
     for(let j=0;j<=N;j++){
        const u=-span*.5+j*pitch;
        panel(u,.838,-.067,.084,1.52,.129,stone);
        panel(u,.294,-.012,.047,.131,.017,gold);
        if(j===N)break;
        const centre=u+pitch*.5;
        if((j+k+v)%4===1){
           panel(centre,.855,-.082,pitch-.126,1.297,.061,band);
           for(let e of sides){
              panel(centre+e*(pitch*.5-.132),.796,-.044,.029,1.186,.027,frame);
              panel(centre+.209,.834+e*.147,-.027,.041,.032,.041,accent)
           }
           panel(centre+.209,.834,-.016,.027,.306,.029,gold);
           panel(centre,1.307,-.031,.334,.094,.022,ink);
           for(let i=-3;i<=3;i++)panel(centre+i*.038,1.311,-.014,.018,.065,.012,i%2?gold:pearl,.012,brushed)
        }else{
           for(let i=0;i<11;i++)panel(centre,.235+i*.12,-.077,pitch-.112,.047,.109,i%3?band:accent,.428);
           panel(centre,1.49,-.09,pitch-.126,.043,.072,strip,0,luminous)
        }
     }
  }
  for(const s of sides){
   rod(m,x+s*4.19,z,0,6.01,.188,stone,travertine);
   f.panel(x+s*4.19,2.577,z+.191,.059,4.913,.043,strip,luminous)
  }
  // Self-service ground-floor shops with real catalogue goods.
  const caption=i===4?'滨街面包店':'东岸伴手礼',z0=z+1;
  physical(m,x,z0,4.497,1.137,0,1.056,hue,oak);
  physical(f,x,z0,4.621,1.26,1.056,1.17,stone,travertine,'wall',.037);
  for(let j=-11;j<=11;j++)f.panel(x+j*.18,.545,z0+.578,.089,.841,.035,wood,oak);
  const items=(i===4?['bread','cake','coffee','juice']:['tea','jam','postcard','shell']).map((key,k)=>({key,x:(k-1.5)*1.051,y:1.17,z:.015,scale:1}));
  const browse=ctx.counter(caption,x,0,z0,0,items);
  ctx.action(x,0,z0+1.481,1.85,caption+' · 挑选商品',browse);
  for(let k=-2;k<=2;k++){
   f.pole([x+k*.874,3.43,z0],[x+k*.874,6.004,z0],.014,ink,brushed,6);
   f.disc(x+k*.874,3.378,z0,.212,.136,accent,metal,10);
   f.disc(x+k*.874,3.3,z0,.17,.032,strip,luminous,10)
  }
  seat(x+flip*3.286,0,z+4.141,1);
  planter(x-flip*3.661,0,z+4.203,.73);
  physical(f,x,z-rz+1.84,4.81,2.111,0,5.988,wood,oak);
  for(const s of sides)planter(x+3.89*s,0,z-rz+2.84,.871)
 }

 const frontEdge=15.26;
 for(const t of towers){
  const rings=Array.from({length:t.n},(_,i)=>ring(t,i));
  t.office=TwinOffices104.create(ctx,t,H.slice(0,t.n+1),rings.map(r=>r.a),first,second,bay,clear);
  distant(t,rings);filigree(t,rings);lower(t,rings);
  for(let i=0;i<t.n;i++){
   const r=rings[i],opening=t.open.includes(i);
   if(i)slab(r,true,true);
   else for(let j=0;j<16;j++){
    const p=[r.x,.009,r.z],q=up(r.a[(j+1)%16],.009),s=up(r.a[j],.009);
    m.face(p,q,s,s,stone,travertine)
   }
   if(i===t.n-1)crown(t,r);
   else if(opening)atriumWall(t,r,i);
   else sealed(t,r,rings[i+1],i);
   if(opening){lift(t,i);gallery(t,i)}
  }
  t.office.finish()
 }
 if(east)eastCourt();
 hall();bridge(first);bridge(second);lensHunt();plaza();courts();
 TwinOffices104.links(ctx,towers,g,H,first,second);
 ctx.action(0,H[first],g+.52,1.792,'空中市集 · 街景取景窗',
   ()=>lookout('市集连廊',[0,H[first]+1.677,g+.678],0,-.313));
 return {court1042,towers:TwinOffices104.towers.filter(o=>o.site===lot),first:first+1,second:second+1}
}
