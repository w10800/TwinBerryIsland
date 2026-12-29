(()=>{
 // Run as one expression inside the island closure, following shop registration.
 // No teleport, camera change, visit, receipt or account edits. The proximity
 // builders are warmed once to include late-built fixtures in the ray tests.
 const mall=Mall10,S=Shopfront10,root=scene.getObjectByName('潮汐商场 · 潮贝庭');
 const errors=[],sections=new Set(),subjects=new Set(),units=new Set();
 const check=(ok,...error)=>{if(!ok)errors.push(error);return ok};
 let lanes=0,samples=0,interactions=0,rays=0,shelves=0,wardrobe=0,posters=0;
 const foot=(x,z,h,r=.279)=>solidAtFoot(x,z,h,r,1.879,false);
 // Same path and clearance as Crowd10. The denser test covers the whole
 // seat front, not only the first cell that used to hit the partition.
 for(let s of [-1,1]){
    let previous=1.9;
    for(let j=0;j<=110;j++){
       const x=75+s*(7.823+(16.762-7.823)*j/110),z=-294.717;
       const h=supportAt(x,z,1.9,.39),obstacle=foot(x,z,h,.39);
       check(Number.isFinite(h)&&Math.abs(h-previous)<.32&&Math.abs(h-1.9)<.15&&!obstacle,
          'café lane',s,j,x,z,h,obstacle?.kind);
       samples++;previous=h
    }
    lanes++
 }
 for(let a of mall.features){
    const h=surfaceAt(a.x,a.z,a.y);
    if(check(Math.abs(h-a.y)<.15&&!foot(a.x,a.z,h,.266),'blocked action',a.label,a.x,a.y,a.z))interactions++
 }
 for(let ad of mall.adverts){
    const {n,s,k,slot,name}=ad,g=root.getObjectByName(name),d=root.getObjectByName(name+' · 细节');
    if(!check(g&&d,'room',name))continue;
    if(d.userData.fitOut){d.userData.fitOut();delete d.userData.fitOut}
    sections.add(d.userData.trade);subjects.add(d.userData.edition);
    const pieces=[],opaque=[];
    for(let node of [g,d]){
       node.updateWorldMatrix(true,true);
       node.traverse(o=>{
          if(o.name.startsWith('橱窗专刊 · '))pieces.push(o);
          if(o.isMesh&&!o.material.transparent&&o.visible)opaque.push(o)
       })
    }
    if(check(pieces.length===1&&pieces[0].material.map?.image?.width>0,'window edition',name))posters++;
    if([2,4,11].includes(n*4+slot))check(typeof d.userData.testPiece==='function','demo',name);
    // Both front and till labels face customers, with actual nonempty copy.
    const cards=[];
    for(let node of [g,d])node.traverse(o=>{
       if(o.isMesh&&o.material?.map?.name===name)cards.push(o)
    });
    check(cards.length===2,'store lettering',name,cards.length);
    for(let card of cards){
       const target=card.getWorldPosition(new V()),eye=target.clone();
       eye.x-=s*(card.position.z>5?2.72:1.891);
       eye.y=1.9+n*5.5+1.594;
       const ray=new T.Raycaster(eye,target.clone().sub(eye).normalize(),.011,eye.distanceTo(target)-.003);
       const block=ray.intersectObjects(opaque,false)[0];
       check(!block,'lettering covered',name,card.position.z,block?.object.name,block?.point.toArray())
    }
    const prefix='tideShop_'+n+'_'+slot+'_';
    for(let id of ['counter','window-1','window1','isle-1','isle1','rack-1','rack1']){
       let b=S.tables.get(prefix+id);
       if(!check(b?.goods.length>0,'empty display',prefix+id))continue;
       shelves++;
       const list=S.materialize(b),sample=list[Math.floor((list.length-1)/2)];
       const anchor=sample.table;
       if(!check(anchor===b&&b.name===name,'display owner',name,id))continue;
       for(let p of list){
         units.add(p);
         if(['breeze','grove','orchid'].includes(p.key)){
            check(b.goods[p.index].detailRange>=(id.startsWith('rack')?11.9:8.81),'hanger LOD',name,id);
            wardrobe++
         }
       }
       const heights=S.product(sample.key).height*sample.scale;
       const target=new V(sample.x,sample.y+heights*.529,sample.z);
       const clear=(dist)=>{
         const eye=new V(sample.x+dist*sample.s,b.y+1.628,sample.z+dist*sample.c);
         if(foot(eye.x,eye.z,b.y,.26)||Math.abs(surfaceAt(eye.x,eye.z,b.y)-b.y)>.164)return false;
         const ray=new T.Raycaster(eye,target.clone().sub(eye).normalize(),.02,eye.distanceTo(target)-.048);
         return !ray.intersectObjects(opaque,false).length
       };
       const ds=id.startsWith('window')?[2.33,2.81]:id.startsWith('rack')?[1.67,2.37,1.08]:[1.782,1.438,1.146];
       if(check(ds.some(clear),'hidden product',name,id,sample.key))rays++
    }
 }
 const tables=mall.places.length,items=mall.places.reduce((a,b)=>a+b.goods.length,0);
 check(items===1597&&tables===208,'catalogue',items,tables);
 check(sections.size>=10&&subjects.size===24&&posters===24,'retail mix',sections.size,subjects.size,posters);
 check(shelves===168&&units.size===1505&&rays===168&&wardrobe>0,'displays',shelves,units.size,rays,wardrobe);
 check(mall.features.filter(o=>/试调光圈|试试手冲|穿梭织纹|转动压印机|临窗对焦/.test(o.label)).length===6,'experiences');
 return {pass:!errors.length,errors,lanes,samples,interactions,shops:subjects.size,types:sections.size,posters,tables,items,shelves,wardrobe,rays,retail:units.size}
})()
