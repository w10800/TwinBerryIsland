(()=>{
 // Execute inside the built game on a disposable offline page after startup.
 // No calls to the commerce transaction path. Enter from the street, then
 // move only via the normal keyboard, lift and session controls.
 const out={failed:[],sites:[],steps:0,legs:0,runs:0,levels:0,shopVisits:0,completions:0,liftFrames:0,rests:0};
 const prev={...P},saved={time:state.time,started:state.started,seat:state.seat,sound:sound.enabled,peer:state.peer,third:state.third};
 if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys();
 sound.enabled=false;state.started=true;state.third=false;state.ride=null;state.seat=0;state.peer=null;
 const fmt=n=>+n.toFixed(3),position=()=>[P.x,P.y,P.z].map(fmt);
 function key(code){keyDown({code,preventDefault(){},target:document.body});keys.delete(code)}
 const bank=typeof PearlBanks10!=='undefined'?PearlBanks10:partial9.pearlBanks;
 for(const lot of bank.groups.B){
  const i=lot.index,N=[11,18,8,15,22,22][i],top=N-1,middle=Math.floor(.51*N),side=i%2===0?-1:1;
  const at=lot.at,actY=k=>k===0?.032:6.074+(k-1)*[3.89,4.12,4.53,4.26,4.44,4.02][i];
  const lx=4.61*side,stationX=-6.214*side;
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
   const p=at(lx,actY(h),1.278);
   check(!Trips.active&&s.finished&&!s.returning&&hypot(P.x-p.x,P.y-p.y,P.z-p.z)<.17&&!blocked(P.x,P.z,P.y),'exit',h);
   row.levels.push(h+1);out.runs++
  }
  function game(){
    section='rooftop activity';
    press();let s=Trips.active;
    check(s?.kind==='pearlB','begin',s?.kind);lens();
    const tick=n=>{for(let k=0;k<n&&!s.done;k++){Trips.tick(.02);state.time+=.02}};
    const button=k=>Trips.press(k),space=()=>button('Space');
    if(i===0){
     for(let p of [.27,.67,.48]){
      for(let j=0;j<180&&abs(.5+.5*sin(s.t*2.46)-p)>.067;j++)tick(1);
      space()
     }
    }
    if(i===1)for(let j=0;j<355&&!s.done;j++){tick(1);if(j%2===0)space()}
    if(i===2)for(let j=0;j<5;j++){for(let u=0;u<150&&abs(1.35*sin(s.t*2.4))>.063;u++)tick(1);space();tick(75)}
    if(i===3)for(let k of ['KeyD','KeyA','KeyA','KeyA']){button(k);space()}
    if(i===4)for(let u=0;u<3;u++){for(let k=0;k<2*(u+1);k++)button('KeyA');space()}
    if(i===5){space();button('KeyD');space();button('KeyD');space()}
    check(s.done,'finish',$('sessionData').textContent);row.finish=$('sessionData').textContent;
    button('KeyR');check(!s.done,'replay');button('KeyE');check(!Trips.active,'game exit');out.completions++
  }
  function rest(){
    const q={...P};press();check(Trips.active?.kind==='rest9','rest');
    lens();Trips.press('KeyQ');lens();Trips.press('KeyE');
    check(!Trips.active&&hypot(q.x-P.x,q.z-P.z,q.y-P.y)<.001,'restore');out.rests++
  }
  try{
   const p=point(0,lot.d/2);
   place(p.x,p.z,-lot.a,-.066,lot.y);check(!blocked(P.x,P.z,P.y),'entry');
   walk(0,4.7,0);walk(0,.322,0);walk(stationX,.322,0);
   section='shop';press();
   check(Trips.active?.kind==='retail10','retail',Trips.active?.kind);
   for(let k=0;k<5;k++){lens();row.items.push(Trips.active.item.key);Trips.press('KeyD')}
   check(new Set(row.items).size===5,'stock');Trips.leave(true);out.shopVisits++;
   walk(0,.322,0);walk(side*7.495,-.379,0);rest();walk(lx,1.278,0);
   row.levels.push(1);
   for(let k=1;k<=top;k++){
    lift(k-1,k);if(k===top)break;
    section='lounge '+(k+1);
    const z=k===middle&&i>=4?-.101:k!==middle&&k%3===1?-1.387:.34;
    walk(0,1.04,k);walk(-side*4.895,z,k);rest();walk(0,1.04,k);walk(lx,1.278,k)
   }
   out.levels+=new Set(row.levels).size;
   section='roof';walk(lx,-.421,top);walk(0,-.421,top);
   const gx=-side*4.674-(i===2?.991:0),z=i===2?-2.539:-.197;
   walk(gx,z,top);game();walk(0,-.421,top);
   const scopeAct=acts.find(a=>String(a.label).includes('江面望远镜')&&hypot(a.x-lot.x,a.z-lot.z)<14);
   check(scopeAct,'telescope');
   const u=(scopeAct.x-lot.x)*lot.s+(scopeAct.z-lot.z)*lot.c;
   walk(0,u,top);rest();walk(0,-.421,top);walk(side*3.556,-.421,top);walk(side*3.556,-4.025,top);rest();walk(side*3.556,-.421,top);walk(lx,-.421,top);walk(lx,1.278,top);
   lift(top,0);walk(0,1.278,0);walk(0,lot.d/2,0);
   row.done=true
  }catch(e){
   out.failed.push([lot.id,e.message]);if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys()
  }
 }
 clearKeys();state.time=saved.time;state.started=saved.started;state.seat=saved.seat;sound.enabled=saved.sound;state.peer=saved.peer;state.third=saved.third;place(prev.x,prev.z,prev.yaw,prev.pitch,prev.y);
 return JSON.stringify(out)
})()
