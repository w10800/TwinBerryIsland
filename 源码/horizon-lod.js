// A coarse version is derived once from each stone's own silhouette, UVs and
// shading normals. Geometry used for contact tests is never simplified.
const horizonLOD9=(()=>{
 const atlas=new WeakMap(),foliage=new WeakMap();
 function stone(source){
   if(atlas.has(source))return atlas.get(source);
   source.computeBoundingBox();
   const size=source.boundingBox.getSize(new V()),origin=source.boundingBox.min;
   const {position:p,normal:n,uv:t}=source.attributes;
   if(!source.index||source.index.count<768)return source;
   const scale=9.99/max(size.x,size.y,size.z),cells=new Map(),index=[],points=[],normal=[],uv=[],remap=[];
   for(let i=0;i<p.count;i++){
     let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
     const u=(x-origin.x)*scale|0,v=(y-origin.y)*scale|0,w=(z-origin.z)*scale|0;
     let id=u+16*v+256*w,b=cells.get(id);
     if(!b){
       b={i:points.length/3,count:0};cells.set(id,b);
       points.push(0,0,0);normal.push(0,0,0);uv.push(t.getX(i),t.getY(i))
     }
     let j=b.i*3;remap[i]=b.i;
     points[j]+=x;points[j+1]+=y;points[j+2]+=z;b.count++;
     normal[j]+=n.getX(i);normal[j+1]+=n.getY(i);normal[j+2]+=n.getZ(i)
   }
   for(const b of cells.values()){
     let j=b.i*3,m=1/max(.0001,hypot(normal[j],normal[j+1],normal[j+2]));
     for(let k=0;k<3;k++){points[j+k]/=b.count;normal[j+k]*=m}
   }
   const raw=source.index.array;
   for(let k=0;k<raw.length;k+=3){
     const a=remap[raw[k]],b=remap[raw[k+1]],c=remap[raw[k+2]];
     if(a!==b&&b!==c&&c!==a)index.push(a,b,c)
   }
   if(index.length<48||index.length>=raw.length*.88){atlas.set(source,source);return source}
   const g=new T.BufferGeometry();g.name='海岬远岩 · '+source.name;
   g.setIndex(index);
   for(const [name,array,count] of [['position',points,3],['normal',normal,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,count));
   g.computeBoundingSphere();atlas.set(source,g);return g
 }
 function canopy(source){
   if(foliage.has(source))return foliage.get(source);
   const g=new T.BufferGeometry();g.name='远枝 · '+source.name;
   // Keep a third of the branch sprays, preserving crown boundaries.
   const selected=[],p=source.attributes.position;
   for(let k=0;k<p.count;k+=18)for(let n=0;n<6;n++)if(k+n<p.count)selected.push(k+n);
   for(const [name,a] of Object.entries(source.attributes)){
     let b=new Float32Array(a.itemSize*selected.length);
     for(let i=0;i<selected.length;i++)for(let j=0;j<a.itemSize;j++)b[i*a.itemSize+j]=a.array[selected[i]*a.itemSize+j];
     g.setAttribute(name,new T.BufferAttribute(b,a.itemSize))
   }
   g.computeBoundingSphere();foliage.set(source,g);return g
 }
 return {stone,canopy}
})();
