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
      test(motor===4,'centre',q.key,motor);
      test(node.edges.length===4&&p.plazas.length>=1&&p.plazas.length<=2,'physical arms',q.key);
      const origin={x:x+22.4,y:G,z:z+22.4};
      const pt=(dx,dz)=>({x:x+dx,y:G,z:z+dz});
      const berths=[];
      for(let side of a.routes.ports){
         const [dx,dz]={E:[1,0],W:[-1,0],N:[0,-1],S:[0,1]}[side];
         const b=pt(50*dx-22.15*dz,50*dz+22.15*dx);
         const c=pt(22.15*(dx-dz),22.15*(dx+dz));
         const first=pt(22.15,22.15),turn=pt(c.x-x,22.15);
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
         test(s.motor&&s.broad&&s.strips===12&&s.driveWidth===41,'active lane',q.key,s.a);
         for(const dir of [-1,1])for(const lane of [...Boulevard10.lanes,22.15]){
            const A=at(s.a+.12,dir*lane),B=at(s.b-.12,dir*lane);
            walk(A,B,q.key+' arterial '+dir+' '+lane,lane<21);
            walk(B,A,q.key+' reverse '+dir+' '+lane,lane<21)
         }
         const d=s.zebras.find(v=>abs(v-(H?x:z))<23.02);
         test(Number.isFinite(d),'hub zebra',q.key,r.orientation);
         if(Number.isFinite(d))for(const v of [-.68,0,.68]){
            walk(at(d+v,-22.15),at(d+v,22.15),q.key+' crosswalk');
            thresholds++
         }
         for(let b of s.frontage){
            const u=H?b.x:b.z;
            const e=(H?b.z-r.cross:b.x-r.cross)>0?1:-1;
            walk(at(u,e*22.15),b.entry,'shop access '+q.key);shopEntries++
         }
         plazas++
      }
      const live=p.legs.filter(s=>s.traffic).length;
      test(p.legs.every(s=>s.motor&&s.driveWidth>8)&&live>0,'bypass',q.key,live);
      districts.push({key:q.key,motor,trunk:p.plazas.map(s=>[s.road.orientation,s.a,s.b]),ports:berths,legs:p.legs.length,live})
   }
   test(districts.length===9,'districts');
 }finally{
   for(let [k,v] of held)partial9[k]=v;
   state.peer=oldPeer;state.seat=oldSeat;state.time=oldTime;place(old.x,old.z,old.yaw,old.pitch,old.y)
 }
 return {districts,plazas,checks,steps,bays,thresholds,shopEntries,failed}
})()
