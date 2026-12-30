// Decode the exact packed game meshes. Positive y is up; metre scale.
const vm=require('vm'),path=require('path'),fs=require('fs'),assert=require('assert');
const kit=vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../homeCraft104.js'),'utf8')+';HomeCraft104');
const stats={};
let bad=0;
for(const [name,levels] of Object.entries(kit.assets))for(const [lod,[n,k,b64]] of levels.entries()){
 const bytes=Buffer.from(b64,'base64');
 assert.equal(bytes.length,14*n+2*k);
 const p=[],normal=[],uv=[],r={verts:n,triangles:k/3,lo:[100,100,100],hi:[-100,-100,-100],badIndex:0,normal:0,area:0,winding:0,uv:0};
 for(let j=0;j<n;j++){
   const o=j*14;
   p.push([0,1,2].map(t=>bytes.readInt16LE(o+t*2)/12000));normal.push([0,1,2].map(t=>bytes.readInt8(o+6+t)/127));uv.push([bytes.readUInt16LE(o+10),bytes.readUInt16LE(o+12)]);
   if(Math.abs(Math.hypot(...normal[j])-1)>.012)r.normal++;
   assert(kit.pigments[bytes[o+9]]);
   for(let i=0;i<3;i++){r.lo[i]=Math.min(r.lo[i],p[j][i]);r.hi[i]=Math.max(r.hi[i],p[j][i])}
 }
 const sub=(a,b)=>a.map((v,j)=>v-b[j]);
 for(let i=0;i<k;i+=3){
  const [a,b,c]=[0,1,2].map(t=>bytes.readUInt16LE(n*14+2*(i+t)));
  if(Math.max(a,b,c)>=n){r.badIndex++;continue}
  const u=sub(p[b],p[a]),v=sub(p[c],p[a]);
  const h=[0,1,2].map(j=>u[(j+1)%3]*v[(j+2)%3]-u[(j+2)%3]*v[(j+1)%3]);
  if(Math.hypot(...h)<1e-12)r.area++;
  if(h.reduce((s,m,j)=>s+m*(normal[a][j]+normal[b][j]+normal[c][j]),0)<-1e-12)r.winding++;
  const m=sub(uv[b],uv[a]),q=sub(uv[c],uv[a]);
  if(m[0]*q[1]===m[1]*q[0])r.uv++
 }
 stats[name+lod]=r;bad+=r.badIndex+r.normal+r.area+r.winding+r.uv;
 assert.equal(r.lo[1],0)
}
console.log(JSON.stringify(stats,null,1));assert.equal(bad,0)
