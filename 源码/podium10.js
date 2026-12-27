// 双莓岛 | 双塔商廊. All coordinates in metres in the site frame.
// The host owns rendering, transforms, culling, registration and checkout.
function Podium10(ctx){
 'use strict';
 const {m,fine:f,far,group,box,at}=ctx;
 const {plain,brushed:metal,softGlass:clear,shadedGlass:blueGlass,luminous:lit,oak,travertine:stone,wool,lerp:L,hash}=R8;
 const {PI,sin,cos,abs,min,max,hypot,atan2}=Math,tau=2*PI,S=[-1,1];
 const v=ctx.variant&3;
 const [name,stamp,podium,floors,link,pitch,radius,offset,porcelain,rim,blue,cloth]=[
  ['云翼商廊','A I R   /   E X C H A N G E',4,[27,21],13,3.84,3.17,.36,0xc3bcb1,0x697d91,0x346595,0x805f53],
  ['镜泉双庭','O N S E N   /   A R C A D E',3,[18,24],10,3.78,6.17,1.16,0xbca686,0xa58061,0x456f9c,0x945148],
  ['港湾星门','C A P E   /   S I G N A L',5,[23,28],15,3.93,2.26,-.66,0xb5beca,0x667d99,0x214b79,0x415976],
  ['赤霞叠院','M E S A   /   G A L L E R Y',4,[25,17],12,3.71,4.94,-1.09,0xbe9376,0xb67b5d,0x496584,0x994f38]
 ][v];
 const P=podium,B=link-1,pearl=0xfaf3e3,brass=0xc09b6c,wood=0xae8969,night=0x22374c,ink=0x1b2841,
       warm=0xffdc9d,light=0xffefd2,glass=0x96bce0,smoke=0x5b789c;
 const levels=[0];
 for(let i=1;i<max(...floors);i++)levels.push(levels[i-1]+(i===1?6.28:i<=P?5.08:i===B+1?5.02:pitch));
 const voidX=8.18,voidZ=9.21,runZ=-4.96,halfRun=1.471,bridgeZ=.95,halfBridge=2.744;
 const entryZ=17.49,door=4.86,towerX=16.876,inner=8.45,stopZ=-2.377,depth=1.76;
 const towers=S.map((s,i)=>({s,id:i?'B':'A',x:s*towerX,z:-1.04+s*offset,n:floors[i],
   open:[...Array.from({length:P+1},(_,j)=>j),B,floors[i]-4,floors[i]-1]}));
 // The two support cores and the neighbouring tower are measured in
 // the local frame. Seal only the storeys with no public observation room.
 const volumes=Array.from({length:6},(_,i)=>{
   const t=towers[i];
   return t?new T.Vector4(t.x,t.z,8.32,levels[t.n-1]+2):new T.Vector4(0,0,0,-1)
 });
 const skin=skyGlazing10('podium/'+v,v+8,[0x1c538a,0x255c93,0x153f72,0x2f5781][v],volumes);
 const world0=at(0,0,0),world1=at(0,0,1),front=atan2(world1.x-world0.x,world0.z-world1.z);
 const batches=(kind,y)=>kind==='decor'&&y<51?f:m;

 const V=(p,y)=>[p[0],y,p[1]],lerp2=(a,b,u)=>[L(a[0],b[0],u),L(a[1],b[1],u)];
 const each=(p,fn)=>{for(let i=0;i<p.length;i++)fn(p[i],p[(i+1)%p.length],i)};
 const len=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
 // Local x-axis along the long edge. This angle matches ctx.box, including
 // a host rotation at a west- or east-facing city site.
 function span(a,b,w,lo,hi,kind='wall'){
   box((a[0]+b[0])*.5,(a[1]+b[1])*.5,len(a,b)+.017,w,lo,hi,kind,atan2(a[1]-b[1],b[0]-a[0]))
 }
 function panel(q,x,y,z,w,h,d,c,mat=plain,a=0){
   q.panel(x,y+h*.5,z,w,h,d,c,mat,0,a?[0,a,0]:null)
 }
 function built(q,x,y,z,w,h,d,c,mat=plain,k='wall',a=0){
   panel(q,x,y,z,w,h,d,c,mat,a);box(x,z,w,d,y,y+h,k,a)
 }
 function edgeLine(q,a,b,y,depth,h,c,mat){
   // A folded corner uses two facets. The vertical reveal catches the light
   // from street level and the horizontal lip is visible from above.
   const r=.5*depth/len(a,b),dx=(a[1]-b[1])*r,dz=(b[0]-a[0])*r;
   const u=[a[0]+dx,a[1]+dz],v=[b[0]+dx,b[1]+dz],w=[a[0]-dx,a[1]-dz],t=[b[0]-dx,b[1]-dz];
   ribbon(q,u,v,y,y+h,c,mat);
   q.face(V(u,y+h),V(v,y+h),V(t,y+h),V(w,y+h),c,mat);
   ribbon(q,w,t,y,y+h,c,mat)
 }
 function ribbon(q,a,b,lo,hi,c,mat=plain){
   q.face(V(a,lo),V(a,hi),V(b,hi),V(b,lo),c,mat)
 }
 function beam(q,a,b,y,w,h,c,mat=metal){
   panel(q,(a[0]+b[0])/2,y,(a[1]+b[1])/2,len(a,b)+.016,h,w,c,mat,atan2(a[1]-b[1],b[0]-a[0]))
 }
 function strip(q,path,y,h,c,mat=plain){each(path,(a,b)=>ribbon(q,a,b,y,y+h,c,mat))}
 function rectangle(x,z,w,d,r,k=4){
   let p=[];r=min(r,d*.49,w*.49);
   for(let j=0;j<4;j++){
     const u=x+(j===0||j===3?1:-1)*(w/2-r),t=z+(j<2?1:-1)*(d/2-r);
     for(let i=0;i<=k;i++){
       let a=(j+i/k)*PI*.5;p.push([u+r*cos(a),t+r*sin(a)])
     }
   }return p
 }
 function ellipse(x,z,w,d,k=32){
   return Array.from({length:k},(_,i)=>[x+w*cos(i*tau/k),z+d*sin(i*tau/k)])
 }
 function joint(q,a,b,ya,yb,c,mat){
   each(a,(u,w,i)=>q.face(V(u,ya),V(b[i],yb),V(b[(i+1)%a.length],yb),V(w,ya),c,mat))
 }
 function cap(q,path,y,c,mat){
   // Pair opposed points of a convex even outline to span the lid with
   // complete quads. No central seam or doubled zero-area triangles.
   const n=path.length;
   for(let i=0;i<n/2-1;i++)q.face(V(path[i],y),V(path[n-1-i],y),V(path[n-2-i],y),V(path[i+1],y),c,mat)
 }
 function rounded(q,x,y,z,w,h,d,r,c,mat,k=4){
   const p=rectangle(x,z,w,d,r,k);
   strip(q,p,y,h,c,mat);cap(q,p,y+h,c,mat);cap(q,p,y,c,mat)
 }
 // One indexed projection for each slab. The same points make the tessellated
 // top and underside, including the hole through the atrium.
 function sheet(q,p,y,d,colour,hole=null,finish=stone){
   const vec=a=>new T.Vector2(...a);
   const all=hole?p.concat(hole):p,tri=T.ShapeUtils.triangulateShape(p.map(vec),hole?[hole.map(vec)]:[]);
   const register=ctx.skin(d);
   for(let [i,j,k] of tri){
     const A=V(all[k],y),D=V(all[j],y),E=V(all[i],y);
     q.face(A,D,E,E,colour,finish);
     q.face(V(all[i],y-d),V(all[j],y-d),V(all[k],y-d),V(all[k],y-d),porcelain,plain);
     register(A,D,E)
   }
   strip(q,p,y-d,d,porcelain,finish);if(hole)strip(q,hole,y-d,d,porcelain,finish)
 }
 function rail(q,a,b,y,lighted=false){
   const k=Math.ceil(len(a,b)/2.266);
   ribbon(q,a,b,y+.045,y+1.104,glass,clear);
   span(a,b,.088,y-.063,y+2.054,'rail');
   edgeLine(y<48?f:q,a,b,y+1.103,.076,.047,brass,metal);
   if(lighted)ribbon(q,a,b,y+.073,y+.101,warm,lit);
   for(let j=0;j<k;j++){
     const p=lerp2(a,b,j/k);
     ribbon(q,[p[0]-.019,p[1]-.019],[p[0]+.019,p[1]+.019],y,y+1.129,night,metal)
   }
 }
 function glazing(q,a,b,y,h,step=2.314,sill=.339){
   span(a,b,.132,y,y+h,'glass');
   const k=Math.ceil(len(a,b)/step);
   ribbon(q,a,b,y,y+sill,rim,stone);ribbon(q,a,b,y+sill,y+h-.419,glass,skin.clear);
   ribbon(q,a,b,y+h-.419,y+h,porcelain,stone);
   for(let i=0;i<k;i++){
     let u=lerp2(a,b,i/k),e=lerp2(a,b,(i+.029)/k);
     ribbon(q,u,e,y+.041,y+h,night,metal)
   }
 }
 function plate(q,x,y,z,w,h,c){
   strip(q,ellipse(x,z,w,w,16),y,.038,brass,metal);
   strip(q,ellipse(x,z,w*.94,w*.94,16),y+.035,.035,c,plain);
   cap(q,ellipse(x,z,w*.94,w*.94,16),y+.07,c,plain);
   q.disc(x,y+.068+h*.5,z,w*.724,h,pearl,plain,14)
 }
 function plant(q,x,y,z,r=.72,tall=1){
   const h=.47+r*.21;
   q.disc(x,y+h*.5,z,r,h,porcelain,stone,14);
   strip(q,ellipse(x,z,r+.014,r+.014,14),y+h-.075,.049,brass,metal);
   cap(q,ellipse(x,z,r*.941,r*.941,14),y+h+.016,0x514334,plain);
   box(x,z,r*1.93,r*1.93,y,y+h+.187,'planter');
   botanical(q,x,y+h,z,r,tall)
 }
 function pendant(q,x,top,z,fall,r=.224){
   q.disc(x,top-fall/2,z,.012,fall,brass,metal,4);
   q.disc(x,top-fall,z,r,.183,brass,metal,10);
   q.disc(x,top-fall-.107,z,r*.852,.059,warm,lit,9)
 }
 function sofa(x,y,z,w,c=cloth,reverse=false){
   const q=batches('decor',y),s=reverse?-1:1;
   rounded(q,x,y,z,w,.308,1.094,.417,wood,oak,3);
   rounded(q,x,y+.308,z,w-.024,.181,1.075,.423,c,wool,3);
   rounded(q,x,y+.447,z-.39*s,w-.031,.467,.257,.111,c,wool,3);
   for(let k of S){
     panel(q,x+k*(w*.5-.151),y+.32,z,.279,.35,.932,c,wool);
     rounded(q,x+k*(w*.5-.633),y+.489,z-.162*s,.569,.446,.238,.112,k===1?pearl:rim,wool,2)
   }
   box(x,z,w,1.1,y,y+.919,'seat')
 }
 // View azimuth is specified in local movement space (0 points towards -Z).
 function gaze(title,x,y,z,yaw,pitch,zoomable=false){
   let scale=1;
   const session={title,kind:'rest9',pad:true,buttons:[
     ['KeyE','离开',()=>Trips.leave(true),'main'],['Space','收藏照片',()=>Trips.snapshot(title)]
   ]};
   if(zoomable)session.buttons.push(['KeyQ',()=>scale+'×',()=>{scale=scale%3+1}]);
   session.tick=(dt,j)=>{
     session.pan=clamp(session.pan+j.h*dt,-PI,PI);
     session.tilt=clamp(session.tilt+j.v*dt,-.91,.91);
     Trips.status(title,(zoomable?'Q 变焦 · ':'')+'拖动环顾 · 空格拍照 · E 返回')
   };
   session.lens=()=>{
     const a=yaw+session.pan,b=clamp(pitch+session.tilt,-1.489,1.489);
     Trips.gaze(at(x,y,z),at(x+sin(a)*cos(b),y+sin(b),z-cos(a)*cos(b)),62/scale)
   };
   Trips.begin(session)
 }
 const activities=[];
 function act(x,y,z,r,title,fn){
   activities.push([x,y,z,title]);ctx.action(x,y,z,r,title,fn)
 }
 const shops=[];
 function shop(x,y,z,label,keys,sign=1,style=0){
   const c=[night,cloth,blue,0x725645][style%4],length=keys.length>4?6.044:5.262;
   const q=batches('decor',y),a=sign===1?0:PI;
   rounded(q,x,y,z,length,.985,1.291,.553,c,oak,3);
   rounded(q,x,y+.984,z,length+.127,.101,1.387,.588,pearl,stone,4);
   strip(q,rectangle(x,z,length+.041,1.325,.54,3),y+.139,.029,warm,lit);
   for(let j=-11;j<=11;j++){
     let u=x+.177*j;const Z=z+sign*.658;
     ribbon(q,[u-.012,Z],[u+.012,Z],y+.237,y+.872,brass,metal)
   }
   box(x,z,length+.121,1.399,y,y+1.132,'counter');
   const goods=keys.map((key,i)=>({key,x:(i-(keys.length-1)*.5)*(keys.length===3?1.473:1.022),y:1.085,z:.058,scale:key==='breeze'||key==='grove'||key==='orchid'?.91:1.026}));
   const browse=ctx.counter(label,x,y,z,a,goods);
   shops.push([label,x,y,z,a,keys]);
   act(x,y,z+sign*1.844,2.42,label+' · 挑选',browse)
 }
 function bistro(x,y,z,side=1){
   const q=batches('decor',y),s=side>0?1:-1;
   q.disc(x,y+.381,z,.059,.737,brass,metal,8);
   q.disc(x,y+.051,z,.325,.097,night,metal,12);
   q.disc(x,y+.722,z,.733,.065,brass,metal,22);
   q.disc(x,y+.769,z,.72,.039,pearl,stone,22);
   for(let k of S){
     let u=x+k*1.113;
     q.disc(u,y+.241,z,.082,.444,brass,metal,6);
     q.disc(u,y+.421,z,.366,.134,cloth,wool,12);
     const pt=(t,v)=>[u+k*.372*cos(t),y+v,z+.366*sin(t)];
     for(let j=-4;j<4;j++){
       q.face(pt(j*.344,.395),pt((j+1)*.344,.395),pt((j+1)*.344,.915),pt(j*.344,.915),cloth,wool);
       q.face(pt(j*.344,.895),pt((j+1)*.344,.895),pt((j+1)*.344,.929),pt(j*.344,.929),brass,metal)
     }
     plate(q,x+k*.39,y+.789,z,.149,.021,cloth)
   }
   box(x,z,3.022,1.463,y,y+.923,'seat');
   act(x,y,z+1.382*s,1.452,'双人茶桌 · 入座',()=>gaze(name+' · 茶桌',x-1.103,y+1.359,z,2.213,-.159))
 }
 // The lower storeys share a single structural ring around a five-sided
 // daylight route: front, two galleries, back and the ascending cross stair.
 const labels=['到达大厅 · 岛物与手信','风味餐饮 · 甜品','度假衣橱 · 户外','日用设计 · 花茶','光学与材料'];
 function slabOutline(i){
   const z=[.472,.659,.341,.862][v]*i;
   return rectangle(0,-(v===2?.193:0)*i,53.887-[.196,.603,.219,.61][v]*i,36.783-z,radius+.263*i,6)
 }
 function opening(i){
   // Keep the two stair landings straight while the borders roll around the corners.
   const raw=rectangle(0,0,voidX*2,voidZ*2,1.434+.384*cos(i+v),6),p=[];
   each(raw,(a,b,j)=>{
     p.push(a);
     if(j===13&&i<P)p.push([-voidX,runZ+halfRun],[-voidX,runZ-halfRun]);
     if(j===27&&i<P)p.push([voidX,runZ-halfRun],[voidX,runZ+halfRun])
   });
   return p
 }
 function fascia(i){
   const y=levels[i],p=slabOutline(i),hole=opening(i),h=.496;
   if(i>0){
     sheet(m,p,y,h,porcelain,hole);
     // Rolled shadow joint with a thin light beneath the parapet.
     strip(m,p,y-.406,.019,warm,lit);
     each(hole,(a,b)=>{
       let landing=a[0]===b[0]&&abs(abs(a[0])-voidX)<.001&&abs(len(a,b)-2*halfRun)<.001;
       let gap=landing&&(a[0]<0?i<P-1:i>0);
       if(!gap)rail(m,a,b,y,true);
       edgeLine(f,a,b,y-.448,.176,.086,warm,lit);
       edgeLine(f,a,b,y-.284,.096,.207,rim,metal)
     });
     each(p,(a,b,j)=>{
       if(i===P)rail(m,a,b,y);
       if(len(a,b)>2)edgeLine(m,a,b,y-.649,.215,.156,rim,metal)
     })
   }
   const farPath=rectangle(0,-(v===2?.193:0)*i,53.887-[.196,.603,.219,.61][v]*i,36.783-[.472,.659,.341,.862][v]*i,radius+.263*i,3);
   strip(far,farPath,y-.49,.518,porcelain);
   if(i===P){cap(far,farPath,y,porcelain,plain);return}
   const h0=levels[i+1]-y;
   strip(far,farPath,y+.027,h0-.517,i%2?smoke:blue);
   const walls=rectangle(0,-.25,50.632-i*.697,35.48-i*.974,radius,7);
   // The front and rear are cut out explicitly at street level.
   each(walls,(a,b,j)=>{
     const open=i===0&&(j===7||j===23);
     const z=a[1];
     if(open){
       const entrance=j===7?door:3.675;
       for(let s of S){
         glazing(m,[s*entrance,z],[s*abs(a[0]),z],0,h0-.439,2.211);
         built(m,s*(entrance+.138),0,z,.276,h0-.482,.492,night,metal);
         panel(m,s*(entrance+.137),.19,z+Math.sign(z)*.254,.049,4.133,.025,warm,lit)
       }
       const above=j===7?4.914:3.763;
       built(m,0,above,z,entrance*2+.32,h0-.452-above,.241,night,metal,'lintel')
     }else if(j===15||j===31||j===7||j===23){
       const count=Math.ceil(len(a,b)/4.072);
       for(let k=0;k<count;k++){
         let l=lerp2(a,b,k/count),r=lerp2(a,b,(k+1)/count);
         const solid=(j===15||j===31)?k%4===1:j===23?k%3===1:false;
         if(solid){
           ribbon(m,l,r,y,levels[i+1]-.421,porcelain,stone);span(l,r,.191,y,levels[i+1]-.436)
         }else glazing(m,l,r,y,h0-.432,2.17,i===0?.13:.501)
       }
     }else glazing(m,a,b,y,h0-.446,3,i===0?.44:.81)
   });
   // Layer-specific sun screens: split aerofoils, rounded ceramic fins,
   // diagonal sail stays or alternating masonry fins.
   for(let s of S){
     for(let j=0;j<11;j++){
       const X=(6.46+j*(1.286-i*.039))*s,z=17.673-i*.487;
       let w=levels[i+1]-y-.548,shift=[.436*sin(.54*j+i),.09,.796*s*(i%2?1:-1),.417*cos(.84*j)][v];
       const a=[X,y,z],b=[X+shift,y+w,z],l=.348+.257*(1+sin(i+j*.541));
       const ext=(p,k)=>[p[0]+.097,p[1],p[2]+k];
       m.face(a,b,ext(b,l),ext(a,l*.894),v===3?rim:porcelain,stone);
       m.face(ext(a,l*.894),ext(b,l),[X+shift+.228,y+w,z+l],[X+.228,y,z+l*.894],j%3?rim:brass,metal);
       if(!i)box(X+.114+shift*.175,z+l*.479,.246+abs(shift)*.363,l*.976,y,y+w,'fin');
       if(j%3===0)far.face(a,b,ext(b,.926),ext(a,.851),rim,plain)
     }
     for(let z of [-11.43,.268,11.43]){
       for(let x of [10.318,22.213]){
         let X=s*x;
         m.disc(X,y+h0/2,z,.283,h0,porcelain,stone,8);
         box(X,z,.527,.527,y,y+h0,'post');
         f.disc(X,y+.109,z,.319,.214,brass,metal,10);
         f.disc(X,y+h0-.711,z,.426,.201,wood,oak,10)
       }
     }
   }
 }
 function stair(i){
   const y=levels[i],d=levels[i+1]-y,steps=Math.ceil(d/.176),dz=halfRun-.019,step=d/steps,spanX=voidX*2,du=spanX/steps;
   const p=(t,z,h=0)=>[-voidX+t*spanX,y+t*d+h,runZ+z];
   // Support is a continuous sloping underlay. The stair treads never turn
   // into a stack of solid columns on the usable floor underneath.
   const ramp=ctx.skin(.307);
   ramp(p(0,-dz),p(0,dz),p(1,dz),p(1,-dz));
   m.face(p(0,-dz,-.307),p(1,-dz,-.307),p(1,dz,-.307),p(0,dz,-.307),porcelain,stone);
   for(let k=0;k<steps;k++){
     let x=-voidX+k*du,h=y+(k+1)*step;
     m.face([x,h,runZ-dz],[x,h,runZ+dz],[x+du,h,runZ+dz],[x+du,h,runZ-dz],k%2?porcelain:pearl,stone);
     ribbon(m,[x,runZ-dz],[x,runZ+dz],h-step,h,rim,metal);
     if(k%2===0)panel(f,x+.017,h+.002,runZ,.031,.006,2*dz,warm,lit)
   }
   for(let s of S){
     let z=dz*s;
     for(let [a,b,c,mat] of [[-.31,.12,porcelain,stone],[.121,1.124,glass,clear],[.13,.173,warm,lit]]){
       m.face(p(0,z,a),p(1,z,a),p(1,z,b),p(0,z,b),c,mat)
     }
     m.pole(p(0,z,1.132),p(1,z,1.132),.049,brass,metal,6);
     for(let j=0;j<24;j++){
       const a=j/24,b=(j+1)/24;
       box(-voidX+(a+b)*voidX,runZ+z,spanX/24+.012,.125,y+a*d-.319,y+b*d+1.887,'rail');
       if(j%3===0)f.pole(p(a,z,.078),p(a,z,1.147),.016,brass,metal,5)
     }
   }
 }
 function retail(i){
   const y=levels[i],h=levels[i+1]-y;
   lining(i);
   const menus=[
     [['行旅礼品',['postcard','shell','jam','flowers']],['数码摄影',['lens','water','kit','sunscreen']]],
     [['轻食餐台',['meal','water','bread','milk']],['手冲与烘焙',['coffee','bun','juice','cake']]],
     [['度假衣橱',['breeze','grove','orchid']],['海上装备',['sun','goggles','socks','sunscreen']]],
     [['海盐与香氛',['soap','tea','lamp','towel']],['双莓食集',['jam','berry','loaf','coffee']]],
     [['创作工房',['glass','wood','oil','salt']],['花艺选物',['flowers','soap','shell','postcard']]]
   ];
   for(let j=0;j<2;j++){
     let x=S[j]*16.678,z=i%2?6.176:7.684;
     let [name,goods]=menus[i][j];
     shop(x,y,z,name,goods,1,(i+j+v)%4);
     // Delicate bronze display surround and differentiated end wall.
     const c=[blue,cloth,rim,night,0xb87652][i];
     storefront(i,j,x,y,z,name,c);
     panel(f,x,y+.012,z-1.411,7.781,.016,6.331,0xc6b397,wool);
     for(let k of S){
       let u=x+3.458*k;
       built(f,u,y,z-.094,.129,h-.545,.165,brass,metal,'post');
       pendant(f,x+1.572*k,y+h-.531,z,1.516)
     }
     panel(f,x,y+3.098,z-.124,6.953,.133,.204,brass,metal);
     panel(f,x,y+3.077,z-.124,6.887,.029,.211,warm,lit);
     const Z=z-2.413;
     built(f,x,y,Z,6.261,3.534,.233,c,oak);
     for(let k=-7;k<=7;k++)ribbon(f,[x+k*.386-.022,Z+.112],[x+k*.386+.022,Z+.204],y+.212,y+3.253,k%3===0?brass:wood,metal);
     const ring=ellipse(x,0,1.216,.959,24);
     each(ring,(a,b)=>{
       const mark=(p,r)=>[x+(p[0]-x)*r,y+1.912+p[1]*r,Z+.193];
       f.face(mark(a,1),mark(b,1),mark(b,.95),mark(a,.95),brass,metal)
     });
     for(let k=-4;k<=4;k++){
       const hh=.857+.497*cos(i+k*.783+j*1.467);
       panel(f,x+k*.186,y+1.911-hh/2,Z+.208,.112,hh,.084,k%3?porcelain:warm,k%3?stone:lit)
     }
     if(i===1||i===4)bistro(x,y,-12.757);
     else{
       sofa(x,y,-13.38,4.338,i===2?cloth:blue);
       act(x,y,-12.141,1.73,'花廊 · 休憩',()=>gaze('花廊休息区',x-.33,y+1.33,-13.341,PI,-.077))
     }
     plant(f,x+3.743*S[j],y,-12.592,.667,1.194);
     for(let k=-1;k<=1;k++)pendant(f,x+k*1.49,y+h-.539,-12.433,.85,.181)
   }
   // Open ring around the atrium. The street sightline and the centre of the
   // ground floor remain unobstructed, including the route under the stair.
   if(i>0){
     for(let s of S){
       plant(f,s*4.81,y,10.428,.668,1.09);
       if(i%2)plant(f,s*4.386,y,-10.594,.69,.859);
       for(let j=-4;j<=4;j++)panel(f,s*(5.44+.071*j),y+.01,12.083,.023,.016,3.375,brass,metal)
     }
   }
 }
 function entrance(){
   const materials=[porcelain,wood,brass,porcelain];
   const fn=(u,t)=>{
     const y=4.121+(.445+.142*v)*(1-u*u)+.156*cos(u*(v+1)*PI)+t*.093;
     return [u*7.65,y,entryZ+t*(3.666+.546*cos(u*PI))]
   };
   const canopy=ctx.skin(.19);
   for(let i=0;i<22;i++){
     let a=i/11-1,b=(i+1)/11-1;
     const top=t=>fn(t,1),bottom=t=>fn(t,0),A=top(a),D=top(b);
     m.face(A,D,bottom(b),bottom(a),materials[v],stone);
     const lower=p=>[p[0],p[1]-.184,p[2]];
     m.face(A,D,lower(D),lower(A),rim,metal);
     m.face(lower(A),lower(D),lower(bottom(b)),lower(bottom(a)),wood,oak);
     m.pole(lower(A),lower(D),.027,warm,lit,4);
     f.pole(lower(A),lower(bottom(a)),.036,brass,metal,6);
     canopy(A,D,bottom(b),bottom(a));
   }
   for(let s of S){
     const z=19.983;
     for(let j=0;j<7;j++){
       let x=s*(5.099+j*.253);
       const line=(k,d)=>[s*(abs(x)+(v===1?.58:1.081)*k*k+d),4.191*k,z-.241*j-.211*k];
       for(let k=0;k<7;k++){
         let a=k/7,b=(k+1)/7;
         m.face(line(a,0),line(b,0),line(b,.12),line(a,.12),brass,metal);
         m.face(line(a,.12),line(b,.12),[...line(b,.12).slice(0,2),line(b,.12)[2]-.144],[...line(a,.12).slice(0,2),line(a,.12)[2]-.144],night,metal)
       }
     }
     box(s*5.906,19.13,1.987,1.961,0,4.26,'post');
     for(let x of [10.17,21.918])plant(f,s*x,0,19.277,1.01,1.771);
     sofa(s*15.79,0,19.34,5.793,blue);
     act(s*15.79,0,20.657,1.842,'街角坐席 · 看街景',()=>gaze('到达广场',s*15.79,1.321,19.34,PI,-.09));
     panel(f,2.32*s,.007,16.014,.042,.012,12.432,brass,metal)
   }
   panel(m,0,4.597,21.813,7.426,1.341,.28,night,metal);
   panel(m,0,5.877,21.839,7.488,.064,.322,brass,metal);
   panel(m,0,4.597,21.839,7.488,.054,.323,brass,metal);
   box(0,21.813,7.498,.334,4.597,5.947,'sign');
   for(let s of S)panel(m,3.451*s,4.81,19.675,.09,.337,4.065,brass,metal);
   R8.plaque(group,0,5.266,21.973,name,stamp,4.915,0,{bg:'#202c45',rim:'#deb985',ink:'#fff4d8'})
 }
 // Curved skylight and a suspended installation. Intersections are limited to
 // fixed perimeter points so no balcony can slip through a neighbouring slab.
 function lantern(){
   const base=levels[P],p=opening(P),top=[2.137,2.873,3.471,1.813][v];
   const glassRoof=ctx.skin(.139);
   const row=t=>p.map(([x,z])=>[x*(1-t),base+.317+top*t*(2-t),z*(1-t)]);
   for(let j=0;j<5;j++){
     let a=row(j*.2),b=row((j+1)*.2);
     each(a,(u,w,i)=>{
       const k=(i+1)%p.length;
       m.face(u,w,b[k],b[i],glass,clear);glassRoof(u,w,b[k],b[i]);
       f.pole(u,b[i],i%3?.027:.054,brass,metal,3);
       if(j)f.pole(u,w,.024,rim,metal,3);
       if(j===0){
         ribbon(m,p[i],p[k],base,base+.319,brass,metal);
         far.face(u,w,[0,base+top,0],[0,base+top,0],smoke,plain)
       }
     })
   }
   for(let j=1;j<4;j++){
     let z=voidZ*(1-j*.25);
     f.pole([0,base+.317+top*j*.25*(2-j*.25),-z],[0,base+.317+top*j*.25*(2-j*.25),z],.014,brass,metal,4)
   }
   const N=49+v*4;
   for(let i=0;i<N;i++){
     let t=i/N,a=t*tau*2.1,dist=2.35+.684*sin((v+2)*a),x=dist*cos(a),z=3.44+.71*dist*sin(a);
     const y=4.617+t*(base-6.279)+.377*cos(4*a),turn=atan2(-sin(a),cos(a));
     const point=(u,s)=>{
       let w=.43*s*sin(u*PI)**.73,r=(u-.5)*2.367;
       return [x+r*cos(turn)-w*sin(turn),y+.762*u+.229*s+.258*sin(u*PI*2),z+w*cos(turn)+r*sin(turn)]
     };
     for(let j=0;j<7;j++){
       let q=j/7,k=(j+1)/7;
       for(let s of S)f.face(point(q,0),point(k,0),point(k,s),point(q,s),[warm,brass,glass,porcelain,blue][i%5],i%5?metal:lit)
     }
     f.pole([x,y+.38,z],[x,base+.811,z],.008,rim,metal,3);
     box(x,z,2.051,.816,y-.28,y+1.13,'art',turn)
   }
   // A real lens at the visitor's current station. Changing magnification
   // leaves the player in the atrium; the upper views require walking there.
   act(-4.248,0,6.696,2.057,'天井 · 观赏悬雕',()=>
     gaze(name+' · 悬雕',-4.248,1.626,6.696,.917,.883,true));
   for(let s of S){
     let x=s*5.76;
     plant(f,x,0,4.726,1.151,2.17);
     plant(f,x,0,-.071,.809,1.213)
   }
   for(let r of [2.469,3.156,3.204]){
     joint(f,ellipse(0,3.61,r,r*.888,53),ellipse(0,3.61,r+.033,r*.888+.032,53),.011,.011,brass,metal)
   }
 }
 // Each stop in the full, ascending height table retains its actual floor
 // number for Lift10. Only furnished public floors are offered in the menu.
 function callBank(t){
   const x=t.x,z=stopZ-depth,height=levels[t.n-1]+3.36;
   built(m,x,0,z-2.025,4.46,height,4.05,night,metal,'lift');
   const stops=levels.slice(0,t.n).map(h=>{
     const p=at(x,h,stopZ);
     return {x:p.x,y:p.y,z:p.z,yaw:front,pitch:-.059}
   });
   function floorName(i){
     return i<P?labels[i]:i===P?'天光花园 · 观景步道':i===B?'空中连廊 · 可步行换塔':i===t.n-1?'屋顶露台 · 望远镜':t.s<0?'高层选物馆':'云端餐厅'
   }
   for(let i of t.open){
     const y=levels[i],q=batches('decor',y),level=i+1;
     panel(m,x,y+.01,z+.047,2.736,2.701,.152,ink,metal);
     for(let s of S){
       panel(m,x+s*.534,y+.038,z+.127,1.047,2.509,.028,0xad9f8e,metal);
       panel(m,x+s*1.164,y+.04,z+.164,.129,2.538,.107,brass,metal);
       panel(m,x+s*1.087,y+.012,z+.227,.028,2.54,.024,warm,lit);
       for(let j=0;j<5;j++){
         let u=x+s*(1.479+.14*j);
         ribbon(q,[u,z+.07],[u+.064,z+.105],y+.051,y+3.153,s===1?wood:rim,oak)
       }
     }
     panel(q,x+1.377,y+.941,z+.18,.168,.511,.067,night,metal);
     panel(q,x+1.377,y+1.19,z+.219,.089,.084,.022,light,lit);
     panel(m,x,y+2.547,z+.143,2.425,.086,.113,brass,metal);
     // Thin inlaid LED numerals, drawn as faces to avoid a texture per floor.
     const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
     const glyphs=[t.id==='A'?'abcefg':'cdefg',...String(level).split('').map(v=>segments[Number(v)]),'aefg'];
     glyphs.forEach((glyph,i)=>{
       const u=x+(i-(glyphs.length-1)*.5)*.286;
       for(let [a,dx,dy,w,h] of [['a',0,2,2,0],['b',1,1,0,2],['c',1,-1,0,2],['d',0,-2,2,0],['e',-1,-1,0,2],['f',-1,1,0,2],['g',0,0,2,0]]){
         const cx=u+dx*.081,cy=y+2.943+dy*.082,len=.038*w+.011;
         if(glyph.includes(a))ribbon(q,[cx-len,z+.034],[cx+len,z+.034],cy-.038*h-.011,cy+.038*h+.011,i?warm:glass,lit)
       }
     });
     if(!i)R8.plaque(group,x,3.996,z+.055,t.id+' 座   /   '+t.n+' F',link+'F    ·    S K Y    B R I D G E',3.63,0,{bg:'#223148',rim:'#d8bb90',ink:'#fff4d8'});
     act(x,y,stopZ,2.286,t.id+' 座观景梯 · '+level+'F',()=>{
       Trips.pick(name+' · '+t.id+' 座','当前 '+level+'F。'+link+'F 连廊通往另一座，按 E 可加快行程。',t.open.map(j=>[
         (j+1)+'F　'+floorName(j),i===j?'当前层':j===B?'双塔连廊':'乘电梯前往',
         ()=>Lift10.ride({id:ctx.id+'_'+t.id,title:name+' · '+t.id+' 座',from:level,to:j+1,
           stops,depth,half:1.086,clearance:z-(t.z-9.856)+.83,slack:1.045}),i===j
       ]))
     })
   }
   t.stops=stops
 }
 function towerPlan(t,low=false){
   let n=low?2:4,r=[1.725,3.025,2.156,2.65][v];
   // Each tower keeps a fixed inner chord for its bridge opening.
   const p=rectangle(t.x,t.z,2*(towerX-inner),19.712,r,n);
   return p.map(([x,z])=>{
     const u=abs(x)-towerX,h=(z-t.z)/9.856;
     if(v===0)return [x,z+max(0,u)*.106*h];
     if(v===1)return [x+t.s*max(0,u)*.083*(1-h*h),z];
     if(v===2)return [x,z-.141*u*(h>0?1:.19)*abs(h)];
     return [x,z+.366*h*cos(u*.33)]
   })
 }
 function shellTower(t){
   const outline=towerPlan(t),distant=towerPlan(t,true),s=t.s,yTop=levels[t.n-1];
   for(let i=P;i<t.n-1;i++){
     const y=levels[i],h=levels[i+1]-y,open=t.open.includes(i);
     const band=(i+v)%5===0;
     const pane=glazingBay10(s<0?0:1,y,h);
     each(outline,(a,b,j)=>{
       const wall=abs(a[0]-s*inner)<.001&&abs(b[0]-s*inner)<.001;
       if(open){
         if(i===P||i===B){
           const backDoor=i===P&&j===14;
           const passage=(i===B&&wall)||(i===P&&j===4)||backDoor;
           if(passage){
             const l=backDoor?1.223:i===P?3.044:halfBridge-.075;
             const centre=backDoor?t.x+t.s*3.831:i===P?t.x:bridgeZ;
             const pos=i===P?0:1,ratio=(a,b,c)=>(c-a)/(b-a);
             let v0=ratio(a[pos],b[pos],centre-l),v1=ratio(a[pos],b[pos],centre+l);
             let A=lerp2(a,b,min(v0,v1)),D=lerp2(a,b,max(v0,v1));
             glazing(m,a,A,y,h-.286);glazing(m,D,b,y,h-.286);
             glazing(m,A,D,y+2.976,h-3.116,3,.042);
             beam(m,A,D,y+2.936,.237,.169,brass);
             return
           }
         }
         glazing(m,a,b,y,h-.274,2.573,.452)
       }else{
         // A solid inner shadow box behind the reflective blue facade prevents
         // sightlines through the unoccupied strata. No hidden render targets.
         ribbon(m,a,b,y,y+h-.572,pane,skin.bay);
         ribbon(m,a,b,y+h-.572,y+h,band?porcelain:rim,plain);
         let point=lerp2(a,b,.181);
         if((3*i+j+v)%7===0)ribbon(m,a,point,y+h-.711,y+h-.648,0xffd6a2,lit)
       }
     });
     // Slabs above and below usable room volumes are exact, including
     // skylines visible from an upper lift and the two open terraces.
     if(i>P&&(open||t.open.includes(i-1)))sheet(m,outline,y,.328,porcelain);
     each(distant,(a,b,j)=>{
       ribbon(far,a,b,y,y+h-.487,pane,skin.bay);
       ribbon(far,a,b,y+h-.487,y+h,band?porcelain:rim,plain)
     })
   }
   for(let k=0;k<t.open.length-1;k++){
     const a=t.open[k],b=t.open[k+1];
     if(a<P||b-a<2)continue;
     each(outline,(p,q)=>span(p,q,1.224,levels[a+1]-.019,levels[b],'wall'))
   }
   sheet(m,outline,yTop,.389,porcelain);
   cap(far,distant,yTop,porcelain,plain);
   each(outline,(a,b)=>rail(m,a,b,yTop));
   // Expressive external ribs follow the full height, with four different
   // sky silhouettes, including head's paired lighthouse masts.
   const foot=levels[P],height=yTop-foot;
   for(let face of S){
     const count=[12,6,5,4][v];
     const edge=outline.slice(face===1?4:14,face===1?6:16);
     for(let j=0;j<=count;j++){
       const w=j/count,u=lerp2(edge[0],edge[1],w);
       const rise=[1.451+4.497*(t.s*(.5-w)*face+.5),.406+1.163*sin(w*PI),.41+3.967*abs(2*w-1),.582][v];
       function rib(k,outer){
         const liftY=height*k;
         const R=[.211+.56*k,.241+.479*(.5+.5*sin(k*tau*1.3+w*PI)),.271+.371*abs(k*2-1),.314+.399*(.5+.5*cos(k*tau*3))][v];
         const drift=[.48*k,.55*sin(k*tau+w*PI),.631*sin(k*PI*3),.267*cos(k*tau)][v];
         return [u[0]+(outer?drift:0),foot+liftY+(k>.999?rise:0),u[1]+face*(outer?R+.141:.041)]
       }
       for(let n=0;n<7;n++){
         let k=n/7,r=(n+1)/7,A=rib(k,0),D=rib(r,0),E=rib(r,1),G=rib(k,1);
         if(!n&&(face===1?abs(u[0]-t.x)<3.727:abs(u[0]-t.x-t.s*3.831)<2.082)){
           let fraction=3.292/(D[1]-A[1]);
           A=A.map((p,j)=>L(p,D[j],fraction));G=G.map((p,j)=>L(p,E[j],fraction))
         }
         m.face(A,D,E,G,j%3?rim:porcelain,metal);
         m.face(G,E,[E[0]+.107,E[1],E[2]],[G[0]+.107,G[1],G[2]],j%4?porcelain:brass,metal)
       }
       if(j%3===0)far.face(rib(0,0),rib(1,0),rib(1,1),rib(0,1),porcelain,plain)
     }
   }
   signature(t);
   for(let i=P;i<t.n;i++){
     const y=levels[i];
     if(v===3&&i%3===P%3){
       const pad=outline.map(([x,z])=>[x+s*(abs(x)>towerX?.781:0),z+.573*Math.sign(z-t.z)]);
       joint(m,pad,outline,y+.123,y+.126,rim,stone);
       strip(m,pad,y-.122,.245,porcelain,stone)
     }
   }
   if(v===2){
     for(let j=0;j<2;j++){
       const x=t.x+t.s*(4.967+j*.736),h=5.812-j*2.197;
       m.pole([x,yTop,t.z-4.144],[x,yTop+h,t.z-4.144],.097,brass,metal,7);
       m.disc(x,yTop+h,t.z-4.144,.143,.153,warm,lit,8);
       box(x,t.z-4.144,.206,.206,yTop,yTop+h+.143,'mast')
     }
   }
 }
 function skywalk(){
   const y=levels[B],z=bridgeZ,w=inner*2+.088,d=halfBridge*2;
   built(m,0,y-.533,z,w,.533,d,porcelain,stone,'slab');
   panel(far,0,y-.51,z,w,.51,d,porcelain);
   const crest=x=>{
     let u=x/inner;
     return [4.178+1.869*(1-u*u),4.323+.816*cos(PI*u*1.855),4.139+1.563*(1-abs(u)),4.021+1.279*(1-u*u)+.557*sin(u*PI*1.427)][v]
   };
   const roof=ctx.skin(.226);
   for(let s of S){
     const edge=z+s*halfBridge;
     span([-inner,edge],[inner,edge],.132,y,y+6.183,'glass');
     ribbon(m,[-inner,edge],[inner,edge],y,y+.491,night,metal);
     beam(m,[-inner,edge],[inner,edge],y+.407,.151,.121,brass);
     beam(m,[-inner,edge],[inner,edge],y+1.084,.094,.056,brass);
     beam(m,[-inner,edge],[inner,edge],y-.376,.149,.076,warm,lit);
     for(let j=0;j<16;j++){
       let a=(j/8-1)*inner,b=((j+1)/8-1)*inner;
       const u=[a,y+crest(a),edge],v1=[b,y+crest(b),edge];
       m.face([a,y+.491,edge],u,v1,[b,y+.491,edge],glass,skin.clear);
       far.face([a,y,edge],u,v1,[b,y,edge],smoke,metal);
       m.pole([a,y,edge],u,j%4?.042:.091,brass,metal,5);
       m.pole(u,v1,.099,porcelain,stone,4);
       if(s>0){
         const frontZ=edge+.246,backZ=z-halfBridge-.246;
         const k=[a,u[1],frontZ],l=[b,v1[1],frontZ],p=[b,v1[1],backZ],q=[a,u[1],backZ];
         roof(k,l,p,q);m.face(k,l,p,q,porcelain,stone);far.face(k,l,p,q,porcelain,plain);
         const under=o=>[o[0],o[1]-.223,o[2]];
         m.face(under(q),under(p),under(l),under(k),wood,oak);
         for(let [t,r] of [[k,l],[p,q]])m.face(t,r,under(r),under(t),rim,metal);
         m.pole(under(k),under(q),.027,j%4?brass:warm,j%4?metal:lit,5)
       }
     }
   }
   for(let s of S){
     // Curved compression horns visually tie the bridge deck into the core.
     // Both bearings pass through the glass envelope into the core.
     // The two ribs share a horizontal transfer girder in the sill.
     const p=u=>[s*(inner+.13-7.039*u),y-4.921*(1-u)**2-.324,z+halfBridge-.144];
     built(m,s*(inner-.096),y-5.654,z,.82,.809,d+.435,night,metal,'brace');
     panel(far,s*inner,y-5.654,z,.82,.809,d+.435,night);
     for(const bank of S){
        const t=z+bank*(halfBridge-.144);
        built(m,s*(inner-.147),y-5.651,t,.549,5.188,.431,rim,metal,'brace');
        panel(m,s*(inner-.141),y-5.123,t,1.014,.142,.826,brass,metal);
        for(let x of [-.308,.308])panel(f,s*(inner-.159)+x,y-5.361,t+.382,.111,.113,.081,brass,metal)
     }
     const back=u=>{let a=p(u);a[2]-=d-.288;return a};
     for(let j=0;j<8;j++)for(let a of [p,back]){
       let u=j/8,t=(j+1)/8,b=a(u),c=a(t);
       m.pole(b,c,.182,porcelain,stone,4);far.pole(b,c,.172,porcelain,plain,4);
       box((b[0]+c[0])/2,b[2],abs(b[0]-c[0])+.231,.364,b[1]-.19,c[1]+.19,'brace')
     }
   }
   const frontZ=z+halfBridge+.323;
   // Four precast emblems: flight feathers, caustic rings, the harbour compass
   // and a nested relief of the orange cliffs. The centre pane remains clear.
   bridgeSign(y,frontZ);
   for(let s of S){
     built(m,s*(inner-.104),y-.969,frontZ+.084,.324,4.713,.345,night,metal,'brace');
     for(let j=0;j<5;j++){
       const u=j/4,p=x=>[s*(3.46+5.041*x),y-.55+u*.271+
         [x*x*2.37,sin(x*PI)*1.064+.77*x,x*(1.736+u*1.784),x*1.139+.613*sin(7*x+u)][v],frontZ+.039+j*.018];
       for(let k=0;k<6;k++)f.pole(p(k/6),p((k+1)/6),j===0?.057:.034,j===3?warm:brass,j===3?lit:metal,4)
     }
     panel(m,0,y+.007,z+s*1.796,w,.012,.049,brass,metal);
     panel(m,0,y+.009,z+s*1.693,w,.013,.017,warm,lit)
   }
   // Central two-metre band is clear all the way from lift A to lift B.
   act(0,y,z,1.932,link+'F · 天桥取景',()=>gaze(name+' · 城市天际线',0,y+1.74,z-1.952,0,-.16,true))
 }
 function terrace(t){
   const y=levels[t.n-1],x=t.x,z=t.z;
   // Curved shade over a small gathering terrace. Main axis stays open.
   if(v===2){
     const roof=ctx.skin(.235),a=x+t.s*6.07,b=x-t.s*6.971;
     const p=(t,k)=>[L(a,b,t),y+L(8.14,3.492,t),z+k*L(3.38,7.022,t)];
     for(let j=0;j<12;j++){
       let u=j/12,v=(j+1)/12,A=p(u,-1),D=p(v,-1),E=p(v,1),G=p(u,1);
       m.face(A,D,E,G,j%3?smoke:porcelain,j%3?blueGlass:stone);
       far.face(A,D,E,G,smoke,plain);roof(A,D,E,G);
       m.pole(A,G,.084,brass,metal,4)
     }
   }
   sofa(x+t.s*3.413,y,z+1.079,3.789,cloth);
   act(x+t.s*3.411,y,z+2.354,1.373,'天台软座 · 看风景',()=>gaze(name+' · 风廊',x+t.s*3.411,y+1.348,z+1.146,PI,-.141));
   for(let s of S)plant(m,x-s*5.749,y,z+6.207,.688,.971);
   const X=x-t.s*2.723,Z=z+7.729;
   m.disc(X,y+.081,Z,.301,.143,brass,metal,14);
   m.disc(X,y+.78,Z,.061,1.471,night,metal,8);
   m.pole([X,y+1.608,Z-.279],[X,y+1.416,Z+.402],.147,brass,metal,12);
   m.pole([X,y+1.454,Z+.298],[X,y+1.392,Z+.461],.179,ink,metal,10);
   box(X,Z,.459,.661,y,y+1.764,'scope');
   act(X,y,Z-1.131,1.621,t.id+' 座 · 天台望远镜',()=>gaze(name+' · '+t.id+' 座望远镜',X,y+1.756,Z+.451,PI,-.273,true));
   // A curved handrail behind the shaft marks the higher end of the silhouette.
   if(v===1||v===3){
     let farZ=z-7.959;
     for(let i=0;i<13;i++){
       let u=x+(i-6)*.721,h=1.821+1.719*sin((i+1)*PI/14);
       built(m,u,y,farZ,.162,h,.164,rim,metal,'post');
       if(i>0)m.pole([u-.721,y+1.821+1.719*sin(i*PI/14),farZ],[u,y+h,farZ],.055,brass,metal,5)
     }
   }
 }
 function salons(t){
   let x=t.x,s=t.s,side=s<0;
   const i=t.n-4,y=levels[i];
   if(side)shop(x,y,3.071,['候机行李','泉边好物','航海选品','峡谷书礼'][v],[
      ['postcard','lens','socks','kit'],['soap','tea','towel','flowers'],
      ['goggles','shell','sun','water'],['postcard','jam','tea','lamp']
   ][v],1,v);
   else shop(x,y,3.071,'云端餐厅 · 今日精选',['meal','coffee','cake','juice'],1,1);
   bistro(x+4.866*s,y,2.991,-1);
   plant(m,x-5.671*s,y,4.612,.767,1.327);
   sofa(x-4.886*s,y,-4.741,3.469,blue);
   act(x-4.886*s,y,-3.412,1.424,'临窗软椅 · 休息',()=>gaze('高处会客厅',x-4.886*s,y+1.414,-4.681,PI,-.109));
   for(let k of S)pendant(m,x+k*1.312,levels[i+1]-.346,3.061,.831);
   const h=levels[B];
   sofa(x+4.658*s,h,-2.877,3.966,cloth);
   act(x+4.658*s,h,-1.641,1.252,'连廊休息区 · 入座',()=>gaze('连廊休息区',x+4.658*s,h+1.35,-2.94,PI,-.169));
   plant(m,x+5.071*s,h,4.71,.684,1.119);
   bistro(x,h,5.183);
 }
 function roofGarden(){
   const y=levels[P];
   for(let s of S){
     for(let z of [-12.877,12.384]){
       const x=s*5.484;
       sofa(x,y,z,3.926,s>0?cloth:blue,z<0);
       act(x,y,z+1.324*Math.sign(z),1.411,'天光庭 · 看台',()=>gaze(name+' · 屋顶花园',x,y+1.343,z,z>0?PI:0,-.212))
     }
     for(let z of [1.236,-9.526])plant(f,s*6.116,y,z>0?10.26:-10.241,.723,1.327);
     const x=towerX*s;
     shop(x,y,3.58,s<0?'花园茶铺':'天光烘焙',s<0?['tea','jam','coffee','juice']:['loaf','bun','cake','bread'],1,s===1?2:1);
     bistro(x+s*4.876,y,3.146);
     plant(f,x-s*5.331,y,3.721,.659,1.3)
   }
 }
 // One shared typographic atlas for both storefronts and all levels. The
 // larger sky lettering is solid metal geometry and survives distance LOD.
 const letters=[];
 function type(x,y,z,w,h,a,text,sub){letters.push({x,y,z,w,h,a,text,sub})}
 function signs(){
   const names=[...new Set(letters.map(l=>l.text+'|'+l.sub))];
   const W=1024,H=128*Math.ceil(names.length/2);
   const tex=R8.canvasTexture(W,H,p=>{
     p.textAlign='center';p.textBaseline='middle';
     for(let i=0;i<names.length;i++){
       const [name,english]=names[i].split('|'),x=256+(i%2)*512,y=Math.floor(i/2)*128;
       p.fillStyle='#fff4da';p.font='500 58px "Songti SC",Georgia,serif';p.fillText(name,x,y+46,475);
       p.fillStyle='#fed39a';p.font='500 24px Georgia,serif';p.fillText(english,x,y+99,466)
     }
   },name+' · 店招');
   const pos=[],uv=[],idx=[];
   for(let l of letters){
     let i=names.indexOf(l.text+'|'+l.sub),base=pos.length/3,u=(i%2)*.5,t=1-Math.floor(i/2)*128/H;
     for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       pos.push(l.x+a*l.w*.5*cos(l.a),l.y+b*l.h*.5,l.z-a*l.w*.5*sin(l.a));
       uv.push(u+(a===1?.497:.003),t-(b===1?1:127)/H)
     }
     idx.push(base,base+1,base+2,base,base+2,base+3)
   }
   const g=new T.BufferGeometry();g.setIndex(idx);
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1});
   R8.draw(group,g,mat,'商廊 · 烫金字',false).renderOrder=5
 }
 function letterform(q,x,y,z,h,word,tint){
   const glyphs={
     A:[[[0,0],[.37,1],[.74,0]],[[.129,.374],[.614,.374]]],
     H:[[[0,0],[0,1]],[[.703,0],[.703,1]],[[0,.493],[.703,.493]]],
     L:[[[0,1],[0,0],[.655,0]]],
     P:[[[0,0],[0,1],[.414,1],[.62,.934],[.69,.777],[.62,.551],[.462,.479],[0,.479]]],
     E:[[[.659,1],[0,1],[0,0],[.671,0]],[[0,.532],[.521,.532]]],
     R:[[[0,0],[0,1],[.411,1],[.631,.911],[.651,.653],[.473,.521],[0,.521]],[[.306,.521],[.707,0]]],
     S:[[[.689,.866],[.551,1],[.212,1],[.012,.821],[.073,.629],[.551,.424],[.673,.247],[.609,.091],[.443,0],[.147,.041],[.008,.172]]],
     O:[Array.from({length:17},(_,i)=>[.373+.371*cos(i*PI/8),.5+.499*sin(i*PI/8)])],
     C:[Array.from({length:15},(_,i)=>[.371+.382*cos((i+1)*PI/8),.5+.499*sin((i+1)*PI/8)])]
   };
   for(let [n,char] of [...word].entries()){
     let ox=x+((n-(word.length-1)*.5)*1.219-.36)*h;
     for(let stroke of glyphs[char])for(let j=1;j<stroke.length;j++){
       let [a,b]=stroke[j-1],[c,d]=stroke[j];
       let dx=c-a,dy=d-b,l=hypot(dx,dy),du=.039*dy/l,dv=-.039*dx/l;
       const p=(u,v,k)=>[ox+(u+du*k)*h,y+(v+dv*k-.5)*h,z];
       q.face(p(a,b,-1),p(a,b,1),p(c,d,1),p(c,d,-1),tint,lit)
     }
   }
 }
 function bridgeSign(y,z){
   const logo=['AERO','HALO','CAPE','SOLA'][v];
   const r=(u,k)=>[u*6.721,y-1.102+.387*u*u+k*1.671,z+.283*(1-u*u)];
   for(let i=0;i<18;i++){
     const a=i/9-1,b=(i+1)/9-1;
     for(let q of [m,far]){
       q.face(r(a,-1),r(b,-1),r(b,1),r(a,1),0x334967,metal);
       for(let k of S){
         const pos=r(a,k),to=r(b,k);
         q.face(pos,to,[to[0],to[1]+.144*k,to[2]],[pos[0],pos[1]+.144*k,pos[2]],brass,metal)
       }
     }
   }
   for(let q of [m,far])letterform(q,0,y-1.119,z+.354,2.183,logo,warm);
   for(let s of S){
     const p=t=>[s*(5.776+.832*cos(t)),y-.986+.726*sin(t),z+.348];
     for(let j=0;j<12;j++){
       let a=j*PI/6,b=(j+1)*PI/6;
       m.face(p(a),p(b),[s*5.776,y-.986,z+.348],[s*5.776,y-.986,z+.348],j%2?porcelain:brass,metal)
     }
   }
   box(0,z+.196,13.462,.476,y-2.918,y+1.129,'sign')
 }
 function storefront(i,j,x,y,z,title,c){
   const s=S[j],accent=[cloth,night,0x634637,blue,0x925848][(i+j)%5];
   const brands=[['C A S A   /   G I F T S','A P E R T U R E'],['T H E   L U N C H','L E V A I N'],['A T E L I E R','T I D E   /   S P O R T'],['S A L T   /   B A T H','F R U I T   B A R'],['M A T E R I A','F L O R A']];
   const top=levels[i+1]-.587;
   built(f,x,y+3.229,z-.061,7.197,.947,.333,accent,oak,'lintel');
   type(x,y+3.694,z+.114,3.926,.882,0,title,brands[i][j]);
   for(let k of S){
     let X=x+k*3.29;
     panel(f,X,y+.072,z+.036,.07,3.14,.12,warm,lit);
     panel(f,X,y+4.106,z,.088,max(.028,top-y-4.106),.142,brass,metal);
     panel(f,x+k*2.613,y+3.652,z+.131,.879,.021,.02,brass,metal)
   }
   // A pair of recessed niches: wrapped stock, leather folios or ceramic jars.
   for(let k of S){
     let X=x+2.085*k;
     for(let j=0;j<4;j++){
       let ty=y+.543+j*.594;
       panel(f,X,ty,z-1.956,1.599,.044,.505,brass,metal);
       panel(f,X,ty-.024,z-1.773,1.527,.026,.038,warm,lit);
       for(let n=-1;n<=1;n++){
         let u=X+n*.449,h=.176+hash(i+j,n+v)*.207,col=[pearl,c,brass,rim,cloth][(i+j+n+1)%5];
         if((i+n+j)%3===0){
           f.disc(u,ty+.049+h/2,z-1.947,.126,h,col,plain,9);
           strip(f,ellipse(u,z-1.947,.131,.131,8),ty+.035+h,.018,brass,metal)
         }else{
           panel(f,u,ty+.045,z-1.946,.319,h,.264,col,wool);
           ribbon(f,[u-.079,z-1.795],[u+.079,z-1.795],ty+.07,ty+.107,0xdcc8ac,plain)
         }
       }
     }
     box(X,z-1.946,1.599,.491,y+.499,y+3.039,'display')
   }
   // Side-facing district signs are visible from the atrium and the stair.
   const u=s*11.558;
   built(f,u,y+2.899,z, .244,.816,3.678,accent,oak,'sign');
   panel(f,u,y+2.898,z,.283,.038,3.682,warm,lit);
   type(u-s*.137,y+3.319,z,3.157,.687,-s*PI/2,title,brands[i][j]);
   for(let d of S)panel(f,u,y+3.723,z+d*1.323,.035,top-y-3.723,.036,brass,metal);
   // Shop windows frame the street. The 5 m centreline is kept free.
   const front=16.492-i*.487;
   const motto=[['岛屿珍藏','海岬镜头'],['鲜食工坊','日落烘焙'],['度假衣舍','远行装备'],['芳香工房','果园鲜味'],['潮纹手作','四季花房']];
   const U=s*14.341;
   panel(m,U,y+3.045,front,8.624,1.082,.423,accent,metal);
   box(U,front,8.622,.411,y+3.045,y+4.132,'sign');
   panel(m,U,y+3.077,front+.218,8.386,.056,.026,warm,lit);
   type(U,y+3.647,front+.242,4.361,.913,0,motto[i][j],brands[i][j]);
   for(let k of S){
     panel(f,U+k*4.047,y+4.098,front,.074,top-y-4.091,.12,brass,metal);
     const R=U+k*1.667;
     rounded(f,R,y,front-.922,2.988,.716,.867,.369,accent,oak,3);
     rounded(f,R,y+.711,front-.922,3.074,.091,.917,.403,brass,metal,3);
     box(R,front-.922,3.074,.917,y,y+1.405,'display');
     // Pair related items in the windows so both sides of the store have
     // distinct stock and adjacent floors do not duplicate heavy models.
     const featured=[
       [['flowers','postcard','soap','towel'],['goggles','postcard','sun','kit']],
       [['loaf','bread','juice','berry'],['tea','milk','bread','loaf']],
       [['breeze','orchid','grove','socks'],['kit','towel','socks','goggles']],
       [['soap','towel','tea','flowers'],['juice','loaf','postcard','berry']],
       [['wood','postcard','glass','kit'],['towel','flowers','soap','postcard']]
     ][i][j];
     const set=k<0?featured.slice(0,2):featured.slice(-2),w=front-.922;
     const cb=ctx.counter(title+' · 橱窗',R,y,w,PI,set.map((key,h)=>({key,x:(h-.5)*1.257,y:.802,z:0,scale:.887})));
     shops.push([title+' · 橱窗',R,y,w,PI,set]);act(R,y,w-1.218,1.51,title+' · 橱窗选购',cb)
   }
 }
 function botanical(q,x,y,z,r,tall){
   // Folded lanceolate leaves stream along a curved midrib. No cards or alpha.
   const seed=Math.round(x*21+z*17+y*41),C=[0x3e6548,0x73924e,0x647343,0x91aa68,0x244938,0x547056];
   const N=q===m?10:tall>1.4?17:14,parts=q===m||tall<1.4?4:5;
   for(let i=0;i<N;i++){
     const phase=i/N,a=i*2.4+seed,k=sin(a),u=cos(a);
     const high=tall*(.81+.54*hash(seed,i))*(1-.42*phase);
     const length=r*(.31+.76*phase+.231*hash(i,seed)),width=r*(.099+.061*hash(i,42));
     const point=(t,s)=>{
       const reach=length*(.058+.942*t),w=s*width*(.006+sin(t*PI)**.785),bend=.61*sin(2*t+i);
       return [x+u*reach-k*w*cos(bend),y+high*(t*(1.426-.11*phase)-t*t*(.47+.42*phase))-.342*abs(w)+w*sin(bend),z+k*reach+u*w*cos(bend)]
     };
     for(let n=0;n<parts;n++){
       const t=n/parts,e=(n+1)/parts;
       for(let j of S)q.face(point(t,0),point(e,0),point(e,j),point(t,j),C[(i+(j>0?1:0))%6],plain);
       if(q===f&&i%4===1)q.face(point(t,0),point(e,0),point(e,.039),point(t,.039),0x97ae65,plain)
     }
   }
   if(tall<1.4||q===m)return;
   for(let i=0;i<3;i++){
     const a=i*2.094+seed,u=.387*cos(a),w=.387*sin(a),h=1.7+(i===0?.881:.34*i);
     q.pole([x,y,z],[x+u,y+h,z+w],.046,0x7f684e,oak,7);
     for(let j=0;j<9;j++){
       const b=a+2.399*j,d=1.012+j*.083;
       const p=t=>[x+u+cos(b)*d*t,y+h+(1.167-.069*j)*t-(.714+.087*j)*t*t,z+w+sin(b)*d*t];
       for(let n=0;n<8;n++){
         let t=n*.125;
         const side=(t,s)=>{
           let [X,Y,Z]=p(t),l=.116+.268*sin(PI*t);
           return [X+l*(cos(b)*.64+s*sin(b)),Y-l*.56,Z+l*(sin(b)*.64-s*cos(b))]
         };
         for(let s of S)q.face(p(t),p(t+.134),side(t+.141,s),side(t+.041,s),C[(j+n%3)%6],plain)
       }
     }
   }
 }
 function lining(i){
   const y=levels[i],top=levels[i+1]-.497;
   for(let s of S){
     for(let k=0;k<9;k++){
       let x=s*(9.31+k*1.738);
       panel(f,x,top-.208,2.42,.063,.203,21.873,k%3?wood:rim,oak);
       if(!(k%2))panel(f,x,top-.222,2.42,.046,.026,21.763,warm,lit)
     }
     // Each strip ends at a real corner joint in the cove.
     for(let j=0;j<4;j++){
       let p=rectangle(0,0,17.671+.629*j,19.682+.629*j,1.962+.317*j,5);
       each(p,(a,b)=>{
         if((s===1&&b[0]<0)||(s===-1&&b[0]>=0))return;
         edgeLine(f,a,b,top-.186,.092,.111,j===1?warm:j===3?night:wood,j===1?lit:oak)
       })
     }
     for(let z of [-11.117,11.164])for(let j=0;j<5;j++){
       let x=s*(1.321+j*1.76);
       strip(f,ellipse(x,z,.133,.133,10),top-.101,.093,night,metal);
       cap(f,ellipse(x,z,.128,.128,10),top-.104,light,lit)
     }
   }
   if(!i){
     // A cross-grain porcelain floor over the supplied structural plinth.
     const p=rectangle(0,0,50.47,35.075,radius,6);
     cap(f,p,.005,0xb4aa9b,stone);
     for(let r of [4.41,4.64,7.122,7.493]){
       joint(f,ellipse(0,2.714,r,r*.793,62),ellipse(0,2.714,r+.062,r*.793+.063,62),.019,.019,r===4.41?night:brass,metal)
     }
     for(let s of S){
       panel(f,s*4.138,.008,12.77,.273,.011,8.865,night,metal);
       panel(f,s*4.138,.021,12.77,.036,.009,8.865,brass,metal);
       for(let i=0;i<9;i++){
         let x=(i*.41+.54)*s;
         panel(f,x,.011,18.612,.071,.01,2.07,0x766355,metal)
       }
     }
   }
 }
 // Each crown has a separate load path and a distinct silhouette. A compressed
 // version is also drawn in the skyline, independent of the sky lettering.
 function signature(t){
   const x=t.x,z=t.z,y=levels[t.n-1],h=levels[P],s=t.s;
   function bar(a,b,c,d){
     m.face(a,b,c,d,rim,metal);far.face(a,b,c,d,porcelain,plain)
   }
   if(v===0){
     // A pair of split wing tips tilts outward from the core.
     const p=(k,j)=>[x+s*(k*15.832-7.91),y+3.12+5.78*k+j*.381,z+j*(4.51+4.726*k)];
     for(let a of S)for(let i=0;i<8;i++){
       const u=i/8,b=u+.125,A=p(u,a),D=p(b,a),E=p(b,a*.947),G=p(u,a*.947);
       const down=o=>[o[0],o[1]-.529,o[2]];
       bar(A,D,down(D),down(A));bar(A,D,E,G);
       m.pole(A,down(A),.084,brass,metal,6);
       m.pole(down(A),down(D),.036,warm,lit,5)
     }
     for(let i=0;i<=3;i++)for(let j of S){
       const A=p(i/3,j),B=[A[0],y,A[2]];
       m.pole(A,B,.105,rim,metal,7);box(B[0],B[2],.214,.214,y,A[1],'post')
     }
     const canopy=ctx.skin(.308);
     for(let i=0;i<9;i++){
       const u=i/9,b=(i+1)/9,A=p(u,-1),D=p(b,-1),E=p(b,1),G=p(u,1);
       m.face(A,D,E,G,i%2?glass:blue,blueGlass);far.face(A,D,E,G,smoke,plain);canopy(A,D,E,G);
       m.pole(A,G,.071,porcelain,metal,5)
     }
   }else if(v===1){
     // A glazed annular lantern, with a narrow open eye above the roof.
     const p=(a,r,h)=>[x+cos(a)*7.96*r,y+h,z+sin(a)*9.103*r];
     const canopy=ctx.skin(.241);
     for(let j=0;j<28;j++){
       const a=j*tau/28,b=(j+1)*tau/28;
       let A=p(a,1,3.955),D=p(b,1,3.955),E=p(b,.408,6.495),G=p(a,.408,6.495);
       bar(A,D,p(b,1,3.377),p(a,1,3.377));
       bar(G,E,p(b,.408,6.054),p(a,.408,6.054));
       m.face(A,D,E,G,glass,blueGlass);far.face(A,D,E,G,smoke,plain);
       canopy(A,D,E,G);m.pole(A,G,.052,rim,metal,5);
       if(j%7===0){
         const u=p(a,.931,0);
         m.pole(u,A,.076,brass,metal,5);box(u[0],u[2],.22,.22,y,A[1],'post')
       }
     }
     for(let j=P+2;j<t.n-2;j+=3){
       let u=towerPlan(t,true).map(([a,b])=>[a+(a-x)*.136,b+(b-z)*.096]);
       strip(m,u,levels[j]-.429,.616,rim,metal);joint(m,towerPlan(t,true),u,levels[j]+.217,levels[j]+.144,porcelain,stone)
     }
   }else if(v===2){
     // Tapered ship's prow and cross-bracing on the broad side.
     for(let k of S){
       const A=[x+s*6.07,y+8.14,z+k*3.38],D=[x-s*6.971,y+3.492,z+k*7.022];
       const e=p=>[p[0],p[1]-.654,p[2]];
       bar(A,D,e(D),e(A));m.pole(A,D,.116,brass,metal,5);
       const u=[A[0],y,A[2]];
       m.pole(A,u,.162,porcelain,stone,7);
       box(u[0],u[2],.331,.331,y,A[1],'post')
     }
     for(let i=0;i<5;i++){
       let a=h+(y-h)*i/5,b=h+(y-h)*(i+1)/5;
       for(let k of S){
         const U=[x+s*8.621,a,z+k*6.905],W=[x+s*8.621,b,z-k*6.905];
         bar(U,W,[W[0],b,W[2]+.504],[U[0],a,U[2]+.504])
       }
     }
   }else{
     // Layered ceramic brow, stepped towards the central light court.
     for(let j=0;j<3;j++){
       const a=x+s*(j*3.182-3.764),H=y+3.262+j*1.286;
       const p=rectangle(a,z,5.033,15.285-j*.619,1.61,3);
       strip(m,p,H,.426,0xaa6446,stone);strip(far,p,H,.426,rim);
       cap(m,p,H+.426,rim,stone);cap(m,p,H,wood,oak);cap(far,p,H+.426,rim,plain);
       box(a,z,5.027,15.261-j*.619,H,H+.426,'roof');
       for(let k of S){
         let u=z+k*(k>0?6.091-j*.247:6.996-j*.391);
         built(m,a,y,u,.176,H-y,.173,brass,metal,'post')
       }
     }
     for(let j=P+2;j<t.n-2;j+=4){
       const eye=[x+s*8.57,z];
       panel(m,eye[0],levels[j]-.646,eye[1],1.483,.877,15.429,0xa45e43,stone);
       panel(far,eye[0],levels[j]-.648,eye[1],1.472,.892,15.423,0x994d37);
       panel(m,eye[0],levels[j]+.226,eye[1],1.631,.086,15.49,brass,metal)
     }
   }
 }

 function streetEnd(i){
   const y=levels[i],c=[night,cloth,blue,0x694d47,0x384a63][i];
   for(let s of S){
     let x=5.927*s,z=-13.351;
     // Small glazed end displays flank the rear doors. Their backs form a
     // ribbed gallery wall, seen through the stair from the main entrance.
     const w=3.734;
     built(f,x,y,z-1.213,w,3.971,.223,c,oak,'wall');
     for(let k=-8;k<=8;k++){
       let u=x+.202*k;
       ribbon(f,[u-.018,z-1.103],[u+.018,z-1.023],y+.158,y+3.871,wood,oak)
     }
     panel(f,x,y+2.739,z-.959,w-.036,.951,.131,c,metal);
     type(x,y+3.208,z-.874,3.341,.808,0,s===-1?'西廊   /   A 座':'东廊   /   B 座',(i+1)+' F     ·     '+labels[i].split(' · ')[0]);
     panel(f,x,y+2.744,z-.857,w-.173,.037,.038,warm,lit);
     const set=i===0?(s<0?['postcard','shell','jam']:['sunscreen','goggles','kit']):
       i===1?['coffee','juice','loaf']:i===2?['goggles','sun','socks']:i===3?['lamp','tea','soap']:['oil','glass','salt'];
     rounded(f,x,y,z,w-.28,.995,1.077,.397,rim,oak,3);
     panel(f,x,y+.993,z,w-.119,.071,1.136,brass,metal);
     box(x,z,w-.104,1.142,y,y+1.123,'counter');
     const cb=ctx.counter('廊下甄选',x,y,z,0,set.map((key,k)=>({key,x:(k-1)*.937,y:1.064,z:.009,scale:.918})));
     shops.push(['廊下甄选',x,y,z,0,set]);act(x,y,z+1.434,1.769,'廊下甄选 · 挑选商品',cb);
     for(let k of S)pendant(f,x+k*.977,levels[i+1]-.51,z,.933,.166)
   }
 }
 function envelope(t){
   const s=t.s,x=t.x,z=t.z,bottom=levels[P],top=levels[t.n-1];
   let facade=abs(x)+8.426;
   // Layering is outside the glazing. The skins of the two active sky rooms
   // are clear at eye level and each wall has a solid lower spandrel.
   if(v===0){
     for(let i=0;i<9;i++){
       const plane=(u,k)=>[s*(facade+.061+k*.439),L(bottom,top,u),z-7.302+i*1.658+u*1.446+k*.143];
       for(let j=0;j<3;j++){
         const u=j/3,w=(j+1)/3,A=plane(u,0),D=plane(w,0),G=plane(u,1),E=plane(w,1);
         m.face(A,D,E,G,i%4?rim:porcelain,metal);
         m.face(G,E,[E[0],E[1],E[2]-.084],[G[0],G[1],G[2]-.084],brass,metal)
       }
     }
   }else if(v===1){
     for(let j=P+2;j<t.n-2;j+=3){
       const y=levels[j];
       for(let k=0;k<14;k++){
         const fp=(u,l)=>[s*(facade+1.11+l*.169),y+.481*sin(tau*u+j*.3)+l*.291,z+(u-.5)*13.367];
         let a=k/14,b=(k+1)/14;
         m.face(fp(a,0),fp(b,0),fp(b,1),fp(a,1),rim,metal)
       }
     }
   }else if(v===2){
     for(let i of [-1,1]){
       let z1=z+i*6.88;
       panel(m,s*(facade+.179),bottom,z1,.316,top-bottom,.47,0x55708e,metal);
       panel(far,s*(facade+.152),bottom,z1,.217,top-bottom,.377,rim)
     }
     for(let j of [B-2,B+3]){
       let y=levels[j];
       const ring=rectangle(x,z,17.21,20.167,2.26,4);
       strip(m,ring,y-.643,.656,brass,metal)
     }
   }else{
     for(let face of S){
       for(let j=P+1;j<t.n-1;j+=3){
         const z1=z+face*10.44,y=levels[j];
         panel(m,x+s*.44,y-.714,z1,11.331,.679,.944,0xa66749,stone);
         panel(m,x+s*.44,y-.129,z1,11.83,.167,1.148,rim,metal);
         panel(far,x+s*.44,y-.653,z1,11.482,.677,.891,rim)
       }
     }
   }
 }

 for(let i=0;i<=P;i++){fascia(i);if(i<P){retail(i);streetEnd(i)}if(i<P-1)stair(i)}
 entrance();lantern();roofGarden();
 for(let t of towers){shellTower(t);envelope(t);callBank(t);salons(t);terrace(t)}
 skywalk();signs();
 return {name,levels,towers,podium:P,bridge:link,bridgeZ,shops,activities}
}
