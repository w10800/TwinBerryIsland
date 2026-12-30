// Check the final quantized geometry, independent of the game decoder.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const file=process.argv[2]||path.join(__dirname,'../../../azureAssets104.js');
const pack=new Function(fs.readFileSync(file,'utf8')+';return AzureAssets104')();
const out={};
for(const [key,unit]of Object.entries(pack.items)){
 const bytes=Buffer.from(unit.bytes,'base64'),get16=i=>bytes.readUInt16LE(i);
 assert.equal(bytes.length,unit.count*16+unit.tris*6);
 const p=[],uv=[],n=[],min=unit.min,max=unit.max;
 const diff=(a,b)=>a.map((t,j)=>t-b[j]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((t,v,j)=>t+v*b[j],0),norm=a=>Math.hypot(...a);
 let maxDot=0,minArea=1,flat=0,flipped=0,uvBad=0;
 for(let j=0;j<unit.count;j++){
    let off=j*16;
    const q=pos=>[0,1,2].map(k=>bytes.readInt8(off+pos+k)/127);
    const N=q(6),T=q(9);n.push(N);
    assert(Math.abs(norm(N)-1)<.012&&Math.abs(norm(T)-1)<.012);
    maxDot=Math.max(maxDot,Math.abs(dot(N,T)));
    assert.equal(Math.abs(bytes.readInt8(off+12)),1);assert(bytes[off+15]<pack.palette.length);
    const a=[0,1,2].map(k=>min[k]+(max[k]-min[k])*get16(off+2*k)/65535);
    assert(a.every(Number.isFinite));p.push(a);uv.push([bytes[off+13],bytes[off+14]])
 }
 for(let j=0;j<unit.tris;j++){
    const [i,l,r]=[0,1,2].map(k=>get16(unit.count*16+j*6+2*k));
    const c=cross(diff(p[l],p[i]),diff(p[r],p[i])),a=norm(c)/2;
    if(a<1e-12)flat++;minArea=Math.min(minArea,a);
    if(dot(c,n[i])+dot(c,n[l])+dot(c,n[r])<=0)flipped++;
    const u=diff(uv[l],uv[i]),v=diff(uv[r],uv[i]);
    if(!Math.abs(u[0]*v[1]-u[1]*v[0]))uvBad++
 }
 assert.equal(flat+flipped+uvBad,0,key);assert(maxDot<.013,key);if(key!=="scope")assert.equal(min[1],0,key);
 out[key]={vertices:p.length,triangles:unit.tris,min,max,minArea,maxDot,flat,flipped,uvBad};
 console.log(key,JSON.stringify(out[key]))
}
if(process.env.SAVE)fs.writeFileSync(path.join(__dirname,'assets.json'),JSON.stringify(out,null,2)+'\n');
