(()=>{
 const area=BlockLife10,failed=[],status=[];
 let cases=0,metres=0,steps=0,contacts=0;
 const check=(ok,...tag)=>{cases++;if(!ok&&failed.length<38)failed.push(tag)};
 const before={...P},initial={seat:state.seat,joined:state.joined,peer:state.peer,started:state.started,travel:state.travel};
 const previous=Trips.book.neighbourhoodPutt10,at=(x,z)=>surfaceAt(x,z,1.79);
 const oldSound=sound.enabled;
 function go(q){
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   place(q.x,q.z,0,-.089,at(q.x,q.z));discover()
 }
 function walk(label,...points){
   let [x,z]=points[0];go({x,z});
   for(let [u,v] of points.slice(1)){
     const l=hypot(u-x,v-z),n=Math.ceil(l/.088);
     for(let i=1;i<=n;i++){
       const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
       steps++;
       if(!traverseGround(a,b)){
         const o=solidAtFoot(a,b,supportAt(a,b,P.y));
         check(false,label,a,b,o?.kind||o);return
       }
     }
     metres+=l;x=u;z=v
   }
   check(true,label)
 }
 function push(x,z){
   const s=area.current,p=area.green;
   Trips.lens(15,.022);
   const q=new V(p.x+x,p.feet+.049,p.z+z).project(cam);
   check(abs(q.x)<1&&abs(q.y)<1,'球洞超出可见范围',s.index,q.x,q.y);
   s.tap(q.x,q.y);const prev=s.total;
   Trips.press('Space');check(s.total===prev+1,'挥杆',prev,s.total);
   Trips.press('Space');check(s.total===prev+1,'球在滚动时重复挥杆');
   for(let i=0;i<300&&(s.rolling||s.intermission);i++)Trips.tick(.022);
   check(!s.rolling&&!s.intermission,'球未停下',s.index)
 }
 function play(){
   const a=area.holes;
   push(a[0].x,a[0].z);check(area.current.index===1,'直线进洞');
   push(0,-.4);push(a[1].x,a[1].z);check(area.current.index===2,'绕行花圃');
   push(0,.33);push(a[2].x,a[2].z);
   check(area.current.done&&area.current.total===5&&area.current.sunk===3,'三洞总分',area.current.scores);
   return JSON.parse(JSON.stringify(Trips.net()))
 }
 try{
   state.started=true;state.seat=0;state.joined=false;state.travel='';state.peer=null;sound.enabled=false;
   clearKeys();
   check(area.pods.length===8,'住宅楼服务柜');
   check(area.sites.length===4,'步行街地图点');
   for(let id of area.sites)for(let seat of [0,1]){
     const other=warpSite(id,1-seat);
     state.peer=other;
     const p=warpSite(id,seat),target=Trips.placeList[id];
     if(p){go(p);check(area.actions.includes(state.nearest),'落地就有可用服务',id,seat,state.nearest?.label)}
     check(other&&p&&hypot(other.x-p.x,other.z-p.z)>1.22,'两人同时落地安全距离',id,seat);
     state.peer=null;
     check(p&&abs(p.y-target.y)<.042&&hypot(p.x-target.x,p.z-target.z)<1.74&&!blocked(p.x,p.z,p.y),'传送落点',id,seat,p)
   }
   for(let a of area.actions){
     check(!solidAtFoot(a.x,a.z,at(a.x,a.z)),'交互位置受阻',a.label);
     go(a);
     check(state.nearest===a,'交互重叠',a.label,state.nearest?.label);
     contacts++
   }
   for(let p of area.pods){
     const h=Quarters9.homes.find(q=>q.code===p.code);
     check(h&&!blocked(h.x,h.z,h.y),'服务柜挡住宅门',p.code);
     go({x:p.x,z:p.z+1.243});interact();
     check($('choice0')&&$('heading').textContent.includes('服务柜'),'柜门菜单',p.code)
   }
   walk('住宅南北通路',[527,-714.42],[527,-694.81]);
   walk('路边到取餐窗',[553.902,-500],[553.902,-527.31],[553.238,-529.44],[553.238,-534.58],[554.36,-534.58]);
   walk('寄取站至旧巷',[565.925,-536.32],[565.925,-534.244],[573.881,-534.244],[577,-534.244]);
   walk('老巷通行',[577,-543.52],[577,-508.547]);
   walk('推杆园到亲子廊',[521.293,-698.54],[527,-698.54],[527,-705.691],[533.12,-705.691],[533.12,-709.355]);
   const sr=area.actions.find(a=>a.label.includes('亲子廊下'));
   if(sr){
     go(sr);interact();check(Trips.active?.kind==='blockBench','亲子座椅');
     if(Trips.active){Trips.tick(.6);Trips.press('KeyC');Trips.lens(14,.01);Trips.press('KeyE')}
     check(!Trips.active,'座椅起身')
   }
   const horse=area.actions.find(a=>a.label.includes('木马'));
   go(horse);interact();check(Trips.active?.kind==='rocking','木马');
   if(Trips.active){Trips.press('Space');Trips.tick(.17);Trips.lens(17,.017);Trips.press('KeyE')}
   check(!Trips.active,'木马结束');
   go(Trips.placeList.hoodPutt);interact();$('choice0')?.click();
   check(area.current,'球场入口');
   if(!area.current)return JSON.stringify({failed,cases});
   const s=area.current,a0=s.angle,p0=s.power;
   Trips.press('KeyQ');check(s.angle<a0,'左转');
   Trips.press('KeyR');check(abs(s.angle-a0)<.001,'右转');
   Trips.press('KeyF');check(s.power!==p0,'力度');
   const invite=JSON.parse(JSON.stringify(Trips.net()));
   check(invite.kind==='blockPutt10'&&invite.id>0,'邀请包');
   const result=play();
   check(result.done===1&&result.score===5&&result.points===3,'第一席完赛');
   status.push(result.score);Trips.press('KeyE');
   state.seat=1;state.joined=true;
   state.peer={x:area.green.x-.641,z:area.green.z+7.034,y:1.711,yaw:0,pitch:0,speed:0,trip:invite};
   check(Trips.canJoin()&&Trips.join()&&area.current?.token===invite.id,'第二席加入');
   if(area.current){
     state.peer.trip=result;Trips.tick(.05);
     Trips.press('KeyC');const other=play();
     status.push(other.score);
     check(area.current.other?.done&&area.current.other.score===other.score,'对手计分',area.current.other);
     const msg=$('sessionHint').textContent;
     check(msg.includes('平局'),'平局提示',msg);
     state.peer.trip={...result,score:8};Trips.tick(.041);
     check($('sessionHint').textContent.includes('本局领先 3 杆'),'我方领先');
     state.peer.trip={...result,score:4};Trips.tick(.041);
     check($('sessionHint').textContent.includes('同伴领先 1 杆'),'对手领先');
     state.peer.trip=result;Trips.press('KeyE')
   }
   check(!Trips.active&&!Trips.canJoin(),'完赛后不能加入旧比赛');
   check(Trips.book.neighbourhoodPutt10===5,'个人最佳');
   state.peer=null;state.joined=false;state.seat=0;
   area.startPutt();
   for(let i=0;i<18;i++){
     const q=area.current;
     q.power=3;
     // Aim at the near rail. A six-stroke miss must advance even if a
     // player tries the same stroke and never moves more than a few cm.
     q.angle=PI;
     Trips.press('Space');
     for(let j=0;j<120&&(q.rolling||q.intermission);j++)Trips.tick(.033);
     check(!q.rolling&&!q.intermission&&abs(q.body.z)<area.green.depth*.5,'触边停稳',i,q.body);
     if(i%6===5)check(q.total===7*(1+((i/6)|0)),'六杆封顶',q.total)
   }
   check(area.current.done&&area.current.total===21,'三洞封顶');
   check(Trips.book.neighbourhoodPutt10===5,'未进洞不刷新最佳');
   Trips.press('KeyE');
   check(!Trips.active&&!blocked(P.x,P.z,P.y),'退场可走');
   check(area.root.children.length>0,'街角未生成');
   area.root.traverse(o=>{
     if(!o.geometry)return;
     check(o.geometry.attributes.position.array.every(Number.isFinite),'非有限顶点',o.name)
   })
 }finally{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   if(previous==null)delete Trips.book.neighbourhoodPutt10;else Trips.book.neighbourhoodPutt10=previous;
   Trips.store();clearKeys();sound.enabled=oldSound;
   Object.assign(state,initial);place(before.x,before.z,before.yaw,before.pitch,before.y);optics.reset()
 }
 return JSON.stringify({failed,cases,contacts,metres:Math.round(metres),steps,status})
})()
