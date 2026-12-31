// 澜江北岸 · 岭西临江坊 / 潮峰艺廊. One call per surveyed lot.
// The caller owns all three geometry batches, terrain, flight grid and POI.
function PearlA10(ctx){
 'use strict';
 const {lot,id,at,box,m,far,fine:f,group}=ctx;
 const {abs,cos,sin,PI,min,max,sqrt,hypot,atan2,ceil}=Math;
 const {hash,lerp:L,plain,oak,ipe,travertine:stone,brushed:metal,shadedGlass:glass,softGlass:clear,wool,luminous:lit}=R8;
 const east=lot.group==='C',k=lot.index,W=lot.w/2,D=lot.d/2,signs=[-1,1],tau=2*PI;
 const themes=[
  ['杏炉面包房','DAWN OVEN',4,0xb55739,'掌握出炉火候',['loaf','bun','bread','milk'],['焙炉','茶室','阅览','茶室']],
  ['西堤藏书阁','RIVER ARCHIVE',7,0x38635c,'给藏书压印',['postcard','lamp','tea','coffee'],['书架','阅览','制图','茶室','书架','会客','阅览']],
  ['榕下陶作社','KILN & CLAY',5,0x986343,'转动陶轮拉坯',['soap','tea','flowers','shell'],['陶坊','制图','茶室','画室','陶坊']],
  ['白兰小筑','MAGNOLIA HOUSE',6,0x758451,'配一束白兰',['flowers','towel','soap','tea'],['花房','会客','客房','花房','客房','茶室']],
  ['锦棠织造所','SILK LOFT',9,0x96463e,'穿梭织锦',['orchid','grove','breeze'],['织坊','画室','阅览','织坊','会客','制图','茶室','画室','展厅']],
  ['金榕茶行','BANYAN TEA',4,0x426257,'找准焙茶火候',['tea','cake','jam','juice'],['茶室','花房','茶室','会客']],
  ['汐线版画馆','TIDE PRINTS',7,0x3b7283,'套印江心岛',['postcard','shell','lamp'],['画室','制图','展厅','阅览','画室','会客','画室']],
  ['斜光时装廊','BIAS CUT',11,0x78475c,'裁剪一条裙摆',['breeze','orchid','grove'],['织坊','画室','展厅','制图','会客','织坊','阅览','画室','茶室','展厅','织坊']],
  ['回音灯塔','ECHO LIGHT',5,0x99744a,'指挥无声光阵',['lamp','glass','shell'],['光阵','展厅','光阵','会客','光阵']],
  ['潮尺设计局','WATERLINE',9,0x366957,'为桥梁对位',['wood','glass','lamp','lens'],['制图','展厅','阅览','制图','画室','会客','制图','茶室','展厅']],
  ['银盐映像社','SILVER FRAME',6,0x3f5679,'校准镜头光圈',['lens','postcard','sun','coffee'],['暗房','画室','展厅','暗房','阅览','暗房']],
  ['岬角云舍','CAPE HOUSE',13,0x256477,'调节观景镜',['towel','tea','kit','goggles'],['会客','茶室','客房','阅览','客房','花房','客房','会客','客房','画室','客房','茶室','客房']]
 ];
 const [title,en,n,accent,task,keys,rooms]=themes[k+(east?6:0)];
 const milk=east?0xe2e8e6:0xf3dfbd,clay=east?0x829da5:0xce9670,wood=east?0x8f6d55:0xaf7144,
  dark=east?0x213a49:0x563a2c,bronze=east?0x588392:0xb57b43,glaze=east?0x77a6b3:0x91b3ae,
  ink=0x1d3037,cream=0xfff2d6,gold=0xc7924a,lemon=0xffda92,mint=0xbdebe3,soil=0x493b36,
  garden=[0x4b815c,0x30695b,0x99ad64],tints=[accent,bronze,clay,0xcf9952,0x628b82,0x79443d];
 const entry=5.52,rise=east?4.39:4.08,levels=Array.from({length:n+1},(_,i)=>i?.03+entry+(i-1)*rise:.03);
 const worldLevels=levels.map(h=>at(0,h,0).y),roof=levels[n],front=D-3.46,back=-D+1.35;
 const acts=[],stands=[],tags={bg:east?'#17384a':'#50352a',rim:'#e2b46e',ink:'#fff4d9'};
 function action(x,y,z,r,label,fn){
   const a=ctx.action(x,y,z,r,label,fn);
   acts.push({x,y,z,r,label,fn,a})
 }
 const P3=([x,z],y)=>[x,y,z];
 const trim=(p,t)=>p.map((a,j)=>L(a,t[j],.5));
 const mix=(a,b,t)=>[L(a[0],b[0],t),L(a[1],b[1],t)];
 function each(p,fn){p.forEach((q,j)=>fn(q,p[(j+1)%p.length],j))}
 function face(q,a,b,y,H,c,M=plain){
   q.face(P3(a,y),P3(b,y),P3(b,y+H),P3(a,y+H),c,M)
 }
 function strip(q,a,b,y,H,t,c,M=plain,solid=false){
   const dx=b[0]-a[0],dz=b[1]-a[1],w=hypot(dx,dz),rot=atan2(-dz,dx),[x,z]=trim(a,b);
   q.panel(x,y+H*.5,z,w,H,t,c,M,0,[0,rot,0]);
   if(solid)box(x,z,w,t,y,y+H,solid,rot)
 }
 function block(q,x,y,z,w,h,d,c,M=plain,kind='fixture',a=0){
   q.panel(x,y+h*.5,z,w,h,d,c,M,0,a?[0,a,0]:null);
   box(x,z,w,d,y,y+h,kind,a)
 }
 // A prism drawn with its own bevels. All walkable plates share exactly the
 // same perimeter with their height sheets, including the asymmetric ends.
 function plate(p,h,t,c,base=false){
   const register=ctx.skin(t);
   each(p,(a,b)=>{
     const A=P3(a,h),B=P3(b,h),O=[0,h,0];
     register(O,A,B);
     m.face(O,A,B,B,c,stone);
     m.face([0,h-t,0],P3(b,h-t),P3(a,h-t),P3(a,h-t),milk,plain);
     face(m,a,b,h-t,t,c,stone);
     if(!base)face(m,a,b,h-.09,.045,bronze,metal)
   });
   // The core also stamps the cruise-control height field.
   box(0,0,16,9.6,h-t,h,'slab')
 }
 function plan(i){
   const t=i/max(1,n-1),s=i%2?1:-1;
   let l=-W+1.6,r=W-1.6,z=front,b=back,cut=1.78,offset=0,curve=0,bay=0;
   if(i){
    if(!east){
     if(k===0){cut=3.51;curve=1;z+=2.12-.22*t;l+=t*2.54;r-=t*2.54}
     if(k===1){l+=i>=4?3.2:0;r-=i>2?1.75:0;z+=i>=4?-.78:1.74;cut=1.05;bay=.91}
     if(k===2){z+=.84;curve=1;cut=3.69;offset=1.08*s;bay=.98}
     if(k===3){z+=1.97-2.15*t;cut=3.21;curve=1;r-=i>=3?3.04:0}
     if(k===4){z+=i<3?2.03:.16;l+=i<3?0:3.65;r-=i<5?0:2.17;cut=i<3?1.24:3.66;curve=1}
     if(k===5){z+=1.18;cut=1.08;bay=.91;offset=.85*s;l+=i===3?2.73:0}
    }else{
     cut=2.25;
     if(k===0){l+=3.1*t;r-=2.01*t;z+=2.15-3.48*t;bay=.36}
     if(k===1){const q=Math.floor((i-1)/2)%2;l+=q?5.71:0;r-=q?0:5.71;z+=q?1.97:.45;cut=2.74;offset=q?-.61:.65}
     if(k===2){l+=.59;r-=.59;z+=1.32;cut=4.65;curve=1;bay=.66}
     if(k===3){l+=i>=4?4.19:0;r-=i>=7?3.17:0;z+=i>=7?-.81:i>=4?.21:1.88;offset=i>=4?-1.19:.73}
     if(k===4){l+=i%2?0:2.961;r-=i%2?2.961:0;z+=i%2?1.12:.16;bay=1.06;cut=1.18}
     if(k===5){const q=i<4?0:i<8?1:2;l+=q*1.95;r-=q*1.95;z+=2.036-1.03*q;curve=1;cut=3.07;offset=.6*sin(i*.6)}
    }
   }
   const p=[];
   // Round corners are tessellated only where the profile demands them.
   const a0=z-offset,a1=z+offset;
   function corner(x,v,ang){
     const N=curve?3:1;
     for(let j=0;j<=N;j++)p.push([x+cut*cos(ang-j*PI/(2*N)),v+cut*sin(ang-j*PI/(2*N))])
   }
   corner(l+cut,a0-cut,PI);
   if(!i)p.push([-2.28,z],[2.28,z]);
   else if(bay)p.push([-.18*(r-l),z+bay],[.18*(r-l),z+bay]);
   corner(r-cut,a1-cut,PI/2);
   p.push([r,b+1.31],[r-1.31,b],[l+1.31,b],[l,b+1.31]);
   return {p,z,l,r,b,cut,a0,a1}
 }
 const plans=levels.slice(0,n).map((h,i)=>plan(i));
 function larger(p,k){return p.map(([x,z])=>[x*(1+k/W),z*(1+k/D)])}
 function floor(i){
   const {p}=plans[i],y=levels[i],h=levels[i+1]-y-.34;
   const core=larger(p,i?.45:.28);
   plate(core,y,i?.17:.126,i%2?0xe5d9c5:0xece5d9,!i);
   plate(larger(p,.55),y+h+.17,.17,milk);
   if(i===n-1)plate(larger(p,.55),roof,.17,clay);
   const ceiling=y+h;
   each(p,(a,b,j)=>{
     const [u,v]=trim(a,b),dx=b[0]-a[0],dz=b[1]-a[1],width=hypot(dx,dz),ang=atan2(-dz,dx);
     const nx=sin(ang),nz=cos(ang),frontEdge=v>3,side=abs(nx)>.79;
     const edge=t=>mix(a,b,t);
     const gate=i===0&&j===2;
     const frame=(t,Y,w,H,d,push,c,M=plain,solid=false,q=m)=>{
       const [x,z]=edge(t),X=x+nx*push,Z=z+nz*push;
       q.panel(X,Y+H*.5,Z,w,H,d,c,M,0,[0,ang,0]);
       if(solid)box(X,Z,w,d,Y,Y+H,solid,ang)
     };
     if(gate){
       frame(.5,y+3.52,width,h-3.52,.237,0,dark,ipe,'lintel');
       for(let s of signs){
         frame(.5+s*.47,y,.213,3.55,.51,.047,bronze,metal,'jamb');
         frame(.5+s*.47,y+.11,.034,3.28,.023,.312,lemon,lit);
         frame(.5+s*.465,y,.212,.18,.54,.04,dark)
       }
       return
     }
     const terrace=i>0&&frontEdge&&nz>.75&&rooms[i]!=='客房'&&(
         east?(k===0&&i%2===1||k===1&&i%3===1||k===3&&i===4||k===5&&(i===5||i===10)):k===3||k===5||k===1&&i===n-1);
     if(terrace){
       face(m,a,b,y,1.189,glaze,glass);
       frame(.5,y+1.146,width,.098,.151,0,bronze,metal);
       frame(.5,y,width,.251,.253,0,milk,stone);
       box(u,v,width+.032,.239,y,y+1.246,'rail',ang);
       const posts=ceil(width/3.623);
       for(let j=0;j<posts;j++)frame(j/posts,y,.196,h,.228,0,east?dark:wood,metal,'column');
       frame(.5,y+h-.217,width,.217,.296,0,clay,stone,'eave');
       return
     }
     const thick=side?.27:.211;
     box(u,v,width+.016,thick,y,ceiling,'wall',ang);
     const count=ceil(width/(east?3.71:3.31)),sill=i?(east?.51:.765):.268,head=h-(i?.408:.687);
     face(m,a,b,y,sill,frontEdge?clay:milk,stone);
     face(m,a,b,y+head,h-head,dark,plain);
     for(let k1=0;k1<count;k1++){
       const a1=edge(k1/count),b1=edge((k1+1)/count),t=(k1+.5)/count;
       let solid=v< -5.1?abs(u)<3||k1%3===1:side?(k1+i+k)%3!==0:!frontEdge||i>0&&(k===1||k===4)&&k1%4===2;
       if(solid)face(m,a1,b1,y+sill,head-sill,(k1+i)%2?clay:milk,stone);
       else{
         face(m,a1,b1,y+sill,head-sill,glaze,east?glass:clear);
         if(frontEdge&&width/count>2.41)frame(t,y+sill,.059,head-sill,.112,0,dark,metal,false,f);
         if(width>3&&hash(i*97+j,k1+11)>.56)frame(t,y+head-.115,width/count*.741,.042,.04,-.091,i%3?lemon:mint,lit,false,f)
       }
       if(frontEdge||side)frame(k1/count,y,.137,h,.214,.019,solid?bronze:dark,metal);
       else frame(k1/count,y,.101,h,.163,0,dark,metal,false,f);
       if(i&&frontEdge&&width/count>1.94){
         const H=h-.128,dep=east?.58:.367;
         frame(k1/count,y+.051,east?.132:.204,H,dep,.143,east?dark:wood,east?metal:ipe,'fin');
         if(!east){
            const count2=k===1||k===4?5:3;
            for(let q=1;q<=count2;q++)frame((k1+q*.089)/count,y+.107,.072,h-.216,.266,.119,q===3?bronze:wood,ipe,false,f)
         }
       }
     }
     if(frontEdge||side){
       frame(.5,y+sill,width,.08,.233,0,bronze,metal);
       if(i)frame(.5,y+.094,width,.067,.176,.087,i%3?milk:accent,plain);
       if(i&&frontEdge&&width>2.41&&(!east||k===2||k===5)){
         // Projecting window ledge with separate lit soffit.
         frame(.5,y+h-.207,width,.13,.646,.184,milk,stone,'eave');
         frame(.5,y+h-.256,width*.984,.036,.038,.479,i%2?lemon:mint,lit)
       }
     }
   });
   if(i)bay(i);
   skyline(i);

 }
 function skyline(i){
   const {p,l,r,b,a0,a1,cut}=plans[i],y=levels[i],h=levels[i+1]-y;
   // Seven facets carry the actual change in width and lateral shift.
   const loop=[[l,a0-cut],[l+cut,a0],[r-cut,a1],[r,a1-cut],[r,b],[l,b]];
   each(loop,(a,b,j)=>{
     face(far,a,b,y,h,j===4?clay:east?0x446477:0x78604e);
     face(far,a.map(v=>v*1.004),b.map(v=>v*1.004),y+h-.49,.49,milk);
     far.face([0,y+h,0],P3(a,y+h),P3(b,y+h),P3(b,y+h),milk);
     if(j===1||j===3||j===5){
       const N=j===1?6:3;
       for(let t=0;t<N;t++){
         const E=v=>mix(a,b,v/N),v=E(t),u=E(t+.23);
         face(far,v.map(v=>v*1.009),u.map(v=>v*1.009),y,h,east?bronze:clay);
         if((i+t+k)%3===1)face(far,E(t+.32).map(v=>v*1.011),E(t+.86).map(v=>v*1.011),y+h-.89,.19,i%2?lemon:mint,lit)
       }
     }
   })
 }
 // Façade pieces are generated against each floor's real frontage, including
 // displaced corners. Hand rails, outriggers and relief screens project into
 // the lot, never into a neighbour's arcade.
 function bay(i){
   const y=levels[i],h=levels[i+1]-y-.34,p=plans[i].p;
   each(p,(a,b)=>{
     if(min(a[1],b[1])<3.5)return;
     const len=hypot(b[0]-a[0],b[1]-a[1]);if(len<3.26)return;
     const c=(b[0]-a[0])/len,s=-(b[1]-a[1])/len,rot=atan2(s,c);
     const at=(x,z)=>[a[0]+c*x+s*z,a[1]-s*x+c*z];
     const pt=(x,v,z)=>P3(at(x,z),y+v);
     const bar=(q,x,v,z,w,H,d,tint,mat=plain,solid=false)=>{
       const [u,l]=at(x,z);
       q.panel(u,y+v+H*.5,l,w,H,d,tint,mat,0,[0,rot,0]);
       if(solid)box(u,l,w,d,y+v,y+v+H,'relief',rot)
     };
     const strong=(x,X,H,depth,tint,r)=>{
       const A=pt(x,0,depth),B=pt(X,H,depth);
       m.pole(A,B,r,tint,metal,5);far.pole(A,B,r,tint,plain,4);
       const n=ceil(H/.814);
       for(let j=0;j<n;j++){
         const [u,v]=at(L(x,X,(j+.5)/n),depth);
         box(u,v,abs(x-X)/n+2*r,2*r,y+j*H/n-r,y+(j+1)*H/n+r,'brace',rot)
       }
     };
     const div=ceil(len/3.67),span=len/div;
     if(!east){
       if(k===0||k===1){
         // Brick voussoirs cap deep window reveals; tall book-like piers
         // mark the ends of the archive's stacks.
         for(let j=0;j<div;j++){
           const x=(j+.5)*span;
           if(k===1){
             const v=(j+i)%3===0;
             bar(m,x,h-.85,.413,.692,.7,.505,v?accent:wood,ipe,true);
             for(let t=0;t<4;t++)bar(f,x-.222+t*.144,h-.8,.686,.041,.623,.063,lemon,lit);
             bar(m,x,0,.381,.64,.591,.488,bronze,stone,true)
           }else{
             for(let d=0;d<10;d++){
               const A=d*PI/10,B=(d+1)*PI/10;
               const curve=(t,r,z)=>pt(x+.5*(span-.115)*r*cos(t),h-1.344+r*sin(t),z);
               const a=curve(A,1,.46),b=curve(B,1,.46);
               m.face(a,b,pt(x+.5*(span-.115)*cos(B),h-.12,.46),pt(x+.5*(span-.115)*cos(A),h-.12,.46),milk,stone);
               f.face(curve(A,.885,.466),a,b,curve(B,.885,.466),d%2?accent:clay,stone);
               f.face(curve(A,.885,.466),curve(B,.885,.466),curve(B,.885,.084),curve(A,.885,.084),wood,ipe)
             }
             bar(m,x,h-1.346,.272,.164,1.206,.324,bronze,metal,true);
             const [u,v]=at(x,.341);
             box(u,v,span,.274,y+h-1.344,y+h-.111,'arch',rot)
           }
         }
       }else if(k===2){
         // Glazed tile frieze with a repeating folded profile.
         const count=ceil(len/.52);
         for(let j=0;j<count;j++){
           const x=(j+.5)*len/count;
           bar(m,x,.02,.372,len/count-.042,.618+.225*sin(j*.669+i),.246,j%4?0x417975:0xa1c1a2,metal,true);
           bar(f,x,.292,.516,.14,.14,.063,gold,metal)
         }
       }else if(k===3){
         // Flower boxes hang outside the rail rather than filling the rooms.
         for(let j=0;j<div;j++){
           const x=(j+.5)*span;
           bar(m,x,.219,.451,span-.173,.425,.492,milk,stone,true);
           for(let t=-4;t<=4;t++){
             const X=x+t*span/11,H=.241+.312*hash(t+11*j,i+8);
             f.face(pt(X-.11,.611,.553),pt(X+.123,.611,.553),pt(X+.21,.632+H,.462),pt(X+.033,.663+H,.49),garden[(t+5)%3]);
             if(t%2)bar(f,X,H+.547,.606,.119,.123,.094,cream)
           }
         }
       }else if(k===4){
         // Interlaced copper warp and diagonal ceramic weft.
         for(let j=0;j<div;j++){
           const x=j*span;
           for(let a=0;a<2;a++){
             const v=a?.24:2.563,t=a?.98:-.98,depth=.446+a*.13;
             const p=pt(x,v,depth),q=pt(x+span,v+t,depth);
             for(let j=0;j<2;j++){
               const off=.18*j;
               f.pole([p[0],p[1]+off,p[2]],[q[0],q[1]+off,q[2]],.046,j?gold:accent,metal,4)
             }
             m.face(p,q,[q[0],q[1]+.181,q[2]],[p[0],p[1]+.181,p[2]],a?accent:bronze,metal);
             const [u,vv]=at(x+span/2,depth);box(u,vv,span,.088,y+min(v,v+t),y+max(v,v+t)+.212,'lattice',rot)
           }
         }
       }else{
         bar(m,len/2,h-.991,.374,len,.129,.751,wood,ipe,true);
         for(let j=0;j<ceil(len/.417);j++)bar(f,j*.417+.033,h-1.217,.338,.129,.237,.684,bronze,ipe);
         bar(m,len/2,h-1.049,.737,len,.066,.046,lemon,lit)
       }
     }else if(k===0){
       // Folded aluminium sunscreens form a serrated edge on the stepbacks.
       const N=ceil(len/1.59),s=len/N;
       for(let j=0;j<N;j++){
         const u=j*s+.08,Z=j%2?.741:.404;
         const A=at(u,.15),B=at(u+s*.487,Z);
         strip(m,A,B,y+.084,h-.235,.109,j%4?bronze:clay,metal,'shutter');
         strip(f,A,B,y+.709,.06,.128,mint,lit)
       }
     }else if(k===1){
       const c=i%2?milk:bronze;
       bar(m,len/2,0,.351,len,.708,.576,c,metal,true);
       bar(m,len/2,.629,.66,len,.034,.062,mint,lit);
       for(let j=0;j<div;j++){
         const x=(j+.5)*span;
         for(let l=-1;l<=1;l++)bar(f,x+l*.17,.788,.214,.087,h-.841,.352,c,metal)
       }
     }else if(k===2){
       const bars=ceil(len/.39);
       for(let j=0;j<bars;j++){
         const t=(j+.5)/bars,H=.897+.726*cos(t*tau*2+.57*i);
         bar(m,t*len,0,.371,.213,H,.292,j%3?bronze:dark,metal,true);
         bar(m,t*len,H,.371,.207,.127,.287,j%3?mint:lemon,lit)
       }
     }else if(k===3){
       for(let j=0;j<div;j++){
          if(j%2)strong(j*span+.11,(j+1)*span-.11,h,.501,clay,.113);
          else strong((j+1)*span-.11,j*span+.11,h,.501,milk,.123)
       }
     }else if(k===4){
       for(let t of [.098,h-.486]){
         bar(m,len/2,t,.318,len,.394,.291,dark,metal,true);
         const N=ceil(len/.627);
         for(let j=0;j<N;j++)bar(f,(j+.5)*len/N,t+.09,.474,.281,.193,.033,j%5?milk:lemon,j%5?plain:lit)
       }
     }else{
       for(let s of signs){
         const x=len/2+s*(len/2-.642);
         for(let d of [-1,1])bar(m,x+d*.205,0,.382,.297,h,.619,d>0?clay:milk,metal,true);
         bar(f,x,0,.692,.05,h,.022,mint,lit)
       }
     }
   })
 }

 function arcade(){
   const R=W-2.24,z=D-.956,t=levels[1]-.367;
   const bays=east?3:k===0||k===3||k===5?5:3;
   const w=R*2/bays;
   // Undercroft spans between the pavement piers and the recessed shop line.
   block(m,0,t-.158,(z+front)*.5,2*R+.69,.265,z-front+.89,milk,stone,'slab');
   m.panel(0,t-.21,z+.406,R*2+.73,.099,.084,lemon,lit);
   far.panel(0,t-.19,z+.163,2*R+.675,.56,.34,milk);
   for(let j=0;j<=bays;j++){
     const x=-R+w*j;
     if(east&&k!==2){
       const a=x*.83,b=x*.978;
       const rail=(A,B,c,r)=>{
         m.pole(A,B,r,c,metal,6);
         far.pole(A,B,r,c,plain,4);
         for(let l=0;l<5;l++){
           const u=A[0]+(B[0]-A[0])*(l+.5)/5;
           box(u,z,abs(A[0]-B[0])/5+r*1.9,2*r,l*t/5,(l+1)*t/5,'pier')
         }
       };
       rail([b,0,z],[a,t,z],dark,.18);
       rail([b,0,z],[x*1.036,t,z],bronze,.118)
     }else{
       const tone=k%2?clay:milk;
       block(m,x,0,z,.519,t,.61,tone,stone,'pier');
       block(m,x,0,z,.708,.543,.707,bronze,metal,'pier');
       m.panel(x,t-.804,z,.764,.179,.702,accent);
       f.panel(x,2.03,z+.315,.144,2.776,.037,dark,ipe);
       f.panel(x,2.03,z+.339,.024,2.545,.022,lemon,lit);
       far.panel(x,t*.5,z,.481,t,.555,tone)
     }
     if(j===bays)continue;
     const X=x+w*.5;
     if(!east){
       const curve=q=>t-.435-(1.18+k*.047)*(1-sqrt(max(0,1-(q*2-1)**2)));
       for(let u=0;u<12;u++){
         const l=u/12,r=(u+1)/12,A=x+l*w,B=x+r*w,a=curve(l),b=curve(r);
         for(let s of signs){
           const v=z+.262*s;
           m.face([A,a,v],[B,b,v],[B,t,v],[A,t,v],milk,stone);
           if(s>0)f.face([A,a,v+.01],[B,b,v+.01],[B,b+.129,v+.01],[A,a+.129,v+.01],bronze,metal)
         }
         m.face([A,a,z-.262],[B,b,z-.262],[B,b,z+.262],[A,a,z+.262],wood,oak);
         box((A+B)/2,z,B-A,.537,min(a,b),t,'arch')
       }
       for(let i=-6;i<=6;i++)f.panel(X+i*w/14,t-.261,z-1.257,.097,.179,1.71,wood,ipe)
     }else{
       for(let i=0;i<8;i++){
         const u=x+(i+.5)*w/8,H=.184+.473*(.5+.5*sin((i+j*3)*.66));
         block(m,u,t-.15-H,z-.463,w/8-.044,H,1.51,i%4?dark:bronze,metal,'soffit')
       }
     }
     if(j!==(bays-1)/2)drop(f,X,t-.22,z-1.07,1.147,.252)
   }
   block(m,0,3.638,front+.249,6.432,1.109,.399,accent,ipe,'lintel');
   R8.plaque(group,0,4.176,front+.457,title,en,4.073,0,tags);
   for(let s of signs){
     const u=s*(W-4.16);
     planter(u,.036,front+1.127,1.728,1.13);
     f.panel(s*1.228,.041,(front+1.18)*.5,.04,.017,front+2.29,bronze,metal)
   }
 }
 const shaftFront=-4.92,stopZ=-3.213;
 const titles=[title+' · 临江门市',...rooms.slice(1), '天台 · '+(east?'潮峰观景席':'岭西花园')];
 function ride(i,j){
   const p=at(0,0,stopZ);
   return Lift10.ride({id,title,levels:worldLevels,from:i+1,to:j+1,x:p.x,z:p.z,yaw:PI-lot.a,pitch:-.049,depth:stopZ-shaftFront,half:.998,clearance:1.69+abs(back-shaftFront),slack:1.34})
 }
 function elevator(){
   const H=roof+3.81;
   block(m,0,.015,shaftFront-1.827,4.136,H,3.654,dark,ipe,'lift');
   block(m,0,H,shaftFront-1.827,4.573,.251,4.01,milk,stone,'slab');
   far.panel(0,roof+1.91,shaftFront-1.827,4.176,4.01,3.757,dark);
   for(let i=0;i<=n;i++){
     const y=levels[i];
     for(let s of signs){
       m.panel(s*.49,y+1.218,shaftFront+.038,.964,2.436,.069,bronze,metal);
       f.panel(s*1.038,y+1.253,shaftFront+.113,.113,2.519,.229,milk,metal);
       f.panel(s*.98,y+1.213,shaftFront+.23,.027,2.409,.03,lemon,lit);
       f.panel(s*1.41,y+1.193,shaftFront+.054,.149,.476,.101,ink);
       f.panel(s*1.41,y+1.216,shaftFront+.126,.064,.081,.043,mint,lit)
     }
     f.panel(0,y+2.49,shaftFront+.112,2.211,.138,.22,gold,metal);
     f.panel(0,y+2.91,shaftFront+.059,1.748,.353,.069,ink);
     for(let j=0;j<=n;j++)f.panel(.102*(j-n/2),y+2.91,shaftFront+.108,.068,j===i?.214:.086,.039,j===i?mint:bronze,j===i?lit:metal);
     action(0,y,stopZ,1.97,'乘观景梯 · '+(i+1)+'F',()=>Trips.pick(title+' · 观景梯','当前 '+(i+1)+'F，顶层向江面开放。',titles.map((s,j)=>[(j+1)+'F　'+s,j===i?'所在楼层':'乘梯前往',()=>ride(i,j),j===i])))
   }
   R8.plaque(group,0,3.468,shaftFront+.027,'观景电梯','L I F T   /   1 — '+(n+1)+' F',2.09,0,tags)
 }
 // The deck is reached via the same car. A ruled roof above the rear
 // benches uses a different span, section and rhythm for each address.
 function terrace(){
   const top=plans.at(-1),p=larger(top.p,.379),y=roof;
   each(p,(a,b)=>{
     const view=a[1]>1.2&&b[1]>1.2;
     face(m,a,b,y,1.247,view?glaze:milk,view?glass:stone);
     strip(m,a,b,y+1.238,.096,.131,bronze,metal);
     strip(f,a,b,y+.097,.04,.121,lemon,lit);
     const len=hypot(a[0]-b[0],a[1]-b[1]);
     const [x,z]=trim(a,b);
     box(x,z,len+.063,.153,y-.031,y+1.334,'rail',atan2(a[1]-b[1],b[0]-a[0]));
     const count=ceil(len/2.24);
     for(let i=0;i<count;i++){
       const [X,Z]=mix(a,b,i/count);
       f.panel(X,y+.641,Z,.071,1.282,.071,bronze,metal)
     }
   });
   const canopyY=y+4.18;
   const reg=ctx.skin(.179),l=top.l+1.61,r=top.r-1.61,N=east?16:18;
   function section(u,v){
     const x=L(l,r,u),z=L(-6.56,1.773+(east?1.2:.47)*sin(PI*u),v);
     const val=east?[
       3.61*u+1.174*sin(PI*u)-v,
       2.72*abs(2*u-1)+v*(u-.5)*2.2,
       4.21*sin(PI*u),
       3.21*(1-u)+1.349*v,
       1.122+1.48*cos(4*PI*u),
       2.28+1.586*sin(2*PI*u)+v*1.16
     ]:[
       1.84*abs(sin(2*PI*u)),2.16*(1-abs(2*u-1)),
       2.99*sin(PI*u),1.428*abs(sin(3*PI*u)),2.87*abs(2*u-1),.84+.79*cos(4*PI*u)
     ];
     return [x,canopyY+val[k],z]
   }
   for(let j=0;j<N;j++){
     const a=section(j/N,0),b=section((j+1)/N,0),c=section((j+1)/N,1),d=section(j/N,1);
     reg(a,b,c,d);
     const under=q=>[q[0],q[1]-.179,q[2]];
     for(let q of [m,far]){
       q.face(a,d,c,b,j%5===0?clay:east?dark:accent,plain);
       q.face(d,c,under(c),under(d),milk);
       if(q===m){
         q.face(under(a),under(b),under(c),under(d),wood,oak);
         q.face(a,b,under(b),under(a),bronze);
         if(!j)q.face(a,d,under(d),under(a),milk);
         if(j===N-1)q.face(b,c,under(c),under(b),milk);
         f.pole(under(a),under(d),.068,bronze,metal,5);
         f.pole(under(d),under(c),.037,lemon,lit,5)
       }
     }
     // Front and back fascia also supply samples to the cruise envelope.
     for(let [A,B] of [[a,b],[d,c]]){
       box((A[0]+B[0])/2,(A[2]+B[2])/2,B[0]-A[0],.145,min(A[1],B[1])-.18,max(A[1],B[1]),'fascia')
     }
   }
   for(let i of [0,N/2,N])for(let v of [.11,.867]){
     if(i===N/2)continue;
     const [x,h,z]=section(i/N,v);
     block(m,x,y,z,.28,h-y,.31,bronze,metal,'column');
     far.panel(x,(y+h)/2,z,.27,h-y,.29,clay)
   }
   for(let s of signs){
     bench(5.87*s,y,1.513,3.88,accent);
     planter(s*7.78,y,-3.452,2.456,1.56);
     planter(s*4.56,y,-3.82,2.65,1.35)
   }
   action(0,y,4.13,2.12,'临江望远镜 · 取景',()=>look(n,'两岸全景',0,1.771,5.167,0,.737,26,'远眺'));
   action(-5.87,y,3.006,1.536,'花园长椅 · 小坐',()=>look(n,'屋顶花园',-5.87,1.186,1.651,-5.87,1.423,14,'休息'));
   const z=5.673;
   block(f,.839,y,z,.38,1.238,.395,bronze,metal,'scope');
   f.pole([.839,y+1.36,z-.298],[.839,y+1.71,z+.54],.178,ink,metal,9);
   f.pole([.839,y+1.656,z+.411],[.839,y+1.728,z+.577],.224,gold,metal,9);
   box(.839,z,.481,1.207,y+1.189,y+1.972,'scope')
 }
 // Two unbroken passages run down the centre and across the front of every
 // display. The desk in the west bay is exclusively for Shopfront merchandise.
 function drop(q,x,h,z,len,r){
   q.disc(x,h-.5*len,z,.018,len,bronze,metal,5);
   q.disc(x,h-len,z,r,.154,dark,metal,10);
   q.disc(x,h-len-.101,z,r*.926,.062,lemon,lit,10);
   box(x,z,r*2,r*2,h-len-.138,h,'lamp')
 }
 function planter(x,y,z,w,h){
   block(f,x,y,z,w,.493,.917,clay,stone,'planter');
   f.panel(x,y+.506,z,w-.139,.029,.783,soil);
   f.panel(x,y+.103,z+.462,w-.063,.027,.016,lemon,lit);
   for(let i=0;i<13;i++){
     const u=x+w*.768*(hash(i,k+6)-.5),v=z+.353*(hash(k+5,i+45)-.5),r=(.61+hash(i+67,k+5)*.39)*h;
     const a=i*2.4,t=u+.239*cos(a),l=v+.29*sin(a),tip=[t,y+.419+r,l];
     const A=[u,y+.49,v],B=[u-.137*sin(a),y+.43+.53*r,v+.14*cos(a)],C=[u+.137*sin(a),y+.43+.51*r,v-.14*cos(a)];
     f.face(A,B,tip,C,garden[i%3],plain);
     if(i%4===0)f.disc(t,y+.433+r,l,.067,.082,i%3?milk:accent,plain,5)
   }
   box(x,z,w*.82,.741,y+.491,y+h+.48,'leaves')
 }
 function bench(x,y,z,w,c,dir=1){
   for(let s of signs)f.panel(x+s*(w/2-.374),y+.202,z,.118,.393,.726,dark,metal);
   f.panel(x,y+.369,z,w,.148,.866,wood,oak);
   f.panel(x,y+.503,z,w-.118,.165,.821,c,wool);
   f.panel(x,y+.721,z-.36*dir,w,.617,.146,c,wool,0,[-.12*dir,0,0]);
   for(let s of signs)f.panel(x+s*(w*.5-.078),y+.597,z,.119,.416,.853,bronze,metal);
   box(x,z,w,.932,y,y+1.055,'seat')
 }
 function table(x,y,z,w,d,h,c=wood){
   f.panel(x,y+h-.066,z,w,.132,d,c,oak);
   f.panel(x,y+h-.132,z,w-.074,.052,d-.022,bronze,metal);
   for(let s of signs)f.panel(x+s*(w/2-.233),y+(h-.106)/2,z,.098,h-.106,d-.149,dark,metal);
   box(x,z,w,d,y,y+h,'table')
 }
 function tea(x,y,z){
   f.disc(x,y+.023,z,.183,.046,milk,plain,10);
   f.disc(x,y+.14,z,.113,.183,accent,stone,10);
   f.disc(x,y+.235,z,.099,.012,soil,plain,10);
   f.panel(x+.142,y+.126,z,.082,.058,.045,gold,metal)
 }
 function painting(x,y,z,w,h,j){
   // Two bronze legs support free-standing frames above the floor.
   for(let s of signs){
     const base=levels.findLast(H=>H<=y+.001);
     if(y>base+.051)block(f,x+s*w*.367,base,z,.106,y-base,.151,bronze,metal,'easel')
   }
   block(f,x,y,z,w,.997*h,.145,dark,ipe,'frame');
   const pt=(u,v,dep)=>[x+(u-.5)*w,y+v*h,z+dep];
   const back=j%3===0?0x385b70:j%3===1?0xe3b07f:0x8bb3ad;
   const q=(a,b,c,d,col)=>f.face(a,b,c,d,col,plain);
   q(pt(.026,.04,.079),pt(.974,.04,.079),pt(.974,.96,.079),pt(.026,.96,.079),back);
   for(let i=0;i<13;i++){
     const a=i*tau/13,b=(i+1)*tau/13,point=t=>pt(.28+.148*(j%4)+.087*cos(t),.728+.087*w/h*sin(t),.087);
     q(pt(.28+.148*(j%4),.728,.087),point(a),point(b),point(b),cream)
   }
   for(let layer=0;layer<3;layer++)for(let u=0;u<10;u++){
     const p=t=>.037+.0926*t,d=.093+layer*.009;
     const ridge=t=>pt(p(t),.704-.164*layer-.194*hash(t+j*11,layer+k*14),d);
     q(pt(p(u),.066,d),pt(p(u+1),.066,d),ridge(u+1),ridge(u),[clay,accent,ink][layer])
   }
   for(let i=0;i<6;i++)f.panel(x+.3*w*cos(i*j+.675),y+h*(.107+.026*i),z+.131,w*(.12+.14*hash(i,j+8)),.022,.017,i%2?cream:bronze)
 }
 function shelving(x,y,z,w,rows,mode,seed){
   const h=rows*.573+.286;
   block(f,x,y,z,w,h,.107,dark,ipe,'display');
   for(let s of signs)f.panel(x+s*(w/2-.056),y+h/2,z+.218,.098,h,.532,wood,oak);
   for(let j=0;j<=rows;j++){
     const base=y+.151+j*.573;
     f.panel(x,base,z+.261,w,.082,.561,wood,oak);
     f.panel(x,base-.061,z+.473,w-.186,.026,.062,lemon,lit);
     if(j===rows)continue;
     const count=mode==='书架'?17:7;
     for(let a=0;a<count;a++){
       let u=x+(w-.31)*((a+.5)/count-.5),t=hash(j*21+a+seed,k*9+4),r=.226+.229*t;
       if(mode==='书架'){
         f.panel(u,base+.04+r*.5,z+.287,(w-.31)/count-.021,r,.284,tints[(a+j+seed)%6],plain);
         if(a%3===1)f.panel(u,base+.128,z+.439,(w-.31)/count*.71,.019,.023,cream)
       }else if(mode==='焙炉'){
         f.panel(u,base+.118,z+.293,.467,.121,.313,0xdba267,plain);
         for(let l of signs)f.panel(u+l*.101,base+.181,z+.292,.039,.024,.212,milk,plain,0,[0,.44,0])
       }else{
         f.disc(u,base+.041+r*.46,z+.286,.136,r*.92,tints[(a+j+3)%6],plain,7);
         f.disc(u,base+.058+r*.92,z+.286,.099,.067,gold,metal,7)
       }
     }
   }
   box(x,z+.267,w,.561,y,y+h,'shelving')
 }
 function pendantArt(x,y,z,tag){
   f.disc(x,y+.396,z,1.007,.792,clay,stone,14);
   f.disc(x,y+.826,z,1.046,.069,gold,metal,14);
   for(let i=0;i<17;i++){
     const a=tau*i/17,t=a+tag*1.396,r=.597+.195*cos(t*3);
     const u=x+r*cos(a),v=z+r*sin(a),h=1.153+.817*sin(2*t);
     f.panel(u,y+.863+h/2,v,.157,h,.169,i%4?accent:bronze,metal,0,[0,-a,0]);
     f.panel(u,y+.887+h,v,.159,.061,.172,i%3?lemon:mint,lit,0,[0,-a,0])
   }
   box(x,z,2.086,2.086,y,y+2.95,'exhibit')
 }
 function press(x,y,z,mode){
   if(mode==='织坊'){
     for(let s of signs)block(f,x+1.789*s,y,z,.164,2.572,.671,wood,oak,'loom');
     for(let j=0;j<3;j++)f.panel(x,y+.436+j*.98,z,3.648,.142,.172,dark,ipe);
     for(let j=-12;j<=12;j++){
       const u=x+j*.13;
       f.panel(u,y+1.456,z,.092,1.867,.058,tints[(j+15)%6],wool);
       f.panel(u,y+1.603+.381*cos(j*.624),z+.062,.129,.297,.046,j%2?milk:gold,wool)
     }
     box(x,z,3.614,.418,y+.349,y+2.494,'textile')
   }else if(mode==='焙炉'){
     block(f,x,y,z,4.021,2.613,1.731,clay,stone,'oven');
     for(let j of signs){
       f.panel(x+j*.969,y+1.314,z+.886,1.728,1.697,.116,dark,metal);
       for(let i=0;i<3;i++){
         f.panel(x+j*.969,y+.77+i*.496,z+.956,1.555,.371,.046,ink);
         f.panel(x+j*.969,y+.631+i*.496,z+.984,1.456,.059,.031,lemon,lit);
         f.panel(x+j*.969,y+.938+i*.496,z+1.032,1.421,.054,.083,gold,metal)
       }
     }
     box(x,z+.949,3.847,.257,y+.443,y+2.236,'door')
   }else if(mode==='陶坊'||mode==='茶室'){
     for(let i=-2;i<=2;i++){
       const a=x+i*.857;
       for(let j=0;j<9;j++){
         const r=.154+.2*sin(PI*(j+1)/10)*(.75+.163*cos(i))-.065*sin(j*1.3);
         f.disc(a,y+.051+j*.115,z,r,.119,j===6?gold:tints[i+2],j===6?metal:stone,10)
       }
       f.disc(a,y+1.039,z,.212,.016,ink,plain,10)
     }
     box(x,z,4.326,.946,y,y+1.07,'ceramic')
   }else if(mode==='制图'){
     for(let j=0;j<13;j++){
       const u=x-1.758+j*.296,h=.337+.9*hash(j,k+9);
       f.panel(u,y+h*.5,z,.213,h,.31,j%3?milk:glaze);
       f.panel(u,y+h,z,.222,.038,.325,lemon,lit);
       f.panel(u,y+.081,z+.558,.285,.155,.34,clay)
     }
     box(x,z+.251,4.082,1.154,y,y+1.34,'model')
   }else if(mode==='暗房'||mode==='光阵'){
     for(let j=0;j<3;j++){
       const u=x+(j-1)*1.264;
       f.panel(u,y+.433,z,1.116,.866,.77,dark,metal);
       f.pole([u,y+.462,z+.294],[u,y+.462,z+.63],.378,bronze,metal,13);
       f.pole([u,y+.462,z+.614],[u,y+.462,z+.657],.281,j%2?accent:ink,plain,13);
       f.pole([u,y+.462,z+.66],[u,y+.462,z+.666],.151,mint,lit,13)
     }
     box(x,z+.13,3.713,1.088,y,y+.93,'lens')
   }else painting(x,y,z,3.946,1.616,k+4)
 }
 // Shop-specific craft displays. The suspended pieces remain above the
 // continuous path; their anchors, inset rugs and bases use real dimensions.
 function identity(y){
   const top=entry-.326;
   const cord=(u,v,h)=>{
     f.disc(u,(top+h)/2,v,.016,top-h,bronze,metal,5)
   };
   const floorDisc=(x,z,r,c)=>{
     f.disc(x,y+.007,z,r,.012,c,wool,28);
     f.hoop(x,y+.024,z,r-.141,.018,bronze,metal,'y',24)
   };
   const center=3.178;
   if(kind===0){
      // Looped baker's rack and a cluster of spun copper shades.
      floorDisc(-6.56,2.431,2.536,0xba7447);
      for(let j=-3;j<=3;j++){
        const x=j*1.253,h=3.677+.457*abs(j%3);
        cord(x,center,h);
        f.disc(x,h,center,.117,.471,gold,metal,8);
        for(let i=0;i<4;i++)f.disc(x,h-.249-i*.071,center,.15+i*.094,.085,wood,metal,13);
        f.disc(x,h-.515,center,.394,.047,lemon,lit,12)
      }
      box(0,center,8.495,.963,3.09,top,'lamp');
      for(let s of signs)press(11.266*s,y,-4.973,'陶坊')
   }else if(kind===1||kind===6){
      // Loose folded signatures hang from two wires like turning pages.
      const print=kind===6;
      for(let j=-5;j<=5;j++){
        const x=j*.726,v=center+.78*sin(j*.91),h=3.541+.428*cos(1.4*j);
        cord(x,v,h+.116);
        for(let s of signs){
          const tip=[x+s*.529,h+.327+.095*s,v];
          f.face([x,h,v-.417],tip.map((a,t)=>t===2?a-.417:a),tip.map((a,t)=>t===2?a+.417:a),[x,h,v+.417],print?tints[(j+6)%6]:s<0?cream:milk,print?wool:plain);
          f.pole([x,h,v-.409],[x,h,v+.409],.035,gold,metal,4)
        }
      }
      box(0,center,8.521,2.487,3.049,top,'pages');
      if(print){
        for(let i=0;i<3;i++)painting(-11.315,y+.537,-5.33+i*3.352,2.139,2.269,i)
      }else{
        for(let s of signs)shelving(s*11.427,y,-6.334,3.14,5,'书架',2)
      }
   }else if(kind===2||kind===5){
      // Three groups of glazed pots stand in the front windows.
      const teaHouse=kind===5;
      for(let s of signs){
        const u=s*9.371;
        table(u,y,3.418,4.689,1.379,.725);
        press(u,y+.725,3.418,teaHouse?'茶室':'陶坊');
      }
      for(let j=0;j<5;j++){
        const a=tau*j/5,x=1.427*cos(a),z=center+1.23*sin(a),h=3.675+.308*sin(a);
        cord(x,z,h+.482);
        for(let l=0;l<8;l++)f.disc(x,h-.395+l*.11,z,.269+.147*sin(PI*l/7),.119,l===0||l===7?bronze:teaHouse?lemon:glaze,l===0||l===7?metal:teaHouse?lit:stone,9)
      }
      box(0,center,3.881,3.432,2.926,top,'shades')
   }else if(kind===3){
      floorDisc(0,3.44,2.883,0xa7ae77);
      for(let j=0;j<20;j++){
        const a=tau*j/20,x=3.112*cos(a),z=center+2.057*sin(a),h=3.387+.452*cos(3*a);
        cord(x,z,h);
        for(let l=0;l<5;l++){
          const r=a+l*tau/5;
          f.face([x,h,z],[x+.144*cos(r-.86),h+.051,z+.144*sin(r-.86)],
           [x+.381*cos(r),h+.282,z+.381*sin(r)],[x+.144*cos(r+.86),h+.051,z+.144*sin(r+.86)],l%3?milk:cream,wool)
        }
        f.disc(x,h,z,.089,.134,lemon,lit,7)
      }
      box(0,center,7.077,5.015,2.866,top,'flowers');
      for(let s of signs)planter(s*11.462,y,-2.485,2.22,2.36)
   }else if(kind===4||kind===7){
      // A folded ribbon runs all the way from the loom to the catwalk.
      for(let j=0;j<34;j++){
        const x=-5.61+.33*j;
        const p=(l,s)=>[x+.33*l,3.959+.713*sin((x+.33*l)*1.844)+s*.168,center+s*.646+.59*cos(x+.33*l)];
        for(let s of signs)f.face(p(0,s),p(1,s),p(1,0),p(0,0),j%8===0?lemon:s===1?accent:clay,j%8===0?lit:wool);
        if(j%4===0)cord(x,p(0,0)[2],p(0,0)[1])
      }
      box(0,center,11.34,2.541,3.031,top,'ribbon');
      for(let s of signs){
        block(f,11.338*s,y,1.431,.479,2.71,4.776,dark,ipe,'rack');
        for(let j=0;j<8;j++)f.panel(11.03*s,y+1.51,-.515+j*.54,.168,2.226,.441,tints[(j+k)%6],wool)
      }
      f.panel(0,y+.009,1.621,3.355,.016,10.293,accent,wool)
   }else if(kind===8){
      // A static sculptural score. The workshop console conducts light only.
      for(let j=-15;j<=15;j++){
        const x=j*.278,d=1.34+.648*cos(j*.592);
        f.disc(x,top-d/2,center,.087,d,j%4?bronze:accent,metal,7);
        f.disc(x,top-d,center,.102,.11,j%3?lemon:mint,lit,7)
      }
      box(0,center,8.656,.251,3.1,top,'chimes');
      for(let s of signs)pendantArt(11.161*s,y,.845,s)
   }else if(kind===9){
      // Tension model suspended between trussed end frames.
      for(let j=-12;j<=12;j++){
        const u=j*.383,h=3.523+1.116*(j*j)/144;
        f.pole([u,3.246,center],[u,h,center],.022,bronze,metal,5);
        if(j<12)f.pole([u,h,center],[u+.383,3.523+1.116*((j+1)**2)/144,center],.047,mint,lit,5);
        if(abs(j)===12)cord(u,center,3.307)
      }
      block(f,0,3.168,center,9.632,.123,.785,dark,metal,'bridge');
      box(0,center,9.466,.149,3.251,top,'truss')
   }else if(kind===10){
      floorDisc(0,3.5,2.015,accent);
      for(let j=0;j<7;j++){
        const x=(j-3)*1.171,h=3.678+.521*sin(j*1.69);
        cord(x,center,h+.546);
        f.hoop(x,h,center,.484,.072,bronze,metal,'z',16);
        f.hoop(x,h,center,.359,.032,j%2?mint:lemon,lit,'z',14)
      }
      box(0,center,8.23,.196,2.552,top,'lenses')
   }else{
      for(let j=0;j<4;j++){
        const h=3.307+.387*j,r=.649+j*.567;
        f.hoop(0,h,center,r,.075,bronze,metal,'y',24);
        f.hoop(0,h-.073,center,r,.039,mint,lit,'y',24);
        for(let t=0;t<3;t++)cord(r*cos(t*tau/3),center+r*sin(t*tau/3),h)
      }
      box(0,center,4.96,4.96,3.142,top,'rings');
      for(let s of signs)planter(11.576*s,y,-2.367,2.29,2.933)
   }
 }

 function lobby(){
   const y=levels[0],x=-6.53,z=-.268,w=6.42;
   const wear=keys.includes('breeze'),h=wear?.774:1.012,mode=rooms[0];
   block(f,x,y,z,w-.19,h-.108,1.14,accent,ipe,'counter');
   block(f,x,y+h-.108,z,w,.108,1.256,cream,stone,'counter');
   for(let j=-15;j<=15;j++)f.panel(x+.193*j,y+h*.485,z+.578,.086,h-.21,.076,wood,oak);
   f.panel(x,y+.131,z+.626,w-.27,.039,.018,lemon,lit);
   const goods=keys.map((key,j)=>({key,x:(j-(keys.length-1)*.5)*(wear?1.735:1.276),y:h,z:.067,scale:wear?1:1.074,tagZ:.362}));
   const buy=ctx.counter(title,x,y,z,0,goods);
   stands.push({x,y,z,goods});action(x,y,1.641,2.72,title+' · 挑选实物',buy);
   for(let j=-1;j<=1;j++)drop(f,x+2.12*j,entry-.326,z,2.295,.326);
   if(mode==='焙炉'||mode==='织坊')press(x,y,-5.4,mode);
   else if(mode==='书架'||mode==='茶室'||mode==='陶坊')shelving(x,y,-5.421,5.712,5,mode,k);
   else if(mode==='花房')for(let j of signs)planter(x+j*1.423,y,-5.6,2.63,2.677);
   else{
      block(f,x,y,-5.229,5.211,.598,1.788,clay,stone,'display');
      press(x,y+.598,-5.2,mode)
   }
   // An open-front work bay faces the shop across a four-metre promenade.
   const X=6.53;
   block(f,X,y,-.182,4.568,.976,1.372,wood,oak,'console');
   block(f,X,y+.976,-.182,4.741,.109,1.443,ink,metal,'console');
   for(let j of signs){
     f.panel(X+2.139*j,y+.524,.534,.106,.857,.087,bronze,metal);
     for(let l=-2;l<=2;l++)f.disc(X+j*(1.293+l*.203),y+1.133,.139,.068,.088,tints[l+2],plain,8)
   }
   R8.plaque(group,X,y+.547,.521,task,'S T U D I O　/　'+(k+1),2.669,0,tags);
   if(mode==='花房'){
     planter(X,y,-4.98,5.123,2.787);
     for(let j=-8;j<=8;j++)f.disc(X+j*.281,y+2.71+.48*cos(j),-4.94,.097,.164,j%2?accent:cream,plain,6)
   }else if(mode==='画室'||mode==='会客'||mode==='书架')painting(X,y+.537,-5.49,5.816,2.898,k+4);
   else if(mode==='织坊'||mode==='焙炉')press(X,y,-5.66,mode);
   else{
     table(X,y,-5.123,5.012,2.263,1.032);
     press(X,y+1.032,-5.123,mode)
   }
   for(let s of signs){
     bench(s*6.93,y,front-1.627,4.81,accent,-1);
     planter(s*11.036,y,front-1.67,1.784,1.422);
     f.panel(s*1.68,y+.012,.491,.073,.016,9.373,bronze,metal);
     for(let j=-2;j<=2;j++)f.panel(s*6.53,entry-.377,j*2.546,8.176,.072,.144,lemon,lit)
   }
   // Structural timber ribs (A) and anodised fins (C) flank the work bays.
   for(let s of signs)for(let j=-3;j<=3;j++){
     const x=s*(W-2.125),v=.777*j;
     block(f,x,y,v,.316,entry-.34,.104,j%3?wood:bronze,ipe,'screen');
     if(j%2===0)f.panel(x-s*.174,y+2.535,v,.024,4.686,.045,lemon,lit)
   }
   instrument(X,y);identity(y);
   PearlInteriors1042.riverA(ctx,0,y,entry,mode,1,accent,plans[0]);
   action(X,y,1.638,1.855,task,challenge);
   action(-6.93,y,front-3.021,1.46,'店内小坐 · 看手作台',()=>look(0,title,-6.93,1.236,front-1.77,-5.688,1.183,-2.1,'休息'))
 }
 function upper(i){
   const mode=rooms[i],y=levels[i],sgn=(i+k)%2?1:-1,x=sgn*6.854,b=-4.542;
   PearlInteriors1042.riverA(ctx,i,y,rise,mode,sgn,accent,plans[i]);
   const home=mode==='客房',art=mode==='画室'||mode==='展厅',study=mode==='阅览'||mode==='书架';
   const mat=mode==='花房'?0x99aa88:home?clay:tints[(i+2)%6];
   // Vary the bay facing the car. Keeping the middle strip at least 3 m
   // wide lets a second guest leave while the first browses a display.
   for(let s of signs){
     const u=6.61*s;
     f.panel(u,y+.011,-2.14,7.273,.021,7.941,mat,wool);
     for(let t of signs){
       f.panel(u+3.446*t,y+.024,-2.14,.054,.011,7.876,cream);
       f.panel(u,y+rise-.399,2.804*t,7.138,.061,.113,lemon,lit)
     }
   }
   if(home){
     block(f,x,y,-5.74,4.312,1.53,.214,wood,oak,'headboard');
     block(f,x,y,-3.907,3.32,.465,3.526,dark,ipe,'bed');
     f.panel(x,y+.598,-3.911,3.369,.303,3.447,cream,wool);
     f.panel(x,y+.766,-2.966,3.401,.083,.753,accent,wool);
     for(let s of signs){
       f.panel(x+s*.748,y+.835,-5.032,1.246,.253,.684,milk,wool,0,[.209,0,0]);
       table(x+2.214*s,y,-5.061,.848,.843,.619);
       drop(f,x+2.214*s,y+rise-.36,-5.061,1.671,.243)
     }
     box(x,-3.91,3.399,3.471,y+.416,y+.955,'bedding');
     block(f,x-sgn*3.516,y,-4.747,.173,2.547,3.749,wood,ipe,'screen');
     for(let j=0;j<9;j++)f.panel(x-sgn*3.517,y+2.937,-6.266+j*.398,.123,.81,.069,bronze,metal);
     action(x,y,-.907,1.571,'客房 · 免费小憩',()=>look(i,'枕边江色',x,1.252,-4.817,x,1.504,9,'休息'))
   }else if(study){
     shelving(x,y,b-1.182,5.986,4,'书架',i);
     table(x,y,-2.789,4.41,1.675,.84);
     for(let s of signs){
       f.panel(x+s*.293,y+.879,-2.624,.539,.052,.731,milk,plain,0,[0,0,-s*.081]);
       for(let j=0;j<5;j++)f.panel(x+s*.294,y+.933,-2.789+j*.083,.354,.012,.013,wood);
       tea(x+s*1.737,y+.84,-2.718)
     }
     action(x,y,-.706,1.551,'翻读 · 澜江札记',()=>pages(i))
   }else if(mode==='会客'||mode==='茶室'){
     bench(x,y,-4.855,4.594,mat);
     table(x,y,-2.969,3.391,1.21,.611);
     for(let s of signs)tea(x+s*.829,y+.611,-2.899);
     if(mode==='茶室'){
       f.disc(x,y+.642,-2.99,.321,.062,dark,ipe,12);
       f.disc(x,y+.793,-2.99,.218,.254,clay,stone,12);
       f.disc(x,y+.956,-2.99,.141,.086,gold,metal,12);
       f.pole([x+.181,y+.832,-3],[x+.346,y+.951,-3],.051,clay,stone,7);
       box(x,-2.99,.721,.447,y+.608,y+1.023,'pot')
     }
     drop(f,x,y+rise-.344,-3.442,.944,.48);
     action(x,y,-1.017,1.606,'窗下 · 入座',()=>look(i,mode,x,1.368,-4.546,x,1.363,9,'休息'))
   }else if(mode==='花房'){
     for(let j=-1;j<=1;j++){
       planter(x+1.924*j,y,-4.075,1.733,1.83+.51*cos(j*3));
       drop(f,x+1.924*j,y+rise-.397,-4.075,.721,.239)
     }
     action(x,y,-1.258,1.711,'花房 · 拍摄标本',()=>look(i,'花影',x,1.633,-1,x,1.397,-4.076,'近看'))
   }else{
     if(mode==='展厅'||mode==='光阵'){
       for(let s of signs)pendantArt(x+1.663*s,y,b,i+s)
     }else if(mode==='织坊')press(x,y,b,mode);
     else{
       table(x,y,b,5.644,1.812,.879);
       press(x,y+.879,b,mode)
     }
     action(x,y,-1.173,1.88,mode+' · 观察细节',()=>look(i,mode,x,1.612,-.791,x,1.436,b,'近看'))
   }
   if(art)painting(-x,y+.685,-5.338,5.828,2.244,i+1);
   else if(mode==='织坊'||mode==='暗房'||mode==='阅览')shelving(-x,y,-5.731,4.745,3,mode==='阅览'?'书架':'陶坊',i);
   else if(mode==='茶室'||mode==='客房'||mode==='花房')painting(-x,y+.625,-5.493,4.974,2.202,k+i);
   else pendantArt(-x,y,-4.737,i);
   bench(-x,y,-1.88,4.145,accent);
   table(-x,y,3.897,2.688,.937,.803);
   // Window table settings share the active floor's atelier meshes.
   if(i%2)planter(x,y,4.252,3.893,1.02);
   else bench(x,y,4.257,4.38,mat,-1);
   action(-x,y,.335,1.629,'江畔沙发 · 休息',()=>look(i,mode+' · 临窗',-x,1.282,-1.616,-x,1.164,15,'休息'));
   for(let j=0;j<4;j++){
     const u=-x-1.116+j*.744;
     f.panel(u,y+rise-.911,-1.549,.053,1.114,.054,dark,metal);
     f.panel(u,y+rise-1.529,-1.549,.361,.166,.427,j%2?mint:lemon,lit)
   }
   box(-x,-1.549,2.616,.456,y+rise-1.622,y+rise-.34,'light')
 }
 function pages(i){
   const texts=[
    ['榕荫','在骑楼下，雨总要慢半拍。先是檐口响起来，再是茶客把椅子往里挪一点。最后才轮到我掌心的那一滴。'],
    ['航迹','船过北岸时，两道白浪像摊开的书页。等我翻到下一章，水又合上了。'],
    ['对岸','对岸那盏灯亮得最早。熄灯前，它在江上留了一条金色的窄路。']
   ];
   function open(j){
     Trips.pick('澜江札记 · '+texts[j][0],texts[j][1],[
       ['翻页',(j+1)+' / 3',()=>open((j+1)%3)],
       ['去窗边读','拖动视角看江面',()=>look(i,'澜江札记',0,1.552,3.61,0,1.55,13,'休息')]
     ])
   }
   open((k+i)%3)
 }
 function look(i,label,x,h,z,u,H,v,mode){
   const pos=at(x,levels[i]+h,z),target=at(u,levels[i]+H,v);
   const view=[mode==='远眺'?37:61,mode==='远眺'?16:37,72];
   let j=0;
   const q={kind:'rest9',title:title+' · '+label,buttons:[
     ['KeyQ',()=>['拉近','广角','原景'][j],()=>{j=(j+1)%3}],
     ['Space','留影',()=>Trips.snapshot(title+' · '+label)],
     ['KeyE','返回',()=>Trips.leave(true)]
   ]};
   q.tick=()=>Trips.status((i+1)+'F　'+label,mode+' · 拖动环顾，按 Q 切换焦段');
   q.lens=()=>Trips.camera(pos.x,pos.y,pos.z,atan2(target.x-pos.x,pos.z-target.z)+q.pan,
      atan2(target.y-pos.y,hypot(target.x-pos.x,target.z-pos.z))+q.tilt,view[j]);
   Trips.begin(q)
 }
 // A single 3-D workshop monitor per shop. The texture is drawn only on
 // entry, a button press or a visible timing change. No extra frame loop.
 let monitor;
 function instrument(x,y){
   block(f,x,y+1.088,-.456,3.561,2.114,.203,dark,metal,'monitor');
   f.panel(x,y+2.145,-.342,3.449,1.969,.048,bronze,metal);
   monitor=R8.canvasTexture(512,288,()=>{},title+' · 操作台');
   monitor.generateMipmaps=false;monitor.minFilter=T.LinearFilter;
   R8.printOn(group,monitor,x,y+2.151,-.311,3.332,1.874);
   paint(.44,0,0,[],true)
 }
 const kind=k+(east?6:0),puzzle=[1,4,6,7,9].includes(kind),lens=kind===10||kind===11;
 const stamps=['炉温','书印','陶轮','白兰','经纬','焙茶','版色','衣样','星灯','桥心','快门','远镜'];
 const linked=kind===4||kind===9?2:1;
 const hint=kind===7?'按次序裁剪  2 → 4 → 1 → 3':linked===2?'切换这一格和对面的格，点亮四格':'切换这一格和右邻格，点亮四格';
 const palette=['#f0aa68','#7aced7','#da7080','#f7eab4'];
 function paint(pos,j,hits,values,idle=false,complete=false){
   const c=monitor.image.getContext('2d');
   const text=(line,x,y,size,color='#fff3d6')=>{c.font='600 '+size+'px "PingFang SC",sans-serif';c.fillStyle=color;c.fillText(line,x,y)};
   const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
   const dot=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()};
   const poly=(points,color)=>{c.beginPath();for(let p of points)c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill()};
   rect(0,0,512,288,east?'#112c3d':'#3c2a24');
   text(title,24,36,20);text(stamps[kind]+'   /   '+(idle?'WORKSHOP':complete?'完成':(j+1)+' / 4'),342,36,17);
   for(let i=0;i<4;i++)rect(24+i*117,52,109,3,i<j?'#ffe5a1':'#918677');
   const col=palette[(k+1)%4];
   if(puzzle){
     for(let i=0;i<4;i++){
       const x=51+i*111,tint=palette[(i+k)%4],on=values[i]===1;
       rect(x,82,81,132,on?tint:'#607576');
       if(kind===9){
         const p=on?0:21;
         rect(x+12,125+p,58,89-p,'#183144');rect(x-16,114+p,113,14,'#f9d39d');
         for(let d=-1;d<=1;d++)poly([[x+41,86+p],[x+41+37*d,116+p],[x+39,90+p]],'#fef4ce')
       }else if(kind===7){
         poly([[x+34,99],[x+46,99],[x+50,131],[x+73,185],[x+8,185],[x+31,131]],'#faf1d4');
         rect(x+30,129,21,5,tint)
       }else if(kind===4){
         for(let q=0;q<8;q++)for(let r=0;r<5;r++)if((q+r)%2)rect(x+7+14*r,91+q*14,12,11,'#443743')
       }else{
         dot(x+41,121,22,'#ffd694');poly([[x+3,175],[x+39,136],[x+78,183],[x+78,199],[x+3,199]],'#294952');
         text(kind===1?'印':'版',x+30,132,23,'#382832')
       }
       if(i===j&&!complete)rect(x-3,222,87,4,'#fff2c4');
       text(''+(i+1),x+34,72,15)
     }
   }else{
     rect(26,72,460,141,east?'#315b73':'#684537');
     if(kind===0){
       for(let i=0;i<3;i++){
         dot(138+121*i,146,43,'#a66739');dot(138+121*i,141,40,'#f6bc72');
         for(let l=-1;l<=1;l++)rect(131+121*i+l*18,111,9,38,'#ffda91')
       }
     }else if(kind===2){
       for(let i=0;i<34;i++){let d=37+31*sin(i*.14)+29*pos*cos(.24*i);rect(256-d,86+3.33*i,d*2,3.74,i%4?col:'#efd7ac')}
     }else if(kind===3||kind===5){
       for(let i=0;i<14;i++){
         const a=i*2.4,x=256+sin(a)*144,y=129+cos(a)*33;
         poly([[255,208],[x,y],[263,208]],'#94b97a');
         for(let l=0;l<6;l++)dot(x+10*cos(l),y+10*sin(l),8,kind===3?'#f9e7c1':'#9ec586');
         dot(x,y,6,'#dca560')
       }
     }else if(lens){
       dot(364,129,32,'#ffc17a');
       for(let n=0;n<2;n++)for(let i=0;i<21;i++){
         const x=27+i*21.71,h=17+62*hash(i,k+n);
         rect(x,197-h*(1-n*.35),22,h*(1-n*.35),n?'#122933':'#204356')
       }
       rect(26,196,460,17,'#568797');
       c.strokeStyle='#ffe2a5';c.lineWidth=3;c.strokeRect(26+342*pos,92,118,102)
     }else{
       for(let i=0;i<30;i++){
         let h=23+77*(.5+.5*cos(.54*i+pos*6.1));
         rect(49+i*14,194-h,9,h,palette[(i+k)%4])
       }
     }
     rect(38,227,436,10,'#7e8483');
     rect(38+436*(target(j)-.112),222,98,20,'#86d6bb');
     rect(34+436*pos,217,8,29,'#ffefd1')
   }
   text(complete?'作品完成 · '+hits+' / 4':idle?task:puzzle?hint:'白针进入绿区时按下确认',26,272,18);
   monitor.needsUpdate=true
 }
 function target(j){return [.25,.704,.43,.818][(j+k)%4]}
 function challenge(){
   let j=0,hits=0,done=false,cursor=0,stamp=-1,last=-2,marks=[0,0,0,0];
   const values=()=>puzzle?cursor:j;
   function update(){
     paint(pos(),values(),hits,marks,false,done);
     Trips.status(task+'　'+hits+' / 4',done?'空格留影 · Q 重来 · E 返回':puzzle?hint:s.misses?'偏离绿区，等指针回来再确认。':'指针在绿色内时确认。Q 可重试。',hits/4)
   }
   function reset(){
     hits=j=cursor=0;done=false;marks=[0,0,0,0];stamp=-1;last=-2;s.misses=0;update()
   }
   function select(i){
     if(done)return;
     cursor=i;
     if(kind===7){
       if(i===[1,3,0,2][hits])marks[i]=1;
       else marks.fill(0)
     }else{
       marks[i]^=1;marks[(i+linked)%4]^=1
     }
     hits=marks.reduce((a,b)=>a+b,0);done=hits===4;update()
   }
   function pos(){return .5+.489*sin(s.t*(1.79+k*.113+j*.14)+.84*j)}
   function tap(){
     if(done){Trips.snapshot(title+' · '+task);return}
     if(s.t-last<.317)return;last=s.t;
     if(abs(pos()-target(j))<.112){s.misses=0;hits++;done=hits===4;if(!done)j++}
     else s.misses++;
     update()
   }
   const s={kind:'rest9',title,misses:0,spin:()=>{},buttons:[
      ...(puzzle?[0,1,2,3].map(i=>['Digit'+(i+1),stamps[kind]+(i+1),()=>select(i)]):[]),
      ['Space',()=>done?'留影':puzzle?'预览留影':'确认',puzzle?()=>Trips.snapshot(title+' · '+task):tap,'main'],
      ['KeyQ','重来',reset],['KeyE','离开',()=>Trips.leave(true)]
   ]};
   s.enter=reset;
   s.tick=()=>{if(!puzzle&&!done&&Math.floor(s.t*24)!==stamp){stamp=Math.floor(s.t*24);update()}};
   s.lens=()=>{
     const aspect=innerWidth/innerHeight;
     const d=aspect<1?min(5.05,2.037/aspect):max(2.244,3.769/aspect);
     Trips.gaze(at(6.53,2.18,d-.311),at(6.53,2.18,-.311),aspect<1?75:53)
   };
   s.free=()=>{if(!done)paint(.44,0,0,[],true)};
   Trips.begin(s)
 }
 for(let i=0;i<n;i++)floor(i);
 arcade();elevator();terrace();lobby();
 for(let i=1;i<n;i++)upper(i);
 const desc='澜江两岸 · '+(east?'潮峰艺廊':'岭西临江坊')+'。左侧挑选实物，右侧可'+task+'。乘梯到 '+(n+1)+'F 看江景。';
 return {title,desc,id,levels:worldLevels,localLevels:levels,landing:[0,stopZ],actions:acts,stands,ride,roof,doors:[[0,front]],titles}
}
