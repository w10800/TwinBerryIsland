(()=>{
 const M=RiverCity10,failed=[],trips=[],F=n=>+n.toFixed(3);let cases=0,distance=0;
 const check=(v,tag,desc)=>{cases++;if(!v&&failed.length<20)failed.push([tag,desc])};
 const snap=()=>[F(P.x),F(P.y),F(P.z)];
 function walk(line,name){
   const [x,z,y]=line[0];place(x,z,0,-.04,y);
   for(let j=1;j<line.length;j++){
      const [u,v,h]=line[j],a=P.x,b=P.z,n=Math.ceil(hypot(u-a,v-b)/.19);
      for(let k=1;k<=n;k++){
        let X=a+(u-a)*k/n,Z=b+(v-b)*k/n;
        if(!traverseGround(X,Z)||abs(P.y-h)>.32){
          let r=solidAtFoot(X,Z,supportAt(X,Z,P.y));check(false,name,[snap(),F(X),F(Z),r?.kind,r?.x,r?.z]);return
        }
      }
      check(!blocked(P.x,P.z,P.y),name,snap());distance+=hypot(u-a,v-b)
   }
 }
 let floors=0,acts=0;
 for(let b of M.sites){
   const e=b.entry,l=b.levels[0],gate=b.s>0?941:b.x>1100?1203:949;
   const point=(u,v,y)=>[b.x+v*b.s,b.z-u*b.s,y];
   const path=[[gate,b.z,1.71],[e.x,e.z,e.y],point(0,-4.097,l.y),point(6.131,-4.097,l.y)];
   walk(path,b.name);walk([...path].reverse(),b.name+' 出');
   for(let q of b.levels){
      floors++;
      const target=q.target,L0=q.landing,y=q.y;
      const path=[[L0.x,L0.z,y],point(0,-4.097,y),point(0,0,y),[target.x,target.z,y]];
      walk(path,b.name+' '+q.j);
      check(!!safeSite(L0.x,L0.z,y,false,1.36),b.name+' 候梯',q.j);
      check(!!safeSite(target.x,target.z,y,false,1.36),b.name+' 服务',q.j);
   }
   for(let reverse of [0,1]){
      const q=reverse?b.levels.at(-1):l,k=reverse?0:b.floors;
      const p=q.landing;
      place(p.x,p.z,p.yaw,p.pitch,p.y);
      q.lift();$('choice'+k).click();
      let s=Trips.active;
      check(s?.kind==='lift10',b.name+' 开门',reverse);
      if(!s)continue;
      for(let j=0;j<900&&Trips.active;j++){
        state.time+=.042;Trips.tick(.042);if(j%14===0)Trips.cast(state.time,.042)
      }
      check(!Trips.active&&abs(P.y-b.levels[k].y)<.079&&!blocked(P.x,P.z,P.y),b.name+' 下梯',snap());
      trips.push([b.id,reverse,P.y])
   }
 }
 for(let q of M.activities){
   let t=solidAtFoot(q.x,q.z,q.y);
   check(!t,q.label,[q.x,q.y,q.z,t?.kind,t?.x,t?.z]);acts++
 }
 for(let q of M.walks)walk(q.points,q.name+' 行人');
 for(let g of M.pictures){
    g.play();const s=Trips.active;
    for(let j=0;j<9;j++){
      for(let k=0;k<4&&g.config[j]!==0;k++)s.buttons[2][2]();
      s.buttons[1][2]()
    }
    check(g.done,'瓷画完成');Trips.leave(true)
 }
 for(let q of M.activities.filter(a=>a.label.includes('调节喷泉'))){
    q.fn();const s=Trips.active;s.buttons[1][2]();s.buttons[2][2]();Trips.leave(true)
 }
 check(M.squares.every(q=>q.mode===1&&q.power===2),'水景反馈');
 const stats=()=>{let calls=0,tri=0,bytes=0;M.root.traverse(q=>{
    if(!q.isMesh||!q.geometry)return;let g=q.geometry;
    const count=g.attributes.position.count;
    check(Object.values(g.attributes).every(k=>k.array.every(Number.isFinite))&&(!g.index||g.index.array.every(v=>v<count)),'几何',q.name);
    calls++;tri+=Math.round((g.index?.count||count)/3);bytes+=Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(g.index?.array.byteLength||0)
 });return {calls,tri,bytes}};
 const steady=stats();
 for(let b of M.sites)for(let q of b.levels){
    cam.position.set(b.x,q.y+1.623,b.z);for(let cb of detailCallbacks)cb(cam,2,true)
 }
 for(let j=0;j<78;j++)for(let cb of detailCallbacks)cb(cam,2,true);
 const warm=stats();
 const result={cases,failed,distance:F(distance),lifts:trips.length,levels:floors,actions:acts,steady,warm,cached:M.cached};
 return JSON.stringify(result)
})()
