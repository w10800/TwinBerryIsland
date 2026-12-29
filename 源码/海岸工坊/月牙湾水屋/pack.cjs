// Offline GLB -> one indexed Y-up kit. No URL, worker, runtime GLTFLoader or
// filesystem requirement in the game. Production geometry comes from the GLB.
const fs=require('fs'),assert=require('assert/strict'),z=require('zlib');
const T=require('../../three.min.js'),V=T.Vector3;
const glb=fs.readFileSync('atelier.glb'),u=o=>glb.readUInt32LE(o);
assert.equal(glb.toString('ascii',0,4),'glTF');assert.equal(u(4),2);assert.equal(u(8),glb.length);
assert.equal(u(16),0x4e4f534a);assert.equal(u(24+u(12)),0x004e4942);
const gltf=JSON.parse(glb.toString('utf8',20,20+u(12))),start=28+u(12);
assert.equal(gltf.buffers.length,1);assert.equal(gltf.asset.version,'2.0');
function view(i){
 const v=gltf.bufferViews[i],p=start+(v.byteOffset||0);assert(v.buffer===0&&!v.byteStride&&p+v.byteLength<=glb.length);
 return glb.subarray(p,p+v.byteLength)
}
function read(i,n){
 const a=gltf.accessors[i],buf=view(a.bufferView),off=a.byteOffset||0;
 const C=({5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array})[a.componentType];
 assert(C&&a.type===(n===1?'SCALAR':'VEC'+n)&&!a.normalized&&!a.sparse);
 assert(off+a.count*n*C.BYTES_PER_ELEMENT<=buf.length);
 const arr=new C(buf.buffer,buf.byteOffset+off,a.count*n);
 assert(arr.every(Number.isFinite));return arr
}
// Decode the original linear RGB normal tile exported by Blender. GLTF's +V
// goes down, so keep the PNG's first row at v=0 (Three DataTexture flipY=false).
function texture(){
 assert.equal(gltf.images.length,1);
 const png=view(gltf.images[0].bufferView);
 assert.equal(png.toString('ascii',1,4),'PNG');assert.equal(png.readUInt32BE(16),64);assert.equal(png.readUInt32BE(20),64);
 assert(png[24]===8&&png[25]===2&&!png[28]);
 let chunks=[];for(let p=8;p<png.length;p+=png.readUInt32BE(p)+12)
  if(png.toString('ascii',p+4,p+8)==='IDAT')chunks.push(png.subarray(p+8,p+8+png.readUInt32BE(p)));
 const raw=z.inflateSync(Buffer.concat(chunks)),out=Buffer.alloc(64*64*3);
 for(let r=0;r<64;r++)for(let j=0;j<192;j++){
  const k=r*192+j,f=raw[r*193],a=j>=3?out[k-3]:0,b=r?out[k-192]:0,c=r&&j>=3?out[k-195]:0;
  const u=a+b-c,pa=Math.abs(u-a),pb=Math.abs(u-b),pc=Math.abs(u-c);
  const predict=[0,a,b,(a+b)>>1,pa<=pb&&pa<=pc?a:pb<=pc?b:c][f];assert(predict!==undefined);
  out[k]=raw[r*193+1+j]+predict
 }
 assert(out.some(x=>x<115));return out.toString('base64')
}
const colors=gltf.materials.map(m=>{
 const p=m.pbrMetallicRoughness;
 return [...p.baseColorFactor.slice(0,3),p.roughnessFactor??1,p.metallicFactor??1,m.normalTexture?.scale??0].map(n=>+n.toFixed(5))
});
const kit={},stats={};
for(const node of gltf.nodes){
 assert(!node.skin&&!node.weights&&!node.matrix&&!node.scale&&!node.rotation&&(!node.translation||node.mesh==null&&node.name.endsWith('datum')),'Apply transforms before export: '+node.name);
 if(node.mesh==null)continue;
 const tag=node.name.slice(0,2);assert(/^[ABCPQGS][HL]$/.test(tag));
 const block=kit[tag]??={v:[],f:[],loc:[],norm:[],parts:{}};
 for(const prim of gltf.meshes[node.mesh].primitives){
  assert((prim.mode??4)===4&&!prim.targets);
  const a=prim.attributes,p=read(a.POSITION,3),n=read(a.NORMAL,3),t=read(a.TANGENT,4),uv=read(a.TEXCOORD_0,2),index=read(prim.indices,1);
  assert(p.length===n.length&&t.length===p.length*4/3&&uv.length===p.length*2/3);
  const i0=block.v.length,box=new T.Box3();
  for(let j=0;j<p.length/3;j++){
   const P=new V().fromArray(p,j*3),N=new V().fromArray(n,j*3),Tg=new V().fromArray(t,j*4);box.expandByPoint(P);
   assert(Math.abs(N.length()-1)<.002&&Math.abs(Tg.length()-1)<.002&&Math.abs(Tg.dot(N))<.01&&Math.abs(t[j*4+3])===1,node.name+' normal frame '+j);
   const b=Buffer.alloc(19);
   P.toArray().forEach((value,k)=>b.writeInt16LE(Math.round(value*8192),k*2));
   [...N.toArray(),...Tg.toArray(),t[j*4+3]].forEach((value,k)=>b.writeInt8(Math.round(value*127),k+6));
   b.writeInt16LE(Math.round(uv[j*2]*512),13);b.writeInt16LE(Math.round(uv[j*2+1]*512),15);
   b[17]=prim.material;b[18]=255;
   block.v.push(b);block.loc.push(P);block.norm.push(N)
  }
  block.parts[node.name]=[...box.min.toArray(),...box.max.toArray()].map(x=>+x.toFixed(4));
  assert(index.length%3===0);
  for(let j=0;j<index.length;j+=3){
   const tri=[index[j],index[j+1],index[j+2]].map(k=>i0+k);assert(tri.every(k=>k<block.v.length));
   const [a,b,c]=tri.map(k=>block.loc[k]);assert(new T.Triangle(a,b,c).getArea()>1e-11,node.name+' degeneracy');
   block.f.push(...tri)
  }
 }
}
// Short-range contact only. A local hierarchy and nine cosine-weighted rays per
// vertex, no sky term or baked light direction. Joints darken gently at seams.
function bake(o){
 let triangles=[];
 for(let j=0;j<o.f.length;j+=3){
  const tri=o.f.slice(j,j+3).map(k=>o.loc[k]);
  triangles.push({tri,c:new T.Triangle(...tri).getMidpoint(new V())})
 }
 function tree(tris){
  let box=new T.Box3();for(const t of tris)for(const p of t.tri)box.expandByPoint(p);
  if(tris.length<10)return {box,tris};
  const sizes=box.getSize(new V()).toArray(),axis=['x','y','z'][sizes.indexOf(Math.max(...sizes))];
  tris.sort((a,b)=>a.c[axis]-b.c[axis]);let m=tris.length>>1;
  return {box,l:tree(tris.slice(0,m)),r:tree(tris.slice(m))}
 }
 const root=tree(triangles),ray=new T.Ray(),tmp=new V(),up=new V(0,1,0),right=new V(1,0,0);
 function hit(n,limit){
  if(n.box.distanceToPoint(ray.origin)>limit||!ray.intersectsBox(n.box))return limit;
  if(!n.tris)return hit(n.r,hit(n.l,limit));
  for(const face of n.tris)if(ray.intersectTriangle(face.tri[0],face.tri[1],face.tri[2],false,tmp)){
   let d=tmp.distanceTo(ray.origin);if(d>.0002&&d<limit)limit=d
  }
  return limit
 }
 for(let i=0;i<o.v.length;i++){
  const n=o.norm[i],x=new V().crossVectors(n,Math.abs(n.y)>.9?right:up).normalize(),y=new V().crossVectors(n,x);
  let tot=0;ray.origin.copy(o.loc[i]).addScaledVector(n,.0022);
  for(let j=0;j<9;j++){
   const r=Math.sqrt((j+.5)/9),theta=j*2.39996;
   ray.direction.copy(n).multiplyScalar(Math.sqrt(1-r*r)).addScaledVector(x,r*Math.cos(theta)).addScaledVector(y,r*Math.sin(theta));
   tot+=1-hit(root,.168)/.168
  }
  o.v[i][18]=Math.round(255-89*tot/9)
 }
}
const blobs={};let total=0;
for(const [tag,o] of Object.entries(kit)){
 const n=o.v.length;assert(n<65536);
 if(tag[0]!=='S')bake(o);
 const index=Buffer.from(new Uint16Array(o.f).buffer);
 blobs[tag]=[n,Buffer.concat([...o.v,index]).toString('base64')];
 const b=new T.Box3().setFromPoints(o.loc);
 stats[tag]={vertices:n,triangles:o.f.length/3,bounds:[...b.min.toArray(),...b.max.toArray()].map(x=>+x.toFixed(4)),parts:o.parts};
 total+=blobs[tag][1].length;
 console.log(tag,n,o.f.length/3,stats[tag].bounds.join(' '))
}
assert.equal(Object.keys(kit).length,14);
const js=fs.readFileSync(require('node:path').join(__dirname,'runtime.js.in'),'utf8').replace('/*__BLOBS__*/',JSON.stringify(blobs)).replace('/*__PALETTE__*/',JSON.stringify(colors)).replace('/*__NORMAL__*/',JSON.stringify(texture()));
fs.writeFileSync('cove36.js',js);
fs.writeFileSync('geometry.json',JSON.stringify(stats,null,2)+'\n');
console.log('Encoded mesh bytes',total,'game module bytes',Buffer.byteLength(js));
