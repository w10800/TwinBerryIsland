const tally={rides:0,stops:0,dual:0,entries:0,doors:0,old:0,served:0,devices:0,books:0,rests:0,shops:0,items:0,trails:0,metres:0,frames:0,issues:[]};
const check104=(v,...tags)=>{if(!v)tally.issues.push(tags);return v};
const here=(p)=>place(p.x,p.z,0,-.066,p.y);
const step=()=>{Trips.tick(.04);Trips.lens(state.time,.04);check104(Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov),'lens')};
for(let site of places){
 for(const a of site.actions){
    here(a);discover();check104(state.nearest===a,site.id,a.label,'original priority',state.nearest?.label);
    check104(!solidAtFoot(a.x,a.z,a.y,.38,1.864,false),site.id,'former position',a.label);tally.old++
 }
}
for(let o of A.towers){
 let stops=0;
 for(let r of o.levels){
   const p=r.stop;here(p);discover();
   check104(abs(surfaceAt(p.x,p.z,p.y)-p.y)<.02&&!solidAtFoot(p.x,p.z,p.y,.391,1.88,false),r.id,'landing');
   const landing=state.nearest;
   if(!check104(landing?.label.includes('座电梯'),r.id,'menu missing'))continue;
   landing.fn();
   if(!check104(Trips.list?.length===o.levels.length,r.id,'list',Trips.list?.length))continue;
   const next=(r.n+1)%o.levels.length,goal=o.stops[next],button=Trips.list[next];
   check104(button.dataset.tower104===o.levels[next].id,r.id,'order');
   button.onclick();const s=Lift10.state;
   if(!check104(s?.stops.length===o.levels.length&&s.to===next+1,r.id,'ride'))continue;
   const phases=new Set();let door=0;
   for(let i=0;Lift10.active&&i<920;i++){
      Trips.tick(.051);if(i%65===0&&Lift10.active)Trips.lens();
      phases.add(s.phase);door=max(door,s.door);tally.frames++
   }
   check104(!Lift10.active&&s.finished&&abs(P.y-goal.y)<.018&&hypot(P.x-goal.x,P.z-goal.z)<.02&&!solidAtFoot(P.x,P.z,P.y),r.id,'exit');
   check104(door>.978&&['enter','cruise','exit'].every(k=>phases.has(k)),r.id,'phases');
   tally.doors+=Number(door>.978);tally.rides++;tally.stops++;stops++;
 }
 const q=o.stops[1];here(o.stops[0]);state.peer={...q,mode:'步行'};
 if(A.go(o,2)){
    for(let k=0;Lift10.active&&k<801;k++)Trips.tick(.055);
    check104(abs(P.y-q.y)<.03&&hypot(P.x-q.x,P.z-q.z)>1.185&&!solidAtFoot(P.x,P.z,P.y),o.id,'dual landing');
    tally.dual++
 }else check104(false,o.id,'dual refused');state.peer=null
}
function routes(r){
 const step=.149,N=151,W=N*N,X=i=>r.x+(i%N-75)*step,Z=i=>r.z+(Math.floor(i/N)-75)*step;
 const cell=p=>Math.round((p.x-r.x)/step+75)+N*Math.round((p.z-r.z)/step+75);
 const pad=new Int32Array(W),Q=new Int32Array(W),start=cell(r.stop);
 const obs=new Set();
 for(let i=-10;i<=10;i+=5)for(let j=-10;j<=10;j+=5)for(let b of walls.get(locKey(r.x+i,r.z+j))||[])if(b.kind!=='slab'&&b.top>r.y+.022&&b.bottom<r.y+1.84)obs.add(b);
 for(let b of obs){
    const w=abs(b.c)*b.w+abs(b.s)*b.d+.441,d=abs(b.s)*b.w+abs(b.c)*b.d+.441;
    for(let j=max(0,Math.floor(75+(b.z-d-r.z)/step));j<N&&Z(j*N)<=b.z+d;j++)
    for(let i=max(0,Math.floor(75+(b.x-w-r.x)/step));i<N&&X(i)<=b.x+w;i++)
       if(hit(b,X(i),Z(j*N),.347))pad[j*N+i]=-1
 }
 let tail=1;Q[0]=start;pad[start]=-2;
 for(let i=0;i<tail;i++){
    const a=Q[i];
    for(let b of [a-1,a+1,a-N,a+N]){
       if(b<0||b>=W||abs(b%N-a%N)>1||pad[b])continue;
       if(abs(X(b)-r.x)>r.t.rx+1.22||abs(Z(b)-r.z)>r.t.rz+1.85)continue;
       pad[b]=a+1;Q[tail++]=b
    }
 }
 for(let p of r.points)if(p.kind!=='lift'){
   const end=cell(p);let best=-1,score=.339;
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      const k=end+i+j*N,d=hypot(X(k)-p.x,Z(k)-p.z);if(pad[k]>0&&d<score){best=k;score=d}
   }
   if(!check104(best>=0,r.id,p.kind,'no path'))continue;
   const trace=[];
   for(let b=best;b!==start;b=pad[b]-1)trace.push(b);
   here(r.stop);
   for(let c of trace.reverse()){
     const x=X(c),z=Z(c);
     if(!check104(traverseGround(x,z)&&hypot(P.x-x,P.z-z)<.01&&abs(P.y-r.y)<.06,r.id,p.kind,'walk',x,z))break;
     tally.metres+=step
   }
   discover();check104(state.nearest?.label===p.title,r.id,'arrival',p.title,state.nearest?.label);tally.trails++
 }
}
for(const r of A.floors){
 routes(r);
 for(const p of r.points)if(p.kind!=='lift'){
    here(p);discover();const a=state.nearest;
    if(!check104(a?.label===p.title,r.id,p.kind,'target'))continue;
    if(p.kind==='restaurant'){
       const goods=r.restaurant.goods;
       for(const row of goods){
          const t=r.restaurant,x=t.x+row.x,z=t.z+1.584;
          check104(!solidAtFoot(x,z,r.y,.31,1.83,false)&&!!civicSpec.items[row.key],r.id,'counter',row.key);
          tally.items++
       }
       here(p);cam.position.set(p.x,r.y+1.612,p.z);cam.lookAt(r.restaurant.x,r.y+1.126,r.restaurant.z);cam.updateMatrixWorld();
       a.fn();check104(Shopfront10.session?.table.id===r.restaurant.id,r.id,'restaurant entry');
       if(Trips.active)Trips.leave(true);tally.shops++;continue
    }
    a.fn();
    const s=Trips.active;
    if(!check104(!!s,r.id,'activity',p.kind))continue;
    step();check104(cameraClear(...cam.position.toArray(),.06),r.id,p.kind,'camera in wall');
    if(p.kind==='office'){
       for(let j=0;j<3;j++){
          const job=TwinDesk104.sheetFor(r,j);
          check104(new Set(job.values).size===3&&job.values[job.index],r.id,'answers',j,job.values);
          for(let a=0;a<job.index;a++)Trips.press('KeyD');
          Trips.press('Space');step()
       }
       check104(TwinDesk104.cards.has(r.id),r.id,'stamp');tally.served++
    }else if(s.kind==='twinFlow104'){
       const flags=[0,0];
       for(let j=0;j<3;j++){
          const goals=[1+(r.seed+j*3)%5,2+(r.seed*3+j*2)%5];
          for(let d=0;d<2;d++){
             if(d)Trips.press('KeyC');
             for(let i=0;i<abs(flags[d]-goals[d]);i++)Trips.press(goals[d]>flags[d]?'KeyD':'KeyA');
             flags[d]=goals[d]
          }
          Trips.press('Space');step()
       }
       check104($('sessionData').textContent.includes('已平衡'),r.id,'balance');tally.devices++
    }else if(s.kind==='twinAudio104'){
       for(let j=0;j<3;j++){
          const d=[6,3,1][j]+(r.seed+j)%2-2;
          for(let i=0;i<abs(d);i++)Trips.press(d>0?'KeyD':'KeyA');Trips.press('KeyC')
       }
       Trips.press('Space');step();check104($('sessionData').textContent.includes('校验完成'),r.id,'faders');tally.devices++
    }else if(s.kind==='twinInstrument104'){
       let before=0;
       for(let i=0;i<3;i++){
          const goal=(r.seed+i*5+3)%12;
          for(let k=0;k<(goal-before+12)%12;k++)Trips.press('KeyD');before=goal;
          Trips.press('Space');step()
       }
       check104($('sessionData').textContent.includes('三组已校准'),r.id,'calibrate');tally.devices++
    }else if(s.kind==='twinRead104'){
       Trips.press('KeyC');step();check104(TwinDesk104.shelf.size===1,r.id,'borrow');
       Trips.press('KeyC');Trips.press('Space');step();check104(!$('sessionData').textContent.includes('已借阅')&&$('sessionData').textContent.includes('2 / 3'),r.id,'return');tally.books++
    }else if(s.kind==='twinRest104')tally.rests++;
    Trips.photo=null;Trips.press('KeyF');check104(!!Trips.photo,r.id,'snapshot');Trips.press('KeyE');
    check104(!Trips.active&&!solidAtFoot(P.x,P.z,P.y),r.id,'leave');tally.entries++
 }
}
for(const b of A.bridges){
 const p=b.action;here(p);discover();check104(state.nearest===p,b.site,'bridge',b.floor,state.nearest?.label);p.fn();step();Trips.press('KeyE')
}
tally.metres=+tally.metres.toFixed(2);tally.bridges=A.bridges.length;
write('audit',tally);
console.log(JSON.stringify({...tally,issues:tally.issues.length}),JSON.stringify(tally.issues.slice(0,9)));
