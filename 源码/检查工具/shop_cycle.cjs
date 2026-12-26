// Run a paid workshop and an automatic sale in real time on a fresh save.
// Only this disposable build gets a read-only probe. All inputs use the UI.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const src=path.join(__dirname,'..'),catalog=JSON.parse(fs.readFileSync(path.join(src,'civic.json'),'utf8'));
const input=path.resolve(src,'../双莓岛_一起度假.html');
const end='})();</script></body>';
const probe=()=>{
 const slot='B02',shop=Land9.current(slot),unit=Land9.buildings.get(slot),factory=Land9.current('C05');
 const lease=Commons9.leases.get(slot);
 const actor=unit?.visitor?.actor,loc=unit?.visitor?.rig?.position;
 return {cash:Citizen.profile.cash,items:Citizen.profile.inventory,shop:shop?.id,version:shop?.designRev,
   counters:unit?.unit.actions.filter(i=>i.key==='shop').length,bodies:unit?.unit.boxes.length,
   active:lease.undo.length,temporary:Land9.ids[slot].empty.visible,
   route:unit?.route,actor:!!actor?.visible,where:loc?[loc.x,loc.z]:null,
   stock:shop?.stock,sold:shop?.sold,earnings:shop?.earnings,product:shop?.product,
   batch:factory?.batch?.item,ready:!!factory&&!factory.batch,modal:state.modal,
   error:$('err').hidden?'':$('err').textContent}
};
async function main(){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'twinberry-cycle-'));
 let browser;
 try{
  const html=fs.readFileSync(input,'utf8');assert.equal(html.split(end).length,2);
  const test=path.join(tmp,'game.html');
  fs.writeFileSync(test,html.replace(end,()=>'\n;window.cycle9='+probe.toString()+';\n'+end));
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||
    (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
    args:['--disable-background-networking','--no-first-run']});
  const p=await browser.newPage({viewport:{width:1320,height:803}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-220))});
  p.setDefaultTimeout(22000);
  const click=selector=>p.locator(selector).first().click();
  const state=()=>p.evaluate(()=>window.cycle9());
  const wait=async (cond,timeout=18000)=>{
    const t=Date.now();
    while(Date.now()-t<timeout){
     const x=await state();assert.equal(x.error,'');if(cond(x))return x;
     await p.waitForTimeout(170)
    }
    throw Error('等待超时 '+cond+' '+JSON.stringify(await state()))
  };
  const lot=async (kind,id)=>{
    if(await p.locator('#shade:visible').count())await click('#close');
    await click('#civil');await click('[data-tab9="land"]');await click('[data-zone9="'+kind+'"]');
    await click('[data-parcel="'+id+'"]')
  };
  const capture=async name=>{
   if(!process.env.OUT)return;
   fs.mkdirSync(process.env.OUT,{recursive:true});
   await p.screenshot({path:path.join(process.env.OUT,name+'.jpg'),quality:92})
  };
  await p.goto(pathToFileURL(test).href,{timeout:50000});
  await p.waitForSelector('body[data-ready="true"]',{timeout:55000});
  await p.waitForSelector('#pilotBag');
  const before=await state();
  assert(before.active>0&&before.temporary);
  await lot('shop','B02');await click('[data-studio="free"]');await click('#b9 [data-do="save"]');
  assert.equal((await state()).cash,before.cash);assert.equal(await p.locator('#b9 [data-do="yes"]').count(),0);
  await click('#b9 [data-do="exit"]');await click('[data-studio="template"]');
  await click('#b9 [data-do="template:mixed"]');await click('#b9 [data-do="save"]');
  await p.waitForSelector('#b9 [data-do="yes"]');
  assert((await p.locator('#b9').innerText()).includes(String(catalog.build.shop.price)));
  assert.equal((await state()).cash,before.cash);
  await capture('quote');await click('#b9 [data-do="dismiss"]');
  assert.equal((await state()).shop,undefined);
  await click('#b9 [data-do="save"]');await click('#b9 [data-do="yes"]');
  const house=await wait(s=>s.shop&&s.modal!=='build9'&&s.counters);
  assert(house.bodies>0&&!house.active&&!house.temporary);
  assert.equal(house.cash,before.cash-catalog.build.shop.price);
  console.log('空稿与取消均未扣费。确认建造后临时摊位已撤，商住楼碰撞体',house.bodies);
  await lot('factory','C05');await click('#preview9');await click('#commitBuild9');
  await wait(s=>s.ready);await lot('factory','C05');await click('#production9');await click('[data-recipe="jam"]');
  const batch=await wait(s=>s.batch==='jam');
  assert.equal(batch.items.berry,before.items.berry-2);assert.equal(batch.items.glass,before.items.glass-1);
  assert.equal(batch.cash,house.cash-catalog.build.factory.price-catalog.recipes.jam.fee);
  await capture('brew');
  await p.locator('#collect9:enabled').click({timeout:48000});await wait(s=>s.items.jam===1&&s.ready);
  await lot('shop','B02');await click('#inventory9');await p.selectOption('#goods9','jam');
  await p.fill('#stockQty9','1');await p.fill('#stockPrice9','61');await click('#stock9');
  await wait(s=>s.stock===1&&s.product==='jam');await capture('stock');
  await click('#close');
  await lot('shop','B02');await click('[data-travel="lotB02"]');
  const guest=await wait(s=>s.route&&s.actor&&s.where);
  await wait(s=>s.actor&&Math.hypot(s.where[0]-guest.where[0],s.where[1]-guest.where[1])>.56,25000);
  await capture('customer');
  console.log('完成一批果酱，已上架并观察到来客，等待首次自动结账。');
  const sold=await wait(s=>s.sold===1,82000);
  assert.equal(sold.stock,0);assert.equal(sold.earnings,61);assert.equal(sold.cash,batch.cash);
  await lot('shop','B02');await click('#settle9');await wait(s=>s.earnings===0&&s.cash===batch.cash+61);
  await click('#release9');await click('#demolish9');
  const last=await wait(s=>!s.shop&&s.temporary&&s.active===before.active);
  assert.equal(last.cash,batch.cash+61+Math.floor(catalog.build.shop.price/2));
  assert.deepEqual(errors,[]);
  console.log('自动销售、业主结算、退地退款与摊位碰撞恢复通过。')
 }finally{
  if(browser)await browser.close();
  fs.rmSync(tmp,{recursive:true,force:true})
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
