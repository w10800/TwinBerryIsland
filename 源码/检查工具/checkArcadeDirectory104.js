(()=>{
 'use strict';
 const stats={towns:0,levels:0,shafts:0,rows:0,icons:0,actions:0,failed:[]};
 const C=GalleriaArcade104,home={...P},saved={seat:state.seat,started:state.started,peer:state.peer,nav:state.nav,third:state.third};
 const assert=(ok,...where)=>{if(!ok&&stats.failed.length<60)stats.failed.push(where);return !!ok};
 const clear=()=>{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys()};
 try{
    clear();state.seat=0;state.started=true;state.peer=null;state.third=false;
    const list=C.inventory();
    for(const m of Galleria10.malls){
       stats.towns++;
       const mall=list.find(p=>p.id===m.id);
       for(const level of mall.levels){
          stats.levels++;
          const o=m.wings[level.wingIndex],k=level.k;
          const dx=o.cores[0].shaft.x-level.x,dz=o.cores[0].shaft.z-level.z;
          if(assert(abs(dx*sin(level.yaw)-dz*cos(level.yaw)-hypot(dx,dz))<.0001&&hypot(dx,dz)>1,'shaft',level.id))stats.shafts++;
          const rows=o.rooms.filter(a=>a.k===k&&a.kind==='shop');
          assert(rows.length===level.booths.length,'booths',level.id);
          for(const [i,r] of rows.entries()){
             const p=level.booths[i];
             if(!assert(p?.id===r.id&&p.number===i+1,'number',level.id,i))continue;
             const item=r.p.at(0,0,2.21);
             assert(hypot(p.x-item.x,p.z-item.z,p.y-item.y)<.0001,'position',r.id);
             for(const icon of [true,false]){
                Galleria10.guide(m,o,k,true);
                const a=icon?document.querySelector('#gaMap [data-stall="'+p.number+'"]'):document.querySelector('#gaStalls104 [data-ga-stall="'+p.id+'"]');
                if(!assert(a,'missing',r.id,icon)){clear();continue}
                if(icon)stats.icons++;else stats.rows++;
                a.dispatchEvent(new MouseEvent('click',{bubbles:true}));
                if(!assert(!state.modal&&hypot(P.x-item.x,P.z-item.z,P.y-item.y)<.76,'arrival',r.id,icon,P.x,P.z)){clear();continue}
                cam.position.set(P.x,P.y+1.63,P.z);cam.rotation.set(P.pitch,-P.yaw,0,'YXZ');cam.updateMatrixWorld();
                const event=GalleriaDesign10.forPlayer(m.q);
                if(assert(event&&event.label.includes(m.market.name),'offer',r.id))event.fn();
                if(assert(Shopfront10.session?.table.id===r.id&&Shopfront10.session.table.name.includes(p.label),'operator',r.id,Shopfront10.session?.table.id))stats.actions++;
                clear()
             }
          }
       }
    }
 }finally{
    clear();place(home.x,home.z,home.yaw,home.pitch,home.y);Object.assign(state,saved);optics.reset()
 }
 return stats
})()
