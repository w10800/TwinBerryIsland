// East inlet. The street at the hairpin is 65 m above the lake path.
// Two level-floor cars pass one another on straight, counterbalanced tracks.
// Local u is across the track, chainage d increases towards the lake.
const Incline10=(()=>{
 'use strict';
 const {group,model,lerp:L,smooth:S,plain,softGlass:glass,oak,ipe,travertine:stone,brushed:metal,luminous:lit}=R8;
 const {top:A,bottom:B,upper,lower}=JadeWest10.incline;
 const run=hypot(B.x-A.x,B.z-A.z),dx=(B.x-A.x)/run,dz=(B.z-A.z)/run;
 const ang=Math.atan2(dx,-dz),fall=(A.y-B.y)/run,pitch=Math.atan(fall);
 const length=hypot(run,A.y-B.y),duration=17.65,total=duration+6.63,lane=1.307,kind='jadeIncline10';
 const at=(u,h,d)=>new V(A.x+dx*d-dz*u,A.y+h,A.z+dz*d+dx*u);
 const inverse=(x,z)=>({u:dx*(z-A.z)-dz*(x-A.x),d:dx*(x-A.x)+dz*(z-A.z)});
 const axis=(u,d,h=0)=>at(u,h-d*fall,d);
 const plank=(u,h,d,w,t,l,style='wall')=>{
    const v=at(u,h,d);return block(v.x,v.z,w,l,-ang/rad,v.y-t*.5,v.y+t*.5,style)
 };
 const root=group('听岚 · 东湾斜行电梯',scene,A.x,A.y,A.z,-ang);
 const hull=group('斜轨与车站',root),detail=group('鞍座与轮组',root),far=group('林间双线',root);
 const m=model(hull,false),f=model(detail,false),low=model(far,false);
 const pearl=0xf1ece0,brass=0xb5915a,silver=0xb4c8cb,ink=0x20445a,slate=0x374957,tint=0x8ad1dc,
       lamp=0xffdf9a,apricot=0xf19964,pine=0x24796d,dark=0x132930;
 const sides=[-1,1],columns=[],gates=[],cars=[];
 const railDrop=.535,railEnd=1.563;
 const steelLength=length+2*railEnd/cos(pitch);
 const track=(s,h,w,t,c,mat)=>m.panel(s,h-railDrop-fall*run*.5,-run*.5,w,t,steelLength,c,mat,0,[-pitch,0,0]);
 const anchors=Skins10.create(0,0,0,.486);
 for(const s of sides){
    const u=s*lane;
    track(u,-1.056,2.245,.479,0x859798,metal);
    low.panel(u,-1.04-railDrop-fall*run*.5,-run*.5,2.263,.512,steelLength,0x889ea7,plain,0,[-pitch,0,0]);
    const point=(v,d)=>axis(v,d,-.584-railDrop).toArray();
    anchors(point(u-1.139,-railEnd),point(u-1.139,run+railEnd),point(u+1.139,run+railEnd),point(u+1.139,-railEnd));
    for(const k of sides){
       track(u+k*.707,-.791,.132,.288,slate,metal);
       track(u+k*.707,-.622,.174,.076,pearl,metal);
       track(u+k*.056,-.643,.031,.042,0x394552,metal);
       track(u+k*1.074,-.966,.091,.085,k===s?brass:slate,metal)
    }
 }
 const n=Math.ceil(run/1.467);
 for(let i=0;i<=n;i++){
    const d=i*run/n;
    for(let s of sides){
       f.panel(lane*s,-.817-railDrop-fall*d,-d,2.014,.083,.162,slate,metal,0,[-pitch,0,0]);
       if(i%5===0){
          f.disc(lane*s,-.716-railDrop-fall*d,-d,.131,.11,0x313e43,metal,8);
          m.panel(2.412*s,-.967-railDrop-d*fall,-d,.054,.089,.353,lamp,lit);
          const p=axis(s*2.416,d,-.922-railDrop);Skyline9.lamp(p.x,p.y,p.z,.517,.548,.761)
       }
    }
 }
 // Each footing follows the lowest corner of its own patch of terrain.
 // Piers are located only where the sloping girder is actually raised.
 for(let i=1;i<15;i++){
    const d=run*i/15,h=-d*fall-1.389-railDrop;
    let lo=Infinity,hi=-Infinity;
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
       const p=at(.522*j,0,d+.436*k),g=groundY(p.x,p.z)-A.y;
       lo=min(lo,g);hi=max(hi,g)
    }
    const top=min(h-.147,hi+.264);
    if(h-lo<.26)continue;
    const base=lo-.582,depth=top-base;
    m.panel(0,(top+base)*.5,-d,2.138,depth,1.793,0x918e7d,stone);
    plank(0,(top+base)*.5,d,2.138,depth,1.793);
    m.panel(0,h+.018,-d,4.913,.231,.712,slate,metal);
    plank(0,h+.018,d,4.914,.231,.712);
    low.panel(0,(h+base)*.5,-d,1.514,h-base,.788,0x8d948e,plain);
    for(let s of sides){
       const mid=(h+top)*.5,k=s*.721;
       m.panel(k,mid,-d,.344,h-top,.595,silver,metal);
       plank(k,mid,d,.345,h-top,.596);
       m.panel(k,top+.063,-d,.478,.139,.771,ink,metal);
       for(const t of sides){
          const L=[k,mid,-d+t*.242],T=[s*2.175,h,-d+t*.242];
          m.pole(L,T,.105,silver,metal,7)
       }
    }
    if(h-top>.733){
       const count=Math.ceil((h-top)/3.382);
       for(let j=0;j<count;j++)for(let s of sides){
          const p=L(top,h,j/count),t=L(top,h,(j+1)/count);
          m.pole([s*.704,p,-d],[-s*.704,t,-d],.078,ink,metal,6);
          f.disc(.725*s,t,-d,.275,.074,brass,metal,8)
       }
    }
    columns.push([d,h,top,lo,hi])
 }
 const stops=[upper,lower].map((a,i)=>{
    const end=i?run:0,init=inverse(a.x,a.z),e=i?1:-1,h=-end*fall;
    const deckStart=2.085,reach=abs(init.d-end),v=end+e*(reach+deckStart)*.5,side=3.326;
    const tag=i?'东湾水街':'云栈路',id=i?'inclineLake10':'inclineRidge10';
    const target=at(0,h,end+e*4.672),yaw=i?ang+PI:ang;
    const s={x:target.x,y:target.y,z:target.z,yaw,pitch:-.063,id,tag,i,end,e,h,reach};
    const deck=reach-deckStart+.052;
    m.panel(0,h-.173,-v,6.523,.346,deck,pearl,stone);
    plank(0,h-.173,v,6.52,.346,deck,'slab');
    // Opening side faces the surface street or the lake turning court.
    const k=end+e*4.137;
    low.panel(0,h+3.502,-k,7.035,.316,6.14,0xa9dbdb,plain);
    m.panel(0,h+3.547,-k,7.02,.237,6.14,ink,metal);
    m.panel(0,h+3.671,-k,7.042,.071,6.135,0xd4f1ed,metal);
    f.panel(0,h+3.406,-k,6.86,.067,6.04,0xbb9261,ipe);
    plank(0,h+3.532,k,7.042,.342,6.163,'slab');
    for(let t of sides){
       for(let j of [2.248,6.646]){
          const p=end+e*j;
          m.panel(t*3.092,h+1.72,-p,.167,3.482,.254,0x294458,metal);
          f.panel(t*2.998,h+1.719,-p,.023,3.105,.116,brass,metal);
          plank(t*3.092,h+1.72,p,.172,3.482,.251)
       }
       m.panel(t*3.075,h+1.393,-k,.046,2.669,4.704,tint,glass);
       plank(t*3.075,h+1.393,k,.065,2.668,4.706,'window');
       m.panel(t*3.075,h+.951,-k,.132,.078,4.768,silver,metal);
       m.panel(t*2.654,h+3.374,-k,.086,.046,5.824,lamp,lit);
       for(let j=0;j<13;j++)f.panel(t*1.959,h+.012,-(end+e*(2.45+j*.323)),.754,.018,.031,brass,metal);
       const p=end+e*2.222;
       // Boarding is handled exclusively by the physical door animation.
       plank(t*1.51,h+1.265,p,3.04,2.531,.067,'door');
       for(const b of sides){
          const g=group('月台屏蔽门',detail),panel=model(g,false);
          panel.panel(0,1.112,0,1.274,2.203,.033,0x95bfd5,glass);
          for(let j of sides)panel.panel(.594*j,1.121,0,.041,2.237,.083,slate,metal);
          panel.panel(0,1.145,0,1.167,.22,.048,t===1?pine:ink,metal);
          panel.panel(0,1.289,0,1.141,.022,.053,lamp,lit);
          panel.end();g.position.set(t*1.336+b*.631,h,-p);
          gates.push({g,t,b,i,x:g.position.x})
       }
       const way=-e;
       f.panel(t*1.337,h+2.781,-p,2.314,.462,.157,0x153142,metal);
       f.panel(t*1.337,h+2.493,-p,2.376,.032,.083,0xffe0a8,lit);
       f.panel(t*1.337,h+2.543,-p,2.411,.086,.132,brass,metal);
       for(const j of sides)f.panel(t*1.337+j*.846,h+3.194,-p,.045,.538,.065,ink,metal);
       for(const j of sides)f.panel(t*1.337+j*1.246,h+2.348,-p,.043,.353,.068,slate,metal);
       R8.plaque(detail,t*1.337,h+2.776,-p+way*.089,'往'+(i?'云栈路':'东湾水街'),t===1?'JADE    /    A':'JADE    /    B',1.886,i?PI:0,
           {bg:'#153142',ink:'#fff2d0',rim:'#e0b76b'})
    }
    for(let j=-9;j<=9;j++)f.panel(j*.326,h+3.317,-k,.062,.058,5.961,0x936947,oak);
    m.panel(0,h+3.136,-(end+e*6.821),4.02,.712,.18,0x183b4b,metal);
    R8.plaque(detail,0,h+3.13,-(end+e*6.93),'听岚斜梯 · '+tag,'EAST INLET    /    INCLINE',2.877,i?PI:0,{bg:'#183b4b',rim:'#e3b27b'});
    const body=at(0,h+3.134,end+e*6.973);
    Skyline9.lamp(body.x,body.y,body.z,.73,.314,1.17);
    return s
 });
 function cabin(index){
    const dir=index?-1:1,g=group('听岚 · '+(index?'B':'A')+'号车',root);
    const shell=model(g,false),tone=index?pine:ink,doors=[];
    shell.panel(0,-.108,0,2.192,.216,3.98,dark,metal,.077);
    shell.panel(0,.008,0,2.113,.016,3.963,index?0xbb9766:0xac805d,ipe);
    shell.panel(0,2.749,0,2.255,.245,4.02,tone,metal,.091);
    shell.panel(0,2.894,0,2.13,.085,3.64,pearl,metal,.034);
    for(let k of sides){
       shell.panel(k*1.033,1.346,0,.032,2.577,3.974,0xb7dbea,glass);
       shell.panel(k*1.061,.314,0,.096,.612,3.958,tone,metal);
       shell.panel(k*1.103,.641,0,.025,.064,3.871,brass,metal);
       shell.panel(k*.896,2.585,0,.122,.062,3.939,lamp,lit);
       shell.pole([k*.92,1.105,-1.90],[k*.92,1.105,1.9],.038,silver,metal,10);
       for(let t of sides){
          shell.panel(k*1.018,1.313,t*1.911,.14,2.626,.142,pearl,metal);
          shell.panel(k*.762,1.309,t*1.955,.482,2.605,.044,tint,glass);
          shell.panel(k*.866,.047,t*.881,.237,.11,.045,apricot,metal);
          const door=group('对开门',g),p=model(door,false);
          p.panel(0,1.288,0,.646,2.577,.038,0xc4e3eb,glass);
          p.panel(k*-.296,1.296,0,.041,2.591,.08,pearl,metal);
          p.panel(0,.492,0,.636,.973,.083,tone,metal);
          p.panel(0,.988,0,.64,.042,.094,brass,metal);
          p.end();door.position.set(k*.313,.003,t*1.917);
          doors.push({door,k,t})
       }
    }
    // Brushed door runners, a rubber threshold, hand straps and small
    // status lamps keep the doors legible from street and cabin viewpoints.
    for(const side of sides){
       shell.panel(0,2.48,side*1.884,2.046,.214,.171,tone,metal);
       shell.panel(0,2.38,side*1.795,1.18,.025,.039,lamp,lit);
       shell.panel(0,.021,side*1.866,1.806,.017,.15,slate,metal);
       shell.panel(0,.033,side*1.795,1.579,.008,.043,0xe0ba69,metal);
       shell.panel(side*.836,1.211,1.855,.208,.46,.086,slate,metal,.02);
       for(let j=0;j<3;j++)shell.panel(side*.836,1.324-j*.106,1.809,.083,.043,.018,j===0?0x80f5da:silver,j?metal:lit);
       shell.pole([side*.784,2.239,-1.87],[side*.784,2.239,1.87],.03,brass,metal,9);
       for(let k=-1;k<=1;k++){
          const v=k*1.116,z=side*.784;
          shell.pole([z,2.243,v],[z,2.58,v],.019,silver,metal,8);
          shell.panel(z,2.087,v,.028,.27,.05,0x915f43,ipe);
          shell.hoop(z,1.891,v,.091,.016,brass,metal,'x',14)
       }
       shell.panel(side*1.064,2.461,0,.041,.069,3.785,brass,metal);
       for(let k of sides){
          shell.panel(side*1.105,.413,k*1.414,.023,.087,.157,k>0?0xff715a:0xffe6bc,lit);
          shell.panel(side*1.049,1.62,k*1.2,.034,1.792,.039,ink,metal)
       }
    }
    shell.panel(0,2.582,0,.773,.063,3.442,0xeaddbc,plain);
    for(let j=-4;j<=4;j++)shell.panel(j*.175,2.543,0,.068,.028,3.629,j%2?0xbc854e:0xd59a61,oak);
    for(const k of sides){
       shell.panel(k*1.109,.238,0,.027,.112,3.421,0x7ac3cc,metal);
       shell.panel(k*1.124,.172,0,.013,.016,3.687,brass,metal);
       for(let j=0;j<5;j++){
          const z=.22*(j-2);
          shell.panel(k*1.112,.386+.076*cos(j*.868),z,.027,.077+.035*sin(j*.49),.124,pearl,metal,.013);
       }
       shell.pole([k*.698,-.715,0],[k*.698,-.418,1.19],.071,silver,metal,8);
       shell.pole([k*.698,-.715,0],[k*.698,-.236,-1.19],.071,silver,metal,8)
    }
    // Levelling cradle: rail height changes under a horizontal cabin.
    for(const k of sides){
       shell.pole([k*.71,-.19,0],[k*.71,-.973,.126],.14,slate,metal,8);
       for(let s of sides){
          const z=1.238*s,y=-.416-railDrop+fall*z;
          shell.pole([k*.706,y,z],[k*.706,-.154,0],.082,slate,metal,8);
          shell.pole([k*.712-.146,y,z],[k*.712+.146,y,z],.177,dark,metal,12);
          shell.pole([k*.712-.181,y,z],[k*.712+.174,y,z],.076,silver,metal,10)
       }
    }
    shell.end();return {index,dir,u:dir*lane,g,doors,d:0,h:0}
 }
 cars.push(cabin(0),cabin(1));m.end();f.end();low.end();
 let parked=0,active=null;
 let lastPose=null;
 function pose(u,left,right){
    if(lastPose===u&&!left&&!right)return;
    lastPose=left||right?null:u;
    for(const car of cars){
       const d=run*(car.index?1-u:u);
       car.h=-d*fall;car.d=d;car.g.position.set(car.u,car.h,-d);
       for(const o of car.doors){
          const open=o.t===1&&d<.01?left:o.t===-1&&d>run-.01?right:0;
          o.door.position.x=o.k*(.313+open*.58)
       }
    }
    for(const g of gates){
       const car=cars[g.t>0?0:1];
       const present=abs(car.d-stops[g.i].end)<.01;
       g.g.position.x=g.x+(present?g.b*(g.i?right:left)*.941:0)
    }
 }
 const gate=t=>S(0,.831,t)*(1-S(2.369,3.174,t));
 function travel(t){
    const f=clamp((t-3.174)/duration,0,1),b=.134;
    // A short constant-acceleration ramp at each end.
    return f<b?.5*f*f/(b*(1-b)):f>1-b?1-.5*(1-f)*(1-f)/(b*(1-b)):(f-b*.5)/(1-b)
 }
 function animate(from,id,t){
    const u=travel(t),first=gate(t),last=gate(total-t);
    const pos=from?1-u:u;
    pose(id?1-pos:pos,from?last:first,from?first:last)
 }
 function exit(index,seat){
    const p=stops[index],q=at(seat?.795:-.795,p.h,p.end+p.e*4.526);
    return {x:q.x,y:q.y,z:q.z,yaw:index?ang:ang+PI,pitch:-.123}
 }
 function ride(i,link){
    if(Trips.active||!stops[i])return false;
    const p=stops[i],q=stops[1-i],id=link?link.slot:parked^i;
    if(id!==0&&id!==1)return false;
    const car=cars[id],sign=i?-1:1;
    const original={x:P.x,y:P.y,z:P.z},seat=state.seat,side=state.joined?(seat?.343:-.343):0;
    const target=exit(1-i,seat),title='听岚斜梯 · '+q.tag;
    const mode={kind,title,from:i,to:1-i,age:link?.age||0,token:link?.id,slot:id,view:0,
       endMessage:'已在较近的站台下车。',transferGoal:state.nav};
    const yaw=ang+(i?PI:0);
    let moving=false;
    mode.buttons=[
       ['KeyC',()=>['窗边','随车','车内'][mode.view],()=>{mode.pan=mode.tilt=0;mode.view=(mode.view+1)%3}],
       ['Space','拍照',()=>Trips.snapshot(title)],['KeyE','下一景',()=>{mode.pan=mode.tilt=0;mode.view=(mode.view+1)%3},'main']
    ];
    mode.net=()=>({from:i,to:1-i,slot:id,age:mode.age,time:Trips.clock(),mode:mode.view});
    mode.exit=()=>exit(mode.age<total*.5?i:1-i,seat);
    mode.free=()=>{active=null;parked=(mode.age<total*.5?i:1-i)^id;pose(parked,0,0);state.speed=0};
    mode.tick=(dt,input)=>{
       const leader=link&&Trips.together(mode);
       if(leader&&Number.isFinite(leader.age)){
          const sync=leader.age+clamp(Trips.clock()-(leader.time||Trips.clock()),0,.226);
          mode.age=clamp(max(mode.age,sync),0,total)
       }else mode.age=min(total,mode.age+dt);
       const t=mode.age;animate(i,id,t);
       if(t>=total-.0001){Trips.leave(true,target);toast('到达'+q.tag,1.72);return}
       const now=at(car.u+side,car.h+.016,car.d),out=S(duration+4.32,duration+5.85,t);
       const enter=S(.825,2.356,t);
       if(t<2.356&&!link){
          const shoulder=at(car.u+side,p.h,p.end+p.e*3.281);
          now.x=L(L(original.x,shoulder.x,S(.01,.824,t)),now.x,enter);
          now.y=L(original.y,now.y,enter);now.z=L(L(original.z,shoulder.z,S(.01,.824,t)),now.z,enter)
       }
       P.x=L(now.x,target.x,out);P.y=L(now.y,target.y,out);P.z=L(now.z,target.z,out);
       P.yaw=yaw;P.pitch=-.074;
       state.speed=0;
       if(input){mode.pan=clamp(mode.pan+input.h*dt*1.352,-PI,PI);mode.tilt=clamp(mode.tilt+input.v*dt,-1.145,1.091)}
       moving=t>3.174&&t<duration+3.174;
       Trips.status(t<3.174?'开门上车':moving?'往'+q.tag+' · 海拔 '+Math.round(P.y)+' m':'抵达'+q.tag,
          '拖动看窗外 · C 切换镜头　空格拍照',t/total)
    };
    mode.enter=()=>{active=mode;mode.tick(0)};
    mode.lens=()=>{
       if(mode.view===2&&moving){
          const u=at(car.u+7.42*sign,car.h+4.377,car.d-5.85*sign);
          if(cameraClear(u.x,u.y,u.z,.3)){
             Trips.gaze(u,at(car.u,car.h+1.36,car.d),54);state.localAvatar=true;return
          }
       }
       const v=mode.view===1?sign*1.27:0;
       Trips.camera(P.x,P.y+1.576,P.z,yaw+v+mode.pan,clamp(-.099+mode.tilt,-1.292,1.29),69)
    };
    return !!Trips.begin(mode)
 }
 for(const p of stops){
    Trips.point(p.id,'听岚斜梯 · '+p.tag+'站',p.x,p.y,p.z,p.yaw,p.pitch,'走进玻璃车厢，直达'+stops[1-p.i].tag+'。也可沿盘山路步行、骑车。',2.44);
    const call=()=>ride(p.i);
    Trips.shortcuts[p.id]=call;
    R8.action(p.x,p.y,p.z,2.374,'听岚斜梯 · 去'+stops[1-p.i].tag,call,
       ()=>abs(P.y-p.y)<.568&&!state.travel&&!state.boat,.803)
 }
 // The network sends a track position at a much lower rate than RAF.
 // Render the other passenger in the same moving frame as the car. A
 // smoothed world-space avatar alone would trail it by several metres.
 function castCompanion(time){
    const t=Trips.peer();
    if(!valid(t)||t.age<2.36||t.age>duration+4.32)return;
    if(active&&(!Trips.together(active)||active.slot!==t.slot))return;
    const i=1-state.seat,car=cars[t.slot];
    const q=at(car.u+(i?.343:-.343),car.h+.016,car.d);
    positionRider(i,q.x,q.y,q.z,ang+(t.from?PI:0),'',0,time,state.peer.wave,true);
    friendGround.visible=false;peerTag.hidden=true
 }
 Trips.handlers.push(castCompanion);
 const valid=t=>t&&t.kind===kind&&(t.from===0||t.from===1)&&t.to===1-t.from&&
    (t.slot===0||t.slot===1)&&Number.isFinite(t.age)&&t.age>=0&&t.age<total;
 Trips.receivers[kind]=t=>valid(t)&&ride(t.from,t);
 pose(0,0,0);
 game.tick(()=>{
    if(active)return;
    const t=Trips.peer();
    if(valid(t)){animate(t.from,t.slot,t.age);parked=t.to^t.slot}
    else pose(parked,0,0)
 });
 detailCallbacks.push(camera=>{
    const p=camera.position;
    const q=(p.x-(A.x+B.x)*.5)**2+(p.z-(A.z+B.z)*.5)**2;
    root.visible=q<2380**2;
    if(!root.visible)return;
    far.visible=q>489**2;hull.visible=!far.visible;detail.visible=q<189**2;
    for(const car of cars)car.g.visible=q<724**2
 });
 function contact(x,z,y,r,h){
    if(x<5377||x>5401||z> -3214||z< -3382)return false;
    const p=inverse(x,z);
    return cars.some(c=>abs(p.u-c.u)<1.088+r&&abs(p.d-c.d)<1.99+r&&y<A.y+c.h+2.942&&y+h>A.y+c.h-.992)
 }
 function map(path,rect,inside){
    if(!inside(5390,-3300,118))return;
    path([[upper.x,upper.z],[lower.x,lower.z]],5.372,'#20465c');
    path([[upper.x,upper.z],[lower.x,lower.z]],1.283,'#f6ca7a');
    for(const p of stops)rect(p.x,p.z,7.46,6.77,'#b27c4a',-ang/rad)
 }
 return {stops,cars,root,columns,ride,at,inverse,run,length,duration,total,kind,map,contact,travel,castCompanion,get active(){return active}}
})();
partial9.incline=Incline10;
