(()=>{
 // Isolated single player. Sample the same horizon, lights, props and
 // spray that the player sees, including transfer into the pocket renderer.
 const K=Karst10,R=K.route,old={...P},saved={seat:state.seat,peer:state.peer,time:state.time};
 const summary={checks:0,panels:0,sunPools:0,beacons:0,spread:0,dim:0,lamps:0,travels:0,descents:0,
     beads:0,fans:0,surface:0,apex:0,glide:0,stopped:0,anchors:0};
 const failed=[],check=(v,...reason)=>{
    summary.checks++;if(!v&&failed.length<12)failed.push(reason);return !!v
 };
 if(Trips.active||state.travel||state.ride||state.joined)return {summary,failed:[['idle game required']]};
 try{
   for(const from of [0,1]){
      state.seat=from;state.peer=null;
      const o=K.stops[from];place(o.x,o.z,o.yaw,-.052,o.y);
      if(!check(Trips.play(o.id),'登船',o.id))continue;
      const v=Trips.active,world=K.graphics,boat=K.boat;
      if(!check(world?.wake&&world?.lamp&&world.aftLamp,'水面与灯位')){Trips.leave(true);continue}
      const {waves,spray,arcs,crest}=world.wake;
      const p=spray.geometry.attributes.position,records=spray.geometry.attributes.spumeK;
      const materials=world.panels[0].sheet.material.uniforms;
      const passage=spray.material.uniforms.passageK;
      if(from===0){
         summary.beacons=world.beacons.length;summary.beads=p.count;
         summary.fans=arcs.geometry.attributes.jetK.count/12;
         summary.surface=crest.geometry.index.count/3;
         for(let j=0;j<p.count;j++){
            const speed=(.337+5.287*K.gears[3]/K.gears[4])*(.266+.761*records.getY(j)**2);
            const high=speed*speed/(2*9.81);
            if(high>.68)summary.apex++;
            check(p.getZ(j)>.69&&p.getZ(j)<3.18&&Math.abs(p.getX(j))===1,'入水线',j)
         }
         check(summary.beads>=700&&summary.apex>=35&&summary.fans>=100&&summary.surface>=1300,'碎波分布');
         for(const a of [spray,crest,arcs])check(a.material.uniforms.passageK===passage,'浪相',a.name);
         for(const {sheet} of [...world.panels,...world.exterior]){
            const g=sheet.geometry,s=g.attributes.exposureK;
            check(s&&s.count===g.attributes.position.count&&s.itemSize===4&&s.normalized,'采光属性');
            if(s)for(let i=0;i<s.count;i++){
               if(s.getX(i)<.01&&s.getY(i)<.024&&s.getW(i)<.07)summary.dim++;
               if(s.getY(i)>.48)summary.spread++
            }
            summary.panels++
         }
         check(summary.dim>6200&&summary.spread>100,'暗区与明区');
         for(const q of world.shafts){
            const bright=world.wetLight(q.d,q.x),rim=world.wetLight(q.d,q.x+1.76*q.width);
            check(bright[1]>.58&&bright[1]>rim[1]+.24,'天井光斑',q.d);summary.sunPools++
         }
         for(const q of world.beacons){
            check(world.wetLight(q.d,q.x)[3]>.91&&world.wetLight(q.d,0)[3]<.116,'引航灯',q.d)
         }
      }
      const placeBoat=(d0,speed,view=1)=>{
         Object.assign(v,{mode:1,speed,d:from?R.length-d0:d0,hold:+!speed,view,follow:+(view===1),prow:+(view===2),tilt:0,pan:0});
         v.tick(0);v.lens();v.cast(state.time);boat.updateWorldMatrix(true,true)
      };
      for(const f of [.112,.461,.854]){
         state.time=16.72+f;
         placeBoat(R.length*f,K.gears[3],2);
         check(!!v.draw,'内部航段',from,f);
         world.render(true,v.at,1);
         for(const [id,light,source] of [['艏',world.lamp,materials.launch10],['艉',world.aftLamp,materials.stern10]]){
            const bulb=boat.getObjectByName('清越 · '+id+'灯');
            if(!check(bulb&&light.isPointLight&&light.intensity>.34&&source,'灯具',id))continue;
            const c=bulb.getWorldPosition(new T.Vector3());
            check(light.position.distanceTo(c)<.0001&&source.value.distanceTo(c)<.0001&&light.matrixWorld.elements.every(Number.isFinite),'灯芯与照明',from,id);
            if(id==='艏')check(cam.position.distanceTo(c)>1.,'船头机位避开提环',cam.position.toArray());
            summary.lamps++
         }
         const d=materials.vessel10.value;
         const axis=R.section(v.at),c=v.direction;
         check(Math.hypot(d.x-boat.position.x,d.y-boat.position.z)<.0001&&d.z*axis.dx*c+d.w*axis.dz*c>.999,'灯影航向',from,f);
         check(Math.abs(materials.hull10.value.y-K.gears[3]*c)<.01&&waves.parent===world.world&&waves.visible,'正反航迹',from,f);
         summary.travels++
      }
      for(const speed of [0,...K.gears]){
         placeBoat(.382*R.length,speed);
         check(waves.visible===!!speed&&Math.abs(passage.value.w-speed)<.0001,'浪花档位',from,speed);
         check(passage.value.x>=0&&passage.value.x<=1&&Math.abs(passage.value.x-speed/K.gears[4])<.0001,'浪高',speed);
         summary.glide++
      }
      v.hold=1;
      let last=passage.value.x;
      for(let i=0;i<110;i++){
         state.time+=.04;v.tick(.04);v.lens();v.cast(state.time);
         check(passage.value.x<=last+.0001,'停船衰减',from,i);
         last=passage.value.x;summary.descents++
      }
      check(v.speed===0&&!waves.visible,'停船后残留尾迹',from);summary.stopped++;
      boat.updateWorldMatrix(true,true);
      for(const sign of [-1,1]){
         const p=new T.Vector3(sign*.788,.18,1.42);
         const ray=new T.Raycaster(p.clone().add(new T.Vector3(0,-.088,0)).applyMatrix4(boat.matrixWorld),
            new T.Vector3(0,1,0).applyQuaternion(boat.quaternion),0,.62);
         const hits=ray.intersectObjects(boat.children.filter(o=>o.isMesh),false);
         const lateral=new T.Raycaster(new T.Vector3(sign*.795,.323,1.25).applyMatrix4(boat.matrixWorld),
            new T.Vector3(0,0,1).applyQuaternion(boat.quaternion),0,.4);
         const stem=lateral.intersectObjects(boat.children.filter(o=>o.isMesh),false);
         check(stem.length===2&&Math.abs(stem[0].distance-.1433)<.001&&Math.abs(stem[1].distance-.1967)<.001,
            '黄铜柱腰截面',from,sign);
         check(hits.some(h=>h.distance<.12)&&hits.some(h=>Math.abs(h.distance-.0945)<.003)&&
            hits.some(h=>Math.abs(h.distance-.3955)<.003)&&hits.some(h=>Math.abs(h.distance-.3665)<.003),
            '操纵台两端落点',from,sign);
         summary.anchors++
      }
      Trips.leave(true);
      check(!waves.visible&&waves.parent===world.world&&!K.boat.visible,'靠岸后回收',from)
   }
 }catch(e){check(false,e.stack?.slice(-577)||String(e))}
 finally{
   if(Trips.active)Trips.leave(true);
   Object.assign(state,saved);place(old.x,old.z,old.yaw,old.pitch,old.y)
 }
 return {summary,failed}
})()
