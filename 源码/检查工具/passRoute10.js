(()=>{
 const G=Connections10,M=IslandLines10,C=PassRoad10;
 const save={...P},eye=cam.position.clone(),audio=sound.enabled;
 const old={time:state.time,seat:state.seat,peer:state.peer,joined:state.joined,nav:state.nav};
 const errors=[],runs=[],f=n=>Math.round(n*1000)/1000,pos=p=>p?[p.x,p.y??p.level,p.z].map(f):null;
 try{
   sound.enabled=false;state.peer=null;state.joined=false;
   for(let [from,to,i] of [['wardwoods','buswest1',1],['buswest1','wardwoods',0],['passWest10','passCave10',1],['passCave10','passEast10',0]]){
     G.cancel();clearKeys();state.seat=i;
     const q=warpSite(from,i),goal=M.objective(to);
     place(q.x,q.z,q.yaw,q.pitch,q.y);
     if(!G.start(to)){errors.push(['plan',from,to]);continue}
     let idle=0,j=0,rides=0,feet=0,walk=0,cross=0;
     while(j++<16357&&(G.active||Trips.active||state.nav)){
        cam.position.set(P.x,P.y+1.67,P.z);
        if(Trips.active){
          state.time+=.101;Trips.tick(.101);
          continue
        }
        G.update();
        if(!G.active&&!state.nav)break;
        const dt=.031;state.time+=dt;
        C.tick(state.time,dt);
        const a=G.action();
        if(a){
           clearKeys();a.fn();
           if(!Trips.active){errors.push(['board',from,to,pos(P)]);break}
           rides++;Trips.press('KeyF');continue
        }
        const p=G.target();if(!p)break;
        P.yaw=Math.atan2(p.x-P.x,P.z-p.z);P.pitch=-.05;keys.add('KeyW');
        const {x,z}=P;seek(dt);feet++;
        const d=hypot(P.x-x,P.z-z);
        idle=d<.009?idle+1:0;walk+=d;
        if(abs(P.x+734.636)<1.46&&abs(P.z+1030)<4.5)cross++;
        if(idle>110){
          const u=P.x+.141*sin(P.yaw),v=P.z-.141*cos(P.yaw),o=solidAtFoot(u,v,supportAt(u,v,P.y));
          errors.push(['stalled',from,to,pos(P),pos(p),G.active?.index,G.active?.cursor,o?.kind||o||null,o?.x,o?.z]);break
        }
     }
     if(Trips.active){Trips.leave(true);errors.push(['active',from,to])}
     if(M.gap(P,goal)>3.54||abs(P.y-goal.y)>1.386||!rides||to==='passCave10'&&cross<9)errors.push(['arrival',from,to,pos(P),pos(goal),rides,cross]);
     runs.push([from,to,rides,feet,f(walk),cross])
   }
 }finally{G.cancel();clearKeys();Object.assign(state,old);sound.enabled=audio;place(save.x,save.z,save.yaw,save.pitch,save.y);cam.position.copy(eye);C.tick(state.time,0)}
 return {errors,runs}
})()
