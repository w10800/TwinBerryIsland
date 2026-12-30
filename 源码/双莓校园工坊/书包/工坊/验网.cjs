/** Load custom GLB directly. Does not require Blender, a browser, a graphics device, or a graphics server. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=path.resolve(__dirname,'..'),out=path.join(dir,'成品');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function parse(id){
 const b=fs.readFileSync(path.join(out,id+'.glb'));
 if(b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length||b.toString('ascii',16,20)!=='JSON')throw Error('GLB header');
 const jend=b.readUInt32LE(12)+20,d=JSON.parse(b.toString('utf8',20,jend)),raw=b.subarray(jend+8);
 if(b.readUInt32LE(jend)!==raw.length||raw.length!==d.buffers[0].byteLength||b.toString('ascii',jend+4,jend+7)!=='BIN'||d.buffers[0].uri)throw Error('GLB buffer');
 function read(i){
   const a=d.accessors[i],v=d.bufferViews[a.bufferView],A=({5126:Float32Array,5123:Uint16Array})[a.componentType],dim=({VEC2:2,VEC3:3,VEC4:4,SCALAR:1})[a.type];
   if(v.byteOffset%4||v.byteOffset+v.byteLength>raw.length||!A||!dim||a.count*dim*A.BYTES_PER_ELEMENT!==v.byteLength)throw Error('GLB bounds');
   const typed=new A(raw.buffer,raw.byteOffset+v.byteOffset,a.count*dim);
   if(a.type==='SCALAR')return Array.from(typed);
   return Array.from({length:a.count},(_,n)=>Array.from(typed.subarray(n*dim,(n+1)*dim)));
 }
 const prims=[];
 for (const node of d.nodes)for(const q of d.meshes[node.mesh].primitives){
  const attr=q.attributes,mat=d.materials[q.material];
  if(!mat||q.mode!==4)throw Error('GLB material/mode');
  const {baseColorFactor:color,metallicFactor:metal,roughnessFactor:rough}=mat.pbrMetallicRoughness;
  prims.push({layer:node.extras.detailLayer,material:mat.name,color,metal,rough,p:read(attr.POSITION),n:read(attr.NORMAL),uv:read(attr.TEXCOORD_0),tan:read(attr.TANGENT),ix:read(q.indices)})
 }
 return {id,prims,sha256:hash(b),anchors:d.scenes[0].extras};
}
const length=v=>Math.hypot(...v),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-a[1]*b[0]];
function verify(key){
 const obj=parse(key);
 const summary={id:key,sha256:obj.sha256,min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity],layers:[0,0],vertices:0,invalid:0,zeroArea:0,opposite:0,uvZero:0,badTangent:0,contact:[],warn:[]};
 const contacts=new Map();
 for(const {p,n,uv,tan,ix,layer,material} of obj.prims){
   const fail=(k,i)=>{summary[k]++;if(summary.warn.length<4)summary.warn.push([material,k,i,p[ix[i]]])};
   for(let i=0;i<p.length;i++){
    if(![...p[i],...n[i],...uv[i],...tan[i]].every(Number.isFinite)||Math.abs(length(n[i])-1)>2e-4)fail('invalid',i);
    if(Math.abs(dot(n[i],tan[i]))>.0005||Math.abs(length(tan[i].slice(0,3))-1)>.0005||Math.abs(tan[i][3])!==1)fail('badTangent',i);
    for(let j=0;j<3;j++){summary.min[j]=Math.min(summary.min[j],p[i][j]);summary.max[j]=Math.max(summary.max[j],p[i][j]);}
    if(Math.abs(p[i][1])<1e-5){
      const k=(p[i][0]<0?'W':'E')+(key==='WardCart'?(p[i][2]<0?'H':'F'):(p[i][2]<-.20?'1':p[i][2]<0?'2':p[i][2]<.32?'3':'4'));
      contacts.set(k,(contacts.get(k)||0)+1)
    }
   }
   for(let i=0;i<ix.length;i+=3){
    const [a,b,c]=[ix[i],ix[i+1],ix[i+2]];
    if(!p[a]||!p[b]||!p[c])throw Error(key+' index');
    const fn=cross(sub(p[b],p[a]),sub(p[c],p[a]));
    if(length(fn)<1e-11)fail('zeroArea',i);
    if(dot(fn,n[a])+dot(fn,n[b])+dot(fn,n[c])<0)fail('opposite',i);
    const [u,v]=sub(uv[b],uv[a]),[s,t]=sub(uv[c],uv[a]);
    if(Math.abs(u*t-v*s)<1e-13)fail('uvZero',i)
   }
   summary.vertices+=p.length;summary.layers[layer]+=ix.length/3;
 }
 summary.contact=[...contacts.keys()].sort();
 for(const k of ['min','max'])summary[k]=summary[k].map(x=>+x.toFixed(6));
 summary.size=summary.max.map((x,i)=>+(x-summary.min[i]).toFixed(6));
 summary.ok=['invalid','zeroArea','opposite','uvZero','badTangent'].every(k=>!summary[k])&&Math.abs(summary.min[1])<.0001&&(!key.startsWith('Desk')||contacts.size===8)&&(key!=='WardCart'||contacts.size===4);
 return summary
}
if(require.main===module){
 const items=fs.readdirSync(out).filter(k=>k.endsWith('.glb')).map(k=>verify(k.slice(0,-4)));
 fs.writeFileSync(path.join(dir,'校验/导出复核.json'),JSON.stringify(items,null,2)+'\n');
 console.log(items.map(r=>[r.id,r.size.join(' '),r.contact.length,...['invalid','zeroArea','opposite','uvZero','badTangent'].map(k=>r[k]),r.ok].join(' ')).join('\n'));
 if(items.some(x=>!x.ok))process.exitCode=1;
}
module.exports={parse,verify,sub,dot,cross,length};
