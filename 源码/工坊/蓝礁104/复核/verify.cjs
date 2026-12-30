// CPU-only fixture. Load unchanged controller, collision solver, marine
// buildings and blueport10 test from the supplied frozen source directory.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const home=path.resolve(__dirname,'..'),base=path.resolve(process.argv[2]||path.resolve(home,'../..'));
const load=p=>fs.readFileSync(p,'utf8'),src=f=>load(path.join(base,f+'.js')),proposed=f=>load(path.resolve(home,'../..',f+'.js'));
const play=src('play'),travel=src('travel'),city=src('boroughs10');
const cut=(a,b,c)=>{let i=a.indexOf(b),j=a.indexOf(c,i);assert(i>=0&&j>i,b);return a.slice(i,j)};
const env=`
 const noop=()=>{},localStorage={getItem:()=>null,setItem:noop},Citizen={on:noop,catalog:{items:{}},profile:{inventory:{},luggage:{},cash:3200}},
 els=new Map(),brush=new Proxy({},{get:()=>()=>brush}),element=()=>{const classes=new Set();return {style:{},dataset:{},hidden:false,
 classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),toggle:noop,contains:k=>classes.has(k)},firstElementChild:{style:{}},lastElementChild:{},
 append(...children){this.lastChild=children.at(-1)},appendChild(item){this.child=item;if(item.id)els.set(item.id,item)},contains(item){return this.child===item},
 replaceChildren:noop,addEventListener:noop,removeEventListener:noop,getContext:()=>brush}},
 document={body:element(),createElement:element,getElementById:key=>{if(!els.has(key))els.set(key,element());return els.get(key)}},
 window={addEventListener:noop,removeEventListener:noop},matchMedia=()=>({matches:false}),dialogueNPC=false;
 let innerWidth=1280,innerHeight=720;
 const cam=new T.PerspectiveCamera(60,16/9,.085,5000),ren={capabilities:{isWebGL2:true,getMaxAnisotropy:()=>1}},
 scene=new T.Scene(),frame=new T.Matrix4(),Y=new V(0,1,0),boxG=new T.BoxGeometry(),shadowMat={map:null},
 world=new T.Group(),matPool=new T.MeshBasicMaterial(),landMat=matPool,glassLens={ordinary:()=>63};
 const mirrorExcluded=[],midnight9={value:0},seaTiles=null,coastalGrid10='',canv={height:720,addEventListener:noop};
 const flowers={paint:{fern:null,fernN:null},geo:{fern2:new T.BoxGeometry()}},islandTextures={},boulders={paint:{},geo:{}},lut=null,bySpot=id=>spotIndex10.get(id),entries={},atlasOrder=[];
 const optics={reset:noop,focus:noop},Skyline9={lamp:noop},Haven={cup:noop},solar9={value:new V(1,1,1)},
 nursery={pot:noop,boxPlant:noop,fern:noop,finish:noop},outcrops={materials:{stone:{}},finish:noop,boulder:noop};
 const Cladding={top:()=>-99,headroom:()=>1000},Ridge={height:()=>-99,mask:()=>-99,within:()=>false},Massif={height:()=>-99,contains:()=>false},Orchard9={};
 let myBoat={x:0,z:0,yaw:0},customSpot=null,miniTime=0;
 const rangeOf=p=>hypot(P.x-p.x,P.z-p.z),shortAngle=t=>Math.atan2(sin(t),cos(t)),setFrame=(x=0,z=0,a=0)=>frame.makeRotationY(a*rad).setPosition(x,0,z);
 const GalleriaPlan10={plan:p=>p},cityBlocks10=p=>({...p,towns:[],lots:[]}),gradeTowns10=()=>({}),
 TownFaces10=()=>({resetRooms:noop,update:noop}),partnerModels=[0,1].map(()=>({root:new T.Group(),pose:noop}));
 const warpTo=id=>{const [x,z,y,yaw,pitch]=entries[id];place(x,z,yaw,pitch,y);return true};
`;
const scripts=[src('scene').split('const canv=')[0],env,src('province'),'const Province=surveyIsland9(data),{coast,groundY,beachTex}=Province;',
 src('precision'),src('volumes'),src('engine').split('recorded.floors.forEach')[0],src('ridgekit'),src('forms10'),
 (fs.existsSync(path.join(base,'scope104.js'))?"const Scope104=((document,canv,$,glassLens,optics)=>{\n"+src('scope104')+"\nreturn Scope104;})({createElement:()=>({dataset:{},setAttribute(){},children:[],append(...args){this.children.push(...args)}})},{addEventListener(){}},()=>({append(){}}),{zoom:1,ordinary:()=>59,setZoom(v){this.zoom=v}},{invalidate(){}});":''),src('journey'),play.split('function keyDown')[0],cut(play,'function discover()','const compassNames'),
 src('atelier10'),src('pantry10'),src('goods10'),src('garment10'),src('shopfront10'),src('suiteLife10'),src('townRoofs10'),src('salons10'),
 city,...(process.env.BASE? [src('blueport10')]:[proposed('azureAssets104'),proposed('azureGallery104'),proposed('blueport10')]),
 src('physics'),'const Galleria10={malls:[]},skyCode="",commonSky=noop;',src('doors10'),travel.split('function preferThird()')[0],src('lift10'),src('检查工具/waitRide10'),
 'function moveView(t,dt){if(Trips.active)Trips.lens(t,dt)} packScene9.finish();',
 'const report={};report.legacy='+src('检查工具/blueport10'),
 'console.log("legacy",report.legacy.cases,report.legacy.steps,report.legacy.lifts,report.legacy.failed);assert.deepEqual(report.legacy.failed,[]);',
 load(path.join(__dirname,'routes.cjs')),
 ...(process.env.BASE?[]:[load(path.join(__dirname,'poses.cjs'))]),
 ...(process.env.PREVIEW?['{'+load(path.join(__dirname,'preview.cjs'))+'}']:[]),'return report'];
if(process.env.PREVIEW)scripts.splice(scripts.length-2,0,"document.createElement=k=>k==='canvas'?require('@napi-rs/canvas').createCanvas(1,1):element();");
const result=new Function('THREE','data','civicSpec','fs','assert','require','home',scripts.join('\n;\n'))(
 require(path.join(base,'three.min.js')),JSON.parse(load(path.join(base,'site.json'))),JSON.parse(load(path.join(base,'civic.json'))),fs,assert,require,home);
if(process.env.SAVE)fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(result,null,2)+'\n')
