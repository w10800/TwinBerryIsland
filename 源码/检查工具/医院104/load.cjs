// Offline component harness: load the actual land, support, traversal, car and
// flight code from the same source directory as the merged playable page.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {source,local}=require('./config.cjs');
function text(root,name){
 const file=path.join(root,name+'.js');
 if(!fs.existsSync(file))throw Error('缺少 '+name+'.js，请合入游戏源码或用 --source 指向含 cityLand104.js 的源码目录。');
 return fs.readFileSync(file,'utf8')
}
const src=name=>text(source,name);
const files=['hospitalAssets104','hospitalPlan104','hospitalKit104','hospitalShell104','hospitalRooms104','hospitalFacade104','hospitalPlay104','hospital104'];
const script=files.map(k=>text(local,k)).join('\n;\n');
function portion(file,begin,end){
 const s=src(file),i=s.indexOf(begin),j=s.indexOf(end,i+begin.length);
 if(i<0||j<0||i>=j)throw Error(file+'.js 检查区段已变动，请复核 '+begin+' 与 '+end);
 return s.slice(i,j)
}
const code=[
portion('scene','const T=THREE','\n'),src('cityLand104'),
`const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,16/9,.048,1900),partial9={},detailCallbacks=[],nightMix={value:0},liteDevice=false;
const ren=globalThis.renderer||{capabilities:{getMaxAnisotropy:()=>1}},boxG=new T.BoxGeometry(1,1,1),Y=new V(0,1,0);
const lut=new T.DataTexture(new Uint8Array([138,134,120,255]),1,1);lut.needsUpdate=true;
const islandTextures={wood:lut,stone:lut,deck:lut,fabric:lut},boulders={paint:{crag:lut}};
const sites104=CityLand104.sites.filter(s=>s.kind==='hospital').sort((a,b)=>a.variant-b.variant);
if(sites104.length!==2||sites104.some((s,i)=>s.variant!==i))throw Error('cityLand104 缺少综合院或社区院');
const Province={bounds:()=>true},Ridge={within:()=>false,mask:()=>-100,height:()=>-100},Cladding={headroom:()=>1000,top:()=>-100};
// The lot slabs and tapered road strips provide the physical surface.
// The isolated base stays below both, including the low end of each strip.
const groundY=(x,z)=>sites104.reduce((v,s)=>hypot(x-s.x,z-s.z)<hypot(x-v.x,z-v.z)?s:v).y-.72;
const architecture={ramps:[],crowns:[]},rockBed={at:()=>-100};
let forcedView,miniTime,lastWarp,followDistance,dialogue=null;
const glassLens={ordinary:()=>64},shortAngle=x=>Math.atan2(Math.sin(x),Math.cos(x));
const closeSheet=()=>{};const Trips={menu:(title,html,events)=>dialogue=events,pick:(title,desc,rows)=>dialogue=rows,begin:s=>{s.t=s.pan=s.tilt=0;Trips.active=s},leave:(_,p)=>{Trips.active.free();Trips.active=null;Object.assign(P,p)},status(){}};`,
portion('travel','function safeSite(','function travelMode('),
portion('engine','const walls=new Map()','function toast('),
`const game={subsea:()=>false,action:(x,y,z,range,label,fn)=>{const a={x,y,z,range,label,fn};acts.push(a);return a}};
const toast=()=>{},chime=()=>{};`,
portion('physics','const pace=','function axes('),
src('ridgekit'),src('lift10'),script,
`CityLand104.foundation();
const clinics=sites104.map(site=>Hospital104.install(site));
const canv={addEventListener(){}},Massif={contains:()=>false},Orchard9={contains:()=>false};`,
portion('travel','const ceiling9=','function safeSite('),
portion('travel','const Flight10=','function toggleWing('),
`globalThis.test={CityLand104,airspace,Flight10,T,scene,clinics,Hospital104,HospitalKit104,cam,P,state,acts,block,walls,hit,Interaction10,solidAtFoot,walkSupport10,riseAndFall,traverseGround,surfaceAt,headroom,stopMotion,nightMix,Lift10,Trips,dialogue:()=>dialogue};`
].join('\n;\n');
function load(){
 global.THREE=require(path.join(source,'three.min.js'));
 global.window={removeEventListener(){}};
 const {createCanvas}=require('@napi-rs/canvas');
 global.document={createElement:()=>createCanvas(1,1),getElementById:()=>window};
 new Function(code)();return global.test
}
module.exports={code,src,files,load};
