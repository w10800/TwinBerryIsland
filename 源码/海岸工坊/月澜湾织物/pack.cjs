// Build the offline plate from GLB. Only built-in Node modules and the
// installed single-threaded WebP codec are used. No WebGL or image downloads.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sharp=require('sharp');sharp.concurrency(1);sharp.cache(false);
const base=process.cwd(),dst=n=>path.join(base,n);
const blob=fs.readFileSync(dst('moon-weave.glb'));
assert.equal(blob.toString('ascii',0,4),'glTF');assert.equal(blob.readUInt32LE(4),2);assert.equal(blob.readUInt32LE(8),blob.length);
const end=20+blob.readUInt32LE(12);
assert.equal(blob.toString('ascii',16,20),'JSON');assert.equal(blob.readUInt32LE(end+4),0x004e4942);
const info=JSON.parse(blob.toString('utf8',20,end)),bin=blob.subarray(end+8);
const {abs,min,max,floor,round,sqrt,hypot,cos,sin,PI}=Math,clamp=(x,a,b)=>min(b,max(a,x));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=x=>sqrt(dot(x,x)),unit=a=>{const l=norm(a); assert(l>1e-9);return a.slice(0,3).map(v=>v/l)};
const report={glbSize:blob.length,mesh:{},bake:{},packed:{}};
function unpack(i){
 const a=info.accessors[i],v=info.bufferViews[a.bufferView],o=(v.byteOffset||0)+(a.byteOffset||0);
 const k=({SCALAR:1,VEC2:2,VEC3:3,VEC4:4})[a.type];
 const component={5123:2,5125:4,5126:4}[a.componentType],stride=v.byteStride||component*k;
 assert(k&&component&&!a.sparse&&!a.normalized&&!v.buffer);
 assert(o+(a.count-1)*stride+k*component<=v.byteOffset+v.byteLength||o+(a.count-1)*stride+k*component<=v.byteLength);
 const read=({5123:'readUInt16LE',5125:'readUInt32LE',5126:'readFloatLE'})[a.componentType];
 return Array.from({length:a.count},(_,j)=>k===1?bin[read](o+j*stride):Array.from({length:k},(_,l)=>bin[read](o+j*stride+l*component)))
}
const meshes={};
for(const obj of info.nodes){
 assert(!obj.matrix&&!obj.translation&&!obj.rotation&&!obj.scale,'apply transforms before export');
 const row=meshes[obj.name]={points:[],ix:[]},P=row.points,I=row.ix;
 let smallest=Infinity,uvArea=Infinity,orthogonal=0,flipped=0,handMismatch=0;
 for(const prim of info.meshes[obj.mesh].primitives){
  assert(!prim.mode||prim.mode===4);const A=prim.attributes;
  const xyz=unpack(A.POSITION),nrm=unpack(A.NORMAL),tan=unpack(A.TANGENT),uv=unpack(A.TEXCOORD_0),idx=unpack(prim.indices);
  const start=P.length,name=info.materials[prim.material].name,kind=name.includes('包绳')?1:name.includes('弹力')?2:0;
  for(let i=0;i<xyz.length;i++){
   const x=xyz[i],n=nrm[i],t=tan[i],q=uv[i];
   assert([...x,...n,...t,...q].every(Number.isFinite));
   assert(q.every(v=>v>=0&&v<=1),'UV out of bounds');
   assert(abs(norm(n)-1)<.001&&abs(norm(t)-1)<.001&&abs(t[3])===1);
   orthogonal=max(orthogonal,abs(dot(n,t)));P.push({x,n,t,q,kind})
  }
  for(let j=0;j<idx.length;j+=3){
   const ids=idx.slice(j,j+3);assert(ids.every(n=>n>=0&&n<xyz.length));
   const [a,b,c]=ids.map(t=>P[start+t]),normal=cross(sub(b.x,a.x),sub(c.x,a.x));
   const [e,f]=sub(b.q,a.q),[g,h]=sub(c.q,a.q);
   uvArea=min(uvArea,abs(e*h-g*f)*.5);
   // glTF image V points down. The Blender MikkTSpace frame uses the
   // upward V derivative of the source pattern. Bake and shader both
   // reconstruct the measured bitangent using cross(normal, T) * sign.
   if((e*h-g*f)*(a.t[3]+b.t[3]+c.t[3])>0)handMismatch++;
   const area=norm(normal)*.5;smallest=min(smallest,area);
   if(dot(a.n,normal)+dot(b.n,normal)+dot(c.n,normal)<0){console.log("flipped",obj.name,[a,b,c]);flipped++}
   I.push(...ids.map(t=>t+start))
  }
 }
 assert(!flipped&&!handMismatch, obj.name+' flipped surface or tangent discontinuity');
 assert(smallest>1e-12&&uvArea>1e-12&&orthogonal<.002,obj.name+' topology');
 report.mesh[obj.name]={vertices:P.length,triangles:I.length/3,smallest,uvArea,orthogonal,flipped,handMismatch}
}
// Rasterise the actual sculpt into UV space. The two face charts are
// disjoint, the binding takes the top margin. Bilinear sampling needs
// a dilation gutter. All vectors are stored in glTF / Three coordinates.
function field(mesh,w,h){
 const data=new Float32Array(w*h*11),v=mesh.points,ix=mesh.ix;
 for(let i=0;i<ix.length;i+=3){
  const a=v[ix[i]],b=v[ix[i+1]],c=v[ix[i+2]];
  const x0=a.q[0]*w-.5,y0=a.q[1]*h-.5,x1=b.q[0]*w-.5,y1=b.q[1]*h-.5,x2=c.q[0]*w-.5,y2=c.q[1]*h-.5;
  const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0,s=1/(dx*ey-dy*ex);
  const minX=max(0,Math.ceil(min(x0,x1,x2))),maxX=min(w-1,floor(max(x0,x1,x2)));
  const minY=max(0,Math.ceil(min(y0,y1,y2))),maxY=min(h-1,floor(max(y0,y1,y2)));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const u=((x-x0)*ey-(y-y0)*ex)*s,t=(dx*(y-y0)-dy*(x-x0))*s,r=1-u-t;
   if(min(u,t,r)<-1e-6)continue;
   const p=11*(w*y+x);for(let j=0;j<3;j++){
    data[p+j]=a.x[j]*r+b.x[j]*u+c.x[j]*t;
    data[p+3+j]=a.n[j]*r+b.n[j]*u+c.n[j]*t;
    data[p+6+j]=a.t[j]*r+b.t[j]*u+c.t[j]*t
   }
   data[p+9]=a.t[3];data[p+10]=1
  }
 }
 return data
}
function bake(w,h){
 const high=field(meshes.Pillow_SCULPT,w,h),near=field(meshes.Pillow_NEAR,w,h),mid=field(meshes.Pillow_MID,w,h);
 const pixels=Buffer.alloc(w*h*3),live=new Uint8Array(w*h);
 let count=0,aoMin=1,rms=0;
 for(let j=0;j<w*h;j++){
  const l=j*11,x=j%w,y=floor(j/w);
  if(!high[l+10]||!mid[l+10]||!near[l+10])continue;
  const vec=(t,k)=>unit([t[l+k],t[l+k+1],t[l+k+2]]);
  const n=vec(high,3);
  const projection=src=>{
   const a=vec(src,3),t=vec(src,6);
   return [dot(n,t),dot(n,cross(a,t))*src[l+9]]
  };
  const v=projection(near),u=projection(mid);
  let ao=0,nRay=0;
  for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   let horizon=0;
   for(let r of [2,5,12,21]){
    const i=x+a*r,k=y+b*r;if(i<0||k<0||i>=w||k>=h)break;
    const p=(i+k*w)*11;
    if(high[p+10]===0)break;
    const dx=high[p]-high[l],dy=high[p+1]-high[l+1],dz=high[p+2]-high[l+2];
    const d=sqrt(dx*dx+dy*dy+dz*dz);
    if(d<.0001||d>.085)continue;
    horizon=max(horizon,((dx*n[0]+dy*n[1]+dz*n[2])/d-.037)*(1-d/.085))
   }
   ao+=horizon;nRay++
  }
  // The same plate corrects both levels, with a gentler normal scale
  // on the near asset. The B component is the local horizon integral.
  const access=clamp(1-ao*1.51/nRay,.52,1);
  const dx=clamp(.67*u[0]+.33*v[0],-.42,.42),dy=clamp(.67*u[1]+.33*v[1],-.42,.42);
  pixels[j*3]=round(128+dx*255);pixels[j*3+1]=round(128+dy*255);pixels[j*3+2]=round(255*access);
  live[j]=1;count++;rms+=dx*dx+dy*dy;aoMin=min(access,aoMin)
 }
 assert(count>w*h*.90);
 for(let n=0;n<6;n++){
  const old=live.slice();
  for(let j=0;j<live.length;j++)if(!old[j]){
   for(let offset of [w,-w,1,-1])if(old[j+offset]){
    pixels.copy(pixels,j*3,(j+offset)*3,(j+offset)*3+3);live[j]=1;break
   }
  }
 }
 report.bake={w,h,covered:count,aoMin,meanNormalOffset:sqrt(rms/count)};
 return sharp(pixels,{raw:{width:w,height:h,channels:3}})
}
// Signed octahedral normals, with a dedicated handedness flag. Index
// deltas use unsigned LEB128 of zigzag values, reset at each mesh.
function oct(a){
 const d=abs(a[0])+abs(a[1])+abs(a[2]);let x=a[0]/d,y=a[1]/d;
 if(a[2]<0){const u=x;x=(1-abs(y))*(x<0?-1:1);y=(1-abs(u))*(y<0?-1:1)}
 return [round(127.5*(x+1)),round(127.5*(y+1))]
}
function pack(list,key){
 let v=[],ix=[];
 for(const id of list){
  const row=meshes[id];for(const j of row.ix)ix.push(v.length+j);v=v.concat(row.points)
 }
 const low=[0,1,2].map(i=>Math.min(...v.map(p=>p.x[i]))),ext=low.map((u,i)=>Math.max(...v.map(p=>p.x[i]))-u);
 const raw=Buffer.alloc(v.length*15),codec=[];
 for(const [i,z] of v.entries()){
  const k=i*15;
  z.x.forEach((u,t)=>raw.writeUInt16LE(round((u-low[t])/ext[t]*65535),k+2*t));
  z.q.forEach((u,t)=>raw.writeUInt16LE(round(u*65535),k+6+2*t));
  raw.set(oct(z.n),k+10);raw.set(oct(z.t),k+12);raw[k+14]=z.kind*2+(z.t[3]<0?1:0)
 }
 let prev=0;
 for(let i of ix){
  let val=((i-prev)<<1)^((i-prev)>>31);prev=i;
  while(val>=128){codec.push(128|(val&127));val>>>=7}codec.push(val)
 }
 report.packed[key]={vertices:v.length,triangles:ix.length/3,bytes:raw.length+codec.length};
 return [low,ext,v.length,ix.length,Buffer.concat([raw,Buffer.from(codec)]).toString('base64')]
}
(async()=>{
 const map=bake(256,352);
 const raw=await map.clone().raw().toBuffer();
 const thread=require('./motifs.cjs')();
 const mask=Buffer.alloc(256*352);
 for(let i=0;i<mask.length;i++)mask[i]=255-Math.round(thread[4*i]*.44);
 const buffer=await map.joinChannel(mask,{raw:{width:256,height:352,channels:1}}).webp({lossless:true,effort:3}).toBuffer();
 const restored=await sharp(buffer).raw().toBuffer();
 assert.equal(restored.length,256*352*4);
 for(let i=0;i<mask.length;i++){assert.equal(restored[4*i+3],mask[i]);for(let c=0;c<3;c++)assert.equal(raw[3*i+c],restored[i*4+c])}
 const m={mid:pack(['Pillow_MID'],'mid'),near:pack(['Pillow_NEAR'],'near'),silk:pack(['Mask_MID','Band_MID'],'silk')};
 const template=fs.readFileSync(path.join(__dirname,'runtime.js.in'),'utf8');
 const out=template.replace('/*GLB36*/null',()=>JSON.stringify(m)).replace('/*N36*/null',()=>JSON.stringify(buffer.toString('base64')));
 report.mapBytes=buffer.length;report.runtimeBytes=Buffer.byteLength(out);
 console.log(report);
 fs.writeFileSync(dst('meshReport.json'),JSON.stringify(report,null,2)+'\n');
 fs.writeFileSync(dst('baybed36.js'),out)
})().catch(e=>{console.error(e);process.exitCode=1})
