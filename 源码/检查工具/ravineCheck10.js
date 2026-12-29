(()=>{
 // The disposable page is stationary. Remove dynamic contacts only.
 // Terrain, clipped slabs, screens, railings, posts and trunks stay active.
 const previous={...P},peer=state.peer,seat=state.seat,nav=state.nav,pose=cam.position.clone(),rotation=cam.quaternion.clone(),lens=cam.fov;
 const moving=['traffic','road','greenway','liner','coastRide','riverRide','guests'],saved=moving.map(k=>partial9[k]);
 const failed=[],issues={},examples={};
 let checks=0,key='';
 const r=n=>Number.isFinite(n)?+n.toFixed(5):String(n);
 const test=(ok,id,...detail)=>{
    checks++;
    if(ok)return true;
    const row=[key,id,...detail];
    if(!examples[id])examples[id]=row;
    issues[id]=(issues[id]||0)+1;
    if(failed.length<18)failed.push(row);return false
 };
 function start(){
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    clearKeys();stopMotion();state.peer=null;state.seat=0;state.nav='';state.travel='';state.boat=false;
    for(const id of moving)if(partial9[id])partial9[id]=null
 }
 function restore(){
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    for(let j=0;j<moving.length;j++)if(saved[j])partial9[moving[j]]=saved[j];
    state.peer=peer;state.seat=seat;state.nav=nav;clearKeys();
    place(previous.x,previous.z,previous.yaw,previous.pitch,previous.y);
    cam.position.copy(pose);cam.quaternion.copy(rotation);cam.fov=lens;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 function scan(root,keep=()=>true){
   // Index the actual displayed triangles, not a second copy of the survey.
   const cells=new Map(),key=(x,z)=>Math.floor(x/6)*4096+Math.floor(z/6);
   root.updateWorldMatrix(true,true);
   root.traverse(o=>{
     const g=o.geometry;if(!g||o.isInstancedMesh||!o.isMesh||!keep(o))return;
     const pos=g.attributes.position,ix=g.index,zone=g.attributes.zone100;
     const A=new V(),B=new V(),C=new V(),load=(p,j)=>p.fromBufferAttribute(pos,ix?ix.getX(j):j).applyMatrix4(o.matrixWorld);
     for(let j=0;j<(ix||pos).count;j+=3){
       const style=zone?.getX(ix?ix.getX(j):j);
       if(zone&&style> -1.5)continue;
       load(A,j);load(B,j+1);load(C,j+2);
       const u=B.x-A.x,v=B.z-A.z,w=C.x-A.x,r=C.z-A.z,d=u*r-w*v;
       if(abs(d)<.000001)continue;
       const f={x:A.x,y:A.y,z:A.z,u,v,w,r,a:B.y-A.y,b:C.y-A.y,inv:1/d,style};
       for(let i=Math.floor(min(A.x,B.x,C.x)/6);i<=Math.floor(max(A.x,B.x,C.x)/6);i++)
       for(let k=Math.floor(min(A.z,B.z,C.z)/6);k<=Math.floor(max(A.z,B.z,C.z)/6);k++){
          const id=i*4096+k;
          if(!cells.has(id))cells.set(id,[]);
          cells.get(id).push(f)
       }
     }
   });
   return (x,z,ref,filter,pad=0)=>{
     let err=Infinity,y=-1e6;
     const list=cells.get(key(x,z));if(!list&&!pad)return y;
     for(const f of list||[]){
        if(filter!=null&&filter!==f.style)continue;
        const u=x-f.x,v=z-f.z,dx=(f.r*u-f.w*v)*f.inv,dz=(f.u*v-f.v*u)*f.inv;
        if(dx<-.00008||dz<-.00008||dx+dz>1.00008)continue;
        const h=f.y+f.a*dx+f.b*dz;
        if(abs(h-ref)<err){y=h;err=abs(h-ref)}
     }
     if(!pad||err<.001)return y;
     // A walker can contact a finite abutment before their centre
     // crosses it. In this case search all three projected edges.
     const nearest=(a,b,c,u,v,w)=>{
        const l=u*u+v*v;if(!l)return;
        const t=clamp(((x-a)*u+(z-b)*v)/l,0,1);
        if((x-a-t*u)**2+(z-b-t*v)**2>(pad+.0007)**2)return;
        const h=c+t*w;
        if(abs(h-ref)<err){y=h;err=abs(h-ref)}
     };
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const near=cells.get(key(x,z)+i*4096+j);if(!near)continue;
        for(const f of near){
           nearest(f.x,f.z,f.y,f.u,f.v,f.a);
           nearest(f.x,f.z,f.y,f.w,f.r,f.b);
           nearest(f.x+f.u,f.z+f.v,f.y+f.a,f.w-f.u,f.r-f.v,f.b-f.a)
        }
     }
     return y
   }
 }

 const parks=CitySquares10.gardens,variants=new Set(),sides=new Set(),rows=[];
 const stats={parks:parks.length,paths:0,steps:0,actions:0,trees:0,endpoints:0,frames:0,ribbons:0,markers:0,lipContacts:0,photos:0,rail:0,docks:0,stock:0,arrivals:0,lanes:0,walkways:0,deckProbes:0,channelProbes:0};
 let maxRise=0,maxWalkGap=0,maxRenderGap=0,maxStemGap=0;
 const snapshot=Trips.snapshot;
 try{
    start();
    // Exercise the real shutter handler and intercept on the last boundary
    // before an album write. No saved holiday photograph is overwritten.
    let last='';
    Trips.snapshot=caption=>{last=caption;stats.photos++};
    for(const p of parks){
       const {info:s,at}=p;key=p.id;variants.add(p.variant);sides.add(p.a);
       const hitMesh=scan(p.main);
       const gap=(v,target)=>hypot(v.x-target.x,v.z-target.z,v.y-target.y);
       const first=at(0,0,22.15),bridge=s.bridge;
       test(bridge?.edgeZ===24&&bridge?.entryZ===22.15&&bridge?.railZ>24.17,'bridge dimensions',bridge);
       for(const seat of [0,1]){
          const point=warpSite(p.id,seat);
          if(test(point&&abs(point.y-p.y)<.16&&gap(first,point)<2.4&&
             !solidAtFoot(point.x,point.z,point.y,.392,1.844,false),'arrival',seat,point?.x,point?.z))stats.arrivals++
       }
       test(gap(first,p.entry)<.007,'entry',r(first.x),r(first.z));
       test(s.trees.length>0&&s.paths.length>=7&&s.sites.length>=4,'missing data');
       let roots=0,bad=0;
       for(let [u,h,v,t] of s.trees){
          test(abs(v)>27&&abs(u)<bridge.extent-.8,'tree in road envelope',r(u),r(v));
          const a=at(u,h,v),list=walls.get(locKey(a.x,a.z))||blank;
          const trunk=list.find(o=>o.kind==='trunk'&&hit(o,a.x,a.z,.031)&&o.bottom<a.y+.162&&o.top>a.y+.99);
          if(!trunk){bad++;test(false,'missing trunk',r(u),r(v),r(a.x),r(a.z));continue}
          const support=surfaceAt(a.x,a.z,a.y);
          const render=hitMesh(a.x,a.z,a.y);
          const e=max(abs(support-a.y),abs(render-a.y));
          test(e<.024,'floating root',r(u),r(v),r(a.y),r(support),r(render));
          test(trunk.bottom<=a.y&&trunk.top>a.y+t*.55,'trunk extent',r(u),r(v));
          maxStemGap=max(maxStemGap,e);roots++;stats.trees++
       }
       // Check the continuous channel, including both bridge portals.
       const water=scan(p.main,o=>o.material===StreamGarden10.water);
       for(let j=-25;j<=25;j++)for(let f of [-.61,0,.61]){
          const a=at(f*bridge.halfChannel,s.waterY,j),h=water(a.x,a.z,a.y);
          const obstruction=solidAtFoot(a.x,a.z,a.y+.037,.181,.308,false);
          test(abs(h-a.y)<.013&&!obstruction&&groundY(a.x,a.z)<a.y-.011,
             'channel obstructed',f,j,r(h),r(a.y),obstruction?.kind||obstruction);
          stats.channelProbes++
       }
       const horizontal=abs(cos(p.a))>.5;
       const trunk=p.q.streets.find(t=>!t.j&&t.orientation===horizontal);
       const deck=scan(p.q.near,o=>!!o.geometry.attributes.zone100);
       for(let side of [-1,1]){
          // Actual six 3.25 m lanes per direction, plus a clear, drivable
          // pedestrian corridor. Check both the physical and drawn surfaces.
          for(let lane=0;lane<7;lane++){
             const pedestrian=lane===6;
             const v=side*(pedestrian?22.15:1+(lane+.5)*3.25);
             const start=at(-24*side,0,v),yaw=side*PI/2-p.a;
             place(start.x,start.z,yaw,0,start.y);
             for(let j=0;j<=192;j++){
                const u=side*(j*.25-24),a=at(u,0,v),h=supportAt(a.x,a.z,a.y);
                const road=SlowStreets10.half(p.q,trunk,horizontal?a.x:a.z);
                const contact=solidAtFoot(a.x,a.z,h,pedestrian?.618:1.237,pedestrian?2.1:3.78,false);
                const drawn=j%8===0?deck(a.x,a.z,h):h;
                test(abs(road-24)<.006&&abs(h-a.y)<.08&&abs(drawn-h)<.073&&
                   !contact&&traverseGround(a.x,a.z)&&grounded&&abs(P.y-a.y)<.096,
                   'bridge crossing',side,lane,u,r(road),r(h-a.y),r(drawn-h),contact?.kind||contact);
                stats.deckProbes++
             }
             if(pedestrian)stats.walkways++;else stats.lanes++
          }
          for(let u=-17;u<=17;u+=2){
             const w=at(u,0,side*bridge.railZ);
             // Probe from the top of the 34 mm stone sill, where a visitor
             // would actually stand. Test the rail face at shoulder level.
             const foot=supportAt(w.x,w.z,w.y),f=solidAtFoot(w.x,w.z,foot+.67,.258,.46,false);
             test(f?.kind==='rail','missing parapet',u,side,f?.kind||f);stats.rail++
          }
          for(let u of [-20.04,20.04]){
             let g;
             for(let v=21.229;v<=27.16;v+=.121){
                const a=at(u,0,v*side),h=supportAt(a.x,a.z,a.y);
                test(abs(h-p.y)<.088&&!solidAtFoot(a.x,a.z,h,.352,1.889,false),'street handoff',r(u),r(v*side),r(a.y),r(h));
                if(g!=null)test(abs(h-g)<.123,'street lip',u,r(v),r(h-g));
                g=h;stats.endpoints++
             }
          }
       }
       for(let [j,line] of s.paths.entries()){
          stats.paths++;
          for(const way of [line,line.slice().reverse()]){
             let a=at(...way[0]);place(a.x,a.z,0,-.118,a.y);let lost=false;
             for(let i=1;i<way.length;i++){
                const b=at(...way[i]),n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.143);
                for(let k=1;k<=n;k++){
                   const t=k/n,x=a.x+t*(b.x-a.x),z=a.z+t*(b.z-a.z),ref=a.y+(b.y-a.y)*t,old=P.y;
                   const ok=traverseGround(x,z),delta=abs(P.y-ref);
                   stats.steps++;
                   if(!ok||!grounded||delta>.226){
                      const h=supportAt(x,z,P.y),o=solidAtFoot(x,z,h);
                      if(!lost)test(false,'garden path',j,i,r(x),r(z),r(ref),r(P.y),r(h),o?.kind||o);
                      lost=true;place(x,z,0,-.031,supportAt(x,z,ref));continue
                   }
                   lost=false;maxRise=max(maxRise,abs(P.y-old));maxWalkGap=max(maxWalkGap,delta);
                   const localZ=(1-t)*way[i-1][2]+t*way[i][2];
                   if(abs(localZ)>bridge.edgeZ+.11&&k%3===0){
                      const centre=hitMesh(x,z,P.y);
                      if(abs(centre-P.y)>.013)stats.lipContacts++;
                      const y=abs(centre-P.y)>.013?hitMesh(x,z,P.y,null,bodyRadius):centre,d=abs(y-P.y);
                      maxRenderGap=max(maxRenderGap,d);
                      test(d<.019,'mesh vs foot',j,i,r(x),r(z),r(P.y),r(y));stats.ribbons++
                   }
                }
                a=b
             }
          }
       }
       for(let site of s.sites){
          const a=at(site.x,site.y,site.z),q=p.actions.find(act=>gap(a,act)<.021);
          place(a.x,a.z,site.yaw-p.a,-.13,a.y);
          cam.position.set(P.x,P.y+1.612,P.z);CitySquares10.update(cam,2);
          const h=supportAt(a.x,a.z,a.y);
          test(abs(h-a.y)<.12&&!solidAtFoot(a.x,a.z,h,.39,1.811,false),'landing blocked',site.key);
          discover();stats.actions++;
          if(!test(q&&state.nearest===q,'wrong action',site.key,state.nearest?.label))continue;
          if(site.key==='shop'){
             const rack=p.counters[0];
             test(rack?.goods?.length>0&&gap(rack,a)<4.63,'shop');
             if(rack)for(const it of rack.goods){
                const x=rack.x+it.x*cos(rack.a)+it.z*sin(rack.a),z=rack.z-it.x*sin(rack.a)+it.z*cos(rack.a),sy=rack.y+it.y;
                test(abs(supportAt(x,z,sy)-sy)<.015&&!solidAtFoot(x,z,sy,.285,.578,false),'goods',it.key);stats.stock++
             }
             continue
          }
          interact();const run=Trips.active;
          if(!test(run,'session',site.key))continue;
          const tick=n=>{
             for(let j=0;j<n;j++){
                for(let move of p.updates)move(4.17+run.t,.016);
                Trips.tick(.016);Trips.lens(run.t,.016);stats.frames++;
                test(Number.isFinite(cam.fov+cam.position.x+cam.position.y+cam.position.z)&&cam.position.distanceTo(a)<64,'camera',site.key)
             }
          };
          last='';tick(2);
          if(site.key==='watch'){
             Trips.press('KeyQ');Trips.press('Space');const f=cam.fov;Trips.press('KeyC');tick(2);
             test(run.shots===1&&cam.fov<f,'focus',run.shots)
          }else if(site.key==='north'){
             for(let i=0;i<25&&run.a<1;i++){Trips.press('KeyQ');Trips.press('Space');tick(19)}
             test(run.score===3&&run.a>=.999,'boat finish',run.score,r(run.a));stats.markers+=run.score;
             Trips.press('KeyF');Trips.press('Space');test(run.a===0&&run.score===0,'restart');stats.docks++
          }else{
             const f=cam.fov;Trips.press('KeyC');tick(1);test(cam.fov<f,'zoom');Trips.press('Space')
          }
          test(last.includes(p.name),'shutter',site.key,last);
          Trips.press('KeyE');test(!Trips.active,'exit',site.key);
          test(abs(P.y-a.y)<.149&&!solidAtFoot(P.x,P.z,P.y,.27,1.833,false),'post activity',site.key)
       }
       rows.push([p.q.key,p.variant,roots,bad,r(p.y)])
    }
    test(stats.lanes===12*parks.length&&stats.walkways===2*parks.length&&stats.arrivals===2*parks.length,'coverage');
    test(parks.length===Boroughs10.towns.length&&variants.size===8&&sides.size===4,'distribution',parks.length,variants.size,sides.size)
 }finally{
    Trips.snapshot=snapshot;restore();CitySquares10.update(cam,2)
 }
 return JSON.stringify({...stats,checks,variants:variants.size,orientations:sides.size,maxRise:r(maxRise),maxWalkGap:r(maxWalkGap),maxRenderGap:r(maxRenderGap),maxStemGap:r(maxStemGap),issues,examples,rows,failed})
})()
