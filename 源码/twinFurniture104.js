// Blender Z-up source is transformed to Y-up at export, one game unit per metre.
// Preserve split corner normals, authored UV scale and real-world stitch size.
const TwinFurniture104=(()=>{
 const [palette,sources]=TwinAssets104,geometries=new Map(),materials=new Map();
 const color=palette.map(v=>new T.Color(v));
 function geometry(key,tier){
    const id=key+tier;
    if(geometries.has(id))return geometries.get(id);
    const [n,m,str]=sources[key][tier],b=atob(str),buf=new Uint8Array(b.length);
    for(let i=0;i<b.length;i++)buf[i]=b.charCodeAt(i);
    const r=new DataView(buf.buffer),g=new T.BufferGeometry(),xyz=new Float32Array(n*3),norm=new Int8Array(n*3);
    const uv=new Float32Array(n*2),tint=new Float32Array(n*3),finish=new Uint8Array(n*3);
    for(let i=0;i<n;i++){
       const k=i*14,j=i*3,id=r.getUint8(k+13);
       for(let a=0;a<3;a++){xyz[j+a]=r.getInt16(k+a*2,true)/10000;norm[j+a]=r.getInt8(k+6+a)}
       uv[i*2]=r.getInt16(k+9,true)/4096;uv[i*2+1]=r.getInt16(k+11,true)/4096;
       color[id].toArray(tint,j);
       const metal=id===3||id===10;
       finish[j]=metal?61:id===7||id===8?74:176;finish[j+1]=metal?185:5;
       finish[j+2]=id<2?255:[5,6,9,15].includes(id)?128:0
    }
    for(const [name,a,s,normed] of [['position',xyz,3],['normal',norm,3,true],['color',tint,3],['uv',uv,2],['cast104',finish,3,true]])
       g.setAttribute(name,new T.BufferAttribute(a,s,!!normed));
    g.setIndex(new T.BufferAttribute(new Uint16Array(buf.buffer,n*14,m),1));g.computeBoundingBox();g.computeBoundingSphere();
    g.name='云庭 · '+key+' '+tier;geometries.set(id,g);return g
 }
 function material(tier){
   if(materials.has(tier))return materials.get(tier);
   const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,side:T.DoubleSide});
   m.name='云庭 · 木蜡与呢绒 '+tier;
   m.customProgramCacheKey=()=>'TWIN_finish_104_'+tier;
   m.onBeforeCompile=s=>{
      s.vertexShader='attribute vec3 cast104; varying vec3 vCast104; varying vec2 cut104;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCast104=cast104; cut104=uv;');
      s.fragmentShader='varying vec3 vCast104; varying vec2 cut104;\n'+s.fragmentShader
       .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vCast104.y;')
       .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=vCast104.x;
        ${tier?`float fiber104=sin(190.*cut104.y+4.*sin(18.*cut104.x+15.*cut104.y))*0.08;
        float cross104=sin(460.*cut104.x)*cos(460.*cut104.y)*0.088;
        float nap104=(vCast104.z>.7?fiber104:vCast104.z>.1?cross104:0.)*(1.-smoothstep(.002,.018,length(fwidth(cut104))));
        diffuseColor.rgb*=1.+nap104;
        roughnessFactor+=nap104*.5;`:''}`)
   };
   materials.set(tier,m);return m
 }
 function assemble(group,models,tier){
   const buckets=new Map();
   for(const [key,x,y,z,a=0,w=1,h=w,d=w] of models){
     if(!buckets.has(key))buckets.set(key,[]);
     buckets.get(key).push(new T.Matrix4().makeRotationY(a).scale(new V(w,h,d)).setPosition(x,y,z))
   }
   for(const [key,row] of buckets){
      const o=new T.InstancedMesh(geometry(key,['dish','pastry','spandrel'].includes(key)&&row.length>1?0:tier),material(tier),row.length);
      o.name='云庭 · '+key;o.receiveShadow=true;o.userData.kit104=true;
      row.forEach((mat,i)=>o.setMatrixAt(i,mat));o.computeBoundingSphere();group.add(o)
   }
 }
 return {assemble,geometry,material}
})();
