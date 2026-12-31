// Rebuild the indexed locations and the five Blender assets in a fresh file.
// The room generator and interaction methods stay readable in the game source.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {cpu,src}=require('./平面复核.cjs');
const out=process.argv[2],kit=process.argv[3];
if(!out||!kit)throw Error('node 编排内街.cjs 新目录/galleriaArcade104.js 新目录/kit.json');
const layout=require('./地块筛选.cjs');
const rows=cpu(`const list=[],placement=${layout.toString()};
for(const m of Galleria10.malls)for(const o of m.wings)for(let k=1;k<=o.levels;k++)list.push(placement(m,o,k));return list`);
const s=src('galleriaArcade104'),p=s.indexOf(' const lots='),q=s.indexOf(' const signs=',p);
const x=s.indexOf(' const kit='),y=s.indexOf(' const library=',x);
if(p<0||q<=p||x<=q||y<=x)throw Error('请检查场地和构件数据边界');
const content=rows.filter(t=>t.units.length).map(t=>JSON.stringify(t.key)+':'+JSON.stringify(t.units)).join(',\n');
const bank=fs.readFileSync(kit,'utf8').trim();
if(Object.keys(JSON.parse(bank).meshes).length!==5)throw Error('构件数量不符');
const js=s.slice(0,p)+' const lots={\n'+content+'\n };\n'+s.slice(q,x)+' const kit='+bank+';\n'+s.slice(y);
if(path.resolve(out)===path.resolve(__dirname,'../galleriaArcade104.js'))throw Error('请先输出到工作路径');
fs.writeFileSync(out,js);
console.log(rows.length,'层',rows.reduce((a,t)=>a+t.units.length,0),'铺');
