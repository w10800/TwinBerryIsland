(()=>{
 // Evaluate in the gameplay closure once. Pause only dynamic contacts
 // during the walk sweeps; no road, tree, sign or post is removed.
 const J=StreetSignals10,S=SlowStreets10,T10=Traffic10;
 const {abs,hypot,min,max,ceil}=Math;
 const summary={checks:0,groups:0,approaches:0,live:0,added:0,addedArrows:0,islands:0,masts:0,
    activeCenters:0,centerLights:0,lit:0,walks:0,samples:0,sweeps:0,lamps:0,hubPassages:0,
    maxRise:0,minSetback:99,minCar:1e4,peakActive:0,peakWells:0};
 const cur={...P},saved={...state},failed=[],issues={},byTown={};
 const sources=['traffic','road','greenway','liner','coastRide','riverRide','guests','passRoad','ferries','pearlCruise','orchard'];
 const held=sources.map(k=>partial9[k]);
 const check=(yes,tag,...values)=>{
   summary.checks++;
   if(!yes){
     issues[tag]=(issues[tag]||0)+1;
     if(failed.length<26)failed.push([tag,...values])
   }
   return !!yes
 };
 const testCamera=new T.PerspectiveCamera(65,16/9,.11,5000),eye=new T.Matrix4();
 const restore=new Map(),round=v=>Math.round(v*1000)/1000;
 function walk(t,x,z,X,Z,wide){
    const q=t.q,y=q.streetY(x,z),N=ceil(hypot(X-x,Z-z)/.146);
    place(x,z,0,0,surfaceAt(x,z,y));P.yaw=Math.atan2(X-x,z-Z);
    let done=true;
    for(let k=0;k<=N;k++){
       const a=x+(X-x)*k/N,b=z+(Z-z)*k/N,last=P.y;
       const ok=!k||traverseGround(a,b),d=hypot(P.x-a,P.z-b);
       const hit=solidAtFoot(a,b,P.y,.307,1.86,false);
       if(!check(ok&&!hit&&d<.066&&abs(last-P.y)<.336,'walking',q.key,t.n?.x,t.n?.z,wide,round(a),round(b),hit?.kind||hit,hit?.x,hit?.z,round(P.y-last))){
          done=false;break
       }
       summary.samples++;summary.maxRise=max(summary.maxRise,abs(last-P.y))
    }
    if(done)summary.walks++
 }
 try{
   for(const k of sources)partial9[k]=null;
   state.peer=null;state.seat=0;state.travel='';state.boat=false;state.ride=null;
   for(const g of J.groups){
     const {q,n,city,legs}=g;
     const hub=!n.v.j&&!n.h.j;
     summary.groups++;if(hub)summary.centerLights+=legs.length;
     const entry=byTown[q.key]??={approaches:0,live:0,added:0};
     check(!n.junction10&&n.motor,'bad area',q.key,n.x,n.z);
     restore.set(city,city.clock);
     for(const t of legs){
       summary.approaches++;entry.approaches++;
       if(t.gate){summary.live++;entry.live++}
       if(!t.existing){summary.added++;entry.added++}
       if(t.island)summary.islands++;
       summary.addedArrows+=t.addedArrows;
       const {r,s,side,walk:d,dir,R,post}=t;
       check(s.zebras.includes(d)&&s.motor,'mark on nonmotor',q.key,d);
       check(t.span>=2.5&&t.span<=3.1,'span',q.key,t.span);
       const clearance=dir*(d-t.stop)-t.span*.5;
       summary.minSetback=min(summary.minSetback,clearance);
       check(clearance>.31,'setback',q.key,clearance);
       check(post,'unsupported arm',q.key,n.x,n.z,dir);
       if(!post)continue;
       const {x,y,z,head}=post;
       summary.masts++;
       check(abs(surfaceAt(x,z,y)-y)<.077,'footing',q.key,x,z);
       check(head.y-y>5.1&&head.y-y<5.7,'headroom',q.key,x,z);
       const sidePos=side*((r.orientation?z:x)-r.cross-r.bend(post.station));
       check(sidePos>2.85,'in traffic',q.key,x,z,sidePos);
       const width=r.j?max(R+.957,r.width*.5-2.08):S.pavement(q,r,d);
       for(let w of [-.734,0,.734]){
          const a=S.at(r,d+w,-width),b=S.at(r,d+w,width);
          walk(t,a.x,a.z,b.x,b.z,w);walk(t,b.x,b.z,a.x,a.z,w)
       }
     }
     testCamera.position.set(n.x, q.streetY(n.x,n.z)+2,n.z);
     for(let dt=0;dt<24;dt+=.5){
       city.clock=dt;J.refresh(testCamera,2);
       let axis=-1;
       for(const t of legs){
         const p=T10.phase(t.source,dt),id=p<9?2:p<11?1:0,index=J.active.indexOf(t.post);
         if(id===2){check(axis===-1||axis===+t.r.orientation,'conflicting green',q.key,n.x,n.z);axis=+t.r.orientation}
         const mat=J.lamp.instanceColor;
         if(check(index>=0,'missing visible lamp',q.key,n.x,n.z)){
           const [a,b]=[mat.getX(index),mat.getY(index)];
           const active=b>1?2:b>.43?1:0;
           check(active===id,'aspect',q.key,n.x,n.z,dt,id,active);summary.lit++;
           J.lamp.getMatrixAt(index,eye);
           check(eye.elements.every(Number.isFinite),'matrix',q.key)
         }
       }
     }
     city.clock=restore.get(city);summary.peakActive=max(summary.peakActive,J.active.length);
     summary.peakWells=max(summary.peakWells,J.tree.count)
   }
   for(const city of T10.cities){
     const q=city.q;
     for(const [x,z] of q.lights){
       const h=q.streetY(x,z);
       check(h-surfaceAt(x,z,h)<.06,'lamp gap',q.key,x,z);summary.lamps++
     }
     const cx=q.x+22.15;
     for(let v=22.11;v<=26.71;v+=.183){
       check(!solidAtFoot(cx,q.z+v,q.G,.398,1.846,false),'directory',q.key,v);
       summary.hubPassages++
     }
     const posts=J.supports.filter(p=>p.t.q===q);
     for(const loop of city.loops){
       for(const gate of loop.gates){
         const n=q.slow10.nodes.find(t=>t.x===gate.x&&t.z===gate.z);
         if(!n)continue;
         if(!n.h.j&&!n.v.j)summary.activeCenters++;
         if(n.junction10||!n.main||(n.h.j||n.v.j)&&n.edges.filter(e=>e.motor).length<3)continue;
         const t=J.lanes.find(t=>t.gate===gate);
         if(!check(t,'uncontrolled',q.key,n.x,n.z))continue;
         const p=T10.pose(loop,gate.d,{});
         check(abs((gate.h?p.x:p.z)-t.stop)<.012,'gate station',q.key,n.x,n.z);
       }
       const p={spec:T10.types[4]};
       for(let j=0;j<loop.length;j+=.493){
         T10.pose(loop,j,p);summary.sweeps++;
         for(let k of posts){
            const x=p.x-k.x,z=p.z-k.z;
            if(abs(x)>6.1||abs(z)>6.1)continue;
            const u=max(0,abs(x*p.tx+z*p.tz)-p.spec.hl),v=max(0,abs(x*p.tz-z*p.tx)-p.spec.hw);
            summary.minCar=min(summary.minCar,hypot(u,v));check(hypot(u,v)>.208,'vehicle clearance',q.key,k.x,k.z)
         }
       }
     }
   }
   // The main-road contractor now paints its own zebra approaches, so
   // count all furnished crossings including the integral ones.
   check(summary.masts===summary.approaches&&summary.masts>=500&&summary.live>=240&&
      summary.walks===6*summary.approaches,'coverage',summary.masts,summary.walks);
   check(issues.walking===undefined,'crossing continuity')
 }finally{
   for(let [city,clock] of restore)city.clock=clock;
   for(let [k,v] of sources.entries())partial9[v]=held[k];
   place(cur.x,cur.z,cur.yaw,cur.pitch,cur.y);Object.assign(state,saved);
   J.refresh(cam,2,true)
 }
 return {summary,failed,issues,byTown}
})()
