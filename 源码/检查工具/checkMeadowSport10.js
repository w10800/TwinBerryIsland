// Evaluate this expression in the game's closure on an idle, local test save.
// The result is an object (not a string); no properties of an active shot
// are changed by the test. Every adjustment goes through an actual button.
(()=>{
 const out={failed:[],lots:[],cases:0,segments:0,walkSamples:0,throws:0,frames:0};
 if(Trips.active||state.ride||state.modal||state.boat||state.joined||state.travel||state.airborne||dialogueNPC){
   out.failed.push(['请在单机步行静止状态运行检查']);return out
 }
 const before={...P},saved={time:state.time,nav:state.nav,near:state.nearest,started:state.started,sound:sound.enabled};
 const records=[
   [[14,0],[-32,0],[26,1]],
   [[-14,-2],[1,6],[14,0],[-14,-2],[1,6],[14,0]],
   [[-18,-1],[5,3],[17,-1],[-18,-1],[-3,3],[19,-1]],
   [[4,0],[12,1],[-10,1],[17,2],[-5,0]],
   [[-10,0],[6,10],[22,-5]]
 ];
 const spots=[...MeadowParks10.byId.values()].filter(p=>p.lot.group==='Sport').sort((a,b)=>a.lot.index-b.lot.index);
 if(spots.length!==5)out.failed.push(['Sport 站数',spots.length]);
 try{
   sound.enabled=false;state.nav='';state.started=true;
   for(const p of spots){
     const {lot,id,info,at}=p,v=lot.index,r={id,title:p.title,steps:0,buttons:0,results:[]};
     out.lots.push(r);
     const local=()=>[lot.c*(P.x-lot.x)-lot.s*(P.z-lot.z),P.y-lot.y,lot.s*(P.x-lot.x)+lot.c*(P.z-lot.z)].map(n=>+n.toFixed(3));
     function check(ok,tag,more){
       out.cases++;if(!ok)throw Error(tag+' '+JSON.stringify(more??local()))
     }
     function start(){
       clearKeys();const entry=at(0,0,lot.d/2);place(entry.x,entry.z,-lot.a,-.12,entry.y);
       check(!solidAtFoot(P.x,P.z,P.y),'入口被占用')
     }
     function go(x,z,fast){
       const q=at(x,0,z),dist=()=>Math.hypot(q.x-P.x,q.z-P.z),n=Math.ceil((dist()/7+1)*120);
       if(fast)keys.add('ShiftLeft');keys.add('KeyW');
       for(let i=0;i<n&&dist()>.083;i++){
         P.yaw=Math.atan2(q.x-P.x,P.z-q.z);seek(1/120);out.walkSamples++;r.steps++;
         check(!solidAtFoot(P.x,P.z,P.y),'步行发生穿插')
       }
       clearKeys();stopMotion();out.segments++;
       check(dist()<.125&&Math.abs(P.y-q.y)<.09,'未抵达',[x,z,local()])
     }
     function press(key,n=1,touch=false){
       for(let i=0;i<n;i++){
         const row=Trips.active.buttons.find(b=>b[0]===key);
         check(row,'缺按键',key);
         if(touch){check(typeof row.element?.onclick==='function','无触屏按钮',key);row.element.onclick()}
         else Trips.press(key);
         r.buttons++
       }
     }
     function frame(dt){
       Trips.tick(dt);Trips.lens(state.time,dt);out.frames++;
       const q=Trips.active.match;
       const valid=[q.x,q.z,q.angle,q.power,q.shots,q.points,...cam.position.toArray(),...cam.quaternion.toArray()].every(Number.isFinite);
       check(valid,'非有限数值',q)
     }
     function run(angle,delta,dt,touch){
       const prev=Trips.active.match.shots;
       press(angle<0?'KeyA':'KeyD',Math.abs(angle)/(v===0||v===4?2:1),touch);
       press(delta<0?'KeyS':'KeyW',Math.abs(delta),touch);
       press('Space',1,touch);
       check(Trips.active.match.phase==='play','未发球');out.throws++;
       // Pressing a second time during flight must never double-score.
       press('Space');
       let result=false;
       for(let j=0;j<Math.ceil(7/dt);j++){
         frame(dt);const q=Trips.active.match;
         if(q.phase==='result')result=true;
         if(q.phase==='aim'||q.phase==='end')break
       }
       const q=Trips.active.match;
       check(result&&q.shots===prev+1&&['aim','end'].includes(q.phase),'计分或阶段错误',q);
       return q
     }
     try{
       check(info.actions.length===1&&p.actions.length===1,'动作数');
       const a=info.actions[0];
       start();go(0,lot.d/2-2.8,false);go(a.x,a.z,false);discover();
       check(state.nearest===p.actions[0],'未识别球场',state.nearest?.label);
       interact();check(Trips.active?.kind==='meadowSport10','未进入运动');
       const misses=[[0,0],[-25,-8],[23,-9],[-21,-10],[0,-15]];
       let missed=run(...misses[v],.139,true);
       check(missed.points===0&&missed.hits===0,'未命中却得分',missed);
       r.miss=missed.last;
       press('KeyR',1,true);
       // Wrong peg, wrong hoop and a bag resting on the incline score one.
       if([1,2,3].includes(v)){
         const shot=[null,[14,0],[0,3],[4,-4]][v];
         const partial=run(...shot,.05,false);r.partial=partial.last;
         check(partial.points===1&&partial.hits===0,'次级计分',partial);
         press('KeyR')
       }
       for(let trial=0;trial<2;trial++){
         const route=records[v];
         for(let [j,[angle,delta]] of route.entries()){
           const q=run(angle,delta,trial?.129:1/60,!!trial);
           check(q.points===3*(j+1)&&q.hits===j+1,'精准命中',q)
         }
         const q=Trips.active.match;
         check(q.phase==='end'&&q.hits===route.length,'未正确结算',q);
         r.results.push({hits:q.hits,points:q.points,shots:q.shots});
         press('Space',1,!!trial);frame(.04);
         check(Trips.active.match.phase==='aim'&&Trips.active.match.points===0,'重玩未复位')
       }
       press('Space');frame(.12);press('KeyR',1,true);
       check(Trips.active.match.shots===0,'中途重开');
       press('Space');frame(.06);press('KeyE',1,true);
       check(!Trips.active&&!solidAtFoot(P.x,P.z,P.y),'退出被困');
       go(0,lot.d/2-.08,true)
     }catch(e){out.failed.push([id,String(e.message)])}
     finally{if(Trips.active)Trips.leave(true);clearKeys()}
   }
 }finally{
   if(Trips.active)Trips.leave(true);
   clearKeys();place(before.x,before.z,before.yaw,before.pitch,before.y);
   state.nav=saved.nav;state.nearest=saved.near;state.started=saved.started;state.time=saved.time;sound.enabled=saved.sound
 }
 return out
})()
