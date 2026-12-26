// Drive the actual game page with pointer and touch drags. The two tables
// deliberately use different aspect ratios and the same card sequence.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require("node:url");
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const fn=path.resolve(__dirname,'../../双莓岛_一起度假.html');
const dir=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'berry-inlays-'));
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--no-first-run','--disable-background-networking']});
 try{
  for(let mobile of [true,false]){
    let w=mobile?390:1424,h=mobile?844:846,mode=mobile?'por':'desk';
    const t=await b.newPage({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile});
    const errors=[];
    t.on('pageerror',e=>errors.push(e.message));
    t.setDefaultTimeout(20000);
    const view=async label=>t.screenshot({path:path.join(dir,mode+'_'+label+'.jpg'),quality:96});
    const pause=m=>t.waitForTimeout(m);
    const tap=(x,y)=>mobile?t.touchscreen.tap(x,y):t.mouse.click(x,y);
    const cd=mobile?await t.context().newCDPSession(t):null;
    const touch=(type,x=0,y=0)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1,force:1,radiusX:3,radiusY:3}]});
    async function drag(a,b,index){
      let [x,y]=a,[u,v]=b;
      if(mobile)await touch('touchStart',x,y);else {await t.mouse.move(x,y);await t.mouse.down()}
      for(let j=1;j<=11;j++){
         let p=x+(u-x)*j/11,q=y+(v-y)*j/11;
         if(mobile)await touch('touchMove',p,q);else await t.mouse.move(p,q);
         if(j===6&&index===1){await pause(85);await view('dragging')}
      }
      if(mobile)await touch('touchEnd');else await t.mouse.up();
      await pause(256)
    }
    try{
      await t.goto(pathToFileURL(fn).href+'#visit=coral',{timeout:98000});
      await t.waitForSelector('#tripDo',{timeout:98000});await t.locator('#tripDo').click();
      await t.waitForSelector('[data-activity="coral"]');await pause(573);await view('idle');
      for(let i=0;i<3;i++){
        const src=mobile?[[103,473],[195,473],[287,473]][i]:[[464,557],[712,557],[960,557]][i];
        const target=mobile?[[276,384],[114,384],[195,384]][i]:[[928,321],[497,321],[712,321]][i];
        for(let n=0;n<[1,3,2][i];n++){await tap(...src);await pause(110)}
        await drag(src,target,i);
        let status=await t.locator('#sessionData').textContent();console.log(mode,i+1,status);
        assert.ok(i===2?status.includes('鱼'):status.includes((i+1)+' / 3'))
      }
      await pause(915);await view('reef');
      await t.locator('[data-key=KeyE]').click();await pause(589);
      assert.ok((await t.locator('#sessionData').textContent()).includes('发现'));
      assert.equal(errors.length,0)
    }catch(e){await view('issue');throw e}finally{await t.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

