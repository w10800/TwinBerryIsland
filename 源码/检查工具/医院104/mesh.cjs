const {load}=require('./load.cjs'),assert=require('node:assert/strict');
const {T,HospitalKit104,clinics,Hospital104,cam,P,scene,acts}=load();
// Validate all original models independently of the 10.4.2 fit-out.
const legacy='headwall bed trolley ct scanTable dr exam echo lounge bank station pc kiosk walker cycle basin toilet cart washer surgical lamp scope chair mri cabinet books stack tray'.split(' ');
const newModels='mealPan servery mealCart airHandler ecgCart changing carrier inbox herbs'.split(' ');
assert.equal(legacy.length,28);
assert.deepEqual(Object.keys(HospitalKit104.recipes).sort(),[...legacy,...newModels].sort());
let triangles=0,models=0,errors=0,legacyTriangles=0;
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
   if(legacy.includes(name))legacyTriangles++;
   triangles++
  }
  g.computeBoundingBox();
  if(!tier&&name!=='headwall'&&name!=='lamp')assert(Math.abs(g.boundingBox.min.y)<.003,name+': '+g.boundingBox.min.y)
 }
}
const n=acts.length;
for(const s of clinics){
 const community=s.site.variant===1;
 for(const f of s.floors)for(const r of f.rooms){
  const props=f.facilities.filter(p=>p.x>r.l&&p.x<r.r&&p.z>r.t&&p.z<r.b);
  const count=name=>props.filter(p=>p.name===name).length,context=s.id+' '+r.number+' '+r.title;
  const expect=(name,n=1)=>assert(count(name)>=n,context+' needs '+name);
  assert.equal(count('washer'),r.type==='home'?1:r.type==='wash'?2:0,context);
  if(r.type==='tea'){
   expect('servery',4);expect('mealCart');expect('mealPan',4);expect('tray');expect('lounge');
   const counters=props.filter(p=>p.name==='servery');
   for(const p of props.filter(p=>['mealPan','tray'].includes(p.name))){
    const k=counters.find(c=>{
     const x=p.x-c.x,z=p.z-c.z,w=x*Math.cos(c.a)-z*Math.sin(c.a),d=x*Math.sin(c.a)+z*Math.cos(c.a);
     const [a,b]=HospitalKit104.recipes[p.name];
     return Math.abs(w)+a/2<=1.07&&Math.abs(d)+b/2<=.3875&&Math.abs(p.y-c.y-.912)<.001
    });
    assert(k,context+' missing support '+p.name)
   }
  }
  if(r.type==='plant')expect('airHandler',2);
  if(r.type==='return')expect('carrier',2);
  if(r.type==='garden')expect('herbs',2);
  if(r.type==='mother')expect('changing');
  if(r.type==='office')expect('inbox');
  if(r.type==='echo'){
   const ecg=community&&r.number===209;
   expect(ecg?'ecgCart':'echo');assert.equal(count(ecg?'echo':'ecgCart'),0,context)
  }
 }
}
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
let roomViews=0,instanceChecks=0;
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
  if(pass===0)for(const r of f.rooms){
   Object.assign(P,r.entrance);
   cam.position.set(P.x,P.y+1.62,P.z);Hospital104.update(cam,q);
   assert(s.live.includes(f.number+'F　'+f.name),s.id+' '+r.number+' missing floor');
   const layer=s.root.children.find(o=>o.name===f.number+'F　'+f.name);
   const displayed=new Set(),key=(name,x,z)=>name+'@'+Math.round(x*1000)+','+Math.round(z*1000);
   layer.traverseVisible(o=>{
    if(!o.isInstancedMesh)return;
    const a=o.instanceMatrix.array;
    for(let i=0;i<o.count;i++)displayed.add(key(o.geometry.name,a[i*16+12],a[i*16+14]))
   });
   for(const p of f.facilities.filter(p=>p.x>r.l&&p.x<r.r&&p.z>r.t&&p.z<r.b)){
    const tag='医院 · '+p.name+'0'+s.site.variant;
    assert(displayed.has(key(tag,p.x,p.z)),s.id+' '+r.number+' tier '+q+' missing '+p.name);
    instanceChecks++
   }
   roomViews++
  }
 }
 cam.position.set(0,2,0);Object.assign(P,{x:0,y:2,z:0});Hospital104.update(cam,q);
 for(const s of clinics)assert.deepEqual(s.live,['院区 · 远景']);
 assert.equal(n,acts.length)
}
assert.equal(roomViews,405);assert(instanceChecks>=3*562);
console.log({models,triangles,errors,cycles:9,actions:n,roomViews,instanceChecks});
assert.equal(errors,0);assert.equal(models,legacy.length+newModels.length);assert.equal(legacyTriangles,40760);assert.equal(n,185);assert(triangles>=40760)
