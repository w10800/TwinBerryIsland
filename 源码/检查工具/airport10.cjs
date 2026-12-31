'use strict';
// Geometry-only checks with real Three.js, flat test pad and movement logic.
const fs=require('node:fs'),read=file=>fs.readFileSync(file,'utf8');
const path=require('node:path'),own=f=>path.join(__dirname,f);
const dir=fs.existsSync(own('src/three.min.js'))?own('src'):own('..');
const src=f=>read(path.join(dir,f+'.js')),cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
const c=[
src('scene').split('const canv=')[0],
`const islandBytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;
 const brush=new Proxy({},{get:(_,p)=>p==='measureText'?s=>({width:21*String(s).length}):()=>brush});
 const document={createElement:()=>({getContext:()=>brush})};
 const ren={capabilities:{isWebGL2:true,getMaxAnisotropy:()=>1}};
 const cam=new T.PerspectiveCamera(63,16/9,.085,5000),scene=new T.Scene(),frame=new T.Matrix4(),Y=new V(0,1,0),boxG=new T.BoxGeometry(),bushG=new T.IcosahedronGeometry(1,1),stoneG=new T.IcosahedronGeometry(1,0),shadowMat={map:null};
 const islandTextures={},boulders={paint:{},geo:{}},lut=null;
 const fernPositions=[],nursery={pot(){},boxPlant(){},fern(x,y,z){fernPositions.push([x,y,z])},finish(){}},outcrops={materials:{stone:{}},finish(){},boulder(){}};
 const Canopy10={frame:{},plant(){},crag:[{},{},{}],clump(){}},leaf={},palms=[0,1,2,3].map(()=>({userData:{trunk:{lean:.064,h:.815,sw:.04}}})),pinnate=palms,archipelagoPlants={shrubs:[]};
 function landscapeGroup(){return {add(){},finish(){}}}
 const setFrame=(x=0,z=0)=>frame.makeTranslation(x,0,z),Citizen={catalog:{items:{}},profile:{luggage:{}}},touchMode=false;
 const Cladding={top:()=>-99,headroom:()=>1000}, Ridge={height:()=>-99,mask:()=>-99,within:()=>false};
 const Trips={point(){},handlers:[],receivers:{},shortcuts:{},book:{},store(){},
   pick(t,n,k){this.menu=k},begin(s){this.active=s;s.t=0},status(label){this.latest=label},leave(){this.active=null}},Skyline9={lamp(){}},Haven={cup(){}},matPool=new T.MeshBasicMaterial();
 const npc=(type,name,x,z)=>people.push({x,z,act:{x,z,y:1.703}}),diskShadow=()=>null;
 const world=new T.Group();let forcedView=null;
 let myBoat={x:0,z:0,yaw:0};
`,
'const Province={bounds:()=>true},coast=()=>-88,groundY=()=>1.622;function showCamera(){}',
src('precision'),src('volumes'),src('engine').split('recorded.floors.forEach')[0],src('ridgekit'),
'const shortAngle=t=>Math.atan2(sin(t),cos(t));',
 'partial9.shopfront={tables:new Map(),register(o){this.tables.set(o.id,o)}};',
 src('forms10'),src('airCraft104'),src('airConcourse104'),
fs.existsSync(own('airport10.js'))?read(own('airport10.js')):src('airport10'),src('physics').split('function axes')[0],
cut(src('travel'),'function safeSite','function travelMode'),
'packScene9.finish();const a=Airport10;if(AirConcourse104.points.length!==18||AirConcourse104.site.extraSeats.length!==13)throw Error("缺少航站室内");',read(own('airportRoutes10.js'))
].join('\n;\n');
new Function('THREE','data','fs',c)(require(path.join(dir,'three.min.js')),{},fs)
