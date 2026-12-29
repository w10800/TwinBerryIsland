(()=>{
 const start={...P},saved={seat:state.seat,started:state.started,peer:state.peer,third:state.third,nav:state.nav,time:state.time};
 const out={towns:0,events:0,menu:0,pairs:0,courtPairs:0,openDoors:0,journeys:0,ticks:0,failed:[],shops:0,keys:[]};
 const check=(pass,...note)=>{if(!pass&&out.failed.length<32)out.failed.push(note);return pass};
 const clean=()=>{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys()};
 try{
    state.peer=null;state.seat=0;state.started=true;state.third=false;
    for(const m of Galleria10.malls){
       out.towns++;out.keys.push(m.id);
       const p=warpSite(m.id,0),s=warpSite(m.id,1);
       const dist=(p,s)=>hypot(p.x-s.x,p.z-s.z,p.y-s.y);
       if(check(p&&s&&dist(p,s)>1.18,'双人落点',m.title))out.pairs++;
       if(!check(warpTo(m.id,{silent:true}),'商场地图',m.title))continue;
       discover();const door=state.nearest;
       if(!check(door?.label.includes?.(m.title),'入口导览',m.title,door?.label))continue;
       interact();
       if(!check(state.modal==='gallery10','开导览',m.title))continue;
       for(const [i,o] of m.wings.entries()){
          const b=document.querySelector('[data-mall-wing="'+i+'"]');
          if(!check(b,'馆号',m.title,i))continue;
          b.click();
          $('gaPlan').click();
          for(let k=0;k<o.ys.length;k++){
             const floor=document.querySelector('[data-ga-floor="'+k+'"]');
             if(!check(floor,'楼层',m.title,i,k))continue;
             floor.click();
             const rows=document.querySelectorAll('#gaRows button');
             const shops=o.shops.filter(f=>f.k===k);
             check(rows.length===shops.length&&shops.every((f,j)=>rows[j].textContent.includes(f.shop.name)),'店铺索引',m.title,i,k);
             const bays=[...document.querySelectorAll('#gaMap [data-shop]')];
             check(bays.length===shops.length&&bays.every((el,j)=>o.shops[+el.dataset.shop]===shops[j]&&!/NaN|Infinity/.test(el.innerHTML)),'本层平面图',m.title,i,k);
             out.menu++;out.shops+=shops.length
          }
          $('gaPlan').click();
       }
       $('gaMain').click();
       check(!state.modal&&abs(P.y-m.wings[0].ys[1])<.2&&!blocked(P.x,P.z,P.y),'导览中庭',m.title);
       const first={x:P.x,y:P.y,z:P.z,mode:'步行'};
       state.peer=first;state.seat=1;
       const together=Galleria10.court(m.wings[0],1);
       const gap=dist(P,first);
       if(check(together&&abs(first.y-P.y)<.12&&gap>1.17&&gap<3.83,'中庭两人同行',m.title,gap))out.courtPairs++;
       state.peer=null;state.seat=0;
       for(const a of m.events){
          const h=supportAt(a.x,a.z,a.y);
          const o=solidAtFoot(a.x,a.z,a.y,.364,1.855,false);
          check(abs(a.y-h)<.127&&!o,'体验站位',m.title,a.label,a.x,a.z,h,a.y,o?.kind||o);
          out.events++
       }
       for(const c of m.cores){
          const p=c.calls[0];place(p.x,p.z,0,-.06,p.y);
          for(const index of [c.calls.length-1,0]){
             const near=Boroughs10.forPlayer();
             if(!check(near&&near.label.includes('观景电梯'),'候梯',m.title,c.num,index))break;
             near.fn();
             const button=$('choice'+index);
             if(!check(button&&button.textContent.startsWith((index+1)+'F'),'召梯',m.title,index)){clean();break}
             button.click();
             if(!check(Lift10.active,'发车',m.title,c.o.index,c.num,index,$('toast').textContent)){clean();break}
             // The moving car and the static hall are composed in two
             // passes. Check the actual world camera after the door opens,
             // before the passenger has crossed the sill, in both directions.
             if(m.q.key==='step'&&c===m.cores[0]){
                const trip=Lift10.state;
                while(Lift10.active&&trip.t<trip.release-.037&&trip.t<trip.seconds){
                   state.time+=.041;Trips.tick(.041);out.ticks++
                }
                moveView(state.time,.041);Trips.cast(state.time,.041);
                const before=cam.near,draw=scene.onBeforeRender;
                let threshold=-1;
                scene.onBeforeRender=function(renderer,sc,camera){
                   if(camera===cam)threshold=camera.near;
                   return draw.apply(this,arguments)
                };
                try{optics.frame(true)}finally{scene.onBeforeRender=draw}
                if(check(trip.door>.97&&trip.localZ<-.25&&threshold>.16-trip.localZ&&
                    abs(before-cam.near)<1e-6,'电梯开门视线',trip.phase,trip.localZ,threshold,cam.near))out.openDoors++
             }
             out.ticks+=waitRide10(true);
             check(abs(P.y-c.calls[index].y)<.08&&dist(P,c.calls[index])<1.72&&!blocked(P.x,P.z,P.y),
                '电梯抵达',m.title,c.num,index,P.y);
             out.journeys++
          }
       }
       clean()
    }
 }finally{
    clean();place(start.x,start.z,start.yaw,start.pitch,start.y);Object.assign(state,saved);optics.reset()
 }
 return out
})()
