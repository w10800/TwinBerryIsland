// Drop-in check for the V9 test closure. Only the bridge starts are placed.
// Every subsequent waypoint uses the normal KeyW + seek loop, including stairs,
// doors, the pool and both directions of the return. No route uses recovery warps.
(()=>{
 const out={bad:[],legs:0,samples:0,actions:0,sites:{},stamps:[]};
 const f=v=>+v.toFixed(4),y=i=>2.02+i*4.16;
 state.started=true;state.modal='';state.ride=null;state.peer=null;state.third=false;sound.enabled=false;
 state.seen.delete('tea');keys.clear();closeTalk();
 const starts={E1:[[-3.77,-10.89],[-2.16,-11.32],[-1.24,-10.9],[-.66,-9.2],[0,-6.53]],E2:[[1.08,-12.87],[0,-6.5]],E3:[[-.24,-12.99],[.05,-6.52]],Q:[[4.76,-11.59],[.14,-6.2]],G:[[1.75,-12.75],[.03,-6.5]],Q2:[[-4.69,-10.39],[-.19,-6.16]]};
 for(let [entry,path] of Object.entries(starts)){
  const id=entry==='Q2'?'Q':entry,s=byId[id],house=Water10.houses[id],history=out.sites[entry]={entry:house.door.map(f),legs:[],used:[],ymax:0},visited=new Set;
  const pos=()=>[...project(s,P.x,P.z),P.y].map(f);
  const check=(ok,m)=>{if(!ok)throw Error(JSON.stringify(m))};
  const stand=()=>{keys.clear();stopMotion();discover()};
  const press=code=>{keyDown({code,target:document.body,preventDefault(){},repeat:false});keys.delete(code)};
  function walk(u,v,h=2.02){
   const [x,z]=local(s,u,v),dist=hypot(P.x-x,P.z-z),delta=1/100;
   P.yaw=bearing(x,z);P.pitch=-.083;keys.add('KeyW');
   for(let i=0;i<Math.ceil((dist/pace.walk+.71)/delta)&&hypot(P.x-x,P.z-z)>.052;i++){
    seek(delta);state.time+=delta;out.samples++;
    const obstacle=solidAtFoot(P.x,P.z,P.y);
    check(!obstacle,['collision',u,v,pos(),obstacle?.kind||obstacle]);
    history.ymax=max(history.ymax,P.y);
    check(!state.airborne,['airborne',u,v,pos()]);
   }
   stand();
   if(hypot(P.x-x,P.z-z)>.109||abs(P.y-h)>.105){
    const x0=P.x+.059*sin(P.yaw),z0=P.z-.059*cos(P.yaw);
    let hitList=(walls.get(locKey(x0,z0))||[]).filter(r=>P.y<r.top-.01&&P.y+1.83>r.bottom&&hit(r,x0,z0,.35)).map(r=>[r.kind,...project(s,r.x,r.z).map(f),f(r.bottom),f(r.top),f(r.w*2),f(r.d*2)]);
    throw Error(JSON.stringify(['walk',u,v,h,pos(),hitList.slice(0,4)]))
   }
   history.legs.push(pos());out.legs++
  }
  function interactAt(txt,short=false){
   discover();let action=state.nearest,idx=house.actions.findIndex(a=>a.act===action),label=action?.label||'';
   check(idx>=0&&typeof label==='string'&&label.includes(txt),['near',txt,label,pos()]);
   const original=[P.x,P.y,P.z,P.pitch,P.yaw];
   press('KeyE');
   if(short){
    check(state.modal==='island'&&$('choice0')&&$('choice1'),['menu',entry]);$('choice1').click();
    check(!state.modal,['menu close',entry])
   }else{
    check(Trips.active?.kind==='water10',['trip',label]);
    const snap=()=>{Trips.tick(.085);moveView(state.time,.085);check(cam.position.toArray().every(Number.isFinite)&&cam.quaternion.toArray().every(Number.isFinite),['camera',label])};
    snap();const current=$('sessionData').textContent;
    if($('sessionButtons').querySelector('[data-key="KeyQ"]')){
      press('KeyQ');snap();check($('sessionData').textContent!==current,['Q',label])
    }
    const before=cam.quaternion.clone();press('Space');snap();check(before.angleTo(cam.quaternion)>.005,['toggle view',label]);
    press('Space');snap();
    if(out.actions%3===0)press('Escape');else if(out.actions%3===1)$('sessionButtons').querySelector('[data-key="KeyE"]').click();else press('KeyE');
    check(!Trips.active,['leave',label])
   }
   check(hypot(...original.map((v,i)=>v-[P.x,P.y,P.z,P.pitch,P.yaw][i]))<.00005&&!blocked(P.x,P.z,P.y),['restore',label]);
   visited.add(idx);history.used.push([label,...pos()]);out.actions++
  }
  try{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   place(...local(s,...path[0]),0,0,1.998);history.start=pos();
   for(let p of path.slice(1))walk(...p);
   walk(0,-5.09);interactAt('查看楼层',true);
   walk(0,-4.231);
   if(entry!=='Q2'){
    if(id.startsWith('E')){
     walk(0,-3.21);walk(6.301,-3.21); // just short of tub
     interactAt('暖水');walk(0,-3.21);walk(-2.633,-2.544);interactAt('小坐');walk(0,-2.544);
     walk(.07,2.482);let bx={E1:7.85,E2:6.18,E3:6.85}[id];
     walk(bx,2.482);interactAt('躺下');walk(0,2.482)
    }else if(id==='Q'){
     walk(0,0);walk(0,1.56);interactAt('入席');walk(3.366,1.56);walk(3.366,-1.31);walk(5.685,-1.31);interactAt('看茶具');walk(3.366,-1.31);
     walk(3.366,4.912);walk(0,4.912)
    }else{
     walk(0,.008);walk(-.411,.025);interactAt('小憩');walk(0,3.237);walk(5.873,3.237);walk(5.81,1.42);interactAt('理疗');walk(5.873,3.237);walk(0,3.237)
    }
    walk(0,6.813);walk(0,8.819);
    if(id!=='Q'){
     walk(0,12.65,1.26);interactAt('无边池');walk(0,8.818);
     for(let e of [-1,1]){walk(e*8.41,8.818);walk(e*8.41,12.3);interactAt('晒太阳');walk(e*8.41,8.814);walk(0,8.814)}
    }
    walk(0,4.905);
    if(id==='Q'){walk(3.258,4.905);walk(3.258,.394);walk(0,.394)}
    walk(0,-4.224);
    walk(-6.4,-4.224);
    const top=house.levels-1;
    for(let i=1;i<=top;i++){
     const go=(u,v)=>walk(u,v,y(i));
     go(-6.4,4.656);go(-4.123,4.656);
     if(i===top){
      go(-1.648,4.656);go(-1.648,house.actions.find(a=>a.label.includes('日晷')).z);interactAt('日晷');
      go(-1.648,4.656);go(-4.123,4.656);
      if(id.startsWith('E')){go(-4.123,id==='E3'?-3.129:-2.384);go(0,id==='E3'?-3.129:-2.384);interactAt('观海榻');go(-4.123,id==='E3'?-3.129:-2.384);go(-4.123,4.656)}
      if(id==='G'){go(1.31,4.656);go(1.31,2.842);interactAt('冥想');go(1.31,4.656);go(-4.123,4.656)}
      if(id==='Q'&&house.actions.some(a=>a.y>4&&a.label.includes('入席'))){go(-4.123,-1.008);go(1.48,-1.008);interactAt('入席');go(-4.123,-1.008);go(-4.123,4.656)}
      go(-6.4,4.656)
     }else{
      if(id==='G'){go(5.81,4.656);go(5.81,1.32);interactAt('理疗');go(5.81,4.656);go(-4.123,4.656)}
      else if(i===1){go(5.26,4.656);go(5.26,2.306);interactAt('躺下');go(5.26,4.656);go(-4.123,4.656)}
      else{go(-4.123,-1.07);go(1.49,-1.07);interactAt('入席');go(-4.123,-1.07)}
      go(-4.123,-4.213);go(-6.4,-4.213)
     }
    }
    for(let i=top-1;i>=0;i--){
     walk(-6.4,-4.218,y(i));
     if(i){walk(-4.122,-4.218,y(i));walk(-4.122,4.656,y(i));walk(-6.4,4.656,y(i))}
    }
    walk(0,-4.228);
    check(visited.size===house.actions.length,['missed',house.actions.filter((a,k)=>!visited.has(k)).map(a=>a.label)])
   }
   for(let p of path.slice().reverse())walk(...p);history.finish=pos()
  }catch(e){out.bad.push([entry,e.message,history.legs.at(-1)])}
 }
 out.stamps=[...state.seen];if(!state.seen.has('tea'))out.bad.push('no tea stamp');
 return out
})()
