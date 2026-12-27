(()=>{
 // Run in a fresh local test client, outside any existing experience.
 const A=RiverRide10,failed=[],round=v=>+v.toFixed(3),checks={poses:0,swept:0,clearance:0,walk:0,approach:0,sessions:0,frames:0};
 if(Trips.active)return JSON.stringify({failed:['请先结束其他体验']});
 const before={...P},previous=state.time,seat=state.seat,peer=state.peer,joined=state.joined,
    audio=sound.enabled,nav=state.nav,camPos=cam.position.clone(),angles=cam.quaternion.clone(),fov=cam.fov;
 const results={stops:A.stations.map(q=>[q.id,round(q.x),round(q.y),round(q.z)]),cycle:round(A.cycle),distance:round(A.total),
   route:A.routes.map(r=>[r.from,r.to,r.points.length,round(r.length),round(r.duration)]),shelters:[],walks:[],rides:[],failed,checks};
 const check=(ok,...note)=>{if(!ok&&failed.length<28)failed.push(note)};
 const placeAt=q=>place(q.x,q.z,q.yaw||0,-.071,q.y);
 // A 7.24 × 2.77 metre swept body includes front and rear corners,
 // mirrors and both sliding door leaves. Check all four separating axes
 // against the live static collision grid, including thin pier bollards.
 const solids=new Set();
 function sweep(p){
   solids.clear();
   for(let dx=-5;dx<=5;dx+=5)for(let dz=-5;dz<=5;dz+=5){
     const list=walls.get(locKey(p.x+dx,p.z+dz));
     if(list)for(let b of list)solids.add(b)
   }
   for(let b of solids){
     const x=b.x-p.x,z=b.z-p.z;
     const along=x*p.s-z*p.c;
     const base=p.y+clamp(along,-3.62,3.62)*Math.tan(p.pitch);
     if(b.top<=base+.173||b.bottom>=base+3.314)continue;
     if(abs(x)>5+b.w+b.d||abs(z)>5+b.w+b.d)continue;
     let gap=-Infinity;
     for(let [dx,dz] of [[p.s,-p.c],[p.c,p.s],[b.c,-b.s],[b.s,b.c]]){
       const width=1.383*abs(dx*p.c+dz*p.s)+3.62*abs(dx*p.s-dz*p.c);
       const edge=b.w*abs(dx*b.c-dz*b.s)+b.d*abs(dx*b.s+dz*b.c);
       gap=max(gap,abs(x*dx+z*dz)-width-edge)
     }
     staticGap=min(staticGap,gap);
     if((b.kind==='post'||b.kind==='trunk'||b.kind==='pier')&&b.x>850&&b.x<1340)headlightGap=min(headlightGap,gap);
     check(gap>.024,'扫掠',p.leg,round(p.age),round(p.x),round(p.z),b.kind,b.x,b.z,round(gap));checks.swept++
   }
 }
 let wheelError=0,sweepError=0,peakSpeed=0,overhangError=0,peakRise=0,minSeparation=Infinity,minBodyGap=Infinity,headlightGap=Infinity,staticGap=Infinity,maxStep=0;
 function staticScene(){
   cam.position.set(0,8,0);place(2,-24,PI,0,1.622);A.tick(state.time,0)
 }
 function walk(id,points,y,expected){
   const [x,z]=points[0];place(x,z,0,0,y);
   for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(hypot(u-x,v-z)/.117);
      P.yaw=Math.atan2(u-x,z-v);
      for(let j=1;j<=n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n;checks.walk++;
        if(!traverseGround(a,b)||hypot(P.x-a,P.z-b)>.037){
           const o=solidAtFoot(a,b,supportAt(a,b,P.y),.36,1.908,false);
           check(false,id,round(a),round(b),round(P.y),o?.kind||o,o?.x,o?.z);return
        }
      }
   }
   results.walks.push([id,round(P.y)]);check(abs(P.y-expected)<.279,id,'楼层',P.y)
 }
 function route(id,coordinates,y,to){
   walk(id,coordinates,y,to);walk(id+'返',coordinates.slice().reverse(),to,y)
 }
 function frame(dt=.146){
   state.time+=dt;const s=Trips.active;
   cam.position.set(P.x,P.y+1.712,P.z);
   if(s)Trips.tick(dt);
   A.tick(state.time,dt);checks.frames++
 }
 const clear=(p,r=.348)=>!solidAtFoot(p.x,p.z,p.y,r,1.859,false);
 function testRide(from,to,mode='regular'){
   const origin=A.stations[from],a=A.departure(from,to),b=A.arrival(from,to);
   placeAt(origin);frame();
   if(typeof discover==='function'){
     discover();check((state.nearest?.label||'').includes?.('银帆线'),'站牌',origin.name,state.nearest?.label)
   }
   const run=A.board(from,to);
   check(run?.kind==='riverRide10','未上车',from,to);
   if(!run)return;
   const first=state.time;
   let entered=-1,previous={...P},view=false,pass=false,action=false,invited=false,hasBody=false;
   if(mode!=='regular')Trips.press('KeyF');
   while(Trips.active&&state.time-first<355){
      const s=Trips.active,r=s.riverRide,p=r.bus.p;
      if(!r){check(false,'会话丢失');break}
      if(mode==='cancel'&&state.time-first>.543){Trips.press('KeyE');break}
      if(r.phase===2){
         if(entered<0)entered=state.time;
         pass ||=p.leg!==a&&p.leg!==b&&p.t< A.dwell;
         hasBody ||= A.contact(p.x,p.z,p.y,.34,1.84)&&A.ceiling(p.x,p.z)>p.y+3.33;
         if(!view){
           view=true;
           for(let i=0;i<3;i++){Trips.press('KeyC');s.lens();s.cast(state.time)}
         }
         if(!action&&p.speed>4.58){
            action=true;
            if(mode==='peer'){
               const packet=Trips.net();Trips.leave(true,{...P});state.seat=1-state.seat;
               state.peer={x:P.x,y:P.y,z:P.z,trip:{...packet,id:9763}};state.joined=true;
               const peer=Trips.receivers.riverRide10(state.peer.trip),echo=Trips.net();
               check(peer?.token===9763&&packet.from===echo.from&&packet.to===echo.to&&packet.slot===echo.slot&&
                 abs(packet.age-echo.age)<.64&&echo.rate===packet.rate,'同伴加入',packet,echo);
               state.peer=null;state.joined=false;invited=true
            }
            if(mode==='early')Trips.press('KeyE');
            if(mode==='exit'){Trips.leave(true);break}
         }
      }
      frame();
      const delta=hypot(previous.x-P.x,previous.y-P.y,previous.z-P.z);
      maxStep=max(maxStep,delta);
      check(Number.isFinite(delta)&&delta<6.772,'动作连续性',from,to,mode,r.phase,round(delta));
      previous={...P}
   }
   check(!Trips.active,'未下车',from,to,mode,Trips.active?.riverRide?.phase);
   if(Trips.active)Trips.leave(true,{...P});
   if(mode==='cancel'){check(entered<0,'取消失败');return}
   check(entered>=0&&hasBody,'车辆无实体',from,to,mode);
   if(mode==='peer')check(invited,'同乘');
   if(mode==='exit'){check(clear(P),'提前离场被卡',[P.x,P.y,P.z].map(round));return}
   if(abs(from-to)===2&&mode!=='early')check(pass,'跳过中间站',from,to,mode);
   const target=A.platforms[mode==='early'?A.arrival(from,1):b];
   check(hypot(P.x-target.x,P.z-target.z,P.y-target.y)<1.855&&clear(P),'下客点',from,to,mode,[P.x,P.y,P.z].map(round));
   checks.sessions++;results.rides.push([from,to,mode,round(entered-first),round(state.time-first)])
 }
 try{
   state.peer=null;state.joined=false;sound.enabled=false;
   staticScene();
   for(let a of A.platforms){
     // Plaques and displays are attached directly. They must not be
     // mistaken for the structural geometry produced by model.end().
     const stand=A.root.children.find(g=>g.name==='T4 · '+a.name&&abs(g.position.x-a.x)<.005&&abs(g.position.z-a.z)<.005);
     const detail=stand?.getObjectByName('等待区');
     function inspect(g){
       let n=0,lo=99,hi=-99,left=99,right=-99,wood=false,glass=false;
       for(let o of g?.children||[]){
         if(!o.isMesh||!o.geometry?.attributes?.color)continue;
         const attr=o.geometry.attributes.position;
         n+=attr.count;wood ||=o.material===R8.oak;glass ||=o.material===R8.softGlass;
         for(let i=0;i<attr.count;i++){
           const x=attr.getX(i),y=attr.getY(i);
           lo=min(lo,y);hi=max(hi,y);left=min(left,x);right=max(right,x)
         }
       }
       return {n,lo,hi,width:right-left,wood,glass}
     }
     const frame=inspect(stand),trim=inspect(detail);
     const board=detail?.children.find(m=>m.material?.map?.name==='T4 · 实时候车');
     check(stand&&frame.n>380&&frame.hi>2.96&&frame.lo<.111&&frame.width>6.53&&frame.glass,'缺站棚或立柱',a.leg,frame);
     check(detail&&trim.n>366&&trim.hi>2.68&&trim.lo<.548&&trim.wood&&board,'候车区内饰缺失',a.leg,trim);
     results.shelters.push([a.leg,frame.n,trim.n,round(frame.width),round(frame.hi)]);
     check(typeof Trips.shortcuts[a.id]==='function'&&a.action&&clear(a),'站点',a.id,a.leg);
     for(let j=0;j<2;j++){
       const c=A.curb(a,j),o=A.stations[a.idx],r=A.approach(a.leg,o,j);
       check(clear(c),'双座候车',a.leg,j);
       for(let d=0;d<=r.length;d+=.153){
          const p=r.at(d);checks.approach++;
          check(clear(p),'进站',a.leg,j,round(p.x),round(p.z))
       }
     }
   }
   const p={},w={};
   for(let t=0;t<A.cycle;t+=.029){
     A.sample(t,p);sweep(p);A.sample(t+A.interval,w);checks.poses++;
     minSeparation=min(minSeparation,hypot(w.x-p.x,w.z-p.z));
     if(hypot(w.x-p.x,w.z-p.z)<19){
      // Four separating axes distinguish oncoming vehicles in adjacent
      // lanes from a nose-to-tail queue on the same side.
      let gap=-1e3;
      for(let b of [p,w])for(let [dx,dz] of [[b.s,-b.c],[b.c,b.s]]){
        const half=v=>3.62*abs(dx*v.s-dz*v.c)+1.383*abs(dx*v.c+dz*v.s);
        gap=max(gap,abs((w.x-p.x)*dx+(w.z-p.z)*dz)-half(p)-half(w))
      }
      minBodyGap=min(minBodyGap,gap)
   }
   peakSpeed=max(peakSpeed,p.speed);peakRise=max(peakRise,p.y);
     for(let d of [-3.457,-2.019,0,2.019,3.457])for(let k of [-1.202,0,1.202]){
       const x=p.x+d*p.s+k*p.c,z=p.z-d*p.c+k*p.s,y=p.y+d*sin(p.pitch);
       const h=surfaceAt(x,z,y),delta=abs(h-y);
       if(abs(d)>3)overhangError=max(overhangError,delta);
       else if(d!==0)wheelError=max(wheelError,delta);else sweepError=max(sweepError,delta);
       const o=solidAtFoot(x,z,y+.193,.159,3.068,false);checks.clearance++;
       check(!o&&delta<(abs(d)>3?.295:.22),'轮廓',p.leg,round(t),round(x),round(z),round(y),round(h),o?.kind||o,o?.x,o?.z)
     }
   }
   check(minBodyGap>.274&&wheelError<.117,'车距或悬架',minSeparation,wheelError);

   results.links=[];
   for(let path of A.paths){
     const start=Trips.placeList[path.from],end=Trips.placeList[path.to],pts=path.points;
     check(start&&end&&hypot(start.x-pts[0].x,start.z-pts[0].z)<.06&&hypot(end.x-pts.at(-1).x,end.z-pts.at(-1).z)<.064,'地标',path.from,path.to);
     check(path.length<100&&path.length>45,'距离',path.from,path.to,path.length);
     const back=A.paths.find(a=>a.from===path.to&&a.to===path.from);
     check(back&&JSON.stringify(back.points.slice().reverse())===JSON.stringify(pts),'双向步行',path.from);
     walk(path.from+'→'+path.to,pts.map(p=>[p.x,p.z]),pts[0].y,pts.at(-1).y);
     results.links.push([path.from,path.to,round(path.length)])
   }
   route('曲玉园两侧站台',[[960.84,-311.458],[967.62,-311.134],[967.62,-296.866],[960.84,-296.542]],1.747,1.747);
   // A literal deck match on both sides of the cable bridge.
   const edges=Canal10.links.main.points;
   const height=edges.find(p=>p[0]>=1050)[2];
   check(abs(peakRise-height)<.016,'主桥高度',peakRise,height);
   for(let leg of [1,2])for(let [x,z,y] of edges){
      const p=A.routes[leg].points.find(k=>abs(k.x-x)<.001);
      check(p&&abs(p.z-z-4.5*(leg===1?1:-1))<.025&&abs(p.y-y)<.012,'银帆桥断点',leg,x,z,y,p?.x,p?.z)
   }
   // T3 terminal sweeps: keep the northern foot crossing outside the
   // corners of the rotating two-axle shuttle, not just the axle centre.
   let margin=Infinity;
   for(let d=Greenway10.stops[5].d-4;d<Greenway10.stops[6].d+4;d+=.113){
      const p=Greenway10.pose(d);
      for(let z=-505.628;z<-494.362;z+=.102){
        const u=855.391-p.x,v=z-p.z;
        const g=hypot(max(0,abs(p.c*u+p.s*v)-1.049),max(0,abs(p.s*u-p.c*v)-2.056));
        margin=min(margin,g)
      }
   }
   check(margin>.381,'T3 行人净空',margin);results.t3Clear=round(margin);
   if(typeof document!=='undefined'&&document.querySelector){
     for(let p of A.stations){
       Trips.shortcuts[p.id]();
       const rows=document.querySelectorAll('#content .outingRows button');
       check(rows.length>=3&&rows[0].textContent.includes('去')&&rows[1].textContent.includes('去'),'站点菜单',p.id,rows.length);
       closeSheet()
     }
   }
   for(let [i,j] of [[0,1],[1,0],[1,2],[2,1],[0,2],[2,0]]){
      state.seat=(i+j)%2;testRide(i,j,i===0&&j===1?'regular':'fast')
   }
   testRide(0,2,'early');testRide(1,2,'cancel');testRide(0,1,'exit');testRide(2,0,'peer');
   const geometry=new Set();let bytes=0;
   A.root.traverse(o=>{
     if(!o.geometry||o.isSkinnedMesh||geometry.has(o.geometry))return;
     const g=o.geometry;geometry.add(g);
     const n=g.attributes.position?.count||0;
     for(let a of Object.values(g.attributes)){
       if(a.array){bytes+=a.array.byteLength;check(a.array.every(Number.isFinite),'顶点',o.name)}
     }
     if(g.index){bytes+=g.index.array.byteLength;check(g.index.array.every(v=>v<n),'索引',o.name)}
   });
   Object.assign(results,{wheelError:round(wheelError),bodyError:round(sweepError),overhang:round(overhangError),peakKmh:round(peakSpeed*3.6),maxStep:round(maxStep),
     peakHeight:round(peakRise),spacing:round(minSeparation),bodyGap:round(minBodyGap),staticGap:round(staticGap),postGap:round(headlightGap),geometryBytes:bytes,nearPool:A.pool.length,farBatches:A.batches.length})
 }finally{
   if(Trips.active)Trips.leave(true,{...P});
   state.seat=seat;state.peer=peer;state.joined=joined;state.time=previous;state.nav=nav;sound.enabled=audio;
   placeAt(before);P.pitch=before.pitch;clearKeys();cam.position.copy(camPos);cam.quaternion.copy(angles);cam.fov=fov;cam.updateProjectionMatrix();
   A.tick(previous,0)
 }
 return JSON.stringify(results)
})()
