// Build both seats' landing points independently, before receiving any
// peer movement. This catches overlapping spawns even when doors are open.
(()=>{
 const guide=CityGuide104,list=guide.records(),failed=[],ids=new Set(),counts=Array(12).fill(0);
 const report={links:list.length,levels:0,homes:0,stops:0,handles:0,counts,failed,original:0,priorStops:0};
 const initial={...P},saved={seat:state.seat,peer:state.peer,joined:state.joined,nav:state.nav};
 const check=(ok,...e)=>{if(!ok&&failed.length<15)failed.push(e)};
 try{
   state.peer=null;state.joined=true;
   for(const site of list){
      counts[site.g]++;if(site.cab)report.stops++;
      check(!ids.has(site.id),'重复',site.id);ids.add(site.id);
      report.levels+=site.levels.length;
      if(!site.inside1042&&!site.art&&!site.hood&&!site.air&&!site.mall&&!site.id.startsWith('borough-')&&
         !site.id.startsWith('waterfront-')&&site.id!=='lakeGallery10'){
         report.original++;report.priorStops+=site.levels.length
      }
      for(let j=-1;j<site.levels.length;j++){
        state.seat=0;const p=guide.landing(site,j);
        state.seat=1;const q=guide.landing(site,j);
        check(p&&q&&hypot(p.x-q.x,p.z-q.z)>=1.218,'落点',site.id,j,p,q);
        if(!p||!q)continue;
        const aim=j<0?site.addr:site.levels[j].point;
        check(abs(p.y-aim.y)<.36&&abs(q.y-aim.y)<.36,'楼层',site.id,j);
        if(site.cab){
          const stop=Car104.byId.get(site.id);
          for(const seat of [p,q])check(Interaction10.clear(seat.x,seat.y+1.41,seat.z,stop.x,stop.y+1.21,stop.z,true),'候车标记',site.id)
        }
      }
   }
   const interiors=list.filter(t=>t.inside1042);
   check(interiors.length===27&&interiors.reduce((n,t)=>n+t.levels.length,0)===21,'室内地址',interiors.length);
   for(const term of ['退火','南坡石磨坊','早餐小间','机库','汀畔餐厅'])check(guide.match(term).length>0,'新室内',term);
   for(const n of ['医院','分行','学校'])check(guide.match(n).length===2,'双岛地址',n,guide.match(n).map(o=>o.name));
   for(const w of ['购房中心','水电地热','供水','互联网','总行','税务','导游','旅游','政府','图书馆','林业局','汽车总站','观景','连廊'])
      check(guide.match(w).length>0,'行业',w);
   for(const t of Azure10.places.slice(0,2)){
     const out=guide.get(t.id);
     if(t.levels?.[0]?.landing)for(const [n,f] of t.levels.entries())check(abs(shortAngle(out.levels[n].point.yaw-f.yaw))<.0001,'朝向',f.id)
   }
   // Reuse actual public hit-testing. Each member must be able to pick
   // the front door, even when that apartment occupies the entire floor.
   for(const u of Homes104.units()){
      const pair=[];
      for(let i=0;i<2;i++){
        state.seat=i;state.peer=null;
        check(Homes104.visit(u.id),'访房',u.id,i);
        discover();pair.push({...P});
        const hit=state.nearest?.label;
        check(hit?.includes(u.number+' 入户门'),'门把手',u.id,i,hit);
        if(hit?.includes(u.number+' 入户门'))report.handles++;
        const a=Homes104.locate();
        check(a&&a.level.floor===u.floor&&!a.unit&&a.building.id===u.plotId,'入户前室',u.id,i)
      }
      const d=hypot(pair[0].x-pair[1].x,pair[0].z-pair[1].z);
      check(abs(d-1.32)<.011,'门口间距',u.id,d);
      report.homes++
   }
   const sculpture=SummitVisit104.entry;
   if(sculpture){
     const art=SummitArt104.current;
     const model=art.art,full=model.cache.near,probe=new T.PerspectiveCamera();
     const frames=[125,275,392,610,1200,3000,4900,8000,125];
     report.fullMeshChecks=0;
     for(const quality of [0,1,2])for(const dist of frames)for(const fov of [1.3,26,59,88]){
        probe.position.set(art.site.x,art.base.y+55*art.scale,art.site.z+dist);
        probe.fov=fov;probe.zoom=fov===26?2.5:1;probe.updateProjectionMatrix();
        model.update(probe,quality);
        check(model.mesh.geometry===full&&model.outline.geometry===full&&
          full.drawRange.start===0&&full.drawRange.count>=full.index.count,
          '山巅模型细节',dist,quality,fov);
        report.fullMeshChecks++
     }
     model.update(cam,2);
     check(abs(art.height-2*Ridge.wheelSpec.radius)<.001,'地标高度');
     check(guide.visit(sculpture.id,-1,'lens'),'取景');
     for(let i=0;i<2;i++){
       Trips.tick(.05);moveView(state.time,.04);
       check(Trips.active?.kind==='ridgeStudy104'&&Trips.active.ink===!!i&&cam.position.toArray().every(Number.isFinite),'构图',i);
       Trips.press('KeyC')
     }
     Trips.leave(true)
   }
 }finally{
   Object.assign(state,saved);place(initial.x,initial.z,initial.yaw,initial.pitch,initial.y);Homes104.update()
 }
 return report
})()
