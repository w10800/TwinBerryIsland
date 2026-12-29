(()=>{
 // Disposable in-game QA page only. No invitations, writes, messages or inputs.
 const M=WaterDate103,d=M.station;
 const out={failed:[],steps:0,shots:0,swim:0,choices:0,faces:0};
 if(state.joined||state.travel||state.ride||state.boat||Trips.active||state.modal){out.failed.push('请在离线空闲的检查页面运行');return out}
 const saved={...P},vis=[M.root,M.event,M.near,M.lamps].map(g=>g.visible);
 const f=x=>+x.toFixed(3),ok=(b,...msg)=>{if(!b&&out.failed.length<16)out.failed.push(msg)};
 const left=d.at[0],view=new T.PerspectiveCamera(55,innerWidth/innerHeight,.076,1200),p=new T.Vector3(),dir=new T.Vector3(),ray=new T.Raycaster();
 ray.camera=view;
 const flow={elapsed:-1,time:718,t:0,p:0,pick:[0,1],ready:[false,false],seat:0,view:0,paired:true,round:0};
 try{
   for(let [x,y,z] of [d.at,...d.poses]){
      ok(abs(surfaceAt(x,z,y)-y)<.055&&!solidAtFoot(x,z,y,.372,1.913,false),'站立',x,y,z);
      ok(safeSite(x,z,y,false,.45),'落点',x,z)
   }
   const legs=[[45,6.84],[42,5.91],[40.03,4.73],[38.816,4.742],[37.13,4.917],[36.598,5.528],[37.662,5.528],[37.13,4.917]];
   for(const reverse of [false,true]){
      const points=reverse?legs.slice().reverse():legs;
      place(...points[0],PI,0,surfaceAt(...points[0],.62));
      for(const [x,z] of points.slice(1)){
         const u=P.x,v=P.z,n=Math.ceil(hypot(x-u,z-v)/.065);
         for(let i=1;i<=n;i++){
            const tx=u+i*(x-u)/n,tz=v+i*(z-v)/n;
            const success=traverseGround(tx,tz);riseAndFall(.014);out.steps++;
            if(!success||solidAtFoot(P.x,P.z,P.y,.257,1.826,false)){ok(false,'步行',f(tx),f(tz));break}
         }
      }
   }
   for(let i=0;i<31;i++)for(let j=0;j<24;j++){
      const x=left-3.15+.209*i,z=8.693+.18*j;
      if(coast(x,z)<1)continue;
      ok(!solidAtFoot(x,z,surfaceAt(x,z,-.05),.274,1.833,false),'水面',x,z);
      out.swim++
   }
   d.enter(flow);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     flow.pick=[i,j];flow.round=4*i+j;flow.seat=(i+j)%2;
     for(const t of [-1,0,1.2,3.51,5.83,8.637,11.65,13.37,16.4,48]){
       flow.elapsed=t;flow.t=t+2;flow.time=718+flow.t;
       flow.p=clamp(t/d.duration,0,1);flow.ready=[t>=0,t>=0];
       d.update(flow,.016);out.choices++;M.root.updateWorldMatrix(true,true);
       ok(M.carriers.every((c,k)=>c.options[flow.pick[k]].visible&&c.options.filter(g=>g.visible).length===1),'灯型',i,j);
       ok(M.jewel.visible===(t>9.739),'贝壳',t);
       if(t>=3.51)for(let c of M.carriers){
         const a=c.craft.position;ok(abs(a.y-M.waterY(a.x,a.z,waveTime.value)-.011)<.002,'水线',i,j,t)
       }
       for(let k=0;k<d.views;k++){
          flow.view=k;
          const {eye,look,fov}=d.shot(flow);out.shots++;
          ok(cameraClear(...eye,.119),'机位',t,k,eye.map(f));
          view.position.set(...eye);view.lookAt(...look);view.fov=fov;view.updateProjectionMatrix();view.updateMatrixWorld();
          if(k===2)continue;
          for(const [x,y,z] of d.poses){
             p.set(x,y+1.627,z+.096);
             if(i===j){
               dir.subVectors(p,view.position);ray.far=dir.length()-.056;ray.set(view.position,dir.normalize());
               const wall=ray.intersectObjects([M.near,M.arch,M.lamps],true).find(h=>h.object.isMesh&&h.object.parent.visible);
               ok(!wall,'遮脸',t,k,wall?.object.name);out.faces++
             }
             p.project(view);
             ok(abs(p.x)<.95&&abs(p.y)<.95&&abs(p.z)<1,'双人构图',t,k)
          }
       }
     }
   }
 }finally{
   d.leave(flow);
   ok(!M.event.visible&&!M.jewel.visible,'离场');
   [M.root,M.event,M.near,M.lamps].forEach((g,i)=>g.visible=vis[i]);
   place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y)
 }
 return out
})()
