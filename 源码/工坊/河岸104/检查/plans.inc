// Draw directly from the same survey points and furniture footprints as the game.
const sheets=[],manifest=[],connections=[];
for(let plan of M.sites){
 const {site,info}=plan;
 for(let floor of plan.floors){
   const {dir,h,rooms}=floor;
   manifest.push([site.region,site.id,site.name,dir.number,dir.name,rooms.length?'全层面板':'快捷及全层',dir.y.toFixed(3),dir.rooms.map(r=>r.name).join('、')]);
   if(!rooms.length)continue;
   const edge=info.envelopes[floor.j],arr=[...edge.map(p=>p[0]),...edge.map(p=>p[1]).reverse()];
   const elements=[],fig=([x,z])=>[408+x*20.5,325+z*20.5];
   function poly(points,c,stroke='#183d45',w=1.3){elements.push('<polygon points="'+points.map(p=>fig(p).join(',')).join(' ')+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>')}
   function box(x,z,w,d,c){
      const [X,Z]=fig([x-w/2,z-d/2]);
      elements.push('<rect x="'+X+'" y="'+Z+'" width="'+w*20.5+'" height="'+d*20.5+'" fill="'+c+'"/>')
   }
   function label(x,z,txt,c='#183d45',size=13){
      const [X,Z]=fig([x,z]);elements.push('<text text-anchor="middle" x="'+X+'" y="'+Z+'" fill="'+c+'" font-size="'+size+'">'+txt+'</text>')
   }
   poly(arr,'#faf6ed');box(0,-5.593,4.047,4.186,'#163842');label(0,-5.42,'观景梯','#fff9e1');
   for(let w of floor.walls)if(!w.bottom)box(w.x,w.z,w.w,w.d,w.type==='window'?'#4a9189':'#26414b');
   for(let r of rooms){
      for(const [x,z,w,d] of r.limits)box(x,z,w,d,r.river?'#87b8ae':'#c9aa82');
      const points=r.river?[[0,-1.76],[0,r.v],[r.u+r.s*.705,r.v],[r.u+r.s*.705,r.arrival],[r.x,r.arrival]]:[[0,-1.76],[r.u,-1.76],[r.u,r.arrival],[r.x,r.arrival]];
      elements.push('<polyline points="'+points.map(p=>fig(p).join(',')).join(' ')+'" fill="none" stroke="#cf4b27" stroke-width="2.1" stroke-dasharray="6 3"/>');
      const [u,v]=fig(points.at(-1));elements.push('<circle cx="'+u+'" cy="'+v+'" r="4.5" fill="#cf4b27"/>');
      label(r.x,r.z+(r.river?1.72:-1.218),r.id.split('-')[1]+'  '+r.name);
      connections.push({id:r.id,door:r.data.entry,landing:r.data,localPath:points})
   }
   const front=min(edge[7][0][1],edge[8][0][1],edge[9][0][1]);
   box(0,front-1.01,3.292,.787,'#669188');label(0,11.93,'临江方向  +Z','#467a7b',12);
   sheets.push({tag:dir.id,lot:site.id,title:site.name+'   /   '+dir.number+' F　'+dir.name,y:dir.y,items:elements.join('\n')})
 }
}
const selected=['pbD2F3','pbE2F3','pbE4F5','pbE6F4'].map(k=>sheets.find(s=>s.tag===k));
const xml='<svg xmlns="http://www.w3.org/2000/svg" width="1640" height="1290" viewBox="0 0 1640 1290" font-family="PingFang SC,Microsoft YaHei,sans-serif"><rect width="1640" height="1290" fill="#f3efe7"/><text x="42" y="54" font-size="30" fill="#113c48" font-weight="600">澜江南岸　/　海风市街 · 汀兰里</text><text x="43" y="94" font-size="17" fill="#44616c">按每栋楼的局部朝向绘制，临江面向下。红色虚线为实测双向行走路径，红点为操作位置。单位为米。</text>'+
 selected.map(({title,y,items,tag},i)=>'<g transform="translate('+(i%2*810+7)+' '+(Math.floor(i/2)*571+85)+')"><rect x="15" y="36" width="787" height="550" rx="9" fill="white"/><text x="37" y="78" fill="#163842" font-size="23" font-weight="600">'+title+'</text><text x="767" y="77" text-anchor="end" fill="#54727e" font-size="16">'+tag+'　足高 '+y.toFixed(2)+'</text>'+items+'</g>').join('')+'</svg>';
fs.writeFileSync(path.join(out,'楼层放样.svg'),xml+'\n');
fs.writeFileSync(path.join(out,'逐屋路线.json'),JSON.stringify(connections,null,1)+'\n');
const header=['区域','楼号','场馆','层','楼层业态','乘梯','脚底高度','房间与活动区'];
fs.writeFileSync(path.join(out,'全层清单.md'),'# 澜江南岸 76 个停层\n\n|'+header.join('|')+'|\n|'+header.map(()=> '---').join('|')+'|\n'+manifest.map(r=>'|'+r.join('|')+'|').join('\n')+'\n')
