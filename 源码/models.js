// Read little-endian mesh buffers directly from the offline package.
// Positions and UVs use 16 bits per axis. Normals are octahedrally encoded.
function islandBytes(encoded){
 const bin=atob(encoded),a=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
 return a.buffer
}
function modelMap(name,data,linear=false,flip=false,repeat=false){
 const m=new T.Texture(),photo=new Image();
 if(!linear)m.colorSpace=T.SRGBColorSpace;
 m.name=name;m.flipY=flip;m.anisotropy=min(4,ren.capabilities.getMaxAnisotropy());
 if(repeat)m.wrapS=m.wrapT=T.RepeatWrapping;
 mapLoad.push(new Promise(done=>{
   photo.onload=()=>{m.image=photo;m.needsUpdate=true;done()};
   photo.onerror=()=>{console.warn('图像解码失败',name);done()};
   photo.src='data:image/webp;base64,'+data
 }));
 return m
}
function decodeModels(data){
 const geo={},paint={};
 for(let [key,encoded] of Object.entries(data.surfaces)){
   paint[key]=modelMap(key,encoded,/[NA]$/.test(key),false,/^(crag|grit)/.test(key))
 }
 for(let [key,[origin,span,raw,tri]] of Object.entries(data.meshes)){
   const array=new Uint16Array(islandBytes(raw)),n=array.length/6;
   const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);
   for(let i=0;i<n;i++){
    let l=i*6;
    for(let j=0;j<3;j++)pos[3*i+j]=origin[j]+span[j]*array[l+j]/65535;
    for(let j=0;j<2;j++)uv[2*i+j]=array[l+j+3]*1.125/65535-.0625;
    let u=(array[l+5]&255)/127.5-1,v=(array[l+5]>>8)/127.5-1,w=1-abs(u)-abs(v);
    if(w<0)[u,v]=[(1-abs(v))*Math.sign(u),(1-abs(u))*Math.sign(v)];
    let m=1/sqrt(u*u+v*v+w*w);
    nor[i*3]=u*m;nor[i*3+1]=v*m;nor[i*3+2]=w*m
   }
   const a=new T.BufferGeometry();a.name=key;
   a.setAttribute('position',new T.BufferAttribute(pos,3));a.setAttribute('normal',new T.BufferAttribute(nor,3));
   a.setAttribute('uv',new T.BufferAttribute(uv,2));a.setIndex(new T.BufferAttribute(new Uint16Array(islandBytes(tri)),1));a.computeBoundingSphere();
   geo[key]=a
 }
 delete data.surfaces;delete data.meshes;
 return {geo,paint,...data}
}
// Compact visible instances into batches shared by all three cameras. Distance falls
// back to a less dense version of the same mesh, retaining the UVs and silhouette.
function landscapeGroup(label,horizon=825){
 const batches=new Map();
 function add(g,m,worldMatrix,tint=0xffffff,start=0,end=1e5,casts=true,anchor=null){
  const key=g.uuid+m.uuid+(casts?'s':'n');
  let b=batches.get(key);
  if(!b)batches.set(key,b={g,m,casts,entries:[]});
  const p=anchor||new V().setFromMatrixPosition(worldMatrix);
  if(!g.boundingSphere)g.computeBoundingSphere();
  const radius=(g.boundingSphere.radius+g.boundingSphere.center.length())*worldMatrix.getMaxScaleOnAxis()+2.478;
  b.entries.push({worldMatrix,tint:color(tint),x:p.x,y:p.y,z:p.z,start,end,radius})
 }
 function flushBatches(){
  if(!batches.size)return;
  const patches=[];
  for(const {g,m,entries,casts} of batches.values()){
   const o=new T.InstancedMesh(g,m,entries.length);
   o.name=label+' · '+g.name;
   o.castShadow=casts;o.receiveShadow=true;o.frustumCulled=true;
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);
   o.setColorAt(0,entries[0].tint);o.instanceColor.setUsage(T.DynamicDrawUsage);
   o.count=0;o.visible=false;scene.add(o);patches.push([o,entries,packScene9.selected(o)]);
  }
  let prev=new V(1e6,1e6,0),prevQ=-1;const sight=packScene9.horizon();
  detailCallbacks.push((camera,q,always)=>{
   let eye=camera.position;
   if(!sight.moved(camera,always)&&prevQ===q&&prev.distanceToSquared(eye)<2.5)return;
   prev.copy(eye);prevQ=q;

   let f=q===2?1:q===1?.78:.53;
   for(let [o,list,visible] of patches){
    let n=0;
    for(let i=0;i<list.length;i++){
     const entry=list[i];
     let d2=((eye.x-entry.x)**2+(eye.z-entry.z)**2+(eye.y-entry.y)**2)/(f*f);
     if(d2<entry.start*entry.start||d2>horizon*horizon||d2>=entry.end*entry.end)continue;
     if(sight.outside(entry.x-eye.x,entry.z-eye.z,entry.radius,o.castShadow))continue;
     if(visible.set(n,i)){o.setMatrixAt(n,entry.worldMatrix);o.setColorAt(n,entry.tint)}
     n++
    }
    visible.flush(n)
   }
  });
  batches.clear()
 }
 return {add,finish:flushBatches}
}
