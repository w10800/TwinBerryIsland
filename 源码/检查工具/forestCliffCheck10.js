(()=>{
 // Inspect immutable instance transforms. No camera or player state changes.
 const F=Littoral9,W=Canopy10,view=[-997.5843,84.3263,25.2723],failed=[];
 const stats={shoulder:0,palms:0,shrubs:0,broad:0,steep:0,oldProjectionRisk:0,contacts:0,relief:0,cards:0,selectors:0};
 const check=(v,...q)=>{if(!v&&failed.length<16)failed.push(q)};
 const inside=(x,z)=>x>=-988&&x<=-651&&z>=-59&&z<79;
 const grade=(x,z)=>.5*Math.hypot(groundY(x+1,z)-groundY(x-1,z),groundY(x,z+1)-groundY(x,z-1));
 const f=n=>Math.round(n*1000)/1000,stem=w=>w.index.count===12&&w.attributes.uv.count===8;
 const needs=(x,z,h)=>{
   const bucket=walls.get(locKey(x,z))||[];
   return bucket.some(a=>a.kind==='trunk'&&Math.abs(a.x-x)<.012&&Math.abs(a.z-z)<.012&&a.top>h+1)
 };
 let buried=-1e6,highest=0,ash=0;
 const clumps=new Set(W.crag.map(o=>o.near)),lows=new Set(W.bodies.map(o=>o.mid));
 const forms={},bases=new Set();
 for(const {mesh,raw} of F.batches){
    const broad=mesh.geometry===W.proxy&&W.skyline.includes(mesh.material),palm=pinnate.includes(mesh.geometry),shrub=clumps.has(mesh.geometry);
    if(lows.has(mesh.geometry))for(let i=0;i<raw.length;i+=21)bases.add(raw[i+12]+' '+raw[i+14]);
    if(!palm&&!broad&&!shrub)continue;
    check(raw.length%21===0&&raw.every(Number.isFinite),'实例数值',mesh.name);
    for(let i=0;i<raw.length;i+=21){
       const x=raw[i+12],z=raw[i+14],y=raw[i+13],h=raw[i+5];
       if(broad)stats.cards++;
       if(!inside(x,z))continue;
       if(shrub){
          const m=Math.hypot(raw[i+4],h,raw[i+6]);
          const d=groundY(x,z)-y;
          check(d>=-.024&&d<=m*.046+.002,'灌木根',f(x),f(z),f(d),f(m));
          if(grade(x,z)>.68){
             const dx=groundY(x+1,z)-groundY(x-1,z),dz=groundY(x,z+1)-groundY(x,z-1);
             check(dx*raw[i+4]+dz*raw[i+6]<0,'灌丛坡向',f(x),f(z));stats.relief++
          }
          stats.shrubs++;continue
       }
       stats.shoulder++;
       const slope=grade(x,z),ground=groundY(x,z);
       if(ground>2.11)highest=Math.max(highest,slope);
       if(ground>2.11&&slope>1.14)stats.steep++;
       if(palm){stats.palms++;continue}
       const id=W.skyline.indexOf(mesh.material);
       forms[id]=(forms[id]||0)+1;stats.broad++;
       // Lower edge of the new stem plane, at the shortest allowed
       // height modifier. Pitch and azimuth do not enter this expression.
       const low=y-h*.084*.964-ground;
       buried=Math.max(buried,low);check(low<-.11,'悬空树干',f(x),f(z),f(low));
       check(needs(x,z,ground),'缺树干实体',f(x),f(z));stats.contacts++;
       const a=view[1]-y-.515*h,d=Math.hypot(view[0]-x,a,view[2]-z);
       if(a>0&&.515*h*(a/d)**2+y-ground>.15)stats.oldProjectionRisk++;
       ash+=h
    }
 }
 for(const {mesh,raw} of F.batches)if(W.skyline.includes(mesh.material)){
    for(let i=0;i<raw.length;i+=21)check(bases.has(raw[i+12]+' '+raw[i+14]),'中远层位置',f(raw[i+12]),f(raw[i+14]))
 }
 for(const m of W.skyline){
    const sh={uniforms:{},vertexShader:T.ShaderLib.basic.vertexShader,fragmentShader:T.ShaderLib.basic.fragmentShader};
    m.onBeforeCompile(sh);
    check(sh.vertexShader.includes('stem10=')&&sh.fragmentShader.includes('stem10.y<0.'),'树冠渲染挂接',m.name);
    stats.selectors++
 }
 check(stem(W.proxy)&&W.silhouette.image.width===2048&&W.silhouette.image.height===2048,'贴图或远景面数改变');
 check(F.upland.ledge>40&&stats.broad>=8&&stats.palms>=10&&stats.shrubs>67&&stats.relief>50&&stats.steep===0,'天然树带',stats);
 check(stats.cards===F.profile.broadleaf&&stats.selectors===4,'层次与实例数',stats.cards,F.profile.broadleaf);
 return {failed,stats,upland:F.upland,forms,highest:f(highest),buried:f(buried),mean:f(ash/Math.max(1,stats.broad))}
})()
