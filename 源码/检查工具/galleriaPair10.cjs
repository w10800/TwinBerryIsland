// Two fresh clients on the loopback-only room. Use the published map and
// the position received by the opposite seat. No game debug hook is needed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const {spawn}=require('node:child_process');
const dir=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'mall-pair-'));
fs.mkdirSync(dir,{recursive:true});
async function run(){
 const room=spawn(process.env.PYTHON||'python3',['-B',path.join(__dirname,'本机房间.py')]);
 const ready=new Promise((resolve,reject)=>{
    let log='';
    room.stdout.on('data',b=>{
       log+=b;
       const site=log.match(/http:\/\/127\.0\.0\.1:\d+\/[a-zA-Z0-9_-]+\//);
       if(site)resolve(site[0])
    });
    room.stderr.on('data',b=>console.error(b.toString().slice(-330)));
    room.on('error',reject);room.on('exit',()=>reject(Error('本机房间提前退出')))
 });
 let browser;
 const players=[],positions=[],replies=[0,0],sent=[],errors=[];
 const at=i=>positions[1-i]?.peer;
 const wait=async fn=>{
    const start=Date.now();
    while(!fn()){
       if(Date.now()-start>27000)throw Error('两个席位未同步 '+JSON.stringify([at(0),at(1)]).slice(0,862));
       await players[0].page.waitForTimeout(95)
    }
 };
 try{
    const url=await ready;
    browser=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||
       (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
       args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling']});
    for(let i=0;i<2;i++){
       const mobile=!!i;
       const page=await browser.newPage({viewport:i?{width:844,height:390}:{width:1216,height:736},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
       page.setDefaultTimeout(35000);
       await page.addInitScript(()=>localStorage.setItem('isles.graphics.v8','light'));
       page.on('pageerror',e=>errors.push(String(e)));
       page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-323))});
       page.on('response',r=>{
          if(!r.url().endsWith('/sync'))return;
          r.json().then(msg=>{
             const p=r.request().postDataJSON();
             sent[i]={warp:p.warp,x:p.x,y:p.y,z:p.z};
             positions[i]=msg;replies[i]++
          }).catch(()=>{})
       });
       const el=selector=>page.locator(selector).first(),click=selector=>mobile?el(selector).tap():el(selector).click();
       players.push({page,el,click});
       await page.goto(url,{timeout:160000});
       await page.waitForSelector('body[data-ready=true]',{timeout:160000});
       await page.waitForFunction(()=>['邀请同伴','双人在线'].includes(document.getElementById('net').textContent),null,{timeout:66000})
    }
    await wait(()=>positions.every((s,i)=>s?.seat===i)&&at(0)&&at(1));
    const visit=async(id,term,target,label,region)=>{
       const before=[at(0).warp,at(1).warp],labels=[];
       for(const {page,el,click} of players){
          await click('#radar');await el('#seek9').fill(term);
          await click('[data-place="'+id+'"]');await click('#tryHere');
          await el('#gaSearch').waitFor({state:'visible'});
          if(target==='food'){
             await el('#gaFilter').selectOption('food');
             labels.push(await el('#gaRows button b').innerText());await click('#gaRows button')
          }else await click('#'+target);
          await el('#shade').waitFor({state:'hidden'});
          await page.waitForFunction(x=>document.getElementById('region').textContent.includes(x),region)
       }
       if(labels.length)assert.equal(labels[0],labels[1]);
       // Opening an experience can place a player at its street entrance
       // before they choose a floor. Wait for both final moves to complete
       // a round trip, without counting that intermediate warp as arrival.
       const after=replies.slice();
       await wait(()=>[0,1].every(i=>{
          const p=at(i),q=sent[i];
          return p&&q&&replies[i]>after[i]+1&&p.warp>before[i]&&p.warp===q.warp&&
             Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<.12
       }));
       const [a,b]=[at(0),at(1)],gap=Math.hypot(a.x-b.x,a.z-b.z);
       assert(Math.abs(a.y-b.y)<.14&&gap>.602&&gap<4.11,label+' 落点 '+JSON.stringify([gap,a.y,b.y]));
       console.log('通过',label,labels[0]||'',gap.toFixed(2),a.y.toFixed(2));
       if(['gaMain','gaSky','gaB1'].includes(target))for(const [i,p] of players.entries())
          await p.page.screenshot({path:path.join(dir,target+'-'+i+'.jpg'),quality:92});
       return a.y
    };
    const step=(target,label,region='晴川环汇')=>visit('citystep_kite','晴川环汇',target,label,region);
    const entry=await step('gaEntry','晴川东岸 · 正门');
    const second=await step('gaMain','东园 · 主中庭','2F');
    const bridge=await step('gaSky','跨街同行','空中连廊');
    assert(Math.abs(second-entry-8.2)<.15&&Math.abs(bridge-second-6.4)<.15);
    await step('food','同一家餐厅');
    await visit('cityfruit_terrace','万蕊花穹','gaSky','花市 · 南北天桥','空中连廊');
    await visit('citywork_terrace','地下通道','gaB1','工场 · 地下展廊','B1');
    // Use the real map, shelf and waiting-seat buttons; no page hooks.
    const doorList=async(p,term,selector='.point104')=>{
       await p.click('#help');await p.click('[data-command=outing]');await p.click('#cityLink104');
       await p.el('#cityQuery104').fill(term);await p.click(selector)
    };
    const target=async(p,i)=>{await p.click('[data-city="sit:'+i+'"]');await p.el('#shade').waitFor({state:'hidden'})};
    const active=async(p,k)=>p.click('[data-key="'+k+'"]');
    const together=async(before,mode)=>{
       await wait(()=>[0,1].every(i=>at(i)?.warp>before[i]&&(at(i).mode||'')===mode));
       await players[0].page.waitForTimeout(970)
    };
    for(const f of ['风谷书屋','麦穗烘焙','牧场乳坊 3号亭']){
       const before=players.map((p,i)=>at(i).warp);
       for(const p of players)await doorList(p,'风织原野 B馆 2F '+f);
       await Promise.all(players.map(p=>p.click('.serve104')));
       await together(before,'');
       const [a,b]=[at(0),at(1)],gap=Math.hypot(a.x-b.x,a.z-b.z);
       assert(gap>=1.21&&gap<=2.78&&[a,b].every(p=>Math.abs(p.y-107.006)<.095),'同店 '+f+' '+gap);
       if(f==='风谷书屋')for(const [i,p]of players.entries())await p.page.screenshot({path:path.join(dir,'shop-entry-'+i+'.jpg'),quality:91});
       console.log('通过 B馆 2F',f,gap.toFixed(3))
    }
    // A small side room, a working upper floor and a narrow exhibition bay.
    // Both controls use exactly the same public guide as the player.
    for(const [term,selector,y,tag] of [
       ['暮岭云舍 E馆 2F 山茶休憩小厅','.serve104',93.006,'salon'],
       ['南坡石磨坊','[data-city="level:1"]',13.594,'mill'],
       ['星湾玻璃工坊','[data-city="level:1"]',6.281,'glass']
    ]){
       const before=players.map((p,i)=>at(i).warp);
       for(const p of players)await doorList(p,term);
       await Promise.all(players.map(p=>p.click(selector)));
       await together(before,'');
       const [a,b]=[at(0),at(1)],gap=Math.hypot(a.x-b.x,a.z-b.z);
       assert(gap>=1.21&&gap<=3.62&&[a,b].every(p=>Math.abs(p.y-y)<.114),term+JSON.stringify([gap,a.y,b.y]));
       for(const [i,p] of players.entries())await p.page.screenshot({path:path.join(dir,tag+'-'+i+'.jpg'),quality:91});
       console.log('通过',term,gap.toFixed(3),a.y.toFixed(3))
    }
    for(const [id,term,index,expected,angle] of [
        ['cloudMeetE104','东翼会合区',2,'休息',Math.PI],['cloudWork104','办公休息室',1,'休息',0],
        ['way104-liner/0','红杉谷',0,'候车',null]]){
       const before=players.map((p,i)=>at(i).warp);
       for(const p of players){
          if(expected==='候车'){
             await p.click('#help');await p.click('[data-command=outing]');await p.click('#cityLink104');
             await p.click('[data-city="group:11"]');await p.click('[data-city="kind:bus"]');
             await p.el('#cityQuery104').fill('H01');
             await p.click('[data-city="view:'+id+'"]')
          }else await doorList(p,term,'[data-city="view:'+id+'"]')
       }
       await Promise.all(players.map((p,j)=>target(p,index+j)));
       await together(before,expected);
       const first=[at(0),at(1)],gap=Math.hypot(first[0].x-first[1].x,first[0].z-first[1].z);
       assert(gap>.605&&gap<2.01,'座间距 '+term+' '+gap);
       for(const p of first){
          assert.equal(p.mode,expected);
          if(angle!=null)assert(Math.cos(p.yaw-angle)>.9989,'坐向 '+p.yaw)
       }
       await players[0].page.keyboard.down('ArrowRight');
       await players[0].page.waitForTimeout(612);await players[0].page.keyboard.up('ArrowRight');
       await players[0].page.waitForTimeout(420);
       assert(Math.cos(at(0).yaw-first[0].yaw)>.9999,'环顾时同伴端坐姿转动');
       for(const [i,p] of players.entries()){
          await active(p,'KeyC');await p.page.waitForTimeout(610);
          await p.page.screenshot({path:path.join(dir,'seated-'+index+'-'+i+'.jpg'),quality:92})
       }
       await Promise.all(players.map(p=>active(p,'KeyE')));
       await wait(()=>!at(0)?.mode&&!at(1)?.mode);
       console.log('通过',term,expected,'席距',gap.toFixed(3),'起身')
    }
    assert.deepEqual(errors,[]);
    console.log('双人商场、航站楼和候车检查通过')
 }finally{
    try{if(browser)await browser.close()}finally{room.kill()}
 }
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
