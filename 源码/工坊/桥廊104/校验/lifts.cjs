const R={rides:0,frames:0,doors:0,stops:0,peer:0,maxErr:0,scope:0},issues=[];
function ride(s,t,i,j,peer=false){
 const a=t.stops[i],b=t.stops[j];go(a);
 state.peer=peer?{...b}:null;
 const open=s.actions.find(a=>a.label===t.id+' 座观景梯 · '+(i+1)+'F');
 assert(open&&open.when());open.fn();
 assert.equal(Trips.choice.length,t.n);assert(Trips.choice[j][0].includes((j+1)+'F'));
 assert(Trips.choice[j][2](),s.id+'/'+t.id+' '+i+'→'+j);
 const session=Trips.active,phases=new Set();let dy=0,prior=P.y;
 for(let k=0;k<1520&&Trips.active;k++){
   session.t+=1/45;session.tick(1/45,{h:0,v:0});phases.add(session.phase);R.frames++;
   dy=max(dy,abs(P.y-prior));prior=P.y;
   if(k%57===0&&Trips.active)session.lens()
 }
 if(peer)R.peer++;
 const err=abs(P.y-b.y);R.maxErr=max(R.maxErr,err);
 if(!session.finished||!phases.has('cruise')||!phases.has('opening')||dy>.39||err>.015||!peer&&hypot(P.x-b.x,P.z-b.z)>.111||solidAtFoot(P.x,P.z,P.y)||peer&&hypot(P.x-b.x,P.z-b.z)<1.2)issues.push([s.id,t.id,i,j,dy,err,peer]);
 state.peer=null;R.rides++
}
for(const s of sites){
 for(let a of s.actions.filter(a=>a.label.includes('天台望远镜'))){
  go(a);a.fn();assert(Trips.active.scope104);Trips.leave();R.scope++
 }
 for(const t of s.info.towers){
   for(let j=1;j<t.n;j++){ride(s,t,0,j);ride(s,t,j,0)}
   for(let j=s.info.podium;j<s.info.podium+3;j++)ride(s,t,j,j+1);
   ride(s,t,0,t.n-1,true);R.stops+=t.n;
   for(const p of t.stops){
     assert(!solidAtFoot(p.x,p.z,p.y,.396,1.909,false));R.doors++;
   }
 }
}
console.log(JSON.stringify({R,issues:issues.slice(0,4)},null,2));assert(!issues.length)
