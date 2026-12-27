(()=>{
 // Evaluate inside a disposable idle, offline game closure after boot.
 const sites=ShoreVenues10.places.filter(p=>/^sqC[1-4]$/.test(p.id));
 if(Trips.active||state.modal||state.peer||state.ride||state.boat||state.travel||state.airborne||dialogueNPC)throw Error('需要单人空闲步行测试页');
 const before={...P},saved={time:state.time,started:state.started,third:state.third,localAvatar:state.localAvatar,nav:state.nav},audio=sound.enabled;
 const cp=cam.position.clone(),cq=cam.quaternion.clone(),cf=cam.fov,pressed=[...keys],held=[stick.x,stick.y];
 const failed=[],visits=[],out={walked:0,products:0,rides:0,frames:0,activities:0};
 const check=(p,m)=>{if(!p)throw Error(m)};
 if(sites.length!==4)throw Error('sqC1–sqC4 未全部接入');
 try{
   clearKeys();state.started=true;state.third=false;state.nav='';sound.enabled=false;
   for(const p of sites){
     const {lot,id,at,actions,info}=p,k=+id.at(-1),pos=a=>[a.x,a.y,a.z];
     let phase='axis',success='';
     function walk(x,z){
       const q=at(x,0,z),a=P.x,b=P.z,n=Math.ceil(Math.hypot(q.x-a,q.z-b)/.089);
       if(n)P.yaw=Math.atan2(q.x-a,b-q.z);
       for(let i=1;i<=n;i++){
          const u=a+(q.x-a)*i/n,v=b+(q.z-b)*i/n;
          check(traverseGround(u,v),'blocked '+(solidAtFoot(u,v,P.y)?.kind||'grade'));
          riseAndFall(.012);out.walked++
       }
     }
     function use(part){
       const target=actions.find(a=>(!part||a.label.includes(part))&&Math.hypot(a.x-P.x,a.y-P.y,a.z-P.z)<.146&&(!a.when||a.when()));
       check(target,'missing '+part);Trips.camera(P.x,P.y+1.63,P.z,-lot.a,-.157);
       target.fn()
     }
     function advance(seconds){
       let left=seconds;
       while(left>.00001){
         const dt=Math.min(left,1/30);state.time+=dt;Trips.tick(dt);left-=dt;out.frames++
       }
       if(Trips.active){Trips.lens(state.time,.03);check(cam.position.toArray().every(Number.isFinite),'lens')}
     }
     function exit(){
        if(Trips.active)Trips.leave(true);
        check(!Trips.active&&!blocked(P.x,P.z,P.y),'exit')
     }
     try{
       const q=lot.axis||at(0,0,lot.d*.5+6.713);
       place(q.x,q.z,-lot.a,0,q.y);walk(0,lot.d/2);
       phase='products';const rack=info.counters[0];walk(0,rack.z+1.813);walk(rack.x,rack.z+1.813);use('挑选实物');
       check(Trips.active?.kind==='retail10','counter');
       const stock=new Set();
       for(let i=0;i<rack.slots.length;i++){advance(.073);stock.add(Trips.active.item.key);Trips.press('KeyD')}
       check(stock.size===rack.slots.length,'stock');out.products+=stock.size;exit();walk(0,rack.z+1.813);
       phase='play';const A=info.activity;walk(0,A.aim[1]);walk(...A.aim);use();
       check(Trips.active?.kind==='rest9','start');advance(.1);
       if(k===1){
         for(let i=0;i<22;i++){
           Trips.press(i%2?'KeyD':'KeyA');advance(.733);
           if($('sessionData').textContent.includes('赢得'))break
         }
         check($('sessionData').textContent.includes('赢得'),'race '+$('sessionData').textContent);
         success=$('sessionData').textContent;Trips.press('KeyQ');Trips.press('KeyA');advance(18.1);check($('sessionData').textContent.includes('橙艇先到'),'race timeout')
       }
       if(k===2){
         Trips.press('KeyD');advance(.56);check($('sessionData').textContent.includes('0 / 10'),'wrong hold');
         Trips.press('KeyQ');for(let step of A.route.slice(1)){Trips.press(step<0?'KeyA':'KeyD');advance(.522)}
         check($('sessionHint').textContent.includes('登顶'),'climb '+$('sessionHint').textContent)
       }
       if(k===3){
         const a=A.turn.rotation.y,i=A.hulls.findIndex(v=>v.visible),j=A.sails.findIndex(v=>v.visible),rail=A.deck.visible;
         for(let key of ['KeyA','KeyD','KeyQ','KeyW'])Trips.press(key);
         advance(.21);
         check(A.turn.rotation.y!==a&&!A.hulls[i].visible&&!A.sails[j].visible&&rail!==A.deck.visible,'ship controls');
         success=$('sessionData').textContent;for(let n=0;n<3;n++)Trips.press('KeyA');for(let n=0;n<2;n++)Trips.press('KeyD');Trips.press('KeyW');A.turn.rotation.y=a
       }
       if(k===4){
         // Feedback from the two visible transforms; never set the aircraft pose.
         let old=A.plane.position.clone();
         for(let j=0;j<1300;j++){
            const g=A.ring.position,a=A.plane.position;
            stick.x=clamp(.89*(g.x-a.x)-.079*(a.x-old.x)*30,-1,1);
            stick.y=-clamp(.89*(g.y-a.y)-.079*(a.y-old.y)*30,-1,1);
            old.copy(a);advance(1/30);
            if($('sessionHint').textContent.includes('全标通过'))break
         }
         stick.x=stick.y=0;
         check($('sessionHint').textContent.includes('全标通过'),'flight '+$('sessionData').textContent);
         success=$('sessionHint').textContent+' '+$('sessionData').textContent;Trips.press('KeyQ');stick.y=-1;advance(.1);stick.y=0;advance(45.1);
         check($('sessionHint').textContent.includes('时间到'),'flight timer')
       }
       out.activities++;visits.push([id,[...stock],success||$('sessionData').textContent]);exit();walk(0,A.aim[1]);
       if(info.lift){
         const [x,z]=info.lift;walk(0,z);walk(x,z);
         for(let i=0;i<info.levels.length;i++){
           const j=(i+1)%info.levels.length;
           phase='lift '+i+'→'+j;use('观景电梯');
           check($('choice'+j),'chooser');$('choice'+j).click();
           const s=Lift10.state;check(s?.from===i+1&&s?.to===j+1,'board');
           let moving=0,step=0;
           while(Lift10.active&&step++<1100){
              const y=P.y;advance(.036);
              if(Math.abs(P.y-y)>.01){check(s.door<.001,'door');moving++}
           }
           check(moving>25&&s.finished&&Math.abs(P.y-info.levels[j])<.05&&!blocked(P.x,P.z,P.y),'exit lift');out.rides++;
           if(j){
             const a=info.points.find(a=>Math.abs(a.y-info.localLevels[j])<.03&&!a.label.includes('观景电梯'));
             walk(x,a.z);walk(a.x,a.z);use();advance(.133);Trips.press('KeyQ');advance(.086);exit();walk(x,a.z);walk(x,z)
           }
         }
         walk(0,z)
       }
       phase='exit';walk(0,lot.d/2);walk(0,lot.d/2+6.713)
     }catch(e){failed.push([id,phase,e.message,...pos(P)]);if(Trips.active)Trips.leave(true);if(state.modal)closeSheet()}
   }
 }finally{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   place(before.x,before.z,before.yaw,before.pitch,before.y);Object.assign(state,saved);
   clearKeys();for(let k of pressed)keys.add(k);stick.x=held[0];stick.y=held[1];sound.enabled=audio;
   cam.position.copy(cp);cam.quaternion.copy(cq);cam.fov=cf;cam.updateProjectionMatrix();cam.updateMatrixWorld();optics.reset()
 }
 return {failed,visits,...out}
})()
