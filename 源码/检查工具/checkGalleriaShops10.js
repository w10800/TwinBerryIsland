(async()=>{
 // Run in a separate, disposable districts.cjs page. Checkout, consumption
 // and trying on clothes all go through the actual visitor UI and ledger.
 const C=Citizen,S=Shopfront10,malls=Galleria10.malls;
 if(C.online||state.joined||state.peer||typeof window.check10!=='function')
    throw Error('商场实购只可在 districts.cjs 的独立离线验收页运行');
 const init=await C.init();
 if(!init.ok||!C.profile.guest||C.profile.id!==1||C.profile.hotel||C.rooms.length||C.plots.length||
    C.profile.cash!==C.catalog.start.cash||C.profile.ledger.length!==1)
    throw Error('商场验收需要空白访客档，请单独运行本组');
 const report={towns:malls.length,shops:0,signs:0,menus:0,clerks:0,walks:0,stops:0,
    styles:0,groups:0,aims:0,receipts:0,consumed:0,tryOn:0,dining:0,modes:0,completed:0,
    charged:0,declined:0,steps:0,distinctNames:0,atlasBytes:0,checks:0,byTown:[],counts:{},failed:[]};
 const start={...P},flags={seat:state.seat,third:state.third,nav:state.nav,started:state.started,
    time:state.time,localAvatar:state.localAvatar,nearest:state.nearest};
 const pos=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov,cash=C.profile.cash,bank=C.profile.bank;
 const names=new Set(),chosen=new Map(),silent={};
 for(const key of ['panel','pole','face','primitive','hoop','disc','pipe','bulb','box'])silent[key]=()=>{};
 const check=(pass,tag,...args)=>{
    report.checks++;
    if(!pass){
       report.counts[tag]=(report.counts[tag]||0)+1;
       if(report.failed.length<36)report.failed.push([tag,...args])
    }
    return !!pass
 };
 function reset(){
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    clearKeys();stopMotion()
 }
 function clear(p){
    return abs(supportAt(p.x,p.z,p.y)-p.y)<.135&&!solidAtFoot(p.x,p.z,p.y,.39,1.879,false)
 }
 // Shop lettering is a real mesh independent of the structural batch.
 // Generate only that mesh at all addresses. Sample full bodies below.
 function signs(c,f){
    const g=new T.Group();
    GalleriaShops10.draw(c,f,g,silent,false);
    const sign=g.children.find(o=>o.material?.name==='商廊 · 烫箔招牌');
    if(check(sign&&sign.material.side===T.FrontSide,'门楣朝向',c.id)){
       const geom=sign.geometry,p=geom.attributes.position,uv=geom.attributes.uv,index=geom.index.array;
       let front=0,menu=0,valid=true;
       for(let i=0;i<p.count;i++){
          const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
          if(!Number.isFinite(x+y+z+uv.getX(i)+uv.getY(i))||abs(x)>c.W*.5-.04)valid=false;
          if(abs(z+.006)<.001&&y>=4.08&&y<=5.42&&abs(x)<c.W*.42)front++;
          else if(f.food&&abs(z-f.menuZ)<.002&&y>1.98&&y<3.99)menu++;
          else valid=false
       }
       for(let j=0;j<index.length;j+=3){
          const a=index[j],b=index[j+1],d=index[j+2];
          const normalZ=(p.getX(b)-p.getX(a))*(p.getY(d)-p.getY(a))-(p.getX(d)-p.getX(a))*(p.getY(b)-p.getY(a));
          if(normalZ<=0)valid=false
       }
       const letters=s=>[...s.replace(/\s/g,'')].length;
       const title=letters(f.name+f.brand.en+'/'+f.type);
       const dishes=f.food?f.brand.goods.map(k=>C.catalog.items[k]):[];
       const lines=dishes.reduce((n,b)=>n+letters(b.name+b.price+'岛币'),0);
       const eye=c.at(0,4.76,.747);
       if(check(valid&&front===4*title&&!solidAtFoot(eye.x,eye.z,eye.y,.227,.147,false),
                '字面越界或遮挡',c.id,front,title))report.signs++;
       if(check(menu===4*lines,'菜单与商品目录不符',c.id,menu,lines)&&menu)report.menus++;
       report.atlasBytes=sign.material.map.image.data.byteLength
    }
    for(const o of g.children)o.geometry?.dispose()
 }
 // Follow the centre of an open doorway, turn inside the window plinth
 // and approach the booth, display or fitting mirror on its visitor side.
 function walk(c,f){
    const entry=c.at(0,0,1.12);
    place(entry.x,entry.z,-c.angle,0,entry.y);
    for(const [x,z] of [[0,-2.103],[f.other[0],-2.103],f.other]){
       const p=c.at(x,0,z),a=P.x,b=P.z,n=Math.ceil(hypot(p.x-a,p.z-b)/.177);
       P.yaw=Math.atan2(p.x-a,b-p.z);
       for(let j=1;j<=n;j++){
          const u=a+(p.x-a)*j/n,v=b+(p.z-b)*j/n;
          report.steps++;
          if(!traverseGround(u,v)||!grounded||abs(P.y-p.y)>.145){
             const body=solidAtFoot(u,v,p.y,.338,1.82,false);
             check(false,'侧席通道中断',c.id,u,v,P.y,p.y,body?.kind);return
          }
       }
    }
    report.walks++;
    const a=Boroughs10.forPlayer();
    if(check(a?.label.includes(f.name)&&hypot(P.x-a.x,P.z-a.z)<.02,'侧席互动',c.id,a?.label))report.stops++
 }
 function move(c,local){
    const p=c.at(local[0],0,local[1]);
    place(p.x,p.z,-c.angle,0,p.y);cam.position.set(p.x,p.y+1.628,p.z);
    cam.rotation.set(-.103,c.angle,0,'YXZ');cam.fov=61;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 const press=k=>Trips.press(k),advance=t=>{Trips.tick(t);Trips.lens(state.time,t)};
 const hint=()=>$('sessionHint').textContent,data=()=>$('sessionData').textContent;
 async function settle(){
    for(let n=0;n<128&&(Life9.pending||S.session?.busy);n++)await new Promise(r=>setTimeout(r,5));
    check(!Life9.pending&&!S.session?.busy,'结账超时');
    if(Trips.active)advance(.052)
 }
 async function buy(v,reject){
    const key=v.key,item=C.catalog.items[key],wallet=C.profile.cash,count=()=>C.profile.inventory[key]||0,had=count();
    if(!check(S.activate(0,0)&&S.session?.item===v,'点击实物',key))return;
    advance(.059);
    check(data().includes(item.name)&&data().includes(item.price+' 岛币'),'商品价格',key,data());
    if(reject){
       for(let i=0;i<19;i++)press('KeyW');
       press('KeyE');await settle();
       if(check(wallet===C.profile.cash&&had===count()&&/不足|余额|现金/.test(hint()),'余额不足扣款',key,hint()))report.declined++
    }else{
       press('KeyE');press('KeyE');await settle();press('KeyE');await settle();
       if(check(wallet-C.profile.cash===item.price&&count()===had+1&&hint().includes('已放进背包'),
          '漏扣或重复扣款',key,wallet,C.profile.cash,count(),hint())){
          report.receipts++;report.charged+=item.price;
          if(item.energy||item.hunger){
             press('KeyF');await settle();
             if(check(count()===had&&C.profile.cash===wallet-item.price,'用餐数量',key))report.consumed++
          }
       }
    }
    reset()
 }
 // Use the public cabinet buttons for a whole round of each game. The same
 // deterministic exhibit seed identifies the light pattern in either seat.
 function playRound(mode,c){
    if(mode===0){
       let carry=0;
       for(let i=0;i<3;i++){
          const turns=(1+Math.floor(R8.hash(c.seed+1,i+23)*7)+carry)%8;
          for(let n=0;n<turns;n++)press('KeyA');
          carry=turns;press('KeyW')
       }
       advance(.053);
       if(check(hint().includes('校准完成'),'校准星环',c.id,hint()))report.completed++
    }else if(mode===1){
       for(let j=0;j<46;j++)advance(.063);
       for(let i=0;i<3;i++)press(['KeyA','KeyS','KeyD'][Math.floor(3*R8.hash(c.seed+11,i+2))]);
       advance(.053);
       if(check(hint().includes('顺序正确'),'灯阵复现',c.id,hint()))report.completed++
    }else if(mode===2){
       press('Space');
       let next=0;
       for(let n=0;n<530;n++){
          if(next<12&&n*.04>=(444+389*next)/242-.51){press('Space');next++}
          advance(.04)
       }
       if(check(hint().includes('共接到')&&!data().includes('剩余 0'),'飞鱼越浪',c.id,data(),hint()))report.completed++
    }else{
       const film=data();
       Trips.active.tap(0,0);advance(.05);press('KeyD');advance(.05);
       const changed=film!==data();
       press('KeyA');advance(.05);
       if(check(changed&&data()===film&&hint().includes('暂停'),'放映暂停与切换',c.id,data(),hint()))report.completed++
    }
 }
 async function sample({shop:f,ctx:c}){
    const g=new T.Group(),index=f.brand.index;
    try{
       for(const detail of [false,true]){
          const group=R8.group(f.name,g),m=R8.model(group,false);
          GalleriaShops10.draw(c,f,group,m,detail);m.end();GalleriaShops10.seal(c,f,group);
          const body=group.children.find(o=>o.geometry?.attributes.tenantZone10);
          check(body?.geometry.attributes.tenantZone10.count===body?.geometry.attributes.position.count&&
             !!body?.geometry.attributes.position.array.every(Number.isFinite),'材质或顶点',c.id,detail)
       }
       report.styles++;
       const extra=f.food?'/seat':c.kind==='fashion'?'/fit':'';
       for(const id of [f.stock,...(extra?[f.stock+extra]:[])]){
          const table=S.tables.get(id);if(!check(table,'实体柜台登记',id))continue;
          report.groups++;
          for(const v of S.materialize(table)){
             const side=f.play||id!==f.stock;
             move(c,side?f.other:f.stop);
             cam.lookAt(v.x,v.y+S.product(v.key).height*v.scale*.529,v.z);
             cam.updateMatrixWorld();S.render(cam,2);
             const focus=S.point();
             if(!check(focus&&S.selection===v,'实物指向',id,v.key,S.selection?.key))continue;
             report.aims++;
             if(!side&&({0:'shell',4:'breeze',8:'meal',24:'lens'})[index]===v.key||side&&index===28&&v.key==='coffee')
                await buy(v,index===24)
          }
       }
       for(const side of [false,true]){
          move(c,side?f.other:f.stop);discover();interact();
          const want=f.play?(side?'retail10':'galleria10'):!side?'retail10':c.kind==='fashion'?'fitting9':
             c.kind==='culture'||c.kind==='tech'?'galleria10':'rest9';
          if(!check(Trips.active?.kind===want,'店面互动',c.id,side,want,Trips.active?.kind)){reset();continue}
          advance(.064);
          if(want==='galleria10'){
             for(let k=0;k<(f.play?4:1);k++){
                advance(.078);
                if(index===16)playRound(k,c);
                const panel=scene.children.find(o=>o.name==='放映屏 · '+f.name);
                const spot=panel?.position.clone().project(cam);
                if(check(spot&&abs(spot.x)<.02&&abs(spot.y)<.12&&abs(spot.z)<1,'放映屏出画',c.id,k))report.modes++;
                if(f.play)press('KeyC')
             }
          }else if(want==='fitting9'||want==='rest9'&&f.food){
             press(want==='fitting9'?'KeyE':'KeyQ');
             if(check(S.session?.table.id===f.stock+extra,'回到本店柜台',c.id,S.session?.table.id)){
                if(f.food)report.dining++;else report.tryOn++
             }
          }
          reset();
          check(!scene.children.some(o=>o.name==='放映屏 · '+f.name),'退场后机台未释放',c.id)
       }
    }finally{reset();g.traverse(o=>o.geometry?.dispose())}
 }
 try{
    reset();state.seat=0;state.third=false;state.started=true;
    for(const m of malls){
       const own=new Set();
       for(const unit of m.shops){
          const {shop:f,ctx:c}=unit;
          report.shops++;names.add(f.name);
          check(!own.has(f.name),'同一城区店名重复',m.title,f.name);own.add(f.name);
          signs(c,f);walk(c,f);
          const key=f.brand.index,old=chosen.get(key);
          if(!old||c.W>old.ctx.W)chosen.set(key,unit)
       }
       GalleriaLife10.people(m.q,()=>({}),(_id,x,z,_a,y,role)=>{
          if(role==='店员'&&check(clear({x,y,z}),'营业员被遮挡',m.q.key,x,z))report.clerks++;
          return {}
       });
       report.byTown.push([m.q.key,m.shops.length,own.size])
    }
    report.distinctNames=names.size;
    for(const unit of chosen.values())await sample(unit);
    check(report.signs===report.shops&&report.walks===report.shops&&report.stops===report.shops,'覆盖不全');
    check(report.receipts===4&&report.declined===1&&report.consumed===2&&C.profile.cash===cash-report.charged&&
       C.profile.bank===bank,'消费总账',C.profile.cash,report.charged);
    check(report.styles===32&&report.groups===44&&report.aims===132&&report.tryOn===4&&
       report.dining===8&&report.modes===24&&report.completed===4,'体验项目覆盖不全')
 }finally{
    reset();Object.assign(state,flags);place(start.x,start.z,start.yaw,start.pitch,start.y);
    state.nearest=flags.nearest;state.nav=flags.nav;
    cam.position.copy(pos);cam.quaternion.copy(rot);cam.fov=fov;
    cam.updateProjectionMatrix();cam.updateMatrixWorld();S.render(cam,2)
 }
 return report
})()
