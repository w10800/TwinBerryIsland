// 把监督工坊 GLB 按学校现有离线格式压缩，不写制作组的任何文件。
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {parse,dot,sub,cross,length}=require('./验网.cjs');
const out=path.resolve(__dirname,'../成品');
const report={};
function pack(id){
 const {prims}=parse(id);
 const P=[],C=[],I=[],R=[],seen=new Map(),b=Buffer.alloc(14);
 let maxErr=0;
 for(const {material,color,p,n,uv,ix} of prims){
  const rgb=color.slice(0,3).reduce((v,x)=>v*256+Math.round((x<.0031308?x*12.92:1.055*x**(1/2.4)-.055)*255),0);
  if(!C.includes(rgb))C.push(rgb);
  for(const k of ix){
   const r=p[k].slice();
   // Shape only the soft rear canvas, leaving the straps draped over the curved back.
   if(id==='Bag104'&&r[2]<0&&/峰色帆布/.test(material))r[2]*=.76;
   const N=n[k].slice();
   if(id==='Bag104'&&p[k][2]<0&&/峰色帆布/.test(material)){N[2]/=.76;const len=length(N);for(let j=0;j<3;j++)N[j]/=len}
   for(let j=0;j<3;j++){b.writeInt16LE(Math.round(r[j]*2000),2*j);b.writeInt8(Math.round(127*N[j]),6+j);maxErr=Math.max(maxErr,Math.abs(b.readInt16LE(2*j)/2000-r[j]))}
   b.writeUInt8(C.indexOf(rgb),9);
   for(let j=0;j<2;j++)b.writeInt16LE(Math.round((j?1-uv[k][1]:uv[k][0])*8192),10+j*2);
   const key=b.toString('hex');
   if(!seen.has(key)){seen.set(key,P.length);P.push(Buffer.from(b));R.push({q:[0,2,4].map(k=>b.readInt16LE(k)),n:[6,7,8].map(k=>b.readInt8(k)),uv:[10,12].map(k=>b.readInt16LE(k))})}
   I.push(seen.get(key))
  }
 }
 const idx=Buffer.alloc(I.length*2);I.forEach((v,j)=>idx.writeUInt16LE(v,2*j));
 let bad=0,uvbad=0,opposite=0;
 for(let j=0;j<I.length;j+=3){
   const [a,b,c]=[R[I[j]],R[I[j+1]],R[I[j+2]]],n=cross(sub(b.q,a.q),sub(c.q,a.q));
   if(length(n)===0)bad++;
   if(dot(n,a.n)+dot(n,b.n)+dot(n,c.n)<0)opposite++;
   const [u,v]=sub(b.uv,a.uv),[s,t]=sub(c.uv,a.uv);
   if(u*t-v*s===0)uvbad++
 }
 report[id]={vertices:P.length,triangles:I.length/3,materials:C.length,zero:bad,opposite,zeroUV:uvbad,maxAxisErrorMM:+(maxErr*1000).toFixed(4)};
 if(bad+uvbad+opposite)throw Error(id+' '+JSON.stringify(report[id]));
 return [C,Buffer.concat(P).toString('base64'),idx.toString('base64')];
}
for(const [file,ids] of [['schoolBag104',['Bag104']]]){
 const payload=Object.fromEntries(ids.map(k=>[k,pack(k)]));
 const text='// 双莓岛 10.4 自制 Blender 网格，与 SchoolKit104 共用 14 字节解码。\nObject.assign(SchoolKit104,'+JSON.stringify(payload)+');\n';
 fs.writeFileSync(path.join(out,file+'.js'),text);
}
fs.writeFileSync(path.resolve(__dirname,'../校验/校园定点.json'),JSON.stringify(report,null,2)+'\n');
console.table(report);
