(()=>{
 // Browser-side integration check for the three crowd budgets. Test
 // real sidewalks, actor feet and live availability. Runs in an offline
 // scene and restores users, clock, sound and camera before returning.
 const R={checks:0,frames:0,dry:0,feet:0,paired:0,stops:0,stats:[],gear:[],errors:{},failed:[]};
 const {abs,min,max,hypot}=Math;
 const check=(ok,k,...args)=>{
   R.checks++;if(ok)return;
   R.errors[k]=(R.errors[k]||0)+1;
   if(R.failed.length<18)R.failed.push([k,...args])
 };
 const K=IslandClock,clock=K.minutes,rate=K.rate,quality=fxPreference,oldP={...P},eye=cam.position.clone();
 const prev={started:state.started,peer:state.peer,time:state.time,seat:state.seat,travel:state.travel,ride:state.ride};
 const soundOn=sound.enabled;
 const root=scene.getObjectByName('海风街坊 · 步行与候客');
 const pads=root?.getObjectByName('街坊 · 脚下');
 const B=Crowd10,round=x=>Math.round(x*1000)/1000,point=new V();
 const cache=new Map();
 function feet(model){
    const m=model.children.find(o=>o.material?.name==='Hand-sewn linen');
    if(!m)return;
    let ids=cache.get(m.geometry);
    if(!ids){
       const a=m.geometry.attributes;
       ids=[];
       for(let i=0;i<a.position.count;i++){
          const k=a.skinIndex.getX(i);
          if((k===9||k===15)&&a.position.getY(i)<.021)ids.push(i)
       }
       cache.set(m.geometry,ids)
    }
    check(ids.length>10,'sole geometry');
    // Match the renderer's attachment pass. updateWorldMatrix alone
    // skips SkinnedMesh.updateMatrixWorld and leaves the inverse bind in
    // the previous frame. Applying matrixWorld then adds the root twice.
    model.updateWorldMatrix(true,false);model.updateMatrixWorld(true);m.skeleton.update();
    let low=1e6;
    for(const id of ids){
       m.getVertexPosition(id,point).applyMatrix4(m.matrixWorld);
       let f=supportAt(point.x,point.z,model.position.y,.058);
       if(abs(f-model.position.y)>.159)f=model.position.y;
       low=min(low,point.y-f)
    }
    check(low>-.144&&low<.133,'shoe gap',round(low),round(model.position.x),round(model.position.z));
    R.feet++
 }
 function visit(name,x,y,z,tier,minute){
    K.send({minutes:minute,rate:0},false,true);
    place(x,z,0,0,y);state.time+=.728;
    let local=0,total=0,peak=0,close=0,workers=0;
    const light=liteDevice||tier==='light';
    for(let j=0;j<17;j++){
       state.time+=.068;
       state.peer={x:P.x+.72,z:P.z-3.482+.294*j,y:P.y,mode:'步行'};
       cam.position.set(P.x,P.y+1.62,P.z);
       Guests9.update(state.time,.068);B.update(state.time,.068);
       const near=B.list.filter(o=>hypot(o.x-P.x,o.z-P.z,o.y-P.y)<44.1);
       local+=near.length;total+=B.count;peak=max(peak,B.count);close=max(close,B.close);
       workers+=near.filter(o=>o.kind==='店员').length;
       check(B.count<=(light?16:36)&&B.close<=(light?2:4),'budget',tier,name,B.count,B.close);
       if(B.count)check(pads&&pads.count===B.count*3,'support shadows',name,B.count,pads?.count);
       for(const c of near){
          const d=hypot(c.x-P.x,c.z-P.z),buddy=hypot(c.x-state.peer.x,c.z-state.peer.z);
          if(abs(c.y-P.y)<1.66)check(min(d,buddy)>.554,'personal',name,c.lane,round(d),round(buddy));
          const barrier=solidAtFoot(c.x,c.z,c.y,.266,1.822,false);
          check(!barrier||barrier.kind==='seat','physical walker',name,c.lane,barrier?.kind||barrier);
          check(abs(supportAt(c.x,c.z,c.y,.266)-c.y)<.178,'paving',name,c.lane);
          R.paired++
       }
       for(const o of root.children){
          if(!o.visible||o.name!=='同行旅客')continue;
          check(o.userData.flotation===false,'land vest',name,o.name);
          if(j===4||j===14)feet(o);
          R.dry++
       }
       R.frames++
    }
    const row={name,tier,minute,local:round(local/17),total:round(total/17),peak,close,workers:round(workers/17)};
    R.stats.push(row);return row
 }
 try{
    state.started=true;state.seat=0;state.peer=null;state.ride=null;state.travel='';sound.enabled=false;
    clearKeys();Guests9.clear();
    check(!!root&&!!pads,'groups');
    for(const a of people){
       if(a.type!=='coach')continue;
       R.gear.push([a.name,!!a.model.root.userData.flotation]);
       if(a.name.includes('晨跑'))check(!a.model.root.userData.flotation,'running coach');
       if(a.name.includes('皮艇')||a.name.includes('驻波'))check(a.model.root.userData.flotation,'water coach')
    }
    for(const tier of ['light','high','ultra']){
       fxPreference=tier;
       for(const [name,x,y,z,minute] of [['灯市',927.78,1.719,-502.05,1118],['商业街',1971,1.964,-942,836],
          ['港区',21,1.74,-307,758],['候机',2702,1.764,-95,790]]){
          const busy=visit(name,x,y,z,tier,minute);
          const sleep=visit(name,x,y,z,tier,156);
          if(name!=='候机')check(sleep.local<busy.local*.55,'dawn crowd',name,tier,busy.local,sleep.local);
          if(name==='灯市')check(busy.local>=4&&sleep.local===0,'market after hours',name,tier,busy.local,sleep.local);
          if(name==='商业街')check(sleep.workers===0,'clerks after hours',tier,sleep.workers);
          R.stops++
       }
    }
    check(R.feet>0&&R.dry>0&&R.paired>0,'actors in range')
 }finally{
    Guests9.clear();K.send({minutes:clock,rate},false,true);
    fxPreference=quality;sound.enabled=soundOn;Object.assign(state,prev);
    place(oldP.x,oldP.z,oldP.yaw,oldP.pitch,oldP.y);
    cam.position.copy(eye);Guests9.update(state.time,0);Crowd10.update(state.time,0)
 }
 return R
})()
