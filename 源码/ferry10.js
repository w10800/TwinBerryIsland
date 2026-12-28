// Eleven outer islands. The new launches run from two separate basins.
// Metres, negative Z north. The saved berths face the open channel.
const Ferry10=(()=>{
 const {group,model}=R8,root=group('海岛快艇 · 双线栈桥');
 const NORTH=0,SOUTH=12,mix=(a,b,t)=>a+(b-a)*t;
 const docks=[],routeMemo=new Map();
 function terminal(n,id,name,x,z,sign,road){
   return {n,id,name,landing:{x,y:.62,z},berth:{x,z:z+sign*7},
      approach:{x,z:z+sign*29},yaw:sign<0?PI:0,road,sign}
 }
 docks[0]=terminal(0,'ferryNorth10','中央港 · 北湾艇埠',-42,-579,-1,-543);
 docks[12]=terminal(12,'ferrySouth10','贝帆海滩 · 南岸艇埠',466,81,1,42);
 for(let n=1;n<=11;n++){
    const q=n<=8?Islets10.byIndex[n]:Outlying10.byIndex[n];if(!q)continue;
    docks[n]={n,id:q.id,name:q.name,story:q.story,landing:q.landing,berth:q.berth,approach:q.approach,yaw:q.yaw}
 }
 const north=[1,2,11],south=[8,5,10,4,3,9,6,7];
 const home=n=>north.includes(n)?NORTH:SOUTH;
 // Hand-surveyed fairways leave the catamaran triangle west of the
 // mainland pier, and west of the whale observation area.
 const channel=[[-68,-648],[-108,-731],[-116,-814],[-111,-876],[-103,-927],
    [-115,-998],[-121,-1073],[-137,-1155],[-141,-1204]];
 const shoal=[[471,109],[493,115],[515,117],[534,135],[534,162],[512,190],[488,215]];
 const outer=[...shoal,[471,259],[471,306],[466,349]];
 const west=[...outer,[376,395],[122,415],[-174,428]];
 const coastWest=[...west,[-483,433],[-789,405],[-935,341],[-972,246]];
 const east=[...outer,[545,383],[861,401],[1154,398]];
 const lanes={
   1:[...channel,[-108,-1252],[-28,-1263],[67,-1275],[101,-1304]],
   2:[...channel,[-116,-1246],[-71,-1257],[-48,-1269]],
   11:[...channel,[-181,-1284],[-198,-1424],[-171,-1587],[-76,-1772],[-44,-2038]],
   3:[...east,[1405,387],[1494,301],[1504,142],[1498,6],[1536,-92],[1581,-144],[1593,-166],[1598,-209],[1596,-241]],
   4:[...east,[1241,376],[1266,349]],
   5:[...shoal,[479,234],[486,239]],
   6:[...coastWest,[-955,169],[-895,112],[-827,95]],
   7:[...coastWest,[-1036,178],[-1091,133]],
   8:[...outer,[411,373],[318,346],[265,289],[244,181],[197,125],[145,119]],
   9:[...west,[-360,445],[-430,481]],
   10:[...outer,[477,414],[512,478],[530,515]]
 };
 function makeRoute(n){
    const a=docks[home(n)],b=docks[n];
    const path=[a.berth,a.n===SOUTH?{x:466,z:101}:a.approach,...lanes[n].map(([x,z])=>({x,z})),b.approach,b.berth];
    const c=new T.CatmullRomCurve3(path.map(p=>new V(p.x,0,p.z)),false,'centripetal');
    c.arcLengthDivisions=650;c.updateArcLengths();
    const length=c.getLength();
    const at=d=>c.getPointAt(clamp(d/length,0,1));
    function yaw(d,r=1.64){
       const p=at(d+r),q=at(d-r);
       return Math.atan2(p.x-q.x,q.z-p.z)
    }
    const total=Math.ceil(length/2.25),step=length/total;
    const t=new Float32Array(total+1),speed=new Float32Array(total+1),bank=new Float32Array(total+1);
    for(let j=0;j<=total;j++){
       const d=j*step,p=at(d),a=yaw(d-5),b=yaw(d+5);
       const curvature=Math.atan2(sin(b-a),cos(b-a))/10;
       const limit=hypot(p.x-1593,p.z+165)<60?12:37.5;
       speed[j]=min(limit,max(4.7,sqrt(4.29/max(.0001,abs(curvature)))));
       bank[j]=curvature
    }
    speed[total]=speed[0]=0;
    for(let j=total-1;j>0;j--)speed[j]=min(speed[j],sqrt(speed[j+1]**2+step*8.16));
    for(let j=1;j<=total;j++){
      speed[j]=min(speed[j],sqrt(speed[j-1]**2+step*8.16));
      t[j]=t[j-1]+2*step/(speed[j]+speed[j-1])
    }
    function pose(seconds,reverse=false,time=seconds){
       const elapsed=clamp(reverse?t[total]-seconds:seconds,0,t[total]);
       let i=0,k=total;
       while(i+1<k){const j=(i+k)>>1;if(t[j]<=elapsed)i=j;else k=j}
       const u=(elapsed-t[i])/(t[k]-t[i]),s=mix(speed[i],speed[k],u);
       const d=i*step+(speed[i]+s)*.5*(elapsed-t[i]);
       const p=at(d),heading=yaw(d)+(reverse?PI:0);
       const drift=mix(bank[i],bank[k],u)*(reverse?-1:1);
       const wave=1.691*time+.013*p.x+.009*p.z;
       const roll=clamp(-.047*s*s*drift,-.182,.182)+.021*sin(wave*.69);
       const heave=.042*sin(wave)+.027*sin(wave*1.72);
       return {x:p.x,z:p.z,y:heave,yaw:heading,roll,tilt:.016*cos(wave)-.043*min(1,s/19),speed:s,d,reverse,remaining:reverse?d:length-d}
    }
    return {a:a.n,b:b.n,length,duration:t[total],at,yaw,pose}
 }
 function route(n){
   if(!docks[n]||!lanes[n])return null;
   if(!routeMemo.has(n))routeMemo.set(n,makeRoute(n));
   return routeMemo.get(n)
 }


 const white=0xe8f0f1,teal=0x108986,hullBlue=0x13445d,gold=0xd6a160,orange=0xe97238,
  alloy=0x879ca6,rubber=0x132832,pearl=0xe8dbc2,deck=0xb38b61;
 const {plain,brushed,ipe,luminous,shadedGlass}=R8;
 const paint=R8.phong('快艇 · 海蓝清漆',0xffffff,81,0x8ba9b6,{vertexColors:true});
 const parked=[];
 function launch(){
    const shell=group('乘风号 · 离岛快艇',root),m=model(shell,false);
    transom10(m,true);
    const shape=(s,u,v,h)=>{
       const flare=1-.946*pow(u,3.78);
       return [s*v*flare*(.949+.055*sin(PI*u)),h+.386*pow(u,4.663),6.577*u-3.083]
    };
    for(let s of [-1,1]){
       const seams=[[.012,-.49],[.86,-.181],[1.084,.028],[1.126,.196],[1.142,.274],[1.174,.352],[1.18,.613],[1.182,.669],[1.166,.706]];
       const colors=[0,rubber,hullBlue,teal,white,gold,white,rubber,white];
       for(let j=0;j<21;j++){
          let u=j/21,v=(j+1)/21;
          for(let k=1;k<seams.length;k++){
            const a=seams[k-1],b=seams[k];
            m.face(shape(s,u,...a),shape(s,v,...a),shape(s,v,...b),shape(s,u,...b),colors[k],paint)
          }
          m.face(shape(s,u,1.166,.706),shape(s,v,1.166,.706),shape(s,v,1.027,.704),shape(s,u,1.027,.704),pearl);
          m.face(shape(s,u,1.027,.704),shape(s,v,1.027,.704),shape(s,v,1.004,.371),shape(s,u,1.004,.371),white);
          if(u>.588)m.face(shape(s,u,1.036,.698),shape(s,v,1.036,.698),shape(0,v,0,.698),shape(0,u,0,.698),deck,ipe)
       }
       m.face([0,-.39,-3.084],[s*.972,-.137,-3.084],[s*1.113,.667,-3.084],[0,.667,-3.084],white);
       m.panel(s*.496,.37,-3.343,.451,.817,.605,hullBlue,paint,.099);
       m.panel(s*.496,.455,-3.35,.459,.091,.618,teal,paint);
       m.panel(s*.496,.317,-3.658,.254,.044,.024,white);
       m.panel(s*.791,.598,-1.867,.386,.422,1.487,pearl,plain,.047);
       m.panel(s*.971,.931,-1.851,.091,.641,1.562,teal,paint,.039);
       for(let j of [-1,1]){
         const p=[s*1.012,.651,-.77+1.126*j],q=[s*.921,2.314,-.919+j*.988];
         m.pole(p,q,.0347,alloy,brushed,8)
       }
       const at=(u,h)=>shape(s,u,1.144,h);
       m.pipe([at(.59,.727),at(.63,1.029),at(.79,1.044),at(.93,1.055),at(.985,.78)],.027,alloy,brushed,6,16);
       for(let u of [.657,.814,.91])m.pole(at(u,.694),at(u,1.045),.021,alloy,brushed,6);
       m.pole([s*.793,1.209,.775],[s*.709,1.883,.44],.031,alloy,brushed,8);
       m.panel(s*.788,2.404,-.121,.09,.056,.129,s>0?0xf14827:0x50dda1,luminous)
    }
    m.panel(0,.313,-1.012,2.12,.127,4.026,deck,ipe);
    for(let i=-8;i<=8;i++)m.panel(i*.118,.381,-1.01,.007,.01,3.963,0x76563e);
    m.panel(0,.8,.576,1.584,.839,.508,white,paint);
    m.panel(0,1.212,.534,1.611,.108,.546,hullBlue,paint);
    m.panel(0,1.581,.6,1.447,.72,.033,0x85bfd1,shadedGlass,0,[-.45,0,0]);
    m.pole([-.71,1.884,.437],[.71,1.884,.437],.021,alloy,brushed,8);
    m.hoop(-.325,1.074,.223,.166,.019,rubber,plain,'z',14);
    m.panel(.261,1.121,.301,.411,.163,.044,rubber);
    m.panel(.261,1.123,.274,.373,.136,.018,0x439d96,luminous);
    for(let x of [-.452,.421])m.panel(x,.724,-.724,.556,.168,.446,pearl,plain,.069);
    m.panel(0,2.339,-.918,1.986,.09,2.286,teal,paint,.032);
    m.panel(0,2.286,-.918,1.912,.043,2.204,white);
    m.panel(0,2.256,-.571,.454,.023,.11,0xffecbe,luminous);
    m.hoop(0,.967,-2.787,.298,.06,orange,plain,'z',18);
    m.pole([-.716,.683,-2.777],[.716,.683,-2.777],.029,alloy,brushed);
    m.end();return shell
 }
 const vessel=launch(),wake=vesselWash10(root,vessel,true);vessel.visible=false;
 function landingDock(d){
   const {x,z}=d.landing,f=d.sign,l=abs(d.road-z),dock=group(d.name,root,x,0,z,f>0?0:PI);
   const m=model(dock),slab=(u,v,y,w,h,k,tone)=>{
      m.panel(u,y-.082,v,w,.164,h,tone,ipe);
      R8.floor(x+u*f,z+v*f,w,h,y,.178)
   };
   const post=(u,v,y,r=.083,h=1.314)=>{
      m.disc(u,y+h*.5,v,r,h,alloy,brushed,9);
      m.disc(u,y+h,v,r*1.12,.068,0xffe4a0,luminous,8);
      bodyAt(x+u*f,z+v*f,2*r,2*r,y-.012,y+h+.046,'pier')
   };
   const edge=6.34,run=l-edge;
   slab(0,0,.62,9.84,5.04,0,deck);
   slab(0,-l+run*.5,1.688,3.664,run,0,0xc2a17c);
   for(let j=0;j<6;j++)slab(0,-edge+.319+j*.637,1.51-j*.178,3.552,.642,0,j%2?deck:0xc6a77c);
   for(let s of [-1,1]){
      for(let j=0,n=Math.ceil(run/4.263);j<=n;j++)post(1.741*s,-l+.19+(run-.32)*j/n,1.684,.062,.964);
      for(let dy of [.37,.946])m.pole([s*1.747,1.68+dy,-l+.19],[s*1.747,1.68+dy,-edge-.13],.029,alloy,brushed,7);
      bodyAt(x+s*1.75,z-f*(l-run*.5),.079,run,1.57,2.641,'rail');
      for(let v of [-1.94,1.94]){
         m.disc(s*4.393,.069,v,.169,1.79,rubber,plain,10);post(s*4.393,v,.635,.124,.39)
      }
      m.panel(s*3.986,.987,-.67,.465,.723,1.875,white,paint);
      m.panel(s*3.986,1.36,-.669,.468,.049,1.891,teal,paint);
      bodyAt(x+f*s*3.986,z-f*.67,.467,1.88,.596,1.41,'seat')
   }
   for(let u of [-1.63,1.63])post(u,-l+1.05,1.689,.072,3.049);
   m.panel(0,4.434,-l+1.051,3.58,.654,.154,hullBlue,paint);
   m.end();
   R8.plaque(dock,0,4.426,-l+.957,d.n===0?'北湾快艇':'南岸快艇',d.n===0?'NORTH   /   03':'SOUTH   /   08',3.32,PI,{bg:'#153b50'});
   R8.visibility(dock,x,1,z,446);
   Trips.point(d.id,d.name,x,.62,z,d.yaw+PI,-.093,'选择离岛，乘快艇出海，也可与同伴同船。',4.1);
   Trips.shortcuts[d.id]=()=>choose(d.n)
 }


 let active=null,shown=null;
 const dormant=new Set(),point=(boat,x,y,z)=>new V(x,y,z).applyQuaternion(boat.quaternion).add(boat.position);
 function rider(seat){return point(vessel,seat?.421:-.452,.343,-.716)}
 function display(p,time){
    shown=p;vessel.visible=!!p;
    if(!p){wake(null,time);return}
    vessel.position.set(p.x,p.y,p.z);vessel.rotation.set(p.tilt,PI-p.yaw,p.roll,'YXZ');
    wake(p,time,p.remaining)
 }
 function seated(i,t,visible){
    const person=partnerModels[i],at=rider(i);
    person.root.visible=visible&&cam.position.distanceToSquared(at)>.51;
    if(!person.root.visible)return;
    person.root.position.copy(at);
    person.root.rotation.copy(vessel.rotation);
    person.pose(t,0,false,'休息',-.027);
    for(let j of [7,13]){
       person.bones[j].rotation.x=-1.34;
       person.bones[j+1].rotation.x=1.35
    }
 }
 const berthPoint=(d)=>{
    const direction=d.yaw+PI;
    return {x:d.berth.x,z:d.berth.z,yaw:direction}
 };
 const seatKey=()=>state.seat?1:0;
 function exitPoint(n){
   const d=docks[n],step=state.joined?(seatKey()?1:-1)*.836:0;
   const p={x:d.landing.x+step*cos(d.yaw),y:d.landing.y,z:d.landing.z+step*sin(d.yaw),
     yaw:d.yaw,pitch:-.062};
   if(typeof blocked==='function'&&blocked(p.x,p.z,p.y)){
      p.x=d.landing.x;p.z=d.landing.z
   }
   return p
 }
 function basin(n){return n===NORTH||n===SOUTH?n:home(n)}
 const picks=n=>basin(n)===NORTH?north:south;
 const available=(from,to)=>!!docks[from]&&!!docks[to]&&from!==to&&basin(from)===basin(to);
 function choose(from){
    const d=docks[from];if(!d)return false;
    const core=basin(from),name=docks[core].name;
    const items=[];
    if(from!==core)items.push([name,'返回主岛 · 约 '+Math.ceil(route(from).duration)+' 秒',()=>sail(from,core),true]);
    for(const n of picks(from))if(n!==from&&docks[n]){
       const desc=from===core?(docks[n].story||'外岛游览')+' · 约 '+Math.ceil(route(n).duration)+' 秒':'经'+name+'换船';
       items.push([docks[n].name,desc,()=>sail(from,n)])
    }
    Trips.pick(d.name,'岛际公共接驳 · 可加速、拍照或提前靠岸。换船时会在主岛码头停留。',items);
    return true
 }
 function plan(from,to){
    if(!available(from,to))return null;
    const hub=basin(from);
    return from===hub||to===hub?[from,to]:[from,hub,to]
 }
 function tripInfo(way,leg){
    const from=way[leg],to=way[leg+1];
    const r=route(from===basin(from)?to:from);
    return {from,to,route:r,reverse:from===r.b}
 }
 function remoteOK(p){
    return p?.kind==='isletFerry10'&&Number.isInteger(p.from)&&Number.isInteger(p.to)&&
       available(p.from,p.to)&&Number.isFinite(p.age)&&!p.done
 }
 function sail(from,to,peer=null){
   const itinerary=plan(from,to);
   if(!itinerary||active)return false;
   const leg=peer&&peer.leg===1&&itinerary.length>2?1:0;
   const s={kind:'isletFerry10',title:'乘风号 · '+docks[to].name,token:peer?.id,
      age:peer?max(0,peer.age):0,leg,view:0,rate:1,follow:!!peer,done:false,pan:0,tilt:0,
      endMessage:'已回到较近的快艇码头。'};
   active=s;
   let seat=seatKey(),p,travel=tripInfo(itinerary,leg);
   function setLeg(n){
     s.leg=n;travel=tripInfo(itinerary,n);s.age=0;optics.reset();
     dormant.clear();dormant.add(travel.from);dormant.add(travel.to)
   }
   s.exit=()=>exitPoint(s.age>travel.route.duration*.5?travel.to:travel.from);
   function land(){
     if(Trips.active!==s||s.done)return;
     s.done=true;const dest=travel.to;
     Trips.leave(true,exitPoint(dest));chime();toast('已靠岸 · '+docks[dest].name+'　沿栈桥上岸，按 E 可再选岛。',2.93)
   }
   function onward(){
      if(s.leg+2>=itinerary.length)return land();
      s.follow=false;setLeg(s.leg+1);
      toast('回到主岛，换乘前往'+docks[to].name+'的快艇。')
   }
   function tick(dt,j){
      s.pan=clamp(s.pan+j.h*dt*1.286,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-.781,.688);
      s.age+=dt*s.rate;
      if(s.follow){
         const q=Trips.together(s);
         if(remoteOK(q)){
           if(q.leg===1&&s.leg===0&&itinerary.length===3)setLeg(1);
           if(abs(q.age-s.age)>.543)s.age=q.age;
           s.rate=[1,2,4].includes(q.rate)?q.rate:1
         }else s.follow=false
      }
      const r=travel.route;
      if(s.age>r.duration+.927){onward();return}
      p=r.pose(s.age,travel.reverse,state.time);
      display(p,state.time);
      const here=rider(seat);
      P.x=here.x;P.y=here.y;P.z=here.z;P.yaw=p.yaw;P.pitch=-.093;
      state.speed=p.speed;
      const distance=travel.reverse?p.d:r.length-p.d;
      const place=travel.to===to?'航向 '+docks[to].name:'换乘 · '+docks[travel.to].name;
      const hint=['船首观景','外景跟随','舵位视角'][s.view]+'　·　'+Math.round(p.speed*3.6)+' km/h　·　拖动环顾';
      Trips.status(place+'　'+Math.max(0,Math.round(distance))+' m',hint,
         (s.leg+clamp(s.age/r.duration,0,1))/(itinerary.length-1))
   }
   s.buttons=[
      ['KeyC',()=>['看外景','看舵位','回船首'][s.view],()=>{s.view=(s.view+1)%3;s.pan=s.tilt=0;optics.reset()}],
      ['KeyF',()=>s.rate+'× 调速',()=>{s.follow=false;s.rate=s.rate===1?2:s.rate===2?4:1}],
      ['Space','拍照',()=>Trips.snapshot('乘风号 · '+docks[travel.to].name)],
      ['KeyE',()=>travel.to===to?'直接靠岸':'提前换船',onward,'main']
   ];
   s.enter=()=>{dormant.add(travel.from);dormant.add(travel.to);tick(0,{h:0,v:0})};
   s.tick=tick;
   s.lens=()=>{
      if(!p)return;
      if(s.view===1){
         const a=p.yaw+s.pan+.446,d=clamp(10.791*innerHeight/innerWidth,10.993,17.813);
         const underBridge=p.x>1532&&p.x<1650&&abs(p.z+165)<35;
         const y=clamp(4.678+s.tilt*6.941,1.349,underBridge?5.19:10.481);
         const eye=new V(p.x-d*sin(a),y,p.z+d*cos(a));
         Trips.gaze(eye,new V(p.x,.993,p.z),56);
      }else{
         const front=s.view===0,eye=point(vessel,front?0:seat?.421:-.452,front?1.532:1.797,front?1.449:-.453);
         Trips.camera(eye.x,eye.y,eye.z,p.yaw+s.pan,clamp(-.101+s.tilt-.46*p.tilt,-1.19,.83),front?68:73,-.53*p.roll)
      }
   };
   s.cast=t=>{seated(seat,t,s.view!==2);if(Trips.together(s))seated(1-seat,t,true)};
   s.net=()=>({from,to,age:s.age,leg:s.leg,rate:s.rate,done:+s.done});
   s.free=()=>{active=null;dormant.clear();display(null,state.time);state.speed=0};
   return Trips.begin(s)
 }
 const sameBoat=(p,x,z,r)=>{
   if(!p||abs(p.x-x)>4.36+r||abs(p.z-z)>4.36+r)return false;
   let dx=x-p.x,dz=z-p.z,c=cos(p.yaw),s=sin(p.yaw);
   return abs(dx*c+dz*s)<1.224+r&&abs(dx*s-dz*c)<3.702+r
 };
 function contact(x,z,y,r=.266,h=1.822){
    if(y>2.804||y+h<-.76)return false;
    return sameBoat(shown,x,z,r)||parked.some(q=>!dormant.has(q.n)&&sameBoat(q.p,x,z,r))
 }
 const ceiling=(x,z)=>contact(x,z,0,3.84)?4.026:0;
 const initial=frame.clone();setFrame();
 for(let d of docks){
    if(!d)continue;
    if(d.sign)landingDock(d);
    const p=berthPoint(d),ship=vessel.clone(true);
    ship.name='候船 · '+d.name;ship.position.set(p.x,0,p.z);ship.rotation.y=PI-p.yaw;
    root.add(ship);parked.push({p,n:d.n,ship});
    R8.action(d.landing.x,d.landing.y,d.landing.z,3.427,'选岛乘快艇 · '+d.name,()=>choose(d.n),
        ()=>abs(P.y-d.landing.y)<.631,.873)
 }
 frame.copy(initial);
 Trips.receivers.isletFerry10=p=>remoteOK(p)&&sail(p.from,p.to,p);
 Trips.handlers.push(t=>{
    if(!active){
      const remote=Trips.peer();
      if(remoteOK(remote)){
         const journey=plan(remote.from,remote.to);
         const info=tripInfo(journey,remote.leg===1&&journey.length===3?1:0);
         const p=info.route.pose(remote.age,info.reverse,t);
         dormant.clear();dormant.add(info.from);dormant.add(info.to);
         if(hypot(cam.position.x-p.x,cam.position.z-p.z)<189){
           display(p,t);seated(1-seatKey(),t,true)
         }else if(shown)display(null,t)
      }else if(shown||dormant.size){dormant.clear();display(null,t)}
    }
    for(const {p,ship,n}of parked){
       ship.visible=!dormant.has(n)&&hypot(cam.position.x-p.x,cam.position.z-p.z)<181;
       if(!ship.visible)continue;
       ship.position.y=.058*sin(1.142*t+n*2.3);
       ship.rotation.set(.013*sin(t*.962+n),PI-p.yaw,.019*cos(t*1.337+n*3.21),'YXZ')
    }
 });
 return {root,docks,north,south,route,choose,sail,plan,contact,ceiling,get active(){return active}}
})();
partial9.ferries=Ferry10;
