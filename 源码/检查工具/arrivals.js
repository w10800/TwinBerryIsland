(()=>{
  let items=[],bad=[],safe=[];
  for(let seat of [0,1])for(let id of atlasOrder){
   const a=warpSite(id,seat);if(!a){bad.push([seat,id,'NO LAND']);continue}
   let {x,z,y,yaw,pitch}=a;place(x,z,yaw,pitch,y);
   if(blocked(x,z,y))bad.push([seat,id,'blocked']);
   let h=P.y;
   for(let i=0;i<58;i++)seek(.025);
   if(abs(P.y-h)>.14||blocked(P.x,P.z,P.y))bad.push([seat,id,'changed',P.y,h]);
   let pos=entries[id],up=airspace.open(x,z,y);
   discover();
   let nearest=state.nearest&&(typeof state.nearest.label==="function"?state.nearest.label():state.nearest.label)||'';
   items.push([id,seat,+(hypot(x-pos[0],z-pos[1])).toFixed(2),+y.toFixed(2),up?'air':'',nearest])
  }
  return JSON.stringify({total:items.length,bad,first:items.filter(r=>r[1]===0),second:items.filter(r=>r[1]===1&&(!r[4]&&['start','lookout','terrace'].includes(r[0])||r[2]>1.7))})
})()
