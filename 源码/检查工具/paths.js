(()=>{
const out=[],fmt=n=>+n.toFixed(2);
function route(id,data,way=1){
 const s=byId[id]||{x:0,z:0,rotation:0},at=(u,v)=>local(s,u,v);
 let [x,z,y]=data[0];state.ride=null;state.modal='';keys.clear();place(...at(x,z),0,0,y);
 for(let [u,v,goal] of data.slice(1)){
  let [a,b]=at(u,v),dist=hypot(a-P.x,b-P.z);
  if(dist<.001)continue;
  P.yaw=bearing(a,b);
  let old={...P},stuck=0,low=1e3;
  const tick=1/60;
  keys.add('KeyW');
  for(let i=0;i<(dist/pace.walk+.37)*60;i++){
   let prev={...P};seek(tick);if(hypot(P.x-a,P.z-b)<.087)break;
   if(hypot(P.x-prev.x,P.z-prev.z)<.001){if(stuck++>3)break}else stuck=0
  }
  keys.clear();stopMotion();
  let error=hypot(P.x-a,P.z-b),ok=error<.21&&abs(P.y-goal)<.204;
  let stops=[];
  if(!ok){
   let X=P.x+.049*sin(P.yaw),Z=P.z-.049*cos(P.yaw),h=supportAt(X,Z,P.y);
   stops=(walls.get(locKey(X,Z))||[]).filter(r=>P.y<r.top-.012&&P.y+1.8>r.bottom&&hit(r,X,Z,.32)).map(r=>[r.kind,...project(s,r.x,r.z).map(fmt),fmt(r.bottom),fmt(r.top),fmt(2*r.w),fmt(2*r.d)]);
   stops.unshift(['height',fmt(h),'obstruction',solidAtFoot(X,Z,max(h,P.y))?.kind,'rock',fmt(stoneTop(X,Z,.23))])
  }
  out.push([id,u,v,goal,ok?'yes':'NO',...project(s,P.x,P.z).map(fmt),fmt(P.y),...stops.slice(0,4)]);
  if(!ok)place(a,b,P.yaw,0,goal)
 }
}
let trials={
 A:[[27.76,16.85,2],[27.76,2.51,7.86],[25.44,2.51,7.86],[25.44,-10.23,7.86],[6.81,-10.23,7.86],[6.81,-11.97,7.86],[-6.81,-11.97,13.42],[-6.81,-9.53,13.42],[0,-9.53,13.42],[0,7.15,13.42]],
 D:[[14.88,-5.35,2],[16.4,-5.35,2],[16.4,8.33,7.61],[0,8.33,7.61]],
 F:[[14.44,16.97,2],[14.44,7.48,7.48],[-9.85,7.48,7.48]],
 summit:[[-148,-68.61,78],[-144.76,-68.61,78],[-144.76,-71.785,78],[-135.266,-71.785,82],[-134.43,-71.785,82],[-134.43,-68.119,82],[-132.41,-68.119,82]],
 midHall:[[-166.37,-51.547,44],[-166.068,-51.147,44],[-166.068,-57.127,44],[-153.19,-57.127,44],[-153.19,-59.214,44],[-146.05,-59.214,44],[-146.05,-63.693,44],[-141.12,-63.693,44]],
 caveDock:[[-143.44,-24.57,1.62],[-138.742,-24.57,1.62],[-138.742,-28.456,2]],
 coral:[[33,25,2],[33,31,2],[33.6,31,2],[33.6,34.02,2],[36.86,34.02,2]],
 downhill:[[-169.467,-11.094,4],[-169.467,-15.88,4],[-166.61,-15.88,4],[-165.477,-15.88,4],[-164,-15.88,4]],
 cable:[[-164,-8.742,1.622],[-164,-15.88,4]],
 bay:[[-23.92,62,.56],[-31.36,62,4.49]],
 sub:[[-5,-24.4,1.65],[-5,3.06,-6.35]],
 pier:[[31,31,2],[22,31,.51]]
};
for(let [id,path] of Object.entries(trials)){route(id,path);route(id,path.slice().reverse())}
place(3,-24.6,0,0);let base=P.y,apex=P.y,h=[];
jumpQueue=.18;for(let i=0;i<72;i++){seek(.01667);apex=max(P.y,apex);if(i%10===0)h.push(fmt(P.y))}
return JSON.stringify({solids:bounds.length,palms:architecture.crowns.length,jump:[fmt(apex-base),h],cases:out.length,failed:out.filter(a=>a.includes("NO"))});
})()
