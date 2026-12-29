(async()=>{
 // Run on an isolated, empty visitor profile. Operate the actual latch,
 // ledger and movement solver in both inns, including the return walk.
 const sites=CitySquares10.extensions.filter(s=>s.type==='inn');
 const report={inns:0,stays:0,doors:0,pockets:0,passes:0,steps:0,fixed:0,sliding:0,frames:0,books:0,rests:0,approach:0,supports:0,feet:0,folds:0,failed:[]};
 const fail=(ok,...args)=>{if(!ok&&report.failed.length<12)report.failed.push(args)};
 const require=(ok,...data)=>{if(!ok){fail(false,...data);throw Error(data[0])}};
 const old={p:{...P},time:state.time,seat:state.seat,peer:state.peer,nav:state.nav};
 const pt=new V(),basis=new T.Matrix4();
 const ray=new T.Raycaster();
 if(state.modal||Trips.active||Citizen.online||Citizen.profile?.hotel||!Citizen.profile?.guest){
   report.failed.push(['预约不为空或正在活动']);return report
 }
 try{
   require(sites.length===2,'客舍数量',sites.length);
   state.peer=null;
   for(const site of sites){
     const inn=site.info,x=site.x,y=site.y,z=site.z;
     report.inns++;
     site.root.updateWorldMatrix(true,true);
     let fixed,folio,sliding=inn.veranda.find(o=>o.material.userData.glassCourt);
     site.main.traverse(o=>{if(o.material?.userData?.glassCourt)fixed=o});
     site.close.traverse(o=>{if(o.userData?.bookCount)folio=o});
     require(fixed&&folio&&sliding,'窗格或书架缺失',inn.id);
     fail(fixed.material===sliding.material&&fixed.material.side===T.DoubleSide&&fixed.material.transparent&&!fixed.material.depthWrite,'外窗材质',inn.id);
     const Q=folio.geometry.attributes;
     fail(Q.uv&&Q.uv.count===Q.position.count&&folio.material.map?.image?.width>=512,'无布脊',inn.id);
     report.books+=folio.userData.bookCount;
     for(const mesh of [inn.veils,inn.rightDrapes]){
       const p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal;
       let slope=0,depth=0;
       for(let i=0;i<p.count;i++){
          depth=max(depth,p.getZ(i));slope=max(slope,abs(n.getX(i)));
          fail(p.getY(i)>.001&&p.getY(i)<2.95&&abs(p.getZ(i))<.136&&Number.isFinite(n.getZ(i)),'窗帘越界',i)
       }
       fail(slope>.42&&depth>.044,'无织物曲面',inn.id);
       report.folds++
     }
     const step=t=>{state.time+=t;inn.doors(state.time,t)};
     const wait=()=>{for(let j=0;j<50;j++)step(.042)};
     for(const r of inn.rooms){
       const t=r.patio,u=r.u,k=Math.sign(u),base=r.base;
       const label=inn.id+' '+r.code;
       require((await Citizen.act('checkin',{id:r.id,room:r.room})).ok,'入住',label);
       require(Resort9.enterHotel(inn.id,r.n),'进房',label);wait();report.stays++;
       const set=(du,v)=>place(x+u+du,z+v,0,0,y+base);
       // Test the image path on both sides. The casting rays must see
       // real geometry, independent of a copied horizon or painted sky.
       function pane(mesh,du,v,side,instance){
          const start=site.at(u+du,base+1.423,v);
          const normal=new V(side?1:0,0,side?0:1);
          for(const d of [-1,1]){
             ray.set(pt.copy(start).addScaledVector(normal,d*.656),normal.clone().multiplyScalar(-d));
             const hits=ray.intersectObject(mesh,false);
             const test=hits.some(q=>abs(q.distance-.656)<.008&&(instance==null||q.instanceId===instance));
             fail(test,'玻璃未命中',label,du,v,d,instance);
             if(instance==null)report.fixed++;else report.sliding++
          }
       }
       for(const a of [-5.035,-1.699,2.434,5.75])pane(fixed,a,11.731,false,null);
       for(const v of [5.921,7.511,9.886])pane(fixed,8.78*k,v,true,null);
       for(let i=0;i<2;i++){
          const side=i?1:-1,part=2*(r.n-1)+i;
          pane(sliding,.504*side,11.526,false,part);
          const c=t.leaves[i],j=t.grips[i];
          fail(hit(c,r.x+side*.504,r.z+11.526)&&hit(j,r.x+side*.117,r.z+11.526),'门扇与拉手没有实体',label,i);
          report.doors++
       }
       function geometry(){
          for(let i=0;i<2;i++){
             const slot=2*(r.n-1)+i;
             sliding.getMatrixAt(slot,basis);
             pt.setFromMatrixPosition(basis).applyMatrix4(sliding.matrixWorld);
             const b=t.leaves[i];
             fail(hypot(b.x-pt.x,b.z-pt.z)<.002&&abs(pt.y-r.y)<.002,'门扇与实体不同步',label,i);
             // A solid face protects the moving pulls behind each sidelight.
             if(t.open>.915){
                const side=i?1:-1,sideX=r.x+side*1.48;
                const cover=solidAtFoot(sideX,r.z+11.389,r.y+.911,.013,.183,false);
                const handle=t.grips[i],track=handle.z-handle.d;
                fail(cover?.kind==='glass'&&cover.z-cover.d<track-.023,'滑扇防夹',label,i);
                report.pockets++
             }
             report.frames++
          }
       }
       function testPath(du,from,to,speed){
          set(du,from);
          const distance=abs(to-from),ticks=Math.ceil(distance/.089);
          for(let j=1;j<=ticks;j++){
             step(distance/speed/ticks);
             const dest=from+(to-from)*j/ticks;
             require(traverseGround(r.x+du,r.z+dest)&&abs(P.z-r.z-dest)<.055,'滑门卡住',label,du,dest);
             if(abs(dest-11.526)<.42)fail(t.open>.99,'门槛未完全打开',label,t.open);
             geometry();report.steps++
          }
          report.passes++
       }
       // Enter and leave at three offsets and at two walking speeds.
       for(let i=-1;i<=1;i++){
          set(i*.56,6.112);wait();
          fail(t.open===0&&solidAtFoot(r.x,r.z+11.526,r.y,.266,1.822,false)?.kind==='glass','关门可穿越',label);
          testPath(i*.56,6.112,13.698,i===0?8.94:3.923);
          set(-2.317,13.698);wait();fail(t.open===0,'离开感应区不关门',label);
          testPath(i*.56,13.698,6.112,i===0?8.94:3.923)
       }
       for(const other of inn.rooms)if(other!==r)fail(other.patio.open===0,'相邻客房误开',label,other.code);
       for(const a of inn.actions){
          if(abs(a.y-base)>.011||abs(a.x-u)>8.71||!/书写区|梳妆台|书斋 · 窗边|临窗 ·|茶室 · 临窗/.test(a.title))continue;
          set(-.192,5.583);
          const target=a.x-u;
          const steps=a.z<0?[[0,-5.15],[-2.684,-5.15],[-2.684,a.z]]:
             target>0?[[0,7.19],[5.29,7.19],[5.29,a.z]]:[[0,a.z]];
          for(const [du,v] of [...steps,[target,a.z]]){
             const x0=P.x,z0=P.z,hops=Math.ceil(hypot(x0-r.x-du,z0-r.z-v)/.077);
             for(let j=1;j<=hops;j++){
                step(.013);
                const nextX=x0+(r.x+du-x0)*j/hops,nextZ=z0+(r.z+v-z0)*j/hops;
                require(traverseGround(nextX,nextZ)&&hypot(P.x-nextX,P.z-nextZ)<.044,
                    '新席位通路',label,a.title,nextX-r.x,nextZ-r.z);
                report.approach++
             }
          }
          fail(!solidAtFoot(P.x,P.z,P.y,.318,1.88,false),'新增席位挡路',label,a.title);
          a.fn();require(Trips.active?.kind==='rest9','新增席位不可用',label,a.title);
          const seated=Trips.active;
          seated.lens(state.time);Trips.leave(true);
          fail(!Trips.active&&Resort9.roomHere()===r,'起身丢失',label);report.rests++
       }
       // The collision footprints extend all the way to the floor.
       const samples=[[k>0?-8.426:8.426,7.604,.445,3.064],[-4.859,-6.411,6.426,.782],[5.32,-6.384,5.916,.863]];
       if(k<0)samples.push([-8.021,2.646,.406,2.606]);
       const plinth=site.close.children.find(o=>o.material===R8.ipe||o.material?.name===R8.ipe.name);
       const pos=plinth.geometry.attributes.position;
       for(let [a,b,w,d] of samples){
          // Check all four lower corners of the actual mesh. The mutable
          // index can omit a hidden wall but the vertex array stays put.
          let bits=0;
          for(let j=0;j<pos.count;j++){
             if(abs(pos.getY(j)-base)>.002)continue;
             const dx=pos.getX(j)-u-a,dz=pos.getZ(j)-b;
             if(abs(abs(dx)-w*.5)<.002&&abs(abs(dz)-d*.5)<.002)bits|=1<<((dx>0?1:0)+(dz>0?2:0))
          }
          fail(bits===15,'柜脚未落地',label,a,b,bits);
          if(bits===15)report.feet+=4;
          let barrier=solidAtFoot(r.x+a,r.z+b,r.y+.03,.008,.077,false);
          fail(!!barrier,'柜体下方无底座',label,a,b);
          report.supports++
       }
       set(-.19,5.58);wait();require((await Citizen.act('checkout')).ok,'退房',label);wait()
     }
   }
 }catch(e){if(!report.failed.length)report.failed.push([e.message])}
 finally{
   if(Trips.active)Trips.leave(true);
   if(Citizen.profile?.guest&&Citizen.profile?.hotel)await Citizen.act('checkout');
   Object.assign(state,{time:old.time,peer:old.peer,seat:old.seat,nav:old.nav});
   place(old.p.x,old.p.z,old.p.yaw,old.p.pitch,old.p.y)
 }
 return report
})()
