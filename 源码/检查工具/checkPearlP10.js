(()=>{
 // Disposable page only. No purchases, no clock changes or journal writes.
 const lots=PearlBanks10.groups.P,failed=[],seen=[],photos=[],routes=[],liftPhases=new Set();
 const saved={p:{...P},t:state.time,shot:Trips.snapshot,started:state.started,peer:state.peer,third:state.third,nav:state.nav};
 let cases=0,flights=0,steps=0,distance=0,lot=lots[0];
 const check=(v,test,detail)=>{cases++;if(!v&&failed.length<25)failed.push([lot.id,test,detail])};
 const num=x=>+x.toFixed(4),local=()=>{let u=P.x-lot.x,v=P.z-lot.z;return [num(u*lot.c-v*lot.s),num(P.y-lot.y),num(u*lot.s+v*lot.c)]};
 function set(x=0,z=24,h=0){
   if(Trips.active)Trips.leave(true);clearKeys();
   const p=lot.at(x,h,z);place(p.x,p.z,-lot.a,-.05,p.y)
 }
 function walk(x,z,h=0,run=false){
   const q=lot.at(x,h,z),d=hypot(q.x-P.x,q.z-P.z);
   P.yaw=Math.atan2(q.x-P.x,P.z-q.z);keys.add('KeyW');if(run)keys.add('ShiftLeft');
   let stuck=0;
   for(let j=0;j<(d/pace.walk+.9)*120;j++){
     const a=P.x,b=P.z;seek(1/120);steps++;state.time+=1/120;
     const step=hypot(P.x-a,P.z-b);distance+=step;
     if(solidAtFoot(P.x,P.z,P.y)){check(false,'角色重叠',local());break}
     if(hypot(P.x-q.x,P.z-q.z)<.082)break;
     if(step<1e-5){if(++stuck>5)break}else stuck=0
   }
   clearKeys();stopMotion();
   const ok=hypot(P.x-q.x,P.z-q.z)<.125&&abs(P.y-q.y)<.12;
   check(ok,'实走',[x,h,z,local()]);
   if(ok)routes.push([lot.id,x,h,z]);else set(x,z,h)
 }
 function trigger(label,kind){
   discover();const a=state.nearest,l=typeof a?.label==='function'?a.label():a?.label;
   check(l?.includes(label),'互动提示',[l,label,local()]);seen.push([lot.id,l]);
   if(!kind||!l?.includes(label))return false;
   interact();check(Trips.active?.kind===kind,'开始 '+kind,Trips.active?.kind);return Trips.active?.kind===kind
 }
 function tick(dt){
   const n=Math.ceil(dt*60);
   for(let j=0;j<n;j++){
     const t=dt/n;state.time+=t;Trips.tick(t);
     if(Trips.active)Trips.lens(state.time,t)
   }
   check([...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov].every(Number.isFinite),'相机')
 }
 const press=(key,n=1)=>{for(let i=0;i<n;i++)Trips.press(key)};
 const status=()=>document.getElementById('sessionData').textContent;
 function close(){
   tick(.016);press('KeyF');press('KeyE');
   check(!Trips.active&&!blocked(P.x,P.z,P.y),'正常退出',local())
 }
 function elevator(target){
   if(!trigger('观景梯','lift10'))return;
   for(let i=0;i<640&&Trips.active;i++){
     state.time+=.035;Trips.tick(.035);
     if(Trips.active){liftPhases.add(Trips.active.phase);Trips.lens(state.time,.035)}
   }
   check(!Trips.active&&abs(P.y-lot.y-target)<.04&&!blocked(P.x,P.z,P.y),'平层',local())
 }
 try{
   state.started=true;state.third=false;state.peer=null;state.nav='';Trips.snapshot=t=>photos.push(t);
   for(lot of lots){
     for(let x of [-1.5,0,1.5]){
       set(x);walk(x,7);walk(x,23.87,0,true)
     }
     // The four mid-roof descent locations are inside the actual eave.
     for(const [a,b] of [[0,0],[-11,3],[11,3],[0,-6]]){
       const v=lot.at(a,0,b),roof=Skins10.support(v.x,v.z,lot.y+43,.366,-Infinity);
       check(roof>lot.y+5&&roof<lot.y+35,'屋盖注册',[a,b,roof]);
       set(a,b,46);toggleWing();if(state.travel==='wing')toggleWing();
       for(let i=0;i<190&&state.travel==='wing';i++){state.time+=.034;seek(.034)}
       check(!state.travel&&abs(P.y-roof)<.075&&!blocked(P.x,P.z,P.y),'屋面垂直降落',[a,b,roof,local()]);
       toggleWing();for(let i=0;i<61;i++){state.time+=.032;seek(.032)}
       check(state.travel==='wing'&&P.y>roof+8,'屋面起飞',local());flights++
     }
     set(0,6.14);toggleWing();keys.add('Space');
     for(let i=0;i<220;i++){state.time+=.032;seek(.032)}
     clearKeys();
     check(state.travel==='wing'&&P.y<lot.y+34&&P.y>lot.y+.2&&!blocked(P.x,P.z,P.y),'室内上升止于顶板',local());
     if(state.travel==='wing')toggleWing();
     for(let i=0;i<150&&state.travel==='wing';i++){state.time+=.042;seek(.042)}
     check(!state.travel&&abs(P.y-lot.y)<.05,'室内原地降落',local());
     const [x,z,label]=[[-10.31,9.711,'星图小铺'],[-12.74,11.008,'幕间茶点'],[12.71,10.532,'潮汐文具铺']][lot.index];
     set();walk(0,z);walk(x,z);trigger(label);walk(0,z);
     if(lot.index===0){
       walk(0,1.387);
       if(trigger('捕捉交会','pearlPOrbit')){
         press('Space');tick(2.024/.984);press('Space');tick(2.676/1.272);press('Space');tick(2.58/1.56);press('Space');tick(.01);
         check(status().includes('成功'),'轨道捕捉',status());close()
       }
       walk(-11.37,1.387);walk(-11.37,-.983);
       if(trigger('波动','pearlPWave')){
         for(let [a,d] of [[2,1],[2,2],[3,3]]){press('KeyA',a);press('KeyD',d);press('Space');tick(.02)}
         check(status().includes('完成'),'叠合实验',status());close()
       }
       walk(-11.37,4.42);walk(11.4,4.42);elevator(6.24);
       walk(11.4,9.74,6.24);walk(8.337,9.74,6.24);
       if(trigger('观测镜','pearlPDeck')){press('KeyQ');tick(.08);check(cam.fov<=40,'望远');close()}
       walk(11.4,9.74,6.24);walk(11.4,4.42,6.24);elevator(0);walk(0,4.42)
     }else if(lot.index===1){
       walk(0,-2.239);
       if(trigger('织潮','pearlPShow')){for(let j=0;j<3;j++){press('KeyQ');press('KeyC');tick(.19)}press('Space');close()}
       walk(0,-5.312,.72);walk(0,-6.92,.72);walk(0,8.634);walk(13.724,8.634);walk(13.724,5.947);
       if(trigger('追光','pearlPCue')){
         const t=Math.asin(2.9/4.626)/1.357;
         for(let dt of [(1.139-t)/.762,t/.898,t/1.034]){tick(dt);press('Space')}
         tick(.01);check(status().includes('三幕就绪'),'对灯',status());close()
       }
       walk(13.724,8.634);walk(0,8.634)
     }else{
       walk(0,.562);
       if(trigger('引航','pearlPChart')){
         const order='S DSS ASS DS AS DSS DSS DS ASS ASS'.replace(/ /g,'');
         for(let c of order)press(c==='S'?'Space':'Key'+c);
         tick(.12);check(status().includes('三灯进港'),'进港',status());close()
       }
       walk(-10.81,.958);
       if(trigger('手绘航志','pearlPLog')){
         press('KeyD');press('KeyQ');press('KeyD');press('KeyR');tick(.01);
         check(status().includes('夜渡')&&status().includes('夹签'),'书签',status());close()
       }
       walk(0,.958);walk(10.324,-.303);
       if(trigger('航海仪器','pearlPGlobes')){press('KeyD',2);tick(.04);check(status().includes('子午'),'天球',status());close()}
       walk(0,.958)
     }
     walk(0,23.69,0,true)
   }
   check(photos.length===8,'拍照回调',photos);
   check(liftPhases.has('cruise')&&liftPhases.has('exit'),'观景梯运行')
 }finally{
   if(Trips.active)Trips.leave(true);clearKeys();Trips.snapshot=saved.shot;
   state.time=saved.t;state.started=saved.started;state.peer=saved.peer;state.third=saved.third;state.nav=saved.nav;
   const p=saved.p;place(p.x,p.z,p.yaw,p.pitch,p.y)
 }
 return JSON.stringify({cases,failed,flights,steps,distance:num(distance),legs:routes.length,seen,photos,phases:[...liftPhases]})
})()
