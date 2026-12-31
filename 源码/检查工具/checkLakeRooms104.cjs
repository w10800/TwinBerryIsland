// Local-only fixture. Use the island's actual floor sampler, obstacle checks,
// gallery, furniture, movement and lift; no account, canvas window or network.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const src=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const read=k=>fs.readFileSync(path.join(src,k+'.js'),'utf8');
const lake=fs.readFileSync(path.resolve(__dirname,'../lake10.js'),'utf8');
const part=(t,a,b)=>{const x=t.indexOf(a),y=t.indexOf(b,x);assert(x>=0&&y>x);return t.slice(x,y)};
const T=require(path.join(src,'three.min.js'));
function setup(browser=false){
 const boot=`
 const V=T.Vector3,{abs,cos,sin,min,max,hypot,sqrt,floor,tan,PI,pow}=Math,TAU=PI*2,rad=PI/180,clamp=(v,a,b)=>min(b,max(a,v));
 const Province={bounds:()=>true},groundY=()=>-1.16,Cladding={top:()=>-100,headroom:()=>1000,body:()=>false};
 const Ridge={height:()=>-100,within:()=>false,mask:()=>-100},architecture={ramps:[]},partial9={};
 let forcedView=null,fxPreference='ultra',miniTime=0,liteDevice=false;
 const scene=new T.Scene(),nightMix={value:0},optics={reset(){}},clearKeys=()=>{},Trips={active:null,status(){},shortcuts:{},point(){},
  begin(s){this.active=s;s.t=0;s.pan=s.tilt=0;s.enter?.()},
  leave(unused,p){this.active.free?.();this.active=null;place(p.x,p.z,p.yaw,p.pitch,p.y)},
  pick(title,note,items){this.menu=items}
 };
 const shortAngle=t=>Math.atan2(sin(t),cos(t)),detailCallbacks=[],Skyline9={lamp(){}};
 const cam=new T.PerspectiveCamera(60,16/9,.085,5000),glassLens={ordinary:()=>59};
 const boxG=new T.BoxGeometry(),stoneG=new T.IcosahedronGeometry(1,0),Y=new V(0,1,0),boulders={paint:{crag:null}};
 let followDistance=0,lastWarp=0;
 const $=()=>({classList:{add(){}},addEventListener(){},removeEventListener(){}}),localStorage={getItem(){}};
 const lut=islandTextures.stone;
 `;
 const art=browser?read('art103').replace('/*edition103*/[]',JSON.stringify(JSON.parse(fs.readFileSync(path.join(src,'art/collection.json'))).map((r,i)=>[...r,i<=24?fs.readFileSync(path.join(src,'art',r[0]+'.webp')).toString('base64'):'']))):'const Art103={print(){}}';
 return [boot,part(read('engine'),'const walls=new Map','recorded.floors.forEach'),part(read('physics'),'const pace=','function axes('),part(read('travel'),'function safeSite(','function travelMode('),read('ridgekit'),art,lake,read('twinAssets104'),read('twinFurniture104'),read('lift10'),`return {Lake10,P,state,place,acts,scene,cam,bounds,ticks,detailCallbacks,nightMix,game,Trips,Lift10,Interaction10,safeSite,solidAtFoot,surfaceAt,traverseGround,foot:()=>riseAndFall(1/120),walkSupport10}`].join('\n;\n')
}
function load(){
 const fake=()=>({getContext:()=>new Proxy({createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}},getImageData(){return {data:new Uint8Array(0)}}},{get:(o,k)=>o[k]||(()=>{})})});
 return Function('T','document','window','islandTextures','ren',setup())(T,{createElement:fake},{addEventListener(){},removeEventListener(){}},{},{capabilities:{getMaxAnisotropy:()=>2}})
}
module.exports={load,setup,read};
if(require.main===module){
 const t=performance.now(),api=load();
 console.log('ms',Math.round(performance.now()-t),api.Lake10.studios.stats());
 const {Lake10,P,state,place,acts,scene,cam,bounds,ticks,detailCallbacks,nightMix,game,Trips,Lift10,Interaction10,safeSite,solidAtFoot,surfaceAt,traverseGround,foot,walkSupport10}=api;
 const {abs,hypot,min,max}=Math,L=Lake10.studios,issues=[],counts={steps:0,lifts:0,gateways:0,rooms:0,activities:0};
 function fail(...args){if(issues.length<36)console.log('FAIL',...args);issues.push(args)}
 const refresh=(x,y,z,q=2)=>{cam.position.set(x,y,z);for(const f of detailCallbacks)f(cam,q,false)};
 refresh(840,31.5,-888);
 const discover=()=>{
   let nearest=null,best=Infinity;
   for(let a of acts){
    const cost=hypot(P.x-a.x,P.y-a.y,P.z-a.z)-(a.weight||0);
    if(cost<best&&Interaction10.valid(a)){nearest=a;best=cost}
   }
   return nearest
 };
 const X=842,Z=-840;
 assert.equal(L.destinations().length,12);
 for(const d of L.destinations()){
    assert(L.visit(d.id));
    assert(Math.hypot(P.x-d.x,P.y-d.y,P.z-d.z)<.006);
 }
 function geometry(m){
    const g=m.stage.geometry,p=g.attributes.position,n=g.attributes.normal,index=g.index.array;
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
    for(let i=0;i<p.count;i++){
      assert(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
      const len=a.fromBufferAttribute(n,i).length();
      assert(len>.97&&len<1.03);
    }
    for(let i=0;i<index.length;i+=3){
      a.fromBufferAttribute(p,index[i]);b.fromBufferAttribute(p,index[i+1]);c.fromBufferAttribute(p,index[i+2]);
      assert(b.sub(a).cross(c.sub(a)).length()>1e-10);
    }
 }
 for(const m of L.motors)geometry(m);
 function move(x,z,label){
   const a={...P},dx=x+X-P.x,dz=z+Z-P.z,n=Math.ceil(hypot(dx,dz)/.076);
   for(let i=1;i<=n;i++){
    const u=a.x+i*dx/n,v=a.z+i*dz/n;foot();
    if(!traverseGround(u,v)||abs(P.y-a.y)>.023){const r=solidAtFoot(u,v,a.y);fail(label,'blocked',u-X,v-Z,r&&[r.kind,r.x-X,r.z-Z]);return false}
    counts.steps++
   }
   return true
 }
 function route(q){
   const y=q.y,step=.15,w=191,h=151,at=(x,z)=>Math.round(x/step)+95+w*(Math.round(z/step)+75);
   const xx=i=>((i%w)-95)*step,zz=i=>(Math.floor(i/w)-75)*step;
   const map=new Int32Array(w*h).fill(-2),queue=[at(1.72,0)];map[queue[0]]=-1;
   // Apply each real oriented solid once in the sampled coordinate frame.
   for(const o of bounds){
    if(o.bottom>=y+1.819||o.top<=y+.012)continue;
    const x=o.x-X,z=o.z-Z,r=.291,dx=abs(o.c*o.w)+abs(o.s*o.d)+r,dz=abs(o.c*o.d)+abs(o.s*o.w)+r;
    for(let i=max(0,Math.floor((x-dx)/step)+95);i<=min(w-1,Math.ceil((x+dx)/step)+95);i++){
     const u=(i-95)*step-x;
     for(let j=max(0,Math.floor((z-dz)/step)+75);j<=min(h-1,Math.ceil((z+dz)/step)+75);j++){
      const v=(j-75)*step-z;
      if(max(0,abs(u*o.c-v*o.s)-o.w)**2+max(0,abs(u*o.s+v*o.c)-o.d)**2<=r*r)map[i+j*w]=-3
     }
    }
   }
   for(let i=0;i<queue.length;i++){
    const p=queue[i];for(let a of [p+1,p-1,p+w,p-w])if(map[a]===-2&&abs(a%w-p%w)<=1){map[a]=p;queue.push(a)}
   }
   for(const target of [...q.rooms,...q.activities]){
    const x=target.x-X,z=target.z-Z,t=at(x,z);let id=-1,d=.188;
    for(let a of [t,t+1,t-1,t+w,t-w,t+w+1,t+w-1,t-w+1,t-w-1])if(map[a]>=-1&&hypot(xx(a)-x,zz(a)-z)<d){id=a;d=hypot(xx(a)-x,zz(a)-z)}
    const label=q.floor+'F '+(target.name||target.title);
    if(id<0||solidAtFoot(x+X,z+Z,y)){const r=solidAtFoot(x+X,z+Z,y);fail(label,'unreachable',x,z,r&&[r.kind,r.x-X,r.z-Z]);continue}
    let path=[[x,z]];
    for(let i=id,last=-1;i!==-1;i=map[i]){
     if(i===id||map[i]===-1||last-i!==i-map[i])path.push([xx(i),zz(i)]);last=i
    }
    place(X+1.72,Z,0,0,y);
    const pass=path.reverse().every(v=>move(...v,label));if(!pass)continue;
    if(target.title){
      const a=discover();if(a?.label!==target.title)fail(label,'wrong focus',a?.label);
      counts.activities++
    }else counts.rooms++;
    path.reverse().every(v=>move(...v,label))
   }
   for(const gate of q.doors){
    counts.gateways++;place(X+gate.x-.411,Z+gate.z,0,0,y);
    move(gate.x+.411,gate.z,'gate '+q.floor+' '+[gate.x,gate.z]);move(gate.x-.411,gate.z,'return '+q.floor)
   }
 }
 for(const q of L.levels){
   const y=q.y;
   if(!L.visit(q.floor)||abs(P.y-y)>.002)fail(q.floor,'visit');
   if(!safeSite(X+1.72,Z,y,false,0,null))fail(q.floor,'lift site');
   route(q);refresh(X+1.72,y+1.63,Z);
   place(X+1.72,Z,0,0,y);const a=discover();
   if(!String(a?.label).startsWith('电梯'))fail(q.floor,'lift focus',a?.label);
   else{
    a.fn();const n=q.floor===12?1:q.floor+1;Trips.menu.find(v=>v[0].startsWith(n+'F'))[2]();
    const s=Lift10.state;
    if(!s)fail('no lift',q.floor);
    else{
      for(const t of [s.approach,s.open,s.enterTime,s.cruise,s.land,s.unseal,s.release,s.walkOut,s.seconds]){s.t=t;s.tick(1/60,{h:0,v:0})}
      if(!s.finished||Math.abs(P.y-L.levels[n-1].y)>.002)fail('wrong lift exit',q.floor);else counts.lifts++
    }
   }
   place(X+1.72,Z,0,0,y);
   const x=q.floor===1?-3.8:q.floor===12?-3.36:-3.26;
   move(x,0,'east-west '+q.floor);
   const label=discover()?.label;
   if(!String(label).includes(q.floor===1?'纪念品':q.floor===12?'点单':'赏画'))fail('legacy action',q.floor,label);
   move(0,0,'center '+q.floor);move(0,q.floor===1?-13:-8.35,'north '+q.floor);move(0,q.floor===1?13:8.39,'south '+q.floor)
 }
 for(const m of L.motors){
   const q=L.levels[m.k],a=q.activities.find(a=>a.title.includes(namesOf(m.k)+' · '));
   function namesOf(i){return L.levels[i].name}
   if(!a){fail('no trigger',m.k);continue}
   place(a.x,a.z,0,0,a.y);const btn=discover();
   if(btn?.label!==a.title){fail('trigger',a.title,btn?.label);continue}
   btn.fn();for(let i=0;i<120;i++)for(const f of ticks)f(i*.05,.05);
   if(m.value!==1)fail('motion',m.k);geometry(m)
 }
 for(const tier of [0,2]){
   refresh(842,31.5,-888,tier);scene.updateMatrixWorld(true);
   let tris=0,draw=0;Lake10.root.traverseVisible(o=>{if(!o.geometry)return;draw++;tris+=(o.geometry.index||o.geometry.attributes.position).count/3*(o.isInstancedMesh?o.count:1)});
   const textures=new Set();Lake10.root.traverseVisible(o=>{const label=o.material?.map?.name||'';if(label.startsWith('湖岸十景 · '))textures.add(label)});
   assert.equal(textures.size,10);assert.equal(L.motors.filter(m=>m.stage.visible).length,10);
   console.log({tier,draw,tris,printsVisible:textures.size,...L.stats()})
 }
 console.log(counts,'prints',L.prints,'issues',issues.length);
 assert.equal(issues.length,0);assert.equal(L.prints.length,10)
}
