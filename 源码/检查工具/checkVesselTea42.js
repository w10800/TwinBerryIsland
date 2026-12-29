(()=>{
 // A disposable, offline districts.cjs page only. No payment, inventory,
 // sky clock, invitation, screenshot or navigation writes.
 const r={failed:[],cases:0,frames:0,swaps:0,poseChecks:0,low:1,roll:0,
    drift:0,liquidError:0,cameras:0,plates:0,shades:0};
 const q=n=>+n.toFixed(6),test=(v,...why)=>{r.cases++;if(!v&&r.failed.length<12)r.failed.push(why)};
 if(state.joined||state.ride||state.modal||state.travel||state.boat||Trips.active)return {...r,failed:['请在空闲单人测试页运行']};
 const m=PearlCruise10,kit=VesselTea42.audit(),hull=m.vessel,v=kit.boats[0];
 const old={...state},p={...P},camera=cam.clone(false),audio=sound.enabled;
 const vec=new V(),probe=new V(),transform=new T.Matrix4(),world=new T.Matrix4();
 const points=(g,name,k)=>{
    const part=g.userData.pieces42.find(o=>o.name===name&&o.k===k);
    const result=[];for(let i=part.first;i<part.end;i++)result.push(new V().fromBufferAttribute(g.attributes.position,i));
    return result
 };
 const ymin=l=>Math.min(...l.map(p=>p.y)),ymax=l=>Math.max(...l.map(p=>p.y));
 const close=(x,y,tag)=>test(Math.abs(x-y)<.00001,tag,x,y);
 try{
   state.peer=null;state.started=true;sound.enabled=false;
   test(kit.layouts.length===6&&kit.pads.length===16&&kit.boats.length===4,'table/bolster counts');
   const pigments=[];
   for(let t=0;t<3;t++){
      const g=kit.get(t);
      for(const a of [g.index,...Object.values(g.attributes)])test(a.array.every(Number.isFinite),'非有限顶点',t);
      const mat=points(g,'mat',0),socket=points(g,'socket',0),vase=points(g,'vase',0),spoon=points(g,'spoon',0);
      close(ymin(mat),0,'防滑垫底');close(ymax(mat),kit.matH,'防滑垫顶');
      close(ymin(socket),0,'花座底');close(ymin(vase),.004,'花器底');close(ymin(spoon),.010,'茶匙底');
      for(const k of [-1,1]){
        const cup=points(g,'cup',k),plate=points(g,'saucer',k),liquid=points(g,'liquid',k);
        close(ymin(cup),kit.foot,'杯足');close(ymin(plate),ymax(mat),'茶碟底');
        close(Math.max(...plate.filter(p=>Math.hypot(p.x-k*kit.spacing,p.z-kit.cz)<.0491).map(p=>p.y)),ymin(cup),'碟心接触');
        close(ymax(cup),kit.lip,'唇线');test(ymax(liquid)<ymax(cup)-.013,'水面越界',t,k);r.plates++;
        for(const id of ['cup','liquid','saucer']){
          const part=g.userData.pieces42.find(p=>p.name===id&&p.k===k),a=g.attributes.color;
          const index=part.first+points(g,id,k).reduce((b,p,i,list)=>list[b].y<p.y?i:b,0);
          const hue=new V().fromBufferAttribute(a,index);
          const key=id+k;
          if(t===0)pigments[key]=hue;
          else test(hue.distanceTo(pigments[key])<.001,'换档色差',t,key);
          r.shades++
        }
      }
   }
   const age=m.route(0,0).duration;
   for(const seat of [0,1]){
     state.seat=seat;
     const s=m.board(0,0);test(s===Trips.active&&!!s,'登船');
     Trips.press('KeyC');test(s.view===1,'弧窗镜头');
     s.pan=seat?.846:-.846;s.tilt=-.27;
     const idx=seat?3:0;
     for(let i=0;i<=120;i++){
       const seconds=i===0?25.698:(age-.112)*i/120;
       state.time=seconds+11.413;s.age=seconds;s.t=seconds;
       s.tick(0,{h:0,v:0});s.lens();
       const quality=i%3;kit.update(cam,quality);
       hull.updateWorldMatrix(true,true);
       test(v.tiers[idx]===0,'茶座近景',seat,seconds,v.tiers[idx]);
       r.roll=Math.max(r.roll,Math.abs(s.p.roll));
       // Reproject the real eye into vessel space. This remains fixed
       // despite pitch, roll, banking, camera changes and station dwells.
       probe.copy(cam.position);hull.worldToLocal(probe);
       test(probe.distanceTo(vec.set(seat?1.361:-1.361,2.754,-1.219))<.00001,'座位镜头漂移',seat,i);
       r.cameras++;
       const covered=new Set();
       for(const b of v.batches){
         if(!b||!b.mesh.visible)continue;
         for(let j=0;j<b.mesh.count;j++){
           b.mesh.getMatrixAt(j,transform);
           world.multiplyMatrices(b.mesh.matrixWorld,transform);
           probe.setFromMatrixPosition(world);hull.worldToLocal(probe);
           const index=kit.layouts.findIndex(a=>probe.distanceTo(vec.set(a.x,a.y,a.z))<.00001);
           if(index<0){test(false,'漂移',i,probe.toArray());continue}
           const table=kit.layouts[index];
           r.drift=Math.max(r.drift,probe.distanceTo(vec.set(table.x,table.y,table.z)));
           test(!covered.has(index),'重复器物',seat,i,index);
           covered.add(index);
           // Evaluate the vertex expression against the actual per-table
           // matrix; compare the entire rim with the highest meniscus.
           const e=world.elements;
           for(const k of [-1,1]){
             const ref=vec.set(k*kit.spacing,kit.level,kit.cz).applyMatrix4(world).y;
             for(let n=0;n<16;n++){
               const a=n*Math.PI/8,x=kit.seal*Math.cos(a),z=kit.seal*Math.sin(a);
               const y=kit.level-(e[1]*x+e[9]*z)/e[5];
               const actual=vec.set(k*kit.spacing+x,y,kit.cz+z).applyMatrix4(world).y;
               r.liquidError=Math.max(r.liquidError,Math.abs(actual-ref));
               const lip=vec.set(k*kit.spacing+.061*Math.cos(a),kit.lip,kit.cz+.061*Math.sin(a)).applyMatrix4(world).y;
               r.low=Math.min(r.low,lip-ref-.00155*e[5]);
               r.poseChecks++
             }
           }
         }
       }
       test(covered.size===6,'缺桌',i,covered.size);r.frames++
     }
     const table=kit.layouts[idx],eye=cam.clone(false);
     let ranks=[];
     for(let level=0;level<3;level++){
       for(const d of [.86,3.45,11.23,3.24,1.15]){
         eye.position.set(table.x,table.y,table.z-d);hull.localToWorld(eye.position);kit.update(eye,level);
         const rank=v.tiers[idx];
         test(rank===(d<1.6?0:d<5?1:2),'远近切换',level,d,rank);
         ranks.push(rank);r.swaps++
       }
     }
     kit.update(cam,2);Trips.leave(true);test(!m.active&&!m.vessel.visible,'退出');
   }
   test(r.low>.011&&r.liquidError<1e-8,'转弯余量',r.low,r.liquidError);
   test(r.drift<.000002&&r.roll>.024,'船体随动',r.drift,r.roll);
 }catch(error){test(false,String(error.stack||error))}
 finally{
   if(Trips.active)Trips.leave(true);
   sound.enabled=audio;place(p.x,p.z,p.yaw,p.pitch,p.y);Object.assign(state,old);cam.copy(camera,false)
 }
 r.lowMM=q(r.low*1000);r.driftMM=q(r.drift*1000);r.maxRollDegrees=q(r.roll*180/Math.PI);
 return r
})()
