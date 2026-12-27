(()=>{
 // Inject into districts.cjs in the same lexical scope as the game.
 // Every F/X/W, Space and Q case runs through the ordinary jet toggle
 // and input integrator. Feet are checked again after the pack is off.
 const X=75,Z=-318,F=1.9,H=5.5,deck=n=>F+H*n;
 const initial={p:{...P},time:state.time,started:state.started,seat:state.seat,peer:state.peer,nav:state.nav,
   sound:sound.enabled,level:Flight10.mark,travel:state.travel,third:state.third};
 const failed=[],landings=[],floors=[],distances=[],edges=[];
 const profiles=[1/120,1/60,.047,.093,.159];
 let checks=0,flights=0,sweeps=0,samples=0,walkSteps=0,maxZDrift=0,maxDrop=0,marker=null,edgeHover=0,edgeStable=0;
 const f=x=>+x.toFixed(4),feet=()=>[P.x,P.y,P.z].map(f);
 const check=(ok,name,actual,target)=>{checks++;if(!ok&&failed.length<36)failed.push([name,actual,target])};
 const level=n=>{for(let j=0;j<20&&Flight10.mark!==n;j++)Flight10.notch(Math.sign(n-Flight10.mark))};
 function frame(dt){state.time+=dt;seek(dt);sweeps++}
 function run(t,input=[],dt=1/60){
   clearKeys();for(let k of input)keys.add(k);
   for(let u=0;u<t-1e-8;u+=dt)frame(min(dt,t-u));
   clearKeys()
 }
 function launch(x,z,y,yaw=0){
   clearKeys();place(x,z,yaw,0,y);
   toggleWing();flights++;
   check(state.travel==='wing','喷射背包起飞',feet(),solidAtFoot(x,z,y+.008,.366,1.871,false)?.kind);
   return state.travel==='wing'
 }
 function land(label,expected,dt,tol=.055,keep=true){
   const x=P.x,z=P.z,h=P.y;
   if(state.travel!=='wing'){check(false,label+' 没有启动喷射背包',feet(),expected);return}
   toggleWing();
   check(state.autoLand,label+' 进入降落',feet(),expected);
   let low=h;
   for(let j=0;j<Math.ceil(14/dt)&&state.travel==='wing'&&state.autoLand;j++){
     frame(dt);low=min(low,P.y)
   }
   const first=P.y;
   run(.884,[],.058);
   const drift=hypot(P.x-x,P.z-z),drop=first-P.y;
   maxZDrift=max(maxZDrift,drift);maxDrop=max(maxDrop,drop);
   const ok=state.travel===''&&!state.autoLand&&!state.airborne&&grounded&&drift<.0015&&
     low>=expected-tol&&abs(first-expected)<=tol&&abs(P.y-expected)<=tol&&drop<=.294&&
     !solidAtFoot(P.x,P.z,P.y,.264,1.817,false);
   check(ok,label,[f(x),f(z),f(h),f(low),f(first),f(P.y),state.travel,grounded],f(expected));
   if(keep)landings.push([label,f(x),f(z),f(first),f(P.y),f(expected)]);
   return P.y
 }
 function descend(label,x,z,expected,dt=.047,tol=.056,h=91,keep=true){
   if(launch(x,z,h))return land(label,expected,dt,tol,keep)
 }
 // The pack sweeps a 366 mm radius, while a pedestrian stands on a
 // 266 mm support disk. A valid brake is allowed to leave the player
 // hovering, but it must release automatic descent and remain stable.
 function edgeCase(label,x,z,minY,start,dt,mustLand=false){
   if(!launch(x,z,start))return;
   toggleWing();
   check(state.autoLand,label+' 请求降落',feet(),true);
   let low=P.y;
   for(let j=0;j<Math.ceil(12/dt)&&state.travel==='wing'&&state.autoLand;j++){
     frame(dt);low=min(low,P.y)
   }
   const first=P.y,mode=state.travel,finished=!state.autoLand;
   run(3.514,[],.087);
   const hover=mode==='wing'&&state.travel==='wing'&&Flight10.fit(x,P.y,z)&&!state.climbing;
   const stable=mode===''&&state.travel===''&&grounded&&!state.airborne&&
     abs(walkSupport10(P.x,P.z,P.y,bodyRadius)-P.y)<.144&&!blocked(P.x,P.z,P.y);
   const drift=hypot(P.x-x,P.z-z);
   const ok=finished&&!state.autoLand&&drift<.0015&&low>=minY-.16&&P.y>=minY-.16&&
      abs(first-P.y)<.294&&(stable||hover&&!mustLand);
   maxZDrift=max(maxZDrift,drift);maxDrop=max(maxDrop,first-P.y);
   if(ok&&hover)edgeHover++;if(ok&&stable)edgeStable++;
   const row=[label,+x.toFixed(6),+z.toFixed(6),f(start),f(first),f(P.y),state.travel||'foot',state.autoLand];
   edges.push(row);check(ok,'边沿站稳或安全悬停',row,[minY,mustLand]);
 }
 // The skylight is an eight-ring patch over a rounded rectangle.
 // Independently solve the radial scale from its actual cross-section,
 // retaining the small central closing disk. This rejects a flat square
 // or an enclosing cylinder masquerading as the arch.
 function lens(x,z){
   const a=abs(x-X),b=abs(z-(Z+7));
   let l=0,r=1;
   for(let j=0;j<23;j++){
     const q=(l+r)*.5;
     if(hypot(max(0,a-10*q),max(0,b-4*q))<=6*q)r=q;else l=q
   }
   const k=max(.128,r),j=clamp(Math.floor((1-k)/.109),0,7),u=1-.109*j,v=u-.109;
   return deck(6)+.39+4.793*(1-(u*u+(v*v-u*u)*(u-k)/.109))
 }
 function footprint(x,z,w,d,r){
   return hypot(max(0,abs(x)-w*.5+r),max(0,abs(z)-d*.5+r))-r
 }
 function slabGrid(){
   for(let n=0;n<=12;n++){
     const y=deck(n),tower=n>6,j=n-7,cx=tower?-2-1.62*j:0,cz=tower?-16:1;
     const w=tower?63.6-j*4.1:78,d=tower?19.6:52,r=tower?7.5:9;
     let count=0;
     for(let u=-w*.5+.47;u<w*.5;u+=1.23)for(let v=-d*.5+.47;v<d*.5;v+=1.097){
       if(footprint(u,v,w,d,r)>-.409)continue;
       const dx=u+cx,dz=v+cz;
       if(n>0&&n<=6){
         const hole=n===6?footprint(dx,dz-7,32,20,6):footprint(dx,dz-5,32,24,2);
         if(hole<.473||((n===1||n===3)&&dz>16.59&&abs(dx)<8.49))continue
       }
       const x=X+dx,z=Z+dz;
       const a=surfaceAt(x,z,y+.03),b=Flight10.base(x,z,y+.052),c=supportAt(x,z,y+.03);
       samples++;count++;
       check(a>=y-.046&&b>=y-.046&&c>=y-.046,'楼板缺口 '+(n+1)+'F',[f(x),f(z),f(a),f(b),f(c)],f(y))
     }
     const lift=descend('电梯厅 '+(n+1)+'F',75,-335.7,y,profiles[n%profiles.length],.042,y+.67,false);
     floors.push([n+1,count,f(lift??-99)])
   }
   for(let n of [1,3]){
      const y=deck(n),x=75,z=-295.42;
      check(Flight10.base(x,z,y+.102)<y-1,'保留中庭南侧开口 '+(n+1)+'F',Flight10.base(x,z,y+.102),y)
   }
 }
 function walk(name,from,to,h){
   clearKeys();place(from[0],from[1],Math.atan2(to[0]-from[0],from[1]-to[1]),0,h);
   const dist=hypot(to[0]-from[0],to[1]-from[1]),n=Math.ceil(dist/.078);
   for(let j=1;j<=n;j++){
     const x=from[0]+(to[0]-from[0])*j/n,z=from[1]+(to[1]-from[1])*j/n;
     walkSteps++;
     const ok=traverseGround(x,z);riseAndFall(.078/pace.walk);
     if(!ok||hypot(P.x-x,P.z-z)>.043||abs(P.y-h)>.36){
       const obj=solidAtFoot(x,z,P.y,.282,1.824,false);
       check(false,name,[...feet(),obj?.kind,obj?.x,obj?.z],[x,z]);return
     }
   }
   distances.push([name,f(dist)])
 }
 try{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   clearKeys();Guests9.clear();state.started=true;state.seat=0;state.ride=null;state.peer=null;state.nav='';sound.enabled=false;
   // Exact reported interaction from the rooftop. F, face south, fly
   // forward, tap X to brake, then F again with the brake released.
   const s=Mall10.landmarks.mallSky;
   if(launch(s.x,s.z,s.y,s.yaw)){
     level(2);run(2.15);
     check(P.y>s.y+3,'露台上方起飞净空',feet(),s.y);
     keys.add('KeyW');for(let j=0;j<300&&P.z< -311.47;j++)frame(1/60);
     run(.281,['KeyX']);
     marker=feet();
     check(abs(P.x-X)<.25&&abs(P.z+311)<1.13,'从望远镜到天窗中心',marker,[75,81.3,-311]);
     land('露台飞至中庭中心 X→F',lens(P.x,P.z),.071,.36)
   }
   for(let [i,dt] of profiles.entries()){
     descend('F 玻璃中心 '+i,80,-311,lens(80,-311),dt,.39);
     descend('F 露台 '+i,75,-327.362,67.9,dt,.046,91,false)
   }
   for(let [x,z] of [[75,-311],[68,-311],[75,-306],[66,-306],[89.55,-311.72],[87,-304.3],[71,-316.45],[63,-315.3],[75,-319.6]]){
     descend('穹顶分带',x,z,lens(x,z),.059,.48)
   }
   // Manual downward thrust must stop before F is even requested.
   if(launch(80,-311,57)){
     level(6);run(2.22,['KeyQ'],.093);
     check(state.travel==='wing'&&abs(P.y-lens(80,-311))<.56,'Q 手动降至玻璃',feet(),lens(80,-311));
     land('Q→F 收起',lens(80,-311),.067,.437)
   }
   // The original high atrium must remain hollow below the glass.
   if(launch(80,-311,27.1)){
     level(6);run(1.849,['Space'],.073);
     const top=lens(80,-311);
     check(P.y>top-2.861&&P.y<top-1.732,'从下向上被玻璃挡住',feet(),top);
     land('穹顶下方通一楼',1.9,.082,.057)
   }
   descend('穹顶下保留五层帆桥',75,-306,23.9,.093,.046,31.1);
   for(let [x,z] of [[75,-323.48],[106,-318],[47,-313],[75,-297]])descend('七层天窗花园',x,z,deck(6));
   for(let n=7;n<=11;n++){
     const x=X+28.5-3.67*(n-6)+2.37;
     descend('东露台 '+(n+1)+'F',x,-334,deck(n),.061,.053)
   }
   // The exit awnings have usable headroom underneath. Start between
   // storeys to avoid testing a higher projecting cornice by accident.
   descend('南门檐',75,-288.28,6.95,.043,.163,10.9);
   descend('西门檐',33.04,-331.25,6.108,.061,.164,6.74);
   for(let [x,z] of [[115,-315],[35,-314],[97,-290.1],[98,-344.3]])descend('七层外挑环带',x,z,deck(6)+.151,.093,.234);
   for(let [u,v] of [[-.692,.176],[-.41,-.25],[.18,.51],[.626,-.145]]){
     const x=75-15.11+u*11.41,z=-318-15.17+v*6.31;
     const cloth=deck(12)+3.79+1.419*sin(u*PI*1.32+v*.64)+.361*v*v;
     descend('风帆棚',x,z,cloth,.081,.935)
   }
   edgeCase('北侧楼板',50.11,-344.158,67.9,88,.063);
   edgeCase('北侧护栏',70.102,-344.158,67.9,88,.091);
   // Outer face of the straight rail on the north end of 13F. At .26599
   // even the walking disk is in contact. Test 10 micrometres inside both
   // tolerances and exercise the immediate finish branch as well.
   const outer=Z-16-19.6/2-.085/2;
   for(const [i,d] of [.26599,.26601,.26799,.301,.345,.36599].entries()){
      const z=outer-d;
      edgeCase('护栏高空 '+d,65,z,67.9,88,profiles[i%profiles.length],i===0);
      edgeCase('护栏贴面 '+d,65,z,67.9,69.88+.031,profiles[(i+3)%profiles.length],i===0)
   }
   // The free-fall path does not call Flight10. It must see the same roof.
   for(let [x,z,h] of [[80,-311,lens(80,-311)],[75,-327.362,67.9],[106,-318,34.9]]){
     clearKeys();place(x,z,0,0,h+5.612);run(1.93,[],.062);
     check(grounded&&abs(P.y-h)<.416,'徒步重力承托',feet(),f(h));
     if(typeof keyDown==='function')keyDown({code:'Space',target:document.body,preventDefault(){}});else jumpQueue=.18;
     frame(1/60);run(.137-1/60);const apex=P.y;run(1.315);
     check(apex>h+.319&&grounded&&abs(P.y-h)<.416,'屋面起跳回落',[...feet(),f(apex)],f(h))
   }
   slabGrid();
   walk('南门净空',[75,-286.836],[75,-295.61],1.9);
   walk('西门净空',[32.57,-331.25],[39.06,-331.25],1.9);
   walk('风帆露台通电梯厅',[75,-327.362],[75,-335.7],67.9);
   walk('七层天窗前走道',[69,-323.482],[81,-323.482],34.9)
 }finally{
   clearKeys();if(state.travel==='wing')level(initial.level);
   else if(Flight10.mark!==initial.level){state.travel='wing';level(initial.level)}
   state.peer=initial.peer;state.seat=initial.seat;state.started=initial.started;state.time=initial.time;
   state.nav=initial.nav;state.third=initial.third;sound.enabled=initial.sound;
   const p=initial.p;place(p.x,p.z,p.yaw,p.pitch,p.y)
 }
 return JSON.stringify({checks,flights,sweeps,samples,walkSteps,maxZDrift:f(maxZDrift),maxDrop:f(maxDrop),marker,floors,landings,distances,edges,edgeHover,edgeStable,failed})
})()
