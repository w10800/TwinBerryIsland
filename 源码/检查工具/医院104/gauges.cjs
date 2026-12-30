const {load}=require('./load.cjs'),{HospitalKit104}=load(),fs=require('fs'),assert=require('node:assert/strict');
const {gauges,destination}=require('./config.cjs'),saved=require('./gauges.json');
function meshBounds(k){
 const b=fs.readFileSync(require('node:path').join(gauges,k+'.glb'));
 const len=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+len)),u=28+len;
 const v=[];
 for(const o of g.nodes){
  assert(!o.matrix&&!o.scale&&!o.rotation&&!o.translation);
  for(const m of g.meshes[o.mesh].primitives){
   const a=g.accessors[m.attributes.POSITION],bv=g.bufferViews[a.bufferView];
   assert.equal(a.componentType,5126);
   for(let j=0;j<a.count;j++)v.push([0,1,2].map(t=>b.readFloatLE(u+(bv.byteOffset||0)+(a.byteOffset||0)+j*(bv.byteStride||12)+t*4)))
  }
 }
 return report(k,v)
}
function report(name,v){
 const min=[0,1,2].map(i=>Math.min(...v.map(q=>q[i]))),max=[0,1,2].map(i=>Math.max(...v.map(q=>q[i])));
 const size=max.map((p,i)=>p-min[i]);
 const atFloor=v.filter(q=>q[1]<.001&&q[2]>-1.156);
 const contacts=[...new Set(atFloor.map(([x,y,z])=>[Math.sign(x),Math.sign(z)].join(',')))];
 return {name,min,max,size,contacts}
}
const reference=gauges?meshBounds('WardCart'):saved.reference,gauge=gauges?meshBounds('BedSweep'):saved.gauge;
for(const [actual,expected] of [[reference,saved.reference],[gauge,saved.gauge]]){
 for(const dim of ['min','max','size'])for(let i=0;i<3;i++)assert(Math.abs(actual[dim][i]-expected[dim][i])<.00001)
}
const points=[];
for(const i of [0,1]){
 const p=HospitalKit104.shape('bed',i,0).attributes.position;
 for(let j=0;j<p.count;j++)points.push([p.getX(j),p.getY(j),p.getZ(j)])
}
const ours=report('Hospital104.bed',points);
for(const e of [reference,gauge,ours]){
 assert(e.min[0]>=-.5651&&e.max[0]<=.5651);
 assert(e.max[2]<=1.1551&&e.min[2]>=(e===gauge?-1.7991:-1.1551));
 assert(e.contacts.length===4);
 assert(Math.abs(e.min[1])<.001)
}
for(let i of [0,2])assert(Math.abs(ours.size[i]-reference.size[i])<.022);
const mode=gauges?'GLB':'measured bounds';
fs.writeFileSync(destination('gauges.json'),JSON.stringify({mode,reference,gauge,ours},(k,v)=>typeof v==='number'?+v.toFixed(5):v,2));
console.log('Bed envelopes',mode,ours.size.map(n=>+n.toFixed(4)))
