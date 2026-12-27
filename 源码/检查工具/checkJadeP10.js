(()=>{
 // Run inside a disposable game closure. No shop transactions, network
 // calls, journal writes, changing time of day or saved profile changes.
 const lot=JadeWest10.groups.P[0],design=JadeP10.plans.get(lot.id);
 const at=q=>lot.at(...q),f=x=>+x.toFixed(3),pos=p=>[p.x,p.y,p.z].map(f);
 const previous={pose:{...P},seat:state.seat,t:state.time,started:state.started,peer:state.peer,joined:state.joined,sound:sound.enabled,nav:state.nav,photo:Trips.snapshot};
 const R={failed:[],steps:0,routes:0,metres:0,walkFrames:0,actions:[],sessions:[],photos:[],goods:[],stops:0,deck:0};
 const check=(v,...a)=>{if(!v&&R.failed.length<48)R.failed.push(a);return v};
 const reset=()=>{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   clearKeys();stopMotion();state.travel='';state.ride=null
 };
 function walk(label,list){
   const points=list.map(at),p=points[0];reset();
   place(p.x,p.z,-lot.a,0,supportAt(p.x,p.z,p.y));
   if(!check(!solidAtFoot(P.x,P.z,P.y),label,'起点受阻',pos(P)))return;
   for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],d=hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.066);
      for(let i=1;i<=n;i++){
        const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
        const ok=traverseGround(x,z,P.y);riseAndFall(.0087);R.steps++;
        if(!ok||hypot(P.x-x,P.z-z)>.015||solidAtFoot(P.x,P.z,P.y)){
           const h=supportAt(x,z,P.y),o=solidAtFoot(x,z,h);
           check(false,label,j,pos(P),[x,h,z].map(f),o?.kind||o||'grade',o&&[o.x,o.z,o.top,o.bottom],f(headroom(x,z)));return
        }
        R.metres+=d/n
      }
   }
   if(check(abs(P.y-points.at(-1).y)<.16,label,'落脚高度',P.y,points.at(-1).y))R.routes++
 }
 function holdW(label,list){
    reset();const points=list.map(at),p=points[0];place(p.x,p.z,-lot.a,0,supportAt(p.x,p.z,p.y));
    keys.add('KeyW');let j=1;
    for(let i=0;i<1890;i++){
       while(j<points.length-1&&hypot(points[j].x-P.x,points[j].z-P.z)<.52)j++;
       const x=points[j].x-P.x,z=points[j].z-P.z;
       if(j===points.length-1&&hypot(x,z)<.129)break;
       P.yaw=Math.atan2(x,-z);seek(1/60);R.walkFrames++
    }
    clearKeys();stopMotion();
    const q=points.at(-1);
    if(check(hypot(P.x-q.x,P.z-q.z,P.y-q.y)<.22,'按键行走',label,j,pos(P),pos(q)))R.stops++
 }
 function matching(label,p){
    return acts.find(a=>(typeof a.label==='function'?a.label():a.label)===label&&hypot(a.x-p.x,a.z-p.z)<.15)
 }
 function advance(){state.time+=.033;Trips.tick(.033);Trips.lens(state.time,.033)}
 try{
   reset();state.started=true;state.peer=null;state.joined=false;sound.enabled=false;
   Trips.snapshot=name=>R.photos.push(name);
   for(let offset of [-1.53,-.94,0,.94,1.53]){
      const route=[[offset,0,24],[offset,.034,7]];
      walk('入馆 '+offset,route);walk('出馆 '+offset,route.reverse())
   }
   for(const offset of [-.033,0,.033]){
      const r=design.path.map((p,i)=>design.ramp(10+i,.572+offset));
      const path=[[0,0,23],[0,.034,12.8],[-6,.034,12.38],...r,[-1.26,17.6,12.11],[-1.26,17.6,15.41],[2,17.6,14.42],[7.12,17.6,14.42]];
      walk('上行 '+offset,path);walk('下行 '+offset,path.reverse())
   }
   walk('水院环行',design.routes.loop);walk('水院逆行',design.routes.loop.slice().reverse());
   for(const a of design.actions){
      const point=at(a.p),b=matching(a.label,point);
      walk(a.label,a.walk);walk(a.label+' 返程',a.walk.slice().reverse());holdW(a.label,a.walk);
      if(!check(b,'未注册',a.label))continue;
      const h=supportAt(point.x,point.z,point.y);
      check(!solidAtFoot(point.x,point.z,h,.38,1.87,false)&&abs(h-point.y)<.145,'实体',a.label,pos(point),h);
      check(hypot(P.x-point.x,P.z-point.z,P.y-point.y)<b.range&&(!b.when||b.when()),'互动距离',a.label);
      R.actions.push(a.label);
      if(a.label.includes('文创'))continue;
      b.fn();const s=Trips.active;
      if(!check(s,'无法进入',a.label))continue;
      R.sessions.push(s.kind);advance();
      if(s.kind==='jadePearl10'){
        check(!design.controls.solved,'光路初态');
        for(const key of ['KeyA','KeyA','KeyC','KeyD','KeyD','KeyD','KeyD','KeyC','KeyD','KeyD']){Trips.press(key);advance()}
        check(design.controls.solved,'光路未合',design.controls.steps.slice())
      }else{
        for(const [key] of s.buttons)if(key!=='KeyE'&&key!=='KeyQ'){Trips.press(key);advance()}
      }
      Trips.press('KeyE');advance();Trips.press('KeyQ');
      check(!Trips.active,'未正常退出',s.kind)
   }
   holdW('下楼',design.roofWalk.slice().reverse());
   for(const a of design.goods){
      check(!!civicSpec.items[a.key]&&a.y>1.01&&a.y<1.024&&abs(a.x)+.32*(a.scale||1)<2.813&&a.z+.34*(a.scale||1)<.65,'柜台',a.key);
      R.goods.push(a.key)
   }
   for(const p of [[0,0,-5],[10.5,0,7.96],[11.85,0,-.567],[-10.814,0,-2.45],[0,0,-14.95]]){
      const q=at(p);check(!!solidAtFoot(q.x,q.z,q.y+.04,.266,1.822,false),'碰撞缺失',p)
   }
   for(const q of [[-1.2,17.6,12.48],[1.6,17.6,14.48],[7.12,17.6,14.42],[8.9,17.6,16.98]]){
     const v=at(q),h=supportAt(v.x,v.z,v.y);
     if(check(abs(v.y-h)<.113&&!solidAtFoot(v.x,v.z,h),'露台',q,h-v.y))R.deck++
   }
   check(R.photos.length===5,'留影',R.photos.length)
 }finally{
    reset();Trips.snapshot=previous.photo;state.time=previous.t;state.seat=previous.seat;state.peer=previous.peer;
    state.joined=previous.joined;state.started=previous.started;state.nav=previous.nav;sound.enabled=previous.sound;
    const p=previous.pose;place(p.x,p.z,p.yaw,p.pitch,p.y)
 }
 R.metres=f(R.metres);return JSON.stringify(R)
})()
