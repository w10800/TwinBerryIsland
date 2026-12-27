(()=>{
 const failed=[],districts=[],old={...P},oldPeer=state.peer,oldSeat=state.seat,oldTime=state.time;
 const held=['traffic','road','liner','greenway','passRoad','guests'].map(k=>[k,partial9[k]]);
 const fmt=x=>+x.toFixed(3);let checks=0,steps=0,plazas=0,thresholds=0,bays=0,shopEntries=0;
 const test=(v,...note)=>{checks++;if(!v&&failed.length<24)failed.push(note)};
 function walk(a,b,name,scooter=false){
    let d=hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.118);
    place(a.x,a.z,Math.atan2(b.x-a.x,a.z-b.z),0,a.y);
    state.travel=scooter?'scooter':'';
    for(let j=1;j<=n;j++){
       const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
       const y=a.y+(b.y-a.y)*j/n;
       steps++;
       if(!traverseGround(x,z)||!grounded||abs(P.y-y)>.159){
          const o=solidAtFoot(x,z,supportAt(x,z,P.y),.28,1.85,false);
          test(false,name,scooter,fmt(x),fmt(z),fmt(P.y),fmt(y),o?.kind||o);
          return
       }
    }
    test(true,name)
 }
 try{
   state.peer=null;for(let [k] of held)partial9[k]=null;
   for(let q of Boroughs10.towns){
      if(!Dogleg10.enabled(q)){test(!q.dogleg10,'wrong town',q.key);continue}
      const {x,z,G,slow10:a,dogleg10:p}=q;
      const node=a.nodes.find(n=>!n.h.j&&!n.v.j),motor=node.edges.filter(s=>s.motor).length;
      test(motor===2||motor===3,'centre',q.key,motor);
      test(node.edges.length===4&&p.plazas.length===4-motor,'physical arms',q.key);
      const origin={x:x+8.11,y:G,z:z+7.911};
      const pt=(dx,dz)=>({x:x+dx,y:G,z:z+dz});
      const berths=[];
      for(let side of a.routes.ports){
         const [dx,dz]={E:[1,0],W:[-1,0],N:[0,-1],S:[0,1]}[side];
         const b=pt(24*dx-7.15*dz,24*dz+7.15*dx);
         const c=pt(6.938*(dx-dz),6.938*(dx+dz));
         const first=pt(6.938,6.938),turn=pt(c.x-x,6.938);
         walk(origin,first,'guide '+q.key);walk(first,turn,'turn '+q.key);walk(turn,c,'corner '+q.key);walk(c,b,'bay '+q.key+' '+side);
         berths.push(side);bays++
      }
      for(let seat of [0,1]){
         state.seat=seat;const u=warpSite(q.id);
         test(u&&!solidAtFoot(u.x,u.z,u.y,.31,1.81,false),'guide landing',q.key,seat)
      }
      for(let s of p.plazas){
         const r=s.road,H=r.orientation;
         const at=(d,v)=>SlowStreets10.at(r,d,v);
         test(!s.motor&&!s.traffic&&!s.bus&&!s.service.length&&!s.driveWidth,'active lane',q.key,s.mall10);
         for(let v of [-7.31,0,7.31]){
            const A=at(s.a-.48,v),B=at(s.b+.48,v);
            // The fixed wayfinding board stands along the east side of
            // the south walk. Follow the existing Liner100 inside corner.
            const path=s.mall10==='S'&&v>7?[at(s.a-1,6.358),at(s.a+1.68,6.358),at(s.a+2.91,v),B]:[A,B];
            for(let j=1;j<path.length;j++){
               walk(path[j-1],path[j],q.key+' plaza '+s.mall10+' '+v);
               walk(path[j],path[j-1],q.key+' reverse '+s.mall10+' '+v,true)
            }
         }
         const mid=H?x+Math.sign((s.a+s.b)/2-x)*q.sx/2:z+Math.sign((s.a+s.b)/2-z)*q.sz/2;
         for(const k of [-2.94,0,2.94])walk(at(mid+k,-8.361),at(mid+k,8.361),q.key+' door crossing');
         for(const d of [s.a+3.55,s.b-3.55]){
            for(let v of [-3.03,3.03]){
               const u=at(d,v),o=solidAtFoot(u.x,u.z,u.y,.1,1.8,false);
               test(o?.kind==='post','missing bollard',q.key,s.mall10,v);thresholds++
            }
         }
         for(let b of s.frontage){
            const d=H?b.x:b.z;walk(at(d,-8.45),at(d,8.45),'shop access '+q.key);shopEntries++
         }
         plazas++
      }
      const live=p.legs.filter(s=>s.traffic).length;
      test(p.legs.every(s=>s.motor&&s.driveWidth>8)&&live>0,'bypass',q.key,live);
      districts.push({key:q.key,motor,walk:p.plazas.map(s=>s.mall10),ports:berths,legs:p.legs.length,live})
   }
   test(districts.length===9,'districts');
 }finally{
   for(let [k,v] of held)partial9[k]=v;
   state.peer=oldPeer;state.seat=oldSeat;state.time=oldTime;place(old.x,old.z,old.yaw,old.pitch,old.y)
 }
 return {districts,plazas,checks,steps,bays,thresholds,shopEntries,failed}
})()
