// World-space triangles for the offline diffuse transfer field. Omit moving objects.
window.exportSurfaces=async function(){
 scene.updateMatrixWorld(true);
 const pack=[],lights=recorded.accents.slice(),sites=[];
 function pushBounds(x,z,a,b,angle=0){sites.push([x,z,a,b,angle])}
 for(const x of data.sites)if(x.id!=='M'){
   let rear=x.d*.5+3,front=x.pools.length?frontEdge(x)+1:x.d*.5+3;
   let [cx,cz]=local(x,0,.5*(front-rear));pushBounds(cx,cz,.5*x.w+3,.5*(front+rear),x.rotation)
 }
 pushBounds(-143,-39,16,14);
 pushBounds(132,-41,11,13);
 pushBounds(17,54,6,5,-18);
 pushBounds(1,-21,9,4);
 for(const p of lights)if(p[1]<18.5)pushBounds(p[0],p[2],1.,1.);
 function addMesh(o){
  if(!o.isMesh||o.isSkinnedMesh||!o.geometry||o.material===matPool||o.material===seaMat||o.material.transparent||
      o.material.isShaderMaterial||o.material.isMeshBasicMaterial||o.material===glass||o.material===leaf||o.material===archipelagoPlants.shrub||o.material===archipelagoPlants.solidLeaf||o.name==='Distance timber'||o.material.name==='Coccoloba and frangipani'||o.name==='Beach grass')return;
  if(!o.castShadow&&o.name!=='Cedar roof courses'&&o.material!==landMat&&o.name!=='Reed roof')return;
  if(o.material.name?.startsWith('Conservatory')||o.name==='Reed roof')return;
  if(o.name?.startsWith('岩岸')&&!o.geometry?.name?.endsWith('L'))return;
  const a=o.geometry===joinery.beamGeometry?boxG:o.geometry;
  const p=a.getAttribute('position');
  if(!p||p.count===0)return;
  const attr=a.getAttribute('finishUV');
  let i=o.bake?.length??o.count??1;
  pack.push([o,a,p,attr,i])
 }
 scene.traverse(addMesh);
 let rows=new Int16Array(10*21900),count=0,total=0;
 function out(){
   const arr=new Uint8Array(rows.buffer,0,20*count);let s='';
   for(let k=0;k<arr.length;k+=28672)s+=String.fromCharCode(...arr.subarray(k,k+28672));
   count=0;return window.sendSurface(btoa(s))
 }
 const v=new V(),M=new T.Matrix4(),C=new T.Color();
 for(let [o,a,p,attr,n] of pack){
   let ix=a.index?.array,h=ix?.length??p.count;
   const tmp=new Int16Array(p.count*3),rr=new Uint8Array(p.count);
   for(let k=0;k<n;k++){
     M.copy(o.matrixWorld);
     if(o.isInstancedMesh){
       if(o.bake)M.multiply(o.bake[k].worldMatrix);
       else {const t=new T.Matrix4();o.getMatrixAt(k,t);M.multiply(t)}
       if(o.instanceColor&&!o.bake)o.getColorAt(k,C);else C.setRGB(.3,.28,.23)
       if(M.elements[13]<-.21||M.elements[13]>22.3)continue;
       if(max(abs(M.elements[0]),abs(M.elements[2]),abs(M.elements[8]),abs(M.elements[10]))<.028)continue
     }
     const rgb=a.getAttribute('color');
     for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(M);
      tmp[3*i]=Math.round(v.x*128);tmp[3*i+1]=Math.round(v.y*128);tmp[3*i+2]=Math.round(v.z*128);
      if(rgb)C.fromBufferAttribute(rgb,i);
      rr[i]=clamp(Math.round((C.r*.41+C.g*.45+C.b*.14)*212),28,173)
     }
     for(let i=0;i<h;i+=3){
      let u=ix?ix[i]:i,w=ix?ix[i+1]:i+1,z=ix?ix[i+2]:i+2;
      if(attr){
       let m=attr.getZ(u);
       if(m===3||m===5||m===8||m===13||m===14||m===19)continue
      }
      let j=10*count;
      for(let l of [u,w,z]){
       rows[j++]=tmp[l*3];rows[j++]=tmp[l*3+1];rows[j++]=tmp[l*3+2];
      }
      rows[j]=rr[u]+(attr?.getZ(u)===4?256:0);
      total++;count++;
      if(count===21900)await out()
     }
   }
 }
 if(count)await out();
 return {sites,lights,total}
}
