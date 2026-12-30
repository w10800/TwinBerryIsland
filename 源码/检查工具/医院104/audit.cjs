const {load}=require('./load.cjs');
const {scene,clinics,Hospital104,HospitalKit104,cam,P,state,acts,walls,hit,Interaction10,solidAtFoot,walkSupport10,riseAndFall,traverseGround,surfaceAt,headroom,stopMotion,nightMix,Lift10,Trips,dialogue}=load();
let checks=0,errors=0,steps=0,rides=0,roomCount=0;
const check=(v,key,...args)=>{checks++;if(!v){errors++;if(errors<38)console.log('FAIL',key,...args)}};
for(const s of clinics){
 const {entry,floors,toWorld,local}=s;
 console.log(s.id,s.walls.length,'colliders',s.actions.length,'actions',floors.reduce((v,f)=>v+f.rooms.length,0),'rooms');
 const place=(x,z,y)=>{stopMotion();Object.assign(P,toWorld(x,z),{y})};
 const walk=(u,v,label,y)=>{
  const {x,z}=toWorld(u,v),a=P.x,b=P.z,n=Math.ceil(Math.hypot(x-a,z-b)/.092);
  for(let i=1;i<=n;i++){
   const X=a+(x-a)*i/n,Z=b+(z-b)*i/n;
   riseAndFall(.012);steps++;
   if(!traverseGround(X,Z)){
    const q=solidAtFoot(X,Z,P.y);check(false,'route',label,local(X,Z),P.y,q?.kind,q&&local(q.x,q.z));return false
   }
  }
  if(y!==undefined)check(Math.abs(P.y-y)<.022,'height',label,P.y,y);
  return true
 };
 const route=(name,list,y)=>{
  for(const ps of [list,list.slice().reverse()]){
   const height=z=>Math.abs(z)>18.27?y-.06:y;place(...ps[0],height(ps[0][1]));
   for(const [x,z] of ps.slice(1))if(!walk(x,z,name,height(z)))break
  }
 };
 for(const f of floors){
  for(const a of s.actions.filter(a=>a.floor===f.number)){
   const r=solidAtFoot(a.x,a.z,f.y);
   check(!r,'action',f.number,a.label,a.u,a.v,r?.kind,r&&local(r.x,r.z));
   place(a.u,a.v,f.y);
   const found=acts.find(o=>o.label===a.label&&o.x===a.x&&o.y===a.y&&o.z===a.z);
   check(Interaction10.valid(found),'line of sight',a.label);
   check(Math.abs(surfaceAt(P.x,P.z,P.y)-f.y)<.015,'ground',a.label)
  }
  for(const r of f.rooms){
   roomCount++;
   const p=r.entrance;
   check(!solidAtFoot(p.x,p.z,p.y),'room',r.number,r.title);
   route(r.number+' '+r.title,[[r.x,r.door+r.dir*1.11],[r.x,r.door-.936*r.dir]],f.y)
  }
  for(const j of [-1,1])route('corridor '+j,[[-24.8,7*j],[24.8,7*j]],f.y);
  for(const x of [-19.11,0,19.11])route('core '+x,[[x,-6.924],[x,6.924]],f.y);
  for(const lift of f.lifts){
   const action=s.actions.find(o=>o.info.kind==='lift'&&o.floor===f.number&&o.info.which===lift.dir);
   for(const dest of floors){
    if(dest===f)continue;
    place(lift.x,lift.front,f.y);s.play.visit(f,action);dialogue()[dest.index][2]();
    check(Lift10.active,'activation',f.number,dest.number);
    const l=Lift10.state;
    for(let j=0;j<700&&Lift10.active;j++){
     l.t+=.033;l.tick(.033,{h:0,v:0});
     check(Number.isFinite(P.y)&&Math.abs(l.localY-P.y)<.01,'lift step')
    }
    const stop=dest.lifts.find(t=>t.dir===lift.dir).stop;rides++;
    check(!Lift10.active&&Math.hypot(P.x-stop.x,P.z-stop.z,P.y-stop.y)<.015,'landing',f.number,dest.number);
   }
  }
  if(f.index===floors.length-1)continue;
  for(const x of f.stairs)for(const j of [1,-1])for(const offset of [0,-.55,.55]){
   const list=[[x-1.39+offset,5.33],[x-1.39+offset,-1.571],[x+1.39+offset,-1.571],[x+1.39+offset,5.33]];
   if(j===-1)list.reverse();
   place(...list[0],f.y+(j<0?4.2:0));
   const label='stairs '+x+' / '+j+' / '+offset;
   for(const [u,v] of list.slice(1))if(!walk(u,v,label))break;
   check(Math.abs(P.y-f.y-(j===1?4.2:0))<.036,'stairs height',label,P.y-f.y)
  }
 }
 route('main',[[0,25],[0,6.9]],floors[0].y);
 route('acute',[[-19,27],[-19,6.9],[-19,-6.9],[-22.75,-6.9],[-22.75,-10.4]],floors[0].y);
 route('dock',[[19,-25],[19,-6.9],[6.5,-6.9],[6.5,-10.61]],floors[0].y);
 for(const f of s.floors){
  place(0,4.3,f.y);cam.position.set(P.x,P.y+1.61,P.z);
  Hospital104.update(cam,2);scene.updateMatrixWorld(true);
  let tris=0,draws=0;
  scene.traverseVisible(o=>{if(o.geometry){tris+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1);draws++;check(Number.isFinite(o.geometry.attributes.position.getY(0)),'position',o.name)}});
  console.log(f.number,'floor',tris,'tris',draws,'draws',s.live.join('/'))
 }
}
check(roomCount===135&&rides===36&&steps>=42000,'missing floor, route or lift');
console.log({checks,errors,steps,rides,roomCount});if(errors)process.exitCode=1;
