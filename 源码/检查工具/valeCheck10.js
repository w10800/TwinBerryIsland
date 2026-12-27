(()=>{
 if(Trips.active||state.travel||state.modal||state.joined||state.airborne)return {failed:['请在离线页面关闭活动后验收']};
 const F=PocketVale10,old={...P},eye=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov;
 const saved={started:state.started,peer:state.peer,seat:state.seat,nav:state.nav,time:state.time,warp:state.warp,nearest:state.nearest},moving=partial9.traffic;
 const failed=[],views=[],legs=[],checks={},f=n=>Math.round(n*1000)/1000,pt=a=>[f(a.x),f(a.y),f(a.z)];
 const D=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 let steps=0,peak=0,ground=0,routes=0,contacts=0,frames=0,shots=0,joints=0,trees=0,mesh=0,cameras=0,shallow=0;
 const check=(ok,k,...args)=>{if(ok)return;checks[k]=(checks[k]||0)+1;if(failed.length<22&&checks[k]<=5)failed.push([k,...args])};
 const test=(x,z,y)=>solidAtFoot(x,z,y,bodyRadius,bodyHeight,false);
 function walk(name,points){
    const a=points[0];
    place(a.x,a.z,0,0,a.y);
    let distance=0;
    for(let i=1;i<points.length;i++){
       const p=points[i-1],q=points[i],len=D(p,q),n=Math.ceil(len/.131);
       if(!n)continue;
       distance+=len;P.yaw=Math.atan2(q.x-p.x,p.z-q.z);
       for(let j=1;j<=n;j++){
          const t=j/n,Y=P.y,x=p.x+t*(q.x-p.x),z=p.z+t*(q.z-p.z),y=p.y+t*(q.y-p.y),ok=traverseGround(x,z);
          const gap=abs(P.y-y);
          if(!ok||!grounded||gap>.227||hypot(x-P.x,z-P.z)>.022){
             const h=supportAt(x,z,y),b=test(x,z,h);
             check(false,'步行',name,i,pt(P),pt({x,y,z}),f(h),b?.kind||b,b?.x&&pt({x:b.x,y:b.top,z:b.z}));
             return
          }
          peak=max(peak,abs(P.y-Y));ground=max(ground,gap);steps++
       }
    }
    routes++;if(name.includes('→'))legs.push([name,f(distance)])
 }
 function lens(label){
    Trips.lens(state.time,.038);
    const p=cam.position,h=surfaceAt(p.x,p.z,p.y-.192);
    const hit=solidAtFoot(p.x,p.z,p.y-.088,.077,.174,false);
    check(!hit&&h<p.y-.081&&Number.isFinite(p.x+p.y+p.z+cam.fov),'取景',label,pt(p),f(h),hit?.kind||hit);
    cameras++
 }
 try{
    state.peer=null;state.started=true;state.nav='';state.seat=0;clearKeys();
    // Only the offline static sweep parks moving cars on the three city
    // crossings. The valley lies clear of all driving lanes.
    partial9.traffic=null;
    for(let r of F.routes){
       for(let side of [-.727,0,.727]){
          const p=r.pts.map(a=>({x:a.x+a.nx*side,y:a.y,z:a.z+a.nz*side}));
          walk(r.id+' '+side,p);walk(r.id+' 返 '+side,p.slice().reverse())
       }
       for(let p of r.pts){
          check(F.reserved(p.x,p.z,.26),'树木净空',r.id,pt(p));contacts++
       }
    }
    const G=IslandLines10.survey();
    for(let [a,b,line] of F.itinerary){
       const x=G.stops.get(a),y=G.stops.get(b);
       const fwd=x?.edges.find(e=>e.to===y&&!e.line);
       const back=y?.edges.find(e=>e.to===x&&!e.line);
       check(!!fwd&&!!back,'往返路网',a,b);
       if(!fwd||!back)continue;
       walk(a+'→'+b,fwd.points);walk(b+'→'+a,back.points);joints+=2
    }
    for(let m of F.marks)for(let [a,b] of [['wardsail',m.id],[m.id,'wardsail']]){
       const plan=IslandLines10.find(b,IslandLines10.station(a));
       check(plan&&!plan.direct&&!plan.services.length,'站点',a,b)
    }
    partial9.traffic=moving;
    for(let q of F.run){
       check(q.y>groundY(q.x,q.z)+.012,'水线',pt(q));
       if(q.l<F.input.l||q.l>F.sink)continue;
       for(let k of [-.644,0,.644]){
          const x=q.x+q.w*q.nx*k,z=q.z+q.w*q.nz*k;
          const h=supportAt(x,z,q.y,.113);
          check(h<q.y+.012&&h>q.y-.411,'叶舟水深',pt(q),k,f(h));shallow++
       }
    }
    for(let t of F.woods){
       const hit=solidAtFoot(t.x,t.z,t.y+.243,.019,1,false);
       check(hit&&hit.kind==='trunk','树脚',pt(t),hit?.kind||hit);trees++
    }
    for(let m of F.marks){
       for(let i of [0,1]){
          const p=warpSite(m.id,i);check(p&&D(p,m.p)<2.32&&abs(p.y-m.p.y)<.164,'双人落地',m.id,i,p&&pt(p))
       }
       place(m.p.x,m.p.z,0,0,m.p.y);
       discover();check(state.nearest===m.a,'地标优先级',m.id,state.nearest?.label);
       m.a.fn();const s=Trips.active;
       check(s&&F.live.active===s,'进入',m.id);if(!s)continue;
       F.update(state.time,.025);Trips.tick(.025);lens(m.id);views.push([m.id,pt(P),pt(cam.position)]);
       if(m.id==='valeWing'){
          Trips.press('Space');check(s.n===0,'误认');
          for(let k of ['KeyC','KeyQ','KeyQ']){
             Trips.press(k);Trips.press('Space');Trips.tick(.082);lens(m.id)
          }
          shots=s.n;check(s.n===3,'辨认三种蝴蝶',s.n)
       }else if(m.id==='valeNest'){
          Trips.press('Space');check(F.live.drift>0,'拨铃');
          for(let i=0;i<2;i++){Trips.press('KeyC');Trips.tick(.025);lens(m.id)}
       }else{
          Trips.press('Space');let j=0;
          while(!s.done&&j<1790){
             const v=F.pickups[s.i],axis=v?clamp((s.side-v.s)*12,-1,1):0;
             s.t+=.048;s.tick(.048,{h:axis,v:0});F.update(s.t,.048);
             if(j%20===0)Trips.press('KeyC');
             lens(m.id+' '+f(s.d));frames++;j++;
          }
          check(s.done&&s.n===7,'送种子',s.n,s.d);
          Trips.press('Space');check(!s.done&&s.i===0&&s.paused,'复位')
       }
       Trips.press('KeyE');check(!Trips.active&&!F.live.active&&D(P,m.p)<.11,'离开',m.id)
    }
    F.root.traverse(o=>{
       const g=o.geometry;if(!g)return;mesh++;
       for(let a of Object.values(g.attributes))check(a.array.every(Number.isFinite),'非有限数值',o.name);
       if(g.index)check(g.index.array.every(i=>i<g.attributes.position.count),'无效索引',o.name)
    });
    check(F.marks.length===3&&F.woods.length>24&&F.flowers.length>320&&F.run.length>130,'覆盖');
 } finally{
    if(Trips.active)Trips.leave(true);
    partial9.traffic=moving;state.peer=null;clearKeys();place(old.x,old.z,old.yaw,old.pitch,old.y);
    Object.assign(state,saved);cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);F.update(state.time,0)
 }
 return {failed,checks,steps,peak:f(peak),ground:f(ground),routes,joints,trees,contacts,legs,views,frames,shots,mesh,cameras,shallow,
   metres:f(F.routes.reduce((k,r)=>k+r.len,0)),river:f(F.sink-F.input.l),stones:F.stones.length,flowers:F.flowers.length}
})()
