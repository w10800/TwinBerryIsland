// Offline CPU checks for the actual boulevard module and instanced meshes.
// node check_beds.cjs [boulevard10.js just before the planting update]
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(f,'utf8');
const T=require(path.join(dir,'three.min.js'));
const towns=JSON.parse(read(path.join(dir,'site.json'))).districts.towns;
const inventory=JSON.parse(read(path.join(__dirname,'花材索引.json')));
const art=JSON.parse(read(path.join(dir,'环岛工坊/雕塑清单.json'))).cities;
const code=read(path.join(dir,'boulevard10.js')),old=process.argv[2]&&read(path.resolve(process.argv[2]));
const {hypot,min,max,abs}=Math;
const log={towns:0,trials:0,signal:0,instances:0,vertices:0,chevronPanels:0,baselineGuides:0,
  solids:0,stockMeshes:0,rootDepth:1,clearToPedestal:1,clearToSigns:1,crownHeight:0,
  maxTriangles:{detail:0,portrait:0,medium:0,far:0},maxCalls:0,maxPoolUse:0};
const materialChecks=new Set(),slotChecks=new Set(),patterns=new Set();
const view=new T.PerspectiveCamera(64,16/9,.085,5000);
const cast=s=>s.slice(s.indexOf('// BEGIN castings44'),s.indexOf('// END castings44'));
if(old){
   assert(old.includes('// BEGIN castings44'),'use the module immediately before the planting update');
   assert.equal(cast(code),cast(old),'castings were modified')
}
function moduleUnderTest(src){
 const solids=[];
 const B=new Function('T','scene','nightMix','block',src.replace('return {atRotary,',
   'return {circleGuides,planRotary,atRotary,')+';return Boulevard10')(T,new T.Scene(),{value:0},(...r)=>solids.push(r));
 function centre(row,index,r){
   const [key,name,x,z,,,style,rise]=row;
   const n={h:{j:0},v:{j:0}};
   const lanes=r===5.27?[]:[{road:{j:0,orientation:true},a:x-50,b:x+50,folded:r===4.75}];
   const q={x,z,index,key,name,style,G:rise+1.734,avenue:{},slow10:{nodes:[n],routes:{lanes}}};
   B.centres40.length=0;solids.length=0;
   B.planRotary(q);
   const layers=[[],[]];
   if(n.centre40.radius)B.circleGuides(q,n,...layers.map(a=>({face:(...args)=>a.push(args)})));
   return {a:n.centre40,solids:solids.slice(),layers}
 }
 return {B,centre}
}
const now=moduleUnderTest(code),baseline=old&&moduleUnderTest(old);
const modes=[['detail',5.5,64,0,0],['portrait',21.3,26,1,0],
   ['medium',29,64,1,1],['far',83,64,2,2]];
function set(a,d,fov,quality=2){
  view.position.set(a.x,a.y+1.61,a.z+d);view.fov=fov;
  now.B.refresh(view,quality,true);
  return now.B.nearRoot.children.find(o=>o.name==='大道花境 · 当区')
}
function stockCheck(mesh,level){
 const name=mesh.name.split(' · ')[1];
 const k=['玉簪','沿阶草','蔓草','波斯菊','鼠尾草','萱草','繁星花'].indexOf(name);
 assert(k>=0);const g=mesh.geometry,m=mesh.material;
 const template=inventory[k*3+level];
 assert.equal(g.index.count,template.triangles*3);
 assert.equal(g.attributes.position.count,template.points);
 assert.equal(m.side,T.DoubleSide);
 assert.equal(m.shadowSide,T.DoubleSide);
 assert(m.vertexColors&&m.depthWrite&&!m.transparent&&!m.alphaTest);
 assert(mesh.receiveShadow&&mesh.isInstancedMesh);
 materialChecks.add(m);slotChecks.add(g);
 const p=g.attributes.position,n=g.attributes.normal;
 for(let j=0;j<n.count;j++){
    assert(hypot(n.getX(j),n.getY(j),n.getZ(j))>.998,mesh.name+' invalid normal')
 }
 return p
}
function inspect(a,o,measure,tier){
 const p=stockCheck(o,tier),arr=p.array,m=o.instanceMatrix.array,r=a.radius;
 assert(o.instanceColor.count>=o.count&&o.instanceMatrix.count>=o.count);
 log.maxPoolUse=max(log.maxPoolUse,o.count);log.instances+=o.count;
 if(!measure)return;
 for(let j=0;j<o.count;j++){
    const at=j*16,px=m[at+12],py=m[at+13],pz=m[at+14];
    let lower=1;
    for(let k=0;k<arr.length;k+=3){
       const x=px+arr[k]*m[at]+arr[k+2]*m[at+8];
       const y=py+arr[k+1]*m[at+5],z=pz+arr[k]*m[at+2]+arr[k+2]*m[at+10];
       const radius=Math.sqrt(x*x+z*z),ground=.243+.326*(r-.56-radius)/(r-.56-.32*r);
       lower=min(lower,y-ground);
       log.clearToPedestal=min(log.clearToPedestal,radius-r*.374);
       log.clearToSigns=min(log.clearToSigns,r-.102-radius);
       log.crownHeight=max(log.crownHeight,y);
       log.vertices++
    }
    log.rootDepth=min(log.rootDepth,-lower)
 }
}
for(const [index,row] of towns.entries()){
 const signatures=[];
 for(const r of [4.27,4.75,5.27]){
    const fresh=now.centre(row,index,r),a=fresh.a;
    if(row[0]==='sail'){
       assert.equal(a.radius,0);assert.equal(fresh.layers[0].length,0);
       assert(!set(a,6,64)?.visible);log.signal++;continue
    }
    assert.equal(a.radius,r);log.trials++;
    assert.equal(fresh.solids.length,9);
    const count=art[a.key].near.faces;
    const guides=fresh.layers[0].slice(13*64+count);
    // Each plate is now a folded enamel channel. Count the outward
    // support planes, then ensure both returns, backing and top exist.
    const faces=guides.filter(f=>f[4]===0x29414a);
    const panels=faces.filter(([A,B,C,D])=>hypot(A[0]-D[0],A[2]-D[2])>.74);
    const front=panels.filter(([A,B,C,D])=>
       (A[0]-a.x)*(D[2]-a.z)-(A[2]-a.z)*(D[0]-a.x)>0);
    assert.equal(front.length,20);
    assert.equal(panels.length,40);
    assert.equal(faces.length-panels.length,40);
    assert.equal(guides.filter(f=>f[4]===0x8b979a).length,20);
    assert.equal(guides.filter(f=>f[4]===0xffdd8b).length,40);
    log.chevronPanels+=front.length;
    if(baseline){
       const before=baseline.centre(row,index,r);
       const size=before.layers[0].length-(13*64+count+guides.length);
       assert(size===576||size===0);
       assert.deepEqual(before.layers[0].slice(13*64+size+count),guides);
       assert.deepEqual(fresh.layers[1],before.layers[1]);
       assert.deepEqual(fresh.solids,before.solids);
       log.baselineGuides+=guides.length;log.solids+=fresh.solids.length
    }
    const baselineState=new Map();
    for(const [label,dist,fov,green,bloom] of modes){
       const root=set(a,dist,fov);
       assert(root.visible&&root.position.equals(new T.Vector3(a.x,a.y,a.z)));
       let calls=0,tri=0;
       const active=root.children.filter(o=>o.visible);
       const plants=active.filter(o=>o.isInstancedMesh);
       const countOf=(o,k)=>o[k].version;
       const version=plants.map(o=>[countOf(o,'instanceMatrix'),countOf(o,'instanceColor')]);
       assert.equal(plants.length,5);
       assert.equal(active.length,label==='far'?5:6);
       for(const o of active){
          calls++;tri+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1);
          if(!o.isInstancedMesh){
             assert(!o.material.transparent&&o.material.map&&o.material.bumpMap);
             continue
          }
          const ground=/玉簪|沿阶草|蔓草/.test(o.name);
          inspect(a,o,label!=='portrait',ground?green:bloom);
          const m=o.instanceMatrix.array,c=o.instanceColor.array;
          const key=o.name;
          if(!baselineState.has(key)){
            baselineState.set(key,[m.slice(0,16*o.count),c.slice(0,3*o.count)]);
            if(r===4.75)signatures.push([key,o.count,...c.slice(0,3)])
          }else{
            const [points,hues]=baselineState.get(key);
            assert.deepEqual(points,m.subarray(0,16*o.count),'placement changed across LOD');
            assert.deepEqual(hues,c.subarray(0,3*o.count),'pigment changed across LOD')
          }
       }
       log.maxTriangles[label]=max(log.maxTriangles[label],tri);log.maxCalls=max(log.maxCalls,calls);
       set(a,dist+.1,fov);
       assert.deepEqual(version,plants.map(o=>[o.instanceMatrix.version,o.instanceColor.version]))
    }
    for(const q of [0,1,2]){
       assert(!set(a,240,64,q).visible);
       assert(set(a,11,69,q).visible)
    }
 }
 if(signatures.length){patterns.add(JSON.stringify(signatures));log.towns++}
}
log.stockMeshes=slotChecks.size;log.distinct=patterns.size;
assert.equal(log.distinct,27);
assert.equal(log.stockMeshes,21);assert.equal(materialChecks.size,1);
assert.equal(log.signal,3);assert.equal(log.trials,81);
assert.equal(log.chevronPanels,1620);
assert(log.maxTriangles.detail<120000&&log.maxTriangles.portrait<80000);
assert(log.maxTriangles.medium<40000&&log.maxTriangles.far<13000);
assert(log.crownHeight<=.856);
assert(log.clearToPedestal>.005&&log.clearToSigns>.29);
assert(log.rootDepth>.001);
assert(log.maxPoolUse<=256);
assert(log.maxCalls<=6);
for(const key of ['rootDepth','clearToPedestal','clearToSigns','crownHeight'])log[key]=+log[key].toFixed(5);
console.log(JSON.stringify(log,null,2));
