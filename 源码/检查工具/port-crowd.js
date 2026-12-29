(()=>{
 const lanes=Crowd10.survey(),invalid=lanes.filter(o=>!o[4]),issues=[],counts=[];
 const c=Object.keys(Portside10.targets).map(k=>{let p=Portside10.targets[k];return [k,p.x,p.y,p.z]});
 c.push(['mall',75,1.9,-298.08],['avenue',21,1.64,-307],['opening',1.523,1.68,-23.619],['postGarden',22.1,1.75,-255.723]);
 for(let id of ['cove10','glaze10','hoodPutt','bread10','bayClub','lakeSail10','lakeGallery10','tide','palm','hoodPantry']){
    const e=entries[id];if(e)c.push([id,e[0],e[2],e[1]])
 }
 let crowdChat=null;
 sound.enabled=false;introDone();state.time=15;IslandClock.send({minutes:840,rate:0},false,true);
 for(let [name,x,y,z] of c){
   place(x,z,0,0,surfaceAt(x,z,y));
   for(let i=0;i<66;i++){
     state.time+=.106;Guests9.update(state.time,.106);Crowd10.update(state.time,.106);
     for(let a of Crowd10.list){
       const o=solidAtFoot(a.x,a.z,a.y,.267,1.82,false);
       if(o&&o.kind!=='seat'||a.z< -220&&Roads9.distance(a.x,a.z)<.66)issues.push(a)
     }
   }
   const list=Crowd10.list;counts.push([name,list.length,Crowd10.close,list.filter(o=>o.speed>0).length,list.filter(o=>hypot(o.x-x,o.z-z,aY(o)-y)<17).length]);
   function aY(o){return o.y}
   if(name==='avenue'){
     const v=list.find(o=>o.kind==='步行'&&o.speed>0&&o.x>11&&o.x<17.9);
     if(v){
       let p=safeSite(v.x+.923,v.z,v.y,false,1.07);
       if(p){
         place(p.x,p.z,Math.atan2(v.x-p.x,p.z-v.z),-.064,p.y);
         Crowd10.update(state.time,.016);
         const at=Crowd10.list.find(a=>a.lane===v.lane);
         if(at){P.yaw=Math.atan2(at.x-P.x,P.z-at.z);Crowd10.update(state.time,0)}
         discover();
         if(state.nearest&&typeof state.nearest.label==='function'&&state.nearest.label().includes('聊聊')){
           const heading=P.yaw,turn=state.nearest;
           P.yaw+=Math.PI;interact();
           if(state.modal||state.nearest||!$('action').hidden)throw Error('街头旅客背身触发');
           P.yaw=heading;Crowd10.update(state.time,0);discover();
           if(state.nearest!==turn)throw Error('转回旅客后未恢复交谈');
           interact();crowdChat=$('heading').textContent;closeSheet()
         }
       }
     }
   }
 }
 return {summary:{all:lanes.length,valid:lanes.length-invalid.length,counts,errors:issues.slice(0,4),crowdChat},invalid,lanes}
})()
