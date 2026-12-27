// Walks on the Pearl embankments and the western terraces of Jade.
// Visitors are ordinary Clients10 entries: same rig pool, depth culling,
// inter-player avoidance, conversation, clothing and shadow budget.
const ShoreLife10=(()=>{
 'use strict';
 const {abs,min,max,ceil,floor,hypot,sin,cos,atan2,PI}=Math;
 const {lerp:L,hash}=R8;
 const pages=new Map(),groups=[],places=ShoreVenues10.places;
 const index=(x,z)=>floor(x/64)*1024+floor(z/64);
 const point=(a,b,t)=>({x:L(a.x,b.x,t),y:L(a.y,b.y,t),z:L(a.z,b.z,t)});
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const angle=(a,b)=>atan2(b.x-a.x,b.z-a.z);
 let ready=false;
 function add(id,kind,p,details){
   const i=groups.length+7600;
   const g={s:{id,type:'shore',entry:p,a:0,y:p.y,actions:[]},mode:'shore',kind,x:p.x,y:p.y,z:p.z,i,rows:null,details};
   groups.push(g);
   // One lookup per update, including while the camera is looking along
   // the river. No global scan or scene node per resident.
   for(let u=floor((p.x-108)/64);u<=floor((p.x+108)/64);u++){
      for(let v=floor((p.z-108)/64);v<=floor((p.z+108)/64);v++){
        const k=u*1024+v;
        if(!pages.has(k))pages.set(k,[]);
        pages.get(k).push(g)
      }
   }
 }
 const hints={
   pearlNorthArch:'我刚从北岸走过来。站在汀月桥的挑台上，能望见澜心洲的鲸翼屋顶。',
   pearlSouthArch:'过流云桥就是澜心洲。晚些时候，我去东边的潮生剧场看演出。',
   pearlWestArch:'我想去西边放风筝。走过风筝桥就能在小岛上试一试。',
   pearlAquarium10:'从海洋馆的隧道穿过去能看到海龟。日落时我想上楼，在鲸翼花园拍张照。',
   pearlStage10:'我在等潮生剧场开场。沿东边的坡道走，就能到剧场门口。',
   pearlSpring10:'我想再看一遍水庭的喷泉。从环岛步道拐进花园就是。',
   pearlKite10:'我刚从风筝岛的草地回来，风向一变就得跟着调整手里的线。',
   pearlNorthBank10:'我买了面包在北岸散步。堤上有一整排商店，沿坡道就能上去。',
   pearlSouthBank10:'南岸这段看江很舒服。顺着堤边的石阶往上走，有咖啡和小吃。'
 };
 // Short first-person stories point at real exhibits and shops. Index
 // by stable lot ID, not array position or the current language of a sign.
 const visits={
   sqA:['上三十二楼走过跨塔弧桥，试试镜片引光'],
   sqB:['去江景套房看看','在水疗馆停留一会儿','去宴会厅看看今天的布置'],
   sqC:['去水边练一组划桨','试试攀岩','动手做个船模','看看风洞里的气流'],
   jwA:['到五楼吹风看湖','去花廊调一池花汤','去屋顶的青瓷池泡汤','躲到竹屏后面，静静地坐一阵','看看雪松木旁的铜炉','上六楼等山脊的落日','到露天泡池旁等星星'],
   jwB:['去三层露台喝茶','试试给花皂压纹','喝一杯自己冲的咖啡','看看木织机和楼上的晒布架','给莓果点心做装饰','亲手点亮一盏绢灯'],
   jwC:['找找长卷里那座山','给陶盘压三道花纹','坐下来写一封信','顺着木梯去画家的露台','挑一支镜头，拍一张湖景','用山的颜色织块挂毯','等天井里那对光翼重合'],
   jwD:['给兰棚里的花补水','挑一束花带回去','尝尝自己烤的山野午餐','到石屏后面的汤池歇一会儿','找个靠水的位子喝茶','看看温室的日晷'],
   jwE:['上楼用望远镜看白鹭','试试把帆船模型稳稳开回港','坐炉边烤湖鱼','在柠檬树下挑一道甜点','给自己调一杯三色饮料','看看能不能把小艇引进港'],
   jwP:['在水院里拼一扇花窗'],
   pbA:['看看自己能不能掐准面包出炉的火候','给书压一个藏书印','亲手拉一个陶坯','配一束白兰','看织锦的梭子来回穿','跟着试一回焙茶'],
   pbB:['去十一楼的月牙茶庭坐坐','上天台试试水面追焦','去屋顶投几个篮','给空中餐园的宴席配菜','到二十二楼看看星轨','看二十二楼的光环露台'],
   pbC:['套印一幅江心岛','动手裁一条裙摆','去指挥一段无声灯光','看看能不能把桥梁对准','再练练镜头光圈怎么调','拿观景镜找找对岸的朋友'],
   pbD:['瞧瞧冰台上今天有什么鱼','买点面包和果酱','补些做饭的米和油','挑件骑行装备','试试手冲，配一块点心','给家里人挑点海味'],
   pbE:['给房间添一束花','找件适合在江边穿的衣服','带一盒茶点回去','挑一种浴室香氛','去江边吃晚餐','给这趟旅行找一件纪念品'],
   pbP:['到穹顶下等卫星交会','在控台试试剧场的三幕灯光','翻翻窗边的手绘航海日志']
 };
 function paths(){
   const park=PearlParks10;
   const walk=(path,id,mode,groupSize=42)=>{
     const rows=path.points;
     let start=0,length=0,j=0;
     for(let i=1;i<rows.length;i++){
       length+=gap(rows[i-1],rows[i]);
       if(length<groupSize&&i!==rows.length-1)continue;
       if(length>8){
         const pts=rows.slice(start,i+1);
         add(id,mode,pts[floor(pts.length/2)],{pts,path,j:j++})
       }
       start=i;length=0
     }
   };
   for(const b of park.bridges)walk(b,b.id,'bridge',46);
   for(let [id,row] of Object.entries(park.lines)){
     const dest=id.startsWith('wind')?'pearlKite10':id==='springWalk'||id==='northGarden'?'pearlSpring10':
       /stage|eastAxis|eastReturn|pierWalk|southGarden|tideGallery/i.test(id)?'pearlStage10':'pearlAquarium10';
     walk(row,dest,id==='stageRamp'?'audience':'garden',id==='islandRing'?49:35)
   }
 }
 function init(){
   if(ready)return groups;
   ready=true;
   function addShop(s){
      const b=s.lot,bank=b.estuary?EstuaryTown10.bank:b.bank?PearlBanks10.banks.find(u=>u.e===b.e):null;
      const p=point(s.entry,b.axis||b.kerb,.73);
      add(s.id,bank?'market':'slope',p,{site:s,b,bank})
   }
   for(const s of places)if(!s.aquarium&&!s.lot.estuary)addShop(s);
   // Only use the two stone strips bordering the cycleway, not its
   // differently coloured central surface or a lower-level water crossing.
   for(const bank of PearlBanks10.banks){
     const a=bank.rows[0].x,b=bank.rows.at(-1).x;
     const n=ceil((b-a)/46),span=(b-a)/n;
     for(let i=0;i<n;i++){
       const x=a+(i+.5)*span;
       add(bank.e<0?'pearlNorthBank10':'pearlSouthBank10','river',bank.center(x,false),{bank,x,span,i})
     }
   }
   paths();
   for(let p of JadeWest10.paths){
     if(p.length<54)continue;
     let from=1;
     for(let j=2;j<p.pts.length;j++){
       if(p.pts[j].l-p.pts[from].l<41&&j<p.pts.length-1)continue;
       const pts=p.pts.slice(from,j+1),centre=pts[floor(pts.length/2)];
       if(pts.length>3){
         let site=places.filter(a=>a.id.startsWith('jw')).reduce((a,b)=>gap(a.entry,centre)<gap(b.entry,centre)?a:b);
         add(site.id,'hill',centre,{path:p,pts,j,site})
       }
       from=j
     }
   }
   // Keep the original gardens' seeds stable when a new street opens.
   for(const s of places)if(s.lot.estuary)addShop(s);
   // Actions and arrivals are registered before the first frame. Reserve
   // a second arrival point too, since either side may be occupied.
   const targets=[];
   for(const a of acts)if(a.x>3550&&a.z< -580&&Number.isFinite(a.y))targets.push({x:a.x,y:a.y,z:a.z,r:1.249});
   for(const a of Object.values(entries))if(a?.length>=4&&a[0]>3550&&a[1]< -580){
      const [x,z,y,yaw]=a;
      targets.push({x,y,z,r:1.373});
      targets.push({x:x+1.32*cos(yaw),y,z:z+1.32*sin(yaw),r:1.024});
   }
   for(let p of targets){
      const cell=pages.get(index(p.x,p.z));if(!cell)continue;
      for(let g of cell)if(abs(g.x-p.x)<36&&abs(g.z-p.z)<36&&abs(g.y-p.y)<9)g.s.actions.push(p)
   }
   return groups
 }
 function near(p){
   if(!state.started||state.travel==='wing')return null;
   if(!(p.x>3550&&p.x<5830&&p.z> -1525&&p.z< -581||p.x>4630&&p.x<5633&&p.z> -3661&&p.z< -2499))return null;
   if(!ready)init();
   return pages.get(index(p.x,p.z))||null
 }
 // Clearance is tested once against the final collision index. The visible
 // strip remains a hard bound for avoidance, not just for the centreline.
 function clear(g,x,z,y){
   for(let a of g.guards){
     if(abs(a.y-y)>1.524)continue;
     if((x-a.x)**2+(z-a.z)**2<a.r*a.r)return false
   }
   return true
 }
 // The crosswalk is aligned with the road normal, not the shop frame.
 // Walk up to its bank side from upstream. Camera cuts start an arriving
 // pedestrian at the curb if a car already occupies the crossing.
 function crossingRoute(g,side){
    const {b,bank}=g.details,G=bank.footway(b.axis),A=b.entry;
    const start=G.x+side*(5.138+hash(g.i,271)*2.24);
    const pavement=[];
    for(let i=0;i<9;i++)pavement.push(bank.footway(bank.center(L(start,G.x,i/9),true)));
    let a=0,c=1;
    for(let k=0;k<15;k++){
       const t=(a+c)/2,p=point(G,A,t);
       if((p.z-bank.center(p.x,true).z)*bank.e<4.314)a=t;else c=t
    }
    const R=point(G,A,c);
    return {G,R,pavement:pavement.concat(G,R)}
 }
 function installCrossing(l,b,road){
    const {G,R}=road,axis=b.crossing,plan=l.client.plan;
    const at=(a,b)=>plan.segments.find(p=>p.a!==p.b&&gap(p.a,a)<.002&&gap(p.b,b)<gap(p.a,b));
    const there=at(G,R),back=at(R,G);
    if(!there||!back)return;
    const out=plan.segments.find(p=>p.t>there.t&&gap(p.a,R)<.002);
    const home=plan.segments.find(p=>p.t>back.t&&gap(p.a,G)<.002);
    const cars=BankTraffic10.loops.find(o=>o.crossings?.includes(axis))?.cars;
    if(!cars||!out||!home)return;
    const state=l.client;
    function occupied(){
       for(let car of cars){
          const dx=car.x-axis.x,dz=car.z-axis.z;
          if(abs(dx)>21||abs(dz)>17)continue;
          const s=dx*axis.tx+dz*axis.tz,dot=axis.tx*car.tx+axis.tz*car.tz;
          const nose=abs(dot)*car.spec.hl+abs(axis.tx*car.tz-axis.tz*car.tx)*car.spec.hw;
          // Wait for both lanes. A car that has stopped before the
          // stripes is yielding, so do not force it to wait forever.
          if(abs(s)-nose<.507+(s*dot<0?.767*car.vel:0))return true
       }
       return false
    }
    state.crosswalk=(p,t)=>{
       const raw=(t-state.delay+l.phase*plan.total)%plan.total;
       const k=raw<0?raw+plan.total:raw;
       const leg=k>=there.t&&k<out.t?there:k>=back.t&&k<home.t?back:null;
       state.waiting=false;state.inRoad=!!leg;
       if(!leg)return p;
       if((!state.recent||k-leg.t<.282)&&occupied()){
          state.delay+=k-leg.t;
          state.waiting=true;state.inRoad=false;
          const a=leg.a;
          return {x:a.x,y:a.y,z:a.z,yaw:leg.yaw+.488,speed:0}
       }
       return p
    }
 }
 function legal(g,x,z,cross=false){
    if(g.kind==='market'){
       const {b,bank}=g.details;
       for(let r of bank.drives||[]){
          if(x<r.start-8||x>r.end+8)continue;
          const v=(z-bank.center(x,true).z)*bank.e;
          if(v< -bank.UW+.419)return false;
          if(v> -2.95){
             const t=b.crossing;
             if(!cross||!t)return false;
             if(v<4.159&&abs((x-t.x)*t.tx+(z-t.z)*t.tz)>.779)return false
          }
       }
    }else if(g.kind==='slope'){
       const {b}=g.details,u=(x-b.x)*b.c-(z-b.z)*b.s,v=(z-b.z)*b.c+(x-b.x)*b.s;
       if(v>b.front+(b.group==='E'?1.836:2.442)||v<b.d*.5-3.672)return false;
       if(v<b.front+.237&&abs(u)>2.388)return false
    }else if(g.kind==='river'){
       const {bank}=g.details,p=bank.center(x,false);
       const d=abs(z-p.z);
       if(d<2.47||d>bank.LW-.482)return false
    }
    return true
 }
 function prepare(g,points,cross=false){
   let out=[],last;
   for(let i=0;i<points.length;i++){
      const a=points[max(0,i-1)],b=points[i],n=i?max(1,ceil(gap(a,b)/.313)):1;
      for(let j=1;j<=n;j++){
         const t=j/n,p=point(a,b,t);
         if(!legal(g,p.x,p.z,cross)||!clear(g,p.x,p.z,p.y))return null;
         const h=supportAt(p.x,p.z,p.y,.391);
         if(!Number.isFinite(h)||abs(h-p.y)>.412||h<.717||last&&abs(last.y-h)>.196)return null;
         // A moving car changes the crossing time, never the itinerary.
         const busy=solidAtFoot(p.x,p.z,h,.409,1.894,false);
         if(busy&&!(cross&&busy==='bus'&&partial9.traffic?.contact(p.x,p.z,h,.409,1.894)))return null;
         p.y=h;last=p;
         if(j===n||!(j%4))out.push(p)
      }
   }
   return out
 }
 function corridor(g,points,width,cross){
   const steps=[];
   for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],x=b.x-a.x,z=b.z-a.z;
      steps.push({a,x,z,inv:1/max(.00001,x*x+z*z)})
   }
   return (x,z,y)=>{
      if(!legal(g,x,z,cross)||!clear(g,x,z,y))return false;
      for(let p of steps){
         const dx=x-p.a.x,dz=z-p.a.z;
         if(abs(dx)>width+1.727||abs(dz)>width+1.727)continue;
         const t=min(1,max(0,(dx*p.x+dz*p.z)*p.inv));
         if((dx-t*p.x)**2+(dz-t*p.z)**2<=width*width)return true
      }
      return false
   }
 }
 function compose(g,route){
   g.guards=g.s.actions;
   const {details:d,i,kind}=g,H=hash(i,92),side=hash(i,62)>.5?1:-1;
   function send(title,pts,face,settings={},width=.84){
     if(!pts||pts.length<2)return false;
     const lane=route(title,pts,face,{story:hints[g.s.id],...settings});
     // An arrival wave passes over several minutes, never at a single
     // frame on the hour. Travellers walking together share the shift.
     const agent=hash(i,settings.phase===undefined?g.rows.length+75:123);
     lane.client.open+=Math.round(31*agent-13);
     lane.client.close+=Math.round(31*hash(i,464)-17);
     lane.client.bound=corridor(g,pts,width,!!settings.crosswalk);
     if(settings.crosswalk)installCrossing(lane,d.b,settings.crosswalk);
     return true
   }
   if(kind==='market'||kind==='slope'){
      const {site:s,b,bank}=d,entrance=s.entry,depth=b.d*.5;
      const name=s.title,reason=visits[s.id.slice(0,3)]?.[Number(s.id.slice(3))-1]||'到里面走走';
      const text=['我们约在'+name+'碰头。我想'+reason+'。','你也来'+name+'？我打算'+reason+'。','我特地绕到'+name+'，想'+reason+'。'][i%3];
      const crossing=b.crossing?crossingRoute(g,side):null;
      const align=bank?(crossing?.G||b.axis):b.kerb;
      const way=(t,offset)=>{
         if(bank){
            const p=bank.center(t,true),q=bank.footway(p);
            if(q===p)q.z+=bank.e*offset;
            return q
         }
         const p=b.at(t,0,b.front+offset);p.y=dGrade(p);return p
      };
      const dr=bank?null:JadeWest10.entrances.find(a=>a.b===b);
      const dGrade=p=>dr?dr.yAt(p.x,p.z):b.y;
      const aim=bank?align.x:0;
      // Keep both travellers on one continuous footpath near the door,
      // stopping for a look at the window before walking to the next shop.
      let market=false;
      for(let offset of bank?[.826,-.791,1.826,-1.826]:[1.393,1.041,1.786]){
        if(market)break;
        for(let len of [13.183+3.669*hash(i,541),11.183,7.414,4.791]){
          const pts=[];
          for(let j=-6;j<=6;j++){
            const x=crossing?aim-side*(3.62+len*(6-j)/12):aim+side*len*j/6;
            pts.push(way(x,offset))
          }
          const nodes=prepare(g,pts);if(!nodes)continue;
          const look=crossing?nodes[floor(nodes.length*.812)]:nodes.reduce((u,v)=>gap(v,align)<gap(u,align)?v:u);
          look.face=angle(look,entrance);look.pause=2.076+2.689*H;
          market=send('沿街逛店',nodes,angle(nodes.at(-1),entrance),{open:404,close:1338,speed:.893+.459*H,
            story:['过了'+name+'，我还想沿着这条街再走走。','那边就是'+name+'。我在等朋友一起逛。','我喜欢这段路。走累了，就到'+name+'那边歇一歇。','刚从'+name+'过来，现在想去水边吹吹风。'][i%4]},bank?1.131:.927);
          if(market)break
        }
      }
      // The building axis is never a through shortcut. Enter on the side
      // away from the second player's warp offset and stop before the desk.
      let entry=false;
      const goal=s.actions.find(p=>abs(p.y-s.y)<.73&&gap(p,entrance)>4.8);
      for(let u of [-1.52-.153*H,-1.521,-1.685,-1.434,-1.77]){
         if(entry)break;
         const target=b.at(u,0,depth),gate=way(bank?target.x:u,bank?.91:1.086);
         for(let end of [-1.916-H*1.027,-2.84,-1.426,1.916,2.424]){
            // A shopper drifts to one side *after* clearing the jamb.
            const stop=b.at(u,0,depth+end),line=crossing?crossing.pavement.concat(b.at(u,0,depth+1.329),stop):
              [gate,b.at(u,0,depth+2.583),stop];
            let nodes;
            if(end<0&&goal){
              const focus=(goal.x-b.x)*b.c-(goal.z-b.z)*b.s;
              const elbow=b.at(u+min(.859,max(-1.113,focus-u))*H,0,depth+end-.41);
              nodes=prepare(g,line.concat(elbow),!!crossing)
            }
            nodes??=prepare(g,line,!!crossing);
            if(!nodes)continue;
            const stand=nodes[0],close=nodes.at(-1);if(gap(stand,close)<2.15)continue;
            entry=send(end<0?'进店看看':'橱窗前等候',nodes,goal?angle(close,goal):s.a+PI+.421*side,{
               open:555,close:1261,pause:4.968+H*3.84,story:text,style:i%4,crosswalk:crossing},crossing?.779:.536);
            if(entry)break
         }
      }
      return
   }
   if(kind==='river'){
      const {bank,x,span}=d;
      for(let k of [-1,1]){
         let built=false;
         for(let offset of [3.827,3.31,4.419,4.781]){
           for(let W of [.447,.369,.24]){
             const pts=[];
             for(let j=-10;j<=10;j++){
               const p=bank.center(x+k*span*W*j/10,false);p.z+=bank.e*k*offset;pts.push(p)
             }
             const line=prepare(g,pts);if(!line)continue;
             const invite=k<0&&d.i%4===(bank.e>0?3:0);
             // Offset the companion in Z in the deck's own frame. The two
             // walks have identical plan distance and timing, even on bends.
             const pair=invite?prepare(g,pts.map(p=>({...p,z:p.z-bank.e*1.253}))):null;
             const title=pair?'结伴看江':k<0?'看船':'江畔散步',face=bank.e<0?0:PI;
             const opt={open:k<0?396:331,close:k<0?1346:1204,speed:k<0?.92+H*.215:1.082+H*.397,pause:4.78+H*3.13};
             if(pair)opt.phase=hash(i,703);
             built=send(title,line,face,opt,.963);
             if(pair)send(title,pair,face,{...opt,story:'我们在等下一艘船。站在石堤上，看船从桥下慢慢开过来。'},.867);
             if(built)break
           }
           if(built)break
         }
      }
      return
   }
   const {pts,path,site}=d;
   const bridge=kind==='bridge',hill=kind==='hill',show=kind==='audience';
   const west=path.id==='pearlWestArch',offsets=bridge?(west?[-1.17,-2.681]:[-1.338,-3.511]):
     show?[-1.179,1.452]:hill?[side*.778]:[-.746,.804];
   for(let index=0;index<offsets.length;index++){
      if(index&&kind==='garden'&&H>.582)break;
      let built=false;
      const base=offsets[index];
      for(let off of [base,base*.842,base*1.178,base*.567,base*.237]){
         if(built)break;
         const points=pts.map(p=>({x:p.x+off*(hill?p.dz:p.nx),z:p.z+off*(hill?-p.dx:p.nz),y:p.y}));
         for(let clip of [0,1,2,3]){
            if(points.length<4+2*clip)continue;
            const part=points.slice(clip,points.length-clip);
            const path=prepare(g,index===0?part:part.reverse());if(!path)continue;
            const q=path[floor(path.length*(.34+.364*hash(i,index+191)))];
            if(!hill&&path.length>=10){
               q.pause=show?4.371:2.289+H*4.31;
               q.face=show?angle(q,PearlParks10.stage.entry):bridge?atan2(pts[1].nx,pts[1].nz)+PI:angle(q,PearlParks10.anchors.southDoor)
            }
            const title=show?'候场观众':bridge?index?'过桥看江':'临江散步':hill?'湖畔漫步':index?'游园':'沿园赏花';
            const opt={open:show?(index?554:935):index?513:356,close:show?1367:index?1235:1342,
              pause:show?7.245:3.382+3.027*H,speed:.904+.364*hash(i,index+71)};
            if(hill)opt.story='从湖边回去，我想顺路看看'+site.title+'。';
            const final=path.at(-1),face=show?angle(final,PearlParks10.stage.entry):angle(final,path.at(-2))+.766;
            built=send(title,path,face,opt,bridge?min(1.143,abs(off)+.093):hill?.943:min(1.136,d.path.width*.5-abs(off)-.438));break
         }
      }
   }
 }
 return {near,compose,init,get groups(){return init()}}
})();
