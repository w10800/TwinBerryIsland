
// Guests of the Central Port and the two hotels. Positions use the same
// local frames and finished floor levels as Resort9. Four body rigs are
// shared by all venues; service clerks remain under the venue's control.
const Guests9=(()=>{
 'use strict';
 const {group,model,action,lerp:L,smooth:S,hash}=R8;
 const root=group('双莓岛 · 游客与住客',scene);
 const zones=[],routes=[],pool=[];
 const square=x=>x*x;
 const metric=(x,z,u,v)=>square(x-u)+square(z-v);
 const names=['南星','清禾','阿澈','小满'];
 const cast=['guide','host','ranger','coach'];
 const maxGuests=4,body=.298;
 const sites=new Map(Resort9.sites.map(v=>[v.id,v]));
 const limits={
   port:[3,4,3,2,1],
   grocery:[3,4,3,2,0],
   clinic:[2,3,2,1,1],
   ward:[1,2,1,1,0],
   shops:[1,4,4,2,0],
   lounge:[2,3,3,2,0],
   lobby:[2,4,3,2,1],
   baths:[1,2,3,2,0],
   sky:[1,2,3,3,0]
 };
 // Each lane is clear of the destination marker, counter, lift threshold,
 // door swing and the centre of the accessible aisle. At the end of a lane
 // the traveller turns towards a window, display case or directory.
 function venue(id,x,z,y,profile,entries){
   const v={id,x,z,y,hours:limits[profile],paths:[]};
   zones.push(v);
   for(const [rank,entry] of entries.entries()){
     const [item,target,points,look=0,sit=0]=entry;
     const p=points.map(([u,w])=>({x:x+u,z:z+w}));
     const i=routes.length;
     const lane={
       v,i,rank,item,target,p,look,sit,seed:hash(i+13,47),
       shift:Math.round(hash(i,4)*18-9),
       speed:.889+.415*hash(i,12),side:hash(i,29)<.5?-1:1,
       checked:false,valid:true
     };
     v.paths.push(lane);routes.push(lane)
   }
 }
 venue('port',-51,-318,1.9,'port',[
   ['guide','shuttle',[[-8.69,6.79],[-8.13,3.82],[-7.33,.78],[-7.55,-3.38]],-.91],
   ['case','luggage',[[7.893,7.324],[7.757,3.26],[7.119,.426],[6.837,-3.171]],1.013],
   ['book','visitor',[[-4.698,5.369]],PI*.5,.501],
   ['tote','post',[[17.489,6.083],[17.146,2.965],[16.327,.172],[16.602,-3.432]],1.16]
 ]);
 venue('market',68,-452,1.9,'grocery',[
   ['basket','bakery',[[-15.697,11.377],[-12.306,9.286],[-8.791,8.783]],PI],
   ['tote','market',[[13.924,-5.121],[9.717,-5.213],[4.143,-5.12],[4.021,-1.997]],PI*.51],
   ['basket','market',[[8.935,8.679],[12.311,9.288],[15.753,11.196]],-PI*.73],
   ['read','bakery',[[-5.02,-10.41],[-10.217,-11.788],[-15.053,-11.192]],PI]
 ]);
 venue('bakery',95,-452,1.9,'lounge',[
   ['cup','market',[[6.181,6.679]],-PI*.5,.49],
   ['read','bakery',[[-4.571,.152],[-4.347,2.986],[-2.96,4.587]],PI],
   ['tote','market',[[3.371,9.837],[5.971,9.119]],-1.093]
 ]);
 venue('bank',-101,-318,1.9,'ward',[
   ['read','bank',[[4.741,2.891],[5.271,.528],[6.142,-.632]],1.345],
   ['book','visitor',[[-8.436,5.762]],PI*.5,.501]
 ]);
 venue('hospital',-74,-452,1.9,'clinic',[
   ['read','pharmacy',[[-4.862,1.901],[-4.751,5.387],[-4.737,8.934]],1.727],
   ['book','hospital',[[8.041,7.657]],PI*.5,.5],
   ['tote','hospital',[[12.54,9.316],[13.716,5.166],[13.737,.361],[11.421,-3.78]],-PI*.51]
 ]);
 venue('pharmacy',-48,-452,1.9,'ward',[
   ['read','hospital',[[-3.731,-2.643],[-3.941,.421],[-2.41,3.012],[-2.61,6.537]],-1.321],
   ['guide','pharmacy',[[2.596,6.91],[2.738,3.597],[3.965,1.019]],.377]
 ]);
 for(let y of [8.234,13.144])venue('ward',-74,-452,y,'ward',[
   ['book','hospital',[[-11.082,7.498]],PI,.5],
   ['read','pharmacy',[[5.423,3.791],[1.076,3.718],[-5.924,3.611]],PI*.43]
 ]);
 venue('mall',75,-318,1.9,'shops',[
   ['tote','cafe',[[5.231,9.423],[8.146,11.516],[11.421,12.361],[16.391,12.372]],.426],
   ['guide','mall',[[-4.509,8.616],[-4.201,5.285],[-4.043,2.471]],-1.716],
   ['read','cafe',[[16.571,6.181],[16.952,1.482],[17.262,-1.565]],.234],
   ['tote','mall',[[-16.48,-1.913],[-16.371,4.41],[-16.234,9.123],[-17.367,12.276]],-1.811]
 ]);
 venue('cafe',75,-318,8.3,'lounge',[
   ['cup','cafe',[[-25.818,5.527]],-PI*.5,.49],
   ['tote','mall',[[-22.239,9.651],[-22.437,5.788],[-22.548,.583]],-1.46],
   ['read','rooftop',[[-16.376,2.491],[-16.481,6.038],[-16.564,10.862]],1.021]
 ]);
 for(let y of [8.3,14.7])venue('gallery',75,-318,y,'ward',[
   ['guide','mall',[[21.864,.326],[25.334,-1.243],[28.69,.437]],.831],
   ['tote','cafe',[[19.762,17.367],[23.469,17.271],[28.321,17.044]],2.84]
 ]);
 venue('terrace',75,-318,21.323,'baths',[
   ['cup','cafe',[[-10.734,13.238],[-6.159,14.339],[-2.066,15.22]],0],
   ['guide','mall',[[13.272,-5.837],[14.811,.226],[13.824,6.717]],-1.424],
   ['read','mall',[[14.428,16.554],[19.759,17.137],[23.323,17.254]],1.285]
 ]);
 for(let [id,x,z] of [['tide',355,-578],['palm',-255,-308]]){
   const high=id==='tide';
   venue(id,x,z,1.9,'lobby',[
     ['case',id,[[-3.394,8.246],[-3.225,5.284],[-3.634,3.011]],1.843],
     ['guide',high?'rooftop':'spa',[[3.337,3.538],[3.359,5.944],[3.165,8.197]],2.798],
     ['cup',high?'cafe':'spa',[[19.367,2.755]],-PI*.5,.49],
     ['tote','visitor',[[-12.782,9.576],[-12.977,4.986],[-12.836,.371],[-11.496,-2.692]],-1.726]
   ])
 }
 venue('tideSky',355,-578,37.9,'sky',[
   ['cup','rooftop',[[9.92,-2.726]],-PI*.5,.49],
   ['guide','tide',[[-5.174,-6.744],[-5.46,-2.954],[-5.143,.268]],1.366],
   ['read','rooftop',[[7.084,3.616],[9.243,4.182],[11.083,3.871]],.436]
 ]);
 venue('palmSpa',-255,-308,16.9,'baths',[
   ['read','spa',[[4.516,3.796],[5.247,6.811],[6.002,8.933]],.326],
   ['guide','palm',[[-6.251,8.389],[-4.337,6.312],[-4.025,3.751]],1.74],
   ['cup','spa',[[-8.786,-3.527],[-5.242,-4.191],[-5.973,-7.724]],-1.237]
 ]);
 for(let k of [-1,1])venue('reading',355+k*49.621,-578+(k>0?-9.469:-22.677),1.9,'ward',[
   ['book','tide',[[11.552,6.843]],-PI*.5,.499],
   ['read','rooftop',[[-4.28,-3.48],[-4.821,2.571],[-4.218,8.42]],-1.014]
 ]);


 // Portable objects share immutable, merged meshes. The origin is the
 // handhold, except for the wheeled case whose origin is on the floor.
 const patterns=new Map();
 function portable(item){
   if(patterns.has(item))return patterns.get(item).clone(true);
   const g=new T.Group(),m=model(g,false),both=[-1,1];
   const {plain,brushed:metal,wool,oak,luminous}=R8;
   const ivory=0xf4e7cb,tobacco=0x875437,sea=0x28655f,honey=0xcb9a52,
      ink=0x173633,steel=0xb7c2bc;
   g.name='随身物品 · '+item;
   if(item==='case'){
     m.panel(0,.337,0,.311,.543,.226,0x236568,plain,.051);
     m.panel(0,.337,.012,.322,.545,.023,ink,metal,.01);
     for(let k of both){
       for(let j=-2;j<=2;j++)m.panel(j*.049,.321,k*.109,.024,.392,.023,0x337672,plain,.011);
       m.panel(.082*k,.54,0,.023,.226,.032,ink,plain);
       m.pole([k*.086,.577,0],[k*.086,.927,0],.011,steel,metal,7);
       for(let j of both){
         m.pole([k*.117,.046,j*.074],[k*.117,.095,j*.074],.018,steel,metal,7);
         m.pole([k*.117-.017,.033,j*.074],[k*.117+.017,.033,j*.074],.032,ink,plain,9)
       }
     }
     m.panel(0,.929,0,.207,.029,.043,ink,plain,.014);
     m.panel(-.092,.461,-.134,.072,.104,.014,ivory,plain,.006,[0,0,-.13]);
     m.panel(-.091,.487,-.144,.068,.025,.009,honey,metal)
   }else if(item==='tote'){
     m.panel(0,-.306,0,.263,.318,.199,ivory,wool,.047);
     m.panel(0,-.413,0,.264,.103,.198,0xbd8154,wool,.036);
     for(let k of both){
       m.pipe([[-.097,-.174,k*.061],[-.056,-.027,k*.016],[0,0,k*.015],[.056,-.027,k*.016],[.097,-.174,k*.061]],.009,tobacco,oak,5,12);
       m.panel(k*.119,-.308,0,.033,.297,.011,tobacco,wool);
       m.hoop(0,-.258,k*.101,.048,.009,sea,wool,'z',17);
       m.panel(.071,-.227,k*.103,.016,.061,.009,sea,wool,0,[0,0,-.381])
     }
     m.panel(0,-.149,0,.211,.012,.147,0x51402b,plain)
   }else if(item==='basket'){
     m.panel(0,-.295,0,.297,.043,.386,tobacco,oak,.014);
     for(let k of both){
       for(let j=0;j<5;j++){
         let v=-.27+j*.033;
         m.panel(k*.139,v,0,.018,.022,.387,honey,oak);
         m.panel(0,v,.187*k,.293,.022,.018,honey,oak)
       }
       for(let j of both)m.panel(k*.14,-.217,.181*j,.027,.154,.026,sea,metal);
       m.pipe([[-.137,-.145,k*.079],[-.118,-.014,k*.017],[0,0,.009*k],[.118,-.014,k*.017],[.137,-.145,k*.079]],.008,sea,metal,5,12)
     }
     for(let i=0;i<4;i++){
       let k=i%2?1:-1,z=i>1?.083:-.083;
       m.bulb(k*.056,-.149,z,.066,.068,.061,[0xe29338,0xbb4931,0x69904d,0x729348][i],plain);
       m.bulb(k*.055+.019,-.083,z,.021,.009,.016,0x567c43,plain)
     }
     m.disc(.08,-.082,-.103,.041,.182,0x387462,plain,10);
     m.disc(.08,.026,-.103,.026,.037,ivory,plain,9)
   }else if(item==='cup'){
     m.disc(0,0,0,.047,.137,ivory,plain,16);
     m.disc(0,.001,0,.049,.061,sea,wool,16);
     m.disc(0,.072,0,.053,.014,0x483427,plain,16);
     m.disc(0,.082,0,.047,.011,0x483427,plain,16);
     m.panel(0,.088,-.036,.019,.004,.006,ink,plain);
     m.hoop(0,0,.048,.015,.003,honey,metal,'z',10)
   }else if(item==='read'){
     m.panel(0,0,0,.076,.147,.011,ink,metal,.005);
     m.panel(0,.001,-.007,.064,.129,.004,0x598181,plain);
     m.panel(0,.043,-.01,.053,.016,.004,0xe9d6b4,luminous);
     for(let k=0;k<4;k++)m.panel(-.004,-.045+k*.017,-.011,k%2?.042:.031,.004,.002,ivory,luminous);
     for(let k=0;k<2;k++)m.pole([-.022,.033+k*.024,.005],[-.022,.033+k*.024,.011],.009,0x151c23,metal,9)
   }else{
     const book=item==='book';
     for(let k of both){
       let a=book?-.215*k:-.119*k;
       const X=k*.083,Z=book?-.016:-.008;
       m.panel(X,0,Z,.167,.205,book?.022:.006,book?sea:0xb7d9cf,book?wool:plain,0,[0,a,0]);
       m.panel(X,0,Z-.013,.155,.193,.006,ivory,plain,0,[0,a,0]);
       for(let j=0;j<7;j++){
         let c=j===0?sea:book?0x948363:j%2?honey:0x5b8b7d;
         m.panel(X,.062-j*.022,Z-.018,.108-.017*(j%3),j===0?.014:.007,.006,c,plain,0,[0,a,0])
       }
       if(book)m.panel(X,-.027,Z+.015,.101,.061,.004,honey,plain,0,[0,a,0])
     }
   }
   m.end();patterns.set(item,g);return g.clone(true)
 }

 // The hand target solver is shared with the canoes and luge. Angles
 // are in actor-local coordinates (forward +Z); hand targets are in world.
 const temp=new V(),toe=new V();
 function paceFeet(s){
   const a=s.actor,b=a.bones,H=s.lane.sit,F=s.ankle;
   if(H){
     a.root.position.y=s.y+H+.101-.49*a.scale;
     for(let j of [7,13]){
       const leg=b[j],knee=b[j+1],foot=b[j+2];
       leg.rotation.z=(j===7?1:-1)*.091;
       const y=foot.getWorldPosition(temp).y;
       const adjust=clamp((y-s.y-F*a.scale)/.385,-.14,.22);
       leg.rotation.x+=adjust;knee.rotation.x-=adjust
     }
     return
   }
   // A pair of sole samples per shoe prevents the planted heel from
   // slipping through the stone in the low point of a walking stride.
   let low=Infinity;
   for(let j of [9,15]){
     const shoe=b[j];
     shoe.updateWorldMatrix(true,false);
     for(let z of [-.049,.167]){
       const h=toe.set(0,-F,z).applyMatrix4(shoe.matrixWorld).y;
       low=min(low,h)
     }
   }
   a.root.position.y+=clamp(s.y-low,-.02,.053)
 }
 function carry(s,t){
   const a=s.actor,o=s.prop,k=s.lane.side,hand=k===1?0:1,item=s.lane.item;
   const scale=a.scale,c=cos(s.yaw),d=sin(s.yaw),seat=s.lane.sit;
   const oscillate=sin(3.86*t+s.lane.seed*TAU)*min(s.velocity,1);
   const pose=(x,y,z,rx=0,ry=0,rz=0)=>{
     o.position.set(s.x+x*c+z*d,y,s.z+z*c-x*d);
     o.rotation.set(rx,s.yaw+ry,rz,'YXZ')
   };
   let lift=a.root.position.y+(seat?.568:1.001)*scale;
   if(item==='case'){
     pose(k*.425,s.y,-.253);
     a.rowWith(o,.009,hand,.929,0)
   }else if(item==='tote'||item==='basket'){
     pose(k*(item==='tote'?.437:.466),lift+.036*oscillate,-.047+.048*oscillate,-.092*oscillate,0,k*.043);
     a.rowWith(o,.011,hand,0,0)
   }else if(item==='cup'){
     const sip=s.sip;
     const x=scale*k*(.239-.226*sip),z=.348-.123*sip;
     const height=lift+(seat?.171:.217)*scale;
     const mouth=a.bones[3].localToWorld(temp.set(0,-.049,.131));
     pose(x,L(height,mouth.y-.066,sip),z,-.079-.581*sip,0,.026*k);
     a.rowWith(o,.046,hand,-.013,.005)
   }else if(item==='read'){
     const h=s.focus;
     pose(k*(.303-.154*h),lift+.048+.281*h,.174+.132*h,-.734+.453*h,k*.124,-k*.059);
     a.rowWith(o,.037,hand,-.036,.018)
   }else{
     const h=seat?1:s.focus;
     pose(k*.06, lift+(seat?.173:.088)+.124*h,.377-.053*h,-.854+.529*h,-k*.064);
     a.rowWith(o,.137,-1,-.031,.012)
   }
   if(s.skin?.morphTargetInfluences)s.skin.morphTargetInfluences[3]=item==='read'?.431:.743
 }


 // Occupancy is recomputed from the island clock. Staggering each lane's
 // open and close time lets a crowd change gradually through twilight.
 function phase(minutes){
   return minutes<326||minutes>=1381?4:minutes<457?0:minutes<993?1:minutes<1169?2:3
 }
 function open(p,minutes){return p.rank<p.v.hours[phase((minutes+p.shift+1440)%1440)]}
 function floorHeight(v,x,z){
   const y=surfaceAt(x,z,v.y);
   return abs(y-v.y)<.083?y:NaN
 }
 function clearance(p){
   return p.sit?.22:p.item==='case'||p.item==='basket'?.734:p.item==='tote'?.654:.424
 }
 function supported(p,x,z){
   const h=floorHeight(p.v,x,z);
   if(!Number.isFinite(h)||Resort9.roomHere(x,h,z))return false;
   const wall=solidAtFoot(x,z,h,clearance(p),1.965,false);
   if(p.sit?wall?.kind!=='seat':!!wall)return false;
   for(let a of sites.values()){
     if(abs(h-a.y)<1.812&&metric(x,z,a.x,a.z)<4.609)return false
   }
   return true
 }
 // Only checked once, on first approach. Fail closed if a remodel has
 // blocked a route. Furniture and passage collision never depend on LOD.
 function usable(p){
   if(p.checked)return p.valid;
   p.checked=true;
   if(p.sit)return p.valid=supported(p,p.p[0].x,p.p[0].z);
   for(let j=1;j<p.p.length;j++){
     const a=p.p[j-1],b=p.p[j],n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.264);
     for(let i=0;i<=n;i++){
       if(!supported(p,L(a.x,b.x,i/n),L(a.z,b.z,i/n)))return p.valid=false
     }
   }
   return true
 }
 function pathDistance(p,x,z){
   if(p.sit)return metric(x,z,p.p[0].x,p.p[0].z);
   let d=Infinity;
   for(let j=1;j<p.p.length;j++){
     const a=p.p[j-1],b=p.p[j],dx=b.x-a.x,dz=b.z-a.z;
     const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
     d=min(d,metric(x,z,a.x+dx*t,a.z+dz*t))
   }
   return d
 }
 function separated(self,x,y,z,first=false){
   const gap=first?2.317:.963;
   if(abs(P.y-y)<1.842&&metric(P.x,P.z,x,z)<gap*gap){
     if(first||metric(P.x,P.z,x,z)<=metric(P.x,P.z,self.x,self.z))return false
   }
   const guest=state.peer;
   if(guest&&abs(guest.y-y)<1.84&&metric(x,z,guest.x,guest.z)<square(first?1.982:.986))return false;
   for(let a of pool){
     if(a===self||!a.lane||abs(a.y-y)>1.84)continue;
     if(metric(a.x,a.z,x,z)<square(first?1.936:1.397))return false
   }
   return true
 }
 function contact(x,z,y,r=bodyRadius){
   for(let s of pool){
     if(!s.lane||y+bodyHeight<s.y+.018||y>s.y+s.height)continue;
     const d=metric(x,z,s.x,s.z);
     if(d<square(r+body)&&d<=metric(P.x,P.z,s.x,s.z)+.0000001)return true;
     if(s.carryRadius&&y<s.y+1.084){
       const a=s.prop.position,u=metric(x,z,a.x,a.z);
       if(u<square(r+s.carryRadius)&&u<=metric(P.x,P.z,a.x,a.z)+.0000001)return true
     }
   }
   return false
 }

 const hints={
   visitor:'先看看旅客中心背后的海岛导览图。寄存和邮局也在这一排柜台，带着行李来很方便。',
   shuttle:'我刚在旅客中心西侧看了接驳路线。站牌会标出本站，车上的前排能看一路海景。',
   luggage:'要先逛街的话，可以去旅客中心的行李柜台。那排青绿色柜子就在邮局旁边。',
   post:'我来投张旅行明信片。沿旅客中心这排柜台往东走，红色邮筒旁边就是邮局。',
   hospital:'接待台在门诊大堂正中间。需要去日间病房或康复层，电梯在大堂后方的右侧。',
   pharmacy:'海棠药房在门诊东侧，单独开了一扇门。我的随身用品就是在那里补齐的。',
   bank:'铜色圆厅是海湾银行。中央柜台可以办业务，两侧还有自助终端。',
   market:'我习惯先去鲜市挑食材。入口旁边有购物车，后排玻璃柜里是冷藏的东西。',
   bakery:'日出面包房紧贴着鲜市东侧。玻璃柜里能看到当天的甜点，窗边还有靠椅。',
   mall:'商场有三层。中庭的楼梯能上楼，礼宾台后面的电梯还能直达屋顶花园。',
   cafe:'咖啡馆在潮汐商场二层西侧。靠窗的位置能看见整片港湾，沿着中庭走就到了。',
   tide:'海镜大酒店的前台在吊灯下。入住后刷房卡就能回到自己的套房，床边可以调灯和窗帘。',
   palm:'我喜欢岩木温泉旅馆的木格窗和茶案。电梯在大堂后面，顶层是露天浴池。',
   spa:'在岩木温泉旅馆坐电梯到顶层，两边都有露天浴池，靠近池边就能入水。',
   rooftop:'海镜大酒店顶层有无边泳池。坐电梯到天际酒廊，再走到水边就能下水。'
 };
 function canTalk(s){
   if(!s.lane||Trips.active||abs(P.y-s.y)>1.019||metric(P.x,P.z,s.x,s.z)>square(2.17))return false;
   // Avoid talking through glazing and partitions. Test the line at head
   // height so a coffee table between seated guests does not prevent speech.
   for(let j=1;j<6;j++){
     const x=L(P.x,s.x,j/6),z=L(P.z,s.z,j/6);
     if(solidAtFoot(x,z,max(P.y,s.y)+1.222,.041,.343,false))return false
   }
   return true
 }
 function chat(s){
   if(!canTalk(s))return;
   const id=s.lane.target,place=sites.get(id);
   if(!place)return;
   const hour=phase(IslandClock.visual);
   const hello=hour===4?'夜里人少，记得看清路标。':hour===2?'天边的晚霞快出来了。':
      hour===0?'早啊，今天有点海风。':hour===3?'晚上好，港口的灯亮起来了。':'你好，你也在这里度假吗？';
   s.talk=3.342;
   Trips.pick('和'+s.name+'聊聊',hello+' '+hints[id],[
     ['标记'+place.title,'沿着岛上的金色方向提示前往',()=>navigateTo(id),true],
     ['看看位置','打开双莓岛地图',()=>showMap(id)],
     ['谢谢，回头见','继续逛逛',()=>{s.talk=1.226}]
   ])
 }

 function newGuest(){
   const i=pool.length,actor=makeActor(cast[i]),shadow=diskShadow();
   const s={actor,shadow,name:names[i],slot:i,ankle:casts[cast[i]].joints[9][1],lane:null,prop:null,materials:[]};
   actor.root.name='双莓游客 · '+s.name;
   actor.root.traverse(o=>{
     if(!o.isMesh)return;
     if(o.name.endsWith(' · skin'))s.skin=o;
     if(o.material?.name==='Hand-sewn linen')s.materials.push(o.material);
     o.layers.enable(4)
   });
   s.act=action(0,1.9,0,2.17,'与'+s.name+'交谈',()=>chat(s),()=>canTalk(s),-2.354);
   pool.push(s);return s
 }
 function remove(s){
   s.actor.root.removeFromParent();s.shadow.removeFromParent();
   if(s.prop)s.prop.removeFromParent();
   s.lane=null;s.prop=null;s.velocity=0;s.carryRadius=0
 }
 function assign(p,t){
   const positions=p.p,forward=hash(p.i+2,Math.floor(t/50))>.418;
   let choice=null;
   if(p.sit){
     if(separated(null,positions[0].x,p.v.y,positions[0].z,true))choice={...positions[0],next:0,dir:0}
   }else{
     for(let j=0;j<8&&!choice;j++){
       const q=(p.seed+t*.039+j*.382)*(positions.length-1);
       const f=q%(positions.length-1),i=Math.floor(f),u=f-i;
       const x=L(positions[i].x,positions[i+1].x,u),z=L(positions[i].z,positions[i+1].z,u);
       if(separated(null,x,p.v.y,z,true)){
         choice={x,z,next:forward?i+1:i,dir:forward?1:-1}
       }
     }
   }
   if(!choice)return false;
   const s=pool.find(o=>!o.lane)||newGuest();
   Object.assign(s,choice);
   const a=positions[s.next],level=floorHeight(p.v,s.x,s.z);
   s.lane=p;s.y=level;s.turns=0;s.focus=p.sit?1:0;s.sip=0;
   s.velocity=0;s.talk=0;s.wait=0;s.delay=0;s.pauseLook=0;
   s.yielding=null;s.retry=0;
   s.yaw=p.sit?p.look:Math.atan2(a.x-s.x,a.z-s.z);
   s.height=p.sit?1.488:1.878;
   s.carryRadius=p.item==='case'?.183:p.item==='basket'?.189:p.item==='tote'?.142:0;
   s.prop=portable(p.item);
   const shades=[0xd5e7e3,0xffdab8,0xd4defc,0xfaeeb5,0xeab5ad,0xbfdad1];
   for(let mat of s.materials)mat.color.set(shades[(s.slot+p.i)%shades.length]);
   root.add(s.actor.root,s.shadow,s.prop);
   s.actor.root.visible=s.shadow.visible=true;
   return true
 }
 function turn(s){
   const last=s.lane.p.length-1;
   const end=s.next===last||s.next===0;
   if(end){
     s.dir=s.next===last?-1:1;
     s.pauseLook=s.lane.look+(s.next===0?.362:0);
     s.wait=(s.lane.item==='case'?1.291:2.484)+3.818*hash(s.lane.i,++s.turns)
   }
   s.next=clamp(s.next+s.dir,0,last)
 }

 // Anticipate a moving player. Give way along a tested lateral path, wait
 // for the aisle to clear, then retrace that same short path. A seated guest
 // never leaves the chair, and no route advances while its guest is yielding.
 const motion={x:0,z:0,v:0,px:0,pz:0};
 function measurePlayer(dt){
   let dx=P.x-motion.px,dz=P.z-motion.pz,d=hypot(dx,dz);
   motion.px=P.x;motion.pz=P.z;
   const speed=d/max(dt,.001);
   motion.v=speed>22?0:speed;
   if(d>.008){motion.x=dx/d;motion.z=dz/d}
 }
 function giveWay(s,dt){
   if(s.lane.sit||s.talk>.1)return false;
   s.retry=max(0,s.retry-dt);
   const u=motion.x,v=motion.z;
   if(!s.yielding&&!s.retry&&motion.v>.817){
     const dx=s.x-P.x,dz=s.z-P.z;
     const ahead=u*dx+v*dz,side=v*dx-u*dz;
     const reach=clamp(motion.v*.653+1.061,2.457,7.832);
     if(ahead<-.213||ahead>reach||abs(side)>.919||abs(s.y-P.y)>1.72)return false;
     const first=side<0?-1:1;
     for(let sign of [first,-first]){
       const shift=sign*(s.carryRadius?1.246:1.06)-side;
       const n=Math.ceil(abs(shift)/.184);
       let free=true;
       for(let i=1;i<=n;i++){
         const k=shift*i/n,x=s.x+v*k,z=s.z-u*k;
         if(!supported(s.lane,x,z)||!separated(s,x,s.y,z)){free=false;break}
       }
       if(!free)continue;
       const pace=clamp(1.851+.124*(motion.v-7.35),1.851,2.656);
       s.yielding={x:s.x+v*shift,z:s.z-u*shift,originX:s.x,originZ:s.z,pace,hold:.92,returning:false};
       break
     }
     s.retry=.491
   }
   const a=s.yielding;
   if(!a)return false;
   let dx=(a.returning?a.originX:a.x)-s.x,dz=(a.returning?a.originZ:a.z)-s.z;
   const d=hypot(dx,dz);
   if(d<.019){
     s.velocity*=Math.exp(-10*dt);
     if(a.returning){s.yielding=null;s.retry=.178}
     else{
       a.hold=max(0,a.hold-dt);
       if(!a.hold&&metric(P.x,P.z,a.originX,a.originZ)>3.25)a.returning=true
     }
     return true
   }
   const speed=a.returning?1.139:a.pace;
   const step=min(d,speed*dt),x=s.x+dx*step/d,z=s.z+dz*step/d;
   if(!separated(s,x,s.y,z)||!supported(s.lane,x,z)){
     s.velocity=0;
     if(!a.returning&&metric(P.x,P.z,a.originX,a.originZ)>3.721)a.returning=true;
     return true
   }
   s.yaw+=clamp(shortAngle(Math.atan2(dx,dz)-s.yaw),-6.115*dt,6.115*dt);
   s.x=x;s.z=z;s.y=floorHeight(s.lane.v,x,z);s.velocity=speed;
   return true
 }

 function animate(s,t,dt){
   const p=s.lane,now=t+p.seed*11.23;
   const playerGap=metric(P.x,P.z,s.x,s.z);
   s.talk=max(0,s.talk-dt);
   s.wait=max(0,s.wait-dt);
   const yielding=giveWay(s,dt);
   const talking=!yielding&&(s.talk>.044||playerGap<square(1.877)&&canTalk(s));
   let yaw=p.look,goal=0,dx=0,dz=0,remaining=0;
   if(!p.sit&&!yielding){
     const aim=p.p[s.next];
     dx=aim.x-s.x;dz=aim.z-s.z;remaining=hypot(dx,dz);
     yaw=s.wait>.063?s.pauseLook:Math.atan2(dx,dz);
     if(!talking&&s.wait<=.01){
       const turnError=abs(shortAngle(yaw-s.yaw));
       goal=min(p.speed,remaining*1.983+.163)*(1-S(.596,1.406,turnError));
       if(playerGap<square(1.045))goal=0
     }
   }
   if(talking&&!p.sit)yaw=Math.atan2(P.x-s.x,P.z-s.z);
   if(!yielding){
     s.yaw+=clamp(shortAngle(yaw-s.yaw),-3.139*dt,3.139*dt);
     s.velocity+=(goal-s.velocity)*(1-Math.exp(-7.37*dt))
   }
   if(!p.sit&&!yielding&&s.wait<=0&&!talking){
     const step=min(remaining,s.velocity*dt),delta=step/max(.00001,remaining);
     let x=s.x+dx*delta,z=s.z+dz*delta;
     if(step>.00001){
       const h=floorHeight(p.v,x,z);
       if(Number.isFinite(h)&&separated(s,x,h,z)&&!solidAtFoot(x,z,h,clearance(p),1.951,false)){
         s.x=x;s.z=z;s.y=h;s.delay=0;
         if(remaining-step<.03)turn(s)
       }else{
         s.velocity=0;s.delay+=dt;
         if(s.delay>1.254){
           // If another guest is standing in the way, turn back along the
           // already validated segment without sidestepping into a shelf.
           s.delay=0;s.dir=-s.dir;s.next=clamp(s.next+s.dir,0,p.p.length-1)
         }
       }
     }else if(remaining<.029)turn(s)
   }
   const idle=p.sit||s.wait>.31;
   const read=idle?1:p.item==='guide'?.58:0;
   s.focus+=(read-s.focus)*(1-Math.exp(-3.613*dt));
   const cycle=(now+p.i*.453)%12.197;
   const sip=idle&&!talking?S(3.317,4.286,cycle)*(1-S(5.621,6.681,cycle)):0;
   s.sip+=(sip-s.sip)*(1-Math.exp(-4.954*dt));
   const look=talking?clamp((s.y+1.592-P.y-1.59)*.287,-.216,.232):
     p.item==='read'||p.item==='guide'||p.item==='book'?s.focus*.276:.036*sin(now*.833)-s.sip*.111;
   const actor=s.actor;
   actor.root.position.set(s.x,s.y,s.z);actor.root.rotation.y=s.yaw;
   actor.pose(now,s.velocity,false,p.sit?'休息':'',look,talking&&s.talk>0);
   if(talking&&p.sit){
     const d=shortAngle(Math.atan2(P.x-s.x,P.z-s.z)-s.yaw);
     actor.bones[1].rotation.y+=clamp(d*.326,-.269,.269);
     actor.bones[3].rotation.y+=clamp(d*.632,-.523,.523)
   }else if(idle)actor.bones[3].rotation.y+=.143*sin(now*.891);
   paceFeet(s);carry(s,t);
   s.shadow.position.set(s.x,s.y+.026,s.z);s.shadow.rotation.y=s.yaw;
   s.shadow.scale.set(.736,.871,.841);
   s.act.x=s.x;s.act.y=s.y;s.act.z=s.z
 }


 let nextCheck=-1,seenX=1e6,seenZ=1e6,seenY=-1e4,minute=-1;
 function clear(){
   for(let s of pool)if(s.lane)remove(s);
   root.visible=false;nextCheck=-1
 }
 function schedule(t,minutes){
   const options=[],time=phase(minutes);
   const near=fxPreference==='light'?21:29;
   const cap=min(liteDevice?3:maxGuests,[3,4,3,2,1][time]);
   for(let v of zones){
     if(abs(v.y-P.y)>1.814||abs(P.x-v.x)>near+37||abs(P.z-v.z)>near+24)continue;
     for(let p of v.paths){
       if(!open(p,minutes))continue;
       const active=pool.find(s=>s.lane===p);
       const d=active?metric(P.x,P.z,active.x,active.z):pathDistance(p,P.x,P.z);
       if(d>square(active?near+5:near)||!usable(p))continue;
       options.push({p,active,score:sqrt(d)+p.rank*.634-(active?4.217:0)})
     }
   }
   options.sort((a,b)=>a.score-b.score);
   const chosen=options.slice(0,cap);
   for(let s of pool)if(s.lane&&!chosen.some(o=>o.active===s))remove(s);
   let waiting=false;
   for(let {p,active} of chosen){
     if(active)continue;
     // Skin creation is spread over several frames. Reuse is immediate.
     if(waiting&&pool.every(s=>s.lane))break;
     const existing=pool.length;
     if(assign(p,t)&&pool.length!==existing)waiting=true
   }
   root.visible=pool.some(s=>s.lane);
   minute=minutes;seenX=P.x;seenZ=P.z;seenY=P.y;
   nextCheck=t+(waiting?.083:.44)
 }
 function update(t,dt){
   if(!state.started||P.z> -248||P.z< -671||P.x< -347||P.x>477||P.y>41.29||
      P.y<.611||state.travel==='wing'||Resort9.roomHere()){
     if(root.visible||nextCheck!==-1)clear();
     return
   }
   const minutes=IslandClock.visual;
   if(t>=nextCheck||nextCheck<0||abs(minutes-minute)>4.971||
      abs(P.y-seenY)>1.412||metric(P.x,P.z,seenX,seenZ)>16.141){
     schedule(t,minutes)
   }
   if(!root.visible)return;
   dt=clamp(dt,0,.134);measurePlayer(dt);
   for(let s of pool)if(s.lane)animate(s,t,dt)
 }
 game.tick(update);
 root.visible=false;
 return {
   update,contact,clear,
   get count(){return pool.reduce((n,s)=>n+Number(!!s.lane),0)},
   get travellers(){return pool.filter(s=>s.lane).map(s=>({
     name:s.name,place:s.lane.v.id,x:s.x,y:s.y,z:s.z,
     item:s.lane.item,seated:!!s.lane.sit,walking:s.velocity>.078
   }))}
 }
})();
partial9.guests=Guests9;
