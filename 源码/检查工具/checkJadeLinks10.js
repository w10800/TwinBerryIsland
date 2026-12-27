(()=>{
 // Evaluate once in the assembled game's scope, on an idle offline test
 // character, with the normal incline cabin available between platforms.
 const L=IslandLines10,G=Connections10,J=JadeWest10,net=L.survey(),N=net.stops;
 if(state.joined||state.ride||state.modal||Trips.active||state.travel||state.boat||state.airborne||G.active||dialogueNPC)
    return {failed:['请在离线测试场景、角色静止且未进入活动和导航时执行。']};
 const before={...P},old={seat:state.seat,nav:state.nav,peer:state.peer,time:state.time,nearest:state.nearest,started:state.started};
 const saved={},soundOn=sound.enabled,eye=cam.position.clone(),modes=['road','greenway','liner','coastRide','riverRide','traffic'];
 const R={failed:[],lifts:0,doors:0,views:0,nodes:0,walks:0,samples:0,metres:0,plans:0,peakStep:0,gradeError:0,footGap:0,runs:[]};
 const fail=(...args)=>{if(R.failed.length<48)R.failed.push(args)};
 const round=x=>Math.round(x*1000)/1000;
 const fmt=p=>p&&[p.x,p.y??p.level,p.z].map(round);
 const side=p=>p.id.startsWith('jadeWalk10_');
 const ids=[...J.lots.map(p=>p.id),...J.views.map(p=>p.id)];
 const all=new Set([...ids,'wardjade','starPine10','starEast10']);
 for(let p of N.values())if(side(p))all.add(p.id);
 const expect=(a,...args)=>{if(!a)fail(...args)};
 const edges=net.walks.filter(e=>side(e.from)||side(e.to));
 function trace(e){
   const {from,to,points}=e;
   expect(!e.line&&!e.heading&&e.metres>0&&Number.isFinite(e.seconds),'非法步行边',from.id,to.id);
   expect(to.edges.some(r=>r.to===from&&!r.line&&Math.abs(r.metres-e.metres)<.002),'缺返程',from.id,to.id);
   place(from.x,from.z,0,0,from.y);
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],n=Math.ceil(L.gap(a,b)/.129);
     P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
     for(let j=1;j<=n;j++){
       const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t;
       const prev=P.y,ok=traverseGround(x,z);
       const h=walkSupport10(x,z,P.y,bodyRadius),hit=solidAtFoot(x,z,P.y);
       const air=Math.abs(h-P.y),err=Math.abs(y-P.y),rise=Math.abs(prev-P.y);
       R.samples++;R.footGap=Math.max(R.footGap,air);R.peakStep=Math.max(R.peakStep,rise);R.gradeError=Math.max(R.gradeError,err);
       if(!ok||hit||!grounded||!Number.isFinite(h+P.y+y)||air>.028||rise>stepLimit+.001||err>.347||Math.hypot(x-P.x,z-P.z)>.006){
         fail('轨迹',from.id,to.id,i,fmt(P),fmt({x,y,z}),round(h),hit?.kind||hit||null,ok,grounded);return
       }
     }
   }
   expect(Math.abs(P.y-to.y)<.157,'落点',from.id,to.id,P.y,to.y);
   R.walks++;R.metres+=e.metres
 }
 function follow(a,b,slot){
   clearKeys();G.cancel();state.seat=slot;
   const p=warpSite(a,slot),end=L.station(b);
   if(!p||!end){fail('起讫缺失',a,b);return}
   place(p.x,p.z,p.yaw,p.pitch,p.y);cam.position.set(P.x,P.y+1.63,P.z);
   if(!G.start(b)||!G.active||G.active.plan.direct||G.active.plan.services.some(e=>e.line.kind!=='jadeIncline10')){fail('非本地路线',a,b);return}
   let n=0,dist=0,wait=0,peak=0;
   while(G.active&&++n<30000){
     G.update();if(!G.active)break;
     const aim=G.target();
     const next=G.action();
     if(next){
        clearKeys();next.fn();
        if(Trips.active?.kind!=='jadeIncline10'){fail('斜梯未启动',a,b);break}
        R.lifts++;
        let j=0;while(Trips.active&&++j<821){state.time+=.054;Trips.tick(.054)}
        if(Trips.active){fail('斜梯未到站',a,b);Trips.leave(true);break}
        cam.position.set(P.x,P.y+1.63,P.z);wait=0;continue
     }
     if(!aim){fail('指引中断',a,b);break}
     const x=P.x,z=P.z;
     keys.add('KeyW');P.yaw=Math.atan2(aim.x-x,z-aim.z);
     state.time+=.041;seek(.041);
     cam.position.set(P.x,P.y+1.63,P.z);
     const run=Math.hypot(x-P.x,z-P.z),hit=solidAtFoot(P.x,P.z,P.y);
     const airborne=Math.abs(P.y-walkSupport10(P.x,P.z,P.y,bodyRadius));
     peak=Math.max(peak,airborne);dist+=run;wait=run<.014?wait+1:0;
     if(wait>30||hit||!grounded||state.swim||airborne>.033){
        fail('实际导航',a,b,fmt(P),fmt(aim),aim.name,wait,hit?.kind||hit||null,round(airborne));return
     }
   }
   const delta=L.gap(P,end);
   expect(!G.active&&n<30000&&delta<2.113&&Math.abs(P.y-end.y)<1.18,'终点未达',a,b,n,fmt(P),fmt(end));
   R.runs.push({a,b,slot,n,metres:round(dist),delta:round(delta),peak:round(peak)})
 }
 try{
   state.peer=null;sound.enabled=false;clearKeys();
   for(let k of modes){saved[k]=partial9[k];partial9[k]=null}
   expect(J.lots.length===33&&J.views.length===3,'入口数');
   for(let p of [...J.lots,...J.views]){
     const dest=p.door||p,q=N.get(p.id);
     expect(q&&!q.side&&L.gap(q,dest)<.049&&Math.abs(q.y-dest.y)<.06,'站门不合',p.id,fmt(q),fmt(dest));
     if(p.door)R.doors++;else R.views++
   }
   const reached=new Set(['wardjade']);
   for(let id of reached)for(let e of N.get(id)?.edges||[]){
      if(!e.line&&(side(e.from)||side(e.to))&&all.has(e.to.id))reached.add(e.to.id)
   }
   R.nodes=reached.size;
   for(let id of all)expect(reached.has(id),'步行断点',id);
   for(let id of ids)for(let origin of ['wardjade','starEast10','starPine10'])for(let [a,b] of [[origin,id],[id,origin]]){
     const plan=L.find(b,L.station(a));
     expect(plan&&!plan.direct&&plan.legs.every(e=>!e.heading&&(e.line?e.line.kind==='jadeIncline10'&&L.points(e).length>=2:e.points?.length>=2)),'路线回退',a,b);R.plans++
   }
   for(let e of edges)trace(e);
   const stages=[
     ['wardjade','jwA5'],['jwA6','jwB6'],['jwB3','jwC7'],['jwC1','jwD1'],
     ['jwD2','jwE1'],['jwE3','jwE6'],['jwE4','wardjade'],['jwP1','jadeWestView0'],
     ['jadeWestView1','jadeWestView2'],['jadeWestView2','starEast10'],['starEast10','jwE5'],
     ['jwC7','wardjade'],['wardjade','jwP1'],['starPine10','jwE6'],['jwA2','wardjade'],
     ['jwE6','starPine10'],['starEast10','jadeWestView1'],['jadeWestView0','jwP1']
   ];
   // Every individual threshold is reached by the live guidance cursor
   // as well as by the exact forward and reverse collision sweeps.
   for(const group of Object.values(J.groups)){
     for(let i=1;i<group.length;i++)stages.push([group[i-1].id,group[i].id],[group[i].id,group[i-1].id])
   }
   for(let [i,[a,b]] of stages.entries())follow(a,b,i%2);
   for(let id of ids)expect(R.runs.some(t=>t.b===id)&&R.runs.some(t=>t.a===id),'实走未覆盖',id)
 }catch(e){fail('异常',String(e),e.stack?.slice(0,410))}
 finally{
   clearKeys();G.cancel();Object.assign(partial9,saved);Object.assign(state,old);
   sound.enabled=soundOn;place(before.x,before.z,before.yaw,before.pitch,before.y);
   state.nearest=old.nearest;cam.position.copy(eye)
 }
 for(let k of ['metres','footGap','peakStep','gradeError'])R[k]=round(R[k]);
 return R
})()
