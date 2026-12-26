// The moving hanger, visible cabin and player socket are driven by the
// same point on a sagged cable. A world clock allows boarding with a partner.
const Tram=(()=>{
 const {group,model,lerp:L,smooth:S,brushed,plain,ipe,luminous,softGlass,shadedGlass,plaque,floor,fence,action,travertine}=R8;
 const hub=group('穿林缆车'),steel=0x4d5756,bronze=0xb78d5c,ivory=0xf7ebd3;
 const K=Ridge.cable,ids=['cable','middle','high'],titles=['山下站','水幕中站','云顶上站'];
 const landings=[[-164,4,-15.88,-.049,-.021],[-166.37,44,-51.547,1.616,-.08],[-148,78,-68.61,1.247,-.081]];
 for(let i=0;i<3;i++){
  Trips.point(ids[i],i===0?'穿林缆车':titles[i],...landings[i],['坐到水幕厅，或继续换乘上云顶。','西北侧是滑车，向东进水幕厅。','向东沿短坡到达云顶台。'][i],5)
 }
 Trips.point('zipLift','林梢升降梯',-118,2,-33.21,0,.12,'从山脚橙旗下乘梯去旧滑索。',3.2);
 const stations=model(group('玻璃站台',hub));
 for(let i=0;i<3;i++){
  let [x,y,z]=K[i],m=stations,w=i===1?11.35:9.61,d=9.36;
  m.panel(x,y-.474,z,w,.875,d,0x8a7061,travertine,.092);
  m.panel(x,y-.058,z,w+.068,.103,d+.068,0xe6d5b4,ipe);
  floor(x,z,w,d,y,.917);
  for(let s of [-1,1]){
   for(let k of [-1,1]){
    const u=x+(w/2-.551)*s,v=z+(d/2-.611)*k;
    m.panel(u,y+2.236,v,.242,4.51,.242,steel,brushed,.027);
    m.panel(u,y+.26,v,.384,.539,.392,bronze,brushed,.045);
    bodyAt(u,v,.319,.319,y-.05,y+4.58);
    if(y>10){
     let H=max(1.25,Ridge.height(u,v));
     if(y-H>1.12&&Ridge.roadDist(u,v)<2.769){
      const q=i===1?[-170.4,y-7.4,-54.93]:[-146.18,y-7.4,-71.06];
      m.pole(q,[u,y-.756,v],.323,0x685544,ipe,14);
      m.pole(q,[q[0],max(1.35,min(y-8,Ridge.height(q[0],q[2]))-.724),q[2]],.488,0x685544,ipe,14)
     }else if(y-H>1.12){
      m.pole([u,H-.443,v],[u,y-.78,v],.391,0x685544,ipe,14);
      m.disc(u,y-1.06,v,.45,.28,bronze,brushed,14);
      bodyAt(u,v,.741,.741,H-.4,y-.71,'post')
     }
    }
   }
   const beam=(u,Y,v,Sx,Sy,Sz,col,mat,r=0)=>{
     if(i===2)m.panel(x+v,Y,z-u,Sz,Sy,Sx,col,mat,r);
     else m.panel(x+u,Y,z+v,Sx,Sy,Sz,col,mat,r)
   };
   beam(s*(w/2-.877),y+4.286,0,.587,.242,d+.243,0x916548,ipe,.034);
   beam(s*(w/2-.884),y+4.672,0,2.684,.173,d+.861,0x474b3b,brushed);
   beam(s*(w/2-.884),y+4.562,0,2.675,.136,d+.798,0xe0ccaa,ipe);
   for(let j=0;j<18;j++)beam(s*(w/2-.883),y+4.413,-4.78+j*.564,2.646,.141,.094,bronze,ipe);
   m.panel(x+s*2.32,y+.032,z-1.291,.073,.019,5.62,0xc88631,brushed);
   m.panel(x+s*2.392,y+.033,z-1.291,.025,.021,5.62,0xb59374);
   for(let j of [-1,1])m.panel(x+s*3.46,y+.026,z+2.78+j*.312,1.51,.022,.045,ivory);
   if(i===0&&s<0)fence(m,[x+s*w/2,z-4.61],[x+s*w/2,z+1.963],y)
  }
  // The transfer station is a through station. Both longitudinal slots
  // stay clear to the roof. The upper station receives the cars from the west.
  const st=i===1?x+3.861:x;
  if(i!==1){
    m.panel(x,y+4.5,z+4.12,w+.38,.344,.816,0x70553e,ipe,.047);
    m.panel(x,y+4.347,z+3.724,w-.25,.037,.038,0xffdc87,luminous)
  }
  m.panel(st,y+3.91,z+4.39,3.344,.946,.237,0x7e633e,brushed,.046);
  plaque(hub,st,y+3.92,z+4.519,titles[i],['CLOUDFALL   /   04 M','THE FALLS   /   44 M','SUMMIT   /   78 M'][i],3.12);
  plaque(hub,st,y+3.92,z+4.261,titles[i],['CLOUDFALL   /   04 M','THE FALLS   /   44 M','SUMMIT   /   78 M'][i],3.12,PI);
  for(let side of [-1,1])if(i===1||side<0)fence(m,[x+side*2.517,z+4.543],[x+side*(w*.5-.074),z+4.543],y);
  m.panel(x,y+.072,z,4.196,.12,4.147,0x644f38,ipe);
  if(i===0)fence(m,[x-2.21,z+2.11],[x+2.21,z+2.11],y,1.014,true,steel);
  if(i===1){
   for(let d of [-1,1])fence(m,[x+d*2.395,z-4.53],[x+d*2.395,z+4.522],y,1.035,true,steel);
   bodyAt(x,z,4.731,9.328,y-.21,y+3.517,'bay')
  }else if(i===2){
   fence(m,[x-4.683,z+2.431],[x+2.226,z+2.431],y,1.004,true,steel);
   bodyAt(x-1.194,z,6.994,4.79,y-.09,y+3.377,'bay')
  }else bodyAt(x,z,4.21,4.15,y-.624,y+3.39,'bay');
  for(let k of [-1,1]){
   const u=i===2?x:x+k*2.498,v=i===2?z+k*2.529:z;
   m.panel(u,y+3.12,v,.219,6.31,.228,steel,brushed);
   bodyAt(u,v,.235,.235,y-.4,y+6.36)
  }
  m.panel(x,y+6.674,z,i===2?.315:5.47,.316,i===2?5.47:.314,steel,brushed);
  if(i===2)fence(m,[x-w/2,z-4.56],[x+2.657,z-4.56],y);
  if(i===1){
    m.panel(-165.672,43.632,-59.112,4.102,.73,2.278,0xa08970,ipe);floor(-165.672,-59.112,4.102,2.278,44,.75);
    m.panel(-165.48,43.647,-53.27,4.6,.64,6.116,0xe9d2a8,travertine);floor(-165.48,-53.27,4.6,6.116,44,.67)
  }
  action(landings[i][0],y,landings[i][2],2.424,i===1?'缆车换乘':'乘坐穿林缆车',()=>select(i),()=>abs(P.y-y)<1.51,.43)
 }
 for(let i of [-1,1]){
  const x=-164+i*2.1;stations.panel(x,2.88,-14.69,.18,2.44,.179,bronze,ipe)
 }
 stairsBetween([-164,1.622,-8.843],[-164,4,-14.445],3.831);
 stairsBetween([-154.336,1.622,-13.842],[-158.143,4,-13.842],2.11);
 stations.panel(-159.35,3.71,-13.98,2.99,.55,2.16,0xceaf8c,ipe);floor(-159.35,-13.98,2.99,2.16,4,.622);
 stations.panel(-160.533,3.74,-13.5,2.333,.498,1.796,0x9b794f,ipe);floor(-160.533,-13.5,2.333,1.796,4,.541);
 stations.panel(-168.656,3.675,-15.143,2.871,.623,3.026,0xb4865c,ipe);floor(-168.656,-15.143,2.871,3.026,4,.676);
 // Stair to the public roof walk and launch ledge.
 stairsBetween([-143.3,78,-71.785],[-135.499,82,-71.785],3.138);
 stations.panel(-144.375,77.789,-70.865,2.986,.407,4.919,0xbfa67f,ipe);
 floor(-144.375,-70.865,2.986,4.919,78,.421);
 const span=(j,k,t)=>Ridge.guides[j].socket(t,k),rope=model(group('索轮接触面',hub),false),wire=model(group('牵引索',hub),false);
 // Inspection gantries and the guide rollers at major changes of slope.
 for(let [leg,index,anchor] of [[0,2,[-176.709,-29.152]],[0,3,[-179.774,-39.188]],[1,3,[-177.993,-68.793]],[1,4,[-155.831,-67.763]]]){
   const g=Ridge.guides[leg],t=g.stations[index]/g.len;
   const p=g.at(t),[u,v]=anchor,top=p.y+8.277;
   const base=max(1.24,Ridge.height(u,v),Cladding.top(u,v));
   if(base<top-.493){
    stations.pole([u,base-.795,v],[u,top,v],.213,steel,brushed,12);
    stations.disc(u,base+.3,v,.467,.624,0x756253,travertine,18);
    stations.pole([u,max(base,top-4.694),v],[L(u,p.x,.598),top,L(v,p.z,.598)],.166,bronze,brushed);
    bodyAt(u,v,.456,.456,base-.3,top,'post')
   }
   stations.pole([u,top,v],[p.x,top,p.z],.186,steel,brushed,12);
   const a=g.axis(t),hx=cos(a),hz=-sin(a);
   stations.pole([p.x+2.078*hx,top,p.z+2.078*hz],[p.x-2.078*hx,top,p.z-2.078*hz],.164,steel,brushed,12);
   for(let k of [-1,1]){
    const q=span(leg,k,t),Y8=q.y+6.194;
    rope.pole([q.x,Y8,q.z],[q.x,top,q.z],.068,bronze,brushed);
    rope.pole([q.x-.21*hx,Y8,q.z-.21*hz],[q.x+.21*hx,Y8,q.z+.21*hz],.242,0x5c5247,brushed,18)
   }
   canopyAt(p.x,p.z,3.23,p.y-.487,top+.3)
 }
 for(let i=0;i<2;i++)for(let k of [-1,1]){
  let last=null;
  for(let n=0;n<=114;n++){
    const a=span(i,k,n/114),p=a.toArray();p[1]+=5.933;
    if(last){
     wire.pole(last,p,.043,0x242a2c,brushed,8);
     if(n%2===0){
      const B=span(i,k,(n-1)/114);
      canopyAt(B.x,B.z,1.846,B.y-.1,B.y+6.775)
     }
    }
    last=p
  }
 }
 stations.end();wire.end();rope.end();
 const cars=[];
 for(let j=0;j<2;j++)for(let side of [-1,1]){
  const car=group('穿林观景舱',hub);
  const b=model(car,false),tint=(side>0)!==!!j?0xac482b:0x136460;
  b.panel(0,-.095,0,1.91,.207,2.21,tint,brushed,.087);
  b.panel(0,.034,0,1.862,.057,2.172,0xe4c08c,ipe,.012);
  for(let k of [-1,1]){
   for(let s of [-1,1]){
    b.pole([k*.884,0,s*1.046],[k*.884,2.3,s*1.046],.052,ivory,brushed);
    b.disc(k*.884,.38,s*1.046,.061,.12,bronze,brushed,12)
   }
   b.panel(k*.892,.229,0,.091,.428,2.14,tint,brushed,.026);
   b.panel(k*.901,1.337,0,.017,1.801,2.081,0xd3f6fc,softGlass);
   b.panel(0,.229,k*1.064,1.79,.412,.085,tint,brushed,.021);
   b.panel(0,1.353,k*1.058,1.747,1.834,.021,0xd7f4f4,softGlass);
   b.pole([-.874,.897,k*1.024],[.874,.897,k*1.024],.023,bronze,brushed);
   b.pole([k*.853,.898,-1.002],[k*.853,.898,1.002],.024,bronze,brushed);
  }
  b.panel(0,2.298,0,2.004,.164,2.381,tint,brushed,.065);
  b.panel(0,2.204,0,1.81,.043,2.123,0xe4cdb3);
  b.panel(0,2.157,0,.639,.039,.153,0xffdea4,luminous);
  b.panel(0,.393,-.765,1.612,.23,.465,0x916049,R8.wool,.093);
  b.panel(0,.721,-.971,1.61,.684,.148,0x6a4337,R8.wool,.066);
  for(let k of [-1,1])b.pole([0,2.306,.796*k],[0,3.926,0],.056,steel,brushed);
  b.pole([0,3.89,0],[0,5.88,0],.067,steel,brushed);
  b.panel(0,5.946,0,.223,.192,.336,steel,brushed,.03);b.end();cars.push(car)
 }
 const schedule=[null,null];let lastRide=null;
 const pairTime=j=>j?14:17;
 const slot=(s,j,k)=>cars[j*2+(k>0?1:0)];
 const ease=t=>t*t*(3-2*t);
 function progress(j,u,from){return from>j?1.-ease(u):ease(u)}
 function updateCar(j,k,t,now){
  let loc=span(j,k,t),o=slot(null,j,k);
  o.position.copy(loc);o.rotation.set(.018*sin(now*2.44+j),Ridge.guides[j].axis(t),.012*cos(now*2.21+k),'YXZ');
  o.visible=true;return o
 }
 function motion(j,now){
  let a=schedule[j];
  if(!a)return (1.-cos((now*.116+j)*PI))*.5;
  let q=clamp((now-a.start)/pairTime(j),0,1);
  if(q>=1&&now-a.start>pairTime(j)+1.5){
   const phase=(now-a.start-pairTime(j)-1.5)*PI*.073;
   const f=.5-.5*cos(phase);return a.from>j?f:1-f
  }
  return progress(j,q,a.from)
 }
 Trips.handlers.push(()=>{
  const peer=Trips.peer();
  if(peer?.kind==='cable'&&[0,1,2].includes(peer.from)&&[0,1,2].includes(peer.to)&&abs(peer.from-peer.to)===1){
    const j=min(peer.from,peer.to);if(Trips.active?.kind!=='cable')schedule[j]=peer
  }
  for(let j=0;j<=1;j++){
   const t=motion(j,Trips.clock());updateCar(j,-1,t,Trips.clock());updateCar(j,1,1-t,Trips.clock());
   if(j===1){
     const active=Trips.active?.kind==='cable'?Trips.active:peer?.kind==='cable'?peer:null;
     const preferred=active?min(active.from,active.to):0;
     for(let k of [-1,1]){
      const low=slot(null,0,k),top=slot(null,1,k);
      if(low.position.distanceToSquared(top.position)<6.09)(preferred===1?low:top).visible=false
     }
   }
  }
 });
 function select(i){
  const p=Trips.peer(),list=[];
  if(p?.kind==='cable'&&Trips.canJoin())list.push(['与同伴同乘','从同一节车厢继续',()=>Trips.join(),true]);
  if(i<2)list.push(['上行 · '+titles[i+1],i?'到 +78 m 上站，沿短坡上云顶':'在 +44 m 水幕厅换乘或体验滑车',()=>travel(i,i+1),true]);
  if(i>0)list.push(['下行 · '+titles[i-1],i===1?'回到瀑潭与山居入口':'返回滑车起点与水幕大厅',()=>travel(i,i-1)]);
  if(i===1){
   list.push(['去水幕厅','到发光沙盘选路线',()=>warpTo('hall')],['去滑车道','选择望海线或岩洞线',()=>warpTo('race')])
  }
  Trips.pick(titles[i],'乘车可拖动画面看风景，按 C 切换外景。',list)
 }
 function travel(from,to,peer=null){
  const j=min(from,to);if(![0,1].includes(j)||abs(from-to)!==1)return;
  const seat=state.seat,dt=pairTime(j),next=state.nav;
  const start=peer?.start??Trips.clock(),s={kind:'cable',title:'穿林缆车',token:peer?.id,from,to,start,u:0,external:false,exit:ids[from],pad:true};
  schedule[j]=s;
  function arrive(){
    if(Trips.active!==s)return;
    schedule[j]={from,start:Trips.clock()-dt};Trips.leave(true,ids[to]);
    if(next&&ids[to]!==next&&['peak','hall','race','middle','high'].includes(next))state.nav=next;
    Trips.finish('cable');toast('抵达'+titles[to]+(to===1?' · 前往沙盘、滑车或换乘':' · 旅途愉快'),3)
  }
  const face=()=>Ridge.guides[j].axis(progress(j,s.u,from));
  function step(_,input){
   const c=Trips.together(s);if(c?.done&&s.t>.24){arrive();return}
   const now=Trips.clock();
   s.u=clamp((now-start)/dt,0,1);
   const pos=span(j,-1,progress(j,s.u,from));
   P.x=pos.x;P.y=pos.y;P.z=pos.z;
   s.pan+=input.h*_*1.46;s.tilt=clamp(s.tilt+input.v*_*1.21,-.89,.879);
   const heading=from<to?(j?2.446:1.285+.699*ease(s.u)):2.46+.61*ease(s.u);
   P.yaw=heading+s.pan;P.pitch=clamp(-.28+s.tilt,-1.19,.981);
   Trips.status(titles[to]+'　·　+'+Math.round(P.y)+' m','拖动环顾 · 还有 '+Math.ceil(dt*(1-s.u))+' 秒到站',s.u);
   if(s.u>=1)arrive()
  }
  s.buttons=[['KeyC',()=>s.external?'回到舱内':'看外景',()=>s.external=!s.external],['KeyE','直达到站',arrive,'main']];
  s.enter=()=>step(0,{h:0,v:0});s.tick=step;
  s.lens=()=>{
   if(s.external){
    let a=-1.264+s.pan;
    Trips.gaze(new V(P.x+sin(a)*5.419,P.y+2.396+3.11*s.tilt,P.z+cos(a)*5.419),new V(P.x,P.y+1.41,P.z),53)
   }else Trips.camera(P.x,P.y+1.369,P.z,P.yaw,P.pitch,73)
  };
  s.cast=t=>{
   const together=!!Trips.together(s),a=face();
   for(let i of [0,1]){
    if(i!==seat&&!together)continue;
    const rider=partnerModels[i],shift=together?(i===1?.404:-.404):0;
    rider.root.visible=i!==seat||s.external;
    if(!rider.root.visible)continue;
    rider.root.position.set(P.x+cos(a)*shift-sin(a)*.675,P.y+.11,P.z-sin(a)*shift-cos(a)*.675);
    rider.root.rotation.set(0,a,0);rider.pose(t,0,false,'休息')
   }
  };
  s.net=()=>({from,to,start,u:s.u});
  Trips.begin(s)
 }
 Trips.receivers.cable=p=>travel(p.from,p.to,p);
 Trips.shortcuts.cable=p=>p?travel(p.from,p.to,p):travel(0,1);
 // Lift from the eastern trailhead to the relocated forest zip line.
 const e=model(group('林梢升降机',hub));
 fence(e,[-120.704,-44.882],[-115.304,-44.882],26);
 for(let k of [-1,1])fence(e,[-118+2.71*k,-44.882],[-118+2.71*k,-40.081],26);
 const liftX=-121.252,liftZ=-38.292;
 e.panel(-119.239,1.799,-36.228,7.286,.39,7.102,0xccc1a4,travertine);floor(-119.239,-36.228,7.286,7.102,2,.41);
 e.panel(-118,25.751,-38.992,4.39,.474,4.676,0xb69268,ipe);floor(-118,-38.992,4.39,4.676,26,.517);
 for(let k of [-1,1]){
  const x=liftX+1.082*k;
  e.panel(x,14.696,liftZ-1.02,.172,28.76,.18,0x686452,brushed);
  e.panel(x,14.696,liftZ+1.024,.152,28.76,.16,0x686452,brushed);
  e.panel(x,14.196,liftZ-1.073,.055,26.104,.046,0xf5c97b,luminous);
  e.panel(liftX,14.042,liftZ+k*1.09,2.06,24.3,.026,0xc7eeeb,softGlass);
  fence(e,[-118+2.116*k,-40.13],[-118+2.116*k,k===1?-36.79:-39.489],26)
 }
 for(let k of [-1,1]){
   const h=-118+k*1.592;
   e.panel(h,25.88,-36.613,.441,.247,1.296,0x896047,ipe,.032);
   e.pole([h,24.67,-37.291],[h,25.824,-36.312],.073,bronze,brushed)
 }
 e.panel(liftX,28.649,liftZ,2.574,.376,2.562,0x416259,brushed,.065);
 e.panel(liftX,28.44,liftZ,1.906,.078,1.941,0xffdf9e,luminous,.037);
 e.panel(liftX,2.89,liftZ-.831,1.981,2.338,.112,0xa0693c,ipe);
 e.panel(liftX,3.965,liftZ+1.14,2.121,.604,.103,steel,brushed);
 e.panel(liftX-.621,3.246,liftZ+1.112,.059,1.32,.071,0xffc87a,luminous);
 plaque(hub,liftX,3.996,liftZ+1.197,'林梢升降梯','ZIPLINE   /   26 M',2.057);
 bodyAt(liftX,liftZ,2.12,2.277,1.73,28.84,'lift');
 for(let k=0;k<6;k++){
   let y=2.21+k*4.386;
   e.panel(liftX,y,liftZ-1.093,2.274,.136,.133,bronze,brushed);
   e.panel(liftX,y,liftZ+1.097,2.274,.126,.145,bronze,brushed)
 }
 e.end();
 const cage=group('移动升降舱',hub,liftX,2,liftZ),gem=model(cage,false);
 gem.panel(0,0,0,2.082,.133,1.996,0x9a7656,ipe);
 gem.panel(0,2.4,0,2.017,.108,2.021,steel,brushed);
 gem.panel(0,2.335,0,1.36,.023,.104,0xffd38e,luminous);
 for(let k of [-1,1]){
   gem.panel(k*.948,.918,0,.045,.043,1.849,0xcda772,brushed);
   gem.panel(0,.918,k*.937,1.917,.043,.051,0xcda772,brushed);
   gem.panel(k*.951,.31,0,.038,.455,1.88,steel,brushed)
 }
 gem.end();
 function rideLift(up){
   const q={...P};
   game.ride(4.75,(u,p)=>{
     const t=ease(clamp((u-.087)/.824,0,1)),a=ease(min(1,u/.087)),b=ease(clamp((u-.911)/.089,0,1));
     p.x=L(L(q.x,liftX,a),-118,b);p.z=L(L(q.z,liftZ,a),up?-38.148:-33.21,b);
     cage.position.y=p.y=up?L(2,26,t):L(26,2,t);
     p.yaw=L(L(q.yaw,q.yaw+shortAngle(PI-q.yaw),ease(min(1,u*3))),up?2.986:PI,b);
     p.pitch=-.09-.367*sin(PI*t)
   },()=>{cage.position.y=up?26:2;Trips.arrive(up?'zip':'zipLift');if(up)toast('握住前方横杆，滑向林间空地。')},'观瀑升降梯')
 }
 action(-118.93,2,-35.254,3.213,'升到滑索平台',()=>rideLift(true));
 action(-119.892,26,-39.146,1.283,'下到山脚',()=>rideLift(false),()=>abs(P.y-26)<1.32&&P.z< -38.394,.344);
 furnishings.finish();flush();setFrame();
 return {travel,select,hub,stations:K,cars,slot,span}
})();

