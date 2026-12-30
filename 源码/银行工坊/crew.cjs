// For close-up supervision only. Pull just the packaged actor, garment and
// counter pose modules in memory. No cloned island or external texture paths.
const {source}=require('./fixture.cjs'),fs=require('fs'),path=require('path');
const get=n=>fs.readFileSync(path.join(source,n+'.js'),'utf8');
const part=(n,a,b)=>{const s=get(n);if(s.indexOf(a)<0||s.indexOf(b)<0)throw Error(a);return s.slice(s.indexOf(a),s.indexOf(b))};
const cloth=get('textures').replace(/Object.entries\((\{[^\n]+\})\)/,(m,data)=>{
  const {fabric,fabricN}=JSON.parse(data);return 'Object.entries('+JSON.stringify({fabric,fabricN})+')'
});
const face=fs.readFileSync(path.join(source,'人物素材','face103.webp')).toString('base64');
module.exports=[
  'const pow=Math.pow,color=(s,f=1)=>new T.Color(s).multiplyScalar(f);',
  cloth,part('scene','let seed=4231','const pick='),part('scene','const N=512','// The same sky'),
  part('models','function islandBytes','function decodeModels'),
  ...['people','style103','wardrobe','portrait103','人物素材/islanders103','faceArt103','atelier103','actors'].map(get),
  "makeup.studio=modelMap('岛民妆面','"+face+"',false,true);",
  "const Crowd10=(()=>{const types=['guide','ranger','host','coach'];",
  part('crowd10',' function counterDepth103',' function drawOne'),
  part('crowd10',' const outfits=[',' const standby='),
  'return {reserve103,assign103,attend103}})();window.crewReady=Promise.all(mapLoad);'
].join('\n;\n');
