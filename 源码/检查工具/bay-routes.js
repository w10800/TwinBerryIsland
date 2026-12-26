(()=>{
const errors=[],passes=[],list=[];
sound.enabled=false;introDone();state.peer=null;clearKeys();if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);
const point=()=>[P.x,P.y,P.z].map(v=>+v.toFixed(3));
function walk(x,z,y,check=true){
 let left=()=>hypot(P.x-x,P.z-z),ticks0=0,still=0;
 const start=point(),frames=100+Math.ceil(left()*13.4);
 keys.add('KeyW');
 while(left()>.414&&ticks0++<frames&&still<25){
  const q=left();P.yaw=Math.atan2(x-P.x,P.z-z);state.time+=1/60;seek(1/60);
  if(q-left()<.0008)still++;else still=0
 }
 keys.clear();
 for(let i=0;i<31;i++){state.time+=1/60;seek(1/60)}
 if((left()>.525||abs(P.y-y)>.47||solidAtFoot(P.x,P.z,P.y))&&check){
  const a=solidAtFoot(P.x+sin(P.yaw)*.089,P.z-cos(P.yaw)*.089,P.y);
  errors.push({start,target:[x,y,z],actual:point(),hit:a,ground:surfaceAt(x,z,y)});
  return false
 }
 passes.push(point());return true
}
function route(name,from,...pts){
 place(from[0],from[1],0,0,from[2]??2);let ok=true;
 for(const [x,z,y=2] of pts)if(!walk(x,z,y)){ok=false;break}
 list.push([name,ok,point()])
}
route('海底卧室',[-5,-24.22,1.65],[-5,3,-6.35],[-5,-24.25,1.65]);
route('出海底至 P L 码头西东',[-5,-24.22,1.65],[-1,-29],[-1,-36.4],[2,-38],[3,-42],[7,-45],[7,-64],[11,-85],[11,-112],[11,-126.91],[-9.23,-126.94],[29.7,-127],[11,-127],[11,-112],[11,-86],[7,-64],[7,-45]);
route('东西廊桥',[23,-35],[15,-35],[0,-35],[-14,-35],[-23,-35]);
route('湾顶楼梯到 K2F',[-5,-24.22,1.65],[-9,-27.47],[-14,-27.75],[-14,-46.89,8.8],[-18.05,-46.81,8.8],[-20.82,-44,8.8],[-34,-60.68,8.8],[-35,-65,8.8],[-34.358,-71.46,8.8],[-41.169,-73,8.8],[-41.169,-81.18,8.8],[-41,-85.17,8.8]);
route('K2F 返程',[-35,-65,8.8],[-34,-60.68,8.8],[-20.82,-44,8.8],[-18,-46.8,8.8],[-14,-46.7,8.8],[-14,-27.702]);
route('P2F酒廊',[-14,-46.42,8.8],[-10.471,-46.39,8.8],[-10.56,-33.819,8.8],[-1.57,-33.819,8.8],[4.144,-39.341,8.8]);
route('K前台至电梯',[-44,-55.27,1.67],[-45,-64],[-45,-67.2],[-40.06,-67.122],[-39.984,-72.63],[-41.205,-80.342],[-41,-85.38]);
route('K东街',[-22,-76,1.67],[-31,-76],[-40,-76],[-46,-76],[-57,-76],[-66,-76]);
route('K北出口',[-46,-85.48],[-46,-90],[-46,-94.42]);
route('K天台',[-41,-85.16,95.2],[-38.4,-84.91,95.2],[-38.52,-74.46,95.2],[-46,-74.45,95.2],[-46,-64.5,95.2]);
route('K观景',[-41,-85.16,88.8],[-38.61,-85.16,88.8],[-38.61,-75,88.8],[-46,-75,88.8],[-46,-64.5,88.8]);
route('L柜台',[11,-126.9],[11,-112],[11,-107.22],[4.221,-106.94]);
let anchors=[];
for(const id of ['P','L','crescent','bayLounge','bayGallery','bayView','bayRoof'])for(let i of [0,1]){
 const t=warpSite(id,i);if(!t||blocked(t.x,t.z,t.y)||abs(t.y-entries[id][2])>.25)anchors.push([id,i,t])
}
return JSON.stringify({cases:passes.length+errors.length,list,errors,anchors})
})()
