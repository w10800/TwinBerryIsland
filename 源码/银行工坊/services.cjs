// Temporary browser context, local data only. Never loads an existing game page.
const path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
const {chromium}=require('playwright'),{source,code}=require('./fixture.cjs');
const m=path.resolve(process.argv[3]||source);
const read=(name,p=source)=>fs.readFileSync(path.join(p,name),'utf8');
const atlas=read('atlas.js'),sheet=atlas.slice(atlas.indexOf('function sheet(id,title,body)'),atlas.indexOf('function showMap(given)'));
const script=code.replace(/const Wealth104=.*$/m,'').replace(/\$=\(\)=>\(\{addEventListener:.*$/m,'$=id=>document.getElementById(id);')+
  '\n;const NET=null,clearKeys=()=>{},closeTalk=()=>{},canv=document.querySelector("canvas"),bySpot=id=>BankHalls104.byId.get(id)?.destination;\n'+
  sheet+'\n;const civicSpec='+read('civic.json',m)+';\n'+read('citizen.js',m)+'\n;'+read('wealth104.js',m)+`
   state.started=true;window.loaded=Citizen.init();window.balance=()=>[Citizen.profile.cash,Citizen.profile.bank];
   window.openAt=(index,key)=>{
     if(state.modal)closeSheet();
     const b=list[index],t=b.actions.find(o=>o.task==='service'&&o.key===key)||b.actions.find(o=>o.task==='counter'&&o.key===key);
     if(!t)throw Error('missing contact '+key);
     if(t.task==='counter'){
        const kiosk=b.actions.find(o=>o.task==='ticket');Object.assign(P,kiosk);kiosk.action.fn();
        Trips.options[b.plan.tellers.findIndex(a=>a.service===key)][2]();Trips.handlers[0](6,6)
     }
     Object.assign(P,t);
     if(!Interaction10.valid(t.action))throw Error('action unreachable');
     t.action.fn();
     if(state.modal!=='wealth104'||!$('w104')?.textContent.length)throw Error('No wealth page');
     return [$('heading').textContent,t.task,t.title]
   }
`;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,channel:process.env.CHROME_BIN?undefined:'chrome',headless:true,
   args:['--disable-background-networking','--disable-component-update','--disable-sync','--disable-breakpad','--num-raster-threads=1']});
 try{
   const p=await browser.newPage({viewport:{width:970,height:840}});
   p.setDefaultTimeout(5000);
   p.on('pageerror',e=>console.error(e.message));
   await p.route(/^https?:/,r=>r.abort());
   // file:// origin for storage in this disposable incognito context.
   await p.goto(pathToFileURL(path.join(source,'three.min.js')).href);
   await p.setContent('<canvas></canvas><div id="shade" hidden><section id="sheet"><h2 id="heading"></h2><div id="content"></div></section></div>');
   await p.addScriptTag({path:path.join(source,'three.min.js')});
   await p.addScriptTag({content:script});
   await p.evaluate(()=>window.loaded);
   const pages=['home','deposit','withdraw','statement','save','transfer'],titles=['我的岛币','存入活期','取回钱包','岛币账单','定期存款','同伴转账'];
   const checks=[];
   for(let b=0;b<3;b++)for(let j=0;j<pages.length;j++){
     const response=await p.evaluate(([i,k])=>openAt(i,k),[b,pages[j]]);
     if(response[0]!==titles[j])throw Error('Unexpected route '+JSON.stringify(response));
     checks.push([b,pages[j],...response])
   }
   const original=await p.evaluate(()=>balance());
   const moves=[];
   for(const [b,k,dx] of [[0,'deposit',-1],[2,'withdraw',1]]){
      await p.evaluate(([b,k])=>openAt(b,k),[b,k]);
      const before=await p.evaluate(()=>balance());
      await p.fill('#w104amount','1');
      await p.click('[data-w104="review"]');await p.click('[data-w104="commit"]');
      await p.waitForFunction(value=>balance()[0]===value,before[0]+dx);
      const after=await p.evaluate(()=>balance());
      if(after[1]!==before[1]-dx)throw Error('Wrong bank balance');
      moves.push([k,after[0]-before[0],after[1]-before[1]])
   }
   const restored=JSON.stringify(original)===JSON.stringify(await p.evaluate(()=>balance()));
   if(!restored)throw Error('Unexpected local balance');
   console.log(JSON.stringify({checks,moves,restored},null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
