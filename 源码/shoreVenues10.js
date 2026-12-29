// The river lots follow the tangent of the bank. Floors, façade skins,
// furniture, merchandise and POIs must all use that same unrounded frame.
const ShoreVenues10=(()=>{
 const closePool=Forms10.pool();
 const base=R8.group('澜江与望星湖 · 沿岸生活',scene),places=[],byId=new Map(),animated=[];
 const terraces={A:JadeAB10,B:JadeAB10,C:JadeCD10,D:JadeCD10,E:JadeE10,P:JadeP10};
 const river={A:PearlA10,B:PearlB10,C:PearlA10,D:PearlD10,E:PearlD10,P:PearlP10};
 const aquariumSite={id:'pearlAquarium10',group:'ocean',x:4435,y:4.34,z:-1045,w:96,d:78,a:0,c:1,s:0,index:0,
              at:(u,h,v)=>new V(4435+u,4.34+h,-1045+v)};
 function court(m,fine,far,box){
    box(0,0,96,78,-.616,0,'slab');
    for(const batch of [m,far])batch.panel(0,-.311,0,96,.622,78,0xe8e3d9,ReefFinish10().floor);
    // Inlaid compass lines meet the four island approaches at grade.
    for(const side of [-1,1]){
       for(const i of [-1,1]){
          m.panel(i*3.221,.007,side*34.51,.146,.014,8.92,0x325068,R8.brushed);
          m.panel(side*41.77,.007,i*3.221,12.42,.014,.146,0x325068,R8.brushed);
          fine.panel(i*3.367,.008,side*34.51,.047,.016,8.92,0xf4c885,R8.luminous);
          fine.panel(side*41.77,.008,i*3.367,12.42,.016,.047,0xf4c885,R8.luminous);
       }
       for(let q=-4;q<=4;q++){
          fine.panel(q*9.63,.005,side*35.16,.018,.01,7.62,0x9b927f,R8.plain);
          fine.panel(side*44.19,.005,q*8.37,7.61,.01,.018,0x9b927f,R8.plain);
       }
    }
 }
 function build(lot,design,zone,ward,park=null){
    const {x,y,z,a,c,s,id,at}=lot,aquarium=lot===aquariumSite;
    const root=R8.group(id,park?.root||base,x,y,z,a);
    const [main,close,distant,group]=['结构','陈设','天际线','展品与招牌'].map(name=>R8.group(name,root));
    const actions=[],counters=[],updates=[];
    // Independent activity parks inspect and animate their own close
    // meshes, so only shoreline buildings use the deferred form pool.
    const m=R8.model(main,true),fine=park?R8.model(close,true):Forms10.model(close,true),far=R8.model(distant,false);
    const box=(u,v,w,d,lo,hi,kind='wall',angle=0)=>block(x+c*u+s*v,z+c*v-s*u,w,d,(a+angle)/rad,y+lo,y+hi,kind);
    const turn=([u,h,v])=>[c*u+s*v,h,c*v-s*u];
    function skin(depth){
       const add=Skins10.create(x,y,z,depth);
       return a===0?add:(p,q,r,t)=>add(turn(p),turn(q),turn(r),t&&turn(t))
    }
    function action(u,h,v,r,label,fn){
       const p=at(u,h,v);
       const act=R8.action(p.x,p.y,p.z,r,label,fn,()=>abs(P.y-p.y)<1.17,.493);
       actions.push(act);return act
    }
    function counter(caption,u,h,v,angle,goods){
       const p=at(u,h,v),code=id+'_'+counters.length;
       const rack={id:code,name:zone+' · '+caption,x:p.x,y:p.y,z:p.z,a:a+angle,goods};
       counters.push(rack);
       return ()=>{const shop=partial9.shopfront;if(shop){shop.register(rack);return shop.browse(code)}}
    }
    if(aquarium)court(m,fine,far,box);
    const ctx={lot,name:aquarium?'海洋馆':id,id,town:{key:ward,name:zone},variant:lot.index,at,
       group,m,fine,far,box,skin,action,counter,hue:0x387399,tick:fn=>updates.push(fn)};
    const info=design(ctx);
    const apron=park?park.ground(ctx,info):null;
    m.end();fine.end();far.end();
    const {title,desc}=info;
    const name=aquarium?title:zone+' · '+title,entry=at(0,0,aquarium?37:lot.d*.5);
    root.name=name;
    Trips.point(id,name,entry.x,entry.y,entry.z,-a,aquarium?.083:-.04,desc,aquarium?3.4:1.91);
    // Distance is measured to the occupied height interval, including the
    // rooftop. The player must never lose furniture on a high floor.
    let height=4;
    for(const obj of main.children){
       const g=obj.geometry;if(!g)continue;
       if(!g.boundingBox)g.computeBoundingBox();
       height=max(height,g.boundingBox.max.y)
    }
    const place={lot,id,zone,x,y,z,a,at,entry,aquarium,title,name,desc,root,main,close,distant,group,
                 actions,counters,info,height,updates,stock:false};
    if(park){Object.assign(place,apron);park.places.push(place);park.byId.set(id,place)}
    else {places.push(place);byId.set(id,place)}
    if(updates.length)animated.push(place);
    return place
 }
 for(const p of JadeWest10.lots)build(p,terraces[p.group],'流晶西坡','jade');
 for(const p of PearlBanks10.lots)build(p,river[p.group],p.bank==='N'?'澜江北岸':'澜江南岸',p.bank==='N'?'aero':'work');
 const quays={A:RiverGate10,B:RiverSuites10,C:RiverClub10};
 for(const p of EstuaryTown10.lots)build(p,quays[p.group],'飞汀湾','work');
 const aquarium=build(aquariumSite,ReefGallery10,'澜心洲','pearl');
 function near(p){
    if(p.stock||!partial9.shopfront)return;
    for(const rack of p.counters)partial9.shopfront.register(rack);
    p.stock=true
 }
 function update(camera,quality){
    closePool.begin();
    const {x,y,z}=camera.position,low=quality===0;
    for(const p of places){
       const dy=y-p.y,d=(x-p.x)**2+(z-p.z)**2+(dy-clamp(dy,0,p.height))**2;
       p.root.visible=d<(p.aquarium?3350:p.lot.w>80?3710:2490)**2;
       if(!p.root.visible)continue;
       const large=p.lot.group==='P'||p.aquarium||p.lot.w>=44;
       const cut=large?(low?77:104):(low?54:74);
       const close=d<cut**2;
       const main=d<(p.aquarium||p.lot.w>80?627:(large?452:(low?252:371)))**2;
       p.main.visible=main;p.distant.visible=!main;
       p.group.visible=p.close.visible=close;
       if(close)near(p);
       closePool.mark(p.close,close,d,cut)
    }
    closePool.end()
 }
 game.tick((t,dt)=>{
    for(const p of animated)if(p.root.visible&&p.close.visible)for(const fn of p.updates)fn(t,dt)
 });
 detailCallbacks.push(update);
 // Local names take priority over the containing lake or city.
 function location(x,y,z){
    if(x<44||x>8480||z< -3565||z> -627)return '';
    for(const stop of TideLandings10.stops){
       if(abs(stop.x-x)<32&&abs(stop.z-z)<43&&y<15)return stop.title
    }
    if((z> -3550&&z< -2620&&x>4690&&x<5561)||(x>3630&&x<5830&&z> -1503&&z< -689)){
       for(const p of places){
          const u=x-p.x,v=z-p.z;
          if(abs(u)>52||abs(v)>48||y<p.y-.86||y>p.y+p.height+2.17)continue;
          const {c,s,w,d}=p.lot;
          if(abs(c*u-s*v)>w*.5+1.47||abs(s*u+c*v)>d*.5+1.47)continue;
          if(p.aquarium){
             const level=p.info.levels.find(a=>abs(y-p.y-a.y)<2.62);
             if(level)return p.title+' · '+level.number+'F '+level.label
          }
          return p.title
       }
       if(x>5053&&x<5811&&z>-1150&&z<-917&&partial9.estuaryTown.reserved(x,z,1.65))return '飞汀湾 · 滨江步道';
       if(partial9.flowerAxis.reserved(x,z,1.13))return '花汀云廊';
       if(z< -2600&&JadeWest10.reserved(x,z,2.41))return '流晶西坡 · 临湖山路';
       for(const p of PearlCruise10.stops)if(hypot(p.x-x,p.z-z)<9.174&&y<6.27)return p.name;
       for(const bridge of PearlParks10.bridges){
          const dx=bridge.end.x-bridge.origin.x,dz=bridge.end.z-bridge.origin.z;
          const t=clamp(((x-bridge.origin.x)*dx+(z-bridge.origin.z)*dz)/(dx*dx+dz*dz),0,1);
          const p=bridge.points[Math.round(t*(bridge.points.length-1))];
          if(abs(p.y-y)<2.93&&hypot(x-p.x,z-p.z)<bridge.width*.5+4)return bridge.title
       }
       if(x>3955&&x<4667&&z< -930&&z> -1132&&coast(x,z)<=0)return x<4160?'风筝岛':'澜心洲'
    }
    if(z> -2060&&z< -659){
       const q=Province.pearl10.at(x);
       if(z>=q.n&&z<=q.s)return '澜江';
       if(x>3640&&x<4900&&min(abs(z-q.s),abs(z-q.n))<72)return z>q.s?'澜江南岸 · 汀兰道':'澜江北岸 · 云帆道'
    }
    return ''
 }
 return {places,byId,aquarium,near,update,location,build}
})();
partial9.shoreVenues=ShoreVenues10;
