
(()=>{
 const failed=[],assert=(b,name,...args)=>{if(!b&&failed.length<36)failed.push([name,...args])};
 const during=()=>Trips.lens(state.time,.016);
 let samples=0,wet=1e4,passages=0,bridge=1e4,deep=0,jets=0,landings=0,contacts=0,controls=0;
 const issues=new Set(),summaries=[];
 if(Trips.active)Trips.leave(true);
 state.seat=0;state.started=true;
 let ferries=[];
 if(typeof Harbor9!=='undefined')for(const r of Harbor9.routes)for(let j=0;j<=172;j++){
   const v=r.curve.getPointAt(j/172);ferries.push([v.x,v.z])
 }
 const conflicts=new Map();
 for(let n=1;n<=11;n++){
   const r=Ferry10.route(n);assert(!!r,'route',n);if(!r)continue;
   let at=2e3,bridges=0,dry=0,nearest=1e5,coastline=1e4,high=0;
   for(let d=0;d<=r.length+.491;d+=.49){
     const p=r.at(d),yaw=r.yaw(d),s=sin(yaw),c=cos(yaw);
     samples++;
     if(p.z< -560&&p.z> -810&&abs(p.x)<148)for(const [x,z] of ferries)nearest=min(nearest,hypot(p.x-x,p.z-z));
     if(n===3&&p.z>=-171.2&&p.z<=-155.1){
        bridge=min(bridge,p.x-1553,1639-p.x);bridges++
     }
     for(let u of [-1.3,0,1.3])for(let v of [-3.74,-2.24,-.836,.717,2.177,3.581]){
       const x=p.x+u*c+v*s,z=p.z+u*s-v*c,sh=coast(x,z);deep++;
       coastline=min(coastline,sh);wet=min(wet,sh);
       if(sh<3.14)dry++;
       if(typeof walls==='undefined')continue;
       for(const q of walls.get(locKey(x,z))||[]){
          if(q.top<-.639||q.bottom>3.114||!hit(q,x,z,.267))continue;
          const key=[n,q.kind,Math.round(q.x),Math.round(q.z)].join(' ');
          contacts++;
          if(!conflicts.has(key))conflicts.set(key,[key,q.bottom,q.top]);
       }
     }
   }
   assert(!dry,'shore',n,dry);
   if(n===3)assert(bridges>0&&bridge>26,'bridge',n);
   assert(nearest>21.8,'old ferry path',n,nearest);
   for(let reverse of [false,true]){
      const from=reverse?r.b:r.a,to=reverse?r.a:r.b,d=Ferry10.docks[from],dest=Ferry10.docks[to];
      place(d.landing.x,d.landing.z,d.yaw,0,d.landing.y);
      discover();
      let prompt=state.nearest?.label;
      if(typeof prompt==='function')prompt=prompt();
      assert(typeof prompt==='string'&&prompt.includes('快艇'),'E action',from,prompt);
      const ok=Ferry10.sail(from,to);assert(!!ok,'board',from,to);if(!ok)continue;
      const s=Trips.active;
      for(let key of ['KeyC','KeyC','KeyC','KeyF','KeyF']){
         Trips.press(key);during();controls++;assert(Number.isFinite(cam.position.length()),'camera',n)
      }
      assert(s.rate===4,'boost',n,s.rate);
      let count=0;
      while(Trips.active&&count++<2800){
        state.time+=.033;Trips.tick(.033);jets++;
        if(Trips.active)assert(Number.isFinite(P.x+P.z+P.y+P.yaw),'pose',n)
      }
      assert(!Trips.active&&hypot(P.x-dest.landing.x,P.z-dest.landing.z)<1.25,'dock',from,to,P.x,P.z);
      if(Trips.active)Trips.leave(true);
      for(let frame=0;frame<12;frame++)seek(.02);
      assert(!blocked(P.x,P.z,P.y)&&abs(P.y-dest.landing.y)<.13,'arrival',to,P.x,P.z,P.y);
      landings++;
   }
   summaries.push({n,length:+r.length.toFixed(2),seconds:+r.duration.toFixed(2),coast:+coastline.toFixed(2),oldFerry:nearest>=1e5?null:+nearest.toFixed(2),bridges})
 }
 for(let d of [Ferry10.docks[0],Ferry10.docks[12]]){
   for(let dir of [-1,1]){
      const a=dir===1?d.road+d.sign:d.landing.z;
      place(d.landing.x,a,dir*d.sign>0?PI:0,0,dir===1?1.688:.62);
      keys.clear();keys.add('KeyW');
      for(let i=0;i<390;i++){
         seek(.02);
         if(abs(P.z-(dir===1?d.landing.z:d.road+d.sign))<.4)break
      }
      keys.clear();
      assert(abs(P.z-(dir===1?d.landing.z:d.road+d.sign))<.53,'walk',d.n,dir,P.x,P.z,P.y);passages++
   }
 }
 for(const [a,b]of [[1,2],[3,7],[10,8]]){
   const d=Ferry10.docks[a];place(d.landing.x,d.landing.z,0,0,d.landing.y);Ferry10.sail(a,b);
   Trips.press('KeyE');Trips.tick(.015);assert(Trips.active?.leg===1,'transfer',a,b);
   Trips.press('KeyE');
   const e=Ferry10.docks[b];
   assert(!Trips.active&&hypot(P.x-e.landing.x,P.z-e.landing.z)<1,'transfer exit',b)
 }
 for(const v of conflicts.values())assert(false,'clearance',...v);
 return JSON.stringify({failed,count:samples,deep,wet,bridge,jets,controls,landings,passages,contacts,summaries})
})()
