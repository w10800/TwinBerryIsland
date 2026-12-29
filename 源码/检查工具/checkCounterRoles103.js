(()=>{
 // Local QA: inspect deployed work stations, including hand clearance.
 // No E use, transactions or profile changes.
 if(state.joined||Trips.active||state.modal)return {failed:['请使用空闲的离线测试页']};
 const old={p:{...P},seat:state.seat,travel:state.travel,started:state.started,peer:state.peer,time:state.time,
    ride:state.ride,mins:IslandClock.minutes,rate:IslandClock.rate,cam:cam.clone(),quality:fxPreference};
 const r={stations:0,active:0,seen:0,represented:{},close:0,visits:0,points:0,retained:0,maxRigs:0,
    maxNear:0,occluded:[],failed:[]};
 const group=scene.getObjectByName('海风街坊 · 步行与候客'),p=new V();
 const check=(ok,...arg)=>{if(!ok&&r.failed.length<26)r.failed.push(arg)};
 const handIds=new Map(),samples=[.017,1.047,1.673,.356,2.641,.619],noted=new Set();
 function handSamples(actor,l,j){
   const skin=actor.children.find(m=>m.isSkinnedMesh&&m.material.name==='Peach fuzz');
   if(!skin){check(false,'找不到皮肤网格',l.kind,l.i);return}
   const b=skin.geometry.attributes.skinIndex;
   let ids=handIds.get(skin.geometry);
   if(!ids){
      ids=[];
      for(let i=0;i<b.count;i++)if([6,12].includes(b.getX(i)))ids.push(i);
      handIds.set(skin.geometry,ids)
   }
   actor.updateMatrixWorld(true);
   const a=actor.userData;
   check(!!a.serviceSet103&&skin.morphTargetInfluences[4]>.23,'岗位未绑定',l.i,l.kind);
   check(a.visitorDye.value===0,'游客花纹',l.i,l.kind);
   check(a.hatShadow103.value===+l.wear103.pieces.has('band'),'旧帽残留',l.i,l.kind);
   for(let i=0;i<ids.length;i+=9){
     r.points++;
     skin.getVertexPosition(ids[i],p).applyMatrix4(skin.matrixWorld);
     for(const w of walls.get(locKey(p.x,p.z))||blank){
        if(p.y<=w.bottom||p.y>=w.top||!hit(w,p.x,p.z,0))continue;
        const sig=l.i+'#'+w.kind;
        if(!noted.has(sig)){
           noted.add(sig);
           check(false,'手部与设施重叠',l.i,l.to,l.kind,j,w.kind,
              [p.x,p.y,p.z,w.x,w.bottom,w.z,w.top].map(v=>+v.toFixed(3)))
        }
     }
   }
 }
 try{
   state.peer=null;state.started=true;state.ride=null;state.travel='';state.seat=0;fxPreference='high';
   IslandClock.send({minutes:719,rate:0},false,true);
   const close=()=>group.children.filter(o=>o.visible&&o.name==='同行旅客');
   for(const l of Crowd10.posts){
      r.stations++;
      const kit=CounterWear103.select(l);
      check(kit&&kit.id>0,'未分类',l.kind,l.i);
      if(!kit)continue;
      r.represented[kit.name]=(r.represented[kit.name]||0)+1;
      if(l.post.start>719||l.post.end<=719)continue;
      r.active++;
      let seen=false,inspected=false;
      const x=l.x+sin(l.face)*1.676,z=l.z+cos(l.face)*1.676;
      P.x=x;P.z=z;P.y=l.h;P.yaw=-l.face;P.pitch=-.074;
      cam.position.set(x,l.h+1.586,z);cam.lookAt(l.x,l.h+1.222,l.z);cam.updateMatrixWorld(true);
      for(let j=0;j<samples.length;j++){
         state.time+=samples[j];Crowd10.update(state.time,.033);
         const s=Crowd10.list.find(v=>v.lane===l.i);
         if(!s)continue;
         seen=true;
         const near=close(),a=near.find(o=>hypot(o.position.x-s.x,o.position.y-s.y,o.position.z-s.z)<.014);
         r.maxNear=max(r.maxNear,near.length);
         r.maxRigs=max(r.maxRigs,group.children.filter(m=>m.name==='同行旅客').length);
         check(l.wear103===kit,'岗位变装',l.i,l.kind);
         if(!a)continue;
         r.visits++;handSamples(a,l,j);inspected=true
      }
      if(seen)r.seen++;if(inspected)r.close++;
      if(!inspected)r.occluded.push([l.i,l.to,l.kind,seen]);
      if(['明档主厨','礼宾接待','租艇员'].includes(l.kind))check(inspected,'重点柜台未呈现',l.kind,l.i)
   }
   check(r.maxNear<=4&&r.maxRigs<=6,'人物池超额',r.maxNear,r.maxRigs);
   check(r.active>40&&r.close>=r.active*.8&&r.points>12000,'有效采样不足',r.active,r.close,r.points);
   check(Object.keys(r.represented).length>=12,'岗位类型不足',r.represented)
 }finally{
   Object.assign(P,old.p);
   Object.assign(state,{seat:old.seat,travel:old.travel,started:old.started,peer:old.peer,time:old.time,ride:old.ride});
   fxPreference=old.quality;IslandClock.send({minutes:old.mins,rate:old.rate},false,true);
   cam.copy(old.cam);cam.updateMatrixWorld(true);Crowd10.update(state.time,0)
 }
 return r
})()
