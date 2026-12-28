'use strict';
// Run against the built game in two isolated, temporary profiles. Events
// come from the actual UI. Assertions read the partner seen over /sync.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const dir=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'twin-mountain-pair-'));
fs.mkdirSync(dir,{recursive:true});
const suites=new Set((process.env.ONLY||'karst10,passRoad10,pearlCruise10,jadeIncline10,meadowSport10,meadowPicnic10,groveBird10').split(',').map(x=>x.trim()));
for(const k of suites)assert(['karst10','passRoad10','pearlCruise10','jadeIncline10','meadowSport10','meadowPicnic10','groveBird10'].includes(k),'Unknown itinerary '+k);
const scale=Math.max(1,Number(process.env.TIME_SCALE)||1.75);
const room=spawn(process.env.PYTHON||'python3',['-B',path.join(__dirname,'本机房间.py')],{stdio:['ignore','pipe','pipe']});
const ready=new Promise((resolve,reject)=>{
  let data='';
  const timer=setTimeout(()=>reject(new Error('本机临时房间启动超时')),30000);
  room.stdout.on('data',bytes=>{
    data+=String(bytes);
    const m=data.match(/http:\/\/127\.0\.0\.1:\d+\/[a-zA-Z0-9_-]+\//);
    if(m){clearTimeout(timer);resolve(m[0])}
  });
  room.stderr.on('data',b=>console.error(String(b).slice(-480)));
  room.on('error',e=>{clearTimeout(timer);reject(e)});
  room.on('exit',code=>{clearTimeout(timer);reject(new Error('临时房间退出 '+code))})
});
(async()=>{
  let browser,desk,phone,phase='房间初始化';
  const packets=new Map(),events=[],errors=[],observed=new Set();
  const name=p=>p===desk?'desktop':'touch',other=p=>p===desk?phone:desk;
  const peer=p=>packets.get(other(p))?.msg?.peer;
  const trip=p=>peer(p)?.trip||{};
  const point=p=>[p?.x,p?.y,p?.z].map(v=>Number.isFinite(v)?+v.toFixed(3):null);
  const describe=p=>({client:name(p),at:point(peer(p)),trip:trip(p)});
  const samples=()=>[desk,phone].map(describe);
  function record(label){
    events.push({label,frame:samples()});
    console.log('通过',label,events.at(-1).frame.map(e=>e.at))
  }
  const delay=n=>new Promise(resolve=>setTimeout(resolve,n));
  async function until(label,test,limit=15500){
    phase=label;
    const end=Date.now()+limit*scale;
    while(Date.now()<end){
      if(errors.length)throw new Error(errors.join('\n'));
      if(test())return;
      await delay(58)
    }
    throw Error('未达到预期 '+label+' '+JSON.stringify(samples()))
  }
  async function click(p,sel){
    const q=typeof sel==='string'?p.locator(sel):sel;
    return p===phone?q.tap():q.click()
  }
  const key=(p,k)=>p.locator('#sessionButtons [data-key="'+k+'"]');
  const press=(p,k)=>click(p,key(p,k));
  const button=(p,k)=>key(p,k).locator('span');
  const together=k=>trip(desk).kind===k&&trip(phone).kind===k&&
      trip(desk).id>0&&trip(desk).id===trip(phone).id;
  const both=(k,predicate)=>together(k)&&[desk,phone].every(p=>predicate(trip(p),p));
  const quiet=p=>!!peer(p)&&!trip(p).kind;
  async function capture(p,tag,force=false){
    if(!p||p.isClosed()||!force&&process.env.NO_SHOTS==='1')return;
    await p.screenshot({path:path.join(dir,tag+'-'+name(p)+'.jpg'),quality:86,timeout:24000})
  }
  async function join(leader,k){
    const passenger=other(leader);
    await until('等待邀请 '+k,()=>trip(leader).kind===k&&trip(leader).id>0&&!trip(leader).done);
    const booking=trip(leader).id;
    // Give the receiving page time to finish applying the same packet
    // that Playwright has observed, before opening its invitation sheet.
    await delay(337);
    await click(passenger,'#help');
    await click(passenger,'[data-command="outing"]');
    await click(passenger,'#joinNow');
    await until('同一班次 '+k,()=>together(k)&&trip(leader).id===booking);
    for(let p of [leader,passenger]){
       assert.equal(await p.locator('body').getAttribute('data-activity'),k);
       assert.equal(trip(p).id,booking)
    }
    record((k.startsWith('meadow')||k==='groveBird10'?'同一场活动 ':'同一班次 ')+k)
  }
  async function play(p,id,search){
    phase='地图体验 '+id;
    await click(p,'#radar');
    await p.locator('#seek9').fill(search);
    await click(p,'[data-place="'+id+'"]');
    await click(p,'#tryHere')
  }
  async function choose(p,n,title){
    const choice=p.locator('#choice'+n);
    assert((await choice.innerText()).includes(title),'站点选项应包括 '+title);
    await click(p,choice)
  }
  async function action(p,text){
    const el=p.locator('#action');
    await el.waitFor({state:'visible',timeout:18000});
    const label=await el.innerText();
    assert(label.includes(text),'期望 '+text+'，收到 '+label);await click(p,el)
  }
  async function cycle(p,expected){
    await press(p,'KeyC');
    await button(p,'KeyC').filter({hasText:expected}).waitFor({state:'visible',timeout:16000})
  }
  function near(p,at,r=2.46,h=.386){
    const q=peer(p);
    return q&&Math.hypot(q.x-at[0],q.z-at[2])<r&&Math.abs(q.y-at[1])<h
  }
  async function settled(p,at,title,r=2.46){
    await until(title+' '+name(p),()=>quiet(p)&&near(p,at,r),22000);
    assert(!peer(p).boat&& !['游泳','飞行翼'].includes(peer(p).mode),title+' 没有落到岸上');
    await p.locator('#exitTrip').waitFor({state:'hidden',timeout:15000});
    assert.equal(await p.locator('body').getAttribute('data-activity'),null)
  }
  async function arrived(title,at,maxTime,r=2.46){
    await until(title+' 双人靠岸',()=>[desk,phone].every(p=>quiet(p)&&near(p,at,r)),maxTime);
    for(let p of [desk,phone])await settled(p,at,title,r);
    const a=peer(desk),b=peer(phone),gap=Math.hypot(a.x-b.x,a.z-b.z);
    assert(gap>.56&&gap<5.35,'下车位置重叠或相隔过远 '+gap);
    record(title)
  }
  const boat='karst10',road='passRoad10';
  const east=[-441.5,.66,-136],west=[-1136,.66,-269];
  // These are curb coordinates, not the road centre. The two rock-hall
  // platforms occupy opposite sides of the crossing 13.23 metres apart.
  const redwood=[-1073.305,157.063,-1739.055],strait=[-212.115,18.014,-1104.27],hall=[-744,56.51,-1036.615];
  async function closeField(){
    for(const p of [phone,desk])await press(p,'KeyE');
    await until('回到活动台',()=>quiet(desk)&&quiet(phone));
    for(const p of [desk,phone])assert.equal(await p.locator('body').getAttribute('data-activity'),null)
  }
  async function birdwatch(){
    const code='groveBird10';
    await play(desk,'citywork_grove','银叶花坞');
    await join(desk,code);
    await until('坐到同一条长椅上',()=>both(code,t=>t.route===4&&t.mode===0));
    await until('看见同一只落在枝上的鸟',()=>both(code,t=>t.ready===1)&&trip(desk).choice===trip(phone).choice);
    record('两人同席观鸟');
    await capture(phone,'habitat');
    async function shoot(p){
       if(!trip(p).mode)await press(p,'KeyC');
       const focused=p.locator('#sessionHint').filter({hasText:'对焦完成'});
       let timing=Date.now();
       while(Date.now()-timing<22000){
          const current=trip(p);
          if(current.ready===1&&current.mode===1&&current.index!==current.choice){
            const side=current.choice>current.index?'KeyD':'KeyA',prev=current.index;
            await press(p,side);
            await until('切换观鸟取景点',()=>trip(p).index!==prev,3000)
          }else if(await focused.isVisible()){
            await press(p,'KeyF');await delay(339)
          }
          if(await button(p,'KeyF').filter({hasText:'纪念册'}).isVisible())break;
          await delay(119)
       }
       await button(p,'KeyF').filter({hasText:'纪念册'}).waitFor({state:'visible',timeout:3500});
       record('成片入册 '+name(p));await capture(p,'songbird')
    }
    await shoot(desk);
    assert.equal(trip(phone).mode,0,'同伴仍在看花园');
    await press(desk,'KeyE');
    await until('首位访客离开后另一个席位仍可观鸟',()=>quiet(desk)&&trip(phone).kind===code);
    await shoot(phone);
    await press(phone,'KeyF');
    const album=phone.locator('#journalPics button').filter({hasText:'林间观鸟 · 金冠林鹎'});
    await album.waitFor({state:'visible'});
    assert.equal(await album.count(),1);
    assert.deepEqual(await album.locator('img').evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight]}),[720,405]);
    assert.equal(await phone.locator('[data-roost]').count(),7);
    assert.equal(await phone.locator('[data-roost].lit').count(),1);
    await capture(phone,'birdbook');
    await click(phone,'[data-roost="4"]');
    await phone.locator('#goal b').filter({hasText:'银叶花坞'}).waitFor({state:'visible'});
    await click(phone,'#close');
    await until('回到林间步道',()=>quiet(phone)&&quiet(desk));
    record('纪念册定位园径')
  }
  async function gardens(){
    const code='meadowPicnic10';
    await play(phone,'meadowG21','丹霞双味野餐');
    await join(phone,code);
    await until('在同一张餐桌',()=>both(code,t=>t.route===21&&t.host===1)&&trip(phone).mode===2);
    await press(desk,'KeyD');await delay(326);
    assert.equal(trip(phone).angle,0,'第一份给发起人');
    await press(phone,'KeyD');await press(phone,'Space');
    await until('一人分第一份',()=>trip(phone).leg===1);
    await desk.locator('#sessionTitle').filter({hasText:'轮到你'}).waitFor({state:'visible'});
    await press(desk,'KeyD');await press(desk,'Space');
    await until('合力配齐两份野餐',()=>trip(phone).leg===2&&trip(phone).closed===1);
    for(let p of [desk,phone])await p.locator('#sessionData').filter({hasText:'两份都齐'}).waitFor();
    record('共享野餐桌');await delay(558);await capture(desk,'picnic');
    await press(desk,'KeyQ');await until('等待同伴再来一桌',()=>trip(desk).ready===1);
    await press(phone,'KeyQ');
    await until('轮流点餐重开',()=>both(code,t=>t.cycle===1)&&trip(phone).leg===0);
    record('野餐重玩');await closeField();
    await play(desk,'meadowG23','珊瑚月影剧场');await join(desk,code);
    await until('共演三幕影戏',()=>both(code,t=>t.route===23&&t.host===0)&&trip(desk).mode===2);
    for(const [i,dx] of [-1,2,-1].entries()){
       for(let j=0;j<Math.abs(dx);j++)await press(desk,dx<0?'KeyA':'KeyD');
       await press(phone,'KeyW');await press(phone,'KeyW');
       await until('换潮 '+i,()=>trip(desk).y===[0,2,1][i]);await delay(884);
       await press(phone,'Space');
       await until('放映 '+i,()=>trip(desk).leg===i+1)
    }
    await phone.locator('#sessionData').filter({hasText:'谢幕'}).waitFor();
    record('一次移船，一次换潮打灯');await capture(phone,'theatre');
    await press(desk,'KeyE');
    await until('掌舵者离开，留下的人接手',()=>quiet(desk)&&trip(phone).host===1&&trip(phone).mode===0);
    await press(phone,'KeyQ');await until('同伴可以独自重演',()=>trip(phone).leg===0&&trip(phone).closed===0);
    record('切回单人取景');await press(phone,'KeyE');
    await until('双人离开影戏',()=>quiet(desk)&&quiet(phone))
  }
  async function match(){
    const code='meadowSport10';
    await play(desk,'meadowG01','朱鹭槌球坪');await join(desk,code);
    await until('同场分配球位',()=>both(code,t=>t.route===1&&t.mode===2&&t.action===0&&t.driver===0));
    assert(await key(phone,'Space').isDisabled(),'轮候时仍能点击出手');
    await phone.keyboard.press('Space');await delay(396);
    assert(both(code,t=>t.left===0&&t.right===0),'旁观者不能抢投');
    for(let i=0;i<7;i++)await press(desk,'KeyD');
    await until('双方看到同一方向',()=>both(code,t=>t.angle===14));await press(desk,'Space');
    await until('交换发球人',()=>both(code,t=>t.left===1&&t.right===0&&t.action===0&&t.driver===1),28000);
    assert(both(code,t=>t.score===3&&t.points===0));
    record('场边等候与换人');await capture(phone,'croquet');
    await press(phone,'Space');
    await until('两端再次换人',()=>both(code,t=>t.left===1&&t.right===1&&t.action===0&&t.driver===0),26000);
    await press(phone,'KeyR');await until('等待重玩',()=>trip(phone).ready===1);
    await press(desk,'KeyR');await until('两端重新开球',()=>both(code,t=>t.cycle===1&&t.left+t.right===0&&t.score+t.points===0));
    record('各自独立的球位与重玩');await closeField()
  }
  async function incline(){
    const code='jadeIncline10',stops=[[5384.56,90.632,-3216.90],[5393.83,25.18,-3379.61]];
    for(const from of [0,1]){
       const lead=from?phone:desk,guest=other(lead);
       if(!from)await play(lead,'inclineRidge10','听岚斜梯');
       else await action(lead,'听岚斜梯');
       await join(lead,code);
       await until('进入同一斜梯车厢',()=>both(code,t=>t.from===from&&t.to===1-from&&t.age>=3.31)&&
          trip(lead).slot===trip(guest).slot&&trip(lead).slot>=0&&trip(lead).slot<=1);
       await press(guest,'KeyC');await press(guest,'KeyC');
       await until('双人斜梯在山坡上交会',()=>both(code,t=>t.age>9&&t.age<17)&&
          trip(guest).mode===2&&trip(lead).mode===0&&Math.abs(trip(desk).age-trip(phone).age)<.54);
       const a=peer(desk),b=peer(phone),dx=b.x-a.x,dz=b.z-a.z;
       const across=Math.abs(.99838*dx+.05684*dz);
       assert(across>.57&&across<.83,'车内应分开站立 '+across);
       assert(Math.abs(a.y-b.y)<2.73&&a.y>30&&a.y<86,'双人车厢高程 '+a.y+' '+b.y);
       record(from?'同车上行与独立镜头':'同车下行与独立镜头');
       await capture(guest,from?'incline-up':'incline-down');
       await arrived(from?'东湾山街下车':'东湾湖畔下车',stops[1-from],52000,2.07)
    }
  }
  async function river(){
    const code='pearlCruise10';
    await play(desk,'pearlCruiseNorth','花埠北码头');
    await choose(desk,1,'海洋馆码头');await join(desk,code);
    await until('登上栖光号',()=>both(code,t=>t.host===0&&t.from===0&&t.to===1&&t.age>2));
    await press(desk,'KeyF');
    await until('领航调速',()=>both(code,t=>t.gear===2&&t.rate>1.68),18000);
    await press(desk,'KeyQ');
    await until('停船看岛',()=>both(code,t=>t.hold===1&&t.rate<.01),19000);
    await delay(520);
    assert(Math.abs(trip(desk).age-trip(phone).age)<.18,'两端船时未对齐');
    await press(phone,'KeyC');await press(phone,'KeyC');
    await until('分开取景',()=>together(code)&&trip(phone).mode===2&&trip(desk).mode===0);
    await press(phone,'KeyQ');await delay(384);
    assert(both(code,t=>t.hold&&t.rate===0),'未领航时不应改变航速');
    record('澜江双人停船与独立座位');
    await capture(phone,'pearl-upper');
    await press(phone,'KeyF');await until('同伴申请领航',()=>trip(phone).invite===1);
    await desk.getByText('交接领航',{exact:true}).waitFor({state:'visible',timeout:12000});
    await press(desk,'KeyF');
    await until('移交栖光号',()=>both(code,t=>t.revision===1&&t.host===1&&t.hold===1)&&trip(phone).driver===1&&!trip(desk).driver);
    await press(phone,'KeyQ');
    await until('同伴续航',()=>both(code,t=>!t.hold&&t.rate>1.54&&t.age>17),37000);
    await press(desk,'KeyC');await press(desk,'KeyC');await press(desk,'KeyC');
    await until('穿汀月桥',()=>both(code,t=>t.age>38&&t.leg===0),47000);
    assert(Math.abs(trip(desk).age-trip(phone).age)<1.32);
    record('同伴领航并过桥');await capture(desk,'pearl-arch');
    await arrived('澜心洲同船靠岸',[4560,1.18,-1134.84],83000);
  }
  async function karst(){
    await play(desk,'karstEast','泊云埠');
    await join(desk,boat);
    await until('东埠出发',()=>both(boat,t=>t.from===0&&t.mode===1&&t.driver===0&&t.d>9));
    await press(desk,'KeyW');await press(desk,'KeyW');
    await until('同船五档',()=>both(boat,t=>t.gear===4&&t.d>108&&t.speed>8),51000);
    await press(desk,'Space');
    await until('两人停船',()=>both(boat,t=>t.hold===1&&t.speed<.072),16000);
    assert(Math.abs(trip(desk).d-trip(phone).d)<1.13,'停船位置不同');
    assert(Math.hypot(peer(desk).x-peer(phone).x,peer(desk).z-peer(phone).z)<1.96);
    await cycle(phone,'船头');
    assert.match(await button(desk,'KeyC').innerText(),/船外/);
    await capture(phone,'karst-stopped');
    await press(desk,'KeyQ');
    await until('水路交接驾驶权',()=>both(boat,t=>t.driver===1&&t.revision>0&&t.hold===1));
    await press(phone,'KeyS');
    await until('触屏调速并续航',()=>both(boat,t=>t.gear===3&&!t.hold&&t.speed>3),13000);
    await cycle(desk,'船头');await cycle(phone,'座位');
    await press(phone,'KeyW');
    await until('共同穿过光厅',()=>both(boat,t=>t.d>427&&t.d<681&&t.gear===4)&&
       Math.abs(trip(desk).d-trip(phone).d)<10.8,118000);
    for(let p of [desk,phone]){
       const q=peer(p);assert(q.x< -684&&q.x> -1002&&q.z< -328&&q.z> -471&&q.y>-.22&&q.y<1.24,'云瀑山腹坐标 '+point(q))
    }
    record('光厅同船与独立镜头');
    await capture(desk,'karst-light');
    await arrived('地下河全程',west,169000);
    // Switch the initiator, board from the real west-side E action, then
    // remove the helm while the other player is deep inside the channel.
    await action(phone,'地下河');await join(phone,boat);
    await until('西埠反向开船',()=>both(boat,t=>t.from===1&&t.mode===1&&t.driver===1&&t.d>72),51000);
    await press(phone,'Space');
    await until('先停稳再交还船只',()=>both(boat,t=>t.hold===1&&t.speed<.086));
    assert(trip(phone).d<475.4,'需要在西埠前半程检验提前归港');
    const revision=trip(desk).revision,token=trip(desk).id,d=trip(desk).d;
    await press(phone,'KeyE');
    await settled(phone,west,'驾驶者提前靠岸');
    await until('独自接管驾驶权',()=>trip(desk).kind===boat&&trip(desk).id===token&&trip(desk).revision>revision&&trip(desk).driver===0,22000);
    await press(desk,'Space');
    await until('剩余玩家继续航行',()=>trip(desk).d>d+6&&!trip(desk).hold&&quiet(phone));
    await click(desk,'#exitTrip');
    await arrived('恢复操作和安全退出',west,15000)
  }
  async function passengers(from,to){
    await join(desk,road);
    await until('云脊号等候同一车辆',()=>both(road,t=>t.from===from&&t.to===to)&&trip(phone).slot===trip(desk).slot);
    await press(desk,'KeyF');
    await until('云脊号双端加速',()=>both(road,t=>t.rate===2),26000);
    await until('云脊号同车就座',()=>both(road,t=>t.ready===1&&t.from===from&&t.to===to)&&trip(phone).slot===trip(desk).slot,83000)
  }
  async function pass(){
    await play(desk,'passWest10','红杉北坡');
    await choose(desk,1,'西峡海门');
    await passengers(0,2);
    await until('驶离高架站',()=>both(road,t=>t.ready===1)&&[desk,phone].every(p=>peer(p).z>redwood[2]+42),53000);
    await cycle(desk,'看外景');await cycle(phone,'看外景');await cycle(phone,'回座位');
    await until('M1 穿山行驶',()=>both(road,t=>t.ready&&!t.done&&t.to===2)&&
        [desk,phone].every(p=>peer(p).x> -1178&&peer(p).x< -854&&Math.abs(peer(p).z+1030)<6.2)&&
        trip(desk).slot===trip(phone).slot&&Math.abs(trip(desk).age-trip(phone).age)<2.48,164000);
    for(let p of [desk,phone]){
      const q=peer(p);assert(q.y>56&&q.y<82,'M1 山体内高程 '+point(q))
    }
    record('M1 穿山同车');
    await capture(phone,'pass-vault');
    await arrived('M1 全程抵达西峡海门',strait,193000,3.23);
    // The passenger must not be able to redirect the shared bus. The
    // driver's stop request applies to both clients at the next platform.
    await action(desk,'云脊号');await choose(desk,1,'红杉北坡');
    await passengers(2,0);
    await until('驶回地下站前',()=>both(road,t=>t.ready===1&&t.to===0)&&
      [desk,phone].every(p=>peer(p).x< -288&&peer(p).x> -561),81000);
    const prior=packets.get(desk).msg.time;
    await press(phone,'KeyE');
    await until('乘客不能改站',()=>both(road,t=>t.to===0)&&peer(desk).x< -315&&packets.get(desk).msg.time>prior+.182,15000);
    await press(desk,'KeyE');
    await until('预约星辉岩厅',()=>both(road,t=>t.to===1),16000);
    await arrived('M1 共同中途下车',hall,85000,3.03);
    await capture(desk,'pass-hall');
    await action(desk,'云脊号');await choose(desk,0,'红杉北坡');
    await until('中途下车后重新乘车',()=>trip(desk).kind===road&&trip(desk).from===1&&trip(desk).to===0);
    await click(desk,'#exitTrip');
    await until('取消换乘后回到人行区域',()=>quiet(desk)&&quiet(phone)&&near(desk,hall,8.08,.83));
    assert.equal(await desk.locator('body').getAttribute('data-activity'),null);
    record('M1 恢复自由步行')
  }
  try{
    const address=await ready;
    browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
      args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
    desk=await browser.newPage({viewport:{width:1216,height:736}});
    phone=await browser.newPage({viewport:{width:866,height:414},hasTouch:true,isMobile:true});
    for(let p of [desk,phone]){
      phase='载入 '+name(p);p.setDefaultTimeout(48000);
      await p.addInitScript(()=>localStorage.setItem('isles.graphics.v8','light'));
      p.on('response',r=>{
        if(!r.url().endsWith('/sync'))return;
        r.json().then(msg=>{
          if(msg.full)throw Error('测试房间出现额外玩家');
          const old=packets.get(p);
          if(!old||old.msg.time<=msg.time)packets.set(p,{msg});
        }).catch(e=>{if(!p.isClosed()&&!/closed|Target page|No resource/.test(e.message))errors.push('sync '+e.message)})
      });
      p.on('pageerror',e=>errors.push(name(p)+' '+(e.stack||e.message).slice(-731)));
      p.on('console',m=>{
        if(m.type()==='error'||/解码失败|Shader Error|GL_INVALID/.test(m.text())){
          const s=name(p)+' '+m.text().slice(-720);
          if(!observed.has(s)){observed.add(s);errors.push(s)}
        }
      });
      await p.goto(address,{timeout:90000});
      await p.waitForSelector('body[data-ready]',{timeout:99000});
      await p.waitForFunction(()=>['邀请同伴','双人在线'].includes(document.querySelector('#net').textContent),null,{polling:90,timeout:66000});
      await click(p,'#help');await click(p,'[data-command=camera]');await click(p,'[data-fx=light]');await click(p,'#viewBack')
    }
    await until('桌面和触屏进入同一临时房间',()=>packets.get(desk)?.msg?.seat===0&&packets.get(phone)?.msg?.seat===1&&peer(desk)&&peer(phone),39000);
    if(suites.has(boat))await karst();
    if(suites.has(road))await pass();
    if(suites.has('pearlCruise10'))await river();
    if(suites.has('jadeIncline10'))await incline();
    if(suites.has('meadowSport10'))await match();
    if(suites.has('meadowPicnic10'))await gardens();
    if(suites.has('groveBird10'))await birdwatch();
    assert.deepEqual(errors,[]);
    await phone.close();
    await until('触屏断开后房间恢复单人',()=>!packets.get(desk)?.msg?.peer,23000);
    console.log('全部通过',events.length,'组，输出',dir)
  }catch(e){
    process.exitCode=1;
    console.error(phase,e.stack||e.message,JSON.stringify(samples()));
    for(let p of [desk,phone])if(p&&!p.isClosed()){
      try{await capture(p,'fail',true);console.error(name(p),(await p.locator('body').innerText()).slice(-630))}catch{}
    }
  }finally{
    if(browser)await browser.close().catch(()=>{});
    room.kill();
    fs.writeFileSync(path.join(dir,'karstPair10.json'),JSON.stringify({suites:[...suites],ok:!process.exitCode,phase,events,errors},null,2))
  }
})()
