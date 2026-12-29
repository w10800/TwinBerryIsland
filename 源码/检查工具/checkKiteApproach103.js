(()=>{
 const result={failed:[],doors:0,passes:0,checks:0,steps:0,home:0,front:0,close:0};
 function test(ok,...msg){result.checks++;if(!ok&&result.failed.length<24)result.failed.push(msg)}
 const D=Doors10,old={...P},time=state.time,peer=state.peer,eye=cam.position.clone();
 const f=x=>+x.toFixed(4);
 const refresh=(dt=1/30)=>{
    cam.position.set(P.x,P.y+1.622,P.z);state.time+=dt;D.refresh(cam,2)
 };
 try{
   state.peer=null;clearKeys();stopMotion();
   for(const r of D.all.filter(t=>t.kind==='kite')){
     result.doors++;if(r.id.endsWith('_front'))result.front++;
     const anchor=D.coord(r,0,r.track+6.59);
     place(anchor.x,anchor.z,r.a+PI,0,r.y);
     refresh(.94);
     for(let n=0;n<7;n++)refresh();
     test(r.open>.232,'到门外先打开',r.id,f(r.open));
     const north=hypot(r.x-2066,r.z+934)<8.5;
     if(north){
        result.home++;
        place(2066,-934,PI,0,1.758);refresh(1.25);
        for(let i=0;i<27;i++)refresh(1/60);
        test(r.open>.71,'浮光百货实测落点',r.id,r.x,r.z,r.open)
     }
     let maxSpeed=0;
     for(const dir of [1,-1]){
        const reach=dir===1?6.59:1.42,target=dir===1?1.42:6.59;
        const steps=dir===1?69:62;
        let crossed=true;
        for(let j=1;j<=steps;j++){
           const v=dir*(reach-(reach+target)*j/steps);
           const p=D.coord(r,0,r.track+v);
           const prev=r.open;
           refresh(1/60);
           maxSpeed=Math.max(maxSpeed,Math.abs(r.open-prev));
           if(abs(v)<.81)test(!D.touches(r,p,.31,1.817)&&r.open>.96,'门扇与人',r.id,f(v),r.open);
           if(!traverseGround(p.x,p.z)||abs(P.y-r.y)>.34){
             const o=solidAtFoot(p.x,p.z,P.y);
             test(false,'进出入口',r.id,f(v),f(p.x),f(p.z),f(P.y),o?.kind||o);
             crossed=false;break
           }
           result.steps++
        }
        if(!crossed)break;
        result.passes++
     }
     test(maxSpeed<.096,'行走中突然跳动',r.id,f(maxSpeed));
     const p=D.coord(r,0,r.track+10);
     place(p.x,p.z,0,0,r.y);
     for(let n=0;n<65;n++)refresh();
     if(r.open<.005)result.close++;
     else test(false,'无人时未闭合',r.id,r.open);
     const closed=D.coord(r,.324,r.track);
     test(D.sweep(closed.x,r.y,closed.z,.266,1.822),'关闭时应有实体玻璃',r.id);
   }
   test(result.doors===28&&result.passes===56&&result.front===14&&result.home===1,'前后门覆盖');
 }finally{
   state.peer=peer;state.time=time;
   place(old.x,old.z,old.yaw,old.pitch,old.y);cam.position.copy(eye);D.refresh(cam)
 }
 return result
})()
