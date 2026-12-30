// A personal itinerary is local to one player and never alters a room,
// ticket or companion. Each boarding uses the original activity handler.
const Connections10=(()=>{
 'use strict';
 const net=IslandLines10,{gap,meters}=net,tag='@line10';
 let route=null,preview=null;
 const text=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const minutes=t=>t<60?Math.ceil(t)+' 秒':Math.ceil(t/60)+' 分钟';
 const current=()=>route&&(state.nav===tag||route.ride&&route.ride===Trips.active)?route:null;
 const leg=()=>current()?.plan.legs[route.index];
 const close=(p,q,d=2.74,v=1.12)=>p&&q&&abs(p.y-q.y)<v&&gap(p,q)<d;
 function cancel(){
    if(state.nav===tag)state.nav='';
    route=null;preview=null;miniTime=-1
 }
 function nearby(e){
    if(!e?.line||state.airborne||state.boat||state.ride||state.travel==='wing'||state.swim)return false;
    if(e.vertical)return close(P,e.from,1.687,.608);
    if(e.town){
       const curbs=Liner100.byTown.get(e.town.q.key);
       return close(P,e.from,4.11,1.17)||curbs.some(a=>close(P,a,3.92))
    }
    if(e.platforms)return e.platforms.some(p=>close(P,p,3.113,.633)&&p.canUse(P));
    return close(P,e.from,2.874,.616)
 }
 // A southbound coach reaches the opposite side of the avenue. Cross at
 // the marked zebra before continuing to the district or lakeside walk.
 function connection(a){
    if(a.id==='coastCampus10'&&P.x<2440)
       return [[2417.85,777],[2418.46,749.15],[2461.54,749.15],[2461.54,755.6]].map(([x,z])=>({x,z,y:a.y}));
    if(a.id==='riverJade10'&&P.z> -304)
       return [[960.84,-296.542],[967.62,-296.866],[967.62,-311.134]].map(([x,z])=>({x,z,y:a.y}));
    if(a.id==='passCave10'&&P.z> -1030)
       return [[-744,-1023.527],[-734.636,-1023.527],[-734.636,-1036.473]].map(([x,z])=>({x,z,y:a.y}));
    if(a.id?.startsWith('ward')){
       const stop=Liner100.byTown.get(a.id.slice(4))?.find(p=>close(P,p,4.25));
       if(stop)return Liner100.access(stop,{...a,yaw:0}).path.slice().reverse().map(q=>({x:q.x,z:q.z,y:a.y}))
    }
    return []
 }
 function advance(){
    if(!route)return;
    route.index++;route.cursor=0;route.ride=null;
    state.nav=tag;miniTime=-1;
    const e=leg();
    if(!e){
       const name=route.plan.dest.name;
       cancel();toast('抵达 · '+name,3.38);return
    }
    if(e.line){route.path=null;return}
    const pre=e.heading||e.curbExit?[]:connection(e.from);
    route.path=pre.concat(e.points);
    if(route.index===0&&e.heading&&route.plan.legs[1]?.line){
       // The T4/A3 departure may be on the parallel, equally usable kerb.
       if(nearby(route.plan.legs[1])){advance();return}
    }
    if(e.heading&&route.index===route.plan.legs.length-1){
       const id=e.to.id;cancel();state.nav=id;return
    }
 }
 function start(id){
    if(Trips.active||state.full||state.ride)return false;
    const plan=net.find(id);
    if(!plan)return false;
    cancel();closeSheet();introDone();
    route={plan,index:-1,path:null,cursor:0,ride:null};
    advance();update();
    const e=leg();
    if(e)toast(e.line?e.line.code+' · 前往'+e.to.name:'跟随金色指引 · '+e.to.name,2.8);
    else if(state.nav)toast('跟随金色指引 · '+plan.dest.name,2.6);
    return true
 }
 function update(){
    if(state.nav!==tag||!route||Trips.active||state.modal)return;
    for(let count=0;count<8;count++){
       const e=leg();if(!e||e.line)return;
       const next=route.plan.legs[route.index+1];
       if(next?.line&&nearby(next)){advance();return}
       if(!state.airborne&&state.travel!=='wing'&&close(P,e.to,next?.line?1.52:2.016,next?.line ? .59 : 1.17)){
          advance();continue
       }
       const p=route.path;
       if(p){
          const end=p.length-1;
          let i=route.cursor;
          while(i<end&&close(P,p[i],i===0?2.06:1.146,1.47))i++;
          // A walker may take a shortcut. Only skip markers reached on
          // this floor, never a platform eight metres above the player.
          for(let k=min(i+26,end);k>i;k--){
             if(close(P,p[k],1.238,1.18)){i=min(k+1,end);break}
          }
          route.cursor=i
       }
       return
    }
 }
 function target(){
    if(!current()||state.nav!==tag)return null;
    const e=leg();if(!e)return null;
    const p=e.line?e.from:route.path[route.cursor];
    const next=route.plan.legs[route.index+1];
    let name=e.line?e.line.code+' · '+e.from.name:
        !e.heading&&route.cursor<route.path.length-1?e.label||'沿步道换乘':
        (next?.line?next.line.code+' · ':'')+e.to.name;
    if(!p)return null;
    return {id:e.line?e.from.id:e.to.id,name,x:p.x,z:p.z,level:p.y,r:1.82}
 }
 function action(){
    const e=leg();
    if(!e?.line||!nearby(e))return null;
    const {code,fare}=e.line;
    return {label:(fare?'选票':'乘坐')+' '+code+' · 往'+e.to.name+(fare?' · '+fare+' 岛币':''),
      fn:()=>{if(e===leg()&&nearby(e)&&!Trips.active)e.board()}}
 }
 function leaving(s){
    const e=leg();
    if(e?.line?.kind===s.kind){route.ride=s;return}
    if(route)cancel()
 }
 function arrived(s){
    if(!route||route.ride!==s)return;
    route.ride=null;state.nav=tag;
    const e=leg();
    if(!e?.line){cancel();return}
    if(close(P,e.arrival||e.to,e.town?5.2:4.696,2.232)){
       advance();update();return
    }
    // Early disembarkation cannot advance the old itinerary by mistake.
    if(!nearby(e)){
       const id=route.plan.dest.id,plan=net.find(id);
       cancel();
       if(plan){route={plan,index:-1,ride:null};advance();update()}
    }
 }


 // The selected itinerary overlays the same north-up atlas used by the
 // minimap. Draw the travel curves, not chords through the buildings.
 let network=null;
 function networkPaths(){
    if(network)return network;
    const {traces,stops}=net.survey();
    network=traces.slice();
    const seen=new Set();
    for(const s of stops.values())for(const e of s.edges){
       const kind=e.line?.kind;
       if(!kind||['lift10','coastRide10','riverRide10','pearlCruise10','jadeIncline10','karst10','passRoad10','townLiner','summitRail','bus9'].includes(kind))continue;
       if(kind==='greenBus'&&abs(e.seconds-Greenway10.period)>.01)continue;
       const key=[e.from.id,e.to.id].sort().join('-');
       if(!seen.has(key))network.push(e);
       seen.add(key)
    }
    for(const r of Roads9.routes)if(r.kind!=='walk'&&r.kind!=='roof')
       network.push({line:{tint:'#006e67'},rendered:r.pts});
    return network
 }
 function overlay(ctx,big,px,pz,stroke,view){
    const trip=current(),plan=(big&&preview)||trip?.plan;
    const overview=big&&view.zone==='traffic'&&!view.search&&!plan;
    if(!overview&&!plan)return;
    const index=trip&&plan===trip.plan?trip.index:0;
    const steps=overview?networkPaths():big?plan.legs.slice(index):plan.legs.slice(index,index+2);
    ctx.save();
    const width=overview?(view.width>4720?3.3:4.6):big?8.34:6.2;
    for(const e of steps){
       if(!overview&&e.boarding?.points.length>1){
          const approach=e.boarding.points.map(p=>[p.x,p.z]);
          stroke(approach,width+2.9,'#ffecc6de',[10,10]);stroke(approach,width,'#ad530c',[10,10])
       }
       let pts=net.points(e);
       if(e===leg()&&trip?.path)pts=[[P.x,P.z],...trip.path.slice(trip.cursor).map(p=>[p.x,p.z])];
       if(pts.length<2)continue;
       const tint=e.line?.tint||'#ad530c',dash=e.line?[]:big?[10,10]:[7,7];
       stroke(pts,width+2.9,'#ffecc6de',dash);
       stroke(pts,width,tint,dash)
    }
    if(big&&!overview){
       for(let e of steps){
          const q=e.to;
          ctx.fillStyle='#ffffec';ctx.strokeStyle=e.line?.tint||'#ae620c';ctx.lineWidth=3.1;
          ctx.beginPath();ctx.arc(px(q.x),pz(q.z),7.6,0,TAU);ctx.fill();ctx.stroke()
       }
    }
    if(big&&plan){
       const phone=$('atlas')?.clientWidth<470,size=phone?47:33,placed=[];
       for(const e of steps){
          if(!e.line||e.vertical)continue;
          const pts=net.points(e);
          for(const pos of [.48,.27,.71,.18,.85]){
             const p=pts[Math.round((pts.length-1)*pos)];
             const x=px(p[0]),z=pz(p[1]);
             if(x<67||z<67||x>1373||z>899||placed.some(q=>abs(x-q[0])<size*2.91&&abs(z-q[1])<size*1.65))continue;
             ctx.font='700 '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
             const w=ctx.measureText(e.line.code).width+size*.84,h=size*1.37;
             ctx.fillStyle=e.line.tint;ctx.strokeStyle='#ffffee';ctx.lineWidth=3.6;
             ctx.beginPath();ctx.roundRect(x-w/2,z-h/2,w,h,13);ctx.fill();ctx.stroke();
             ctx.fillStyle='#fff';ctx.fillText(e.line.code,x,z+1.2);
             placed.push([x,z]);break
          }
       }
    }
    ctx.restore()
 }
 function viewRoute(plan){
    preview=null;
    showMap(plan.dest.id);
    if(state.modal!=='map')return;
    preview=plan;
    const note=document.querySelector('#sheet.atlas .note');
    if(note){
       note.dataset.base=note.textContent;
       note.textContent='彩色线代表乘车或乘船区间，橙色虚线为步行接驳或站外方位。到站按 E，换乘后继续跟随金色标记。'
    }
    const following=plan===current()?.plan;
    const button=$('targetGo');
    button.textContent=following?'继续指引':plan.direct?'开始指引':'开始路线';
    button.classList.add('lineReady10');
    button.onclick=()=>following?closeSheet():start(plan.dest.id);
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    const idx=plan===current()?.plan?route.index:0;
    const include=(x,z)=>{x0=min(x,x0);x1=max(x,x1);z0=min(z,z0);z1=max(z,z1)};
    for(const e of plan.legs.slice(idx)){
       for(const [x,z] of net.points(e))include(x,z);
       if(e.boarding)for(const p of e.boarding.points)include(p.x,p.z)
    }
    Chart9.focus((x0+x1)*.5,(z0+z1)*.5,max(131,(x1-x0)*1.35,(z1-z0)*2.12));
    Chart9.draw($('atlas'),true)
 }
 const tagHTML=line=>'<b class="lineBadge10" style="--line:'+line.tint+'">'+text(line.code)+'</b>';
 function itinerary(plan,index=0){
    const steps=plan.legs.slice(index);
    const services=steps.filter(e=>e.line);
    const vehicleTime=e=>e.town?e.town.time-Liner100.dwell:e.seconds;
    const ride=services.reduce((n,e)=>n+vehicleTime(e),0);
    const fee=services.reduce((n,e)=>n+e.line.fare,0);
    const walk=steps.reduce((n,e)=>n+(e.line?(e.boarding?.metres||0):e.metres),0);
    let html='<div class="journeyHead10"><div><small>'+ (index?'余下行程':'从当前位置出发')+
       '</small><h3>'+text(plan.dest.name)+'</h3></div>';
    if(services.length)html+='<strong>'+(fee?fee+' 岛币 / 人':'全程免费')+'</strong>';
    html+='</div><div class="journeyStats10">';
    if(services.length)html+='<span>乘坐 '+services.length+' 段</span><span>乘坐约 '+minutes(ride)+'</span>';
    if(walk>2)html+='<span>'+(plan.direct?'直线距离 ':'步行约 ')+meters(walk)+'</span>';
    html+='</div><ol class="lineSteps10">';
    let marked=false;
    for(const e of steps){
       const badge=e.line?tagHTML(e.line):'<b class="lineBadge10 foot10">'+(e.heading?'方位':'步行')+'</b>';
       const title=e.line?e.from.name+' → '+e.to.name:e.to.name;
       let desc;
       if(e.line){
          const line=e.line;
          desc=line.name+(e.via?' · '+(e.town?'':'经')+e.via:'')+' · 约 '+minutes(vehicleTime(e));
          if(e.boarding?.metres>.5)desc+=' · 自动步行 '+meters(e.boarding.metres)+' 至站台';
          if(line.fare)desc+=' · 每人 '+line.fare+' 岛币';
       }else{
          desc=e.heading?'沿指引前往，按地形绕行':'沿步道前往';
          if(e.label&&!e.heading)desc=e.label;
          desc+=' · '+meters(e.metres)
       }
       const lat=e===leg()&&!marked;
       if(lat)marked=true;
       html+='<li'+(lat?' aria-current="step"':'')+'>'+badge+'<div><strong>'+text(title)+'</strong><small>'+
          text(desc)+'</small></div></li>'
    }
    html+='</ol><div class="lineNotes10">'+(plan.direct?'目的地附近没有更合适的换乘路线，可直接跟随方位指引。':
       '到站按 E 或轻点互动，换乘时跟随金色指引。时长不含候车。'+
       (services.some(e=>e.town)?'城际车程从发车算到抵达，自动进站路程计入步行。':'')+
       (fee?'船票在码头选班次时单独付款。':'')+
       (steps.some(e=>e.heading)?'站外方位段按直线估算。':''))+'</div>';
    return html
 }
 function open(id){
    if(state.full||state.ride||Trips.active||state.modal==='build9')return;
    const ongoing=current();
    if(!net.objective(id))id=ongoing?.plan.dest.id||'airportGate';
    const html=`<div class="routeBody10">
      <section class="routePick10">
       <label for="lineSearch10">想去哪里</label>
       <input id="lineSearch10" type="search" placeholder="地点、线路或车站名" maxlength="32" autocomplete="off">
       <div id="lineOptions10" aria-label="选择目的地"></div>
      </section>
      <section class="journeyDetail10">
       <div id="tripPlan10" aria-live="polite"></div>
       <div id="lineTools10"><button id="routeMap10">看路线图</button><button class="principal" id="routeStart10">开始路线</button></div>
      </section>
    </div>`;
    sheet('connections','公交与换乘',html);$('sheet').className='routeSheet10';
    const options=$('lineOptions10'),search=$('lineSearch10'),currentID=ongoing?.plan.dest.id;
    const choices=[...new Set([id,currentID,'airportGate','azureFlight','nightGate','canalJade','coastCampus10','crestTop',
       'starLens100','skipStone100','harborCay','islet1','ferrySouth10','airportRailCity','bushub3',...atlasOrder])].filter(k=>k&&net.objective(k));
    const pointer=i=>{
       for(const el of options.querySelectorAll('[data-line-to]'))el.setAttribute('aria-pressed',String(el.dataset.lineTo===i))
    };
    function select(k){
       const follow=currentID===k;
       const plan=follow?ongoing.plan:net.find(k);
       if(!plan)return;
       id=k;pointer(id);$('tripPlan10').innerHTML=itinerary(plan,follow?ongoing.index:0);
       $('tripPlan10').scrollTop=0;
       $('routeMap10').onclick=()=>viewRoute(plan);
       const go=$('routeStart10');
       go.textContent=follow?'继续指引':plan.direct?'开始指引':currentID?'更换路线':'开始路线';
       go.onclick=()=>follow?closeSheet():start(k)
    }
    function filter(){
       const term=search.value.trim().toLowerCase().replace(/\s/g,'');
       const normalize=s=>String(s).toLowerCase().replace(/\s/g,'');
       const list=document.createDocumentFragment(),stops=net.survey().stops;
       const ranked=[];
       for(const k of choices){
          const dest=net.objective(k),s=stops.get(k);
          const lineNames=s?s.edges.filter(e=>e.line).map(e=>e.line.code+' '+e.line.name).join(' '):'';
          const rank=normalize(dest.name).includes(term)?0:normalize(lineNames).includes(term)?1:
           normalize(k+' '+(bySpot(k)?.desc||'')).includes(term)?2:8;
          if(rank<8)ranked.push({rank,k,dest})
       }
       ranked.sort((a,b)=>a.rank-b.rank);
       for(const {k,dest} of ranked){
          const b=document.createElement('button'),title=document.createElement('span'),note=document.createElement('small');
          b.dataset.lineTo=k;title.textContent=dest.name;b.title=dest.name;
          note.textContent=k===currentID?'途中':meters(gap(P,dest));
          b.append(title,note);b.onclick=()=>select(k);list.append(b)
       }
       if(!ranked.length)list.append('没有找到这个地点。');
       $('routeStart10').disabled=$('routeMap10').disabled=!ranked.length;
       options.replaceChildren(list);options.scrollTop=0;pointer(id);
       if(term&&ranked.length)select(ranked[0].k)
    }
    search.oninput=filter;search.onkeydown=e=>{if(e.code==='Enter'){search.blur();e.preventDefault()}};
    if(ongoing){
       const b=document.createElement('button');b.id='routeCancel10';b.textContent='结束当前指引';
       b.onclick=()=>{cancel();closeSheet();toast('已结束路线')};
       $('lineTools10').prepend(b)
    }
    filter();select(id)
 }
 return {open,start,update,action,target,leaving,arrived,cancel,overlay,viewRoute,
    resetPreview(){
       const note=document.querySelector('#sheet.atlas .note[data-base]');
       if(note){note.textContent=note.dataset.base;delete note.dataset.base}
       preview=null
    },get active(){return current()},get next(){return leg()},get preview(){return preview}}
})();
partial9.connections=Connections10;
