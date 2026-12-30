const B=Boroughs10,A=Azure10,G=A.gallery;
const failed=[],test=(ok,...why)=>{if(!ok&&failed.length<28)failed.push(why)};
const data104=report.routes={steps:0,paths:0,lifts:0,levels:0,rooms:0,deckDoors:0,slip:0,platformGap:0,failed};
function stand(p,yaw=0){place(p.x,p.z,yaw,0,p.y)}
function go(p,label){
 const x=P.x,z=P.z,n=Math.ceil(hypot(x-p.x,z-p.z)/.114);
 data104.paths++;
 for(let j=1;j<=n;j++){
  let a=x+(p.x-x)*j/n,b=z+(p.z-z)*j/n;data104.steps++;
  if(!traverseGround(a,b)){const obstacle=solidAtFoot(a,b,P.y);test(false,label,a,b,P.y,obstacle?.kind||obstacle);return false}
  riseAndFall(.114/pace.walk)
 }
 test(abs(P.y-p.y)<.028,label,'step',P.y,p.y);return true
}
function route(pts,label){
 stand(pts[0]);for(const p of [...pts.slice(1),...pts.slice(0,-1).reverse()])if(!go(p,label))return
}
function ride(b,k){
 const y=b.level[k];
 discover();test(String(state.nearest?.label).includes('电梯'),'lift action',b.no,k,state.nearest?.label);
 const oldPick=Trips.pick;let levels;
 try{Trips.pick=(title,note,entries)=>{levels=entries};interact()}finally{Trips.pick=oldPick}
 assert.equal(levels.length,b.level.length);
 const entry=levels.find(o=>o[0].startsWith((k+1)+'F　'));
 assert(entry&&entry[0].includes(B.label(b,k)));entry[2]();
 if(!Lift10.active){test(false,'call',b.no,k);return}
 const q=Lift10.state;assert(q);
 let n=0;
 while(Lift10.active&&n++<1130){
    state.time+=.04;Trips.tick(.04);
    if(!Lift10.active)break;
    if(q.phase!=='approach')data104.slip=max(data104.slip,abs(q.localY-P.y));
    if(q.phase==='enter'||q.phase==='exit')test(q.door>.999,'closing',q.phase);
    if(n%36===0){Trips.lens(state.time,.04);test(cam.position.toArray().every(Number.isFinite),'lens')}
 }
 data104.lifts++;data104.platformGap=max(data104.platformGap,abs(y-P.y));
 test(!Lift10.active&&q.finished&&!blocked(P.x,P.z,P.y)&&abs(y-P.y)<.001,'exit',b.no,k)
}
function closeTo(p,q=2){
 cam.position.set(p.x,p.y+1.61,p.z);cam.updateMatrixWorld();
 B.refresh(cam,q,true);G?.update(cam,q)
}
for(const b of [A.west,A.east]){
 const at=(u,v,k)=>b.at(u,v,b.level[k]),entry=b.at(0,11.96,b.town.G);
 route([entry,at(0,8.19,0),at(0,0,0),at(0,-4.63,0),b.lift],'entry'+b.no);
 stand(b.lift);
 for(let j=1;j<=b.n+1;j++){
    const k=j%(b.n+1);
    ride(b,k);data104.levels++;
    const p=(u,v)=>at(u,v,k),code=b.no+'/'+(k+1);
    const lobby=p(5.3,-4.63),turn=p(0,-4.63),middle=p(0,0);
    closeTo(middle,k%3);
    test(B.relative(b,P.y)===k&&B.location(P.x,P.y,P.z).includes(B.label(b,k)),code,'label');
    if(!k)continue;
    route([lobby,turn,middle,p(0,7.211)],code+' axis');
    if(k===b.n){
       route([lobby,turn,middle,p(-5.68,.227)],code+' roof');
    }else{
       const kind=(b.variant+k-1)%7;
       test(B.root.children.some(o=>o.visible&&o.name.startsWith('内厅 '+kind)&&abs(o.position.y-P.y)<.01&&abs(o.position.x-b.x)<1),code,'interior');
       for(const [tag,path]of [
         ['gallery',[lobby,turn,middle,p(-3.537,1.048)]],
         ['lounge',[lobby,turn,middle,p(3.96,.46)]],
         ['seat',[lobby,turn,middle,p(0,4.726),p(5.736,4.773)]],
         ['locker',[lobby,turn,p(0,-5.948),p(-2.653,-6.284)]]
       ])route(path,code+' '+tag);
       if(kind===1||kind===3)route([lobby,turn,p(0,-3.477),p(-6.6,-3.477)],code+' archive');
       data104.rooms++;
       if(G){
          const r=G.levels.find(p=>p.tower===b.no&&p.k===k);
          if(r?.artPoint)route([lobby,turn,middle,p(0,5.379),r.artPoint],code+' exhibition')
       }
    }
    stand(lobby);
 }
}
for(const {p} of A.rooms)test(!blocked(p.x,p.z,p.y),'room marker',p);
for(let d of [-1,0,1]){
 const z=2054+1.13*d,band=(x)=>({x,y:A.SH,z});
 route([band(2356),band(2440),band(2524)],'bridge lanes');
}
if(G){
 const mid={x:2440,z:2054,y:A.SH};
 for(const b of G.restaurants){
   const mouth=b.pt(0,-4.198);
   for(const row of [b.sale,b.service,...b.tables.map(t=>t.anchor)]){
      const step=Math.abs(row.z-b.sale.z)<.087?2.881:4.267;
      route([mid,mouth,b.pt(0,step),row],b.id+' access');
   }
   route([mid,mouth,b.pt(0,7.52)],b.id+' view');
 }
 for(const o of G.stations)route([mid,{...mid,z:o.p.z},o.p],o.id);
}
console.log(JSON.stringify(data104));assert.deepEqual(failed,[]);
if(G){
 const res=report.interaction={};res.views=0;res.art=0;res.dining=0;res.stock=0;res.scopes=0;res.prompts=0;res.openViews=0;
 const lookAt=(p,x,y,z)=>{
   cam.position.set(p.x,p.y+1.61,p.z);cam.lookAt(x,y,z);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   P.yaw=Math.atan2(x-p.x,p.z-z);P.pitch=Math.atan2(y-p.y-1.61,hypot(x-p.x,z-p.z));
   Shopfront10.render(cam,2)
 };
 function choose(a){
   const prev={...P};discover();
   test(state.nearest===a,'expected action',a.label,state.nearest?.label);
   if(state.nearest!==a)return false;
   interact();test(!!Trips.active,'inactive',a.label);
   if(!Trips.active)return false;
   Trips.tick(.017);Trips.lens(state.time,.017);Trips.cast(state.time,.017);
   test(cam.position.toArray().every(Number.isFinite),'camera');res.views++;
   return prev
 }
 const done=prev=>{
    Trips.press('KeyE');
    test(!Trips.active&&hypot(P.x-prev.x,P.z-prev.z,P.y-prev.y)<.001&&!blocked(P.x,P.z,P.y),'exit',prev.x,prev.z);
    if(Trips.active)Trips.leave(true)
 };
 const zones=G.root;
 for(const a of G.stations){
   const {p}=a;stand(p);closeTo(p);lookAt(p,2440+a.x,A.SH+1.54,2054+a.z);
   const prev=choose(a.action);if(!prev)continue;
   for(let n of [22,8,56]){
      Trips.lens(state.time,.016);test(abs(cam.fov-n)<.01,'scope',cam.fov,n);
      Trips.press('KeyQ');Trips.tick(.017)
   }
   Trips.press('KeyR');Trips.tick(.017);done(prev);res.scopes++
 }
 for(const b of G.restaurants){
   const table=Shopfront10.tables.get(b.id);assert(table);
   for(const v of Shopfront10.materialize(table)){
      const p={x:v.x,y:A.SH,z:v.z+b.d*1.434};stand(p);closeTo(p);const h=Shopfront10.product(v.key).height;
      lookAt(p,v.x,v.y+.529*h*v.scale,v.z);const a=Shopfront10.point();
      test(a&&Shopfront10.selection===v,'aim',b.id,v.key,a?.label);
      test(!blocked(P.x,P.z,P.y),'cash',b.id,v.key);
      if(!a)continue;
      a.fn();test(Trips.active?.kind==='retail10'&&Trips.active.item.key===v.key,'browse',b.id,v.key);res.stock++;
      if(Trips.active){Trips.lens(state.time,.016);Trips.leave(true)}
   }
   const pass=G.actions.find(a=>a.label.startsWith(b.title)&&a.label.includes('查看今日'));
   stand(b.service);closeTo(b.service);const v=b.pt(7.13,1.518,1.137);
   lookAt(b.service,v.x,v.y,v.z);
   const first=choose(pass);if(first)done(first);
   for(const q of b.tables)for(const k of [0,1]){
      state.seat=k;stand(q.anchor);closeTo(q.anchor);const v=b.pt(q.u,q.v,.821);
      lookAt(q.anchor,v.x,v.y,v.z);
      const eyes=b.pt(q.u,k?q.v+.971:q.v-.971,1.31);
      for(const position of [new V(eyes.x,eyes.y,eyes.z),cam.position]){
         const dir=new V(0,0,b.d);
         const ray=new T.Raycaster(position,dir,.047,abs(2054+b.d*12.31-position.z)+.127);
         G.root.updateWorldMatrix(true,true);
         const candidates=[];G.root.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)candidates.push(o)});
         const hit=ray.intersectObjects(candidates,false)[0];
         test(!hit,'outward window',b.id,q.u,k,hit?.object.name);res.openViews++
      }
      const prev=choose(q.prompt);if(!prev)continue;
      for(let i=0;i<105;i++)Trips.tick(.017);
      const expect=b.pt(q.u,q.v+(k?1:-1)*.971);
      test(hypot(P.x-expect.x,P.z-expect.z)<.004,'seat alignment',k);
      Trips.press('KeyQ');Trips.lens(state.time,.015);test(cam.fov===51,'setting');res.views++;
      Trips.press('KeyC');Trips.lens(state.time,.015);Trips.cast(state.time,.015);
      test(partnerModels[k].root.visible,'self portrait',k);
      const ray=new T.Raycaster(cam.position,cam.getWorldDirection(new V()),.025,
        cam.position.distanceTo(new V(expect.x,A.SH+1.028,expect.z))-.09);
      G.root.updateWorldMatrix(true,true);
      const candidates=[];G.root.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)candidates.push(o)});
      const obstruction=ray.intersectObjects(candidates,false)[0];
      test(!obstruction,'seat photo occlusion',b.id,q.u,k,obstruction?.object.name);
      done(prev);res.dining++
   }
 }
 for(const r of G.levels)if(r.artPoint){
    const p=r.artPoint,b=r.tower===13?A.west:A.east;stand(p);closeTo(p);
    lookAt(p,p.x+b.s*2,p.y+1.44,p.z);
    const a=G.actions.find(q=>q.x===p.x&&q.z===p.z&&q.y===p.y);
    const prev=choose(a);if(!prev)continue;
    for(let j=0;j<2;j++){Trips.press('KeyC');Trips.lens(state.time,.016);test(cam.position.toArray().every(Number.isFinite),'art camera');res.views++}
    done(prev);res.art++;
    for(const v of [r.landing,r.seat,r.main,r.luggage]){
       stand(v);discover();
       test(!!state.nearest&&!G.actions.includes(state.nearest),'old action',r.id,v.x,v.z);res.prompts++
    }
 }
 test(!state.modal&&!Trips.active,'session teardown');
 const stops=[...G.stations.map(s=>s.p),...G.restaurants.map(b=>b.front),...A.rooms.map(r=>r.p)];
 const dry=()=>{cam.position.set(0,1,0);G.update(cam,0);assert.equal(G.metrics.bytes,0);assert.equal(G.metrics.loads,G.metrics.releases)};
 dry();
 const reports=[];
 for(let i=0;i<3;i++){
    const sizes=[];
    for(let q=0;q<3;q++)for(let p of stops){
       cam.position.set(p.x,p.y+1.615,p.z);G.update(cam,q);
       sizes.push(G.metrics.bytes);
       test(G.metrics.levels<=1,'overlap',p.x,p.y,G.metrics.levels);
    }
    dry();reports.push(sizes)
 }
 assert.deepEqual(reports[0],reports[1]);assert.deepEqual(reports[1],reports[2]);
 report.residency={...G.metrics,sizes:reports[0]};console.log('interaction',res,failed);
 assert.deepEqual(failed,[])
}
if(G){
 const D=Doors10;
 const checkDoor=b=>{
    const a=D.byId.get('street'+b.index);
    assert(a);const pos=(u,v)=>D.coord(a,u,v+a.track);
    const advance=()=>{state.time+=.026;cam.position.set(P.x,P.y+1.626,P.z);D.refresh(cam,2)};
    for(let sign of [-1,1]){
       state.peer=null;stand(pos(0,9));state.time+=2;advance();
       assert(D.touches(a,pos(0,0),.31,1.822));
       const start=pos(.708,sign*5.8);stand(start);
       for(let j=0;j<=88;j++){
          const v=sign*(5.8-11.6*j/88),p=pos(.708,v);
          state.peer=pos(-.708,-v);advance();
          assert(traverseGround(p.x,p.z));riseAndFall(.026);
          if(abs(v)<.44)assert(a.open>.999&&!D.touches(a,P,.31)&&!D.touches(a,state.peer,.31))
       }
       state.peer=pos(.2,0);
       for(let j=0;j<50;j++)advance();
       assert(a.open>.999&&!D.touches(a,state.peer,.33));state.peer=null;
       data104.deckDoors++
    }
 };
 for(const b of [A.west,A.east]){
    checkDoor(b);const floor=b.bridgeLevel;
    stand(b.lift);state.peer=b.at(5.3,-4.63,b.level[floor]);
    ride(b,floor);
    assert(hypot(state.peer.x-P.x,state.peer.z-P.z)>.51);
    state.peer=null;ride(b,0)
 }
 for(const w of G.walks)route(w.path,w.id);
 for(const r of A.rooms){
    const b=A.west,h=b.level[r.floor],at=(u,v)=>b.at(u,v,h);
    route([at(5.3,-4.63),at(0,-4.63),at(0,3.83),r.p],r.id)
 }
 for(const b of [A.west,A.east]){
    const outside=b===A.west?2375.339:2504.661;
    route([{x:outside,z:2054,y:A.H},b.at(0,8.2,b.F),b.at(0,0,b.F),b.at(0,-4.63,b.F),b.lift],'ground approach '+b.no);
 }
 // Player and companion on different public upper levels.
 state.joined=true;state.peer=A.west.at(-1,3,A.west.level[23]);
 closeTo(A.west.at(0,0,A.SH));assert.equal(G.metrics.levels,2);
 state.peer=null;state.joined=false;
 closeTo(A.west.at(0,0,A.SH));assert.equal(G.metrics.levels,1);
 const materialKeys=new Set();
 closeTo(G.restaurants[0].front);
 G.root.traverseVisible(o=>{
   const m=o.material;if(!m?.customProgramCacheKey?.().startsWith('azure104/'))return;
   materialKeys.add(m.name);
   const p=T.ShaderLib.phong,shader={uniforms:{},vertexShader:p.vertexShader,fragmentShader:p.fragmentShader};
   m.onBeforeCompile(shader);assert.equal(shader.uniforms.azDusk,nightMix)
 });
 assert.equal(materialKeys.size,2);
 assert.deepEqual(failed,[]);
 console.log('doors',data104.deckDoors,'all rides',data104.lifts,'paths',data104.paths);
 const view=report.localLOD={};
 for(const [id,x,z]of [['counter',2405.917,2046],['centre',2440,2054],['far',2440,2598],['tower',2356,2054]]){
    const count={calls:0,tri:0};
    cam.position.set(x,A.SH+1.625,z);G.update(cam,2);
    for(const node of [G.root,G.far])node.traverseVisible(o=>{
       if(!o.isMesh)return;
       count.calls++;count.tri+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1)
    });
    view[id]=count
 }
 if(process.env.SAVE)fs.writeFileSync(home+'/楼层与设施.json',JSON.stringify({places:G.places,walks:G.walks,art:G.art},null,2)+'\n');
}
