// node 导出房源.cjs plots.json [目录]
const fs=require('fs'),path=require('path'),vm=require('vm');
const catalog=vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../homeList104.js'),'utf8')+';HomeList104.catalog');
const {plots,courts}=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const {units,buildings}=catalog(plots),out=process.argv[3]||'.';
const write=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,1)+'\n');
write('units.json',units);
write('prices.json',Object.fromEntries(units.map(u=>[u.id,u.price])));
write('buildings.json',buildings.map(({units,levels,...b})=>({...b,region:courts?.find(q=>q.id===b.court)?.region||b.town,levels:levels.map(({units,...q})=>({...q,units:units.map(u=>u.id)}))})));
console.log({buildings:buildings.length,units:units.length,levels:buildings.reduce((a,b)=>a+b.floors,0),types:units.reduce((a,b)=>({...a,[b.plan]:(a[b.plan]||0)+1}),{}),towers:buildings.filter(b=>b.floors>=12).map(b=>[b.id,b.floors])})
