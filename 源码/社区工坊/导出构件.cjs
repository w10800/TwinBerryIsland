// 公开的 Three.js 源数据 → 便于 Blender 检查的局部三角网格。
'use strict';
const fs=require('node:fs'),path=require('node:path');
const here=path.resolve(__dirname,'..');
const [dst,site='step',base=here]=process.argv.slice(2);
if(!dst)throw Error('node 导出构件.cjs 文件名.json 城区键 [Three.js 所在源码目录]');
const T=require(path.resolve(base,'three.min.js')),src=n=>fs.readFileSync(path.join(here,n+'.js'),'utf8');
const code=`const scene=new T.Scene(),partial9={},detailCallbacks=[],nightMix={value:0};
const R8={action:()=>({})},block=()=>{},Skins10={create:()=>()=>{}};
${require('./母株.cjs')(base)}
${['communitySites104','communityPark104','communityWalk104','community104'].map(src).join('\n')}
const A=Community104.build(),b=A.courts.find(b=>b.town===site);
return {b,K:CommunityPark104,C:Canopy10,list:CommunityPark104.models(b),plans:A.plots.filter(p=>p.court===b.id),path:b.paths}`;
const {b,K,C,list,plans,path:paths}=new Function('T','site',code)(T,site),all=[];
const out=attr=>Array.from(attr.array,n=>+n.toFixed(6));
for(const m of list){
   const {attributes:a,index}=m.geometry;
   all.push({name:m.name,positions:out(a.position),color:out(a.color),uv:out(a.uv),normal:out(a.normal),light:out(a.courtLux),index:Array.from(index.array)})
}
const species=[],instances=[],treeMap=new Map();
K.planting(b,(g,m,mat,c,lo,hi,shade,part)=>{
  if(lo!==0)return;
  if(!treeMap.has(g)){
     const {position,normal,uv,color}=g.attributes;
     treeMap.set(g,species.length);
     species.push({name:g.name||part,positions:out(position),normal:out(normal),uv:out(uv),color:out(color),index:Array.from(g.index.array),leaf:m===C.leaf})
  }
  instances.push({part,variant:treeMap.get(g),pose:mat.elements,tint:c.toArray()})
});
const {id,town,x,y,z,a,c,s,w,d,name,hand}=b;
fs.writeFileSync(dst,JSON.stringify({site:{id,town,x,y,z,a,c,s,w,d,name,hand},plans,paths,meshes:all,species,instances}));
console.log(name,all.length,all.reduce((s,o)=>s+o.index.length/3,0),'triangles');
