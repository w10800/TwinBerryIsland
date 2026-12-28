(()=>{
 const G=WoodlandGardens10,old={...P},seat=state.seat,peer=state.peer,clock=state.time;
 const book=Trips.book,photos=book.photos,marks=book.woodland10;
 const render=Trips.snapshot,save=Trips.store,position=cam.position.clone(),quaternion=cam.quaternion.clone(),fov=cam.fov;
 const out={failed:[],sites:0,stops:0,seats:0,poses:0,glides:0,perches:0,shots:0,aim:0,high:0,trees:0,rocks:0,names:0};
 const check=(ok,...data)=>{if(!ok&&out.failed.length<36)out.failed.push(data)};
 if(state.joined||Trips.active||state.modal||state.travel)return {failed:['请在单机空闲状态核验']};
 const seen=new Set(),key='groveBird10';
 let title;
 try{
    state.peer=null;clearKeys();
    for(const bad of [-1,0,.5,50000,null,NaN,Infinity])check(!G.invite({kind:key,id:1,route:bad}),'错误地名',bad);
    Trips.store=()=>true;
    Trips.snapshot=(name,end)=>{title=name;if(end)end('')};
    for(let p of G.parks){
       const {id,bird,c}=p,period=7.527+.19*(p.rank%4),base=18*period-p.rank*2.743-18.673;
       seen.add(bird);out.sites++;out.trees+=p.trees.length;out.rocks+=p.rocks.length;
       const ring=p.rests;
       check(ring.length===3&&p.petalCount>0,'缺花或栖枝',id);
       check(location10(c.x,c.y,c.z)===p.name,'指示名',id,location10(c.x,c.y,c.z),p.name);
       for(let i=0;i<3;i++){
          const a=ring[i];
          check(!!solidAtFoot(a.x,a.z,a.y-.063,.064,.147,false),'树枝穿透',id,i);out.perches++
       }
       for(let i=0;i<4;i++){
          const t=base+(i+1)*period;
          let a=G.pose(p,t-1.541);
          for(let j=1;j<=106;j++){
             const v=G.pose(p,t-1.541+j/64),d=hypot(a.x-v.x,a.y-v.y,a.z-v.z);
             check(Number.isFinite(d+v.yaw+v.pitch+v.roll+v.fly)&&d<.138,'跳帧',id,i,j,d);
             check(v.y>=groundY(v.x,v.z)+.748,'飞入地面',id,i,j);
             out.high=max(out.high,d);out.poses++;out.glides+=+(v.fly>.95);a=v
          }
       }
       for(let slot of [0,1]){
          state.seat=slot;book.photos=[];book.woodland10=0;
          state.time=base+1;
          check(warpTo(id,{silent:true}),'落点',id,slot);
          discover();
          check(!blocked(P.x,P.z,P.y)&&state.nearest===p.action,'座位',id,slot,state.nearest?.label);
          p.action.fn();const s=Trips.active;
          check(s?.garden===p&&s.kind===key&&G.invite(Trips.net())===p,'活动',id,slot);
          if(!s)continue;
          out.seats++;
          for(let n=0;n<3;n++){
             state.time=base+period*n+1.416;
             if(n===0){Trips.press('KeyC');Trips.tick(.036);title='';Trips.press('KeyF');s.lens();check(!title,'误拍',id)}
             const place=G.pose(p,state.time).from;
             for(let u=0;u<3&&s.index!==place;u++)Trips.press('KeyD');
             for(let j=0;j<19;j++)Trips.tick(.046);
             s.lens();G.update(cam,2);
             const figure=G.fleet[bird];
             check(figure?.root.visible&&figure.name===G.names[bird]&&s.ready,'图鉴取景',id,slot,n);
             check(G.fleet.filter(r=>r?.root.visible).length===1,'重影',id);
             const a=ring[place],eye=new V(a.x,a.y+.096,a.z),pt=eye.clone().project(cam);
             check(abs(pt.x)<.019&&abs(pt.y)<.019&&pt.z<1,'焦点',id,pt.toArray());
             out.aim++;
             for(let j=1;j<80;j++){
                const t=j/82,u=cam.position.clone().lerp(eye,t);
                const o=solidAtFoot(u.x,u.z,u.y-.031,.03,.062,false);
                if(o){check(false,'视线',id,slot,n,j,o.kind||o);break}
             }
             if(n===2){
                title='';Trips.press('KeyF');Trips.press('KeyF');s.lens();
                check(title?.includes(G.names[bird])&&s.kept&&book.woodland10===1<<bird,'记录',id,slot,title);
                out.shots++
             }
          }
          Trips.press('KeyE');
          check(!Trips.active&&!blocked(P.x,P.z,P.y),'起身',id,slot);
          out.stops++
       }
    }
    out.names=seen.size;check(out.names===7&&G.fleet.filter(Boolean).length===7,'图鉴种数',out.names)
 }finally{
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    Trips.snapshot=render;Trips.store=save;book.photos=photos;
    if(marks===undefined)delete book.woodland10;else book.woodland10=marks;
    state.peer=peer;state.seat=seat;state.time=clock;place(old.x,old.z,old.yaw,old.pitch,old.y);
    cam.position.copy(position);cam.quaternion.copy(quaternion);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    optics.focus(0,0);G.update(cam,optics.quality())
 }
 return out
})()
