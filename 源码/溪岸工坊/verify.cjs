'use strict'
// Independent local CPU regression. This does not create a canvas or a GL context.
const {field,T,stage,read}=require('./field.cjs')
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict')
const before=field(true),after=field(),{entries,F,scene,supportAt}=after
const models=require('./清单.json').groups,poses=require('./poses.json'),V=T.Vector3
const report={checks:0,unchanged:[],drift:0,oldTufts:0,parts:0,pebbles:0,blades:0,rooted:0,
   minRockBuried:1,minRockExposed:1,peak:0,maxFootError:-1,minLane:1e5,minPath:1e5,minCourt:1e5,
   minDriftCentre:1e5,maxSunkY:-1,shadeBytes:0,poses:{}}
function test(ok,...args){report.checks++;a.ok(ok,JSON.stringify(args))}
for(let key of ['run','posW','idx','depths','routes','stones','woods','flowers','input','sink']){
 a.deepEqual(before.F[key],F[key],key);report.unchanged.push(key)
}
a.deepEqual(before.captured,after.captured,'survey and gravel')
for(const key of ['position','ripple','color','normal'])a.deepEqual(before.F.waterGeo.attributes[key].array,F.waterGeo.attributes[key].array,key)
const previous=entries.filter(e=>!e.g.name.startsWith('泥汀 · '))
test(previous.length===before.entries.length,'previous instance count')
for(let i=0;i<previous.length;i++){
 const A=previous[i],B=before.entries[i]
 test(A.t.equals(B.t)&&A.start===B.start&&A.end===B.end&&A.g.name===B.g.name,'previous placement',i)
 if(!A.start&&A.g.name.startsWith('芦岸'))report.oldTufts++
}
const batches=new Map()
for(let e of entries){
 if(!/^(泥汀 · |芦岸 )/.test(e.g.name))continue
 if(!batches.has(e.g))batches.set(e.g,[])
 batches.get(e.g).push(e)
}
for(const [g,list] of batches){
 const o=new T.InstancedMesh(g,list[0].m,list.length)
 for(let j=0;j<list.length;j++){o.setMatrixAt(j,list[j].t);o.setColorAt(j,list[j].c)}
 o.name=g.name;o.castShadow=false;o.receiveShadow=true;o.count=0;o.visible=false;scene.add(o)
}
for(const check of ['checkReeds103','checkBank103']){
 const run=new Function('T','V','scene','PocketVale10','return '+read('检查工具/'+check+'.js',check==='checkBank103'?stage:undefined))
 const out=run(T,V,scene,F)
 test(!out.failed.length,check,out.failed);report[check]=out
}
const list=entries.filter(e=>e.g.name.startsWith('泥汀 · '))
const shore=scene.getObjectByName('花溪 · 退水线')
for(const [m,anchors] of [
   [F.riverMat,['brim103(litB','bank103=bankMetres','marginClay']],
   [shore.material,['brim103(outgoingLight','siltCoord','material.specularShininess+=wetM']],
   [list[0].m,['instanceMatrix','siltData=vec4(uv','roughnessFactor=clamp(']]]){
   const sh={...T.ShaderLib[m.isMeshStandardMaterial?'standard':'phong'],uniforms:{}}
   m.onBeforeCompile(sh)
   for(const s of anchors)test((sh.vertexShader+'\n'+sh.fragmentShader).includes(s),m.name,s)
   if(sh.uniforms.siltContact){
     const tex=sh.uniforms.siltContact.value,bytes=tex.image.data,peaks=[0,0,0,0]
     report.shadeBytes=bytes.byteLength
     for(let i=0;i<bytes.length;i++)peaks[i%4]=Math.max(peaks[i%4],bytes[i])
     test(tex.colorSpace===T.NoColorSpace&&peaks.every(v=>v>105)&&bytes.byteLength===262144,'contact channels',peaks)
   }
}
function distance(ax,az,bx,bz,x,z){
 const vx=bx-ax,vz=bz-az;
 const u=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/Math.max(.000001,vx*vx+vz*vz)))
 return Math.hypot(x-ax-vx*u,z-az-vz*u)
}
const disks=[],vec=new V()
for(const e of list){
 const g=e.g,p=g.attributes.position,model=models.find(v=>g.name.endsWith(v.name))
 const m=e.t.elements,[x,y,z]=m.slice(12,15),r=model.reach*e.t.getMaxScaleOnAxis()
 test(e.t.determinant()>0&&!e.casts&&!e.start&&e.end===14.8,g.name,'instance contract')
 test(!F.near(x,z,r+.386,'path')&&!F.near(x,z,r+.386,'court'),g.name,'walkway or deck',x,z)
 if(g.name.includes('根')||g.name.includes('须')){
    test(previous.some(o=>o.g.name.startsWith('芦岸 ')&&!o.start&&Math.hypot(x-o.t.elements[12],z-o.t.elements[14])<1.e-7),'unrooted',x,z)
    report.rooted++
 }
 for(const route of F.routes)for(let j=1;j<route.pts.length;j++){
    const a=route.pts[j-1],b=route.pts[j]
    report.minPath=Math.min(report.minPath,distance(a.x,a.z,b.x,b.z,x,z)-r-route.w*.5)
 }
 for(let j=1;j<F.run.length;j++){
    const a=F.run[j-1],b=F.run[j]
    if(b.l<F.input.l||a.l>F.sink)continue
    report.minLane=Math.min(report.minLane,distance(a.x,a.z,b.x,b.z,x,z)-r-.651*Math.max(a.w,b.w))
 }
 for(let j=0;j<p.count;j++){
    vec.fromBufferAttribute(p,j);vec.y=0;vec.applyMatrix4(e.t)
    report.maxFootError=Math.max(report.maxFootError,vec.y-supportAt(vec.x,vec.z,y+.19))
    vec.fromBufferAttribute(p,j);vec.y-=.082;vec.applyMatrix4(e.t)
    report.maxSunkY=Math.max(report.maxSunkY,vec.y-supportAt(vec.x,vec.z,y+.19))
 }
 let j=0
 for(const [part,n] of model.parts){
    let lo=Infinity,hi=-Infinity
    for(let k=0;k<n*3;k++,j++){
       vec.fromBufferAttribute(p,g.index.getX(j)).applyMatrix4(e.t)
       const d=vec.y-supportAt(vec.x,vec.z,y+.19)
       lo=Math.min(lo,d);hi=Math.max(hi,d)
    }
    report.parts++
    if(part.includes('皱叶'))report.blades++
    if(part.includes('滩砾')){
       report.pebbles++
       report.minRockBuried=Math.min(report.minRockBuried,-lo)
       report.minRockExposed=Math.min(report.minRockExposed,hi)
       test(lo<-.007&&hi>.003,g.name,part,lo,hi)
    }
    test(lo<=0&&hi>.0001,g.name,part,x,z,lo,hi)
    report.peak=Math.max(report.peak,hi)
 }
 test(j===g.index.count,g.name,'inventoried triangles')
 disks.push({x,y,z,r,faces:g.index.count/3})
}
test(report.maxFootError<=0,'footprint',report.maxFootError)
test(report.maxSunkY<0,'distance fade',report.maxSunkY)
test(report.minLane>.47&&report.minPath>.38,'clearance',report.minLane,report.minPath)
for(let d=F.input.l;d<=F.sink;d+=.1){
 const q=F.at(F.run,d)
 for(const k of [-.651,0,.651]){
    const [x,y,z]=F.edge(q,k*q.w)
    for(const v of disks){
       if(Math.abs(v.x-x)>3||Math.abs(v.z-z)>3)continue
       report.minDriftCentre=Math.min(report.minDriftCentre,Math.hypot(x-v.x,z-v.z)-v.r)
    }
    report.drift++
 }
}
test(report.minDriftCentre>.495,'drift sweep')
for(const [id,shot] of Object.entries(poses)){
 const [x,y,z]=shot.camAt,groups=report.poses[id]={}
 for(const scale of [.53,.78,1]){
    let n=0,tri=0
    for(const v of disks)if(Math.hypot(x-v.x,z-v.z,y-v.y)<14.8*scale){
       n++;tri+=v.faces
    }
    groups[scale]={n,tri}
 }
}
test(report.poses.high[1].n===0,'no distant additions')
test(report.poses.grain[1].n>3,'launch shore')
delete report.minCourt
for(const [k,v] of Object.entries(report))if(typeof v==='number')report[k]=+v.toFixed(6)
fs.writeFileSync(path.join(__dirname,'verify.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({...report,poses:{grain:report.poses.grain},checkReeds103:report.checkReeds103.checks},null,2))
