// 城市导览 · 街道与楼层共用实际入口。地图只读取当前比例尺能看见的设施。
const CityWalk104=(()=>{
 'use strict';
 const kinds={bus:'公交站',bridge:'过街天桥',underpass:'地下通道',crossing:'人行横道'};
 const keys={bus:'乘车 站台 巴士 候车 城际公交',bridge:'天桥 行人 连桥 桥梯',underpass:'地道 地下展廊 地下通道 地下过街 隧道 电梯',crossing:'过街 斑马线 人行道 路口'};
 const routes=[],index=new Map();
 let liveLabel=null;
 function watch(el,item){
    if(!el||!item?.way)return;
    liveLabel={el,item};refresh()
 }
 function refresh(){
    if(!liveLabel)return;
    const {el,item}=liveLabel;
    if(!el.isConnected){liveLabel=null;return}
    const text=status(item),value=text?'　·　'+text:'';
    if(el.textContent!==value)el.textContent=value
 }
 const sanitise=t=>String(t??'').replace(/[／\s，。·•.、—-]/g,'').toLowerCase();
 function fold(t){
    const num=t=>'一二三四五六七八九'.indexOf(t)+1;
    return sanitise(t).replace(/[一二三四五六七八九]?十[一二三四五六七八九]?(?=楼|层)|[一二三四五六七八九](?=楼|层)/g,c=>{
       const [a,b]=c.split('十');
       return b===undefined?num(a):(a?num(a):1)*10+(b?num(b):0)
    })
       .replace(/(\d+)(?:楼|层)/g,'$1f')
 }
 function parts(q){
    return q.trim().replace(/(\d)\s*号\s*亭/g,'$1号亭').replace(/([a-z])\s*馆/gi,'$1馆').replace(/(\d)\s+f\b/gi,'$1f')
       .split(/\s+/).flatMap(s=>fold(s).split(/([a-z]馆|\d+f(?![a-z])|\d+号亭|中庭岛亭|内街|外环|内环)/g)).filter(Boolean)
 }
 // A street hit is not a second bus stop, a second activity or an extra
 // address in the book. It carries its own curb, not the station centre.
 function street(){
    const net=partial9.streetOrder104;
    if(!net||routes.length)return routes;
    const passages=new Map(GalleriaPassage10.sites.map(t=>[t.m.id,t.m]));
    for(const p of net.points){
       const type=kinds[p.kind],code=p.code||'',text=p.detail||'',id='way104-'+p.id;
       const mall=p.kind==='underpass'?passages.get(p.stationId):null;
       const region=mall?mall.title+' · B1':p.kind==='bus'?code+' · 公交站':type;
       const name=mall?mall.title+' · '+p.name:p.name;
       const tag=p.kind!=='crossing'?'':text.includes('有信号')?' 红绿灯 信号灯 行人灯':' 无灯 让行';
       const item={id,g:11,name,region,description:text,tags:keys[p.kind]+tag,levels:[],way:p,
          addr:{x:p.x,y:p.y,z:p.z,yaw:p.yaw??0,pitch:-.105}};
       item.flat=fold([name,mall?.q.name,type,region,text,item.tags,code,'路政'].join(' '));
       if(mall)item.mallID=mall.id;
       routes.push(item);index.set(id,item)
    }
    // A descending escalator isn't an entrance. Link its actual
    // landing to the nearest step-free street crossing on that bank.
    const crossings=routes.filter(r=>r.way.kind==='crossing');
    for(const b of Footbridge10.bridges)for(const [i,u] of b.access104.entries()){
       if(!u.level)continue;
       const item=index.get('way104-'+b.id+'/'+i);
       const next=crossings.find(r=>hypot(r.addr.x-u.level.x,r.addr.z-u.level.z)<2.45&&abs(r.addr.y-u.level.y)<.16);
       if(item){
          item.alternative=next?.id;item.outOnly=!!u.exit;
          if(u.exit)item.name+=' · 下行出口'
       }
    }
    return routes
 }
 function get(id){if(id?.startsWith('way104-')){street();return index.get(id)}}
 function status(item){
    const p=item?.way;if(!p)return '';
    const live=partial9.streetOrder104.status(p.id);
    return live&&live!==p.detail?live:''
 }
 function sub(r){
    const p=r.way;
    return p.kind==='crossing'?(p.detail||kinds[p.kind]):[p.code,p.detail].filter(Boolean).join(' · ')
 }
 function shopsFor(v){
    return v.booths.map(p=>({...p,no:p.number})).concat(v.shops)
 }
 function squares(add,level){
    const existing=new Map(Galleria10.malls.map(m=>[m.id,m]));
    for(const m of GalleriaArcade104.inventory()){
       const ref=existing.get(m.id);
       let inner=0,booths=0;
       const floors=m.levels.map(v=>{
          const o=ref.wings[v.wingIndex],label=v.wing+'馆 '+v.floor+'F';
          const outlets=shopsFor(v),row=level(v.floor,label+' · '+o.programme[v.k][2],v);
          const west=outlets.filter(a=>a.zone.includes('内街')).length,stands=outlets.length-v.shops.length;
          inner+=west;booths+=stands;
          row.line=label;row.wing=v.wing;row.wingIndex=v.wingIndex;
          row.owned=outlets.map(a=>{
             const unit=a.no?a.no+'号亭':'';
             const alternate=a.zone.includes('内街')?'内环':a.zone==='外环'?'外街 沿边店铺':'岛亭';
             const goods=a.goods.map(k=>civicSpec.items[k]?.name).filter(Boolean);
             const reading=a.reading?'阅读角 书店 读书 看书 翻阅小书 两岛小旅行 小鲸的回信 风谷的第七束麦':'';
             return {id:a.id,name:a.name,zone:a.zone,type:a.type,no:a.no,reader:!!a.reading,goods,point:{x:a.x,y:a.y,z:a.z,yaw:a.yaw,pitch:a.pitch},
                query:fold([a.name+unit,a.zone+unit,a.type,alternate,reading,...goods].join(' '))}
          });
          const free=o.suites1042.filter(t=>t.k===v.k);
          for(const t of free){
             row.owned.push({id:t.id,name:t.name,zone:'免费空间',type:t.action,free:true,goods:[],
                point:{x:t.door.x,y:t.door.y,z:t.door.z,yaw:-t.p.angle,pitch:-.066},
                query:fold([t.name,t.type,t.action,'免费空间',t.kind===0?'阅读 看书 读书':''].join(' '))})
          }
          row.info=[west?'内街 '+west+' 家':'',v.shops.length-west?'外环 '+(v.shops.length-west)+' 家':'',
                   stands?'中庭 '+stands+' 亭':'',free.length?'免费空间 '+free.length+' 间':(!outlets.length?'换乘厅':''),v.floor===3&&ref.links.some(b=>b.fromWing===o||b.toWing===o)?'接连桥':''].filter(Boolean).join(' · ');
          row.words=fold(row.title);
          row.summary=fold(row.info);
          row.flat=row.words+' '+row.summary+' '+row.owned.map(a=>a.query).join(' ');
          return row
       });
       const words='商场 购物中心 商店 逛街 买东西';
       add({...m,description:ref.wings.length+' 座馆 · '+m.shops.length+' 家店'+(inner?'，其中内街 '+inner+' 家':'')+(booths?'，另有 '+booths+' 座中庭岛亭。':'。')+'选择馆层看平面图，点店名或免费空间可到门口。'},
          9,floors,words,{mall:ref,terms:fold(m.name+' '+m.region+' '+words),flatIndex:floors.map(f=>f.flat).join(' ')})
    }
 }
 function unitQuery(r,words){
    const terms=r.terms||'';
    const q=words.flatMap(t=>{
       if(terms.includes(t))return [];
       const v=t.replace(fold(r.name),'').replace(fold(r.region),'');
       return v?[v]:[]
    });
    return q
 }
 function mallHits(r,words){
    const q=unitQuery(r,words);
    const out=[];
    for(const [i,v] of r.levels.entries()){
       const name=v.wing.toLowerCase()+'馆',level=v.n+'f';
       if(q.some(t=>/^\d+f$/.test(t)?level!==t:/^[a-z]馆$/.test(t)?name!==t:false))continue;
       const needles=q.filter(t=>!/^\d+f$|^[a-z]馆$/.test(t)&&
            (/内街|外环|内环|外街|中庭|岛亭|号亭|沿边/.test(t)||(!v.words.includes(t)&&!v.summary.includes(t))));
       const units=needles.length?v.owned.filter(a=>needles.every(t=>a.query.includes(t))):v.owned;
       if(needles.length&&!units.length)continue;
       out.push({v,i,units,filtered:!!needles.length})
    }
    return out
 }
 function arrival(r,v,unit=null){
    const addr=unit?.point||v.point;
    return {id:'retail104-'+r.id+'-'+(unit?.id||v.wing+v.n),g:9,name:[r.name,v.line,unit?.name,unit?.no&&unit.no+'号亭'].filter(Boolean).join(' · '),
       region:r.region,description:unit?unit.zone+' · '+unit.type:v.title+'　'+v.info,addr,levels:[],parent:r.id,retail:true,door:!!unit,booth:!!unit?.no}
 }
 // The exact centre of a shop may already be occupied by the partner.
 // Don't search a ring around them first, then offset a second time.
 function doorSite(aim,booth=false){
    const {x,y,z,yaw}=aim,other=state.peer;
    const near=other&&abs(other.y-y)<1.94&&hypot(other.x-x,other.z-z)<1.22;
    const side=state.seat?1:-1;
    const options=near?[.675*side,-.675*side,1.365*side,-1.365*side,0]:
       state.joined?[.675*side,1.365*side,0,-.675*side,-1.365*side]:
       state.seat?[1.365,-1.365]:[0];
    // A narrow entrance may have room for two side by side but not
    // 1.365 m on either side of someone still standing on the centre mark.
    // Only if the usual places fail, try a staggered pair inside the portal.
    const offsets=options.map(v=>[v,0]);
    if(!booth&&(near||state.seat||state.joined)){
       for(const v of [.701*side,-.701*side,0])offsets.push([v,v?1.109:1.34])
    }
    for(const [v,advance] of offsets){
       const u=x+v*cos(yaw)+advance*sin(yaw),w=z+v*sin(yaw)-advance*cos(yaw);
       const site=safeSite(u,w,y,false,0,other);
       if(!site||abs(site.y-y)>.12)continue;
       // Check both sides of the threshold with the ordinary walking radius.
       let open=true;
       for(let i=1;i<=(booth?1:10);i++){
          const step=i*.273,sx=u+sin(yaw)*step,sz=w-cos(yaw)*step;
          if(abs(surfaceAt(sx,sz,y)-y)>.15||solidAtFoot(sx,sz,y,.266,bodyHeight,false)){open=false;break}
       }
       if(open)return {...aim,...site}
    }
    return cityLanding104(aim,1.71,.36)
 }
 function local(x,y,z){
    const text=Hospital104.location(x,y,z);
    if(text)return text;
    for(const b of School104.all){
       if(abs(x-b.site.x)>45||abs(z-b.site.z)>45)continue;
       const [u,v]=b.local(x,z),second=b.site.variant;
       if(!((abs(u)<(second?30:32)&&v>=-25&&v<=(second?-12:-3))||
             (second&&abs(u)>17&&abs(u)<26&&v>=-12&&v<=12)))continue;
       const f=b.floors.find(f=>y>=f.y-.18&&y<f.y+4.02);
       if(!f)continue;
       const room=f.rooms.find(r=>{
          const p=u-r.x,q=v-r.z;
          return abs(p*cos(r.a)-q*sin(r.a))<r.w/2&&abs(q*cos(r.a)+p*sin(r.a))<r.d/2
       });
       return b.name+' · '+f.no+'F'+(room?' '+room.name:'')
    }
    for(const b of BankHalls104.sites){
       const dx=x-b.x,dz=z-b.z;
       if(abs(dx)>29||abs(dz)>29)continue;
       const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;
       if(abs(u)>b.plan.width/2||abs(v)>b.plan.depth/2)continue;
       const i=b.floors.findIndex(p=>y>=p.y-.125&&y<p.y+4.658);if(i<0)continue;
       const room=b.floors[i].rooms.find(a=>abs(a.x-u)<a.w/2&&abs(a.z-v)<a.d/2);
       return b.title+' · '+(i+1)+'F '+(room?.title||b.floors[i].title)
    }
    const a=Homes104.locate({x,y,z});
    if(a)return a.building.title+' · '+(a.unit?a.unit.number+(a.loft?' 阁楼':' 室'):a.level.floor+'F');
    for(const t of TwinOffices104.towers){
       const base=t.levels[0];if(!base||abs(base.x-x)>base.t.rx||abs(base.z-z)>base.t.rz)continue;
       const f=t.levels.find(n=>y>=n.y-.152&&y<n.y+n.height+.08);
       if(f)return t.name+' · '+f.floor+'F'
    }
    if(x>450&&x<901&&z<-202&&z>-792){
       for(const h of Quarters9.homes){
          if(abs(x-h.x)>76||abs(z-h.z)>76)continue;
          const i=h.enclosures.findIndex(e=>{
             if(y<e.y-.19||y>e.y+e.h-.11)return false;
             const dx=x-e.x,dz=z-e.z;
             return abs(dx*cos(e.a)-dz*sin(e.a))<e.w/2&&abs(dx*sin(e.a)+dz*cos(e.a))<e.d/2
          });
          if(i!==-1)return h.district+' · '+h.name+' '+h.floors[i].number+'F'
       }
    }
    if(abs(x-842)<14.3&&abs(z+840)<14.8&&y>=1.62&&y<54.5){
       const n=clamp(y<8.11?1:2+Math.floor((y-8.11)/4.12),1,12);
       return '汐花艺廊 · '+n+'F'
    }
    const u=abs(x-2700);
    if(y>=1.508&&y<15.81&&((u<99&&z>=-58&&z<5)||(u<22&&z>=-75&&z<-58)||(u<84&&z>=-115&&z<-75))){
       let nearest=null,d=8.45;
       for(const p of AirConcourse104.points){
          if(abs(p.y-y)>2.45)continue;
          const r=hypot(p.x-x,p.z-z);
          if(r<d){nearest=p.name;d=r}
       }
       const place=nearest||(z< -75?'候机廊':z< -58?'中转连廊':y>=9.2?'出发厅':'到达厅');
       return '双莓机场 '+(y>=9.2?2:1)+'F · '+place
    }
    return ''
 }
 return {street,get,watch,refresh,status,sub,local,kinds,fold,parts,squares,arrival,unitQuery,mallHits,doorSite}
})();
