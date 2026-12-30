(()=>{
 // The disposable page is stationary. Remove dynamic contacts only.
 // Terrain, clipped slabs, screens, railings, posts and trunks stay active.
 const previous={...P},peer=state.peer,seat=state.seat,nav=state.nav,pose=cam.position.clone(),rotation=cam.quaternion.clone(),lens=cam.fov;
 const moving=['traffic','road','greenway','liner','coastRide','riverRide','guests'],saved=moving.map(k=>partial9[k]);
 const failed=[],issues={},examples={};
 let checks=0,key='';
 const r=n=>Number.isFinite(n)?+n.toFixed(5):String(n);
 const test=(ok,id,...detail)=>{
    checks++;
    if(ok)return true;
    const row=[key,id,...detail];
    if(!examples[id])examples[id]=row;
    issues[id]=(issues[id]||0)+1;
    if(failed.length<18)failed.push(row);return false
 };
 function start(){
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    clearKeys();stopMotion();state.peer=null;state.seat=0;state.nav='';state.travel='';state.boat=false;
    for(const id of moving)if(partial9[id])partial9[id]=null
 }
 function restore(){
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    for(let j=0;j<moving.length;j++)if(saved[j])partial9[moving[j]]=saved[j];
    state.peer=peer;state.seat=seat;state.nav=nav;clearKeys();
    place(previous.x,previous.z,previous.yaw,previous.pitch,previous.y);
    cam.position.copy(pose);cam.quaternion.copy(rotation);cam.fov=lens;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 function scan(root,keep=()=>true){
   // Index the actual displayed triangles, not a second copy of the survey.
   const cells=new Map(),key=(x,z)=>Math.floor(x/6)*4096+Math.floor(z/6);
   root.updateWorldMatrix(true,true);
   root.traverse(o=>{
     const g=o.geometry;if(!g||o.isInstancedMesh||!o.isMesh||!keep(o))return;
     const pos=g.attributes.position,ix=g.index,zone=g.attributes.zone100;
     const A=new V(),B=new V(),C=new V(),load=(p,j)=>p.fromBufferAttribute(pos,ix?ix.getX(j):j).applyMatrix4(o.matrixWorld);
     for(let j=0;j<(ix||pos).count;j+=3){
       const style=zone?.getX(ix?ix.getX(j):j);
       if(zone&&style> -1.5)continue;
       load(A,j);load(B,j+1);load(C,j+2);
       const u=B.x-A.x,v=B.z-A.z,w=C.x-A.x,r=C.z-A.z,d=u*r-w*v;
       if(abs(d)<.000001)continue;
       const f={x:A.x,y:A.y,z:A.z,u,v,w,r,a:B.y-A.y,b:C.y-A.y,inv:1/d,style};
       for(let i=Math.floor(min(A.x,B.x,C.x)/6);i<=Math.floor(max(A.x,B.x,C.x)/6);i++)
       for(let k=Math.floor(min(A.z,B.z,C.z)/6);k<=Math.floor(max(A.z,B.z,C.z)/6);k++){
          const id=i*4096+k;
          if(!cells.has(id))cells.set(id,[]);
          cells.get(id).push(f)
       }
     }
   });
   return (x,z,ref,filter)=>{
     let err=Infinity,y=-1e6;
     const list=cells.get(key(x,z));if(!list)return y;
     for(const f of list){
        if(filter!=null&&filter!==f.style)continue;
        const u=x-f.x,v=z-f.z,dx=(f.r*u-f.w*v)*f.inv,dz=(f.u*v-f.v*u)*f.inv;
        if(dx<-.00008||dz<-.00008||dx+dz>1.00008)continue;
        const h=f.y+f.a*dx+f.b*dz;
        if(abs(h-ref)<err){y=h;err=abs(h-ref)}
     }
     return y
   }
 }

 const api=Circles10,streets=SlowStreets10,rows=[],towns=new Set(),all=new Set(),stats={
    towns:0,nodes:0,islands:0,paths:0,walk:0,ride:0,frames:0,laps:0,edges:0,contacts:0,rendered:0,
    shuttles:0,coachSamples:0,transfers:0,transferSteps:0,vehicles:0,npc:0,access:0,entrances:0,links:0
 },limits={};
 const minValue=(key,v)=>limits[key]=min(limits[key]??Infinity,v);
 const maxValue=(key,v)=>limits[key]=max(limits[key]??-Infinity,v);
 let mesh;
 function travel(line,id,ride){
    const a=line[0];
    place(a.x,a.z,0,-.08,a.y);state.travel=ride?'scooter':'';
    let walked=0;
    for(let k=1;k<line.length;k++){
       const prev=line[k-1],p=line[k],dx=p.x-prev.x,dz=p.z-prev.z,len=hypot(dx,dz);
       P.yaw=Math.atan2(dx,-dz);
       const n=Math.ceil(len/.109);
       for(let i=1;i<=n;i++){
          const t=i/n,x=prev.x+dx*t,z=prev.z+dz*t,y=prev.y+(p.y-prev.y)*t,prior=P.y;
          if(!traverseGround(x,z)||!grounded||abs(P.y-y)>.152){
             const blocker=solidAtFoot(x,z,supportAt(x,z,P.y),ride?.378:.266,1.991,false);
             test(false,'route',id,k,r(x),r(z),r(prior),r(P.y),r(y),blocker?.kind||blocker);
             state.travel='';return
          }
          maxValue('verticalStep',abs(P.y-prior));stats[ride?'ride':'walk']++;
          walked+=len/n
       }
    }
    if(test(walked>2,'short path',id))stats.paths++;
    state.travel=''
 }
 function direction(q,road,from,to,ride){
    const dir=to<from?-1:1,points=[];
    const n=Math.ceil(abs(to-from)/.357);
    for(let i=0;i<=n;i++){
       const t=from+(to-from)*i/n;
       points.push(api.through(q,road,t,dir)||streets.at(road,t))
    }
    travel(points,'through '+road.j,ride)
 }
 const originalTime=state.time;
 function momentum(o,dt){
    // A continuous lap using the same thumbstick, steering and sliding
    // inertia as play. Only the target bearing is controlled here.
    const radius=o.drive;
    place(o.x+radius,o.z,0,0,o.y);state.travel='scooter';
    stick.x=0;stick.y=-.336;
    let angle=0,sum=0;
    for(let i=0;sum<Math.PI*2&&i<Math.ceil(13/dt);i++){
       const goal=angle-.313;
       P.yaw=Math.atan2(o.x+radius*cos(goal)-P.x,P.z-o.z-radius*sin(goal));
       state.time+=dt;seek(dt);
       const next=Math.atan2(P.z-o.z,P.x-o.x),radial=hypot(P.x-o.x,P.z-o.z);
       sum+=Math.atan2(sin(angle-next),cos(angle-next));angle=next;
       maxValue('axisError',abs(radial-radius));
       if(!test(state.travel==='scooter'&&grounded&&radial>o.rw+.317&&radial<o.R-.317,'controlled lap',r(dt),i,r(sum),r(radial)))break;
       stats.frames++
    }
    stick.x=stick.y=0;stopMotion();state.travel='';
    if(test(sum>=Math.PI*2,'turn',r(sum),r(dt)))stats.laps++
 }
 function geometry(o){
    const {x,z,y,q,n,wx,wz,wells}=o;
    stats.nodes++;
    test(o.arms.length>=3&&o.arms.every(a=>a.seg.motor),'motor links',n.v.j,n.h.j,o.arms.length);
    for(let o of wells){
       stats.islands++;
       test(!all.has(o),'double registration');all.add(o);
       const line=[];
       for(let i=0;i<=128;i++){
          const angle=-i*TAU/128,dx=cos(angle),dz=sin(angle);
          line.push({x:o.x+o.drive*dx,y:o.y,z:o.z+o.drive*dz});
          if(i===128)continue;
          const coreX=o.x+dx*(o.core-.131),coreZ=o.z+dz*(o.core-.131);
          const body=solidAtFoot(coreX,coreZ,o.y,.217,1.818,false);
          const cap=Skins10.support(coreX,coreZ,o.y+.87,0,-1e6);
          test(body&&abs(cap-o.y-.732)<.003,'island',r(coreX),r(coreZ),r(cap-o.y),body?.kind||body);stats.contacts++;
          for(let d of [-.732,0,.732]){
             const a=o.x+dx*(o.drive+d),b=o.z+dz*(o.drive+d);
             const f=surfaceAt(a,b,o.y+.116),v=mesh(a,b,o.y,-2),w=solidAtFoot(a,b,f,.477,2.01,false);
             const actual=hypot(a-o.x,b-o.z)-o.core;minValue('innerClearance',actual);
             maxValue('paving',abs(v-f));maxValue('height',abs(f-o.y));
             test(abs(f-o.y)<.069&&abs(v-f)<.085&&!w,'ring',r(a),r(b),r(f),r(v),w?.kind||w);stats.rendered++
          }
       }
       travel(line,'circle',true);travel(line.slice().reverse(),'walk',false);
       momentum(o,1/60);momentum(o,1/30);
       const origin=line[0],p={x:o.x,y:o.y,z:o.z};
       place(origin.x,origin.z,0,-.081,origin.y);
       let stopped=false;
       for(let j=1;j<34;j++)if(!traverseGround(origin.x+(p.x-origin.x)*j/33,origin.z)){stopped=true;break}
       test(stopped&&P.x>p.x+o.core,'no shortcut',r(P.x-p.x),o.core)
    }
    for(const r0 of [n.h,n.v]){
       const h=r0.orientation,t=h?x:z,d=h?wx:wz;
       const a=max(t-d-7.881,r0.a+.38),b=min(t+d+7.881,r0.b-.38);
       direction(q,r0,a,b,true);direction(q,r0,b,a,true);
       direction(q,r0,a,b,false);direction(q,r0,b,a,false)
    }
    for(const a of o.arms){
       const h=a.r.orientation,along=(h?x:z)+(a.span+1.32)*a.sign;
       const w=a.r.width*.5-1.588;
       const trace=Array.from({length:61},(_,j)=>streets.at(a.r,along,(j/30-1)*w));
       travel(trace,'zebra',false);stats.edges++
    }
    if(wells.length===2){
       const a=wells[0],b=wells[1],vertical=n.junction10.paired==='vertical';
       for(const side of [-1,1]){
          const path=[];
          for(let i=0;i<46;i++){
             const t=i/45;
             const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,radius=a.drive+(b.drive-a.drive)*t;
             path.push({x:x+(vertical?side*radius:0),y,z:z+(vertical?0:side*radius)})
          }
          travel(path,'saddle',true);stats.links++
       }
    }
 }
 function anchorage(q,nodes){
    const plan=streets.prepare(q),reached=new Set(),pending=[];
    for(let n of plan.nodes)if(n.traffic||n.main){pending.push(n);reached.add(n)}
    for(const n of pending)for(const s of n.edges)if(s.motor){
       const dest=n===s.prev?s.next:s.prev;
       if(dest&&!reached.has(dest)){pending.push(dest);reached.add(dest)}
    }
    for(let o of nodes){
       test(reached.has(o.n),'isolated',o.x,o.z);stats.access++;
       const ids=o.n.edges.filter(s=>s.motor).map(s=>s.kind);
       rows.push([q.key,o.n.v.j,o.n.h.j,r(o.x),r(o.y),r(o.z),ids,o.wells.length])
    }
    if(nodes.length>1){
       const p=nodes[0],a=nodes[1],road=p.n.h===a.n.h?p.n.h:p.n.v;
       const from=road.orientation?p.x:p.z,to=road.orientation?a.x:a.z;
       const line=plan.byRoad.get(road).filter(s=>s.a<max(to,from)&&s.b>min(to,from));
       test(line.length&&line.every(s=>s.motor),'transit corridor',line.map(s=>s.kind));
       for(const side of [-1,1]){
          const origin=max(road.a+.49,min(from,to)-9.911),end=min(road.b-.49,max(from,to)+9.911);
          direction(q,road,side<0?origin:end,side<0?end:origin,true);
          stats.links++
       }
    }
    for(const b of q.buildings){
       for(let p of [b.entry,b.lift,b.seat]){
          const y=surfaceAt(p.x,p.z,p.y);
          test(abs(p.y-y)<.193&&!solidAtFoot(p.x,p.z,y,.319,1.859,false),'entrance',b.index,r(p.x),r(p.z));
          stats.entrances++
       }
    }
    const spawn={x:q.x+22.4,y:q.G,z:q.z+22.4};
    place(spawn.x,spawn.z,0,-.04,spawn.y);
    test(!solidAtFoot(P.x,P.z,P.y,.431,1.923,false)&&Boroughs10.forPlayer(),'guide')
 }
 function vehicles(q,nodes){
    const circles=nodes.flatMap(o=>o.wells);
    const footprint=(p,tx,tz,length,width,kind)=>{
       for(const o of circles){
          const x=o.x-p.x,z=o.z-p.z;
          const u=max(0,abs(x*tx+z*tz)-length),v=max(0,abs(x*tz-z*tx)-width);
          const gap=hypot(u,v)-o.core;
          minValue(kind,gap);test(gap>.531,'vehicle overlap',kind,r(p.x),r(p.z),r(gap));
          if(kind==='coach'){
             const margin=gap+o.core-o.R;minValue('busToLane',margin);
             test(margin>.165,'coach lane',r(p.x),r(p.z),r(margin))
          }
       }
    };
    const city=Traffic10.cities.find(c=>c.q===q);
    for(let loop of city.loops){
       const p={spec:Traffic10.types[4]};
       for(let d=0;d<loop.length;d+=.461){
          Traffic10.pose(loop,d,p);
          footprint(p,p.tx,p.tz,p.spec.hl,p.spec.hw,'roadVehicle');stats.vehicles++
       }
    }
    const p={};
    const services=Liner100.byTown.get(q.key)||[];
    for(const entry of services){
       stats.shuttles++;
       const stops=[entry,entry.to];
       for(const a of stops){
          const onArrival=a===entry.to;
          const lo=onArrival?max(0,a.time-72):0,hi=onArrival?a.time:min(72,a.time);
          for(let t=lo;t<hi;t+=.097){
             Liner100.alignment(a,t,p);
             footprint(p,p.s,-p.c,2.504,1.139,'coach');stats.coachSamples++
          }
       }
       // The same four lead-ins are used for a transfer from the
       // opposite arm and the first boarding from the guide plaque.
       for(let who of [0,1])for(const origin of [null,...services]){
          if(origin===entry)continue;
          const here=origin?Liner100.curb(origin,who):{x:q.x+22.4,y:q.G,z:q.z+22.4,yaw:Math.PI,pitch:0};
          const line=Liner100.access(entry,here,who);stats.transfers++;
          place(here.x,here.z,here.yaw,0,here.y);
          const num=Math.ceil(line.duration*30);
          for(let i=0;i<=num;i++){
             line.follow(line.duration*i/num);
             const wall=solidAtFoot(P.x,P.z,P.y,.368,1.858,false);
             if(!test(!wall&&abs(P.y-surfaceAt(P.x,P.z,P.y))<.116,'platform walk',origin?.port,entry.port,who,r(P.x),r(P.z),wall?.kind||wall))break;
             stats.transferSteps++
          }
          test(hypot(P.x-line.dest.x,P.z-line.dest.z)<.038,'platform arrival',who,entry.port,origin?.port)
       }
       // Retain the old road clearance samples and also inspect the
       // present boarding points, on the 22.15 m sidewalks.
       for(const who of [0,1]){
          const dx=who?.324:-.846,road=entry.at(24+dx,7.15);
          test(!solidAtFoot(road.x,road.z,road.y,.392,1.88,false),'road',entry.port,r(road.x),r(road.z));
          const at=Liner100.curb(entry,who),expected=entry.at(Boulevard10.section.stop+dx,Boulevard10.section.walk);
          test(hypot(at.x-expected.x,at.z-expected.z)<.002&&abs(at.y-surfaceAt(at.x,at.z,at.y))<.116&&
             !solidAtFoot(at.x,at.z,at.y,.392,1.88,false),'stop',entry.port,who,r(at.x),r(at.z))
       }
    }
    for(const o of nodes)for(const a of o.arms){
       const h=a.r.orientation,d=h?o.x:o.z,w=h?(o.n.v.width/2):(o.n.h.width/2);
       for(let i=w+.192;i<=w+24;i+=.519)for(let side of [-1,1]){
          const p=streets.at(a.r,d+i*a.sign,side*(a.r.j?a.r.width*.5-2.08:7.31));
          for(const b of circles){
             const gap=hypot(p.x-b.x,p.z-b.z)-b.core;
             minValue('people',gap);test(gap>1.05,'foot traffic',r(p.x),r(p.z),r(gap));stats.npc++
          }
       }
    }
 }
 try{
    start();
    for(const o of api.places)towns.add(o.q);
    for(const q of towns){
       key=q.key;stats.towns++;mesh=scan(q.near,o=>o.geometry.attributes.zone100);
       for(const o of q.circles10)geometry(o);
       anchorage(q,q.circles10);vehicles(q,q.circles10)
    }
    test(stats.towns>=3&&stats.towns<=5&&stats.islands===stats.towns*2,'distribution')
 }finally{state.time=originalTime;stick.x=stick.y=0;restore()}
 for(const k in limits)limits[k]=r(limits[k]);
 return JSON.stringify({...stats,limits,checks,rows,failed,issues,examples})
})()
