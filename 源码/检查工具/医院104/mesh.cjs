const {load}=require('./load.cjs'),assert=require('node:assert/strict');
const {T,HospitalKit104,clinics,Hospital104,cam,P,scene,acts}=load();
let triangles=0,models=0,errors=0;
for(const name in HospitalKit104.recipes){
 models++;
 for(const tier of [0,1]){
  const g=HospitalKit104.shape(name,tier,0);if(!g)continue;
  const {position:p,normal:n,uv,color}=g.attributes,idx=g.index.array;
  assert.equal(uv.count,p.count);assert.equal(n.count,p.count);
  for(const a of [p,n,uv,color])assert(a.array.every(Number.isFinite));
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),r=a.clone(),s=a.clone(),u=a.clone();
  for(let i=0;i<idx.length;i+=3){
   const [ia,ib,ic]=idx.slice(i,i+3);
   a.fromBufferAttribute(p,ia);b.fromBufferAttribute(p,ib).sub(a);c.fromBufferAttribute(p,ic).sub(a);
   b.cross(c);
   r.fromBufferAttribute(n,ia);s.fromBufferAttribute(n,ib);u.fromBufferAttribute(n,ic);
   if([r,s,u].some(k=>Math.abs(k.length()-1)>.002)||b.lengthSq()<1e-20||b.dot(r.add(s).add(u))<-1e-8)errors++;
   triangles++
  }
  g.computeBoundingBox();
  if(!tier&&name!=='headwall'&&name!=='lamp')assert(Math.abs(g.boundingBox.min.y)<.003,name+': '+g.boundingBox.min.y)
 }
}
const n=acts.length;
for(const s of clinics){
 assert(Hospital104.install(s.site)===s);
 for(const f of s.floors){
  const props=f.facilities.filter(p=>p.y<.1&&p.name!=='headwall');
  for(const [i,p] of props.entries()){
   const box=p=>{const [w,d]=HospitalKit104.recipes[p.name],c=Math.abs(Math.cos(p.a)),r=Math.abs(Math.sin(p.a));return [.5*(w*c+d*r),.5*(w*r+d*c)]};
   const [w,d]=box(p);
   for(const q of props.slice(i+1)){
    const [a,b]=box(q);
    assert(Math.abs(q.x-p.x)>=w+a-.04||Math.abs(q.z-p.z)>=d+b-.04,'overlap '+p.name+'/'+q.name)
   }
  }
 }
}
for(let q of [0,1,2])for(let pass=0;pass<3;pass++){
 for(const s of clinics)for(const f of s.floors){
  const w=s.toWorld(0,6.815);
  Object.assign(P,w,{y:f.y});
  cam.position.set(P.x,P.y+1.62,P.z);Hospital104.update(cam,q);
  assert(s.live.includes('院区 · 外墙')&&s.live.length===2);
  scene.traverseVisible(m=>{
   if(m.isMesh){
    assert(m.geometry.attributes.position.array.every(Number.isFinite));
    if(m.isInstancedMesh)assert(m.instanceMatrix.array.every(Number.isFinite))
   }
  })
 }
 cam.position.set(0,2,0);Object.assign(P,{x:0,y:2,z:0});Hospital104.update(cam,q);
 for(const s of clinics)assert.deepEqual(s.live,['院区 · 远景']);
 assert.equal(n,acts.length)
}
console.log({models,triangles,errors,cycles:9,actions:n});
assert.equal(errors,0);assert.equal(models,28);assert.equal(n,185);assert(triangles>=40760)
