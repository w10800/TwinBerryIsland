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

 const B=PearlBanks10,m={roads:0,steps:0,rides:0,stairs:0,pads:0,door:0,checks:0,bridges:0,targets:0,turns:0};
 const maxes={},positions={},gaps={},raw=[];
 function metric(k,v,...args){if(!(k in maxes)||v>maxes[k]){maxes[k]=r(v);positions[k]=args}}
 function trace(line,mode=''){
    if(!line.length)return;
    const a=line[0];place(a.x,a.z,0,0,a.y);state.travel=mode;
    let active=true;
    for(let i=1;i<line.length;i++){
       const p=line[i-1],q=line[i],h=hypot(q.x-p.x,q.z-p.z),n=Math.ceil(h/.126);
       P.yaw=Math.atan2(q.x-p.x,p.z-q.z);
       if(h>.001)metric(key+' slope',abs(q.y-p.y)/h,i,p.x,q.x);
       for(let j=1;j<=n;j++){
          const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,y=p.y+(q.y-p.y)*j/n,prev=P.y;
          const ok=traverseGround(x,z);
          m[mode?'rides':'steps']++;
          const diff=abs(P.y-y);
          if(!ok||diff>.247||!grounded){
             const hit=solidAtFoot(x,z,supportAt(x,z,P.y),mode?.378:.266,mode?1.98:1.822,false);
             if(active){
                const tag=key+' '+mode+' '+(hit?.kind||hit||'base');
                test(false,tag,i,r(x),r(z),r(y),r(P.y),r(groundY(x,z)),hit?.x,hit?.z);
                if(raw.length<45)raw.push([tag,i,r(x),r(z),r(y),r(P.y),r(groundY(x,z)),hit?.x,hit?.z])
             }
             active=false;place(x,z,P.yaw,0,y);state.travel=mode;
          }else{
             active=true;metric('rise',abs(P.y-prev),key,r(x),r(z));metric('residual',diff,key,r(x),r(z))
          }
       }
    }
    state.travel='';stopMotion()
 }
 try{
    start();
    for(let [j,route]of B.roads.entries()){
       key=route.name+' '+j;m.roads++;
       if(route.style==='stairs')m.stairs++;
       for(let line of [route.pts,route.pts.slice().reverse()]){
          trace(line);
          if(!['door','stairs'].includes(route.style))trace(line,'scooter')
       }
    }
    for(const b of B.lots){
       key=b.id;
       for(let i=-b.w*.5;i<=b.w*.5;i+=1.417)for(let j=-b.d*.5;j<=b.d*.5;j+=1.611){
          const p=b.at(i,0,j),d=groundY(p.x,p.z)-p.y;
          test(d<-.067,'fill',b.id,r(i),r(j),r(d));m.pads++
       }
       const p=b.entry;
       test(abs(surfaceAt(p.x,p.z,p.y)-p.y)<.147&&!solidAtFoot(p.x,p.z,p.y,.372,1.891,false),'door',b.id);m.door++
    }

    // Validate the small transverse overlaps at both shores, not just
    // the centre of a bridge/berth. A cabin, railing or lamp may not
    // occupy the reserved public crossing.
    for(let p of B.landings){
       key=p.name;const {x,y,z}=p.point,s=p.north?1:-1;
       for(let j=-9;j<=9;j++)for(let t of [-1,-.41,-.034,.018]){
          const X=x+j*(p.bridge?.617:.19),Z=z+t*s,H=surfaceAt(X,Z,y);
          if(t>0&&!(p.bridge?partial9.pearlParks:partial9.pearlCruise))continue;
          const block=solidAtFoot(X,Z,H,.321,1.833,false);
          test(!block&&abs(y-H)<.062,'joint',j,t,r(H),block?.kind||block);m.bridges++
       }
       if(p.bridge&&partial9.pearlParks){
          const pts=partial9.pearlParks.bridges.map(o=>o.points.slice()).find(list=>{
             const first=list[0],last=list.at(-1);
             return min(hypot(first.x-x,first.z-z),hypot(last.x-x,last.z-z))<1
          });
          if(test(!!pts,'bridge present')){
             if(abs(pts[0].z-z)>1)pts.reverse();
             const line=p.link.concat(pts);
             for(let order of [line,line.slice().reverse()])for(let mode of ['','scooter'])trace(order,mode)
          }
       }
       if(!p.bridge&&partial9.pearlCruise){
          const stop=partial9.pearlCruise.stops[p.north?0:2];
          const turns=[p.point,...stop.access.slice().reverse(),stop.landing];
          for(let order of [turns,turns.slice().reverse()])for(let mode of ['','scooter'])trace(order,mode)
       }
    }
    for(let bank of B.banks)for(let which of ['low','high']){
       const high=which==='high';
       key=(bank.e<0?'北':'南')+which+'侧带';
       for(let j of [-1,1]){
          const row=bank.rows.map(p=>({x:p.x,z:(high?p.uz:p.lz)+j*(high?1.738:1.184),y:high?p.uy:p.ly}));
          trace(row);trace(row.slice().reverse(),'scooter')
       }
       for(let p of bank.rows){
          const z=high?p.uz:p.lz,h=high?p.uy:p.ly;
          for(let i of [-2.91,-1.24,0,1.24,2.91]){
             const here=surfaceAt(p.x,z+i,h),terrain=groundY(p.x,z+i);
             test(terrain<h+.06&&abs(h-here)<.107,'shore clearance',r(p.x),r(z+i),r(h),r(here),r(terrain));
             m.turns++
          }
       }
    }
    for(let p of B.piers){
       key=p.name;place(p.x,p.z,0,-.07,p.y);discover();
       test(state.nearest===p.action,'activity',p.name,state.nearest?.label);
       if(state.nearest===p.action){
          interact();Trips.tick(.046);Trips.lens(.046,.046);
          const f=cam.fov;
          Trips.press('KeyC');Trips.tick(.046);Trips.lens(.092,.046);
          test(cam.fov<f&&Number.isFinite(cam.position.x+cam.position.y+cam.position.z),'seat',f,cam.fov);
          Trips.press('KeyE');test(!Trips.active,'leave');m.targets++
       }
    }
    let clear=1e5;
    for(let p of B.connector){
       if(p.x<4936||p.x>4956)continue;
       const h=headroom(p.x,p.z,p.y,.45)-p.y+bodyHeight;
       clear=min(clear,h);
       test(h>4.497,'R16',r(p.x),r(p.y),r(p.z),r(h));
    }
    m.R16=r(clear);
    const geo=new Set();
    let triangles=0,bytes=0,draws=0;
    B.root.traverse(o=>{
       if(!o.geometry)return;
       const g=o.geometry;
       draws++;triangles+=((g.index||g.attributes.position).count/3);
       if(geo.has(g))return;
       geo.add(g);
       test(g.attributes.position.array.every(Number.isFinite),'geometry',o.name);
       for(let a of Object.values(g.attributes))bytes+=a.array.byteLength;
       if(g.index)bytes+=g.index.array.byteLength
    });
    Object.assign(m,{triangles,draws,bytes});

 }finally{restore()}
 return JSON.stringify({...m,checks,maxes,positions,raw,issues,examples,failed})
})()
