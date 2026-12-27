(()=>{
 const prev={...P},old=state.seat,audio=sound.enabled;
 const out={failed:[],starts:0,places:0,cameras:0,activities:[]};
 function bad(...data){if(out.failed.length<28)out.failed.push(data)}
 try{
    sound.enabled=false;clearKeys();
    for(const p of MeadowParks10.places){
       out.places++;
       if(bySpot(p.id)?.name!==p.name||Chart9.category(p.id)!=='wild'||!Trips.shortcuts[p.id])bad('地图',p.id);
       for(let seat of [0,1]){
          state.seat=seat;
          if(!Trips.play(p.id)||!Trips.active){bad('开始',seat,p.id);continue}
          const a=p.button,s=Trips.active;
          const d=hypot(a.x-P.x,a.z-P.z);
          if(!Number.isFinite(d+P.y)||d>a.range||abs(P.y-p.y)>.413||solidAtFoot(P.x,P.z,P.y))bad('活动落点',p.id,seat,d);
          out.starts++;
          if(!seat)out.activities.push([p.id,a.label,s.title,s.kind]);
          for(let n=0;n<3;n++){
             Trips.tick(.04);Trips.lens(state.time,.04);out.cameras++;
             if(!cam.position.toArray().every(Number.isFinite)||!cam.quaternion.toArray().every(Number.isFinite))bad('镜头',p.id)
          }
          Trips.press('KeyE');
          if(Trips.active){bad('关闭',p.id);Trips.leave(true)}
          if(solidAtFoot(P.x,P.z,P.y)||abs(supportAt(P.x,P.z,P.y)-P.y)>.11)bad('归位',p.id,seat)
       }
    }
 }finally{
    if(Trips.active)Trips.leave(true);state.seat=old;sound.enabled=audio;clearKeys();place(prev.x,prev.z,prev.yaw,prev.pitch,prev.y)
 }
 return out
})()
