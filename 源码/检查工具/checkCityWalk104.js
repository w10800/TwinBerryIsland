(()=>{
 // Use the two independent seats and the same door centres used by O and M.
 // Location lookups never move the local player. This survey is run offline.
 const C=CityGuide104,W=CityWalk104,errors=[],start={seat:state.seat,peer:state.peer,joined:state.joined};
 const q={buildings:0,floors:0,stores:0,free:0,islands:0,inner:0,street:0,signs:0,pairs:0,labels:0,kinds:{},count:{}};
 const check=(ok,key,...info)=>{if(!ok){q.count[key]=(q.count[key]||0)+1;if(errors.length<18)errors.push([key,...info])}};
 const pair=o=>{
    state.peer=null;state.seat=0;const a=C.landing(o);
    state.seat=1;const b=C.landing(o);q.pairs++;
    if(o.door&&!o.booth&&a&&b){
       const aim=o.addr;state.peer={...aim};
       const d=C.landing(o);
       if(!d)check(false,'同伴占门缺位',o.id);
       for(const p of [a,b,d].filter(Boolean)){
          let blocked=false;
          for(let j=0;j<=14;j++){
             const u=p.x+Math.sin(p.yaw)*j*.192,v=p.z-Math.cos(p.yaw)*j*.192;
             if(Math.abs(surfaceAt(u,v,p.y)-p.y)>.15||solidAtFoot(u,v,p.y,.266,1.822,false)){blocked=true;break}
          }
          check(!blocked,'直行过门',o.id,p.x,p.z)
       }
       state.peer=null
    }
    check(a&&b&&Math.hypot(a.x-b.x,a.z-b.z)>1.218&&Math.abs(a.y-o.addr.y)<.36&&Math.abs(b.y-o.addr.y)<.36,
       '双人落点',o.id,a,b)
 };
 const label=(point,name,n)=>{
    const t=location10(point.x,point.y,point.z);q.labels++;
    check(t&&!t.includes('undefined')&&t.includes(name)&&(!n||t.includes(n+'F')),'楼层名',name,n,t)
 };
 try{
    state.peer=null;state.joined=true;
    const ids=new Set();
    for(const r of C.records()){
       if(r.air)label(r.addr,'双莓机场',r.air);
       if(r.id==='lakeGallery10')for(const f of r.levels)label(f.point,'汐花艺廊',f.n);
       if(!r.mall)continue;
       q.buildings++;
       for(const f of r.levels){
          q.floors++;
          const o=r.mall.wings[f.wingIndex],n=f.n-1,core=o.cores[0],s=core.shaft;
          if(s){
             const a=Math.atan2(s.x-f.point.x,f.point.z-s.z);
             check(isFinite(a)&&Math.abs(shortAngle(f.point.yaw-a))<.021,'梯门朝向',r.id,f.line,f.point.yaw,a)
          }
          const slots=o.rooms.filter(v=>v.k===n&&v.kind==='shop');
          const mark=f.owned.filter(d=>d.no);
          check(mark.length===slots.length&&mark.every((u,i)=>u.id===slots[i].id&&u.no===i+1),'岛亭号',r.name,f.line);
          for(const a of f.owned){
             if(a.free)q.free++;else if(a.no)q.islands++;else q.stores++;
             if(a.zone.includes('内街'))q.inner++;
             const v=W.arrival(r,f,a);
             check(!ids.has(v.id),'重复商铺',v.id);
             ids.add(v.id);pair(v)
          }
       }
    }
    for(const s of School104.all)for(const f of s.floors)label(f.lift,s.name,f.no);
    for(const s of Hospital104.sites)for(const f of s.floors)label(f.arrival,s.name,f.number);
    for(const t of TwinOffices104.towers)for(const f of t.levels)label(f.stop,t.name,f.floor);
    for(const b of BankHalls104.sites)for(const [i,f] of b.floors.entries())label(f.landing,b.title,i+1);
    for(const o of W.street()){
       q.street++;pair(o);
       const p=o.way;
       check(!ids.has(o.id)&&C.get(o.id)===o,'设施编号',o.id);ids.add(o.id);
       check(p.x===o.addr.x&&p.z===o.addr.z&&p.y===o.addr.y&&isFinite(o.addr.yaw),'设施坐标',p.id);
       const t=partial9.streetOrder104.status(p.id);
       check(typeof t==='string'&&t.length>0,'设施状态',o.id,t);
       q.kinds[p.kind]=(q.kinds[p.kind]||0)+1
    }
    const m=C.get('citynorth_kite');
    const cases=[['内街',20],['外环',17],['中庭岛亭',3],['中庭',3],['牧场乳坊',3],['牧场乳坊 3 号亭',1],['麦穗烘焙',1],['风谷书屋',1]];
    for(const [word,n] of cases){
       const query='风织原野 B馆 二楼 '+word;
       const list=C.match(query),hit=W.mallHits(m,W.parts(query));
       check(list.length===1&&list[0]===m&&hit.length===1&&hit[0].v.line==='B馆 2F'&&hit[0].units.length===n,'筛选',word,list.length,hit.length,hit[0]?.units.length);
       if(n===1){
          const p=C.search(query)[0],dest=p&&C.lookup(p[0]),unit=hit[0]?.units[0];
          check(dest&&unit&&Math.hypot(dest.addr.x-unit.point.x,dest.addr.z-unit.point.z)<.001&&dest.addr.y===unit.point.y,
             '同店坐标',query,dest?.name)
       }
    }
    for(const [word,n] of [['汐花艺廊',1],['静音工作间',1],['风织原野B馆2F',1],['风织原野 B 馆 2 F',1]]){
       check(C.match(word).length===n,'导览搜索',word)
    }
    for(const s of ['风织原野 B1','风谷牧场 地下通道']){
       const p=C.match(s,11);
       check(p.length===2&&p.every(r=>r.way.stationId===m.id),'跨街入口',s,p.length)
    }
    const bread=W.mallHits(m,W.parts('风织原野 B馆 2F 原麦长棍'));
    check(bread.length===1&&bread[0].units.some(a=>a.name==='麦穗烘焙'),'商品检索',bread.length);
    for(const [kind,title] of Object.entries(W.kinds)){
       const a=C.match('',11,kind);q.signs+=a.length;
       check(a.length===q.kinds[kind]&&a.every(o=>o.way.kind===kind),'设施分类',title,a.length)
    }
 }finally{Object.assign(state,start)}
 q.failed=errors;return {summary:q,failed:errors}
})()
