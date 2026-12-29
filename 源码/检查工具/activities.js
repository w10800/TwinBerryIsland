(()=>{
 let tests=[],bad=[],seen=new Set(),buffers=new Set();
 function assert(test,name,msg=''){if(!test)bad.push(name+': '+msg);else tests.push(name)}
 const near=(a,b,d)=>abs(a-b)<d;
 const jump=(x,z,foot=1.63,yaw=0)=>{state.ride=null;place(x,z,yaw,-.052,foot);P.y=surfaceAt(x,z);viewY=P.y;cam.position.set(x,P.y+1.63,z);cam.rotation.set(P.pitch,-P.yaw,0,'YXZ');cam.updateMatrixWorld();ticks.forEach(f=>f(state.time,.0167));actorsUpdate(state.time,.0167);discover()};
 const label=()=>state.nearest&&(typeof state.nearest.label==='function'?state.nearest.label():state.nearest.label);
 function along(steps,angle){
   P.yaw=angle;keys.add("KeyW");for(let i=0;i<steps;i++)seek(.0166);keys.clear();stopMotion()
 }
 function ride(expected){
  if(!state.nearest){bad.push('No trigger '+expected+' '+JSON.stringify(P));return}
  const action=label();assert(action.includes(expected),'trigger '+expected,action+' '+JSON.stringify(P));
  if(!action.includes(expected))return;
  state.nearest.fn();
  if(!state.ride)return;
  const r=state.ride;
  for(let j=0;j<=240;j++){
    r.t=j/240*r.seconds;r.step(j/240,P);
    if(![P.x,P.y,P.z,P.pitch,P.yaw].every(Number.isFinite)){bad.push('nonfinite '+expected);break}
  }
  state.ride=null;r.done?.();stopMotion();
 }
 state.time=4.77;
 let mo=0,tri=0;
 scene.traverse(o=>{
  if(!o.isMesh||!o.geometry)return;
  let g=o.geometry;if(seen.has(g))return;seen.add(g);
  let n=g.attributes.position.count;
  for(let [k,a] of Object.entries(g.attributes)){
   // Interleaved attributes share a stride, divisor and instance capacity.
   // A blade vertex and the location of one entire tuft have different counts.
   const storage=a.isInterleavedBufferAttribute?a.data:a;
   if(a.isInterleavedBufferAttribute&&(a.offset<0||a.offset+a.itemSize>storage.stride||
      !Number.isInteger(storage.count)))bad.push('attribute stride '+k+' '+o.name);
   if(storage.isInstancedBufferAttribute||storage.isInstancedInterleavedBuffer){
     const required=o.isInstancedMesh?o.count:g.instanceCount;
     const divisor=storage.meshPerAttribute;
     if(!Number.isInteger(required)||required<0||!Number.isInteger(divisor)||divisor<1||
        storage.count*divisor<required)bad.push('instance count '+k+' '+o.name)
   }else if(a.count!==n)bad.push('attribute count '+k+' '+o.name);
   if(!buffers.has(a.array)&&!a.array.every(Number.isFinite))bad.push('nonfinite attribute '+k+' '+o.name);
   buffers.add(a.array)
  }
  if(g.index&&!g.index.array.every(v=>v>=0&&v<n))bad.push('invalid index '+o.name);
  if(g.index)buffers.add(g.index.array);
  mo+=n;tri+=(g.index?.count||n)/3
 });
 assert(!bad.length,'geometry checks',bad.join(' '));
 let o=[];
 jump(-5,-24.22,1.65);along(339,PI);o.push(['stair',P.x,P.y,P.z]);
 assert(P.y<-6&&game.inside()&&P.z>-.1,'walk into suite',JSON.stringify(P));
 jump(-5,2.95,-6.35,PI);ride('躺下');
 jump(-9.38,-5,-6.35);ride('播放');assert(game.screenOn(),'cinema on');ride('关闭');assert(!game.screenOn(),'cinema off');
 jump(-5,2,-6.35);along(344,0);
 assert(!game.inside()&&P.z<-23&&P.y>1,'walk out',JSON.stringify(P));
 jump(-118,-34.23,2);ride('升到滑索平台');o.push(['top',P.x,P.y,P.z]);discover();ride('滑向');o.push(['forest end',P.x,P.y,P.z]);
 jump(-134.48,-15.96);ride('秋千');
 jump(-142,-25.1);assert(state.seen.has('falls'),'waterfall stamp');
 jump(132.02,-41.33);ride('坐泡');
 jump(22.11,31);ride('皮艇');assert(state.boat,'board kayak');
 along(202,-1.57);assert(state.seen.has('paddle'),'paddle stamp',JSON.stringify(P));standDown();
 jump(29.69,75.07);ride('冰椰青');jump(28.03,82.92);ride('网床');
 jump(-22.05,44);ride('浮桥赛');
 jump(-15.57,60.08);ride('蹦床');
 jump(-31.37,62,4.49);ride('弧形滑道');
 jump(108, -38,7.48);ride('滑进');o.push(['slide',P.x,P.y,P.z]);
 const l=local(byId.F,14.44,16.84);
 jump(...l);along(79,PI);o.push(['upper',P.x,P.y,P.z]);assert(P.y>=7.39,'climb steps to slide',JSON.stringify(P));
 jump(entries.tea[0],entries.tea[1]);assert(state.seen.has('tea'),'tea stamp');
 assert(village.every(s=>state.seen.has(s)),'six goals',Array.from(state.seen));
 for(let i=0;i<people.length;i++){
  // The islander can be metres away from their home waypoint. Use the
  // actor's current feet and step onto a clear patch facing the speaker.
  const n=people[i],a=n.act;
  jump(n.x,n.z+.85);
  for(let k=0;k<24;k++){
     const theta=k*PI/12,r=k<12?1.22:1.51;
     const x=a.x+sin(theta)*r,z=a.z+cos(theta)*r;
     if(solidAtFoot(x,z,a.y))continue;
     jump(x,z,a.y,Math.atan2(a.x-x,z-a.z));
     if(state.nearest===a)break
  }
  assert(state.nearest===a&&label()?.includes(n.name.split(' · ')[0]),'talk '+n.type,[label(),P.x,P.z,a.x,a.z]);
  if(state.nearest!==a)continue;
  const heading=P.yaw;
  P.yaw=heading+PI;discover();assert(state.nearest!==a,'turned away '+n.type);
  P.yaw=heading;discover();interact();
  assert(dialogueNPC===n&&$('speech').textContent.length>0,'reply '+n.type);
  if(dialogueNPC)closeTalk()
 }
 const actsNear=[];
 for(let a of acts){
  // Key-required interiors are checked separately with a valid room reservation.
  if(Resort9.roomHere(a.x,a.y,a.z))continue;
  let label0=typeof a.label==='string'?a.label:a.label();
  let ok=false;
  P.y=a.y;
  for(let s=0;s<a.range&&!ok;s+=.26)for(let i=0;i<18&&!ok;i++){
    let x=a.x+cos(i*2.4)*s,z=a.z+sin(i*2.4)*s,y=surfaceAt(x,z);
    if(hypot(s,y-a.y)<a.range&&!blocked(x,z,y))ok=true
  }
  if(!ok)actsNear.push(label0);
 }
 assert(actsNear.length===0,'trigger access',actsNear);
 let geomCPU=0;for(let a of buffers)geomCPU+=a.byteLength;
 return JSON.stringify({count:tests.length,failed:bad,status:o,sites:spots.length,actions:acts.length,models:seen.size,vertices:mo,uniqueTriangles:tri,meshMB:Math.round(geomCPU/1048576),lamps:recorded.accents.length,ready:mapLoad.length})
})()
