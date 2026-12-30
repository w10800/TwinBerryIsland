// A paired, freely orbitable view of the local sculpture. Both lenses
// render the same indexed surface. The paper study uses a projected shadow.
const SummitVisit104=(()=>{
 const atlas=SummitArt104,entry=atlas.entries()[0];
 let prints=null;
 function paper(){
    if(prints)return prints;
    const a=atlas.current.art,study=new T.Scene();
    study.background=new T.Color(0xfaf9f7);
    const ink=new T.MeshBasicMaterial({color:0x434352,side:T.DoubleSide,toneMapped:false});
    const models=[a.mesh,a.outline].map(source=>{
       const m=new T.Mesh(source.geometry,source.material);
       m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=source.renderOrder;m.onBeforeRender=source.onBeforeRender;
       study.add(m);return m
    });
    // The local print may supply its own penumbra. Intersect each original
    // stroke with the horizontal stage so the feet remain grounded on orbit.
    const brush=atlas.site.groundBrush;
    function pool(){
       const [w,h]=brush.frame,cam=atlas.photoCamera('ink',w/h);
       const shape=new T.Shape(),dir=new T.Vector3(),p=new T.Vector3();
       const z=atlas.current.base.y-.071;
       cam.getWorldDirection(dir);
       const ground=(u,v)=>{
          p.set(2*u/w-1,1-2*v/h,0).unproject(cam);
          p.addScaledVector(dir,(z-p.y)/dir.y);
          return [p.x,p.z]
       };
       for(const path of brush.path){
          if(path.length===2)shape.moveTo(...ground(...path));
          else shape.bezierCurveTo(...ground(path[0],path[1]),...ground(path[2],path[3]),...ground(path[4],path[5]))
       }
       const g=new T.ShapeGeometry(shape,16);
       g.rotateX(PI/2);g.translate(0,z,0);return g
    }
    const shadow=new T.Mesh(brush?pool():a.mesh.geometry,ink);
    const site=atlas.site,axis=new T.Object3D(),basis=new T.Matrix4()
      .makeRotationY(site.angle).setPosition(site.x,0,site.z).invert();
    const direction=new T.Vector3();
    shadow.matrixAutoUpdate=false;shadow.frustumCulled=false;shadow.renderOrder=-10;
    study.add(shadow);
    function render(camera){
       a.mesh.updateWorldMatrix(true,false);a.outline.updateWorldMatrix(true,false);
       let i=0;
       for(const original of [a.mesh,a.outline]){
          const obj=models[i++];obj.geometry=original.geometry;obj.matrix.copy(original.matrixWorld);obj.matrixWorldNeedsUpdate=true
       }
       if(brush){
          // A turntable has a stationary key light on the viewer's right.
          // At steep viewing angles shorten the cast, retaining the contact.
          camera.getWorldDirection(direction);
          const yaw=Math.atan2(-direction.x,-direction.z);
          axis.rotation.y=yaw;
          axis.scale.set(1-.20*sin(yaw-site.angle)**2,1,
                         clamp(sin(7*rad)/Math.max(.02,-direction.y),.39,1));
          axis.position.set(site.x,0,site.z);axis.updateMatrix();
          shadow.matrix.multiplyMatrices(axis.matrix,basis)
       }else{
          shadow.geometry=a.mesh.geometry;
          const h=atlas.current.base.y-.021,az=site.angle;
          const sx=-.235*cos(az)-.394*sin(az),sz=.235*sin(az)-.394*cos(az);
          shadow.matrix.set(1,sx,0,-sx*h,0,.0001,0,h*.9999,0,sz,1,-sz*h,0,0,0,1).multiply(a.mesh.matrixWorld)
       }
       shadow.matrixWorldNeedsUpdate=true;
       ren.setRenderTarget(null);ren.clear();ren.render(study,camera)
    }
    return prints={render}
 }
 function start(){
   if(!entry||state.ride||Trips.active||state.boat||state.travel||state.airborne)return false;
   const a=atlas.current;
   const s={kind:'ridgeStudy104',title:entry.name+' · 双棕榈脊',wholeFrame:true,pad:false,
      zoom:1,ink:false,distance:326*a.scale,center:new T.Vector3(),lastAspect:0,
      buttons:[
       ['KeyC',()=>s.ink?'回到山头':'手绘原角',()=>{s.ink=!s.ink;reset()}],
       ['KeyR','复位',()=>reset()],['KeyQ','拉远',()=>zoom(-.25)],['KeyF','拉近',()=>zoom(.25)],
       ['Space','拍照',()=>Trips.snapshot(entry.name+(s.ink?' · 手绘小像':' · 双棕榈脊'),()=>toast('已收入海岛手记。',1.7)),'principal'],
       ['KeyE','离开',()=>Trips.leave()]],
      enter(){reset()},
      spin(dx,dy){s.pan+=dx;s.tilt=clamp(s.tilt+dy,-.095,1.05)},
      tick(dt,input){
        s.pan+=input.h*dt*1.1;
        if(input.v)zoom(input.v*dt*.75);
        Trips.status(s.ink?'手绘原角　·　'+s.zoom.toFixed(2)+'×':'山头实景　·　'+s.zoom.toFixed(2)+'×','拖动环看　·　C 换景　·　R 复位')
      },
      lens(){
        if(s.lastAspect!==cam.aspect)basis();
        const c=s.ink?s.flat:s.real;
        const e=(s.ink?7:9.8)*rad+s.tilt,az=atlas.site.angle+s.pan,dist=(s.ink?427:326)*a.scale;
        c.position.set(sin(az)*cos(e),sin(e),cos(az)*cos(e)).multiplyScalar(dist).add(s.center);
        c.lookAt(s.center);
        c.rotateZ(c.userData.summit104.roll*max(0,1-abs(s.tilt)*2.5));
        c.zoom=s.zoom;c.updateProjectionMatrix();c.updateMatrixWorld(true);
        cam.position.copy(c.position);cam.quaternion.copy(c.quaternion);
        cam.fov=2*Math.atan(Math.tan(s.real.fov*rad*.5)/s.zoom)/rad;
        cam.updateProjectionMatrix();cam.updateMatrixWorld(true);optics.focus(0,0);
        if(s.ink)a.art.update(cam,2)
      },
      free(){optics.invalidate()}
   };
   function basis(){
      s.lastAspect=cam.aspect;s.real=atlas.photoCamera('natural',cam.aspect);s.flat=atlas.photoCamera('ink',cam.aspect);
      s.center.fromArray(s.real.userData.summit104.target)
   }
   function zoom(add){s.zoom=clamp(s.zoom+add,.7,2.5)}
   function reset(){
      s.pan=s.tilt=0;s.zoom=1;basis();s.draw=s.ink?()=>paper().render(s.flat):null;
      s.lens();s.tick(0,{h:0,v:0});optics.invalidate()
   }
   Trips.begin(s);return true
 }
 if(entry){
    const action=game.action(entry.x,entry.y,entry.z,3.15,'山巅取景 · '+entry.name,start);
    action.when=()=>abs(P.y-entry.y)<1.4
 }
 return {entry,start}
})();
