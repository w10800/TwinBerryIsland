// Run in the offline check.cjs closure with the frame loop stopped.
// All dimensions are metres. Warp only to a route's start; subsequent motion
// uses native key events and seek. No animation or persistent state is needed.
(()=>{
 const failed=[],cases=[],before={...P},saved={seat:state.seat,peer:state.peer,started:state.started,
  time:state.time,third:state.third,audio:sound.enabled},snap=()=>[P.x,P.y,P.z].map(f);
 const f=n=>+n.toFixed(4),direct=(a,b)=>Math.atan2(a,-b);
 let samples=0,contacts=0,peakStep=0,doorCases=0;
 const held=(code,down)=>document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 function start(x,z,y,dx=0,dz=-1){
  clearKeys();place(x,z,direct(dx,dz),-.076,y);
  if(blocked(x,z,y))throw Error('invalid start '+snap())
 }
 function run(dt=1/120){
  const y=P.y;
  state.time+=dt;seek(dt);samples++;
  if(blocked(P.x,P.z,P.y)||![P.x,P.y,P.z].every(Number.isFinite))contacts++;
  if(y>.15&&dt<.005)peakStep=max(peakStep,P.y-y)
 }
 function check(k,v,detail=[]){
  const row=[k,!!v,snap(),detail];cases.push(row);if(!v)failed.push(row)
 }
 function leg(x,z,y,fast=false,dt=1/240){
  P.yaw=bearing(x,z);let d=hypot(P.x-x,P.z-z);
  held('KeyW',true);if(fast)held('ShiftLeft',true);
  const tol=max(.047,dt*(fast?7.14:3.8));let rest=0;
  for(let i=0;i<Math.ceil((d/6+.59)/dt)&&hypot(P.x-x,P.z-z)>tol;i++){
   let u=P.x,v=P.z;run(dt);
   if(hypot(P.x-u,P.z-v)<.00005){if(++rest>15)break}else rest=0
  }
  held('KeyW',false);if(fast)held('ShiftLeft',false);
  const ok=hypot(P.x-x,P.z-z)<tol+.081&&abs(P.y-y)<.182&&grounded;
  if(ok)stopMotion();
  return ok
 }
 function route(tag,path,fast=false,dt=1/240){
  start(...path[0]);let count=0;
  for(const [x,z,y] of path.slice(1)){if(!leg(x,z,y,fast,dt))break;count++}
  check(tag,count===path.length-1,[count,path.length-1])
 }
 try{
  if(Trips.active||state.modal||state.ride||dialogueNPC)throw Error('run in an idle test page');
  state.started=true;state.seat=0;state.peer=null;sound.enabled=false;
  // These approaches were sampled on the two built islands, not test blocks.
  const edges=[
   ['hotel-court',-60.148,-103.1331,1,0,2],
   ['road-south',-126.688,-261.1465,0,-1,1.6692],
   ['road-east',131.5875,-426.4916,-1,0,1.6786],
   ['bus-stop',135.9528,-397.65,0,1,1.734],
   ['road-angle',-178.636,-303.1333,-.9986,-.0535,1.734],
   ['west-walk',-411.6825,-109.9219,1,0,1.829],
   ['boat-angle',54.963,27.298,.22,-.9755,2],
   ['lake-terrace',803.4894,-861.5237,-1,0,1.841],
   ['pier-east',162.4868,7.1428,-.4724,.8814,1.998],
   ['pier-west',-159.2938,3.6125,.3104,-.9506,1.998],
   ['spa-walk',-36.9158,102.5994,.9699,-.2433,1.998],
   ['boat-house',54.963,2.702,0,1,2],
   ['high-sill',-116.498,-6.1,1,0,2.21],
   ['shore-diving',685.172,7.2112,1,0,.475],
   ['shore-fishing',452.7785,98.9694,-1,0,.475],
   ['shore-lake',846.688,-889.6517,-1,0,.69]
  ];
  for(const [name,x,z,dx,dz,y] of edges){
   const h=surfaceAt(x,z,y);
   for(let [mode,dt] of [['walk',1/240],['sprint',1/60],['slow',.095]]){
    start(x,z,h,dx,dz);let d=1.032;
    check(name+'/'+mode,leg(x+d*dx,z+d*dz,y,mode==='sprint',dt),[f(h),y])
   }
  }
  // Same impulse and launch position for all jump attempts. First contact,
  // not a second grounded step, must be on the intended surface.
  for(const d of [4.5,4.55,4.6]){
   start(-115.85-d,-6.1,1.622,1,0);held('KeyW',true);held('Space',true);held('Space',false);
   let apex=P.y;
   for(let j=0;j<140;j++){run(1/120);apex=max(apex,P.y);if(j>0&&grounded)break}
   held('KeyW',false);
   check('catch/'+d,grounded&&abs(P.y-2.21)<.01&&abs(P.x+115.85)<.27&&apex-1.622<1.58,[f(apex-1.622)])
  }
  start(685.172,7.2112,-1.16,1,0);held('KeyW',true);held('Space',true);held('Space',false);
  for(let i=0;i<58;i++)run(1/120);
  check('water-jump',P.y>.44&&grounded&&P.x>685.85);
  // Release W midway through the jump so the centre ends 10–16cm off the
  // unrailed edge of the real 0.51m launch float. Test support when stationary.
  for(let z of [30.265,30.305]){
   start(21.97,z,.51,0,1);held('KeyW',true);held('Space',true);held('Space',false);
   for(let j=0;j<170;j++){if(j===60)held('KeyW',false);run(1/120)}
   check('toe/'+z,grounded&&abs(P.y-.51)<.021&&P.z>33.94&&P.z<34.087)
  }
  const hotel=[[359.054,-591.076,1.9],[359.054,-601.927,5.525],[361.847,-601.927,5.525],[361.847,-590.986,9.15]];
  const palm=[[-250.946,-321.076,1.9],[-250.946,-331.927,4.4],[-248.153,-331.927,4.4],[-248.153,-320.986,6.9]];
  const mall=[[89.15,-306.42,1.9],[89.15,-320.084,7.4],[93.3,-320.084,7.4]];
  const water=[[-6.4,-4.215,2.02],[-6.4,4.66,6.18],[-4.123,4.66,6.18],[-4.123,-4.21,6.18],[-6.4,-4.21,6.18],[-6.4,4.66,10.34]].map(([x,z,y])=>[...local(byId.E2,x,z),y]);
  const pool=[[0,8.82,2.02],[0,12.65,1.26],[0,8.82,2.02]].map(([x,z,y])=>[...local(byId.E2,x,z),y]);
  const lobby=[[75,-280.48,1.674],[75,-301.23,1.9]],spa=[[-48.8,-111.8,1.037],[-48.8,-105.96,2]];
  for(let [k,path] of Object.entries({hotel,palm,mall,water,pool,lobby,spa})){
   route(k+'/up',path);route(k+'/down',[...path].reverse(),true,1/120)
  }
  route('shore-sand',[[598,39,surfaceAt(598,39,1.62)],[598,24,.412],[598,16,1.62]]);
  route('shore-launch',[[21.97,35.1,-1.16],[21.97,33,.51]]);
  route('shore-lake-stair',[[842,-893,-1.16],[842,-889,.69]]);
  // Real barriers are independent of the route tests.
  start(35.352,-317,surfaceAt(35.352,-317,2.112),1,0);held('KeyW',true);for(let i=0;i<62;i++)run(1/90);
  check('mall-glass',P.x<36&&!blocked(P.x,P.z,P.y));
  start(...local(byId.E2,4.1,0),2.02,cos(byId.E2.rotation*rad),-sin(byId.E2.rotation*rad));held('KeyW',true);for(let i=0;i<37;i++)run(1/60);
  check('suite-bed',project(byId.E2,P.x,P.z)[0]<4.6&&abs(P.y-2.02)<.02);
  start(839.081,-866.75,1.3194,1,0);held('KeyW',true);for(let j=0;j<80;j++)run(1/120);
  check('lake-guard',P.x<839.62);
  for(const [name,x,z,dx,dz,y] of [
    ['bus-fence',-180.1831,-242.2784,-.9743,-.2251,1.734],
    ['west-fence',-227.3147,-48.929,.9992,.0401,1.891]
  ]){
   start(x,z,surfaceAt(x,z,y),dx,dz);held('KeyW',true);held('ShiftLeft',true);
   for(let i=0;i<24;i++)run(1/80);
   check(name,P.y<y-.18&&(P.x-x)*dx+(P.z-z)*dz<.6)
  }
  for(const r of Gateway10.rooms){
   if(permitted9(r.x,r.y,r.z))continue;
   start(r.x,r.z-8.6,r.y,0,1);held('KeyW',true);
   for(let j=0;j<38;j++)run(1/60);
   doorCases++;check('lock/'+r.code,P.z<r.z-7.23&&!Resort9.roomHere())
  }
  check('no-contact',!contacts,contacts);
  check('bounded-dry-rise',peakStep<=.429,f(peakStep));
 }finally{
  clearKeys();state.time=saved.time;state.seat=saved.seat;state.peer=saved.peer;state.third=saved.third;state.started=saved.started;sound.enabled=saved.audio;
  place(before.x,before.z,before.yaw,before.pitch,before.y)
 }
 return JSON.stringify({failed,cases:cases.length,passed:cases.length-failed.length,samples,contacts,peakStep,doorCases,rows:cases})
})()
