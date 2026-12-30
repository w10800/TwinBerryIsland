'use strict';
const {createCanvas}=require('@napi-rs/canvas');
const {abs,PI,min,max,round,floor,hypot,sqrt}=Math,TAU=PI*2;
const {Province,coast,R8,grid}=require('./terrain.cjs');
const info=require('./data/places.json'),{painter,areas}=require('./roads.cjs');
const ink='#133e49',deep='#143e48',blue='#195670',green='#155950',cream='#fffaec',muted='#386166';
const red='#aa433a',orange='#bc673d',gem='#197a81',gold='#e3a76b';
function mapImage(detail=false,forest=false){
 const W=1720,H=1250,S=2,name=detail?'bay':'whole';
 const canvas=createCanvas(W*S,H*S),g=canvas.getContext('2d');
 const scale=detail?.517:.0944,ox=detail?836:879,oz=detail?899:888;
 const xy=(x,z)=>[ox+x*scale,oz+z*scale];
 const line=(pts,color,w=1,dots=[],loop=false)=>{
    g.beginPath();
    for(let i=0;i<pts.length;i++)i?g.lineTo(...pts[i]):g.moveTo(...pts[i]);
    if(loop)g.closePath();
    if(color){g.lineWidth=w;g.strokeStyle=color;g.setLineDash(dots);g.stroke();g.setLineDash([])}
 };
 const gradient=(a,b,c,d,to,from)=>{let q=g.createLinearGradient(a,b,c,d);q.addColorStop(0,to);q.addColorStop(1,from);return q};
 g.scale(S,S);g.lineJoin=g.lineCap='round';
 const pt=(x,y,r,col,line,sw=1)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=col;g.fill();if(line){g.strokeStyle=line;g.lineWidth=sw;g.stroke()}};
 function font(size,face='sans',w=500){
    let family={sans:'"Hiragino Sans GB","Heiti TC"',title:'"Songti SC",serif',en:'"Avenir Next","Hiragino Sans GB"',book:'Georgia'}[face];
    g.font=w+' '+size+'px '+family;g.textBaseline='middle'
 }
 function label(text,x,y,sz,color,align='left',weight=500,type='sans',space=0,halo=null){
    font(sz,type,weight);g.textAlign=align;
    g.letterSpacing=space+'px';
    if(halo){g.strokeStyle=halo;g.lineWidth=3.6;g.strokeText(text,x,y)}
    g.fillStyle=color;g.fillText(text,x,y);g.letterSpacing='0px'
 }
 const rectangle=(x,y,w,h,c,r=0)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()};
 const onMap=(points,tone,width,pattern=[],closed=false)=>line(points.map(([x,z])=>xy(x,z)),tone,width,pattern,closed);
 function block(x,z,w,d,color,angle=0){
    const [u,v]=xy(x,z);
    if(u< -w||v< -d||u>W+w||v>H+d||!Number.isFinite(u+v+w+d))return;
    g.save();g.translate(u,v);g.rotate(-angle*PI/180);g.fillStyle=color;
    g.fillRect(-w*scale/2,-d*scale/2,w*scale,d*scale);g.restore()
 }
 g.fillStyle=gradient(0,16,60,H,'#edeee1','#beddd9');g.fillRect(0,0,W,H);
 const delta=detail?250:1000;
 for(let x=-12;x<13;x++){
    const [p,q]=xy(x*delta,x*delta);
    line([[p,0],[p,H]],'#0e5c6312',.72);
    line([[0,q],[W,q]],'#0e5c6312',.72);
    for(let j=-11;j<=12;j++){
       const [,z]=xy(0,j*delta);
       line([[p-3,z],[p+3,z]],'#256c6822',.83);
       line([[p,z-3],[p,z+3]],'#256c6822',.83)
    }
 }
 const regions=Province.rings.map(v=>v.map(([x,z])=>xy(x,z)));
 const paint=(i)=>{
    const p=regions[i],lake=i>=Province.landCount;
    if(!p.some(([x,y])=>x> -100&&x<W+100&&y>-100&&y<H+100))return;
    line(p,null,0,[],true);
    if(!lake)for(let [w,c] of [[58,'#509f9f12'],[37,'#3daba824'],[19,'#349da04a'],[10,'#25939a75']]){
       g.strokeStyle=c;g.lineWidth=w;g.stroke()
    }
    g.lineWidth=lake?4.4:7.33;g.strokeStyle='#fdf5d8';g.stroke();
    const fill=lake?gradient(0,0,0,1200,'#559aa6','#72bcba'):
       i===0?gradient(231,924,461,149,'#c66456','#e29570'):i===1?gradient(1196,165,1273,1019,'#668dac','#2c6380'):gradient(652,295,813,1122,'#427766','#7ea47c');
    g.fillStyle=fill;g.fill();
    g.save();g.clip();
    if(!i&&!detail){
       line([[-8752,-8931],[-8223,-4811],[-6830,-5482],[-5974,-5611],[-6253,-4746],[-4849,-5342],[-4602,-4741],[-4092,-5468],[-3904,-5126],[-3475,-5407],[-2984,-5030],[-3004,-5704],[-1642,-6854],[-1835,-8907]].map(k=>xy(...k)),null,0,[],true);
       g.fillStyle=gradient(315,125,473,445,'#275c4c','#6d8e54');g.fill();
       for(let [x,z] of [[-7848,-5900],[-7011,-7094],[-6147,-7639],[-3751,-7914],[-2293,-7360]]){
          onMap([[-4909,-5677],[(x-4970)*.5,(z-5458)*.5],[x,z]],'#cfdf9e86',1.764)
       }
    }
    if(lake){
       g.strokeStyle='#4f94a5';g.lineWidth=7;g.stroke();
       g.strokeStyle='#c9e4ca';g.lineWidth=1.381;g.stroke()
    }
    g.restore()
 };
 for(let i=0;i<regions.length-1;i++)paint(i);
 g.save();line(regions[1],null,0,[],true);g.clip();
 const channel=Province.pearl10;
 line(regions.at(-1),null,0,[],true);g.fillStyle=gradient(700,840,1620,868,'#63b7b3','#91d2ce');g.fill();
 for(const bank of [channel.north,channel.south])onMap(bank,'#f3e9c8',detail?3.49:1.92);
 g.restore();
 for(const isle of [...Province.star10.outlines,...channel.islets]){
    line(isle.map(q=>xy(...q)),null,0,[],true);g.fillStyle='#608961';g.fill();g.strokeStyle='#f6e6b7';g.lineWidth=detail?3.1:1.316;g.stroke()
 }
 // 高程网格四周各保留一列或一行采样，给边界点计算中心差分。
 const size=detail?1.21:1.478,N=Math.ceil(W/size),M=Math.ceil(H/size);
 const y=grid(name+'.f32',new Float32Array((N+2)*(M+2)));
 const at=(a,b)=>(b+1)*(N+2)+(a+1);
 const field=createCanvas(N,M),p=field.getContext('2d'),im=p.createImageData(N,M),rgb=im.data;
 g.beginPath();
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
    const z=y[at(i,j)],idx=(j*N+i)*4;if(z<.24)continue;
    const dx=(y[at(i+1,j)]-y[at(i-1,j)])*scale/size,dz=(y[at(i,j+1)]-y[at(i,j-1)])*scale/size;
    const a=(dx*.719+dz*.661)/sqrt(.396+dx*dx+dz*dz),gain=.06*R8.hash(i,j)+min(1,abs(a))*1.859;
    const c=a>0;
    rgb[idx]=c?255:16;rgb[idx+1]=c?246:48;rgb[idx+2]=c?200:43;rgb[idx+3]=min(92,round((40+22*min(1,z/214))*gain));
    const step=detail?23:48;
    if(z>5&&(floor(z/step)!==floor(y[at(i+1,j)]/step)||floor(z/step)!==floor(y[at(i,j+1)]/step))){
       const n=hypot(dx,dz)+.0001,x=i*size,t=j*size;
       g.moveTo(x+.82*dz/n,t-.82*dx/n);g.lineTo(x-.82*dz/n,t+.82*dx/n)
    }
 }
 p.putImageData(im,0,0);g.drawImage(field,0,0,N*size,M*size);
 g.strokeStyle='#fff4d332';g.lineWidth=.784;g.stroke();
 if(!detail)for(let z=-4700;z<2280;z+=724)for(let x=-7552;x<0;x+=689){
    const a=x+R8.hash(x,z)*361,b=z+R8.hash(z,x)*252;
    if(coast(a,b)>-296)continue;
    const [u,v]=xy(a,b);
    g.beginPath();g.ellipse(u,v,3.636,6.565,-.312+.551*R8.hash(x+6,z),0,TAU);g.fillStyle='#ffe5a183';g.fill()
 }
 const tracks=(lines,w,color,dash=[],base='#23495067')=>{
    if(base)for(let line of lines)onMap(line,base,w+1.864,dash);
    for(let line of lines)onMap(line,color,w,dash)
 };
 const roads=painter(g,xy,scale,detail?'bay':'whole');
 roads.arteries();
 tracks([info.plan.tunnel],detail?3.43:1.77,'#eed298',detail?[8,4]:[3,2]);
 tracks([info.plan.caves],detail?2.23:1.23,'#73e0de',detail?[5,3]:[2,2],'#155664a1');
 tracks(info.plan.parks,1.31,'#f0dbaf',[],null);
 for(let area of ['west','pearl','flower','tide','delta','vale','hill','incline']){
    for(const [p,w,c] of info.plan[area].bars)onMap(p,w<6?'#f5c789':'#f9e6bd',max(.69,scale*w));
 }
 for(const h of info.plan.birds){
   for(let p of h.paths)onMap(p,'#e2be85',max(1.12,scale*2.78));
 }
 for(let [x,z,w,d,r] of info.plan.venues)block(x,z,w,d,'#fff0c9',r);
 for(let [p,w] of info.plan.bridges)onMap(p,'#ffebc7',max(1.11,scale*w));
 for(let r of info.plan.cruise)onMap(r,'#175a62',1.13,[2,2]);
 if(!forest)for(const [id,x,z] of info.plan.parkStops){
    const [a,b]=xy(x,z);pt(a,b,detail?3.82:2.87,'#145848','#efe9c4',1.33);
 }
 if(detail)for(let [p] of info.plan.parks)pt(...xy(...p),2.21,'#eaebd4');

 for(let [a,b,c,d] of info.marine)block((a+b)/2,(c+d)/2,b-a,d-c,'#e7d2a7');
 roads.districts();
 roads.centre();
 for(let [pts,w] of [[[[-397,-94.07],[-252,-94.07]],5.84],[[[840,-779],[839,-802],[840,-821],[842,-857],[842,-884]],6.26],[[[783,-840],[799,-821],[821,-815],[856,-815],[890,-821],[892,-840]],3.67]])onMap(pts,'#f0d8a3d8',max(.765,w*scale));
 for(let [x,z,w,d,a,h] of info.residential||[])block(x,z,w,d,h>28?'#ffeacc':'#e5cba5',a);
 for(let ln of info.footprints){
    const [x,z,w,d,c,a]=ln;
    block(x,z,w,d,detail?'#efcb96d1':'#ecd8b584',a)
 }
 for(let x of [[-59,122,37,29],[-46,-77,41,31],[-34,-109,35,16],[-255,-308,65,31],[355,-576,105,37],[-73,-450,45,29],[75,-317,73,54],[78,-450,68,45],[-88,-315,70,25],[-75,-173,59,29],[74,-173,66,29],[842,-842,33,27],[550,-54,88,22],[546,-624,70,59]])block(...x,'#ffe6c4');
 for(let r of info.paths)onMap(r,'#ffe9c7d6',detail?1.256:1.023);
 for(let r of [...info.lakes,...info.plan.lakeLinks])onMap(r,'#ffeac5',1.526,[3,2]);
 for(let r of info.rails)onMap(r,deep,detail?1.54:.81,[3.35,3.472]);
 for(let r of info.fast)onMap(r,'#276477',detail?1.452:1.18,detail?[5.8,4.5]:[3,2.1]);
 for(let r of info.harbour)onMap(r,'#286178',detail?1.754:1.12,[3,4]);
 roads.airport();
 tracks([info.express],detail?3.863:1.97,'#f8cc8b',[3.2,2]);


 if(forest)return {canvas,name,xy};
 // 文字偏移只用于排版。标点固定在测得的建筑入口或步道上。
 function title(x,z,name,en){
    const [a,b]=xy(x,z);
    label(name,a,b,44,cream,'center',700,'title',5.3,'#18383f45');
    label(en,a,b+36.8,12.8,'#fff8efd7','center',700,'en',3.35)
 }
 function pin(id,name,dx,dy,tone=ink,size=15){
    const [x,z]=Array.isArray(id)?id:info.stops[id].slice(1,3);
    const [a,b]=xy(x,z),side=dx>=0?1:-1,x1=a+dx,y1=b+dy;
    const label0=name||info.stops[id][0];
    font(size,'sans',600);
    const w=g.measureText(label0).width+21,h=28.4;
    const m=x1+(w*.5+6.93)*side;
    const l=[[a,b],[x1,y1],[x1+side*21,y1]];
    line(l,cream,2.98);line(l,tone,1.382);
    pt(a,b,4.267,cream,tone,1.86);pt(a,b,1.865,tone);
    rectangle(m-w*.5-1.035,y1-h*.5-1.035,w+2.07,h+2.07,'#fff7e5cc',5.19);
    rectangle(m-w*.5,y1-h*.5,w,h,tone,4.666);
    label(label0,m,y1+.808,size,cream,'center',600,'sans')
 }
 function word(id,n,x,z,mode='left'){
    const [a,b]=xy(...(Array.isArray(id)?id:info.stops[id].slice(1,3)));
    label(n,a+x,b+z,15.414,ink,mode,600,'sans',.395,'#fffae3')
 }
 if(detail){
    title(-1058,-1258,'草莓岛','STRAWBERRY');
    title(1194,-1290,'蓝莓岛','BLUEBERRY');
    pin('crestTop','云瀑主峰  540 m',-24,-65,red);
    pin('grottoPool','潮声石窟',-23,-48,red);
    pin('cliffWalk','听涛悬廊',-9,69);
    pin('karstWest','西湾埠  ·  地下河',-42,36,gem,14.7);
    pin('karstEast','泊云埠',-45,51,gem,14.3);
    pin('passCave10','星辉岩厅',-43,-54,green,14.1);
    pin('skyCrest','连山索道',-43,44);
    pin('mistLake','银涧瀑潭',-17,-50,red);
    pin('forest10Pine','林间松亭',-31,-4,green);
    pin('forest10Cape','青屿岬',-28,-68,green);
    pin('islet6','蜜柚屿',-26,49,gem);
    pin('islet7','弦月屿',-44,37,gem);
    pin('islet2','逐风屿',-23,-36,gem);
    pin('islet1','寒星屿',18,9,gem);
    pin('orchardPick','双莓采摘园',-11,9,green);
    pin('orchardKitchen','果酱厨房',24,-19);
    pin('lakeBoat10','星湾湖',19,-42,gem);
    pin('lakeGlass10','玻璃工坊',28,-9);
    pin('harborCay','燕尾洲',16,-50,gem);
    pin('harborEast','蓝莓西码头',10,-29);
    pin('lotC01','玩家工坊',-8,-41,green);
    pin('lotA01','自建宅地',24,-17,green);
    pin('harborHub','海风客运港',21,-68);
    pin('tide','海镜大酒店',10,-67,green);
    pin('hoodSquare','榕荫里',-14,30,green);
    pin('hoodGarden','琉光温室',14,-14);
    pin('nightGate','汐光集',30,-23,blue);
    pin('nightShow','逐浪灯阵',-17,27,blue);
    pin('canalNorth','晴川河',36,-81,blue);
    pin('canalLake','鹭影湖公园',-15,56,green);
    pin('airportRailCity','机场快线',12,-76,blue,14);
    pin('beachSurf','贝帆海滩',3,20,gem);
    pin('ferrySouth10','南岸艇埠',25,55);
    pin('islet4','绯珊屿',28,48,gem);
    pin('islet5','云帆屿',34,34,gem);
    pin('islet8','回澜屿',31,74,gem);
    pin('islet3','飞羽屿',-48,-103,gem);
    pin('hospital','双莓医院',-76,-35);
    pin('market','鲜市超市',32,-23);
    pin('bank','海湾银行',-8,-46);
    pin('mall','潮汐商场',16,-25);
    pin('portWexpo','中央港',27,-4);
    pin('palm','岩木温泉旅馆',-37,-54,green);
    pin('cove10','岚湾里  ·  商业街',-11,-84,red);
    pin('crescent','湾心酒店',22,-17,green);
    pin('A','草莓主宅',-41,-4,red);
    pin('wheel','月牙湾摩天轮',-24,25,red);
    pin('laguna','月澜湾观景酒店',-49,81,green);
    pin('splashFlow10','潮汐水庭',27,56,gem);
    pin('start','起点',24,7,red);
    pin('tea','海上茶厅',10,37);
    pin('islet9','雾松屿',33,-44,gem);
    pin('islet10','鲸沙屿',38,-43,gem)
 }else{
    title(-4044,-1588,'草莓岛','STRAWBERRY');
    title(3378,-4584,'蓝莓岛','BLUEBERRY');
    const towns=[
      [0,7,-27],[1,-9,-48],[2,4,-27],[3,20,39],[4,11,-39],[5,24,23],[6,-1,48],[7,17,38],[8,6,57],[9,31,15],
      [10,16,-25],[11,-30,-58],[12,31,-18],[13,19,-21],[14,21,-38],[15,11,-25],[16,-27,-31],[17,-42,36],[18,-35,15],
      [19,-14,48],[20,-20,49],[21,-10,33],[22,9,-28],[23,-18,-12],[24,-35,-13],[25,-14,-19],[26,14,-11],[27,-14,-31]
    ];
    for(let [i,dx,dy]of towns){
       const b=areas[i],p=xy(b.x,b.z);
       const q=[p[0]+dx,p[1]+dy],end=[q[0]+(dx>0?7:-7),q[1]];
       line([p,q,end],'#ffeacbc9',1.631);
       pt(...p,4.12,ink,cream,1.516);
       label(b.sign,end[0]+(dx>0?5:-5),end[1]+.39,14.516,ink,dx>0?'left':'right',600,'sans',0,'#fbf1d9')
    }
    pin('starDial10','望星湖  ·  月轮岛',-49,9,blue);
    pin('inclineRidge10','流晶西坡',-14,-52,blue);
    pin('pearlAquarium10','澜心海洋馆',-33,42,blue);
    pin('sqA1','澜弓双帆',28,-2,blue);
    pin('valeWing','蝶汀谷',25,36,green);
    pin('passCave10','穿山公路',-29,14,green,14.1);
    word([1338,-1516],'澜  江',-8,-2,'right');
    pin('skipStone100','镜山湖  ·  石漂湾',-2,39,red);
    pin('crestTop','云瀑主峰  540 m',-21,39,red);
    pin('start','月牙湾  ·  起点',-60,44,red);
    pin('azureBridge','蓝礁湾  ·  海上商圈',18,57,blue);
    pin('airportGate','双莓国际机场',65,32,blue);
    pin('airportOverlook10','风翼观机园',-19,26,green,14.2);
    pin('islet11','青牧屿',-2,-74,gem);
    pin('harborHub','中央港',14,-37);
    word('islet10','鲸沙屿',6,53);
    word('islet9','雾松屿',-5,61,'right')
 }
 const orient=(x,y)=>{
    label('N',x,y-40,17.55,ink,'center',600,'en',1.25);
    pt(x,y+1,22.617,'#fffaf0a5',ink,.781);
    line([[x,y-31],[x-9.795,y+21],[x,y+12],[x+9.795,y+21]],null,0,[],true);
    g.fillStyle=ink;g.fill();
    line([[x,y-31],[x,y+12],[x+9.795,y+21]],null,0,[],true);
    g.fillStyle='#608086';g.fill()
 };
 const cap=(x,y,d1,d2)=>{
    const h=detail?200:1000;
    const w=h*scale;
    line([[x,y],[x+2*w,y]],ink,1.889);
    for(let i of [0,1,2]){
       line([[x+w*i,y-6.7],[x+w*i,y+5.5]],ink,1.791);
       label([0,d1,d2][i]+'',x+w*i,y-19,13.219,ink,'center',600,'en',.34)
    }
 };
 // 最后绘制页眉和页脚。
 const key=(x,y,c,d,heading,des)=>{
    line([[x,y],[x+38.7,y]],c,2.278,d);
    label(heading,x+54,y+1.549,15.84,ink,'left',600);
    if(des)label(des,x+54,y+24.994,12.44,muted)
 };
 if(!detail){
    label('双莓岛',72,97,56,ink,'left',700,'title',6);
    label('TWIN BERRY ISLAND',76,146,11.823,red,'left',700,'en',2.91);
    line([[77,171],[271,171]],ink,1.06);
    label('澜江与山城',76,202,18.816,ink,'left',600,'sans',1.142);
    label('全境导览',77,239,14.61,muted,'left',500,'sans',1.258);
    label('100',1314,108,59,ink,'left',600,'en',-2);
    label('km²',1435,117,22.315,ink,'left',600,'en');
    label('陆地面积约一亿平方米',1320,165,16,muted,'left',500);
    label('28 个城镇      11 条离岛快艇航线',1320,197,15.71,muted,'left',500);
    pt(1325,228,3.89,'#145848','#efe9c4',1.16);
    label('林野公园     29 处入口',1343,229,15.2,ink,'left',600);
    label('M 搜「林间花园」找 21 处观鸟点',1320,260,15,muted,'left',500);
    orient(1618,116);
    key(82,1042,ink,[],'城际道路','浅色双线连接城镇与机场');
    key(82,1112,blue,[5,4],'水上航线','可在中央港和贝帆海滩上船');
    key(323,1042,red,[],'山海地标','主峰、大湖与海上平台');
    key(323,1112,orange,[4,3],'机场快线','从晴川东街上车');
    cap(1411,1163,'1','2 km');
    label('M   打开地图搜索地名',1410,1110,15.7,ink,'left',600);
    label('按游戏岸线、道路与海拔绘制。海面平台单列，未计入陆地面积。',84,1200,13.326,muted)
 }else{
    rectangle(0,0,W,93,'#f7f3e7');
    label('双莓湾',67,44,42,ink,'left',700,'title',4.1);
    line([[259,24],[259,67]],'#c5bda7',1.07);
    label('中央港与月牙湾',294,43,22.612,ink,'left',600,'sans',2.194);
    label('街区导览     /     02',1464,47,15.6,muted,'left',600);
    orient(1614,196);
    cap(1370,1185,'200','400 m');
    rectangle(50,1118,494,112,'#f6f5e9fd',11);
    key(74,1154,blue,[5,4],'离岛快艇');
    key(236,1154,ink,[4,3],'登山列车');
    key(396,1154,green,[],'酒店与公园');
    label('道路与航线按实际轨迹取样。按 M 搜索其他设施。',75,1200,14.237,ink)
 }
 return {canvas,name}
}
module.exports={mapImage};
