{
 const errors=[];let cases=0,steps=0,tri=0;
 function test(v,...info){cases++;if(!v&&errors.length<16)errors.push(info)}
 function line(k,o,p){
    place(o.x,o.z,0,0,o.y);
    const n=Math.ceil(hypot(p.x-o.x,p.z-o.z)/.085);
    for(let j=1;j<=n;j++){
      const x=o.x+(p.x-o.x)*j/n,z=o.z+(p.z-o.z)*j/n;steps++;
      if(!traverseGround(x,z)){const b=solidAtFoot(x,z,supportAt(x,z,P.y));test(false,k,x,z,P.y,b?.kind||b);return}
    }
    test(abs(P.y-p.y)<.349,k,'层高',P.y,p.y)
 }
 const press=k=>Trips.active.buttons.find(r=>r[0]===k)[2]();
 function tick(dt=.016){Trips.active.t+=dt;Trips.active.tick(dt);for(const f of ticks)f(Trips.active.t,dt)}
 for(let s of a.sites){
    const k=s.name;
    for(let p of [...s.actions,s.landing,s.entry,s.station]){
      const y=surfaceAt(p.x,p.z,p.y);
      const block=solidAtFoot(p.x,p.z,y);
      test(!block&&abs(y-p.y)<.35,k,p.label||'目的地',p.x,p.z,p.y,y,block?.kind);
      test(!!safeSite(p.x,p.z,p.y,false,1.53),k,p.label||'目的地','安全落点')
    }
    for(let d=3;d<62;d+=1.5)for(let j of [-1,0,1]){
      const p=s.pt(j*3.2,s.L+d);
      test(coast(p.x,p.z)>4&&!solidAtFoot(p.x,p.z,-.6,.773,3.56,false),k,'泊位',p.x,p.z)
    }
    line(k,s.landing,s.entry);line(k,s.entry,s.landing);
    if(s.n!==10)line(k,s.entry,s.station);
    else line(k,s.pt(-25.82,9.07),s.station);
    for(let [p,q] of s.walk){line(k,p,q);line(k,q,p)}
    s.start();
    if(s.n===9){
      for(let j=0;j<355;j++){if(j%114===0)press('Space');tick()}
      test(Trips.latest.includes('出炉'),k,Trips.latest)
    }else if(s.n===10){
      for(let j=0;j<4;j++)press('KeyA');for(let j=0;j<6;j++)press('KeyR');
      press('Space');for(let i=0;i<95;i++)tick();
      test(Trips.latest.includes('成功'),k,Trips.latest)
    }else{
      for(let j of [1,1,2,3,3,3]){
        while(j-->0)press('KeyD');press('Space');tick()
      }
      test(Trips.latest.includes('挂毯完成'),k,Trips.latest)
    }
    Trips.active.free();Trips.leave();
    console.log(k,s.landing,s.entry,'触点',s.actions.length,'树木',s.trees)
 }
 a.root.traverse(o=>{if(o.geometry){
   const g=o.geometry;tri+=(g.index?.count||g.attributes.position.count)/3;
   test(g.attributes.position.array.every(Number.isFinite),o.name)
 }});
 console.log(JSON.stringify({cases,steps,tri:Math.round(tri),errors}));
 if(errors.length)process.exitCode=1
}
