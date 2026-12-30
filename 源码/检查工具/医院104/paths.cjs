const {load}=require('./load.cjs');
const {clinics,acts,P,state,solidAtFoot,walkSupport10,traverseGround,riseAndFall,stopMotion,dialogue,Interaction10,Lift10,Trips}=load();
const assert=require('node:assert/strict'),fs=require('fs');
let routes=0,steps=0,jobs=0,crowded=0,errors=0;
const traces=[];
for(const s of clinics){
 const {toWorld,local,floors,actions}=s;
 const go=(x,z,y)=>{stopMotion();Object.assign(P,toWorld(x,z),{y})};
 for(const f of floors){
  const y=f.y;
  const res=.18,W=317,H=303,X=158,Z=122,at=(x,z)=>Math.round(x/res)+X+(Math.round(z/res)+Z)*W;
  const pos=i=>[(i%W-X)*res,(Math.floor(i/W)-Z)*res];
  const visited=new Int32Array(W*H),queue=[],seed=f.index===0?[0,24]:[-4,6.55];
  visited[at(...seed)]=-1;queue.push(at(...seed));
  for(let k=0;k<queue.length;k++){
   const i=queue[k];
   for(const d of [-W,W,-1,1]){
    const j=i+d;if(j<0||j>=visited.length||visited[j])continue;
    visited[j]=-2;
    const [u,v]=pos(j);
    if(Math.abs(u)>26.62||Math.abs(v)>17.66&&(f.index||Math.abs(u)>2.2||v<0))continue;
    const {x,z}=toWorld(u,v);
    if(solidAtFoot(x,z,y,.29))continue;
    const h=walkSupport10(x,z,y,.29);
    if(Math.abs(h-y)>.08)continue;
    visited[j]=i;queue.push(j)
   }
  }
  for(const action of actions.filter(p=>p.floor===f.number)){
   const {u,v,label}=action;
   let i=at(u,v);
   if(visited[i]<0){
    const best=queue.reduce((q,id)=>{const [a,b]=pos(id),d=Math.hypot(a-u,b-v);return d<q.d?{id,d}:q},{d:99});
    if(best.d>.221){console.log('unreachable',f.number,label,u,v,best.d);errors++;continue}
    i=best.id
   }
   const points=[[u,v]];for(;i>=0;i=visited[i])points.push(pos(i));
   const act=acts.find(a=>a.x===action.x&&a.y===action.y&&a.z===action.z&&a.label===label);
   for(const list of [points.slice().reverse(),points]){
    go(...list[0],list[0][1]>18.3?y-.06:y);
    for(const p of list.slice(1)){
     const {x,z}=toWorld(...p),a=P.x,b=P.z;
     for(let m=1;m<=2;m++){
      steps++;riseAndFall(.012);
      const valid=traverseGround(a+(x-a)*m/2,b+(z-b)*m/2);
      if(!valid||Math.abs(P.y-y)>.079){console.log('blocked',s.id,f.number,label,p,local(P.x,P.z),P.y-y);errors++;break}
     }
    }
    if(list!==points){
     assert(Interaction10.valid(act),'bad act '+label);
     const best=acts.filter(a=>Interaction10.valid(a)).sort((a,b)=>Math.hypot(P.x-a.x,P.y-a.y,P.z-a.z)-a.weight-(Math.hypot(P.x-b.x,P.y-b.y,P.z-b.z)-b.weight))[0];
     if(act!==best){errors++;console.log('stolen',label,best.label)}
    }
    routes++
   }
   if(action.info.key)traces.push({id:s.id,floor:f.number,action:action.info.key,points:points.map(v=>v.map(x=>+x.toFixed(3)))})
  }
  for(let j of [-1,1]){
   const L=f.lifts.find(v=>v.dir===j),dest=floors[(f.index+1)%floors.length],b=dest.lifts.find(v=>v.dir===j);
   const act=actions.find(a=>a.info.kind==='lift'&&a.info.which===j&&a.floor===f.number);
   go(L.x,L.front,f.y);state.peer={...b.stop,mode:'步行'};
   s.play.visit(f,act);dialogue()[dest.index][2]();
   const ride=Lift10.state;
   assert(ride,'failed to board');for(let n=0;n<800&&Lift10.active;n++){ride.t+=.03;ride.tick(.03,{h:0,v:0})}
   assert(!Lift10.active&&Math.abs(P.y-dest.y)<.013);
   assert(Math.hypot(P.x-b.stop.x,P.z-b.stop.z)>=Math.sqrt(1.49));
   state.peer=null;crowded++
  }
 }
 for(const route of [['start','wait','clinic','check','pharmacy'],['emergency','urgent','scan'],['bed','nurse','post'],['dock','supply','nurse']]){
  for(const key of route){
   const a=actions.find(o=>o.info.key===key);
   assert(a,key);
   const fn=acts.find(o=>o.label===a.label&&o.x===a.x&&o.y===a.y&&o.z===a.z);
   go(a.u,a.v,a.y);
   const step=s.play.state.step;
   fn.fn();dialogue()[0][2]();
   if(['start','emergency','dock','bed'].includes(key))dialogue()[1][2]();
   if(key==='check'){
    dialogue().clinicFinish104();assert.equal(s.play.state.step,step,'incomplete puzzle');
    const turns=s.site.variant?[1,3,2]:[3,2,1];
    turns.forEach((t,i)=>{for(let k=0;k<t;k++)dialogue()['clinicPanel104_'+i]()});
    dialogue().clinicFinish104()
   }
   if(['wait','scan','supply'].includes(key)){
    dialogue()[0][2]();assert.equal(s.play.state.step,step,'wrong item advanced');dialogue()[2][2]()
   }
   if(key!==route.at(-1))assert.equal(s.play.state.step,step+1,'step '+key)
  }
  assert.equal(s.play.state.job,-1);jobs++
 }
 assert.equal(s.play.state.done.length,4);
}
console.log({errors,routes,steps,jobs,crowded});
assert.equal(routes,350);assert.equal(jobs,8);assert.equal(crowded,14);
fs.writeFileSync(require('./config.cjs').destination('routes.json'),JSON.stringify(traces));
if(errors)process.exitCode=1
