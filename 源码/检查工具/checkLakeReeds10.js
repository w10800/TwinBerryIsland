// In the local game's closure after loading. Uses its own camera only;
// no changes to the avatar, clock, navigation, inventory or album.
(()=>{
 const S=LakeShore10,C=cam.clone(),old=waveTime.value;
 const info={failed:[],poses:0,frames:0,bodyDips:0,youngDips:0,closest:1e3,shallowest:1e3,
    minimumClearance:1e3,maxDraws:0,maxTriangles:[0,0,0],shoreStats:S.shoreStats,shelves:0,faceProbes:0,view125:{}};
 const ok=(b,name,where)=>{if(!b&&info.failed.length<20)info.failed.push([name,where])};
 const child=tag=>S.root.children.find(o=>o.name.includes(tag));
 const birds=child('䴙'),wake=child('微波'),bar=child('冲积岬角'),grove=child('浅岸灌丛');
 const tested=new Set(),m=new T.Matrix4(),p=new V(),view=new V();
 function aim(eye,target,q,time,fov=54){
    C.position.set(...eye);C.rotation.order='YXZ';C.lookAt(...target);C.fov=fov;C.aspect=16/9;
    C.updateProjectionMatrix();C.updateMatrixWorld();waveTime.value=time;
    S.refresh(C,q,true);info.frames++;
    let draws=0,tri=0;
    for(const mesh of S.root.children){
       if(!mesh.visible)continue;
       draws++;
       ok(mesh.count<=mesh.instanceMatrix.count,'instance overflow',mesh.name);
       tri+=mesh.count*(mesh.geometry.index||mesh.geometry.attributes.position).count/3
    }
    ok(draws===S.states.draws&&tri===S.states.triangles,'draw metrics',[draws,tri]);
    ok(draws<=14&&tri<(q===0?42000:86000),'budget',[q,draws,tri]);
    info.maxDraws=Math.max(info.maxDraws,draws);info.maxTriangles[q]=Math.max(info.maxTriangles[q],tri)
 }
 function inFrame(mesh){
   let n=0;
   for(let j=0;j<mesh.count;j++){
     mesh.getMatrixAt(j,m);view.setFromMatrixPosition(m).project(C);
     if(Math.max(Math.abs(view.x),Math.abs(view.y),Math.abs(view.z))<=1)n++
   }
   return n
 }
 function rocks(){
   const g=bar.geometry,ix=g.index.array,pos=g.attributes.position;
   for(let j=0;j<bar.count;j++){
    bar.getMatrixAt(j,m);
    const hash=m.elements[12]+'/'+m.elements[14];if(tested.has(hash))continue;
    tested.add(hash);info.shelves++;
    for(let k=0;k<ix.length;k+=3){
      let x=0,y=0,z=0;
      for(let i=0;i<3;i++){
         p.fromBufferAttribute(pos,ix[k+i]).applyMatrix4(m);x+=p.x/3;y+=p.y/3;z+=p.z/3
      }
      const alt=Skins10.support(x,z,y+.012,0,-1e4);
      ok(Math.abs(alt-y)<.012,'unmatched wet shelf',[x,y,z,alt]);
      ok(!S.corridor(x,z,.5)&&!Province.star10.reserve(x,z,.5),'occupied public way',[x,z]);
      info.faceProbes++
    }
   }
 }
 try{
    for(const row of S.shoreStats)ok(row.bars>6&&row.thickets>40&&row.reeds>50&&row.gravel>50,'coverage',row);
    for(let id=0;id<2;id++){
       for(let n=0;n<=2400;n++){
          const t=n*.05,all=[0,1,2].map(j=>S.birdPose(id,j,t));
          for(let j=0;j<3;j++){
             const d=all[j],b=all[(j+1)%3],u=d.x-b.x,v=d.z-b.z;
             const sep=Math.hypot((u*Math.cos(d.a)-v*Math.sin(d.a))/(.164*(d.k+b.k)),
               (u*Math.sin(d.a)+v*Math.cos(d.a))/(.337*(d.k+b.k)));
             ok(Number.isFinite(d.x+d.z+d.a+d.dip+d.turn)&&!S.corridor(d.x,d.z,.45),'bird corridor',[id,t,j]);
             ok(!!d.young===(j===2),'age',[id,t,j]);info.poses++;
             if(d.touch)info[d.young?'youngDips':'bodyDips']++;
             info.shallowest=Math.min(info.shallowest,coast(d.x,d.z));
             info.closest=Math.min(info.closest,Math.hypot(u,v));info.minimumClearance=Math.min(info.minimumClearance,sep)
          }
          if(n%120)continue;
          const d=all[0];
          aim([d.x+4,.79,d.z+1.78],[d.x,.1,d.z],n/120%3,t);
          ok(birds.count===3&&wake.count>=6&&wake.count<=9,'family count',[id,t,birds.count,wake.count]);
          const A=birds.geometry.attributes.grebeMotion;
          for(let j=0;j<3;j++){
             birds.getMatrixAt(j,m);const e=m.elements;
             ok(Math.hypot(e[12]-all[j].x,e[14]-all[j].z)<.001&&A.getZ(j)===all[j].young,'pose application',[id,t,j])
          }
       }
       const row=Province.rings[15+id],step=Math.max(1,Math.floor(row.length/36));
       for(let j=0;j<row.length;j+=step){
         const [x,z]=row[j],a=coast(x+3,z)-coast(x-3,z),b=coast(x,z+3)-coast(x,z-3);
         for(let q of [0,1,2])aim([x+a,8,z+b],[x,0,z],q,j*.016,71);
         rocks()
       }
    }
    ok(info.minimumClearance>1&&info.shallowest>2&&info.youngDips>0&&info.bodyDips>0,'family motion');
    aim([-4811.382577,1.596,-2996.532467],[-4829.6965793,-1.3249868,-2988.4952212],2,8,42);
    info.view125={birds:inFrame(birds),shelves:inFrame(bar),thickets:inFrame(grove),rings:inFrame(wake)};
    ok(info.view125.birds===3&&info.view125.shelves>0&&info.view125.thickets>0,'original lake angle',info.view125);
    aim([3,2,6],[0,0,0],0,1);
    ok(!S.root.visible&&S.root.children.every(o=>!o.visible&&!o.count),'retirement')
 }finally{waveTime.value=old;S.refresh(cam,2,true)}
 return info
})()
