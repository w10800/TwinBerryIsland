// 月牙湾逐层导览。Only an opaque, known floor identifier can cross from
// the offline catalogue. Camera coordinates and room keys never come from a URL.
const BayDirectory103=(()=>{
 'use strict';
 const groups=new Map(),chapters=new Map(),venues=new Map(),regionNames=[];
 for(const [key,area,id,name,floor,label,description,x,z,yaw,pitch,y,card] of bayFloors103){
    if(!groups.has(area)){groups.set(area,[]);regionNames.push(area)}
    if(!venues.has(id)){
       const v={id,area,name,pages:[]};venues.set(id,v);groups.get(area).push(v)
    }
    const v=venues.get(id),row={key,area,id,name,floor,label,description,x,z,yaw,pitch,y,card};
    v.pages.push(row);chapters.set(key,row)
 }
 const code=(r)=>r.card?Citizen.catalog.hotels[r.id]?.numbers?.[r.card-1]:'';
 const access=r=>{
    if(!r.card)return true;
    const h=Citizen.profile?.hotel;
    return h?.id===r.id&&+h.room===r.card&&h.until>Citizen.now()
 };
 function landing(r,seat=state.seat,other=state.peer){
    if(!r||!access(r)||!permitted9(r.x,r.y,r.z))return null;
    // Pick a second safe place off the same aisle. Never move to another
    // floor if a door or another guest is occupying the original position.
    const {x,y,z,yaw,pitch}=r;
    for(const k of seat?[1.32,-1.32,0]:[0]){
       const p=safeSite(x+k*cos(yaw),z+k*sin(yaw),y,false,k?.914:2.534,other);
       if(!p||abs(p.y-y)>.371)continue;
       if(r.card&&+Resort9.roomHere(p.x,p.y,p.z)?.n!==r.card)continue;
       return {...p,yaw,pitch}
    }
    return null
 }
 let active='sail10',current='';
 function visit(key){
    const r=chapters.get(key);
    if(!r||state.full)return false;
    current=r.key;active=r.id;
    if(!access(r)){
       if(!warpTo(r.id,{silent:true}))return false;
       toast(r.name+' · 到前台选择 '+code(r)+' 室，入住后才能进入。',4);
       return true
    }
    const p=landing(r);
    if(!p){
       const msg='同一层暂时没有合适的落点，请稍后再来。';
       if($('floorNote103'))$('floorNote103').textContent=msg;else toast(msg);
       return false
    }
    if(Trips.active)Trips.leave(true);
    return arriveAt103(r.id,p,r.name+'　'+r.floor+'F · '+r.label)
 }
 function openLink(key){
    if(NET||!chapters.has(key)||state.full)return false;
    return visit(key)
 }
 function browse(){
    let query='',building=venues.get(active)||venues.values().next().value;
    const html='<div class="bayVisits"><div class="bayFind"><input id="bayFind" type="search" placeholder="找建筑、楼层或活动" aria-label="查找建筑与活动" autocomplete="off"><button id="bayAll">全部</button><button id="bayBack">旅行手记</button></div>'+
      '<div class="baySections" id="baySections"></div><div class="bayPlan">'+
      '<div class="bayVenues" id="bayVenues"></div><section><h3 id="bayVenue"></h3><p id="floorNote103"></p>'+
      '<div class="bayStops" id="bayStops"></div></section></div></div>';
    Trips.menu('月牙湾 · 逐层导览',html,{bayBack:()=>Trips.show('wheel'),bayAll:()=>{query='';$('bayFind').value='';display()}});
    $('sheet').classList.add('bayIndex103');$('sheet').scrollTop=0;
    function button(group,title,fn,marked){
       const b=document.createElement('button');b.textContent=title;b.type='button';b.onclick=fn;
       b.setAttribute('aria-pressed',String(!!marked));group.appendChild(b);return b
    }
    function match(row){
       if(/^\d{3,4}$/.test(query))return !!row.card&&String(code(row))===query;
       return !query||[row.name,row.label,row.floor+'F',row.floor+'层',row.floor+'楼',row.description,code(row)].join(' ').toLowerCase().includes(query)
    }
    const areas=$('baySections'),list=$('bayVenues'),stops=$('bayStops');
    const choice=(b,active)=>{
       const {offsetLeft:l,offsetWidth:w}=b;
       if(active&&b.parentElement.scrollWidth>b.parentElement.clientWidth)
          b.parentElement.scrollLeft=l-(b.parentElement.clientWidth-w)/2
    };
    function display(){
       const orig=list.scrollTop;
       areas.replaceChildren();list.replaceChildren();stops.replaceChildren();
       let selection=groups.get(building.area);
       if(query){
          selection=[...venues.values()].filter(h=>h.pages.some(match));
          if(selection.length&&!selection.includes(building))building=selection[0]
       }
       for(const zone of regionNames){
          const marked=zone===building.area&&!query;
          const b=button(areas,zone,()=>{
             building=groups.get(zone)[0];$('bayFind').value=query='';list.scrollTop=0;display()
          },marked);
          b.dataset.region=zone
       }
       const chosen=areas.querySelector('[aria-pressed="true"]');if(chosen)choice(chosen,true);
       for(const h of selection){
          const b=button(list,h.name,()=>{building=h;display()},h===building);
          b.dataset.venue=h.id;
          const n=document.createElement('small');n.textContent=query?h.pages.filter(match).length:h.pages.length;b.appendChild(n)
       }
       list.scrollTop=orig;
       const item=list.querySelector('[aria-pressed="true"]');
       if(item){
          choice(item,true);
          if(list.clientHeight<list.scrollHeight){
             const top=item.offsetTop,bottom=top+item.offsetHeight;
             if(top<list.scrollTop)list.scrollTop=top;
             if(bottom>list.scrollTop+list.clientHeight)list.scrollTop=bottom-list.clientHeight
          }
       }
       const pages=selection.length?building.pages.filter(match):[];
       $('bayVenue').textContent=pages.length?building.name+' · '+pages.length+(query?' 处匹配':' 层'):'没有找到这个地点';
       $('floorNote103').textContent=!pages.length?'试试「陶舍」「501」或「露台」。':building.pages.some(r=>r.card)?
         '没有对应房卡时，先到大堂办理入住。':'选择楼层前往，抵达后可以继续步行。';
       for(const r of pages){
          const b=button(stops,'',()=>visit(r.key),current===r.key),text=document.createElement('span');
          const fl=document.createElement('em'),desc=document.createElement('small'),to=document.createElement('i');
          fl.textContent=r.floor+'F';text.textContent=r.label;desc.textContent=r.description;
          text.appendChild(desc);to.textContent=access(r)?'前往  ↗':'去前台';
          b.dataset.bayFloor=r.key;b.append(fl,text,to)
       }
       stops.scrollTop=0
    }
    $('bayFind').oninput=e=>{query=e.target.value.trim().toLowerCase();display()};
    display();
    const selected=stops.querySelector('[aria-pressed="true"]');
    if(selected)stops.scrollTop=Math.max(0,selected.offsetTop-41)
 }
 return {browse,visit,landing,openLink,chapters,venues,groups}
})();
