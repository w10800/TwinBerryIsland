// Footway arrivals used by the offline road album. This is a closed list
// of public ground-level views. No coordinates, route parameters, powers
// or camera script are accepted from a document or URL.
const RoadViews103=(()=>{
 'use strict';
 const views=new Map();
 function add(key,title,x,z,ref,tx,tz,pitch=-.096){
    views.set(key,{key,title,x,z,ref,tx,tz,pitch})
 }
 for(const entry of [
    ["banyan","榕荫里 · 双帆环岛",851.512,-607.62,1.72,838,-614],
    ["tinglan","汀兰大道 · 鹭湾弧桥",1199.65,-55.8,1.71,1218,-57.9],
    ["banyanNorth","榕荫里北口",663.74,-775.79,1.68,659.82,-782],
    ["hood42NW","榕荫里西北角",502.6,-754.16,1.68,500.65,-765.12],
    ["hood42NEEye","榕荫里东北角",834.48,-756.6,1.68,836.27,-765.55],
    ["endflowerLoop","花房南街",903,-62.59,1.73,923,-69],
    ["endquayReturn","南湾艇埠",928.95,-73.83,1.73,937,-73.55],
    ["endmarketPath","榕荫里东巷北端",908.32,-421.52,1.74,893,-424.88],
    ["endmoonTide","汀兰大道北端",1191.96,-394.88,1.73,1198,-406.7],
    ["oldJ0","双莓大街与海风大道",6.884,-383.3,1.72,0,-390],
    ["oldJ5","海镜路与蓝莓环路",455.47,-493.3,1.72,462,-500],
    ["oldJ1","岚湾桥西",-191.55,-400.21,1.734,-185,-390],
    ["oldH0","海风客运港",-6.54,-512.64,1.73,0,-524.3],
    ["oldH1","迎宾湾步桥",7.226,-238.406,1.82,0,-228.66],
    ["oldH2","岚谷山门",-218.21,-531.52,1.73,-228,-525],
    ["oldH4","风车果丘",386.59,-1119.82,1.73,380,-1132.2],
    ["oldH10","榕岸电车西湾",479.1,-451.947,1.68,485.48,-442.26],
    ["oldH11","汐光集西门",858.9,-493.45,1.68,869.13,-500],
    ["jadeWest","云栈路与玉西路",5564.62,-2889.7,113.75,5584,-2896],
    ["rnwest","岚谷山门东侧",-199.46,-518.8,1.74,-185,-525.16],
    ["rnair","机场迎宾大道",2848.09,181.33,1.74,2840,199.04],
    ["airCircle","云贝机场站前环岛",2848.39,118.338,1.78,2840,102.8],
    ["airMerge","机场一号停车场北口",2568.89,56.2,1.78,2576.67,64.37],
    ["air42Taxi","出租车待命区",2726.45,108.99,1.77,2739,104.46],
    ["air42P1","机场一号停车场",2548.35,97.927,1.77,2540,93.39],
    ["air42P2Eye","机场二号停车场",3020.21,87.01,1.77,3025.21,95.91],
    ["laneoverpass","晴川东岸桥头",1930.74,-1183.3,1.75,1935.97,-1191.35],
    ["lanegarden","晴川东岸园路",1734.2,-1023.48,1.735,1731.38,-1029.25],
    ["lanebaydrop","蓝港会展城林边",2631,-1173.21,1.74,2624.5,-1177.25],
    ["laneavenuedrop","蓝港会展城大道",2945.92,-816.36,1.76,2968,-793.22],
    ["lanenewbend","云帆科创港外街",4364.66,-1866.34,21.73,4370,-1872],
    ["lanemini","云帆科创港街口",4363.4,-1495.57,21.73,4370,-1502],
    ["lanecut","流晶温泉镇支路",5516.58,-2803.095,113.73,5510.9,-2808.9],
    ["lanelake","星环湖畔",3439.76,-2155.69,46.74,3440.12,-2160.79],
    ["laneavenuetrail","蓝谷花市大道",1717.24,-3841.89,128.75,1740.2,-3864],
    ["lanebaytrail","镜湖镇园路口",-5823.705,-3466.69,97.78,-5835.06,-3472],
    ["sailTurn","归帆街北端",-3811.95,706.11,25.74,-3818.75,704.4]
 ])add(...entry);
 // Use the street model as the source of the city centre and elevation.
 const names={"step":"晴川东岸","bay":"蓝港会展城","aero":"云帆科创港","work":"空港工场","river":"百川商务区","east":"碧海湾","south":"南屿大学城","pier":"春潮港","arts":"澄湾设计区","reef":"白沙湾","grove":"青藤园","lake":"星环湖畔","jade":"流晶温泉镇","head":"远岬灯港","north":"风谷牧场","fruit":"蓝谷花市","woods":"红杉谷","riverbend":"月溪里","falls":"山海剧场街","garden":"丹霞南园","resort":"朱鹭湾","sail":"珊瑚航海城","quiet":"云杉研修镇","hearth":"镜湖镇","seaside":"赤礁港","forest":"羊齿谷","red":"栖光艺村","lodge":"赤岭山庄"};
 const corner={"bay":[-22.15,21.92],"work":[-22.15,21.92],"east":[-22.15,21.92],"pier":[-22.15,21.92],"reef":[-22.15,21.92],"jade":[-22.15,21.92],"north":[-22.15,21.92],"woods":[-22.15,21.92],"falls":[-22.15,21.92],"resort":[-22.15,21.92],"seaside":[-22.15,21.92],"red":[-22.15,21.92]};
 for(const q of Boulevard10.centres40){
    const [u,v]=corner[q.key]||[22.15,21.92];
    add('metro'+q.key,names[q.key]+' · '+(q.radius?'中心环岛':'归帆步行街'),q.x+u,q.z+v,q.y+.091,q.x,q.z,q.radius?.018:-.055)
 }
 // Three corners sit on rising, banked access roads. Sample the
 // same outer walkway section as the actual bridge, not the sand below.
 for(const [id,title,route,index,side,aim] of [
     ['rnwestFromSea','西峡景观线 · 南口','west',12,-1,1],
     ['rnreef','蓝礁湾 · 海门路','reef',15,1,1],
     ['rnreefpier','海门路 · 回车场','reef',5,-1,24]
 ]){
    const road=CoastLink100.routes.find(r=>r.key===route);
    const p=road.rows.at(-1-index),q=road.rows.at(-1-aim);
    const w=side*road.profile(road.toEnd(p.d)).walk;
    add(id,title,p.x+w*p.u,p.z+w*p.v,p.h+.08,q.x,q.z,Math.atan2(q.h-p.h-1.27,hypot(q.x-p.x,q.z-p.z)))
 }
 // M1 replaces ground with a deck high above the slope. Resolve the
 // correct walkway by chainage so the landings stay on the upper level.
 const pass=PassRoad10.alignment;
 for(let i of [0,1]){
    const eye=pass.at(i?pass.length-12.98:12.98,i?7.41:-7.41);
    const q=CoastLink100.routes.find(r=>r.key==='west').rows[(i?pass.east:pass.west).i];
    add(i?'passEast':'passWest',i?'北岭公路 · 东口':'北岭公路 · 西口',eye.x,eye.z,eye.y+.092,q.x,q.z,-.073)
 }
 // A point in the in-game journal can be shared. The external address
 // stays single-player. Neither accepts coordinates from a URL.
 function landing(key,seat=state.seat,peer=state.peer){
    const row=views.get(key);
    if(!row||state.full)return null;
    const {x,z,ref,tx,tz,pitch}=row,yaw=Math.atan2(tx-x,z-tz);
    const offsets=seat?[1.35,-1.35,0]:[0,1.35,-1.35];
    for(const f of offsets){
       const p=safeSite(x+f*cos(yaw),z+f*sin(yaw),ref,false,f?.887:1.382,peer);
       if(!p||abs(p.y-ref)>.452||!cameraClear(p.x,p.y+1.607,p.z,.095))continue;
       p.yaw=Math.atan2(tx-p.x,p.z-tz);p.pitch=pitch;
       return p
    }
    return null
 }
 function site(key){
    return NET?null:landing(key,0,null)
 }
 function open(key){
    const p=site(key);
    return !!p&&arriveAt103(key,p,views.get(key).title)
 }
 const sections=['海湾与街巷','老城街口','桥头与空港','街坊支路','城区中心'];
 const tabs=[0,0,1,2,3,4];
 let focus='banyan';
 function visit(key){
    const p=landing(key),r=views.get(key);
    if(!p||!r)return false;
    if(Trips.active)Trips.leave(true);
    focus=key;
    return arriveAt103('road-'+key,p,r.title)
 }
 function browse(){
    const records=[...views.values()].map(r=>{
       const [i,tag,picture]=roadCards103[r.key];
       return {...r,area:tabs[i],tag,picture}
    });
    let current=records.find(s=>s.key===focus)?.area??0;
    Trips.menu('道路漫游','<div class="bayVisits roadIndex103">'+
       '<div class="bayFind"><input id="roadSearch103" type="search" aria-label="搜索道路或雕塑" placeholder="找街道、城镇或雕塑" autocomplete="off" maxlength="36">'+
       '<button id="roadReset103">全部</button><button id="roadBack103">回手记</button></div>'+
       '<nav class="baySections" id="roadAreas103" aria-label="按区域选路"></nav>'+
       '<p class="roadCount103" id="roadNote103" role="status"></p>'+
       '<div id="roadStops103" class="roadStops103"></div></div>',
       {roadBack103:()=>Trips.show('wheel'),roadReset103:()=>{input.value='';current=-1;render()}});
    $('sheet').classList.add('bayIndex103');$('sheet').scrollTop=0;
    const input=$('roadSearch103'),list=$('roadStops103'),nav=$('roadAreas103'),note=$('roadNote103');
    sections.forEach((label,i)=>{
       const a=document.createElement('button');
       a.textContent=label;a.type='button';
       a.onclick=()=>{current=i;input.value='';render()};
       nav.append(a)
    });
    function render(){
       const q=input.value.trim().toLowerCase();
       const visible=records.filter(r=>q?(r.title+' '+r.tag+' '+sections[r.area]).toLowerCase().includes(q):current<0||current===r.area);
       for(const [i,b]of Array.from(nav.children).entries()){
          const selected=!q&&current===i;
          b.setAttribute('aria-pressed',String(selected));
          if(selected&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=b.offsetLeft-(nav.clientWidth-b.offsetWidth)*.5
       }
       list.replaceChildren();
       note.textContent=visible.length?visible.length+' 处　·　选一张照片，去路边走走。':'没有找到。试试「双帆」「鹭湾」或「晴川」。';
       for(const r of visible){
          const b=document.createElement('button'),photo=document.createElement('img');
          const title=document.createElement('b'),caption=document.createElement('small');
          b.type='button';b.dataset.road=r.key;
          photo.alt='';photo.draggable=false;photo.width=344;photo.height=176;
          photo.loading='lazy';photo.src='data:image/webp;base64,'+r.picture;
          title.textContent=r.title;caption.textContent=r.tag;
          b.append(photo,title,caption);
          b.onclick=()=>{if(!visit(r.key))note.textContent='路边暂时没有合适的落点，请稍后再试。'};
          list.append(b)
       }
       list.scrollTop=0
    }
    input.oninput=render;
    input.onkeydown=e=>{if(e.key==='Enter'){input.blur();e.preventDefault()}};
    render()
 }
 return {views,site,open,landing,visit,browse}
})();
