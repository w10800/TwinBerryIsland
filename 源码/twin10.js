// Skyline courts. All points, collision outlines and landings are in the host's lot frame.
// Calling Twin10 has no side effects outside its ctx. Only the host flushes the batches.
function Twin10(ctx){
 'use strict';
 const {m,far,fine:f,group,variant:variantIndex}=ctx;
 const {plain,brushed,softGlass,shadedGlass,luminous,oak,travertine,wool}=R8;
 const {sin,cos,abs,PI,min,max,hypot,atan2,floor}=Math,TAU=2*PI,sides=[-1,1];
 const v=variantIndex&7,triple=!!(v&1),portal=7.94,half=2.64;
 const east=v<4;
 // The exterior cool palette is independent of shop timber and brass.
 const [theme,N,g,delta,glass,band,accent,frame,stone]=[
  ['白帆',32,2.1,1.42,0x1e609e,0x7794ac,0xe5effa,0x344e67,0xe1e5e7],
  ['澄湾',37,2.7,-1.67,0x155da6,0x6d8cad,0xd4e5f6,0x335472,0xe1e5ec],
  ['潮旋',28,2.4,-1.38,0x1d518b,0x426988,0xa9d4f4,0x243e59,0xe5eaed],
  ['银弦',41,2.2,1.34,0x285892,0x5f7e99,0xdbecfa,0x345577,0xe7e8e9],
  ['星峡',35,2.6,-1.91,0x1b437b,0x314b70,0xb2ceef,0x233853,0xe4e9ee],
  ['流霞',43,2.8,1.74,0x345f93,0x6985a1,0xc0d7ff,0x364e6e,0xf0edea],
  ['蓝瓷',39,2.3,1.82,0x2068a2,0x6687a9,0xd4ebfc,0x335a77,0xd4dfef],
  ['折页',30,2.4,-1.16,0x174c83,0x466791,0xcedcef,0x274364,0xe2e7ee]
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
 const {bay,clear,metal}=skyGlazing10('tower/'+v,v,glass,volumes);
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
  if(v===0){x+=s*q*.53*c;rx-=q*.34;rz-=q*.46;z-=.69*q}
  if(v===1){x+=s*.26*q*c;rx+=.34*q*c;rz+=.174*q;z+=s*.627*q*c;corner+=q*.265}
  if(v===2){turn=s*q*.178;rx-=.42*q;rz-=.663*q;corner+=q*.45}
  if(v===3){rx-=q*.39;rz+=q*.24;corner-=q*.45;z-=s*q*.54}
  if(v===4){rx-=q*.912;rz-=q*.76;x+=s*q*.49;corner+=q*1.13}
  if(v===5){z+=q*(lo===1?-1:1)*1.55*c;rx-=.46*q;rz-=.78*q;x+=s*.83*q*c;turn=-s*.102*q}
  if(v===6){rx-=q*.69;rz-=q*.49;corner-=q*.85}
  if(v===7){turn=q*s*.106;rx-=q*.65;rz-=q*.89;z+=s*q*.761}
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
 // Floors seal the interior of every non-public storey, including setbacks.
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
   m.face(a,b,c,d,code,bay);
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
    const width=(v===3?.119:.145)+.139*wave;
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
 function crown(t,r){
  const {x,y,z,a}=r,underside=.274,roof=ctx.skin(underside),sgn=t.sign||1;
  const rim=[],inner=[],O=[x,y+[7.9,5.1,7.4,6.6,6.1,7.22,10.4,6.88][v],z];
  for(let i=0;i<16;i++){
   const p=a[i],u=(p[0]-x)/t.rx*sgn,w=(p[2]-z)/t.rz,hueAngle=atan2(w,u);
   const lift=[
    4.6+5.92*(1-u)*.5,5.74+1.56*u+1.09*w+.49*sin(2*hueAngle),
    5.9+1.47*sin(2*hueAngle),4.53+2.53*(.5+.5*cos(3*hueAngle)),
    4.56+3.67*abs(u),5.92+1.52*sin(hueAngle+t.i)+1.01*(1-w),
    4.92+.26*cos(2*hueAngle),4.53+3.88*abs(u+w*.53)
   ][v];
   rim.push(up(p,lift));
   const lip=delta3(O,rim[i],.433);
   if(v===6)lip[1]=O[1]-.688;
   inner.push(lip)
  }
  function roofFace(A,B,C,D,col,mat){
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
   glazing(A,B,waist,frame,true);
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
   if(v!==6)f.pole(up(P,-.356),up(U,-.356),.063,frame,brushed,7);
   f.pole(up(U,-.358),up(W,-.358),.046,strip,luminous,6);
   f.pole(up(U,-.285),up(O,-.285),.038,accent,brushed,6);
   if(j%4===3)for(let b=1;b<5;b++){
    const u=b/5,x=delta3(A,B,u),q=delta3(P,Q,u);
    m.panel(x[0],(q[1]+y+waist)/2,x[2],.118,q[1]-y-waist,.118,accent,brushed)
   }
   far.face(A,B,other,light,bayCode(t,y,6),bay);
   far.face(light,other,Q,P,accent,metal);

  }
 }
 // A vaulted, top-lit concourse. The east and west mouths are aligned
 // with the lobby openings. The third entrance only exists on odd plots.
 function hall(){
  const a=5.71,front=14.56,end=15.92,rear=g-half,south=g+half;
  const H0=5.91,arc=u=>H0+1.47*cos(u*PI/2),vault=ctx.skin(.246);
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
    f.pole(p,q,.096,frame,brushed,6);
    if(z>7)f.pole(up(p,-.095),up(q,-.095),.022,strip,luminous,5)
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
  R8.plaque(group,0,4.936,front+.209,name,'01   /   ATRIUM     •     '+(first+1)+'F   /   SKY MARKET',4.72,0,{bg:'#173c40',rim:'#f6ce87'});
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
     if(v===1||v===7)return market?.38+3.68*(1-abs(2*r-1)):3.99-(u%2)*1.49;
     if(v===2||v===5)return market?2.239+1.81*sin(r*TAU):3.2+.86*cos(r*TAU);
     if(v===3||v===4)return market?(u%2?3.85:.45):3.99-1.54*abs(2*r-1);
     return market?.3+3.611*sin(PI*r):3.97-1.551*sin(r*TAU)**2
    };
    const A=up(p,rise(j)),B=up(q,rise(j+1));
    m.pole(A,B,.119,accent,brushed,6);
    if(j%2===1)f.pole(A,up(p,4.44),.027,frame,brushed,6);
    if(!market&&j%3===0)m.pole(up(p,.294),B,.073,band,plain,6)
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
 function lookout(label,pos,heading,angle=-.138,wide=61){
  let lens=0;
  const zoom=[wide,34,16],title=city+' · '+label;
  Trips.begin({kind:'twinScope',title,buttons:[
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
   R8.plaque(group,x,y+4.063,z+.15,t.key+' 座  ·  '+t.n+' 层',t.open.map(k=>k+1+'F').join('     /     '),3.55,0,{bg:'#20393b'})
  }
  const label=k=>k===0?'采光大堂':k===first?'空中市集 · '+['咖啡','纪念品','花茶','书吧'][t.i]:k===second?'双桥画廊':'云冠观景台';
  const ride=k=>{
   // Lift10 displays array indices. Keep *all* physical storeys, advertise
   // only reachable landings, and never renumber the upper floors to 2..4.
   const yaw=localYaw(x,y,t.stop);
   const stops=H.slice(0,t.n).map(h=>{
    const p=world(x,h,t.stop);
    return {x:p.x,y:p.y,z:p.z,yaw,pitch:-.056}
   });
   return Lift10.ride({id:lot+'-'+t.key,title:city+' · '+t.key+' 座',stops,
    from:i+1,to:k+1,half:1.115,depth:1.51,clearance:z-t.north+.84,slack:1.04})
  };
  ctx.action(x,y,t.stop,2.217,t.key+' 座电梯 · '+(i+1)+'F',()=>{
   Trips.pick(name+' · '+t.key+' 座','当前 '+(i+1)+'F，选择直达楼层。',t.open.map(k=>[
    (k+1)+'F　'+label(k),k===i?'本层':k===t.n-1?'望远镜与摄影':k===0?'通往主街和建筑沙盘':'沿连廊步行换塔',()=>ride(k),k===i]))
  })
 }
 function planter(x,y,z,r,tree=false){
  const h=tree?.719:.57,n=tree?14:10;
  m.disc(x,y+h/2,z,r,h,stone,travertine,n);
  solid(x,z,1.9*r,1.9*r,y,y+h,'seat');
  f.disc(x,y+h-.046,z,r+.027,.071,gold,brushed,n);
  m.disc(x,y+h+.008,z,r*.904,.038,0x544036,plain,n);
  if(tree){
   rod(m,x,z,y+h,y+3.22,.139,wood,oak,8);
   for(let i=0;i<6;i++){
    const a=i*2.398,cx=x+1.081*cos(a),cz=z+.921*sin(a),cy=y+3.237+.27*(i%3);
    f.pole([x,y+1.97,z],[cx,cy,cz],.061,wood,oak,6);
    for(let j=0;j<8;j++){
     const pt=(k,s,r)=>[cx+r*cos(k*PI/4),cy+s,cz+r*sin(k*PI/4)];
     m.face(pt(j,-.61,.4),pt(j+1,-.61,.4),pt(j+1,.071,1.054),pt(j,.071,1.054),leaf[i%4]);
     m.face(pt(j,.071,1.054),pt(j+1,.071,1.054),pt(j+1,.718,.418),pt(j,.718,.418),leaf[(i+1)%4]);
     m.face(pt(j,.718,.418),pt(j+1,.718,.418),[cx,cy+.897,cz],[cx,cy+.897,cz],0x95b76c)
    }
   }
   far.disc(x,y+1.27,z,.157,2.56,wood,plain,5);
   for(let i=0;i<8;i++){
    const point=(j,q,h)=>[x+q*cos(j*PI/4),y+h,z+q*sin(j*PI/4)];
    far.face(point(i,1.051,2.56),point(i+1,1.051,2.56),point(i+1,2.066,3.48),point(i,2.066,3.48),leaf[0]);
    far.face(point(i,2.066,3.48),point(i+1,2.066,3.48),[x,y+4.51,z],[x,y+4.51,z],leaf[1])
   }
  }
  for(let i=0;i<15;i++){
   const a=i*2.399,dx=cos(a),dz=sin(a),s=i%4,r1=r*(.97-.113*s),w=r*.185,top=h+.403+s*.205;
   const A=[x,y+h,z],B=[x+dx*r1,y+top,z+dz*r1],tip=[x+dx*r1*.584,y+top+.18,z+dz*r1*.584];
   for(const k of sides)f.face(A,[x+.45*dx*r1+k*w*dz,y+top-.179,z+.45*dz*r1-k*w*dx],B,tip,leaf[(i+(k>0?2:1))%4])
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
  seat(x,y,z,1);
  planter(x-1.924*s,y,z,.514);
  if(k===0||k===second){
   ctx.action(x,y,z+1.08,1.508,k===0?'落座 · 看庭院':'临窗 · 俯瞰街区',
    ()=>lookout(city+' · '+t.key+' 座窗边',[x,y+1.337,z+.192],s*.135,k===0?-.063:-.351));
   f.disc(x+1.62*s,y+.352,z+.718,.083,.69,frame,brushed,8);
   f.disc(x+1.62*s,y+.739,z+.718,.424,.094,gold,brushed,18);
   solid(x+1.62*s,z+.718,.794,.794,y,y+.79,'seat')
  }
  if(k===first)market(t);
  if(k===t.n-1||k===second||k===0){
   const u=t.x+(t.sign||1)*(t.sign?4.79:3.315),w=t.z+(t.sign?4.34:3.05);
   planter(u,y,w,.727)
  }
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
   ctx.action(X,y,Z-.93,1.801,t.key+' 座 · 城市望远镜',()=>lookout(t.key+' 座 · 云冠',[X,y+1.572,Z+.586],0,-.146,57))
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
     const curve=upper?4.063-arc*(2.89+a):.082+arc*(2.81-a);
     return [x0+u*w,y+curve,z+sign*(upper?.056:.162)]
    };
    for(const upper of [true,false]){
     const a=pt(j,upper),b=pt(j+1,upper);
     const color=upper?accent:0x638bb2;
     m.face(up(a,-.132),up(b,-.132),up(b,.132),up(a,.132),color,metal);
     m.face(up(a,.132),up(b,.132),[b[0],b[1]+.132,b[2]+sign*.132],[a[0],a[1]+.132,a[2]+sign*.132],frame,metal);
     far.face(up(a,-.18),up(b,-.18),up(b,.18),up(a,.18),color,metal);
    }
    if(j%2===1)f.pole(pt(j,true),pt(j,false),.033,accent,metal,6)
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
     f.disc(p,h+1.12,z+.33,.458,.559,leaf[(i+j+4)%4],plain,6)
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
  for(let j=0;j<n;j++){
   const r=rings[j],s=rings[j+1],bottom=levels[j],top=levels[j+1];
   const code=bayCode(t,bottom,top-bottom);
   for(let k=0;k<12;k++){
    const next=(k+1)%12,a=r[k],b=r[next],c=s[next],d=s[k];
    if(j===0){
     if(k===2)opening(a,b,top-.237,0,x,4.462,2.18);
     else glazing(a,b,top-.237,frame)
    }else{
     shield(a,b,c,d);m.face(a,b,c,d,code,bay)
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
    if(j===0||j===n-1){
     const o=[x,top,z];
     m.face(o,c,d,d,stone,travertine);
     if(j===0)m.face(up(o,-.237),up(c,-.237),up(d,-.237),up(d,-.237),pearl,plain);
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
  const high=levels[n];
  physical(m,x,z,rx*.994,rz*.983,high,high+1.681,band,metal);
  far.panel(x,high+.84,z,rx,1.681,rz,band,metal);
  for(let j=-2;j<=2;j++){
   m.panel(x+j*1.034,high+1.718,z,.951,.077,rz*.715,0x294d73,metal)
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
  for(let k=-8;k<=8;k++){
   f.panel(x+.257*k,3.211,z-rz+2.921,.076,5.331,.085,accent,metal)
  }
  for(const s of sides)planter(x+3.89*s,0,z-rz+2.84,.871)
 }

 const frontEdge=15.26;
 for(const t of towers){
  const rings=Array.from({length:t.n},(_,i)=>ring(t,i));
  distant(t,rings);filigree(t,rings);
  for(let i=0;i<t.n;i++){
   const r=rings[i],opening=t.open.includes(i);
   if(i)slab(r,t.open.includes(i-1),opening);
   else for(let j=0;j<16;j++){
    const p=[r.x,.009,r.z],q=up(r.a[(j+1)%16],.009),s=up(r.a[j],.009);
    m.face(p,q,s,s,stone,travertine)
   }
   if(i===t.n-1)crown(t,r);
   else if(opening)atriumWall(t,r,i);
   else sealed(t,r,rings[i+1],i);
   if(opening){lift(t,i);gallery(t,i)}
  }
 }
 if(east)eastCourt();
 hall();bridge(first);bridge(second);lensHunt();plaza();
 ctx.action(0,H[first],g+.52,1.792,'空中市集 · 街景取景窗',
   ()=>lookout('市集连廊',[0,H[first]+1.677,g+.678],0,-.313));
}
