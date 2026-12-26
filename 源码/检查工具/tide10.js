(()=>{
 const {landmarks,interactions,root}=Tide10;
 let pass=0,failed=[],shown=[],walks=0,samples=0,actions=0,tests=[],endpoints=[],dist=0;
 const check=(value,where,...data)=>{if(value)pass++;else failed.push([where,...data])};
 const n=x=>+x.toFixed(3),here=id=>[...project(byId[id],P.x,P.z).map(n),n(P.y)];
 const label=a=>typeof a?.label==='function'?a.label():a?.label;
 state.third=false;state.started=true;state.ride=null;state.modal='';state.peer=null;dialogueNPC=null;sound.enabled=false;state.seat=0;
 if(Trips.active)Trips.leave(true);
 clearKeys();state.time=4.25;
 for(let v of ticks)v(state.time,.016);
 actorsUpdate(state.time,.016);
 function route(id,tag,list,sprint=false){
   const s=byId[id],[[a,b,y],...path]=list;
   clearKeys();place(...local(s,a,b),0,-.04,y);
   check(!blocked(P.x,P.z,y),tag+' start',here(id));
   let good=true,prev=[];
   for(let [x,z,h] of path){
     const [u,v]=local(s,x,z),dt=1/120,d=hypot(u-P.x,v-P.z);
     P.yaw=bearing(u,v);keys.add('KeyW');if(sprint)keys.add('ShiftLeft');
     let stuck=0,bad=null;
     for(let i=0;i<(d/pace.walk+.8)*120;i++){
       const X=P.x,Z=P.z;seek(dt);state.time+=dt;samples++;
       const step=hypot(X-P.x,Z-P.z);dist+=step;
       if(!bad)bad=solidAtFoot(P.x,P.z,P.y);
       if(hypot(P.x-u,P.z-v)<(sprint?.091:.063))break;
       if(step<.001){if(++stuck>5)break}else stuck=0
     }
     keys.clear();stopMotion();
     let ok=!bad&&hypot(P.x-u,P.z-v)<.18&&abs(P.y-h)<.206;
     if(!ok){
       const X=P.x+.065*sin(P.yaw),Z=P.z-.065*cos(P.yaw);
       const blockers=(walls.get(locKey(X,Z))||[]).filter(r=>P.y<r.top-.012&&P.y+1.822>r.bottom&&hit(r,X,Z,.316)).map(r=>[r.kind,...project(s,r.x,r.z).map(n),n(r.bottom),n(r.top),n(2*r.w),n(2*r.d)]);
       check(false,tag,[x,z,h],here(id),bad?.kind||bad,blockers.slice(0,3),supportAt(X,Z,P.y));good=false;break
     }
     walks++;prev=here(id)
   }
   if(good){check(true,tag);tests.push(tag)}
   return good
 }
 const paths=[
 ['F','west bridge → spring exit',[[22,0,2],[14,0,2],[0,0,2],[-14,0,2],[-15,.91,2],[-17.8,.91,2],[-20,.91,1.62]]],
 ['F','garden → swim',[[0,-12,2],[0,-5,2],[0,0,2],[0,5,2],[0,7.5,2],[-1,8.1,2],[-1,11.05,2],[-1,13.1,1.26],[-1,23.97,2],[-1,25.1,2],[-1,26.5,1.62]]],
 ['F','west stair → slide',[[14.44,16.97,2],[14.44,7.48,7.48],[-9.85,7.48,7.48]]],
 ['F','lobby → roof',[[0,0,2],[13.06,0,2],[13.06,7.61,2],[12.1,9.2,2],[12.06,17.84,2],[14.44,17.84,2],[14.44,7.48,7.48],[12.29,6.38,7.48],[12.29,-5.39,12.38],[7,-5.39,12.38],[7,1.2,12.38],[4,1.2,11.57],[-5,1.2,11.57],[-8.51,1.2,12.38]]],
 ['F','upper salon',[[14.44,7.48,7.48],[0,7.48,7.48],[0,-.49,7.48],[-10,-.49,7.48]]],
 ['H','covered bridge → pier',[[0,-9.13,2],[0,-5,2],[0,0,2],[0,5,2],[0,10,2],[0,15,2]]],
 ['H','lobby → loft',[[0,0,2],[0,5.998,2],[9.055,5.998,2],[9.055,-5.309,7.36],[.114,-5.309,7.36],[.114,2.16,7.36],[-4.312,2.192,7.36]]],
 ['H','sand → club',[[13.8,-.9,1.62],[10.975,-.9,2],[10.972,-3.726,2],[7.222,-3.726,2],[7.222,-1.635,2],[0,-1.635,2],[-9.97,-.9,2],[-13.67,-.9,1.62]]],
 ['H','boards → tender',[[0,0,2],[4.23,-2.79,2],[4.13,-1.318,2],[-4.525,-1.318,2],[-4.525,-3.066,2],[-5.86,1.077,2]]]
 ];
 for(let sprint of [false,true])for(let [site,key,pts] of paths)for(let rev of [false,true])route(site,key+(rev?' ←':' →')+(sprint?' run':' walk'),rev?pts.slice().reverse():pts,sprint);
 // Drop into the exact atlas arrivals, including the companion offset.
 for(let k of ['F','H','flume','spring','paddle','coral',...landmarks]){
   for(let seat of [0,1]){
     state.seat=seat;
     const ok=warpTo(k,{silent:true});
     for(let i=0;i<18;i++)seek(.033);
     discover();check(ok&&!blocked(P.x,P.z,P.y)&&abs(P.y-entries[k][2])<.35,'arrival '+k,seat,P);
     endpoints.push([k,seat,n(P.x),n(P.y),n(P.z),label(state.nearest)]);
     if(landmarks.includes(k))check(interactions.includes(state.nearest),'map action '+k,seat);
     if(k==='flume'||k==='tidePool'){
       const a={...P};toggleWing();for(let i=0;i<145;i++)seek(.01667);
       check(state.travel==='wing'&&P.y>22,k+' launch',P);
       if(state.travel==='wing'){toggleWing();for(let i=0;i<336;i++)seek(.0333)}
       check(!state.travel&&!blocked(P.x,P.z,P.y)&&abs(P.y-a.y)<.2&&hypot(P.x-a.x,P.z-a.z)<.36,k+' landing',P)
     }
   }
 }
 state.seat=0;
 warpTo('flume');discover();interact();
 if(state.ride){
   let r=state.ride;
   for(let i=0;i<=300;i++){r.step(i/300,P);check(Number.isFinite(P.y),'slide pose')}
   r.done();state.ride=null;stopMotion();
   check(hypot(P.x-103,P.z+47.9,P.y-1.26)<.02&&!blocked(P.x,P.z,P.y),'slide landing',{...P});
   route('F','swim out',[[-5,16.9,1.26],[-5,24.22,2]])
 }else check(false,'slide unavailable');
 const frames=(secs=1)=>{for(let i=0;i<Math.round(secs*60);i++){Trips.tick(1/60);if(Trips.active?.kind==='tideStroke')check(!blocked(P.x,P.z,P.y),'lane swim',[n(P.x),n(P.y),n(P.z)]);state.time+=1/60}Trips.lens(state.time,.0167);actorsUpdate(state.time,.0167);Trips.cast(state.time,.0167);check(cam.position.toArray().every(Number.isFinite),'activity camera')};
 function key(code){let e=new KeyboardEvent('keydown',{code,bubbles:true});document.body.dispatchEvent(e);document.body.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}))}
 for(let a of interactions){
   let p=safeSite(a.x,a.z,a.y,false,a.range-.06);if(!p){check(false,'action unreachable',label(a),a.x,a.z);continue}
   // Approach from the nearest free aisle using the actual W key integrator.
   let walked=false;
   for(let r of [1.97,1.42,.835])for(let j=0;j<16&&!walked;j++){
     const angle=j*TAU/16,u=p.x-r*sin(angle),v=p.z+r*cos(angle),h=surfaceAt(u,v,p.y);
     if(abs(h-p.y)>.4||blocked(u,v,h))continue;
     place(u,v,angle,-.09,h);keys.add('KeyW');
     for(let i=0;i<=r/pace.walk*120+8;i++){
       seek(1/120);samples++;
       if(hypot(P.x-p.x,P.z-p.z)<.076)break
     }
     keys.clear();stopMotion();discover();
     if(hypot(P.x-p.x,P.z-p.z)<.12&&state.nearest===a&&!blocked(P.x,P.z,P.y)){walked=true;dist+=r}
   }
   check(walked,'walk to trigger',label(a),a.x,a.z);
   if(state.nearest!==a){check(false,'discovery',label(a),label(state.nearest),p);continue}
   const before={...P};key('KeyE');let s=Trips.active;
   if(!s){check(false,'interact',label(a));continue}
   frames(.3);actions++;
   switch(s.kind){
    case 'tideRest':key('KeyC');frames(.35);check(partnerModels[state.seat].root.visible,'sitting');break;
    case 'tideSail':
      key('Space');frames(.1);
      for(let offset of [3,-6,11]){
        for(let i=0;i<abs(offset);i++)key(offset>0?'KeyD':'KeyA');
        key('Space');frames(.17)
      }
      check($('sessionData').textContent.includes('完成 3 次'),'sail score',$('sessionData').textContent);
      key('Space');frames(.17);check(!$('sessionData').textContent.includes('完成'),'sail reset');break;
    case 'tideStudy':key('KeyD');frames(.3);key('KeyA');frames(.17);break;
    case 'tideJuice':for(let i of [1,2,3]){key('Digit'+i);frames(1.16);check(!$('sessionHint').textContent.includes('正在'),'refill')}break;
    case 'tideStroke':
      key('KeyC');frames(.12);check(partnerModels[state.seat].root.visible,'swim pose');key('KeyC');key('KeyD');frames(.27);check($('sessionHint').textContent.includes('失拍 1'),'wrong stroke');
      key('Space');
      for(let i=0;i<20;i++){frames(i===10?1.062:.635);key(i%2?'KeyD':'KeyA')}
      frames(.6);check($('sessionData').textContent.includes('到边'),'finish swim',$('sessionData').textContent);break;
    default: check(false,'unknown',s.kind)
   }
   shown.push([label(a),s.kind]);key('KeyE');
   check(!Trips.active&&hypot(P.x-before.x,P.z-before.z,P.y-before.y)<.04&&!blocked(P.x,P.z,P.y),'safe return',s.kind);
   if(Trips.active)Trips.leave(true)
 }
 check(actions===interactions.length,'E coverage',actions,interactions.length);
 let geo=new Set(),bytes=0,tri=0,draws=0;
 root.traverse(m=>{
   const g=m.geometry;if(!g)return;
   draws++;tri+=((g.index||g.attributes.position).count/3)*(m.count||1);
   if(geo.has(g))return;geo.add(g);
   for(let a of [...Object.values(g.attributes),g.index].filter(Boolean)){
     bytes+=a.array.byteLength;check(a.array.every(Number.isFinite),'mesh data',m.name)
   }
 });
 return JSON.stringify({pass,failed,walks,samples,metres:n(dist),actions,interactions:interactions.length,geometry:{draws,tri:Math.round(tri),MiB:n(bytes/1048576)},endpoints,shown,tests})
})()
