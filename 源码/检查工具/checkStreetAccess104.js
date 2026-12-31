(()=>{
 // Additive checks in the game closure. Never change the player, walls,
 // schedule, camera, or the original GalleriaApron test.
 const S=StreetShelters104,A=partial9.streetOrder104,failed=[];
 const report={canopies:S.sites.length,seats:0,signOnly:S.failed,shifts:[],gates:0,doors:0,
    walks:0,scooters:0,views:0,headings:0,curbs:0,failed};
 const check=(ok,...e)=>{if(!ok)failed.push(e);return ok};
 for(const a of Liner100.stops){
    const p=A.byId.get('liner/'+a.index),b=a.at(Boulevard10.section.stop,Boulevard10.section.walk);
    check(p?.x===b.x&&p.z===b.z&&p.name===a.q.name&&p.code===a.line.code,'stop',a.index);
    report.curbs++
 }
 for(const s of S.sites){
    report.seats+=s.chairs.length;
    if(s.d!==Boulevard10.section.stop)report.shifts.push([s.a.index,s.a.q.key,s.d,s.w,s.p.x,s.p.z]);
    for(const r of S.reservations(s.a))
       check(s.d+s.w/2<=r.lo||s.d-s.w/2>=r.hi,'reserved',s.a.index,r.kind,s.d,r.lo,r.hi)
 }
 for(const m of Galleria10.malls){
    const sites=S.sites.filter(s=>s.a.q===m.q);
    for(const site of m.forecourt.sites)for(const a of site.paths){
       report.doors++;
       const sample=(from,to,kind)=>{
          const n=Math.ceil(Math.hypot(from.x-to.x,from.z-to.z)/.134);
          const yaw=Math.atan2(to.x-from.x,from.z-to.z),scooter=kind==='scooter',view=kind==='view';
          for(let i=0;i<=n;i++){
             const t=i/n,x=from.x+t*(to.x-from.x),z=from.z+t*(to.z-from.z),y=from.y+t*(to.y-from.y);
             for(const s of sites)for(const b of s.boxes){
                if(b.top<y+.02||b.bottom>y+(view?3.21:scooter?1.99:1.822))continue;
                let blocked=hit(b,x,z,view?.624:scooter?.378:.266);
                if(scooter)for(const f of [-.38,.515])blocked||=b.bottom<y+1.22&&hit(b,x+Math.sin(yaw)*f,z-Math.cos(yaw)*f,.166);
                if(blocked)return check(false,kind,m.q.key,s.a.index,b.kind,x,z)
             }
          }
          return true
       };
       if(sample(a.street,a.gatepoint,'walk')&&sample(a.gatepoint,a.street,'walk'))report.walks++;
       if(a.gate){
          report.gates++;
          for(const k of [0,-2.211,2.211])
             if(sample({...a.street,x:a.street.x+k},{...a.gatepoint,x:a.gatepoint.x+k,z:a.gatepoint.z+1.8},'scooter'))report.scooters++
       }
       const half=a.gate?8:site.c.garden?2.359:3.136;
       for(const f of [-1,-.5,0,.5,1]){
          const off=p=>({...p,x:p.x+(a.e.h?f*half:0),z:p.z+(a.e.h?0:f*half)});
          if(sample(off(a.street),off(a.gatepoint),'view'))report.views++
       }
    }
 }
 for(const p of A.points)if(check(Number.isFinite(p.yaw),'missing yaw',p.id))report.headings++;
 const facing=(p,x,z)=>check((x-p.x)*Math.sin(p.yaw)-(z-p.z)*Math.cos(p.yaw)>.01,'facing',p.id);
 for(const b of GalleriaPassage10.sites)for(const [i,c] of b.ends.entries()){
    const p=A.byId.get(b.m.id+'/B1/'+i);
    facing(p,c.shaft.x,c.shaft.z);check(p.x===c.lift.x&&p.z===c.lift.z,'lift point',p.id)
 }
 for(const b of Footbridge10.bridges)for(const [i,u] of b.access104.entries())
    facing(A.byId.get(b.id+'/'+i),b.x,u.z);
 for(const q of Boroughs10.towns)for(const [i,s] of q.slow10.segments.entries())
   for(const [j,d] of s.zebras.entries()){
      const p=SlowStreets10.at(s.road,d,0);
      facing(A.byId.get(q.key+'/walk/'+i+'/'+j),p.x,p.z)
   }
 check(report.curbs===62&&report.gates===28&&report.scooters===84&&report.walks===report.doors&&report.views===report.doors*5,'coverage');
 return report
})()
