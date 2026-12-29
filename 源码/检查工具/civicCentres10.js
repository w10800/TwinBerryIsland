(()=>{
 // All public addresses in the live city. No purchases, save writes or
 // teleports between waypoints. Only the start of a new walk is placed.
 const all=CitySquares10.places,towns=Boroughs10.towns;
 const movers=['traffic','liner','greenway','coastRide','riverRide'],originalTraffic=movers.map(k=>partial9[k]);
 const R={towns:towns.length,sites:all.length,types:{},variants:CitySquares10.models.size,
   checks:0,steps:0,walks:0,metres:0,spawns:0,actions:0,reachable:0,counters:0,sessions:0,
   walls:0,roofs:0,trees:0,stairs:0,lakeBridges:0,photos:0,solved:0,failed:[]};
 const original={...P},save={seat:state.seat,peer:state.peer,third:state.third,t:state.time,nav:state.nav,sound:sound.enabled};
 const f=x=>+x.toFixed(3),here=()=>[P.x,P.y,P.z].map(f),where=q=>[q.x,q.y,q.z].map(f);
 const wrong=(...why)=>{if(R.failed.length<38)R.failed.push(why)};
 const check=(ok,...why)=>{R.checks++;if(!ok)wrong(...why);return ok};
 const clear=()=>{clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet()};
 const distance=(p,q)=>hypot(p.x-q.x,p.y-q.y,p.z-q.z);
 const cache=new Map(),unique=new Set(),played=new Set(),roots=new Set();
 const offset=(s,q)=>[(q.x-s.x)*(s.a?-1:1),(q.z-s.z)*(s.a?-1:1),q.y-s.y];
 const local=(s,p)=>s.at(p[0],p[2]||0,p[1]);
 const at=(p,yaw=0)=>place(p.x,p.z,yaw,-.055,p.y);
 const clean=(p,r=bodyRadius)=>!solidAtFoot(p.x,p.z,p.y,r,bodyHeight,false);
 const hint=()=>typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label;
 // Walk with the actual horizontal solver, gravity, capsule and headroom.
 // At most 13 cm per substep, including both directions of every stair.
 function walk(s,name,points,reverse=false){
   const path=reverse?points.slice().reverse():points;
   const first=local(s,path[0]);
   first.y=surfaceAt(first.x,first.z,first.y);
   at(first,-s.a);
   if(!check(clean(P),s.id,name,'起点',here()))return false;
   for(let i=1;i<path.length;i++){
     const a=local(s,path[i-1]),b=local(s,path[i]);
     const len=hypot(a.x-b.x,a.z-b.z),n=Math.ceil(len/.129);
     P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
     for(let j=1;j<=n;j++){
       const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
       const pass=traverseGround(x,z);riseAndFall(.0169);R.steps++;
       if(!pass||hypot(P.x-x,P.z-z)>.018||!clean(P)){
         const o=solidAtFoot(x,z,supportAt(x,z,P.y),.278,1.84,false);
         wrong(s.id,name,'受阻',here(),[f(x),f(z)],o?.kind||o,o&&[o.x,o.z]);return false
       }
     }
     R.metres+=len
   }
   const end=local(s,path.at(-1));
   if(!check(distance(P,end)<.188,s.id,name,'楼层偏差',here(),where(end)))return false;
   R.walks++;return true
 }
 function room(s){
   const id=s.id,code=s.type+'/'+s.variant;
   R.types[s.type]=(R.types[s.type]||0)+1;
   check(!unique.has(id)&&bySpot(id)&&entries[id]&&atlasOrder.includes(id),id,'地标');
   unique.add(id);
   check(s.root&&s.main?.geometry===undefined&&s.main?.children?.some(o=>o.geometry?.attributes?.position?.count>21)&&s.distant?.children?.length,id,'主结构或远景未提交');
   const q=s.q;
   check(q.centres.includes(s)&&abs(s.z-q.z)>=48.9&&abs(s.z-q.z)<q.sz-24,id,'街区归属');
   check(!!CitySquares10.models.get(code),id,'建筑模板');
   // Simultaneous warps must yield distinct, valid feet on the street side.
   const pair=[];
   for(let j=0;j<2;j++){
      const p=warpSite(id,j);
      if(!check(p&&clean(p,.374)&&distance(p,s.entry)<2.499,id,'出生',j,p))continue;
      at(p,p.yaw);const h=supportAt(p.x,p.z,p.y);
      check(abs(h-p.y)<.17&&headroom(p.x,p.z,p.y)>=p.y-.027,id,'出生承托',here(),h);
      pair.push(p);R.spawns++
   }
   if(pair.length===2){
      check(distance(pair[0],pair[1])>=1.18,id,'两人出生重叠',pair.map(where));
      state.peer={...pair[0],mode:'步行'};
      const other=warpSite(id,1);state.peer=null;
      check(other&&distance(pair[0],other)>1.18,id,'同行者已经到达时的落点')
   }
   const side=abs(s.z-q.z)-22.15;
   const centre=abs(s.z-q.z);
   for(let dx of [0,-.862,.862]){
     const line=[[dx,side,q.G-s.y],[dx,23]];
     walk(s,'主街入门',line);if(dx===0)walk(s,'出门返主街',line,true)
   }
   // A walker can also approach from the adjacent corner of the central square.
   const streetSide=s.x<q.x?1:-1;
   const u=(q.x+22.15*(s.x<q.x?-1:1)-s.x)*(s.a?-1:1);
   walk(s,'十字路口至门廊',[[u,centre-22.15,q.G-s.y],[0,centre-22.15,q.G-s.y],[0,23]]);
   for(let sign of [-1,1]){
      const p=s.at(sign*4.37,.16,24.01);
      check(!!solidAtFoot(p.x,p.z,p.y,.075,.327,false),id,'入口灯柱穿透',where(p))
   }
   for(let a of s.actions){
     R.actions++;
     const p={...a,y:supportAt(a.x,a.z,a.y)};
     const blocked=solidAtFoot(p.x,p.z,p.y,.38,bodyHeight+.042,false);
     check(Number.isFinite(a.x+a.y+a.z+a.range)&&a.range>.29&&abs(a.y-p.y)<.147&&!blocked&&headroom(p.x,p.z,p.y)>=p.y-.012,
       id,'动作脚下',a.label,where(a),f(p.y),blocked?.kind||blocked);
     at(p);discover();check(state.nearest===a,id,'动作优先级',a.label,hint(),here());
     let approaches=0;
     for(let [dx,dz] of [[.236,0],[-.236,0],[0,.236],[0,-.236]]){
       const x=p.x+dx,z=p.z+dz,y=supportAt(x,z,p.y);
       if(abs(y-p.y)<.16&&!solidAtFoot(x,z,y,.269,bodyHeight,false))approaches++
     }
     check(approaches>=2,id,'动作交互范围过窄',a.label,where(a),approaches)
   }
   for(const c of s.counters){
      R.counters++;
      const op=s.actions.find(a=>a.label.includes(c.name.split(' · ').at(-1))&&distance(a,c)<a.range+.28);
      check(c.id&&Array.isArray(c.goods)&&c.goods.length&&!!op,id,'商品与操作脱节',c.name,c.id);
      const solid=solidAtFoot(c.x,c.z,c.y+.186,.099,.841,false);
      check(!!solid,id,'空柜或穿过柜台',c.name,where(c));
      if(op){
        const x=op.x-c.x,z=op.z-c.z;
        check(x*sin(c.a)+z*cos(c.a)>.667,id,'柜台操作点方向',c.name,where(op),where(c))
      }
   }
 }
 function vegetation(s){
   const g=s.info;if(!g?.trees)return;
   const key=s.type+'/'+s.variant;
   const old=cache.get(key),mesh=s.main.children.find(o=>o.geometry)?.geometry;
   if(!old)cache.set(key,{g,mesh,id:s.id});
   if(old&&old.mesh===mesh){
      // A shared trunk/bench batch must not be paired with different
      // crown transforms and capsule positions at the second address.
      const same=(u,v)=>u.length===v.length&&u.every((p,i)=>p.every((a,j)=>abs(a-v[i][j])<.0002));
      check(same(old.g.trees,g.trees)&&same(old.g.shadeSeats,g.shadeSeats),s.id,'共用模型与树干或树椅错位',old.id)
   }
   const crowns=s.group.getObjectByName('花园 · 透光树冠'),m=new T.Matrix4();
   if(!check(crowns?.count===g.trees.length,s.id,'树冠数量'))return;
   for(let i=0;i<g.trees.length;i++){
      const [x,z,h]=g.trees[i],p=s.at(x,.411,z);
      crowns.getMatrixAt(i,m);const e=m.elements;
      check(hypot(e[12]-x,e[14]-z)<.025&&h>1.739&&solidAtFoot(p.x,p.z,p.y,.098,.788,false),s.id,'树冠/实体',i,where(p));
      R.trees++
   }
 }
 // Traverse the local paths declared by the garden designer, also after
 // rotation and garden-template reuse, including wheel and foot approaches.
 function venue(s){
   const kind=s.type,name=s.id,entry=[0,23],st=s.actions;
   const path=(name,p,rev=false)=>walk(s,name,p,rev);
   const route=(p,tag)=>{path(tag,p);path(tag+'返',p,true)};
   const list=st.map(a=>offset(s,a));
   if(kind==='oasis'){
     const info=s.info;
     const pts=rows=>rows.map(([x,h,z])=>[x,z,h]);
     const bridge=pts(info.bridge);
     route(bridge,'花园步桥');R.lakeBridges++;
     for(let [j,o] of info.actions.entries()){
        const p=pts(o.path);
        if(path(o.label,p)){
          discover();check(state.nearest===st[j],s.id,'走到花园活动后未选中',o.label,hint(),here());R.reachable++
        }
        path('水亭回程',p,true)
     }
     for(let [j,w] of info.walks.entries())if(w.center.length>1)path('园径'+j,pts(w.center));
     return
   }
   if(kind==='twin'){
      route([entry,[0,7],[0,2.45]],'塔楼采光大堂');
      if(s.variant<4){
        route([[84,23],[84,14.5],[84,7],[84,2.45]],'东塔裙房');
        for(const a of s.actions.filter(a=>a.label.includes('挑选商品')&&abs(a.y-s.y)<.1)){
          const [x,z]=offset(s,a);
          if(x>55)route([[84,23],[84,14.5],[x,14.5],[x,z]],'东区沿街店铺')
        }
      }
      return
   }
   if(kind==='kite'){
     route([entry,[0,7],[0,-23]],'天井贯通');
     const h=max(...list.map(p=>p[2]));
     const p=[entry,[0,11.78],[12.206,11.78],[12.206,7.45],[12.206,-5.944,h],[0,-5.944,h],[-12.206,-5.944,h],[-12.206,7.45],[-12.206,11.78],[0,11.78],entry];
     route(p,'两侧光廊楼梯');R.stairs+=2
   }
   if(kind==='petal')route([entry,[0,7],[0,-23]],'艺术馆前后门');
   if(kind==='ripple')route([entry,[0,7],[0,-4.131],[0,-7.77,.852]],'舞台五级踏步');
   if(kind==='terrace'){
     for(let k of [-1,1]){
       route([entry,[0,10],[4.2*k,7],[4.2*k,-7],[0,-10],[0,-22]],'市集贯通');
       route([entry,[21*k,22],[23.62*k,18],[23.62*k,14.631],[23.62*k,-1.654,6.12],[18*k,-1.654,6.12]],'市集楼梯');
       R.stairs++
     }
   }
   for(let [j,a] of st.entries()){
     const target=list[j],[x,z,h]=target,k=x<0?-1:1;
     let p;
     if(kind==='ripple')p=z<0?[entry,[0,7],[0,-4.131],target]:[entry,[0,z],target];
     else if(kind==='petal')p=[entry,[0,z],target];
     else if(kind==='kite')p=h<1?[entry,[0,z],target]:[entry,[0,11.78],[12.206*k,11.78],[12.206*k,-5.944,h],[x,-5.944,h],target];
     else if(kind==='terrace'){
       if(h<1)p=abs(x)<1?[entry,target]:[entry,[0,7],[4.1*k,7],[4.1*k,z],target];
       else{
         p=[entry,[21*k,22],[23.62*k,18],[23.62*k,-1.654,h],[18*k,-1.654,h]];
         if(z<0){
           p.push([15.617*k,-4.783,h],[11.35*k,-7.965,h],[7.51*k,-8.264,h]);
           if(abs(x)<3)p.push([4.692*k,-8.849,h])
         }else{
           p.push([13.37*k,1,h],[12.321*k,6.167,h],[9*k,9.065,h],[5.894*k,9.912,h]);
           if(abs(x)<3)p.push([3.548*k,10.145,h])
         }
         p.push(target)
       }
     }
     if(p&&path(a.label,p)){
       discover();check(state.nearest===a,name,'走到站点后未选中',a.label,hint(),here());R.reachable++
     }
   }
 }

 function envelope(s){
   const t=s.type;
   // Select physical perimeter walls away from the front openings and
   // verify both the centre and the ends against the engine's real grid.
   let n=0;
   for(let dx of [-24,-20,-16,-12,-8,-4,0,4,8,12,16,20,24])for(let dz=-20;dz<=20;dz+=4){
     const near=walls.get(locKey(s.x+dx,s.z+dz));
     if(!near||n>=9)continue;
     for(let b of near){
        if(abs(b.x-s.x)>27.9||abs(b.z-s.z)>23.12||b.top-s.y<2.15||b.bottom>s.y+.392||
          (t!=='oasis'&&hypot(b.x-s.x,b.z-s.z)<8)||roots.has(b)||b.kind==='trunk'||b.kind==='slab')continue;
        roots.add(b);
        for(let k of [-.56,0,.56]){
           const x=b.x+k*b.c*b.w,z=b.z-k*b.s*b.w;
           check(!!solidAtFoot(x,z,s.y+.227,.116,1.481,false),s.id,'实墙穿透',b.kind,[f(x),f(z)])
        }
        n++;R.walls++;break
     }
   }
   check(n>=2,s.id,'缺少可核对的支撑或围护',n);
   // Use the rendered high-detail surface as an independent oracle. Each
   // vertical ray is checked at its own local XY, even for a reused roof.
   const roof=t==='oasis'?[-1,1].map(v=>[s.info.plaza[0]+v*.811,s.info.plaza[2]]):
     t==='twin'?s.actions.filter(a=>a.label.includes('望远镜')).map(a=>{const [x,z]=offset(s,a);return [x+1.232,z-.428]}):
     t==='terrace'?[[-13.09,-3.237],[14.77,.137],[.635,10.82],[2.614,-13.07]]:
     [[-7.819,-3.118],[5.675,-5.239],[2.261,6.198],[-9.614,4.521]];
   const ray=new T.Raycaster(),down=new V(0,-1,0);
   s.main.updateWorldMatrix(true,true);
   let sampled=0;
   for(let [x,z] of roof){
       const p=s.at(x,240,z);ray.set(p,down);
       const a=ray.intersectObject(s.main,true)[0];
       if(!a||a.point.y<s.y+2.51)continue;
       const high=a.point.y,h=Skins10.support(p.x,p.z,high+.142,.006,-99);
       const g=surfaceAt(p.x,p.z,high+.173);
       const b=supportAt(p.x,p.z,high+.238,.266);
       const o=solidAtFoot(p.x,p.z,h-.131,.096,.173,false);
       if(check(abs(h-high)<.423&&abs(g-high)<.429&&abs(b-high)<.613&&o,s.id,'屋面与可视模型不符',where(a.point),[f(h),f(g),f(b),o?.kind||o]))sampled++;
   }
   R.roofs+=sampled;check(sampled>=2,s.id,'有效屋面样本不足',sampled)
 }
 function activities(s){
   if(s.type==='twin')return;
   const probe=(trip,dt=.047)=>{
     state.time+=dt;Trips.tick(dt);trip.lens?.(state.time,dt);
     check(Trips.active===trip&&Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov)&&cam.fov>5&&cam.fov<127,
       s.id,'活动镜头',trip.kind,where(cam.position))
   };
   for(let a of s.actions){
      if(a.label.includes('挑选'))continue;
      at(a);discover();if(state.nearest!==a)continue;
      const entrance={...P};a.fn();
      const t=Trips.active;
      if(!check(t?.buttons?.length&&t.lens,s.id,'没有启动',a.label)){clear();continue}
      R.sessions++;
      const trigger=key=>{check(t.buttons.some(o=>o[0]===key),s.id,'缺少按键',a.label,key);Trips.press(key)};
      const first=!played.has(t.kind+'_'+a.label);played.add(t.kind+'_'+a.label);
      probe(t);
      if(first){
        if(t.kind==='kiteRotor10'){
          trigger('KeyE');check(t.step===0,s.id,'未对准不应得分');
          for(let j=0;j<710&&t.step<3;j++){
            Trips.tick(1/24);
            if(!t.freeze&&abs(Math.atan2(sin(t.angle),cos(t.angle)))<.161)trigger('KeyE')
          }
          check(t.step===3,s.id,'无法完成飞梭',t.step);
          trigger('KeyE');check(t.step===0,s.id,'飞梭无法重玩');R.solved++
        }else if(t.kind==='kiteView10'){
          for(let k=0;k<3;k++){trigger('KeyE');trigger('KeyC');probe(t)}
          check(t.frame===0,s.id,'取景机位循环')
        }else if(a.label.includes('合瓣')){
          for(let [i,n] of [2+s.variant%3,6-s.variant%2,1+s.variant%5].entries()){
            if(i)trigger('KeyQ');for(let j=0;j<n;j++)trigger('KeyA')
          }
          check($('sessionData').textContent.includes('合瓣'),s.id,'合瓣计分',$('sessionData').textContent);
          trigger('KeyQ');R.solved++
        }else if(a.label.includes('采蜜')){
          const current=()=>t.buttons[0][1]();
          trigger('KeyQ');
          for(let j=0;j<966&&current()!=='拍照留念';j++){
             Trips.tick(.039);if(j%4===0)trigger('Space')
          }
          check(current()==='拍照留念',s.id,'采蜜未完成');
          trigger('KeyQ');check(current()==='俯冲采蜜',s.id,'采蜜重置');R.solved++
        }else if(t.kind==='oasisJet'||t.kind==='oasisKoi'){
          trigger('KeyE');probe(t)
        }else{
          for(let b of t.buttons){
             if(!['KeyA','KeyC','KeyD','KeyQ','KeyR'].includes(b[0])||t.kind==='oasisSeat'&&b[0]==='KeyQ')continue;
             trigger(b[0]);if(Trips.active!==t)break;probe(t)
          }
          if(a.label.includes('放飞'))for(let j=0;j<24;j++)probe(t,.34)
        }
      }
      if(Trips.active===t)trigger(t.kind.startsWith('oasis')||t.kind.startsWith('kite')?'KeyQ':'KeyE');
      check(!Trips.active&&distance(P,entrance)<.173&&clean(P),s.id,'活动退出',a.label,here());
      clear()
   }
 }
 try{
   // Isolate static paths, including the crossing to the west park.
   // The independent fleet test exercises yielding and moving contacts.
   for(const k of movers)partial9[k]=null;
   clear();sound.enabled=false;state.peer=null;state.seat=0;state.third=false;state.ride=null;Guests9.clear();
   check(towns.length===28&&all.length===64&&Galleria10.malls.length===28,'28 座商场与 64 个市民场馆',towns.length,all.length);
   for(let town of towns){
      const set=all.filter(p=>p.q.key===town.key);
      check(set.length===town.centres.length&&set.length>=2&&set.some(p=>p.type==='oasis')&&town.mall.entry&&bySpot(town.mall.id),'街区缺公共中心',town.key)
   }
   for(let s of all){
      try{room(s);vegetation(s);venue(s);envelope(s);activities(s)}
      catch(e){wrong(s.id,e.message,e.stack?.split('\n').slice(0,2));clear()}
   }
   check(R.actions===all.reduce((sum,s)=>sum+s.actions.length,0),'遗漏互动点',R.actions);
   check(R.reachable===all.filter(s=>s.type!=='twin').reduce((sum,s)=>sum+s.actions.length,0),'非塔楼互动路线未覆盖',R.reachable);
   R.metres=f(R.metres)
 }finally{
   movers.forEach((k,i)=>partial9[k]=originalTraffic[i]);
   clear();sound.enabled=save.sound;state.time=save.t;state.peer=save.peer;state.seat=save.seat;state.third=save.third;state.nav=save.nav;
   place(original.x,original.z,original.yaw,original.pitch,original.y)
 }
 return JSON.stringify(R)
})()
