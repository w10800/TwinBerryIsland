// In the assembled game's own scope, evaluate this expression on an idle
// single-player test save. No purchases, screenshots, clock changes or writes.
// This file is NOT a build module. Return value is a serializable report.
(()=>{
 if(Trips.active||state.ride||state.modal||state.boat||state.joined||state.travel||state.airborne||dialogueNPC)
   throw Error('请在单机测试场景静止、关闭面板以后运行。');
 const before={...P},nav=state.nav,near=state.nearest;
 const lots=JadeWest10.lots.filter(l=>l.group==='C'||l.group==='D');
 const report={failed:[],lots:[],segments:0};
 try{
   if(lots.length!==13)report.failed.push(['地块数',lots.length]);
   for(const lot of lots){
    const {id,at}=lot,s=lot.group==='D'?1:-1;
    const record={id,routes:[],actions:[]};report.lots.push(record);
    const local=(p)=>{
       const c=Math.cos(lot.a),a=Math.sin(lot.a);
       return [c*(p.x-lot.x)-a*(p.z-lot.z),p.y-lot.y,a*(p.x-lot.x)+c*(p.z-lot.z)]
    };
    const actions=acts.filter(q=>{
       const [x,y,z]=local(q);
       return Math.abs(x)<lot.w/2&&y>-.09&&y<8&&Math.abs(z)<lot.d/2&&typeof q.label==='string'&&/挑选|观景阳台|坐下看景|三折长卷|陶盘|读书会|画家套间|相机台|经纬台|星环|兰台|山花|松烟火塘|蕨泉|临星茶席|日照实验/.test(q.label)
    });
    const begin=()=>{
      clearKeys();
      const p=at(0,0,lot.d/2);
      place(p.x,p.z,-lot.a,0,p.y);
      if(solidAtFoot(P.x,P.z,P.y))report.failed.push([id,'入口占用'])
    };
    const go=(x,z,h=.026)=>{
       const target=at(x,h,z),distance=()=>Math.hypot(target.x-P.x,target.z-P.z);
       const start=local(P),limit=Math.ceil((distance()+4)*16);
       keys.add('KeyW');
       for(let i=0;i<limit&&distance()>.314;i++){
          P.yaw=Math.atan2(target.x-P.x,P.z-target.z);seek(1/60)
       }
       clearKeys();for(let j=0;j<24;j++)seek(1/60);
       report.segments++;
       const good=distance()<.46&&Math.abs(P.y-target.y)<.091&&!state.airborne&&!solidAtFoot(P.x,P.z,P.y);
       const trace=[start,[x,h,z],local(P),good];
       record.routes.push(trace);
       if(!good){report.failed.push([id,'步行',trace]);throw Error('停止这段路径')}
    };
    const run=fn=>{try{begin();fn()}catch(e){if(!String(e.message).includes('停止这段路径'))report.failed.push([id,e.message])}};
    run(()=>{go(0,7);go(0,4);go(0,0);go(0,lot.d/2,0)});
    const H=4.18;
    const up=()=>{
       go(0,5.24);
       if(s>0){go(9.42,5.24);go(9.42,-5.442);go(7.631,-5.442)}
       else go(7.631,5.24);
       go(7.631,s*4.692,H)
    };
    if(!actions.some(q=>q.label.includes('挑选'))||actions.length<2)report.failed.push([id,'缺少柜台或活动',actions.length]);
    if(actions.some(q=>local(q)[1]>4)){
       run(()=>{up();go(0,s*4.622,H);go(0,s*8.7,H);go(0,s*4.622,H);go(7.631,s*4.62,H);go(7.631,-5.44*s)})
    }
    for(let a of actions)run(()=>{
       let [x,h,z]=local(a);
       if(h>4){
         up();go(x,s*(id==='jwC4'?4.818:4.727),H);go(x,z,H)
       }else{
         go(0,4);
         if(a.label==='坐下看景'){go(0,-2.78);go(x,-2.78);go(x,z)}
         else{go(0,z);if(Math.abs(x)>.01)go(x,z)}
       }
       const ok=Math.hypot(P.x-a.x,P.y-a.y,P.z-a.z)<a.range&&(!a.when||a.when());
       record.actions.push([a.label,ok]);if(!ok)report.failed.push([id,'未进入互动范围',a.label])
    })
   }
 }finally{
   clearKeys();place(before.x,before.z,before.yaw,before.pitch,before.y);state.nav=nav;state.nearest=near;
 }
 return report
})()
