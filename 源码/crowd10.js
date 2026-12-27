// 海风街坊 · ambient people, after guests9.js. Independent of the clerk and
// visitor pools. The same optional module can be omitted without changing solids.
const Crowd10=(()=>{
 'use strict';
 const {group,model,hash}=R8,root=group('海风街坊 · 步行与候客',scene);
 const lanes=[],background=[],nearSlots=[],active=[];
 const names=['杉禾','芒夏','小隅','云岫','黎米','季舟','晚棠','白屿','阿遥','木棉','星禾','弦一','阿冉','初晴','安若','清泉','池月','嘉仪'];
 const types=['guide','ranger','host','coach'];
 const stories={
   portSupper:'我正往潮巷食廊去。楼上有靠街的座位，晚上灯笼亮起来很好看。',
   portMotion:'我刚从弦月运动馆回来。二楼指针经过绿色那一段时按空格，试试能不能六次全中。',
   portFilm:'棕影放映馆有部海湾短片。走到座位边按 E，看到鲸鱼时还可以拍照。',
   portBloom:'温室在商场南岸。二楼那束花有三种配色，我喜欢雾蓝。',
   portPost:'海风邮社二楼可以套印海岸风景，我挑了一张留在纪念册里。',
   mall:'商场北侧有电梯，去十三楼可以用望远镜看海。',cafe:'我想去二楼咖啡馆坐坐，顺便尝尝莓果蛋糕。',
   visitor:'来访中心能寄存行李，也能查接驳车。',market:'我去鲜市挑点食材，再带一袋刚烤好的面包。',
   hospital:'药房就在医院里，出门前可以补充旅行用品。',bank:'我打算在银行存些岛币，留着建自己的店。',
   paddle:'我刚沿着海岸走了一圈。水边有皮艇，可以试着划出去。',falls:'今天能见度不错。去瀑布边走走，水汽凉快得很。',
   park:'我和朋友约好在花园碰头。',wheel:'坐到最高处可以把整片海湾拍进照片里。'
 };
 function lane(to,x,z,u,v,options={}){
   const i=lanes.length,k=hypot(u-x,v-z),h=options.h??1.78;
   let l={i,to,x,z,u,v,k,h,dx:k?(u-x)/k:0,dz:k?(v-z)/k:0,face:options.face??0,sit:options.sit??0,night:options.night||false,
     style:options.style??((i*7+Math.floor(hash(i,201)*4))%4),phase:hash(301,i),speed:.83+.52*hash(i,41),
     scale:.926+.113*hash(i,612),valid:null,arrival:options.arrival||false,wait:0,stopHere:null,
     kind:options.kind||'步行',name:names[(i*7+1)%names.length]};
   lanes.push(l);return l
 }
 function stay(to,x,z,a,h=1.78,kind='驻足',other={}){
   return lane(to,x,z,x,z,{face:a,h,kind,...other})
 }
 // Each path is on one sidewalk. No lane runs over a traffic lane or takes a
 // shortcut through a doorway. All are sampled against the final static grid.
 for(let s of [-1,1]){
   let dst=s===1?'portSupper':'portFilm';
   for(let j=0;j<5;j++){
     let z=-375+j*19;
     lane(j%2?'mall':dst,s*12.34,z,s*12.34,z+14.1,{night:j%2===0});
     lane(j%2?dst:'visitor',s*16.096,z+.42,s*16.096,z+15.65);
     lane(j%2?'market':'hospital',s*13.411,-504+19*j,s*13.411,-490+19*j);
     lane(j%2?'bank':'mall',s*126.693,-376+20*j,s*126.693,-360+20*j)
   }
   for(let j=0;j<6;j++){
     let x=s*(20.16+16.734*j);
     lane(s<0?'portPost':'portBloom',x,-279.126,x+s*13.72,-279.126,{night:j%2===1});
     lane(s<0?'visitor':'mall',x,-283.219,x+s*13.13,-283.219);
     lane(dst,x,-358.293,x+s*14.7,-358.293);
     lane(s<0?'hospital':'market',x,-423.074,x+s*14.58,-423.074)
   }
 }
 // People waiting at the supper arcade and roof tables.
 for(let j=0;j<3;j++){
   let z=-315.629+j*6.889;
   stay('portSupper',29.88,z+1.47,PI/2,1.84,'点餐',{night:true});
   stay('portSupper',28.68,z+1.67,PI/2,1.68,'排队',{night:true});
   lane('portSupper',24.211,z-2.61,24.211,z+2.915,{night:true});
   stay('portSupper',31.67,-314.32+j*6.759+.978,PI,5.883,'露台茶客',{sit:.466,night:true});
   stay('portSupper',31.67,-314.32+j*6.759-.978,0,5.883,'露台茶客',{sit:.466,night:true})
 }
 for(let j=0;j<4;j++)lane('portSupper',26.634,-334+j*11.33,26.623,-324.835+j*11.33,{night:true});
 for(let [x,z] of [[-45.61,-340.45],[-45.61,-339.49],[-43.16,-336.36],[-43.16,-335.44],[-40.715,-341.405],[-40.715,-336.38]])
   stay('portFilm',x,z,PI/2,1.84,'观众',{sit:.503,night:true});
 lane('portFilm',-53.037,-345.707,-69.016,-345.707,{night:true});
 lane('portFilm',-48.013,-347.624,-32.443,-347.624,{night:true});
 lane('portFilm',-50.16,-340.728,-58.412,-340.728,{h:1.84,night:true});
 stay('portFilm',-56.018,-338.112,0,1.84,'看票',{night:true});
 lane('portFilm',-51.184,-338.292,-35.002,-338.292,{h:7.467,night:true});
 for(let n=2;n<7;n++)lane('portFilm',-67.352,n>4?-337.037:-338.323,-59.932,n>4?-337.037:-338.323,{h:1.84+n*4.37+1.257});
 lane('portPost',-87.56,-291.766,-79.771,-291.766,{h:1.84});
 stay('portPost',-77.4,-291.11,PI,1.84,'会客',{sit:.504});
 lane('portMotion',-34.24,-255.237,-29.221,-255.237,{h:1.84});
 lane('portMotion',-21.082,-254.628,-21.082,-250.108,{h:1.84});
 stay('portMotion',-26.4,-257.347,0,1.84,'休息',{sit:.503});
 stay('portMotion',-42.64,-252.481,PI,1.727,'休息',{sit:.506});
 lane('portMotion',-33.311,-262.721,-24.19,-262.721,{night:true});
 lane('portBloom',88.121,-256.983,92.98,-256.983,{h:1.84});
 stay('portBloom',97.36,-258.112,PI,1.84,'赏花');
 lane('portBloom',86.56,-274.099,86.56,-264.84,{night:true});
 lane('portBloom',91.351,-254.249,96.107,-254.249,{h:6.075});
 stay('portPost',22.075,-257.431,0,1.727,'休息',{sit:.501});
 stay('portSupper',24.322,-257.431,0,1.727,'聊天',{sit:.501,night:true});
 lane('portSupper',18.933,-254.232,26.819,-254.232,{night:true});
 for(let s of [-1,1]){
   lane('mall',s*25.136,-302.443,s*25.136,-292.013);
   lane('visitor',s*25.706,-349.637,s*25.706,-338.083)
 }
 // Additional short promenades near the existing shop approaches.
 for(let s of [-1,1]){
   lane('mall',75+s*3.626,-289.262,75+s*3.63,-300.181,{h:1.9,night:true});
   lane('cafe',75+s*7.823,-294.717,75+s*16.762,-294.717,{h:1.9,night:true});
   stay('mall',75+s*12.942,-299.34,PI,1.9,'休息',{sit:.531})
 }
 // Opening beach. Each strip stays on the dry side of the original water line.
 lane('paddle',-1.437,-17.214,5.134,-17.178,{arrival:true});
 lane('wheel',8.244,-18.14,11.18,-18.121,{arrival:true});
 lane('falls',-11.184,-20.842,-8.159,-20.81,{arrival:true});
 lane('paddle',7.131,-21.589,11.993,-21.16,{arrival:true});
 lane('park',-14.531,-26.673,1.126,-26.652,{arrival:true});
 lane('falls',3.213,-28.626,9.866,-28.271,{arrival:true});
 lane('wheel',-14,-36.186,6.829,-36.186,{arrival:true});
 lane('park',8.571,-36.29,24.69,-36.29,{arrival:true});
 lane('park',-37.43,-36.853,-33.017,-36.853,{arrival:true});
 lane('paddle',-26.41,-28.217,-23.384,-28.317,{arrival:true});
 lane('falls',-17.81,-49.81,9.64,-49.842,{arrival:true});
 lane('park',-.791,-15.318,6.043,-15.406,{arrival:true,night:true,style:1});
 stay('wheel',7.633,-14.018,-.862,.84,'等朋友',{style:2});
 stay('wheel',6.313,-13.891,.897,.84,'聊天',{style:3});

 // Each shopping arcade has opening rhythms and a different set of local
 // conversations. People choose only routes which fit the actual finished
 // paving, columns, kiosks, stair openings and both sides of each counter.
 Object.assign(stories,{
   roast10:'岸屿二楼有烘豆架。顺着咖啡店外的石梯上去，可以自己给滤杯注水。',
   glaze10:'我在陶舍给小瓶画了一圈飞鸟。转盘、釉色和花纹可以反复试。',
   bread10:'从山风烘焙的东侧坐电梯上四楼，能看见连山索道穿过山谷。',
   bloom10:'想带点伴手礼的话，街东头有一间玻璃拱顶的花室。',
   lakeBoat10:'登船后沿着湖里的五盏水灯走，绕完一圈会有惊喜。',
   lakeGlass10:'我今天在窑边吹了一个琉璃吊坠，记得在退火前选好颜色。',
   lakeHide10:'带上望远镜，到朝北的二层观鸟台等一群白鹭。',
   lakeTable10:'湖西面有一间餐厅。沿北边的露台走，有座位能看见整个水湾。',
   hoodPutt:'云石公寓旁边有三个果岭。两个人可以比一比谁的总杆数少。',
   hoodPantry:'走到小广场东边的铺子能取餐，邮筒边也有地方歇脚。',
   hoodSquare:'傍晚出门最舒服。我喜欢沿着榕荫里走到海滩。',
   tide:'我住海镜的晨光翼，黄昏时分记得上主楼看海。',
   palm:'石园的茶廊朝着山，泡汤之后可以在那里休息。',
   bayClub:'澜庭的西点在一楼，沿西侧的楼梯上去是芳疗间。',
   crescent:'顺着二楼的长桥走，可以去湾心酒店的画廊。',
   baySwim:'水院在塔楼后面。下水之前可以先冲个凉。',
   beachClub:'海边的路有两种走法，赤脚走沙滩，或是沿木栈道看日落。',
   crestGate:'我正要去搭山地列车，半山的银涧瀑潭有一站。',
   beachSurf:'从海岸会所走到水上活动站，可以试试冲浪。',
   airportHall:'蓝色地线通到一号门。我在这里等朋友，见了面一起登机。',
   airportGate:'一号门可以登上 TB 108。我喜欢挑个靠窗的位置看云瀑山。',
   airportLounge:'餐厅在上一层，等飞机时还能看到机坪。',
   eastInk:'刚压好一张潮印。你也可以试试看，换种墨色会不一样。',
   eastPond:'灯鱼在水庭里游。我和朋友就约在廊下见面。',
   eastVeranda:'灯展亮起来以后，坐在廊下就能看到海上的光。',
   eastTable:'听说晚上桥上看灯很美，我们吃完饭就去。',
   nightGate:'沿着这条街往东是海台。回去可以在西门坐榕岸电车。',
   canalLake:'在湖心石旁能看到倒影。桥下还可以划艇。',
   canalWind:'风标上的金点对齐后，中间的圆盘就会亮。',
   skyCable:'我早上坐连山索道上山，沿途能看见另一片海湾。'
 });
 function wireDistrict(){
   const add=(k,x,z,u,v,h=1.733,night=false,kind='步行',face=0)=>{
      if(!entries[k])return;
      const row=lane(k,x,z,u,v,{h,night,kind,face});
      // Exclude any path which has been obstructed by a newly built wing.
      if(!survey(row))lanes.pop()
   };
   // A linear walk is broken into segments wherever a path crosses traffic
   // or a new footway. Short side streets see fewer pedestrians after dusk.
   function sidewalk(to,points,h=1.734,spacing=16){
      let count=0;
      for(let i=1;i<points.length;i++){
        const [x,z]=points[i-1],[u,v]=points[i];
        const steps=max(1,Math.ceil(hypot(u-x,v-z)/spacing));
        for(let j=0;j<steps;j++){
           const a=j/steps,b=(j+1)/steps;
           add(to,x+(u-x)*a,z+(v-z)*a,x+(u-x)*b,z+(v-z)*b,h,++count%3===0)
        }
      }
   }
   // T3 feeds both sides of the pedestrian market. Break up the lanes
   // at arcades and stalls to leave the central tide show unobstructed.
   for(const [id,pts] of [
      ['eastTea',[[846,-535.5],[894,-535.5],[927,-535.5]]],
      ['eastTable',[[927,-535.5],[1004,-535.5],[1046,-535.5]]],
      ['eastInn',[[846,-464.5],[905,-464.5]]],
      ['eastInk',[[905,-464.5],[976,-464.5],[1046,-464.5]]],
      ['eastPond',[[985.1,-551.1],[994,-551.1],[1009.8,-551.1],[1017.84,-551.1]]],
      ['eastVeranda',[[1014,-449.67],[1028,-449.67],[1041.6,-449.67]]],
      ['eastInn',[[883,-462.91],[883,-451.86]]],['eastInk',[[959,-462.13],[959,-449.55]]],
      ['eastTea',[[877,-532.44],[877,-518.41]]]
   ])sidewalk(id,pts,1.809,12.19);
   for(let side of [-1,1]){
      for(let x of [859,904,918,1016]){
         const t=-500+side*17.2;
         add(side===1?'eastInk':'eastPond',x,t,x,-500+side*35.4,1.752,true)
      }
      const y=side<0?1.717:1.697;
      for(let x=881,i=0;x<1096;x+=12,i++){
         const line=-500+side*(1.37+(i%3)*.69);
         add('nightGate',x,line,x+11.12,line+side*.227,y,true);
         const edge=-500+side*4.73;
         add(i%2?'eastTable':'eastPond',x+.217,edge,x+.217,edge,y,true,'看灯',-side*1.224);
         if(i%3===2)add('eastInk',x+4.172,edge+side,x+4.27,edge+side*3.12,y,true,'挑选纪念品')
      }
      for(let [x,z] of [[538,-500],[628,-500],[714,-500],[810,-500],[845,-500]]){
         const at=z+side*5.681;
         add('nightGate',x+4.38,at,x+4.38,at,1.774,true,'候车',side<0?0:PI)
      }
   }
   // Airside lines keep the gate centre and the three moving belts free.
   for(let side of [-1,1]){
     const desk=2700+side*24.381,ab=2700+side*4.7;
     for(let [x,y,z,face,kind,to] of [
       [desk,1.713,-8.75,0,'值机','airportHall'],[desk,1.713,-13.14,PI,'行李服务','airportHall'],
       [ab,1.713,-79.3,0,'安检','airportGate'],[ab,1.713,-110,0,'安检','airportGate'],
       [2700+side*69.117,9.444,-46.68,0,'餐厅服务','airportLounge']
     ])add(to,x,z,x,z,y,true,kind,face);
     for(let x of [2700+side*3.6,2700+side*7.81]){
        sidewalk('airportGate',[[x,6],[x,-48],[x,-81],[x,-106],[x,-119]],1.716,10.4)
     }
     sidewalk('airportHall',[[2700+side*18,-24.75],[2700+side*28,-24.75]],1.713,7);
     for(let z of [-15,-32,-48,-71])sidewalk('airportHall',[[2700+side*2.92,z],[2700+side*45.45,z]],1.712,9);
     sidewalk('airportLounge',[[2700+side*3,-52],[2700+side*3,-107]],9.444,9);
     sidewalk('airportLounge',[[2700+side*7,-46],[2700+side*61,-46]],9.444,10);
     sidewalk('airportHall',[[2700+side*3,19],[2700+side*3,71]],1.709,14)
   }
   for(let {id,points} of RiverCity10.walks)sidewalk(id,points,points[0][2],13.7);
   for(let r of Canal10.strolls){
      const pts=r.points.filter((p,i,a)=>i%9===0||i===a.length-1);
      if(pts.length>1)sidewalk(pts[0][0]<1130?'canalLake':'canalWind',pts,1.744,18)
   }
   // Foot traffic in the cove behind the first line of wave breaks.
   for(let [to,X,Z] of [['roast10',-345,-75.93],['bread10',-306,-67.31],['bloom10',-259,-68.076]]){
      add(to,X-.88,Z-7.32,X-.81,Z+2.87,1.834,true);
      add(to,X-3.35,Z-.964,X-6.13,Z-.955,1.827,true,'店员');
      add(to,X+1.311,Z+.626,X+5.912,Z+.599,1.833);
      add(to,X+1.396,Z-4.371,X+4.755,Z-4.588,1.835)
   }
   sidewalk('bloom10',[[-356,-86.3],[-228,-86.3]],1.829,13);
   sidewalk('roast10',[[-250,-88.8],[-370,-88.8]],1.829,16);
   sidewalk('bread10',[[-344,-65.69],[-330,-57.76],[-310,-57.81],[-295,-57.93]],1.829,9);
   sidewalk('glaze10',[[-352,-58.892],[-337,-50.574],[-321,-46.154],[-302,-47.81],[-273,-43.41],[-247,-50.479]],1.829,11);
   sidewalk('bloom10',[[-247.4,-88.01],[-247.2,-56.211],[-226,-56.367]],1.829,13);
   sidewalk('glaze10',[[-383,-94.384],[-267,-94.384]],8.04,17);
   for(let a of Arcade10.lots){
      add(a.key,a.x-1.3,a.z+1.484,a.x-1.306,a.z+a.d*.458,1.84);
      add(a.key,a.x+2.33,a.z+1.147,a.x+8.827,a.z+1.232,1.84,true,'礼宾');
      add(a.key,a.x-8.111,a.z+12.983,a.x+8.375,a.z+13.721,1.84);
      add(a.key,a.x+1.567,a.z+1.128,a.x+1.258,a.z+a.d*.443,8.04);
      const last=a.levels.at(-1);
      add(a.key,a.x-.77,a.z+7.521,a.x-7.663,a.z+7.388,last.y,true)
   }
   // The shore club, waterside lounges and low ceremonial garden.
   sidewalk('bayClub',[[-50.311,-98.352],[-22.213,-98.541],[-17.846,-108.461]],2,10);
   sidewalk('baySwim',[[-60.1,-99.252],[-39.358,-99.24]],2,10);
   sidewalk('crescent',[[-46.799,-52.41],[-46.952,-73.317]],1.976,11);
   sidewalk('bayClub',[[-19.37,-66.62],[-10.184,-66.34],[.891,-66.88],[7,-64.39]],1.82,10);
   sidewalk('crescent',[[5.78,-45.64],[5.55,-93.57]],1.861,13);
   sidewalk('bayClub',[[9.124,-46.657],[10.72,-85.613],[11.631,-109.331]],1.851,13);
   for(let j of [-1,1]){
      add('baySwim',-46+6.25*j,-77.629,-46+6.5*j,-69.827,2,true);
      add('crescent',-46+9.24*j,-73.4,-46+9.25*j,-87.632,2,true)
   }
   // Lake park. Keep the routes on the shared shore, outside launch lanes.
   sidewalk('lakeBoat10',[[838.883,-788.274],[839.644,-799.061],[837.641,-807.096],[839.476,-815.116],[840.353,-822.23]],1.801,8);
   sidewalk('lakeGlass10',[[811.491,-810.136],[826.481,-809.96],[838.279,-808.37],[862.26,-808.313],[877.21,-810.17]],1.843,11);
   sidewalk('lakeTable10',[[783.681,-838.271],[796.342,-838.272],[804.346,-830.773],[803.415,-816.993],[820.417,-816.762]],1.84,10);
   sidewalk('lakeHide10',[[868.134,-814.34],[877.147,-821.513],[883.371,-841.286],[893.915,-840.181]],1.84,10);
   for(let x of [840.637,843.163]){
      add('lakeBoat10',x,-824.38,x,-838.374,1.822,true);
      add('lakeHide10',x,-845.778,x,-853.481,1.822)
   }
   for(let z of [-814,-801.73,-806.44,-811.69]){
      sidewalk('lakeGlass10',[[812.716,z],[835.884,z]],1.83,10);
      sidewalk('lakeTable10',[[848.382,z],[868.088,z]],1.816,11)
   }
   // The high streets are shared by hotel guests, locals and visiting
   // players. Never take a short cut across a live parcel or bus lane.
   const resident=(x,z)=>x<600&&z< -561?'hoodPutt':x<693?'hoodPantry':'hoodSquare';
   for(let x of [553.49,557.55,576.78,657.332,663.24,753.84,758.26,781.3]){
      for(let z of [-761,-690,-612,-545,-484,-424,-358,-293]){
        const span=z===-293?32:51;
        sidewalk(resident(x,z),[[x,z],[x,z+span]],1.733,18)
      }
   }
   for(let z of [-748,-677,-624,-554,-505.133,-494.764,-430.471,-363,-298]){
      for(let x of [495,555,671,750])sidewalk(resident(x,z),[[x,z],[x+54,z]],1.728,19)
   }
   for(let side of [-1,1]){
      sidewalk('tide',[[280,-500+side*10.314],[443,-500+side*10.314]],1.698,19);
      sidewalk('tide',[[355+side*3.361,-513.761],[355+side*3.362,-561.113]],1.842,11);
      sidewalk('tide',[[355+side*9.63,-564.74],[355+side*9.67,-578.18]],1.9,13);
      sidewalk('tide',[[289,-558.02+side*3],[426,-558.02+side*3]],1.794,14);
      sidewalk('palm',[[-188+side*11.26,-381],[-188+side*11.26,-254]],1.69,17);
      sidewalk('palm',[[-244+side*6.347,-252],[-244+side*6.342,-309]],1.783,15);
      sidewalk('crestGate',[[-235,-525+side*10.637],[-202,-525+side*10.637]],1.693,10);
      sidewalk('beachClub',[[555+side*1.082,-79.735],[555+side*1.082,-24.612]],1.68,19)
   }
   for(let z of [-554.231,-538.842,-528.297])sidewalk('tide',[[317,z],[399,z]],1.831,17);
   for(let z of [-15,1,23,41])sidewalk('beachClub',[[465,z],[625,z]],1.735,20)
 }
 wireDistrict();
 CivicQuarter10.populate(lane,stories);


 // Lightweight crowd at medium range. Rigid sections pivot at hips, knees
 // and shoulders. Only the small nearby cast uses full facial skinning.
 const soft=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:14,specular:0x141817});
 soft.userData.islandLight=true;soft.name='街坊 · 日常着装';soft.customProgramCacheKey=()=>'portCrowd10-walk4';
 soft.onBeforeCompile=sh=>{
   sh.uniforms.dusk10=nightMix;
   sh.vertexShader='attribute vec4 action10;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     float pp=action10.x,walk=action10.y,sat=action10.z;
     float side=sign(position.x);
     float sine=sin(pp)*side,cosine=cos(pp)*side;
     float arm=smoothstep(.166,.224,abs(position.x))*step(.649,position.y)*(1.-step(1.434,position.y));
     if(arm>.2){
       float beta=arm*(sine*.328*walk-.916*sat);
       vec2 offset=transformed.yz-vec2(1.327,0.);
       transformed.yz=vec2(1.327,0.)+mat2(cos(beta),sin(beta),-sin(beta),cos(beta))*offset;
     }else if(position.y<.948){
       if(position.y<.526){
         float knee=sat*1.48+max(0.,cosine)*walk*.51;
         vec2 offset=transformed.yz-vec2(.526,0.);
         transformed.yz=vec2(.526,0.)+mat2(cos(knee),sin(knee),-sin(knee),cos(knee))*offset;
       }
       float beta=-sat*1.465+(sine*.372-.177)*walk;
       vec2 offset=transformed.yz-vec2(.948,0.);
       transformed.yz=vec2(.948,0.)+mat2(cos(beta),sin(beta),-sin(beta),cos(beta))*offset;
     }
     transformed.y+=-.438*sat+.014*walk*cos(pp*2.);
     if(position.y>.859&&position.y<1.394&&abs(position.x)<.199){
       vColor.xyz=mix(vColor.xyz,instanceColor,.744);
       if(action10.w==1.)vColor.xyz=mix(vColor.xyz,vec3(.89,.76,.641),
         .476*smoothstep(.33,.39,abs(fract(position.y*19.)-.5)));
     }
     transformed.x+=.013*sin(pp*.5);
    `).replace('#include <color_vertex>',`
      vColor=vec3(1.);
      #ifdef USE_COLOR
      vColor*=color;
      #endif
    `);
   sh.fragmentShader='uniform float dusk10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*vec3(.144,.104,.083)*(.7+dusk10);
    #include <opaque_fragment>`)
 };
 const peach=0xdaa780,linen=0xe7ddc3;
 function silhouette(i){
   const g=new T.Group(),m=model(g,false),female=i===0||i===2,tone=i===3?0x965e42:i===1?0xb98562:peach;
   const cloth=[0xc06960,0x78a7a4,0xede2cd,0x305e72][i],pants=[0x754448,0xd7c9a6,0x485571,0x9b795b][i];
   function loft(rows,c,n=10){
     let prev;
     for(let [y,w,d,z=0] of rows){
       let row=Array.from({length:n},(_,k)=>[w*cos(k*TAU/n),y,z+d*sin(k*TAU/n)]);
       if(prev)for(let k=0;k<n;k++)m.face(prev[k],row[k],row[(k+1)%n],prev[(k+1)%n],c,soft);
       prev=row
     }
   }
   loft([[.897,.19,.112],[1.031,.161,.115],[1.202,.18,.116],[1.319,.201,.092],[1.374,.134,.064],[1.39,.055,.054]],cloth);
   loft([[.876,.186,.134],[.934,.199,.126],[.953,.186,.119]],pants);
   if(female)loft([[.642,.233,.171],[.818,.192,.12],[.929,.169,.121]],pants,13);
   for(let s of [-1,1]){
     const p=[[s*.086,.923,0],[s*.094,.521,.017],[s*.091,.087,-.011]];
     m.pole(p[0],p[1],.076,female?tone:pants,soft,7);
     m.pole(p[1],p[2],.052,tone,soft,7);
     m.pole([s*.093,.071,-.052],[s*.093,.06,.141],.058,linen,soft,7);
     m.pole([s*.167,1.312,0],[s*.228,1.101,.007],.066,cloth,soft,7);
     m.pole([s*.228,1.132,.008],[s*.235,.968,.037],.043,tone,soft,6);
     m.pole([s*.235,.973,.033],[s*.234,.758,.066],.038,tone,soft,6);
     m.pole([s*.234,.801,.073],[s*.232,.728,.081],.034,tone,soft,6)
   }
   m.disc(0,1.409,.014,.063,.177,tone,soft,8);
   loft([[1.425,.069,.071,.026],[1.486,.093,.095,.034],[1.598,.117,.114,.013],[1.668,.099,.104],[1.692,.036,.031]],tone);
   loft([[1.48,.085,.089,-.061],[1.571,.12,.127,-.032],[1.638,.125,.126,-.001],[1.713,.074,.079],[1.736,.007,.008]],0x392925);
   if(i===0||i===1){
     loft([[1.612,.158,.166],[1.631,.234,.24],[1.651,.136,.134],[1.746,.112,.109],[1.758,.008,.008]],i===0?0xc9a76e:linen,13);
     m.disc(0,1.675,0,.137,.037,pants,soft,12)
   }
   if(i===3)m.disc(0,1.68,.023,.138,.095,pants,soft,11);
   for(let s of [-1,1])m.panel(s*.047,1.574,.126,.021,.012,.011,0x34251e,soft);
   if(i!==2){
     m.pole([.14,1.36,.051],[-.185,.99,.13],.018,0x5c382f,soft,5);
     m.panel(-.136,.969,.116,.187,.163,.073,0x955939,soft)
   }
   m.end();const geo=g.children[0].geometry,attr=new T.InstancedBufferAttribute(new Float32Array(48*4),4);
   attr.setUsage(T.DynamicDrawUsage);geo.setAttribute('action10',attr);
   const batch=new T.InstancedMesh(geo,soft,48);
   batch.name='街坊 · 区域人群 '+i;batch.frustumCulled=false;batch.count=0;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
   batch.setColorAt(0,new T.Color());root.add(batch);return batch
 }
 for(let i=0;i<4;i++)background.push(silhouette(i));
 const shadow=new T.InstancedMesh(new T.CircleGeometry(.56,13),new T.MeshBasicMaterial({color:0x221912,transparent:true,opacity:.224,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),48);
 shadow.renderOrder=-2;shadow.frustumCulled=false;shadow.count=0;root.add(shadow);
 const obj=new T.Object3D(),shadeObject=new T.Object3D();shadeObject.rotation.x=-PI/2;shadeObject.scale.set(1,.604,1);
 const hues=[0xc06960,0x6d8e99,0xb05257,0x386259,0xf3dfb5,0xbeddd4,0x48537a,0xa9664c,0xc79751];
 const dyes=hues.map(k=>new T.Color(k));
 function at(x,z,h,sit=0){
   if(h<4.1&&Greenway10.onTrack(x,z,.627))return NaN;
   let y=supportAt(x,z,h,.39);
   if(!Number.isFinite(y)||abs(y-h)>(z> -200?1.491:.55)||y<.312)return NaN;
   let r=solidAtFoot(x,z,y,.39,1.879,false);
   if(sit?(!r||r.kind!=='seat'):!!r)return NaN;
   return y
 }
 function survey(l){
   if(l.valid!=null)return l.valid;
   const n=max(1,Math.ceil(l.k/.362));let old=-99;
   for(let j=0;j<=n;j++){
     let {x,z}=lanePose(l,j/n),y=at(x,z,l.road?.grade?.(l.road.orientation?x:z)??l.h,l.sit);
     if(!Number.isFinite(y)||j&&abs(y-old)>.32||z<-220&&Roads9.distance(x,z)<.75){l.fail=[+x.toFixed(2),+z.toFixed(2),y,old,solidAtFoot(x,z,supportAt(x,z,l.h,.39),.39,1.879,false)?.kind];return l.valid=false}
     old=y
   }
   return l.valid=true
 }
 function lanePose(l,u){
   let x=l.x+(l.u-l.x)*u,z=l.z+(l.v-l.z)*u,yaw=Math.atan2(l.dx,l.dz);
   if(l.road?.bend){
     const r=l.road,d=r.orientation?x:z,k=r.bend(d);
     const tilt=Math.atan2(r.bend(d+.1)-r.bend(d-.1),.2);
     if(r.orientation){z+=k;yaw-=tilt}else{x+=k;yaw+=tilt}
   }
   return {x,z,yaw}
 }
 function schedule(l,t){
   if(!l.k)return {x:l.x,z:l.z,yaw:l.face,speed:0};
   const end=l.k/l.speed,pause=1.812;
   let f=(t+l.phase*(2*end+2*pause))%(end*2+pause*2),out=f<end+pause;
   if(!out)f-=end+pause;
   const k=min(end,f)/end,u=out?k:1-k,turn=clamp((f-end)/pause,0,1);
   const p=lanePose(l,u);
   return {x:p.x,z:p.z,yaw:p.yaw+(out?0:PI)+PI*turn*turn*(3-2*turn),speed:f<end?l.speed:0}
 }
 function away(o,x,y,z,r){
   return !o||abs(o.y-y)>1.66||(o.x-x)**2+(o.z-z)**2>=r*r
 }
 function emit(l,t,dt,others){
   const p=l.client?l.client.p:l.stopHere&&t<l.wait?{...l.stopHere,speed:0}:schedule(l,t);
   const ground=l.client?p.y:l.road?.grade?.(l.road.orientation?p.x:p.z)??l.h;
   let y=at(p.x,p.z,ground,l.sit);
   if(!Number.isFinite(y))return;
   let a=p.x,b=p.z;
   function clear(x,z,r=.89){
     if(!away(P,x,y,z,r)||!away(state.peer,x,y,z,r))return false;
     for(let i=0;i<others.length;i++)if(!away(others[i],x,y,z,r))return false;
     for(let i=0;i<active.length;i++)if(!away(active[i],x,y,z,r))return false;
     return true
   }
   if(l.client){
     const q=Clients10.steer(l,p,y,clear,at,dt);
     if(!q)return;
     a=q.x;b=q.z;y=q.y
   }else if(!l.sit&&!clear(a,b,1.182)){
     const offset=Math.atan2(P.x-a,P.z-b);
     for(let i=0;i<9;i++){
       let j=offset+PI+(i%2?1:-1)*Math.ceil(i/2)*.63,r=i<4?.984:1.394;
       let x=a+sin(j)*r,z=b+cos(j)*r,h=at(x,z,ground);
       if(clear(x,z)&&Number.isFinite(h)&&abs(h-y)<.213&&
          Number.isFinite(at((a+x)*.5,(b+z)*.5,ground))&&
          (z> -220||Roads9.distance(x,z)>.749)){a=x;b=z;y=h;break}
     }
   }
   if(!clear(a,b,l.sit?.569:.638))return;
   if(!l.client&&l.draw&&abs(t-l.last)<.25&&!l.sit){
     const u=1-Math.exp(-dt*11),x=l.draw.x+(a-l.draw.x)*u,z=l.draw.z+(b-l.draw.z)*u,h=at(x,z,ground);
     if(Number.isFinite(h)&&clear(x,z,.652)){a=x;b=z;y=h}
   }
   const d=hypot(P.x-a,P.z-b,P.y-y);
   let angle=d<2.376&&p.speed<.01&&!l.sit?Math.atan2(P.x-a,P.z-b):p.yaw;
   if(l.draw&&abs(t-l.last)<.25&&!l.sit)angle=l.draw.yaw+shortAngle(angle-l.draw.yaw)*clamp(dt*9.6,0,1);
   const actor=l.draw||(l.draw={l});
   actor.x=a;actor.y=y;actor.z=b;actor.d=d;actor.yaw=angle;actor.speed=p.speed;
   l.last=t;active.push(actor)
 }
 function drawOne(s,t,close){
   const {x,y,z,yaw,speed,l}=s;
   const phase=t+l.phase*8;
   if(close){
     const a=close.actor;
     a.root.position.set(x,y+(l.sit?l.sit+.071-.49*a.scale*l.scale:0),z);a.root.rotation.y=yaw;
     a.root.scale.setScalar(a.scale*l.scale);
     a.root.visible=true;
     a.pose(phase,speed,!l.sit&&s.d<4&&phase%17<1.333,l.sit?'休息':'',0,l.wait>t);
     if(close.last!==l){
       close.last=l;
       for(let m of close.cloth)m.color.set(0xfffafa);
       const dye=a.root.userData.visitorDye;
       if(dye)dye.value=l.kind==='店员'||l.kind==='礼宾'?4:(l.i*7+Math.floor(l.phase*5))%9
     }
   }else{
     let o=background[l.style],j=o.count++;
     obj.position.set(x,y,z);obj.rotation.y=yaw;obj.scale.setScalar(l.scale);
     let look=l.kind==='店员'||l.kind==='礼宾'?4:(l.i*7+Math.floor(l.phase*5))%9;
     obj.updateMatrix();o.setMatrixAt(j,obj.matrix);o.setColorAt(j,dyes[look]);
     o.geometry.attributes.action10.setXYZW(j,phase*6.653,min(1,speed),l.sit?1:0,look)
   }
   if(!l.sit){
     shadeObject.position.set(x,y+.026,z);shadeObject.updateMatrix();
     shadow.setMatrixAt(shadow.count++,shadeObject.matrix)
   }
 }
 // These four colourways are the only exceptions to the default uniforms.
 // Tailor their first instances while the island loads, never all at once
 // when a player turns into a populated street. Preserve slot selection.
 const outfits=[
     ['#c06960','#e9b67e','#754448',.975],
     ['#78a7a4','#204e56','#d7c9a6',1.036],
     ['#ede2cd','#924f38','#485571',.974],
     ['#305e72','#e9b974','#9b795b',1.045]
   ];
 const standby=types.map((name,i)=>makeActor(name,outfits[i]));
 function slot(type){
   const actor=standby[type]||makeActor(types[type],outfits[type]),cloth=[];
   standby[type]=null;
   if(nearSlots.length===5)standby.length=0;
   actor.root.name='同行旅客';root.add(actor.root);
   actor.root.traverse(o=>{if(o.material?.name==='Hand-sewn linen')cloth.push(o.material)});
   const o={actor,cloth,type,last:null};nearSlots.push(o);return o
 }
 let focus=null;
 const talk=R8.action(0,0,0,2.22,()=>focus?'和'+focus.l.name+'聊聊':'和旅客聊聊',()=>{
   if(!focus)return;
   const {l,x,y,z,yaw}=focus,dest=bySpot(l.to);
   l.wait=state.time+3.64;l.stopHere={x,z,yaw};
   Trips.pick(l.name+' · '+(l.kind==='步行'?'散步的旅客':l.kind),l.story||stories[l.to]||'今天的海面很漂亮。',[
     ...(dest?[[ '标记'+dest.name,'在地图上指引方向',()=>navigateTo(l.to),true],['打开地图','查看附近地标',()=>showMap(l.to)]]:[]),
     ['下次见','继续散步',()=>{}]
   ])
 },()=>!!focus&&!state.travel&&!state.ride&&!Trips.active,-2.817);
 const wards=new Map();
 function neighbours(q){
   if(wards.has(q))return wards.get(q);
   stories[q.id]='沿大街走到路口能找到街区导览。想从高处看'+q.name+'，可以去 '+q.hero.no+' 号楼的天空花园。';
   const start=lanes.length;
   if(q.slow10?.doubleWay?.walk)SailPromenade10.people(q,lane,stay);
   // Use the inner half of the pavement. The road-facing edge is for
   // lighting and street trees. Each route ends before the next junction.
   for(let r of q.streets){
     const h=r.orientation,m=r.j?r.width/2-2.08:7.31;
     const across=q.streets.filter(t=>h!==t.orientation&&t.cross>r.a&&t.cross<r.b&&r.cross>t.a&&r.cross<t.b);
     let a=r.a;
     for(let k=0;k<=across.length;k++){
       const end=k===across.length?r.b:across[k].cross-across[k].width*.5;
       const length=end-a,n=max(1,Math.ceil(length/(r.j?37:23)));
       if(length>7.32)for(let i=0;i<n;i++){
          const s=a+(i+.056)*length/n,t=a+(i+.944)*length/n;
          for(let d of [-1,1]){
             const offset=r.cross+d*m;
             if(r.j&&hash((a+q.x)|0,k*41+i+13*d)<.38)continue;
             lane(q.id,h?s:offset,h?offset:s,h?t:offset,h?offset:t,{h:q.G,night:!r.j&&i%2===1}).road=r
          }
       }
       if(across[k])a=across[k].cross+across[k].width*.5
     }
   }
   for(const b of q.buildings){
     const home=b.shopPose?.(-5.57,1.85)||{x:-5.57,z:1.85},p=b.at(home.x,home.z);
     stay(q.id,p.x,p.z,b.a+(b.shopAngle||0)*(b.hand||1),p.y,'店员',{night:true});
     if((b.no+q.index)%3!==1){
       const u=b.at(.314,5.292),v=b.at(.42,-3.29);
       lane(q.id,u.x,u.z,v.x,v.z,{h:b.F,night:b.no%3===2,kind:'顾客'})
     }
   }
   if(q.marine){
      stories.azureBridge='二十五楼的高廊贯穿两座帆塔。我喜欢在晚霞最亮的时候从东边往西走。';
      stories.azureYacht='大船在码头休整，船尾的小阶梯没有拴绳，可以上去坐坐。';
      stories.azureFlight='从登记台起飞，第一圈靠近桥下。下一圈要向海面飞一段，记得先爬高。';
      stories.azureDeck='来露台喝点冰饮吧。落日过后，港口两侧会亮起一圈灯。';
      for(let s of [-1,1]){
         const arc=2440+s*141;
         for(let i=0;i<4;i++){
            const x=2440+s*(7+i*26.242);
            lane('azureBridge',x,2054+s*1.13,x+s*19.185,2054+s*1.13,{h:Azure10.SH,night:true});
            const z=2034.62+i*24.458;
            lane('azureYacht',2440+s*40.332,z,2440+s*40.332,z+20.18,{h:.621,night:i%2===0});
            lane('azureDeck',2440+s*51,z,2440+s*51,z+20.24,{h:q.G,night:true})
         }
         for(let i=0;i<6;i++){
            const x=2440+s*(4.04+i*26.12);
            lane(i%2?'azureFlight':'azureDeck',x,2011.21,x+23.25*s,2011.21,{h:q.G,night:i%2===0});
            lane('azureBridge',x,2013.06,x+21.11*s,2013.06,{h:q.G})
         }
         lane('azureDeck',arc+1.87,2134,arc+1.86,2157,{h:q.G,night:true});
         lane('azureYacht',2440+s*2.155,1977,2440+s*2.154,2012,{h:q.G});
         stay('azureFlight',2440+s*26.8,2000.61,PI,q.G,'店员',{night:true});
         stay('azureDeck',arc-3.037,2158.769,.056,q.G,'赏景',{night:true})
      }
   }
   const rows=lanes.splice(start);
   for(let i=0;i<rows.length;i++){rows[i].i+=q.index*712}
   wards.set(q,rows);return rows
 }
 const options=[],others=[];
 function update(t,dt){
   focus=null;active.length=0;shadow.count=0;
   for(let o of background)o.count=0;
   for(let o of nearSlots)o.actor.root.visible=false;
   const ward=Boroughs10.districtAt(P.x,P.z,67);
   const docks=typeof ShoreLife10!=='undefined'?ShoreLife10.near(P):null;
   const shore=partial9.fieldGuests?.near(P,docks)??docks;
   if(!state.started||state.travel==='wing'&&P.y>(ward?.G||0)+112||!ward&&!shore&&(P.z< -969||P.z>285||P.x>3104||P.x< -487)){root.visible=false;return}
   const simple=liteDevice||fxPreference==='light',limit=simple?16:36,range=simple?57:P.x>850?126:88;
   let time=IslandClock.visual,quiet=time<350||time>1366;
   options.length=0;
   if(ward||!shore)for(let l of ward?neighbours(ward):lanes){
     if(abs(l.x-P.x)>range+32||abs(l.z-P.z)>range+32)continue;
     if(abs(l.h-P.y)>max(8,P.y*.9)&&P.y<35||quiet&&!l.night&&l.i%4!==0)continue;
     const d=hypot(P.x-(l.x+l.u)*.5,P.z-(l.z+l.v)*.5,(P.y-l.h)*.64);
     if(d<range&&survey(l)){l.distance=d;options.push(l)}
   }
   if((ward||shore)&&typeof Clients10!=='undefined')Clients10.collect(ward,t,time,range,options,shore);
   options.sort((a,b)=>a.distance-b.distance);
   others.length=0;
   for(const s of Guests9.travellers)others.push(s);
   for(const v of people)if(v.act)others.push(v.act);
   for(let l of options){
     if(active.length>=limit)break;
     emit(l,t,dt,others)
   }
   root.visible=!!active.length;if(!root.visible)return;
   active.sort((a,b)=>a.d-b.d);
   let used=0;
   for(let s of active){
     let close=null;
     if(s.d<(simple?7.5:13.1)&&used<(simple?2:4)){
       close=nearSlots.find(o=>o.type===s.l.style&&!o.actor.root.visible);
       if(!close&&nearSlots.length<6)close=slot(s.l.style);
       if(close)used++
     }
     drawOne(s,t,close);
     if(focus||s.d>2.17||s.l.client?.inRoad||s.l.client?.waiting||s.l.kind==='观众'||abs(P.y-s.y)>1.12)continue;
     let ok=true;
     for(let j=1;j<6;j++){
       let f=j/6;
       if(solidAtFoot(P.x+(s.x-P.x)*f,P.z+(s.z-P.z)*f,s.y+1.183,.048,.465,false)){ok=false;break}
     }
     if(ok)focus=s
   }
   if(focus){talk.x=focus.x;talk.y=focus.y;talk.z=focus.z}
   for(let o of background){
     o.visible=o.count>0;
     if(o.visible){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;o.geometry.attributes.action10.needsUpdate=true}
   }
   shadow.instanceMatrix.needsUpdate=true
 }
 game.tick(update);
 root.visible=false;
 return {update,get count(){return active.length},get close(){return nearSlots.filter(o=>o.actor.root.visible).length},
   get list(){return active.map(({x,y,z,speed,l})=>({x,y,z,speed,lane:l.i,name:l.name,kind:l.kind}))},
   survey:()=>lanes.map(l=>[l.i,l.x,l.z,l.to,survey(l),l.fail])}
})();
