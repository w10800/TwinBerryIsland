'use strict';
// Deterministic, two-runtime unit test. No renderer, browser, socket, account,
// clock, timer, storage or user profile. The real Trips API, numeric wire keys,
// geometry of the playing pieces, shot simulation and HUD buttons are used.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(fs.realpathSync(base),n),'utf8');
const T=require(path.join(base,'three.min.js'));
const server=read('../房间服务.py');
const transport=server.slice(server.indexOf('def journey('),server.indexOf('def sync('));
const keys=new Set([...transport.split('for key in (')[1].split('):')[0].matchAll(/'([^']+)'/g)].map(x=>x[1]));
const parks=read('meadowParks10.js');
module.exports=function makePair(family){
 const gameFile=family==='Picnic'?read('picnicLink10.js')+'\n'+read('meadowPicnic10.js'):read('meadowSport10.js');
 const fields=parks.split('const sites=[')[1].split('];')[0].split('\n').filter(a=>a.includes('"'+family+'"')).map(a=>JSON.parse(a.trim().replace(/,$/,'')));
const controller=parks.slice(parks.indexOf(' function play(id,guest=null)'),parks.indexOf(' function map('));
const engine=read('engine.js'),travel=read('travel.js');
const siteSurvey=travel.slice(travel.indexOf('function safeSite('),travel.indexOf('function travelMode('));
const staticDeck=engine.slice(engine.indexOf('const locKey='),engine.indexOf('function permitted9('))+
   engine.slice(engine.indexOf('function hit('),engine.indexOf('const inLagoon='));
const fixture=`
 const {PI,sin,cos,min,max,abs,sqrt,hypot}=Math,TAU=2*PI,rad=PI/180,clamp=(x,a,b)=>max(a,min(x,b)),V=T.Vector3;
 const fake=()=>{},nodes={},keys=new Set(),stick={x:0,y:0},cam=new T.PerspectiveCamera(60,1,.1,5000),NET=null;
 const element=()=>({children:[],textContent:'',dataset:{},style:{},hidden:false,classList:{add:fake,remove:fake,toggle:fake},
    append(...items){this.children.push(...items)},appendChild(item){this.children.push(item)},
    replaceChildren(){this.children=[]},get firstElementChild(){return this.children[0]||element()},get lastChild(){return this.children.at(-1)||element()}});
 const $=name=>nodes[name]||(nodes[name]=element()),document={createElement:element,body:element()},game={},
    localStorage={getItem:()=>null},Citizen={on:fake},partial9={},optics={reset:fake,focus:fake};
 const state={seat,started:true,time:100,joined:false,peer:null,travel:'',boat:false,ride:null,nav:'',modal:''};
 const P={x:0,y:1.622,z:0,yaw:0,pitch:0},place=(x,z,yaw,pitch,y)=>Object.assign(P,{x,z,yaw,pitch,y});
 const scene=new T.Scene(),detailCallbacks=[],Y=new V(0,1,0),boxG=new T.BoxGeometry(),islandTextures={},boulders={paint:{}},lut=null;
 ${read('ridgekit.js')}
 const ctxShape=new Proxy({},{get:()=>fake}),toast=msg=>state.notice=msg;
 const clearKeys=()=>keys.clear(),stopMotion=fake,closeSheet=fake,closeTalk=fake,introDone=fake,
    innerWidth=seat?440:1080,innerHeight=seat?800:720,peerNow=()=>'同伴';
 let viewY=0,dialogueNPC=null;
 const walls=new Map(),floors=new Map(),bounds=[],bodyHeight=1.822,bodyRadius=.266;
 const Ridge={within:()=>false},permitted9=()=>true,inLagoon=()=>true;
 ${staticDeck}
 const surfaceAt=(x,z,y)=>Skins10.support(x,z,y+.428,.041,y);
 function solidAtFoot(x,z,y,r,h){
    if(Skins10.overlaps(x,z,y,y+h,r))return true;
    return (walls.get(locKey(x,z))||[]).find(a=>a.top>y+.012&&a.bottom<y+h&&hit(a,x,z,r))||null
 }
 ${siteSurvey}
 const warpTo=id=>{let p=MeadowParks10.byId.get(id);if(!p)return false;place(p.lot.x,p.lot.z,-p.lot.a,0,p.lot.y);return true};
 const bySpot=id=>MeadowParks10.byId.get(id);
 ${read('journey.js')}
 ${gameFile}
 const MeadowParks10=(()=>{
    const byId=new Map();
    for(let [code,group,index,x,y,z,w,d,key,name,road,ex,ey,ez,tx,ty,tz] of pads){
       const id='meadow'+code,a=Math.atan2(tx-x,tz-z),c=cos(a),s=sin(a);
       const at=(u,h,v)=>new V(x+u*c+v*s,y+h,z-u*s+v*c);
       const lot={id,code,group,index,x,y,z,w,d,a,c,s,at};
       const p={id,a,lot,group:new T.Group(),actions:[]};
       const action=(u,h,v,range,label,fn)=>p.actions.push({...at(u,h,v),range,label,fn});
       const box=(u,v,w,d,lo,hi,kind='wall',angle=0)=>block(x+c*u+s*v,z+c*v-s*u,w,d,(a+angle)/rad,y+lo,y+hi,kind);
       const skin=depth=>{
          const add=Skins10.create(x,y,z,depth),turn=([u,h,v])=>[c*u+s*v,h,c*v-s*u];
          return (p,q,r,t)=>add(turn(p),turn(q),turn(r),t&&turn(t))
       };
       p.info=Meadow${family}10({lot,at,m:ctxShape,far:ctxShape,fine:ctxShape,group:p.group,box,skin,action,tick:fake});
       p.button=p.actions[family==='Picnic'&&index?2:0];byId.set(id,p);
       Trips.shortcuts[id]=guest=>play(id,guest)
    }
    ${controller}
    return {byId,play}
 })();
 return {state,P,cam,Trips,stick,fields:[...MeadowParks10.byId.values()],get active(){return Trips.active},
   get status(){return $('sessionData').textContent+' '+$('sessionHint').textContent},
   open(i){const p=this.fields[i];place(p.button.x,p.button.z,-p.a,0,p.button.y);p.button.fn()},
   fire(k,touch=false){
     const row=Trips.active.buttons.find(b=>b[0]===k);
     if(!row)throw Error('无按钮 '+k);
     if(touch){if(!row.element.disabled)row.element.onclick()}else Trips.press(k)
   },
   step(dt){state.time+=dt;if(!Trips.active)return;Trips.tick(dt);Trips.lens(state.time,dt);
      if(!Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov))throw Error('镜头失效')}}
`;
const build=new Function('T','seat','pads','family',fixture);

 return {read,keys,transport,fields,clients:[build(T,0,fields,family),build(T,1,fields,family)]}
};
