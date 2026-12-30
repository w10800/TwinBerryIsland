// River Gate · departmental floors. Only the shell and collider plan persist.
// All dimensions below are local metres relative to the centre of each lift.
const RiverOffices104=(()=>{
 'use strict';
 const {PI,sin,cos,abs,min,max,floor,round,hypot}=Math,TAU=2*PI,pair=[-1,1];
 const ivory=0xf3eddd,sand=0xdcc7a5,oak=0xb0845c,ink=0x142f40,steel=0x7c969b,tint=0xb1d4da,
       brass=0xbd965a,soil=0x493d34,chalk=0xe4e3da,lamp=0xffe3af;
 const {plain,brushed:metal,wool:cloth,travertine:stone,luminous:lit,oak:timber,softGlass:glass}=R8;
 const departments=[
   ['A',6,'水上交通集团','湾区排班 换乘衔接 客流预判 夜航班次 船队计划 渡口运营 游船服务 快线调度'],
   ['A',14,'澜江港务局','泊位调度 船舶动态 航标服务 轮渡引航 港池巡查 进港联络 拖轮协作 码头统筹 港口值班'],
   ['A',23,'海事测绘院','江道测深 海岸遥测 水下地貌 港池测量 数字海图 潮间带测量 海图校核 岸线档案 水文测站'],
   ['A',33,'海上气象中心','海风观测 降水观测 卫星云图 海况研判 风场分析 近岸预报 天气会商 航线气象 港湾播报'],
   ['A',42,'双帆船舶设计院','船型研发 流线设计 船舶内装 动力布置 船体结构 水翼试验 乘舱体验 涂装工作室 概念渡轮'],
   ['A',52,'双帆船舶设计院','试航评估 首制船展厅'],
   ['B',6,'海岬航运保险','货运承保 材料核验 货损勘察 远洋理赔 案卷复核 海运定损 客户咨询 保单归档'],
   ['B',14,'潮汐海洋研究所','浮标维护 水温观测 潮流记录 海水光学 波谱分析 海水采样 深海仪器 水团剖面 海湾观测站'],
   ['B',23,'飞汀文旅集团','江岸导览 文化路线 岛际游线 水上节事 博物策展 港湾夜游 文旅会展 海岛度假 城市漫步'],
   ['B',33,'江海影像中心','外景制片 航拍画面 纪录片组 画面校色 声画合成 港湾直播 摄影棚 影像典藏 风物采编 城市放映'],
   ['B',44,'飞汀文旅集团','邮轮会务 景观宴会']
 ];
 const studios=[
   ['青屿渡运','编排渡轮','catamaran',0x12666e,0xe5ac68],
   ['港务指挥','引船入泊','catamaran',0x23466c,0xeea047],
   ['海图工场','测绘暗礁','transit',0x38726b,0xacbf88],
   ['海风预报','校准风向','aerial',0x3f668e,0x97ccde],
   ['新船工坊','调整配载','catamaran',0x20505c,0xd27548],
   ['理赔会客','核对货单','case',0x614e49,0xcfaa72],
   ['深蓝仪器','定深采水','rosette',0x226f7d,0x72bcb5],
   ['江海行旅','编排行程','map',0xa1543c,0xe6b773],
   ['潮线影业','调焦取景','film',0x403957,0xb38b97]
 ];
 const records=[],places=[],locations=[],suites=[],resident=new Map();
 const names=['江景商街 · 帆船池','二层书廊 · 轻食','三层青年设计','四层味觉工场','花园与天窗'];
 const art=RiverOfficeArt104.put;
 let selected=null,base=null;
 const metrics={built:0,dropped:0,peak:0,live:0,liveBytes:0,peakBytes:0};
 function item(t,j){
   for(let i=0;i<departments.length;i++){
     const [id,start,agency,list]=departments[i],dep=list.split(' ')[j+1-start];
     if(id===t.id&&dep)return {agency,department:dep,type:[0,1,2,3,4,4,5,6,7,8,7][i]}
   }
   return null
 }
 // Intersect a horizontal slice with the actual hull. Both end sections
 // must contain the whole room, including the return on the leaning side.
 function limits(p,axis,l){
   const a=[];for(let i=0;i<p.length;i++){
     const u=p[i],v=p[(i+1)%p.length],q=u[axis],d=v[axis]-q;
     if(abs(d)<.000001)continue;
     const t=(l-q)/d;
     if(t>=-1e-7&&t<=1.0000001)a.push(u[1-axis]+(v[1-axis]-u[1-axis])*t)
   }
   return [min(...a),max(...a)]
 }
 function roomPlan(row,P,Q){
   const {type,seed}=row,a=P.map(([x,z])=>[x-row.x,z]),b=Q.map(([x,z])=>[x-row.x,z]);
   function span(axis,x0,x1){
     const ends=[a,b].flatMap(p=>[limits(p,axis,x0),limits(p,axis,x1)]);
     return [max(...ends.map(p=>p[0]))+.72,min(...ends.map(p=>p[1]))-.72]
   }
   const zones=[],h=row.height-.344;
   function add(kind,x,z,w,d,top,label,side=1){
     const r={kind,x,z,w,d,top,label,side,index:zones.length};zones.push(r);return r
   }
   // Common vertical wet riser, alternating conference bay and records room.
   const meeting=row.tower==='A'?-1:1;
   const narrow=meeting<0&&row.level>=34;
   const mx=meeting*(narrow?5.03:5.731);
   add('meeting',mx,-6.871,narrow?4.08:5.272,5.462,h,'会商室',meeting);
   add('wash',-meeting*3.785,-8.225,2.169,3.349,h,'盥洗室',-meeting);
   add('archive',-meeting*6.089,-8.225,2.276,3.349,h,'资料室',-meeting);
   add('lobby',-meeting*4.893,-4.222,3.933,1.414,1.11,'前厅等候',-meeting);
   add('console',0,4.011,4.547,1.752,2.51,studios[type][1]);
   // The open north bay follows the crown's narrowing projection.
   const [aft,front]=span(0,-3.275,3.275);
   const fz=max(7.27,front-1.686);
   add('window',0,fz,4.612,1.21,1.03,'临江客席');
   if(front>12.137){
     add('lounge',0,fz-1.762,1.792,.963,.477,'茶台')
   }
   if(aft< -13.11){
      add('supplies',0,aft+.61,min(5.73,-aft*.302),.803,2.242,'设备架');
      if(aft< -17.3)add('bench',0,(aft-11.71)*.5,4.77,1.463,1.04,'后勤工台')
   }
   for(let k of pair){
     const width=(z0,z1)=>span(1,z0,z1)[k<0?0:1]*k;
     const end=width(-1.074,4.19);
     const n=end>13.684?2:1;
     for(let j=0;j<n;j++){
       const depth=seed%3===0&&j===0?3.18:3.876;
       const u=3.806+j*5.161;
       const open=add('pod',k*(u+depth*.5),1.302+(j?.504:0),depth,3.416,1.345,'开放工位',k);
       open.seats=depth<3.5?2:4
     }
     if(end-(3.806+(n-1)*5.161+3.876)>1.701){
       add('plotter',k*(end-.684),1.435,.893,3.621,1.357,'辅助工台',k)
     }
     let reach=width(-8.22,-3.512);
     if(reach>11.118){
       const len=min(4.073,reach-9.67);
       add('bay',k*(9.413+.5*len),-5.92,len,4.563,2.515,'专用器械',k)
     }
     const v=width(5.264,8.732);
     if(v>7.44){
        const l=min(4.69,v-4.561);
        add('lab',k*(3.834+.5*l),6.903,l,1.419,1.981,'陈列与备品',k)
     }
     if(v>12.09)add('botany',k*(v-.813),6.72,1.354,1.332,1.913,'室内花园',k);
     if(reach>13.3)add('botany',k*(reach-.76),-3.235,1.218,1.216,1.612,'常绿植物',k);
     if(width(-12.641,-10.503)>10.59){
       add('server',k*8.463,-11.673,3.22,.832,2.241,'资料柜',k)
     }
   }
   row.zones=zones;row.mx=mx;row.front=fz;row.back=aft;
   row.stations=1+zones.filter(p=>p.kind==='pod').reduce((n,v)=>n+v.seats,0);
   row.rooms={hall:[0,-5.22],meeting:[mx,-5.296],wash:[-meeting*3.785,-7.471],archive:[-meeting*6.089,-7.471],desk:[0,2.13],window:[1.657,fz-1.423]};
   return row
 }
 function colliders(ctx,row){
   const box=(x,z,w,d,h,k,y=0)=>ctx.box(row.x+x,z,w,d,row.y+y,row.y+y+h,k);
   for(let k of pair)box(2.485*k,4.564,.271,.129,3.191,'post');
   for(let p of row.zones){
     const {kind,x,z,w,d,top:h}=p;
     if(['meeting','wash','archive'].includes(kind)){
       const door=kind==='meeting'?2.068:1.246;
       const e=(w-door)*.5;
       box(x,z-d*.5,w,.12,h,'partition');
       for(let k of pair){
         box(x+k*w*.5,z,.122,d,h,'partition');
         box(x+k*(door+e)*.5,z+d*.5,e,.118,h,'partition')
       }
       box(x,z+d*.5,door,.117,h-2.362,'partition',2.362);
       if(kind==='meeting'){
         box(x,z-.313,2.396,1.124,.801,'table');
         for(let k of pair)for(let j of pair)box(x+k*.68,z-.311+j*.975,.59,.618,.958,'seat')
       }else if(kind==='wash'){
         box(x-.402,z-.834,.633,.918,1.082,'seat');
         box(x+.532,z-1.162,.793,.772,1.009,'counter')
       }else{
         box(x,z-1.231,w-.162,.754,2.538,'case');
         box(x,z-.04,.592,.596,.954,'seat')
       }
     }else if(kind==='pod'){
       box(x,z,w,1.498,1.286,'table');
       for(let j of pair)if(p.seats===4||j===p.side)for(let k of pair)
          box(x+k*w*.247,z+j*1.153,.606,.596,.947,'seat')
     }else if(kind==='lobby'){
       box(x,z,w,d,1.096,'seat');box(x,-4.82,3.186,.09,2.255,'screen')
     }else if(kind==='bay'){
       box(x,z,w-.211,1.72,1.756,'case')
     }else box(x,z,w,d,h,kind==='window'||kind==='lobby'?'seat':kind==='console'?'counter':'case')
   }
 }
 // Training scenarios are fictional. No route, clock, account or inventory
 // data is edited. A completed exercise remains on the local console.
 function problem(row,run){
   const seed=row.seed+run*19,t=row.type;
   const ints=(m,k)=>floor(R8.hash(seed,k)*m);
   const count=[8,5,6,12,9,5,8,6,7][t],other=[2,2,4,4,5,3,4,2,5][t];
   const tx=ints(count,11),ty=ints(other,53);
   const route=['栖霞','白鹭','晴川','流晶','听涛','月牙'][ints(6,80)];
   const clock=m=>('0'+floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);
   const minute=435+ints(6,14)*30,travel=ty?13:21;
   const tide=Array.from({length:24},(_,i)=>i===tx+ty*6?2.2:3.1+ints(74,i+100)/10);
   const records=Array.from({length:5},(_,i)=>{const v=12+ints(51,i+123);
      return [v,v+(tx===i?[-3,2,-1][ty]:0),tx===i&&ty===2]});
   const cities=['花湾','天井','潮门','月桥','西堤','灯台'];
   const events=[
     ['班次','船型','安排船班',route+' 码头 '+clock(minute+tx*3+travel)+' 接驳，限用'+(ty?'快船':'慢船')],
     ['泊位','朝向','指挥靠泊',route+' 号靠 '+(tx+1)+' 号栈桥，船首朝'+(ty?'西':'东')],
     ['测线','断面','标记浅点','移动十字标至水深最小的格子'],
     ['风向','风速','校准风场','匹配虚线风矢，读数 '+tx*30+'° · '+(ty+1)*3+' m/s'],
     ['配载','舱位','复核平衡','调整两端压载，使横倾和纵倾归零'],
     ['卷宗','处理','复核签收','比对入库与到货数量，异常标记优先核损'],
     ['下放','取样瓶','锁定水层','找温差最大的界面，使用 '+(ty+1)+' 号采水瓶'],
     ['站点','班别','排入行程','为 '+cities[tx]+' 安排'+(ty?'日落':'上午')+'游览，保留取景时间'],
     ['横摇','焦距','拍摄封面','把白帆完整对齐四个金色取景角']
   ];
   const read=(x,y)=>[
      clock(minute+x*3)+' '+(y?'快船 13 分':'慢船 21 分')+' → '+clock(minute+x*3+(y?13:21)),
      (x+1)+' 号栈桥 · 船首朝'+(y?'西':'东'),
      '测线 '+(x+1)+' / 断面 '+(y+1)+' · '+(tide[x+y*6]||0).toFixed(1)+' 米',
      x*30+'° · '+(y+1)*3+' m/s',
      '横倾 '+(x-tx)+'° · 纵倾 '+(y-ty)+'°',
      '卷宗 '+(x+1)+' · '+['短装','溢装','核损'][y],
      (x+1)*5+' 米 · 温差 '+(x===tx?'4.1':(.2+ints(13,x)*.1).toFixed(1))+'°C · 瓶 '+(y+1),
      cities[x]+' · '+(y?'日落':'上午'),
      '平移 '+(x-3)+' 格 · '+(24+16*y)+' mm'
   ][t];
   return {count,other,tx,ty,events:events[t],tide,records,cities,read,minute,clock,
      x:(tx+1+ints(count-1,5))%count,y:(ty+1+ints(other-1,6))%other,done:false,run,t}
 }
 // One real, live data screen per occupied storey. The second plane shares
 // the same atlas and carries floor identification in the lift lobby.
 function graphics(r,a){
   const image=document.createElement('canvas');image.width=1152;image.height=1024;
   const g=image.getContext('2d'),tex=new T.CanvasTexture(image);tex.colorSpace=T.SRGBColorSpace;
   tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
   const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false});mat.name='双帆 · 当班画面';
   // Compose the entire floor in a single existing 1152×1024 atlas. The
   // shared work screen drives the presentation wall and the folding PC.
   const positions=[],coords=[],indices=[];
   function tile(x,y,z,w,h,top,bottom,yaw,left=0,right=675,tilt=0){
     const offset=positions.length/3;
     for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       const dx=i*w*.5,dy=j*h*.5,dz=dy*sin(tilt);
       positions.push(x+cos(yaw)*dx+sin(yaw)*dz,y+cos(tilt)*dy,z-sin(yaw)*dx+cos(yaw)*dz);
       coords.push((i<0?left:right)/1152,1-(j<0?bottom:top)/1024)
     }
     indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
   }
   function endAtlas(){
      const geo=new T.BufferGeometry();geo.setIndex(indices);
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
      geo.computeVertexNormals();
      R8.draw(a.group,geo,mat,'双帆 · 工作面与会务资料',false)
   }
   tile(0,1.931,4.486,3.903,1.588,2,474,PI,1,1151);
   tile(0,2.936,-6.832,2.871,.421,481,646,0);
   tile(0,2.936,4.503,3.668,.374,652,765,PI);
   const [ox,oz]=r.rooms.archive;
   tile(ox,1.368,oz-1.845,1.831,.397,777,1021,0);
   const mt=r.zones[0],mz=mt.z-.313,back=mt.z-mt.d*.5;
   tile(r.mx,1.779,back+.161,3.211,1.316,2,473,0,1,1151);
   tile(r.mx+mt.w*.5-.161,1.562,mt.z-.09,2.347,1.459,483,762,-PI/2,688,1147);
   tile(r.mx-.117,.926,mz-.119,.377,.215,3,473,0,2,1150);
   for(let [i,k] of pair.entries()){
     tile(r.mx+k*.668,.8151,mz+.316,.211,.273,780,1017,0,688+i*232,864+i*232,-PI/2);
     tile(r.mx+k*.678,.8151,mz-.327,.228,.258,780,1017,PI,688+(1-i)*232,864+(1-i)*232,-PI/2)
   }
   endAtlas();
   const rgb='#'+studios[r.type][3].toString(16).padStart(6,'0');
   const ice='#e5f3ed',gold='#ffce82',mid='#7cc6be',sea='#133345',dim='#376373';
   function text(s,x,y,n,c=ice,align='left',width=1030){
     g.font='600 '+n+'px "PingFang SC","Microsoft YaHei","Heiti TC","Arial Unicode MS",sans-serif';
     g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,width)
   }
   function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function line(pts,c=ice,w=3){
     g.beginPath();for(let j=0;j<pts.length;j++)g[j?'lineTo':'moveTo'](...pts[j]);
     g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.stroke()
   }
   function arc(x,y,R,c=dim,fill=false){
     g.beginPath();g.arc(x,y,R,0,TAU);
     if(fill){g.fillStyle=c;g.fill()}else{g.lineWidth=3;g.strokeStyle=c;g.stroke()}
   }
   // Each team's marker-board agenda has a different working diagram.
   // The paper sets are printed independently of the operating screen.
   function planning(){
     const n=r.seed;
     const pen='#155b63',hot='#b45338',grey='#58666b',pad='#f4f3e5';
     const [first,second,final]=[
       ['候船人数','换乘间隔','晚班试排'],
       ['泊位复查','引航顺序','交接记录'],
       ['核对水深','测线拼接','浅点复测'],
       ['风场会商','云图对照','午后播报'],
       ['船体纵倾','检查吃水','试航记录'],
       ['整理凭证','异议追踪','复核签收'],
       ['温度剖面','瓶号校对','汇总采样'],
       ['江岸踏勘','游线踩点','日落场次'],
       ['机位分镜','焦段测试','声音回放']
     ][r.type];
     const agenda=[first,second,final];
     const write=(v,x,y,h,c)=>{
        g.save();g.translate(x,y);g.rotate(-.022+.017*sin(y));
        g.fillStyle=c;g.textAlign='left';g.textBaseline='middle';
        g.font=h+'px "Kaiti SC","STKaiti","KaiTi","Heiti TC","Arial Unicode MS",sans-serif';
        for(let j=0;j<v.length;j++)g.fillText(v[j],j*h*1.011,1.4*cos(j*2.817+n),h);
        g.restore()
     };
     rect(682,477,470,547,pad);
     write(r.department+' · 会商',707,512,25,pen);
     line([[708,536],[835,533],[947,537],[1124,532]],pen,2);
     for(let i=0;i<3;i++){
        const h=569+i*55;
        line([[713,h-11],[730,h-10],[731,h+8],[712,h+10],[713,h-11]],grey,1.45);
        if(i===0)line([[710,h],[723,h+7],[737,h-17]],hot,3);
        write(agenda[i],747,h,24,i===2?hot:pen)
     }
     const drawLine=(pts,color=pen,w=3)=>line(pts.map(([x,y])=>[1009+x,639+y]),color,w);
     if(r.type===0||r.type===7){
        const a=[[-94,41],[-51,-47],[-8,-18],[46,-73],[95,28]];
        drawLine(a);for(let [u,v] of a)arc(1009+u,639+v,6,hot,true);
        drawLine([[72,19],[96,33],[101,8]],hot)
     }else if(r.type===2||r.type===6){
        for(let i=0;i<4;i++)drawLine(Array.from({length:25},(_,j)=>[-88+8*j,28+i*9-34*cos(j*.32+.23*i+n)-18*i]),i===2?hot:pen,2);
        drawLine([[12,-79],[14,51]],hot);arc(1023,644,14,hot)
     }else if(r.type===3){
        for(let i=1;i<=3;i++)arc(1015,626,i*24,pen);
        drawLine([[6,-13],[66,-85],[62,-61]],hot,4);drawLine([[51,-83],[66,-85]],hot);
        drawLine([[-87,-13],[96,-13]],grey,1)
     }else if(r.type===8){
        for(let s of pair)for(let j of pair)drawLine([[92*s,29*j],[92*s,69*j],[49*s,69*j]]);
        arc(1011,640,39,hot);arc(1011,640,9,hot,true)
     }else if(r.type===5){
        for(let i=0;i<4;i++){
           const x=-87+49*i;
           drawLine([[x,39],[x,-41+i*15],[x+31,-41+i*15],[x+31,39],[x,39]],i===2?hot:pen,2)
        }
        arc(1038,647,33,hot)
     }else{
        drawLine([[-99,4],[89,3],[56,47],[-61,48],[-99,4]]);
        drawLine([[-41,1],[-43,-36],[23,-37],[51,4]]);
        drawLine([[0,-37],[0,-64],[23,-63]],hot);
        drawLine([[-95,29],[101,27]],hot,2)
     }
     text('→   '+(r.type===6?'采样台':studios[r.type][1]),908,733,19,hot,'left',204);
     for(let j=0;j<2;j++){
       const x=685+j*232;
       rect(x,776,184,247,'#f5f0dc');rect(x+9,788,166,26,rgb);
       text(j?second:first,x+15,801,16,ice,'left',145);
       for(let k=0;k<4;k++)rect(x+11,829+k*9,148-19*(k%3),3,'#76847e');
       if(j)for(let a=0;a<6;a++)rect(x+15+25*a,941-56*R8.hash(n,a),16,13+56*R8.hash(n,a),a%2?rgb:hot);
       else line(Array.from({length:16},(_,i)=>[x+11+i*10,918-21*sin(i*.74+n)-i*2]),rgb,5);
       for(let i=0;i<3;i++)rect(x+11,960+i*11,114-i*12,3,grey);
       text(r.id,x+151,998,14,grey,'center',40)
     }
   }
   planning();
   g.save();g.scale(.587,1);
   rect(0,475,1152,294,rgb);text(r.id,54,559,94,gold);
   text(r.department,1063,556,82,ice,'right',702);
   rect(0,646,1152,126,sea);text(r.agency+'     /     '+r.department,576,708,57,ice,'center');
   g.restore();
   // Signed field notes, laid out on the fourth band of the shared atlas.
   // The diagram, project coordinates and run log belong to this exact room.
   function fileNote(p){
     const n=r.seed,rx=R8.hash(n,21),rz=R8.hash(n,p.run+3);
     rect(0,770,1152,254,'#f3efdf');
     rect(0,770,14,254,rgb);
     text(r.id+'   '+r.department,54,817,47,rgb,'left',608);
     text('飞汀湾  /  '+r.agency,54,881,32,sea,'left',572);
     text('第 '+(1+p.run)+' 班   ·   '+(p.done?'已归档':'待复核'),54,961,33,rgb);
     rect(638,783,489,226,rgb);
     for(let j=0;j<7;j++){
        line(Array.from({length:38},(_,i)=>[651+i*12.52,835+17*j+25*sin(i*.171+rx*3+j*.492)+14*cos(i*.44+rz*6+j*.264)]),j===3?gold:'#89b2b0',2)
     }
     const u=700+rx*338,v=836+rz*116;
     arc(u,v,32,'#f4d784');arc(u,v,6,ice,true);
     line([[u-49,v],[u+49,v]],ice,2);line([[u,v-46],[u,v+46]],ice,2)
   }
   function draw(p){
     g.save();g.scale(.587,1);fileNote(p);g.restore();

     const {t,x,y,tx,ty}=p;
     rect(0,0,1152,476,sea);
     rect(0,0,1152,76,rgb);
     text('0'+(t+1)+'   /   '+studios[t][1],31,39,39);
     text(r.id+'    ·    '+r.department,1119,39,34,gold,'right');
     const blue='#65babc';
     if(t!==5)for(let i=0;i<10;i++)line([[43+i*119,102],[43+i*119,371]],'#204454',2);
     if(t===0){
        for(let j=0;j<2;j++){
           const z=147+135*j;
           text(j?'快船':'慢船',45,z,31,ice);
           line([[164,z],[1091,z]],mid,4);
           for(let i=0;i<8;i++){
              const u=198+i*123;
              arc(u,z,x===i&&j===y?19:9,x===i&&j===y?gold:ice,true);
              text(p.clock(p.minute+i*3+(j?13:21)),u,z+44,26,x===i&&j===y?gold:ice,'center')
           }
        }
     }else if(t===1){
        for(let i=0;i<5;i++){
           const u=142+i*218;
           rect(u-82,133,166,29,x===i?gold:dim);text(i+1,u,114,24,ice,'center');
           for(let k of pair)rect(u+85*k-6,132,12,184,dim);
           if(x===i){
              const dir=y?-1:1;
              line([[u-58*dir,223],[u+22*dir,223],[u+69*dir,255],[u+22*dir,289],[u-58*dir,289],[u-58*dir,223]],gold,7);
              rect(u-36*dir-10,239,21,32,ice)
           }
        }
     }else if(t===2){
        for(let j=0;j<4;j++)for(let i=0;i<6;i++){
           const u=i*177+47,v=j*67+101,reading=p.tide[i+j*6],on=x===i&&y===j;
           rect(u,v,169,61,on?gold:reading>6?'#316172':'#347c80');
           text(reading.toFixed(1),u+84,v+31,34,on?sea:ice,'center')
        }
     }else if(t===3){
        const u=295,v=236;
        for(let j=1;j<=4;j++)arc(u,v,33*j);
        for(let j=0;j<12;j++)line([[u,v],[u+132*sin(j*PI/6),v-132*cos(j*PI/6)]],dim,2);
        function needle(i,j,c,w){
          const dx=sin(i*PI/6),dy=-cos(i*PI/6),X=u+33*(j+1)*dx,Y=v+33*(j+1)*dy;
          line([[u,v],[X,Y]],c,w);arc(X,Y,9,c,true)
        }
        g.setLineDash([8,6]);needle(tx,ty,ice,6);g.setLineDash([]);needle(x,y,gold,4);
        text('风场切片',554,137,32);
        for(let j=0;j<4;j++)line(Array.from({length:51},(_,i)=>[546+10*i,195+j*42+18*sin(i*.172+j+.212*x)]),j===y?gold:blue,4)
     }else if(t===4){
        for(let j=0;j<2;j++){
           const u=304+544*j,K=j?(y-ty):(x-tx);
           line([[u-209,246],[u+209,246]],blue,4);
           line([[-171,-34],[-91,44],[116,44],[171,-34],[-171,-34]].map(([a,b])=>[u+a,216+b+.199*K*a]),gold,6);
           for(let i=0;i<4;i++)rect(u-118+i*66,201+(-116+i*66)*K*.199,52,29,i%2?blue:ice);
           text(j?'纵倾':'横倾',u,346,27,ice,'center')
        }
     }else if(t===5){
        for(let j=0;j<5;j++){
           const a=51+212*j,on=x===j,[n,q,b]=p.records[j];
           rect(a,113,196,228,on?gold:dim);
           text('0'+(j+1),a+18,143,31,on?sea:ice);
           text('入库 '+n,a+17,213,31,on?sea:ice);text('到货 '+q,a+17,259,31,on?sea:ice);
           if(b)text('封签破裂',a+17,309,28,on?sea:gold)
        }
     }else if(t===6){
        for(let j=0;j<8;j++){
           rect(213,99+34*j,112+(j===tx?597:48*(j%3)),26,j===x?gold:j===tx?ice:mid);
           text((j+1)*5+' m',158,114+34*j,21,j===x?gold:ice,'right')
        }
        for(let j=0;j<4;j++){
           const x=969+88*(j%2),v=169+121*floor(j/2);
           arc(x,v,33,y===j?gold:dim,true);text(j+1,x,v,32,y===j?sea:ice,'center')
        }
     }else if(t===7){
        const route=p.cities.map((u,i)=>[116+i*183,171+98*sin(.4+i*1.32)**2]);
        line(route,mid,5);route.forEach(([u,v],i)=>{
           arc(u,v,x===i?21:9,x===i?gold:ice,true);text(p.cities[i],u,v+57,32,x===i?gold:ice,'center')
        });
        arc(1035,131,y?40:24,y?'#f39968':gold,true)
     }else{
        function frame(x,y,c,w){
           const u=572+(x-3)*84,v=229,r=68+y*17;
           for(let k of pair)for(let j of pair){
             const x0=u+1.366*r*k,y0=v+r*j;
             line([[x0-37*k,y0],[x0,y0],[x0,y0-31*j]],c,w)
           }
           return [u,v,r]
        }
        const [u,v,r]=frame(tx,ty,gold,4);
        line([[u-.976*r,v+.43*r],[u-.163*r,v-.68*r],[u+.49*r,v+.43*r],[u-.976*r,v+.43*r]],ice,5);
        line([[u-r,v+.61*r],[u+r,v+.61*r]],blue,6);frame(x,y,mid,8)
     }
     rect(0,389,1152,87,p.done?'#216457':rgb);
     text(p.done?'完成 · '+p.read(x,y):p.read(x,y),574,433,39,p.done?ice:gold,'center',1105);
     tex.needsUpdate=true
   }
   return {draw,texture:tex,material:mat}
 }
 // A restrained night wash from the actual task lights and the two
 // continuous coves. Reuse the finish and its texture uniforms per material.
 const workingMaterials=new Map();
 function glow(base){
   if(workingMaterials.has(base))return workingMaterials.get(base);
   const m=base.clone(),start=base.onBeforeCompile;
   m.name='澜弓 · '+base.name;m.userData.islandLight=true;
   m.customProgramCacheKey=()=>'lanbow104/'+base.name;
   m.onBeforeCompile=(s,...a)=>{
      start.call(m,s,...a);
      s.uniforms.lanbowEvening=nightMix;
      s.vertexShader='varying vec3 lane104;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lane104=position;');
      s.fragmentShader='varying vec3 lane104;uniform float lanbowEvening;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float x104=abs(lane104.x),z104=lane104.z;
        float axis104=exp(-2.4*abs(x104-1.36))*(1.-smoothstep(4.1,5.28,abs(z104+1.69)));
        float desk104=smoothstep(2.97,4.61,x104)*exp(-.64*abs(z104-1.332));
        float glow104=exp(-.48*length(vec2(x104,z104-3.67)));
        float task104=.153+.451*axis104+.419*desk104+.42*glow104;
        float meetingX=abs(x104-5.41),meetingZ=abs(z104+6.871);
        float room104=(1.-smoothstep(2.1,2.78,meetingX))*(1.-smoothstep(2.4,2.88,meetingZ));
        float central104=exp(-.95*length(vec2(meetingX,z104+7.184)));
        float led104=exp(-1.82*abs(meetingX-2.175))*(.27+.72*smoothstep(.2,2.981,lane104.y));
        float skirt104=exp(-5.1*abs(lane104.y-.299)-2.81*abs(meetingX-2.3));
        task104+=room104*(.193+.73*central104+.85*led104+.57*skirt104);
        reflectedLight.indirectDiffuse+=room104*vec3(.988,.804,.593)*diffuseColor.rgb*(.08+.18*central104+.143*led104);
        vec3 lamp104=mix(vec3(.935,.948,1.),vec3(1.,.803,.57),.217+.647*lanbowEvening);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*lamp104*(.169+.809*lanbowEvening)*task104;
        reflectedLight.directSpecular*=.82;
      `)
   };
   workingMaterials.set(base,m);return m
 }
 function vessel(q,x,y,z,profile,col,mat,n=16){
   const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(max(.00015,r),h)),n);
   q.primitive(g,x,y,z,1,1,1,col,mat);g.dispose()
 }
 function build(r){
   const group=R8.group(r.id+' · '+r.department,base,r.x,r.y,0);
   const suite={group,row:r,extra:[],meter:0};
   const m=R8.model(group,false),H=r.height-.344;
   const [,job,prop,c,gold]=studios[r.type],tone=[0xd3d7cf,0xd7cdc1,0xced6d3][r.seed%3];
   const b=(x,y,z,w,h,d,a,M=plain,angle=0)=>m.panel(x,y,z,w,h,d,a,M,0,angle?[0,angle,0]:null);
   const disc=(x,y,z,w,h,a,M=plain,n=14)=>m.disc(x,y,z,w,h,a,M,n);
   const pin=(a,b,r,c=steel,M=metal,k=6)=>m.pole(a,b,r,c,M,k);
   const detail=(name,x,y,z,s=1,a=0)=>art(m,name,x,y,z,s,a,c);
   function plant(x,z,r=.443){
      disc(x,.293,z,r,.586,ivory,stone,13);disc(x,.593,z,r*.955,.021,soil,timber);
      for(let i=0;i<17;i++){
        const t=i*2.4+z,s=.49+.48*R8.hash(i,r.seed),p=(u,q)=>[x+r*(u*cos(t)+q*sin(t)),.602+s*(1.122*u-.21*u*u),z+r*(u*sin(t)-q*cos(t))];
        for(let j of pair){
          m.face(p(0,0),p(.482,j*.179),p(.945,j*.212),p(.694,0),j>0?0x4d8667:0x32634f,plain);
          m.face(p(.694,0),p(.945,j*.212),p(1.43,0),p(1.16,0),j>0?0x79a569:0x5c8b65,plain)
        }
      }
   }
   function casework(x,z,w,d,h,n,front=1){
      b(x,.073,z,w-.106,.146,d-.082,ink,timber);
      b(x,h*.5+.051,z,w,h-.109,d-.09,oak,timber);
      b(x,h-.021,z,w+.022,.042,d,ivory,stone);
      const v=z+front*(d*.5-.014);
      for(let i=0;i<n;i++){
        const u=x+w*((i+.5)/n-.5);
        b(u,h*.5+.038,v,w/n-.015,h-.191,.03,i%3?r.type===5?0x8c7661:c:tone,timber);
        b(u,min(h-.16,1.226),v+.021*front,min(.265,w/n*.42),.023,.027,brass,metal)
      }
   }
   function file(x,y,z,w,d,count){
      for(let i=0;i<count;i++){
        const u=x-w*.5+(i+.5)*w/count,h=.213+.117*R8.hash(i,r.seed+count);
        b(u,y+h*.5,z,w/count-.007,h,d,[c,ivory,ink,gold,steel][(i+r.seed)%5],cloth);
        b(u,y+h*.69,z+d*.5+.002,w/count*.623,.027,.004,i%2?gold:chalk)
      }
   }
   function bench(x,z,w,d,col){
      b(x,.187,z,w-.19,.363,d-.195,0x786452,timber);
      for(let j of pair){
        b(x+j*(w-.084)*.245,.421,z,(w-.094)/2,.177,d-.09,col,cloth);
        b(x+j*(w-.31)*.5,.53,z,.221,.223,d-.136,col,cloth)
      }
      b(x,.676,z-d*.367,w-.087,.552,.196,col,cloth);
      for(let j of pair)b(x+j*(w-.962)*.5,.684,z-.198,.462,.347,.202,j>0?gold:ivory,cloth,.186*j);
      b(x,.122,z+d*.377,w-.227,.025,.024,brass,metal)
   }
   function desk(x,z,w,d,h=.761){
      b(x,h-.037,z,w,.074,d,0xc39569,timber);
      for(let k of pair){
         b(x+k*(w/2-.146),.376,z,.067,.711,d-.218,steel,metal);
         b(x+k*(w/2-.146),.025,z,.154,.05,d-.122,ink,metal)
      }
      b(x,.593,z,w-.147,.114,.093,ink,metal)
   }
   function screen(x,z,k,w=.673){
      b(x,.778,z,.23,.024,.181,steel,metal);
      b(x,.915,z,.067,.297,.053,steel,metal);
      b(x,1.119,z,w,.391,.049,ink);
      b(x,1.124,z+k*.026,w-.037,.342,.009,0x173743);
      b(x,1.24,z+k*.032,w-.073,.033,.004,0x7cc8ce,lit);
      for(let a=0;a<5;a++){
         const u=x+w*(a-2)*.138,h=.031+.143*R8.hash(r.seed+a,round(x*7));
         b(u,1.011+h*.5,z+k*.032,.043,h,.005,a%2?0x498e99:gold)
      }
      b(x,.78,z+k*.31,.386,.024,.132,ink);
      for(let j=0;j<3;j++)b(x,.794,z+k*(.271+j*.037),.35,.005,.023,steel);
      b(x+.266,.788,z+k*.309,.055,.04,.088,0x51646d)
   }
   function tray(x,y,z,w){
      b(x,y+.016,z,w,.032,.426,0x896143,timber);
      for(let i=0;i<4;i++){
         let a=x+(.5-(i+.5)/4)*w;
         b(a,y+.139,z,.141,.207,.143,i%2?c:ivory);
         b(a,y+.252,z,.133,.026,.139,brass,metal);b(a,y+.134,z+.074,.104,.036,.006,gold)
      }
   }
   function room(p){
      const {x,z,w,d,kind}=p,wet=kind==='wash',meet=kind==='meeting',door=meet?2.068:1.246;
      const e=(w-door)*.5,front=z+d*.5,back=z-d*.5;
      b(x,H*.5,back,w,H,.114,meet?c:tone,timber);
      for(let k of pair){
        const u=x+k*w*.5,v=x+k*(door+e)*.5;
        b(u,H*.5,z,.115,H,d,tone);
        b(v,.234,front,e,.468,.123,ink,metal);
        b(v,1.426,front,e,1.941,.051,wet?0xb1c5bd:tint,wet?plain:glass);
        b(v,1.279,front,e,.093,.069,wet?c:gold,metal);
        b(x+k*door*.5,1.184,front,.059,2.368,.134,brass,metal);
        b(u,1.172,front,.083,2.344,.142,ink,metal);
        b(v,.103,front+.062,e,.032,.02,gold,metal);
        if(meet)b(v,H*.5,front,.031,H,.064,steel,metal)
      }
      b(x,(H+2.36)*.5,front,w,H-2.36,.143,wet?c:ivory);
      b(x,2.353,front,door+.113,.062,.163,ink,metal);
      b(x,2.319,front+.028,door-.077,.014,.028,lamp,lit);
      // Stacked open folding leaf in its pocket, leaving the aisle unobstructed.
      const u=x-door*.5-.109;
      b(u,1.146,front-.266,.093,2.238,.507,wet?oak:steel,wet?timber:metal);
      b(u+.056,1.217,front-.307,.031,.416,.046,brass,metal);
      b(x,.009,front,door,.018,.167,steel,metal);
      if(meet){
         const t=z-.313,edge=w*.5,pat=r.type;
         const felt=[0x4c7b76,0x506a83,0x79a492,0x63869e,0x5b7a81,0x8b7061,0x4e8484,0xb27552,0x73728f][pat];
         const teak=pat===5||pat===8?0x80583e:0xb48660;
         const lightWood=pat===3||pat===6?0xd2c6ac:0xc4a483;
         const accent=[0xe0a456,0xe1a45e,0x94c59c,0xa5cde0,0xe5916d,0xdbad80,0x8fcbbd,0xf5c579,0xdaa1b8][pat];
         b(x,.009,z,w-.25,.016,d-.246,0xb8ada0,cloth);
         b(x,.018,t,3.329,.006,3.167,0x9a8975,cloth);
         b(x,.023,t,3.241,.005,3.087,0xaba391,cloth);
         for(let k of pair)for(let j=0;j<2;j++)b(x+k*(1.418+.066*j),.027,t,.023,.005,3.083,j?felt:lightWood,cloth);
         // The return vents and two indirect coves stay clear of the door head.
         for(let k of pair){
           const sx=x+k*(edge-.252),side=x+k*(edge-.074);
           b(sx,H-.078,z,.396,.155,d-.136,tone);
           b(sx-k*.143,H-.171,z,.073,.047,d-.173,ink,metal);
           b(sx-k*.116,H-.18,z,.033,.017,d-.192,lamp,lit);
           b(side,H-.24,z,.041,.066,d-.188,brass,metal);
           b(side,.154,z,.079,.268,d-.151,teak,timber);
           b(side,.338,z,.102,.087,d-.188,lightWood,timber);
           for(let i=0;i<10;i++){
              const u=z+(i-4.5)*.509;
              const panel=pat%3===0||i<2||i>=8||k>0;
              b(side-k*.013,1.493,u,.065,2.198,.493,panel?(i%2?0xc6beaf:0xbdb5a8):felt,cloth);
              b(side-k*.022,2.751,u,.046,.303,.493,i%2?teak:lightWood,timber);
              b(side-k*.061,1.482,u-.245,.039,2.208,.016,teak,timber)
           }
           for(let j of pair){
             for(let i=0;i<7;i++){
               b(side-k*.088,1.594,z+j*(1.725+.105*i),.056,2.428,.042,i===1?brass:teak,i===1?metal:timber)
             }
           }
           for(let i=0;i<7;i++)b(x+k*(1.705+i*(edge-1.797)/6),1.489,back+.093,.044,2.788,.064,i%2?teak:lightWood,timber);
           for(let j of pair){
              const u=x+k*(edge-.766),v=t+j*1.47;
              b(u,H-.014,v,.467,.028,.49,0x868781,metal);
              for(let i=-2;i<=2;i++)b(u,H-.032,v+i*.078,.374,.011,.031,ink,metal);
              disc(sx,H-.165,v,.076,.024,0xffe6ac,lit,12)
           }
         }
         // Wall panel, underside cable hatch, video camera and stereo bars.
         b(x,1.778,back+.086,3.356,1.456,.109,ink,metal);
         b(x,1.089,back+.131,3.24,.023,.048,steel,metal);
         for(let k of pair)b(x+k*1.642,1.775,back+.14,.051,1.418,.042,0x5e6062,metal);
         b(x,.991,back+.131,1.776,.108,.119,0x20292f,metal);
         for(let i=-6;i<=6;i++)b(x+.115*i,.991,back+.194,.055,.038,.012,steel);
         b(x,2.561,back+.126,.28,.127,.093,ink,metal);
         pin([x,2.56,back+.166],[x,2.56,back+.195],.046,steel,metal,13);
         pin([x,2.56,back+.193],[x,2.56,back+.208],.034,0x152735,metal,11);
         b(x,2.79,back+.182,3.621,.067,.181,oak,timber);
         b(x,2.754,back+.219,3.538,.019,.078,lamp,lit);
         // Magnetic marker board on the right, cut-metal map relief on the left.
         const whitewall=x+edge-.121,west=x-edge+.136;
         b(whitewall,1.562,z-.09,.058,1.548,2.431,steel,metal);
         b(whitewall-.062,.817,z-.091,.138,.039,2.49,oak,timber);
         for(let i=0;i<4;i++)pin([whitewall-.076,.853,z-.833+.205*i],[whitewall-.076,.853,z-.672+.205*i],.014,[ink,felt,0x953829,steel][i],plain,6);
         for(let i=0;i<3;i++)pin([whitewall-.031,2.219,z+.832+.062*i],[whitewall-.054,2.219,z+.832+.062*i],.023,i?felt:brass,metal);
         b(west,1.57,z,.052,1.587,2.854,0x45565c,metal);
         b(west+.032,1.57,z,.026,1.49,2.741,pat%3===2?0x1d374a:felt,cloth);
         for(let j=0;j<5;j++){
            const point=(a,h)=>[west+.051+j*.003,
                1.059+j*.209+.099*cos(a*8.6+j*.57+r.seed)+.068*sin(a*(7+pat)+r.seed*.8)+h,z-1.276+2.552*a];
            for(let i=0;i<20;i++){
              const a=i/20,u=(i+1)/20;
              m.face(point(a,0),point(a,.048),point(u,.048),point(u,0),j===2?accent:j%2?brass:ivory,j%2?metal:plain)
            }
         }
         pin([west+.072,1.964,z+.781],[west+.095,1.964,z+.781],.174,brass,metal,21);
         // Shaped meeting table: two bases, felt inlay, cable raceway and four seats.
         const shape=(i,h,s=1)=>{
            const a=TAU*i/32;
            return [x+1.195*s*Math.sign(cos(a))*Math.pow(abs(cos(a)),.48),h,t+.561*s*Math.sign(sin(a))*Math.pow(abs(sin(a)),.48)]
         };
         for(let j=0;j<32;j++){
            m.face(shape(j,.714),shape(j,.792),shape(j+1,.792),shape(j+1,.714),teak,timber);
            m.face(shape(j,.792),shape(j,.792,.964),shape(j+1,.792,.964),shape(j+1,.792),brass,metal)
         }
         for(let j=0;j<15;j++){
            const n=31-j;
            m.face(shape(n,.792,.964),shape(n-1,.792,.964),shape(j+1,.792,.964),shape(j,.792,.964),lightWood,timber);
            m.face(shape(j,.714),shape(j+1,.714),shape(n-1,.714),shape(n,.714),teak,timber)
         }
         for(let k of pair){
            b(x+k*.971,.37,t,.081,.702,.736,teak,timber);
            b(x+k*.971,.044,t,.147,.037,.827,steel,metal);
            for(let j of pair)detail('chair',x+k*.68,.026,t+j*.975,.928,j<0?0:PI)
         }
         b(x,.64,t,1.91,.084,.092,ink,metal);
         b(x,.796,t,1.674,.008,.143,0x594036,timber);
         for(let k of pair){
            b(x+k*.641,.805,t,.349,.019,.109,steel,metal);
            b(x+k*.641,.813,t,.237,.008,.021,ink,metal);
            for(let j of pair){
               const u=x+k*.673,v=t+j*.326;
               b(u,.798,v,.288,.012,.336,j===1?felt:0x9f744a,cloth);
               b(u,.809,v,.233,.011,.282,ivory,plain);
               pin([u+k*.121,.821,v-.119],[u+k*.121,.821,v+.062],.006,brass,metal);
               b(u+k*.121,.83,v-.078,.009,.01,.081,ink,metal);
               const w=x+k*.937,d=t+j*.189;
               disc(w,.797,d,.076,.01,teak,timber);
               vessel(m,w,.802,d,[[.043,0],[.053,.013],[.057,.105],[.052,.105],[.046,.018],[0,.018]],0xd8ebdf,glass,11);
               disc(w,.865,d,.046,.005,0x75abb6,glass,10);
               vessel(m,w,.907,d,[[.052,0],[.057,0],[.057,.003]],ivory,metal,11)
            }
         }
         const u=x-.117;
         b(u,.808,t+.023,.389,.031,.236,steel,metal);
         for(let i=0;i<6;i++)b(u,.826,t-.058+i*.024,.347,.004,.017,ink);
         b(u,.926,t-.136,.404,.245,.021,ink,metal);
         b(u,.81,t-.112,.411,.042,.087,0x667777,metal);
         // Water carafe, stopper, personal microphone and a ceiling beamformer.
         const jug=x+.345;
         disc(jug,.796,t-.27,.123,.008,teak,timber,15);
         vessel(m,jug,.8,t-.27,[[.069,0],[.088,.019],[.083,.204],[.041,.251],[.038,.318],[.047,.334],[.039,.34],[.03,.323],[.032,.252],[.074,.195],[.077,.021],[0,.021]],0xc0e0e0,glass,13);
         disc(jug,.888,t-.27,.072,.134,0x6ba7ae,glass,13);
         disc(jug,1.135,t-.27,.036,.031,teak,timber,13);
         disc(x+.33,.811,t+.062,.094,.031,ink,metal);
         disc(x+.33,.832,t+.062,.076,.012,0x527d7e,metal);
         for(let i=0;i<9;i++){
           const a=i*TAU/9;
           disc(x+.33+.054*cos(a),.84,t+.062+.054*sin(a),.006,.004,ink,metal,5)
         }
         m.pipe([[x+.33,.841,t+.062],[x+.33,.984,t+.071],[x+.321,1.009,t+.102],[x+.31,1.056,t+.139]],.006,ink,metal,5,6);
         pin([x+.31,1.051,t+.138],[x+.29,1.086,t+.169],.014,ink,metal,9);
         for(let k of pair){
            for(let j of pair)pin([x+k*.828,H,t+j*.189],[x+k*.828,2.521,t+j*.189],.009,brass,metal);
            b(x,2.524,t+k*.189,1.836,.094,.083,brass,metal);
            b(x,2.474,t+k*.189,1.777,.013,.054,lamp,lit);
            b(x+k*.879,2.522,t,.078,.092,.333,brass,metal);
            for(let i=0;i<9;i++)b(x+(i-4)*.419,H-.044,t+1.633*k,.266,.088,1.088,i%3?tone:felt,cloth)
         }
         b(x,2.55,t,1.624,.031,.336,tone,cloth);
         disc(x,2.494,t,.122,.087,ink,metal,16);
         disc(x,2.449,t,.089,.013,steel,metal,16)
      }else if(wet){
         const q=x+.532,v=z-1.16;
         casework(q,v,.752,.681,.824,2);
         disc(q,.867,v,.199,.081,whiteStone,plain);
         disc(q,.909,v,.172,.009,0x8badad);
         m.pipe([[q+.157,.827,v-.18],[q+.157,1.117,v-.18],[q+.074,1.136,v-.083],[q+.056,1.098,v-.035]],.014,steel,metal,6,9);
         b(q,1.682,back+.088,.736,.89,.039,steel,metal);
         b(q,1.676,back+.121,.662,.822,.015,tint,glass);
         b(q,2.172,back+.147,.671,.037,.058,lamp,lit);
         const t=x-.402;
         disc(t,.22,z-.741,.216,.438,ivory,plain);
         b(t,.462,z-.789,.463,.056,.563,whiteStone);
         b(t,.633,z-1.163,.451,.744,.207,whiteStone);
         b(t,.922,z-1.049,.16,.066,.026,steel,metal);
         for(let j=0;j<4;j++)b(x,.008,z-.941+j*.486,w-.141,.012,.016,0x9cb2af);
         for(let k of pair)disc(x+.133*k,2.63,front+.096,.047,.099,k>0?gold:steel,metal,7)
      }else{
         desk(x,z-1.231,w-.162,.723);
         detail('chair',x,.001,z-.04,.96,PI);
         for(let y of [1.788,2.209]){
            b(x,y,back+.324,w-.199,.047,.447,oak,timber);
            file(x,y+.026,back+.352,w-.311,.298,11)
         }
         for(let k of pair)b(x+k*(w-.221)*.5,1.648,back+.336,.064,1.753,.479,oak,timber);
         b(x,1.372,z-1.134,1.934,.496,.068,ink,metal);
         b(x,1.003,z-1.134,.068,.353,.068,steel,metal);
         b(x,.814,z-1.134,.314,.109,.132,steel,metal);
         b(x,.776,z-.973,.517,.027,.135,ink);
         for(let j=0;j<3;j++)b(x,.791,z-1.01+j*.042,.482,.005,.027,steel);
         for(let j=0;j<3;j++)b(x-.647,.784+j*.042,z-1.138,.316,.04,.426,j%2?c:tone,cloth,.19*j);
         b(x,1.745,z-1.177,1.763,.021,.038,lamp,lit)
      }
   }
   const whiteStone=0xf3f3ea;
   function specimen(q,name,x,y,z,scale=1){
      if(!['film','case','map'].includes(name)){
         art(q,name,x,y,z,scale,0,c);return
      }
      if(name==='case'){
        for(let k of pair){
           q.panel(x+.303*k*scale,y+.173*scale,z,.534*scale,.342*scale,.443*scale,k>0?c:oak,timber);
           for(let j of pair)q.panel(x+(.303*k+.145*j)*scale,y+.182*scale,z,.032*scale,.366*scale,.466*scale,brass,metal);
           q.panel(x+.303*k*scale,y+.231*scale,z-.225*scale,.153*scale,.053*scale,.009*scale,ivory)
        }
      }else if(name==='film'){
         for(let k of pair)q.pole([x+.174*k*scale,y+.397*scale,z-.142*scale],[x+.174*k*scale,y+.397*scale,z+.139*scale],.163*scale,steel,metal,12);
         q.panel(x,y+.146*scale,z,.577*scale,.29*scale,.433*scale,ink);
         q.pole([x,y+.144*scale,z-.243*scale],[x,y+.144*scale,z-.335*scale],.119*scale,brass,metal,14);
         q.pole([x,y+.144*scale,z-.335*scale],[x,y+.144*scale,z-.347*scale],.094*scale,0x254661,plain,14)
      }else{
         for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
            const h=scale*(.082+.222*R8.hash(i,j+r.seed));
            q.panel(x+.131*scale*i,y+h*.5,z+.134*scale*j,.124*scale,h,.128*scale,i===0?gold:j>0?c:ivory)
         }
      }
   }
   function field(p){
      const {x,z,w,side:k}=p;
      // Set a service aisle round the equipment. The operating side of
      // each model faces the lift, and the electrical chase stays behind.
      const y=.843,v=z+.482;
      const strip=(x1,y1,z1,x2,y2,z2,col,a=.012)=>pin([x1,y1,z1],[x2,y2,z2],a,col,metal,5);
      function plinth(){
         b(x,y+.023,z,w-.343,.046,1.011,ink,metal);
         b(x,y+.053,z,w-.418,.017,.943,0x356475,plain)
      }
      if(r.type===0){
         if(k===1){
            plinth();
            detail('catamaran',x,y+.063,z,.929);
            for(let j of pair){
              b(x+1.25*j,y+.139,z,.154,.163,.81,tone,stone);
              for(let i=-1;i<=1;i++)disc(x+1.25*j,y+.266,z+i*.293,.043,.114,brass,metal,8)
            }
         }else{
            b(x,y+.123,z,w-.348,.247,.908,c,metal);
            for(let i=-2;i<=2;i++){
               const u=x+i*.481;
               b(u,y+.276,z,.421,.069,.664,ivory);
               b(u,y+.581,v,.371,.539,.037,ink);
               for(let j=0;j<4;j++)b(u-.035,y+.411+.108*j,v-.022,.154+.112*R8.hash(i,j+r.seed),.018,.008,j===3?gold:0x87cfc2,lit);
               b(u,y+.303,v,.037,.164,.041,steel,metal)
            }
         }
      }else if(r.type===1){
         // Chart radar: coaming, three bearing rings, sweep and ship returns.
         for(let i of [-1,0,1]){
           const u=x+1.027*i,Z=v-.141*abs(i);
           b(u,1.473,Z,.996,.875,.073,ink,metal);
           b(u,1.476,Z-.044,.919,.814,.022,0x123538);
           b(u,.949,Z,.117,.226,.144,steel,metal);
           for(let h=1;h<=3;h++)for(let j=0;j<24;j++){
             const a=TAU*j/24,b=a+TAU/24,R=.126*h;
             strip(u+R*cos(a),1.48+R*sin(a),Z-.059,u+R*cos(b),1.48+R*sin(b),Z-.059,0x72a5a3,.0037)
           }
           let H=(r.seed+i)*.793;
           pin([u,1.48,Z-.063],[u+.363*cos(H),1.48+.363*sin(H),Z-.063],.008,0x90dcc0,lit,4);
           for(let j=0;j<5;j++)b(u+.303*cos(j*2.165+H),1.48+.263*sin(j+H),Z-.068,.043,.018,.01,j?0x80cca5:gold,lit)
         }
         for(let j of pair)disc(x+j*.503,.897,z-.256,.122,.106,steel,metal)
      }else if(r.type===2){
         // Stacked sounding profiles and an optical station with three feet.
         b(x-.315,y+.033,z,2.081,.066,1.024,0x184363);
         for(let j=0;j<21;j++){
            const u=x-1.297+j*.097;
            for(let a of pair){
               const h=.229+.266*cos(j*.24+r.seed)*cos(j*.24+r.seed)+.108*a;
               b(u,y+.067+h*.5,z+a*.229,.085,h,.452,j%3===0?0x9fcbc4:a===1?0x52889a:0x306575)
            }
            if(!(j%4))strip(u,y+.668,z-.42,u,y+.669,z+.42,brass,.007)
         }
         detail('transit',x+1.17,y,z,.985,PI)
      }else if(r.type===3){
         detail('aerial',x-.883,y,z,1.115);
         const u=x+.635;
         disc(u,y+.072,z,.365,.144,steel,metal);
         disc(u,1.282,z,.071,.624,steel,metal);
         for(let i=-1;i<=1;i++)b(u+.277*i,1.549,z,.068,.226,.055,brass,metal);
         // Sixteen shallow annular chords form a receiver dish tilted skyward.
         const vertex=(a,r)=>[u+.508*r*cos(a),1.614+.19*r*r+.167*r*sin(a),z+.418*r*sin(a)];
         for(let j=0;j<16;j++){
            const a=TAU*j/16,b=TAU*(j+1)/16;
            m.face(vertex(a,.115),vertex(b,.115),vertex(b,1),vertex(a,1),j%4?ivory:gold,metal);
            if(j%4===0)pin(vertex(a,1),[u,2.127,z],.013,steel,metal)
         }
         disc(u,2.127,z,.086,.093,ink,metal)
      }else if(r.type===4){
         // Half-model in a dry dock. Spaced timber frames follow the
         // displacement curve rather than a rectangular bounding box.
         plinth();
         for(let j=0;j<17;j++){
            const u=x-1.236+.154*j,w=.438-.297*Math.pow((j-8)/8,2);
            b(u,y+.108,z,.048,.1,.89,brass,metal);
            for(let s of pair){
               strip(u,1.017,z,u,1.117,z+w*.733*s,oak,.033);
               strip(u,1.117,z+w*.733*s,u,1.382,z+w*s,oak,.033);
               strip(u,1.382,z+w*s,u,1.523,z+w*s,oak,.033)
            }
         }
         strip(x-1.301,1.018,z,x+1.313,1.018,z,brass,.032)
      }else if(r.type===5){
         for(let j=0;j<3;j++){file(x,.861+j*.374,z,w-.422,.332,15);b(x,1.217+j*.374,z,w-.243,.037,.517,oak,timber)}
         for(let s of pair)b(x+s*(w/2-.141),1.401,z,.067,1.133,.592,oak,timber)
      }else if(r.type===6){
         if(k>0){
           detail('rosette',x+.65,y,z,.976);
           b(x-.744,1.285,z,1.26,.061,.526,steel,metal);
           for(let j of pair)b(x-.744+j*.581,1.068,z,.059,.479,.517,steel,metal);
           for(let j=0;j<4;j++){
             const u=x-1.146+j*.268;
             disc(u,1.523,z,.098,.418,0x9ec5c9,glass,12);
             disc(u,1.443,z,.092,.245+j*.012,[0x498697,0x336f73,0x8ba888,0x3c788d][j],plain,12);
             disc(u,1.732,z,.104,.027,gold,metal,12)
           }
         }else for(let j=-2;j<=2;j++){
           const u=x+j*.48;
           disc(u,1.311,z,.119,.938,0x80aba4,glass,12);
           disc(u,1.119,z,.111,.542,0x4e8a99,plain,12);
           for(let h of [1.783,.869])disc(u,h,z,.142,.037,steel,metal,12)
         }
      }else if(r.type===7){
         plinth();
         for(let j=0;j<3;j++){
            const u=x+.917*(j-1);
            specimen(m,'map',u,y+.067,z,.703);
            const h=1.431+.063*j;
            strip(u,h,z+.288,u,.917,z+.288,brass,.009);
            b(u+.117,h-.032,z+.285,.241,.139,.008,j===1?gold:c,cloth)
         }
      }else{
         for(let j of pair){
           const u=x+j*.939;
           detail('transit',u,y,z,1.077,PI);
           b(u,1.724,z,.632,.39,.132,ink,metal);
           for(let a=0;a<4;a++)b(u,1.61+a*.078,z-.073,.559,.047,.019,lamp,lit)
         }
         specimen(m,'film',x,y,z,1.084)
      }
   }
   const sampleScale=prop==='catamaran'?(r.type===4?.348:.421):prop==='aerial'||prop==='transit'||prop==='rosette'?.414:.676;
   for(const p of r.zones){
      const {kind,x,z,w,d,top}=p;
      if(['meeting','archive','wash'].includes(kind)){room(p);continue}
      if(kind==='lobby'||kind==='window'){
         bench(x,z,w,d,kind==='lobby'?c:r.type%2?0x9b7459:0x416f76);
         continue
      }
      if(kind==='pod'){
         desk(x,z,w,1.5);
         b(x,1.03,z,w-.051,.473,.035,tone,cloth);
         for(let j of pair)if(p.seats===4||j===p.side)for(let k of pair){
            const u=x+k*w*.247,v=z+j*1.153;
            detail('chair',u,0,v,.957,j>0?PI:0);
            screen(u,z+j*.241,j);
            if((r.type===1||r.type===3||r.type===8)&&w>3.6)screen(u+k*.713,z+j*.241,j,.572);
            else{
              b(u+.514*k,.786,z+.42*j,.263,.045,.297,(r.seed+p.index)%2?c:gold,cloth,j*.21);
              disc(u+.543*k,.838,z+.145*j,.058,.142,ivory)
            }
         }
         for(let k of pair)pin([x+k*.913,H,z],[x+k*.913,2.686,z],.008,steel,metal);
         b(x,2.692,z,w-.33,.079,.217,c,metal);
         b(x,2.644,z,w-.41,.023,.134,0xd9f3ef,lit);
         continue
      }
      if(kind==='console'){
         casework(x,z,w,d,.878,8,-1);
         b(0,1.911,4.587,4.116,1.841,.186,ink,metal);
         b(0,2.946,4.565,3.807,.415,.108,ink,metal);
         for(let k of pair){
            b(2.113*k,1.644,4.544,.124,2.862,.198,oak,timber);
            b(2.053*k,1.904,4.449,.032,1.823,.024,gold,metal);
            b(k*1.444,.911,3.59,.681,.057,.359,ink);
            for(let n=0;n<4;n++)b(k*1.444,.944,3.483+n*.067,.548,.009,.034,n===0?gold:steel);
            for(let i=0;i<3;i++)disc(1.267*k+k*.169*i,.984,3.838,.046,.069,i?brass:c,metal,10)
         }
         b(0,.911,3.591,1.858,.066,.732,c,metal);
         b(0,.952,3.591,1.734,.019,.679,tone,stone);
         for(let k of pair)b(0,.944,3.591+k*.33,1.811,.024,.017,lamp,lit);
         const mount=R8.group('试验转台',group,0,.962,3.59);
         const q=R8.model(mount,false);
         specimen(q,prop,0,0,0,sampleScale);q.end();suite.mount=mount;
         continue
      }
      if(kind==='lounge'){
         desk(x,z,w,d,.461);
         detail('china',x+.337,.461,z,1.024);
         b(x-.22,.482,z,.379,.039,.264,ink,cloth,.196);
         continue
      }
      if(kind==='botany'){plant(x,z,.413);continue}
      if(kind==='plotter'){
         casework(x,z,w,d,.858,2);
         if(r.type===2||r.type===7||r.type===8){
            pin([x,1.156,z-1.289],[x,1.156,z+1.289],.123,ivory,plain,14);
            b(x,.961,z,.684,.139,2.764,steel,metal)
         }else for(let j=-1;j<=1;j++)disc(x,1.061,z+j*.942,.326,.386,j>0?steel:c,metal,8);
         continue
      }
      if(kind==='server'){
         casework(x,z,w,d,top,5);
         for(let j=0;j<8;j++)b(x,1.478+j*.064,z+d*.5+.01,w-.118,.032,.019,ink,metal);
         continue
      }
      if(kind==='supplies'){
         casework(x,z,w,d,.94,6);
         for(let j of [1.422,1.891]){
           b(x,j,z,w,.053,d-.074,oak,timber);
           file(x,j+.027,z,w-.23,.403,21)
         }
         for(let k of pair)b(x+k*(w*.5-.052),1.621,z,.084,1.367,.59,oak,timber);
         continue
      }
      casework(x,z,w-.112,d>2?1.553:d-.088,.842,5);
      if(kind==='lab'){
         field(p)
      }else if(kind==='bench'){
         tray(x-1.44,.844,z,1.12);
         for(let k of pair)detail('china',x+.82+.317*k,.844,z,1.13);
         b(x+1.705,1.202,z,.526,.724,.619,steel,metal);
         b(x+1.705,1.271,z+.316,.412,.383,.019,ink)
      }else specimen(m,prop,x,.844,z,prop==='catamaran'?min(.871,(w-.246)/2.478):.822)
   }
   // A rounded shared counter with a recessed toe kick, seat-level
   // task light and vertical book-matched fins framing the console.
   for(let k of pair){
     for(let j=0;j<7;j++){
        const x=(2.159-j*.062)*k;
        b(x,.406,3.113,.031,.566,.045,j===1?gold:oak,timber)
     }
     pin([k*2.081,H,3.43],[k*2.081,2.839,3.43],.011,brass,metal);
     disc(k*2.081,2.776,3.43,.091,.135,ink,metal,12);
     disc(k*2.081,2.701,3.43,.076,.015,lamp,lit,12);
     b(k*2.232,.707,4.014,.043,.19,1.612,gold,metal);
     for(let j=0;j<4;j++){
        const u=k*(2.39+j*.069);
        b(u,1.614,4.564,.036,3.19,.127,j===3?gold:oak,j===3?metal:timber);
        ctxShadow(u,4.564,.061,.169)
     }
   }
   // Small patches represent the contact directly beneath the furniture.
   function ctxShadow(x,z,w,d){
      m.face([x-w/2,.006,z-d/2],[x-w/2,.006,z+d/2],[x+w/2,.006,z+d/2],[x+w/2,.006,z-d/2],0x927963,stone)
   }
   for(let p of r.zones){
      if(['meeting','archive','wash','botany'].includes(p.kind))continue;
      ctxShadow(p.x,p.z,p.w+.074,(p.kind==='pod'?1.43:p.kind==='bay'?1.563:p.d)+.054);
      if(p.kind==='pod'){
        for(let k of pair){
           const q=p.x+k*(p.w*.5-.076);
           b(q,.465,p.z,.087,.281,1.307,c,metal);
           b(q,.708,p.z,.169,.074,1.38,steel,metal)
        }
        for(let j of pair){
           b(p.x,.885,p.z+j*.022,p.w-.076,.026,.033,brass,metal);
           if(p.seats===4||p.side===j){
             b(p.x,.865,p.z+.426*j,.118,.209,.121,c);
             for(let i=-1;i<=1;i++)pin([p.x+i*.021,.891,p.z+j*.426],[p.x+i*.041,1.084+.022*i,p.z+j*.427],.004,i?oak:gold,plain,5)
           }
        }
      }
   }
   b(0,.091,3.166,4.436,.026,.037,lamp,lit);
   const l=r.zones.find(p=>p.kind==='lobby');
   for(let j=-4;j<=4;j++){
      const u=l.x+.317*j;
      const a=.16+.12*cos(r.seed+j*.433);
      b(u,1.569+a,-4.821,.276,.321+a*2,.049,j%3===0?gold:c,metal);
      b(u,1.741+a*2,-4.828,.246,.024,.073,brass,metal)
   }
   for(let k of pair)b(l.x+k*1.512,1.041,-4.82,.066,1.856,.069,brass,metal);
   b(l.x,1.384,-4.823,3.12,.081,.087,oak,timber);
   // A continuous ceiling shadow gap and a floor datum lead from the
   // lift to the instrument island. The curve follows this level's plates.
   b(0,.008,-1.141,3.592,.016,8.401,tone,cloth);
   for(let k of pair){
      b(k*1.723,.02,-1.141,.036,.014,8.279,brass,metal);
      for(let n=0;n<4;n++){
         b(k*(1.487+.128*n),H-.09,-1.699,.063,.162,9.792,n%2?oak:c,timber)
      }
      b(k*1.36,H-.138,-1.699,.054,.045,9.852,lamp,lit);
      for(let j=-1;j<=1;j++)disc(1.056*k,H-.038,-1.604+2.29*j,.099,.056,0xffeed0,lit,12);
      b(k*1.629,1.124,-6.882,.318,.596,.131,ink,metal);
      for(let j of pair)pin([k*1.629,1.124+j*.11,-6.811],[k*1.629,1.124+j*.11,-6.787],.041,j>0?gold:chalk,lit,12);
      b(k*1.344,1.328,-6.888,.053,2.603,.162,c,metal);
      b(k*1.213,1.329,-6.841,.021,2.638,.121,lamp,lit)
   }
   b(0,.018,-6.736,2.328,.035,.271,steel,metal);
   b(0,2.927,-6.931,2.987,.492,.164,c,metal);
   const rail=(p,q,y,h,w,col,M)=>{
      const X=q[0]-p[0],Z=q[1]-p[1];
      b((p[0]+q[0])/2,y,(p[1]+q[1])/2,hypot(X,Z)+.016,h,w,col,M,-Math.atan2(Z,X))
   };
   for(let i=0;i<r.hull.length;i++){
      const tip=(v,q)=>[v[0]*q,(v[1]+3)*q-3];
      const a=tip(r.hull[i],.956),d=tip(r.hull[(i+1)%r.hull.length],.956);
      rail(a,d,.057,.097,.066,oak,timber);
      const u=tip(r.ceiling[i],.902),v=tip(r.ceiling[(i+1)%r.ceiling.length],.902);
      rail(u,v,H-.099,.172,.287,c,metal);
      rail(u,v,H-.192,.023,.072,r.type%3===0?0xd7eeec:lamp,lit)
   }
   m.end();
   group.traverse(o=>{if(o.isMesh&&[plain,metal,cloth,stone,timber].includes(o.material))o.material=glow(o.material)});
   suite.screen=graphics(r,suite);
   suite.test=problem(r,0);
   refresh(suite);
   group.traverse(o=>{if(o.geometry){
     const g=o.geometry;
     suite.meter+=g.index?.array.byteLength||0;
     for(let a of Object.values(g.attributes))suite.meter+=a.array.byteLength
   }});
   metrics.liveBytes+=suite.meter;
   metrics.peakBytes=max(metrics.peakBytes,metrics.liveBytes);
   metrics.built++;return suite
 }
 function refresh(a){
   const p=a.test,t=p.t,g=a.mount;
   a.screen.draw(p);
   const u=(p.x/(p.count-1)-.5),v=(p.y/(p.other-1)-.5);
   g.position.set(t===2||t===6?.534*u:0,.962,3.591);
   g.rotation.set(0,t===1?PI*p.y:t===3?p.x*PI/6:t===4?0:u*.835,0,'YXZ');
   if(t===4){
     // The model rests on the cradle even with the largest trim.
     g.rotation.z=(p.x-p.tx)*.026;g.rotation.x=(p.y-p.ty)*.041;
     const M=g.matrix.makeRotationFromEuler(g.rotation).elements;
     let bottom=Infinity;
     for(const o of g.children){
       const p=o.geometry.attributes.position;
       for(let i=0;i<p.count;i++)bottom=min(bottom,M[1]*p.getX(i)+M[5]*p.getY(i)+M[9]*p.getZ(i))
     }
     g.position.y=.962-bottom
   }
 }
 function mount(r){
   let a=resident.get(r);
   if(!a){a=build(r);resident.set(r,a);metrics.live=resident.size;metrics.peak=max(metrics.peak,metrics.live)}
   return a
 }
 function release(r,a){
   base.remove(a.group);
   a.group.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
   a.screen.texture.dispose();a.screen.material.dispose();resident.delete(r);
   metrics.liveBytes-=a.meter;metrics.dropped++;metrics.live=resident.size
 }
 function deskSession(r){
   const a=mount(r),at=r.world;
   const s={kind:'riverOffice104',title:r.id+' · '+r.department,exit:{...P}};
   let p=a.test,i=0,message='';
   const repaint=()=>{a.test=p;s.problem=p;refresh(a)};
   const reset=()=>{p=problem(r,++i);message='';repaint()};
   const dial=(x,y)=>{
     if(p.done)return;
     p.x=(p.x+x+p.count)%p.count;p.y=(p.y+y+p.other)%p.other;message='';refresh(a)
   };
   const submit=()=>{
     if(p.done)return reset();
     p.done=p.x===p.tx&&p.y===p.ty;
     message=p.done?'已归档 · 空格换一班':p.x===p.tx?'位置正确，复核'+p.events[1]:'请核对'+p.events[0];
     if(p.done){chime();if(typeof partial9!=='undefined')partial9.cityWork104?.('cityFerry');}
     repaint()
   };
   s.buttons=[['KeyA','← '+p.events[0],()=>dial(-1,0)],['KeyD',p.events[0]+' →',()=>dial(1,0)],
      ['KeyQ','切换'+p.events[1],()=>dial(0,1)],['Space',()=>p.done?'下一班':p.events[2],submit,'main'],
      ['KeyE','下班',()=>Trips.leave(true)]];
   s.enter=()=>{selected=r;i=p.run;s.problem=p};
   s.tick=()=>{
     Trips.status(p.events[3],(message||p.read(p.x,p.y))+'　·　模拟值班')
   };
   s.lens=()=>{
      const tall=innerWidth<innerHeight;
      Trips.gaze(at(.176*sin(s.pan),2.137+.018*cos(s.t*.32),tall?-.774:1.261),at(0,1.756+.107*sin(s.tilt),4.401),tall?78:48)
   };
   s.free=()=>{selected=null};
   Trips.begin(s)
 }
 function archive(r){
   const a=mount(r),[x,z]=r.rooms.archive,s={title:r.id+' · '+r.department+'档案',kind:'rest9',exit:{...P}};
   s.buttons=[['KeyE','起身',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(s.title)]];
   s.enter=()=>{selected=r};
   s.free=()=>{selected=null};
   s.tick=()=>Trips.status(r.agency+' · '+r.department,(a.test.done?'已完成本班复核':'待复核')+' · '+a.test.events[3]);
   s.lens=()=>Trips.gaze(r.world(x,1.466,z-.506),r.world(x,1.341,z-1.865),innerWidth<innerHeight?85:54);
   Trips.begin(s)
 }
 function seat(r,meeting){
   const u=meeting?r.mx-.677:0,z=meeting?-6.208:r.front;
   const s={kind:'rest9',title:r.department+(meeting?' · 会商':' · 临江休息'),pad:true,exit:{...P}};
   const a=meeting?PI:0;
   s.buttons=[['KeyE','起身',()=>Trips.leave(true),'main'],['Space','留影',()=>Trips.snapshot(s.title)]];
   let view=0;
   if(meeting)s.buttons.splice(1,0,['KeyQ','换视角',()=>{view=(view+1)%3;s.pan=s.tilt=0}]);
   s.tick=(dt,pad)=>{
     s.pan=clamp(s.pan+pad.h*dt,-1.16,1.16);s.tilt=clamp(s.tilt+pad.v*dt,-.44,.41);
     Trips.status(r.agency,meeting?['Q 看白板 · 空格留影','Q 看会议资料 · 空格留影','Q 看会务屏 · 空格留影'][view]:'临窗看江 · 空格留影')
   };
   s.lens=()=>{
     if(meeting&&view===1)return Trips.gaze(r.world(r.mx+.403,1.584,-6.948),r.world(r.mx+r.zones[0].w*.5-.16,1.562+s.tilt,-6.961+s.pan),innerWidth<innerHeight?76:63);
     if(meeting&&view===2)return Trips.gaze(r.world(r.mx-.469,1.395,-6.409),r.world(r.mx-.215+.34*s.pan,.866+.377*s.tilt,-7.157),56);
     Trips.gaze(r.world(u,1.342,z),r.world(u+sin(a+s.pan),1.216+s.tilt,z+cos(a+s.pan)),66)
   };
   Trips.begin(s)
 }
 function stream(camera,quality){
   const pos=camera.position;
   const wanted=[];
   const request=(x,y,z,limit)=>{
     if(abs(x-5444)>61||abs(z+1013)>39||y<41||y>228)return;
     for(let k=0;k<suites.length;k++){
        const list=suites[k];
        const u=abs(x-list[0].landing.x);
        if(u>limit||abs(z+1013)>limit)continue;
        let lo=0,hi=list.length;
        while(lo<hi){
           const m=(lo+hi)>>1;
           if(list[m].landing.y<=y+.036)lo=m+1;else hi=m
        }
        const r=list[lo-1];
        if(r&&y<r.landing.y+r.height-.061&&!wanted.includes(r))wanted.push(r)
     }
   };
   if(selected)wanted.push(selected);
   if(!selected&&typeof Lift10!=='undefined'&&Lift10.state?.phase==='cruise'){
      const lift=Lift10.state,stop=lift.stops?.[lift.to-1];
      if(stop&&lift.t>=lift.land-1.15)request(stop.x,stop.y,stop.z,22.5)
   }else{
      request(pos.x,pos.y,pos.z,quality===0?23.75:26.48);
      request(P.x,P.y,P.z,23.4)
   }
   if(state.peer)request(state.peer.x,state.peer.y,state.peer.z,22.85);
   for(const [r,a] of resident)if(!wanted.includes(r))release(r,a);
   for(const r of wanted)mount(r);
 }
 // A low pair of vitrines occupies the widened shoulders of the bridge.
 // Keep the centre lane and all three original sight lines uninterrupted.
 let belvedere=null,bridgeLevel=0,bridgeMid=0;
 function exhibition(){
   const g=R8.group('双帆 · 江上工艺廊',base,bridgeMid,bridgeLevel,0);
   const m=R8.model(g,false);
   const rod=(a,b,r,col=brass,n=5)=>m.pole(a,b,r,col,metal,n);
   function rounded(x,y,z,w,h,d,r,col,material,n=3){
      const edge=[];
      for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
        const a=PI*.5*(j+i/n);
        edge.push([x+(w*.5-r)*[1,-1,-1,1][j]+r*cos(a),z+(d*.5-r)*(j<2?1:-1)+r*sin(a)])
      }
      const p=(i,H)=>[edge[i][0],H,edge[i][1]];
      for(let i=0;i<edge.length;i++){
        const j=(i+1)%edge.length;
        m.face(p(i,y),p(i,y+h),p(j,y+h),p(j,y),col,material)
      }
      for(let i=0;i<edge.length/2-1;i++){
        const j=edge.length-1-i;
        m.face(p(j,y+h),p(j-1,y+h),p(i+1,y+h),p(i,y+h),col,material);
        m.face(p(i,y),p(i+1,y),p(j-1,y),p(j,y),col,material)
      }
   }
   for(let k of pair){
      const u=k*2.253;
      for(let i=0;i<2;i++){
         const z=6.812+i*1.326,h=.32*i;
         const tone=k>0?0x568682:0xa46144;
         // A curved walnut back, fabric panels and a continuous cap rail.
         const edge=(j,H,d=0)=>[u+1.694*j/16,H+h,z-.468+.065*(j/16)**2+d];
         for(let j=-16;j<16;j++){
            const col=j%4===0?0x87583b:j%2===0?0x956749:0xa7744c;
            m.face(edge(j,.241),edge(j,1.023),edge(j+.894,1.023),edge(j+.894,.241),col,timber);
            m.face(edge(j,1.023),edge(j,1.023,.16),edge(j+1,1.023,.16),edge(j+1,1.023),oak,timber);
            m.face(edge(j,.259,-.007),edge(j,.282,-.007),edge(j+1,.282,-.007),edge(j+1,.259,-.007),brass,metal);
            if(i===0)m.face(edge(j,.307,-.006),edge(j,.319,-.006),edge(j+1,.319,-.006),edge(j+1,.307,-.006),lamp,lit)
         }
         // Follow the curved timber backs with a glazed enamel river chart.
         // Two narrow brass lines form a swept gunwale at the top.
         for(let n=-16;n<16;n++){
            const curve=(t,s,u)=>edge(t,hWave(t)+s,-.017-u);
            const hWave=t=>.645+.106*cos(t*.201+k+i)+.056*sin(.503*t+i);
            for(let j=0;j<3;j++){
                const a=-.122+.081*j,b=a+.073;
                const hue=j===1?0x4f9e9b:j===0?0x255e70:0x99bfc2;
                m.face(curve(n,a,.006),curve(n+.978,a,.006),curve(n+.978,b,.006),curve(n,b,.006),hue,plain)
            }
            for(let j of pair)m.face(curve(n,.126*j,.01),curve(n+1,.126*j,.01),curve(n+1,.148*j,.01),curve(n,.148*j,.01),brass,metal);
            m.face(edge(n,1.009,-.009),edge(n+1,1.009,-.009),edge(n+1,1.045,-.009),edge(n,1.045,-.009),brass,metal);
            m.face(edge(n,1.045,-.009),edge(n+1,1.045,-.009),edge(n+1,1.045,.153),edge(n,1.045,.153),brass,metal)
         }
         for(let n=-1;n<=1;n++){
            const x=u+n*1.064;
            rounded(x,.406+h,z+.037,1.048,.157,.842,.081,tone,cloth,3);
            rounded(x,.55+h,z-.285,1.037,.435,.139,.064,i===1?0x597780:0x4e7274,cloth,3);
            for(let q of [-1,0,1])m.panel(x+.26*q,.741+h,z-.21,.009,.27,.013,0x6d9495,cloth);
            for(let q of [-1,1])m.panel(x+q*.403,.566+h,z+.126,.043,.009,.471,q===1?0xd4aa82:0xe0ceb1,cloth);
            m.panel(x,.504+h,z+.457,.934,.014,.01,sand,cloth);
            m.panel(x,.947+h,z-.214,.911,.013,.01,0xb89976,cloth)
         }
         for(let s of pair){
            const x=u+s*1.633;
            m.panel(x,.652+h,z,.114,.538,.878,0x835d41,timber);
            rounded(x,.917+h,z,.14,.048,.914,.062,brass,metal,2);
            const pillow=x-s*.252;
            rounded(pillow,.564+h,z-.099,.354,.319,.209,.086,k===s?0xe4ccb0:0xb37f61,cloth,3);
            m.panel(pillow,.7+h,z+.006,.293,.017,.012,ivory,cloth)
         }
      }
      const x=8.55*k,z=4.469;
      // Flared plinths and recessed foot-light.
      rounded(x,0,z,2.864,.143,.78,.308,ink,metal);
      rounded(x,.143,z,2.671,.549,.631,.27,k===1?0x496966:0x364a63,timber);
      rounded(x,.692,z,2.828,.049,.715,.306,brass,metal);
      rounded(x,.741,z,3.119,.092,.947,.404,ivory,stone);
      m.panel(x,.712,z-.363,2.17,.022,.025,lamp,lit);
      for(let j=-10;j<=10;j++){
         m.panel(x+j*.096,.397,z-.318,.026,.442,.025,0xaf8664,timber)
      }
      if(k<0){
         // A model of the twin-hull ferry on a tidal section, behind glass.
         const keel=.929;
         rounded(x,.833,z,2.555,.047,.754,.144,0x376878,plain);
         for(let j of pair)m.panel(x+j*.439,.909,z,.091,.084,.627,brass,metal);
         art(m,'catamaran',x,keel,z,.783);
         for(let i of pair){
            const u=x+i*1.314;
            m.panel(u,1.356,z,.014,1.041,.812,tint,glass);
            for(let s of pair)m.panel(u,1.36,z+s*.397,.028,1.071,.026,brass,metal)
         }
         m.panel(x,1.887,z,2.691,.021,.831,tint,glass);
         for(let s of pair){
            m.panel(x,1.358,z+s*.404,2.628,1.042,.009,tint,glass);
            m.panel(x,1.891,z+s*.409,2.702,.028,.032,brass,metal)
         }
         m.panel(x,1.862,z+.224,2.59,.019,.045,lamp,lit)
      }else{
         // 'Tidal section'. Three chased metal ribbons curl up out of
         // milled saddles. Each profile has a spine and a folded edge.
         rounded(x,.833,z,2.646,.094,.829,.172,0x243a46,metal);
         for(let h=-1;h<=1;h++){
           const ac=h===1?0xbe8557:h===-1?0x629995:0xb3cad1;
           function p(t,a,d=0){
              const angle=TAU*t+h*.96;
              const b=.118*a;
              return [x-1.164+2.328*t,.959+sin(t*PI)*(.738+.264*cos(angle+.64))+.106*a*sin(angle)+d,
                z+.177*h+.091*sin(angle)+b*cos(angle)]
           }
           for(let j=0;j<30;j++){
              const u=j/30,v=(j+1)/30;
              m.face(p(u,-1),p(v,-1),p(v,1),p(u,1),ac,metal);
              m.face(p(u,1,-.027),p(v,1,-.027),p(v,-1,-.027),p(u,-1,-.027),ac,metal);
              for(let j of pair)m.face(p(u,j),p(v,j),p(v,j,-.027),p(u,j,-.027),j>0?brass:steel,metal)
           }
           for(let j of [0,1]){
             const end=p(j,0);
             rod([end[0],.924,end[2]],end,.029,ac,7)
           }
         }
         for(let j=0;j<19;j++){
            const u=x+(j-9)*.122;
            m.panel(u,.903,z-.417,.034,.014,.014,j%3?brass:lamp,j%3?metal:lit)
         }
      }
   }
   // Elliptical brass inlays sit flush under the overhead sculpture.
   for(let j=0;j<52;j++){
      const a=TAU*j/52,b=TAU*(j+1)/52;
      const p=(t,r,h=.017)=>[3.372*r*cos(t),h,3.154+2.312*r*sin(t)];
      m.face(p(a,1),p(b,1),p(b,.986),p(a,.986),brass,metal);
      m.face(p(a,.972),p(b,.972),p(b,.889),p(a,.889),j%7===0?0xc2aa87:0x49767c,stone);
      m.face(p(a,.877),p(b,.877),p(b,.869),p(a,.869),brass,metal);
      if(j%4===0)m.face(p(a,.884),p(a+.012,.884),p(a+.012,.775),p(a,.775),brass,metal)
   }
   for(let k of pair){
      const x=k*6.241,z=5.392;
      vessel(m,x,0,z,[[.168,0],[.224,.083],[.332,.53],[.296,.634],[.241,.634],[.222,.539]],0x34736d,plain,16);
      m.disc(x,.566,z,.24,.054,soil,timber,16);
      m.disc(x,.127,z,.235,.025,brass,metal,16);
      for(let n=0;n<23;n++){
        const a=n*2.398,r=.382+.159*R8.hash(k,n),h=.416+.472*R8.hash(n,k);
        const p=(u,t)=>[x+r*(u*cos(a)+t*sin(a)),.573+u*h*(1.752-.891*u)+.31*abs(t),z+r*(u*sin(a)-t*cos(a))];
        for(let j of pair){
           m.face(p(0,0),p(.267,.111*j),p(.673,.143*j),p(.601,0),j>0?0x497955:0x678e57,plain);
           m.face(p(.601,0),p(.673,.143*j),p(1.067,0),p(.895,0),j>0?0x62945d:0x9eb763,plain)
        }
      }
   }
   m.end();return g
 }
 function bridge(ctx,meta){
   const {fine:f,at,box}=ctx,Y=meta.levels[31],mid=meta.cross[2][0];
   const exhibit=(label,x,z,a,turn,yaw,pitch)=>{
      const session={kind:'rest9',pad:true,title:label,exit:{...P}};
      session.buttons=[['KeyE','起身',()=>Trips.leave(true),'main'],['KeyQ','换一侧',()=>{a=-a}],['Space','拍照',()=>Trips.snapshot(label)]];
      session.tick=(dt,p)=>{session.pan=clamp(session.pan+p.h*dt,-1.47,1.47);session.tilt=clamp(session.tilt+p.v*dt,-.67,.67);Trips.status(label,'Q 换一侧 · 拖动看四周')};
      session.lens=()=>{const h=Y+turn,A=yaw+session.pan;Trips.gaze(at(mid+x*a,h,z),at(mid+x*a+sin(A),h+pitch+session.tilt,z+cos(A)),63)};
      Trips.begin(session)
   };
   bridgeMid=mid;bridgeLevel=Y;
   for(const k of pair){
      const u=mid+k*8.55;
      box(mid+6.241*k,5.392,.624,.623,Y,Y+1.242,'planter');
      box(u,4.469,3.127,.958,Y,Y+(k<0?1.918:2.051),'case');
      ctx.action(u,Y,2.913,1.148,k<0?'江上工艺廊 · 双体渡船':'江上工艺廊 · 潮线剖面',()=>{
         const s={kind:'rest9',pad:true,title:k<0?'渡船的两道水线':'潮线剖面',exit:{...P}};
         let close=false;
         s.buttons=[['KeyE','离开',()=>Trips.leave(true),'main'],['KeyQ',()=>close?'全貌':'近看',()=>{close=!close}],['Space','留影',()=>Trips.snapshot(s.title)]];
         s.tick=(dt,pad)=>{
            s.pan=clamp(s.pan+dt*pad.h,-1.21,1.21);s.tilt=clamp(s.tilt+dt*pad.v,-.6,.51);
            Trips.status(s.title,k<0?'两条窄船体，共同托住上层甲板。拖动换角度。':'三段潮线从同一条水面升起。拖动换角度。')
         };
         s.lens=()=>{
            const d=close?1.367:2.439,h=1.758+.541*s.tilt,pan=close?clamp(s.pan,-.837,.837):s.pan;
            Trips.gaze(at(u+sin(pan)*d,Y+h,4.469-cos(pan)*d),at(u,Y+1.269,4.469),close?49:58)
         };
         Trips.begin(s)
      })
   }
   // Three independently closed metal strips hang from a rib-linked track.
   art(f,'arc',mid,Y+3.732,4.967);
   f.panel(mid,Y+5.915,4.967,5.262,.072,2.084,0x527184,R8.softGlass);
   for(let j of pair){
      const x=mid+j*2.565;
      f.panel(x,Y+5.916,4.967,.104,.107,2.174,steel,metal);
      box(x,4.967,.108,2.175,Y+5.852,Y+5.978,'beam');
      for(let k of pair)f.pole([x,Y+5.877,4.967+k*.891],[x,Y+6.407,4.967+k*.891],.023,brass,metal,7);
      f.panel(mid,Y+5.949,4.967+j*.974,5.187,.103,.08,brass,metal);
      f.panel(mid,Y+5.891,4.967+j*.974,5.11,.019,.028,lamp,lit);
      const u=mid+j*2.253;
      for(let i=0;i<2;i++){
        const z=6.812+i*1.326;
        // Stepped viewing benches with a full-width heel beam.
        const rise=.32*i;
        f.panel(u,Y+.089+rise*.5,z,3.341,.178+rise,.849,ink,timber);
        f.panel(u,Y+.286+rise,z,3.399,.227,.961,oak,timber);
        f.panel(u,Y+.421+rise,z,3.312,.047,.879,0x745744,timber);
        f.panel(u,Y+.695+rise,z-.354,3.354,.618,.091,0x624833,timber);
        f.panel(u,Y+.191+rise,z+.468,3.303,.019,.017,lamp,lit);
        box(u,z,3.414,.981,Y,Y+.999+rise,'seat')
      }
      ctx.action(u,Y,5.708,1.224,'弧桥 · 江心看台',()=>exhibit('澜弓 · 江心看台',2.253,6.845,j,1.361,0,-.232))
   }
   box(mid,4.967,5.031,2.039,Y+3.951,Y+5.974,'art');
   ctx.action(mid,Y,2.445,1.282,'连廊雕塑 · 潮汐结',()=>exhibit('潮汐结 · 悬带',.762,1.393,1,1.686,0,.749));
   // Solid collars transfer the deck into both tower kerbs.
   for(let p of [meta.cross[0],meta.cross[4]])for(let j of pair){
      const x=p[0],z=j*4.091;
      f.panel(x,Y+2.618,z,.416,5.236,.241,brass,metal);
      f.panel(x,Y+2.619,z-j*.127,.321,5.149,.018,lamp,lit);
      box(x,z,.421,.268,Y,Y+5.23,'post')
   }
 }
 function kitchen(ctx,meta){
   const y=meta.levels[42],x=32.896;
   const f=ctx.fine;
   // Galley along the back of the original counter, outside its sales lane.
   f.panel(x,y+.47,-3.384,6.189,.937,.851,0x78503c,timber);
   f.panel(x,y+.959,-3.384,6.263,.082,.889,ivory,stone);
   // A fluted back bar and continuous pegged rail face the cook.
   for(let j=-9;j<=9;j++){
     const u=x+.31*j;
     f.panel(u,y+1.916,-1.644,.294,1.962,.044,j%4?0x4b716e:0x38625f,plain)
   }
   for(let k of pair){
     const u=x+k*1.977;
     f.panel(u,y+1.674,-1.854,1.946,.064,.498,oak,timber);
     f.panel(u,y+1.631,-2.01,1.764,.022,.026,lamp,lit);
     ctx.box(u,-1.875,1.95,.526,y+1.606,y+2.118,'case');
     for(let j=-2;j<=2;j++){
       let v=u+j*.362;
       f.disc(v,y+1.845,-1.89,.124,.278,j%2?0xb36945:ivory,plain,12);
       f.disc(v,y+1.996,-1.89,.129,.024,brass,metal,12)
     }
     for(let j=0;j<5;j++){
        const x0=u+(j-2)*.319;
        f.pole([x0,y+2.16,-1.781],[x0,y+2.42,-1.781],.011,brass,metal,6);
        f.pole([x0,y+2.146,-1.783],[x0,y+2.146,-1.813],.071,j%2?steel:brass,metal,11)
     }
     f.panel(u,y+2.418,-1.78,1.644,.027,.031,brass,metal);
     for(let j of pair)f.panel(u+j*.791,y+2.418,-1.698,.023,.023,.18,brass,metal)
   }
   ctx.box(x,-3.384,6.266,.892,y,y+1.771,'counter');
   for(let i=-3;i<=3;i++){
      f.panel(x+.861*i,y+.445,-3.824,.831,.742,.054,i<0?ink:0x925f43,timber);
      f.panel(x+.861*i,y+.729,-3.869,.277,.033,.051,brass,metal)
   }
   for(let i of pair){
      f.disc(x+.482*i,y+1.071,-3.349,.221,.148,steel,metal,16);
      f.disc(x+.482*i,y+1.151,-3.349,.211,.027,ink,metal,16);
      f.pole([x+.482*i,y+1.091,-3.454],[x+.761*i,y+1.138,-3.724],.027,ink,metal,7);
      for(let j=0;j<4;j++)f.disc(x+1.371*i,y+1.024+j*.035,-3.367,.173,.033,ivory,stone,14)
   }
   f.panel(x,y+2.5,-3.408,2.661,.328,.78,steel,metal);
   f.panel(x,y+3.622,-3.395,1.066,1.948,.632,steel,metal);
   f.panel(x,y+4.706,-3.395,1.473,.269,.838,ink,metal);
   ctx.box(x,-3.411,2.678,.814,y+2.332,y+4.839,'beam');
   f.panel(x-2.326,y+1.371,-3.373,.892,.738,.691,steel,metal);
   f.panel(x-2.326,y+1.372,-3.731,.753,.527,.024,ink);
   f.panel(x-2.326,y+1.488,-3.771,.641,.032,.049,brass,metal);
   f.disc(x+2.174,y+1.076,-3.298,.238,.159,chalk,plain,20);
   f.disc(x+2.174,y+1.16,-3.298,.205,.014,steel,metal,20);
   f.pipe([[x+2.473,y+1,-3.412],[x+2.461,y+1.461,-3.428],[x+2.233,y+1.504,-3.394],[x+2.2,y+1.421,-3.344]],.019,brass,metal,6,10)
 }
 const dishes=['meal','juice','tea','cake'];
 // The tea tin and the whole retail cake stay at the shop. On the table
 // we serve an opened pot and a cut portion with its laminated edges.
 const glaze=R8.phong('上弦 · 青白瓷',0xffffff,91,0xb6ced1,{vertexColors:true});
 glaze.userData.islandLight=true;
 glaze.customProgramCacheKey=()=>'lanbow104-tea';
 glaze.onBeforeCompile=sh=>{
   sh.uniforms.cupNight=nightMix;
   sh.fragmentShader='uniform float cupNight;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 viewTea=normalize(vViewPosition);
     float rimTea=pow(1.-clamp(abs(dot(normal,viewTea)),0.,1.),3.);
     vec3 rayTea=reflect(-viewTea,normal);
     float glintTea=pow(max(dot(rayTea,normalize(vec3(-.34,.77,.56))),0.),68.);
     outgoingLight+=vec3(.81,.866,.826)*(.157*rimTea+.26*glintTea)*(1.-.44*cupNight)+diffuseColor.rgb*(.121+.174*cupNight);
     #include <opaque_fragment>`)
 };
 const occlusion=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:'varying vec2 onTable;void main(){onTable=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 onTable;
     void main(){
       float r=length(onTable);
       gl_FragColor=vec4(.046,.019,.008,.47*(1.-smoothstep(.34,1.,r)));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 });
 function serve(place){
    const g=R8.group('上弦 · 临窗菜单',base,28.42,place,6.132),m=R8.model(g,false);
    const top=.843,shadowPoints=[],uv=[],index=[];
    function shade(x,z,rx,rz,y=top+.00037){
       const n=uv.length/2;
       for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          shadowPoints.push(x+.003+rx*a,y,z+.003+rz*b);uv.push(a,b)
       }
       index.push(n,n+2,n+1,n,n+3,n+2)
    }
    const turn=(x,y,z,p,c,M=glaze,n=16)=>vessel(m,x,y,z,p,c,M,n);
    const face=(a,b,c,d,col,M=plain)=>m.face(a,b,c,d,col,M);
    const rod=(a,b,r,c,M=metal,n=5)=>m.pole(a,b,r,c,M,n);
    const ivoryCup=0xe7ebd9,blueCup=0x568a83,caramel=0xbb6c31;
    for(let centre of [-4.78,4.78]){
       const weave=i=>[centre+.605*cos(i*TAU/40),.842925,.605*sin(i*TAU/40)];
       for(let j=0;j<19;j++)face(weave(39-j),weave(38-j),weave(j+1),weave(j),centre>0?0xc99872:0xc89573,cloth);
       for(let j=0;j<40;j++){
          const f=(i,r)=>[centre+r*cos(i*TAU/40),top+.00036,r*sin(i*TAU/40)];
          face(f(j,.583),f(j,.597),f(j+1,.597),f(j+1,.583),j%5===0?0x875334:0xf1d2ab,cloth)
       }
       for(let j of pair){
          const x=centre+j*.272,z=-.283;
          m.panel(x,top+.006,z,.292,.012,.146,j===1?0x5b8178:0x9e5742,cloth);
          m.panel(x,top+.014,z+.015,.287,.005,.113,j===1?0x698f85:0xab6951,cloth);
          m.panel(x-.109,top+.017,z+.015,.019,.004,.112,0xe2bf8f,cloth);
          rod([x-.098,top+.024,z],[x+.066,top+.024,z],.006,0xceb087);
          if(j>0){
             m.panel(x+.061,top+.024,z,.022,.006,.039,brass,metal);
             for(let i=0;i<4;i++)rod([x+.064,top+.024,z+(i-1.5)*.011],[x+.106,top+.024,z+(i-1.5)*.011],.0025,0xe7cda6,metal,4)
          }else{
             const pt=(j,r)=>[x+.087+.036*r*cos(j*TAU/11),top+.019+.01*r*r,z+.023*r*sin(j*TAU/11)];
             for(let j=0;j<11;j++)face(pt(j,.015),pt(j,.998),pt(j+1,.998),pt(j+1,.015),0xd9bf90,metal)
          }
       }
    }
    for(let i=0;i<2;i++){
       const j=i%2===0?-1:1,x=-4.78+j*.281;
       const display=R8.group('桌上 · '+dishes[i],g,x,top,.042,j*.36);
       display.scale.setScalar(.81);
       const dish=R8.model(display,false);Pantry10.make(dish,dishes[i]);dish.end();
       shade(x,.042,i===0?.294:.097,i===0?.198:.099)
    }
    const centre=4.78,px=centre-.298,pz=.135;
    shade(px,pz,.138,.124);
    turn(px,top,pz,[[.061,0],[.077,.012],[.104,.034],[.119,.092],[.109,.134],[.082,.163],[.067,.167],[.062,.179],[.054,.179],[.051,.151],[.073,.128]],blueCup,glaze,24);
    turn(px,top,pz,[[.067,.166],[.068,.172],[.061,.18],[.056,.179]],brass,metal,20);
    turn(px,top,pz,[[.062,.181],[.052,.193],[.015,.2],[.011,.211],[.019,.217],[.014,.226],[.001,.227]],ivoryCup,glaze,20);
    // Tapered rising spout, turned lip and an open bore with a dark interior.
    const path=[[.078,.066,.044],[.112,.074,.032],[.151,.108,.026],[.166,.151,.02],[.194,.178,.018],[.217,.188,.021],[.217,.188,.015],[.194,.18,.011]];
    const tip=(j,t)=>{
       const [a,h,r]=path[j],angle=j<2?.29:j<4?1.018:.493;
       return [px+a-sin(angle)*r*cos(t),top+h+cos(angle)*r*cos(t),pz+.065*a+r*sin(t)]
    };
    for(let j=0;j<path.length-1;j++)for(let i=0;i<12;i++){
       const a=i*TAU/12,b=(i+1)*TAU/12;
       face(tip(j,a),tip(j,b),tip(j+1,b),tip(j+1,a),j===5?brass:j===6?ink:blueCup,j===5?metal:glaze)
    }
    rod([px+.191,top+.178,pz+.013],[px+.197,top+.181,pz+.013],.011,ink,plain,10);
    m.pipe([[px-.091,top+.127,pz],[px-.153,top+.168,pz],[px-.191,top+.145,pz],[px-.191,top+.097,pz],[px-.161,top+.052,pz],[px-.092,top+.041,pz]],.012,0x75432f,timber,7,14);
    for(let h of [.051,.139])rod([px-.092,top+h,pz],[px-.127,top+h+.007,pz],.018,brass,metal,8);
    for(let k of pair){
       const x=centre+(k<0?-.282:-.037),z=k<0?-.109:.351;
       shade(x,z,.101,.096);
       turn(x,top,z,[[.039,0],[.047,.003],[.052,.01],[.095,.015],[.095,.02],[.071,.017],[.044,.013],[0,.013]],ivoryCup,glaze,13);
       turn(x,top+.014,z,[[.027,0],[.033,.006],[.061,.043],[.066,.077],[.059,.078],[.052,.045],[.036,.019],[0,.011]],ivoryCup,glaze,16);
       turn(x,top,z,[[.059,.091],[.061,.094],[.066,.093],[.066,.089]],brass,metal,16);
       turn(x,top,z,[[0,.073],[.052,.073],[.056,.076],[.056,.079]],0xa85b1f,glaze,16);
       m.pipe([[x-.058,top+.077,z],[x-.089,top+.079,z],[x-.093,top+.061,z],[x-.084,top+.043,z],[x-.051,top+.045,z]],.006,blueCup,glaze,5,9);
       rod([x-.027,top+.074,z-.019],[x+.004,top+.074,z-.035],.0027,0xffd894,glaze,5);
       for(let j of pair)face([x,top+.074,z],[x+.017*j,top+.074,z+.002],[x+.026*j,top+.074,z+.017],[x+.006*j,top+.074,z+.012],0x5b7a3e)
    }
    // A hand-cut section: fine baked laminae, two layers of piped cream,
    // berry preserve, a dusting of sugar and a broken corner.
    const x=centre+.249,z=.055,y=top+.021;
    shade(x,z,.204,.191);
    turn(x,top,z,[[.084,0],[.091,.001],[.102,.011],[.182,.02],[.2,.035],[.196,.038],[.129,.021],[0,.021]],0xffedd3,glaze,24);
    turn(x,top,z,[[.198,.033],[.201,.035],[.197,.039],[.192,.038]],brass,metal,24);
    const p=(u,h,v)=>[x+.969*u-.247*v,y+h,z+.247*u+.969*v];
    const edge=[[-.127,-.057],[-.073,-.061],[.026,-.059],[.088,-.063],[.108,-.061],[.122,-.045],[.129,.004],[.124,.054],[.072,.061],[.02,.059],[-.084,.06],[-.124,.054],[-.129,.022],[-.125,-.012]];
    const butter=0xffe6b6,berry=0x9f2345;
    for(let l=0;l<3;l++){
       const lo=l*.054;
       const band=(i,j)=>{
         const [u,v]=edge[i%edge.length],rng=R8.hash(i%edge.length,j+l*13);
         const r=1+.046*(rng-.5);
         return p(u*r+.003*l,lo+.004*j+.0018*rng,v*r-.001*l)
       };
       for(let j=0;j<4;j++)for(let i=0;i<edge.length;i++){
         const col=[0xba5e22,0xf0bd6b,0xbf6b2a,0xdf9841][(j+(i%4===1?2:0))%4];
         face(band(i,j),band(i+1,j),band(i+1,j+1),band(i,j+1),col)
       }
       for(let i=0;i<edge.length/2-1;i++){
         const n=edge.length-1-i;
         face(band(i,4),band(i+1,4),band(n-1,4),band(n,4),l===2?0xda8d3b:caramel)
       }
       if(l===2)continue;
       for(let j=0;j<5;j++)for(let k of pair){
         const u=-.095+.048*j;
         const pip=(n,i)=>p(u+[.019,.026,.024,.011][i]*cos(n*TAU/7),lo+[.015,.029,.046,.055][i],.031*k+[.019,.024,.021,.015][i]*sin(n*TAU/7));
         for(let i=0;i<3;i++)for(let n=0;n<7;n++)face(pip(n,i),pip(n+1,i),pip(n+1,i+1),pip(n,i+1),i===1?0xffefcd:butter)
       }
       for(let i=0;i<edge.length;i++){
         const f=(j,h)=>{const [u,v]=edge[j%edge.length];return p(u*.941,lo+h+.002*cos(j%edge.length),v*.91)};
         face(f(i,.043),f(i+1,.043),f(i+1,.055),f(i,.055),berry,glaze)
       }
    }
    for(let j=0;j<5;j++){
       const u=(j-2)*.044;
       const rosette=(n,l)=>{
         const a=n*TAU/10+.31*l,v=[.021,.03,.024,.011,.002][l]*(n%2?.82:1);
         return p(u+v*cos(a)+l*l*.00054,.124+.011*l,v*sin(a))
       };
       for(let i=0;i<4;i++)for(let n=0;n<10;n++)face(rosette(n,i),rosette(n+1,i),rosette(n+1,i+1),rosette(n,i+1),i%2?ivory:0xfff1d9)
    }
    for(let j of pair){
       const pos=[],idx=[],ring=14;
       const P=(i,h,offset=0)=>{
          const a=i*TAU/ring,r=[.012,.022,.025,.023,.016,.009,.0008][h]+offset;
          return p(j*.049+r*cos(a)+h*.00146*j,.144+[0,.008,.018,.029,.041,.048,.051][h],r*sin(a)-.017)
       };
       for(let a=0;a<7;a++)for(let i=0;i<ring;i++){
          const q=a*ring+i,n=a*ring+(i+1)%ring;
          pos.push(...P(i,a));
          if(a)idx.push(q-ring,q,n,n,n-ring,q-ring);
          if(a>0&&a<5&&(i+a)%2===0){
             const A=P(i,a,.0009),u=.00153*cos(i*TAU/ring),v=.00153*sin(i*TAU/ring);
             face([A[0]-v,A[1],A[2]+u],[A[0],A[1]+.0022,A[2]],[A[0]+v,A[1],A[2]-u],[A[0],A[1]-.0022,A[2]],0xf6c27c)
          }
       }
       const fruit=new T.BufferGeometry();fruit.setAttribute('position',new T.Float32BufferAttribute(pos,3));
       fruit.setIndex(idx);fruit.computeVertexNormals();
       m.primitive(fruit,0,0,0,1,1,1,j===1?0xc73134:0xb71e27,glaze);fruit.dispose();
       for(let u of [-.071,.004]){
         const q=p(u*j,.146,.029*j);
         turn(...q,[[.006,0],[.014,.008],[.015,.018],[.009,.024],[.002,.023]],0x343456,glaze,8)
       }
    }
    for(let i=0;i<3;i++){
       const f=(u,v)=>p(.088+.043*u,.15+u*(i+1)*.008,.031*i*u+v);
       face(f(0,0),f(.41,.017),f(1,0),f(.56,-.014),i%2?0x598339:0x85a052)
    }
    for(let j=0;j<29;j++){
       const u=.218*R8.hash(j,31)-.109,v=j<18?-.084-.036*R8.hash(j,77):-.049+.093*R8.hash(j,8),h=j<18?.001+.013*(abs(v)/.18)**4:.126;
       const size=.003+.005*R8.hash(43,j);
       face(p(u,h,v),p(u+size,h+.002,v),p(u+size*.87,h+.003,v+size),p(u,h,v+size*.76),j<18?j%3?caramel:0xe4ad58:ivory)
    }
    m.end();
    const shadow=new T.BufferGeometry();
    shadow.setAttribute('position',new T.Float32BufferAttribute(shadowPoints,3));shadow.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shadow.setIndex(index);shadow.computeVertexNormals();
    R8.draw(g,shadow,occlusion,'器皿 · 接触影',false);
    return g
 }
 let restaurant=null;
 function dine(x,sit){
    const list=x>28?['tea','cake']:['meal','juice'];
    const rows=list.map(key=>{
       const item=civicSpec.items[key],qty=Citizen.profile.inventory[key]||0;
       return [item.name+' · '+item.price+' 岛币',qty>0?'用背包中的一份 · 余 '+qty:'在上弦餐厅柜面选购',async()=>{
          if(!qty){toast('请到本层上弦餐厅柜前购买'+item.name+'。');return}
          if(Life9.pending)return;
          if(await Life9.tx('use',{item:key,qty:1},()=>{}))sit()
       }]
    });
    Trips.pick('上弦餐厅 · 临江双人桌','柜台展示单价。选中餐点仅使用已有库存，不在桌边扣款。',[
      ['靠窗入座','免费 · 看江和留影',sit,true],...rows
    ])
 }
 function create(ctx,meta){
   const byKey=new Map(),{at,lot}=ctx;
   base=R8.group('澜弓 · 当层室内',ctx.group);
   const find=(t,j)=>byKey.get(t.id+(j+1));
   function add(t,j,P,Q){
     const y=meta.levels[j],height=meta.levels[j+1]-y;
     const id=t.id+(j+1),desc=item(t,j);
     if(!desc)throw Error('双帆缺少用途 '+id);
     const world=(u,h,v)=>at(t.x+u,y+h,v);
     const r=roomPlan({id,tower:t.id,level:j+1,x:t.x,y,height,seed:10413+j+97*t.k,
       hull:P.map(([x,z])=>[x-t.x,z]),ceiling:Q.map(([x,z])=>[x-t.x,z]),
       ...desc,job:studios[desc.type][1],world,landing:world(0,0,-5.22)},P,Q);
     colliders(ctx,r);byKey.set(id,r);suites[t.k]??=[];suites[t.k].push(r);
     r.tasks=[];
     for(const [key,title,action,range] of [['desk',r.job,()=>deskSession(r),1.436],['archive','查看当班档案',()=>archive(r),.932],['meeting','会商入座',()=>seat(r,true),1.143],['window','临江休息',()=>seat(r,false),1.181]]){
       const [u,v]=r.rooms[key],label=id+' · '+title;
       ctx.action(t.x+u,y,v,range,label,action);
       r.tasks.push({key,label,...world(u,0,v),range})
     }
     records.push(r)
   }
   function finish(){
     bridge(ctx,meta);kitchen(ctx,meta);
     const lobby=at(0,0,29.711);
     for(let t of meta.towers){
       for(let j of t.open){
         const r=find(t,j),name=r?.department??names[j]??(j===31?'弧桥 · 镜阵引光':j===t.n-4?t.k?'上弦餐厅':'江湾画廊':'江景观景台');
         const a=t.stops[j],id=t.id+(j+1);
         places.push({id,level:j+1,tower:t.id,y:a.y,x:a.x,z:a.z,yaw:a.yaw,pitch:a.pitch,
           name,agency:r?.agency||'澜弓双帆',service:r?.tasks||[],offices:!!r});
       }
       const p=at(t.x,0,-5.22);
       locations.push({id:'sqA1'+t.id,name:'澜弓双帆 · '+t.id+' 座',region:'飞汀湾',category:'办公',x:p.x,y:p.y,z:p.z,
         yaw:PI-lot.a,pitch:-.057,description:t.id==='A'?'客渡、港务、测绘、海上气象和船舶设计':'航运保险、海研、文旅、媒体与上弦餐厅',levels:t.n})
     }
     locations.unshift({id:ctx.id,name:meta.title,region:'飞汀湾',category:'办公',...lobby,yaw:-lot.a,pitch:.076,description:meta.desc,levels:54});
     meta.offices={records,places,locations,metrics};
     detailCallbacks.push((camera,quality)=>{
       const eye=camera.position;
       if(!resident.size&&!restaurant&&!belvedere&&!selected&&abs(eye.x-5444)>78&&abs(P.x-5444)>78&&(!state.peer||abs(state.peer.x-5444)>78))return;
       stream(camera,quality);
       const onBridge=abs(eye.y-lot.y-bridgeLevel-2.41)<5.678&&hypot(eye.x-lot.x,eye.z-lot.z)<(quality===0?34:47);
       if(onBridge&&!belvedere)belvedere=exhibition();
       if(!onBridge&&belvedere){base.remove(belvedere);belvedere.traverse(o=>{if(o.isMesh)o.geometry.dispose()});belvedere=null}
       const y=lot.y+meta.levels[42];
       const near=abs(eye.y-y-1.67)<3.098&&hypot(eye.x-5415.58,eye.z+1019.13)<33;
       if(near&&!restaurant)restaurant=serve(meta.levels[42]);
       if(!near&&restaurant){base.remove(restaurant);restaurant.traverse(o=>{if(o.isMesh)o.geometry.dispose()});restaurant=null}
     })
   }
   return {find,add,finish,dine}
 }
 return {create,records,places,locations,metrics,problem,get live(){return [...resident.keys()].map(r=>r.id)},get group(){return base}}
})();
