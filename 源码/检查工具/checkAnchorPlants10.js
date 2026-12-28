(()=>{
 // Run on an idle offline districts.cjs page. All vegetation remains solid
 // while unrelated moving road and ferry actors are temporarily parked.
 const A=AnchorPlants10,N=Nature10,save={...P},seat=state.seat,peer=state.peer,nav=state.nav;
 const toggles=['traffic','road','greenway','liner','coastRide','riverRide','guests'],before=toggles.map(k=>partial9[k]);
 const R={failed:[],errorsByKind:{},checks:0,groups:0,walk:0,ride:0,flight:0,roots:0,views:0,bodies:0,
    visits:0,parks:0,gates:0,parkSteps:0,valley:0,planting:{trees:A.tally.trees,shrubs:A.tally.shrubs,rocks:A.tally.rocks,flowers:A.tally.flowers},
    performance:[],nearestRoad:1e4,nearestSea:1e4,nearestForest:1e4,support:0,ground:0,buffer:0};
 const f=x=>+x.toFixed(5),clearance=(x,z)=>!partial9.meadowParks?.reserved(x,z,1)&&!partial9.pocketVale?.reserved(x,z,1);
 function check(valid,category,...detail){
    R.checks++;if(valid)return true;
    if(!R.errorsByKind[category]&&R.failed.length<22)R.failed.push([category,...detail]);
    R.errorsByKind[category]=(R.errorsByKind[category]||0)+1;return false
 }
 const camera=new T.PerspectiveCamera(66,1.81,.08,2400);
 function crossing(g,dir,riding,row){
    const c=cos(g.direction),s=sin(g.direction),half=.861*g.R*dir,start=g.x-s*half+c*row,front=g.z-c*half-s*row;
    place(start,front,Math.atan2(dir*s,-dir*c),-.095,groundY(start,front));
    state.travel=riding?'scooter':'';
    const n=Math.ceil(abs(half)*2/.173);
    for(let i=1;i<=n;i++){
       const x=start+2*s*half*i/n,z=front+2*c*half*i/n,y=groundY(x,z);
       const wall=solidAtFoot(x,z,y,riding?.378:.266,riding?1.99:1.822,false);
       const pass=traverseGround(x,z);
       if(!check(pass&&grounded&&abs(P.y-y)<.071&&!wall,'passage',g.id,i,f(x),f(z),f(y),wall?.kind||wall))break;
       R.ground=max(R.ground,abs(P.y-y));R[riding?'ride':'walk']++
    }
    state.travel='';stopMotion()
 }
 function route(pts,k,v){
    const first=pts[0];
    place(first.x,first.z,0,0,first.y);state.travel='';
    for(let j=1;j<pts.length;j++){
       const a=pts[j-1],b=pts[j],n=Math.ceil(hypot(a.x-b.x,a.z-b.z)/.136);
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
       for(let i=1;i<=n;i++){
          const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,y=a.y+(b.y-a.y)*i/n;
          const ok=traverseGround(x,z);
          if(!ok||!grounded||abs(P.y-y)>.229||hypot(P.x-x,P.z-z)>.021){
             const b=solidAtFoot(x,z,supportAt(x,z,P.y),.266,1.822,false);
             check(false,'entry',k,f(x),f(z),f(P.y),f(y),b?.kind||b);return
          }
          R.parkSteps++
       }
    }
    R[v]++
 }
 function doors(){
    for(const p of partial9.meadowParks?.places||[]){
       const b=p.lot;
       check(hypot(p.entry.x-p.path[0].x,p.entry.z-p.path[0].z)<.015,'entrance',p.id);
       check(hypot(p.path.at(-1).x-b.landing.x,p.path.at(-1).z-b.landing.z)<.015,'pavement',p.id);
       for(const row of [-.734,0,.734]){
          const list=p.path.map(a=>({x:a.x+b.c*row,y:a.y,z:a.z-b.s*row}));
          route(list,p.id,'gates');route(list.reverse(),p.id+' back','gates')
       }
       R.parks++
    }
    if(partial9.meadowParks)check(R.parks===25&&R.gates===150,'parks',R.parks,R.gates);
    for(const p of partial9.pocketVale?.routes||[]){
       for(const d of [-.727,0,.727]){
          const line=p.pts.map(v=>({x:v.x+v.nx*d,y:v.y,z:v.z+v.nz*d}));
          route(line,p.id,'valley');route(line.reverse(),p.id+' back','valley')
       }
    }
 }
 function render(q){
    const obs={quality:q,calls:0,triangles:0,instances:0,peak:0,ms99:0,median:0};
    const times=[];
    for(const g of A.groups){
       if(!g.count)continue;
       const p=A.sample(g.first);
       for(let h of [1.93,118,377]){
          camera.position.set(p.x+1.61,p.y+h,p.z+4.62);
          camera.lookAt(p.x,p.y+.614,p.z);
          const t=performance.now();
          A.update(camera,q,true);
          times.push(performance.now()-t);
          const v=A.tally;R.views++;
          obs.triangles=max(obs.triangles,v.triangles);
          obs.calls=max(obs.calls,v.draws);
          obs.instances=max(obs.instances,v.shown);
          check(!v.dropped&&v.shown>0,'budget',g.id,q,v.dropped,v.shown);
          for(let o of A.root.children){
             if(!o.count)continue;
             check(o.count<=o.instanceMatrix.count&&o.visible,'capacity',g.id,q,o.name,o.count)
          }
       }
    }
    times.sort((a,b)=>a-b);
    obs.ms99=f(times[Math.floor(times.length*.99)]);obs.peak=f(times.at(-1));obs.median=f(times[Math.floor(times.length*.5)]);
    R.performance.push(obs)
 }
 try{
    for(const id of toggles)if(partial9[id])partial9[id]=null;
    clearKeys();stopMotion();state.peer=null;state.seat=0;state.travel='';
    check(A.groups.length===1273&&A.used<=14514&&A.used>=14000,'coverage',A.groups.length,A.used);
    for(let i=0;i<A.used;i++){
       const p=A.sample(i),x=p.x,z=p.z,y=groundY(x,z),r=Arteries10.distance(x,z);
       const tree=p.model<4,expected=tree?'trunk':p.model<8?'shrub':'boulder';
       const contact=solidAtFoot(x,z,y,.18,1.4,false),coastal=-coast(x,z);
       R.nearestRoad=min(R.nearestRoad,r);R.nearestSea=min(R.nearestSea,coastal);
       check(contact?.kind===expected,'root volume',p.group,i,contact?.kind||contact,expected);
       check(!N.protectedAt(x,z)&&clearance(x,z)&&coastal>48&&r>5.94&&Airport10.paved(x,z)==null,
          'easement',p.group,i,f(x),f(z),f(r),f(coastal));
       const h=abs(p.y-y);
       check(h<.004&&p.plant<=y+.001&&p.plant+p.h*.132>y,'elevation',i,h,p.plant,y);
       R.support=max(R.support,h);
       check(!Flight10.fit(x,y+.016,z)&&!airspace.open(x,z,y+.016),'flight contact',i,expected);
       if(tree){
          const y0=y+p.h*.62;
          check(!Flight10.fit(x,y0,z)&&!airspace.open(x,z,y0),'crown',i,expected);
          R.flight++;
       }
       const top=max(y+2.3,airspace.clearance(x,z)+.82);
       check(Flight10.fit(x,top,z)&&airspace.open(x,z,top),'overflight',i,expected,f(top));
       R.bodies++;R.roots++
    }
    for(let g of A.groups){
       if(!g.count)continue;
       R.groups++;
       const y=groundY(g.x,g.z);
       check(!solidAtFoot(g.x,g.z,y,.6,1.83,false)&&Flight10.fit(g.x,y+.04,g.z),
          'centre',g.id,f(g.x),f(g.z));
       for(const e of [-1,1])crossing(g,e,false,.735*e);
       crossing(g,1,true,0);
       N.forTrees(g.x,g.z,g.R+16,(x,y,z,h)=>{
          for(let i=g.first;i<g.first+g.count;i++){
             const p=A.sample(i),v=hypot(x-p.x,z-p.z)-.31*h;
             R.nearestForest=min(R.nearestForest,v);
             check(v>(p.model<4?3.32:1.5),'native trees',g.id,i,f(v))
          }
          R.visits++
       })
    }
    doors();
    for(let q=0;q<=2;q++)render(q);
    for(const o of A.root.children){
       const pos=o.geometry.attributes.position,ix=o.geometry.index;
       check(o.instanceMatrix.array.every(Number.isFinite)&&o.instanceColor.array.every(Number.isFinite),'instance',o.name);
       check(pos.array.every(Number.isFinite)&&ix.array.every(i=>i>=0&&i<pos.count),'geometry',o.name);
       R.buffer+=o.instanceMatrix.array.byteLength+o.instanceColor.array.byteLength
    }
    check(R.groups>=1260&&R.views===R.groups*9,'walk coverage');
 }finally{
    toggles.forEach((k,i)=>partial9[k]=before[i]);state.seat=seat;state.peer=peer;state.nav=nav;
    clearKeys();place(save.x,save.z,save.yaw,save.pitch,save.y);A.update(cam,2,true)
 }
 R.nearestSea=f(R.nearestSea);R.nearestRoad=f(R.nearestRoad);R.nearestForest=f(R.nearestForest);
 return R
})()
