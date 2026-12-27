(()=>{
 // districts.cjs – the fixed survey disables moving contacts only. Restore
 // them before walking, crossing approaches and measuring real car headways.
 const A=BankTraffic10,T0=Traffic10,failed=[],issues={},stats={
    zones:A.sectors.length,loops:A.loops.length,cars:A.cars.length,
    wheels:0,body:0,road:0,draw:0,brakes:0,frames:0,steps:0,crossings:0,wait:0
 };
 if(Trips.active||state.modal||state.travel||state.boat||state.airborne||state.joined)return {failed:['请在离线测试页内静止验收']};
 const old={...P},peer=state.peer,seat=state.seat,nav=state.nav,time=state.time,travel=state.travel;
 const eye=cam.position.clone(),rot=cam.quaternion.clone(),light=nightMix.value;
 const moving=['traffic','road','greenway','liner','coastRide','riverRide','guests'];
 const saved=moving.map(id=>partial9[id]);
 const all=[...T0.cities,...A.sectors],clock=all.map(q=>q.clock);
 const snapshots=all.flatMap(q=>q.visibleCars.map(c=>[c,{...c}]));
 const hi={},lo={},fmt=x=>Number.isFinite(x)?+x.toFixed(5):String(x);
 const end=(k,n)=>hi[k]=max(n,hi[k]??-1e7);
 const start=(k,n)=>lo[k]=min(n,lo[k]??1e7);
 let checks=0,tag='';
 function test(ok,what,...a){
    checks++;
    if(ok)return true;
    const id=tag+' '+what;
    if(!(id in issues)&&failed.length<26)failed.push([id,...a.map(t=>typeof t==='number'?fmt(t):t)]);
    issues[id]=(issues[id]||0)+1;
    return false
 }
 const both=[-1,1];
 function sep(a,b){
    const x=a.x-b.x,z=a.z-b.z,s=abs(a.tx*b.tz-a.tz*b.tx),c=abs(a.tx*b.tx+a.tz*b.tz),A=a.spec,B=b.spec;
    return max(abs(x*a.tx+z*a.tz)-A.hl-B.hl*c-B.hw*s,abs(x*a.tz-z*a.tx)-A.hw-B.hl*s-B.hw*c,
       abs(x*b.tx+z*b.tz)-B.hl-A.hl*c-A.hw*s,abs(x*b.tz-z*b.tx)-B.hw-A.hl*s-A.hw*c)
 }
 function fixed(l){
    tag=l.key;
    const types=[...new Set(l.cars.map(c=>c.spec))];
    const half=max(...types.map(t=>t.hw)),span=max(...types.map(t=>t.hl)),height=max(...types.map(t=>t.height));
    const qa=l.bank?'quay':'mountain',p={};
    for(let d=0;d<l.length;d+=.224){
       T0.pose(l,d,p);stats.road++;
       const c=cos(p.pitch),s=sin(p.pitch),g=sin(p.roll),f=cos(p.roll);
       test(abs(p.k)<.214&&abs(c)>.982&&abs(g)<.163&&p.limit>2.72,'turn',d,p.k,p.pitch,p.roll);
       end(qa+'Curve',abs(p.k));end(qa+'Grade',abs(Math.tan(p.pitch)));start(qa+'Speed',p.limit);
       for(const car of types)for(let side of both)for(let sign of both){
           const t=side*(car.side-.077),a=sign*car.axle,u=t*f,v=a*c+t*g*s;
           const x=p.x+p.tx*v+p.tz*u,z=p.z+p.tz*v-p.tx*u,y=p.y+.005-a*s+t*g*c;
           const h=surfaceAt(x,z,y+.05),gap=abs(y-h);stats.wheels++;
           end(qa+'Wheel',gap);
           test(gap<.051,'unsupported tyre',car.id,d,x,z,y,h)
       }
       // Lowest skirt of these cars is 0.189 m above the tyre contacts.
       for(let forward of [-1,-.713,-.324,0,.324,.713,1])for(let edge of [-1,0,1]){
          const a=forward*span,v=edge*half;
          const x=p.x+p.tx*a+p.tz*v,z=p.z+p.tz*a-p.tx*v,y=p.y+.005-a*s+v*g*c;
          const surface=surfaceAt(x,z,y+.043),wall=solidAtFoot(x,z,y+.149,.055,height-.097,false);
          end(qa+'Bump',surface-y);
          test(!wall&&abs(surface-y)<.148,'body',d,x,z,y,surface,wall?.kind||wall||'ground',wall?.x,wall?.z);
          stats.body++
       }
    }
    const a=T0.pose(l,.05,{}),b=T0.pose(l,-.05,{});
    test(hypot(a.x-b.x,a.z-b.z)<.102&&hypot(a.tx-b.tx,a.tz-b.tz)<.023,'closure')
 }
 function draw(c){
    const g=c.spec,loc=[c.x,c.y+.005,c.z];
    test(T0.contact(c.x,c.z,c.y,.304,1.783)&&T0.ceiling(c.x,c.z)>c.y+g.height,'solid',c.id);
    for(let far of [0,1]){
       cam.position.set(c.x+(far?159:6.12),c.y+(far?95:4.7),c.z+(far?84:6.37));
       cam.lookAt(c.x,c.y+.975,c.z);cam.updateMatrixWorld(true);
       nightMix.value=(c.id+far)%2;T0.refresh(cam,far?0:2);
       let hits=0;
       for(const m of far?g.far:g.close){
          const a=m.instanceMatrix.array;
          for(let j=0;j<m.count;j++){
             const z=j*16;
             if(hypot(a[z+12]-loc[0],a[z+13]-loc[1],a[z+14]-loc[2])>.005)continue;
             hits++;
             test(abs(a[z+9]+sin(c.pitch))<.00001&&abs(a[z+1]-cos(c.pitch)*sin(c.roll))<.00001,'stance',c.id)
          }
       }
       for(let m of T0.batches)test(m.count<=m.instanceMatrix.count,'capacity',m.name);
       test(hits>0,'invisible',far,c.id);stats.draw+=+!!hits
    }
 }
 function lap(zone){
    tag=zone.q.key;
    const travelled=new Map(zone.visibleCars.map(c=>[c,0]));
    for(let i=0;i<2460;i++){
       A.move(zone,[],.05);stats.frames++;
       for(let a of zone.visibleCars){
          travelled.set(a,travelled.get(a)+a.move);
          for(let b of zone.visibleCars)if(a.id<b.id&&abs(a.x-b.x)<7&&abs(a.z-b.z)<7){
             const d=sep(a,b);
             start('passing',d);test(d>.079,'moving collision',a.id,b.id,d)
          }
       }
    }
    for(let [c,d] of travelled){
       start('laps',d/c.loop.length);
       test(d>c.loop.length,'stalled',c.id,d,c.loop.length)
    }
 }
 function tick(dt){
    cam.position.set(P.x,P.y+1.627,P.z);
    state.time+=dt;T0.tick(state.time,dt)
 }
 function yieldTo(l,usePeer){
    tag=l.key+' yield';
    // Pick a free, measured stretch even after previous scenes or queues.
    // A point 24.16 m ahead of one driver can be inside another's boot.
    const ahead=24.16;
    let car=null,p=null;
    for(const a of l.cars){
       const headway=(a.lead.d-a.d+l.length)%l.length;
       if(headway<ahead+a.lead.spec.hl+4.72)continue;
       const q=T0.pose(l,a.d+ahead,{});
       if(T0.contact(q.x,q.z,q.y,.863,1.79))continue;
       if(!car||abs(a.k)<abs(car.k)){car=a;p=q}
    }
    if(!test(car&&!T0.contact(p.x,p.z,p.y,.863,1.79),'occupied at start'))return;
    if(usePeer){
       place(p.x,p.z+19,0,0,p.y);state.peer=p
    }else place(p.x,p.z,0,0,p.y);
    let held=0;
    for(let j=0;j<271;j++){
       tick(.046);if(car.vel<.077)held+=.046;
       test(!T0.contact(p.x,p.z,p.y,.307,1.79),'yield clipping',j,car.id)
    }
    test(held>1.7,'brakes',car.id,held);stats.brakes++;start('held',held);
    state.peer=null;place(p.x,p.z,0,0,p.y+14);
    let release=0;
    for(let j=0;j<145;j++){tick(.046);release+=car.move}
    test(release>13.1,'restart',release);start('resume',release)
 }
 function walk(points,id){
    tag=id;
    const head=points[0];place(head.x,head.z,0,0,head.y);state.travel='';stopMotion();
    let held=0;
    for(let i=1;i<points.length;i++){
       const a=points[i-1],b=points[i],d=hypot(a.x-b.x,a.z-b.z),n=Math.ceil(d/.127);
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
       for(let j=1;j<=n;j++){
          const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=a.y+(b.y-a.y)*j/n;
          tick(.036);
          test(!T0.contact(P.x,P.z,P.y,.259,1.79),'pedestrian hit',i,j,P.x,P.z);
          if(!traverseGround(x,z)){
             const hit=solidAtFoot(x,z,supportAt(x,z,P.y),.266,1.822,false);
             if(hit==='bus'&&held<115){held++;stats.wait++;j--;continue}
             test(false,'closed',x,z,y,hit?.kind||hit,hit?.x,hit?.z);return
          }
          end('wait',held*.036);held=0;stats.steps++;
          test(grounded&&abs(P.y-y)<.217,'vertical step',i,j,x,z,y,P.y);
       }
    }
    test(hypot(P.x-points.at(-1).x,P.z-points.at(-1).z)<.09,'destination')
 }
 function walkZone(zone){
    const l=zone.loops[0],b=l.bank;
    if(b){
       const r=b.drives.find(r=>l.key==='quay'+r.start),label='bank'+r.start;
       const line=b.rows.filter(p=>p.x>r.start-23&&p.x<r.end+23).map(p=>b.footway({x:p.x,y:p.uy,z:p.uz}));
       walk(line,label+' promenade');walk(line.reverse(),label+' return');
       for(let shop of b.slots){
          if(shop.axis.x<r.start||shop.axis.x>r.end)continue;
          const path=[b.footway(shop.axis),shop.entry];
          walk(path,shop.id+' approach');walk(path.reverse(),shop.id+' crossing');stats.crossings+=2
       }
       const ramps=PearlBanks10.roads.filter(q=>q.style==='ramp'&&q.pts.at(-1).x>r.start&&q.pts.at(-1).x<r.end&&
          abs(q.pts.at(-1).z-b.center(q.pts.at(-1).x,true).z)<.8);
       for(const a of ramps){
          const path=a.pts.slice(-12);path[path.length-1]=b.footway(path.at(-1));
          walk(path,label+' ramp');walk(path.reverse(),label+' descent')
       }
    }else{
       // Both lay-bys are public through walks, separated from vehicle lanes.
       const pts=JadeWest10.roads[0].pts.filter(p=>p.x<5124&&p.x>4791&&abs(p.z+2980)<.07);
       for(let v of [-4.914,4.914]){
           const line=pts.map(p=>({x:p.x-p.dz*v,z:p.z+p.dx*v,y:p.y}));
           walk(line,'cloud verge '+v);walk(line.reverse(),'cloud back '+v)
       }
    }
 }
 try{
    clearKeys();stopMotion();state.peer=null;state.seat=0;state.nav='';state.travel='';
    test(A.sectors.length===4&&A.loops.length===5&&A.cars.length===40,'service count');
    for(let id of moving)if(partial9[id])partial9[id]=null;
    for(const l of A.loops)fixed(l);
    for(let [j,id] of moving.entries())partial9[id]=saved[j];
    const ids=new Set(T0.cities.flatMap(c=>c.visibleCars.map(a=>a.id)));
    for(const c of A.cars){
       test(!ids.has(c.id),'duplicated traffic ID',c.id);
       ids.add(c.id);draw(c)
    }
    for(let zone of A.sectors)lap(zone);
    for(let [i,l] of A.loops.entries())yieldTo(l,i%2);
    for(let zone of A.sectors)walkZone(zone)
 }finally{
    for(let [j,id] of moving.entries())partial9[id]=saved[j];
    for(let [c,data] of snapshots){for(let k of Object.keys(c))if(!(k in data))delete c[k];Object.assign(c,data)}
    for(let i=0;i<all.length;i++)all[i].clock=clock[i];
    state.time=time;state.nav=nav;state.seat=seat;state.peer=peer;state.travel=travel;
    place(old.x,old.z,old.yaw,old.pitch,old.y);cam.position.copy(eye);cam.quaternion.copy(rot);
    cam.updateMatrixWorld(true);nightMix.value=light;T0.refresh(cam)
 }
 const clean=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,fmt(v)]));
 return {failed,issues,checks,stats,max:clean(hi),min:clean(lo)}
})()
