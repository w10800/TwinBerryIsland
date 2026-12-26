(()=>{
 const bad=[];let checks=0;
 const verify=(v,name)=>{checks++;if(!v)bad.push(name)};
 sound.enabled=false;introDone();if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);
 place(4.14,-39.34,0,0,8.8);discover();verify(state.nearest?.label?.includes('酒廊'),'酒廊入口');interact();
 $('choice0').click();const s=Trips.active;verify(s?.title.includes('特调'),'启动');
 function tick(n){for(let i=0;i<n;i++)Trips.tick(1/60)}
 const key=k=>document.querySelector('#sessionButtons [data-key="'+k+'"]').click();
 Trips.press('Space');tick(58);verify(s.step===1&&s.points===0,'过早注入');key('KeyR');verify(s.step===0,'重来');
 for(let i=0;i<3;i++){
  tick([59,46,37][i]);if(i===2)key('Space');else Trips.press('Space');Trips.press('Space');tick(47);verify(s.step===i+1,'单次注入 '+i)
 }
 verify(s.points===100,'得分 '+s.points);
 Trips.lens(state.time,.016);verify(cam.position.z>-41&&cam.position.z<-40,'镜头');
 key('KeyE');verify(!Trips.active&&!blocked(P.x,P.z,P.y),'离开');
 return JSON.stringify({checks,bad})
})()
