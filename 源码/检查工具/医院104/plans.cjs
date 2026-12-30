const {load}=require('./load.cjs'),fs=require('fs');
const {clinics,HospitalKit104}=load();
const {destination}=require('./config.cjs');
const folder=destination('楼层图');
fs.mkdirSync(folder,{recursive:true});

let report='# 两岛医院 · 空间与动作索引\n\n各层门牌按前排、后排和中部排序。坐标为地块局部 X、Z，站点为室内或门前可站立的互动位置。配图采用从上向下的平面投影，图下为主入口。\n\n';
const fmt=v=>Number(v.toFixed(3));
const out=[];
for(const s of clinics){
 const {site,floors}=s,name=site.variant?'社区院':'综合院';
 const z0=floors[0].y;
 const code=site.variant?'B':'A';
 const lists=[];
 report+='## '+name+'\n\n';
 for(const f of floors){
  const tag=code+f.number;
  const svg=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1240" width="1600" height="1240">
  <rect width="1600" height="1240" fill="#faf8f3"/><g font-family="PingFang SC,Microsoft YaHei,sans-serif" fill="#1e4648">
  <text x="80" y="72" font-size="36" font-weight="700">${name}　${f.number}F  ·  ${f.name}</text>
  <text x="81" y="111" font-size="22">${f.description}</text>
  <text x="1520" y="70" font-size="22" text-anchor="end">双莓岛　/　${tag}</text>
  <text x="1520" y="108" font-size="19" text-anchor="end">脚底标高　${fmt(f.y)} m</text>
  <g transform="translate(800 628) scale(24)">
  <rect x="-27" y="-18" width="54" height="36" fill="#e9e5d9" stroke="#204c50" stroke-width=".14"/>`];
  const rect=(x,z,w,d,color,sw='.063')=>svg.push(`<rect x="${x}" y="${z}" width="${w}" height="${d}" fill="${color}" stroke="#345e60" stroke-width="${sw}"/>`);
  const label=(x,z,v,size=.694,c='#204b4b')=>svg.push(`<text x="${x}" y="${z}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${c}">${v}</text>`);
  const door=(x,z,w)=>svg.push(`<path d="M${x-w/2} ${z} h${w}" stroke="#fcfcfa" stroke-width=".198"/>`);
  const colors={rx:'#cce4db',lobby:'#cce4db',triage:'#f8d4c2',urgent:'#f8d4c2',imaging:'#cce4db',nurse:'#cce4db',wc:'#d6d8df',single:'#bcdacf',double:'#bcdacf',icu:'#bcdacf',theatre:'#d3e5ed',ct:'#d3e5ed',echo:'#d3e5ed',dr:'#d3e5ed',read:'#d3e5ed',lab:'#d3e5ed',stock:'#e3d6c4',store:'#e3d6c4',return:'#e3d6c4',dock:'#e3d6c4',wash:'#e3d6c4',files:'#e3d6c4'};
  for(const r of f.rooms){
   rect(r.l,r.t,r.r-r.l,r.b-r.t,colors[r.type]||'#f2ecd9');
   door(r.x,r.door,r.opening);
   if(r.openBack)door(r.x,r.t,2.28)
  }
  for(const item of f.facilities){
   const [w,d]=HospitalKit104.recipes[item.name];
   svg.push(`<g transform="translate(${item.x} ${item.z}) rotate(${-item.a*180/Math.PI})" opacity=".39">`);
   rect(-w/2,-d/2,w,d,'#72948d','.035');svg.push('</g>')
  }
  for(const r of f.rooms){
   const v=r.z,ns=Math.min(.726,(r.r-r.l-.39)/r.title.length);
   svg.push(`<rect x="${r.x-r.title.length*ns/2-.12}" y="${v-.884}" width="${r.title.length*ns+.24}" height="1.777" rx=".22" fill="#fffff7" opacity=".81"/>`);
   label(r.x,v-.237,r.number,.611);label(r.x,v+.573,r.title,ns)
  }
  for(const x of f.stairs){
   rect(x-2.775,-2.88,5.55,6.48,'#a8cbd0');
   for(let j=0;j<12;j++)rect(x-2.775,-.24+j*.32,5.55,.32,'#c6dee1','.028');
   label(x,-1.357,'折返楼梯');label(x,2.32,'↑　　 ↓',1.12)
  }
  for(const l of f.lifts){
   const half=l.dir<0?2.8:2;rect(l.x-half,l.dir<0?-4.8:0,half*2,4.8,'#7eaaa9');
   label(l.x,l.dir*2.231,l.name,.627,'#fffdfa');door(l.x,l.z,2.326)
  }
  label(-11.76,-6.594,'后 廊',.754);label(6.85,7.337,'主 廊',.754);
  if(!f.index)for(const [x,z,w,name] of [[0,18,4.934,'主入口'],[-19,18,3.22,'急诊入口'],[19,-18,2.64,'收货入口']]){
   door(x,z,w);label(x,z+Math.sign(z)*1.217,name,.718,'#984b38')
  }
  for(const a of s.actions.filter(a=>a.floor===f.number&&a.info.key)){
   svg.push(`<circle cx="${a.u}" cy="${a.v}" r=".212" fill="#cc5439" stroke="#fff" stroke-width=".049"/>`)
  }
  svg.push('</g><text x="151" y="1158" font-size="20">门洞为浅色缺口　·　圆点为手记站点　·　深色轮廓为器物投影　·　图下为建筑正面</text><path d="M1315 1151 h120" stroke="#1e4648" stroke-width="5"/><text x="1375" y="1139" font-size="20" text-anchor="middle">5 m</text></g></svg>');
  fs.writeFileSync(folder+'/'+tag+'.svg',svg.join(''));
  report+='### ['+f.number+'F　'+f.name+'](楼层图/'+tag+'.svg)\n\n'+fmt(f.y)+' m　'+f.rooms.length+' 间　'+f.facilities.filter(p=>p.name==='bed').length+' 张病床　'+f.facilities.length+' 组 Blender 器物\n\n|门牌|空间|门中心|互动站位|站点按钮|\n|---|---|---|---|---|\n';
  for(const r of f.rooms){
   const a=r.anchor;
   report+='|'+[r.number,r.title,fmt(r.x)+', '+r.door,fmt(a.u)+', '+fmt(a.v),a.label].join('|')+'|\n'
  }
  report+='\n';
  lists.push({number:f.number,name:f.name,y:f.y,arrival:f.arrival,lifts:f.lifts,rooms:f.rooms,facilities:f.facilities})
 }
 const rf=s.roof;
 report+='### RF　'+rf.name+'\n\n楼板顶 '+fmt(rf.y)+' m，客梯出梯点 '+fmt(rf.arrival.y)+' m。\n\n|功能|局部站位 X、Z|\n|---|---|\n';
 for(const a of s.actions.filter(a=>a.floor===rf.number))report+='|'+a.label+'|'+fmt(a.u)+', '+fmt(a.v)+'|\n';
 report+='\n';
 out.push({...s.directory(),site:s.site,actions:s.actions,floors:lists,roof:rf});
}
fs.writeFileSync(destination('空间索引.md'),report);
fs.writeFileSync(destination('楼层图/两院.json'),JSON.stringify(out,(k,v)=>typeof v==='number'?fmt(v):v));
