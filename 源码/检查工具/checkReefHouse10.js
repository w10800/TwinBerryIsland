(()=>{
 // Standalone game-scope expression. Use an idle offline test save.
 // All motion between the named starts uses the game's ground or lift solver.
 const out={failed:[],checks:0,passages:0,steps:0,metres:0,flight:0,rides:0,frames:0,events:[],sessions:[],lifts:[],cameras:0,showFrames:0,capSamples:0,rimSteps:0,rimMetres:0};
 if(state.joined||Trips.active||state.modal||state.ride||state.boat||state.travel||state.airborne)return JSON.stringify({...out,failed:['请在离线空闲场景运行']});
 const X=4435,Y0=4.34,Z=-1045,H=16.4;
 const at=(x,y,z)=>new V(X+x,Y0+y,Z+z),original={...P},old={time:state.time,peer:state.peer,nav:state.nav,seat:state.seat,third:state.third,nearest:state.nearest,started:state.started,warp:state.warp,localAvatar:state.localAvatar,noticeUntil:state.noticeUntil};
 const savedBody=partnerModels[0].root,savedTransform={p:savedBody.position.clone(),r:savedBody.quaternion.clone(),visible:savedBody.visible};
 const sound0=sound.enabled,eye=cam.position.clone(),rotation=cam.quaternion.clone(),lens=cam.fov;
 const loc=()=>[P.x-X,P.y-Y0,P.z-Z].map(x=>+x.toFixed(3));
 const check=(ok,...text)=>{out.checks++;if(!ok)throw Error(JSON.stringify(text))};
 const clear=()=>{clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();state.peer=null};
 function test(name,fn){try{clear();fn()}catch(e){out.failed.push([name,e.message])}}
 const ok=p=>Math.abs(walkSupport10(p.x,p.z,p.y,bodyRadius)-p.y)<.037&&!solidAtFoot(p.x,p.z,p.y,.274,bodyHeight,false);
 function put(x,y,z){
   place(X+x,Z+z,0,-.05,Y0+y);cam.position.set(P.x,P.y+1.63,P.z);check(ok(P),'start',loc())
 }
 function go(x,y,z){
   const a={...P},b=at(x,y,z),d=hypot(a.x-b.x,a.z-b.z),n=Math.ceil(d/.111);
   P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
   for(let i=1;i<=n;i++){
    const u=a.x+(b.x-a.x)*i/n,v=a.z+(b.z-a.z)*i/n;
    const moved=traverseGround(u,v);riseAndFall(.014);
    check(moved&&hypot(P.x-u,P.z-v)<.008&&grounded&&ok(P)&&abs(P.y-b.y)<.057,'walk',loc(),[x,y,z],moved);
    out.steps++
   }
   out.metres+=d;out.passages++;cam.position.set(P.x,P.y+1.63,P.z)
 }
 function use(text){
   const a=acts.find(a=>a.label===text&&hypot(a.x-P.x,a.y-P.y,a.z-P.z)<.066);
   check(a&&(!a.when||a.when()),'action',text,loc());
   discover();check(state.nearest===a,'nearest',text,state.nearest?.label);
   out.events.push(text);a.fn()
 }
 function ride(s,from,fast,peer){
   const start=from===1?0:H,finish=H-start,a=at(s*36.9,finish,s*5.8);
   if(peer)state.peer={x:a.x,y:a.y,z:a.z,mode:'步行',yaw:0,pitch:0};
   const dir=s>0?'东':'西';
   use(dir+'翼直梯'+(from===1?' · 前往鲸翼花园':' · 返回海底展厅'));
   const l=Lift10.state;
   check(l&&l.from===from&&l.to===3-from&&l.stops.length===2,'lift',dir,from);
   if(fast)Trips.press('KeyE');
   let opened=0,frames=0,count=0,last=P.y;
   while(Lift10.active&&frames++<700){
     Trips.tick(.049);
     if(!Lift10.active)break;
     opened=max(opened,l.door);
     if(l.phase==='cruise')count++;
     check((P.y-last)*(finish-start)>=-.005,'lift reversal',dir,from,loc());last=P.y;
     if(frames%8===0){
      l.lens();check(Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov),'invalid camera')
     }
   }
   const dist=hypot(P.x-a.x,P.z-a.z);
   check(!Trips.active&&l.finished&&opened>.95&&count>3&&ok(P)&&abs(P.y-a.y)<.025,'lift exit',dir,l.phase,loc());
   check(peer?dist>1.18&&dist<1.87:dist<.048,'lift peer clearance',dist);
   out.frames+=frames;out.rides++;out.lifts.push([dir,from,3-from,frames,fast,peer,+dist.toFixed(3)]);
   state.peer=null
 }
 function activity(text,kind){
   use(text);const t=Trips.active;check(t&&t.kind===kind,'session',text,t?.kind);
   const update=()=>{
    Trips.tick(.045);t.lens();out.cameras++;check(Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov),'activity camera');
    if(kind==='reefRest10'){t.cast(t.t);check(savedBody.visible&&savedBody.position.toArray().every(Number.isFinite),'seat model')}
    check(!solidAtFoot(cam.position.x,cam.position.z,cam.position.y-.054,.054,.108,false),'blocked camera',text,cam.position.toArray());
   };
   const tracked=t=>Number.isFinite(t.elapsed+cam.position.x+cam.position.y+cam.position.z+cam.fov)&&
    (t.page!==3||!solidAtFoot(cam.position.x,cam.position.z,cam.position.y-.054,.054,.108,false));
   update();
   if(kind==='reefLight10'){
    for(let i=0;i<4;i++){
     Trips.press('KeyC');Trips.press('KeyE');update();Trips.press('Space');const v=t.elapsed;
     update();check(t.elapsed===v,'pause');Trips.press('Space');update()
    }
    const scenes=new Set();
    for(let i=0;i<264;i++){
      Trips.tick(.2);t.lens();scenes.add(t.page);
      check(tracked(t),'light sequence',t.page,t.elapsed);
      out.showFrames++
    }
    check(scenes.size===4,'missing camera',scenes.size);
   }else if(kind==='reefHorizon10'){
     for(let i=0;i<4;i++){Trips.press('KeyE');Trips.press('KeyC');update()}
   }
   Trips.press(kind==='reefRest10'?'KeyE':'KeyQ');
   check(!Trips.active&&ok(P),'free',loc());out.sessions.push(text)
 }
 try{
   sound.enabled=false;state.nav='';state.third=false;state.seat=0;state.peer=null;
   for(let u of [-3.44,-1.67,0,1.67,3.44])for(let side of [-1,1]){
    test('NS '+u+'/'+side,()=>{put(u,0,side*38.614);go(u,0,-side*38.614)});
    test('EW '+u+'/'+side,()=>{put(47.547*side,0,u);go(-47.547*side,0,u)});
    test('jet '+u+'/'+side,()=>{
      for(let dir of [0,1])for(let i=0;i<=186;i++){
        const t=side*(1-2*i/186),p=dir?at(47.48*t,2.209,u):at(u,2.209,38.515*t);
        check(Flight10.fit(p.x,p.y,p.z),'jet aperture',dir,u,i,p.toArray());out.flight++
      }
    })
   }
   for(let s of [-1,1]){
    test('直梯顶盖和净高 '+s,()=>{
     for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
       const p=at(s*36.9+i*.396,H+4.6,s*9.681+j*.396);
       const top=Skins10.support(p.x,p.z,p.y,.04,-Infinity);
       check(Number.isFinite(top)&&top>Y0+H+3.776&&top<Y0+H+4.501,'missing cap',s,i,j,top);
       check(Skins10.overlaps(p.x,p.z,top-.141,top+.036,.04),'cap leak',s,i,j);
       check(!Skins10.overlaps(p.x,p.z,top+.024,top+bodyHeight,.04),'blocked cap',s,i,j);
       if(i===0&&j===0)check(abs(top-Y0-H-4.426)<.001,'cap summit',top);
       out.capSamples++
     }
    });
    test('两台直梯换乘 '+s,()=>{
     put(0,0,37*s);go(0,0,0);go(36.9*s,0,0);go(36.9*s,0,s*5.8);ride(s,1,false,false);
     go(36.9*s,H,0);go(0,H,0);go(-36.9*s,H,0);go(-36.9*s,H,-s*5.8);ride(-s,2,true,false);
     go(-36.9*s,0,0);go(-47*s,0,0)
    });
    for(let from of [1,2])test('同伴占位 '+s+' '+from,()=>{put(s*36.9,from===1?0:H,s*5.8);ride(s,from,true,true)});
    const dir=s===1?'南':'北';
    test('导览 '+dir,()=>{put(0,0,37*s);go(0,0,29.53*s);go(3.768*s,0,29.53*s);activity('双翼导览 · 看海洋馆全貌','reefHorizon10')});
    test('取景 '+dir,()=>{
     put(0,H,0);go(0,H,30.064*s);go(1.291*s,H,30.064*s);
     activity(dir+'岸观景镜 · 眺望江面','reefHorizon10');
     go(0,H,30.064*s);go(0,H,24.712*s);go(14.248*s,H,24.712*s);activity(dir+'庭花台 · 坐下休息','reefRest10');
     go(0,H,24.712*s);go(0,H,0)
    });
    test('天井 '+dir,()=>{
     for(let i=0;i<90;i++){let a=at(0,H+15*i/89,s*.119);check(Flight10.fit(a.x,a.y,a.z),'sky slot',a.toArray());out.flight++}
    })
   }
   test('光潮',()=>{put(0,H,0);activity('鲸翼花园 · 调度两岸光潮','reefLight10')});
   for(const side of [-1,1])test('鲸翼花园沿栏一圈 '+side,()=>{
     // Start at the south return and walk all the way past both lift exits.
     const ring=i=>{
       const t=side*i*Math.PI/1200,x=sin(t),z=cos(t);
       const r=(abs(x)**4.4+abs(z)**4.4)**(-1/4.4)*(.991+.016*cos(4*t+.36)+.017*sin(3*t-.31));
       return [45.25*x*r*.946,H,34.64*z*r*.946]
     };
     put(...ring(0));
     for(let i=1;i<=2400;i++){
        const [x,y,z]=ring(i),p=at(x,y,z),length=hypot(P.x-p.x,P.z-p.z);
        const moved=traverseGround(p.x,p.z);riseAndFall(.019);
        check(moved&&grounded&&ok(P)&&hypot(P.x-p.x,P.y-p.y,P.z-p.z)<.044,'rim',i,loc());
        out.rimSteps++;out.rimMetres+=length
     }
   });
   out.rimMetres=+out.rimMetres.toFixed(2);
   test('甲板临边',()=>{
     for(let i=0;i<96;i++){
       const t=i*Math.PI*2/96,x=sin(t),z=cos(t),r=(abs(x)**4.4+abs(z)**4.4)**(-1/4.4)*(.991+.016*cos(4*t+.36)+.017*sin(3*t-.31));
       const p=at(45.25*x*r*.985,H,34.64*z*r*.985);
       check(!!solidAtFoot(p.x,p.z,p.y,.26,1.79,false),'missing guardrail',i)
     }
   })
 }finally{
   clear();sound.enabled=sound0;place(original.x,original.z,original.yaw,original.pitch,original.y);
   Object.assign(state,old);savedBody.position.copy(savedTransform.p);savedBody.quaternion.copy(savedTransform.r);savedBody.visible=savedTransform.visible;cam.position.copy(eye);cam.quaternion.copy(rotation);cam.fov=lens;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 out.metres=+out.metres.toFixed(2);
 return JSON.stringify(out)
})()
