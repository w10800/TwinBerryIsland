(()=>{
 'use strict';
 const T0=TownBlocks10;
 const out={plots:0,blocks:0,lanes:0,links:0,linksBack:0,pavements:0,flights:0,balconies:0,slopeLandings:0,
  aprons:0,sideWalks:0,terrain:0,tick:0,over:0,worstOver:0,high:0,errors:0,failures:[],camera:[]};
 function error(reason,type,info){
    out.errors++;if(out.failures.length<20)out.failures.push({reason,type,...info})
 }
 function go(path,tag,velocity){
    stopMotion();state.travel=velocity;
    P.x=path[0][0];P.z=path[0][1];P.y=supportAt(P.x,P.z,path[0][2],velocity?.378:.266);
    let hit=solidAtFoot(P.x,P.z,P.y,velocity?.378:.266,1.84,false);
    if(hit){error('start',tag,{hit:hit.kind||hit,at:path[0]});return false}
    for(let k=1;k<path.length;k++){
       const [x,z]=path[k-1],[X,Z]=path[k];
       const steps=Math.ceil(Math.hypot(X-x,Z-z)/.144);
       P.yaw=Math.atan2(X-x,z-Z);
       for(let j=1;j<=steps;j++){
          const u=x+(X-x)*j/steps,v=z+(Z-z)*j/steps,h=P.y,base=walkSupport10(u,v,h,velocity?.378:.266);
          const ok=traverseGround(u,v);
          out.tick++;
          if(!ok||!grounded){
            const obj=solidAtFoot(u,v,base,velocity?.378:.266,1.84,false);
            error(ok?'drop':'blocked',tag,{k,u,v,h,base,hit:obj?.kind||obj||'step',cx:obj?.x,cz:obj?.z,t:obj?.top});return false
          }
          out.high=Math.max(out.high,Math.abs(P.y-h))
       }
    }
    if(Math.abs(P.y-path[path.length-1][2])>.13){
        error('arrival',tag,{p:P.y,target:path[path.length-1]});return false
    }
    return true
 }
 const held=Object.assign({},P),st=Object.assign({},state);
 const pos=cam.position.clone(),angle=cam.quaternion.clone(),fov=cam.fov;
 const match=()=>T0.stats;
 const close=['traffic','road','greenway','liner','coastRide','riverRide','guests'];
 const restore=close.map(k=>partial9[k]);
 const visitors=people.map(p=>p.act);
 try{
  for(const k of close)if(partial9[k])partial9[k]=null;
  for(const guest of people)guest.act=null;
  state.peer=null;state.boat=false;state.airborne=false;
  for(const q of Boroughs10.towns){
    const {groups,parcels,routes}=T0.survey(q);
    out.blocks+=groups.size;
    for(const {b,wings} of parcels){
       out.plots++;
       const entry=(u,v,y)=>{const p=b.at(u,v,y);return [p.x,p.z,p.y]};
       for(const dx of [-.961,0,.961]){
          let start=entry(dx,b.d-.938,b.F),exit=entry(dx,b.dist+.917,b.kerb+.009);
          exit[2]=b.street.grade(b.street.orientation?exit[0]:exit[1]);
          const tag=q.key+' '+b.index+' '+dx;
          if(go([start,exit],tag+' door',''))out.pavements++;
          if(go([exit,start],tag+' return',''))out.pavements++;
          if(dx===0){
             if(go([entry(0,b.dist+1.04,b.kerb+.009),entry(0,b.d+.19,b.G+.018)],tag+' ride','scooter'))out.pavements++;
             if(go([entry(0,b.d+.46,b.G+.018),entry(0,b.dist+.897,b.kerb+.009)],tag+' out','scooter'))out.pavements++
          }
       }
       for(const w of wings){
          if(!w.apron)continue;
          out.aprons++;
          const {rows}=w.apron;
          const Y=b.G+.018;
          const reach=rows[3][0],rise=b.kerb+.009-Y;
          const end=entry(w.sign*b.hand*3.788,b.d+reach-.177,Y+rise*(reach-1.907)/(reach-1.73));
          const path=[entry(w.sign*b.hand*3.788,b.d+.793,Y),end];
          const tag=q.key+' '+b.index+':'+w.sign;
          if(go(path,tag+' apron',''))out.sideWalks++;
          if(go(path.slice().reverse(),tag+' leave',''))out.sideWalks++;
          for(const [v,x,h0,h1] of rows.slice(1)){
             for(const f of [.13,.39,.73,.946]){
                const [X,Z]=entry(w.sign*b.hand*(3.265+f*(x-3.265)),b.d+v,0);
                const natural=groundY(X,Z);
                const actual=Skins10.support(X,Z,Math.max(h0,h1)+.109,.001,-Infinity);
                const diff=natural-actual;
                out.terrain++;
                if(diff>.006||!Number.isFinite(actual)){
                   out.over++;
                   error('forecourt grade',tag,{X,Z,natural,actual,v,x})
                }
                out.worstOver=Math.max(out.worstOver,diff)
             }
          }
       }
       // Sample both the inset and exposed edge. Upper balconies are
       // real obstacles; check that flight is rejected *under* them and
       // permitted at the outside edge of each unobstructed canopy.
       for(const w of wings)for(const dist of [.893,w.depth-.159]){
          const [u,v]=entry(w.sign*b.hand*7.52,b.d+dist,0);
          const roof=Flight10.base(u,v,b.F+4.181);
          const over=(walls.get(locKey(u,v))||blank).some(r=>
             ['slab','guard','fin','jamb','shade'].includes(r.kind)&&
             r.bottom>roof+.016&&r.bottom<roof+1.881&&hit(r,u,v,.366));
          const open=Flight10.fit(u,roof+.013,v);
          if(open===over||Flight10.fit(u,roof-.102,v)||roof<b.F+3.48)
             error('roof',q.key+' '+b.index,{u,v,roof,base:b.F,over,open});
          else if(over)out.balconies++;
          else out.flights++
       }
    }
    for(const r of routes){
       const {A,B,a,b,ea,eb,h,ends,width,row,l}=r;
       const port=(i)=>{
         const {p,side,back,u}=ends[i],b=p.b;
         const at=(u,v)=>{const t=b.at(b.hand*u,v,b.G+.018);return [t.x,t.z,t.y]};
         const oc=side*(b.w+.78),Z=b.d+.769;
         const path=[at(0,Z),at(oc,Z)];
         if(back)path.push(at(oc,-b.d-.805),at(u,-b.d-.805));
         else{
            const axis=i?eb:ea;
            const v=h?(axis-b.z)*b.c:(axis-b.x)*b.s;
            path.push(at(oc,v))
         }
         const x=i?r.b:a,t=i?eb:ea;
         path.push([h?x:t,h?t:x,b.G+.018]);
         return path
       };
       const path=[...port(0),...port(1).reverse()];
       const id=q.key+' '+A.index+'-'+B.index;
       out.lanes++;
       if(go(path,id+' lane',''))out.links++;
       if(go(path.slice().reverse(),id+' rev',''))out.linksBack++;
       const rise=B.G-A.G;
       for(const t of [.09,.31,.5,.64,.88]){
          for(const w of [-.459,0,.459]){
             const axis=a+(b-a)*t,cross=ea+(eb-ea)*t+w*width;
             const x=h?axis:cross,z=h?cross:axis;
             const y=A.G+.018+rise*t;
             const delta=groundY(x,z)-y;
             if(delta>.025)out.over++;
             out.worstOver=Math.max(out.worstOver,delta);
             if(w===0){
               const top=Flight10.base(x,z,y+5.33);
               if(top>y+2.24){
                  if(!Flight10.fit(x,top+.019,z)||Flight10.fit(x,top-.151,z))error('walkway roof',id,{t,x,z,y,top});
                  else out.slopeLandings++
               }
             }
          }
       }
       if(out.camera.filter(p=>p.q===q.key).length<2&&(row||width>8&&l>=4.01)){
          out.camera.push({q:q.key,group:id,kind:row?'street':'hall',a:A.index,b:B.index,
              lane:path,wing:A.at(0,A.d+1,A.F+1.49),view:A.at(0,A.d+11.51,A.F+2.25),sign:A.at(0,A.d+1.98,A.F+3.114)})
       }
    }
  }
  const seats=T0.seats;
  out.seats=seats.length;out.seated=0;out.clearance=0;out.displaced=0;
  for(const a of seats){
     let mate=null;
     for(const team of [0,1]){
        const id=a.lot+' '+team;
        state.peer=mate;state.seat=team;
        const {x,y,z}=a.entry;
        place(x,z,a.yaw,-.03,supportAt(x,z,y));
        if(abs(P.y-y)>.183||solidAtFoot(P.x,P.z,P.y,.286,1.913,false)){
            error('approach blocked',id,{x,y,z,support:P.y});continue
        }
        if(T0.nearbySeat()!==a||!T0.offer.when()||hypot(P.x-T0.offer.x,P.z-T0.offer.z,P.y-T0.offer.y)>T0.offer.range){
            error('no bench action',id,{x,y,z});continue
        }
        const old={...P};
        T0.offer.fn();
        if(Trips.active?.kind!=='townSeat'){
           error('sit',id,{x,y,z});continue
        }
        for(let i=0;i<22;i++)Trips.tick(1/45);
        const landed={...P};
        if(hypot(P.x-a.x,P.z-a.z)>a.spacing+.01||abs(a.y-P.y)>.01||
           solidAtFoot(P.x,P.z,P.y+.47,.241,1.06,false))error('sitting position',id,{x,y,z,landed});
        else out.seated++;
        if(mate&&hypot(mate.x-P.x,mate.z-P.z)<.851)error('two sitters',id,{});
        Trips.press('KeyC');Trips.lens(.49,.02);
        const eye=cam.position;
        if(!Trips.active.portrait||solidAtFoot(eye.x,eye.z,eye.y-.13,.151,.282,false))error('portrait',id,{eye:eye.toArray()});
        else out.clearance++;
        Trips.press('KeyC');Trips.lens(.49,.02);
        if(Trips.active.portrait||solidAtFoot(eye.x,eye.z,eye.y-.13,.151,.282,false))error('sitting view',id,{eye:eye.toArray()});
        else out.clearance++;
        if(team)state.peer=old;
        Trips.press('KeyE');
        if(Trips.active||solidAtFoot(P.x,P.z,P.y,.289,1.914,false))error('stand up',id,{x:P.x,y:P.y,z:P.z});
        if(team){
           if(hypot(old.x-P.x,old.z-P.z)>.81)out.displaced++;
           else error('partner exit overlap',id,{})
        }else if(hypot(old.x-P.x,old.z-P.z,old.y-P.y)>.012)error('failed to return',id,{});
        mate=landed
     }
     state.peer=null
  }


 }finally{
    if(Trips.active)Trips.leave(true);
    cam.position.copy(pos);cam.quaternion.copy(angle);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    stopMotion();Object.assign(P,held);Object.assign(state,st);
    close.forEach((k,i)=>{if(restore[i])partial9[k]=restore[i]});
    people.forEach((p,i)=>p.act=visitors[i])
 }
 out.art=match();
 if(out.art.lanes!==out.lanes)error('plan count','survey',{actual:out.art.lanes,expected:out.lanes});
 if(out.art.aprons!==out.aprons||out.sideWalks!==2*out.aprons)error('apron count','survey',{actual:out.sideWalks,expected:out.art.aprons*2});
 if(out.over)error('ground cut','survey',{count:out.over});
 if(out.flights+out.balconies!==4*out.plots||out.pavements!==8*out.plots||
    out.seated!==2*out.seats||out.seats!==out.art.seats||out.links!==out.lanes||out.linksBack!==out.lanes)
     error('sample coverage','district',{});
 out.ok=!out.errors;
 return out
})()
