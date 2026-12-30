// Public transport shares its stations, directions, tracks and fare actions
// with the vehicles. The route graph is built only when the guide is opened.
const IslandLines10=(()=>{
 'use strict';
 const gap=(a,b)=>hypot(b.x-a.x,b.z-a.z);
 const station=id=>{
    const e=entries[id],q=bySpot(id);
    return e&&q?{id,name:q.name,x:e[0],z:e[1],y:e[2]}:null
 };
 const short=t=>String(t).replace(/^(接驳|机场快线|T3|海风号机场巴士)\s*·\s*/,'').split('（')[0];
 const meters=n=>n<1000?Math.round(n)+' 米':(n/1000).toFixed(1)+' 公里';
 const distance=pts=>pts.slice(1).reduce((d,p,k)=>d+hypot(p.x-pts[k].x,p.z-pts[k].z,(p.y??0)-(pts[k].y??0)),0);
 const xy=p=>[p.x,p.z];
 const sample=(len,at,stride=12)=>{
    const pts=[],n=max(1,Math.ceil(len/stride));
    // The last sample must be exactly on the terminus. Computing
    // (len * n) / n can round upward and leave the spline's domain.
    for(let i=0;i<=n;i++)pts.push(xy(at(len*(i/n))));
    return pts
 };
 // The town vertex is the guide, whereas a coach trip starts and ends
 // at a curb. Reuse the very same walk that board() will play, including
 // the assigned seat and the approach from a different line's platform.
 function curbPath(terminal,origin,seat){
    const a=Liner100.access(terminal,{x:origin.x,z:origin.z,yaw:origin.yaw??0},seat);
    const points=a.path.map(p=>({x:p.x,y:terminal.q.G,z:p.z}));
    points.push(a.dest);
    return {points,metres:a.length,seconds:a.duration}
 }
 // Map the actual outbound carriageway, the approaches inside both
 // districts and the full turnaround, in travel order for each direction.
 function coachTrace(a){
    const row=a.data,points=[];
    for(let i=0;i<row.length;i+=9)points.push([row[i+2],row[i+4]]);
    return points
 }
 let graph=null;
 function survey(){
    if(graph)return graph;
    const stops=new Map(),lines=[],traces=[],walks=[];
    function stop(id,name,point=null){
       if(stops.has(id))return stops.get(id);
       const pos=station(id);if(!pos)throw Error('站点尚未开放 '+id);
       const q={...pos,...(point?{x:point.x,y:point.y,z:point.z}:{}),name:name||short(pos.name),edges:[]};
       stops.set(id,q);return q
    }
    function link(a,b,line,metres,seconds,board,curve,options={}){
       const e={from:a,to:b,line,metres,seconds,board,curve,...options};
       a.edges.push(e);
       return e
    }
    function service(code,name,tint,kind,fare=0){
       const line={code,name,tint,kind,fare};lines.push(line);return line
    }
    // Walk links are surveyed by foot. They never invoke a vehicle,
    // reserve a ticket or move the player.
    function walk(from,to,points=[],label='',two=true,reverse=label){
       const a=stops.get(from),b=stops.get(to);
       if(!a||!b)return;
       const all=[a];
       for(const p of points){
          const q=Array.isArray(p)?{x:p[0],z:p[1],y:p[2]??a.y}:p;
          if(gap(q,all.at(-1))>.18&&gap(q,b)>.18)all.push(q)
       }
       all.push(b);
       const len=distance(all);
       const add=(u,v,path,label)=>{
          const edge=link(u,v,null,len,len/3.84,null,()=>path.map(xy),{points:path,label});
          walks.push(edge)
       };
       add(a,b,all,label);if(two)add(b,a,all.slice().reverse(),reverse)
    }
    const bay=service('T1','海湾接驳','#006e67','bus9');
    const north=service('T2','北岸接驳','#966031','bus9');
    const town=service('T3','榕岸电车','#7d4e8c','greenBus');
    const express=service('快线','晴川机场快线','#174a86','airportRail');
    const ferry=service('快艇','乘风号','#007f9a','isletFerry10');
    const harbor=service('客船','海燕号','#8b5737','harborFerry',15);
    const bus=Transit9.stations;
    for(const a of bus){
       const from=stop(a.key,a.title);
       for(const b of bus){
          if(a===b)continue;
          const to=stop(b.key,b.title),trip=Transit9.plan(a,b),len=trip.length;
          if(!Number.isFinite(len))continue;
          const line=a.num>=13||b.num>=13?north:bay;
          link(from,to,line,len,trip.duration+1.42,()=>Transit9.ride(a,b),()=>{
             const route=Transit9.trace(a,b);
             return route.map()
          })
       }
    }
    const trolley=Greenway10;
    for(const a of trolley.stops){
       const from=stop(a.key,a.title);
       for(let j=a.j+a.dir;j>=0&&j<=5;j+=a.dir){
          const b=trolley.stops[a.dir>0?j:11-j],to=stop(b.key,b.title);
          const d=(b.d-a.d+trolley.length)%trolley.length;
          const seconds=((b.index-a.index+12)%12)*trolley.period;
          link(from,to,town,d,seconds,()=>trolley.board(a.index,b.index),()=>sample(d,l=>trolley.pose(a.d+l),5))
       }
    }
    const rail=Express10;
    for(const [i,a] of rail.stations.entries()){
       const b=rail.stations[1-i];
       link(stop(a.id,a.name),stop(b.id,b.name),express,rail.length,rail.total,()=>rail.ride(i),
         ()=>sample(rail.length,d=>{const [x,z]=rail.axis(i?rail.length-d:d);return {x,z}}))
    }
    function shuttle(s,code,title,color,kind){
       const line=service(code,title,color,kind);
       for(const [i,a] of s.stations.entries())for(const [j,b] of s.stations.entries()){
          if(i===j)continue;
          const sub=[];
          for(let k=s.departure(i,j);sub.length<s.routes.length;k=(k+1)%s.routes.length){
             const r=s.routes[k];sub.push(r);
             if(r.to===j)break
          }
          const metres=sub.reduce((n,v)=>n+v.length,0),duration=sub.reduce((n,v)=>n+v.duration,0);
          const from=stop(a.id,a.name),to=stop(b.id,b.name);
          const platforms=s.platforms.filter(v=>v.idx===i),arrival=s.platforms[(sub.at(-1).leg+1)%s.platforms.length];
          const e=link(from,to,line,metres,duration,()=>s.board(i,j),()=>sub.flatMap(r=>r.points.map(xy)),
           {platforms,arrival,via:sub.length>1?s.stations[sub[0].to].name:''});
          if(sub.length===1)traces.push(e)
       }
    }
    shuttle(CoastRide10,'A3','海风号','#096588','coastRide10');
    shuttle(PassRoad10,'M1','云脊号','#325882','passRoad10');
    const river=partial9.riverRide;
    if(river)shuttle(river,'T4','银帆观光线','#ae5129','riverRide10');
    for(const l of Liner100.lines){
       const line=service(l.code,'城际观光车','#37674c','townLiner');
       for(const a of [l.a,l.b]){
          const b=a.to,from=stop(a.q.id,a.q.name),to=stop(b.q.id,b.q.name);
          // Timetables start at the curb. Include the actual walk from
          // the town's information point, across the widened junction, in
          // the journey estimate and when comparing routes with a transfer.
          const boarding=curbPath(a,from,0);
          const edge=link(from,to,line,a.length,a.time+boarding.seconds,()=>Liner100.board(a.index),
             ()=>coachTrace(a),{town:a,arrival:b,via:a.dir+'口',boarding});
          if(a===l.a)traces.push(edge)
       }
    }
    for(const [hub,ids] of [[0,Ferry10.north],[12,Ferry10.south]]){
       const a=Ferry10.docks[hub],pier=stop(a.id,a.name,a.landing);
       for(const n of ids){
          const b=Ferry10.docks[n],islet=stop(b.id,b.name.split('·')[0].trim(),b.landing);
          islet.islet=true;
          const r=Ferry10.route(n);
          for(const [f,t,u,v] of [[hub,n,pier,islet],[n,hub,islet,pier]]){
             link(u,v,ferry,r.length,r.duration,()=>Ferry10.sail(f,t),()=>sample(r.length,d=>r.at(f===hub?d:r.length-d),14))
          }
       }
    }
    for(const r of Harbor9.routes){
       for(const [i,j] of [[r.a,r.b],[r.b,r.a]]){
          const a=stop(Harbor9.stationIds[i]),b=stop(Harbor9.stationIds[j]);
          // Always use the normal ticket menu. No direct sail() or charge
          // during planning, including for a shared voyage.
          link(a,b,harbor,r.length,r.duration,()=>Harbor9.choose(i),
           ()=>sample(r.length,d=>r.curve.getPointAt(i===r.a?d/r.length:1-d/r.length)))
       }
    }
    const mountain=service('山轨','望海号','#955933','summitRail');
    for(let k=0;k<2;k++){
       const r=Massif.rails[k];
       for(const [i,j] of [[k,k+1],[k+1,k]]){
          const from=stop(Trails.stations[i]),to=stop(Trails.stations[j]);
          const e=link(from,to,mountain,r.length,5+r.length/15.88,()=>Trails.rail(i,j),
             ()=>sample(r.length,d=>r.at(i===k?d:r.length-d,0,0),6));
          if(i===k)traces.push(e)
       }
    }
    const canopy=service('穿林','穿林缆车','#854c58','cable'),ids=['cable','middle','high'];
    for(let k=0;k<2;k++)for(const [i,j] of [[k,k+1],[k+1,k]]){
       const a=stop(ids[i]),b=stop(ids[j]);
       link(a,b,canopy,hypot(gap(a,b),a.y-b.y),k===0?17:14,()=>Tram.travel(i,j),()=>[xy(a),xy(b)])
    }
    const gondola=service('连山','云瀑连山索道','#7b5288','skyCable');
    for(const i of [0,1]){
       const a=stop(Cable10.stops[i].id),b=stop(Cable10.stops[1-i].id);
       link(a,b,gondola,Cable10.length,Cable10.total,()=>Cable10.board(i),()=>[xy(a),xy(b)])
    }
    walk('buswest1','crestGate',[],'沿步道到岚谷山门',true,'去岚谷山门接驳站');
    // M1. Follow sidewalks from the redwood visitor guide and the
    // western T1 stop. Keep the three-dimensional road heights in routing.
    if(partial9.passRoad){
       const a=partial9.passRoad.alignment,r=CoastLink100.routes.find(q=>q.key==='west').rows;
       const sidewalk=j=>{
          const q=r[j],u=-22.15;
          return {x:q.x+u*q.u,z:q.z+u*q.v,y:q.h}
       };
       const valley=stops.get('wardwoods'),west=[{x:-1152.15,z:-2137.85,y:valley.y},
         {x:-1152.15,z:-1908.25,y:valley.y},{x:sidewalk(0).x,z:-1908.25,y:valley.y}];
       const [jWest,jEast]=partial9.passRoad.tieIns;
       for(let j=0;j<a.west.i-6;j+=3)west.push(sidewalk(j));
       west.push(...jWest.walks[-1],a.at(30,6.31),a.at(41,6.31));
       walk('wardwoods','passWest10',west,'沿红杉谷南大街西侧步道，右转到云脊号站台',true,'沿雾杉高架出口左转，北行到红杉谷街区导览');
       const east=[];
       for(let d=a.stopE+4;d<a.length-jEast.finish;d+=4.75)east.push(a.at(d,-6.319));
       const i=jEast.walks[1].indexOf(jEast.walks[1].reduce((u,p)=>{
          const q=jEast.crossing[1];
          return hypot(p.x-q.x,p.z-q.z)<hypot(u.x-q.x,u.z-q.z)?p:u
       }));
       east.push(...jEast.walks[-1].slice(i+1).reverse(),...jEast.crossing,...jEast.walks[1].slice(0,i).reverse());
       for(let j=a.east.i+7;j<r.length-3;j+=3)east.push(sidewalk(j));
       east.push(sidewalk(r.length-3),[-206.16,-531.25,1.734],
          [-215.71,-531.25,1.734],[-215.71,-519.13,1.734],[-221.94,-519.13,1.734]);
       walk('passEast10','buswest1',east,'出海门站向北，沿西峡景观线南行至 T1 岚谷山门',true,'向东转上西峡景观线，沿大桥西侧步道去海门站')
    }

    for(const [i,id] of ['high','crestTop'].entries()){
       const points=Cable10.access[i].map(([x,y,z])=>({x,y,z}));
       if(i)points.unshift({x:-672.734,y:540,z:-706.427});
       else points.unshift({x:-144.595,y:78,z:-68.724},{x:-144.595,y:78,z:-71.784});
       walk(id,Cable10.stops[i].id,points,'沿索道连廊换乘')
    }
    for(const id of ['airportHall','airportGate','azurePier','azureFlight','nightGate','canalJade'])stop(id);
    // From the default beach, pass through the public atrium and take
    // the curved timber footbridge rather than pointing across the inlet.
    stop('start');
    const entry=[[-1,-29,2],[-1,-36.4,2],[2,-38,2],[3,-42,2],[7,-45,2],
       [7,-64,2],[11,-85,2],[11,-112,2],[11,-126.91,2],[29.179,-127,2],[29.52,-128.828,2]];
    const board=Roads9.byId.board;
    for(let d=board.length-4;d>0;d-=5)entry.push(board.at(d,0));
    entry.push([0,-220,1.998],[-3.24,-226,1.971],[-6.677,-231,1.882]);
    walk('start','bushub4',entry,'沿引桥到迎宾湾',true,'沿引桥到月牙湾');
    walk('buseast4','busGreen0',[[491.11,-444]],'沿站外斑马线换乘');
    walk('buseast4','busGreen11',[[479.85,-444]],'沿站前人行道换乘');
    walk('busGreen0','busGreen11',[[491.11,-444],[479.85,-444]],'从斑马线到对面站台');
    for(let k=1;k<=4;k++){
       const a=stops.get('busGreen'+k),b=stops.get('busGreen'+(11-k));
       walk(a.id,b.id,[[a.x+5.928,a.z],[b.x+5.928,b.z]],'沿斑马线过街')
    }
    for(const k of [5,6])walk('busGreen'+k,'nightGate',[[858.7,k===5?-494.44:-505.56],[858.7,-500]],'从西门进入市集',true,'沿西门走到站台');
    if(river?.paths)for(const p of river.paths)walk(p.from,p.to,p.points,'沿银帆线步行换乘',false);
    walk('coastAirport10','airportRailHall',[[2700,70.125,1.704],[2700,135.32,9.704]],'沿蓝色坡道换乘');
    walk('coastAirport10','airportHall',[[2700,70.125,1.704]],'沿航站楼前斑马线');
    walk('airportRailHall','airportHall',[[2700,135.32,9.704],[2700,75.3,1.704]],'经北侧坡道和站前广场');
    walk('airportHall','airportGate',[],'沿航站楼中轴步行');
    walk('coastCampus10','wardsouth',[[2461.54,771.8],[2461.54,750.37]],'到十字路口换乘',true,'向南到大学城站');
    walk('coastReef10','azurePier',[[2448.984,1956.2]],'沿广场中央步道');
    walk('azurePier','azureFlight',[[2440,1975.91]],'沿双帆广场步道');
    // Both towers are open to visitors. Walk to the car on the correct
    // floor, then use the real moving lift. A high-level route never uses
    // the public transfer point in the street below it.
    stop('azureBridge');
    const lift=service('电梯','观景电梯','#735583','lift10');
    for(const [id,b,name] of [['azureWest',Azure10.west,'西帆塔'],['azureEast',Azure10.east,'东帆塔']]){
       const front=stop(id),wide=b===Azure10.west?2375.339:2504.661;
       walk('azureFlight',id,[[2440,2011.87],[wide,2011.87],[wide,2054]],'沿港湾步道去'+name,true,'沿步道回双帆广场');
       const bank=new Map();
       const rooms=b===Azure10.west?Azure10.rooms:[];
       for(const k of [0,b.bridgeLevel,...rooms.map(r=>r.floor)]){
          const key=id+'-lift-'+k,y=b.level[k];
          const room=rooms.find(q=>q.floor===k),lobby=b.at(5.3,-4.63,y);
          const level={id:key,...lobby,edges:[],side:true,building:b,
            name:name+' '+(k+1)+'F',floor:k};
          stops.set(key,level);bank.set(k,level);
          const turn=b.at(0,-4.63,y);
          if(k===0)walk(id,key,[b.at(0,8.2,y),b.at(0,0,y),turn],'进门到后方候梯厅',true,'从大堂走到港湾');
          else if(room){
             stop(room.id,name+' · '+room.name);
             walk(key,room.id,[turn,b.at(0,3.83,y)],'走进'+room.name,true,'到后方候梯厅')
          }else walk(key,'azureBridge',[turn,b.at(0,0,y)],'沿空中连廊赏海')
       }
       for(const [i,a] of bank)for(const [j,z] of bank)if(i!==j){
          const metres=abs(a.y-z.y);
          link(a,z,lift,metres,8+metres/6.35,()=>Boroughs10.door(b,j),()=>[xy(a),xy(z)],{vertical:true})
       }
    }
    walk('bushub1','harborHub',[[4.63,-522],[4.63,-540]],'沿客运港入口步行');
    walk('busharbor1','harborEast',[[239,-747]],'沿港区步道换乘');
    walk('bushub1','ferryNorth10',[[6.6,-534.08],[-42,-534.08]],'穿过北岸候船区');
    const sandwalk=[[602,-163.4],[556,-164.8],[556,-120],[556,Beach9.shore(556)-49]];
    for(let x=551;x>466;x-=12)sandwalk.push([x,Beach9.shore(x)-49]);
    sandwalk.push([466,Beach9.shore(466)-49],[466,42]);
    walk('buseast7','ferrySouth10',sandwalk,'沿榕荫海滨步道转椰林步道',true,'沿椰林步道转榕荫海滨步道');
    for(const site of LakeWalk100.sites){
       const line=LakeLinks100.links.find(a=>a.entry===site.start);
       if(!line)continue;
       const start=stop(site.start),end=stop(site.end);
       const simplify=(raw,d)=>raw.filter((p,i)=>i===raw.length-1||i%d===0);
       walk(start.id,end.id,simplify(site.track,6),'沿湖岸木栈道');
       const reach=site.start==='starTrail100'?'wardlake':'wardhearth';
       const path=simplify(line.points,site.start==='starTrail100'?8:3);
       const hinge=path[0],key='trail-'+site.start;
       const point={id:key,x:hinge.x,y:hinge.y,z:hinge.z,name:line.id,edges:[],side:true};
       stops.set(key,point);
       walk(key,start.id,path,'沿林间接驳步道');
       // Complete the way from town on the paved street or the genuine
       // sidewalk of the mountain viaduct. Keep the coach lanes free.
       if(reach==='wardhearth'){
          const road=Arteries10.routes.find(r=>r.a==='hearth'&&r.b==='quiet');
          if(road){
             const d=(road.row[150].d+road.row[151].d)*.5;
             const edge=road.at(d,.131-road.width/2);
             const town=Boroughs10.towns.find(q=>q.key==='hearth'),arm=town.streets.find(r=>!r.j&&r.orientation);
             const run=[];
             for(let x=stops.get(reach).x;x<arm.b;x+=3.5)
               run.push([x,arm.cross+SlowStreets10.pavement(town,arm,x)]);
             for(let i=0;i<d;i+=7.4)run.push(road.at(i,-road.verge));
             run.push(road.at(d,-road.verge),edge);
             walk(reach,key,run,'沿镜湖公路人行道')
          }
       }else walk(reach,key,[[hinge.x,stops.get(reach).z]],'沿星环湖畔北街')
    }
    // Pier 01 · via the existing covered walk, Fushui bridge and the cove's
    // public service street. Keep the villa threshold and ferry channel clear.
    stop('coveBridge','拂水桥');
    stop('cove10','岚湾里');
    stop('karstEast','地下河 · 泊云埠');
    const oldBayWalk=groundRoutes[5].segments.filter(a=>a.x< -157.39&&a.x> -218.5)
       .filter((a,i,arr)=>i%3===0||i===arr.length-1);
    const canopyWay=[[-164,-14.44,4],[-164,-8.843,1.622],[-162.731,-5.084,1.622],[-157.473,-2.732,1.622],[-157.473,1.197,1.998],
       ...oldBayWalk,[-219,4.54,1.998],...Arcade10.canal.filter(p=>p[1]>-34.61).map(p=>[p[0],p[1],1.956])];
    walk('cable','coveBridge',canopyWay,'下山脚站南梯，沿落日水院外廊到拂水桥',true,'沿有顶廊桥去穿林缆车下站');
    const pierStreet=[...Arcade10.canal.filter(p=>p[1]<-35.69).map(p=>[p[0],p[1],1.897]),
       ...[[-226.46,-59.81],[-232.42,-59.81],[-232.42,-83.6],[-246.392,-84.702],[-246.392,-87.63],[-267,-87.63],[-282,-87.63],[-306,-87.63],[-326.07,-87.63]].map(([x,z])=>[x,z,1.84])];
    walk('coveBridge','cove10',pierStreet,'沿桥抵达岚湾里，穿过临海长街',true,'沿临海长街向东到拂水桥');
    const dockWalk=[[-326.07,-87.63,1.84],[-345,-87.63,1.84],[-360,-87.63,1.84],[-366.38,-87.63,1.84],[-375,-89.21,1.84],[-379.35,-93.68,1.84],[-385,-97.829,1.84],[-385,-101.375,1.84],[-393.05,-101.375,1.84],[-407.43,-99.314,1.84],[-406.231,-111.99,1.84],[-406.231,-124.61,1.62],[-406.231,-136,1.62],[-411.62,-136,1.62],[-413.35,-136,1.794],[-418,-136,1.71],[-425,-136,1.28],[-431.34,-136,.82],[-437.25,-136,.66]];
    walk('cove10','karstEast',dockWalk,'绕过陶舍西廊，沿亲水栈桥进泊云埠',true,'从泊云埠上岸，沿陶舍外侧回岚湾里');
    // The third speed setting includes boarding and disembarking.
    {
       const underground=service('游船','云瀑地下河','#216762','karst10');
       const a=stop('karstEast','地下河 · 泊云埠'),b=stop('karstWest','地下河 · 西湾埠');
       const c=Karst10.route;
       for(const i of [0,1]){
          const e=link(i?b:a,i?a:b,underground,c.length,i?121.05:121,()=>Karst10.start(i),
             ()=>sample(c.length,d=>c.point(i?c.length-d:d),6));
          if(!i)traces.push(e)
       }
    }

    partial9.starIsle10?.connect(stop,walk);
    partial9.pocketVale?.connect(stop,walk);
    partial9.airportOverlook?.connect(stop,walk,stops);
    // Jade West · the six surveyed alignments, not straight links between doors.
    {
       const J=typeof JadeWest10==='undefined'?null:JadeWest10;
       const ring=partial9.starIsle10?.routes[2]?.samples;
       if(J&&ring&&stops.has('wardjade')&&stops.has('starPine10')&&stops.has('starEast10')){
          const [main,east]=J.roads,[park,pier,transfer,quay]=J.paths;
          const taps=new Map([main,quay].map(r=>[r,[]]));
          function join(key,name,p){
             const node={id:'jadeWalk10_'+key,name,x:p.x,y:p.y,z:p.z,edges:[],side:true};
             stops.set(node.id,node);return node
          }
          const pair=(a,b,via,label,back=label)=>walk(a.id,b.id,via,label,true,back);
          // Keep the outer side of the return loop. At the town mouth the
          // sidewalk widens; the offset follows the taper into the old street.
          const way=(r,p)=>{
             const u=r===main?-4.914-.894*(p.w-7):r===east?4.417+3.346*(p.stop||0):0;
             return {x:p.x-p.dz*u,z:p.z+p.dx*u,y:p.y+(p.roll||0)*u}
          };
          // Orthogonal at the centre of each gate. Consecutive opposite
          // doors share a single junction rather than a zero-length edge.
          function tap(r,p,key,name){
             let best=Infinity,d,origin;
             for(let i=1;i<r.pts.length;i++){
                const a=r.pts[i-1],b=r.pts[i],dx=b.x-a.x,dz=b.z-a.z;
                const t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz),0,1);
                const x=a.x+t*dx,z=a.z+t*dz,dist=(p.x-x)**2+(p.z-z)**2;
                if(dist>=best)continue;
                best=dist;d=a.l+t*(b.l-a.l);
                const u=way(r,a),v=way(r,b);
                origin={x:u.x+t*(v.x-u.x),z:u.z+t*(v.z-u.z),y:u.y+t*(v.y-u.y)}
             }
             const row=taps.get(r),same=row.find(j=>abs(j.d-d)<.24);
             if(same)return same.node;
             const node=join(key,name,origin);row.push({d,node});return node
          }
          const first=tap(main,main.pts[0],'west','玉西路口');
          const street=J.q.streets.find(r=>r.orientation&&!r.j);
          const town=stops.get('wardjade'),inTown=[];
          for(let x=J.q.x;x>street.a+3;x-=5)inTown.push(SlowStreets10.at(street,x,22.15));
          // The tapered walk is already aligned with the mountain deck.
          // 7.596 is a deck offset, not another town lane to taper.
          inTown.push(SlowStreets10.at(street,street.a+2.35,22.15));
          if(!street.jadeFlare40)inTown.push(SlowStreets10.at(street,street.a+2.35,7.596));
          pair(town,first,inTown,'沿流晶镇西侧人行道进入云栈路','沿玉西路回到流晶镇街区导览');
          function entrance(b,id){
             const door=stop(id),r=b.group==='E'?quay:main;
             const node=tap(r,b.kerb,id,r.id+' · '+door.name.split('·').at(-1).trim()+'路口');
             pair(node,door,[b.kerb,b.door],'经临街坡道抵达'+door.name,'沿门前坡道回到'+r.id)
          }
          for(const b of J.lots)entrance(b,b.id);
          J.landings.forEach((b,i)=>entrance(b,J.views[i].id));
          // Both T-junctions have a single open throat on the north verge.
          const [upper,lower]=J.joints;
          // Cross the through street on the eastern stripe painted in
          // JadeWest10.junction. Then turn along the opposite sidewalk.
          const stripe=j=>({x:j.x+j.w+4.71,z:j.z});
          const fork=tap(main,stripe(upper),'fork','东湾盘山路口');
          const loop=tap(main,stripe(lower),'loop','星野艺街岔口');
          const ridgeTap=tap(main,J.incline.upper,'incline','云栈路斜梯入口');
          const crossing=(j,n,t)=>[{x:n.x,y:n.y,z:2*j.z-n.z},
             {x:t.x,y:j.y,z:2*j.z-n.z}];
          const entry=main.pts.at(-1),tail=tap(main,entry,'tail','暮光花街北口');
          const parkTap=tap(main,park.pts[0],'park','暮光游步道口');
          const quayTap=tap(quay,pier.pts.at(-1),'pier','西汀栈道口');
          const eastQuay=tap(quay,quay.pts[0],'shore','海棠长堤东口');
          for(const [r,row] of taps){
             row.sort((a,b)=>a.d-b.d);
             for(let i=1;i<row.length;i++){
                const a=row[i-1],b=row[i],pts=r.pts.filter(p=>p.l>a.d&&p.l<b.d).map(p=>way(r,p));
                pair(a.node,b.node,pts,r===main?'沿云栈路人行道步行':'沿海棠长堤步行')
             }
          }
          pair(loop,tail,crossing(lower,loop,tail),'过街转入暮光花街','沿北口人行横道进入星野艺街');
          const mist=join('mist','暮光公园 · 西汀岔口',J.mist);
          const bay=join('bay','星环山径 · 东湾岔口',J.bay);
          pair(parkTap,mist,park.pts,'沿暮光游步道下行至星环山径','沿暮光游步道上行至云栈路');
          pair(mist,quayTap,pier.pts,'沿西汀栈道下行至海棠长堤','沿西汀栈道上行至星环山径');
          pair(bay,eastQuay,[],'由东湾岔口下堤','由堤岸回到东湾岔口');
          const hub=join('hub','东湾回转坪',transfer.pts[0]);
          const {x,z,y,r}=J.turn;
          const incline=partial9.incline;
          if(incline){
             const [up,down]=incline.stops.map(s=>stop(s.id));
             const {upper:high,lower:low}=J.incline;
             const southEdge={x:ridgeTap.x,y:ridgeTap.y,z:upper.z};
             pair(ridgeTap,up,[southEdge,high],'过云栈路，乘听岚斜梯','走过路口回到云栈路');
             const curve=[];
             for(let i=0;i<15;i++){
                const t=i/14*PI/2;
                curve.push({x:x-(r-1.645)*cos(t),z:z+(r-1.645)*sin(t),y})
             }
             pair(hub,down,[...curve,low],'沿观湖坪南侧到斜梯','沿回转坪西侧到东湾岔口');
             const service10=service('斜梯','听岚斜梯','#246f81',incline.kind);
             for(const i of [0,1]){
                const a=i?down:up,b=i?up:down;
                const ride=link(a,b,service10,incline.length,incline.total,()=>incline.ride(i),()=>[xy(a),xy(b)]);
                if(!i)traces.push(ride)
             }
          }
          const arc=Array.from({length:5},(_,i)=>{
             const a=.524+i*(PI/2-.524)/4;
             return {x:x-(r-1.62)*sin(a),z:z-(r-1.62)*cos(a),y}
          });
          const lane=east.pts.map(p=>way(east,p));
          // The downhill sidewalk flares behind the drop-off bay. Cross
          // the two lanes only if the visitor chooses the lookout terrace.
          const slice=lane.findIndex(p=>p.z<=J.lookout.z);
          const halt=join('vista','听岚观湖台下客区',{x:5461.763,z:J.lookout.z,y:J.lookout.y});
          pair(fork,halt,[...crossing(upper,fork,lane[0]),...lane.slice(0,slice)],
             '过街转入东湾盘山路，沿人行道到听岚观湖台','沿盘山路上行至云栈路');
          pair(halt,hub,[...lane.slice(slice),...arc],
             '沿回转桥外侧步道下行至东湾回转坪','沿回转桥步道上行至听岚观湖台');
          pair(halt,stop('jadeVista10'),[{x:5448.13,y:J.lookout.y,z:J.lookout.z}],
             '走人行横道到听岚观湖台','过街回到下客区');
          pair(hub,bay,transfer.pts,'经东湾换乘坪接入星环山径','经换乘坪走上东湾盘山路');
          // The two joins are midpoints of existing Star Isle segments.
          const section=(a,b)=>ring.slice(a,b+1).map(p=>({x:p.x,y:p.y,z:p.z}));
          pair(bay,mist,section(J.bay.j+1,J.mist.j),'沿星环山径往暮光公园','沿星环山径往东湾');
          pair(mist,stops.get('starEast10'),section(J.mist.j+1,ring.length-1),'沿星环山径到流霞坡','沿星环山径到西汀岔口');
          pair(stops.get('starPine10'),bay,section(0,J.bay.j),
             '沿星环山径绕北湾到东湾岔口','沿星环山径绕北湾到松风岭')
       }
    }
    // Pearl River. Keep the two promenades separate, even where a
    // hillside shop is only metres from the ferry terminal in plan view.
    if(partial9.pearlParks&&partial9.pearlBanks&&partial9.pearlCruise){
       const park=partial9.pearlParks,shore=partial9.pearlBanks,ship=partial9.pearlCruise;
       const B=park.anchors,walkways=park.routes;
       const reverse=points=>points.slice().reverse();
       let serial=0;
       function corner(p,name){
          const id='pearlWalk'+(++serial);
          const q={id,name,x:p.x,y:p.y,z:p.z,side:true,edges:[]};
          stops.set(id,q);return q
       }
       function pair(a,b,points,label,back=label){
          if(a!==b)walk(a.id,b.id,points,label,true,back)
       }
       const aquarium=stop('pearlAquarium10','海洋馆'),lobby=corner({x:4435,z:-1045,y:4.34},'海洋馆中庭');
       const east=corner(B.eastDoor,'海洋馆东门'),west=corner(B.westDoor,'海洋馆西门');
       pair(aquarium,lobby,[],'穿过南门到海洋馆中庭','沿中庭往南门');
       pair(lobby,east,[],'沿首层东廊往码头','由东门进中庭');
       pair(lobby,west,[],'沿首层西廊往风筝岛','由西门进中庭');
       pair(east,stop('pearlStage10'),walkways.stage,'沿缓坡到潮生剧场','从看台回海洋馆东门');
       pair(west,stop('pearlSpring10'),walkways.spring,'从西门到漪光水庭','沿林荫小路往西门');
       // A seat is a short spur from its through route. Never run a
       // through walker across the benches or through the canopy posts.
       function bridge(a,b,route,idx){
          const q=park.bridges[idx],seat=stop(q.id);
          const p=route.reduce((u,v)=>gap(v,seat)<gap(u,seat)?v:u);
          const i=route.indexOf(p),mid=corner(p,q.title+'桥心');
          pair(a,mid,route.slice(0,i),'沿'+q.title+'步行');
          pair(mid,b,route.slice(i+1),'沿'+q.title+'步行');
          pair(mid,seat,[],'走到桥外侧的临江挑台','回到步行带')
       }
       bridge(west,stop('pearlKite10'),walkways.west,2);
       const pierLinks=[{index:1,to:east.id,points:reverse(walkways.pier),label:'从浮台登岛，沿花园缓坡到海洋馆东门',reverse:'从东门下坡到海洋馆码头'}];
       for(const bank of shore.banks){
          const north=bank.e<0,tag=north?'北岸':'南岸',low=[],high=[];
          const landing=shore.landings.filter(o=>o.north===north);
          const berth=landing.find(o=>!o.bridge),gate=landing.find(o=>o.bridge);
          const port=north?0:2;
          function anchor(p,list,name){
             let q=list.find(v=>gap(v,p)<.34&&abs(v.y-p.y)<.12);
             if(!q){q=corner(p,name);list.push(q)}
             return q
          }
          // Keep the measured four-metre frontage bends at both levels.
          const verge=bank.footway||(p=>p);
          const ribbons=bank.rows.map(p=>[
             {x:p.x,y:p.ly,z:p.lz},verge({x:p.x,y:p.uy,z:p.uz})
          ]);
          function section(a,b,i){
             const x=min(a.x,b.x),end=max(a.x,b.x),path=[];
             for(const pair of ribbons)if(pair[i].x>x&&pair[i].x<end)path.push(pair[i]);
             if(a.x>b.x)path.reverse();
             return path
          }
          const dock=anchor(berth.mid,low,ship.stops[port].name+'入口');
          const plaza=anchor(gate.mid,low,gate.name);
          pierLinks.push({index:port,to:dock.id,points:reverse(berth.link),label:'沿栈桥上岸到'+tag+'步道',reverse:'从'+tag+'步道前往浮台'});
          bridge(plaza,north?lobby:aquarium,[...gate.link,...(north?walkways.north:walkways.south)],north?0:1);
          for(const road of shore.roads){
             if(road.style!=='ramp'&&road.style!=='stairs')continue;
             const pts=road.pts,l=pts[0],h=pts.at(-1);
             if(gap(l,bank.center(l.x,false))>1.213)continue;
             const u=anchor(l,low,tag+'滨江步道'),v=anchor(verge(h),high,tag+'临江商街');
             pair(u,v,pts.slice(0,-1),road.style==='ramp'?'沿无障碍缓坡上街':'沿观江台阶上街',
                road.style==='ramp'?'沿无障碍缓坡下堤':'沿观江台阶下堤')
          }
          if(north){
             const road=shore.city,q=anchor(road.at(-1),high,'云帆大道南口');
             // The guide and the riverside access are on the east pavement.
             // Passing the sign on the inside avoids two needless crossings.
             const district=stops.get('wardaero');
             partial9.flowerAxis?.navigation(district,pair,stop);
             pair(district,q,[...shore.cityWalk(district),...road.slice(2)],
               '沿云帆大道南行至澜江北岸','从云帆大道北行到科创港')
          }else{
             const road=shore.connector,q=anchor(road[0],high,'榕湾联络桥');
             const district=stops.get('wardwork'),p=road.at(-1);
             const town=Boroughs10.towns.find(v=>v.key==='work');
             const r=town.streets.find(v=>v.orientation&&v.j===-1);
             const x=town.x-22.15,side=r.width*.5-2.069,steps=[];
             for(let u=p.x+11;u<x;u+=3.74)steps.push(SlowStreets10.at(r,u,side));
             steps.push(SlowStreets10.at(r,x,side),{x,z:district.z,y:district.y});
             const E=partial9.estuaryTown;
             if(!E){
                pair(q,district,[...road,{x:p.x+10.5,z:p.z,y:town.G},...steps],
                  '过联络桥，经工场西街到街区导览','沿工场西街过联络桥至南岸')
             }else{
                // The original west bank link remains on the same kerb. Split
                // it at the actual exit, so a walker from the river can turn
                // north without doubling back from the town directory.
                const [west,east]=E.junctions,hook=corner(SlowStreets10.at(r,west.x,side),'空港工场 · 西街北口');
                const garden=E.garden,bend=corner(garden.leave,'榕湾桥 · 西林径入口');
                pair(q,bend,road.slice(0,garden.tap+1),'过榕湾联络桥到西林径','沿榕湾联络桥回到临江商街');
                pair(bend,hook,[...road.slice(garden.tap),{x:p.x+10.5,z:p.z,y:town.G},...steps.filter(v=>v.x<west.x)],
                   '沿榕湾联络桥过工场西街','沿工场西街往南岸联络桥');
                pair(hook,district,steps.filter(v=>v.x>west.x),'沿西街往工场导览','沿西街往飞汀湾');
                let count=0;
                const node=(p,name)=>{
                   const n={x:p.x,y:p.y,z:p.z,id:'sqPath'+(++count),name,side:true,edges:[]};
                   stops.set(n.id,n);return n
                };
                const top=[],foot=[],axis=town.streets.find(v=>!v.orientation&&!v.j);
                const grove=node(garden.join,'海棠商廊 · 西林径');
                pair(bend,grove,garden.pts,'从北侧开口沿西林径步入飞汀湾','沿西林径前往榕湾桥');
                top.push(grove);
                const cross=town.streets.find(v=>v.orientation&&v.j===-2);
                const ray=(road,a,b,o)=>road.points(min(a,b),max(a,b)).sort((u,v)=>a<b?u-v:v-u)
                  .map(t=>SlowStreets10.at(road,t,o));
                const street=axis.cross+22.15;
                const fork=node(SlowStreets10.at(axis,cross.cross+side,22.15),'工场大道 · 北街口');
                pair(district,fork,ray(axis,district.z,fork.z,22.15),'沿工场大道东侧北行','沿工场大道东侧南行');
                for(const i of [0,1,2]){
                   const leg=E.legs[i],target=node(leg.pts[0],['西花径','中花径','东花径'][i]);
                   top.push(target);
                   if(i===1){
                      // Leave the drop-off at its open centre, clear of
                      // both posts. Cross at the painted zebra, then turn.
                      const gate={x:axis.cross,y:town.G,z:axis.a};
                      pair(fork,target,[...ray(axis,fork.z,axis.a,22.15),gate,...E.tie,
                         {x:axis.cross,y:E.rise,z:E.roadZ-4.864},{x:leg.x,y:E.rise,z:E.roadZ-4.864},...reverse(leg.pts)],
                         '经下客区过斑马线，沿中花径到商街','沿中花径上行，经过街斑马线到工场大道');
                      continue
                   }
                   const p=i?east:west,trace=E.links.find(t=>t.pts.includes(leg.pts[0])).pts;
                   const junction=node(trace[0],i?'工场东街北口':'工场西街北口');
                   pair(i?fork:hook,junction,i?ray(cross,street,p.x,side):ray(p.r,hook.z,cross.cross,-side),
                      '从北街转入飞汀湾路','沿北街回到工场大道');
                   pair(junction,target,trace.slice(0,trace.indexOf(leg.pts[0])+1),
                      '沿飞汀湾路外侧走，转入迎江花径','由花径上行，沿飞汀湾路回到北街')
                }
                for(const b of E.lots){
                   const n=node(b.axis,'海棠商廊 · '+stop(b.id).name.split('·').at(-1).trim());
                   top.push(n);pair(n,stop(b.id),b.path,'经门廊进入','出门走至海棠商廊')
                }
                const stairs=E.stairs[0],landing=node(stairs[0],'飞汀湾 · 观潮埠江堤'),crest=top.find(n=>gap(n,stairs.at(-1))<.18&&abs(n.y-stairs.at(-1).y)<.12)||node(stairs.at(-1),'飞汀湾 · 看江大阶');
                foot.push(landing);if(!top.includes(crest))top.push(crest);
                pair(landing,crest,stairs,'从观潮埠沿石阶上行至商廊','从看江大阶下行至观潮埠');
                pair(landing,stop('sqWalk10'),[],'步入观潮埠木台','由木台走回南岸绿道');
                for(let r of E.ramps){
                   const a=node(r.pts[0],'南岸绿道 · 花坡'),b=node(r.pts.at(-1),'海棠商廊 · 花坡');
                   foot.push(a);top.push(b);
                   pair(a,b,r.pts,'经花坡上行到海棠商廊','沿花坡下行到南岸绿道')
                }
                for(const [list,pts,title] of [[top,E.upper,'沿海棠商廊'],[foot,E.lower,'沿澜江南岸绿道']]){
                   list.sort((a,b)=>a.x-b.x);
                   for(let i=1;i<list.length;i++){
                      const a=list[i-1],b=list[i];
                      pair(a,b,pts.filter(p=>p.x>a.x&&p.x<b.x),title+'往东',title+'往西')
                   }
                }
             }
          }
          // Signed streets have a real landing at every change of level.
          for(const [i,row] of [low,high].entries()){
             row.sort((a,b)=>a.x-b.x);
             for(let j=1;j<row.length;j++)pair(row[j-1],row[j],section(row[j-1],row[j],i),
                 tag+(i?' · 沿临江商街':' · 沿滨江步道'))
          }
          // Connect the real apron of every store to its two neighbouring
          // access points. No visit requires crossing a second shop lobby.
          const shops=bank.slots.slice().sort((a,b)=>a.axis.x-b.axis.x);
          for(let i=0;i<shops.length;i++){
             const b=shops[i],door=stop(b.id),p=verge(b.axis);
             const a=high.findLast(n=>n.x<=p.x),c=high.find(n=>n.x>=p.x);
             for(const end of new Set([a,c]))if(end){
                pair(end,door,[...section(end,p,1),p,b.entry],tag+'商街 · 从正门进入','出门转上'+tag+'商街')
             }
             if(i){
                const prior=shops[i-1];
                pair(stop(prior.id),door,[verge(prior.axis),...section(prior.axis,p,1),p],tag+' · 沿街步行')
             }
          }
       }
       ship.connect({service,stop,link,walk,traces,links:pierLinks})
    }


    // A trip can start and end at any visitor destination, even when the
    // final leg lies beyond the signed network.
    partial9.meadowLinks=meadowLines10({walk,service,stop,link,traces,stops});
    graph={stops,lines,traces,walks};
    return graph
 }


 // Pick the closest *reachable side* of a platform, including a small
 // landing on an islet. A dock's map attraction can be inland of its berth.
 function approach(q){
    const all=survey().stops;
    if(q.id&&all.has(q.id))return [all.get(q.id)];
    if(q.id?.startsWith('azure'))return [all.get('azurePier')];
    if(q.id?.startsWith('airport'))return [all.get('airportHall')];
    const a=[];
    let nearest=Infinity;
    for(const p of all.values()){
       const d=gap(p,q),v=abs(p.y-q.y);
       if(p.islet){
          const island=station(p.id);
          if((d<48||gap(island,q)<93)&&v<38)return [p];
          continue
       }
       if(p.id==='harborCay'&&d<268&&q.x<99&&q.x> -145&&q.z< -680)return [p];
       if(d<3.54&&v<1.06)return [p];
       if(p.building&&(v>1.22||d>14.72))continue;
       if(!p.building&&p.side&&d>74||v>18&&v>max(14,d*.387))continue;
       const range=d+3.4*v;
       a.push([range,p]);nearest=min(nearest,range)
    }
    a.sort((a,b)=>a[0]-b[0]);
    return a.filter(([r])=>r<=nearest+min(178,4+nearest*.617)).slice(0,5).map(a=>a[1])
 }
 function foot(a,b){
    const d=gap(a,b),len=hypot(d,abs((a.y||0)-(b.y||0)));
    return {from:a,to:b,metres:len,seconds:len/3.84,points:[a,b],heading:true,label:'方位指引',curve:()=>[xy(a),xy(b)]}
 }
 function objective(id){
    if(id==='pin'&&customSpot)return {...customSpot,y:customSpot.level};
    return station(id)
 }
 // Graph costs are canonical. Individual journeys can start at a curb,
 // or go straight from one platform to the next. Never mutate a shared edge.
 function coachTransfers(legs,start,seat){
    const out=[];
    for(let j=0;j<legs.length;j++){
       const e=legs[j];
       if(!e.town){out.push(e);continue}
       const previous=out.at(-1);
       let origin=e.from;
       if(previous?.town)origin=Liner100.curb(previous.arrival,seat);
       else if(!j||j===1&&previous?.heading){
          const near=p=>abs(start.y-p.y)<1.12&&gap(start,p)<3.92;
          if(abs(start.y-e.from.y)<1.17&&gap(start,e.from)<4.11||Liner100.byTown.get(e.town.q.key).some(near)){
             if(previous?.heading)out.pop();
             origin=start
          }
       }
       const boarding=curbPath(e.town,origin,seat);
       out.push({...e,boarding,seconds:e.town.time+boarding.seconds});
       if(legs[j+1]?.town)continue;
       // Walk back along the signed approaches from the actual alighting
       // curb. This also covers a subsequent meadow path or on-foot transfer.
       const exit=curbPath(e.arrival,e.to,seat),points=exit.points.reverse();
       if(exit.metres>.18)out.push({from:points[0],to:e.to,metres:exit.metres,seconds:exit.metres/3.84,
          points,curbExit:true,label:'沿人行道到街区导览',curve:()=>points.map(xy)})
    }
    return out
 }
 function find(id,origin=P){
    const dest=objective(id);
    if(!dest)return null;
    const start={name:'当前位置',x:origin.x,y:origin.y,z:origin.z,id:origin.id},travel=foot(start,dest);
    const {stops}=survey(),open=new Set(stops.values()),prior=new Map(),score=new Map();
    const first=approach(start),last=approach(dest);
    const walkWeight=e=>e.seconds*1.47+max(0,e.metres-156)*.245+abs(e.from.y-e.to.y)*1.6;
    for(const a of first){
       const e=foot(start,a);
       score.set(a,walkWeight(e));prior.set(a,e)
    }
    let best=Infinity,finalEdge;
    while(open.size){
       let a=null,n=Infinity;
       for(const b of open){
          const c=score.get(b);
          if(c<n){a=b;n=c}
       }
       if(!a||n>=best)break;
       open.delete(a);
       if(last.includes(a)){
          const end=foot(a,dest),v=n+walkWeight(end);
          if(v<best){best=v;finalEdge=end}
       }
       for(const e of a.edges){
          if(!open.has(e.to))continue;
          const v=n+(e.line?e.seconds+12+e.line.fare*.57:e.seconds*1.22);
          if(v<(score.get(e.to)??Infinity)){prior.set(e.to,e);score.set(e.to,v)}
       }
    }
    let legs=[];
    if(finalEdge){
       let u=finalEdge.from;legs.push(finalEdge);
       while(u!==start){
          const step=prior.get(u);if(!step)break;
          legs.unshift(step);u=step.from
       }
    }
    const direct=travel.metres<6||!legs.length||legs.length===2&&legs.every(a=>a.heading)||
       (!origin.id&&!stops.has(id)&&travel.metres<165&&abs(dest.y-start.y)<9&&!first[0]?.islet);
    if(direct)legs=[travel];
    else legs=legs.filter(e=>!e.heading||e.metres>2.49);
    if(!legs.length)legs=[travel];
    if(legs.some(e=>e.town))legs=coachTransfers(legs,start,state.seat);
    const lastLeg=legs.at(-1);
    if(lastLeg.line&&!lastLeg.town&&lastLeg.arrival&&gap(lastLeg.arrival,dest)>3.12){
       // The physical alighting kerb can face away from the guide post.
       // Keep the final crosswalk visible after leaving the bus.
       const a=lastLeg.to,len=gap(lastLeg.arrival,dest);
       legs.push({from:a,to:dest,metres:len,seconds:len/3.84,points:[a],
          label:'沿斑马线到目的站台',
          curve:()=>[xy(lastLeg.arrival),xy(dest)]})
    }
    let fare=0,metres=0,seconds=0,walk=0;
    for(const e of legs){
       metres+=e.metres;seconds+=e.seconds;
       if(e.boarding){walk+=e.boarding.metres;metres+=e.boarding.metres}
       if(e.line)fare+=e.line.fare;
       else walk+=e.metres
    }
    return {start,dest,legs,metres,walk,seconds,fare,direct,services:legs.filter(e=>e.line)}
 }
 function points(e){
    return e.rendered||(e.rendered=e.curve())
 }
 return {survey,find,meters,points,station,objective,short,gap}
})();
