// CPU-only Three.js r160 probe. No renderer, game boot, GPU or browser.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=path.resolve(process.argv[2]||path.join(__dirname,'..'))
const src=f=>fs.readFileSync(path.join(fs.existsSync(path.join(__dirname,f))?__dirname:source,f),'utf8')
const T=require(path.join(source,'three.min.js')),V=T.Vector3
const R8={group(name,parent,x=0,y=0,z=0){
  const obj=new T.Group();obj.name=name;obj.position.set(x,y,z);parent.add(obj);return obj
},canvasTexture(w,h,draw){
  draw(new Proxy({},{get:()=>()=>{}}));const t=new T.Texture();t.colorSpace=T.SRGBColorSpace;return t
},phong(name,color,shininess,specular,extra){const mat=new T.MeshPhongMaterial({color,shininess,specular,...extra});mat.name=name;return mat}}
const cam=new T.PerspectiveCamera(52,16/9,.01,100),scene=new T.Group()
let session,reading=''
const ctx={T,V,R8,innerWidth:880,innerHeight:495,nightMix:{value:0},fx:{quality:{value:1}},islandTextures:{skyDay:new T.Texture()}}
ctx.Trips={begin:s=>{session=s;s.t=0},gaze(eye,target,fov){
   cam.position.copy(eye);cam.aspect=ctx.innerWidth/ctx.innerHeight
   cam.fov=ctx.innerWidth<ctx.innerHeight?Math.min(89,fov+11):fov
   cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
},status:text=>{reading=text},leave:()=>session.free()}
const factory=(script,what)=>new Function(...Object.keys(ctx),script+';return '+what)(...Object.values(ctx))
const mall=src('mall10.js'),pantry=src('pantry10.js')
function cut(s,a,b){assert(s.includes(a)&&s.includes(b));return s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1))}
ctx.StillFinish10=factory(cut(pantry,'const StillFinish10=','// Offline print workshop.'),'StillFinish10')
ctx.material=factory(cut(mall,' function material(base,id',' const stone=material('),'material')
ctx.Barista103=factory(src('barista103.js'),'Barista103')
const room=R8.group('fixture',scene,46,7.4,-308);room.rotation.y=Math.PI/2
const lod=ctx.Barista103.fit(room,ctx.material,new T.Group());lod(new V(43.8,9,-309.4),2,true)
const solid=room.children[0].children[0]
const world=new V(),tmp=new V(),ray=new T.Raycaster(),down=new V(0,-1,0)
const report=[]
for(const [width,height] of [[880,495],[1440,864],[390,844],[412,915],[768,1024],[640,640]]){
  ctx.innerWidth=width;ctx.innerHeight=height
  delete ctx.Drip103;ctx.Drip103=factory(src('drip103.js'),'Drip103')
  const demo=factory(cut(mall,' function pourDemo(',' // Each work wall'),'pourDemo')
  const station=R8.group('station',room)
  room.updateMatrixWorld(true);demo(station,1.404,1.017,-3.821,true)
  station.userData.testPiece();session.lens();session.buttons[0][2]()
  const get=name=>station.getObjectByName('手冲 · '+name)
  const pot=get('细口壶'),flow=get('水柱'),drip=get('滤液'),brew=get('萃取'),wet=get('湿润落点')
  const model=pot.children[0]
  const sh={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}}
  model.material.onBeforeCompile(sh)
  assert(sh.fragmentShader.includes('shopReturn103(kettleRay')&&sh.fragmentShader.includes('tideP'))
  const row={size:[width,height],minX:1,maxX:-1,minY:1,maxY:-1,flow:0,blocked:0,tipGapMM:0,bedGapMM:0,liquidGapMM:0,times:[]}
  const tick=t=>{session.t=t;session.tick();session.lens();room.updateMatrixWorld(true)}
  function record(p){
     p.project(cam);row.minY=Math.min(row.minY,p.y);row.maxY=Math.max(row.maxY,p.y)
     row.minX=Math.min(row.minX,p.x);row.maxX=Math.max(row.maxX,p.x)
  }
  const holder=get('握持')
  const hh=holder.geometry.attributes,pa=hh.position
  const original=pa.array.slice(),tips=[],ends=[],hinge=[]
  for(let i=0;i<pa.count;i++){
     if(hh.kettleFinish.getX(i)===11&&pa.getX(i)<.693)tips.push(i)
     if(pa.getX(i)>1.49)ends.push(i)
     if(pa.getX(i)>.73&&pa.getX(i)<.82)hinge.push(i)
  }
  assert(tips.length>1000&&ends.length>5&&hinge.length>0)
  const sleeveShader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}}
  holder.material.onBeforeCompile(sleeveShader)
  assert(sleeveShader.fragmentShader.includes('press103')&&sleeveShader.fragmentShader.includes('palmUV103'))
  Object.assign(row,{cutEdge:9,armView:0,palmMotion:0,bodyTransition:0,handRayBlocks:0,gripError:0,handMinY:2,handMaxY:-2,handMaxX:-2})
  const a=model.geometry.attributes.position
  const q=new V(),tip=new V(),prev=new V(),m=new T.Matrix4(),vp=new T.Matrix4()
  const stamp=[0,.9,1.73,3.89,4.28,4.30,4.7]
  const times=[...new Set([...stamp,...Array.from({length:283},(_,i)=>i/60),4.4539])].sort((a,b)=>a-b)
  let priorVisible=false,priorTime=0,lastSeen=0
  function sample(mesh,att,ids,compute){
     m.multiplyMatrices(vp,mesh.matrixWorld)
     const n=ids?ids.length:att.count
     for(let i=0;i<n;i++){
        const j=ids?ids[i]:i
        q.fromBufferAttribute(att,j).applyMatrix4(m);compute(q,j)
     }
  }
  function inFrame(v){return Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<=1&&v.z>=-1}
  for(const t of times){
     tick(t);assert(holder.visible===pot.visible)
     const action=t>=.431&&t<=3.803
     const reference=t===0||t===4.4539
     const grab=stamp.includes(t)
     let handIn=false,potIn=false
     vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
     if(pot.visible){
       const reported=holder.position.distanceTo(pot.position)+Math.abs(1-Math.abs(holder.quaternion.dot(pot.quaternion)))
       row.gripError=Math.max(row.gripError,reported)
       if(grab||reference||!action||Math.round(t*60)%4===0){
          sample(model,a,null,v=>{
             if(inFrame(v))potIn=true
             if(action){
                row.minY=Math.min(row.minY,v.y);row.maxY=Math.max(row.maxY,v.y)
                row.minX=Math.min(row.minX,v.x);row.maxX=Math.max(row.maxX,v.x)
             }
          })
          sample(holder,pa,tips,(v,i)=>{
             if(inFrame(v))handIn=true
             row.palmMotion=Math.max(row.palmMotion,Math.abs(pa.getX(i)-original[3*i])+Math.abs(pa.getY(i)-original[3*i+1]))
             if(action){
                row.handMinY=Math.min(row.handMinY,v.y);row.handMaxY=Math.max(row.handMaxY,v.y);row.handMaxX=Math.max(row.handMaxX,v.x)
             }
          })
          if(reference||t>=4.25)sample(holder,pa,null,v=>{if(inFrame(v))handIn=true})
       }
       sample(holder,pa,ends,v=>{if(v.z>=-1&&v.z<=1)row.cutEdge=Math.min(row.cutEdge,Math.max(Math.abs(v.x),Math.abs(v.y)))})
       sample(holder,pa,hinge,v=>{if(inFrame(v))row.armView++})
       tip.set(.638,-.017,.0015).applyMatrix4(pot.matrixWorld).project(cam)
       if(priorVisible&&t-priorTime>=.0001)row.bodyTransition=Math.max(row.bodyTransition,tip.distanceTo(prev))
       prev.copy(tip);priorVisible=true;priorTime=t
       if(reference)assert(!potIn&&!handIn,JSON.stringify({t,width,potIn,handIn}))
       if(potIn||handIn)lastSeen=t
     }
     for(let k=0;k<18;k++)for(const [r,h] of [[.168,.08],[.16,.715]]){
        record(room.localToWorld(tmp.set(1.404+r*Math.cos(k*.349),1.017+h,-3.821+r*Math.sin(k*.349))))
     }
     if(flow.visible){
       assert(action)
       row.flow++;flow.getWorldPosition(world)
       ray.set(tmp.copy(world).add(new V(0,.04,0)),down)
       const top=ray.intersectObject(solid,false)[0];assert(top)
       row.bedGapMM=Math.max(row.bedGapMM,Math.abs(world.y-top.point.y)*1000)
       const source=pot.getWorldPosition(tmp)
       row.tipGapMM=Math.max(row.tipGapMM,1000*source.distanceTo(flow.localToWorld(new V(0,.348,0))))
       const surface=world.clone();surface.y+=.0007
       ray.set(cam.position,surface.clone().sub(cam.position).normalize())
       const block=ray.intersectObject(solid,false)[0]
       if(block&&block.distance<surface.distanceTo(cam.position)-.0001)row.blocked++
       const arm=ray.intersectObject(holder,false)[0]
       if(arm&&arm.distance<surface.distanceTo(cam.position))row.handRayBlocks++
       assert(flow.children[0].geometry.attributes.position.array.every(Number.isFinite))
     }
     if(drip.visible&&brew.visible){
       const a=brew.children[0].geometry.attributes.position
       const liquid=brew.localToWorld(tmp.fromBufferAttribute(a,a.count-1))
       row.liquidGapMM=Math.max(row.liquidGapMM,1000*liquid.distanceTo(drip.getWorldPosition(world)))
     }
     if(grab)row.times.push({t,pot:pot.visible,potIn,handIn,flow:flow.visible,drip:drip.visible,brew:brew.visible,wet:wet.visible,reading,
       handlePx:pot.visible?[Math.round(width*(1+tip.x)/2),Math.round(height*(1-tip.y)/2)]:null})
  }
  row.lastSeen=lastSeen

  assert(reading.includes('185 ml')&&brew.visible&&!flow.visible&&!pot.visible&&!drip.visible)
  session.buttons[1][2]();tick(5)
  assert([holder,brew,drip,pot,flow,wet].every(o=>!o.visible)&&reading.includes('0 ml'))
  session.buttons[0][2]();tick(6.1);assert(pot.visible&&flow.visible&&drip.visible&&brew.visible&&wet.visible)
  session.buttons[2][2]();assert([holder,brew,drip,pot,flow,wet].every(o=>!o.visible))
  room.remove(station)
  row.reset=true;row.leave=true
  report.push(row)
}
console.log(JSON.stringify(report,null,2))
for(const row of report){
  assert(row.flow>=181&&row.blocked===0&&row.handRayBlocks===0,'blocked')
  assert(row.palmMotion===0&&row.gripError<1e-7&&row.cutEdge>1.01&&row.armView>0,'holding')
  assert(row.handMinY>-.96&&row.handMaxY<.96&&row.handMaxX<.96,'fingertips')
  const when=t=>row.times.find(e=>e.t===t)
  for(const t of [.9,1.73])assert(when(t).handIn&&when(t).potIn&&when(t).flow&&when(t).drip&&when(t).brew,'active pour')
  assert(when(3.89).potIn&&when(3.89).handIn&&!when(3.89).flow&&when(3.89).drip,'righting')
  for(const t of [4.28,4.30])assert(when(t).pot&&!when(t).potIn&&!when(t).handIn&&!when(t).flow,'off-screen before hide')
  assert(row.lastSeen<4.28&&!when(4.7).pot&&when(4.7).reading.includes('185 ml'),'completion')
  assert(row.minX>-.96&&row.maxX<.96&&row.minY>-.96&&row.maxY<.96,'framing')
  assert(row.tipGapMM<.001&&row.bedGapMM<.1&&row.liquidGapMM<.001,'endpoints')
}
