// node --single-threaded 检查工具/checkStreetOrder104.cjs [原版源码目录]
// Geometry-only replay. No DOM, renderer, island startup, socket or save.
'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),base=path.resolve(process.argv[2]||root);
const src=name=>{const file=name+'.js',p=path.join(root,file);
  return fs.readFileSync(fs.existsSync(p)?p:path.join(base,file),'utf8')};
function take(name,start='',end=''){
  const s=src(name),a=start?s.indexOf(start):0,b=end?s.indexOf(end,a+1):s.length;
  assert(a>=0&&b>a,[name,start,end].join(' '));return s.slice(a,b)+'\n'
}
const T=require(path.join(base,'three.min.js')),districts=require(path.join(base,'site.json')).districts;
const body=[
 `'use strict';
 const {PI,abs,floor,ceil,cos,sin,max,min,hypot,sqrt,round}=Math,rad=PI/180,TAU=2*PI,V=T.Vector3;
 const clamp=(u,a,b)=>min(b,max(a,u)),partial9={},scene=new T.Scene(),detailCallbacks=[],game={tick(){}};
 const Y=new V(0,1,0),boxG=new T.BoxGeometry(),signs=[],frame=new T.Matrix4(),setFrame=()=>{},nightMix={value:0};
 const Skins10={overlaps:()=>false,create:()=>()=>{}},Skyline9={lamp(){}},Trips={shortcuts:{},point(){}};
 const groundY=(x,z)=>districts.towns.reduce((p,v)=>hypot(x-v[2],z-v[3])<hypot(x-p[2],z-p[3])?v:p)[7]+1.622;
 const coast=()=>-34,surfaceAt=(x,z,y)=>y;
 const GalleriaArt10={styles:Object.fromEntries(districts.towns.map(v=>[v[0],{name:v[1],ink:0x183d4c,metal:0xcc9547,accent:0x476462,stone:0xdedcc9,light:0xffeeca,en:v[0]}]))};
 const GalleriaFinish10={};`,
 take('engine','','// Runtime buildings'),take('engine','function hit(','// Short interaction'),take('engine','function block(','function floorArea('),
 `function bodyAt(x,z,w,d,y,h,k,a){return block(x,z,w,d,a,y,h,k)}
 const solidAtFoot=(x,z,y,r,h)=> (walls.get(locKey(x,z))||[]).find(b=>b.top>y+.11&&b.bottom<y+h&&hit(b,x,z,r));
 const streetKit10=()=>({face(a,b,c,d){for(const p of [a,b,c,d])assert(p.every(Number.isFinite))},end(){}});
 const sign=(g,x,y,z,name,en,w,a,opt={})=>{const o=new T.Group();g.add(o);o.position.set(x,y,z);o.rotation.y=a;signs.push({name,en,w,a,opt,o});return o};`,
 take('ridgekit','',' function finish('),take('ridgekit',' function jointMesh(',' function canvasTexture('),
 `return {root,group,hash,lerp,smooth,model,phong,draw,plain,luminous,brushed,softGlass,plaque:sign,action(){},visibility(o){return o},travertine:plain,wool:plain,oak:plain}})();`,
 take('roads100','','// Called from surveyIsland9'),
 take('boroughs10','','function blueReefPlan10'),src('blocks10'),src('townways10'),src('grades10'),src('galleriaPlan10'),
 take('boulevard10','',' function asphaltQuad('),take('boulevard10',' function horizontal(',' function paint('),take('boulevard10',' function zebra(',' // Stone copings'),take('boulevard10',' function doorway(',' function finish(bridges)'),
 `return {atRotary,bays104,section,lanes,start,zebra,doorway,finish(){}}})();`,
 src('slowstreets10').replace('return {lanes,at,prepare,classify','return {localLights,markings,lanes,at,prepare,classify'),
 `const plan=GalleriaPlan10.plan(cityBlocks10(neighbourhoodPlan10(groundY,coast,districts.towns),groundY,coast));
 TownWays10(plan,groundY,coast);gradeTowns10(plan);
 const Boroughs10={towns:plan.towns,areas:plan.towns,parkTrunks:[]};
 const lampTest={old:0,retired:0,extra:0,aprons:0};
 const kit=streetKit10();
 for(const q of plan.towns){
   q.id='ward'+q.key;
   for(const r of q.streets)if(!r.j)assert.equal(r.width,48);
   const p=SlowStreets10.prepare(q);Boulevard10.start(q);
   for(const s of p.segments){
     s.zebras=[];
     if(!s.broad&&s.motor)SlowStreets10.markings(q,s,kit);
     lampTest.aprons+=s.aprons104?.length||0
   }
   for(const n of p.nodes){
     const hub=!n.h.j&&!n.v.j,arms=n.edges.filter(s=>s.motor);
     if(n.main&&arms.length>=3)for(const s of arms)if(s.broad)Boulevard10.zebra(q,n,s,kit,hub)
   }
   const keep=([x,z])=>!p.nodes.some(n=>abs(x-n.x)<n.v.width/2+4.58&&abs(z-n.z)<n.h.width/2+4.58);
   q.lights=q.lights.filter(keep);q.trees=q.trees.filter(keep);
   lampTest.old+=q.lights.length;SlowStreets10.localLights(q,p);lampTest.retired+=p.retired104;lampTest.extra+=p.lamps40.length;
   for(const [x,z] of q.lights)block(x,z,.168,.168,0,q.streetY(x,z),q.streetY(x,z)+6.3,'post')
 }
 const Arteries10={routes:arterySurvey100().map(a=>({...a,row:[]})),portMap:{},surface:()=>undefined};
 for(const a of Arteries10.routes){
   (Arteries10.portMap[a.a]??={})[a.portA]=a.id;(Arteries10.portMap[a.b]??={})[a.portB]=a.id
 }`,
 src('footbridge10'),
 src('galleriaDesign10').replace('return {prepare,head','return {vertical,prepare,head'),src('galleriaPassage10'),
 `for(const q of plan.towns){
   const m=q.mall;Object.assign(m,{root:new T.Group(),events:[],cores:[],G:q.G+.072});
   for(const o of m.wings){
      o.cores=[];o.slots=[];o.G=m.G;o.ys=Array.from({length:o.levels+1},(_,k)=>GalleriaDesign10.levels(o,k));o.programme=o.ys.map(()=>[0,0,'展厅']);
      const units=o.units.slice().sort((a,b)=>hypot(a.x-q.x,a.z-q.z)-hypot(b.x-q.x,b.z-q.z));
      for(const c of [units[0],units.length>=3&&units.at(-1),units.length>=7&&units[floor(units.length*.5)]])if(c)GalleriaDesign10.vertical(o,c)
   }
   GalleriaPassage10.plan(m)
 }`,
 take('liner100','',' function alignment('),
 `for(const road of Arteries10.routes){
   const line={road,code:(road.id?'R':'H')+String(road.id+1).padStart(2,'0'),cars:[],cycle:55};
   const a=terminal(line,0),b=terminal(line,1);a.to=b;b.to=a;a.length=b.length=road.length;lines.push(line)
 }`,
 take('liner100',' const stopTemplate=',' // Low-floor,'),take('liner100',' function next(',' function board('),
 `return {lines,root,byTown,stops,access,curb,next}})();partial9.liner=Liner100;`,
 take('traffic10','',' function highwayService('),take('traffic10',' const ports104=',' const highways=highwayService()'),take('traffic10',' function gateDistance(',' // The unmetered side streets'),
 `return {cities,boulevards,pose,phase,arrivals104,types}})();`,
 take('roads9','',' // Use the last straight'),`return {routes,stops,byId,junctions}})();`,
 take('transit','',' for(let [name,nodes] of areas').replace('const stop=Shuttle9.stop','const stop=(()=>({boxes:[]}))'),
 `return {stations,fleet:[]}})();`,
 take('shuttle10','',' function street()'),take('shuttle10',' function shelter(a)',' for(let a of stops)shelter(a);'),
 `for(const a of stops)shelter(a);return {stops}})();
 const CoastRide10=null,PassRoad10=null,BankTraffic10={loops:[]};`,
 src('busCraft104'),src('streetSignals10'),
 `const nightScene=(Boroughs10=>{
`+src('townLight10')+`
     const cb=detailCallbacks.at(-1);nightMix.value=0;cb();const day=TownLight10.glows.some(g=>g.visible);
     nightMix.value=.83;cb();const night=TownLight10.glows.every(g=>g.visible);
     const pins=TownLight10.bulbs.reduce((count,o)=>count+o.geometry.attributes.position.count,0);
     const faces=TownLight10.glows.reduce((count,o)=>count+o.geometry.index.count/6,0);
     return {day,night,pins,faces,anchors:Boroughs10.towns.reduce((n,q)=>n+q.lights.length,0),gain:TownLight10.lit.uniforms.hour.value}
 })({lightMaterial:new T.PointsMaterial(),towns:plan.towns.map(q=>({...q,civicSites:[],buildings:[],near:new T.Group()}))});`,
 `return {nightScene,J:StreetSignals10,A:partial9.streetOrder104,T10:Traffic10,L:Liner100,F:Footbridge10,G:GalleriaPassage10,S:StreetShelters104,scene,plan,signs,bounds,rad,SlowStreets10,lampTest,solidAtFoot,Greenway10,Transit9};`
].join('\n');
const {J,A,T10,L,F,G,S,nightScene,scene,plan,signs,bounds,rad,SlowStreets10,lampTest,solidAtFoot,Greenway10,Transit9}=
 new Function('T','districts','assert','recorded',body)(T,districts,assert,{lamps:[]});
const extra=J.walkArms104.filter(t=>!t.axes104.length),unmounted=J.walkArms104.filter(t=>!t.heads104.length);
for(const b of G.sites)G.update({position:{x:b.x,y:b.y+1.7,z:b.z}});
const stats={checks:0,areas:A.districts.length,phaseTests:0,signalArms:J.walkArms104.length,controlled:J.walkArms104.length-extra.length,
   lowHeads:J.walkArms104.reduce((n,t)=>n+t.heads104.length,0),flushOnly:unmounted.length,greenSamples:0,redSamples:0,
   clearPaths:0,postsBlocked:0,sidewalkSamples:0,turnTests:0,terminalPaths:0,carSweep:0,bridgeEntrances:0,B1:0,
   signs:signs.length,lights:lampTest,canopies:S.sites.length,seatCount:S.sites.reduce((sum,s)=>sum+s.chairs.length,0),minSeatClearance:99,
   queries:0,points:A.points.length,stations:{T1:Transit9.stations.filter(x=>x.num<13).length,T2:Transit9.stations.filter(x=>x.num>=13).length,T3:Greenway10.stops.length,liner:L.stops.length}};
const errors=[],failures={};
function test(ok,label,...e){stats.checks++;if(!ok){failures[label]=(failures[label]||0)+1;if(failures[label]<=4)errors.push([label,...e])}}
const camera=new T.PerspectiveCamera(62,1.7,.08,3000),m=new T.Matrix4(),round=n=>+n.toFixed(3);
const sigTest=(t,b)=>{const f=T10.phase(t.source,t.city.clock),tag=[t.q.key,t.walk,f];stats.phaseTests++;
  if(b){stats.greenSamples++;test(f>=11,'green with drive',...tag);test(!J.occupiedWalk104(t),'occupied',...tag);
    for(const x of t.axes104)test(T10.phase(x.g,x.stream.clock)>=11,'axial green',...tag)}
  else stats.redSamples++
};
for(const t of J.walkArms104){
   const h=t.r.orientation,span=SlowStreets10.pavement(t.q,t.r,t.walk);
   for(const off of [-.734,0,.734]){
      let free=true;
      for(let j=0,n=Math.ceil(2*span/.137);j<=n;j++){
         const p=SlowStreets10.at(t.r,t.walk+off,span*(2*j/n-1)),b=solidAtFoot(p.x,p.z,p.y,.32,1.86);
         stats.sidewalkSamples++;
         if(b){free=false;stats.postsBlocked++;test(false,'walk',t.q.key,t.walk,p.x,p.z,b.kind,b.x,b.z);break}
      }
      if(free)stats.clearPaths++
   }
   for(const u of t.heads104){
      const along=h?u.x:u.z,offset=(h?u.z:u.x)-t.r.cross-t.r.bend(along);
      test(Math.abs(along-t.walk)>t.span/2+.69,'clear ramp',t.q.key,t.walk);
      test(Math.abs(offset)>t.R+.504,'outside traffic',t.q.key,t.walk);
      const facing=(t.centre104.x-u.x)*Math.sin(u.yaw)+(t.centre104.z-u.z)*Math.cos(u.yaw);
      test(facing>0,'reversed head',t.q.key,u.x,u.z)
   }
   test(t.edges104.length===(t.s.broad?4:2),'edge count');
   const city=t.city,zone=t.zone104,clock=city.clock,old=zone.clock;
   for(let j=0;j<(t.source.centre40?40:24);j+=.5){city.clock=zone.clock=j;sigTest(t,J.walk104(t))}
   city.clock=clock;zone.clock=old;
}
for(const g of J.groups){
   camera.position.set(g.n.x,g.q.G+1.7,g.n.z);J.refresh(camera,1,true);
   test(J.case104.count===J.stop104.count+J.go104.count,'head batch');
   test(J.edge104.count===J.near104.reduce((n,t)=>n+t.edges104.length,0),'edge batch');
   for(const o of [J.go104,J.stop104,J.case104,J.edge104])for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m);test(m.elements.every(Number.isFinite),'bad matrix')
   }
}
const held=new Set();
for(const t of J.walkArms104){
   const a=t.axes104.find(x=>x.g.centre40&&x.g.meter40);
   if(!a||held.has(t.q.key))continue;
   const reg=T10.arrivals104.get(a.g.centre40),old=reg.delay,lock=a.g.meter40.lock;
   const before={...lock},city=t.city,zone=t.zone104,clock=city.clock,prev=zone.clock;
   for(const extension of [0,.74,3.75,7.95,8]){
      reg.delay=extension;
      for(let time=0;time<40;time+=.25){
         city.clock=zone.clock=time;lock.count=1;lock.stream=a.g.meter40.stream;
         test(!J.walk104(t),'held tail',t.q.key,time,extension)
      }
   }
   held.add(t.q.key);Object.assign(lock,before);city.clock=clock;zone.clock=prev;reg.delay=old
}
stats.hubs=held.size;
for(const g of J.groups)for(const t of g.legs){
  if(!t.axes104.length)continue;
  const city=t.city,zone=t.zone104,prev=city.visibleCars,through=zone.visibleCars,tm=city.clock,tm2=zone.clock;
  city.visibleCars=[];zone.visibleCars=[];
  let go=false;
  for(let k=0;k<40;k++){city.clock=zone.clock=k;if(J.walk104(t)){go=true;break}}
  test(go,'never released',t.q.key,t.walk);
  const centre=t.centre104;
  const tail={...centre,tx:t.r.orientation?1:0,tz:t.r.orientation?0:1,vel:0,spec:T10.types[4]};
  tail.x+=tail.tx*(tail.spec.hl+.3);tail.z+=tail.tz*(tail.spec.hl+.3);
  zone.visibleCars=[tail];
  test(!J.walk104(t),'tail body',t.q.key);
  zone.visibleCars=[];
  for(const loop of city.loops)for(const gate of loop.gates){
     if(!gate.turn||gate.x!==g.n.x||gate.z!==g.n.z||gate.h===t.r.orientation)continue;
     const c={loop,spec:T10.types[0],gate:(loop.gates.indexOf(gate)+1)%loop.gates.length,vel:6.8};
     for(let k=1;k<74;k+=.4){
        const d=gate.d+k,p=T10.pose(loop,d,{});
        if(!J.intersects104(t,p,p.tx,p.tz,c.spec.hl,c.spec.hw))continue;
        c.d=d-4.11;T10.pose(loop,c.d,c);
        if(J.intersects104(t,c,c.tx,c.tz,c.spec.hl,c.spec.hw))continue;
        city.visibleCars=[c];test(!J.walk104(t),'turn approach',t.q.key,t.walk,k);
        city.visibleCars=[];stats.turnTests++;break
     }
  }
  city.visibleCars=prev;zone.visibleCars=through;city.clock=tm;zone.clock=tm2
}
stats.coastYields=0;stats.masts=J.supports.length;
test(J.supports.length===J.lanes.length,'mast placement');
for(const q of plan.towns){
  for(const s of q.slow10.segments)for(const v of s.aprons104||[]){
     test(s.motor&&s.zebras.includes(v),'orphan apron',q.key,v);
     for(const side of [-1,1]){
        const p=SlowStreets10.at(s.road,v,side*(s.driveWidth*.5+.447));
        test(!q.lights.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<1.39),'lamp on apron',q.key,v)
     }
  }
}
for(const a of J.yield104){
   if(!a.route)continue;
   const f=Transit9.fleet,car={p:{...a.route.at(a.d-9,2.75),yaw:a.yaw},speed:4.5};f.push(car);
   test(J.warning104(a),'approaching shuttle',a.id);
   car.p.yaw+=Math.PI;
   test(!J.warning104(a),'leaving shuttle',a.id);
   f.pop();stats.coastYields++;
}
const {abs,hypot,cos,sin,PI,min,max}=Math;
for(const site of S.sites){
   const {p,a,d,yaw,w,boxes,chairs}=site;
   test(abs(p.x-a.x)<4.5&&abs(p.z-a.z)<4.5&&w>3,'stop location',a.index);
   const dir=sin(yaw)*(a.x-p.x)+cos(yaw)*(a.z-p.z);
   test(dir>1.21,'seat direction',a.index,dir);
   for(const box of boxes){
      if(box.kind==='roof'){test(box.bottom-p.y>2.3,'canopy height');continue}
      for(let i=-30;i<31;i++){
         const u=a.at(d+i*.1,22.15),dx=u.x-box.x,dz=u.z-box.z;
         const dist=hypot(max(0,abs(dx*box.c-dz*box.s)-box.w),max(0,abs(dx*box.s+dz*box.c)-box.d));
         stats.minSeatClearance=min(stats.minSeatClearance,dist);test(dist>.83,'wait zone',site.a.index)
      }
   }
   // Match both seat sockets from every other physical platform of this town.
   for(const from of L.byTown.get(a.q.key))for(const seat of [0,1]){
      const path=L.access(a,{...L.curb(from,seat)},seat);
      let clear=true;
      for(const b of path.path){
         for(let d=.001;d<b.len;d+=.129){
            const x=b.x+d*b.u,z=b.z+d*b.v,hit=solidAtFoot(x,z,a.q.G,.368,1.942);
            if(hit){test(false,'transfer',from.index,a.index,x,z,hit.kind,hit.x,hit.z);clear=false;break}
         }
      }
      if(clear)stats.terminalPaths++
   }
}
stats.minSeatClearance=round(stats.minSeatClearance);
for(const t of J.walkArms104)for(const pole of t.heads104){
   const q=t.q;
   for(const loop of [...t.city.loops,...t.zone104.loops]){
      const spec=T10.types[4],a={spec};
      if(loop.avenue&&abs(loop.avenue.cross-(loop.avenue.orientation?pole.z:pole.x))>28)continue;
      // Check samples near the pole with a coarse prepass outside the lane.
      for(let d=0;d<loop.length;){
         T10.pose(loop,d,a);
         const dx=pole.x-a.x,dz=pole.z-a.z,gap=hypot(dx,dz);
         if(gap<6){
            const u=abs(dx*a.tx+dz*a.tz)-spec.hl,v=abs(dx*a.tz-dz*a.tx)-spec.hw;
            test(hypot(max(0,u),max(0,v))>.232,'bus sweep',q.key,pole.x,pole.z,u,v);
            stats.carSweep++
         }
         d+=gap>9?min(23,gap-6):.38
      }
   }
}
for(const b of F.bridges)for(const [i,s] of b.access104.entries()){
   const p=b.path[i?3:0];
   test(p[0]===s.x&&p[1]===s.z&&p[2]===s.y,'landing',b.id,i);
   test(b.auto?s.exit===!!i:!s.exit,'belt direction',b.id,i);
   test(s.level&&abs(s.level.z-b.z)>22&&abs(s.level.z-b.z)<22.2,'alternate walk',b.id);
   test(s.hand*Math.sin(s.heading)<-.99,'entrance heading',b.id);
   test(!solidAtFoot(s.x,s.z,s.y,.338,1.86),'stair access',b.id);
   const top=b.boxes.find(r=>r.kind==='slab'&&abs(r.top-b.y-F.height)<.01);
   test(top&&top.bottom-b.y>6,'deck clearance',b.id);
   stats.bridgeEntrances++
}
for(const b of G.sites)for(const [i,c] of b.ends.entries()){
   const t=b.access104[i],p=c.calls[0],a=b.stops[i];
   test(p.x===t.x&&p.z===t.z&&t.y===p.y&&t.y-b.y>8,'B1 approach',t);
   test(t.to===b.access104[1-i].from&&p.label.includes(t.to),'B1 exit',t);
   test(!solidAtFoot(a.x,a.z,a.y,.338,1.86),'lift access',t);
   test(G.contains(b,b.x,b.y+1.7,b.z)&&!G.contains(b,b.x,t.y,b.z),'level separation',t);
   G.update({position:{x:b.x,z:b.z,y:b.y+1.7}});test(b.g?.visible,'passage not drawn');
   for(let z=a.z,dir=i?-1:1;(b.z-z)*dir>=0;z+=dir*.137)
      test(!solidAtFoot(b.x,z,b.y,.35,1.9),'B1 corridor',t.from,z);
   stats.B1++
}
const allPoints=JSON.parse(JSON.stringify(A.points));
test(A.byId.size===allPoints.length,'map keys');
for(const p of allPoints){
   test([p.x,p.y,p.z].every(Number.isFinite)&&!!p.name&&!!A.status(p.id),'map point',p.id);
   if(p.kind!=='bus')continue;
   for(const mini of [true,false])for(const px of [.1,.32,.9,2.1,6]){
      const batch=A.query({...p,mini,px,r:276});
      for(const [j,q] of batch.entries()){
         test(hypot(p.x-q.x,p.z-q.z)<=276,'map radius');
         for(let i=0;i<j;i++)test(hypot(batch[i].x-q.x,batch[i].z-q.z)*px>=(mini?15:21)-.0001,'map clutter');
      }
      stats.queries++
   }
}
stats.t3Posters=0;
for(const s of signs)if(s.opt.drawing?.startsWith('greenway104/')){
   const labels=[],draw={fillText(t){labels.push(t)},fillRect(){},arc(){},beginPath(){},fill(){}};
   s.opt.paint(draw,768,s.opt.pixels);
   const station=Greenway10.stops[Number(s.opt.drawing.split('/')[1])],index=labels.indexOf('本站');
   test(labels[index-1]===station.title,'station moved',s.name);
   const stops=Greenway10.stops.slice(0,6).map(a=>a.title);
   test(labels.slice(1).filter(t=>t!=='本站').join('/')===(station.dir>0?stops:stops.reverse()).join('/'),'route direction',s.name);
   stats.t3Posters++
}
test(stats.hubs===28&&S.sites.length===62&&stats.B1===24&&stats.t3Posters===12&&stats.coastYields>=35&&stats.turnTests>100,'coverage');
stats.night=nightScene;
test(nightScene.night&&!nightScene.day&&nightScene.gain===.83&&nightScene.faces===nightScene.anchors&&nightScene.pins===0,'night duplication');
test(S.source.attributes.position.count===1484,'Blender seat');
test(S.source.boundingBox.max.y<1.02&&S.source.boundingBox.min.y===0,'seat height');
test(stats.terminalPaths>200&&stats.bridgeEntrances>=20&&stats.turnTests>100&&stats.controlled===stats.signalArms,'complete coverage');
console.log(JSON.stringify({stats,errors,failures},null,2));
if(errors.length)process.exitCode=1;
if(process.env.STREET_VIEW){
 const out=path.resolve(process.env.STREET_VIEW),shots={};
 shots.sections=A.districts;shots.towns=J.groups.filter(g=>g.n.h.j===0&&g.n.v.j===0).map(g=>[g.q.key,g.n.x,g.q.G,g.n.z]);
 shots.access=F.bridges.map(b=>[b.id,b.name,b.auto,...b.access104.map(u=>[u.x,u.y,u.z,u.heading,u.route])]);
 shots.tubes=G.sites.map(b=>[b.name,b.x,b.y,b.z,...b.access104.map(u=>[u.x,u.y,u.z,u.detail])]);
 shots.platforms=L.stops.map(a=>[a.index,a.q.name,a.line.code,a.port,a.x,a.y,a.z,a.yaw,a.to.q.name]);
 shots.signals=J.walkArms104.slice(0,20).map(t=>[t.q.name,t.centre104.x,t.centre104.y,t.centre104.z,t.axes104.length,...t.heads104.map(u=>[u.x,u.y,u.z,u.yaw])]);
 const poles=J.walkArms104.flatMap(t=>t.heads104);
 let near=1e6,minHead=1e6;
 for(const [i,p] of poles.entries()){
    for(const a of poles.slice(0,i))near=min(near,hypot(p.x-a.x,p.z-a.z));
    for(const a of J.supports)minHead=min(minHead,hypot(p.x-a.x,p.z-a.z))
 }
 shots.minSeparation={near,minHead};
 fs.writeFileSync(out,JSON.stringify(shots,null,2))
}
// Optional single-threaded z buffer for near-field geometry inspection.
// Uses actual model triangles. R8's in-game text, sky, glass and shaders
// are intentionally excluded from this comparison.
if(process.env.STREET_MESH){
 const fs=require('fs'),z=require('node:zlib'),W=900,H=766,nx=3,ny=2,P=W*nx,Q=H*ny;
 const buf=new Uint8Array(P*Q*3),sun=new T.Vector3(-.34,.87,.33).normalize();
 const stage=(slot,children,eye,target,fov)=>{
    const cam=new T.PerspectiveCamera(fov,W/H,.03,200);
    cam.position.set(...eye);cam.lookAt(...target);cam.updateMatrixWorld(true);
    const VP=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    const depth=new Float32Array(W*H).fill(2);
    const start=(Math.floor(slot/nx)*H*P+(slot%nx)*W)*3;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
       const k=start+3*(j*P+i);
       buf[k]=186+55*j/H;buf[k+1]=212+24*j/H;buf[k+2]=220-4*j/H
    }
    for(const [mesh,index] of children){
       mesh.updateWorldMatrix(true,false);
       const m=mesh.matrixWorld.clone();
       if(mesh.isInstancedMesh){
          const local=new T.Matrix4();mesh.getMatrixAt(index,local);m.multiply(local)
       }
       const material=mesh.material;
       if(material.transparent)continue;
       const geo=mesh.geometry,{position:p,color:c}=geo.attributes,ix=geo.index;
       const world=[],uv=[],tint=material.color.clone();
       if(mesh.isInstancedMesh&&mesh.instanceColor)mesh.getColorAt(index,tint);
       for(let j=0;j<p.count;j++){
          const a=new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(m);
          const v=a.clone().applyMatrix4(VP);world.push(a);
          uv.push([(v.x+1)*.5*W,(1-v.y)*.5*H,v.z])
       }
       const e=new T.Vector3(),f=new T.Vector3(),color=new T.Color();
       for(let j=0;j<(ix||p).count;j+=3){
          const a=ix?ix.getX(j):j,b=ix?ix.getX(j+1):j+1,d=ix?ix.getX(j+2):j+2;
          const [x,y,h]=uv[a],[u,v,i]=uv[b],[s,t,k]=uv[d];
          if(min(h,i,k)<-1||max(h,i,k)>1)continue;
          const lo=max(0,Math.floor(min(x,u,s))),hi=min(W-1,Math.ceil(max(x,u,s)));
          const top=max(0,Math.floor(min(y,v,t))),end=min(H-1,Math.ceil(max(y,v,t)));
          const det=(u-x)*(t-y)-(s-x)*(v-y);
          if(hi<lo||end<top||abs(det)<.001)continue;
          const no=e.subVectors(world[b],world[a]).cross(f.subVectors(world[d],world[a])).normalize();
          const lum=material.isMeshBasicMaterial?1:.41+.71*max(0,no.dot(sun))+.16*no.y;
          color.copy(tint);if(c)color.multiply(new T.Color(c.getX(a),c.getY(a),c.getZ(a)));
          color.multiplyScalar(lum).convertLinearToSRGB();
          const r=min(255,color.r*255),g=min(255,color.g*255),blue=min(255,color.b*255);
          for(let b=top;b<=end;b++)for(let a=lo;a<=hi;a++){
             const w=((a-x)*(t-y)-(b-y)*(s-x))/det,o=((b-y)*(u-x)-(a-x)*(v-y))/det;
             if(w<0||o<0||w+o>1)continue;
             const zz=h+w*(i-h)+o*(k-h),at=b*W+a;
             if(zz>=depth[at])continue;
             depth[at]=zz;const l=start+3*(b*P+a);buf[l]=r;buf[l+1]=g;buf[l+2]=blue
          }
       }
    }
 };
 function meshes(g){
   const list=[];g.traverse(o=>{if(!o.isMesh)return;
      if(o.isInstancedMesh){for(let i=0;i<o.count;i++)list.push([o,i])}else list.push([o])
   });return list
 }
 const t=J.walkArms104.find(t=>t.heads104.length&&t.axes104.length);
 const u=t.heads104[0],v=u.yaw;
 t.city.visibleCars=[];t.zone104.visibleCars=[];
 camera.position.set(u.x,u.y+1.67,u.z);
 for(let i=0;i<2;i++)for(let k=0;k<41;k++){
    t.city.clock=t.zone104.clock=k;
    if(+J.walk104(t)!==i)continue;
    J.refresh(camera,2,true);
    const before=J.near104.slice(0,J.near104.indexOf(t));
    const idx=rows=>rows.reduce((n,t)=>n+t.heads104.length,0);
    stage(i,[[J.case104,idx(before)],[i?J.go104:J.stop104,idx(before.filter(a=>+a.walking104===i))]],
       [u.x+1.78*sin(v)+.61*cos(v),u.y+1.68,u.z+1.78*cos(v)-.61*sin(v)],[u.x,u.y+2.03,u.z],40);
    break
 }
 const s=S.sites[0],a=s.a,p=a.at(s.d+3.61,17.61);
 stage(2,meshes(s.obj),[p.x,p.y+1.79,p.z],[s.p.x,s.p.y+1.42,s.p.z],47);
 for(const i of [0,1]){
    const b=F.bridges.find(b=>b.auto===!!i),u=b.access104[0];
    stage(3+i,[...meshes(b.detail),...meshes(b.medium),...meshes(b.close),...b.root.children.filter(o=>o.isInstancedMesh).flatMap(meshes)],
       [u.x+u.hand*4.39,u.y+1.62,u.z+1.43],[u.x-u.hand*1.3,u.y+1.52,u.z],42)
 }
 const b=G.sites[0];stage(5,meshes(b.g),[b.x-.57,b.y+1.71,b.z+b.L-10.24],[b.x+2.6,b.y+1.21,b.z+b.L-6.28],70);
 const width=P/2,height=Q/2,scan=Buffer.alloc(height*(width*3+1));
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const k=(2*y*P+2*x)*3;
    for(let c=0;c<3;c++)scan[y*(width*3+1)+x*3+c+1]=x%(W/2)<2||y%(H/2)<2?248:
       (buf[k+c]+buf[k+c+3]+buf[k+c+P*3]+buf[k+c+P*3+3])/4
 }
 const u32=n=>{const q=Buffer.alloc(4);q.writeUInt32BE(n>>>0);return q};
 const chunk=(t,p)=>{const b=Buffer.concat([Buffer.from(t),p]);return Buffer.concat([u32(p.length),b,u32(z.crc32(b))])};
 fs.writeFileSync(process.env.STREET_MESH,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),
    chunk('IHDR',Buffer.concat([u32(width),u32(height),Buffer.from([8,2,0,0,0])])),chunk('IDAT',z.deflateSync(scan)),chunk('IEND',Buffer.alloc(0))]))
}
