'use strict';
// CPU-only Three.js fixture. Run from a merged source tree. No game
// server, persistent profile, DOM, screenshots or network connections.
const fs=require('node:fs'),path=require('node:path');
const own=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(p,'utf8');
const source=process.env.TWINBERRY_BASE?path.resolve(process.env.TWINBERRY_BASE):own;
const file=f=>[own,source].map(d=>path.join(d,f+'.js')).find(p=>fs.existsSync(p)),s=f=>read(file(f));
const section=(f,start,stop)=>s(f).split(start).at(-1).split(stop)[0];
const f=s('liner100');
const liner='const Liner100=partial9.liner=(()=>{const S=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)},L=(a,b,t)=>a+(b-a)*t;const lines=[],'+f.split('lines=[],')[1].split(' const sky=')[0]+' function terminal(line,side){'+f.split(' function terminal(line,side){')[1].split(' // Shared enamel timetable')[0]+' return {lines,byTown,stops,setCar,alignment:sample}})();';
const lines=[
s('scene').split('const canv=')[0],
s('roads100').split('const Arteries10=')[0],s('province'),
'const scene=new T.Scene(),Province=surveyIsland9(data),{coast,groundY}=Province;',
...['dogleg10','sailWalk10','doubleWay10','circles10','boulevard10','slowstreets10','galleriaPlan10','blocks10','grades10','townways10'].map(s),
s('galleriaArt10').split(' const {travertine:')[0]+' return {styles}})();',s('boroughs10').split('const Boroughs10=')[0],
'const Boroughs10=(()=>{'+section('boroughs10','const Boroughs10=(()=>{',' if(typeof jadeWestForm10')+'return plan})();',
'const Arteries10=(()=>{ const routes=arterySurvey100(),half=24,curb=20.5,section=[-half,-curb,-1,1,curb,half],reach=56,cell=64,cells=new Map(),portMap={},key=(x,z)=>Math.floor(x/64)*512+Math.floor(z/64); const at=(p,w=0,h=0)=>'+section('roads100',' const at=(p,w=0,h=0)=>',' const paints=new Map()')+'for(const r of routes)profile(r);return {routes,portMap,surface}})();',

`const cam=new T.PerspectiveCamera(63,1,.1,5000),P={x:9900,y:20,z:0},state={time:0,seat:0},Trips={clock:()=>state.time,receivers:{},handlers:[],shortcuts:{},peer:()=>state.peer?.trip},bodyRadius=.31;
const byTown=new Map();for(const q of Boroughs10.towns){
 const ports=Object.keys(Arteries10.portMap[q.key]||{}).map(port=>({port,line:{cars:[]}}));byTown.set(q.key,ports);
 SlowStreets10.prepare(q);Boulevard10.start(q);
 for(const r of q.streets)if(!r.j&&r.orientation&&q.key==='jade')r.jadeFlare40={turn:38};
}
 `,liner,
];
const ix=lines.findIndex(r=>r.includes('const byTown=new Map()'));
lines.splice(ix,0,
 s('models').split('function modelMap')[0],s('people').split('const makeup=')[0],
 'const makeup=new Proxy({},{get:()=>null}),islandTextures={},lut=null,supportAt=()=>0,boulders={paint:{}},boxG=new T.BoxGeometry(),Y=new V(0,1,0),acts=[],game={tick:()=>{},action:(x,y,z,range,label,fn)=>{let a={x,y,z,range,label,fn};acts.push(a);return a}};',
 s('ridgekit').split(' function canvasTexture')[0]+' function action(x,y,z,r,label,fn,when,weight){let a=game.action(x,y,z,r,label,fn);a.when=when;a.weight=weight;return a}return {group,hash,draw,model,phong,action}})();',
 ...['人物素材/islanders103','style103','faceArt103','atelier103','portrait103','actors','wardrobe','pedestrian10'].map(s));
lines.push('const partnerModels=[playerSlot103("red"),playerSlot103("blue")],Citizen={profile:{wear:"",appearance:{}}};',
  s('outfit9'),s('cabinCrew10'),
 `let k=0;
for(const q of Boroughs10.towns){
 const noop=new Proxy({},{get:()=>()=>{}});
 TownWays10.build(q,noop,noop);
 for(const e of q.ways10.ends)if(e.court104)k++
}
console.log({k})
`,
 s('车辆素材/coach104'),s('traffic10').replace('return {stands104,ports104','return {transfer104,pedestrians,step,stands104,ports104'),
 `
let live=0;
const toast=console.log;
Object.assign(Trips,{
 together(s){return state.peer?.trip?.id===s.token?state.peer.trip:null},
 begin(s){this.active=s;s.t=s.pan=s.tilt=0;s.origin={...P};s.token=44;s.enter?.();return s},
 status(t,h){this.label=t},
 leave(t,p){const s=this.active;this.active=null;s.free();Object.assign(P,p||s.exit())},
 camera(){},gaze(){}
});
`,s('car104'));
const test=process.argv[2]||'quick';
const cases={
 door:`(()=>{
 const T10=Traffic10,A=Car104,b=A.byId.get('cab104_river_W_P'),c=A.next(b).car;
 const step=.05,actor=(x,z)=>({x:c.x+x*c.tz+z*c.tx,y:c.y,z:c.z-x*c.tx+z*c.tz});
 const mark=actor(-1.282,-.2),outside=actor(-5,-6),geometry=Coach104.geometry('Slider').getAttribute('position');
 const frame=()=>{state.time+=step;T10.tick(state.time,step)};
 const check=(ok,name)=>{if(!ok)throw Error(name)};
 let closest=Infinity,held=0;
 Object.assign(P,mark);cam.position.set(c.x,c.y+3,c.z+4);
 check(!T10.contact(P.x,P.z,P.y,.266,1.822),'initial capsule');
 for(let i=0;i<370;i++){
    frame();
    check(c.park104===b&&c.vel===0&&A.doorBlocked(c),'locally occupied');
    check(c.open104===1,'door drive');
    for(let j=0;j<geometry.count;j++){
       const y=geometry.getY(j)+.005;
       if(y<.266||y>1.49)continue;
       const x=geometry.getX(j)-.129*min(1,c.open104*5);
       const z=geometry.getZ(j)-1.133*clamp((c.open104-.08)/.92,0,1);
       closest=min(closest,hypot(x+1.282,z+.2)-.266)
    }
    held++
 }
 check(closest>0,'door mesh touched player');
 const pause=c.pause104;
 Object.assign(P,outside);state.peer=mark;
 for(let i=0;i<12;i++){frame();check(c.vel===0&&c.open104===1&&A.doorBlocked(c),'companion guard')}
 state.peer={...mark,trip:{kind:'car104',slot:c.id+1,ready:1}};
 check(A.doorBlocked(c),'other car passengers');
 state.peer.trip.slot=c.id;check(!A.doorBlocked(c),'same car self-block');
 state.peer=null;
 const leave=state.time;
 while(c.vel<.08&&state.time<leave+3)frame();
 const latency=state.time-leave;
 check(c.open104===0&&latency<1&&c.vel>.08,'normal departure');
 const from=c.d;
 for(let i=0;i<120;i++)frame();
 const distance=(c.d-from+c.loop.length)%c.loop.length;
 check(distance>4,'vehicle failed to depart');
 // A second vehicle has begun to deploy. A bystander at the trailing
 // quarter must stop the slider at its current position, in both directions.
 const second=A.courts.find(s=>s.q.key==='hearth'&&A.next(s).dist===0)||
              A.courts.find(s=>s.q.key==='lodge'&&A.next(s).dist===0);
 const car=A.next(second).car;
 Object.assign(P,{x:car.x-1.35*car.tz-1.91*car.tx,y:car.y,z:car.z+1.35*car.tx-1.91*car.tz});
 cam.position.set(car.x,car.y+3,car.z+4);
 car.open104=.38;car.pause104=2.51;
 for(let i=0;i<20;i++){frame();check(car.open104===.38&&car.vel===0,'trailing quarter guard')}
 Object.assign(P,outside);
 for(let i=0;i<13;i++)frame();
 check(car.open104>.99,'resume opening');
 for(let i=0;i<65;i++)frame();
 check(car.open104===0&&car.vel>.08,'resume closing');
 console.log({id:c.id,held,closest,pause,latency,distance,partialStroke:car.id})
})()
`,
 signal:`(()=>{
 const T10=Traffic10;
 const base=T10.cities.flatMap(z=>z.loops).find(l=>!l.folded&&l.gates.some(g=>!g.turn&&!g.meter40&&!g.buffer45));
 const g=base.gates.find(t=>!t.turn&&!t.meter40&&!t.buffer45);
 if(!base||!g)throw Error('missing signal');
 const l={...base,bays:[],cars:[]},spec=T10.types[1];
 const c={id:98213,spec,d:g.d-spec.hl-.68,loop:l,vel:3,spin:0,stopped:0,blinkMetres:0,gate:l.gates.indexOf(g),cruise:9};
 c.lead=c;l.cars.push(c);T10.pose(l,c.d,c);
 const z={q:l.q,cars:l.cars,clock:10.44-g.shift};
 let held=0,release=0,seen=false;
 for(let i=0;i<360;i++){
    const people=[];
    if(c.line104&&i<25){
       const p=T10.pose(l,c.d+c.spec.hl+.67,{});
       people.push({...p,r:.405,vx:0,vz:0});seen=true
    }
    const before=c.d;
    T10.step(z,people,.05);
    const phase=T10.phase(g,z.clock);
    if(i>=25&&phase>=11&&!release){
       if(c.d!==before||c.d+spec.hl>=g.d)throw Error('red line crossed after a step-out');
       held++
    }
    if(!release&&c.d+spec.hl>=g.d)release=phase
 }
 console.log({held,release,seen});
 if(held<200||!release||release>9||!seen)throw Error('recheck failed')
})()
`,
 court:`const stage=${s('检查工具/checkCourt104')};console.log(stage);
 if(stage.failed.length)throw Error('terminal geometry');`,
 service:`(()=>{
 const b=Car104.byId.get('cab104_river_W_P'),dest=Car104.destinations(b)[0].stop;
 const c=Car104.next(b).car,sets=[];
 const charge=()=>Car104.status104(b).charge.map(p=>p.percent);
 const before=charge();
 Object.assign(P,Car104.landing(b,0));cam.position.set(P.x,P.y+5,P.z);
 const s=Car104.board(b,dest);let last=-1;
 for(let i=0;i<2200&&Trips.active;i++){
    state.time+=.05;s.tick(.05);Traffic10.tick(state.time,.05);
    if(!Trips.active)break;
    s.lens();s.cast(state.time);cam.position.set(P.x,P.y+3,P.z);
    if(c.open104>.01&&c.vel>.05)throw Error('moving with open door');
    const phase=s.cab104.phase;
    if(last!==phase){
       sets.push({time:+state.time.toFixed(2),phase,id:c.id,velocity:+c.vel.toFixed(3),x:+c.x.toFixed(3),z:+c.z.toFixed(3),door:+c.open104.toFixed(3)});
       last=phase
    }
 }
 const a=Car104.status104(b),after=charge();
 const error=hypot(P.x-dest.x,P.z-dest.z);
 console.log({from:b.name,to:dest.name,sets,boards:a.boards,departures:a.departures,alighted:dest.off104,error,before,after});
 if(Trips.active||a.boards!==1||a.departures<1||dest.off104!==1||error>2.1||sets.length<5||
    !after.every((k,i)=>k>before[i]))throw Error('actual ride and charging')
})()`,
 quick:`const audit=${s('检查工具/checkCar104')};console.log(audit);
if(audit.failed.length)throw Error('car104');

 if(Car104.byTown.size!==28)throw Error('towns');
 `,
 rider:`(()=>{
 const api=Car104,b=api.byId.get('cab104_river_W_P'),target=api.destinations(b)[0].stop;
 let tests=0;
 function test(x,name){tests++;if(!x)throw Error(name)}
 function tick(dt=.05){
    const s=Trips.active;
    state.time+=dt;if(s)s.tick(dt);
    Traffic10.tick(state.time,dt);
    if(Trips.active){s.lens();s.cast(state.time)}
    cam.position.set(P.x,P.y+3,P.z)
 }
 state.seat=0;state.joined=true;
 Object.assign(P,api.landing(b,0));Outfit9.update();
 const c=api.next(b).car,s=api.board(b,target);
 test(s.cab104.phase===1&&!s.draw,'on board');
 for(let i=0;i<45;i++)tick();
 test(s.cab104.phase===2,'await door');
 state.peer={x:c.x-c.tz*1.24,y:c.y,z:c.z+c.tx*1.24};
 for(let i=0;i<19;i++)tick();
 test(c.vel===0&&c.open104>.95,'door occupied');
 state.peer=null;
 for(let i=0;i<26;i++)tick();
 test(s.cab104.phase===3&&c.vel>0&&c.open104===0,'depart');
 const pack={kind:'car104',id:s.token,...s.net()};
 for(let i=0;i<3;i++){
    s.cab104.view=i;state.peer={trip:{...pack,driver:0,seat:1}};
    tick();
    test(partnerModels[1].root.visible,'companion seated');
    test(partnerModels[0].root.visible===(i===2),'own visibility');
    if(i===2)test(partnerModels[0].root.position.distanceTo(partnerModels[1].root.position)>.80,'distinct seats')
 }
 state.peer=null;test(!!Trips.active,'driver remains');
 s.requestStop104();
 for(let i=0;i<2100&&Trips.active;i++)tick();
 test(!Trips.active&&!c.hold104&&!c.door104,'end');
 test(hypot(P.x-target.x,P.z-target.z)<2.1,'landing');
 state.seat=1;state.peer={trip:pack};Outfit9.update();
 test(api.canJoin(pack),'join eligibility');
 test(!api.canJoin({...pack,seat:1})&&!api.canJoin({...pack,route:-2}),'bad seat or route');
 const g=Trips.receivers.car104(pack);
 for(let i=0;i<7;i++)tick();
 test(api.remote&&g.cab104.seated&&api.remote.id===pack.slot,'mirror');
 test(g.net().seat===1&&g.net().driver===0,'guest flags');
 g.requestStop104();test(g.net().hold===1,'relay');
 state.peer=null;
 for(let i=0;i<26;i++)tick();
 test(!Trips.active&&!api.remote&&!c.remote104,'disconnect');
 test(hypot(P.x-b.x,P.z-b.z)<2.1,'guest safe');
 console.log('passengers OK',tests)
})()
`,
 crossing:`(()=>{
 const A=Car104,sim=Traffic10,b=A.byId.get('cab104_river_W_P'),c=A.next(b).car;
 const outside={...P},track=c.loop;
 const person=sim.pose(track,b.d+15,{});
 Object.assign(P,{x:person.x,y:person.y,z:person.z});cam.position.set(P.x,P.y+4,P.z);
 c.pause104=0;
 let near=100,stopped=0,checks=0;
 for(let i=0;i<370;i++){
   state.time+=.05;sim.tick(state.time,.05);
   const dist=hypot(c.x-P.x,c.z-P.z);near=min(near,dist);
   if(sim.contact(P.x,P.z,P.y,.266,1.822))throw Error('vehicle intruded on actor');
   if(dist<5&&c.vel<.05)stopped++;checks++
 }
 if(stopped<20)throw Error('no wait for crossing '+stopped);
 Object.assign(P,outside);const before=c.d;
 for(let i=0;i<90;i++){state.time+=.05;sim.tick(state.time,.05)}
 const travel=(c.d-before+track.length)%track.length;
 if(travel<3)throw Error('stuck after crossing');
 console.log({checks,stopped,near,travel})
})()
`,
 pair:`(()=>{
 const api=Car104,b=api.byId.get('cab104_river_W_P'),target=api.destinations(b)[0].stop;
 const host=state.seat=Number(process.env.SEAT104||0),near=partnerModels[1],far=partnerModels[0];
 state.joined=true;state.peer=null;
 Object.assign(P,api.landing(b,host));Outfit9.update();
 const c=api.next(b).car,s=api.board(b,target);
 let gap=100,frame=0,prior=[null,null],jump=0;
 for(let j=0;j<6000&&Trips.active;j++){
    state.time+=.025;
    if(s.cab104.phase===3&&!state.peer){
       state.peer={trip:{...s.net(),kind:'car104',id:s.token,driver:0,seat:1-host}};
       Outfit9.update()
    }
    s.tick(.025);if(!Trips.active)break;
    Traffic10.tick(state.time,.025);s.lens();s.cast(state.time);
    cam.position.set(P.x,P.y+3,P.z);
    if(s.cab104.phase===5){
       for(let k=0;k<2;k++){
          const m=partnerModels[k].root;
          if(!m.visible)throw Error('hidden');
          if(prior[k])jump=max(jump,prior[k].distanceTo(m.position));
          prior[k]=m.position.clone()
       }
       gap=min(gap,near.root.position.distanceTo(far.root.position));frame++
    }
 }
 console.log({host,frame,gap,jump});
 if(Trips.active||frame<144||gap<.55||jump>.137)throw Error('pair clearance');
})()
`,
 flow:`const sim=Traffic10,all=sim.cities.concat(sim.highways,sim.boulevards),fleet=all.flatMap(z=>z.cars);
let worst=0,red=0,park=0,gates=0,contacts=0,transfers=0,movements=0,maxWait=0;
const bad=[],arrivals=new Map(),dwells=[],occ=new Set();
const paint=[0,0,0],nose=[0,0,0],entry=[0,0,0];
const clearance={closed:0,mean:0,longest:0,overlap:0,premature:0,stillInside:0};
const mod=(x,l)=>x-l*Math.floor(x/l);
function record(g,z,list,overshoot,dist){
    const when=z.clock-.05*overshoot/dist;
    const phase=sim.phase(g,when),i=phase<9?0:phase<11?1:2;
    list[i]++;
    if(i===2&&bad.length<20)bad.push(['red',g.x,g.z,g.h,g.s,when,phase]);
    return when
}
function track(z,c){
    if(!c.move)return;
    const l=c.loop,n=c.d+c.spec.hl;
    if(c.auditBox){
       const old=c.auditBox;
       old.left-=c.move;
       if(old.left<=0){
          const time=z.clock+.05*old.left/c.move-old.start;
          clearance.closed++;clearance.mean+=time;clearance.longest=max(clearance.longest,time);
          c.auditBox=null
       }else if(c.meter40!==old.meter)clearance.premature++
    }
    for(const g of l.gates){
       const d=mod(n-g.d,l.length),edge=mod(d+.152,l.length);
       const admit=mod(d+.48+(g.buffer45||0),l.length);
       if(admit<c.move)record(g,z,entry,admit,c.move);
       if(edge<c.move)record(g,z,paint,edge,c.move);
       if(d<c.move){
          const when=record(g,z,nose,d,c.move);
          if(g.meter40){
             if(c.auditBox||c.meter40!==g.meter40)clearance.overlap++;
             c.auditBox={meter:g.meter40,start:when,left:g.meter40.exit+2*c.spec.hl-d}
          }
       }
    }
}
const busesTotal=Liner100.lines.reduce((n,l)=>n+l.cars.length,0);
let stopsWithDoor=0,earlyExit=0,passed=0;
const snapshot=Car104.courts.map(a=>Car104.status104(a));
function hit(a,b){
 const dx=b.x-a.x,dz=b.z-a.z;
 if(dx*dx+dz*dz>30||abs(a.y-b.y)>1.8)return false;
 for(const [c,v] of [[a,b],[b,a]]){
  const dot=abs(c.tx*v.tx+c.tz*v.tz),cross=abs(c.tx*v.tz-c.tz*v.tx);
  if(abs(dx*c.tx+dz*c.tz)>=c.spec.hl+dot*v.spec.hl+cross*v.spec.hw-.001||abs(dx*c.tz-dz*c.tx)>=c.spec.hw+dot*v.spec.hw+cross*v.spec.hl-.001)return false
 }
 return true
}
for(let k=0;k<5200;k++){
 state.time+=.05;
 const buses=[];
 for(const r of Liner100.lines){
    r.last=state.time;
    for(const o of r.cars){
       const f=sim.coachGate45(o.p);
       const nxt=r.cars[(o.slot+1)%r.cars.length],headway=(nxt.age-o.age+r.cycle)%r.cycle;
       o.turnPace45=f;
       const p=Liner100.setCar(o,o.age+.05*min(f,clamp((headway-8.56)/1.94,0,1)));
       if(k%3===0)
          buses.push({id:'B'+r.road.id,tx:p.s,tz:-p.c,x:p.x,y:p.y,z:p.z,spec:{hl:2.504,hw:1.139}})
    }
 }
 for(let z of all){
    for(let c of z.cars){
       const g=c.loop.gates[c.gate];
       c.g=g;c.startX=c.x;c.startZ=c.z;c.oldPark=c.park104
    }
    sim.step(z,sim.pedestrians(z,state.time),.05);
    for(let c of z.cars){
       track(z,c);if(c.change104)transfers++;
       if(c.g&&c.loop.gates[c.gate]!==c.g){
          gates++;
          if(sim.phase(c.g,z.clock)>=11)red++
       }
       if(c.park104&&!c.oldPark)park++;
       if(c.park104?.kind==='platform'){
          if(c.vel>.14)throw Error('rolling in a berth');
          if(!arrivals.has(c))arrivals.set(c,{site:c.park104,t:state.time,opened:false});
          const dwell=arrivals.get(c);if(c.open104>.92)dwell.opened=true
       }else if(arrivals.has(c)){
          const d=arrivals.get(c),time=state.time-d.t;arrivals.delete(c);
          if(time<2.5||c.open104>.001)earlyExit++;
          if(d.opened)stopsWithDoor++;
          occ.add(d.site);dwells.push(time);
          if(d.site.e.q.key==='river'&&d.site.e.port==='W'&&passed++<6)
             console.log('river W',c.id,d.site.loop.band,+time.toFixed(2),d.opened)
       }
       if(c.stopped>maxWait){maxWait=c.stopped;if(maxWait>65&&k%100===0)console.log(k,c.id,c.reason,c.x,c.z,c.loop.zone?.q.key||c.loop.q?.key)}
    }
 }
 sim.transfer104();
 for(const c of fleet){const move=hypot(c.x-c.startX,c.z-c.startZ);if(move>1.23)console.log("warp",k,c.id,c.x,c.z);worst=max(worst,move)}
 if(k%3===0){
   const grid=new Map();
   for(let c of fleet.concat(sim.parked104,buses)){
      let i=Math.floor(c.x/6),j=Math.floor(c.z/6);
      for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
         let list=grid.get(a*5000+b);if(!list)continue;
         for(let v of list)if((v.loop||v.parked104)&&hit(c,v)){
            contacts++;
            if(bad.length<10)bad.push([k,c.loop?.zone?.q.key||c.loop?.q?.key,c.loop?.lane,c.id,v.id,c.x,c.z,c.d,v.d,c.reason,v.reason])
         }
      }
      const key=i*5000+j;
      if(!grid.has(key))grid.set(key,[]);grid.get(key).push(c)
   }
 }
}
const stalled=fleet.filter(c=>c.stopped>49).map(c=>[c.id,c.loop.zone?.q.key||c.loop.q?.key,c.reason,c.stopped,c.x,c.z]);
console.log({gates,red,park,contacts,worst,maxWait,transfers,bad,stalled:stalled.length},stalled.slice(0,4))

 clearance.stillInside=fleet.filter(c=>c.auditBox).length;
 clearance.mean/=max(1,clearance.closed);
 console.log({entry,paint,nose,clearance});
 const complete=Car104.courts.filter(b=>Car104.status104(b).departures>0);
 const final=Car104.courts.map(a=>Car104.status104(a)),charged=final.reduce((n,a)=>n+a.charge.filter(p=>p.percent===100).length,0);
 console.log({courts:complete.length,lanes:occ.size,stops:dwells.length,stopsWithDoor,earlyExit,minDwell:Math.min(...dwells),charged,busesTotal,lines:Liner100.lines.length,river:Car104.status104('cab104_river_W_P')});
 if(nose[2]||paint[2]||entry[2]||clearance.premature||clearance.overlap||earlyExit||complete.length!==44||charged<88||red||contacts||worst>1.24||transfers<500||park<500||maxWait>119)throw Error('traffic audit')
 `
};
if(!Object.hasOwn(cases,test))throw Error('quick / court / service / rider / crossing / pair / flow / door / signal');
lines.push(cases[test]);
new Function('THREE','data','civicSpec',lines.join('\n;\n'))(require(file('three.min')),
   JSON.parse(read(path.join(source,'site.json'))),JSON.parse(read(path.join(source,'civic.json'))));
