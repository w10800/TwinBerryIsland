(()=>{
 // Execute inside the built game on a disposable offline page after startup.
 // No calls to the commerce transaction path. Enter from the street, then
 // move only via the normal keyboard, lift and session controls.
 const out={failed:[],sites:[],steps:0,legs:0,runs:0,levels:0,shopVisits:0,tagPicks:0,completions:0,liftFrames:0,rests:0};
 const prev={...P},saved={time:state.time,started:state.started,seat:state.seat,sound:sound.enabled,peer:state.peer,third:state.third};
 if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys();
 sound.enabled=false;state.started=true;state.third=false;state.ride=null;state.seat=0;state.peer=null;
 const fmt=n=>+n.toFixed(3),position=()=>[P.x,P.y,P.z].map(fmt);
 function key(code){keyDown({code,preventDefault(){},target:document.body});keys.delete(code)}
 const bank=typeof EstuaryTown10!=='undefined'?EstuaryTown10:partial9.estuaryTown;
 for(const lot of bank.groups.B){
  const placeInfo=partial9.shoreVenues.byId.get(lot.id);
  partial9.shoreVenues.near(placeInfo);
  const {info}=placeInfo,N=info.levels.length,[lx,lz]=info.lift,at=lot.at,actY=k=>info.levels[k];
  const row={id:lot.id,levels:[],items:[],done:false};out.sites.push(row);
  let section='start';
  function check(v,...d){if(!v)throw Error(JSON.stringify([section,...d,position()]))}
  const point=(x,z)=>at(x,0,z);
  function walk(x,z,k){
   const end=point(x,z),d=hypot(end.x-P.x,end.z-P.z);
   if(d<.046)return;
   P.yaw=atan(end.x-P.x,P.z-end.z);P.pitch=-.103;
   keys.add('KeyW');let stop=0;
   for(let j=0;j<120*(d/6+.61)&&hypot(P.x-end.x,P.z-end.z)>.055;j++){
    const px=P.x,pz=P.z;seek(1/120);state.time+=1/120;out.steps++;
    check(!solidAtFoot(P.x,P.z,P.y),'in solid',x,z,k);
    if(hypot(P.x-px,P.z-pz)<.00001){if(++stop>7)break}else stop=0
   }
   clearKeys();stopMotion();
   const target=lot.y+actY(k);
   const u=P.x+.072*sin(P.yaw),v=P.z-.072*cos(P.yaw);
   const hitList=(walls.get(locKey(u,v))||[]).filter(b=>b.bottom<P.y+1.82&&b.top>P.y+.012&&hit(b,u,v,.31)).map(b=>[b.kind,fmt(b.x),fmt(b.z)]).slice(0,3);
   check(hypot(P.x-end.x,P.z-end.z)<.153&&abs(P.y-target)<.092,'walk',x,z,k,hitList);out.legs++
  }
  function atan(x,z){return Math.atan2(x,z)}
  function press(label){
   discover();const a=state.nearest,txt=typeof a?.label==='function'?a.label():a?.label;
   check(a&&(!label||txt.includes(label)),'nearest',txt,label);
   key('KeyE')
  }
  function lens(){
   Trips.tick(.017);Trips.lens(state.time,.017);
   check(cam.position.toArray().every(Number.isFinite)&&cam.quaternion.toArray().every(Number.isFinite),'camera');
  }
  function lift(k,h){
   section='lift '+(k+1)+'→'+(h+1);
   press('观景电梯');
   let b=null;
   for(let j=0;j<N;j++){
    const c=$('choice'+j);if(c?.textContent.trim().startsWith((h+1)+'F')){b=c;break}
   }
   check(b,'button',h);b.click();
   check(Lift10.active&&Lift10.state.to===h+1&&Lift10.state.from===k+1,'board',h,$('toast').textContent);
   const s=Lift10.state;Trips.press('KeyE');
   for(let j=0;j<680&&Lift10.active;j++){
    Trips.tick(.037);state.time+=.037;out.liftFrames++;
    if(Trips.active)Trips.lens(state.time,.037)
   }
   const p=at(lx,actY(h),lz);
   check(!Trips.active&&s.finished&&!s.returning&&hypot(P.x-p.x,P.y-p.y,P.z-p.z)<.17&&!blocked(P.x,P.z,P.y),'exit',h);
   row.levels.push(h+1);out.runs++
  }
  // Navigate by checking the same height-resolved collision queries that
  // normal movement uses. All actual displacements go through seek(KeyW).
  function reach(x,z,k){
   const Y=actY(k),u=P.x-lot.x,v=P.z-lot.z,start=[lot.c*u-lot.s*v,lot.s*u+lot.c*v],end=[x,z];
   const safe=([a,b])=>{
    let p=at(a,Y,b);return !blocked(p.x,p.z,p.y,.332)&&abs(surfaceAt(p.x,p.z,p.y)-p.y)<.09
   };
   const clear=(p,q)=>{
    const n=Math.ceil(hypot(p[0]-q[0],p[1]-q[1])*8);
    for(let j=1;j<=n;j++)if(!safe([p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n]))return false;
    return true
   };
   if(clear(start,end)){walk(x,z,k);return}
   const seen=new Set(),q=[{p:start,prev:null,g:0,cost:0}],step=.387;
   let path=null;
   while(q.length){
    q.sort((a,b)=>b.cost-a.cost);const a=q.pop(),p=a.p;
    const id=Math.round(p[0]/step)+':'+Math.round(p[1]/step);
    if(seen.has(id))continue;seen.add(id);
    if(clear(p,end)){path=[end];for(let t=a;t;t=t.prev)path.unshift(t.p);break}
    for(let [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
     let pt=[p[0]+step*dx,p[1]+step*dz];
     if(abs(pt[0])>21||abs(pt[1])>17.27||!safe(pt))continue;
     q.push({p:pt,g:a.g+step,prev:a,cost:a.g+step+1.28*hypot(pt[0]-x,pt[1]-z)})
    }
   }
   check(path,'no walking path',x,z,k);
   for(let j=0;j<path.length-1;){
    let u=path.length-1;while(u>j+1&&!clear(path[j],path[u]))u--;
    j=u;walk(...path[j],k)
   }
  }
  function interact(a){
   const q={...P};press(a.label);
   const s=Trips.active;check(s,'session missing');lens();
   const tap=t=>Trips.press(t);
   if(a.type==='rest'){
    check(s.kind==='rest9','rest');out.rests++;
    if(a.label.includes('纱帘')){
     tap('Space');for(let j=0;j<69;j++)Trips.tick(.03);lens();
     tap('Space');for(let j=0;j<69;j++)Trips.tick(.03);out.completions++
    }
    tap('KeyQ');lens()
   }else if(a.type==='shop'){
    check(s.kind==='retail10','browse');
    const sold=[];
    for(let j=0;j<5;j++){sold.push(s.item.key);tap('KeyD');lens()}
    check(new Set(sold).size===5,'merchandise');row.items.push(sold);out.shopVisits++
   }else if(a.type==='mix'){
    tap('Space');check(!s.done,'wrong note');
    for(let t of ['KeyA','KeyD','KeyD','KeyD']){tap(t);tap('Space')}
    check(s.done,'failed formula');tap('KeyR');check(!s.done,'replay');out.completions++
   }else if(a.type==='petals'){
    for(let j=0;j<3;j++){tap('KeyD');tap('Space');Trips.tick(.64);lens()}
    check(s.done,'ceremony');out.completions++
   }
   if(a.type==='shop')Trips.leave(true);else tap('KeyE');check(!Trips.active&&hypot(q.x-P.x,q.z-P.z,q.y-P.y)<.035,'restore',a.type)
  }
  try{
   const p=point(0,lot.d/2);place(p.x,p.z,-lot.a,-.066,lot.y);
   check(!blocked(P.x,P.z,P.y),'entry');walk(0,lot.d/2-4,0);walk(0,1,0);
   row.levels.push(1);
   for(let k=0;k<N;k++){
    if(k)lift(k-1,k);
    for(const a of info.actions.filter(a=>a.y===actY(k)&&a.type!=='lift')){
     section=(k+1)+'F '+a.label+' '+a.x+' '+a.z;
     reach(a.x,a.z,k);interact(a);
     if(a.type==='shop'){
      const shop=partial9.shopfront;
      const si=info.shops.findIndex(v=>v.x===a.x&&v.z===a.z);
      const stock=shop.materialize(shop.tables.get(lot.id+'_'+si));
      check(stock.length===20,'cabinet size',stock.length);
      for(let v of stock){
       const u=v.x-lot.x,z=v.z-lot.z,r=v.index>=5?1.126:1.586;
       reach(lot.c*u-lot.s*z,lot.s*u+lot.c*z+r,0);
       const h=shop.product(v.key).height*v.scale;
       cam.position.set(P.x,P.y+1.61,P.z);cam.lookAt(v.x,v.y+.529*h,v.z);cam.updateMatrixWorld();
       shop.render(cam,2);
       check(v.label&&shop.aimAt(cam)===v&&shop.activate(0,0)&&Trips.active?.item===v,'physical pick',v.index);
       lens();Trips.leave(true);out.tagPicks++
      }
      reach(a.x,a.z,0)
     }
    }
    section='walk to lift '+(k+1);reach(lx,lz,k)
   }
   out.levels+=new Set(row.levels).size;
   lift(N-1,0);reach(0,1,0);walk(0,lot.d/2,0);row.done=true
  }catch(e){
   out.failed.push([lot.id,e.message]);if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys()
  }
 }
 clearKeys();state.time=saved.time;state.started=saved.started;state.seat=saved.seat;sound.enabled=saved.sound;state.peer=saved.peer;state.third=saved.third;place(prev.x,prev.z,prev.yaw,prev.pitch,prev.y);
 return JSON.stringify(out)
})()
