(()=>{
 // Supplemental to bay10.js. Run while simulation is stopped and the player is idle.
 const M=MoonBay10,failed=[],seen=new Set(),slides=[],routes=[],rides=[],dive=M.dive;
 const before={p:{...P},seat:state.seat,peer:state.peer,time:state.time,audio:sound.enabled,started:state.started,joined:state.joined,
   pose:cam.position.clone(),orientation:cam.quaternion.clone(),fov:cam.fov,nav:state.nav};
 let cases=0;
 const fmt=n=>+n.toFixed(3),here=()=>[P.x,P.y,P.z].map(fmt);
 const check=(ok,tag,...why)=>{
   cases++;
   if(!ok&&!seen.has(tag)&&failed.length<26){seen.add(tag);failed.push([tag,...why])}
 };
 function drain(){if(Trips.active)Trips.leave(true);state.ride=null;clearKeys();stopMotion()}
 const badLens=(v,r=.083)=>{
   const {x,y,z}=v;
   if(Skins10.overlaps(x,z,y-r,y+r,r))return 'fabric';
   const solid=(walls.get(locKey(x,z))||blank).find(q=>q.kind!=='slide'&&q.bottom<y+r&&q.top>y-r&&hit(q,x,z,r));
   return solid?[solid.kind,fmt(solid.x),fmt(solid.z)]:null
 };
 function go(x,z,t,dt=1/60,sprint=false,h=null){
   const d=hypot(P.x-x,P.z-z);
   P.yaw=bearing(x,z);keys.add('KeyW');if(sprint)keys.add('ShiftLeft');
   let stuck=0,ok=true;
   for(let i=0;i<(d/4.81+.7)/dt;i++){
     const a=P.x,b=P.z;
     // Do not sprint past a waypoint by a whole 35 Hz frame.
     seek(min(dt,hypot(P.x-x,P.z-z)/(sprint?pace.sprint:pace.walk)));
     if(hypot(P.x-x,P.z-z)<.095)break;
     if(hypot(P.x-a,P.z-b)<.0005)stuck++;else stuck=0;
     if(stuck>6)break
   }
   clearKeys();stopMotion();
   const gap=hypot(P.x-x,P.z-z);
   ok=gap<=.186&&(h===null||abs(P.y-h)<.199)&&!blocked(P.x,P.z,P.y);
   const u=P.x+.105*sin(P.yaw),v=P.z-.105*cos(P.yaw),w=solidAtFoot(u,v,supportAt(u,v,P.y));
   check(ok,t,[x,z,h],here(),[w?.kind,w?.x,w?.z,w?.top],fmt(gap));
   return ok
 }
 const climb=[[-28.913,67.811,8.394],[-28.913,65.701,8.394],[-26.586,65.701,8.394],[-18.372,65.701,13.014],
   [-18.372,63.491,13.014],[-26.934,63.491,17.634],[-31.344,63.491,17.634],[-31.344,59.244,17.634],[-33.596,59.244,17.634]];
 const turn=[[-9.6,54.2,.543],[...dive.floatStart,.48],[...dive.floatEnd,.56],[-3.812,dive.z,.56],[.862,dive.z,dive.height],[2.984,dive.z,dive.height]];
 function traverse(way,name){
   let steps=0;
   for(const path of [way,way.slice().reverse()])for(const [dt,sprint] of [[1/105,false],[1/60,false],[1/60,true],[1/35,false]]){
     const [x,z,h]=path[0];place(x,z,0,0,h);
     for(let i=1;i<path.length;i++){
       const [u,v,y]=path[i];
       if(!go(u,v,name+' '+(path===way?'out':'back')+' '+i,dt,sprint,y))break;
       steps++
     }
   }
   routes.push({name,steps,expected:(way.length-1)*8})
 }
 function analyse(q,index){
   let west=100,east=-100,water=100,minGap=100,north=100,south=-100;
   const sites=[[17,54,10,7,-18,'瑜伽浮台'],[-71,111.5,64,75,0,'酒店'],[11.12,51.62,2.4,5.5,11,'透明艇甲'],
     [11.36,37.33,2.4,5.5,-76,'透明艇乙'],[26.35,76.13,17.2,19,0,'茶吧'],[-90,21,52,20,75,'草莓岬主宅']];
   let prev=null,grade=0;
   for(let j=0;j<=1000;j++){
     const {p,edge}=q.section(j/1000);
     if(prev)grade=max(grade,p.y-prev.y);
     prev=p;
     for(let side of [-1,0,1]){
       const [x,y,z]=edge(side*PI/2,.194);
       west=min(west,x);east=max(east,x);north=min(north,z);south=max(south,z);
       water=min(water,coast(x,z));
       for(const [u,v,w,d,a,label] of sites){
         const c=cos(a*rad),s=sin(a*rad),dx=x-u,dz=z-v;
         const gap=hypot(max(0,abs(dx*c-dz*s)-w/2),max(0,abs(dx*s+dz*c)-d/2));
         minGap=min(minGap,gap);
         check(gap>.64,label+' clearance',index,j,fmt(gap))
       }
     }
   }
   const drop=q.head.p.y-q.last.p.y,total=q.duration+1.674;
   const glass=q.windows.reduce((n,[a,b])=>n+(b-a)*q.length,0);
   check(water>1.35&&west>=-42.5&&east<15,'海界 '+index,[west,east,water]);
   check(grade<.000001,'保持下坡 '+index,grade);
   check(index?q.length>38.825*2&&drop>=16.8&&q.duration>9.1&&total<11.95&&glass>=30:q.length>21&&total<7.49,'路线 '+index,drop,total,glass);
   const t=q.landing;
   let margin=Infinity;
   for(const b of M.bridges)for(let i=0;i<=120;i++){
     const [x,y,z]=b.point(i/120);
     margin=min(margin,hypot(t.x-x,t.z-z)-b.width/2)
   }
   check(margin>1.07,'落水远离引桥 '+index,margin);
   check(surfaceAt(t.x,t.z,t.y)<-.48&&abs(surfaceAt(t.x,t.z,t.y)-t.y)<.012&&!solidAtFoot(t.x,t.z,t.y),'落水 '+index,t);
   slides.push({length:fmt(q.length),drop:fmt(drop),duration:fmt(q.duration),total:fmt(total),glass:fmt(glass),
     bounds:[west,east,north,south].map(fmt),shore:fmt(water),siteGap:fmt(minGap),bridgeGap:fmt(margin),landing:[t.x,t.y,t.z].map(fmt)})
 }
 function trial(id,point=null){
   drain();
   if(point)place(point[0],point[1],-PI/2,-.19,point[2]);
   else check(warpTo(id),id+' warp',state.seat);
   discover();
   const a=state.nearest,caption=typeof a?.label==='function'?a.label():a?.label;
   const expected=id==='bayRun'?'环湾':id==='bayDive'?'飞鱼':'入海';
   check(caption?.includes(expected),id+' action',here(),state.seat,caption);
   if(!caption?.includes(expected))return;
   a.fn();
   const dt=1/60,session=Trips.active,regular=state.ride;
   check(id==='bayRun'?session?.kind==='bayChute':!!regular,id+' start',here());
   let f=0,speed=0,altitude=0,nearest=1000;
   while((Trips.active||state.ride)&&f<720){
     const pos=new V(P.x,P.y,P.z);
     if(Trips.active){
       for(let [v,pan,tilt] of [[false,0,0],[true,0,0],[true,-.53,-.64],[true,.53,.598]]){
         session.external=v;session.pan=pan;session.tilt=tilt;
         session.lens();
         const eye=cam.position,what=badLens(eye);
         check(!what,id+' eye '+pan,f,here(),eye.toArray().map(fmt),what);
         check(eye.x>=-42.5&&eye.y>.139&&eye.toArray().every(Number.isFinite),id+' camera bounds',f,eye.toArray().map(fmt));
         if(v){
           const origin=pos.clone();origin.y+=1.077;
           const dist=eye.distanceTo(origin);nearest=min(nearest,dist);
           for(let k=.6;k<dist;k+=.28){
             const p=origin.clone().lerp(eye,k/dist),hit=badLens(p,.038);
             check(!hit,'sight '+pan,f,p.toArray().map(fmt),hit)
           }
         }
       }
       Trips.tick(dt)
     }else{
       const r=state.ride;r.t=min(r.seconds,r.t+dt);r.step(r.t/r.seconds,P);
       const v=new V(P.x,P.y+1.63,P.z),hit=badLens(v);
       check(!hit,id+' eye',f,here(),hit);
       if(r.t>=r.seconds){state.ride=null;r.done?.();stopMotion()}
     }
     f++;state.time+=dt;
     if(Trips.active||state.ride)speed=max(speed,Math.hypot(pos.x-P.x,pos.y-P.y,pos.z-P.z)/dt);
     altitude=max(altitude,P.y)
   }
   check(!Trips.active&&!state.ride&&!blocked(P.x,P.z,P.y)&&state.swim,id+' completion',here(),f,state.swim);
   check(speed<24,id+' motion',speed);
   if(id==='bayDive'){
     check(altitude>3.465&&hypot(P.x-dive.landing[0],P.z-dive.z)<.26,'圈心',here(),altitude);
     for(let [x,z,y] of [[4.386,58.772,null],[3.364,58.772,null],[1.004,58.772,.56],[-3.754,58.772,.56],[-3.754,dive.z,.56]]){
       if(!go(x,z,'swim '+x,dt,false,y))break
     }
   }
   rides.push({id,seat:state.seat,express:!!point,seconds:fmt(f*dt),speed:fmt(speed),altitude:fmt(altitude),camMin:nearest<100?fmt(nearest):null})
 }
 try{
   state.started=true;state.joined=false;state.peer=null;sound.enabled=false;drain();
   M.channels.forEach(analyse);
   traverse(climb,'stairs');traverse(turn,'branch');
   for(const seat of [0,1]){
     state.seat=seat;for(let id of ['tower','bayRun','bayDive'])trial(id)
   }
   trial('bayRun',[-33.596,59.244,8.394]);
 }finally{
   drain();const p=before.p;place(p.x,p.z,p.yaw,p.pitch,p.y);
   Object.assign(state,{seat:before.seat,peer:before.peer,joined:before.joined,time:before.time,started:before.started,nav:before.nav});
   sound.enabled=before.audio;cam.position.copy(before.pose);cam.quaternion.copy(before.orientation);
   cam.fov=before.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return JSON.stringify({cases,failed,slides,routes,rides})
})()
