// Offline geometry only. Does not open a browser or create a renderer.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'))
const T=require(path.join(root,'three.min.js')),V=T.Vector3
const source=n=>fs.readFileSync(fs.existsSync(path.join(__dirname,n))?path.join(__dirname,n):path.join(root,n),'utf8')
const mall=source('mall10.js'),code=source('barista103.js')
const R8={canvasTexture(w,h,draw,name){
  const calls=[];draw(new Proxy({},{get:(_,k)=>(...xs)=>calls.push([k,...xs])}))
  assert(calls.length>350&&calls.some(([k,t])=>k==='fillText'&&t==='bar'))
  const tex=new T.Texture();tex.name=name;tex.colorSpace=T.SRGBColorSpace;return tex
}}
const nightMix={value:0},StillFinish10={get:n=>{assert.equal(n,'brew');return new T.MeshPhongMaterial({vertexColors:true})}}
const Perle=new Function('T','R8','StillFinish10',code+';return Barista103')(T,R8,StillFinish10)
const patch=new Function('T','nightMix',mall.slice(mall.indexOf(' function material(base,id'),mall.indexOf(' const stone=material('))+';return material')(T,nightMix)
const d=new T.Group(),proxy=new T.Group()
const watch=Perle.fit(d,patch,proxy)
assert.equal(proxy.visible,false)
assert.equal(d.children.length,1)
const group=d.children[0]
assert.equal(group.children.length,2)
watch(new V(43.59,9,-307.16),1,true)
assert.equal(group.children.length,3)
const [main,glass,trim]=group.children
watch(new V(53,9,-307.16),1,true);assert(!trim.visible)
watch(new V(43.59,9,-307.16),0,true);assert(trim.visible)
watch(new V(88,9,-307),1,false);assert(proxy.visible)
watch(new V(43.59,9,-307.16),1,true);assert(!proxy.visible&&trim.visible)
let tris=0,bytes=0,frames=0,ortho=0
for(const item of group.children){
  const g=item.geometry,m=item.material,aa=g.attributes,index=g.index.array
  assert(m.userData.islandLight&&m.isMeshStandardMaterial&&m.map&&m.roughnessMap&&m.normalMap)
  assert.equal(m.normalMap.colorSpace,T.NoColorSpace);assert.equal(m.map.colorSpace,T.SRGBColorSpace)
  assert.equal(!!m.transparent,item===glass);assert.equal(m.depthWrite,item!==glass)
  assert.deepEqual(Object.keys(aa),['position','normal','tangent','uv','color','perleData','perlePrint'])
  for(const a of Object.values(aa)){bytes+=a.array.byteLength;assert.equal(a.count,aa.position.count)}
  bytes+=index.byteLength
  const n=new V(),t=new V(),a=new V(),b=new V(),c=new V()
  for(let i=0;i<aa.position.count;i++){
     frames++
     n.fromBufferAttribute(aa.normal,i);t.fromBufferAttribute(aa.tangent,i)
     assert(Math.abs(n.length()-1)<.0001&&Math.abs(t.length()-1)<.0001)
     ortho=Math.max(ortho,Math.abs(t.dot(n)))
     assert(Math.abs(aa.tangent.getW(i))===1)
  }
  for(let i=0;i<index.length;i+=3){
    tris++
    a.fromBufferAttribute(aa.position,index[i]);b.fromBufferAttribute(aa.position,index[i+1]);c.fromBufferAttribute(aa.position,index[i+2])
    assert(b.sub(a).cross(c.sub(a)).length()>1e-10)
  }
  const sh={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}}
  m.onBeforeCompile(sh)
  assert.equal(sh.uniforms.tideDusk,nightMix)
  for(let fragment of ['tideP','fixtureM','perleRoom','perleAO','float metalnessFactor=perleSurface.y','perleRipple'])assert(sh.fragmentShader.includes(fragment))
  assert(sh.vertexShader.includes('vMapUv=perlePrint'))
}
assert(ortho<.034)
group.updateMatrixWorld(true)
const opaque=[main,trim]
let rays=0
function clear(eye,target){
  const a=new V(...eye),b=new V(...target)
  const hits=new T.Raycaster(a,b.clone().sub(a).normalize(),.002,a.distanceTo(b)-.003).intersectObjects(opaque,false)
  assert(!hits.length,JSON.stringify([eye,target,hits[0]?.point?.toArray()]))
  rays++
}
clear([0,1.594,2.467],[0,.526,.576])
for(let j=0;j<4;j++){
  const x=(j-1.5)*.488+.392,z=j%2?-.016:-.099
  for(let k of [1.146,1.438,1.782])clear([x,1.628,z+k],[x,1.109,z])
}
clear([1.083,1.988,-2.417],[1.404,1.734,-3.821])
clear([-.84,1.634,-2.41],[-.868,1.517,-3.506])
const anchor=new T.Group();anchor.position.y=1.103
const level=Perle.liquid(anchor)
level(0);assert.equal(anchor.visible,false)
let top=0
for(let i=1;i<=60;i++){
   level(i/60);assert(anchor.visible)
   const g=anchor.children[0].geometry,arr=g.attributes.position
   assert(arr.array.every(isFinite)&&g.attributes.normal.array.every(isFinite))
   const h=arr.getY(arr.count-1)
   assert(h>top);top=h
}
level(0);assert.equal(anchor.visible,false)
// Exercise the actual tap / Space / Q / leave callbacks, without a camera, renderer or game boot.
let session=null,exchange=[]
const Trips={begin(s){session=s},gaze(){},leave(){session.free()},status(txt){exchange.push(txt)}}
const tools={
  T,V,Trips,Barista103:Perle,
  group(name,root,x=0,y=0,z=0){const a=new T.Group();a.name=name;a.position.set(x,y,z);root.add(a);return a},
  model:()=>({disc(){},pipe(){},end(){}}),spun(){},steel:1,metal:2,wood:3,reed:4,umber:5,linenBlue:6,glass:7,flat:8,
  sin:Math.sin,cos:Math.cos,min:Math.min,max:Math.max,clamp:T.MathUtils.clamp
}
const demo=new Function(...Object.keys(tools),mall.slice(mall.indexOf(' function pourDemo('),mall.indexOf(' // Each work wall'))+';return pourDemo')(...Object.values(tools))
const stand=new T.Group();demo(stand,1.404,1.017,-3.821,true);stand.userData.testPiece()
assert(session&&session.kind==='rest9')
const brew=stand.getObjectByName('手冲 · 萃取'),stream=stand.getObjectByName('手冲 · 水柱'),drip=stand.getObjectByName('手冲 · 滤液'),pot=stand.getObjectByName('手冲 · 细口壶')
const tick=t=>{session.t=t;session.tick()}
tick(0);assert(!brew.visible&&!pot.visible)
session.buttons[0][2]();tick(1.73)
assert(brew.visible&&stream.visible&&drip.visible&&pot.visible)
assert(Math.abs(drip.position.y-brew.position.y-brew.children[0].geometry.attributes.position.getY(224))<.0001)
tick(4.7);assert(brew.visible&&!stream.visible&&!drip.visible&&!pot.visible)
assert(exchange.at(-1).includes('185 ml'))
session.buttons[1][2]();tick(4.85);assert(!brew.visible&&!stream.visible&&!drip.visible&&!pot.visible)
session.buttons[0][2]();tick(6.85);assert(brew.visible&&pot.visible)
session.buttons[2][2]();assert(!brew.visible&&!stream.visible&&!drip.visible&&!pot.visible)
console.log(JSON.stringify({revision:T.REVISION,tris,bytes,frames,maxTangentDot:ortho,clearRays:rays,levels:60,demo:exchange,staticDraws:[2,3],ok:true},null,2))
