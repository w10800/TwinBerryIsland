// Export the current island work uniforms for the editable Blender scene.
// Game build and play do not invoke this authoring bridge.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(dir,n+'.js'),'utf8');
const T=require(path.join(dir,'three.min.js'));
const entry=[read('scene').split('const canv=')[0],read('models').split('function modelMap')[0],
 read('people').split('const makeup=')[0],
 'const makeup=new Proxy({},{get(){return null}}),islandTextures={},lut=null;',
 read('style103'),read('portrait103'),read('人物素材/islanders103'),read('faceArt103'),read('atelier103'),read('actors'),read('wardrobe'),
 'return {makeActor,garmentPatterns10,actorGeometry,casts};'].join('\n;\n');
const {makeActor,garmentPatterns10,actorGeometry,casts}=new Function('THREE',entry)(T);
const pack=array=>Buffer.from(array.buffer,array.byteOffset,array.byteLength).toString('base64');
const result={};
for(const key of ['guide','host','coach','ranger']){
  const actor=makeActor(key);
  const m=actor.root.getObjectByName(key+' · uniform').geometry;
  const template=[...garmentPatterns10.values()].find(p=>p.source.attributes.uv===m.attributes.uv);
  const g=template.source,a=g.attributes;
  result[key]={positions:pack(a.position.array),colours:pack(a.color.array),weights:pack(a.skinWeight.array),
    bones:pack(a.skinIndex.array),faces:pack(new Uint32Array(g.index.array))}
}
fs.writeFileSync(process.argv[2],JSON.stringify(result));
