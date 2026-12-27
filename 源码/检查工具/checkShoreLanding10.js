(()=>{
 const ray=new T.Raycaster(),down=new V(0,-1,0),R={sites:0,rays:0,large:0,misses:0,touch:0,glides:0,low:0,drop:0,hovered:0,steps:0,failed:[],examples:[]};
 const start={...P},old={time:state.time,seat:state.seat,peer:state.peer,started:state.started,sound:sound.enabled,nav:state.nav};
 const f=x=>+x.toFixed(3),show=q=>[q.x,q.y,q.z].map(f);
 const fail=(...why)=>{R.misses++;if(R.failed.length<80)R.failed.push(why)};
 const tick=t=>{state.time+=t;seek(t);R.steps++};
 const probes=[[.041,.03],[-.187,.151],[.187,.151],[-.192,-.227],[.192,-.227],[-.261,.297],[.261,.297],[0,-.216]];
 try{
   clearKeys();stopMotion();sound.enabled=false;state.peer=null;state.started=true;state.seat=0;
   for(const s of ShoreVenues10.places){
      if(s.aquarium)continue;
      R.sites++;s.main.updateWorldMatrix(true,true);
      let n=0;
      for(let [ix,iz] of probes){
         const u=s.lot.w*ix,v=s.lot.d*iz;
         const start=s.at(u,s.height+14.07,v);
         ray.set(start,down);ray.far=s.height+14;
         const list=ray.intersectObject(s.main,true);R.rays++;
         const hit=list.find(q=>q.point.y>s.y+2.75);
         if(!hit){R.low++;continue}
         n++;const {x,y,z}=hit.point;
         const base=Flight10.base(x,z,start.y),foot=walkSupport10(x,z,base,bodyRadius);
         const error=y-base;
         // Find the first substantial roof surface. Non-load-bearing
         // trim and furniture can be under one step above the walkable one.
         if(error>.446){
            const tag=[s.id,show(hit.point),f(error),hit.object.material.name,f(base)];
            R.large++;
            if(R.examples.length<60)R.examples.push(tag);
            if(error>1.095||base<s.y+2.43)fail('穿过模型上表面',...tag)
         }
         clearKeys();place(x,z,-s.a,0,start.y);
         if(!toggleWing()||state.travel!=='wing'){fail('不能起飞',s.id,show(P));continue}
         toggleWing();
         const dt=[.0167,.047,.093,.153][R.rays%4];
         for(let j=0;j<Math.ceil(12/dt)&&state.autoLand;j++)tick(dt);
         const a=P.y;for(let j=0;j<26;j++)tick(.053);
         R.drop=max(R.drop,a-P.y);
         const landing=!state.travel&&grounded&&!state.airborne&&abs(foot-P.y)<.153&&
            !solidAtFoot(P.x,P.z,P.y,bodyRadius-.003,bodyHeight-.01,false);
         const hover=state.travel==='wing'&&!state.climbing&&!state.autoLand&&Flight10.fit(P.x,P.y,P.z);
         if(landing)R.touch++;else if(hover)R.hovered++;
         if(!(hover||landing)||abs(P.y-a)>.412||hypot(P.x-x,P.z-z)>.024||P.y<base-.411)
            fail('降落不稳',s.id,show(hit.point),show(P),[dt,f(base),f(foot),f(a),state.travel,grounded]);
         R.glides++
      }
      if(n<4)fail('屋顶采样不足',s.id,n)
   }
 }finally{
   state.time=old.time;state.peer=old.peer;state.seat=old.seat;state.started=old.started;sound.enabled=old.sound;state.nav=old.nav;
   clearKeys();place(start.x,start.z,start.yaw,start.pitch,start.y)
 }
 R.drop=f(R.drop);return R
})()
