// Deliberately run the trip lenses after a far camera cut, including the
// automatic low tier. A mesh merely present in the scene is not proof.
const count=acts.length,U=office,report={walkup:0,office:0,meetings:0,food:0,tastes:0,coffees:0,kiosks:0,archive:0,cuts:0,release:0,peak:0},errors=[];
const check=(test,...v)=>{if(!test&&errors.length<16)errors.push(v)};
const out=()=>{cam.position.set(0,0,0);U.update(cam,0);check(U.metrics.cachedAssets===0&&U.metrics.buffers===0&&!U.metrics.active&&acts.length===count,'leak');report.release++};
const fr=new T.Frustum(),proj=new T.Matrix4(),m0=new T.Matrix4();
const shot=(s,q)=>{
 const session=Trips.active;session.lens();cam.near=.085;cam.far=5000;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 U.update(cam,q);
 const d=(cam.position.x-s.x)**2+(cam.position.z-s.z)**2+(cam.position.y-s.y-11)**2;
 check(d<193*193&&s.group.visible&&s.root.visible,'parent LOD',s.id,session.kind,q);
 fr.setFromProjectionMatrix(proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 s.group.updateWorldMatrix(true,true);report.cuts++;
 return session
};
const layers=[0,1,2];
for(const s of sites){
 const I=s.info.offices;
 go(I.rooms[0].address);CitySquares10.update(cam,0);
 for(const a of s.actions.filter(o=>/餐桌|餐席|茶桌/.test(o.label))){
  report.food++;
  for(let q of layers){
    go(a);a.fn();
    for(let j=0;j<3;j++){
     const x=shot(s,q),p=x.seat104;
     const row=I.rows.find(r=>r.live&&r.objects.some(([id,u,h,v])=>id.startsWith('dish')&&
      abs(h+s.y-p.y)<1.1&&hypot(s.x+u-p.x,s.z+v-p.z)<.468));
     check(row?.live?.lod===2,s.id,a.label,q,'meal LOD',p);
     let n=0;
     for(const o of row?.live.group.children||[]){
       if(!o.userData.model104?.startsWith('dish'))continue;
       for(let i=0;i<o.count;i++){
         o.getMatrixAt(i,m0);
         const pt=new V().setFromMatrixPosition(m0).applyMatrix4(o.matrixWorld);
         if(pt.distanceTo(cam.position)>2.2||!fr.containsPoint(pt))continue;
         check(o.visible&&o.userData.detail104===1&&o.geometry.index.count/3>2000,s.id,a.label,q,j,'plate hidden');n++
       }
     }
     check(n,s.id,a.label,q,j,'no plate in shot');report.tastes++;Trips.press('KeyD')
    }
    Trips.leave();out()
  }
 }
 for(const r of I.rooms){
   const e=s.actions.find(a=>a.label.startsWith(r.dept+' · 会议室')&&abs(a.y-r.address.y)<.02&&abs(a.x-r.address.x)<4);
   go(e);e.fn();report.office++;
   for(let j=0;j<6;j++){
     for(let q of layers){
       const session=shot(s,q),g=r.live?.group;
       check(session.kind==='officeWalk104'&&r.live?.lod===2,s.id,r.floor,q,j,'office cut');
       check(g?.children.some(o=>o.isInstancedMesh&&o.userData.model104==='chair'&&o.userData.detail104===1),'no high chair');
       check(g?.children.some(o=>o.name==='双塔 · 公司牌与工位屏'&&o.material.map.image.width===1024),'board dropped');
       if(j===3)check(fr.containsPoint(g.localToWorld(new V(4.788*r.hand+.542,1.16,5.1))),s.id,r.floor,'coffee clipped');
       report.meetings++
     }
     if(j===3){
       Trips.press('KeyD');const s=Trips.active;s.tick(1.552);
       const stream=r.live.group.getObjectByName('萃取 · 流束'),level=r.live.group.getObjectByName('萃取 · 咖啡液面');
       check(stream.visible&&level.visible&&stream.scale.y>0,'extraction');const h=level.position.y;
       s.tick(1.923);check(level.position.y>h&&!stream.visible&&r.brew===1,'full cup');report.coffees++
     }
     Trips.press('KeyE')
   }
   Trips.press('KeyD');Trips.press('KeyD');
   check(Trips.active?.kind==='office104'&&r.step===1,'review');shot(s,0);
   for(let j=0;j<4&&!r.board.done;j++){
     for(let p=0;p<12&&r.board.goalAt()!==r.board.index;p++)Trips.press('KeyD');
     Trips.press('KeyE')
   }
   check(r.board.done&&r.step===2,s.id,r.floor,'accept');report.kiosks++;
   Trips.press('KeyQ');check(Trips.active?.kind==='officeWalk104','handoff');
   Trips.press('KeyD');check(r.step===3,'archive');report.archive++;
   Trips.leave();
   for(let i=0;i<2;i++){
     const a=r.live.prompts[i];go(a);
     check(a.when()&&a.reach10(a)&&!solidAtFoot(a.x,a.z,a.y,.268,1.823,false)&&abs(supportAt(a.x,a.z,a.y)-a.y)<.031,'bar seat',a.label,s.id,r.floor);
     a.fn();shot(s,0);check(Trips.active.kind==='officeWalk104'&&r.live.lod===2,'direct view');Trips.leave();report.walkup++
   }
   out()
 }
}
report.peak=U.metrics.peakBytes;
console.log(JSON.stringify({report,errors},null,2));assert(!errors.length)
