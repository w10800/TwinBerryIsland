'use strict';
// Independent topology of the released attributes, after quantisation.
// Duplicated UV, tangent and material vertices are welded by position
// only for measurement. The shipping index and normals are never touched.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const S=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(S,f),'utf8');
const crypto=require('node:crypto');
const digest=buf=>crypto.createHash('sha256').update(buf).digest('hex');
const studio=file=>path.join(__dirname,file);
const js=read('lagunaSalon45.js'),g=JSON.parse(js.split('const patterns=')[1].split(';')[0]),report=JSON.parse(read('月澜座组工坊/report.json'));
const results={};
const returned=JSON.parse(read('月澜座组工坊/reimport.json'));
const master=digest(fs.readFileSync(studio('月澜_回湾扶手与坐榻.blend')));
assert.equal(returned.master,master);assert.equal(report.master,master);
assert.equal(returned.glb,report.glbSHA256);assert.equal(report.moduleSHA256,digest(js));
assert.equal(read('月澜座组工坊/salon.in').replace('/*DATA45*/null',()=>JSON.stringify(g)),js);
const glb=studio('work/upholstery45.glb');
if(fs.existsSync(glb))assert.equal(returned.glb,digest(fs.readFileSync(glb)));
const sceneProof={master,glb:returned.glb,module:report.moduleSHA256,checked:0,worstDot:0,worstLength:0,guardedPositions:0};
function frame(buf,k){
 function oct(j){
   let x=buf[j]/127.5-1,y=buf[j+1]/127.5-1,z=1-Math.abs(x)-Math.abs(y);
   if(z<0){const u=x;x=(1-Math.abs(y))*(x<0?-1:1);y=(1-Math.abs(u))*(y<0?-1:1)}
   const h=32767/Math.sqrt(x*x+y*y+z*z);return [x,y,z].map(c=>Math.round(c*h))
 }
 const n=oct(k+10),t=oct(k+12);
 const projection=dot(n,t)/dot(n,n),t0=t.map((a,i)=>a-projection*n[i]);
 const f=32767/Math.sqrt(dot(t0,t0)),t1=t0.map(c=>Math.round(c*f));
 const normal=n.map(c=>c/32767),tangent=t1.map(c=>c/32767);
 const ortho=Math.abs(dot(normal,tangent));
 const length=Math.max(...[normal,tangent].map(a=>Math.abs(Math.sqrt(dot(a,a))-1)));
 assert(ortho<.00004&&length<.00004);
 sceneProof.worstDot=Math.max(sceneProof.worstDot,ortho);
 sceneProof.worstLength=Math.max(sceneProof.worstLength,length);
 sceneProof.checked++;return {normal,hand:buf[k+14]&1?-1:1}
}
const sets=['Cove','Leaf','Dune','Shore'];
const sub=(u,v)=>u.map((q,i)=>q-v[i]),dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
function bands(rows,pts){
 const cells=new Map(),facesAt=new Map(),loops=new Map(),islands=[];
 const from=(i,j)=>i<j?i+'_'+j:j+'_'+i;
 for(let k=0;k<rows.length;k++)for(let i=0;i<3;i++){
    const a=rows[k][i],b=rows[k][(i+1)%3],id=from(a,b);
    if(!cells.has(id))cells.set(id,[]);
    cells.get(id).push(k)
 }
 for(const [id,ls]of cells){
    assert(ls.length<=2,'oversubscribed edge '+id);
    if(ls.length===2){
       const [a,b]=ls;
       for(const [i,j]of [[a,b],[b,a]]){
          if(!facesAt.has(i))facesAt.set(i,[]);facesAt.get(i).push(j)
       }
    }
 }
 const seen=new Set();
 for(let j=0;j<rows.length;j++){
    if(seen.has(j))continue;
    const stack=[j],boundary=new Map(),vtx=new Set(),edges=new Set();
    seen.add(j);let n=0;
    while(stack.length){
      const k=stack.pop(),f=rows[k];n++;
      for(const h of facesAt.get(k)||[])if(!seen.has(h)){seen.add(h);stack.push(h)}
      for(let i=0;i<3;i++){
         const a=f[i],b=f[(i+1)%3],id=from(a,b);vtx.add(a);edges.add(id);
         if(cells.get(id).length===1)for(const [u,v] of [[a,b],[b,a]]){
            if(!boundary.has(u))boundary.set(u,[]);
            boundary.get(u).push(v)
         }
      }
    }
    let loose=0;const lengths=[];
    const traced=new Set();
    for(const [id,adj]of boundary){
       if(adj.length!==2)loose++;
       if(traced.has(id))continue;
       const visit=[id];let l=0;traced.add(id);
       while(visit.length){
          const q=visit.pop();
          for(const u of boundary.get(q)){
            l+=Math.sqrt(dot(sub(pts[u],pts[q]),sub(pts[u],pts[q])))*.5;
            if(!traced.has(u)){traced.add(u);visit.push(u)}
          }
       }
       lengths.push(+l.toFixed(5))
    }
    islands.push({n,vertices:vtx.size,edges:edges.size,euler:vtx.size-edges.size+n,boundary:lengths,loose})
 }
 return islands
}
for(const [k,[w,...tiers]]of g.entries())for(const [layer,[lo,span,n,ic,enc]]of tiers.entries()){
 const b=Buffer.from(enc,'base64'),pts=[],ids=new Map(),index=[],table=[];
 for(let i=0;i<n;i++){
   const j=15*i,xyz=[0,1,2].map(t=>b.readUInt16LE(j+t*2)),key=xyz.join();
   if(!ids.has(key)){ids.set(key,pts.length);pts.push(xyz.map((x,t)=>Math.fround(lo[t]+span[t]*x/65535)))}
   table.push({...frame(b,j),id:ids.get(key),slot:b[j+14]>>1,uv:[b.readInt16LE(j+6)/512,b.readInt16LE(j+8)/512]})
 }
 let cursor=n*15,last=0;
 for(let j=0;j<ic;j++){
   let v=0,r=0,c;
   do{c=b[cursor++];v|=(c&127)<<r;r+=7}while(c&128);
   last+=(v>>>1)^-(v&1);assert(last>=0&&last<n);index.push(last)
 }
 assert.equal(cursor,b.length);
 let start=0;
 for(const piece of ['Back','Seat']){
   const name=sets[k]+piece+(layer?'_NEAR':'_LOW'),count=report.meshes[name].tri;
   const body=[],edge=[];let minArea=Infinity,minUV=Infinity,maskErrors=0;
   for(let j=0;j<count;j++){
      const a=[0,1,2].map(t=>table[index[start+j*3+t]]),slot=a[0].slot;
      assert(a.every(p=>p.slot===slot));
      const tri=a.map(p=>p.id);body.push(tri);
      if(slot===1)edge.push(tri);
      for(const v of a)if(((v.uv[1]+(slot===1?29:-11))>16)!==(slot===1))maskErrors++;
      const [u,v,t]=tri.map(i=>pts[i]),normal=cross(sub(v,u),sub(t,u));
      assert(a.reduce((r,c)=>r+dot(c.normal,normal),0)>0,name+' folded face');
      minArea=Math.min(minArea,Math.sqrt(dot(normal,normal))*.5e6);
      const [x,y]=sub(a[1].uv,a[0].uv),[z,r]=sub(a[2].uv,a[0].uv);
      const det=x*r-y*z;
      assert(det*(a[0].hand+a[1].hand+a[2].hand)<0,name+' UV parity');
      minUV=Math.min(minUV,Math.abs(det))
   }
   start+=3*count;
   const whole=bands(body,pts),cord=bands(edge,pts);
   const seat=piece==='Seat',expected=seat&&k>1?2:1;
   const valid=whole.length===expected&&whole.every(x=>x.euler===2&&!x.boundary.length)&&cord.length===expected&&
     cord.every(x=>x.euler===(seat?0:1)&&x.boundary.length===(seat?2:1)&&!x.loose)&&minArea>0&&minUV>0&&!maskErrors;
   results[name]={valid,count,minArea,minUV,maskErrors,body:whole.length,cord};
   assert.equal(count,returned.checked[name]);assert.equal(count,report.protected[name].triangles);
   assert.equal(report.protected[name].lost+report.protected[name].materialLost,0);
   assert.equal(report.protected[name].before,report.protected[name].after);
   sceneProof.guardedPositions+=report.protected[name].fixed;
   assert(valid,name+' '+JSON.stringify(results[name]))
 }
 assert.equal(start,ic)
}
assert.equal(Object.keys(results).length,16);
console.log(JSON.stringify({summary:sceneProof,meshes:results},null,1))
