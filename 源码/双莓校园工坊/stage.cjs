// Read-only isolated stage. Arg 1 can point to a frozen v10.3 源码 tree.
const fs=require('fs'),path=require('path');
const src=process.argv[2]||path.dirname(__dirname);
const read=(name,base=src)=>fs.readFileSync(path.join(base,name+'.js'),'utf8');
const physics=read('physics'),travel=read('travel');
const ridge=read('ridgekit'),sc=read('scene'),models=read('models');
const landscape=[
  sc.split('\n').slice(1,4).join('\n').replace('const pick=', 'const randomChoice='),
  'const scene=root,ren={capabilities:{getMaxAnisotropy:()=>4}},midnight9=nightMix,solar9={value:new V(-.5,.74,.36)},waveTime={value:2};',
  'function canopyAt(x,z,r,lo,hi){architecture.crowns.push([x,z,r,lo,hi])}architecture.crowns=[];',
  sc.slice(sc.indexOf('const N=512,noiseBytes='),sc.indexOf('lut.needsUpdate=true;')+'lut.needsUpdate=true;'.length),
  'const islandTextures={bark:lut,barkN:lut};',
  'Object.assign(R8,(()=>{const lerp=R8.lerp;'+ridge.slice(ridge.indexOf(' const smooth='),ridge.indexOf(' function group('))+
     ridge.slice(ridge.indexOf(' function phong('),ridge.indexOf(' const plain='))+
     ridge.slice(ridge.indexOf(' function canvasTexture('),ridge.indexOf(' const paper='))+
     'return {hash,noise,smooth,phong,canvasTexture}})());',
  'if(typeof Image==="undefined")R8.canvasTexture=()=>new T.Texture();',
  read('precision'),models.slice(models.indexOf('function landscapeRange10(')),read('woodland10')
].join('\n;\n');
const stage=[
 read('scene').split('\n')[0],
 'const localStorage={getItem:()=>null};',
 'const partial9={}, detailCallbacks=[], nightMix={value:0}, Province={bounds:()=>true}, architecture={ramps:[]}, groundY=(x,z)=>x>0?99.77:116.77, Ridge={within:()=>false,height:()=>0,mask:()=>0}, Cladding={top:()=>0,headroom:()=>100}, rockBed={at:()=>-100};',
 'const root=new T.Scene(), cam=new T.PerspectiveCamera(62,16/9,.045,1600),glassLens={ordinary:()=>62};let miniTime=0;',
 read('engine').split('recorded.floors.forEach')[0],
 'const shortAngle=t=>Math.atan2(sin(t),cos(t));',
 physics.slice(physics.indexOf('function stepEdge10'),physics.indexOf('function riseAndFall')),
 travel.slice(travel.indexOf('function safeSite'),travel.indexOf('function travelMode')),
 'const R8={root,lerp:(a,b,t)=>a+(b-a)*t,group(tag,g=root,x=0,y=0,z=0,a=0){const p=new T.Group();p.position.set(x,y,z);p.rotation.y=a;p.name=tag;g.add(p);return p},action(x,y,z,r,label,fn,when,weight){return Object.assign(game.action(x,y,z,r,label,fn),{when,weight})}};',
 'let choice;const Trips={book:{},pick:(title,note,items)=>choice={title,note,items},store:()=>true,begin:s=>{s.t=0;Trips.active=s},leave:(f,p)=>{Trips.active.free();Trips.active=null;Object.assign(P,p)},status:()=>{}},IslandClock={minutes:545,total:545,time:()=>"09:05"};',
 landscape,read('lift10'),...['schoolKit104','schoolStudy104','school104'].map(t=>read(t,path.dirname(__dirname))),
 'const create=(variant,angle=variant?0:-PI/2)=>School104.install({x:variant?-2840:1500,y:variant?116.77:99.77,z:variant?-1032:-2380,id:"sch"+variant,variant,angle});'
].join('\n;\n');
module.exports={src,stage};
