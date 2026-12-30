// Minimal local activity host; no map, account, avatars, city, network or persistent storage.
let forcedView=null,highSpeed=false,dialogueNPC=null,seq=0;
const sound={enabled:false},keys=new Set(),stick={x:0,y:0},clearKeys=()=>keys.clear();
const Cladding={top:()=>-100,headroom:()=>1000},rockBed={at:()=>-100},Orchard9={};
const flight={alt:25,aim:null,oldYaw:0,tilt:0,unfold:0,launchAge:0,descentAge:0,avoiding:false},ceiling9=875;
const touchMode=false,chime=()=>{},toast=()=>{},game={
 action(x,y,z,r,label,fn){const a={x,y,z,r,label,fn};acts.push(a);return a},
 tick(f){ticks.push(f)},surface(f){surfaces.push(f)},subsea(){return false}};
const optics={quality:()=>window.tier,frame(){ren.render(scene,cam)},focus(){},reset(){}},shortAngle=t=>Math.atan2(sin(t),cos(t));
const partnerModels=[0,1].map(()=>({root:new T.Group(),pose(){}}));
function warpSite(id,seat){return Trips.placeList[id]}
function warpTo(id){const p=warpSite(id);if(!p)return false;place(p.x,p.z,p.yaw,p.pitch,p.y);return true}
function bearing(x,z){return Math.atan2(x-P.x,P.z-z)}
function discover(){
  const dist=a=>hypot(a.x-P.x,a.z-P.z);
  state.nearest=acts.filter(a=>dist(a)<a.r&&(!a.when||a.when())).sort((a,b)=>dist(a)-dist(b))[0]||null
}
function interact(){state.nearest?.fn()}
function closeSheet(){state.modal='';document.querySelectorAll('button').forEach(n=>n.remove())}
const Trips={handlers:[],receivers:{},shortcuts:{},placeList:{},
 point(id,title,x,y,z,yaw,pitch,description){this.placeList[id]={id,title,x,y,z,yaw,pitch,description}},
 together(){return null},panel(rows){this.rows=rows},status(){},play(id){return this.shortcuts[id]()},finish(){},clock:()=>state.time,
 begin(s){this.active=s;s.origin={...P};s.pan=s.tilt=0;s.t=0;s.token=++seq;this.panel(s.buttons);s.enter?.()},
 leave(){const s=this.active;if(!s)return;this.active=null;s.free?.();const id=typeof s.exit==='function'?s.exit():s.exit;if(typeof id==='string')warpTo(id);else Object.assign(P,id||s.origin)},
 press(k){this.rows?.find(v=>v[0]===k)?.[2]?.(this.active)},
 tick(dt){this.active?.tick(dt,{h:0,v:0})},lens(){this.active?.lens()},cast(t){this.active?.cast?.(t)},
 look(u,v){this.active.pan+=u;this.active.tilt+=v},
 net(){const a=this.active;return {kind:a.kind,id:a.token,...a.net()}},
 pick(a,b,rows){closeSheet();state.modal='choice';rows.forEach((row,i)=>{const n=document.createElement('button');document.body.append(n);n.id='choice'+i;n.onclick=()=>{closeSheet();row[2]()}})},
 camera,gaze};
