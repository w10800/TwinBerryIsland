// Run after python3 源码/build.py. A disposable copy of the built game is served
// by 本机房间.py. All account, hotel, editor and shop mutations go through UI clicks.
// Optional: ONLY=hotel,land,shop,clock  HOTEL_ID=brisa  OUT=<capture directory>  --static-only
'use strict';
const assert = require('node:assert/strict');
const {randomBytes} = require('node:crypto');
const {spawn} = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const {setTimeout: delay} = require('node:timers/promises');
const {Script} = require('node:vm');

const argv = process.argv.slice(2);
const project = path.resolve(argv.find(v => !v.startsWith('--')) || path.join(__dirname,'../..'));
const src = path.join(project,'源码'), checks = path.join(src,'检查工具');
const html = '双莓岛_一起度假.html', entry = '房间服务.py', launcher = '本机房间.py';
const target = path.join(project,html);
const out = process.env.OUT ? path.resolve(process.env.OUT) : '';
const stages = ['auth','hotel','land','shop','clock'];
const only = (process.env.ONLY || stages.join(',')).split(',').map(v=>v.trim()).filter(Boolean);
assert(only.length && only.every(v=>stages.includes(v)), 'ONLY 可选 '+stages.join(','));
const limit = Number(process.env.PAIR_TIMEOUT_MS || 35000);
assert(Number.isFinite(limit) && limit>=3000, 'PAIR_TIMEOUT_MS 至少应为 3000');
const house='A01', store='B01', stay=process.env.HOTEL_ID||'tide', room='3';
const catalog=JSON.parse(fs.readFileSync(path.join(src,'civic.json'),'utf8'));

// The only probe is a read-only snapshot. It cannot trigger actions or move
// either avatar. No application reference, session ID or password is exported.
function observe() {
  const p=Citizen.profile, peer=state.peer;
  const roomKey = r => r ? r.id + '/' + (r.room ?? r.n) : '';
  const summary = {};
  for (const plot of Citizen.plots) {
    const b=Land9.buildings.get(plot.id), slot=Land9.ids[plot.id], plan=plot.blueprint;
    summary[plot.id]={
      owner:plot.owner, editor:plot.editor, access:Land9.access(plot),
      indoor:permitted9(slot.x,Land9.y0+.5,slot.z),
      version:plot.designRev, name:plan?.name, roof:plan?.roof,
      walls:plan?.edges.length, fixtures:plan?.items.length, cells:plan?.cells.length,
      mounted:b?.p.designRev, boxes:b?.unit.boxes.length, label:b?.unit.root.name,
      stock:plot.stock, sold:plot.sold, earnings:plot.earnings, price:plot.price, product:plot.product
    };
  }
  const clock=lastResponse?.clock;
  return {
    joined:state.joined, seat:state.seat, online:Citizen.online, ready:Citizen.ready,
    pending:Life9.pending, modal:state.modal, route:Life9.route?.name,
    peer:!!peer, peerRoom:peer ? roomKey(Resort9.roomHere(peer.x,peer.y,peer.z)) : '',
    peerAllowed:peer && permitted9(peer.x,peer.y,peer.z),
    at:[P.x,P.y,P.z], inside:roomKey(Resort9.roomHere()),
    id:p.id, name:p.name, guest:p.guest, cash:p.cash, revision:p.revision,
    water:p.inventory.water||0, card:roomKey(p.hotel), rooms:Citizen.rooms.map(roomKey), lots:summary,
    clock: { total:IslandClock.total, time:IslandClock.minutes, visual:IslandClock.visual,
      rate:IslandClock.rate, pending:!!IslandClock.packet(), at:Date.now(),
      server:clock?.minutes, serverRate:clock?.rate, version:clock?.revision, day:clock?.day,
      hud:document.querySelector('#clockHUD time')?.textContent,
      label:document.querySelector('#night span')?.textContent },
    status:document.querySelector('#receipt9:not([hidden]),#b9 .bnotice span,#moveError:not([hidden])')?.textContent
  };
}
const marker='})();</script></body>';
const observer='\n;Object.defineProperty(window,"__livingPair",{value:'+observe.toString()+'});\n';

function preflight(){
  assert(fs.existsSync(target), '请先运行 python3 源码/build.py');
  new Script(observer);
  const data=fs.readFileSync(target);
  const end=data.lastIndexOf(marker);
  assert(end>0 && end===data.indexOf(marker),'游戏脚本尾标变动，请检查临时副本插桩位置');
  assert(data.includes('<!--ROOM-->'),'未找到房间配置插入点');
  // Check the bytes of each actual module against the release file. Do not
  // compile or evaluate the whole world just to verify its UI contract.
  const contracts={
    'civilian.js':['pickLogin','pickRegister','resident9','secret9','auth9','logout9','savePos9','resume9',
      'data-tab9=','度假酒店','data-hotel=','data-room=','checkout9','confirmLeave9','receipt9','hudName9'],
    'commerce.js':['data-zone9=','data-parcel=','preview9','commitBuild9','partner9','partnerCode','grant9','revoke9',
      'data-studio=','inventory9','stock9','goods9','stockQty9','stockPrice9','trade9','qty9','settle9'],
    'builder9.js':["box.id='b9'",'btitle','data-do=',"btn('save'","ib('exit'","btn('yes'",'template:','roof:','green','tile'],
    'parcels.js':['buildings','allowed','y0','access'],
    'resort.js':['roomHere','enterHotel','allowedAt'],
    'citizen.js':['get profile()','get rooms()','get plots()','online:net'],
    'civic.json':['"tide"','"water"'],
    'clock.js':['data-rate=','data-hour=','get visual()','get total()','1111','1080'],
    'network.js':['lastResponse','IslandClock.sync','Citizen.sync'],
    'engine.js':['function permitted9('],
    'atlas.js':['joinPeer','moveError','closeSheet'],
    'camera.js':['viewBack','data-fx='],
    'layout.html':['id="shade"','id="close"','id="civil"','id="clockHUD"','id="radar"','id="photo"','id="pilotBag"']
  };
  for(const [file,needles] of Object.entries(contracts)){
    const code=fs.readFileSync(path.join(src,file));
    if(file!=='layout.html')assert(data.includes(code),file+' 与生成网页不一致，请先重新生成网页');
    for(const s of needles)assert(code.includes(s),file+' 缺少控件或接口 '+s);
  }
  const server=fs.readFileSync(path.join(project,entry),'utf8');
  const runner=fs.readFileSync(path.join(checks,launcher),'utf8');
  assert.equal(server.split('ip,subnet=address()').length,2,'服务器的启动接口已改变');
  assert(runner.includes('127.0.0.1')&&runner.includes('TemporaryDirectory')&&runner.includes('TWINBERRY_DATA'),
         '请先核对测试房间的本机地址和临时存档');
  assert(Object.hasOwn(catalog.hotels,stay) && catalog.hotels[stay].rooms.includes(room) && catalog.start.inventory.water>=2);
  console.log('静态检查通过，已核对生成网页、控件、游戏接口及本机测试房间。');
  return end;
}

function stageGame(temp,end){
  const tools=path.join(temp,'源码','检查工具');
  fs.mkdirSync(tools,{recursive:true});
  for(const name of ['civic.py','civic.json'])fs.copyFileSync(path.join(src,name),path.join(temp,'源码',name));
  fs.copyFileSync(path.join(project,entry),path.join(temp,entry));
  fs.copyFileSync(path.join(checks,launcher),path.join(tools,launcher));
  // All textures, the world, the render loop and the LAN client remain intact.
  // Keep the 33 MB single-file game out of V8's string heap.
  const copy=path.join(temp,html);
  fs.copyFileSync(target,copy);
  const fd=fs.openSync(copy,'r+');
  try{
    const bytes=Buffer.alloc(fs.statSync(copy).size-end);
    assert.equal(fs.readSync(fd,bytes,0,bytes.length,end),bytes.length);
    assert(bytes.toString().startsWith(marker),'网页正在重新生成，请等待构建完成');
    fs.writeSync(fd,Buffer.concat([Buffer.from(observer),bytes]),0,Buffer.byteLength(observer)+bytes.length,end);
  }finally{fs.closeSync(fd)}
  return path.join(tools,launcher)
}

function startServer(file,temp){
  const proc=spawn(process.env.PYTHON||'python3',['-B',file],{
    cwd:temp, env:{...process.env,TMPDIR:temp,TEMP:temp,TMP:temp,TWINBERRY_DATA:path.join(temp,'save')}
  });
  let stderr='',output='';
  proc.stderr.on('data',b=>stderr=(stderr+b).slice(-1000));
  const ready=new Promise((resolve,reject)=>{
    const alarm=setTimeout(()=>reject(Error('回环房间启动超时 '+stderr)),limit);
    proc.once('error',e=>{clearTimeout(alarm);reject(e)});
    proc.once('exit',()=>{clearTimeout(alarm);reject(Error('测试房间提前结束 '+stderr))});
    proc.stdout.on('data',b=>{
      output+=b;
      const url=output.match(/http:\/\/127\.0\.0\.1:\d+\/[a-zA-Z0-9_-]+\//);
      if(url){clearTimeout(alarm);resolve(url[0])}
    })
  });
  async function stop(){
    if(!proc.pid||proc.exitCode!==null||proc.signalCode!==null)return;
    const closed=new Promise(resolve=>proc.once('exit',resolve));
    proc.kill('SIGINT');
    const timer=setTimeout(()=>proc.kill('SIGKILL'),3500);
    try{await closed}finally{clearTimeout(timer)}
  }
  return {ready,stop}
}

const pages=[],errors=[],secrets=[];
let stage='启动',last='';
const read = p => p.evaluate(()=>window.__livingPair());
const safe = s => secrets.reduce((str,key)=>str.split(key).join('[隐去]'),String(s))
  .replace(/http:\/\/127\.0\.0\.1:\d+\/[a-zA-Z0-9_-]+\//g,'[本机房间]/');
const first = (p,sel) => typeof sel==='string' ? p.locator(sel) : sel;
const role = (p,name) => p.locator('#lifeBody').getByRole('button',{name,exact:true});
const mark = (p,what) => {last=(p===pages[0]?'甲':'乙')+' · '+what};
const byPlot = (result,id) => {
  const matches=result.plots.filter(q=>q.id===id);
  assert.equal(matches.length,1,id+' 必须只存在一份产权');
  return matches[0]
};
async function capture(p,name){
  if(!out || p.isClosed() || await p.locator('#secret9:visible').count())return;
  await p.screenshot({path:path.join(out,'living_'+name+'_'+(p===pages[0]?'a':'b')+'.jpg'),
    quality:85,timeout:12000})
}
async function until(p,test,reason){
  const start=Date.now();
  let s;
  do{
    s=await read(p);
    if(test(s))return s;
    if(errors.length)throw Error(errors[0]);
    await delay(110)
  }while(Date.now()-start<limit);
  throw Error((p===pages[0]?'甲':'乙')+'未达到预期，'+reason+' '+JSON.stringify(s))
}
const both = (test,reason) => Promise.all(pages.map(p=>until(p,test,reason)));
async function visible(p,sel){
  const target=first(p,sel);
  await target.waitFor({state:'visible'});
  // Centre controls in long scroll sheets to avoid the sticky navigation bar.
  await target.evaluate(el=>{
    if(el.closest('#lifeBody,#b9 .bscroll'))el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
  });
  return target
}
async function press(p,sel){
  mark(p,String(sel));await (await visible(p,sel)).click()
}
async function fill(p,sel,value){
  mark(p,sel);await (await visible(p,sel)).fill(String(value))
}
async function feedback(p,pattern,builder=false){
  const el=p.locator(builder?'#b9 .bnotice span.bad':'#receipt9.failed');
  await el.waitFor({state:'visible',timeout:Math.min(limit,8500)});
  assert.match(await el.textContent(),pattern)
}
async function closeSheet(p){
  if(await p.locator('#shade').isVisible())await press(p,'#close');
  await p.locator('#shade').waitFor({state:'hidden'})
}
async function tab(p,name){
  if(!await p.locator('#sheet.civilBook:visible').count()){
    await closeSheet(p);await press(p,'#civil')
  }
  await press(p,'[data-tab9="'+name+'"]')
}
async function lot(p,id){
  await tab(p,'land');
  await press(p,'[data-zone9="'+(id[0]==='A'?'house':'shop')+'"]');
  await press(p,'[data-parcel="'+id+'"]');
  assert((await p.locator('.lotTitle').textContent()).includes(id),id+' 地块页面不符')
}
async function hotel(p){
  await tab(p,'guide');await press(p,role(p,'度假酒店'));await press(p,'[data-hotel="'+stay+'"]');
  assert.equal(await p.locator('#heading').textContent(),catalog.hotels[stay].name)
}

// Listen before the click. Background state refreshes are deliberately ignored.
// A matching HTTP response and a matching state in the running game are required.
async function submit(p,sel,op,denied=''){
  const [res]=await Promise.all([
    p.waitForResponse(r=>{
      if(!r.url().endsWith('/citizen')||r.request().method()!=='POST')return false;
      const req=r.request().postDataJSON();
      return (req.op==='act'?req.action:req.op)===op
    },{timeout:limit}),
    press(p,sel)
  ]);
  assert.equal(res.status(),200,op+' HTTP 状态不正确');
  const body=await res.json();
  if(denied){
    assert.equal(body.ok,false,op+' 本应拒绝');
    assert.equal(body.code,denied,body.message);
    return body
  }
  assert.equal(body.ok,true,op+' 未成功，'+body.message);
  const actor=body.profile;
  await until(p,s=>!s.pending&&s.id===actor.id&&s.revision>=actor.revision&&s.cash===actor.cash,
             op+' 结果未回到本机');
  return body
}

async function openPlayer(browser,url,name){
  const p=await browser.newPage({viewport:{width:1080,height:700},deviceScaleFactor:1});
  pages.push(p);
  p.setDefaultTimeout(limit);
  p.on('pageerror',e=>errors.push(safe(e.message).slice(-460)));
  p.on('console',m=>{
    if(m.type()==='error'||m.text().includes('解码失败'))errors.push(safe(m.text()).slice(-460))
  });
  p.on('crash',()=>errors.push(name+' 的页面崩溃'));
  await p.addInitScript(()=>localStorage.setItem('isles.graphics.v8','light'));
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:Math.max(limit,110000)});
  await p.waitForSelector('body[data-ready="true"]',{timeout:Math.max(limit,110000)});
  await until(p,s=>s.joined&&s.ready&&s.online&&s.guest,'没有以游客身份连入双人房');
  await press(p,'#help');await press(p,'[data-command=camera]');await press(p,'[data-fx="light"]');await press(p,'#viewBack');
  // Register, sign out, then enter the same credentials again via the UI.
  await tab(p,'profile');await press(p,'#pickRegister');
  const secret=randomBytes(20).toString('hex');secrets.push(secret);
  const type=async password=>{await fill(p,'#resident9',name);await fill(p,'#secret9',password)};
  await type(secret);
  const registered=(await submit(p,'#auth9','register')).profile;
  assert(!registered.guest);assert.equal(registered.name,name);
  assert.equal(registered.cash,catalog.start.cash);
  const anon=(await submit(p,'#logout9','logout')).profile;
  assert(anon.guest);assert.notEqual(anon.id,registered.id);
  await press(p,'#pickLogin');
  if(p===pages[0]){
    await type(secret+'X');await submit(p,'#auth9','login','LOGIN');
    await feedback(p,/密码/);
    assert((await read(p)).guest)
  }
  await type(secret);
  const login=(await submit(p,'#auth9','login')).profile;
  assert.equal(login.id,registered.id);assert.equal(login.name,name);assert(!login.guest);
  assert.equal(await p.locator('#hudName9').textContent(),name);
  await p.locator('#logout9').waitFor({state:'visible'});
  return p
}

async function hotels(a,b){
  stage='入住和房卡门禁';
  const chosen=stay+'/'+room,selector='[data-room="'+room+'"]',price=catalog.hotels[stay].price;
  const book=async p=>{
    const before=await read(p);
    assert(await p.locator(selector).isEnabled());
    const paid=await submit(p,selector,'checkin');
    assert.equal(paid.delta,-price);assert.equal(paid.profile.cash,before.cash-price);
    const s=await until(p,q=>q.inside===chosen&&q.card===chosen&&!q.modal,'入住成功但没有进入相应套房');
    await both(q=>q.rooms.filter(r=>r===chosen).length===1,'房间占用未同步');
    return s
  };
  const checkout=async p=>{
    const before=await read(p);
    await hotel(p);await press(p,'#checkout9');
    const exit=await submit(p,'#confirmLeave9','checkout');
    assert.equal(exit.profile.hotel,null);assert.equal(exit.profile.cash,before.cash);
    await until(p,s=>!s.inside&&!s.card&&s.route==='hotel','退房后仍在客房内');
    await both(q=>!q.rooms.includes(chosen),'退房后客房仍被占用');
    assert(await p.locator(selector).isEnabled())
  };
  await hotel(a);await book(a);await capture(a,'room');
  await tab(a,'profile');
  const saved=await submit(a,'#savePos9','save');
  assert(saved.profile.position && saved.profile.hotel);
  await until(b,s=>s.peerRoom===chosen&&s.peerAllowed===false,'没有识别同伴房间的门禁');
  await hotel(b);
  assert(await b.locator(selector).isDisabled(),'同一房号仍可重复入住');
  assert.match(await b.locator(selector).textContent(),/已入住/);
  await closeSheet(b);
  const before=await read(b);
  await press(b,'#radar');await press(b,'#joinPeer');
  await b.locator('#moveError').waitFor({state:'visible'});
  assert.match(await b.locator('#moveError').textContent(),/锁/);
  const blocked=await read(b);
  assert.equal(blocked.inside,'');assert.equal(blocked.card,'');assert.equal(blocked.cash,before.cash);
  assert(Math.hypot(...blocked.at.map((v,i)=>v-before.at[i]))<1,'同伴通过地图闯进了套房');
  await capture(b,'locked');await closeSheet(b);
  await checkout(a);
  await tab(a,'profile');await press(a,'#resume9');await feedback(a,/房卡|权限/);
  assert.equal((await read(a)).inside,'','原住客通过保存位置重新进入客房');
  await hotel(b);await book(b);
  await until(a,s=>s.peerRoom===chosen&&!s.peerAllowed,'换人入住后原房卡仍可用');
  await checkout(b);
  console.log('通过酒店门禁，锁定占用、传送拦截、退房后位置失效、换人入住均已验证。')
}

async function preview(p,id){
  await lot(p,id);await press(p,'#preview9');
  await p.locator('#commitBuild9').waitFor({state:'visible'})
}
async function build(p,id,kind){
  const start=(await read(p)).cash;
  const receipt=await submit(p,'#commitBuild9','build');
  assert.equal(receipt.delta,-catalog.build[kind].price);
  assert.equal(receipt.profile.cash,start-catalog.build[kind].price);
  const result=byPlot(receipt,id);
  assert.equal(result.owner,receipt.profile.id);assert.equal(result.kind,kind);
  await p.locator('#shade').waitFor({state:'hidden'});
  await both(s=>s.lots[id]?.owner===result.owner&&s.lots[id]?.boxes>0,'实体建筑或业主未同步');
  return result
}
const field='#b9 .btitle input';
const action=name=>'#b9 [data-do="'+name+'"]';
async function design(p,mode,expected){
  await lot(p,house);
  await press(p,'[data-studio="'+mode+'"]');
  await p.locator(field).waitFor({state:'visible'});
  if(expected){
    assert.equal(await p.locator(field).inputValue(),expected.name);
    assert.equal(await p.locator('#b9 .broof .on').getAttribute('data-do'),'roof:'+expected.roof);
    const desc=await p.locator('#b9 .bstat').textContent();
    assert(desc.includes(expected.cells.length*4+' m²')&&desc.includes(expected.items.length+' 件物品'),
           '共建者读取的面积或家具数量不符')
  }else{
    await press(p,action('template:house'));await press(p,action('mode:free'))
  }
}
async function draft(p,name,roof){
  await press(p,action('roof:'+roof));
  await fill(p,field,name);
  await p.locator(field).press('Enter');
  assert.equal(await p.locator(field).inputValue(),name);
  assert.equal(await p.locator('#b9 .broof .on').getAttribute('data-do'),'roof:'+roof)
}
async function saveDesign(p,version,name,roof){
  await draft(p,name,roof);
  const before=(await read(p)).cash;
  const receipt=await submit(p,action('save'),'design');
  assert.equal(receipt.delta,0);assert.equal(receipt.profile.cash,before);
  const lot=byPlot(receipt,house),bp=lot.blueprint;
  assert.equal(lot.designRev,version+1);assert.equal(bp.name,name);assert.equal(bp.roof,roof);
  assert(bp.cells.length>0&&bp.items.length>0&&bp.edges.length>0,'提交的户型缺少地板、家具或墙面');
  await p.locator('#b9').waitFor({state:'detached'});
  await both(s=>{
    const v=s.lots[house];
    return v?.version===lot.designRev && v.mounted===lot.designRev && v.boxes>0 &&
      v.name===name && v.roof===roof && v.cells===bp.cells.length && v.walls===bp.edges.length &&
      v.fixtures===bp.items.length && v.label?.includes(name)
  },'保存的设计未同步到两边实际建筑');
  return lot
}

async function property(a,b){
  stage='同一地块建造冲突';
  const owner=await read(a),partner=await read(b);
  // Both see the same empty lot. Keep B's confirmation open until A owns it
  // so the second attempt exercises a server conflict deterministically.
  await preview(a,house);await preview(b,house);
  const initial=await build(a,house,'house');
  await submit(b,'#commitBuild9','build','OCCUPIED');await feedback(b,/有人|占用/);
  assert.equal((await read(b)).cash,partner.cash);
  await capture(b,'occupied');await closeSheet(b);
  await lot(b,house);
  assert.equal(await b.locator('[data-studio],#release9,#partner9').count(),0);
  assert.match(await b.locator('#lifeBody').textContent(),/私人住宅/);
  assert.equal((await read(b)).lots[house].indoor,false);
  assert.equal((await read(a)).lots[house].indoor,true);
  console.log('通过同地块冲突，业主只付款一次，另一位玩家未扣款。');

  stage='授权与设计器落地';
  await lot(a,house);await press(a,'#partner9');await fill(a,'#partnerCode',partner.id);
  const allowed=byPlot(await submit(a,'#grant9','editor'),house);
  assert.equal(allowed.editor,partner.id);assert.equal(allowed.editorName,partner.name);
  await both(s=>s.lots[house]?.access&&s.lots[house].indoor&&s.lots[house].editor===partner.id,
             '共建伙伴没有获得设计权限及住宅门禁');
  await lot(b,house);
  assert.equal(await b.locator('#partner9,#release9').count(),0);
  assert.equal(await b.locator('[data-studio="free"]').count(),1);
  await design(a,'template');
  const first=await saveDesign(a,initial.designRev,'云瀑庭院','green');
  assert.equal(first.owner,owner.id);assert.equal(first.editor,partner.id);
  await tab(a,'land');
  assert((await a.locator('[data-parcel="'+house+'"]').textContent()).includes(first.blueprint.name));
  await design(b,'free',first.blueprint);
  await capture(b,'designer');
  const second=await saveDesign(b,first.designRev,'庭院与海风','tile');
  for(const key of ['cells','edges','items']){
    assert.deepEqual(second.blueprint[key],first.blueprint[key],'同伴修改屋顶后丢失 '+key)
  }
  assert.equal(second.owner,owner.id);assert.equal(second.editor,partner.id);
  await lot(a,house);
  assert((await a.locator('.lotTitle').textContent()).includes(second.blueprint.name));
  console.log('通过双人共建，设计器保存后同伴可继续编辑，房屋、家具和版本均已核对。');

  stage='撤回权限与未交付草稿';
  await design(b,'free',second.blueprint);await draft(b,'未提交的旧草稿','flat');
  await press(a,'#partner9');
  const revoked=byPlot(await submit(a,'#revoke9','editor'),house);
  assert.equal(revoked.editor,null);assert.equal(revoked.designRev,second.designRev);
  await until(b,s=>s.lots[house]?.editor===null&&!s.lots[house].access&&!s.lots[house].indoor,
              '收回后共建者仍有访问权限');
  await submit(b,action('save'),'design','OWNER');
  await feedback(b,/权限|授权|主人/,true);
  assert.equal(await b.locator(field).inputValue(),'未提交的旧草稿','拒绝保存时不应销毁草稿');
  await capture(b,'revoked');
  await press(b,action('exit'));await press(b,action('yes'));
  await b.locator('#b9').waitFor({state:'detached'});
  assert.equal(await b.locator('[data-studio],#release9,#partner9').count(),0);
  const final=await both(s=>s.lots[house]?.editor===null&&s.lots[house].version===second.designRev&&
      s.lots[house].name===second.blueprint.name&&s.lots[house].roof===second.blueprint.roof,
      '收回后旧草稿覆盖了已保存的版本');
  assert.equal(final[0].cash,owner.cash-catalog.build.house.price);
  assert.equal(final[1].cash,partner.cash);
  console.log('通过权限收回，旧稿不能写入，已保存设计与双方钱包不变。')
}

async function sales(a,b){
  stage='商店上架与购买';
  const qty=2,price=catalog.items.water.price+3,total=qty*price;
  // Above the NPC ceiling, so the guests cannot pre-empt this human sale.
  await preview(a,store);await build(a,store,'shop');
  const seller=await read(a),buyer=await read(b);
  await lot(a,store);await press(a,'#inventory9');
  await (await visible(a,'#goods9')).selectOption('water');
  await fill(a,'#stockQty9',qty);await fill(a,'#stockPrice9',price);
  const stocked=await submit(a,'#stock9','stock');
  assert.equal(stocked.delta,0);
  assert.equal(stocked.profile.inventory.water||0,seller.water-qty);
  assert.equal(byPlot(stocked,store).stock,qty);
  await both(s=>{const v=s.lots[store];return v?.stock===qty&&v.price===price&&v.product==='water'},
             '上架商品或标价未同步');
  await lot(b,store);
  assert.equal(await b.locator('#inventory9,#settle9,#partner9,#release9').count(),0);
  await fill(b,'#qty9',qty);await capture(b,'sale');
  const bought=await submit(b,'#trade9','trade');
  assert.equal(bought.delta,-total);assert.equal(bought.profile.cash,buyer.cash-total);
  assert.equal(bought.profile.inventory.water,buyer.water+qty);
  assert.equal(bought.profile.ledger[0].delta,-total);
  await both(s=>{const v=s.lots[store];return v?.stock===0&&v.earnings===total&&v.sold===qty},
             '买家付款后库存、累计销量或营业款不一致');
  assert.equal(await b.locator('#trade9').count(),0);
  assert.match(await b.locator('#lifeBody').textContent(),/售罄/);
  assert.equal((await read(a)).cash,seller.cash,'未结算前不应直接转入钱包');

  stage='商铺营业款结算';
  // No close/reopen: a sale by the partner must refresh the owner's current panel.
  await visible(a,'#settle9');
  assert.equal(await a.locator('#settle9').isDisabled(),false);
  await lot(a,store);
  const settlement=await submit(a,'#settle9','settle');
  assert.equal(settlement.delta,total);assert.equal(settlement.profile.ledger[0].delta,total);
  assert.equal(settlement.profile.cash,seller.cash+total);
  assert.equal(byPlot(settlement,store).earnings,0);
  assert(await a.locator('#settle9').isDisabled(),'空营业款仍可结算');
  const [endA,endB]=await both(s=>s.lots[store]?.earnings===0&&s.lots[store]?.sold===qty,
                                '结算状态未同步');
  assert.equal(endA.cash+endB.cash,seller.cash+buyer.cash,'买卖前后岛币总额改变');
  assert.equal(endA.water+endB.water,seller.water+buyer.water,'买卖前后商品总数改变');
  await capture(a,'settled');
  console.log('通过商店，卖出',qty,'件，营业款',total,'，背包、钱包和流水均已核对。')
}

async function clocks(a,b){
  stage='双人时钟同步';
  const paused=s=>s.clock.rate===0&&s.clock.serverRate===0&&!s.clock.pending;
  const synced=async(time,hud,label,prior)=>{
    const states=await both(s=>{
      const t=s.clock;
      return paused(s)&&t.version>prior&&Math.abs(t.server-time)<.01&&Math.abs(t.time-time)<.01&&
        Math.abs(t.visual-time)<1&&t.hud===hud&&t.label===label
    },'停表、时钟界面或渲染时间未对齐');
    const [x,y]=states.map(s=>s.clock);
    assert.equal(x.version,y.version);assert.equal(x.day,y.day);
    assert(Math.abs(x.total-y.total)<.01);
    return x
  };
  await closeSheet(a);await press(a,'#clockHUD');await press(a,'[data-rate="0"]');
  const [start]=await both(paused,'甲暂停时间后乙的时间仍在流逝');
  await press(a,'[data-hour="1111"]');
  const dusk=await synced(1111,'18:31','紫云暮色',start.clock.version);
  await capture(a,'dusk');
  // B resumes the common time. Verify both players advance, allowing for
  // their different observation times rather than comparing frame counts.
  await closeSheet(a);await tab(a,'home');
  await closeSheet(b);await press(b,'#clockHUD');await press(b,'[data-rate="2"]');
  const [left,right]=(await both(s=>{
    const t=s.clock;
    return t.version>dusk.version&&!t.pending&&t.rate===2&&t.serverRate===2&&t.total>dusk.total+3
  },'乙恢复时间后任一玩家时钟未前进')).map(s=>s.clock);
  assert.equal(left.version,right.version);
  const drift=Math.abs((left.total-right.total)-2*(left.at-right.at)/1000);
  assert(drift<1.8,'运行中的时钟偏差过大，'+drift.toFixed(2)+' 游戏分钟');
  await press(b,'[data-rate="0"]');
  const [lastPause]=await both(s=>paused(s)&&s.clock.version>left.version,'乙暂停未同步');
  await press(b,'[data-hour="1080"]');
  await synced(1080,'18:00','桃粉晚霞',lastPause.clock.version);
  await capture(b,'sunset');
  console.log('通过世界时钟，甲定格紫霞，乙恢复 2 倍流速再定格桃粉晚霞，运行偏差',
              drift.toFixed(2),'游戏分钟。')
}

async function main(){
  const end=preflight();
  if(argv.includes('--static-only'))return;
  const {chromium}=require(require.resolve('playwright',{paths:[__dirname,checks,path.join(src,'光照工具')]}));
  if(out)fs.mkdirSync(out,{recursive:true});
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'twinberry-life-pair-'));
  let host,browser;
  try{
    const runner=stageGame(temp,end);
    host=startServer(runner,temp);
    const url=await host.ready;
    browser=await chromium.launch({
      headless:true,
      executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
      args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling',
            '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
    });
    stage='账号注册和登录';
    const a=await openPlayer(browser,url,'庭院小青'),b=await openPlayer(browser,url,'海湾小岚');
    const [left,right]=await both(s=>s.joined&&s.online&&s.peer&&!s.guest,'两位岛民未在同一房间相遇');
    assert.notEqual(left.seat,right.seat);assert.notEqual(left.id,right.id);
    assert.equal(left.name,'庭院小青');assert.equal(right.name,'海湾小岚');
    console.log('通过双人登录，测试独立账户、错密、登出与重新登录。');
    for(const [name,fn] of Object.entries({hotel:hotels,land:property,shop:sales,clock:clocks})){
      if(only.includes(name))await fn(a,b)
    }
    await both(s=>s.joined&&s.online&&s.peer&&!s.guest,'测试过程中同伴掉线');
    assert.deepEqual(errors,[]);
    console.log('生活系统联机验收完成。',out?'实机截图保存在 '+out:'')
  }catch(e){
    console.error('阶段',stage,'上一步',last);
    for(const [i,p] of pages.entries())if(!p.isClosed()){
      try{
        console.error(i?'乙':'甲',safe(JSON.stringify(await read(p))));
        await capture(p,'FAIL')
      }catch{}
    }
    throw e
  }finally{
    try{if(browser)await browser.close()}
    finally{
      try{if(host)await host.stop()}
      finally{fs.rmSync(temp,{recursive:true,force:true})}
    }
  }
}
main().catch(error=>{
  console.error(safe(error.stack||error).slice(0,2500));
  process.exitCode=1
});
