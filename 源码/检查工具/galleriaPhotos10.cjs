// Reproducible field photographs of the compiled offline game. Only the
// disposable copy has a camera control. No network, save or player account.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const cwd=__dirname,game=path.resolve(process.env.HTML||path.resolve(cwd,'../../双莓岛_一起度假.html'));
const out=path.resolve(process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'tbi-mall-tour-')));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gallery-pictures-')),test=path.join(tmp,'visit.html');
const width=Number(process.env.W||1440),height=Number(process.env.H||864),end='})();</script></body>';
function hook(){
 const T0=Galleria10.malls;
 state.started=true;state.third=false;state.peer=null;sound.enabled=false;fxPreference='high';
 window.surveyMalls=T0.map(({id,q,title,theme,wings,cells,links,cores,shops,style,market})=>({
   id,key:q.key,district:q.name,title,theme,en:style.en,colour:'#'+style.accent.toString(16).padStart(6,'0'),
   count:cells.length,meters:[q.sx,q.sz],buildings:wings.length,storeys:max(...wings.map(o=>o.levels))+1,
   courts:wings.reduce((i,o)=>i+o.holes.length,0),links:links.length,lifts:cores.length,
   flights:wings.reduce((i,o)=>i+2*o.levels*o.cores.length+(o.flight?2*(o.levels-1):0),0),
   passage:q.mall.passage?.name,shops:shops.length,market:market.name,shopKinds:[...new Set(shops.map(f=>f.shop.type))]
 }));
 window.snap=function(key,mode){
    const m=T0.find(a=>a.q.key===key),q=m.q,A=m.wings[0],G=m.G;
    const o=mode==='west'?m.wings[1]:[...m.wings].sort((a,b)=>((b.holes[0]?.rx||0)*(b.holes[0]?.rz||0)+(!b.index?500:0))-
       ((a.holes[0]?.rx||0)*(a.holes[0]?.rz||0)+(!a.index?500:0)))[0];
    const h=o.holes[0],x=o.x+h.x,z=o.z+h.z,L=o.ys[1],H=o.H;
    const north=o.flight?.angle&&o.flight.h===h?1:0;
    const spot=(a,R,y)=>[x+h.rx*R*sin(a),y,z+h.rz*R*cos(a)];
    const s=(eye,look,fov,t)=>({eye,look,fov,t});
    const a=(q.index%2?1:-1)*(.481+q.index%4*.114);
    const scale=max(A.rx,A.rz)*1.41;
    const morning=552+(q.index*91)%357;
    const center=o.flight?.h===h?(north?(o.flight.base.z>z?PI:0):(o.flight.base.x>x?-PI/2:PI/2)):0;
    const photo=(k,floor)=>{
       const dir=k?center+a:center-a;
       const upper=floor>1,y=L+(upper?6.4:0)+1.666;
       let R=upper?1.21:1.09;
       const offset=[0,.297,-.414,.626,-.701,PI,PI+.34,1.514,-1.684];
       let best=-1e4,eye;
       for(let j of offset){
          const p=spot(dir+j,R,y);
          const X=p[0],Z=p[2],d=abs(supportAt(X,Z,y-1.666)-y+1.666);
          if(d>.137||solidAtFoot(X,Z,y-1.666,.377,1.913,false))continue;
          let score=1-.29*abs(j);
          // Give priority to a clear view of the work from the balcony.
          for(let r of o.rooms){
             if(r.k!==floor)continue;
             const u=r.p.x-X,v=r.p.z-Z,dx=x-X,dz=z-Z;
             const t=(dx*u+dz*v)/(dx*dx+dz*dz);
             if(t>0&&t<.78&&hypot(u-t*dx,v-t*dz)<2.2)score-=6
          }
          if(o.flight){
             const f=o.flight.base;
             const along=north?(Z-z)/h.rz:(X-x)/h.rx;
             if(north?Math.sign(Z-z)===Math.sign(f.z-z):Math.sign(X-x)===Math.sign(f.x-x))score-=9;
             score+=.687*Math.abs(along)
          }
          if(score>best){eye=p;best=score}
       }
       const v=eye||spot(dir,R,y);
       return s(v,[x,L+H*(upper?.385:.409),z],upper?65:73,k?1168:morning)
    };
    const grounds=k=>{
       const angle=q.key==='step'?.38:((q.index%3)-1)*.451+.334;
       const span=max(...m.wings.map(b=>max(abs(b.x-q.x)+b.rx,abs(b.z-q.z)+b.rz)));
       const cx=q.key==='step'?q.x:.586*q.x+.414*A.x,cz=q.key==='step'?q.z+63:.586*q.z+.414*A.z;
       return s([cx+span*.77*sin(angle),G+span*.823,cz+span*1.272*cos(angle)],[cx,G+16,cz],57,k?1168:938)
    };
    const gate=m.gate,main=m.links.find(b=>b.cross);
    const featured={
       step:'culture',bay:'fashion',aero:'tech',work:'cafe',river:'luxury',east:'fashion',
       south:'culture',pier:'food',arts:'home',reef:'fashion',grove:'home',lake:'play',
       jade:'cafe',head:'tech',north:'food',fruit:'cafe',woods:'culture',riverbend:'food',
       falls:'play',garden:'luxury',resort:'fashion',sail:'tech',quiet:'culture',hearth:'cafe',
       seaside:'home',forest:'home',red:'culture',lodge:'food'
    };
    const collections={
       step:'bloom',bay:'surf',aero:'prism',work:'coffee',river:'gem',east:'couture',
       south:'books',pier:'bento',arts:'lamp',reef:'linen',grove:'bloom',lake:'orbit',
       jade:'tea',head:'optic',north:'oven',fruit:'pastry',woods:'print',riverbend:'supper',
       falls:'cinema',garden:'essence',resort:'couture',sail:'diving',quiet:'books',hearth:'coffee',
       seaside:'clay',forest:'soft',red:'bloom',lodge:'garden'
    };
    let subject;
    const shopView=kind=>{
       const preferred=mode==='shop'?collections[key]:({book:'books',cafe:'pastry',home:'lamp',play:'signal'})[mode];
       const stores=m.shops.filter(f=>f.ctx.kind===kind).sort((a,b)=>b.ctx.W*b.ctx.D-a.ctx.W*a.ctx.D);
       const f=stores.find(a=>a.shop.style===preferred)||stores[0];
       subject=f;
       const t=f.ctx;
       const side=kind==='food'||kind==='cafe'?1:kind==='play'?-1:(q.index%2?1:-1);
       const X=kind==='play'||kind==='food'?t.W*.121:1.53;
       return s(t.at(-side*X,1.669,-1.83).toArray(),
           t.at(side*t.W*.113,1.706,-t.D*.676).toArray(),73,kind==='play'?1240:1062)
    };
    const counter=()=>{
       const stall=m.wings.flatMap(o=>o.rooms).find(r=>r.kind==='shop');
       if(!stall)throw Error('找不到中庭柜台 '+key);
       const side=['pier','east','south','grove','lodge'].includes(key)?-1:1;
       return s(stall.p.at(1.853*side,1.689,5.941).toArray(),stall.p.at(.138,2.139,-.116).toArray(),61,899)
    };
    const avenue=()=>{
       // Look along the six lanes on either side of the median. Take the
       // shot in the open, just below the crossing and above the lights.
       const h=main.h,u=h?main.z:main.x,v=h?q.x:q.z;
       const at=(a,b)=>h?[v+b,G+11.13,u+a]:[u+a,G+11.13,v+b];
       const open=a=>{
          const [X,,Z]=at(a,0);
          const near=o=>abs(X-o.x)<o.rx+4.3&&abs(Z-o.z)<o.rz+4.3;
          return !m.wings.some(near)&&!m.links.some(near)
       };
       const d=[81,73,63,52,43,-83,-72,-61,-52,-42,33,-35].find(a=>
           [1,.82,.58,.39].every(t=>open(a*t)))||43;
       const eye=at(d,d<0?-4.6:4.6),look=at(-d*.267,0);look[1]=G+10.16;
       return s(eye,look,66,1007)
    };
    const proposal={
       roof:()=>s([A.x+scale*.741,G+scale*.748+36,A.z+scale*.793+38],[A.x,A.ys[1]+A.H*.663,A.z],54,995),
       day:()=>grounds(false),night:()=>grounds(true),hall:()=>photo(false,1),dusk:()=>photo(true,2),
       balcony:()=>photo(false,2),
       entry:()=>s([gate.x,G+1.666,gate.t-15.8],[gate.x,G+3.792,gate.t],60,901),
       stairs:()=>s([gate.x,G+1.621,gate.t+1.971],[gate.x-2.3,G+3.13,gate.z+4],76,1070),
       shop:()=>shopView(featured[key]),store:()=>shopView('luxury'),dining:()=>shopView('food'),
       play:()=>shopView('play'),book:()=>shopView('culture'),tech:()=>shopView('tech'),
       fashion:()=>shopView('fashion'),cafe:()=>shopView('cafe'),home:()=>shopView('home'),
       market:counter,west:()=>photo(false,1),
       garden:()=>{
          const b=m.links.find(a=>a.w<13);
          return s([b.x-2.13,b.y+1.712,b.z+3.21],[b.end,b.y+2.893,b.z+.314],67,1034)
       },
       sky:()=>s([main.x,main.y+1.645,main.z],main.h?[main.end,main.y+1.79,main.z]:[main.x,main.y+1.79,main.end],64,864),
       underpass:()=>s([m.passage.x-1.7,m.passage.y+1.69,m.passage.z-m.passage.L+7.9],
           [m.passage.x+2.46,m.passage.y+1.893,m.passage.z-m.passage.L+24.8],65,916),
       avenue
    }[mode]();
    if(key==='step'&&mode==='store'){
       const shop=subject=m.shops.find(f=>f.ctx.kind==='luxury');
       Object.assign(proposal,s(shop.ctx.at(1.27,1.633,3.038).toArray(),shop.ctx.at(0,1.86,-4.813).toArray(),70,1162))
    }
    if(key==='step'&&mode==='hall')Object.assign(proposal,s([x-18.4,L+1.674,z+23.59],[x,L+8.16,z],72,874));
    if(key==='step'&&mode==='balcony')Object.assign(proposal,s([x+28,L+8.179,z+20],[x,L+7,z],67,979));
    if(key==='step'&&mode==='dusk')Object.assign(proposal,s([x-18.4,L+1.706,z+23.59],[x,L+7.448,z],70,1186));
    if(arguments[2]==='destination'){
       if(subject)return ['shop-'+m.shops.indexOf(subject),subject.shop.name];
       if(mode==='market')return ['market',m.market.name];
       if(mode==='underpass')return ['passage',m.passage.name];
       if(mode==='garden'||mode==='sky'){
          const i=m.links.findIndex(a=>mode==='garden'?a.w<13:a.cross);
          return ['bridge-'+i,mode==='garden'?'露天花园桥':'过街天桥']
       }
       const floor=mode==='balcony'||(mode==='dusk'&&key!=='step')?3:2;
       return ['wing-'+o.index+'-'+floor,String.fromCharCode(65+o.index)+' 馆 '+floor+'F']
    }
    const {eye,look,fov,t}=proposal;
    if(![...eye,...look,fov,t].every(Number.isFinite))throw Error(key+' '+mode+' 拍摄坐标无效');
    if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);
    state.ride=null;state.time=8.3;clearKeys();
    IslandClock.send({minutes:t,rate:0},false,true);IslandClock.tick(performance.now(),.32);
    place(eye[0],eye[2],0,-.071,eye[1]-1.624);
    for(let j=0;j<7;j++){state.time+=.117;ticks.forEach(fn=>fn(state.time,.116))}
    lighting(state.time,1.123);moveView(state.time,.116);
    cam.position.fromArray(eye);cam.lookAt(...look);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    actorsUpdate(state.time,.116);Trips.cast(state.time,.222);lighting(state.time,.18);discover();
    ren.info.autoReset=false;ren.info.reset();optics.reset();optics.frame(true);
    // Direction signs use a small rolling texture budget during play.
    // Allow the same foreground signs to become readable on arrival.
    if(['entry','stairs','market','sky','garden','avenue','underpass'].includes(mode))optics.frame(true);
    const img=canv.toDataURL('image/jpeg',.94);
    return {img,eye,look,fov,t,calls:ren.info.render.calls,triangles:ren.info.render.triangles,heap:performance.memory?.usedJSHeapSize}
 }
}
fs.mkdirSync(out,{recursive:true});
const src=fs.readFileSync(game,'utf8').replaceAll('requestAnimationFrame(run);','').replace('network();','')
 .replace('preserveDrawingBuffer:false','preserveDrawingBuffer:true').replace(end,()=>';('+hook.toString()+')();\n'+end);
fs.writeFileSync(test,src);
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run']});
 try{
    const errors=[],shots={};
    const p=await browser.newPage({offline:true,viewport:{width,height},deviceScaleFactor:1});
    p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
    p.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(-420));console.error(errors.at(-1))}});
    await p.goto(pathToFileURL(test).href,{timeout:160000});
    await p.waitForFunction(()=>window.surveyMalls||!document.querySelector('#err').hidden,null,{timeout:150000});
    const info=await p.evaluate(()=>window.surveyMalls);
    if(!info)throw Error(await p.locator('#err').innerText());
    const locations=await p.evaluate(()=>{
       const all={};
       for(const m of window.surveyMalls){
          const modes=['hall','dusk','sky','balcony','market','shop'];
          if(m.passage)modes.push('underpass');
          if(m.key==='step')modes.push('garden','west','store','dining','play','book','tech','cafe','fashion','home');
          all[m.key]=Object.fromEntries(modes.map(k=>[k,window.snap(m.key,k,'destination')]))
       }
       return all
    });
    for(const m of info)m.targets=locations[m.key];
    fs.writeFileSync(path.join(out,'survey.json'),JSON.stringify(info,null,2));
    if(process.env.INDEX_ONLY==='1')return;
    for(const {key} of info){
       if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue;
       for(const mode of (process.env.VIEWS||'day,hall,dusk,roof,night').split(',')){
          const id=key+'-'+mode;
          const {img,...data}=await p.evaluate(([k,m])=>window.snap(k,m),[key,mode]);
          if(errors.length)throw Error(errors[0]);
          fs.writeFileSync(path.join(out,id+'.jpg'),Buffer.from(img.split(',')[1],'base64'));
          shots[id]=data
       }
       console.log(key,Object.keys(shots).length,Math.round((Object.values(shots).at(-1).heap||0)/1048576),'MiB')
    }
    const record=path.join(out,'views.json');
    const previous=fs.existsSync(record)?JSON.parse(fs.readFileSync(record,'utf8')):{};
    fs.writeFileSync(record,JSON.stringify({...previous,...shots},null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(()=>{fs.unlinkSync(test);fs.rmdirSync(tmp)});
