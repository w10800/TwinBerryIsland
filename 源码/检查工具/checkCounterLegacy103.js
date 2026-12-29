(()=>{
 const out={night:0,civic:0,nightRoles:[],civicRoles:[],pool:{},guests:0,points:0,failed:[]};
 const check=(v,...m)=>{if(!v&&out.failed.length<18)out.failed.push(m)};
 if(state.joined||Trips.active||state.modal)return {failed:['请在离线场景中静止验收']};
 const old={...P},mins=IslandClock.minutes,rate=IslandClock.rate,peer=state.peer;
 const market=Lantern9.root;
 // Use only the two existing callbacks. Do not open menus, buy anything,
 // or advance a clock-sensitive player task.
 const lights=Trips.handlers.find(f=>String(f).includes('vendors(t)'));
 const reception=Trips.handlers.find(f=>String(f).includes('staffTick(t)'));
 if(!lights||!reception)return {failed:['未找到原柜台更新器']};
 const q=new V(),seen=new Set();
 function inspect(cluster,x,y,z){
    const underMarket=cluster==='night';let active=0;
    scene.traverse(o=>{
       if(o.userData?.staffRole!=='attendant'||(o.parent===market)!==underMarket)return;
       seen.add(o);
       if(!o.visible)return;
       active++;
       const code=o.userData.station103;
       check(code>0&&code<16,'缺少制服',cluster,o.name,o.position.toArray());
       const skin=o.children.find(q=>q.material?.name==='Peach fuzz');
       check(skin?.morphTargetInfluences[4]>.1,'值班手势',o.name,code);
       check(!!skin&&Lantern9.lighting.has(skin.material),'人像受光',o.name);
       if(!out[cluster+'Roles'].includes(code))out[cluster+'Roles'].push(code);
       if(!skin)return;
       const id=skin.geometry.attributes.skinIndex;o.updateMatrixWorld(true);
       for(let i=0;i<id.count;i+=11){
          if(![6,12].includes(id.getX(i)))continue;
          skin.getVertexPosition(i,q).applyMatrix4(skin.matrixWorld);out.points++;
          for(const w of walls.get(locKey(q.x,q.z))||blank){
             if(w.kind==='clerk'||w.kind==='shopkeeper'||q.y<=w.bottom||q.y>=w.top||!hit(w,q.x,q.z))continue;
             check(false,'值班手部穿设施',cluster,code,o.name,w.kind,o.position.toArray(),q.toArray());
             return
          }
       }
    });
    out[cluster]+=active;
    out.pool[cluster]=Math.max(active,out.pool[cluster]||0);
    if(underMarket)for(const o of market.children)if(o.visible&&o.userData.staffRole==='visitor'){
       out.guests++;check(!o.userData.station103,'食客误穿工服',o.name)
    }
 }
 try{
   state.peer=null;IslandClock.send({minutes:1122,rate:0},false,true);
   const rows=[[938,1.796,-507],[938,1.796,-493],[970,1.796,-507],[970,1.796,-493],[1002,1.796,-507],[1002,1.796,-493]];
   const steps=[[-74,1.9,-451],[-48,1.9,-451],[68,1.9,-451],[95,1.9,-451],[-101,1.9,-317],
      [-40,1.9,-318],[-30,1.9,-318]];
   for(const [key,list,f] of [['night',rows,lights],['civic',steps,reception]]){
      for(const [x,y,z] of list){
         Object.assign(P,{x,y,z});
         for(let i=0;i<3;i++){
            const t=state.time+1.23*i;f(t,.027);inspect(key,x,y,z)
         }
      }
   }
   check(out.pool.night<=4&&out.pool.civic<=3&&seen.size<=7,'重复雇员',seen.size);
   for(const k of [11,9,3,5,2])check(out.nightRoles.includes(k),'档口行业',k);
   for(const k of [7,11,4,13])check(out.civicRoles.includes(k),'市民服务岗位',k);
   check(out.points>8000,'采样不足',out.points)
 }finally{
    Object.assign(P,old);state.peer=peer;
    IslandClock.send({minutes:mins,rate},false,true);lights(state.time,0);reception(state.time,0)
 }
 return out
})()
