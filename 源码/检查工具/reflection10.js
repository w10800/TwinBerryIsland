(()=>{
 // Count real submissions rather than estimating visibility from distance.
 // Only the temporary audit copy observes the renderer.
 const sub=scene.getObjectByName('月下眠 · 海底影院和卧室');
 const glow=scene.getObjectByName('月下眠 · 门廊光晕');
 const result={failed:[],views:[],mirrors:0,interior:0,geometry:0};
 const prior={...P},settings=fxPreference,pose=cam.position.clone(),rot=cam.quaternion.clone(),aspect=cam.aspect,fov=cam.fov;
 const saved=ren.render,draw=ren.renderBufferDirect;
 const group=new Set();
 sub.traverse(o=>group.add(o));
 const check=(v,...why)=>{if(!v&&result.failed.length<12)result.failed.push(why)};
 let step,insideMirror=false;
 ren.render=function(world,camera){
    const previous=insideMirror;
    insideMirror=world===scene&&camera!==cam&&camera.isPerspectiveCamera;
    if(insideMirror){
       result.mirrors++;
       check(!sub.visible,'镜像中出现水下套房',step.name);
       check(!sea.visible&&!matPool.visible,'水面递归',step.name)
    }
    try{return saved.apply(ren,arguments)}finally{insideMirror=previous}
 };
 ren.renderBufferDirect=function(camera,world,g,m,o){
    if(group.has(o)){
       check(!insideMirror,'镜像多余构件',o.name);
       if(camera===cam)step.hall++
    }
    if(o===glow&&camera===cam)step.halos++;
    return draw.apply(ren,arguments)
 };
 try{
    fxPreference='high';state.started=true;clearKeys();
    for(const [name,x,y,z,u,v,w,expected] of [
      ['月牙湾起点',1.523,1.622,-23.619,4,2,3,false],
      ['入口侧面',1.52,1.62,-23.62,-5,2.71,-22.61,false],
      ['楼梯口',-5,1.65,-24.7,-5,-2.1,-15,true],
      ['下楼',-5,.419,-21,-5,-3,-11,true],
      ['进影院',-5,-6.35,-8,-5,-4.6,6,true],
      ['卧室',-5,-6.35,3,-5,-4.55,9,true],
      ['回到入口',-10.99,1.75,-25.94,-5,2.4,-19.5,false],
      ['湖畔',-4794.66,.927,-3000.86,-4813,1,-3007,false]
    ]){
       place(x,z,Math.atan2(u-x,z-w),0,y);step={name,hall:0,halos:0};
       const t=state.time;
       cam.position.set(x,y+1.63,z);cam.lookAt(u,v,w);cam.fov=67;
       cam.updateProjectionMatrix();cam.updateMatrixWorld();
       for(const tick of ticks)tick(t,0);
       actorsUpdate(t,.017);lighting(t,.017);optics.reset();optics.frame(false);
       check(sub.visible===expected,'入口视线',name,sub.visible);
       if(!expected)check(step.hall===0,'室外提交',name,step.hall);
       if(name==='入口侧面'||name==='回到入口')check(step.halos>0,'门灯',name);
       if(name==='卧室'||name==='进影院'){
          check(step.hall>0,'室内缺失',name);
          result.interior+=step.hall
       }
       check(ren.getRenderTarget()===null&&sea.visible&&matPool.visible,'状态恢复',name);
       result.views.push(step)
    }
    for(const tile of landTiles.children){
       const box=tile.geometry?.boundingBox;
       if(!box)continue;
       check(box.min.y<=box.max.y&&Number.isFinite(box.max.x+box.min.z+box.max.y),'地形边界',tile.name);
       result.geometry++
    }
    check(result.mirrors>1&&result.interior>0&&result.geometry>1000,'无有效采样')
 }finally{
    ren.render=saved;ren.renderBufferDirect=draw;fxPreference=settings;
    place(prior.x,prior.z,prior.yaw,prior.pitch,prior.y);
    cam.position.copy(pose);cam.quaternion.copy(rot);cam.aspect=aspect;cam.fov=fov;
    cam.updateProjectionMatrix();cam.updateMatrixWorld();optics.reset()
 }
 return result
})()
