(()=>{
 // Read-only QA probe. Run after mapLoad, in the same lexical scope as
 // the gallery and districts checks. No world state or saved data is touched.
 const out={checks:0,failures:[],atlases:{},leaves:[],rooms:[],night:0,materials:[]}
 const check=(condition,...context)=>{
    out.checks++
    if(!condition&&out.failures.length<24)out.failures.push(context)
 }
 const seen=new Set(),names=['figleaves','palmleaves']
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
 for(const key of names){
   const texture=flowers.paint[key],im=texture?.image
   check(!!im,key,'missing atlas')
   if(!im)continue
   const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height
   canvas.width=w;canvas.height=h
   ctx.drawImage(im,0,0)
   const rgb=ctx.getImageData(0,0,w,h).data
   let clear=0,visible=0,black=0,margin=0
   for(let i=0;i<rgb.length;i+=4){
    const a=rgb[i+3]
    if(a<108){
      if(!a)clear++
      else margin++
    }else{
      visible++
      if(Math.max(rgb[i],rgb[i+1],rgb[i+2])<41)black++
    }
   }
   const fraction=visible/(w*h)
   out.atlases[key]={w,h,visible,black,clear,margin}
   check(w===1024&&h===1024,key,'size')
   check(fraction>.5&&fraction<.72,key,'visible coverage',fraction)
   check(clear>30000&&margin>30000,key,'missing transparent material or padded margin',clear,margin)
   check(black===0,key,'black visible pixels',black)
 }
 canvas.width=canvas.height=1
 const geometry=(g,name,room=false)=>{
   const p=g?.attributes?.position,n=g?.attributes?.normal,uv=g?.attributes?.uv
   check(!!n&&!!uv&&uv.count===p?.count&&p.count===n.count,name,'missing attribute')
   if(!n||!uv)return
   let minLength=1,maxLength=1,invalid=0,mid=0
   for(let i=0;i<p.count;i++){
     const a=Math.hypot(n.getX(i),n.getY(i),n.getZ(i)),s=uv.getX(i),t=uv.getY(i)
     if(!Number.isFinite(a+s+t)||s<0||s>1||t<0||t>1)invalid++
     if(Math.abs(t-.5)<.002&&s>.03&&s<.97)mid++
     minLength=Math.min(minLength,a);maxLength=Math.max(maxLength,a)
   }
   check(invalid===0&&minLength>.96&&maxLength<1.04,name,'normals or UVs',invalid,minLength,maxLength)
   if(room)check(mid>0,name,'no shaped ridge in large pots')
   return {name,vertices:p.count,triangles:(g.index||p).count/3,invalid,mid,minLength:+minLength.toFixed(4)}
 }
 for(const [i,g] of archipelagoPlants.shrubs.entries()){
   const info=geometry(g,'shrub '+i)
   out.leaves.push(info)
   if(!info)continue
   const leaves=[12,0,10,11,0,0][i]
   if(leaves)check(!g.index&&info.vertices>=leaves*180,'strip ordering',i)
 }
 check(out.leaves.length===6,'shrub styles')
 scene.traverse(o=>{
   if(!o.isMesh||!o.material)return
   const m=o.material
   if(o.name!=='园庭 · 植叶'&&!o.name?.includes('汐光集 · 芳草台')&&!m.name?.startsWith('Conservatory '))return
   const key=m.customProgramCacheKey?.()||''
   if(o.name==='园庭 · 植叶'){
     out.rooms.push(geometry(o.geometry,o.name,true))
     check(!o.isInstancedMesh&&key.includes('lamina103'),o.name,'wrong material')
   }
   if(o.name?.includes('汐光集 · 芳草台')){
     out.night++
     check(key.includes('lamina103')&&key.includes('market-globe'),o.name,'lamp hook')
   }
   if(!seen.has(m)&&names.some(k=>m.name==='Conservatory '+k)){
     seen.add(m)
     out.materials.push(m.name)
     check(m.alphaTest>.32&&m.alphaTest<.5&&m.side===T.DoubleSide,m.name,'mask and back face')
     check(m.normalMap&&m.map&&key.includes('garden-tissue103'),m.name,'shader')
   }
 })
 check(out.materials.length>=2,'missing nursery batches')
 check(out.night>=1&&out.rooms.length>=2,'missing public plants',out.night,out.rooms.length)
 return out
})()
