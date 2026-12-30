// Run from this folder using sh 复核.sh [source]
// Isolated CPU scene, no user data, account or network. Uses only the four
// side squares and their real transforms. All vectors in metres.
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),vm=require('vm');
const {createCanvas}=require('@napi-rs/canvas');
const src=path.resolve(process.argv[2]),edit=path.resolve(__dirname,'../..'),file=(f)=>fs.readFileSync(f,'utf8');
const read=name=>file(path.join(src,name));
const T=require(path.join(src,'three.min.js')),V=T.Vector3;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,16/9,.04,850),zero=()=>-1e3,nop=()=>{};
const {PI,cos,sin,abs,min,max,hypot,sqrt}=Math;
const towns=[];
for(const [key,name,x,z,,,style,rise] of JSON.parse(read('site.json')).districts.towns){
 const variant=['work','jade','head','garden'].indexOf(key);if(variant<0)continue;
 const site={id:'city'+key+'_podium',variant,x:x+53.74,z:z-49.58,a:0,type:'podium',title:['云翼商廊','镜泉双庭','港湾星门','赤霞叠院'][variant]};
 towns.push({key,name,x,z,G:rise+1.734,sx:92,sz:82,sideSquare:site,centres:[],civicSites:[site]})
}
const el={dataset:{},addEventListener:nop,removeEventListener:nop,classList:{add:nop,toggle:nop},lastElementChild:{}};
const env={T,V,scene,cam,setTimeout,window:el,document:{createElement:()=>createCanvas(1,1)},$:()=>el,cos,sin,abs,min,max,hypot,sqrt,PI,
 TAU:2*PI,rad:PI/180,clamp:(x,a,b)=>max(a,min(b,x)),console,fs,performance,process,read,edit,path,atob,assert,createCanvas,
 partial9:{},boxG:new T.BoxGeometry(),Y:new V(0,1,0),detailCallbacks:[],forcedView:null,dialogueNPC:null,ceiling9:1000,Massif:{contains:()=>false},Orchard9:{},canv:el,
 Province:{bounds:()=>true},groundY:(x,z)=>towns.find(q=>hypot(x-q.x,z-q.z)<150)?.G??-100,
 Ridge:{height:zero,mask:zero,within:()=>false},Cladding:{headroom:()=>1e5,top:zero},architecture:{solids:[],ramps:[]},
 world:new T.Group(),islandTextures:{},boulders:{paint:{}},lut:{},ren:{capabilities:{getMaxAnisotropy:()=>4}},nightMix:{value:.09},
 innerWidth:1280,innerHeight:720,Citizen:{profile:{inventory:{},cash:9999}},civicSpec:JSON.parse(read('civic.json')),
 Boroughs10:{areas:[],towns,forPlayer:()=>null},glassLens:{ordinary:()=>63},miniTime:0,highSpeed:false,stick:{x:0,y:0},keys:new Set(),
 shortAngle:t=>Math.atan2(sin(t),cos(t)),closeSheet:nop,Trips:{active:null,point:nop,panel:nop,snapshot:nop,status(...s){this.words=s},pick(name,note,items){this.choice=items},begin(s){this.active=s;s.pan=s.tilt=s.t=0;s.enter?.();return s},camera(x,y,z,a,b){cam.position.set(x,y,z);cam.rotation.set(b,-a,0,'YXZ');cam.updateMatrixWorld()},gaze(e,l,a){cam.position.copy(e);cam.lookAt(l);cam.fov=a;cam.updateProjectionMatrix();cam.updateMatrixWorld()},press(code){this.active.buttons.find(b=>b[0]===code)?.[2]()}}};
for(const k of ['Kite10','Terrace10','Oasis10','Ripple10','Petal10','Inn10','Twin10'])env[k]=nop;
let ctx=vm.createContext(env);function run(source,filename){return vm.runInContext(source,ctx,{filename})}
for(const k of ['engine','physics','ridgekit','forms10','plazaEdges10','glasswork10','garment10','goods10','pantry10','shopfront10','桥廊素材/skyStudio104','podiumOffices104','podium10','squares10','travel','lift10']){
 let p=k+'.js',source=fs.existsSync(path.join(edit,p))?file(path.join(edit,p)):read(p);
 if(k==='engine')source=source.split('recorded.floors.forEach')[0];
 if(k==='squares10')source=source.replace('build(q,q.ravine)','');
 if(k==='travel')source=source.slice(source.indexOf('function safeSite'),source.indexOf('function travelMode'))+'\n'+source.slice(source.indexOf('const Flight10='),source.indexOf('function toggleWing'));
 run(source,p)
}
env.Trips.leave=(silent,final)=>{env.dropPoint=final;run('(()=>{const s=Trips.active;if(!s)return;Trips.active=null;s.free?.();const p=dropPoint||s.exit;if(p)place(p.x,p.z,p.yaw,p.pitch,p.y)})()','exit')};
run(`
const office=PodiumOffices104,sites=CitySquares10.extensions;
for(const s of sites)CitySquares10.near(s);
function go(p){place(p.x,p.z,p.yaw||0,0,p.y);cam.position.set(P.x,P.y+1.626,P.z);cam.updateMatrixWorld()}
function clearKeys(){keys.clear()}
`,'start');
for(const name of process.argv.slice(3))run(file(name),name);
