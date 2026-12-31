(()=>{
 const out={readers:0,doors:0,offers:0,checked:0,panels:0,pages:0,pauses:0,returns:0,steps:0,errors:[]};
 const before={...P},st={peer:state.peer,seat:state.seat,started:state.started,nav:state.nav};
 const moving=['traffic','road','liner','greenway','coastRide','riverRide','guests'],prior=moving.map(k=>partial9[k]);
 const test=(x,...why)=>{if(!x&&out.errors.length<32)out.errors.push(why);return x};
 const finish=()=>{if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);clearKeys()};
 const wallet=Citizen.profile?.cash,stock=JSON.stringify(Citizen.profile?.inventory);
 try{
    finish();state.started=true;state.seat=0;state.peer=null;
    for(const k of moving)partial9[k]=null;
    const picks=new Set();
    for(const m of Galleria10.malls)for(const f of m.shops){
      const c=f.ctx,s=f.shop;
      if(!s.read104)continue;
      const q=s.read104;out.readers++;
      const move=(u,v)=>{
         const a=c.at(u,0,v),x=P.x,z=P.z,d=Math.ceil(hypot(a.x-x,a.z-z)/.146);
         for(let j=1;j<=d;j++){out.steps++;if(!traverseGround(x+(a.x-x)*j/d,z+(a.z-z)*j/d)||!grounded||abs(P.y-a.y)>.07)return false}
         return true
      };
      const p=c.at(0,0,1.46);
      place(p.x,p.z,-c.angle,-.08,p.y);
      if(!test(move(0,-2.103)&&move(q[0],-2.103)&&move(...q),c.id,'enter'))continue;
      const a=GalleriaDesign10.forPlayer(m.q);
      if(!test(a?.label.includes('翻阅小书')&&a.label.includes(s.name)&&Interaction10.street(a),c.id,'read',a?.label))continue;
      out.offers++;
      if(!picks.has(m.q.key)||s.name==='风谷书屋'){
        picks.add(m.q.key);a.fn();
        if(test(state.modal==='folio104',c.id,'dialog')){
          out.panels++;
          for(const [i,n] of [5,5,3].entries()){
             document.querySelector('[data-volume104="'+i+'"]').click();
             const titles=new Set();
             for(let j=0;j<n;j++){
                titles.add(document.querySelector('.spread104 h3').textContent);
                test(!!document.querySelector('.spread104 svg')&&document.querySelector('.spread104 p').textContent.length>20,c.id,'page',i,j);
                $('next104').click();out.pages++
             }
             test(titles.size===n,c.id,'repeat',i)
          }
          $('put104').click();test(!state.modal,c.id,'exit')
        }
        const other=c.at(s.other[0],0,s.other[1]);
        place(other.x,other.z,-c.angle,-.04,c.y);
        const film=GalleriaDesign10.forPlayer(m.q);
        film.fn();
        if(test(Trips.active?.kind==='galleria10',c.id,'cinema')){
           const run=Trips.active;
           Trips.press('KeyQ');
           if(test(state.modal==='folio104'&&!!$('put104'),c.id,'read during cinema')){
             $('put104').click();test(Trips.active===run,c.id,'resume');out.pauses++
           }
           Trips.press('Space');Trips.press('KeyD');Trips.press('KeyA');Trips.press('KeyE');
           test(!Trips.active,c.id,'leave')
        }
        finish();const v=c.at(q[0],0,q[1]);place(v.x,v.z,-c.angle,-.04,v.y);
      }
      if(test(move(q[0],-2.103)&&move(0,-2.103)&&move(0,1.46),c.id,'return'))out.returns++;
    }
    test(out.readers===out.offers&&out.offers===out.returns&&out.readers>0,'coverage');
    test(wallet===Citizen.profile?.cash&&stock===JSON.stringify(Citizen.profile?.inventory),'ledger')
 }finally{
    finish();moving.forEach((k,i)=>partial9[k]=prior[i]);place(before.x,before.z,before.yaw,before.pitch,before.y);Object.assign(state,st)
 }
 delete out.doors;delete out.checked;
 return out
})()
