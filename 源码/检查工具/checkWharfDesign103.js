(()=>{
 // Additive check for a fresh, disposable game closure. No purchase, warp,
 // save, ride or photo is taken here. Run original checks separately.
 const W=Wharf10,failed=[],camera=new T.PerspectiveCamera(61,1.6,.085,2200);
 const counts={floors:0,free:0,desks:0,views:0,seats:0,actors:0,ray:0,points:0,paths:0,cache:0};
 const fail=(...args)=>{if(failed.length<40)failed.push(args)};
 const check=(b,i,x,z,what,r=.266)=>{
    const h=b.levels[i],o=solidAtFoot(x,z,h,r,1.822,false);
    if(o)fail(b.id,i+1,what,x,z,o.kind||String(o),o.x,o.z);counts.points++;
 };
 const acts=b=>W.actions.filter(t=>Math.abs(t.x-b.x)<b.w/2&&Math.abs(t.z-b.z)<b.d/2);
 try{
    for(let b of W.buildings)for(let [i,h] of b.levels.entries()){
       camera.position.set(b.x,h+1.63,b.z);W.update(camera,0,true);counts.floors++;
       counts.cache=Math.max(counts.cache,W.rooms);
       const g=b.near.children.find(o=>o.isGroup&&o.name===b.floors[i]&&o.visible);
       if(!g){fail('q0',b.id,i);continue}
       const list=acts(b).filter(a=>a.y===h),panels=g.userData.panels103||[];
       const desks=list.filter(a=>a.label.includes('操作双屏'));
       if(new Set(panels.map(a=>a.key)).size!==desks.length||panels.length!==desks.length)fail(b.id,i+1,'paired',panels.map(a=>a.key));
       if(!b.stops[i].service.label.includes(b.floors[i]))fail('title',b.id,i+1);
       for(let a of list){
         check(b,i,a.x,a.z,a.label);
         counts.free++;
         if(a.label.includes('双屏'))counts.desks++;
         if(a.label.includes('临窗座'))counts.seats++;
         if(a.label.startsWith('细看'))counts.views++
       }
       if(i===0||i===1&&['salon','shells','harborlab'].includes(b.id)||i===6&&b.id==='harborlab'){
          counts.actors++;check(b,i,b.x-4.955*b.s,b.z+.25*b.s,'staff',.31)
       }
       const floorStart=(b.landing-b.z)*b.s;
       for(let z=floorStart;z<b.d/2-.48;z+=.181){
          for(let dx of [-.636,0,.636])check(b,i,b.x+b.s*dx,b.z+b.s*z,'axis');
          counts.paths++
       }
       for(let x=0;x<=2;x+=.125)check(b,i,b.x-b.s*x,b.z,'service');
       if(solidAtFoot(b.x-3.55*b.s,b.z,h,.264,1.822,false)==null)fail(b.id,i+1,'missing counter');
       const inside=g.children.filter(o=>o.isMesh&&!o.material?.transparent);
       g.updateWorldMatrix(true,true);
       const ray=new T.Raycaster(new T.Vector3(b.x,h+1.63,b.landing),new T.Vector3(0,0,b.s),.08,b.d*.5-.51-floorStart);
       const first=ray.intersectObjects(inside,false)[0];
       if(first)fail(b.id,i+1,'opaque obstruction',first.object.name,first.distance);
       counts.ray++
    }
    if(counts.desks!==66||counts.seats!==66||counts.views!==50||counts.actors!==10||counts.floors!==58||counts.cache>9)fail('totals',counts)
 }finally{W.update(cam,typeof optics!=='undefined'&&optics.quality?optics.quality():2,true)}
 return {failed,counts}
})()
