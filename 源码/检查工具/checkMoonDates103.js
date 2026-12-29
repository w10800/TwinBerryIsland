(async()=>{
 'use strict';
 if(NET||state.joined||Trips.active||state.modal)throw Error('需要空闲的临时单机档');
 const old={...P},flags={time:state.time,seat:state.seat,night:state.night,peer:state.peer};
 const copy=JSON.parse(JSON.stringify(Trips.book)),api=MoonDate103;
 const out={failed:[],checks:0,arrivals:0,stories:0,poses:0,views:0,stamps:0,prompts:0,reruns:0};
 const check=(test,...context)=>{out.checks++;if(!test&&out.failed.length<26)out.failed.push(context);return !!test};
 const aux=()=>scene.children.filter(o=>o.name?.includes('两人足下')).length;
 const tick=(dt=.036)=>{
    state.time+=dt;Trips.tick(dt);Trips.lens(state.time,dt);
    Trips.cast(state.time,dt);for(const M of partnerModels)M.root.updateWorldMatrix(true,true)
 };
 const validate=(s,k,v)=>{
    const pt=new V();
    check(Number.isFinite(cam.fov+cam.position.length()+cam.quaternion.length()),'镜头',k,v);
    for(let i=0;i<2;i++){
       const m=partnerModels[i];
       check(m.root.visible&&m.bones.every(o=>o.matrixWorld.elements.every(Number.isFinite)),'骨骼',k,v,i);
       m.bones[3].getWorldPosition(pt);pt.project(cam);
       if(v<2)check(abs(pt.x)<.955&&abs(pt.y)<.964&&abs(pt.z)<1,'合影裁切',k,v,i,pt.toArray());
       check(m.root.userData.dateLight103?.w>0,'面部补光',k,v,i)
    }
    check(aux()===1,'重复足影',k,v)
 };
 try{
    introDone();clearKeys();stopMotion();state.seat=0;
    delete Trips.book.moonDates;
    check(api.stations.size===4&&api.tickets.size===4,'场地数');
    for(let k of [1,3,2,4]){
       const d=api.stations.get(k),a=api.tickets.get(k),[x,y,z]=d.at;
       check(!api.invite({kind:'moonDate103',id:1,route:k,host:1,cycle:1,choice:d.options.length}),'越界选项');
       check(!api.invite({kind:'moonDate103',id:1,route:k,host:1,cycle:1,choice:0,done:1}),'过期邀请');
       warpTo('dateBay'+k,{silent:true});discover();
       check(hypot(P.x-x,P.y-y,P.z-z)<.392&&!blocked(P.x,P.z,P.y),'约会册落点',k,P.x,P.y,P.z,d.at);out.arrivals++;
       if(!check(state.nearest===a.action,'入口操作被抢占',k,state.nearest?.label))continue;
       out.prompts++;
       interact();
       const s=Trips.active;
       if(!check(s?.kind==='moonDate103'&&s.solo&&s.place===d,'按键进入',k))continue;
       tick();
       Trips.press('KeyA');Trips.press('KeyQ');Trips.press('KeyD');tick();
       check(s.pick[0]===d.options.length-1&&s.pick[1]===2,'独立选择',k,...s.pick);
       Trips.press('KeyR');tick();
       check(s.activeSeat===0&&s.ready[1]&&!s.ready[0]&&!s.start,'先确认蓝莓',k);
       Trips.press('KeyR');tick();
       check(!s.accepting&&s.start>0,'双方确认',k);
       for(let t=0;t<=16;t++){tick(d.duration/16);if(t%4===0)validate(s,k,0)}
       check(s.p===1&&s.noted&&Trips.book.moonDates?.[k]?.count===1,'记住一次',k,s.p);
       out.stories++;
       for(let p=1;p<=3;p++){
          Trips.press('KeyF');tick(.372);
          check(s.poseId===p%3&&Trips.net().gear===s.poseId,'换姿势',k,p);
          out.poses++;
          for(let j=0;j<d.views;j++){
             Trips.press('KeyC');tick(.34);validate(s,k,s.view);out.views++
          }
       }
       Trips.press('KeyR');tick();
       check(s.accepting&&!s.start&&s.round===1&&!s.ready.some(Boolean)&&s.poseId===0&&s.poseStamp===0,'再来一次',k);out.reruns++;
       Trips.press('KeyE');
       check(!Trips.active&&!aux()&&partnerModels.every(o=>!o.root.visible&&o.root.userData.dateLight103?.w===0),'清除临时物件',k);
       check(hypot(P.x-x,P.y-y,P.z-z)<.421&&!blocked(P.x,P.z,P.y),'离开落点',k)
    }
    out.stamps=Object.keys(Trips.book.moonDates||{}).length;
    api.browse();check(out.stamps===4&&$('dateLetter'),'集齐来信',out.stamps);$('dateLetter')?.click();
    const letter=document.querySelector('.berryLetter');
    check(letter?.querySelectorAll('li')?.length===4,'拆信');
    for(let [id,d] of api.stations){
       const pair=Trips.book.moonDates?.[id]?.pick;
       check(pair&&pair.every(i=>letter?.textContent.includes(d.options[i])),'回信选项',id)
    }
    // A guest need not have taken a photo to keep a postcard.
    $('dateCompose')?.click();
    const badge=new Set();
    for(let i=0;i<3;i++){
       for(let p=0;p<100&&$('dateSaveCard')?.disabled;p++)await new Promise(r=>setTimeout(r,13));
       const film=$('datePreview')?.querySelector('canvas');
       if(check(film?.width===1900&&film.height===1380&&$('dateSaveCard')?.disabled===false,'版画封面',i)){
          badge.add(film.toDataURL('image/jpeg',.44).length)
       }
       $('dateNextCard')?.click()
    }
    check(badge.size===3,'三种画面',badge.size);out.postcards=badge.size;
 }finally{
    if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
    delete Trips.book.moonDates;Object.assign(Trips.book,copy);Trips.store();
    Object.assign(state,flags);clearKeys();place(old.x,old.z,old.yaw,old.pitch,old.y)
 }
 return out
})()
