(()=>{
 const old={...P},oldSeat=state.seat,oldStamp=Trips.book.imprints103;
 const out={failed:[],floors:0,pieces:0,views:0,titles:0};
 const ck=(a,...b)=>{if(!a)out.failed.push(b);return a},titles=new Set(),series=new Set();
 try{
   Trips.book.imprints103=0;introDone();clearKeys();state.seat=0;
   for(const p of Arcade10.bookpieces103){
      const a=p.spot, [u,h,v,angle]=p.stamp;
      const y=Arcade10.lots[2].levels[p.floor-1].y;
      let ok=false;
      for(const d of [0,.22,.41,-.13,.589]){
         place(a.x+d*sin(angle),a.z+d*cos(angle),angle+PI,-.165,y);discover();
         if(state.nearest===a&&!solidAtFoot(P.x,P.z,y,.266,1.82,false)){ok=true;break}
      }
      if(!ck(ok,'取阅',p.floor,a.x,a.z,state.nearest?.label))continue;
      interact();
      if(!ck($('choice4')?.textContent.includes('立体藏书票'),'菜单',p.floor)){if(state.modal)closeSheet();continue}
      $('choice4').click();
      const s=Trips.active;
      if(!ck(s?.kind==='arcStudy10','藏书票特写',p.floor))continue;
      for(const side of [0,-.5,.5]){
         s.pan=side;Trips.tick(.02);Trips.lens(state.time,.02);
         const aim=new V(u,h+.297,v).project(cam);
         ck(abs(aim.x)<.014&&abs(aim.y)<.014&&cameraClear(...cam.position.toArray(),.052),'取景',p.floor,side);
         out.views++
      }
      titles.add(s.title);series.add(p.floor);Trips.press('KeyR');Trips.press('KeyR');Trips.tick(.016);
      ck(Trips.book.imprints103&(1<<(p.floor-1)),'印记',p.floor);
      Trips.press('KeyQ');ck(!Trips.active,'归位',p.floor);
      out.pieces++;
   }
   out.titles=titles.size;out.floors=series.size;
   ck(out.floors===18&&out.titles===18&&Trips.book.imprints103===262143,'书局覆盖',out.floors,out.titles,Trips.book.imprints103)
 }finally{
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    if(oldStamp==null)delete Trips.book.imprints103;else Trips.book.imprints103=oldStamp;
    Trips.store();state.seat=oldSeat;
    place(old.x,old.z,old.yaw,old.pitch,old.y)
 }
 return out
})()
