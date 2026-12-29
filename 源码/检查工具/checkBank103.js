(()=>{
 // Read-only. Inspect the actual active landscape batches, including old
 // entries left out by a distance change or the reflected camera.
 const out={failed:[],checks:0,variants:{},instances:0,draws:0,visible:0,triangles:0,geometryBytes:0};
 const test=(pass,...where)=>{out.checks++;if(!pass&&out.failed.length<25)out.failed.push(where)};
 const shore=scene.getObjectByName('花溪 · 退水线'),water=scene.getObjectByName('水芹滩 · 溪流');
 test(!!shore&&!!water,'bank surfaces');
 if(!shore||!water)return out;
 const sg=shore.geometry,wg=water.geometry,sp=sg.attributes.position,wp=wg.attributes.position;
 const distance=wg.attributes.bankMetres,row=sg.attributes.siltCoord;
 const sections=sp.count/10;
 test(Number.isInteger(sections)&&wp.count===9*sections&&sections>130,'river rows',sections);
 test(sg.index.count===(sections-1)*48&&distance?.count===wp.count&&row?.count===sp.count,'surface layout');
 test(!shore.material.transparent&&shore.material.depthWrite&&!shore.material.polygonOffset&&!shore.castShadow,'opaque bank');
 test(shore.material.customProgramCacheKey().includes('vale/loam-103')&&water.material.customProgramCacheKey().includes('vale/reflect-stone-103'),'bank and water shaders');
 if(!row||!distance)return out;
 const F=PocketVale10;
 let mismatch=0,badSlope=0;
 out.sourceLips=[];
 for(let side=0;side<2;side++)for(let i=0;i<sections;i++){
    const u=i*9+side*8,v=(i+side*sections)*5;
    const dy=sp.getY(v)-wp.getY(u);
    const upstream=F.run[i].l<F.input.l&&dy>0&&dy<.035;
    if(upstream)out.sourceLips.push({i,side,mm:+(1000*dy).toFixed(3)});
    if(sp.getX(v)!==wp.getX(u)||(dy!==0&&!upstream)||sp.getZ(v)!==wp.getZ(u)||
       row.getZ(v)!==0||distance.getX(u)!==0)mismatch++;
    for(let j=1;j<5;j++)if(!(row.getZ(v+j)>row.getZ(v+j-1)))badSlope++;
 }
 test(!mismatch&&!badSlope,'survey discontinuities',mismatch,badSlope);
 out.sections=sections;
 for(let i=0;i<sg.index.count;i+=3){
    const a=sg.index.getX(i),b=sg.index.getX(i+1),c=sg.index.getX(i+2);
    const y=(sp.getZ(b)-sp.getZ(a))*(sp.getX(c)-sp.getX(a))-(sp.getX(b)-sp.getX(a))*(sp.getZ(c)-sp.getZ(a));
    if(!(y>0))badSlope++
 }
 test(!badSlope,'downward or collapsed faces',badSlope);
 const seen=new Set(),materials=new Set(),kinds=new Set();
 scene.traverse(o=>{
    if(!o.isInstancedMesh||!o.geometry?.name?.startsWith('泥汀 · '))return;
    const g=o.geometry,m=o.material,n=o.instanceMatrix.count,id=g.name;
    const {position:p,uv,normal,color,siltKind:s}=g.attributes;
    test(!seen.has(g)&&n>0&&o.count<=n,id,'instances',n,o.count);
    seen.add(g);materials.add(m);
    test(!o.castShadow&&o.receiveShadow&&m.side===T.DoubleSide&&m.isMeshStandardMaterial&&m.metalness===0&&
       !m.transparent&&m.depthWrite&&m.customProgramCacheKey().includes('vale/loft-103'),id,'PBR');
    test(g.index&&s?.count===p.count&&color?.count===p.count&&normal?.count===p.count&&uv?.count===p.count,id,'attributes');
    if(!g.index||!s||!uv||!normal)return;
    let invalid=0,lo=Infinity,hi=-Infinity,roughLow=1,roughHigh=0;
    for(let i=0;i<p.count;i++){
       const u=uv.getX(i),v=uv.getY(i),y=p.getY(i),rough=s.getY(i)/63;
       const l=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
       if(!Number.isFinite(u+v+y+l+rough+p.getX(i)+p.getZ(i))||Math.abs(l-1)>.001||Math.min(u,v)<0||Math.max(u,v)>1)invalid++;
       lo=Math.min(lo,y);hi=Math.max(hi,y);kinds.add(s.getX(i));
       roughLow=Math.min(roughLow,rough);roughHigh=Math.max(roughHigh,rough)
    }
    const a=new V(),b=new V(),c=new V();
    for(let i=0;i<g.index.count;i+=3){
       a.fromBufferAttribute(p,g.index.getX(i));b.fromBufferAttribute(p,g.index.getX(i+1));c.fromBufferAttribute(p,g.index.getX(i+2));
       if(!(b.sub(a).cross(c.sub(a)).lengthSq()>1e-20))invalid++
    }
    test(!invalid&&lo<-.006&&hi>.02&&hi<.092,id,'asset',invalid,lo,hi);
    test(roughLow>=.33&&roughHigh<.86&&roughHigh-roughLow>.08,id,'roughness',roughLow,roughHigh);
    out.geometryBytes+=Object.values(g.attributes).reduce((t,a)=>t+a.array.byteLength,0)+g.index.array.byteLength;
    out.instances+=n;
    if(o.visible&&o.count){out.draws++;out.visible+=o.count;out.triangles+=o.count*g.index.count/3}
    out.variants[id]={n,triangles:g.index.count/3}
 });
 test(kinds.size===4&&materials.size===1&&seen.size===4,'mesh families',kinds.size,materials.size,seen.size);
 test(out.instances>=80&&out.instances<=390&&out.geometryBytes<86016,'shared mesh budget',out.instances,out.geometryBytes);
 return out
})()
