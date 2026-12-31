// The companions and islanders live in the same coordinate system as the architecture.
const boatDock={x:18.787,z:31},cameraV=new V(),scratchV=new V();
game.poi('paddle','湾口皮艇',22,31,'从桨板船屋沿折桥到低平台，按 E 上艇，划出十米点亮岛印。',3);
game.poi('tea','海上茶厅',218,48,'走过东侧水廊，在茶厅面海的长桌边喝一杯茶。',6);
game.poi('float','瑜伽浮台',17,54,'从折桥下水，游泳或划艇前往，在帆篷下休息。');
game.poi('A','草莓主宅',-90,21,'在起居厅看内湾，西廊尽头另有一座落日水院。');
game.poi('E','水上客舍',235,4,'沿东侧带顶水廊到达独立的水屋，露台可看日出。');
game.poi('L','迎宾码头',11,-112,'沿餐厅北侧通廊走到海上，穿过亭子就是码头。');
game.poi('D','落日水院',-240,10,'从主宅西侧出发，走到廊道尽头的小院。');
game.poi('H','桨板船屋',57,15,'朝临海一侧走出船屋，下到水边就可以划艇。');
game.poi('F','戏水会客厅',98,-31,'泳池西侧有木楼梯，走上二层，靠近白色滑梯使用。');
game.poi('P','湾顶餐厅',0,-37,'餐厅南侧临海台阶旁是海底卧室的入口。');
game.poi('cape','岬尖沙滩',2,91,'草莓岬的尽头。和同伴坐在这里看日落。');
game.poi('G','水疗亭',-35,169,'南侧木廊接水疗亭，和温泉分处两个岛岸。');
// New destinations keep a reference to the same mutable record in the atlas.
const bySpot=id=>spotIndex10.get(id);
const playerNames=['大草莓','大蓝莓'];
const roleNow=()=>playerNames[state.seat],peerNow=()=>playerNames[1-state.seat];
function bearing(x,z){return Math.atan2(x-P.x,P.z-z)}
function rangeOf(p){return hypot(P.x-p.x,P.z-p.z)}
function marker(cls){const div=document.createElement('div');div.className='label '+cls;div.hidden=true;$('floatTags').appendChild(div);return div}
function showLabel(tag,x,y,z,active=true){
 if(!active){tag.hidden=true;return}
 const u=cameraV.set(x,y,z).project(cam);
 if(u.z<0||u.z>1||abs(u.x)>.96||abs(u.y)>.93){tag.hidden=true;return}
 tag.hidden=false;tag.style.left=((u.x+1)*50)+'%';tag.style.top=((1-u.y)*50)+'%'
}
let dialogueNPC=null;
function closeTalk(){dialogueNPC=null;$('dialogue').classList.remove('show')}
function speak(npc){
 if(document.pointerLockElement)document.exitPointerLock();
 clearKeys();dialogueNPC=npc;
 npc.said=(npc.said+1)%npc.lines.length;const [msg,id]=npc.lines[npc.said];$('speech').textContent=msg;$('speaker').textContent=npc.name;$('dialogue').classList.add('show');
 $('route').textContent='标记 '+bySpot(id).name;$('route').onclick=()=>{navigateTo(id);closeTalk()};
 $('bye').onclick=closeTalk;chime()
}
function npc(type,name,x,z,yaw,len,lines,role=''){
 const model=makeActor(type,null,role),tag=marker('guideLabel');
 tag.textContent='◌　'+name;scene.add(model.root);
 const n={type,name,model,tag,x,z,y:surfaceAt(x,z),yaw,len,lines,said:-1};
 people.push(n);n.act=game.action(x,n.y,z,3.55,'和'+name.split(' · ')[0]+'说话',()=>speak(n));
 n.act.reach10=()=>n.model.root.visible&&Interaction10.person(n.act,n.model.eyeHeight)
}
npc('guide','小满 · 向导',5.62,-19.73,-2.15,.72,[
 ['想看三叠瀑吗？按 Y 或点云瀑山，去乘缆车。中站水幕后的沙盘能给你指路。','cable'],
 ['餐厅前的木亭里有向下的楼梯。走过地下影院，玻璃卧室就在前面，床边可以躺下来看看鱼。','suite'],
 ['想找瀑布吗？先沿西廊走过书房，再到草莓岬北边的树林里。','falls'],
 ['主宅的泳池边有楼梯，走到三层的罗盘上就可以起飞。想快一点，也能在地图里传送。','lookout'],
 ['西边水院的二层露台最适合看晚霞。按 N 看日落，按 B 可以切换粉霞和紫霞。','terrace'],
 ['两个人去不同的地方，也能一起把六枚印章集齐。东边水屋之间的茶厅很适合会合。','tea']]);
npc('ranger','阿杉 · 山林向导',-121,-25.62,1.08,1.2,[
 ['沿瀑布东侧走，橙旗旁有升降梯。到顶后抓住滑索，落地就能看见秋千。','zip'],
 ['把紫铜标照亮再走暗洞。等石窗完全打开，坐在船上就能拍到一张瀑布照。','cave'],
 ['到中站记得往北走。滑车分两条线，想看海就选望海线，想比弯道就走穿岩隧道。','race'],
 ['两张木秋千都能坐。在林子里找找看，和朋友比比谁荡得远。','woodswing']]);
npc('host','葵 · 汤屋主人',115,-31,2.35,.72,[
 ['竹篱后面是露天汤池，走进水里可以坐下来。黄昏的时候，池面有一层金光。','spring'],
 ['若想换个地方看海，可以去南边的水疗亭。','G']]);
npc('coach','阿浪 · 皮艇教练',49.3,10,-.26,.7,[
 ['沿木桥走到底，在贴着水面的平台上按互动键。划远十米就能得到皮艇印章，按同一个键下船。','paddle'],
 ['折桥往左就是珊瑚观察站。将桌上的三块珊瑚转到合适方向，就能从水下观察窗认鱼了。','coral'],
 ['看见西南边那两面旗子了吗？游到旗子中间，从第一道门开始计时挑战。','park']]);
// Soft contact patches keep moving feet grounded without rebuilding the island shadow map.
const footprintCanvas=document.createElement('canvas');footprintCanvas.width=footprintCanvas.height=64;
const brush=footprintCanvas.getContext('2d'),feather=brush.createRadialGradient(32,32,0,32,32,32);
feather.addColorStop(0,'#062420c7');feather.addColorStop(.5,'#092f2a66');feather.addColorStop(1,'#002a2000');
brush.fillStyle=feather;brush.fillRect(0,0,64,64);
const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(footprintCanvas),transparent:true,opacity:.55,depthWrite:false});
function diskShadow(){
 const sh=new T.Mesh(new T.PlaneGeometry(1.18,.87).rotateX(-PI/2),shadowMat);
 scene.add(sh);return sh
}
people.forEach(n=>n.ground=diskShadow());
const friendGround=diskShadow();
const partnerModels=[playerSlot103('red'),playerSlot103('blue')];
for(let a of partnerModels){scene.add(a.root);a.root.visible=false}
const boats=[makeCanoe('#e46a41'),makeCanoe('#3b87cb')];
for(let b of boats)scene.add(b.root);
const peerTag=marker('friend'),buddy={x:0,y:0,z:0,yaw:0,fresh:true};
const tagText=document.createElement('div'),bubble=document.createElement('span');
bubble.className='talk';peerTag.append(bubble,tagText);
let seenChat='',myBoat={x:boatDock.x,z:boatDock.z,yaw:-PI*.48},dockBoat={...myBoat};
function setSeat(s){
 if(s!==state.seat&&s===1&&!state.started&&rangeOf({x:1.523,z:-23.619})<1)place(2.42,-20.36,.17,-.048);
 state.seat=s;$('myFruit').setAttribute('href',s?'#blue':'#red');$('name').textContent=roleNow();
 dockBoat={x:boatDock.x,z:s?33.3:30,yaw:-1.36};if(!state.boat&&!state.paddled)myBoat={...dockBoat}
}
setSeat(0);
function standDown(){
 if(!state.boat)return;
 state.boat=false;forcedView=null;stopMotion();
 const a=myBoat.yaw;
 const pier=rangeOf(dockBoat)<1.43?warpSite('paddle'):null;
 if(pier){P.x=pier.x;P.z=pier.z}
 else for(let i of [1,-1,0,2]){
 const x=P.x+1.31*sin(a+PI*.5*i),z=P.z-1.31*cos(a+PI*.5*i);
 if(!blocked(x,z,surfaceAt(x,z))){P.x=x;P.z=z;break}}
 P.y=surfaceAt(P.x,P.z);state.swim=P.y<-.12;toast('已下艇 · 靠近皮艇可以再次登艇',2.2)
}
function boardBoat(){
 if(state.boat||game.subsea())return;
 stopMotion();state.boat=true;state.paddled=true;
 P.x=myBoat.x;P.z=myBoat.z;P.y=-.65;P.yaw=myBoat.yaw;P.pitch=-.26;toast('沿视线划行，转动视角掌舵。互动键下艇。')
}
const rideBoat=game.action(myBoat.x,0,myBoat.z,3.35,'登上皮艇',boardBoat);
game.action(22,.51,31,2.55,()=>rangeOf(myBoat)<4.52?'登上皮艇':'召回皮艇',()=>{
 if(rangeOf(myBoat)<4.52)boardBoat();else{myBoat={...dockBoat};chime();toast('皮艇已停靠在下水台旁。')}
});
function boatCanGo(x,z){
 if(!inLagoon(x,z)||coast(x,z)<1.48||game.bayObstructed?.(x,z))return false;
 if(abs(x-17)<5.9&&abs(z-54)<4.7)return false;
 if(z<38&&z> -20&&x<-8&&x>-44)return false;
 if(surfaceAt(x,z,.1)>=.01)return false;
 // Both sides of the bow test the local post, hull and paddleboard shapes.
 for(let l of [-1.18,0,1.247]){
   const u=x+l*sin(myBoat.yaw),v=z-l*cos(myBoat.yaw);
   if(solidAtFoot(u,v,-.324,l?.272:.436,1.082))return false;
   if(surfaceAt(u,v,.12)>.09)return false
 }
 return true
}
const guideFeet10=Pedestrian10.shadows(scene,16,'向导 · 双足接触');
// Pose interpolation only. Movement, collisions and jump eligibility remain
// authoritative on the moving player's device. Holding a packet must not
// freeze a leg in mid-kick or restart the kick when that packet is repeated.
function peerKick104(){
 let previous=null,remaining=0,stamp=0,target=0,amount=0;
 return (p,now)=>{
   if(!p||p.mode!=='跳跃'||!(p.second>0)){
     previous=null;remaining=target=amount=0;return 0
   }
   const measurement=clamp(p.second,0,.29);
   const at=Math.min(now,p.received104??now);
   if(!previous||p.warp!==previous.warp||measurement>amount+.093){
     remaining=Math.max(0,measurement-(now-at)/1000);
     stamp=now;target=at+1000*measurement
   }else{
     const dt=Math.max(0,(now-stamp)/1000);
     if(measurement<amount-.0005)target=at+1000*measurement;
     const drift=(target-now)/1000-(remaining-dt);
     // Catch up gradually with newer packets, never rewind an arm.
     remaining=Math.max(0,remaining-dt+clamp(drift,-dt*.35,dt*.19))
   }
   previous=p;amount=measurement;stamp=now;return remaining
 }
}
const partnerKick104=peerKick104();
function actorsUpdate(t,dt){
 guideFeet10.reset();
 Outfit9.update();
 let time=t+state.timeDiff||t;
 for(let [i,n] of people.entries()){
  const r=rangeOf(n);
  if(n.patrol==null)n.patrol=time*.47+i;
  // Walk the short path while the visitor is away. Pause before greeting,
  // so the ground, dialogue range and the speaking face all stay together.
  const wander=clamp((r-6.45)/2.69,0,1);
  // Wait at a viewpoint for a while, then resume along exactly the
  // same checked path. The dialogue and collision follow the adult.
  const breakTime=(time+i*17.83)%(19.641+1.284*(i%6));
  const duty=clamp((breakTime-2.85)/1.17,0,1)*clamp((19.641+1.284*(i%6)-breakTime)/1.37,0,1);
  const cruising=dialogueNPC===n?0:wander*wander*(3-2*wander)*duty;
  n.patrol+=dt*.47*cruising;
  const w=n.patrol;
  const x=n.x+n.len*sin(w),z=n.z+.22*cos(w),d=rangeOf({x,z}),y=surfaceAt(x,z,1.65);
  n.act.x=x;n.act.z=z;n.act.y=y;n.model.root.position.set(x,y,z);
  const moving=Math.atan2(n.len*cos(w),-.22*sin(w));
  const meet=Math.atan2(P.x-x,P.z-z);
  // A guide returning to their post faces the scenery. Only a real
  // approach or conversation warrants turning toward a visitor.
  const close=dialogueNPC===n||d<5.28||n.watching&&d<6.32;
  if(close&&!n.watching&&d>2.14&&dialogueNPC!==n&&time>(n.nextHello??-1)){
     n.helloUntil=time+1.578;n.nextHello=time+16.34+i*.81
  }
  n.watching=close;
  const resting=n.yaw+shortAngle(moving-n.yaw)*cruising;
  const facing=close?meet:resting;
  const root=n.model.root;
  if(!root.visible)root.rotation.y=facing;
  const gap=shortAngle(facing-root.rotation.y);
  root.rotation.y+=clamp(gap*(1-Math.exp(-5.77*dt)),-dt*3.38,dt*3.38);
  n.model.root.visible=!game.subsea()&&d<(fxPreference==='light'?33:62);
  n.ground.position.set(x,y+.014,z);n.ground.visible=n.model.root.visible;
  if(n.model.root.visible){
   const height=(y+n.model.eyeHeight-cam.position.y);
   const look=close?clamp(Math.atan2(height,max(.44,d)),-.403,.39):0;
   let pace=.47*hypot(n.len*cos(w),.22*sin(w))*cruising;
   const wave=close&&!dialogueNPC&&d>2.051&&abs(gap)<.93&&time<n.helloUntil;
   const gait=Pedestrian10.pose(n,i,time,x,y,z,n.model.root.rotation.y,n.model.scale,
        Pedestrian10.style(n.type),(i*.38197)%1,pace);
   Pedestrian10.sync(n.model,gait);
   const aim=close?shortAngle(meet-root.rotation.y):0;
   n.model.pose(time,pace,wave,'',look,dialogueNPC===n,0,aim);
   Pedestrian10.finish(n.model,gait,!close,!wave&&!dialogueNPC);
   guideFeet10.draw(gait,false)
  }
  showLabel(n.tag,x,y+2.24,z,d<12&&d>.7&&!game.subsea()&&!dialogueNPC)
 }
 guideFeet10.flush();
 const peer=state.peer;
 for(let i=0;i<2;i++){
  partnerModels[i].root.visible=false;boats[i].root.visible=false;
  for(let a of Object.values(fleets[i]))a.root.visible=false
 }
 const my=boats[state.seat];my.root.visible=!game.subsea();
 my.root.position.set(myBoat.x,0,myBoat.z);my.root.rotation.y=PI-myBoat.yaw;my.pose(t,state.boat?state.speed:0,state.boat);
 rideBoat.x=myBoat.x;rideBoat.z=myBoat.z;
 friendGround.visible=false;ownPose(time);
 wakeFX[state.seat](t,state.travel==='foil',P.x,P.z,P.yaw,state.speed);
 if(!peer)wakeFX[1-state.seat](t,false);
 const kick104=partnerKick104(peer,performance.now());
 if(!peer){buddy.fresh=true;peerTag.hidden=true;return}
 const avatar=partnerModels[1-state.seat],b=boats[1-state.seat],f=buddy.fresh||peer.warp!==buddy.warp||hypot(buddy.x-peer.x,buddy.z-peer.z)>8?1:1-Math.exp(-dt*17);buddy.fresh=false;buddy.warp=peer.warp;
 for(let key of ['x','y','z'])buddy[key]+=(peer[key]-buddy[key])*f;
 buddy.yaw+=shortAngle(peer.yaw-buddy.yaw)*f;
 const {x,y,z,yaw}=buddy,d=hypot(x-P.x,z-P.z,y-P.y),same=(P.y<-2.2)===(y<-2.2)&&!Trips.hiddenPeer()&&permitted9(x,y,z)&&permitted9(P.x,P.y,P.z);
 wakeFX[1-state.seat](t,same&&peer.mode==='电动冲浪板',x,z,yaw,peer.speed);
 positionRider(1-state.seat,x,peer.boat?.304-.49*avatar.scale:y,z,yaw,peer.mode,peer.speed,time,peer.wave,same&&d>(peer.mode==='候车'?.536:.68),peer.bank||0,peer.open??3,kick104?7.56-(.29-kick104)*19.64:peer.vy||0,kick104,peer.kickFrom||0);
 if(avatar.root.visible&&!peer.mode){friendGround.position.set(x,y+.047,z);friendGround.visible=true}
 if(peer.boat||peer.parked){
 b.root.visible=same;b.root.position.set(peer.boat?x:peer.bx,0,peer.boat?z:peer.bz);b.root.rotation.y=PI-(peer.boat?yaw:peer.byaw);b.pose(time,peer.speed,peer.boat);
   if(peer.boat&&same){
    avatar.root.position.y+=b.body.position.y;
    avatar.root.position.x-=.079*sin(avatar.root.rotation.y);avatar.root.position.z-=.079*cos(avatar.root.rotation.y);
    avatar.rowWith(b.paddle)
   }
 }
 if(seenChat!==peer.seq&&peer.chat){seenChat=peer.seq;toast(peerNow()+'　'+peer.chat,3.5);tone(780)}
 bubble.hidden=!peer.chat;bubble.textContent=peer.chat;
 const activity=peer.mode==='飞行翼'?'喷射背包':peer.mode;
 tagText.textContent=peerNow()+' · '+Math.round(d)+' m'+(activity?'　'+activity:'');
 showLabel(peerTag,x,y+(peer.boat?2.7:peer.mode==='飞行翼'?3.56:2.36),z,same&&d>.6&&d<75)
}


// Three optional quiet activities with a shared sightline for two visitors.
function relax(x,y,z,yaw,title,hint,span){
 game.action(x,y,z,span,title,()=>{
  const a={...P},side=state.seat?1:-1;
  game.ride(7,(u,p)=>{
   let q=clamp(min(1-u,u)*5,0,1);q=q*q*(3-2*q);
   p.x=a.x+(x+.52*side*cos(yaw)-a.x)*q;
   p.z=a.z+(z+.52*side*sin(yaw)-a.z)*q;
   p.y=a.y+(y-.57+.041*cos(u*4*PI)-a.y)*q;
   p.yaw=a.yaw+(shortAngle(yaw-a.yaw)+.14*sin(u*2*PI))*q;
   p.pitch=a.pitch+(-.025+.078*sin(u*PI)-a.pitch)*q
  },()=>tone(523,.51,.07),hint)
 })
}
relax(18.57,.52,56.2,PI-.16,'坐下听浪','瑜伽浮台 · 听浪',3.3);
relax(180.6,2,26.6,PI/2,'坐一会儿，喝杯茶','海上茶厅 · 小憩',3.9);
relax(1.75,groundY(1.75,91),91,-1.02,'坐下看落日','草莓岬 · 海风',4.25);
