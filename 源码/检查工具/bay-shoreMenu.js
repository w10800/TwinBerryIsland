(async()=>{
 const bad=[],checks=[],me=()=>Citizen.profile;const check=(v,key)=>v?checks.push(key):bad.push(key);
 const wait=()=>new Promise(done=>setTimeout(done,50));
 const at=(x,z,y)=>{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();place(x,z,0,0,y);discover();interact()};
 sound.enabled=false;introDone();await wait();
 at(-28.486,-103.414,7.4);
 let start=me().cash;
 check($('choice0')?.textContent.includes('芳疗'),'芳疗选单');$('choice0')?.click();await wait();
 check(me().cash===start-Citizen.catalog.services.wellness.price&&Trips.active?.title.includes('芳疗'),'芳疗扣款和理疗休息');
 Trips.press('KeyE');check(!Trips.active&&!blocked(P.x,P.z,P.y),'结束芳疗');
 at(-28.486,-103.414,7.4);start=me().cash;$('choice1')?.click();
 check(me().cash===start&&!!Trips.active,'免费静坐');Trips.press('KeyE');
 at(-26.321,-110.373,2);
 async function purchase(key){
   const ok=!!Shopfront10.session&&!state.modal&&Shopfront10.selection.key===key;
   check(ok,'柜面挑选 '+key);if(!ok)return;
   const had=me().inventory[key]||0,amount=me().cash;
   Trips.press('KeyE');await wait();
   check(me().cash===amount-Citizen.catalog.items[key].price&&me().inventory[key]===had+1,'实物入包 '+key);
   Trips.leave(true)
 }
 await purchase('cake');
 at(-10.682,-88,2);$('choice3')?.click();
 at(-6.185,-88.93,2);await purchase('flowers');
 at(-24.131,-113.659,12.8);$('choice0')?.click();check(!!Trips.active,'屋顶坐席');Trips.press('KeyE');
 at(-24.131,-113.659,12.8);$('choice1')?.click();check(!!state.modal,'屋顶时间设置');if(state.modal)closeSheet();
 return JSON.stringify({checks,bad})
})()
