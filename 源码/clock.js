// One simulated minute per real second. The visual clock eases only a
// discontinuity (a manual change or a new clock packet), never the game timers.
const IslandClock=(()=>{
 const rates=[0,.25,.5,1,2,5,10,30],preset=[850,1080,1111,1040];
 const golden=1040,pink=1080,violet=1111,samples=[
   [360,'晨曦','sunrise'],[850,'晴昼','day'],[golden,'金晖','amber'],
   [pink,'桃粉','rose'],[violet,'紫霞','plum'],[1320,'星夜','stars']
 ];
 const day=m=>((m%1440)+1440)%1440;
 const delta=(a,b)=>day(a-b+720)-720;
 const phase=m=>m<720?1440-m:m;
 const hermite=(a,b,x)=>{let v=clamp((x-a)/(b-a),0,1);return v*v*(3-2*v)};
 const time=m=>[Math.floor(day(m)/60),Math.floor(day(m)%60)].map(v=>String(v).padStart(2,'0')).join(':');
 const nowDay=()=>Math.floor(total/1440)+1;
 let total=540,show=540,rate=1,request=null,lag=0,last=0,old='',drift=0;
 const key='twinberry.sun9';
 if(!NET)try{
   const a=JSON.parse(localStorage.getItem(key));
   if(a&&Number.isFinite(a.total)&&a.total>=0&&a.total<1e9&&rates.includes(a.rate)){
    total=show=a.total;rate=a.rate
   }
 }catch(_){}
 function save(){
   if(!NET)try{localStorage.setItem(key,JSON.stringify({total,rate}))}catch(_){}
 }
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)save()});
 function name(at=day(total)){
   if(at<285||at>=1195)return '星月夜';
   if(at<347)return '破晓';
   if(at<436)return '晨曦';
   if(at<560)return '清晨';
   if(at<983)return '晴昼';
   if(at<1061)return '金色落日';
   if(at<1097)return '桃粉晚霞';
   if(at<1149)return '紫云暮色';
   return '蓝调时刻'
 }
 function updatePhase(){
   let t=day(total),a=phase(t);
   state.dark=a>972;state.sky=a<=972?state.sky||1:a<1061?3:a<1097?1:2
 }
 function send(params={},push=true,snap=false){
   if(Number.isFinite(params.minutes))total=total-day(total)+day(params.minutes);
   if(rates.includes(params.rate))rate=params.rate;
   if(NET&&push)request={...request,...params};
   if(snap)show=day(total);
   lag=0;old='';updatePhase();refresh();save();
 }
 function select(i,local=true){
   const k=clamp(i|0,0,3);
   send({minutes:preset[k]},local);
   if(local){pendingDusk=[k!==0,k||1];toast(name()+'　·　'+time(total),2.1)}
 }
 // Only reply to the specific operation in flight. A later choice remains
 // queued and cannot be overwritten by an older server response.
 function sync(c,req,ping=0){
   if(!c||!Number.isFinite(c.minutes)||!Number.isSafeInteger(c.day)||!rates.includes(c.rate))return;
   if(request&&request!==req)return;
   request=null;
   const remote=(c.day-1)*1440+c.minutes+c.rate*clamp(ping/2000,0,.15);
   if(c.rate!==rate||!rate||abs(remote-total)>1.35||req){total=remote;lag=0}
   else lag=remote-total;
   rate=c.rate;updatePhase()
 }
 function tick(tm,dt){
   let passed=last?clamp((tm-last)/1000,0,2):0;last=tm;
   let correction=lag*(1.-Math.exp(-passed*3.4));lag-=correction;
   total+=passed*rate+correction;
   show=day(show+passed*rate);
   let d=delta(day(total),show);
   show=abs(d)<.012?day(total):day(show+d*(1-Math.exp(-dt*3.32)));
   drift+=dt;
   updatePhase();refresh()
 }
 function refresh(){
   let m=day(total),label=name(m),hh=time(m),d=nowDay(),id=d+hh+rate+label;
   if(id===old)return;
   old=id;
   const hud=$('clockHUD');
   hud.querySelector('time').textContent=hh;
   hud.querySelector('span').textContent='第 '+d+' 天';
   const icon=m<334||m>1134?'moon':state.dark?'duskIcon':'sun';
   hud.querySelector('use').setAttribute('href','#'+icon);
   hud.title=label+' · '+(rate?rate+' 倍速':'已暂停')+' · K';
   $('night').classList.toggle('on',state.dark);
   $('night').querySelector('span').textContent=label;
   $('night').querySelector('use').setAttribute('href','#'+icon);
   if($('watch')){
     if($('tidalReading'))$('tidalReading').textContent=EstuaryFlow10.gauge(0)+'　/　'+EstuaryFlow10.gauge(1);
     $('watch').textContent=hh;
     $('timeNote').textContent='第 '+d+' 天 · '+label;
     $('daySpan').textContent=rate?('一天约 '+(Math.round(240/rate)/10)+' 分钟'):'定格天色';
     if(document.activeElement!==$('skySlider'))$('skySlider').value=Math.floor(m);
     for(let el of $('content').querySelectorAll('[data-rate]'))el.setAttribute('aria-pressed',+el.dataset.rate===rate);
     for(let el of $('content').querySelectorAll('[data-hour]'))el.classList.toggle('chosen',abs(delta(+el.dataset.hour,m))<13)
   }
 }
 function light(t){
   const m=day(show),k=phase(m);
   let dusk=hermite(944,1051,k),rose=hermite(1040,1078,k),plum=hermite(1081,1112,k);
   const deep=hermite(1100,1187,k);
   state.night=nightMix.value=dusk;state.midnight=midnight9.value=deep;
   waveTime.value=t;
   duskMix.value.set(rose*(1-plum),plum,1-rose);
   // Axis is inclined, keeping westward sunsets over the marine terrace.
   const theta=(m-720)*TAU/1500;
   const x=-sin(theta),h=cos(theta);
   solar9.value.set(x,h*.953,.26+.254*h).normalize();
   const lunar=(m-8)*TAU/1440;
   lunar9.value.set(-sin(lunar),cos(lunar)*.77,-.34-.16*cos(lunar)).normalize();
   // A single direct light switches from grazing sun to reflected moonlight.
   // Spherical interpolation around the horizon avoids a zero-length ray.
   let blend=hermite(1073,1162,k),sunAz=Math.atan2(solar9.value.x,solar9.value.z),moonAz=Math.atan2(lunar9.value.x,lunar9.value.z);
   // Do not leave an almost horizontal shadow projector on after
   // sunset. Diffuse sky takes over before the moon rises.
   const az=sunAz+shortAngle(moonAz-sunAz)*blend;
   const alt=max(.077,solar9.value.y)*(1-blend)+max(.271,lunar9.value.y)*blend;
   fx.dir.value.set(sin(az)*sqrt(1-alt*alt),alt,cos(az)*sqrt(1-alt*alt));
   skyMotion9.value.set(cos(m*TAU/1440),sin(m*TAU/1440),drift*.000093%1,drift%1800)
 }
 function menu(){
   let zone=NET?'同房玩家共用岛上时间。':'时间和流速随浏览器保存。';
   sheet('sky','时间与天色',`<div class="sunRow"><b id="watch"></b><div><strong id="timeNote"></strong><small id="daySpan"></small></div></div>
   <input id="skySlider" type="range" min="0" max="1439" step="1" aria-label="调整岛上时间">
   <div class="sunRuler"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
   <div id="hourSet">${samples.map(([m,label,cl])=>`<button data-hour="${m}" data-sky="${preset.indexOf(m)}" class="${cl}"><i></i>${label}</button>`).join('')}</div>
   <div id="rates">${rates.map(v=>`<button data-rate="${v}">${v?v+'×':'暂停'}</button>`).join('')}</div>
   <p class="note">${zone}同时改变天色和潮向，住宿和生产按实际时间计算。<br>按 <kbd>N</kbd> 切换日落，<kbd>Shift + B</kbd> 轮换晚霞。</p>
   <p class="note" id="tidalReading" aria-live="polite"></p>
   <div class="row"><button id="sunGo">去落日露台</button><button id="west" class="principal">转向天际</button></div>`);
   $('sheet').className='sunClock';
   for(let e of document.querySelectorAll('[data-hour]'))e.onclick=()=>send({minutes:+e.dataset.hour});
   for(let e of document.querySelectorAll('[data-rate]'))e.onclick=()=>send({rate:+e.dataset.rate});
   $('skySlider').oninput=e=>send({minutes:+e.target.value});
   $('skySlider').onchange=e=>e.target.blur();
   $('sunGo').onclick=()=>warpTo('terrace');
   $('west').onclick=()=>{
     const wanted=day(total);
     const t=(wanted-720)*TAU/1500,l=(wanted-8)*TAU/1440;
     const v=phase(wanted)>1144?new V(-sin(l),cos(l)*.77,-.34-.16*cos(l)).normalize():new V(-sin(t),cos(t)*.953,.26+.254*cos(t)).normalize();
     P.yaw=Math.atan2(v.x,-v.z);P.pitch=clamp(Math.asin(v.y)*.77,.052,.81);closeSheet()
   };
   old='';refresh()
 }
 $('clockHUD').onclick=menu;
 return {tick,light,sync,select,send,menu,time,name,packet:()=>request,
   shadowKey:bins=>Math.round(show*bins*.012)+5000*Math.round(midnight9.value*11),
   get total(){return total},get rate(){return rate},get minutes(){return day(total)},get visual(){return day(show)},
   moonlight:new T.Color().setRGB(.435,.606,.99),cobalt:new T.Color().setRGB(.317,.457,.765),
   navy:new T.Color().setRGB(.193,.222,.316),mist:new T.Color().setRGB(.014,.039,.091)}
})();
