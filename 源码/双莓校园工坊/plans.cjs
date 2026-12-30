// Generate the local 1:1 footprint drawings and station data from the game itself.
const fs=require('fs'),path=require('path'),{stage,src}=require('./stage.cjs');
const document={createElement:()=>require('@napi-rs/canvas').createCanvas(32,32)};
const out=path.resolve(process.argv[3]||'plans');fs.mkdirSync(out,{recursive:true});
function draw(){
 const pair=[create(0),create(1)];
 return pair.map(c=>{
   const diagrams=Array.from({length:c.levels+1},(_,i)=>c.diagram(i-1,false));
   const floorSheets=c.floors.map(f=>({floor:f.no,y:f.y,program:f.name,rooms:f.rooms.map(r=>({
      no:r.no,name:r.name,kind:r.kind,door:r.door,width:r.w,depth:r.d,desk:r.desk,
      interaction:{x:r.at.x,y:r.at.y,z:r.at.z,yaw:r.at.yaw,pitch:r.at.pitch}
   }))}));
   return {point:c.point,site:c.site,gate:c.gate,entrance:c.entrance,delivery:c.delivery,
     lift:c.lift,stairs:c.stairs,floors:floorSheets,staff:c.staff,planting:c.planting,
     yard:c.outdoor.map(({label,x,y,z,yaw,kind})=>({label,x,y,z,yaw,kind})),diagrams}
 })
}
const result=new Function('THREE','document',stage+'\n;return ('+draw.toString()+')()')(require(path.resolve(src,'three.min.js')),document);
for(const [i,q] of result.entries()){
 let body='<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1510" font-family="PingFang SC, Noto Sans CJK SC, sans-serif">'+
 '<rect width="1440" height="1510" fill="#f9f5ea"/><rect width="1440" height="13" fill="'+(i?'#286c65':'#a64d3c')+'"/>';
 const t=(x,y,label,size,bold=0,ink='#254841')=>{body+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+(bold?650:400)+'" fill="'+ink+'">'+label+'</text>'};
 const svg=(n,x,y,width,height)=>{body+=q.diagrams[n].replace('width="100%" style="display:block;margin:10px auto;max-width:540px"','x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'"')};
 t(50,83,q.point.name,48,1);t(51,129,q.point.region+'    /    '+(i?'山海剧场街 · 两层树庭':'青藤园 · 四层钟楼')+'    /    76 × 64 m',23);
 t(824,88,'入校方向 ↑          楼层平面与教室索引',29,1);
 t(824,130,'红色为分班教室，蓝色为卫生间，深绿短线标出门洞。',20);
 svg(0,45,169,619,535);
 const dx=i?710:721;
 if(i){
   t(50,791,'从前院到北廊',30,1);
   for(const [j,row] of ['在门卫登记，穿过两棵庭树之间的步道。','沿北廊到中央梯，或在两端走折返楼梯。','潮池班在首层西翼，灯塔班在二层西翼。','东侧送货道抵达首层厨房，和学生入口分开。','东庭踏石活动从靠近教学楼的彩石开始。'].entries())t(51,849+52*j,row,22)
 }
 for(let j=0;j<q.floors.length;j++){
   const f=q.floors[j];
   const x=i?dx:j===0||j===2?dx:47,y=i?198+j*639:j===0?191:j===1||j===2?763:1124;
   const height=i?367:j===0?242:158;
   const width=i?675:647;
   t(x,y,f.floor+'F     '+f.program,24,1);
   svg(j+1,x,y+18,width,height);
   for(const [n,r] of f.rooms.entries()){
     const col=n%3,line=Math.floor(n/3);
     t(x+col*(width/3),y+height+51+line*(i||j===0?35:29),r.no+'  '+r.name,18,0,r.kind==='class'?'#a64d3c':'#254841')
   }
   if(!i&&j===3){
     t(dx,y,'图纸坐标与动线',26,1);
     ['正门在图下，直行经过球场和露天剧场。','钟楼下进入首层门厅。中央梯在北排正中。','各层东西梯均为 12 + 12 级折返梯。','访客由门卫登记，配送从右侧步道进厨房。','上层经中廊分向两侧，南窗厅可眺望球场。'].forEach((a,k)=>t(dx,y+54+42*k,a,20))
   }
 }
 t(51,1466,'双莓岛    /    10.4         '+q.floors.map(f=>f.floor+'F   +'+f.y.toFixed(2)+' m').join('        ')+'          层高 4.20 m',20);
 body+='</svg>';
 fs.writeFileSync(path.join(out,i?'山海剧场街分校.svg':'青藤园主校.svg'),body);
 delete q.diagrams;
}
fs.writeFileSync(path.join(out,'anchors.json'),JSON.stringify(result,(k,v)=>typeof v==='number'?+v.toFixed(6):v,2));
