// Remote lobbies in a second, local coordinate system. Each site has a
// 320 m cell, including the opposite tower and link when present. Volumes
// occupy only a few floor plates of that cell. Geometry outside the volume
// is retained for the extra ray travel, but never shared across addresses.
window.exportSurfaces=async function(){
 const {abs,min,max,round,floor,ceil,sqrt}=Math,sites=[],anchors=[],lights=[];
 const pieces=CitySquares10.all.filter(s=>['podium','inn','twin'].includes(s.type));
 const blockSize=320;
 if(!pieces.length||pieces.length>36)throw Error('复核建筑位置');
 let rows=new Int16Array(10*19600),count=0,total=0;
 async function flush(){
   const bytes=new Uint8Array(rows.buffer,0,20*count);
   let data='';
   for(let i=0;i<bytes.length;i+=28672)data+=String.fromCharCode(...bytes.subarray(i,i+28672));
   count=0;await window.sendSurface(btoa(data))
 }
 const point=new V(),colour=new T.Color(),a=new V(),b=new V(),c=new V();
 for(const [index,s] of pieces.entries()){
   const X=(index%6)*blockSize-800,Z=floor(index/6)*blockSize-800;
   const {x,y,z,type,id}=s,wing=type==='twin'&&s.q.eastCourt;
   const depth=type==='twin'?20:40,dx=type==='inn'?26.9:27.3,dz=19.51;
   const ox=x-X,oy=y-1.61,oz=z-Z;
   const add=(u,w)=>sites.push([X+u,Z,w,dz,0,depth]);
   add(0,dx);
   if(wing)add(84,24);
   anchors.push([id,x,y,z,X,Z,wing?84:0]);
   const meshes=[],sources=new Map();
   const lamp=(a,b,c)=>{
      const lx=(a.x+b.x+c.x)/3,ly=(a.y+b.y+c.y)/3,lz=(a.z+b.z+c.z)/3;
      if(ly<2.8||ly>21.8)return;
      const area=b.sub(a).cross(c.sub(a)).length()*.5;
      if(area<.0001||area>1.39)return;
      const key=[round(lx/1.68),round(ly/.87),round(lz/1.68)].join('/');
      let p=sources.get(key);
      if(!p)sources.set(key,p={x:0,y:0,z:0,total:0});
      p.x+=lx*area;p.y+=ly*area;p.z+=lz*area;p.total+=area
   };
   // The offline exporter reads physical meshes without moving a camera.
   const unpin=typeof Forms10==='undefined'?null:Forms10.pin(s.close);
   try{
   for(const src of [s.main,s.close]){
      src.updateWorldMatrix(true,true);
      src.traverse(o=>{
        if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.material.transparent||o.material.alphaTest>.028||
           o.material.isShaderMaterial||!o.geometry.attributes.position)return;
        if(o.material.isMeshBasicMaterial&&o.material!==R8.luminous)return;
        meshes.push(o)
      })
   }
   let triangles=0;
   for(const o of meshes){
      const geo=o.geometry,idx=geo.index?.array,v=geo.attributes.position,rgb=geo.attributes.color;
      const tmp=new Float32Array(v.count*3),albedo=new Uint8Array(v.count),n=idx?idx.length:v.count;
      for(let i=0;i<v.count;i++){
         point.fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld);
         tmp[3*i]=point.x-ox;tmp[3*i+1]=point.y-oy;tmp[3*i+2]=point.z-oz;
         if(rgb)colour.fromBufferAttribute(rgb,i);else colour.copy(o.material.color);
         albedo[i]=clamp(round(210*(colour.r*.41+colour.g*.45+colour.b*.14)),29,180)
      }
      for(let i=0;i<n;i+=3){
         const j=idx?idx[i]:i,u=j*3,v=(idx?idx[i+1]:i+1)*3,w=(idx?idx[i+2]:i+2)*3;
         if(min(tmp[u+1],tmp[v+1],tmp[w+1])>22.4||max(tmp[u+1],tmp[v+1],tmp[w+1])<.36)continue;
         if(abs(tmp[u]-X-42)>125||abs(tmp[u+2]-Z)>67)continue;
         if(o.material===R8.luminous){lamp(a.fromArray(tmp,u),b.fromArray(tmp,v),c.fromArray(tmp,w));continue}
         let m=10*count;
         for(let t of [u,v,w]){
            rows[m++]=round(tmp[t]*32);rows[m++]=clamp(round(tmp[t+1]*128),-32767,32767);rows[m++]=round(tmp[t+2]*32)
         }
         rows[m]=albedo[j];total++;count++;triangles++;
         if(count===19600)await flush()
      }
   }
   if(triangles<700)throw Error('缺少公共区几何 '+id+' '+triangles);
   }finally{unpin?.()}
   // Integrate nearby emissive strips and pendants by surface area. A
   // chandelier represented by many faces emits as one area light.
   for(let p of sources.values()){
      const a=p.total;
      if(a<.0035)continue;
      const power=min(1.32,2.37*sqrt(a));
      lights.push([p.x/a,p.y/a-.126,p.z/a,3.07+power*2.03,power])
   }
 }
 if(count)await flush();
 return {sites,lights,total,anchors}
};
