// Run after python3 源码/build.py. Two isolated browser sessions share the
// actual loopback-only server. Accounts and storage are discarded on exit.
// All travel, joining, shots, view changes and results use the real game loop.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{randomBytes}=require('node:crypto');
const {setTimeout:delay}=require('node:timers/promises');
const args=process.argv.slice(2),local=path.join(__dirname,'replay');
const project=path.resolve(args.find(a=>!a.startsWith('--'))||process.env.PROJECT||
    (fs.existsSync(path.join(local,'源码'))?local:path.join(__dirname,'../..')));
const src=path.join(project,'源码'),checks=path.join(src,'检查工具');
const entry='房间服务.py',html='双莓岛_一起度假.html',launcher='本机房间.py';
const target=path.join(project,html),marker='})();</script></body>';
const limit=Number(process.env.PAIR_TIMEOUT_MS||45000);
assert(Number.isFinite(limit)&&limit>=5000);
const out=process.env.OUT&&path.resolve(process.env.OUT);
const pages=[],errors=[],secrets=[];
const safe=value=>secrets.reduce((v,k)=>v.split(k).join('[隐去]'),String(value))
 .replace(/http:\/\/127\.0\.0\.1:\d+\/[a-zA-Z0-9_-]+\//g,'[本机房间]/');
let phase='准备',last='';

// Read-only projection and movement probe inserted into a throw-away HTML.
// It cannot modify a session or supply any input to the game.
function observe(point){
 const s=BlockLife10.current,p=Citizen.profile,g=BlockLife10.green;
 if(point){
    const at=point==='cup'?BlockLife10.holes[s.index]:{x:point[0],z:point[1]};
    const v=new V(g.x+at.x,g.feet+.049,g.z+at.z).project(cam);
    const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2;
    return {x,y,clear:document.elementFromPoint(x,y)===canv}
 }
 let ghost=null;
 if(s){
    const child=BlockLife10.root.getObjectByName('云石杯 · 球具');
    const m=child?.children.find(o=>o.material?.color?.getHex()===0xe86a39);
    if(m?.visible)ghost=[m.position.x,m.position.z]
 }
 const packet=t=>t?.kind==='blockPutt10'?{
    score:t.score,done:!!t.done,id:t.id,index:t.index,x:t.x,z:t.z,power:t.power,points:t.points,hit:t.hit,rolling:!!t.action
 }:null;
 const key=state.nearest?.label;
 return {online:Citizen.online,ready:Citizen.ready,guest:p?.guest,id:p?.id,cash:p?.cash,
   name:p?.guest?'':p?.name,pending:Life9.pending,peer:!!state.peer,
   joined:state.joined,seat:state.seat,full:state.full,modal:state.modal,activity:Trips.active?.kind,
   view:!!s&&Math.abs(cam.position.x-g.x)<.05&&cam.position.y>g.feet+5,
   angle:s?.angle,at:[P.x,P.z],near:typeof key==='string'?key:'',free:!blocked(P.x,P.z,P.y),
   self:packet(Trips.net()),other:packet(Trips.peer()),wire:packet(lastResponse?.peer?.trip),
   score:s?.scores.slice(),busy:!!(s&&(s.rolling||s.intermission)),top:Trips.book.neighbourhoodPutt10,
   status:$('sessionData').textContent,hint:$('sessionHint').textContent,
   next:Trips.canJoin(),ghost}
}
const observer='\n;Object.defineProperty(window,"__puttProbe",{value:'+observe.toString()+'});\n';
function preflight(){
 const data=fs.readFileSync(target),end=data.indexOf(marker);
 assert(end>0&&end===data.lastIndexOf(marker)&&data.includes('<!--ROOM-->'),'未找到游戏入口或房间配置占位');
 for(const name of ['blocklife10.js','journey.js','network.js','civic.json']){
   assert(data.includes(fs.readFileSync(path.join(src,name))),name+' 与生成网页不一致，请先构建。')
 }
 const server=fs.readFileSync(path.join(project,entry),'utf8');
 const start=fs.readFileSync(path.join(checks,launcher),'utf8');
 assert.equal(server.split('ip,subnet=address()').length,2);
 assert(server.includes('blockPutt10')&&server.includes("'points'"),'房间服务缺少推杆状态');
 assert(start.includes('127.0.0.1')&&start.includes('TWINBERRY_DATA')&&start.includes('TemporaryDirectory'));
 assert(data.includes('#')&&data.includes('joinNow')&&data.includes('hoodPutt'));
 console.log('独立房间、活动白名单和网页模块已核对。');return end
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


const read=(p,point)=>p.evaluate(v=>window.__puttProbe(v),point);
const seat=p=>p===pages[0]?'甲':'乙';
async function until(p,test,why){
 const deadline=Date.now()+limit;
 let v;
 do{
  v=await read(p);if(test(v))return v;
  if(errors.length)throw Error(errors[0]);
  await delay(63)
 }while(Date.now()<deadline);
 throw Error(seat(p)+' '+why+'，最后状态为 '+JSON.stringify(v))
}
const both=(test,why)=>Promise.all(pages.map(p=>until(p,test,why)));
async function click(p,selector){
 last=seat(p)+' '+selector;
 const el=p.locator(selector);await el.waitFor({state:'visible'});
 await el.evaluate(e=>{if(e.closest('#lifeBody,#index9'))e.scrollIntoView({block:'center',behavior:'instant'})});
 await el.click()
}
async function photo(p,tag){
 if(!out||p.isClosed()||await p.locator('#secret9:visible').count())return;
 if(!await p.locator('#experience:visible').count()&&!await p.locator('#joinNow:visible').count())return;
 await p.screenshot({path:path.join(out,tag+'-'+(p===pages[0]?'a':'b')+'.jpg'),quality:91,timeout:18000})
}
async function openPlayer(browser,url,name){
 const context=await browser.newContext({viewport:{width:936,height:572},deviceScaleFactor:1,serviceWorkers:'block'});
 const p=await context.newPage();pages.push(p);p.setDefaultTimeout(limit);
 p.on('pageerror',e=>errors.push(safe(e.message).slice(-260)));
 p.on('console',e=>{if(e.type()==='error')errors.push(safe(e.text()).slice(-260))});
 p.on('crash',()=>errors.push(seat(p)+' 页面已崩溃'));
 await p.addInitScript(()=>localStorage.setItem('isles.graphics.v8','light'));
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:125000});
 await p.waitForSelector('body[data-ready="true"]',{timeout:125000});
 await until(p,s=>s.online&&s.joined&&s.ready&&s.guest,'未连入本机房间');
 await click(p,'#help');await click(p,'[data-command="camera"]');
 await click(p,'[data-fx="light"]');await click(p,'#viewBack');
 await click(p,'#help');await click(p,'[data-command="life"]');
 await click(p,'[data-tab9="profile"]');await click(p,'#pickRegister');
 const secret=randomBytes(18).toString('hex');secrets.push(secret);
 await p.locator('#resident9').fill(name);await p.locator('#secret9').fill(secret);
 const [reply]=await Promise.all([
   p.waitForResponse(r=>r.url().endsWith('/citizen')&&r.request().method()==='POST'&&
       r.request().postDataJSON().op==='register'),click(p,'#auth9')
 ]);
 const result=await reply.json();
 assert(reply.ok()&&result.ok,'游客转岛民失败');
 await until(p,s=>!s.guest&&!s.pending&&s.id===result.profile.id&&s.name===name,'身份更新未完成');
 assert.equal(await p.locator('#hudName9').textContent(),name);
 await p.locator('#logout9').waitFor({state:'visible'});
 console.log(seat(p),'已使用独立岛民账号进入临时房间。');
 return p
}
async function start(a,b){
 phase='地图和发球点';
 await click(a,'#close');await a.keyboard.press('KeyM');
 await a.locator('#seek9').fill('三洞推杆');
 await click(a,'[data-place="hoodPutt"]');
 assert.match(await a.locator('#goal b').textContent(),/三洞推杆/);
 await click(a,'#warp');
 await until(a,s=>s.free&&s.near.includes('推杆')&&!s.modal,'未落在推杆入口');
 await a.keyboard.press('KeyE');await click(a,'#choice0');
 const first=await until(a,s=>s.view&&s.self?.id>0,'第一席没进入比赛');
 const id=first.self.id;
 phase='真实邀请和加入';
 await until(b,s=>s.next&&s.other?.id===id&&s.wire?.id===id,'乙没有收到甲的邀请');
 await click(b,'#close');await b.keyboard.press('KeyY');
 await b.locator('#joinNow').waitFor({state:'visible'});
 assert.match(await b.locator('#joinNow').textContent(),/推杆/);
 await photo(b,'01-invite');await click(b,'#joinNow');
 const [left,right]=await both(s=>s.view&&s.self?.id===id&&s.other?.id===id&&s.status.includes('同伴 0 杆')&&s.wire?.id===id,
   '双方未加入同一场比赛');
 assert(Math.hypot(left.at[0]-right.at[0],left.at[1]-right.at[1])>1.22);
 assert(left.free&&right.free);
 await click(b,'#sessionButtons [data-key="KeyC"]');
 await until(b,s=>s.view&&s.self?.id===id,'乙无法切换俯视');
 console.log('甲按 M 传送，乙按 Y 加入。双方在线且球局、起点与零杆记录一致。')
}
async function shot(p,goal,n,idx,finished=false){
 const other=pages.find(q=>q!==p);
 phase=seat(p)+' · 第 '+n+' 杆';
 const s0=await until(p,s=>s.view&&!s.busy&&s.self?.score===n-1&&!s.self.done,'未准备好推杆');
 const pos=await read(p,goal);
 assert(pos.clear,'球场目标被界面遮挡 '+JSON.stringify(pos));
 await p.mouse.click(pos.x,pos.y);
 const aim=await read(p);
 assert(Math.abs(aim.self.power-s0.self.power)>0||Math.abs(aim.angle-s0.angle)>.001,'瞄准没有改变');
 if(p===pages[0])await p.keyboard.press('Space');else await click(p,'#sessionButtons [data-key="Space"]');
 const stand=await until(p,s=>s.self?.score===n&&s.self.index===idx&&s.self.done===finished&&!s.busy,'本次击球未正确结束');
 const received=await until(other,s=>s.wire?.id===stand.self.id&&s.other?.score===n&&s.wire.done===finished&&
    s.wire.index===idx&&Math.abs(s.wire.x-stand.self.x)<.0001&&Math.abs(s.wire.z-stand.self.z)<.0001&&
    s.status.includes('同伴 '+n+' 杆'),'远端未收到球位、杆数或结束状态');
 assert(received.wire.points===stand.self.points&&received.wire.hit===stand.self.hit,'远端进洞数或本洞杆数有误');
 console.log(phase,'完成，接收方的球位和总杆数一致。')
}
async function compete(a,b){
 await shot(b,[0,.75],1,0);
 await until(a,s=>s.ghost&&Math.abs(s.ghost[1]-s.other.z)<.0001,'没有显示同伴的橙色球');
 await photo(a,'02-court');
 await shot(a,'cup',1,1);await shot(b,'cup',2,1);
 await shot(a,[0,-.4],2,1);await photo(b,'03-overhead');
 await shot(b,[0,-.4],3,1);
 await shot(a,'cup',3,2);await shot(b,'cup',4,2);
 await shot(a,[0,.33],4,2);await shot(b,[0,.33],5,2);
 await shot(a,'cup',5,2,true);
 await until(a,s=>s.hint.includes('等待同伴完赛'),'领先者没有继续等待');
 await shot(b,'cup',6,2,true);
 const A=await until(a,s=>s.hint.includes('本局领先 1 杆')&&s.top===5,'甲的领先信息有误');
 const B=await until(b,s=>s.hint.includes('同伴领先 1 杆')&&s.top===6,'乙的最终结果有误');
 assert.deepEqual(A.score,[1,2,2]);assert.deepEqual(B.score,[2,2,2]);
 await photo(a,'04-finish');await photo(b,'04-finish');
 console.log('甲 1 + 2 + 2 = 5 杆，乙 2 + 2 + 2 = 6 杆。双方显示甲领先 1 杆。')
}


async function main(){
 const end=preflight();if(args.includes('--static-only'))return;
 const {chromium}=require(require.resolve('playwright',{paths:[__dirname,checks,path.join(src,'光照工具')]}));
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'twinberry-putt-'));
 let host,browser;
 try{
  if(out)fs.mkdirSync(out,{recursive:true});
  phase='回环房间启动';
  const runner=stageGame(temp,end);
  host=startServer(runner,temp);
  const url=await host.ready;
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||
     (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
     args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader',
           '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  phase='本机两个独立浏览器会话';
  const a=await openPlayer(browser,url,'榕荫小禾'),b=await openPlayer(browser,url,'云石小雨');
  assert.notEqual(a.context(),b.context());
  const before=await both(s=>s.online&&s.joined&&s.peer&&!s.guest&&!s.full,'岛民尚未在同一房间相遇');
  assert.notEqual(before[0].id,before[1].id);assert.notEqual(before[0].seat,before[1].seat);
  await start(a,b);await compete(a,b);
  phase='退场和结算';
  await a.keyboard.press('KeyE');await click(b,'#sessionButtons [data-key="KeyE"]');
  const after=await both(s=>s.joined&&s.peer&&!s.other&&!s.self&&!s.next&&!s.activity&&s.free,'比赛结束后仍在球场或旧邀请没有消失');
  for(let i=0;i<2;i++){
    assert.equal(after[i].cash,before[i].cash,'免费球赛不得扣款');
    assert.equal(after[i].id,before[i].id,'岛民身份不一致');
    assert.equal(after[i].top,5+i,'个人最佳记录有误')
  }
  assert.deepEqual(errors,[]);
  if(out)fs.writeFileSync(path.join(out,'putt-results.json'),JSON.stringify({
     relayedShots:11,winner:'A',answers:after.map(s=>s.top),noFees:true,returned:true
  },null,2));
  console.log('双方正常退场，个人记录分别保留，未扣费。')
 }catch(e){
  console.error('阶段',phase,'最后的操作',last);
  for(const p of pages){
   if(!p.isClosed())try{console.error(seat(p),safe(JSON.stringify(await read(p))));await photo(p,'failure')}catch{}
  }
  throw e
 }finally{
  try{if(browser)await browser.close()}
  finally{
   try{if(host)await host.stop()}
   finally{fs.rmSync(temp,{recursive:true,force:true})}
  }
  console.log('两个浏览器会话与本机房间已经关闭，临时档案已清理。')
 }
}
main().catch(e=>{console.error(safe(e.stack||e).slice(0,1550));process.exitCode=1});
