// Generate one survey sheet from the same physics and action data as the game.
const path=require('path'),fs=require('fs'),vm=require('vm');
const {source,code}=require('./fixture.cjs');
const plans=vm.runInNewContext(code+'\n;BankMeshes104.plans',{THREE:require(path.join(source,'three.min.js')),atob});
const out=path.resolve(process.argv[3]||'.'),shades=['#164b49','#944f34','#175579'];
const s=['<svg xmlns="http://www.w3.org/2000/svg" width="2040" height="1400" viewBox="0 0 2040 1400"><style>text{font-family:"PingFang SC","Microsoft YaHei",sans-serif;fill:#1b3939} .lab{paint-order:stroke;stroke:#fffdf5;stroke-width:5px;stroke-linejoin:round}</style>'];
const rect=(x,y,w,h,c,more='')=>s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${more}/>`);
const text=(x,y,t,sz,attr='',align='middle',bold=500)=>s.push(`<text x="${x}" y="${y}" text-anchor="${align}" font-size="${sz}" font-weight="${bold}" ${attr}>${t}</text>`);
const dot=(x,y,r,col)=>s.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="white" stroke-width="1.35"/>`);
const line=(x,y,u,v,c,w=2)=>s.push(`<path d="M${x},${y} L${u},${v}" stroke="${c}" stroke-width="${w}" fill="none"/>`);
rect(0,0,2040,1400,'#f1f1e9');rect(0,0,2040,138,'#133e41');
text(61,63,'双莓银行   /   逐层平面',40,'style="fill:#fff8e4"','start',700);
text(62,107,'局部坐标，图下为入口方向 +Z。每层层高 4.80 m，楼层编号与电梯一致。',20,'style="fill:#c6dfd5"','start');
const marks=['#c15236','#2d8183','#a68139','#7c638d'];
['业务与柜面','休息与体验','导览与垂直交通','洗手间'].forEach((t,i)=>{const x=1055+i*231;dot(x,72,9,marks[i]);text(x+17,79,t,20,'style="fill:white"','start')});
for(const [v,p] of plans.entries())for(const [f,l] of p.floors.entries()){
  const k=v===0?14.12:12.66,h=l.y,cell=v===0?664:496;
  const left=26+cell*(v===0?f:v===1?f:2+f),top=v===0?166:822,cx=left+(cell-19)/2,cy=top+(v?232:304);
  const w=p.width*k,d=p.depth*k,x=t=>cx+t*k,z=t=>cy+t*k;
  const col=shades[v];
  rect(left,top,cell-19,v?496:623,'#fffdf7');
  rect(left,top,cell-19,7,col);
  text(left+21,top+45,['铜穹总行','木庭东支行','潮廊西支行'][v]+'  /  '+(f+1)+'F   '+l.title,22,`style="fill:${col}"`,'start',650);
  rect(cx-w/2,cy-d/2,w,d,'#f6efdf');
  for(const r of l.rooms)if(r.door)rect(x(r.x-r.w/2),z(r.z-r.d/2),r.w*k,r.d*k,r.kind==='wc'?'#ebe4ed':v===1?'#f1ddc6':'#d7e6df');
  if(!v&&f){rect(x(-5.3),z(-2.55),10.6*k,9.65*k,'#fffdf7');text(cx,z(2.3),'中庭挑空',16)}
  const st=p.stairs[0],shaft=p.landings[f];
  rect(x(st.upX-1.145),z(st.front-6.34),4.58*k,6.34*k,'#d7e4e9');
  for(const [u,t,r,b,a,lo,hi,kind] of p.blocks){
    if(kind==='slab'||kind==='stair'||lo>h+1.84||hi<=h+.052||kind==='pier')continue;
    const clr=kind==='fixture'?'#c8b597':kind==='clerk'?col:kind==='glass'?'#557f83':kind==='shaft'?'#8eaaac':'#516463';
    rect(x(u)-r*k/2,z(t)-b*k/2,Math.max(1.88,r*k),Math.max(1.88,b*k),clr,`transform="rotate(${-a*180/Math.PI} ${x(u)} ${z(t)})"`)
  }
  for(let i=0;i<14;i++)line(x(st.upX-1.06),z(st.front-i*.31),x(st.downX+1.06),z(st.front-i*.31),'#95b5b9',1.26);
  text(x(st.upX+1.145),z(st.turn)+5,'步梯',14,'class="lab"');
  text(x(shaft[0]),z(shaft[2]-3.4)+5,'电梯',14,'class="lab"');
  for(const r of l.rooms)if(r.door)text(x(r.x),z(r.z-r.d/2)+20,r.title,r.kind==='wc'?13:v?13:15,'class="lab"');
  const tasks=p.actions.filter(a=>Math.abs(a[1]-h)<.01);
  for(const [u,,t,,task] of tasks){
      dot(x(u),z(t),5.56,marks[task==='wash'?3:['guide','lift'].includes(task)?2:['seat','tea','brief','learn'].includes(task)?1:0])
  }
  if(!f){
     const q=p.tellers[Math.floor(p.tellers.length/2)].position;
     text(x(q[0]+(v===2?1.28:0)),z(q[2]-(v===2?0:1.31))+4,'柜面',14,'class="lab"');
     const ticket=tasks.find(a=>a[4]==='ticket');text(x(ticket[0]),z(ticket[2])-14,'取号',13,'class="lab"')
  }
  text(left+21,top+(v?472:598),p.width+' × '+p.depth+' m　·　'+(l.rooms.length-1)+' 间独立房间　·　'+tasks.length+' 个互动点',16,`style="fill:${col}"`,'start');
}
text(36,1363,'BANK HALLS    /    10.4        平面取自游戏实测用的碰撞与互动数据。家具以占地范围示意，图中不含地块外围设施。',19,'','start');
s.push('</svg>');fs.writeFileSync(path.join(out,'楼层图.svg'),s.join('\n'));
