(()=>{
 const city=Boroughs10,failed=[];
 let checks=0,contacts=0,entrances=0,rooms=0,shops=0,lifts=0,steps=0,sample=0;
 const f=x=>Math.round(x*1000)/1000,record=(a,name,...note)=>{checks++;if(!a&&failed.length<28)failed.push([name,...note])};
 const user={...P},seat=state.seat,peer=state.peer;
 try{
   clearKeys();state.peer=null;state.started=true;state.seat=0;
   for(let q of city.towns){
     for(let seat of [0,1]){
        state.seat=seat;record(warpTo(q.id,{silent:true}),'出行',q.name,seat);
        seek(.018);discover();record(!blocked(P.x,P.z,P.y),'站立点',q.name,seat);
        record(state.nearest?.label.includes?.('街区导览'),'街区导览',q.name,seat,state.nearest?.label)
     }
     state.seat=0;
     const seen=new Set();
     for(let b of q.buildings){
       let safe=true;
       const checkPoint=(u,v,y,k)=>{
         const p=b.at(u,v,y),h=surfaceAt(p.x,p.z,y);
         const hit=solidAtFoot(p.x,p.z,h,.39,1.889,false);
         const ok=!hit&&abs(h-y)<.23;
         if(!ok){safe=false;contacts++}
         record(ok,k,b.index,b.name,u,v,f(h),f(y),hit?.kind,hit?.x,hit?.z);
         return p
       };
       checkPoint(0,b.dist-.298,b.kerb,'步行街');
       checkPoint(0,b.d+1.41,b.F-.17,'入口外');
       checkPoint(0,8.24,b.F,'入口');
       checkPoint(0,6.398,b.F,'门厅');
       entrances++;
       for(let t of city.salons[b.kind].actions){
         const sc=b.shopPose(t.x,t.z);checkPoint(sc.x,sc.z,b.F,t.key);shops++
       }
       for(let i=0;i<b.level.length;i++){
          const y=b.level[i];
          checkPoint(5.3,-4.63,y,'候梯');
          checkPoint(0,0,y,'走道');rooms++;
          if(i===0)continue;
          if(i===b.n){
             checkPoint(-5.68,.227,y,'观景');
             checkPoint(0,7.211,y,'留影')
          }else{
             checkPoint(-3.537,1.048,y,'展厅');checkPoint(3.96,.46,y,'茶席');
             checkPoint(0,-5.948,y,'寄存')
          }
          const m=b.at(0,0,y-.24),p=b.at(0,8.22,y-1.98);
          record(!Flight10.fit(m.x,m.y,m.z),'楼板有洞',b.index,i);
          record(!Flight10.fit(p.x,p.y,p.z),'外窗有洞',b.index,i)
       }
       if(seen.has(b.kind)&&b!==q.hero)continue;
       seen.add(b.kind);
       // Walk through the door with the same physical step solver as play.
       let p=b.at(0,b.dist+1.18,b.kerb);
       place(p.x,p.z,-b.a,-.08,b.kerb);
       function trace(u,v,tag){
          const target=b.at(u,v);
          const ax=P.x,az=P.z;
          let walk=true,id;
          const n=Math.ceil(hypot(target.x-ax,target.z-az)/.151);
          P.yaw=Math.atan2(target.x-ax,az-target.z);
          for(let j=1;j<=n;j++){
             const x=ax+(target.x-ax)*j/n,z=az+(target.z-az)*j/n;
             if(!traverseGround(x,z)){walk=false;id=solidAtFoot(x,z,P.y)?.kind;break}
             steps++
          }
          record(walk,tag,b.index,b.name,[f(P.x),f(P.y),f(P.z)],id)
       }
       const counter=b.shopPose(-5.53,5.31);
       trace(0,counter.z,'从人行道进入');trace(counter.x,counter.z,'走到柜台');discover();
       record(state.nearest?.label===city.salons[b.kind].actions[0].label,'柜台互动',b.name,state.nearest?.label);
       trace(0,counter.z,'离柜');trace(0,-4.63,'大厅通行');trace(5.3,-4.63,'去电梯');
       if(b===q.hero){
          for(let cf of [b.n,b.n>2?1:0,0]){
            if(abs(P.y-b.level[cf])<.218)continue;
            discover();const at=state.nearest;
            record(at&&String(at.label).includes('电梯'),'电梯入口',b.name,cf,at?.label);
            if(!at||!String(at.label).includes('电梯'))break;
            interact();
            const btn=Array.from(document.querySelectorAll('.outingRows button')).find(o=>o.textContent.trim().startsWith((cf+1)+'F'));
            if(!btn){record(false,'楼层',cf);closeSheet();break}
            btn.click();if(!Lift10.active){record(false,'电梯未启动',b.index);break}
            waitRide10(true);
            record(abs(P.y-b.level[cf])<.09&&!blocked(P.x,P.z,P.y),'抵达',b.index,cf);
            lifts++
          }
       }
       sample++
     }
     record(q.byShop.every((list,k)=>list.length===q.buildings.filter(b=>b.kind===k).length),'保留的街铺索引',q.key);
     record(['fashion','food','play','home','tech','luxury','culture','cafe'].every(k=>q.mall.counts[k]>0),'商场八类店铺',q.key)
   }
 }finally{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();state.seat=seat;state.peer=peer;
   clearKeys();place(user.x,user.z,user.yaw,user.pitch,user.y)
 }
 return JSON.stringify({failed,checks,contacts,entrances,rooms,shops,lifts,steps,sample,counts:city.counts})
})()
