// Spatial cells cover walls, boardwalks and decks. y is the player's feet, not the camera.
const walls=new Map(),floors=new Map(),surfaces=[],ticks=[],acts=[],spots=[],people=[];
const P={x:3,y:1.62,z:-24.6,yaw:Math.PI-.12,pitch:-.075};
const village=['suite','falls','spring','park','paddle','tea'];
const state={room:null,seat:0,peer:null,latest:0,ping:0,joined:false,look:false,pitchLock:false,ride:null,started:false,dark:false,chat:'',chatUntil:0,chatId:'',wave:0,time:0,netTime:0,speed:0,progress:false,boat:false,swim:false,stopping:false,clicked:false,nowSpot:'',nav:'',noticeUntil:0,seen:new Set(),modal:'',hud:true,keyboard:false,firstMove:0,toastQueue:[],night:0,reset:0,nearest:null,noLock:false,menuBefore:'',localPrevScreen:false};
const locKey=(x,z)=>(Math.floor(x/10)+60)*150+Math.floor(z/10)+60;
function addRect(table,x,z,w,d,angle,bottom,top){
 let a=angle*rad,c=cos(a),s=sin(a),r={x,z,w:w/2,d:d/2,c,s,bottom,top},rx=abs(w*c/2)+abs(d*s/2)+1.4,rz=abs(w*s/2)+abs(d*c/2)+1.4;
 for(let i=Math.floor((x-rx)/10);i<=Math.floor((x+rx)/10);i++)for(let j=Math.floor((z-rz)/10);j<=Math.floor((z+rz)/10);j++){
 const k=(i+60)*150+j+60;if(!table.has(k))table.set(k,[]);table.get(k).push(r)}
}
function hit(r,x,z,pad=0){const dx=x-r.x,dz=z-r.z;return abs(dx*r.c-dz*r.s)<=r.w+pad&&abs(dx*r.s+dz*r.c)<=r.d+pad}
function block(x,z,w,d,angle=0,bottom=-100,top=100){addRect(walls,x,z,w,d,angle,bottom,top)}
function floorArea(x,z,w,d,angle,y){addRect(floors,x,z,w,d,angle,y,y)}
const blank=[];
function surfaceAt(x,z){
 for(let i=surfaces.length-1;i>=0;i--){let h=surfaces[i](x,z);if(Number.isFinite(h))return h}
 let y=max(-1.16,groundY(x,z));
 for(let r of floors.get(locKey(x,z))||blank)if(y<r.top&&hit(r,x,z,.045))y=r.top;
 return y
}
function blocked(x,z,feet,pad=.29){
 if((x/244)**2+(z/181)**2>=1)return true;
 for(let r of walls.get(locKey(x,z))||blank)if(feet<r.top-.035&&feet+1.61>r.bottom&&hit(r,x,z,pad))return true;
 return false
}
let jump=0,fall=0,viewY=P.y,velX=0,velZ=0,walkTime=0,tilt=0;
function stopMotion(){jump=0;fall=0;velX=0;velZ=0}
function place(x,z,yaw=PI,pitch=-.04,foot=null){stopMotion();P.x=x;P.z=z;P.y=foot??surfaceAt(x,z);P.yaw=yaw;P.pitch=pitch;viewY=P.y;state.boat=false;state.swim=false}
function toast(msg,secs=3){
 $('toast').textContent=msg;$('toast').classList.add('up');state.noticeUntil=performance.now()+1000*secs
}
const sound={enabled:true,level:0};
function unlock(){
 if(!sound.enabled)return;
 try{
 if(!sound.ctx){
 let ac=sound.ctx=new (window.AudioContext||window.webkitAudioContext)();let mix=sound.master=ac.createGain();mix.gain.value=.42;mix.connect(ac.destination);
 let len=ac.sampleRate*3,buf=ac.createBuffer(1,len,ac.sampleRate);let samples=buf.getChannelData(0),q=0;
 for(let n=0;n<len;n++){q=(q+.09*(Math.random()*2-1))*.962;samples[n]=q}
 let source=ac.createBufferSource(),filter=sound.filter=ac.createBiquadFilter(),gain=sound.gain=ac.createGain();filter.frequency.value=950;gain.gain.value=.12;
 source.buffer=buf;source.loop=true;source.connect(filter).connect(gain).connect(mix);source.start()
 }
 if(sound.ctx.state==='suspended')sound.ctx.resume().catch(()=>{})
 }catch(e){}
}
function tone(freq,duration=.23,volume=.08,offset=0){
 let ac=sound.ctx;if(!ac||!sound.enabled)return;
 let oscillator=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime+offset;oscillator.frequency.value=freq;
 oscillator.type='sine';gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(volume,now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
 oscillator.connect(gain).connect(sound.master);oscillator.start(now);oscillator.stop(now+duration+.04)
}
function chime(){tone(659,.5,.14);tone(988,.67,.12,.105)}
function stamp(id,other=false){
 if(state.nav===id)state.nav='';if(state.seen.has(id))return;
 state.seen.add(id);if(state.nav===id)state.nav='';
 const p=spots.find(a=>a.id===id);
 if(village.includes(id)){
  let n=village.filter(i=>state.seen.has(i)).length;if(!other||state.joined){chime();toast(n===village.length?'六枚岛印集齐了！去岬尖一起看晚霞吧。':(other?'同伴':'你')+'收集了「'+(p?.name||id)+'」　'+n+' / 6')}
 }
 if(id==='pair'&&!other){chime();toast('双人纪念 · 一起比心成功')}
 if(typeof renderStamps==='function')renderStamps()
}
const game={P,seen:state.seen,floor:floorArea,block,surface:f=>surfaces.push(f),inside:()=>false,
 get dark(){return state.dark},get boating(){return state.boat},
 tick:f=>ticks.push(f),poi:(id,name,x,z,desc,r=5)=>{let p={id,name,x,z,desc,r};spots.push(p);return p},
 action:(x,y,z,range,label,fn)=>{let a={x,y,z,range,label,fn};acts.push(a);return a},
 ride:(seconds,step,done,label)=>{if(state.ride)return;stopMotion();state.ride={seconds,step,done,label,t:0}},
 notice:toast,chime,stamp};
recorded.floors.forEach(r=>floorArea(...r));recorded.walls.forEach(r=>block(...r));
for(let [x,z] of trees)block(x,z,.21,.21,0,.7,7);
for(let {segments,width,kind} of groundRoutes){
 for(let i=1;i<segments.length;i++){
  let a=segments[i-1],b=segments[i],x=(a.x+b.x)/2,z=(a.z+b.z)/2;
  if(a.under&&b.under)continue;
  floorArea(x,z,width+.02,hypot(a.x-b.x,a.z-b.z)+.14,Math.atan2(b.x-a.x,b.z-a.z)/rad,(a.y+b.y)/2)
 }
}
// Steps down to the small craft float.
for(let j=0;j<8;j++)floorArea(25.75-j*.37,31,.39,2.38,0,1.976-j*.208);
floorArea(21.97,31,2.55,5.77,0,.51);floorArea(17,54,10,7,-18,.518);
for(let [x,z,w,d,r] of recorded.pools){
 const c=cos(r*rad),s=sin(r*rad);
 game.surface((px,pz)=>{let u=(px-x)*c-(pz-z)*s,v=(px-x)*s+(pz-z)*c;if(abs(u)>w/2||abs(v)>d/2)return null;
 return 2.17-.91*clamp(min(w/2-abs(u),d/2-abs(v)),0,1)})
}
block(2.2,-130.76,10.3,3.4);block(-63,-131.1,9.35,2.9);
const beachS=byId.F;
game.surface((x,z)=>{let [u,v]=project(beachS,x,z);if(u>13.33&&u<15.5&&v>8.6&&v<15.18)return 2.1+clamp((15.18-v)/6.14,0,1)*4.29;
 if(P.y>5.82&&abs(u)<17.28&&v<8.86&&v> -8.86)return 6.4;return null});
game.action(108,6.4,-36.5,3.7,'滑进戏水池',()=>{
 const initial={...P},cv=new T.CatmullRomCurve3([[P.x,P.y,P.z],[107.85,6.42,-36.5],[108.3,6,-38.5],[110.85,4.82,-41.1],[110.7,3.52,-42.9],[109.3,2.75,-43.77],[106,1.74,-44.25],[103,1.24,-46]].map(v=>new V(...v)));
 game.ride(3.9,(u,p)=>{let k=u*u*(1.58-.58*u),v=cv.getPointAt(k),d=cv.getTangentAt(k);p.x=v.x;p.z=v.z;p.y=v.y-.54*sin(PI*k);p.yaw=initial.yaw+shortAngle(Math.atan2(d.x,-d.z)-initial.yaw)*min(1,u*4);p.pitch=-.16-.39*sin(k*PI)},()=>{chime();toast('落水！沿池边走回廊下。')},'滑水')
});
const shortAngle=t=>Math.atan2(sin(t),cos(t));

