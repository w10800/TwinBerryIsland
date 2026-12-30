(()=>{
 // Run in a disposable game closure at rest. Keep the actual geologic
 // mesh, trees, slabs, infrastructure, walking solver and landing brake.
 const L=partial9.lavaLedges;
 if(!L)return JSON.stringify({failed:['lavaLedges10 missing']});
 const save={pose:{...P},time:state.time,sound:sound.enabled,peer:state.peer,started:state.started,nav:state.nav,mark:Flight10.mark,seat:state.seat};
 const R={failed:[],checks:0,falls:0,frames:0,support:0,routeSamples:0,contact:0,maxVisual:0,maxDelta:0,sites:[],stats:L.stats};
 const f=x=>+x.toFixed(5),pos=p=>[p.x,p.y,p.z].map(f);
 const check=(v,...msg)=>{R.checks++;if(!v&&R.failed.length<32)R.failed.push(msg);return !!v};
 const advance=dt=>{state.time+=dt;seek(dt);R.frames++};
 const oldLevels=L.tiles.map(q=>[q.g.index,q.o.visible]);
 try{
    if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
    clearKeys();state.peer=null;state.ride=null;state.started=true;sound.enabled=false;
    check(L.sites.length>=8,'landing positions');
    // Sample the rendered triangle, not a neighbouring terrain vertex.
    for(const tile of L.tiles){
      const {g,levels}=tile,p=g.attributes.position,index=levels[0].array;
      g.setIndex(levels[0]);tile.o.updateMatrixWorld(true);
      for(const a of Object.values(g.attributes))check(a.array.every(Number.isFinite),'finite attribute',tile.o.name);
      for(const ix of levels)check(ix.array.every(i=>i<p.count),'LOD indices');
      for(let j=0;j<index.length;j+=3){
         const a=index[j],b=index[j+1],c=index[j+2];
         const X=t=>.287*t(a)+.331*t(b)+.382*t(c);
         const x=X(i=>p.getX(i)),y=X(i=>p.getY(i)),z=X(i=>p.getZ(i));
         if(y<=L.base(x,z)+.135)continue;
         const h=L.height(x,z),gap=abs(y-h);R.maxVisual=max(gap,R.maxVisual);
         check(gap<.006,'triangle mismatch',f(x),f(z),f(gap));
         const foot=Flight10.base(x,z,y+85);
         check(foot>=y-.007,'flight support',f(x),f(z),f(foot-y));
         check(!Flight10.fit(x,y-.18,z),'enter solid',f(x),f(z));
         check(!!solidAtFoot(x,z,y-.187,.18,1.83,false),'foot inside',f(x),f(z));
         R.support++
      }
    }
    for(const t of partial9.woodlandWalk10.walks)for(const v of t.samples){
       if(v.x< -1100||v.x> -500||v.z< -220||v.z>135)continue;
       for(const k of [-1,0,1]){
          const x=v.x+k*v.u*(v.w+.396),z=v.z+k*v.v*(v.w+.396);
          check(L.height(x,z)<0,'trail covered',t.id,f(x),f(z));R.routeSamples++
       }
    }
    for(const r of bounds){
       if(r.x< -1100||r.x> -500||r.z< -220||r.z>135||r.top<0)continue;
       for(let q of [-1,0,1])for(let k of [-1,0,1]){
          const x=r.x+r.w*r.c*q+r.d*r.s*k,z=r.z-r.w*r.s*q+r.d*r.c*k;
          check(L.height(x,z)<0,'existing contact',r.kind,f(x),f(z));R.contact++
       }
    }
    for(const [x,h,z] of L.springs)check(abs(h-L.height(x,z))<.005,'root contact',x,z);
    const ray=new T.Raycaster(),down=new V(0,-1,0);
    const probes=L.sites.slice();
    const sculpture=typeof SummitArt104!=='undefined'?SummitArt104.current:null;
    const covered=[],top=site=>{
       if(!sculpture)return site.y;
       const {mesh,cache}=sculpture.art;
       const before=mesh.geometry;mesh.updateWorldMatrix(true,false);
       ray.set(new V(site.x,456,site.z),down);
       // Physics always uses the detail mesh, regardless of view distance.
       try{
          mesh.geometry=cache.near;
          const direct=ray.intersectObject(mesh,false)[0];
          return Math.max(site.y,direct?.point.y??-Infinity)
       }finally{mesh.geometry=before}
    };
    // Retain every original column, including those with a new overhang.
    // Also take the same number of clear rock samples near the western rim.
    for(const p of L.sites)if(top(p)>p.y+.008)covered.push(p);
    const extra=[];
    for(const c of covered){
       let best=null,cost=Infinity;
       for(let distance=2;distance<=196&&!best;distance++)for(let j=0;j<144;j++){
          const x=c.x+distance*sin(j*PI/72),z=c.z+distance*cos(j*PI/72),y=L.height(x,z);
          if(y<0||abs(Flight10.base(x,z,456)-y)>.008||partial9.summitArt104.clear(x,z)>y+2.2)continue;
          if(probes.some(q=>hypot(q.x-x,q.z-z)<3.25))continue;
          const slope=max(...[[.32,0],[-.32,0],[0,.32],[0,-.32]].map(([u,v])=>abs(y-L.height(x+u,z+v))));
          if(slope>.21||slope>=cost)continue;
          best={x,y,z};cost=slope
       }
       if(check(best,'no exposed rock near concealed site',pos(c))){extra.push(best);probes.push(best)}
    }
    R.underSculpture=covered.length;R.extraRock=extra.map(pos);R.summitWalks=0;
    for(const p of L.sites){
       const x=p.x+.093,z=p.z-.117,y=L.height(x,z);
       if(y>0&&abs(y-p.y)<.174&&abs(Flight10.base(x,z,456)-y)<.008)probes.push({x,y,z})
    }
    for(const [i,site] of probes.entries()){
       const {x,y,z}=site;clearKeys();place(x,z,0,-.33,456);
       ray.set(new V(x,456,z),down);
       const hit=ray.intersectObjects(L.tiles.map(t=>t.o),false)[0];
       if(!check(hit&&abs(hit.point.y-y)<.008,'ray',i,hit?.point.y,y))continue;
       const first=top(site);
       check(abs(Flight10.base(x,z,456)-first)<.008,'visible support',i,f(first),f(y));
       toggleWing();state.climbing=false;toggleWing();keys.add('ShiftLeft');
       const dt=[1/60,.044,.103,.16][i%4];
       for(let j=0;j<ceilFrames(dt)&&state.autoLand;j++)advance(dt);
       clearKeys();const touch=P.y;for(let j=0;j<7;j++)advance(.061);
       const err=abs(P.y-first);
       R.maxDelta=max(R.maxDelta,err);R.falls++;
       check(!state.travel&&grounded&&err<.089&&abs(touch-P.y)<.037&&hypot(P.x-x,P.z-z)<.003&&!blocked(P.x,P.z,P.y),'descent',i,pos(P),f(first),state.travel,grounded);
       R.sites.push(pos(P));
       if(first>y+.008||extra.includes(site)){
          let walked=false;
          for(let j=0;j<8&&!walked;j++){
             const xx=x+sin(j*PI/4)*.086,zz=z+cos(j*PI/4)*.086;
             walked=traverseGround(xx,zz)&&hypot(P.x-xx,P.z-zz)<.009
          }
          if(check(walked,'step after landing',i))R.summitWalks++
       }
    }
    function ceilFrames(dt){return Math.ceil(13/dt)}
 }finally{
    clearKeys();state.time=save.time;state.peer=save.peer;state.started=save.started;state.nav=save.nav;state.seat=save.seat;sound.enabled=save.sound;
    const p=save.pose;place(p.x,p.z,p.yaw,p.pitch,p.y);
    for(let i=0;i<oldLevels.length;i++){L.tiles[i].g.setIndex(oldLevels[i][0]);L.tiles[i].o.visible=oldLevels[i][1]}
 }
 R.maxDelta=f(R.maxDelta);R.maxVisual=f(R.maxVisual);return JSON.stringify(R)
})()
