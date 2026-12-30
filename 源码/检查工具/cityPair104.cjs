'use strict';
// Optional scene in pair.cjs. Both players use normal page controls.
// Run ONLY=city104 node 源码/检查工具/pair.cjs against the disposable room.
const assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
module.exports=async({a,d,btn,screen,until,time,data,pack,session})=>{
 const city=op=>'[data-city="'+op+'"]',house=op=>'[data-house="'+op+'"]';
 const play=op=>'[data-player104="'+op+'"]',bank=op=>'[data-w104="'+op+'"]';
 const open=async p=>{await btn(p,'#help');await btn(p,'[data-command=outing]');await btn(p,'#cityLink104')};
 const wait=(p,selector,timeout=22000)=>p.locator(selector).first().waitFor({state:'visible',timeout});
 const done=(p,selector)=>p.locator(selector).first().waitFor({state:'detached',timeout:23000});
 const sign=async(p,name)=>{
   await btn(p,'#invite');await btn(p,play('register'));
   await p.fill('[name=resident]',name);await p.fill('[name=secret]',randomUUID());
   if(await p.locator('.ps-check input').count())await p.check('.ps-check input');
   await btn(p,'.ps-form button');await wait(p,play('account'));await btn(p,'#close')
 };
 await sign(a,'河港看房甲');await sign(d,'海岸看房乙');
 console.log('城市 · 两端完成登记');
 const western='cab104_river_W_P';
 await open(a);await btn(a,city('view:'+western));await btn(a,city('board'));await wait(a,'#choice0');
 const title=await a.innerText('#heading'),dest=await a.innerText('#choice0');
 assert.match(title,/百川/);console.log('车站',title,dest.replaceAll('\n',' '));await screen(a,'station');
 await btn(a,'#choice0');
 await until(()=>data(d).kind==='car104',12000);
 await until(()=>data(d).mode>=1,195000);await time(750);await screen(a,'ride-up');
 await until(()=>data(d).ready&&data(d).mode===3&&data(d).driver,32000);
 const id=data(d).id,from=data(d).from,to=data(d).to,car=data(d).slot;
 assert.notEqual(from,to);assert(Number.isInteger(car));
 await btn(d,'#help');await btn(d,'[data-command=outing]');await btn(d,'#joinNow');
 await until(()=>data(a).kind==='car104'&&data(a).id===id&&data(d).id===id,16000);
 const q=data(a);assert.equal(q.slot,car);assert.equal(q.to,to);assert.equal(q.from,from);assert.equal(q.route,data(d).route);
 assert.notEqual(q.seat,data(d).seat);assert.equal(q.driver,0);
 const seatGap=()=>Math.hypot(pack.get(a).peer.x-pack.get(d).peer.x,pack.get(a).peer.z-pack.get(d).peer.z);
 await time(258);console.log('同车',id,car,'双席',data(d).seat,q.seat,'席距采样',seatGap().toFixed(3));
 await screen(d,'ride-together');await session(a,'KeyC');await screen(a,'ride-road');
 await until(()=>!data(d).kind&&!data(a).kind,204000);await time(550);
 const gap=seatGap();assert(gap>1.0&&gap<7,'下车同站脚距 '+gap);
 for(const p of [a,d]){
    assert(await p.locator('#exitTrip').isHidden());
    assert(!pack.get(p).peer.boat);assert(!pack.get(p).peer.mode)
 }
 await screen(a,'arrivals');console.log('正常下车，站台两人相距',gap.toFixed(3));
 // A guest who sees a private home cannot visit. No request bodies,
 // passwords, cookies or persistent profile fields enter this test report.
 const id0='home104-step-1-301';
 const select=async p=>{await open(p);await btn(p,city('estate'));await btn(p,house('unit:'+id0))};
 await select(a);await btn(a,house('buyResidence'));await btn(a,house('submit'));await wait(a,house('lockResidence'));
 await btn(a,house('lockResidence'));await btn(a,house('submit'));await wait(a,house('lockResidence'));
 await select(d);
 await d.waitForFunction(()=>document.querySelector('#homes104 .tag104')?.textContent.includes('暂不接待'),null,{timeout:17000});
 assert.equal(await d.locator(house('door')).count(),0);assert.equal(await d.locator(house('buyResidence')).count(),0);
 await screen(d,'locked');
 await btn(a,house('lockResidence'));await btn(a,house('submit'));await wait(a,house('lockResidence'));await wait(d,house('door'));
 await btn(d,house('door'));await btn(a,house('door'));await time(1343);
 const gap2=seatGap();assert(gap2>=1.1&&gap2<4.0,'入户脚距 '+gap2);
 await screen(d,'visiting');console.log('开放后两席到门口，间隔',gap2.toFixed(3));
 await select(a);await btn(a,house('returnResidence'));await btn(a,house('submit'));await wait(a,house('buyResidence'));
 assert.match(await a.innerText(house('money')),/4,000/);
 await btn(a,house('money'));await btn(a,bank('transfer'));await a.fill('#w104amount','27');
 await btn(a,bank('review'));await btn(a,bank('commit'));await done(a,bank('commit'));
 await open(d);await btn(d,city('money'));
 await d.waitForFunction(()=>document.querySelector('#w104')?.innerText.replaceAll(',','').includes('4027'),null,{timeout:21000});
 assert.match((await a.innerText('#w104')).replaceAll(',',''),/3973/);
 await screen(a,'debit');await screen(d,'credit');
 console.log('退房返还，转赠 27，双人合计仍为 8000 岛币。');
 for(const p of [a,d])await btn(p,'#close')
};
