'use strict';
// Runs in node. Transport code and T3 crew are unmodified. Terrain, time,
// actions and the trip manager are minimal offline fixtures. No browser here.
const {get,T,load,src}=require('./probe.cjs'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
// Compare exactly the same return bay and stop geometry. A source tree
// without Git history can supply the earlier shuttle via T3_BEFORE.
const file=path.resolve(process.argv[2]||path.join(src,'shuttle10.js'));
const ref='ac7e00dabd8c0bb000fdaf0b676b324f72a789e9:源码/shuttle10.js';
const base=process.env.T3_BEFORE||{source:require('node:child_process').execFileSync(
 'git',['-C',src,'show',ref],{encoding:'utf8',maxBuffer:1024*1024})};
const {abs,hypot,PI,min,max}=Math;
const results={};
const near=(x,y,eps=1e-7)=>assert(abs(x-y)<eps,x+' vs '+y);
const budget=g=>{const m={tri:0,draws:0};g.traverseVisible(o=>{if(o.isMesh&&!o.userData.cabinActor){m.tri+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1);m.draws++}});return m};
const getState=f=>f.line.cars.map(c=>[c.slot,c.age,c.p.x,c.p.y,c.p.z,c.p.yaw,c.q.index,c.q.d,c.q.t,c.q.speed,+c.q.waiting,+c.brake,c.wheel]);
const reach=(o,d)=>[o.p.x+d,o.p.y,o.p.z];
const shown=g=>{const x=[];g.traverseVisible(o=>{if(o.userData.staffRole)x.push(o)});return x};
const target=[479.1,3.301,-451.947];
function hold(f){
 const {line,car,game}=f;
 car.age=215.8157;car.q=line.sample(car.age);car.p=line.pose(car.q.d);
 game.sim(1,0)
}
function same(){
 const baseline=load(base,false),fresh=load(file,true);
 hold(baseline);hold(fresh);
 const {line,car,game,state,see,cam,Trips,readout}=fresh;
 assert.deepEqual(fresh.readout.physics,baseline.readout.physics,'registration changed');
 assert.equal(JSON.stringify(line.stops),JSON.stringify(baseline.line.stops));
 const stable=getState(fresh);
 assert.deepEqual(stable,getState(baseline));
 assert(car.simple.visible&&!car.g.visible);
 baseline.see(target);see(target);
 assert(baseline.car.simple.visible&&!baseline.car.g.visible,'baseline pop missing');
 assert(car.g.visible&&car.detail.visible&&!car.simple.visible);
 assert(line.cars.every(c=>c.rim.position.x>0&&c.rim.position.z>1.21&&c.stop.name==='制动灯组'));
 assert.equal(shown(car.g).filter(o=>o.userData.staffRole==='driver').length,1);
 const origin=new T.Vector3(car.p.x,car.p.y,car.p.z),driver=shown(car.g).find(o=>o.userData.staffRole==='driver');

 near(driver.position.x,.397);near(driver.position.z,1.065);near(driver.position.y,.943-.396*.974);
 near(car.rim.position.x,.397);near(car.rim.position.z,1.48);near(car.rim.position.y,1.291);
 const counts={},poses=[.51,3.1,18,42,46.999,47.001,73.999,74.001,95,131.999,132.001,340,431.999,432.001,820];
 let calls=0,stableSamples=0;
 for(let i=0;i<4;i++)for(const d of i%2?[...poses].reverse():poses){
    const p=reach(car,d);
    if(i%2===0){cam.position.fromArray(p);game.sim(1,.144)}else see(p,2);
    const chosen=d<74?car.g:car.simple;
    assert.equal(car.g.visible,d<74);
    assert.equal(car.simple.visible,d>=74&&d<432);
    if(d<74)assert.equal(car.detail.visible,d<47);
    if(d<432){
       const sum=budget(chosen);
       const label=d<47?'near':d<74?'middle':d<132?'street':'horizon';
       counts[label]=sum;
       assert(sum.draws<=(d<47?9:d<74?6:5));
       assert(sum.tri>1850&&sum.tri<(d<47?32500:d<132?10600:2600));
       near(chosen.position.distanceTo(origin),0);
       const kit=d<74?car.nearKit:car.streetKit;
       for(const w of ['body','wheels','rubber','glass']){
          const g=kit[w].geometry;assert(g.attributes.position.count===g.attributes.enamel46.count);
          if(i>0)continue;
          const n=g.attributes.position.count;assert(g.index.array.every(i=>i<n));
          assert(g.attributes.position.array.every(Number.isFinite));
          assert(g.attributes.normal.array.every(Number.isFinite))
       }
       for(let j=0;j<4;j++){
          const A=new T.Matrix4(),B=A.clone(),w=car.wheels[j];
          kit.wheels.getMatrixAt(j,A);kit.rubber.getMatrixAt(j,B);
          const p=new T.Vector3().setFromMatrixPosition(A);near(abs(p.x),.881);near(p.y,.318);near(abs(p.z),1.299);
          near(p.distanceTo(w.position),0,1e-6);
          near(p.distanceTo(new T.Vector3().setFromMatrixPosition(B)),0,1e-6)
       }
    }
    calls++;assert.deepEqual(getState(fresh),stable);stableSamples+=line.cars.length
 }
 see(target);const actors=shown(car.g);
 assert(actors.includes(driver),'driver at the street stop was lost');
 assert.equal(actors.length,2);
 Trips.active={green:car};see(reach(car,532));assert(car.g.visible&&car.detail.visible);Trips.active=null;see(target);
 assert.deepEqual(getState(fresh),stable);
 assert.equal(readout.clock,1);assert.equal(readout.peer,1);
 // Independent lamp pass at frozen time, without touching the vehicle clock.
 const lights=[];
 for(const d of [3,54,90,211])for(const lit of [true,false]){
    car.brake=lit;see(reach(car,d));
    assert.equal((d<74?car.nearKit:car.streetKit).stop.visible,lit);
    lights.push([d,lit])
 }
 for(const d of [6,62,114,170])for(const m of [0,4,7.77,17.3]){
    car.age=11*line.period+m;car.q=line.sample(car.age);car.p=line.pose(car.q.d);see(reach(car,d));
    const flag=car.q.waiting||car.q.t>line.period-line.moving*.239;
    assert.equal((d<74?car.nearKit:car.streetKit).stop.visible,flag)
 }
 assert.equal(readout.clock,1);assert.equal(readout.peer,1);
 results.present={baselineAtWest:'simple',currentAtWest:'near',calls,stableSamples,clock:readout.clock,peer:readout.peer,crew:actors.map(o=>o.name),budgets:counts,lamps:lights.length+16,registration:fresh.readout.physics.length};
}
function dynamics(){
 const old=load(base,false),now=load(file,false);
 let frames=0,yields=0,maximumTurn=0,checks=0;
 for(const f of [old,now]){
   const p=f.line.cars[2].p;
   f.P.x=p.x+12*p.s;f.P.z=p.z-12*p.c;
 }
 for(let j=0;j<2600;j++){
   for(const f of [old,now]){
      if(j===190){f.P.x=-10;f.P.z=15}
      if(j===245){
         const p=f.line.cars[3].p;f.Crowd10.list.push({x:p.x+p.s*10,y:p.y,z:p.z-p.c*10})
      }
      if(j===315)f.Crowd10.list.length=0;
      if(j===451){
         const p=f.line.cars[4].p;f.state.peer={x:p.x+p.s*11,y:p.y,z:p.z-p.c*11}
      }
      if(j===515)f.state.peer=null;
      const dt=j%6===0?.185:.099;
      const car=f.line.cars[9];f.state.time+=dt;f.cam.position.set(car.p.x+5,car.p.y+1.4,car.p.z+2.61);
      f.game.sim(f.state.time,dt)
   }
   assert.deepEqual(getState(old),getState(now));
   if(now.line.cars[2].brake&&j<190)yields++;
   for(const c of now.line.cars){
      if(!c.g.visible)continue;
      assert.equal(c.stop.visible,c.brake||c.q.waiting||c.q.t>now.line.period-now.line.moving*.239);
      for(const w of c.wheels){
         near(w.rotation.x,c.wheel);
         if(w.position.z<0)near(w.rotation.y,0);
         maximumTurn=max(maximumTurn,abs(w.rotation.y));
         checks++
      }
   }
   frames++
 }
 assert(yields>0&&maximumTurn>.40);
 assert.equal(now.readout.clock,frames);
 assert.equal(now.readout.peer,frames);
 results.motion={frames,vehicleStates:10*frames,playerHeldFrames:yields,angleChecks:checks,maxSteerDeg:maximumTurn*180/PI}
}
function ride(){
 const old=load(base,false),now=load(file,false);const runs=[];
 for(const [from,to,seat] of [[0,5,0],[6,11,1],[5,9,0],[11,3,1]]){
  const begin=f=>{
    Object.assign(f.P,f.line.stops[from].entry);f.state.seat=seat;
    f.cam.position.set(f.P.x,f.P.y+1.64,f.P.z);
    return f.line.board(from,to)
  };
  const a=begin(old),b=begin(now),seen=new Set();
  let frames=0,pax=0;
  while(now.Trips.active&&frames<5500){
     for(const f of [old,now]){
        const dt=.055;f.state.time+=dt;f.Trips.tick(dt);f.game.sim(f.state.time,dt);
        f.cam.position.set(f.P.x,f.P.y+1.64,f.P.z)
     }
     assert.equal(!!now.Trips.active,!!old.Trips.active);
     assert.deepEqual(a.net(),b.net());assert.deepEqual(old.P,now.P);
     assert.equal(a.phase,b.phase);seen.add(b.phase);
     if(b.phase===2){
        const p=b.green.p,w=seat?.421:-.421;
        near(now.P.x,p.x-p.c*w+p.s*.037);
        near(now.P.z,p.z-p.s*w-p.c*.037);
        near(now.P.y,p.y+.489);
        pax++
     }
     if(frames%5===0)now.see(target,2);
     frames++
  }
  assert(!now.Trips.active&&seen.has(1)&&seen.has(2)&&seen.has(3));
  runs.push({from,to,seat,frames,pax,steps:[...seen]})
 }
 assert.equal(now.readout.clock,old.readout.clock);assert.equal(now.readout.peer,old.readout.peer);
 results.rides=runs
}
function rider(){
 const old=load(base,false),now=load(file,false);
 const source={kind:'greenBus',slot:9,age:213.61,from:11,to:1,id:10,start:0,ready:1,done:0};
 const put=f=>{
    f.state.seat=1;f.state.remote={...source};
    f.cam.position.fromArray(target);Object.assign(f.P,f.line.stops[11].entry);
    return f.line.board(11,1,f.state.remote)
 };
 const a=put(old),b=put(now);
 let calls=0,samples=0;
 for(let j=0;j<360;j++){
    for(const f of [old,now]){
       const dt=.04;
       f.state.time+=dt;
       f.state.remote.age=(source.age+dt*(j+1)+.12*Math.sin(j*.047))%f.line.cycle;
       f.Trips.tick(dt);
       f.game.sim(f.state.time,dt)
    }
    assert.deepEqual(a.net(),b.net());
    assert.deepEqual(old.P,now.P);assert.deepEqual(getState(old),getState(now));
    const prior=[now.readout.peer,now.readout.clock];
    if(j%6===0){
       const p=b.green.p;
       now.see([p.x+276,2,p.z]);now.see([p.x-4,2,p.z-2]);
       now.game.sim(now.state.time,.04);
       assert.deepEqual(prior,[now.readout.peer,now.readout.clock]);
       assert(b.green.g.visible&&b.green.detail.visible);
       assert.deepEqual(a.net(),b.net());assert.deepEqual(old.P,now.P);
       calls++
    }
    samples++
 }
 assert.equal(old.readout.peer,now.readout.peer);
 assert.equal(old.readout.clock,now.readout.clock);
 results.peer={samples,redraws:calls*3,unexpectedPoseChanges:0,peerReads:now.readout.peer}
}

same();dynamics();ride();rider();
console.log(JSON.stringify(results,null,2));
