// Real pointer and touch events on a disposable local build. A test hook
// supplies the initial standing pose and projects a point on the item.
// All item selection, confirmation, fitting and receipt events use the UI.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const home=fs.mkdtempSync(path.join(os.tmpdir(),'retail-ui-')),out=process.env.OUT||home;
fs.mkdirSync(out,{recursive:true});
const html=fs.readFileSync(path.resolve(__dirname,'../../双莓岛_一起度假.html'),'utf8');
const target=path.join(home,'shop.html'),end='})();</script></body>';
assert.equal(html.split(end).length,2);
fs.writeFileSync(target,html.replace(end,()=>`
  window.standBy10=(s,index,d=1.782)=>{
     const b=Shopfront10.tables.get('tideShop_'+s),v=Shopfront10.materialize(b)[index];
     const h=Shopfront10.product(v.key).height*v.scale;
     const x=v.x+v.s*d,z=v.z+v.c*d,y=b.y;
     place(x,z,Math.atan2(v.x-x,z-v.z),Math.atan2(v.y+h*.5-y-1.63,d),y);
     const centre=new V(v.x,v.y+h*.5,v.z),started=ren.info.render.frame;
     state.third=false;state.started=true;clearKeys();optics.reset();
     window.aim10=()=>{
        const uv=centre.clone().project(cam);
        const x=(1+uv.x)*.5*innerWidth,y=(1-uv.y)*.5*innerHeight;
        const ui=document.elementFromPoint(x,y);
        const hit=Shopfront10.aimAt(cam,uv.x,uv.y);
        return {x,y,visible:ui===canv,hit:hit===v,key:hit?.key,frames:ren.info.render.frame-started,top:ui?.id}
     }
     return {key:v.key,name:civicSpec.items[v.key].name,price:civicSpec.items[v.key].price}
  };
  window.stock10=k=>({cash:Citizen.profile.cash,amount:Citizen.profile.inventory[k]||0,
    selected:Shopfront10.selection?.key,wear:Citizen.profile.wear,busy:Life9.pending,live:state.modal,
    kind:Trips.active?.kind,preview:Trips.active?.preview,quantity:Shopfront10.session?.quantity});
  ${end}`));
const profiles={desk:[1408,846,false],phone:[390,844,true],wide:[844,390,true]};
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--no-first-run','--disable-background-networking']});
 try{
   for(const profile of process.argv.length>2?process.argv.slice(2):Object.keys(profiles)){
     const [width,height,touch]=profiles[profile],p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,offline:true});
     const errors=[],events=[];
     p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-460))});
     const $=k=>p.locator(k).first(),tap=k=>touch?$(k).tap():$(k).click();
     const snap=async n=>{await p.waitForTimeout(245);await p.screenshot({path:path.resolve(out,profile+'-'+n+'.jpg'),quality:94})};
     const key=k=>tap('#sessionButtons [data-key="'+k+'"]');
     const get=k=>p.evaluate(k=>window.stock10(k),k);
     async function inside(){
       const invalid=await p.evaluate(()=>Array.from(document.querySelectorAll('#tripTitle,#exitTrip,#sessionHint,#sessionButtons button')).filter(el=>{
         const b=el.getBoundingClientRect();
         return b.left<-.5||b.right>innerWidth+.5||b.bottom>innerHeight+.5||b.top<-.5||b.width<1||
          el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2
       }).map(q=>[q.id||q.textContent.slice(0,30),q.clientWidth,q.scrollWidth]));
       assert.deepEqual(invalid,[],profile+' 控制区越界 '+JSON.stringify(invalid))
     }
     async function choose(s,index,d){
       const item=await p.evaluate(q=>window.standBy10(...q),[s,index,d]);
       await p.waitForFunction(()=>window.aim10().frames>2);
       const pt=await p.evaluate(()=>window.aim10());
       assert(pt.visible&&pt.hit,'瞄准 '+JSON.stringify([item,pt]));
       const before=await get(item.key);
       if(touch)await p.touchscreen.tap(pt.x,pt.y);else await p.mouse.click(pt.x,pt.y);
       await p.waitForSelector('body[data-activity="retail10"]');
       const now=await get(item.key);
       assert.equal(now.selected,item.key);assert.equal(now.cash,before.cash);assert(!now.live);
       const text=await $('#sessionData').innerText();
       assert(text.includes(item.name)&&text.includes(item.price+' 岛币'));
       events.push(item.name);await inside();return {...item,...before}
     }
     async function leave(){
       if(touch)await tap('#exitTrip');else await p.keyboard.press('Escape');
       await p.waitForSelector('#experience',{state:'hidden'})
     }
     async function paid(v,qty){
       await key('KeyE');
       await p.waitForFunction(([k,n])=>window.stock10(k).amount===n&&!window.stock10(k).busy,[v.key,v.amount+qty]);
       assert.equal((await get(v.key)).cash,v.cash-qty*v.price);
       assert.match(await $('#sessionHint').innerText(),/已放进背包/);await inside()
     }
     try{
       p.setDefaultTimeout(17000);
       await p.goto(pathToFileURL(target).href,{timeout:130000});
       await p.waitForSelector('body[data-ready=true]',{timeout:100000});
       await p.waitForTimeout(659);
       const lens=await choose('0_2_counter',0);
       await snap('lens');await key('KeyD');assert.notEqual((await get(lens.key)).selected,lens.key);
       await key('KeyA');await key('KeyW');assert.equal((await get(lens.key)).quantity,2);
       await paid(lens,2);await snap('receipt');await leave();
       const shirt=await choose('0_0_counter',0);
       await key('KeyF');await p.waitForSelector('body[data-activity="fitting9"]');
       await snap('trial');assert.equal((await get(shirt.key)).cash,shirt.cash);await key('KeyE');
       await p.waitForSelector('body[data-activity="retail10"]');
       await paid(shirt,1);await key('KeyR');await p.waitForFunction(k=>window.stock10(k).wear===k,shirt.key);
       await snap('shirt');await inside();await leave();
       await choose('4_1_rack1',6,2.184);await snap('shelf');await leave();
       await choose('2_0_window-1',1,2.554);await snap('window');await leave();
       const coffee=await choose('1_0_counter',0);
       await paid(coffee,1);await snap('coffee');await key('KeyF');
       await p.waitForFunction(([k,n])=>window.stock10(k).amount===n&&!window.stock10(k).busy,[coffee.key,coffee.amount]);
       await leave();assert.deepEqual(errors,[]);
       console.log(profile,'通过',events.join('、'))
     }catch(e){await snap('error').catch(()=>{});console.log(errors);throw e}
     finally{await p.close()}
   }
 }finally{await browser.close();fs.unlinkSync(target);if(out!==home)fs.rmdirSync(home)}
})().catch(e=>{console.error(e);process.exitCode=1});
