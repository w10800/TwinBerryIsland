'use strict';
// Uses the four island tree forms and the exact seeded, bifurcating shrub.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const home=path.resolve(__dirname,'..'),dir=path.resolve(process.argv[2]||home);
const T=require(path.join(dir,'three.min.js')),src=n=>fs.readFileSync(path.join(home,n+'.js'),'utf8');
const test=[`const {PI,cos,sin}=Math,partial9={},detailCallbacks=[],scene=new T.Scene(),nightMix={value:0},R8={action:()=>({})},Skins10={create:()=>()=>{}};
const block=(...p)=>p;
`,require('../社区工坊/母株.cjs')(dir),...['communitySites104','communityPark104','communityWalk104','community104'].map(src),
'return {A:Community104.build(),K:CommunityPark104,C:Canopy10};'].join('\n;\n');
const {A,K,C}=new Function('T',test)(T);
const report={baseSpecies:C.bodies.map(o=>o.name),towns:0,roots:0,shrubs:{},bands:0,treeDraws:0,triangles:0,releases:0,errors:[]};
for(const b of A.courts){
 const roots=new Map(),root=new T.Group(),p=new T.Vector3();
 K.planting(b,(geo,m,mat,c,lo,hi,shadow,part,t)=>{
   assert(mat.elements.every(Number.isFinite)&&mat.determinant()>0);
   assert(m===C.leaf||m===C.bark||C.skyline.includes(m));
   if(t){
      if(!roots.has(t))roots.set(t,[]);
      roots.get(t).push({geo,m,mat,c,lo,hi});
   }else if(m===C.leaf&&lo===0)report.shrubs[part]=(report.shrubs[part]||0)+1
 });
 for(const t of b.trees){
    const g=roots.get(t);assert.equal(g.length,5);
    const W=A.at(b,t.u,t.v,.127);
    p.setFromMatrixPosition(g[0].mat);assert(Math.hypot(p.x-W.x,p.y-W.y,p.z-W.z)<.0001);
    for(const s of g){assert.deepEqual(s.mat.elements,g[0].mat.elements);assert(s.hi>s.lo)}
    assert.equal(g[0].hi,g[2].lo);assert.equal(g[2].hi,g[4].lo);
    assert.equal(g.filter(r=>r.m===C.bark).length,2);
    assert.equal(g.filter(r=>r.m===C.leaf).length,2);
    report.roots++;
    for(const q of [1,.86,.71]){
      for(const d of [0,7,24.99*q,25*q,25.2*q,170.9*q,171*q,172*q,350,665]){
          const n=g.filter(v=>v.m!==C.bark&&v.lo*q<=d&&(v.hi===809?693:v.hi*q)>d);
          assert.equal(n.length,1);report.bands++
      }
    }
 }
 const eye=new T.PerspectiveCamera(63,1.77,.085,1150);
 for(let i=0;i<3;i++){
    for(const d of [12,38,111,192,335,710,840]){
       const pos=A.at(b,0,d,1.63);
       eye.position.copy(pos);eye.lookAt(b.x,b.y+2,b.z);eye.updateMatrixWorld();K.foliage(b,root,eye,i);
       let count=0,tris=0;
       for(const mesh of root.children){
          assert(mesh.count<=mesh.instanceMatrix.count);
          if(mesh.visible){count++;tris+=mesh.count*mesh.geometry.index.count/3}
       }
       if(d<670)assert(count>0);
       report.treeDraws=Math.max(report.treeDraws,count);report.triangles=Math.max(report.triangles,tris)
    }
    K.clearFoliage(b);assert(!root.children.length);report.releases++
 }
 report.towns++
}
assert(report.roots===273&&report.towns===28);
console.log(JSON.stringify(report))
