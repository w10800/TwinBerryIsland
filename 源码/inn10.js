// Small inns for the two bays. Called once per site, after Boroughs10.
// The host owns batching, street paving, the entry POI and the shop catalogue.
function Inn10(ctx){
 const {at,box,m,far,fine:f,id,group}=ctx;
 const {plain,brushed:metal,oak,ipe,travertine:stone,wool,softGlass:glass,shadedGlass:blue,luminous:light,hash}=R8;
 const dusk=ctx.variant===1, name=dusk?'栖霞别院':'风帆客舍',H=5.28,L=[0,H,2*H,3*H,4*H],deck=L[4],origin=at(0,0,0);
 const sides=[-1,1],PI=Math.PI,tau=2*PI,{sin,cos,abs,min,max,hypot}=Math;
 const milk=0xf4efdf,bone=0xd8cdb9,sky=0xaacfd2,honey=0xffdfaa,brass=0xb99662,umber=0x68513c,
  dark=dusk?0x3c3635:0x183940,trim=dusk?0x7d5045:0x386d77,accent=dusk?0xb35c45:0x23818a,
  pale=dusk?0xe5cfb8:0xe3ede8,cedar=dusk?0x906851:0xb9a48b,tint=dusk?0xd19579:0x87b5b6;
 const types=dusk?['纸月双床','小庭书斋','松影大床','晚霞茶室']:['潮汐大床','帆影双床','海风书斋','月白茶室'];
 const levels=L.map(y=>at(0,y,0).y),rooms=[],actions=[],counters=[],shots={};
 const baseY=origin.y,unitZ=at(0,0,1).sub(origin),unitX=at(1,0,0).sub(origin);
 const rotation=Math.atan2(unitZ.x,unitZ.z);
 const local=(x,z)=>[(x-origin.x)*unitX.x+(z-origin.z)*unitX.z,(x-origin.x)*unitZ.x+(z-origin.z)*unitZ.z];
 const wp=(x,y,z,yaw=0,pitch=-.07)=>{
  const p=at(x,y,z);return {x:p.x,y:p.y,z:p.z,yaw:yaw-rotation,pitch}
 };
 function act(x,y,z,r,title,fn,when){
  const a=ctx.action(x,y,z,r,title,fn);
  if(a&&when){const prev=a.when;a.when=()=>when()&&(!prev||prev())}
  actions.push({x,y,z,r,title,fn,when,a})
 }
 function sell(title,x,y,z,keys){
  const goods=keys.map((key,j)=>({key,x:(j-(keys.length-1)/2)*1.18,y:1.081,z:.036,scale:.962}));
  const fn=ctx.counter(title,x,y,z,0,goods);
  counters.push({title,x,y,z,goods});
  act(x,y,z+1.87,2.99,title+' · 挑选',fn)
 }
 const wall=(x,y,z,w,h,d,c,M=stone,B=m)=>{
  B.panel(x,y+h/2,z,w,h,d,c,M);box(x,z,w,d,y,y+h)
 };
 const pos=(p,y)=>[p[0],y,p[1]];
 function edge(a,b,y,h,w=.092,tag='wall'){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  box((a[0]+b[0])*.5,(a[1]+b[1])*.5,w,hypot(dx,dz)+.015,y,y+h,tag,Math.atan2(dx,dz))
 }
 function strip(B,a,b,y,h,c,M=plain){
  B.face(pos(a,y),pos(a,y+h),pos(b,y+h),pos(b,y),c,M)
 }
 function bar(B,a,b,w,c,M=metal,N=5){B.pole(a,b,w,c,M,N)}
 function glassRun(a,b,y,h,spacing=2.36,rail=false){
  const w=hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(w/spacing);
  edge(a,b,y,h,.085,rail?'rail':'wall');
  strip(m,a,b,y+.03,h-.06,sky,rail?glass:blue);
  strip(m,a,b,y,.089,dark,metal);strip(m,a,b,y+h-.076,.076,rail?brass:dark,metal);
  for(let j=0;j<=n;j++){
   const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   strip(m,[x-.039,z],[x+.039,z],y,h,rail?brass:dark,metal);
   strip(m,[x,z-.039],[x,z+.039],y,h,rail?brass:dark,metal)
  }
 }
 // Narrow applied strips and thin stems need no cylinder end caps.
 function stroke(a,b,w,c,M=metal){
  const d=[w,0,0];
  if(Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])){d[0]=0;d[1]=w}
  const step=(v,k)=>v.map((x,i)=>x+k*d[i]);
  f.face(step(a,-1),step(a,1),step(b,1),step(b,-1),c,M)
 }
 // A perimeter with tangential corners, used for the furnishings and basins.
 function arc(B,x,y,z,w,h,d,c,M=stone,r=.24,n=3){
  r=min(r,w*.492,d*.492);
  const q=[];
  for(let i=0;i<4;i++)for(let j=0;j<=n;j++){
   let a=(i+j/n)*PI/2;
   q.push([x+(i===0||i===3?1:-1)*(w*.5-r)+r*cos(a),z+(i<2?1:-1)*(d*.5-r)+r*sin(a)])
  }
  for(let i=0;i<q.length;i++){
   const a=q[i],b=q[(i+1)%q.length];
   strip(B,a,b,y,h,c,M);B.face([x,y+h,z],pos(b,y+h),pos(a,y+h),[x,y+h,z],c,M)
  }
 }
 function vase(x,y,z,s,seed=5,bloom=true,B=f){
  const size=s*.274;
  B.disc(x,y+size,z,size,size*2,seed%2?bone:trim,stone,10);
  B.disc(x,y+size*1.78,z,size*1.016,s*.041,brass,metal,10);
  sprig(B,x,y+size*2,z,s,seed,bloom)
 }
 function sprig(B,x,y,z,s,seed,flower){
  for(let i=0;i<10;i++){
   const a=i*2.399+seed,u=sin(a),v=cos(a),h=s*(.51+.65*hash(i,seed+34)),r=s*(.331+.415*hash(seed,14+i));
   const p=(t,w,b)=>[x+r*t*u+w*r*v,y+h*b,z+r*t*v-r*w*u];
   for(let k of sides){
    const C=(k+i)%3===0?0x668c56:(i%2?0x3a6954:0x547c51);
    B.face(p(0,0,0),p(.353,k*.162,.546),p(.692,k*.183,.604),p(.418,0,.63),C,plain);
    B.face(p(.418,0,.63),p(.692,k*.183,.604),p(1.077,0,.353),p(.816,0,.606),C,plain)
   }
   if(flower&&i%6===0){
    const q=p(.544,0,.971);
    stroke([x,y,z],q,.009*s,0x537354,plain);
    for(let j=0;j<5;j++){
     const a=tau*j/5,t=(l,b,h)=>[q[0]+s*(l*cos(a)+b*sin(a)),q[1]+s*h,q[2]+s*(l*sin(a)-b*cos(a))];
     B.face(q,t(.072,.051,.081),t(.126,.006,.059),t(.051,-.038,.032),j===0?0xe7ad63:seed%3===1?0xf2baa6:milk,plain)
    }
   }
  }
 }
 function tree(x,y,z,s,seed){
  arc(m,x,y,z,2.312,.598,1.984,bone,stone,.844);box(x,z,2.244,1.92,y,y+1.087);
  bar(f,[x,y+.524,z],[x+.123,y+2.4*s,z],.094,umber,ipe,7);
  for(let i=0;i<5;i++){
   const a=i*2.399+seed,u=x+cos(a)*1.055*s,v=z+sin(a)*.871*s,h=y+(1.625+hash(seed,i))*s;
   bar(f,[x,y+1.224*s,z],[u,h,v],.037,umber,ipe);sprig(f,u,h,v,.98*s,i+seed,i%3===1)
  }
  sprig(f,x,y+.554,z,1.087,seed,true)
 }
 function pendant(x,y,z,top,s){
  bar(f,[x,y,z],[x,top,z],.012,brass);
  for(let i=0;i<14;i++){
   const p=(j,r,h)=>[x+s*r*sin(j*tau/14),y+s*h,z+s*r*cos(j*tau/14)];
   for(let [a,b,r,v] of [[0,.25,.488,1],[.25,.744,1,.754],[.744,.983,.754,.248]]){
    f.face(p(i,r,a),p(i,v,b),p(i+1,v,b),p(i+1,r,a),i%3===0?0xe4bb89:honey,light)
   }
   if(i%2===0)stroke(p(i,1.03,.244),p(i,.25,.996),.009,umber,ipe)
  }
  f.disc(x,y+.013,z,.481*s,.028,honey,light,14)
 }
 function rug(x,y,z,w,d,c){
  f.panel(x,y+.014,z,w,.021,d,c,wool);
  for(let k of sides)for(let j of [.066,.139])f.panel(x,y+.026,z+k*(d/2-j),w-.088,.006,.021,bone,wool)
 }
 function bench(x,y,z,w,c,dir=1){
  arc(f,x,y+.021,z,w-.21,.121,.907,dark,ipe,.111);
  arc(f,x,y+.083,z,w,.241,1.117,umber,ipe);
  arc(f,x,y+.314,z,w+.037,.221,1.051,c,wool);
  arc(f,x,y+.45,z-dir*.417,w,.593,.223,c,wool,.098);
  for(let k of sides){
   arc(f,x+k*(w/2-.111),y+.265,z,.218,.462,1.019,c,wool,.092);
   f.panel(x+k*(w/2-.588),y+.769,z-dir*.126,.526,.501,.173,k>0?tint:accent,wool,0,[-dir*.222,.124*k,.121*k])
  }
  box(x,z,w,1.089,y,y+1.033,'seat')
 }
 function table(x,y,z,w=1.623){
  arc(f,x,y+.019,z,w*.744,.396,.763,cedar,oak);
  arc(f,x,y+.411,z,w,.104,.872,bone,stone,.40);
  vase(x+.391,y+.515,z,.325,7);
  for(let j=0;j<3;j++)f.panel(x-.264,y+.536+j*.042,z,.471,.04,.309,[trim,milk,brass][j],wool,0,[0,j*.08,0]);
  box(x,z,w,.842,y,y+.554,'seat')
 }
 function sit(title,x,y,z,tx,ty,tz,angle=61){
  const start=at(x,y,z),goal=at(tx,ty,tz),s={kind:'rest9',title,pad:true,exit:{...P},buttons:[
   ['KeyE','起身',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(title)]]};
  const a=Math.atan2(goal.x-start.x,start.z-goal.z),tilt=Math.atan2(goal.y-start.y,hypot(goal.x-start.x,goal.z-start.z));
  s.tick=(dt,j)=>{s.pan+=dt*j.h;s.tilt=max(-1.17,min(1.14,s.tilt+dt*j.v));Trips.status(title,'拖动环顾 · 空格拍照 · E 起身')};
  s.lens=t=>Trips.camera(start.x,start.y+.006*sin(t*1.593),start.z,a+s.pan,tilt+s.tilt,angle);
  Trips.begin(s)
 }
 // Single sheet per storey. The lobby axes and stair void are real openings.
 function plate(i){
  const y=L[i],h=.403,reg=ctx.skin(h),end=15.21;
  const quad=(a,b,c,d)=>{
   reg(a,b,c,d);m.face(a,b,c,d,dusk?0xd9cbbb:0xe6dfd0,stone);
   const lower=p=>[p[0],y-h,p[2]];
   m.face(lower(a),lower(d),lower(c),lower(b),dusk?0xbc9979:0xd9c9af,oak)
  };
  function flat(x0,x1,z0,z1){
   quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0])
  }

  flat(-22,22,-11.19,end);flat(-22,22,-17.4,-16.41);
  flat(-22,-15.69,-16.41,-11.19);flat(-7.91,22,-16.41,-11.19);
  // Capped, offset white waves on the coast. The smaller court has copper
  // edged folded galleries and chamfered corners.
  const line=(x)=>{
   const u=x/22;
   return end+.31+(dusk?2.562*(1-abs(u))+.808*cos(2*PI*u):1.66+1.537*cos(2*PI*u+.533*i))*(1-u*u)
  };
  for(let j=0;j<24;j++){
   const x=-22+44*j/24,u=x+44/24,a=[x,line(x)],b=[u,line(u)];
   quad([x,y,end],pos(a,y),pos(b,y),[u,y,end]);
   strip(m,a,b,y-h,h,dusk?trim:milk,dusk?ipe:stone);
   strip(m,[x,a[1]+.009],[u,b[1]+.009],y-.332,.046,honey,light);
   strip(far,a,b,y-h,h,dusk?trim:milk);
   far.face([x,y,-17.4],pos(a,y),pos(b,y),[u,y,-17.4],bone);
   if(i===4||i===3){
    strip(m,a,b,y,1.14,sky,glass);strip(m,a,b,y+1.136,.069,brass,metal);edge(a,b,y,1.204,.101,'rail')
   }
  }
  for(let k of sides){
   strip(m,[22*k,-17.4],[22*k,line(22*k)],y-h,h,dusk?trim:milk,stone);
   strip(far,[22*k,-17.4],[22*k,line(22*k)],y-h,h,dusk?trim:milk);
   if(i>=3)glassRun([22*k,-17.38],[22*k,line(22*k)],y,1.21,2.91,true)
  }
  strip(m,[-22,-17.4],[22,-17.4],y-h,h,dusk?trim:milk,stone);
  strip(far,[-22,-17.4],[22,-17.4],y-h,h,dusk?trim:milk);
  if(i>=3)glassRun([-22,-17.36],[22,-17.36],y,1.21,3.16,true);
  else{
   glassRun([-21.962,-17.343],[21.962,-17.343],y,H-h,3.455);
   for(let k of sides)glassRun([21.953*k,-17.34],[21.953*k,15.041],y,H-h,3.671);
   glassRun([-21.953,15.041],[21.953,15.041],y,1.208,2.917,true)
  }
 }
 function stairs(i){
  const base=L[i],dh=H/30,step=.352,x0=-7.91,x1=x0-15*step;
  // The landing and each tread keep their underside. No floor through a stair.
  const rise=(u,z,y,w,d,t=.189)=>{
   m.panel(u,y-t/2,z,w,t,d,bone,stone);
   box(u,z,w,d,y-t,y,'slab')
  };
  rise((x1-15.69)/2,-13.8,base+H/2,x1+15.69,5.22,.281);
  for(let k=0;k<2;k++){
   const z=k?-12.612:-14.988,sign=k?1:-1,start=k?x1:x0,y=base+k*H/2;
   for(let j=0;j<15;j++){
    const x=start+sign*(j+.5)*step,h=y+(j+1)*dh;
    rise(x,z,h,step+.004,2.358);
    f.panel(x-sign*.139,h+.004,z,.027,.012,2.336,brass,metal)
   }
   for(let side of sides){
    const v=z+1.165*side,end=start+15*step*sign;
    const point=(t,h)=>[start+(end-start)*t,y+H*t/2+h,v];
    m.face(point(0,.062),point(0,1.131),point(1,1.131),point(1,.062),sky,glass);
    bar(f,point(0,1.112),point(1,1.112),.036,brass);
    for(let t=0;t<5;t++){
     const a=point(t/5,-.18),b=point((t+1)/5,1.13);
     box((a[0]+b[0])*.5,v,3*step,.073,a[1],b[1],'rail')
    }
   }
  }
  for(const y of [base+H/2,base+H]){
   glassRun([-15.666,-16.371],[-15.666,-11.248],y,1.114,3,true);
   for(let z of [-16.369,-11.236])glassRun([-15.66,z],[y===base+H?x0:x1,z],y,1.115,3,true)
  }
  if(i===3)glassRun([-7.914,-16.368],[-7.914,-13.834],deck,1.124,2.6,true);
 }
 function liftHall(i){
  const y=L[i],x=5,z=-15.43,h=i===4?3.58:H-.39;
  wall(x,y,z,4.196,h,1.839,dark,ipe);
  for(let side of sides){
   m.panel(x+side*.539,y+1.451,z+.96,1.059,2.899,.075,brass,metal);
   m.panel(x+side*1.107,y+1.504,z+1.018,.071,3.003,.1,honey,light);
   f.panel(x+side*.913,y+1.453,z+1.009,.016,2.88,.013,umber,metal)
  }
  f.panel(x+1.41,y+1.325,z+1.017,.215,.448,.058,trim,metal);
  for(let side of sides)f.panel(x+1.41,y+1.334+side*.079,z+1.052,.087,.036,.019,honey,light);
  digits(x,y+3.267,z+1.023,String(i+1),1,.51);
  act(5,y,-12.7,2.587,name+' · 观景电梯',lift)
 }
 // Small seven-segment brass room numbers, readable on the jamb without
 // reserving a texture or an object per room.
 function digits(x,y,z,value,dir,scale=1){
  const bits=[63,6,91,79,102,109,125,7,127,111];
  for(let i=0;i<value.length;i++){
   const u=x+(i-(value.length-1)/2)*scale*.232*dir;
   for(let j=0;j<7;j++){
    if(!(bits[+value[i]]&(1<<j)))continue;
    const [a,b]=[[0,1],[1,.5],[1,-.5],[0,-1],[-1,-.5],[-1,.5],[0,0]][j];
    f.panel(u+a*.074*scale*dir,y+b*.151*scale,z,a?.022*scale:.158*scale,a?.144*scale:.022*scale,.016,honey,light)
   }
  }
 }
 function occupancy(r){
  const card=Citizen.profile?.hotel;
  return !!r&&card?.id===id&&+card.room===r.n&&card.until>Citizen.now()
 }
 function roomHere(x=P.x,y=P.y,z=P.z){
  if(y<levels[1]-.047||y>=levels[3]-.047||abs(x-origin.x)>27||abs(z-origin.z)>27)return null;
  const [u,v]=local(x,z);
  if(v< -7.155||v>15.075||abs(u)<2.78||abs(u)>20.64)return null;
  return rooms[(y>=levels[2]-.047?2:0)+(u>0?1:0)]||null
 }
 function allowedAt(x,y,z){const r=roomHere(x,y,z);return !r||occupancy(r)}
 const front=wp(0,0,5.123,0,-.006),landing=i=>wp(5,L[i],-12.7,PI);
 function go(p,check){
  const v=safeSite(p.x,p.z,p.y,false,1.972,state.peer);
  if(!v||abs(v.y-p.y)>.233||check&&!check(v)){toast('门前有人，请稍等一下。');return false}
  if(Trips.active)Trips.leave(true);
  if(state.modal)closeSheet();
  clearKeys();state.ride=null;state.nav='';place(v.x,v.z,p.yaw,p.pitch,v.y);miniTime=-1000;optics.reset();return true
 }
 function visit(){return go(front)}
 function enterHotel(hotel,n=1){
  const r=hotel===id?rooms[+n-1]:null;
  if(!occupancy(r)){toast('请在一楼前台领取这间客房的房卡。');return false}
  return go(r.arrival,p=>occupancy(r)&&roomHere(p.x,p.y,p.z)===r)
 }
 function ride(i,r=null){
  const p=landing(i);
  return Lift10.ride({id,title:name,levels,to:i+1,x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,half:1.044,depth:1.723,clearance:5.83,allow:r?()=>occupancy(r):undefined})
 }
 function lift(){
  const titles=['前台与早餐厅','201 · 202','301 · 302',dusk?'香茶与藏书':'风物小店与读书角',dusk?'晖庭屋顶':'望潮露台'];
  const list=L.map((y,i)=>[i+1+'F　'+titles[i],abs(P.y-levels[i])<.83?'所在楼层':i===1||i===2?'公共走廊，房卡开门':'乘电梯前往',()=>ride(i),abs(P.y-levels[i])<.83]);
  const mine=rooms.find(occupancy);
  if(mine)list.unshift(['房卡　'+mine.code,'乘梯到房间所在楼层',()=>ride(mine.floor-1,mine),true]);
  Trips.pick(name+' · 观景电梯','出梯后沿走廊前行。西侧楼梯也可通往各层。',list)
 }
 function roomMenu(r){
  if(!occupancy(r)||roomHere()!==r)return;
  Trips.pick(r.label,'房卡生效期间可在此休息，离开时移门自动上锁。',[
   ['上床休息','恢复体力与饱腹',()=>Life9.service('sleep'),true],
   [r.closed?'拉开卧室窗帘':'合上卧室窗帘','调节采光，阳台通道保持畅通',()=>{if(occupancy(r))r.closed=!r.closed}],
   ['临窗小坐','环顾阳台，空格留影',()=>sit(r.label,r.u+4.29,r.base+1.31,4.21,r.u+1.71,r.base+1.244,16)],
   ['房卡与退房','查看有效期或办理退房',()=>Life9.service(id)],
   ['回前台','回到一楼',visit]
  ])
 }
 // The four moving leaves share one finished geometry. No door is removed
 // from the collision grid, including when its guest or stay changes.
 let doorsBatch=null,veils=null;
 const temp=new T.Matrix4();
 function sync(r){
  const i=r.n-1,x=r.u,y=r.base;
  temp.makeTranslation(x-r.slide,y,-7.2);doorsBatch.setMatrixAt(i,temp);
  const gathering=1-.731*r.draw;
  // The bedroom drape never crosses the 2.84 m balcony opening.
  temp.makeScale(gathering,1,1);temp.setPosition(x-8.79,y+.079,11.251);veils.setMatrixAt(i,temp);
  doorsBatch.instanceMatrix.needsUpdate=veils.instanceMatrix.needsUpdate=true
 }
 function batch(g,title){
  const result=new T.InstancedMesh(g.geometry,g.material,4);
  result.name=name+' · '+title;result.frustumCulled=false;
  result.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(result);return result
 }
 function door(r){
  const x=r.u,y=r.base,z=-7.2;
  for(let side of sides){
   wall(x+side*4.994,y,z,7.908,H-.409,.331,side===-1?cedar:bone,side===-1?oak:stone);
   f.panel(x+side*1.08,y+1.588,z,.09,3.176,.397,brass,metal);
   f.panel(x+side*1.076,y+1.644,z-.207,.018,2.989,.011,honey,light)
  }
  wall(x,y+3.051,z,2.11,H-3.45,.329,umber,oak);
  f.panel(x+1.826,y+1.766,z-.184,1.109,.535,.046,dark,metal);
  digits(x+1.826,y+1.763,z-.216,r.code,-1);
  f.panel(x+1.608,y+1.241,z-.182,.218,.28,.069,dark,metal);
  f.panel(x+1.608,y+1.27,z-.225,.147,.037,.017,honey,light);
  if(!doorsBatch){
   const holder=new T.Group(),b=R8.model(holder,false);
   b.panel(0,1.512,0,2.103,3.024,.084,umber,oak);
   for(let k of sides){
    b.panel(.717,1.281,k*.077,.044,.594,.066,brass,oak);
    for(let j of [-1,1])b.panel(j*.884,1.517,k*.046,.02,2.987,.016,brass,oak)
   }
   b.end();doorsBatch=batch(holder.children[0],'房卡移门');
   const veil=new T.Group(),w=R8.model(veil,false);
   for(let j=0;j<56;j++){
    const v=(i,h)=>[i*.112+.024*sin(h+i*.277),h,.126*(i%2)+.067*sin(i*.43+.24*h)];
    for(let k=0;k<2;k++){
     const low=k===0?0:.157,high=k===0?.157:4.667;
     w.face(v(j,low),v(j,high),v(j+1,high),v(j+1,low),k===0?cedar:j%2?bone:milk,wool)
    }
   }
   w.end();veils=batch(veil.children[0],'夹绢窗帘')
  }
  r.closed=true;r.draw=0;r.slide=0;sync(r);
  r.lock=box(x,z,2.12,.214,y,y+3.075,'innKey10');
  // Hosts which forward only the side effect still insert this same OBB.
  if(!r.lock&&typeof bounds!=='undefined'&&bounds[bounds.length-1]?.kind==='innKey10')r.lock=bounds[bounds.length-1];
  act(x,y,z-1.284,1.892,'房卡 · '+r.label,()=>enterHotel(id,r.n),()=>!roomHere())
 }

 function doors(t,dt){
  if(abs(P.x-origin.x)>39||abs(P.z-origin.z)>39){
   if(!rooms.some(r=>r.slide>.0001||r.draw>.0001))return
  }
  let eject=roomHere();
  const gain=1-Math.exp(-13.1*dt);
  for(const r of rooms){
   const mine=occupancy(r),open=mine&&abs(P.y-r.y)<2.024&&hypot(P.x-r.x,P.z-r.z+7.2)<3.26;
   if(!mine&&r.lock.top<r.y+.02&&P.y<r.y+3.075&&P.y+bodyHeight>r.y+.01&&hit(r.lock,P.x,P.z,bodyRadius))eject=r;
   if(!mine)r.closed=true;
   const d=open?2.165:0,target=r.closed?0:1;
   if(r.slide!==d||r.draw!==target){
    r.slide=abs(d-r.slide)<.0001?d:r.slide+(d-r.slide)*gain;
    r.draw=abs(target-r.draw)<.0001?target:r.draw+(target-r.draw)*(1-Math.exp(-4.89*dt));
    sync(r)
   }
   r.lock.top=r.y+(mine&&r.slide>1.81?.001:3.075)
  }
  if(eject&&!occupancy(eject)){
   if(!visit()&&!go(landing(0)))go(wp(0,0,21.4));
   toast('房卡已失效，欢迎回到'+name+'大堂。')
  }
 }
 // One indexed cloth surface per suite. The host culls these with the
 // close furnishings; a second distance test limits the higher stitch count.
 // No new bitmap is needed. The existing cotton finish gets a woven border
 // in the same UV domain as the folds, so it also wraps over the bed edge.
 const cotton=R8.finish(name+' · 精梳棉麻',islandTextures.fabric,[1.95,1.75,1.91],2.716,.079,16,0x211e1a,.89);
 const weave=cotton.onBeforeCompile;
 cotton.onBeforeCompile=(shader,...args)=>{
   weave.call(cotton,shader,...args);
   shader.vertexShader='attribute vec3 stitch10;varying vec3 cloth10;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\n cloth10=stitch10;');
   shader.fragmentShader='varying vec3 cloth10;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
       vec2 linenUV=cloth10.xy;
       float clothID=floor(cloth10.z*8.+.5);
       vec2 stitchRate=fwidth(linenUV);
       vec2 stitchWave=(millP.xz+millP.y*vec2(.67,.43))*vec2(141.,158.);
       float stitchFit=1.-smoothstep(.11,.64,max(fwidth(stitchWave.x),fwidth(stitchWave.y)));
       float crossThread=sin(6.28318*stitchWave.x)*cos(6.28318*stitchWave.y);
       diffuseColor.rgb*=1.+.104*crossThread*stitchFit;
       vec3 threadA=${dusk?'vec3(.64,.444,.227)':'vec3(.652,.598,.436)'};
       vec3 threadB=${dusk?'vec3(.164,.076,.046)':'vec3(.034,.121,.137)'};
       if(clothID>.5&&clothID<3.5){
         // Selvedge stripes and short herringbone stitches, anti-aliased
         // across one projected pixel. Never shimmer at grazing angles.
         float along=clothID<1.5?linenUV.y:linenUV.x;
         float fold=min(along,1.-along);
         float width=min(.056,max(.0028,clothID<1.5?stitchRate.y:stitchRate.x));
         float rail=1.-smoothstep(.006,.011+width,abs(fold-.072));
         float selvedge=1.-smoothstep(.004,.009+width,abs(fold-.117));
         vec2 stria=linenUV*vec2(31.,18.);
         float dash=sin(6.28318*(stria.y+abs(fract(stria.x)-.5)));
         float level=1.-smoothstep(.1,.47,max(stitchRate.x*31.,stitchRate.y*18.));
         if(clothID<2.5){
            float intro=clothID>1.5?1.-smoothstep(.13,.174,fold):1.;
            diffuseColor.rgb*=1.+dash*level*.13;
            diffuseColor.rgb=mix(diffuseColor.rgb,threadA,.68*max(rail,selvedge)*intro);
            if(clothID>1.5){
              vec2 a=abs(fract(linenUV*vec2(5.,4.)+.5)-.5);
              float crest=1.-smoothstep(.019,.037+width,abs(dot(a,vec2(1.))-.302));
              diffuseColor.rgb=mix(diffuseColor.rgb,threadA,crest*level*.338);
            }
         }else{
            vec2 ed=min(linenUV,1.-linenUV);
            float edge=min(ed.x,ed.y),pad=max(.00087,max(stitchRate.x,stitchRate.y));
            float twin=max(1.-smoothstep(.001,.0018+pad,abs(edge-.033)),
                           1.-smoothstep(.001,.002+pad,abs(edge-.074)));
            float hem=1.-smoothstep(.008,.009+pad,abs(edge-.048));
            vec2 d=abs(fract(linenUV*vec2(24.,22.))-.5);
            float rhombus=1.-smoothstep(.036,.051+pad*8.,abs(d.x+d.y-.38));
            float strand=1.-smoothstep(.003,.005+pad,abs(edge-.063));
            float zone=1.-smoothstep(.071,.079,edge);
            float coarse=sin(6.28318*(linenUV.y*39.+.64*abs(fract(linenUV.x*19.)-.5)));
            diffuseColor.rgb*=.966+.09*dash*level+.046*coarse+.052*rhombus;
            diffuseColor.rgb=mix(diffuseColor.rgb,threadB,.491*twin+.173*hem);
            diffuseColor.rgb=mix(diffuseColor.rgb,threadA,.39*rhombus*zone+.57*strand);
         }
       }
     `)
 };
 cotton.customProgramCacheKey=()=>dusk?'inn10/textile/ibis':'inn10/textile/brisa';
 const textiles=R8.group('客房 · 床品与坐垫',group);
 const hue=new T.Color(),lerp=(a,b,t)=>a+(b-a)*t,sq=v=>v*v;
 const gauze=(v,c,r)=>Math.exp(-sq((v-c)/r));
 const linear=v=>max(0,min(1,v)),fade=v=>linear(v)**2*(3-2*linear(v));
 const cloth=(x,y,z,shade=1)=>[x,y,z,shade];
 // The seam is wrapped only for rings; the two sides of a pillow can have
 // different colours and tangent normals at their piping.
 function tailoring(r){
   const pos=[],shade=[],uv=[],ix=[];
   function grid(nx,ny,fn,dye,tag=0,reverse=true,loop=false){
     const start=pos.length/3,n=loop?nx:nx+1;
     for(let j=0;j<=ny;j++)for(let i=0;i<n;i++){
       const u=i/nx,v=j/ny,p=fn(u,v,i,j),k=start+j*n+i;
       pos.push(p[0],p[1],p[2]);
       hue.set(typeof dye==='function'?dye(u,v,i,j):dye).multiplyScalar(max(.083,p[3]??1));
       shade.push(hue.r,hue.g,hue.b);
       uv.push(Math.round(65535*linear(p[4]??u)),Math.round(65535*linear(p[5]??v)),Math.round(tag*65535/8));
       if(!j||(!i&&!loop))continue;
       const d=i?k-1:k+n-1,a=d-n,b=k-n;
       if(reverse)ix.push(a,k,b,a,d,k);else ix.push(a,b,k,a,k,d)
     }
     return start
   }
   function finish(){
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
     g.setAttribute('color',new T.Uint8BufferAttribute(shade.map(v=>Math.round(linear(v)*255)),3,true));
     g.setAttribute('stitch10',new T.Uint16BufferAttribute(uv,3,true));
     g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
     partial9.compress?.(g);
     const mesh=R8.draw(textiles,g,cotton,r.label+' · 织物',false);
     const p=at(r.u,r.base+1.32,4.29);
     R8.visibility(mesh,p.x,p.y,p.z,38)
   }
   // A down-filled cushion with a narrow pressed edge, compressed lower
   // corners and asymmetric pinches running in from the stitched border.
   function cushion(x,bottom,z,w,h,d,dye,tilt,roll,seed,pattern=false,broad=false){
     const nx=broad?12:10,ny=broad?9:8,ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll);
     const first=pos.length/3;
     function half(u,v,s){
       const a=sin(PI*(u-.5)),b=sin(PI*(v-.5)),A=abs(a),B=abs(b);
       const swell=Math.pow(max(0,(1-a*a)*(1-b*b)),.425);
       const edge=sin(14.21*a+5.06*b+seed)*sq(B)+.641*sin(11*b-1.631*a+seed)*sq(A);
       const crease=(.54+.46*cos(12.74*a+seed))*gauze(B,.888,.096)+
         .653*gauze(A,.871,.134)*(.5+.5*sin(16*b+seed));
       const X=.5*w*a*(.937+.049*b*b+.014*sin(4.12*b+seed)*A);
       const Y=.5*h*b*(.944+.052*a*a)+.0073*edge;
       const Z=.5*d*s*(.024+.976*swell*(1-.175*crease))+.011*edge;
       const U=cr*X-sr*Y,V=sr*X+cr*Y;
       const col=(.794+.215*swell-.111*crease)*(.734+.266*fade((b+.984)/.756));
       return [x+U,V*ct+Z*st,z-V*st+Z*ct,col,u,v]
     }
     for(const s of sides)grid(nx,ny,(u,v)=>half(u,v,s),dye,pattern?2:0,s<0);
     // The two face boundaries coincide with the first and last rows of
     // this seam exactly. Fit the finished piece to its actual support.
     for(let axis=0;axis<2;axis++)for(const k of sides){
       grid(axis?ny:nx,2,(t,v)=>{
         const a=axis?(k+1)*.5:t,b=axis?t:(k+1)*.5,p=half(a,b,v*2-1);
         p[0]+=axis?k*.005*sin(PI*v):0;
         p[1]+=axis?0:k*.005*sin(PI*v);
         p[3]=.724+.153*sin(PI*v);return p
       },pattern?0xb9a282:0xc8bda9,0,axis?k>0:k<0)
     }
     let lo=Infinity;
     for(let i=first*3+1;i<pos.length;i+=3)lo=min(lo,pos[i]);
     const bound=bottom-.007;
     for(let i=first*3+1;i<pos.length;i+=3){
       const rise=pos[i]-lo;
       pos[i]=bound+rise*(.713+.287*fade(rise/.084))
     }
   }
   // Rounded upholstery is lofted through horizontal sections instead of
   // extruding a single polygon. A narrow welt casts a dark lower reveal.
   function pad(x,y,z,w,h,d,dye,r=.111,buttons=0){
     const count=20;
     const profile=[[.001,.82,.432],[.046,.246,.601],[.224,0,.871],[.659,0,.946],
       [.878,.136,.851],[.971,.476,.956],[1,.955,1]];
     const e=min(h*.326,.075,r*.813);
     const points=[];
     for(let i=0;i<4;i++){
       const sx=i===0||i===3?1:-1,sz=i<2?1:-1;
       const cx=sx*(w*.5-r),cz=sz*(d*.5-r);
       for(let j=0;j<=3;j++){
         const a=(i+j/3)*PI*.5;
         points.push([cx+r*cos(a),cz+r*sin(a),cos(a),sin(a)])
       }
       const a=(i+1)*PI*.5;
       points.push(i%2?[cx+r*cos(a),0,cos(a),sin(a)]:[0,cz+r*sin(a),cos(a),sin(a)])
     }
     const shape=(i,j)=>{
       const [X,Z,u,v]=points[i],[t,k,s]=profile[j];
       const shift=e*k;
       return cloth(x+X-shift*u,y+h*t,z+Z-shift*v,s)
     };
     grid(count,profile.length-1,(u,v,i,j)=>shape(i,j),dye,0,true,true);
     grid(count,1,(u,v,i)=>{
       const p=shape(i,3),q=points[i];
       p[0]+=.0041*q[2];p[2]+=.0041*q[3];p[1]+=.0083*(v-.5);p[3]=.657;return p
     },dye,0,true,true);
     const cap=grid(count,3,(u,v,i)=>{
       const p=shape(i,6),t=1-.984*v;
       let k=0;if(buttons)for(let j=0;j<buttons;j++){
          const X=lerp(-w*.31,w*.31,j/max(1,buttons-1));
          k+=gauze((p[0]-x)*t,X,.062)*gauze((p[2]-z)*t,0,.116)
       }
       return cloth(x+(p[0]-x)*t,p[1]+.019*sin(.5*PI*v)-.017*k,z+(p[2]-z)*t,1-.182*k)
     },dye,0,true,true)+count*3;
     const mid=pos.length/3;
     pos.push(x,y+h+.019,z);hue.set(dye);shade.push(hue.r,hue.g,hue.b);uv.push(32768,32768,0);
     for(let j=0;j<count;j++)ix.push(mid,cap+(j+1)%count,cap+j)
   }
   return {grid,pad,cushion,finish}
 }
 function bedSet(r,x,z,w,c,j){
  const y=r.base,twin=w<2;
  const linen=dusk?0xe4d7c5:0xe2e0d7,white=dusk?0xefe1cc:0xeee9de;
  const duvetTone=dusk?[0x7c6854,0x826d51,0x934e39,0x646c4f][r.n-1]:
   [0x29636c,0x546e7c,0x806152,0x455b6d][r.n-1];
  const seed=r.n*1.761+x*.622;
  // A deep toe recess, timber side rails, upholstered mattress and a
  // continuous binding along the exposed edge at the head of the bed.
  arc(f,x,y+.023,z,w-.143,.142,2.416,0x3e322a,ipe,.102);
  arc(f,x,y+.131,z,w+.016,.193,2.604,dusk?0x674531:0x76563d,ipe,.138);
  f.panel(x,y+.297,z+1.305,w-.191,.011,.009,brass,metal);
  j.pad(x,y+.313,z,w,.279,2.591,linen,.144);
  // The two real edge bends share a continuous top sheet. The extra
  // samples on the quarters wrap underneath, including the tucked foot.
  const point=(u,v,lift=0,runner=false)=>{
   const a=2*u-1,A=abs(a),side=Math.sign(a),X=min(1,A/.6875),Z=min(1,v*18/13),
     sx=linear((A-.6875)/.1875),sz=linear((v*18-13)/3),dx=linear((A-.875)/.125),dz=linear((v*18-16)/2),
     bx=sx*PI*.5,bz=sz*PI*.5,edgeX=sin(bx),edgeZ=sin(bz);
   const cross=.5*w-.069,depth=1.889,foot=depth*Z;
   const dropX=.115*(1-cos(bx))+.316*dx,dropZ=.123*(1-cos(bz))+.281*dz;
   const lip=max(sx,sz),bottom=max(dx,dz),corner=edgeX*edgeZ;
   const sidewave=sin(v*43+seed+1.384*a)+.371*sin(v*74-a*7);
   const endwave=cos(a*28+seed-.7*v)+.42*sin(a*38+seed);
   const px=x+side*(cross*X+.102*edgeX+.025*dx-.028*corner+sidewave*dx*.011+edgeX*lift);
   const pz=z-.678+foot+.124*edgeZ+.033*dz-.019*corner+.012*endwave*dz+lift*edgeZ;
   const puff=.049*(1-X*X)*(.693+.307*sin(PI*Z))+.017*sin(PI*Z);
   const ripple=.012*sin(10.3*a+2.717*v+seed)*cos(17*v+2.766*a)+
       .006*cos(27*a+v*9.142)+.009*sin(23*v-.834*a+seed);
   const fold1=gauze(v,.276+.121*a-.051*sin(4*a+seed),.049)*fade((X-.24)*1.624);
   const fold2=gauze(v,.571-.066*a+.023*sin(7*a-seed),.027)*X;
   const crease=.028*fold1+.023*fold2+.012*gauze(X,.739+.08*sin(12*v+seed),.068);
   const edgeDrop=max(dropX,dropZ)+min(dropX,dropZ)*.123;
   const h=y+.679+puff+ripple-.667*crease-edgeDrop+
     lift*(1-.821*lip)-.034*corner+.021*bottom*(.56+.44*sin(26*v+31*a+seed));
   const shade=(.915+.078*(1-X*X)-.088*lip-.217*bottom-.09*corner-
     .16*fold1-.138*fold2+.021*endwave+.021*sidewave)*
     (1-.177*gauze(v,.0,.071)-(!runner?.138:0)*gauze(v,.474,.129));
   return cloth(px,h,pz,shade)
  };
  const nx=twin?24:32;
  j.grid(nx,18,(u,v)=>point(u,v),linen);
  // A turned-down cuff sits across the pillows' lower edge. The inner
  // edge rolls back on itself instead of ending as an open vertical plane.
  j.grid(nx,6,(u,v)=>{
     const b=.008+.107*v+.0073*sin(8*u+.237*seed);
     const p=point(u,b,.009+.037*sin(PI*v)**.62+.031*gauze(v,.79,.14));
     p[3]*=.84+.162*min(1,v*6)*min(1,(1-v)*8);return p
  },white);
  // Woven ends continue around the same bent edge, offset along its
  // normal. Ribbing, overlock and decorative stripes live on this layer.
  j.grid(nx,9,(u,v)=>{
     const b=.386+.211*v+.0047*sin(9*u+seed+.953*v);
     const p=point(u,b,.023+.011*sin(v*PI)+.004*sin(17*u+8*v),true);
     p[1]+=.004*cos(12*v+seed)*(.7+u*.3);return p
  },duvetTone,1);
  for(const k of sides){
    j.grid(nx,1,(u,v)=>{
      const p=point(u,.386+(k>0?.211:0)+.0047*sin(9*u+seed+(k>0?.953:0)),.007+.016*v,true);
      p[3]*=.67+.29*v;return p
    },duvetTone,0,k<0)
  }
  const headY=y+.595;
  if(twin){
     j.cushion(x,headY,z-1.016,1.083,.696,.375,white,.673,-.027,seed,false,true);
     j.cushion(x+.043,y+.687,z-.648,.699,.451,.279,duvetTone,.292,.054,seed+.5,true);
  }else{
     for(let k of sides){
       j.cushion(x+.611*k,headY,z-1.008,1.172,.733,.386,white,.657,.027*k,seed+k,false,true);
       j.cushion(x+.557*k,y+.674,z-.702,.798,.541,.318,dusk?0xc6a986:0xbbc8c4,
         .293,-.059*k,seed+.27*k,true)
     }
     j.cushion(x+.068,y+.724,z-.456,1.059,.368,.236,duvetTone,.134,-.026,seed+.732,true,true)
  }
  box(x,z,w+.104,2.695,y,y+.952,'seat')
 }
 // Each footstool has a recessed timber apron, visible tapered feet and
 // a separate down-wrapped pad. Maintain the exact original footprint.
 function stool(j,x,y,z,w,d,colour){
   for(const k of sides)for(const q of sides){
      const X=x+k*(w*.5-.158),Z=z+q*(d*.5-.097);
      bar(f,[X,y+.037,Z],[X-.023*k,y+.207,Z-.023*q],.039,umber,ipe,8);
      f.disc(X,y+.052,Z,.042,.053,brass,metal,9)
   }
   arc(f,x,y+.151,z,w-.132,.069,d-.134,dusk?0x724326:0x6c4933,ipe,.101);
   j.pad(x,y+.211,z,w-.021,.251,d-.009,colour,.126,w<2?2:4);
   for(let k of sides)f.panel(x,y+.193,z+k*(.5*d-.065),w-.307,.013,.009,brass,metal)
 }
 // The rug pile darkens continuously under the furniture footprint.
 // Its mitred border and a few irregular tassels continue around the edge.
 function roomRug(j,x,y,z,w,d,c,beds,twin=false){
  const shade=(a,b,u,v,W,D,r)=>{
    const dx=max(0,abs(a-u)-W*.5),dz=max(0,abs(b-v)-D*.5);
    return Math.exp(-(dx*dx+dz*dz)/(r*r))
  };
  const base=beds?(dusk?0xb19b83:0xb3ac9d):(dusk?0xbaac91:0xb4b7ac);
  const dye=new T.Color(base).lerp(new T.Color(c),.109);
  j.grid(18,18,(u,v)=>{
    const a=(u-.5)*w,b=(v-.5)*d,edge=min(u,v,1-u,1-v);
    let q=0;
    if(beds){
      q=max(.459*shade(a,b,0,2.042-z,twin?3.182:2.743,2.688,.261),.421*shade(a,b,0,4.177-z,twin?3.177:2.58,.492,.253));
      for(let k of sides)q=max(q,.413*shade(a,b,2.317*k,.974-z,.853,.723,.228))
    }else{
      q=max(.438*shade(a,b,.036,3.883-z,3.488,.887,.234),.362*shade(a,b,0,5.872-z,1.347,.763,.241))
    }
    return cloth(x+a,y+.026+.002*sin(17*u)*sin(34*v)-.009*(1-fade(edge*32)),z+b,(1-q)*(.823+.138*fade(edge*24)+.027*sin(7*v+3*u)))
  },dye,3);
  for(let k of sides){
    f.panel(x,y+.011,z+k*(d*.5-.008),w,.019,.018,umber,wool);
    f.panel(x+k*(w*.5-.008),y+.011,z,.018,.019,d-.021,umber,wool);
    const edge=z+d*.5*k;
    for(let i=0;i<49;i++){
      const u=x+(.5-(i+.48)/49)*(w-.117),t=.033+.027*hash(i,31+k);
      f.face([u-.027,y+.017,edge],[u+.018,y+.016,edge],[u+.022,y+.006,edge+t*k],[u-.022,y+.006,edge+t*k],i%3?dye:bone,wool)
    }
  }
 }
 function settee(j,x,y,z,w,c,porch=false){
   const fabric=porch?(dusk?0xbda681:0x77908d):(dusk?0xc3aa8c:0xd3cbba);
   const feet=[-.5*w+.18,.5*w-.18];
   for(let v of feet)for(let k of sides){
      const u=x+v,l=z+k*.379;
      bar(f,[u,y+.019,l],[u-v*.038,y+.278,l-.046*k],.046,umber,ipe,8);
      f.disc(u,y+.057,l,.048,.087,brass,metal,8)
   }
   const frame=dusk?0x62432e:0x685341;
   arc(f,x,y+.162,z,w-.093,.14,.987,frame,ipe,.117);
   // Catch the lower back of each loose cushion on a continuous rear rail.
   f.panel(x,y+.38,z-.439,w-.141,.209,.154,frame,ipe);
   f.panel(x,y+.459,z-.525,w-.277,.017,.012,brass,metal);
   f.panel(x,y+.232,z+.491,w-.354,.014,.016,brass,metal);
   const count=porch?2:3,depth=.812,span=(w-.411)/count;
   for(let i=0;i<count;i++){
     const X=x+span*(i+.5-count/2);
     j.pad(X,y+.286,z+.113,span-.008,.222,depth,fabric,.082);
     j.cushion(X,y+.389,z-.367,span+.028,.663,.313,porch?fabric:c,.124,.013*sin(i),i+z,false,true)
   }
   for(let k of sides){
     const X=x+k*(w*.5-.114);
     j.pad(X,y+.26,z,.222,.459,1.017,porch?c:fabric,.091);
     if(dusk){
       f.panel(X+.114*k,y+.38,z,.031,.318,.733,frame,ipe);
       for(let a of [-.221,0,.221])f.panel(X+.136*k,y+.456,z+a,.008,.099,.029,brass,metal)
     }
     const color=dusk?(k>0?0x906746:0x97513b):(k>0?0x67918d:0x23555e);
     j.cushion(x+k*(w*.5-.582),y+.511,z+.017,.61,.558,.234,color,.237,-.117*k,w+z+2*k,!porch);
   }
   if(!porch)j.cushion(x+(dusk?-.626:.449),y+.528,z+.023,.741,.362,.249,
      dusk?0x676f51:0xc3a47d,.356,.024,z+9,true);
   box(x,z,w,1.089,y,y+1.033,'seat')
 }
 function turn(x,y,z,shape,c,material,n=18){
   const geo=new T.LatheGeometry(shape.map(([r,h])=>new T.Vector2(r,h)),n);
   f.primitive(geo,x,y,z,1,1,1,c,material);geo.dispose()
 }
 // A linen shade over an opal lower diffuser at Windward. At Roselight,
 // a wire-wound lantern with stained paper and two timber end caps.
 function bedside(x,y,z,top,s,standing=false){
   const r=s*(standing?.94:1),cream=dusk?0xf5c98a:0xffe6b8;
   if(standing){
     const foot=y-.425;
     turn(x,foot,z,[[.119,0],[.153,.021],[.144,.038],[.083,.047],[.037,.073]],brass,metal,15);
     turn(x,foot+.059,z,[[.077,0],[.109,.049],[.122,.126],[.099,.215],[.041,.262],[.037,.318]],dusk?0x875436:0x4f7773,stone);
     f.disc(x,foot+.339,z,.038,.047,brass,metal,10);
     bar(f,[x,foot+.339,z],[x,y+.117,z],.017,brass,metal,8)
   }else{
     bar(f,[x,y+.188,z],[x,top,z],.009,umber);
     f.disc(x,top-.023,z,.089,.047,brass,metal,12)
   }
   const shade=dusk?[[.371,0],[.653,.122],[.84,.391],[.88,.693],[.826,.973],[.627,1.198],[.356,1.294]]:
     [[1,0],[.979,.111],[.917,.327],[.763,.627],[.657,.809],[.581,.886]];
   const profile=shade.map(([a,h])=>[r*a,r*h]),height=profile.at(-1)[1];
   turn(x,y,z,profile,cream,light,24);
   f.disc(x,y+.012,z,profile[0][0]*.968,.021,dusk?0xffe4ac:0xfff4d7,light,20);
   for(const i of [0,profile.length-1]){
     const [w,h]=profile[i];f.disc(x,y+h,z,w+.006,.018,dusk?umber:brass,dusk?ipe:metal,22)
   }
   f.disc(x,y+height+.017,z,.037,.061,bronzeTone,metal,10);
   if(dusk){
     for(let i=1;i<profile.length-1;i++){
       const [w,h]=profile[i];
       turn(x,y+h,z,[[w+.004,-.005],[w+.004,.005]],0xa57954,ipe,22)
     }
   }else for(let i=0;i<13;i++){
     const a=tau*i/13;
     const p=(r,h,t)=>[x+(r+.002)*cos(t),y+h,z+(r+.002)*sin(t)];
     for(let k=1;k<profile.length;k++){
       const u=profile[k-1],v=profile[k];
       f.face(p(...u,a-.009),p(...v,a-.009),p(...v,a+.009),p(...u,a+.009),0xc29c6e,metal)
     }
   }
 }
 const bronzeTone=0x76593c;
 function nightstand(u,y,n,k){
   arc(f,u,y+.021,.974,.729,.138,.639,umber,ipe,.101);
   arc(f,u,y+.151,.974,.893,.443,.826,dusk?0x70462f:0x866245,oak,.142,5);
   arc(f,u,y+.589,.974,.929,.021,.867,brass,metal,.152,5);
   arc(f,u,y+.608,.974,.939,.047,.881,dusk?0xc7ae95:0xd5cfc1,stone,.148,5);
   f.panel(u,y+.423,1.394,.617,.262,.018,cedar,oak);
   f.panel(u,y+.468,1.414,.234,.027,.022,brass,metal);
   f.panel(u,y+.456,1.416,.226,.009,.019,umber,ipe);
   box(u,.974,.928,.869,y,y+.739);
   if(k<0)bedside(u,y+1.079,.908,y+4.833,.284,true);
   else{
     bedside(u,y+1.634,.913,y+4.833,.331);
     vase(u+.124,y+.656,.861,.338,n);
     for(let j=0;j<2;j++)f.panel(u-.18,y+.681+.047*j,1.112,.263,.047,.19,j?0xad8b5f:trim,oak,0,[0,.097*j,0])
   }
 }
 function salonTable(x,y,z,tea=false){
   const W=tea?2.076:1.623,D=tea?1.156:.872,Y=tea?.394:.515;
   // A book-matched oval slab sits on a fluted drum. Its rounded corners
   // also support the original low tea setting without narrowing the aisle.
   const ellipse=(w,d,shape,tone,M,n=28)=>{
     const cap=new T.LatheGeometry(shape.map(([r,h])=>new T.Vector2(r,h)),n);
     const a=cap.attributes.position;
     const sign=t=>Math.sign(t)*Math.pow(abs(t),.724);
     for(let i=0;i<a.count;i++){
       const u=a.getX(i),v=a.getZ(i),R=hypot(u,v);
       if(R>0)a.setXYZ(i,sign(u/R)*R,a.getY(i),sign(v/R)*R)
     }
     cap.computeVertexNormals();
     f.primitive(cap,x,y,z,w*.5,1,d*.5,tone,M);cap.dispose()
   };
   const under=Y-.082;
   ellipse(W*.733,D*.766,[[.81,.019],[.894,.029],[.91,.092],[.812,.136],[.833,under-.034],[1,under]],
     dusk?0x644332:0x806041,ipe,24);
   ellipse(W*.664,D*.694,[[.982,.078],[1,.091],[.968,.111]],brass,metal,24);
   for(let j=0;j<32;j++){
      const a=j*tau/32,u=sin(a),v=cos(a);
      const X=x+Math.sign(u)*Math.pow(abs(u),.724)*W*.306,V=z+Math.sign(v)*Math.pow(abs(v),.724)*D*.32;
      bar(f,[X,y+.128,V],[X,y+under-.025,V],.008,umber,ipe,5)
   }
   ellipse(W,D,[[.01,under],[.945,under],[.993,under+.019],[1,Y-.026],[.97,Y-.003],[.864,Y],[0,Y]],
     tea?(dusk?0x81563b:0x936d4a):bone,tea?ipe:stone,32);
   ellipse(W,D,[[.992,Y-.065],[1,Y-.044]],brass,metal,32);
   const surface=y+Y;
   function china(u,v){
      const x0=x+u,z0=z+v;
      f.disc(x0,surface+.009,z0,.117,.018,brass,metal,16);
      turn(x0,surface+.017,z0,[[.041,0],[.066,.029],[.076,.094],[.075,.111],[.069,.112],[.059,.063]],milk,stone,14);
      f.disc(x0,surface+.104,z0,.066,.003,0x60361f,plain,14)
   }
   if(tea){
     box(x,z,2.086,1.16,y,y+.434);
     f.panel(x-.208,surface+.006,z,.824,.012,.518,dusk?0x91644a:0x7a9994,wool);
     for(let j=-4;j<=4;j++)f.panel(x-.21,surface+.014,z+j*.057,.796,.006,.011,brass,oak);
     china(-.454,.092);china(.028,.086);
     const u=x-.238,v=z-.104;
     turn(u,surface+.014,v,[[.08,0],[.129,.05],[.147,.108],[.116,.171],[.073,.192]],dusk?0x73432b:0x3e6865,stone,19);
     turn(u,surface+.193,v,[[.092,0],[.066,.019],[.024,.026],[.033,.049],[.001,.061]],dark,stone,16);
     f.pipe([[u+.069,surface+.115,v],[u+.199,surface+.131,v],[u+.234,surface+.199,v]],.024,dark,stone,7,8);
     f.pipe([[u-.112,surface+.147,v],[u-.186,surface+.223,v],[u-.064,surface+.305,v],
       [u+.093,surface+.293,v],[u+.128,surface+.18,v]],.013,brass,metal,6,13)
   }else{
     box(x,z,W,.842,y,y+.554,'seat');
     for(let j=0;j<2;j++){
       const u=x-.288+.019*j,v=z+.04-.02*j,Y0=surface+.052*j;
       f.panel(u,Y0+.026,v,.427,.052,.313,j?(dusk?0xbc7851:0x506c6c):umber,oak,0,[0,j*.163,0]);
       f.panel(u+.009,Y0+.024,v,.418,.035,.318,milk,plain,0,[0,j*.163,0]);
       f.panel(u-.023,Y0+.054,v,.204,.004,.059,j?brass:milk,metal,0,[0,j*.163,0])
     }
     china(.111,.185)
   }
   const jar=x+(tea?.544:.399),v=z-.084;
   turn(jar,surface,v,[[.079,0],[.11,.041],[.124,.126],[.108,.196],[.049,.238],[.044,.288],
      [.052,.305],[.037,.306],[.034,.24]],dusk?0x765746:0x83968c,stone,18);
   f.disc(jar,surface+.278,v,.047,.014,brass,metal,12);
   sprig(f,jar,surface+.296,v,tea?.358:.316,dusk?13:7,true);
   for(let j of [-1,1]){
     const p=[jar+.12*j,surface+.677,v+.056*j];
     bar(f,[jar,surface+.267,v],p,.004,0x4c6739,plain);
     for(let i=0;i<6;i++){
       const a=tau*i/6;
       f.face(p,[p[0]+.067*cos(a),p[1]+.063,p[2]+.06*sin(a)],
         [p[0]+.084*cos(a+.36),p[1]+.083,p[2]+.08*sin(a+.353)],
         [p[0]+.049*cos(a+.864),p[1]+.054,p[2]+.048*sin(a+.864)],dusk?0xf1c2b4:milk,plain)
     }
   }
 }
 function headRail(j,x,y,c,style){
   const panels=dusk?4:7;
   f.panel(x,y+.83,.223,5.373,1.375,.173,umber,ipe);
   for(let i=0;i<panels;i++){
     const w=5.31/panels,u=x+(i+.5-panels*.5)*w;
     const tone=dusk?(style===1?0x6b7161:0x8e6950):[0x386c72,0x527074,0x775841,0x46616b][style];
     // Broad vertical segments share a stitched reveal under a polished cap.
     j.grid(8,6,(a,b)=>{
       const U=sin((a-.5)*PI),V=sin((b-.5)*PI);
       const depth=Math.pow(max(0,(1-U*U)*(1-V*V)),.298);
       return cloth(u+(w*.5-.006)*U,y+.826+.662*V,.287+.142*depth,.636+.338*depth)
     },tone,0,false);
     f.panel(u-w*.5,y+.835,.318,.009,1.29,.009,brass,metal)
   }
   f.panel(x,y+1.514,.323,5.389,.038,.258,brass,metal);
   f.panel(x,y+1.489,.443,5.344,.014,.012,honey,light);
   const z=.246,centre=y+2.466;
   bar(f,[x,centre,.148],[x,centre,.206],.714,brass,metal,40);
   bar(f,[x,centre,.206],[x,centre,.229],.679,dusk?0xead8ba:pale,stone,40);
   if(dusk){
     bar(f,[x+.184,centre+.171,z],[x+.184,centre+.171,z+.009],.172,0xbf7041,metal,23);
     for(let k=0;k<3;k++){
       const w=[.551,.533,.438][k],pts=[];
       for(let i=-8;i<=8;i++){
         const a=i/8;
         pts.push([x+w*a,centre-.065-.106*k+(.164-.018*k)*sin(a*3.261+style+.581*k),z+.011*k+.018])
       }
       for(let i=1;i<pts.length;i++){
         const a=pts[i-1],b=pts[i],q=a=>[a[0],min(a[1],centre-.242-.069*k),a[2]];
         f.face(a,b,q(b),q(a),[0xa4895e,0x788168,0x545d4e][k],plain)
       }
     }
   }else{
     const p=(u,v)=>[x+u,centre+v,z];
     f.face(p(-.043,.431),p(-.043,-.147),p(-.354,-.147),p(-.213,.117),c,plain);
     f.face(p(.011,.322),p(.283,-.136),p(.152,-.133),p(.011,-.13),0xb2844a,metal);
     for(let i of [-1,1])stroke(p(.1,-.173),p(.331*i,-.185),.022,umber,metal);
     for(let k=0;k<3;k++)for(let i=-6;i<6;i++){
       const pt=t=>[x+t*.074,centre-.251-.075*k+.027*sin(.949*t+.298*k+style),z+.011];
       stroke(pt(i),pt(i+1),.01,0x527e80,plain)
     }
   }
 }
 function guest(n){
  const i=Math.floor((n-1)/2)+1,x=n%2?-11.72:11.72,y=L[i],
   style=dusk?[1,2,0,3][n-1]:n-1,twin=style===1,code=i+1+'0'+(n%2?1:2),c=[accent,0x6f8983,0x976958,dusk?0x7b7c51:0x436883][style];
  const a=at(x,y,0),r={id,n,room:String(n),block:id,code,type:types[n-1],label:code+' · '+types[n-1],floor:i+1,
    plan:twin?'twin':style===2?'reading':style===3?'tatami':'ocean',x:a.x,y:a.y,z:a.z,u:x,base:y,h:H,w:8.94,slide:0,
    arrival:wp(x-.192,y,5.583,-.866,-.111),bed:wp(x-2.017,y,2.698,-1.33,-.1)};
  rooms.push(r);door(r);
  const inside=()=>roomHere()===r&&occupancy(r);
  for(let k of sides){
   const u=x+8.908*k;
   glassRun([u,-7.169],[u,11.731],y,H-.409,3.124);
   wall(u,y,13.36,.123,2.051,3.33,pale,stone);
   glassRun([x+k*1.424,11.731],[u,11.731],y,H-.407,2.482);
   if(k>0)for(let j=0;j<16;j++){
    const v=t=>[x+8.73-t*.157,11.267+.155*(t%2)];
    strip(m,v(j),v(j+1),y+.068,4.742,j%2?milk:bone,wool)
   }
   // Full-height side privacy screens protect the bath and headboard.
   for(let j=0;j<18;j++){
    const v=t=>[x+k*(8.67+.14*(t%2)),-6.998+t*.514];
    strip(m,v(j),v(j+1),y+.06,4.751,j%2?pale:bone,wool)
   }
   box(x+k*8.771,-2.371,.229,9.152,y,y+4.73);
   f.panel(x+k*8.463,y+2.41,3.273,.41,4.654,2.177,dusk?cedar:bone,oak);
   box(x+k*8.463,3.273,.418,2.177,y,y+H-.4);
   for(let j=0;j<8;j++)strip(f,[x+k*8.206,2.364+.25*j],[x+k*8.187,2.437+.25*j],y+.111,4.661,brass,metal)
  }
  // A recessed sideboard and slatted feature wall behind the bed.
  const b=x-4.67,tailor=tailoring(r);
  roomRug(tailor,b,y,2.889,6.549,5.916,style===2?0xb1ab95:0xb3a595,true,twin);
  wall(b,y,-.063,6.177,3.548,.259,umber,ipe);
  for(let j=-14;j<=14;j++)strip(f,[b+.202*j-.044,.157],[b+.202*j+.044,.149],y+.051,3.49,cedar,oak);
  headRail(tailor,b,y,c,style);
  if(style===2){
   for(let j of [-1,1])for(let k of [-1,1]){
    bar(f,[b+j*1.593,y+.073,2.003+k*1.401],[b+j*1.593,y+3.114,2.003+k*1.401],.039,brass);
    bar(f,[b+j*1.593,y+3.098,2.003+k*1.401],[b-j*1.593,y+3.098,2.003+k*1.401],.034,brass);
    box(b+j*1.593,2.003+k*1.401,.081,.081,y,y+3.123)
   }
   f.panel(b,y+3.121,2.003,3.191,.049,2.817,milk,wool)
  }
  if(twin){bedSet(r,b-.927,2.042,1.376,c,tailor);bedSet(r,b+.927,2.042,1.376,c,tailor)}
  else bedSet(r,b,2.042,2.722,c,tailor);
  for(let k of sides)nightstand(b+k*2.317,y,n,k);
  if(twin){
   for(let k of sides){
    stool(tailor,b+k*.939,y,4.177,1.365,.627,dusk?0xa8704d:0x789797);
    box(b+k*.939,4.177,1.369,.628,y,y+.49)
   }
  }else{
   stool(tailor,b,y,4.177,2.686,.714,dusk?0x7b7557:0xbca887);
   box(b,4.177,2.691,.72,y,y+.49)
  }
  // Screened bathroom with window seat and oval soaking tub.
  wall(x+1.718,y,-4.63,.209,3.75,4.945,bone,stone,f);
  wall(x+6.639,y,-1.12,4.533,3.76,.193,cedar,oak,f);
  for(let j=0;j<16;j++)strip(f,[x+4.68+j*.257,-.914],[x+4.773+j*.257,-.897],y+.04,3.731,umber,ipe);
  f.panel(x+5.32,y+.866,-6.319,6.058,.416,1.116,cedar,oak);
  f.panel(x+5.32,y+1.098,-6.319,6.109,.087,1.16,milk,stone);
  box(x+5.32,-6.319,6.131,1.181,y,y+1.167);
  for(let j of [3.811,6.946]){
   const u=x+j;
   f.panel(u,y+2.177,-6.846,1.833,1.816,.073,0x9aa9a8,metal);
   for(let k of sides)f.panel(u+.881*k,y+2.171,-6.799,.034,1.732,.026,honey,light);
   f.disc(u,y+1.22,-6.292,.318,.142,milk,stone,16);
   f.disc(u,y+1.292,-6.292,.246,.013,pale,plain,16);
   bar(f,[u,y+1.116,-6.756],[u,y+1.543,-6.756],.028,brass);
   bar(f,[u,y+1.541,-6.757],[u,y+1.54,-6.469],.028,brass)
  }

  const tub=x+6.239;
  arc(f,tub,y+.059,-3.579,3.024,.608,1.697,milk,stone,.827,6);
  arc(f,tub,y+.667,-3.579,2.753,.016,1.427,0x79b7ae,plain,.681,6);
  bar(f,[tub-1.664,y,-3.593],[tub-1.664,y+.955,-3.593],.04,brass);
  bar(f,[tub-1.664,y+.955,-3.593],[tub-1.184,y+.955,-3.593],.039,brass);
  box(tub-.087,-3.579,3.211,1.725,y,y+.808);
  act(x+3.79,y,-3.617,1.614,'浴室 · 泡浴',()=>sit(r.label+' · 泡浴',tub-.576,y+1.17,-3.579,tub+2.66,y+1.013,-3.313),inside);
  // Tea salon or a small working library facing the balcony.
  roomRug(tailor,x+4.84,y,5.049,5.631,5.043,pale);
  settee(tailor,x+4.876,y,3.883,3.68,bone);
  if(style===3)salonTable(x+4.73,y,5.826,true);
  else salonTable(x+4.867,y,5.88);
  if(style===2||style===3){
   wall(x+6.406,y,-.717,3.674,3.466,.26,dark,ipe,f);
   for(let j=0;j<4;j++){
    f.panel(x+6.409,y+.651+j*.596,-.426,3.686,.053,.489,cedar,oak);
    for(let k=0;k<16;k++){
     const h=.261+.19*hash(j,k);
     strip(f,[x+4.701+k*.209,-.249],[x+4.871+k*.209,-.248],y+.68+j*.596,h,[accent,bone,umber,brass][(k+j)%4],plain)
    }
   }
  }
  bedside(x+4.816,y+2.694,5.857,y+4.82,.527);
  // Private loggia, sliding opening on the central sightline.
  settee(tailor,x+4.133,y,12.919,3.238,pale,true);
  tailor.finish();
  vase(x-6.829,y,13.556,1.015,n);box(x-6.829,13.556,.702,.701,y,y+1.18);
  for(let j of [-1,1]){
   f.panel(x+j*1.452,y+2.414,11.729,.112,4.843,.142,brass,metal);
   f.panel(x+j*1.452,y+1.187,11.62,.041,.526,.069,brass,metal)
  }
  arc(f,x-4.859,y+.082,-6.411,6.567,2.963,.886,cedar,oak);
  for(let i=0;i<6;i++){
   f.panel(x-7.496+.992*i,y+1.586,-5.933,.948,2.887,.088,i%2?cedar:bone,i%2?oak:stone);
   f.panel(x-7.112+.992*i,y+1.341,-5.867,.026,.507,.047,brass,metal)
  }

  box(x-4.859,-6.366,6.575,1.022,y,y+3.05);
  for(let k of sides){
   f.panel(x+6*k,y+4.776,2.344,4.083,.101,15.037,cedar,oak);
   f.panel(x+3.916*k,y+4.755,2.338,.051,.059,14.995,honey,light)
  }
  act(x-.192,y,5.583,1.997,'客房休息 · '+r.label,()=>roomMenu(r),inside);
  act(x-2.017,y,2.698,2.04,'床侧 · 休息与房卡',()=>roomMenu(r),inside);
  act(x+2.397,y,4.392,1.37,'客厅 · 临窗小坐',()=>roomMenu(r),inside);
  act(x+1.519,y,13.211,1.809,'阳台 · 观景',()=>sit(r.label+' · 阳台',x+4.219,y+1.36,13.024,x+1.159,y+.748,22),inside);
  act(x,y,-5.217,1.178,'客房 · 查看房卡',()=>Life9.service(id),inside);
  shots[id+'-'+n]={eye:[x-.345,y+1.603,6.24],target:[b,y+1.243,1.841],fov:65}
 }
 function counter(x,y,z,title,keys){
  const w=keys?keys.length*1.18+1.364:7.166;
  arc(f,x,y,z,w,1.023,1.288,cedar,oak,.436);
  arc(f,x,y+.981,z,w+.168,.10,1.411,bone,stone,.442);
  f.panel(x,y+.944,z+.658,w-.716,.031,.03,honey,light);
  for(let i=0;i<27;i++){
   const u=x+(i-13)*(w-.841)/27;
   strip(f,[u-.026,z+.66],[u+.027,z+.68],y+.166,.737,umber,ipe)
  }
  box(x,z,w+.165,1.406,y,y+1.123);
  if(keys){
   sell(title,x,y,z,keys);vase(x-w/2+.46,y+1.083,z,.484,31);
   wall(x,y,z-2.884,w+.086,3.878,.38,trim,ipe,f);
   for(let j=0;j<3;j++){
    f.panel(x,y+1.56+.649*j,z-2.541,w-.463,.07,.408,brass,metal);
    f.panel(x,y+1.522+.649*j,z-2.403,w-.496,.018,.043,honey,light);
    for(let i=0;i<10;i++){
     const u=x+(i-4.5)*(w-.788)/10,v=y+1.599+j*.649,h=.184+.235*hash(i,j+1);
     if((i+j)%6===1||i%3===0)continue;
     f.disc(u,v+h*.5,z-2.549,.092,h,[pale,brass,accent,bone][(i+j)%4],plain,8);
     f.panel(u,v+h,z-2.549,.179,.024,.174,brass,metal)
    }
   }
  }else{
   act(x,y,z+1.899,2.913,name+' · 入住与退房',()=>Life9.service(id));
   for(let k of sides){
    vase(x+2.838*k,y+1.082,z,.478,13);
    f.panel(x+k*1.631,y+1.269,z,.492,.327,.046,dark,metal,.022,[-.149,0,0]);
    f.panel(x+k*1.631,y+1.11,z,.434,.033,.361,brass,metal)
   }
   f.disc(x,y+1.115,z+.214,.1,.063,brass,metal,16);
   f.disc(x,y+1.191,z+.214,.042,.088,brass,metal,14)
  }
  for(let i=-1;i<=1;i++)pendant(x+i*1.662,y+2.499+.141*abs(i),z,y+4.804,.421)
 }
 function meals(x,y,z){
  rug(x,y,z,4.299,3.272,dusk?0xb4a389:0x859b95);
  f.disc(x,y+.395,z,.183,.693,cedar,oak,12);
  f.disc(x,y+.776,z,.821,.107,bone,stone,28);
  box(x,z,1.434,1.44,y,y+.841,'seat');vase(x,y+.833,z,.33,9);
  for(let k of sides){
   const u=x+k*1.216;
   f.disc(u,y+.287,z,.218,.437,umber,ipe,12);
   f.disc(u,y+.512,z,.388,.138,tint,wool,18);
   for(let j=-5;j<5;j++){
    const p=i=>[u+k*.356*cos(.25*i),z+.356*sin(.25*i)];
    strip(f,p(j),p(j+1),y+.452,.526,trim,wool)
   }
   box(u,z,.807,.761,y,y+1.01,'seat');
   const v=x+k*.543;
   f.disc(v,y+.845,z,.217,.034,brass,metal,18);
   f.disc(v,y+.866,z,.191,.026,milk,stone,18);
   f.panel(v,y+.89,z,.257,.03,.089,trim,wool);
   f.disc(v-k*.11,y+.854,z+k*.367,.094,.031,milk,stone,12);
   f.disc(v-k*.11,y+.92,z+k*.367,.067,.116,milk,stone,14);
   f.disc(v-k*.11,y+.982,z+k*.367,.057,.006,0x714834,plain,14)
  }
  pendant(x,y+2.32,z,y+4.856,.522);
  act(x,y,z+1.39,1.669,'早餐厅 · 入座',()=>sit(name+' · 早餐',x+.999,y+1.328,z,x-.738,y+.861,z-.016))
 }
 function seat(x,y,z,title,c){
  rug(x,y,z+1.152,5.604,4.316,pale);
  bench(x,y,z,4.121,c);table(x,y,z+1.815,1.998);
  act(x+1.476,y,z+1.53,1.898,title,()=>sit(title,x+.558,y+1.328,z+.137,x-2.69,y+.813,z+11))
 }
 function column(x,y,z,h,r=.242){
  m.disc(x,y+.5*h,z,r,h,bone,stone,10);
  f.disc(x,y+.151,z,r+.053,.279,brass,metal,12);
  f.disc(x,y+.314,z,r+.049,.034,honey,light,12);
  box(x,z,r*1.883,r*1.883,y,y+h,'post')
 }
 function canopy(){
  // The shell has a sinusoidal soffit over the breezy tea terrace. The
  // other inn uses intersecting pitched folds above a lantern court.
  const reg=ctx.skin(.292),nx=dusk?12:22,nz=6;
  const point=(i,j)=>{
   const u=i/nx,v=j/nz,x=(2*u-1)*(dusk?23.56:23.962),
    z=dusk?-5.25+22.669*v:-6.843+v*(23.487+2.19*sin(u*PI));
   const h=dusk?3.454+2.854*(1-abs(4*(u% .5)-1))+.614*cos(PI*2*v):
      4.639-1.62*cos(2*PI*u)*cos(PI*v)+.904*sin(2*PI*u+v*2.447);
   return [x,deck+h,z]
  };
  function below(a,t=.292){return [a[0],a[1]-t,a[2]]}
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const a=point(i,j),b=point(i,j+1),c=point(i+1,j+1),d=point(i+1,j);
   reg(a,b,c,d);
   for(const B of [m,far]){
    B.face(a,b,c,d,dusk?0x685f5b:milk,dusk?metal:stone);
    B.face(below(d),below(c),below(b),below(a),dusk?cedar:bone,oak);
    const e=(v,w)=>B.face(v,w,below(w),below(v),dusk?trim:milk,stone);
    if(!i)e(a,b);if(i===nx-1)e(c,d);if(!j)e(d,a);if(j===nz-1)e(b,c)
   }
   const q=(a,t)=>[a[0]+.063,a[1]+t,a[2]];
   m.face(below(a,.339),below(b,.339),q(b,-.339),q(a,-.339),i%3===0?honey:umber,i%3===0?light:ipe)
  }
  for(let i of (dusk?[1,5,7,11]:[2,8,14,20]))for(let j of [1,5]){
   const a=point(i,j);column(a[0],deck,a[2],a[1]-deck-.233,.171);
   far.panel(a[0],(a[1]+deck)/2,a[2],.244,a[1]-deck,.244,brass,metal)
  }
  for(let i of (dusk?[3,9]:[5,17])){
   const a=point(i,3);pendant(a[0],deck+2.443,a[2],a[1]-.281,.539)
  }
 }
 function facade(){
  for(let i=0;i<4;i++){
   const y=L[i],h=H-.418;
   for(let k of sides){
    strip(far,[k*21.836,-17.305],[k*21.836,13.584],y,h,trim);
    strip(far,[k*2.597,13.571],[k*21.852,13.571],y,h,i===0?dark:trim);
    for(let j=0;j<6;j++){
     const x=k*(3.561+j*3.017);
     strip(far,[x-.968,13.599],[x+.968,13.599],y+.386,h-.967,(j+i)%3?0x749799:0xe3bc83)
    }
    const x=k*19.661;
    if(!i||i===3){
     for(let z of [-7.97,6.611,13.721])column(x,y,z,h);
     const u=21.647*k;
     glassRun([u,-16.974],[u,12.471],y,h,3.677);
     for(let j=0;j<14;j++)m.panel(u+.33*k,y+h*.5,10.611-j*1.755,.472,h,.109,cedar,ipe,0,[0,.32*k,0]);
     glassRun([k*4.173,13.797],[k*19.651,13.797],y,h,3.243)
    }
    // Travertine reveals and shutters shade alternately deep and shallow bays.
    for(let j=0;j<3;j++){
     const u=k*(dusk?4.813+j*6.111:5.161+j*6.648);
     const v=14.368;
     if(dusk){
      const b=(i+j)%2===1?4:2;
      for(let t=0;t<b;t++){
       const x=u+k*t*.362;
       m.panel(x,y+h/2,v,.172,h,.512,t%2?trim:cedar,ipe,0,[0,.466*k,0])
      }
      box(u+k*.181*(b-1),v,.46+(b-1)*.362,.536,y,y+h)
     }else{
      m.panel(u,y+h/2,v,.228,h,.424,milk,stone,0,[0,-.314*k,0]);
      box(u,v,.324,.439,y,y+h)
     }
     far.panel(u,y+h/2,v,.341,h,.372,dusk?cedar:milk);
     if(j!==1){
      m.panel(u-k*.899,y+h-.139,12.109,3.469,.058,.093,honey,light);
      f.panel(u-k*.899,y+h-.199,12.109,3.484,.051,.344,brass,metal)
     }
    }
   }
   strip(far,[-21.83,-17.255],[21.83,-17.255],y,h,dark);
   if(!i)glassRun([-21.62,-17.329],[21.62,-17.329],y,h,3.312);
   if(i===3)glassRun([-21.62,-17.249],[21.62,-17.249],y,h,3.367);
   if(i===1||i===2){
    for(let k of sides)column(k*2.18,y,13.746,h,.217)
   }
   if(dusk){
    // Bronze upturned corners cantilever beyond the balcony.
    const fold=ctx.skin(.23);
    for(let k of sides){
     const a=[k*20.16,y+4.77,14.395],b=[k*25.947,y+5.887,16.329],
       c=[k*25.336,y+5.488,-13.61],d=[k*20.11,y+4.757,-16.111];
     fold(a,b,c,d);
     for(let B of [m,far])B.face(a,b,c,d,trim,ipe);
     for(let a0 of [[a,b],[b,c],[c,d]])m.face(a0[0],a0[1],[a0[1][0],a0[1][1]-.223,a0[1][2]],[a0[0][0],a0[0][1]-.223,a0[0][2]],brass,metal)
    }
   }
  }
  const porch=ctx.skin(.233);
  for(let k of sides){
   column(k*3.368,0,18.333,dusk?4.858:4.884,.281);
   tree(12.68*k,0,19.671,1.223,k+12);
   // Raked entrance soffit with a copper edge.
   const a=[0,4.727,14.01],b=[0,dusk?5.395:4.811,21.141],
    c=[k*6.643,dusk?4.397:4.904,19.935],d=[k*6.633,4.614,14.01];
   porch(a,b,c,d);m.face(a,b,c,d,dusk?trim:milk,stone);
   m.face(b,c,[c[0],c[1]-.212,c[2]],[b[0],b[1]-.212,b[2]],brass,metal);
   f.face([b[0],b[1]-.219,b[2]],[c[0],c[1]-.219,c[2]],[c[0],c[1]-.251,c[2]],[b[0],b[1]-.251,b[2]],honey,light)
  }
 }
 function finishing(){
  // Narrow relief and a pair of deep, alternating screens break the
  // rhythm of the galleries. Private thresholds always stay on the inside.
  const bx=dusk?14.82:13.25;
  for(let i=1;i<=3;i++){
   const k=(i%2?1:-1)*(dusk?1:-1),y=L[i],X=k*bx;
   const hooks=dusk?9:13;
   for(let j=0;j<hooks;j++){
    const x=X+k*(j-(hooks-1)*.5)*.448;
    const z=15.48+.423*cos(j*PI/(hooks-1));
    const r=dusk?.274:.228;
    strip(m,[x-r*.32,z-r],[x+r*.32,z+r],y+.249,H-.693,dusk?cedar:milk,dusk?ipe:stone);
    strip(m,[x+r*.32,z+r],[x+r*.32+.063,z+r-.027],y+.249,H-.693,dusk?brass:tint,metal)
   }
   box(X,15.468,.468*hooks,1.179,y,y+4.86);
   for(let v of [y+.26,y+4.711]){
    m.panel(X,v,15.516,hooks*.468+.389,.141,1.469,dusk?umber:milk,dusk?ipe:stone);
    m.panel(X,v-.077,16.193,hooks*.468+.301,.018,.055,honey,light)
   }
   if(!dusk){
    // A suspended loggia extends out from alternate ends of the white facade.
    const u=-k*17.029;
    m.panel(u,y-.048,15.49,9.871,.394,2.428,milk,stone);
    m.panel(u,y+1.073,16.788,9.871,.164,.346,milk,stone);
    m.panel(u,y+.978,16.788,9.914,.041,.35,brass,metal);
    box(u,15.49,9.871,2.428,y-.245,y+.15,'slab');
    box(u,16.785,9.871,.35,y+.961,y+1.201,'rail');
    for(let s of sides){
     const x=u+s*4.878;
     m.panel(x,y+2.379,16.437,.201,4.63,.991,milk,stone);
     box(x,16.437,.209,.991,y,y+4.74);
     far.panel(x,y+2.379,16.437,.201,4.63,.991,milk)
    }
    far.panel(u,y+.198,15.49,9.871,.596,2.41,milk)
   }
   // The planter lips run along the outer rail, set back from the doorways.
   for(let side of sides){
    const x=side===k?side*7.858:side*16.166,z=dusk?14.479:side===k?15.479:15.865;
    const w=dusk?4.109:4.992;
    m.panel(x,y+.417,z,w,.637,.796,dusk?trim:bone,dusk?ipe:stone);
    m.panel(x,y+.74,z,w+.079,.061,.826,brass,metal);
    box(x,z,w,.81,y,y+.83);
    for(let j=0;j<11;j++){
     const u=x+(j-5)*w/11,h=.227+.455*hash(j+30,i*side);
     for(let r of sides){
      const a=u+r*.369;
      m.face([u,y+.721,z],[a,y+.848+h,z-.11],[a+.133,y+.854+h*.6,z+.116],[u,y+.794,z+.344],
       r===1?0x537e5a:0x71915b,plain)
     }
     if(j%3===0)sprig(f,u,y+.721,z,.579,j+i,true);
     const s=.39+.673*hash(j,i+3);
     for(let v=0;v<4;v++){
      const a=u+.07*sin(j+v),b=y+.961-s*v*.227;
      m.face([a,b,z+.405],[a-.167,b-.137,z+.479],[a-.056,b-.307,z+.426],[a+.153,b-.114,z+.482],
       v%2?0x507047:0x728a5d,plain)
     }
    }
   }
  }
  // Inlaid path on the forecourt and a floating fan of illuminated ceiling ribs.
  const warmMetal=dusk?0xc19266:0x92b7b2;
  for(let k of sides){
   for(let i=0;i<3;i++){
    const u=k*(2.101+i*.114);
    f.panel(u,.008,13.043,.042,.012,18.312,i===1?trim:brass,metal)
   }
   for(let j=0;j<12;j++){
    const x=k*(.351+j*.642),z=8.727+.35*cos(j*.52);
    const angle=k*(dusk?.029*j:.157*sin(.5*j)),length=9.38+1.51*cos(.42*j);
    f.panel(x,4.667,z,.213,.293,length,dusk?cedar:bone,oak,0,[0,angle,0]);
    f.panel(x,4.514,z,.043,.026,length-.171,j%3?brass:honey,j%3?metal:light,0,[0,angle,0])
   }
   for(let j=0;j<5;j++){
    const x=k*(6.7+3.432*j);
    f.panel(x,.007,4.7,.022,.01,22.389,0xb1a38b,metal);
    for(let z of [-5.92,4.72,11.71])f.disc(x,4.796,z,.131,.029,honey,light,10)
   }
   // Brass side markers flanking the open entrance.
   m.panel(k*3.295,1.66,18.599,.12,3.257,.083,brass,metal);
   m.panel(k*3.295,1.663,18.644,.059,2.973,.027,honey,light)
  }
  for(let j=0;j<=9;j++){
   const z=4.522+j*1.951;
   f.panel(0,.009,z,4.151,.009,.013,0xb4a995,metal);
   if(j%2===0)for(let k of sides){
    const p=(t,v)=>[k*(1.758+t),.016,z+v];
    f.face(p(0,-.39),p(.124,0),p(0,.39),p(-.124,0),warmMetal,metal)
   }
  }
  // The south-facing fronts of the signs remain legible from the approach.
  const style={bg:dusk?'#493731':'#1b4148',rim:'#c9ad82',ink:'#fff3d4'};
  m.panel(0,3.989,18.423,3.913,1.06,.136,brass,metal);
  box(0,18.423,3.913,.147,3.459,4.522);
  R8.plaque(group,0,3.989,18.502,name,dusk?'I B I S    /    I N N':'B R I S A    /    I N N',3.81,0,style);
  m.panel(0,.671,3.846,3.224,.877,.063,dark,metal);
  R8.plaque(group,0,.671,3.884,'← 楼梯　前台　电梯 →','S T A I R   /   D E S K   /   L I F T',3.103,0,style);
  for(let k of sides)bar(f,[1.66*k,4.471,18.423],[1.66*k,4.948,18.423],.021,brass);
 }
 function publicSpaces(){
  const y=L[3];
  counter(0,0,3.161);
  // Wall sculpture formed by metal wavelets or a fan of lacquered feathers.
  wall(0,0,.381,8.804,4.659,.433,dark,ipe);
  bar(f,[0,2.756,.602],[0,2.756,.671],1.275,brass,metal,41);
  bar(f,[0,2.756,.679],[0,2.756,.718],1.219,dusk?tint:milk,stone,39);
  for(let j=0;j<14;j++){
   const pt=t=>dusk?[t*2.147,1.777+(.226*j)*(1.-.428*abs(t))+.39*sin(t*1.81),.763]:
    [t*3.986,1.789+j*.131+.543*sin(2.441*t+.18*j),.774];
   for(let k=-8;k<8;k++)stroke(pt(k/8),pt((k+1)/8),.021,j%3?brass:accent)
  }
  for(let k of sides){
   column(k*5.279,0,5.104,H-.398,.244);
   tree(k*7.145,0,11.659,.903,k+5)
  }
  seat(-12.561,0,7.541,'大堂 · 茶几旁小坐',tint);
  counter(12.884,0,1.981,dusk?'栖霞早餐 · 茶与面包':'风帆早餐 · 现烘与咖啡',
   dusk?['tea','bun','milk','jam','berry']:['coffee','loaf','juice','cake','meal']);
  counter(-13.32,0,-4.673,dusk?'栖霞花事':'海风小铺',dusk?['flowers','tea','soap','oil']:['glass','postcard','shell','sunscreen']);
  for(let x of [10.719,16.315])meals(x,0,8.536);
  // Two very different public parlours. A tea library and a sail loft.
  counter(-12.06,y,2.469,dusk?'茶书馆 · 茶点':'白帆会所 · 茶点',dusk?['tea','cake','loaf','jam']:['coffee','cake','milk','bread']);
  seat(11.614,y,5.646,dusk?'书廊 · 阅读席':'望潮 · 观景席',pale);
  for(let j=0;j<3;j++){
   const x=7.114+j*4.119;
   wall(x,y,-3.365,3.776,3.38,.436,umber,ipe,f);
   for(let k=0;k<5;k++){
    f.panel(x,y+.411+k*.553,-2.976,3.692,.063,.411,cedar,oak);
    if(dusk){
     for(let i=0;i<15;i++){
      if(j===1&&k===2&&i>4&&i<10)continue;
      const h=.237+hash(k+j,i)*.166;
      strip(f,[x+(i-7)*.221-.094,-2.812],[x+(i-7)*.221+.094,-2.806],y+.461+k*.553,h,[bone,cedar,accent,trim][(i+j+k)%4],plain)
     }
    }else for(let i of [-1,1]){
     const u=x+i*.803,h=y+.491+k*.553;
     f.panel(u,h,-2.983,.855,.123,.278,cedar,oak);bar(f,[u,h,-2.938],[u,h+.429,-2.938],.011,brass);
     f.face([u,h+.421,-2.927],[u+.346,h+.077,-2.927],[u,h+.077,-2.927],[u,h+.421,-2.927],milk,wool)
    }
   }
  }
  meals(-12.059,y,9.119);
  for(let k of sides){
   seat(k*10.216,deck,6.804,dusk?'晖庭 · 黄昏茶席':'望潮 · 屋顶小坐',k===1?pale:tint);
   tree(k*17.568,deck,2.998,1.19,10+k);
   for(let j of [-1,1])tree(k*12.876+j*3.986,deck,13.541,1.111,j+6)
  }
  act(0,deck,13.241,2.42,dusk?'晖庭 · 取景':'风帆 · 取景',()=>Trips.pick(name+' · 屋顶','可在屋顶取景，或调整全岛时刻。',[
   ['向海湾望去','拖动环顾，空格拍照',()=>sit(name,0,deck+1.712,16.44,6.211,deck-4.023,44),true],
   ['选择光线','打开原游戏时刻面板',()=>skyMenu()]
  ]))
 }
 for(let i=1;i<5;i++)plate(i);
 for(let i=0;i<4;i++)stairs(i);
 for(let i=0;i<5;i++)liftHall(i);
 for(let n=1;n<=4;n++)guest(n);
 facade();canopy();publicSpaces();finishing();
 // Keep the original closures' room arrays private. Calls for other hotels
 // still pass through, including a previously installed Inn10.
 const prev={...Resort9};
 Resort9.hotelRooms=prev.hotelRooms.concat(rooms);
 Resort9.roomHere=(...args)=>roomHere(...args)||prev.roomHere(...args);
 Resort9.allowedAt=(x,y,z)=>allowedAt(x,y,z)&&prev.allowedAt(x,y,z);
 for(let [key,fn] of Object.entries({visit,lift,enterHotel,bed:(_,n)=>rooms[+n-1]?.bed||null})){
  Resort9[key]=(which,...args)=>which===id?fn(which,...args):prev[key](which,...args)
 }
 Trips.handlers.push(doors);
 shots[id]={eye:[-2.461,1.784,12.506],target:[.339,2.142,2.297],fov:68};
 return {name,id,rooms,levels,front,landing,actions,counters,shots,visit,enterHotel,roomHere,allowedAt,lift,ride,doors}
}
