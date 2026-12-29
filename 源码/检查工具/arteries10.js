(()=>{
 const a=Arteries10,districts=Boroughs10;
 const centres=Array.from({length:6},(_,i)=>1+3.25*(i+.5));
 const offsets=[0,...[-1,1].flatMap(k=>[...centres,22.15].map(x=>k*x))];
 const probes=offsets.concat([-23.99,-20.499,20.499,23.99]);
 const lines=a.routes,failed=[],round=v=>+v.toFixed(3),map=data.districts.towns,visited=new Set([map[0][0]]);
 let checks=0,distance=0,travel=0,steep=0,roadGap=1e6,spare=1e6,coverage=0;
 const check=(ok,tag,desc)=>{checks++;if(!ok&&failed.length<18)failed.push([tag,desc])};
 for(let i=0;i<28;i++)for(let r of lines)if(visited.has(r.a)||visited.has(r.b)){visited.add(r.a);visited.add(r.b)}
 check(visited.size===map.length,'拓扑',visited.size);check(!a.portMap.step.W&&!a.portMap.woods.S,'接驳口');
 const near=(p,q,r)=>hypot(p[0]-q[0],p[1]-q[1])<r;
 function walk(r,k,dir,mode){
   const dx=.311,n=Math.ceil(r.length/dx),point=i=>r.at((dir<0?1-i/n:i/n)*r.length,k);
   const start=point(0);place(start.x,start.z,start.yaw,0,start.y);state.travel=mode;grounded=true;fall=0;
   for(let i=1;i<=n;i++){
      const p=point(i);
      P.yaw=p.yaw+(dir<0?PI:0);
      if(!traverseGround(p.x,p.z)||abs(P.y-p.y)>.256||hypot(P.x-p.x,P.z-p.z)>.01){
        let obj=solidAtFoot(p.x,p.z,supportAt(p.x,p.z,P.y),.379,1.988,false);
        check(false,'通行',[r.id,k,dir,mode,i,round(p.x),round(p.z),round(p.y),round(P.y),obj?.kind,obj?.x,obj?.z]);return
      }
      checks++
   }
   travel++;distance+=r.length;state.travel=''
 }
 const towns=Object.fromEntries(map.map(row=>[row[0],row]));
 let joins=0,arcSteps=0,arcRuns=0;const blocked=new Set();
 // Only park movers. Every raised traffic island and kerb remains solid.
 const moving=partial9.traffic,coaches=partial9.liner;
 partial9.traffic=null;partial9.liner=null;
 try{
 // Preserve the exact gate and the old median trace up to the last
 // opening. Also check an actual, uninterrupted right-hand traffic lane
 // all the way through the rotary and out past the opposite stop line.
 function rotaryEntry(q,road,pt,reverse){
   const h=road.orientation,axis=h?q.x:q.z,gate=h?pt[0]:pt[1];
   const arm=Math.sign(gate-axis),dir=reverse?-arm:arm;
   const side=h?dir:-dir,exit=axis-arm*32;
   const start=reverse?gate:exit,end=reverse?exit:gate;
   const info=road.rotary40;
   if(!blocked.has(q.key)){
      const hit=solidAtFoot(q.x,q.z,q.G+.105,.378,1.99,false);
      check(hit?.kind==='island','岛心实体',[q.key,hit?.kind]);
      // A through shortcut must meet the kerb, not pass through it.
      const r=info.radius;
      place(q.x-r-1.61,q.z,PI*.5,0,q.G);
      state.travel='scooter';grounded=true;fall=0;
      let denied=false;
      for(let j=1;j<=Math.ceil((r+1.61)/.125);j++){
         const x=q.x-r-1.61+j*.125;
         if(!traverseGround(x,q.z)||hypot(P.x-x,P.z-q.z)>.01){denied=true;break}
      }
      check(denied&&P.x<=q.x-r+.067,'不可直穿',[q.key,P.x-q.x,r]);
      state.travel='';blocked.add(q.key)
   }
   for(const median of [true,false]){
      const position=u=>{
         // Reach the old end point exactly. On the median probe, join
         // lane one before the crossing. The lane-two pass is unbroken.
         if(median&&u===gate)return {x:pt[0],z:pt[1],y:pt[2]};
         const factor=median?R8.smooth(28.03,20.71,(u-axis)*arm):1;
         return SlowStreets10.at(road,u,side*centres[median?0:1]*factor)
      };
      const p=position(start),n=Math.ceil(abs(end-start)/.159);
      place(p.x,p.z,h?dir*PI/2:dir<0?0:PI,0,p.y);
      state.travel='scooter';grounded=true;fall=0;
      let nearest=Infinity;
      for(let j=1;j<=n;j++){
         const u=j===n?end:start+(end-start)*j/n,target=position(u);
         const {x,z}=target;
         P.yaw=Math.atan2(x-P.x,P.z-z);
         if(!traverseGround(x,z)||!grounded||abs(P.y-q.G)>.153||hypot(P.x-x,P.z-z)>.01){
            const o=solidAtFoot(x,z,q.G,.378,1.99,false);
            check(false,'环岛接线',[q.key,reverse,median,j,round(x),round(z),o?.kind,o?.x,o?.z]);
            state.travel='';return false
         }
         if(abs(u-axis)<.16)check(side*((h?P.z:P.x)-road.cross)>info.radius+.95,
            '行驶侧',[q.key,h,dir,u]);
         nearest=min(nearest,hypot(P.x-q.x,P.z-q.z));
         checks++;arcSteps++
      }
      check(nearest>info.radius+.95&&nearest<info.radius+6,'绕行净距',[q.key,median,nearest,info.radius]);
      state.travel='';arcRuns++
   }
   return true
 }
 function enter(id,pt,reverse){
   const t=districts.towns.find(q=>q.key===id),z=[t.x,t.z,t.G],s=reverse?pt:z,d=reverse?z:pt;
   const paired=t.circles10?.find(c=>c.wells.length===2);
   const horizontal=abs(d[0]-s[0])>abs(d[1]-s[1]);
   const axis=t.streets.find(r=>!r.j&&r.orientation===horizontal);
   if(axis?.rotary40){
      if(rotaryEntry(t,axis,pt,reverse))joins++;
      return
   }
   const main=paired&&(horizontal?paired.n.h:paired.n.v);
   const dir=Math.sign(horizontal?d[0]-s[0]:d[1]-s[1]);
   const n=Math.ceil(hypot(d[0]-s[0],d[1]-s[1])/(paired?.164:.41));
   place(s[0],s[1],Math.atan2(d[0]-s[0],s[1]-d[1]),0,s[2]);
   state.travel='scooter';grounded=true;fall=0;
   for(let j=1;j<=n;j++){
      let u=s[0]+(d[0]-s[0])*j/n,v=s[1]+(d[1]-s[1])*j/n;
      if(main){
         const p=Circles10.through(t,main,horizontal?u:v,dir);
         if(p){
            // Join the actual centre from the opening between the two
            // islands. Neither endpoint is offset or teleported.
            const f=R8.smooth(0,2.73,hypot(u-t.x,v-t.z));
            u+=(p.x-u)*f;v+=(p.z-v)*f
         }
         P.yaw=Math.atan2(u-P.x,P.z-v)
      }
      if(!traverseGround(u,v)||abs(P.y-t.G)>.153){
        const h=solidAtFoot(u,v,t.G,.378,1.99);check(false,'城区接线',[id,reverse,j,round(u),round(v),h?.kind,h?.x,h?.z]);return
      }
      checks++
   }
   state.travel='';joins++
 }
 for(let r of lines){
    const {length,points:p}=r;
    check(r.width===48&&r.lanes===12&&r.median===2&&r.laneWidth===3.25,'断面',r.id);
    check(r.row.some(v=>v.swale)&&a.lamps.some(p=>p.line===r.id),'绿化与照明',r.id);
    for(let [id,port,pt] of [[r.a,r.portA,p[0]],[r.b,r.portB,p.at(-1)]]){
       let [,name,x,z,w,d,t,y]=towns[id];
       enter(id,pt,false);enter(id,pt,true);
       check(hypot(pt[0]-x-w*.79*((port==='E')-(port==='W')),pt[1]-z-d*.79*((port==='S')-(port==='N')),pt[2]-y-1.734)<.012,'端点',[name,port,pt])
    }
    for(let j=1;j<p.length;j++){
       let q=p[j],b=p[j-1],d=hypot(q[0]-b[0],q[1]-b[1]);
       steep=max(steep,abs(q[2]-b[2])/d);
       for(let n of [0,.3,.62,.91]){
         let at=r.stations[j-1]+n*d;
         for(let k of probes){
           let v=r.at(at,k),y=a.surface(v.x,v.z,v.y);
           let delta=y-groundY(v.x,v.z);
           if(y!==null)roadGap=min(roadGap,delta);
           let distance=a.distance(v.x,v.z);
           const occ=abs(v.x)<1600&&v.z>=-1670&&v.z<=350||v.x>=1770&&v.x<=4930&&v.z>=-580&&v.z<=185;
           check(y!==null&&abs(y-v.y)<.252&&delta>-.011&&distance<.47&&!occ&&inLagoon(v.x,v.z),'路面',[r.id,j,n,k,round(v.x),round(v.z),round(v.y),y&&round(y),round(delta)]);
         }
       }
       for(let [id,name,x,z,w,d] of map){
          if(id===r.a||id===r.b)continue;
          const radius=hypot((q[0]-x)/w,(q[1]-z)/d)-(a.half+.6)/min(w,d);
          spare=min(spare,radius);
       }
    }
    for(let dir of [1,-1])for(let k of offsets)walk(r,k,dir,k&&abs(k)<a.curb?'scooter':'')
 }
 const rotaryEnds=lines.reduce((n,r)=>n+[r.a,r.b].filter(id=>
    districts.towns.find(t=>t.key===id)?.avenue?.centre40?.radius>0).length,0);
 check(joins===lines.length*4&&blocked.size===27&&arcRuns===rotaryEnds*4,
    '环岛覆盖',[joins,arcRuns,rotaryEnds,blocked.size]);
 const ferry=Ferry10.route(11);let at,dist=1e3,water=1e3,gap=1e3,contact=0;
 for(let d=0;d<=ferry.length;d+=.381){
   let p=ferry.at(d);
   if(abs(p.z+2145)>41)continue;
   for(let k of [-15,-7.5,0,7.5,15]){
     const x=p.x+k,z=p.z;
     if(a.distance(x,z)>0)continue;
     const h=a.surface(x,z,200); if(h==null)continue;
     contact++;
     if(k===0&&abs(a.distance(x,z)+a.half)<dist){at=[x,z,h].map(round);dist=abs(a.distance(x,z)+a.half)}
     water=min(water,h-1.031);
     const o=solidAtFoot(x,z,0,.45,7.031,false);
     check(!o,'艇线净空',[x,z,o?.kind]);
     for(let [u,v] of a.columns)gap=min(gap,hypot(x-u,z-v));
   }
 }
 check(contact>10&&water>7&&gap>15,'航线间距',[contact,water,gap]);
 let bytes=0,triangles=0,draws=0;
 a.root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;draws++;
   triangles+=Math.round((g.index?.count||g.attributes.position.count)/3);
   bytes+=Object.values(g.attributes).reduce((m,q)=>m+q.array.byteLength,0)+(g.index?.array.byteLength||0);
   check(Object.values(g.attributes).every(q=>q.array.every(Number.isFinite))&&(!g.index||g.index.array.every(i=>i<g.attributes.position.count)),'模型',o.name)
 });
 const res={failed,checks,travel,joins,arcRuns,arcSteps,blocked:blocked.size,distance:round(distance),length:round(lines.reduce((m,r)=>m+r.length,0)),roads:lines.length,connected:visited.size,maxGrade:round(steep*100),cutCells:a.cutCells,minGap:round(roadGap),otherTown:round(spare),ferry:{at,clearance:round(water),nearestPier:round(gap),checks:contact},bytes,triangles,draws,ports:a.portMap};
 clearKeys();place(1.523,-23.619,PI,0,1.622);
 return JSON.stringify(res)
 }finally{partial9.traffic=moving;partial9.liner=coaches}
})()
