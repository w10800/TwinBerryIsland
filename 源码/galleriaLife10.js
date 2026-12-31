// Small-scale public rooms inside the large shopping floors. A court can
// host a garden, a café, a reading lounge or a market island. Furniture,
// signs, interactive seats and pedestrians share a single surveyed plan.
const GalleriaLife10=(()=>{
 'use strict';
 const {abs,sin,cos,PI,floor,ceil,max,min,hypot}=Math;
 const {frame,letter,event,head,pitch}=GalleriaDesign10;
 const {brushed:metal,luminous:light,travertine:stone,oak,plain,wool,softGlass:glass,hash}=R8;
 const pale=0xffe1a3,milk=0xf9efdc,shade=0x2b4341,bronze=0xb58a55,tau=2*PI;
 const sides=[-1,1];
 // Arbor, canopy and counter take their cues from the district, not from
 // the sequence in which a camera happens to discover a building.
 const rooms={
   step:['水纹茶座','tea cake water','willow',0x82b7be,0x85a95c],
   bay:['蓝港冰室','juice cake coffee','palm',0x37799b,0x77b369],
   aero:['纸翼实验室','lens postcard kit','silver',0x5e6cac,0x85a899],
   work:['铜壶烘焙','coffee bun loaf','olive',0xc25927,0xa68653],
   river:['金箔茶叙','tea cake milk','olive',0xc39450,0x558365],
   east:['绸湾果吧','berry juice cake','palm',0x4b978e,0x80b06b],
   south:['梧桐阅览室','postcard coffee lamp','maple',0x52836a,0xc0a44b],
   pier:['岸上小食','meal bread juice','palm',0x4095ac,0x77ad62],
   arts:['棱光展台','postcard kit glass','silver',0xb66051,0xb9857a],
   reef:['椰荫海铺','shell juice sun','palm',0xe29568,0x92af51],
   grove:['藤下花园','tea flowers jam','willow',0x82a054,0x649940],
   lake:['星环小筑','lens tea cake','willow',0x4a8793,0x659b76],
   jade:['玉泉茶寮','tea towel soap','olive',0x559485,0x93ad65],
   head:['岬角灯市','lamp postcard shell','silver',0x406c86,0x70ab98],
   north:['牧场乳坊','milk cake berry','olive',0xc69749,0xb8b55b],
   fruit:['花间甜室','flowers cake berry','blossom',0xce7389,0xf1a8bd],
   woods:['杉下咖啡','coffee milk bun','cedar',0x885a35,0x6f8a50],
   riverbend:['月下茶棚','tea jam bread','willow',0xb54432,0x89a263],
   falls:['歌廊票亭','postcard lens juice','blossom',0xc24c44,0xcc8261],
   garden:['霞石茶馆','tea juice cake','maple',0xa35d3b,0xd77b47],
   resort:['朱羽轻食','berry tea bun','blossom',0xc18070,0xf1b198],
   sail:['帆庭风物','shell postcard water','palm',0x316b96,0x7d9d56],
   quiet:['静杉书桌','postcard tea lamp','cedar',0x87735b,0x5f8864],
   hearth:['镜湖茶庭','coffee bread cake','olive',0x546d64,0x799959],
   seaside:['烧陶器铺','glass salt tea','olive',0xb35132,0x8b9a61],
   forest:['蕨影花铺','flowers tea water','willow',0x55896e,0x569449],
   red:['日光纸坊','postcard kit lamp','maple',0xa85360,0xd08076],
   lodge:['山茶暖阁','tea coffee jam','cedar',0x715d52,0x709579]
 };
 function lounge(room){
    const {p,o,kind}=room;
    const title=o.town.mall.title+' · '+(kind==='cafe'?'临庭餐席':'树下休息席');
    const a=kind==='cafe'?p.at(1.052,1.272,0):p.at(0,1.309,.784),s={title,kind:'townSeat',buttons:[
      ['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(true),'main']
    ]};
    s.lens=()=>Trips.camera(a.x,a.y,a.z,(kind==='cafe'?-PI/2:PI)-p.angle+s.pan,-.097+s.tilt,65);
    s.enter=()=>Trips.status(o.town.name,letter(o.index)+'馆　·　拖动环顾，按 F 留影');
    Trips.begin(s)
 }
 function shop(room){
    const {o,p,id}=room,{name,goods}=o.town.mall.market;
    const a=p.at(0,0,.655),desk=Shopfront10;
    const stall=o.booths104?.[room.k]?.find(row=>row.id===id);
    const label=stall?letter(o.index)+'馆 '+(room.k+1)+'F · '+stall.label:name;
    if(!desk.tables.has(id))desk.register({id,name:label,x:a.x,y:a.y,z:a.z,a:p.angle,goods:goods.map((key,i)=>({
      key,x:(i-1)*.935,y:1.098,z:0,scale:.809,pack:false,shelf:1,tagZ:.313
    }))})
 }
 function design(o){
    const m=o.town.mall;
    const [name,keys,tree,colour,leaf]=rooms[o.key];
    m.market??={name,goods:keys.split(' '),tree,colour,leaf};
    const roomsHere=o.rooms=[];
    const add=(k,x,z,a,kind,r)=>{
       const p=frame(x+o.x,o.ys[k],z+o.z,a);
       const room={x,z,p,o,r,k,kind,id:'market/'+o.key+'/'+o.index+'/'+roomsHere.length};
       if(kind==='shop'){
          p.box(0,0,4.872,2.4,0,1.09,'counter');
          p.box(0,-.942,3.912,.362,0,2.44,'wall');
          for(const s of sides)p.box(2.191*s,0,.145,2.17,0,3.17,'post');
          event(m,p.at(0,0,2.21),2.037,name+' · 选购',()=>{shop(room);Shopfront10.browse(room.id)})
       }else if(kind==='cafe'){
          p.box(0,0,2.98,1.62,0,.87,'seat');
          event(m,p.at(0,0,1.62),1.77,name+' · 落座',()=>lounge(room))
       }else{
          p.box(0,0,2.55,2.136,0,.81,'seat');
          p.box(0,-.31,.38,.38,.67,3.445,'post');
          event(m,p.at(0,0,1.924),1.75,'树下休息 · 留影',()=>lounge(room))
       }
       roomsHere.push(room);
       return room
    };
    // The island kiosk and the café seating are inside the projection of
    // the well. Keep the full balcony loop, bridge throats, and escalator
    // chord clear. Reserve the centre for the artwork and water.
    for(const [j,h] of o.holes.entries()){
       const {x,z,rx,rz}=h,r=min(rx,rz);
       const base=hash(o.town.index,o.index+j)*tau;
       const bay=o.flight?.h===h?o.flight:null;
       const n=min(14,floor((rx+rz)/3.56));
       let count=0;
       for(let i=0;i<n;i++){
          const t=base+tau*i/n,u=sin(t)*rx*.714,v=cos(t)*rz*.714;
          const X=x+u,Z=z+v;
          const stall=count===0&&r>=11.35,range=stall?3.38:2.089;
          if(hypot(u,v)<range+h.radius+2.35)continue;
          if(bay){
             const across=bay.angle?o.z+Z-bay.base.z:o.x+X-bay.base.x;
             if(abs(across)<range+4.72)continue
          }
          if(roomsHere.some(p=>p.k===1&&hypot(X-p.x,Z-p.z)<range+p.r+2.16))continue;
          const kind=stall?'shop':(i+j+o.town.index)%3===0?'cafe':'tree';
          add(1,X,Z,Math.atan2(-u,-v),kind,range);
          count++
       }
    }
    // Furnish an otherwise empty transfer pavilion. Place fixtures in
    // free corners only, never in the passenger route to a sky bridge.
    for(let k=1;k<o.ys.length;k++){
       const shops=o.shops.filter(f=>f.k===k);
       const free=(x,z,r)=>!o.holes.some(p=>abs(x-p.x)<p.rx+r+2.1&&abs(z-p.z)<p.rz+r+2.1)&&
         !o.columns.some(p=>hypot(x-p.x,z-p.z)<r+2.2)&&
         !o.cores.some(p=>abs(x-p.x)<p.rx+r+1.5&&abs(z-p.z)<p.rz+r+1.5)&&
         !shops.some(p=>abs(o.x+x-p.x)<p.rx+r+2.4&&abs(o.z+z-p.z)<p.rz+r+2.4)&&
         !o.doors.some(d=>d.floor===k-1&&abs((d.side==='E'||d.side==='W'?z:x)-d.offset)<d.width*.5+r+1.62);
       let n=0;
       const ends=[[-1,-1],[1,1],[-1,1],[1,-1]];
       for(const [i,j] of ends){
          const x=i*(o.rx-5.77),z=j*(o.rz-5.91),stall=!n&&shops.length<3;
          if((o.leaf?o.frames[k].has(x,z,-5):o.inside(x,z,-3.55))&&free(x,z,stall?3.48:1.97)){
             add(k,x,z,Math.atan2(-i,-j),stall?'shop':(n+k)%3?'tree':'cafe',3.4);n++
          }
       }
    }
 }
 function modelRoom(room,g,m){
    const {kind}=room;
    if(kind==='shop'){
       shop(room);
       GalleriaGarden10.kiosk(room,g,m)
    }else if(kind==='cafe')GalleriaGarden10.dining(room,g,m);
    else GalleriaGarden10.tree(room,g,m)
 }
 function people(q,lane,stay){
    const m=q.mall;
    for(const o of m.wings){
       for(const f of o.shops){
          const t=f.ctx,s=f.shop;
          if(t.inner104||t.kind!=='play'&&t.seed%3){
             const p=t.at(s.w*.37,0,s.z-1.30);
             const guest=stay(m.id,p.x,p.z,t.angle,t.y,'店员',{night:true});
             guest.story='欢迎来'+s.name+'。'+(s.food?'在前台和右手边的雅座都能点餐。':'在柜台前可以拿起来看看喜欢的东西。')
          }
          const span=t.inner104 ? .29 : .36;
          const a=t.at(-t.W*span,0,1.751),b=t.at(t.W*span,0,1.751);
          const l=lane(m.id,a.x,a.z,b.x,b.z,{h:t.y,kind:'顾客',night:true});
          l.story='我刚路过'+letter(o.index)+'馆的'+s.name+'，上三楼还能通过连桥去别的馆。'
       }
       for(const h of o.holes){
          for(let n=0;n<12;n++){
             const t=(n+.5)*tau/12;
             const x=o.x+h.x+sin(t)*h.rx*.497,z=o.z+h.z+cos(t)*h.rz*.497;
             const a=x-3.9*cos(t),b=z+3.9*sin(t);
             lane(m.id,a,b,2*x-a,2*z-b,{h:o.ys[1],night:true,kind:'逛展'}).story=m.market.name+'就在这一带。我想换到楼上，再看看天窗下的展品。'
          }
       }
    }
    for(const b of m.links)for(const s of sides){
       const k=s*b.w*.261;
       const a=b.h?[b.p+1,b.z+k,b.end-1,b.z+k]:[b.x+k,b.p+1,b.x+k,b.end-1];
       lane(m.id,...a,{h:b.y,night:true,kind:'散步'}).story='从这里可以走到 '+letter(b.fromWing.index)+' 馆和 '+letter(b.toWing.index)+' 馆。'
    }
 }
 return {design,modelRoom,people}
})();
