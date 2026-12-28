(async()=>{
 const A=Splash10,Y=.942,W=A.wave,Z=A.zip,D=A.drift,VFX=A.visuals;
 const R={tests:0,steps:0,failed:[],paths:[],reports:{},budget:[]};
 const start={...P},old={t:state.time,seat:state.seat,peer:state.peer,third:state.third,sound:sound.enabled,nav:state.nav};
 const f=v=>+v.toFixed(4),pt=()=>[P.x,P.y,P.z].map(f);
 const check=(ok,...v)=>{R.tests++;if(!ok&&R.failed.length<41)R.failed.push(v)};
 const reset=()=>{
    clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
    if(dialogueNPC&&typeof closeTalk==='function')closeTalk()
 };
 const section=async(name,fn)=>{
   reset();try{await fn()}catch(e){check(false,name,e.message,pt())}finally{reset()}
 };
 const press=k=>Trips.press(k),tick=(dt=1/30)=>{
   state.time+=dt;Trips.tick(dt)
 };
 const launch=k=>{
   const result=Trips.play(k);check(result&&Trips.active?.kind===k,'无法乘玩',k,pt());
   return Trips.active
 };
 const clear=(x,y,z)=>!solidAtFoot(x,z,y,bodyRadius,bodyHeight,false);
 const label=()=>typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label;
 function act(text){
    discover();const hint=label();
    if(!hint?.includes(text)){check(false,'互动缺失',text,hint,pt());throw Error('未触发 '+text)}
    interact()
 }
 function go(x,z,y=null,swim=false){
   const dist=()=>hypot(x-P.x,z-P.z),from=pt();let stopped=0,steps=0;
   keys.add('KeyW');
   while(dist()>.373&&steps++<1540){
     P.yaw=Math.atan2(x-P.x,P.z-z);state.time+=1/60;seek(1/60);R.steps++;
     if(state.speed<.091&&++stopped>13)break;
     if(!clear(P.x,P.y,P.z))break
   }
   clearKeys();for(let i=0;i<34;i++)seek(1/60);
   discover();
   const ok=dist()<.632&&(y==null||abs(y-P.y)<.17)&&state.swim===swim&&clear(P.x,P.y,P.z);
   const event={from,want:[x,y,z],to:pt(),hint:label(),steps};
   R.paths.push(event);
   check(ok,'通行',event,state.swim);
   if(!ok)throw Error('行进受阻')
 }
 function shot(label,x,y,z,bodyLimit=.987){
   moveView(state.time,.033);
   const p=cam.position,v=new V(x,y,z).project(cam);
   check(cameraClear(p.x,p.y,p.z,.118),label+' 镜头净空',p.toArray().map(f),pt());
   check(Number.isFinite(v.x+v.y+v.z)&&abs(v.x)<=bodyLimit&&abs(v.y)<=bodyLimit&&abs(v.z)<1,
     label+' 画面',v.toArray().map(f),pt())
 }
 try{
   state.peer=null;state.seat=0;state.third=false;sound.enabled=false;
   Guests9.clear();
   await section('入口至塔台',()=>{
     place(100,38,PI,0);
     go(100,48,1.807);go(100,63,1.807);go(100,83,Y);go(100,101.858,Y);go(96,101.858,Y);
     for(let [x,y,z] of Z.landings)go(x,z,y);
     go(Z.x,101.858,Z.platform);go(Z.x,105,Z.platform);
     act('逆风飞索');check(Trips.active?.kind==='splashZip10','塔台上车');press('KeyQ');
     go(Z.x,101.858,Z.platform);go(96,101.858,Y);go(100,101.858,Y);go(100,106.19,Y)
   });
   await section('更衣及寄存',async()=>{
     place(100,48,PI,0,1.807);go(90.648,48);go(90.648,56.43);
     act('冲洗');await new Promise(resolve=>setTimeout(resolve,49));
     go(90.648,55.22);go(109.35,55.22);go(109.35,56.39);act('寄存');closeSheet()
   });
   await section('下海和登梯',()=>{
     place(100,85.046,-PI/2,0,Y);go(91,85.046,-1.16,true);go(100,85.046,Y);
     place(100,106.19,-PI/2,0,Y);go(54.31,106.19,Y);go(49.6,106.19,-1.16,true);go(100,106.19,Y);
     go(116,106.19,Y);go(116,119,-1.16,true);go(116,106.19,Y);
     place(Z.x,Z.aim,PI,0,-1.16);go(63.3,Z.aim,-1.16,true);go(63.3,Z.end-1.66,-1.16,true);
     go(Z.x,Z.end-1.66,Y);go(63.3,Z.end-1.66,-1.16,true)
   });
   await section('泳道',()=>{
     check(A.lanes.length===7,'场内应有六条独立泳道');
     for(let i=0;i<A.lanes.length-1;i++){
       const a=A.lanes[i],b=A.lanes[i+1],x=(a.x+b.x)*.5;
       place(x,a.start-5.2,PI,0);go(x,96.87,-1.16,true);go(x,a.start-5.2)
     }
   });
   await section('水幕和海筏',()=>{
     place(100,106.19,PI,0,Y);
     for(let j=0;j<3;j++){
       act('水幕');for(let update of ticks)update(state.time,.017);
       check(A.waterShow===[2,0,1][j]&&VFX.streams.visible===(j!==1),'水幕调度',A.waterShow,j)
     }
     go(90.24,106.19,Y);go(90.24,107.21,Y);
     for(let j=0;j<3;j++)act('切换水幕');
     go(90.24,106.19,Y);go(116,106.19,Y);go(116,111.62,Y);
     act('漂流');check(Trips.active?.kind==='splashDrift10','海筏上船');press('KeyQ')
   });
   await section('逐浪台步道',()=>{
     place(100,86.126,PI/2,0,Y);go(123.5,86.126,Y);
     act('逐浪台');check(Trips.active?.kind==='splashFlow10','逐浪入口');press('KeyQ');
     go(123.5,69.2,Y);go(148.46,69.2,Y);go(148.46,61.31,Y+1.81);
     act('看台');check(Trips.active?.kind==='rest9','看台座位');press('KeyE');
     go(148.46,69.2,Y);go(173.55,69.2,Y);go(173.55,103.756,Y);
     go(148.515,103.756,Y);act('看浪');check(Trips.active?.kind==='rest9','日光床');press('KeyE');
     go(123.5,103.756,Y);go(123.5,101.72,Y);act('逐浪台');press('KeyQ');
     go(123.5,87,Y);go(174,87,Y);go(123.5,87,Y)
   });
   for(let dt of [1/60,1/30,.16])await section('追光 '+dt,()=>{
     const s=launch('splashFlow10');
     let j=0;
     while(!s.done&&j++<1750){
        keys.clear();const [x,z]=W.goals[s.n],dx=x-s.x-s.vx*.139,dz=z-s.z-s.vz*.139;
        if(abs(dx)>.249)keys.add(dx<0?'KeyA':'KeyD');
        if(abs(dz)>.249)keys.add(dz<0?'KeyW':'KeyS');
        tick(dt);
        if(j%3===0)check(abs(P.y-W.swell(P.x,P.z,state.time)-.129)<.004&&clear(P.x,P.y,P.z),'浪面贴合',pt(),s.n)
     }
     clearKeys();check(s.done&&s.n===6&&s.clock>6,'六圈追光',dt,s.n,s.clock);
     R.reports['flow'+dt]=[s.n,f(s.clock)];
     press('KeyE');check(!s.done&&s.n===0,'追光重新计时');press('KeyQ');
     check(!Trips.active&&clear(P.x,P.y,P.z)&&!W.board.visible&&W.wake.value.z===0,'离板',pt())
   });
   await section('全景跟拍',()=>{
      const s=launch('splashFlow10'),{left:l,right:r,front:a,back:b}=W.limits;
      const width=(r-l)/(6.499*2),length=(b-a)/(5.994+7.291);
      check(width>=1.8&&width<=2.5&&length>=1.8&&length<=2.5,'可玩面积',width,length);
      R.reports.ratios=[f(width),f(length)];R.sight=0;
      for(let mode of [0,1]){
        if(mode)press('KeyC');
        for(let [x,z] of [[0,3.4],[l,a],[r,b],[l,b],[r,a],[0,-6.9],[0,a],[0,b],...W.goals]){
          for(let pan of [-.98,0,.98]){
            s.x=x;s.z=z;s.pan=pan;tick(0);shot('逐浪跟拍',P.x,P.y+.864,P.z);
            check(abs(P.x-(W.x-z))<.011&&abs(P.z-(W.z+x))<.011,'实际可达边界',pt());R.sight++
          }
        }
      }
      Trips.cast(state.time,.044);press('KeyQ')
   });
   for(let dt of [1/60,.033,.16])await section('滑索 '+dt,()=>{
      const s=launch('splashZip10');
      press('KeyE');keys.add('KeyW');for(let j=0;j<Math.ceil(.89/dt);j++)tick(dt);
      const fast=s.v;keys.clear();keys.add('KeyS');for(let j=0;j<Math.ceil(.467/dt);j++)tick(dt);
      check(s.v<fast,'飞索制动',fast,s.v);
      keys.clear();keys.add('KeyW');let j=0,best=Infinity;
      while(s.phase===1&&j++<1016){
        tick(dt);
        if(j%5===0){
          shot('飞索',P.x,P.y+.981,P.z);
          check(!solidAtFoot(P.x,P.z,P.y,.278,1.684,false),'滑行净空',pt())
        }
        check(abs(Z.lineY(s.trolley)-Z.carriage.position.y)<.011,'载具弧垂');
        const reach=Z.projected(s);best=min(best,abs(reach-Z.aim));
        if(reach>=Z.aim-.49*dt*s.v)press('Space')
      }
      clearKeys();for(let j=0;j<Math.ceil(2.772/dt);j++)tick(dt);
      check(s.phase===3&&s.dist<1.772&&abs(s.where-s.z)<.02,'入水预测',dt,s.phase,s.dist,s.z,s.where,best);
      R.reports['zip'+dt]=[s.phase,f(s.dist),f(s.z)];press('KeyR');
      check(!Trips.active&&state.swim&&clear(P.x,P.y,P.z),'入水后游泳',pt())
   });
   await section('自动松手与返场',()=>{
     const s=launch('splashZip10');
     press('KeyE');for(let i=0;i<422;i++)tick();
     check(s.phase===3&&s.z<Z.end-9.61&&s.z>Z.aim-1.67,'自动松手',s.phase,s.z);
     press('KeyE');check(!s.done&&s.z<Z.start+.02,'飞索重来');
     press('KeyQ');check(!Trips.active&&abs(P.y-Z.platform)<.031&&clear(P.x,P.y,P.z),'离场安全',pt());
     check(!!solidAtFoot(Z.x,Z.start,Z.lineY(Z.start)-1.59,.109,.25,false),'停靠吊篮重新锁定')
   });
   for(let dt of [1/60,1/30,.16])await section('漂流 '+dt,()=>{
      const s=launch('splashDrift10');let i=0;const n=Math.ceil(57/dt);
      while(!s.done&&i++<n){
         const goal=D.gates[s.n]?.offset??0;
         keys.clear();const err=goal-s.offset-s.velocity*.179;
         if(abs(err)>.204)keys.add(err>0?'KeyA':'KeyD');
         if(i<8)keys.add('KeyW');
         tick(dt);
         if(i%7===0){
           shot('漂流',P.x,.847,P.z);check(clear(P.x,-.226,P.z),'漂流净空',pt(),s.offset)
         }
      }
      clearKeys();R.reports['drift'+dt]=[s.score,f(s.clock)];
      check(s.done&&s.score===8&&s.clock>=25&&s.clock<=48,'八门成绩',s.score,s.clock);
      press('KeyE');check(!s.done&&s.n===0,'漂流重来');press('KeyQ');
      check(!Trips.active&&!D.tube.visible&&!VFX.wake.mesh.visible&&clear(P.x,P.y,P.z),'漂流离场')
   });
   await section('游线与航道',()=>{
     const route=Ferry10.route(8),sea=[];
     // Start the real voyage: the two occupied berths release their
     // waiting boat. Otherwise the last metres hit the parked vessel.
     const trip=Ferry10.sail(route.a,route.b);
     check(!!trip&&trip===Trips.active,'快艇离泊');
     for(let s=route.length-168;s<=route.length;s+=.33){
        const p=route.at(s);sea.push(p);
        if(p.x<177&&p.x>51){
          const b=solidAtFoot(p.x,p.z,.024,1.23,2.71,false);
          check(!b,'离岛快艇净空',f(p.x),f(p.z),b?.kind||b)
        }
     }
     Trips.leave(true);
     const berth=route.at(route.length);
     check(Ferry10.contact(berth.x,berth.z,.024,1.23,2.71),'候船恢复');
     let water=1e4,maxDepth=-1e4,steps=0;
     for(let j=0;j<487;j++)for(let k of [-D.outer,-3.914,0,3.914,D.outer]){
        const [x,z]=D.channel(TAU*j/487,k);
        maxDepth=max(maxDepth,groundY(x,z));
        if(abs(k)<D.outer){
          check(!solidAtFoot(x,z,-.239,.688,1.733,false),'全水道截面',f(x),f(z),k);
          check(coast(x,z)>0,'漂流走上沙滩',f(x),f(z));steps++
        }
        if(k===D.outer)for(let p of sea)water=min(water,hypot(p.x-x,p.z-z))
     }
     for(let i=0;i<=76;i++)for(let p of sea)water=min(water,hypot(p.x-127-i*.65,p.z-106.908));
     check(water>9&&maxDepth< -1.12,'净水范围',water,maxDepth);
     R.reports.sea=[f(water),maxDepth,steps];
     let err=0;
     for(let x=W.x-W.length*.5+.43;x<W.x+W.length*.5-.42;x+=.457)
       for(let z=W.z-W.width*.5+.39;z<W.z+W.width*.5-.37;z+=.47){
         const y=W.crest(x,z),h=surfaceAt(x,z,y+.34);
         err=max(err,abs(h-y+.051));check(abs(h-y)<.124,'驻波面支撑',f(x),f(z),h,y)
       }
     R.reports.wave=f(err)
   });
   await section('地标与视角',()=>{
      for(let id of ['splashGate10','splashFlow10','splashDrift10','splashZip10']){
        const arrived=[];
        for(let n of [0,1]){
          const p=warpSite(id,n);arrived.push(p);check(p&&clear(p.x,p.y,p.z),'落点',id,n,p)
        }
        check(hypot(arrived[0].x-arrived[1].x,arrived[0].z-arrived[1].z)>1.18,'两人错位落点',id);
        check(atlasOrder.includes(id)&&!!entries[id]&&A.contains(entries[id][0],entries[id][1]),'地图',id);
        warpTo(id);
        for(let third of [false,true]){
           state.third=third;moveView(state.time,2);moveView(state.time,2);
           const {x,y,z}=cam.position;check(cameraClear(x,y,z,.115),'入口视角',id,third,[x,y,z])
        }
      }
      const coach=VFX.coach;
      check(coach?.act&&abs(coach.act.y-Y)<.061,'驻波教练',coach?.act?.y);
      let count=0;
      A.planView((x,z,w,d)=>{check(Number.isFinite(x+z+w+d)&&w>0&&d>0,'底图矩形');count++},(p,d)=>{
         check(p.length>1&&p.every(v=>v.every(Number.isFinite))&&d>0,'底图线段');count++
      });
      check(count>=20,'设施底图',count)
   });
   await section('模型预算',()=>{
     let mesh=0,triangles=0,bytes=0;const used=new Set();
     A.root.traverse(o=>{
       const g=o.geometry;if(!g||used.has(g))return;
       used.add(g);mesh++;
       let pos=g.attributes.position;
       check(pos&&Object.values(g.attributes).every(v=>v.array.every(Number.isFinite))&&(!g.index||g.index.array.every(k=>k<pos.count)),'模型',o.name);
       bytes+=Object.values(g.attributes).reduce((a,v)=>a+v.array.byteLength,0)+(g.index?.array.byteLength||0);
       if(o.isMesh)triangles+=Math.floor((g.index?.count??pos.count)/3)
     });
     for(let station of A.zones)check(station.shell.children.some(m=>m.isMesh&&m.geometry.attributes.position.count>16),'未提交模型',station.shell.name);
     R.reports.geometry={mesh,triangles,bytes};
     for(let y of [4,72,199,530]){
       cam.position.set(102,y,103);cam.lookAt(112,1,104);cam.updateMatrixWorld();
       for(let f of detailCallbacks)f(cam,2,true);
       let draw=0,tri=0;
       A.root.traverseVisible(o=>{if(o.geometry){if(o.isMesh)tri+=(o.geometry.index||o.geometry.attributes.position).count*(o.count||1)/3;draw++}});
       R.budget.push([y,draw,Math.round(tri)]);
       if(y>=199){
           check(draw<=3&&tri<5600,'远景预算',draw,tri);
           // From the starting shore the roof must still have four posts
           // when fine geometry and hinges leave the render list.
           VFX.proxy.updateWorldMatrix(true,true);
           const ray=new T.Raycaster();
           for(const side of [-1,1])for(const end of [-1,1]){
              const x=Z.x+side*(6.451*.5-.642),z=101.875+end*(5.017*.5-.611);
              for(const h of [.172,1.76,3.014]){
                 ray.set(new V(x,Z.platform+h,z-.4),new V(0,0,1));
                 ray.far=.66;
                 check(ray.intersectObject(VFX.proxy,true).length>0,'远景遮阳棚立柱',side,end,h)
              }
           }
       }
     }
   })
 }finally{
   reset();state.time=old.t;state.peer=old.peer;state.seat=old.seat;state.third=old.third;state.nav=old.nav;sound.enabled=old.sound;
   place(start.x,start.z,start.yaw,start.pitch,start.y)
 }
 return JSON.stringify(R)
})()
