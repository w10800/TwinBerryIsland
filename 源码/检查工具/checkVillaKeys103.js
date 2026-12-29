// Run against the actual keyboard handler in the isolated game closure.
(()=>{
 const result={calls:0,ridden:0,skippedSolid:0,skippedFoot:0,peak:0,frontEdges:0,button:0,
   meal:0,water:0,coolers:0,wardrobes:0,baths:0,leaves:0,leafNormals:0,normalError:0,minHueDot:1,fail:[]};
 const must=(v,id,...args)=>{if(!v&&result.fail.length<20)result.fail.push([id,...args])};
 const press=code=>{keyDown({code,target:{matches:()=>false},preventDefault(){}});keys.delete(code)};
 state.started=true;state.modal='';state.ride=null;state.peer=null;state.third=false;state.seat=0;state.travel='';dialogueNPC=null;
 if(Trips.active)Trips.leave(true);clearKeys();
 const step=(n=50)=>{for(let j=0;j<n;j++){state.time+=.038;ticks.forEach(f=>f(state.time,.038))}};
 const h=Villa10.homes.A,s=byId.A;
 for(let [i,Y] of h.heights.entries()){
  const positions=[];
  for(let ix=0;ix<=23;ix++)for(let iz=0;iz<=21;iz++){
   positions.push([-5.685+ix*3.949/23,-4.147+iz*3.696/21])
  }
  positions.push([-3.81,-1.38],[-1.81,-2.93],[-2.656,-3.751]);
  for(const [x,z] of positions){
   const [u,v]=local(s,x,z);
   if(solidAtFoot(u,v,Y)){result.skippedSolid++;continue}
   if(abs(surfaceAt(u,v,Y)-Y)>.03){result.skippedFoot++;continue}
   if(Trips.active)Trips.leave(true);
   place(u,v,-s.rotation*rad,-.07,Y);seek(.012);discover();
   result.calls++;
   if(x<=-5.68||x>=-1.75||z< -4||z>-.48)result.frontEdges++;
   if(x===-2.656)result.button++;
   must(hypot(u-P.x,v-P.z)<.007,'relocation',i,x,z);
   press('KeyE');
   if(Trips.active?.kind!=='villa10Lift'){must(false,'E',i,x,z);continue}
   const j=(i+1+result.calls%3)%4;
   press('Digit'+(j+1));
   const trip=Lift10.state;
   if(!trip||trip.from!==i+1||trip.to!==j+1){must(false,'start',i,j,x,z);continue}
   must(abs(P.y-Y)<.008,'teleport',i,j,x,z);
   let count=0,open=false,inside=false,outside=false,moving=false;
   while(Lift10.active&&count++<700){
    const X=P.x,y=P.y,Z=P.z;
    Trips.tick(.05);state.time+=.05;
    result.peak=max(result.peak,hypot(X-P.x,y-P.y,Z-P.z));
    open||=trip.door>.99;inside||=trip.phase==='enter';outside||=trip.phase==='exit';moving||=trip.phase==='cruise';
    if(count%120===0)moveView(state.time,.05)
   }
   if(trip.finished&&open&&inside&&outside&&moving&&abs(P.y-h.heights[j])<.043&&!solidAtFoot(P.x,P.z,P.y))result.ridden++;
   else must(false,'ride',i,j,x,z)
  }
 }
 must(result.calls===result.ridden&&result.calls>1700&&result.peak<.41,'ride coverage');
 for(const [id,h] of Object.entries(Villa10.homes)){
  const site=byId[id],cold=h.home.getObjectByName('冷藏移门'),rinse=h.home.getObjectByName('厨房 · 龙头出水');
  const at=(x,y,z,k)=>{
   place(...local(site,x,z),-site.rotation*rad,-.011,y);seek(.017);discover();
   const nearest=h.actions.find(q=>q.act===state.nearest);
   must(nearest?.key===k&&!solidAtFoot(P.x,P.z,P.y),id,k,x,z,nearest?.key)
  };
  for(const a of h.actions){
   if(!['cold','rinse','meal','tub'].includes(a.key)&&!a.key.startsWith('robe'))continue;
   at(a.x,a.y,a.z,a.key);
   if(h.settings[a.key]){press('KeyE');step(90);discover()}
   const init=cold.position.x;
   press('KeyE');step(15);
   must(h.settings[a.key],id,'switch',a.key);
   if(a.key==='cold'){
    must(cold.position.x-init>.324&&cold.position.x-init<.359,id,'slide');
    result.coolers++
   }else if(a.key==='rinse'){
    const angle=rinse.rotation.y;step(1);
    must(rinse.visible&&rinse.rotation.y!==angle,id,'water');result.water++
   }else if(a.key==='meal'){
    must(h.home.getObjectByName('双人早餐').visible,id,'plates');result.meal++
   }else if(a.key==='tub'){
    const surfaces=[],jets=[];
    h.home.traverse(k=>{if(k.name==='浴池水面')surfaces.push(k);if(k.name==='浴缸出水')jets.push(k)});
    const i=surfaces.findIndex(o=>abs(o.position.x-a.x)<.08&&abs(o.position.z-a.z+1.229)<.01);
    const o=surfaces[i],J=jets[i],p=o.children[0],mat=p.material;
    const uv=mat.uniforms.impact10.value;
    const edge=p.geometry.attributes.shore10;
    must(o.visible&&J.visible&&edge.count===p.geometry.attributes.position.count&&edge.array.every(k=>k===0||k===1),id,'wet edge');
    must(abs(uv.x+o.position.x-J.position.x)<.001&&abs(uv.y+o.position.z-J.position.z)<.001&&abs(J.position.y-J.scale.y-o.position.y)<.011,id,'faucet join');
    step(76);
    must(o.visible&&!J.visible&&o.position.y>a.y+.54&&o.position.y<a.y+.72,id,'full');result.baths++
   }else result.wardrobes++;
   discover();press('KeyE');step(86);
   must(!h.settings[a.key]&&!rinse.visible&&abs(cold.position.x-init)<.001,id,'restore',a.key)
  }
  at(2.91,2,-5.937,'lamps');
  for(const [x,z,key] of [[11.302,-4.956,'cold'],[11.114,-4.154,'cold'],[6.123,-4.083,'rinse'],[9.091,-4.028,'meal']])at(x,2,z,key);
  h.home.traverse(o=>{
   if(o.name!=='叶脉 · 连续渐色')return;
   const {normal:n,color:c}=o.geometry.attributes;
   const v=i=>new V().fromBufferAttribute(n,i);
   for(let j=0;j<n.count;j++){
    // The optional precision.js matte pass rounds unit components to
    // Int8. Its vector error is bounded by half a step on three axes.
    const err=abs(v(j).length()-1),bound=n.normalized?sqrt(3)*.5/(n.array instanceof Int8Array?127:32767)+1e-6:1e-6;
    must(err<bound,id,'normal',j,err,bound);result.normalError=max(result.normalError,err);result.leafNormals++
   }
   for(let i=0;i<c.count;i+=8){
    const base=new V().fromBufferAttribute(c,i).normalize();
    for(let q=1;q<8;q++){
     const tint=new V().fromBufferAttribute(c,i+q).normalize();
     result.minHueDot=min(result.minHueDot,base.dot(tint));
     must(base.dot(tint)>.99999,id,'hue jump',i,q)
    }
    must(c.getY(i+7)>c.getY(i+4)&&c.getY(i+4)>c.getY(i+1)&&c.getY(i+1)>c.getY(i),id,'leaf gradient');
    result.leaves++
   }
  })
 }
 return result
})()
