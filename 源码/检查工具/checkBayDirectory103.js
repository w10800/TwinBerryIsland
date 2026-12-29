(()=>{
  const access=BayDirectory103,flags={seat:state.seat,peer:state.peer},start={...P},head=location.hash;
  const prop=Object.getOwnPropertyDescriptor(Citizen,'profile'),old=Citizen.profile;
  const out={failed:[],total:0,public:0,private:0,links:0,partners:0,guestCards:0,rests:0,locked:0,groups:0,visits:0};
  let hotel=null;
  const check=(ok,...detail)=>{if(!ok&&out.failed.length<45)out.failed.push(detail);return !!ok};
  try{
    Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...old,hotel})});
    introDone();stopMotion();state.seat=0;state.peer=null;
    check(!access.openLink('unknown')&&!access.openLink('1,2,3')&&!access.openLink('floor001-clay10-99'),'链接范围');
    check(access.venues.size===32&&access.chapters.size===250&&access.groups.size===7,'分区');
    for(const [id,r] of access.chapters){
       const f=r.floor;let room=null;
       hotel=null;
       const label=r.name+' '+r.floor;
       if(r.card){
         out.private++;check(!access.landing(r),'无卡限制',label);
         hotel={id:r.id,room:String(r.card),until:Citizen.now()-2};
         check(!access.landing(r),'过期房卡',label);
         hotel={id:r.id,room:String(r.card%12+1),until:Citizen.now()+300};
         check(!access.landing(r),'其他房卡',label);
         hotel=null;
         check(access.openLink(id)&&!Resort9.roomHere()&&P.y<5,'前台落点',label);
         out.locked++;
         hotel={id:r.id,room:String(r.card),until:Citizen.now()+480};
         out.guestCards++
       }else out.public++;
       out.total++;
       const p=access.landing(r,0,null);
       if(!check(p,'首席落点',label))continue;
       const q=access.landing(r,1,p);
       if(check(q&&hypot(q.x-p.x,q.z-p.z)>1.205&&abs(q.y-p.y)<.38,'避开同伴',label,p,q))out.partners++;
       if(r.card)check(Resort9.roomHere(p.x,p.y,p.z)?.id===r.id,'房间位置',label);
       check(!solidAtFoot(p.x,p.z,p.y,.274,1.832,false)&&abs(p.y-r.y)<.38,'通行',label,p,r.y);
       if(out.total%17===0||r.card||f===1){
          history.replaceState(null,'','#bay='+id);Lookout.show();out.links++
       }else check(access.visit(id),'前往',label);
       check(abs(P.y-p.y)<.33&&hypot(P.x-p.x,P.z-p.z)<.61,'抵达',label,p,[P.x,P.y,P.z]);
       out.visits++;
       check(!Trips.active,'活动残留',label)
    }
    hotel=null;state.seat=0;warpTo('start',{silent:true});
    Trips.show();$('visitBayLink').click();
    for(const [name,venues] of access.groups){
       const tab=[...document.querySelectorAll('[data-region]')].find(b=>b.dataset.region===name);
       if(!check(tab,'分区标签',name))continue;
       tab.click();out.groups++;
       for(const g of venues){
          const tile=[...document.querySelectorAll('[data-venue]')].find(b=>b.dataset.venue===g.id);
          if(!check(tile,'场馆',g.id))continue;
          tile.click();check($('bayStops').children.length===g.pages.length,'楼层按钮',g.id)
       }
    }
    const search=$('bayFind');search.value='501';search.dispatchEvent(new Event('input'));
    check($('bayStops').textContent.includes('501'),'按房号搜索');
    $('bayAll').click();$('bayBack').click();
    check($('visitBayLink')&&$('moonDatesLink'),'回到手记')
  }finally{
    if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
    Object.defineProperty(Citizen,'profile',prop);Object.assign(state,flags);history.replaceState(null,'',head||'#');
    place(start.x,start.z,start.yaw,start.pitch,start.y)
  }
  return out
})()
