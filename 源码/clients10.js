// District walks and shop staff. Geometry and controls stay in Crowd10.
// Coordinates use the live shop, gallery or street frame. No client is
// created until a pedestrian is close enough to see the corresponding site.
const Clients10=(()=>{
 'use strict';
 const {hash,lerp:L,smooth:S}=R8;
 const groups=new WeakMap(),names=['予安','思陶','美晴','江成','珊晴','明宇','松月','向葵','星言','秋葵','世杰','亚楠','芷澜','林清','心怡','青禾','佳南','奕平','雨希','月盈','闻川','乃晴','嘉安','晓夏','泽明','新桐','林棠','夏雨','拾光','岚子'];
 const span=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const blend=(a,b,u)=>a+shortAngle(b-a)*u;
 const places={
   inn:'门厅正中可以办理入住。四楼会所有茶点，顶层露台适合傍晚拍照。',
   podium:'我想先在中庭看看悬雕，待会儿乘电梯上连桥，换到另一座塔。',
   twin:'塔楼的电梯通到云桥。透过那边的玻璃，街上的车子看起来特别小。',
   kite:'我从楼上俯拍过中庭的飞梭。上去后记得找找取景廊。',
   terrace:'花园的长椅在二楼。我买了面包，正准备到那边休息。',
   ripple:'我在找看台的好位置。进了厅可以坐下看光影剧，也可以试着调灯。',
   petal:'玻璃工坊和套色工作室在大厅两边。刚才我亲手印了一张山水。',
   oasis:'走慢点，水边有鱼。沿着步道走到水亭，就能坐下来歇歇。',
   ravine:'我在等桥下的小船。沿水边走，能找到遥控船的操纵台。'
 };
 function districts(q){
   let list=groups.get(q);if(list)return list;
   list=[];groups.set(q,list);
   const add=(s,mode,p,height=0)=>{
     const i=q.index*64+list.length;
     list.push({s,mode,x:p.x,z:p.z,y:p.y+height,i,rows:null})
   };
   for(let s of q.civicSites||[]){
      add(s,s.type,s);
      if(s.type==='twin'&&q.eastCourt)add(s,'annex',s.at(84,0,0));
      if(s.type==='podium'){
        for(let i=1;i<s.info.podium;i++)add(s,'retail',s,s.info.levels[i])
      }
      if(s.type==='inn')add(s,'club',s,s.info.levels[3]-s.y)
   }
   if(q.ravine?.info)add(q.ravine,'ravine',q.ravine);
   for(let street of q.spines||[])add(street,'street',street.mid);
   // Append after street routes so their IDs and timings remain stable.
   for(const s of q.civicSites||[])if(s.type==='kite')add(s,'kiteDeck',s,s.info.deck);
   return list
 }
 // Store a timetable, not pre-sampled character poses. Each leg ends at
 // a real display, sheltered entrance, room desk or view of the garden.
 function itinerary(points,speed,pause,face){
    let total=0,segments=[];
    const leg=(a,b,d,yaw)=>{
      if(d<.0001)return;
      segments.push({a,b,t:total,d,yaw});total+=d
    };
    const go=(a,b)=>leg(a,b,span(a,b)/speed,Math.atan2(b.x-a.x,b.z-a.z));
    for(let j=1;j<points.length;j++){
       const p=points[j];go(points[j-1],p);
       if(p.pause)leg(p,p,p.pause,p.face)
    }
    const p=points.at(-1);leg(p,p,pause,face);
    for(let j=points.length-1;j>0;j--)go(points[j],points[j-1]);
    const a=points[0],b=points[1];
    if(b)leg(a,a,pause*.528+.628,Math.atan2(b.x-a.x,b.z-a.z)+.72);
    return {segments,total,points}
 }
 const idle=(p,face,pause)=>Object.assign(p,{face,pause});
 function build(g){
   if(g.rows)return g.rows;
   const {s,mode,i,y}=g,rows=g.rows=[];
   const isStreet=mode==='street',type=s.type,retail=mode==='retail',home=mode==='annex'?84:0;
   const ab=isStreet?0:s.a,h=isStreet?0:y-s.y;
   const spot=(x,z,level=h)=>s.at(x+home,level,z);
   const guards=isStreet?[s.entry,...s.places.map(q=>q.look)]:[s.entry,...s.actions.filter(a=>abs(a.y-y)<.756)];
   // Keep a full stride around every E prompt, including the desk and
   // lift calls. The arrival point is reserved for the second player too.
   g.guards=guards;
   function route(kind,points,face,settings={}){
     if(!points.length)return;
     const id=100000+i*64+rows.length,seed=hash(id,157),alt=hash(id,431);
     const uniform=kind==='礼宾'||kind==='店员';
     const speed=settings.speed??(.841+.372*alt);
     // Keep the tested traffic crossing, field schedules and companion
     // walkers on their shared absolute clocks. At an indoor destination
     // stay long enough to browse, rather than bouncing off the counter.
     const ambient=mode==='shore'||mode==='field';
     const linger=!ambient&&!uniform&&kind!=='结伴逛街';
     let pause=settings.pause??(2.53+seed*3.34);
     if(linger){
        const short=points.length>1&&span(points[0],points.at(-1))<6.9;
        pause+=(short?5.428:1.24)+alt*(short?5.37:2.271)
     }
     const plan=itinerary(points,speed,pause,face);
     plan.ease=!ambient;
     const l={i:id,to:s.id,kind,name:names[(Math.floor(hash(i,237)*names.length)+rows.length*7)%names.length],
        style:settings.style??(uniform?rows.length%2+2:Math.floor(4*hash(id,871))),
        phase:settings.phase??seed,speed,scale:.942+.081*hash(id,623),sit:0,wait:0,
        h:y,story:settings.story||places[type],client:{
         g,plan,uniform,key:settings.key||kind,open:settings.open??(486+Math.round(alt*29)),
         close:settings.close??(1248+Math.round(seed*47)),delay:0,dist:0,priority:settings.priority??(uniform?3:0)
       }};
     rows.push(l);return l
   }
   function visit(kind,path,angle,options){
     return route(kind,path.map(p=>spot(...p)),ab+angle,options)
   }
   function clerk(rack,options={}){
     const u=rack.a,v=options.back??1.442,w=options.side??.052;
     const pos={x:rack.x+w*cos(u)-v*sin(u),y:rack.y,z:rack.z-w*sin(u)-v*cos(u)};
     const title=rack.name.split(' · ').slice(1).join(' · ')||rack.name;
     route('店员',[pos],u,{story:'欢迎来'+title+'。走到柜台前可以看看陈列的商品，选中喜欢的那件再确认购买。',...options})
   }
   if(mode==='field'){FieldGuests10.compose(g,route);return rows}
   if(mode==='shore'){ShoreLife10.compose(g,route);return rows}
   const side=i%2?1:-1;
   if(isStreet){
      const {r,from,to}=s;
      const style=s.style;
      const at=(t,k)=>SlowStreets10.at(r,L(from+.63,to-.63,t),k);
      const front=r.orientation?PI/2:0;
      const phase=hash(i,931),stride=.928+.226*hash(i,211);
      // A pair shares a clock and metres per second. Offset on the actual
      // street normal, following every bend and grade under the awnings.
      for(let k of [-1,1]){
         const way=[];
         for(let j=0;j<=10;j++)way.push(at(j/10,k*.684));
         route('结伴逛街',way,front+(r.orientation?1:-1)*k*1.212,{
           phase,speed:stride,style:(style+(k<0?1:2))%4,pause:3.72,open:478,close:style===3?1353:1301,
           story:k<0?'我们在'+s.title+'逛了一圈。这条街上有'+s.stores+'。':'这条街有长椅，傍晚坐在廊下能看着灯光一点一点亮起来。'
         })
      }
      // Use b.at even on mirrored storefronts. The apron, ramp and shop
      // threshold are separate surfaces, crossed through the actual door.
      let b=s.s.frontage.find(v=>v.d&&v.shopPose);
      if(b){
        const u=(b.hand||1)*1.217;
        const walk=[b.at(u,b.dist-.417,b.kerb+.009),b.at(u,b.dist-.796,b.kerb+.009),b.at(u,b.d+1.73,b.G+.018),b.at(u,b.d+.203,b.G+.018),b.at(u,b.d-.613,b.F),b.at(u,b.d-3.19,b.F)];
        route('进店',walk,b.a+PI,{open:541,close:1276,story:'我刚走进'+b.name+'。门厅里能看到这栋楼的楼层导览。'});
        if(i%3!==1)route('看橱窗',[b.at(-2.815,b.d+1.273,b.G+.018)],b.a+PI-.39,{
           open:655,close:style===3?1350:1256,story:'我正在看'+b.name+'的橱窗。沿街道走下去还有别的店。'
        })
      }
      return rows
   }

   for(let a of s.counters){
      if(abs(a.y-y)>.051||/橱窗|廊下甄选/.test(a.name))continue;
      if(mode==='inn'||mode==='club'){
         const early=a.name.includes('早餐');
         clerk(a,{open:early?351:503,close:early?810:1270,side:side*.509});
      }else if(type==='podium')clerk(a,{back:1.433,side:.413*side});
      else if(type==='terrace')clerk(a,{back:1.196,side:-.092});
      else if(type==='kite')clerk(a,s.info.service);
      else if(mode==='annex'||mode==='ravine')clerk(a,{open:432,close:1168})
   }
   if(mode==='kiteDeck')return rows;
   if(type==='podium'){
      if(!retail){
         for(let k of [-1,1]){
            const r=spot(k*2.136,12.89),window=spot(k*14.46,12.903);
            route('看橱窗',[spot(k*1.813,22.15),r,idle(spot(k*7.441,12.899),ab-k*.472,1.218),window],ab+k*.31,
             {pause:k===side?5.85:3.976,story:'这一面橱窗也可以直接选购。我想看看另一边的手信。'});
            visit('逛中庭',[[k*1.267,15.228],[k*1.135,9.906],[k*1.41,2.16]],-k*.875,
             {open:k>0?541:636,close:k>0?1130:1316,story:'我从楼梯下来，刚好能看见整座中庭的悬雕。'})
         }
         visit('顾客',[[side*20.8,10.552],[side*18.489,10.66],[side*15.431,10.54]],PI+side*.339,{pause:4.831})
      }else{
         const k=(i%2?1:-1);
         visit('看橱窗',[[k*2.164,12.398],[k*11.268,12.398],[k*11.381,11.103],[k*14.91,11.108]],.021,
            {story:'沿回廊转一圈，两边的店都能逛到。楼梯旁还能看到楼下。'})
      }
   }else if(mode==='inn'){
      const welcome='办理入住后，可以带房卡乘电梯去房间。客舍四楼有会所，顶层是观景露台。';
      visit('礼宾',[[-1.571,1.785]],.19,{open:0,close:1440,priority:7,story:welcome,style:2});
      visit('礼宾',[[1.557,1.734]],-.22,{open:462,close:1307,priority:5,style:3,story:'欢迎来到'+s.title+'。在前台可以选房、办理入住和退房。'});
      visit('办理入住',[[1.533,21.58],[1.531,10.85],[2.37,6.23]],PI+.32,{open:423,close:1392,priority:3,pause:6.39});
      visit('住客',[[-1.46,17.7],[-1.543,8.83],[-3.262,6.981]],PI-.516,{open:360,close:1358,pause:2.184,story:'我在等朋友办好房卡，趁太阳没下山一起去露台拍照。'});
      visit('早餐客人',[[8.127,5.157],[11.122,5.512],[15.311,5.855]],PI+.59,
          {open:366,close:856,story:'我习惯带着早餐坐到窗边。旁边有空位，也来坐一会儿吧。'});
      visit('挑选伴手礼',[[-6.609,2.638],[-9.213,1.284],[-12.418,-1.635]],PI+.23,{pause:6.222})
   }else if(mode==='club'){
      visit('茶客',[[2.81,7.353],[-3.18,6.307],[-9.61,5.492]],PI+.54,{open:558,close:1330,
        story:'我常常来四楼喝茶。坐到另一边的落地窗前，也能看看街景。'})
   }else if(type==='kite'||type==='terrace'){
      for(let k of [-1,1]){
         const x=k*(type==='kite'?3.72:4.445);
         visit('进店',[[k*1.449,22.192],[k*1.72,12.323],[x,10.515],[x,6.713]],k*PI/2,
            {pause:4.888,story:k===side?places[type]:'我正在看橱窗里的陈列。靠近柜台就能翻看每件商品的价格。'});
         if(k===side)visit('顾客',[[x,2.65],[x,-.372],[x,-4.041]],k*1.821,{open:654,close:1170})
      }
   }else if(mode==='petal'){
      for(let k of [-1,1])visit('参观展览',[[k*1.242,22.727],[k*1.445,12.199],[k*2.25,7.912],[k*2.316,1.261],[k*8.136,1.264]],k*1.67,
        {open:542,close:k===side?1222:1046,pause:6.727});
      visit('讲解员',[[6.139*side,9.616]],PI-side*.5,{open:554,close:1087})
   }else if(mode==='ripple'){
      visit('引座员',[[-2.214,14.626]],.38,{open:513,close:1303,style:2,story:'沿中间的过道往里走，能找到观演席。别错过侧面的调光台。'});
      for(let k of [-1,1])visit('候场观众',[[k*1.237,22.771],[k*1.124,14.21],[k*1.424,10.196]],k*2.689,
        {open:k===side?959:583,close:1323,pause:4.823});
   }else if(mode==='twin'||mode==='annex'){
      for(let k of [-1,1])visit('访客',[[k*1.36,22.03],[k*1.286,13.822],[k*1.263,mode==='annex'?10.391:7.51]],k*1.239,
          {pause:3.21,open:421,close:k<0?1261:1096});
   }else if(mode==='oasis'){
      // Use short stretches of the built garden circuit, avoiding water.
      const path=s.info.walks[0].center,n=path.length;
      for(let a of [.121,.596]){
         const pts=path.slice(Math.floor(a*n),Math.floor((a+.126)*n)).map(p=>s.at(...p));
         route('散步',pts,ab+(a>.5?1:-1)*1.21,{open:373,close:1254,pause:4.385})
      }
   }else if(mode==='ravine'){
      // Both walkers start a full sidestep inside the river park. Their
      // approach and the stop by the produce stand use the rebuilt paths.
      const {paths,bridge}=s.info;
      for(const j of [0,4]){
         const pts=paths[j].filter(p=>abs(p[2])>=bridge.edgeZ+2&&abs(p[2])<=bridge.edgeZ+16)
            .map(p=>s.at(...p));
         route('看水景',pts,ab+(j?-1:1)*PI/2,{open:411,close:j===4?1301:1151})
      }
   }
   return rows
 }

 function sample(l,time){
   const c=l.client,{segments,total}=c.plan;
   let t=(time+l.phase*total)%total;
   if(t<0)t+=total;
   let j=0;
   while(j<segments.length-1&&segments[j+1].t<=t)j++;
   const {a,b,d,yaw,t:start}=segments[j],u=clamp((t-start)/d,0,1);
   const last=segments[(j+segments.length-1)%segments.length],next=segments[(j+1)%segments.length];
   const moving=a!==b,soft=c.plan.ease;
   let step=u,v=moving?l.speed:0,angle=blend(last.yaw,yaw,S(0,min(moving?.324:.685,d),t-start));
   if(soft&&moving){
      // Integrate a short trapezoidal velocity profile. Only departure
      // and arrival ease, never a row of adjacent sampling points.
      const startRest=last.a===last.b,finishRest=next.a===next.b;
      const p=t-start,edge=min(.329,.217*d);
      const A=startRest?edge:0,B=finishRest?edge:0,run=d-.5*(A+B);
      const r=A>0&&p<A?.5*p*p/A:B>0&&p>d-B?run-.5*(d-p)*(d-p)/B:p-.5*A;
      step=clamp(r/run,0,1);
      v*=d/run*(A>0&&p<A?p/A:B>0&&p>d-B?(d-p)/B:1);
      if(startRest)angle=yaw
   }else if(!moving){
      angle+=.098*sin(.971*time+l.phase*13)+.049*sin(.373*time+l.phase*18);
      if(soft&&next.a!==next.b)angle=blend(angle,next.yaw,S(max(.1,d-.789),d,t-start))
   }
   return {x:L(a.x,b.x,step),z:L(a.z,b.z,step),y:L(a.y,b.y,step),yaw:angle,speed:v}
 }
 function free(l,x,z,y){
    if(l.client.bound)return l.client.bound(x,z,y);
    for(const a of l.client.g.guards){
       if(abs(a.y-y)>.811)continue;
       if((a.x-x)**2+(a.z-z)**2<.857**2)return false
    }
    return true
 }
 function available(l,time){return time>=l.client.open&&time<l.client.close}
 function collect(q,t,time,range,options,shore=null){
   const city=q&&!q.marine&&P.y<=q.G+33?districts(q):null;
   if(!city&&!shore)return;
   track(guests[0],P,t);track(guests[1],state.peer,t);
   const limit=min(range,75);
   const n=shore?.length||0;
   for(let j=0;j<n+(city?.length||0);j++){
      const g=j<n?shore[j]:city[j-n];
      if(abs(g.y-P.y)>8.16||abs(g.x-P.x)>limit+31||abs(g.z-P.z)>limit+31)continue;
      const rows=build(g);
      if(g.mode==='street'){
         const [a,b]=rows;
         if((a.client.blocked||b.client.blocked)&&a.last===b.last)a.client.blocked=b.client.blocked=true;
      }
      for(const l of rows){
         const c=l.client,prev=l.draw,recent=prev&&t>=l.last&&t-l.last<.252;
         if(!available(l,time)){
            // When closing time passes while a player watches a clerk,
            // let the conversation finish before the shift changes.
            if(!recent||prev.d>14.5||t>l.wait&&abs(c.time-time)>2.35)continue;
            if(c.until===undefined)c.until=t+5.3+8.3*l.phase;
            if(t>max(c.until,l.wait))continue
         }else c.until=undefined;
         c.time=time;
         if(!recent)c.delay=0;
         else if(c.blocked||t<l.wait)c.delay+=t-l.last;
         let p=sample(l,t-c.delay);
         c.recent=recent;
         if(c.crosswalk)p=c.crosswalk(p,t);
         if(recent&&l.stopHere&&t<l.wait){
            p.x=l.stopHere.x;p.z=l.stopHere.z;p.y=prev.y;p.speed=0;p.yaw=l.stopHere.yaw
         }
         if(abs(P.y-p.y)>8.28)continue;
         const d=(p.x-P.x)**2+(p.z-P.z)**2;
         if(d>limit*limit)continue;
         c.p=p;
         const dy=abs(p.y-P.y);
         l.distance=sqrt(d+dy*dy)+1.672*dy-c.priority-(recent?1.96:0);
         options.push(l)
      }
   }
 }
 // Predict the next half-second of pedestrian motion. Measure from
 // positions as the second traveller can be remote. A teleport never
 // reserves the intervening space as a moving obstacle.
 const guests=[{},{}];
 function track(w,p,t){
    w.live=!!p;if(!p)return;
    const dt=t-w.t,dx=p.x-w.x,dz=p.z-w.z,run=dx*dx+dz*dz;
    if(dt>0&&dt<.33&&run<22*22*dt*dt){
       w.vx=dx/dt;w.vz=dz/dt;w.speed2=w.vx*w.vx+w.vz*w.vz
    }else w.vx=w.vz=w.speed2=0;
    w.x=p.x;w.y=p.y;w.z=p.z;w.t=t
 }
 function crossing(p){
   for(const w of guests){
     if(!w.live||w.speed2<.16||abs(p.y-w.y)>1.66)continue;
     const x=p.x-w.x,z=p.z-w.z,d=x*w.vx+z*w.vz;
     if(d<0||d*d>max(.76*w.speed2*w.speed2,1.891*w.speed2))continue;
     const t=clamp(d/w.speed2,0,.722);
     if((x-t*w.vx)**2+(z-t*w.vz)**2<1.198**2)return w
   }
 }
 function steer(l,p,ground,clear,at,dt){
   const c=l.client,old=c.recent&&l.draw;
   const safe=(x,z,r=.777)=>clear(x,z,r)&&free(l,x,z,p.y);
   const fit=(x,z,r)=>{
      if(!safe(x,z,r))return NaN;
      const h=at(x,z,p.y);
      return abs(h-p.y)<.234?h:NaN
   };
   let x=p.x,z=p.z,y=ground;
   if(!old)c.hold=0;
   function retreat(){
      if(!old)return null;
      const n=guests[0],k=guests[1];
      const who=k.live&&(old.x-k.x)**2+(old.z-k.z)**2<(old.x-n.x)**2+(old.z-n.z)**2?k:n;
      const a=Math.atan2(old.x-who.x,old.z-who.z);
      const mis=max(0,.659-hypot(old.x-who.x,old.z-who.z));
      const radius=min(.301,max(.061,dt*3.696,mis));
      let best=-1e4,target=null;
      for(let j=0;j<11;j++){
         const g=a+(j%2?1:-1)*Math.ceil(j/2)*.468;
         const u=old.x+sin(g)*radius,v=old.z+cos(g)*radius,b=fit(u,v,.644);
         if(!Number.isFinite(b))continue;
         const side=abs((u-who.x)*who.vz-(v-who.z)*who.vx)/max(1.1,sqrt(who.speed2));
         const safety=side*1.711+hypot(u-who.x-who.vx*.094,v-who.z-who.vz*.094)-.128*hypot(u-p.x,v-p.z);
         if(safety>best){best=safety;target={x:u,z:v,y:b}}
      }
      p.speed=.876;c.blocked=true;
      return target
   }
   if(old&&!c.uniform){
      for(const w of guests){
        if(!w.live||w.speed2<1.214||abs(w.y-p.y)>1.597)continue;
        const dx=old.x-w.x,dz=old.z-w.z,d=dx*w.vx+dz*w.vz;
        if(d>0&&d<w.speed2*.36&&(dx*w.vz-dz*w.vx)**2<w.speed2*.881**2){
           const r=retreat();if(r)return r
        }
      }
   }
   const w=!c.uniform&&crossing(p),urgent=!!w,t=guests[0].t;
   c.blocked=false;
   if(urgent){
      const inv=1/sqrt(w.speed2),dx=-w.vz*inv,dz=w.vx*inv;
      const side=dx*(p.x-w.x)+dz*(p.z-w.z);
      const preference=c.g.mode==='street'&&l.kind==='结伴逛街'?(c.g.s.h?dz:dx)*(c.g.rows[0]===l?-1:1):0;
      const hand=abs(preference)>.68?Math.sign(preference):side>0?1:-1;
      if(!(c.hold>t)||abs(dx*c.ux+dz*c.uz)<.48){
        c.ux=dx*hand;c.uz=dz*hand;c.dist=clamp(1.372-abs(side),.356,1.397)
      }
      c.hold=t+.362
   }
   const dodge=c.hold>t;
   if(dodge||!safe(x,z,.962)||abs(y-p.y)>.231){
      let found=false;
      const a=c.uniform?c.plan.segments[0].yaw:p.yaw;
      const dx=dodge?c.ux:cos(a),dz=dodge?c.uz:-sin(a),r=c.uniform?.512:dodge?c.dist:1.104;
      for(let i=0;i<4;i++){
        const d=i===0?r:i===1?r*.779:i===2?-max(r,c.uniform?.53:1.39):-.927*r;
        const u=x+d*dx,v=z+d*dz,b=fit(u,v);
        if(!Number.isFinite(b))continue;
        // No sidestep through an exhibition panel or the end of a desk.
        const h=at((x+u)/2,(z+v)/2,p.y);
        if(!Number.isFinite(h)||abs(h-p.y)>.24)continue;
        if(i>=2&&dodge){c.ux=-dx;c.uz=-dz;c.dist=abs(d)}
        x=u;z=v;y=b;found=true;break
      }
      c.blocked=true;
      if(!found){
         if(!old||!safe(old.x,old.z,.644))return retreat();
         x=old.x;z=old.z;y=old.y;p.speed=0
      }
   }
   if(old&&dt>0){
      const d=hypot(x-old.x,z-old.z),limit=(dodge?2.854:1.781)*min(.145,dt);
      if(d>limit){
         const k=limit/d,u=L(old.x,x,k),v=L(old.z,z,k),h=fit(u,v,.645);
         if(Number.isFinite(h)){
            x=u;z=v;y=h;p.speed=min(1.12,d/dt)
         }else if(safe(old.x,old.z,.643)){
            x=old.x;z=old.z;y=old.y;p.speed=0;c.blocked=true
         }else return retreat()
      }else if(c.blocked)p.speed=d>.031?min(1,d/dt):0
   }
   return {x,z,y}
 }
 return {collect,districts,build,steer,sample,free,available}
})()
