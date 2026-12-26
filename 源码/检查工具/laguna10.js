(()=>{
 const H=Retreat10,{x:X,z:Z}=H.origin;
 const errors=[],passes=[],actions=[],floors=[];
 introDone();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();state.peer=null;sound.enabled=false;clearKeys();
 function check(ok,key,d=null){if(!ok)errors.push([key,d,[P.x,P.y,P.z]])}
 for(const b of [14,1,2,3,4,5,6,7,8,9,10,11,12,13,1]){
  if(!floors.length){const p=H.landing(2);place(p.x,p.z,0,0,p.y)}
  discover();interact();
  const btn=$('choice'+(b-1)),start=P.y;
  check(btn,'lift menu',b);if(!btn)break;
  btn.click();check(Lift10.active&&Lift10.state?.to===b&&P.y===start,'board lift',b);
  let elapsed=0,phases=new Set();
  while(Lift10.active&&elapsed++<888){
   state.time+=.04;Trips.tick(.04);if(elapsed%10===0)Trips.cast(state.time,.04);if(Lift10.active)phases.add(Lift10.state.phase)
  }
  check(!Lift10.active&&!solidAtFoot(P.x,P.z,P.y)&&abs(P.y-H.levels[b-1])<.02&&elapsed>210,'lift arrival',[b,elapsed]);
  floors.push([b,elapsed,phases.size]);
  if(state.modal)closeSheet()
 }
 const old=Object.getOwnPropertyDescriptor(Citizen,'profile'),p=Citizen.profile;let key=null;
 Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...p,hotel:key})});
 try{
  for(const a of H.actions){
   const r=H.roomHere(a.x,a.y,a.z);key=r?{id:r.id,room:r.room,until:Citizen.now()+900}:null;
   let ok=false;
   for(let j=0;j<7&&!ok;j++)for(let k=0;k<(j?13:1)&&!ok;k++){
    const x=a.x+j/7*a.range*cos(k*2.4),z=a.z+j/7*a.range*sin(k*2.4),y=surfaceAt(x,z,a.y);
    if(abs(y-a.y)>.216||solidAtFoot(x,z,y))continue;
    place(x,z,0,0,y);discover();ok=state.nearest===a
   }
   check(ok,'E',[a.label,a.x,a.y,a.z]);if(ok)actions.push(a.x)
  }
  for(const r of H.rooms){
   key={id:r.id,room:r.room,until:Citizen.now()+900};
   Resort9.enterHotel(r.id,r.n);
   for(const choice of [1,2,2,1]){
    discover();interact();let b=$('choice'+choice);
    check(!!b,'controls',r.code);if(!b)break;b.click();
    for(let j=0;j<35;j++)H.doors(state.time,.035);
    check(r.lighting.visible===r.lit&&r.curtains.every(c=>c.scale.x>(r.closed?.966:.11)&&c.scale.x<(r.closed?1.01:.121)),'switches',r.code);
   }
   check(r.lit&&!r.closed,'reset',r.code)
  }
 }finally{Object.defineProperty(Citizen,'profile',old)}
 function route(label,pts,local=true){
  const [x,z,y]=pts[0],a=local?X:0,b=local?Z:0;place(a+x,b+z,0,0,y||2);
  for(const [u,v,h=2] of pts.slice(1)){
   const left=()=>hypot(a+u-P.x,b+v-P.z),limit=95+Math.ceil(left()*15);
   keys.add('KeyW');let t=0,still=0;
   while(left()>.379&&t++<limit&&still<22){
    const prev=left();P.yaw=Math.atan2(a+u-P.x,P.z-b-v);state.time+=1/60;seek(1/60);
    if(prev-left()<.001)still++;else still=0
   }
   clearKeys();for(let j=0;j<25;j++)seek(1/60);
   if(left()>.51||abs(P.y-h)>.47||solidAtFoot(P.x,P.z,P.y)){
    check(false,label,[a+u,h,b+v,solidAtFoot(P.x+sin(P.yaw)*.12,P.z-cos(P.yaw)*.12,P.y)]);return
   }
  }
  passes.push(label)
 }
 route('reception',[[-12,-46.25,1.89],[-12,-22,1.89],[-8.61,-18],[-8.25,-6.86],[-6,-8.28],[4.5,-8.28]]);
 route('table',[[4.5,-8.28],[4.5,.5],[7.03,2.55],[7,6.38],[5.3,8.2],[1,9.45],[1,15.986,2.235]]);
 route('pool',[[1,15.986,2.235],[-4.128,15.46,2.235],[-4.84,18.394,2.235],[-5.63,20.56,2.235],[3.81,20.56,1.26],[3.81,15.879,2.235],[3.81,20.56,1.26],[-5.366,20.56,2.235],[-5.172,18.335,2.235],[-4.477,15.653,2.235]]);
 route('rock',[[-8.22,-6.86],[-2.348,-6.89],[-2.348,2.086],[-4.586,2.413],[-6.11,3.673],[-10.759,3.673],[-10.76,2.2],[-19.97,2.2,1.89],[-20.405,7.508,1.89],[-23.33,7.658,1.836]]);
 route('garden',[[-12,-22.416,1.89],[-28.668,-22.416,1.89],[-28.66,-12,1.89]]);
 route('roof',[[4.5,-8.28,H.levels[13]],[0,-7.81,H.levels[13]],[0,8.15,H.levels[13]],[1.91,7.31,H.levels[13]]]);
 const ag=groundRoutes.find(t=>t.kind==='roof'&&t.segments.some(p=>hypot(p.x+29,p.z-137)<.48));
 const path=ag.segments.filter((p,i)=>p.z>62&&(i%4===0||i===ag.segments.length-1)).map(p=>[p.x,p.z,p.y]);
 route('A-G',path,false);route('G-A',path.slice().reverse(),false);
 route('A-reception',[[-74.87,72.82],[-70.79,75.02],[-71,80.387,1.89],[-71,100.2,1.89],[-67.61,104.2],[-67.25,115.34]],false);
 return JSON.stringify({floors,actions:actions.length,passes,errors})
})()
