// Offline Blender glTF 2.0 conversion; a scene node can be edited and exported
// again. Positions, split normals, tangents, UV0, AO and all instance axes survive.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),base=path.resolve(__dirname,'../..');
const T=require(path.join(base,'three.min.js')),sharp=require('sharp');
sharp.concurrency(1);sharp.cache(false);
const ext={kit:[.484,.4017471671104431,.272,-.242,0,-.1165,.254],soap:[.465,.29294946789741516,.299,-.2325,0,-.1495,.271]};
const data={},report={},maps={};
function load(lod){
 const buf=fs.readFileSync(path.resolve(root,'Coast_LOD'+lod+'.glb'));
 assert.equal(buf.toString('ascii',0,4),'glTF');assert.equal(buf.readUInt32LE(4),2);assert.equal(buf.readUInt32LE(8),buf.length);
 const jl=buf.readUInt32LE(12),g=JSON.parse(buf.subarray(20,20+jl)),bin=buf.subarray(28+jl);
 assert.equal(g.asset.version,'2.0');
 const view=i=>{const t=g.bufferViews[i],off=t.byteOffset||0;assert.equal(t.buffer,0);assert(off+t.byteLength<=bin.length);return bin.subarray(off,off+t.byteLength)};
 const attrib=(i,dim)=>{
   const a=g.accessors[i],bytes=view(a.bufferView),d={VEC2:2,VEC3:3,VEC4:4,SCALAR:1}[a.type];
   assert.equal(d,dim);assert(!a.sparse,'Sparse not implemented');
   const type={5126:Float32Array,5123:Uint16Array,5121:Uint8Array,5125:Uint32Array}[a.componentType];assert(type);
   const b=type.BYTES_PER_ELEMENT,pitch=(g.bufferViews[a.bufferView].byteStride||b*d)/b;
   const arr=new type(bytes.buffer,bytes.byteOffset+(a.byteOffset||0),pitch*(a.count-1)+d);
   const scale=a.normalized?1/(2**(8*b)-1):1;
   return Array.from({length:a.count},(_,j)=>Array.from({length:d},(_,k)=>arr[j*pitch+k]*scale))
 };
 const source=g.materials.find(m=>m.name==='Coast • PBR'),mr=source.pbrMetallicRoughness;
 for(let [id,k] of [['Albedo',mr.baseColorTexture],['Normal',source.normalTexture],['ORM',mr.metallicRoughnessTexture]]){
   assert(k);const raw=view(g.images[g.textures[k.index].source].bufferView);
   if(!lod)maps[id]=raw;else assert(maps[id].equals(raw),id+' differs across LODs')
 }
 for(const sku of Object.keys(ext)){
   const rootNode=g.nodes.find(n=>n.extras?.sku===sku);assert(rootNode&&rootNode.extras.detail===lod);
   const parts={},byPart=[];
   function visit(id,parent){
     const n=g.nodes[id],tr=n.matrix?new T.Matrix4().fromArray(n.matrix):new T.Matrix4().compose(
        new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1]))).premultiply(parent);
     const sign=Math.sign(tr.determinant()),nm=new T.Matrix3().getNormalMatrix(tr);assert(sign);
     if(n.mesh!==undefined)for(let pr of g.meshes[n.mesh].primitives){
       assert.equal(pr.mode??4,4);
       const src=pr.attributes,pts=attrib(src.POSITION,3),nor=attrib(src.NORMAL,3),uv=attrib(src.TEXCOORD_0,2),tan=attrib(src.TANGENT,4),ao=attrib(src.COLOR_0,4);
       const idx=attrib(pr.indices,1).flat(),glass=g.materials[pr.material].alphaMode==='BLEND',kind=glass?'crystal':'body';
       const part=parts[kind]||=( {p:[],n:[],uv:[],t:[],ao:[],ix:[]} ),start=part.p.length;
       const box=new T.Box3();let fail=0;
       for(let i=0;i<pts.length;i++){
          const v=new T.Vector3(...pts[i]).applyMatrix4(tr);box.expandByPoint(v);
          const normal=new T.Vector3(...nor[i]).applyMatrix3(nm).normalize();
          const tangent=new T.Vector3(...tan[i]).transformDirection(tr);
          tangent.addScaledVector(normal,-normal.dot(tangent)).normalize();
          if(tangent.lengthSq()<.8){const ref=Math.abs(normal.y)>.92?new T.Vector3(1,0,0):new T.Vector3(0,1,0);tangent.crossVectors(normal,ref).normalize();fail++}
          assert(normal.lengthSq()>.99&&uv[i].every(t=>t>=0&&t<=1));
          assert(Math.abs(tan[i][3])===1);
          part.p.push(v);part.n.push(...normal.toArray());part.t.push(...tangent.toArray(),tan[i][3]*sign);
          part.uv.push(...uv[i]);part.ao.push(Math.max(.44,Math.min(1,ao[i][0])))
       }
       const rejected=[];
       for(let i=0;i<idx.length;i+=3){
          const f=idx.slice(i,i+3).map(t=>t+start);
          assert(f.every(t=>part.p[t]));
          const [a,b,c]=f.map(t=>part.p[t]);
          if(b.clone().sub(a).cross(c.clone().sub(a)).lengthSq()<1.e-22){rejected.push(i);continue}
          if(sign===-1)f.reverse();part.ix.push(...f)
       }
       byPart.push({part:n.name,finish:kind,box:[...box.min.toArray(),...box.max.toArray()],faces:idx.length/3,collapsed:rejected.length,rebuiltTangents:fail})
     }
     for(const j of n.children||[])visit(j,tr)
   }
   for(const id of rootNode.children)visit(id,new T.Matrix4());
   const [x,y,z,X,Y,Z,span]=ext[sku],origin=[X,Y,Z],size=[x,y,z],pieces=[];
   let radius=0,sum=0,vertices=0,bytes=0;
   const bounds=new T.Box3();
   for(const [kind,p]of Object.entries(parts)){
      const len=p.p.length;assert(len<65535);
      const pack=(array,Type,scale)=>Buffer.from(new Type(array.map(n=>Math.round(n*scale))).buffer).toString('base64');
      const pts=p.p.flatMap(v=>{
         bounds.expandByPoint(v);radius=Math.max(radius,Math.hypot(v.x,v.z));
         return v.toArray().map((v,i)=>{let t=(v-origin[i])/size[i];assert(t>-.00001&&t<1.00001,sku+' bound '+i+' '+v);return Math.min(1,Math.max(0,t))})
      });
      const item={kind,p:pack(pts,Uint16Array,65535),n:pack(p.n,Int8Array,127),t:pack(p.t,Int8Array,127),uv:pack(p.uv,Uint16Array,65535),a:pack(p.ao,Uint8Array,255),ix:pack(p.ix,Uint16Array,1)};
      vertices+=len;sum+=p.ix.length/3;bytes+=len*26+p.ix.length*2;pieces.push(item)
   }
   const boundsList=[...bounds.min.toArray(),...bounds.max.toArray()];assert(radius<=span,sku+' radius '+radius);
   assert(Math.abs(boundsList[1])<.00001&&Math.abs(boundsList[4]-y)<.00002,sku+' foot/height '+boundsList.join(','));
   (data[sku]||={size,origin,lods:[]}).lods.push(pieces);
   report[sku+lod]={sum,vertices,bytes,radius,bounds:boundsList,byPart};
   console.log(sku,lod,sum,'tri',vertices,'verts',bytes,'bytes',pieces.map(o=>o.kind),boundsList.map(t=>+t.toFixed(6)));
 }
}
async function pack(){
 load(0);load(1);
 const media={};
 for(let [id,width,opts] of [['Albedo',1024,{quality:91,effort:3}],['Normal',512,{lossless:true,effort:2}],['ORM',128,{lossless:true,effort:2}]]){
    const {data:img,info}=await sharp(maps[id]).resize(width).removeAlpha().raw().toBuffer({resolveWithObject:true});
    if(id==='Normal')for(let j=0;j<img.length;j+=3){
       img[j]=Math.min(255,Math.round(img[j]/4)*4);img[j+1]=Math.min(255,Math.round(img[j+1]/4)*4);
       img[j+2]=Math.round(127.5+127.5*Math.sqrt(Math.max(0.,1-(img[j]/127.5-1)**2-(img[j+1]/127.5-1)**2)))
    }
    const packed=await sharp(img,{raw:info}).webp(opts).toBuffer();
    media[id]=packed.toString('base64');console.log(id,width,packed.length)
 }
 const src=fs.readFileSync(path.join(__dirname,'runtime.js.in'),'utf8');
 const script=src.replace('/*MESHES*/null',()=>JSON.stringify(data)).replace('/*SURFACES*/null',()=>JSON.stringify(media));
 fs.writeFileSync(path.join(root,'counterGoods36.js'),script);
 fs.writeFileSync(path.join(root,'geometry.json'),JSON.stringify(report,null,1)+'\n');
 console.log('script',Buffer.byteLength(script))
}
pack().catch(e=>{console.error(e);process.exitCode=1})
