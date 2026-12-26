// Two lines share their approach and finish. Distances, render geometry,
// support heights and the driving integrator all use the same arc-length map.
const Tracks=(()=>{
 const {model,group,ipe,brushed,plain,asphalt,luminous,frameMat,plaque,lerp:L,smooth:S,rnd}=R8;
 const {runs}=Ridge,hub=group('林间滑车'),labels=['望海线','岩洞线'];
 const tau=2*PI,rail=0x36413f,tread=0x303030,yellow=0xdd9144,white=0xe8e1cf,bed=0x938e87;
 const gauge=1.954,tunnel=[43.2,80.33],ink=0x242b2c;
 const axis=(v,a,h=0)=>v.sample(a,0,h);
 const side=(v,d,x,y=0)=>v.sample(d,x,y).toArray();
 const curvature=(v,d)=>shortAngle(v.bearing(d+1.77)-v.bearing(d-1.77))/3.54;
 const steep=(v,d)=>Math.atan((v.at(d-.54).y-v.at(d+.54).y)/(min(v.len,d+.54)-max(0,d-.54)));
 const bank=(v,d)=>clamp(-curvature(v,d)*.485,-.067,.067)*S(v.fork+14,v.fork+17,d)*S(v.join-16,v.join-20,d);
 const level=(v,d,x,h=0)=>side(v,d,x,h+bank(v,d)*x);
 const iso=(v,d,x=0,h=0)=>new V(...level(v,d,x,h));
 function stripe(m,v,a,b,lo,hi,h,k,c,f=asphalt){
   m.face(level(v,a,lo,h),level(v,a,hi,k),level(v,b,hi,k),level(v,b,lo,h),c,f)
 }
 const divide=(v,d,sign)=>d>v.fork-.37&&d<v.join+.37&&(
    v===runs[0]?sign>0&&(d<v.fork+16.17||d>v.join-16.72):sign<0&&(d<v.fork+16.32||d>v.join-13.6));
 // Ribbon deck and a beam-backed guardrail, interrupted on the inside of both Y-joints.
 function section(v,a,b,kind){
  let mid=v.at((a+b)*.5),coarse=group('板桥 · '+kind,hub),fine=group('防撞栏与道钉',coarse);
  R8.visibility(fine,mid.x,mid.y,mid.z,85);
  let road=model(coarse),edge=model(fine),n=Math.ceil((b-a)/.563);
  for(let i=0;i<n;i++){
    let p=L(a,b,i/n),q=L(a,b,(i+1)/n),d=(p+q)/2;
    let covered=kind===2&&d>tunnel[0]&&d<tunnel[1];
    let c=covered?0x625e58:0xd8d1c5;
    stripe(road,v,p,q,-gauge,gauge,0,0,c);
    stripe(road,v,p,q,-gauge,gauge,-.362,-.362,0x6a685e);
    if(i%10===0)stripe(edge,v,p,min(p+.012,q),-1.82,1.82,.006,.006,0x756e60,plain);
    for(let sign of [-1,1]){
      if(divide(v,d,sign))continue;
      const l=sign*gauge,r=sign*(gauge-.183);
      for(let [u,w,h,k,C] of [[l,l,.132,-.369,0x8d867d],[r,r,.145,0,0xbcb5ad],[r,l,.145,.132,0xc7bdad]])
        stripe(road,v,p,q,u,w,h,k,C);
      stripe(edge,v,p,q,r-.159*sign,r-.121*sign,.007,.007,covered?0xe3b475:white,covered?luminous:plain);
      for(let [h,w] of [[.823,.044],[.433,.012],[.232,.011],[.627,.012]]){
        edge.pole(level(v,p,l-sign*.092,h),level(v,q,l-sign*.092,h),w,h===.823?rail:0x8b8b83,brushed,h===.823?8:4)
      }
      if(i%3===0){
        edge.pole(level(v,p,l-sign*.092,.135),level(v,p,l-sign*.092,.85),.047,rail,brushed,8);
        edge.bulb(...level(v,p,l-sign*.143,.693),.031,.042,.032,i%6===0?0xffc08c:0xffebce,luminous)
      }
    }
    // Skip the flyover piers above the lower carriageway.
    if(i%8===2&&!(kind===1&&d>49.7&&d<62.8)){
      for(let k of [-1.296,1.296]){
        const at=v.sample(d,k,-.26),bH=max(-2.38,Ridge.height(at.x,at.z)-.51);
        if(at.y-bH<.25)continue;
        road.pole([at.x,bH,at.z],at.toArray(),.179,bed,frameMat,8);
        if(at.y-bH>2){
         road.disc(at.x,at.y-.41,at.z,.244,.353,rail,brushed,10);
         bodyAt(at.x,at.z,.347,.347,bH,at.y,'post')
        }
      }
    }
    if(i%2===0){
      const next=L(a,b,min(1,(i+2)/n)),h=(p+next)/2,center=v.at(h);
      bodyAt(center.x,center.z,gauge*2,next-p+.092,center.y-.432,center.y+.034,'slab',-v.bearing(h)/rad)
    }
  }
  road.end();edge.end()
 }
 const [sea,cave]=runs;
 section(sea,0,sea.fork,0);section(sea,sea.fork,sea.join,1);section(cave,cave.fork,cave.join,2);
 section(sea,sea.join,sea.join+44,3);section(sea,sea.join+44,sea.len,4);
 for(const [v,d,text,en,w] of [[sea,1.25,'林 间 滑 车','CLOUDFALL    /    GRAVITY',3.59],[sea,sea.fork-1.86,'↖ 望海　　岩洞 ↗','COAST       /       GROTTO',3.778],[sea,sea.len-3.672,'终　点','FINISH   /   04 M',3.36]]){
   let g=group('出发架',hub,...v.at(d).toArray(),-v.bearing(d)),m=model(g);
   for(let x of [-2.025,2.025]){
     m.panel(x,1.466,0,.182,3.78,.25,0x895940,ipe,.021);
     m.panel(x,.363,0,.28,.657,.35,rail,brushed,.036)
   }
   m.panel(0,3.068,0,4.49,.99,.25,rail,brushed,.029);
   m.panel(0,3.679,0,4.77,.176,.973,0x805532,ipe,.026);
   m.panel(0,2.57,.097,4.09,.026,.038,0xffd78e,luminous);
   plaque(g,0,3.073,.131,text,en,w);m.end()
 }
 const markings=model(group('行车指示',hub),false);
 function arrows(v,d,x,c,w=.46){
   for(let j of [-1,1])for(let i=0;i<3;i++){
     let u=d+i*.488,k=u-.26;
     markings.face(level(v,u,x,.019),level(v,k,x+j*w,.019),level(v,k+.146,x+j*w,.019),level(v,u+.146,x,.019),c,luminous)
   }
 }
 const lanes=r=>[[12,.835],[r.fork+17,-.72],[r.fork+41,.698],[r.join-17,-.653],[r.join+19,.82],[r.join+45,-.838],[r.join+63,.48]];
 for(let [i,v] of runs.entries()){
   for(let [p,x] of lanes(v))if(!i||p>v.fork&&p<v.join)arrows(v,p,x,0x85ddcb);
   for(let d of [v.fork+8,v.join-10])arrows(v,d,i?.6:-.6,0xffcd83,.343)
 }
 for(let d of [2.34,sea.len-4.2])for(let n=0;n<16;n++)for(let j=0;j<2;j++)
   stripe(markings,sea,d+j*.215,d+(j+1)*.215,(n-8)*.215,(n-7)*.215,.018,.018,(j+n)%2?white:rail,plain);
 markings.end();
 // A double-skinned vaulted passage. The ribs follow the bend of the actual rail.
 const arch=group('穿岩隧道',hub),lining=model(arch);
 const coff=(d,j,h=0)=>{
   let a=j*PI/18;
   return level(cave,d,(2.137+h)*cos(a),1.015+(2.01+h)*sin(a))
 };
 for(let n=0;n<68;n++){
   let d=L(...tunnel,n/68),q=L(...tunnel,(n+1)/68);
   for(let j=0;j<18;j++){
     let skin=(j===4||j===13)&&n%12<9;
     lining.face(coff(d,j),coff(q,j),coff(q,j+1),coff(d,j+1),skin?0x886a44:0x454548,frameMat);
     lining.face(coff(d,j,.284),coff(q,j,.284),coff(q,j+1,.284),coff(d,j+1,.284),0x837665,frameMat);
     if(n===0||n===67){
       let p=n?q:d;
       lining.face(coff(p,j),coff(p,j+1),coff(p,j+1,.293),coff(p,j,.293),0xb79e7c,ipe)
     }
   }
   for(let [i,j] of [[1,0],[-1,18]]){
     lining.face(level(cave,d,i*2.137,-.12),level(cave,q,i*2.137,-.12),coff(q,j),coff(d,j),0x544638,ipe);
     if(n%9<7)lining.pole(coff(d,i>0?3:15,-.103),coff(q,i>0?3:15,-.103),.045,0xffcc83,luminous,7)
   }
   if(n%6===0||n===67){
     for(let j=0;j<18;j++)lining.pole(coff(d,j,-.033),coff(d,j+1,-.033),.052,0x927249,brushed,7)
   }
 }
 lining.end();
 const finish=model(group('冲线台',hub));
 finish.panel(-170.256,3.668,-11.313,6.283,.645,7.981,0xb5926a,ipe);
 R8.floor(-170.256,-11.313,6.28,7.98,4,.681);
 R8.fence(finish,[-173.32,-7.451],[-167.19,-7.451],4);
 R8.fence(finish,[-167.18,-7.468],[-167.18,-12.97],4);
 R8.fence(finish,[-173.33,-7.47],[-173.33,-9.016],4);
 finish.panel(-166.84,3.714,-14.088,3.193,.55,2.311,0xa68a65,ipe);
 R8.floor(-166.84,-14.088,3.19,2.311,4,.568);
 finish.end();
 R8.action(-169.19,4,-11.317,2.67,'再玩一趟 · 选择路线',()=>choose(),()=>abs(P.y-4)<1.18);
 // Visually separate the queue on foot from the downstream driving surface.
 let startFence=model(group('起跑闸',hub));
 R8.fence(startFence,[-167.61,-59.14],[-164.18,-58.219],44,.742);
 startFence.end();
 const livery=[0xbe3b33,0x3a86b1],foam=0x292e30;
 function kart(i,ghost=false){
  let o=group(ghost?'纪录车':'重力滑车',hub),m=model(o),steering=group('拉杆',o,0,.737,.284),a=model(steering),accent=livery[i];
  m.panel(0,.159,.117,.594,.203,1.349,ink,plain,.089);
  m.panel(0,.216,-.177,.506,.083,.472,foam,R8.wool,.041);
  m.panel(0,.388,-.417,.509,.464,.13,foam,R8.wool,.054,[-.151,0,0]);
  m.panel(0,.32,-.478,.496,.212,.109,ink,brushed,.048);
  m.panel(0,.368,-.539,.382,.028,.021,accent,luminous,.009);
  m.panel(0,.211,.739,.545,.21,.22,ink,brushed,.084);
  for(let k of [-1,1]){
   m.pipe([[k*.226,.335,-.433],[k*.282,.283,-.206],[k*.283,.241,.192],[k*.253,.218,.467],[k*.24,.323,.754]],.043,0x414343,brushed);
   m.panel(k*.271,.214,.048,.029,.108,.787,accent,plain,.013);
   m.panel(k*.171,.258,.641,.157,.041,.254,0x5e615a,brushed,.013,[.546,0,0]);
   for(let z of [-.306,.623]){
    let x=k*.335;
    m.pole([x-.061,.146,z],[x+.061,.146,z],.141,tread,plain,28);
    for(let j of [-1,0,1])m.hoop(x+j*.037,.146,z,.132,.013,0x202122,plain,'x',20);
    m.pole([x+k*.058,.146,z],[x+k*.072,.146,z],.083,0x6d706d,brushed,20);
    m.pole([x+k*.072,.146,z],[x+k*.083,.146,z],.033,ink,plain,14);
    for(let n=0;n<5;n++){
     let y=.146+.056*sin(n*tau/5),u=z+.056*cos(n*tau/5);
     m.bulb(x+k*.073,y,u,.009,.009,.009,0x202326)
    }
   }
   m.pole([k*.237,.192,.434],[k*.228,.727,.284],.022,0xc2c6c1,brushed);
   a.pole([k*.175,0,0],[k*.313,0,0],.023,0x111719,R8.wool,16);
   a.pole([k*.314,0,0],[k*.334,0,0],.024,accent,brushed,16)
  }
  a.pole([-.22,0,0],[.22,0,0],.017,rail,brushed,14);
  a.panel(0,0,0,.191,.076,.071,accent,plain,.02);
  m.end();a.end();o.visible=false;
  if(ghost)o.traverse(e=>{if(e.isMesh)e.material=new T.MeshBasicMaterial({color:0x9adef7,depthWrite:false,transparent:true,opacity:.191})});
  const helmet=group('半盔',o),m2=model(helmet);
  if(!ghost){
    let g=new T.SphereGeometry(1,36,21,0,TAU,0,1.819);
    m2.primitive(g,0,0,0,.143,.145,.161,0x30383b,brushed);
    m2.bulb(0,-.024,.139,.108,.015,.07,ink);
    for(let k of [-1,1]){
      m2.pipe([[k*.108,-.032,.018],[k*.082,-.154,.069],[k*.046,-.164,.119]],.007,tread);
      for(let n=0;n<3;n++)m2.bulb(k*.088,.111,.044-n*.044,.014,.012,.018,tread);
    }
    m2.end();g.dispose()
  }
  return {o,steering,helmet}
 }
 const cars=[kart(0),kart(1)],ghost=kart(1,true);
 function vehicle(sl,d,x,angle,steer,visor=true){
   const {o,steering,helmet}=sl,v=runs[angle],rot=bank(v,d);
   o.visible=true;o.position.copy(iso(v,d,x,.026));o.rotation.set(steep(v,d),PI-v.bearing(d)-steer*.094,-rot,'YXZ');
   steering.rotation.y=-steer*.318;helmet.visible=visor;return o
 }
 function appearance(i,d,x,variant,steer,t,person=true,visor=true){
   const sl=cars[i],o=vehicle(sl,d,x,variant,steer,visor),who=partnerModels[i];
   if(!person){who.root.visible=false;return}
   const b=who.root;b.visible=true;b.position.set(0,-.046,-.157).applyQuaternion(o.quaternion).add(o.position);
   b.quaternion.copy(o.quaternion);who.pose(t,0,false,'滑车',-.026);who.rowWith(sl.steering,.246);
   const bone=who.bones[3];bone.getWorldPosition(sl.helmet.position);sl.helmet.position.y+=.102;
   o.worldToLocal(sl.helmet.position)
 }
 // The player can pick the branch before starting, or switch at speed.
 // A fading line from the best run is re-sampled by elapsed time, not by frame count.
 const atStart={x:-166.14,y:44,z:-57.127,yaw:.129,pitch:-.091};
 const atEnd={x:-169.467,y:4,z:-11.094,yaw:.954,pitch:-.143};
 const fmt=t=>t.toFixed(2)+' 秒';
 function choose(){
   const book=Trips.book.race;
   const opt=labels.map((l,j)=>[l+'　·　'+Math.round(runs[j].len)+' 米',book[j]?'纪录 '+fmt(book[j].time)+' · 和自己的淡蓝色纪录车竞速':j?'穿过灯带隧道，留意暗弯':'海景弯道，从岩洞上方飞驰',()=>start(j),!j]);
   if(Trips.canJoin()&&Trips.peer().kind==='race')opt.unshift(['和同伴发车','同线比用时，分线比谁能一起冲过终点。',Trips.join,true]);
   opt.push(['慢速观景','自由驾驶，关闭计时。分岔前按 Q 可换线。',()=>start(0,null,true)]);
   Trips.pick('林间重力滑车','A / D 转向，W 俯身加速，空格或 S 刹车。压过薄荷色路标可以提速。',opt)
 }
 function start(index=0,peer=null,relax=false){
   const slot=state.seat||0;
   const s={kind:'race',title:'林间重力滑车',exit:atStart,token:peer?.id,index,relax,pad:true,start:peer?.start??Trips.clock()+2.702,d:0,v:0,x:slot?.576:-.576,steer:0,brake:0,elapsed:0,done:false,view:0,boost:0,hits:0,wipes:0,trace:[],md:0,stage:0,off:0,stall:0};
   let trajectory=[],best=null;
   function assign(){
    trajectory=lanes(runs[s.index]);best=Trips.book.race[s.index];
   }
   assign();
   function branch(){
    if(s.d>=runs[s.index].fork){toast('已进入'+labels[s.index]);return}
    s.index=1-s.index;assign();chime();toast('下一岔口 · '+labels[s.index])
   }
   function check(){
    if(s.done)return;
    const v=runs[s.index];
    s.d=s.d>v.join+28?v.join+27:s.d>v.join+1?v.join:s.d>v.fork+2?v.fork:0;
    s.stage=trajectory.findIndex(([d])=>d>s.d);s.stage=max(0,s.stage);s.x=0;s.v=s.steer=s.off=s.stall=0;s.boost=0;s.wipes++;s.recall=1.12;
    toast('回到检查点 · 松开刹车再出发')
   }
   function results(){
    if(s.done)return;
    s.v=0;s.done=true;s.finishAt=Trips.clock();s.x=slot?.556:-.556;s.steer=0;s.exit=atEnd;
    if(!s.relax&&(!best||s.elapsed<best.time)){
      Trips.book.race[s.index]={time:s.elapsed,trace:s.trace};Trips.store();s.record=true
    }
    Trips.finish('race',s.record?'新的个人纪录':'顺利冲线');
    Trips.panel([['KeyQ','再来一局',()=>{Trips.leave(true);Trips.arrive('race');choose()}],['KeyR','成绩照片',()=>{Trips.snapshot(labels[s.index]+' · '+(s.relax?'观景':fmt(s.elapsed)))}],['KeyE','回站台',()=>Trips.leave(true),'main']]);
   }
   s.buttons=[['KeyQ',()=>s.d<runs[s.index].fork?'换线 · '+labels[1-s.index]:'检查点',()=>s.d<runs[s.index].fork?branch():check()],['KeyC',()=>s.view?'追车视角':'驾驶视角',()=>s.view=1-s.view],['Space','按住刹车',null,'hold'],['KeyW','加速',null,'hold']];
   s.enter=()=>{s.md=clamp(s.start-Trips.clock(),0,3);s.tick(0,{h:0,v:0})};
   s.tick=(dt,j)=>{
     let v=runs[s.index],partner=Trips.together(s);
     if(s.done){
       let text=s.relax?'一路顺风':fmt(s.elapsed)+(s.record?'　个人新纪录':'');
       let info=labels[s.index]+'　·　提速 '+s.hits+' 次　·　检查点重来 '+s.wipes+' 次';
       if(partner){
         if(!partner.done)info='同伴仍在途中 · '+labels[partner.index]+' '+Math.round(100*partner.d/runs[partner.index].len)+'%';
         else if(partner.index===s.index)info=abs(s.elapsed-partner.time)<.05?'不分胜负':(s.elapsed<partner.time?'领先 ':'落后 ')+fmt(abs(s.elapsed-partner.time));
         else{const arrivalGap=abs(s.finishAt-(partner.last??s.finishAt));info='分线会合 · 相差 '+fmt(arrivalGap)+(arrivalGap<=1.25?'　同步冲线成功':'　目标在 1.25 秒内')}
       }
       Trips.status('完赛　'+text,info,1);return
     }
     let now=Trips.clock();s.md=clamp(s.start-now,0,3);
     if(s.md>0){Trips.status(labels[s.index]+'　'+Math.ceil(s.md),touchMode?'左手摇杆转向 · 右侧加速和刹车':'A / D 转向 · W 加速 · 空格刹车 · Q 选线',1-s.md/3)}
     else{
      s.elapsed+=dt;s.recall=max(0,(s.recall||0)-dt);
      s.brake=keys.has('Space')?1:max(0,-j.v);s.steer+=(j.h-s.steer)*(1-Math.exp(-dt*7.748));
      const curve=curvature(v,s.d);
      s.boost=max(0,s.boost-dt);
      const gravity=1.576+min(.395,steep(v,s.d))*6.27;
      const drag=.068+.219*abs(curve)+.08*abs(s.steer);
      s.v=clamp(s.v+(gravity+max(0,j.v)*2.193+(s.boost?4.13:0)-drag*s.v**2-s.brake*10.57)*dt,0,s.relax?4.05:10.9);
      let slide=s.steer*min(3.96,.93+s.v*.43)-curve*s.v*s.v*.216;
      let pairedLine=partner&&runs[partner.index];
      let laneGap=pairedLine?abs((s.d<v.fork? s.d:v.len-s.d)-(s.d<v.fork?partner.d:pairedLine.len-partner.d)):100;
      let nearCar=pairedLine&&(s.index===partner.index||s.d<v.fork+.185||s.d>v.join-.185);
      let sideBySide=nearCar?1.-S(1.687,5.56,laneGap):0;
      let lane=(slot?1:-1)*.556;
      let xf=s.x+(slide-.677*(s.x-sideBySide*lane))*dt;
      if(sideBySide>.971&&abs(partner.x-s.x)<1.064)xf=L(xf,slot?max(xf,.492):min(xf,-.492),1.-Math.exp(-dt*10.77));
      if(abs(xf)>1.382){
       s.v=max(0,s.v-dt*(3.971+2*s.v));s.off+=dt;
       if(s.off>1.36&&abs(s.steer)>.737&&!s.relax){check();xf=s.x}
      }else s.off=0;
      s.x=L(clamp(xf,-1.382,1.382),lane,clamp(S(v.len-5.739,v.len-.384,s.d)*dt*11.73,0,1));s.d=min(v.len,s.d+dt*s.v*clamp(1+curve*s.x,.76,1.24));
      while(s.stage<trajectory.length&&s.d>=trajectory[s.stage][0]+.37){
       const [d,x]=trajectory[s.stage++];if(abs(s.x-x)<.595){
        s.boost=1.365;s.hits++;chime()
       }
      }
      if(s.trace.length<3600&&(s.trace.length===0||s.elapsed>=s.trace.length*.108))s.trace.push([+s.d.toFixed(2),+s.x.toFixed(2)]);
      let progress=s.d/v.len,txt=labels[s.index]+'　'+Math.round(s.v*3.6)+' km/h'+(s.relax?'':'　'+fmt(s.elapsed));
      const lateCurvature=curvature(v,s.d+6.33);
      let detail=s.off>.08?'松开方向键，回到路中':s.recall?'检查点重新出发':s.boost?'加速带　× '+s.hits:s.d<v.fork?'分岔前按 Q 换线 · 薄荷色箭头可提速':abs(lateCurvature)>.144?(lateCurvature>0?'右':'左')+'急弯 · 提前点刹':'A / D 转向　·　靠弯内侧能更快';
      if(partner&&s.d>=v.fork&&s.off===0&&!s.boost){
        let delta=Math.round((s.d/v.len-partner.d/(runs[partner.index]||sea).len)*100);
        detail=partner.done?'同伴已到终点，冲刺！':(partner.index===s.index?'同线竞速':'分线会合')+'　'+(delta>0?'领先 ':'落后 ')+abs(delta)+'%'
      }
      Trips.status(txt,detail,progress);
      if(s.d>=v.len-.035)results()
     }
     let pos=iso(v,s.d,s.x);P.x=pos.x;P.y=pos.y;P.z=pos.z;P.yaw=v.bearing(s.d);P.pitch=-.151
   };
   s.lens=()=>{
      const v=runs[s.index],d=s.d,x=s.x;
      const lean=clamp(curvature(v,d)*.243,-.069,.069);
      let aim=iso(v,min(v.len,d+3.161),.413*x,.731);
      if(d>v.len-3.16)aim.addScaledVector(new V(sin(P.yaw),0,-cos(P.yaw)),d+3.161-v.len);
      let camP=iso(v,max(0,d-2.965),x*.716,1.982);
      if(d<2.965){camP.addScaledVector(new V(sin(P.yaw),0,-cos(P.yaw)),d-2.965);camP.x=max(-168.437,camP.x)}
      if(s.view&&!s.done){
       camP=iso(v,d+.245,x,1.075);
       aim.y+=.059
      }
      if(s.done){let p=v.at(v.len);camP=p.clone().add(new V(1.708,1.311,2.336));aim=v.sample(d,Trips.together(s)?0:x,.694)}
      if(s.pan||s.tilt){
       let delta=aim.clone().sub(camP);delta.applyAxisAngle(Y,-s.pan);delta.y+=s.tilt*delta.length();aim.copy(camP).add(delta)
      }
      Trips.gaze(camP,aim,s.done?45:s.view?72:61+min(6,s.v*.69),lean)
   };
   s.cast=(t,dt)=>{
     appearance(slot,s.d,s.x,s.index,s.steer,t,!s.view||s.done,!s.view||s.done);
     let p=Trips.together(s);ghost.o.visible=false;
     if(!s.relax&&!s.done&&best?.trace?.length>0&&!p){
      let at=s.elapsed/.108,i=Math.floor(at),a=best.trace[i],b=best.trace[i+1];
      if(a&&b&&abs(a[0]-s.d)>.951)vehicle(ghost,L(a[0],b[0],at-i),L(a[1],b[1],at-i),s.index,0,false)
     }
   };
   s.net=()=>({index:s.index,d:s.d,x:s.x,start:s.start,time:s.elapsed,last:s.finishAt,angle:s.steer,done:+s.done,mode:+s.relax});
   s.free=()=>{ghost.o.visible=false;cars[slot].o.visible=false;partnerModels[slot].root.visible=false};
   Trips.begin(s);return s
 }
 Trips.handlers.push((t,dt)=>{
   const p=Trips.peer(),i=1-state.seat;
   if(p?.kind==='race'&&runs[p.index]&&Number.isFinite(p.d)&&!Trips.active?.draw){
    let own=Trips.active,v=runs[p.index],x=clamp(p.x||0,-1.382,1.382);
    if(own?.kind==='race'&&own.index===p.index&&abs(own.d-p.d)<.971&&abs(own.x-x)<.841){
      const high=i>0;
      x=clamp(own.x+(high?.929:-.929),-1.382,1.382);
      if(abs(own.x-x)<.85)x=clamp(own.x+(high?-.938:.938),-1.382,1.382)
    }
    appearance(i,clamp(p.d,0,v.len),x,p.index,p.angle||0,t)
   }else cars[i].o.visible=false
 });
 Trips.point('race','林间重力滑车',atStart.x,atStart.y,atStart.z,atStart.yaw,atStart.pitch);
 Trips.shortcuts.race=choose;Trips.receivers.race=p=>{Trips.arrive('race');start(p.index===1?1:0,p,!!p.mode)};
 R8.action(-166,44,-58.623,2.94,'选择滑车路线',choose,()=>abs(P.y-44)<1.36,.43);
 return {start,choose,hub,lanes,iso,cars,ghost,labels,atStart,atEnd}
})();

