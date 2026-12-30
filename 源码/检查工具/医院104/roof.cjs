const {load}=require('./load.cjs');
const {clinics,state,P,Hospital104,Flight10,airspace,hit,solidAtFoot,surfaceAt,traverseGround,stopMotion,riseAndFall,headroom,Interaction10,acts,Lift10,dialogue}=load();
const assert=require('node:assert/strict');
let walks=0,steps=0,flights=0,rides=0,landings=0,errors=0,rfActions=0,minClearance=1e3;
const near=(a,b)=>Math.abs(a-b)<.0005;
for(const s of clinics){
 const {roof:R,toWorld,floors,site}=s,w=site.variant?12.5:17.564,base=R.y;
 const at=(x,z)=>{const p=toWorld(x,z);return {...p,y:surfaceAt(p.x,p.z,base)}};
 const st=R.arrival;assert(near(st.y,at(-4,6.55).y));
 let count=0;
 for(const action of s.actions.filter(a=>a.floor===R.number)){
  const p=at(action.u,action.v);
  Object.assign(P,p);
  const a=acts.find(o=>o.x===action.x&&o.z===action.z&&o.y===action.y);
  assert(a&&Interaction10.valid(a)&&!solidAtFoot(p.x,p.z,p.y),action.label);
  rfActions++;count++
 }
 assert.equal(count,site.variant?4:6);
 const paths=[
 [[-4,6.55],[0,6.55],[0,-4.629],[0,-15.294],[-10.46,-15.294],[10.46,-15.294]],
 [[-4,6.55],[-7.37,6.33],[-w,6.55],[-w,1.451]],
 [[-4,6.55],[w,6.55],[w,1.451]],
 [[-4,6.55],[0,6.55],[0,-4.629],[-10.732,-4.629],[10.732,-4.629]]
 ];
 if(!site.variant)paths.push([[-4,6.55],[0,6.55],[0,12.216],[w,12.216],[w,-14.3]],[[0,12.216],[-w,12.216],[-w,-14.3]]);
 for(const t of R.seats){
  const u=t.x+1.02*Math.sin(t.a);
  paths.push([[Math.sign(t.x)*w,t.z],[u,t.z]])
 }
 for(const line of paths)for(const list of [line,line.slice().reverse()]){
  stopMotion();Object.assign(P,at(...list[0]));walks++;
  for(const pt of list.slice(1)){
   const u=P.x,v=P.z,b=at(...pt),n=Math.ceil(Math.hypot(b.x-u,b.z-v)/.086);
   for(let j=1;j<=n;j++){
    const x=u+(b.x-u)*j/n,z=v+(b.z-v)*j/n;
    const h=surfaceAt(x,z,P.y);
    if(!near(h,base)&&!near(h,base+.048)){console.log('bad support',s.id,s.local(x,z),h);errors++;break}
    riseAndFall(.012);
    if(!traverseGround(x,z)||Math.abs(P.y-h)>.049){console.log('blocked',s.id,s.local(x,z),solidAtFoot(x,z,h)?.kind);errors++;break}
    const gap=headroom(x,z,P.y)+1.822-P.y;
    minClearance=Math.min(minClearance,gap);assert(gap>2.15);
    steps++
   }
  }
 }
 for(const f of floors)for(const [start,end] of [[f,R],[R,f]]){
  const from=start.lifts[0].stop,to=end.lifts[0].stop;
  state.peer=null;stopMotion();Object.assign(P,from);
  const a=s.actions.find(q=>q.info.kind==='lift'&&q.info.which===1&&q.floor===start.number);
  s.play.visit(start,a);
  assert.equal(dialogue().at(-1)[0].slice(0,2),'RF');dialogue()[end.index][2]();
  const ride=Lift10.state;assert(ride);assert.equal(ride.label(R.number),'RF');
  for(let j=0;j<801&&Lift10.active;j++){ride.t+=.027;ride.tick(.027,{h:0,v:0});assert(near(P.y,ride.localY))}
  assert(!Lift10.active);assert(near(to.y,P.y)&&near(to.x,P.x)&&near(to.z,P.z));
  rides++
 }
 for(const p of R.plant){
  const q=toWorld(p.x,p.z);
  assert(!Flight10.fit(q.x,base+.829,q.z));
  assert(!airspace.open(q.x,q.z,base,.44));
 }
 for(const [x,z] of [[0,6.55],[-4,6.55],[w,1.61],[0,-4.6],[0,-13.02]]){
  const p=at(x,z);
  assert(Flight10.fit(p.x,p.y,p.z));assert(airspace.open(p.x,p.z,p.y,.579));
  landings++
 }
 for(let x=-27;x<=27;x+=.216)for(let z=-18;z<=18;z+=.329){
  const a=toWorld(x,z);
  const top=base+(site.variant?2.423:2.49);
  assert(Flight10.fit(a.x,top+.04,a.z));
  assert(airspace.open(a.x,a.z,top+.04,.582));
  assert(airspace.clearance(a.x,a.z)<top+1.214);
  flights++;
 }
 if(site.variant)for(const j of [-2,-1,0,1,2]){
  const x=j*10.711,v=Math.abs(j)===2?-15.883:13.92;
  for(let i=-9;i<=9;i++){
   const a=toWorld(x+5.3555*i/10,v),expected=base+2.309-2.022*Math.abs(i)/10;
   const y=Flight10.base(a.x,a.z,expected+.5);
   assert(Math.abs(y-expected)<.002,'pitch '+[i,j,y,expected]);assert(!Flight10.fit(a.x,expected-.12,a.z))
  }
 }
 if(site.variant)for(const side of [-2,2])for(let l of [.31,.66]){
  const p=toWorld(side*10.711-l*5.3555,-10.236);
  const top=base+2.309-2.022*l+.079;
  assert(Math.abs(Flight10.base(p.x,p.z,top+.25)-top)<.003,'solar bank support')
 }
 const upper=floors.at(-1);
 for(let x=-26;x<27;x+=.614)for(let z=-17;z<18;z+=.661){
  const p=toWorld(x,z);
  if(solidAtFoot(p.x,p.z,upper.y))continue;
  const gap=headroom(p.x,p.z,upper.y)+1.822-upper.y;
  const old=upper.y+4.2-.208;
  const limits=s.walls.filter(r=>r.bottom<base-.001&&r.bottom>=upper.y+1.811&&hit(r,p.x,p.z,.266)).map(r=>r.bottom);
  const before=Math.min(old,...limits)-upper.y;
  assert(gap>=before-.002,'interior hit by roof '+[x,z,gap,before])
 }
 console.log(s.id,{roofY:base,stopY:st.y,walks:R.walks.length,seats:R.seats.length})
}
assert.equal(walks,32);assert.equal(flights,55000);assert.equal(rides,14);assert.equal(landings,10);assert.equal(rfActions,10);
console.log({walks,steps,flights,rides,landings,rfActions,errors});assert.equal(errors,0)
