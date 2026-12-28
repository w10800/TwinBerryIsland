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
     requested:options.style!==undefined,style:options.style??((i*7+Math.floor(hash(i,201)*4))%4),phase:hash(301,i),speed:.83+.52*hash(i,41),
     scale:.926+.113*hash(i,612),rank:hash((x*97+101)|0,(z*167+i*127)|0),valid:null,arrival:options.arrival||false,wait:0,stopHere:null,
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
      if(!survey(row)){lanes.pop();return null}
      return row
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
           const l=add(to,x+(u-x)*a,z+(v-z)*a,x+(u-x)*b,z+(v-z)*b,h,++count%3===0);
           if(l&&steps>1){
              const lo=max(0,j-1)/steps,hi=min(j+2,steps)/steps;
              extend(l,x+(u-x)*lo,z+(v-z)*lo,x+(u-x)*hi,z+(v-z)*hi)
           }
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
         const line=-500+side*(1.393+((i+(side>0?2:0))%3)*.687);
         const traveller=add('nightGate',x,line,x+11.12,line+side*.227,y,true);
         if(traveller){
            const a=max(881,x-12-11*traveller.phase),b=min(1096.1,x+27+12*traveller.phase);
            extend(traveller,a,line,b,line+side*.227)
         }
         const edge=-500+side*4.73;
         // Window shoppers are staggered along the two edges. Face the
         // actual side stall rather than looking parallel to the counter.
         const observer=add(i%2?'eastTable':'eastPond',x+.217,edge,x+.217,edge,y,true,'看灯',side>0?.294:PI-.267);
         if(observer)observer.rank=min(1.5,observer.rank*1.446+.093*hash(i,side));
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


 // Medium-range figures are indexed, tapered clothes and articulated
 // limbs. Every vertex declares its anatomical part. X alone must never
 // decide whether a hem, shoulder strap or knee swings with the arm.
 const soft=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:14,specular:0x141817});
 soft.userData.islandLight=true;soft.name='街坊 · 日常着装';soft.customProgramCacheKey=()=>'promenade-steps-8';
 soft.onBeforeCompile=sh=>{
   sh.uniforms.dusk10=nightMix;
   const motion=`
     attribute vec2 cut10;
     attribute vec4 action10,pelvis10,kneeL10,kneeR10;
     attribute vec4 shoe10;
     vec2 limbTurn10(vec2 p,float q){
       return mat2(cos(q),sin(q),-sin(q),cos(q))*p;
     }
     vec2 segment10(vec2 p,vec2 start,vec2 end){
        vec2 w=normalize(start-end);
        return mat2(w.x,w.y,-w.y,w.x)*p;
     }
     vec3 posePass10(vec3 p,float point){
       float id=abs(cut10.x),sign10=sign(cut10.x);
       vec4 leg=sign10>.0?kneeL10:kneeR10;
       vec2 hips=vec2(pelvis10.x,-.008);
       float sway=action10.x,walk=action10.y,sat=action10.z;
       if(id>3.5&&id<6.5){
          if(id<4.5){
             p.yz=segment10(p.yz-vec2(.909,0.)*point,hips,leg.xy)+hips*point;
          }else if(id<5.5){
             p.yz=segment10(p.yz-vec2(.512,0.)*point,leg.xy,leg.zw)+leg.xy*point;
          }else{
             p.yz=limbTurn10(p.yz-vec2(shoe10.z-.004,0.)*point,sign10>.0?shoe10.x:shoe10.y)+leg.zw*point;
          }
       }else{
          if(id>.5&&id<1.5){
             p.xz=limbTurn10(p.xz,-pelvis10.z);
             p.yz=limbTurn10(p.yz-vec2(1.427,.012)*point,pelvis10.w)+vec2(1.427,.012)*point;
          }else if(id>1.5&&id<3.5){
             float quiet=shoe10.w*(sign10>.0?.731:.27);
             float gamma=-.258-.168*walk-.654*sat-.52*quiet;
             float beta=.102-sign10*.301*sway-.724*sat+.072*quiet;
             if(id>2.5)p.yz=limbTurn10(p.yz-vec2(1.109,.008)*point,gamma)+vec2(1.109,.008)*point;
             p.yz=limbTurn10(p.yz-vec2(1.323,0.)*point,beta)+vec2(1.323,0.)*point;
          }else if(id>6.5){
             float w=smoothstep(.0,.15,.923-position.y);
             float lift=(-1.413*sat+.177*sway*clamp(position.x*5.8,-1.,1.))*w;
             p.yz=limbTurn10(p.yz-vec2(.918,0.)*point,lift)+vec2(.918,0.)*point;
          }
          p.y+=(pelvis10.x-.909)*point;
       }
       p.x+=pelvis10.y*point;
       return p;
     }
   `;
   sh.vertexShader=motion+sh.vertexShader.replace('#include <beginnormal_vertex>',`
       #include <beginnormal_vertex>
       objectNormal=posePass10(objectNormal,0.);
    `).replace('#include <begin_vertex>',`
       #include <begin_vertex>
       transformed=posePass10(transformed,1.);
       if(cut10.y>.0){
          vec3 shade=mix(vColor.xyz,instanceColor,.76);
          vColor.xyz=shade*cut10.y;
          if(action10.w==1.)vColor.xyz=mix(vColor.xyz,vec3(.89,.76,.641),
            .476*smoothstep(.33,.39,abs(fract(position.y*19.)-.5)));
       }
    `).replace('#include <color_vertex>',`
      vColor=vec3(1.);
      #ifdef USE_COLOR
      vColor*=color;
      #endif
    `);
   sh.fragmentShader='uniform float dusk10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*vec3(.144,.104,.083)*(.7+dusk10);
    #include <opaque_fragment>`)
 };
 const peach=0xdaa780,linen=0xe7ddc3;
 function silhouette(i){
   const female=i===0||i===2,tone=i===3?0x965e42:i===1?0xb98562:peach;
   const cloth=[0xc06960,0x78a7a4,0xede2cd,0x305e72][i],pants=[0x754448,0xd7c9a6,0x485571,0x9b795b][i];
   const hair=[0x392925,0x32261e,0x392329,0x292220][i],sole=female?0x947a59:0x423630;
   const positions=[],colours=[],parts=[],index=[],ink=new T.Color();
   // Vertical ellipse sections [height, half-width, half-depth, Z, X].
   function loft(part,rows,c,n=9,tint=0){
      ink.set(c);
      let start=positions.length/3;
      for(let j=0;j<rows.length;j++){
         const [y,w,d,z=0,x=0]=rows[j],a=start+j*n;
         for(let k=0;k<n;k++){
            const theta=k*TAU/n,r=sin(theta),v=cos(theta),shade=.914+.068*v+.031*j/rows.length;
            positions.push(x+w*r,y,z+d*v);parts.push(part,tint?shade*tint:0);
            colours.push(ink.r*shade,ink.g*shade,ink.b*shade);
            if(j){
               const p=a+k,q=a+(k+1)%n;
               index.push(p-n,q-n,q,p-n,q,p)
            }
         }
      }
      const top=start+(rows.length-1)*n;
      for(let k=1;k<n-1;k++)index.push(start,start+k+1,start+k,top,top+k,top+k+1)
   }
   loft(0,[[.922,.178,.12],[1.024,.157,.111],[1.185,.175,.117,.009],
         [1.302,.202,.111],[1.365,.146,.079],[1.389,.068,.061]],cloth,12,1);
   loft(0,[[.866,.184,.126],[.924,.192,.131],[.956,.171,.114]],pants,10);
   loft(0,[[.928,.199,.142],[.944,.202,.142],[.982,.181,.13]],0x594136,11);
   loft(0,[[.934,.039,.012,.144],[.976,.039,.012,.146]],0xbba270,5);
   loft(0,[[1.336,.138,.098,-.003],[1.392,.083,.082,.002],[1.406,.078,.071,.006]],
      i===2?0x793e31:i===3?0x234956:0xe1ca93,9);
   for(let y of [1.061,1.143,1.228,1.303]){
     loft(0,[[y,.007,.007,.124],[y+.013,.007,.007,.123]],0xe9d7b4,5)
   }
   if(female)loft(7,[[i?.516:.605,.234,.171,.009],[.722,.221,.151,.006],[.857,.187,.128],[.949,.184,.13]],pants,13);
   for(let s of [-1,1]){
      const x=s*(female?.101:.106);
      // Separate hem, kneecap, calf, heel cup, sole and toe box. The
      // overlap at each joint covers flexion at sitting and toe-off.
      loft(4*s,[[.483,.051,.054,.002,x],[.54,.063,.061,0,x],
          [.721,.082,.085,-.004,x],[.894,.092,.096,.001,x]],tone,8);
      if(!female){
         loft(4*s,[[.573,.086,.09,.005,x],[.719,.096,.101,0,x],[.91,.092,.112,0,x]],pants,9);
         loft(4*s,[[.559,.085,.091,.004,x],[.578,.089,.093,.005,x]],i===1?0xb7a38c:0x826145,8)
      }
      loft(5*s,[[.09,.035,.039,0,x],[.18,.039,.043,-.006,x],[.338,.056,.063,-.021,x],
          [.421,.058,.058,-.01,x],[.513,.051,.055,.003,x],[.545,.044,.05,.007,x]],tone,7);
      loft(6*s,[[.002,.052,.124,.054,x],[.029,.06,.139,.056,x]],sole,9);
      loft(6*s,[[.028,.061,.138,.055,x],[.057,.06,.136,.054,x],[.104,.051,.078,.011,x],
          [.125,.044,.059,-.004,x]],i===3?0x253846:linen,9);
      loft(2*s,[[1.075,.047,.05,.008,s*.221],[1.147,.055,.059,.005,s*.215],[1.248,.061,.066,.004,s*.199],
          [1.324,.047,.051,0,s*.178]],tone,7);
      loft(2*s,[[1.159,.068,.074,.005,s*.209],[1.256,.073,.078,.005,s*.201],[1.328,.063,.067,0,s*.178],
          [1.361,.026,.036,0,s*.167]],cloth,8,.893);
      loft(3*s,[[.906,.028,.029,.021,s*.234],[1.009,.043,.043,.014,s*.227],[1.112,.046,.052,.008,s*.221],
          [1.144,.036,.042,.008,s*.218]],tone,7);
      loft(3*s,[[.742,.017,.023,.052,s*.232],[.801,.029,.039,.038,s*.233],[.861,.033,.046,.029,s*.235],
          [.923,.029,.03,.021,s*.234]],tone,6)
   }
   loft(0,[[1.339,.057,.052],[1.422,.057,.053,.007],[1.481,.063,.057,.015]],tone,8);
   loft(1,[[1.423,.041,.054,.049],[1.46,.079,.078,.044],[1.534,.103,.108,.029],
          [1.612,.106,.116,.016],[1.668,.093,.099,.002],[1.688,.041,.039]],tone,12);
   loft(1,[[1.479,.082,.084,-.069],[1.564,.111,.108,-.055],[1.638,.121,.129,-.011],
          [1.711,.075,.078],[1.738,.018,.017]],hair,11);
   loft(1,[[1.507,.011,.017,.132],[1.521,.021,.024,.136],[1.564,.011,.013,.129]],tone,6);
   loft(1,[[1.479,.019,.006,.123],[1.487,.027,.008,.127]],i===3?0x583827:0x92534a,6);
   if(i===0)loft(1,[[1.267,.014,.016,-.148],[1.357,.03,.039,-.173],
      [1.476,.046,.035,-.138],[1.567,.049,.039,-.104]],hair,7);
   if(i===2)loft(1,[[1.447,.093,.087,-.057],[1.541,.133,.119,-.055],[1.634,.116,.11,-.017]],hair,10);
   if(i===0||i===1){
     loft(1,[[1.616,.147,.148],[1.629,.211,.219],[1.646,.136,.134],[1.735,.112,.108],[1.751,.017,.016]],i===0?0xc9a76e:linen,12);
     loft(1,[[1.648,.135,.136],[1.677,.13,.127]],pants,11)
   }
   if(i===3)loft(1,[[1.605,.129,.158,.002],[1.63,.138,.198,.043],[1.651,.133,.149,.013],[1.719,.104,.095],[1.756,.017,.027]],0x243d56,10);
   for(let s of [-1,1]){
      loft(1,[[1.555,.012,.006,.122,s*.041],[1.565,.012,.008,.126,s*.041]],0x34251e,5);
      loft(1,[[1.506,.012,.018,.008,s*.102],[1.554,.017,.023,.008,s*.102],[1.569,.008,.011,.006,s*.102]],tone,5)
   }
   if(i!==2){
     loft(0,[[.991,.012,.01,.139,-.151],[1.142,.014,.022,.121,-.041],
              [1.31,.014,.022,.083,.086],[1.365,.014,.015,.026,.13]],0x634939,5);
     loft(0,[[.894,.089,.038,.101,-.142],[1.045,.101,.053,.124,-.139],[1.065,.089,.038,.123,-.139]],0x946347,8)
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
   geo.setAttribute('cut10',new T.Float32BufferAttribute(parts,2));
   geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
   for(const name of ['action10','pelvis10','kneeL10','kneeR10','shoe10']){
      const n=4,attr=new T.InstancedBufferAttribute(new Float32Array(48*n),n);
      attr.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,attr)
   }
   const batch=new T.InstancedMesh(geo,soft,48);
   batch.name='街坊 · 区域人群 '+i;batch.frustumCulled=false;batch.count=0;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
   batch.setColorAt(0,new T.Color());root.add(batch);return batch
 }
 for(let i=0;i<4;i++)background.push(silhouette(i));
 const shadows=Pedestrian10.shadows(root,36,'街坊 · 脚下');
 const obj=new T.Object3D();

 const hues=[0xc06960,0x89a5ae,0xb05260,0x386259,0xf3dfb5,0xa9dcce,0x48557a,0xa46449,0xc79451];
 const dyes=hues.map(k=>new T.Color(k));
 function at(x,z,h,sit=0){
   if(h<4.1&&Greenway10.onTrack(x,z,.627))return NaN;
   let y=supportAt(x,z,h,.39);
   if(!Number.isFinite(y)||abs(y-h)>(z> -200?1.491:.55)||y<.312)return NaN;
   let r=solidAtFoot(x,z,y,.39,1.879,false);
   if(sit===-1?r&&r.kind!=='seat':sit?(!r||r.kind!=='seat'):!!r)return NaN;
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
 // Commercial shifts are separate from hotel and emergency services.
 // These hours schedule only ambient actors. Shelf, booking and order
 // services keep the existing service clock and all original controls.
 const shifts=[
    [362,1223],[503,1181],[538,1176],[391,1357],
    [464,1183],[556,1216],[606,1336],[483,1282]
 ];
 const traffic=[[0,.064],[59,.021],[242,.012],[333,.067],[409,.373],
    [494,.722],[579,.931],[747,1],[897,.894],[1025,.921],[1118,.947],
    [1211,.819],[1292,.54],[1369,.194],[1440,.064]];
 const evening=[[0,.107],[45,.028],[77,0],[329,0],[465,.156],[642,.291],
    [763,.613],[896,.484],[1015,.792],[1108,1],[1225,1],[1310,.743],
    [1352,.502],[1407,.179],[1440,.107]];
 function profile(table,t){
    for(let k=1;k<table.length;k++){
       const [z,b]=table[k];
       if(t<=z){
          const [x,a]=table[k-1],s=clamp((t-x)/(z-x),0,1);
          return a+(b-a)*(s*s*(3-2*s))
       }
    }
    return table[0][1]
 }
 function duty(l,m,street,market){
    if(l.store!=null){
       const [a,b]=shifts[l.store];
       const clerk=l.kind==='店员',lead=clerk?-7:7;
       if(m<a+lead+l.phase*12||m>b-lead-l.phase*14)return false;
       if(clerk)return true
    }
    const lantern=l.x>=839&&l.x<1124&&abs(l.z+500)<63;
    if(lantern){
       if(m>=80&&m<335)return false;
       const visitors=l.kind==='看灯'||l.kind==='挑选纪念品';
       return l.rank<market*(visitors&&m<916?.53:1)
    }
    const airport=l.to?.startsWith?.('airport'),overnight=airport||l.to==='tide'||l.to==='palm';
    if(l.kind==='店员'||l.kind==='点餐'||l.kind==='排队'){
       if(!airport&&(m<396+46*l.phase||m>1287+61*l.phase))return false;
       if(l.kind==='店员')return true
    }
    if(l.sit&&(m<414||m>1347))return false;
    const factor=l.night&&m>1014?1.213:m<527&&l.road&&!l.road.j?1.201:1;
    const threshold=max(overnight?.121:.0,street*factor);
    return l.rank<threshold
 }
 // Re-use only complete, already surveyed stretches. Never connect
 // two curbs across an intersection and never interpolate through a shop.
 function extend(l,x,z,u,v){
    const k=hypot(u-x,v-z);
    if(k<l.k+3.7||k>62||!l.k)return;
    l.long={...l,x,z,u,v,k,dx:(u-x)/k,dz:(v-z)/k,valid:null,long:null,draw:null};
    l.span=max(abs(l.x-x),abs(l.z-z),abs(l.u-u),abs(l.v-v))
 }
 function course(l){
    if(l.long){
       const a=l.long;
       if(!survey(a)){l.long=null;l.span=0;return l}
       return a
    }
    return l
 }
 // A checked short approach belongs to its own bench, not to the
 // promenade. Seated cinema audiences stay seated throughout a show.
 function bench(l){
    if(l.approach!==undefined)return l.approach;
    l.approach=null;
    if(!l.sit||!['休息','会客','聊天'].includes(l.kind))return null;
    const sx=sin(l.face),sz=cos(l.face);
    let limit=.38;
    for(let i=0;i<22;i++){
       const d=.387+.157*i,x=l.x+sx*d,z=l.z+sz*d;
       const h=supportAt(x,z,l.h,.297);
       if(!Number.isFinite(h)||abs(h-l.h)>.137||z< -220&&Roads9.distance(x,z)<.933)break;
       const wall=solidAtFoot(x,z,h,.371,1.879,false);
       if(wall&&!(d<1.09&&wall.kind==='seat'))break;
       if(!wall)limit=d
    }
    if(limit>1.94)l.approach={sx,sz,limit};
    return l.approach
 }
 const S10=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
 function visitSeat(l,t,a){
    const rest=17.3+l.phase*17.83,walk=(a.limit-.38)/.789;
    const leave=rest+1.571,far=leave+walk,back=far+6.318+5.734*l.rank;
    const home=back+walk,end=home+1.847;
    const q=(t+l.phase*end)%end;
    const out=S10(leave,far,q),toward=S10(back,home,q);
    const rise=S10(rest,leave-.313,q)-S10(home+.443,end,q);
    const dist=.38*rise+(a.limit-.38)*(out-toward);
    const yaw=l.face+(l.rank<.5?-1:1)*PI*(S10(far+1.696,back-.081,q)-S10(home-.157,home+.413,q));
    const bend=q>=leave&&q<far?(q-leave)/walk:q>=back&&q<home?(q-back)/walk:0;
    return {x:l.x+a.sx*dist,z:l.z+a.sz*dist,yaw,speed:4.734*bend*(1-bend),chair:1-rise,nearSeat:dist<1.11}
 }
 function schedule(l,t){
   if(!l.k){
      const a=l.sit&&bench(l);
      if(a)return visitSeat(l,t,a);
      const idle=.113*sin(t*.672+l.phase*31)+.067*cos(t*.379+l.phase*17);
      return {x:l.x,z:l.z,yaw:l.face+(l.sit?0:idle),speed:0,chair:l.sit?1:0,nearSeat:!!l.sit}
   }
   const way=course(l),leg=way.k/l.speed;
   const short=way.k<7.2,look=l.kind==='挑选纪念品'||l.kind==='顾客';
   const rest=short?(look?9.17:5.614)+7.92*l.rank:1.929+4.012*l.phase;
   const end=leg+rest,returnTime=rest*(.631+.678*l.rank)+.47;
   const cycle=end+leg+returnTime;
   let f=(t+l.phase*cycle)%cycle;
   const out=f<end;
   if(!out)f-=end;
   const dwell=out?rest:returnTime;
   // Ease only the first and last few decimetres. The velocity on the
   // promenade is steady; the turn happens after stopping to look around.
   const ease=min(.461,.19*leg),s=min(f,leg),d=min(s,leg-s);
   const travel=d<ease?d*d/(2*ease):d-ease*.5;
   const u=(s<leg*.5?travel:leg-ease-travel)/(leg-ease);
   const p=lanePose(way,out?u:1-u);
   const stop=f-leg,peek=S10(0,.571,stop)-S10(dwell-1.42,dwell-.813,stop);
   const turn=S10(dwell-.997,dwell-.036,stop);
   const aim=(l.rank<.5?-1:1)*(.548+.427*l.phase);
   return {x:p.x,z:p.z,yaw:p.yaw+(out?0:PI)+PI*turn+peek*(aim+.071*sin(t)),
       speed:stop>=0?0:l.speed*min(1,d/ease)*leg/(leg-ease)}
 }

 function away(o,x,y,z,r){
   return !o||abs(o.y-y)>1.66||(o.x-x)**2+(o.z-z)**2>=r*r
 }
 function emit(l,t,dt,others){
   if(!l.client&&l.last!=null&&t>l.last&&t-l.last<.293&&l.wait>l.last)l.hold=(l.hold||0)+min(t,l.wait)-l.last;
   const p=l.client?l.client.p:l.stopHere&&t<l.wait?{...l.stopHere,speed:0}:schedule(l,t-(l.hold||0));
   const ground=l.client?p.y:l.road?.grade?.(l.road.orientation?p.x:p.z)??l.h;
   let y=at(p.x,p.z,ground,l.sit?p.nearSeat?-1:0:0);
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
   actor.x=a;actor.y=y;actor.z=b;actor.d=d;actor.yaw=angle;actor.speed=p.speed;actor.chair=p.chair??(l.sit?1:0);
   l.last=t;active.push(actor)
 }
 // The first time a lane appears, prefer a different appearance from
 // people standing next to it. Keep that choice for its entire lifetime:
 // a change of LOD or of the camera must not change a person's outfit.
 function assignLook(s){
   const l=s.l;
   if(l.lookType!==undefined)return;
   const staff=l.kind==='店员'||l.kind==='礼宾';
   let type=l.style;
   let dye=1+Math.floor(8*hash(l.i+153,821));
   if(!staff){
      let cost=1e6;
      for(let j=0;j<4;j++){
         const v=(l.style+j)%4;
         if(j&&(l.client||l.requested))continue;
         let score=j*.051;
         for(const a of active){
            if(a===s||a.l.lookType!==v||abs(a.y-s.y)>2.1)continue;
            const dx=a.x-s.x,dz=a.z-s.z,d=dx*dx+dz*dz;
            if(d<273)score+=1+(273-d)*.0182
         }
         if(score<cost){cost=score;type=v}
         if(score===0)break
      }
      for(let j=0;j<8;j++){
         let repeat=false;
         for(const a of active){
            if(a===s||a.l.dye!==dye||abs(a.y-s.y)>2.1)continue;
            const dx=a.x-s.x,dz=a.z-s.z;
            if(dx*dx+dz*dz<(a.l.lookType===type?224:62)){repeat=true;break}
         }
         if(!repeat)break;
         dye=1+(dye+2)%8
      }
   }
   l.lookType=type;l.dye=staff?4:dye
 }

 function drawOne(s,t,close){
   const {x,y,z,yaw,speed,l}=s;
   const phase=t+l.phase*8;
   const scale=outfits[l.lookType][3]*l.scale,look=l.dye;
   const motion=Pedestrian10.pose(s,l,t,x,y,z,yaw,scale,l.lookType,l.phase,speed,l.sit,s.chair,!!close||s.d<19);
   if(close){
     const a=close.actor;
     Pedestrian10.sync(a,motion);a.root.visible=true;
     const greet=!l.sit&&s.d<3.73&&s.d>1.96&&phase%19.41<1.311;
     const talk=l.wait>t;
     a.pose(phase,speed,greet,s.chair>.51?'休息':'',s.d<2.5?.011:motion.nod,talk);
     Pedestrian10.finish(a,motion,!talk&&!greet,!greet&&!talk);
     if(close.last!==l){
       close.last=l;
       // Keep the original material white. The wardrobe tests base chroma
       // before applying the per-visitor textile pigment.
       for(const m of close.cloth)m.color.set(0xffffff);
       const dye=a.root.userData.visitorDye;
       if(dye)dye.value=look
     }
   }else{
     let o=background[l.lookType],j=o.count++;
     const a=o.geometry.attributes,r=motion.feet[0],q=motion.feet[1];
     obj.position.set(x,y,z);obj.rotation.y=yaw;obj.scale.setScalar(scale);
     obj.updateMatrix();o.setMatrixAt(j,obj.matrix);o.setColorAt(j,dyes[look]);
     a.action10.setXYZW(j,motion.swing,motion.weight,motion.seat,look);
     a.pelvis10.setXYZW(j,motion.hip-.011,motion.hipX,motion.turn,motion.nod);
     a.kneeL10.setXYZW(j,r.kneeY,r.kneeZ,r.y,r.front);
     a.kneeR10.setXYZW(j,q.kneeY,q.kneeZ,q.y,q.front);
     a.shoe10.setXYZW(j,r.angle,q.angle,motion.ankle,motion.rest)
   }
   shadows.draw(motion)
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
 const standby=types.map((name,i)=>makeActor(name,outfits[i],'visitor'));
 function slot(type){
   const actor=standby[type]||makeActor(types[type],outfits[type],'visitor'),cloth=[];
   standby[type]=null;
   if(nearSlots.length===5&&standby.every(a=>!a))standby.length=0;
   actor.root.name='同行旅客';root.add(actor.root);
   actor.root.traverse(o=>{if(o.material?.name==='Hand-sewn linen')cloth.push(o.material)});
   const o={actor,cloth,type,last:null};nearSlots.push(o);return o
 }
 let focus=null;
 const talk=R8.action(0,0,0,2.22,()=>focus?'和'+focus.l.name+'聊聊':'和旅客聊聊',()=>{
   if(!focus)return;
   const {l,x,y,z,yaw}=focus,dest=bySpot(l.to);
   l.wait=state.time+3.64;l.stopHere={x,z,yaw,chair:focus.chair,nearSeat:focus.chair>.0||!!l.sit};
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
             const l=lane(q.id,h?s:offset,h?offset:s,h?t:offset,h?offset:t,{h:q.G,night:!r.j&&i%2===1});
             l.road=r;
             if(n>1){
                const lo=a+(max(0,i-1)+.056)*length/n,hi=a+(min(n-1,i+1)+.944)*length/n;
                extend(l,h?lo:offset,h?offset:lo,h?hi:offset,h?offset:hi)
             }
          }
       }
       if(across[k])a=across[k].cross+across[k].width*.5
     }
   }
   for(const b of q.buildings){
     const home=b.shopPose?.(-5.57,1.85)||{x:-5.57,z:1.85},p=b.at(home.x,home.z);
     stay(q.id,p.x,p.z,b.a+(b.shopAngle||0)*(b.hand||1),p.y,'店员',{night:true}).store=b.kind;
     if((b.no+q.index)%3!==1){
       const u=b.at(.314,5.292),v=b.at(.42,-3.29);
       lane(q.id,u.x,u.z,v.x,v.z,{h:b.F,night:b.no%3===2,kind:'顾客'}).store=b.kind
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
 const options=[],others=[],visibleOrder=[],facing10=new V();
 function update(t,dt){
   focus=null;active.length=0;shadows.reset();
   for(let o of background)o.count=0;
   for(let o of nearSlots)o.actor.root.visible=false;
   const ward=Boroughs10.districtAt(P.x,P.z,67);
   const docks=typeof ShoreLife10!=='undefined'?ShoreLife10.near(P):null;
   const shore=partial9.fieldGuests?.near(P,docks)??docks;
   if(!state.started||state.travel==='wing'&&P.y>(ward?.G||0)+112||!ward&&!shore&&(P.z< -969||P.z>285||P.x>3104||P.x< -487)){root.visible=false;return}
   const simple=liteDevice||fxPreference==='light',limit=simple?16:36,range=simple?57:P.x>850?126:88;
   const time=IslandClock.visual,street=profile(traffic,time),market=profile(evening,time);
   options.length=0;
   if(ward||!shore)for(let l of ward?neighbours(ward):lanes){
     if(abs(l.x-P.x)>range+48||abs(l.z-P.z)>range+48)continue;
     if(abs(l.h-P.y)>max(8,P.y*.9)&&P.y<35||!(t<l.wait||duty(l,time,street,market)))continue;
     const d=hypot(P.x-(l.x+l.u)*.5,P.z-(l.z+l.v)*.5,(P.y-l.h)*.64);
     if(d>range+(l.span||0)||!survey(l))continue;
     const p=l.long?schedule(l,t-(l.hold||0)):l;
     const distance=l.long?hypot(P.x-p.x,P.z-p.z,(P.y-l.h)*.64):d;
     if(distance<range){
        const keep=l.draw&&abs(t-l.last)<.253?1.347:0;
        l.distance=distance-keep-(t<l.wait?8:0);options.push(l)
     }
   }
   if((ward||shore)&&typeof Clients10!=='undefined')Clients10.collect(ward,t,time,range,options,shore);
   options.sort((a,b)=>a.distance-b.distance);
   others.length=0;
   for(const s of Guests9.travellers)others.push(s);
   for(const v of people)if(v.act)others.push(v.act);
   // The soft cap applies only to casual passers-by. Even when the
   // market is quiet a real hotel night shift or an appointment can
   // still use the remaining pool slots.
   const marketView=P.x>835&&P.x<1127&&abs(P.z+500)<61;
   const terminal=P.x>2300&&P.x<3100&&P.z> -238&&P.z<95;
   const load=marketView?market:terminal?.156+.843*street:street;
   const casual=min(limit,Math.ceil(limit*load));
   let walking=0;
   for(let l of options){
     if(active.length>=limit)break;
     if(!l.client&&walking>=casual&&t>=l.wait)continue;
     const count=active.length;
     emit(l,t,dt,others);
     if(!l.client&&active.length>count)walking++
   }
   root.visible=!!active.length;if(!root.visible)return;
   active.sort((a,b)=>a.d-b.d);
   // Reserve the skinning budget for faces actually in front of the
   // camera. Interaction priority below remains actual player distance.
   visibleOrder.length=0;
   const eye=cam.position;
   facing10.set(0,0,-1).applyQuaternion(cam.quaternion);
   const seam=Math.tan(clamp(cam.fov,24,115)*PI/360);
   const cutoff=1/sqrt(1+seam*seam*(1+cam.aspect*cam.aspect));
   for(const s of active){
      assignLook(s);
      const dx=s.x-eye.x,dy=s.y+.934-eye.y,dz=s.z-eye.z;
      const ahead=dx*facing10.x+dy*facing10.y+dz*facing10.z;
      const d=hypot(dx,dy,dz);
      s.lensDistance=min(d,s.d);
      s.visualPriority=d+(ahead+.647<cutoff*d?19:0)-(s.nearAt!==undefined&&t>=s.nearAt&&t-s.nearAt<.254?1.147:0);
      visibleOrder.push(s)
   }
   visibleOrder.sort((a,b)=>a.visualPriority-b.visualPriority);
   let used=0;
   for(let s of visibleOrder){
     let close=null;
     const edge=simple?7.5:fxPreference==='ultra'?14.2:13.1;
     const retain=s.nearAt!==undefined&&t>=s.nearAt&&t-s.nearAt<.254;
     if(s.lensDistance<edge+(retain?.87:0)&&used<(simple?2:4)){
       const type=s.l.lookType;
       close=nearSlots.find(o=>o.type===type&&!o.actor.root.visible);
       // Reserve one slot of every body type before making duplicates.
       if(!close&&nearSlots.length<6&&(standby[type]||nearSlots.length+standby.filter(Boolean).length<6))
          close=slot(type);
       if(close){used++;s.nearAt=t}
     }
     drawOne(s,t,close)
   }
   for(let s of active){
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
     if(o.visible){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;const a=o.geometry.attributes;
        a.action10.needsUpdate=a.pelvis10.needsUpdate=a.kneeL10.needsUpdate=a.kneeR10.needsUpdate=a.shoe10.needsUpdate=true}
   }
   shadows.flush()
 }
 game.tick(update);
 root.visible=false;
 return {update,get count(){return active.length},get close(){return nearSlots.filter(o=>o.actor.root.visible).length},
   get list(){return active.map(({x,y,z,speed,l})=>({x,y,z,speed,lane:l.i,name:l.name,kind:l.kind}))},
   survey:()=>lanes.map(l=>[l.i,l.x,l.z,l.to,survey(l),l.fail])}
})();
