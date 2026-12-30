// node 导出地块.cjs [plots.json] [communitySites104.js]
'use strict';
const fs=require('node:fs'),path=require('node:path');
const input=process.argv[2]||path.join(__dirname,'plots.json'),out=process.argv[3]||path.join(__dirname,'../communitySites104.js');
const {version,courts,plots}=JSON.parse(fs.readFileSync(input,'utf8'));
if(courts.length!==28||plots.length!==64||new Set(plots.map(b=>b.id)).size!==plots.length)throw Error('地块编号或数量错误');
for(const c of courts){
 if(c.survey.conflict.length)throw Error(c.town+' 地块冲突');
 delete c.survey;
 const list=plots.filter(o=>o.court===c.id);
 for(const p of list){
  if(Math.abs(c.x-p.x)+p.rx>c.rx-.4||Math.abs(c.z-p.z)+p.rz>c.rz-.4||p.y!==c.y)throw Error('越界 '+p.id);
  for(const q of list)if(q!==p&&Math.max(Math.abs(q.x-p.x)-q.rx-p.rx,Math.abs(q.z-p.z)-q.rz-p.rz)<4)throw Error('间隔 '+p.id)
 }
}
const rows=a=>'[\n'+a.map(p=>JSON.stringify(p)).join(',\n')+'\n]';
fs.writeFileSync(out,'// 地块测绘 '+version+' · 编辑社区工坊/plots.json 后运行导出地块.cjs。\nconst CommunitySites104={courts:'+rows(courts)+',plots:'+rows(plots)+'};\n')
