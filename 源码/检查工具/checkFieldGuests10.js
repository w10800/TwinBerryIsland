(()=>{
 // Offline diagnostics. No purchases, activity rewards or NPC messages.
 // The same client, camera and physical actor pool are used by the game.
 const C=Clients10,F=FieldGuests10,B=Crowd10,K=IslandClock;
 if(state.joined||state.ride||state.modal||Trips.active)return {failed:['请在离线测试页静止检查']};
 const pose={...P},eye=cam.position.clone(),pick=Trips.pick,minutes=K.minutes,rate=K.rate;
 const old={time:state.time,started:state.started,peer:state.peer,seat:state.seat,nav:state.nav,
    nearest:state.nearest,travel:state.travel,boat:state.boat,airborne:state.airborne};
 const R={failed:[],issues:{},parks:0,gardens:0,lanes:0,flanks:0,trails:0,night:0,dawn:0,
    dusk:0,frames:0,samples:0,corners:0,visible:0,duo:0,avoided:0,standing:0,talking:0,controls:0,
    peak:0,close:0,shift:0,personal:99,actionGap:99,ground:0,cases:[]};
 const ids=new Map(),stories=new Set(),place=(x,y,z)=>({x,y,z});
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),fmt=t=>+t.toFixed(4);
 const f=(ok,k,...args)=>{
    if(ok)return true;
    if(!R.issues[k]&&R.failed.length<19)R.failed.push([k,...args]);R.issues[k]=(R.issues[k]||0)+1;return false
 };
 const clock=n=>K.send({minutes:n,rate:0},false,true);
 const move=(p,jump=false)=>{
    Object.assign(P,place(p.x,p.y,p.z));cam.position.set(p.x,p.y+1.62,p.z);
    if(jump)state.time+=.612
 };
 const mix=(a,b,t)=>place(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
 function inspect(a,l,marker){
    const h=supportAt(a.x,a.z,a.y,.39),delta=abs(h-a.y);
    const body=solidAtFoot(a.x,a.z,h,.39,1.879,false);
    R.ground=max(R.ground,delta);R.samples++;
    f(!body&&delta<.134,'ground',l.i,marker,body?.kind||body,fmt(delta),fmt(a.x),fmt(a.z));
    const g=l.client.g;
    for(const q of g.s.actions)if(abs(a.y-q.y)<1.66){
       const d=dist(a,q);R.actionGap=min(R.actionGap,d);
       f(d>=q.r-.002,'action',l.i,fmt(d),fmt(q.r))
    }
    if(l.client.field==='flank'){
       const b=g.details.lot,x=a.x-b.x,z=a.z-b.z,u=x*b.c-z*b.s,v=x*b.s+z*b.c;
       f(F.bystander(b,u,v)&&abs(u)>2.35,'activity',l.i,b.code,fmt(u),fmt(v))
    }
 }
 function update(g,dt=.043,first=false){
    const prior=B.list;state.time+=dt;B.update(state.time,dt);R.frames++;
    const list=B.list;
    const simple=liteDevice||fxPreference==='light';
    R.peak=max(R.peak,list.length);R.close=max(R.close,B.close);
    f(list.length<=(simple?16:36)&&B.close<=(simple?2:4),'pool',list.length,B.close);
    let count=0;
    for(let j=0;j<list.length;j++){
       const a=list[j],l=ids.get(a.lane);if(!l)continue;
       if(l.client.g===g)count++;
       if(l.client.blocked)R.avoided++;R.visible++;
       if(!a.speed)R.standing++;
       for(let p of [P,state.peer])if(p&&abs(a.y-p.y)<1.66){
          const d=dist(a,p);R.personal=min(R.personal,d);
          f(d>.704,'player',l.i,fmt(d))
       }
       for(let i=0;i<j;i++)if(abs(a.y-list[i].y)<1.66)
          f(dist(a,list[i])>.636,'collision',l.i,list[i].lane);
       inspect(a,l,'live');
       const old=prior.find(o=>o.lane===a.lane);
       if(old&&!first)R.shift=max(R.shift,dist(old,a))
    }
    return count
 }
 try{
    state.started=true;state.travel='';state.peer=null;state.nav='';state.airborne=false;state.boat=false;state.seat=0;
    clock(851);state.time=17.041;
    for(let g of F.groups){
       const rows=C.build(g),park=g.kind==='park';
       if(park){R.parks++;f(rows.length>=2&&rows.length<=5,'attendance',g.s.id,rows.length)}
       else {R.gardens++;f(rows.length>0,'valley',g.i,g.s.id)}
       for(let l of rows){
          f(!ids.has(l.i),'identity',l.i);ids.set(l.i,l);
          stories.add(l.story);R.lanes++;if(l.client.field==='flank')R.flanks++;else R.trails++;
          f(l.to===g.s.id&&typeof l.story==='string'&&l.story.length>=10,'voice',g.i,l.i);
          f(C.available(l,851),'day',l.i);R.night+=+C.available(l,113);
          R.dawn+=+C.available(l,473);R.dusk+=+C.available(l,1170);
          const s=l.client.plan;
          f(s.total>=3&&s.segments.some(k=>k.a===k.b),'itinerary',l.i);
          for(const q of s.segments){
             if(q.a===q.b)continue;
             const n=Math.ceil(dist(q.a,q.b)/.112);
             for(let k=0;k<=n;k++){
                const p=C.sample(l,q.t+k*q.d/n-l.phase*s.total);
                f(Number.isFinite(p.x+p.z+p.y+p.yaw),'pose',l.i);inspect(p,l,'plan')
             }
             R.corners++
          }
       }
    }
    f(R.parks===25&&R.gardens>=6&&R.flanks>=32&&R.lanes>=65,'scope');
    f(R.night===0&&R.dawn>8&&R.dusk>6&&R.dusk<R.lanes,'clock',R.dawn,R.dusk,R.night);
    f(stories.size>=R.lanes-.1,'dialogue variety',stories.size,R.lanes);
    for(let g of F.groups){
       const park=g.kind==='park',p=g.s.entry;
       move(p,true);const n=update(g,.043,true);
       R.cases.push([g.i,g.s.id,g.rows.length,n]);
       if(park)f(n>=2,'empty',g.s.id,n);
       for(let j=0;j<9;j++)update(g,.047);
       if(park)for(let a of g.details.actions){
          if(abs(a.y-p.y)>.91||solidAtFoot(a.x,a.z,a.y,.266,1.81,false))continue;
          move(a,true);update(g,.048,true);if(a.when&&!a.when())continue;
          discover();const act=state.nearest,label=typeof act?.label==='function'?act.label():act?.label;
          f(label&&!label.includes('聊聊'),'priority',g.s.id,label);R.controls++
       }
       if(!g.rows.length)continue;
       const l=g.rows[0],plan=l.client.plan,points=plan.points;
       const last=points.length-1;
       move(points[0],true);update(g,.04,true);
       for(let j=1;j<=last;j++){
          const a=points[j-1],b=points[j],n=Math.ceil(dist(a,b)/.158);
          for(let k=1;k<=n;k++){
             const t=k/n;move(mix(a,b,t));
             const other=mix(points[last-j+1],points[last-j],t);
             state.peer=dist(P,other)>.875?{...other,mode:'步行'}:null;
             if(state.peer)R.duo++;
             update(g,.04)
          }
       }
       state.peer=null;
       if(park&&R.talking<4){
          const a=points[0],b=points[1],t=plan.total*(1-l.phase)+plan.segments[0].d*.07;
          state.time=t+plan.total*Math.ceil((state.time+1)/plan.total)-.045;
          const k=min(1,1.52/dist(a,points[last]));
          const q=mix(a,points[last],k);
          move(q);update(g,.045,true);
          const at=B.list.find(o=>o.lane===l.i)||a;
          P.yaw=Math.atan2(at.x-P.x,P.z-at.z);P.pitch=-.094;
          B.update(state.time,0);
          const talk=acts.find(v=>typeof v.label==='function'&&v.when?.()&&(!v.reach10||v.reach10(v))&&v.label().includes('聊聊')&&dist(P,v)<2.21);
          if(talk){
             let text='',title='';Trips.pick=(name,s)=>{title=name;text=s};talk.fn();Trips.pick=pick;
             if(stories.has(text)&&title.length>2)R.talking++
          }
       }
    }
    f(R.talking>=1&&R.visible>122&&R.standing>7&&R.duo>60,'interaction',R.talking,R.visible,R.standing,R.duo);
    clock(124);
    for(let g of F.groups){move(g.s.entry,true);update(g,.043,true);
       f(!B.list.some(a=>ids.has(a.lane)),'late',g.i)}
    state.travel='wing';
    for(let g of F.groups){move(g.s.entry,true);P.y+=125;update(g,.043,true);
       f(!B.list.some(a=>ids.has(a.lane)),'far',g.i)}
 }finally{
    Trips.pick=pick;K.send({minutes,rate},false,true);Object.assign(P,pose);Object.assign(state,old);
    cam.position.copy(eye);B.update(state.time,0)
 }
 for(const k of ['shift','personal','ground','actionGap'])R[k]=fmt(R[k]);
 return R
})()
