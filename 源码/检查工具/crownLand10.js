(()=>{
 // Inject into a disposable district test. Start directly above folded
 // eaves with a stopped pack. Use the actual substeps and touchdown guard.
 const origin={...P},previous={peer:state.peer,nav:state.nav,seat:state.seat};
 const failed=[],samples=[],hands=new Set();
 let roofs=0,frames=0,facets=0,landed=0,dual=0,lowest=Infinity,highest=0;
 const f=n=>+n.toFixed(3);
 const ok=(v,...msg)=>{if(!v&&failed.length<16)failed.push(msg)};
 try{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   clearKeys();state.peer=null;state.nav='';state.seat=0;
   for(let q of Boroughs10.towns)for(let b of q.buildings){
      const H=b.level[b.n];roofs++;hands.add([b.form,b.style,b.hand].join('/'));
      const g=b.at(5.3,-4.63,H),seat=b.at(-5.68,.227,H),photo=b.at(0,7.211,H);
      const peer=safeSite(g.x,g.z,H,false,1.88,null);
      const other=peer&&safeSite(g.x,g.z,H,false,1.88,peer);
      ok(peer&&other&&hypot(other.x-peer.x,other.z-peer.z)>1.21,'dual',b.index);dual++;
      for(const [p,msg]of [[seat,'坐下'],[photo,'留影'],[g,'电梯']]){
         place(p.x,p.z,-b.a,-.094,H);
         const a=Boroughs10.forPlayer();
         ok(!solidAtFoot(p.x,p.z,H,.411,1.945,false)&&String(a?.label).includes(msg),'spot',b.index,msg,a?.label)
      }
      let best;
      for(const u of [-8.75,-6.323,-3.97,-2.334,2.927,5.721,7.975,9.111]){
         for(const z of [-5.591,-2.151,.512,3.104]){
            const p=b.at(u,z,H),top=Skins10.support(p.x,p.z,H+27,.011,-1);
            if(top<=H+2.66||best&&top<=best.top)continue;
            facets++;
            if(!Flight10.fit(p.x,top,p.z)||abs(Flight10.base(p.x,p.z,H+27)-top)>.009)continue;
            best={...p,top}
         }
      }
      ok(best,'cover',b.index);if(!best)continue;
      const {x,z,top}=best;
      lowest=min(lowest,top-H);highest=max(highest,top-H);
      ok(!Flight10.fit(x,top-.083,z),'hole',b.index);
      const height=top+5.368;
      place(x,z,0,-.061,height);state.travel='wing';Flight10.reset();
      state.autoLand=true;state.climbing=false;flight.descentAge=0;
      for(let i=0;i<115&&state.travel==='wing'&&state.autoLand;i++){
         Flight10.update(i%3===1?.047:.019,{x:0,z:0,side:0,f:0});frames++;
         ok(P.y>=top-.035,'crossed',b.index,f(P.y),f(top))
      }
      const pass=!state.travel&&abs(P.y-top)<.026&&hypot(P.x-x,P.z-z)<.0001&&!solidAtFoot(P.x,P.z,P.y,.266,1.822,false);
      ok(pass,'land',b.index,f(top),f(P.y),f(P.x),f(P.z));
      if(pass)landed++;
      if(samples.length<3)samples.push([b.index,f(P.x),f(P.y),f(P.z)])
   }
 }finally{
   clearKeys();state.peer=previous.peer;state.seat=previous.seat;state.nav=previous.nav;
   place(origin.x,origin.z,origin.yaw,origin.pitch,origin.y)
 }
 return {roofs,frames,facets,landed,dual,combinations:hands.size,lowest:f(lowest),highest:f(highest),samples,failed}
})()
