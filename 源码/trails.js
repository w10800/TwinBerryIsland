
// The mountain is a continuous place. Passengers can leave at either stop,
// walk all three traverses in both directions and enter a shared experience.
const Trails=(()=>{
 setFrame();
 const M=Massif,{height,protect,rails,paths,points,rnd,root,spot}=M;
 const {model,group,draw,phong,lerp:L,smooth:S,brushed,ipe,frameMat,plain,travertine,asphalt,luminous,softGlass,shadedGlass,visibility,plaque,floor,action}=R8;
 const stations=['crestGate','mistLake','crestTop'];
 const lamps=[],pools=[];
 const railInk=0x264141,steel=0xb4b7ad,bronze=0xbf8953,paper=0xf9ebcc,timber=0xcf9961,copper=0x925b3f,gold=0xffd890;
 const angle=(p,q)=>Math.atan2(q.x-p.x,p.z-q.z);
 const wrap=x=>Math.atan2(sin(x),cos(x));
 const slope=(p,q)=>Math.atan2(q.y-p.y,hypot(q.x-p.x,q.z-p.z));
 const adjust=(a,b,k)=>a+wrap(b-a)*k;
 const side=(r,d,w,h=0)=>r.at(d,w,h).toArray();
 const location=(q,yaw,pitch=0)=>{P.x=q.x;P.y=q.y;P.z=q.z;P.yaw=yaw;P.pitch=pitch};
 const labelFor=id=>points[id].title;
 function prize(s,id){
   if(s.prize)return;
   s.prize=true;
   if(typeof Life9!=='undefined'&&Life9.award)Life9.award(id)
 }
 function subject(parent,title,q,range=480){
   let g=group(title,parent);return visibility(g,q.x,q.y,q.z,range)
 }
 function bench(m,x,y,z,w=3,a=0){
   let t=cos(a),u=sin(a);
   const lay=(l,h,d,w,b,c,tint,mat)=>m.panel(x+t*l+u*d,y+h,z-u*l+t*d,w,b,c,tint,mat,.0,[0,a,0]);
   for(let i=0;i<5;i++)lay(0,.496,.096*i-.192,w,.082,.091,timber,ipe);
   for(let i=0;i<3;i++)lay(0,.678+.102*i,-.225,w,.093,.057,timber,ipe);
   for(let k of [-w*.37,w*.37]){
     lay(k,.225,.071,.109,.45,.354,railInk,brushed);lay(k,.472,-.224,.114,.938,.089,railInk,brushed)
   }
   bodyAt(x,z,w,.62,y-.05,y+.946,'bench',a/rad)
 }
 function bollard(m,x,y,z,h=.981){
   m.disc(x,y+h*.411,z,.062,h*.86,railInk,brushed,7);
   m.disc(x,y+.087,z,.097,.136,copper,brushed,7);
   m.disc(x,y+h*.87,z,.074,h*.112,gold,luminous,7);
   m.disc(x,y+h*.968,z,.092,h*.09,railInk,brushed,7);
   lamps.push(x,y+h*.879,z);
   bodyAt(x,z,.147,.147,y-.152,y+h,'lamp')
 }
 function terrace(m,x,y,z,w,d,t=.353,stone=false){
   m.panel(x,y-t*.5,z,w,t,d,stone?0xd4cbb7:timber,stone?travertine:ipe);
   floor(x,z,w,d,y,t);
   if(!stone){
     const n=Math.ceil(d/.249);
     for(let k=1;k<n;k++)m.panel(x,y+.003,z-d*.5+d*k/n,w,.006,.008,0x63462e,plain);
     m.panel(x,y-.266,z,w+.031,.061,d+.027,railInk,brushed)
   }
 }
 function notice(parent,x,y,z,title,english,a=0,w=3.031){
   const g=subject(parent,title,new V(x,y,z),98),m=model(g);
   const t=cos(a),u=sin(a);
   for(let k of [-.381,.381]){
     const X=x+w*k*t,Z=z-w*k*u;
     m.disc(X,y+.916,Z,.049,1.891,railInk,brushed,10);
     m.disc(X,y+.074,Z,.132,.163,bronze,brushed,12);
     bodyAt(X,Z,.148,.148,y,y+1.914,'post')
   }
   m.panel(x,y+1.672,z,w+.15,.143+w*.257,.109,bronze,brushed,.031,[0,a,0]);
   bodyAt(x,z,w+.15,.131,y+1.57-w*.139,y+1.78+w*.139,'sign',a/rad);
   plaque(g,x+.059*u,y+1.672,z+.059*t,title,english,w,a);
   m.end()
 }
 // Box girder, toothed rack and cross braces follow the very same sampled
 // arc length that drives the carriage. Only the joints nearest the viewer
 // need individual sleepers and suspension shoes.
 function incline(r,index){
   const n=Math.ceil(r.length/72);
   let pier=9.2;
   const spans=index?[[174,235],[306,371]]:[[116,188]];
   // Twin tied arches cross the steepest clefts. Their springings sit in
   // the hillside. Short hangers carry each section of the rack.
   for(let [a,b] of spans){
     const v=r.at((a+b)*.5),bridge=model(subject(root,'双肋拱桥',v,935));
     const start=r.at(a),finish=r.at(b);
     const h0=min(start.y-(index?5.513:3.116),height(start.x,start.z)-2.736),h1=min(finish.y-(index?5.513:3.081),height(finish.x,finish.z)-2.519);
     for(let offset of [-1.241,1.241]){
       let before;
       for(let j=0;j<=16;j++){
         const t=j/16,d=L(a,b,t),p=r.at(d,offset*(1.117+.396*(2*t-1)**2));
         p.y=L(L(h0,h1,t),p.y-2.444,4*t*(1-t));
         const strut=side(r,d,offset,-.273);
         if(before){
           bridge.pole(before,p.toArray(),.521,0xb0b2a4,brushed,9);
           bridge.pole([before[0],before[1]-.474,before[2]],[p.x,p.y-.474,p.z],.217,copper,brushed,7);
           bridge.pole(before,strut,.103,0x436262,brushed,5)
         }
         if(j%2===0){
           bridge.pole(p.toArray(),strut,.23,railInk,brushed,7);
           let other=r.at(d,-offset*(1.117+.396*(2*t-1)**2));other.y=p.y;
           if(offset>0)bridge.pole(p.toArray(),other.toArray(),.147,0xbdb9a9,brushed,6)
         }
         if(j===0||j===16){
            bridge.disc(p.x,p.y+1.036,p.z,1.154,3.183,0xafa597,travertine,9);
            bodyAt(p.x,p.z,2.19,2.19,p.y-.654,p.y+2.672,'pier')
         }
         before=p.toArray()
       }
     }
     bridge.end()
   }
   for(let j=0;j<n;j++){
     const start=r.length*j/n,end=r.length*(j+1)/n,at=r.at((start+end)*.5);
     const span=subject(root,'观景铁道 · '+(index+1),at,854);
     const bed=model(span),trim=model(subject(span,'齿条与枕木',at,174),false);
     const N=Math.ceil((end-start)/1.481);
     for(let i=0;i<N;i++){
       let a=L(start,end,i/N),b=L(start,end,(i+1)/N),p=r.at(a),q=r.at(b);
       for(let [w,t,h,u,c] of [[-1.24,1.24,-.138,-.138,0x65736e],[-1.24,-.761,-.138,-.779,railInk],[.761,1.24,-.779,-.138,railInk],[-.761,.761,-.779,-.779,0x344340]]){
          bed.face(side(r,a,w,h),side(r,a,t,u),side(r,b,t,u),side(r,b,w,h),c,plain)
       }
       for(let k of [-1,1]){
         bed.pole(side(r,a,k*.912,.006),side(r,b,k*.912,.006),.079,steel,brushed,6);
         trim.pole(side(r,a,k*1.207,-.168),side(r,b,k*1.207,-.168),.044,bronze,brushed,5);
         trim.pole(side(r,a,k*.943,-.072),side(r,a,0,-.072),.072,0x614b37,plain,5)
       }
       trim.pole(side(r,a,0,.006),side(r,b,0,.006),.069,railInk,brushed,5);
       for(let k=0;k<5;k++){
         let d=L(a,b,k/5);
         trim.pole(side(r,d,-.103,.056),side(r,d,.103,.056),.033,steel,brushed,4)
       }
       // Keep the line out of the pedestrian area without blocking walks
       // underneath high spans. Slanted pieces are short enough for AABBs.
       railBody([p.x,p.z],[q.x,q.z],2.394,min(p.y,q.y)-.789,max(p.y,q.y)+.137,'guideway')
     }
     while(pier<end){
       if(spans.some(([a,b])=>pier>a-1.23&&pier<b+1.23)){pier+=4.48;continue}
       let center=r.at(pier),feet=height(center.x,center.z),lift=center.y-feet;
       if(lift>1.01){
         let low=feet-1.991,high=center.y-.72,w=lift>22?.92:.586;
         bed.disc(center.x,(high+low)/2,center.z,w,high-low,0xbeb5a0,travertine,9);
         bed.disc(center.x,high-.323,center.z,w*1.46,.65,railInk,brushed,9);
         bed.disc(center.x,feet-.15,center.z,w*1.54,.932,0xa5a295,travertine,9);
         bodyAt(center.x,center.z,1.927*w,1.927*w,low,center.y-.249,'pier');
         if(lift>6){
           for(let side0 of [-1,1])bed.pole([center.x,high-min(8,lift*.557),center.z],side(r,pier+side0*3.17,0,-.661),.234,railInk,brushed,7)
         }
       }
       pier+=lift>16?15.04:10.861
     }
     bed.end();trim.end()
   }
 }
 rails.forEach(incline);
 // Each platform uses local coordinates. The passenger path is always the
 // positive-z side of the platform even at the reverse and upper terminals.
 function depot(index,x,y,z,a){
   const g=group(['岚谷站','银涧站','望海站'][index],root,x,y,z,a);
   visibility(g,x,y,z,839);
   const m=model(g),fine=model(subject(g,'候车区细节',new V(x,y,z),91));
   const t=cos(a),u=sin(a),X=(l,d)=>x+l*t+d*u,Z=(l,d)=>z-l*u+d*t;
   const hit=(l,d,w,b,lo,hi,kind)=>bodyAt(X(l,d),Z(l,d),w,b,y+lo,y+hi,kind,a/rad);
   const depth=8.981,start=1.758,mid=start+depth*.5;
   m.panel(0,-.179,mid,22,.358,depth,0xe1dac6,travertine);
   hit(0,mid,22,depth,-.358,0,'slab');
   for(let k=0;k<22;k++)fine.panel(k-10.5,.006,mid,.013,.011,depth,0x958c79,plain);
   for(let k=0;k<8;k++)fine.panel(0,.006,start+.973+k*1.024,22,.011,.012,0x958c79,plain);
   m.panel(0,.016,start+.386,21.93,.03,.116,0xd89c3e,plain);
   for(let k of [-7.8,-3.9,3.9,7.8]){
     for(let d of [2.223,9.915]){
       m.disc(k,2.061,d,.117,4.122,railInk,brushed,12);
       m.disc(k,.131,d,.179,.222,bronze,brushed,12);
       hit(k,d,.282,.282,-.056,4.18,'column');
       for(let s of [-1,1])m.pole([k,3.137,d],[k+s*1.37,4.112,d],.047,bronze,brushed,8)
     }
     m.panel(k,4.157,6.033,.192,.244,9.038,railInk,brushed)
   }
   // Parallel slats, copper soffit and a translucent strip along the spine.
   for(let d of [3.62,8.621]){
     m.panel(0,4.427,d,20.681,.17,4.59,0xdfd6bd,travertine);
     m.panel(0,4.282,d,20.415,.142,4.493,timber,ipe);
     for(let k=0;k<19;k++)fine.panel(0,4.177,d-2.062+k*.231,20.384,.116,.083,0x9a7144,ipe);
     for(let k of [-6.1,0,6.1])fine.panel(k,4.088,d,4.462,.053,.077,0xffe9c2,luminous);
     hit(0,d,20.687,4.606,4.197,4.53,'roof')
   }
   m.panel(0,4.384,6.12,20.57,.098,1.037,0xabc9c1,shadedGlass);
   for(let d of [1.305,10.934])m.panel(0,4.317,d,20.77,.376,.089,bronze,brushed);
   for(let k of [-1,1]){
     m.panel(k*10.283,4.319,6.121,.117,.384,9.642,bronze,brushed);
     for(let j=0;j<4;j++)fine.panel(k*(3.126+2.19*j),.031,2.181,1.87,.041,.283,0xb7aa73,plain);
     // Set back the east end at the valley trailhead for side-by-side walkers.
     const reach=index===0&&k>0?10.29:10.924;
     for(let h of [.38,.646,.913])m.pole([k*2.62,h,1.897],[k*reach,h,1.897],.024,railInk,brushed,6);
     hit(k*(2.611+reach)/2,1.897,reach-2.611,.093,-.063,1.021,'rail');
     for(let j=0;j<6;j++)m.disc(k*L(2.617,reach-.047,j/5),.488,1.897,.044,1.036,bronze,brushed,7)
   }
   // A glazed boarding gate closes the opening between the two fixed rails.
   // The session moves both passengers into the cabin on boarding.
   m.panel(0,.612,1.863,5.2,1.187,.052,0x8ec0b5,softGlass);
   for(let s of [-1,1]){
      m.panel(s*1.312,1.227,1.871,2.548,.076,.077,bronze,brushed);
      m.disc(s*.068,.612,1.861,.039,1.224,railInk,brushed,8);
      m.panel(s*1.311,.879,1.871,2.539,.044,.063,0xf2ce7a,luminous)
   }
   hit(0,1.869,5.263,.103,-.071,1.284,'gate');
   const routeName=['01   /   VALLEY   ·   2 M','02   /   SILVER CREEK   ·   101 M','03   /   HEADLAND   ·   540 M'][index];
   for(let d of [2.74,9.46]){
     m.panel(0,3.309,d,4.211,1.115,.088,railInk,brushed,.028);
     for(let s of [-1,1])plaque(g,0,3.297,d+.048*s,g.name,routeName,4.06,s>0?0:PI);
     for(let s of [-1,1])m.disc(s*1.722,3.945,d,.024,.44,railInk,brushed,5)
   }
   protect(X(0,mid),Z(0,mid),11.821,y+4.56);
   for(let d of [3.62,8.621])for(let k of [-6.1,0,6.1]){
     pools.push([X(k,d),y+.035,Z(k,d),2.884,1.973,a]);
     lamps.push(X(k,d),y+4.063,Z(k,d))
   }
   const extra=model(subject(root,'站台长椅',new V(x,y,z),96));
   for(let k of [-5.921,5.921])bench(extra,X(k,8.994),y,Z(k,8.994),2.834,a+PI);
   extra.end();fine.end();m.end();
   action(X(0,4.573),y,Z(0,4.573),6.8,'观景列车 · '+g.name,()=>pickRide(index),()=>true,index===0?-2:0)
 }
 depot(0,-247,2,-531,0);
 depot(1,-420,101,-554,PI);
 depot(2,-657,540,-695,-PI/2);
 function carriage(){
   const cabin=group('望海号 · 自平衡玻璃客舱',root),m=model(cabin);
   m.panel(0,.118,0,3.184,.236,4.354,railInk,brushed,.096);
   m.panel(0,.247,0,3.041,.071,4.259,0xc28a52,ipe);
   for(let k of [-1,1]){
     m.panel(k*1.472,2.887,0,.288,.157,4.358,0xe3d0a5,brushed,.049);
     m.panel(0,2.887,k*2.052,2.719,.158,.257,0xe3d0a5,brushed,.042);
     m.panel(0,2.874,k*.987,2.714,.052,1.93,0x8dcbc6,shadedGlass);
     m.panel(0,2.916,k*.967,2.716,.075,.057,bronze,brushed);
     m.panel(k*1.365,2.963,0,.048,.023,3.926,railInk,brushed);
     for(let j of [-1,1]){
       m.panel(k*1.511,1.736,j*.429,.037,1.967,.848,0xb0c8bb,softGlass);
       m.panel(k*1.543,.483,j*.445,.067,.442,.848,railInk,brushed,.029);
       m.disc(k*1.472,1.594,j*.061,.021,2.274,bronze,brushed,7)
     }
   }
   m.panel(0,2.934,0,2.749,.084,.114,railInk,brushed);
   m.panel(0,2.814,0,2.471,.037,.033,0xffd299,luminous);
   for(let i=0;i<15;i++)m.panel(0,.286,i*.276-1.936,3.019,.009,.009,0x563a28,plain);
   for(let k of [-1,1]){
     for(let side of [-1,1]){
       m.panel(k*.842,.837,side*1.58,.68,.051,.467,0x367262,R8.wool,.024);
       m.panel(k*.468,.868,side*1.613,.051,.127,.397,timber,ipe,.021)
     }
   }
   for(let k of [-1,1]){
     m.panel(0,.484,k*2.098,3.177,.447,.151,0x1f6b62,brushed,.053);
     m.panel(0,.737,k*2.146,3.119,.052,.082,gold,luminous);
     m.panel(0,1.78,k*2.104,2.978,2.042,.03,0xbbdedc,softGlass);
     m.panel(0,2.749,k*2.122,2.968,.084,.123,bronze,brushed);
     for(let t of [-1,1]){
       m.disc(1.472*t,1.552,2.038*k,.064,2.611,railInk,brushed,12);
       m.panel(k*1.533,1.534,t*1.485,.06,2.545,1.199,0xb8e5e3,softGlass);
       m.panel(k*1.541,.516,t*1.485,.139,.511,1.242,0x18574f,brushed,.039);
       m.disc(k*1.5,1.528,t*.873,.047,2.603,bronze,brushed,12);
       m.bulb(1.22*t,.533,k*2.18,.096,.073,.065,0xffd897,luminous)
     }
     m.panel(k*1.432,2.702,0,.144,.076,4.064,paper,luminous);
     m.pole([k*1.371,1.197,-2.041],[k*1.371,1.197,2.041],.027,bronze,brushed,9);
     m.panel(.0,.661,k*1.562,2.63,.282,.571,0x1f5148,R8.wool,.123);
     m.panel(.0,1.018,k*1.893,2.63,.572,.146,0x2d5f54,R8.wool,.056);
     m.panel(.0,.411,k*1.556,2.31,.311,.438,timber,ipe)
   }
   m.end();
   const motor=group('望海号 · 电动齿轨底盘',cabin),kit=model(motor);
   kit.panel(0,.061,0,1.942,.29,2.276,0x344443,brushed,.113);
   for(let k of [-1,1])for(let i of [-1,1]){
     kit.pole([k*.718,.064,i*.841],[k*1.066,.064,i*.841],.223,0x283232,brushed,14);
     kit.pole([k*.905,.064,i*.841],[k*.947,.064,i*.841],.242,0xb8beb2,brushed,14)
   }
   kit.end();
   const strut=draw(cabin,new T.CylinderGeometry(.314,.501,1,12),phong('升降托架',0x263837),'平衡支柱');
   function position(r,d,reverse=false){
     let p=r.at(d),a=r.at(d-1.19),b=r.at(d+1.19),yaw=angle(a,b)+(reverse?PI:0);
     // Look past the uphill end of the level coach on a vertical curve.
     // A tangent alone misses the rail as it leaves a horizontal station.
     const grade=slope(a,b),g=abs(Math.tan(grade));
     const lift=.176+max(2.401*g,r.at(d+2.54*hypot(1,g)).y-p.y);
     cabin.position.copy(p);cabin.position.y+=lift;cabin.rotation.y=-yaw;
     motor.position.y=.181-lift;motor.rotation.x=reverse?-grade:grade;
     strut.position.y=-.5*lift;strut.scale.y=lift;
     return {p,yaw,grade:reverse?-grade:grade,lift}
   }
   return {cabin,position}
 }
 const train=carriage();
 train.position(rails[0],0);
 detailCallbacks.push(camera=>{
   train.cabin.visible=camera.position.distanceToSquared(train.cabin.position)<587*587
 });
 function rail(from,to,peer=null){
   from=clamp(Number(from)|0,0,2);to=clamp(Number(to)|0,0,2);
   if(abs(from-to)!==1)return;
   const r=rails[min(from,to)],reverse=from>to,t0=Trips.clock(),seconds=5+r.length/15.88;
   const start=peer&&Number.isFinite(peer.start)?clamp(peer.start,t0-seconds,t0+.14):t0;
   let s={kind:'summitRail',title:'望海号 · '+labelFor(stations[to]),token:peer?.id,from,to,start,progress:0,mode:0};
   s.exit=()=>stations[s.progress>.5?to:from];
   s.buttons=[['KeyC',()=>s.mode?'车内视角':'全景跟拍',()=>{s.mode=1-s.mode;s.pan=s.tilt=0}],
    ['Space','拍纪念照',()=>Trips.snapshot('望海号 · '+labelFor(stations[to]))],
    ['KeyE',()=>s.done?'到站下车':'望向飞瀑',()=>{
      if(s.done){Trips.leave(true,stations[to]);return}
      const q=spot(167,0,(M.brook(147.3)+M.lakeY)*.5);s.mode=0;s.pan=wrap(angle(P,q)-s.yaw);s.tilt=slope(P,q)-s.pitch
    },'main']];
   s.tick=(dt,j)=>{
     let elapsed=clamp(Trips.clock()-start,0,seconds);
     const coast=2.817;
     const d=elapsed<coast?.5*elapsed*elapsed/coast:elapsed>seconds-coast?seconds-coast-.5*(seconds-elapsed)**2/coast:elapsed-.5*coast;
     s.progress=clamp(d/(seconds-coast),0,1);
     let l=r.length*(reverse?1-s.progress:s.progress);
     let {p,yaw,grade,lift}=train.position(r,l,reverse);
     s.p=p;s.yaw=yaw;s.pitch=grade*.247-.109;
     const x=state.seat===1?.576:-.576;
     location(new V(p.x+x*cos(yaw),p.y+lift+.29,p.z+x*sin(yaw)),yaw,s.pitch);
     if(elapsed>=seconds-.001&&!s.done){
       s.done=true;prize(s,'rail');chime()
     }
     Trips.status(s.done?'到站 · '+labelFor(stations[to]):'海拔 '+Math.round(p.y)+' m　·　还有 '+Math.ceil((1-s.progress)*r.length)+' m',
       s.done?'下车后可换乘或继续步行':'拖动环顾　·　靠窗欣赏山景',s.progress)
   };
   s.enter=()=>s.tick(0,{});
   s.lens=()=>{
     const a=s.yaw+s.pan;
     if(!s.mode){Trips.camera(P.x,P.y+1.507,P.z,a,s.pitch+s.tilt,74);return}
     // Follow the cleared rail corridor. Keeping the arm closer to the
     // centre line prevents nearby branches from covering the camera.
     let q=new V(P.x-10.017*sin(a)+3.71*cos(a),P.y+8.431+s.tilt*5.1,P.z+10.017*cos(a)+3.71*sin(a));
     q.y=max(q.y,height(q.x,q.z)+2.847);
     Trips.gaze(q,new V(P.x+sin(s.yaw)*3.21,P.y+1.38,P.z-cos(s.yaw)*3.21),58)
   };
   s.cast=t=>{
     positionRider(state.seat,P.x,P.y,P.z,P.yaw,'',0,t,false,!!s.mode);
     if(Trips.together(s)){
       let side=state.seat?-1.157:1.157;
       positionRider(1-state.seat,P.x+side*cos(s.yaw),P.y,P.z+side*sin(s.yaw),s.yaw,'',0,t,false,true)
     }
   };
   s.free=()=>train.position(r,(reverse?1-s.progress:s.progress)>.5?r.length:0,reverse);
   s.net=()=>({from,to,start,u:s.progress,done:+!!s.done});
   return Trips.begin(s)
 }


 const galleries=group('空中步道与地质观察线',root);
 const stationsOnTrail=[
  [34,'伞形绿叶','叶背有一列列小点的是哪一种？',['蕨类','椰树'],0,'蕨类用孢子繁殖，叶背的小点就是孢子囊群。'],
  [92,'火山岩块','哪一种岩石由熔岩冷却形成？',['石灰岩','玄武岩'],1,'低温的海水使熔岩外层迅速凝固，内层则逐渐冷却。'],
  [151,'林间晴窗','朝向阳光张开叶片，主要为了什么？',['捕捉昆虫','获得光照'],1,'林间的空隙让阳光照到林下，小树也能在这里长大。'],
  [212,'林缘花丛','鸟和昆虫在花间穿梭，常常替植物做什么？',['传递花粉','搬运岩屑'],0,'花粉沾在身体上，随着下一次访问抵达另一朵花。'],
  [271,'飞沫与回声','瀑布在岩石下方日积月累，会冲出什么？',['沙丘','瀑潭'],1,'岩块和水流长期冲击河床，在瀑布下方形成深潭。']
 ];
 const gravel=phong('火山砂砾步道',0xffffff,15,0x1b1a16,{vertexColors:true,map:boulders.paint.grit});
 const oakTrail=phong('山脊耐候木',0xffffff,29,0x323329,{vertexColors:true,map:islandTextures.deck});
 for(let [mat,tone] of [[gravel,3.983],[oakTrail,4.419]]){
    mat.userData.islandLight=true;
    mat.customProgramCacheKey=()=>mat.name+'-trail9';
    mat.onBeforeCompile=sh=>{
      sh.uniforms.fleck9={value:lut};
      sh.fragmentShader='uniform sampler2D fleck9;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
       vec3 grain=texture2D(fleck9,vMapUv*.851).rgb;
       diffuseColor.rgb*=${tone.toFixed(3)}*(.723+.543*grain.g);`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       normal=normalize(normal+(grain-.5)*.161);`)
    }
 }
 function trailStrip(r,id){
    let n=Math.ceil(r.length/56),half=id===3?2.081:1.418;
    const at=(d,w=0)=>{
       let p=r.at(d,w);
       p.y=height(p.x,p.z)+.054;
       return p
    };
    for(let i=0;i<n;i++){
       const a=i*r.length/n,b=(i+1)*r.length/n,o=at((a+b)*.5);
       const bed=subject(galleries,'石阶与山间步道',o,424);
       const patches=[gravel,oakTrail].map(mat=>({mat,pos:[],uv:[],rgb:[],ids:[]}));
       function face(a,b,c,d,start,end,outer,inner,col,wood){
         let {pos,uv,rgb,ids}=patches[+wood],k=pos.length/3;
         const tint=color(col);
         for(let p of [a,b,c,d]){pos.push(...p);rgb.push(tint.r,tint.g,tint.b)}
         uv.push(outer,start,inner,start,inner,end,outer,end);
         ids.push(k,k+1,k+2,k,k+2,k+3)
       }
       const signs=model(subject(galleries,'引路小灯与踏面',o,124),false);
       const count=Math.ceil((b-a)/.627);
       let p=at(a),k=rnd(0,1);
       const beam=(l,w,h)=>at(l,w).add(new V(0,h,0)).toArray();
       for(let j=0;j<count;j++){
          const l=L(a,b,j/count),u=L(a,b,(j+1)/count),q=at(u),rise=q.y-p.y;
          const W=half*(1+.031*sin(l*.286)+.017*cos(l*1.293)),Vw=half*(1+.031*sin(u*.286)+.017*cos(u*1.293));
          const plank=id===3||id===2&&abs(rise)>.147;
          let tint=plank?(j%2?0xba8656:0xcca275):0xd8bd92;
          for(let f of [-1,1]){
            const c=at(l,f*W).toArray(),d=at(u,f*Vw).toArray();
            const u0=l*.317,u1=u*.317;
            if(f>0)face(p.toArray(),c,d,q.toArray(),u0,u1,.5,1,tint,plank);
            else face(c,p.toArray(),q.toArray(),d,u0,u1,0,.5,tint,plank);
            if(plank||j%7<4){
              let c1=beam(l,1.027*f*W,.056),d1=beam(u,1.027*f*Vw,.056);
              signs.face(c,c1,d1,d,plank?0x533d2c:0x8b8772,plain)
            }
          }
          if(plank||abs(rise)>.107)signs.pole(beam(l,-W,.009),beam(l,W,.009),.018,0x5a4e39,plain,4);
          p=q
       }
       for(let j=a+3;j<b-2;j+=11.372){
         let u=at(j,(k>.5?-1:1)*(half+.27));
         if(!Object.values(points).some(v=>hypot(u.x-v.x,u.z-v.z)<14)){
            const h=rnd(.81,1.194);
            // A rim-side lamp can end up across the secondary forest fork.
            // Prefer the opposite verge and keep the same lighting seed.
            const onPath=p=>partial9.woodlandWalk10?.clear(p.x,p.z,.21)||grottoReserve10(p.x,p.z,.52);
            if(onPath(u))u=at(j,(k>.5?1:-1)*(half+.27));
            if(!onPath(u))bollard(signs,u.x,u.y-.15,u.z,h)
         }
         k=1-k
       }
       for(let {pos,uv,rgb,ids,mat} of patches){
          if(!ids.length)continue;
          const road=new T.BufferGeometry();
          road.setAttribute('position',new T.Float32BufferAttribute(pos,3));
          road.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
          road.setAttribute('color',new T.Float32BufferAttribute(rgb,3));road.setIndex(ids);
          road.computeVertexNormals();road.computeBoundingSphere();draw(bed,road,mat,mat.name,false)
       }
       signs.end()
    }
 }
 paths.forEach(trailStrip);
 function decks(){
   {
     const g=subject(galleries,'银涧观瀑栈桥',new V(-427,101,-596),483),m=model(g);
     terrace(m,-427,101,-596,18.34,12.14,.284);
     terrace(m,-442.3,101,-596.6,12.29,5.06,.284);
     for(let sign of [-1,1]){
       R8.fence(m,[-448.421,-596.6+sign*2.46],[-436.18,-596.6+sign*2.46],101,1.058,true);
       for(let x=-447;x<=-437;x+=3.138){
         m.disc(x,99.32,-596.6+sign*2.1,.13,3.39,copper,brushed,10);
         bodyAt(x,-596.6+sign*2.1,.252,.252,97.66,100.91,'pier')
       }
     }
     R8.fence(m,[-448.413,-599.053],[-448.413,-594.147],101,1.071,true);
     bench(m,-421.414,101,-591.211,3.268,PI);
     bench(m,-433.915,101,-591.211,3.251,PI);
     notice(g,-419.174,101,-595.5,'银涧瀑潭','SILVER CREEK   /   DROP  264 M',-PI/2,3.286);
     action(-446.3,101,-596.6,5,'银涧 · 观瀑与合影',()=>open('mistLake'));
     m.end()
   }
   {
     const g=subject(galleries,'云瀑峰顶 · 风向标与三角点',new V(-670,540,-710),536),m=model(g);
     terrace(m,-670,540,-710,20.47,21.714,.337,true);
     for(let s of [-1,1]){
       bench(m,-678.43,540,-710+s*6.317,3.291,PI/2);
       for(let j=0;j<4;j++)bollard(m,s<0&&!j?-673:-675+4.5*j,540,-710+s*10.317,.725)
     }
     const x=-664.331,z=-714.748;
     m.disc(x,540.278,z,1.384,.556,0x848777,frameMat,36);
     m.disc(x,540.591,z,1.129,.085,bronze,brushed,48);
     for(let i=0;i<48;i++){
       let a=i*TAU/48,b=i%6===0?.32:.153;
       m.panel(x+cos(a)*(1.08-.5*b),540.647,z+sin(a)*(1.08-.5*b),b,.022,.034,railInk,brushed,0,[0,-a,0])
     }
     m.hoop(x,540.648,z,.65,.029,railInk,brushed);
     m.pole([x,540.646,z+.708],[x,540.647,z-.684],.048,0xfed98c,luminous,6);
     bodyAt(x,z,2.438,2.438,539.944,540.662,'compass');
     notice(g,-661.1,540,-710.02,'云瀑主峰','THE HEADLAND    /    540 M',-PI/2,3.582);
     const mastX=-676.518,mastZ=-701.82;
     m.disc(mastX,543.354,mastZ,.07,6.719,railInk,brushed,12);m.disc(mastX,540.221,mastZ,.27,.442,bronze,brushed);
     bodyAt(mastX,mastZ,.42,.42,540,546.883,'mast');
     const sock=group('主峰 · 风向袋',g,mastX,546.572,mastZ),f=model(sock);
     for(let j=0;j<6;j++){
       let r=.438-j*.047;
       f.primitive(new T.CylinderGeometry(r-.047,r,.462,18,1,true),.229+j*.461,0,0,1,1,1,j%2?paper:0xc85634,R8.wool,[0,0,-PI/2])
     }
     f.end();ticks.push(t=>{if(g.visible)sock.rotation.set(0,.72+sin(.713*t)*.228,-.251+.073*sin(1.931*t),'YXZ')});
     protect(mastX,mastZ,3.6,547.229);m.end()
   }
   {
     const g=subject(galleries,'照林驿站',new V(-417,126,-790),315),m=model(g);
     terrace(m,-417,126,-790,14.18,11.59);
     const x=-421.64,z=-790.302;
     bench(m,x,126,z,4.018,PI/2);
     for(let sign of [-1,1])for(let mark of [-1,1]){
       const X=x+sign*1.437,Z=z+mark*3.831;
       m.disc(X,127.657,Z,.101,3.314,railInk,brushed,9);bodyAt(X,Z,.218,.218,125.96,129.363,'post');
       m.pole([X,128.694,Z],[X-sign*.912,129.287,Z],.053,bronze,brushed,7)
     }
     for(let i=0;i<41;i++)m.panel(x,129.436,z+4.117-.205*i,4.273,.185,.157,timber,ipe);
     m.panel(x,129.582,z,4.272,.101,8.493,0x4d7669,brushed);
     protect(x,z,4.947,129.814);bodyAt(x,z,4.279,8.49,129.311,129.644,'roof');
     notice(g,-413.578,126,-793.751,'照林自然步道','CANOPY WALK   /   305 M',-.312,3.336);m.end()
   }
   {
     const g=subject(galleries,'听涛悬廊 · 西岸观鲸台',new V(-1379,148,-748),587),m=model(g);
     terrace(m,-1363.25,148,-748,16.25,12.714,.39,true);
     const glass=phong('悬廊夹层玻璃',0x94d6d0,103,0x8bdbdc,{transparent:true,opacity:.316,depthWrite:false,vertexColors:true});
     glass.userData.islandLight=true;
     floor(-1385.916,-748,29.221,4.788,148,.248);
     for(let i=0;i<14;i++){
       const x=-1371.38-(i+.5)*2.08;
       for(let k of [-1,1])m.panel(x,147.954,-748+k*1.15,2.012,.086,2.241,0xa0d3d2,glass);
       m.panel(x+1.04,147.9,-748,.097,.249,4.789,railInk,brushed);
       if(i%2===0){
         for(let k of [-1,1]){
           m.pole([x,147.821,-748+k*2.29],[x-4.152,146.93,-748+k*2.29],.113,steel,brushed,8);
           m.pole([x,146.93,-748+k*2.29],[x-4.152,147.821,-748+k*2.29],.112,bronze,brushed,8)
         }
       }
     }
     for(let k of [-1,1]){
       let z=-748+k*2.335;
       R8.fence(m,[-1371.312,z],[-1400.472,z],148,1.148,true,railInk);
       m.panel(-1385.929,147.493,z,29.294,1.042,.136,railInk,brushed);
       m.panel(-1385.919,148.003,z,29.157,.021,.099,gold,luminous);
       m.pole([-1372.299,142.017,z],[-1372.299,159.853,z],.248,railInk,brushed,12);
       bodyAt(-1372.299,z,.481,.481,142,159.933,'mast');
       protect(-1372.299,z,1.119,159.99);
       for(let d of [8.5,15.29,21.59,27.19]){
         m.pole([-1372.299,159.672-d*.081,z],[-1372.299-d,147.563,z],.043,steel,brushed,7)
       }
       m.pole([-1372.299,159.791,z],[-1356.83,147.712,z+k*2.31],.068,steel,brushed,8)
     }
     m.panel(-1385.921,147.773,-748,29.23,.39,.092,railInk,brushed);
     R8.fence(m,[-1400.481,-750.34],[-1400.481,-745.661],148,1.211,true,railInk);
     for(let k of [-1,1]){
       const x=-1399.327,z=-748+k*.976;
       m.disc(x,148.722,z,.086,1.432,bronze,brushed,12);
       m.disc(x,148.116,z,.196,.223,railInk,brushed,12);
       m.bulb(x,149.383,z,.193,.196,.193,railInk,brushed);
       m.pole([x-.441,149.258,z],[x+.227,149.572,z],.152,0x48746b,brushed,22);
       for(let v of [-1,1])m.pole([x+.179,149.545,z+v*.062],[x+.319,149.607,z+v*.062],.046,railInk,brushed,10);
       bodyAt(x,z,.782,.348,147.972,149.639,'telescope')
     }
     for(let x=-1400;x<-1371;x+=3)protect(x,-748,3.663,149.771);
     notice(g,-1365.421,148,-752.781,'听涛悬廊','WHALE WATCH   /   WEST CLIFF',.136,3.717);
     action(-1398.2,148,-748,4.261,'望远镜 · 寻找鲸群',()=>watch());
     m.end()
   }
 }
 decks();
 // A shallow timber canopy opens towards the sunset. The arched ribs are
 // laminated over the columns; narrow gaps between strips let the sky show.
 function headland(){
    const c=new V(-689,540,-710),shelter=subject(galleries,'云瀑主峰 · 落日廊',c,722);
    const m=model(shelter),detail=model(subject(shelter,'黄铜接头、编藤灯与方向盘',c,126));
    const low=539.94;
    terrace(m,-694.13,540,-710,27.78,6.39,.353);
    terrace(m,-713.81,540,-710,11.6,13.59,.388);
    // At both sides the deck is cantilevered just far enough for a clear
    // sightline over the shoulder. The inner side stays open to the trail.
    for(let k of [-1,1]){
       const z=-710+3.104*k;
       R8.fence(m,[-685.86,z],[-708.08,z],540,1.081,true,railInk);
       R8.fence(m,[-708.08,z],[-708.08,-710+k*6.679],540,1.081,true,railInk);
       R8.fence(m,[-708.08,-710+k*6.679],[-719.53,-710+k*6.679],540,1.081,true,railInk);
       for(let j=0;j<4;j++){
         const x=-691-j*6.622,h=height(x,z),bottom=h-1.194;
         m.disc(x,(bottom+low)*.5,z,.218,low-bottom,railInk,brushed,9);
         bodyAt(x,z,.406,.406,bottom,539.94,'pier');
         if(j>=1)m.pole([x,bottom+1.062,z],[x-4.67,539.745,z],.148,copper,brushed,8)
       }
       bench(m,-711.676,540,-710+k*5.747,3.368,k<0?0:PI);
       for(let x of [-717.872,-714.25,-709.596])bollard(m,x,540,-710+k*5.812,.751)
    }
    // A transverse cap and two braced supports under the wider lookout.
    // Tie into the rock below the new slope rather than the former datum.
    const xCap=-716.224;
    m.panel(xCap,539.416,-710,.546,.442,13.197,railInk,brushed);
    bodyAt(xCap,-710,.546,13.197,539.195,539.637,'beam');
    for(let side of [-1,1]){
       const z=-710+side*4.617,base=height(xCap,z);
       const foot=base-1.03;
       m.disc(xCap,base-.21,z,.755,2.06,0xb4ae9c,travertine,11);
       m.disc(xCap,base+.74,z,.479,.316,bronze,brushed,11);
       m.disc(xCap,(foot+539.44)/2,z,.28,539.44-foot,railInk,brushed,10);
       bodyAt(xCap,z,1.409,1.409,foot,base+.89,'pier');
       bodyAt(xCap,z,.56,.56,base+.781,539.46,'pier');
       for(let dir of [-1,1]){
          const a=[xCap,max(base+.77,533.44),z],b=[xCap,539.38,z+dir*1.864];
          m.pole(a,b,.127,copper,brushed,8);
          for(let j=0;j<4;j++){
             const f=j/4;
             bodyAt(xCap,L(z,b[2],f+.125),.254,.709,L(a[1],b[1],f)-.1,L(a[1],b[1],f+.25)+.1,'brace')
          }
       }
    }
    R8.fence(m,[-719.573,-716.641],[-719.573,-703.359],540,1.083,true,railInk);
    for(let x of [-693.2,-701.43,-709.2,-717.3])protect(x,-710,6.24,541.24);
    const arch=(a,d,high=0)=>{
       const t=.5+.5*cos(a*PI);
       let x=-680.725-6.843*d+1.708*sin(a*1.361)*d*.46;
       let y=540.416+4.517*t+1.14*S(.11,.98,d)*t+.441*sin(a*PI)*(.543+d)+high;
       let z=-710+4.046*sin(a*PI*.5)*(1.-d*.254);
       return [x,y,z]
    };
    function line(d0,d1,t,h){
       const a=arch(t,d0,h),b=arch(t,d1,h);m.pole(a,b,.089,timber,ipe,7)
    }
    for(let i=0;i<42;i++){
       let a=i/21-1,u=a+1/21;
       for(let d of [0,.526,1]){
          const p=arch(a,d),q=arch(u,d);
          m.pole(p,q,.132,0x985634,ipe,8);
          m.pole(arch(a,d,.14),arch(u,d,.14),.056,bronze,brushed,8);
          if(d===0)m.pole(arch(a,d,-.103),arch(u,d,-.103),.021,0xffe2ad,luminous,5)
       }
       if(abs(a)<.719){
         line(0,.526,a,.13);line(.526,1,a,.13)
       }
       if(abs(a)<.518){
          m.face(arch(a,0,.162),arch(u,0,.162),arch(u,.526,.162),arch(a,.526,.162),0x8cbbb5,shadedGlass);
          m.face(arch(a,.526,.162),arch(u,.526,.162),arch(u,1,.162),arch(a,1,.162),0x8cbbb5,shadedGlass)
       }
    }
    for(let d of [0,.526,1]){
       for(let k of [-1,1]){
         let [x,y,z]=arch(k,d);
         m.disc(x,540.278,z,.278,.563,bronze,brushed,10);
         bodyAt(x,z,.549,.55,539.92,542.42,'rib');
         protect(x,z,3.412,546.13)
       }
    }
    bodyAt(-684.051,-710,7.041,5.948,543.629,545.732,'roof');
    for(let k of [-1,1]){
       let z=-710+k*4.105;
       detail.panel(-686.832,540.277,z,3.201,.619,.927,0x565e52,frameMat,.058);
       detail.panel(-686.832,540.599,z,3.063,.048,.826,0x493f32,plain);
       bodyAt(-686.832,z,3.196,.942,539.86,540.607,'planter');
       for(let j=0;j<6;j++){
         let x=-688.102+j*.494;
         nursery.fern(x,540.544,z+.176*sin(j*2.51),.837+.232*cos(j*.82),j*1.202,j%4)
       }
       for(let j=0;j<3;j++){
         const x=-681.54-j*2.104,z1=-710+k*2.243;
         const y=542.811+.272*cos(j*2.279+k);
         detail.pole([x,y,z1],[x,y+1.163,z1],.017,railInk,brushed,7);
         lamps.push(x,y,z1);pools.push([x,540.047,z1*.5-355,1.934,1.826,0]);
         detail.bulb(x,y,z1,.151,.252,.151,0xffdaa3,luminous);
         for(let d of [-.166,-.075,.039,.114,.187])detail.hoop(x,y+d,z1,.174-.079*abs(d),.016,bronze,brushed,'y',16)
       }
    }
    const dial=R8.canvasTexture(512,512,(g,w,h)=>{
       g.translate(w/2,h/2);g.fillStyle='#224342';g.beginPath();g.arc(0,0,254,0,TAU);g.fill();
       for(let r of [117,132,213,246]){
         g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=r>218?7:2;g.strokeStyle='#dcb880';g.stroke()
       }
       for(let i=0;i<64;i++){
          g.rotate(TAU/64);g.fillStyle=i%8?'#c7a366':'#fcdea3';g.fillRect(-1.7,216,3.4,i%8?11:19);
          if(i%8===0){
            g.beginPath();g.moveTo(0,0);g.lineTo(-16,41);g.lineTo(0,i%16===0?147:111);g.lineTo(14,42);g.closePath();g.fill()
          }
       }
       g.font='600 35px Georgia';g.textAlign='center';g.textBaseline='middle';
       for(let text of ['N','E','S','W']){g.fillText(text,0,-172);g.rotate(PI/2)}
    },'峰顶方位盘');
    R8.printOn(shelter,dial,-674.414,540.018,-710,4.743,4.743,0,false,-PI/2);
    // Alpha test on the rectangular compass decal keeps its corners clear.
    let plate=shelter.children[shelter.children.length-1];plate.material.alphaTest=.38;
    notice(shelter,-679.364,540,-713.706,'落日廊','SUNSET GALLERY   /   540 M',PI/2,2.248);
    action(-716,540,-710,7.9,'落日廊 · 留张照片',()=>Trips.snapshot('云瀑主峰 · 落日廊'));
    m.end();detail.end()
 }
 headland();
 function evening(){
   const glow=R8.canvasTexture(96,96,(g,w,h)=>{
     const a=g.createRadialGradient(48,48,0,48,48,47);
     a.addColorStop(0,'#fff3c5');a.addColorStop(.17,'rgba(255,210,124,.58)');
     a.addColorStop(.6,'rgba(255,148,61,.136)');a.addColorStop(1,'rgba(255,136,28,0)');
     g.fillStyle=a;g.fillRect(0,0,w,h)
   },'山灯辉光');
   const halo=new T.PointsMaterial({size:1.91,sizeAttenuation:true,transparent:true,depthWrite:false,map:glow,blending:T.AdditiveBlending});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lamps,3));
   const dots=new T.Points(g,halo);dots.renderOrder=5;galleries.add(dots);
   const p=[],uv=[],indices=[];
   for(let [x,y,z,r,d,a] of pools){
      let k=p.length/3;
      for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        p.push(x+u*r*cos(a)+v*d*sin(a),y,z-u*r*sin(a)+v*d*cos(a));
        uv.push(.5+.5*u,.5+.5*v)
      }
      indices.push(k,k+2,k+1,k,k+3,k+2)
   }
   const planes=new T.BufferGeometry();
   planes.setAttribute('position',new T.Float32BufferAttribute(p,3));planes.setAttribute('uv',new T.Float32BufferAttribute(uv,2));planes.setIndex(indices);
   const pool=new T.MeshBasicMaterial({map:glow,transparent:true,opacity:.41,depthWrite:false,blending:T.AdditiveBlending});
   const circles=draw(galleries,planes,pool,'路灯余光',false);
   detailCallbacks.push(camera=>{
     const light=nightMix.value;
     dots.visible=circles.visible=light>.019&&camera.position.x< -80;
     halo.opacity=light*.609;pool.opacity=light*.333
   })
 }
 evening();
 for(let [j,[d,title]] of stationsOnTrail.entries()){
    const r=M.trail,p=r.at(d,2.47),a=r.heading(d),y=height(p.x,p.z);
    notice(galleries,p.x,y,p.z,('0'+(j+1))+'   '+title,'CANOPY WALK    /    '+d+' M',-.643*PI-a,1.521);
    let q=r.at(d+1.41,3.441),h=height(q.x,q.z);
    if(j===0)nursery.fern(q.x,h-.206,q.z,2.067,.616,1);
    else if(j===1)wildStone.stone(q.x,h-.18,q.z,1.021,.894,1.017,.012,.161,.538,'stone2',.788,true);
    else if(j===2)wildStone.coconut(q.x,h,q.z,5.38,.837);
    else if(j===3)wildStone.grow(q.x,h,q.z,1.365,2.16,1.141,2,1.16);
    action(p.x,y,p.z,3.05,'观察 · '+title,()=>toast(stationsOnTrail[j][5],4.6))
 }
 wildStone.flush();nursery.finish();


 function hike(index=0,reverse=false,peer=null){
    index=clamp(index|0,0,2);
    const path=paths[index],marks=index===0?stationsOnTrail:[];
    let [from,to]=[['slopeTrail','mistLake'],['crestGate','slopeTrail'],['crestTop','cliffWalk']][index];
    if(reverse)[from,to]=[to,from];
    const order=(reverse?[...marks].reverse():marks).map(([d,...args])=>[reverse?path.length-d:d,...args]);
    const startD=peer?clamp(Number(peer.d)||0,0,path.length):0;
    const s={kind:'summitHike',title:index===0?'照林 · 自然观察':index===1?'沿谷登山':'山脊穿越',pad:true,token:peer?.id,
      d:startD,next:peer?clamp(peer.next|0,0,order.length):0,count:0,auto:true,speed:0,offset:0,quiz:false,
      answerUntil:0,first:true,fast:false,done:false,time:0};
    s.exit=()=>s.done?to:s.d>path.length*.5?to:from;
    const sample=(d,shift=0)=>{
      let v=path.at(reverse?path.length-d:d,reverse?-shift:shift);
      v.y=max(height(v.x,v.z)+.065,surfaceAt(v.x,v.z,v.y+.126));
      return v
    };
    const travel=[
      ['Space',()=>s.auto?'停下':'继续走',()=>{s.auto=!s.auto}],
      ['KeyQ',()=>s.fast?'慢慢走':'快走',()=>{s.fast=!s.fast}],
      ['KeyC',()=>s.first?'跟随视角':'第一视角',()=>{s.first=!s.first}],
      ['KeyE','拍照',()=>Trips.snapshot(s.title+' · '+Math.round(s.d)+' 米'),'main']
    ];
    function reply(choice){
      const row=order[s.next];if(!s.quiz||!row)return;
      if(choice!==row[4]){toast('再观察一下 · '+row[2],2.8);return}
      chime();s.next++;s.count++;s.quiz=false;
      s.answerUntil=s.t+3.6;s.fact=row[5];s.pan=0;s.tilt=0;s.auto=true;
      Trips.panel(travel)
    }
    function examine(){
       let row=order[s.next];s.quiz=true;s.speed=0;
       s.pan=(reverse?-1:1)*.584;s.tilt=-.058;
       Trips.panel([['KeyQ',row[3][0],()=>reply(0),'main'],['KeyE',row[3][1],()=>reply(1),'main']])
    }
    function finish(){
      s.done=true;s.speed=0;s.auto=false;
      if(index===0&&s.count===order.length)prize(s,'hike');
      Trips.panel([['Space','留张照片',()=>Trips.snapshot(s.title+' · '+labelFor(to))],['KeyE','抵达'+labelFor(to),()=>Trips.leave(true,to),'main']]);
      chime()
    }
    s.buttons=travel;
    s.tick=(dt,j)=>{
      let next=order[s.next],limit=next?next[0]-2.396:path.length;
      if(!s.quiz&&!s.done){
        let direction=abs(j.v)>.093?j.v:s.auto?1:0;
        s.speed=L(s.speed,direction*(s.fast?10.716:5.171),1-Math.exp(-6*dt));
        s.offset=clamp(s.offset+j.h*dt*1.895,-.68,.68);
        s.d=clamp(s.d+s.speed*dt,0,limit);
        if(s.d>=limit-.001){if(next)examine();else finish()}
      }
      const shift=Trips.together(s)?(state.seat?.48:-.48)+s.offset*.449:s.offset;
      let p=sample(s.d,shift),a=sample(max(0,s.d-1.318)),b=sample(min(path.length,s.d+3.817));
      s.face=angle(a,b);s.angle=s.angle==null?s.face:adjust(s.angle,s.face,1-Math.exp(-dt*5.61));
      s.pitch=L(s.pitch??-.153,slope(a,b)*.664-.15,1-Math.exp(-dt*3.384));
      location(p,s.angle,s.pitch);
      const subtitle=s.quiz?next[2]:s.done?'沿途已走过 '+Math.round(path.length)+' 米':
       s.answerUntil>s.t?s.fact:'W / S 前后移动　·　A / D 靠边　·　拖动环顾';
      Trips.status(s.quiz?'第 '+(s.next+1)+' 站 · '+next[1]:s.done?'抵达 · '+labelFor(to):
        (index===0?'观察 '+s.next+' / '+order.length+'　·　':'')+Math.round(s.d)+' / '+Math.round(path.length)+' m　·　海拔 '+Math.round(P.y)+' m',
        subtitle,s.d/path.length)
    };
    s.enter=()=>s.tick(0,{v:0,h:0});
    s.lens=()=>{
      const yaw=s.angle+s.pan,pitch=s.pitch+s.tilt;
      if(s.first||s.quiz){Trips.camera(P.x,P.y+1.624,P.z,yaw,pitch,70);return}
      const x=P.x-4.278*sin(yaw),z=P.z+4.278*cos(yaw);
      let y=max(P.y+2.639-4.38*sin(pitch),height(x,z)+.972);
      Trips.gaze(new V(x,y,z),new V(P.x+sin(yaw),P.y+1.165,P.z-cos(yaw)),62)
    };
    s.cast=t=>positionRider(state.seat,P.x,P.y,P.z,s.angle,'',abs(s.speed),t,false,!s.first&&!s.quiz);
    s.net=()=>({d:s.d,next:s.next,route:index,from:+reverse,done:+s.done,speed:s.speed});
    return Trips.begin(s)
 }

 // Humpbacks use a lofted hull, paired tapered pectoral fins, a hinged fluke
 // and a short breath at each surfacing. The orbit is shared on the room clock.
 function pod(){
   const area=group('西岸外海 · 座头鲸群',root);
   const whaleMat=phong('鲸背 · 湿润反光',0xffffff,86,0x476071,{vertexColors:true});
   whaleMat.userData.islandLight=true;
   const whales=[];
   const names=['白尾','银背','月牙'];
   for(let i=0;i<3;i++){
     let obj=group(names[i],area),m=model(obj,false);
     const back=[0x2b404c,0x4d6372,0x243946][i],under=0xc3d3cb;
     const loft=[[-5.56,.016,.08,.143],[-5.217,.714,.39,.255],[-4.576,1.166,.655,.26],[-2.692,1.384,1.014,.251],[-1.089,1.453,1.246,.19],[.803,1.302,1.132,.133],[2.384,.94,.857,.072],[4.103,.526,.583,.136],[5.798,.292,.368,.21],[6.472,.363,.262,.334]];
     const hull=new T.BufferGeometry(),pos=[],tone=[],ix=[];
     const profile=loft.map(([z,w,h,y])=>new V(z,w,h)),line=new T.CatmullRomCurve3(profile);
     const n=57,steps=31;
     for(let j=0;j<=n;j++){
       const d=j/n,v=line.getPoint(d),u=d*(loft.length-1),s=u|0;
       const base=L(loft[s][3],loft[min(s+1,loft.length-1)][3],u-s);
       for(let k=0;k<steps;k++){
          const a=k*TAU/steps;
          const x=cos(a)*v.y,y=base+sin(a)*v.z;
          pos.push(x,y,v.x);
          const mottled=R8.noise(x*7.234+v.x*1.932,y*11.71+v.x*3.927);
          const shade=color(back,.716+.49*mottled).lerp(color(under),.89*S(-.11,-.549,sin(a)));
          const dorsal=S(1.627,4.381,v.x)*S(.03,.81,sin(a))*.22;
          const speck=S(.73,.886,mottled)*.792;
          shade.lerp(color(0xc7d8da),dorsal+speck);tone.push(shade.r,shade.g,shade.b);
          if(j>0){
            const a=(j-1)*steps+k,b=(j-1)*steps+(k+1)%steps;
            ix.push(a,b,b+steps,a,b+steps,a+steps)
          }
       }
     }
     hull.setAttribute('position',new T.Float32BufferAttribute(pos,3));
     hull.setAttribute('color',new T.Float32BufferAttribute(tone,3));
     hull.setIndex(ix);hull.computeVertexNormals();draw(obj,hull,whaleMat,'鲸背与浅色腹褶',false);
     for(let i=0;i<7;i++){
       let x=(i-3)*.131;
       m.pole([x,-.19,-5.143],[x*1.144,-.749,-2.495],.029,0x899b9e,whaleMat,6)
     }
     for(let side of [-1,1]){
        m.bulb(side*1.334,.24,-2.672,.084,.106,.164,0x142025,whaleMat);
        for(let j=0;j<7;j++){
          let t=j/6;m.bulb(side*(.217+.741*t),.926+.164*t,-4.598+1.614*t,.08,.078,.121,0x647f8c,whaleMat)
        }
        m.bulb(side*.136,1.448,-1.795,.092,.028,.154,0x142126,whaleMat);
        const finEdge=(u,t)=>{
          let w=(.572+.078*sin(6*PI*t))*pow(max(0,sin(PI*t)),.763);
          let x=side*(.933+3.632*t+.164*sin(t*PI)-u*w*.464);
          let y=.026+.271*sin(t*PI)-.19*t+.037*u;
          let z=-1.381+3.02*t+u*w-.238*sin(t*PI);
          return [x,y,z]
        };
        for(let j=0;j<19;j++)for(let k of [-1,1]){
          const t=j/19,u=(j+1)/19;
          m.face(finEdge(0,t),finEdge(k,t),finEdge(k,u),finEdge(0,u),k>0&&j<13?back:under,whaleMat)
        }
     }
     m.bulb(0,1.084,2.51,.13,.474,.238,back,whaleMat,[.631,0,0]);
     for(let j=0;j<5;j++)m.bulb(0,1.015-.066*j,2.949+.359*j,.11,.093,.197,0x405563,whaleMat);
     m.end();
     let tail=group('尾鳍',obj,0,.341,6.237),fin=model(tail,false);
     for(let side of [-1,1])for(let j=0;j<12;j++){
       const f=(t,k)=>[side*(.013+t*2.558),.19*t*t-.109*sin(t*PI),
         .137+1.973*t*t+k*(1.619*(1-t)+.503*sin(PI*t)+.103*sin(t*7*PI)-.249*S(.132,0,t))];
       let v=j/12,u=(j+1)/12;
       fin.face(f(v,0),f(v,1),f(u,1),f(u,0),i===0&&j>6?under:back,whaleMat)
     }
     fin.end();
     const foam=group('浮出水面的尾流',area),q=model(foam,false);
     for(let j=0;j<63;j++){
       let a=rnd(0,TAU),r=rnd(.849,1.231);
       q.bulb(1.988*r*cos(a),rnd(.101,.292),6.27*r*sin(a),rnd(.027,.087),.03,rnd(.041,.113),0xdff6f3,luminous)
     }
     q.end();
     const breath=group('喷气',obj,0,1.312,-1.884);
     const g=new T.BufferGeometry(),p=[];
     for(let k=0;k<216;k++){
       let t=rnd();p.push(rnd(-.774,.686)*t,t*3.472,rnd(-.584,.56)*t)
     }
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));
     const drops=new T.Points(g,new T.PointsMaterial({color:0xe4f5ef,size:.148,opacity:.57,transparent:true,depthWrite:false}));
     breath.add(drops);
     const scale=[1.231,1.132,.931][i];obj.scale.setScalar(scale);
     whales.push({obj,tail,foam,breath,drops})
   }
   function position(i,t){
     let d=t*.0798+i*2.131;
     let x=[-1526,-1551,-1513][i]+16.778*sin(d),z=[-816,-738,-667][i]+26.819*cos(d);
     const phase=TAU*((t*.103+i*.279)%1);
     return new V(x,-.216+.497*cos(phase)+.161*cos(phase*2),z)
   }
   function update(t){
     if(!area.visible)return;
     for(let [i,w] of whales.entries()){
       let p=position(i,t),a=angle(p,position(i,t+.09)),f=TAU*((t*.103+i*.279)%1);
       w.obj.position.copy(p);w.obj.rotation.set(-.117*sin(f),-a,.316*cos(f+.716),'YXZ');
       w.tail.rotation.x=.126+.708*sin(1.495*t+i*.711)+.165*cos(f);
       w.foam.position.set(p.x,.041,p.z);w.foam.rotation.y=-a;
       const u=(f+.537)%TAU;
       w.breath.visible=u<1.27;w.breath.scale.setScalar(.616+u*.722);
       w.drops.material.opacity=.817*(1.-u/1.27);
       w.foam.visible=p.y>-.613
     }
   }
   area.visible=false;
   ticks.push(()=>{area.visible=P.x< -862&&P.z< -402&&P.z> -1049;update(Trips.clock())});
   return {position,names,area,update}
 }
 const whales=pod();
 function watch(peer=null){
   const s={kind:'summitWatch',title:'听涛悬廊 · 观鲸记录',pad:true,token:peer?.id,index:0,steady:0,zoom:24,done:false};
   const eye=new V(-1400.898,149.627,-748+(state.seat?.962:-.962));
   const reticle=document.createElement('div');
   Object.assign(reticle.style,{position:'fixed',left:'50%',top:'50%',zIndex:5,width:'42px',height:'42px',borderRadius:'50%',border:'1px solid rgba(255,249,217,.84)',boxShadow:'0 0 0 min(23vh,32vw) rgba(10,21,20,.03),0 0 0 110vmax rgba(12,20,18,.12)',transform:'translate(-50%,-50%)',pointerEvents:'none'});
   document.body.appendChild(reticle);
   const target=()=>whales.position(min(2,s.index),Trips.clock());
   const aim=()=>{let q=target();s.pan=angle(eye,q);s.tilt=slope(eye,q)};
   s.enter=()=>{
     location(new V(-1398.75,148,eye.z),-PI/2,-1.0);
     s.pan=-1.591;s.tilt=-.828;
     if(peer)aim()
   };
   s.spin=(u,v)=>{s.pan=clamp(s.pan+u*.49,-2.897,-.291);s.tilt=clamp(s.tilt+v*.481,-1.346,-.259)};
   s.tick=(dt,j)=>{
     s.spin(j.h*dt*1.518,j.v*dt*.932);
     P.yaw=s.pan;P.pitch=s.tilt;
     const p=target(),dx=wrap(angle(eye,p)-s.pan)*cos(s.tilt),dy=slope(eye,p)-s.tilt;
     let ok=hypot(dx,dy)<s.zoom*.00156;
     s.steady=ok?min(1,s.steady+dt*1.277):max(0,s.steady-dt*5.91);
     let ready=s.steady>=.999;
     reticle.style.borderColor=ready?'#76eeb2':ok?'#ffe9ac':'rgba(255,249,217,.93)';
     let guide=(abs(dx)>.018?dx<0?'向左 ':'向右 ':'')+(abs(dy)>.018?dy>0?'抬高':'压低':'');
     Trips.status(s.done?'已收集三头鲸的照片':(s.index+1)+' / 3　寻找「'+whales.names[s.index]+'」 · '+(ready?'可以拍照':ok?'保持稳定':guide),
       s.done?'按互动键回到悬廊':'拖动望远镜　·　跟随提示　·　取景框变绿后拍照',s.done?1:s.steady)
   };
   function photograph(){
     if(s.done){Trips.leave(true,'cliffWalk');return}
     if(s.steady<.999){toast('等目标稳定在取景框里，圆环变绿再拍。',2.35);return}
     Trips.snapshot('听涛悬廊 · '+whales.names[s.index]);
     s.index++;s.steady=0;
     if(s.index>=3){s.done=true;prize(s,'cliff');chime()}
   }
   s.buttons=[['KeyQ',()=>s.zoom===24?'放大':'广角',()=>{s.zoom=s.zoom===24?12:24}],['Space','辅助定位',aim],['KeyE',()=>s.done?'结束观鲸':'拍照记录',photograph,'main']];
   s.lens=()=>Trips.camera(eye.x,eye.y,eye.z,s.pan,s.tilt,s.zoom);
   s.free=()=>reticle.remove();s.exit='cliffWalk';
   s.net=()=>({index:s.index,bearing:s.pan,tilt:s.tilt,done:+s.done});
   return Trips.begin(s)
 }


 // A gliding route descends above the falls. Check the whole manoeuvring
 // corridor against the same wing-clearance field as free flight. A pair of
 // passes bounds both climb and descent rates over a jagged mountain profile.
 const gliding=(()=>{
   const group9=group('滑翔 · 顺风门',root);
   const gates=[[-9,1.1],[8,-1.2],[14,.9],[-4,1.8],[-15,-1.3],[-2,1.1],[14,1.8],[-9,-1.4]];
   const length=463,yaw=angle(spot(0),spot(100)),profile=new Float32Array(length+1);
   function reset(){
     for(let j=0;j<=length;j++){
       let loft=0;
       for(let k=-25;k<=25;k++){
         let p=spot(j,k);
         loft=max(loft,M.clear(p.x,p.z))
       }
       profile[j]=max(loft+13.481,L(points.crestTop.y+13.66,35.66,S(15,464,j)))
     }
     for(let i=length-1;i>=0;i--)profile[i]=max(profile[i],profile[i+1]-.251);
     for(let i=1;i<=length;i++)profile[i]=max(profile[i],profile[i-1]-1.91);
     for(let i=0;i<5;i++)for(let j=1;j<length;j++)profile[j]=max(profile[j],.263*profile[j-1]+.474*profile[j]+.263*profile[j+1]);
   }
   reset();
   const floor=d=>{d=clamp(d,0,length);return L(profile[d|0],profile[min(length,(d|0)+1)],d-(d|0))};
   const gates3=gates.map(([k,h],j)=>{
     const d=47+53*j,v=spot(d,k,floor(d)+h+1.86);
     const o=group('气流门 '+(j+1),group9,v.x,v.y,v.z,-yaw),m=model(o,false);
     o.rotation.order='YXZ';o.rotation.x=Math.atan2(floor(d+4)-floor(d-4),8);
     m.hoop(0,0,0,7.41,.221,0xfff7c2,luminous,'z',65);
     m.hoop(0,0,0,7.73,.149,0x125e61,luminous,'z',64);
     for(let i=0;i<24;i++){
       let a=i*TAU/24;
       m.panel(cos(a)*8.072,sin(a)*8.072,0,1.226,.417,.189,i%3===0?0xff8141:0xffe090,luminous,0,[0,0,a+.5*PI])
     }
     m.end();
     return {k,h,d,v,o}
   });
   group9.visible=false;
   return {length,yaw,floor,gates:gates3,group:group9}
 })();
 function glide(peer=null){
   const g=gliding,start=Trips.clock(),s={kind:'summitGlide',title:'乘风滑翔 · 飞越银涧',token:peer?.id,pad:true,d:0,k:0,h:0,vx:0,vy:0,index:0,score:0,speed:0,done:false,bank:0};
   // Joined flyers take the same course with independent gates and scores.
   // Neither the host's collected gates nor the host's reward are transferred.
   s.exit=()=>s.done?'crestGate':'crestTop';
   const markers=g.gates;
   function retry(){
     s.d=s.k=s.h=s.index=s.score=s.vx=s.vy=s.speed=s.bank=s.pan=s.tilt=0;s.done=false;s.prize=false;
     s.launch=Trips.clock();g.group.visible=true;for(let a of markers)a.o.visible=true;
     s.tick(0,{h:0,v:0})
   }
   s.enter=retry;s.free=()=>{g.group.visible=false};
   s.buttons=[
    ['KeyQ','重新起飞',retry],
    ['Space','回正',()=>{s.vx=s.vy=s.pan=s.tilt=0}],
    ['KeyE',()=>s.done?'降落山门':'拍航拍照',()=>{if(s.done)Trips.leave(true,'crestGate');else Trips.snapshot('飞越银涧 · '+Math.round(P.y)+' 米')},'main']
   ];
   s.tick=(dt,j)=>{
     const tick=Trips.clock();
     if(!s.done){
       const throttle=S(0,2.28,tick-s.launch);
       s.speed=(12.623+5.115*S(63,351,s.d))*throttle;
       s.d=min(g.length,s.d+s.speed*dt);
       s.vx=L(s.vx,j.h*13.14,1-Math.exp(-5.85*dt));
       s.vy=L(s.vy,j.v*7.19,1-Math.exp(-5.317*dt));
       s.k=clamp(s.k+dt*s.vx,-19.014,19.014);
       s.h=clamp(s.h+dt*s.vy,-5.488,6.25);
       const k0=S(463,413,s.d);
       s.bank=L(s.bank,-.439*s.vx/13.14,1-Math.exp(-4.288*dt));
       const p=spot(s.d,s.k*k0,g.floor(s.d)+s.h*k0);
       s.yaw=g.yaw+.33*s.vx/13.14;
       s.pitch=Math.atan2(g.floor(s.d+4)-g.floor(s.d-4),8);
       location(p,s.yaw,s.pitch);
       while(s.index<markers.length&&s.d>=markers[s.index].d){
         const a=markers[s.index];
         const hit=hypot(s.k-a.k,s.h-a.h)<7.196;
         a.o.visible=false;s.index++;
         if(hit){s.score++;tone(704)}else toast('错过一道门，继续追下一道。',1.5)
       }
       if(s.d>=g.length){
         s.done=true;s.speed=0;
         if(s.score>=5){prize(s,'glide');chime()}
       }
     }
     const a=markers[s.index];
     let help='准备抵达山门';
     if(a){
       let gap=a.k-s.k;
       help=(abs(gap)<4.68?'保持方向':gap<0?'← 向左':'向右 →')+'　·　距下道门 '+Math.ceil(a.d-s.d)+' m'
     }
     const q=Trips.together(s);
     Trips.status(s.done?(s.score>=5?'挑战成功':'再试一次')+' · 穿过 '+s.score+' / 8 道门':help+'　·　已过 '+s.score+' / 8'+(q?'　同伴 '+(q.score|0):''),
       s.done?'穿过 5 道门即可达成挑战':'A / D 转向　·　W / S 升降　·　穿过至少 5 道门',s.d/g.length)
   };
   s.lens=()=>{
     const a=g.yaw+s.pan,dist=14.146;
     let x=P.x-dist*sin(a),z=P.z+dist*cos(a);
     const gate=markers[s.index],ahead=21.31;
     const q=spot(s.d+ahead,s.k+s.vx*.281,g.floor(s.d+ahead)+s.h+12.242);
     if(gate&&gate.d-s.d>3.4){
       let blend=S(3.4,27.17,gate.d-s.d);
       const sight=gate.v.clone().add(new V(0,5.817,0));
       q.lerp(sight,.414*blend)
     }
     let y=max(P.y+11.481-8.772*s.tilt,min(g.floor(max(0,s.d-14))+10.703,P.y+27.192),M.clear(x,z)+2.17);
     Trips.gaze(new V(x,y,z),q,70,s.bank*.184)
   };
   s.cast=t=>{
     positionRider(state.seat,P.x,P.y,P.z,P.yaw,'飞行翼',s.speed,t,false,true,s.bank,3,s.vy);
     const q=Trips.together(s),p=state.peer;
     if(q&&p&&hypot(p.x-P.x,p.y-P.y,p.z-P.z)>2.41)positionRider(1-state.seat,p.x,p.y,p.z,p.yaw,'飞行翼',q.speed||14,t,false,true,q.angle||0,3,0)
   };
   s.net=()=>({d:s.d,u:s.k,v:s.h,speed:s.speed,angle:s.bank,score:s.score,done:+s.done,start});
   return Trips.begin(s)
 }
 function pickRide(index){
   const options=[];
   for(let j of [index+1,index-1]){
     if(j<0||j>2)continue;
     let r=rails[min(index,j)];
     options.push([(j>index?'上行 · ':'下行 · ')+labelFor(stations[j]),Math.round(r.length)+' 米　约 '+Math.ceil(5+r.length/15.88)+' 秒',()=>rail(index,j),true])
   }
   options.push(['留在车站','查看附近游线',()=>open(stations[index])]);
   Trips.pick(['岚谷站','银涧站','望海站'][index],'观景列车每段单独乘坐。可在银涧站换乘或步行到瀑潭。',options)
 }
 function open(id){
   const p=points[id];if(!p)return;
   let items={
    crestGate:[
      ['登上望海号','乘观景列车去银涧站，可换乘上峰顶',()=>rail(0,1),true],
      ['沿谷登山','479 米林间小径，通往照林驿站',()=>hike(1)]
    ],
    mistLake:[
      ['上行列车 · 云瀑主峰','登上 540 米高的山顶观景台',()=>rail(1,2),true],
      ['银涧留影','以当前角度拍照，收进岛上纪念册',()=>Trips.snapshot('银涧瀑潭')],
      ['循溪识物','逆向走完 305 米自然步道，回答五道观察题',()=>hike(0,true)],
      ['下行列车 · 岚谷山门','从银涧站乘车去山门',()=>rail(1,0)]
    ],
    crestTop:[
      ['乘风滑翔','从山顶飞越瀑布，穿过至少 5 道气流门',()=>glide(),true],
      ['山脊穿越','沿西侧山脊步行 '+Math.round(M.rim.walk.length)+' 米，到听涛悬廊观鲸',()=>hike(2)],
      ['下行列车 · 银涧站','返回内陆瀑潭，可换乘去山门',()=>rail(2,1)]
    ],
    cliffWalk:[
      ['望远镜观鲸','在悬廊尽头拍下三头座头鲸',()=>watch(),true],
      ['沿脊登峰','沿山脊线走回云瀑峰顶',()=>hike(2,true)]
    ],
    slopeTrail:[
      ['照林自然观察','沿步道走到瀑潭，在五块路牌附近辨认动植物和地貌',()=>hike(),true],
      ['沿谷下山','穿过山谷，回到岚谷山门',()=>hike(1,true)]
    ]
   }[id];
   Trips.pick(p.title,p.desc,items)
 }
 for(let p of Object.values(points)){
   const {id,title,x,y,z,yaw,pitch,desc}=p;
   Trips.point(id,title,x,y,z,yaw,pitch,desc,8.47);
   Trips.shortcuts[id]=()=>open(id);
   action(x,y,z,id==='crestTop'?13.41:8.479,title+' · 选择游线',()=>open(id),()=>true,.4)
 }
 Trips.receivers.summitRail=p=>rail(p.from,p.to,p);
 Trips.receivers.summitGlide=p=>glide(p);
 Trips.receivers.summitHike=p=>hike(p.route,!!p.from,p);
 Trips.receivers.summitWatch=p=>watch(p);
 // Spectators see the other traveller's wing or moving train, even
 // before accepting an invitation. Two independently launched trains stay
 // separate; joined passengers share the host's one synchronised carriage.
 const guestTrain=carriage();
 guestTrain.cabin.visible=false;
 Trips.handlers.push(t=>{
    const p=Trips.peer(),v=state.peer,s=Trips.active;
    guestTrain.cabin.visible=false;
    if(!p||!v||Trips.together(s))return;
    if(p.kind==='summitGlide'){
       let visible=hypot(v.x-P.x,v.y-P.y,v.z-P.z)>.74;
       positionRider(1-state.seat,v.x,v.y,v.z,v.yaw,'飞行翼',p.speed||12,t,false,visible,p.angle||0,3,0)
    }else if(p.kind==='summitRail'&&Number.isFinite(p.u)&&abs(p.from-p.to)===1){
       const r=rails[min(p.from,p.to)];if(!r)return;
       const reverse=p.from>p.to;
       guestTrain.position(r,r.length*clamp(reverse?1-p.u:p.u,0,1),reverse);
       guestTrain.cabin.visible=true
    }
 });
 return {open,rail,glide,watch,hike,gliding,whales,stations,train,stationsOnTrail}
})();
