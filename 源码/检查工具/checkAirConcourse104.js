(()=>{
  // Read-only. No teleport, clock updates, service calls, storage or network.
  const site=partial9.airConcourse104?.site,a=Airport10;
  if(!site)return {failed:['未安装云贝航站楼室内']};
  const X=2700,F=1.713,U=9.444,S=[-1,1];
  const report={failed:[],samples:0,rooms:site.areas.length,points:site.points.length,actions:site.actions.length,
    original:a.actions.length,seats:a.seats.length,usable:0,lifts:a.lifts.length,belts:a.belts.length,
    models:Object.fromEntries(Array.from(site.mothers,([k,b])=>[k,b.rows.length]))};
  const note=(...a)=>{if(report.failed.length<30)report.failed.push(a)};
  const test=(p,k,pad=.266)=>{
    const y=surfaceAt(p.x,p.z,p.y),h=solidAtFoot(p.x,p.z,y,pad,1.822,false);
    report.samples++;
    if(!Number.isFinite(y)||Math.abs(y-p.y)>.094||h)note(k,p.x,p.z,p.y,y,h?.kind||h,h?.x,h?.z)
  };
  const path=(k,y,P,pad)=>{
    for(let i=1;i<P.length;i++){
      const [x,z]=P[i-1],[a,b]=P[i],n=Math.ceil(Math.hypot(a-x,b-z)/.115);
      for(let j=0;j<=n;j++)test({x:X+x+(a-x)*j/n,z:z+(b-z)*j/n,y},k,pad)
    }
  };
  if(report.rooms<6||report.points<18||report.actions<53||report.original<54||report.lifts!==4||report.belts!==2||report.seats!==16)note('航站楼配置');
  if(new Set(site.points.map(p=>p.id)).size!==site.points.length)note('导览点重名');
  for(const p of [...site.points,...site.actions,...a.actions,...a.lifts.flatMap(l=>l.stops),...a.doors])test(p,p.name||p.label||'机场通道');
  for(const p of site.areas){
    if(p.width<2.8||p.headroom<2.2)note('净空',p.name);
    const [x,y,z]=p.door;
    for(const u of [-.45,0,.45])path(p.name,y,[[x-X+u,z+1.18],[x-X+u,z-1.18]])
  }
  for(const k of S){
    path('首层旅客',F,[[k*3.6,6],[k*3.6,-116]]);
    path('行李客流',F,[[k*18,-24.75],[k*28,-24.75]]);
    path('提取',F,[[0,-25.732],[k*23.38,-25.732],[k*23.38,-27.039]]);
    path('值机',F,[[0,4.1],[k*24.381,4.1],[k*24.381,-5.347]]);
    path('二层旅客',U,[[k*3,-52],[k*3,-107]]);
    path('两翼电梯',U,[[k*40.08,-28.37],[k*35.39,-28.37],[k*35.39,-44],[0,-44],[0,-48]]);
    path('登机服务',F,[[k*7.951,-107.112],[k*7.951,-113.112],[0,-113.112]]);
    for(const y of [F,U])for(const delta of [-.513,0,.513]){
       const x=k*(y===U?5.129:5.997)+delta;
       path('检查门',y,[[x,-65.986],[x,-72.31]])
    }
  }
  path('塔台连接',F,[[0,-26.461],[180,-26.461],[180,-83.19]]);
  path('直达机坪',F,[[0,6],[0,-142]]);
  for(const row of site.rows)if(row.usable){
    const pair=row.centres.slice(row.centres.length/2-1,row.centres.length/2+1);
    if(!a.seats.some(p=>Math.abs(p.x-X-row.x)<.01&&Math.abs(p.z-row.z-row.dir*1.117)<.01&&Math.abs(p.y-row.y)<.01))note('座椅触点',row.x,row.z);
    for(let j=0;j<2;j++){
      if(Math.abs(pair[j]-row.center-.43*S[j])>.0001)note('座椅中心',row.x,row.z);
      report.usable++
    }
  }
  if(report.usable!==32)note('座位容量');
  const bank=site.extraSeats||[];
  report.newSeats=bank.length;report.crew=site.crew?.length;
  if(report.newSeats!==13)note('新增候机座',report.newSeats);
  for(const a of bank){
    test(a.portal,a.name+'接近');test(a.aisle,a.name+'起身',.395);
    if(!site.actions.includes(a.action)||solidAtFoot(a.target.x,a.target.z,a.target.y,.13,1.76,false)?.kind!=='seat')note('椅心与触点',a.name)
  }
  if(typeof Crowd10!=='undefined'&&Crowd10.posts){
    if(report.crew!==6)note('值机排班',report.crew);
    for(const l of site.crew){
       if(!Crowd10.posts.includes(l))note('岗位未接入',l.i);
       test({x:l.x,y:l.h,z:l.z},l.kind,.39)
    }
  }
  for(const row of site.rows.filter(v=>v.split))
    for(const x of row.centres)if(Math.abs(x-row.split*51)<1.286)note('柱边间隙',x);
  for(const id of ['airDiningWest','airDepartureGifts','airDiningEast','airArrivalGifts','airCafe','airBakery','airPost'])
     if(!partial9.shopfront?.tables.has(id))note('原商品柜',id);
  return report
})()
