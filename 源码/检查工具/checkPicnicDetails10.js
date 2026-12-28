(()=>{
 // Read only. Run from districts.cjs with the G21 activity closed.
 const p=MeadowParks10.byId.get('meadowG21');
 const out={failed:[],seats:0,dishes:0,contacts:0,edgeFibres:0,grass:0,samples:0,maxOffset:0};
 if(!p||Trips.active)return {failed:['需要 G21 且当前没有进行中的活动']};
 const find=name=>p.group.getObjectByName(name);
 const sheet=find('丹霞 · 棉毯与软垫'),tray=find('丹霞 · 四味转盘');
 const check=(ok,label)=>{if(!ok)out.failed.push(label)};
 if(!sheet||!tray)return {failed:['没有找到棉毯或转盘']};
 const {geometry:g}=sheet,a=g.attributes.position;
 const n=g.index.count/3;
 check(n>9000&&n<27000,'棉布细分异常');
 check(sheet.material.map?.generateMipmaps&&sheet.material.map?.wrapS===T.RepeatWrapping,'缺少可缩放的纱线纹理');
 check(g.attributes.uv.count===a.count&&g.attributes.normal.count===a.count,'缺少纹理坐标或法线');
 out.clothTriangles=n;
 // Work in park-local coordinates. No visibility toggles, movement or allocation
 // of alternative scene objects. Measure both the undersides and the tops.
 const surfaces=(obj,x,z)=>{
    const hits=[];
    obj.traverse(o=>{
       if(!o.isMesh)return;
       const pos=o.geometry.attributes.position,ix=o.geometry.index;
       if(!ix)return;
       const arr=ix.array;
       for(let i=0;i<arr.length;i+=3){
          const j=arr[i],k=arr[i+1],l=arr[i+2],x0=pos.getX(j),z0=pos.getZ(j);
          const dx=pos.getX(k)-x0,dz=pos.getZ(k)-z0,ex=pos.getX(l)-x0,ez=pos.getZ(l)-z0;
          const det=dx*ez-dz*ex;if(Math.abs(det)<1e-12)continue;
          const u=((x-x0)*ez-(z-z0)*ex)/det,v=((z-z0)*dx-(x-x0)*dz)/det;
          if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)hits.push((1-u-v)*pos.getY(j)+u*pos.getY(k)+v*pos.getY(l))
       }
    });
    return hits.sort((a,b)=>a-b)
 };
 function has(hits,y,label,tol=.0006){
   check(hits.some(h=>Math.abs(h-y)<tol),label+' 应为 '+y);out.contacts++
 }
 const z=-1.35;
 let lo=Infinity,hi=-Infinity;
 for(let i=0;i<a.count;i++){
    const y=a.getY(i),x=a.getX(i),v=a.getZ(i)-z;
    check(Number.isFinite(x+y+v),'非数值顶点');
    if(Math.abs(Math.abs(x)-2.453)<.51&&Math.abs(v)<.53)continue;
    lo=Math.min(y,lo);hi=Math.max(y,hi)
 }
 out.relief=[lo,hi];
 check(lo>.001&&lo<.011&&hi>.029&&hi<.057,'布面悬空或缺少自然起伏');
 for(const s of [-1,1]){
    for(const t of [-1,1]){
       has(surfaces(sheet,3.086*s,z+1.586*t),.009,'角部贴地',.006);
       const x=1.503*s,v=z+.704*t;
       has(surfaces(sheet,x,v),.009,'脚下压痕');
       has(surfaces(p.main,x,v),.009,'桌脚落地')
    }
    const cushion=surfaces(sheet,2.453*s+.072,z);
    check(cushion.filter(h=>Math.abs(h-.009)<.001).length>=2&&cushion.at(-1)>.221,'软垫未落地');
    const x=1.249*s;
    const settings=surfaces(p.close,x,z);
    has(surfaces(p.main,x,z),.542,'桌面');
    for(const y of [.542,.552,.626])has(settings,y,'餐垫与盘心');
    const seat=find('野餐盘 '+(s>0?1:0));
    if(seat){
      const bottom=Math.min(...surfaces(seat,.014,.006));
      check(Math.abs(seat.position.y+bottom-.626)<.0007,'餐点离开盘心');out.seats++
    }
    const cup=surfaces(p.close,s*1.356,z-.648);
    has(cup,.552,'杯底');has(cup,.723,'茶水')
 }
 for(const x of [-2.065,1.924,2.334]){
    has(surfaces(sheet,x,-.069),.009,'篮或瓶底下方压痕');
    has(surfaces(p.close,x,-.069),.009,'篮或瓶底')
 }
 has(surfaces(tray,0,0),.542-tray.position.y,'转盘底部');
 for(let i=0;i<4;i++){
    const x=.481*Math.sin(i*Math.PI/2),v=.481*Math.cos(i*Math.PI/2);
    const q=surfaces(tray,x,v);
    has(q,.098,'转盘上的盘脚');has(q,.136,'转盘上的盘心');
    let foot=0;
    tray.traverse(o=>{
       if(!o.isMesh)return;
       const a=o.geometry.attributes.position;
       for(let k=0;k<a.count;k++){
          if(Math.abs(a.getY(k)-.136)>.0001)continue;
          const r=Math.hypot(a.getX(k)-x,a.getZ(k)-v);
          if(r>.003&&r<.174)foot++
       }
    });
    if(foot>=3)out.dishes++;else out.failed.push('点心没有贴住盘心 '+i)
 }
 let tips=0,med=0;
 p.close.traverse(o=>{
    if(!o.isMesh)return;
    const pos=o.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
       const x=pos.getX(i),y=pos.getY(i),v=Math.abs(pos.getZ(i)-z);
       if(Math.abs(x)>3.17||v<1.64||v>2.09)continue;
       if(v>1.701&&v<1.826&&y>.0016&&y<.0056){out.edgeFibres++;if(v>1.75)tips++;if(v<1.72)med++}
       if(y>.044&&y<.138&&v>1.735)out.grass++
    }
 });
 check(out.edgeFibres>1200&&tips>35&&med>100,'线束未展开或等长');
 check(out.grass>200,'毯边无过渡草');
 check(out.seats===2&&p.info.actions.length===3,'缺少野餐互动');
 for(let i=-12;i<=12;i++)for(const v of [-1.566,-1.213,1.174,1.563]){
    const x=i*.249,point=p.at(x,0,z+v);
    const foot=surfaceAt(point.x,point.z,point.y)-point.y;
    const y=surfaces(sheet,x,z+v)[0];
    out.samples++;out.maxOffset=Math.max(out.maxOffset,Math.abs(foot-y));
    check(Number.isFinite(y)&&foot>.006&&Math.abs(foot-y)<.015,'布面碰撞偏离 '+[i,v])
 }
 return out
})()
