// Guest-facing stations are on the working side of the counter, never
// on the queue line. An attendant does not make a second sales region.
function HouseTeams103(stay){
 const posts=[];
 const desk=(id,x,y,z,a,role,text,start=423,end=1345,style=2)=>{
    const l=stay(id,x,z,a,y,role,{night:true,style});
    l.story=text;l.post={start,end};posts.push(l);return l
 };
 const guide='三至十八层是套房。东窗的观景镜能换倍率，另一边是茶席。二楼画廊尽头有一座通往餐厅的连桥。';
 desk('crescent',-46.899,2,-70.292,0,'礼宾',guide,0,1440);
 desk('crescent',-43.149,2,-70.278,0,'前台','在这里选房或退房。需要寄存的话，行李车旁就是礼宾台。',416,1375,1);
 desk('crescent',-58.392,2,-81.398,0,'咖啡师','可以试试莓果气泡饮，再带一份刚出炉的面包。',389,1335,1);
 desk('crescent',-33.981,2,-81.412,0,'店员','星图灯和贝饰就摆在面前，选中价签可以转动看看。',503,1275,2);
 desk('bayView',-44.306,88.8,-80.761,0,'茶师','上面一层是风庭。露台的水镜旁，是看月牙湾日落的好位置。',392,1411,3);
 const night=[
    ['nightSea',931.827,-511.68,0,'鱼铺分装师','鱼铺的鲜鱼放在碎冰上，配上后架的海盐，带回去也能做一顿海鲜大餐。'],
    ['nightCraft',944.173,-488.32,PI,'制皂师','我在配海盐和椰子油。隔壁的工坊能自己压一块海盐皂。'],
    ['nightGrill',968.54,-517.04,PI,'炙烤师','烤台在里侧，前面是点单台。热腾腾的餐盒可以带到海台吃。'],
    ['nightTea',976.173,-488.32,PI,'手冲师','咖啡磨好后分几次注水。你也可以自己试一杯。'],
    ['nightGift',995.827,-511.68,0,'礼品包装师','贝饰、星图灯和手工皂都有各自的礼盒。走到前柜可以近看选品。'],
    ['nightDye',1000.42,-482.96,0,'染灯师','挑一盏喜欢的灯，给它印上图案。天黑后再到海台看看。']
 ];
 night.forEach(([id,x,z,a,role,text],i)=>desk(id,x,1.796,z,a,role,text,492,1425,i%2?2:1));
 const title={bakery:'面包师',restaurant:'餐厅领班',cafe:'咖啡师',florist:'花艺师',pier:'船务员',visitor:'礼宾',luggage:'行李员',bank:'柜员',pharmacy:'接待',wellness:'芳疗师',market:'店员',mall:'店员',post:'邮务员'};
 for(const b of RiverCity10.sites)for(const q of b.levels){
    if(!title[q.role])continue;
    const food=['restaurant','cafe','bakery'].includes(q.role);
    const story=food?'柜台前选好餐点，两侧还有可以近看的货架。靠窗的座位能看见晴川河。':
       q.role==='bank'?'正面是办理业务的窗口，转到侧面还有独立的洽谈席。':
       q.role==='pier'?'想从水面看月弧桥，可以到旁边的航线图前选择码头。':
       '欢迎来'+b.name+'。这层的服务在台前办理，电梯在另一侧。';
    const u=food?-4.265:-5.71,v=-3.51;
    desk(b.id,b.x+b.s*v,q.y,b.z-b.s*u,b.a,title[q.role],story,
       q.role==='bakery'?336:480,food?1365:1270,q.j%2?2:1)
 }
 const services=[
    ['laguna',-68.61,2,118.401,PI,'礼宾'],
    ['laguna',-65.792,2,118.361,PI,'前台'],
    ['F',101.762,2,-25.04,PI,'泳池接待'],
    ['F',89.874,2,-26.02,PI,'调饮师'],
    ['H',51.621,2,9.005,-PI/2,'租艇员'],
    ['F',95.919,1.807,52.558,PI/2,'水庭接待'],
    ['reef',-25.13,0.56,46.98,PI,'浮桥教练'],
    ['reef',37.25,0.73,68.842,0,'茶点师'],
    ['reef',-32.65,8.394,63.863,PI,'补给员'],
    ['reef',-30.097,17.634,58.392,0,'环湾值守'],
    ['bayClub',-26.262,2,-113.505,0,'西点柜员'],
    ['bayClub',-28.557,7.4,-105.957,0,'芳疗接待'],
    ['bayChapel',-3.875,2,-88.876,-PI/2,'花艺师'],
    ['baySwim',-51.637,2,-100.258,PI,'净巾服务'],
    ['bayCourt',-59.498,1.943,-51.775,PI/2,'茶席服务'],
    ['P',-4.054,2,-33.286,0,'迎席'],
    ['P',-0.499,2,-45.056,0,'餐饮收银'],
    ['P',-4.714,2,-47.538,PI,'餐饮备餐'],
    ['P',11.115,2,-46.916,PI,'明档主厨'],
    ['P',13.173,2,-44.978,0,'明档收银'],
    ['bayLounge',4.769,8.8,-42.705,0,'浮光调饮'],
    ['bayLounge',1.288,8.8,-42.704,0,'浮光待客'],
    ['L',4.306,2,-104.046,PI,'礼宾接待'],
    ['L',19.098,2,-104.012,PI,'行李收存'],
    ['L',5.846,2,-100.514,0,'外带咖啡'],
    ['L',-57.743,2,-125.21,-PI/2,'收银'],
    ['portWharborlab',-110.955,1.94,-198.75,PI/2,'航务调度接待'],
    ['portWsalon',-51.955,1.94,-198.75,PI/2,'美术馆讲解员'],
    ['portWpress',-91.045,1.94,-155.65,-PI/2,'印工'],
    ['portWexpo',56.045,1.94,-198.75,PI/2,'展务接待'],
    ['portWshells',94.955,1.94,-156.25,-PI/2,'食堂配餐师'],
    ['portWsignal',91.045,1.94,-198.75,PI/2,'帆船教练'],
    ['portWharborlab',-110.955,6.24,-198.75,PI/2,'值班调度员'],
    ['portWsalon',-51.955,6.84,-198.75,PI/2,'拼贴工作坊导师'],
    ['portWshells',94.955,6.34,-156.25,-PI/2,'餐厅领班'],
    ['portWharborlab',-110.955,27.74,-198.75,PI/2,'海图研讨主持人'],
    ['harborHub',-5.012,1.68,-544.916,0,'售票员'],
    ['harborCay',5.012,1.68,-779.084,PI,'售票员'],
    ['harborEast',176.084,1.68,-742.988,PI/2,'售票员'],
    ['bank',-90.54,1.9,-323.545,0,'柜员'],
    ['bank',-109.176,1.9,-323.545,0,'柜员'],
    ['hospital',-62.975,8.234,-456.718,0,'护士站值班'],
    ['hospital',-60.613,13.144,-456.718,0,'理疗站值班'],
    ['hospital',-88.363,1.9,-447.58,0.41,'签到引导'],
    ['pharmacy',-52.11,1.9,-456.414,PI,'药房理货'],
    ['luggage',-42.676,1.9,-323.357,0.12,'行李柜协助'],
    ['bakery',100.192,1.9,-452.024,0,'糕点柜包装'],
    ['market',54.247,1.9,-447.546,0,'鲜果理货'],
    ['portPost',-83.752,6.126,-295.926,0,'印刷工坊辅导'],
    ['portFilm',-63.847,7.467,-341.743,0,'影像书店导购'],
    ['portFilm',-64.906,20.577,-341.774,0,'镜头讲解员'],
    ['portMotion',-31.111,19.966,-257.001,0,'水疗礼宾']
 ];
 const messages={
    F:'在水庭可以先寄存随身物品，再去冲淋间。池边有休息用的躺椅。',
    H:'桨板和救生衣在身后。柜台可以借皮艇，出门就是下水台。',
    reef:'浮岛茶吧就在海上，坐在露台边可以望到水上客舍。',
    bayClub:'西点房在一楼。去二层的芳疗间或屋顶日落花园，可以坐电梯。',
    bayChapel:'花材可以在拱门前挑选，配好后可以拍一张纪念照。',
    bayCourt:'在花廊坐一会儿吧，这里可以看见喷泉。',
    baySwim:'水边有冲洗位，离开泳池记得拿好东西。',
    laguna:'这里是月澜湾。到前台选房，或穿过大厅去海边泳池。',
    P:'这里一层是湾顶餐厅。沿西侧楼梯上二楼，可以从空桥走回湾心画廊。',
    L:'顺着有屋顶的长廊往前走，就是餐厅和酒店。',
    bayLounge:'西侧连桥通往二楼的画廊。往水镜边走，可以找座位坐一会儿。'
 };
 for(const [id,x,y,z,a,role] of services){
    const always=role==='礼宾'||role==='护士站值班'||role==='售票员';
    const end=always?1440:/柜员|印|展务|教练|租艇|芳疗/.test(role)?1174:1345;
    const line=messages[id]||storiesFor(id,role);
    desk(id,x,y,z,a,role,line,always?0:role.includes('师')?389:461,end,posts.length%2?1:2)
 }
 function storiesFor(id,role){
    if(id.startsWith('harbor'))return '登船前可以在班次表上选择接下来想去的码头。';
    if(id==='portWharborlab')return '楼上有两个工作屏，可以切换航线和查看航务信息。';
    if(id==='bank')return '往里走是业务办理区，靠墙一侧有自助终端。';
    if(id==='luggage')return '请在主柜台前办理行李寄存或领取。';
    if(id==='portPost')return '试着给明信片套印上两种颜色，再带回去留念。';
    if(id==='portFilm')return '楼上有摄影体验，可以换一支镜头看看港口的远景。';
    return '欢迎光临。'+role+'值班的地方在这边，有需要可以去前台。'
 }
 // The two entry levels of each exhibition tower have a staffed till.
 for(const a of Arcade10.lots){
    for(let j=0;j<2;j++){
       const p=a.levels[j];
       desk(a.key,a.x+7.674,p.y,a.z+1.877,0,'店员','欢迎来'+a.name+'。电梯前可以查看每一层的主题，二层连廊连着三座馆。',502,1315,j?2:1)
    }
 }
 if(typeof School104!=='undefined')School104.populate(stay,posts);
 return posts
}
