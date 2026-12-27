// Park visitors are short itineraries in the existing character pool.
// A cell contains only group descriptors. The routes are checked lazily
// against the finished surfaces, after the site's props and trees exist.
const FieldGuests10=(()=>{
 'use strict';
 const {hash,lerp:L}=R8,{min,max,abs,hypot,floor,ceil,atan2,PI}=Math;
 const groups=[],pages=new Map(),combined=[],join=(x,z)=>floor(x/72)*1024+floor(z/72);
 const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z),look=(a,b)=>atan2(b.x-a.x,b.z-a.z);
 // Local voices and daylight / evening visiting hours in island minutes.
 const cast={
    G01:['槌球队友',388,1196,'我总在第二道门前多停一槌，留个好角度。','我在这边数槌，八槌过三门，最后一下最紧张。','我的搭档先到了，给我留了那把短柄槌。'],
    G06:['抛环选手',426,1202,'我喜欢用藤环，脱手时能听见一点沙沙声。','最远的木桩亮了，刚才那一环还差半步。','我在等朋友，我们约好轮流套亮起来的木桩。'],
    G10:['飞盘爱好者',418,1136,'风向一换，我就先看廊边的风标。','我最想看飞盘穿过中间那个高圈。','包里带了两只盘，今天想在风廊里练一会儿。'],
    G19:['观赛旅客',481,1190,'我的沙包常常滑过木板，落在洞口前那次最好看。','落在斜板上也有分。我跟朋友比的是谁更稳。','第一次来赤岭，我沿着小径找到了投袋场。'],
    G28:['练球伙伴',365,1187,'第二洞那道弯挡很好玩，我打算试试借边反弹。','刚才我们只差一杆，现在都盯着第三洞。','我习惯趁草坪还安静，来这里推上几杆。'],
    G02:['花艺学员',458,1170,'我带了本花谱来，想试试不同高度的花枝。','玻璃廊下光很柔，我在等一束花插好再拍。','朋友说她在花台旁，我还没想好选哪一枝。'],
    G08:['植物拓印客',479,1163,'我刚印了一片叶子，连边上的细小缺口都留下了。','我喜欢看两种染色在叶脉中间碰到一起。','今天要给旅行手帐做一页叶印，纸我都带好了。'],
    G20:['茶客',405,1171,'石头旁有流水声，喝茶就愿意慢一点。','第一盏只要一半，第二盏就要斟到四分之三。我得留心看刻度。','这条路走完，正好去茶泉坐一会儿。'],
    G22:['观鸟旅客',336,1127,'白鹭有时会贴着芦苇飞，我就守在侧面等。','我一直留心取景圈的边缘，白翅膀很快就过去了。','我刚从湖边过来，一路上都在听鸟叫。'],
    G27:['访花记录员',437,1118,'我画了两排花，打算把蝴蝶停过的位置都记下来。','刚才那只蝴蝶绕了一圈，又飞回了第一朵花。','带着图册来找花，有些颜色要走近才分得清。'],
    G03:['计时车友',349,1170,'我守在弯外帮同伴记圈，第二圈才见分晓。','两脚交替踩稳以后，车轮声听起来特别齐。','沿着山路热完身，我打算去踏频环骑两圈。'],
    G05:['骑行旅客',380,1238,'骑到海边有点热，我想试试多放一点薄荷。','莓果和柑橘的颜色叠起来，像我昨天看到的晚霞。','我和车队约在水吧会合，补完水再出发。'],
    G09:['露营车友',391,1162,'赤色帐包就有三公斤，我给它配了最轻的随身药包。','四件装备都要带上，左右驮包还得一样稳。','我们在青藤搭营，我负责把车尾的行李装好。'],
    G11:['修车学徒',474,1168,'我在侧面看轮圈，偏一点点转起来都很明显。','师傅让我每次只调一点，再看辐条有没有拉匀。','我的车骑起来有点晃，正好来学学怎么校轮。'],
    G17:['手印收藏客',451,1213,'我最喜欢山路那块印版，能看见弯弯的坡。','松林印好再压落日，整张旅行卡就亮起来了。','我想印一张卡送给一路同行的朋友。'],
    G04:['陶艺学员',484,1186,'刚才收口太快，花器就变成了一个圆肚子小罐。','我来窑边看看釉色，还是最喜欢那种淡青。','每到一个地方我都会挑一只小陶器，这次想自己做。'],
    G07:['织造学员',456,1173,'我把最浅的线留到最后一行，像远处的山脊。','梭子穿过经线时有个小响声，我很喜欢。','我想织一块六道纹的小毯，给窗边的椅子用。'],
    G13:['追焦旅客',372,1174,'我盯着铜环看，等纸鸟飞进来再按快门。','我拍到一张翅膀刚好张开的，准备带回去给家人看。','今天的云很好看，我把相机也带来了。'],
    G18:['风雕参观客',422,1253,'我在等三层金色叶尖连成一条线。','从侧面看，风叶转起来像一条起伏的波浪。','看见金色的反光，我就知道快到风旋园了。'],
    G25:['版画学员',490,1197,'松林那一层偏了一点，反倒像多了一道影子。','我喜欢把落日留在最后，压下去再揭开那一刻特别好看。','我在学套色，今天轮到远山和松林这两块版了。'],
    G21:['野餐客',504,1179,'朋友爱甜的，我就把那一边的点心给她留着。','转盘每次停下来都不一样，分点心也能玩半天。','我拎着果茶过来，朋友已经在红布篷下等我了。'],
    G23:['影戏观众',543,1348,'纸船转向的时候，我在台侧盯着水纹看。','灯光一亮，小小的船影就铺满整片幕布了。','我和同伴约好来看三幕影戏，想站在不同角度看同一条船。'],
    G24:['飞环观赛客',401,1193,'中间那根桩最远，刚才差一点就套上了。','我站在投线后面帮朋友记分，三投就换我。','远远看见那对白翅膀，我就沿小路过来了。'],
    G31:['星图爱好者',554,1361,'我在找七颗航标星的顺序，连起来像一张帆。','寻星环转到合适的角度，黄铜边会亮一下。','想等星帆升起来，我特意找了能看见整个台面的位置。'],
    G32:['亲子旅客',432,1216,'我负责控制左右，她管前后。木珠快进港时我们俩都不敢动了。','小木珠转过礁石还得再收一点坡，才不会冲过头。','我来看看他们怎么让木珠绕过礁石，待会儿也想试一次。']
 };
 // Hosts assign globally unique lane numbers from this stable group key.
 function add(id,code,p,kind,details){
    const g={mode:'field',kind,i:9200+code,s:{id,type:'field',entry:p,a:0,y:p.y,actions:[]},
       x:p.x,y:p.y,z:p.z,rows:null,details,guards:[]};
    groups.push(g);
    for(let x=floor((g.x-108)/72);x<=floor((g.x+108)/72);x++)
    for(let z=floor((g.z-108)/72);z<=floor((g.z+108)/72);z++){
       const k=x*1024+z;
       if(!pages.has(k))pages.set(k,[]);
       pages.get(k).push(g)
    }
    return g
 }
 const protect=(g,p,r)=>{if(p&&Number.isFinite(p.x+p.z+p.y))g.s.actions.push({x:p.x,y:p.y,z:p.z,r})};
 for(const p of MeadowParks10.places){
    const {lot:b,entry,actions}=p;
    const g=add(p.id,Number(b.code.slice(1)),entry,'park',p);
    protect(g,entry,1.39);for(let d of [-1.32,1.32])protect(g,b.at(d,0,b.d*.5),1.095);
    for(let a of actions)protect(g,a,max(1.46,(a.range||1.4)+.27));
    for(let view of p.info.views||[])if(view.eye&&view.eye[1]<2.43)protect(g,b.at(...view.eye),1.43)
 }
 const vale=[
   ['orchard',.248,'valeWing','山径徒步客','我从归帆街走上来，绕过果树林，下面就是观蝶台。',381,1179],
   ['orchard',.672,'valeWing','林缘写生客','这一段能看见溪谷慢慢展开，我想把树梢的颜色画下来。',474,1121],
   ['willow',.532,'valeWing','观蝶旅客','有只蓝蝴蝶拖着两条细尾，刚才一直停在盆花边。',413,1120],
   ['bloom',.417,'valeWing','花溪散步客','我把常见的三种蝶都画进手册了。你看，橙色那只后翅上有蓝斑。',370,1193],
   ['spring',.739,'valeDrift','溪岸旅客','一片叶子也能坐着穿过花溪，我来看看小舟从哪里出发。',471,1178],
   ['arc',.493,'valeDrift','溪桥旅客','坐过叶舟以后，再从柳叶桥上往下看，才看清刚才绕过的弯。',428,1228],
   ['rise',.77,'valeNest','观景旅客','上面那座林梢屋能望到远处，我在坡道边停下来听了一阵风声。',381,1234],
   ['run',.496,'valeNest','林间旅客','这边桥下的溪石颜色很深，和林梢屋看到的景色又不一样。',525,1157]
 ];
 for(let [i,[key,u,id,title,line,open,close]] of vale.entries()){
    const path=PocketVale10.book[key];
    const p=path.pts[Math.round(u*(path.pts.length-1))],g=add(id,70+i,p,'valley',{path,u,p,title,line,open,close});
    for(let m of PocketVale10.marks)protect(g,m.p,3.064);
    for(let a of PocketVale10.actionList)protect(g,a,2.482)
 }

 function near(p,shore=null){
    if(!state.started||state.travel==='wing'||state.boat)return shore;
    const row=pages.get(join(p.x,p.z));if(!row)return shore;
    if(!shore)return row;
    combined.length=0;
    for(const a of shore)combined.push(a);
    for(const a of row)combined.push(a);
    return combined
 }
 // A game's swept area is larger than its walls. Protect reverse shots,
 // discs in flight, the right and left panniers and the pedal circuit.
 function bystander(b,x,z){
    const X=abs(x),u=b.w*.5,v=b.d*.5;
    if(X<2.39||X>u-.534||abs(z)>v-.562)return false;
    if(b.group==='Sport'){
       if(b.index===0)return X>7.413||z>8.614;
       if(b.index===4)return X>5.372||z>4.238;
       return X>u-1.167||z>(b.index===2?7.74:4.062)
    }
    switch(b.code){
       case 'G03':return ((x+5.526)/9.364)**2+((z+1.483)/7.826)**2>1.032;
       case 'G24':return X>7.6||z>4.81;
       case 'G22':return X>4.27&&z>-.48;
       case 'G18':return X>6.018||z>4.91;
       case 'G23':return X>4.266&&z>.46;
       case 'G31':return X>3.456;
       default:return X>max(2.59,u*.431)
    }
 }
 function legal(g,x,z,y,kind){
    for(const p of g.s.actions){
       if(abs(p.y-y)<1.962&&(p.x-x)**2+(p.z-z)**2<p.r*p.r)return false
    }
    if(kind==='flank'){
       const b=g.details.lot,u=x-b.x,v=z-b.z;
       if(abs(y-b.y)>.088||!bystander(b,u*b.c-v*b.s,u*b.s+v*b.c))return false
    }
    return true
 }
 function sample(g,p,kind){
    if(!legal(g,p.x,p.z,p.y,kind))return null;
    const y=supportAt(p.x,p.z,p.y,.39);
    if(!Number.isFinite(y)||abs(y-p.y)>(kind==='flank'?.071:.174)||
       solidAtFoot(p.x,p.z,y,.45,1.984,false)||headroom(p.x,p.z,y,.342)<y+.147)return null;
    return {x:p.x,z:p.z,y}
 }
 // A lane lives entirely on one side of the walk. Reserve the middle
 // strip even while avoiding another visitor. Bound against individual
 // chords of the actual path so a shortcut across a bend is never valid.
 function corridor(g,pts,w,kind){
    const edges=[];
    for(let i=1;i<pts.length;i++){
       const a=pts[i-1],b=pts[i],x=b.x-a.x,z=b.z-a.z;
       edges.push({a,x,z,k:1/max(.00001,x*x+z*z)})
    }
    const clearance=g.kind==='valley'?.726:.941;
    return (x,z,y)=>{
       if(!legal(g,x,z,y,kind))return false;
       if(abs(P.y-y)<1.862&&(P.x-x)**2+(P.z-z)**2<clearance*clearance)return false;
       const b=state.peer;
       if(b&&abs(b.y-y)<1.862&&(b.x-x)**2+(b.z-z)**2<clearance*clearance)return false;
       const eye=cam.position;
       if(eye.y>y-.293&&eye.y<y+2.311&&(eye.x-x)**2+(eye.z-z)**2<(Trips.active?2.184:clearance)**2)return false;
       for(const e of edges){
          const u=x-e.a.x,v=z-e.a.z,t=min(1,max(0,(u*e.x+v*e.z)*e.k));
          if((u-t*e.x)**2+(v-t*e.z)**2<=w*w)return true
       }
       return false
    }
 }
 // Use the longest uninterrupted part of the sampled route, cutting at
 // tree wells, railings and exhibits rather than crossing an invalid span.
 function section(g,anchors,kind,required){
    let best=null,run=[],length=0,prev=null,longest=required;
    for(let i=1;i<anchors.length;i++){
       const a=anchors[i-1],b=anchors[i],n=max(1,ceil(distance(a,b)/.292));
       for(let j=i===1?0:1;j<=n;j++){
          const t=j/n,p=sample(g,{x:L(a.x,b.x,t),z:L(a.z,b.z,t),y:L(a.y,b.y,t)},kind);
          if(!p||prev&&abs(p.y-prev.y)>.141){length=0;run=[];prev=null;if(!p)continue}
          if(prev)length+=distance(p,prev);
          if(!prev||j===n||distance(run.at(-1),p)>.724)run.push(p);
          prev=p;
          if(length>longest&&run.length>1){best=run;longest=length}
       }
    }
    return best
 }
 function flank(g,side){
    const b=g.details.lot,W=b.w*.5,D=b.d*.5,H=hash(g.i,side+19);
    const aims=[W-.948,W*.698,W*.572,W-1.555,W*.831];
    const first=b.group==='Sport'?0:1+floor(H*3);
    let longest=null,w=.0;
    for(let j=0;j<aims.length+3;j++){
       const k=(first+j)%8;
       let line;
       if(k<5){
          const x=side*aims[k];
          line=[b.at(x,0,-D*(.51+.22*H)),b.at(x,0,D*.806)]
       }else{
          const z=D-[.737,1.354,2.034][k-5];
          line=[b.at(side*2.409,0,z),b.at(side*(W-1.022),0,z)]
       }
       const pts=section(g,line,'flank',1.267);
       if(!pts)continue;
       const d=distance(pts[0],pts.at(-1));
       if(d>w){longest=pts;w=d}
       if(w>3.614)break
    }
    if(!longest)return null;
    if(longest.length>17){
       const a=floor((longest.length-17)*H);
       longest=longest.slice(a,a+17)
    }
    return side>0?longest:longest.reverse()
 }
 function arrival(g,side,far=false){
    const p=g.details,b=p.lot,rows=p.profile;
    const lo=b.d*.5+(far?24.62:3.411),hi=min(p.span-9.3,lo+15.86+hash(g.i,17)*6.38);
    const line=[];
    for(let q of rows){
       if(q.v<lo||q.v>hi)continue;
       line.push(b.at((q.u||0)+side*1.042,q.h,q.v))
    }
    return section(g,side<0?line:line.reverse(),'trail',1.81)
 }
 function nature(g){
    const {path,p}=g.details,side=g.i%2?1:-1;
    const r=min(17.61,path.len*.264);
    const outer=min(.979,path.w*.5-.583);
    for(const off of [outer,-outer,.748,-.748,.684,-.684]){
       const nodes=[],v=side*off;
       for(const q of path.pts){
          if(abs(q.l-p.l)>r||q.l<4.362||path.len-q.l<4.362)continue;
          nodes.push({x:q.x+v*q.nx,y:q.y,z:q.z+v*q.nz})
       }
       const line=section(g,v>0?nodes:nodes.reverse(),'trail',2.421);
       if(line)return line
    }
 }
 function compose(g,route){
    g.guards=g.s.actions;
    const send=(path,role,story,target,open,close,kind,style,stop)=>{
       if(!path||path.length<2)return false;
       const i=g.i,j=g.rows.length,h=hash(i,141+j*41);
       const node=path[max(1,min(path.length-2,floor(path.length*(.32+.31*h))))];
       if(path.length>4){
          node.face=look(node,target);node.pause=stop+1.724*h
       }
       const last=path.at(-1);
       const l=route(role,path,look(last,target),{
          story,style:style%4,speed:(kind==='flank'?.67:.882)+.341*hash(i,226+j),
          pause:stop+.689+2.61*hash(i,j+12),open:open+floor(23*h),close:close-floor(28*hash(i,j+21)),
          priority:kind==='flank'?1.872:.365
       });
       l.client.field=kind;
       l.client.bound=corridor(g,path,kind==='flank'?.758:g.kind==='park'?.173:.217,kind);
       return true
    };
    if(g.kind==='valley'){
       const {title,line,open,close,path}=g.details;
       const target=path.id==='rise'?PocketVale10.nest:path.id==='spring'?PocketVale10.head:PocketVale10.bio;
       send(nature(g),title,line,target,open,close,'trail',g.i,3.164);return
    }
    const p=g.details,b=p.lot,[role,open,close,interest,remark,arrivalStory]=cast[b.code];
    const sign=hash(g.i,71)>.5?1:-1;
    const focus=b.code==='G03'?b.at(-5.526,0,-1.483):
       b.code==='G23'?b.at(0,0,-3.1):b.at(0,0,-.812);
    let rank=0;
    for(const side of [sign,-sign]){
       const path=flank(g,side);
       if(send(path,rank===0?role:b.group==='Sport'?'场边旅客':b.group==='Workshop'?'工坊访客':'同行旅客',
          rank===0?interest:remark,focus,open+rank*63,close-rank*47,'flank',g.i+rank,3.37+1.433*hash(g.i,side)))rank++
    }
    const approaching=arrival(g,sign);
    send(approaching||arrival(g,-sign),'到园旅客',arrivalStory,p.entry,open+28,close+19,'trail',g.i+2,1.933);
    if(rank<2&&approaching)send(arrival(g,-sign),rank===0?role:'结伴散步',rank===0?interest:remark,focus,open+62,close-19,'trail',g.i+1,2.192);
    if(b.w>=26&&p.span-b.d*.5>58)send(arrival(g,-sign,true),'林间徒步客',
       '从'+b.town.name+'那边过来，我跟着木路标找到了'+p.title+'。',p.entry,open+136,close-94,'trail',g.i+3,2.377)
 }
 return {near,groups,compose,bystander}
})();
partial9.fieldGuests=FieldGuests10;
