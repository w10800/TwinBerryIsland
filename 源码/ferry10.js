// Eleven outer islands. The new launches run from two separate basins.
// Metres, negative Z north. The saved berths face the open channel.
const Ferry10=(()=>{
 const {group,model}=R8,root=group('海岛快艇 · 双线栈桥');
 const NORTH=0,SOUTH=12,mix=(a,b,t)=>a+(b-a)*t;
 const docks=[],routeMemo=new Map();
 function terminal(n,id,name,x,z,sign,road){
   return {n,id,name,landing:{x,y:.62,z},berth:{x,z:z+sign*7},
      approach:{x,z:z+sign*29},yaw:sign<0?PI:0,road,sign,piles:[]}
 }
 docks[0]=terminal(0,'ferryNorth10','中央港 · 北湾艇埠',-42,-579,-1,-543);
 docks[12]=terminal(12,'ferrySouth10','贝帆海滩 · 南岸艇埠',466,81,1,42);
 for(let n=1;n<=11;n++){
    const q=n<=8?Islets10.byIndex[n]:Outlying10.byIndex[n];if(!q)continue;
    docks[n]={n,id:q.id,name:q.name,story:q.story,landing:q.landing,berth:q.berth,approach:q.approach,yaw:q.yaw,piles:q.piles||[]}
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
 const wetFinish=typeof pierFinish10==='function'?pierFinish10:base=>base||ipe;
 const paint=wetFinish(R8.phong('快艇 · 海蓝清漆',0xffffff,81,0x8ba9b6,{vertexColors:true}));
 const cleatX=1.059,cleatZ=-2.824;
 const shape=(s,u,v,h)=>{
    const flare=1-.946*pow(u,3.78);
    return [s*v*flare*(.949+.055*sin(PI*u)),h+.386*pow(u,4.663),6.577*u-3.083]
 };
 // One continuous bow pulpit. The rail follows the gunwale, wraps
 // around the stem, and returns into two deck sockets. The intermediate
 // feet and the welds use the same interpolated deck stations.
 function pulpit(m){
    const rail=[],steel=0xc1d2d5;
    for(const s of [-1,1]){
       const pt=(u,h)=>shape(s,u,1.096,h),run=[];
       for(const [u,h] of [[.598,.702],[.598,.934],[.607,1.042],[.624,1.077],
             [.67,1.084],[.73,1.084],[.79,1.084],[.85,1.084],[.901,1.084],[.947,1.084],[.977,1.084]]){
          const p=pt(u,h);run.push(p);
          if(h===.702||u===.67||u===.79||u===.901||u===.977){
             const base=pt(u,.7),[x,y,z]=base;
             m.disc(x,y+.012,z,.057,.027,rubber,plain,14);
             m.disc(x,y+.041,z,.041,.036,steel,brushed,12);
             if(h>.8)m.pole(base,p,.022,steel,brushed,9);
             if(h>.8)m.bulb(...p,.031,.031,.031,steel,brushed)
          }
       }
       if(s===-1)rail.push(...run,[0,1.46,3.471]);
       else rail.push(...run.reverse());
       // Twin-horn cleats lie astride the sheer, aft of the seats.
       const x=cleatX*s;
       m.panel(x,.716,cleatZ,.118,.033,.317,rubber);
       m.panel(x,.737,cleatZ,.115,.023,.311,steel,brushed);
       for(const d of [-1,1]){
          m.disc(x,.802,cleatZ+.076*d,.025,.132,steel,brushed,12);
          m.disc(x,.751,cleatZ+.132*d,.011,.012,alloy,brushed,7)
       }
       m.pipe([[x,.893,cleatZ-.181],[x,.868,cleatZ-.116],[x,.868,cleatZ+.116],[x,.893,cleatZ+.181]],.022,steel,brushed,9,12);
       for(const d of [-1,1])m.bulb(x,.893,cleatZ+.181*d,.022,.022,.022,steel,brushed)
    }
    m.pipe(rail,.028,steel,brushed,10,88)
 }

 const parked=[];
 function launch(){
    const shell=group('乘风号 · 离岛快艇',root),m=model(shell,false);
    transom10(m,true);
    pulpit(m);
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
          // The sole ends at the actual liner. A full-width box here
          // projected through the hull just ahead of the console.
          if(j<13){
             const sole=t=>{
                const p=shape(s,t,1.007,.371);p[1]=.376;return p
             };
             const side=t=>shape(s,t,1.004,.371);
             const axis=t=>[0,.376,6.577*t-3.083];
             m.face(sole(u),sole(v),axis(v),axis(u),deck,ipe);
             m.face(side(u),side(v),sole(v),sole(u),white);
             if(j===12)m.face(sole(v),axis(v),shape(0,v,0,.699),shape(s,v,1.028,.699),pearl)
          }else{
             m.face(shape(s,u,1.036,.698),shape(s,v,1.036,.698),shape(0,v,0,.698),shape(0,u,0,.698),deck,ipe);
             m.face(shape(s,u,.594,.701),shape(s,v,.594,.701),shape(s,v,.614,.701),shape(s,u,.614,.701),0x785437,ipe)
          }
       }
       m.face([0,-.39,-3.084],[s*.972,-.137,-3.084],[s*1.113,.667,-3.084],[0,.667,-3.084],white);
       m.panel(s*.496,.37,-3.343,.451,.817,.605,hullBlue,paint,.099);
       m.panel(s*.496,.455,-3.35,.459,.091,.618,teal,paint);
       m.panel(s*.496,.317,-3.658,.254,.044,.024,white);
       m.panel(s*.791,.598,-1.867,.386,.422,1.487,pearl,plain,.047);
       m.panel(s*.971,.931,-1.851,.091,.641,1.562,teal,paint,.039);
       for(let j of [-1,1]){
         const z=-.77+1.126*j,p=shape(s,(z+3.083)/6.577,1.105,.699);
         const q=[s*.921,2.314,-.919+j*.988];
         m.disc(p[0],p[1]+.018,p[2],.055,.044,alloy,brushed,12);
         m.pole(p,q,.032,alloy,brushed,10)
       }
       for(let j=1;j<seams.length;j++){
          const a=seams[j-1],b=seams[j];
          m.face(shape(s,1,...a),shape(0,1,...a),shape(0,1,...b),shape(s,1,...b),colors[j],paint)
       }

       // Coaming and anchored returns on the aft grab bar.
       m.pipe([[s*.876,.676,-2.847],[s*.868,.881,-2.842],[s*.706,.924,-2.797],[s*.329,.924,-2.797]],.024,alloy,brushed,8,15);
       m.pole([s*.876,.376,-2.847],[s*.876,.691,-2.847],.037,alloy,brushed,10);
       m.pole([s*.329,.924,-2.797],[s*.329,.679,-2.777],.022,alloy,brushed,9);
       m.pole([s*.793,1.209,.775],[s*.709,1.883,.44],.031,alloy,brushed,8);
       m.panel(s*.788,2.402,-.121,.09,.056,.129,s>0?0xf14827:0x50dda1,luminous)
    }
    for(let i=-8;i<=8;i++){
       const end=abs(i)===8?.291:.981;
       m.panel(i*.118,.378,(end-3.064)/2,.007,.005,end+3.064,0x76563e)
    }
    m.panel(0,.8,.576,1.584,.839,.508,white,paint);
    m.panel(0,1.212,.534,1.611,.108,.546,hullBlue,paint);
    m.panel(0,1.581,.6,1.447,.72,.033,0x85bfd1,shadedGlass,0,[-.45,0,0]);
    m.pole([-.71,1.884,.437],[.71,1.884,.437],.021,alloy,brushed,8);
    m.hoop(-.325,1.074,.223,.166,.019,rubber,plain,'z',28);
    m.pole([-.325,1.074,.19],[-.325,1.074,.371],.052,alloy,brushed,12);
    for(let a of [0,2.094,4.189])m.pole([-.325,1.074,.223],[-.325+.167*sin(a),1.074-.167*cos(a),.223],.011,alloy,brushed,6);
    // Mechanical log. Each parked copy keeps its pointer at zero.
    m.pole([.276,1.044,.263],[.276,1.044,.326],.132,rubber,plain,24);
    m.hoop(.276,1.044,.26,.127,.009,alloy,brushed,'z',26);
    for(let j=0;j<=16;j++){
       const a=-2.2+.275*j,at=r=>[.276-r*sin(a),1.044+r*cos(a),.259];
       m.pole(at(j%4?.101:.087),at(.112),.003,j>13?orange:pearl,luminous,6)
    }
    const hand=group('航速表 · 指针',shell,.276,1.044,.248),dial=model(hand,false);
    dial.pole([0,0,0],[0,.094,0],.005,orange,luminous,6);
    dial.pole([0,0,-.007],[0,0,.018],.014,alloy,brushed,9);
    dial.end();hand.rotation.z=-2.2;
    for(let x of [-.452,.421]){
       m.disc(x,.405,-.724,.191,.06,alloy,brushed,16);
       m.disc(x,.542,-.724,.067,.247,alloy,brushed,12);
       m.panel(x,.724,-.724,.556,.168,.446,pearl,plain,.069);
       m.panel(x,.954,-.955,.561,.482,.108,white,plain,.051,[-.12,0,0])
    }
    m.panel(0,2.339,-.918,1.986,.09,2.286,teal,paint,.032);
    m.panel(0,2.286,-.918,1.912,.043,2.204,white);
    m.panel(0,2.256,-.571,.454,.023,.11,0xffecbe,luminous);
    m.hoop(0,.967,-2.787,.298,.06,orange,plain,'z',18);
    m.pole([-.882,.683,-2.777],[.882,.683,-2.777],.029,alloy,brushed);
    for(let s of [-1,1]){
       m.pole([s*.866,.68,-2.777],[s*.876,.68,-2.847],.032,alloy,brushed,9);
       m.pole([s*.326,.914,-2.796],[s*.288,.936,-2.786],.017,pearl,plain,8)
    }
    m.end();return shell
 }
 const vessel=launch(),pointer=vessel.getObjectByName('航速表 · 指针'),wake=vesselWash10(root,vessel,true);vessel.visible=false;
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
         d.piles.push({x:x+f*s*4.393,z:z+f*v,r:.169,head:v>0});
         m.disc(s*4.393,.069,v,.169,1.79,deck,wetFinish(),16);
         m.disc(s*4.393,.939,v,.178,.082,alloy,brushed,16);
         m.disc(s*4.393,1.01,v,.169,.065,0xffe4a0,luminous,14);
         bodyAt(x+f*s*4.393,z+f*v,.338,.338,-.826,1.043,'pier')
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
    pointer.rotation.z=-2.2+4.4*clamp(p.speed/40,0,1);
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
 // One set of double-laid lines for the nearest berth. Update from
 // the *actual* parked transform, after heave, pitch and roll. Never
 // attach these to the in-service launch or to an invisible standby.
 function tieLines(){
    const sides=9,turns=40,span=38,bends=24,count=turns+span+bends+1;
    const nodes=Array.from({length:count},()=>new V()),g=new T.BufferGeometry();
    const live=()=>new T.BufferAttribute(new Float32Array(6*sides*count),3).setUsage(T.DynamicDrawUsage);
    const xyz=live(),normal=live(),index=[],rgb=[];
    for(let b=0;b<2;b++)for(let j=0;j<count;j++)for(let k=0;k<sides;k++){
       const i=(b*count+j)*sides+k,l=k===sides-1?i-sides+1:i+1;
       if(j)index.push(i-sides,l-sides,i,i,l-sides,l);
       const whipping=j>turns+1&&j<turns+5||j>=turns+span-3&&j<turns+span;
       const c=color(whipping?0x1f5461:0xf1cb89,.85+.15*cos(k*TAU/3));
       rgb.push(c.r,c.g,c.b)
    }
    g.setIndex(index);g.setAttribute('position',xyz);g.setAttribute('normal',normal);
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    const rope=R8.draw(root,g,R8.wool,'双股系泊缆 · 桩环至艉栓',true);
    rope.visible=rope.frustumCulled=false;
    const t=new V(),u=new V(),v=new V(),n=new V();
    function connect(ship,post,b){
       const s=b?1:-1,hand=ship.rotation.y,cs=cos(hand),sn=sin(hand);
       // Two full turns around the fixed post, with room below its cap.
       const top=post.tie||.807,R=post.r+.024;
       for(let j=0;j<=turns;j++){
          const a=TAU*2*j/turns,x=-s*R*cos(a),z=R*sin(a);
          nodes[j].set(post.x+x*cs+z*sn,top-.116*(1-j/turns),post.z+z*cs-x*sn)
       }
       // Two lobes of a cleat hitch. The return strand passes under
       // the horn and over the first crossing, wholly in vessel space.
       for(let j=0;j<=bends;j++){
          const a=-PI*.5-TAU*j/bends;
          nodes[turns+span+j].set(s*(cleatX+.062*sin(2*a)),.776+.05*R8.smooth(.34,.66,j/bends),cleatZ+.145*sin(a))
             .applyQuaternion(ship.quaternion).add(ship.position)
       }
       const p=nodes[turns],q=nodes[turns+span];
       // Derive sag from the spare length of a shallow parabolic line.
       // Limit the first part of the catenary at the lip of the jetty.
       const horizontal=hypot(q.x-p.x,q.z-p.z),dy=q.y-p.y;
       const reserve=.019-.5*dy*dy/horizontal;
       let sag=sqrt(max(.003,3*horizontal*reserve/8));
       const lip=post.edge/((q.x-p.x)*sn+(q.z-p.z)*cs);
       sag=min(sag,(p.y+dy*lip-.668)/(4*lip*(1-lip)));
       for(let j=1;j<span;j++){
          const f=j/span;
          nodes[turns+j].lerpVectors(p,q,f).y-=4*f*(1-f)*sag
       }
       // Parallel transport the frame through the turns. Rotate the
       // three lighter yarns with arc length, not frame time.
       let len=0;
       for(let j=0;j<count;j++){
          const a=nodes[j];
          t.subVectors(nodes[min(count-1,j+1)],nodes[max(0,j-1)]).normalize();
          if(j===0)u.set(0,1,0);else len+=a.distanceTo(nodes[j-1]);
          v.crossVectors(t,u).normalize();u.crossVectors(v,t);
          for(let k=0;k<sides;k++){
             const id=(b*count+j)*sides+k,phi=TAU*k/sides+len*5.7;
             const r=k%3?.021:.023;
             n.copy(u).multiplyScalar(cos(phi)).addScaledVector(v,sin(phi));
             xyz.setXYZ(id,a.x+r*n.x,a.y+r*n.y,a.z+r*n.z);
             normal.setXYZ(id,n.x,n.y,n.z)
          }
       }
    }
    return item=>{
       rope.visible=!!item&&item.ship.visible&&item.posts.length===2;
       if(!rope.visible)return;
       connect(item.ship,item.posts[0],0);connect(item.ship,item.posts[1],1);
       xyz.needsUpdate=normal.needsUpdate=true
    }
 }

 // Sparse curved crests only. Reconstruct the two triangles of the
 // half-metre sea grid below each ribbon. No second ocean or flat discs.
 // A small, frame-stamped vertex cache is shared by all 13 landings.
 function swash(){
    const segments=24,bands=3,cols=3;
    const limit=cols*bands*((segments+1)*max(...docks.map(d=>d?.piles.length||0))+150);
    const live=n=>new T.BufferAttribute(new Float32Array(limit*n),n).setUsage(T.DynamicDrawUsage);
    const g=new T.BufferGeometry(),xyz=live(3),rgb=live(4),norm=live(3);
    const ix=new T.BufferAttribute(new Uint16Array(limit*4),1).setUsage(T.DynamicDrawUsage);
    g.setIndex(ix);g.setAttribute('position',xyz);g.setAttribute('color',rgb);g.setAttribute('normal',norm);
    const m=R8.phong('泊位 · 碎波',0xffffff,92,0xb2dcda,{vertexColors:true,transparent:true,depthWrite:false});
    m.forceSinglePass=true;
    const mesh=R8.draw(root,g,m,'系船桩与舷侧 · 浪脊',false);
    mesh.frustumCulled=mesh.visible=false;mesh.renderOrder=2;
    mirrorExcluded.push(m);
    const tag=new Uint32Array(16384),heights=new Float32Array(tag.length);
    let stamp=0,t=0,vertices=0,indices=0;
    function grid(i,j){
       const key=(i&127)+128*(j&127);
       if(tag[key]===stamp)return heights[key];
       const x=i*.5,z=j*.5,walk=coast(x,z);
       let h=.028*sin(2.21*z+x+1.6*t)+.012*sin(3.41*x-.9*z-3.1*t)+.034*sin(1.27*x+1.32*z+1.4*t);
       if(walk<6)h=mix(.055*sin(walk*1.46+t*1.29+.32*sin(z*.56+x*.24)),h,R8.smooth(1,6,walk));
       tag[key]=stamp;
       return heights[key]=h*(1-R8.smooth(25,68,hypot(x-cam.position.x,z-cam.position.z,cam.position.y)))
    }
    function water(x,z){
       const i=Math.floor(x*2),j=Math.floor(z*2),a=2*x-i,b=2*z-j;
       const c=grid(i+1,j),d=grid(i,j+1);
       return a+b<=1?grid(i,j)*(1-a-b)+a*c+b*d:grid(i+1,j+1)*(a+b-1)+(1-b)*c+(1-a)*d
    }
    function crest(first,x,z,dx,dz,w,alpha){
       const i=vertices;
       for(let k=-1;k<=1;k++){
          const u=x+dx*w*k,v=z+dz*w*k;
          xyz.setXYZ(vertices,u,water(u,v)+(k===0?.022:.006),v);
          norm.setXYZ(vertices,.36*k*dx,k===0?1:.933,.36*k*dz);
          if(k===0)rgb.setXYZW(vertices,.65,.89,.85,alpha);
          else rgb.setXYZW(vertices,.058,.249,.293,0);
          vertices++
       }
       if(!first)for(let j=i;j<i+2;j++){
          ix.array[indices++]=j-3;ix.array[indices++]=j;ix.array[indices++]=j-2;
          ix.array[indices++]=j;ix.array[indices++]=j+1;ix.array[indices++]=j-2
       }
    }
    function pile(a){
       const dist=hypot(a.x-cam.position.x,a.z-cam.position.z,cam.position.y);
       if(dist>=29)return;
       const phase=.55*t+a.phase,fade=1-R8.smooth(14,29,dist);
       for(let k=0;k<bands;k++){
          if(k>0&&a.room<.443)break;
          const f=(phase+k*.5)%1;
          const d=k===0?.045:.164+f*(a.room-.164);
          const strength=fade*(k===0?.67:.59*R8.smooth(0,.18,f)*(1-f));
          for(let j=0;j<=segments;j++){
             const v=TAU*j/segments,c=cos(v),s=sin(v);
             const chop=sin(5*v-2.19*t+a.phase)+.74*sin(9*v+3.4*t)+.56*cos(v*3+.86*t);
             const r=a.r+d+(.007+.021*d)*chop;
             crest(!j,a.x+r*c,a.z+r*s,c,s,k===0?.039:.032+.018*f,strength*clamp(.62+.37*chop,.04,1))
          }
       }
    }
    function hull(ship,fade){
       ship.updateMatrix();
       const a=ship.matrix.elements;
       for(let k=0;k<bands;k++){
          const f=(.49*t+.5*k)%1;
          const offset=k===0?.039:.183+.62*f;
          const strength=fade*(k===0?.73:.55*R8.smooth(0,.18,f)*(1-f));
          for(let side=-1;side<=1;side+=2)for(let j=0;j<=48;j++){
             const u=j/48,z=u*6.577-3.083,y=.386*pow(u,4.663);
             const scale=side*(1-.946*pow(u,3.78))*(.949+.055*sin(PI*u));
             // Intersect with the actual deadrise, chine and flare, including
             // the roll of each side. Sample the surface again at the chine.
             let x=scale,h=0,u0=0,v0=0;
             for(let iter=0;iter<3;iter++){
                u0=a[12]+a[0]*x+a[4]*h+a[8]*z;
                v0=a[14]+a[2]*x+a[6]*h+a[10]*z;
                h=(water(u0,v0)-a[13]-a[1]*x-a[9]*z)/a[5];
                const q=h-y;
                x=scale*(q<-.181?mix(.012,.86,clamp((q+.49)/.309,0,1)):
                    q<.028?mix(.86,1.084,(q+.181)/.209):mix(1.084,1.126,(q-.028)/.168))
             }
             const angle=1.525*pow(u,4.4)-.67*pow(1-u,21);
             const dx=a[0]*side*cos(angle)+a[8]*sin(angle),dz=a[2]*side*cos(angle)+a[10]*sin(angle);
             const chop=.59*sin(8*z-2*t)+.52*sin(15*z+3*t)+.42*sin(3*z-1.7*t+side);
             const r=offset+chop*(.009+.032*offset);
             crest(!j,u0+dx*r,v0+dz*r,dx,dz,k===0?.044:.051,
                strength*clamp(.68+.47*chop,.045,1)*R8.smooth(0,3,48-j))
          }
          // One short wake, scalloped around the two jet housings.
          for(let j=0;j<=30;j++){
             const x=(j/15-1)*.948,w=abs(x);
             const z=-3.11-.59*(1-R8.smooth(.206,.38,abs(w-.496)))-offset;
             crest(!j,a[12]+a[0]*x+a[8]*z,a[14]+a[2]*x+a[10]*z,-a[8],-a[10],.043,
                 strength*(.65+.26*cos(24*x+2*t))*R8.smooth(0,4,min(j,30-j)))
          }
       }
    }
    return (site,ship,time)=>{
       vertices=indices=0;t=time;stamp++;
       if(site)for(const p of site.piles)pile(p);
       if(ship){
          const fade=1-R8.smooth(17,31,ship.position.distanceTo(cam.position));
          if(fade>0)hull(ship,fade)
       }
       mesh.visible=indices>0;g.setDrawRange(0,indices);
       if(!indices)return;
       for(const b of [xyz,norm,rgb,ix]){
          b.clearUpdateRanges?.();b.addUpdateRange?.(0,b===ix?indices:vertices*b.itemSize);
          b.needsUpdate=true
       }
    }
 }
 const tie=tieLines();
 const initial=frame.clone();setFrame();
 for(let d of docks){
    if(!d)continue;
    if(d.sign)landingDock(d);
    const p=berthPoint(d),ship=vessel.clone(true);
    ship.name='候船 · '+d.name;ship.position.set(p.x,0,p.z);ship.rotation.y=PI-p.yaw;
    const posts=d.piles.filter(a=>a.head).sort((a,b)=>(a.x-b.x)*cos(d.yaw)+(a.z-b.z)*sin(d.yaw));
    for(const a of posts){
       a.tie=d.sign?.873:d.n<=8?.79:.907;
       const rim=d.sign?2.52-1.94:d.n<=8?2.5-1.982:1.274-.514;
       a.edge=rim+.027
    }
    for(const a of d.piles){
       a.phase=R8.hash(Math.floor(61*a.x),Math.floor(39*a.z));
       a.room=.977;
       for(const b of d.piles)if(a!==b)a.room=min(a.room,(hypot(a.x-b.x,a.z-b.z)-a.r-b.r)*.5-.066)
    }
    root.add(ship);parked.push({p,n:d.n,ship,posts,piles:d.piles});
    R8.action(d.landing.x,d.landing.y,d.landing.z,3.427,'选岛乘快艇 · '+d.name,()=>choose(d.n),
        ()=>abs(P.y-d.landing.y)<.631,.873)
 }
 frame.copy(initial);
 const washAtRest=swash();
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
    let close=null,site=null,closest=86*86,zone=108*108;
    for(const item of parked){
       const {p,ship,n}=item;
       ship.visible=!dormant.has(n)&&hypot(cam.position.x-p.x,cam.position.z-p.z)<181;
       const r=cam.position.distanceToSquared(ship.position);
       if(r<zone){site=item;zone=r}
       if(!ship.visible)continue;
       if(r<closest){close=item;closest=r}
       ship.position.y=.058*sin(1.142*t+n*2.3);
       ship.rotation.set(.013*sin(t*.962+n),PI-p.yaw,.019*cos(t*1.337+n*3.21),'YXZ')
    }
    tie(close);washAtRest(site,close?.ship,t)
 });
 return {root,docks,north,south,route,choose,sail,plan,contact,ceiling,get active(){return active}}
})();
partial9.ferries=Ferry10;
