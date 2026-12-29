// Meadow entrances sit on a particular verge, not on a carriageway centre.
// The physical stop, the road ribbon and the visitor path own the coordinates.
// The guide is built once. No second timetable or vehicle is created.
function meadowVerge10(){
 const places=partial9.meadowParks?.places;
 if(!places?.length)return null;
 const saved=meadowVerge10.saved;
 if(saved?.places===places)return saved;
 const groups=new Map(),crossings=[],lanes=Arteries10.walk,{min,max,hypot,abs}=Math;

 // Project onto each of the two actual mitered edges. This also covers
 // H01 and adjusted terminal curves without a catalogue of stale offsets.
 function locate(road,arrival){
    let best=Infinity,side=0,d=0,mask=0;
    const v=road.row;
    for(let i=0;i<v.length-1;i++){
       const a=v[i],b=v[i+1];
       if(abs(arrival.x-a.x)>48||abs(arrival.z-a.z)>48)continue;
       for(let k of [-1,1]){
          const u=k*lanes,x=a.x+u*a.nx,z=a.z+u*a.nz;
          const dx=b.x+u*b.nx-x,dz=b.z+u*b.nz-z;
          const s=min(1,max(0,((arrival.x-x)*dx+(arrival.z-z)*dz)/(dx*dx+dz*dz)));
          const e=hypot(arrival.x-x-s*dx,arrival.z-z-s*dz,arrival.y-a.y-(b.y-a.y)*s);
          if(e<best){best=e;side=k;d=a.d+s*(b.d-a.d);mask=a.mask||0}
       }
    }
    return {side,d,error:best,mask}
 }
 for(let p of places){
    const l=Liner100.lines.find(a=>a.code===p.lot.road);
    if(!l)throw Error('没有对应的草甸干道 '+p.id);
    const anchor=p.lot.landing,info=locate(l.road,anchor);
    if(!info.side||info.error>.17)throw Error('草甸路口偏离干道 '+p.id);
    if(!groups.has(l))groups.set(l,[]);
    groups.get(l).push({...info,place:p})
 }
 // Find one perpendicular crossing for each adjacent pair on opposite
 // verges. Keep clear of turns, terminal signs, guardrails and the next
 // set of give-way marks. Very close entrances share the shorter kerb.
 for(const [l,set] of groups){
    const road=l.road,row=road.row;
    set.sort((a,b)=>a.d-b.d);
    let previous=-Infinity;
    for(let i=1;i<set.length;i++){
       const u=set[i-1],v=set[i];if(u.side===v.side)continue;
       let best=Infinity,d;
       for(let j=2;j<row.length-3;j++){
          const p=row[j],b=p.next,t=.5*(p.d+b.d);
          if(t<u.d-.039||t>v.d+.039||t-previous<32)continue;
          const gradient=abs(b.y-p.y)/p.len;
          const a=row[j-2],r=row[j+2],turn=abs(a.tx*r.tz-r.tx*a.tz);
          const score=abs(t-u.d)*.134+gradient*13+turn*31+(p.mask?58:0)+(row[j-1].mask||b.mask?7.2:0);
          if(score<best){best=score;d=abs(t-u.d)<.04?u.d:abs(t-v.d)<.04?v.d:t}
       }
       if(!Number.isFinite(d))throw Error('过路点无连续路肩 '+u.place.id);
       previous=d;
       crossings.push({road,l,u,v,d})
    }
 }
 return meadowVerge10.saved={places,groups,crossings}
}


function meadowLines10({walk,stop,stops}){
 const survey=meadowVerge10();if(!survey)return;
 const {groups,crossings}=survey,{min,max,ceil}=Math,paths=[],approaches=[];
 const key=s=>s.line.code+' / '+s.q.key;
 const point=(p,y=p.y)=>({x:p.x,y,z:p.z});
 const lanes=Arteries10.walk;
 function pair(a,b,line,out,back){
    walk(a.id,b.id,line,out,true,back);
    paths.push({a:a.id,b:b.id,line})
 }
 for(const [l,set]of groups)for(const info of set){
    const p=info.place,anchor=p.lot.landing;
    const park=stop(p.id,p.title||p.name),id='greenTurn'+p.lot.code;
    const gate={...point(anchor),id,name:park.name+' · 步道口',side:true,edges:[]};
    stops.set(id,gate);
    pair(gate,park,p.path.slice().reverse(),'沿园路进入'+park.name,'沿原路走到'+l.code+'路口');
    Object.assign(info,{gate,park})
 }
 function verge(road,a,b,side){
    const row=road.row,off=lanes*side,list=[road.at(a,off)];
    for(let p of row)if(p.d>min(a,b)+.08&&p.d<max(a,b)-.08)
       list.push({x:p.x+p.nx*off,y:p.y,z:p.z+p.nz*off});
    if(a>b)list.splice(1,list.length-1,...list.slice(1).reverse());
    list.push(road.at(b,off));return list
 }
 // The bus platform is on the right of the outward route. From the
 // opposite side, cross on the apron inside the outbound turning head.
 function approach(terminal,guide,side){
    const t=terminal,q=t.q,sgn=t.side?side:-side,road=q.streets.find(r=>!r.j&&r.orientation===!!t.dx);
    const enter=Liner100.access(t,guide,0);
    const pts=enter.path.map(p=>point(p,q.G));
    const at=(d,w)=>{
       const p=t.at(d,w),u=road.orientation?p.x:p.z;
       return SlowStreets10.at(road,u,(t.dx||-t.dz)*w)
    };
    if(sgn>0)pts.push(point(enter.dest));
    else pts.push(at(22.15,22.15),at(22.15,-22.15));
    const begin=sgn>0?50:22.15;
    const n=ceil((t.edge-begin)/3.84);
    for(let i=0;i<=n;i++){
       const d=begin+(t.edge-begin)*i/n;
       const u=(road.orientation?q.x:q.z)+(t.dx||t.dz)*d;
       const w=SlowStreets10.pavement(q,road,u);
       pts.push(at(d,sgn*w))
    }
    approaches.push({name:key(t),side,terminal:t,grade:q.G,pts});
    return pts
 }
 for(let [l,set]of groups){
    const R=l.road,L=R.length,a=stops.get(l.a.q.id),b=stops.get(l.b.q.id);
    for(let side of [-1,1]){
       const subset=set.filter(p=>p.side===side);
       if(!subset.length)continue;
       const first=subset[0],last=subset.at(-1);
       for(let [u,v,g,w,station]of [[l.a,l.b,a,first,0],[l.b,l.a,b,last,L]]){
          const out=approach(u,g,side),lane=verge(R,station,w.d,side);
          pair(g,w.gate,out.concat(lane),'沿'+l.code+'往'+v.q.name+'方向的步道出城',
               '沿'+l.code+'步道到'+u.q.name+u.dir+'口站')
       }
       for(let i=1;i<subset.length;i++){
          const u=subset[i-1],v=subset[i];
          pair(u.gate,v.gate,verge(R,u.d,v.d,side),'沿'+l.code+'同侧步道往'+b.name,'沿'+l.code+'同侧步道往'+a.name)
       }
    }
 }
 for(const {l,road,d,u,v}of crossings){
    const path=verge(road,u.d,d,u.side).concat(verge(road,d,v.d,v.side));
    const action='留意来车，从斑马线横过'+l.code+'再沿步道前行';
    pair(u.gate,v.gate,path,action,action)
 }
 return {groups,paths,crossings,approaches}
}
