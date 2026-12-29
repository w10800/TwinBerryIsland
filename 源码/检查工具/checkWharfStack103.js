(()=>{
 // Disposable QA scene. The wharf callback receives a separate, eye-level
 // camera so q=0 is exercised even when optics.frame(true) would force q=2.
 const W=Wharf10,V3=T.Vector3,camera=new T.PerspectiveCamera(61,1.6,.085,2200);
 const failed=[],tiers=[],counters={levels:0,eyes:0,footing:0,lifts:0,panes:0,detail:0,terraces:0};
 const original=typeof optics!=='undefined'&&optics.quality?optics.quality():2;
 const visible=o=>{if(!o)return false;for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
 const room=(b,i)=>b.near.children.find(o=>o.isGroup&&o.name===b.floors[i]);
 const check=(ok,...row)=>{if(!ok&&failed.length<24)failed.push(row)};
 const eye=(x,y,z,q,force=false)=>{
   camera.position.set(x,y,z);
   W.update(camera,q,force);counters.eyes++;
   check(W.rooms<=9,'room cache',q,W.rooms);
 };
 const has=(b,i,q,label)=>{
   const g=room(b,i),v=visible(g)&&visible(b.shell)&&visible(b.facade)&&visible(b.near)&&!b.far.visible;
   check(v,label,q,b.id,i+1,camera.position.toArray());return v?g:null
 };
 let peak=0;
 const ray=new T.Raycaster();
 const hits=(objs,x,y,z,a,b,d,dist)=>{
    ray.set(new V3(x,y,z),new V3(a,b,d));ray.far=dist;
    return ray.intersectObjects(objs,false)
 };
 try{
   const tower=W.buildings.find(b=>b.id==='harborlab');
   for(let q of [0,1,2]){
      // Arrive first from outside the packed range, including top floor.
      eye(290,250,-330,q,true);
      for(let i of [31,30]){
         eye(tower.x,tower.levels[i]+1.63,tower.z,q);
         const g=has(tower,i,q,'tall central eye');
         const shown=tower.near.children.filter(o=>o.isGroup&&visible(o)&&tower.floors.includes(o.name));
         tiers.push([q,i+1,!!g,shown.length]);
         check(shown.length<=3,'unneeded floors',q,shown.length)
      }
   }
   for(const b of W.buildings){
      const n=b.levels.length;
      for(let i=n-1;i>=0;i--){
         const h=b.levels[i],Y=h+1.63,Z=b.landing;
         for(let q of [0,1,2]){
           eye(b.x,Y,b.z,q,true);
           counters.levels++;
           const g=has(b,i,q,'centre');
           if(!g)continue;
           const floor=g.children.filter(o=>o.material?.name==='海盐磨石 · 楼层');
           const pane=g.children.filter(o=>o.material===Finish10.lowE);
           const structure=g.children.filter(o=>o.isMesh&&!o.material?.transparent);
           const fabric=g.children.filter(o=>o.material===Finish10.linen);
           check(floor.length&&pane.length&&fabric.length&&structure.length>3,'missing fitout',q,b.id,i+1);
           counters.detail++;
           if(q===0){
              g.updateWorldMatrix(true,true);
              const contact=hits(floor,b.x,Y,b.z,0,-1,0,2.13)[0];
              check(contact&&Math.abs(contact.point.y-h)<.025,'floor',b.id,i+1,contact?.point?.y);
              counters.footing++;
              const door=hits(structure,b.x+.434,Y,Z,0,0,-b.s,2.05)[0];
              check(door&&door.distance>1.44&&door.distance<1.83,'lift door',b.id,i+1,door?.distance);
              counters.lifts++;
              // Target the physical front pane away from the central door.
              const x=b.x+4*b.s,z=b.z+b.s*(b.d*.5-1.38);
              const windowHit=hits(pane,x,Y,z,0,0,b.s,1.68)[0];
              check(windowHit&&Math.abs(windowHit.distance-1.38)<.055,'glass',b.id,i+1,windowHit?.distance);
              counters.panes++
           }
           for(const [x,z,label] of [[b.x,Z,'lift landing'],[b.x-2*b.s,b.z,'counter'],[b.x+.41*b.s,b.z+b.s*(.5*b.d-.384),'window']]){
              eye(x,Y,z,q);has(b,i,q,label)
           }
           if(i===n-1){
              eye(b.x+3.65*b.s,Y,b.z+b.s*(b.d*.5+2.32),q);
              has(b,i,q,'balcony');counters.terraces++
           }
         }
      }
      // A nearby diagonal can be within the fragment shader cutout
      // while still being further than 48 m from the building centre.
      const corner=b.panes.flat().reduce((a,c)=>Math.hypot(...a)>Math.hypot(...c)?a:c);
      const bias=1+31.93/Math.hypot(...corner);
      for(let q of [0,1,2]){
        eye(b.x+b.s*bias*corner[0],b.levels[1]+1.63,b.z+b.s*bias*corner[1],q,true);
        has(b,1,q,'glazed corner')
      }
   }
   for(const q of [0,1,2]){
     // Simulate a continuous lift crossing. Most samples deliberately hit
     // the location cache. Force neither camera movement nor scene rebuild.
     for(let y=tower.levels[28]+1.63;y<=tower.levels[31]+2;y+=.117){
         eye(tower.x,y,tower.landing,q);
         const i=Math.floor((y-tower.levels[0])/tower.h);
         has(tower,i,q,'moving lift');
         let live=0;
         for(const b of W.buildings)for(const child of b.near.children)
            if(child.isGroup&&b.floors.includes(child.name)&&visible(child))live++;
         peak=Math.max(peak,live);check(live<=3,'lift neighbourhood',live)
     }
     eye(0,4,-366,q,true);
     check(W.buildings.every(b=>!visible(b.shell)),'far pack',q);
     check(W.root.children.filter(o=>o.name==='港南 · 远岸'&&visible(o)).length===2,'far skyline',q);
     eye(-106,136.87,-199,q,true);has(tower,31,q,'return after packing')
   }
 }finally{W.update(cam,original,true)}
 return {failed,counters,tiers,peak,cache:W.rooms}
})()
