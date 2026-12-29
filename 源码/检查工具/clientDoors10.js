(()=>{
 // Check from each
 // commercial street's survey all the way into its actual shop, both ways.
 const old={p:{...P},seat:state.seat,peer:state.peer,started:state.started,nav:state.nav};
 const held=['traffic','road','greenway','liner','coastRide','riverRide','passRoad','guests'].map(k=>[k,partial9[k]]);
 const result={towns:0,walks:0,doors:0,ways:0,metres:0,steps:0,columns:0,checks:0,errors:[],focus:[]};
 const f=n=>Number.isFinite(n)?+n.toFixed(3):null;
 const test=(ok,...args)=>{result.checks++;if(!ok&&result.errors.length<50)result.errors.push(args);return !!ok};
 const city=Boroughs10,sites=new Set(),count=new Set();
 function follow(points,site,b,tag){
   const p=points[0];
   place(p.x,p.z,-b.a,-.078,p.y);stopMotion();
   let span=0;
   for(let i=1;i<points.length;i++){
     const a=points[i-1],u=points[i],d=hypot(u.x-a.x,u.z-a.z),n=Math.ceil(d/.127);
     for(let j=1;j<=n;j++){
       const x=a.x+(u.x-a.x)*j/n,z=a.z+(u.z-a.z)*j/n,y=P.y;
       result.steps++;
       if(!traverseGround(x,z)||hypot(P.x-x,P.z-z)>.028||abs(P.y-y)>.448){
          const o=solidAtFoot(x,z,supportAt(x,z,y));
          test(false,site.id,b.name,tag,f(x),f(z),f(y),o?.kind,o?.x,o?.z);return
       }
     }
     span+=d
   }
   test(!blocked(P.x,P.z,P.y)&&abs(P.y-points.at(-1).y)<.232,'height',b.name,tag,f(P.y),f(points.at(-1).y));
   result.metres+=span;result.ways++
 }
 try{
   state.started=true;state.seat=0;state.peer=null;clearKeys();
   for(let [k] of held)partial9[k]=null;
   for(const q of city.towns){
     for(const b of q.buildings){
       const doors=city.salons[b.kind].actions.map(a=>b.shopPose(a.x,a.z));
       Frontage10.columns(b,(x,z,r)=>{
         result.columns++;
         for(const q of doors){
           const gap=hypot(max(0,abs(x-q.x)-r),max(0,abs(z-q.z)-r));
           test(gap>.56,'apron clearance',b.name,f(x),f(z),f(gap))
         }
       })
     }
   }
   for(const site of CourtWalk10.rows){
     sites.add(site.q);result.walks++;
     for(let b of site.s.frontage){
        result.doors++;
        const d=site.h?b.x:b.z,kerb=SlowStreets10.at(site.r,d,0);
        const cabinet=b.shopPose(-5.53,5.31),door=b.at(0,b.d+1.41,b.F-.106),inside=b.at(0,cabinet.z);
        const line=[kerb,b.at(0,b.dist-.33,b.kerb),door,b.at(0,b.d-.361),inside,b.at(cabinet.x,cabinet.z)];
        if(site.q.key==='resort')result.focus.push({address:site.id,title:site.name,shop:b.name,angle:b.a,route:line.map(p=>[p.x,p.y,p.z].map(f))});
        follow(line,site,b,'in');
        const a=city.forPlayer();test(a?.label===city.salons[b.kind].actions[0].label,'E prompt',site.id,b.name,a?.label);
        follow(line.slice().reverse(),site,b,'out')
     }
   }
   for(const m of Galleria10.malls)for(const {c,id} of m.walks){
      sites.add(m.q);result.walks++;
      for(const f of c.stores){
         const t=f.ctx,p=t.at(0,0,1.22),s=t.at(0,0,f.shop.stop[1]),b={a:t.angle,name:f.shop.name};
         follow([p,s],id,b,'in');
         test(Boroughs10.forPlayer()?.label.includes(b.name),'商廊互动',b.name);
         follow([s,p],id,b,'out');result.doors++
      }
   }
   result.towns=sites.size;
   test(result.towns===28&&result.walks>=48&&result.doors>=90&&result.ways===2*result.doors,'coverage')
 }finally{
   for(let [k,v] of held)partial9[k]=v;
   state.peer=old.peer;state.seat=old.seat;state.started=old.started;state.nav=old.nav;
   const p=old.p;place(p.x,p.z,p.yaw,p.pitch,p.y);clearKeys()
 }
 result.metres=f(result.metres);return result
})()
