(()=>{
 // Isolated camera sequence for districts.cjs. Does not teleport the
 // visitor or rebuild controls. Return to the prior camera on exit.
 const B=CitySquares10,H=ShoreVenues10,M=Forms10.metrics;
 const out={shots:0,checks:0,models:M.templates,params:M.parameters,source:M.sourceBytes,
    peak:0,stops:[],failed:[]};
 const ok=(c,...why)=>{out.checks++;if(!c&&out.failed.length<12)out.failed.push(why)};
 const count=s=>[s.actions.length,s.counters.length,s.updates.length].join('/');
 const visible=s=>s.close.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry.index?.count>0);
 const find=(sites,type)=>sites.find(s=>s.type===type);
 const twin=find(B.all,'twin'),ravine=find(B.all,'ravine'),pavilion=find(B.all,'podium');
 const jade=H.places.find(s=>s.id==='jwA1')||H.places[0];
 const shore=H.places.find(s=>s.id.startsWith('pb'))||H.aquarium;
 const all=[twin,ravine,pavilion,jade,shore].filter(Boolean),before=all.map(count);
 const move=(x,y,z,q)=>{
    const camera={position:new V(x,y,z)};
    B.update(camera,q);H.update(camera,q);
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
    for(const s of [...B.all,...H.places]){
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
 }finally{
    const q=fxPreference==='light'?0:fxPreference==='ultra'?2:1;
    B.update(cam,q);H.update(cam,q)
 }
 return out
})()
