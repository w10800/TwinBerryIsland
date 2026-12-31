// Street numbers are stable. Furnishings are in metres, facing local +z.
// Only the counter anchors and collision plan persist when a gallery unloads.
const GalleriaShops10=(()=>{
 'use strict';
 const sides=[-1,1],tau=2*Math.PI;
 const ink=0x192b32,ivory=0xfff4de,brass=0xd8ad67,linen=0xe6d4b8,oak=0xb37a4c,
    walnut=0x654030,moss=0x477f62,ice=0xaccfd7,cream=0xf3e8d0,onyx=0x15202b;
 // Original labels and shop programmes. All products have physical samples,
 // receipts and inventory entries in the same catalogue as the rest of the island.
 const tenants={
   luxury:[
     ['岬珠','NACRE','珠宝工坊','pearl','shell flowers lamp',0x174840,0x77bfb1,0xf3dfb2],
     ['沐石','SILEX','香氛与沐浴','essence','soap oil sunscreen',0x40312b,0xca895a,0xe3ad70],
     ['轻纱','FIL DE MER','高定沙龙','couture','orchid sun breeze',0x6a3045,0xe6acaa,0xf0cb9d],
     ['曜川','ORIEL','宝石与光饰','gem','lamp shell postcard',0x222d52,0x6877ac,0xead9af]
   ],
   fashion:[
     ['南风裁缝','SOUTH WARD','亚麻成衣','linen','breeze grove sun',0x243b59,0x85b7c9,0xd8bf97],
     ['花期','FLORÉE','花布衣坊','couture','orchid breeze flowers',0x934638,0xe5a29a,0xf2d08d],
     ['杉野','UNDER PINES','山系户外','trail','grove kit socks',0x1f473f,0x97b19a,0xe99f5b],
     ['浪行','WHITE WAKE','度假衣橱','surf','sun breeze goggles',0x13415e,0x70c3c1,0xffc984]
   ],
   food:[
     ['汐上席','TIDELINE','海湾食堂','bento','meal juice tea',0x183943,0x639f98,0xefc476],
     ['日落炉','HEARTH','原麦窑烤','oven','loaf meal bread',0x733d2b,0xdc995e,0xfcdb9f],
     ['棠宴','PETAL TABLE','庭院餐厅','supper','meal cake water',0x703447,0xcc8585,0xeabc87],
     ['果木庭','ORCHARD','果园小馆','garden','berry juice meal',0x335449,0x9ccb76,0xf2da99]
   ],
   culture:[
     ['墨汀','FOLIO','书与版画','print','postcard lamp tea',0x303c58,0x899ec5,0xd9ac6c],
     ['白瓷岛','KAOLIN','器物与花茶','clay','tea shell flowers',0x395f65,0x85c1bb,0xd8caa1],
     ['弦月花作','CRESCENT','花艺工作室','bloom','flowers postcard shell',0x364f3a,0xe89887,0xf7dca1],
     ['漫游档案','ATLAS','旅行书房','books','postcard lens kit',0x522f28,0xbb7350,0xe5bf7b]
   ],
   play:[
     ['星轨局','ORBIT','光环解谜','orbit','lamp juice water',0x262341,0x9a78ec,0xaaecec],
     ['潮声街机','RIPPLES','灯阵记忆','signal','juice berry water',0x14374c,0x2eb9bd,0xffb168],
     ['飞鱼码头','FLYING FISH','飞鱼接力','leap','water goggles juice',0x154155,0x37b69c,0xfdd473],
     ['云上映室','AURORA','光影小剧场','cinema','juice cake bun',0x53253c,0xd95765,0xffd487]
   ],
   home:[
     ['栖居','DWELL','织物与日用','soft','towel soap oil',0x674d39,0xd6b998,0xe6cc9c],
     ['灯语','HALO','照明设计','lamp','lamp glass shell',0x182c38,0xb37e53,0xffdc8e],
     ['森间花房','FERN HOUSE','植物与生活','bloom','flowers tea soap',0x28443a,0xa8b97e,0xe7ca93],
     ['一器','VESSEL','陶艺家居','clay','tea jam lamp',0x5a3d33,0x90a8af,0xe9bd88]
   ],
   tech:[
     ['远摄','FOCAL','光学器材','optic','lens kit postcard',0x202e3a,0x71b8db,0xdfe4e8],
     ['折光实验室','SPECTRA','光电实验室','prism','lamp lens glass',0x353452,0x8a8fea,0xccedf0],
     ['蓝深','ABYSS','潜水装备','diving','goggles lens sunscreen',0x003353,0x13a7b1,0xa2ece5],
     ['小行星','LUMEN','星图照明','lamp','lamp lens postcard',0x29394c,0xe28559,0xf4dcab]
   ],
   cafe:[
     ['塔尖咖啡','CREMA','手冲咖啡','coffee','coffee milk loaf',0x43332b,0xb38259,0xe8bc76],
     ['雨山茶事','LEAF & RAIN','茶寮','tea','tea cake berry',0x334b3d,0x85a577,0xe0bc83],
     ['莓果白塔','PAVLOVA','法式甜品','pastry','cake bun coffee',0x8a4c50,0xe7b0ad,0xf9d696],
     ['青柚','CITRUS','鲜果吧','garden','juice jam berry',0x245347,0xeaac42,0xffefba]
   ]
 };
 let serial=0;
 for(const list of Object.values(tenants))for(const [i,row] of list.entries()){
    const [name,en,type,style,goods,dark,accent,trim]=row;
    list[i]={name,en,type,style,goods:goods.split(' '),dark,accent,trim,index:serial++}
 }

 // Independent labels for the local trading houses. Each district gets a
 // regional collection before the visiting brands. The per-kind ordinal
 // goes round the four fit-outs before reusing a trade. Rotating through
 // coasts, materials and local place names doesn't consume any world RNG.
 const neighbourhoods={
   step:'晴川',bay:'蓝港',aero:'云帆',work:'赤铜',river:'百川',east:'碧海',south:'一叶',
   pier:'春潮',arts:'澄湾',reef:'白沙',grove:'青藤',lake:'星环',jade:'玉泉',head:'远岬',
   north:'风谷',fruit:'蓝谷',woods:'红杉',riverbend:'月溪',falls:'浮岚',garden:'丹霞',
   resort:'朱翎',sail:'珊瑚',quiet:'静杉',hearth:'镜湖',seaside:'赤礁',forest:'羊齿',red:'栖光',lodge:'暮岭'
 };
 const families=[
   ['珠阁','PEARL'],['香室','BOTANICS'],['礼服','COUTURE'],['宝石','GEMS'],
   ['棉麻','LINEN'],['花衣','FLORAL'],['户外','TRAIL'],['浪社','SURF'],
   ['食堂','TABLE'],['烘焙','OVEN'],['私厨','KITCHEN'],['果园','HARVEST'],
   ['纸坊','PRESS'],['白瓷','CHINA'],['花艺','FLOWERS'],['书局','BOOKS'],
   ['星盘','ORBIT'],['灯阵','SIGNALS'],['飞鱼社','FLYING FISH'],['影院','CINEMA'],
   ['布艺','TEXTILES'],['灯饰','LIGHTS'],['花房','NURSERY'],['陶舍','CLAY'],
   ['光学','OPTICS'],['电子','DIGITAL'],['潜水','DIVE'],['星图','COSMOS'],
   ['咖啡','CAFE'],['茶舍','TEA'],['甜品','PATISSERIE'],['果饮','JUICE']
 ];
 const houses=[
   ['云岫','RIDGE'],['海风','BREEZE'],['茶白','CHALK'],['兰庭','ORCHID'],['鹿森','FAWN'],
   ['一川','STREAM'],['暮色','DUSK'],['天青','AZURE'],['松间','PINE'],['薄荷','MINT'],
   ['七月','JULY'],['雪野','SNOW'],['木棉','KAPOK'],['半岛','CAPE'],['镜空','SKY'],
   ['椰林','PALM'],['野莓','BERRIES'],['森屿','GROVE'],['北纬','NORTH'],['开晴','SUNNY'],
   ['晨星','VENUS'],['微澜','TIDE'],['枫桥','MAPLE'],['西窗','WEST'],['栀子','GARDENIA'],
   ['白桦','BIRCH'],['风铃','CHIME'],['小鹿','DEER'],['新月','LUNA'],['月白','IVORY'],
   ['鸥岸','SHORE'],['原野','PRAIRIE'],['星芒','STAR'],['漫汀','SAND'],['墨蓝','INDIGO'],
   ['游鱼','FIN'],['明日','DAWN'],['细雨','MIST'],['浅岛','CAY'],['橘光','AMBER'],
   ['听松','CEDAR'],['影石','ROCK'],['日和','SOLAR'],['雨庭','RAIN'],['山茶','CAMELLIA'],
   ['梧桐','LEAF'],['云隐','CLOUD'],['夏至','JUNE']
 ];
 const tones=[0x2f4b4f,0x4d3951,0x995738,0x29476a,0x344538,0x7b373e,0x665646,0x212737];
 const keynotes=[0x7ab8b9,0x945875,0xdeb96a,0x649fca,0x95b578,0xd77965,0xd1a679,0x939bc6];
 const mixTone=(a,b,t)=>{
    const v=n=>Math.round(((a>>n)&255)*(1-t)+((b>>n)&255)*t);
    return (v(16)<<16)|(v(8)<<8)|v(0)
 };
 function identity(ctx){
    const {kind,seed,town,ordinal}=ctx,k=town.index,n=ordinal??seed,list=tenants[kind];
    const b=list[ctx.inner104?.prime===1||ctx.inner104?.prime===3?1:ctx.inner104?.prime===2?3:ctx.inner104?.prime===4?0:(n+3*k+Math.floor(k/5))%list.length];
    const i=b.index,band=Math.floor(n/list.length);
    const collection=4*Math.floor(band/4)+(band+i+Math.floor(i/4)+3*k)%4;
    if(!collection)return b;
    const home=collection===1,local=town.mall?.style;
    const [name,en]=families[i],j=(collection*7+31*i+k*11)%houses.length;
    const [root,enRoot]=home?[neighbourhoods[town.key]??'海岛','LOCAL']:houses[j];
    const pick=(j+5*k+seed)%tones.length;
    const dark=mixTone(b.dark,home&&local?local.ink:tones[pick],home?.5:.72);
    const accent=mixTone(b.accent,home&&local?local.accent:keynotes[pick],home?.75:.63);
    const trim=mixTone(b.trim,local?.metal||ivory,.235);
    const line=(collection+i+k)%3;
    const goods=line===1?[b.goods[2],b.goods[0],b.goods[1]]:line===2?[b.goods[1],b.goods[2],b.goods[0]]:b.goods;
    return {...b,name:root+name,en:enRoot+' '+en,dark,accent,trim,goods,collection}
 }
 // Visitors can read without buying anything. Marks live for the current
 // play session. Neither the island ledger nor the trip album is written.
 const shelf104=[
   {name:'两岛小旅行',kind:'海岛随笔',ink:'#205961',pages:[
      ['借一扇窗','云瀑山上的暮色','等到夕阳贴近山稜，去云瀑山的落日廊看海。带上海岬相机，能从远处看清蓝莓岛的轮廓。','ridge'],
      ['顺着水走','月牙湾的白天','从湾内的皮艇船屋出发，划到水色由浅转深的地方，再回到栈桥。站在桥上看，浪尖把走过的水路一点点擦掉了。','kayak'],
      ['沿桥看云','晴川东岸的午后','从东园走上三楼，去找没有玻璃屋顶的那座花园桥。隔着花枝，能看见云的影子从一片车道滑到另一片车道。走回去的时候，换一条有顶的路，听听自己的脚步。','bridge'],
      ['一封蓝信','中央港的黄昏','我在邮局门外写了一张明信片。寄信的人站在海这边，收信的人也站在海这边。我在地址那一栏写下「明年夏天」，把它夹回旅行手帐。','port'],
      ['灯下等你','风谷牧场的夜晚','书店打烊前，我沿中庭绕了一圈。先闻见面包香，再听见茶盏轻轻碰在一起。你从乳坊拎着蛋糕过来，叫我别动，好让风轮在相机里转到正中。','field']
   ]},
   {name:'风谷的第七束麦',kind:'牧场故事',ink:'#735028',pages:[
      ['风从哪边来','秋收前一天','早上，禾禾把六束麦子抱进了城。她在中庭摆了三束朝东、三束朝西。奶奶却说，少了一束。禾禾把小车翻了个底朝天，车里只剩一顶草帽。','field'],
      ['面包师的口袋','炉火边','面包师打开围裙的口袋，掏出一把种子。炉子里正烤着十二根长棍，最小的一根弯成了月牙。他送给禾禾半个热面包，说种子要留到明年。','oven'],
      ['夹在书里的风','风谷书屋','书屋里，有个孩子把一根麦芒夹进书里，当作书签。禾禾刚翻开那一页，所有的书页都哗啦啦响起来。孩子指了指门外，铜叶风轮正在转。','book'],
      ['空着的花绳','中庭的傍晚','奶奶在风轮下系了一截空花绳。禾禾想把六束麦分出一点来补上。奶奶摇摇头，请她等一等。天井外的云变成了杏子色，绳子忽然扬了起来。','mill'],
      ['一束看不见的麦','灯亮的时候','六束麦一起低头，又一起站直。空花绳在它们中间也弯了个腰。「第七束是风呀！」禾禾笑了。第二年，她给每个来帮忙的人都留了一根空花绳。','harvest']
   ]},
   {name:'小鲸的回信',kind:'贝芽绘本',ink:'#345286',pages:[
      ['没有地址的明信片','海浪寄来的信','小鲸收到一张空白的蓝色明信片，背面只有三滴水。它把信举过水面，夕阳在水珠里画了三座金色的小岛。','isles'],
      ['有灯的那座岛','藏在树梢的星星','小鲸游过两座小岛，在第三座岛边看见一盏蓝灯。灯里没有灯泡，只有一群举着贝壳的小螃蟹。','beacon'],
      ['鲸尾邮戳','把浪花寄回去','小鲸把尾巴伸到海面上，轻轻拍了三下。明信片上多了一朵浪花，岸上的孩子们也收到了一阵雨。','whale']
   ]}
 ];
 const marks104=[0,0,0];
 function print104(scene,index){
    const night=['beacon','mill','port','field'].includes(scene),dusk=night||['isles','ridge','harvest'].includes(scene);
    const sky=night?'#203849':dusk?'#cf704d':'#88c7d3',sky2=night?'#537d90':dusk?'#ffde95':'#fbeece';
    const landscape=['mill','field','harvest','oven','book'].includes(scene);
    const boat=['port','kayak','bridge','ridge'].includes(scene);
    const sun=night?'#f3e9c6':'#ffedaf';
    const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
    const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
    const stroke=(d,c,w=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
    let a='<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="插图 · '+index+'" viewBox="0 0 420 366" preserveAspectRatio="xMidYMid slice">'+
       '<defs><linearGradient id="morning104" x1="0" x2="0" y1="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="'+sky2+'"/></linearGradient></defs>'+
       '<rect width="420" height="366" fill="url(#morning104)"/>';
    const sunX=scene==='ridge'||scene==='beacon'?101:311;
    a+=circle(sunX,85,night?30:45,sun);
    if(night){
       for(let i=0;i<40;i++)a+=circle(8+R8.hash(i,5)*404,6+R8.hash(i,9)*148,.6+R8.hash(i,1)*1.2,'#ffda89')
    }else for(const [u,v] of [[34,58],[211,122],[28,139]])a+=path('M'+u+' '+v+' q16 -9 28 -6 q18 -19 38 -3 q25 -2 42 9Z','#fff5d999');
    for(let j=0;j<3;j++){
       let d='M-10 310';
       for(let i=-1;i<=43;i++){
          const x=i*10,y=166+j*31+28*sin(i*.18+j*4)+12*cos(i*.317+j)+(landscape?0:13*sin(i*.53));
          d+=' L'+x+' '+y.toFixed(1)
       }
       a+=path(d+'V370H-10Z',(landscape?['#92a782','#657e4f','#344f39']:['#729da4','#42777c','#28555c'])[j])
    }
    if(landscape){
       a+=path('M-10 281Q132 208 258 256 T450 222V370H-10Z','#af7e37');
       a+=path('M-10 287Q140 261 260 300T427 305V370H-10Z','#614b32');
       if(scene==='oven'){
          a+=path('M68 278V182A136 116 0 0 1 340 182V278Z','#ae5b37')+path('M97 272V180A107 89 0 0 1 311 180V272Z','#432225');
          for(let i=0;i<9;i++)a+=path('M'+(117+20*i)+' 233 q-15 -11 5 -'+(53+i%3*12)+' q28 51 0 56Z',i%2?'#ffcd67':'#fa7438');
          a+=path('M92 274Q135 197 227 223Q309 222 327 268Z','#f5cb73');
          for(let j=0;j<4;j++)a+=stroke('M'+(135+j*38)+' 256 l22 -23','#a85532',8)
       }else if(scene==='book'){
          a+=path('M48 130Q155 99 210 141Q265 99 372 130V280Q256 249 210 289Q164 249 48 280Z','#1d4841');
          for(let s of [-1,1]){
             a+=path('M210 138q'+(s*46)+' -39 '+(147*s)+' -21v148q'+(-s*102)+' -25 '+(-147*s)+' 11Z','#fff5d9');
             for(let j=0;j<8;j++)a+=stroke('M'+(210+s*23)+' '+(147+j*13)+'q'+s*43+' -14 '+s*102+' -7','#bd9c69',1.4)
          }
          a+=path('M232 126v121l9 -11 9 6V121Z','#ba573b')
       }else{
          const cx=scene==='field'?122:235;
          a+=path('M'+(cx-38)+' 252l23 -123h29l25 123Z','#f2d9a1');
          for(let i=0;i<8;i++)a+='<g transform="translate('+cx+' 123) rotate('+(i*45+(scene==='mill'?26:8))+')">'+path('M-4 0Q-12 -50 9 -85L23 -72Q4 -38 4 0Z',i%2?'#b26835':'#ebc66e')+'</g>';
          a+=circle(cx,123,10,'#744533')+circle(cx,123,4,'#ffed9c');
          a+=path('M'+(cx-10)+' 244v-24a10 10 0 0 1 20 0v24Z','#62452d')
       }
       for(let j=0;j<31;j++){
          const x=j*15-7,y=292+sin(j*.45)*15+R8.hash(6,j)*35,c=j%3?'#ffdc84':'#dfac45';
          a+=stroke('M'+x+' 370Q'+x+' 328 '+(x+9)+' '+y,c,2);
          for(let i=0;i<3;i++)a+=path('M'+(x+7-i)+' '+(y+i*7)+' q-8 -3 -7 -13q8 3 7 13q3 -11 11 -11q-2 8 -11 11',c)
       }
    }else{
       a+=path('M-5 235Q130 221 232 235T430 231V370H-5Z',night?'#244660':'#27788c');
       for(let j=0;j<75;j++){
          const x=R8.hash(j,17)*444-12,y=239+R8.hash(j,18)*125;
          a+=stroke('M'+x+' '+y+' q15 -3 32 0',j%3?'#bfeddf80':'#fbd7a486',1.5)
       }
       if(scene==='bridge'){
          a+=stroke('M-6 202Q199 65 426 202','#f0d8ad',9)+stroke('M-7 191H426','#70482f',13);
          for(let i=0;i<=16;i++){
             const x=i*26,y=130+69*((x-210)/214)**2;
             a+=stroke('M'+x+' '+y+'V188','#faeacf',3)
          }
       }
       if(scene==='port'||scene==='beacon'){
          a+=path('M40 258L54 110H84L98 258Z','#f8ead3')+path('M35 120L68 87L102 120Z','#a44432')+path('M51 153H88L91 177H48Z','#c75740');
          a+=circle(69,134,10,'#ffffc5')+path('M69 135L420 70V160Z','#fff6ca44')
       }
       if(boat){
          const X=scene==='kayak'?104:235;a+='<g transform="translate('+X+' 281)">'+path('M-65 0Q0 9 71 -2L45 17H-48Z','#dc723b');
          if(scene==='kayak')a+=stroke('M-26 -41L32 12','#fbeabc',5)+circle(-4,-15,11,'#193d4f');
          else a+=path('M-43 -9L0 -112V-9Z','#f8e8c3')+path('M8 -9V-91L53 -9Z','#ffb76b');
          a+='</g>'
       }else{
          a+=path('M61 285Q73 190 193 202C266 205 282 271 347 248Q346 218 378 209Q385 236 368 246Q404 244 399 274Q369 282 347 262Q207 333 94 306Z','#94c7d4');
          a+=path('M66 283Q98 334 269 290Q150 297 90 259Z','#ffedd3')+circle(119,250,5,'#122f39');
          for(let j=0;j<3;j++)a+=path('M'+(153+j*22)+' '+(178-26*(j%2))+'q-16 -5 0 -30q16 25 0 30','#cdefff');
          if(scene==='isles')a+=path('M168 246l91 -22 10 49 -89 19Z','#f4dfaa')+stroke('M168 246l51 16 40 -38','#be814d',2)
       }
    }
    return a+'</svg>'
 }
 function read104(ctx,shop,start=0){
    let i=start;
    const book=shelf104[i];let j=marks104[i];
    const draw=()=>{
       const [title,sub,body,picture]=book.pages[j],n=book.pages.length;
       const ui='<div class="book104" style="--cover104:'+book.ink+'"><div class="choose104">'+shelf104.map((b,k)=>
          '<button type="button" aria-pressed="'+(i===k)+'" data-volume104="'+k+'">'+b.name+'</button>').join('')+
          '</div><div class="spread104"><div class="plate104">'+print104(picture,title)+'</div>'+
          '<article aria-live="polite"><small>'+book.kind+'　/　'+sub+'</small><h3>'+title+'</h3><p>'+body+'</p>'+
          '<div class="folio104No">'+(j+1)+'　/　'+n+'</div></article></div>'+
          '<div class="turn104"><button id="put104">合上书</button><button id="prev104"'+(j===0?' disabled':'')+'>上一页</button>'+
          '<button id="next104">'+(j===n-1?'回到首页':'下一页')+'</button></div></div>';
       Trips.menu(shop.name+' · 阅读角',ui,{},'folio104');
       $('sheet').classList.add('folio104');
       const root=$('content').querySelector('.book104');
       for(const el of root.querySelectorAll('[data-volume104]'))el.onclick=()=>read104(ctx,shop,+el.dataset.volume104);
       const turn=d=>{if(!j&&d<0)return;j=(j+n+d)%n;marks104[i]=j;draw()};
       $('put104').onclick=closeSheet;$('prev104').onclick=()=>turn(-1);$('next104').onclick=()=>turn(1);
       root.tabIndex=-1;root.focus({preventScroll:true});
       root.onkeydown=e=>{
          if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();turn(e.key==='ArrowRight'?1:-1)}
       };
       const page=root.querySelector('.spread104');
       let down=null;
       page.onpointerdown=e=>{down=[e.clientX,e.clientY];page.setPointerCapture?.(e.pointerId)};
       page.onpointercancel=()=>{down=null};
       page.onpointerup=e=>{
          if(!down)return;
          const x=e.clientX-down[0],y=e.clientY-down[1];down=null;
          if(abs(x)>35&&abs(x)>1.6*abs(y))turn(x<0?1:-1)
       }
    };
    draw()
 }
 function library104(ctx,shop){
    return ctx.kind==='culture'&&(shop.style==='books'||shop.style==='print')
 }
 // Determine the complete body envelope once, independent of graphics quality.
 // A clear central approach leads to the sales island or the game controls.
 function plan(ctx){
    const {id,town,kind,seed,W,D,box,action}=ctx;
    const brand=ctx.inner104?GalleriaArcade104.identity(ctx,identity(ctx),families):identity(ctx);
    const {name,type,index,style}=brand,x=W*.5;
    const play=kind==='play',food=kind==='food'||kind==='cafe';
    const variant=Math.floor(R8.hash(seed+541*town.index,index+(ctx.ordinal||0))*5);
    const door=min(x*.425,[2.43,2.12,2.68,2.28,2.06][variant]);
    const z=-D*(play?.618:food?.591:[.534,.584,.632,.564,.512][variant]);
    const w=play?3.48:clamp(W*.305,3.7,5.72);
    const bay=x*.715,sideW=min(3.44,x*.39),sideD=clamp(D*.246,2.19,3.45);
    const sz=ctx.inner104?-Math.max(D*(food?.465:play?.486:.53),3.77+sideD*.5):-D*(food?.465:play?.486:.53);
    const front=(door+x)/2,win=min(4.32,x-door-.91);
    const stop=[0,z+1.82],other=[bay,sz+sideD*.5+.82];
    const sign=play?['转动星环','挑战灯阵','飞鱼越浪','放映与选片'][index%4]:
       food?'看菜单':kind==='fashion'?'挑选与试穿':'挑选实物';
    const shop={name,type,brand,variant,z,w,bay,sz,sideW,sideD,door,front,win,stop,other,
       play,food,stock:'galleria/'+id,style,menuZ:-D+.571};
    for(const s of sides){
       box(s*(x-.074),-D*.5,.148,D,0,5.58,'wall');
       box(s*front,-.093,x-door,.17,0,4.06,'glass');
       box(s*front,-.985,win,1.25,0,2.15,'cabinet');
       const top=play?(s<0?2.26:1.11):food?1.16:s<0?2.27:kind==='fashion'?.746:1.18;
       box(s*bay,sz,sideW,sideD,0,top,food?'seat':'cabinet')
    }
    // The mirror is tall, but the shirts stand in front of it. A single
    // full-height box here would make the pointer hit empty air first.
    if(kind==='fashion')box(bay,sz-sideD*.28,sideW,.218,.744,2.879,'wall');
    box(0,-D*.5,W-.026,D-.009,5.557,5.685,'slab');
    box(0,-D+.078,W-.29,.156,0,5.58,'wall');
    box(0,-.145,W-.25,.29,4.06,5.58,'wall');
    box(0,z,w,1.315,0,play?3.21:1.036,'cabinet');
    box(0,-D+.614,W-1.014,.916,0,4.54,'cabinet');
    action(0,stop[1],1.83,name+' · '+sign,()=>play?screen(ctx,shop,index%4):browse(ctx,shop));
    const bonus=play?'挑选零食与纪念品':food?'入座用餐':kind==='fashion'?'试衣镜':kind==='culture'?'看展与留影':kind==='tech'?'体验光学装置':'坐下看展';
    action(other[0],other[1],1.52,name+' · '+bonus,()=>{
       if(play)return browse(ctx,shop);
       if(kind==='fashion'){
          stock(ctx,shop);
          const favourite=brand.goods.find(k=>civicSpec.items[k].cloth);
          return Outfit9.fitting(favourite,k=>Shopfront10.browse(shop.stock+'/fit',k||favourite))
       }
       if(kind==='tech'||kind==='culture')return screen(ctx,shop,kind==='tech'?0:3,true);
       return sit(ctx,shop)
    });
    if(library104(ctx,shop)){
       shop.read104=[-bay,other[1]];
       action(...shop.read104,1.61,name+' · 翻阅小书',()=>read104(ctx,shop))
    }
    return shop
 }
 // One shared, folded first spread for all reading desks. This uses a
 // real printed surface with two curved blocks of pages on a sloped cradle.
 let folioPaper104;
 function deskBook104(g,x,u,B){
    if(!folioPaper104){
       const atlas=R8.canvasTexture(1024,652,p=>{
          p.fillStyle='#faf0d6';p.fillRect(0,0,1024,652);
          p.fillStyle='#163e35';p.font='bold 48px "Songti SC",serif';p.fillText('两岛小旅行',77,111);
          p.fillStyle='#a26c39';p.font='bold 23px Georgia,serif';p.fillText('T W I N    I S L A N D S',78,159);
          p.fillRect(78,187,344,3);p.fillRect(78,552,344,2);
          p.font='500 25px "Songti SC",serif';p.fillStyle='#42372a';
          const text=shelf104[0].pages[0][2];
          for(let j=0;j<4;j++)p.fillText(text.slice(j*13,(j+1)*13),78,259+55*j);
          p.font='italic 23px Georgia';p.fillText('01',241,597);
          p.fillStyle='#efd3a5';p.fillRect(561,60,408,486);
          p.fillStyle='#c5683d';p.beginPath();p.arc(822,172,65,0,PI*2);p.fill();
          for(let j=0;j<4;j++){
             p.fillStyle=['#8a9e81','#557b6b','#275f5e','#124759'][j];p.beginPath();p.moveTo(561,545);
             for(let i=0;i<=408;i+=4)p.lineTo(561+i,254+65*j+41*sin(.013*i+j)+18*cos(i*.044+.26*j));
             p.lineTo(969,545);p.fill()
          }
          p.fillStyle='#fff3cd';p.beginPath();p.moveTo(651,483);p.lineTo(722,351);p.lineTo(722,483);p.fill();
          p.beginPath();p.moveTo(732,482);p.lineTo(732,389);p.lineTo(796,482);p.fill();
          p.fillStyle='#d79b57';p.fillRect(645,491,159,11);
          p.fillStyle='#305348';p.font='600 24px "Songti SC",serif';p.fillText('云瀑山上的暮色',673,596)
       },'两岛小旅行 · 扉页');
       folioPaper104=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,toneMapped:false});
       folioPaper104.name='翻阅台 · 插画扉页';folioPaper104.userData.hasShopFill=true
    }
    const {panel,face,black,gold,glow}=B,xyz=[],uv=[],indices=[];
    panel(x,1.026,u+.11,1.13,.094,.825,black);
    for(const hand of [-1,1]){
       const page=(t,j,dh=0)=>[x+hand*(.009+.483*t),1.124+.075*sin(t*2.86)+.194*j+dh,u+.497-.746*j];
       for(let i=0;i<=14;i++){
          const t=i/14,n=xyz.length/3;
          for(let j=0;j<2;j++){xyz.push(...page(t,j));uv.push((1+hand*t)/2,j)}
          if(i){
             const tri=[n-2,n,n+1,n-2,n+1,n-1];indices.push(...(hand>0?tri:tri.reverse()));
             const s=(i-1)/14;
             for(let layer=0;layer<4;layer++){
                const h=-.011*layer;
                face(page(s,0,h-.011),page(t,0,h-.011),page(t,0,h),page(s,0,h),layer%2?0xddd1b5:0xf7e9c8)
             }
             face(page(s,0,-.052),page(t,0,-.052),page(t,1,-.052),page(s,1,-.052),black)
          }
       }
       face(page(1,0,0),page(1,1,0),page(1,1,-.05),page(1,0,-.05),gold);
       panel(x+hand*.275,1.163,u+.122,.171,.032,.753,black,[.254,0,0]);
       panel(x+hand*.308,1.112,u-.175,.128,.244,.125,gold)
    }
    panel(x,1.187,u+.121,.031,.031,.775,black,[.254,0,0]);
    const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.setIndex(indices);shape.computeVertexNormals();
    R8.draw(g,shape,folioPaper104,'两岛小旅行 · 试阅',false);
    for(const s of [-1,1])panel(x+.395*s,1.348,u-.593,.051,.756,.068,gold);
    panel(x,1.824,u-.592,1.096,.483,.094,black);
    panel(x,1.603,u-.531,1.035,.019,.023,glow);
    R8.plaque(g,x,1.835,u-.535,'翻阅小书','READ HERE',.982,0,{bg:'#254e45',rim:'#e5c17a',ink:'#fff8dd'})
 }
 // A full store does not allocate stock until a visitor is near that unit.
 // Choosing a product on the shelf and using the counter action hit the same sale.
 function stock(ctx,shop){
    const desk=Shopfront10;
    if(desk.tables.has(shop.stock))return;
    const {brand,z,bay,sz,play}=shop,point=ctx.at(play?bay:0,0,play?sz:z);
    const pitch=play?.657:min(1.184,shop.w*.252);
    const goods=brand.goods.map((key,j)=>({
       key,x:(j-1)*pitch,y:play?.976:1.038,z:play?.34:.126,
       scale:play?.733:civicSpec.items[key]?.cloth?.913:.96,tagZ:.392,pack:false,shelf:1
    }));
    desk.register({id:shop.stock,name:ctx.town.name+' · '+shop.name,x:point.x,y:point.y,z:point.z,a:ctx.angle,goods});
    if(ctx.kind==='fashion'){
       const p=ctx.at(bay,0,sz+shop.sideD*.224),pitch=min(.767,shop.sideW*.288);
       const samples=['orchid','breeze','grove'].map((key,i)=>({
          key,x:(i-1)*pitch,y:.744,z:0,scale:.68,tagZ:.368,pack:false,shelf:2
       }));
       desk.register({id:shop.stock+'/fit',name:shop.name+' · 试衣镜',x:p.x,y:p.y,z:p.z,a:ctx.angle,goods:samples})
    }
    if(shop.food){
       // The far banquette may be more than seven metres from the till.
       // Its menu belongs to the table, so ordering never reaches through a wall.
       const p=ctx.at(bay,0,sz),pitch=min(.734,shop.sideW*.273);
       const tray=brand.goods.map((key,j)=>({key,x:(j-1)*pitch,y:.839,z:-.049,
          scale:.714,tagZ:.367,pack:false,shelf:1}));
       desk.register({id:shop.stock+'/seat',name:shop.name+' · 餐桌',x:p.x,y:p.y,z:p.z,a:ctx.angle,goods:tray})
    }
 }
 function browse(ctx,shop,wanted){
    stock(ctx,shop);
    return Shopfront10.browse(shop.stock,wanted)
 }
 function sit(ctx,shop){
    const {name,food,bay,sz,sideD}=shop;
    const eye=ctx.at(bay,1.343,sz-sideD*.339),title=name+(food?' · 雅座':' · 休息席');
    const s={kind:'rest9',title,buttons:[
      ['KeyF','拍照',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(true),'main']
    ]};
    if(food)s.buttons.unshift(['KeyQ','选桌上餐点',()=>{
       Trips.leave(true);stock(ctx,shop);Shopfront10.browse(shop.stock+'/seat')
    }]);
    s.enter=()=>Trips.status(shop.type,food?'拖动环顾 · 可在桌边点餐':'拖动环顾 · 拍一张纪念照');
    s.lens=()=>Trips.camera(eye.x,eye.y,eye.z,-ctx.angle-PI+(food?.274:.843)+s.pan,-.258+s.tilt,67);
    Trips.begin(s)
 }

 // Batched finishes. Material family is constant at all vertices of a face.
 // This keeps the stone, timber, bronze, textile and luminous inlay together
 // in one draw call per unit. Clear display glazing gets its own depth pass.
 const finishes=new Map();
 const [,metal,timber,light,stone,fabric,jewel]=Array.from({length:7},(_,i)=>c=>{
    if(!i)return c;
    const id=c+i*16777216;
    if(!finishes.has(id)){
       const tint=new T.Color(c);tint.r+=2*i;finishes.set(id,tint)
    }
    return finishes.get(id)
 });
 const finish=R8.phong('橱窗 · 石材与烤漆',0xffffff,41,0x302821,{vertexColors:true});
 const glass=R8.phong('橱窗 · 低铁玻璃',0xd0e8ec,84,0xc0d9e2,{transparent:true,opacity:.129,depthWrite:false});
 finish.userData.islandLight=glass.userData.islandLight=true;
 finish.userData.hasShopFill=glass.userData.hasShopFill=true;
 // Local dimensions travel with vertices rather than individual uniforms.
 // The optional encoded local position remains available for cross-unit merges.
 function seal(ctx,shop,g,packLocal=false){
    const a=Math.round(ctx.W*10),b=Math.round(ctx.D*14),c=Math.round(-shop.z*20);
    const d=shop.variant+(shop.food?8:0)+(shop.play?16:0);
    for(const item of g.children){
       if(item.material!==finish)continue;
       const geo=item.geometry,pos=geo.attributes.position,n=pos.count;
       if(geo.attributes.tenantZone10)continue;
       const zone=new Uint8Array(n*4);
       for(let i=0;i<n*4;i+=4){zone[i]=a;zone[i+1]=b;zone[i+2]=c;zone[i+3]=d}
       geo.setAttribute('tenantZone10',new T.Uint8BufferAttribute(zone,4,false));
       if(packLocal){
          const local=new Int16Array(n*3);
          for(let i=0;i<n*3;i++)local[i]=Math.round(pos.array[i]*1024);
          geo.setAttribute('tenantLocal10',new T.Int16BufferAttribute(local,3,false))
       }
    }
 }
 finish.customProgramCacheKey=()=>'galleria-house-04';
 finish.onBeforeCompile=sh=>{
    sh.uniforms.shopEvening10=nightMix;
    sh.uniforms.shopSeed10={value:lut};
    const pre='varying vec3 shopP10; varying float shopM10; varying vec4 shopZone10;\n';
    sh.vertexShader=pre+'attribute vec4 tenantZone10;\n#ifdef PACK_LOCAL_10\nattribute vec3 tenantLocal10;\n#endif\n'+
    sh.vertexShader.replace('#include <color_vertex>',`
       #include <color_vertex>
       #ifdef PACK_LOCAL_10
          shopP10=tenantLocal10/1024.;
       #else
          shopP10=position;
       #endif
       shopZone10=tenantZone10*vec4(.05,.071428571,-.05,1.);
       shopM10=floor(vColor.r*.5+.02);
       vColor.r-=shopM10*2.;
    `);
    sh.fragmentShader=pre+`
       uniform float shopEvening10;uniform sampler2D shopSeed10;
       float shopRect10(vec2 d,vec2 size){
          vec2 a=abs(d)-size;
          return min(max(a.x,a.y),0.)+length(max(a,0.));
       }
    `+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 shopN10=inverseTransformDirection(normal,viewMatrix);
       vec3 shopV10=normalize(vViewPosition);
       float shopF10=1.-clamp(abs(dot(normal,shopV10)),0.,1.);
       float shopEdge10=shopF10*shopF10;
       vec2 shopUV10=shopP10.xz+vec2(.613,1.173)*shopP10.y;
       float shopCloud10=texture2D(shopSeed10,shopUV10*.125).x-.5;
       float shopTex10=texture2D(shopSeed10,shopUV10*1.21).z-.5;
       float hw10=max(6.,shopZone10.x),dep10=max(9.,shopZone10.y);
       float play10=step(15.5,shopZone10.w),food10=step(7.5,shopZone10.w)*(1.-play10);
       float counterZ10=shopZone10.z;
       float counterW10=mix(clamp(hw10*.305,1.85,2.86),1.74,play10);
       vec3 pp10=vec3(abs(shopP10.x),shopP10.y,shopP10.z);
       float sideDepth10=dep10*mix(mix(.53,.486,play10),.465,food10);
       float sideX10=hw10*.715;
       float groundH10=smoothstep(.06,1.33,pp10.y);
       float ceiling10=smoothstep(4.59,5.5,pp10.y);
       vec3 tint10=mix(vec3(1.,.895,.776),vec3(.811,.884,1.026),play10);
       float counterD10=shopRect10(pp10.xz-vec2(0.,counterZ10),vec2(counterW10-.11,.58));
       float sideD10=shopRect10(pp10.xz-vec2(sideX10,-sideDepth10),vec2(min(1.72,hw10*.195),clamp(.123*dep10,1.095,1.725)));
       float windowD10=shopRect10(pp10.xz-vec2(hw10*.5+1.16,-.985),vec2(min(2.16,hw10*.5-1.57),.626));
       float edgeD10=min(hw10-pp10.x-.146,dep10+pp10.z-.177);
       float joinD10=min(min(min(windowD10,sideD10),counterD10),min(edgeD10,dep10+pp10.z-1.047));
       float diffuse10=max(dot(shopN10,normalize(vec3(-.563,.76,.334))),0.);
       float fall10=.575+.405*diffuse10+.114*groundH10-.161*ceiling10;
       vec3 shopTemp10=diffuseColor.rgb*tint10*(.528+.062*shopEvening10)+outgoingLight*.416;
       // Reflected light from the display ceiling and the three pendant pools.
       float lamps10=exp(-.58*pow(abs(pp10.x-sideX10),2.));
       float beam10=smoothstep(.16,1.,cos(pp10.z*2.394));
       float central10=exp(-.372*max(0.,counterD10)*max(0.,counterD10));
       fall10+=.137*lamps10+.17*beam10*lamps10+.124*central10+.044*shopTex10;
       if(pp10.y<.06){
          float mask10=1.-smoothstep(-.066,.642,joinD10);
          float skirt10=1.-smoothstep(-.052,.121,joinD10);
          fall10*=1.-.517*mask10-.198*skirt10;
          float gloss10=smoothstep(.948,.999,cos(pp10.x*3.31+.281*shopCloud10+.188*shopTex10));
          shopTemp10+=tint10*(.027+.139*gloss10)*shopEdge10;
          vec2 joint10=abs(fract(pp10.xz/1.724)-.5);
          vec2 fw10=max(vec2(.001),fwidth(pp10.xz)/1.724);
          float seam10=min(smoothstep(vec2(0.),fw10+.002,joint10).x,smoothstep(vec2(0.),fw10+.002,joint10).y);
          fall10*=mix(.858,1.,seam10);
       }else{
          fall10*=.788+.212*smoothstep(.034,.467,pp10.y);
          // Vertical wall washers disappear at the lip below each shelf.
          if(edgeD10<.12){
             float drop10=1.-smoothstep(.03,1.19,5.531-pp10.y);
             float wash10=(.26+.394*beam10)*smoothstep(.51,3.67,pp10.y);
             fall10+=wash10+.146*drop10;
          }
          float ledge10=(1.-smoothstep(.65,1.22,dep10+pp10.z))*
             smoothstep(.87,1.13,pp10.y)*smoothstep(2.47,2.83,pp10.x);
          float under10=.5+.5*cos((1.806-pp10.y)*7.076);
          fall10+=.211*under10*ledge10;
          shopTemp10+=.019*tint10*under10*ledge10;
       }
       shopTemp10*=max(.098,fall10);
       if(abs(shopM10-1.)<.5||shopM10>5.5){
          vec3 shopR10=inverseTransformDirection(reflect(-shopV10,normal),viewMatrix);
          float stripe10=pow(max(0.,cos(11.*shopR10.y+3.973*shopR10.z)),10.);
          shopTemp10+=diffuseColor.rgb*(.296*shopEdge10+stripe10*.492)+vec3(.032,.031,.027)*(.75+stripe10);
          if(shopM10>5.5)shopTemp10+=.286*shopEdge10*vec3(.86,.971,1.)+.42*stripe10*diffuseColor.rgb;
       }else if(abs(shopM10-2.)<.5){
          float grain10=texture2D(shopSeed10,shopUV10*vec2(.187,2.28)+.044*shopTex10).r;
          shopTemp10*=.773+.441*grain10+.179*shopCloud10;
       }else if(abs(shopM10-3.)<.5){
          shopTemp10=diffuseColor.rgb*1.218;
       }else if(abs(shopM10-4.)<.5){
          float vein10=texture2D(shopSeed10,shopUV10*vec2(.247,.169)+shopCloud10*.26).g;
          float run10=sin((shopUV10.y+.37*shopUV10.x+vein10+.18*shopCloud10)*7.31);
          shopTemp10*=.988+.123*shopCloud10+.19*(vein10-.5)-.118*smoothstep(.93,1.,run10);
       }else if(abs(shopM10-5.)<.5){
          shopTemp10*=.994+.18*shopTex10+.08*shopEdge10;
       }
       outgoingLight=shopTemp10;
       #include <opaque_fragment>`)
 };
 // A single red-channel glyph atlas covers the complete district vocabulary.
 // No per-branch canvas, no repeated text uploads as the visitor turns a corner.
 let lettering=null;
 function alphabet(){
    if(lettering)return lettering;
    const names=Object.values(tenants).flat().map(b=>b.name+b.en+b.type);
    const labels=Object.values(civicSpec.items).map(b=>b.name);
    const bank=GalleriaArcade104.alphabet+'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 /·×岛币菜单海岛'+names.join('')+
       families.flat().join('')+houses.flat().join('')+labels.join('')+Object.values(neighbourhoods).join('');
    const marks=[...new Set(bank)],n=24,px=56,cap=41,rows=Math.ceil(marks.length/n),width=n*px,height=rows*px;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const p=canvas.getContext('2d'),glyphs=new Map();
    p.fillStyle='#fff';p.textBaseline='middle';p.textAlign='center';
    for(const [i,key] of marks.entries()){
       const x=i%n,y=Math.floor(i/n);
       p.font=/[A-Z&É]/.test(key)?'600 '+cap+'px Georgia,serif':'600 '+cap+'px "PingFang SC","Microsoft YaHei",sans-serif';
       const adv=p.measureText(key).width/cap;
       p.fillText(key,(x+.5)*px,(y+.558)*px,px-7);
       glyphs.set(key,{adv,u:x/n,v:y/rows})
    }
    const data=p.getImageData(0,0,width,height).data,alpha=new Uint8Array(width*height);
    for(let i=0;i<alpha.length;i++)alpha[i]=data[i*4+3];
    canvas.width=canvas.height=1;
    const atlas=new T.DataTexture(alpha,width,height,T.RedFormat);atlas.name='店名与价目表 · 字库';
    atlas.generateMipmaps=true;atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipmapLinearFilter;
    atlas.anisotropy=4;atlas.needsUpdate=true;
    const mat=new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,vertexColors:true});
    mat.name='商廊 · 烫箔招牌';mat.userData.hasShopFill=true;
    mat.customProgramCacheKey=()=>'galleria-type-01';
    mat.onBeforeCompile=sh=>{
       sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',
         'diffuseColor.a*=smoothstep(.045,.93,texture2D(map,vMapUv).r);')
    };
    return lettering={glyphs,mat,ratio:px/cap,du:1/n,dv:1/rows}
 }
 function typeset(g,shop,x0,y0,z0,w){
    const {glyphs,mat,du,dv,ratio}=alphabet(),{brand}=shop;
    const v=[],c=[],u=[],indices=[];
    function line(text,x,y,z,size,spacing,limit,tint){
       const glyph=[...text].map(k=>glyphs.get(k)||glyphs.get(' ')),rgb=new T.Color(tint);
       const length=glyph.reduce((n,o)=>n+o.adv+spacing,-spacing),s=min(size,limit/length),r=s*ratio*.5;
       let dx=x-s*length/2;
       for(const item of glyph){
          const mx=dx+item.adv*s*.5,i=v.length/3;
          dx+=s*(item.adv+spacing);
          if(item===glyphs.get(' '))continue;
          const {u:U,v:V}=item;
          v.push(mx-r,y-r,z,mx+r,y-r,z,mx+r,y+r,z,mx-r,y+r,z);
          u.push(U,V+dv,U+du,V+dv,U+du,V,U,V);
          for(let j=0;j<4;j++)c.push(rgb.r,rgb.g,rgb.b);
          indices.push(i,i+1,i+2,i,i+2,i+3)
       }
    }
    line(brand.name,x0,y0+.173,z0,.498,.155,w,ivory);
    line(brand.en+'    /    '+brand.type,x0,y0-.297,z0,.151,.118,w,brand.trim);
    if(shop.food){
       const z=shop.menuZ;
       for(const [j,key] of brand.goods.entries()){
          const b=civicSpec.items[key],x=(j-1)*1.521;
          line(b.name,x,3.227,z,.214,.079,1.22,ivory);
          line(b.price+' 岛币',x,2.605,z,.232,.067,1.16,brand.trim)
       }
    }
    const mesh=new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(v,3));
    mesh.setAttribute('color',new T.Float32BufferAttribute(c,3));
    mesh.setAttribute('uv',new T.Float32BufferAttribute(u,2));mesh.setIndex(indices);
    mesh.computeBoundingSphere();
    const sign=R8.draw(g,mesh,mat,brand.name+' · 门头',false);
    sign.renderOrder=1
 }
 // Only the tail-wall artwork and arcade opening cards need an image, one
 // of twelve bounded, reusable editions held by the island paper cache.
 const plates=new Map(),css=c=>'#'+c.toString(16).padStart(6,'0');
 function graphic(g,id,x,y,z,w,h){
    const key=id.index;
    let mat=plates.get(key);
    if(!mat){
       const b=Object.values(tenants).flat()[key];
       const tex=R8.signTexture(512,288,(p,W,H)=>print(p,W,H,b),b.name);
       mat=new T.MeshBasicMaterial({map:tex,toneMapped:false});mat.name=b.name+' · 画作';
       mat.userData.hasShopFill=true;R8.signCache.bind(mat);plates.set(key,mat)
    }
    const card=R8.draw(g,new T.PlaneGeometry(w,h),mat,mat.name,false);
    card.position.set(x,y,z);card.onBeforeRender=R8.signCache.read;
    return card
 }
 function print(p,w,h,b){
    const {index,dark,accent,trim}=b,mode=(index+Math.floor(index/4))%4;
    p.fillStyle=css(dark);p.fillRect(0,0,w,h);
    const disc=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,tau);p.fill()};
    if(mode===0){
       disc(.64*w,.49*h,.366*h,css(trim));
       for(let j=0;j<5;j++){
          p.fillStyle=[css(accent),'#e0c48d','#b28269',css(dark),'#101f2c'][j];p.beginPath();p.moveTo(0,h);
          for(let x=0;x<=w;x+=4)p.lineTo(x,136+j*28+36*sin(.013*x-1.914*j+index)+7*sin(x*.033+.7*j)+5*cos(.11*x-j));
          p.lineTo(w,h);p.fill()
       }
    }else if(mode===1){
       for(let j=0;j<25;j++){
          p.lineWidth=j%6?2:7;p.strokeStyle=css(j%6?accent:trim);
          p.beginPath();p.moveTo(-10,-37+j*15);p.bezierCurveTo(131,455-j*25,238,-326+j*33,524,-21+j*14);p.stroke()
       }
       disc(w*.71,85,32,css(trim))
    }else if(mode===2){
       const colours=[css(accent),css(trim),'#f4e1c7','#a75b3e'];
       p.save();p.translate(256,144);
       for(let j=0;j<8;j++){
          p.fillStyle=colours[j%4];p.rotate(tau/8);p.beginPath();
          p.ellipse(48,0,75,22,.43,0,tau);p.fill()
       }
       p.restore();
       for(let i=0;i<34;i++)disc(256+212*sin(tau*i/34),144+116*cos(tau*i/34),i%3?2.4:4.2,css(trim))
    }else{
       for(let j=0;j<3;j++)for(let i=0;i<5;i++){
          const colors=[css(accent),css(trim),css(dark),'#e8dbc0','#be855a'];
          p.fillStyle=colors[(i*2+j*4+index)%5];p.fillRect(16+96*i,0+96*j,96,96);
          disc(64+96*i,48+96*j,39,colors[(i+3*j+2+index)%5])
       }
    }
 }

 const pearl=new T.IcosahedronGeometry(1,0),round=new T.IcosahedronGeometry(1,1);
 const fronts={luxury:[0,5,6,4,8],fashion:[3,5,10,9,0],food:[7,8,3,0,9],
    cafe:[9,7,0,6,3],home:[9,4,6,0,10],tech:[1,6,5,1,10],culture:[4,8,7,9,3],play:[2,2,10,5,1]};
 function draw(ctx,shop,g,m,detail){
    const {W,D,kind,seed}=ctx,{brand,z,w,bay,sz,sideW,sideD,door,front,win,food,play,variant,style}=shop;
    const {dark,accent,trim,index}=brand,X=W/2;
    const gate=ctx.inner104?.prime?0:fronts[kind][(variant+index)%5];
    const floorTone=[0xd6cdbb,0xd2bab0,0x788491,0xddc292,0xd2cabe][variant];
    const wallTone=play?0x30303f:variant===2?0x98abb3:variant===4?0xe4d0ba:0xeee0c9;
    const glow=light(play?trim:0xffdf9b),gold=metal(trim),black=timber(dark),pale=stone(wallTone);
    const panel=(x,y,z,w,h,d,c,rot=null)=>m.panel(x,y,z,w,h,d,c,finish,0,rot);
    const face=(a,b,c,d,tint)=>m.face(a,b,c,d,tint,finish);
    const tile=(x,y,z,w,d,c)=>face([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],c);
    const wall=(x,y,z,w,h,c)=>face([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c);
    const dot=(x,y,z,r,h,c,n=10)=>m.disc(x,y,z,r,h,c,finish,n);
    const oval=(x,y,z,a,b,d,c,rot=null,fine=false)=>m.primitive(fine?round:pearl,x,y,z,a,b,d,c,finish,rot);
    const rod=(a,b,r,c,n=6)=>m.pole(a,b,r,c,finish,n);
    function arc(x,y,z,rx,ry,t,c,from=0,to=Math.PI,n=16){
       const p=(i,u)=>[x+(rx+u)*cos(from+i*(to-from)/n),y+(ry+u)*sin(from+i*(to-from)/n),z];
       for(let i=0;i<n;i++)face(p(i,0),p(i,t),p(i+1,t),p(i+1,0),c)
    }
    function shape(x,y,z,profile,c,n=10){
       let prev;
       for(const [h,r,d=r] of profile){
          const row=Array.from({length:n},(_,i)=>[x+r*cos(tau*i/n),y+h,z+d*sin(tau*i/n)]);
          if(prev)for(let i=0;i<n;i++){
             const j=(i+1)%n;face(prev[i],row[i],row[j],prev[j],c)
          }
          prev=row
       }
    }
    // Foreground props use different silhouettes at the same sill. Mid and
    // near detail never replace the entrance glass, so it cannot flicker.
    function dress(x,y,u,c,d,full){
       if(!detail){
          shape(x,y,u,[[.16,.51,.338],[.895,.207,.159],[1.32,.382,.184],[1.45,.173,.138],[1.544,.096,.087]],fabric(c),10);
          oval(x,y+1.69,u,.153,.219,.16,ivory)
       }else{
          for(let s of sides){
             rod([x+s*.293,y+1.31,u],[x+s*.484,y+.787,u+.044],.082,fabric(c),8);
             rod([x+s*.483,y+.785,u+.044],[x+s*.442,y+.543,u-.027],.063,ivory);
             rod([x+s*.116,y+1.493,u+.098],[x,y+1.217,u+.192],.014,gold);
             rod([x+s*.102,y+.04,u],[x+s*.102,y+.243,u],.046,ivory)
          }
          shape(x,y,u,[[.84,.244,.174],[.91,.223,.172]],gold);
          oval(x,y+1.189,u+.202,.043,.076,.031,jewel(d));
          if(full){
             for(let i=0;i<9;i++){
                const a=tau*i/9;
                rod([x+.216*cos(a),y+.85,u+.168*sin(a)],[x+.521*cos(a),y+.179,u+.34*sin(a)],.013,ivory)
             }
             dot(x,y+1.815,u,.313,.046,linen,16);dot(x,y+1.876,u,.183,.112,linen,16)
          }
       }
    }
    function bottle(x,y,u,r,h,c,lid){
       dot(x,y+h*.376,u,r,h*.752,c,8);
       dot(x,y+h*.384,u,r*1.033,h*.277,ivory,8);
       dot(x,y+h*.859,u,r*.545,h*.232,lid,8);
       dot(x,y+h*.999,u,r*.763,h*.073,lid,8)
    }
    function vase(x,y,u,r,h,c,leaves=false){
       shape(x,y,u,[[0,r*.54],[h*.25,r],[h*.68,r*.89],[h*.88,r*.396],[h,r*.47],[h,r*.31]],c,10);
       if(leaves)for(let j=0;j<7;j++){
          const tilt=j*.483-1.471,v=r*(1.38+.48*cos(j*4.2)),p=[x+v*sin(tilt),y+h+v*(.82+.63*cos(tilt)),u+r*.367*cos(j*2.41)];
          rod([x,y+h*.926,u],p,r*.025,moss,5);
          oval(...p,r*.231,r*.469,r*.231,j%3===1?accent:moss,[.09,-tilt*.1,-tilt*.65])
       }
    }
    function ringLamp(x,y,u,r){
       rod([x,y+.24,u],[x,5.493,u],.014,gold,5);
       dot(x,y+.187,u,r*.155,.259,gold,7);
       shape(x,y,u,[[-.197,r*.57],[-.095,r],[.173,r*.65],[.226,r*.18]],glow,12);
       dot(x,y-.199,u,r*.62,.046,gold,11)
    }
    function hero(s){
       if(ctx.inner104?.prime&&ctx.inner104.prime!==4)return GalleriaArcade104.vitrine(ctx,shop,{panel,face,rod,metal,timber,light,stone,wall,arc,model:m,group:g,finish},s,detail);
       const x=front*s,u=-1.003,y=.43,tint=s<0?accent:trim;
       if(!detail){
          panel(x,y/2,u,win,y,1.25,black);
          wall(x,.369,-.371,win,.033,glow)
       }
       if(kind==='fashion'||style==='couture'){
          dress(x,y,u,s>0?dark:accent,tint,s===1);
          if(detail&&win>3.18){
             for(const i of sides){
                const a=x+i*win*.359;
                panel(a,y+.161,u,.57,.322,.63,stone(linen));
                panel(a,y+.534,u,.43,.431,.358,fabric(i>0?accent:dark));
                arc(a,y+.747,u+.12,.115,.141,.026,gold);
                wall(a,y+.534,u+.181,.057,.036,gold)
             }
          }
       }else if(style==='pearl'||style==='gem'||style==='prism'||style==='optic'){
          if(!detail){
             panel(x,y+.267,u,1.1,.534,.915,stone(ivory));
             oval(x,y+1.266,u,.64,.761,.531,jewel(tint),[.118,.279,.11])
          }else{
             arc(x,y+1.26,u-.042,1.028,1.031,.037,gold,0,tau,26);
             arc(x,y+1.26,u-.063,1.103,1.111,.022,glow,0,tau,26);
             for(let j=0;j<7;j++){
                const a=tau*j/7;
                oval(x+1.068*sin(a),y+1.26+1.066*cos(a),u,.077,.077,.084,jewel(j%2?tint:ivory))
             }
          }
       }else if(style==='essence'){
          if(!detail){
             panel(x,y+.112,u,1.693,.224,.889,stone(ivory));
             dot(x,y+.724,u,.437,1.02,jewel(0x9d532d),10);
             dot(x,y+1.39,u,.233,.34,gold,10)
          }else{
             dot(x,y+.726,u,.448,.454,linen,12);
             wall(x,y+.753,u+.454,.317,.056,black);
             for(let j of sides)bottle(x+j*.929,y,u,.181,.719,jewel(accent),gold)
          }
       }else if(play){
          if(!detail){
             panel(x,y+.811,u,1.524,1.622,1.011,black);
             wall(x,y+.983,u+.51,1.266,.874,light(accent))
          }else{
             for(let j of sides)panel(x+j*.709,y+.807,u+.529,.041,1.584,.065,glow);
             arc(x,y+.985,u+.538,.288,.288,.053,light(0xfff7c8),0,tau);
             wall(x,y+.977,u+.55,.255,.125,onyx);
             panel(x,y+.368,u+.547,1.283,.112,.212,metal(accent));
             for(let j=-2;j<=2;j++)dot(x+j*.179,y+.454,u+.545,.052,.066,j%2?glow:ivory,7)
          }
       }else if(style==='lamp'||style==='diving'||style==='surf'){
          if(!detail){
             for(let j=-1;j<=1;j++)panel(x+j*.541,y+.526,u,.41,1.054+.25*cos(j*2),.47,j?metal(tint):glow)
          }else{
             for(let j=-1;j<=1;j++){
                const h=y+1.229+.164*cos(j*2);
                rod([x+j*.541,h-.273,u],[x+j*.541,h+.45,u],.023,gold);
                oval(x+j*.541,h+.444,u,.282,.313,.275,j?glow:jewel(tint),null,true)
             }
          }
       }else if(food&&style!=='tea'&&style!=='garden'){
          if(!detail){
             dot(x,y+.294,u,.617,.589,stone(ivory),12);
             dot(x,y+.831,u,.474,.482,fabric(tint),12);
             dot(x,y+1.181,u,.305,.245,ivory,12)
          }else{
             for(let j=0;j<9;j++){
                const a=tau*j/9;
                oval(x+.392*cos(a),y+1.119,u+.389*sin(a),.083,.093,.083,j%2?0xb34531:0x303c74)
             }
             oval(x,y+1.365,u,.166,.171,.151,0xdf593b);
             arc(x,y+.6,u-.211,1.17,1.65,.081,gold)
          }
       }else{
          if(!detail)vase(x,y,u,.472,.957,jewel(tint));
          else{
             for(let j of sides)vase(x+j*.837,y,u,.253,.571,ivory,true);
             greenery(x,y+.924,u,1.18,s>0?4:2,s>0?0xdfbb67:accent)
          }
       }
    }

    // Joinery follows the programme of the unit. An island may stand on
    // a pair of trestles, fold like cloth or return around a curved plinth.
    const gems=style==='gem'||style==='pearl',cloth=kind==='fashion'||style==='couture';
    const book=style==='print'||style==='books',tea=style==='tea'||style==='bento';
    const pastry=style==='oven'||style==='pastry'||style==='coffee';
    const botanical=style==='garden'||style==='bloom',electronics=kind==='tech';
    function rounded(x,y,u,width,high,depth,r,tone,n=4){
       const path=[],dx=width*.5-r,dz=depth*.5-r;
       for(let j=0;j<4;j++){
          for(let i=0;i<=n;i++){
             const a=(j+i/n)*PI/2;
             path.push([x+dx*(j===0||j===3?1:-1)+r*cos(a),u+dz*(j<2?1:-1)+r*sin(a)])
          }
       }
       for(let i=0;i<path.length;i++){
          const [a,b]=path[i],[c,d]=path[(i+1)%path.length];
          face([a,y,b],[a,y+high,b],[c,y+high,d],[c,y,d],tone);
          face([x,y+high,u],[c,y+high,d],[a,y+high,b],[x,y+high,u],tone)
       }
    }
    function vault(x,y,u,rx,rz,width,h,tone,segments=24){
       const p=(a,b,c)=>[x+(rx+b)*cos(tau*a/segments),y+c,u+(rz+b)*sin(tau*a/segments)];
       for(let i=0;i<segments;i++){
          face(p(i,0,0),p(i+1,0,0),p(i+1,width,0),p(i,width,0),tone);
          face(p(i,width,0),p(i,width,h),p(i+1,width,h),p(i+1,width,0),tone)
       }
    }
    function greenery(x,y,u,size,k,colour=accent){
       const n=5+(k%3);
       for(let i=0;i<n;i++){
          const a=.337*k+tau*i/n,len=size*(.778+.322*sin(4.2*i)),r=len*(.312+.243*cos(1.61*i));
          const px=x+r*sin(a),py=y+len,pz=u+r*cos(a);
          rod([x,y,u],[px,py,pz],size*.011,moss,4);
          for(let j of sides){
             const f=.629+.116*j;
             oval(x+(px-x)*f+size*.131*j*cos(a),y+len*f,u+(pz-u)*f-size*.131*j*sin(a),size*.077,size*.198,size*.039,
                  i%2===0?moss:0x759053,[0,-a,-j*.91])
          }
          for(let j=0;j<3;j++){
             const t=a+tau*.3333*j;
             oval(px+.068*size*sin(t),py,pz+.068*size*cos(t),.052*size,.116*size,.059*size,
                  i%2?colour:ivory,[.66+.05*i,t,0])
          }
       }
    }
    function clothRail(x,y,u,span,n){
       const a=span/n;
       for(const s of sides)panel(x+s*span*.5,y-.762,u,.058,1.526,.068,gold);
       panel(x,y,u,span+.093,.068,.074,gold);
       for(let i=0;i<n;i++){
          const q=x+(i-(n-1)/2)*a,top=y-.281;
          const c=[ivory,accent,linen,dark,0xcb8565,0x90afad][(i+index)%6];
          arc(q,y-.061,u+.026,.054,.068,.011,gold,0,PI,6);
          rod([q,y-.069,u],[q,top+.047,u],.012,gold,4);
          for(const s of sides){
             rod([q,top+.064,u],[q+s*a*.313,top-.035,u+s*.145],.021,timber(oak),4);
             panel(q+s*a*.283,top-.253,u+s*.117,a*.239,.423,.152,fabric(c),[.16*s,-.35,.364*s])
          }
          panel(q,top-.481,u,a*.508,.941,.236,fabric(c),[0,-.39,-.035]);
          panel(q,top-.138,u+.104,a*.486,.064,.061,fabric(trim),[0,-.39,0])
       }
    }
    function archNiche(x,y,u,w,h,c){
       const a=w*.5-.094,r=min(a,h*.446);
       wall(x,y+(h-r)/2,u,w-.168,h-r,c);
       for(let j=0;j<16;j++){
          const p=k=>[x+a*cos(k*PI/16),y+h-r+r*sin(k*PI/16),u];
          face([x,y+h-r,u],p(j),p(j+1),[x,y+h-r,u],c)
       }
       arc(x,y+h-r,u+.011,a,r,.074,gold);
       for(const s of sides)wall(x+s*(a+.037),y+(h-r)/2,u+.011,.074,h-r,gold)
    }
    function tablet(x,y,u,type=0){
       const a=[0x263345,0x16292c,0x342f4f][type%3];
       panel(x,y+.037,u,.513,.065,.411,metal(a));
       panel(x,y+.26,u-.183,.513,.413,.04,metal(onyx),[-.198,0,0]);
       panel(x,y+.26,u-.158,.464,.367,.013,light(type%2?0x486b79:0x31878e),[-.198,0,0]);
       wall(x-.042,y+.304,u-.109,.213,.048,glow);
       for(let j=0;j<3;j++)tile(x,y+.072,u+.053*j-.087,.428,.013,metal(0x849396))
    }
    function pergola(){
       // Each canopy occupies a different volume above the same clear walk.
       if(!detail){
          if(gems||style==='lamp'){
             vault(0,5.266,z,w*.461,1.303,.153,.263,gold);
             vault(0,5.249,z,w*.471,1.324,.089,.021,glow)
          }else if(cloth||botanical){
             for(let j=-1;j<=1;j++){
                const a=(j+2)*D*.247;
                const p=(k,b)=>[X*.88*(k/6-1),5.223-.516*sin(PI*k/12+.668*j),-a+b];
                for(let i=0;i<12;i++)face(p(i,-.342),p(i+1,-.342),p(i+1,.342),p(i,.342),j===0?fabric(accent):fabric(ivory))
             }
          }else if(electronics){
             for(let j of [-1,0,1])panel(j*W*.285,5.461,-D*.535,W*.266,.117,D*.744,light(0xcddbe2))
          }else if(play){
             for(let i of sides)panel(i*(X-.681),4.957,-D*.526,.077,.081,D*.83,glow)
          }else if(book||tea){
             for(let s of sides)panel(s*door,5.081,-D*.532,.238,.396,D*.82,black)
          }else if(food)panel(0,4.851,z,w+.573,.252,1.537,black);
          else panel(0,5.343,z,w+.591,.129,.452,glow);
          return
       }
       if(gems||style==='lamp'){
          for(let j=0;j<14;j++){
             const angle=tau*j/14,a=w*.48*cos(angle),u=z+1.384*sin(angle);
             const h=.53+.521*(.5+.5*cos(3*angle));
             panel(a,5.242-h*.5,u,.036,h,.038,gold);
             shape(a,5.257-h,u,[[-.238,.025],[-.061,.146],[.083,.09],[.148,.02]],j%3?glow:jewel(accent),6)
          }
          vault(0,4.507,z,w*.251,.726,.063,.069,gold);
          for(let j of sides)panel(w*.245*j,4.975,z,.041,.916,.041,gold)
       }else if(electronics){
          for(let j=-1;j<=1;j++)for(let i of sides)
             panel(j*W*.285+i*.13*W,5.391,-D*.535,.054,.063,D*.744,metal(ice))
       }else if(play){
          for(let j=0;j<8;j++){
             panel(0,5.376,-D*(.2+.089*j),W*(.5+.17*cos(.93*j)),.047,.056,light(j%2?accent:trim))
          }
       }else if(book||tea||style==='essence'){
          for(let j=0;j<16;j++)panel(0,5.42,-D*(.15+j*.051),W-.578,.182,.117,timber(j%3?oak:dark));
          for(let s of sides)ringLamp(s*w*.38,3.814,z-.105,.248)
       }else if(cloth||botanical){
          for(const s of sides){
             for(let j=-1;j<=1;j++){
                const a=(j+2)*D*.247;
                panel(X*.865*s,5.216,-a,.075,.686,.076,gold)
             }
             ringLamp(s*w*.36,3.81,z-.062,.216)
          }
       }else if(kind==='culture'){
          for(let s of sides)ringLamp(s*w*.498,4.427,z-.104,.174)
       }else{
          for(let i=-1;i<=1;i++)ringLamp(i*w*.368,food?3.583:3.75-.317*cos(i*2),z-.104,food?.271:.184)
       }
    }
    function counterShell(){
       const curved=gems||style==='pastry'||style==='clay'||style==='lamp';
       if(!detail){
          if(curved){
             rounded(0,.042,z,w-.487,.938,1.105,.481,style==='pastry'?fabric(accent):black);
             rounded(0,.967,z,w,.071,1.315,.565,stone(ivory));
             rounded(0,.852,z,w-.321,.055,1.157,.486,gold,3)
          }else if(electronics||kind==='fashion'||style==='essence'){
             for(const s of sides)panel(s*w*.361,.474,z,.216,.944,1.173,electronics?timber(oak):black);
             panel(0,.963,z,w,.15,1.315,electronics?timber(0xce975b):stone(wallTone));
             panel(0,.751,z,w*.73,.264,.815,gold)
          }else if(book){
             for(let r=0;r<4;r++)panel(0,.184+r*.236,z,w-.139*(r%3),.215,1.164,timber([dark,oak,accent,trim][r]),[0,.047*(r-1.5),0]);
             panel(0,1.001,z,w,.074,1.315,stone(ivory))
          }else{
             panel(0,.53,z,w-.176,.893,1.188,play?black:variant%2?timber(dark):stone(dark));
             panel(0,.076,z,w-.351,.152,1.112,gold);
             panel(0,.992,z,w,.092,1.315,food?stone(ivory):play?gold:timber(trim));
             wall(0,.887,z+.599,w-.196,.051,glow)
          }
          if(play){
             panel(0,2.127,z-.248,w-.141,2.243,.667,metal(dark));
             wall(0,2.164,z+.09,2.907+.134,2.907*9/16+.115,light(accent));
             graphic(g,brand,0,2.164,z+.102,2.907,2.907*9/16)
          }else if(gems||kind==='fashion'||kind==='home'){
             tile(0,.029,z,w+.924,2.473,fabric(accent))
          }
          return
       }
       if(curved){
          const steps=19;
          for(let j=0;j<steps;j++){
             const dx=(j-(steps-1)*.5)*(w-1.447)/steps;
             panel(dx,.486,z+.543,.047,.668,.043,j%3?metal(accent):gold)
          }
          for(let s of sides)for(let i=0;i<7;i++){
             const a=i*.416;
             panel(s*(w/2-.716+.494*sin(a)),.486,z+.072+.494*cos(a),.043,.668,.043,gold)
          }
       }else if(electronics||kind==='fashion'||style==='essence'){
          panel(0,.865,z,w-.328,.041,1.082,glow);
          if(kind==='fashion')for(let j=-4;j<=4;j++)panel(j*w*.063,.47,z,.052,.739,.092,gold,[0,0,.16*sin(j)])
       }else if(book){
          for(let j=0;j<3;j++)for(let k=-2;k<=2;k++)
             panel(k*w*.157,.182+j*.236,z+.621,.532,.066,.053,metal(k%2?trim:accent),[0,.047*(j-1.5),0])
       }else if(play){
          for(let i=-9;i<=9;i++){
             const d=.101+.483*abs(sin(i*1.75));
             panel(i*.15,.221+.5*d,z+.603,.065,d,.038,light(i%3?accent:trim))
          }
       }else if(style==='oven'||style==='supper'||style==='coffee'){
          for(let j=0;j<5;j++)wall(0,.21+.138*j,z+.599,w-.204,.117,timber(j%2?oak:walnut))
       }else{
          for(let i=0;i<19;i++){
             const dx=(i-9)*(w-.274)/19;
             panel(dx,.521,z+.589,.052,.685,.047,i%3?timber(accent):gold)
          }
       }
    }
    // A second layer of local joinery sits inside the weather glass. The
    // silhouette changes with the house and craft, independently of colour.
    function screenwork(s,x,width){
       const front=-.014;
       if(gate===5){
          // A triangulated lozenge lattice with high and low returns.
          const n=width>6?5:3,k=width/n,dy=1.923,left=x-width/2;
          const p=(i,j,d)=>[left+k*i,.203+j*dy,front+d];
          for(let i=0;i<n;i++)for(let j=0;j<2;j++)for(const v of sides){
             const end=j+.5+v*.5;
             const a=p(i+.5,end,0),b=p(i,j+.5,-.169),c=p(i+1,j+.5,-.169);
             if(detail)for(const u of [b,c])rod(a,u,.012,gold,4);
             else{
                for(const u of [b,c])
                   face(a,u,[u[0],u[1]+.045,u[2]],[a[0],a[1]+.045,a[2]],gold)
             }
          }
       }else if(gate===6){
          // A translucent block surround recedes into terracotta at the head.
          const n=Math.max(4,Math.round(width/.572)),w=width/n;
          for(let i=0;i<n;i++){
             const count=1+Math.round(3.577*abs((i+.5)/n-.5))+(i===0||i===n-1?4:0);
             for(let j=0;j<count;j++){
                const a=x-width*.5+w*(i+.5),b=3.924-.289*j;
                if(!detail){
                   if(j===0||((i+j+index)%3===0&&j<2))wall(a,b,front,w-.029,.271,j?gold:timber(accent))
                }else{
                   wall(a,b+.141,front+.003,w-.026,.016,gold);
                   wall(a-w*.5,b,front+.003,.015,.268,metal(ice));
                   wall(a,b-.13,front+.003,w-.026,.016,light(0xb4cccb))
                }
             }
          }
       }else if(gate===7){
          // Suspended cloth panels break the scale of a long dining window.
          const n=clamp(Math.floor(width/.916),3,8);
          const w=(width-.297)/n;
          for(let i=0;i<n;i++){
             const u=x+(i-(n-1)*.5)*w,h=.908+.364*cos(tau*(i+.5)/n);
             if(!detail)wall(u,4.03-h*.5,front,w-.056,h,fabric(i%2?dark:accent));
             else{
                wall(u,4.142-h,front+.012,w-.113,.019,light(trim));
                arc(u,4.021-h*.466,front+.011,.118,.118,.014,gold,0,tau,9)
             }
          }
          if(detail)panel(x,4.013,front,width,.071,.07,gold)
       }else if(gate===8){
          // Folded shell fan above a long open showcase.
          if(!detail){
             for(let i=0;i<10;i++){
                const p=k=>[x+.468*width*cos(PI*k/10),2.667+1.343*sin(PI*k/10),-.046];
                face([x,4.068,-.011],p(i),p(i+1),[x,4.068,-.011],i%2?gold:timber(accent))
             }
             wall(x,3.998,-.049,width,.191,black)
          }else{
             arc(x,2.667,front+.007,width*.468,1.342,.048,glow,0,PI,18);
             for(const i of sides)wall(x+i*width*.468,1.412,front,.047,2.529,gold)
          }
       }else if(gate===9){
          // Timber blades reveal the display on the approach from one side.
          for(let j of sides)for(let i=0;i<5;i++){
             const d=x+j*(width*.474-i*.158),r=(5-i)*.023;
             if(!detail)wall(d,2.093,-.112,r,3.697,timber(i%2?oak:dark));
             else panel(d,2.093,-.152,.048,3.688,.188,timber(j===s?accent:dark),[0,-j*.628,0])
          }
          if(detail)for(let j=0;j<2;j++)wall(x,3.793+j*.126,front,width,.029,gold)
       }else{
          // Silk strips weave in and out of a shallow glazed reveal.
          const p=(i,j,b)=>[x+width*(i/16-.5),3.335+j*.196+.334*sin(tau*i/16+j*.94)+b,-.048+.054*sin(i*.439-j*.263)];
          if(!detail){
             for(let i=0;i<16;i++)for(let j of sides)face(p(i,j,0),p(i+1,j,0),p(i+1,j,.139),p(i,j,.139),j<0?gold:timber(accent))
          }else for(let i=0;i<16;i++)face(p(i,0,0),p(i+1,0,0),p(i+1,0,.023),p(i,0,.023),glow)
       }
    }
    if(ctx.inner104&&!detail)GalleriaArcade104.exterior(ctx,shop,{panel,wall,face,rod,tile,metal,timber,light,stone,glass,group:g,model:m,arc});
    function emblem(s,x,width){
       if(gate===1||gate===2||gate===4)return;
       const count=3+(index+ctx.town.index+variant)%6;
       if(detail){
          for(let i=0;i<count;i++){
             const t=i*tau/count,a=t+.52*PI/count,b=t+1.02*PI/count;
             const p=(a,r)=>[x+r*sin(a),4.746+r*cos(a),-.008];
             face(p(t,.096),p(a,.371),p(b,.184),p(t,.096),i%2?gold:glow)
          }
          for(const i of sides)wall(x+i*width*.299,4.736,-.021,width*.296,.019,gold)
       }else if(index%3===0)arc(x,4.743,-.018,.397,.397,.021,gold,0,tau,15)
    }
    function mural(s){
       // Enamel reliefs sit flush with the wall, above the aisle. No
       // protruding display lies in the route to the cashier or banquette.
       const x=s*(X-.204),u=-D*.51,wide=min(D*.583,7.974),h=2.618;
       const a=(y,z,r=.01)=>[x-r*s,y,u+z*wide];
       const strip=(z,y,q,b,r,c)=>face(a(y,z,r),a(y,q,r),a(b,q,r),a(b,z,r),c);
       strip(-.5,1.513,.5,1.513+h,.003,metal(trim));
       strip(-.487,1.565,.487,1.463+h,.013,black);
       const variant=(index+ctx.town.index+Number(s>0))%4;
       if(variant===0||variant===1){
          for(let j=0;j<4;j++){
             const wave=i=>[i*.04-.481,2.919-.36*j+.325*sin(i*.44+j+seed%6)+.18*cos(i*.872-j*3)];
             for(let i=0;i<24;i++){
                const [d,y]=wave(i),[f,t]=wave(i+1),r=.021+j*.006;
                const height=y=>variant===1?y-.054:1.599;
                face(a(y,d,r),a(t,f,r),a(height(t),f,r),a(height(y),d,r),[gold,timber(accent),metal(0x7eacbb),fabric(0x405c5b)][j])
             }
          }
          const dx=.248*wide;
          rod([x-s*.027,3.547,u+dx],[x-s*.043,3.547,u+dx],.312,glow,17)
       }else{
          for(let k=-3;k<=3;k++){
             const z=k*.132,y=2.782+.551*sin(k*.873+index);
             strip(z-.052,1.72,z+.052,y,.027,timber(k%2?accent:trim));
             if(variant===2)rod([x-s*.047,y,u+z*wide],[x-s*.064,y,u+z*wide],.227,k%2?glow:gold,11);
             else face(a(y-.323,z,.042),a(y,z+.051,.042),a(y+.373,z,.042),a(y,z-.051,.042),k%2?gold:fabric(accent))
          }
       }
       panel(x-s*.044,4.211,u,.081,.052,wide*.915,gold);
       panel(x-s*.053,4.173,u,.059,.021,wide*.907,glow)
    }
    // Exposed ends in the outer shopping streets have no glazing. Low relief,
    // under 60 mm, leaves the walking line and the inner arcade cases untouched.
    function endWall1042(s){
       const span=s?D:W,len=(span-.48)*.5;
       if(len<1.66)return;
       const pt=(u,v,e)=>s?[s*(X+e),v,u-D/2]:[-u,v,-D-e];
       const quad=(u,z,x,y,e,colour)=>face(pt(u,z,e),pt(x,z,e),pt(x,y,e),pt(u,y,e),colour);
       const n=clamp(Math.floor(span/2.5),3,11);
       const pick=(index+variant+ctx.town.index+(s+1)*7)%4,phi=(seed%83)*.217;
       const field=[timber(dark),stone(0xe4d0b8),fabric(dark),stone(0xd6e2dd)][pick];
       quad(-len,.142,len,5.246,.008,field);
       quad(-len,.178,len,.353,.013,gold);quad(-len,4.852,len,5.13,.013,black);
       quad(-len,4.808,len,4.85,.022,glow);
       const u=i=>len*(i/12-1);
       const wave=(j,x)=>2.908-j*.447+(.319-.065*j)*cos(phi+.414*x+1.89*j)+.267*sin(1.283*j+phi+u(x)*.5);
       for(let j=0;j<3;j++){
          const band=[fabric(accent),gold,black][j],e=.015+.006*j;
          for(let i=0;i<24;i++){
             const p=x=>pt(u(x),wave(j,x),e),q=x=>pt(u(x),wave(j,x)-.133-.126*j,e);
             face(q(i),q(i+1),p(i+1),p(i),band)
          }
       }
       for(let i=0;i<=n;i++){
          const x=len*(i*2/n-1);
          quad(x-.026,.28,x+.026,5.216,.037,gold)
       }
       const px=len*.5*(s<0?-1:1);
       const at=a=>pt(px+.476*cos(a),3.844+.476*sin(a),.033);
       for(let i=0;i<10;i++)face(at(i*tau/20),at((i+1)*tau/20),at((19-i)*tau/20),at((20-i)*tau/20),pick%2?timber(0xaf542c):glow)
    }
    function house(){
       if(!detail){
          panel(0,5.62,-D*.5,W-.026,.13,D-.009,play?black:stone(ivory));
          panel(0,5.494,-.31,W-.096,.137,.51,black);
          tile(0,5.418,-.307,W-.456,.072,glow);
          tile(0,.014,-D*.5,W-.05,D-.085,stone(floorTone));
          panel(0,2.79,-D+.078,W-.28,5.58,.156,pale);
          if(ctx.exposed1042)for(const s of ctx.exposed1042)endWall1042(s);
          for(let s of sides){
             panel(s*(X-.074),2.79,-D*.5,.148,5.58,D,variant===2?black:pale);
             const a=s*door,b=s*(X-.154);
             m.face([a,.133,-.098],[b,.133,-.098],[b,4.076,-.098],[a,4.076,-.098],0xffffff,glass);
             panel(s*front,.105,-.098,X-door,.21,.177,black);
             panel(s*(door+.076),2.056,-.112,.152,4.112,.192,gold);
             panel(s*(X-.18),2.361,-.141,.346,4.722,.242,gate===2?light(accent):black);
             wall(s*(door+.087),2.051,-.009,.029,4.094,glow);
             hero(s);
             panel(s*bay,5.343,-D*.526,.167,.124,D*.81,glow)
          }
          panel(0,4.82,-.217,W-.146,1.522,.366,black);
          wall(0,4.089,-.021,W-.127,.05,glow);
          wall(0,5.406,-.021,W-.127,.045,gold);
          const titleW=clamp(W*.365,4.351,5.219);
          typeset(g,shop,0,4.779,-.006,titleW)
       }else{
          stock(ctx,shop);
          for(let s of sides){
             tile(s*(door-.116),.019,-D*.31,.036,D*.592,gold);
             tile(s*(X-.538),.018,-D*.5,.064,D-.833,gold);
             panel(s*(X-.191),.135,-D*.5,.084,.268,D-.272,black);
             for(let j=0;j<6;j++){
                const q=.514+(j+.5)*(D-1.028)/6;
                panel(s*(X-.164),2.63,-q,.043,4.73,.047,timber(trim))
             }
             for(let i of sides){
                const a=s*front+i*(win/2-.148);
                rod([a,3.94,-.782],[a,5.489,-.782],.017,gold,6);
                dot(a,3.936,-.782,.11,.166,black,9);
                dot(a,3.848,-.782,.092,.021,glow,8)
             }
             hero(s);mural(s)
          }
          // All portal treatments spring from the window sills. A continuous
          // 4 m clear entrance also works for the second visitor and the camera.
          for(let j=0;j<6;j++)tile(0,.021,-.151-j*.074,2*door-.144,.021,gold);
          tile(0,.018,-D+.517,W-1.074,.052,gold);
          tile(0,.018,-1.983,W-1.074,.052,gold)
       }
       for(let s of sides){
          const width=X-door-.335,x=s*front;
          emblem(s,x,width);
          if(gate>4)screenwork(s,x,width);
          else if(gate===0){
             if(!detail){
                arc(x,2.396,-.014,width*.454,1.561,.127,gold,0,PI,18);
                for(let j of sides)wall(x+j*(width*.454+.062),1.214,-.014,.127,2.431,gold)
             }else for(let i=0;i<3;i++)arc(x,2.395,.002,width*.454+i*.079,1.565+i*.075,.021,i%2?glow:black,0,PI,21)
          }else if(gate===1){
             if(!detail){
                wall(x,4.613,-.023,width-.528,.308,light(0xe1eeed));
                for(let j of sides)wall(x+j*width*.36,2.004,-.055,.064,3.986,gold)
             }else for(let j=-2;j<=2;j++)panel(x+j*.169,4.645,.001,.042,1.387,.072,metal(accent))
          }else if(gate===2){
             if(!detail){
                const a=.312*width;
                face([x-a,4.09,-.018],[x-a-.165,4.09,-.018],[x+a,.159,-.018],[x+a+.165,.159,-.018],glow)
             }else{
                for(let j=0;j<7;j++){
                   const l=.385+.11*(j%4);
                   wall(x+s*(j-3)*.235,4.71,-.014,.124,l,light(j%2?accent:trim))
                }
             }
          }else if(gate===3){
             if(!detail){
                panel(x,3.965,-.581,width+.315,.171,1.078,gold);
                wall(x,3.884,-.024,width,.042,glow)
             }else for(let j=0;j<13;j++){
                const dx=(j-6)*width/13;
                panel(x+dx,4.026,-.31,width/22,.451,.562,j%2?ivory:timber(accent),[-.33,0,0])
             }
          }else{
             if(!detail)for(let i of sides){
                const high=i*s>0?3.631:2.572;
                face([x+i*width*.503,.124,-.032],[x+i*width*.297,high,-.032],
                     [x+i*width*.108,4.121,-.032],[x+i*width*.503,4.121,-.032],i>0?metal(accent):gold)
             }
             else for(let i=0;i<5;i++){
                const a=x+s*width*(.287+i*.052);
                wall(a,4.707,-.009,.061,1.23,gold)
             }
          }
       }
    }
    function counter(){
       counterShell();pergola();
       if(detail){
          if(play){
             for(let k of sides){
                const x=k*.926;
                panel(x,1.087,z+.397,1.032,.093,.451,black);
                rod([x-.253,1.108,z+.374],[x-.253,1.329,z+.345],.031,gold);
                oval(x-.253,1.346,z+.344,.126,.124,.125,jewel(k>0?accent:trim),null,true);
                for(let j=0;j<3;j++)dot(x+j*.152,1.153,z+.396,.061,.038,light(j%2?trim:accent),8)
             }
          }else{
             for(const s of sides){
                panel(s*(w*.5-.04),1.045,z,.041,.017,1.185,gold);
             }
             const px=w*.5-.312;
             panel(px,1.154,z-.273,.063,.232,.041,gold);
             panel(px,1.317,z-.235,.43,.301,.041,ink,[-.173,0,0]);
             panel(px,1.317,z-.213,.393,.271,.017,light(0x345459),[-.173,0,0]);
             for(let j=0;j<3;j++)panel(px,1.364-j*.053,z-.179,.227+j*.032,.016,.013,glow);
          }
       }
    }
    function table(x,u){
       if(!detail){
          for(let i of sides){
             panel(x,.32,u+i*sideD*.367,sideW,.558,sideD*.25,black);
             panel(x,.596,u+i*sideD*.367,sideW-.033,.149,sideD*.247,fabric(accent));
             panel(x,.809,u+i*(sideD*.5-.036),sideW,.689,.117,fabric(dark))
          }
          panel(x,.788,u,sideW*.806,.097,sideD*.414,stone(ivory));
          panel(x,.41,u,.271,.739,.276,gold)
       }else{
          for(const s of sides){
             const a=x+s*sideW*.228;
             if(x<0){
                if(tea||style==='coffee')teaSetting(a,.844,u-.049);
                else{
                   dot(a,.868,u,.214,.06,ivory,12);
                   dot(a,.906,u,.151,.026,dark,11);
                   oval(a,.971,u,.137,.091,.137,timber(0xbf7952),null,true)
                }
             }
             panel(a,.855,u+.253,.284,.012,.063,accent);
             for(let j of sides)rod([a-.091,.873,u+.255+j*.018],[a+.121,.873,u+.255+j*.018],.006,gold,5)
          }
          if(x<0)vase(x,.84,u,.105,.242,jewel(accent),true);
          ringLamp(x,3.265,u,.32)
       }
    }
    function lounge(x,u){
       if(!detail){
          panel(x,.305,u-.26,sideW-.142,.551,sideD-.76,black);
          panel(x,.511,u-.26,sideW-.079,.187,sideD-.76,fabric(accent));
          panel(x,.782,u-sideD*.5+.122,sideW,.814,.251,fabric(dark));
          for(let i of sides)panel(x+i*(sideW*.5-.098),.519,u-.233,.186,.744,sideD-.532,fabric(dark));
          panel(x,.419,u+sideD*.5-.273,sideW-.327,.084,.535,timber(oak));
          for(let i of sides)panel(x+i*sideW*.31,.205,u+sideD*.5-.273,.076,.412,.405,gold)
       }else{
          for(let i of sides){
             panel(x+i*sideW*.248,.802,u-sideD*.5+.367,.441,.474,.174,fabric(i===1?ivory:accent),[-.166,0,-.148*i]);
             panel(x+i*sideW*.228,.503,u+sideD*.5-.273,.428,.087,.326,timber(i===1?dark:accent),[0,.176*i,0])
          }
          vase(x,.462,u+sideD*.5-.258,.102,.195,ivory,true)
       }
    }

    function fitting(x,u){
       const p=u-sideD*.28;
       if(!detail){
          panel(x,1.438,p,sideW,2.876,.218,black);
          wall(x,1.562,p+.116,sideW-.224,2.381,metal(0xb7c4c4));
          panel(x,.33,u+.27,sideW-.214,.641,sideD*.573,timber(accent));
          panel(x,.684,u+sideD*.224,sideW,.12,sideD*.474,stone(ivory));
          for(let s of sides)panel(x+s*(.5*sideW-.082),1.45,p+.174,.068,2.794,.053,glow)
       }else{
          for(let j=0;j<5;j++){
             const a=x+sideW*(j-2)*.191;
             panel(a,.326,u+.287+sideD*.286,.041,.518,.046,gold)
          }
          for(let i of sides){
             for(let j=0;j<4;j++){
                shape(x+i*(sideW*.412+j*.044),.178,p+.231+j*.056,[[0,.1],[1.2,.082],[2.582,.128]],fabric(j%2?dark:accent),5)
             }
             for(let k=0;k<6;k++)oval(x+i*sideW*.367,1.664+.187*k,p+.171,.054,.054,.039,glow)
          }
          arc(x,1.998,p+.136,sideW*.323,.684,.056,gold,0,PI,14);
          for(let k=-2;k<=2;k++)panel(x+k*.19,2.048,p+.125,.023,.636,.016,light(0xd1e1df),[0,0,-.374])
       }
    }
    function basin(x,u){
       const q=u+.084;
       rounded(x,.966,q,sideW*.746,.114,.946,.4,stone(ivory),3);
       rounded(x,1.068,q,sideW*.687,.017,.79,.363,metal(0xbb8860),3);
       rounded(x,1.082,q,sideW*.613,.012,.674,.282,jewel(0x789894),3);
       for(let t of sides){
          const a=x+t*sideW*.176,b=u-.414;
          dot(a,1.241,b,.033,.525,gold);
          rod([a,1.486,b],[a,1.486,u-.021],.036,gold);
          dot(a,1.437,u-.021,.034,.149,gold);
          dot(a,1.129,u+.072,.047,.057,metal(0x919890));
          bottle(x+t*(sideW*.396),.975,u+.259,.121,.466,jewel(0x764325),gold);
          for(let j=0;j<3;j++)bottle(x+t*(sideW*.227+j*.18),.975,u-.713,.065,.27,jewel(0x784931),gold)
       }
    }
    function teaSetting(x,y,u){
       dot(x,y+.027,u,.294,.052,timber(0x77543d),14);
       dot(x,y+.064,u,.213,.024,ivory,11);
       shape(x,y+.069,u,[[0,.089],[.056,.131],[.146,.144],[.158,.126]],jewel(accent),10);
       dot(x,y+.214,u,.128,.016,metal(0x975630),11);
       rod([x+.112,y+.123,u],[x+.206,y+.147,u],.016,gold,6);
       rod([x+.206,y+.147,u],[x+.146,y+.212,u],.016,gold,6)
    }
    function boardTripod(x,y,u,side,tint){
       for(let i=0;i<3;i++){
          const a=i*tau/3;
          rod([x+.287*cos(a),y,u+.287*sin(a)],[x,y+.584,u],.026,metal(ink),5)
       }
       panel(x,y+.629,u,.436,.254,.212,metal(ink));
       panel(x+side*.173,y+.78,u,.089,.091,.113,gold);
       rod([x,y+.642,u],[x,y+.642,u+.297],.126,metal(0x33444c),9);
       rod([x,y+.642,u+.298],[x,y+.642,u+.317],.106,jewel(tint),9)
    }

    function display(x,u){
       if(!detail){
          panel(x,.46,u,sideW-.128,.873,sideD-.125,variant%2?black:pale);
          panel(x,.923,u,sideW,.103,sideD,gold);
          wall(x,.764,u+sideD*.5-.045,sideW-.164,.032,glow);
          if(shop.read104&&x<0)deskBook104(g,x,u,{panel,face,black,gold,glow});
          if(play&&x<0){
             panel(x,1.614,u-.357,sideW,1.271,.742,black);
             wall(x,1.649,u+.022,sideW-.289,.862,light(accent));
             arc(x,1.647,u+.035,.302,.302,.053,glow,0,tau,13);
             panel(x,1.081,u+.327,sideW-.138,.22,.79,metal(accent))
          }
          if(cloth||style==='soft')for(let k of sides)panel(x+k*(sideW*.5-.088),1.605,u-.527,.057,1.302,.068,gold)
       }else{
          if(play){
             if(x<0)for(let j=-1;j<=1;j++){
                dot(x+j*.441,1.235,u+.336,.117,.096,j===1?glow:light(accent),9);
                panel(x+j*.441,1.651,u+.054,.139,.144,0.043,onyx)
             }
             else panel(x,1.448,u-.698,sideW-.184,.946,.168,black);
             return
          }
          if(style==='essence'){basin(x,u);return}
          if(cloth||style==='soft')panel(x,2.221,u-.529,sideW-.132,.064,.068,gold);
          for(let i=0;i<3;i++){
             const a=x+(i-1)*sideW*.278,b=u+.142,t=i===1?accent:i===2?trim:dark;
             if(kind==='fashion'||style==='couture'||style==='soft'){
                for(let k=0;k<4;k++)panel(a,1.037+k*.112,b,.484,.108,.537,fabric([accent,trim,dark,linen][(i+k)%4]));
                rod([a,2.199,u-.527],[a,2.061,u-.527],.017,gold);
                for(let j of sides)rod([a,2.061,u-.527],[a+j*.242,1.93,u-.521],.017,gold);
                panel(a,1.681,u-.524,.457,.518,.076,fabric(t))
             }else if(style==='pearl'||style==='gem'){
                dot(a,1.052,b,.264,.155,timber(dark),11);
                oval(a,1.325,b,.214,.231,.174,fabric(ivory));
                arc(a,1.446,b+.16,.161,.219,.014,gold,PI,tau,12);
                oval(a,1.214,b+.176,.055,.116,.034,jewel(t))
             }else if(style==='optic'||style==='diving'){
                boardTripod(a,.978,b,i===1?-1:1,0x437fb0)
             }else if(style==='books'||style==='print'){
                if(shop.read104&&i===1)continue;
                for(let j=0;j<4;j++){
                   panel(a,1.026+.089*j,b,.396,.076,.568,fabric([accent,trim,dark,linen][(i+j)%4]),[0,i*.044,0]);
                   wall(a,1.026+.089*j,b+.315,.261,.032,gold)
                }
             }else if(style==='lamp'||style==='prism'){
                dot(a,1.044,b,.21,.139,black);
                rod([a,1.116,b],[a,1.635,b],.04,gold);
                oval(a,1.681,b,.224,.273,.223,i===1?glow:light(t),[.219,.426,.149],true)
             }else vase(a,.978,b,.229,.369+.077*i,jewel(t),style==='bloom'||i===1)
          }
       }
    }
    // The display wall doubles as the shop's visual landmark. It uses a
    // different depth and support system in each department.
    function alcoves(u){
       const half=(X-3.173)/2;
       for(let s of sides){
          const x=s*(half+2.706),section=2*half-.134,span=section-.263;
          if(gems){
             if(!detail){
                archNiche(x,1.109,u-.219,section,3.481,fabric(accent));
                panel(x,1.497,u+.025,span*.862,.771,.741,stone(ivory));
                wall(x,1.824,u+.406,span*.856,.041,gold)
             }else{
                const n=clamp(Math.floor(span/.961),2,5);
                for(let i=0;i<n;i++){
                   const a=x+span*.792*((i+.5)/n-.5),h=.56+.283*sin((i+.5)*PI/n);
                   rounded(a,1.881,u+.045,.58,.123,.476,.167,black,2);
                   oval(a,2.142+h*.081,u+.034,.262,h*.349,.185,fabric(i%2?dark:ivory),null,true);
                   arc(a,2.339+h*.149,u+.184,.188,h*.467,.019,gold,PI,tau,12);
                   oval(a,2.297-h*.361,u+.211,.077,.136,.058,jewel(i%2?accent:trim),[0,0,.274]);
                   panel(a,3.561,u-.189,.018,1.016,.019,gold);
                   oval(a,3.075,u-.143,.084,.134,.081,glow)
                }
             }
          }else if(cloth){
             if(!detail){
                wall(x,2.923,u-.243,span,3.449,fabric(s>0?accent:linen));
                panel(x,3.544,u+.051,span,.069,.493,gold);
                wall(x,3.492,u+.306,span,.036,glow);
                panel(x,1.562,u+.057,span,.728,.661,timber(oak))
             }else{
                for(let j=0;j<12;j++){
                   const a=x+span*((j+.5)/12-.5);
                   panel(a,2.894,u-.231,span/24,3.373,.089,fabric(s>0?accent:ivory),[0,(j%2?.24:-.24),0])
                }
                clothRail(x,3.382,u+.051,span-.101,clamp(Math.floor(span/.685),4,9));
                for(let j=-1;j<=1;j++){
                   const a=x+span*j*.307;
                   panel(a,3.889,u+.056,.412,.619,.32,fabric(j===0?ivory:dark));
                   arc(a,4.169,u+.048,.116,.159,.022,gold,0,PI,7);
                   wall(a,3.854,u+.227,.117,.066,gold)
                }
             }
          }else if(electronics){
             if(!detail){
                wall(x,2.793,u-.243,span,3.139,light(0x9ec3cf));
                for(let j=0;j<2;j++)panel(x,1.638+1.317*j,u+.096,span,.156,.634,timber(0xc89968))
             }else{
                const n=clamp(Math.floor(span/1.327),2,5);
                for(let j=0;j<n;j++){
                   const a=x+span*((j+.5)/n-.5);
                   panel(a,2.897,u-.193,.086,3.443,.137,metal(0xcadbe1));
                   tablet(a,1.716,u+.056,j);
                   if(style==='optic'||style==='diving')boardTripod(a,3.035,u+.017,s,0x367094);
                   else{
                      dot(a,3.087,u,.221,.094,gold);
                      oval(a,3.441,u,.233,.328,.187,jewel(j%2?accent:dark),[0,0,-.476])
                   }
                }
             }
          }else if(play){
             if(!detail){
                wall(x,2.87,u-.271,span,3.487,onyx);
                for(let k of [1.397,4.426])wall(x,k,u-.162,span-.151,.074,light(accent));
                for(let j=0;j<3;j++){
                   const b=span*.188,t=3.943-j*.993;
                   for(let d of sides)face([x+d*b,t,u-.141],[x,t-.674,u-.141],
                     [x,t-.553,u-.141],[x+d*b,t+.121,u-.141],j===1?light(trim):light(accent))
                }
             }else for(let j=0;j<14;j++){
                const b=x+span*((j+.5)/14-.5);
                const l=.186+.678*abs(sin(3.41*j+index));
                wall(b,1.541+.5*l,u-.116,.066,l,light(j%2?trim:accent))
             }
          }else if(tea){
             if(!detail){
                wall(x,2.929,u-.196,section,3.493,light(0xffdfa3));
                for(let i=-2;i<=2;i++)wall(x+i*span*.24,2.913,u-.133,.082,3.507,black);
                for(let i=-1;i<=1;i++)wall(x,2.871+i*.942,u-.118,span,.069,black)
             }else{
                arc(x,2.847,u-.077,span*.274,1.15,.048,gold,0,tau,28);
                for(let j=-1;j<=1;j++)teaSetting(x+j*span*.32,1.108,u+.008);
                for(let i of sides)panel(x+i*span*.5,2.96,u+.096,.124,3.562,.271,timber(oak))
             }
          }else if(pastry){
             if(!detail){
                archNiche(x,1.121,u-.213,section,3.543,style==='oven'?stone(0x8b4e33):timber(accent));
                if(style==='oven'&&s<0){
                   archNiche(x,1.184,u-.162,span*.731,1.857,onyx);
                   panel(x,1.26,u+.131,span*.841,.217,.626,stone(0x865640))
                }else for(let j=0;j<3;j++){
                   const w=span*(j===2?.761:.971),y=1.608+j*.789;
                   panel(x,y,u+.067,w,.091,.501,timber(0x986541));
                   wall(x,y-.036,u+.327,w,.032,glow)
                }
             }else if(style==='oven'&&s<0){
                for(let j=-6;j<=6;j++){
                   const a=x+j*span*.046,h=.248+.616*abs(sin(j*1.183));
                   oval(a,1.441+h*.31,u+.084,.143,h*.573,.238,
                     light(j%2?0xff8e34:0xffdf79),[0,0,.26*cos(j)])
                }
                for(let i=-3;i<=3;i++){
                   panel(x+i*span*.098,3.604,u-.047,span*.084,.491,.173,stone(i%2?0xc88c5a:0xb36d44),[0,0,-.072*i])
                }
             }else{
                for(let j=0;j<3;j++){
                   const w=span*(j===2?.761:.931),y=1.658+j*.789,n=clamp(Math.floor(w/.706),2,7);
                   for(let k=0;k<n;k++){
                      const a=x+w*((k+.5)/n-.5);
                      if(style==='pastry'){
                         dot(a,y+.043,u+.1,.19,.081,ivory,9);
                         dot(a,y+.141,u+.1,.17,.149,fabric(k%2?0xbc695b:0xd7a05f),9);
                         oval(a,y+.243,u+.1,.079,.051,.058,k%2?0x304c56:0xc0373b)
                      }else if(style==='coffee'){
                         panel(a,y+.197,u+.044,.343,.396,.231,timber(k%2?walnut:linen));
                         wall(a,y+.225,u+.167,.163,.137,gold)
                      }else oval(a,y+.127,u+.067,.32,.155,.167,timber(k%2?0xbc743a:0xe5a55f),[0,-.226,0],true)
                   }
                }
             }
          }else if(botanical){
             if(!detail){
                wall(x,2.941,u-.316,span,3.5,timber(dark));
                for(let j=0;j<4;j++)panel(x+(j-1.5)*span*.24,2.914,u-.236,.089,3.43,.094,timber(trim))
             }else for(let i=-1;i<=1;i++){
                const a=x+i*span*.298;
                panel(a,1.467,u-.014,span*.274,.718,.593,timber(i%2?walnut:oak));
                vase(a,1.834,u-.014,.312,.476,stone(i%2?accent:ivory));
                greenery(a,2.229,u-.016,.682+.167*sin(i+4.9),i+4,accent);
                rod([a,4.904,u-.049],[a,3.924+.279*sin(i+4.9),u-.049],.018,gold,5);
                oval(a,3.908+.279*sin(i+4.9),u-.049,.15,.181,.157,glow,null,true)
             }
          }else if(book){
             if(!detail){
                for(let j=0;j<5;j++)panel(x,1.242+j*.734,u+.033,span,.065,.624,timber(0x8c674b));
                for(let j=-1;j<=1;j++)panel(x+j*span*.496,2.682,u+.01,.098,3.128,.628,timber(oak))
             }else{
                const n=clamp(Math.floor(span/.195),11,24);
                for(let j=0;j<4;j++)for(let k=0;k<n;k++){
                   if(k===Math.floor(n/2))continue;
                   const a=x+span*.956*((k+.5)/n-.5),y=1.279+j*.734;
                   const h=.373+.234*R8.hash(k,j+seed),w=.942*span/n;
                   panel(a,y+h*.5,u+.064,w,h,.36,fabric([accent,trim,ivory,0xab5144,0x619993,0x5f4946][(j*7+k*13)%6]));
                   wall(a,y+.113,u+.251,w*.68,.033,gold)
                }
             }
          }else{
             if(!detail){
                for(let j=0;j<3;j++){
                   panel(x,1.858+j*.888,u+.047,section,.092,.497,timber(trim));
                   wall(x,1.803+j*.888,u+.291,section,.044,glow)
                }
             }else{
                const n=style==='essence'?6:4;
                for(let j=0;j<3;j++)for(let i=0;i<n;i++){
                   const a=x+span*((i+.5)/n-.5),y=1.905+j*.888,b=u+.064;
                   const c=[accent,trim,linen,ivory,dark][(i+j)%5];
                   if(style==='essence'||food)bottle(a,y,b,.106,.427+.127*sin(i+j),jewel(i%2?0x632e22:0xb97039),gold);
                   else if(style==='clay')vase(a,y,b,.193,.415+.164*abs(sin(i+j)),jewel(c));
                   else if(style==='soft')for(let t=0;t<3;t++)panel(a,y+.071+t*.141,b,.517,.126,.379,fabric(t===2?c:t===1?trim:accent));
                   else{
                      dot(a,y+.032,b,.22,.063,black,8);
                      rod([a,y+.042,b],[a,y+.33,b],.027,gold,5);
                      shape(a,y+.323,b,[[-.134,.214],[.193,.121],[.227,.027]],i===1?glow:light(c),7)
                   }
                }
             }
          }
       }
    }
    function back(){
       const u=-D+.616,screen=kind==='culture'||kind==='tech';
       alcoves(u);
       if(!detail){
          panel(0,.535,u,W-1.013,1.04,.916,black);
          panel(0,1.056,u,W-.954,.088,.944,stone(cream));
          wall(0,3.078,u-.378,W-1.02,3.826,black);
          if(screen){
             panel(0,2.71,u+.327,4.674,2.71,.249,gold);
             graphic(g,brand,0,2.71,u+.463,4.342,4.342*9/16)
          }else if(food){
             panel(0,2.951,u-.177,4.74,2.363,.163,timber(accent));
             for(let j of [-1,0,1])wall(j*1.523,2.951,u-.089,1.407,2.203,ink)
          }else if(cloth){
             archNiche(0,1.105,u-.079,4.438,3.592,stone(cream));
             panel(0,1.366,u+.121,3.341,.516,.698,black)
          }else if(gems||style==='lamp'){
             arc(0,2.996,u+.049,1.632,1.636,.071,gold,0,tau,24);
             arc(0,2.996,u+.056,1.409,1.408,.043,glow,0,tau,24);
             oval(0,2.996,u+.104,.929,.871,.29,jewel(accent),[.023,.172,.274])
          }else{
             panel(0,2.951,u-.177,4.74,2.363,.163,timber(accent));
             arc(0,2.932,u-.065,.858,.858,.063,glow,0,tau,24)
          }
          panel(0,4.995,u,W-1.215,.096,.37,glow)
       }else{
          for(let s of sides)panel(s*(X-.697),3.018,u-.273,.116,3.978,.142,gold);
          if(food){
             for(let j=-1;j<=1;j++){
                const a=j*1.523;
                arc(a,3.781,u-.034,.117,.117,.023,gold,0,tau,15);
                wall(a,2.934,u-.053,.74,.017,gold);
                wall(a,2.241,u-.057,.153,.019,glow)
             }
             if(style==='coffee'){
                panel(0,1.477,u,1.559,.747,.569,metal(dark));
                panel(0,1.761,u+.29,1.594,.186,.199,gold);
                for(let s of sides){
                   dot(s*.329,1.536,u+.331,.08,.267,metal(ink),8);
                   dot(s*.329,1.181,u+.337,.131,.155,ivory,8);
                   bottle(s*1.37,1.112,u,.131,.428,jewel(accent),gold)
                }
             }else if(tea)for(let j of [-1,0,1])vase(j*.716,1.103,u,.234,.398,j?ivory:jewel(accent),j===0);
             else if(botanical)for(let i=-2;i<=2;i++)oval(i*.351,1.278,u,.197,.188,.181,jewel(i%2?accent:0xe59042))
          }else if(cloth){
             for(let j=-1;j<=1;j++){
                dress(1.12*j,1.624,u+.011,j===0?accent:dark,trim,j===0);
                // This window is not visible at street distance.
                const x=1.12*j;
                shape(x,1.624,u+.011,[[.16,.51,.338],[.895,.207,.159],[1.32,.382,.184],[1.45,.173,.138],[1.544,.096,.087]],fabric(j===0?accent:dark),10);
                oval(x,3.314,u+.011,.153,.219,.16,ivory)
             }
          }else if(gems||style==='lamp'){
             for(let i=0;i<18;i++){
                const a=i*tau/18;
                oval(1.192*cos(a),2.992+1.19*sin(a),u+.141,.064,.104,.058,i%3?jewel(trim):glow,[0,0,a])
             }
          }else if(!screen){
             const n=5+index%6;
             for(let j=0;j<n;j++){
                const a=tau*j/n;
                oval(.347*cos(a),2.932+.347*sin(a),u-.003,.267,.053,.067,jewel(trim),[0,0,a])
             }
          }
       }
    }

    house();counter();back();
    for(let s of sides){
       if(food)table(s*bay,sz);
       else if(!play&&s>0&&kind==='fashion')fitting(bay,sz);
       else if(!play&&s>0)lounge(bay,sz);
       else display(s*bay,sz)
    }
 }

 // The live image sits on the physical glass of the game cabinet (or the
 // gallery's framed wall piece). Only the occupied machine owns a canvas,
 // and returning to the corridor releases both the backing store and mesh.
 function screen(ctx,shop,mode,rear=false){
    const w=rear?4.342:2.907,h=w*9/16,cz=rear?-ctx.D+1.097:shop.z+.126,cy=rear?2.71:2.164;
    const centre=ctx.at(0,cy,cz);
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=432;
    const p=canvas.getContext('2d',{alpha:false});
    if(!p){toast('屏幕暂时没有信号');return}
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
    const mat=new T.MeshBasicMaterial({map,toneMapped:false});
    const board=R8.draw(scene,new T.PlaneGeometry(w,h),mat,'放映屏 · '+shop.name,false);
    board.position.copy(centre);board.rotation.y=ctx.angle;
    const ray=new T.Raycaster(),uv=new T.Vector2();
    const s={title:shop.name,kind:'galleria10'};
    const colors=['#ffaf78','#70e3ce','#acb5ff'],paper='#ffe7b5',night='#122334';
    function dot(x,y,r,c){
       p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,tau);p.fill()
    }
    function line(x,y,u,v,c,d=3){
       p.strokeStyle=c;p.lineWidth=d;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
    }
    function circle(x,y,r,c,d,a=0,b=tau){
       p.lineWidth=d;p.strokeStyle=c;p.beginPath();p.arc(x,y,r,a,b);p.stroke()
    }
    function label(t,x,y,px,c=paper){
       p.fillStyle=c;p.font='600 '+px+'px "PingFang SC","Microsoft YaHei",sans-serif';
       p.textAlign='center';p.textBaseline='middle';p.fillText(t,x,y,736)
    }
    function field(top,bottom,t,stars=66){
       const grad=p.createLinearGradient(0,0,0,432);grad.addColorStop(0,top);grad.addColorStop(1,bottom);
       p.fillStyle=grad;p.fillRect(0,0,768,432);
       for(let j=0;j<stars;j++)dot(768*R8.hash(j,37),432*R8.hash(j,47),1.36+.66*sin(t+j*4.37),'#fff8df86')
    }
    function orbiter(){
       let level=1,turns=0,active=0,n,rot,won=false;
       function restart(){
          n=6+2*level;active=0;turns=0;won=false;
          rot=[0,1,2].map(i=>1+Math.floor(R8.hash(ctx.seed+level,i+23)*(n-1)))
       }
       restart();
       const rotate=d=>{
          if(won)return;
          turns++;rot[active]=(rot[active]+n+d)%n;
          if(active<2)rot[active+1]=(rot[active+1]+n-d)%n;
          if(!rot.some(Boolean))won=true
       };
       const next=()=>{if(!won)active=(active+1)%3};
       const replay=()=>{if(won)level=level%3+1;restart()};
       const radius=i=>147-45*i;
       return {
          title:'星环校准',
          buttons:[['KeyA','左转',()=>rotate(-1)],['KeyW','换环',next],['KeyD','右转',()=>rotate(1)],['Space',()=>won?level===3?'从头挑战':'下一关':'重排',replay,'main']],
          tap(x,y){
             const dx=x-384,dy=y-232,r=hypot(dx,dy);
             if(won)replay();
             else if(r>29&&r<170)active=clamp(Math.round((147-r)/45),0,2);
             else if(r>=170)rotate(dx>0?1:-1)
          },
          draw(t){
             field('#10253a','#332941',t);
             label(won?'星轨已对齐':'将三颗星移到正上方',384,34,26);
             line(384,66,384,227,'#fff6db7a',2);dot(384,232,16,won?paper:'#8695a9');
             for(let i=0;i<3;i++){
                const r=radius(i),a=tau*rot[i]/n,k=i===active;
                circle(384,232,r,'#fff1d528',k?15:7);circle(384,232,r,colors[i],k?5:2);
                for(let j=0;j<n;j++)dot(384+sin(tau*j/n)*r,232-cos(tau*j/n)*r,3.5,'#fff8dfab');
                const x=384+r*sin(a),y=232-r*cos(a);
                dot(x,y,k?16:11,colors[i]);dot(x,y,6,night);
                if(k)circle(x,y,20+1.6*sin(t*3),paper,2.5)
             }
             if(!won){
                for(const i of sides){
                   const x=384+i*258;
                   circle(x,232,34,colors[active],2);
                   for(const j of sides)line(x-i*6,232+j*14,x+i*8,232,paper,4)
                }
                label(['外环','中环','内环'][active],125,158,22,colors[active]);
                label(turns+' 步',642,158,22)
             }else label('✓',384,230,26,night);
             Trips.status('星环校准　'+level+' / 3　·　'+turns+' 步',won?level===3?'三关通过':'校准完成，试试下一关':'外环带动中环，中环带动内环。先调外环。')
          }
       }
    }
    function echo(){
       let level=1,pattern=[],played=0,progress=0,clock=0,blink=0,last=0,phase='';
       const beat=.66;
       function start(){
          pattern=Array.from({length:level+2},(_,i)=>Math.floor(3*R8.hash(ctx.seed+11*level,i+2)));
          replay()
       }
       function replay(){
          progress=clock=blink=0;played=-1;phase='show'
       }
       function choose(i){
          if(phase!=='input')return;
          blink=.29;last=i;
          if(i!==pattern[progress])phase='miss';
          else if(++progress===pattern.length)phase='won'
       }
       function again(){
          if(phase==='won'){level=level%5+1;start()}else replay()
       }
       start();
       return {
          title:'潮汐灯阵',
          buttons:[['KeyA','琥珀',()=>choose(0)],['KeyS','海蓝',()=>choose(1)],['KeyD','堇紫',()=>choose(2)],['Space',()=>phase==='won'?level===5?'再来一轮':'下一关':'重播',again,'main']],
          tap(x,y){
             if(phase==='won'||phase==='miss')again();
             else if(y>100&&y<344)choose(clamp(Math.round((x-384)/201)+1,0,2))
          },
          update(dt){
             blink=max(0,blink-dt);
             if(phase!=='show')return;
             clock+=dt;
             played=Math.floor((clock-.382)/beat);
             if(played>=pattern.length)phase='input'
          },
          draw(t){
             field('#162635','#094859',t,42);
             const note=phase==='show'?'记住闪光的顺序':phase==='input'?'按亮刚才的灯':phase==='won'?'全部命中':'再听一次潮声';
             label(note,384,57,30);
             for(let i=0;i<3;i++){
                const x=384+(i-1)*201,y=218,active=phase==='show'?played>=0&&pattern[played]===i&&clock-.382-played*beat<.438:blink>0&&last===i;
                if(active){
                   dot(x,y,99,colors[i]+'66');circle(x,y,104,paper,3)
                }
                dot(x,y,82,active?paper:'#172634');circle(x,y,82,colors[i],7);
                const a=active?night:colors[i],n=3+i;
                for(let k=0;k<n;k++){
                   const v=k*tau/n,u=(k+1)*tau/n;
                   line(x+36*sin(v),y-7-36*cos(v),x+36*sin(u),y-7-36*cos(u),a,5)
                }
                label('ASD'[i],x,y+51,23,a)
             }
             for(let i=0;i<pattern.length;i++)dot(384+(i-(pattern.length-1)/2)*42,370,9,i<progress?colors[pattern[i]]:i===progress&&phase==='miss'?'#ff7f6c':'#738f9d');
             Trips.status('潮汐灯阵　'+level+' / 5　·　'+progress+' / '+pattern.length,
                 phase==='show'?'先看亮灯顺序。待上方提示后再按。':phase==='input'?'可直接点亮屏幕上的三盏灯':phase==='won'?level===5?'五关全部点亮':'顺序正确':'按重播重新挑战本关')
          }
       }
    }
    function leap(){
       const x=148;
       let time,altitude,speed,score,left,next,playing,ended,flash,perfect;
       function restart(){
          time=altitude=speed=score=next=flash=perfect=0;left=3;playing=ended=false
       }
       restart();
       function jump(){
          if(ended)restart();
          playing=true;
          if(altitude<=.01)speed=556
       }
       const dx=i=>592+389*i-242*time-x;
       const height=i=>93+Math.floor(R8.hash(i+ctx.seed,31)*56);
       return {
          title:'飞鱼越浪',
          buttons:[['Space',()=>ended?'再玩一次':playing?'跃出水面':'出发',jump,'main'],['KeyR','重来',restart]],
          tap:jump,
          update(dt){
             if(!playing)return;
             time+=dt;flash=max(0,flash-dt);
             const gravity=1052;
             altitude=max(0,altitude+speed*dt-.5*gravity*dt*dt);speed=altitude?speed-gravity*dt:0;
             if(next<12&&dx(next)<0){
                if(altitude<61){left--;flash=.59}
                else if(abs(altitude-height(next))<=31){score+=2;perfect++}
                else score++;
                next++;
                if(!left||next===12){playing=false;ended=true}
             }
          },
          draw(t){
             field('#0f4a68','#99dabb',t,12);
             dot(599,115,59,'#ffda91');
             for(let j=0;j<4;j++){
                p.fillStyle=['#548b89','#407779','#256169','#134f63'][j];
                p.beginPath();p.moveTo(-8,350);
                for(let i=-10;i<=786;i+=8)p.lineTo(i,238+j*21+29*sin((i+time*17)*.018+1.37*j)+13*cos((i+time*24)*.046+j));
                p.lineTo(782,350);p.fill()
             }
             p.fillStyle='#0e6476';p.fillRect(0,337,768,97);
             for(let i=0;i<60;i++){
                const ry=334+87*R8.hash(i,19),rx=((883*R8.hash(i,18)-time*175)%846+846)%846-45;
                line(rx,ry,rx+50,ry,'#adeeda81',1.72)
             }
             for(let i=max(0,next-1);i<min(next+3,12);i++){
                const u=x+dx(i),y=316-height(i);
                dot(u,y,16,'#ffb856');dot(u,y,10,paper);dot(u-3,y-3,5,'#ffffff');
                for(let j of sides)line(u+j*11,349,u+j*11,273,night,6);
                for(let j=0;j<4;j++)line(u-10,293+j*14,u+10,278+j*14,paper,3);
                dot(u,270,17,'#fa774d');line(u-9,270,u+9,270,paper,4)
             }
             p.save();p.translate(x,316-altitude);p.rotate(-speed*.00077);
             p.fillStyle=flash>0?'#ff8857':paper;p.beginPath();p.ellipse(0,0,34,18,0,0,tau);p.fill();
             p.beginPath();p.moveTo(-23,0);p.lineTo(-48,-20);p.lineTo(-46,12);p.fill();
             p.fillStyle='#e57943';p.beginPath();p.ellipse(-7,-15,22,9,.63,0,tau);p.fill();
             dot(19,-2,4,night);p.restore();
             if(!playing)label(ended?(left?'越浪成功':'回到浅滩'):'穿过浮标，跃起接珠',384,63,31);
             else label('浮标 '+(next+1)+' / 12        连珠 '+perfect+'        '+score+' 分',384,43,24);
             Trips.status('飞鱼越浪　'+score+' 分　·　剩余 '+left+' 次',ended?'共接到 '+perfect+' 颗珍珠':playing?'落水后可再跳。接到珍珠加双倍分。':'按出发，浮标接近时跳起。可直接点屏幕。')
          }
       }
    }

    function cinema(){
       let film=(ctx.town.index+ctx.seed)%3,time=1,paused=false;
       const titles=['山谷晨雾','白帆归来','灯下远行'];
       const switchTo=d=>{film=(film+3+d)%3;time=0};
       const pause=()=>paused=!paused;
       return {
          title:'四季放映室',
          buttons:[['KeyA','上一幕',()=>switchTo(-1)],['KeyD','下一幕',()=>switchTo(1)],['Space',()=>paused?'继续':'暂停',pause],['KeyF','留影',()=>Trips.snapshot(shop.name+' · '+titles[film])]],
          tap:pause,
          update(dt){if(!paused)time+=dt},
          draw(){
             const dusk=film===2,bay=film===1,q=time+ctx.town.index*1.146;
             field(dusk?'#14213d':bay?'#b66b76':'#668890',dusk?'#8f6275':bay?'#fff0aa':'#fff4ce',q,dusk?86:0);
             dot(530,142+32*cos(q*.18),dusk?38:67,dusk?'#ffe8ba':'#fff5c6');
             if(dusk)dot(543,132+32*cos(q*.18),31,'#424666');
             for(let r=0;r<4;r++){
                p.fillStyle=(dusk?['#675475','#37385d','#242e46','#182239']:bay?['#dc9279','#c7755d','#874d50','#462e41']:['#8ea49d','#668f87','#3d6566','#1a464c'])[r];
                const hill=(x)=>202+r*37+39*sin(.014*(x+q*(6+r))+r*3.842)+22*cos(.034*x+.419*r+q*.08)+4*sin(x*.18);
                p.beginPath();p.moveTo(-3,440);
                for(let x=-2;x<776;x+=5)p.lineTo(x,hill(x));
                p.lineTo(779,440);p.fill();
                if(!bay&&r>1)for(let j=0;j<31;j++){
                   const x=((j*30-q*(6+r))%930+930)%930-60,y=hill(x)+9,h=(17+21*R8.hash(j,r))*(r-1)*.71;
                   p.beginPath();p.moveTo(x-11,y);p.lineTo(x,y-h);p.lineTo(x+11,y);p.fill()
                }
             }
             if(bay){
                p.fillStyle='#305966';p.fillRect(0,287,768,158);
                for(let j=0;j<47;j++){
                   const y=j*3.25+287,x=536+cos(j*78.449+q*1.788)*72;
                   line(x-33,y,x+39,y,'#eeb573',1.84)
                }
                for(let j=0;j<2;j++){
                   const x=((time*31+331+j*486)%982)-112,y=323+62*j+4*sin(q*1.72);
                   p.fillStyle=night;p.beginPath();p.moveTo(x-61,y);p.lineTo(x+77,y);p.lineTo(x+54,y+17);p.lineTo(x-43,y+17);p.fill();
                   line(x,y,x,y-135,paper,3);
                   p.fillStyle='#ffdfb0';p.beginPath();p.moveTo(x-54,y-11);p.lineTo(x-4,y-123);p.lineTo(x-4,y-11);p.fill();
                   p.fillStyle='#f2ac79';p.beginPath();p.moveTo(x+61,y-12);p.lineTo(x+4,y-89);p.lineTo(x+4,y-12);p.fill();
                   for(let k=0;k<7;k++)line(x-51-k*14,y+18+k*4,x+47-k*11,y+18+k*4,'#95d1ca99',1)
                }
             }else if(dusk)for(let j=0;j<19;j++){
                const x=40+664*R8.hash(j,3)+15*sin(q*.619+j),y=473-((q*25+415*R8.hash(j,4))%526);
                dot(x,y,23,'#ff98233b');p.fillStyle='#f6904f';p.fillRect(x-8,y-10,16,22);dot(x,y+7,6,paper)
             }
             else for(let j=0;j<6;j++){
                const x=((q*27+170*j)%891)-66,y=81+29*cos(j*.427+q*.613),rise=8*cos(4*q+j*.967);
                for(let i of sides)line(x,y,x+15*i,y+rise,night,2.6)
             }
             Trips.status(titles[film]+'　'+(film+1)+' / 3',paused?'已暂停 · 可留影':'点屏幕暂停，左右切换场景')
          }
       }
    }
    let show,stamp=-1;
    function change(i){
       mode=i%4;show=[orbiter,echo,leap,cinema][mode]();
       const row=show.buttons;
       if(!rear)row.push(['KeyC','换玩法',()=>change(mode+1)]);
       else if(library104(ctx,shop))row.push(['KeyQ','翻阅小书',()=>read104(ctx,shop)]);
       row.push(['KeyE','离开',()=>Trips.leave(true)]);
       s.buttons=row;
       if(Trips.active===s){Trips.panel(row);drawNow()}
    }
    function drawNow(){
       show.draw(s.t);map.needsUpdate=true;stamp=s.t
    }
    change(mode);
    s.enter=drawNow;
    s.tick=dt=>{
       if(state.modal==='folio104')return;
       show.update?.(dt);
       if(s.t-stamp>=.032)drawNow()
    };
    s.lens=()=>{
       const aspect=innerWidth/innerHeight,short=innerHeight<522;
       const maxDepth=abs(cz)-.372,fold=innerHeight>innerWidth?11:0;
       const span=max(w/(aspect*.84),h/(short?.407:.554));
       const fov=clamp(2*Math.atan(span/(2*maxDepth))/rad,44,86);
       const half=Math.tan(fov*rad/2),d=min(maxDepth,span/(half*2));
       const eye=ctx.at(0,cy,cz+d);
       Trips.camera(eye.x,eye.y,eye.z,-ctx.angle,-Math.atan((short?.073:.055)*half),fov-fold)
    };
    s.tap=(x,y)=>{
       board.updateMatrixWorld();
       ray.setFromCamera(uv.set(x,y),cam);
       const hit=ray.intersectObject(board,false)[0];
       if(hit?.uv){show.tap(768*hit.uv.x,432*(1-hit.uv.y));drawNow()}
    };
    s.free=()=>{
       board.removeFromParent();board.geometry.dispose();mat.dispose();map.dispose();
       canvas.width=canvas.height=1
    };
    return Trips.begin(s)
 }
 return {plan,draw,seal,read104,deskBook104,screen}
})();
