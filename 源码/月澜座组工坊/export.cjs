// Offline bridge from the edited Blender exports to Three r160.
// Dimensions are in metres. Keep UVs in 96 mm repeats and preserve
// each primitive's MikkTSpace sign, material identity and smooth normals.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=__dirname,dest=n=>path.join(root,n),glb=fs.readFileSync(dest('work/upholstery45.glb'));
assert(glb.toString('ascii',0,4)==='glTF'&&glb.readUInt32LE(4)===2&&glb.readUInt32LE(8)===glb.length);
const end=20+glb.readUInt32LE(12);
const g=JSON.parse(glb.toString('utf8',20,end)),bin=glb.subarray(end+8);
const {round,hypot,abs,sqrt,min,max}=Math;
const sub=(a,b)=>a.map((p,i)=>p-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],length=a=>sqrt(dot(a,a)),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function attr(j){
 const a=g.accessors[j],v=g.bufferViews[a.bufferView],n=({SCALAR:1,VEC2:2,VEC3:3,VEC4:4})[a.type],
 size=a.componentType===5123?2:4,off=(a.byteOffset||0)+(v.byteOffset||0),stride=v.byteStride||n*size,
 read=({5123:'readUInt16LE',5125:'readUInt32LE',5126:'readFloatLE'})[a.componentType];
 assert(stride&&read&&off+(a.count-1)*stride+n*size<=(v.byteOffset||0)+v.byteLength);
 return Array.from({length:a.count},(_,i)=>n===1?bin[read](off+stride*i):Array.from({length:n},(_,k)=>bin[read](off+stride*i+k*size)))
}
const hash=p=>require('node:crypto').createHash('sha256').update(p).digest('hex');
const proof=JSON.parse(fs.readFileSync(dest('reimport.json'),'utf8'));
const guard=JSON.parse(fs.readFileSync(dest('work/protection.json'),'utf8'));
const master=hash(fs.readFileSync(dest('月澜_回湾扶手与坐榻.blend')));
assert.equal(master,proof.master);assert.equal(guard.master,master);
assert.equal(proof.glb,hash(glb));
const rows={},result={meshes:{},tiers:{},glb:glb.length};
for(let node of g.nodes){
 const {name,extras}=node;
 assert(!node.translation&&!node.rotation&&!node.scale);
 let flipped=0,uvFlip=0,tiny=0,zeroUV=0,minArea=Infinity,minUV=Infinity,along=0;
 const row=rows[name]={w:extras.width45,points:[],ix:[]};
 for(const p of g.meshes[node.mesh].primitives){
  const A=p.attributes;
  const P=attr(A.POSITION),N=attr(A.NORMAL),T=attr(A.TANGENT),U=attr(A.TEXCOORD_0),I=attr(p.indices);
  const part=g.materials[p.material].name,tone=part.includes('沿绳')?1:part.includes('背围')?2:0;
  const start=row.points.length;
  for(let i=0;i<P.length;i++){
   assert([...P[i],...N[i],...T[i],...U[i]].every(Number.isFinite));
   along=max(along,abs(dot(N[i],T[i])));
   assert(abs(length(N[i])-1)<.001&&abs(length(T[i])-1)<.001&&abs(T[i][3])===1);
   row.points.push({p:P[i],n:N[i],t:T[i],u:U[i],tone})
  }
  for(let j=0;j<I.length;j+=3){
   const s=I.slice(j,j+3); assert(s.every(k=>k<P.length));
   const [a,b,c]=s.map(i=>row.points[start+i]),n=cross(sub(b.p,a.p),sub(c.p,a.p)),area=length(n)*.5;
   const [u,v]=sub(b.u,a.u),[x,y]=sub(c.u,a.u),B=u*y-x*v;
   if(dot(n,a.n)+dot(n,b.n)+dot(n,c.n)<=0)flipped++;
   if(B*(a.t[3]+b.t[3]+c.t[3])>0)uvFlip++;
   minArea=min(minArea,area);minUV=min(minUV,abs(B));
   if(area<1.e-11)tiny++;
   if(abs(B)<1.e-10)zeroUV++;
   row.ix.push(...s.map(i=>start+i))
  }
 }
 result.meshes[name]={count:row.points.length,tri:row.ix.length/3,minArea,minUV,flipped,uvFlip,tiny,zeroUV,along};
 console.log(name,row.points.length,row.ix.length/3,flipped,uvFlip,tiny,zeroUV,along.toFixed(4));
}
function oct(v){
 let x=v[0],y=v[1],z=v[2],w=abs(x)+abs(y)+abs(z);
 x/=w;y/=w;if(z<0){const u=x;x=(1-abs(y))*(x<0?-1:1);y=(1-abs(u))*(y<0?-1:1)}
 return [round(127.5*(x+1)),round(127.5*(y+1))]
}
function pack(names,label){
 const list=[],tri=[];
 for(const name of names){
  const r=rows[name];tri.push(...r.ix.map(i=>i+list.length));list.push(...r.points)
 }
 const lo=[0,1,2].map(i=>min(...list.map(o=>o.p[i]))),
       span=[0,1,2].map(i=>max(...list.map(o=>o.p[i]))-lo[i]);
 const bytes=Buffer.alloc(list.length*15),ix=[];
 for(const [i,o] of list.entries()){
  const k=i*15;
  for(let j=0;j<3;j++)bytes.writeUInt16LE(round(65535*(o.p[j]-lo[j])/span[j]),k+2*j);
  for(let j=0;j<2;j++)bytes.writeInt16LE(round(512*o.u[j]),k+6+2*j);
  bytes.set(oct(o.n),k+10);bytes.set(oct(o.t),k+12);
  bytes[k+14]=(o.t[3]<0?1:0)+o.tone*2
 }
 let old=0;
 for(let i of tri){
  let v=((i-old)<<1)^((i-old)>>31);old=i;
  while(v>=128){ix.push((v&127)+128);v>>>=7}ix.push(v)
 }
 result.tiers[label]={width:rows[names[0]].w,vertices:list.length,triangles:tri.length/3,bytes:bytes.length+ix.length};
 return [lo,span,list.length,tri.length,Buffer.concat([bytes,Buffer.from(ix)]).toString('base64')]
}
const set=['Cove','Leaf','Dune','Shore'].map(k=>[rows[k+'Back_LOW'].w,...['LOW','NEAR'].map(l=>pack([k+'Back_'+l,k+'Seat_'+l],k+'_'+l))]);
let js=fs.readFileSync(dest('salon.in'),'utf8').replace('/*DATA45*/null',()=>JSON.stringify(set));
result.jsBytes=Buffer.byteLength(js);
result.master=master;result.glbSHA256=proof.glb;result.moduleSHA256=hash(js);
result.protected=guard.layers;
for(let [name,r] of Object.entries(result.meshes)){
 assert.equal(r.tri,proof.checked[name]);assert.equal(r.tri,guard.layers[name].triangles);
 assert.equal(r.flipped+r.uvFlip+r.zeroUV+r.tiny,0,name+' invalid source orientation or UV');
 assert(r.along<.001,name+' invalid tangent frame');
 assert.equal(guard.layers[name].lost+guard.layers[name].materialLost,0,name+' binding altered');
}
console.log('bytes',result.jsBytes);
for(const path of ['report.json','work/report.json'])fs.writeFileSync(dest(path),JSON.stringify(result,null,1)+'\n');
fs.writeFileSync(dest('../lagunaSalon45.js'),js);
