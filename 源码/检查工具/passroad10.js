(()=>{
 // M1 · 北岭公路. Use in an offline test page, before any active journey.
 if(Trips.active)return {failed:['请先结束当前行程']};
 const B=PassRoad10,A=B.alignment,before={...P},time=state.time,seat=state.seat,
   peer=state.peer,joined=state.joined,audio=sound.enabled,nav=state.nav,
   eye=cam.position.clone(),angles=cam.quaternion.clone(),fov=cam.fov;
 const failed=[],report={failed,length:A.length,bore:A.E-A.W,cycle:B.cycle};
 const check=(ok,...reason)=>{if(!ok&&failed.length<20)failed.push(reason)};
 const still=()=>{clearKeys();place(1,-27,PI,0,1.622);cam.position.set(0,8,0);B.tick(state.time,0)};
 const run=(tag,result)=>{
    for(let v of result.failed||result.bad||[])check(false,tag,v);
    report[tag]=result;return result
 };
 try{
   state.peer=null;state.joined=false;state.nav='';sound.enabled=false;still();
   const geo=run('terrain',(()=>{
 const B=PassRoad10,A=B.alignment,{W,E,C,Z,grade,half,vault}=A,f=t=>+t.toFixed(3),failed=[];
 const index=Massif.terrainTiles.filter(q=>A.precise(q.px-q.w,q.pz-q.d,q.w*2,q.d*2));
 const geo=new Set();let bytes=0,tris=0;
 for(let p of [B.root,B.road])p.traverse(o=>{
   if(!o.isMesh||geo.has(o.geometry))return;
   const g=o.geometry;geo.add(g);
   const c=g.attributes.position;tris+=(g.index||c).count/3;
   for(let u of Object.values(g.attributes))bytes+=u.array.byteLength;
   bytes+=g.index?.array.byteLength??0;
   for(let i=0;i<c.array.length;i++)if(!Number.isFinite(c.array[i])){failed.push(['mesh',o.name]);break}
 });
 const checks={pass:0,portal:0,wall:0};
 for(let q of index){
   const mesh=q.o;
   mesh.updateMatrixWorld(true);
   if(!q.levels.includes(q.g.index))failed.push(['index']);
   for(let s of new Set(q.levels)){
     const p=q.g.attributes.position,v=s.array;
     for(let j=0;j<v.length;j+=3){
       const a=p.getX(v[j]),b=p.getX(v[j+1]),c=p.getX(v[j+2]),
        u=p.getZ(v[j]),t=p.getZ(v[j+1]),w=p.getZ(v[j+2]);
       if(A.gap((a+b+c)/3,(u+t+w)/3))failed.push(['uncut',a,b,c,u,t,w])
     }
   }
 }
 const tiles=index.map(t=>t.o);
 for(let [x,k] of [[W,-1],[E,1]]){
  let worst=1e5;
  for(let lateral of [-6,-3.947,0,3.947,6])for(let level of [1.07,3.298,4.56]){
    const start=x+k*8,stop=x-k*7;
    const eye=new V(start,grade(start)+level,Z+lateral),d=new V(stop,grade(stop)+level,Z+lateral).sub(eye);
    const ray=new T.Raycaster(eye,d.clone().normalize(),0,d.length()),hits=ray.intersectObjects(tiles,false);
    if(hits.length)failed.push(['blocked',x,lateral,level,hits[0].distance]);checks.portal++
  }
 }
 let maxSlope=0,cover=999,exposure=999,closest=null;
 for(let j=1;j<A.points.length;j++){
   const a=A.points[j-1],p=A.points[j];
   maxSlope=max(maxSlope,abs((p.y-a.y)/(p.d-a.d)));
   if(p.x<W-2.1||p.x>E+2.1){
      for(let w of [-8.48,-6.6,-3.9,0,3.9,6.6,8.48]){
        const x=p.x+p.nx*w,z=p.z+p.nz*w,d=p.y-max(Massif.height(x,z),groundY(x,z));
        if(d<exposure){exposure=d;closest=[x,p.y,z]}
      }
   }
 }
 for(let x=W;x<=E;x+=2.5){
   for(let f of [-.939,-.52,0,.52,.939]){
     const z=Z+half(x)*f,y=grade(x)+vault(x,f),r=Massif.height(x,z)-y;
     cover=min(cover,r);checks.pass++;
     if(r<.5)failed.push(['burial',x,z,r]);
     if(groundLevel(x,z,y+7)<y+.441)failed.push(['roof',x,z,r])
   }
   for(let k of [1,-1]){
      const z=Z+k*half(x);
      if(!solidAtFoot(x,z,grade(x),.254,1.819,false))failed.push(['sidewall',x,z]);
      checks.wall++
   }
 }
 const paths=[...Massif.paths,...Massif.rails].map((r,j)=>{
   let D=1e4;
   for(let d=0;d<r.length;d+=1.45){
     const p=r.at(d);let l=999;
     for(let v of A.points)l=min(l,hypot(p.x-v.x,p.z-v.z));
     D=min(D,l);
   }
   return [j,f(D)]
 });
 const approach=A.points.filter(p=>p.x>E).map(p=>[p.x,p.z]);
 const route=new T.CatmullRomCurve3([[-115,-998],[-121,-1073],[-137,-1155],[-141,-1204],[-181,-1284]].map(([x,z])=>new V(x,0,z)),false,'centripetal');
 let sea=1e6,pier=1e6;
 for(let d=0;d<=1;d+=.002){
   const p=route.getPoint(d);
   for(let [x,z] of approach)sea=min(sea,hypot(x-p.x,z-p.z));
   for(let [x,z] of B.piers)pier=min(pier,hypot(x-p.x,z-p.z));
 }
 if(typeof Ferry10!=="undefined")for(let id of [1,2,11]){const r=Ferry10.route(id);for(let d=0;d<r.length;d+=2.9){const p=r.at(d);if(p.z< -1320||p.z> -963)continue;for(let [x,z] of approach)sea=min(sea,hypot(x-p.x,z-p.z));for(let [x,z] of B.piers)pier=min(pier,hypot(x-p.x,z-p.z))}}
 return {cover,exposure,closest,paths,checks,maxSlope,lods:index.length,sea,pier,bytes,tris,geo:geo.size,failed:failed.slice(0,12),count:failed.length}
})());
   check(geo.lods>=2&&geo.checks.portal===30&&geo.cover>3&&geo.exposure>.054&&
     geo.maxSlope<.131&&geo.paths.every(q=>q[1]>75),'地形或旧游线',geo);
   check(geo.pier>28&&geo.sea>20,'快艇净距',geo.sea,geo.pier);
   const shell=run('coach',(()=>{
 // Run in a fresh local test client, outside any existing experience.
 const A=PassRoad10,failed=[],round=v=>+v.toFixed(3),checks={poses:0,swept:0,clearance:0,approach:0};
 if(Trips.active)return JSON.stringify({failed:['请先结束其他体验']});
 const results={shelters:[]};
 const check=(ok,...note)=>{if(!ok&&failed.length<28)failed.push(note)};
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

     check(gap>.024,'扫掠',p.leg,round(p.age),round(p.x),round(p.z),b.kind,b.x,b.z,round(gap));checks.swept++
   }
 }
 let wheelError=0,sweepError=0,peakSpeed=0,overhangError=0,peakRise=0,minSeparation=Infinity,minBodyGap=Infinity,staticGap=Infinity;
 function staticScene(){
   cam.position.set(0,8,0);place(2,-24,PI,0,1.622);A.tick(state.time,0)
 }
 const clear=(p,r=.348)=>!solidAtFoot(p.x,p.z,p.y,r,1.859,false);
 try{
   state.peer=null;state.joined=false;sound.enabled=false;
   staticScene();
   for(let a of A.platforms){
     // Plaques and displays are attached directly. They must not be
     // mistaken for the structural geometry produced by model.end().
     const stand=A.root.children.find(g=>g.name==='M1 · '+a.name&&abs(g.position.x-a.x)<.005&&abs(g.position.z-a.z)<.005);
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
     const board=detail?.children.find(m=>m.material?.map?.name==='M1 · 实时候车');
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
   for(let t=0;t<A.cycle;t+=.046){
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

   return {checks,shelters:results.shelters,failed,minBodyGap,wheelError,sweepError,peakSpeed,staticGap,overhangError,peakRise,minSeparation}
 }finally{clearKeys()}
})());
   check(shell.checks.clearance>90000&&shell.shelters.length===4&&shell.staticGap>.12&&shell.wheelError<.052,'车体和站台',shell);
   const stops=report.stops=[];
   for(let q of B.stations){
      const landing=warpSite(q.id,0);state.peer=landing;const partner=warpSite(q.id,1);state.peer=null;
      check(landing&&partner&&abs(landing.y-q.y)<.124&&abs(partner.y-q.y)<.21&&hypot(landing.x-partner.x,landing.z-partner.z)>1.04,'双人落点',q.id);
      if(!landing)continue;
      place(landing.x,landing.z,landing.yaw,landing.pitch,landing.y);
      if(typeof discover==='function'){discover();check(state.nearest?.label?.includes('云脊号'),'乘车提示',q.id,state.nearest?.label)}
      stops.push([q.id,q.x,q.y,q.z])
   }
   const views=acts.filter(a=>String(a.label||'').startsWith('星辉岩厅 · '));
   check(views.length===4&&B.towers.length===3&&B.piers.length>=12,'岩厅与桥塔',views.length,B.towers.length,B.piers.length);
   for(let v of views){
     place(v.x,v.z,0,0,v.y);check(v.when()&&!solidAtFoot(P.x,P.z,P.y,.33,1.844,false),'观景座位',v.label);
     if(typeof discover==='function'){discover();check(state.nearest===v,'岩厅提示',v.label,state.nearest?.label)}
     v.fn();check(Trips.active?.kind==='rest9','观景交互',v.label);
     if(Trips.active){Trips.press('KeyC');Trips.lens(state.time,0);Trips.press('KeyE')}
     check(!Trips.active&&abs(P.y-v.y)<.068,'离开座位',v.label)
   }
   still();
   const step=run('walking',(()=>{
 const B=PassRoad10,A=B.alignment,F=v=>+v.toFixed(3);
 const failed=[],done=[];let count=0,feet=0,slope=0;
 for(let mode of ['scooter',''])for(let k of (mode?[0,3.94,-3.94]:[0,6.41,-6.41]))for(let dir of [-1,1]){
   const pt=d=>{
      const q=A.at(d,k),j=d<0?B.tieIns[0]:B.tieIns[1];
      const dist=d<0?-d:d-A.length;
      if(dist<=0)return q;
      const u=j.centre.x-j.entry.x,v=j.centre.z-j.entry.z;
      return {x:q.x+u*dist/10,z:q.z+v*dist/10,y:q.y,yaw:q.yaw}
   };
   const n=Math.ceil((A.length+20)/.238);
   const dAt=i=>dir>0?(A.length+20)*i/n-10:(A.length+20)*(1-i/n)-10;
   const r=pt(dAt(0));place(r.x,r.z,0,0,surfaceAt(r.x,r.z,r.y));state.travel=mode;
   let ok=true;
   for(let i=1;i<=n;i++){
     const d=dAt(i),q=pt(d);P.yaw=q.yaw+(dir<0?PI:0);const y=P.y;
     const pass=traverseGround(q.x,q.z);riseAndFall(.00991);count++;
     if(!pass||abs(q.y-P.y)>.571||hypot(P.x-q.x,P.z-q.z)>.012){
       const p=supportAt(q.x,q.z,P.y),o=solidAtFoot(q.x,q.z,p,.383,2.012,false);
       failed.push([mode||'walk',k,dir,F(d),F(q.x),F(q.z),F(y),F(q.y),F(p),o?.kind||o,o?.x,o?.z]);ok=false;break
     }
     slope=max(slope,abs(P.y-y))
   }
   if(ok)done.push([mode,k,dir])
 }
 return {count,slope,done:done.length,failed}
})());
   check(step.done===12&&step.slope<.091,'双向步骑',step);
   const wings=run('jet',(()=>{
 const B=PassRoad10,A=B.alignment,{W,E,C,Z,grade}=A,n=v=>Math.round(v*1e3)/1e3,
  bad=[],checks=[],sky=[];
 const dtTick=dt=>{state.time+=dt;seek(dt)};
 for(let [d,dt] of [[1,1/60],[-1,1/60],[-1,.043],[1,.043]]){
   const a=d>0?W-14:E+14,b=d>0?E+9:W-9;
   clearKeys();place(a,Z,d*PI/2,0,A.grade(a)+2.92);
   toggleWing();keys.add('KeyW');keys.add('ShiftLeft');
   let i=0,peak=0,start=state.time,room=Infinity,clear=1e6,diff=0;
   while(state.time-start<11&&(b-P.x)*d>0){
     i++;
     let forecast=P.y+flight.liftSpeed*.073,target=A.grade(P.x+d*5)+2.55;
     keys.delete('Space');keys.delete('KeyQ');
     if(target-forecast>.14)keys.add('Space');else if(target-forecast<-.14)keys.add('KeyQ');
     const last=P.x;
     dtTick(dt);peak=max(peak,state.speed);diff=max(diff,abs(P.x-last)-140*dt);
     clear=min(clear,P.y-A.grade(P.x));
     room=min(room,Flight10.ceiling(P.x,P.z,P.y)-P.y);
     if(state.travel!=='wing'||!Flight10.fit(P.x,P.y,P.z)||abs(P.z-Z)>.01||abs(P.y-A.grade(P.x))>6.193){
       bad.push(['jet',d,dt,P.x,P.y,A.grade(P.x),state.travel]);break
     }
   }
   clearKeys();keys.add('KeyX');for(let i=0;i<9;i++)dtTick(dt);clearKeys();
   if((b-P.x)*d>.1||peak<139.9||diff>.04||room<-.028)bad.push(['slow',d,dt,P.x,P.y,peak,diff,room]);
   checks.push([d,dt,i,n(P.x),n(P.y),n(peak),n(clear),n(room)])
 }
 for(let x of [W+34,W+110,-909,C,E-125,E-21])for(let layer of [0,1]){
   let y=layer?Massif.height(x,Z):grade(x);
   const top=Flight10.base(x,Z,y+.282);
   clearKeys();place(x,Z,PI,0,top+(layer?19:3.33));toggleWing();toggleWing();
   for(let i=0;i<204&&state.travel==='wing'&&state.autoLand;i++)dtTick(.0281);
   const support=supportAt(P.x,P.z,P.y);
   sky.push([x,layer,n(y),n(top),n(P.y),n(support),state.travel]);
   if(!layer&&abs(P.y-top)>.315||layer&&abs(P.y-support)>.32||P.y<y-.03||!layer&&P.y>y+.15||state.autoLand||state.travel||abs(P.x-x)>.01)
     bad.push(['landing',x,layer,y,top,P.y,support,state.travel])
 }
 return {checks,sky,bad}
})());
   check(wings.checks.length===4&&wings.checks.every(q=>q[5]>139.81),'极速穿洞',wings.checks);
   still();
   const wheels=run('drive',(()=>{
 const B=PassRoad10,A=B.alignment,f=n=>Math.round(n*1000)/1000,fp=p=>[p.x,p.y,p.z].map(f);
 const {W,E,C,Z,grade}=A;
 const runs=[],failed=[];
 let dt=.048;
 const ext=(d,k)=>{
    const p=A.at(d,k),h=d<0?d:d-A.length;
    if(d<0||d>A.length){p.x+=sin(p.yaw)*h;p.z-=cos(p.yaw)*h}
    return p
 };
 for(let k of [5.89,-5.89])for(let dir of [-1,1]){
   let d=dir>0?-9:A.length+9,end=dir>0?A.length+9:-9;
   const p=ext(d,k);
   clearKeys();place(p.x,p.z,p.yaw,0,surfaceAt(p.x,p.z,p.y));state.travel='scooter';
   keys.add('ShiftLeft');keys.add('KeyW');
   let i=0,peak=0,error=0,gradeGap=0,lo=1e6;
   while((end-d)*dir>0&&i<2373){
      const r=ext(d+dir*4.544,k);
      P.yaw=Math.atan2(r.x-P.x,P.z-r.z);
      i++;state.time+=dt;seek(dt);
      let a=d-2,b=d+2;
      for(let j=0;j<10;j++){
        const l=(a+a+b)/3,u=(a+b+b)/3,r=ext(l,k),s=ext(u,k);
        if(hypot(P.x-r.x,P.z-r.z)<hypot(P.x-s.x,P.z-s.z))b=u;else a=l
      }
      d=(a+b)*.5;const q=ext(d,k),dist=hypot(P.x-q.x,P.z-q.z);
      peak=max(peak,state.speed);if(i>15)lo=min(lo,state.speed);
      error=max(error,dist);gradeGap=max(gradeGap,abs(P.y-q.y));
      if(dist>.88||abs(P.y-q.y)>.381||state.travel!=='scooter'||i>20&&state.speed<17){
        failed.push(['scooter',dir,k,i,f(d),fp(q),fp(P),f(state.speed),f(dist)]);break
      }
   }
   runs.push([dir,k,i,f(d),f(peak),f(lo),f(error),f(gradeGap)]);
   if((end-d)*dir>.47||peak<20.68)failed.push(['speed',dir,k,i])
 }
 clearKeys();place(C,Z-6.64,0,0,grade(C));
 const brake=[];
 B.tick(state.time,0);
 for(let dir of [-1,1]){
   let a;
   for(let t=0;t<40&&!a;t++){
     place(C,Z-6.64,0,0,grade(C));state.time+=1.726;B.tick(state.time,0);
     a=B.buses.find(o=>o.p.x>W+44&&o.p.x<E-44&&abs(o.p.x-C)>147&&o.p.s*dir>.95&&abs(o.p.z-Z)<5)
   }
   if(!a){failed.push(['no coach',dir]);continue}
   const v=a.p,x=v.x+dir*55;
   place(x,v.z,0,0,grade(x));
   cam.position.set(P.x,P.y+1.64,P.z);
   for(let j=0;j<86;j++){state.time+=.097;B.tick(state.time,.097)}
   const d=(x-v.x)*dir;
   if(!a.brake||d<3.95||d>6.32||B.contact(P.x,P.z,P.y))failed.push(['brake',dir,d,f(v.x),a.brake]);
   P.z+=3.18;const last=v.x;
   for(let j=0;j<6;j++){state.time+=.097;B.tick(state.time,.097)}
   if(abs(v.x-last)<1.01)failed.push(['resume',dir,last,v.x]);
   brake.push([dir,f(d),f(abs(v.x-last))])
 }
 return {runs,brake,failed}
})());
   check(wheels.brake.length===2,'双向让行',wheels.brake);
   still();
   const cabin=run('sessions',(()=>{
 const B=PassRoad10,A=B.alignment,{W,E,C,Z,grade}=A,f=n=>Math.round(n*1000)/1000;
 const failed=[],rides=[],cameras=[];
 const issue=(...a)=>{if(failed.length<16)failed.push(a)},fp=p=>[p.x,p.y,p.z].map(f);
 const onRail=(q,s)=>hypot(q.x-s.x,q.z-s.z)<3.7&&abs(q.y-s.y)<.459;
 const gap=(p,q)=>hypot(p.x-q.x,p.y-q.y,p.z-q.z);
 let pair=null,peak=0;
 let stats={crossing:0,underHill:0,chair:0};
 for(let [from,to,seat,mode=''] of [[0,2,0],[2,0,1],[0,1,1],[1,2,0],[2,1,1],[1,0,0],[0,2,0,'next'],[2,0,0,'cancel']]){
   const p=B.stations[from],target=mode==='next'?1:mode==='cancel'?from:to;
   const end=B.platforms[B.arrival(from,target===from?to:target)];
   clearKeys();place(p.x,p.z,p.yaw,0,p.y);cam.position.set(P.x,P.y+1.6,P.z);
   state.seat=seat;state.time+=1.24;B.tick(state.time,0);
   const s=B.board(from,to);
   if(!s||Trips.active?.kind!==B.kind){issue('board',from,to);continue}
   Trips.press('KeyF');
   if(mode==='cancel')Trips.press('KeyE');
   const t=state.time,dt=.12;
   const route=new Set(),phase=new Set();
   let last={...P},requested=false,maxGap=0,maxSpeed=0;
   for(let j=0;j<1290&&Trips.active;j++){
     state.time+=dt;Trips.tick(dt);B.tick(state.time,dt);
     if(!Trips.active)break;
     const r=s.passRoad,q=r.bus.p;
     if(!q||!Number.isFinite(q.speed)){issue('pose',from,to);break}
     if(!r.phase&&r.crossing)stats.crossing++;
     if(r.phase===2){
       if(!requested&&mode==='next'&&q.speed>13.63){Trips.press('KeyE');requested=true}
       route.add(q.leg);
       const chair=B.seat(q,seat);
       if(gap(P,chair)>.16)issue('chair',from,to,gap(P,chair));
       if(q.speed>peak)peak=q.speed;
       if(q.speed>maxSpeed)maxSpeed=q.speed;
       if(q.x>W&&q.x<E&&abs(q.z-Z)<10)stats.underHill++;
       if(!pair&&q.x>W+273&&q.x<W+316)pair={trip:Trips.net(),x:P.x,y:P.y,z:P.z};
       if(!B.contact(q.x,q.z,q.y,.23,1.89))issue('body',from,to,j);
       if(j%7===0)Trips.press('KeyC');
       if(s.view===2){s.pan=Math.sin(j*.14)*1.28;s.tilt=Math.sin(j*.154)*.67}
       if(j%2===0){
         Trips.lens(state.time,dt);
         const eye=cam.position;
         if(eye.x>W-6&&eye.x<E+6&&abs(eye.z-Z)<20&&!cameraClear(eye.x,eye.y,eye.z,.132)&&cameras.length<12){
            const o=solidAtFoot(eye.x,eye.z,eye.y-.132,.132,.264,false);
            cameras.push([from,to,j,s.view,fp(q),fp(eye),o?.kind||o,o?.x,o?.z])
         }
         stats.chair++;
       }
     }
     const dl=gap(P,last);
     if(dl>6.025)issue('movement',from,to,dl,j);
     maxGap=max(maxGap,dl);last={...P};
     phase.add(r.phase);
   }
   if(Trips.active||!onRail(P,mode==='cancel'?p:end)){
     issue('stop',from,to,mode,fp(P),fp(end),Trips.active?.passRoad.phase);
     if(Trips.active)Trips.leave(true)
   }else if(mode!=='cancel'){
     const o=solidAtFoot(P.x,P.z,P.y,.268,1.828,false);
     if(o)issue('arrival',from,to,fp(P),o?.kind||o)
   }
   rides.push([from,to,seat,mode,f(state.time-t),Array.from(route),Array.from(phase),f(maxGap),f(maxSpeed)])
 }
 if(pair){
   clearKeys();state.seat=1;state.peer=pair;state.joined=true;
   const msg=pair.trip,s=Trips.receivers[B.kind](msg),p=s.passRoad.bus.p;
   const a=B.seat(p,1),lead=B.seat(p,0);
   if(!s?.rider||s.passRoad.phase!==2||s.token!==msg.id||s.passRoad.rate!==msg.rate||
      gap(a,P)>.019||gap(lead,pair)>.064||gap(P,pair)<.93)issue('pair',msg,fp(a),fp(P),fp(lead),fp(pair));
   Trips.leave(true);state.peer=null;state.joined=false;state.seat=0
 }else issue('remote');
 return {rides,failed,cameras,stats,peak,joined:!!pair};
})());
   check(cabin.cameras.length===0&&cabin.rides.length===8&&cabin.joined&&cabin.stats.underHill>800&&cabin.stats.crossing>0,
     '镜头及同行',cabin.cameras,cabin.stats,cabin.rides.length,cabin.joined)
 }finally{
   if(Trips.active)Trips.leave(true);
   clearKeys();state.time=time;state.peer=peer;state.joined=joined;state.nav=nav;
   state.seat=seat;sound.enabled=audio;
   place(before.x,before.z,before.yaw,before.pitch,before.y);
   cam.position.copy(eye);cam.quaternion.copy(angles);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   B.tick(time,0)
 }
 return report
})()
