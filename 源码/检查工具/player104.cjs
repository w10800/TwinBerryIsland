// Isolated player-card fixture. Run with --src=<frozen 源码> before merging,
// or against the enclosing source tree after merging. No server or real profile.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process'),readline=require('node:readline');
const {chromium}=require('playwright');
const base=path.resolve(__dirname,'..');
const src=path.resolve(process.argv.find(a=>a.startsWith('--src='))?.slice(6)||base);
const output=process.env.OUT;
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'isle-104-'));
const tmpl=path.join(tmp,'pass.html');
const read=k=>fs.readFileSync(fs.existsSync(path.join(base,k))?path.join(base,k):path.join(src,k),'utf8');
const script=k=>read(k+'.js');
const slice=(k,a,b)=>{
 const s=script(k),start=a?s.indexOf(a):0,end=b?s.indexOf(b,start):s.length;
 assert(start>=0&&end>start,k+' '+a+' '+b);
 return s.slice(start,end)
};
const css=['game','journey','galleria10','ninth','connections10','builder9','closet103','player104'].map(k=>read(k+'.css')).join('\n');
const layout=read('layout.html').split('<script>')[0].replace('/*styles*/',()=>css);
fs.writeFileSync(tmpl,layout+'</body></html>');
const parts=[
 'const civicSpec='+read('civic.json')+';',
 slice('scene',null,'const canv='),`
 const state={seat:0,modal:'',travel:'',started:true,joined:false,full:false,peer:null,seen:new Set(),time:0,nav:''};
 const P={x:25.38,y:2,z:22.42,yaw:.38,pitch:-.12},canv=$('view'),supportAt=()=>0;
 let fxPreference='ultra';
 const graphicsGate10={pending:null},shortAngle=x=>x,noop=()=>{},unlock=noop,chime=noop,closeTalk=noop;
 const trace=[],toast=t=>trace.push(String(t)),Land9={areas:[],endPreview:noop};
 const IslandClock={minutes:540,name:()=>'晴昼',packet:noop,sync:noop};
 const Trips={active:null,canJoin:()=>!!state.peer?.trip?.id,peer:()=>state.peer?.trip,
    join:()=>{trace.push('join');closeSheet();return true},leave:noop,net:noop,sync:noop,seenRemote:noop};
 const entries={start:[0,0,1,0,0]},bySpot=()=>({name:'起点'}),game={},Massif={restoredSite:()=>null};
 const permitted9=()=>!state.locked,safeSite=(x,z,y)=>state.unsafe?null:{x,z,y},place=(x,z,yaw,pitch,y)=>Object.assign(P,{x,y,z,yaw,pitch});
 const ticks=[],optics={reset:noop},flight={},discover=noop,village=[],surfaceAt=()=>0;
 const Connections10={cancel:noop},navTarget=()=>null,stamp=noop;
 const Wealth104={open:opts=>{trace.push(opts);closeSheet()}};
 const showMap=()=>sheet('map','地图','');
 const hop104={buffered:false};
 let fall=0,jumpQueue=0,miniTime=0,dialogueNPC=null,myBoat={x:0,z:0,yaw:0};
 function setSeat(i){state.seat=i;$('name').textContent=roleNow()}
 const travelMode=()=>'步行';
 `,
 slice('life','const playerNames=', 'function marker('),script('network'),script('citizen'),
 slice('destinations','function warpSite(','function stairTarget('),
 slice('atlas','function navigateTo(','\n'),slice('atlas','function sheet(','function showMap('),
 slice('atlas',"$('close').onclick=",'\n'),
 script('outfit9'),script('civilian'),
];
const photo=()=>{
 const tx=script('textures');
 const packed=JSON.parse(tx.match(/Object.entries\((\{.*?\})\)/)[1]);
 return [tx.replace(/Object.entries\((\{.*?\})\)/,()=>('Object.entries('+JSON.stringify({fabric:packed.fabric,fabricN:packed.fabricN})+')')),
 'const ren=new T.WebGLRenderer({canvas:canv,antialias:false});ren.shadowMap.enabled=true;ren.shadowMap.autoUpdate=false;',
 slice('scene','const N=512','let fxPreference='),slice('scene','T.ShaderChunk.colorspace_fragment='),
 slice('models',null,'function decodeModels'),script('people'),script('人物素材/islanders103'),
 "makeup.studio=modelMap('妆面','"+fs.readFileSync(path.join(src,'人物素材/face103.webp')).toString('base64')+"',false,true);",
 ...['style103','faceArt103','atelier103','portrait103','actors','wardrobe','pedestrian10'].map(script),
 'const partnerModels=[playerSlot103("red"),playerSlot103("blue")];'];
};
function program(real){
 return ['(async()=>{"use strict";',...parts,...(real?photo():[
    'const mapLoad=[],Style103={},ren={getContext:()=>({isContextLost:()=>true})}'
 ]),script('closet103'),script('player104'),slice('play',null,'function spin('),
 `await Promise.all([...mapLoad,Citizen.init()]);$('loading').hidden=true;document.body.dataset.ready='true';
 window.test={P,state,trace,Citizen,Life9,IslandClock,Player104,showRoom,closeSheet,ren,
   quality:k=>{fxPreference=k},
   sync:async()=>{clearTimeout(poll);await network();clearTimeout(poll)}};
 })().catch(e=>{console.error(e.stack);document.body.dataset.ready='failed'})`].join('\n;\n')
}
const sessionErrors=[];
async function pageFor(browser,real,bridge=null,touch=false,volatile=false){
 const page=await browser.newPage({offline:true,viewport:{width:930,height:697},hasTouch:touch});
 page.setDefaultTimeout(13000);
 page.on('pageerror',err=>{sessionErrors.push(err.message);console.error(err.stack?.slice(0,800))});
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('暂用席位徽章')){sessionErrors.push(m.text().slice(0,240));console.error(m.text().slice(0,900))}});
 await page.goto(pathToFileURL(tmpl).href);
 if(bridge){
   await page.exposeFunction('bridge',bridge);
   await page.evaluate(()=>{
     window.ROOM={url:'http://127.0.0.1/fixture/',qr:false};
     // Both fetch and the pagehide leave beacon use the same in-memory
     // transport, with the unchanged sync() function on the other end.
     navigator.sendBeacon=(url,body)=>{
       window.beacon=window.bridge([url,JSON.parse(body)]);
       return true
     };
     window.fetch=async(url,{body})=>{
       if(window.drop)throw Error('simulated disconnect');
       const data=await window.bridge([url,JSON.parse(body)]);
       return {ok:true,json:()=>data}
     }
   })
 }
 if(volatile)await page.evaluate(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('no storage')}}));
 await page.addScriptTag({content:real?script('three.min'):'window.THREE={Vector3:class{}}'});
 await page.addScriptTag({content:program(real)});
 await page.waitForSelector('body[data-ready]',{timeout:18000});
 assert.equal(await page.getAttribute('body','data-ready'),'true');
 return page
}
const action=k=>'[data-player104="'+k+'"]';
const tap=(p,k)=>p.click(k.startsWith('#')||k.startsWith('.')?k:action(k));
async function shot(p,key){
 if(!output)return;
 fs.mkdirSync(output,{recursive:true});
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
 await p.screenshot({path:path.join(output,key+'.png')})
}
const loginName='蓝莓山茶花日落拾光旅客甲乙丙丁戊己'.slice(0,16);
const gamePwd=require('node:crypto').randomUUID();
async function auth(p,name=loginName,secret=gamePwd){
 await p.fill('[name=resident]',name);
 await p.fill('[name=secret]',secret);
 if(await p.locator('.ps-check input').count())await p.check('.ps-check input');
 await p.click('.ps-form button')
}
async function inspect(p){
 const overflow=await p.evaluate(()=>{
   const el=document.getElementById('sheet');
   return [...el.querySelectorAll('button,input,.ps-line,.ps-data,#pass104'),el].filter(n=>{
      const b=n.getBoundingClientRect();
      return b.width&&((n.scrollWidth>n.clientWidth+1)||b.left<0||b.right>innerWidth+1||
         (n.matches('button')&&(b.width<43.9||b.height<43.9)))
   }).map(n=>[n.outerHTML.slice(0,65),n.scrollWidth,n.clientWidth,n.clientHeight])
 });
 assert.deepEqual(overflow,[])
}
async function desktop(p){
 await tap(p,'#invite');await p.waitForSelector('.ps-ready');await inspect(p);
 await shot(p,'01-card');
 const cardSize=()=>p.evaluate(()=>{
    const c=document.querySelector('#pass104 canvas');
    return [c.width,c.height,c.clientWidth,c.clientHeight]
 });
 const [w,h,cw,ch]=await cardSize();
 assert.equal(w,Math.round(cw*2.25));assert.equal(h,Math.round(ch*2.25));
 console.log('ultra ✔ still size',w,h);
 for(const quality of ['light','auto','high','ultra']){
    await p.evaluate(q=>{test.quality(q);test.Player104.open()},quality);
    await p.waitForSelector('.ps-ready');
    const [width,height,cssW,cssH]=await cardSize();
    if(quality==='ultra'){assert.equal(width,w);assert.equal(height,h)}
    else{assert(width<=Math.round(cssW*1.79));assert(height<=Math.round(cssH*1.79))}
 }
 assert.equal(await p.evaluate(()=>document.activeElement.id),'close');
 await p.keyboard.press('Shift+Tab');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.player104),'close');
 await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'close');
 await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>test.state.modal),'');
 await p.keyboard.press('Shift+i');await p.waitForSelector('#pass104');
 await tap(p,'welcome');await inspect(p);await tap(p,'close');
 await p.keyboard.press('i');await p.waitForSelector('#solo');await tap(p,'#solo');
 await tap(p,'#joinIcon');await tap(p,'#solo');
 await tap(p,'#invite');await tap(p,'room');await tap(p,'#solo');
 const portrait=()=>p.evaluate(()=>document.querySelector('#pass104 canvas').toDataURL().slice(1000,1150));
 await tap(p,'#invite');await p.waitForSelector('.ps-ready');
 const red=await portrait(),gpu=await p.evaluate(()=>test.ren.info.memory);
 await tap(p,'closet');await tap(p,'#cancel103');await p.waitForSelector('.ps-ready');
 assert.equal(await portrait(),red);
 await tap(p,'closet');
 await p.click('[data-slot=model][data-id=blue]');await p.click('[data-set="1"]');await tap(p,'#save103');
 await p.waitForSelector('.ps-ready');await inspect(p);
 assert.notEqual(await portrait(),red);
 assert.equal(await p.evaluate(()=>test.Citizen.profile.appearance.model),'blue');
 await tap(p,'bag');await p.waitForSelector('#looksBag103');await tap(p,'#close');
 await tap(p,'#invite');await tap(p,'wallet');
 assert.deepEqual(await p.evaluate(()=>test.trace.at(-1)),{id:'profile',service:'home'});
 await p.evaluate(()=>test.Life9.open('profile'));await tap(p,'#myPass104');
 await p.evaluate(()=>test.state.airborne=true);await tap(p,'save');
 assert.match(await p.innerText('#moveError'),/停稳/);
 await p.evaluate(()=>test.state.airborne=false);
 await tap(p,'save');await p.waitForSelector(action('resume'));
 const initial=await p.evaluate(()=>({id:test.Citizen.profile.id,s:test.Citizen.profile.position}));
 await p.evaluate(()=>{test.P.x=952;test.state.locked=true});await tap(p,'resume');
 assert.match(await p.innerText('#moveError'),/房卡/);assert.equal(await p.evaluate(()=>test.P.x),952);
 await p.evaluate(()=>{test.state.locked=false;test.state.unsafe=true});await tap(p,'resume');
 assert.match(await p.innerText('#moveError'),/安全落点/);
 await p.evaluate(()=>test.state.unsafe=false);await tap(p,'resume');
 assert.deepEqual(await p.evaluate(()=>test.P),initial.s);
 await tap(p,'#invite');await tap(p,'register');
 await auth(p,'x','oops');await p.waitForSelector('#moveError:not([hidden])');
 assert.match(await p.innerText('#moveError'),/用户/);
 await p.focus('[name=resident]');
 await p.evaluate(()=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',isComposing:true,bubbles:true})));
 await p.keyboard.type('miut');assert.equal(await p.evaluate(()=>test.state.modal),'player104');
 await p.setViewportSize({width:360,height:560});await inspect(p);
 await auth(p);await p.waitForSelector(action('account'));await inspect(p);await shot(p,'02-member-small');
 assert.deepEqual(await p.evaluate(()=>({id:test.Citizen.profile.id,s:test.Citizen.profile.position})),initial);
 await tap(p,'account');await inspect(p);await tap(p,'logout');await tap(p,'home');
 assert.equal(await p.evaluate(()=>test.Citizen.profile.guest),false);
 await tap(p,'account');await tap(p,'logout');await tap(p,'confirm');await p.waitForSelector(action('login'));
 assert.equal(await p.evaluate(()=>test.Citizen.profile.guest),true);
 await tap(p,'login');await auth(p,loginName,gamePwd+'X');await p.waitForSelector('#moveError:not([hidden])');
 assert.match(await p.innerText('#moveError'),/密码/);
 await auth(p);await p.waitForSelector(action('account'));
 assert.deepEqual(await p.evaluate(()=>({id:test.Citizen.profile.id,s:test.Citizen.profile.position})),initial);
 assert.equal(await p.evaluate(()=>test.Citizen.profile.appearance.model),'blue');
 for(const [width,height] of [[320,568],[390,844],[480,700],[568,320],[844,390],[920,768]]){
   await p.setViewportSize({width,height});await inspect(p);
   if(width===568){await p.evaluate(()=>test.Player104.open());await p.waitForSelector('.ps-ready');await shot(p,'03-landscape')}
 }
 await p.waitForSelector('.ps-ready');
 const afterOutfit=await p.evaluate(()=>test.ren.info.memory);
 await p.evaluate(async()=>{
    for(let j=0;j<28;j++){
      test.Player104.close();
      await Promise.resolve();
      if(!test.Player104.open())throw Error('failed open');
      await new Promise(r=>requestAnimationFrame(r))
    }
 });
 assert.deepEqual(await p.evaluate(()=>test.ren.info.memory),afterOutfit);
 await tap(p,'#close');await p.waitForFunction(()=>!document.querySelector('#sheet').hasAttribute('aria-modal'));
 assert.equal(await p.evaluate(()=>document.activeElement.id),'view');
 await p.reload();
 await p.addScriptTag({content:'window.THREE={Vector3:class{}}'});
 await p.addScriptTag({content:program(false)});
 await p.waitForSelector('body[data-ready=true]');
 await tap(p,'#invite');await tap(p,'login');await auth(p);
 await p.waitForSelector(action('account'));
 assert.deepEqual(await p.evaluate(()=>({id:test.Citizen.profile.id,s:test.Citizen.profile.position})),initial);
 assert.equal(await p.evaluate(()=>test.Citizen.profile.appearance.model),'blue');
 console.log('offline ✔ real 3D and closet, old account page, wallet adapter, position permissions, keyboard, 6 sizes, login and logout, 28 reopens',gpu,afterOutfit)
}
const py=String.raw`
from pathlib import Path
from importlib.util import spec_from_file_location,module_from_spec
import json,sys
base=Path(sys.argv[1])
def load(path, name):
    spec=spec_from_file_location(name,path)
    mod=module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod
room=load(base.parent/'房间服务.py','isolated_room')
c=room.civic=load(base/'civic.py','isolated_civic')
acc=room.accounts=c.Accounts(json.loads((base/'civic.json').read_text(encoding='utf8')),folder=Path(sys.argv[2]))
tokens={}
for line in sys.stdin:
    url,d=json.loads(line)
    try:
        if url=='./sync':
            result=room.sync(d)
        elif url=='./citizen':
            k=d['client']
            result,cookie=acc.request(d,tokens.get(k,''))
            if cookie: tokens[k]=cookie
        elif url=='expire':
            acc.sessions.clear()
            result=True
        elif url=='empty':
            room.SEATS[:]=[None,None]
            result=True
        else:
            raise ValueError(url)
    except c.Denied as e:
        result={'ok':False,'message':e.message,'code':e.code}
    print(json.dumps(result),flush=True)
`;
function server(){
 const proc=spawn(process.env.PYTHON||'python3',['-B','-u','-c',py,src,tmp],{stdio:['pipe','pipe','inherit']});
 const waits=[];
 readline.createInterface({input:proc.stdout}).on('line',line=>waits.shift().res(JSON.parse(line)));
 proc.on('exit',()=>{for(const w of waits.splice(0))w.rej(Error('test account process stopped'))});
 return {send:q=>new Promise((res,rej)=>{waits.push({res,rej});proc.stdin.write(JSON.stringify(q)+'\n')}),stop:()=>proc.stdin.end()}
}
async function roomTests(browser){
 const db=server();
 try{
    const p=await pageFor(browser,true,db.send,true);
    const sync=()=>p.evaluate(()=>test.sync());
    const mate={id:'blueberrytest2',x:35,y:2,z:47,yaw:.3,speed:0,mode:'步行',stamps:[]};
    await sync();await p.setViewportSize({width:375,height:680});
    await p.tap('#invite');await p.waitForSelector('.ps-ready');await inspect(p);
    assert.match(await p.innerText('[data-mode]'),/房间在线/);
    await p.evaluate(()=>test.IslandClock.minutes=1190);
    await tap(p,'welcome');assert.match(await p.innerText('.ps-lessons'),/摇杆/);await inspect(p);
    await p.waitForSelector('.ps-ready');await shot(p,'06-guide');
    await p.evaluate(()=>test.IslandClock.minutes=1050);
    await tap(p,'home');await tap(p,'room');await p.waitForSelector('#link');
    assert.equal(await p.inputValue('#link'),'http://127.0.0.1/fixture/');
    await tap(p,'#close');await p.tap('#invite');
    assert.equal((await db.send(['./sync',mate])).seat,1);
    await sync();await p.waitForSelector(action('meet'));await inspect(p);await shot(p,'04-companion');
    await tap(p,'follow');assert.equal(await p.evaluate(()=>test.state.nav),'peer');
    await p.tap('#invite');await tap(p,'chat');await p.waitForSelector('#chatInput');await tap(p,'#close');
    await p.tap('#invite');await p.evaluate(()=>test.state.locked=true);
    await tap(p,'meet');assert.match(await p.innerText('#moveError'),/房门/);
    await p.evaluate(()=>test.state.locked=false);await tap(p,'meet');
    assert.equal(await p.evaluate(()=>test.P.z),mate.z+1.32*Math.sin(mate.yaw));
    assert.equal(await p.evaluate(()=>test.P.x),mate.x+1.32*Math.cos(mate.yaw));
    await db.send(['./sync',{...mate,trip:{kind:'wheel',id:912}}]);await sync();await p.tap('#invite');
    assert.match(await p.innerText(action('meet')),/加入活动/);
    await tap(p,'meet');assert.equal(await p.evaluate(()=>test.trace.at(-1)),'join');
    await p.tap('#invite');await p.evaluate(()=>window.drop=true);await sync();
    await p.waitForSelector(action('meet'),{state:'hidden'});
    assert.match(await p.innerText('[data-mode]'),/重连/);
    await p.evaluate(()=>window.drop=false);await sync();await p.waitForSelector(action('meet'));
    await db.send(['./sync',{id:mate.id,leave:true}]);await sync();await p.waitForSelector(action('meet'),{state:'hidden'});
    await tap(p,'save');await p.waitForSelector(action('resume'));
    const before=await p.evaluate(()=>test.Citizen.profile);
    await tap(p,'register');await auth(p,'海蓝岛民');await p.waitForSelector(action('account'));
    const after=await p.evaluate(()=>test.Citizen.profile);
    assert.deepEqual(before.position,after.position);assert.equal(before.id,after.id);
    await tap(p,'account');await tap(p,'logout');await tap(p,'confirm');await p.waitForSelector(action('login'));
    await tap(p,'login');await inspect(p);await shot(p,'05-account');
    await p.fill('[name=resident]','海蓝岛民');await p.fill('[name=secret]',gamePwd);
    await p.click('.ps-form button');assert.equal(await p.evaluate(()=>test.Citizen.profile.guest),true);
    await p.check('.ps-check input');await p.click('.ps-form button');await p.waitForSelector(action('account'));
    assert.equal(await p.evaluate(()=>test.Citizen.profile.id),before.id);
    await db.send(['expire',{}]);await p.evaluate(()=>test.Citizen.refresh());
    await p.waitForSelector(action('fresh'));await auth(p,'海蓝岛民');await p.waitForSelector(action('account'));
    assert.deepEqual(await p.evaluate(()=>test.Citizen.profile.position),before.position);
    await db.send(['expire',{}]);await p.evaluate(()=>test.Citizen.refresh());await tap(p,'fresh');await tap(p,'confirm');await p.waitForSelector(action('login'));
    assert.equal(await p.evaluate(()=>test.Citizen.profile.guest),true);
    await db.send(['empty',{}]);await db.send(['./sync',mate]);await db.send(['./sync',{...mate,id:'otherslot001'}]);
    await sync();await p.waitForFunction(()=>test.state.modal==='room'&&test.state.full);
    await db.send(['./sync',{id:'otherslot001',leave:true}]);await sync();
    assert.equal(await p.evaluate(()=>test.state.modal),'');
    await p.tap('#invite');await p.waitForSelector('.ps-ready');
    assert.match(await p.innerText('[data-nick]'),/大蓝莓/);
    assert.match(await p.innerText('[data-friend]'),/大草莓/);
    assert.deepEqual(await p.evaluate(async()=>{
       dispatchEvent(new PageTransitionEvent('pagehide'));
       return await window.beacon
    }),{bye:true});
    assert.equal((await db.send(['./sync',mate])).peer,null);
    await p.close();
    console.log('room ✔ separate SQLite, sync, 2 seats, leave and reconnect, permission checks, room invitation, session expiry, re-login, guest reset, full room recovery')
 }finally{db.stop()}
}
async function dismissedFormTest(browser){
 // A late registration reply may update the account, but must not redraw a
 // different sheet or create a second user when Return is pressed twice.
 const p=await pageFor(browser,false);
 await p.evaluate(()=>{
   const c=test.Citizen,register=c.register;
   window.submitCount=0;
   c.register=(...args)=>new Promise(resolve=>{
     window.submitCount++;
     window.finishAuth=()=>resolve(register(...args))
   })
 });
 await tap(p,'#invite');await tap(p,'register');await auth(p,'边港旅人');
 await p.evaluate(()=>document.querySelector('form').requestSubmit());
 assert.equal(await p.evaluate(()=>window.submitCount),1);
 await p.keyboard.press('Escape');await p.keyboard.press('i');
 await p.evaluate(()=>window.finishAuth());await p.waitForFunction(()=>!test.Life9.pending);
 assert.equal(await p.evaluate(()=>test.state.modal),'room');
 await tap(p,'#solo');await tap(p,'#invite');
 assert.equal(await p.innerText('[data-nick]'),'边港旅人');
 await p.close();console.log('navigation ✔ duplicate submission and delayed reply')
}
async function volatileTest(browser){
 const p=await pageFor(browser,false,null,false,true);
 await tap(p,'#invite');await inspect(p);
 assert.match(await p.innerText('[data-source]'),/仅本次/);
 assert.equal(await p.locator(action('register')).count(),0);
 await tap(p,'save');await p.waitForSelector(action('resume'));assert.match(await p.innerText('#moveError'),/本次/);
 await p.close();console.log('volatile ✔ unavailable storage')
}
(async()=>{
 let browser;
 try{
    const executablePath=process.env.CHROME_BIN;
    browser=await require(path.join(src,'检查工具/launchCheck10.cjs'))(chromium,{headless:true,executablePath,channel:!executablePath&&process.platform==='darwin'?'chrome':undefined,
      args:['--disable-background-networking','--no-first-run','--disable-crash-reporter','--disable-component-update','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    const p=await pageFor(browser,true);await desktop(p);await p.close();
    await roomTests(browser);await volatileTest(browser);await dismissedFormTest(browser);
    assert.deepEqual(sessionErrors,[]);console.log('PASS')
 }finally{
    await browser?.close();
    fs.rmSync(tmp,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e);process.exitCode=1});
