(()=>{
  const C=CivicQuarter10,bad=[],seat=state.seat,peer=state.peer;
  let checks=0,walked=0,served=0,rides=0,frames=0;
  const check=(ok,...info)=>{checks++;if(!ok&&bad.length<45)bad.push(info)};
  const checkLive=typeof Lift10!=='undefined';
  const saved={...P};state.seat=0;state.peer=null;state.started=true;sound.enabled=false;
  function go(X,Y,Z,tag){
    const {x,y,z}=P,N=Math.ceil(hypot(X-x,Z-z)/.126);
    for(let j=1;j<=N;j++){
      const u=x+(X-x)*j/N,v=z+(Z-z)*j/N;
      if(!traverseGround(u,v,P.y)||abs(P.y-Y)>.25){const d=solidAtFoot(u,v,P.y);check(false,tag,'blocked',u,v,P.y,Y,d?.kind||d);return false}
      riseAndFall(.016);walked++
    }
    return true
  }
  const reach=(p,key)=>{
    const [x,y,z]=p;
    const d=solidAtFoot(x,z,y,.38,bodyHeight,false);
    check(!d&&abs(surfaceAt(x,z,y)-y)<.025,'obstruction',key,p,d?.kind||d)
  };
  const set=([x,y,z])=>place(x,z,0,-.031,y);
  for(const b of C.sites){
    const {id,s,floorsY:levels,point:p}=b;
    if(checkLive){
      for(const seat of [0,1]){const site=warpSite(b.poi,seat);check(site&&abs(site.y-1.79)<.12,'warp',id,seat,site)}
      check(Chart9.category(b.poi)==='town','category',id)
    }
    set(p(0,20.1));go(...p(0,-5.941),id+' main');
    // Walk round the rear of the shaft, keeping to the 2.5 m lobby.
    set(p(0,-19));go(...p(0,-12.5),id+' rear');
    go(...p(3.14,-12.5),id+' lobby');go(...p(3.14,-11.12),id+' side');
    for(let i=0;i<levels.length;i++){
      const y=levels[i],a=p(0,-5.941,y),v=b.locations[i];
      reach(a,id+i+' lift');reach(v.loc,id+i+' station');served++;
      set(a);go(...p(0,v.v,y),id+i+' aisle');go(...v.loc,id+i+' desk');
      if(checkLive){
        discover();check(state.nearest&&C.actions.includes(state.nearest),'not triggered',id,i,state.nearest?.label);
        set(a);discover();const target=(i+1)%levels.length;
        const ok=String(state.nearest?.label).includes('电梯');
        check(ok,'no lift',id,i,state.nearest?.label);
        if(!ok)continue;
        state.nearest.fn();$('choice'+target).click();
        const l=Lift10.state;
        check(l?.from===i+1&&l?.to===target+1,'unavailable',id,i);if(!l)continue;
        const phases=new Set();let prev=P.y,steps=0,wrong=0;
        while(Lift10.active&&steps++<750){
           state.time+=.047;Trips.tick(.047);phases.add(l.phase);frames++;
           if(abs(P.y-prev)>.015&&l.door>.002)wrong++;prev=P.y
        }
        check(!Trips.active&&!Lift10.active&&phases.size>=9&&wrong===0&&abs(P.y-levels[target]-1.79)<.05&&!blocked(P.x,P.z,P.y),'lift arrival',id,i,wrong,[...phases],P.y);
        rides++
      }
    }
  }
  for(let z of [-449,-442,-453,-438]){
    set([235.75,1.735,z]);go(448,1.735,z,'walk '+z)
  }
  for(let a of C.actions)reach([a.x,surfaceAt(a.x,a.z,a.y),a.z],a.label);
  const solids=C.volumes;
  for(let [x,z,w,d,a,bot,top,type] of solids){
    const A=a*rad,rx=abs(cos(A)*w/2)+abs(sin(A)*d/2),rz=abs(cos(A)*d/2)+abs(sin(A)*w/2);
    check(x-rx>=218&&x+rx<=450.01&&z-rz>=-492.01&&z+rz<=-397.99,'bounds',type,x,z,w,d);
    if(checkLive)for(let lot of Land9.slots)check(abs(x-lot.x)>rx+17.12||abs(z-lot.z)>rz+16.21,'lot',lot.id,x,z)
  }
  place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y);state.seat=seat;state.peer=peer;
  return {bad,checks,walked,served,rides,frames}
})()
