'use strict';
// Isolated D/E scene. No browser, account files, network or global island.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const out=path.resolve(__dirname,'..'),src=path.resolve(process.argv[2]||path.resolve(out,'../..'));
const read=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8'),get=f=>read(src,f),own=f=>read(path.resolve(out,'../..'),f);
const THREE=require(path.join(src,'three.min.js')), {createCanvas}=require('@napi-rs/canvas');
const part=(f,a,b)=>{const t=get(f),i=t.indexOf(a),j=t.indexOf(b,i+1);assert(i>=0&&j>i,'Source section changed: '+f+' '+a);return t.slice(i,j)};
const bank=get('pearlBanks10.js');
const code=[
part('scene.js','const T=THREE','const canv='),
`const elements=new Map(),noop=()=>{},window={addEventListener:noop,removeEventListener:noop},innerWidth=1366,innerHeight=768;
const make=()=>({classList:{add:noop,remove:noop,toggle:noop},append(...v){this.lastChild=v.at(-1)},appendChild:noop,replaceChildren:noop,firstElementChild:{style:{}},style:{},click(){this.onclick?.()},dataset:{},addEventListener:noop,removeEventListener:noop,querySelectorAll:()=>[]});
const document={getElementById(id){if(!elements.has(id))elements.set(id,make());return elements.get(id)},body:make(),querySelectorAll:()=>[],createElement:t=>t==='canvas'?createCanvas(1,1):make()};
const ren={capabilities:{getMaxAnisotropy:()=>4}},scene=new T.Scene(),cam=new T.PerspectiveCamera(63,16/9,.085,5000),world=new T.Group(),boxG=new T.BoxGeometry(),frame=new T.Matrix4(),Y=new V(0,1,0),midnight9={value:0};
const islandTextures={},lut=null,boulders={paint:{}},Province={bounds:()=>true},Ridge={within:()=>false,height:()=>-9,mask:()=>-9},groundY=()=>1.71,Cladding={top:()=>-9,headroom:()=>900};
const solar9=null,Massif=Ridge,groundRoutes=[],byId={},NET=false,storage=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},sessionStorage=localStorage;
const IslandClock={name:()=>"晴空",minutes:865},showMap=noop,rangeOf=p=>hypot(P.x-p.x,P.z-p.z);const stick={x:0,y:0},keys=new Set(),entries={},atlasOrder=[],optics={reset:noop,focus:noop},introDone=noop,clearKeys=noop,sheet=name=>state.modal=name,closeSheet=()=>state.modal='',bySpot=id=>spotIndex10.get(id),glassLens={ordinary:()=>63},Land9={areas:{}};
let dialogueNPC=null,miniTime=0,forcedView=null,followDistance=0,lastWarp=0,highSpeed=false;
const civicSpec=${get('civic.json')};
const ownGround={visible:false};const partnerModels=[0,1].map(()=>({root:{userData:{islandShirt9:{}}},select:noop,appearance:noop,scale:1}));
const cameraClear=(x,y,z,r)=>!solidAtFoot(x,z,y,r,.025,false);`,
part('scene.js','function setFrame(','function put('),...['volumes','engine','ridgekit','forms10','citizen','journey','pantry10','goods10','garment10','shopfront10'].map(s=>get(s+'.js')),
`const PearlBanks10=(()=>{${bank.slice(bank.indexOf(' const groups='),bank.indexOf(' const groups=')+bank.slice(bank.indexOf(' const groups=')).indexOf('\n }\n')+4)}
const chosen=lots.filter(v=>v.group==='D'||v.group==='E');for(let b of chosen){
 block(b.x,b.z,b.w+.582,b.d+.576,b.a/rad,b.y-.413,b.y,'slab');
 const floor=R8.model(R8.group('滨江地台',scene,b.x,b.y,b.z,b.a),false);
 floor.panel(0,-.207,0,b.w+.582,.414,b.d+.576,0xd5c3a2,R8.travertine);floor.end()
}
return {lots:chosen,banks:[]}})();
const JadeWest10={lots:[]},EstuaryTown10={lots:[]},JadeAB10=noop,JadeCD10=noop,JadeE10=noop,JadeP10=noop,PearlA10=noop,PearlB10=noop,PearlP10=noop,RiverGate10=noop,RiverSuites10=noop,RiverClub10=noop;`,
own('pearlAtelier104.js'),own('pearlRooms104.js'),own('pearlD10.js'),
get('shoreVenues10.js').replace(/const aquarium=build\(aquariumSite,[^;]+;/,'const aquarium=null;'),
(fs.existsSync(path.join(src,'scope104.js'))?"const Scope104=((document,canv,$,glassLens,optics)=>{\n"+get('scope104.js')+"\nreturn Scope104;})({createElement:()=>({dataset:{},setAttribute(){},children:[],append(...args){this.children.push(...args)}})},{addEventListener(){}},()=>({append(){}}),{zoom:1,ordinary:()=>59,setZoom(v){this.zoom=v}},{invalidate(){}});":''),get('physics.js'),part('travel.js','function safeSite(','function travelMode('),get('lift10.js'),get('outfit9.js'),get('civilian.js'),
`const M=PearlRooms104,S=Shopfront10;await Citizen.init();
const frameStep=(quality=2)=>{cam.updateProjectionMatrix();cam.updateMatrixWorld();for(let cb of detailCallbacks)cb(cam,quality,true);scene.updateMatrixWorld(true)};
const visit=(pt,aim,quality=2)=>{place(pt.x,pt.z,pt.yaw??0,pt.pitch??-.08,pt.y);cam.position.set(pt.x,pt.y+1.63,pt.z);cam.lookAt(aim);frameStep(quality)};
if(!process.env.SHOTS){
 const overlay=${own('检查工具/checkPearlRooms104.js')};console.log('checkPearlRooms104.js',overlay);assert(overlay.ok);
 const orig=${get('检查工具/checkPearlD10.js')};console.log('checkPearlD10.js',orig.ok,orig.cases.length,orig.failed);assert(orig.ok);globalThis.shortcuts104=orig.cases.reduce((sum,v)=>sum+v.lifts,0)
}`,
read(__dirname,'suite.inc'),process.env.SHOTS?'':read(__dirname,'plans.inc'),process.env.SHOTS?read(__dirname,'photo.inc'):''
].join('\n;\n');
if(process.env.REVIEW){
 const stitched=code.replace('await Citizen.init();','').replace('window={addEventListener:noop,removeEventListener:noop}', 'window={render:globalThis.capture104,addEventListener:noop,removeEventListener:noop}').replace('createCanvas(1,1)','globalThis.document.createElement("canvas")').replace('ren={capabilities:{getMaxAnisotropy:()=>4}}','ren=globalThis.riverRenderer').replace('islandTextures={},lut=null','islandTextures=globalThis.maps104,lut=islandTextures.grain,fx={quality:{value:1}}').replace('if(!process.env.SHOTS)','if(false)').replace('if(!process.env.SHOTS)','if(false)');
 const html='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:;"><style>*{margin:0;padding:0}canvas{display:block}body{color:red;background:#111;font:20px monospace}</style><body><script>window.onerror=(m,s,l,c,e)=>document.body.innerText=m+" "+l+" "+c;</script><script>'+get('three.min.js')+'\n;'+read(__dirname,'preview.js')+'\n;(async()=>{'+stitched+'})().catch(e=>{document.body.innerText=e.stack})</script>';
 fs.writeFileSync(path.resolve(process.env.REVIEW),html);process.exit(0)
}
const AsyncFunction=(async()=>{}).constructor;
try{new AsyncFunction('THREE','fs','path','assert','createCanvas','out',code)(THREE,fs,path,assert,createCanvas,out).catch(fail)}catch(e){fail(e)}
function fail(e){console.error(e.stack);const i=Number(e.stack.match(/<anonymous>:(\d+):/)?.[1]);if(i) console.error(code.split('\n').slice(i-5,i).map(s=>s.slice(0,220)));process.exitCode=1}
