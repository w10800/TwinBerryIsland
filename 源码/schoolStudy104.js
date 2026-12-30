// Self-contained classroom activities. Only stamps and personal bests are persisted.
// All journal reads are late-bound, because Trips switches the book when residents change.
const SchoolStudy104=(()=>{
 'use strict';
 const info={
   class:['上课','应用题','先圈出已知量，再看问题。'],library:['办理借阅','书架检索','先看分区，再按索书号找书。'],
   nurse:['参观保健室','安静等候','让出床边通道，轻声交谈。'],office:['查校历','访客接待','登记、找教室、查手记。'],
   store:['核对清单','分架归还','球类、绘本和教具分别归架。'],rest:['休息','观察窗景','找一个安静的角落。'],
   wc:['使用洗手台','盥洗区','洗手台与独立隔间'],dining:['搭配午餐','配餐台','主食、配菜、水果各取一份。'],
   kitchen:['配餐实践','等分餐盘','先确定份数，再平均分。'],wash:['整理餐具','餐盘分类','对应图形和数量。'],
   sport:['体育课','器材归位','记住出库的顺序。'],math:['上课','几何拼图','周长是所有边长之和。'],
   theatre:['加入排演','镜头调度','全景交代环境，近景突出细节。'],art:['上课','色彩调配','观察颜料混合后的颜色。'],
   lab:['观察实验','浮沉实验','相同体积，比较质量。'],nature:['辨认标本','海岸标本','观察壳的形态。'],
   music:['节奏课','节拍练习','强拍与弱拍，四拍一组。'],sky:['上课','方向观测','面对北方，右手朝东。'],
   computer:['上课','网格寻路','横轴向右，纵轴向上。'],radio:['值日','广播排序','先报地点，再播活动安排。'],
   robot:['上课','小车指令','执行转向后再前进。']
 };
 const routes={
   sport:[['篮球','跳绳','软垫','篮球'],'按领用顺序交还'],
   radio:[['地点','内容','时间','署名'],'根据值班单播放'],
   stage:[['开幕','独白','合影','谢幕'],'把节目排回原位'],
   tide:[['低潮','涨潮','高潮','落潮'],'从水位最低时开始'],
   music:[['强','弱','次强','弱'],'按四拍顺序点出力度']
 };
 const cards={
   library:['书架按编号升序排放。312 与 316 之间应放哪一本？',['314 · 海岛鸟类','318 · 热带果树','309 · 近海航线'],'312 ＜ 314 ＜ 316'],
   store:['领出 7 盒，再归还 3 盒。原有 20 盒，架上还有多少？',['16 盒','14 盒','10 盒'],'20 − 7 ＋ 3 ＝ 16'],
   kitchen:['24 颗小番茄平均分给 6 盘，每盘放几颗？',['4 颗','6 颗','3 颗'],'24 ÷ 6 ＝ 4'],
   wash:['餐盘每摞 8 个，装满 5 摞再加 2 个。共收了几只？',['42 只','40 只','48 只'],'8 × 5 ＋ 2 ＝ 42'],
   math:['一张长 5 格、宽 3 格的航图，描一圈要走几格？',['16 格','15 格','8 格'],'相对边一样长，两长加两宽。'],
   theatre:['观众第一次见这座岛。用哪个镜头先交代岛和海的位置？',['远处的全景','铅笔尖的特写','演员手中一枚贝壳'],'全景能同时交代海岸和岛屿。'],
   art:['把黄色和蓝色水粉调在一起，最接近什么色系？',['绿色','紫色','橙色'],'再加一点黄，可以调出嫩叶色。'],
   lab:['两块同体积的积木都浮在同一池水中。蓝块浸水更深，哪块较重？',['蓝块','另一块','一定等重'],'漂浮时，排开的水越多，积木越重。'],
   nature:['标本台上一枚壳有螺旋纹，只有一个连续壳体。它更像什么？',['海螺','扇贝','海星'],'扇贝有两片壳，海星没有螺旋壳。'],
   sky:['站在庭院面向正北，右转 90 度，再转 180 度。现在朝哪？',['西','南','东'],'先朝东，再转半圈。'],
   computer:['从 (2, 1) 出发，向右走 3 格，再向上走 2 格。终点在哪？',['(5, 3)','(3, 5)','(2, 6)'],'横坐标加 3，纵坐标加 2。'],
   robot:['小车车头朝北。直行 2 格，左转后直行 1 格，终点在哪？',['起点西北','起点东北','起点正西'],'左转后朝西。北移两格，西移一格。'],
   grove:['从正门面向教学楼，偏金黄的树冠在哪边？',['左手庭院','右手庭院','两边都没有'],'西庭的暖色叶片与东庭的绿叶相对。']
 };
 function connect(c){
   const branch=c.site.variant===1,slot=branch?'tide':'apricot';
   const records=()=>Trips.book.school104?.[slot]||{};
   function stamp(code,detail,score){
     const book=Trips.book,entry=book.school104??={},page=entry[slot]??={};
     const old=page[code],first=!old;
     page[code]={detail,day:Math.floor(IslandClock.total/1440)+1,count:min(999,(old?.count||0)+1)};
     if(score!==undefined)page[code].best=min(score,old?.best??Infinity);
     Trips.store();chime();
     toast((first?'收到新印章　':'已完成　')+detail+(score===undefined?'':'　'+score.toFixed(1)+' 秒　最佳 '+page[code].best.toFixed(1)+' 秒'),3.2)
   }
   const topic=r=>r.kind==='class'?(branch?(r.k?'灯塔测距':'数潮池'):(['','草莓分篮','渡船座位','拼图面积'][r.k])):info[r.kind][1];
   const label=r=>r.no+' '+r.name+' · '+info[r.kind][0],chalk=r=>r.kind==='class'?problem(r,0)[0]:info[r.kind][2];
   const mark=r=>records()[r.no]?'✓ ':'';
   function schedule(){
     const t=IslandClock.minutes;
     return IslandClock.time(t)+'　'+(t<480||t>=1080?'自习开放':t<520?'早读时间':t<710?'上午课堂':t<800?'午餐与休息':t<950?'下午课堂':'社团活动')
   }
   // Draw the actual public floor plan, including door centres and the caller's local position.
   function diagram(k=-1,live=true){
     const ground=k<0,lim=branch?30:32,h=ground?66:branch?41:26;
     let shape='';
     const text=(x,z,label,size=1.67,color='#254841')=>{shape+='<text x="'+x+'" y="'+(z+size*.35)+'" fill="'+color+'" font-size="'+size+'">'+label+'</text>'};
     function box(x,z,w,d,color,rx=.27){
       shape+='<rect x="'+(x-w/2).toFixed(3)+'" y="'+(z-d/2).toFixed(3)+'" width="'+w.toFixed(3)+'" height="'+d.toFixed(3)+'" rx="'+rx+'" fill="'+color+'"/>'
     }
     const teal='#276b64',berry='#a64d3c',white='#fffbed',shade='#dce7d6';
     if(ground){
       box(0,0,76,64,shade,1.1);box(0,9,6,46,white);
       box(0,27,10,2.98,teal);text(0,27,'正门',1.92,white);
       box(-8.7,23.8,8.14,3.74,teal);text(-8.7,23.8,'门卫',1.77,white);
       box(34.27,12,3.7,34,'#e2b778');text(34.27,18,'送');text(34.27,21,'货');
       if(branch){
         for(const s of [-1,1]){
           box(10*s,.83,10.3,12.36,s<0?'#ca7752':'#709865',5);
           text(10*s,.83,s<0?'西庭':'东庭',2,white)
         }
         text(12,19,'踏石接力')
       }else{
         box(-19,10.35,28,15,teal);text(-19,10.35,'篮球场',2.35,white);
         box(18,10.35,21,14,berry);text(18,10.35,'露天剧场',2.35,white)
       }
     }
     box(0,branch?-18.5:-14,lim*2,branch?13:22,'#f4d89e');
     for(const s of [-1,1]){
       if(branch)box(23.5*s,0,13,24,'#f4d89e');
       box((lim-2.75)*s,-20.8,5.14,8,teal);text((lim-2.75)*s,-20.8,s<0?'西梯':'东梯',1.58,white)
     }
     box(0,-20.8,4.7,8,teal);text(0,-20.8,'电梯',1.57,white);
     if(!branch)text(0,-7.49,k>0?'窗厅':'门厅',1.76);
     if(branch&&!ground)text(0,1.46,k?'下方为树庭':'树庭',1.93);
     const f=c.floors[Math.max(k,0)];
     for(let r of f.rooms){
       const wing=abs(r.a)===PI/2,dx=sin(r.a),dz=cos(r.a),x=r.x-dx*r.d/2,z=r.z-dz*r.d/2;
       const W=wing?r.d:r.w,D=wing?r.w:r.d;
       box(x,z,W-.244,D-.244,r.kind==='class'?berry:r.kind==='wc'?'#5176a2':'#fefaf0');
       text(x,z,ground?(r.kind==='wc'?'盥洗':r.kind==='office'?'教务':r.kind==='library'?'图书馆':r.kind==='dining'?'食堂':r.kind==='sport'?'运动':r.kind==='kitchen'?'厨房':r.name.slice(0,3)):r.no,ground?1.43:2.16,['class','wc'].includes(r.kind)?white:teal);
       box(r.x,r.z,wing?.56:2.1,wing?2.1:.56,teal,.09)
     }
     if(live){
       const [u,v]=c.local(P.x,P.z);
       if(abs(u)<37.9&&abs(v)<32&&(ground||abs(P.y-f.y)<.57&&v<(branch?12:-3)&&abs(u)<lim)){
         shape+='<circle cx="'+u+'" cy="'+v+'" r="1.18" stroke="white" stroke-width=".35" fill="#cf4d25"/>'
       }
     }
     return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(ground?'-39 -33 78 66':'-34 -27 68 '+h)+'" width="100%" style="display:block;margin:10px auto;max-width:540px" text-anchor="middle" font-family="PingFang SC,sans-serif" font-weight="600">'+shape+'</svg>'
   }
   function guide(k=-1){
     const page=records();
     if(k<0){
       Trips.pick(c.name,schedule()+'　·　个人印章 '+Object.keys(page).length+' 枚。可随时旁听或补课。'+diagram(),[
         ...c.floors.map((f,i)=>[(i+1)+'F　'+f.name,f.rooms.map(r=>mark(r)+r.no).join('  '),()=>guide(i)]),
         ['操场与庭院',branch?'西庭观叶，东庭观潮，前院踏石':'西侧球场投篮或折返，东侧剧场排演',()=>Trips.pick('户外活动','到场地按互动键开始。',c.outdoor.filter(v=>v.kind!=='guide').map(v=>[v.label,page[v.kind]?'已盖章':'等待参加',()=>guide()]))],
         ['我的集章册','两岛各自记录，切换居民自动切换手记',()=>Trips.pick('校园印章',Object.keys(page).length?'查看各项完成记录':'走进教室开始第一课。',[...Object.values(page).map(p=>[p.detail,'第 '+p.day+' 天　完成 '+p.count+' 次'+(p.best?'　最快 '+p.best.toFixed(1)+' 秒':''),()=>guide()]),['返回楼层表','查看房间号',()=>guide()]])]
       ]);return
     }
     const f=c.floors[k];
     Trips.pick(c.name+'　'+(k+1)+'F',diagram(k)+'中央乘梯，两端步行上下。'+(branch?'两翼教室沿庭院木廊分布。':'进入北侧通廊后按房号找门。'),[
       ...f.rooms.map(r=>[mark(r)+r.no+'　'+r.name,location(r)+'　·　'+topic(r),()=>toast(location(r)+'　'+r.no+'　'+r.name+'，进入门内按互动键。',3)]),
       ['查看其他楼层','回到索引',()=>guide()]
     ])
   }
   function location(r){
     if(abs(r.a)===PI/2)return (r.x<0?'西翼':'东翼')+(['北段','中段','南段'][(r.z+8)/8]);
     return (r.a===0?'北排':'南排')+(r.x<0?'西侧':'东侧')
   }
   function problem(r,j){
     const a=(+r.no%6)+3+j,u=r.k+2,v=u+j;
     let text,result;
     if(branch){
       if(r.k){text='船每小时走 '+a+' 海里，'+v+' 小时走多远？';result=a*v}
       else{text='潮池有 '+a+' 只蟹，又爬来 '+u+' 只。一共几只？';result=a+u}
     }else if(r.k===1){text=a+' 颗草莓，拿走 '+u+' 颗，还剩多少？';result=a-u}
     else if(r.k===2){text='船上有 '+a+' 排，每排 '+v+' 座。一共几座？';result=a*v}
     else{text='长 '+a+' 格，宽 '+v+' 格，共几个单位方格？';result=a*v}
     return [text,[result,result+1,result+3].map(String),'可以画图或列式，答案是 '+result+'。']
   }
   function quiz(key,name,q,done,turn=0){
     const [text,answers,hint]=q,n=answers.length,shift=(key.length+key.charCodeAt(key.length-1)+turn)%n;
     Trips.pick(name,text,answers.map((_,i)=>{
       const j=(i+shift)%n;
       return [answers[j],'提交答案',()=>{
         if(!j){done();return}
         Trips.pick('再想一想',hint,[['再试一次','带着提示重新作答',()=>quiz(key,name,q,done,turn+1)]])
       }]
     }))
   }
   function sequence(key,name,t,i=-1){
     const [order,hint]=routes[t],choices=[...new Set(order)].sort();
     if(i<0){Trips.pick(name,hint+'　'+order.join(' → '),[['开始','记住顺序再点选',()=>sequence(key,name,t,0)]]);return}
     Trips.pick(name,hint+'　'+i+' / '+order.length+'　'+order.slice(0,i).join(' → '),choices.map(s=>[s,'选作第 '+(i+1)+' 步',()=>{
       if(s!==order[i]){toast('顺序不对，回看值班卡。');sequence(key,name,t);return}
       if(i===order.length-1)stamp(key,name);else sequence(key,name,t,i+1)
     }]))
   }
   function lunch(r,items=[]){
     const menu=[['蔬菜饭','南瓜面'],['烤玉米','拌黄瓜'],['草莓','蓝莓']];
     Trips.pick('今日配餐',items.join('　')||'从主食开始搭配。',menu[items.length].map(d=>[d,['主食','配菜','水果'][items.length],()=>{
       const next=items.concat(d);
       if(next.length<3)lunch(r,next);else stamp(r.no,'午餐 · '+next.join('、'))
     }]))
   }
   function open(r){
     const k=r.no,t=r.kind,name=r.name+' · '+topic(r),done=()=>stamp(k,name);
     if(t==='class'){
       const task=i=>quiz(k,name+'　'+(i+1)+' / 3',problem(r,i),()=>i<2?task(i+1):done(),i);
       Trips.pick(r.name,schedule()+'　'+topic(r)+'。答对三道题获得本班印章。',[
         ['开始上课',info.class[2],()=>task(0)],['查看本层',location(r),()=>guide(r.k)]
       ])
     }else if(t==='dining')lunch(r);
     else if(t==='office')Trips.pick(r.name,schedule(),[['查看分班与房号','按楼层查找',()=>guide()],['访客登记','领取参观印章',done]]);
     else if(t==='wc'){toast('洗好手，关上水龙头。');return}
     else if(routes[t])sequence(k,name,t);
     else if(cards[t])quiz(k,name,cards[t],done);
     else Trips.pick(r.name,info[t][2],[[t==='nurse'?'在等候区歇脚':'静坐观察','结束后记入参观手记',done],['本层索引','看看下一站',()=>guide(r.k)]])
   }
   let active=null;
   function race(kind){
     const basketball=kind==='sprint';
     const pts=basketball?[[-31.84,10.193],[-6.18,10.193],[-19.006,10.193]]:
       Array.from({length:6},(_,j)=>[10.091+sin(j*2.355)*1.986,15.724+1.584*j]);
     let first=basketball?0:1;
     Trips.pick(basketball?'触线折返':'踏石接力',basketball?'先跑到西篮下，再到东篮下，最后回到中圈。':'从第一块石头出发，依次踏过东庭其余五块彩石。',[
       ['开始计时','限时 45 秒，离校自动停止',()=>{
         active={kind,pts,i:first,time:state.time,warp:state.warp};
         toast(basketball?'先去西侧篮下，再到东侧。':'向校门跑，依次经过东庭彩石。',3)
       }],...(active?[['结束活动','清除本次计时',()=>{active=null}]]:[])
     ])
   }
   game.tick(()=>{
     if(!active)return;
     const {kind,pts,i,time,warp}=active,[u,v]=c.local(P.x,P.z),dt=state.time-time;
     if(state.warp!==warp||dt>45||abs(u)>37||abs(v)>32||state.travel||state.boat||abs(P.y-c.y)>2.2){
       active=null;toast('本次计时结束，可在起点重新挑战。');return
     }
     if(hypot(u-pts[i][0],v-pts[i][1])>(kind==='sprint'?1.86:1.021))return;
     if(++active.i===pts.length){active=null;stamp(kind,kind==='sprint'?'触线折返':'踏石接力',+dt.toFixed(1))}
     else toast(kind==='sprint'?(i?'最后回到中圈！':'再去东侧篮下！'):(i+1)+' / 6　继续向前',1.17)
   });
   function shot(){
     const html='<p class="outingNote">看准滑块进入中间的金色区间，按下投篮。</p><div style="height:28px;background:linear-gradient(90deg,#24625a 38%,#e0ab52 38% 62%,#24625a 62%);border-radius:14px"><div id="sch104Meter" style="height:100%;width:3%;border-radius:9px;background:white"></div></div><button id="sch104Shoot" class="principal" style="margin-top:18px;width:100%">投篮</button>';
     let t=0;
     Trips.menu('罚球线练习',html,{sch104Shoot:()=>{
       closeSheet();
       if(abs(t-.5)<.12)stamp('basket','罚球命中');
       else Trips.pick('篮球擦框而出','滑块进入中段再投。',[['再来一球','回到罚球线',shot]])
     }});
     const meter=$('sch104Meter'),start=performance.now();
     function frame(now){
       if(!meter?.isConnected||!state.modal)return;
       t=(1-cos((now-start)*.0034))*.5;meter.style.marginLeft=(t*97)+'%';requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   }
   function outside(t){
     if(t==='guide')return guide();
     if(t==='sprint'||t==='relay')return race(t);
     if(t==='basket')return shot();
     if(t==='grove')return quiz(t,'庭院写生',cards.grove,()=>stamp(t,'西庭观察'));
     sequence(t,t==='stage'?'校庆排演':'潮汐记录',t)
   }
   return {records,label,topic,chalk,open,guide,diagram,outside}
 }
 return {connect}
})();
