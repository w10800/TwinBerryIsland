// CPU-only extraction of the drink-specific checks. Real Three r160 geometry.
// Does not boot the island or execute the camera, wardrobe, or purchase probes.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const home=path.resolve(process.argv[2]||path.resolve(__dirname,'..'))
const src=n=>fs.readFileSync(path.join(home,n),'utf8')
const own=n=>fs.readFileSync(path.join(__dirname,n),'utf8')
const T=require(path.join(home,'three.min.js')),civicSpec=JSON.parse(src('civic.json'))
const R8={canvasTexture(w,h,paint,name){
  let lines=0
  paint(new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{lines++})}))
  assert(lines>500)
  const map=new T.Texture();map.name=name;map.colorSpace=T.SRGBColorSpace;return map
}}
const scene=new T.Group(),fx={quality:{value:1}},islandTextures={skyDay:new T.Texture()},nightMix={value:0}
const pantry=src('pantry10.js')
const StillFinish10=new Function(pantry.slice(0,pantry.indexOf('// Offline print workshop.'))+';return StillFinish10')()
const ctx={T,civicSpec,R8,scene,fx,islandTextures,nightMix,StillFinish10}
const read=n=>fs.existsSync(path.join(__dirname,'replay',n))?own('replay/'+n):src(n)
const bundle=fs.existsSync(path.join(__dirname,'pour103.js'))?own('pour103.js'):src('pour103.js')
ctx.Pour103=new Function(...Object.keys(ctx),bundle+';return Pour103')(...Object.values(ctx))
const merchant=read('shopfront10.js')
const getBatch=merchant.slice(merchant.indexOf(' function batch('),merchant.indexOf(' // The 98'))
const getProduct=merchant.slice(merchant.indexOf(' function product('),merchant.indexOf(' let backing'))
const product=new Function('T','Pour103',`
const neutral=new T.Color(1,1,1),stock=new Map(),root=new T.Group(),active=[];
const paperStock=null,cardMetal=null;
const paper=key=>({key});
${getBatch}
${getProduct}
Pour103.seed(batch);return product`)(T,ctx.Pour103)
const probe=read('检查工具/checkStills103.js')
function frag(start,end){
  const i=probe.indexOf(start),j=probe.indexOf(end,i+start.length)
  assert(i>=0&&j>i,start);return probe.slice(i,j)
}
const run=new Function('T','civicSpec','product',`
 const failed=[],check=(ok,...args)=>{if(!ok)failed.push(args)};
 const data={coffee:product('coffee'),juice:product('juice')};
 ${frag(' const summary='," check(v.key==='lens'")}
 ${frag(' const dot=', ' const camera=data.lens')}
 ${frag(' const fluid=', ' const uv=camera.find(')}
 return {summary,failed}`)
const result=run(T,civicSpec,product)
assert.deepEqual(result.failed,[])
let shaders=0,draws=0
for(const key of ['coffee','juice']){
   const obj=product(key)
   assert(obj===product(key))
   for(const b of obj.detail){
      const sh={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}}
      b.m.onBeforeCompile(sh);shaders++
      assert(sh.fragmentShader.includes('shopReturn103(rr103')&&sh.vertexShader.includes('drinkSlot'))
      assert(sh.uniforms.stillNight103===nightMix&&sh.uniforms.stillSky103.value===islandTextures.skyDay)
      assert(b.mesh.isInstancedMesh)
      for(const degrees of [0,30,60]){
         const matrix=new T.Matrix4().makeRotationY(Math.PI*degrees/180);matrix.setPosition(.1,.064,.2)
         b.add(matrix,null,new T.Color(1,1,1))
         const found=new T.Matrix4();b.mesh.getMatrixAt(b.mesh.count-1,found)
         assert(found.elements.every((v,i)=>Math.abs(v-matrix.elements[i])<1e-6))
         draws++
      }
   }
}
result.summary.shaderStrings=shaders;result.summary.rotatedBatches=draws
console.log(JSON.stringify(result,null,2))
