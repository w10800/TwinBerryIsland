const {load}=require('./load.cjs');
const {P,state,solidAtFoot,traverseGround,riseAndFall,stopMotion,clinics,cam,Hospital104}=load(),assert=require('node:assert/strict');
let pairs=0,steps=0;
for(const s of clinics){
 const {toWorld,floors}=s;
 for(const f of floors){
  for(const r of f.rooms){
   if(r.opening<1.39)throw Error('not enough room for two');
   for(const j of [-1,1]){
    const X=r.x+j*.351,lo=r.door+r.dir*.851;
    stopMotion();Object.assign(P,toWorld(X,lo),{y:f.y});
    for(let i=1;i<=20;i++){
     const d=(.851-i*.085)*r.dir;
     state.peer={...toWorld(r.x-j*.351,r.door-d),y:f.y,mode:'步行'};
     const q=toWorld(X,r.door+d);riseAndFall(.013);
     assert(!solidAtFoot(state.peer.x,state.peer.z,f.y,.266,1.822,false),'blocked peer '+r.number);
     assert(traverseGround(q.x,q.z),'blocked pair '+r.number);
     steps++
    }
    state.peer=null;pairs++
   }
  }
 }
 const top=floors.at(-1);
 Object.assign(P,floors[0].arrival);state.peer={...top.arrival,mode:'步行'};
 cam.position.set(P.x,P.y+1.62,P.z);Hospital104.update(cam,0);
 assert(s.live.includes(top.number+'F　'+top.name));state.peer=null;Hospital104.update(cam,0);
 assert(!s.live.includes(top.number+'F　'+top.name));
}
assert.equal(pairs,270);assert.equal(steps,5400);console.log({pairs,steps})
