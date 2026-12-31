// 南岸 · 海风市街与汀兰里。Coordinates follow the tangent of each river lot.
function PearlD10(ctx){
 'use strict';
 const {lot,at,group,m,fine:f,far,box}=ctx;
 const {PI,cos,sin,abs,max,min,sqrt,floor,atan2,hypot}=Math,TAU=2*PI;
 const {brushed:alloy,oak,travertine:stone,plain,softGlass:clear,shadedGlass:glass,wool,luminous:lit,hash,lerp:L}=R8;
 const E=lot.group==='E',i=lot.index,K=i+(E?6:0),S=[-1,1];
 const [title,en,N,accent,left,right,aKeys,bKeys]=[
   ['鱼汛鲜行','CATCH   /   01',3,0x287071,'冰台鲜鱼','渔家小厨','fish salt oil shell','meal juice tea water'],
   ['初潮面包房','MORNING   LOAF',5,0x985e3e,'出炉工坊','果酱与乳品','bread bun cake loaf','jam berry milk coffee'],
   ['南埠菜市','SOUTH   MARKET',4,0x507454,'当季鲜市','粮油干货','berry flowers milk fish','oil salt tea bread'],
   ['青浪会所','TIDELINE   CLUB',6,0x36608b,'滨水装备','骑行小站','goggles sun sunscreen towel','kit socks water lens'],
   ['湾月咖啡','HALF   MOON',4,0x974939,'日晒手冲','西点和冷饮','coffee bun milk tea','juice cake berry loaf'],
   ['帆影小筑','SAIL   HOUSE',7,0x396167,'家常海味','家庭旅具','fish meal salt tea','towel soap kit water'],
   ['新兰花舍','PETAL   HOUSE',5,0x82566a,'晨花与香皂','暖居选物','flowers soap lamp tea','postcard shell towel jam'],
   ['沐光裁缝馆','LINEN   ATELIER',8,0x444d69,'度假衣舍','配饰与织物','orchid breeze grove','socks towel sun kit'],
   ['汀上茶居','STILL   TEA',6,0x536754,'乌龙茶席','茶点小盒','tea jam milk water','cake berry bun bread'],
   ['云泉浴舍','AQUA   RETREAT',10,0x446579,'浴室香氛','轻养小铺','soap towel tea lamp','water juice berry sunscreen'],
   ['夕照餐廊','LAST   LIGHT',7,0x985644,'江岸晚餐','甜品酒廊','meal fish tea bread','cake coffee juice berry'],
   ['鹭庭旅邸','HERON   HOTEL',11,0x384c64,'旅行影像','旅邸礼品','lens kit sun postcard','flowers shell lamp tea']
 ][K];
 const inn=E||i===5,ivory=0xe2dac6,clay=0xc0b19b,oakC=0x9c7653,dark=0x25374a,bronze=0xb7986b,brass=0xd2af70,blue=0x94b9de,glow=0xffdfac,silk=0xf1eadb;
 const W=lot.w*.5-1.35,F=lot.d*.5-4.12,B=-lot.d*.5+1.31,Z=lot.d*.5-.98;
 const H=E?5.74:5.46,level=Array.from({length:N},(_,j)=>j===0?0:j===1?H:H+4.27+(j-2)*(E?3.55:3.76));
 const top=level[N-1],liftZ=-1.76,wallZ=-3.5,wing=6.51,stops=level.map(h=>({...at(0,h,liftZ),yaw:PI-lot.a,pitch:-.052}));
 const enter=level.map((_,j)=>j),express=[0,1,N-1],actions=[],counters=[];
 const act=(x,y,z,r,label,fn)=>{actions.push([x,y,z,label]);ctx.action(x,y,z,r,label,fn)};
 const tile=(q,x,y,z,w,h,d,c,a=plain)=>q.panel(x,y+h/2,z,w,h,d,c,a);
 function solid(q,x,y,z,w,h,d,c,a=stone,k='wall'){
    tile(q,x,y,z,w,h,d,c,a);box(x,z,w,d,y,y+h,k)
 }
 const V=([x,z],h)=>[x,h,z],mix=(a,b,k)=>[L(a[0],b[0],k),L(a[1],b[1],k)];
 const run=(p,fn)=>{for(let j=0;j<p.length;j++)fn(p[j],p[(j+1)%p.length],j)};
 const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
 const face=(q,a,b,l,h,c,mat=plain)=>q.face(V(a,l),V(b,l),V(b,h),V(a,h),c,mat);
 const strip=(q,p,l,h,c,mat)=>run(p,(a,b)=>face(q,a,b,l,h,c,mat));
 function wall(a,b,bottom,height,wide=.116,k='wall'){
   box((a[0]+b[0])/2,(a[1]+b[1])/2,dist(a,b)+.013,wide,bottom,bottom+height,k,atan2(a[1]-b[1],b[0]-a[0]))
 }
 function line(q,a,b,y,w,h,c,mat=alloy){
   q.panel((a[0]+b[0])/2,y,(a[1]+b[1])/2,dist(a,b)+.006,h,w,c,mat,0,[0,atan2(a[1]-b[1],b[0]-a[0]),0])
 }
 function ring(x,z,u,v,n=16){return Array.from({length:n},(_,j)=>[x+u*cos(j*TAU/n),z+v*sin(j*TAU/n)])}
 function rounded(x,z,w,d,r,n=3){
   const p=[];for(let k=0;k<4;k++)for(let j=0;j<=n;j++){
     const a=(k+j/n)*PI*.5;
     p.push([x+(w*.5-r)*(k===1||k===2?-1:1)+r*cos(a),z+(d*.5-r)*(k>=2?-1:1)+r*sin(a)])
   }return p
 }
 function cap(q,p,y,c,mat){
   for(let j=0,n=p.length;j<n/2-1;j++)q.face(V(p[j],y),V(p[n-j-1],y),V(p[n-j-2],y),V(p[j+1],y),c,mat)
 }
 function pad(q,x,y,z,w,h,d,r,c,mat){
   const p=rounded(x,z,w,d,r);strip(q,p,y,y+h,c,mat);cap(q,p,y+h,c,mat);cap(q,p,y,c,mat)
 }
 const plaque=(x,y,z,a,b,w,color='#253449')=>R8.plaque(group,x,y,z,a,b,w,0,{bg:color,rim:'#c8a878',ink:'#fff4da'});
 function view(label,x,y,z,yaw,pitch,scope=false){
   let zoom=1;
   const s={kind:'rest9',title:label,pad:true,buttons:[
     ['KeyE','起身',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(title+' · '+label)]]};
   if(scope)s.buttons.push(['KeyQ',()=>zoom+'×',()=>{zoom=zoom===3?1:zoom+1}]);
   s.tick=(dt,j)=>{
     s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-1.115,1.115);
     Trips.status(label,(scope?'Q 变焦 · ':'')+'环顾江景 · 空格拍照 · E 返回')
   };
   s.lens=()=>{
     const h=yaw-s.pan,t=clamp(pitch+s.tilt,-1.37,1.37);
     Trips.gaze(at(x,y,z),at(x+sin(h)*cos(t),y+sin(t),z+cos(h)*cos(t)),64/zoom)
   };Trips.begin(s)
 }
 function pane(a,b,y,h,step=1.83){
   wall(a,b,y,h,.141,'glass');
   face(m,a,b,y,y+.36,clay,stone);
   face(m,a,b,y+.36,y+h-.3,blue,glass);
   face(m,a,b,y+h-.3,y+h,ivory,stone);
   const n=Math.ceil(dist(a,b)/step);
   for(let j=0;j<n;j++){
     const u=mix(a,b,j/n),v=mix(a,b,(j+.047)/n);
     face(m,u,v,y,y+h,dark,alloy);
     line(f,u,v,y+h*.5,.165,h,bronze)
   }
   line(f,a,b,y+.4,.17,.061,brass);
   line(f,a,b,y+h-.636,.162,.058,bronze)
 }
 function rail(a,b,y){
   wall(a,b,y,1.46,.125,'rail');
   face(m,a,b,y,y+.151,bronze,alloy);face(m,a,b,y+.15,y+1.121,blue,clear);
   face(m,a,b,y+1.109,y+1.17,dark,oak);
   line(f,a,b,y+1.165,.099,.061,brass);
   const n=Math.ceil(dist(a,b)/1.719);
   for(let j=0;j<n;j++)face(f,mix(a,b,j/n),mix(a,b,(j+.039)/n),y,y+1.11,bronze,alloy)
 }
 // The two public interiors have a continuous central aisle and framed
 // windows. The gallery opens directly onto a full-width river balcony.
 function room(y,w,front,back,h){
   for(let s of S){
     pane([2.146*s,front],[w*s,front],y,h);
     solid(m,s*2.246,y,front,.22,h,.34,bronze,alloy);
     // Brass-framed solid returns anchor the shop windows. Woven
     // shutters span only the end bays and leave the entry unbroken.
     const edge=s*(w-1.441);
     solid(m,edge,y,front+.067,2.204,h,.273,E?clay:accent,E?stone:oak,'screen');
     for(let k=0;k<12;k++){
       const u=edge+s*(k-5.5)*.169;
       face(m,[u,front+.214],[u+s*.124,front+.349],y+.224,y+h-.234,k%4?oakC:bronze,oak)
     }
     const x0=2.612*s,x1=(w-2.486)*s;
     const count=E?11:i===2?9:7;
     for(let j=0;j<count;j++){
       const t=y+h-.324-j*.106;
       const zz=front+.152;
       f.face([x0,t,zz],[x1,t,zz],[x1,t-.073,zz+.137],[x0,t-.073,zz+.137],j===count-1?brass:E?oakC:ivory,oak)
     }
     wall([x0,front+.209],[x1,front+.209],y+h-.324-count*.106,count*.106+.014,.176,'shade');
     const xs=s*w;
     for(let n=0;n<4;n++){
       const l=L(front,back,n/4),r=L(front,back,(n+1)/4);
       if(n===1||n===3)solid(m,xs,y,(l+r)/2,.32,h,l-r,ivory);
       else pane([xs,l],[xs,r],y,h)
     }
     solid(m,s*(w+2.136)/2,y,back,w-2.13,h,.265,clay);
     for(let k=0;k<10;k++){
       const x=s*(2.381+.227*k);
       tile(f,x,y+.21,back+.201,.088,h-.39,.155,k%3?oakC:accent,oak)
     }
     for(let p of [2.211,w-.15]){
       tile(f,s*p,y+.193,front+.18,.034,h-.47,.021,glow,lit)
     }
   }
   solid(m,0,y+3.281,front,4.3,h-3.281,.344,dark,alloy,'lintel');
   solid(m,0,y,back,4.289,h,.29,accent,alloy);
   for(let s of S)for(let k=0;k<5;k++){
     const x=s*(1.22+k*2.363);
     tile(f,x,y+h-.087,(front+back)/2,.061,.087,front-back-.7,oakC,oak);
     if(k%2===0)tile(f,x,y+h-.11,(front+back)/2,.033,.023,front-back-.91,glow,lit)
   }
   for(let j=-7;j<=7;j++)tile(f,j*1.695,y+.016,(front+back)*.5,.016,.005,front-back,dark,alloy);
   for(let k=1;k<9;k++)tile(f,0,y+.017,L(front,back,k/9),w*2-.38,.005,.017,bronze,alloy);
   for(let s of S)tile(f,s*1.721,y+.021,(front-2.81)*.5,.049,.005,front+2.81,brass,alloy)
 }
 const names=PearlRooms104.names(lot,N,inn);
 const envelopes=[];
 function ride(j,k){
    return Lift10.ride({id:lot.id+'_view',title,from:j+1,to:k+1,stops,labels:names.map((v,i)=>(i+1)+'F '+v),depth:1.74,half:1.087,slack:1.047,clearance:wallZ-B+.82})
 }
 function allFloors(j){
    return Trips.pick(title+' · 全部楼层','当前 '+(j+1)+'F　·　按 E 加快行程',enter.map(k=>[
      (k+1)+'F　'+names[k],k===j?'当前层':'乘梯前往',()=>ride(j,k),k===j
    ]))
 }
 function lift(){
   solid(m,0,0,wallZ-2.093,4.047,top+3.279,4.186,dark,alloy,'lift');
   for(let j of enter){
     const y=level[j];
     for(let s of S){
       tile(m,s*.543,y+.032,wallZ+.062,1.065,2.522,.122,0xb59c7b,alloy);
       tile(m,s*1.155,y,wallZ+.105,.154,2.682,.209,bronze,alloy);
       tile(m,s*1.222,y+.021,wallZ+.222,.028,2.573,.019,glow,lit);
       for(let n=0;n<6;n++)tile(f,s*(1.311+.122*n),y,wallZ+.065,.063,3.112,.146,oakC,oak);
       tile(f,s*1.48,y+1.07,wallZ+.188,.194,.434,.082,dark,alloy);
       tile(f,s*1.48,y+1.316,wallZ+.243,.113,.064,.021,glow,lit)
     }
     tile(m,0,y+2.557,wallZ+.103,2.476,.168,.204,brass,alloy);
     // The original central call still exposes exactly three shortcuts. The
     // brass panel to its right calls this same car with all stops enabled.
     if(express.includes(j))for(let k=0;k<N;k++)tile(f,(k-(N-1)*.5)*.149,y+2.875,wallZ+.073,.113,.082,.089,k===j?glow:bronze,k===j?lit:alloy);
     tile(f,1.617,y+.942,wallZ+.262,.616,1.096,.094,dark,alloy);
     for(let k=0;k<N;k++){
       let u=1.454+k%3*.16,h=y+1.13+floor(k/3)*.154;
       f.pole([u,h,wallZ+.303],[u,h,wallZ+.333],.053,k===j?glow:brass,k===j?lit:alloy,10)
     }
     plaque(1.619,y+1.887,wallZ+.319,'全部楼层','ALL   FLOORS',.596);
     act(0,y,liftZ,2.194,'观景梯 · '+(j+1)+'F'+(express.includes(j)?' 快捷三站　右侧选全层':''),()=>{
       if(!express.includes(j))return allFloors(j);
       return Trips.pick(title+' · 观景梯','当前 '+(j+1)+'F · 右移至黄铜面板可选择全部楼层',express.map(k=>[
          (k+1)+'F　'+names[k],k===j?'当前层':'乘梯前往',()=>ride(j,k),k===j
       ]))
     });
     act(1.48,y,liftZ,1.536,'观景梯 · 全部楼层（'+N+' 站）',()=>allFloors(j))
   }
   plaque(0,3.475,wallZ+.079,'观景梯   /   '+N+' F','R I V E R    L I F T',2.343)
 }
 // Each floor plan is sampled on the same transverse axis. Both the
 // renderer and the collision mesh use these exact points, including setbacks.
 function section(j,u,inset=0){
   const t=max(0,(j-2)/(N-2)),q=abs(u),taper=[0,2.625,1.34,2.94,.85,3.842,2.521,1.845,3.19,3.179,2.82,3.17][K];
   const side=[0,-.23,0,.55,0,-.45,.26,.52,0,-.43,-.27,.302][K];
   const x=(W+.44-t*taper-inset)*u+t*taper*side;
   const depths=[
     1.17*cos(PI*u*2)-1.69*q**6,                 // fish hall: three vaulted bays
     1.01*sin(PI*(u+t))-.97*q**4,                // bakery: alternating cornice
     .383*cos(4*PI*u)-.971*q**6,                 // market: sawtooth glass
     1.41*u-1.324*q**6-.868*t,                   // tapered marina
     1.347-2.8*u*u,                              // convex coffee crescent
     1.567*abs(u+.14)-2.398*q**8-1.261*t,        // wings of a sail
     1.279*cos(PI*u*1.563)-1.48*q**8,            // fluted orchid
     .796*sin(4*PI*u+j*.87)-1.193*q**6,          // rippling linen
     .238-1.717*max(0,(q-.57)/.43)-1.298*t,      // quiet stepped eaves
     1.287*sin(PI*u+2.72*t)-1.546*q**8,          // sliding spa decks
     1.348*(1-q)-1.257*q-.642*t,                 // prow of the restaurant
     1.353*cos(PI*u)-1.181*q**6+.586*u           // elliptical retreat
   ];
   const front=Z-1.37+depths[K]-inset,back=B-.253+.836*q**7+inset;
   return j===1?[[x,Z+.164+.227*cos(PI*u*2)],[x,B-.272]]:[[x,front],[x,back]]
 }
 function envelope(j){
   const y=level[j],low=level[j-1],count=16,roof=j===N-1;
   const slab=ctx.skin(.341),occupied=j>2;
   // The floor and ceiling retreat independently. Keep both bottom and
   // head tracks on the actual slab, including the concave wave at E2.
   const profile=n=>Array.from({length:17},(_,k)=>section(n,k/8-1));
   const topEdge=profile(j),footEdge=occupied?profile(j-1):null;
   function depth(p,x,k){
      const a=p[0][0][0],b=p[16][0][0],t=clamp((x-a)*16/(b-a),0,16),i=min(15,floor(t));
      return L(p[i][k][1],p[i+1][k][1],t-i)
   }
   const track=[];
   if(occupied)envelopes[j-1]=track;
   let prev=null,wallPrev=null;
   function side(a,b){
     face(m,a,b,y-.34,y,E?ivory:clay,stone);
     face(f,a,b,y-.315,y-.278,glow,lit);
     if(roof||j===1)rail(a,b,y);
     if(!roof&&j>1)wall(a,b,y-.326,.325,.048,'edge');
     if(j===1)wall(a,b,y-.352,.351,.037,'edge')
   }
   function upper(a,b,k,front){
     let cap=y-.34,win=low+.938,end=cap-.499;
     face(m,a,b,low,win,ivory,stone);face(m,a,b,end,cap,clay,stone);
     const solidBay=!front&&(k+K)%3===0||front&&(k+j+K)%(E?5:6)===1;
     wall(a,b,low,cap-low,.139,solidBay?'wall':'glass');
     if(solidBay)face(m,a,b,win,end,accent,oak);
     else line(m,a,b,(win+end)*.5,.025,end-win,0xa1c9d5,PearlRooms104.glazing);
     if(!solidBay){
        line(f,a,b,win+.016,.178,.073,bronze);
        line(f,a,b,end-.027,.154,.061,bronze);
        line(f,mix(a,b,.05),mix(a,b,.09),(win+end)/2,.187,end-win,dark)
     }
     const col=(u,v,c,h=cap,l=low)=>line(m,mix(a,b,u),mix(a,b,v),(l+h)*.5,.108,h-l-.005,c,stone);
     col(0,.118,ivory);
     if(!solidBay){
       col(.604,.633,bronze,end,win);
       if((k+2*j+K)%4===0)line(m,mix(a,b,.119),mix(a,b,.6),end-.091,.057,.032,glow,lit)
     }
     if(front){
       const screen=(k+j+K)%(E?4:6)===0;
       for(let n=0;n<(screen?7:1);n++){
         const v=screen?.078+.128*n:.06,A=mix(a,b,v),D=[A[0]+.062,A[1]+(E?.377:.219)];
         face(m,A,D,low,cap,screen?oakC:clay,screen?oak:stone);
         face(f,D,[D[0]+.048,D[1]],low,cap,bronze,alloy);
         if(!n)wall(A,D,low,cap-low,.078,'fin');
         if(screen&&n===6)wall(A,D,low,cap-low,.078,'fin')
       }
       if(!E||K===10){
         const aa=[a[0],a[1]+.627],bb=[b[0],b[1]+.627];
         face(m,aa,bb,low+.197,low+.929,blue,glass);
         face(m,aa,bb,low+.907,low+.978,bronze,alloy);
         wall(aa,bb,low,1.014,.074,'rail')
       }
     }
   }
   for(let k=0;k<=count;k++){
     let u=k/8-1,P=section(j,u),R=section(j,u,.814);
     if(occupied){
       const x=R[0][0];
       R[0][1]=min(depth(topEdge,x,0),depth(footEdge,x,0))-.836;
       R[1][1]=max(depth(topEdge,x,1),depth(footEdge,x,1))+.814;
       track.push(R)
     }
     if(prev){
       const corners=[prev[0],P[0],P[1],prev[1]];
       const vertices=h=>corners.map(p=>V(p,h));
       slab(...vertices(y));
       m.face(...vertices(y),roof?clay:ivory,stone);
       m.face(...vertices(y-.34),E?0xc2ae92:0xa48a72,oak);
       side(prev[0],P[0]);side(P[1],prev[1]);
       if(occupied){
         upper(wallPrev[0],R[0],k,true);upper(R[1],wallPrev[1],k,false)
       }
     }
     if(k===0||k===count){
       side(P[0],P[1]);
       if(occupied)for(let n=0;n<7;n++)upper(mix(...R,n/7),mix(...R,(n+1)/7),n,false)
     }
     prev=P;wallPrev=R;
   }
   let last;
   for(let n=0;n<=8;n++){
     let P=section(j,n*.25-1);
     function skin(a,b){
       face(far,a,b,low,y-.65,j<3?0x738996:0x476384,plain);
       face(far,a,b,y-.65,y,ivory,plain)
     }
     if(n===0||n===8)skin(...P);
     if(n){
       skin(last[0],P[0]);skin(P[1],last[1]);
       if(roof)far.face(V(last[0],y),V(P[0],y),V(P[1],y),V(last[1],y),clay,plain)
     }last=P
   }
 }
 // Carved arcade. Each bay has a soffit, an archivolt, and a textile
 // valance or a bronze eyebrow, depending on the waterfront address.
 function arcade(){
   const bays=[5,5,7,5,5,7,5,7,5,5,5,7][K],span=W*2/bays,zz=Z-.929;
   const high=H-.351,spring=[2.942,3.171,3.155,3.671,3.053,3.337,3.13,3.816,3.482,3.23,3.581,3.123][K];
   for(let k=0;k<=bays;k++){
     const x=-W+k*span,r=E?.315:.27;
     box(x,zz,r*2+.036,.811,0,high,'pier');
     if(E){
       solid(m,x,0,zz,.432,high,.728,ivory);
       for(let d of S)tile(f,x+d*.208,.087,zz+.353,.092,spring,.068,bronze,alloy)
     }else m.disc(x,high*.5,zz,r,high,ivory,stone,12);
     for(let [h,w,d,c] of [[.127,.421,.254,clay],[.275,.403,.047,brass],[spring-.154,.393,.109,clay],[spring-.071,.361,.052,bronze]])f.disc(x,h,zz,w,d,c,c===clay?stone:alloy,12);
     if(k===bays)continue;
     const mid=x+span/2,R=span/2-.243,center=k===floor(bays/2);
     const curve=t=>{
       const u=abs(t);
       return spring+(high-spring-.22)*(center?.98:.86)*[sqrt(max(0,1-t*t)),1-u**1.53,(1-u**4)**.46,1-u**2,sqrt(max(0,1-u**2.43)),1-u**1.25][(i+(E?2:0))%6]
     };
     const arch=(t,s,h=0)=>[mid+R*t,curve(t)+h,zz+s];
     for(let j=0;j<16;j++){
       let a=j/8-1,b=(j+1)/8-1;
       const A=arch(a,.331),D=arch(b,.331);
       for(let s of [-.331,.331])m.face(arch(a,s),arch(b,s),[D[0],high,zz+s],[A[0],high,zz+s],ivory,stone);
       m.face(A,D,arch(b,-.331),arch(a,-.331),oakC,oak);
       m.face(arch(a,.342),arch(b,.342),arch(b,.342,.123),arch(a,.342,.123),bronze,alloy);
       f.pole(arch(a,.281,-.017),arch(b,.281,-.017),.023,glow,lit,4);
       box((A[0]+D[0])/2,zz,D[0]-A[0],.662,min(A[1],D[1]),high,'arch')
     }
     for(let s of S)solid(m,mid+s*(R+.123),spring,zz,.249,high-spring,.655,ivory);
     if(center){
       const z=zz+.449,w=min(4.401,span-.451);
       solid(m,mid,high-.819,z,w,.873,.227,dark,alloy,'sign');
       tile(m,mid,high-.857,z,w+.084,.048,.254,brass,alloy);
       plaque(0,high-.386,z+.126,title,en,min(3.32,w-.121));
       continue
     }
     const front=zz+1.074,wide=span-.685;
     if(!E||K===8||K===10){
       const skirt=ctx.skin(.085);
       for(let n=0;n<12;n++){
         const l=mid+wide*(n/12-.5),r=l+wide/12;
         const p=(x,t)=>[x,spring+.474-.591*t-.115*sin(PI*t),zz+.344+.729*t];
         const tint=n%3||K===5?accent:silk;
         for(let j=0;j<3;j++){
           const a=j/3,b=(j+1)/3,quad=[p(l,a),p(r,a),p(r,b),p(l,b)];
           m.face(...quad,tint,wool);skirt(...quad)
         }
         const edge=(x,t)=>[x,spring-.179-.116*sin(t*PI),front];
         for(let j=0;j<4;j++){
           const a=j/4,b=(j+1)/4,A=L(l,r,a),D=L(l,r,b);
           f.face(p(A,1),p(D,1),edge(D,b),edge(A,a),tint,wool)
         }
       }
       box(mid,front,wide,.064,spring-.306,spring-.106,'awning');
       face(far,[mid-wide*.5,front],[mid+wide*.5,front],spring-.25,spring+.45,accent,plain)
     }else{
       for(let s of S){
         const X=mid+s*wide*.303;
         m.pole([X,high-.03,zz-.354],[X,2.97,zz-.354],.031,brass,alloy,5);
         for(let j=0;j<3;j++)f.disc(X,2.867+j*.139,zz-.354,.198-.031*j,.132,j===1?bronze:glow,j===1?alloy:lit,12)
       }
     }
   }
   for(let s of S){
     for(let j=0;j<6;j++)tile(f,s*(2.62+j*1.723),.017,(zz+F)*.5,.028,.009,zz-F+.69,brass,alloy);
     for(let j=0;j<4;j++)tile(m,s*1.987,.013,F+.423*j,.112,.014,.316,accent,stone)
   }
 }
 // Finishes, furniture and individual shop fittings.
 function fern(x,y,z,r=.577,scale=1,flower=false){
   f.disc(x,y+.326,z,r,.651,clay,stone,12);
   strip(f,ring(x,z,r+.015,r+.015),y+.516,y+.583,bronze,alloy);
   cap(f,ring(x,z,r*.933,r*.933),y+.661,0x4e433a,plain);
   box(x,z,r*1.937,r*1.937,y,y+.78,'planter');
   for(let n=0;n<14;n++){
     let b=2.4*n+x,ct=cos(b),st=sin(b),height=scale*(.88+.75*hash(n,K)),reach=(n/14+.29)*r*1.272;
     const p=(t,d)=>{
       const w=d*.186*sin(t*PI)**.755,R=reach*t;
       return [x+R*ct+w*st,y+.64+height*t*(1.539-.516*t)-reach*.78*t*t-abs(w)*.42,z+R*st-w*ct]
     };
     for(let j=0;j<4;j++)for(let s of S){
       const a=j/4,t=(j+1)/4;
       f.face(p(a,0),p(t,0),p(t,s),p(a,s),[0x466740,0x798e55,0x345849,0x8c9d57,0x63854d][(n+2+s)%5],plain)
     }
     if(flower&&n<7){
       let pt=p(.782,0);
       for(let k=0;k<5;k++){
         const q=t=>[pt[0]+.137*cos(t),pt[1]+.129,pt[2]+.137*sin(t)];
         f.face(pt,q(k*1.257),q((k+.53)*1.257),q((k+1)*1.257),n%2?0xebaa94:silk,wool)
       }
     }
   }
 }
 function lamp(x,y,z,h){
   f.disc(x,y-h*.5,z,.017,h,bronze,alloy,5);
   for(let j=0;j<3;j++){
     let r=.133+.048*j;
     strip(f,ring(x,z,r,r,12),y-h+j*.142,y-h+.137+j*.142,j===1?glow:bronze,j===1?lit:alloy)
   }
   cap(f,ring(x,z,.131,.131,12),y-h,glow,lit)
 }
 function tea(x,y,z,s=1){
   f.disc(x,y+.408,z,.091,.791,bronze,alloy,10);
   f.disc(x,y+.066,z,.322,.092,dark,alloy,14);
   f.disc(x,y+.792,z,.687,.101,ivory,stone,24);
   strip(f,ring(x,z,.692,.692,24),y+.736,y+.763,brass,alloy);
   for(let k of S){
     const u=x+k*1.067;
     f.disc(u,y+.236,z,.088,.443,bronze,alloy,8);
     f.disc(u,y+.466,z,.399,.171,accent,wool,14);
     const p=t=>[u+.389*k*cos(t),z+.397*sin(t)];
     for(let j=-6;j<6;j++){
       const a=p(j*.23),b=p((j+1)*.23);
       face(f,a,b,y+.465,y+.998,accent,wool);face(f,a,b,y+.998,y+1.027,brass,alloy)
     }
     f.disc(x+.362*k,y+.858,z,.169,.027,silk,stone,12);
     f.disc(x+.362*k,y+.933,z,.098,.122,ivory,plain,12);
     cap(f,ring(x+.362*k,z,.084,.084,12),y+.996,0x613e2e,plain)
   }
   box(x,z,3.016,1.41,y,y+1.016,'seat');
   act(x,y,z+1.369*s,1.391,'江畔茶桌 · 入座',()=>view('茶桌',x-1.06,y+1.381,z,1.096,-.201))
 }
 function sofa(x,y,z,name){
   pad(f,x,y,z,3.52,.332,1.071,.271,oakC,oak);
   pad(f,x,y+.321,z,3.541,.219,1.091,.266,accent,wool);
   pad(f,x,y+.524,z-.378,3.511,.482,.296,.122,accent,wool);
   for(let k of S){
     pad(f,x+1.59*k,y+.396,z,.274,.392,.962,.114,accent,wool);
     pad(f,x+1.017*k,y+.526,z-.101,.667,.513,.285,.121,silk,wool)
   }
   box(x,z,3.574,1.097,y,y+1.013,'seat');
   act(x,y,z+1.326,1.423,name+' · 休息',()=>view(name,x,y+1.32,z+.096,0,-.138))
 }
 function sale(x,y,z,label,keys,sign=1){
   const goods=keys.split(' '),wide=goods.length===4?4.741:4.162,h=sign>0?1.014:.83;
   const base=sign>0?accent:bronze;
   pad(f,x,y,z,wide,h-.077,1.243,.291,base,E?oak:stone);
   strip(f,rounded(x,z,wide+.022,1.26,.29),y+.129,y+.177,glow,lit);
   for(let n=-11;n<=11;n++){
      const u=x+n*.155;
      face(f,[u-.023,z+sign*.635],[u+.023,z+sign*.648],y+.246,y+h-.156,bronze,alloy)
   }
   pad(f,x,y+h-.079,z,wide+.077,.079,1.301,.314,ivory,stone);
   box(x,z,wide+.078,1.304,y,y+h,'counter');
   const row=goods.map((key,j)=>({key,x:(j-(goods.length-1)/2)*(goods.length===4?.989:1.223),z:-.037,y:h,scale:sign<0?.893:.966}));
   const cb=ctx.counter(label,x,y,z,sign>0?0:PI,row);
   counters.push({x,y,z,label,sign,row});
   act(x,y,z+sign*1.722,1.958,label+' · 挑选',cb)
 }
 // South-bank stock uses the same game catalogue and till as the street
 // desks. Append only after the original counters and upper rooms so saved
 // rack references and window IDs do not change.
 const racks=[];
 function cabinet(x,y,z,side){
   const tint=side<0?accent:dark;
   const list=K===7&&side<0?'lamp shell soap postcard':side<0?aKeys:bKeys;
   const stock=list.split(' ');
   const height=[.948,1.778,2.579];
   const q=y===0?retail:balcony;
   solid(f,x,y,z,5.792,3.629,.163,tint,oak,'case');
   box(x,z+.386,5.641,.635,y,y+3.598,'case');
   tile(f,x,y,z+.336,5.611,.899,.633,oakC,oak);
   const goods=[];
   for(let j=0;j<4;j++){
      const u=x+(j-1.5)*1.371;
      tile(f,u,y+.114,z+.655,1.326,.693,.046,ivory,stone);
      tile(f,u,y+.661,z+.698,.311,.021,.051,brass,alloy);
      const shelf=j>>1,scale=.918;
      goods.push({key:stock[j],x:(j%2?1:-1)*1.371,z:0,y:height[shelf],shelf:shelf+1,scale,head:height[shelf+1]-.121,
        tagZ:.365/scale,tagY:-.089/scale,pack:false,detailRange:5.87})
   }
   for(let k of S){
      tile(f,x+k*2.779,y+.077,z+.344,.097,3.524,.704,bronze,alloy);
      tile(f,x+k*2.709,y+.944,z+.599,.029,2.561,.041,glow,lit)
   }
   for(let h of [...height,3.556]){
      tile(f,x,y+h-.093,z+.392,5.533,.093,.706,ivory,stone);
      tile(f,x,y+h-.123,z+.604,5.378,.028,.047,glow,lit);
      tile(f,x,y+h-.086,z+.749,5.519,.017,.021,brass,alloy)
   }
   // Tall handmade pieces on the valance, cookbooks and folded paper
   // between the two sample bays. No uprights in the rotating clearance.
   const tools=[['plate','cup'],['croissant','mixer'],['vase','teapot'],['lantern','cup'],['brewer','cup'],['plate','lantern'],
      ['vase','lantern'],['loom','lantern'],['teapot','cup'],['vase','teapot'],['plate','brewer'],['lantern','vase']][K];
   q.objects.push([tools[side===1?1:0],x,2.579,z+.375,0,.884]);
   for(let k of S){
     const u=x+1.647*k;
     if((K+(k===1?1:0))%2){
        q.objects.push(['vase',u,2.579,z+.365,0,.814])
     }else{
        q.objects.push(['lantern',u,2.579,z+.389,0,1.046])
     }
   }
   for(let j=0;j<2;j++){
      for(let k=0;k<5;k++){
         const u=x+(k-2)*.144,h=.231+hash(k+K,j+1)*.212;
         tile(f,u,y+height[j],z+.317,.132,h,.327,[clay,bronze,ivory,tint,0x8cae97][k],wool);
         tile(f,u,y+height[j]+.077,z+.483,.095,.041,.013,brass,alloy)
      }
   }
   racks.push({x,y,z:z+.391,name:(y?'会客廊':'一楼')+' · '+(side<0?left:right)+'陈列',goods})
 }
 const retail=PearlInteriors1042.gallery(ctx,0,1,accent,H-.34);
 const balcony=PearlInteriors1042.gallery(ctx,H,2,accent,level[2]-H-.34);
 function completeCabinets(){
   for(let r of racks){
      const choose=ctx.counter(r.name,r.x,r.y,r.z,0,r.goods);
      const z=r.z+1.062;
      // Approach the side of the tea table, never its seat or the rug.
      for(let s of S){
         const v=ctx.action(r.x+s*1.376,r.y,z,1.136,r.name+' · 挑选',choose);
         v.reach10=Interaction10.access
      }
   }
   for(let s of S){
      const X=6.641*s;
      if(inn){
         for(let k of S)balcony.objects.push(['lantern',X+k*2.116,.604,-5.825,0,.689]);
         // The existing timber returns already separate the beds. Leave the reading sofa clear.
      }else{
         PearlInteriors1042.screen(ctx,balcony,s*3.107,-5.736,1.949,false,2.354,'reeds')
      }
      if(W>14.7)PearlInteriors1042.screen(ctx,retail,s*10.276,-3.864,3.113,false,2.819,'reeds')
   }
 }
 function shopfront(){
   const z=-1.241,h=H-.34;
   for(let s of S){
     const x=s*wing,label=s<0?left:right;
     sale(x,0,z,label,s<0?aKeys:bKeys);cabinet(x,0,z-2.546,s);
     for(let k of S){
       solid(f,x+2.721*k,0,z,.087,h,.112,bronze,alloy,'post');
       lamp(x+1.47*k,h,z,2.083);
       tile(f,x+2.531*k,2.632,z+.471,.046,h-2.639,.05,brass,alloy)
     }
     solid(f,x,2.689,z+.374,5.176,.973,.253,dark,alloy,'sign');
     plaque(x,3.16,z+.514,label,s<0?'S O U T H    /    1':'R I V E R    /    2',3.416);
     tile(f,x,2.67,z+.511,5.148,.032,.042,glow,lit);
     const u=s*(W-2.577);
     fern(u,0,-6.981,.782,1.639,E);
     if(K===6)for(let k of [-1,1])fern(x+k*3.083,0,-.561,.346,1.07,true);
     sofa(u,0,-4.537,'窗边软座');
     for(let j=-3;j<=3;j++)lamp(u+j*.387,h,-5.16,1.631+.423*cos(j*.69+K));
     fern(s*(W-1.611),0,F-1.571,.691,1.374,E);
     for(let j=0;j<16;j++){
       const a=j/16,b=(j+1)/16;
       const Q=(t,u)=>[s*(W-2.931)+1.627*cos(t*TAU)*u,2.332+u*(1.375+.212*sin(3*t*TAU))*sin(t*TAU),B+.179];
       f.face(Q(a,1),Q(b,1),Q(b,.149),Q(a,.149),j%3?accent:brass,j%3?oak:alloy)
     }
   }
   sale(6.833,0,F-.958,'临江橱窗',['fish shell salt','bun loaf jam','flowers berry milk','sun kit socks','coffee jam cake','shell postcard towel','flowers tea soap','sun towel socks','tea bun jam','towel soap water','tea berry juice','lamp shell postcard'][K],-1);
   tea(-6.842,0,F-1.633,-1);
   for(let u of [-6.84,6.833])for(let s of S)lamp(u+1.228*s,h,F-1.181,1.721);
   for(let s of S){
     tile(f,s*2.469,h-.166,.659,.124,.161,F+5.066,bronze,alloy);
     for(let n=0;n<7;n++)f.disc(2.461*s,h-.167,-3.633+n*1.615,.092,.03,glow,lit,9)
   }
 }
 function slow(label,x,y,z){
   let rounds=0;
   const s={kind:'rest9',title:label,pad:true,buttons:[
     ['KeyE','起身',()=>Trips.leave(true),'main'],['Space','留影',()=>Trips.snapshot(label)]]};
   s.tick=(dt,j)=>{
     s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-1,1);
     rounds=min(3,floor(s.t/9));
     const u=s.t%9;
     Trips.status(label,rounds<3?'随光呼吸　'+(u<4?'吸气 '+Math.ceil(4-u):'呼气 '+Math.ceil(9-u))+'　'+(rounds+1)+' / 3　 E 起身':'休息完成 · 可继续看江景 · E 起身')
   };
   s.lens=()=>{
     const wave=s.t<27?.024*(1-cos(s.t*TAU/9)):0;
     const eye=y+1.204+wave,b=clamp(s.tilt-.143,-1,1);
     Trips.gaze(at(x,eye,z),at(x-sin(s.pan)*cos(b),eye+sin(b),z+cos(s.pan)*cos(b)),63)
   };
   Trips.begin(s)
 }
 function suite(s){
   const x=6.641*s,y=H,z=-4.721,c=s<0?accent:0x956849;
   // Upholstered headboard, ribbed wall and independent linen layers.
   solid(f,x,y,z-1.844,5.477,3.37,.181,c,oak,'screen');
   for(let n=-12;n<=12;n++){
     const u=x+n*.211;
     tile(f,u,y+.153,z-1.71,.082,3.095,.096,n%4?oakC:brass,oak)
   }
   pad(f,x,y+.41,z-1.546,3.363,1.279,.283,.137,c,wool);
   const twins=s>0&&i%2===1;
   for(let k of twins?S:[0]){
     const u=x+k*.879,w=twins?1.45:2.791;
     pad(f,u,y,z,w,.327,3.039,.139,oakC,oak);
     pad(f,u,y+.316,z+.051,w+.026,.325,2.992,.144,silk,wool);
     pad(f,u,y+.633,z+.411,w+.051,.181,2.284,.211,ivory,wool);
     pad(f,u,y+.79,z+1.068,w+.056,.068,.581,.131,c,wool);
     for(let a of twins?[0]:S)pad(f,u+a*.657,y+.671,z-.986,1.155,.231,.671,.183,silk,wool)
   }
   box(x,z,3.312,3.177,y,y+.903,'bed');
   box(x,z-1.531,3.471,.393,y+.31,y+1.719,'bed');
   for(let a of S){
     const u=x+a*2.116;
     solid(f,u,y,z-1.104,.656,.604,.718,oakC,oak,'table');
     lamp(u,level[2]-.34,z-1.085,2.438);
     tile(f,u,y+.391,z-.736,.249,.029,.025,brass,alloy)
   }
   tile(f,x,y+.022,z+.633,5.3,.023,4.281,0xb9a489,wool);
   for(let k=0;k<3;k++)tile(f,x,y+.046,z+2.391+k*.113,5.289,.008,.037,c,wool);
   // Slatted privacy returns leave the foot of the bed and the gallery open.
   for(let a of S){
     const u=x+a*2.974;
     for(let n=0;n<12;n++)tile(f,u,y,z-1.746+.168*n,.147,3.93,.067,n%3?oakC:bronze,oak);
     box(u,z-.823,.151,1.98,y,y+3.93,'screen');
     fern(u,y,1.606,.517,1.179,E&&i===0)
   }
   const tag=s<0?'江景卧榻':'晨光套间';
   act(x,y,z+2.665,1.649,tag+' · 免费小憩',()=>slow(tag,x+(twins?.879:0),y,z+.23));
   sofa(s*10.256,y,-3.556,'阅读角')
 }
 function gallery(){
   for(let s of S){
     if(inn)suite(s);
     else{
       cabinet(s*wing,H,-6.251,s);
       tea(s*wing,H,-3.394);
       sofa(s*10.416,H,-4.477,'会客廊');
       fern(s*9.778,H,1.198,.698,1.608);
       fern(s*3.635,H,-3.901,.592,1.398);
       for(let k=-1;k<=1;k++)lamp(s*wing+k*.863,level[2]-.34,-3.33,1.364+.31*cos(k*1.471))
     }
     for(let n=0;n<4;n++){
       let x=s*(2.514+2.961*n);
       for(let k=0;k<5;k++)tile(f,x+s*.113*k,H+.094,3.034,.039,3.791,.147,oakC,oak)
     }
     tea(s*6.764,H,5.884,-1);
     fern(s*10.631,H,5.469,.629,1.241,inn)
   }
 }
 // A tensile roof trimmed by a stitched brass perimeter. The six sections
 // on the west bank use market and sail profiles, the east introduces
 // split lanterns, stepped parasols and leaf-shaped skylights.
 function roof(){
   const width=[8.64,9.638,8.781,8.121,7.93,7.4,8.661,8.003,7.821,7.929,8.487,7.816][K];
   const y=top;
   function p(u,v){
     const profile=[
       2.271*abs(sin(PI*(u+1)*1.5)),1.257*(1-u*u)+.636*cos(PI*u),
       1.267*(1-abs(4*u-Math.round(2*u)*2)),1.528*u+.68+.661*v*u,
       1.911*sqrt(max(0,1-u*u)),.89+1.192*v+1.271*abs(u),
       1.141+1.113*cos(PI*u),1.064+.857*sin(PI*u*1.5+v*.522),
       1.837*(1-abs(u)),.993+.762*sin(PI*(u+.334*v)),
       .626+.942*abs(u)+.764*v,1.11+1.32*cos(PI*u/2)-.817*v
     ][K];
     const z=-.524+v*((K===6||K===11?3.784-1.962*u*u:2.815)+.277*cos(PI*u));
     return [u*width,y+max(3.183,3.677+profile+.257*v*v),z]
   }
   // Skins10 handles exact deck and jetpack contacts. The aerial
   // clearance raster takes only oriented boxes. These embedded samples
   // sit inside the real trim; they do not close off the space below it.
   const cover=ctx.skin(.174);
   for(let n=0;n<=24;n++)for(let v of [-1,0,1]){
     const [x,h,z]=p(n/12-1,v);
     box(x,z,.065,.065,h-.121,h,'canopy')
   }
   for(let n=0;n<24;n++){
     const a=n/12-1,b=a+1/12;
     for(let j=0;j<4;j++){
       const u=j/2-1,v=u+.5,Q=[p(a,u),p(b,u),p(b,v),p(a,v)];
       cover(...Q);
       const sheer=(K===9||K===11)&&n%3===1;
       m.face(...Q,sheer?blue:n%6===0?accent:ivory,sheer?glass:stone);
       far.face(...Q,n%6?clay:accent,plain);
       if(!sheer)f.face(...Q.map(([x,h,z])=>[x,h-.171,z]),oakC,oak);
       if(n%2===0)f.pole(Q[0],Q[3],.055,bronze,alloy,5)
     }
     const lip=(a,b)=>{
       const d=o=>[o[0],o[1]-.178,o[2]];
       m.face(a,b,d(b),d(a),bronze,alloy);f.pole(d(a),d(b),.026,glow,lit,4)
     };
     for(let s of S)lip(p(a,s),p(b,s));
     if(n===0||n===23){
       const s=n===0?-1:1;
       for(let k=0;k<4;k++)lip(p(s,k/2-1),p(s,k/2-.5))
     }
   }
   for(let s of S){
     for(let k of S){
       const [x,h,z]=p(s*.916667,k*.78);
       solid(m,x,y,z,.218,h-y,.214,bronze,alloy,'post');
       tile(f,x,y+.216,z+.117,.043,1.12,.018,glow,lit)
     }
     tea(s*4.829,y,.691);
     fern(s*4.696,y,-2.517,.841,1.458,E);
     fern(s*2.612,y,3.734,.554,.936,E)
   }
   // The deck walk ties into the four surveyed canopy piers. Two shallow
   // cross-girders take the lit baffles; their collars follow the actual
   // profile of each tensile roof. The central lift approach stays clear.
   const truss=y+2.876,beamEnds=[];
   for(let v of S){
      const pts=S.map(s=>p(s*.916667,v*.78)),A=pts[0],D=pts[1];
      const span=D[0]-A[0],mid=(A[2]+D[2])/2;
      tile(m,0,truss,mid,span+.112,.142,.135,dark,alloy);
      box(0,mid,span+.112,.135,truss,truss+.142,'roof');
      for(let s of S){
         const [x,h,z]=pts[s<0?0:1];
         tile(f,x,truss-.051,z,.303,.242,.301,brass,alloy);
         f.pole([x,truss-.468,z],[x-s*.644,truss+.045,z],.042,bronze,alloy,7);
         box(x-s*.31,z,.718,.095,truss-.503,truss+.072,'brace');
         f.pole([x,truss+.19,z],[x,h-.096,z],.055,ivory,stone,9)
      }
      beamEnds.push(mid)
   }
   const [from,to]=beamEnds;
   for(let j=-5;j<=5;j++){
      const x=j*.419;
      tile(f,x,truss-.112,(from+to)*.5,.157,.119,to-from+.29,j%3?oakC:accent,oak);
      if(j%2===0)tile(f,x,truss-.139,(from+to)*.5,.04,.032,to-from-.113,glow,lit)
   }
   box(0,(from+to)*.5,4.348,to-from+.31,truss-.143,truss,'roof');
   const z=4.848;
   m.disc(0,y+.077,z,.321,.131,bronze,alloy,14);
   m.disc(0,y+.784,z,.077,1.425,dark,alloy,10);
   m.pole([0,y+1.544,z-.252],[0,y+1.419,z+.459],.146,brass,alloy,14);
   m.pole([0,y+1.459,z+.297],[0,y+1.418,z+.517],.175,dark,alloy,12);
   box(0,z,.658,.798,y,y+1.664,'scope');
   act(0,y,z-1.179,1.543,'观江镜 · 对岸取景',()=>view('天台观江镜',0,y+1.718,z+.52,0,-.107,true))
 }
 // Constellations in the entry void. Sails in the sports club, a curved
 // school of brass fish in the wet market, folded lanterns in the tea house.
 function mobile(){
   const y=H-.371,n=E?15:19,z=2.746;
   const mode=[0,1,2,3,2,3,1,3,2,1,0,3][K];
   for(let j=0;j<n;j++){
     const t=j/(n-1),a=TAU*(1.419*t+.143*K),r=.247+1.391*t;
     const x=r*cos(a),h=y-.591-(.536+.443*sin(a*2))*1.147,w=z+.931*r*sin(a);
     const pt=(u,v,d)=>[x+u*cos(a)-d*sin(a),h+v,w+u*sin(a)+d*cos(a)];
     f.pole([x,y,w],[x,h,w],.009,bronze,alloy,3);
     if(mode===0){
       for(let k=0;k<6;k++){
         const u=k/6,v=(k+1)/6;
         const b=(u,s,d)=>pt(u*.82-.41,.139*s*sin(u*PI),.102*d*sin(u*PI));
         for(let s of S)for(let d of S)f.face(b(u,s,0),b(v,s,0),b(v,0,d),b(u,0,d),s>0?bronze:ivory,alloy)
       }
       f.face(pt(.361,.024,0),pt(.572,.144,0),pt(.543,-.136,0),pt(.372,-.018,0),accent,alloy)
     }else if(mode===1){
       for(let k=0;k<6;k++){
         const leaf=(b,d)=>pt(cos(b)*.283,d*.192,sin(b)*.283);
         const A=leaf(k*PI/3,.76),D=leaf((k+1)*PI/3,.76);
         f.face(pt(0,-.077,0),A,leaf(k*PI/3+.458,1.314),D,j%3?brass:silk,alloy)
       }
       f.disc(x,h-.057,w,.072,.093,glow,lit,8)
     }else if(mode===2){
       const upper=ring(x,w,.104,.104,10),lower=ring(x,w,.217,.217,10);
       run(lower,(l,r,j)=>{const k=(j+1)%10;
         f.face(V(l,h-.178),V(r,h-.178),V(upper[k],h+.189),V(upper[j],h+.189),j%2?bronze:ivory,oak)});
       cap(f,lower,h-.179,glow,lit)
     }else{
       for(let s of S){
         const g=(u,d)=>pt(s*u*.471,.268*sin(u*PI)+.133*u*u,d*(1-u)*.191);
         for(let k=0;k<6;k++){
           const a=k/6,b=(k+1)/6;f.face(g(a,1),g(b,1),g(b,-1),g(a,-1),s<0?brass:silk,alloy)
         }
       }
     }
   }
   box(0,z,4.641,3.948,y-2.114,y,'pendant')
 }
 // River-facing bay modules follow the varying balcony edges. Their outer
 // layer carries planting, woven panels, blinds or stepped stone frames.
 function windowLayers(){
   for(let j=2;j<N-1;j++){
     const h=level[j],d=level[j+1]-h;
     for(let k=0;k<16;k++){
       const u=k/8-1,a=section(j,u)[0],b=section(j,u+.125)[0];
       if(!E){
         if((k+i*2+j)%4>1)continue;
         const A=mix(a,b,.141),B=mix(a,b,.857);
         face(m,A,B,h+.11,h+.551,accent,stone);face(m,A,B,h+.538,h+.607,bronze,alloy);
         wall(A,B,h+.106,.49,.09,'planter');
         for(let n=0;n<7;n++){
           const [x,z]=mix(A,B,n/7+.071);
           const t=(v,s)=>[x+.146*v+s*.086*sin(PI*v),h+.567+.372*v+.194*sin(v*PI*1.436+n),z+.151*v];
           for(let k=0;k<3;k++)f.face(t(k/3,-1),t(k/3,1),t((k+1)/3,1),t((k+1)/3,-1),n%3?0x758446:0x385749,plain)
         }
       }else{
         if((k%[4,3,5,6,4,5][i])>0)continue;
         const c=section(j+1,u)[0],t=(w,s)=>[L(a[0],c[0],w)+s,L(h,level[j+1]-.298,w),L(a[1],c[1],w)+.056];
         const split=K===7||K===9||K===11;
         for(let n=0;n<(split?4:1);n++){
           const l=.117*n,z=split?.066:.339;
           m.face(t(0,l),t(1,l),t(1,l+z),t(0,l+z),n%2?oakC:ivory,n%2?oak:stone);
           m.face(t(0,l),t(1,l),[c[0]+l,level[j+1]-.298,c[1]-.491],[a[0]+l,h,a[1]-.491],bronze,alloy)
         }
         for(let n=0;n<3;n++){
           const p=t(n/3,0),q=t((n+1)/3,0);
           box((p[0]+q[0])*.5+.2,(p[2]+q[2])*.5-.264,.422+abs(q[0]-p[0]),.561+abs(p[2]-q[2]),p[1],q[1],'fin')
         }
         far.face(t(0,0),t(0,.301),t(1,.301),t(1,0),bronze,plain)
       }
     }
   }
 }
 tile(m,0,.001,(F+B)/2,W*2,.013,F-B,0xc4b49b,stone);
 room(0,W,F,B,H-.34);
 room(H,W-1.531,2.971,-8.218,level[2]-H-.34);
 for(let j=1;j<N;j++)envelope(j);
 arcade();lift();shopfront();gallery();roof();mobile();windowLayers();
 const guide=PearlRooms104.install(ctx,{title,names,accent,level,stops,top,envelopes,view,slow,allFloors,section,inn});
 completeCabinets();
 const desc=(E?'汀兰里':'海风市街')+' · '+left+'和'+right+'，柜前直接挑选。乘梯至二楼'+(inn?'免费小憩':'阳台品茶')+'，右侧面板可选全部 '+N+' 层。天台有观江镜。';
 return {title,desc,level,top,stops,enter,express,liftZ,actions,counters,inn,wing,levels:guide.levels,guide,allFloors}
}
