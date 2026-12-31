// Run with Node.js and Playwright after build.py. Only the disposable
// browser page exposes the audit hooks. Every purchase group has a fresh,
// offline profile and uses the same island code as the self-contained build.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8');
const source=process.env.HTML?fs.readFileSync(path.resolve(process.env.HTML),'utf8'):read('../../双莓岛_一起度假.html'),end='})();</script></body>';
const groups={
 interiors1042:['checkCityGuide104','checkCityWalk104','checkForms10','checkShoreStudio1042','lakeside10','checkBlockLife10','checkAirService1042','checkCentralStudios1042','checkCivicRooms1042','checkRiverRooms1042','checkPromenade1042','galleriaRooms1042Check'],
 controls104:['checkControl104','checkCityGuide104'],
 streets104:['checkStreetOrder104','checkStreetAccess104','checkStreetRooms104','checkAirConcourse104','checkCityWalk104'],
 arcades104:['checkArcade104','checkArcadeDirectory104','checkArcadeReading104'],
 platform104:['checkPlatform104'],
 travel104:['checkCar104','checkCourt104','checkBusHall104','checkCave104'],
 city104:['checkPodiumOffices104','checkRiverOffices104','checkTowerKits104','checkPearlRooms104'],
 jobs104:['checkCityJobs104'],
 homes104:['checkResidence104'],
 public104:['checkPublic104'],
 signs103:['checkRoundSigns103'],
 boulevards:['checkBoulevard10','checkGalleriaApron10'],
 apron103:['checkA3Yield103'],
 airport44:['checkAirportRotary44'],
 lobby103:['checkWindowSet103','checkRoadVisits103'],
 landings103:['checkMajor40','checkArcTravel40','checkRoadSeams103'],
 galleria:['checkGalleria10','checkGalleriaTrips10','checkGalleriaPaths10','checkGalleriaRoofs10'],
 galleriaShops:['checkGalleriaShops10'],
 underpass:['checkGalleriaPassage10'],
 aerial:['checkHorizon10','checkCanopyRange10','checkForestShade10'],
 streaming:['checkForms10'],
 artkarst:['checkKarstWell10','checkKarstHydro10'],
 leaf103:['checkLeafCare103'],
 suites103:['checkCrescent103','checkBayLinen103','checkSuiteJoinery45'],
 materials103:['checkPatisserie103','checkStills103','checkGoods36','checkTextiles103','checkReeds103','checkBank103'],
 books103:['checkPaperShelf103'],
 cinema103:['checkFilmHarbor45'],
 wharf103:['checkWharfStack103','checkWharfDesign103','checkWorkdesk36','checkPortsideRooms103'],
 tour103:['checkBayDirectory103','checkBayStudios103','checkDeskRoom103','checkTeaRoom103'],
 facade103:['checkFacade103','checkWharfStack103','checkSuiteArt103'],
 dates103:['checkWaterDate103','checkMoonDates103'],
 craft103:['checkTideRooms103','checkTideDepartments45','checkVillaKeys103','checkGardenVillas103'],
 shore103:['checkWaterStudio10','checkStudyActions10'],
 pass103:['checkKiteApproach103'],
 innExtra:['checkFieldBorders10','checkClearPanes10','checkInnCraft10'],
 contact103:['checkInteraction10','checkBeachPosture10'],
 alcoves103:['arcade10','checkAlcoves103'],
 teams103:['checkCounterRoles103','checkCounterGallery103','checkCounterLegacy103'],
 court103:['checkDining103','checkBeach10'],
 site103:['checkClub103','lagoonAudit103','checkRoadSeams103'],
 artaqua:['checkAqua10','checkReefHabitat10'],
 arttram:['checkTramFit10', 'checkTramDeck10', 'checkTramRoad10'],
 artcabins:['checkCabins10'],
 artairport:['checkAirfield102','checkExpressTrees10'],
 artlake:['checkLakeReeds10'],
 artwakes:['checkWash10'],
 artshops:['checkDisplays10','checkFreshStock103'],
 artdoors:['checkDoors10', 'checkMallDoors10'],
 artpicnic:['checkPicnicDetails10'],
 arthousing:['checkHousing102'],
 artstreets:['checkStreetSignals10'],
 artroads:['checkReefGate10'],
 artskybus:['checkSkybus10'],
 artsuites:['checkSuiteLife10'],
 artcrowd:['checkMarketLight10','checkCrowdRhythm10'],
 artwaterfall:['silverCatchment','falls103'],
 directory:['checkDoorIndex10'],
 sounds:['checkSound10'],
 atlas:['landmarks10','checkWildMap10','checkStreetGuide10','checkDirectoryPixels10'],
 meadow:['checkFieldGuests10','checkMeadowShortcuts10','checkMeadowLines10','checkMeadowAccess10','checkMeadowSport10','checkMeadowBotany10','checkMeadowRide10','checkMeadowWorkshop10','checkMeadowPicnic10'],
 wild:['checkGardenWalks10','checkSongbirds10','checkAnchorPlants10','valeCheck10','checkSward10','checkAirfield10','checkAirportOverlook10'],
 mirrors:['reflection10','checkVisibleWorld10','checkPoolViews103'],
 connections:['itineraries10','network10'],
 riverbank:['checkQuayJunctions10','checkPearlBanks10','checkPearlParks10','checkPearlCruise10','checkVesselTea42','checkBridge45','checkPearlNetwork10'],
 riverfront:['checkPearlA10','checkPearlB10','checkPearlD10','checkPearlP10'],
 terraces:['checkIncline10','checkJadeWest10','checkJadeAB10','checkJadeCD10','checkJadeE10','checkJadeP10','checkJadeLinks10'],
 cove:['arcade10','jetflight10','bay10','slides10','tide10','water10','palms10','lugeClearance10','diorama10','skyline10'],
 villas:['villa-walk10','villa-links10','villa-close10','villa-pair10'],
 inn:['innCheck10'],
 podium:['podium10'],
 hotel:['bay-routes','bay-hotel','bay-suiteAct','bay-heads','bay-cordial','court10','bay-shoreMenu'],
 entrances:['checkCourtLight10','checkBay102', 'checkLodge', 'checkGateway10', 'checkPodiumPortals10'],
 mall:['mall-access','mall-walktest'],
 aquarium:['checkReefHouse10','checkReefTanks10','checkReefFauna10'],
 geology:['forestCliffCheck10','massifSeams10','cableProfile10','checkLavaLedges10'],
 landing:['mallLanding10','movingStairs10','wheelSky10','descent10'],
 flyovers:['elevatedCheck10','checkRampEnds10','terraceRoadCheck10'],
 gateways:['checkSailWalk10','checkNetworkAudit10','checkCliffs10'],
 townPlan:['checkDogleg10','checkCircles10','checkDoubleWay10'],
 traffic:['checkTraffic10','checkSlowStreets10','checkFootbridge10'],
 crossings:['m1Crossing10'],
 bankTraffic:['checkBankTraffic10'],
 channel:['checkEstuaryFlow10','riverChannel10','gradeSeams10','pierFoot10','checkTideLandings10','checkRiverRun10'],
 estuary:['flowerAxisCheck10','checkEstuaryTown10','checkEstuaryNetwork10'],
 feiting:['checkRiverGate10','checkRiverClub10','checkRiverSuites10'],
 underground:['passroad10','passForest10','passLinks10','passRoute10','karstCheck','karstRoute10'],
 civic:['civicCentres10','civicBridges10','civicSky10'],
 ward:['checkTownRoofs10','checkRoofMesh10','checkTownFaces10','checkTownBlocks10','wardAudit10','rimCheck10','crownLand10'],
 grades:['gradeCheck10','ravineCheck10','checkGroves10','courtWalk10'],
 studios:['mall-stories'],
 retail:['retail10'],
 customers:['clients10','clientDoors10','shoreLifeCheck10'],
 showcase:['checkShoreFit10','checkShoreLanding10'],
 port:['port-paths','port-regress','port-crowd','port-journey'],
 lake:['lake10','checkObserv42'],
 shore:['lakeside10','shoreLifeCheck','scarpCheck','starParks10'],
 links:['coastRideCheck','riverRideCheck','coastlink100','checkFerry10','grotto10','express10'],
 south:['blueport10','walking100','walkingLinks100'],
 region:['arteries10','boroughs10','coastlink100','roomsCheck','streets10'],
 archipelago:['checkFerry10','express10','grotto10','checkIslets10','rivercity10'],
 delta:['foil10','checkSteps10','checkNight10','altitude10','silverCreek','forestwalk10','shuttleCheck10'],
 lifts:['lift10','arcade10','villa-walk10','lake10','court10','mall-walktest','port-journey'],
 centre:['laguna10','wharf10','avenue10','avenueLinks10','avenueDoors10','splash10']
};
const jobs=process.argv.length>2?process.argv.slice(2):Object.keys(groups);
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'island-tests-'));
const persist=!!process.env.OUT,report=path.resolve(process.env.OUT||folder);
const file=path.join(folder,'audit.html');
const tests=jobs.flatMap(k=>{assert(groups[k],'未找到分区 '+k);return groups[k]});
const injected=tests.map(test=>JSON.stringify(test)+':()=>'+read(test+'.js')).join(',\n');
assert.equal(source.split(end).length,2);
// Expose the owners of deferred geometry only inside this disposable page.
const auditSource=tests.includes('checkForms10')?source
 .replace('return {root,houses,pools:pools10,studios', 'return {root,houses,pools:pools10,studios,fixtures')
 .replace('return {root,sites,byIndex}', 'return {root,sites,byIndex,details}'):source;
if(tests.includes('checkForms10')){
   assert(auditSource.includes('return {root,houses,pools:pools10,studios,fixtures'),'Water10 fixtures unavailable');
   assert(auditSource.includes('return {root,sites,byIndex,details}'),'Outlying10 details unavailable')
}
const testSource=tests.includes('checkRoundSigns103')?auditSource
 .replace('atRotary,centres40,finishAsphalt','rotaryLines,atRotary,centres40,finishAsphalt')
 .replace('return {root,stops,cars,length,parts,period,','return {present,root,stops,cars,length,parts,period,'):auditSource;
const edition=testSource.replaceAll('requestAnimationFrame(run);','').replace('network();','')
 .replace('   update,contact,clear,','   probe:()=>routes.filter(r=>r.v.x===75).map(r=>[r.v.id,r.v.y,r.rank,usable(r)]),update,contact,clear,')
 .replace(end,()=>`
   ;sound.enabled=false;
   ${read('waitRide10.js')}
   const oldCity10={
     lots:Boroughs10.lots.length,original:Boroughs10.lots.length+Galleria10.malls.reduce((n,m)=>n+m.removed,0),
     mirror:Boroughs10.lots.filter(b=>b.hand<0).length,civic:CitySquares10.places.length,
     streets:CourtWalk10.rows.length,market:Galleria10.malls.reduce((n,m)=>n+m.shops.length,0),
     links:Galleria10.malls.reduce((n,m)=>n+m.links.length,0),lifts:Galleria10.malls.reduce((n,m)=>n+m.cores.length,0)
   };
   window.survey10=oldCity10;
   const tasks={${injected}};
   window.check10=async key=>{
     if(Trips.active)Trips.leave(true);
     if(state.modal)closeSheet();
     state.started=true;state.peer=null;state.ride=null;state.seat=0;state.third=false;
     Guests9.clear();clearKeys();stopMotion();warpTo('start',{silent:true});
     IslandClock.send({minutes:850,rate:0},false,true);
     let result=await tasks[key]();
     return typeof result==='string'?JSON.parse(result):result
   };
   ${end}`);
function verify(key,out,city){
  // Reconcile the old survey against the rebuilt plan. Every removed
  // frontage is accounted for, and each new entrance is exercised below.
  assert.equal(city.original,1012);
  assert(city.lots>0&&city.market>5000&&city.civic===64);
  if(key==='checkShoreStudio1042')assert(out.levels===7&&out.returns>=34&&out.passes===12&&out.sessions===6&&out.actions===15&&out.steps>3000&&!out.failed.length);
  if(key==='checkBlockLife10')assert(out.cases>300&&out.contacts>=25&&out.steps>1000&&!out.failed.length);
  if(key==='checkAirService1042')assert(out.sites===7&&out.rooms===8&&out.actions===22&&out.clearance>4000&&!out.failed.length);
  if(key==='checkCentralStudios1042')assert(out.summary.rooms===27&&out.summary.portals===53&&out.summary.therapy===4&&!out.failed.length);
  if(key==='checkCivicRooms1042')assert(out.rooms===326&&out.sessions>=400&&out.walks>=552&&out.cache.active===0&&!out.errors.length);
  if(key==='checkRiverRooms1042')assert(out.batches===88&&out.stands===181&&out.items===31&&out.tours===4&&!out.failed.length);
  if(key==='checkPromenade1042')assert(out.summary.lots===209&&out.summary.lifts===1080&&out.summary.levels===1080&&out.summary.doors===209&&!out.failed.length);
  if(key==='galleriaRooms1042Check')assert(out.routes===679&&out.returned===679&&out.actions===679&&out.doorRuns===2037&&out.floors===567&&!out.empty.length&&!out.failed.length);
  if(key==='checkControl104')assert(out.passes>=9&&out.actualFence===2&&out.scope.length===3&&out.scope.every(v=>Math.abs(v.observed-v.k)<.0001));
  if(key==='checkCityGuide104')assert(out.original===846&&out.priorStops===2247&&out.links===1101+27+out.counts[8]&&out.counts[1]===4&&out.counts[2]===3&&out.counts[9]===28&&out.levels===3841+21&&out.stops===591&&out.homes===718&&out.handles===1436);
  if(key==='checkCityWalk104'){
     const t=out.summary;
     assert(t.buildings===28&&t.floors===567&&t.stores===city.market&&t.inner===city.market-5572&&t.islands===309);
     assert(t.street===t.signs&&t.kinds.bus===103&&t.kinds.underpass===24&&t.kinds.bridge===28&&t.kinds.crossing>=1100);
     assert(t.free===679&&t.pairs===t.stores+t.islands+t.free+t.street&&t.labels===786)
  }
  if(key==='checkAirConcourse104')assert(out.samples>10000&&out.rooms>=6&&out.points===18&&out.actions>=53&&out.newSeats===13&&out.crew===6&&out.lifts===4&&out.belts===2);
  if(key==='checkStreetRooms104'){
    const t=out.summary;
    assert(t.buildings===209&&t.levels===1080&&t.landingPairs===1289&&t.legacy===88&&t.doors>=764&&t.types.public===277&&t.homes===148)
  }
  if(key==='checkStreetOrder104')assert(out.stats.districts===29&&out.districts.filter(s=>s.key!=='blueReef').length===28&&out.stats.signals>=637&&out.stats.canopies===62&&out.stats.signOnly.length===0&&out.stats.curb===124);
  if(key==='checkStreetAccess104')assert(out.curbs===62&&out.gates===28&&out.scooters===84&&out.doors===899&&out.doors===out.walks&&out.views===5*out.doors);
  if(key==='checkArcade104'){
    assert(out.towns===28&&out.wings===171&&out.floors===567&&out.shops===city.market&&out.initial===5572);
    assert(out.newShops===out.shops-out.initial&&out.newShops===out.clerks&&out.pairs===2*out.newShops&&out.events===2*out.shops);
    assert(out.runs===out.newShops&&out.cords===out.rings&&out.rings>=1037&&out.steps>7000000&&out.cross===2*city.links)
  }
  if(key==='checkPlatform104'){
     assert(out.covered===62&&out.seats===162&&out.links===62&&out.steps>10000);
     for(const field of ['sits','stands','passengers','apps','heads','ends','occupied'])assert.equal(out[field],2*out.seats)
  }
  if(key==='checkArcadeDirectory104')assert(out.towns===28&&out.levels===567&&out.shafts===567&&out.rows===309&&out.icons===309&&out.actions===618);
  if(key==='checkArcadeReading104')assert(out.readers===453&&out.offers===out.readers&&out.returns===out.readers&&out.panels>=29&&out.pages===out.panels*13&&out.pauses===out.panels);
  if(key==='checkCityJobs104')assert(out.rows.length===4&&out.repeated===1&&out.earnings===247);
  if(key==='checkCar104')assert(out.summary.ports===112&&out.summary.available===591&&out.summary.towns===28);
  if(key==='checkCourt104')assert(out.summary.courts===44&&out.summary.berths===132&&out.summary.bays===424);
  if(key==='checkBusHall104')assert(out.rooms===14&&out.seats===119&&out.actions>=29&&out.validRoutes===28);
  if(key==='checkCave104')assert(out.abnormalFaces===0&&out.normalZero===0&&out.rootCount>=17450&&out.routes.length>=2);
  if(key==='checkPodiumOffices104')assert(out.addresses===183&&out.offices===119&&out.lifts===183);
  if(key==='checkRiverOffices104')assert(out.lobbies===100&&out.desks===84&&out.solved===84&&out.rides===100);
  if(key==='checkTowerKits104')assert(!out.issues.length&&out.report.buildings===209&&out.report.levels===1080&&out.report.offices===237);
  if(key==='checkPearlRooms104')assert(out.ok&&out.buildings===12&&out.levels===76&&out.rooms===160&&out.legs===320);
  if(key==='checkPublic104')assert(out.summary.routes===547&&out.summary.rides===42&&out.summary.sites===8&&out.summary.triggers===436&&out.summary.rooms===256);
  if(key==='checkResidence104')assert(out.summary.units===718&&out.summary.rides===483&&out.summary.floors===483&&out.summary.returned===64&&out.summary.lofts===128);
  if(key==='checkGalleriaApron10')assert(out.towns===28&&out.cells===482&&out.gates===28&&out.doors===out.footways&&out.surfaces>=28000&&out.rests===out.benches&&out.shops>2200&&out.lobbies===city.lifts);
  if(key==='checkRoundSigns103')assert(out.centres===27&&out.plates===540&&out.banyan===12&&
     out.arrows===216&&out.dashes===432&&out.returns===20&&out.stripeGap>.215&&out.border>.06&&out.minDirection>.98);
  if(key==='checkBoulevard10')assert(out.towns===28&&out.roads===56&&out.lanes===672&&out.walks===112&&out.arteries===31&&out.feeders===4&&out.links===35&&out.linkLanes===420&&out.linkWalks===70&&out.samples>2200000);
  if(key==='checkGalleriaPassage10')assert(out.passages===12&&out.walks===24&&out.rides===48&&out.upper===24&&out.photos===24);
  if(key==='checkGalleria10')assert(out.towns===28&&out.blocks===482&&out.wings===171&&out.atriums>400&&out.bridges===city.links&&out.lifts===city.lifts&&out.landings>=2*city.lifts&&out.belts>=1500&&out.visits===city.market);
  if(key==='checkGalleriaTrips10')assert(out.pairs===28&&out.courtPairs===28&&out.openDoors===2&&out.journeys===city.lifts*2&&out.shops===city.market&&out.events>14000);
  if(key==='checkGalleriaPaths10')assert(out.nodes>3000000&&out.links===2*city.links&&out.walks>=500&&out.actions>9000);
  if(key==='checkGalleriaRoofs10')assert(out.towns===28&&out.porticos===28&&out.wings===171&&out.landings===out.stable&&out.drop<.1&&out.drift<.002);
  if(key==='checkGalleriaShops10')assert(out.towns===28&&out.walks===city.market&&out.completed===4&&out.groups===44&&out.receipts===4);
  assert.ok(out,key);
  const data=out.summary||out;
  for(const item of ['errors','missing','missed','failed','bad','invalid','fails','failures','fail','trim','overlap']){
    let e=out[item]??data[item];if(!e)continue;
    if(Array.isArray(e)){
       assert.equal(e.length,0,key+' '+item+' '+JSON.stringify(e.slice(0,3)).slice(0,1037))
    }else if(typeof e==='number')assert.equal(e,0,key+' '+item)
  }
  if(key==='checkTideDepartments45')assert(out.pass&&out.issues.length===0&&out.shelves===35&&out.picks===50&&
     out.walk>0&&out.articles>0&&out.articles===out.labels&&out.articles===out.unblocked,JSON.stringify(out.issues.slice(0,4)));
  if(key==='checkFilmHarbor45'){
     assert.deepEqual(out.issues,[]);
     assert(out.out.stops===22 && out.out.sessions===7 && out.out.rectangles===72 && out.out.views===2 && out.out.stills===4 && out.out.focus===3);
  }
  if(key==='checkPortsideRooms103')assert(out.pass&&out.issues.length===0&&out.counters===29&&out.actions===98,JSON.stringify(out.issues.slice(0,4)));
  if(key==='checkWharfDesign103')assert(out.counts.floors===58&&out.counts.desks>0);
  if(key==='checkBayDirectory103')assert(out.total===250&&out.private===28&&out.visits===250&&out.partners===250);
  if(key==='checkMarketLight10')assert(out.portraits>0&&out.materials>90&&out.lanterns>=500,'灯光需要同时到达街面和人物');
  if(key==='checkHorizon10')assert(out.views===80&&out.covered>8000&&out.peak<=3);
  if(key==='checkCanopyRange10')assert(out.views===6&&out.near>300&&out.middle>300&&out.edge>300);
  if(key==='checkForestShade10')assert(out.roots>350&&out.recentered===out.roots&&out.bytes===576*576*4);
  if(key==='checkForms10')assert(out.terminal===9&&out.airport===26&&out.inside===28&&out.airViews.length===4&&out.stops.length===5&&out.checks>1600&&out.models===out.modelTargets&&out.rebuilt===out.siteTargets&&out.siteTargets>=170&&out.galleries===28&&out.peak>0&&out.rebuilt>=out.models&&out.params+out.source<64*1048576&&out.expanded>out.params+out.source);
  if(key==='checkDoorIndex10')assert(out.towns===29&&out.doors===city.lots+20&&out.arrivals===2*out.doors&&out.openings>=2*out.towns&&out.negativeTests===261);
  if(key==='checkCourtLight10')assert(out.courts===city.civic+6&&out.addresses===14&&out.corners>34000&&out.probes>=105);
  if(key==='checkRoofMesh10')assert(data.near===city.lots&&data.far===city.lots&&data.negative===city.mirror);
  if(key==='checkTownBlocks10')assert(out.ok&&out.plots===city.lots&&out.seated===out.seats*2&&out.links===out.lanes&&out.pavements===8*city.lots);
  if(key==='checkTownFaces10')assert(out.lots===city.lots&&out.slabs>=city.lots&&out.storeys===out.glazing);
  if(key==='checkTownRoofs10')assert(data.lots===city.lots&&data.marine===20&&data.dual===city.lots+20);
  if(key==='checkDirectoryPixels10')assert(out.towns===29&&out.front===29&&out.back===29&&out.revisits===29);
  if(key==='checkStreetGuide10')assert(out.views===58&&out.maps===29&&out.stops===28&&out.signed>=92&&out.options>=62);
  if(key==='checkWildMap10')assert(out.views===50&&out.links===1282&&out.sites===50);
  if(key==='checkFieldGuests10')assert(out.parks===25&&out.gardens===8&&out.lanes>=85&&out.duo>2500&&out.talking===4);
  if(key==='checkVisibleWorld10')assert(out.frames===14&&out.aliases>=660&&out.matrices>1000&&out.covers>100);
  if(key==='checkSward10')assert(out.views===24&&out.checked>5000&&out.longRange>=4);
  if(key==='checkMeadowShortcuts10')assert(out.places===25&&out.starts===50&&out.cameras===150);
  if(key==='checkMeadowLines10')assert(data.entries===25&&data.walkEdges===158&&data.paintSamples>12000);
  if(key==='checkAnchorPlants10')assert(out.groups>=1260&&out.roots>=14000&&out.views===out.groups*9);
  if(key==='checkAirportOverlook10')assert(data.rails>200&&data.seats>=3&&data.roofs>0&&data.routes>=16&&data.links===3);
  if(key==='checkSongbirds10')assert(out.sites===21&&out.seats===42&&out.shots===42&&out.names===7&&out.poses===8904&&out.aim===126);
  if(key==='checkGardenWalks10')assert(out.sites===21&&out.walks===126&&out.scooters===126&&out.traces>410000&&out.maxRise<.17);
  if(key==='checkAirfield10')assert(out.samples>11000&&out.taxi>2200&&out.flying>13000&&out.checked>500);
  if(key==='checkMeadowAccess10')assert(out.parks===25&&out.warps===50&&out.walks===150&&out.scooters===150);
  if(key==='checkMeadowSport10')assert(out.throws>=54&&out.cases>=6700);
  if(key==='checkMeadowBotany10')assert(out.wins===5&&out.checks>=275);
  if(key==='checkMeadowRide10')assert(out.completed===5&&out.activated>=11);
  if(key==='checkMeadowWorkshop10')assert(out.played===10&&out.replays===5);
  if(key==='checkMeadowPicnic10')assert(out.activated>=15&&out.frameChecks>=970);
  if(key==='valeCheck10')assert(out.steps>=60500&&out.frames>=770&&out.metres>840&&out.joints===10);
  if(key==='checkIncline10')assert(out.rides===12&&out.calls===12&&out.frames>7800&&out.views>600&&out.partners===out.views);
  if(key==='flowerAxisCheck10')assert(out.routes===29&&out.steps>=78000&&out.maxRise<=.11&&out.joins===3);
  if(key==='checkEstuaryTown10')assert(out.doors>=24&&out.trees>=100&&out.walk>=119000&&out.pads>=1440);
  if(key==='checkEstuaryNetwork10')assert(out.walk>=74&&out.pairs>=81&&out.transfers>=5&&out.spawns===18);
  if(key==='checkRiverSuites10')assert(out.levels===21&&out.tagPicks===80&&out.completions===3&&out.shopVisits===4);
  if(key==='checkRiverClub10')assert(out.activities===4&&out.products>=15&&out.rides>=5);
  if(key==='checkRiverGate10')assert(out.ok&&out.fail.length===0,JSON.stringify(out.fail.slice(0,4)));
  if(key==='descent10')assert(out.starts===55&&out.landings===25&&out.drift<.002&&out.profiles.length===5&&out.maxV>139.9);
  if(key==='checkNetworkAudit10')assert(out.metrics.defects===0&&out.err.length===0&&out.metrics.steps>1250000,JSON.stringify(out.err.slice(0,5)));
  if(key==='massifSeams10')assert(out.tiles>=90&&out.seamOpen===0&&out.overlapByLevel.every(n=>n===0)&&out.profilePoints>1300);
  if(key==='checkReefHouse10')assert(out.passages>=56&&out.rides>=8&&out.flight>=3800&&out.capSamples===242&&out.rimSteps===4800&&out.rimMetres>448);
  if(key==='cableProfile10')assert(out.pylons.length===7&&out.spans.length>=6&&out.cases>260000);
  if(key==='checkRiverRun10')assert(out.starts===4&&out.finishes===4&&out.km>32&&out.breaks===2);
  if(key==='network10')assert(out.stations>=386&&out.walks>=840&&out.landmarks===690&&out.steps>625000&&out.paid===15);
  if(key==='riverChannel10')assert(out.lines.length===4&&out.samples>=17000&&out.distance>35400&&out.treeRoots>30000&&out.area===100000000);
  if(key==='checkBankTraffic10')assert(out.stats.cars===40&&out.stats.loops===5&&out.stats.frames>9200&&out.stats.crossings===18&&out.checks>550000);
  if(key==='gradeSeams10')assert(out.centres===7168&&out.slots>=76000&&out.air>9000&&out.falls>=6);
  if(key==='checkJadeLinks10')assert(out.doors===33&&out.views===3&&out.samples>135000&&out.plans>=216);
  if(key==='checkPearlNetwork10')assert(out.journeys.length===18&&out.boardings>=6&&out.steps>=20000);
  if(key==='checkQuayJunctions10')assert(out.walks===40&&out.scooters===40&&out.samples>9000);
  if(key==='checkPearlBanks10')assert(out.door===33&&out.steps>=208000&&out.rides>=207000&&out.R16>=15);
  if(key==='checkPearlParks10')assert(out.landings>=12&&out.actions>=29&&out.sessions>=29&&out.steps>=150000);
  if(key==='checkPearlCruise10')assert(out.cases>23500&&out.clearance>=10.72&&out.frames>410);
  if(key==='checkShoreLanding10')assert(out.sites===74&&out.rays===592&&out.glides>=575&&out.hovered+out.touch===out.glides&&out.drop<.295);
  // Each of the 34 new retail displays in the southern waterfront has three items.
  if(key==='checkShoreFit10')assert(out.places===75&&out.arrivals===150&&out.racks===128+34&&
    out.products===608+34*3&&out.labels===out.products&&out.visible===out.products&&out.walkups===out.products&&out.types===32);
  if(key==='clientDoors10')assert(out.towns===28&&out.walks===56&&out.ways===out.doors*2&&out.columns>=city.lots*4&&out.checks>=out.columns*3);
  if(key==='shoreLifeCheck10')assert(out.sites===74&&out.bridges===3&&out.lanes>=365&&out.duo>5600);
  if(key==='checkJadeWest10')assert(out.metrics.coverage>22000&&out.metrics.landings===33&&out.metrics.steps>=400000);
  if(key==='itineraries10')assert(out.journeys.length>=26&&out.steps>35000&&out.boardings>=38);
  if(key==='landmarks10')assert(out.stops===out.expected&&out.stops===708&&out.views===72);
  if(key==='walkingLinks100')assert(out.samples>25000&&out.count>900&&out.links.length===2);
  if(key==='coastRideCheck'||key==='riverRideCheck')assert(out.rides.length>=8&&out.checks.clearance>90000&&out.walks.length>=10);
  if(key==='scarpCheck')assert(out.engine&&out.rocks>=40&&out.count>9000&&out.minRoad>5.5&&out.support>100);
  if(key==='shoreLifeCheck')assert(out.bedrock>=100&&out.animals>0&&out.trees>0);
  if(key==='walking100')assert(out.checks>11000&&out.walked>=400&&out.reports.length===2);
  if(key==='roomsCheck')assert(out.rooms===7&&out.pages===7&&out.seats===14&&out.portals===2&&out.steps>5000);
  if(key==='blueport10')assert(out.pass===16&&out.steps>11000&&out.doors===20&&out.lifts===4);
  if(key==='bay-routes')assert.deepEqual(out.anchors,[]);
  if(key==='court10')assert.equal(out.anchors.length,26);
  if(key==='port-paths')assert.deepEqual(out,[]);
  if(key==='arcade10')assert(out.rides>=170&&out.walked>=400&&out.services.length===3);
  if(key==='jetflight10')assert(out.doors>=12&&out.sweeps>=10000&&out.speeds.length===5);
  if(key==='bay10')assert(out.cases>7000);
  if(key==='port-journey')assert(data.pass&&data.purchases.length>=5);
  if(key==='movingStairs10')assert(out.rides===150&&out.leaps===10&&out.reverse===10&&out.maxGap<.011);
  if(key==='checkTraffic10')assert(data.integrated&&data.towns===28&&data.cars>=900&&data.corners>300000);
  if(key==='civicCentres10')assert(out.towns===28&&out.sites===city.civic&&out.walks>=880&&out.spawns===2*out.sites&&out.actions===380);
  if(key==='civicBridges10')assert(out.groups===8&&out.bridges>=48&&out.northLinks>=16&&out.solved===8);
  if(key==='civicSky10')assert(out.sites===city.civic&&out.roofs>=80&&out.landed+out.hovered===out.roofs);
  if(key==='wardAudit10')assert(out.buildings===out.portals&&out.buildings===city.lots&&out.nookSessions>=80);
  if(key==='rimCheck10')assert(out.vertical>city.lots*90&&out.orientations>=56);
  if(key==='mallLanding10')assert(out.samples>=20000&&out.flights>=69&&out.edgeStable>0&&out.edgeStable+out.edgeHover>=14&&out.maxDrop<.295);
  if(key==='passForest10')assert(out.cleared>1600&&out.preserved>170);
  if(key==='karstRoute10')assert(out.checks>48000&&out.runs.length===6);
  if(key==='elevatedCheck10')assert(out.bridges===5&&out.landings===10&&out.ramps===20&&out.cars===40&&out.under>=25);
  if(key==='clients10')assert(out.sites===city.civic+6+28&&out.streets===city.streets&&out.parks===28&&out.waterWalkers===56&&out.controls>=40);
  if(key==='starParks10')assert(out.parks===5&&out.locked===3&&out.photos===5&&out.steps>110000&&out.kayak>8700);
  if(key==='wheelSky10')assert(out.poses===3840&&out.seconds===240&&out.held===1440&&out.clearance>7.8&&out.terrace===120);
  // 119 newly accessible working floors, one ride up and one back at each.
  if(key==='podium10')assert(out.sites===4&&out.lifts===183&&out.rides===160+2*119&&out.counters===144&&out.items===412&&out.skywalks===8&&out.gardens===4&&out.paid>0);
  if(key==='innCheck10')assert(out.rooms===8&&out.inns===2&&out.stairs>=48&&out.lifts>=18&&out.expired>=2);
  if(key==='checkPoolViews103')assert(out.frames===13&&out.photo===4&&out.draws===8&&out.skipped===5&&out.sea>=4);
  if(key==='checkFootbridge10')assert(out.count===out.sites.length&&out.count>=8);
  if(key==='retail10')assert(out.models===32&&out.tenants===24&&out.visits===168&&out.shelfBays===48&&out.buys===3&&out.declines===1);
  if(key==='mall-walktest')assert(out.pass&&out.guestRoutes>=30);
  if(key==='port-crowd')assert(data.all>=150&&data.valid===data.all&&data.crowdChat);
  if(key==='palms10')assert(out.count>3000&&out.sections===4*out.count&&out.matchedCards===out.count);
  if(key==='skyline10')assert(out.cases>47000);
  if(key==='lugeClearance10')assert(out.cases>21000);
  if(key==='bay-hotel')assert(out.visited>=16);
  if(key==='lake10'||key==='lakeside10')assert(out.checks>=72);
}
(async()=>{
 let browser,failures=[];
 try{
   fs.mkdirSync(report,{recursive:true});fs.writeFileSync(file,edition);
   browser=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||
    (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
    args:['--disable-background-networking','--disable-background-timer-throttling','--no-first-run']});
   for(let name of jobs){
     let errors=[];
     const page=await browser.newPage({offline:true,viewport:{width:1128,height:672}});
     page.on('console',m=>{if(m.type()==='error'||m.text().includes('解码失败'))errors.push(m.text().slice(-350))});
     page.on('pageerror',e=>errors.push(e.message));
     await page.exposeFunction('snapProof',async id=>{
       if(persist&&/^[a-zA-Z0-9_-]+$/.test(id))await page.screenshot({path:path.join(report,name+'-'+id+'.jpg'),quality:92})
     });
     try{
       await page.goto(pathToFileURL(file).href,{timeout:90000});
       await page.waitForFunction(()=>document.body.dataset.ready==='true'||!document.getElementById('err').hidden,null,{timeout:90000});
       assert.deepEqual(errors,[]);
       for(let key of groups[name]){
          try{
            const out=await page.evaluate(key=>window.check10(key),key);
            if(persist)fs.writeFileSync(path.join(report,key+'.json'),JSON.stringify(out));
            verify(key,out,await page.evaluate(()=>window.survey10));
            const v=out.summary||out;
            console.log('通过',key,JSON.stringify(Object.fromEntries(Object.entries(v).filter(([k,v])=>typeof v==='number'||typeof v==='boolean'))).slice(0,239))
          }catch(e){
            console.error('失败',key,e.message.slice(0,1134));failures.push(key)
          }
       }
       assert.deepEqual(errors,[]);
     }finally{await page.close()}
   }
   assert.deepEqual(failures,[])
 }finally{if(browser)await browser.close();fs.rmSync(folder,{recursive:true,force:true})}
})().catch(e=>{console.error(e.stack?.slice(-1430)||e.message);process.exitCode=1});
