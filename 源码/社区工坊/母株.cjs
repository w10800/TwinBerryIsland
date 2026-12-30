// Use the offline game's original skeleton with its seeded branch and leaf buffers.
// Canvas paint is provided by WebGL; the CPU path only exports indexed UV meshes.
const fs=require('node:fs'),path=require('node:path');
module.exports=(base,paint=false)=>{
 const read=n=>fs.readFileSync(path.resolve(base,n+'.js'),'utf8'),kit=read('ridgekit');
 const cut=(a,b)=>kit.slice(kit.indexOf(a),kit.indexOf(b,kit.indexOf(a)+1));
 const fn=cut(' const lerp=',' function group(')+cut(' function phong(',' const plain=')+(paint?cut(' function canvasTexture(',' const paper='):'function canvasTexture(){return new T.Texture()}');
 return `const forest104=(()=>{const ren={capabilities:{getMaxAnisotropy:()=>4}},V=T.Vector3,{min,max,sin,cos,PI,hypot,abs,sqrt,pow}=Math,TAU=PI*2,clamp=(t,a,b)=>min(b,max(a,t)),color=(s,f=1)=>new T.Color(s).multiplyScalar(f);
 const R8=(()=>{${fn}
 return {lerp,hash,smooth,noise,canvasTexture,phong}})();
 ${read('woodland10')}
 return Canopy10})();const Canopy10=forest104;`
}
