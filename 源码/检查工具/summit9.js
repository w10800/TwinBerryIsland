(()=>{
 // Check V9 in the disposable test page. Session awards and photo writes
 // are counted locally, never submitted to the account or photo journal.
 const failed=[],wins=[],pics=[];
 let cases=0;
 const check=(ok,label,value=null)=>{cases++;if(!ok&&failed.length<18)failed.push({label,value})};
 const hold={award:Life9.award,photo:Trips.snapshot,clock:Trips.clock,person:{...P},room:state.peer,seat:state.seat,
   joined:state.joined,started:state.started,now:state.time,enabled:sound.enabled};
 const step=.051;
 const close=()=>{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();keys.clear()};
 function tick(s,n,input=()=>({h:0,v:0})){
    for(let j=0;j<n&&!s.done&&s===Trips.active;j++){
       state.time+=step;s.t+=step;s.tick(step,input(s))
    }
 }
 try{
   close();state.started=true;state.peer=null;state.joined=false;state.seat=0;sound.enabled=false;
   Life9.award=k=>wins.push(k);
   Trips.snapshot=k=>pics.push(k);
   Trips.clock=()=>state.time;
   check(Massif.height(-135,-69)===-100,'preserve Cloudfall');
   check(Massif.height(-670,-710)>539&&Massif.height(-670,-710)<540&&Massif.points.crestTop.y===540,'height of main summit');
   check(Massif.height(-1361,-748)-Massif.height(-1393,-748)>135,'sea-facing drop');
   for(let x=-327;x<=-178;x+=3)for(let z=-375;z<=-234;z+=3){
      check(Massif.height(x,z)<1.681,'flat hotel reserve',[x,z])
   }
   for(const [id,p] of Object.entries(Massif.points))for(let seat of [0,1]){
      const q=warpSite(id,seat);
      check(q&&Math.abs(p.y-q.y)<.35&&!solidAtFoot(q.x,q.z,q.y),'arrival '+id+' · '+seat,q)
   }
   for(const [id,path] of Massif.paths.entries()){
      let last=0;
      for(let d=0;d<path.length;d+=.173){
        const p=path.at(d),y=supportAt(p.x,p.z,p.y+.137,bodyRadius);
        check(Number.isFinite(y)&&(!d||Math.abs(last-y)<stepLimit)&&!solidAtFoot(p.x,p.z,y,bodyRadius,bodyHeight,false),'open trail '+id,[d,y,last]);
        last=y
      }
   }
   // Surface samples alone would miss the engine's cumulative incline
   // limit. Walk the real player uphill and downhill along each route.
   for(let [id,path] of Massif.paths.entries())for(let direction of [-1,1]){
      let d=direction>0?0:path.length,p=path.at(d);
      place(p.x,p.z,path.heading(d),0,supportAt(p.x,p.z,p.y+.108,bodyRadius));
      let stopped=-1;
      for(let i=0;i<path.length;i+=.097){
         d=direction>0?min(path.length,i+.097):max(0,path.length-i-.097);
         let q=path.at(d);
         if(!traverseGround(q.x,q.z,P.y)){stopped=d;break}
         riseAndFall(.097/pace.walk)
      }
      check(stopped<0,'traverse '+id+' / '+direction,stopped)
   }
   for(let id of Object.keys(Massif.points)){
      check(Trips.play(id)&&document.getElementById('choice0')?.onclick,'activity menu '+id);close()
   }
   for(let [from,to] of [[0,1],[1,2],[2,1],[1,0]]){
      const s=Trails.rail(from,to),before=wins.length;
      tick(s,16);check(wins.length===before,'rail cannot pay early');tick(s,1000);
      check(s.done&&s.progress>.999&&wins.length===before+1&&wins.at(-1)==='rail','rail '+from+' to '+to);
      Trips.press('KeyE');check(!Trips.active,'train exit')
   }
   for(let route of [0,1,2])for(let reverse of [false,true]){
      const before=wins.length,s=Trails.hike(route,reverse);Trips.press('KeyQ');
      const steps=Math.ceil((Massif.paths[route].length/10.716+24)/step);
      for(let i=0;i<steps&&!s.done;i++){
         tick(s,1);
         if(!s.quiz)continue;
         const answer=Trails.stationsOnTrail[reverse?4-s.next:s.next][4],next=s.next;
         Trips.press(answer?'KeyQ':'KeyE');
         check(s.quiz&&s.next===next,'wrong botany answer');
         Trips.press(answer?'KeyE':'KeyQ')
      }
      check(s.done&&s.count===(route?0:5),'complete trail '+route,reverse);
      check(wins.length===before+(route===0?1:0),'trail award');close()
   }
   const w=Trails.watch();Trips.press('KeyE');
   check(w.index===0&&!pics.length,'steady the telescope first');
   for(let j=0;j<3;j++){Trips.press('Space');tick(w,21);Trips.press('KeyE')}
   check(w.done&&pics.length===3&&wins.at(-1)==='cliff','three whale portraits',pics);close();
   const before=wins.length;
   const drift=Trails.glide();tick(drift,930);
   check(drift.done&&drift.score<5&&wins.length===before,'unsteered flight is not a success',drift.score);close();
   const air=Trails.glide();
   let safety=Infinity;
   tick(air,930,s=>{
      safety=Math.min(safety,P.y-Massif.clear(P.x,P.z));
      const next=Trails.gliding.gates[s.index];
      return {h:next?clamp(.23*(next.k-s.k),-1,1):0,v:0}
   });
   check(air.done&&air.score===8&&wins.at(-1)==='glide'&&wins.length===before+1,'steer through all gates',air.score);
   check(safety>4,'air clearance',safety);close();
   for(let key of ['summitRail','summitWatch','summitHike','summitGlide']){
      state.joined=true;state.peer={trip:{id:713,kind:key,from:0,to:1,start:state.time,u:0,index:0,d:0,route:0,next:0}};
      check(Trips.join()&&Trips.active?.kind===key&&Trips.together()?.id===713,'shared outing '+key);
      state.peer=null;state.joined=false;close()
   }
 }finally{
   close();Life9.award=hold.award;Trips.snapshot=hold.photo;Trips.clock=hold.clock;
   state.joined=hold.joined;state.peer=hold.room;state.seat=hold.seat;state.started=hold.started;state.time=hold.now;sound.enabled=hold.enabled;
   const q=hold.person;place(q.x,q.z,q.yaw,q.pitch,q.y)
 }
 return JSON.stringify({cases,failed,wins,pics})
})()
