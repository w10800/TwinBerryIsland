'use strict';
// Geometry-only checks with real Three.js, actual terrain and approach and movement logic.
const fs=require('node:fs'),read=file=>fs.readFileSync(file,'utf8');
const path=require('node:path'),own=f=>path.join(__dirname,f);
const dir=fs.existsSync(own('src/three.min.js'))?own('src'):own('..');
const src=f=>read(path.join(dir,f+'.js')),cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
const c=[
src('scene').split('const canv=')[0],
`const brush=new Proxy({},{get:(_,p)=>()=>brush});
 const document={createElement:()=>({getContext:()=>brush})};
 const ren={capabilities:{isWebGL2:true,getMaxAnisotropy:()=>1}};
 const scene=new T.Scene(),frame=new T.Matrix4(),Y=new V(0,1,0),boxG=new T.BoxGeometry(),bushG=new T.IcosahedronGeometry(1,1),stoneG=new T.IcosahedronGeometry(1,0),shadowMat={map:null};
 const islandTextures={},boulders={paint:{},geo:{}},lut=null;
 const nursery={pot(){},boxPlant(){},fern(){},finish(){}},outcrops={materials:{stone:{}},finish(){},boulder(){}};
 const Canopy10={frame:{},plant(){},crag:[{},{},{}],clump(){}},leaf={},palms=[0,1,2,3].map(()=>({userData:{trunk:{lean:.064,h:.815,sw:.04}}})),pinnate=palms,archipelagoPlants={shrubs:[]};
 function landscapeGroup(){return {add(){},finish(){}}}
 const setFrame=(x=0,z=0,a=0)=>frame.makeRotationY(a*rad).setPosition(x,0,z),Citizen={catalog:{items:{}},profile:{luggage:{}}},touchMode=false;
 const Cladding={top:()=>-99,headroom:()=>1000}, Ridge={height:()=>-99,mask:()=>-99,within:()=>false};
 const Trips={point(){},handlers:[],receivers:{},shortcuts:{},book:{},store(){},
   pick(t,n,k){this.menu=k},begin(s){this.active=s;s.t=0},status(label){this.latest=label},leave(){this.active=null}},Skyline9={lamp(){}},Haven={cup(){}},matPool=new T.MeshBasicMaterial();
 const npc=(type,name,x,z)=>people.push({x,z,act:{x,z,y:1.703}}),diskShadow=()=>null;
 const world=new T.Group();let forcedView=null;
 let myBoat={x:0,z:0,yaw:0};
`,
src('roads100').split('const Arteries10=')[0],src('province'),'const Province=surveyIsland9(data),{coast,groundY}=Province;function showCamera(){}',
src('precision'),src('volumes'),src('engine').split('recorded.floors.forEach')[0],src('ridgekit'),
'const shortAngle=t=>Math.atan2(sin(t),cos(t));',
src('airport10'),src('express10'),cut(src('airtour10'),' function solids(x,z,yaw,ramp)',' function park(').replaceAll('ground','1.704'),'solids(2700,-192,0,true);solids(2638,-192,0,false);solids(2762,-192,0,false);',fs.existsSync(own('forecourt10.js'))?read(own('forecourt10.js')):src('forecourt10'),src('physics').split('function axes')[0],
cut(src('travel'),'function safeSite','function travelMode'),
'packScene9.finish();const a=Forecourt10;',read(own('forecourtRoutes10.js'))
].join('\n;\n');
new Function('THREE','data','fs',c)(require(path.join(dir,'three.min.js')),JSON.parse(read(path.join(dir,'site.json'))),fs)
