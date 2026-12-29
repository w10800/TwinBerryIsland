(()=>{
 // Run on the disposable scene after all modules have initialised.
 // The camera and player are left untouched. No snapshot or menu calls.
 const failed=[],views=[],list=[],check=(v,...a)=>{if(!v)failed.push(a)};
 const api=Upholstery103,origin=cam.position.clone(),eye=new T.PerspectiveCamera(61,1440/864,.081,1800);
 const at=(o)=>o.getWorldPosition(new T.Vector3());
 const seatAt=(x,z)=>list.find(o=>{const p=at(o);return Math.hypot(p.x-x,p.z-z,p.y-1.9)<.002});
 const settle=(p,q)=>{
   eye.position.copy(p);
   for(let i=0;i<96;i++){
     api.update(eye,q);
     if(i>3&&!api.usage().preparing)break
   }
 };
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(o.isMesh&&o.geometry.userData?.tailoring103)list.push(o)});
 const east=seatAt(366.2,-573.317),west=seatAt(343.8,-573.317);
 check(east&&west,'missing mirrored lobby sofa',list.length);
 if(!east||!west)return {failed};
 let lobbyVisible=east.parent.parent.visible,nearVisible=east.parent.parent.parent?.visible;
 const lodRoot=east.parent.parent.parent;
 try{
   // A test can be entered on another island with the lobby culled.
   if(lodRoot)lodRoot.visible=true;
   east.parent.parent.visible=true;
   for(const [x,y,z,q] of [[364.448,3.523,-575.019,2],[365.195,3.26,-574.674,1],[365.152,3.278,-571.849,0],[345.552,3.523,-575.019,2],[364.448,3.523,-575.019,2]]){
      settle(new T.Vector3(x,y,z),q);
      const m=x>355?east:west,g=m.geometry,s=g.userData.tailoring103,u=api.usage();
      const a=g.attributes;
      check(s.count===3&&s.parts.length===8,'separate pads',s);
      check(s.tier===(q===0||typeof liteDevice!=='undefined'&&liteDevice?1:2),'detail',q,s.tier);
      check(g.index.count/3<=40000,'hero budget',g.index.count/3);
      check(u.cached<=10&&u.active<=6&&u.close<=3,'cache',u);
      check(m.material.normalMap?.image?.width===256,'weave');
      check(['position','uv','color','normal','tangent'].every(k=>a[k]?.count===a.position.count&&a[k].array.every(Number.isFinite)),'vertex data');
      views.push([x,y,z,q,s.tier,g.index.count/3,u.active,u.cached]);
   }
   const g=east.geometry;
   for(let k of ['pillow0','pillow1']){
      const part=api.piece(g,k),size=part.boundingBox.getSize(new T.Vector3());
      check(size.y>.398&&size.x>.49&&size.z>.204,'fill',k,size.toArray());
      part.dispose()
   }
   settle(new T.Vector3(7000,100,-500),2);
   check(east.geometry.userData.tailoring103.tier===0,'distant lod');
   // Interaction centres lie inside the chair. Sample the aisle at a
   // point within the unchanged 1.449 m radius, not the timber frame.
   for(const x of [365.305,344.695]){
      const z=-571.742;
      check(!solidAtFoot(x,z,1.9,.266,1.822,false),'lobby seat approach',x,z)
   }
 }finally{
    east.parent.parent.visible=lobbyVisible;if(lodRoot)lodRoot.visible=nearVisible;
    settle(origin,2)
 }
 return {failed,views,units:list.length,usage:api.usage()}
})()
