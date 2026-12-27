(()=>{
 // Evaluate once in the complete game closure, offline, with the normal
 // requestAnimationFrame loop paused. No purchase or album changes.
 const output={failed:[],checks:0,steps:0,subjects:[],angles:0,photos:[],triangles:0};
 const check=(pass,what,...more)=>{
   output.checks++;if(!pass&&output.failed.length<25)output.failed.push([what,...more]);
   return pass
 };
 if(state.modal||state.joined||state.boat||state.travel||state.ride||Trips.active)
   return JSON.stringify({...output,failed:['请从离线空闲状态运行']});
 const X=4435,Y0=4.34,Z=-1045;
 const origin={...P},old={...state},sound0=sound.enabled,take=Trips.snapshot,
   eye=cam.position.clone(),rot=cam.quaternion.clone(),angle=cam.fov;
 const nodes=[],oldFrames=[];
 scene.traverse(o=>{
   if(!o.isInstancedMesh||!o.material?.name?.endsWith(' · 水下皮肤'))return;
   nodes.push(o);output.triangles+=o.count*o.geometry.index.count/3;
   oldFrames.push([o.instanceMatrix.array.slice(),o.geometry.attributes.rhythm.array.slice(),o.parent.visible])
 });
 function walk(a,b,x,z){
   const n=Math.ceil(Math.hypot(x-a,z-b)/.085);
   place(X+a,Z+b,Math.atan2(x-a,b-z),-.035,Y0);
   for(let j=1;j<=n;j++){
    const u=X+a+(x-a)*j/n,v=Z+b+(z-b)*j/n;
    if(!check(traverseGround(u,v)&&Math.abs(P.y-Y0)<.088&&!solidAtFoot(u,v,P.y,.266,1.822,false),'步道',u-X,v-Z))return;
    output.steps++
   }
 }
 function run(name,fn){
   try{fn()}catch(e){output.failed.push([name,e.message])}
   finally{if(Trips.active)Trips.leave(true)}
 }
 try{
  state.started=true;state.third=false;state.peer=null;state.nav='';sound.enabled=false;clearKeys();
  Trips.snapshot=(name,callback)=>{output.photos.push(name);callback?.('')};
  check(nodes.length===6&&output.triangles>0&&output.triangles<=120000,'固定批次',nodes.length,output.triangles);
  check(nodes.reduce((n,o)=>n+o.count,0)===106,'动物数');
  for(let side of [-1,1]){
    const label=side<0?'珊瑚浅湾':'深蓝洄游';
    const group=nodes.filter(o=>o.parent.name.startsWith(label));
    const species=side<0?['绿海龟','丝蝴蝶鱼','粉蓝刺尾鱼','绿海龟']:['黑鳍礁鲨','白点鹰鳐','黄尾鲹'];
    const x=side*18.6,z=2.26;
    run(label,()=>{
     walk(.0,0,x,0);walk(x,0,x,z);
     check(Math.hypot(P.x-X-x,P.z-Z-z)<.05,'动作脚点',label);
     P.yaw=Math.PI;P.pitch=.24;
     discover();
     if(!check(String(state.nearest?.label).startsWith(label),'动作冲突',label,state.nearest?.label))return;
     const standing={...P};interact();
     if(!check(Trips.active?.kind==='reefWatch10','会话',label))return;
     for(let i=0;i<species.length;i++){
       if(i)Trips.press('KeyQ');
       const before=$('sessionHint').textContent;
       Trips.press('KeyR');
       check($('sessionHint').textContent!==before,'科普切换',label,i);
       check($('sessionData').textContent.includes(species[i]),'主角',label,i,$('sessionData').textContent);
       for(let j=0;j<93;j++){
         const t=216*j/93;
         Trips.tick(.041);Trips.look(.123*Math.cos(t*.149),.141*Math.sin(t*.097));Trips.lens(t,.041);
         const a=Math.abs(cam.position.x-X),h=cam.position.y-Y0,b=Math.abs(cam.position.z-Z);
         check(side*(cam.position.x-X)>0&&a>6.45&&a<31.55&&h>1.91&&h<11.65&&b<11.55&&
                (b>=4.9||h>=6.85),'机位边界',label,i,t,a,h,b);
         check(cam.quaternion.toArray().every(Number.isFinite)&&Number.isFinite(cam.fov),'镜头有限',i);
         check(Math.hypot(standing.x-P.x,standing.z-P.z,standing.y-P.y)<.001,'物理站位',label);
         output.angles++
       }
       const wide=cam.fov;Trips.press('KeyC');Trips.lens(0,.041);
       check(cam.fov<wide,'特写',label,i);
       Trips.press('Space');check(output.photos.at(-1)?.includes(species[i]),'相册标题',label,i);
       output.subjects.push(species[i])
     }
     check(group.length===3,'批次数',label,group.length);
     for(const node of group){
       const m=node.instanceMatrix.array.slice(),b=node.geometry.attributes.rhythm.array.slice();
       Trips.lens(.771+node.count*.18,.04);
       check(node.instanceMatrix.array.some((v,i)=>Math.abs(v-m[i])>.001),'游动',node.name);
       check(node.geometry.attributes.rhythm.array.some((v,i)=>Math.abs(v-b[i])>.001),'骨架相位',node.name)
     }
     Trips.press('KeyE');
     check(!Trips.active&&Math.hypot(P.x-standing.x,P.z-standing.z,P.y-standing.y)<.002,'起身',label);
     walk(x,z,x,0);walk(x,0,side*34,0)
    })
  }
  walk(0,12,0,-12);
  check(output.photos.length===7,'照片回调',output.photos.length)
 }finally{
   if(Trips.active)Trips.leave(true);
   Trips.snapshot=take;
   for(let i=0;i<nodes.length;i++){
     const node=nodes[i],[m,a,visible]=oldFrames[i];
     node.instanceMatrix.array.set(m);node.geometry.attributes.rhythm.array.set(a);
     node.instanceMatrix.needsUpdate=true;node.geometry.attributes.rhythm.needsUpdate=true;
     node.parent.visible=visible
   }
   place(origin.x,origin.z,origin.yaw,origin.pitch,origin.y);
   Object.assign(state,old);sound.enabled=sound0;
   cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=angle;
   cam.updateProjectionMatrix();cam.updateMatrixWorld();optics.reset()
 }
 return JSON.stringify(output)
})()
