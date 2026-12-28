// Offline acceptance expression. Run in a disposable test scene with no hotel card.
// No charge, service transaction, or change of room ownership is issued.
(()=>{
 const errors=[],levels=Gateway10.levels,rooms=Gateway10.rooms;
 let checks=0,trips=0,fast=0,channels=0,glazing=0,shops=0,displayed=0;
 const close=(a,b,t=.002)=>abs(a-b)<t;
 function verify(valid,key,...data){checks++;if(!valid)errors.push([key,...data])}
 if(Citizen.profile?.hotel||Trips.active||state.ride||state.travel||state.boat||state.modal){
  return JSON.stringify({checks,errors:[['请在未持房卡、步行且已关闭面板的独立测试场景运行']]})
 }
 // Private suites reject a visitor before resolving any individual wall.
 // Inspect the registered wall volumes without changing account state.
 const volume=(x,z,y,r)=>(walls.get(locKey(x,z))||blank).find(
  b=>y<b.top-.012&&y+bodyHeight>b.bottom+.003&&hit(b,x,z,r));
 const before={...P},previous=sound.enabled;
 sound.enabled=false;
 try{
  verify(rooms.length===16&&levels.length===20,'楼层数量');
  for(const [n,y] of levels.entries()){
   const expected=n===0?2:n===1?8.8:n===19?95.2:14.4+4.65*(n-2);
   verify(close(y,expected),'层高',n+1,y);
   for(const x of [-51,-41]){
    verify(close(surfaceAt(x,-85.16,y),y)&&!solidAtFoot(x,-85.16,y),'候梯空间',n+1,x);
   }
  }
  for(const r of rooms){
   const {x,y,z,arrival:a}=r;
   verify(close(y,levels[r.n+1])&&r.code===String(r.n+2)+'01','房号',r.code);
   const clear=headroom(a.x,a.z,y,.02)+bodyHeight-y;
   verify(close(clear,3.412),'套房净高',r.code,clear);
   for(const k of [-1,1]){
    for(const [u,v] of [[3,7.28],[8.1,7.28],[11.58,3.07]]){
     const wall=volume(x+k*u,z+v,y,.025);
     verify(wall?.kind==='shutter','玻璃实体',r.code,u*k,v,wall?.kind);glazing++;
    }
    const top=headroom(x+k*6.91,z+9.63,y,.012)+bodyHeight-y;
    verify(close(top,3.402),'露台顶棚',r.code,k,top)
   }
   for(const v of [-5.7,0,5.38,7.28,8.72,10.56,11.84]){
    verify(!volume(x,z+v,y,.266)&&close(surfaceAt(x,z+v,y),y),'中轴及推拉窗',r.code,v);channels++
   }
   verify(close(headroom(x,z+7.28,y,.02)+bodyHeight-y,3.098),'窗楣净空',r.code);
  }
  for(let i=-12;i<=12;i++){
   const u=i*.957,v=1.7,x=-46+u,z=-76+v,y=95.2+6.783+.068*u+.092*v-.088;
   verify(close(Skins10.support(x,z,y+.04,0,0),y),'天台百叶',i);
   verify(close(Skins10.underside(x,z,y-.61,0,500),y-.383),'天台百叶底',i);
  }
  for(let i=1;i<20;i++){
   const x=-20.82-13.18*i/20,z=-44-16.68*i/20;
   verify(close(Skins10.support(x,z,8.805,0,-100),8.8)&&!solidAtFoot(x,z,8.8),'连桥',i);
  }
  for(const x of [-51,-41]){
   place(x,-85.16,0,-.061,2);
   for(let n=1;n<=20;n++){
    const j=n%20;
    discover();
    verify(state.nearest?.label?.includes('电梯'),'电梯按钮',x,n);
    interact();
    const choice=$('choice'+j);
    if(!choice)throw Error('没有电梯选项 '+x+'/'+(j+1));
    choice.click();
    verify(Lift10.active&&Lift10.state.from===n&&Lift10.state.to===j+1,'电梯行程',x,n,j+1);
    if(n%2===0){Trips.press('KeyE');if(Lift10.state?.fast)fast++}
    let i=0;
    while(Lift10.active&&i++<900)Trips.tick(.047);
    discover();
    verify(!Lift10.active&&close(P.x,x,.21)&&close(P.z,-85.16,.21)&&close(P.y,levels[j],.07)&&
        !solidAtFoot(P.x,P.z,P.y)&&state.nearest?.label?.includes('电梯'),'出梯',x,j+1,P.x,P.y,P.z);
    trips++;
   }
  }
  verify(fast===20,'加速行程',fast);
  // Compare the lettering produced by the original sign painter to
  // each orderable item. Capture only during synchronous canvas paint.
  const signs=[];
  Gateway10.root.updateWorldMatrix(true,true);
  Gateway10.root.traverse(o=>{if(o.material?.map?.name?.endsWith(' · 柜台目录'))signs.push(o)});
  verify(signs.length===5,'菜单数量',signs.length);
  R8.signCache.release();
  for(const t of Shopfront10.tables.values()){
   if(!t.id.startsWith('crescent10_'))continue;
   const match=signs.find(o=>{
      const p=o.getWorldPosition(new V());
      return close(p.x,t.x,.012)&&close(p.z,t.z-2.191,.012)&&close(p.y,t.y+2.425,.012)
   });
   verify(!!match,'菜单位置',t.id);
   if(match){
      const lines=[],ctx=CanvasRenderingContext2D.prototype,paint=ctx.fillText;
      try{
         ctx.fillText=function(word,...args){lines.push(String(word));return paint.call(this,word,...args)};
         match.material.onBeforeRender()
      }finally{ctx.fillText=paint}
      const words=lines.slice(2);
      verify(words.length===t.goods.length*3,'价目行数',t.id,words);
      t.goods.forEach((g,i)=>{
         const item=civicSpec.items[g.key];
         verify(words[i*3+1]===item.name&&words[i*3+2]===String(item.price),'价目表与柜台',t.id,g.key)
      })
   }
   const site=Gateway10.actions.find(a=>abs(a.y-t.y)<.025&&abs(a.x-t.x)<.09&&a.z>t.z+1.5&&a.z<t.z+2.5);
   verify(site,'柜台交互位置',t.id);
   if(!site)continue;
   place(site.x,site.z,0,0,t.y);discover();
   verify(state.nearest===site,'柜台 E',t.id);
   site.fn();$('choice1').click();
   verify(Trips.active?.kind==='retail10'&&Shopfront10.session?.table===t,'查看柜面',t.id);
   const ids=new Set();
   for(const entry of t.goods){
    const q=Shopfront10.session?.item;
    if(!q)break;
    ids.add(q.key);
    verify(q.label&&close(q.y,t.y+1.147)&&Shopfront10.product(q.key).height>0,'柜面模型',t.id,q.key);
    Trips.press('KeyD')
   }
   displayed+=ids.size;shops++;
   verify(ids.size===t.goods.length,'逐件查看',t.id,ids.size);
   if(Trips.active)Trips.leave(true);
  }
  verify(shops===5&&displayed===22,'商品合计',shops,displayed)
 }finally{
  if(state.modal)closeSheet();
  if(Trips.active)Trips.leave(true);
  place(before.x,before.z,before.yaw,before.pitch,before.y);sound.enabled=previous
 }
 return JSON.stringify({checks,rooms:rooms.length,trips,fast,channels,glazing,shops,displayed,errors})
})()
