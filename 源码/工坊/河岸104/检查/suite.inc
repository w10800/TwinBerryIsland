const failed=[],report={levels:0,rooms:0,lifts:0,shortcuts:globalThis.shortcuts104,journeys:0,distance:0,actions:0,visits:{},prompts:0,samples:0,sales:0,maxTri:0,maxDraw:0,caches:[],frames:0};
function check(p,...msg){if(!p)failed.push(msg)}
const fmt=p=>[p.x,p.y,p.z].map(k=>+k.toFixed(3));
function walk(lot,h,pts,tag){
 const world=pts.map(([x,z])=>lot.at(x,h,z));
 const q=world[0];place(q.x,q.z,0,-.1,q.y);
 for(let i=1;i<world.length;i++){
    const a=world[i-1],b=world[i],n=Math.ceil(a.distanceTo(b)/.173);
    for(let j=1;j<=n;j++){
       const u=a.clone().lerp(b,j/n);
       if(!traverseGround(u.x,u.z)||abs(P.y-u.y)>.015){check(false,'walk',tag,i,fmt(u),solidAtFoot(u.x,u.z,u.y)?.kind);return}
       report.distance+=a.distanceTo(b)/n
    }
 }
 report.journeys++;
}
function ride(plan,f,idx){
 const {dir}=f,p=dir.panel,lot=plan.ctx.lot;
 place(p.x,p.z,p.yaw,p.pitch,p.y);
 const a=acts.find(a=>abs(a.y-p.y)<.017&&hypot(a.x-p.x,a.z-p.z)<.01&&a.label.includes('全部楼层'));
 if(!a||!Interaction10.valid(a)){check(false,'pick',dir.id);return}
 const old=Trips.pick;let menu;
 Trips.pick=(_,n,items)=>menu=items;try{a.fn()}finally{Trips.pick=old}
 if(menu?.length!==plan.floors.length){check(false,'list',dir.id);return}
 for(let i=0;i<menu.length;i++)check(menu[i][0].includes(plan.info.names[i]),dir.id,'floor link',i);
 menu[idx][2]();const s=Trips.active;
 if(s?.kind!=='lift10'){check(false,'lift?',dir.id,idx);return}
 let move=false,y=P.y;
 for(let j=0;j<1110&&Trips.active;j++){
    Trips.tick(.039);if(s.phase==='cruise')move=true;
    check(abs(y-P.y)<.55,'ride discontinuity',dir.id,j,P.y-y);y=P.y;
    if(j%32===0&&Trips.active)Trips.lens(0,.039)
 }
 check(s.finished&&move&&!Trips.active&&abs(P.y-plan.info.stops[idx].y)<.012&&!solidAtFoot(P.x,P.z,P.y),'lift destination',dir.id,idx,fmt(P));
 report.lifts++
}
if(!process.env.SHOTS){
 for(let plan of M.sites){
  const {lot,at}=plan.ctx,p=ShoreVenues10.byId.get(lot.id);
  if(process.env.SAMPLE&&lot.id!=='pbE2'&&lot.id!=='pbD2')continue;
  for(let f of plan.floors){
   const h=f.h,dir=f.dir;report.levels++;
   check(!!safeSite(dir.x,dir.z,dir.y,false,.02),dir.id,'landing');
   check(!solidAtFoot(dir.panel.x,dir.panel.z,dir.y),dir.id,'panel');
   for(let v of dir.rooms)check(!solidAtFoot(v.x,v.z,v.y)&&abs(surfaceAt(v.x,v.z,v.y)-v.y)<.012,v.id,'room start');
   for(let a of p.actions.filter(a=>abs(a.y-dir.y)<.038)){
      const hit=solidAtFoot(a.x,a.z,a.y);
      check(!hit,dir.id,a.label,hit?.kind);report.actions++
   }
   ride(plan,f,(f.j+1)%plan.floors.length);
   if(f.j>0)ride(plan,f,f.j-1);
   if(!f.rooms.length)continue;
   for(let r of f.rooms){
     const {x,z,arrival,u,v,river,name,data}=r;
     const first=river?[[0,-1.76],[0,v],[u,v],[u+r.s*.705,v],[u+r.s*.705,arrival],[x,arrival]]:[[0,-1.76],[u,-1.76],[u,v],[u,arrival],[x,arrival]];
     walk(lot,h,first,r.id);walk(lot,h,[...first].reverse(),r.id+' ret');
     const around=at(x,h+1.05,z);
     visit(data,around);
     report.rooms++;
     const act=r.action;
     check(Interaction10.valid(act)&&Interaction10.access(act),r.id,'guard',name);
     check(!solidAtFoot(data.x,data.z,data.y,.395,1.9,false),r.id,'clearance',name);
     const display=f.plan.ctx.group.children.find(o=>o.name.startsWith(f.code+' · '));
     check(display&&display.visible,r.id,'mount');
     if(display){
       let tri=0,calls=0;
       display.traverseVisible(o=>{
          if(o.isMesh){
            const g=o.geometry;
            for(let a of Object.values(g.attributes))check(a.array.every(Number.isFinite),r.id,'geom');
            if(g.index)check(g.index.array.every(i=>i<g.attributes.position.count),r.id,'index');
            tri+=(g.index?.count||g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);calls++;
            if(o.userData.riversidePaper)o.material.onBeforeRender()
          }
       });report.maxTri=max(report.maxTri,tri);report.maxDraw=max(report.maxDraw,calls)
     }
     for(let l of r.limits){
        const [xx,zz,w,d]=l;
        for(let k of [-1,1])for(let b of [-1,1]){
           const U=xx+k*w/2,V=zz+b*d/2;
           check(V<r.edge(U,true)&&V>r.edge(U,false),r.id,'beyond facade',name,U,V)
        }
     }
     try{
        act.fn();
        const s=Trips.active;
        const kind=s?.kind||Life9.route?.name;
        report.visits[kind]=(report.visits[kind]||0)+1;
        check(!!s||state.modal,r.id,'no action',name);
        if(s){
          Trips.tick(.073);Trips.lens(0,.037);frameStep(1);
          if(s.kind==='pearlCraft104'){
             for(let i=0;i<3;i++){s.t=(Math.asin(([.296,.71,.498][i]-.5)/.477)+(i+1)*TAU)/(1.77+i*.149);s.tick();Trips.press('Space')}
             s.tick();check($('sessionData').textContent.includes('完成'),r.id,'lesson')
          }
          Trips.leave(true)
        }
     }catch(e){check(false,r.id,'activity',name,e.stack.slice(0,188))}
     finally{if(Trips.active)Trips.leave(true);closeSheet()}
   }
  }
  for(let rack of p.counters){
    const saved=S.tables.get(rack.id);if(!saved){check(false,'shop',rack.id);continue}
    for(let item of S.materialize(saved)){
       let chosen=false;report.samples++;
       const obj=S.product(item.key);
       for(let d of [1.62,1.32,1.972]){
         const pt={x:item.x+d*item.s,z:item.z+d*item.c,y:saved.y,yaw:-item.angle};
         if(solidAtFoot(pt.x,pt.z,pt.y))continue;
         visit(pt,new V(item.x,item.y+obj.height*.529*item.scale,item.z));
         if(!S.point()||S.selection!==item)continue;
         report.prompts++;
         if(!S.activate(0,0)||S.session?.item!==item)continue;
         Trips.tick(.3);Trips.lens(0,.016);frameStep();
         if(['pbD2_3','pbE2_3','pbE4_3','pbE6_3'].includes(rack.id)&&item.index===0){
            const balance=Citizen.profile.cash,n=Citizen.profile.inventory[item.key]||0;
            Trips.press('KeyE');Trips.press('KeyE');
            for(let j=0;j<81&&S.session?.busy;j++)await new Promise(resolve=>setTimeout(resolve,2));
            check(balance-Citizen.profile.cash===civicSpec.items[item.key].price&&Citizen.profile.inventory[item.key]===n+1,'sale',rack.id);report.sales++
         }
         Trips.leave(true);chosen=true;break
       }
       check(chosen,rack.id,item.key,'aim')
    }
  }
 }
 // Keep two ends of the trip resident; peer is deliberately in the middle
 // of the exit, so Lift10 must use a different safeSite on the correct slab.
 report.paired=0;report.copresent=0;
 for(let plan of M.sites){
   const idx=plan.floors.length-1,peer=plan.info.stops[idx];
   state.peer={...peer,mode:'步行'};
   ride(plan,plan.floors[0],idx);
   const d=hypot(P.x-peer.x,P.z-peer.z);
   check(d>=1.22&&d<1.92,plan.site.id,'exit separation',d);
   report.paired++;
   if(idx>=4){
      state.peer={...plan.info.stops[idx-1],mode:'步行'};
      const q=plan.floors[2];
      visit(q.dir,plan.ctx.at(0,q.h+1.4,4));
      let visible=plan.ctx.group.children.filter(g=>g.visible&&/F\d+ · /.test(g.name));
      check(visible.some(g=>g.name.startsWith(q.code))&&visible.some(g=>g.name.startsWith(plan.floors[idx-1].code)),plan.site.id,'peer floor',visible.map(g=>g.name));
      report.copresent++
   }
   state.peer=null
 }
 report.coverage=[];
 for(let grade of [0,1,2]){
    let peak=0,calls=0,bytes=0;
    for(let site of M.sites)for(let q of site.floors){
       if(!q.rooms.length)continue;
       visit(q.dir,site.ctx.at(0,q.h+1.4,4),grade);
       const g=site.ctx.group.children.find(g=>g.visible&&g.name.startsWith(q.code+' · '));
       if(!g){check(false,q.code,'missing grade '+grade);continue}
       let tri=0,n=0,size=0;
       g.traverseVisible(o=>{
         if(!o.isMesh)return;
         const geo=o.geometry;
         tri+=(geo.index?.count||geo.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);n++;
         size+=Object.values(geo.attributes).reduce((s,a)=>s+a.array.byteLength,0)+(geo.index?.array.byteLength||0);
       });
       peak=max(peak,tri);calls=max(calls,n);bytes=max(bytes,size)
    }
    report.coverage.push({grade,peak,calls,bytes})
 }
 for(let pass=0;pass<3;pass++){
   for(let site of M.sites)for(let floor of site.floors){
      const p=floor.dir;visit(p,site.ctx.at(0,floor.h+1.4,4),pass);report.frames++;
   }
   cam.position.set(100,30,0);for(let j=0;j<30;j++)frameStep(pass);
   report.caches.push([M.cached,PearlAtelier104.resident]);check(!M.cached&&!PearlAtelier104.resident,'cache',pass)
 }
 report.distance=+report.distance.toFixed(2);report.stats=M.stats;
 console.log(JSON.stringify({report,failed:failed.slice(0,20),failures:failed.length},null,1));
 if(failed.length)throw Error('failed verification '+failed.length);
 if(!process.env.SAMPLE){
   fs.writeFileSync(path.join(out,'验收.json'),JSON.stringify(report,null,1)+'\n');
   fs.writeFileSync(path.join(out,'河岸导览.json'),JSON.stringify(M.directory(),null,1)+'\n')
 }
}
