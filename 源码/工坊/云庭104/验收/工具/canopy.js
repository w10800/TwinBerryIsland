{
// Inspect emitted vertex buffers in the selected floor's own table frame.
const forest=A.find('cityfalls_twin-A-8');
cam.position.set(forest.x,forest.y+1.61,forest.z+3.816);
A.update(cam,2);
const grove=forest.live.node.getObjectByName('窗前 · 山林样地');
const oakPoints=[],plainPoints=[];let empty=0,faces=0;
for(const mesh of grove.children){
 const g=mesh.geometry,P=g.attributes.position;
 if(mesh.material===R8.oak||mesh.material===R8.plain){
    const out=mesh.material===R8.oak?oakPoints:plainPoints;
    for(let k=0;k<P.count;k++)out.push(new V().fromBufferAttribute(P,k))
 }
 if(mesh.material!==R8.plain)continue;
 const I=g.index.array,q=i=>new V().fromBufferAttribute(P,I[i]);
 for(let j=0;j<I.length;j+=3){
   const a=q(j),b=q(j+1),c=q(j+2);
   if(b.sub(a).cross(c.sub(a)).lengthSq()<1e-17)empty++;
   faces++
 }
}
const roots=forest.live.trees104.map(({tip,canopyBottom},i)=>{
 const j=i-3,x=j*.332,z=.046*cos(j*1.16),cx=x+.026*sin(j*2),cz=z-.021;
 const low=oakPoints.filter(o=>abs(hypot(o.x-x,o.z-z)-.021)<.001&&abs(o.y-.785)<.00181);
 const top=oakPoints.filter(o=>abs(hypot(o.x-cx,o.z-cz)-.021)<.001&&abs(o.y-tip)<.00181);
 const crown=plainPoints.filter(o=>hypot(o.x-cx,o.z-cz)<.131&&o.y>tip+.06);
 return {x,rootVertices:low.length,upperVertices:top.length,leafVerticesAbove:crown.length,root:min(...low.map(p=>p.y)),tip,maxClearanceFromTable:max(...low.map(p=>p.y))-.787}
});
const pass=empty===0&&roots.length===7&&roots.every(r=>r.rootVertices>=9&&r.upperVertices>=9&&r.leafVerticesAbove>0&&r.maxClearanceFromTable<0);
write('forest',{pass,roots,empty,faces});console.log('forest',pass,empty,faces);
if(!pass)throw Error('Invalid tree support')
}
