// Standalone, offline inspection of the same character modules used by the game.
// Usage: node 源码/人物工坊/lookbook.cjs /path/to/preview.html [reference.png]
'use strict';
const fs=require('node:fs'),path=require('node:path');
const [file,ref]=process.argv.slice(2);
if(!file)throw Error('请指定试镜页的输出文件名');
const src=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(src,n),'utf8');
const js=n=>read(n+'.js');
const part=(s,from,to)=>{
  const a=s.indexOf(from),b=s.indexOf(to,a+from.length);
  if(a<0||b<0)throw Error('源码结构变动，请核对 '+from);
  return s.slice(a,b)
};
const scene=js('scene'),files=js('textures');
const maps=part(files,'Object.entries(', ')){').slice('Object.entries('.length);
const {fabric,fabricN}=JSON.parse(maps);
if(!fabric||!fabricN)throw Error('缺少衣料贴图');
const cosmetics=fs.readFileSync(path.join(src,'人物素材/face103.webp')).toString('base64');
// The chair, paper cup and contact solver are the same ones the café uses.
// Leave the rest of the environment, routing and guest pool out of the page.
const ridge=js('ridgekit');
const cafe=[
 'const Cafe103=(()=>{ const root=new T.Group(),boxG=new T.BoxGeometry(),Y=new V(0,1,0);',
 part(ridge,' const lerp=',' const softGlass='),
 part(ridge,' function jointMesh(',' function canvasTexture('),
 'const R8={plain,brushed,wool:plain,oak:plain,luminous},L=lerp;',
 'const timber=plain,cloth=plain,oak=plain,geomBlocked=()=>{};',
 part(js('resort'),' function chair(m,x,z,angle=0',' // Flat-screen hardware'),
 part(js('guests9'),' const patterns=new Map();',' // One dynamic batch'),
 'return {hash,portable,carry,seat(){const g=new T.Group(),m=model(g);chair(m,0,0);m.end();return g}}})();'
].join('\n;\n');
const units=[
 files.replace(maps,()=>JSON.stringify({fabric,fabricN})),
 part(scene,'const T=THREE','const sky=new').replace("powerPreference:'high-performance'","alpha:true,powerPreference:'low-power'"),
 part(scene,'const N=512','// The same sky function'),
 part(scene,'T.ShaderChunk.colorspace_fragment=','`;' /* end of template literal */)+'`;',
 'const supportAt=()=>0,civicSpec='+read('civic.json')+';',
 js('models').split('function decodeModels')[0],
 js('people'),js('style103'),js('portrait103'),js('人物素材/islanders103'),
 "makeup.studio=modelMap('妆面','"+cosmetics+"',false,true);",
 js('faceArt103'),js('atelier103'),js('wardrobe'),js('actors'),js('pedestrian10'),
 js('outfit9'),cafe,js('人物工坊/lookbook'),'return inspectCast();'
];
const body=units.join('\n;\n');
const program='(async function(){\n'+body+'\n})().catch(showError)';
new Function(program); // catch broken splits and duplicate top-level names
const template=read('人物工坊/lookbook.html');
const html=template.replace('<!--reference-->',()=>ref?'<img alt="用户提供的造型设定图" src="data:image/png;base64,'+fs.readFileSync(ref).toString('base64')+'">':'')
 .replace('<!--openRef-->',ref?'<button id="openRef">对照原图</button>':'')
 .replace('/*library*/',()=>js('three.min')).replace('/*program*/',()=>program);
fs.writeFileSync(file,html);
console.log(path.resolve(file),Buffer.byteLength(html));
