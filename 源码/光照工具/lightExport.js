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
 pushBounds(-158,-30,13,8);
 pushBounds(-164,-18,10,8);
 pushBounds(-118,-36,5,4);
 pushBounds(Ridge.wheel[0],Ridge.wheel[2],16,9,Ridge.wheelSpec.yaw);
 pushBounds(37,36,6,5);
 lights.push([-158.18,5.84,-28.93,7.331,2.515],[-164,6.31,-16.276,7.612,1.792],[-118,4.744,-34.81,5.424,1.487],[-139.4,3.437,-28.99,4.163,1.163]);
 for(let k of [-1,1]){
  lights.push([-50.5,6.62,Ridge.wheel[2]+k*3.16,7.04,2.18],[36.84+2.953*k,5.361,36.194,5.942,1.14],[-158.28+k*6.056,16.685,-35.24,4.872,1.12])
 }
 pushBounds(132,-41,11,13);
 pushBounds(17,54,6,5,-18);
 pushBounds(1,-21,9,4);
 for(const p of lights)if(p[1]<18.5)pushBounds(p[0],p[2],1.,1.);

 // New wards, hotels and the two public waterfronts. The field follows
 // only the occupied floor plates, so its width stays below 4096 texels.
 for(const [x,z,w,d,a=0]of [
   [-59,122.2,13.19,9.23],[-46,-80,20,16],[-37,-108,24,11],[-11,-87,11,10],
   [-267,-211,17,12],[325,-218,17,12],[-241,11,17,12],
   [75,-318,38,28],[75,-451,26,18],[-73,-451,25,19],
   [-101,-318,16,13],[-51,-318,17,12],[-53,-338,12,7],
   [-30,-253,11,10],[-80,-292,7,7],[31,-309,4,14],[94,-258,10,11],
   [355,-578,25,17],[305,-601,13,16],[404,-588,13,16],
   [-255,-308,17,18],[-265,-341,13,13],
   [842,-840,14,14],[818,-805,11,9],[856,-805,11,9],[787,-842,15,11],
   [887,-844,9,8],[582,-644,14,12],[556,-113,17,10]
 ])pushBounds(x,z,w,d,a);
 for(let a of [...Arcade10.lots,...Arcade10.stores]){
   pushBounds(a.x,a.z,a.w*.5+1.2,a.d*.5+.83);
   for(let side of [-1,1]){
      const H=a.levels?7.162:5.787,D=.223*a.d;
      for(let i of [-1,0,1])lights.push([a.x+.286*a.w*i,H,a.z+D*side,8.39,2.121]);
      if(a.levels){
         lights.push([a.x+6.25,4.603,a.z+3.16,6.437,1.441]);
         lights.push([a.x-6.017,4.27,a.z+3.637,6.21,1.626])
      }
   }
 }
 for(const [x,z,top,dx,dz]of [
   [-59,122.2,6.16,7.77,5.901],[-46,-78,7.69,8,5.08],[-.46,-37,7.31,9,4.276],[10.7,-112,5.539,4.722,2.834],
   [-27,-108,5.718,4.67,3.068],[-10.68,-87,5.91,4.38,2.893],[-71,-37,6.492,5.348,4.296],
   [75,-318,6.314,14.235,12.731],[-74,-452,5.02,12.732,7.854],[68,-452,5.468,11.34,7.637],
   [-101,-318,5.644,7.413,6.521],[-51,-318,5.639,8.51,6.002],
   [355,-578,6.447,9.612,6.42],[-255,-308,5.271,9.12,6.45],[842,-840,5.3,6.66,6.32]
 ])for(let i of [-1,0,1])for(let j of [-1,1])lights.push([x+dx*i,top,z+dz*j,7.631,1.891]);
 for(const id of ['G','E1','E2','E3','Q','C1','C2','D']){
   const s=byId[id];
   for(let i of [-1,1])for(let j of [-1,1]){
     let [x,z]=local(s,.235*s.w*i,.241*s.d*j);
     lights.push([x,4.839,z,6.182,1.268],[x,8.789,z,6.41,1.189])
   }
 }
 const region=sites.map(([x,z,w,d,a])=>{
    const s=abs(sin(a*rad)),c=abs(cos(a*rad));
    return [x,z,w*c+d*s+18,w*s+d*c+18]
 });
 const relevant=(x,z,r)=>region.some(([i,j,w,d])=>abs(x-i)<w+r&&abs(z-j)<d+r);


 function addMesh(o){
  if(!o.isMesh||o.isSkinnedMesh||!o.geometry||o.material===matPool||o.material===seaMat||o.material.transparent||
      o.material.isShaderMaterial||o.material.isMeshBasicMaterial||o.material===glass||o.material===leaf||o.material===archipelagoPlants.shrub||o.material===archipelagoPlants.solidLeaf||o.name==='Distance timber'||o.material.name==='Coccoloba and frangipani'||o.name==='Beach grass')return;
  if(o.material===Canopy10.leaf||o.material===Canopy10.bark||o.material===Finish10.lamp||
      o.material.alphaTest>.028||o.name.includes('云瀑山 · 山体分片'))return;
  for(let p=o;p&&p!==scene;p=p.parent)if(/(旅客与住客|游客与住客|贴花|乘员|动态舱|观光车厢|光之雨|浮标|灯光秀|导览浪纹|水上映像|门扇|窗帘|纸帘|开合扇|窗纱)/.test(p.name))return;
  if(!o.castShadow&&o.name!=='Cedar roof courses'&&o.material!==landMat&&o.name!=='Reed roof')return;
  if(o.material.name?.startsWith('Conservatory')||o.name==='Reed roof')return;
  if(o.name?.startsWith('岩岸')&&!o.geometry?.name?.endsWith('L'))return;
  if(o.name.startsWith('林冠暗部')||o.name.includes('雨林内冠')||o.name.includes('重力滑车')||o.name.includes('全景座舱')||o.name.includes('穿林观景舱'))return;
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
   // Millimetric room scale lights need a high-resolution vertical
   // coordinate. Horizontal extents span two kilometres without wrapping.
   const tmp=new Int32Array(p.count*3),rr=new Uint8Array(p.count);
   if(!a.boundingSphere)a.computeBoundingSphere();
   const sphere=new T.Sphere();
   for(let k=0;k<n;k++){
     M.copy(o.matrixWorld);
     if(o.isInstancedMesh){
       if(o.bake)M.multiply(o.bake[k].worldMatrix);
       else {const t=new T.Matrix4();o.getMatrixAt(k,t);M.multiply(t)}
       if(o.instanceColor&&!o.bake)o.getColorAt(k,C);else C.setRGB(.3,.28,.23)
       if(M.elements[13]<-.21||M.elements[13]>22.3)continue;
       if(max(abs(M.elements[0]),abs(M.elements[2]),abs(M.elements[8]),abs(M.elements[10]))<.028)continue
     }
     sphere.copy(a.boundingSphere).applyMatrix4(M);
     if(sphere.center.y-sphere.radius>22.65||sphere.center.y+sphere.radius<.26||
        !relevant(sphere.center.x,sphere.center.z,sphere.radius))continue;
     if(o.material?.color&&!o.isInstancedMesh)C.copy(o.material.color);
     const rgb=a.getAttribute('color');
     for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(M);
      tmp[3*i]=Math.round(v.x*32);tmp[3*i+1]=Math.round(v.y*128);tmp[3*i+2]=Math.round(v.z*32);
      if(rgb)C.fromBufferAttribute(rgb,i);
      rr[i]=clamp(Math.round((C.r*.41+C.g*.45+C.b*.14)*212),28,173)
     }
     for(let i=0;i<h;i+=3){
      let u=ix?ix[i]:i,w=ix?ix[i+1]:i+1,z=ix?ix[i+2]:i+2;
      if(min(tmp[u*3+1],tmp[w*3+1],tmp[z*3+1])>2880||max(tmp[u*3+1],tmp[w*3+1],tmp[z*3+1])<35)continue;
      const X=tmp[u*3],Z=tmp[u*3+2];
      if(abs(X)>32766||abs(Z)>32766||abs(tmp[w*3])>32766||abs(tmp[w*3+2])>32766||
         abs(tmp[z*3])>32766||abs(tmp[z*3+2])>32766)continue;
      if(sphere.radius>61){
        const d=max(abs(tmp[w*3]-X),abs(tmp[z*3]-X),abs(tmp[w*3+2]-Z),abs(tmp[z*3+2]-Z));
        if(!relevant(X/32,Z/32,d/32))continue
      }
      if(attr){
       let m=attr.getZ(u);
       if(m===3||m===5||m===8||m===13||m===14||m===19)continue
      }
      let j=10*count;
      for(let l of [u,w,z]){
       rows[j++]=tmp[l*3];rows[j++]=clamp(tmp[l*3+1],-32767,32767);rows[j++]=tmp[l*3+2];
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
