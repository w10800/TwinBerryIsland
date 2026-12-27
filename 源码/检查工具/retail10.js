(async()=>{
 // A disposable, offline visitor selects real meshes, then pays from the
 // same place. The catalogue is read only for verifying the receipt.
 if(Citizen.online)throw Error('实物购买验收只能使用独立离线访客档');
 const S=Shopfront10,mall=Mall10,all=Object.keys(civicSpec.items),seen=new Set();
 const start={...P},flags={seat:state.seat,peer:state.peer,nav:state.nav,third:state.third};
 const eye=cam.position.clone(),rot=cam.quaternion.clone(),angle=cam.fov;
 const report={checks:0,tenants:0,addresses:0,models:0,displays:0,priceTags:0,
    shelfBays:0,pointed:0,untouched:0,visits:0,buys:0,declines:0,storage:0,wears:0,failed:[]};
 const check=(ok,...args)=>{report.checks++;if(!ok&&report.failed.length<22)report.failed.push(args);return !!ok};
 const cash=()=>Citizen.profile.cash,amount=k=>Citizen.profile.inventory[k]||0;
 const press=code=>Trips.press(code);
 async function settle(){
   for(let i=0;i<120&&(Life9.pending||S.session?.busy);i++)await new Promise(r=>setTimeout(r,4));
   check(!Life9.pending&&!S.session?.busy,'付款超时');
   if(Trips.active)Trips.tick(.027)
 }
 const object=new V();
 function look(v,dist=1.781,offset=0){
    const model=S.product(v.key);
    const x=v.x+v.s*dist+v.c*offset,z=v.z+v.c*dist-v.s*offset;
    place(x,z,-v.angle,0,v.table.y);state.third=false;
    cam.position.set(x,P.y+1.628,z);cam.fov=65;
    cam.lookAt(v.x,v.y+model.height*v.scale*.529,v.z);
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    check(S.point()===null,'上一场景遗留选中状态',v.table.id);
    S.render(cam,2);
    return !solidAtFoot(x,z,P.y,.26,1.808,false)
 }
 function scene(v){
    Trips.lens(state.time,.016);cam.updateMatrixWorld();
    S.render(cam,2);
    const product=S.product(v.key),item=civicSpec.items[v.key];
    check(!state.modal&&document.body.dataset.activity==='retail10'&&S.session?.item===v,'未在原柜台',v.table.id,v.key);
    check($('sessionData').textContent.includes(item.name)&&$('sessionData').textContent.includes(item.price+' 岛币'),'价格',v.key);
    check(S.root.visible&&S.drawn&&product.detail.every(k=>k.mesh.visible&&k.mesh.count>0),'商品没有显示',v.table.id,v.key);
    check(!v.label||product.tag.mesh.visible&&product.tag.mesh.count>0,'价签没有显示',v.table.id,v.key);
    object.set(v.x,v.y+product.height*v.scale*.453,v.z).project(cam);
    check(abs(object.x)<.114&&abs(object.y)<.228&&abs(object.z)<1,'实物没有入镜',v.key)
 }
 async function testTill(slot,item){
    const b=S.tables.get(slot),v=S.materialize(b).find(p=>p.key===item);
    check(look(v),'付款站位',slot);
    const target=S.point();check(target&&S.selection===v,'准星付款',slot,item);
    target?.fn();
    if(!check(S.session?.item===v,'进入付款',slot,item))return;
    scene(v);
    const price=civicSpec.items[item].price,was=cash(),had=amount(item),s=S.session;
    if(item==='lens'){
      for(let i=0;i<26;i++)press('KeyW');
      check(s.quantity===20&&$('sessionButtons').textContent.includes(String(price*20)),'最高数量与总价');
      press('KeyE');await settle();
      check(cash()===was&&amount(item)===had&&!s.busy&&S.session===s,'不足款错误扣费');
      check(/余额|不足|现金|岛币|不够/.test($('sessionHint').textContent),'金额不足没有显示提示',$('sessionHint').textContent);
      report.declines++;
      for(let i=0;i<23;i++)press('KeyS');
      check(s.quantity===1,'最低数量');Trips.tick(.524)
    }
    if(item==='breeze'){
      press('KeyF');
      check(Trips.active?.kind==='fitting9'&&Trips.active?.preview===item,'实物试穿');
      Trips.tick(.13);Trips.lens(state.time,.016);press('KeyE');
      check(!state.modal&&S.session?.item===v&&cash()===was,'试穿返回柜台');
      report.wears++
    }
    const count=item==='coffee'?2:1;
    if(count===2)press('KeyW');
    const before=S.session;
    press('KeyE');press('KeyE');await settle();press('KeyE');await settle();
    check(cash()===was-price*count&&amount(item)===had+count,'购买数量或重复扣款',item,was,cash(),amount(item));
    check(before===S.session&&$('sessionHint').textContent.includes('已放进背包'),'收款回执',item,$('sessionHint').textContent);
    report.buys++;report.storage+=count;
    if(item==='breeze'){
      const worn=Citizen.profile.wear;
      press('KeyR');await settle();check(Citizen.profile.wear===item,'穿上');
      press('KeyR');await settle();check(Citizen.profile.wear===worn,'换回')
    }
    if(item==='coffee'){
      press('KeyF');await settle();
      check(amount(item)===had+1&&cash()===was-price*count,'使用数量')
    }
    Trips.leave(true)
 }
 try{
   state.peer=null;state.seat=0;clearKeys();stopMotion();
   for(const site of CitySquares10.all)CitySquares10.near(site);
   for(let key of all){
      const model=S.product(key);
      if(check(model?.detail.length&&model.height>.02&&model.height<2.6,'商品模型',key))report.models++;
      for(let b of model.detail)check(b.g.attributes.position.count>=3&&b.g.attributes.position.array.every(Number.isFinite),'模型坐标',key);
      check(model.tag.m.map.image.width>=1024,'价格图集',key)
   }
   for(const b of S.tables.values()){
      const list=S.materialize(b);report.addresses++;
      check(S.materialize(b)===list&&list.length===b.goods.length,'货架索引',b.id);
      for(let v of list){
         report.displays++;seen.add(v.key);
         check(Number.isFinite(v.x+v.z+v.y+v.angle+v.scale)&&v.scale>0&&v.y>=b.y-.37,'陈列高度',b.id,v.key,v.y,b.y);
         if(v.label)report.priceTags++
      }
   }
   check(all.every(k=>seen.has(k)),'无实物',all.filter(k=>!seen.has(k)));
   for(const ad of mall.adverts){
      const key='tideShop_'+ad.n+'_'+ad.slot+'_';
      const branch=mall.places.filter(p=>p.id.startsWith(key));
      report.tenants++;const distinct=new Set();
      for(let spec of branch){
         const rack=S.tables.get(spec.id),list=S.materialize(rack);
         const back=spec.id.includes('rack'),window=spec.id.includes('window');
         for(const v of list)distinct.add(v.key);
         const v=list[Math.floor((list.length-1)/2)];
         let opened=false;
         for(let d of window?[2.33,2.81]:back?[1.67,2.37]:[1.782,1.438]){
            if(!look(v,d))continue;
            const p=S.point();
            if(!p||S.selection!==v)continue;
            report.pointed++;
            if(!check(p.label.includes(civicSpec.items[v.key].name),'准星标签',spec.id,v.key))continue;
            if(report.pointed%2)S.activate(0,0);else p.fn();
            if(S.session?.item!==v)continue;
            scene(v);report.visits++;
            if(back)report.shelfBays++;
            const money=cash();
            Trips.look(.212,-.128);Trips.tick(.133);check(S.session.pan!==0,'旋转实物',spec.id);
            press('KeyD');check(S.session.item.key!==v.key,'切换',spec.id);
            press('KeyA');check(S.session.item.key===v.key,'切回',spec.id);
            Trips.leave(true);check(cash()===money,'仅查看扣费',spec.id);
            opened=true;break
         }
         if(!opened){report.untouched++;check(false,'无法直接选中',spec.id,v.key,S.selection?.key)}
      }
      check(branch.length===7&&ad.range.every(k=>distinct.has(k)),'缺少门店商品',key)
   }
   await testTill('tideShop_0_2_counter','lens');
   await testTill('tideShop_1_0_counter','coffee');
   await testTill('tideShop_0_0_counter','breeze');
 }finally{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   clearKeys();Object.assign(state,flags);place(start.x,start.z,start.yaw,start.pitch,start.y);
   cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=angle;cam.updateProjectionMatrix();cam.updateMatrixWorld();S.render(cam,2)
 }
 return report
})()
