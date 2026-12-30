(()=>{
 // Actual game input, through the same keyboard handlers and touch button.
 const v={...P},held={...state},quiet=sound.enabled,zoom=glassLens.zoom;
 const data={failed:[],flight:[],scope:[],capsule:0,passes:0,actualFence:0};
 const check=(ok,...why)=>{if(!ok&&data.failed.length<18)data.failed.push(why)};
 const down=(code,repeat=false,shiftKey=false)=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code,repeat,shiftKey,cancelable:true,bubbles:true}));
 const up=code=>document.body.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}));
 const tap=(k='Space',shift=false)=>{down(k,false,shift);up(k)};
 const cleanups=[];
 try{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   state.ride=state.peer=null;state.boat=false;state.travel='';state.third=false;sound.enabled=false;
   introDone();clearKeys();
   const launch=(at,dt,times,mode,walk=false)=>{
     clearKeys();place(...at);const {x,y,z,yaw}=P;
     if(walk)down('KeyW');
     let peak=0,k=0,boosts=0,hits=0,moving=false,worst=0;
     for(let t=0;t<1.81;t+=dt){
       while(k<times.length&&t+.00001>=times[k]){
          if(mode==='touch')$('jump').click();else if(mode==='hold')down('Space',k>0);else tap();
          k++
       }
       seek(dt);data.capsule++;
       peak=max(P.y-y,peak);
       if(hop104.boost>0&&!moving)boosts++;
       moving=hop104.boost>0;
       const solid=solidAtFoot(P.x,P.z,P.y,bodyRadius,bodyHeight,false);
       if(solid)hits++;
       worst=max(worst,(P.x-x)*sin(yaw)-(P.z-z)*cos(yaw))
     }
     up('KeyW');up('Space');
     data.flight.push({mode,times,dt,peak,boosts,worst,hits});
     return {peak,boosts,worst,hits}
   };
   const home=warpSite('start');
   for(const dt of [1/120,1/60,1/30])for(const [mode,times,count]of [
     ['keys',[0],0],['hold',[0,.1,.15,.22,.3],0],['keys',[0,0],1],
     ['keys',[0,.13],1],['touch',[0,.23],1],['keys',[0,.27,.35,.43,.52],1],['keys',[0,.64],1]]){
      const result=launch([home.x,home.z,0,0,home.y],dt,times,mode);
      check(result.boosts===count&&grounded&&abs(P.y-home.y)<.09,'落地',dt,times,result);
      check(count?result.peak>2.2&&result.peak<3.04:abs(result.peak-1.533)<.018,'腾空',dt,times,result)
   }
   // Isolate a 1.82 m task rail on a clear landing. Keep all real walls
   // and the standard capsule sweeps, including very fast double taps.
   const clear=(x,z,y)=>abs(surfaceAt(x,z,y)-y)<.06&&!solidAtFoot(x,z,y,.445,5.1);
   let site;
   outer:for(let x=-4;x<19;x+=.66)for(let z=-29;z<0;z+=.65){
     let y=surfaceAt(x,z,1.6);if(y<1.2||y>3.5)continue;
     if([0,-.3,-.7,-1,-1.5,-1.9].every(d=>clear(x,z+d,y))){site=[x,z,0,0,y];break outer}
   }
   check(!!site,'没有落脚点');
   if(site){
     let [x,z,,,y]=site;
     const remove=liveBlock(x,z-.344,1.52,.121,0,y-.04,y+1.82,'rail');
     cleanups.push(remove);
     place(...site);check(!traverseGround(x,z-.082),'护栏被穿过');
     for(const dt of [1/120,1/60,1/30])for(const [t,m]of [[0,'keys'],[.096,'keys'],[.244,'touch']]){
        const a=launch(site,dt,[0,t],m);
        check(a.boosts===1&&!a.hits&&a.worst>.879&&grounded&&abs(P.y-y)<.094,'护栏跨越',dt,t,a);
        if(!a.hits&&a.worst>.879)data.passes++
     }
     const one=launch(site,1/60,[0],'keys');
     check(!one.hits&&!one.boosts&&one.worst<.01,'单次不能自动跨栏',one);
     const roof=liveBlock(x,z-.36,1.712,2.75,0,y+2.415,y+2.705,'slab');cleanups.push(roof);
     const low=launch(site,1/60,[0,.115],'touch');
     check(low.peak<=.595&&!low.hits&&low.worst<.01&&grounded,'低层高防穿',low);
     cleanups.pop()();cleanups.pop()()
   }
   // A real rail along the mall deck. One step on both sides is on
   // the same slab, higher than an ordinary single jump.
   for(const a of [[114.2628696,-299.1896039,-1.483529864,0,35.051],[113.981422,-297.593435,-1.30899694,0,35.051]]){
      place(...a);
      const [x,z,angle]=a;
      check(!traverseGround(x+.1*sin(angle),z-.1*cos(angle)),'商场护栏原地碰撞',a);
      const q=launch(a,1/60,[0,.22],'keys');
      if(q.worst>.82&&!q.hits&&grounded)data.actualFence++;
      check(q.worst>.82&&!q.hits&&grounded,'商场实栏',a,q)
   }
   warpTo('start',{silent:true});tap();seek(.14);place(v.x,v.z,v.yaw,v.pitch,v.y);
   check(!hop104.available&&!hop104.buffered&&!state.airborne,'传送重置');
   const ratio=()=>Math.tan(glassLens.ordinary()*rad*.5)/Math.tan(cam.fov*rad*.5);
   glassLens.setZoom(1);state.third=true;tap('KeyZ',true);moveView(state.time,.016);
   check(abs(ratio()-50)<.0001&&!state.localAvatar,'随身五十倍',ratio());
   tap('KeyZ');moveView(state.time,1);check(abs(ratio()-1)<.01,'随身复原');
   const item=LakeWalk100.sites.find(q=>q.end==='starLens100');
   place(item.station.x,item.station.z,item.yaw,-.129,item.station.y);
   discover();interact();check(Trips.active?.kind==='lakeLens100','望星湖');
   if(Trips.active){
      Trips.tick(.03);moveView(state.time,.03);
      check(abs(ratio()-50)<.0001,'望星湖初始五十倍');
      Scope104.set(0);moveView(state.time,.03);const fov=cam.fov;
      for(const k of [10,25,50]){
        document.querySelector('#glass104 [data-power="'+k+'"]').click();moveView(state.time,.02);
        data.scope.push({k,fov:cam.fov,observed:ratio()});check(abs(ratio()-k)<.0001,'望远镜光学倍率',k,ratio());
      }
      tap('KeyZ');moveView(state.time,.01);check(abs(cam.fov-fov)<.01,'活动复原');
      tap('KeyZ');moveView(state.time,.02);check(abs(ratio()-50)<.0001,'键盘五十倍');
      Trips.leave(true);check($('glass104').hidden&&!Scope104.ratio,'离开收起')
   }
   const kick=peerKick104(),initial={mode:'跳跃',second:.29,received104:100,warp:3};
   let left=kick(initial,100);
   check(abs(left-.29)<.00001,'同伴二段蹬伸开始',left);
   for(let i=1;i<=42;i++){
      const t=100+i*10,last=Math.floor(i/8)*76;
      const p={...initial,received104:t,second:Math.max(.011,.29-last/1000)};
      const v=kick(p,t);
      check(v<=left&&left-v<.015,'同伴蹬伸插值',i,left,v);left=v
   }
   check(left===0&&kick(null,560)===0&&kick({...initial,second:undefined},570)===0,'旧版和断开复位');
   check(kick({...initial,warp:5,received104:680},710)>.252&&kick({mode:''},711)===0,'换区落地复位');
 }finally{
   for(let off of cleanups)off();
   if(Trips.active)Trips.leave(true);
   clearKeys();Object.assign(state,held);sound.enabled=quiet;glassLens.setZoom(zoom);
   place(v.x,v.z,v.yaw,v.pitch,v.y);optics.reset()
 }
 return data
})()
