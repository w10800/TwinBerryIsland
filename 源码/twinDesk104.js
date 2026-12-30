// 岛上各机构的工作清单。所有任务的案卷和数字均为游戏内演练。
const TwinDesk104=(()=>{
 const catalog={
  bay:{
   A:'civic 双莓岛政府办公楼 市民来信 办事咨询 公共会商 城市更新 项目评议 便民服务 市政协调 政务督办 岛务会议',
   B:'library 双莓城市图书馆 童书与绘本 地方文献 旅行地图 海洋科普 文学阅览 盲文与大字本 建筑艺术 声音资料',
   D:'plan 会展商务服务中心 展商接待 展位布置 客流组织 会务协同 场地预订 布展物资',
   E:'civic 城市志愿站 服务签到 陪同导览 志愿培训 街区协作 失物招领',
   F:'media 蓝港文旅服务厅 滨海信息 交通指引 旅宿推介 展会导览 假日编辑'},
  step:{
   A:'home 购房服务中心 房源咨询 安居申请 户型查阅 看房预约 置业咨询 测绘复核 交付服务 社区接待',
   B:'plan 不动产测绘中心 测区登记 权属勘界 影像判读 面积复核 图件校审 地籍编录 三维建模 图纸交付',
   C:'archive 居住档案馆 房籍接收 总图登记 交付存档 变更核查 图纸修复 权属检索',
   D:'plan 社区设计院 居住方案 无障碍研究 街角空间 绿地设计 模型工房 公共设施',
   E:'material 住宅材料展室 木作选样 石材打样 织物打样 金属构件 光影比色',
   F:'home 迁居咨询中心 迁居接洽 地段导览 家庭选房 验房咨询 搬迁安排'},
  aero:{
   A:'monitor 环境监测中心 采样登记 雨量监测 噪声测量 空气观测 仪器校准 植被变化 监测报告',
   B:'media 政府信息办 信息公开 发布协调 影音制作 无障碍发布 数据汇编 网站编辑 民意调查',
   D:'monitor 风能气象台 风况记录 观测值守 能源气象 天气演播 风向判读',
   E:'archive 数据开放工坊 公共数据 目录校对 资料借阅 开放访问',
   F:'media 公共广播中心 节目制作 新闻播音 录音剪辑 稿件审查 应急演播'},
  river:{
   A:'tax 税务局 开业登记 票据申领 申报辅导 收入核算 票据核验 退补核对 小店服务 账册查验 咨询与申诉',
   B:'budget 财政预算中心 预算编制 支出评估 公共采购 执行监测 决算汇总 绩效评议 信息披露',
   C:'archive 票据档案馆 票据受理 年份编目 扫描校勘 数字备份 原件保管 查阅服务',
   D:'civic 企业服务中心 创业咨询 项目受理 招商洽谈 市集登记 创业辅导 场地协调',
   E:'tax 商户服务站 领票辅导 账目核对 商铺登记 窗口预约 票根查验',
   F:'budget 创业孵化工坊 成本测算 租金预算 创意打样 企划提案 共享会议 举办路演'},
  sail:{
   A:'monitor 海洋生态署 潮间带监测 珊瑚修复 浮标观测 海洋样本 海草普查 净滩协调 海岸巡护 水质记录',
   B:'marine 海事交通中心 船舶登记 港池调度 航标维护 泊位管理 客运时刻 轮渡联络'},
  pier:{
   A:'energy 水电地热局 供电调度 热网运行 地热利用 计量服务 能源核算 设备检修 热泵示范 管网规划',
   B:'water 城市供水中心 用水受理 水源巡护 泵站运行 配水调度 管线养护 抄表复核 水质档案 节水课堂 供需规划',
   C:'energy 清洁能源调度站 风电并网 太阳能汇流 蓄能调度 地热联供 余热回收'},
  arts:{
   A:'plan 城市规划展览馆 街区模型 道路设计 历史风貌 绿道方案 展览策划 城市沙盘 模型制作',
   B:'archive 双莓岛档案馆 馆藏接收 整理编目 修复装帧 城建档案 地图档案 影像档案 口述历史 数字化 公共查阅'},
  falls:{
   A:'forest 林业局 林籍登记 育苗基地 山林巡护 古树名木 林地修复 森林调查 树种保育 林道维护',
   B:'forest 山地公园管理处 游径管理 山花花期 观鸟记录 林间驿站 树木抚育 山谷复育',
   C:'library 自然教育馆 自然绘本 动物图鉴 树木标本 山谷影像 户外课堂'}
 };
 const actions={
   civic:'窗口分办',library:'索书归架',archive:'案卷校年',energy:'电网调峰',water:'配水调度',
   tax:'核对票根',budget:'分配预算',monitor:'观测判读',home:'匹配户型',plan:'图纸量算',
   marine:'泊位调配',media:'审校简讯',forest:'苗圃配置',material:'校对样板'
 };
 const divisions={
   civic:'预约 收件 初核 评议 回访 公开',library:'选书 导读 编目 典藏 研习 共读',
   archive:'查阅 整理 装盒 索引 数字化 特藏',energy:'值班 测算 模拟 校核 调度 会审',
   water:'受理 取样 分析 管线 调配 审定',tax:'受理 编号 计量 复核 服务 评审',
   budget:'咨询 受理 核算 评议 调整 汇总',monitor:'登记 器材 样本 分析 复核 公报',
   home:'咨询 预约 核验 测绘 导览 协调',plan:'制图 选材 推演 打样 评议 修订',
   marine:'受理 观测 记录 排班 协调 会商',media:'接收 采编 播音 复核 发布 反馈',
   forest:'样区 选苗 勘察 档案 复核 交流',material:'采集 比色 试装 复核 展陈 样库'
 };
 function profile(city,key){
   const [sector,name,...units]=catalog[city][key].split(' ');
   return {sector,name,units}
 }
 const books=[
  ['桥上的第七扇窗','城市文学','午后的影子从百叶缝里漏下来，落在连桥最窄的地方。','小禾每次经过都要数到第七扇窗。那是唯一能同时看见两座港口的地方。','今天她带来了两张纸，沿着天际线一张画旧城，一张画新城。'],
  ['寄给秋天的叶子','自然观察','松针从本子的夹层里滑出，落在写着春天的那一页。','旁边压着一片扇形的银杏叶。叶脉从叶柄起步，一分为二，再分为四。','合上本子，山林里便有了两个季节。'],
  ['水面以下','海洋图志','船影驶过海草床，水面以下亮起一串银色的鳞片。','一条幼鱼钻进草叶之间。另一条跟了上去，露出一小截尾巴。','潮水把这幅图沿着沙岸向前挪了几步。'],
  ['风灯值日生','童话绘本','灯塔的小灯泡打了个喷嚏，短短地熄了一秒。','远处的船以为它在眨眼，也闪了闪甲板上的灯。','从那天起，小灯泡爱上了夜班。'],
  ['半张蓝图','营造手记','建筑师把图纸折起一半，剩下的一半只有一排柱子。','阳光从窗子里斜进来，每根柱子都在白纸上添了一道影子。','他把阴影连成线，在那条线上画出了一排长椅。'],
  ['打烊以后','地方掌故','旧港的商铺打烊时，老板总把最后一盏灯朝向码头。','有一天，夜航的邮船把一封写给那盏灯的信交到他手里。','那是一张空白明信片，背面只有一颗用铅笔描过的星。'],
  ['有声的山谷','声音档案','第一段录音里只有风。第二段录音里，能听见很轻的脚步。','护林员说，那是鸟在屋檐上走。再听一次，果然有爪尖掠过瓦片的轻响。','录音的最后，鸟飞走了。'],
  ['晴川一日','旅行地图','从连廊下到街面，朝水声传来的方向走。','在第一座桥上停一停，看看水里的云，再从树荫里穿过集市。','黄昏时，沿着早晨的脚印回到桥上，云已经换了形状。'],
  ['电车停靠以前','交通图册','窗框里的电车很小，停在桥头时像一粒橙色的种子。','开车铃一响，路口的红灯先亮。步行的人站在树下，隔着栏杆相望。','记下第一班车的方向，明天就能比太阳更早到对岸。'],
  ['书脊的颜色','装帧札记','老装帧师的工具盒里，有一小束刷糨糊的马尾。','他拿布比了比窗外的水面，选中一块雨后才有的青色。','书合起来，水纹沿着书脊一直走到书脚。'],
  ['第一册地名','岛屿方志','有人提议把背风的巷子叫作松针巷，小贩提议叫面包巷。','争论了两天，测绘员在地图空白处搁下铅笔去买早餐。','再回来时，风把松针和面包屑都吹到了纸上。'],
  ['灯下的译者','人物小传','她花了整个夏天，替南岸的孩子翻译一本关于雪的书。','写到最后一页时，她想起刨冰上那层细而松的白霜。','孩子们读完，约她星期六到小店去尝一场雪。'],
  ['水轮的影子','机械小史','最早的水轮只有八片木板。木匠要看清榫头，便给其中一片涂了颜色。','孩子们从涂色的那片开始数，一分钟又一分钟。','他们发明了一种只在涨潮时走动的钟。'],
  ['一张凸起的地图','无障碍设计','地图上的步道由连续的短棱连成，转弯处有一颗圆点。','用指腹穿过树林和桥，沿着第二条支线往回走。','回到出发点，手掌里已经有了一座小岛。'],
  ['等潮的人','港口文学','看潮员每天在栏杆上挂一块写着水位的木牌。','一个孩子问他，海水晚上会不会回家。','他把木牌翻到背面，画下了岸边的一轮月亮。'],
  ['温室里的雨','自然观察','雨点敲在玻璃顶上，温室里的叶子却一点也没湿。','园丁打开雾化器，小水珠一下子挂满了叶尖。','窗外的雨停了，窗内的雨才刚刚开始。'],
  ['音乐厅最后一排','声音档案','调音师走到大厅最远的一个角，把耳朵转向舞台。','他听见一声翻谱，接着是全场同时安静下来的声音。','他在记录本里写下，最后一排也离舞台很近。'],
  ['玻璃下的树影','营造手记','建筑师在立面图上给一棵树留了三层楼高的位置。','五年后，树冠刚好够到二楼一扇很小的窗。','有人坐在那扇窗后，画了一张新的立面图。'],
  ['远行的纸箱','地方掌故','搬迁日，所有纸箱都写着去处，只有一只写着「先开」。','新家门一关，大家都围过来。箱底有茶壶、六只茶杯和一盒饼干。','还没摆家具，新客厅就有了第一场茶会。'],
  ['蓝晒小记','工艺图录','在纸上排好枝叶，压上一块玻璃，搬到晴窗下面。','等一等，再等一等，叶片的影子把时间留在了纸上。','冲洗之后，浅色的叶脉浮在一片蓝里。'],
  ['朝北的书桌','城市文学','他搬来一张很窄的书桌，刚好能放进窗台和书架之间。','每天午后，邻楼有一扇窗会把太阳反送给他。','他总在那几分钟里给远方写一封信。'],
  ['一把小尺','测绘入门','先量出模型桥的长度，再看图角的小尺。','一格代表十米，桥身横过七格，左右两段引桥各占两格。','把它们加起来，看看一百一十米的路有多长。'],
  ['橱窗巡礼','旅行地图','傍晚，沿着城里的橱窗走一遍。','先数有灯的木格，再找一找窗玻璃里亮起的另一条街。','最后在街角转身，你会看见两排灯光交会。'],
  ['最后一张借书卡','馆藏史','纸卡时代结束那天，馆员把最后一张卡压进透明夹页。','卡上留下三十六次借阅，最后一行是一对很小的脚印。','那是小读者第一次走进图书馆时，自己画下的签名。']
 ];
 const archives=[
   ['绿湾干渠竣工图','DW · 1986 / 04','竣工蓝图，折叠六开。原图保存在平放图柜。','干渠从旧水车处折向山脚，图上用两道细线标出检修道。','复核图边补记，1989 年增设的小桥用蓝线另绘。'],
   ['公共阅览室开放日','WH · 1992 / 07','馆务日志，墨水手写，共九页。','最初的阅览室每天午间开门，首批有五十六张读书证。','附第一周的座位表，窗边留了两把给小读者的矮椅。'],
   ['沿岸街坊门牌沿革','FJ · 1997 / 16','沿街测记，带一张手绘门牌对照表。','旧港街和树影街合并，朝海一侧保留原有单号。','图中标星的拱门为街区共同入口，迁居前按新旧号码互查。'],
   ['渡船票样','PJ · 2001 / 02','旧制票根，三种底色，存根与乘客联对折保存。','早班票边沿有一道月牙缺口，日间班次是圆形。','换乘联在下船时收回，馆藏仅保留当年的样张。'],
   ['雨后测量记录','ST · 2006 / 09','气象台赠册，内附月度折线图。','山海的上午比港口多一阵雨，值班员补录了两处巡测点。','有一页留下小片水印，扫描副本按原色保存。'],
   ['会展城公共艺术征集','GW · 2011 / 13','征集底稿，附八份署名模型说明。','主题为穿过大厅的海风。方案要求作品从两侧均可观赏。','入选作品把灯带藏进木肋下缘，夜间从桥面也可辨认。'],
   ['旧楼修缮公示图','FJ · 2018 / 18','街坊档案，立面色卡和修缮节点各一份。','木格窗的下半部保留原扇，上方改成可通风的亮子。','新门槛在交付后改成小坡道，复查照片收在末页。'],
   ['市场结算凭单','PJ · 2022 / 22','市集收据汇编，按摊位和月份排列。','蓝色联随货走，薄纸副联留作日终汇总。','抽屉右边有一份空白的样单，和核印台上的式样相同。']
 ];
 function reading(r){
    if(r.sector!=='archive')return books;
    return archives.map((_,j)=>archives[(j+(r.host.variant===1?2:r.host.variant===3?3:0))%archives.length])
 }
 const cards=new Map(),shelf=new Set();
 const areas=['蓝港','晴川','云帆','百川','珊瑚','春潮','澄湾','山海'];
 function sheetFor(r,k){
   const i=r.seed+k*17,a=i%7+3,b=(i*3)%8+5,c=(i*7)%5+2,u=i%3,zone=areas[i%8];
   const make=(text,values,index,note)=>({text,values:values.map(String),index,note});
   const pick=(text,target,x,y,note)=>{
      const list=[x,y];list.splice(u,0,target);
      return make(text,list,u,note)
   };
   const number=(text,answer,unit,note)=>pick(text,answer+unit,(answer+c)+unit,(answer-1)+unit,note);
   switch(r.sector){
    case 'library':{
       const book=books[i%books.length];
       return pick('新书《'+book[0]+'》　扉页标注「'+book[1]+'」。请把它送到对应分馆。',book[1],...Array.from(new Set(books.filter(b=>b[1]!==book[1]).map(b=>b[1]))).slice(0,2),'已归架至'+book[1])
    }
    case 'archive':{
       const year=1982+i%40,base=Math.floor(year/5)*5;
       return pick(zone+'卷宗 '+year+' 年 · 第 '+a+' 号。按五年一格的年份入柜。',base+'–'+(base+4),base-5+'–'+(base-1),base+5+'–'+(base+9),'档号 '+year+' / '+a)
    }
    case 'tax':return number('市集模拟票据 • '+a+' 份 × '+b+' 岛币，冲回 '+c+' 岛币，净额多少？',a*b-c,' 币','已将冲回项记入副联');
    case 'budget':return number(zone+'社区有 '+(a*b+45)+' 币，支出 '+b+' 份 × '+c+' 币，余额多少？',a*b+45-b*c,' 币','已核对项目余额');
    case 'energy':return number('晚峰需要 '+(a+b+c)+' 格。风电 '+a+' 格、地热 '+b+' 格，储能要补多少？',c,' 格','供需已平衡');
    case 'water':return number('高位池有 '+(a*b+24)+' 吨，向 '+a+' 个街区各送 '+b+' 吨，流入 '+c+' 吨。池中还剩多少？',24+c,' 吨','水量账已平');
    case 'monitor':{
       const d=[a,b,1+c+a];if(d[2]===b)d[2]+=2;if(d[0]===b)d[0]--;
       return make(zone+'站 • 三路读数 '+d.join(' / ')+'，请把峰值通道送交复读。',['甲','乙','丙'],d.indexOf(Math.max(...d)),'最高读数 '+Math.max(...d))
    }
    case 'home':{
       const rooms=1+i%4,price=a*11;
       return pick('住户要 '+rooms+' 室、预算 '+price+' 万以内，带阳台。挑出符合条件的样板。',rooms+'室 阳台 '+(price-2)+'万',rooms+'室 阳台 '+(price+1)+'万',(rooms+1)+'室 '+(price-4)+'万','已加入看房意向单')
    }
    case 'plan':return number('图上庭院长 '+a+' 米、宽 '+b+' 米，扣去 '+c+' 平方米的设备井，求可用面积。',a*b-c,' m²','已标注实用面积');
    case 'marine':return pick('船长 '+(a+12)+' 米，按本港游戏规则加 2 米余量，选刚好够用的泊位。',(a+14)+'米',(a+13)+'米',(a+16)+'米','潮门船班已配位');
    case 'forest':return number('苗床有 '+a+' 排，每排 '+b+' 株。补种 '+c+' 株后共多少？',a*b+c,' 株','已更新苗圃台账');
    case 'media':return pick('核对原稿「'+zone+' • '+a+'号 • '+b+'时」。送播哪一条？',zone+' '+a+'号 '+b+'时',zone+' '+(a+1)+'号 '+b+'时',areas[(i+2)%8]+' '+a+'号 '+b+'时','已校对地名与时间');
    case 'material':return pick('样板单依次要「浅梣、湖绿、暖铜」。按工艺顺序配组。','木 → 布 → 金属','布 → 木 → 金属','金属 → 布 → 木','样板已装夹');
    default:{
       const jobs=['补领借阅证','调取老地图','咨询迁居','报修水表','申请苗木','核对票据','递交公告','查找泊位'];
       const units=['图书馆','档案馆','购房中心','供水中心','林业局','税务局','信息办','海事中心'];
       return pick(zone+'居民来办「'+jobs[i%8]+'」，应转交哪个窗口？',units[i%8],units[(i+1)%8],units[(i+4)%8],'已转交'+units[i%8])
    }
   }
 }
 let home=null;
 function camera(r,point,view){
   const aim=new V(r.x+point.tx,r.y+point.ty,r.z+point.tz);
   const t=Trips.active,theta=t.pan+view*.407,d=point.distance||1.28;
   const eye=new V(aim.x+d*sin(theta),aim.y+.211+clamp(t.tilt,-.42,.52),aim.z+d*cos(theta));
   Trips.gaze(eye,aim,view?52:62)
 }
 function start(r,p){
   const title=r.floor+'F · '+r.unit+' · '+actions[r.sector];
   let stage=0,choice=0,feedback='',turn=0;
   const job=()=>sheetFor(r,stage),code=r.id;
   function submit(){
      if(stage===3){stage=choice=0;feedback='';return}
      if(choice!==job().index){feedback='请再核对案单　';return}
      feedback=job().note+'　';stage++;choice=0;
      if(stage===3){if(typeof partial9!=='undefined')partial9.cityWork104?.('cityCounter');cards.set(code,(cards.get(code)||0)+1);feedback='已办结三件 · 今日 '+cards.size+' 层留印'}
   }
   const move=n=>{if(stage<3){choice=(choice+n+3)%3;feedback=''}};
   const buttons=[['KeyA','上一项',()=>move(-1)],['KeyD','下一项',()=>move(1)],['Space',()=>stage===3?'再办一次':'确认',submit,'main'],['KeyC','侧看',()=>{turn=1-turn}],['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave()]];
   if(r.name==='购房服务中心'&&home)buttons.splice(0,0,['KeyR','购房服务',()=>{Trips.leave(true);home(r)}]);
   return Trips.begin({title,kind:'twinOffice104',buttons,tick(){
      if(stage===3)Trips.status(feedback,'按空格可重开，按 E 返回窗口。',1);
      else {
         const task=job();Trips.status('第 '+(stage+1)+' 件　'+task.text,feedback+task.values.map((s,i)=>i===choice?'【'+s+'】':s).join('　'),stage/3)
      }
      r.live?.panel?.(stage,choice,feedback)
   },lens(){camera(r,p,turn)},free(){r.live?.panel?.(0,0,'')}})
 }
 function read(r,p){
   const catalog=reading(r),archive=r.sector==='archive',token=()=>catalog[i][0];
   let i=r.seed%catalog.length,page=0;
   const render=()=>r.live?.page?.(catalog[i],page);
   const change=d=>{i=(i+d+catalog.length)%catalog.length;page=0;render()};
   const turn=()=>{page=(page+1)%3;render()};
   return Trips.begin({kind:'twinRead104',title:r.unit+' · 窗前阅览',enter:render,
     buttons:[['KeyA','上一本',()=>change(-1)],['KeyD','下一本',()=>change(1)],['Space','翻页',turn,'main'],
       ['KeyC',()=>shelf.has(token())?(archive?'撤签':'归还'):(archive?'摘录':'借阅'),()=>shelf.has(token())?shelf.delete(token()):shelf.add(token())],['KeyF','留影',()=>Trips.snapshot(catalog[i][0])],['KeyE','合书',()=>Trips.leave()]],
     tick(){const b=catalog[i];render();Trips.status('《'+b[0]+'》 '+(page+1)+' / 3　'+(shelf.has(token())?(archive?'已摘录':'已借阅'):(archive?'档案副本':'馆内本')),b[page+2])},
     lens(){camera(r,p,0)}})
 }
 return {profile,reading,actions,divisions,books,start,read,cards,shelf,sheetFor,housing(fn){home=fn}}
})();
