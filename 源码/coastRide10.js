// Three-stop, bidirectional scenic coaches. Each survey supplies the four
// physical legs, crossing and stops. Geometry, seating, traffic, timetables,
// transfer logic and room packets all use the same implementation.
function scenicCoach10(options){
 'use strict';
 const {name,title,code,kind,key,count:MAX,english,survey,colors={}}=options;
 const {group,model,visibility,lerp:L,smooth:S,phong,plain,brushed,oak,wool}=R8;
 const saved=frame.clone();setFrame();
 const root=group(name+' · '+code,scene);
 const dwell=6.9,doorZ=1.23,mod=(a,b)=>a-b*Math.floor(a/b),angle=x=>Math.atan2(sin(x),cos(x));
 const {navy=0x183950,sky=0x82c7d3,sea=0x116278,slate=0x516873,chalk=0xf4efe3,silver=0xc5d4d6,
    denim=0x195485,gold=0xe9ae5b,black=0x202b31,linen=0xdac9a9,white=0xfbfaf0}=colors;
 const paint=phong(name+' · 海盐车漆',0xffffff,72,0x858987,{vertexColors:true});
 const light=phong(name+' · 阅读灯',0xffffff,49,0xa49576,{vertexColors:true,emissive:0xffe5ba,emissiveIntensity:.18});
 const glass=phong(name+' · 全景窗',0xffffff,113,0x71878e,{vertexColors:true,opacity:.144,transparent:true,depthWrite:false});
 const cfg=survey({root,sea,paint,gold,light,chalk,white,doorZ});
 const {info,locations,runRoute,roadHeight,visible,paths=[],transfers,crossing:cross}=cfg;
 const {along,across,centre,line}=cross;
 const platforms=locations.map(([idx,u,h,v,yaw,offset,y],leg)=>{
   const [id,name,short,en,note]=info[idx],c=cos(yaw),s=sin(yaw),x=u+s*doorZ+c*offset,z=v-c*doorZ+s*offset;
   return {idx,id,name,short,en,note,x,y,z,yaw,c,s,leg,offset,base:{x:u,y:h,z:v},angle:PI*.5-yaw,
     at:(d,w=0)=>({x:x+d*s+w*c,y,z:z-d*c+w*s})}
 });
 const stations=[platforms[0],platforms[3],platforms[2]];
 const routes=[],buses=[];
 let cycle=0,total=0;
 function build(leg){
   const from=platforms[leg],to=platforms[(leg+1)%4],points=[];
   function put(x,z,y,limit=10.4){
     const old=points.at(-1);
     if(old&&hypot(x-old.x,z-old.z)<.034)return;
     points.push({x,y,z,limit})
   }
   function run(x,z,y,limit=10.4,n=4.8){
     const p=points.at(-1),m=Math.ceil(hypot(p.x-x,p.z-z)/n);
     for(let i=1;i<=m;i++)put(L(p.x,x,i/m),L(p.z,z,i/m),L(p.y,y,i/m),limit)
   }
   function curve(x,z,r,a,b,y,limit){
     const n=Math.ceil(abs(a-b)*r/.969);
     for(let i=0;i<=n;i++){
       const t=L(a,b,i/n);put(x+r*cos(t),z+r*sin(t),y,limit)
     }
   }
   const f=from.base,t=to.base;put(f.x,f.z,f.y,0);
   runRoute(leg,f,t,put,run,curve,points);
   // Snap analytical contacts at the stops. Segment speed caps include
   // both curvature and the airport pedestrian crossings in both directions.
   const n=points.length,last=points[n-1];Object.assign(last,t,{limit:0});
   let length=0;
   for(let i=0;i<n;i++){
     const p=points[i],q=points[i+1];p.d=length;
     if(cfg.roadSpeed)p.limit=min(p.limit,cfg.roadSpeed(p));
     if(i===n-1)break;
     const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz);
     p.len=d;p.dx=dx/d;p.dy=(q.y-p.y)/d;p.dz=dz/d;length+=d
   }
   for(let i=0;i<n;i++){
     const p=points[i],a=points[max(i-1,0)],b=points[min(i,n-2)];
     const bend=(a.dx*b.dz-a.dz*b.dx)*2/(a.len+b.len),f=1/hypot(a.dx+b.dx,a.dz+b.dz);
     p.tx=(a.dx+b.dx)*f;p.ty=(a.dy+b.dy)*.5;p.tz=(a.dz+b.dz)*f;
     p.turn=Math.atan(bend*4.061);
     p.speed=min(p.limit,sqrt(2.52/max(.000001,abs(bend))),i?sqrt(a.speed*a.speed+4.991*a.len):0)
   }
   for(let i=n-2;i>=0;i--){
     const p=points[i],v=points[i+1].speed;p.speed=min(p.speed,sqrt(v*v+6.208*p.len));
   }
   let duration=dwell;
   for(let i=0;i<n;i++){
     const p=points[i];p.time=duration;
     if(i<n-1)duration+=2*p.len/(p.speed+points[i+1].speed)
   }
   if(!Number.isFinite(duration))throw Error(name+'轨迹异常 '+leg);
   routes.push({leg,from:from.idx,to:to.idx,points,length,duration,start:cycle,distance:total});
   cycle+=duration;total+=length
 }
 for(let i=0;i<4;i++)build(i);
 // Pitch comes from simultaneous front and rear road contact.
 function sample(age,out={}){
   age=mod(age,cycle);
   const leg=age<routes[2].start?+(age>=routes[1].start):2+ +(age>=routes[3].start);
   const route=routes[leg],pts=route.points,t=age-route.start;
   let i=0,j=pts.length-1;
   while(j-i>1){const k=(i+j)>>1;if(pts[k].time>t)j=k;else i=k}
   const a=pts[i],b=pts[j],time=max(0,t-a.time),v=L(a.speed,b.speed,time/(b.time-a.time));
   const u=clamp(.5*(v+a.speed)*time/a.len,0,1),h=1-u;
   const c=u*u*(3-2*u),r=h*h*u*a.len,l=-u*u*h*a.len;
   const dc=6*u*h,dr=h*(1-3*u),dl=u*(3*u-2);
   const dx=a.dx*dc+dr*a.tx+dl*b.tx,dz=a.dz*dc+dr*a.tz+dl*b.tz;
   const f=1/hypot(dx,dz),dy=a.dy*dc+dr*a.ty+dl*b.ty;
   out.x=L(a.x,b.x,c)+a.tx*r+b.tx*l;out.z=L(a.z,b.z,c)+a.tz*r+b.tz*l;
   out.y=L(a.y,b.y,c)+a.ty*r+b.ty*l;
   out.s=dx*f;out.c=-dz*f;out.yaw=Math.atan2(out.s,out.c);out.pitch=Math.atan(dy*f);
   if(cfg.axle(out)){
     const front=roadHeight(out.x+out.s*2.019,out.z-out.c*2.019);
     const rear=roadHeight(out.x-out.s*2.019,out.z+out.c*2.019);
     out.y=(front+rear)*.5;out.pitch=Math.atan((front-rear)/4.038)
   }
   out.turn=L(a.turn,b.turn,u);out.speed=v;out.age=age;out.leg=leg;out.t=t;
   out.d=route.distance+a.d+u*a.len;out.braking=b.speed<a.speed-.03||t<dwell;
   out.door=min(S(.113,.844,t),1-S(dwell-1.037,dwell-.21,t));
   return out
 }
 const interval=cycle/MAX;
 for(let i=0;i<MAX;i++)buses.push({slot:i,p:sample(i*interval+.96),brake:false});


 const displays=new Map();
 function boardTexture(leg){
   if(displays.has(leg))return displays.get(leg);
   const end=stations[leg<2?2:0],via=stations[routes[leg].to];
   const tex=R8.canvasTexture(512,97,(g,w,h)=>{
      g.fillStyle='#102734';g.fillRect(0,0,w,h);
      g.fillStyle='#8adde5';g.font='700 53px sans-serif';g.fillText(code,16,65);
      g.fillStyle='#ffe1a2';g.font='600 42px "PingFang SC",sans-serif';g.fillText(end.name,115,49,350);
      g.font='500 22px "PingFang SC",sans-serif';g.fillStyle='#c3e2df';
      g.fillText('下一站   '+via.short+'   /   '+via.en,119,81,372)
   },name+' · 车内报站');displays.set(leg,tex);return tex
 }
 function shelter(a){
   const airport=a.idx===0,campus=a.idx===1;
   const g=group(code+' · '+a.name,root,a.x,a.y,a.z,a.angle);
   const f=group('等待区',g);
   visibility(g,a.x,a.y+1,a.z,366);visibility(f,a.x,a.y+1,a.z,104);
   const size=cfg.width?.[a.idx]??(airport?10.26:campus?6.923:6.667),post=size*.5-.552;
   const rear=cfg.depth?.[a.idx]??(airport?2.742:campus?1.663:2.488),front=cfg.front?.[a.idx]??(airport?-1.231:-.981);
   const m=model(g,false),d=model(f,false),end=stations[a.leg<2?2:0],corner=airport?3.261:3.02;
   function collider(u,w,h,dep,y,ht,type){
     const p=a.at(u,w);bodyAt(p.x,p.z,h,dep,a.y+y,a.y+ht,type,a.angle/rad)
   }
   // Do not offer boarding through the station's glazed rear or from
   // another vehicle. The full length of the waiting edge is usable.
   a.canUse=p=>{
      const v=(p.x-a.x)*a.c+(p.z-a.z)*a.s;
      return v<=rear-.958&&v>max(-1.062,1.691-a.offset)&&abs(p.y-a.y)<.651
   };
   // Cantilevered white fins are supported from the back of the pavement.
   // There is no step, wall or glass panel across the path to the door.
   for(let k of [-1,1]){
     const x=k*post;
     m.panel(x,1.419,rear,.152,2.941,.193,navy,paint);
     m.pole([x,1.771,rear],[x,corner-.108,front+.482],.082,silver,brushed,8);
     m.panel(x,.159,rear,.261,.282,.336,slate,paint);
     d.panel(x,1.309,rear-.105,.039,1.736,.022,sky,light);
     collider(x,rear,.211,.262,-.073,corner,'post')
   }
   const width=rear-front+.345,xc=(rear+front)*.5;
   m.panel(0,corner,xc,size,.179,width,chalk,paint,.071);
   m.panel(0,corner+.101,xc,size-.454,.053,width-.346,navy,paint);
   m.panel(0,corner-.023,front-.171,size,.116,.054,sea,paint);
   d.panel(0,corner-.115,front+.12,size-.133,.043,.072,white,light);
   collider(0,xc,size,width,corner-.097,corner+.14,'roof');
   for(let i=-5;i<=5;i++)d.panel(i*size/12,corner-.116,xc,.041,.063,width-.34,0xc4ac8b,oak);
   m.panel(0,1.485,rear+.079,post*2-.143,2.385,.053,0xadcadd,R8.softGlass);
   d.panel(0,1.438,rear+.041,post*2-.181,.074,.031,sky,paint);
   collider(0,rear+.079,post*2-.14,.063,.19,2.682,'glass');
   const seatSize=post-.592,seatX=-(post+.115)*.5,seatZ=rear-.34;
   for(let j=0;j<4;j++)d.panel(seatX,.494,seatZ+(j-1.5)*.117,seatSize,.072,.099,0xe5c598,oak);
   for(let k of [-1,1])m.panel(seatX+k*(seatSize*.5-.217),.239,seatZ,.088,.453,.403,navy,paint);
   m.panel(seatX,.775,seatZ+.197,seatSize,.423,.067,0x508691,paint);
   collider(seatX,seatZ,seatSize,.479,0,.986,'seat');
   for(let k of [-1,1])m.panel(k*1.194,corner-.117,front+.33,.069,.188,.093,silver,brushed);
   m.panel(.01,corner-.462,front+.33,2.988,.654,.143,navy,paint);
   const side=cfg.sign||{bg:'#103956',ink:'#fff8e5',rim:'#8be1d6'};
   for(let k of [-1,1])R8.plaque(g,.01,corner-.46,front+.33+.079*k,code+'  '+name,english,2.492,k<0?PI:0,side);
   collider(.01,front+.33,2.987,.15,corner-.788,corner-.136,'sign');
   for(let j=0;j<9;j++)d.panel((j-4)*.441,.026,airport?-.386:-.681,.292,.016,.124,gold,paint);
   // A physical LED timetable shares the actual car queue and never
   // allocates a fresh texture per second.
   const tx=post*.5-.018,w=campus?2.091:2.692;
   d.panel(tx,1.608,rear-.034,w+.089,1.023,.129,navy,paint,.036);
   const tex=R8.canvasTexture(478,176,()=>{},code+' · 实时候车');
   R8.printOn(f,tex,tx,1.603,rear-.105,w,.929,PI);
   const ctx=tex.image.getContext('2d');
   let old='';
   a.refresh=(seconds,queue)=>{
     const time=seconds>0?'约 '+seconds+' 秒':'靠站中',key=time+queue;
     if(old===key)return;old=key;
     ctx.fillStyle='#102a42';ctx.fillRect(0,0,478,176);
     ctx.fillStyle='#83ddda';ctx.font='600 35px "PingFang SC",sans-serif';ctx.fillText(code+'   '+a.short,16,46,401);
     ctx.fillStyle='#e7d19e';ctx.fillRect(17,62,442,2);
     ctx.font='500 30px "PingFang SC",sans-serif';ctx.fillText('往 '+end.name,16,108,280);
     ctx.fillStyle='#fef9ed';ctx.fillText(time,312,109,150);
     ctx.font='500 23px "PingFang SC",sans-serif';ctx.fillText(queue?'行人优先  /  请稍候':'下一站  '+stations[routes[a.leg].to].short+'    ·    免费乘车',17,151,438);
     tex.needsUpdate=true
   };
   m.end();d.end();a.refresh(0,false)
 }
 for(let a of platforms)shelter(a);
 frame.copy(saved);


 // A short-wheelbase, low-floor sightseeing coach. Local +Z faces the road;
 // the two sliding leaves and the boarding threshold are on its right.
 const shell=new T.Group(),fine=group('行李和内饰',shell),wheelbase=2.019;
 const seats=[[-.584,.502],[.586,.502]];
 const boards=routes.map(r=>boardTexture(r.leg));
 CabinCrew10.laminate(glass);
 const crew=CabinCrew10.pool(code==='A3'?'coach':'host');
 const places=[[.579,1.125,2.308,undefined,1.453,2.753,.201,.561,.739,2.651],
   [-.585,1.049,-1.54,undefined,.568],[.585,1.049,-.493,undefined,.568]];
 {
   const m=model(shell,false),d=model(fine,false);
   m.panel(0,.339,0,2.142,.26,6.966,navy,paint,.115);
   m.panel(0,.462,0,2.337,.107,6.826,silver,brushed,.041);
   m.panel(0,.537,0,2.23,.061,6.701,0xd3b891,oak);
   m.panel(0,2.962,0,2.397,.236,6.933,chalk,paint,.108);
   m.panel(0,2.823,.02,2.357,.097,6.952,navy,paint,.041);
   m.panel(0,3.141,-.656,1.919,.194,3.943,silver,paint,.082);
   m.panel(0,3.232,-.652,1.697,.046,3.611,navy,paint);
   for(let j=0;j<14;j++)d.panel(0,3.259,-2.218+j*.242,1.69,.013,.022,slate,paint);
   // Front glass rakes inward. Keep its ceramic edge, low parked wipers,
   // recessed twin projectors and daylight strips on the nose only.
   m.panel(0,1.944,3.366,2.138,1.561,.034,sky,glass,0,[-.111,0,0]);
   m.panel(0,1.264,3.445,2.137,.088,.064,navy,paint,0,[-.111,0,0]);
   CabinCrew10.blades(d,1.03,1.281,3.474,.111,black,plain);
   m.panel(0,1.019,3.563,1.986,.031,.014,gold,brushed);
   m.panel(0,.891,3.567,.759,.105,.024,navy,paint);
   for(let j=-3;j<=3;j++)d.panel(.098*j,.893,3.583,.012,.084,.017,slate,brushed);
   // The rear has a smaller, almost vertical heated pane above the
   // service hatch. The fins are recessed between the two tail clusters.
   m.panel(0,2.009,-3.346,2.132,1.223,.035,sky,glass,0,[.063,0,0]);
   m.panel(0,1.285,-3.358,2.194,.374,.203,sea,paint,.069);
   m.panel(0,1.454,-3.386,2.151,.068,.071,navy,paint);
   m.panel(0,1.385,-3.466,2.038,.036,.019,gold,brushed);
   for(let j=0;j<7;j++)d.panel(0,1.59+j*.129,-3.392+j*.00814,1.973,.004,.004,0x93775d,plain);
   m.panel(0,1.075,-3.548,1.292,.318,.063,navy,paint,.029);
   for(let j=0;j<6;j++){
     d.panel(0,.956+j*.048,-3.584,1.212,.021,.034,0x586976,brushed,0,[.292,0,0]);
     d.panel(0,.968+j*.048,-3.597,1.203,.005,.006,silver,brushed)
   }
   m.panel(0,2.763,-3.41,1.196,.063,.034,0x87282a,paint);
   for(let k of [-1,1]){
     m.panel(0,.805,3.331*k,2.319,.908,.472,k>0?chalk:sea,paint,.157);
     m.panel(0,2.718,3.329*k,2.228,.403,.155,navy,paint,.057);
     m.panel(0,.709,3.555*k,2.015,.236,.049,navy,paint,.024);
     m.panel(0,.705,3.587*k,.544,.148,.021,k>0?gold:white,paint);
     m.pole([1.091*k,1.034,3.468],[1.058*k,2.86,3.235],.075,navy,paint,9);
     m.pole([1.091*k,1.034,-3.415],[1.058*k,2.86,-3.293],.075,navy,paint,9);
     m.panel(k*.766,.849,3.559,.517,.214,.058,navy,paint,.027);
     m.panel(k*.763,.927,3.591,.451,.032,.018,white,light);
     m.panel(k*.978,.877,3.592,.033,.102,.016,white,light);
     for(let x of [.622,.788]){
       d.pole([k*x,.825,3.582],[k*x,.825,3.596],.068,silver,brushed,12);
       d.pole([k*x,.825,3.596],[k*x,.825,3.604],.048,white,light,12)
     }
     d.panel(k*.925,.798,3.593,.089,.044,.014,0xffb451,R8.luminous);
     m.panel(k*.874,.954,-3.548,.286,.559,.062,0x452a32,paint,.03);
     m.panel(k*.963,.966,-3.584,.046,.467,.021,0xe3322b,R8.luminous);
     for(let y of [.765,1.167])m.panel(k*.865,y,-3.584,.209,.048,.021,0xd42723,R8.luminous);
     m.panel(k*.85,1.065,-3.586,.161,.091,.02,0xb52a24,paint);
     d.panel(k*.85,.945,-3.586,.163,.065,.017,0xec9240,paint);
     d.panel(k*.85,.855,-3.586,.163,.04,.017,0xdce4da,brushed);
     d.panel(k*.795,.54,-3.561,.194,.036,.018,0xaf2425,paint);
     d.panel(k*.257,.82,-3.575,.083,.021,.036,white,light);
     d.pole([k*1.096,2.645,3.277],[k*1.316,2.55,3.398],.032,navy,paint);
     d.panel(k*1.314,2.309,3.383,.122,.499,.169,chalk,paint,.051);
     d.panel(k*1.313,2.305,3.294,.101,.392,.013,silver,brushed);
     // Split body side around the real boarding aperture.
     for(let [lo,hi] of k>0?[[-3.329,3.329]]:[[-3.329,.511],[1.949,3.329]]){
       const z=(lo+hi)*.5,w=hi-lo;
       m.panel(k*1.118,.81,z,.126,.893,w,sea,paint);
       m.panel(k*1.184,1.065,z,.014,.322,w,chalk,paint);
       m.panel(k*1.197,1.167,z,.018,.057,w,gold,brushed);
       m.panel(k*1.183,.514,z,.019,.053,w,sky,paint);
       m.panel(k*1.14,1.95,z,.034,1.442,w,sky,glass);
       m.panel(k*1.14,2.727,z,.093,.228,w,navy,paint);
       m.panel(k*1.136,1.261,z,.127,.081,w,navy,paint)
     }
     for(let z of [-3.144,-1.895,-.661,.509,1.947,3.216]){
       m.panel(k*1.13,1.976,z,.114,1.502,.083,navy,paint);
       d.panel(k*1.066,1.978,z,.028,1.331,.048,silver,brushed)
     }
     // Cabin lighting, air outlets and the luggage shelf.
     m.panel(k*.705,2.781,0,.088,.038,6.173,white,light);
     d.panel(k*.925,2.321,-1.364,.427,.062,3.62,linen,oak);
     d.pole([k*.723,2.394,-3.131],[k*.723,2.394,.437],.027,silver,brushed);
     for(let j=0;j<5;j++){
       const z=-2.896+.702*j;
       d.panel(k*.915,2.48,z,.319,.237,.597,[slate,sea,linen,denim,navy][j],paint,.064);
       d.panel(k*.753,2.481,z,.017,.072,.179,black,paint);
       d.disc(k*.872,2.273,z,.074,.027,white,light,10)
     }
     d.panel(k*.39,2.79,-1.165,.278,.059,2.978,silver,brushed);
     for(let j=0;j<12;j++)d.panel(k*.39,2.754,-2.501+.245*j,.184,.021,.053,black,paint);
     for(let z of [-2.619,-1.566,-.519,.502]){
       m.panel(k*.585,.721,z,.466,.342,.375,slate,paint);
       m.panel(k*.585,.962,z,.776,.174,.537,0x427e8c,wool,.077);
       m.panel(k*.585,1.343,z-.25,.748,.721,.136,0x426d83,wool,.063,[-.134,0,0]);
       d.panel(k*.585,1.729,z-.328,.563,.212,.132,linen,wool,.055);
       for(let s of [-1,1]){
         d.panel(k*.585+s*.352,1.182,z-.021,.059,.07,.377,silver,brushed);
         d.pole([k*.585+s*.352,.878,z-.176],[k*.585+s*.352,1.199,z-.176],.02,navy,paint,6)
       }
       d.panel(k*.585,1.387,z-.339,.564,.241,.038,linen,oak,0,[-.134,0,0])
     }
     for(let j of [-1,1]){
       const name='车轮'+k+' '+j,g=group(name,shell,k*1.087,.419,j*wheelbase),w=model(g,false);
       w.pole([-.134,0,0],[.134,0,0],.418,black,paint,18);
       w.pole([k*.135,0,0],[k*.149,0,0],.289,silver,paint,18);
       w.pole([k*.151,0,0],[k*.162,0,0],.132,denim,paint,12);
       for(let i=0;i<8;i++){
         const t=TAU*i/8;w.pole([k*.154,.143*cos(t),.143*sin(t)],[k*.154,.241*cos(t),.241*sin(t)],.027,slate,paint,6)
       }
       for(let i=0;i<10;i++){
         const hub=t=>[k*1.207,.419+.481*sin(t),j*wheelbase+.481*cos(t)];
         m.pole(hub(i*PI/10),hub((i+1)*PI/10),.036,navy,paint,6)
       }
       w.end()
     }
     const leaf=group('门'+k,shell,0,0,doorZ+k*.357),v=model(leaf,false);
     v.panel(-1.205,.772,0,.061,.741,.709,sea,paint);
     v.panel(-1.196,1.888,0,.031,1.538,.711,sky,glass);
     v.panel(-1.212,1.131,0,.017,.043,.681,gold,brushed);
     for(let j of [-1,1])v.panel(-1.206,1.69,j*.337,.073,2.176,.041,black,paint);
     v.panel(-1.198,2.698,0,.079,.164,.689,navy,paint);
     v.end()
   }
   m.panel(-1.221,.281,doorZ,.241,.124,1.43,silver,brushed);
   m.panel(-1.337,.313,doorZ,.026,.046,1.419,gold,light);
   d.pole([-.982,.569,1.971],[-.982,2.721,1.971],.033,gold,brushed);
   // Forward cockpit. The driver's hand targets are on the steering rim.
   m.panel(.579,.783,2.287,.521,.497,.412,black,paint);
   m.panel(.579,1.014,2.287,.696,.172,.51,slate,wool,.062);
   // The seated driver's eyes clear both the wheel and the backrest.
   // The pedals are raised to the heel height of the two seated rigs.
   m.panel(.579,1.335,2.028,.599,.659,.128,slate,wool,.056,[-.073,0,0]);
   d.panel(.579,1.096,2.308,.605,.059,.479,0x375063,wool,.024);
   for(let k of [-1,1]){
      d.pole([.579+k*.087,1.595,2.002],[.579+k*.087,1.736,1.992],.015,silver,brushed,7);
      d.panel(.579+k*.281,1.336,1.959,.014,.466,.012,linen,wool,0,[-.073,0,0]);
      d.pole([.579+k*.318,1.018,2.148],[.579+k*.318,1.211,2.148],.021,black,paint);
      d.panel(.579+k*.318,1.221,2.232,.074,.062,.328,slate,wool,.024);
      d.panel(.579+k*.144,.769,2.718,.107,.034,.194,slate,brushed,.012,[-.24,0,0])
   }
   d.panel(.579,1.735,1.986,.362,.139,.143,slate,wool,.065);
   d.panel(.579,1.734,1.915,.283,.08,.011,denim,wool,.004);
   d.panel(.579,.647,2.656,.742,.17,.29,black,paint,.036);
   d.panel(.579,1.299,1.942,.462,.234,.046,denim,wool,.018,[-.073,0,0]);
   for(let j=0;j<4;j++)d.panel(.579,1.221+.046*j,1.918-.0034*j,.449,.008,.008,sky,plain);
   d.panel(.579,1.469,1.938,.167,.044,.023,gold,brushed,.008);
   d.panel(.579,.814,2.047,.453,.158,.097,navy,paint,.016);
   for(let j=0;j<6;j++)d.panel(.41+.065*j,.821,1.996,.024,.079,.021,slate,brushed);
   // Ceiling air duct, passenger hand grips and a reading lamp.
   for(let side of [-1,1]){
       const x=side*.814;
       d.pole([x,2.647,.324],[x,2.647,2.862],.022,silver,brushed,9);
       for(let z of [.724,2.121,2.82])d.pole([x,2.647,z],[x,2.791,z],.019,silver,brushed,8);
       for(let z of [.962,1.628]){
          const t=side<0?gold:sky;
          d.pole([x,2.65,z],[x,2.474,z],.018,t,wool,8);
          d.pole([x,2.496,z],[x,2.403,z-.067],.013,t,paint,8);
          d.pole([x,2.496,z],[x,2.403,z+.067],.013,t,paint,8);
          d.pole([x,2.404,z-.071],[x,2.404,z+.071],.018,t,paint,8);
          d.pole([x,2.649,z-.029],[x,2.649,z+.029],.031,navy,paint,8)
       }
       d.panel(side*.353,2.778,1.689,.34,.048,2.103,slate,paint,.017);
       for(let i=0;i<13;i++)d.panel(side*.353,2.751,.784+i*.109,.202,.013,.036,black,paint);
       d.disc(side*.353,2.746,2.423,.091,.024,white,light,12)
   }
   m.panel(0,1.088,3.022,2.082,.312,.536,navy,paint,.119);
   m.panel(-.487,.827,3.021,1.095,.312,.46,navy,paint,.075);
   d.panel(.573,1.337,3.019,.667,.143,.181,black,paint,.053);
   d.panel(.573,1.353,2.923,.498,.069,.016,sky,R8.luminous);
   d.pole([.579,.909,3.027],[.579,1.434,2.77],.059,slate,paint);
   const pivot=group('方向盘',fine,.579,1.453,2.753),wheel=model(pivot,false);
   pivot.rotation.x=.561;wheel.hoop(0,0,0,.201,.021,black,paint,'z',22);
   for(let k of [-1,1])wheel.pole([0,0,0],[k*.196,0,0],.022,silver,brushed);
   wheel.pole([0,0,-.034],[0,0,.046],.068,black,paint,16);
   wheel.pole([0,0,-.04],[0,0,-.035],.038,silver,brushed,14);
   wheel.pole([0,-.028,0],[0,-.183,0],.023,slate,brushed);
   wheel.end();
   // Dispatch console, defrost slots, mirror and boarding card reader.
   d.panel(.132,1.322,2.838,.386,.266,.054,black,paint,.024,[-.169,0,0]);
   d.panel(.132,1.333,2.802,.329,.201,.011,0x286084,paint,0,[-.169,0,0]);
   for(let j=0;j<4;j++){
      d.panel(.114,1.281+j*.034,2.801-j*.006,.232-j*.039,.009,.011,j===1?gold:sky,light);
      d.pole([.393+.107*j,1.255,2.791],[.393+.107*j,1.254,2.764],.028,j===3?gold:denim,paint,10)
   }
   for(let i=0;i<16;i++)d.panel(-.916+.061*i,1.244,3.056,.029,.008,.193,black,paint);
   d.pole([.17,2.274,3.089],[.172,2.162,3.049],.018,slate,brushed);
   d.panel(.17,2.151,3.022,.394,.119,.05,black,paint,.023);
   d.panel(.17,2.152,2.994,.348,.089,.011,0x7ca7bf,brushed);
   d.pole([-.231,.721,2.249],[-.231,1.456,2.249],.027,silver,brushed,9);
   d.pole([-.992,.62,2.249],[-.992,1.329,2.249],.026,silver,brushed,9);
   d.panel(-.231,1.51,2.218,.174,.28,.112,navy,paint,.038,[-.188,0,0]);
   d.panel(-.231,1.547,2.151,.142,.107,.021,0x569ca1,light,0,[-.188,0,0]);
   d.panel(-.231,1.427,2.174,.113,.024,.018,gold,light);
   // Two strapped cases opposite the cockpit.
   m.panel(-.635,.64,2.596,.776,.151,.813,silver,brushed);
   for(let i of [0,1]){
     const x=-.835+.398*i;
     d.panel(x,1.011,2.671,.328,.611,.463,i?0xd79c61:0x247281,paint,.067);
     const edge=i?0x8c472f:0x14364a;
     for(let k of [-1,1]){
        d.panel(x+k*.154,1.007,2.498,.019,.524,.035,edge,paint);
        d.panel(x+k*.092,1.019,2.439,.028,.545,.019,edge,brushed);
        d.panel(x+k*.087,1.314,2.679,.022,.061,.051,silver,brushed);
        d.pole([x+k*.091,.729,2.492],[x+k*.096,.729,2.529],.039,black,paint,9)
     }
     d.panel(x,1.011,2.427,.304,.054,.017,navy,wool);
     d.panel(x,1.01,2.415,.069,.046,.009,gold,brushed);
     for(let j=-1;j<=1;j++)d.panel(x+j*.049,1.023,2.436,.013,.462,.014,i?0xb66a3c:0x175465,paint);
     d.panel(x+.034,1.217,2.424,.091,.069,.008,linen,paint,.003,[0,0,.14]);
     d.panel(x,1.344,2.683,.181,.051,.09,black,paint)
   }
   d.pole([-.993,1.1,2.246],[-.214,1.1,2.246],.028,silver,brushed);
   m.panel(0,2.468,3.063,1.997,.448,.073,navy,paint);
   CabinCrew10.stopLamp(shell,2.763,-3.432,1.157,.85,[1.065,-3.6,.162,.091]);
   m.end();d.end()
 }
 // The distant hull and its running lights are batched for the whole line.
 const batches=[],pool=[],matrix=new T.Matrix4(),rotation=new T.Quaternion(),euler=new T.Euler(),one=new V(1,1,1),temp=new V();
 {
   const base=new T.Group(),m=model(base,false);
   m.panel(0,.784,0,2.332,.949,7.039,sea,paint);
   m.panel(0,1.122,0,2.359,.283,7.081,chalk,paint);
   m.panel(0,2.018,0,2.291,1.604,6.769,navy,paint);
   m.panel(0,2.941,0,2.386,.31,6.977,chalk,paint);
   for(let k of [-1,1]){
     m.pole([-1.219,.42,k*wheelbase],[1.219,.42,k*wheelbase],.421,black,paint,8);
     m.panel(0,.876,k*3.561,1.926,.079,.071,k>0?white:0xeb5743,R8.luminous);
     m.panel(k*1.15,2.589,0,.033,.108,5.827,0xf7e1b6,R8.luminous);
   }
   for(let k of [-2,0,2])m.panel(0,1.92,k,2.316,1.319,.093,slate,paint);
   m.end();
   for(let obj of base.children){
     const mesh=new T.InstancedMesh(obj.geometry,obj.material,MAX);
     mesh.name=name+' · 远景';mesh.count=0;mesh.frustumCulled=false;mesh.visible=false;
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);batches.push(mesh);root.add(mesh)
   }
 }
 const plate=R8.canvasTexture(196,54,(ctx,w,h)=>{
    ctx.fillStyle='#112d3c';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#f2b450';ctx.lineWidth=2;ctx.strokeRect(4,4,w-8,h-8);
    ctx.fillStyle='#ffde96';ctx.font='bold 32px system-ui';ctx.textAlign='center';
    ctx.fillText('TB · '+code,w/2,37)
 },name+' · 车牌');
 const dispatch=R8.canvasTexture(296,174,(ctx,w,h)=>{
    ctx.fillStyle='#173647';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#25475a';
    for(let i=0;i<9;i++)ctx.fillRect(i*34,0,1,h);
    for(let j=0;j<6;j++)ctx.fillRect(0,j*34,w,1);
    ctx.lineCap='round';ctx.lineWidth=4;ctx.strokeStyle='#73ccb6';
    ctx.beginPath();ctx.moveTo(31,147);ctx.lineTo(124,147);ctx.lineTo(124,86);ctx.lineTo(265,86);ctx.lineTo(265,36);ctx.stroke();
    ctx.fillStyle='#fbe2a9';
    for(let [x,y] of [[31,147],[124,86],[265,36]]){ctx.beginPath();ctx.arc(x,y,8,0,TAU);ctx.fill()}
    ctx.font='700 39px system-ui';ctx.fillText(code,25,46);
    ctx.fillStyle='#b9e0dc';ctx.font='600 19px system-ui';ctx.fillText('TWIN BERRY',101,42)
 },name+' · 司机线路图');
 function borrow(){
   const g=shell.clone(),wheel=g.getObjectByName('方向盘');
   const cards=[
     R8.printOn(g,boards[0],0,2.716,3.412,1.972,.371,0),
     R8.printOn(g,boards[0],0,2.466,3.023,1.926,.365,PI)
   ];
   const wheels=[];for(let i of [-1,1])for(let j of [-1,1])wheels.push(g.getObjectByName('车轮'+i+' '+j));
   const ground=R8.draw(g,new T.PlaneGeometry(4.03,8.931).rotateX(-PI*.5),new T.MeshBasicMaterial({
       map:shadowMat.map,transparent:true,opacity:.721,depthWrite:false}),'底盘阴影',false);
   ground.position.y=.084;
   const trim=g.getObjectByName('行李和内饰');
   for(const k of [-1,1])R8.printOn(trim,plate,0,.706,3.601*k,.493,.127,k===1?0:PI);
   R8.printOn(trim,dispatch,.132,1.333,2.792,.317,.195,PI,true,-.169);
   const brake=g.getObjectByName('制动灯组');
   const v={g,brake,trim,cards,wheels,wheel,doors:[g.getObjectByName('门-1'),g.getObjectByName('门1')]};
   pool.push(v);root.add(g);return v
 }
 let used=0,far=0;
 function draw(bus,distance,ride,time){
   const p=bus.p;euler.set(-p.pitch,PI-p.yaw,0,'YXZ');
   if(distance>86**2&&!ride){
     if(distance>664**2)return;
     matrix.compose(temp.set(p.x,p.y+.027,p.z),rotation.setFromEuler(euler),one);
     for(let m of batches)m.setMatrixAt(far,matrix);
     far++;return
   }
   const o=pool[used++]||borrow();
   o.g.visible=true;o.g.position.set(p.x,p.y+.018,p.z);o.g.rotation.copy(euler);
   for(let card of o.cards)card.material.map=boards[p.leg];
   o.trim.visible=distance<44**2||ride;o.brake.visible=bus.brake||p.braking;
   for(let [i,d] of o.doors.entries()){
     d.position.set(-p.door*.106,0,doorZ+(i?1:-1)*(.357+p.door*.713))
   }
   for(let w of o.wheels)w.rotation.set(p.d/.419,w.position.z>0?-p.turn:0,0,'YXZ');
   o.wheel.rotation.z=clamp(p.turn*1.342,-.681,.681);
   crew.add(o.g,places,distance,o.wheel.rotation.z,bus);
 }


 const near=[];
 function overlaps(p,x,z,r){
   const dx=x-p.x,dz=z-p.z;
   return abs(p.c*dx+p.s*dz)<1.236+r&&abs(p.s*dx-p.c*dz)<3.561+r
 }
 function contact(x,z,y,r=.298,h=1.842){
   for(let p of near){
     const base=p.y+((x-p.x)*p.s-(z-p.z)*p.c)*Math.tan(p.pitch);
     if(y+h>base+.139&&y<base+3.247&&overlaps(p,x,z,r))return true
   }
   return false
 }
 function ceiling(x,z){
   let height=0;
   for(let p of near)if(overlaps(p,x,z,3.492))height=max(height,p.y+4.016);
   return height
 }
 function braking(p,user,r){
   if(!user||abs(p.x-user.x)>43||abs(p.z-user.z)>43)return 1;
   if(cfg.harbor&&p.z>1903.5){
      if(p.leg===2&&p.t<dwell)return 1;
      const safe=cfg.harbor.brake(p,user,r);
      if(safe<1)return safe
   }
   const x=user.x-p.x,z=user.z-p.z,u=x*p.s-z*p.c;
   if(u<0)return 1;
   const y=user.y-p.y-u*Math.tan(p.pitch),side=abs(x*p.c+z*p.s);
   if(y>3.472||y< -1.836)return 1;
   // The A3 crosses two pedestrian axes at the terminal and both sides
   // of the campus rotary. Only activate on surveyed straight approaches.
   const hall=cfg.harbor&&p.leg===3&&abs(p.s)>.99999&&abs(user.x-2700)<6.91&&
      min(abs(p.z-66.913),abs(p.z-43.586))<.036;
   const campus=cfg.harbor&&abs(p.c)>.99999&&abs(abs(p.x-2440)-18.875)<.036&&
      abs(abs(user.z-727)-22.15)<2.71;
   if(hall||campus){
      const face=hall?(2700-p.x)*p.s:(p.z-(user.z<727?704.85:749.15))*p.c;
      const movingIn=user===P&&(hall?z*velZ:x*velX)<-.09;
      if(face>4.72&&side<4.58&&movingIn){
         return clamp((face-6.26)/(2+p.speed*.72),0,1)
      }
      // A passenger already alongside has to wait for the rear axle.
      // The safety band for *approaching* actors is deliberately wider
      // than the hard body. Do not pin the bus inside that extra band.
      if(user===P&&!state.travel&&!state.boat&&u<3.561+bodyRadius&&side>=1.236+bodyRadius)return 1
   }
   if(side>1.298+r)return 1;
   return clamp((u-4.073-r)/(1.792+p.speed*.822),0,1)
 }
 function next(leg,lead=0){
   const wanted=routes[leg].start;
   let bus,wait=Infinity;
   for(let o of buses){
     const d=mod(o.p.age+lead-wanted,cycle),gap=d<dwell-2.51?0:cycle-d;
     if(gap<wait){wait=gap;bus=o}
   }
   return {bus,wait}
 }
 function shift(delta){
   for(let o of buses)sample(o.p.age+delta,o.p)
 }
 let stamp=-1,previous=null,updateAt=-1,shown=true;
 function tick(t,dt=0){
   if(stamp===t&&dt>0)return;stamp=t;
   const trip=Trips.active,ride=trip?.[key],eye=cam.position;
   if(!ride&&!visible(P)&&!visible(eye)){
     if(shown){near.length=0;shown=root.visible=false}
     return
   }
   shown=root.visible=true;
   const now=Trips.clock();
   if(previous===null)shift(mod(now,cycle));
   else if(!ride&&now-previous>.86)shift(mod(now-previous,cycle));
   const progress=previous==null||now-previous>.86&&!ride?0:clamp(dt||now-previous,0,.17);
   previous=now;
   const leader=trip?.rider&&ride&&Trips.together(trip),peer=Trips.peer();
   if(leader&&buses[leader.slot]&&Number.isFinite(leader.age)){
     if(leader.slot!==ride.bus.slot){
       ride.bus=buses[leader.slot];shift(leader.age-ride.bus.p.age)
     }
     ride.rate=leader.rate===2?2:1;
     if(stations[leader.to]&&leader.to!==ride.from)ride.to=leader.to
   }
   const skip=ride?.rate===2&&(ride.phase===2||ride.phase===0&&ride.walked)?2:1;
   let delta=progress*skip;
   if(leader&&Number.isFinite(leader.age)){
     const gap=mod(leader.age-ride.bus.p.age+.5*cycle,cycle)-.5*cycle;
     if(abs(gap)>3.58)shift(gap);
     else delta+=clamp(gap,-delta*.548,delta*.417)
   }
   const crossing=ride?.crossing;
   near.length=0;used=0;far=0;light.emissiveIntensity=.176+1.563*nightMix.value;
   for(let o of buses){
     const p=o.p,ahead=buses[(o.slot+1)%MAX].p;
     let f=clamp((mod(ahead.age-p.age,cycle)-10.403)/2.757,0,1);
     if(!(o===ride?.bus&&ride.phase>0))f=min(f,braking(p,P,state.travel==='scooter'?.912:.366));
     if(peer?.kind!==kind)f=min(f,braking(p,state.peer,.378));
     if(crossing&&abs(p[across]-centre)<cross.side&&abs(p[along]-line)<18){
       const gap=(p[along]-line)*(along==='z'?p.c:-p.s);
       if(gap>4.967)f=min(f,clamp((gap-5.472)/5.37,0,1))
     }
     if(leader&&o===ride.bus)f=leader.hold?0:1;
     if(o===ride?.bus&&ride.phase===3&&p.t>dwell-1.059)f=0;
     o.brake=f<.036;
     if(delta*f>0)sample(p.age+delta*f,p);
     if(abs(p.x-P.x)<118&&abs(p.z-P.z)<118)near.push(p);
     const d=(eye.x-p.x)**2+(eye.y-p.y)**2+(eye.z-p.z)**2;
     o.distance=d
   }
   crew.begin();
   if(ride)draw(ride.bus,0,true,t);
   for(let o of buses)if(o!==ride?.bus)draw(o,o.distance,false,t);
   crew.end(t);
   for(let i=used;i<pool.length;i++)pool[i].g.visible=false;
   for(let m of batches){m.count=far;m.visible=!!far;if(far)m.instanceMatrix.needsUpdate=true}
   if(t-updateAt>.336||t<updateAt||!dt){
     updateAt=t;
     for(let a of platforms)if((a.x-eye.x)**2+(a.z-eye.z)**2<109**2){
       const q=next(a.leg);
       a.refresh(Math.ceil(q.wait/skip),q.bus.brake)
     }
   }
 }
 game.tick(tick);
 function curb(a,index=state.seat){
   return {...a.at(index?.539:-.539),yaw:a.yaw-1.422,pitch:-.121}
 }
 function landing(leg){
   const a=platforms[leg],p=curb(a),safe=safeSite(p.x,p.z,p.y,false,1.264,state.peer);
   return {...p,...safe,yaw:cfg.facing(leg)}
 }
 function seat(p,index){
   const [x,z]=seats[index],v=z*cos(p.pitch)+.512*sin(p.pitch);
   return {x:p.x-x*p.c+v*p.s,z:p.z-x*p.s-v*p.c,y:p.y+.51+z*sin(p.pitch),yaw:p.yaw,pitch:p.pitch-.078}
 }
 function blend(a,b,t){
   const f=S(0,1,t);
   for(let k of ['x','y','z','pitch'])P[k]=L(a[k],b[k],f);
   P.yaw=a.yaw+angle(b.yaw-a.yaw)*f
 }
 // The two central stops share one map marker. A
 // passenger changing sides uses the existing zebra, never a teleport.
 function approach(leg,origin,index=state.seat){
   const a=platforms[leg],q=curb(a,index),points=[{...origin,d:0}];
   const otherSide=a.idx===1&&((origin[across]-centre)*(q[across]-centre)<0);
   let length=0;
   function push(x,z){
     const b=points.at(-1),d=hypot(x-b.x,z-b.z);
     if(d<.002)return;
     b.len=d;b.head=Math.atan2(x-b.x,b.z-z);
     length+=d;points.push({x,y:q.y,z,d:length})
   }
   let nearCross=Infinity,clearCross=-1;
   if(otherSide){
     const k=origin[across]>centre?1:-1;
     const lateral=(l,d)=>along==='z'?push(l,d):push(d,l);
     lateral(centre+k*cross.side,clamp(origin[along],cross.low,cross.high));
     lateral(centre+k*cross.side,line);nearCross=length;
     lateral(centre-k*cross.side,line);clearCross=length
   }
   push(q.x,q.z);
   return {points,length,home:q,nearCross,clearCross,
     at(d){
       let j=0;while(j+1<points.length&&d>=points[j+1].d)j++;
       if(j===points.length-1)return q;
       const b=points[j],c=points[j+1],u=d-b.d,f=u/b.len;
       const y0=points[j-1]?.head??origin.yaw;
       const yaw=y0+angle(b.head-y0)*S(0,min(.956,b.len),u);
       return {x:L(b.x,c.x,f),y:L(b.y,c.y,f),z:L(b.z,c.z,f),yaw:yaw+angle(q.yaw-yaw)*S(length-1.166,length,d),pitch:-.119}
     }
   }
 }
 function shoulder(ride){
   const p=ride.bus.p;
   if(p.t<dwell)return landing(p.leg);
   // On the coastal viaduct the kerb, not the water beneath it, is the
   // landing surface. Check the actual grade and all street furniture.
   for(let u of [0,-1.81,1.81,-3.248,3.248])for(let v of [2.962,2.554,3.612,2.26]){
     const x=p.x+u*p.s+v*p.c,z=p.z-u*p.c+v*p.s;
     const q=safeSite(x,z,p.y+u*sin(p.pitch),false,.44,state.peer);
     if(q&&(q.x-p.x)*p.c+(q.z-p.z)*p.s>1.995&&q.y>1.468)return {...q,yaw:p.yaw-.84,pitch:-.136}
   }
   return landing(routes[p.leg].duration-p.t<p.t?(p.leg+1)%4:p.leg)
 }
 const departure=(from,to)=>from===0?0:from===2?2:to===0?3:1;
 const arrival=(from,to)=>to===0?0:to===2?2:from===0?1:3;
 function board(from,to,remote=null){
   if(!Number.isInteger(from)||!Number.isInteger(to)||from===to||!stations[from]||!stations[to])return false;
   if(remote&&(!buses[remote.slot]||!Number.isInteger(remote.slot)||!Number.isFinite(remote.age)||remote.done))return false;
   const index=state.seat,leg=departure(from,to),start=platforms[leg];
   if(!remote&&!platforms.some(a=>a.idx===from&&hypot(a.x-P.x,a.z-P.z)<4.839&&a.canUse(P))){
     navigateTo(start.id);return false
   }
   const walk=approach(leg,remote?curb(start,index):P,index);
   const r={from,to,leg,phase:remote?.ready?2:0,walked:!!remote,d:0,since:0,
      rate:remote?.rate===2?2:1,bus:remote?buses[remote.slot]:next(leg,walk.length/3.46).bus};
   const s={kind,title:code+' '+name+' · '+stations[from].short,token:remote?.id,
      rider:!!remote,start:remote?.start??Trips.clock(),[key]:r,view:0};
   if(remote){shift(remote.age-r.bus.p.age);previous=Trips.clock()}
   const paired=()=>s.rider&&Trips.together(s);
   const goal=()=>platforms[arrival(from,r.to)];
   const outside=()=>r.phase===2&&s.view===2;
   const first=()=>r.bus.p;
   function walkIn(dt){
     if(r.walked){Object.assign(P,walk.home);return true}
     r.crossing=r.d>walk.nearCross-6&&r.d<walk.clearCross;
     let block=false;
     if(r.crossing&&r.d>=walk.nearCross-.657&&r.d<walk.nearCross){
       block=buses.some(o=>abs(o.p[across]-centre)<cross.side&&abs(o.p[along]-line)<4.98)
     }
     if(!block)r.d=min(walk.length,r.d+dt*3.46);
     Object.assign(P,walk.at(r.d));
     r.walked=r.d>=walk.length;
     if(!r.walked)Trips.status(block?'等待车辆通过':r.crossing?'沿斑马线过街':'前往站台','步行 '+Math.ceil(walk.length-r.d)+' 米 · 往'+goal().short);
     return r.walked
   }
   function step(dt){
     tick(state.time,dt);
     const leader=paired();
     if(!r.phase){
       if(!walkIn(dt))return;
       const pick=next(leg);
       if(!leader)r.bus=pick.bus;
       const p=first();
       if(leader?.ready||!leader&&p.leg===leg&&p.t>=.736&&p.t<=dwell-2.283){
         r.phase=leader?.ready?2:1;r.since=0;chime()
       }else{
         Trips.status(pick.wait?'下一班约 '+Math.ceil(pick.wait/r.rate)+' 秒':'车辆靠站','往'+goal().short+' · 车门开启后自动上车');
         return
       }
     }
     const p=first(),chair=seat(p,index),finish=goal();
     r.since+=dt;
     if(r.phase===1){
       blend(walk.home,chair,r.since/1.481);
       Trips.status('上车就座',name+' · 前往'+finish.name);
       if(r.since>=1.481)r.phase=2;
       return
     }
     if(r.phase===2){
       Object.assign(P,chair);
       const here=platforms[p.leg],at=p.t<dwell,next=platforms[(p.leg+1)%4];
       const remain=mod(routes[finish.leg].distance-p.d,total);
       Trips.status(r.bus.brake?'礼让行人':at?'停靠 · '+here.short:'下一站 · '+next.short,
          '前往'+finish.short+' · '+Math.round(remain)+' 米 · '+Math.round(p.speed*3.6)+' km/h'+(r.rate===2?' · 2 倍速':''),
          clamp(1-remain/mod(routes[finish.leg].distance-routes[leg].distance,total),0,1));
       if(p.leg===finish.leg&&p.t>.651&&p.t<dwell){r.phase=3;r.since=0;chime()}
     }
     if(r.phase===3){
       blend(chair,curb(finish,index),r.since/1.52);
       Trips.status('抵达'+finish.name,'正在下车 · '+finish.note);
       if(r.since>=1.531){
         if(s.transferGoal===finish.id)s.transferGoal='';
         Trips.leave(true,landing(finish.leg));toast(finish.note,4.382)
       }
     }
   }
   function down(){
     if(!r.phase){Trips.leave(true,r.walked?landing(leg):{...P});return}
     if(r.phase!==2)return;
     if(paired()){toast('同乘期间由发车人选择下车站。');return}
     const p=first(),here=platforms[p.leg],next=platforms[(p.leg+1)%4];
     if(p.leg!==leg&&p.t<dwell-2.419){
       r.to=here.idx;r.phase=3;r.since=0;return
     }
     r.to=next.idx;toast('已预约在'+next.name+'下车。')
   }
   s.buttons=[
     ['KeyC',()=>r.phase!==2?'看车道':[cfg.side||'看海侧窗','看外景','回座位'][s.view],()=>{
       if(r.phase===2)s.view=(s.view+1)%3;s.pan=s.tilt=0
     }],
     ['KeyF',()=>r.rate===2?'恢复原速':r.phase?'2 倍行程':'快速候车',()=>{
       if(paired()){toast('同乘期间由发车人控制行程。');return}
       r.rate=r.rate===2?1:2
     }],
     ['KeyQ','留影',()=>Trips.snapshot(name+' · '+goal().name)],
     ['KeyE',()=>!r.phase?r.walked?'取消候车':'取消步行':r.phase===3?'下车中':'下站下车',down,'main']
   ];
   s.tick=step;s.enter=()=>step(0);
   s.lens=()=>{
     const p=first();
     if(outside()){
       if(cfg.exterior?.(p,s))return;
       const a=p.yaw+s.pan+(.374*(p.leg<2?1:-1)),d=10.07;
       Trips.gaze(new V(p.x-d*sin(a),p.y+4.931+s.tilt*2.527-d*sin(p.pitch),p.z+d*cos(a)),new V(p.x,p.y+1.385,p.z),61)
     }else{
       const seated=r.phase===1?S(0,1.481,r.since):r.phase===2?1:r.phase===3?1-S(0,1.52,r.since):0;
       const side=s.view===1&&r.phase===2;
       const x=side?p.x+.703*p.c-.118*p.s:P.x,z=side?p.z+.703*p.s+.118*p.c:P.z;
       Trips.camera(x,P.y+1.637-.261*seated,z,P.yaw+s.pan+(side?1.411:0),P.pitch+s.tilt,side?77:72)
     }
   };
   s.cast=t=>{
     if(r.phase!==2)return;
     const partner=Trips.together(s),p=first();
     for(let j=0;j<2;j++){
       if(j!==index&&!partner)continue;
       const m=partnerModels[j];
       m.root.visible=j===index?outside():s.view!==1||j===1;
       if(m.root.visible)CabinCrew10.passenger(m,t,p,seats[j][0],1.067,.53,.586)
     }
   };
   s.net=()=>({from,to:r.to,slot:r.bus.slot,age:first().age,ready:+(r.phase>0),rate:r.rate,hold:+r.bus.brake,done:+(r.phase===3),start:s.start});
   s.exit=()=>r.phase?shoulder(r):r.walked?landing(leg):{...P};
   s.free=()=>{partnerModels[index].root.visible=false;state.speed=0};
   return Trips.begin(s)
 }
 function menu(from){
   const station=stations[from];if(!station)return false;
   const rows=[];
   for(let to of [[1,2],[0,2],[1,0]][from]){
     const leg=departure(from,to),q=next(leg),a=stations[to],route=routes[leg];
     const direct=route.to===to,dist=route.length+(direct?0:routes[(leg+1)%4].length);
     rows.push(['去'+a.name,(direct?'直达':'途经'+stations[1].name)+' · '+(dist/1000).toFixed(1)+' 公里 · '+(q.wait?'约 '+Math.ceil(q.wait)+' 秒后到站':'正在停靠'),()=>board(from,to),true])
   }
   if(Trips.peer()?.kind===kind&&Trips.canJoin())rows.push(['和同伴乘车','加入同一辆'+name,()=>Trips.join()]);
   for(let [id,title,detail] of transfers[from])rows.push([title,detail,()=>navigateTo(id)]);
   Trips.pick(name+' '+code+' · '+station.name,'全程免费。按站停靠，可留影或加快旅程。'+(from===1?'前往对面站台时会沿斑马线步行。':''),rows);
   return true
 }
 for(let a of stations){
   Trips.point(a.id,title+' · '+a.name,a.x,a.y,a.z,a.yaw-1.317,-.117,code+' '+stations.map(p=>p.short).join('、')+'双向观光接驳。'+a.note,3.18);
   Trips.shortcuts[a.id]=()=>menu(a.idx)
 }
 for(let a of platforms){
   a.action=R8.action(a.x,a.y,a.z,3.164,name+' '+code+' · '+a.name,()=>menu(a.idx),()=>a.canUse(P),.798)
 }
 Trips.receivers[kind]=p=>board(p.from,p.to,p);
 return {kind,paths,root,stations,platforms,routes,buses,cycle,total,dwell,interval,sample,seat,curb,landing,approach,departure,arrival,tick,contact,ceiling,menu,board,next,batches,pool}
}

// A3: terminal loop, airport road, south campus, reef bridge and plaza.
function airportSurvey10({root,sea,paint,gold,light,chalk,white,doorZ}){
 const {model,group,lerp:L,smooth:S,visibility,plain}=R8;
 const AH=Forecourt10.link.y;
 const north=CoastLink100.routes.find(r=>r.key==='airport'),south=CoastLink100.routes.find(r=>r.key==='reef');
 const campus=Boroughs10.towns.find(q=>q.key==='south'),CH=campus.G,BH=3.982;
 const info=[
   ['coastAirport10','双莓机场','机场站前','AIRPORT','向西走到斑马线，向北进航站楼，向南转乘机场快线。'],
   ['coastCampus10','南屿大学城','大学城','CAMPUS','向北到主街十字路口，东西两侧站牌可换乘城际观光车。'],
   ['coastReef10','蓝礁湾','蓝礁湾','BLUE REEF','向南沿中央步道穿过双帆广场，去帆船泊位或蓝礁高廊。']
 ];
 // The bridge ends 19 cm above the caisson. A flared landing carries
 // both lanes onto the existing plaza. Leave its central promenade open.
 const quay=south.rows.at(-1),linkY=z=>L(quay.h,BH+.064,clamp((z-quay.z)/2.85,0,1));
 const reefY=linkY(1940),turnR=5.21,turnZ=1941.41,reefZ=1934.1;
 // The landing, centre refuge and kerbs below share the same cross-sections.
 R8.floor(2718.98,71.43,14.02,4.058,AH+.085,.286);
 const G=AH+.04;
 const locations=[
   [0,2719.04,G,66.913,PI/2,3.212,AH+.085],
   [1,2421.125,CH,777-doorZ,PI,3.275,CH],
   [2,2440+turnR,reefY,reefZ+doorZ,0,3.774,BH+.073],
   [1,2458.875,CH,777+doorZ,0,3.275,CH]
 ];
 function runRoute(leg,f,t,put,run,curve,points){
   function highway(path,direction){
     for(let j=0;j<=path.n;j++){
       const i=direction===1?j:path.n-j,r=path.rows[i];
       let width=18.875;
       if(path===north)width=L(4,width,S(16,149,r.d));
       if(path===south)width=L(width,4.12,S(path.length-157,path.length-12,r.d));
       const x=r.x-r.u*width*direction,z=r.z-r.v*width*direction;
       let h=CoastLink100.surface(x,z,500)??r.h;
       if(path===north)h+=.04*(1-S(0,8,r.d));
       put(x,z,h,path===north?r.d<70?11.84:19.94:r.d>path.length-47?8.061:20.31)
     }
   }
   function avenue(z){
     const p=points.at(-1),n=Math.ceil(abs(p.z-z)/5.69);
     for(let i=1;i<=n;i++){
       const v=L(p.z,z,i/n);
       const lane=18.875;
       put(campus.x+Math.sign(p.x-campus.x)*lane,v,CH,abs(v-campus.z)<25?7.32:abs(v-campus.z)<65?9.34:12.93)
     }
   }
   if(leg===0){
     run(2815.9,66.913,G,8.13);
     curve(2815.9,87.013,20.1,-PI/2,0,G,7.23);
     run(2836,176,G,10.26);
     highway(north,1);avenue(t.z)
   }else if(leg===1){
     avenue(1051.69);highway(south,1);
     for(let i=1;i<=10;i++)put(2440-L(4.12,turnR,S(0,1,i/10)),1925+i,linkY(1925+i),5.57);
     run(2440-turnR,turnZ,reefY,4.543,1.73);
     curve(2440,turnZ,turnR,PI,0,reefY,3.93);
     run(t.x,t.z,t.y,4.133,1.83)
   }else if(leg===2){
     for(let i=9;i>0;i--)put(2440+L(4.12,turnR,S(0,1,i/10)),1925+i,linkY(1925+i),5.67);
     highway(south,-1);avenue(t.z)
   }else{
     avenue(402.31);highway(north,-1);
     run(2844,65.63,G,9.261);
     curve(2821.956,65.63,22.044,0,-PI/2,G,7.41);
     run(2583,43.586,G,8.072);
     curve(2583,55.2495,11.6635,-PI/2,-PI*1.5,G,5.907);
     run(t.x,t.z,t.y,8.13)
   }
 }
 function roadHeight(x,z){
   if(z<176.06)return G;
   if(z>1924.992)return linkY(z);
   if(z>402.31&&z<1051.69)return CH;
   const h=CoastLink100.surface(x,z,400);
   return (h??(z<191?G:z>1915?quay.h:CH))+(z<184?.04*(1-S(176,184,z)):0)
 }
 const harbor=ReefGate10.build({root,quay,BH,reefY,turnR,turnZ,reefZ,linkY});
 {
   // A lit edge links the curb to the airport's own blue transfer stripe.
   // Its centre passes south of the zebra and north of the last lamp post.
   const g=visibility(group('空港 · 换乘导向',root),2711,AH,70,149),m=model(g,false);
   m.panel(2708.112,AH+.033,70.125,7.726,.021,1.006,0xe1dece,R8.travertine);
   m.panel(2710.646,AH+.107,70.125,12.662,.014,.147,sea,paint);
   for(let j=0;j<11;j++)m.panel(2705.31+j*1.047,AH+.121,70.125,.347,.017,.073,gold,light);
   m.end()
 }
 const transfers=[
     [['airportRailHall','转乘机场快线','向南走到坡道，搭乘轻轨去晴川'],['airportHall','步行去航站楼','沿斑马线向北直行']],
     [['wardsouth','转乘城际观光车','到北面主街路口查看街区向导']],
     [['azureFlight','去潮风航线','沿中央步道向南'],['azureYacht','去帆船泊位','沿广场西侧台阶下到港池']]
 ];
 return {info,locations,runRoute,roadHeight,transfers,harbor,
   roadSpeed:p=>p.z<70&&abs(p.x-2700)<12?4.836:Infinity,
   crossing:{along:'z',across:'x',centre:campus.x,line:749.15,low:774.3,high:779.7,side:21.54},
   axle:p=>p.z>172.6&&(p.z<405||p.z>1048),
   visible:p=>p.x>1622&&p.x<3554&&p.z> -645&&p.z<2631,
   facing:leg=>leg===0?-1.75:leg===2?PI:0}
}
const CoastRide10=scenicCoach10({name:'海风号',title:'海风号机场巴士',code:'A3',kind:'coastRide10',key:'coastRide',count:16,
    english:'AIRPORT    /    CAMPUS    /    BLUE REEF',survey:airportSurvey10});
partial9.coastRide=CoastRide10;
