(()=>{
 // Town entry locations, physical signs, and the actual transfer menu.
 const out={failed:[],maps:0,views:0,towns:0,stops:0,options:0,signed:0,seen:[]};
 const home={...P},seat=state.seat,peer=state.peer,start=state.started,nav=state.nav;
 const bad=(q,reason,...detail)=>{if(out.failed.length<24)out.failed.push([q.name,reason,...detail])};
 const menus=()=>Array.from(document.querySelectorAll('.outingRows button'));
 const textures=new Set();
 try{
   state.peer=null;state.started=true;clearKeys();
   for(const q of Boroughs10.areas){
     out.towns++;
     const sign=q.near.children.find(v=>v.position===q.board);
     const cards=sign?.children.filter(o=>o.material?.map?.name===q.name&&o.userData.signRange10)||[];
     if(cards.length!==2||cards[0].material.map!==cards[1].material.map)bad(q,'街口正反图版',cards.length);
     else{
       const card=cards[0];
       card.onBeforeRender();
       const map=card.material.map.image;
       if(map.width!==768||map.height!==552||textures.has(map))bad(q,'导览画面',map.width,map.height);
       textures.add(map);out.maps++;
     }
     for(let slot of [0,1]){
       state.seat=slot;
       if(!warpTo(q.id,{silent:true})||blocked(P.x,P.z,P.y))bad(q,'落点',slot);
       const x=q.board.x-P.x,z=q.board.z-P.z;
       // The directory may be visible to the side. No part should block
       // the centre of either player's view on entry to the district.
       for(let dx of [-1.246,0,1.246]){
          const X=x+dx*cos(sign.rotation.y),Z=z-dx*sin(sign.rotation.y);
          const d=X*sin(P.yaw)-Z*cos(P.yaw);
          const cross=X*cos(P.yaw)+Z*sin(P.yaw);
          if(d>0&&abs(cross)<.368*d)bad(q,'导览牌挡住视线',slot,d,cross);
       }
       if(!Boroughs10.forPlayer()?.label?.includes('街区导览'))bad(q,'街口触点',slot);
       out.views++
     }
     Trips.shortcuts[q.id]();
     const menu=menus();
     for(const e of [...(q.civicSites||[]),q.ravine].filter(a=>a?.entry)){
        if(!menu.some(b=>b.querySelector('b')?.textContent===e.title))bad(q,'缺少城市入口',e.title);
        else out.signed++
     }
     if(q.marine){closeSheet();continue}
     if(!menu.some(b=>b.textContent.includes(q.mall.title)))bad(q,'商场导览');
     const bus=menu.filter(b=>b.querySelector('b')?.textContent==='城际观光接驳');
     if(bus.length!==1){bad(q,'接驳入口',bus.length);closeSheet();continue}
     bus[0].click();out.stops++;
     const lines=menus(),routes=Liner100.byTown.get(q.key)||[];
     if(!routes.length||lines.length!==routes.length)bad(q,'路线数量',lines.length,routes.length);
     for(const a of routes){
        const b=lines.find(b=>b.textContent.includes(a.line.code));
        if(!b||!b.textContent.includes(a.to.q.name))bad(q,'终点与线路',a.line.code,a.to.q.name);
        else out.options++
     }
     out.seen.push([q.name,routes.length]);closeSheet()
   }
 }finally{
   if(state.modal)closeSheet();state.seat=seat;state.peer=peer;state.started=start;state.nav=nav;
   place(home.x,home.z,home.yaw,home.pitch,home.y)
 }
 return out
})()
