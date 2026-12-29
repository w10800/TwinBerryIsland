// 风翼观机园 · three lay-bys on one continuous inclined walk.
// R31 and the approach share both end elevations, including the crossfall.
const AirportOverlook10=(()=>{
 'use strict';
 const {ceil,floor,hypot,abs,min,max,atan2,sqrt,sin,cos,PI}=Math;
 const {hash,lerp:L,smooth:S,group,model,brushed:metal,travertine:stone,ipe:plank,oak,plain,wool,luminous:lit,frameMat:slate}=R8;
 const X=1763,Z=304,A=PI/2,scopeId='airportOverlook10',title='风翼观机园';
 const root=group(title,scene);
 const mid=group('斜翼 · 折返花廊',root),near=group('廊架 · 花境与坐憩',root),lower=group('铺地 · 夜航导向',root),distant=group('风翼 · 轮廓',root);
 const m=model(mid,true),fine=model(near,false),close=model(lower,false),far=model(distant,false);
 const steel=0x354f55,silver=0xa7b3b2,champagne=0xb4976d,cream=0xf3ecde,timber=0xab7857,sea=0x176365,glow=0xffdfa0;
 const pos=(x,y,z)=>({x,y,z}),xyz=(p,h=0)=>[p.x,p.y+h,p.z],lift=(a,h)=>[a[0],a[1]+h,a[2]];
 const blockAt=(x,z,w,d,a,lo,hi,kind='structure')=>block(x,z,w,d,a/rad,lo,hi,kind);
 const link=(p,q,w,lo,hi,kind='rail')=>blockAt((p[0]+q[0])*.5,(p[2]+q[2])*.5,w,hypot(p[0]-q[0],p[2]-q[2])+.008,atan2(q[0]-p[0],q[2]-p[2]),lo,hi,kind);
 const edge=(p,k,h=0)=>[p.x-p.tz*k,p.y+h+k*p.slope,p.z+p.tx*k];
 const route=Arteries10.routes[30],rows=route.row;
 const i0=rows.findIndex(p=>p.z>232.15&&p.z<232.18&&abs(p.x-1664)<.03),r0=rows[i0],r2=rows[i0+1],r1={x:r0.x,z:(r0.z+r2.z)*.5,y:(r0.y+r2.y)*.5};
 const landing=pos(r1.x+route.verge+.71,r1.y,r1.z),mouth=r1.x+route.width*.5-.022;
 const path=[],trees=[],seats=[],stops=[],clumps=[],lamp=[];
 const ribbon=Skins10.create(0,0,0,.349);
 const bkt=(x,z)=>floor(x/10)*1024+floor(z/10),grid=new Map();
 function reserve(a,b,r){
    const dx=b.x-a.x,dz=b.z-a.z,s={x:a.x,z:a.z,dx,dz,r,inv:1/max(.0001,dx*dx+dz*dz)};
    for(let i=floor((min(a.x,b.x)-r-10)/10);i<=floor((max(a.x,b.x)+r+10)/10);i++)
    for(let j=floor((min(a.z,b.z)-r-10)/10);j<=floor((max(a.z,b.z)+r+10)/10);j++){
       const k=i*1024+j;if(!grid.has(k))grid.set(k,[]);
       grid.get(k).push(s)
    }
 }
 function reserved(x,z,r=0){
    if(x<1668-r||x>1825+r||z<220-r||z>378+r)return false;
    const a=grid.get(bkt(x,z));if(!a)return false;
    for(const s of a){
       const u=x-s.x,v=z-s.z,t=clamp((s.dx*u+s.dz*v)*s.inv,0,1);
       if((u-t*s.dx)**2+(v-t*s.dz)**2<(r+s.r)**2)return true
    }
    return false
 }
 const n=72,arc=48,tail=9;
 // Cubic egress from the highway. The crown is solved after both path edges
 // have been projected onto the current height field.
 for(let i=0;i<n;i++){
    const t=i/n,q=1-t;
    const x=mouth*q*q*q+3*(mouth+32)*q*q*t+1729*t*t*(3-2*t);
    const z=r1.z*q*q*q+3*r1.z*q*q*t+3*269*t*t*q+Z*t*t*t;
    const tx=32*q*q+2*(1729-mouth-32)*q*t,tz=2*(269-r1.z)*q*t+35*t*t,len=hypot(tx,tz);
    const w=L((r2.z-r0.z)/2,2,S(0,.172,t)),slope=(r2.y-r0.y)/(r2.z-r0.z)*(1-S(0,.17,t));
    const p={x,y:0,z,tx:tx/len,tz:tz/len,w,slope};
    let base=-1;
    for(let k=-2;k<=2;k++){
       const a=edge(p,k*w*.5);base=max(base,groundY(a[0],a[2])-a[1])
    }
    p.y=base+.149;if(!i)p.y=r1.y+.012;
    p.d=i?path[i-1].d+hypot(x-path[i-1].x,z-path[i-1].z):0;
    path.push(p)
 }
 const sill=max(groundY(1729,Z),groundY(1727,Z),groundY(1731,Z))+.253;
 const levels=[sill,sill+3.92,sill+7.67,sill+11.42];
 const rise=t=>{
    const b=.071;
    return t<0?0:t<=b?t*t/(2*b*(1-b)):t<1-b?(t-b*.5)/(1-b):t<1?1-(1-t)**2/(2*b*(1-b)):1
 };
 for(let j=0;j<=arc*3+tail;j++){
    const t=j*A/arc,dx=34*sin(t),dz=36*cos(t),len=hypot(dx,dz),k=min(2,floor(j/arc));
    const x=X-34*cos(t),z=Z+36*sin(t),t0=arc*k+(k?6:0),t1=arc*(k+1)-6;
    const y=L(levels[k],levels[k+1],rise((j-t0)/(t1-t0)));
    const nearStop=abs(j-max(1,Math.round(j/arc))*arc);
    const w=2+(j>120?3.47:2.78)*S(15,5,nearStop)*(j>arc*3+6?1-.21*S(6,10,nearStop):1);
    const prev=path.at(-1),p={x,y,z,tx:dx/len,tz:dz/len,w,slope:0,d:prev.d+hypot(x-prev.x,z-prev.z),j};
    path.push(p);if(j&&j%arc===0)stops.push(p)
 }
 for(let i=1;i<=n;i++)path[i].y=max(path[i].y,path[i-1].y-.078*(path[i].d-path[i-1].d));
 for(let i=n-1;i>0;i--)path[i].y=max(path[i].y,path[i+1].y-.078*(path[i+1].d-path[i].d));
 const marks=path.map(p=>p.y);
 for(let i=1;i<n;i++)path[i].y=max(path[i].y,(marks[i-1]+2*marks[i]+marks[i+1])/4);
 for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],u=edge(a,-a.w),v=edge(a,a.w),r=edge(b,-b.w),s=edge(b,b.w);
    reserve(a,b,max(a.w,b.w)+(i<n?2.1:1.15));
    ribbon(u,v,s,r)
 }
 const entry=stops[2],contact=[landing,...path];

 // The fascia, glass shoes and guard line follow precisely the same mitres
 // as the support sheet. Where the walkway rises out of the meadow, use a
 // real retaining cheek until there is clearance beneath the first span.
 const bark=0x966b4b,stoneTint=0xd6cbb7;
 const under=(a,h=.349)=>[a[0],a[1]-h,a[2]];
 const hem=(a,b,h,k,c,mat=plain,d=m)=>d.face(lift(a,h),lift(b,h),lift(b,k),lift(a,k),c,mat);
 const matDeck=R8.ipe;
 function strip(d,a,b,sign,inside,width,y,c,mat){
   const L0=sign*(a.w-inside),L1=sign*(b.w-inside);
   const p=edge(a,L0,y),q=edge(a,L0-sign*width,y),r=edge(b,L1-sign*width,y),s=edge(b,L1,y);
   d.face(...(sign<0?[p,q,r,s]:[q,p,s,r]),c,mat)
 }
 function rail(a,b,post=false){
   // The laminated sheet stops inside the cap and lower channel.
   const P=lift(a,.151),Q=lift(b,.151),H=lift(a,1.044),K=lift(b,1.044);
   m.face(P,Q,K,H,0xb5d7d8,R8.softGlass);
   hem(a,b,.061,.163,steel,metal);
   hem(a,b,1.006,1.094,0x85623f,plank);
   fine.pole(lift(a,1.08),lift(b,1.08),.051,0xb58458,plank,6);
   fine.pole(lift(a,.177),lift(b,.177),.014,champagne,metal,5);
   if(post){
      m.pole(lift(a,-.012),lift(a,1.078),.039,silver,metal,6);
      fine.disc(a[0],a[1]+.12,a[2],.079,.054,champagne,metal,8)
   }
   link(a,b,.123,min(a[1],b[1])-.046,max(a[1],b[1])+1.124)
 }
 function pier(p){
    const y=p.y-.349,k=groundY(p.x,p.z),h=y-k;
    if(h<1.45)return;
    const r=h>6?.361:.293;
    const seat=y-min(1.56,h*.36),top=y-.165;
    const A=[p.x,k-.32,p.z],B=[p.x,seat+.021,p.z];
    m.pole(A,B,r,cream,stone,12);far.pole(A,B,r,cream,plain,6);
    m.disc(p.x,k+.071,p.z,r*1.48,.35,0x847d71,slate,12);
    fine.disc(p.x,k+.251,p.z,r*1.061,.115,steel,metal,10);
    blockAt(p.x,p.z,r*2.03,r*2.03,0,k-.374,seat+.212,'pier');
    for(const side of [-1,1]){
       const e=edge(p,side*p.w*.738,-.374);
       const b=lift(e,-.105),a=lift(B,-.272);
       m.pole(a,b,.167,cream,metal,9);far.pole(a,b,.156,cream,plain,5);
       m.pole(b,e,.244,steel,metal,8);
       for(let j=0;j<3;j++){
         const point=t=>a.map((v,k)=>L(v,b[k],t));
         const x=point(j/3),u=point((j+1)/3);
         link(x,u,.286,x[1]-.118,u[1]+.149,'beam')
       }
    }
    const left=edge(p,-p.w*.783,-.102),right=edge(p,p.w*.783,-.102);
    m.pole(under(left),under(right),.11,steel,metal,6);
    link(left,right,.197,y-.206,y,'beam')
 }
 function embank(a,b,high){
    for(let hand of [-1,1]){
       const edgeP=(p,w)=>{
          const a=edge(p,p.w*hand),k=edge(p,(p.w+w)*hand);
          k[1]=min(a[1]-.023,groundY(k[0],k[2])-.134);return [a,k]
       };
       const [u,v]=edgeP(a,high?.19:1.63),[p,q]=edgeP(b,high?.19:1.63);
       if(high){
          const v0=[u[0],v[1]-.081,u[2]],q0=[p[0],q[1]-.081,p[2]];
          m.face(u,p,q0,v0,0xbfb6a3,stone);
          far.face(u,p,q0,v0,0xaba28d,plain);
          link(u,p,.147,min(v0[1],q0[1]),max(u[1],p[1])-.187,'pier')
       }else{
          const shape=hand>0?[u,v,q,p]:[v,u,p,q];
          m.face(...shape,0xffffff,landMat);far.face(...shape,0xa1a075,plain);
          ribbon(...shape)
       }
    }
 }
 const threshold=10,toe=18;
 for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],wood=i>n,bridge=i>n+toe;
    const u=edge(a,-a.w),v=edge(a,a.w),r=edge(b,-b.w),s=edge(b,b.w);
    const top=wood?new T.Color(0xc49b76).multiplyScalar(.91+.11*hash(33,i)):stoneTint;
    m.face(u,v,s,r,top,wood?matDeck:stone);
    far.face(u,v,s,r,wood?0xb08965:0xccc0ab,plain);
    if(i<=n+toe)embank(a,b,wood||i<=threshold);
    if(bridge){
       const bottom=[under(v),under(u),under(r),under(s)];
       m.face(...bottom,0xafb3b0,metal);far.face(...bottom,0xa8aeae,plain);
       for(const sign of [-1,1]){
          const j=edge(a,sign*a.w*.54,-.352),k=edge(b,sign*b.w*.54,-.352);
          hem(j,k,0,-.144,0x7c8a89,metal)
       }
       if([21,28,35,42,48,54,61,68,75,82,89,96,103,110,117,124,131,138,144,151].includes(b.j))pier(b)
    }
    for(let d of [-1,1]){
       const c=edge(a,(a.w-.079)*d),e=edge(b,(b.w-.079)*d);
       if(wood||i<=threshold){
         const h=edge(a,a.w*d),g=edge(b,b.w*d);
         hem(h,g,-.349,.017,cream);
         hem(h,g,-.334,.005,cream,plain,far);
         hem(h,g,-.267,-.214,champagne,metal,fine);
         rail(c,e,i%2===0||i===1||i===n+1||i===path.length-1);
         if(i%6===2){
            hem(h,g,-.196,-.153,glow,lit);
            lamp.push([c[0],c[1]+.239,c[2]])
         }
       }
       strip(m,a,b,d,.042,wood?.197:.145,.009,wood?0x755542:0x908771,wood?plank:stone);
       strip(fine,a,b,d,.257,.026,.012,champagne,metal)
    }
    // Inset cross-joints follow the fan rather than a fixed world direction.
    if(wood||i%2===0){
       const start=edge(a,-a.w+.262,.013),end=edge(a,a.w-.262,.013);
       const move=p=>[p[0]+a.tx*.014,p[1],p[2]+a.tz*.014];
       close.face(start,end,move(end),move(start),wood?0x715343:0x9d9383)
    }
 }
 // Low abutment closes the narrow undercroft at the beginning of the arc.
 function cap(p,face,deep){
    const a=edge(p,-p.w),b=edge(p,p.w),t=deep?min(groundY(a[0],a[2]),groundY(b[0],b[2]))-.23:p.y-.349;
    const f=[a,b,[b[0],t,b[2]],[a[0],t,a[2]]];
    if(!face)f.reverse();
    m.face(...f,cream,stone);far.face(...f,0xd1cbbf,plain);
    if(deep)link(a,b,.163,t,p.y-.233,'pier')
 }
 cap(path[n+toe],true,true);
 const end=path.at(-1);
 cap(end,true,false);
 for(let i=-2;i<2;i++)rail(edge(end,(end.w-.077)*i*.5),edge(end,(end.w-.077)*(i+1)*.5),true);
 // Continue the original guard back to the two ends of the removed bay.
 for(let [sign,row]of [[-1,r0],[1,r2]]){
    const p=edge(path[0],sign*(path[0].w-.079)),r=[row.x+Arteries10.railEdge,row.y,row.z];
    rail(r,p,true)
 }

 // Each sail is a warped, double-curved membrane with a tubular perimeter
 // and stress ribs. The columns sit behind the benches, clear of the ramp.
 const roofs=[],actions=[],scopeStations=[],lights=[];
 const stationNames=['海湾席','林梢席','远眺台'];
 function basis(p){
    const a=atan2(-p.tz,p.tx),at=(u,h,v)=>[p.x+p.tx*u-p.tz*v,p.y+h,p.z+p.tz*u+p.tx*v];
    return {a,at}
 }
 function stationAction(q,r,label,fn,weight=.64){
    const [x,y,z]=q;
    const act=R8.action(x,y,z,r,label,fn,()=>abs(P.y-y)<.862,weight);
    actions.push(act);return act
 }
 function seat(p,width,label){
    const {at,a}=basis(p),w=width*.5;
    for(let j=0;j<6;j++)fine.panel(...at(0,.466,(j-2.5)*.098),width,.06,.093,j%3?0xad754a:0xc49264,oak,0,[0,a,0]);
    m.panel(...at(0,.397,0),width-.049,.092,.581,0x714c35,plank,0,[0,a,0]);
    for(let s of [-1,1]){
       const u=s*w*.862;
       m.panel(...at(u,.203,0),.086,.404,.536,steel,metal,0,[0,a,0]);
       m.pole(at(u,.328,-.21),at(u,.974,-.349),.031,steel,metal,7);
       fine.pole(at(u,.66,-.29),at(u,.66,.181),.027,champagne,metal,7);
       fine.pole(at(u,.665,.179),at(u,.427,.179),.027,champagne,metal,7);
       fine.panel(...at(u,.702,-.064),.091,.042,.515,0x886245,oak,.012,[0,a,0])
    }
    for(let j=0;j<4;j++)m.panel(...at(0,.623+j*.096,-.27-j*.019),width,.089,.047,j%2?0xb99165:0xae7a50,plank,0,[.189,a,0]);
    blockAt(p.x,p.z,width,.703,a,p.y-.031,p.y+.994,'bench');
    const seat={...p,width,label};seats.push(seat);
    stationAction(at(0,0,.876),1.186,'在'+label+'坐下',()=>rest(seat),.43)
 }
 function shade(p,index){
    const {at}=basis(p),W=index===1?4.64:index===2?5.39:5.12,clear=index===1?3.08:3.32;
    const skin=Skins10.create(0,0,0,.11),top=index===1?0xbdd9cf:0xeee6d4;
    const stopRoof=(u,v)=>{
       const h=clear+.44*(1-u*u)+.21*v*v+.37*u*v*(index===2?-1:1)+.16*v+.035*sin(u*PI*8);
       const x=W*u+v*.415,z=-.36+v*(3.921-.782*u*u)+(index===1?.39*u:0);
       return at(x,h,z)
    };
    roofs.push(stopRoof(0,0));
    for(let i=0;i<16;i++){
       const u=i/8-1,v=u+.125;
       for(let j=0;j<8;j++){
          const x=j*.25-1,z=x+.25;
          const a=stopRoof(u,x),b=stopRoof(u,z),c=stopRoof(v,z),d=stopRoof(v,x);
          m.face(a,b,c,d,(i+j)%4===1?index===1?0xb6d3c8:0xebe3d1:top,wool);skin(a,b,c,d);
          if(i%2===0||i===15){
             fine.pole(under(a,.077),under(b,.077),.034,silver,metal,6);
             if(i%4===0)fine.pole(under(a,.119),under(b,.119),.013,glow,lit,5)
          }
          if(i===0||i===15)m.pole(i?d:a,i?c:b,.072,steel,metal,7)
       }
       for(let hand of [-1,1]){
          const a=stopRoof(u,hand),b=stopRoof(v,hand);
          m.pole(a,b,.081,steel,metal,7);
          fine.pole(under(a,.082),under(b,.082),.019,glow,lit,5)
       }
    }
    for(let i=0;i<6;i++)for(let j=-2;j<2;j++){
       const a=i/3-1,b=a+1/3;
       far.face(stopRoof(a,j*.5),stopRoof(a,(j+1)*.5),stopRoof(b,(j+1)*.5),stopRoof(b,j*.5),top,plain)
    }
    for(let s of [-1,1]){
       const u=s*.736*W,v=-3.33;
       const low=at(u,0,v),high=at(u,2.88,v);
       m.pole(low,high,.11,steel,metal,10);
       far.pole(low,high,.131,steel,plain,5);
       m.disc(...at(u,.096,v),.186,.211,champagne,metal,12);
       blockAt(low[0],low[2],.26,.26,0,p.y-.033,p.y+2.94,'post');
       for(let q of [-1,1]){
          const heel=at(u,2.31,v),cap=stopRoof(s*.75,q>0?.33:-.934);
          m.pole(heel,under(cap,.062),q>0?.068:.053,silver,metal,8);
          link(heel,cap,.107,heel[1]-.045,cap[1]-.071,'beam')
       }
       const lampAt=at(u,2.244,v);
       m.disc(...lampAt,.134,.077,glow,lit,11);lamp.push(lampAt);
       const [x,y,z]=at(u*.7,.024,-1.08);lights.push({x,y,z,w:4,d:4.67,k:.405});
       const [bx,by,bz]=at(s*1.53,0,-2.83);
       seat({...pos(bx,by,bz),tx:p.tx,tz:p.tz},2.494,stationNames[index])
    }
 }
 function sign(p,text,sub,w=2.18){
    const {at,a}=basis(p),d=w*.263;
    const y0=groundY(p.x,p.z);
    for(let s of [-1,1]){
       const a=at(s*w*.356,0,-.033),g=groundY(a[0],a[2]);
       const t=p.y-g>1?p.y-.02:g-.14;
       m.pole([a[0],t,a[2]],lift(a,1.566),.043,steel,metal,8);
       blockAt(a[0],a[2],.089,.089,0,t,a[1]+1.48,'post')
    }
    m.panel(...at(0,1.432,0),w+.075,d+.064,.104,sea,plain,.022,[0,a,0]);
    fine.panel(...at(0,1.432+d*.5+.04,0),w+.112,.034,.168,champagne,metal,0,[0,a,0]);
    blockAt(p.x,p.z,w+.08,.121,a,p.y+1.392-d*.5,p.y+1.49+d*.5,'sign');
    R8.plaque(near,...at(0,1.432,.056),text,sub,w,a,{bg:'#134b52',rim:'#e6c791'})
 }
 for(let i=0;i<3;i++){
    const p=stops[i];shade(p,i);
    const [x,h,z]=edge(p,p.w-.643);
    if(i!==2)sign({...pos(x+p.tx*3.53,h,z+p.tz*3.53),tx:-p.tx,tz:-p.tz},stationNames[i],i?'02    /    FOREST BALCONY':'01    /    COAST BALCONY',1.476)
 }
 const gatePost=path[11],[gx,,gz]=edge(gatePost,-3.62);
 sign({...pos(gx,groundY(gx,gz),gz),tx:-gatePost.tz,tz:gatePost.tx},title,'R31    /    SKY GARDEN     250 m',2.289);
 const cross=path[n-9],[cx,,cz]=edge(cross,3.08);
 sign({...pos(cx,groundY(cx,cz),cz),tx:-cross.tz,tz:cross.tx},'花庭 ↖　观机廊 ↑','SKY WALK    /    WIND GARDEN',2.092);

 // A motorised optical head is physically above the treetops. All three
 // presets rotate a single camera in place. They do not move the player,
 // replace the scenery or render a second view of the island.
 const eye=pos(1756.70,30.90,265.80),head=group('远眺台 · 云台光筒',mid,eye.x,eye.y,eye.z);
 const shots=[
   {name:'云贝航站楼',target:[2700,18.5,-50],fov:[18.5,10.6,6.8],note:'找到波浪形屋面中央的采光顶'},
   {name:'双莓客机',target:[2638,5.12,-192],fov:[5.5,2.89,1.49],note:'对准机坪上靠西的白色客机'},
   {name:'南屿海峡',target:[1508,.12,782],fov:[38,24,14],note:'留下海面与海岬的合影'}
 ].map(p=>{
    const [x,y,z]=p.target,dx=x-eye.x,dz=z-eye.z;
    return {...p,yaw:atan2(dx,-dz),pitch:atan2(y-eye.y,hypot(dx,dz)),distance:hypot(dx,y-eye.y,dz)}
 });
 const poleBase=entry.y,mast=(h)=>[eye.x,h,eye.z];
 for(let [a,b,r]of [[poleBase,poleBase+.46,.246],[poleBase+.46,19.89,.142],[19.89,25.71,.112],[25.71,30.612,.077]]){
    m.pole(mast(a),mast(b),r,a===poleBase?steel:cream,metal,9);
    far.pole(mast(a),mast(b),r,cream,plain,5);
    fine.disc(...mast(b-.044),r+.023,.083,champagne,metal,11);
    blockAt(eye.x,eye.z,2*r,2*r,0,a-.012,b,'post')
 }
 // Two near-orthogonal stays take the eccentric load at independent
 // shoe plates. Their spreaders and cables stop below the rotating optic.
 for(const [x,z]of [[1755.29,266.023],[1757.02,264.80]]){
    const foot=[x,poleBase+.059,z],neck=mast(24.97);
    const tip=[L(eye.x,x,.817),25.651,L(eye.z,z,.817)];
    const collar=mast(29.783);
    m.disc(...foot,.177,.138,steel,metal,12);
    m.disc(...lift(foot,.085),.117,.073,champagne,metal,11);
    m.pole(foot,neck,.064,cream,metal,8);
    far.pole(foot,neck,.059,cream,plain,5);
    m.pole(mast(tip[1]),tip,.044,steel,metal,7);
    m.pole(neck,tip,.033,champagne,metal,7);
    m.pole(tip,collar,.014,silver,metal,5);
    m.pole(tip,mast(21.09),.015,silver,metal,5);
    fine.bulb(...tip,.067,.082,.067,champagne,metal);
    const stay=(a,b,w,n)=>{
       let p=a;
       for(let i=1;i<=n;i++){
          const q=a.map((v,j)=>L(v,b[j],i/n));
          link(p,q,w,p[1]-.02,q[1]+.02,'beam');p=q
       }
    };
    stay(foot,neck,.121,10);stay(tip,collar,.034,5);
    stay(mast(21.09),tip,.036,4);stay(mast(tip[1]),tip,.087,1);
    stay(neck,tip,.067,1)
 }
 for(let y of [21.09,24.97,25.651,29.783])m.disc(...mast(y),.156,.112,champagne,metal,11);
 m.disc(...mast(30.56),.207,.154,steel,metal,12);
 m.disc(...mast(30.655),.143,.046,glow,lit,10);
 const eyepiece=model(head,false);
 eyepiece.pole([0,0,-.323],[0,0,.269],.187,cream,metal,11);
 eyepiece.pole([0,0,.26],[0,0,.411],.146,steel,metal,11);
 eyepiece.pole([0,0,.41],[0,0,.431],.116,0x296e83,metal,11);
 eyepiece.pole([0,-.178,0],[0,-.34,0],.09,steel,metal,8);eyepiece.end();
 blockAt(eye.x,eye.z,.517,.517,0,30.54,31.104,'post');
 const aim=(yaw,pitch)=>head.rotation.set(-pitch,PI-yaw,0,'YXZ');
 aim(shots[0].yaw,shots[0].pitch);
 const tower=pos(X,entry.y,264.47);
 function binoculars(){
    const {x,y,z}=tower,t=(u,h,v)=>[x+u,y+h,z+v];
    m.disc(...t(0,.066,0),.306,.132,steel,metal,19);
    m.disc(...t(0,.145,0),.222,.054,champagne,metal,19);
    m.disc(...t(0,.706,0),.116,1.148,steel,metal,13);
    m.disc(...t(0,1.252,0),.146,.124,champagne,metal,15);
    for(let k=0;k<8;k++){
       const a=k*PI/4;fine.disc(...t(.258*cos(a),.143,.258*sin(a)),.013,.022,silver,metal,6)
    }
    m.panel(...t(0,1.427,0),.542,.255,.42,cream,metal,.066);
    fine.panel(...t(0,1.403,.215),.273,.112,.034,steel,metal,.011);
    fine.panel(...t(0,1.406,.237),.153,.043,.009,0x8fd4ca,lit);
    for(let s of [-1,1]){
       const optic=(a,b,r,c,mat=metal)=>fine.pole(t(s*.113,1.558-.196*a,a),t(s*.113,1.558-.196*b,b),r,c,mat,16);
       optic(-.286,.161,.111,steel);optic(-.268,-.226,.123,champagne);optic(-.287,-.29,.083,0x295668);
       optic(.161,.211,.096,champagne);optic(.214,.306,.079,0x252e30);optic(.305,.31,.057,0x226777);
       m.pole(t(.271*s,1.47,-.037),t(.349*s,1.47,-.037),.069,champagne,metal,10);
       fine.pole(t(.349*s,1.47,-.037),t(.352*s,1.28,.036),.039,steel,metal,9)
    }
    blockAt(x,z,.584,.482,0,y-.02,y+1.701,'scope');
    sign({...pos(x+3.395,y,z-.109),tx:1,tz:0},'云台望远镜','03    /    TAKE THREE PHOTOS',1.749)
 }
 binoculars();
 function rest(p){
    if(Trips.active)return false;
    const {at}=basis(p),eye=at(0,1.312,.059);
    const az=atan2(-p.tz,-p.tx),s={kind:'lakeRest100',title:title+' · '+p.label,zoom:0,pad:true};
    s.buttons=[['KeyC',()=>s.zoom?'还原':'拉近',()=>s.zoom^=1],
       ['KeyQ','拍一张',()=>Trips.snapshot(title+' · '+p.label)],['KeyE','起身',()=>Trips.leave(true),'main']];
    s.tick=(dt,u)=>{
       s.pan=clamp(s.pan+dt*u.h*1.27,-1.84,1.84);s.tilt=clamp(s.tilt+dt*u.v*.82,-.71,.77);
       Trips.status('林风与海光','拖动画面看风景，拍下喜欢的角度。')
    };
    s.lens=()=>Trips.camera(...eye,az+s.pan,s.tilt-.058,s.zoom?35:69);
    return Trips.begin(s)
 }
 function watch(){
    if(Trips.active)return false;
    // Existing memories survive another visit. The ten-picture album
    // may have rotated since the achievement was earned. In that case
    // only offer to replace an absent picture, never duplicate a keeper.
    const label=i=>title+' · '+shots[i].name;
    const saved=i=>Trips.book.photos.some(p=>p.name===label(i));
    const old=shots.reduce((v,p,i)=>saved(i)?v|(1<<i):v,(Trips.book.windwing||0)&7);
    const first=shots.findIndex((p,i)=>!(old&(1<<i)));
    const s={kind:scopeId,title:title+' · 观机手记',index:first>=0?first:max(0,shots.findIndex((p,i)=>!saved(i))),
       mask:old,zoom:1,pad:true,DX:0,DY:0,busy:0,ready:false,exposure:null,pending:null};
    const ring=document.createElement('div');
    ring.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse closest-side at center,transparent 68%,#092f372b 96%,#00181dd9 163%);z-index:-1';
    const mark=document.createElement('i');
    mark.style.cssText='position:absolute;left:50%;top:50%;width:10vmin;height:10vmin;transform:translate(-50%,-50%);border:1px solid #f8feffbd;border-radius:50%;box-shadow:0 0 0 1px #04232e55';
    const target=()=>shots[s.index],angle=()=>target().fov[s.zoom],count=()=>[1,2,4].filter(i=>s.mask&i).length;
    function fov(){
       // Keep both wing tips in the frame on portrait displays.
       return 2*Math.atan(Math.tan(angle()*rad*.5)*max(1,1.311/max(.4,cam.aspect)))/rad
    }
    const shortest=d=>atan2(sin(d),cos(d));
    const loose=(x,y)=>{
       if(s.busy||s.pending||(!x&&!y))return;
       s.DX=clamp(s.DX+x,-.596,.596);s.DY=clamp(s.DY+y,-.351,.351)
    };
    function home(index,instant=false){
       if(s.pending){s.pending.next=index;return}
       const next=shots[index],before=shots[s.index];
       const yaw=before.yaw+s.DX,pitch=before.pitch+s.DY;
       s.index=index;s.DX=s.DY=0;s.busy=instant?0:.375+.22*abs(shortest(yaw-next.yaw));s.length=s.busy;
       s.transit=[shortest(yaw-next.yaw),pitch-next.pitch];s.ready=false;
       s.zoom=1
    }
    function album(){Trips.leave(true);Trips.album(true)}
    function snap(){
       if(s.pending||s.done)return;
       if(s.mask===7&&saved(s.index))return album();
       if(!s.ready||s.busy)return toast('轻拖准星靠近目标，或点「归位」。',1.85);
       if(saved(s.index))return toast('这张已记录，切换到下一个取景点。',1.85);
       s.pending={index:s.index,label:label(s.index)}
    }
    // Trips.snapshot owns one slot for the very next rendered frame.
    // Arm it in lens(), not on key-down. Esc before the next frame can
    // then discard the request without saving a shot of the walkway.
    function capture(){
       const job=s.pending;
       if(!job||job.staged)return;
       job.staged=true;
       Trips.snapshot(job.label,()=>{
          if(s.pending!==job)return;
          s.pending=null;
          const first=s.mask!==7;
          s.mask|=1<<job.index;
          Trips.book.windwing=(Trips.book.windwing|s.mask)&7;Trips.store();chime();
          if(s.mask===7&&first){
             s.done=true;
             Trips.panel([['KeyQ','打开纪念册',album],['KeyE','回到观景台',()=>Trips.leave(true),'main']])
          }else if(job.next!=null)home(job.next)
       })
    }
    function shutter(){
       if(s.pending)return '保存中';
       if(s.mask===7&&saved(s.index))return '看纪念册';
       return s.mask&(1<<s.index)?saved(s.index)?'已拍摄':'补拍':'拍摄'
    }
    s.buttons=[['KeyQ',()=>'切到'+shots[(s.index+1)%3].name,()=>home((s.index+1)%3)],
       ['KeyC',()=>['标准','放大','广角'][s.zoom],()=>{if(!s.pending)s.zoom=(s.zoom+1)%3}],
       ['KeyF','归位',()=>home(s.index)],['KeyE',shutter,snap,'main']];
    s.spin=(x,y)=>loose(x*angle()*.026,y*angle()*.026);
    s.tap=(x,y)=>{
       const k=Math.tan(fov()*.5*rad);
       loose(Math.atan(x*k*cam.aspect),Math.atan(y*k))
    };
    s.tick=(dt,input)=>{
       s.busy=max(0,s.busy-dt);
       if(!s.done)loose(dt*input.h*angle()*.018,dt*input.v*angle()*.013);
       const f=s.busy?S(0,s.length,s.busy):0;
       const shot=target(),half=angle()*rad*.5;
       s.yaw=shot.yaw+s.DX+s.transit[0]*f;s.pitch=shot.pitch+s.DY+s.transit[1]*f;
       s.ready=!s.busy&&abs(s.DX)<half*.405&&abs(s.DY)<half*.34;
       aim(s.yaw,s.pitch);
       mark.style.borderColor=s.ready?'#ffdb8b':'#e9f7ffbb';
       if(s.done)return Trips.status('三幅照片已收进纪念册','回到观景台后，可以继续沿坡道散步。',1);
       const message=s.busy?'云台转向中':s.mask===7&&saved(s.index)?'三处风景已集齐，可以换个角度看看。':!s.ready?'拖动画面把目标移回正中，或点「归位」。':saved(s.index)?'已收进纪念册，切换到下一处吧。':shot.note+'，按下快门。';
       Trips.status(shot.name+'　'+Math.round(shot.distance)+' m　'+count()+'/3',message,count()/3)
    };
    s.enter=()=>{
       ring.append(mark);$('hud').append(ring);
       home(s.index,true);s.tick(0,{h:0,v:0})
    };
    s.lens=()=>{
       const d=.56*cos(s.pitch);
       Trips.camera(eye.x+d*sin(s.yaw),eye.y+.56*sin(s.pitch),eye.z-d*cos(s.yaw),s.yaw,s.pitch,fov());
       if(innerWidth<innerHeight){cam.fov=fov();cam.updateProjectionMatrix()}
       capture()
    };
    s.free=()=>{s.pending=null;ring.remove();if(s.exposure!=null)scene.fog.density=s.exposure};
    return Trips.begin(s)
 }
 const primary=stationAction([X,entry.y,266.69],2.821,'用云台望远镜拍照',watch,.963);
 Trips.point(scopeId,title,entry.x,entry.y,entry.z,0,-.064,'沿 R31 东侧花径登上三层观景台，用云台望远镜拍下航站楼、客机与南屿海峡。',6.73);
 Trips.shortcuts[scopeId]=watch;

 // The interior garden can be reached at grade from the entrance. The
 // tapered fork joins the full width of one chord of the oval stone court.
 const fork=path[n-2],garden=[],towerPlant=group('风标 · 燕群',mid);
 const court=pos(1762.7,0,312.6),rx=8.21,rz=5.836,aperture=1.51;
 const lip=Math.asin(aperture/rz),ring=[];
 const gardenSkin=Skins10.create(0,0,0,.321);
 const mix=(p,q,t)=>p.map((x,i)=>L(x,q[i],t));
 for(let i=0;i<=47;i++){
    const t=lip+2*(PI-lip)*i/47,x=court.x-rx*cos(t),z=court.z+rz*sin(t);
    court.y=max(court.y,groundY(x,z)+.134);ring.push([x,0,z])
 }
 for(let p of ring)p[1]=court.y;
 const center=xyz(court),mouthX=ring[0][0];
 reserve(court,court,10.718);
 function rampEdge(a,b,c,d){
    const quad=[a,b,c,d];
    m.face(...quad,stoneTint,stone);far.face(...quad,0xc9baa7,plain);gardenSkin(...quad)
 }
 const gSkin=Skins10.create(0,0,0,.21);
 function blend(p,q,i){
    const out=(p,w)=>{
       const [x,y,z]=p,dx=x-court.x,dz=z-court.z,r=w/hypot(dx,dz);
       return [x+dx*r,min(y-.049,groundY(x+dx*r,z+dz*r)-.114),z+dz*r]
    };
    const a=out(p,3.41+.462*sin(i*.491)),b=out(q,3.41+.462*sin((i+1)*.491));
    const s=[p,a,b,q];
    gSkin(...s);m.face(...s,0xffffff,landMat);far.face(...s,0xa0a270,plain)
 }
 for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    rampEdge(center,a,b,b);
    if(i+1===ring.length)break;
    blend(a,b,i);
    const stripe=(r,k,c,mat)=>fine.face(lift(mix(center,a,r),.009),lift(mix(center,a,k),.009),
       lift(mix(center,b,k),.009),lift(mix(center,b,r),.009),c,mat);
    stripe(.902,.961,0x907154,plank);
    stripe(.858,.868,champagne,metal);stripe(.311,.331,steel,metal);
    if(!(i%3))stripe(.781,.855,steel,metal)
 }
 for(let i=0;i<=26;i++){
    const t=i/26,k=S(.078,.941,t);
    const x=L(fork.x,mouthX,t),z=L(fork.z,court.z,k);
    const q=clamp((t-.078)/.863,0,1),slope=6*q*(1-q)*(court.z-fork.z)/(.863*(mouthX-fork.x));
    const den=hypot(1,slope),p={x,y:0,z,tx:1/den,tz:slope/den,w:aperture,slope:0};
    const h=max(...[-1,0,1].map(u=>{const a=edge(p,u*aperture);return groundY(a[0],a[2])}));
    p.y=L(L(fork.y+.009,h+.113,S(0,.255,t)),court.y,S(.757,1,t));garden.push(p)
 }
 for(let i=1;i<garden.length;i++){
    const a=garden[i-1],b=garden[i],u=edge(a,-a.w),v=edge(a,a.w),r=edge(b,-b.w),s=edge(b,b.w);
    reserve(a,b,3.291);
    rampEdge(u,v,s,r);
    for(let hand of [-1,1]){
       strip(fine,a,b,hand,.072,.038,.008,0x805b40,plank);
       if(i<4)continue;
       const o=edge(a,hand*a.w),e=edge(b,hand*b.w),p=edge(a,hand*2.74),q=edge(b,hand*2.74);
       p[1]=groundY(p[0],p[2])-.08;q[1]=groundY(q[0],q[2])-.08;
       const pts=hand>0?[o,p,q,e]:[p,o,e,q];
       gSkin(...pts);m.face(...pts,0xffffff,landMat)
    }
 }
 function gardenSeat(x,z,k){
    seat({x,y:court.y,z,tx:cos(k),tz:-sin(k)},2.75,'风标花庭')
 }
 gardenSeat(1760.73,309.15,.145);gardenSeat(1766.7,310.18,-.761);
 // Kinetic sculpture. Brushed copper vanes and narrow porcelain wing skins
 // turn around a ball bearing, above a terrazzo base with a compass inlay.
 const flight=model(towerPlant,true),pivot=pos(court.x+.31,court.y,court.z+.42);
 let phase=0,impulse=0;
 const span=4.183;
 towerPlant.position.set(pivot.x,pivot.y+span,pivot.z);
 for(let [r,h,H,tint,mat]of [[1.565,.086,.172,steel,metal],[1.336,.31,.306,0xb4a997,stone],
       [1.198,.49,.065,champagne,metal],[.258,.756,.51,steel,metal],[.147,2.478,3.411,champagne,metal]]){
    m.disc(...xyz(pivot,h),r,H,tint,mat,23)
 }
 for(let r of [1.37,1.45])fine.hoop(...xyz(pivot,.181),r,.012,champagne,metal,'y',28);
 blockAt(pivot.x,pivot.z,2.522,2.522,0,court.y-.159,court.y+.518,'slab');
 blockAt(pivot.x,pivot.z,.379,.379,0,court.y+.421,court.y+span+.135,'post');
 for(let i=0;i<3;i++){
    const h=i*.593,r=1.438+.254*i,a=i*PI*2/3,u=sin(a),v=cos(a),t=i===2?champagne:cream;
    const loc=(x,y,z)=>[x*v+u*(z+r),y+h+.238,-x*u+v*(z+r)];
    flight.pole([0,h,0],loc(.16,-.177,0),.039,steel,metal,8);
    flight.disc(0,h,0,.19,.109,champagne,metal,13);
    flight.pole(loc(-.696,-.045,0),loc(.862,.033,0),.097,t,metal,8);
    for(let j=-1;j<=1;j+=2){
       for(let k=0;k<9;k++){
          const wing=(t,s)=>loc(.519-.984*t*t-s*(.978-.876*t),.53*t*t+.066*sin(t*PI)-.079*s,j*1.278*t);
          const q=k/9,b=(k+1)/9;
          flight.face(wing(q,0),wing(q,.76),wing(b,.76),wing(b,0),t,metal);
          flight.face(wing(q,.76),wing(q,1),wing(b,1),wing(b,.76),i===2?steel:champagne,metal);
          flight.pole(wing(q,0),wing(b,0),.012,steel,metal,4)
       }
       flight.face(loc(-.467,0,0),loc(-.851,.18,.434*j),loc(-.764,.093,.127*j),loc(-.71,.01,0),sea,metal)
    }
    if(i<2)flight.pole([0,h,0],[0,h+.594,0],.061,champagne,metal,8)
 }
 flight.end();
 const vaneAction=stationAction([pivot.x-1.21,pivot.y,pivot.z+2.412],2.96,'转动铜燕风标',()=>{
    impulse=min(1.26,impulse+.85);toast('铜燕迎风盘旋。沿坡道上行，去云台拍下三处风景。',2.7)
 });
 function flutter(t,dt){
    if(!mid.visible||!root.visible)return;
    phase+=dt*(.146+.063*sin(.36*t)+2.16*impulse);impulse=max(0,impulse-dt*.167);
    towerPlant.rotation.y=phase
 }
 game.tick(flutter);

 // Clumps use the island's real leaf silhouettes. Short flower drifts
 // follow the ramp; taller trees leave the two north-east view axes open.
 const flora=landscapeGroup('风翼园 · 海岸林与碎石花境',1472),spray=QuayPlant10.batch(),shrubs=QuayPlant10.batch();
 const perennials=new T.Color(0xfff9e9);
 function leaf(x,y,z,r,id,flower){
    const batch=flower?spray:shrubs,tilt=hash(61,id)*PI,tile=flower?4+(id&3):id&3;
    for(let i=0;i<3;i++){
       const a=tilt+i*PI*2/3,k=sin(a),v=cos(a),w=r*(.52+.152*hash(id,818+i)),d=r*(.882+hash(id,25+i)*.314);
       const norm=new V(k,.663,v).normalize();
       const corner=(side,h)=>batch.vertex(new V(x+v*w*side+k*r*h*.216,y-.103*r+h*d,z-k*w*side+v*r*h*.216),
         norm,perennials,h?1.06:.607,tile,(side+1)*.5,h);
       batch.face(corner(-1,0),corner(1,0),corner(1,1),corner(-1,1))
    }
 }
 function shrub(x,z,r,i){
    const y=groundY(x,z);
    const mat=Canopy10.frame(x,y-.086,z,r,r*.792,r*.933,hash(i,55)*PI);
    Canopy10.clump(flora.add,mat,new T.Color([0xa3ae7e,0x9fae70,0x8e9f73][i%3]),i%3,162,32,false)
 }
 function grove(x,z,h,kind,k){
    const y=groundY(x,z),r=h*(.29+.034*hash(k,5));
    if(y<1.27||reserved(x,z,max(1.73,r-.4)))return;
    const tone=new T.Color([0xaab583,0xa5ab72,0x98ae7f,0xadba8f][kind]);
    Canopy10.plant(flora.add,Canopy10.frame,x,y-.073,z,h,r,.98,hash(k,72)*2*PI,
       tone.multiplyScalar(.912+.096*hash(k,78)),new T.Color(0xb8a084),kind,23,97,1320);
    blockAt(x,z,.049*h,.049*h,0,y-.42,y+h*.758,'trunk');
    canopyAt(x,z,r*.93,y+h*.462,y+h*1.15);
    trees.push({x,y,z,h,r});reserve(pos(x,y,z),pos(x,y,z),max(1,r*.55));
    for(let i=0;i<4;i++){
       const a=i*1.575+hash(k,i)*1.719;
       shrub(x+cos(a)*1.348,z+sin(a)*1.348,1.05+.845*hash(k,i+77),k+i)
    }
 }
 const copse=[
   [1692,228,9.52],[1696,230,7.48],[1709,237,10.61],[1727,247,8.9],[1731,244,7.7],
   [1689,250,8.6],[1693,266,10.5],[1705,259,7.4],[1715,274,10.3],[1702,291,8.05],
   [1715,306,9.26],[1711,313,6.9],[1718,325,7.44],[1725,343,7.81],[1733,352,9.11],
   [1738,287,7.69],[1744,291,9.14],[1752,284,7.16],[1749,304,6.6],[1741,310,7.08],
   [1747,321,6.86],[1753,325,5.41],[1768,295,9.62],[1776,291,10.12],[1779,298,7.83],
   [1785,310,8.01],[1775,321,7.54],[1772,326,5.88],[1787,344,9.67],[1793,339,7.42],
   [1809,317,8.78],[1812,308,11.77],[1806,292,9.4],[1799,277,9.27],[1741,254,6.3]
 ];
 copse.forEach(([x,z,h],i)=>grove(x,z,h,(i*7+floor(i/4))%3,41+i));
 function drift(x,z,size,k,n=11){
    clumps.push([x,z,size]);
    for(let j=0;j<n;j++){
       const id=k*71+j,t=id*2.399963,d=size*sqrt((j+.1)/n),a=x+d*cos(t),b=z+.756*d*sin(t);
       const y=groundY(a,b);
       if(y<1.11)continue;
       if(!j&&k%3===0)shrub(a,b,1.381,id);
       const h=(j%2?.729:.444)+hash(k+419,j)*.354;
       leaf(a,y,b,h,id,j%3===1)
    }
 }
 for(let i=12;i<path.length;i+=3){
    const p=path[i];
    for(let sign of [-1,1]){
       if(hash(i,73*sign)<.338)continue;
       const [x,,z]=edge(p,sign*(p.w+2.873+hash(i,57*sign)*2.463));
       if(x>1729&&x<1755&&z>297&&z<317||hypot(x-court.x,z-court.z)<9.814)continue;
       drift(x,z,1.81+hash(93,i)*.93,87+i*3+sign,9)
    }
 }
 for(let i=4;i<garden.length-1;i+=3)for(let s of [-1,1]){
    const [x,,z]=edge(garden[i],s*(3.885+.71*hash(i,4*s)));
    if(x<1734.74||hypot(x-court.x,z-court.z)<9.05)continue;
    drift(x,z,1.67,i*11+s,13)
 }
 for(let i=1;i<ring.length-1;i+=2){
    const [x,y,z]=mix(center,ring[i],1.49);
    if(x<1754&&z<315&&z>309)continue;
    drift(x,z,1.79,i+600,12)
 }
 // Broad scatter within the open southern glade, deliberately low enough
 // to see the water from the first balcony.
 for(let i=0;i<14;i++){
    const t=i/13,x=1744+t*38,z=357+3.8*cos(t*8.34)+hash(i,80)*2.37;
    drift(x,z,2.8,820+i,15)
 }
 shrubs.finish(near,'海桐与细叶芒',QuayPlant10.foliage);
 spray.finish(lower,'鼠尾草与羽扇花',QuayPlant10.foliage);
 flora.finish();
 // Low bollards are rooted in real terrain. Warm ground washes fade with
 // TownLight10; no new shadow lights or per-lamp render callbacks.
 for(let i=14;i<n-6;i+=8){
    const p=path[i],a=edge(p,(i%16<8?-1:1)*(p.w+.384)),g=groundY(a[0],a[2]);
    const [x,y,z]=a;
    m.pole([x,g-.147,z],[x,y+.652,z],.079,steel,metal,8);
    m.disc(x,y+.655,z,.081,.097,glow,lit,8);m.disc(x,y+.744,z,.096,.074,timber,plank,8);
    blockAt(x,z,.16,.16,0,g-.162,y+.788,'post');
    lamp.push([x,y+.633,z]);lights.push({x:p.x,y:p.y+.061,z:p.z,w:2.412,d:2.472,k:.306})
 }
 lights.push({x:court.x,y:court.y+.036,z:court.z,w:7.19,d:5.712,k:.213});
 const dots=new T.BufferGeometry();
 dots.setAttribute('position',new T.Float32BufferAttribute(lamp.flat(),3));
 const o=new T.Points(dots,Boroughs10.lightMaterial);o.name='观机廊 · 路缘灯';o.renderOrder=6;mid.add(o);
 const glowG=new T.BufferGeometry(),posG=[],uv=[],vals=[],ix=[];
 for(let {x,y,z,w,d,k}of lights){
    const n=posG.length/3;
    for(let [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       posG.push(x+w*i,y,z+d*j);uv.push(i,j);vals.push(k,k*.685,k*.416)
    }
    ix.push(n,n+1,n+2,n,n+2,n+3)
 }
 glowG.setAttribute('position',new T.Float32BufferAttribute(posG,3));glowG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 glowG.setAttribute('lightTone',new T.Float32BufferAttribute(vals,3));glowG.setIndex(ix);
 const floorLight=R8.draw(mid,glowG,TownLight10.lit,'低位庭灯 · 檐下漫射',false);
 floorLight.renderOrder=4;

 m.end();far.end();fine.end();close.end();
 const routePath=contact.slice(0,n+arc*3+2),links=[];
 // Use the same footway and town terminal as the running R31 service.
 // The southbound stop is on the opposite side. Cross only at its turning
 // head, never through the guarded viaduct or the marked aircraft approach.
 function connect(stop,walk,stops){
    if(stops.has(scopeId))return;
    const line=Liner100.lines.find(l=>l.road===route);
    if(!line)return;
    links.length=0;
    const park=stop(scopeId,title),gate={...landing,id:'wingGate10',name:title+' · R31 东步道',side:true,edges:[]};
    stops.set(gate.id,gate);
    const pair=(a,b,pts,out,back)=>{
       walk(a.id,b.id,pts,out,true,back);
       links.push({a:a.id,b:b.id,points:pts})
    };
    pair(gate,park,routePath,'在花庭岔口直行上观机廊，走到第三座观景台','沿观机廊下坡到 R31 步道');
    for(const t of [line.a,line.b]){
       const q=t.q,guide=stops.get(q.id);
       if(!guide)continue;
       const sign=t.side?1:-1,street=q.streets.find(r=>!r.j&&r.orientation===!!t.dx);
       const station=Liner100.access(t,guide,0),pts=station.path.map(p=>pos(p.x,q.G,p.z));
       const at=(d,w)=>{
          const p=t.at(d,w);
          return SlowStreets10.at(street,street.orientation?p.x:p.z,(t.dx||-t.dz)*w)
       };
       if(sign>0)pts.push(station.dest);else pts.push(at(22.15,22.15),at(22.15,-22.15));
       const begin=sign>0?50:22.15,N=ceil((t.edge-begin)/3.84);
       for(let j=0;j<=N;j++){
          const d=L(begin,t.edge,j/N);
          const u=(street.orientation?q.x:q.z)+(t.dx||t.dz)*d;
          pts.push(at(d,sign*SlowStreets10.pavement(q,street,u)))
       }
       const strip=t.side?rows.slice(i0+1).reverse():rows.slice(0,i0+1);
       for(let p of strip)pts.push(pos(p.x+p.nx*route.verge,p.y,p.z+p.nz*route.verge));
       pts.push(pos(r1.x+route.verge,r1.y,r1.z),landing);
       pair(guide,gate,pts,'沿 R31 东侧步道到风翼观机园入口','沿 R31 步道到'+q.name+t.dir+'口站')
    }
 }
 const traces=[contact,garden,ring.map(p=>pos(...p))].map(line=>line.map(q=>[q.x,q.z]));
 function map(draw,rect,inside){
    if(!inside(X,Z,131))return;
    for(let i=0;i<traces.length;i++)draw(traces[i],i?2.86:4.03,i?'#dfc89f':'#cc995b');
    for(const p of stops)rect(p.x,p.z,9.74,8.51,'#fff0d4',atan2(-p.tz,p.tx)/rad)
 }
 function paved(x,z,r=0){
    if(x<1673-r||x>1808+r||z<225-r||z>347+r)return false;
    return Skins10.support(x,z,99,r,-1)>-1
 }
 function tyre(x,z,y){
    if(x<1673||x>1808||z<225||z>347)return false;
    const h=Skins10.support(x,z,y+.141,.166,y);
    return h>y&&!solidAtFoot(x,z,h,.166,1.22)
 }
 function location(x,y,z){return y<34&&paved(x,z,.119)?title:''}
 function update(camera,q){
    // Clear the optical path only while the player is using this long
    // lens. The weather lighting pass restores its own density every frame.
    const session=Trips.active;
    if(session?.kind===scopeId&&camera===cam&&scene.fog){
       if(scene.fog.density>.000621)session.exposure=scene.fog.density;
       scene.fog.density=min(.000621,scene.fog.density)
    }
    const p=camera.position,d=(p.x-1747)**2+(p.z-293)**2+(p.y-10)**2;
    root.visible=d<(q===0?1044:1702)**2;if(!root.visible)return;
    distant.visible=d>(q===0?211:332)**2;mid.visible=!distant.visible;
    near.visible=d<(q===0?104:169)**2;lower.visible=d<(q===0?93:132)**2
 }
 detailCallbacks.push(update);
 return {root,mid,near,distant,update,reserved,paved,tyre,map,location,connect,links,id:scopeId,title,entry,landing,routePath,
    path,contact,edge,stops,levels,garden,court,trees,clumps,lamp,roofs,seats,shots,eye,head,actions,primary,watch,vaneAction,flutter}
})();
partial9.airportOverlook=AirportOverlook10;
