// 双莓岛 | 双塔商廊. All coordinates in metres in the site frame.
// The host owns rendering, transforms, culling, registration and checkout.
function Podium10(ctx){
 'use strict';
 const {m,fine:f,far,group,box,at}=ctx;
 const {plain,brushed:metal,softGlass:clear,shadedGlass:blueGlass,luminous:lit,oak,travertine:stone,wool,lerp:L,hash}=R8;
 const {PI,sin,cos,abs,min,max,hypot,atan2}=Math,tau=2*PI,S=[-1,1];
 const v=ctx.variant&3;
 const [name,stamp,podium,floors,link,pitch,radius,offset,porcelain,rim,blue,cloth]=[
  ['云翼商廊','A I R   /   E X C H A N G E',4,[27,21],13,3.84,3.17,.36,0xd6d3cc,0x697d91,0x346595,0x805f53],
  ['镜泉双庭','O N S E N   /   A R C A D E',3,[18,24],10,3.78,6.17,1.16,0xd5cabc,0xa58061,0x456f9c,0x6d817f],
  ['港湾星门','C A P E   /   S I G N A L',5,[23,28],15,3.93,2.26,-.66,0xd1d8db,0x667d99,0x214b79,0x415976],
  ['赤霞叠院','M E S A   /   G A L L E R Y',4,[25,17],12,3.71,4.94,-1.09,0xd9c5b3,0xb67b5d,0x496584,0x936b5f]
 ][v];
 const bronze104=[0x497889,0xc19352,0x647892,0xa55e46][v];
 const P=podium,B=link-1,pearl=0xfaf3e3,brass=0xbca689,wood=0xb8a087,night=0x22374c,ink=0x1b2841,
       warm=0xffdc9d,light=0xffefd2,glass=0x96bce0,smoke=0x5b789c;
 const levels=[0];
 for(let i=1;i<max(...floors);i++)levels.push(levels[i-1]+(i===1?6.28:i<=P?5.08:i===B+1?5.02:pitch));
 const voidX=8.18,voidZ=9.21,runZ=-4.96,halfRun=1.471,bridgeZ=.95,halfBridge=2.744;
 const entryZ=17.49,door=4.86,towerX=16.876,inner=8.45,stopZ=-2.377,depth=1.76;
 const towers=S.map((s,i)=>({s,id:i?'B':'A',x:s*towerX,z:-1.04+s*offset,n:floors[i],
   open:Array.from({length:floors[i]},(_,j)=>j)}));
 // Reflection proxies use the same axes as the occupied bays.
 const volumes=Array.from({length:6},(_,i)=>{
   const t=towers[i];
   return t?new T.Vector4(t.x,t.z,8.32,levels[t.n-1]+2):new T.Vector4(0,0,0,-1)
 });
 const skin=skyGlazing10('podium/'+v,v+8,[0x695144,0x337c70,0x153f72,0x8f5542][v],volumes,
    [0xe4ab78,0xefdec7,0xb6d8ed,0xf2c9a4][v]);
 // Beyond the block the secondary frit replaces the detailed inner leaf.
 // The near coat remains optically clear from either side on all floors.
 const opticalOuter=R8.group('双塔 · 外景隔热层',m.parent),frit=R8.model(opticalOuter,false);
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
 function gaze(title,x,y,z,yaw,pitch,zoomable=false,scope104=false){
   let scale=1;
   const session={title,scope104,kind:'rest9',pad:true,buttons:[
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
   activities.push([x,y,z,title]);
   const a=ctx.action(x,y,z,r,title,fn);
   if(a&&r<=1.24)a.reach10=Interaction10.access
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
     studio.place('dish'+(v+(k>0?1:0))%4,x+k*.33,y+.7885,z,k*PI*.5,1)
   }
   box(x,z,3.022,1.463,y,y+.923,'seat');
   act(x,y,z+1.382*s,1.452,'双人茶桌 · 入座',()=>studio.taste(x,y,z,v))
 }
 // The lower storeys share a single structural ring around a five-sided
 // daylight route: front, two galleries, back and the ascending cross stair.
 const labels=['到达大厅 · 岛物与手信','风味餐饮 · 甜品','度假衣橱 · 户外','日用设计 · 花茶','光学与材料'];
 // The street edge is an extension of the occupied slab. The same polyline
 // trims the planting troughs, balustrade, underside, fascia and walk mesh.
 const alias=['AERO','HALO','CAPE','SOLA'][v];
 const limestone=[0xeeeae0,0xe9e5da,0xe1e8e7,0xe8d9c7][v];
 const champagne=[0xa99e88,0x97988b,0x8c9ba4,0xb69b85][v];
 const graphite=[0x37475a,0x3c514f,0x324857,0x554946][v];
 const ash=[0xbda68b,0xc2ad90,0xaba99b,0xc4a386][v];
 const facadeGlass=typeof Veranda10==='undefined'?skin.clear:Veranda10.glass(blueGlass,{
    x:world0.x,z:world0.z,rx:25.316,rz:17.74,angle:atan2(world1.x-world0.x,world1.z-world0.z),
    low:world0.y,high:world0.y+levels[P]
 });
 function outline(i,k){
   return rectangle(0,-(v===2?.193:0)*i,53.887-[.196,.603,.219,.61][v]*i,
     36.783-[.472,.659,.341,.862][v]*i,radius+.263*i,k)
 }
 function seaEdge(i){
   const [a,z]=outline(i,1)[1],p=[];
   // Flight: alternating swept edge. Spring: two rounded bays. Harbour:
   // unequal chamfers. Mesa: offset horizontal ledges stepping down the site.
   const parity=i%2?1:-1;
   for(let j=0;j<=24;j++){
     const u=1-j/12,x=a*u,r=abs(u),h=u*parity;
     const bulge=[
       .42+1.266*(.5+.5*sin(PI*h*1.217))+.808*r,
       .48+1.727*sin(PI*r)**2+.271*h,
       .337+1.428*min(1,max(0,1.47-2.12*abs(h-.475))),
       .471+1.524*(.5+.5*Math.tanh(9*(h-.217)))
     ][v];
     const depth=1.726+.217*(P-i)+bulge;
     const end=min(1,(1-r)*5.74),t=end*end*(3-2*end);
     p.push([x,z+depth*t])
   }
   return p
 }
 function slabOutline(i,k=6){
    const p=outline(i,k);if(!i)return p;
    p.splice(k+1,0,...seaEdge(i).slice(1,-1).filter((_,j)=>k>3||j%2===1));
    return p
 }
 function streetEdge(i,y){
   const p=seaEdge(i);
   const atX=x=>{
      const u=(1-x/p[0][0])*12,j=Math.floor(u);return lerp2(p[j],p[j+1],u-j)
   };
   for(let j=0;j<24;j++){
     const a=p[j],b=p[j+1];
     // Light stone nosing with a recessed aluminium drip on a darker soffit.
     edgeLine(m,a,b,y-.442,.151,.529,limestone,stone);
     edgeLine(f,a,b,y-.491,.11,.068,graphite,metal);
     if(i<P){
       ribbon(m,a,b,y+.088,y+1.127,glass,blueGlass);
       span(a,b,.119,y,y+1.177,'rail');
       edgeLine(f,a,b,y+1.113,.095,.063,champagne,metal);
       panel(f,a[0],y+.084,a[1],.052,1.033,.069,champagne,metal);
       panel(f,a[0],y+.068,a[1],.116,.101,.107,graphite,metal)
     }
     const back=17.49-.487*(i-1);
     // Narrow lined channels throw soft light along the real soffit.
     if(a[1]>back+.766&&b[1]>back+.766){
       const A=[a[0],a[1]-.258],D=[b[0],b[1]-.258];
       edgeLine(f,A,D,y-.555,.102,.06,graphite,metal);
       edgeLine(f,[a[0],a[1]-.294],[b[0],b[1]-.294],y-.563,.034,.014,light,lit)
     }
   }
   // The outer guard turns back into the curved end walls. The two
   // promenades remain connected across the full width of every floor.
   if(i<P)for(const s of S){
      const r=p[s>0?0:24],back=17.49-.487*i;
      const u=abs(r[0])-25.316+i*.3485+radius;
      const ex=[r[0],back-radius+Math.sqrt(max(0,radius*radius-u*u))-.037];
      rail(m,r,ex,y);
      // Low outer planting over the west or east quarter only. A second
      // shorter pocket shifts to the other side on the next storey.
      const side=s*(i%2?1:-1),j=side>0?12.94:4.19;
      gardenLip(i,s*j,side>0?4.446:3.627,y,atX)
   }
   if(i===P)for(const s of S)gardenLip(i,s*11.646,4.81,y,atX)
 }
 function gardenLip(i,x,w,y,point){
   // Canted trough mounted outside the glazing on a folded sill. Leaves are folded around a midrib and taper at tip.
   const seed=19*i+v*43+Math.round(x*4);
   const C=[0x527b6a,0x6a8e6c,0x839957,0x45695a];
   const anchor=(u,d)=>{let p=point(x+(u-.5)*w);return [p[0],p[1]-d]};
   const line=[0,1];
   for(const p of seaEdge(i)){
     const t=.5+(p[0]-x)/w;if(t>.001&&t<.999)line.push(t)
   }
   line.sort((a,b)=>a-b);
   for(let j=1;j<line.length;j++){
      const a=anchor(line[j-1],-.411),b=anchor(line[j],-.411),a1=anchor(line[j-1],-.048),b1=anchor(line[j],-.048);
      ribbon(m,a,b,y,y+.604,limestone,stone);ribbon(f,b1,a1,y,y+.604,ash,stone);
      f.face(V(a,.604+y),V(b,.604+y),V(b1,.604+y),V(a1,.604+y),0x455848,plain);
      const mid=lerp2(a,a1,.5),end=lerp2(b,b1,.5);
      beam(f,mid,end,y-.106,.497,.109,champagne,metal);
      span(mid,end,.442,y-.105,y+.644,'planter')
   }
   for(let k of [0,1])ribbon(f,anchor(k,-.411),anchor(k,-.048),y,y+.604,limestone,stone);
   for(let j=0;j<27;j++){
     const t=.064+.865*j/26,p=anchor(t,-.216-hash(seed,j)*.113);
     // Most growth stays above the rim; a few shoots trail over the lip.
     const turn=hash(j,seed)*tau,hang=j%4===1;
     const h=hang?.42+hash(j+8,seed)*.594:.29+hash(seed,j-6)*.462;
     const fn=(u,s)=>{
       const w=.087*s*sin(PI*u);
       return [p[0]+.313*sin(turn)*u+w*cos(turn),y+.609+(hang?.37*sin(PI*u)-h*u**2:h*u*(1.69-u))-.039*abs(s)*sin(PI*u),
          p[1]+(hang?.463*sin(u*1.73):.139*cos(turn)*u)-w*sin(turn)]
     };
     for(let a of S)for(let k=0;k<3;k++){
        const u=k/3,t=(k+1)/3;
        let b=fn(u,a),c=fn(t,a),d=fn(t,0),e=fn(u,0);
        if(k===2)f.face(e,b,d,d,C[j%4],plain);
        else f.face(b,c,d,e,C[j%4],plain)
     }
     if(hang&&j%8===1){
       const [xx,yy,zz]=fn(.937,0);
       for(let k=0;k<5;k++){
         const petal=(a,r)=>[xx+cos(a)*r,yy+sin(a)*r,zz+r*.489];
         f.face([xx,yy,zz],petal(k*1.257-.546,.055),petal(k*1.257,.091),petal(k*1.257+.546,.055),v===3?0xd3a193:0xfff1d0,wool)
       }
     }
     if(j%6===0){
       const q=fn(1,0);
       m.face([q[0]-.313,q[1]-.202,q[2]],q,[q[0]+.298,q[1]-.306,q[2]],[p[0],y+.494,p[1]],C[(j+1)%4],plain)
     }
   }
 }
 function shopfront(i,y,h){
   const front=entryZ-i*.487,back=-17.99+i*.487,X=25.316-i*.3485,end=X-radius;
   // The window line is set behind the face of every pier. The exposed
   // 38 cm returns are part of the wall and also stop the player.
   const shell=rectangle(0,-.25,X*2,35.48-i*.974,radius,7);
   const pier=(a,b)=>{
      beam(m,a,b,y,.448,h,limestone,stone);span(a,b,.448,y,y+h);
      edgeLine(f,a,b,y+.018,.471,.109,champagne,metal);
      edgeLine(f,a,b,y+h-.269,.46,.226,limestone,stone)
   };
   const window=(a,b,sill,head,div)=>{
      const n=Math.ceil(len(a,b)/div);
      span(a,b,.114,y,y+h,'glass');
      ribbon(m,a,b,y,y+sill,limestone,stone);
      ribbon(m,a,b,y+sill,y+head,0xa9cadd,facadeGlass);
      ribbon(m,a,b,y+head,y+h,limestone,stone);
      if(len(a,b)<1.61)return;
      for(let dy of [sill,head])edgeLine(f,a,b,y+dy-.046,.185,.092,champagne,metal);
      for(let k=0;k<n;k++){
        const p=lerp2(a,b,k/n);
        const angle=atan2(a[1]-b[1],b[0]-a[0]);
        panel(f,p[0],y+sill,p[1],.073,head-sill,.157,graphite,metal,angle)
      }
   };
   // End walls wrap the curved corners; alternate stone and glass in the
   // wings. The rear door stays exactly aligned with the axial stairs.
   each(shell,(a,b,j)=>{
     if(j===7||j===23)return;
     if(j===15||j===31){
       const count=6;
       for(let k=0;k<count;k++){
         const u=lerp2(a,b,k/count),t=lerp2(a,b,(k+1)/count);
         if((k+i+v)%3===1)pier(u,t);else window(u,t,.582,h-.72,2.415)
       }
     }else{
       const solid=(j%8<2||j%8>4);
       if(solid){
         const off=p=>[p[0]+.37*(p[0]<0?-1:1)*abs((abs(p[0])-end)/radius),p[1]+.37*(p[1]<0?-1:1)*abs((abs(p[1]+.25)-(front+.25-radius))/radius)];
         const u=off(a),t=off(b);
         ribbon(m,a,b,y,y+h,limestone,stone);ribbon(m,u,t,y,y+h,limestone,stone);
         m.face(V(a,y+h),V(b,y+h),V(t,y+h),V(u,y+h),limestone,stone);
         span(lerp2(a,u,.5),lerp2(b,t,.5),.41,y,y+h);
         if(j%8===1||j%8===5)ribbon(m,j%8===1?b:a,j%8===1?t:u,y,y+h,limestone,stone)
       }else{
         window(a,b,.644,h-.81,3);
         edgeLine(f,a,b,y+.581,.171,.1,champagne,metal);
         edgeLine(f,a,b,y+h-.87,.129,.089,graphite,metal)
       }
     }
   });
   for(const s of S){
     const A=u=>[s*u,front+.154],G=u=>[s*u,front];
     const R=u=>[s*u,back-.137];
     pier(R(3.675),R(7.947));pier(R(end-1.507),R(end));
     window([s*7.947,back],[s*(end-1.507),back],.797,h-.82,2.053);
     const jamb=i?5.09:door;
     pier(A(jamb),A(i?5.73:6.117));
     if(i){
        // A 2.71 m opening lands on the shared promenade.
        pier(A(8.44),A(9.832));
        built(m,6.998*s,y+3.18,front+.139,2.996,h-3.18,.437,limestone,stone,'lintel');
        for(let u of [5.793,8.377]){
           built(f,s*u,y,front+.092,.102,3.18,.237,champagne,metal,'post')
        }
     }else{
        window(G(6.117),G(8.31),.595,h-.657,1.41);
        pier(A(8.31),A(9.832));
     }
     // Street display glass aligns with the functioning merchandise cases.
     const width=min(18.878,end-.385);
     window(G(9.832),G(width),.206,3.646,1.799);
     pier(A(width),A(end));
     const reveal=(x,w)=>panel(f,s*x,y+.122,front+.38,w,h-.131,.053,champagne,metal);
     reveal(9.739,.06);reveal(width+.083,.048);
     // A few sun baffles sit within the stone return, outside the aisle.
     for(let k=0;k<5;k++){
        const u=8.539+.232*k;
        panel(f,s*u,y+.162,front+.509,.066,h-.29,.246,ash,oak,.331*s)
     }
     box(s*9.01,front+.49,1.149,.273,y+.14,y+h-.107,'fin');
     const step=front+.173;
     panel(f,s*(jamb+.086),y+.047,step+.219,.087,h-.073,.065,graphite,metal);
     panel(f,s*(jamb+.092),y+.219,step+.257,.024,2.681,.029,light,lit)
   }
   if(i){
     window([-5.09,front],[5.09,front],.648,h-.604,2.152);
     window([-3.675,back],[3.675,back],.669,h-.604,2.5);
   }else{
     built(m,0,4.782,front+.067,2*door, h-4.782,.513,limestone,stone,'lintel');
     built(m,0,3.763,back,7.35,h-3.763,.412,graphite,metal,'lintel')
   }
   const base=h-.423;
   for(let s of S){
     for(let z of [-11.43,.268,11.43]){
       for(let x of [10.318,22.213]){
         const u=x*s;
         built(m,u,y,z,.622,base,.669,limestone,stone,'post');
         panel(f,u,y+.019,z,.719,.29,.731,graphite,metal);
         panel(f,u,y+.316,z,.688,.082,.709,champagne,metal);
         panel(f,u,y+base-.124,z,.794,.144,.75,champagne,metal)
       }
       panel(f,s*16.266,y+base,z,12.685,.416,.337,limestone,stone)
     }
     for(let x of [10.318,22.213])panel(f,x*s,y+base,-.036,.327,.42,27.259,limestone,stone)
   }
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
     streetEdge(i,y);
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
   const farPath=slabOutline(i,3);
   strip(far,farPath,y-.49,.518,porcelain);
   if(i===P){cap(far,farPath,y,porcelain,plain);return}
   const h0=levels[i+1]-y;
   strip(far,farPath,y+.027,h0-.517,i%2?smoke:blue);
   shopfront(i,y,h0-.496)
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
     // Two doors face the lift lobby. Keep the cross-aisle, the complete
     // stair landing and the customer side of the till unobstructed.
     const bay=z-2.565;
     const titles=[['手信礼装室','镜头试用室'],['轻食备餐间','咖啡研习间'],['度假试衣室','浮潜装备间'],['香氛配样室','果园试味间'],['材料样本室','花艺研习间']];
     const stock=goods.length===3?goods.concat(goods[0]):goods;
     PlazaRooms1042.add(ctx,'salon'+i+j,x,y,bay,PI,{
       mode:'salon',title:titles[i][j],subtitle:['TRAVEL COLLECTION','TASTING ROOM','ISLAND STUDIO','SCENT & FLAVOUR','MATERIAL LAB'][i],
       hand:-S[j],index:i,stock,depth:bay-.304,
       trigger:[0,0,1.47],views:[['壁柜陈列',[0,1.519,2.974],[.257,1.56,.217],71],['岛台细节',[-.561,1.688,.514*(bay-.304)+.693],[-1.374,1.014,.514*(bay-.304)],57]]});
     PlazaRooms1042.add(ctx,'pause'+i+j,S[j]*19.171,y,-6.137,S[j]*PI/2,{
       mode:'library',title:i%2?'茶叙小间':'旅行阅览角',index:i,hand:S[j],trigger:[0,0,1.111],
       views:[['窗前茶叙',[-1.083,1.293,2.172],[0,.867,2.211],59],['旅行手册',[0,1.493,1.931],[0,1.423,.31],66]]});
     panel(f,x,y+.007,z-1.411,7.781,.005,6.331,0xb9ac9e,wool);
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
   // The lobby roof doubles as a rain porch. Its shaped steel rim follows
   // the two curved jambs to a flush threshold between the plaza bollards.
   const high=[4.28,4.067,4.216,4.207][v],cant=[.749,.589,.421,.584][v];
   const crown=(u,k)=>{
     const h=[1-u*u,cos(u*PI/2),1-abs(u),.69+.31*cos(u*PI)][v];
     return [6.307*u,high+cant*h+.124*(1-k),entryZ+.121+k*(4.214+.501*h)]
   };
   const register=ctx.skin(.316),bottom=p=>[p[0],p[1]-.316,p[2]];
   const slices=22;
   for(let i=0;i<slices;i++){
     const u=i/11-1,t=u+1/11;
     const a=crown(u,0),b=crown(t,0),c=crown(t,1),d=crown(u,1);
     register(a,b,c,d);
     m.face(a,b,c,d,limestone,stone);
     m.face(bottom(a),bottom(b),bottom(c),bottom(d),ash,oak);
     m.face(c,d,bottom(d),bottom(c),limestone,stone);
     if(!i)m.face(a,d,bottom(d),bottom(a),champagne,metal);
     if(i===slices-1)m.face(b,c,bottom(c),bottom(b),champagne,metal);
     const joist=(u,k,dy=0)=>{
       const p=crown(u,k);return [p[0],p[1]-.31+dy,p[2]]
     };
     // Exposed blades stop at the recessed drip channel.
     f.face(joist(u,.065),joist(u,.904),joist(u,.904,-.146),joist(u,.065,-.146),ash,oak);
     f.face(joist(u,.065,-.146),joist(u,.904,-.146),joist(u+.016,.904,-.146),joist(u+.016,.065,-.146),champagne,metal);
     for(let k of [.14,.815]){
        f.face(joist(u,k),joist(t,k),joist(t,k,-.157),joist(u,k,-.157),graphite,metal);
        f.face(joist(u,k,-.157),joist(t,k,-.157),joist(t,k+.013,-.157),joist(u,k+.013,-.157),light,lit)
     }
   }
   // A recessed bilingual enamel inlay is fixed to the transverse beam.
   const face=21.612,h=3.527;
   built(m,0,h,face-.131,10.617,.584,.295,limestone,stone,'lintel');
   built(m,0,h+.102,face-.178,4.51,.798,.396,graphite,metal,'sign');
   panel(f,0,h+.103,face+.022,4.553,.029,.024,champagne,metal);
   R8.plaque(group,0,h+.501,face+.036,name,alias+'    ·    '+stamp,3.014,0,{bg:'#2a414b',rim:'#b8af99',ink:'#faf5e9'});
   for(const s of S){
     const foot=5.423*s;
     for(let z of [18.196,21.396]){
       const height=crown(foot/6.307,z>20?.868:.14)[1]-.291;
       rounded(m,foot,0,z,.785,.326,.795,.168,graphite,metal,3);
       panel(f,foot,.317,z,.721,.08,.717,champagne,metal);
       built(m,foot,.389,z,.6,height-.388,.58,limestone,stone,'post');
       box(foot,z,.79,.797,0,.391,'post');
       for(let k of S)panel(f,foot+s*.302,.508,z+.137*k,.053,height-.687,.058,champagne,metal)
     }
     built(m,foot,h,19.793,.493,.362,4.311,limestone,stone,'lintel');
     for(const x of [10.17,21.918])plant(f,s*x,0,19.277,1.01,1.771);
     sofa(s*15.79,0,19.34,5.793,blue);
     act(s*15.79,0,20.657,1.842,'街角坐席 · 看街景',()=>gaze('到达广场',s*15.79,1.321,19.34,PI,-.09));
     panel(f,2.32*s,.007,16.014,.042,.012,12.432,champagne,metal);
     // The arcade stands on broad stone shoes. Beams cantilever from the
     // facade to the outside bearing and tie back to the paired piers.
     for(let x of [8.739,19.349]){
       const X=x*s,z=x<10?19.768:18.143;
       built(m,X,0,z,.702,.341,.698,graphite,metal,'post');
       built(m,X,.341,z,.553,5.144,.549,limestone,stone,'post');
       panel(f,X,.34,z,.635,.068,.615,champagne,metal);
       panel(f,X,5.329,z,.707,.163,.681,ash,oak);
       built(m,X,5.479,(z+11.43)/2,.521,.313,z-10.784,limestone,stone,'lintel')
     }
     // Staggered seam lines run into a flush boardwalk at the existing shops.
     const u=s*15.433;
     const apron=rectangle(u,19.914,16.052,4.649,1.151,7);
     cap(f,apron,.006,0xbcae98,R8.ipe);
     for(let i=-9;i<=9;i++)ribbon(f,[u+i*.744,17.702],[u+i*.744,22.128],.007,.013,champagne,metal);
     const z=21.023,x=24.189*s;
     rounded(m,x,0,z,4.958,.423,1.571,.751,limestone,stone,4);
     rounded(f,x,.406,z,4.822,.033,1.4,.682,0x405646,plain,4);
     box(x,z,4.901,1.46,0,.442,'planter');
     for(let i=-2;i<=2;i++)botanical(f,x+i*.812,.426,z+.113*sin(4*i),.591,.704+.48*cos(i*1.321+s));
   }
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
 // number for Lift10. Menus read the same programme as the brass directory.
 function callBank(t){
   const x=t.x,z=stopZ-depth,height=levels[t.n-1]+3.36;
   built(m,x,0,z-2.025,4.46,height,4.05,night,metal,'lift');
   const stops=levels.slice(0,t.n).map(h=>{
     const p=at(x,h,stopZ);
     return {x:p.x,y:p.y,z:p.z,yaw:front,pitch:-.059}
   });
   function floorName(i){
     return i<P?labels[i]:i===P?'天光花园 · 观景步道':i===B?'空中连廊 · 双塔餐席':i===t.n-1?'屋顶露台 · 望远镜':i===t.n-4?(t.s<0?'高层选物馆':'云端餐厅'):studio.label(t,i)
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
         (j+1)+'F　'+floorName(j),i===j?'当前层':j===B?'双塔连廊':studio.company(t,j)||'乘电梯前往',
         ()=>Lift10.ride({id:ctx.id+'_'+t.id,title:name+' · '+t.id+' 座',labels:t.labels.map((l,k)=>(k+1)+'F · '+l.split(' · ')[0]),from:level,to:j+1,
           stops,depth,half:1.086,clearance:z-(t.z-9.856)+.83,slack:1.045}),i===j
       ]))
     })
   }
   t.stops=stops;t.labels=t.open.map(floorName)
 }
 // Fold the outer curtain wall outwards in stepped stacks. Floors share
 // the wider contour at a step change so neither ledge has an open seam.
 function projection(t,i){
   if(i<=P||i>=t.n-1)return 0;
   const tier=Math.floor((i-P-1)/3);
   return [ [.21,1.11,.67,.41], [.42,1.02,.83,.28], [.82,.34,.25,1.16], [1.15,.79,.46,.13] ][v][(tier+(t.s>0?1:0))%4]
 }
 function towerPlan(t,low=false,out=0){
   let n=low?2:4,r=[1.725,3.025,2.156,2.65][v];
   // Each tower keeps a fixed inner chord for its bridge opening.
   const p=rectangle(t.x,t.z,2*(towerX-inner),19.712,r,n);
   return p.map(([x,z])=>{
     const u=abs(x)-towerX,h=(z-t.z)/9.856;
     x+=t.s*out*max(0,1-h*h*h*h)*max(0,u/8.426);
     if(v===0)return [x,z+max(0,u)*.106*h];
     if(v===1)return [x+t.s*max(0,u)*.083*(1-h*h),z];
     if(v===2)return [x,z-.141*u*(h>0?1:.19)*abs(h)];
     return [x,z+.366*h*cos(u*.33)]
   })
 }
 function shellTower(t){
   const outline=towerPlan(t),s=t.s,yTop=levels[t.n-1];
   for(let i=P;i<t.n-1;i++){
     const y=levels[i],h=levels[i+1]-y,reach=projection(t,i);
     const room=towerPlan(t,false,reach),distant=towerPlan(t,true,reach);
     const band=(i+v)%5===0;
     const pane=glazingBay10(s<0?0:1,y,h);
     each(room,(a,b,j)=>{
       const wall=abs(a[0]-s*inner)<.001&&abs(b[0]-s*inner)<.001;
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
       glazing(m,a,b,y,h-.328,2.19,.398);
       const inside=p=>[t.x+(p[0]-t.x)*.9981,t.z+(p[1]-t.z)*.9981];
       ribbon(frit,inside(a),inside(b),y+.394,y+h-.739,pane,skin.bay);
       if(len(a,b)>2.1){
         const dx=b[0]-a[0],dz=b[1]-a[1],L=len(a,b);
         const off=p=>[p[0]+.111*dz/L,p[1]-.111*dx/L];
         edgeLine(f,off(a),off(b),y+h-.594,.098,.054,band?brass:rim,metal);
         ribbon(f,a,b,y+.397,y+.427,brass,metal)
       }
     });
     if(i>P)sheet(m,towerPlan(t,false,max(reach,projection(t,i-1))),y,.328,porcelain,null,i===B||i===t.n-4?oak:plain);
     each(distant,(a,b)=>{
       ribbon(far,a,b,y,y+h-.487,pane,skin.bay);
       ribbon(far,a,b,y+h-.487,y+h,band?porcelain:rim,plain)
     });
     // Floor-edge brise soleil tied directly to each slab. Pigmented
     // soffits and a recessed night line remain readable at long range.
     if(i>P&&i!==B&&((i+t.s)%3===0||i===t.n-4)){
       const border=room.map(([x,z])=>{
         const u=max(0,(abs(x)-inner)/17);
         return [x+s*(.166+.691*u)*u,z+(z-t.z)*(.015+.052*u)]
       });
       joint(m,border,room,y-.081,y-.079,bronze104,metal);
       strip(m,border,y-.329,.251,porcelain,plain);
       joint(m,border,room,y-.331,y-.328,wood,oak);
       strip(f,border,y-.36,.024,warm,lit);
       strip(far,border,y-.326,.255,porcelain,plain);
       each(border,(a,b)=>span(a,b,.12,y-.36,y-.064,'brace'))
     }
   }
   const crown=towerPlan(t,false,projection(t,t.n-2));
   sheet(m,crown,yTop,.328,porcelain,null,oak);
   cap(far,towerPlan(t,true,projection(t,t.n-2)),yTop,porcelain,plain);
   each(crown,(a,b)=>rail(m,a,b,yTop));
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
     ribbon(m,[-inner,edge],[inner,edge],y,y+.491,night,metal);
     beam(m,[-inner,edge],[inner,edge],y+.407,.151,.121,brass);
     beam(m,[-inner,edge],[inner,edge],y+1.084,.094,.056,brass);
     beam(m,[-inner,edge],[inner,edge],y-.376,.149,.076,warm,lit);
     for(let j=0;j<16;j++){
       let a=(j/8-1)*inner,b=((j+1)/8-1)*inner;
       const u=[a,y+crest(a),edge],v1=[b,y+crest(b),edge];
       // End the glass collision at the lower eave of this bay; the
       // sloping roof skin closes the remaining wedge without projecting an
       // invisible wall above the bridge at its lower ends.
       span([a,edge],[b,edge],.132,y,min(u[1],v1[1])-.246,'glass');
       m.face([a,y+.491,edge],u,v1,[b,y+.491,edge],glass,skin.clear);
       far.face([a,y,edge],u,v1,[b,y,edge],smoke,metal);
       m.pole([a,y,edge],u,j%4?.042:.091,brass,metal,5);
       m.pole(u,v1,.099,porcelain,stone,4);
       if(s>0){
         const lip=u=>.267+max(0,1-(u/inner)**2)*[.97+.326*sin(u*.64),.48+.78*cos(u*.59)**2,1.44-.131*abs(u),.648+.474*sin(u*.86)][v];
         const k=[a,u[1],edge+lip(a)],l=[b,v1[1],edge+lip(b)],p=[b,v1[1],z-halfBridge-lip(-b)],q=[a,u[1],z-halfBridge-lip(-a)];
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
   bridgeSign(y);
   studio.bridge(y,z,crest);
   for(let s of S){
     panel(m,0,y+.007,z+s*1.796,w,.012,.049,brass,metal);
     panel(m,0,y+.009,z+s*1.693,w,.013,.017,warm,lit)
   }
   // Central two-metre band is clear all the way from lift A to lift B.
   act(0,y,z,1.932,link+'F · 天桥取景',()=>gaze(name+' · 城市天际线',0,y+1.74,z-1.952,0,-.16,true))
 }
 function terrace(t){
   const y=levels[t.n-1],x=t.x,z=t.z;
   studio.roof(t,y);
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
   act(X,y,Z-1.131,1.621,t.id+' 座 · 天台望远镜',()=>gaze(name+' · '+t.id+' 座望远镜',X,y+1.756,Z+.451,PI,-.273,true,true));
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
   PlazaRooms1042.add(ctx,'sky'+t.id,x,y,0,0,{mode:'top',hand:s,type:side?'gifts':'dining',high:true,
     title:side?'空中选物':'云端餐室',subtitle:side?'SKY COLLECTION':'DINING LOUNGE',stock:side?[
       ['postcard','lens','socks','kit'],['soap','tea','towel','flowers'],['goggles','shell','sun','water'],['postcard','jam','tea','lamp']][v]:[],
     trigger:[s*5.242,0,.936],views:[['靠窗席',[s*5.254,1.261,-1.06],[s*5.236,.934,.012],68],['陈列',[.516,1.535,2.057],[0,1.392,.416],71]]});
   PlazaRooms1042.add(ctx,'high'+t.id,s*19.171,y,-6.137,s*PI/2,{
     mode:'library',title:side?'旅行阅览角':'候餐茶席',index:side?0:1,hand:s,trigger:[0,0,1.111],
     views:[['城景席',[-1.071,1.276,2.181],[0,.846,2.211],55],['书墙',[0,1.512,1.931],[0,1.41,.31],69]]});
   plant(m,x-5.671*s,y,4.612,.767,1.327);
   sofa(x-4.886*s,y,-4.741,3.469,blue);
   act(x-4.886*s,y,-3.412,1.424,'临窗软椅 · 休息',()=>gaze('高处会客厅',x-4.886*s,y+1.414,-4.681,PI,-.109));
   for(let k of S)pendant(m,x+k*1.312,levels[i+1]-.346,3.061,.831);
   const h=levels[B];
   sofa(x+4.658*s,h,-2.877,3.966,cloth);
   act(x+4.658*s,h,-1.641,1.252,'连廊休息区 · 入座',()=>gaze('连廊休息区',x+4.658*s,h+1.35,-2.94,PI,-.169));
   plant(m,x+5.071*s,h,4.71,.684,1.119);
   bistro(x,h,5.183);
   studio.dining(t,h,levels[B+1]-h);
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
     PlazaRooms1042.add(ctx,'garden'+s,x,y,0,0,{mode:'top',hand:s,type:s<0?'teahouse':'bakery',
       title:s<0?'花园茶铺':'天光烘焙',subtitle:s<0?'TEA · GARDEN':'DAYLIGHT BAKERY',trigger:[s*5.242,0,1.057],
       views:[['靠窗席',[s*5.254,1.261,-1.06],[s*5.236,.934,.012],68],['水吧与出品',[.737,1.643,2.586],[0,1.448,.76],71]]});
     plant(f,x-s*5.331,y,3.721,.659,1.3)
   }
 }
 // Sky bridge and commercial arcade share one bilingual sign atlas.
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
 // The bridge carries a real hollow-edge girder with a subtly crowned
 // bottom flange. The address is engraved in a recessed reveal, leaving
 // the clear upper glazing and the central sightline unobstructed.
 function bridgeSign(y){
   for(let side of S){
     const edge=bridgeZ+side*halfBridge;
     const lo=u=>y-.716-[.329*(1-u*u),.233+.079*cos(PI*u*2),.47*(1-abs(u)),.267+.18*sin(u*PI)][v];
     const Q=(u,h,r)=>[u*inner,h,edge+side*r];
     for(let j=0;j<24;j++){
       const a=j/12-1,b=(j+1)/12-1;
       const u=Q(a,lo(a),.137),t=Q(b,lo(b),.137);
       const U=Q(a,y+.281,.137),T=Q(b,y+.281,.137);
       for(let batch of [m,far])batch.face(u,t,T,U,limestone,stone);
       m.face(u,t,Q(b,lo(b),-.363),Q(a,lo(a),-.363),champagne,metal);
       m.face(U,T,Q(b,y+.281,-.016),Q(a,y+.281,-.016),champagne,metal);
       const A=Q(a,lo(a)+.121,.154),D=Q(b,lo(b)+.121,.154);
       m.face(A,D,Q(b,lo(b)+.168,.154),Q(a,lo(a)+.168,.154),light,lit);
       if(!(j%3))box(inner*(a+.125),edge-side*.101,inner*.25+.021,.519,
        min(lo(a),lo(b),lo(a+.25))-.014,y+.306,'brace')
     }
     const pos=edge+side*.177;
     built(m,0,y-.607,pos,4.564,.759,.109,graphite,metal,'sign');
     type(0,y-.229,pos+.066*side,3.273,.725,side>0?0:PI,name,alias+'    /    '+link+' F');
     for(let s of S){
       panel(f,2.186*s,y-.511,pos+.059*side,.028,.552,.021,champagne,metal);
       // The soffit carries longitudinal warm-metal channels between haunches.
       for(let k=0;k<3;k++){
          const t=bridgeZ+side*(.369+.625*k);
          panel(f,s*4.211,y-.626,t,8.415,.106,.191,ash,oak)
       }
     }
   }
 }
 function storefront(i,j,x,y,z,title,c){
   const s=S[j],accent=[cloth,night,0x634637,blue,0x846e68][(i+j)%5];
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
   // Paired staff niches stop behind the clerk. Product keys still
   // belong to the original live counter and its existing price cards.
   for(const side of S){
     const X=x+2.085*side;
     for(let n=0;n<4;n++){
       const h=y+.543+n*.594;
       panel(f,X,h,z-1.956,1.599,.044,.505,brass,metal);
       panel(f,X,h-.024,z-1.773,1.527,.026,.038,warm,lit);
       for(let j of S){
         const u=X+.383*j;
         panel(f,u,h+.263,z-1.997,.735,.473,.338,(n+j)%2?accent:ash,oak);
         panel(f,u,h+.233,z-1.785,.209,.019,.095,champagne,metal);
         panel(f,u,h+.341,z-1.822,.154,.054,.017,pearl,plain)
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
   const U=s*14.341;
   const edge=entryZ-i*.487;
   // Address and sun shade are built into the shop transom.
   const head=y+3.174,depth=i?1.154:2.124;
   const width=min(8.097,2*(25.316-i*.3485-radius-.45-abs(U)));
   built(m,U,head-.391,edge+depth+.016,width+.18,.497,.192,graphite,metal,'sign');
   type(U,head-.144,edge+depth+.128,2.468,.453,0,title,brands[i][j]);
   built(m,U,head-.19,edge+depth*.5,width+.183,.184,depth,limestone,stone,'lintel');
   panel(f,U,head+.093,edge+depth+.014,width+.224,.029,.233,champagne,metal);
   for(let k=-5;k<=5;k++)panel(f,U+k*(width/11),head-.263,edge+depth*.456,.067,.085,depth*.855,ash,oak);
   panel(f,U,head-.269,edge+depth*.851,width-.21,.028,.063,light,lit);
   for(let k of S){
      const r=U+k*width*.432;
      f.pole([r,head+.896,edge-.021],[r,head-.012,edge+depth*.896],.021,champagne,metal,6)
   }
   for(let k of S){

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
     const p=rectangle(0,-.25,50.47,35.365,radius,6);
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
   let facade=abs(x)+9.575;
   // The outer fins and their slab ties stand clear of the stepped skin.
   for(let i=P;i<t.n;i+=2)for(let j of [-1,1])panel(m,s*(facade-.49),levels[i]-.204,z+j*5.98,1.511,.144,.149,rim,metal);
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

 const studio=PodiumOffices104.create(ctx,{name,v,towers,levels,P,B,bridgeZ,act});
 for(let i=0;i<=P;i++){fascia(i);if(i<P){retail(i);streetEnd(i)}if(i<P-1)stair(i)}
 entrance();lantern();roofGarden();
 for(let t of towers){shellTower(t);envelope(t);callBank(t);salons(t);terrace(t)}
 skywalk();signs();studio.finish();frit.end();
 detailCallbacks.push(camera=>{
   const dx=abs(camera.position.x-world0.x),dz=abs(camera.position.z-world0.z);
   const edge=opticalOuter.visible?36:42;
   opticalOuter.visible=hypot(max(0,dx-27),max(0,dz-13))>edge
 });
 return {name,levels,towers,podium:P,bridge:link,bridgeZ,shops,activities,offices:studio.site}
}

// 10.4.2 · Secondary rooms in the civic buildings. The guest, camera and
// walk tests use the very same surveyed coordinates, including turned sites.
// Only the structure is permanent. No table, shelf or sign allocates its
// own material/texture for every address at startup.
const PlazaRooms1042=(()=>{
 'use strict';
 const {sin,cos,max,min,abs,hypot,PI}=Math,TAU=2*PI,signs=[-1,1];
 const {brushed:metal,plain,oak,softGlass:clear,shadedGlass:veil,wool,luminous:lit}=R8;
 const pearl=0xfff2d8,paper=0xfffaf0,ash=0xe4bc8e,walnut=0x885034,brass=0xc99352,
   ink=0x173143,sea=0x246c6d,green=0x3d8364,copper=0xbd6349,light=0xffdfa2;
 const palettes=[sea,0x7f463f,0x324f74,0x477665,0x9f4c37,0x575481,0x2c617c,0x725347];
 const bySite=new Map(),live=new Set(),stats={loaded:0,released:0,active:0,peak:0};
 function add(ctx,key,x,y,z,a,cfg){
   let unit=bySite.get(ctx.id);
   if(!unit){
     unit={id:ctx.id,parent:ctx.group,at:ctx.at,rooms:[],variant:ctx.variant,anchor:ctx.at(0,0,0)};
     bySite.set(ctx.id,unit)
   }
   const c=cos(a),s=sin(a),pos=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u];
   const r={key,unit,x,y,z,a,cfg,pos,centre:ctx.at(x,y+1.446,z),fields:[],live:null};
   unit.rooms.push(r);
   const fix=(u,v,w,d,l,h,kind='wall',rot=0)=>{
     const p=pos(u,0,v);
     ctx.box(p[0],p[2],w,d,y+l,y+h,kind,a+rot)
   };
   // Register collision while building the site. Positions are reused by
   // the deferred fitout and stay authoritative after a detail eviction.
   function piece(tag,u,v,w,d,H,start=0,kind='wall'){
     r.fields.push({tag,u,v,w,d,H,start});fix(u,v,w,d,start,H,kind)
   }
   const k=cfg.mode,hand=cfg.hand;
   const theme=palettes[(unit.variant+(cfg.index||0)+((hand||1)>0?2:0))%8];
   const main=(u,h,v,w,H,d,t,m=plain,rot=0)=>ctx.m.panel(...pos(u,h,v),w,H,d,t,m,0,[0,a+rot,0]);
   if(k==='salon'){
     const {depth:L,index:i}=cfg;
     piece('stock',0,.317,5.988,.622,2.943);
     for(const j of signs){
       piece('divider',j*3.066,L*.51,.119,L*.982,3.362);
       piece('return',j*2.242,L,1.764,.144,3.362)
     }
     piece('lintel',0,L,2.783,.16,3.362,2.583);
     piece('island',-1.374,.514*L,1.611,.846,1.302);
     piece(i===2?'fitting':'seat',1.932,.512*L,1.291,.829,i===2?2.374:.94,0,'seat');
     // The outer showcase shares the booth wall and faces the atrium.
     const h=cfg.hand;
     piece('jewel',-h*3.374,L*.524,.489,1.868,1.84);
   }else if(k==='top'){
     const d=cfg.high?.388:.77;
     piece('service',0,d,5.839,.887,2.935);
     piece('console',0,d-.765,3.787,.639,1.236,0,'display');
     piece('header',0,d+2.854,5.901,.376,2.981,2.481);
     for(const j of signs){
       piece('screen',3.011*j,d+.414,.142,.907,2.96);
       piece('jamb',2.843*j,d+2.859,.115,.128,2.93);
       piece('brace',j*2.738,d+1.283,.137,3.278,2.935,2.691)
     }
     piece('booth',hand*5.726,-1.212,2.94,.931,2.413,0,'seat');
     piece('privateTable',hand*5.242,-.135,1.849,.771,1.193,0,'desk')
   }else if(k==='library'){
     piece('books',0,.197,3.263,.39,2.551);
     piece('reading',0,2.193,1.423,1.043,.833,0,'desk');
     for(const j of signs)piece('stool',1.128*j,2.197,.683,.71,.939,0,'seat')
   }else if(k==='art'){
     piece('wall',0,0,4.511,.234,3.306);
     piece('wing',cfg.hand*2.174,1.461,.147,2.762,3.306);
     piece('process',.049,1.621,2.32,.833,1.328,0,'desk')
   }else if(k==='cloak'||k==='foyer'||k==='costume'||k==='lighting'){
     piece('wall',0,0,3.91,.153,2.955);
     piece('wing',cfg.hand*1.912,.992,.105,1.893,2.955);
     if(k==='costume'||k==='cloak')piece('rail',0,.412,3.483,.681,2.264);
     else piece('process',0,.489,3.612,.772,1.645,0,'desk');
     if(k==='foyer')piece('seat',.052,2.021,2.512,.768,.766,0,'seat');
     if(k==='cloak')piece('counter',-.237*cfg.hand,2.17,2.579,.756,1.129,0,'counter')
   }else if(k==='programme'||k==='welcome'){
     piece('counter',0,0,3.362,.869,1.139,0,'counter');
     piece('directory',1.827*cfg.hand,-.194,.204,.849,2.771)
   }else if(k==='boats'||k==='birds'){
     piece('field',0,0,1.693,.646,k==='boats'?2.116:1.681,0,'exhibit')
   }else if(k==='tea'){
     piece('teapot',0,0,.697,.732,.809,0,'seat')
   }else if(k==='kiosk'){
     // Keep the open central slot and side access behind the real till.
     for(const j of signs)piece('provisions',j*1.11,-1.854,.898,.404,1.934,0,'cabinet')
   }
   // Cabinet backs, glazed returns and transoms remain in the host
   // building mesh. At the opposite end of an atrium a visitor still
   // sees room depth, openings and the back of a fitted display.
   for(const {tag,u,v,w,d,H,start} of r.fields){
     if(tag==='stock'){
       main(u,1.445,.093,5.941,2.89,.131,theme,plain);
       main(u,.441,.311,5.434,.804,.605,theme,oak)
     }else if(tag==='divider')main(u,H*.396,v,w-.043,H*.733,d,0x92c1be,clear);
     else if(tag==='console')main(u,.382,v,w-.069,.741,d-.073,theme,oak);
     else if(tag==='return')main(u,H*.5,v,w,H,d,theme,plain);
     else if(tag==='lintel')main(u,(H+start)*.5,v,w,H-start,d,walnut,oak);
     else if(tag==='wall')main(u,H*.5,v,w,H,d,k==='art'?pearl:theme,k==='art'?plain:oak);
     else if(tag==='wing')main(u,H/2,v,w,H,d,0x7eb9b7,veil);
     else if(tag==='screen')main(u,H*.495,v,.056,H-.068,d,0xacced0,clear);
     else if(tag==='books')main(u,H/2,v-.16,w,H,.086,theme,plain);
     else if(tag==='service'){
       main(u,1.386,v-.335,5.648,2.77,.137,theme,oak);
       main(u,.477,v,5.462,.895,.663,ink,metal);
       main(u,2.824,v,5.783,.146,.856,walnut,oak)
     }else if(tag==='counter')main(u,.546,v,w-.132,.816,d-.097,theme,plain);
     else if(tag==='provisions')main(u,.902,v-.167,w,1.818,.051,walnut,oak);
     else if(tag==='directory'){
       main(u,1.385,v,.169,2.77,.871,theme,wool);
       fix(u-hand*.936,v+.441,2.014,.126,2.152,2.756,'lintel')
     }
   }
   return r
 }
 function materialise(r){
   const {unit,cfg,pos}=r,{mode,index=0,hand=1}=cfg,seed=unit.variant+index;
   const col=palettes[(seed+(hand>0?2:0))%8];
   const group=R8.group('室内 · '+cfg.title,unit.parent,r.x,r.y,r.z,r.a);
   const q=R8.model(group,false),details=[],labels=[],stock=new Map();
   const panel=(u,h,v,w,H,d,c,m=plain,yaw=0,round=0)=>q.panel(u,h,v,w,H,d,c,m,round,yaw?[0,yaw,0]:null);
   const post=(p,e,w,c=brass,m=metal,n=6)=>q.pole(p,e,w,c,m,n);
   const disc=(u,h,v,r,H,c,m=plain,n=14)=>q.disc(u,h,v,r,H,c,m,n);
   function lathe(u,y,v,profile,c,m=plain,n=18){
     const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
     q.primitive(g,u,y,v,1,1,1,c,m);g.dispose()
   }
   function line(u,h,v,w,a=0){
     panel(u,h,v,w,.044,.107,brass,metal,a);panel(u,h-.026,v,w-.018,.012,.08,light,lit,a)
   }
   function label(u,h,v,w,a,text,sub){labels.push([u,h,v,w,a,text,sub])}
   function framed(u,h,v,w,a,idx){
     const at=d=>[u+d*sin(a),h,v+d*cos(a)],H=w*9/16;
     panel(...at(0),w+.161,H+.167,.093,walnut,oak,a);
     panel(...at(.052),w+.127,H+.134,.027,brass,metal,a);
     panel(...at(.071),w+.087,H+.084,.024,paper,plain,a);
     if(typeof Art103!=='undefined'&&Art103.cache.size){
       const list=Array.from(Art103.cache.keys()).sort((a,b)=>a-b);
       const key=list[(idx+13*unit.variant+index*5)%list.length];
       const piece=Art103.print(group,key,...at(.091),w,H,a);
       piece.userData.plazaShared=true
     }
     line(at(.088)[0],h+H/2+.11,at(.088)[2],w*.803,a)
   }
   function sample(id,u,h,v,a=0,mult=.8){
     if(!stock.has(id))stock.set(id,[]);
     stock.get(id).push([u,h,v,a,mult])
   }
   // Borrow stock meshes from the catalogue. Do not register sample objects
   // as new tills, expand a second inventory or dispose shared geometry.
   function products(){
     if(!partial9.shopfront?.product)return;
     const matrix=new T.Matrix4(),scale=new T.Vector3();
     for(const [id,list] of stock){
       const product=partial9.shopfront.product(id);
       for(const item of product.display?product.display(null,false):product.detail){
         const o=new T.InstancedMesh(item.g,item.m,list.length);
         for(let i=0;i<list.length;i++){
           const [x,y,z,a,f]=list[i];
           matrix.makeRotationY(a);matrix.scale(scale.setScalar(f));matrix.setPosition(x,y,z);o.setMatrixAt(i,matrix)
         }
         o.userData.plazaShared=true;o.name='展陈副样 · '+id;o.receiveShadow=true;o.computeBoundingSphere();group.add(o)
       }
     }
   }
   function binder(x,y,z,i,a=0){
     const f=.259+.094*R8.hash(seed+i,21),t=[col,ink,ash,pearl,copper,green][i%6];
     const point=(u,h,v)=>[x+u*cos(a)+v*sin(a),y+h,z+v*cos(a)-u*sin(a)];
     panel(...point(0,f/2,0),.102,f,.241,t,wool,a);
     panel(...point(0,f*.651,.122),.072,.064,.008,t===pearl?walnut:pearl,plain,a);
     panel(...point(0,f*.146,.124),.097,.013,.006,brass,metal,a)
   }
   function vase(x,y,z,s=1){
     lathe(x,y,z,[[0,0],[.077,0],[.116,.085],[.079,.189],[.039,.222],[.032,.281],[.028,.282],[.026,.194]].map(([a,b])=>[a*s,b*s]),col);
     for(let i=0;i<7;i++){
       const a=i*2.4+seed,b=.426+.141*sin(i*2.17),dx=cos(a),dz=sin(a);
       const P=(r,l,t=0)=>[x+s*(dx*r-t*dz),y+s*l,z+s*(dz*r+t*dx)];
       const tip=P(.191,b+.241);post(P(0,.26),tip,.004*s,green,plain,4);
       for(let j of signs)q.face(P(.074,.339),P(.171,b+.073,.049*j),P(.294,b+.162),P(.178,b+.104),j===1?0x50783f:0x98ac6e,plain);
       for(let k=0;k<5;k++){
         const g=k*TAU/5;
         const p=(l,t,h)=>[tip[0]+s*(cos(g)*l-sin(g)*t),tip[1]+s*h,tip[2]+s*(sin(g)*l+cos(g)*t)];
         q.face(tip,p(.049,.036,.029),p(.085,0,.041),p(.047,-.031,.051),i%2?pearl:0xee9675,plain)
       }
       disc(tip[0],tip[1]+s*.017,tip[2],.021*s,.029*s,0xebad48,plain,6)
     }
   }
   function tea(x,y,z){
     disc(x,y+.013,z,.271,.026,walnut,oak,24);
     lathe(x,y+.026,z,[[0,0],[.071,0],[.115,.058],[.109,.114],[.079,.149],[.07,.165],[.017,.178],[.023,.211],[0,.212]],col);
     disc(x,y+.179,z,.082,.008,brass,metal);
     q.pipe([[x+.081,y+.143,z],[x+.166,y+.164,z],[x+.192,y+.106,z],[x+.093,y+.069,z]],.014,walnut,oak,6,11);
     q.pipe([[x-.084,y+.085,z],[x-.142,y+.111,z],[x-.17,y+.184,z],[x-.206,y+.191,z]],.017,col,plain,6,11);
     for(let j of signs){
       const a=x+j*.114,b=z+.171;
       disc(a,y+.032,b,.071,.012,pearl,plain);
       lathe(a,y+.038,b,[[0,0],[.033,0],[.056,.051],[.054,.056],[.049,.056],[.025,.009],[0,.009]],pearl);
       disc(a,y+.081,b,.046,.004,0x984d21)
     }
   }
   function luggage(u,y,z,t=1){
     panel(u,y+.376*t,z,.491*t,.641*t,.299*t,0x9e4e37,wool,0,.051*t);
     for(let j of signs){
       panel(u+.137*j*t,y+.375*t,z,.033*t,.627*t,.304*t,walnut,oak);
       panel(u+.083*j*t,y+.788*t,z-.089*t,.022*t,.224*t,.021*t,brass,metal);
       disc(u+.17*j*t,y+.034*t,z,.039*t,.062*t,ink,metal,8);
       panel(u+.139*j*t,y+.487*t,z+.156*t,.069*t,.044*t,.022*t,brass,metal)
     }
     panel(u,y+.906*t,z-.086*t,.201*t,.038*t,.044*t,ink,metal)
   }
   function folio(u,y,z,n,a=0){
     for(let i=0;i<n;i++){
       const h=y+i*.045;
       panel(u,h+.021,z,.374,.038,.241,i%2?pearl:ash,plain,a+.041*i);
       panel(u,h+.041,z,.381,.007,.248,i%2?copper:col,wool,a+.041*i)
     }
   }
   function spotlights(u,y,z,w){
     for(let j of signs){
       const X=u+j*w*.357;panel(X,y-.063,z,.071,.126,.071,brass,metal);
       disc(X,y-.18,z,.074,.122,ink,metal,9);
       disc(X,y-.246,z,.063,.013,light,lit,10)
     }
   }
   function bench(u,v,w,d,front=true){
     panel(u,.171,v,w-.22,.324,d-.159,walnut,oak);
     panel(u,.294,v,w,.097,d,brass,metal);
     for(let j of signs){
       const x=u+j*w*.241;
       panel(x,.427,v,w*.477,.208,d-.044,col,wool,0,.063);
       if(front){
         panel(x,.683,v-.368,w*.477,.527,.176,col,wool,0,.061);
         panel(x+j*w*.096,.673,v-.186,w*.285,.311,.149,j===1?pearl:ash,wool,.265*j,.047)
       }
     }
   }
   function table(u,v,w,d,y){
     for(let j of signs){
       const X=u+j*w*.388;
       post([X,0,v-.314*d],[X,y-.066,v-.201*d],.037,brass);
       post([X,0,v+.314*d],[X,y-.066,v+.201*d],.037,brass);
       panel(X,y-.089,v,.086,.071,.691*d,walnut,oak)
     }
     panel(u,y-.035,v,w,.07,d,ash,oak,0,.018)
   }
   const offset=(u,z,angle,d)=>[u+d*sin(angle),z+d*cos(angle)];
   function archive(u,v,w,H,divider=false){

     for(let j of signs)panel(u+j*(w/2-.036),H/2,v,.062,H,.38,walnut,oak);
     for(let i=0;i<5;i++){
       const y=.317+.431*i;
       panel(u,y-.016,v,w,.032,.381,ash,oak);line(u,y-.051,v+.123,w-.127);
       for(let j=-2;j<=2;j++)binder(u+j*.118+(i%2?.814:-.814),y,v+.02,i*5+j+3);
       if(i%2)folio(u-.6,y,v,3);else folio(u+.641,y,v,2)
     }
     label(u,H-.214,v+.047,min(2.96,w-.258),0,cfg.title,divider?'FILM   /   ARCHIVE':'READ   /   PAUSE')
   }
   function supplies(u,v,h,a=0){
     for(let j=0;j<5;j++){
       const X=u+.121*j-.181;
       panel(X,h+.049,v+.021*j,.104,.098,.204,[sea,ash,copper,ink,green][j],wool,a);
       panel(X,h+.103,v+.021*j,.06,.01,.146,pearl,plain,a)
     }
   }
   function rig(u,y,v,side){
     // Optical barrel, sunshade, collar, angled tripod and controls.
     const h=y+.562;
     for(let i=0;i<3;i++){
       const a=i*TAU/3;
       post([u+.243*cos(a),y,v+.221*sin(a)],[u,h,v],.016,ink);
       post([u+.158*cos(a),y+.194,v+.146*sin(a)],[u,y+.151,v],.011,silver)
     }
     disc(u,h,v,.079,.055,ink,metal);
     post([u-.108,h+.137,v],[u+.143,h+.137,v],.127,col,metal,16);
     post([u+.134*side,h+.137,v],[u+.223*side,h+.097,v],.146,ink,metal,16);
     post([u+.231*side,h+.095,v],[u+.236*side,h+.093,v],.119,0xaedbdb,metal,18);
     for(let j of signs)post([u+j*.12,h+.119,v-.106],[u+j*.143,h+.127,v-.171],.026,brass)
   }
   const silver=0xa4b9ba;
   function rail(u,v,w,h){
     for(let j of signs){
       const x=u+j*(w*.5-.096);
       post([x,.051,v],[x,h,v],.022);
       disc(x,.042,v,.143,.075,walnut,oak)
     }
     post([u-w*.5,h,v],[u+w*.5,h,v],.021);
     for(let i=-3;i<=3;i++){
       const X=u+i*.423,colour=[0xe8c283,pearl,0xa85d44,sea,0x5d7f98,0xac8471,pearl][i+3];
       q.pipe([[X,h-.147,v],[X,h-.04,v],[X-.034,h+.029,v],[X+.022,h+.048,v],[X+.042,h+.011,v]],.009,brass,metal,5,8);
       const P=(t,j,d)=>[X+j*t*.169+d*.008,h-.118-.093*t,v+d*t*.191-j*.076*t];
       for(const j of signs){
         post([X,h-.106,v],P(1,j,j),.016,ash,oak);
         // Curved shoulders and pleated hems share a continuous section.
         const point=(i,t)=>{
           const a=TAU*i/14,w=(.113+.052*cos(t*PI*2)+.007*cos(a*7)),d=.162+.042*sin(PI*t);
           return [X+w*cos(a)+.016*sin(6*t),h-.168-1.034*t-.078*abs(cos(a))+.031*cos(3*a)*t,v+d*sin(a)-w*cos(a)*.539]
         };
         for(let b=0;b<7;b++)for(let t=0;t<4;t++){
           const k=b+(j===1?7:0),A=point(k,t/4),B=point(k+1,t/4);
           q.face(A,B,point(k+1,(t+1)/4),point(k,(t+1)/4),colour,wool)
         }
         post([X+j*.104,h-.218,v],[X+j*.151,h-.714,v-j*.086],.058,colour,wool,7)
       }
     }
     panel(u,.203,v,w-.032,.121,.58,ash,oak);
     if(mode==='cloak')for(let j of signs)luggage(u+j*.767,.264,v,.816);
     else for(let j of signs)folio(u+.819*j,.264,v,4)
   }
   function samplesOnWall(){
     const v=.336;
     for(let j of signs){
       panel(j*2.767,1.456,v,.091,2.695,.556,col,metal);
       panel(j*2.766,1.445,v+.286,.029,2.672,.033,light,lit)
     }
     for(let j=-4;j<=4;j++)panel(j*.577,1.515,.161,.532,2.805,.046,j%2?walnut:col,j%2?oak:wool);

     for(let j=0;j<6;j++){
       const x=(j-2.5)*.9;
       panel(x,.451,v+.288,.874,.725,.027,ash,oak);
       panel(x,.713,v+.316,.228,.021,.039,brass,metal)
     }
     panel(0,.866,v,5.632,.067,.596,pearl,plain);
     panel(0,2.67,v-.099,4.181,.484,.106,ink,metal);
     label(0,2.673,v-.04,3.924,0,cfg.title,cfg.subtitle);
     const keys=cfg.stock;
     if(index===2&&cfg.hand===1){
       for(let j=-1;j<=1;j++)sample(keys[j+1],1.473*j,.8995,v+.041,0,1.036)
     }else{
       for(let j of signs){
         panel(1.52*j,1.561,v,2.02,.059,.576,ash,oak);line(1.52*j,1.524,v+.202,1.951);
         for(let k of [0,1]){
           const X=(1.063+.907*k)*j;
           sample(keys[k+(j===1?2:0)],X,.8995,v+.051,0,.921)
         }
         if(index===0||index===3){
           for(let k=0;k<5;k++)binder(1.472*j+(k-2)*.137,1.591,v,k+1)
         }else if(index===1){
           for(let k=0;k<4;k++){
             const x=j*1.569+(k-1.5)*.328;
             disc(x,1.774,v,.129,.367,k%2?col:walnut,plain,16);
             disc(x,1.972,v,.138,.032,brass,metal,16);
             panel(x,1.759,v+.125,.111,.137,.009,pearl,plain)
           }
         }else folio(1.539*j,1.591,v,4)
       }
       vase(0,.8995,v+.017,1.367)
     }
     line(0,2.971,.337,5.846)
   }
   function atelier(u,y,v,kind){
     if(kind==='print'){
       for(let j of signs){
         const x=u+j*.476;
         panel(x,y+.381,v,.052,.766,.056,ink,metal);
         post([x,y+.127,v+.063],[x,y+.483,v+.063],.023,brass)
       }
       panel(u,y+.732,v,.981,.089,.109,ash,oak);
       for(let h of [.183,.322])post([u-.546,y+h,v],[u+.555,y+h,v],.069,ink,metal,13);
       q.hoop(u+.587,y+.323,v,.189,.016,brass,metal,'x',16);
       for(let j of signs)post([u+.588,y+.323,v],[u+.588,y+.323+.182*j,v],.012);
       panel(u,y+.206,v+.026,.906,.028,.572,pearl,plain);
       folio(u-.834,y,v,4);
       for(let j=-1;j<=1;j++)disc(u+.869,y+.064,v+j*.154,.062,.127,[col,copper,green][j+1])
     }else if(kind==='glass'){
       for(let i=0;i<5;i++){
         const x=u+(i-2)*.396,h=.396+.219*sin(1.871*i);
         lathe(x,y,v,[[0,0],[.112,0],[.146,h*.228],[.14,h*.522],[.051,h*.764],[.038,h],[.029,h],[.025,h*.756]],[sea,0xc16841,0x406797,green,0xca965b][i],i%2?metal:veil,19);
         disc(x,y+h,v,.044,.017,brass,metal)
       }
     }else if(kind==='lighting'){
       for(let j of [-1,0,1])rig(u+j*1.001,y,v,j>0?-1:1)
     }else{
       folio(u-.836,y,v,3);vase(u+.801,y,v,.81);
       for(let j=-2;j<=2;j++)binder(u+j*.135,y,v,j+3)
     }
   }
   function station(u,z,w,d){
     panel(u,.089,z,w-.223,.171,d-.164,ink,metal);

     for(let i=-10;i<=10;i++)panel(u+i*(w-.337)/20,.527,z+d*.5-.041,.047,.708,.046,i%5?ash:brass,i%5?oak:metal);
     panel(u,.982,z,w,.106,d,pearl,plain,0,.041);
     line(u,.911,z+d*.5-.062,w-.232);
     if(mode==='cloak'){
       folio(u-.748,1.035,z,2);luggage(u+.735,1.035,z,.436)
     }else{
       vase(u-1.203,1.035,z,.728);
       folio(u+.979,1.035,z,4);
       for(let i of signs){
         const x=u+.326*i;
         panel(x,1.138,z,.06,.2,.058,brass,metal);
         panel(x,1.294,z,.39,.276,.039,ink,metal);
         panel(x,1.26,z+.023,.324,.125,.017,col,metal);
         label(x,1.189,z+.04,.318,0,i>0?'02':'01',mode==='welcome'?'GUIDE':'PASS');
         for(let k=0;k<5;k++)panel(x,1.235+.018*k,z+.033,.231-.034*k,.007,.006,k===1?light:pearl,k===1?lit:plain);
         for(let j of signs)panel(x,1.156,z+j*.207,.33,.098,.156,walnut,oak)
       }
       for(let j of signs){
         const x=u+j*.326;
         panel(x,1.219,z+.22,.159,.005,.013,ink,metal);
         panel(x,1.217,z+.267,.139,.005,.081,pearl,wool,-.07);
         panel(x+.027,1.222,z+.287,.073,.004,.011,copper,plain)
       }
     }
   }
   function modelBoat(u,y,v){
     for(let j of signs)panel(u+.356*j,y+.082,v,.117,.161,.241,walnut,oak);
     const p=(a,h,w)=>[u+.69*cos(a)*(1+h*.183),y+.118+h*.212+.075*cos(a*2),v+.216*w*sin(a)];
     for(let i=0;i<24;i++){
       const a=TAU*i/24,b=TAU*(i+1)/24;
       for(const [h,t,l,g,c] of [[0,.41,.61,.851,ink],[.41,.494,.851,.912,brass],[.494,1,.912,1,col]])
         q.face(p(a,h,l),p(b,h,l),p(b,t,g),p(a,t,g),c,plain);
       const pt=p(a,1,1);
       q.face(pt,p(b,1,1),[u,y+.309,v],[u,y+.309,v],ash,oak)
     }
     post([u,y+.309,v],[u,y+1.308,v],.019,walnut,oak);
     for(let j of signs)for(let n=0;n<6;n++){
       const sail=(a,b)=>[u+j*(.038+a*.47*(1-b*.952)),y+.47+b*(j===1?.772:.576),v+.111*sin(PI*a)*(1-b)];
       q.face(sail(n/6,0),sail((n+1)/6,0),sail((n+1)/6,1),sail(n/6,1),j>0?pearl:copper,wool)
     }
   }
   function service(u,v,style){
     const baked=style==='bakery',teahouse=style==='teahouse',goods=style==='gifts';
     const colour=baked?0xa35b39:teahouse?0x285e57:goods?0x386279:0x6e4046;
     // The reverse face is the arrival wall. Its return lights and
     // exhibition correspond to the tea room, bakehouse or upper salon.

     for(let j of signs){
       const x=u+2.745*j;
       panel(x,1.374,v,.151,2.75,.812,walnut,oak);
       panel(x,1.374,v+.391,.055,2.672,.033,light,lit);
       for(let k=0;k<5;k++)panel(u+j*(2.007+.151*k),1.345,v-.419,.061,2.533,.093,k%2?brass:ash,k%2?metal:oak)
     }
     framed(u,1.628,v-.467,1.668,PI,teahouse?7:baked?14:goods?4:11);
     panel(u,2.512,v-.413,3.653,.523,.132,ink,metal);
     label(u,2.517,v-.493,2.531,PI,cfg.title,cfg.subtitle);

     for(let i=0;i<9;i++){
       const x=u+(i-4)*.592;
       panel(x,.477,v+.327,.573,.731,.031,ash,oak);
       panel(x,.696,v+.373,.213,.023,.057,brass,metal)
     }
     panel(u,.945,v,5.552,.079,.771,pearl,plain);

     line(u,2.747,v+.322,5.612);
     // The upper rail is carried by the return screens. No floating canopy.
     for(let j of signs){
       panel(u+j*2.738,2.843,v+1.274,.119,.143,3.332,walnut,oak);
       panel(u+j*2.738,2.755,v+1.232,.045,.025,2.829,light,lit)
     }
     panel(u,2.861,v+2.862,5.886,.207,.335,colour,metal);
     label(u,2.853,v+3.038,2.473,0,cfg.title,cfg.subtitle);
     for(let i=-2;i<=2;i++)spotlights(u+i*1.101,2.764,v+2.86,.623);
     for(let j of signs){
       const X=u+j*1.851;
       for(let n=0;n<2;n++){
         const h=1.603+n*.559;
         panel(X,h,v+.049,1.442,.059,.626,ash,oak);line(X,h-.039,v+.267,1.338);
         for(let l of signs)panel(X+l*.692,h-.281,v+.05,.031,.552,.562,brass,metal)
       }
     }
     if(baked){
       // Twin deck oven with insulated jambs, glazed doors, stone soles
       // and half-withdrawn racks. Proofing trays go on the open shelves.
       panel(u,1.698,v-.194,1.892,1.377,.154,ink,metal);
       for(const dx of [-.899,.651,.899])panel(u+dx,1.698,v+.112,.095,1.377,.51,silver,metal);
       for(let j=0;j<=2;j++)panel(u-.131,1.078+.602*j,v+.101,1.506,.102,.54,ink,metal);
       panel(u+.762,1.698,v+.271,.302,1.377,.094,ink,metal);
       for(let i of [0,1]){
         const Y=1.381+i*.591;

         panel(u-.131,Y,v-.105,1.378,.354,.035,0x45302a,plain);
         for(let j of signs){
           panel(u-.131,Y+j*.129,v+.403,1.372,.016,.056,0xffb060,lit);
           panel(u-.131+j*.47,Y+.239,v+.456,.056,.045,.176,silver,metal);
           post([u+.739,Y+j*.113,v+.299],[u+.739,Y+j*.113,v+.393],.062,brass)
         }
         panel(u-.131,Y+.241,v+.511,1.284,.047,.041,walnut,oak);
         panel(u-.131,Y,v+.419,1.399,.365,.014,0x9a8b77,veil);
         panel(u-.131,Y-.151,v+.146,1.436,.029,.469,brass,metal);
         for(let k=-1;k<=1;k++)sample(i?'loaf':'bun',u-.131+k*.418,Y-.136,v+.163,0,.641)
       }
       for(let j of signs){
         const X=u+1.837*j;
         for(let z=0;z<2;z++){
           const Y=1.67+.559*z;
           panel(X,Y-.021,v+.054,1.328,.037,.546,ink,metal);
           panel(X,Y+.01,v+.308,1.327,.064,.026,brass,metal);
           for(let l of signs){
             const w=X+.281*l;
             if(!z)sample(j>0?'loaf':'bun',w,Y,v+.073,0,.699);
             else{
               lathe(w,Y,v+.057,[[0,0],[.114,0],[.122,.031],[.116,.188],[.123,.196],[0,.197]],j>0?pearl:colour);
               disc(w,Y+.212,v+.057,.124,.029,walnut,oak)
             }
           }
         }
         for(let k=0;k<4;k++){
           const a=X+(k-1.5)*.305;
           post([a,1.02,v-.092],[a+.063,1.365,v+.181],.069,0xd68a43,plain,11);
           for(let n=0;n<3;n++)panel(a+.029+.01*n,1.151+.071*n,v+.102+.05*n,.089,.01,.016,pearl,plain,.291)
         }
       }
     }else if(goods){
       for(let j of signs)for(let n=0;n<3;n++){
         const y=n===0?.985:1.634+(n-1)*.559;
         if(n!==2)sample(cfg.stock[(j<0?0:2)+n],u+j*1.849,y,v+.082,0,.809);
         else for(let k=0;k<5;k++)binder(u+j*1.861+(k-2)*.186,y,v+.032,k+1)
       }
       luggage(u-.379,.986,v+.02,.931);vase(u+.435,.986,v,.919);
       framed(u,2.002,v-.163,1.203,0,18)
     }else{
       const C=teahouse?sea:0x754535;
       // Drained sink beneath a swan neck tap. Serving cups and dry
       // leaves stay to the left; pot and brew tools to the right.
       panel(u-.501,.993,v,.811,.019,.475,silver,metal);
       panel(u-.501,1.004,v,.687,.017,.414,0x395f65,metal);
       q.pipe([[u-.632,.986,v-.241],[u-.632,1.314,v-.241],[u-.632,1.319,v+.011],[u-.632,1.226,v+.011]],.016,brass,metal,7,13);
       disc(u-.466,1.016,v+.082,.054,.012,silver,metal,8);
       tea(u+.61,.986,v+.017);
       for(let j of signs)for(let n=0;n<2;n++){
         const x=u+1.854*j,Y=1.633+n*.559;
         for(let i=-1;i<=1;i++){
           const X=x+i*.403;
           if(!n&&j>0){sample(i?'tea':'jam',X,Y,v+.081,0,.653);continue}
           const h=.236+.065*cos(n+j+i*4);
           lathe(X,Y,v+.044,[[0,0],[.113,0],[.123,.029],[.117,h-.038],[.101,h],[0,h]],(i+n)%2?pearl:C,plain,13);
           disc(X,Y+h+.013,v+.044,.109,.023,brass,metal,12);
           panel(X,Y+h*.549,v+.164,.094,h*.516,.012,(i+n)%2?C:pearl,wool);
           panel(X,Y+h*.534,v+.171,.051,.016,.006,brass,metal)
         }
       }
       for(let i=-2;i<=2;i++){
         const X=u-1.848+i*.228;
         for(let l=0;l<3;l++)disc(X,1.002+l*.029,v+.041,.096,.028,pearl,plain);
         lathe(X,1.075,v+.041,[[0,0],[.042,0],[.071,.091],[.066,.101],[.053,.087],[0,.011]],C)
       }
       vase(u+2.017,.985,v+.053,.663);framed(u,2.027,v-.146,1.168,0,12)
     }
   }
   for(const q0 of r.fields){
     const {tag,u,v,w,d,H,start}=q0;
     if(tag==='service')service(u,v,cfg.type);
     if(tag==='console'){
       panel(u,.791,v,w,.08,d,ash,oak,0,.031);
       for(let i=-8;i<=8;i++)panel(u+i*.211,.404,v-.287,.051,.633,.044,i%3?walnut:brass,i%3?oak:metal);
       line(u,.718,v-.301,w-.236,PI);
       if(cfg.type==='bakery'){
         // A sloping tray on the arrival side lets the visitor identify
         // the bakehouse before rounding the service wall.
         for(let j of signs){
           panel(u+j*.918,.866,v,1.496,.069,.517,walnut,oak);
           panel(u+j*.918,.921,v-.245,1.514,.079,.055,brass,metal);
           for(let i=-1;i<=1;i++)sample(j<0?'loaf':'bun',u+j*.918+i*.459,.901,v+.05,PI,.678)
         }
       }else if(cfg.type==='gifts'){
         for(let j of signs)sample(cfg.stock[j+1],u+j*1.138,.831,v,PI,.702);
         folio(u,.831,v,4)
       }else{
         tea(u,.831,v);vase(u-.984,.831,v,.731);
         for(let i=-1;i<=1;i++){
           const x=u+1.126+.339*i;
           lathe(x,.831,v,[[0,0],[.097,0],[.116,.042],[.093,.209],[.034,.26],[.019,.304],[0,.304]],i?col:pearl,plain,18);
           disc(x,1.133,v,.021,.028,brass,metal,8)
         }
       }
     }
     if(tag==='jamb')panel(u,H/2,v,w,H,d,brass,metal);
     if(tag==='screen'){

       for(let i=-3;i<=3;i++){
         panel(u,H*.5,v+.135*i,.119,H,.048,i%4?ash:brass,i%4?oak:metal,.146*hand);
       }
       for(let y of [.101,1.067,2.883])panel(u,y,v,.139,.087,d,walnut,oak)
     }
     if(tag==='booth'){
       bench(u,v,w,d,true);
       panel(u,1.192,v-.437,w,.964,.11,ash,oak);
       for(let j=-7;j<=7;j++)panel(u+.183*j,1.267,v-.361,.064,.888,.056,j%4?walnut:brass,j%4?oak:metal);
       for(let i of signs){
         panel(u+i*1.398,1.317,v-.362,.083,1.649,.076,col,metal);
         disc(u+i*1.398,2.136,v-.362,.173,.101,brass,metal,14);
         lathe(u+i*1.398,2.167,v-.362,[[.159,0],[.134,.181],[.068,.224],[0,.229]],light,lit,14)
       }
     }
     if(tag==='privateTable'){
       table(u,v,w,d,.743);
       if(cfg.type==='bakery'){
         sample('cake',u,.743,v,0,.792);
         for(let j of signs)sample('coffee',u+j*.552,.743,v,.173*j,.71)
       }else{
         tea(u,.743,v);vase(u+.617,.743,v,.603);folio(u-.607,.743,v,2)
       }
       panel(u,.019,v,w+.694,.022,1.88,0xb89271,wool)
     }
     if(tag==='stock')samplesOnWall();
     if(tag==='divider'){

       for(let k=0;k<=11;k++){
         const z=v+(k/11-.5)*(d-.092);
         panel(u,1.662,z,.12,3.313,k%3?.044:.084,k%3?ash:brass,k%3?oak:metal)
       }
       for(let y of [.168,2.912,3.257])panel(u,y,v,w+.056,.182,d,walnut,oak)
     }
     if(tag==='return'){

       for(let k of signs){
         panel(u+k*(w*.5-.043),1.611,v,.057,3.173,.168,brass,metal);
         panel(u+k*(w*.5-.041),1.551,v+.093,.023,2.867,.017,light,lit)
       }
       framed(u,1.882,v+.11,w-.311,0,u>0?3:14)
     }
     if(tag==='lintel'){

       label(u,2.954,v+.093,2.606,0,cfg.title,cfg.subtitle);
       line(u,2.584,v+.039,w-.111);
       for(let j of signs){
         panel(1.443*j,H-.093,v*.5,.161,.157,v,walnut,oak);
         panel(1.443*j,H-.18,v*.5,.046,.021,v-.101,light,lit)
       }
       spotlights(0,H-.013,1.105,3.809)
     }
     if(tag==='island'){
       table(u,v,w,d,.786);
       if(index===1)tea(u,.787,v);
       else if(index===4&&cfg.hand===1)supplies(u,v,.786);
       else if(index===0&&cfg.hand===1)luggage(u,.786,v,.662);
       else sample(cfg.stock[0],u,.786,v,.148,index===2?.711:.927);
       folio(u+.573,.786,v-.132,3)
     }
     if(tag==='fitting'){
       bench(u,v,w-.079,d-.083,false);
       const z=v-.343;
       panel(u,1.362,z,1.247,2.111,.032,0x82a9b6,metal);
       for(let j of signs){
         panel(u+.593*j,1.379,z+.025,.035,2.275,.074,light,lit);
         for(let k=0;k<7;k++){
           let t=k/6;
           panel(u+j*(.609-.112*t),1.32,z+.032+t*.511,.061,2.113,.087,k%2?col:0x53716f,wool)
         }
       }
     }
     if(tag==='jewel'){
       panel(u,.432,v,w,.864,d,col,plain);
       panel(u,.889,v,w+.027,.063,d+.031,brass,metal);
       for(let j of signs)sample(cfg.stock[j===1?1:2],u,.921,v+.437*j,u>0?PI/2:-PI/2,.724);
       for(let j of signs)panel(u,1.4,v+j*.894,.318,.952,.024,0xb9d5d6,clear);
       line(u,1.928,v,1.93,PI/2)
     }
     if(tag==='books')archive(u,v,w,H);
     if(tag==='reading'){
       table(u,v,w,d,.724);
       if(index===1||index===3)tea(u,.724,v);
       else{folio(u-.307,.724,v,4);vase(u+.292,.724,v,.766)}
     }
     if(tag==='stool'){
       disc(u,.227,v,.207,.451,walnut,oak);disc(u,.473,v,.343,.138,col,wool,18);
       const P=(a,y)=>[u+Math.sign(u)*.339*cos(a),y,v+.339*sin(a)];
       for(let j=-5;j<5;j++){
         const a=j*.217,b=a+.217;
         q.face(P(a,.411),P(b,.411),P(b,.862+.071*cos(b)),P(a,.862+.071*cos(a)),ash,oak)
       }
     }
     if(tag==='wall'){

       for(let k of signs)panel(u+k*(w*.5-.069),H/2,v,.108,H,d+.117,brass,metal);
       panel(u,H-.33,v+.136,w-.111,.574,.107,ink,metal);
       label(u,H-.309,v+.201,w-.417,0,cfg.title,cfg.subtitle);
       if(mode==='art')framed(u,1.883,v+.149,2.369,0,hand>0?12:18);
       if(mode==='foyer')framed(u,1.814,v+.152,1.986,0,37);
       if(mode==='lighting')for(let k=-3;k<4;k++){
         const X=u+k*.424;
         panel(X,1.977,v+.122,.313,.481,.076,[pearl,copper,sea,ash,green,col,walnut][k+3],wool)
       }
       framed(u,1.846,v-.173,w-.642,PI,mode==='art'?7:15)
     }
     if(tag==='wing'){

       for(let i=0;i<9;i++)panel(u,H/2,v+d*(i/8-.5),.088,H,.044,i%3?ash:brass,i%3?oak:metal);
       panel(u,H-.044,v,.153,.102,d,walnut,oak);
       for(let i of signs)panel(u+i*.029,H-.062,v,.033,.125,d,light,lit);
       for(let j of signs)panel(u-hand*1.784,H-.041,v+j*(d-.204)*.499,3.574,.074,.11,walnut,oak)
     }
     if(tag==='process'){
       table(u,v,w,d,.817);atelier(u,.817,v,cfg.craft||mode)
     }
     if(tag==='field'){
       table(u,v,w,d,.788);
       if(mode==='boats')modelBoat(u,.788,v);
       else{rig(u-.343,.788,v,1);folio(u+.424,.788,v,3)}
     }
     if(tag==='rail')rail(u,v,w,1.922);
     if(tag==='counter')station(u,v,w,d);
     if(tag==='seat')bench(u,v,w,d,mode!=='foyer');
     if(tag==='directory'){

       panel(u-hand*.933,2.462,v+.417,2.012,.567,.11,ink,metal);
       label(u-hand*.933,2.463,v+.481,1.928,0,cfg.title,cfg.subtitle);
       line(u-hand*.936,2.183,v+.441,1.86)
     }
     if(tag==='teapot'){
       disc(0,.213,0,.102,.398,walnut,oak,12);disc(0,.068,0,.228,.129,brass,metal,16);
       disc(0,.419,0,.345,.066,ash,oak,22);disc(0,.457,0,.338,.021,col,plain,22);
       tea(0,.468,0)
     }
     if(tag==='provisions'){

       for(let j of signs)panel(u+j*.438,.933,v,.053,1.866,d,col,metal);
       for(let j=0;j<3;j++){
         panel(u,.436+j*.483,v,w,.048,d,ash,oak);
         line(u,.403+j*.483,v+.153,w-.085);
         sample(cfg.stock[(j+(u>0?1:0))%3],u,.46+j*.483,v+.031,0,.636)
       }
       panel(u,1.874,v,w+.072,.072,d+.119,brass,metal);
       panel(u,.203,v,w,.406,d,col,plain)
     }
   }
   q.end();
   if(typeof TownLight10!=='undefined'&&TownLight10.glaze)for(const o of group.children)
     if(!o.userData.plazaShared&&!o.material.transparent)TownLight10.glaze(o,2);
   products();
   if(labels.length){
     const H=104*labels.length;
     const map=R8.canvasTexture(512,H,g=>{
       g.textAlign='center';g.textBaseline='middle';
       for(let j=0;j<labels.length;j++){
         const [,h,,,a,title,en]=labels[j],Y=104*j;
         g.fillStyle='#1b3441';g.fillRect(0,Y,512,104);
         g.fillStyle='#fff6dc';g.font='500 45px "Songti SC","PingFang SC",serif';g.fillText(title,256,Y+35,488);
         g.fillStyle='#f4c78d';g.font='500 22px Georgia,serif';g.fillText(en,256,Y+79,476)
       }
     },'厅堂 · 实体楣签');
     const mat=new T.MeshBasicMaterial({map,toneMapped:false});mat.userData.private1042=true;
     for(let j=0;j<labels.length;j++){
       const [x,y,z,w,a]=labels[j],G=new T.PlaneGeometry(w,w*.194),uv=G.attributes.uv;
       for(let i=0;i<4;i++)uv.setY(i,1-(j+.99-uv.getY(i)*.98)/labels.length);
       const o=R8.draw(group,G,mat,'门楣 · '+labels[j][5],false);o.position.set(x,y,z);o.rotation.y=a
     }
   }
   const center=r.cfg.trigger;
   if(center&&typeof acts!=='undefined'){
     const p=unit.at(...pos(...center));
     const a=R8.action(p.x,p.y,p.z,1.081,cfg.title+' · 细看',()=>view(r),()=>!!r.live&&abs(P.y-p.y)<.61,.297);
     a.reach10=Interaction10.access;details.push(a)
   }
   r.live={group,details};stats.loaded++;live.add(r)
 }
 function view(r){
   const {cfg,unit,pos}=r;
   let j=0;
   const poses=cfg.views;
   const status=()=>Trips.status(cfg.title+'  '+(j+1)+' / '+poses.length,poses[j][0]+'　·　拖动环顾，E 换视角，Q 退出');
   const s={kind:'plazaView1042',title:cfg.title,
     buttons:[['KeyE','下一处',()=>{j=(j+1)%poses.length;s.pan=s.tilt=0;status()},'main'],['KeyF','留影',()=>Trips.snapshot(cfg.title)],['KeyQ','返回',()=>Trips.leave()]],
     enter:status,lens(){
       const [,a,b,angle]=poses[j],u=b[0]-a[0],v=b[2]-a[2],c=cos(s.pan),k=sin(s.pan);
       const point=p=>unit.at(...pos(...p));
       Trips.gaze(point(a),point([a[0]+u*c-v*k,b[1]+s.tilt*hypot(u,v),a[2]+u*k+v*c]),angle)
     }};
   Trips.begin(s)
 }
 function drop(r){
   const {group,details}=r.live;
   for(let a of details){const n=acts.indexOf(a);if(n>=0)acts.splice(n,1);if(state.nearest===a)state.nearest=null}
   group.removeFromParent();
   const privateMats=new Set();
   group.traverse(o=>{
     if(!o.geometry)return;
     if(o.isInstancedMesh)o.dispose();
     if(!o.userData.plazaShared)o.geometry.dispose();
     if(o.material?.userData.private1042)privateMats.add(o.material)
   });
   for(const m of privateMats){const t=m.map;t.dispose();t.image.width=t.image.height=1;m.dispose()}
   live.delete(r);r.live=null;stats.released++
 }
 let frame=0;
 function update(camera,quality){
   const p=camera.position,token=++frame;
   for(const u of bySite.values()){
     if(abs(p.x-u.anchor.x)>102||abs(p.z-u.anchor.z)>102)continue;
     for(const r of u.rooms){
       const c=r.centre,dy=abs(p.y-c.y);
       if(dy>(r.cfg.mode==='salon'||r.cfg.mode==='library'||r.cfg.mode==='top'?2.744:6.67))continue;
       const limit=(quality===0?17.9:25.9)+(r.live?2.8:0);
       if((p.x-c.x)**2+(p.z-c.z)**2>limit*limit)continue;
       if(!r.live)materialise(r);
       r.frame=token
     }
   }
   for(const r of live)if(r.frame!==token)drop(r);
   stats.active=live.size;stats.peak=max(stats.peak,stats.active)
 }
 detailCallbacks.push(update);
 return {add,update,bySite,stats}
})();
