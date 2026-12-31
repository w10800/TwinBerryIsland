// 汐光集 · 榕岸夜街. Concatenate after lantern9, before shuttle9.
// A hoisted pure predicate allows the earlier planting pass to reserve the new
// lots. Never suppress the old avenue's two inner rows, stalls or stage.
function eastGarden10(x,z,r=0){
 const s=z+500,v=Math.abs(s);
 if(x<843-r||x>1063+r||v<16)return false;
 const inside=(l,h,a,b)=>x>=l-r&&x<=h+r&&v>=a-r&&v<=b+r;
 if(inside(844,1051,32.35,38.65))return true;
 if(v<35.5+r&&[859,904,918,1016].some(u=>Math.abs(x-u)<2.26+r))return true;
 if(s<0)return inside(862,893,16.9,33.3)||inside(911,951,38,65)||inside(976,1026,38,68);
 return inside(860,907,38,66)||inside(934,982,38,63)||inside(1006,1051,38,66)
}
const East10=(()=>{
 'use strict';
 const root=R8.group('东海岸 · 榕岸夜街',scene),near=[],rooms=[],actions=[],solids=[],dest={},tics=[];
 const {model,group,hash,lerp:L,luminous:emit}=R8;
 const {pearl,iron,sand,stone,tile,brass,bronze,ink,walnut,linen,lowE,lamp,plain,letters,shape,rim,round,spin}=Finish10;
 const W=1.698,F=1.809,A=0xba9772,G=0x20554e,B=0x2d5166,R=0x874343,H=0xf9cc85,D=0x503834,U=0x86a08d,Q=0xf7edd8,both=[-1,1];
 const distant=group('东街 · 轮廓',root);
 const glow=R8.canvasTexture(48,48,p=>{
   let g=p.createRadialGradient(24,24,.1,24,24,24);
   for(let [k,a] of [[0,.92],[.15,.64],[.55,.167],[1,0]])g.addColorStop(k,'rgba(255,189,90,'+a+')');
   p.fillStyle=g;p.fillRect(0,0,48,48)
 },'檐下余光');
 const tissue=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 tissue.name='榕岸 · 绢灯';
 tissue.customProgramCacheKey=()=>'east-fibres';
 tissue.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 silkP,silkN;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     silkP=position;
     silkN=normalMatrix*normal;`);
   sh.fragmentShader='varying vec3 silkP,silkN;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     float edgeSilk=clamp(abs(normalize(silkN).z),0.,1.);
     float fib=sin(silkP.y*127.+sin(dot(silkP.xz,vec2(12.2,14.6))));
     float reach=1.-smoothstep(.012,.053,fwidth(silkP.y));
     outgoingLight*=mix(.47,1.04,sqrt(edgeSilk))*(1.+.115*fib*reach);
     outgoingLight+=vec3(.102,.049,.019)*edgeSilk*edgeSilk;
     #include <opaque_fragment>`)
 };

 const glowMat=new T.MeshBasicMaterial({map:glow,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
 function base(id,title,x,z,flip,levels){
   const node=group(title,root,x,F,z,flip<0?PI:0);
   const b={id,title,x,z,flip,levels,node,lit:[],outer:model(node,false),floors:[]};
   b.far=group(title+' · 远景',distant);b.low=model(b.far,false);rooms.push(b);return b
 }
 function fitted(b,n,d=32){
   const g=group(b.title+' · '+(n+1)+'F',b.node);
   near.push({g,x:b.x,z:b.z,y:F+b.levels[n],d});
   const q=model(g,false);b.floors.push(q);return q
 }
 const point=(b,x,z)=>[b.x+b.flip*x,b.z+b.flip*z];
 function volume(b,x,z,w,d,y,h,k='eastInterior',a=0){
   const [u,v]=point(b,x,z),box=[u,v,w,d,a/rad,F+y,F+y+h,k];
   solids.push(box);block(...box)
 }
 function span(b,a,d,y,h,k){
   const u=d[0]-a[0],v=d[1]-a[1];
   volume(b,a[0]+u/2,a[1]+v/2,hypot(u,v)+.026,.116,y,h,k,Math.atan2(-v,u))
 }
 function spot(b,n,x,z,r,title,run){
   const [u,v]=point(b,x,z),y=F+b.levels[n];
   actions.push(R8.action(u,y,v,r,title,run,()=>abs(P.x-u)<=r&&abs(P.y-y)<1.22,.62))
 }
 function pin(b,x,z,desc){
   const [u,v]=point(b,x,z),yaw=b.flip>0?0:PI;
   Trips.point(b.id,b.title,u,F,v,yaw,-.053,desc,3.79);
   dest[b.id]={id:b.id,x:u,y:F,z:v,yaw,desc}
 }
 function deck(b,x,z,w,d,y,r=.49,c=pearl,t=.28){
   const q=b.outer;
   round(q,x,y-t,z,w,d,t,r,c,tile,5);
   rim(q,shape(x,z,w+.028,d+.028,r,5),null,y-t+.05,.053,brass,bronze);
   const [u,v]=point(b,x,z);
   round(b.low,u,F+y-t,v,w,d,t,r,c,plain,3);
   volume(b,x,z,w,d-2*r,y-t,t,'slab');
   const n=5;
   for(let s of both)for(let j=0;j<n;j++){
     const k=(j+.44)*r/n;
     volume(b,x,z+s*(d/2-r+(j+.5)*r/n),w+2*(sqrt(r*r-k*k)-r),r/n+.003,y-t,t,'slab')
   }
 }
 function strip(m,x,y,z,w,h,d,c=brass,mat=bronze){m.panel(x,y+h*.5,z,w,h,d,c,mat)}
 function reach(b,x,z,w,d){
   round(b.outer,x,W-F-.133,z,w,d,.133,.17,sand,tile,3);
   volume(b,x,z,w,d,W-F-.133,.133,'slab')
 }
 function halo(b,x,y,z,w,d){b.lit.push([x,y+.019,z,w,d])}
 function finishGlow(b){
   if(!b.lit.length)return;
   const pos=[],uv=[],ix=[];
   for(let [x,y,z,w,d] of b.lit){
     let i=pos.length/3;
     pos.push(x-w,y,z-d,x-w,y,z+d,x+w,y,z+d,x+w,y,z-d);uv.push(0,0,0,1,1,1,1,0);
     ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   let geo=new T.BufferGeometry();
   geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   R8.draw(b.node,geo,glowMat,'檐廊余光',false).renderOrder=-3
 }
 function lantern(m,x,y,z,r,c=H){
   const profile=[[.281,-1],[.806,-.651],[1,.026],[.812,.661],[.29,1]];
   const N=r<.171?6:r<.246?8:10;
   spin(m,x,y,z,profile.map(([u,h])=>[u*r,h*r]),c,tissue,N);
   for(let s of both){
     spin(m,x,y+s*.96*r,z,[[.336*r,-.031],[.372*r,.031],[.002,.031]],iron,bronze,N)
   }
   spin(m,x,y-1.358*r,z,[[.095*r,-.391*r],[.069*r,.356*r]],R,linen,5)
 }
 function string(b,x,z,w,h,k,y=0){
   const m=b.outer;
   for(let s of both){
     let u=x+s*w/2;m.disc(u,y+h/2,z,.058,h,D,walnut,7);
     volume(b,u,z,.141,.141,y,h,'eastPole')
   }
   const p=t=>[x+(t-.5)*w,y+h-.94*sin(t*PI),z];
   for(let i=0;i<=k;i++){
     if(i<k)m.pole(p(i/k),p((i+1)/k),.014,iron,bronze,4);
     if(i&&i<k){
       let [u,v]=p(i/k);lantern(m,u,v-.217,z,.233,i%3?0xe09053:0xc86c53);
       if(i%2)halo(b,u,y,z,2.093,1.631)
     }
   }
   volume(b,x,z,w,.133,y+h-1.648,1.679,'eastWire')
 }
 function ledge(b,x,y,z,w,d){
   let m=b.outer;
   round(m,x,y,z,w,d,.433,.25,pearl,stone,4);
   round(m,x,y+.428,z,w-.098,d-.093,.022,.184,0x526143,plain,4);
   strip(m,x,y+.075,z,w+.012,.022,d+.013,H,emit);
   volume(b,x,z,w,d,y,.494,'eastPlanter');
   const n=Math.ceil(max(w,d)/.69);
   for(let i=0;i<n;i++){
     let u=x+(w>d?(i/n-.5)*(w-.4)+.29:0),v=z+(d>=w?(i/n-.5)*(d-.4)+.29:0);
     let a=hash(i,x+z|0);
     for(let j=0;j<7;j++){
       let r=j*2.4+i*.53,t=.312+a*.135;
       const p=(f,s)=>[u+t*(cos(r)*f-sin(r)*s*.331),y+.435+.65*a*f+.194*sin(f*PI),v+t*(sin(r)*f+cos(r)*s*.331)];
       for(let s of both)m.face(p(0,0),p(.514,s),p(1,0),p(.493,0),[0x386049,0x70914c,0x688660][j%3],plain)
     }
   }
 }
 // North and south fronts use solid spandrels and stone ends. Only the true
 // door gaps omit collision. Resting rooms have deeper reveals and high sills.
 function pavilion(b,n,x,w,d,h,tint,doors=true,privateBay=false){
   const y=b.levels[n],m=b.outer,z=0;
   const [u,v]=point(b,x,z);
   round(b.low,u,F+y,v,w,d,h-.358,.43,tint,plain,3);
   for(let s of both){
     // The background facade has an opaque plinth, stone cornice and fins.
     strip(b.low,u,F+y+h-.923,v+d*.5*s,w,.18,.192,pearl,plain);
     strip(b.low,u,F+y+.655,v+d*.5*s,w,.12,.16,sand,plain);
     for(let j=0;j<9;j++)strip(b.low,u+(j-4)*w*.108,F+y,v+d*.5*s,.183,h-.289,.182,A,plain);
     let xx=x+s*(w*.5-.088);
     strip(m,xx,y,0,.177,h,d,tint,stone);
     volume(b,xx,0,.177,d,y,h,'eastWall');
     for(let j=0;j<7;j++)strip(m,xx+s*.119,y+.14,(j-3)*d*.135,.149,h-.36,.083,A,walnut);
     let zz=s*d*.5;
     const opening=!n&&(s===1||doors);
     for(let sign of both){
       let from=opening?1.89:.003,l=w*.5-from;
       const bays=Math.ceil(l/2.395),width=l/bays;
       for(let j=0;j<bays;j++){
         let a=x+sign*(from+(j+.5)*width),solid=j===bays-1||j%4===2||s<0&&!doors||privateBay&&j%2;
         if(solid)strip(m,a,y,zz,width+.011,h,.205,sign>0?pearl:tint,stone);
         else{
           let foot=privateBay?1.112:n?.926:.709,lintel=privateBay?1.251:1.087;
           strip(m,a,y,zz,width,.021+foot,.176,tint,stone);
           strip(m,a,y+h-lintel,zz,width,lintel,.177,pearl,stone);
           const top=h-lintel;
           m.face([a-width*.5,y+foot,zz],[a+width*.5,y+foot,zz],[a+width*.5,y+top,zz],[a-width*.5,y+top,zz],0x849f9b,lowE);
           for(let v of [foot,top])strip(m,a,y+v,zz,width,.063,.248,brass,bronze);
           strip(m,a,y+foot,zz,.038,top-foot,.062,iron,bronze)
         }
         strip(m,a+sign*.5*width,y,zz,.141,h,.243,A,walnut);
       }
       volume(b,x+sign*(from+l*.5),zz,l,.195,y,h,'eastWall');
       if(opening){
         strip(m,x+sign*1.924,y,zz,.214,2.834,.309,iron,walnut);
         strip(m,x+sign*1.924,y,zz,.037,2.803,.324,H,emit)
       }
     }
     if(opening){
       strip(m,x,y+2.872,zz,3.79,h-2.872,.219,pearl,stone);
       volume(b,x,zz,3.802,.249,y+2.872,h-2.872,'eastLintel');
       round(m,x,y+2.911,zz+s*.527,6.894,1.767,.183,.561,A,walnut,4);
       volume(b,x,zz+s*.527,6.769,1.76,y+2.911,.187,'eastRoof');
       strip(m,x,y+3.122,zz+s*.529,5.846,1.015,.291,tint,walnut);
       letters(b.node,x,y+3.613,zz+s*.706,b.title,b.en,4.132,s<0?PI:0);
       halo(b,x,y,zz-s*.711,3.366,2.538)
     }
     strip(m,x,y+h-.292,zz,w+.316,.126,.516,brass,bronze);
     strip(m,x,y+h-.321,zz,w+.149,.03,.466,H,emit)
   }
 }
 function rail(b,x,y,z,w,d,r){
   const m=b.outer,pts=shape(x,z,w,d,r,4);
   for(let i=0;i<pts.length;i++){
     let a=pts[i],c=pts[(i+1)%pts.length];
     m.pole([a[0],y+1.153,a[1]],[c[0],y+1.153,c[1]],.038,brass,bronze,5);
     m.face([a[0],y+.036,a[1]],[a[0],y+1.119,a[1]],[c[0],y+1.119,c[1]],[c[0],y+.036,c[1]],U,lowE);
     span(b,a,c,y,1.96,'eastRail');
     const n=Math.ceil(hypot(c[0]-a[0],c[1]-a[1])/2.231);
     for(let k=0;k<n;k++)m.pole([L(a[0],c[0],k/n),y,L(a[1],c[1],k/n)],[L(a[0],c[0],k/n),y+1.155,L(a[1],c[1],k/n)],.026,iron,bronze,4)
   }
 }
 function travel(b,n){
   const [x,z]=point(b,b.lx,b.lz+2.173);
   return Lift10.ride({id:b.id,title:b.title,levels:b.levels.map(h=>F+h),to:n+1,
      x,z,yaw:b.flip>0?PI:0,pitch:-.077,depth:1.289,half:.94,clearance:11.12})
 }
 function elevator(b,x,z,names){
   b.lx=x;b.lz=z;
   const h=b.levels.at(-1)+3.17,m=b.outer;
   round(m,x,0,z,2.94,1.72,h,.311,iron,stone,4);
   volume(b,x,z,2.949,1.74,0,h,'eastLift');
   for(let [i,y] of b.levels.entries()){
     for(let s of both){
       strip(m,x+s*.471,y,z+.865,.932,2.279,.099,A,bronze);
       strip(m,x+s*1.011,y,z+.937,.034,2.388,.027,H,emit)
     }
     letters(b.node,x,y+2.711,z+.885,(i+1)+'F','L I F T',1.829);
     spot(b,i,x,z+2.173,1.934,b.title+' · 电梯',()=>Trips.pick(b.title,'开门后向前步行，返回这里可以换层。',names.map((title,j)=>[(j+1)+'F · '+title,j===i?'本层':'乘电梯前往',()=>travel(b,j),i===j])))
   }
 }
 function linger(b,n,x,z,yaw,label){
   const [u,v]=point(b,x,z);
   const s={kind:'rest9',title:label,pad:true,buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],['Space','留影',()=>Trips.snapshot(label)]]};
   s.tick=(dt,axis)=>{s.pan=clamp(s.pan+axis.h*dt,-PI,PI);s.tilt=clamp(s.tilt+axis.v*dt,-.72,.68);Trips.status(label,'拖动环顾 · 空格拍照 · E 起身')};
   s.lens=()=>Trips.camera(u,F+b.levels[n]+1.364,v,yaw+s.pan+(b.flip<0?PI:0),-.181+s.tilt,61);
   Trips.begin(s)
 }
 function counter(b,n,x,z,w,c){
   let y=b.levels[n],m=b.outer;
   round(m,x,y,z,w,1.124,.944,.453,c,walnut);
   round(m,x,y+.94,z,w+.124,1.216,.076,.482,pearl,stone);
   strip(m,x,y+.072,z,w-.32,.04,1.146,H,emit);
   for(let i=0;i<23;i++)strip(m,x+(i-11)*(w-.93)/22,y+.184,z+.566,.024,.699,.02,brass,bronze);
   volume(b,x,z,w+.114,1.221,y,1.016);
   halo(b,x,y,z+.596,w*.772,1.497)
 }
 function seat(b,n,x,z,w,c,reverse=false){
   const y=b.levels[n],m=b.outer,s=reverse?-1:1;
   round(m,x,y,z,w,.922,.298,.315,A,walnut,4);
   round(m,x,y+.294,z,w-.021,.919,.186,.311,c,linen,4);
   round(m,x,y+.41,z-.351*s,w-.017,.216,.483,.103,c,linen,3);
   for(let t of both){
     round(m,x+t*(w*.5-.151),y+.428,z,.288,.867,.236,.124,c,linen,3);
     m.panel(x+t*(w*.5-.572),y+.65,z-.116*s,.483,.376,.157,t>0?sand:U,linen,.049,[-s*.13,0,t*.131])
   }
   volume(b,x,z,w,.92,y,.919,'seat')
 }
 function cup(m,x,y,z){
   m.disc(x,y+.013,z,.143,.019,pearl,stone,13);
   spin(m,x,y+.026,z,[[.047,0],[.072,.036],[.075,.107],[.064,.114]],Q,plain,12);
   m.disc(x,y+.134,z,.067,.005,D,plain,12);m.hoop(x+.074,y+.099,z,.031,.008,brass,bronze,'z',8)
 }
 function table(b,n,x,z,c){
   let y=b.levels[n],m=b.outer;
   m.disc(x,y+.376,z,.074,.722,brass,bronze,8);
   m.disc(x,y+.037,z,.293,.072,iron,bronze,13);
   m.disc(x,y+.74,z,.713,.074,A,walnut,19);
   m.disc(x,y+.786,z,.711,.023,pearl,tile,19);
   for(let s of both){
     let u=x+s*1.052;
     m.disc(u,y+.232,z,.066,.448,iron,bronze,7);m.disc(u,y+.039,z,.289,.078,brass,bronze,12);
     m.disc(u,y+.433,z,.364,.105,c,linen,15);
     const p=(t,h)=>[u+s*.368*cos(t),y+h,z+.366*sin(t)];
     for(let j=-5;j<5;j++){
       let a=j*.291;
       m.face(p(a,.437),p(a,.856),p(a+.291,.856),p(a+.291,.437),c,linen);
       m.pole(p(a,.861),p(a+.291,.861),.019,brass,bronze,4)
     }
     cup(m,x+.388*s,y+.801,z+.04)
   }
   strip(m,x,y+.803,z-.134,.026,.227,.028,brass,bronze);
   spin(m,x,y+1.028,z-.134,[[.128,0],[.071,.152],[.011,.163]],H,lamp,13);
   volume(b,x,z,2.842,1.427,y,.934,'seat');halo(b,x,y,z,1.86,1.31)
 }
 function tableChoice(b,n,x,z,title,service='cafe'){
   spot(b,n,x,z+1.551,1.622,title,()=>Trips.pick(title,'选一道餐点，或坐下来看看窗外。',[
     ['入座','休息和留影',()=>linger(b,n,x-.967,z,2.167,title),true],
     [service==='restaurant'?'海鲜套餐':'手冲体验','查看堂食服务',()=>Life9.open('service',service)]
   ]))
 }
 function vase(m,x,y,z,c){
   spin(m,x,y,z,[[.088,0],[.162,.115],[.152,.241],[.072,.287],[.066,.389],[.077,.404]],c,bronze,16);
   for(let j=0;j<6;j++){
     let a=2.413*j,h=y+.716+.147*cos(j),u=x+.216*cos(a),v=z+.2*sin(a);
     m.pole([x,y+.342,z],[u,h,v],.008,G,plain,4);
     for(let k=0;k<5;k++){
       let f=k*1.257;
       const p=(t,s)=>[u+.094*cos(f)*t+.029*sin(f)*s,h+.057*t+.025*s*s,v+.094*sin(f)*t-.029*cos(f)*s];
       m.face(p(0,0),p(.587,-1),p(1,0),p(.587,1),j%3?pearl:0xeab980,plain)
     }
   }
 }
 // Both the ochre and the north-facing blue storefronts use local +Z as
 // the customer side. Use the same transform as the solid counter below.
 function display(b,x,z,suffix,name,goods,front){
   const [u,v]=point(b,x,z),id=b.id+suffix;
   partial9.shopfront?.register({id,name,x:u,y:F,z:v,a:b.flip<0?PI:0,goods});
   for(const item of goods){
     const [ax,az]=point(b,x+item.x,z+front);
     actions.push(R8.action(ax,F,az,front>1.5?2.28:1.59,
       ()=>name+' · '+civicSpec.items[item.key].name,
       ()=>partial9.shopfront?.browse(id,item.key),
       ()=>abs(P.y-F)<1.18&&(P.z-v)*b.flip>.48,.62))
   }
 }
 // A cash terminal, two brass shades and a vase occupy the end bays.
 // The centre inlay and every price card sit on the same stone worktop.
 const widths={eastTea:6.492,eastTable:11.114,eastInk:4.812,eastVeranda:6.067};
 function salesDesk(b,q,x,z,c,keys,pitch,scale){
   const w=widths[b.id];
   counter(b,0,x,z,w,c);
   // The fixed-price service has a separate sign at the end of the counter.
   const sx=x+(b.id==='eastInk'?-1:1)*(w*.5-.842);
   const label=b.id==='eastTable'?'海鲜套餐':b.id==='eastInk'?'海盐皂体验':'手冲体验';
   q.panel(sx,.534,z+.61,1.202,.372,.061,iron,bronze,.024);
   letters(b.node,sx,.543,z+.647,label,'S E R V I C E',1.096);
   vase(q,x-w*.45+.488,1.016,z-.143,U);
   const goods=keys.map((key,i)=>({key,x:(i-(keys.length-1)*.5)*pitch,y:1.016,z:.043,scale,tagZ:.365}));
   display(b,x,z,'Counter',b.title,goods,1.624)
 }
 function shelves(b,n,q,x,z,c,suffix,title,stock){
   const y=b.levels[n];
   strip(q,x,y,z,4.478,3.066,.235,c,walnut);
   for(let s of both)strip(q,x+2.18*s,y,z+.302,.1,3.066,.787,brass,bronze);
   const goods=[];
   for(let j=0;j<4;j++){
     const t=y+.53+j*.729;
     strip(q,x,t,z+.327,4.419,.069,.74,A,walnut);
     strip(q,x,t-.028,z+.643,4.224,.031,.048,H,emit);
     if(j===3)continue;
     // Stagger the bays so approaching a column can focus any tier directly.
     for(let [i,key] of stock[j].entries()){
       const u=(i-(stock[j].length-1)*.5)*1.31+(j-1)*.397;
       goods.push({key,x:u,y:t+.069,z:.384,scale:.771,tagZ:.354,tagW:.448})
     }
   }
   volume(b,x,z+.298,4.49,.824,y,3.072);
   display(b,x,z,suffix,title,goods,1.431)
 }
 function roadwork(){
   // Leave all of the 32-metre-wide centre reservation to the existing market,
   // new traffic and the main team's light show. Each branch ends outside it.
   for(let s of both){
     let b=base(s<0?'northWalk':'southWalk','榕荫里 · '+(s<0?'北灯巷':'南灯巷'),946,-500+s*35.5,1,[0]),q=b.outer;
     reach(b,-101.47,0,2.901,3.66);
     reach(b,-12.54,0,174.91,5.667);
     for(let z of both){
       strip(q,-12.54,W-F+.008,z*2.514,174.91,.01,.047,brass,bronze);
       strip(q,-12.54,W-F+.008,z*2.677,174.91,.011,.052,D,walnut)
     }
     for(let i=0;i<71;i++)strip(q,-99.264+i*2.453,W-F+.006,0,.019,.012,4.973,A,walnut);
     for(let i=0;i<8;i++){
       let x=-96+22.571*i;
       if([859,904,918,1016].some(u=>abs(x+946-u)<4))continue;
       for(let z of both){
         let u=z*2.469,h=2.685;
         q.disc(x,.5*h-.112,u,.064,h,iron,bronze,7);
         lantern(q,x,h+.203,u,.319,s<0?0xea9056:0xf9cd93);
         volume(b,x,u,.154,.154,W-F,3.309,'eastLamp');halo(b,x,W-F,u,2.176,1.948)
       }
     }
     for(let x of [859,904,918,1016]){
       let t=x===1016||x===918?22.181:16.171,span=32.795-t;
       reach(b,x-946,-s*(35.5-t-span*.5),3.978,span);
       for(let k of both)strip(q,x-946+k*1.753,W-F+.006,-s*(35.5-t-span*.5),.045,.012,span-.182,brass,bronze)
     }
     for(let x of [-98.413,-42.869,65.719]){
       for(let k of both){
         let v=k*2.502;
         q.disc(x,1.976,v,.088,4.183,iron,bronze,8);
         volume(b,x,v,.188,.188,W-F,4.291,'eastPole')
       }
       const pt=u=>[x,4.063-.39*sin(u*PI),5.016*(u-.5)];
       for(let i=0;i<8;i++){
         q.pole(pt(i/8),pt((i+1)/8),.021,brass,bronze,5);
         if(i%2)lantern(q,x,pt(i/8)[1]-.206,pt(i/8)[2],.206,0xe7794a)
       }
       volume(b,x,0,.16,5.12,3.021,1.201,'eastWire');halo(b,x,W-F,0,2.377,3.217)
     }
   }
 }
 function tea(){
   const b=base('eastTea','檐雨茶舍',877,-524.985,1,[0,4.626]),m=b.outer,q=fitted(b,0);
   b.en='T E A   /   R A I N';
   deck(b,0,0,28.41,12.971,0,1.861);
   pavilion(b,0,0,27.293,11.838,4.626,G,true);
   reach(b,0,-7.24,5.824,2.372);reach(b,0,7.414,5.813,1.926);
   deck(b,0,0,28.976,13.286,4.626,1.896,pearl);
   rail(b,0,4.626,0,28.674,12.979,1.883);
   for(let s of both){
     for(let j=0;j<3;j++){
       let x=s*(4.24+j*3.528);
       lantern(m,x,3.192,6.639,.248,j%2?0xf6b775:0xc5693b);
       m.disc(x,3.701,6.647,.011,.689,brass,bronze,5)
     }
     ledge(b,s*8.611,-.201,6.951,7.406,.837);
     table(b,1,s*5.631,-1.138,U);tableChoice(b,1,s*5.631,-1.138,'檐下茶席');
     ledge(b,9.817*s,4.626,5.145,5.672,1.211)
   }
   salesDesk(b,q,-6.223,-.916,G,['loaf','cake','coffee','juice','bun'],.821,1.068);
   shelves(b,0,q,-6.114,-5.624,G,'Shelf','檐雨茶舍 · 茶礼架',[
     ['milk','meal','water'],['tea','jam','bread'],['flowers','berry','postcard']
   ]);
   spot(b,0,-2.237,.466,1.161,'檐雨茶舍 · 手冲体验',()=>Life9.open('service','cafe'));
   pin(b,-5.826,1.301,'榕荫里北巷入口，穿过茶舍即可进入灯巷。');
   for(let j=0;j<2;j++){
     let x=4.743+j*4.723;
     table(b,0,x,-.392,G);tableChoice(b,0,x,-.392,'临街茶桌')
   }
   elevator(b,10.721,-4.117,['茶铺','露天茶席']);
   const t=4.626;
   // A pleated fabric canopy sits between two curved ridge beams.
   const p=(u,v)=>[u*10.066,t+3.307+.671*sin(u*PI*1.41)+.397*v*v,v*4.004];
   for(let j=-12;j<12;j++){
     for(let k=-3;k<3;k++){
       let a=j/12,c=(j+.927)/12,f=k/3,h=(k+1)/3;
       m.face(p(a,f),p(c,f),p(c,h),p(a,h),j%3?pearl:sand,linen);
       if(j%2===0)m.pole(p(a,f),p(a,h),.043,A,walnut,5)
     }
   }
   for(let x of [-1,0,1])for(let v of both){
     let [u,h,z]=p(x,v);
     if(x===1&&v===-1)continue;
     m.disc(u,(h+t)*.5,z,.083,h-t,brass,bronze,8);
     volume(b,u,z,.176,.176,t,h-t,'eastPole')
   }
   volume(b,0,0,20.162,8.029,t+2.536,1.861,'eastRoof')
 }
 // Reuse the original UVs, cloth, grain and split normals from 工坊/云庭104.
 // Create instances only on the first near view of a floor, after the shared
 // kit has loaded. The same local positions are used for its solid footprint.
 const roomKits=[];
 function fixtures(b,n,q){
   const y=b.levels[n],items=[],g=group(b.title+' · 陈设',q.parent),s={g,items,x:b.x,z:b.z,y:y+F,tiers:[]};
   roomKits.push(s);
   function item(key,x,h,z,angle=0,k=1,v=k,d=k){items.push([key,x,y+h,z,angle,k,v,d])}
   function stop(x,z,w,d,h){volume(b,x,z,w,d,y,h)}
   function mat(x,z,w,d,c){
     round(q,x,y+.006,z,w,d,.009,.203,c,linen,3);
     round(q,x,y+.015,z,w-.122,d-.122,.006,.162,sand,linen,3);
     round(q,x,y+.021,z,w-.185,d-.185,.005,.14,c,linen,3)
   }
   // Timber shoes, inset woven panels and open sight lines above a seated eye.
   function screen(x,z,w,h,c,across=false){
     const bar=(a,t,W,H,D,tint,surf)=>strip(q,x+(across?0:a),y+t,z+(across?a:0),across?D:W,H,across?W:D,tint,surf);
     const bays=Math.max(2,Math.ceil(w/.934));
     bar(0,.04,w,.15,.16,D,walnut);
     bar(0,h-.082,w,.082,.159,A,walnut);
     bar(0,.192,w-.042,h*.65-.192,.043,c,linen);
     bar(0,h*.65,w,.049,.109,brass,bronze);
     for(let i=0;i<=bays;i++){
       const a=w*(i/bays-.5);
       bar(a,0,.071,h,.139,A,walnut);
       if(i===bays)continue;
       for(let k=1;k<4;k++)bar(a+k*w/bays/4,h*.65,.024,h*.35-.065,.065,D,walnut)
     }
     stop(x,z,across?.164:w+.069,across?w+.069:.164,h)
   }
   function joinery(x,z,w,c,h=.901){
     strip(q,x,y,z,w-.166,.11,.738,D,walnut);
     strip(q,x,y+.11,z,w,h-.154,.874,c,walnut);
     round(q,x,y+h-.044,z,w+.051,.959,.044,.048,pearl,tile,2);
     const bays=Math.ceil(w/.87),u=w/bays;
     for(let j=0;j<bays;j++){
       let a=x+(j-(bays-1)*.5)*u;
       strip(q,a,y+.145,z+.448,u-.025,h-.224,.031,A,walnut);
       strip(q,a,y+h-.212,z+.476,u*.351,.029,.042,brass,bronze)
     }
     stop(x,z,w+.058,.958,h);return y+h
   }
   function library(x,z,w,h,rows){
     const u=(w-.144)/3,t=(h-.211)/rows;
     strip(q,x,y,z,w,h,.285,D,walnut);
     for(let j=0;j<=3;j++)strip(q,x+(j-1.5)*u,y,z+.183,.072,h,.664,A,walnut);
     for(let j=0;j<=rows;j++){
       let a=y+.13+j*t;
       strip(q,x,a,z+.178,w,.072,.688,A,walnut);
       if(j===rows)break;
       strip(q,x,a+t-.032,z+.469,w-.142,.023,.024,H,lamp);
       for(let k=-1;k<2;k++){
         const b=x+u*k;
         if((k+j+3)%3===1){
           item('book',b,.202+j*t,z+.329,j%2?.196:-.162,1.14);
           continue
         }
         let m=-(u*.5)+.087;
         for(let r=0;r<11&&m<u*.5-.189;r++){
           let a0=.069+.081*hash(r+j*17,k+32),b0=t*(.612+.285*hash(k+15,j*14+r));
           strip(q,b+m+a0*.5,a+.072,z+.31,a0-.006,b0,.301,[B,U,G,R,sand,pearl][(j+r+k+1)%6],linen);
           strip(q,b+m+a0*.5,a+.139,z+.463,a0-.012,.014,.013,brass,bronze);
           m+=a0
         }
       }
     }
     volume(b,x,z+.18,w,.69,y,h+.007)
   }
   function teaSet(x,h,z){
     item('pot',x,h-y,z-.058,-.14,.891);
     for(const a of both)cup(q,x+.442*a,h,z+.071)
   }
   function study(x,z,w,c,title){
     mat(x,z+.558,w+.761,2.533,c);
     // Keep leg space under the writing surface between two drawer piers.
     const top=y+.813;
     round(q,x,y+.757,z,w,1.013,.056,.073,A,walnut,3);
     strip(q,x,y+.577,z-.399,w-.273,.18,.097,G,walnut);
     for(const s of both){
       const u=x+s*(w*.5-.505);
       strip(q,u,y+.017,z,.699,.741,.868,D,walnut);
       for(let i=0;i<3;i++){
         strip(q,u,y+.091+i*.217,z+.438,.661,.203,.043,G,walnut);
         strip(q,u,y+.207+i*.217,z+.481,.249,.021,.047,brass,bronze)
       }
     }
     stop(x,z,w,1.015,.813);
     item('book',x,top-y,z+.028,-.087,1.32);
     item('lamp',x-w*.31,top-y,z-.047,0,.968);
     vase(q,x+w*.33,top,z-.084,U);
     item('reader',x,.016,z+1.044,PI);
     stop(x,z+1.044,.584,.627,1.002);
     spot(b,n,x+1.044,z+1.128,1.368,title+' · 入座',()=>linger(b,n,x,z+1.053,0,title))
   }
   function pair(x,z,c,title,service='cafe'){
     mat(x,z,3.53,1.976,c);
     item('table',x,.026,z);
     item('pot',x,.817,z-.107,.124,.77);
     for(const sign of both){
       item('reader',x+sign*1.038,.019,z,-sign*PI/2);
       item('dish',x+.39*sign,.817,z+.039,-sign*PI/2)
     }
     volume(b,x,z,2.724,1.32,y,1.002,'seat');
     tableChoice(b,n,x,z,title,service)
   }
   function badge(x,h,z,label,en,w=1.52){
     strip(q,x,y+h-w*.133,z,w+.099,w*.266,.058,iron,bronze);
     letters(q.parent,x,y+h,z+.032,label,en,w)
   }
   return {item,mat,screen,joinery,library,teaSet,study,pair,badge,stop}
 }
 function showKits(p,quality){
   for(const s of roomKits){
     const d=hypot(p.x-s.x,p.z-s.z);
     s.g.visible=d<32&&abs(p.y-s.y-1.788)<3.438;
     if(!s.g.visible)continue;
     const tier=quality>0&&d<(quality===1?14:21)?1:0;
     if(!s.tiers[tier]){
       const part=s.tiers[tier]=group('配套 · '+tier,s.g);
       TwinFurniture104.assemble(part,s.items,tier)
     }
     for(let i=0;i<s.tiers.length;i++)if(s.tiers[i])s.tiers[i].visible=i===tier
   }
 }
 function reception(b,q){
   const {item,screen,joinery,library,teaSet,mat,badge,stop}=fixtures(b,0,q);
   // The bay faces the reception. Leave a full opening at the end of the rug.
   screen(-3.417,-3.079,2.743,2.219,U,true);
   screen(-3.417,2.772,1.476,2.219,U,true);
   screen(-7.078,-4.273,6.929,2.266,G);
   screen(-10.51,-1.949,4.468,1.838,U,true);
   item('book',-7.865,.543,.254,.182);cup(q,-6.202,.543,.11);
   const h=joinery(4.559,-5.219,5.661,B,.876);
   item('book',4.202,h,-5.258,-.115,1.21);
   item('lamp',3.073,h,-5.291);vase(q,6.793,h,-5.206,R);
   strip(q,5.535,h,-5.177,.949,.081,.178,D,walnut);
   for(let j=0;j<6;j++){
     const u=5.16+.15*j;
     q.panel(u,h+.182,-5.197,.144,.382,.042,j%2?B:U,linen,0,[-.26,0,0]);
     q.panel(u,h+.136,-5.161,.095,.014,.014,brass,bronze,0,[-.26,0,0])
   }
   badge(4.559,.521,-4.728,'问询 · 街区导览','C O N C I E R G E',2.306);
   spot(b,0,4.55,-3.879,1.641,'晚汀问询 · 楼层与街区',()=>Trips.pick('晚汀问询','电梯在会客间旁，二层临窗品茶，三层有静读席。各层榻间均可免费小憩。',[
     ['查看旅店与房卡','正式住宿与已有房卡',()=>Life9.open('hotels')],
     ['行李寄取','沿寄存牌前往里侧，使用全岛共用柜',()=>Life9.open('luggage')],
     ['夜街去处','沿南巷可到潮印拓坊与晚风廊',()=>toast('北巷有茶舍和食堂。沿花廊向海边走，可以看灯阵。',4)]
   ]));
   // Open turning strip in front of the lift. The settee backs onto the windows.
   seat(b,0,-7.754,8.267,5.136,G,true);
   for(const d of both){
     const a=-7.754+d*3.333;
     round(q,a,0,8.197,.838,.883,.658,.183,A,walnut,3);
     stop(a,8.197,.838,.883,.659);
     if(d<0)item('book',a,.658,8.178,.119);else vase(q,a,.658,8.197,R)
   }
   spot(b,0,-7.758,7.082,1.145,'候梯窗座 · 入座',()=>linger(b,0,-7.758,8.213,0,'晚汀候梯窗座'));
   library(-6.85,-8.996,6.053,2.348,4);
   mat(-12.925,-5.041,4.535,5.011,0x866655);
   seat(b,0,-12.885,-6.514,3.191,G);
   item('table',-12.842,.026,-4.846);
   item('book',-12.771,.817,-4.83,-.264);
   stop(-12.842,-4.846,1.304,1.304,.821);
   spot(b,0,-11.724,-5.467,1.293,'等候书角 · 入座',()=>linger(b,0,-12.914,-6.533,PI,'等候书角'));
   // Window waiting lounge and a separate luggage bay open to the middle aisle.
   screen(11.937,1.041,5.652,1.818,0xb38a69);
   screen(8.517,-5.633,6.663,2.516,B,true);
   mat(10.406,5.189,7.833,5.031,U);
   seat(b,0,10.731,3.009,4.706,B);
   seat(b,0,10.731,7.157,4.178,G,true);
   const v=joinery(10.673,5.019,2.349,G,.464);
   teaSet(10.665,v,5.017);
   spot(b,0,8.88,4.143,1.311,'临窗等候席 · 入座',()=>linger(b,0,10.345,3.061,PI,'临窗等候席'));
   ledge(b,14.421,0,5.147,1.063,4.806);
   // Recessed lockers and a luggage stand secured to the back of the alcove.
   const x=12.129,z=-8.676;
   strip(q,x,0,z,5.923,2.627,1.059,D,walnut);
   stop(x,z+.057,5.96,1.188,2.627);
   for(let j=-3;j<=3;j++)for(let i=0;i<2;i++){
     let u=x+.829*j,h=.136+i*1.207;
     strip(q,u,h,z+.553,.799,1.172,.062,i===1?B:G,walnut);
     strip(q,u+.292,h+.54,z+.604,.108,.207,.052,iron,bronze);
     strip(q,u+.292,h+.682,z+.632,.065,.016,.011,H,emit);
     strip(q,u-.167,h+.9,z+.59,.299,.112,.027,brass,bronze);
     for(let k=-1;k<=1;k++)strip(q,u+.144*k,h+.129,z+.589,.09,.012,.017,D,plain)
   }
   badge(x,2.333,z+.611,'行李寄取','B A G G A G E',2.067);
   spot(b,0,x,z+1.981,1.972,'晚汀寄存柜 · 行李寄取',()=>Life9.open('luggage'));
   const bench=joinery(12.174,-3.578,4.203,G,.473);
   for(let [a,c,h] of [[11.031,B,.787],[11.806,R,.664],[13.58,0x8a6846,.803]]){
     const t=bench+.092;
     for(let s of both){
       for(let r of both)q.disc(a+s*.218,bench+.056,-3.6+.107*r,.049,.112,iron,bronze,8);
       strip(q,a+.108*s,t+h-.04,-3.648,.022,.367,.022,brass,bronze)
     }
     round(q,a,t,-3.6,.593,.367,h,.098,c,linen,4);
     strip(q,a,t+h+.32,-3.648,.27,.049,.047,D,walnut);
     for(let j=-2;j<=2;j++)strip(q,a+.091*j,t+.044,-3.412,.029,h-.088,.018,c,bronze);
     strip(q,a,t+.16,-3.6,.601,.037,.376,brass,bronze)
   }
   stop(12.174,-3.578,4.2,.83,1.699);
   item('cart',-11.68,0,-8.378,-.234);stop(-11.68,-8.378,1.088,.737,1.069);
   badge(4.764,.543,.177,'晚汀礼宾','R E C E P T I O N',2.193)
 }
 function dayRooms(b,n,q){
   const y=b.levels[n],{item,screen,joinery,library,teaSet,study,pair,badge}=fixtures(b,n,q);
   // Three independent free bays, each with a 1.92 m open threshold.
   screen(-11.743,-2.482,5.604,3.46,G,true);
   for(let k=0;k<3;k++){
     const x=-8.337+k*6.899,c=[G,B,0x885842][(n+k)%3];
     for(let s of both){
       screen(x+s*2.147,.268,2.31,2.733,c);
       strip(q,x+s*.982,y+.012,.268,.086,2.705,.194,A,walnut);
       strip(q,x+s*1.065,y+.176,.371,.017,2.354,.022,H,lamp)
     }
     strip(q,x,y+2.724,.268,6.789,.241,.229,D,walnut);
     strip(q,x,y+2.686,.268,2.043,.034,.138,H,lamp);
     volume(b,x,.268,6.791,.231,y+2.682,.284,'eastLintel');
     badge(x+1.759,1.61,.371,'休憩 '+String(n+1)+'0'+(k+1),'R E S T',1.016);
     const side=k===1?-1:1;
     const h=joinery(x+2.419*side,-1.411,1.438,c,.706);
     item(k===1?'book':'pot',x+2.632*side,h-y,-1.469,.087,.81);
     cup(q,x+2.143*side,h,-1.402);
     const u=x-2.373*side,t=joinery(u,-1.51,1.291,G,.467);
     // Folded towels, visible stitched hems and a bolster on a roll stand.
     for(let j=0;j<3;j++){
       round(q,u,t+.094*j,-1.513,.73,.422,.093,.086,j===1?sand:Q,linen,2);
       strip(q,u,t+.094*j+.032,-1.298,.619,.016,.009,c,linen)
     }
     // Pleated top runner and its folded-over return at the foot.
     const zz=-1.921;
     for(let j=0;j<16;j++){
       const p=(r,a)=>[x-1.338+.16725*r,y+.657-.007*a+.009*cos(r*PI),zz-.311+.328*a];
       q.face(p(j,0),p(j+1,0),p(j+1,1),p(j,1),c,linen);
       const end=k=>[x-1.338+.16725*k,y+.471+.014*cos(k*.87),zz+.027+.009*cos(k*PI)];
       q.face(p(j,1),p(j+1,1),end(j+1),end(j),c,linen)
     }
   }
   // Gallery along the rear passage. Shelving is recessed enough to keep both
   // ends continuous around the three bed alcoves on the narrower upper floor.
   const z=n===1?-8.391:-7.795;
   for(const s of both){
     const x=s*5.732;
     library(x,z,4.233,1.138,2);
     const key=n===1?s<0?'plate68':'plate72':s<0?'plate121':'plate143';
     const frameZ=n===1?-8.648:-8.013;
     framed(q,x,y+2.255,frameZ,3.01,1.76,key);
     readingLight(q,x,y+3.378,frameZ-.081,2.306);
     const id=Art103.index(key),title=Art103.title(id);
     spot(b,n,x,frameZ+1.683,1.341,'书廊 · '+title,()=>{
       const v={kind:'rest9',wholeFrame:true,title:'晚汀书廊 · '+title};
       let near=false;
       v.buttons=[['KeyC',()=>near?'看全幅':'看细节',()=>{near=!near;v.pan=v.tilt=0}],
         ['Space','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave(true),'main']];
       v.tick=()=>{
         v.pan=clamp(v.pan,-.921,.921);v.tilt=clamp(v.tilt,-.49,.49);
         Trips.status('《'+title+'》　'+Art103.medium(id),'C 切换远近 · 近看时可拖动取景')
       };
       v.lens=()=>{
         const [u,w]=point(b,x+(near?v.pan:0),frameZ+(near?1.078:2.174));
         const fov=near?48:max(51,min(82,360/PI*Math.atan(1.63/(2.117*cam.aspect))));
         Trips.camera(u,F+y+2.255+(near?v.tilt:0),w,PI,0,fov)
       };
       Trips.begin(v)
     })
   }
   if(n===1){
     joinery(11.95,-5.611,4.086,G);
     teaSet(11.976,y+.901,-5.62);
     vase(q,10.417,y+.901,-5.597,U);
     badge(11.95,.504,-5.116,'茶水间','T E A   B A R');
     pair(11.924,-2.058,U,'晚汀 · 茶水间');
     screen(12.817,1.055,4.342,1.698,0x987354);
     study(8.731,4.622,4.41,0xb69976,'晚汀 · 旅行手记')
   }else{
     study(6.235,4.831,4.177,0x876655,'静室 · 临窗读席');
     screen(3.732,5.491,3.297,1.509,B,true);
     seat(b,2,-10.102,7.267,4.134,B,true);
     spot(b,2,-10.071,6.128,1.113,'静室 · 候坐',()=>linger(b,2,-10.102,7.209,0,'静室 · 候坐'))
   }
 }
 function readingLight(q,x,y,z,w){
   for(let s of both)q.pole([x+s*w*.367,y,z],[x+s*w*.367,y,z+.456],.018,brass,bronze,6);
   strip(q,x,y-.042,z+.41,w,.084,.129,brass,bronze);
   strip(q,x,y-.062,z+.404,w-.119,.026,.073,H,lamp)
 }
 function framed(q,x,y,z,w,h,key){
   const a=min(w,h*16/9),d=a*9/16;
   q.panel(x,y,z,a+.174,d+.159,.083,D,walnut);
   q.panel(x,y,z+.046,a+.126,d+.116,.017,Q,linen);
   for(const s of both){
     q.panel(x+s*(a+.145)/2,y,z+.036,.023,d+.161,.068,brass,bronze);
     q.panel(x,y+s*(d+.135)/2,z+.036,a+.141,.023,.068,brass,bronze)
   }
   Art103.print(q.parent,Art103.index(key),x,y,z+.057,a,d)
 }
 function inlay(q,d,span,c){
   // Woven infills, a timber dado and recessed vertical lights on the blind
   // side walls. The outer reveal, sill and lift enclosure stay unobstructed.
   for(const r of both){
     const x=d*r;
     strip(q,x,0,0,.096,.971,span,D,walnut);
     strip(q,x-r*.023,.967,0,.128,.044,span,brass,bronze);
     for(let j=-2;j<=2;j++){
       const z=span*j/5;
       strip(q,x,1.013,z,.066,2.459,span*.181,j%2?A:c,j%2?walnut:linen);
       for(const k of both){
         strip(q,x-r*.041,.091,z+k*span*.091,.062,3.429,.047,brass,bronze);
         if(j%2===0)strip(q,x-r*.075,1.044,z+k*span*.091,.015,2.371,.023,H,lamp)
       }
     }
   }
 }
 function beverage(b,n,q,x,z,w,kit,tea=true){
   const {item,joinery,teaSet}=kit,y=b.levels[n],h=joinery(x,z,w,G,.986);
   if(tea)teaSet(x-.461,h,z+.051);
   else item('espresso',x-.556,.983,z-.041);
   // A row of lidded tins, graduated porcelain and a pair of grooved drippers.
   for(let i=0;i<4;i++){
     const u=x+.38+.274*i,t=.207+.043*(i%2);
     spin(q,u,h,z-.117,[[.092,0],[.114,.018],[.114,t],[.097,t+.019],[.093,t+.047],[0,t+.047]],i%2?U:B,stone,10);
     q.disc(u,h+t+.049,z-.117,.121,.038,brass,bronze,11);
     strip(q,u,h+.061,z-.004,.082,.083,.014,Q,linen)
   }
   for(let s of both){
     const u=x+s*(w*.5-.105);
     strip(q,u,h,z-.336,.058,1.034,.071,brass,bronze);
     strip(q,u,h+.967,z-.19,.057,.066,.364,brass,bronze)
   }
   strip(q,x,h+1.027,z-.172,w-.128,.072,.423,A,walnut);
   strip(q,x,h+.994,z-.036,w-.239,.034,.046,H,lamp);
   for(let j=-2;j<=2;j++){
     let u=x+j*.459;
     spin(q,u,h+1.099,z-.139,[[.044,0],[.061,.049],[.116,.124],[.101,.132],[.077,.093],[0,.071]],j%2?Q:U,stone,10)
   }
 }
 function teaRooms(b){
   const q=fitted(b,0,42),a=fixtures(b,0,q);
   inlay(q,13.444,8.931,G);
   beverage(b,0,q,-10.791,-3.594,3.812,a);
   beverage(b,0,q,5.293,-4.586,4.698,a,false);
   a.screen(11.839,-.419,3.944,1.937,U,true);
   a.screen(-10.51,1.416,4.926,1.661,0x996946,true);
   a.pair(-6.559,3.391,0x8b6952,'茶舍 · 窗下席');
   a.mat(7.094,-.408,8.667,2.135,U);
   const t=fitted(b,1,43),u=fixtures(b,1,t);
   for(const s of both){
     u.screen(s*3.04,-1.27,3.837,1.612,s<0?G:U,true);
     u.mat(s*5.631,-1.138,3.642,2.297,0xb89978);
     u.pair(s*10.316,1.321,s<0?U:0xb89978,'檐雨 · 观景席')
   }
   beverage(b,1,t,-6.751,-4.566,4.741,u);
   u.badge(-6.751,.546,-4.071,'檐下续茶','T E A   S E R V I C E');
   spot(b,1,-6.751,-3.217,1.37,'檐下续茶 · 手冲体验',()=>Life9.open('service','cafe'))
 }
 function kitchen(b){
   const q=fitted(b,0,44),a=fixtures(b,0,q),x=-11.744,z=-5.739;
   inlay(q,15.744,12.951,R);
   const h=a.joinery(x,z,5.614,B,.944);
   a.screen(x,-2.648,5.627,1.446,0x885241);
   a.screen(-14.617,-4.344,3.546,2.256,G,true);
   a.badge(x,1.091,-2.537,'海鲜明厨','O P E N    K I T C H E N',2.191);
   // Covered stockpots on a raised iron trivet under a hung copper extractor.
   for(const s of both){
     const u=x+.682*s;
     q.disc(u,h+.021,z,.344,.042,iron,bronze,18);
     spin(q,u,h+.042,z,[[.234,0],[.296,.072],[.299,.322],[.313,.361],[.31,.375],[.275,.375],[.249,.082]],s>0?A:U,bronze,16);
     spin(q,u,h+.417,z,[[.31,0],[.299,.031],[.141,.071],[.01,.075]],pearl,bronze,15);
     q.disc(u,h+.522,z,.059,.068,D,walnut,8);
     for(const k of both)q.pipe([[u+.276*k,h+.32,z-.12],[u+.418*k,h+.332,z-.107],[u+.418*k,h+.332,z+.107],[u+.276*k,h+.32,z+.12]],.018,iron,bronze,5,6);
     for(let j=0;j<5;j++)q.disc(x+1.996*s,h+.014+j*.036,z,.228,.028,Q,stone,11)
   }
   round(q,x,2.323,z,3.427,1.244,.287,.163,brass,bronze,3);
   strip(q,x,2.611,z,1.914,1.875,.757,iron,bronze);
   strip(q,x,2.425,z+.626,3.016,.041,.027,D,walnut);
   for(let j=-8;j<=8;j++)strip(q,x+j*.163,2.286,z,.104,.042,.823,iron,bronze);
   volume(b,x,z,3.428,1.247,2.289,2.183,'eastHood');
   a.item('pastry',9.514,0,-6.79);a.stop(9.514,-6.673,2.462,1.072,1.591);
   for(let s of both){
     a.screen(s*8.809,-.583,2.913,1.623,0x99694d,true);
     a.screen(s*8.809,4.802,2.837,1.279,U,true);
     for(let i=0;i<2;i++)a.mat(s*11.347,-.43+i*5.274,3.714,2.337,0x986245)
   }
   const t=fitted(b,1,48),u=fixtures(b,1,t);
   for(const s of both){
     u.pair(5.478*s,-.906,s<0?U:0xaa8158,'浮灯 · 棚下餐席','restaurant');
     u.screen(8.296*s,-.77,3.276,1.414,G,true);
     u.pair(12.783*s,1.278,s<0?0xac936d:G,'浮灯 · 海景餐席','restaurant')
   }
   beverage(b,1,t,-6.193,-5.536,5.221,u,false);
   u.badge(-6.193,.541,-5.042,'浮灯餐吧','M O O N   T A B L E',2.252);
   spot(b,1,-6.193,-4.289,1.43,'浮灯餐吧 · 海鲜套餐',()=>Life9.open('service','restaurant'));
   seat(b,1,5.31,-5.46,5.023,B);
   const top=u.joinery(5.297,-3.904,3.22,G,.534);
   u.teaSet(5.297,top,-3.914);
   spot(b,1,3.109,-4.462,1.291,'棚下靠背席 · 入座',()=>linger(b,1,4.62,-5.44,PI,'浮灯晚茶席'))
 }
 function pressBench(b,q,map){
   const a=fixtures(b,0,q),x=-8.546,z=-1.263;
   for(let i=0;i<7;i++)readingLight(q,-11.644+i*3.872,3.582,-8.046,2.292);
   a.screen(-5.347,-1.879,4.674,1.656,B,true);
   a.screen(-8.949,-4.926,5.978,1.663,0xaa715a);
   a.mat(x,z,5.301,3.077,0xb69a78);
   const h=a.joinery(x,z,4.394,B,.849);
   // Hand roller press. A sample pulled on this bed shares the live print.
   strip(q,x,h,z,1.84,.089,.891,D,walnut);
   strip(q,x,h+.089,z,1.737,.024,.856,sand,linen);
   const card=R8.printOn(q.parent,map,x,h+.116,z+.016,.957,.676,0,false);
   card.rotation.x=-PI/2;
   const t=h+.316,u=x-.578;
   for(let s of both){
     strip(q,u,h+.089,z+s*.414,.272,.546,.081,iron,bronze);
     q.disc(u,h+.719,z+s*.414,.034,.196,brass,bronze,9);
     q.pole([u-.114,h+.817,z+s*.414],[u+.114,h+.817,z+s*.414],.023,A,walnut,8)
   }
   q.pole([u,t,z-.385],[u,t,z+.385],.195,brass,bronze,21);
   strip(q,u,h+.609,z,.287,.056,.927,iron,bronze);
   q.pole([u,t,z-.517],[u,t,z+.586],.038,iron,bronze,10);
   q.hoop(u,t,z+.566,.227,.024,D,walnut,'z',21);
   for(let j=0;j<5;j++){
     const a=j*TAU/5;
     q.pole([u,t,z+.566],[u+.223*cos(a),t+.223*sin(a),z+.566],.013,brass,bronze,6)
   }
   q.pole([u+.227,t,z+.558],[u+.227,t,z+.723],.026,A,walnut,9);
   a.stop(u,z+.123,.536,1.233,h+.841);
   for(let i=0;i<3;i++){
     let u=x-1.776+i*.329;
     spin(q,u,h,z,[[.118,0],[.136,.137],[.116,.137],[.102,.041],[0,.041]],Q,stone,12);
     q.disc(u,h+.11,z,.113,.009,[B,G,R][i],plain,12);
     q.pole([u-.064,h+.086,z],[u+.101,h+.369,z-.112],.016,A,walnut,6)
   }
   for(let j=0;j<7;j++)q.panel(x+1.431,h+.016+.034*j,z,.839,.033,.645,j%2?sand:Q,linen,0,[0,.034*sin(j),0]);
   a.badge(x,.429,z+.487,'手摇压印台','P R O O F I N G   P R E S S',2.212);
   a.study(8.471,1.277,4.128,0xb99c75,'纸样 · 查阅');
   // Drying rack and paper rolls on the open-end side of the press.
   for(const s of both)strip(q,-12.317,0,.048+s*1.642,.113,2.016,.127,A,walnut);
   for(let i=0;i<5;i++){
     const y=.277+.378*i;
     strip(q,-12.318,y,.048,1.217,.041,3.421,D,walnut);
     for(let s of both){
       const a=-12.263,v=.048+s*.786;
       q.pole([a-.478,y+.136,v],[a+.429,y+.136,v],.094,i%2?sand:pearl,linen,12);
       q.pole([a+.429,y+.136,v],[a+.436,y+.136,v],.042,D,walnut,10)
     }
   }
   a.stop(-12.317,.048,1.214,3.43,2.018)
 }
 function veranda(b){
   const q=fitted(b,0,48),a=fixtures(b,0,q);
   beverage(b,0,q,0,-5.681,4.583,a,false);
   for(let s of both){
     a.screen(s*6.585,-4.249,5.097,1.32,G,true);
     a.screen(s*6.585,5.039,3.72,1.209,U,true);
     a.mat(10.107*s,5.018,3.58,2.359,U);
     a.item('dish',10.107*s,.798,5.364,0,.782)
   }
 }

 function inn(){
   const b=base('eastInn','晚汀客舍',883,-448.19,-1,[0,4.398,8.512]),m=b.outer;
   b.en='D U S K    /    L O D G E';
   for(let i=0;i<3;i++){
     let y=b.levels[i],x=i===2?-1.721:0,w=[32.46,30.59,25.33][i],d=[19.22,17.63,16.36][i],h=i?4.114:4.398;
     deck(b,0,0,i===2?31.23:33.324,i===2?18.79:20.249,y,1.402);
     pavilion(b,i,x,w,d,h,0xb1987b,false,!!i);
     const q=fitted(b,i,46);
     if(!i){
       reach(b,0,11.793,6.41,3.491);
       reception(b,q);
       counter(b,0,4.731,-.473,5.241,B);
       vase(q,5.278,1.016,-.729,U);
       for(let j=0;j<6;j++)strip(q,3.631,1.026+.012*j,-.478,.321,.01,.219,j%2?R:pearl,linen);
       spot(b,0,4.531,1.216,2.357,'晚汀礼宾 · 查看旅店与房卡',()=>Life9.open('hotels'));
       pin(b,4.771,1.668,'免费上楼小憩，礼宾台可查看岛上旅店和已有房卡。');
       for(let k=0;k<3;k++)framed(q,1.462+k*3.511,2.222,-9.28,2.699,1.987,['plate103','plate100','plate104'][k]);
       seat(b,0,-6.986,-2.703,5.261,G);
       seat(b,0,-6.986,3.112,5.261,R,true);
       round(q,-6.981,.029,.189,6.61,4.756,.023,1.441,sand,linen);
       round(q,-6.981,.058,.172,2.68,1.339,.432,.537,brass,bronze);
       round(q,-6.981,.486,.172,2.733,1.436,.057,.552,pearl,tile);
       volume(b,-6.981,.172,2.713,1.453,0,.561);vase(q,-6.981,.543,.172,R);
       spot(b,0,-6.978,-1.729,1.454,'旅客会客间 · 入座',()=>linger(b,0,-6.987,-2.63,PI,'晚汀会客间'));
       for(let s of both){
         ledge(b,10.896*s,-.162,10.841,6.892,1.134);
         for(let j=0;j<12;j++)strip(m,s*(3.926+.882*j),0,9.862,.093,4.113,.48,j%3?A:brass,j%3?walnut:bronze)
       }
     }else{
       // Garden-facing day rooms, separated with solid alcoves. These are
       // public resting bays. Only the real accommodation service sells keys.
       for(let k=0;k<3;k++){
         let a=-8.337+6.899*k;
         strip(m,a,y,-5.372,6.618,3.688,.216,k%2?B:G,walnut);
         volume(b,a,-5.372,6.642,.221,y,3.687,'eastWall');
         framed(q,a,y+2.263,-5.225,2.772,1.811,['dawn','plate132','gulls','plate123','plate51','veil'][3*i-3+k]);
         let side=a+3.342;
         strip(m,side,y,-2.48,.134,3.68,5.812,pearl,stone);
         volume(b,side,-2.48,.152,5.841,y,3.674,'eastWall');
         for(let j=0;j<4;j++)strip(q,side-.123,y,-.142-.346*j,.081,3.61,.061,A,walnut);
         round(q,a,y,-3.167,2.767,2.491,.358,.34,A,walnut);
         round(q,a,y+.357,-3.167,2.744,2.419,.216,.312,Q,linen);
         round(q,a,y+.563,-2.66,2.747,1.341,.073,.244,k%2?B:G,linen);
         volume(b,a,-3.167,2.771,2.509,y,.672,'seat');
         for(let s of both){
           q.panel(a+.567*s,y+.678,-4.103,1.118,.241,.566,pearl,linen,.096);
           q.disc(a+s*1.846,y+.262,-4.181,.238,.506,brass,bronze,12);
           volume(b,a+s*1.846,-4.181,.482,.486,y,.862);
           spin(q,a+s*1.846,y+.571,-4.181,[[.23,0],[.179,.307],[.01,.326]],H,lamp,12)
         }
         round(q,a,y+.007,-2.733,5.923,4.29,.015,.289,0x987b56,linen,4);
         round(q,a,y+.023,-2.733,5.748,4.126,.016,.287,0xd6c3a5,linen,4);
         strip(q,a,y+.632,-2.217,2.737,.018,.144,sand,linen);
         for(let s of both){
           strip(q,a+2.344*s,y+.186,-5.228,.076,3.15,.063,H,emit);
           for(let j=0;j<5;j++)strip(q,a+s*(1.613+j*.161),y+.127,-5.246,.044,3.37,.074,A,walnut)
         }
         spot(b,i,a,-.864,1.264,'榻间 '+(i+1)+'0'+(k+1)+' · 小憩',()=>linger(b,i,a,-3.889,PI,'晚汀 · 海风小憩'))
       }
       dayRooms(b,i,q);
       table(b,i,-5.461,4.734,U);tableChoice(b,i,-5.461,4.734,'窗下夜茶');
       ledge(b,1.391,y,5.514,3.644,1.298)
     }
     for(let s of both){
       for(let j=0;j<4;j++){
         let u=-9.364+6.11*j;lantern(m,u,y+2.996,s*(d*.5+.389),.258,0xf0a15c);
         m.disc(u,y+3.531,s*(d*.5+.389),.013,.759,brass,bronze,5)
       }
     }
   }
   elevator(b,-11.998,1.923,['礼宾 · 旅客会客间','二层榻间 · 临窗茶席','三层榻间 · 静室']);
   deck(b,-1.721,0,26.212,17.236,12.648,1.411,pearl);
   for(let j=0;j<13;j++){
     let x=-13.591+j*1.971;
     for(let s of both)m.pole([x,12.657,8.255*s],[x,14.01,0],.06,brass,bronze,5)
   }
   for(let s of both){
     m.face([-14.56,12.699,8.384*s],[-14.56,13.978,0],[11.189,13.978,0],[11.189,12.699,8.384*s],0x4c6062,bronze);
     volume(b,-1.661,s*4.19,25.891,8.451,12.578,1.467,'eastRoof')
   }
 }
 function dining(){
   const b=base('eastTable','浮灯食堂',931,-552.4,1,[0,4.726]),m=b.outer,q=fitted(b,0,38);
   b.en='M O O N    T A B L E';
   slabHere();
   function slabHere(){
     deck(b,0,0,33.163,18.071,0,1.447);
     pavilion(b,0,0,31.901,16.87,4.726,R,false);
     deck(b,0,0,33.16,18.061,4.726,1.476);
     rail(b,0,4.726,0,32.943,17.867,1.431)
   }
   reach(b,0,11.545,7.82,5.214);
   salesDesk(b,q,0,-3.441,R,['coffee','milk','fish','bread','meal','juice','berry','cake','water'],.929,1.126);
   for(let s of both){
     if(s<0)shelves(b,0,q,s*5.33,-8.029,G,'Pantry','浮灯食堂 · 食材架',[
       ['water','oil','milk'],['fish','salt','bread'],['berry','tea','jam']
     ]);
     else shelves(b,0,q,s*5.33,-8.029,G,'Treats','浮灯食堂 · 烘焙架',[
       ['juice','loaf','water'],['bun','cake','coffee'],['jam','bread','tea']
     ]);
     ledge(b,s*11.094,-.181,9.921,7.716,1.194);
     for(let j=0;j<3;j++){
       let x=s*(1.17+j*1.687);
       lantern(m,x,2.678,-3.44,.352,j%2?H:0xe68452);
       m.disc(x,3.721,-3.44,.015,1.431,brass,bronze,6)
     }
     for(let i=0;i<2;i++)for(let j=0;j<2;j++){
       let x=s*(6.179+j*5.161),z=-.43+i*5.274;
       table(b,0,x,z,R);tableChoice(b,0,x,z,'浮灯饭桌','restaurant')
     }
     ledge(b,s*11.43,4.726,7.019,5.834,1.427);
     seat(b,1,s*7.054,4.732,5.184,G,true);
     spot(b,1,s*7.054,3.464,1.782,'屋顶长椅 · 入座',()=>linger(b,1,s*7.054,4.692,0,'食堂天台'))
   }
   elevator(b,12.986,-5.751,['海鲜餐桌','楼顶露台']);
   spot(b,0,6.243,-2.147,1.262,'浮灯食堂 · 海鲜套餐',()=>Life9.open('service','restaurant'));
   pin(b,0,-.837,'北灯巷的海鲜餐桌。选餐、入座，再去屋顶看灯。');
   string(b,0,-.087,23.66,4.033,11,4.726);
   // A folded copper-clad roof plate projects over the evening terrace.
   for(let j=-10;j<10;j++){
     let x=j*1.258,z=-1.718;
     const f=t=>8.916+.544*cos(t*.43);
     m.face([x,f(j),z-4.772],[x+1.258,f(j+1),z-4.772],[x+1.258,f(j+1),z+4.771],[x,f(j),z+4.771],j%2?pearl:sand,linen)
   }
   volume(b,0,-1.718,25.17,9.543,8.27,1.29,'eastRoof');
   for(let s of both)for(let z of [-5.77,2.41]){
     let x=s*9.87;m.disc(x,6.529,z,.087,3.628,A,walnut,8);volume(b,x,z,.174,.174,4.725,3.85,'eastPole')
   }
 }
 function pressHouse(){
   const b=base('eastInk','潮印拓坊',959,-447.54,-1,[0]),m=b.outer,q=fitted(b,0,32);b.en='T I D E   /   P R I N T';
   deck(b,0,0,31.113,17.71,0,2.367);
   pavilion(b,0,0,29.845,16.216,5.244,B,false);
   deck(b,0,0,31.682,18.081,5.188,2.376);
   reach(b,0,11.426,7.23,5.336);
   for(let k of both){
     ledge(b,k*9.826,-.199,9.617,7.356,1.03);
     seat(b,0,k*9.877,4.966,5.319,B,true);
     for(let j=-2;j<=2;j++){
       const z=j*2.672;
       strip(m,k*13.721,0,z,.661,4.93,.816,pearl,stone);
       volume(b,k*13.721,z,.668,.827,0,4.932,'eastPier')
     }
   }
   for(let i=0;i<7;i++)framed(q,-11.644+i*3.872,2.433,-7.963,3.05,2.251,['plate86','quay','plate1','tide','plate9','orchids','plate16'][i]);
   for(let j=0;j<5;j++){
     let x=(j-2)*5.427;
     const p=t=>[x,5.132-1.428*sin(t*PI),-6.811+13.622*t];
     for(let i=0;i<7;i++)m.pole(p(i/7),p((i+1)/7),.049,A,walnut,6);
     lantern(m,x,3.293,0,.351,H);m.disc(x,3.577,0,.017,.325,brass,bronze,6)
   }
   counter(b,0,0,-1.441,5.62,G);
   salesDesk(b,q,9.524,-2.12,B,['wood','glass','postcard','shell','salt'],.59,.828);
   spot(b,0,6.337,-1.181,1.183,'拓坊侧台 · 海盐皂体验',()=>Life9.open('service','craft'));
   let style=0,tone=0;
   const inks=['#1a5370','#803b47','#20594a','#775127'];
   function print(p){
     p.fillStyle='#f2e7cd';p.fillRect(0,0,544,384);
     p.strokeStyle=inks[tone];p.lineWidth=3;p.strokeRect(14,14,516,356);
     p.save();p.translate(272,178);p.strokeStyle=p.fillStyle=inks[tone];
     for(let i=0;i<24;i++){
       p.beginPath();p.arc(0,0,142+i%2*4,i*PI/12,i*PI/12+.184);p.stroke()
     }
     if(style===0){
       for(let j=0;j<27;j++){
         p.beginPath();p.moveTo(0,91);
         p.bezierCurveTo(-78+j*6,32,-216+j*16,-118+abs(j-13)*6,-94+j*7.23,-113+abs(j-13)*6);p.stroke()
       }
       p.beginPath();p.ellipse(0,87,31,11,0,0,TAU);p.fill()
     }else if(style===1){
       for(let k=0;k<5;k++){
         p.rotate(TAU/5);p.beginPath();p.moveTo(20,72);p.quadraticCurveTo(66,-103,109,-17);p.quadraticCurveTo(82,47,20,72);p.fill();
         p.fillStyle='#f6e6ca';p.beginPath();p.arc(84,-16,4,0,TAU);p.fill();p.fillStyle=inks[tone]
       }
     }else{
       p.beginPath();p.arc(0,-44,54,0,TAU);p.fill();
       for(let k=0;k<9;k++){
         p.beginPath();for(let j=-90;j<=90;j++)p.lineTo(j,28+9*k+10*sin(j*.042+k*.57));p.stroke()
       }
     }
     p.restore();
     for(let j=0;j<11900;j++){
       p.globalAlpha=.191;p.fillStyle=j%2?inks[tone]:'#fef8e3';p.fillRect(hash(j,37)*544,hash(19,j)*384,.98,1.508)
     }
     p.globalAlpha=1;p.fillStyle=inks[tone];p.font='17px Georgia';p.textAlign='center';p.fillText('T I D A L    P R E S S     /    0'+(style+1),272,352)
   }
   const map=R8.canvasTexture(544,384,print,'手作拓印');
   strip(q,0,1.02,-1.481,2.813,2.073,.127,A,walnut);
   R8.printOn(q.parent,map,0,2.071,-1.41,2.72,1.92,0,false);
   pressBench(b,q,map);
   const refresh=()=>{print(map.image.getContext('2d'));map.needsUpdate=true};
   for(let i=0;i<4;i++)q.disc(i*.38-2.321,1.114,-1.267,.146,.172,[B,R,G,D][i],linen,15);
   spot(b,0,0,.391,2.341,'潮印拓坊 · 套色留影',()=>{
     const s={kind:'rest9',title:'潮印拓坊',buttons:[
       ['KeyQ','换图版',()=>{style=(style+1)%3;refresh()}],['KeyC','换墨色',()=>{tone=(tone+1)%4;refresh()}],
       ['Space','收藏',()=>Trips.snapshot('潮印 · '+['海贝','鱼群','月潮'][style])],['KeyE','离开',()=>Trips.leave(true),'main']
     ]};
     s.tick=()=>Trips.status(['海贝','鱼群','月潮'][style]+' · '+['靛青','玫瑰','松绿','赭石'][tone],'Q 换图版 · C 换色 · 空格收藏 · E 返回');
     s.lens=()=>Trips.camera(b.x,F+2.071,b.z-1.792,PI,0,46);Trips.begin(s)
   });
   pin(b,0,1.222,'选择海贝、鱼群或月潮图案，调配墨色，收藏拓印。')
 }
 function court(){
   const b=base('eastPond','游鳞水庭',1001,-552.36,1,[0]),m=b.outer;
   deck(b,0,0,43.892,23.967,0,5.111);
   reach(b,0,13.167,8.07,2.867);
   // Cut stone basin. The rows face the small clockwork lantern mobile and
   // are outside the original market's day route and sea theatre viewing cone.
   const z=-4.611;
   round(m,0,0,z,19.113,6.861,.422,3.187,iron,stone,9);
   round(m,0,.418,z,18.948,6.761,.067,3.156,brass,bronze,9);
   round(m,0,.484,z,18.706,6.636,.041,3.129,0x356366,bronze,9);
   round(m,0,.534,z,18.666,6.61,.039,3.122,0x78c4bd,lowE,9);
   volume(b,0,z,18.672,6.631,0,.552,'eastPool');
   for(let k=0;k<3;k++){
     let y=k*.222,d=4.297+1.311*k;
     round(m,0,0,d,13.67+k*1.119,1.313,y+.217,.461,A,walnut);
     volume(b,0,d,13.552+k*1.119,1.332,0,y+.217,'slab');
     for(let s of both)round(m,3.333*s,y+.213,d,5.61,1.033,.071,.317,R,linen,5);
     strip(m,0,y+.114,d-.661,12.876,.021,.022,H,emit)
   }
   for(let s of both){
     ledge(b,14.897*s,0,-4.981,5.211,2.11);
     seat(b,0,14.951*s,4.112,6.829,G,true);
     spot(b,0,14.941*s,2.754,1.943,'庭下长椅 · 坐看鱼灯',()=>linger(b,0,14.967*s,4.096,-1.1*s,'游鳞水庭'));
     string(b,15.987*s,.697,7.214,4.615,5)
   }
   // Two asymmetric ribs carry the axial rod and the drive cables.
   for(let s of both){
     const arc=t=>[10.372*cos(t*PI),2.528+4.699*sin(PI*t),z+s*(1.871+.411*cos(PI*t))];
     for(let j=0;j<22;j++){
       m.pole(arc(j/22),arc((j+1)/22),.126,A,walnut,7);
       b.low.pole(arc(j/22).map((u,k)=>u+[b.x,F,b.z][k]),arc((j+1)/22).map((u,k)=>u+[b.x,F,b.z][k]),.147,brass,plain,4)
     }
     for(let j of [0,1]){
       let [x,h,v]=arc(j);
       m.disc(x,h*.5,v,.147,h,brass,bronze,9);
       volume(b,x,v,.33,.33,0,h,'eastPier')
     }
   }
   m.pole([0,7.216,z-1.904],[0,7.216,z+1.904],.076,brass,bronze,7);
   m.pole([0,.521,z],[0,7.247,z],.096,brass,bronze,8);
   volume(b,0,z,20.852,4.856,2.342,5.101,'eastArch');
   const mobile=group('鱼灯 · 凸轮摇架',b.node,0,0,z),rig=model(mobile,false);
   rig.hoop(0,5.239,0,2.527,.034,brass,bronze,'y',42);
   for(let i=0;i<8;i++){
     let a=i*TAU/8,h=2.784+1.066*sin(2*a),r=2.51,c=[0xe9ad56,0xdb5441,0x93c8bb,0xf3cf89][i%4];
     let p=(dx,dy,dz)=>[cos(a)*(r+dz)-sin(a)*dx,h+dy,sin(a)*(r+dz)+cos(a)*dx];
     let prev;
     for(let [x,k] of [[-.792,.094],[-.461,.251],[-.143,.383],[.261,.403],[.538,.279],[.719,.104],[.743,.003]]){
       const row=Array.from({length:12},(_,j)=>p(x,k*cos(j*TAU/12),k*.69*sin(j*TAU/12)));
       if(prev)for(let j=0;j<12;j++){
         rig.face(prev[j],row[j],row[(j+1)%12],prev[(j+1)%12],c,tissue);
         if(i%2===0||x<-.42||x>.514)rig.pole(row[j],row[(j+1)%12],.009,brass,bronze,4)
       }
       prev=row
     }
     for(let s of both){
       const border=i%2?0x84542b:0x9b7042;
       for(let k=0;k<3;k++){
         const t=k*.1-.1;
         const y=t*.9;
         const a=p(-.43,y-.043,.178*s),c=p(-.21,y+.03,.24*s),d=p(.079,y-.021,.255*s),f=p(.31,y+.038,.238*s);
         rig.pole(a,c,.006,border,bronze,3);rig.pole(c,d,.006,border,bronze,3);rig.pole(d,f,.006,border,bronze,3)
       }
       rig.face(p(-.77,.044,0),p(-1.337,.379*s,.044),p(-1.184,.099*s,.061),p(-.777,-.047,0),c,tissue);
       rig.face(p(-.41,.18*s,0),p(-.206,.54*s,.032),p(.221,.341*s,.055),p(.223,.221*s,0),c,tissue);
       rig.pole(p(.482,.078,s*.19),p(.482,.078,s*.216),.052,ink,bronze,9)
     }
     rig.pole(p(0,.388,0),p(0,5.251-h,0),.009,brass,bronze,4);
     rig.pole([0,5.434,0],p(0,5.24-h,0),.013,brass,bronze,4)
   }
   rig.end();
   let stop=false;
   tics.push((t,dt)=>{if(!b.node.visible)return;mobile.visible=hypot(P.x-b.x,P.z-b.z)<75;
     if(mobile.visible&&!stop)mobile.rotation.y+=(dt||0)*.193});
   function see(){
     const s={kind:'rest9',title:'游鳞水庭 · 机械鱼灯',buttons:[
       ['KeyQ',()=>stop?'继续转动':'停住看细节',()=>{stop=!stop}],
       ['Space','留影',()=>Trips.snapshot('游鳞水庭')],['KeyE','起身',()=>Trips.leave(true),'main']
     ],free:()=>{stop=false}};
     s.tick=()=>Trips.status(stop?'静观鱼灯':'鱼灯缓缓回旋','拖动环顾 · Q 停住 · 空格拍照 · E 离开');
     s.lens=()=>Trips.camera(b.x,F+1.694,b.z+4.312,clamp(s.pan,-1,1),.176+clamp(s.tilt,-.5,.62),51);
     Trips.begin(s)
   }
   spot(b,0,0,3.037,3.5,'游鳞水庭 · 入座赏灯',see);pin(b,0,2.481,'八盏纸鱼悬在浅水池上，按 E 坐下欣赏。')
 }
 function pavilionBySea(){
   const b=base('eastVeranda','晚风廊',1028,-448.114,-1,[0]),m=b.outer,q=fitted(b,0,32);
   deck(b,0,0,35.719,23.446,0,4.776);
   reach(b,0,12.693,7.183,2.23);
   // A short return from the canopy landing to the end of the lane.
   reach(b,3.707,14.921,6.754,2.226);
   // Double curvature over the terrace; an open arcade faces the old awnings.
   for(let s of both){
     const x=s*8.172;
     const panel=(u,v)=>[x+u*7.914,4.686+.795*u*v+.55*(v*v-.54)-.187*cos(PI*u),v*8.75];
     for(let i=-5;i<5;i++)for(let j=-4;j<4;j++){
       let a=panel(i/5,j/4),d=panel((i+1)/5,j/4),e=panel((i+1)/5,(j+1)/4),f=panel(i/5,(j+1)/4);
       m.face(a,d,e,f,i%2?sand:pearl,linen);
       if(j===-4||j===3)m.pole(j===-4?a:f,j===-4?d:e,.054,brass,bronze,6);
       if(i%2===0)m.pole(a,f,.047,A,walnut,6);
       const far=p=>[b.x-p[0],p[1]+F,b.z-p[2]];
       b.low.face(far(a),far(d),far(e),far(f),pearl,plain)
     }
     volume(b,x,0,15.979,17.622,3.401,2.733,'eastRoof');
     for(let i of both)for(let j of both){
       let [u,h,v]=panel(i*.907,j*.909);
       m.disc(u,h*.5,v,.107,h,brass,bronze,8);
       volume(b,u,v,.211,.213,0,h,'eastPole')
     }
     for(let j=0;j<3;j++){
       let z=-5.721+j*5.379;
       table(b,0,10.116*s,z,j===1?B:G);
       tableChoice(b,0,10.116*s,z,'晚风临海座','restaurant')
     }
     ledge(b,16.189*s,0,0,1.34,10.462);
     string(b,x,6.891,10.148,4.139,7)
   }
   salesDesk(b,q,0,-3.362,B,['tea','cake','juice','coffee','water'],.777,1.042);
   strip(m,0,2.917,-4.961,5.441,1.009,.184,B,walnut);
   for(let s of both)m.disc(s*2.449,1.524,-4.979,.063,3.161,brass,bronze,7);
   volume(b,0,-4.973,5.478,.174,0,3.937,'eastSign');
   letters(b.node,0,3.423,-4.862,b.title,'S E A    V E R A N D A',3.518);
   spot(b,0,3.835,-2.318,1.178,'晚风廊 · 手冲体验',()=>Life9.open('service','cafe'));
   pin(b,0,-.664,'靠近海边的露天饮品吧，可在两侧餐桌入座。')
 }
 // Lateral light strings only. The centre-to-sea flight and the public
 // lantern performance never share geometry with this secondary arcade.
 function festive(){
   for(let b of rooms.slice(0,2)){
     const m=b.outer;
     for(let j=0;j<8;j++){
       let x=-96+j*22.571;
       if([859,904,918,1016].some(u=>abs(x+946-u)<4))continue;
       const arc=t=>[x,3.53-.425*sin(PI*t),4.938*(t-.5)];
       for(let s of both)m.disc(x,3.179,2.469*s,.036,.807,brass,bronze,6);
       for(let i=1;i<=7;i++){
         const u=i/7;
         m.pole(arc(u-1/7),arc(u),.012,brass,bronze,4);
         if(!(i%2))lantern(m,x,arc(u)[1]-.131,arc(u)[2],.147,(j+i)%3?0xffac5a:0x83e0cd)
       }
       volume(b,x,0,.074,5.013,2.743,.867,'eastWire');
       halo(b,x,W-F,0,2.691,2.851)
     }
   }
   const [tea,inn,table,ink,pond,bar]=rooms.slice(2);
   for(let b of [tea,inn,table,ink]){
     let x=b===inn?14.664:b===tea?12.12:13.161;
     let z=b===inn?8.772:b===tea?5.441:b===table?7.881:7.513;
     for(let s of both){
       let u=x*s,m=b.outer;
       for(let i=0;i<8;i++)strip(m,u-.783+i*.201,0,z,.094,3.039,.146,A,walnut);
       strip(m,u,1.77,z+.105,1.402,1.094,.113,iron,bronze);
       letters(b.node,u,2.293,z+.174,b.title,'L A N T E R N   L A N E',1.172,0);
       volume(b,u,z,1.637,.332,0,3.051,'eastWall')
     }
   }
   for(let b of [inn,table]){
     const q=fitted(b,0,28);
     for(let k of both)for(let i=0;i<7;i++){
       let x=k*(.631+i*1.098);
       strip(q,x,3.927,-.718,.074,.096,10.347,A,walnut);
       if(i%2===0)strip(q,x,3.901,-.717,.041,.027,7.591,H,emit)
     }
   }

   for(let b of [tea,inn,table,ink,bar]){
     const m=fitted(b,0,30);
     let x=b===inn?4.731:b===tea?-6.223:b===ink?9.524:0;
     let z=b===inn?-.473:b===tea?-.916:b===table?-3.441:b===ink?-2.12:-3.362;
     const end=b===inn?1.977:widths[b.id]*.45,X=x+(b===inn?1.341:end-.477);
     strip(m,X,1.023,z,.32,.035,.178,iron,bronze);
     strip(m,X,1.031,z,.046,.203,.036,brass,bronze);
     m.panel(X,1.25,z,.433,.253,.06,iron,bronze,.017,[-.188,0,0]);
     for(let i=0;i<4;i++)strip(m,X-.046,1.171+i*.05,z+.048-i*.009,i%2?.158:.221,.012,.009,sand,emit);
     for(let s of both){
       const u=x+s*end,v=b===inn?z:z-.134;
       m.disc(u,1.033,v,.121,.034,brass,bronze,13);
       m.disc(u,1.217,v,.019,.349,brass,bronze,7);
       spin(m,u,1.389,v,[[.133,.002],[.102,.189],[.001,.198]],0xffdc95,tissue,16)
     }
   }
   let desk=fitted(inn,0,38);
   strip(desk,4.682,0,-9.41,11.397,3.974,.201,B,walnut);
   for(let j=0;j<28;j++)strip(desk,-.551+.386*j,.121,-9.283,.036,3.65,.067,brass,bronze);
   for(let j=-3;j<=3;j++){
     let u=4.816+1.079*j;
     lantern(desk,u,2.753,-.57,.174,j%2?0xffb96f:0xfae1af);
     desk.disc(u,3.426,-.567,.011,1.062,brass,bronze,5)
   }
   let food=fitted(table,0,32);
   framed(food,0,2.47,-8.293,4.876,2.822,'water');
   let t=fitted(tea,0,29);
   for(let i=-2;i<=2;i++){
     let u=-6.207+1.397*i;
     lantern(t,u,2.414,-.971,.215,i%3?0xf6ad65:0xffe0a0);
     t.disc(u,3.435,-.971,.011,1.779,brass,bronze,5)
   }
   for(let b of [tea,inn,table,ink]){
     const m=b.outer,w=b===tea?11.851:b===inn?19.239:b===table?16.901:16.249;
     const x=b===tea?11.991:13.069;
     for(let s of both)for(let j=0;j<8;j++){
       const u=(3.873+j*(x-3.873)/7)*s,h=2.471+.277*cos(j*.799);
       strip(m,u,3.617,w*.5+.517,.102,.635,.783,j%2?brass:A,j%2?bronze:walnut);
       if(!(j%2)&&b!==tea){
         m.disc(u,(h+3.827)*.5,w*.5+.792,.015,3.827-h,brass,bronze,5);
         lantern(m,u,h,w*.5+.792,.229,j%3?0xeb8a52:0xffc981)
       }
     }
   }
   // Cove lighting below the arch.
   let m=pond.outer;
   for(let s of both){
     let arc=t=>[10.372*cos(PI*t),2.392+4.699*sin(PI*t),-4.611+s*(1.871+.411*cos(PI*t))];
     for(let j=0;j<18;j++)m.pole(arc(j/18),arc((j+1)/18),.026,0xf9c882,tissue,4)
   }
   const water=new T.MeshBasicMaterial({side:T.DoubleSide});
   water.name='游鳞水庭 · 鱼灯倒影';
   water.customProgramCacheKey=()=>'E10-mobile';
   const wave={value:0};
   water.onBeforeCompile=s=>{
     s.uniforms.cycleEast=wave;
     s.vertexShader='varying vec2 eastUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       eastUV=position.xz-vec2(0.,-4.611);`);
     s.fragmentShader='uniform float cycleEast; varying vec2 eastUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 pE=eastUV;
       float tE=cycleEast;
       float ringE=length(pE*vec2(.72,1.));
       float ridgesE=sin(28.*ringE-2.11*tE+.411*sin(pE.x*8.));
       float bandE=pow(max(0.,cos(8.*atan(pE.y,pE.x)+1.53*tE+sin(24.*pE.y+2.31*tE)*.49)),3.);
       vec3 floorE=vec3(.025,.121,.136)+vec3(.066,.124,.12)*ridgesE*.38;
       outgoingLight=floorE+vec3(1.,.594,.201)*bandE*(.067+.619*exp(-1.37*abs(length(pE)-2.714)))*(1.+ridgesE*.6);
       #include <opaque_fragment>`)
   };
   const g=group('浅水倒影',pond.node),q=model(g,false);
   round(q,0,.543,-4.611,18.61,6.57,.043,3.103,pearl,water,9);
   q.end();
   tics.push(t=>{wave.value=t});
   for(let i=0;i<6;i++){
     const x=-6.747+i*2.667;
     m.disc(x,.657,-7.581,.041,.528,brass,bronze,6);
     lantern(m,x,.987,-7.581,.197,0xf8944e)
   }
 }

 function init(){
   roadwork();tea();inn();dining();pressHouse();court();pavilionBySea();festive();
   teaRooms(rooms[2]);kitchen(rooms[4]);veranda(rooms[7]);

   for(let b of rooms){
     b.outer.end();b.low.end();for(let m of b.floors)m.end();finishGlow(b);
     delete b.outer;delete b.low;delete b.floors;delete b.lit;

   }

   detailCallbacks.push((camera,q)=>{
     const p=camera.position,t=q===0?.71:q===1?.864:1;
     let local=false,far=false;
     for(let b of rooms){
       let street=(b.id==='northWalk'||b.id==='southWalk');
       const dist=hypot(p.x-b.x,p.z-b.z,(p.y-6)*.412),visible=dist<(street?160:75)*t+(b.node.visible?4:0);
       b.far.visible=!visible&&!street&&dist<412*t;if(b.far.visible)far=true;
       b.node.visible=visible;if(visible&&!street)local=true
     }
     distant.visible=far;
     root.visible=distant.visible||local||rooms[0].node.visible||rooms[1].node.visible;
     if(!root.visible)return;
     for(let {g,x,y,z,d} of near)g.visible=abs(p.y-y-1.788)<3.438&&hypot(p.x-x,p.z-z)<d*t;
     showKits(p,q);
     glowMat.opacity=.032+.576*nightMix.value;
     tissue.color.setScalar(.686+1.062*nightMix.value)
   });
   game.tick((t,dt)=>{if(root.visible)for(let f of tics)f(t,dt)})
 }
 init();
 function stats(){
   let triangles=0,meshes=0;
   root.traverseVisible(o=>{if(o.geometry){meshes++;triangles+=(o.geometry.index||o.geometry.attributes.position).count/3}});
   return {triangles:Math.round(triangles),meshes}
 }
 return {dest,actions,solids,stats}
})();
