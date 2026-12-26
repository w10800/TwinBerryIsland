window.enterHood=()=>{state.started=true;state.full=false;state.peer=null;state.joined=false;state.time=24;state.dark=false;state.travel=''};
window.hoodActions=()=>{
 let swimChecks=0,checks=0,failed=[],rides=0,rest=0,entrances=0,services=0;
 const check=(q,...v)=>{checks++;if(!q&&failed.length<32)failed.push(v)};
 const {D10:d}=Quarters9;
 const placeAt=q=>{place(q.x,q.z,q.yaw??0,-.06,q.y);d.approach(.51,true);discover()};
 for(const h of d.blocks){
   check(Quarters9.visit(h.record.id),'地址',h.record.code);discover();
   const entrance=state.nearest;
   if(entrance?.label?.toString().includes(h.record.code))entrances++;
   else check(false,'门厅入口',h.record.code,String(entrance?.label));
   for(const f of h.levels){
     if(h.type==='apartment'){
       placeAt(f.landing);
       const a=state.nearest;
       if(!a?.label?.toString().includes('电梯')){check(false,'门厅电梯',h.record.code,f.level,a?.label);continue}
       interact();
       const choices=document.querySelectorAll('#content .outingRows button');
       check(choices.length===h.levels.length-1,'楼层数',h.record.code,f.level,choices.length);
       const target=f.i?h.levels[0]:h.levels.at(-1);
       choices[0]?.click();waitRide10(true);
       check(!state.modal&&abs(P.y-target.y)<.217&&!solidAtFoot(P.x,P.z,P.y),'电梯出口',h.record.code,f.level,P.y);
       if(state.modal)closeSheet();rides++
     }
     for(let n of f.notes){
       if(!n.sit){
         placeAt(n);
         let ok=state.nearest?.label===n.label;
         if(!ok)for(let i=0;i<12&&!ok;i++){
           const x=n.x+.476*cos(i*PI/6),z=n.z+.476*sin(i*PI/6);
           if(solidAtFoot(x,z,n.y))continue;
           placeAt({...n,x,z});ok=state.nearest?.label===n.label
         }
         check(ok,'服务触发点',h.record.code,f.level,n.label,state.nearest?.label);
         if(ok)services++;
         continue
       }
       placeAt(n);
       let near=state.nearest;
       if(!near||near.label!==n.label){
         check(false,'坐卧触发点',h.record.code,f.level,n.label,String(near?.label));continue
       }
       interact();
       if(Trips.active?.kind!=='hoodRest'){
         check(false,'起居互动',h.record.code,f.level,n.label);continue
       }
       Trips.tick(.58);Trips.press('KeyC');Trips.lens(state.time,.01);
       check(cam.position.toArray().every(Number.isFinite),'镜头',h.record.code,f.level);
       Trips.press('KeyE');
       check(!Trips.active&&hypot(P.x-n.x,P.z-n.z)<.03,'起身',h.record.code,f.level);rest++
     }
   }
 }
 for(const p of d.pools)for(const seat of [0,1]){
   state.seat=seat;placeAt(p.approach);
   check(state.nearest?.label.includes('下水'),'泳池按钮',p.id);
   interact();
   check(Trips.active?.kind==='hoodPool','开始游泳',p.id);
   if(Trips.active?.kind!=='hoodPool')continue;
   for(let j=0;j<24;j++)Trips.active.tick(.066,{h:j>13?.67:0,v:1});
   check(P.z>p.z-.789&&P.z<p.z+p.d/2,'池内游动',p.id);
   Trips.press('KeyC');Trips.lens(42,.05);Trips.cast(42,.05);
   check(cam.position.toArray().every(Number.isFinite),'泳池镜头',p.id);
   if(seat===0)Trips.press('KeyE');else Trips.leave();
   check(abs(P.y-p.y)<.29&&!Trips.active&&!solidAtFoot(P.x,P.z,P.y),'上岸',p.id);
   swimChecks++
 }
 state.seat=0;
 let landmarks=0;
 for(const id of Object.keys(Trips.placeList).filter(k=>k.startsWith('hood'))){
   const p=Trips.placeList[id];
   for(let seat of [0,1]){
     const q=warpSite(id,seat);
     check(q&&hypot(q.x-p.x,q.z-p.z)<1.75&&abs(q.y-p.y)<.041&&!blocked(q.x,q.z,q.y),'榕荫里地图落点',id,seat,q?.y,p.y);
     landmarks++
   }
 }
 for(let [x,z,h,label] of [[617,-445,1.8,'南庭'],[577,-637.43,1.78,'温室'],[686,-517,1.8,'洗衣']]){
   check(!blocked(x,z,h)&&blocked(x-5,z,h)&&blocked(x+5,z,h),'原入口和玻璃',label)
 }
 for(let i=0;i<5;i++){
   placeAt({x:686+18*i,y:1.8,z:-522.067});
   check(!!state.nearest&&state.nearest.label.toString().includes(['洗衣','花','造型','食堂','健身'][i]),'原社区服务',i,state.nearest?.label)
 }
 for(let up of [true,false]){
   placeAt({x:578,z:up?-723.6:-730.4,y:up?1.686:44.12});
   check(state.nearest?.label.includes('观景梯'),'原电梯入口',up);
   interact();check(Trips.active?.kind==='hoodLift','原电梯',up);
   if(Trips.active?.kind==='hoodLift'){Trips.press('KeyE');check(abs(P.y-(up?44.12:1.686))<.01,'原始观景层',up)}
 }
 const attendant=people.find(q=>q.name.startsWith('可欣'));
 if(attendant){
   placeAt({x:attendant.x,y:1.806,z:attendant.z+.85});
   check(state.nearest?.label.includes('可欣'),'接待员路线',state.nearest?.label)
 }
 return {checks,failed,rides,rest,entrances,services,swimChecks,landmarks}
};
window.hoodShot=(key,q)=>{
 const shots={
   gallery:['H03',0,-.431,3.258,1.615,-.579,-.084,76,907],
   frontDesk:['A03',0,-4.145,-1.166,1.627,-.467,-.112,72,862],
   poolSwim:['A03',20,5.573,-6.212,1.722,0,-.089,64,871],
   poolDay:['A03',20,6.293,-4.936,2.837,-3.117,-.234,69,881],
   roofDusk:['A03',20,-4.921,5.322,1.678,1.152,-.048,65,1063],
   clubDawn:['A03',12,-.186,4.921,1.65,-.931,-.094,65,380],
   guestRoom:['A03',11,-2.427,3.738,1.428,-.992,-.165,69,867],
   heroLobby:['A03',0,-1.083,.369,1.566,-.972,-.046,66,891],
   suiteKitchen:['A03',11,1.348,5.216,1.648,.873,-.111,69,839],
   courtPath:['H01',0,3.04,15.317,1.658,-.097,.051,67,839],
   lantern:['D07',0,-1.23,11.853,1.618,.052,.042,73,1129],
   atHome:['H03',0,.259,4.276,1.588,-.96,-.144,79,828],
   skylineAir:[null,0,667,-661,34,-.441,.09,67,1050],
   veranda:['A03',12,.083,1.82,1.598,-2.217,-.051,67,866],

   roofPool:['A03',20,-.768,-4.432,2.117,2.351,-.124,70,819],
   roofPoolDusk:['A03',20,-.769,-4.417,2.056,2.361,-.151,73,1067],
   roofLounge:['A03',20,.377,5.114,1.689,-.857,-.082,69,874],
   roofTea:['A03',20,-8.38,1.863,1.605,1.968,-.154,69,872],
   poolEdge:['A03',20,6.008,-5.212,2.427,-3.013,-.168,70,844],
   skyGarden:['A03',12,-1.673,4.069,1.581,-.961,-.038,72,819],
   entryArt:['A03',11,.357,-3.386,1.618,2.575,-.028,69,918],
   suiteDusk:['A03',11,.316,7.582,1.518,-.671,-.046,68,1087],
   dayBed:['A03',11,-3.416,-4.186,1.445,-.394,-.087,66,881],
   suiteCoffee:['A03',11,-3.418,2.131,1.406,-2.146,-.136,61,865],
   roomBath:['A03',11,2.682,-5.986,1.599,.721,-.126,69,909],
   deckSeat:['A01',8,-1.731,7.437,1.564,-1.972,-.067,65,831],
   northPorch:['A03',0,5.418,23.41,2.287,-.201,.169,66,839],
   lane:['D08',0,6.857,16.382,1.684,-.654,.064,72,889],
   courtShade:['H14',0,-5.3,12.846,1.558,.348,.032,70,873],
   courtLane:['H06',0,1.44,14.213,1.536,-.186,.028,70,853],
   towerCity:[null,0,680,-627,57,.051,-.077,63,848],
   towerApproach:[null,0,581,-675,4.3,.536,.417,71,860],
   towers:[null,0,563,-582,62,.094,-.089,48,869],
   approach:[null,0,607,-682,9,.311,.378,71,868],
   streetscape:[null,0,680,-626,19,.298,.209,63,850],
   garden:[null,0,538,-617,12,.141,.118,66,908],
   bay:[null,0,603,-373,114,.039,-.223,55,1033],
   town:['D04',0,-.3,19.8,1.54,.137,.128,69,874],
   steps:['D04',0,-.117,5.913,1.56,-.499,.072,72,864],
   courtyard:['H01',0,4.34,19.8,1.62,-.136,.04,73,846],
   private:['H03',0,-1.216,4.089,1.548,-.889,-.138,69,893],
   foyer:['A03',0,.127,14.622,1.64,.007,.011,72,860],
   lobby:['A03',0,1.7,8.382,1.714,.387,-.095,69,878],
   club:['A02',0,.11,6.468,1.63,-.619,-.079,68,860],
   suite:['A03',11,.066,7.152,1.518,-.676,-.084,68,850],
   entry:['A03',11,.061,-6.584,1.576,3.032,-.068,72,858],
   scene:['A03',11,-1.051,1.104,1.539,-2.201,-.096,69,870],
   living:['A03',11,-2.986,3.846,1.453,-.715,-.137,69,845],
   reception:['A03',0,.229,6.597,1.578,-.578,-.074,65,852],
   receptionNear:['A03',0,-2.614,1.617,1.578,-.713,-.076,69,860],
   lobbyDusk:['A03',0,.123,6.588,1.558,-.517,-.072,65,1104],
   island:['A03',11,1.011,6.373,1.562,.732,-.125,67,780],
   bath:['A03',11,2.278,-4.568,1.575,.719,-.145,67,818],
   insideRow:['D04',0,-1.613,5.782,1.553,.561,-.119,74,862],
   orchard:['H03',0,-2.434,3.389,1.57,-.761,-.119,68,848],
   cover:['H06',0,3.339,20.619,1.547,-.209,.034,68,863],
   wind:['B03',6,-11.615,2.082,1.55,.291,-.096,70,838],
   bed:['A03',11,-2.482,-2.849,1.589,-.473,-.138,67,854],
   sky:['A03',12,-1.861,-3.991,1.693,-2.631,-.122,69,999],
   skyDusk:['A03',12,-1.861,-3.991,1.693,-2.631,-.122,69,1080],
   roof:['A03',20,1.617,-4.643,1.64,2.474,-.024,70,933],
   dusk:[null,0,676,-656,17,.234,.253,64,1074],
   twilight:[null,0,565,-584,58,.074,-.068,49,1114],
   terrace:['A03',11,1.352,10.221,1.633,-2.352,-.054,72,864]
 };
 if(!shots[key])throw Error('没有这个机位 '+key);
 const [name,l,x,z,y,yaw,pitch,fov,time]=shots[key];
 const d=Quarters9.D10;
 const p=name?d.point(d.blocks.find(h=>h.record.code===name).levels[l],x,z,y,yaw):{x,z,y,yaw};
 IslandClock.send({minutes:time,rate:0},false,true);
 fxPreference=q;resFactor=1;state.time=48;state.nav='';state.peer=null;
 if(Trips.active)Trips.leave(true);
 if(state.modal)closeSheet();
 place(p.x,p.z,p.yaw,pitch,p.y-1.63);
 Trips.camera(p.x,p.y,p.z,p.yaw,pitch,fov);d.approach(.5,true);
 ren.setPixelRatio(1);ren.setSize(innerWidth,innerHeight,false);
 ticks.forEach(f=>f(48,.018));
 if(key==='poolSwim'){
   const v=d.pools.find(v=>v.id==='hoodA03');
   place(v.approach.x,v.approach.z,PI,0,v.y);discover();interact();Trips.tick(.061);
   Trips.press('KeyC');Trips.lens(48,.014)
 }
 actorsUpdate(48,.13);Trips.cast(48,.13);lighting(48,.018);
 optics.reset();ren.info.autoReset=false;ren.info.reset();optics.frame();
 let bytes=0,assets=0,seen=new Set();
 Quarters9.root.traverse(o=>{
   if(!o.isMesh||!o.geometry||seen.has(o.geometry))return;
   seen.add(o.geometry);assets++;
   for(let a of [...Object.values(o.geometry.attributes),o.geometry.index])if(a)bytes+=a.array.byteLength
 });
 const r=ren.info.render;
 return {image:canv.toDataURL('image/jpeg',.946).split(',')[1],
   details:[r.calls,r.triangles,d.shells.size,d.suites.size,assets,(bytes/1048576).toFixed(2)]}
};
