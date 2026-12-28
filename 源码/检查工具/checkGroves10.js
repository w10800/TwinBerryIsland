(()=>{
 // Run on the generated city. Do not create a second set of plantings.
 const G=Groves10,B=Boroughs10,failed=[],examples={},issues={},districts=new Set(),cases=[];
 const f=v=>Math.round(v*1e4)/1e4;
 const counters={plots:0,meadow:0,forest:0,open:0,paths:0,knots:0,steps:0,landing:0,flightFrames:0,
    rocks:0,trees:0,lanterns:0,activities:0,photos:0,streetCrossings:0,npc:0,driveways:0,traffic:0,surfaces:0};
 const saved={...P},prior=state.peer,seat=state.seat,nav=state.nav,view=cam.position.clone(),quat=cam.quaternion.clone(),fov=cam.fov;
 const moving=['road','traffic','liner','greenway','coastRide','riverRide','guests'],paused=moving.map(k=>partial9[k]);
 const snap=Trips.snapshot;
 let key='',checks=0,highest=0,lowest=0,rise=0,difference=0,photo='',grade=0,reach=0;
 const expect=(ok,tag,...why)=>{
    checks++;if(ok)return true;
    const row=[key,tag,...why];
    if(failed.length<15)failed.push(row);
    issues[tag]=(issues[tag]||0)+1;
    examples[tag]??=row;return false
 };
 const pos=(x,z)=>({x,y:groundY(x,z),z});
 function stride(row){
    if(!row.length)return;
    let p=row[0];place(p.x,p.z,0,-.08,p.y);
    for(let j=1;j<row.length;j++){
       const target=row[j],len=hypot(p.x-target.x,p.z-target.z),n=Math.ceil(len/.148);
       for(let i=1;i<=n;i++){
          const a=i/n,x=p.x+(target.x-p.x)*a,z=p.z+(target.z-p.z)*a,h=groundY(x,z),old=P.y;
          const ok=traverseGround(x,z);
          if(!expect(ok&&grounded&&abs(P.y-h)<.028,'walking',j,f(x),f(z),f(old),f(h),f(P.y),solidAtFoot(x,z,h)?.kind))return;
          counters.steps++;rise=max(rise,abs(old-P.y));
          if(len>0)grade=max(grade,abs(P.y-old)*n/len)
       }
       p=target
    }
 }
 function drop(p){
    const y=groundY(p.x,p.z);
    if(!expect(Flight10.fit(p.x,y+2.672,p.z)&&Flight10.fit(p.x,y,p.z),'takeoff',f(p.x),f(y),f(p.z)))return;
    place(p.x,p.z,0,-.194,y+3.666);state.travel='wing';Flight10.reset();
    flight.descentAge=0;state.climbing=false;state.autoLand=true;
    for(let i=0;i<88&&state.autoLand;i++){Flight10.update(.025,{x:0,z:0,side:0,f:0});counters.flightFrames++}
    if(expect(!state.travel&&abs(P.y-y)<.029&&hypot(p.x-P.x,p.z-P.z)<.001,'touchdown',f(p.x),f(y),f(p.z),f(P.y)))counters.landing++
 }
 const batches=scene.children.filter(o=>o.isInstancedMesh&&o.name.startsWith('城中林地 · '));
 const lod={instances:batches.length,vertices:0,bytes:0,pathTriangles:0,low:0,high:0,off:0,draws:0};
 function triangles(o){return (o.geometry.index||o.geometry.attributes.position).count/3}
 const geo=new Set();
 function count(o){
    if(!o.geometry||geo.has(o.geometry))return;
    const g=o.geometry;geo.add(g);lod.vertices+=g.attributes.position.count;
    for(const a of Object.values(g.attributes))lod.bytes+=a.array.byteLength;
    if(g.index)lod.bytes+=g.index.array.byteLength
 }
 function visibility(p,quality){
    cam.position.copy(p);cam.lookAt(p.x+1,p.y-.972,p.z-2.6);cam.updateMatrixWorld(true);
    G.update(cam,quality,true);
    let total=0,n=0;
    for(let o of batches)if(o.visible){total+=o.count*triangles(o);n++}
    lod.draws=max(lod.draws,n);return total
 }
 try{
    if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys();stopMotion();
    state.peer=null;state.seat=0;state.nav='';
    for(const k of moving)if(partial9[k])partial9[k]=null;
    Trips.snapshot=s=>{photo=s;counters.photos++};
    for(const o of batches){
       count(o);lod.bytes+=o.instanceMatrix.array.byteLength+o.instanceColor.array.byteLength
    }
    G.root.updateWorldMatrix(true,true);
    G.root.traverse(o=>{
       count(o);if(!o.geometry)return;
       lod.pathTriangles+=triangles(o);
       const attr=o.geometry.attributes.position,v=new V();
       for(let j=0;j<attr.count;j++){
          v.fromBufferAttribute(attr,j).applyMatrix4(o.matrixWorld);
          const d=abs(v.y-groundY(v.x,v.z)-.026);
          difference=max(difference,d);counters.surfaces++;
          expect(d<.003,'surface contact',f(v.x),f(v.z),f(d))
       }
    });
    for(const g of G.lots){
       const {q,lot,path,spine,entry,seat,trees,lanterns,stones}=g;
       const {a,b,s,c,open,meadow,woods,changed,top,low}=lot.relief10;
       key=q.key+' '+f(lot.x)+','+f(lot.z);
       counters.plots++;counters.knots+=changed;
       if(open)counters.open++;if(woods)counters.forest++;if(meadow)counters.meadow++;
       if(path.length)counters.paths++;
       highest=max(highest,top);lowest=min(lowest,low);
       districts.add(q.key);
       const owned=(p,r)=>abs(p.x-lot.x)<=lot.rx-r&&abs(p.z-lot.z)<=lot.rz-r;
       expect(changed>0&&top-low>.07,'earthworks',changed,top);
       expect(spine.length>=12,'missing spine',spine.length);
       for(let p of spine)expect(owned(p,p.w),'path boundary');
       for(const p of trees){
          const y=groundY(p.x,p.z),a=walls.get(locKey(p.x,p.z))||blank;
          const stem=a.find(r=>r.kind==='trunk'&&hit(r,p.x,p.z,.011)&&r.top>y+1.18);
          expect(stem&&abs(p.y-y)<.005&&stem.bottom<y&&stem.top>y+p.size*.7,'trunk',f(p.x),f(p.z),f(p.size));
          expect(stem&&abs(stem.top-y-.795*p.size)<.001,'pruned height',f(p.x),f(p.z));
          expect(owned(p,1.03)&&groveFree10(q,p.x,p.z,1.03),'tree overlap');
          counters.trees++
       }
       for(const p of stones){
          const a=(walls.get(locKey(p.x,p.z))||blank).find(b=>b.kind==='rock'&&hit(b,p.x,p.z,.012));
          expect(owned(p,.719)&&a&&a.bottom<groundY(p.x,p.z)&&a.top>p.y+.05,'rock',f(p.x),f(p.z));counters.rocks++
       }
       for(const p of lanterns){
          const contact=solidAtFoot(p.x,p.z,p.y,.047,.64,false);
          expect(contact?.kind==='post'&&owned(p,.123),'post',f(p.x),f(p.z));counters.lanterns++
       }
       for(let row of [entry,spine]){stride(row);stride(row.slice().reverse())}
       if(!spine.length)continue;
       const centre=spine[spine.length>>1];
       drop(centre);
       if(seat){
          const p=seat.p;
          place(p.x,p.z,seat.yaw,-.12,p.y);discover();
          if(expect(state.nearest===g.action,'interaction',state.nearest?.label)){
             interact();
             if(expect(Trips.active?.kind==='townSeat','session')){
                Trips.tick(.015);Trips.lens(0,.015);
                expect(cam.position.distanceTo(new V(seat.x,seat.y+1.289,seat.z))<.01,'first view');
                Trips.press('KeyC');Trips.tick(.021);Trips.lens(.016,.021);
                expect(cam.position.distanceTo(new V(seat.aim.x,seat.aim.y+1.476,seat.aim.z))<.01,'second view');
                photo='';Trips.press('Space');expect(photo.includes(q.name),'shutter',photo);
                Trips.press('KeyE');expect(!Trips.active&&hypot(P.x-p.x,P.z-p.z)<.091,'leave');
                counters.activities++
             }
          }
          cases.push([q.key,seat.tea?'野餐':'远望',[f(p.x),f(p.y),f(p.z)],[f(seat.x),f(seat.y),f(seat.z)],f(top),trees.length])
       }
       const close=new V(centre.x,centre.y+1.63,centre.z);
       lod.low=max(lod.low,visibility(close,0));lod.high=max(lod.high,visibility(close,2));
    }
    lod.off=visibility(new V(100,10,100),2);
    expect(!lod.off&&lod.high>0&&lod.low<=lod.high,'distance bands',lod.low,lod.high,lod.off);
    for(let q of B.towns){
       key=q.key;
       const active=G.lots.filter(g=>g.q===q);
       const separated=(p,margin,id)=>{
          counters[id]++;
          if(active.some(g=>abs(p.x-g.lot.x)<g.lot.rx+margin&&abs(p.z-g.lot.z)<g.lot.rz+margin)){
             const e=active.find(g=>[...g.trees,...g.stones,...g.lanterns].some(t=>hypot(p.x-t.x,p.z-t.z)<margin+1.32));
             expect(!e,'conflict '+id,f(p.x),f(p.z))
          }
       };
       for(const b of q.buildings){
          for(let z=b.d;z<b.dist+1.59;z+=.682)for(let x of [-1.79,0,1.79]){
             const p=b.at(x,z,b.F);separated(p,.471,'driveways')
          }
       }
       for(let road of q.streets){
          const h=road.orientation;
          for(let t=road.a;t<=road.b;t+=1.93){
             for(let e of [-1,1]){
                const v=road.cross+road.bend(t)+e*(road.j?road.width/2-2.08:7.31);
                const p=h?{x:t,z:v}:{x:v,z:t};
                separated(p,.457,'npc')
             }
             counters.streetCrossings++
          }
       }
       const city=Traffic10.cities.find(c=>c.q===q);
       if(city)for(let loop of city.loops)for(let t=0;t<loop.length;t+=2.511)separated(Traffic10.pose(loop,t,{}),2.91,'traffic')
    }
    expect(counters.plots>=B.towns.reduce((n,q)=>n+q.groves.length,0)*.81,'coverage');
    expect(counters.paths>0&&counters.activities>0&&counters.trees>0,'features')
 }finally{
    if(Trips.active)Trips.leave(true);clearKeys();Trips.snapshot=snap;
    for(let j=0;j<moving.length;j++)if(paused[j])partial9[moving[j]]=paused[j];
    state.peer=prior;state.seat=seat;state.nav=nav;
    place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y);
    cam.position.copy(view);cam.quaternion.copy(quat);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);G.update(cam,2,true)
 }
 cases.sort((a,b)=>b[4]-a[4]);
 const top=cases.filter((v,j)=>cases.findIndex(a=>a[0]===v[0])===j).slice(0,12);
 return JSON.stringify({...counters,checks,districts:districts.size,highest:f(highest),lowest:f(lowest),rise:f(rise),grade:f(grade),difference:f(difference),lod,top,issues,examples,failed})
})()
