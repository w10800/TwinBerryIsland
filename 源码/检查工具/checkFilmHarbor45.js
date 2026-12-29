(()=>{
 // In a disposable game session. No records, payments, or photos.
 const api=Portside10,root=scene.getObjectByName('棕影放映馆'),issues=[],out={sessions:0,rectangles:0,angles:[],stops:0,focus:0,views:0};
 if(!root||Trips.active||state.modal||state.peer||state.ride||state.travel||!state.started)return {issues:['需要独立步行场景']};
 const prior={...P},nav=state.nav,pc=cam.position.clone(),qc=cam.quaternion.clone(),fov=cam.fov;
 const check=(ok,...a)=>{if(!ok&&issues.length<24)issues.push(a)};
 const focus=title=>api.actions.find(o=>o.label.includes(title));
 const ray=new T.Raycaster(),dir=new V(),surfaces=[],screens=[],chairs=[];
 const light=()=>{Trips.tick(.065);Trips.lens(.065,.065);check(cam.position.toArray().every(Number.isFinite),'invalid eye');root.updateWorldMatrix(true,true)};
 root.traverse(o=>{
    if(!o.isMesh)return;
    if(!o.material.transparent&&!o.name.includes(' · 天际线'))surfaces.push(o);
    if(o.material.map?.image?.width===832&&o.material.map?.image?.height===416)screens.push(o);
    if(o.geometry.name==='Palm45 · Seat')chairs.push(o)
 });
 function testScreen(index){
    const o=screens[index];if(!o)return;
    const aim=(u,v)=>new V(o.geometry.parameters.width*u,o.geometry.parameters.height*v,0).applyMatrix4(o.matrixWorld);
    for(const x of [-.472,0,.472])for(const y of [-.452,0,.452]){
       const target=aim(x,y);dir.subVectors(target,cam.position);ray.set(cam.position,dir.normalize());ray.near=.012;ray.far=cam.position.distanceTo(target)+.035;
       const item=ray.intersectObjects(surfaces,false)[0];
       check(item?.object===o,'screen occlusion',index,x,y,item?.object?.name);
       out.rectangles++
    }
 }
 function enter(a){
    place(a.x,a.z,0,-.065,a.y);check(!solidAtFoot(a.x,a.z,a.y,.27,1.822,false),'collision',a.label);
    discover();check(state.nearest===a,'nearest',a.label,state.nearest?.label);
    a.fn();check(Trips.active,'open',a.label);out.sessions++;light()
 }
 function quit(a){
    Trips.press('KeyE');check(!Trips.active&&hypot(P.x-a.x,P.y-a.y,P.z-a.z)<.099,'return',a.label)
 }
 try{
    check(screens.length===2&&screens[0].material.map===screens[1].material.map,'paired live projection',screens.length);
    screens.sort((a,b)=>b.geometry.parameters.width-a.geometry.parameters.width);
    check(chairs.reduce((s,a)=>s+a.count,0)===21,'seat count');
    check(root.getObjectByName('棕影 · 胶片放映机')&&root.getObjectByName('棕影 · 模型转台'),'missing rigs');
    for(const a of api.actions.filter(o=>o.label.endsWith('电梯'))){
       check(!solidAtFoot(a.x,a.z,a.y,.395,1.897,false),'landing',a.label,a.y);out.stops++
    }
    for(const [i,a]of [focus('入座 · 鲸过月湾'),focus('暮色放映 · 观看')].entries()){
       enter(a);testScreen(i);const start=cam.position.clone();
       for(const key of ['KeyQ','KeyF','KeyF','KeyC']){
          Trips.press(key);light();
          if(key==='KeyF'&&cam.position.distanceTo(start)>1)out.views++
       }
       check(cam.position.distanceTo(start)<.01,'screen return',a.label);quit(a)
    }
    for(const a of api.actions.filter(s=>s.label==='入座 · 鲸过月湾')){
       enter(a);testScreen(0);const view=cam.position.clone();
       check(abs(view.x-a.x)<.099&&abs(abs(view.z-a.z)-1.089)<.01,'actual seat',view.toArray());
       Trips.press('KeyR');light();testScreen(0);Trips.press('KeyR');light();
       check(view.distanceTo(cam.position)<.021,'seat after central view',a.x);quit(a)
    }
    const a=focus('光学工作室 · 试镜'),turn=root.getObjectByName('棕影 · 模型转台');
    enter(a);
    for(let j=0;j<3;j++){
       const want=[71,45,24][j]+(innerWidth<innerHeight?11:0);
       check(abs(cam.fov-want)<.021,'field',j,cam.fov,want);out.angles.push(cam.fov);
       const eye=cam.position.clone();Trips.press('KeyF');light();check(cam.position.distanceTo(eye)>1.02,'macro',j);
       cam.getWorldDirection(dir);ray.set(cam.position,dir);ray.far=1.334;
       const h=ray.intersectObjects(surfaces,false)[0];
       check(h?.object?.geometry?.name==='Palm45 · Prime'||h?.object?.geometry?.name==='Palm45 · Camera'||h?.object?.geometry?.name==='Palm45 · Converter','lens',j,h?.object?.name,h?.distance);out.focus++;
       Trips.press('KeyF');Trips.press('KeyR');light();
       check(abs(cam.position.x+61.68)<.02&&abs(cam.fov-want)<.021,'north window',j);
       cam.getWorldDirection(dir);ray.set(cam.position,dir);ray.far=2.1;
       check(!ray.intersectObjects(surfaces,false).length,'north window blocked',j);
       Trips.press('KeyR');Trips.press('KeyQ');light()
    }
    Trips.press('KeyC');for(let k=0;k<13;k++)light();
    check(abs(turn.rotation.y-PI/4)<.001,'turntable',turn.rotation.y);
    quit(a);check(abs(turn.rotation.y)<.001,'reset',turn.rotation.y);
    const club=focus('放映会客室 · 选座');enter(club);const seat=cam.position.clone();
    out.stills=0;
    for(let k=0;k<4;k++){
       Trips.press('KeyQ');light();cam.getWorldDirection(dir);ray.set(cam.position,dir);ray.far=1.33;
       const h=ray.intersectObjects(surfaces,false)[0];
       check(h?.object?.material?.map?.name==='鲸过月湾 · 镜头手记','story frame',k,h?.object.name);
       out.stills++
    }
    Trips.press('KeyQ');light();check(cam.position.distanceTo(seat)<.02,'club return');quit(club);
    check(out.views===2,'archival camera',out.views)
 }finally{
    if(Trips.active)Trips.leave(true);place(prior.x,prior.z,prior.yaw,prior.pitch,prior.y);state.nav=nav;
    cam.position.copy(pc);cam.quaternion.copy(qc);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 return {issues,out}
})()
