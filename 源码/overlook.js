// Every view here uses the live island camera. All controls stay available
// on the first frame, including keyboard movement, the map and room invitation.
const Lookout=(()=>{
 const stations=[
   ['月牙湾全景','wheel',[58,32,51],[-94,31,18],49,[-5,44,154],[-85,33,14],56],
   ['银涧双瀑','mistLake',[-423,106,-587],[-530,180,-647],68,[-425,107,-583],[-520,162,-639],81],
   ['风过主峰','crestTop',[-643,431,-673],[-689,398,-718],62],
   ['海镜的午后','tide',[374,8.11,-514],[354,19,-577],61],
   ['海棠与林荫','hospital',[-85,4.8,-408],[-78,7,-443],58],
   ['玻璃温室','hoodGarden',[577,3.41,-641],[577,5,-656],75],
   ['海岸会所','beachClub',[548,5,29],[555,4.4,7],61],
   ['果丘集市','orchardMarket',[386,16,-1172],[380,10,-1201],56],
   ['海峡航标','harborLift',[-89,48,-1058],[-41,20,-1082],51],
   ['汐光集长街','nightGate',[912,4.96,-499],[978,4,-504],65],
   ['榕湾天台','hoodRoof',[577,45.75,-748.2],[561,43.3,-742.2],69],
   ['崖壁与三叠瀑','falls',[-96.317,39.741,61.74],[-149.383,36.94,-49.682],46,[-138,32,36],[-141,31,-51],69],
   ['水幕前方','cave',[-131.414,30.24,-16.4],[-144.3,29.77,-45],69,[-132,25,-10],[-141,21,-44.113],73],
   ['云顶与海岸','peak',[-162.916,112.146,-17.417],[-135.77,61.629,-68.131],66],
   ['山背双线','race',[-162.27,68.784,-154.614],[-143.23,38.441,-78.39],55],
   ['茶舱与落日','wheel',[-16.8,17.49,37.162],[-54,20.535,53.971],61],
   ['蓝莓岸的折桥','coral',[20.8,11.365,48.726],[38,3.182,29.257],53],
   ['水幕后厅','hall',[-146.867,45.811,-63.722],[-141.12,45.51,-60.076],67]
 ];
 let visible=false;
 function compose(id,t,pan=0,tilt=0,zoom=1,intro=false){
   const [title,dest,p,target,f,phone,aim,vf]=stations[id],vertical=innerWidth/innerHeight<.963&&!!phone;
   let eye=new V(...(vertical?phone:p)),aimV=new V(...(vertical?aim:target)),a=vertical?vf:f;
   let shifting=id===0?1:0;
   eye.x+=shifting*3.158*sin(.119*t);
   eye.y+=shifting*.977*sin(.193*t);
   eye.z+=shifting*3.182*sin(.086*t+.4);
   const dir=aimV.clone().sub(eye);
   let yaw=Math.atan2(dir.x,-dir.z),pitch=Math.atan2(dir.y,hypot(dir.x,dir.z));
   if(id===0&&!vertical)a=max(a,min(67,48.6*1.743/cam.aspect));
   if(vertical)a-=7.5;
   if(intro)pitch-=vertical?.008:.024;
   Trips.camera(...eye.toArray(),yaw+pan,pitch+tilt,clamp(a/zoom,21,83))
 }
 function show(){
   if(state.full)return;
   const target=new URLSearchParams(location.hash.slice(1)).get('visit');
   if(!NET&&Trips.list.some(([id])=>id===target)){
     Trips.show(target);return
   }
   visible=true;IslandClock.welcome();
   document.body.classList.add('arrival');$('welcome').hidden=false;$('itinerary').querySelector('span').textContent='云瀑八景'
 }
 function dismiss(){
   if(!visible)return;
   visible=false;document.body.classList.remove('arrival');$('welcome').hidden=true;$('itinerary').querySelector('span').textContent='云瀑山';optics.reset()
 }
 function first(t){
   if(!visible)return false;
   if(state.started||state.modal||state.ride||Trips.active){dismiss();return false}
   state.localAvatar=false;compose(0,t,0,0,1,true);return true
 }
 function start(id=0,opening=false){
   if(state.full)return;
   dismiss();
   if(Trips.active)Trips.leave(true);
   if(state.ride||state.boat||state.travel||state.airborne||game.inside())warpTo('start',{silent:true});
   if(opening&&!state.joined)setDusk(true,false,1);
   let s={kind:'scenic',title:'双莓岛 · 实机取景',id,zoom:1};
   function next(d){
     s.id=(s.id+d+stations.length)%stations.length;s.pan=s.tilt=0;s.zoom=1;optics.reset()
   }
   s.buttons=[
     ['KeyA','上一景',()=>next(-1)],['KeyD','下一景',()=>next(1)],
     ['KeyC',()=>['换粉霞','换紫霞','换金霞','回晴天'][state.dark?state.sky:0],()=>switchSky(state.dark?(state.sky+1)%4:1)],
     ['KeyQ','去现场',()=>{let k=stations[s.id][1];Trips.leave(true);warpTo(k)}],
     ['KeyE','留张照片',()=>Trips.snapshot(stations[s.id][0]+' · '+IslandClock.name()),'main']
   ];
   s.tick=(dt,j)=>{
      s.zoom=clamp(s.zoom*Math.exp(j.v*dt),.74,2.75);
      Trips.status((s.id+1)+' / '+stations.length+'　'+stations[s.id][0],touchMode?'拖动环顾　·　点画面切换远近':'拖动环顾　·　W / S 变焦　·　P 导出高清照片')
   };
   s.lens=t=>compose(s.id,t,s.pan,s.tilt,s.zoom);
   s.tap=()=>{s.zoom=s.zoom===1?1.694:1};
   Trips.begin(s);return s
 }
 $('welcomePlay').onclick=()=>{dismiss();introDone();canv.focus({preventScroll:true})};
 $('welcomeLife').onclick=()=>{dismiss();introDone();Life9.open('home')};
 $('welcomeViews').onclick=()=>start(0,true);
 document.addEventListener('click',e=>{if(visible&&e.target.closest('button'))dismiss()},true);
 window.addEventListener('keydown',e=>{
    if(!visible||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
    dismiss();if(e.code==='Enter'){introDone();canv.focus({preventScroll:true})}
 },true);
 return {show,first,dismiss,start,stations,get welcome(){return visible&&!state.started&&!state.modal&&!Trips.active}}
})();

