'use strict';
// Headless, deterministic checks. No canvas, network, account or storage.
// Use the real interaction functions and both door constructors. Compare
// with independent Three.js rays and the matrices supplied to the GPU.
const fs=require('node:fs'),path=require('node:path');
const src=path.resolve(__dirname,'..');
const THREE=require(path.join(src,'three.min.js'));
const read=f=>fs.readFileSync(path.join(src,f+'.js'),'utf8');
function section(f,from,to,after=0){
 const s=read(f),a=s.indexOf(from,after),b=s.indexOf(to,a);
 if(a<0||b<0)throw Error('Missing test boundary '+[f,from,to]);
 return s.slice(a,b)
}
const results={},errors=[];
function check(ok,key,...extra){
 results[key]=(results[key]||0)+1;
 if(!ok&&errors.length<24)errors.push([key,...extra])
}
const scene=section('scene','const T=THREE','const canv=');
const engine=section('engine','const walls=','const Skins10=');
const doorMath=section('doors10',' function motion(r',' const idle=');
const threshold=section('estates9',' function thresholds(',' function make(parent,plot');
const gameAction=section('engine',' action:(x,y,z,range,',' ride:(seconds');
const action=section('ridgekit',' function action(x,y,z,r,',' function floor(');
const npc=section('life','function npc(',"npc('guide',");
const lots=section('parcels','   const label=()=>{const r=current(id);','\n }\n setFrame();');
const guest=section('guests9',' function canTalk(s)',' function chat(s)');
const crowd=section('crowd10',' function canChat(s)',' const wards=');
const focus=section('crowd10','   for(let s of active){\n     if(s.d<=2.17','   for(let o of background)');
const interact=section('play','function interact()','function keyDown(');
const discover=section('play','function discover()','const compassNames');
const code=[scene,engine,'const stride=.164;',doorMath,threshold,
'const game={subsea:()=>false,',gameAction,'};',action,npc,guest,interact,discover,
'function registerLot(id,x,y0,z,f){const base={x,z:z+14.674*f},l={x:x-11.12*f,z:z+12.358*f};',
'const name="商铺",current=()=>null,buildings=Land9.buildings;',lots,'}',
'function visitors(){',crowd,'return active=>{focus=null;',focus,';return talk}}'].join('\n');
const verify=function(){
 const document={getElementById:id=>hud[id]};
 const hud={action:{lastElementChild:{textContent:''}},ride:{}},offer=()=>state.nearest;
 const scene=new T.Group(),cam={fov:63,aspect:1.63},root=new T.Group();
 const Land9={y0:1.68,buildings:new Map()},R8={action},noop=()=>{};
 const solidAtFoot=()=>moving,Trips={active:false,pick:()=>talked++},Life9={parcel:()=>registered++};
 const marker=()=>({}),makeActor=()=>({eyeHeight:1.58,root:new T.Group()}),surfaceAt=()=>0;
 const speak=()=>talked++,bySpot=noop,stories={},outfits=[[0,0,0,1]];
 const square=a=>a*a,metric=(x,z,u,v)=>(x-u)**2+(z-v)**2;
 const introDone=noop,toast=noop,dialogueNPC=null;
 const Boroughs10={forPlayer:()=>street},Shopfront10={point:()=>item};
 const Connections10={action:()=>line,update:noop};
 let moving=null,street=null,item=null,line=null,registered=0,talked=0;
 const sides=[-1,1],oak=new T.MeshBasicMaterial(),softGlass=oak.clone(),brushed=oak.clone(),plain=oak.clone();
 const yaw=0,foot=0,origin=(z=0)=>Object.assign(P,{x:0,y:foot,z,yaw,pitch:-.05});
 const clear=Interaction10.clear;
 // Independent line-vs-solid across a grid of differently rotated panes.
 // Force many endpoints into adjacent cells, including negative indices.
 for(let i=0;i<3600;i++){
    const x=5*Math.floor(rng(-970,970))+rng(-.4,.4),z=5*Math.floor(rng(-970,970))+rng(-.4,.4);
    const y=rng(-3,124),angle=rng(-180,180),w=rng(.26,7.0),d=rng(.00051,.0063);
    const dispose=liveBlock(x,z,w,d,angle,y,y+2.32,'glass');
    const at=new V(x,y,z),up=new V(0,1,0);
    const world=(u,h,v)=>new V(u,h,v).applyAxisAngle(up,angle*rad).add(at);
    const start=world(rng(-3,3),rng(-.66,2.76),rng(-2.3,-.02));
    const end=world(rng(-3,3),rng(-.8,3),rng(.035,2.62));
    const local=p=>p.clone().sub(at).applyAxisAngle(up,-angle*rad);
    const a=local(start),b=local(end);
    const ray=new T.Ray(a,b.clone().sub(a).normalize()),box=new T.Box3(new V(-w/2,0,-d/2),new V(w/2,2.32,d/2));
    const intersection=ray.intersectBox(box,new V());
    const blocked=intersection&&intersection.distanceTo(a)<=b.distanceTo(a);
    const points=[...start.toArray(),...end.toArray()];
    check(clear(...points)===!blocked,blocked?'paneHits':'paneMisses',i,angle,points);
    check(clear(...end.toArray(),...start.toArray(),true)===!blocked,'paneReverse',i);
    dispose();check(clear(...points),'paneRemoved',i)
 }
 check(!walls.size&&!bounds.length,'emptyGrid');
 // Convex floor opening. Sight must stay inside for the WHOLE clipped
 // segment. Test both a centred line and one leaving through a side.
 const holeDrop=liveBlock(0,0,8,8,0,1.1,1.4,'slab');
 bounds[0].apertures=[{x:0,z:0,rx:.8,rz:.8,edges:[{x:.8,z:0,nx:-1,nz:0},{x:-.8,z:0,nx:1,nz:0},
   {x:0,z:.8,nx:0,nz:-1},{x:0,z:-.8,nx:0,nz:1}]}];
 check(clear(-2,.1,0,2,2.4,0),'apertureCentre');
 check(!clear(-1,.1,0,2.46,2.4,0),'apertureLip');holeDrop();
 for(const hand of [-1,1]){
    const drop=liveBlock(0,0,6,4,0,0,2.04,'outer');
    const r=bounds[0];r.rim10={hand,l:-2.3,r:1.8,dl:2,dr:1.16,d:4};
    for(let j=0;j<244;j++){
       const x=rng(-3.8,3.8),z=rng(-2.21,2.21);
       check(clear(x,.6,z,x,1.8,z)===!hit(r,x,z),'rimInOut',hand,x,z)
    }
    check(!clear(-4,1,0,4,1,0),'rimThrough',hand);
    check(clear(2.99*hand,1,-1,3.09*hand,1,1),'rimPast',hand);drop()
 }
 // Use actual public panel geometry, including rails and moving grips.
 for(const angle of [0,.33*PI,PI/2,-.823*PI])for(const n of [1,2,3]){
    const half=n*1.892,r={x:-168.06,y:8.41,z:687.926,c:cos(angle),s:sin(angle),
       n,pitch:half/n,half,track:-.296,h:3.25,open:0};
    partial9.doors10={all:[r],motion,depth,byId:new Map()};
    for(let j=0;j<=20;j++){
       r.open=j/20;
       for(let k=-23;k<=23;k++){
          const u=half*k/23+.0047;
          const a=coord(r,u,r.track+1,1.51),b=coord(r,u,r.track-1,1.51);
          let blocked=false;
          for(let p=0;p<n;p++)if(touches(r,coord(r,u,depth(r,p),1.51),0,.03))blocked=true;
          check(clear(a.x,a.y,a.z,b.x,b.y,b.z)===!blocked,'publicPanel',angle,n,j,k)
       }
    }
 }
 partial9.doors10=null;
 // Compare the moving rendered instanced panel matrices of a real plot
 // with visibility at intervals throughout both opening and closing.
 partial9.plots=Land9;
 for(let f of sides)for(const wide of [false,true])for(const nx of [0,1,-1]){
   const nz=nx?0:1,slot={x:-112,z:167,f};
   const w=wide?1.801:.843;
   const g={x:-3.7,z:2.16,y:3.82,nx,nz,w,h:2.74,wide,wood:false,inside:true};
   const group=new T.Group(),gates=thresholds(group,[g],softGlass);
   const q={x:g.x+nx*2.12,y:g.y,z:g.z+nz*2.12};
   Land9.buildings.set('B01',{slot,unit:{gates}});
   const height=g.y+1.543;let middle=false;
   const mx=new T.Matrix4();
   for(let j=0;j<=42;j++){
      if(j)gates.tick(.043,j<14?q:null);
      if(g.open>.01&&g.open<.99)middle=true;
      const panes=[];
      for(const mesh of group.children)for(let i=0;i<mesh.count;i++){
         mesh.getMatrixAt(i,mx);
         const e=mx.elements;
         if(abs(height-e[13])>e[5]*.5)continue;
         panes.push([nz*(e[12]-g.x)-nx*(e[14]-g.z),hypot(e[0],e[2])*.5])
      }
      for(let k=-20;k<=20;k++){
         const u=w*k/20+.000739;
         const blocked=panes.some(([c,r])=>abs(u-c)<r);
         const x=slot.x+f*(g.x+u*nz),z=slot.z+f*(g.z-u*nx),y=height+Land9.y0;
         check(clear(x+nx,y,z+nz,x-nx,y,z-nz)===!blocked,'plotPanel',f,wide,nx,j,k,g.open)
      }
   }
   check(middle&&g.open===0,'gateCycle',g.open);
   group.children.forEach(m=>m.geometry.dispose());
   Land9.buildings.clear()
 }
 partial9.plots=null;
 // Live guide, guest, crowd and parcel registrations, plus real E dispatch.
 origin();npc('guide','小满 · 向导',0,-1.7,0,.3,[]);
 const a=people[0].act;
 discover();check(offer()===a&&!hud.action.hidden,'guideFront');
 P.yaw=PI;interact();check(!offer()&&!talked&&hud.action.hidden,'turnedDuringPrompt');
 discover();check(!offer(),'guideBack');
 P.yaw=0;
 for(let k=-176;k<=176;k+=4){
   P.yaw=k*rad;discover();
   if(abs(k)>=56)check(!offer(),'farSide',k);
   if(abs(k)<=32)check(offer()===a,'frontCone',k)
 }
 origin();discover();interact();check(talked===1,'talk');
 for(const p of [-1.23,1.24]){P.pitch=p;discover();check(!offer(),'pitch',p)}
 origin();P.yaw=.546;cam.aspect=.552;discover();check(!offer(),'portrait');
 cam.aspect=1.56;cam.fov=21;discover();check(!offer(),'zoom');
 cam.fov=63;origin();discover();check(offer()===a,'afterZoom');
 const blockAt=(h,kind='glass')=>liveBlock(0,-.946,1.19,.00093,42,0,h,kind);
 let remove=blockAt(2.4);interact();check(!offer()&&hud.action.hidden&&talked===1,'glassAtPress');
 discover();check(!offer(),'guideThroughGlass');remove();
 remove=blockAt(.96,'counter');discover();check(offer()===a,'guideOverCounter');remove();
 moving='bus';discover();check(!offer(),'bus');moving=null;
 people[0].model.root.visible=false;discover();check(!offer(),'hiddenGuide');
 people[0].model.root.visible=true;discover();P.x=4.02;interact();check(!offer()&&talked===1,'walkedAtPress');
 acts.length=0;origin();
 const actor=makeActor();actor.scale=.94;actor.root.position.set(0,0,-1.43);
 const guest={x:0,y:0,z:-1.43,lane:{sit:true},actor};
 const g=R8.action(0,0,guest.z,2.17,'与旅客交谈',()=>talked++,()=>canTalk(guest),-2.354);
 discover();check(offer()===g,'seated');
 actor.root.visible=false;interact();check(!offer()&&talked===1,'guestRecycled');
 actor.root.visible=true;P.yaw=PI;discover();check(!offer(),'guestBack');
 origin();remove=blockAt(2.2);discover();check(!offer(),'guestBehindPane');remove();
 discover();interact();check(talked===2,'guestForward');
 acts.length=0;
 const refresh=visitors(),sample=(z,kind='步行')=>({x:0,y:0,z,yaw:0,chair:0,d:abs(z),
   l:{kind,lookType:0,scale:1,name:'小叶',client:{}}});
 const rear=sample(.84),front=sample(-1.6);
 const crowdAction=refresh([rear,front]);discover();check(offer()===crowdAction&&offer().z<0,'skipNearerBehind');
 P.yaw=PI;interact();check(!offer()&&talked===2,'crowdTurned');
 origin();refresh([front]);discover();interact();check(talked===3,'crowdForward');
 remove=blockAt(1.92);refresh([front]);discover();check(!offer(),'crowdThroughGlass');remove();
 refresh([sample(-1.4,'观众')]);discover();check(!offer(),'audience');
 front.l.client.inRoad=true;refresh([front]);discover();check(!offer(),'crowdInRoad');
 front.l.client.inRoad=false;refresh([front]);
 const till=R8.action(.08,0,-1.7,2.11,'柜台',()=>{},undefined,.1);
 discover();check(offer()===till,'tillFirst');
 item={x:0,y:0,z:-1,range:3.5,fn:noop,label:'商品'};discover();check(offer()===item,'itemFirst');
 line={fn:noop,label:'站台'};state.nav='@line10';discover();check(offer()===line,'lineFirst');
 state.nav='';item=line=null;acts.length=0;
 // Facing is required only at a street portal. Do not turn the lift,
 // checkout and escalator controls into a precise targeting exercise.
 const r={x:0,y:0,z:0,c:1,s:0,half:2.21,pitch:2.21,n:1,h:3.5,track:-.294,open:0};
 partial9.doors10={all:[r],motion,depth,byId:new Map([['street64',r]])};
 partial9.boroughs={lotAt:()=>({index:64})};
 street={x:0,y:0,z:.531,range:2.395,weight:.487,label:'目录',fn:noop};
 origin(1.62);discover();check(offer()===street,'streetPortal');
 P.yaw=PI;discover();check(!offer(),'streetPortalBack');
 origin(-1.43);P.yaw=PI;discover();check(!offer(),'streetPortalClosedInside');
 r.open=1;discover();check(offer()===street,'streetPortalOpenInside');
 street={x:0,y:0,z:-2.07,range:2.395,weight:.487,label:'电梯',fn:noop};
 discover();check(offer()===street,'liftFacingOut');
 remove=liveBlock(0,-1.6,2,.001,0,0,2.4,'glass');discover();check(!offer(),'liftThroughGlass');remove();
 remove=liveBlock(0,-1.6,2,.001,0,0,2.4,'furnishing');discover();check(offer()===street,'counterFurniture');remove();
 street=partial9.doors10=partial9.boroughs=null;
 for(const f of sides){
    const x=270,y=1.68,z=-320-30*f,id=f===1?'B01':'B05';
    registerLot(id,x,y,z,f);
    const spot=(u,v,reverse=false)=>{
      Object.assign(P,{x:x+u*f,y,z:z+v*f,pitch:-.05,yaw:(f<0?PI:0)+(reverse?PI:0)});discover()
    };
    for(const dx of [-1.32,0,1.32]){
       spot(dx,14.674);check(!!offer(),'lotArrivals',id,dx);
       spot(dx,14.674,true);check(!offer(),'lotFacingAway',id,dx)
    }
    const before=registered;spot(0,14.674);P.x+=8.1;interact();
    check(!offer()&&registered===before,'lotStalePress');
    spot(-11.12,14.09);check(!!offer(),'lotSign');
    spot(-11.12,14.09,true);check(!offer(),'lotSignBack');
    spot(0,0);check(!!offer(),'lotSurvey');
    for(let k=0;k<360;k+=4){
       const u=8.62*sin(k*rad),v=8.62*cos(k*rad);
       spot(u,v);P.yaw=Math.atan2(x-P.x,P.z-z);discover();check(!offer(),'awayFromLot',id,u,v)
    }
    spot(0,14.674);interact();check(registered===(f===1?2:1),'lotManage',id);
    acts.length=0
 }
 check(!bounds.length&&!walls.size&&!acts.length,'cleanup')
};
new Function('THREE','check',code+'\n'+verify.toString().slice(verify.toString().indexOf('{')+1,-1))(THREE,check);
const count=Object.values(results).reduce((a,b)=>a+b,0);
console.log(JSON.stringify({count,errors,results},null,2));
if(errors.length)process.exitCode=1;
