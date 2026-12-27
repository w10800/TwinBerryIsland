(()=>{
 // Exterior collision is checked from rendered triangles. Do not derive
 // a wall from the collision grid and then "prove" it occupies that grid.
 const all=CitySquares10.places,initial={...P},old={t:state.time,seat:state.seat,peer:state.peer,nav:state.nav,sound:sound.enabled};
 const R={sites:0,checks:0,rays:0,facades:0,roofs:0,landed:0,hovered:0,frames:0,maxDrop:0,failed:[]};
 const f=x=>+x.toFixed(4),pos=q=>[q.x,q.y,q.z].map(f);
 const check=(v,...why)=>{R.checks++;if(!v&&R.failed.length<24)R.failed.push(why);return !!v};
 const ray=new T.Raycaster(),d=new V();
 const step=dt=>{state.time+=dt;seek(dt);R.frames++};
 function visual(s,a,b){
   d.subVectors(b,a);ray.far=d.length();ray.set(a,d.normalize());
   R.rays++;return ray.intersectObject(s.main,true)[0]?.point
 }
 function surface(s,x,z){
   const start=s.at(x,243,z),low=s.at(x,0,z),hit=visual(s,start,low);
   if(!hit||hit.y<s.y+2.76)return false;
   const y=hit.y,h=Flight10.base(hit.x,hit.z,y+1.093);
   if(!check(abs(h-y)<.354,s.id,'外壳与喷射背包高度不符',pos(hit),f(h)))return false;
   const cap=Flight10.ceiling(hit.x,hit.z,h-3.578);
   check(!Flight10.fit(hit.x,h-.192,hit.z)&&cap<h-1.757,s.id,'可由室内穿过屋顶',pos(hit),[f(cap),f(h)]);
   clearKeys();place(hit.x,hit.z,-s.a,0,h+5.613);
   if(!check(toggleWing()&&state.travel==='wing',s.id,'屋顶上方起飞',pos(P)))return false;
   toggleWing();
   const dt=[1/60,.047,.094,.153][s.variant%4];
   for(let j=0;j<Math.ceil(5/dt)&&state.autoLand;j++)step(dt);
   const first=P.y;for(let j=0;j<18;j++)step(.066);
   const ground=!state.travel&&grounded&&!state.airborne&&abs(walkSupport10(P.x,P.z,P.y,bodyRadius)-P.y)<.151;
   const hold=state.travel==='wing'&&!state.autoLand&&!state.climbing&&Flight10.fit(P.x,P.y,P.z);
   const ok=check((ground||hold)&&!state.autoLand&&abs(P.y-h)<.241&&
      hypot(P.x-hit.x,P.z-hit.z)<.017&&abs(P.y-first)<.247,s.id,'屋面不稳',pos(hit),pos(P),[state.travel,f(h),f(first)]);
   if(ok&&ground)R.landed++;else if(ok)R.hovered++;
   R.maxDrop=max(R.maxDrop,first-P.y);R.roofs++;
   return true
 }
 try{
   clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   sound.enabled=false;state.ride=null;state.peer=null;state.seat=0;Guests9.clear();
   for(let s of all){
      s.main.updateWorldMatrix(true,true);R.sites++;
      let walls=0;
      for(let k of [-1,1])for(let z of [-2.337,5.071]){
        const a=s.at(k*28,1.318,z),b=s.at(k*7.55,1.318,z),hit=visual(s,a,b);
        if(!hit)continue;
        // Allow a shallow decorative blade before the substantial wall.
        let pass=false;
        for(let v=-.156;v<=.942;v+=.099){
           if(solidAtFoot(hit.x+v*d.x,hit.z+v*d.z,s.y+.009,bodyRadius,bodyHeight,false)){pass=true;break}
        }
        check(pass,s.id,'可穿透临街墙面',pos(hit));walls++;R.facades++
      }
      if(['kite','petal','ripple'].includes(s.type))check(walls>=2,s.id,'两侧外墙样本',walls);
      if(s.type==='twin'){
        for(let a of s.actions.filter(a=>a.label.includes('望远镜'))){
          surface(s,(a.x-s.x)*(s.a?-1:1)+1.232,(a.z-s.z)*(s.a?-1:1)-.428)
        }
      }else{
        const point=s.type==='oasis'?[s.info.plaza[0]+.811,s.info.plaza[2]]:s.type==='terrace'?[14.77,.137]:[-7.819,-3.118];
        check(surface(s,...point),s.id,'屋顶无接触面')
      }
   }
   check(R.landed>=all.length,'可实际着陆的屋面数不足',R.landed);
   R.maxDrop=f(R.maxDrop)
 }finally{
   clearKeys();sound.enabled=old.sound;state.seat=old.seat;state.time=old.t;state.nav=old.nav;state.peer=old.peer;
   place(initial.x,initial.z,initial.yaw,initial.pitch,initial.y)
 }
 return JSON.stringify(R)
})()
