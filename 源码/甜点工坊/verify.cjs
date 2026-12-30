// Headless geometry audit. Run at any location with Node; an optional
// argument points to the existing island source for a staged asset build.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const stage=path.resolve(__dirname,'..'),base=process.argv[2]?path.resolve(process.argv[2]):stage;
const src=name=>fs.readFileSync(path.join(fs.existsSync(path.join(stage,name))?stage:base,name),'utf8');
const T=require(path.join(base,'three.min.js')),V=T.Vector3,civicSpec=JSON.parse(src('civic.json'));
const R8={
 group(name,parent){const g=new T.Group();g.name=name;parent.add(g);return g},
 canvasTexture(width,height){return {image:{width,height}}},
 // Only used by the price-card facing fixture, outside the dessert meshes.
 model(parent){return {panel(){},end(){parent.add(new T.Mesh(new T.PlaneGeometry(.01,.01)))}}},
 phong(name){return new T.MeshPhongMaterial({name,vertexColors:true})},
 smooth(a,b,t){const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
};
const code=['pantry10.js','甜点素材/plated103.js','patisserie103.js','shopfront10.js'].map(src).join('\n;\n');
function mount(){
 const env={T,V,civicSpec,R8,cam:new T.PerspectiveCamera(58,1,.01,50),scene:new T.Scene(),detailCallbacks:[],
    partial9:{},fx:{quality:{value:2}},islandTextures:{skyDay:{}},nightMix:{value:0},
    PI:Math.PI,sin:Math.sin,cos:Math.cos,abs:Math.abs,hypot:Math.hypot,max:Math.max,min:Math.min,
    clamp:(t,a,b)=>Math.max(a,Math.min(t,b)),state:{warp:0},P:{x:0,y:0,z:0},
    Trips:{begin(session){session.enter()},panel(){},status(){}},
    Interaction10:{clear:()=>true},Citizen:{profile:{inventory:{},cash:200}},
    $:()=>({dataset:{}})};
 return {...env,...new Function(...Object.keys(env),code+';return {Shopfront10,Patisserie103}')( ...Object.values(env))}
}
const env=mount(),S=env.Shopfront10,A=env.Patisserie103;
function part(s,from,to){
 const i=s.indexOf(from),j=s.indexOf(to,i+1);
 assert(i>=0&&j>i,'Source layout changed. Recheck '+from);
 return s.slice(i,j)
}
// Execute the retail layout functions verbatim for the three stores. No
// rooms, character rigs, browser, canvas, light volume or GPU are built.
const mall=src('mall10.js');
const layout=part(src('ridgekit.js'),'const hash=','const noise=')+
 part(mall,'const shelfLift=','const trades=')+
 // Use the real, rotated counter frames and door positions after refit.
 part(mall,'const bays45=','function turn45(m,at)')+
 part(mall,'const displays=[','function fitted(index)')+
 "stockSpace(1,-1,0,'cafe','中庭咖啡');stockSpace(1,-1,1,'bakery','麦屿');stockSpace(5,1,0,'cafe','浅湾甜品');";
const fixture={...env,action(){},sides:[-1,1],X:75,Z:-318,Yf:n=>1.9+5.5*n};
new Function(...Object.keys(fixture),layout)(...Object.values(fixture));
assert.equal(S.tables.size,21);
const report=new Function(...Object.keys(env),'return '+src('检查工具/checkPatisserie103.js'))(...Object.values(env));
assert.deepEqual(report.failed,[]);
assert(report.summary.displayCount>=89);
// Original shop sweeps include the product, support, board and spoon.
// Compare the full radius at every angle, even where stock is unselected.
const sweep=new Function(part(src('shopfront10.js'),'const spans=','function arrange(')+';return spans')();
let aisle=Infinity,clip=Infinity;
for(const table of S.tables.values())for(const v of S.materialize(table)){
 if(!['cake','bun','bread','loaf'].includes(v.key))continue;
 const r=sweep[v.key]*v.scale;
 clip=Math.min(clip,v.tagZ-.024-r);
 for(const other of S.materialize(table)){
    if(other===v||Math.abs(v.y-other.y)>.19)continue;
    aisle=Math.min(aisle,Math.hypot(other.x-v.x,other.z-v.z)-r-(sweep[other.key]||.253)*other.scale)
 }
}
assert(aisle>.025&&clip>.005);
report.summary.adjacentGap=aisle;
report.summary.priceCardGap=clip;

// By component and triangle intersection, every food mesh must be in a
// chain of contact with the plate. No automatic snap tolerance for fruit.
const ray=new T.Ray(),dir=new V(),tmp=new V();
function intersect(a,b){
 for(const f of a.faces){
   if(!f.box.intersectsBox(b.box))continue;
   for(const g of b.faces){
     if(!f.box.intersectsBox(g.box))continue;
     for(const [l,m] of [[f,g],[g,f]])for(let i=0;i<3;i++){
        const v=l.p[i],length=dir.subVectors(l.p[(i+1)%3],v).lengthSq();
        ray.set(v,dir.normalize());
        if(ray.intersectTriangle(...m.p,false,tmp)&&tmp.distanceToSquared(v)<=length+1e-11)return true
     }
   }
 }
 return false
}
function supports(pieces){
 const components=[];
 for(const {g} of pieces){
   const pos=g.attributes.position,ix=g.index.array;
   let k=0;
   for(const [part,count] of Object.entries(g.userData.pieces)){
     if(part==='utensil'||part==='saucer'||part==='platter'){k+=count*3;continue}
     const lumps=new Set(),seen=new Map();
     for(let t=0;t<count;t++,k+=3){
       const pts=[0,1,2].map(j=>new V().fromBufferAttribute(pos,ix[k+j]));
       const ids=pts.map(v=>v.toArray().join(','));
       const comps=[...new Set(ids.map(id=>seen.get(id)).filter(Boolean))];
       const c=comps[0]||{box:new T.Box3(),part,faces:[],ids:[]};
       for(const x of comps.slice(1)){
         c.box.union(x.box);c.faces.push(...x.faces);
         for(const id of x.ids)seen.set(id,c);
         c.ids.push(...x.ids);lumps.delete(x)
       }
       for(const id of ids)seen.set(id,c);
       c.ids.push(...ids);
       const box=new T.Box3().setFromPoints(pts);
       c.faces.push({box,p:pts});c.box.union(box);lumps.add(c)
     }
     components.push(...lumps)
   }
 }
 const queue=components.filter(c=>c.box.min.y<.01608);
 for(const c of queue)c.rests=true;
 for(let i=0;i<queue.length;i++){
   const c=queue[i];
   for(const b of components)if(!b.rests&&c.box.intersectsBox(b.box)&&intersect(c,b)){
      b.rests=true;queue.push(b)
   }
 }
 assert.deepEqual(components.filter(c=>!c.rests).map(c=>c.part),[]);
 return queue.length
}
const styles=new Map();
for(const b of S.tables.values())for(const v of S.materialize(b)){
 if(!['cake','bun','bread','loaf'].includes(v.key))continue;
 const id=A.edition(v);
 if(!styles.has(id))styles.set(id,v)
}
// Profile continuity at the ultra tier boundary. All colour checks use
// decoded linear albedo, with no assumptions about display exposure.
function tierContinuity(v){
 const product=S.product(v.key),tiers=[true,false].map(fine=>product.display(v,fine));
 const stats={};
 const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
 const support=(arr,axis)=>arr.reduce((s,p)=>Math.max(s,p.dot(axis)),-Infinity);
 const groups=tag=>tiers.map(pieces=>{
   const source=pieces.find(o=>o.g.userData.pieces[tag]).g;
   const index=source.index.array;
   let start=0;
   for(const [part,count] of Object.entries(source.userData.pieces)){
     if(part===tag){
       const indices=index.slice(start,start+count*3),g=new T.BufferGeometry();
       for(const id of ['position','normal','color'])g.setAttribute(id,source.attributes[id]);
       g.setIndex(new T.BufferAttribute(indices,1));
       const obj=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
       const vs=[...new Set(indices)].map(i=>new V().fromBufferAttribute(g.attributes.position,i));
       return {obj,vs}
     }
     start+=count*3
   }
 });
 const rc=new T.Raycaster(),a=new V(),b=new V(),c=new V(),bc=new V();
 function sample(o,origin,direction){
    rc.set(origin,direction);
    const hit=rc.intersectObject(o,false)[0];
    if(!hit)return null;
    const {position:p,color:ink}=o.geometry.attributes,f=hit.face;
    const load=(vec,buffer,i)=>vec.fromBufferAttribute(buffer,i);
    T.Triangle.getBarycoord(hit.point,load(a,p,f.a),load(b,p,f.b),load(c,p,f.c),bc);
    return new V().addScaledVector(load(a,ink,f.a),bc.x)
                  .addScaledVector(load(b,ink,f.b),bc.y)
                  .addScaledVector(load(c,ink,f.c),bc.z)
 }
 if(v.key==='cake'&&A.edition(v)==='cake'){
   const section=groups('section'),rim=groups('saucer'),cream=groups('piping');
   const y709=new V(.2126,.7152,.0722);
   const faces=[];
   for(let k=0;k<13;k++){
     const phi=Math.PI/2+Math.PI*2*k/13,rad=new V(Math.cos(phi),0,Math.sin(phi));
     const side=new V(-rad.z,0,rad.x),dir=rad.clone().negate();
     const pairs=[];
     for(const dx of [-.012,-.006,0,.006,.012]){
       for(const h of [.111,.119,.127,.135,.143]){
         const origin=new V(-.014,h,0).addScaledVector(rad,.36).addScaledVector(side,dx);
         const [hi,mid]=section.map(o=>sample(o.obj,origin,dir));
         if(hi&&mid)pairs.push([hi.dot(y709),mid.dot(y709)])
       }
     }
     assert(pairs.length>=22);
     faces.push([mean(pairs.map(x=>x[0])),mean(pairs.map(x=>x[1]))])
   }
   stats.slices=faces.length;
   stats.cutMean=[0,1].map(i=>mean(faces.map(f=>f[i])));
   stats.cutDrift=Math.abs(stats.cutMean[0]-stats.cutMean[1]);
   stats.perSliceGap=Math.max(...faces.map(f=>Math.abs(f[0]-f[1])));
   const rimWidths=[[],[]],rimError=[],creamError=[];
   for(let i=0;i<36;i++){
     const phi=Math.PI*2*i/36;
     const axis=new V(Math.cos(phi),0,Math.sin(phi));
     const offsets=rim.map(o=>support(o.vs,axis));
     rimError.push(Math.abs(offsets[0]-offsets[1]));
     for(const dip of [0,.5,1]){
       const normal=axis.clone().setY(dip).normalize();
       const heights=cream.map(o=>support(o.vs,normal));
       creamError.push(Math.abs(heights[0]-heights[1]))
     }
     if(i%3)continue;
     for(let k=0;k<2;k++){
       let width=0;
       for(let r=.19;r<.239;r+=.001){
         const ink=sample(rim[k].obj,axis.clone().multiplyScalar(r).setY(.09),new V(0,-1,0));
         if(ink)width+=Math.max(0,ink.y-ink.x-.046)
       }
       rimWidths[k].push(width)
     }
   }
   stats.dishMeanMm=1000*mean(rimError);
   stats.creamMeanMm=1000*mean(creamError);
   stats.creamLargestMm=1000*Math.max(...creamError);
   stats.glazeEnergy=rimWidths.map(mean);
   stats.glazeChange=Math.abs(stats.glazeEnergy[1]/stats.glazeEnergy[0]-1);
 }
 if(v.key==='bread'){
   const crust=groups('lamination');
   stats.contactSpans=crust.map(o=>{
      const feet=o.vs.filter(p=>p.y<.01602);
      return Math.max(...feet.map(p=>p.x))-Math.min(...feet.map(p=>p.x))
   })
 }
 return stats
}

let frames=0,walk=0,transitions=0;
const tiers=report.summary.tiers={};

for(const [id,v] of styles){
 const pieces=S.product(v.key).display(v,true);
 if(id==='cake'||id==='bread'){
    const stats=tiers[id]=tierContinuity(v);
    if(id==='cake'){
      assert(stats.slices===13&&stats.cutDrift<.018&&stats.perSliceGap<.069);
      assert(stats.dishMeanMm<2&&stats.creamLargestMm<3.5&&stats.creamMeanMm<1.5);
      assert(stats.glazeChange<.16);
    }else assert(stats.contactSpans.every(w=>w>.345))
 }

 report.summary.measurements[id].touchingMeshes=supports(pieces);
 for(const {m} of [...pieces,...S.product(v.key).display(v,false)]){
    const sh={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
    m.onBeforeCompile(sh);
    assert.equal(sh.uniforms.stillNight103,env.nightMix);
    assert(sh.fragmentShader.includes('vec3 shopReturn103(')&&sh.fragmentShader.includes('vec3 pastryLight=shopReturn103('));
    assert.equal(sh.fragmentShader.split('#include <colorspace_fragment>').length,2)
 }
 // Exercise the unchanged shop selection, pan, lift and batch transforms
 // in a one-row fixture at the exact source shelf height and orientation.
 const {Shopfront10:store,cam,P}=mount();
 const b=v.table;
 store.register({...b,goods:[{...b.goods[v.index],boxed:null,pack:false}]});
 const item=store.materialize(store.tables.get(b.id))[0],product=store.product(item.key);
 Object.assign(P,{x:v.x+v.s*1.782,y:b.y,z:v.z+v.c*1.782});
 cam.position.set(P.x,P.y+1.63,P.z);cam.lookAt(v.x,v.y+product.height*v.scale*.529,v.z);cam.updateMatrixWorld();
 store.render(cam,2);
 assert.equal(store.aimAt(cam),item);
 assert(store.browse(b.id,item.key));
 const session=store.session;
 session.tick(.32);
 let last=0;
 for(const deg of [0,30,60,125,180]){
   const expected=deg*Math.PI/180;
   session.spin((expected-last)/1.54,0);
   assert(Math.abs(session.pan-expected)<1e-6);
   last=expected;
   for(const quality of [0,1,2]){
     store.render(cam,quality);
     assert.equal(store.selection,item);
     for(const piece of product.detail){
       const m=new T.Matrix4();
       assert.equal(piece.mesh.count,1);piece.mesh.getMatrixAt(0,m);
       const lift=Math.max(0,Math.min(.064,v.head-(v.y-b.y)-product.height*v.scale));
       assert(Math.abs(m.elements[13]-(v.y+lift))<1e-5);
       assert(Math.abs(m.elements[0]-v.scale*Math.cos(v.angle+expected))<1e-5);
       assert(Math.abs(m.elements[8]-v.scale*Math.sin(v.angle+expected))<1e-5)
     }
     frames++
   }
 }
 session.free();
 // Use the real instance renderer without a GPU or an active selection.
 // March past the strict 3.12×scale boundary in both directions. Verify
 // that exactly one tier remains, including the submillimetre crossings.
 let previous=null;
 const delta=Array.from({length:32},(_,i)=>(i-15.5)*.0015);
 for(const u of [...delta,...delta.slice().reverse()]){
    const range=(3.12+u)*v.scale;
    const y=.38*v.scale,d=Math.sqrt(range*range-y*y);
    cam.position.set(v.x+v.s*d,v.y+y,v.z+v.c*d);
    cam.lookAt(v.x+.46,v.y+.21,v.z+.46);
    cam.updateMatrixWorld();store.render(cam,2);
    assert(!store.selection);
    const near=u<0;
    if(previous!==null&&previous!==near)transitions++;
    previous=near;
    for(const piece of product.display(item,near)){
       assert.equal(piece.mesh.count,1);assert(piece.mesh.visible);
       const p=new T.Matrix4();
       piece.mesh.getMatrixAt(0,p);
       assert(Math.abs(p.elements[12]-v.x)<.00004&&Math.abs(p.elements[13]-v.y)<.00001&&Math.abs(p.elements[14]-v.z)<.00004)
    }
    for(const piece of product.display(item,!near))assert(!piece.mesh.visible);
    walk++
 }

 cam.position.set(v.x+v.s*3.9,v.y+.6,v.z+v.c*3.9);
 cam.lookAt(v.x,v.y+.15,v.z);cam.updateMatrixWorld();store.render(cam,2);
 assert(product.display(item,false).every(b=>b.mesh.count===1));
 assert(product.display(item,true).every(b=>!b.mesh.visible))
}
report.summary.rotationFrames=frames;
assert(walk===384&&transitions===12);
Object.assign(report.summary,{walk,transitions});
console.log(JSON.stringify(report,null,2));
