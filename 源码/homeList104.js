// 海风住宅 10.4 • 离线、房间服务目录与导览共用。无 Three.js 或存档依赖。
const HomeList104=(()=>{
 const {PI,sin,cos,abs,hypot,min,max,round}=Math,H=3.25,G=3.6,L=PI/2;
 const sides=[-1,1],cl=(x,a,b)=>max(a,min(b,x)),meter=x=>round(x*10)/10;
 const seed=s=>{let n=133;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0};
 const styles=[
  ['栀白',0xe9e2d1,0x406761,0xc28654,0xb15d44,0x38675f],
  ['陶红',0xe3c4ac,0x753f36,0xb67749,0x497775,0x884533],
  ['蓝楹',0xe4e7df,0x30495e,0xb89062,0x69759c,0x405c72],
  ['云杉',0xcbd2bc,0x405442,0x966748,0xbc6a40,0x6b7653]
 ];
 const plans={
  A:['汀兰',1,1,1,'整面窗卧室、书桌与开放餐厨',15],
  B:['听风',2,2,1,'双卧、独立餐区与通长阳台',18],
  C:['松间',2,1,1,'转角卧室、加深淋浴间与吧台',17],
  D:['云邸',3,2,3,'整层入户、主卧套卫、家庭长桌与双阳台',21],
  E:['拾光',4,2,2,'双翼四卧、会客厅、长桌餐厅与双阳台',22],
  F:['观星',1,2,1,'斜顶观景阁、挑空起居室与木楼梯',23]
 };
 const offset=f=>f===1?0:G+(f-2)*H;
 function point(b,u,h,v,heading=0,pitch=-.055){
  u*=b.sx;v*=b.sz;
  return {x:b.x+b.c*u+b.s*v,y:b.y+h,z:b.z-b.s*u+b.c*v,yaw:heading-b.a,pitch}
 }
 function local(b,p){const x=p.x-b.x,z=p.z-b.z;return [(x*b.c-z*b.s)/b.sx,(x*b.s+z*b.c)/b.sz]}
 function info(unit){return unit.rooms+'室'+unit.halls+'厅'+unit.baths+'卫'+(unit.loft?' · 阁楼':'')}
 function catalog(plots){
  const buildings=[],units=[],lookup=new Map(),seen=new Set();
  for(const p of plots){
   if(!p.id||seen.has(p.id)||!Number.isInteger(p.floors)||p.floors<3||![p.x,p.y,p.z,p.a,p.w,p.d].every(Number.isFinite)||min(p.w,p.d)<=0)throw Error('住宅地块资料有误 '+p.id);
   seen.add(p.id);
   const k=seed(p.id),style=k%styles.length,scale=p.w*p.d/280;
   const ordinal=1+plots.filter(q=>q.name===p.name&&String(q.id)<String(p.id)).length;
   const b={...p,ordinal,sx:p.w/20,sz:p.d/14,c:cos(p.a),s:sin(p.a),style,seed:k,
     title:p.name+' · '+(p.blockName||styles[style][0]+' '+ordinal+' 栋'),
     levels:[],units:[],height:offset(p.floors)+6.58};
   for(let f=1;f<=b.floors;f++){
    const h=offset(f),q={floor:f,h,...point(b,0,h,-1.23,PI),units:[],id:p.id+'-f'+f};
    q.name=f===1?'共享客厅、阅览室与洗衣房':'候梯厅';
    if(f>1){
     const whole=f!==b.floors&&(f+(k>>>5))%3===0;
     const index=whole?((k+f)%2?'D':'E'):null;
     for(const hand of whole?[0]:sides){
       const code=index||(f===b.floors?'F':['A','B','C'][(f+(k>>>2)+(hand>0?1:0))%3]);
       const [title,rooms,halls,baths,description,rate]=plans[code],number=f+(hand===1?'02':'01'),loft=code==='F';
       const balcony=meter((whole?2:1)*7.51*1.72*scale),loftArea=loft?meter(7.59*3.45*scale):0;
       const area=meter(((whole?2:1)*7.59*11.32+(whole?3.58*6.33:0))*scale+loftArea);
       const price=round(area*rate*(1+(f-2)*.026+(k%5)*.014)/10)*10;
       const door=hand?point(b,hand*1.9,h,.23,hand*L):point(b,0,h,-.44,PI);
       const arrival=hand?point(b,hand*.84,h,.23,hand*L):point(b,0,h,-1.23,PI);
       const home={id:p.id+'-'+number,plotId:p.id,court:p.court,town:p.town,name:b.title+' · '+number,
        building:b.title,floor:f,number,hand,plan:code,title,description,rooms,halls,baths,area,balcony,loft,loftArea,price,door,arrival};
       home.layout=info(home);units.push(home);lookup.set(home.id,home);q.units.push(home);b.units.push(home)
     }
     q.name=q.units.map(u=>u.number+' '+u.title).join(' ／ ')
    }
    b.levels.push(q)
   }
   b.arrival=point(b,0,0,5.28);b.front=point(b,0,0,8.84,0,.075);
   buildings.push(b)
  }
  return {buildings,units,lookup}
 }
 return {plans,styles,point,local,info,offset,catalog}
})();
