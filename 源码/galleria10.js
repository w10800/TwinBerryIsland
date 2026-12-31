// The island map, the illustrated mall directory and the physical doors
// all read their coordinates from the same plan. Never derive a location
// from a label, a search result index or the number of visible buildings.
const Galleria10=(()=>{
 'use strict';
 const {prepare,belt,letter,head,pitch,forPlayer,hexColour,event}=GalleriaDesign10;
 const malls=Boroughs10.towns.map(q=>q.mall);
 const kinds={luxury:'珠宝香氛',fashion:'时装',food:'餐厅',cafe:'茶与咖啡',play:'娱乐',culture:'艺术书店',tech:'数码',home:'家居'};
 const retailColour={luxury:'#b39253',fashion:'#c49391',food:'#c17243',cafe:'#c17243',play:'#9379aa',culture:'#477b91',tech:'#477b91',home:'#688e72'};
 const plot=(o,k)=>k?(o.leaf?o.frames[k-1].path:o.platePath):null;
 function storeShape(f){
    const p=f.ctx,d=p.D,w=p.W*.5;
    return [[-w,0],[w,0],[w,-d],[-w,-d]].map(([u,v])=>[p.x+p.c*u+p.s*v,p.z-p.s*u+p.c*v])
 }
 function suiteShape(t){
    const {W,D,p}=t;
    return [[-W,D],[W,D],[W,-D],[-W,-D]].map(([u,v])=>[p.x+p.c*u+p.s*v,p.z-p.s*u+p.c*v])
 }
 function levelAt(o,x,y,z){
    if(y<o.G-.42||y>=o.ys[1]+o.H)return -1;
    const k=y<o.G+head-1.7?0:1+Math.floor((y-o.G-head+1.7)/pitch);
    if(!k)return o.units.some(c=>!c.garden&&abs(x-c.x)<=c.rx&&abs(z-c.z)<=c.rz)?k:-1;
    if(k>o.levels||abs(x-o.x)>o.rx||abs(z-o.z)>o.rz)return -1;
    return (o.leaf?o.frames[k-1].has(x-o.x,z-o.z):o.inside(x-o.x,z-o.z))?k:-1
 }
 // This layer is painted on top of the cached outdoor map. Changing floors
 // never invalidates or leaves stale indoor details in the landscape tile.
 function radar(ctx,px,pz,zoom){
    if(state.travel==='wing'||state.boat)return;
    const q=Boroughs10.districtAt(P.x,P.z),m=q?.mall;if(!m)return;
    const underground=m.passage&&GalleriaPassage10.contains(m.passage,P.x,P.y,P.z);
    const link=m.links.find(b=>abs(P.x-b.x)<b.rx&&abs(P.z-b.z)<b.rz&&abs(P.y-b.y)<3.74);
    let k=link?2:-1;
    const o=m.wings.find(o=>{const h=levelAt(o,P.x,P.y,P.z);if(h<0)return false;k=h;return true});
    if(!underground&&!link&&!o)return;
    ctx.save();
    const path=(points,c,edge='#31535c',w=1.36)=>{
       ctx.beginPath();for(const [u,v] of points)ctx.lineTo(px(u),pz(v));ctx.closePath();ctx.fillStyle=c;ctx.fill();
       ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke()
    };
    const area=(x,z,u,v,c)=>path([[x-u,z-v],[x+u,z-v],[x+u,z+v],[x-u,z+v]],c);
    const mark=(x,z,c,t)=>{
       const a=px(x),b=pz(z);
       if(a<2||b<2||a>378||b>378)return;
       ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(a-12,b-12,24,24,5);ctx.fill();
       ctx.font='bold 20px sans-serif';ctx.fillStyle='#fff';ctx.fillText(t,a,b+1)
    };
    if(underground){
       const b=m.passage;ctx.fillStyle='#2c4148';ctx.fillRect(0,0,380,380);
       area(b.x,b.z,5.12,b.L,'#f4d8aa');
       for(const c of b.stops)mark(c.x,c.z,'#25695b','↕')
    }else{
       if(k===2)for(const b of m.links)area(b.x,b.z,b.rx,b.rz,'#fff0c8');
       for(const a of m.wings){
          if(a.levels<k||abs(a.x-P.x)>a.rx+90||abs(a.z-P.z)>a.rz+90)continue;
          if(k){
             path(plot(a,k).map(([x,z])=>[x+a.x,z+a.z]),'#f2e9d9');
             for(const h of a.holes)path(h.path.map(([x,z])=>[x+a.x,z+a.z]),k===1?'#a2c8bd':'#91aaa7','#477e79')
          }else for(const u of a.units)area(u.x,u.z,u.rx,u.rz,u.garden?'#a8c59e':'#f6ead4');
          for(const f of a.shops){
             if(f.k!==k||abs(f.x-P.x)>97||abs(f.z-P.z)>97)continue;
             path(storeShape(f),retailColour[f.ctx.kind],f.ctx.inner104?'#6e492c':'#fff4da',f.ctx.inner104?2:1.6)
          }
          for(const room of a.suites1042)if(room.k===k)path(suiteShape(room),'#5c9c8a','#174e44',1.2);
          for(const b of GalleriaArcade104.stalls(a,k))mark(a.x+b.u,a.z+b.v,'#a14124',''+b.number);
          for(const c of a.cores){
             const p=c.calls[k],e=c.belts[0];
             area(e.x,e.z,abs(e.s)>.5?7.8:2.36,abs(e.s)>.5?2.36:7.8,'#f0bd69');
             mark(c.shaft.x,c.shaft.z,'#245b57','↕')
          }
          if(k&&a.flight){
             const p=a.flight;
             area(p.base.x,p.base.z,p.angle?7.8:2.36,p.angle?2.36:7.8,'#f0bd69')
          }
       }
    }
    ctx.restore()
 }
 function map(q,rect,path){
    const m=q.mall;if(!m)return;
    for(const b of m.links)path(b.h?[[b.p,b.z],[b.end,b.z]]:[[b.x,b.p],[b.x,b.end]],b.w,'#8d522a');
    for(const o of m.wings){
       rect(o.x,o.z,o.W,o.D,'#814f3c');rect(o.x,o.z,o.W-4,o.D-4,o.index?'#d8a568':'#efbc76');
       for(const h of o.holes)rect(o.x+h.x,o.z+h.z,h.rx*2,h.rz*2,'#96c9c8')
    }
 }
 function location(q,x,y,z){
    const m=q.mall;
    if(m?.passage&&GalleriaPassage10.contains(m.passage,x,y,z))return m.title+' · B1 '+m.passage.name;
    if(!m||y<m.G-.5)return '';
    for(const b of m.links)if(abs(y-b.y)<4.7&&abs(x-b.x)<b.rx&&abs(z-b.z)<b.rz)
      return m.title+' · '+letter(b.fromWing.index)+'—'+letter(b.toWing.index)+' 空中连廊';
    for(const o of m.wings){
       if(abs(x-o.x)>o.rx||abs(z-o.z)>o.rz||y>m.G+head+o.H+1)continue;
       const k=y>=o.ys[1]+o.H?o.levels+1:levelAt(o,x,y,z);
       if(k<0)continue;
       return m.title+' · '+letter(o.index)+'馆 '+(k>o.levels?'屋顶':(k+1)+'F')
    }
    return ''
 }
 function visit(p,yaw,name,pitch=-.05){
    const previous=customSpot;
    customSpot={id:'pin',name,x:p.x,z:p.z,level:p.y,yaw,r:2.37,desc:name};
    const arrived=warpTo('pin',{silent:true});
    customSpot=previous;
    if(!arrived){toast('这里暂时有人，稍后再试。');return false}
    P.pitch=pitch;toast(name,2.42);
    return true
 }
 function door(f){
    if((state.joined||state.peer||state.seat)&&typeof CityWalk104!=='undefined'){
       const aim={...f.ctx.at(0,0,1.46),yaw:-f.ctx.angle,pitch:-.05};
       const site=CityWalk104.doorSite(aim);
       if(!site){toast('店门前暂时有人，稍等一会儿。');return false}
       if(Trips.active)Trips.leave(true);
       return arriveAt103('pin',{...aim,...site},letter(f.o.index)+'馆 '+(f.k+1)+'F　·　'+f.shop.name)
    }
    return visit(f.ctx.at(0,0,1.46),-f.ctx.angle,letter(f.o.index)+'馆 '+(f.k+1)+'F　·　'+f.shop.name)
 }
 function court(o,k){
    if(k&&o.holes.length){
       const h=o.holes[0],x=o.x+h.x,z=o.z+h.z;
       const start=o.flight?.h===h?(o.flight.angle?(o.flight.base.z>z?PI:0):(o.flight.base.x>x?-PI/2:PI/2)):0;
       for(let d of [o.leaf&&!o.index?.531:0,.28,-.28,1,-1,1.57,-1.57,PI]){
          const a=start+d,r=k===1?1.10:1.112;
          const p={x:x+sin(a)*h.rx*r,y:o.ys[k],z:z+cos(a)*h.rz*r};
          // Pick the same architectural viewpoint on both clients. warpSite
          // then reserves the second shoulder and avoids moving visitors.
          if(abs(supportAt(p.x,p.z,p.y)-p.y)>.08||solidAtFoot(p.x,p.z,p.y,.491,1.914,false))continue;
          return visit(p,Math.atan2(x-p.x,p.z-z),letter(o.index)+'馆 '+(k+1)+'F　·　'+o.style.name,k===1?Math.atan2(o.H*.439,h.rz*r):.067)
       }
    }
    const p=o.cores[0].calls[k];
    return visit(p,-o.cores[0].p.angle,letter(o.index)+'馆 '+(k+1)+'F　·　候梯厅')
 }
 function nearWing(m){
    return m.wings.find(o=>abs(P.x-o.x)<=o.rx&&abs(P.z-o.z)<=o.rz)
 }
 function bridge(m,o,b){
    const sign=b.fromWing===o?1:-1;
    const p={x:b.x,y:b.y,z:b.z};
    return visit(p,b.h?sign*PI/2:sign===1?PI:0,letter(b.fromWing.index)+'—'+letter(b.toWing.index)+' 过街天桥')
 }
 // Deep links from the offline photo tour can only name an existing
 // public mall and a real floor, store or bridge. They share the map's
 // landing search and never accept client-supplied coordinates.
 function fromAlbum(id,destination){
    const m=malls.find(a=>a.id===id);
    if(!m||!destination)return false;
    if(destination==='passage'&&m.passage)return GalleriaPassage10.open(m);
    if(destination==='market'){
       const stall=m.wings.flatMap(o=>o.rooms).find(r=>r.kind==='shop');
       return !!stall&&visit(stall.p.at(0,0,2.38),-stall.p.angle,m.market.name)
    }
    const match=/^(wing|shop|bridge)-(\d{1,3})(?:-([1-5]))?$/.exec(destination);
    if(!match)return false;
    const [,type,index,level]=match;
    if(type==='wing'){
       const o=m.wings[+index],k=+level-1;
       return !!o&&k>=0&&k<=o.levels&&court(o,k)
    }
    if(level)return false;
    if(type==='shop')return !!m.shops[+index]&&door(m.shops[+index]);
    const b=m.links[+index];
    return !!b&&bridge(m,b.fromWing,b)
 }
 function guide(m,o=nearWing(m)||m.gate.wing,k=max(0,levelAt(o,P.x,P.y,P.z)),detail=false){
    const style=m.style,area=m.wings;
    let zoomed=false;
    const l=min(...area.map(a=>a.l))-26,t=min(...area.map(a=>a.t))-26;
    const W=max(...area.map(a=>a.r))-l+26,D=max(...area.map(a=>a.b))-t+26;
    const field=(x,z,w,d,fill,r=3)=>'<rect x="'+(x-l-w/2)+'" y="'+(z-t-d/2)+'" width="'+w+'" height="'+d+'" fill="'+fill+'" rx="'+r+'"/>';
    const dot=(x,z,r,c)=>'<circle cx="'+(x-l)+'" cy="'+(z-t)+'" r="'+r+'" fill="'+c+'"/>';
    const zone=(a,j)=>'<button data-mall-wing="'+j+'" aria-label="'+letter(j)+'馆" style="left:'+100*(a.x-l)/W+'%;top:'+100*(a.z-t)/D+'%">'+letter(j)+'</button>';
    const html='<div class="gaHead"><span>'+style.en+'</span><span>'+m.q.name+'　·　'+m.cells.length+' 格　/　'+m.shops.length+' 间店</span></div>'+
       '<div class="gaBody"><div class="gaWest"><div class="gaBoard"><div class="gaPan"><div class="gaPlot" style="--gaRatio:'+W/D+';aspect-ratio:'+W+'/'+D+'"><svg id="gaMap" viewBox="0 0 '+W+' '+D+'" aria-label="各馆与三楼连桥"></svg>'+area.map(zone).join('')+'</div></div><span>北 ↑</span><button id="gaZoom" hidden>放大</button><button id="gaPlan">看本层</button></div>'+
       '<div class="gaLegend" id="gaLegend"><i></i>所选馆　<i></i>三层连桥　<i></i>当前位置</div>'+
       '<div id="gaSteps"></div><div class="gaQuick"><button id="gaEntry">首层正门</button><button id="gaMain">主中庭</button><button id="gaSky">过街天桥</button>'+(m.passage?'<button id="gaB1">地下展廊</button>':'')+'</div></div>'+
       '<div class="gaEast"><div class="gaTools"><input id="gaSearch" type="search" placeholder="搜店名、商品或活动" aria-label="全场搜索"><select id="gaFilter" aria-label="按业态筛选"><option value="">全部业态</option><option value="inner104">内街商铺</option><option value="free1042">免费空间</option><option value="reading104">阅读角</option>'+
       Object.entries(kinds).map(([key,k])=>'<option value="'+key+'">'+k+'</option>').join('')+'</select></div>'+
       '<div class="gaLine" id="gaLine"></div><div id="gaStalls104" aria-label="中庭岛亭"></div><div id="gaFree1042" aria-label="免费空间"></div><div id="gaRows"></div></div></div>';
    sheet('gallery10',m.title+' · '+m.theme,html);
    const card=$('sheet');card.classList.add('gallery10');card.style.setProperty('--gaInk',hexColour(style.ink));
    const search=$('gaSearch'),filter=$('gaFilter'),items=$('gaRows');
    const wings=Array.from(card.querySelectorAll('[data-mall-wing]'));
    const board=$('gaMap'),legend=$('gaLegend'),keyText=legend.innerHTML;
    const mapSize=board.parentElement,pan=mapSize.parentElement,zoom=$('gaZoom');
    const address=f=>String(f.o.shops.filter(a=>a.k===f.k).indexOf(f)+1).padStart(2,'0');
    let handle=null;
    pan.onpointerdown=e=>{
       if(!zoomed||e.button!==0||e.pointerType!=='mouse'||e.target===pan)return;
       handle={id:e.pointerId,x:e.clientX,y:e.clientY,u:pan.scrollLeft,v:pan.scrollTop}
    };
    pan.onpointermove=e=>{
       if(!handle||handle.id!==e.pointerId||!e.buttons){handle=null;return}
       const dx=handle.x-e.clientX,dy=handle.y-e.clientY;
       if(!pan.hasPointerCapture(handle.id)){
          if(hypot(dx,dy)<4)return;
          pan.setPointerCapture(handle.id)
       }
       pan.scrollLeft=handle.u+dx;pan.scrollTop=handle.v+dy
    };
    pan.onpointerup=pan.onpointercancel=()=>{handle=null};
    function fitMap(w,h){
       mapSize.style.setProperty('--gaRatio',w/h);
       mapSize.style.aspectRatio=w+'/'+h;
       mapSize.style.setProperty('--gaZoom',Math.ceil(w*2.966)+'px');
       pan.classList.toggle('gaEnlarged',zoomed);
       zoom.hidden=!detail;
       zoom.setAttribute('aria-pressed',String(zoomed));
       zoom.textContent=zoomed?'缩小':'放大';
       board.setAttribute('aria-label',detail?letter(o.index)+'馆 '+(k+1)+'楼店铺分布':'各馆与三楼连桥')
    }
    function floorMap(all){
       const pad=8,fw=o.W+2*pad,fd=o.D+2*pad;
       const path=(points,c,edge='#fffdf8',stroke=.51)=>'<polygon fill="'+c+'" stroke="'+edge+'" stroke-width="'+stroke+'" points="'+points.map(([u,v])=>(u+o.rx+pad)+','+(v+o.rz+pad)).join(' ')+'"/>';
       const shape=(x,z,w,d,c)=>path([[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]],c);
       const dot=(x,z,r,c)=>'<circle cx="'+(x+o.rx+pad)+'" cy="'+(z+o.rz+pad)+'" r="'+r+'" fill="'+c+'"/>';
       const scale=max(.67,fw/160);
       let plan=k?path(plot(o,k),'#fffaf0',hexColour(style.ink)):o.units.map(a=>shape(a.x-o.x,a.z-o.z,a.rx,a.rz,a.garden?'#a6c698':'#fff9eb')).join('');
       if(k)for(const h of o.holes)plan+=path(h.path,'#aac9bf','#669f91');
       for(const [index,f] of o.shops.entries())if(f.k===k){
          const c=all.includes(f)?retailColour[f.ctx.kind]:'#d2d4cc';
          const title=address(f)+' '+f.shop.name+' · '+GalleriaArcade104.zone(f)+' · '+f.shop.type;
          const size=min(4.437,1.637*min(f.rx,f.rz));
          const marker=zoomed?'<text x="'+(f.x-o.x+o.rx+pad)+'" y="'+(f.z-o.z+o.rz+pad)+'" font-size="'+size+'">'+address(f)+'</text>':'';
          plan+='<g class="gaBay" role="button" tabindex="0" aria-label="'+title+'" data-shop="'+index+'"><title>'+title+'</title>'+
             path(storeShape(f).map(([x,z])=>[x-o.x,z-o.z]),c,f.ctx.inner104?'#77502d':'#fffdf8',f.ctx.inner104?.91:.51)+
             dot(f.ctx.x-o.x,f.ctx.z-o.z,.864*scale,'#fffff4')+marker+'</g>'
       }
       const free=o.suites1042.filter(a=>a.k===k);
       for(const a of free){
          const title=a.name+' · '+a.action;
          plan+='<g class="gaBay" data-salon="'+a.id+'" tabindex="0" role="button" aria-label="'+title+'"><title>'+title+'</title>'+
             path(suiteShape(a).map(([x,z])=>[x-o.x,z-o.z]),'#468a76','#174e44',.54)+
             dot(a.door.x-o.x,a.door.z-o.z,min(1.08,.88*scale),'#ffe9ae')+
             ((zoomed||fw<84)?'<text x="'+(a.x+o.rx+pad)+'" y="'+(a.z+o.rz+pad)+'" font-size="2.7">'+(fw<84&&a.width>10?a.type.slice(0,2):a.type[0])+'</text>':'')+'</g>'
       }
       for(const c of o.cores){
          const e=c.belts[0];
          plan+=shape(e.x-o.x,e.z-o.z,e.s?7.8:2.28,e.s?2.28:7.8,'#e8ab4d')+dot(c.shaft.x-o.x,c.shaft.z-o.z,2.66*scale,'#245b57')
       }
       if(k&&o.flight){const c=o.flight;plan+=shape(c.base.x-o.x,c.base.z-o.z,c.angle?7.8:2.31,c.angle?2.31:7.8,'#e8ab4d')}
       if(k===2)for(const d of o.doors){
          const v=d.side==='W'||d.side==='E',f=d.side==='W'||d.side==='N'?-1:1;
          const u=v?f*(o.leaf?Math.abs(o.frames[k-1].span(d.offset)[f<0?0:1]):o.rx):d.offset,z=v?d.offset:f*o.rz;
          plan+=shape(u,z,v?3.21:d.width/2,v?d.width/2:3.21,'#a77831')
       }
       const booths=GalleriaArcade104.stalls(o,k);
       if(levelAt(o,P.x,P.y,P.z)===k){
          const x=P.x-o.x,z=P.z-o.z,atBooth=booths.some(b=>hypot(x-b.u,z-b.v)<6.7*scale);
          const ring=atBooth?7.41:3.6;
          plan+='<g pointer-events="none">'+dot(x,z,ring*scale,'white')+dot(x,z,(ring-.902)*scale,'#db493b')+'</g>'
       }
       for(const b of booths){
          const x=b.u+o.rx+pad,z=b.v+o.rz+pad,r=min(5.72,max(2.25,(zoomed?2.19:3.28)*scale));
          const title=b.label+'　'+b.goods.map(t=>civicSpec.items[t].name).join('、');
          plan+='<g class="gaBay gaBooth104" data-stall="'+b.number+'" tabindex="0" role="button" aria-label="'+title+'"><title>'+title+'</title>'+
             '<circle cx="'+x+'" cy="'+z+'" r="'+r+'" fill="#a14124" stroke="#fff6d6" stroke-width=".56"/>'+
             '<text x="'+x+'" y="'+z+'" font-size="'+r*1.37+'">'+b.number+'</text></g>'
       }
       fitMap(fw,fd);
       board.setAttribute('viewBox','0 0 '+fw+' '+fd);board.innerHTML=plan;
       for(const el of board.querySelectorAll('[data-shop]')){
          el.onclick=()=>door(o.shops[+el.dataset.shop]);
          el.onkeydown=e=>{
             if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();el.onclick()}
          }
       }
       for(const el of board.querySelectorAll('[data-salon]')){
          el.onclick=()=>GalleriaRooms1042.visit(el.dataset.salon);
          el.onkeydown=e=>{
             if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();el.onclick()}
          }
       }
       for(const el of board.querySelectorAll('[data-stall]')){
          const p=booths[Number(el.dataset.stall)-1];
          el.onclick=()=>GalleriaArcade104.visit(p.id);
          el.onkeydown=e=>{
             if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();el.onclick()}
          }
       }
       legend.innerHTML='<i></i>电梯　<i></i>扶梯　<i></i>当前位置'+(o.shops.some(f=>f.k===k&&f.ctx.inner104)?'　棕边为内街':'')+(booths.length?'　<span class="gaBoothKey104">❶ 岛亭</span>':'') + (free.length?'　<span class="gaFreeKey1042">■ 免费空间</span>':'')+(zoomed?'　·　拖动查看':'')
    }
    function display(){
       const query=search.value.trim().toLowerCase(),kind=filter.value,all=query||kind;
       const near=nearWing(m);
       const shown=all?m.shops.filter(f=>(!kind||(kind==='inner104'?!!f.ctx.inner104:kind==='reading104'?!!f.shop.read104:kind===f.ctx.kind))&&(!query||
          [f.shop.name,f.shop.type,f.shop.brand.en,...f.shop.brand.goods.map(t=>civicSpec.items[t].name),kinds[f.ctx.kind],GalleriaArcade104.zone(f),f.shop.read104?'阅读角 翻阅小书 两岛小旅行 小鲸的回信 风谷的第七束麦':'',letter(f.o.index)+'馆',(f.k+1)+'F',f.shop.play?'游艺 影院 放映 游戏':'',f.shop.food?'餐饮 美食':''].join(' ').toLowerCase().includes(query))):o.shops.filter(f=>f.k===k);
       const mark=m.links.filter(b=>b.fromWing===o||b.toWing===o);
       const sub=m.links.map(b=>field(b.x,b.z,2*b.rx,2*b.rz,'#b88946',1));
       const building=area.map(a=>{
          const path=a.leaf?a.frames[0].path:a.platePath;
          return '<polygon fill="'+(a===o?hexColour(style.ink):'#a8c0b7')+'" points="'+path.map(([x,z])=>(a.x+x-l)+','+(a.z+z-t)).join(' ')+'"/>'+
          a.holes.map(h=>dot(h.x+a.x,h.z+a.z,min(h.rx,h.rz),'#f4ead7')).join('')});
       const position=near?dot(P.x,P.z,10,'white')+dot(P.x,P.z,6,'#d54a38'):'';
       $('gaMap').innerHTML=field(l+W/2,m.q.z,W,48,'#fffcf2')+field(m.q.x,t+D/2,48,D,'#fffcf2')+
          sub.join('')+building.join('')+position;
       for(const b of wings)b.hidden=detail;
       $('gaPlan').textContent=detail?'回总图':'看本层';
       if(detail)floorMap(shown);
       else{fitMap(W,D);board.setAttribute('viewBox','0 0 '+W+' '+D);legend.innerHTML=keyText}
       for(const b of wings)b.setAttribute('aria-pressed',String(+b.dataset.mallWing===o.index));
       const buttons=o.ys.map((y,i)=>'<button data-ga-floor="'+i+'" aria-pressed="'+(k===i)+'">'+(i+1)+'F</button>').join('');
       $('gaSteps').innerHTML='<div class="gaLevel"><b>'+letter(o.index)+' 馆</b>'+buttons+'</div><div class="gaCaption">'+(o.shops.some(f=>f.k===k)?o.programme[k][2]:o.suites1042.filter(t=>t.k===k).map(t=>t.type).join(' · ')||'换乘厅')+
         '<small>'+o.cores.length+' 部电梯　·　3F 通往 '+[...new Set(mark.map(b=>letter((b.fromWing===o?b.toWing:b.fromWing).index)))].join('、')+' 馆</small></div>'+
         '<button id="gaVisit">前往 '+letter(o.index)+' 馆 '+(k+1)+'F　↗</button>';
       $('gaVisit').onclick=()=>court(o,k);
       for(const b of card.querySelectorAll('[data-ga-floor]'))b.onclick=()=>select(o,+b.dataset.gaFloor);
       $('gaLine').textContent=(all?'全场':letter(o.index)+' 馆　'+(k+1)+'F')+'　·　'+shown.length+' 间店　　点店名到门口';
       const kiosks=$('gaStalls104'),row=GalleriaArcade104.stalls(o,k);
       const choices=kind?[]:query?m.booths104.filter(p=>[p.name,p.label,p.zone,p.wing+'馆',p.floor+'F',...p.goods.map(t=>civicSpec.items[t].name)].join(' ').toLowerCase().includes(query)):row;
       kiosks.hidden=!choices.length;kiosks.replaceChildren();
       if(choices.length){
          const caption=document.createElement('b');
          caption.textContent=m.market.name+' · 岛亭';kiosks.append(caption);
          for(const p of choices){
             const button=document.createElement('button');
             button.dataset.gaStall=p.id;button.textContent=(query?p.wing+'馆 '+p.floor+'F　':'')+p.number+' 号亭';
             button.title=p.label+'　'+p.goods.map(t=>civicSpec.items[t].name).join('、');
             button.onclick=()=>GalleriaArcade104.visit(p.id);
             if(detail&&p.k===k&&p.wingIndex===o.index){
                const icon=board.querySelector('[data-stall="'+p.number+'"]');
                button.onmouseenter=button.onfocus=()=>icon?.classList.add('active');
                button.onmouseleave=button.onblur=()=>icon?.classList.remove('active')
             }
             kiosks.append(button)
          }
          if(query)$('gaLine').textContent='全场　·　'+shown.length+' 间店，'+choices.length+' 座岛亭';
       }
       const spaces=$('gaFree1042'),free=kind&&kind!=='free1042'?[]:all?m.suites1042.filter(a=>
          [a.name,a.type,a.en,a.action,a.layer,'免费空间',a.kind===0?'两岛小旅行 小鲸的回信 风谷的第七束麦':''].join(' ').toLowerCase().includes(query)):o.suites1042.filter(a=>a.k===k);
       spaces.hidden=!free.length;spaces.replaceChildren();
       if(free.length){
          const caption=document.createElement('b');caption.textContent='免费空间';spaces.append(caption);
          for(const a of free){
             const b=document.createElement('button');
             b.dataset.gaFree=a.id;b.textContent=(all?a.layer+'　':'')+a.name;
             b.title=a.name+' · '+a.action;b.onclick=()=>GalleriaRooms1042.visit(a.id);
             if(detail&&a.k===k&&a.o===o){
                const icon=board.querySelector('[data-salon="'+a.id+'"]');
                b.onmouseenter=b.onfocus=()=>icon?.classList.add('active');
                b.onmouseleave=b.onblur=()=>icon?.classList.remove('active')
             }
             spaces.append(b)
          }
          $('gaLine').textContent=(all?'全场':letter(o.index)+' 馆　'+(k+1)+'F')+'　·　'+shown.length+' 间店'+(choices.length?'，'+choices.length+' 座岛亭':'')+'，'+free.length+' 处免费空间'
       }
       const fr=document.createDocumentFragment();
       for(const f of shown){
          const b=document.createElement('button');
          const number=zoomed&&f.o===o&&f.k===k?'<em style="background:'+retailColour[f.ctx.kind]+'">'+address(f)+'</em>':'';
          b.innerHTML='<span>'+number+letter(f.o.index)+' · '+(f.k+1)+'F</span><b>'+f.shop.name+'</b><small>'+(f.ctx.inner104?'内街 · ':'')+(f.shop.read104?'阅读角':f.shop.type)+'</small><i>↗</i>';
          b.onclick=()=>door(f);
          if(detail&&f.o===o&&f.k===k){
             const plot=board.querySelector('[data-shop="'+o.shops.indexOf(f)+'"]');
             b.onmouseenter=b.onfocus=()=>plot?.classList.add('active');
             b.onmouseleave=b.onblur=()=>plot?.classList.remove('active')
          }
          fr.append(b)
       }
       if(!shown.length){
          const p=document.createElement('p');
          p.textContent=free.length?(all?'点名称到门口，进门后靠近体验台使用。':'换乘厅设有免费空间。点名称到门口，进门后靠近体验台使用。'):choices.length?(query?'选亭号即可到柜台前。':'这里是换乘厅。选择岛亭编号可以到柜台前。'):all?'没找到这家店，试试其他名称或业态。':'这里是换乘厅。可用上方筛选器查看全场店铺。';
          fr.append(p)
       }
       items.replaceChildren(fr);items.scrollTop=0
    }
    function select(a,j){
       o=a;k=min(j,o.levels);search.value='';filter.value='';display()
    }
    for(const b of wings)b.onclick=()=>select(area[+b.dataset.mallWing],k);
    $('gaPlan').onclick=()=>{detail=!detail;zoomed=false;display()};
    zoom.onclick=()=>{
       zoomed=!zoomed;display();
       if(zoomed){
          const here=levelAt(o,P.x,P.y,P.z)===k,pw=o.W+16,ph=o.D+16;
          pan.scrollLeft=pan.scrollWidth*(here?.5+(P.x-o.x)/pw:.5)-pan.clientWidth/2;
          pan.scrollTop=pan.scrollHeight*(here?.5+(P.z-o.z)/ph:.5)-pan.clientHeight/2
       }else pan.scrollTop=pan.scrollLeft=0
    };
    $('gaEntry').onclick=()=>warpTo(m.id);
    if(m.passage)$('gaB1').onclick=()=>GalleriaPassage10.open(m);
    $('gaMain').onclick=()=>court(area[0],1);
    $('gaSky').onclick=()=>bridge(m,o,m.links.find(b=>b.cross&&(b.fromWing===o||b.toWing===o))||m.links.find(b=>b.cross));
    search.oninput=filter.onchange=display;display()
 }
 // The named shopping streets displaced by a large parcel re-open in
 // its street-level colonnades. Preserve 10.2 map IDs and saved bookmarks.
 const streets={step:3,bay:3,aero:3,work:2,river:3,east:1,south:2,pier:3,arts:2,reef:1,grove:2,lake:2,jade:2,head:1,north:1,fruit:1,woods:2,riverbend:2,falls:3,garden:2,resort:1,sail:3,quiet:1,hearth:2,seaside:2,forest:2,red:2,lodge:2};
 function promenades(m){
    const q=m.q,labels=['白帆里','杉木拱巷','琉光廊','花灯市街','青藤凉廊','云折里'];
    const cells=m.cells.filter(c=>c!==m.gate&&c.stores.length>=2).sort((a,b)=>Number(!!a.core)-Number(!!b.core)||b.stores.length-a.stores.length);
    m.walks=[];
    for(let i=q.spines.length;i<streets[q.key];i++){
       const c=cells[i-q.spines.length];
       if(!c)throw Error('缺少步行廊 '+q.name+i);
       const title=labels[(q.index+q.style*2+5*i)%6],id='city'+q.key+'_walk'+i;
       const stores=c.stores.map(f=>f.shop.name).join('、'),name=q.name+' · '+title;
       const x=c.h?c.l+3.22:c.x,z=c.h?c.z:c.t+3.22;
       const a=c.h?PI/2:PI;
       c.address=title;
       const spot=Trips.point(id,name,x,m.G,z,a,-.016,m.title+'首层步行街　·　'+stores,1.67);
       Trips.shortcuts[id]=()=>guide(m,c.wing,0);
       m.walks.push({id,title,stores,spot,c,x,z});
       event(m,{x,y:m.G,z},2.38,title+' · 查看商铺',()=>guide(m,c.wing,0))
    }
 }
 for(const m of malls){
    prepare(m);promenades(m);GalleriaBuild10.init(m);GalleriaPassage10.plan(m);
    event(m,m.entry,2.86,m.title+' · 查楼层和店铺',()=>guide(m));
 }
 detailCallbacks.push((cam,q)=>GalleriaBuild10.update(malls,cam,q));
 return {malls,map,radar,location,forPlayer,guide,belt,court,door,bridge,visit,fromAlbum}
})();
partial9.galleria=Galleria10;
