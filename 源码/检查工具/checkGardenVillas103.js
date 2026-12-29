// Reusable inside the paused island QA closure. Start only once at the
// street on each run; every other point is reached through the walk solver.
(()=>{
 const routes={
  A:['sail',[[0,-7.34],[0,.024],[3.934,.024],[4.223,3.288]],[[4.187,5.328],[5.981,5.327],[6.011,2.07]]],
  D:['sunshade',[[0,-7.34],[0,.024],[7.122,.024],[7.115,2.167],[9.182,2.351],[10.312,2.426],[10.057,5.603]],[[9.475,5.566],[9.482,4.41]]],
  C1:['teaBlind',[[0,-7.34],[0,.024],[6.412,.024],[6.45,3.312],[6.246,4.048]],[[6.276,5.889],[7.77,5.929],[8.639,5.604],[8.732,5.152]]],
  C2:['contact',[[0,-7.34],[0,.024],[4.919,.024],[4.916,2.795],[7.327,2.719]],[[6.271,3.173],[6.081,4.482],[6.078,3.073],[4.916,2.795],[4.919,.024],[8.538,.067]]]
 };
 const stats={traces:{},runs:0,segments:0,operations:0,frames:0,camera:0,distance:0,failed:[]};
 if(Trips.active)Trips.leave(true);
 state.started=true;state.nav='';state.modal='';state.peer=null;state.ride=null;state.travel='';dialogueNPC=null;
 const test=(x,...where)=>{if(!x)throw Error(JSON.stringify(where))};
 for(const [id,[key,path,far]] of Object.entries(routes)){
  const s=byId[id],h=Villa10.homes[id],p=(u,v)=>local(s,u,v);
  stats.traces[id]=[];
  const position=()=>project(s,P.x,P.z).map(v=>+v.toFixed(2));
  const values=()=>{
   const o=h.home;
   switch(key){
   case 'sail':return o.getObjectByName('标本艇 · 升帆').scale.y;
   case 'teaBlind':return o.getObjectByName('软隔断 · teaBlind').scale.y;
   case 'sunshade':return o.getObjectByName('落日帘').scale.x;
   case 'contact':return o.getObjectByName('透射检片台').material.color.r;
   }
  };
  function actNow(){
   const start=values(),old=h.settings[key];
   discover();test(h.actions.find(q=>q.act===state.nearest)?.key===key,key,'interaction',position());
   keyDown({code:'KeyE',target:{matches(){return false}},preventDefault(){}});keys.delete('KeyE');
   for(let j=0;j<83;j++){state.time+=.03;ticks.forEach(f=>f(state.time,.03))}
   test(h.settings[key]!==old&&abs(values()-start)>.48,key,'visible change',start,values());
   stats.operations++
  }
  for(let seat=0;seat<2;seat++){
   try{
    state.seat=seat;state.third=!!seat;clearKeys();
    const dt=seat?.034:1/60;
    function walk(pt){
     const [X,Z]=p(...pt),gap=()=>hypot(X-P.x,Z-P.z);
     const limit=gap()/pace.walk+1.24;
     keys.add('KeyW');
     for(let t=0;t<limit&&gap()>.05;t+=dt){
      const x0=P.x,z0=P.z;P.yaw=bearing(X,Z);P.pitch=-.119;seek(min(dt,gap()/pace.walk));
      if(!seat)stats.traces[id].push(position());
      state.time+=dt;stats.frames++;stats.distance+=hypot(x0-P.x,z0-P.z);
      test(!solidAtFoot(P.x,P.z,P.y)&&abs(P.y-2)<.109,'clip',pt,position());
      if(stats.frames%6===0){
       moveView(state.time,dt);stats.camera++;
       test(cameraClear(...cam.position.toArray(),.05),'camera',pt,position(),cam.position.toArray())
      }
     }
     clearKeys();stopMotion();seek(.013);test(gap()<.111,'arrival',pt,position());stats.segments++
    }
    place(...p(...path[0]),0,0,2);seek(.022);
    const before=values();
    path.slice(1).forEach(walk);actNow();
    far.forEach(walk);
    far.slice(0,-1).reverse().forEach(walk);walk(path.at(-1));actNow();
    test(abs(values()-before)<.003,key,'reset');
    path.slice(0,-1).reverse().forEach(walk);
    stats.runs++
   }catch(e){stats.failed.push([id,seat,String(e)]);clearKeys()}
  }
 }
 stats.distance=+stats.distance.toFixed(2);state.seat=0;state.third=false;
 return stats
})()
