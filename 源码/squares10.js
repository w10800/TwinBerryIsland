// Every town has an open civic quarter. Shared geometry belongs to the
// architectural variant. World-space access, shops and visits belong to
// the individual site. Entrance axes run north/south from the main walk.
const CitySquares10=(()=>{
 const plans={
   kite:['浮光百货',Kite10,'天窗下选购，沿光廊登上二楼。'],
   terrace:['潮园市集',Terrace10,'沿花廊逛店，二楼花园可以坐下看海风。'],
   oasis:['市心花园',Oasis10,'沿湖过桥，听水、观鱼和休息。'],
   ripple:['云贝剧场',Ripple10,'沿中轴走进观众厅，入座或调度灯光。'],
   petal:['风谷艺术馆',Petal10,'穿过玻璃门厅，走到展品前欣赏。'],
   podium:['双塔商廊',Podium10,'从共享中庭逛到两座塔楼，乘梯上高空连桥、花园和观景席。'],
   inn:['海湾客舍',Inn10,'一楼办理入住和用餐，四楼会所，五楼露台。'],
   twin:['云庭连廊',Twin10,'进入大堂乘观景梯，经空中连廊到另一座塔。']
 };
 const hues=[0x336688,0x417487,0x377a72,0x7f5b41,0x4a7086,0x408273,0x5b7360,0xab6e59];
 const closePool=Forms10.pool();
 const places=[],gardens=[],extensions=[],models=new Map(),silent={};
 for(const key of ['face','pole','disc','bulb','pipe','hoop','primitive','box','panel'])silent[key]=()=>{};
 const city=R8.group('市心 · 文化与滨水生活',scene);
 function build(q,s){
    const {x,z,type,a,variant}=s,c=Math.round(cos(a)),sn=Math.round(sin(a));
    const park=type==='ravine',y=park?q.G:q.G+.024;
    const green=['双汀镜湖','柳岸运河','云梯瀑谷','松屿曲溪','花田水湾','揽月水庭','帆影海角','云台叠园'];
    const [defaultTitle,construct,desc]=park?[green[variant],Ravine10,'主街过桥，两岸栈道通往观景台、白鹭栖地和遥控船。']:plans[type];
    const title=s.title||defaultTitle,id=s.id||'city'+q.key+'_'+type,name=q.name+' · '+title;
    const at=(u,h,v)=>new V(x+c*u+sn*v,y+h,z+c*v-sn*u);
    const root=R8.group(name,city,x,y,z,a);
    const group=R8.group('庭院 · 互动',root),actions=[],updates=[],counters=[];
    const key=type+'/'+variant+(park?'/'+q.key:''),reuse=models.get(key);
    const holder=reuse?reuse.clone(true):new T.Group();root.add(holder);
    const [main,close,distant]=reuse?holder.children:['主体','近处陈设','轮廓'].map(t=>R8.group(t,holder));
    const batch=p=>reuse?silent:R8.model(p,p!==distant);
    // The inn owns its own dynamic visibility/index cache. Keep it
    // separate; the other modules use static R8 close-detail batches.
    if(reuse)Forms10.share(reuse.children[1],close);
    const m=batch(main),fine=reuse||type==='inn'?batch(close):Forms10.model(close,true),far=batch(distant);
    const box=(u,v,w,d,lo,hi,kind='wall',angle=0)=>block(x+c*u+sn*v,z+c*v-sn*u,w,d,(angle+a)/rad,y+lo,y+hi,kind);
    const skin=depth=>{
       const register=Skins10.create(x,y,z,depth);
       if(c>0)return register;
       const flip=([u,h,v])=>[c*u+sn*v,h,c*v-sn*u];
       return (a,b,c,d)=>register(flip(a),flip(b),flip(c),d&&flip(d))
    };
    const action=(u,h,v,r,label,fn)=>{
       const p=at(u,h,v);
       const v0=R8.action(p.x,p.y,p.z,r,label,fn,()=>abs(P.y-p.y)<1.17,.493);
       actions.push(v0);return v0
    };
    const counter=(caption,u,h,v,angle,goods)=>{
       const p=at(u,h,v),code=id+'_'+counters.length;
       const rack={id:code,name:q.name+' · '+caption,x:p.x,z:p.z,y:p.y,a:a+angle,goods};
       counters.push(rack);
       return ()=>{const shop=partial9.shopfront;if(shop){shop.register(rack);return shop.browse(code)}}
    };
    const apron=Math.max(.33,abs(s.z-q.z)-24-23.72);
    if(!park){
       plazaEdges10({type,variant,m,fine,far,skin,box,reuse});
       if(type==='twin'&&q.eastCourt)plazaEdges10({type,variant,m,fine,far,skin,box,reuse,offset:84});
       box(0,24+apron*.5,8.15,apron+.015,-.286,0,'slab')
    }
    // Modules can share a site plan without sharing address-dependent
    // signs or behaviour. Ticks for interior exhibits sleep at a distance.
    const info=construct({name,id,town:q,variant,group,m,far,fine,hue:hues[variant],at,skin,action,box,counter,tick:fn=>updates.push(fn)});
    if(!reuse){
      m.end();fine.end();far.end();models.set(key,holder)
    }
    if(park){
       for(const [u,h,v,r,t] of info.trees){
          const p=at(u,h,v);
          Boroughs10.parkTrunks.push([p.x,p.z,r,t,p.y])
       }
    }else{
    const walk=R8.model(root,false);
    walk.panel(0,-.109,24+apron*.5,8.15,.218,apron+.11,0xd7cdba,R8.travertine);
    for(let k of [-1,1]){
       walk.panel(3.89*k,.004,24+apron*.5,.089,.012,apron,0xfad997,R8.luminous);
       walk.panel(4.37*k,.333,24.01,.29,.662,.29,0x3b545a,R8.brushed);
       walk.panel(4.37*k,.694,24.01,.257,.086,.257,0xffe096,R8.luminous);
       box(4.37*k,24.01,.29,.29,0,.742,'post')
    }
    if(type==='petal'){
       const depth=Math.max(2.92,(q.dense?81.25:q.sz)-Math.abs(z-q.z)-27.08);
       const edge=-20.63-depth*.5;
       walk.panel(0,-.114,edge,7.82,.219,depth,0xdbd2bf,R8.travertine);
       for(const v of [-3.671,3.671])walk.panel(v,.007,edge,.074,.021,depth,0xe9bc83,R8.brushed);
       box(0,edge,7.82,depth,-.232,-.004,'slab')
    }
    walk.end();
    }
    if(type==='twin'&&q.eastCourt){
       const east=R8.model(root,false);
       east.panel(84,-.109,24+apron*.5,8.15,.218,apron+.11,0xd7cdba,R8.travertine);
       for(let i of [-1,1])east.panel(84+i*3.883,.004,24+apron*.5,.061,.016,apron,0xffdcb8,R8.luminous);
       east.end();
       box(84,24+apron*.5,8.15,apron+.11,-.29,0,'slab')
    }
    const entry=at(0,0,park?info.entryZ:23);
    Trips.point(id,name,entry.x,y,entry.z,park?PI-a:-a,park?-.21:-.069,desc,park?.711:3.33);
    Object.assign(s,{name,title,id,at,entry,root,main,close,distant,group,actions,counters,updates,info,q,y});
    if(park)gardens.push(s);
    else if(s===q.sideSquare)extensions.push(s);
    else places.push(s)
 }
 for(const q of Boroughs10.towns){
    for(const p of q.centres)build(q,p);
    if(q.sideSquare)build(q,q.sideSquare);
    build(q,q.ravine)
 }
 const all=[...places,...gardens,...extensions];
 function near(s){
    if(s.stock||!partial9.shopfront)return;
    for(const rack of s.counters)partial9.shopfront.register(rack);
    s.stock=true
 }
 function update(cam,quality){
    closePool.begin();
    const {x,y,z}=cam.position;
    for(const s of all){
       const r=s.type==='twin'&&s.q.eastCourt?clamp(x-s.x,0,84):0;
       const d=(s.x+r-x)**2+(s.z-z)**2+(s.y+11-y)**2;
       s.root.visible=d<2680**2;if(!s.root.visible)continue;
       const cut=s.type==='ravine'?(quality===0?87:137):(quality===0?67:85);
       const close=d<cut**2,primary=d<(quality===0?363:487)**2;
       s.main.visible=primary;s.distant.visible=!primary;s.close.visible=close;
       s.group.visible=close||s.type==='oasis'&&primary;
       const tower=s.type==='twin'||s.type==='podium';
       if(close||tower&&d<193**2){
          near(s);
          if(tower){s.close.visible=true;s.group.visible=true}
       }
       closePool.mark(s.close,s.close.visible,d,tower?193:cut)
    }
    closePool.end()
 }
 game.tick((t,dt)=>{
   for(const s of all)if(s.root.visible&&s.close.visible)for(const fn of s.updates)fn(t,dt)
 });
 detailCallbacks.push(update);
 return {places,gardens,extensions,all,models,update,near}
})();
