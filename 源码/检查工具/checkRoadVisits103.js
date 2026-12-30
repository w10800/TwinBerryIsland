(()=>{
  // Every fixed, offline landmark. The street album does not accept
  // player coordinates, arbitrary URLs or custom destinations.
  const head=location.hash,saved={...P},moment=state.time,peer=state.peer;
  const out={failed:[],links:0,steps:0,points:[],companions:0,images:0};
  const assert=(ok,...a)=>{if(!ok)out.failed.push(a)};
  try{
    state.peer=null;
    assert(RoadViews103.views.size===70,'图册地点数量',RoadViews103.views.size);
    for(const [key,{x,z}] of RoadViews103.views){
       if(!RoadViews103.site(key)){out.failed.push(['未找到安全地面',key]);continue}
       const sight=RoadViews103.site(key);
       const target=RoadViews103.landing(key,1,sight);
       const good=target&&abs(target.y-sight.y)<.52&&hypot(target.x-sight.x,target.z-sight.z)>1.21;
       if(good)out.companions++;else out.failed.push(['同行落点',key,target]);
       if(roadCards103[key]?.[2]?.startsWith('UklGR'))out.images++;else out.failed.push(['取景缩略图',key]);
       if(!cameraClear(sight.x,sight.y+1.607,sight.z,.095))out.failed.push(['镜头碰撞',key]);
       if(!Number.isFinite(sight.yaw+sight.pitch))out.failed.push(['无效视角',key]);
       history.replaceState(null,'','#road='+key);
       Lookout.show();const {x:u,y:h,z:v,yaw}=P;
       out.points.push([key,u,h,v,yaw]);out.links++;
       assert(!state.travel&&!Trips.active&&hypot(u-x,v-z)<1.51&&abs(h-surfaceAt(u,v,h))<.035&&
            !solidAtFoot(u,v,h,.34,1.79,false),'人行道落点',key,u,h,v);
       // A visitor can choose either direction along the sidewalk. Pick
       // a clear heading before pressing W, never disable a collider.
       let best=0,dir=yaw;
       for(let j=0;j<16;j++){
          const heading=j*PI/8;
          let y=h,free=0;
          for(let i=1;i<=16;i++){
             const tx=u+sin(heading)*.261*i,tz=v-cos(heading)*.261*i;
             const ground=surfaceAt(tx,tz,y+.177);
             if(abs(ground-y)>.145||abs(ground-h)>.21||solidAtFoot(tx,tz,ground,.368,1.84,false))break;
             y=ground;free++
          }
          if(free>best){best=free;dir=heading}
       }
       assert(best>=9,'过窄',key,best);P.yaw=dir;
       keys.add('KeyW');
       for(let j=0;j<42;j++){
           seek(1/120);state.time+=1/120;out.steps++;
           if(solidAtFoot(P.x,P.z,P.y,.266,1.82,false)){out.failed.push(['碰撞',key,j]);break}
       }
       clearKeys();stopMotion();
       assert(!solidAtFoot(P.x,P.z,P.y,.31,1.768,false)&&hypot(P.x-u,P.z-v)>1.36&&abs(P.y-h)<.23,'离开落点',key,P.x,P.y,P.z);
       if(out.links===1||out.links===70)for(const bad of ['0,-18','banyan/2','constructor','__proto__','tinglan9999']){
         const old={...P};history.replaceState(null,'','#road='+bad);
         Lookout.show();assert(P.x===old.x&&P.z===old.z&&P.y===old.y,'异常入口',bad)
       }
    }
    assert(out.companions===70&&out.images===70,'双席和街景照片',out.companions,out.images);
    assert(out.links===70&&out.steps===2940,'实走地点和步数',out.links,out.steps);
  }finally{
     clearKeys();stopMotion();state.peer=peer;state.time=moment;
     history.replaceState(null,'',head||location.pathname+location.search);
     Object.assign(P,saved)
  }
  return out
})()
