const data=SkyStudio104.meshes,hash=new Set();
let tri=0,bad=0,uvBad=0,Nbad=0,dotBad=0,maxHover=0;
for(let k in data)for(let [j,[n,s]] of data[k].entries()){
 const src=atob(s),v=new Uint8Array(src.length);for(let i=0;i<src.length;i++)v[i]=src.charCodeAt(i);
 const buf=new DataView(v.buffer),p=[],nn=[],uv=[];
 assert(!hash.has(s));hash.add(s);
 let low=10;
 for(let i=0;i<n;i++){
  const X=13*i;
  const q=new V(...[0,2,4].map(o=>buf.getInt16(X+o,true)*.0001));
  const N=new V(...[6,7,8].map(o=>buf.getInt8(X+o)/127));if(abs(N.length()-1)>.015)Nbad++;
  low=min(low,q.y);
  p.push(q);nn.push(N);uv.push(new T.Vector2(buf.getUint8(X+9)/255,buf.getUint8(X+10)/255));
  assert(buf.getUint8(X+11)<SkyStudio104.slots.length&&buf.getUint8(X+12)<=1)
 }
 maxHover=max(abs(low),maxHover);
 let U=0,A=0,B=0;
 for(let i=13*n;i<src.length;i+=6){
  const a=buf.getUint16(i,true),b=buf.getUint16(i+2,true),c=buf.getUint16(i+4,true);
  const dir=p[b].clone().sub(p[a]).cross(p[c].clone().sub(p[a]));
  if(dir.length()<1e-11)A++;
  if(abs(uv[b].clone().sub(uv[a]).cross(uv[c].clone().sub(uv[a])))<1e-10)U++;
  if(dir.dot(nn[a].clone().add(nn[b]).add(nn[c]))<0){B++;console.log(a,b,c,p[a],p[b],p[c],dir.normalize())}
  tri++
 }
 if(U||A||B)console.log(k,j,{U,A,B,low});
 bad+=A;uvBad+=U;dotBad+=B
}
console.log({unique:hash.size,tri,bad,uvBad,Nbad,dotBad,maxHover})
assert.equal(hash.size,44);assert.equal(bad+uvBad+Nbad+dotBad,0);assert(maxHover<=.003);
