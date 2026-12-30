// Load only the T3 line, exact rolling components, real passenger rigs and
// R8 builders. No island, server, live clock, requestAnimationFrame or network.
'use strict';
const path=require('node:path'),fs=require('node:fs');
const src=path.resolve(process.env.ISLAND||path.join(__dirname,'..'));
const get=(k)=>fs.readFileSync(path.join(src,k+'.js'),'utf8');
const T=require(path.join(src,'three.min.js'));
function slice(source,start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
 if(a<0||b<0)throw Error('Missing marker '+start+' or '+end);
 return source.slice(a,b)
}
function program(entry,actors=true,html=false){
 const scene=get('scene'),ridge=get('ridgekit');
 const rigs=!actors?'':[html?get('models').split('function decodeModels')[0].replace('min(4,ren.capabilities.getMaxAnisotropy())','4')+';const mapLoad=[];':get('models').split('function modelMap')[0],html?get('people')+";makeup.studio=modelMap('面妆','"+fs.readFileSync(path.join(src,'人物素材/face103.webp')).toString('base64')+"',false,true);":get('people').split('const makeup=')[0],
 html?'const islandTextures={},lut=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),supportAt=(x,z,y)=>y;lut.needsUpdate=true;':
 'const makeup=new Proxy({},{get:()=>null}),islandTextures={},lut=null,supportAt=(x,z,y)=>y;',
 ...['人物素材/islanders103','style103','faceArt103','atelier103','portrait103','actors','wardrobe','pedestrian10'].map(get),
 'const civicSpec='+fs.readFileSync(path.join(src,'civic.json'),'utf8')+';'].join('\n;\n');
 return [
  scene.split('const canv=')[0],
  'const scene=new T.Scene(),world=scene,cam=new T.PerspectiveCamera(62,16/9,.085,5000);cam.position.set(822,3.301,-451.947);',
  slice(scene,'const boxG=','function put('),
  rigs,
  `const readout={clock:0,peer:0,physics:[],frames:0},P={x:-24,y:1.68,z:0,yaw:0,pitch:0},state={time:0,seat:0,peer:null,travel:'',joined:false};
    const game={tick:f=>game.sim=f,subsea:()=>false};
    const shortAngle=x=>Math.atan2(sin(x),cos(x));
    const noop=()=>{},bodyAt=(...a)=>readout.physics.push(['bodyAt',...a]),Skyline9={lamp:noop},Roads9={returnBay:noop},Skins10={create:()=>noop};
    const CrewCounter={};
    const partnerModels=${actors?"[playerSlot103('red'),playerSlot103('blue')]":"[{root:new T.Group()},{root:new T.Group()}]"};
    const Trips={active:null,receivers:{},shortcuts:{},peer(){readout.peer++;return state.remote},clock(){readout.clock++;return state.time},
      point:(...a)=>readout.physics.push(['point',...a]),status:noop,begin(s){this.active=s;s.t=0;s.pan=0;s.tilt=0;s.origin={...P};s.enter();return s},
      tick(dt){this.active.t+=dt;this.active.tick(dt)},leave(flag,spot){let s=this.active;this.active=null;s.free();Object.assign(P,spot||s.exit())},
      together(s){return state.remote},gaze:noop,camera:noop,cast:t=>Trips.active.cast(t),lens:()=>Trips.active.lens()};
    const safeSite=(x,z,y)=>({x,z,y}),chime=noop,toast=noop;
    const R8=(()=>{
      ${slice(ridge,' const root=',' // Continuous triplanar')}
      ${slice(ridge,' function jointMesh(', ' function canvasTexture(')}
      ${html?slice(ridge,' function canvasTexture(',' const paper=signPaper').replace('min(6,ren.capabilities.getMaxAnisotropy())','4'):"const canvasTexture=(w,h,f,n)=>{const tex=new T.Texture();tex.name=n;return tex};"}
      const textures=new Map();
      ${html?`function plaque(parent,x,y,z,title,en,w=2.2,a=0,options={}){
         if(!textures.has(title))textures.set(title,canvasTexture(768,198,(p,W,H)=>{
           p.fillStyle=options.bg;p.fillRect(0,0,W,H);p.strokeStyle=options.rim;p.lineWidth=6;p.strokeRect(9,9,W-18,H-18);
           p.textAlign='center';p.textBaseline='middle';p.fillStyle=options.ink;
           p.font='600 69px "PingFang SC",sans-serif';p.fillText(title,W/2,75,W-50);
           p.font='500 28px Georgia,sans-serif';p.fillText(en,W/2,143,W-50)
         },title));
         const o=draw(parent,new T.PlaneGeometry(w,w*198/768),new T.MeshBasicMaterial({map:textures.get(title),transparent:true}),title,false);
         o.position.set(x,y,z);o.rotation.y=a;return o
      }`:`function plaque(parent,x,y,z,title,en,w=2.2,a=0){const o=new T.Mesh(new T.PlaneGeometry(w,w*198/768),new T.MeshBasicMaterial());o.position.set(x,y,z);o.rotation.y=a;parent.add(o);return o}`}
      return {group,model,lerp,smooth,phong,draw,brushed,plain,luminous,oak:phong('oak',0xffffff,25,0x252525,{vertexColors:true}),wool:phong('wool',0xffffff,12,0x202020,{vertexColors:true}),asphalt:plain,travertine:plain,
          canvasTexture,plaque,visibility:g=>g,action:noop,floor:(...a)=>readout.physics.push(['floor',...a])}
    })();
    const Crowd10={list:[]};
  `,get('cabinCrew10'),entry.source??fs.readFileSync(entry,'utf8'),
  `function see(position,q=2){cam.position.fromArray(position);for(const f of detailCallbacks)f(cam,q,true);scene.updateMatrixWorld(true)}
    return {T,cam,scene,readout,game,Trips,P,state,detailCallbacks,root:Greenway10.root,car:Greenway10.cars[9],line:Greenway10,crews:CabinCrew10,nightMix,see,Crowd10,partnerModels};`
 ].join('\n;\n')
}
function load(entry,actors=true){return new Function('THREE',program(entry,actors))(T)}
module.exports={src,T,program,load,get,slice};
