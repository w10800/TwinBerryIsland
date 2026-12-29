(()=>{
 // Walk the original slope and both pedestrian strips after installing the
 // shelters. Project each roof sample back to the actual registered skin.
 const report={walks:0,towns:0,stores:0,paths:0,steps:0,metres:0,benches:0,roofs:0,posts:0,checks:0,failed:[]};
 const home={...P},nav=state.nav,seat=state.seat,peer=state.peer,pose=cam.position.clone(),rot=cam.quaternion.clone();
 const held=['traffic','road','greenway','liner','coastRide','riverRide','passRoad','guests'].map(k=>[k,partial9[k]]);
 const summary=new Set(),types=new Set(),f=x=>Math.round(x*100)/100;
 let site;
 function check(ok,...why){report.checks++;if(!ok&&report.failed.length<24)report.failed.push([site?.id,...why]);return !!ok}
 const at=(d,w=0)=>SlowStreets10.at(site.r,d,w);
 function walk(line,name){
   place(line[0].x,line[0].z,0,-.08,line[0].y);
   report.paths++;
   for(let j=1;j<line.length;j++){
     const a=line[j-1],b=line[j],length=hypot(b.x-a.x,b.z-a.z);
     const samples=Math.ceil(length/.155);
     for(let k=1;k<=samples;k++){
       const t=k/samples,x=a.x+t*(b.x-a.x),z=a.z+t*(b.z-a.z),y=a.y+t*(b.y-a.y);
       report.steps++;
       if(!traverseGround(x,z)||!grounded||abs(P.y-y)>.301){
          const ob=solidAtFoot(x,z,supportAt(x,z,y));
          return check(false,name,f(x),f(z),f(y),f(P.y),ob?.kind||ob)
       }
     }
     report.metres+=length
   }
   return true
 }
 try{
   state.peer=null;state.seat=0;stopMotion();clearKeys();
   for(const [key]of held)partial9[key]=null;
   for(const c of CourtWalk10.rows){
      site=c;
      const {q,s,r,legs,from,to,w}=c;
      check(!s.motor&&!s.traffic&&s.frontage.length>0,'车道或商户缺失');
      summary.add(q);types.add(c.style);report.walks++;
      check(!!warpSite(c.id)&&!!bySpot(c.id)&&q.spines.includes(c),'地图入口');
      check(legs.every(d=>d>=s.roomA&&d<=s.roomB),'路口净距');
      const dr=r.width*.5-2.08;
      for(let v of [0,-dr,dr,-1.61,1.61]){
         const a=s.roomA-2.39,b=s.roomB+2.39,n=Math.ceil((b-a)/.465);
         const path=Array.from({length:n+1},(_,i)=>at(a+i*(b-a)/n,v));
         walk(v<0?path.reverse():path,'贯通 '+f(v))
      }
      for(const d of c.doors){
         report.stores++;
         walk([at(d,-dr),at(d,dr)],'临街门前')
      }
      for(const a of c.poles){
         const b=solidAtFoot(a.x,a.z,a.y+.074);
         check(b?.kind==='post','支柱',f(a.x),f(a.z),b?.kind);report.posts++
      }
      for(const a of c.roofs){
         const h=Skins10.support(a.x,a.z,a.y+.18,.01,-Infinity);
         check(abs(a.y-h)<.02,'篷顶',f(a.x),f(a.z),f(a.y),f(h));report.roofs++
      }
      for(const b of c.places){
         report.benches++;
         const {p,d,look:v,action}=b;
         check(solidAtFoot(p.x,p.z,p.y+.093)?.kind==='seat','廊椅');
         walk([at(d,0),v],'落座');
         check(action.when(),'坐席开放');action.fn();
         check(Trips.active?.kind==='townSeat','坐席会话');
         Trips.tick(.016);Trips.lens(state.time,.016);
         check(cam.position.toArray().every(Number.isFinite)&&hypot(cam.position.x-p.x,cam.position.z-p.z)<.013,'坐席镜头');
         Trips.press('KeyE');check(!Trips.active,'起身')
      }
   }
 }finally{
   for(const [key,value]of held)partial9[key]=value;
   if(Trips.active)Trips.leave(true);clearKeys();state.nav=nav;state.seat=seat;state.peer=peer;
   place(home.x,home.z,home.yaw,home.pitch,home.y);cam.position.copy(pose);cam.quaternion.copy(rot);cam.updateMatrixWorld()
 }
 report.towns=summary.size;report.types=types.size;report.metres=f(report.metres);
 // Re-parcelled arcades are on level one of the new destination.
 for(const m of Galleria10.malls){
    for(const a of m.walks){
       const c=a.c,axis=c.h?1:0;
       check(bySpot(a.id)&&warpSite(a.id)&&warpSite(a.id,1)&&c.stores.length>=2,'步行街入口',a.id);
       const start={x:a.x,y:m.G,z:a.z},end={x:axis?c.r-2:c.x,y:m.G,z:axis?c.z:c.b-2};
       const prev=partial9.traffic;partial9.traffic=null;
       try{walk([start,end,start],'穿过商场首层')}finally{partial9.traffic=prev}
       summary.add(m.q);report.walks++
    }
 }
 report.towns=summary.size;
 check(report.towns===28&&report.types===6&&report.walks===56&&report.benches===CourtWalk10.rows.reduce((a,b)=>a+b.places.length,0),'覆盖');
 return report
})()
