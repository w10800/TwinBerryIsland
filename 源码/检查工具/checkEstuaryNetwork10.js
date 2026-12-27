(()=>{
 // The ordinary work district, the original river connector and two
 // simultaneous arrivals. Only transient actors are parked during walking.
 const M=IslandLines10,G=Connections10,net=M.survey(),A=EstuaryTown10;
 const ids=A.links.map(a=>a.id),before={...P},saved={...state},failed=[],journeys=[];
 const camera=cam.position.clone(),enabled=sound.enabled;
 const dynamic=['traffic','road','guests','greenway','liner','coastRide','riverRide'],movers=dynamic.map(k=>partial9[k]);
 const n=x=>Number.isFinite(x)?+x.toFixed(3):String(x),xyz=p=>p&&[n(p.x),n(p.y),n(p.z)];
 let spawns=0,pairs=0,walk=0,steps=0,transfers=0,reached=0;
 const expect=(yes,...msg)=>{if(!yes&&failed.length<30)failed.push(msg);return yes};
 const names=id=>id==='wardwork'||id.startsWith('sq')||id.startsWith('pb')||id.startsWith('pearl');
 function reset(){
    clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
    G.cancel();stopMotion();state.peer=null;state.travel='';state.boat=false;state.nav=''
 }
 function traverse(edge){
    const {from,to,points}=edge;
    expect(edge.metres>.19&&M.gap(from,to)>.18&&points.length>=2,'重合边',from.id,to.id,n(edge.metres));
    place(from.x,from.z,0,0,from.y);stopMotion();walk++;
    for(let i=1;i<points.length;i++){
       const a=points[i-1],b=points[i],parts=Math.ceil(M.gap(a,b)/.142);
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
       for(let j=1;j<=parts;j++){
          const t=j/parts,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t;
          const clear=traverseGround(x,z);steps++;
          if(!clear||abs(P.y-y)>.268||!grounded){
             const w=solidAtFoot(x,z,supportAt(x,z,P.y),.266,1.822,false);
             expect(false,'路径',from.id,to.id,i,n(x),n(z),n(y),n(P.y),w?.kind||w,w?.x,w?.z);return
          }
       }
    }
 }
 function follow(a,b,slot){
    reset();state.seat=slot;
    const p=warpSite(a,slot),goal=M.station(b);
    if(!expect(p&&goal,'传送点',a,b,slot))return;
    place(p.x,p.z,p.yaw,p.pitch,p.y);cam.position.set(P.x,P.y+1.612,P.z);
    if(!expect(G.start(b),'指引',a,b))return;
    if(!expect(!G.active?.plan.services.length,'应可直接步行',a,b))return;
    let t=0,stuck=0,length=0;
    while((G.active||state.nav)&&++t<8800){
       cam.position.set(P.x,P.y+1.612,P.z);G.update();
       if(!G.active&&!state.nav)break;
       const aim=G.target()||M.objective(state.nav);
       if(!expect(aim,'无目标',a,b))return;
       const x=P.x,z=P.z;
       P.yaw=Math.atan2(aim.x-x,z-aim.z);keys.add('KeyW');state.time+=.041;seek(.041);
       const d=hypot(P.x-x,P.z-z);length+=d;stuck=d<.015?stuck+1:0;
       if(stuck>32){
          const X=P.x+.134*sin(P.yaw),Z=P.z-.134*cos(P.yaw),w=solidAtFoot(X,Z,supportAt(X,Z,P.y),.277,1.822);
          expect(false,'停步',a,b,slot,G.active?.index,G.active?.cursor,xyz(P),xyz(aim),w?.kind||w,w?.x,w?.z);return
       }
       if(!G.active&&M.gap(P,goal)<1.882&&abs(P.y-goal.y)<.78)break
    }
    expect(t<8800&&M.gap(P,goal)<3.285&&abs(P.y-goal.y)<1.23,'指引未到',a,b,slot,t,xyz(P),xyz(goal));
    journeys.push([a,b,slot,Math.round(length)])
 }
 try{
    for(let id of dynamic)if(partial9[id])partial9[id]=null;
    reset();state.joined=false;sound.enabled=false;
    const components=new Set(['wardwork']);
    for(let id of components)for(let e of net.stops.get(id)?.edges||[])if(!e.line&&names(e.to.id))components.add(e.to.id);
    const full=net.stops.has('pearlAquarium10');
    if(full){
       for(let id of ['pearlCruiseSouth','pearlAquarium10','pbD2','pearlCruiseNorth','pearlSouthArch']){
          expect(components.has(id),'沿岸网络',id);
          const p=M.find('sqWalk10',M.station(id));expect(p&&!p.direct&&p.metres>120,'江岸指引',id);
          transfers++
       }
    }
    for(const id of ids){
       const q=net.stops.get(id),lot=A.lots.find(b=>b.id===id);
       if(!expect(components.has(id)&&q,'接驳点',id))continue;
       if(lot)expect(M.gap(q,lot.entry)<.01&&abs(q.y-lot.y)<.04,'门口',id);
       const first=warpSite(id,0);
       if(!expect(first,'第一人',id))continue;
       state.peer={...first,boat:false,mode:'步行'};
       const second=warpSite(id,1);
       if(expect(second,'第二人',id)){
          expect(M.gap(first,second)>.81&&M.gap(q,second)<2.32&&abs(first.y-second.y)<.214,'双人落点',id,xyz(first),xyz(second));
          spawns+=2
       }
       state.peer=null;
       for(let d of [...ids,'wardwork'])if(d!==id){
          const p=M.find(d,q);
          expect(p&&!p.direct&&!p.services.length&&p.legs.every(e=>e.points?.length>1),'室外路径',id,d);pairs++
       }
       reached++
    }
    for(let e of net.walks)if([e.from,e.to].some(p=>p.id.startsWith('sq')||p.name==='空港工场 · 西街北口'||p.name==='榕湾桥 · 西林径入口'))traverse(e);
    if(full){
       const direct=M.find('sqC1',M.station('pearlCruiseSouth'));expect(direct.metres<1200,'西林径应当缩短步行',direct.metres);
       follow('sqB2','pearlCruiseSouth',0);
       follow('pearlCruiseSouth','sqC1',1)
    }
    for(let [i,id]of ids.entries())follow(i%2?id:'wardwork',i%2?'wardwork':id,i%2);
    for(let [a,b,slot]of [['sqC1','sqC4',1],['sqA1','sqWalk10',0],['sqWalk10','sqB3',1],['sqB2','sqB1',0]])follow(a,b,slot);
    expect(reached===9&&spawns===18&&walk>26&&steps>16033,'检查密度',reached,spawns,walk,steps)
 }finally{
    reset();
    for(let j=0;j<dynamic.length;j++)if(movers[j])partial9[dynamic[j]]=movers[j];
    Object.assign(state,saved);sound.enabled=enabled;place(before.x,before.z,before.yaw,before.pitch,before.y);
    cam.position.copy(camera)
 }
 return {failed,walk,steps,spawns,reached,pairs,transfers,journeys}
})()
