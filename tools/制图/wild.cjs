'use strict';
const pathTo=require('node:path'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas'),{mapImage}=require('./map.cjs');
const {plan,stops}=require('./data/places.json');
module.exports=async function guide(){
  const W=2272,H=1664,S=2,c=createCanvas(W*S,H*S),p=c.getContext('2d');
  const {sin,cos,PI,min,max,hypot}=Math;
  p.scale(S,S);
  const dark='#123f40',sea='#114b57',blue='#1e547f',clay='#a94126',cream='#f9f5e9',soft='#496962',edge='#bfcab9';
  const rect=(x,y,w,h,fill,r=0)=>{p.beginPath();p.roundRect(x,y,w,h,r);p.fillStyle=fill;p.fill()};
  const circle=(x,y,r,fill)=>{p.beginPath();p.arc(x,y,r,0,2*PI);p.fillStyle=fill;p.fill()};
  const path=(pts,tone,width=1)=>{p.beginPath();for(const [x,y]of pts)p.lineTo(x,y);p.strokeStyle=tone;p.lineWidth=width;p.stroke()};
  const text=(x,y,str,size=20,tone=dark,bold=500,align='left',family='Heiti TC',space=0,halo='')=>{
    p.font=bold+' '+size+'px "'+family+'","PingFang SC",sans-serif';p.textAlign=align;p.textBaseline='middle';p.fillStyle=tone;
    p.letterSpacing=space+'px';if(halo){p.strokeStyle=halo;p.lineWidth=4;p.strokeText(str,x,y)}
    p.fillText(str,x,y);p.letterSpacing='0px'
  };
  const strong=(x,y,str,size,tone)=>text(x,y,str,size,tone,700,'left','Songti SC',3.1);
  const en=(x,y,str,size,tone)=>text(x,y,str,size,tone,600,'left','Avenir Next',2.21);
  const num=j=>('0'+j).slice(-2);
  const greens=['valeWing','valeDrift','valeNest','airportOverlook10',...plan.parkStops.map(t=>t[0])];
  // 29 处公园与 21 处观鸟点分别编号。
  const sites=[...greens,...plan.birds.map(b=>b.id)].map((s,i)=>{
    const [name,x,z]=stops[s];return {s,name,x,z,bird:i>=29,n:i>=29?i-28:i+1}
  });
  assert.equal(new Set(sites.map(a=>a.s)).size,50);
  const dot=(x,y,i,bird,r=14,halo=true)=>{
     if(halo&&bird)rect(x-r-2.6,y-r-2.6,r*2+5.2,r*2+5.2,cream,r*.429);
     else if(halo)circle(x,y,r+2.9,cream);
     if(bird)rect(x-r,y-r,r*2,r*2,blue,r*.329);else circle(x,y,r,clay);
     text(x,y+.73,num(i),r*1.088,'#fff8e6',700,'center','Avenir Next')
  };
  const {canvas,xy}=mapImage(false,true),scale=1548/1720,x0=43,y0=134;
  const pos=(x,z)=>[x0+xy(x,z)[0]*scale,y0+xy(x,z)[1]*scale];
  rect(0,0,W,H,cream);
  strong(51,66,'双莓岛',53,dark);path([[261,37],[261,91]],'#a8b5a9',1.43);
  strong(301,67,'林野公园与观鸟径',38,dark);
  en(766,68,'TWIN BERRY ISLAND    /    FIELD GUIDE',14,soft);
  text(1851,67,'林野导览     /     04',20,soft,600);en(2128,66,'10.3',19,sea);
  p.save();p.beginPath();p.roundRect(x0,y0,1548,1125,20);p.clip();
  p.drawImage(canvas,0,0,3440,2500,x0,y0,1548,1125);
  p.restore();
  const labels=[];
  for(const [x,z,name] of [[-4510,-4021,'草莓岛'],[3202,-4594,'蓝莓岛']]){
     const [u,v]=pos(x,z);
     text(u,v,name,38,'#fff5e1',700,'center','Songti SC',5,'#22434066');
     labels.push([u,v,88,24])
  }
  for(const [x,z,label,dx,dz] of [[-197,-343,'中央港',-18,-34],[3350,-486,'国际机场',12,-17],[5421,-1003,'澜江',-13,30],[4533,-3308,'望星湖',-40,31],[-4944,-3260,'镜山湖',0,-4],[-759,-592,'云瀑山',-71,7]]){
     const [a,b]=pos(x,z),u=a+dx,v=b+dz;
     text(u,v,label,16,sea,600,'center','Heiti TC',.4,'#f6f2dc');labels.push([u,v,label.length*9+3,12])
  }
  const stamp=sites.map(a=>{const [u,v]=pos(a.x,a.z);return {...a,u,v}});
  const placed=[];
  for(const a of stamp){
     a.busy=stamp.filter(b=>a!==b&&hypot(a.u-b.u,a.v-b.v)<65).length
  }
  for(const a of stamp.sort((a,b)=>b.busy-a.busy||a.n-b.n)){
     let best=Infinity;
     for(let d of [0,22,28,34,43,52,61,71,84]){
        for(let j=0;j<(d?24:1);j++){
           const t=PI/12*((j+13*a.n)%24),x=a.u+d*cos(t),y=a.v+d*sin(t);
           if(labels.some(([u,v,w,h])=>Math.abs(u-x)<w+19&&Math.abs(v-y)<h+19))continue;
           if(placed.some(b=>hypot(x-b.X,y-b.Y)<(a.bird&&b.bird?46:39)))continue;
           const m=stamp.filter(b=>b!==a).reduce((n,b)=>min(n,hypot(x-b.u,y-b.v)),1000);
           const cost=d+max(0,29-m)*2.51;
           if(cost<best){best=cost;a.X=x;a.Y=y}
        }
     }
     assert(Number.isFinite(a.X),a.s);placed.push(a)
  }
  for(const a of placed){
     if(hypot(a.X-a.u,a.Y-a.v)<1)continue;
     const line=[[a.X,a.Y],[a.u,a.v]],color=a.bird?blue:clay;
     path(line,cream,4);path(line,color,1.6);circle(a.u,a.v,4.48,cream);circle(a.u,a.v,2.97,color)
  }
  for(const a of placed)dot(a.X,a.Y,a.n,a.bird,15.27);
  const legend=(x,y,text1,text2,tone)=>{text(x,y,text1,21,tone,700);text(x,y+35,text2,17,soft)};
  legend(96,197,'按 M 打开全岛地图','选分区，再对照编号找地点。',dark);
  legend(98,1111,'29   林野公园','按编号查看右侧活动。',clay);
  legend(370,1111,'21   林间观鸟','同一鸟种可以在三处找到。',blue);
  const O=1522;
  text(O,205,'N',24,sea,700,'center','Avenir Next');
  p.beginPath();p.moveTo(O,229);p.lineTo(O+12,280);p.lineTo(O,269);p.lineTo(O-12,280);p.closePath();p.fillStyle=sea;p.fill();
  const km=94.4*scale;path([[1330,1189],[1330,1180],[1330+2*km,1180],[1330+km*2,1189]],sea,2);
  path([[1330+km,1174],[1330+km,1187]],sea,2);text(1326,1204,'0',14);text(1325+km,1204,'1',14);text(1315+2*km,1204,'2 km',14);
  const A=1639,B=W-46;
  strong(A,160,'林野公园',33,clay);text(B,162,'选中地点，点「体验」',19,soft,500,'right');
  const sets=[['溪谷与观机廊',0,4],['轮流比赛',4,9],['观察与花艺',9,14],['骑行与补给',14,19],['手作工坊',19,24],['野餐与游艺',24,29]];
  let y=196;
  for(const [name,l,h] of sets){
     rect(A,y,B-A,29.1,'#e4e9d7',5);
     text(A+12,y+15.1,name,16,dark,700);if([4,24].includes(l))text(B-11,y+15.2,'可双人加入',15,clay,600,'right');
     y+=30.5;
     for(let j=l;j<h;j++){
        const a=sites[j],v=y+14.75;
        const [q,t]=a.name.includes(' · ')?a.name.split(' · '):['机场西南',a.name];
        dot(A+16,v,j+1,false,11.28,false);text(A+43,v,t,18.3,dark,600);
        text(B-7,v,q,16.51,soft,500,'right');y+=28.98;
     }
     y+=6
  }
  path([[45,1296],[B,1296]],edge,1.4);strong(48,1341,'林间观鸟',33,blue);
  text(264,1346,'在长椅上用 A / D 换枝，按 C 切换望远镜，待小鸟收翅停稳后按 F 拍照。',19,soft);
  text(B,1346,'同伴按 Y 加入，各自留影。',18,sea,600,'right');
  const birds=['蓝喉蜜雀','焰尾朱雀','翠背长喙雀','白眉绶带鸟','金冠林鹎','紫翎文鸟','青颊扇尾雀'];
  const poses=['jade','south','east','grove','work','arts','fruit'];

    for(let j=0;j<7;j++){
       const x=54+j*315;
       const img=await loadImage(pathTo.join(__dirname,'birds','bird_'+poses[j]+'.jpg'));
       if(j)path([[x-16,1399],[x-16,1611]],edge);
       p.save();p.beginPath();p.arc(x+50,1441,49,0,2*PI);p.clip();
       const wh=.716*img.height;p.drawImage(img,(img.width-wh)*.5,(img.height-wh)*.5,wh,wh,x+1,1392,98,98);p.restore();
       text(x+115,1432,birds[j],23,blue,700);
       en(x+116,1465,'BIRD   '+num(j+1),12,soft);
       let row=0;
       for(const s of sites.filter(a=>a.bird&&plan.birds[a.n-1].bird===j)){
          const [q,name]=s.name.split(' · '),v=1515+39*row++;
          dot(x+12,v,s.n,true,12,false);text(x+34,v,name,18.7,dark,600);text(x+278,v,q,16.36,soft,500,'right')
       }
       assert.equal(row,3)
    }
  return c
};
