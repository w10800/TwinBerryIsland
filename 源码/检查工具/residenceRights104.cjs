// Offline regression for apartment doors, access changes, return locations and refunds.
// Run from the extracted game: node 源码/检查工具/residenceRights104.cjs [release directory]
// OUT saves the JSON report. CHROME_BIN selects Chromium. CHECK_ONLY=1 skips the browser.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const vm = require('node:vm');

// Executed in the temporary game's closure. The player uses the ordinary account
// forms. The second session runs the same Citizen module against the same save.
async function residenceTest104(newAccountSession){
 'use strict';
 const C=Citizen,R=Residence104,H=Homes104,L=HomeList104;
 const out={suite:'residenceRights104',events:[],contacts:[],failures:[],steps:0,rides:0,prompts:0};
 const tag=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
 const A={role:'A',name:'听潮'+tag().slice(0,8),secret:tag()},B={role:'B',name:'看海'+tag().slice(0,8),secret:tag()};
 const u=H.get('home104-fruit-1-1201'),b=H.building(u.plotId),top=b.levels.at(-1),below=b.levels.at(-2);
 const adjacent=top.units.find(o=>o.id!==u.id),other=below.units.find(o=>o.hand===u.hand);
 const actor=()=>C.profile.guest?'guest':C.profile.id===A.id?'A':C.profile.id===B.id?'B':'unknown';
 const deed=()=>C.deeds[u.id];
 const money=(p=C.profile)=>[p.cash,p.bank],same=(p,q)=>JSON.stringify(p)===JSON.stringify(q);
 const round=x=>+x.toFixed(4);
 const pose=()=>[P.x,P.y,P.z].map(round);
 const loc=()=>H.locate(P);
 const event=(what,more={})=>out.events.push({what,actor:actor(),funds:money(),unit:loc()?.unit?.id||null,floor:loc()?.level?.floor||null,...more});
 const $q=s=>document.querySelector(s);
 const expect=(ok,reason)=>{if(!ok)throw Error(reason)};
 let phase='setup',owner=null;
 const problem=(reason,extra={})=>out.failures.push({phase,actor:actor(),reason,at:pose(),...extra});
 const check=(ok,reason,extra)=>{if(!ok)problem(reason,extra)};
 async function wait(fn,reason){
   const end=performance.now()+18000;
   while(!fn()){
     if(performance.now()>end)throw Error(reason);
     await new Promise(done=>setTimeout(done,15));
   }
 }
 async function success(request,reason){
   const response=await request;
   expect(response?.ok,reason+' '+(response?.code||'failed'));
 }
 function button(key){
   const el=$q('#homes104 [data-house="'+key+'"]');
   expect(el&&!el.disabled,'button unavailable '+key);el.click()
 }
 function choice(text){
   const el=[...document.querySelectorAll('#sheet .outingRows button')].find(e=>e.querySelector('b')?.textContent.trim()===text);
   expect(el&&!el.disabled,'menu item '+text);el.click()
 }
 async function login(mode,a){
   phase=mode+' '+a.role;
   const id=C.profile.id,before=money();
   expect(Player104.open(mode),'account sheet');
   const form=$q('#pass104 form');
   expect(form&&form.elements.resident&&form.elements.secret,'account form');
   form.elements.resident.value=a.name;form.elements.secret.value=a.secret;
   form.requestSubmit();
   await wait(()=>!Life9.pending&&!C.profile.guest&&C.profile.name===a.name&&$q('#heading').textContent==='我的名片','account session not ready');
   if(mode==='register'){
     expect(id===C.profile.id&&same(before,money()),'guest progress not preserved');
     a.id=C.profile.id;a.before=money();
   }
   expect(C.ready&&C.profile.id===a.id,'wrong account in foreground');
   closeSheet();event(phase);
 }
 async function logout(){
   phase='exit '+actor();
   expect(Player104.open('logout'),'sign-out page');
   const confirm=$q('#pass104 [data-player104="confirm"]');expect(confirm,'sign-out confirmation');confirm.click();
   await wait(()=>C.profile.guest&&!Life9.pending&&$q('#heading').textContent==='我的名片','sign-out failed');
   closeSheet();event(phase);
 }
 const prompt=label=>{
   H.update(state.time,.04);discover();const a=state.nearest;
   expect(a&&a.label===label&&Interaction10.valid(a),'expected '+label+'; got '+(a?.label||'no prompt'));
   out.prompts++;return a
 };
 function use(label){prompt(label);interact()}
 function walk(points,stair=false){
   for(const [x,z,h=0] of points){
     const f=loc()?.level;
     expect(f,'outside apartment building');
     line(L.point(b,x,f.h+h,z),stair);
   }
 }
 function line(p,stair=false){
   const dx=p.x-P.x,dz=p.z-P.z,a={...P},n=Math.ceil(Math.hypot(dx,dz)/.065);
   if(n)P.yaw=Math.atan2(dx,-dz);
   for(let j=1;j<=n;j++){
     const x=a.x+dx*j/n,z=a.z+dz*j/n,old=P.y;
     expect(permitted9(x,old,z),'ordinary route denied');
     riseAndFall(1/112);
     if(!traverseGround(x,z)){
       const wall=solidAtFoot(x,z,P.y);
       throw Error('blocked '+[round(x),round(P.y),round(z),wall?.kind||wall||'step'].join(' '));
     }
     expect(grounded&&!state.airborne&&Math.abs(P.y-old)<.24&&Math.hypot(P.x-x,P.z-z)<.002,'unsteady walking');
     out.steps++;
   }
   expect(Math.abs(P.y-p.y)<(stair?.035:.10),'wrong foot level');
   H.update(state.time,.035);
 }
 function lift(to){
   const from=loc().level;
   use('乘电梯 · '+from.floor+'F');
   const row=document.querySelectorAll('#sheet .outingRows button')[to.floor-1];
   expect(row?.querySelector('b').textContent.startsWith(to.floor+'F'),'floor not offered');
   row.click();const ride=Trips.active;
   expect(ride?.kind==='lift10'&&ride.from===from.floor&&ride.to===to.floor,'elevator rejected');
   for(let i=0;i<660&&Trips.active;i++){
      Trips.tick(.041);if(i%24===0)H.update();
   }
   H.update();
   expect(!Trips.active&&ride.finished&&!ride.returning&&Math.hypot(P.x-to.x,P.y-to.y,P.z-to.z)<.025,'elevator exit');
   out.rides++;
 }
 function arrive(){
   phase=actor()+' enter building';
   expect(H.approach(b.id),'front plaza');
   line(b.arrival);prompt('本栋看房导览');line(b.levels[0]);lift(top);event(phase)
 }
 function outer(k=-1){walk([[0,.23],[k*1.315,.23]])}
 function landing(){walk([[0,.23],[0,-1.23]])}
 function info(unit){
   const k=unit.hand;walk([[k*2.61,.23],[k*3.432,.13]]);
   expect(loc()?.unit?.id===unit.id,'wrong apartment');
   use(unit.number+' · 看房资料');choice('购房中心');
   expect(state.modal==='residence104'&&$q('#homes104 h3').textContent===unit.name,'wrong listing');
 }
 function checkPlan(){
   const name=()=>$q('#homes104 .floor104').getAttribute('aria-label');
   expect(name().includes('入户层'),'entry plan');
   button('floor');expect(name().includes('阁楼书房'),'loft plan');
   button('floor');expect(name().includes('入户层'),'return to entry plan');
 }
 async function submit(op,done){
   button(op);
   expect($q('#homes104 .verify104')&&$q('#homes104 [data-house="submit"]'),'missing confirmation');
   button('submit');
   await wait(()=>!$q('#homes104 .verify104')&&$q('#homes104 [role=status]'),'missing transaction result');
   expect(done(),'account or property state after '+op);
   event(phase,{status:R.status(u)});
 }
 function shutAndOpen(unit){
   const k=unit.hand;phase=actor()+' door cycle '+unit.number;
   use('合上'+unit.number+' 入户门');H.update();
   const p=unit.door;
   expect(solidAtFoot(p.x,p.z,p.y)?.kind==='door','unlatched manual door');
   contact(unit,'door');
   walk([[k*1.315,.23]]);use('拉开'+unit.number+' 入户门');H.update();
   expect(!solidAtFoot(p.x,p.z,p.y),'manual door remains shut');
   event(phase)
 }
 // A normal approach from outside. Stop at the first failed step. Never place
 // an avatar across a closed panel, and leave the game's own ACL intact.
 function contact(unit,type){
   const k=unit.hand,f=loc().level;
   let denied=false;
   for(let j=1;j<=35;j++){
     const p=L.point(b,k*(1.315+j*.02),f.h,.23);
     riseAndFall(1/120);
     if(!traverseGround(p.x,p.z)){
       const hit=solidAtFoot(p.x,p.z,P.y);
       denied=hit===type||hit?.kind===type||type==='private'&&hit?.kind==='door';
       break;
     }
     expect(!loc()?.unit,'closed entry admitted a visitor');
   }
   const distance=Math.abs(L.local(b,P)[0]-k*1.9);
   out.contacts.push({role:actor(),type,denied,clearanceMM:Math.round(distance*1000),at:pose()});
   expect(denied&&!loc()?.unit,'expected a closed '+type+' door');
   check(distance>=bodyRadius-.003,'body overlaps closed panel',{type,clearanceMM:Math.round(distance*1000)});
 }
 const spine=k=>[[k*2.6,.23],[k*3.04,.23],[k*3.04,3.81]];
 function balcony(unit,stay=false){
   const k=unit.hand;
   phase=actor()+' balcony '+unit.number;
   const path=[...spine(k),[k*3.04,4.48],[k*4.78,4.48],[k*4.78,5.81],[k*7.08,5.806]];
   walk(path);expect(loc()?.unit?.id===unit.id,'wrong balcony');use('在阳台看风景');
   expect(Trips.active?.kind==='rest9','balcony seat');event(phase);
   if(stay)return;
   interact();expect(!Trips.active,'stand from balcony');
   walk([...path.slice(0,-1).reverse(),[k*1.315,.23]]);
 }
 function study(unit,stay=false){
   const k=unit.hand;
   phase=actor()+' loft '+unit.number;
   const path=[...spine(k),[k*8.95,3.81],[k*8.95,3.348]];
   walk(path);
   const stairs=[[k*8.95,-3.611,3.25],[k*5.674,-3.611,3.25],[k*5.674,-4.963,3.25],[k*3.782,-4.963,3.25]];
   walk(stairs,true);
   expect(loc()?.unit?.id===unit.id&&loc().loft,'loft location');
   use('靠窗读书');expect(Trips.active?.kind==='rest9','reading chair');
   event(phase);if(stay)return;
   interact();walk([...stairs.slice(0,-1).reverse(),path.at(-1)],true);
   walk([...path.slice(0,-1).reverse(),[k*1.315,.23]]);
 }
 async function reception(isPrivate,where){
   phase='A changes reception '+where;
   await success(owner.refresh(),'owner refresh');
   expect(owner.profile.id===A.id&&actor()==='B','independent sessions');
   const before=money(owner.profile);
   await success(owner.act('lockResidence',{id:u.id,private:isPrivate,revision:owner.profile.revision}),'reception');
   await success(C.refresh(),'visitor refresh');H.update();H.update();
   expect(deed()?.private===isPrivate&&R.canVisit(u)!==isPrivate,'reception not synced');
   expect(same(before,money(owner.profile))&&same(money(),B.before),'access charged either player');
   if(isPrivate){
     expect(!Trips.active&&!loc()?.unit&&loc()?.level?.floor===top.floor,'visitor not returned to common area');
     expect(!solidAtFoot(P.x,P.z,P.y)&&permitted9(P.x,P.y,P.z)&&Math.abs(walkSupport10(P.x,P.z,P.y,bodyRadius)-P.y)<.025,'unsafe return');
   }
   event(phase,{private:isPrivate,at:pose()})
 }
 try{
   expect(location.protocol==='file:'&&/[/]city104-check-[^/]+[/]game\.html$/.test(location.pathname),'temporary field page required');
   expect(!C.online&&!state.joined&&C.ready&&C.persistent&&C.profile.guest&&C.profile.id===1&&
     Object.keys(C.deeds).length===0&&C.profile.ledger.length===1,'fresh local guest required');
   expect(u.loft&&u.hand===-1&&u.price>C.profile.cash&&u.price<C.profile.cash+C.profile.bank&&other.hand===-1,'expected mixed-payment loft');
   out.target={id:u.id,name:u.name,price:u.price,adjacent:adjacent.id,below:other.id};
   if(state.modal)closeSheet();
   sound.enabled=false;clearKeys();introDone();state.hud=false;$('hud').hidden=true;
   state.third=false;state.localAvatar=false;state.seat=0;forcedView=null;state.started=true;
   glassLens.setMode('off');glassLens.setZoom(1);cam.clearViewOffset();optics.focus(0,0);
   cam.aspect=innerWidth/innerHeight;cam.near=.085;cam.fov=61;
   ren.setPixelRatio(1);ren.setSize(innerWidth,innerHeight,false);
   fxPreference='high';IslandClock.send({minutes:851,rate:0},false,true);
   IslandClock.tick(performance.now(),.165);IslandClock.light(16);state.time=16;optics.reset();
   await login('register',B);await logout();await login('register',A);
   expect(A.id!==B.id,'accounts must be distinct');
   arrive();outer();shutAndOpen(u);info(u);checkPlan();
   phase='cancel buy';button('buyResidence');button('cancel');expect(!deed()&&same(A.before,money()),'cancel changed state');
   phase='A buys';await submit('buyResidence',()=>deed()?.owner===A.id&&!deed().private&&deed().price===u.price);
   const paid=[0,A.before[0]+A.before[1]-u.price];
   expect(same(money(),paid)&&C.profile.ledger[0].delta===-A.before[0]&&C.profile.ledger[0].bankDelta===A.before[0]-u.price,'mixed debit');
   phase='A pauses visits';await submit('lockResidence',()=>deed()?.private&&R.canVisit(u)&&same(money(),paid));
   closeSheet();walk([[-2.61,.23],[-1.315,.23]]);study(u);balcony(u);landing();
   await logout();await login('login',B);
   owner=newAccountSession();
   await success(owner.init(),'second local client');
   await success(owner.login(A.name,A.secret),'owner login');
   expect(owner.profile.id===A.id&&actor()==='B'&&same(money(owner.profile),paid),'account split');
   arrive();outer();
   phase='B at private entrance';
   expect(!R.canVisit(u)&&R.canVisit(adjacent)&&R.canVisit(other),'privacy leaked to neighbours');
   use('暂不接待 · '+u.number+' 入户门');
   expect(state.modal==='residence104'&&!$q('#homes104 [data-house="door"]')&&!$q('#homes104 [data-house="buyResidence"]'),'private listing actions');
   closeSheet();contact(u,'private');event(phase);landing();
   outer(1);shutAndOpen(adjacent);balcony(adjacent);study(adjacent);landing();
   lift(below);outer();shutAndOpen(other);balcony(other);landing();lift(top);
   await reception(false,'open for B');outer();shutAndOpen(u);balcony(u,true);
   await reception(true,'balcony seat');
   await reception(false,'reopen after balcony');outer();study(u,true);
   await reception(true,'loft reading chair');
   await reception(false,'open for departure');outer();study(u);balcony(u);landing();
   lift(b.levels[0]);line(b.arrival);line(b.front);event('B left by front door');
   expect(same(money(),B.before)&&C.profile.ledger.length===1,'visitor balance or ledger changed');
   await success(owner.logout(),'owner session exit');await logout();await login('login',A);
   expect(same(money(),paid)&&deed()?.owner===A.id,'owner re-login');
   arrive();outer();info(u);
   phase='cancel return';button('returnResidence');button('cancel');
   expect(deed()?.owner===A.id&&same(money(),paid),'cancel return changed state');
   phase='A returns';await submit('returnResidence',()=>!deed()&&same(money(),A.before));
   expect(C.profile.ledger[0].delta===A.before[0]&&C.profile.ledger[0].bankDelta===u.price-A.before[0],'refund not split correctly');
   expect($q('#homes104 [data-house="buyResidence"]')&&R.status(u)==='可购','property not released');
   closeSheet();walk([[-2.61,.23],[-1.315,.23]]);landing();lift(b.levels[0]);line(b.arrival);line(b.front);
   out.balances={before:A.before,paid,refund:money(),visitor:B.before};
   await logout();await login('login',B);
   expect(!deed()&&R.canVisit(u)&&same(money(),B.before),'stale visitor listing');
   await logout();out.complete=true;
 }catch(e){problem(e.message||'unexpected exception')}
 finally{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   out.ok=!!out.complete&&!out.failures.length;
 }
 return out;
}

// Build only the disposable page. A stale game cannot be tested against a
// different account implementation, even when an alternate HTML is selected.
function prepare(root) {
  const src = path.join(root, '源码');
  const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const client = read(path.join(src, 'citizen.js')).trim();
  const html = read(process.env.HTML ? path.resolve(process.env.HTML) : path.join(root, '双莓岛_一起度假.html'));
  const end = '})();</script></body>';
  assert(client.includes('const Citizen=') && html.includes(client),
    '游戏单页和源码/citizen.js 不一致，请先用同版源码重建游戏。');
  for (const marker of [end, 'network();', 'requestAnimationFrame(run);']) {
    assert(html.indexOf(marker) >= 0 && html.indexOf(marker) === html.lastIndexOf(marker),
      '无法唯一定位启动代码 ' + marker);
  }
  const hook = [
    ';window.checkApartmentRights104=()=>(',
    residenceTest104.toString(),
    ')(()=>{',
    client,
    'return Citizen;',
    '});'
  ].join('\n');
  assert(!/<\/script\s*>/i.test(hook), '脚本包含未转义的结束标签。');
  new vm.Script(hook);
  return html.replace('network();', '').replace('requestAnimationFrame(run);', '')
    .replace(end, () => hook + '\n' + end);
}

async function main() {
  const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
  const src = path.join(root, '源码');
  let html = prepare(root);
  if (process.env.CHECK_ONLY === '1') {
    console.log('房产自测脚本装配通过，未启动浏览器。');
    return;
  }
  const paths = [__dirname, path.join(src, '检查工具'), path.join(src, '光照工具'), process.cwd()];
  const {chromium} = require(require.resolve('playwright', {paths}));
  const launch = require(path.join(src, '检查工具', 'launchCheck10.cjs'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'city104-check-'));
  const file = path.join(dir, 'game.html');
  let browser;
  try {
    fs.writeFileSync(file, html, {flag:'wx'});
    html = null;
    browser = await launch(chromium, {
      headless:true, executablePath:process.env.CHROME_BIN || undefined,
      args:['--disable-background-networking','--disable-background-timer-throttling',
        '--no-first-run','--disable-renderer-backgrounding']
    });
    const page = await browser.newPage({
      offline:true, serviceWorkers:'block', viewport:{width:1320,height:743}, deviceScaleFactor:1
    });
    const errors=[];
    page.on('pageerror', e=>errors.push(e.message.slice(0,200)));
    page.on('console', m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
    page.on('request', r=>{if(/^https?:/.test(r.url()))errors.push('意外的外部请求')});
    await page.goto(pathToFileURL(file).href,{waitUntil:'commit',timeout:340000});
    await page.waitForFunction(()=>document.body?.dataset.ready==='true'||
      document.getElementById('err')?.hidden===false,null,{timeout:380000});
    assert(await page.evaluate(()=>document.body.dataset.ready==='true'), '游戏启动失败');
    assert.deepEqual(errors,[]);
    const report=await page.evaluate(()=>window.checkApartmentRights104());
    report.browserErrors=errors;
    if (errors.length) report.ok=false;
    if (process.env.OUT) {
      fs.mkdirSync(process.env.OUT,{recursive:true});
      fs.writeFileSync(path.join(process.env.OUT,'residenceRights104.json'),JSON.stringify(report,null,2));
    }
    if (!report.ok) throw Error(JSON.stringify({failures:report.failures,errors}).slice(0,1800));
    console.log(report.target.name, '登记、购房、开闭门、接待与退款检查通过。',
      report.events.length,'项记录，',report.steps,'步，',report.rides,'次乘梯。');
    console.log('钱包和活期余额变化', report.balances);
  } finally {
    try {await browser?.close()}
    finally {fs.rmSync(file,{force:true});fs.rmdirSync(dir)}
  }
}
if (require.main===module) main().catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={prepare};
