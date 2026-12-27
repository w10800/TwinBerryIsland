(()=>{
 const city=Boroughs10,failed=[],samples=[],labels=[];
 let checks=0,steps=0,rooms=0,seats=0,pages=0,portals=0;
 const before={...P},old={seat:state.seat,peer:state.peer,started:state.started,travel:state.travel,nav:state.nav},
     pose=cam.position.clone(),rotation=cam.quaternion.clone(),fov=cam.fov;
 const ok=(test,...msg)=>{checks++;if(!test&&failed.length<24)failed.push(msg)};
 function go(b,k,x,z){
   const p=b.at(x,z,b.level[k]);place(p.x,p.z,-b.a,-.066,p.y);
   return p
 }
 function walk(b,k,points){
   const y=b.level[k];
   go(b,k,...points[0]);
   for(const [x,z] of points.slice(1)){
      const p=b.at(x,z,y),u=P.x,v=P.z,n=Math.ceil(hypot(p.x-u,p.z-v)/.107);
      for(let j=1;j<=n;j++){
        const a=u+(p.x-u)*j/n,d=v+(p.z-v)*j/n;
        steps++;
        if(!traverseGround(a,d)||abs(y-P.y)>.13){
          ok(false,'室内通行',b.index,k,x,z,solidAtFoot(a,d,supportAt(a,d,P.y))?.kind);return
        }
      }
      ok(true,'步行')
   }
 }
 function current(b,k,x,z,tag){
   const p=go(b,k,x,z),v=city.forPlayer();
   ok(!solidAtFoot(p.x,p.z,p.y,.38,1.838,false),'家具与人重叠',k,x,z);
   ok(v&&String(v.label).includes(tag),'触点',b.index,k,tag,v?.label);
   return v
 }
 function checkVisual(b,k,portal){
    const p=b.at(.113,.376,b.level[k]+1.613);
    cam.position.set(p.x,p.y,p.z);city.refresh(cam,2,true);
    const kind=(b.variant+k-1)%7;
    const id='内厅 '+kind+(portal?' · 高廊':'');
    const g=city.root.children.find(v=>v.visible&&v.name===id&&abs(v.position.x-b.x)<.03&&abs(v.position.y-b.level[k])<.036);
    ok(g,'楼层未挂载',b.no,k,id);
    if(!g)return;
    let triangles=0,draws=0;
    g.traverse(o=>{
      if(!o.geometry)return;
      const a=o.geometry.attributes.position;
      triangles+=(o.geometry.index||a).count/3*(o.isInstancedMesh?o.count:1);draws++;
      ok(a.array.every(Number.isFinite),'几何',o.name);
    });
    ok(triangles<30000&&draws<20,'室内开销',kind,triangles,draws);
    samples.push([b.no,k+1,id,Math.round(triangles),draws])
 }
 try{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys();
   state.started=true;state.travel='';state.peer=null;
   const hero=city.reef.hero,texts=['坐下休息','翻阅风景册','查看手作','试用相机','取用设备','下午茶','花房选购'];
   for(let kind=0;kind<7;kind++){
      const k=hero.level.findIndex((y,j)=>j>=11&&(hero.variant+j-1)%7===kind);
      const route=[[5.3,-4.63],[0,-4.63],[0,-5.948],[-2.653,-6.284],[-2.653,-3.117],[-3.537,1.048],[0,.46],[3.96,.46],[2.361,.411],[2.361,4.773],[5.736,4.773],[0,4.773],[0,7.145]];
      walk(hero,k,route);walk(hero,k,route.slice().reverse());
      checkVisual(hero,k,false);
      for(const [x,z,t] of [[5.3,-4.63,'电梯'],[-3.537,1.048,texts[kind]],[0,-5.948,'存取行李'],[3.96,.46,'茶点']])current(hero,k,x,z,t);
      const art=current(hero,k,-2.653,-6.284,'旅人画册');
      if(art&&art.label.includes('旅人画册')){
        art.fn();
        const first=$('heading').textContent;labels.push(first);
        ok($('townPrint10')?.width===704,'画面',kind);
        $('nextPage10')?.click();ok($('heading').textContent!==first,'下一页',kind);
        $('prevPage10')?.click();ok($('heading').textContent===first,'上一页',kind);
        $('backRoom10')?.click();ok(!state.modal,'返回室内',kind);pages++
      }
      if(state.modal)closeSheet();
      for(let seat of [0,1]){
        state.seat=seat;
        const act=current(hero,k,5.736,4.773,'窗边落座');
        if(!act||!act.label.includes('窗边落座'))continue;
        const saved={...P};act.fn();
        ok(Trips.active?.kind==='townSeat','入座',kind,seat);
        if(!Trips.active)continue;
        for(let j=0;j<20;j++)Trips.tick(.036);
        Trips.lens(11,.016);
        ok(cam.position.y>hero.level[k]+1.1&&cam.position.y<hero.level[k]+1.72,'眼高',k);
        Trips.press('KeyC');Trips.tick(.041);Trips.lens(11.12,.016);Trips.active.cast?.(11.16);
        ok(cam.position.toArray().every(Number.isFinite),'合影镜头',kind,seat);
        Trips.press('KeyE');
        ok(!Trips.active&&hypot(P.x-saved.x,P.z-saved.z)<.031&&!solidAtFoot(P.x,P.z,P.y,.29,1.82,false),'起身',kind,seat);
        seats++
      }
      rooms++
   }
   ok(new Set(labels).size===7,'画册应有七幅图',labels);
   for(const b of city.reef.buildings.filter(h=>h.bridgeLevel)){
      const k=b.bridgeLevel;
      checkVisual(b,k,true);
      // Three parallel traces exercise both width and headroom at the joint.
      for(const u of [-1.426,0,1.426]){
        walk(b,k,[[u,5.8],[u,8.24],[u,9.337],[u,8.24],[u,5.8]]);
        const p=b.at(u,8.22,b.level[k]);
        ok(!solidAtFoot(p.x,p.z,p.y,.39,2.131,false),'高廊净空',b.index,u)
      }
      portals++
   }
   ok(rooms===7&&pages===7&&seats===14&&portals===2,'覆盖率')
 }finally{
    if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
    Object.assign(state,old);clearKeys();place(before.x,before.z,before.yaw,before.pitch,before.y);
    cam.position.copy(pose);cam.quaternion.copy(rotation);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    city.refresh(cam,2,true);optics.reset()
 }
 return JSON.stringify({failed,checks,steps,rooms,pages,seats,portals,samples})
})()
