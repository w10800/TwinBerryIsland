// 云帆望江街. +Z is the water. The cadastral origin is the centre of
// the ground pad, not the access point. No world transform is baked twice.
function PearlB10(ctx){
 'use strict';
 const {lot,m,far,fine:f,group}=ctx;
 if(lot.group!=='B')throw Error('PearlB10 需要北岸 B 组地块');
 const i=lot.index;
 const {plain,brushed:metal,luminous:lit,travertine:stone,oak,wool,softGlass:clear,shadedGlass:glass,lerp:L}=R8;
 const {PI,cos,sin,abs,min,max,atan2,hypot,sqrt}=Math,tau=2*PI,S=[-1,1];
 const [title,N,pitch,shop,keys,room,gameTitle,roofName,tint,blue,silk]=[
  ['月汀茶舍',11,3.89,'月汀茶礼',['bun','tea','cake','jam','loaf'],'临窗茶席','三泡云岭茶','月牙茶庭',0x527cac,0x285287,0xaf7049],
  ['棱镜影廊',18,4.12,'江岸摄影行',['postcard','lens','sun','kit','shell'],'光影画廊','水面追焦','光圈天台',0x3b6290,0x173762,0x325593],
  ['跃浪运动馆',8,4.53,'江畔装备站',['water','towel','socks','sun','sunscreen'],'赛后休息厅','高空投篮','屋顶球场',0x527fc0,0x22497c,0xbc5737],
  ['云锦江宴',15,4.26,'云锦食集',['loaf','juice','meal','cake','coffee'],'望江餐座','宴席配餐','空中餐园',0x6489b1,0x28467b,0x8f455a],
  ['星帆云邸',22,4.44,'星帆旅行社',['towel','lamp','tea','kit','soap'],'云端小憩室','星帆校准','星轨花园',0x406997,0x1a3660,0x365886],
  ['银弧公馆',22,4.02,'银弧工艺铺',['soap','shell','flowers','postcard','lamp'],'江畔起居厅','云端调光','光环露台',0x718fb9,0x324e84,0x6c5996]
 ][i];
 const silver=0xc4d2e3,white=0xf5f5f2,steel=0x8196ac,coal=0x1c2a44,bronze=0xb99668,
  birch=0xc6a98a,walnut=0x78594a,porcelain=0xf6eee0,amber=0xffda98,ice=0xcae8ff;
 const terracotta=0xf18a46,snow=0xfff9ec,sandstone=0xdaaf7d;
 const light=i===1||i===2||i===5?ice:amber;
 const W=lot.w/2-1.994,D=lot.d/2-1.99,F=.032;
 const H=Array.from({length:N},(_,k)=>k===0?F:6.074+(k-1)*pitch),roof=H[N-1];
 const middle=Math.floor(N*.51),side=i%2===0?-1:1,lx=side*4.61,lz=1.278,door=2.986;
 const hash=(a,b)=>R8.hash(321+i*913+a,117+b),mix=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k).getHex();
 const at=(x,y,z)=>ctx.at(x,y,z);
 const box=(...a)=>ctx.box(...a);
 const info={title,desc:'朝江一侧入内挑选'+shop+'的商品，乘梯到 '+(middle+1)+' 层的'+room+'，或到 '+N+' 层'+roofName+'体验'+gameTitle+'。',levels:H,entrance:[0,0,lot.d/2],lift:[lx,lz],actions:[],shop,gameTitle};
 function act(x,y,z,r,label,fn){
   info.actions.push([x,y,z,label]);return ctx.action(x,y,z,r,label,fn)
 }
 const pos=(p,y)=>[p[0],y,p[1]];
 const pairs=(ring,fn)=>ring.forEach((p,j)=>fn(p,ring[(j+1)%ring.length],j));
 const along=(p,q,t)=>[L(p[0],q[0],t),L(p[1],q[1],t)];
 function segment(p,q,w,lo,hi,kind){
   const dx=q[0]-p[0],dz=q[1]-p[1];
   box((q[0]+p[0])/2,(q[1]+p[1])/2,hypot(dx,dz)+.008,w,lo,hi,kind,-atan2(dz,dx))
 }
 function wall(b,p,q,lo,hi,c,mat=plain){
   b.face(pos(p,lo),pos(p,hi),pos(q,hi),pos(q,lo),c,mat)
 }
 function strut(b,p,q,w,c,mat=metal){
   const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],l=hypot(dx,dz);
   b.panel((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,hypot(l,dy),w,w,c,mat,0,[0,-atan2(dz,dx),atan2(dy,l)])
 }
 function post(b,x,z,y,h,r,c,mat=metal){
   b.disc(x,y+h/2,z,r,h,c,mat,9);box(x,z,1.94*r,1.94*r,y,y+h,'post')
 }
 function item(b,x,z,y,w,h,d,c,mat=plain,kind='seat',r=0){
   b.panel(x,y+h/2,z,w,h,d,c,mat,r);box(x,z,w,d,y,y+h,kind)
 }
 function lathe(b,x,y,z,pts,c,mat=plain,n=15){
   const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n);
   b.primitive(g,x,y,z,1,1,1,c,mat);g.dispose()
 }
 // Elliptic outer corners. Real flat centre bays leave room for the shop
 // frontage, the lift and the clear opening. Every tower has its own section law.
 function footprint(k,offset=0,steps=3){
   const t=k/(N-1),b=sin(PI*t),v=sin(PI*2*t);
   let w=W,d=D,x=0,z=-.261,r=2.341;
   if(k){
    switch(i){
     case 0: // broad, sliding limestone terraces
      x=1.49*sin(2*PI*t);w-=.59+2.014*t+1.474*abs(v);d-=.76+.742*t;r=4.53;break;
     case 1: // three faceted setbacks and the diamond frame
      w-=.44+.971*Math.floor(t*2.973);d-=.38+.511*Math.floor(t*2.973);
      r=2.552+1.7*t;x=.692*b;break;
     case 2: // asymmetric stepped bleachers
      w-=.26+Math.floor(k/2)*1.233;x=-Math.floor(k/2)*.775;
      z-=.331*Math.floor(k/2);d-=.267+Math.floor(k/2)*.478;r=1.46;break;
     case 3: // waist of the banquet gallery
      w-=.433+4.217*b;d-=.546+1.114*b;x=1.037*v;r=4.891-.579*b;break;
     case 4: // windward edge remains plumb, the opposite edge sweeps back
      x=-2.211*t*t;w-=.326+3.599*t*t;d-=.642+.984*t;r=2.433+t;break;
     case 5: // a bowed silver drum with three projecting sky salons
      w-=1.086+1.37*b+.414*cos(t*PI*6);x=.991*t;d-=.286+.953*b;r=5.79;break
    }
   }else d-=.681;
   const R=min(r+offset*.6,d+offset-.95,w+offset-4);
   w+=offset;d+=offset;
   const ring=[],n=i===1&&k?1:steps;
   for(let corner=0;corner<4;corner++){
    const ax=(corner===0||corner===3?1:-1)*(w-R),az=(corner<2?1:-1)*(d-R);
    for(let j=0;j<=n;j++){
     let a=(corner+j/n)*PI/2;
     let xx=ax+R*cos(a),zz=az+R*sin(a);
     if(i===5&&k){xx*=1-.076*(zz/d)**2;zz+=.327*cos(PI*xx/w)}
     ring.push([x+xx,z+zz])
    }
   }
   return {ring,x,z,w,d,front:ring[n][1],n}
 }
 const sections=H.map((_,k)=>footprint(k));
 function slab(k){
   const {x,z,ring}=sections[k],y=H[k],t=k?.349:.029;
   // The ground pad already has a collider supplied by the bank.
   const hit=k?ctx.skin(t):null;
   pairs(ring,(p,q)=>{
     const a=[x,y,z],b=pos(q,y),c=pos(p,y);
     m.face(a,b,c,a,k%3?0xc4c4c5:0xdbd5cb,k===0||k===middle||k===N-1?stone:plain);
     if(hit)hit(a,b,c);
     if(k){
      m.face([x,y-t,z],pos(p,y-t),pos(q,y-t),[x,y-t,z],0xdadce1,plain);
      wall(m,p,q,y-t,y,i===1?steel:white,metal)
     }
   });
 }
 function faceBand(b,p,q,u,v,lo,hi,c,mat=plain){
   b.face(pos(p,lo),pos(q,lo),pos(v,hi),pos(u,hi),c,mat)
 }
 // Each floor of the inhabited shaft is optically transparent in the
 // viewing band. Blue spandrels and clear transoms are separate surfaces.
 function facade(k){
   const y=H[k],h=H[k+1]-.349,lower=k===0;
   const ref=sections[k],next=sections[k+1];
   const depth=lower?.456:i===0?.697:i===3?.446:.336;
   const base=footprint(k,-depth);
   // Clip the rigid glass wall to both adjacent floor plates. This keeps
   // the overhang open without leaving a missing panel on a setback.
   const x0=max(ref.x-ref.w,next.x-next.w)+depth,x1=min(ref.x+ref.w,next.x+next.w)-depth,
     z0=max(ref.z-ref.d,next.z-next.d)+depth,z1=min(ref.z+ref.d,next.z+next.d)-depth;
   const mx=(x0+x1)/2,mz=(z0+z1)/2;
   const shape=base.ring.map(([x,z])=>[mx+(x-base.x)*(x1-x0)*.5/base.w,mz+(z-base.z)*(z1-z0)*.5/base.d]);
   const edgeZ=shape[base.n][1];
   function pane(p,q,j){
     const length=hypot(q[0]-p[0],q[1]-p[1]);
     const a=y+(lower?.114:.676),b=h-(lower?.506:.643);
     wall(m,p,q,a,b,lower?0x88b5eb:0x73a8ef,lower?clear:glass);
     wall(m,p,q,y,a,blue,metal);
     wall(m,p,q,b,h,j%3===1?tint:blue,metal);
     segment(p,q,.109,y,h,'glass');
     const count=Math.ceil(length/(i===1?2.333:2.788));
     const dx=(q[0]-p[0])/length,dz=(q[1]-p[1])/length;
     for(let r=0;r<count;r++){
      const l=along(p,q,r/count),u=along(p,q,(r+1)/count);
      const front=p=>[p[0]+dz*.076,p[1]-dx*.076];
      wall(m,front(l),front([l[0]+dx*.085,l[1]+dz*.085]),y,h,lower?bronze:silver,metal);
      if(k&&length>2&&hash(k*47+j,r*11)>.382){
       const w=.247+.226*hash(r*13+j,k*53);
       const h1=along(l,u,.058),h2=along(l,u,w);
       const inset=p=>[p[0]-dz*.117,p[1]+dx*.117];
       wall(m,inset(h1),inset(h2),a,b,hash(k,j+r)>.65?0xb6cbea:0x748daf,plain);
       if(hash(k*93+j,r*27+8)>.58)wall(m,inset(h2),inset(along(l,u,.912)),b-.291,b-.169,(r+k)%3?0xffd89e:ice,lit)
      }
     }
     if(lower||length>3.4){
      const outside=p=>[p[0]+dz*.083,p[1]-dx*.083];
      const warm=hash(3*k,j+9)>.49;
      wall(m,outside(p),outside(q),b+.072,b+.129,warm?amber:ice,lit);
      if(lower){
       strut(f,pos(p,b-.031),pos(q,b-.031),.072,bronze);
       strut(f,pos(p,a),pos(q,a),.071,steel)
      }
     }
   }
   pairs(shape,(p,q,j)=>{
    if(lower&&j===base.n){
     pane(p,[2.341,edgeZ],j);pane([-2.341,edgeZ],q,j);
     m.panel(0,h-.724,edgeZ,4.69,1.448,.193,blue,metal);
     box(0,edgeZ,4.69,.193,h-1.448,h,'beam');
     info.doorZ=edgeZ;
     return
    }
    pane(p,q,j)
   });
   // Folded edge flashing. Alternate warm and ice-white cut lines.
   pairs(ref.ring,(p,q,j)=>{
     const h1=y-.173,h2=y-.109;
     if(k&&((i===0||i===2)||k%3===1||k===middle)){
      const out=v=>[v[0]+(v[0]-ref.x)*.002,v[1]+(v[1]-ref.z)*.002];
      wall(m,out(p),out(q),h1,h2,k%2?light:silver,k%2?lit:metal)
     }
   });
   // A very small, closed silhouette for the opposite bank.
   const low=footprint(k,0,1),upper=footprint(k+1,0,1);
   pairs(low.ring,(p,q,j)=>{
     const a=upper.ring[j],b=upper.ring[(j+1)%upper.ring.length];
     faceBand(far,p,q,a,b,y,H[k+1],j%3===0?blue:tint,metal);
     if(j%2===1||k%2===0){
       const A=r=>[r[0]+(r[0]-upper.x)*.007,r[1]+(r[1]-upper.z)*.007];
       wall(far,A(a),A(b),H[k+1]-.42,H[k+1]-.014,k%4===0?light:silver,k%4===0?lit:plain)
     }
   });
 }
 for(let k=0;k<N;k++){slab(k);if(k<N-1)facade(k)}
 // Different structural systems, rather than six tints on a shared prism.
 // Projecting members follow their own registered volume in plan.
 function ribbon(a,b,w,c,mat=metal,long=false){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dz),angle=-atan2(dz,dx);
   const nx=dy/(hypot(l,dy)||1),ny=-l/(hypot(l,dy)||1);
   const p=(v,k)=>[v[0]+k*nx*cos(angle),v[1]+k*ny,v[2]-k*nx*sin(angle)];
   m.face(p(a,-w/2),p(b,-w/2),p(b,w/2),p(a,w/2),c,mat);
   if(long)far.face(p(a,-w/2),p(b,-w/2),p(b,w/2),p(a,w/2),c,mat);
 }
 function sideRib(p,q,width,c,litSide=false){
   strut(m,p,q,width,c,metal);
   ribbon([p[0],p[1],p[2]+width*.528],[q[0],q[1],q[2]+width*.528],width*.56,litSide?light:white,litSide?lit:plain,true);
   const dx=q[0]-p[0],dz=q[2]-p[2],ds=hypot(dx,dz);
   box((p[0]+q[0])/2,(p[2]+q[2])/2,ds+width,width,min(p[1],q[1])-.021,max(p[1],q[1])+.021,'beam',-atan2(dz,dx))
 }
 const rim=(a,t,z=.224)=>[a.x+t*a.w,a.front+z];
 for(let k=1;k<N;k++){
   const a=sections[k],b=sections[min(k+1,N-1)],y=H[k],top=H[k+1];
   if(i===0||i===2||i===3){
     const w=i===0?.846:i===2?.394:.527,drop=i===2?.781:.448;
     const edge=footprint(k,w);
     const skin=ctx.skin(drop);
     pairs(edge.ring,(p,q,j)=>{
       const h=a.ring[j],v=a.ring[(j+1)%a.ring.length];
       const pts=[pos(p,y),pos(q,y),pos(v,y),pos(h,y)];
       m.face(...pts,white,metal);skin(...pts);
       wall(m,p,q,y-drop,y,k%3===0?0xe3e8f2:white,metal);
       m.face(...pts.map(([x,h,z])=>[x,h-drop,z]),birch,oak);
       const emit=r=>[r[0]+(r[0]-a.x)*.002,r[1]+(r[1]-a.z)*.002];
       if(i===3||k%2)wall(m,emit(p),emit(q),y-drop+.069,y-drop+.137,i===2?0xffbd7b:light,lit);
       if(j%2||i===0)wall(far,p,q,y-drop-.051,y,white,plain);
       segment(p,q,.081,y-drop,y,'beam')
     })
   }
   if(k===N-1)break;
   if(i===1){
    const x=(s,u)=>s*(u.w-3.26);
    for(let s of S){
     for(let sign of S){
       const a0=k%4/4,b0=a0+.25,
        pos1=t=>s*(.089+(a.w-3.373)*(sign===1?t:1-t)),
        pos2=t=>s*(.089+(b.w-3.373)*(sign===1?t:1-t));
       sideRib([pos1(a0),y,a.front+.282],[pos2(b0),top,b.front+.282],.275,white,sign===1&&k%4<2)
     }
     sideRib([x(s,a),y,a.front+.061],[x(s,b),top,b.front+.061],.26,silver)
    }
   }else if(i===4){
    for(let s of S){
     const p=[a.x+s*(a.w-3.68),y,a.front+.364],q=[b.x+s*(b.w-3.68),top,b.front+.364];
     sideRib(p,q,.634,white,true);
     const t=(k-1)/(N-2),v=k/(N-2);
     sideRib([a.x+s*(a.w-3.687)*(1-t**1.43),y,a.front+.441],[b.x+s*(b.w-3.687)*(1-v**1.43),top,b.front+.441],.284,silver);
     sideRib([a.x+s*(a.w+.227),y,a.z],[b.x+s*(b.w+.227),top,b.z],.416,white)
    }
   }else if(i===5){
    for(let j=0;j<a.ring.length;j+=2){
     const u=a.ring[j],v=b.ring[j],e=j<8?1:-1;
     const ext=(p,y)=>[p[0]*1.024,y,p[1]+.247*e];
     sideRib(ext(u,y),ext(v,top),.264,j%4===0?white:silver,j===2||j===4)
    }
   }else if(i===3){
    for(let s of S)for(let u of [.41,.54]){
     sideRib(pos(rim(a,s*u,.763),y),pos(rim(b,s*u,.763),top),.179,white,u>.5)
    }
   }else if(i===2){
    for(let s of S)sideRib([a.x+s*(a.w-2.147),y,a.front+.711],[b.x+s*(b.w-2.147),top,b.front+.711],.451,silver,true)
   }
 }
 // The entrance glass is recessed. The soffit, solid curved canopy and
 // illuminated rim share vertices, including at the tapered tips.
 const archZ=info.doorZ,clearance=4.682;
 function canopy(){
   const skin=ctx.skin(.213),W0=[5.6,6.193,6.716,6.426,6.116,5.887][i],r=lot.d/2-archZ-.44;
   function node(t,k,off=0){
    const x=t*W0,z=archZ-.123+k*(r-(i===1?.416*abs(t):.529*t*t)),
     h=[.673*cos(PI*t/2),.64*abs(t),.372*cos(PI*t*2),.351*sin(PI*t),.62*(1-abs(t)),.591*(1-t*t)][i];
    return [x,4.286+h+.169*k+off,z]
   }
   for(let j=0;j<28;j++){
    const a=j/14-1,b=a+1/14,pts=[node(a,0),node(a,1),node(b,1),node(b,0)];
    skin(...pts);
    for(let g of [m,far])g.face(...pts,i===3?0xd7ab77:white,metal);
    m.face(...pts.map(([x,y,z])=>[x,y-.213,z]),birch,oak);
    m.face(node(a,1),node(b,1),node(b,1,-.213),node(a,1,-.213),blue,metal);
    strut(f,node(a,1,-.181),node(b,1,-.181),.041,light,lit);
    if(j%2===0)strut(f,node(a,0,-.235),node(a,1,-.235),.051,bronze)
   }
   for(let e of S){
    const x=2.347*e;
    item(m,x,archZ+.113,F,.185,3.893,.256,coal,metal,'jamb');
    m.panel(x,2.013,archZ+.253,.057,3.79,.033,light,lit);
    f.pole([x,1.042,archZ+.38],[x,1.91,archZ+.38],.035,bronze,metal,8);
    for(let j of [1.12,1.83])f.pole([x,j,archZ+.38],[x,j,archZ+.241],.024,bronze,metal,6);
    const px=e*(W0-.519),pz=archZ+.932;
    const h=node(px/W0,.428,-.217)[1];
    post(m,px,pz,F,h-F,.124,white);
    f.disc(px,.186,pz,.177,.273,bronze,metal,12);
    for(let j of S)strut(f,[px,h-1.352,pz],[px+.75*j,h-.04,pz],.066,bronze)
   }
   wall(m,[-2.35,archZ+.137],[2.35,archZ+.137],3.497,4.33,coal,metal);
   box(0,archZ+.137,4.705,.07,3.497,4.33,'beam');
   R8.plaque(group,0,3.878,archZ+.182,title,['MOON   /   TEA','PRISM   /   LENS','RIVER   /   CLUB','CLOUD   /   DINING','STAR   /   SAIL','ARC   /   SUITES'][i],2.913,0,{bg:'#213652',ink:'#fff3d6',rim:'#c6aa7b'});
   f.panel(0,.048,archZ,4.468,.017,.272,bronze,metal)
 }
 canopy();
 const stops=H.map(y=>{let p=at(lx,y,lz);return {x:p.x,y:p.y,z:p.z,yaw:-lot.a,pitch:-.067}});
 const typeFor=k=>k===0?shop:k===N-1?roofName:k===middle?room:['江景回廊','读书室','窗边客厅'][k%3];
 const ride=(from,to)=>Lift10.ride({id:ctx.id,title,stops,from:from+1,to:to+1,depth:door-lz,half:1.132,slack:.937,clearance:D-door+.692});
 function elevator(k){
   const y=H[k],h=k===N-1?3.632:H[k+1]-y-.342;
   const x=lx,z=door;
   item(m,x,z+1.538,y,3.943,h,3.076,coal,metal,'shaft');
   // Thin separate reveals eliminate coplanar door surfaces.
   for(let e of S){
    m.panel(x+e*.552,y+1.325,z-.032,1.089,2.641,.044,steel,metal);
    m.panel(x+e*1.176,y+1.398,z-.071,.091,2.789,.131,bronze,metal);
    m.panel(x+e*1.247,y+1.386,z-.082,.034,2.724,.094,light,lit);
    f.panel(x+e*1.601,y+1.319,z-.064,.194,.437,.086,silver,metal);
    f.panel(x+e*1.602,y+1.319,z-.111,.074,.094,.013,amber,lit)
   }
   m.panel(x,y+2.695,z-.091,2.281,.057,.079,bronze,metal);
   m.panel(x,y+2.995,z-.05,1.573,.376,.073,blue,metal);
   // Luminous seven-segment numbers above actual lift landings.
   const str=(k+1)+'F';
   for(let j=0;j<str.length;j++){
    const code=str[j]==='F'?'afge':['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'][+str[j]];
    for(let [t,u,v,w,h] of [['a',0,2,2,0],['b',1,1,0,2],['c',1,-1,0,2],['d',0,-2,2,0],['e',-1,-1,0,2],['f',-1,1,0,2],['g',0,0,2,0]]){
      const xx=x-(j-(str.length-1)/2)*.236-u*.067,yy=y+2.995+v*.067;
      if(code.includes(t))wall(f,[xx-w*.031-.009,z-.09],[xx+w*.031+.009,z-.09],yy-h*.031-.009,yy+h*.031+.009,ice,lit)
    }
   }
   if(!k)R8.plaque(group,x,y+3.733,z-.076,'观景电梯','LIFT   /   1 – '+N+'F',2.259,PI,{bg:'#203356',rim:'#cfb688'});
   if(k===N-1){
    item(m,x,z+1.548,y+h,4.165,.265,3.337,white,metal,'roof');
    far.panel(x,y+h/2,z+1.538,3.984,h,3.112,blue,plain)
   }
   act(x,y,lz,1.91,'观景电梯 · '+(k+1)+'F',()=>{
    const floors=[N-1,middle,0,...Array.from({length:N},(_,v)=>v)].filter((v,j,all)=>all.indexOf(v)===j);
    Trips.pick(title+' · 观景电梯','当前 '+(k+1)+'F　·　'+typeFor(k),floors.map(to=>[(to+1)+'F　'+typeFor(to),to===k?'本层':to===N-1?gameTitle+' · 临江取景':to===middle?'空中共享客厅':to===0?'出门前往滨水步道':'在窗前小坐，看看江面',()=>ride(k,to),k===to]))
   })
 }
 H.forEach((_,k)=>elevator(k));
 // Interior joinery. Recessed art walls, window reveals and seasonal
 // arrangements live in the fine batch, not a separate draw per room.
 const shopX=-side*6.214,shopZ=-1.226,shopW=5.784;
 function fresh(x,y,z,r=.44,tall=false){
   const height=r*1.46;
   box(x,z,r*1.78,r*1.78,y,y+height+.22,'pot');
   lathe(f,x,y,z,[[r*.72,0],[r,.145],[.93*r,height*.91],[r,height],[0,height]],porcelain,stone,12);
   f.disc(x,y+height-.026,z,r*1.013,.044,bronze,metal,14);
   const base=y+height;
   if(tall){
    f.pole([x,base,z],[x+.17,base+1.552,z-.037],.061,walnut,oak,8);
    box(x,z,.324,.246,base,base+1.97,'trunk')
   }
   for(let j=0;j<(tall?34:18);j++){
    const a=j*2.399,k=hash(Math.round(x*11),j);
    const width=(.643+.79*k)*r,h=(tall?1.43:0)+r*(2.491-1.506*k);
    const p=(t,v)=>[x+width*cos(a)*t-v*sin(a),base+h*t+.264*sin(t*PI)-.393*abs(v),z+width*sin(a)*t+v*cos(a)];
    for(let e of S)f.face(p(tall?.51:0,0),p(.802,.223*e*r),p(1,0),p(.772,0),[0x56774e,0x68874e,0x839c63,0x476a50][j%4],plain);
    if(j%5===1)f.disc(...p(1,0),.039,.107,0xfcd3bc,plain,7)
   }
 }
 function woven(x,y,z,w,d){
   f.panel(x,y+.015,z,w,.023,d,0xd3c2a8,wool);
   for(let e of S)for(let j=0;j<3;j++){
    const offset=.061+.044*j;
    f.panel(x,y+.029,z+e*(d/2-offset),w-.103,.006,.019,j===1?silk:white,wool);
    f.panel(x+e*(w/2-offset),y+.03,z,.019,.005,d-.115,j===1?silk:white,wool)
   }
   for(let j=-4;j<=4;j++){
    let u=x+w*.083*j;
    for(let e of S)for(let k of S){
     const p=(a,b)=>[u+a,y+.029,z+d*.34*e+b];
     f.face(p(0,.143*k),p(.119,0),p(0,.104*k),p(-.119,0),k===1?silk:white,wool)
    }
   }
 }
 function serve(x,y,z){
   f.disc(x,y+.012,z,.151,.024,bronze,metal,15);
   lathe(f,x,y+.028,z,[[.064,0],[.091,.089],[.089,.137],[.081,.137],[.079,.115],[0,.114]],porcelain,plain,14);
   f.disc(x,y+.149,z,.08,.01,0x633d2a,plain,14);
   f.hoop(x+.092,y+.101,z,.043,.011,porcelain,plain,'z',10)
 }
 function hang(x,ceiling,z,r=.34,drop=1.06){
   const y=ceiling-drop;
   f.pole([x,ceiling,z],[x,y,z],.011,coal,metal,5);
   lathe(f,x,y,z,[[0,-r*.631],[r*.8,-r*.496],[r,-r*.16],[r*.826,r*.438],[r*.37,r*.864],[0,r*.901]],amber,lit,18);
   for(let k of [-1,0,1]){
    const h=y+k*r*.397,w=r*(k===0?1:.884);
    lathe(f,x,h,z,[[w,-.011],[w,.011]],bronze,metal,15)
   }
 }
 function linger(label,eye,look,fov=60){
   const p=at(...eye),target=at(...look),dx=target.x-p.x,dz=target.z-p.z;
   const yaw=atan2(dx,-dz),pitch=atan2(target.y-p.y,hypot(dx,dz));
   let zoom=false;
   Trips.begin({kind:'rest9',title:label,buttons:[
    ['KeyQ',()=>zoom?'全景':'拉近',()=>{zoom=!zoom;update()}],
    ['KeyF','留影',()=>Trips.snapshot(label)],['KeyE','起身',()=>Trips.leave()]],
    enter(){update()},lens(){Trips.camera(p.x,p.y,p.z,yaw+this.pan,pitch+this.tilt,zoom?27:fov)}
   });
   function update(){Trips.status(label,'拖动环顾 · 按 F 留影，E 返回')}
 }
 function retail(){
   const w=shopW,x=shopX,z=shopZ,y=F,edge=1.063;
   item(m,x,z,y,w,.953,1.238,blue,metal,'shop',.067);
   m.panel(x,y+edge-.066,z,w+.132,.132,1.386,porcelain,stone,.052);
   f.panel(x,y+.879,z+.636,w-.18,.029,.025,amber,lit);
   for(let j=-17;j<=17;j++)f.panel(x+j*.158,y+.473,z+.629,.066,.71,.046,j%3?birch:bronze,oak);
   // Low brass price clips sit on the exposed lip of each shelf.
   // Keep the shelf cards below the goods, including the top row.
   const goods=keys.map((key,k)=>({key,x:(k-2)*1.046,y:edge,z:-.082,scale:1.04,tagZ:.362}));
   const v=z-2.791;
   item(m,x,v,y,w+.959,4.133,.21,coal,metal,'wall');
   for(let j=0;j<3;j++){
    const h=1.034+j*.824;
    f.panel(x,y+h-.068,v+.421,w+.571,.136,.643,birch,oak);
    f.panel(x,y+h-.105,v+.753,w+.524,.024,.023,light,lit);
    for(let k=0;k<5;k++){
     if(j!==0&&(k+j)%2)continue;
     goods.push({key:keys[k],x:(k-2)*1.046,y:h,z:v+.423-z,scale:.72,tagZ:.495,tagY:-.166,tagW:.367})
    }
   }
   for(let k=0;k<=5;k++)f.panel(x+(k-2.5)*1.046,y+2.014,v+.244,.052,2.693,.231,bronze,metal);
   box(x,v+.427,w+.571,.692,y,y+3.152,'cabinet');
   f.panel(x,y+3.627,v+.148,3.955,.951,.061,blue,metal);
   R8.plaque(group,x,y+3.644,v+.192,shop,['T E A   G A L L E R Y','O P T I C S','S P O R T','D E L I','M I N I   B A R','A T E L I E R'][i],3.397,0,{bg:'#1e324a',ink:'#ffeed2',rim:'#bca275'});
   for(let k of [-1,0,1])hang(x+k*1.635,H[1]-.343,z,.271,2.53+.253*cos(k*PI));
   const browse=ctx.counter(shop,x,y,z,0,goods);
   act(x,y,z+1.548,3.22,shop+' · 实物选购',browse);
   info.counter=[x,y,z+1.548];
   fresh(x-side*3.711,y,z,.484,true)
 }
 function lounge(k){
   const y=H[k],special=k===middle,base=k===0,x=base?side*7.495:-side*4.895;
   const z=base?-3.087:-2.368,mode=base?1:k%3,bed=special&&i>=4;
   const colour=(k+i)%2?0xc6d5e7:0xece2d1;
   const sofa=(h,d,w)=>{
    box(x,z,w,d,y,y+h+.087,'seat');
    f.panel(x,y+.238,z,w-.12,.317,d-.073,walnut,oak);
    f.panel(x,y+.458,z,w,.226,d,colour,wool,base||special?.102:0);
    f.panel(x,y+.731,z-d*.41,w,.648,.242,silk,wool,base||special?.112:0,[-.107,0,0]);
    for(let e of S){
     f.panel(x+e*(w*.5-.393),y+.75,z-.054,.532,.471,.202,porcelain,wool,base||special?.096:0,[-.263,.173*e,.093*e]);
     f.panel(x+e*(w*.5-.128),y+.564,z,.213,.384,d*.87,colour,wool)
    }
   };
   let view=[x,y+1.219,z+.041],stand=[x,y,z+.981];
   if(bed){
    woven(x,y,z+.414,4.781,4.006);
    f.panel(x,y+1.103,z-1.26,4.647,2.16,.183,walnut,oak);
    box(x,z-1.26,4.647,.19,y,y+2.186,'wall');
    for(let j=-8;j<=8;j++)f.panel(x+j*.248,y+1.046,z-1.143,.234,1.848,.11,i===4?0xc2d1e6:0xe0cebb,wool,.041);
    item(f,x,z+.241,y,2.739,.416,2.587,walnut,oak,'bed',.056);
    f.panel(x,y+.516,z+.242,2.592,.238,2.498,porcelain,wool,.109);
    f.panel(x,y+.703,z+.611,2.611,.245,1.931,snow,wool,.111);
    f.panel(x,y+.847,z+1.085,2.639,.081,.611,silk,wool,.037);
    for(let e of S){
     f.panel(x+e*.612,y+.841,z-.602,1.086,.318,.668,white,wool,.147,[-.372,0,0]);
     f.panel(x+e*.475,y+.941,z-.214,.647,.338,.218,silk,wool,.105,[-.245,.051*e,0]);
     item(f,x+e*1.779,z-.62,y,.582,.58,.676,birch,oak,'table',.054);
     hang(x+e*1.779,H[k+1]-.343,z-.62,.214,pitch-1.78)
    }
    box(x,z+.24,2.68,2.613,y+.416,y+.87,'bed');
    view=[x,y+1.273,z-.316];stand=[x,y,z+2.267]
   }else if(!base&&!special&&mode===1){
    view=[x-.911,y+1.219,z-.866];
    item(f,x,z,y,3.737,.792,.824,walnut,oak,'table');
    for(let j=-2;j<=2;j++)f.panel(x+j*.436,y+.824,z,.386,.061,.374,j%2?silk:white,wool);
    for(let e of S){
     let u=x+e*.911;
     item(f,u,z-.908,y,.704,.522,.597,coal,metal,'seat');
     f.panel(u,y+.749,z-1.188,.714,.611,.122,colour,wool);
    }
   }else{
    sofa(.97,1.143,3.964);
    const u=z+1.779;
    item(f,x,u,y,2.175,.412,.736,porcelain,stone,'table',base||special?.071:0);
    if(special||base){
     woven(x,y,z+.621,4.917,3.841);
     serve(x-.427,y+.416,u);serve(x+.482,y+.416,u);
     for(let e of S)hang(x+e*1.171,H[k+1]-.356,u,.254,base?2.637:1.03)
    }
    stand=[x,y,u+.929]
   }
   if(!base){
    const a=special?room:typeFor(k);
    act(...stand,1.653,a+(bed?' · 躺下':' · 小坐'),()=>linger(title+' · '+a,view,[x,y+1.38,7.756]));
    if(special)info.lounge=stand
   }else{
    act(...stand,1.537,'迎宾厅 · 靠窗小坐',()=>linger(title+' · 迎宾厅',view,[0,1.39,7.5]));
    info.welcome=stand
   }
 }

 function floorFit(k){
   const y=H[k],h=H[k+1]-y-.349;
   lounge(k);
   // Overhead line lighting also reads through the glass from the river.
   for(let e of S){
    m.panel(e*2.178,y+h-.043,.219,.054,.06,10.292,k%4===0?light:0x9cacc8,k%4===0?lit:metal);
    if(k===0||k===middle){
     const z=sections[k].front-1.493;
     fresh(3.072*e,y,z,.392,true);
     const x=e*2.963;
     for(let j=-2;j<=2;j++)f.panel(x+.151*j,y+h/2,-5.188,.058,h,.122,birch,oak,0,[0,e*.33,0]);
     box(x,-5.188,.729,.138,y,y+h,'post')
    }
   }
   if(!k)return;
   const x=side*5.906,z=-3.919;
   f.panel(x,y+1.351,z,4.531,2.417,.149,k%2?blue:coal,metal);
   box(x,z,4.532,.246,y,y+2.598,'wall');
   for(let j=-5;j<=5;j++){
    const h=.479+.866*(.5+.5*cos(j*.723+k*.66));
    f.panel(x+j*.344,y+1.341,z+.113,.227,h,.081,j%3===0?bronze:tint,metal)
   }
   if(k===middle||k%4===2){
    fresh(x-side*2.678,y,z+.686,.478,true);
    f.panel(x,y+2.447,z+.11,4.147,.039,.04,amber,lit)
   }
 }
 retail();
 for(let k=0;k<N-1;k++)floorFit(k);
 // A braided wool arrival runner with an inlaid compass, visible from the quay.
 for(let e of S){
   f.panel(e*1.631,.049,1.414,.046,.017,12.137,bronze,metal);
   f.panel(e*1.528,.047,1.414,.018,.014,12.137,bronze,metal)
 }
 f.panel(0,.041,1.411,2.973,.016,11.974,0xe1d8c8,wool);
 for(let j=0;j<24;j++){
   const a=j*PI/12,p=(u,r)=>[sin(a+u)*r,.053,3.957+cos(a+u)*r];
   f.face(p(0,.193),p(-.092,.639),p(0,j%3?.941:1.237),p(.092,.639),j%3?silk:bronze,metal)
 }
 for(let j=0;j<9;j++){
   let a=j*tau/9;
   hang(1.673*cos(a),H[1]-.369,3.973+.994*sin(a),.196+.053*(j%2),1.235+.47*cos(a*2+i))
 }
 // A freestanding object at the end of each lobby, read directly from
 // the threshold. Keep the full width of the central walking line in front.
 function lobbyArt(){
  const h=2.437,z=-5.173,head=H[1]-.354;
  f.panel(0,.147,z,4.822,.208,1.162,blue,metal,.093);
  f.panel(0,.283,z,4.681,.082,1.116,porcelain,stone);
  box(0,z,4.876,1.231,F,.327,'plinth');
  box(0,z,4.216,.873,.327,4.582,'exhibit');
  // Three contrasting finishes: satin ribs, brass fillets and a glass recess.
  const backdrop=i%2?coal:blue;
  item(m,0,z-.55,F,5.366,4.845,.151,backdrop,metal,'wall');
  for(let j=-23;j<=23;j++)f.panel(j*.111,2.486,z-.438,.029,4.636,.057,j%3?blue:steel,metal);
  for(let e of S){
    f.panel(e*2.508,2.518,z-.361,.045,4.633,.041,light,lit);
    f.panel(0,2.493+e*2.259,z-.368,5.127,.051,.048,bronze,metal)
  }
  function crescent(radius,width,start,len,x,y,z,col,batch,mat){
    for(let k=0;k<42;k++){
      let q=(u,r)=>[x+r*cos(start+len*u/42),y+r*sin(start+len*u/42),z];
      batch.face(q(k,radius),q(k+1,radius),q(k+1,radius+width),q(k,radius+width),col,mat)
    }
  }
  function leaf(x,y,z,a,d,w,c){
    const p=(u,v)=>[x+cos(a)*u*d-sin(a)*v*w,y+sin(a)*u*d+cos(a)*v*w,z+.052*sin(u*PI)];
    for(let j=0;j<6;j++){
     let u=j/6,v=u+1/6;
     for(let e of S)f.face(p(u,0),p(u,e*sin(u*PI)),p(v,e*sin(v*PI)),p(v,0),e===1?c:mix(c,white,.292),metal)
    }
  }
  if(i===0){
   crescent(1.464,.247,.407,4.934,-.219,h,z,bronze,m,metal);
   crescent(1.717,.028,.41,4.925,-.219,h,z,amber,m,lit);
   for(let j=0;j<12;j++){
    let x=-1.867+.321*j,y=1.487+.428*sin(j*.492);
    leaf(x,y,z+.171,.473+.176*cos(j),.732,.112,j%2?silver:white)
   }
   f.bulb(.921,3.114,z,.408,.408,.094,amber,lit)
  }else if(i===1){
   for(let j=0;j<9;j++){
    const a=tau*j/9;
    const p=(r,a,t)=>[r*cos(a),h+r*sin(a),z+t];
    m.face(p(1.874,a,.017),p(1.874,a+.688,.039),p(.656,a+1.356,.139),p(.656,a+.676,.214),j%2?steel:tint,metal);
    f.pole(p(1.865,a,.088),p(.653,a+.692,.261),.024,ice,lit,6)
   }
   crescent(.644,.036,0,tau,0,h,z+.216,ice,m,lit);
   crescent(1.883,.029,0,tau,0,h,z+.062,silver,m,metal)
  }else if(i===2){
   for(let j=0;j<5;j++){
    let x=-1.689+j*.844,y=1.261+1.933*sin((j+.176)*PI/4.82);
    m.bulb(x,y,z,.306,.306,.293,j%2?white:terracotta,plain);
    f.pole([x,.341,z],[x,y,z],.022,bronze,metal,5)
   }
   for(let j=0;j<3;j++)crescent(1.721+.176*j,.054,.166,2.789,0,1.906,z-.042,ice,m,lit)
  }else if(i===3){
   for(let j=0;j<27;j++)leaf(0,1.071,z+.129,.129+j*.111,2.236+.652*sin(j*.77),.185,j%3===0?amber:bronze);
   crescent(.619,.023,0,tau,0,1.369,z+.233,amber,m,lit)
  }else if(i===4){
   for(let j=0;j<3;j++){
    let x=-1.931+j*1.079;
    for(let k=0;k<19;k++){
     const q=t=>[x+t*.074,1.002+(1-t)**1.37*(3.314-j*.448),z+.018*j+.221*sin(t*PI)];
     const u=k/19,v=(k+1)/19;
     f.face(q(u),q(v),[x+v*1.253,1,z+.081*j],[x+u*1.253,1,z+.071*j],j%2?bronze:0x9dbed6,metal)
    }
    f.pole([x,1,z+.071*j],[x,4.363-j*.448,z+.071*j],.041,ice,lit,6)
   }
  }else{
   for(let j=0;j<8;j++)crescent(.436+j*.191,.078,j*.643,PI*1.53,0,h,z+.163*sin(j*.57),j%2?silver:amber,m,j%2?metal:lit)
  }
  for(let e of S){
   if(e===side)fresh(e*4.117,F,-3.576,.434,true);
   for(let j=0;j<5;j++)f.panel(e*(1.55+j*.192),head-.044,1.438,.06,.071,10.544,j%2?bronze:birch,oak)
  }
 }
 lobbyArt();
 // All six roofs are occupied gardens. The moving equipment has a single
 // pivot, active only in a Trips session. Roof furniture is visible even
 // when the developer chooses a short range for the lobby's fine batch.
 const top=sections[N-1],gx=-side*4.674,gy=roof,gz=1.479,scopeZ=top.front-1.126;
 const deck=footprint(N-1,-.213);
 // Close the simplified shell at altitude, including its elevated garden.
 pairs(footprint(N-1,0,1).ring,(p,q)=>{
  const centre=[top.x,roof,top.z];
  far.face(centre,pos(q,roof),pos(p,roof),centre,silver,plain)
 });
 pairs(deck.ring,(p,q,j)=>{
   wall(m,p,q,roof+.075,roof+1.215,0xa8cef7,clear);
   wall(m,p,q,roof,roof+.098,steel,metal);
   wall(m,p,q,roof+1.196,roof+1.26,silver,metal);
   strut(f,pos(p,roof+1.252),pos(q,roof+1.252),.051,bronze);
   wall(far,p,q,roof,roof+.845,tint,plain);
   segment(p,q,.092,roof,roof+1.268,'rail');
   const count=Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/2.221);
   for(let t=0;t<count;t++){
    let [x,z]=along(p,q,t/count);
    m.panel(x,roof+.643,z,.043,1.243,.043,steel,metal)
   }
 });
 // Front-facing monocular. Changing lens or direction does not move the player.
 m.disc(0,roof+.624,scopeZ,.079,1.248,silver,metal,10);
 m.disc(0,roof+.082,scopeZ,.256,.164,blue,metal,16);
 for(let k of S){
  m.pole([k*.096,roof+1.236,scopeZ-.202],[k*.096,roof+1.335,scopeZ+.257],.094,coal,metal,10);
  m.pole([k*.096,roof+1.321,scopeZ+.189],[k*.096,roof+1.341,scopeZ+.292],.104,bronze,metal,10)
 }
 box(0,scopeZ,.432,.559,roof,roof+1.46,'scope');
 info.scope=[0,roof,scopeZ-1.098];
 act(...info.scope,1.668,'江面望远镜 · 切换焦距',()=>linger(title+' · '+roofName,[0,roof+1.547,scopeZ+.34],[0,roof*.57,175],51));
 function terraceGarden(x,z,w,d){
   item(m,x,z,roof,w,.551,d,white,stone,'planter');
   m.panel(x,roof+.577,z,w+.012,.047,d+.014,bronze,metal);
   m.panel(x,roof+.604,z,w-.144,.023,d-.132,walnut,plain);
   const wide=w>d,run=max(w,d),n=Math.floor(run*5.7);
   for(let j=0;j<n;j++){
    let u=(j/n-.5)*run*.894,v=.477*sin(j*2.4)*min(w,d),x0=x+(wide?u:v),z0=z+(wide?v:u);
    let p=[x0,roof+.611,z0],h=.339+.474*hash(j,33);
    for(let k of S)for(let l of S){
     const c=k*.237,r=l*.223;
     m.face(p,[x0+c,roof+.613+h*.631,z0+r*.5],[x0+c*1.45,roof+.634+h,z0+r*1.75],
       [x0+c*.463,roof+.573+h*.617,z0+r],k*l>0?0x617845:0x8b9964,plain)
    }
   }
   far.panel(x,roof+.523,z,w,.787,d,0x677b5e,plain)
 }
 for(let e of S){
   let u=top.x+e*(top.w-2.19);
   terraceGarden(u,-.47,1.221,5.264);
   fresh(u,roof+.613,-.491,.427,true);
   if(e===-side&&i!==2)terraceGarden(gx,top.front-1.529,3.952,.824)
 }
 function roofWing(segments,steps,pt,depth,shade,glassRoof=false,wrap=false){
   const hit=ctx.skin(depth);
   const below=p=>[p[0],p[1]-depth,p[2]];
   for(let j=0;j<segments;j++)for(let k=0;k<steps;k++){
    const p=(a,b)=>pt((j+a)/segments,(k+b)/steps);
    const v=[p(0,0),p(1,0),p(1,1),p(0,1)];
    hit(...v);
    m.face(...v,j%4?shade:silver,glassRoof&&j%4===1?glass:metal);
    m.face(...v.map(below),j%3?birch:sandstone,glassRoof&&j%4===1?glass:oak);
    for(let [a,b,ok]of [[0,1,k===0],[2,3,k===steps-1],[0,3,!wrap&&j===0],[1,2,!wrap&&j===segments-1]]){
     if(!ok)continue;
     const r=v[a],s=v[b],lo=below(r),hi=below(s);
     for(let g of [m,far])g.face(r,s,hi,lo,white,metal);
     m.face(lo,hi,[hi[0],hi[1]+.091,hi[2]],[lo[0],lo[1]+.091,lo[2]],light,lit)
    }
    if(j%3===0)strut(f,below(v[0]),below(v[3]),.062,bronze);
    if(k===0)far.face(pt(j/segments,0),pt((j+1)/segments,0),pt((j+1)/segments,1),pt(j/segments,1),shade,metal)
   }
 }

 function pier(x,z,topY){
   const h=topY-roof;
   post(m,x,z,roof,h,.117,white);
   far.panel(x,roof+h/2,z,.193,h,.193,silver,metal);
   m.disc(x,roof+.174,z,.171,.348,bronze,metal,9)
 }
 if(i===0){
   const arc=(t,r)=>{
    let a=t*PI*1.18-.094*PI;
    return [top.x+(4.26+r*4.375)*cos(a),roof+3.991+.553*cos(a*3)+.633*r,.987-(2+r*3.712)*sin(a)]
   };
   roofWing(30,3,arc,.231,white,true);
   for(let u of [.096,.441,.892]){
    let [x,y,z]=arc(u,.712);pier(x,z,y-.201)
   }
 }else if(i===1||i===5){
   const band=(u,v)=>{
    const a=u*tau,rx=(i===1?7.61:9.778)-2.323*v,rz=(i===1?4.548:5.952)-1.829*v;
    return [top.x+rx*cos(a),roof+(i===1?5.814:7.611)+(i===1?.988*cos(4*a):2.118*cos(a+.15))-.388*v,top.z+rz*sin(a)]
   };
   roofWing(i===1?32:48,2,band,.488,i===1?blue:silver,false,true);
   for(let v of [.092,.417,.582,.908]){
    let [x,y,z]=band(v,.39);pier(x,z,y-.37)
   }
 }else if(i===2){
   const shade=(u,v)=>[-8.35+7.57*u,roof+4.315+.683*(2*u-1)**2+.149*cos(u*tau*3)+.522*v,-4.74+5.24*v];
   roofWing(18,2,shade,.207,silver);
   for(let j of [.081,.92])for(let t of [.096,.576]){
    const [x,y,z]=shade(j,t);pier(x,z,y-.151)
   }
 }else if(i===3){
   for(let e of S){
    const sail=(u,v)=>{
     let a=2*u-1,b=2*v-1;
     return [e*(1.325+u*9.113),roof+4.316+.819*(a*a+b*b)+1.346*a*b+e*.328,-4.513+v*6.182]
    };
    roofWing(13,7,sail,.141,white,true);
    for(let j of [.113,.886])for(let k of [.092,.491]){
     const [x,y,z]=sail(j,k);pier(x,z,y-.072)
    }
   }
 }else{
   // Wing-like crown: a tall sail under tension with an unbroken river view.
   const mast=(u,v)=>[-10.483+17.646*u,roof+4.334+13.122*(1-u)**2*(1-.48*v)+1.471*sin(PI*v)*sin(PI*u),
      -5.79+v*(6.538-3.061*u)+.726*sin(u*PI)];
   roofWing(24,7,mast,.342,silver,true);
   for(let u of [.04,.917])for(let v of [.083,.942]){
    const [x,y,z]=mast(u,v);pier(x,z,y-.283)
   }
   for(let j=0;j<6;j++)for(let h=0;h<9;h++){
    const p=u=>mast(.04+(.12+j*.116)*u/9,.096+.023*j);
    strut(f,p(h),p(h+1),.041,bronze)
   }
 }
 // The river side of the lift pavilion is a glazed lantern even at a
 // distance. The occupied roof garden keeps its own shade and low seating.
 function pavilion(){
  const y=roof,z=door+3.111;
  m.panel(lx,y+1.871,z,3.766,3.37,.061,tint,metal);
  for(let k=-4;k<=4;k++){
    m.panel(lx+k*.421,y+1.83,z+.034,.046,3.424,.083,silver,metal);
    if(k%3===1)f.panel(lx+k*.421,y+1.86,z+.083,.017,3.28,.019,amber,lit)
  }
  for(let e of S){
   m.panel(lx+e*1.99,y+1.74,door+1.546,.049,3.439,3.201,silver,metal);
   for(let j=0;j<10;j++){
    f.panel(lx+e*2.033,y+1.793,door+.192+j*.293,.072,3.361,.121,j%3===0?bronze:steel,metal)
   }
  }
  m.panel(lx,y+3.553,z,.38+3.783,.074,.126,light,lit);
  const x=side*3.556,v=-3.513;
  // Continuous semicircle of upholstered benches behind the lift landing.
  const point=(u,r,h)=>[x+r*cos(u),y+h,v-r*.957*sin(u)];
  for(let j=0;j<17;j++){
   const a=j*PI/17,b=(j+1)*PI/17;
   const sector=(r0,r1,h0,h1,c,g)=>g.face(point(a,r0,h0),point(b,r0,h0),point(b,r1,h1),point(a,r1,h1),c,c===birch?oak:wool);
   sector(2.319,2.319,.038,.721,birch,m);
   sector(1.592,1.592,.038,.443,walnut,f);
   sector(1.592,2.327,.448,.448,j%2?porcelain:white,m);
   sector(2.181,2.319,.744,.744,silk,m);
   sector(2.181,2.181,.437,.744,silk,f);
   const mid=(a+b)/2,u=x+1.957*cos(mid),z=v-1.875*sin(mid);
   box(u,z,.467,.756,y,y+.761,'seat',mid-PI*.5)
  }
  const eye=[x,y+1.178,v-1.914];
  const landing=[x,y,v-.512];
  info.garden=landing;
  act(...landing,1.473,'花园环座 · 看江',()=>linger(title+' · 花园环座',eye,[0,y+.546,17.6]));
  for(let j=-2;j<=2;j++){
   const a=PI*.5+j*.48,u=x+2.821*cos(a),z=v-2.491*sin(a);
   if(abs(u-top.x)<top.w-3.36&&abs(z-top.z)<top.d-.93){
    fresh(u,y,z,.253,j===0)
   }
  }
 }
 pavilion();
 // Compact, dynamically actuated equipment. Single group and no extra
 // animation loop. A session owns input and teardown, never the clock.
 const rig=R8.group(title+' · 体验器具',group),moving=[];
 function swivel(x,y,z,build){
   const g=R8.group('转件',rig,x,y,z),set=R8.model(g,false);
   build(set);set.end();moving.push(g);return g
 }
 const C=gy+.906;
 if(i!==2){
   item(m,gx,gz,gy,3.371,.723,1.52,blue,metal,'table');
   box(gx,gz,3.478,1.696,gy+.723,gy+.906,'table');
   m.panel(gx,gy+.805,gz,3.478,.202,1.696,porcelain,stone,.084);
   f.panel(gx,gy+.618,gz-.771,3.336,.023,.017,amber,lit);
   for(let j=-12;j<=12;j++)f.panel(gx+j*.124,gy+.363,gz-.769,.061,.459,.029,birch,oak)
 }
 const colours=[0xebb469,0xa4c3f9,0xb66d64];
 if(i===0){
   for(let j=-1;j<=1;j++){
    let x=gx+j*.844;
    m.disc(x,C+.029,gz,.288,.077,walnut,oak,18);
    lathe(f,x,C+.069,gz,[[.108,0],[.177,.06],[.225,.227],[.207,.247],[.19,.219],[.092,.064],[0,.059]],white,stone,24);
    m.disc(x,C+.263,gz,.194,.011,bronze,metal,22)
   }
   swivel(gx,C+.83,gz+.194,b=>{
    lathe(b,0,0,0,[[.16,0],[.247,.057],[.278,.211],[.191,.352],[.101,.397],[.124,.419],[0,.449]],blue,metal,29);
    b.pipe([[-.136,.187,0],[-.353,.247,-.098],[-.516,.373,-.169]],.044,bronze,metal,8);
    b.pipe([[.219,.097,0],[.409,.089,0],[.433,.344,0],[.186,.338,0]],.029,bronze,metal,8);
    b.disc(0,.459,0,.066,.056,bronze,metal,12)
   });
   for(let e of S)m.pole([gx+.861*e,C,gz+.476],[gx+.253*e,C+1.186,gz+.167],.041,bronze,metal,9)
 }else if(i===1){
   m.hoop(gx,C+1.063,gz-.382,.472,.032,bronze,metal,'z',34);
   m.panel(gx,C+.316,gz-.382,.067,.614,.062,coal,metal);
   swivel(gx,C+1.18,gz+.127,b=>{
    for(let e of S){
     b.face([.314,0,0],[0,.046,.043],[-.392,.084,.045],[-.166,.017,0],white,plain);
     b.face([.214,0,0],[-.229,0,0],[-.403,.094,e*.628],[.176,.172,e*.273],e>0?amber:ice,lit)
    }
   })
 }else if(i===2){
   const x=gx-.991;
   m.panel(x,gy+.017,.042,6.371,.029,9.093,0x386294,plain);
   for(let e of S)m.panel(x+e*3.128,gy+.039,0,.079,.029,8.986,white,plain);
   for(let j=0;j<18;j++){
    let p=(k,r)=>[x+r*cos(k*PI/18),gy+.041,3.256-r*sin(k*PI/18)];
    m.face(p(j,2.389),p(j+1,2.389),p(j+1,2.443),p(j,2.443),white,plain)
   }
   post(m,x,4.612,gy,3.466,.107,steel);
   m.panel(x,gy+3.416,4.286,1.821,1.129,.129,white,plain);
   m.panel(x,gy+3.369,4.209,.664,.493,.032,terracotta,plain);
   m.hoop(x,gy+3.05,3.886,.254,.022,terracotta,metal,'y',26);
   box(x,4.286,1.831,.163,gy+2.84,gy+3.999,'beam');
   box(x,3.886,.517,.51,gy+2.731,gy+3.071,'beam');
   for(let j=0;j<12;j++){
    const a=j*tau/12;
    f.pole([x+.254*cos(a),gy+3.05,3.886+.254*sin(a)],[x+.167*cos(a+.789),gy+2.733,3.886+.167*sin(a+.789)],.006,white,wool,4)
   }
   swivel(x,gy+1.212,-1.44,b=>{
    b.bulb(0,0,0,.124,.124,.124,terracotta,plain);
    for(let axis of ['x','y','z'])b.hoop(0,0,0,.124,.004,coal,plain,axis,16)
   })
 }else if(i===3){
   for(let j=0;j<3;j++){
    let u=gx+(1-j)*1.041;
    m.disc(u,C+.048,gz,.339,.076,white,stone,22);
    for(let k=0;k<8;k++){
     let x=u+.173*cos(k*2.4),z=gz+.173*sin(k*2.4);
     f.bulb(x,C+.154,z,.086,.082,.086,[0xda9067,0x995388,0xefbb4d][j],wool)
    }
   }
   swivel(gx,C+.101,gz,b=>b.hoop(0,0,0,.356,.023,amber,lit,'y',33))
 }else if(i===4){
   m.pole([gx,C,gz+.177],[gx,C+1.365,gz+.177],.044,bronze,metal,8);
   for(let j=0;j<3;j++){
    let r=.379+j*.326;
    swivel(gx,C+1.153,gz-j*.021,b=>{
     b.hoop(0,0,0,r,.021,bronze,metal,'z',32);
     b.bulb(0,r,-.069,.088,.088,.088,colours[j],lit)
    })
   }
   m.panel(gx,C+2.275,gz,.039,.124,.077,amber,lit)
 }else{
   for(let j=0;j<3;j++)swivel(gx+(j-1)*.934,C,gz,b=>{
    for(let k=0;k<5;k++){
     let a=k*tau/5;
     b.panel(.174*cos(a),.629,.174*sin(a),.15,1.147,.149,colours[j],lit,0,[-.16,a,.184]);
     b.disc(0,.013,0,.285,.024,coal,metal,11)
    }
   })
 }

 const stage=[i===2?gx-.991:gx,gy,i===2?-2.539:-.197];
 info.game=stage;
 function play(){
   const buttons=[],ballX=gx-.991;
   const initial=moving.map(o=>({p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}));
   let count=0,score=0,choice=0,elapsed=0,last=-9,shot=-1,release=0;
   const dishes=['桃酥','紫薯','蛋挞'],order=[1,0,2,1],pulse=[.27,.67,.48];
   const restore=()=>moving.forEach((o,k)=>{o.position.copy(initial[k].p);o.quaternion.copy(initial[k].q);o.scale.copy(initial[k].s)});
   const stateText=()=>[
    ['第 '+(count+1)+' 泡　·　近 '+Math.round((.5+.5*sin(elapsed*2.46))*100)+'%','接近 '+Math.round(pulse[count]*100)+'% 时出汤，前后 12% 内均可。'],
    ['飞鸟入镜 '+score+' / 3','纸燕飞过取景环时按快门，等它折返再拍。'],
    ['命中 '+score+'　·　剩余 '+(5-count)+' 球',shot>=0?'球在空中':('瞄准偏差 '+Math.round(abs(1.35*sin(elapsed*2.4))*100)+' 厘米 · 接近零时投篮。')],
    ['请上 '+dishes[order[count]]+'　·　已选 '+dishes[choice],'左右切换餐碟，确认上菜。'],
    ['第 '+(count+1)+' 环　·　从内到外','将星珠转至正上方的灯针处，按空格固定。'],
    ['灯柱 '+(choice+1)+'　·　已点亮 '+score+' / 3','左右选灯，按空格切换。将三支灯柱依次升高。']
   ][i];
   const duration=[3,3,5,4,3,3][i];
   const a={kind:'pearlB',title,buttons,done:false,
    enter(){reset()},
    tick(dt){
      if(a.done)return;
      elapsed+=dt;
      if(i===0){
       let q=moving[0];q.rotation.z=.341+.368*sin(elapsed*2.46);
       q.position.x=gx+.487+(1-count)*.844
      }else if(i===1){
       let o=moving[0];o.position.x=gx+1.612*sin(1.086+elapsed*1.633);o.rotation.z=.146*sin(elapsed*3.62)
      }else if(i===2){
       const o=moving[0];
       if(shot<0)o.position.x=ballX+1.35*sin(elapsed*2.4);
       else{
        // At r=1 the descending ball crosses the rim plane at 3.05m.
        const r=min(1.531,(elapsed-shot)/.926);
        o.position.set(ballX+release,gy+max(.165,1.457+1.593*r+4.217*r*(1-r)),L(-1.44,3.886,r));
        o.rotation.x=r*tau;
        if(r>=1.531){count++;if(abs(release)<.124)score++;shot=-1;restore()}
       }
      }else if(i===3)moving[0].position.x=gx+(1-choice)*1.041;
      else if(i===5)moving.forEach((o,j)=>{o.rotation.y=elapsed*(.39+j*.13);o.position.y=C+(choice===j?.097:0)});
      if(count>=duration)complete();else refresh()
    },
    lens(){
     let x=gx,y=C+1.868,z=-1.827,Y=C+.611;
     if(i===0||i===3){y=C+2.491;Y=C+.23}
     if(i===1||i===4){y=C+1.226;Y=C+1.073}
     if(i===2){x=ballX;y=gy+2.363;z=-4.194;Y=gy+2.261}
     const p=at(x,y,z),q=at(x,Y,i===2?2.88:gz);
     Trips.camera(p.x,p.y,p.z,atan2(q.x-p.x,p.z-q.z)+this.pan,atan2(q.y-p.y,hypot(q.x-p.x,q.z-p.z))+this.tilt,57)
    },
    free:restore
   };
   function reset(){
    restore();count=score=choice=elapsed=0;shot=-1;last=-9;a.done=false;
    if(i===4)moving.forEach((o,k)=>o.rotation.z=(k+1)*PI/2);
    if(i===5)moving.forEach(o=>o.scale.y=.264);
    Trips.panel(buttons);a.tick(0)
   }
   function refresh(){
    let [msg,guide]=stateText();Trips.status(msg,guide,count/duration)
   }
   function complete(){
    a.done=true;chime();
    const result=['三泡茶已出汤','三次掠影已捕捉','五球命中 '+score+' 球','四道点心上齐了','星轨已校准','三束光已点亮'][i];
    Trips.status(result,'按 F 留影，或按 E 返回空中花园。',1);
    Trips.panel([['KeyR','重来',reset],['KeyF','留影',()=>Trips.snapshot(title+' · '+gameTitle)],['KeyE','返回',()=>Trips.leave()]])
   }
   function turn(k){
    if(i===4)moving[count].rotation.z+=k*PI/4;
    else choice=(choice+3+k)%3;
    a.tick(0)
   }
   function submit(){
    if(i===0){
     if(abs(.5+.5*sin(elapsed*2.46)-pulse[count])>.12){toast('水量偏了，等下一次。',1);return}
     count++
    }else if(i===1){
     if(elapsed-last<1||abs(moving[0].position.x-gx)>.387){toast('等纸燕穿过圆环。',.9);return}
     last=elapsed;count++;score++
    }else if(i===2){
     if(shot>=0)return;
     shot=elapsed;release=moving[0].position.x-ballX
    }else if(i===3){
     if(order[count]!==choice){toast('换一碟再试。',1);return}
     count++
    }else if(i===4){
     if(cos(moving[count].rotation.z)<.98){toast('转到光点朝上再固定。',1);return}
     count++
    }else{
     let o=moving[choice];o.scale.y=o.scale.y<.5?1.65:.264;
     count=score=moving.filter(q=>q.scale.y>1).length
    }
    if(count===duration)complete();else{tone(562,.103,.056);a.tick(0)}
   }
   if(i>=3)buttons.push(['KeyA','向左',()=>turn(-1)],['KeyD','向右',()=>turn(1)]);
   buttons.push(['Space',['出汤','快门','投篮','上菜','固定','切换'][i],submit,'main'],['KeyE','返回',()=>Trips.leave()]);
   Trips.begin(a)
 }
 act(...stage,1.641,gameTitle,play);
 return info
}
