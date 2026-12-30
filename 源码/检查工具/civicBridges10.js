(()=>{
 const sites=CitySquares10.places.filter(p=>p.type==='twin');
 const R={groups:sites.length,towers:0,floors:0,stops:0,checks:0,rides:0,frames:0,steps:0,
   bridges:0,northLinks:0,eastLinks:0,eastGuards:0,guardTests:0,reachable:0,activities:0,solved:0,metres:0,dual:0,roadFrames:0,crossings:[],survey:[],failed:[]};
 const initial={...P},backup={time:state.time,seat:state.seat,peer:state.peer,nav:state.nav,sound:sound.enabled,third:state.third};
 let s,site,rot;
 const f=v=>+v.toFixed(3),position=p=>[p.x,p.y,p.z].map(f),loc=()=>position(P);
 const error=(...msg)=>{if(R.failed.length<34)R.failed.push([site,...msg])};
 const expect=(ok,...msg)=>{R.checks++;if(!ok)error(...msg);return ok};
 const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z),clear=()=>{clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet()};
 const local=p=>[(p.x-s.x)*rot,(p.z-s.z)*rot,p.y-s.y];
 const pos=(x,z,h=0)=>s.at(x,h,z),pt=(a,h)=>pos(a[0],a[1],h);
 const placeAt=(p)=>{clearKeys();place(p.x,p.z,-s.a,-.072,p.y)};
 const contact=p=>solidAtFoot(p.x,p.z,p.y,.268,bodyHeight,false);
 const floorNo=a=>+a.label.match(/(\d+)\s*F/)[1];
 // The original start is 7.201 m off the centreline of a 48 m
 // avenue. Keep that crossing and let both live fleets move while the
 // player is waiting and walking, just as they do after seek() in play.js.
 function roadStep(){
   state.time+=.015;
   Liner100.tick(state.time,.015);
   Traffic10.tick(state.time,.015);
   R.roadFrames++
 }
 function waitForGap(a,to,n,start=1,end=n){
   for(let wait=0;wait<=2400;wait++){
      if(contact(P)){error('过街等候点受阻',loc());return false}
      let busy=false;
      for(let i=start;i<=end;i++){
         const x=a.x+(to.x-a.x)*i/n,z=a.z+(to.z-a.z)*i/n;
         if(Traffic10.contact(x,z,a.y,.278,bodyHeight)||Liner100.contact(x,z,a.y,.278,bodyHeight)){
            busy=true;break
         }
      }
      if(!busy){if(wait)R.crossings.push([site,start,wait]);return true}
      if(wait<2400)roadStep()
   }
   error('过街等候超时',loc(),position(to));return false
 }
 function segment(to,strict=true,level=false,street=false){
   const a={...P},d=hypot(to.x-a.x,to.z-a.z),n=Math.ceil(d/.12);
   P.yaw=Math.atan2(to.x-a.x,a.z-to.z);
   if(street&&!waitForGap(a,to,n))return false;
   for(let k=1;k<=n;k++){
      if(street&&k>1&&!waitForGap(a,to,n,k,Math.min(n,k+10)))return false;
      const x=a.x+(to.x-a.x)*k/n,z=a.z+(to.z-a.z)*k/n;
      const ok=traverseGround(x,z);riseAndFall(.015);R.steps++;
      if(street)roadStep();
      if(!ok||hypot(P.x-x,P.z-z)>.024||contact(P)||abs(P.y-to.y)>(level?.143:.073)){
         if(strict){
           const b=solidAtFoot(x,z,supportAt(x,z,P.y),.278,bodyHeight,false);
           error('步行受阻',loc(),position(to),b?.kind||b,b&&[b.x,b.z])
         }
         return false
      }
   }
   R.metres+=d;
   return true
 }
 function go(x,z,h=0,street=false){if(!segment(pos(x,z,h),true,false,street))throw Error('行走路线未连通')}
 function menuRoute(rows,p){
    for(let j=0;j<rows.length;j++){
       const e=$('choice'+j);
       if(!e||!new RegExp('^'+floorNo(rows[j])+'\\s*F').test(e.textContent.trim()))return false
    }
    return !document.getElementById('choice'+rows.length)||!document.querySelector
 }
 function ride(rows,from,to,paired=false){
   const a=rows[from],b=rows[to],origin=position(a),floor=floorNo(b);
   if(!expect(dist(P,a)<.158,rows[0].label,'乘梯前位置',loc(),origin))throw Error('乘梯起点');
   discover();if(!expect(state.nearest===a,'候梯点被覆盖',a.label,state.nearest?.label))throw Error('电梯不可用');
   if(paired)state.peer={x:b.x,y:b.y,z:b.z,mode:'步行',pitch:0,yaw:PI};
   a.fn();
   if(!expect(menuRoute(rows,a),'操作楼层列表',a.label,rows.map(floorNo)))throw Error('楼层按钮');
   $('choice'+to).click();
   const t=Lift10.state;
   if(!expect(t&&t.kind==='lift10'&&t.from===floorNo(a)&&t.to===floor,'电梯未启动',a.label,floor))throw Error('发车');
   if(!expect(t.stops.length===floorNo(rows.at(-1)),'楼层索引',a.label,t.stops.length))throw Error('楼层不全');
   for(let p of rows){
     const target=t.stops[floorNo(p)-1];
     expect(target&&dist(target,p)<.023,'出口不在对应楼层',p.label,position(p),target&&position(target))
   }
   if(!from&&to===1&&!paired)scanLevels(rows,t.stops);
   let door=0,j=0,earliest=t.floor,seen=0;
   while(Lift10.active&&j++<860){
      const step=.059;state.time+=step;Trips.tick(step);R.frames++;
      if(!Lift10.active)break;
      if(j%19===0){
         t.lens?.();
         expect(Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov),'电梯镜头',a.label,floor)
      }
      door=max(door,t.door);
      if(t.phase==='cruise')seen++;
      if(t.floor!==earliest){
         expect((t.floor-earliest)*(floor-floorNo(a))>0,'楼层提示逆行',earliest,t.floor,floor);
         earliest=t.floor
      }
   }
   const gap=dist(P,b);
   expect(!Lift10.active&&t.finished&&!Trips.active&&door>.963&&seen>9&&abs(P.y-b.y)<.057&&
      !contact(P)&&(paired?gap>1.18&&gap<1.69:gap<.095),'乘梯落点',a.label,floor,loc(),position(b),[t.finished,f(door),seen]);
   if(paired){
      state.peer=null;R.dual++;
      if(!segment(b))throw Error('同伴离开后无法靠近电梯')
   }
   R.rides++
 }
 function scanLevels(rows,levels){
   const isRear=rows[0].label[0]==='C';
   const [x,z]=local(rows[0]),center=z+(isRear?.51:1.11);
   for(let [j,floor] of levels.entries()){
     const p=pos(x,center,floor.y-s.y),h=surfaceAt(p.x,p.z,p.y+.088),foot=supportAt(p.x,p.z,p.y+.098);
     const skin=solidAtFoot(p.x,p.z,p.y-.14,.073,.196,false);
     expect(abs(h-p.y)<.02&&abs(foot-p.y)<.135&&skin,rows[0].label,j+1,'真实楼板',position(p),[f(h),f(foot),skin?.kind]);
     if(j){
       const y=Skins10.support(p.x,p.z,p.y+.006,0,-100);
       expect(abs(y-p.y)<.011&&Skins10.overlaps(p.x,p.z,p.y-.115,p.y+.04,.021),rows[0].label,j+1,'缺少楼面厚度',position(p),f(y))
     }
     R.floors++
   }
 }
 function cross(a,b,g){
   const [x,u,h]=local(a),[v,z]=local(b);
   expect(abs(a.y-b.y)<.013,'两端不平层',a.label,b.label,a.y,b.y);
   go(x,g,h);go(v,g,h);go(v,z,h);
   expect(dist(P,b)<.038,'换塔',a.label,b.label,loc());
   if(h>.1)R.bridges++
 }
 function branch(main,C,k,g){
   const [u,v,h]=local(main[k]),[x,z]=local(C[k]);
   go(u,g,h);go(0,g,h);go(x,z,h);
   expect(dist(P,C[k])<.068,'北塔支廊',k,loc());R.northLinks++
 }
 function probeGuard(g,h,k,spur){
   for(let x of [-6.478,-3.418,3.396,6.41])for(let j of [-1,1]){
     const rail=pos(x,g+2.64*j,h),outside=pos(x,g+3.557*j,h),inside=pos(x,g+1.744*j,h);
     const wall=contact(rail);
     expect(!!wall,'临空玻璃缺失',k,position(rail));
     expect(surfaceAt(outside.x,outside.z,outside.y)<outside.y-.384,'栏杆外虚假支撑',k,position(outside));
     expect(!contact(inside)&&abs(supportAt(inside.x,inside.z,inside.y)-inside.y)<.027,'侧向步道被占',k,position(inside));
     expect(!!solidAtFoot(inside.x,inside.z,inside.y-.064,.038,.103,false),'玻璃地板缺失',k,position(inside));
     const high=Flight10.base(inside.x,inside.z,inside.y+4.967);
     expect(abs(high-inside.y-4.57)<.044,'空中连廊屋面',k,position(inside),f(high));
     placeAt(inside);let blocked=false;
     for(let n=1;n<=18;n++){
       const p=pos(x,g+j*(1.744+n*.076),h);
       if(!traverseGround(p.x,p.z)){blocked=true;break}
     }
     expect(blocked&&abs(P.z-rail.z)<.532,'可穿过玻璃护栏',k,position(rail),loc());R.guardTests++
   }
   if(spur){
      for(let j of [-1,1]){
        const edge=pos(2.64*j,-4.426,h),safe=pos(1.971*j,-4.426,h),o=pos(3.571*j,-4.426,h);
        expect(contact(edge)&&!contact(safe)&&abs(supportAt(safe.x,safe.z,safe.y)-safe.y)<.047&&
          surfaceAt(o.x,o.z,o.y)<o.y-.412,'北廊护栏',position(edge),position(safe));R.guardTests++
      }
   }
 }
 function reach(a,groups,g){
   const [x,z,h]=local(a),lifts=groups.flat().filter(u=>abs(u.y-a.y)<.074).sort((p,q)=>dist(p,a)-dist(q,a));
   const from=abs(x)<6&&z>-5?pos(0,g,h):lifts[0];
   if(!from){error('找不到同层入口',a.label,position(a));return false}
   const [u,v]=local(from);
   const travel=points=>{
      placeAt(from);
      for(let q of points)if(!segment(pt(q,h),false))return false;
      return segment(a,false)&&dist(P,a)<.102
   };
   const wing=s.variant<4&&h<.1&&x>55&&abs(x-84)>11;
   let ok=wing?travel([[84,14.5],[x,14.5]]):travel([])||travel([[x,v]])||travel([[u,z]])||travel([[u,z+.86],[x,z+.86]]);
   if(!ok)for(let d of [1.46,-1.46,2.451,-2.451,3.26,-3.26,4.529,-4.529,5.441,-5.441,6.17,-6.17]){
     if(travel([[u,v+d],[x,v+d]])||travel([[u+d,v],[u+d,z]])){ok=true;break}
   }
   if(!expect(ok,'同层通路',a.label,position(from),position(a)))return false;
   discover();
   if(!expect(state.nearest===a,'换塔后动作优先级',a.label,state.nearest?.label,loc()))return false;
   R.reachable++;return true
 }
 function action(a){
   if(a.label.includes('挑选商品'))return;
   a.fn();const t=Trips.active;
   if(!expect(t?.kind?.startsWith('twin')&&t.lens,'未进入展项',a.label)){clear();return}
   const look=()=>{
      Trips.tick(.047);t.lens();
      expect(Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov),'镜头数值',a.label)
   };
   look();
   if(t.kind==='twinHunt'){
     for(let [x,h] of [[-3.62,2.92],[.23,3.364],[3.67,2.734]]){
       t.pan=-Math.atan2(x,3.719);t.tilt=Math.atan2(h-1.57,hypot(x,3.719))-.19;
       look();Trips.press('KeyF');look()
     }
     expect($('sessionData').textContent.includes('三枚集齐'),'云桥寻光未完成',$('sessionData').textContent);
     Trips.press('KeyR');look();
     expect($('sessionData').textContent.includes('0 / 3'),'云桥寻光重置',$('sessionData').textContent);R.solved++
   }else{
     for(let j=0;j<3;j++){Trips.press('KeyQ');look()}
   }
   Trips.press('KeyE');
   expect(!Trips.active&&dist(P,a)<.089&&!contact(P),'离开活动后脚下',a.label,loc());R.activities++;
   clear()
 }
 try{
   clear();state.peer=null;state.seat=0;state.ride=null;state.third=false;sound.enabled=false;Guests9.clear();
   expect(sites.length===8,'云庭数量',sites.length);
   for(s of sites){
     site=s.id;rot=s.a?-1:1;
     try{
       const lift=s.actions.filter(a=>/座电梯/.test(a.label)),others=s.actions.filter(a=>!lift.includes(a));
       const groups=['A','B','C','D'].map(k=>lift.filter(a=>a.label.startsWith(k)).sort((p,q)=>p.y-q.y)).filter(a=>a.length);
       const [A,B]=groups,C=groups.find(t=>t[0].label.startsWith('C')),D=groups.find(t=>t[0].label.startsWith('D'));
       if(!expect(groups.length===(s.variant%2?3:2)+(s.variant<4?1:0)&&!!D===(s.variant<4)&&!!C===!!(s.variant%2)&&groups.every((p,i)=>p.length===(i>=2?3:4)),'楼层组',lift.length))continue;
       const g=(local(A[0])[1]+local(B[0])[1])*.5+1.11;
       const h1=local(A[1])[2],h2=local(A[2])[2];
       R.stops+=lift.length;R.towers+=groups.length;
       R.survey.push([site,groups.map(group=>group.map(floorNo)),f(h1),f(h2)]);
       // A single unbroken route through both horizontal galleries and
       // the sky lobbies. Lift10 advances its real doors, floor numbers
       // and collision-checked exits via the player-facing menu.
       const start=pos(0,abs(s.q.z-s.z)-7.201,s.q.G-s.y);
       placeAt(start);go(0,23,0,true);go(0,7);go(0,g);go(local(A[0])[0],g);go(...local(A[0]));
       ride(A,0,1);cross(A[1],B[1],g);cross(B[1],A[1],g);cross(A[1],B[1],g);
       if(D){
         // Seamless B → east podium → street → east crown → B, without a warp.
         cross(B[1],D[1],g);R.eastLinks++;ride(D,1,0);
         go(84,7);go(84,23);go(84,7);go(...local(D[0]));
         ride(D,0,1);ride(D,1,2);ride(D,2,0);ride(D,0,1);
         cross(D[1],B[1],g);R.eastLinks++;
         for(const x of [30.2,34.5,42,50.7,54.9])for(const sign of [-1,1]){
          const p=pos(x,g+sign*2.64,h1),q=pos(x,g+sign*1.74,h1),out=pos(x,g+sign*3.67,h1);
          expect(h1>26&&contact(p)&&!contact(q)&&abs(surfaceAt(q.x,q.z,q.y)-q.y)<.035,'跨街桥面和玻璃',x,sign);
          expect(surfaceAt(out.x,out.z,out.y)<out.y-.36,'跨街桥外虚假支撑',x,sign);
          expect(abs(Flight10.base(q.x,q.z,q.y+5)-q.y-4.57)<.05,'跨街屋面',x,sign);R.eastGuards++
         }
       }
       ride(B,1,2);cross(B[2],A[2],g);cross(A[2],B[2],g);cross(B[2],A[2],g);
       ride(A,2,3);ride(A,3,0);cross(A[0],B[0],g);
       ride(B,0,1);ride(B,1,3);ride(B,3,0);cross(B[0],A[0],g);
       if(C){
         branch(A,C,0,g);
         ride(C,0,1);const [u,v,h]=local(A[1]);go(0,g,h);go(u,g,h);go(u,v,h);R.northLinks++;
         branch(A,C,1,g);ride(C,1,2);ride(C,2,0);go(0,g);go(local(A[0])[0],g);go(...local(A[0]));R.northLinks++
       }
       ride(A,0,1,true);ride(A,1,0);go(local(A[0])[0],g);go(0,g);go(0,23);
       probeGuard(g,h1,1,!!C);probeGuard(g,h2,2,false);
       for(let a of others)if(reach(a,groups,g))action(a)
     }catch(e){error(e.message,loc(),e.stack?.split('\n').slice(0,2));state.peer=null;clear()}
   }
   expect(R.reachable+R.stops===sites.reduce((n,p)=>n+p.actions.length,0),'塔楼互动点覆盖不全',R.reachable,R.stops);
   expect(R.eastLinks===8&&R.eastGuards===40,'跨街桥覆盖',R.eastLinks,R.eastGuards);
   expect(R.solved===sites.length,'寻光挑战数',R.solved,sites.length);R.metres=f(R.metres)
 }finally{
    clear();state.seat=backup.seat;state.peer=backup.peer;state.nav=backup.nav;state.third=backup.third;
    state.time=backup.time;sound.enabled=backup.sound;
    place(initial.x,initial.z,initial.yaw,initial.pitch,initial.y)
 }
 return JSON.stringify(R)
})()
