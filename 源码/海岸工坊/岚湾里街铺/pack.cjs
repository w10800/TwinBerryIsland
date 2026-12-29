// Vertices are quantized by material in export.py. Convert each channel to
// differential byte planes so short matches are independent of vertex order.
const fs=require('fs'),path=require('path'),root=__dirname;
const p=JSON.parse(fs.readFileSync('payload.json','utf8')),raw=Buffer.from(p.raw,'base64');
function lz(src){
 const out=[],last=new Int32Array(65536);last.fill(-1);
 const key=i=>Math.imul(src[i]|src[i+1]<<8|src[i+2]<<16|src[i+3]<<24,0x6d2b79f5)>>>16;
 let i=0,base=0;
 const literals=()=>{while(base<i){const len=Math.min(128,i-base);out.push(len-1);for(let j=0;j<len;j++)out.push(src[base++])}};
 while(i<src.length-4){
    const k=key(i),q=last[k],gap=i-q;last[k]=i;
    let len=0;
    if(q>=0&&gap<=65535)while(len<131&&i+len<src.length&&src[q+len]===src[i+len])len++;
    if(len<4){i++;continue}
    literals();out.push(128+len-4,gap&255,gap>>8);
    for(let j=i+1;j<i+len-3;j++)last[key(j)]=j;
    i+=len;base=i
 }
 i=src.length;literals();return Buffer.from(out)
}
function plane(start,sizes,n,count){
 let offset=start;const out=[];
 for(const [stride,total] of sizes.map(s=>s===-2?[2,count]:[s,n])){
   for(let ch=0;ch<stride;ch++){
     let last=0;
     for(let i=offset+ch;i<offset+stride*total;i+=stride){
       const k=raw[i];out.push((k-last)&255);last=k
     }
   }
   offset+=stride*total
 }
 return Buffer.from(out)
}
let arrays=[],index=0;
for(let r of p.records){
 const [shop,lod,part,key,n,count,lo,sc,uvlo,uvsc,start]=r;
 const out=plane(start,lod?[6,3,3,-2]:[6,3,3,4,4,-2],n,count);
 r[10]=index;index+=out.length;arrays.push(out)
}
const packed=lz(Buffer.concat(arrays));
p.raw=packed.toString('base64');p.bytes=index;
const src=fs.readFileSync(path.join(root,'runtime.js.in'),'utf8').replace('/*arch36-payload*/null',()=>JSON.stringify(p));
fs.writeFileSync('arch36.js',src);
console.log('Raw',index,'LZ',packed.length,'offline module',Buffer.byteLength(src));
