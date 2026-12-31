(()=>{
 // Isolated camera sequence for districts.cjs. Does not teleport the
 // visitor or rebuild controls. Return to the prior camera on exit.
 const B=CitySquares10,H=ShoreVenues10,M=Forms10.metrics;
 const out={shots:0,checks:0,models:M.templates,params:M.parameters,source:M.sourceBytes,
    peak:0,stops:[],failed:[]};
 const ok=(c,...why)=>{out.checks++;if(!c&&out.failed.length<12)out.failed.push(why)};
 // The old freestanding department-store prototypes have retired.
 // Count every remaining physical site and every distinct reusable
 // template. Inns own their own streaming system and never use Forms10.
 // Coastal furniture and island ateliers each own a separate source.
 // Exercise the same pin/release and byte-for-byte replay as the town models.
 const water=Water10.fixtures.map(({g},i)=>({close:g,id:'东岸水屋-'+i}));
 const wharf=Outlying10.details.map(({o},i)=>({close:o,id:'离岛工艺-'+i}));
 const coastal=water.concat(wharf);
 const bus=[...BusHall104.halls.values()].flatMap(h=>h.zones.map((z,i)=>({close:z.o,id:h.id+'-zone-'+i})));
 const flight=AirConcourse104.site;
 const apron=flight.zones.map(({o},i)=>({close:o,id:'云贝航站楼-'+i}));
 const studios=RiverRooms1042.rooms.map((r,i)=>({close:r.group,id:r.id+'-'+i}));
 const hangars=AirService1042.sites.map(s=>({close:s.o,id:s.name}));
 const added=studios.concat(hangars);
 out.studios=studios.length;out.hangars=hangars.length;
 ok(out.studios===88&&out.hangars===7&&new Set(added.map(s=>s.close)).size===95,'新增房间和机务分组',out.studios,out.hangars);
 out.airport=apron.length;out.inside=0;
 ok(apron.length===26&&new Set(apron.map(s=>s.close)).size===apron.length,'机场分区',apron.length);
 out.terminal=bus.length;
 ok(bus.length===9&&new Set(bus.map(s=>s.close)).size===9,'总站分区',bus.length);
 out.coastal=coastal.length;
 ok(water.length>0&&wharf.length>0&&new Set(coastal.map(o=>o.close)).size===out.coastal,'临水陈设',water.length,wharf.length);
 out.modelTargets=added.length+apron.length+bus.length+out.coastal+[...B.models.keys()].filter(name=>!name.startsWith('inn/')).length+H.places.length;
 out.siteTargets=added.length+apron.length+bus.length+out.coastal+B.all.filter(s=>s.type!=='inn').length+H.places.length;
 ok(out.models===out.modelTargets&&M.instances===out.siteTargets,'表面模板覆盖',out.models,out.modelTargets,M.instances,out.siteTargets);
 const count=s=>[s.actions.length,s.counters.length,s.updates.length].join('/');
 const visible=s=>s.close.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry.index?.count>0);
 const find=(sites,type)=>sites.find(s=>s.type===type);
 const twin=find(B.all,'twin'),ravine=find(B.all,'ravine'),pavilion=find(B.all,'podium');
 const jade=H.places.find(s=>s.id==='jwA1')||H.places[0];
 const shore=H.places.find(s=>s.id.startsWith('pb'))||H.aquarium;
 const all=[twin,ravine,pavilion,jade,shore].filter(Boolean),before=all.map(count);
 const move=(x,y,z,q)=>{
    const camera={position:new V(x,y,z)};
    B.update(camera,q);H.update(camera,q);flight.render(camera,q);RiverRooms1042.render(camera,q);AirService1042.render(camera,q);
    out.peak=Math.max(out.peak,M.residentBytes);out.shots++;
    ok(all.every((s,i)=>before[i]===count(s)),'duplicate action',x,z)
 };
 try{
    move(-18473,701,-18202,0);
    const base=M.residentBytes;
    // A mesh prototype is an input to a recipe, not the cost of its
    // tessellated output. Measure the actual GPU-bound buffers instead.
    const accounted=new Set();out.rebuilt=0;out.expanded=0;
    function snapshot(g){
       return [g.index,...Object.values(g.attributes)].map(a=>{
          const v=a.array;
          return new Uint8Array(v.buffer,v.byteOffset,v.byteLength).slice()
       })
    }
    for(const s of [...B.all,...H.places,...coastal,...bus,...apron,...added]){
       if(!s.close)continue;
       const release=Forms10.pin(s.close);
       const size=M.residentBytes-base;
       if(size===0){release();continue}
       const meshes=visible(s),key=meshes.find(o=>o.geometry.attributes.position?.count)?.material;
       ok(!!key,'missing pinned model',s.id);
       const first=meshes.map(m=>snapshot(m.geometry));
       release();ok(M.residentBytes===base,'release',s.id);
       const unpin=Forms10.pin(s.close);
       try{
          for(let j=0;j<meshes.length;j++){
             const second=snapshot(meshes[j].geometry);
             ok(first[j].length===second.length&&second.every((b,k)=>{
                 const a=first[j][k];
                 if(a.byteLength!==b.byteLength)return false;
                 for(let i=0;i<b.length;i++)if(a[i]!==b[i])return false;
                 return true
             }),'replayed attributes',s.id,j)
          }
          out.rebuilt++;
          if(!accounted.has(s.close)){accounted.add(s.close);out.expanded+=size}
       }finally{unpin()}
       ok(M.residentBytes===base,'final release',s.id)
    }
    ok(out.rebuilt===out.siteTargets,'场地未重建',out.rebuilt,out.siteTargets);
    for(let i=0;i<all.length;i++){
       const s=all[i],y=s.y+(s===twin?89:s===jade?Math.max(1,s.height-.3):1.64);
       move(s.x,y,s.z,i%3);
       const geometry=visible(s);
       ok(s.root.visible&&s.main.visible&&s.close.visible&&geometry.length,'first view',s.id);
       const initial=geometry.map(o=>[o,o.geometry.attributes.position.count,o.geometry.index.count,o.material]);
       const size=initial.reduce((n,r)=>n+r[2]/3,0);
       out.stops.push([s.id,geometry.length,size]);
       move(-18473,701,-18202,i%3);
       ok(M.residentBytes===base,'eviction',s.id,M.residentBytes,base);
       move(s.x,y,s.z,i%3);
       for(let [o,n,k,m] of initial)ok(o.geometry.attributes.position.count===n&&o.geometry.index.count===k&&o.material===m,'rehydrate',s.id,o.name)
    }
    // Materialise the terminal through its real distance gate, not just
    // through a ticket pinned by the test. Confirm return to the baseline.
    out.airViews=[];
    for(const [i,[x,y,z,g]] of [[2718,3.31,-5,0],[2676,3.31,-27,1],[2644,11.06,-98,2],[2700,11.06,-68,0]].entries()){
       move(x,y,z,g);
       const count=apron.filter(s=>s.close.visible&&visible(s).length>0).length;
       ok(count>0,'候机厅没有装配',i);
       out.airViews.push(count);
       move(-18473,701,-18202,g);
       ok(!apron.some(s=>s.close.visible)&&M.residentBytes===base,'航站楼未退出',i,M.residentBytes-base)
    }
    // New galleries have their own camera-driven batches. Take both
    // islands out of view, reload their shops, and verify that the finished
    // bodies, displays and original interaction points all survive.
    const view=new T.PerspectiveCamera(65,16/9,.085,5000);
    const stream=point=>{
       view.position.copy(point);view.updateMatrixWorld();
       GalleriaBuild10.update(Galleria10.malls,view,2)
    };
    const size=part=>{let n=0;part?.g.traverse(a=>{if(a.geometry?.index)n+=a.geometry.index.count});return n};
    const remote=new V(-18000,721,-18000);out.galleries=0;
    for(const mall of Galleria10.malls){
       const events=mall.events.length;
       for(const inside of [false,true]){
       const f=mall.shops.find(s=>s.k===1&&Boolean(s.ctx.inner104)===inside);
       if(!f){ok(false,'主层无铺面',mall.title);continue}
       const p=f.ctx.at(0,1.72,2.7);
       view.position.copy(p);view.lookAt(f.ctx.at(0,1.72,-3));
       stream(p);
       const first=size(f._shop),fit=size(f._display);
       ok(first>0&&fit>0&&f._shop.g.visible&&f._display.g.visible,'商店未显示',mall.title);
       stream(remote);
       ok(!f._shop&&!f._display,'商店未释放',mall.title);
       stream(p);
       ok(size(f._shop)===first&&size(f._display)===fit&&mall.events.length===events,'商店未完整重建',mall.title);
       if(inside)out.inside++;else out.galleries++
       }
    }
    stream(remote)
 }finally{
    const q=fxPreference==='light'?0:fxPreference==='ultra'?2:1;
    B.update(cam,q);H.update(cam,q);flight.render(cam,q);RiverRooms1042.render(cam,q);AirService1042.render(cam,q);GalleriaBuild10.update(Galleria10.malls,cam,q)
 }
 return out
})()
