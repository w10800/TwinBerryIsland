// Runs synchronously inside the game's closure. Use window.runTest(source)
// on a paused local test copy. No shop, snapshot, profile or network operations.
(()=>{
 const source=typeof JadeWest10==='undefined'?[]:(JadeWest10.groups?.E||JadeWest10.lots.filter(l=>l.group==='E'));
 if(!source.length)throw Error('No east quay buildings loaded');
 if(Trips.active||state.travel||state.ride||state.modal||state.boat||dialogueNPC)throw Error('Use an idle local test page');
 const saved={p:{...P},state:{...state},keys:[...keys],stick:{...stick},sound:sound.enabled,
 motion:[forcedView,highSpeed,stepPrep10,waterJump10,accumulatedRise,fall,viewY,velX,velZ,walkTime,tilt,grounded,grace,jumpQueue,landingDip]};
 const errors=[],passed=[],entries=[],positions=[];
 const check=(v,tag,d)=>{if(!v)errors.push([tag,d])};
 try{
  state.peer=null;sound.enabled=false;keys.clear();stick.x=stick.y=0;
  for(const l of source){
   const at=(x,y,z)=>l.at(x,y,z),H=4.32;
   function walk(name,...nodes){
    const tag=l.id+' '+name;
    const [x,z,y=0]=nodes[0],p=at(x,y,z);
    place(p.x,p.z,PI-l.a,0,p.y);
    check(!solidAtFoot(p.x,p.z,p.y),tag+' initial',p);
    for(let [a,b,h=0] of nodes.slice(1)){
     const q=at(a,h,b),left=()=>hypot(P.x-q.x,P.z-q.z),budget=110+Math.ceil(14*left());
     let j=0,stall=0;
     keys.add('KeyW');
     while(left()>.396&&j++<budget&&stall<18){
      const before=left();P.yaw=Math.atan2(q.x-P.x,P.z-q.z);state.time+=1/60;seek(1/60);
      stall=left()>before-.0001?stall+1:0
     }
     keys.clear();
     for(let i=0;i<35;i++)seek(1/60);
     if(left()>.51||abs(P.y-q.y)>.149||solidAtFoot(P.x,P.z,P.y)){
      const r=solidAtFoot(P.x+.15*sin(P.yaw),P.z-.15*cos(P.yaw),P.y);
      check(false,tag,[[a,h,b],[P.x-l.x,P.y-l.y,P.z-l.z],r?.kind||r]);return
     }
    }
    passed.push(tag)
   }
   walk('front',[0,l.d/2],[0,7],[0,3.1],[0,0],[0,-3.1],[0,-7],[0,-8.76]);
   for(let x of [-1.485,1.485])walk('width '+x,[x,l.d/2],[x,7],[x,5.064]);
   if([0,4].includes(l.index)){
    const p=[[0,10.31],[-11.913,9.511],[-11.913,5.167],[-11.913,-6.118,H],[-7.415,-6.118,H],[-7.415,-1,H]];
    walk('up',...p);walk('down',...p.slice().reverse())
   }
   if(l.index===5){
    const p=[[0,10.22],[-12.162,9.256],[-12.162,5.019],[-12.162,-6.112,H],[-9.054,-6.112,H],[-9.054,6.116,H*2],[-12.162,6.116,H*2],[-12.162,-6.112,H*3],[-5.07,-6.112,H*3],[-5.07,0,H*3],[2.973,0,H*3]];
    walk('tower up',...p);walk('tower down',...p.slice().reverse());
    for(let n of [1,2])walk('exhibit '+n,[-8.25,n===1?-6:6,H*n],[0,n===1?-6:6,H*n],[0,0,H*n],[2.534,0,H*n])
   }
   const labels=[];
   for(let a of acts){
    const dx=a.x-l.x,dz=a.z-l.z;
    if(abs(dx*cos(l.a)-dz*sin(l.a))>15||abs(dx*sin(l.a)+dz*cos(l.a))>10.5||a.y<l.y-.1||a.y>l.y+15)continue;
    const title=typeof a.label==='function'?a.label():a.label;
    const o=solidAtFoot(a.x,a.z,a.y,.31);
    check(!o&&abs(surfaceAt(a.x,a.z,a.y)-a.y)<.107,l.id+' '+title,[a.x-l.x,a.y-l.y,a.z-l.z,o?.kind||o]);
    labels.push(title);positions.push([l.id,title,a.x,a.y,a.z])
   }
   entries.push([l.id,labels.length]);check(labels.length>=3,l.id+' actions',labels)
  }
 }finally{
  keys.clear();for(let k of saved.keys)keys.add(k);Object.assign(stick,saved.stick);Object.assign(state,saved.state);Object.assign(P,saved.p);
  sound.enabled=saved.sound;[forcedView,highSpeed,stepPrep10,waterJump10,accumulatedRise,fall,viewY,velX,velZ,walkTime,tilt,grounded,grace,jumpQueue,landingDip]=saved.motion
 }
 return {entries,passed,positions,errors}
})()
