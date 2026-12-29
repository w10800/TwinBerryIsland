(()=>{
 // Run after the island's planting batches are created. Read-only: this
 // does not change draw counts, camera, game time or the current activity.
 const out={failed:[],checks:0,tufts:0,variants:[],visible:0,bytes:0,triangles:0,invalid:0};
 const ok=(v,...args)=>{out.checks++;if(!v&&out.failed.length<24)out.failed.push(args)};
 const families=new Map(),seen=new Set();
 scene.traverse(o=>{
   if(!o.isInstancedMesh||!o.geometry?.name?.startsWith('芦岸 '))return;
   const m=o.material,g=o.geometry,key=g.name;
   if(seen.has(g))return;
   seen.add(g);
   const [kind,lod]=key.slice(3).split(' · ');
   if(!families.has(kind))families.set(kind,{});
   const family=families.get(kind);
   const n=o.instanceMatrix.count,p=g.attributes.position,v=g.attributes.uv,d=g.attributes.reedFold,N=g.attributes.normal;
   ok(n>0&&o.count<=n,key,'instance counts',o.count,n);
   ok(!!p&&!!d&&d.normalized&&v?.count===p.count&&N?.count===p.count&&d?.count===p.count,key,'attributes');
   ok(m.side===T.DoubleSide&&!m.map&&!m.transparent&&m.customProgramCacheKey().includes('vale/reeds103'),key,'solid material');
   ok(!o.castShadow,key,'extra shadow caster');
   if(!g.index||!p||!v||!d||!N)return;
   const count=g.index.count/3;
   out.bytes+=g.index.array.byteLength;
   for(const attr of Object.values(g.attributes))out.bytes+=attr.array.byteLength;
   let invalid=0,bend=0;
   for(let j=0;j<p.count;j++){
      const r=Math.hypot(N.getX(j),N.getY(j),N.getZ(j)),e=Math.hypot(d.getX(j),d.getY(j),d.getZ(j));
      if(!Number.isFinite(r+e+p.getX(j)+p.getY(j)+p.getZ(j)+v.getX(j)+v.getY(j))||r<.96||r>1.04)invalid++;
      bend=Math.max(bend,e)
   }
   const a=new V(),b=new V(),c=new V();
   for(let i=0;i<g.index.count;i+=3){
      a.fromBufferAttribute(p,g.index.getX(i));b.fromBufferAttribute(p,g.index.getX(i+1));c.fromBufferAttribute(p,g.index.getX(i+2));
      const area=b.sub(a).cross(c.sub(a)).lengthSq();
      if(!Number.isFinite(area)||area<1e-20)invalid++
   }
   ok(invalid===0,key,'bad attributes or triangles',invalid);
   ok(lod==='近'?bend>.001&&bend<.18:bend===0,key,'landscape morph',bend);
   out.invalid+=invalid;
   if(o.visible){out.visible+=o.count;out.triangles+=o.count*count}
   family[lod]={n,count,bend:+bend.toFixed(5)}
 });
 for(const [key,f] of families){
    ok(f['近']&&f['远']&&f['近'].n===f['远'].n,key,'LOD cohorts');
    ok(f['近']&&f['远']&&f['近'].count>2.2*f['远'].count,key,'coarse budget');
    out.variants.push({kind:key,...f});
    out.tufts+=f['近']?.n||0
 }
 ok(families.size===5,'bank profiles',families.size);
 ok(out.tufts>150&&out.tufts<800,'coverage',out.tufts);
 ok(out.bytes<192*1024,'shared geometry',out.bytes);
 return out
})()
