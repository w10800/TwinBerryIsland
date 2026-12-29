(()=>{
 const old={...P},saved={state:{...state},phase:grounded,sound:sound.enabled};
 const moving=['road','liner','traffic','coastRide','riverRide','greenway','guests','passRoad','ferries','pearlCruise'];
 const hold=moving.map(k=>[k,partial9[k]]),err=[],rows=[],examples=[],F=v=>+v.toFixed(4);
 const metrics={lines:0,links:0,metres:0,sites:0,walk:0,steps:0,corner:0,grade:0,aligned:0,junctions:0,townRoads:0,ends:0,segments:0,arms:0,carriage:0,lamps:0,west:0,bus:0,defects:0};
 const design={},fail=(...a)=>{metrics.defects++;if(err.length<40)err.push(a)};
 const check=(ok,...a)=>{if(!ok)fail(...a)};
 const run=(path,id,drive,rev=false)=>{
   let p=rev?path.slice().reverse():path;
   place(p[0].x,p[0].z,0,0,p[0].y);state.travel=drive?'scooter':'';
   let travelled=0;
   for(let i=1;i<p.length;i++){
     const a=p[i-1],b=p[i],d=hypot(a.x-b.x,a.z-b.z),count=Math.ceil(d/.159);
     P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
     for(let j=1;j<=count;j++){
       const k=j/count,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k,y=a.y+(b.y-a.y)*k;
       metrics.steps++;
       if(!traverseGround(x,z)||abs(y-P.y)>.297||hypot(P.x-x,P.z-z)>.012){
          const g=supportAt(x,z,P.y,.378),o=solidAtFoot(x,z,g,.378,1.993,false);
          fail('trace',id,rev,F(x),F(z),F(y),F(g),o?.kind||o||'wheel');state.travel='';return
       }
     }
     travelled+=d
   }
   metrics.walk++;metrics.metres+=travelled;state.travel=''
 };
 try{
   state.started=true;state.peer=null;sound.enabled=false;
   // Park vehicles without removing the M1 tyre crossover and tunnel
   // clearance functions used by the production movement solver.
   for(const [k,api] of hold)partial9[k]=k==='passRoad'&&api?
     Object.create(api,{contact:{value:()=>false}}):null;
   const districts=Boroughs10.towns,origin=districts[0].key,reachable=new Set([origin]);
   const atlas=new Map(districts.map(q=>[q.key,q]));
   for(let i=0;i<districts.length;i++)for(let r of Arteries10.routes)if(reachable.has(r.a)||reachable.has(r.b)){reachable.add(r.a);reachable.add(r.b)}
   metrics.sites=reachable.size;check(reachable.size===28,'town graph');
   for(let r of Arteries10.routes){
     metrics.lines++;
     const route=r.row;
     for(let [k,port,p] of [[r.a,r.portA,route[0]],[r.b,r.portB,route.at(-1)]]){
       const t=atlas.get(k),e=t.ways10.ends.find(a=>!a.r.j&&a.port===port);
       check(e&&hypot(p.x-e.x,p.z-e.z,p.y-t.G)<.014,'seam',k,port);
       if(!e)continue;
       const path=[];
       for(let j=-6;j<=7;j++){
         const u=e.r.orientation?e.side:0,v=e.r.orientation?0:e.side;
         path.push({x:p.x+u*j,z:p.z+v*j,y:p.y})
       }
       run(path,'seam '+k+port,true);metrics.aligned++
     }
     const radius=(u,v)=>Math.acos(clamp(u.tx*v.tx+u.tz*v.tz,-1,1));
     let gap=1e5,R=1e5,grade=0;
     for(let i=1;i<route.length;i++){
       const p=route[i-1],q=route[i],ds=q.d-p.d;
       R=min(R,ds/max(.000001,radius(p,q)));grade=max(grade,abs(q.y-p.y)/ds);
       if(r.id!==28&&r.id!==29)continue;
       for(let j of [0,.22,.54,.79,1])for(let u of [-9.99,-8,-5.5,-3,0,3,5.5,8,9.99]){
         const pt=r.at(p.d+j*ds,u),y=Arteries10.surface(pt.x,pt.z,pt.y);
         const delta=y-groundY(pt.x,pt.z);
         check(Number.isFinite(y)&&abs(y-pt.y)<.25&&delta>-.011,'new surface',r.id,pt,delta);
         gap=min(gap,delta);
       }
     }
     metrics.grade=max(metrics.grade,grade);
     if(r.id===28||r.id===29){
       check(grade<.118&&R>40,'curve',r.id,R,grade);
       rows.push({id:r.id,length:F(r.length),R:F(R),grade:F(grade),gap:F(gap)});
       const l=Liner100.lines.find(o=>o.road.id===r.id);
       for(const side of [l.a,l.b])for(let j=0;j<=800;j++){
         const a=Liner100.alignment(side,side.time*j/800,{});
         check(Number.isFinite(a.pitch+a.x+a.z+a.y),'coach',r.id,j);
         const y=Arteries10.surface(a.x,a.z,a.y);
         if(y!=null)check(abs(a.y-y)<.183,'coach grade',r.id,j,F(a.y-y));
         metrics.bus++
       }
     }
     for(let off of r.id===28||r.id===29?[-8,-4.5,-1.53,0,1.53,4.5,8]:[0]){
       const path=route.map(p=>({x:p.x+p.nx*off,z:p.z+p.nz*off,y:p.y}));
       for(const rev of [false,true])run(path,'R'+(r.id+1)+' @ '+off,off!==0,rev)
     }
   }
   for(let r of CoastLink100.routes){
     metrics.links++;
     for(let f of [-.78,-.38,0,.38,.78]){
       let p=r.rows.slice(r.startRow).map(t=>{
         const w=r.lateral(t.d,t.w*f);
         return {x:t.x+t.u*w,z:t.z+t.v*w,y:t.h}
       });
       for(let rev of [0,1])run(p,r.key+f,!!f,rev)
     }
   }
   for(const [name,key,arm,sign] of [['airport','south','N',1],['east','step','W',1],['west','woods','S',0],['reef','south','S',0]]){
     const a=CoastLink100.routes.find(r=>r.key===name),e=atlas.get(key).ways10.ends.find(s=>!s.r.j&&s.port===arm),p=a.rows[sign?a.n:0];
     check(hypot(p.x-e.x,p.z-e.z,p.h-e.y)<.018,'coast town',name);
     const route=[];
     for(let j=-8;j<=9;j++){
        const x=e.x+(e.r.orientation?e.side*j:0),z=e.z+(e.r.orientation?0:e.side*j);
        route.push({x,z,y:CoastLink100.surface(x,z,500)??e.y})
     }
     for(let rev of [0,1])run(route,name+' town',true,rev)
   }
   const west=Roads9.byId.west;
   for(const k of [0,-2.14,2.14,-5.46,5.46]){
     const path=Array.from({length:121},(_,i)=>west.at(24+i*.37,k));
     for(const rev of [0,1]){run(path,'valley '+k,true,rev);metrics.west++}
   }
   for(let dx of [0,-1.71,1.71]){
     const link=CoastLink100.routes[2].rows.slice(-8).map(p=>({x:p.x+dx,z:p.z,y:p.h}));
     for(let arm of ['S','W']){
       const junction={x:-186.37+dx,z:-524.92,y:1.691};
       const target=arm==='S'?west.at(68,dx):west.at(28,dx);
       for(let rev of [0,1]){run(link.concat(junction,target),'west '+arm+dx,true,rev);metrics.west++}
     }
   }
   // The east arm is now a four-arm rotary. Its old straight test
   // crossed the planted centre. Take every ordered turn including
   // returns; the reverse pass tests walking instead of reverse traffic.
   const rotary=CoastLink100.lakeGate;
   check(rotary.arms.length===4&&rotary.lip>12,'东口四臂');
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const track=rotary.turn(i,j);
      run(track,'east '+i+'>'+j,true);
      run(track,'east walk '+i+'>'+j,false,true);
   }
   for(let [id,a,b] of [['airport',-7,7],['reef',-5,6]]){
     const line=CoastLink100.routes.find(r=>r.key===id),p=id==='reef'?line.rows.at(-1):line.rows[0];
     const path=Array.from({length:22},(_,j)=>{
        const t=a+(b-a)*j/21,x=p.x,z=p.z+t;
        const level=CoastLink100.surface(x,z,1e4)??(id==='reef'?p.h+(4.046-p.h)*min(1,t/2.85):p.h);
        return {x,y:level,z}
     });
     for(let rev of [0,1])run(path,id+' seam',false,rev)
   }
   for(let q of districts){
     const net=q.slow10;metrics.townRoads+=q.streets.length;metrics.ends+=q.ways10.ends.length;
     for(let n of net.nodes){
       metrics.junctions++;const legs=n.edges.filter(s=>s.motor);
       if(!legs.length)continue;
       const k=n.mouth10||'legacy';design[k]=(design[k]||0)+1;
       if(n.mouth10&&!examples.some(e=>e[0]===k))examples.push([k,q.name,n.x,n.z,n.h.grade(n.x)]);
       check(abs(n.h.grade(n.x)-n.v.grade(n.z))<.032,'cross grade',q.key,n.x,n.z);
       if(n.mouth10==='tee'){
         const stem=legs.find(a=>legs.filter(t=>t.road===a.road).length===1);
         check(stem&&stem.zebras.some(k=>abs(k-(stem.prev===n?stem.a:stem.b))<4.1),'stem',q.key,n.x,n.z)
       }
       if(n.corner10){
         let line=n.corner10.map(([x,z])=>({x,z,y:n.h.grade(n.x)}));
         run(line,q.key+' bend',true);metrics.corner++
       }
       for(let s of legs){
          const r=s.road,d=s.prev===n?s.a:s.b;
          metrics.arms++;check(abs(r.grade(d)-n.h.grade(n.x))<.088,'abutment',q.key,n.x,n.z)
       }
     }
     for(let s of net.segments){
       metrics.segments++;if(!s.motor)continue;
       const r=s.road;
       let p=[];
       for(let k=0,N=Math.ceil((s.b-s.a)/.884);k<=N;k++){
          const d=s.a+(s.b-s.a)*k/N;
          p.push(Circles10.through(q,r,d,1)||SlowStreets10.at(r,d,0));
       }
       run(p,q.key+' '+r.j+' '+s.kind,false);metrics.carriage++
     }
     for(let [x,z] of q.lights){
       let y=q.streetY(x,z),delta=y-surfaceAt(x,z,y);
       metrics.lamps++;check(delta<.06,'floating lamp',q.key,F(x),F(z),F(delta))
     }
   }
   check(metrics.links===4&&metrics.lines===31&&metrics.aligned===62,'counts');
 }finally{
   for(let [k,a] of hold)partial9[k]=a;
   place(old.x,old.z,old.yaw,old.pitch,old.y);Object.assign(state,saved.state);grounded=saved.phase;sound.enabled=saved.sound
 }
 metrics.metres=F(metrics.metres);metrics.grade=F(metrics.grade);
 return {metrics,design,rows,err,examples}
})()
