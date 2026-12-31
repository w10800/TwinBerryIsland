// Photo locations are available on request through the travel journal.
// The first playable frame always uses the character's own eyes.
const Lookout=(()=>{

 // At chart height even a full hotel is only a few dozen pixels high.
 // The skyline uses its actual roof and floor footprints, with the same
 // orientation. It is drawn only after the close models have fallen away.
 const roofs10=(()=>{
    const g=R8.group('全岛航拍 · 屋面',scene);
    const seen=new Map();
    for(let a of bounds){
       if(a.kind!=='slab'&&a.kind!=='roof'||a.top<3.1||a.bottom< -1||a.w<1.663||a.d<1.663||
          a.w*a.d<11.29||a.top>265||abs(a.x)>8350||a.z< -8445||a.z>3034)continue;
       const key=[Math.round(a.x*.47),Math.round(a.z*.47),Math.round(a.w*.3),Math.round(a.d*.3)].join(',');
       if(!seen.has(key)||seen.get(key).top<a.top)seen.set(key,a)
    }
    const m=R8.model(g,false);
    for(let a of seen.values()){
       const angle=Math.atan2(a.s,a.c);
       const yy=a.top-.289,h=max(.16,min(4.18,a.top-1.721));
       const colour=a.x< -118&&a.z> -392||a.x>163&&a.x<419&&a.z> -263?0x97765d:
           a.x>148&&a.z<-700?0xc49f73:0xdcd4bc;
       m.panel(a.x,yy-h*.5,a.z,a.w*1.966,h,a.d*1.968,colour,R8.plain,0,[0,angle,0])
    }
    // Long spans correspond to the three public concourses and the two
    // overwater paths. No additional shores or landmarks are invented.
    for(let a of Arcade10.lots){
       let t=a.levels.at(-1);
       m.panel(t.x,t.y*.503,t.z,t.w*.92,t.y*.978,t.d*.92,0x887967,R8.plain);
       m.panel(t.x,t.y+.363,t.z,t.w,1.16,t.d,0xf3e5c4,R8.plain)
    }
    // The same runway, apron and taxi connections at chart scale.
    for(let p of Airport10.surfaces){
       m.panel(p.x,1.919,p.z,p.w,.109,p.d,p.name==='09 / 27'?0x4b5d66:0x81908b,R8.plain)
    }
    const run=Airport10.runway;
    for(let j=0;j<2;j++){
       let x=run.x+(run.w*.5-46)*(j?1:-1);
       m.panel(x,2.013,run.z,35.716,.142,41.28,0xe8e5d5,R8.plain)
    }
    m.panel(2715.5,1.798,-111,467,.075,278,0xb1b3ac,R8.plain);
    m.end();g.visible=false;return g
 })();
 detailCallbacks.push(camera=>{roofs10.visible=camera.position.y>1062});


 const stations=[
   ['月牙湾全景','wheel',[127,71,47],[-63,54,36],47,[163,65,47],[-55,54,46],58],
   ['银涧双瀑','mistLake',[-423,106,-587],[-530,185,-647],77,[-425,107,-583],[-520,173,-639],83],
   ['风过主峰','crestTop',[-643,571,-673],[-689,538,-718],62],
   ['海镜的午后','tide',[418.31,46.5,-473.99],[352.23,36.812,-576.623],55],
   ['海棠与林荫','hospital',[-85,4.8,-408],[-78,7,-443],58],
   ['玻璃温室','hoodGarden',[577,3.41,-641],[577,5,-656],75],
   ['海岸会所','beachClub',[548,5,29],[555,4.4,7],61],
   ['果丘集市','orchardMarket',[386,16,-1172],[380,10,-1201],56],
   ['海峡航标','harborLift',[-89,48,-1058],[-41,20,-1082],51],
   ['汐光集长街','nightGate',[912,4.96,-499],[978,4,-504],65],
   ['榕湾天台','hoodRoof',[577,45.75,-748.2],[561,43.3,-742.2],69],
   ['崖壁与三叠瀑','falls',[-96.317,39.741,61.74],[-149.383,36.94,-49.682],46,[-138,32,36],[-141,31,-51],69],
   ['水幕前方','cave',[-131.414,30.24,-16.4],[-144.3,29.77,-45],69,[-132,25,-10],[-141,21,-44.113],73],
   ['云顶与海岸','peak',[-162.916,112.146,-17.417],[-135.77,61.629,-68.131],66],
   ['山背双线','race',[-162.27,68.784,-154.614],[-143.23,38.441,-78.39],55],
   ['茶舱与落日','wheel',[86,64,45],[-53,59,45],52,[150,61,48],[-53,59,45],64],
   ['蓝莓岸的折桥','coral',[20.8,11.365,48.726],[38,3.182,29.257],53],
   ['水幕后厅','hall',[-146.867,45.811,-63.722],[-141.12,45.51,-60.076],67],
   ['南岸帆影','azurePier',[2589,136,2361],[2437,57,2027],57,[2487,89,2481],[2440,65,2041],69],
   ['光翼高廊','azureBridge',[2462,99,2053.3],[2364,97,2057],62],
   ['泊位与风帆','azureYacht',[2399.67,2.3,2053],[2404.2,4.13,2038.2],71],
   ['临海月澜湾','laguna',[-105,26.6,196],[-59,30.9,123.4],53,[-95,22.3,213],[-59,30,123],66],
   ['潮汐水庭','splashGate10',[179,49,184],[109,5,106],62],
   ['岚湾里长街','cove10',[-317.6,3.435,-87.4],[-341,4.478,-87.3],64],
   ['晴川两岸','canalCitySky',[1130,12,-259],[1076,18,-304],54],
   ['穹顶与回廊','mall',[72.63,3.573,-302],[74,7,-322],67],
   ['云贝航站楼','airportHall',[2755,35,99],[2690,8,0],58,[2725,19,129],[2701,9,-28],58],
   ['晴川快线','airportRailCity',[1272,11.45,-165],[1322,12,-164],70],
   ['湖边天文台','starLens100',[3879.85,10.543,-2824.672],[3862.772,2.18,-2812.213],52],
   ['望星湖星空','starLens100',[3865.241,2.887,-2815.2],[3864.331,3.688,-2818.654],63],
   ['镜山湖晚霞','skipStone100',[-4789.859,2.571,-2998.928],[-4831.175,2.31,-3019.282],66],
   ['潮声石窟','grottoPool',[-1241,159.2,-708.4],[-1223,161,-711.1],69],
   ['银涧上空','mistLake',[-372,243,-480],[-649,286,-703],61],
   ['海火与长桥','azureDeck',[2304,12,2191],[2440,16,1993],68],
   ['云翼双塔','citywork_podium',[5492,82,-612],[5536,66,-746],57,[5539,79,-580],[5536,69,-746],55],
   ['云翼商廊中庭','citywork_podium',[5533.97,20.548,-731.94],[5537.34,25.288,-750.72],69],
   ['晴川跨街连廊','citystep_twin',[2155,96,-773],[2104,52,-982.3],54,[2114,93,-649],[2102,66,-983],68],
   ['会展城立交','wardbay',[3104,103.734,-952],[3184,4.734,-1134],65],
   ['风帆客舍','brisa',[7072.218,23.508,-829.574],[7096,19.848,-878],46,[7070,28.5,-764],[7096,19.848,-878],58],
   ['栖霞别院','ibis',[-1845.06,33.998,1465.01],[-1874,30.46,1416],46,[-1864,30,1518],[-1874,30.46,1416],60],
   ['港湾星门','cityhead_podium',[6178,209,-4199],[6222,199,-4339],61,[6214,211,-4156],[6222,193,-4339],61],
   ['月轮与苇屿','starReed10',[4009,217,-2742],[3804,9,-3134],54,[3736,255,-2530],[3819,9,-3093],69],
   ['星环天台','starDial10',[3890,30,-3308],[3890,34,-3330],66,[3890,30,-3297],[3890,34,-3330],74],
   ['星辉岩厅','passCave10',[-770.51,58.39,-1038.81],[-751.92,61.28,-1043.94],76],
   ['云贝天窗','airportHall',[2838,272,201],[2700,14,-62],47,[2735,334,447],[2700,14,-62],67],
   ['澜心洲 · 一江两岸','pearlAquarium10',[4669,116,-1243],[4408,14,-1046],56,[4569,123,-1224],[4435,17,-1045],61],
   ['汀月桥与海洋馆','pearlNorthArch',[4410,28,-1234],[4435,18,-1073],56,[4427,27,-1186],[4435,18,-1045],59],
   ['栖光号码头','pearlCruiseIsle',[4567,18,-1156],[4558,4.41,-1101],53],
   ['云帆花埠','pearlAvenue10',[4435,78,-1132],[4426,67,-1342],47],
   ['风筝岛与小拱桥','pearlKite10',[3936,77,-879],[4122,6,-994],54],
   ['流晶西坡全景','jadeWestView1',[4667,191,-3339],[5356,67,-3037],53],
   ['暮光花街','jwD1',[4852,82,-3165],[4834,42,-2998],55],
   ['星汀泊台','jadeWestView2',[4582,66,-3242],[4879,16,-3338],51],
   ['飞汀湾双帆','sqA1',[5600,176,-1348],[5401,88,-1012],51,[5453,124,-1312],[5444,112,-1013],62],
   ['商场悬帆天井','sqA1',[5446.41,18.461,-1027.83],[5443.684,26.314,-1013.415],68],
   ['三十二楼弧桥','sqA1',[5457.41,140.906,-1013.386],[5432.733,141.267,-1015.19],69],
   ['合瓣水台','flowerAxis10',[3762,54,-1374],[3785,23,-1419],62,[3781,47,-1355],[3788,27,-1414],65],
   ['江畔礼堂','sqB3',[5555.883,31.634,-1001.001],[5559.399,33.96,-1015.948],69],
   ['澜江西口','riverWest10',[444,10.7,-1687],[463,2.2,-1665],58],
   ['澜江入海','riverEast10',[8308,14,-1658],[8289,2,-1681],58],
   ['归帆步行桥','sailWalk10',[-3923,56,521],[-3905,26,570],56],
   ['蝶汀谷 · 花溪','valeWing',[-3591.7,87,68.4],[-3670.3,1.81,16],68],
   ['柳叶桥下','valeDrift',[-3680.072,3.41,-36.177],[-3679.43,2.198,-33.225],61],
   ['林梢风铃','valeNest',[-3735,14,-5],[-3722,11,-18.317],58],
   ['月溪柴窑','meadowG04',[-2011.395,130.49,-1394.112],[-2004.237,130.645,-1398.558],62],
   ['帆影星盘','meadowG31',[-4955.252,32.406,147.793],[-4962.447,29.406,156.229],59],
   ['听岚斜梯','inclineRidge10',[5442,154,-3154],[5395,85,-3209],61],
   ['珊瑚月影剧场','meadowG23',[-4470.135,18.67,464.227],[-4462.97,15.67,455.765],59],
   ['风翼观机园','airportOverlook10',[1727,42,365],[1762,8,307],64,[1735,71,418],[1762,11,304],71],
   ['铜燕与远廊','airportOverlook10',[1758.22,3.988,315.24],[1763.14,5.508,312.37],67],
   ['月溪里 · 水纹花汀','cityriverbend_grove',[-2272.65,131.46,-2067.94],[-2265.24,130.3,-2078.62],58],
   ['星环湖畔 · 苇岸花屋','citylake_grove',[2816.57,49.56,-1841.32],[2804.13,48.4,-1837.56],58]
 ];
 function compose(id,t,pan=0,tilt=0,zoom=1){
   const [title,dest,p,target,f,phone,aim,vf]=stations[id],vertical=innerWidth/innerHeight<.963&&!!phone;
   let eye=new V(...(vertical?phone:p)),aimV=new V(...(vertical?aim:target)),a=vertical?vf:f;
   let shifting=id===0?1:0;
   eye.x+=shifting*3.158*sin(.119*t);
   eye.y+=shifting*.977*sin(.193*t);
   eye.z+=shifting*3.182*sin(.086*t+.4);
   const dir=aimV.clone().sub(eye);
   let yaw=Math.atan2(dir.x,-dir.z),pitch=Math.atan2(dir.y,hypot(dir.x,dir.z));
   if(id===0&&!vertical)a=max(a,min(67,48.6*1.743/cam.aspect));
   if(vertical)a-=7.5;
   Trips.camera(...eye.toArray(),yaw+pan,pitch+tilt,clamp(a/zoom,21,83))
 }
 function show(){
   if(state.full)return;
   state.started=true;state.third=false;forcedView=null;state.localAvatar=false;
   optics.reset();
   const query=new URLSearchParams(location.hash.slice(1));
   const target=query.get('visit'),place=query.get('place');
   if(!NET&&query.has('bay')&&BayDirectory103.openLink(query.get('bay')))return;
   if(NET)return;
   if(query.has('road')&&RoadViews103.open(query.get('road')))return;
   // Public offline links only select a documented place or a floor. No
   // purchase, financial action or registration can be initiated by a URL.
   if(query.has('city')&&partial9.cityGuide104){
      const cities=partial9.cityGuide104,k=query.get('city');
      if(!k){cities.open();return}
      const o=cities.get(k),n=query.get('floor');
      if(o){
         const wing=(query.get('wing')||'').toUpperCase();
         const i=n==null?-1:o.levels.findIndex(f=>String(f.n)===n&&(!wing||f.wing===wing));
         if(n!=null&&i===-1){cities.open('',0,k);return}
         const shop=query.get('shop');
         if(o.mall&&shop&&i>=0){
            const floor=o.levels[i],store=floor.owned.find(t=>t.id===shop);
            if(!store){cities.open('',0,k);return}
            const row=CityWalk104.arrival(o,floor,store);
            cities.pin(row);if(cities.visit(row.id))return
         }
         if(cities.visit(k,i,o.art&&query.has('view')?'lens':''))return
      }
   }
   // Offline atlas links refer only to the same public landmarks offered
   // by the map. Normal floor, occupancy and hotel access rules apply.
   if(place&&atlasOrder.includes(place)&&bySpot(place)){
      const n=query.get('door');
      if(n&&Boroughs10.visitNumber(place,n))return;
      if(query.has('gallery')&&Galleria10.fromAlbum(place,query.get('gallery')))return;
      warpTo(place,{silent:true})
   }
   else if(target&&Trips.list.some(([id])=>target===id))Trips.show(target)
 }
 function start(id=0){
   if(state.full)return;
   if(Trips.active)Trips.leave(true);
   if(state.ride||state.boat||state.travel||state.airborne||game.subsea())warpTo('start',{silent:true});
   let s={kind:'scenic',title:'双莓岛 · 实机取景',id,zoom:1};
   function next(d){
     s.id=(s.id+d+stations.length)%stations.length;s.pan=s.tilt=0;s.zoom=1;optics.reset()
   }
   s.buttons=[
     ['KeyA','上一景',()=>next(-1)],['KeyD','下一景',()=>next(1)],
     ['KeyR','选景',()=>Trips.pick('实机取景','切换到岛上机位。按 Q 到附近步行，按 E 留影。',
       stations.map(([name,dest],k)=>[String(k+1).padStart(2,'0')+'　'+name,bySpot(dest)?.name||'实机取景',()=>next(k-s.id),k===s.id]))],
     ['KeyC',()=>['换粉霞','换紫霞','换金霞','回晴天'][state.dark?state.sky:0],()=>switchSky(state.dark?(state.sky+1)%4:1)],
     ['KeyQ','去现场',()=>{let k=stations[s.id][1];Trips.leave(true);warpTo(k)}],
     ['KeyE','留张照片',()=>Trips.snapshot(stations[s.id][0]+' · '+IslandClock.name()),'main']
   ];
   s.tick=(dt,j)=>{
      s.zoom=clamp(s.zoom*Math.exp(j.v*dt),.74,2.75);
      Trips.status((s.id+1)+' / '+stations.length+'　'+stations[s.id][0],touchMode?'拖动环顾　·　点画面切换远近':'拖动环顾　·　W / S 变焦　·　P 导出高清照片')
   };
   s.lens=t=>compose(s.id,t,s.pan,s.tilt,s.zoom);
   s.tap=()=>{s.zoom=s.zoom===1?1.694:1};
   Trips.begin(s);return s
 }

 // Continuous, user-controlled overhead view. The visitor stays where they
 // were until explicitly choosing a nearby landmark or a safe landing.
 function survey(){
   if(Trips.active||state.ride||state.boat||state.airborne||game.subsea()||state.travel){
     if(state.modal)closeSheet();
     toast('先在岸上站稳，再打开全岛航拍。');return
   }
   const back={near:cam.near,far:cam.far,nav:state.nav};
   let x=-115,z=-2805,turn=0,pitch=1.532,distance=1,target=1,mode=0;
   let frameX=-115,frameZ=-2805;
   const centre=new V(),eye=new V();
   function ground(x,z){return max(0,groundY(x,z),Ridge.height(x,z),Massif.height(x,z),Orchard9.height(x,z))}
   const choose=()=>{
     if(!inLagoon(frameX,frameZ)){Trips.status('远海没有落点','把取景框移回岸边，或按 Q 返回。');return}
     const h=surfaceAt(frameX,frameZ,ground(frameX,frameZ)+.387);
     const loc=safeSite(frameX,frameZ,h,false,5.732,state.peer);
     if(!loc){toast('正下方是陡坡或建筑。请稍微移动，再试一次。');return}
     const free=loc;
     customSpot={id:'pin',name:'航拍落点',x:free.x,z:free.z,level:free.y,r:3.23,desc:'航拍时在岛上选中的位置。'};
     Trips.leave(true,{x:free.x,z:free.z,y:free.y,yaw:turn,pitch:-.087});
     state.nav='';state.warp++;toast('抵达航拍落点')
   };
   function zoom(v){target=clamp(target*Math.exp(v),.00383,1.086)}
   const home=()=>{x=-115;z=-2805;turn=0;pitch=1.532;target=1};
   const wheel=e=>{if(Trips.active===s&&!state.modal){e.preventDefault();zoom(clamp(e.deltaY*.00136,-.44,.44))}};
   const s={kind:'survey10',title:'双莓岛 · 自由航拍',pad:true,exit:null,
     buttons:[['KeyC',()=>mode?'平移':'转动',()=>mode=1-mode],
       ['KeyR','全岛',home],['KeyF','留影',()=>Trips.snapshot('澜江与山城 · 航拍')],
       ['KeyE','在此落地',choose,'main'],['KeyQ','返回',()=>Trips.leave(true)]],
     enter(){
       canv.addEventListener('wheel',wheel,{passive:false});
       document.body.classList.add('survey10');
       s.lens();s.tick(0,{h:0,v:0})
     },
     tick(dt,j){
        zoom(-dt*1.139*j.v);turn+=dt*j.h*.672;
        distance=L10(distance,target,dt,6.948);
        frameX=L10(frameX,x,dt,12.7);frameZ=L10(frameZ,z,dt,12.7);
        const title=frameX< -121?'草莓岛':frameX>161?'蓝莓岛':'双莓岛';
        const alt=cam.position.y;
        Trips.status((distance>.82?'双莓岛':title)+'　·　'+Math.round(alt)+' m',
          touchMode?(mode?'右手拖动转向，摇杆前后变焦':'拖动平移，摇杆前后变焦'):(mode?'拖动旋转，滚轮或 W / S 变焦':'拖动平移，滚轮或 W / S 变焦'))
     },
     spin(dx,dy){
        if(!dx&&!dy)return;
        if(mode){
           turn+=dx;pitch=clamp(pitch+dy,.852,1.553)
        }else{
           const extent=max(63,distance*12770)*.742;
           x=clamp(x+extent*(-dx*cos(turn)-dy*sin(turn)),-8510,8270);
           z=clamp(z+extent*(-dx*sin(turn)+dy*cos(turn)),-8580,2990)
        }
     },
     drag(u,v,dx,dy){
        const k=2.437/max(320,canv.clientHeight);
        s.spin(dx*k,-dy*k)
     },
     lens(){
       const aspect=cam.aspect;
       const viewAngle=clamp(56+42*max(0,1.284-aspect),50,95);
       const base=max(6048,8674/aspect)/Math.tan(viewAngle*rad*.5);
       const range=base*distance;
       const h=ground(frameX,frameZ);
       const focusY=h*(1.-R8.smooth(.171,.827,distance));
       centre.set(frameX,focusY,frameZ);
       const x1=frameX-range*cos(pitch)*sin(turn),z1=frameZ+range*cos(pitch)*cos(turn);
       const margin=airspace.clearance(x1,z1);
       const altitude=max(focusY+range*sin(pitch),Number.isFinite(margin)?margin+12.711:0,39.42);
       eye.set(x1,min(30600,altitude),z1);
       cam.position.copy(eye);cam.fov=viewAngle;
       cam.near=clamp(.026*eye.y,.61,543);cam.far=max(7168,eye.y*3.448);
       cam.lookAt(centre);cam.updateProjectionMatrix();cam.updateMatrixWorld();
       optics.focus(0,0)
     },
     free(){
       canv.removeEventListener('wheel',wheel);document.body.classList.remove('survey10');
       cam.near=back.near;cam.far=back.far;cam.updateProjectionMatrix();
       state.nav=back.nav;sea.scale.set(1,1,1);optics.reset()
     }
   };
   function L10(a,b,dt,k){return a+(b-a)*(1.-Math.exp(-k*dt))}
   return Trips.begin(s)
 }

 return {show,start,stations,survey}
})();
