'use strict'
// CPU-only excerpt of the local survey. No page, renderer, network or full terrain.
// Load the same local 8 m knots, Catmull-Rom sections and support routine as the game.
const path=require('node:path'),fs=require('node:fs')
const stage=path.resolve(__dirname,'..')
const source=path.resolve(process.argv[2]||stage)
const read=(name,dir=source)=>fs.readFileSync(path.join(dir,name),'utf8'),load=n=>read(n+'.js')
function cut(txt,begin,end){
 const a=txt.indexOf(begin),b=txt.indexOf(end,a+begin.length)
 if(a<0||b<0)throw Error('源码片段改变 '+begin+' / '+end)
 return txt.slice(a,b)
}
const T=require(path.join(source,'three.min.js'))
const R=load('ridgekit'),P=load('province'),E=load('engine'),W=load('woodland10'),K=load('models'),S=JSON.parse(read('site.json')).districts
const pre=`const V=T.Vector3,rad=Math.PI/180,{sin,cos,abs,hypot,max,min,sqrt}=Math,clamp=(a,b,c)=>min(c,max(a,b)),Y=new V(0,1,0),boxG=new T.BoxGeometry(),partial9={},scene=new T.Scene(),fx={quality:{value:1},dir:{value:new V(-.57,.79,.3).normalize()}},nightMix={value:0},entries=[],islandTextures={},lut={},solar9={},midnight9={},seaTiles={},mirrorExcluded=[],captured=[]
const block=()=>{},canopyAt=()=>{}
function landscapeGroup(){return {add(g,m,t,c,start,end,casts){entries.push({g,m,t,c,start,end,casts})}}}
${cut(K,'function islandBytes(','function modelMap(')}
${cut(R,'const R8=',' const brushed=')+cut(R,' function jointMesh',' function canvasTexture')}
 return {plain,model,hash,draw,group,lerp,smooth,noise,phong,visibility:g=>g}})()
const groundY=(()=>{
 const cfg={towns:${JSON.stringify(S.towns)}},star10={hill:()=>-1},smooth=R8.smooth,noise=R8.noise
 ${cut(P,' const districts=cfg.towns',' const isletBounds')}
 const knots=new Map()
 function sample(x,z){
  const k=x*4096+z
  if(!knots.has(k))knots.set(k,Math.fround(ridgeHeight(x,z,1300)))
  return knots.get(k)
 }
 return (x,z)=>{
   const i=Math.floor(x/8)*8,j=Math.floor(z/8)*8,a=(x-i)/8,b=(z-j)/8
   const y=sample(i,j),m=sample(i+8,j+8)
   return 1.622+(a>b?y*(1-a)+sample(i+8,j)*(a-b)+m*b:y*(1-b)+sample(i,j+8)*(b-a)+m*a)
 }
})()
${cut(E,'const locKey=','function addRect(')+cut(E,'const Skins10=','const inLagoon=')}
const supportAt=(x,z,y,r=0)=>Skins10.support(x,z,y,r,groundY(x,z))
const Canopy10={frame:${W.match(/function frame10.*\}/)[0]},clump(){},plant(){}}`
function field(old=false){
 const txt=old&&!process.argv[2]?
   require('node:child_process').execFileSync('git',['-C',stage,'show','a3071bf329e9202e81fa766875c691f6a67ff068:源码/pocketVale10.js'],{encoding:'utf8'}):
   read('pocketVale10.js',old?source:stage)
 const bank=txt.includes('Bank103.place(')?read('bank103.js',old?source:stage):''
 const part=cut(txt,'const PocketVale10=',' function lamp(')+
   cut(txt,' function path(','       far.face(A,B,C,D')+'} return r}\n'+
   cut(txt,' const route=path(',' // Reuse the pool reflection')+
   cut(txt,' const chips=',' // Split-board piers.')+
   'function landing(x,z,y,w,d){reserve(x,z,max(w,d)+.25)}\n'+
   cut(txt,' landing(bio.x',' const canopy=model(')+
   cut(txt,' const treeTrunk=',' // Four independent timber')+
   cut(txt,' const pockets=',' // Ferns in the shade').replace(/    rushBanks\.length=rushRocks\.length=rushBlooms\.length=.*/, '    captured.push(rushBanks,rushRocks)')+
   'far.end();mid.end();fine.end();return {root,run,at,input,sink,book,routes,stones,near,flowers,woods,Tw,edge,margins,posW,idx,depths,mid,fine,far,waterGeo,riverMat}})();'
 const code=[pre,bank,part,'return {T,V,R8,Skins10,fx,entries,scene,captured,groundY,supportAt,F:PocketVale10}'].join('\n;\n')
 return new Function('T',code)(T)
}
module.exports={field,T,stage,read}
if(require.main===module){
 const env=field(),items=env.entries.filter(e=>e.g.name.startsWith('泥汀'))
 console.log('run',env.F.run.length,items.length,Object.entries(items.reduce((a,e)=>{a[e.g.name]=(a[e.g.name]||0)+1;return a},{})))
 for(const e of items){const [x,y,z]=e.t.elements.slice(12,15)
  if(Math.hypot(x+3681.87,z+35.04)<2.9)console.log(e.g.name,[x,y,z].map(n=>n.toFixed(3)))}
}
