(()=>{
 // Offline regression using the district scene. Test static clearance
 // before allowing the active crowd to dodge, so a wall never looks like
 // an acceptable excuse to hide a visitor.
 const C=Clients10,B=Crowd10,clock=IslandClock,old={...P},eye=cam.position.clone();
 const original={time:state.time,peer:state.peer,started:state.started,seat:state.seat,nav:state.nav};
 const minutes=clock.minutes,rate=clock.rate,enabled=sound.enabled;
 const failed=[],check=(ok,...a)=>{if(!ok&&failed.length<24)failed.push(a)};
 const f=n=>Math.round(n*1000)/1000,pos=p=>[f(p.x),f(p.y),f(p.z)];
 const rows=new Map(),sites=new Set(),streets=new Set(),inns=[],stops=[],sample=[];
 let steps=0,duo=0,controls=0,active=0,near=0,floorError=0,frames=0,high=0,closest=1e6,shift=0,enter=0,day=0,overnight=0,chat='';
 const shared=(x,z,y)=>solidAtFoot(x,z,y,.39,1.879,false);
 let parks=0,waterWalkers=0,kiosks=0,shoreSteps=0;
 const offDeck=(s,x,z)=>abs((x-s.x)*sin(s.a)+(z-s.z)*cos(s.a))>s.info.bridge.edgeZ+.428;
 const update=(p,dt=.054)=>{
   cam.position.set(P.x,P.y+1.671,P.z);
   state.time+=dt;B.update(state.time,dt);frames++;
   const all=B.list;
   check(B.count<=36&&B.close<=4,'人物上限',B.count,B.close);
   const list=[];
   for(let a of all){
     const l=rows.get(a.lane);if(!l)continue;
     const hit=shared(a.x,a.z,a.y);
     const fy=supportAt(a.x,a.z,a.y,.39);
     check(!hit&&abs(fy-a.y)<.119,'实况穿插',l.to,a.kind,pos(a),f(fy),hit?.kind||hit);
     check(C.free(l,a.x,a.z,a.y),'站在互动点',l.to,a.kind,pos(a));
     check(hypot(P.x-a.x,P.y-a.y,P.z-a.z)>.591,'玩家让行',a.lane,pos(a),pos(P));
     if(state.peer)check(hypot(state.peer.x-a.x,state.peer.y-a.y,state.peer.z-a.z)>.591,'同伴让行',a.lane);
     if(l.client.g.mode==='ravine'){
        check(offDeck(l.client.g.s,a.x,a.z),'河谷居民误入桥面',l.to,a.kind,pos(a));
        shoreSteps++
     }
     if(l.client.g===p||!p)list.push(a);
     active++
   }
   near=max(near,B.close);return list
 };
 const time=t=>clock.send({minutes:t,rate:0},false,true);
 function visit(p,t){
   clearKeys();place(p.x,p.z,.3,0,p.y);state.time+=.512;
   return update(t)
 }
 try{
   state.started=true;state.peer=null;state.nav='';state.seat=0;sound.enabled=false;
   clearKeys();time(758);
   for(let q of Boroughs10.towns)for(let g of C.districts(q)){
     const s=g.s,plans=C.build(g);
     if(g.mode==='street')streets.add(s);
     else sites.add(s);
     if(g.mode==='inn')inns.push(g);
     if(g.mode==='ravine'){
        parks++;
        const walkers=plans.filter(l=>l.kind==='看水景'),staff=plans.filter(l=>l.kind==='店员');
        waterWalkers+=walkers.length;kiosks+=staff.length;
        check(walkers.length===2&&staff.length===1,'水岸排班',s.id,walkers.length,staff.length);
        for(const l of walkers){
           const v=l.client.plan.points;
           check(v.length>=7&&hypot(v[0].x-v.at(-1).x,v[0].z-v.at(-1).z)>=13.9,'河岸步行长度',s.id)
        }
     }
     if(g.mode==='inn'||g.mode==='podium'||g.mode==='ravine'||g.mode==='street'&&streets.size%8===0||
       !stops.some(t=>t.mode===g.mode))stops.push(g);
     check(plans.length>=2,'缺人',s.id,g.mode);
     if(g.mode==='street'){
       check(plans.filter(l=>l.kind==='结伴逛街').length===2,'同行游客',s.id);
       const v=plans.find(l=>l.kind==='进店');
       check(v&&v.client.plan.points.length>=5,'入店过门槛',s.id);
       if(v)enter++
     }
     for(const l of plans){
       check(!rows.has(l.i)&&l.scale>.914&&l.scale<1.078&&l.style>=0&&l.style<4&&l.story?.length>8,'人物参数',l.i,l.to);
       rows.set(l.i,l);if(C.available(l,758))day++;
       if(C.available(l,51)){overnight++;check(l.kind==='礼宾'&&g.mode==='inn','夜间排班',s.id,l.kind)}
       const way=l.client.plan.points;
       const pose=C.sample(l,0),end=C.sample(l,l.client.plan.total);
       check(hypot(pose.x-end.x,pose.z-end.z)<.002&&Number.isFinite(pose.yaw),'路线首尾',s.id,l.kind);
       let prior=null;
       for(let k=0;k<way.length;k++){
         const b=way[k],a=way[k-1]||b,n=max(1,Math.ceil(hypot(b.x-a.x,b.z-a.z)/.154));
         for(let i=1;i<=n;i++){
           const u=i/n,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,y=a.y+(b.y-a.y)*u;
           const h=supportAt(x,z,y,.39),hit=shared(x,z,h),delta=abs(h-y);
           floorError=max(delta,floorError);steps++;
           check(!hit&&delta<.198&&(!prior||abs(h-prior)<.173),'门、柱、台阶',s.id,l.kind,f(x),f(z),f(y),f(h),hit?.kind||hit);
           if(g.mode==='ravine')check(offDeck(s,x,z),'河谷路线越过护栏',s.id,l.kind,f(x),f(z));
           check(C.free(l,x,z,h),'经过服务位置',s.id,l.kind,f(x),f(z));
           for(const m of g.guards)if(abs(m.y-h)<.8)closest=min(closest,hypot(m.x-x,m.z-z));
           prior=h
         }
       }
     }
   }
   check(sites.size===CitySquares10.all.length&&streets.size===CourtWalk10.rows.length,'场所覆盖',sites.size,streets.size);
   check(inns.length===2&&overnight===2&&enter===streets.size&&day>rows.size*.82,'时段',inns.length,overnight,enter,day);
   for(const g of stops){
     const s=g.s;
     const p=g.mode==='street'?s.mid:g.mode==='ravine'?s.at(...s.info.paths[4].find(p=>p[2]===s.info.bridge.edgeZ+4)):
       s.at(g.mode==='retail'?11:g.mode==='annex'?84:0,g.y-s.y,g.mode==='club'?5.962:12.777);
     let list=visit(p,g);
     const visible=new Set();
     for(let j=0;j<31;j++){
       list=update(g,.091);
       for(let o of list)visible.add(o.lane)
     }
     sample.push([s.id,g.mode,visible.size]);
     check(visible.size>=1,'空场',s.id,g.mode,pos(p));
     if(g.mode==='ravine'){
        const present=g.rows.filter(l=>visible.has(l.i));
        check(present.some(l=>l.kind==='看水景')&&present.some(l=>l.kind==='店员'),'水岸居民缺席',s.id,present.map(l=>l.kind));
        const stand=s.actions.find(a=>a.label.includes('园路小站'));
        visit(stand,g);discover();
        check(state.nearest===stand,'店员挡住园路小站',s.id,state.nearest?.label);
        controls++
     }
     if(g.mode==='podium')check(list.filter(o=>o.kind==='店员').length===2&&visible.size>=5,'首层双柜',s.id);
     if(g.mode==='inn')check(list.filter(o=>o.kind==='礼宾').length===2&&list.some(o=>o.kind==='店员'),'入住前台',s.id);
     if(g.mode==='inn'||g.mode==='podium'){
       for(let a of s.actions){
          if(abs(a.y-s.y)>.12||!/入住与退房|挑选|选购|观景电梯/.test(a.label))continue;
          visit(a,g);discover();controls++;
          const label=typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label;
          check(label&&!label.includes('聊聊'),'互动被遮',s.id,a.label,label)
       }
     }
   }
   // Use the street centre, away from shops and seating, for a real chat.
   for(let g of stops.filter(o=>o.mode==='street')){
     if(chat)break;
     const list=visit(g.s.mid,g),l=list.find(o=>o.kind==='结伴逛街');
     if(!l)continue;
     const dx=g.s.h?1:0,dz=g.s.h?0:1;
     for(let k of [-1,1]){
       const p={x:l.x+k*1.653*dx,y:l.y,z:l.z+k*1.653*dz};
       p.y=supportAt(p.x,p.z,p.y,.32);if(shared(p.x,p.z,p.y))continue;
       place(p.x,p.z,Math.atan2(l.x-p.x,p.z-l.z),-.082,p.y);
       const peer=update(g).find(o=>o.lane===l.lane);
       if(peer){P.yaw=Math.atan2(peer.x-P.x,P.z-peer.z);B.update(state.time,0)}
       discover();
       const a=state.nearest;
       if(typeof a?.label==='function'&&a.label().includes('聊聊')){
         a.fn();chat=$('heading').textContent;closeSheet();break
       }
     }
   }
   check(chat.length>0,'交谈');
   check(parks===Boroughs10.towns.length&&waterWalkers===2*parks&&kiosks===parks&&shoreSteps>0,
      '河岸覆盖',parks,waterWalkers,kiosks,shoreSteps);
   // Crossing the route in the opposite direction should prompt an
   // early sidestep even with a companion approaching from behind.
   const selected=stops.filter(g=>g.mode==='podium'||g.mode==='inn'||g.mode==='street').slice(0,9);
   for(const g of selected){
     const l=g.rows.find(l=>l.client.plan.points.length>1);
     if(!l)continue;
     const a=l.client.plan.points,b=a.concat(a.slice().reverse().slice(1));
     state.peer=null;visit(b[0],g);let last=new Map();
     for(let j=1;j<b.length;j++){
       const u=b[j-1],v=b[j],n=Math.ceil(hypot(u.x-v.x,u.z-v.z)/.205);
       for(let k=1;k<=n;k++){
         const t=k/n;P.x=u.x+(v.x-u.x)*t;P.z=u.z+(v.z-u.z)*t;P.y=u.y+(v.y-u.y)*t;
         // The other player uses the opposite side, approaching head-on.
         // Keep the centre clear so both members of a pair can move aside.
         if(g.mode==='street'){
           const e=b.length-j-1,w=b[e],r=b[e+1],side=g.s.h?1:0;
           state.peer={x:w.x+(r.x-w.x)*(1-t)+(1-side)*1.368,z:w.z+(r.z-w.z)*(1-t)+side*1.368,
              y:w.y+(r.y-w.y)*(1-t),mode:'步行'};duo++
         }
         const list=update(g,1/36),fresh=new Map();
         for(let e of list){
           const old=last.get(e.lane);fresh.set(e.lane,e);
           if(old)shift=max(shift,hypot(e.x-old.x,e.z-old.z))
         }
         last=fresh
       }
     }
   }
   check(shift<.32&&duo>50,'侧让跳变',shift,duo);
   for(let g of inns){
      state.peer=null;time(43);
      const list=visit(g.s.at(.634,0,7),g);
      check(list.length===1&&list[0].kind==='礼宾','凌晨接待',g.s.id,list);
      time(478);const breakfast=visit(g.s.at(11.64,0,5.4),g);
      check(breakfast.some(o=>o.kind==='店员')&&breakfast.some(o=>o.kind==='早餐客人'),'清晨早餐',g.s.id);
      place(g.x,g.z,0,0,g.y+185);state.travel='wing';
      high+=update(null).length;state.travel=''
   }
   check(high===0,'高空隐藏',high);
 }finally{
   state.peer=null;clearKeys();if(state.modal)closeSheet();
   time(minutes);clock.send({rate},false,true);Object.assign(state,original);sound.enabled=enabled;
   place(old.x,old.z,old.yaw,old.pitch,old.y);cam.position.copy(eye);B.update(state.time,0)
 }
 return {failed,parks,waterWalkers,kiosks,shoreSteps,sites:sites.size,streets:streets.size,routes:rows.size,day,overnight,steps,floorError:f(floorError),
   closest:f(closest),shift:f(shift),duo,controls,frames,active,near,chat,high,sample}
})()
