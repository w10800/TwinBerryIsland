(()=>{
  // districts.cjs evaluates this expression inside the game closure. It is
  // also run under Node against the same survey, simulation and Three.js.
  const sim=Traffic10,failed=[],towns=[],seen=new Set();
  const {abs,hypot,min,max}=Math;
  let checks=0,samples=0,corners=0,legs=0,curved=0,perimeter=0;
  let minTree=1e8,minBus=1e8,minWarp=1e8,minStraight=1e8,minEdge=1e8;
  const check=(pass,...msg)=>{checks++;if(!pass&&failed.length<24)failed.push(msg)};
  const rounded=x=>Math.round(x*1000)/1000;
  const eye=new T.PerspectiveCamera(70,1128/672,.1,5000),projected=new T.Vector3();
  const previous=nightMix.value;
  const integrated=typeof solidAtFoot==='function'&&typeof airspace!=='undefined';
  const width=(r,x,z)=>{
    const d=r.orientation?x:z,v=r.orientation?z:x;
    return Math.min(d-r.a,r.b-d,r.width*.5-abs(v-r.cross-(r.bend?.(d)||0)))
  };
  const probe={},ahead={};
  const coreTowns=[],expected=['step','bay','aero','work','pier','arts','jade','head','north','fruit','riverbend','garden','sail','quiet','seaside'];
  let centreCars=0;
  try{
    check(sim===partial9.traffic,'registration');
    check(ticks.includes(sim.tick)&&detailCallbacks.includes(sim.refresh),'callbacks');
    check(sim.cities.length===28,'town count',sim.cities.length);
    check(sim.fleet.length>350&&sim.batches.length<45,'budget',sim.fleet.length,sim.batches.length);
    for(const town of sim.cities){
      const {q,cars,loops}=town;
      seen.add(q.key);
      check(!q.marine&&q.key!=='blueReef'&&Boroughs10.towns.includes(q),'pedestrian pier',q.key);
      check(loops.length>0&&cars.length>=10,'empty neighbourhood',q.key);
      check(new Set(cars.map(c=>c.spec.id)).size===5,'model variety',q.key);
      const ports=(partial9.liner?.byTown.get(q.key)||[]).map(({port})=>port);
      if(q.key==='south')ports.push('N','S');
      if(town.core){
        const l=town.core,r=l.legs[0],h=r.road.orientation;
        const arm=h?(r.a<q.x?'W':'E'):(r.a<q.z?'N':'S');
        coreTowns.push(q.key);centreCars+=l.cars.length;
        const diverted=typeof Dogleg10!=='undefined'&&Dogleg10.enabled(q);
        const sail=q.key==='sail',allowed=sail?town.doubleWay?.stem===l&&l.legs.every(k=>!k.road.orientation&&k.road.j===1&&min(k.a,k.b)>q.z+16&&max(k.a,k.b)<q.z+2*q.sz-15):diverted?Dogleg10.matches(q,l):!ports.includes(arm)&&!r.road.j;
        check(allowed&&l.folded&&loops.includes(l),'reserved approach',q.key,arm);
        check(l.cars.length===6&&l.cars.every(v=>v.id>=1008&&v.loop===l),'central service',q.key)
      }
      check(cars.every(v=>loops.includes(v.loop)),'extra path',q.key);
      const arms=ports.map(p=>({N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]})[p]);
      let count=0;
      for(const l of loops){
        check(l.gates.length>=2&&l.cars.length>1,'open loop',q.key);
        check(l.table.every(Number.isFinite),'path numbers',q.key);
        perimeter+=l.length;
        const first=sim.pose(l,0,{}),last=sim.pose(l,l.length-.015,{});
        check(hypot(first.x-last.x,first.z-last.z)<.018&&first.tx*last.tx+first.tz*last.tz>.9998,'seam',q.key);
        for(const leg of l.legs){
          const {road:r,a,b,line}=leg;
          minStraight=min(minStraight,abs(b-a));legs++;
          const bounds=r.wayBase10||r;
          check(min(a,b)>=bounds.a-.02&&max(a,b)<=bounds.b+.02,'base limits',q.key,r.j);
          check(q.streets.includes(r)&&abs(b-a)>24&&min(a,b)>=r.a-.02&&max(a,b)<=r.b+.02,'span',q.key,a,b);
          for(let d=leg.d+12;d<leg.end-12;d+=1.91){
            const p=sim.pose(l,d,probe),u=r.orientation?p.x:p.z;
            const bend=r.bend?.(u)||0;
            const cross=r.orientation?p.z:p.x;
            const right=(cross-r.cross-bend)*(r.orientation?leg.s:-leg.s);
            check(right>1.4&&right<2.2&&abs(cross-line-bend)<.036,'lane',q.key,r.j,u,right);
            if(r.bend&&abs(bend)>.08){
              const grad=(r.bend(u+.32)-r.bend(u-.32))/.64;
              const slope=r.orientation?p.tz/p.tx:p.tx/p.tz;
              check(abs(grad-slope)<.04,'bend yaw',q.key,u,grad,slope);
              curved++
            }
          }
        }
        const steps=Math.ceil(l.length/.81);
        for(let j=0;j<steps;j++){
          const d=l.length*j/steps,p=sim.pose(l,d,probe);
          sim.pose(l,d+.26,ahead);
          samples++;count++;
          const dx=p.x-q.x,dz=p.z-q.z;
          check(abs(hypot(p.tx,p.tz)-1)<.0001&&p.tx*ahead.tx+p.tz*ahead.tz>.994&&
            abs(hypot(ahead.x-p.x,ahead.z-p.z)-.26)<.005,'path continuity',q.key,d);
          minWarp=min(minWarp,hypot(dx-8.11,dz-7.911));
          for(const [x,z,h] of q.trees){
            if(abs(x-p.x)>6||abs(z-p.z)>6)continue;
            const u=max(0,abs((x-p.x)*p.tx+(z-p.z)*p.tz)-2.88);
            const v=max(0,abs((z-p.z)*p.tx-(x-p.x)*p.tz)-1.135);
            const clearance=hypot(u,v);
            check(clearance>h*.046*.708,'tree box',q.key,d,clearance);
            minTree=min(minTree,clearance)
          }
          for(const [x,z] of arms){
            const u=dx*x+dz*z,v=dz*x-dx*z;
            minBus=min(minBus,hypot(max(0,15.38-u),max(0,abs(v)-4.32)))
          }
          for(const b of q.centres||[]){
            const nx=max(0,abs(p.x-b.x)-29),nz=max(0,abs(p.z-b.z)-24);
            if(nx*nx+nz*nz<10)check(false,'civic plaza',q.key,b.type,d)
          }
          for(const b of q.buildings){
            if(abs(b.x-p.x)>24||abs(b.z-p.z)>24)continue;
            const nx=max(0,abs(p.x-b.x)-(b.rx||(b.c?10.7:8.92))),nz=max(0,abs(p.z-b.z)-(b.rz||(b.s?10.7:8.92)));
            check(nx*nx+nz*nz>10,'building',q.key,d,b.no)
          }
          // Largest mirror-to-mirror envelope, independent of which
          // vehicle happens to be at this coordinate on this frame.
          for(const u of [-2.88,2.88])for(const v of [-1.135,1.135]){
            const x=p.x+u*p.tx-v*p.tz,z=p.z+u*p.tz+v*p.tx;
            let inside=-1e8;
            for(const r of q.streets)inside=max(inside,width(r,x,z));
            check(inside>.055,'off road',q.key,rounded(x),rounded(z),inside);
            minEdge=min(minEdge,inside);corners++
          }
        }
      }
      eye.position.set(q.x,286,q.z);eye.up.set(0,0,-1);eye.lookAt(q.x,q.G,q.z);
      eye.updateMatrixWorld();sim.refresh(eye,2,true);
      const visible=cars.filter(c=>{
        projected.set(c.x,c.y+1,c.z).project(eye);
        return abs(projected.x)<1&&abs(projected.y)<1&&abs(projected.z)<1
      }).length;
      check(visible>0&&sim.distant+sim.close>=visible,'aerial',q.key,visible,sim.distant);
      const a=cars[0];
      check(sim.contact(a.x,a.z,a.y,.31,1.8)&&!sim.contact(a.x,a.z,a.y+4,.31,1.8),'contact',q.key);
      check(sim.ceiling(a.x,a.z)>a.y+a.spec.height,'roof',q.key);
      if(integrated){
        check(!!solidAtFoot(a.x,a.z,a.y,.31,1.8,false),'engine contact',q.key);
        check(!airspace.open(a.x,a.z,a.y+.1,.33),'flight envelope',q.key)
      }
      check(!sim.contact(q.x+8.11,q.z+7.911,q.G,.81,1.91),'warp',q.key);
      towns.push({key:q.key,cars:cars.length,core:town.core?.cars.length||0,loops:loops.length,visible,samples:count})
    }
    check(centreCars===90&&expected.every(k=>coreTowns.includes(k)),'centre fleet',coreTowns,centreCars);
    check(sim.fleet.length-centreCars===1008,'original fleet',sim.fleet.length-centreCars);
    check(seen.size===28&&!seen.has('blueReef'),'town keys');
    check(minBus>7&&minTree>.23&&minWarp>5,'clearances',minBus,minTree,minWarp);
    const bus=sim.fleet.find(c=>c.spec.bus);
    eye.position.set(bus.x+bus.tx*6+bus.tz*3.4,bus.y+1.62,bus.z+bus.tz*6-bus.tx*3.4);
    eye.up.set(0,1,0);eye.lookAt(bus.x,bus.y+1,bus.z);eye.updateMatrixWorld();
    const light=sim.batches.find(o=>o.name.startsWith('近光'));
    nightMix.value=0;sim.refresh(eye,2,true);
    check(sim.close>0&&light.count===0,'day LOD');
    nightMix.value=1;sim.refresh(eye,2,true);
    check(light.count>0&&light.material.opacity>.6,'night headlights');
    const wheels=sim.batches.find(o=>o.name.startsWith('轻合金'));
    check(wheels.count===sim.close*4,'wheels');
    for(const mesh of sim.batches){
      const g=mesh.geometry,a=mesh.instanceMatrix;
      check(mesh.isInstancedMesh&&mesh.count<=a.count&&a.array.every(Number.isFinite),'batch',mesh.name);
      check(!mesh.instanceColor||mesh.instanceColor.array.every(Number.isFinite),'paint',mesh.name);
      check(g.index.array.every(i=>i<g.attributes.position.count)&&
        Object.values(g.attributes).every(v=>v.array.every(Number.isFinite)),'geometry',mesh.name)
    }
  }finally{nightMix.value=previous;sim.refresh(cam,2,true)}
  return {summary:{integrated,checks,centreCars,coreTowns:coreTowns.length,branches:sim.fleet.length-centreCars,samples,corners,legs,curved,towns:towns.length,cars:sim.fleet.length,
    loops:sim.cities.reduce((n,c)=>n+c.loops.length,0),metres:rounded(perimeter),minStraight:rounded(minStraight),
    minTree:rounded(minTree),minBus:rounded(minBus),minWarp:rounded(minWarp),minEdge:rounded(minEdge)},towns,failed}
})()
