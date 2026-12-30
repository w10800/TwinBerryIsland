// Automatic public entrances. Install after crowd10, before optics.
// All sizes are metres. The local +Z axis points to the arriving visitor.
// Keyed rooms, home plots, working tram doors and lifts retain their own locks.
const Doors10=(()=>{
 'use strict';
 const {abs,sin,cos,PI,sqrt,max,min,floor,ceil}=Math;
 const group=R8.group('街巷 · 感应门与门牌',scene);
 const all=[],byId=new Map(),cells=new Map(),sides=[-1,1],clock=()=>state.time;
 const cell=x=>floor(x/48),key=(i,j)=>i*16384+j;
 const saturate=t=>max(0,min(1,t)),ease=t=>(t=saturate(t))*t*(3-2*t);
 const tones=[0xf2e6d2,0xc3d2d0,0xdbe4eb,0xc7d3df,0xd3c3ad,0xb1c5ce,0xe3c5aa,0xdfdbcb];
 const finishes=[0xd6e1e9,0xeee0c8,0xcbd6da,0xd1c4ba,0xe8e6df,0xc9d5df,0xb5c2cb,0xe2d6c5];
 let numbers=0;
 function add(id,kind,x,y,z,a,w,h,options={}){
    if(byId.has(id))throw Error('已有门号 '+id);
    const c=cos(a),s=sin(a),n=options.n||ceil(w/4.99),half=w*.5;
    const r={id,kind,x,y,z,c,s,a,w,h,n,half,pitch:half/n,track:options.track??-.296,
      name:options.name||'',no:options.no||0,hand:options.hand||1,
      tint:new T.Color(options.tint||finishes[all.length%8]),sign:options.sign||0,
      last:-1000,until:-1000,slide:0,open:0};
    numbers=max(numbers,r.no);
    all.push(r);byId.set(id,r);
    const k=key(cell(x),cell(z));
    let list=cells.get(k);if(!list)cells.set(k,list=[]);list.push(r);
    return r
 }
 // Location and letter orientation are deliberately independent. A mirrored
 // floorplan changes the placement of the street number, never glyph order.
 for(const q of Boroughs10.areas)for(const b of q.buildings){
   const sea=!!q.marine,pt=b.at(0,sea?8.283:b.d,b.F);
   add('street'+b.index,sea?'reef':'street',pt.x,pt.y,pt.z,b.a,sea?4.16:4.42,sea?3.456:3.526,{
     no:b.no,hand:b.hand,name:b.name,track:sea?-.415:-.294,
     tint:sea?finishes[b.kind]:tones[(b.kind+b.style*3+b.form)%8]
   })
 }
 // Each opening was measured between the existing inner jamb faces. The
 // second rail of a wide door stacks behind the first, keeping its full span.
 if(typeof Mall10!=='undefined'){
   add('mallSouth','mall',75,1.9,-291.06,0,10.91,4.66,{tint:0xe3d6c4,name:'潮汐商场 · 南门'});
   add('mallWest','mall',36.06,1.9,-331.25,-PI/2,5.226,4.18,{track:-.359,tint:0xd8c9b5,name:'潮汐商场 · 西门'})
 }
 if(typeof Gateway10!=='undefined'){
   add('crescent','hotel',-45.234,2,-62.121,0,13.53,4.815,{track:-.421,tint:0xe2ddd4,name:'湾心酒店'});
   add('crescentNorth','hotel',-46,2,-91.258,PI,6.344,5.894,{tint:0xd0d9db,name:'湾心酒店 · 北门'})
 }
 if(typeof Resort9!=='undefined'){
   for(const b of Resort9.buildings){
     const sea=b.key==='tide',mount=b.key==='palm',west=b.key==='cedar';
     const front=sea?16.091:mount?14.813:west?12.139:12.621;
     for(const side of sea||mount?[-1,0,1]:[0]){
       const u=(sea?18.351:18.347)*side;
       const w=side?(sea?3.468:3.568):sea?6.234:mount?6.151:west?4.481:5.733;
       add('foyer-'+b.key+'-'+side,'hotel',b.x+u,1.9,b.z+front,0,w,3.168,{
         name:b.title,tint:b.hotel==='palm'?0xd6bfaa:0xd7dfdf,track:-.239
       })
     }
   }
   // Existing directory totems, emergency sign and sign lights remain in front.
   for(const [id,x,z,w,title] of [
    ['hospital',-74,-438.5,5.824,'双莓医院'],['emergency',-90.25,-438.5,3.65,'急诊'],
    ['pharmacy',-48,-440.804,3.784,'海棠药房'],['market',68,-437.96,5.772,'鲜市超市'],
    ['bakery',95.018,-439.866,3.851,'日出面包房'],['bank',-101,-302.264,5.224,'海湾银行']
   ])add(id,'service',x,1.9,z,0,w-.012,3.071,{name:title,track:-.276,sign:id==='emergency'?1:0})
 }
 // The store, theatre and gallery have sloping lintels. Read their
 // registered ends once, in the local grid only. A chord between the two
 // jambs gives the correct rail azimuth even for a skewed entrance.
 function curvedEntry(s,k,h){
   const shop=s.type==='kite',theatre=s.type==='ripple';
   const halfDepth=shop?.066:theatre?.1335:.1;
   const c=cos(s.a)*k,n=sin(s.a)*k;
   let left=null,right=null;
   const seen=new Set(),samples=[];
   for(let u=-10;u<11;u+=4)for(let z=10;z<23;z+=4){
     const p=s.at(u,0,z*k);
     for(const b of walls.get(locKey(p.x,p.z))||blank){
       if(seen.has(b)||abs(b.bottom-s.y-h)>.0002||b.kind!=='wall')continue;
       seen.add(b);
       if(abs((shop?b.w:b.d)-halfDepth)>.0001)continue;
       const x=b.x-s.x,v=b.z-s.z,axis=x*n+v*c;
       if(axis<9||axis>23||abs(x*c-v*n)>10.7)continue;
       const span=shop?b.d-.006:b.w-(theatre?.009:.02);
       if(span<.0001)continue;
       for(const j of sides){
         const x=b.x+j*span*(shop?b.s:b.c),z=b.z+j*span*(shop?b.c:-b.s);
         const value={x,z,u:(x-s.x)*c-(z-s.z)*n};
         samples.push(value);
         if(!left||value.u<left.u)left=value;
         if(!right||value.u>right.u)right=value
       }
     }
   }
   if(!left||!right||left.u>-.75||right.u<.75)return;
   const dx=right.x-left.x,dz=right.z-left.z,span=Math.hypot(dx,dz);
   const angle=Math.atan2(-dz,dx);
   const r=add(s.id+(k>0?'_front':'_back'),s.type,(left.x+right.x)/2,s.y,(left.z+right.z)/2,
     angle,span-(shop?.266:theatre?.224:.217),h-(shop?.01:theatre?.022:.062),{
      name:s.title,track:-.351,tint:finishes[s.variant%8]
   });
   if(shop)r.playerLead=s.info?.doorLead??8.3;
   const top=samples.map(p=>[(p.x-r.x)*r.c-(p.z-r.z)*r.s,(p.x-r.x)*r.s+(p.z-r.z)*r.c]);
   top.sort((a,b)=>a[0]-b[0]);r.arc=top.filter((p,j)=>!j||p[0]-top[j-1][0]>.003)
 }
 if(typeof CitySquares10!=='undefined')for(const s of CitySquares10.all){
   function site(side,z,w,h,kind){
     const p=s.at(0,0,z);
     add(s.id+(side>0?'_front':'_back'),kind,p.x,p.y,p.z,s.a+(side>0?0:PI),w,h,{
       name:s.title,track:-.433,tint:finishes[s.variant%8]
     })
   }
   if(s.type==='twin'){
     const p=s.at(0,0,14.56);
     add(s.id+'_entry','twin',p.x,p.y,p.z,s.a,5.041,4.308,{name:s.title,track:-.271});
     if(s.variant<4){
       const t=s.at(84,0,18.606);
       add(s.id+'_east','twin',t.x,t.y,t.z,s.a,5.92,4.46,{name:s.title,track:-.285})
     }
   }
   if(s.type==='kite'||s.type==='petal')for(const k of sides)curvedEntry(s,k,s.type==='kite'?4.91:4.21);
   if(s.type==='ripple')curvedEntry(s,1,4.83);
   if(s.type==='inn')site(1,12.269,7.62,4.806,'inn');
   if(s.type==='podium'){
     site(1,17.644,9.72,4.782,'podium');site(-1,-17.99,7.35,3.763,'podium')
   }
 }
 if(typeof CivicQuarter10!=='undefined')for(const s of CivicQuarter10.sites){
   for(const k of sides){
     const [x,y,z]=s.point(0,14*k);
     add('civic-'+s.id+'-'+k,'civic',x,y,z,k*s.s>0?0:PI,k>0?4.741:3.861,3.097,{name:s.title,tint:0xdfd4bf})
   }
 }
 // Keep the three entirely open bays of the street food colonnade.
 if(typeof Portside10!=='undefined')for(const p of Portside10.doors){
    const {id,x,z,dx,dz}=p;
    const dimension=id==='portFilm'?4.13:id==='portPost'?3.599:
       id==='portMotion'?(dx?3.211:3.911):id==='portBloom'?(dx?2.648:3.574):0;
    if(!dimension)continue;
    add(id+(dx?'_side':'_main'),'port',x,1.84,z,Math.atan2(dx,dz),dimension-.174,
        id==='portFilm'?2.853:2.617,{name:id,track:-.214})
 }
 if(typeof Arcade10!=='undefined')for(const b of Arcade10.lots){
   const p=b.levels[0];
   add('arcade-'+b.key,'arcade',b.x,p.y,p.door,0,5.498,3.753,{name:b.name,track:-.339})
 }

 for(const m of Galleria10.malls){
   const gate=add('arcadeEntry_'+m.q.key,'galleria',m.gate.x,m.G,m.gate.t+.34,PI,8.42,3.878,
      {name:m.title,track:-.224,tint:m.style.stone});
   // The forecourt sidewalk is 5.41–6.02 m from the first track. Begin
   // opening on the curb approach, before a walker reaches that path.
   gate.playerLead=7
 }
 // Every state is bounded by the swept width of the actual leaves. The
 // inner leaf moves fastest; outer leaves park on separate parallel rails.
 const stride=.164;
 // The recessed pockets are fixed safety glazing, flush against the side
 // walls. They cover handles and parked leaves without stealing any width
 // from the passage. Register once, independent of the camera or animation.
 const pocketCount=all.length*2;
 for(const r of all){
   r.rear=depth(r,r.n-1)-.134;
   r.pocket=r.pitch+.175;
   // The port walls have an 89 mm centreline pane and a surveyed
   // reveal of up to 7 mm. Terminate the inside return at its inner
   // face. The grip (track + 98 mm) still fits fully inside the guard.
   r.pocketFace=r.kind==='port'?-.054:.018;
   // Structural drive housing. Its underside and track depth are fixed
   // in space even for an airborne visitor approaching from indoors.
   const front=r.track+.141,back=depth(r,r.n-1)-(r.n===1?.141:.071);
   const motor=coord(r,0,(front+back)*.5);
   block(motor.x,motor.z,r.w+2*r.pitch+.22,front-back,r.a*180/PI,r.y+r.h-.023,r.y+r.h+.201,'doorDrive10');
   for(const k of sides){
      const u=k*(r.half+.023+r.pocket/2),v=(r.rear+r.pocketFace)/2;
      const p=coord(r,u,v);
      block(p.x,p.z,r.pocket,r.pocketFace-r.rear,r.a*180/PI,r.y,r.y+r.h,'doorPocket10')
   }
 }
 function motion(r,k,j,t=r.open){
    return k*((j+.5)*r.pitch+(r.half-j*r.pitch+.076)*t)
 }
 function depth(r,j){return r.track-j*stride}
 function coord(r,u=0,v=0,h=0){
   return {x:r.x+r.c*u+r.s*v,y:r.y+h,z:r.z+r.c*v-r.s*u}
 }
 function local(r,p){
    const x=p.x-r.x,z=p.z-r.z;
    return [r.c*x-r.s*z,r.s*x+r.c*z,p.y-r.y]
 }
 // Query the current glass and its two leading pull bars, independently
 // of the camera. No private door, fixed post, lock or route is rewritten.
 function touches(r,p,radius=.266,height=1.822){
    const [u,v,h]=local(r,p);
    if(h>=r.h-.012||h+height<=.04)return false;
    const d=abs(u),q=radius*radius;
    for(let j=0;j<r.n;j++){
      const x=motion(r,1,j),z=depth(r,j);
      const du=max(0,abs(d-x)-.5*r.pitch),dv=max(0,abs(v-z)-.027);
      if(du*du+dv*dv<=q)return true;
      if(!j&&h<1.632&&h+height>.746&&abs(d-x+.5*r.pitch-.139)<radius+.029&&abs(v-z)<radius+.098)return true
    }
    return false
 }
 const idle=-1e5;
 let passDue=idle,npc=[];
 function staff(t){
   // Only the actively drawn crowd and the small local guest pool. Their
   // public snapshots are sampled at 9 Hz instead of walking route tables.
   if(t>=passDue||t<passDue-.22){
      passDue=t+.109;
      npc=typeof Crowd10==='undefined'?[]:Crowd10.list;
      if(partial9.guests)for(const s of partial9.guests.travellers)npc.push(s)
   }
   return npc
 }
 function advance(r,t,eye,actors){
   const delta=t-r.last,wasAway=delta>.7||delta<-.001;
   const dt=wasAway?0:min(.16,max(delta,0));
   if(wasAway){r.slide=0;r.until=idle}
   r.last=t;
   let approach=false,floorOpen=0;
   const half=r.half;
   function sense(p,passenger,visual){
     if(!p)return;
     const y=p.y-r.y;
     if(!Number.isFinite(y)||y>r.h-(visual?.026:.092)||y<(visual?-.18:-1.81))return;
     const dx=p.x-r.x,dz=p.z-r.z;
     const u=abs(dx*r.c-dz*r.s);
     if(!(u<half+(visual?.4:passenger?1.28:1.49)))return;
     const v=dx*r.s+dz*r.c-r.track;
     const dist=max(v,-v-(r.n-1)*stride,0);
     const lead=visual?1.32:passenger?3.58:state.travel||state.airborne?8.72:(r.playerLead??5.47);
     if(!(dist<lead))return;
     if(passenger&&u>half+.22&&dist>1.58)return;
     approach=true;
     // At a landing, abrupt warp or camera cut the capsule must already
     // fit, including the handles. Avoid snapping for ordinary approaches.
     const cushion=visual?.39:passenger?.97:1.16;
     const clearance=visual?.19:passenger?.66:.85;
     const urgent=ease((lead-dist)/max(.1,lead-cushion));
     // The mall bookmark lands just inside a four-leaf gate. Size the
     // opening by the remaining run-up as well as the person's width,
     // so a rider can leave without a last-substep jump to full travel.
     const wideApproach=r.kind==='galleria'&&!passenger&&!visual;
     floorOpen=max(floorOpen,wideApproach?urgent:urgent*min(1,(u+clearance)/(half+.076)));
     if(dist<cushion)floorOpen=1
   }
   sense(P,false,false);sense(state.peer,false,false);
   sense(eye,false,true);
   if(actors)for(const a of actors)sense(a,true,false);
   if(approach)r.until=t+.93;
   if(wasAway&&approach&&floorOpen>.86)r.slide=1;
   const opening=t<r.until;
   r.slide=saturate(r.slide+(opening?dt/(r.n===1?.502:.576):-dt/.824));
   // Invert the smoothstep only when an abrupt approach would otherwise
   // enter a pane. Keep the established clearance for the entire dwell.
   if(ease(r.slide)<floorOpen)r.slide=floorOpen>=1?1:.5-Math.sin(Math.asin(1-2*floorOpen)/3);
   r.open=ease(r.slide);
   return r.open
 }

 // Constant mesh count. Metal profiles and glass use separate instancing
 // streams so that a transparent facade never sorts the whole door behind it.
 const pools=[],matrix=new T.Matrix4(),white=new T.Color(0xffffff);
 const steel=R8.phong('入户 · 细拉丝合金',0xffffff,82,0x696864,{vertexColors:true});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 lit.name='入户 · 灯槽与传感器';
 let swaps=0;
 function batch(name,geometry,material,capacity=24,dyed=true,labels=false){
   let mesh=null,num=0,rect=null;
   function reserve(n){
     const old=mesh;
     mesh=new T.InstancedMesh(geometry,material,n);
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     if(dyed){mesh.setColorAt(0,white);mesh.instanceColor.setUsage(T.DynamicDrawUsage)}
     if(labels){
       const uv=new T.InstancedBufferAttribute(new Float32Array(n*4),4);
       uv.setUsage(T.DynamicDrawUsage);
       if(rect&&num)uv.array.set(rect.array.subarray(0,num*4));
       rect=uv;geometry.setAttribute('doorCard',uv)
     }
     mesh.name='入户 · '+name;mesh.visible=false;mesh.count=0;
     mesh.frustumCulled=false;mesh.receiveShadow=material===steel;
     if(material.transparent)mesh.renderOrder=2;
     if(labels)mesh.renderOrder=3;
     if(old){
       mesh.instanceMatrix.array.set(old.instanceMatrix.array.subarray(0,num*16));
       if(dyed)mesh.instanceColor.array.set(old.instanceColor.array.subarray(0,num*3));
       group.remove(old);old.dispose();swaps++
     }
     group.add(mesh)
   }
   reserve(capacity);
   function put(r,x,y,z,w=1,h=1,d=1,tone=r.tint,reverse=false,uv=null){
      if(num===mesh.instanceMatrix.count)reserve(num*2);
      const sign=reverse?-1:1,c=r.c*sign,s=r.s*sign;
      matrix.set(c*w,0,s*d,r.x+r.c*x+r.s*z,
                 0,h,0,r.y+y,
                -s*w,0,c*d,r.z+r.c*z-r.s*x,
                 0,0,0,1);
      mesh.setMatrixAt(num,matrix);
      if(dyed)mesh.setColorAt(num,tone);
      if(rect)rect.setXYZW(num,...uv);
      num++
   }
   const upload=a=>{
     a.clearUpdateRanges?.();a.addUpdateRange?.(0,a.itemSize*num);a.needsUpdate=true
   };
   pools.push({
     clear(){num=0},
     flush(){
       mesh.visible=num>0;mesh.count=num;
       if(!num)return 0;
       upload(mesh.instanceMatrix);
       if(dyed)upload(mesh.instanceColor);if(rect)upload(rect);
       return geometry.index.count*num/3
     }
   });
   return put
 }
 function solid(name,make,cap,material=steel){
   const g=new T.Group(),m=R8.model(g,false);
   make(m,material);m.end();
   return batch(name,g.children[0].geometry,material,cap,material!==lit)
 }
 const graphite=0x33434e,seal=0x222a2c,pewter=0x91a0aa,alloy=0xe5e5df;
 // Standard leaves are scaled only on their span and height. Handles,
 // indicators, warm header, threshold and lettering stay at human scale.
 const panel=solid('活动扇 · 双层边框',(m,M)=>{
   for(const k of sides){
     m.panel(k*.486,.5,0,.028,1,.059,graphite,M);
     m.panel(k*.489,.5,.032,.016,1,.008,alloy,M);
     m.panel(k*.489,.5,-.032,.016,1,.008,pewter,M);
     m.panel(k*.468,.5,.002,.009,.985,.032,seal,M);
     m.panel(k*.499,.5,0,.002,1,.046,seal,M)
   }
   m.panel(0,.015,0,.954,.03,.073,pewter,M);
   m.panel(0,.026,.038,.934,.006,.004,alloy,M);
   m.panel(0,.987,0,.964,.026,.068,graphite,M);
   m.panel(0,.974,.031,.949,.005,.008,alloy,M)
 },32);
 const basic=solid('街景 · 门梃',(m,M)=>{
    for(const s of sides)m.panel(s*.485,.5,0,.03,1,.059,graphite,M);
    m.panel(0,.012,0,.965,.024,.056,pewter,M);
    m.panel(0,.986,0,.965,.028,.058,pewter,M);
    m.panel(0,.337,0,.943,.007,.023,alloy,M)
 },144);
 const edge=solid('门斗 · 横担与槽口',(m,M)=>{
    m.panel(0,0,0,1,1,1,pewter,M)
 },72);
 const jamb=solid('框料 · 金属返边',(m,M)=>{
   m.panel(0,.5,.007,.107,1,.232,graphite,M);
   for(const s of sides){
     m.panel(.001,.5,.129*s,.084,1,.024,alloy,M);
     m.panel(0,.5,.143*s,.018,1,.005,pewter,M)
   }
   m.panel(0,.026,.003,.121,.052,.278,pewter,M)
 },12);
 const header=solid('机箱 · 吊轨',(m,M)=>{
   m.panel(0,.103,0,1,.189,.256,graphite,M);
   for(const k of sides){
     m.panel(0,.106,k*.132,.999,.159,.013,pewter,M);
     m.panel(0,.178,k*.141,1,.022,.008,alloy,M);
     m.panel(0,.007,k*.073,.997,.038,.046,alloy,M);
     m.panel(0,-.009,k*.049,.994,.027,.012,seal,M)
   }
 },12);
 const track=solid('低埋导向槽',(m,M)=>{
   m.panel(0,.007,0,1,.014,.142,pewter,M);
   m.panel(0,.024,0,1,.004,.038,seal,M);
   for(const k of sides)m.panel(0,.027,.054*k,.999,.006,.018,alloy,M)
 },12);
 const hanger=solid('滑车 · 导向轮',(m,M)=>{
   for(const k of sides){
     m.panel(k*.339,.002,0,.094,.093,.024,seal,M);
     m.pole([k*.339,.035,-.026],[k*.339,.035,.026],.026,pewter,M,10)
   }
 },24);
 const sensor=solid('双向光幕',(m,M)=>{
   for(const k of sides){
     m.panel(0,.098,.175*k,.36,.106,.074,seal,M,.019);
     m.panel(0,.105,.211*k,.254,.062,.019,0x132936,M)
   }
 },8);
 const beacon=solid('状态灯',(m,M)=>{
   for(const k of sides){
     m.panel(.093,.105,.224*k,.041,.016,.009,0xa6ebd6,M);
     for(const j of sides)m.panel(j*.486,.04,k*.141,.454,.014,.008,0xffe7bd,M)
   }
 },8,lit);
 // Pulls are bolted to the laminated panel on both faces. The rear pull
 // on a telescoping door passes inside the next rail without overlap.
 const handle=solid('拉手 · 隔套与沉头螺钉',(m,M)=>{
    for(const k of sides){
      const v=k*.078;
      m.pole([0,-.386,v],[0,.386,v],.019,alloy,M,12);
      for(const h of [-.301,.301]){
        m.pole([0,h,k*.007],[0,h,k*.023],.034,graphite,M,12);
        m.pole([0,h,k*.021],[0,h,v],.015,pewter,M,10);
        m.pole([0,h,k*.095],[0,h,k*.1],.007,graphite,M,7);
        m.disc(0,h*1.231,v,.021,.014,pewter,M,9)
      }
    }
 },16);
 const band=solid('防撞显影带',(m,M)=>{
   for(const k of sides){
     m.panel(0,.004,k*.009,.927,.017,.002,0xe4e8e5,M);
     m.panel(0,-.034,k*.009,.923,.008,.002,0x98b3bf,M);
     for(let i=-2;i<=2;i++)m.panel(i*.136,.101,k*.009,.021,.032,.002,0xe6e8e2,M)
   }
 },36);
 // Each pane has its own world orientation. The angle-dependent clear
 // transmission and reflected sky use the same daylight as the street.
 const clear=new T.ShaderMaterial({
   name:'入户 · 低铁夹胶蓝玻璃',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{},
   vertexShader:`varying vec3 gateP,gateN;varying vec2 gateUV;
    void main(){
      mat4 pose=modelMatrix;
      #ifdef USE_INSTANCING
       pose=pose*instanceMatrix;
      #endif
      gateP=(pose*vec4(position,1.)).xyz;
      gateN=normalize(pose[2].xyz);gateUV=uv;
      gl_Position=projectionMatrix*viewMatrix*vec4(gateP,1.);
    }`,
   fragmentShader:skyCode+`
    varying vec3 gateP,gateN;varying vec2 gateUV;
    void main(){
      vec3 e=normalize(cameraPosition-gateP);
      float dist=length(cameraPosition-gateP),face=dot(e,gateN);
      float rim=pow(1.-clamp(abs(face),0.,1.),3.55);
      float outwards=smoothstep(-.08,.11,face);
      float dusk=max(midnightBlend,sundown*.68);
      vec3 ray=reflect(-e,gateN);
      vec3 sky=pow(max(skyPaint(ray,0.),vec3(.001)),vec3(2.08));
      vec3 road=mix(vec3(.062,.102,.129),vec3(.192,.271,.314),smoothstep(-.72,.07,ray.y));
      vec3 paint=mix(road*(1.-.827*dusk),sky*vec3(.66,.848,.986),smoothstep(-.15,.16,ray.y));
      float bevel=1.-smoothstep(.009,.043,min(gateUV.x,1.-gateUV.x));
      vec3 result=paint*(.796+.19*rim)+vec3(.013,.034,.059)*(.96-.44*dusk);
      result+=vec3(.85,.708,.51)*.31*pow(max(0.,dot(ray,solarRay)),127.)*(1.-dusk);
      float alpha=mix(.093,.265+.248*smoothstep(4.,44.,dist),outwards)+.45*rim;
      gl_FragColor=vec4(result+vec3(.081,.113,.137)*bevel,min(.86,alpha+.123*bevel-.068*dusk));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 });
 commonSky(clear);clear.forceSinglePass=true;clear.userData.islandLight=true;
 const glass=batch('活动扇 · 玻璃',new T.PlaneGeometry(),clear,156,false);

 // A single small atlas serves every street number. The back reads EXIT
 // from inside, with its own facing; no negative instance scale is used.
 function letterAtlas(){
    const W=224,H=72,cols=8,rows=ceil((numbers+4)/cols);
    const tex=R8.canvasTexture(W*cols,H*rows,(ctx,w,h)=>{
      ctx.fillStyle='#223847';ctx.fillRect(0,0,w,h);
      ctx.textAlign='center';ctx.textBaseline='middle';
      const label=(t,x,y,size,color,limit)=>{
        ctx.font='600 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
        ctx.fillStyle=color;ctx.fillText(t,x,y,limit)
      };
      for(let i=0;i<numbers+4;i++){
        const x=i%cols*W,y=floor(i/cols)*H;
        ctx.fillStyle=i===1?'#783d3e':'#19313e';ctx.fillRect(x+1,y+1,W-2,H-2);
        ctx.strokeStyle='#c5c6b5';ctx.lineWidth=2;ctx.strokeRect(x+6,y+6,W-12,H-12);
        if(i<3){
          label(['自动门','急诊','出口'][i],x+64,y+37,29,'#fffdf5',96);
          label(['AUTO','ER','EXIT'][i],x+159,y+37,26,'#cae0ed',92)
        }else{
          label(String(i-3).padStart(2,'0')+' 号',x+58,y+36,32,'#fffdf5',92);
          ctx.fillStyle='#b8c5c8';ctx.fillRect(x+111,y+14,2,44);
          label('自动门',x+165,y+26,23,'#f3f3eb',89);
          label('AUTO',x+165,y+49,17,'#c4dee9',84)
        }
      }
    },'入口 · 门号与出入指引');
    const material=new T.MeshBasicMaterial({map:tex,side:T.FrontSide,toneMapped:false});
    material.name='入户 · 珐琅牌';
    material.onBeforeCompile=sh=>{
       sh.vertexShader='attribute vec4 doorCard;\n'+sh.vertexShader.replace('#include <uv_vertex>',
        '#include <uv_vertex>\n vMapUv=doorCard.xy+vMapUv*doorCard.zw;')
    };
    material.customProgramCacheKey=()=> 'publicDoors10/atlas';
    const slots=Array.from({length:numbers+4},(_,i)=>[
      ((i%cols)*W+2)/(W*cols),1-(floor(i/cols)+1-2/H)/rows,(W-4)/(W*cols),(H-4)/(H*rows)]);
    const plate=batch('导视 · 从两侧阅读',new T.PlaneGeometry(),material,32,false,true);
    return (r,u,v,code,inside)=>{
       plate(r,u,1.541,v,.649,.21,1,white,inside,slots[code])
    }
 }
 const label=letterAtlas();
 const status={doors:all.length,pockets:pocketCount,drives:all.length,visible:0,active:0,fine:0,tested:0,draws:0,triangles:0,capacityChanges:0};
 function draw(r,detail){
    const w=r.pitch,h=r.h,v=r.track,base=.036;
    // The primary jamb overclad never narrows the original aperture.
    if(detail){
       for(const k of sides){
          const a=k*(r.half+.023+r.pocket/2),offset=r.rear+.01;
          jamb(r,k*(r.half+.084),0,v+.254,1,h);
          // A clear solid screen protects the exposed back of each pocket.
          glass(r,a,h*.5,offset,r.pocket-.016,h-.117,1);
          basic(r,a,.025,offset,r.pocket,h-.031);
          band(r,a,1.044,offset,r.pocket);
          // End returns and overhead straps physically seat the drive in
          // the original wall, including the deeper tracks of wide portals.
          const end=k*(r.half+.023+r.pocket-.024);
          const span=r.pocketFace-r.rear,mid=(r.rear+r.pocketFace)/2;
          edge(r,end,h*.5,mid,.048,h,span);
          edge(r,a,h+.145,mid,r.pocket,.089,span)
       }
       if(r.arc){
          // Bridge the changing gap from the curved lintel to the straight
          // transom. Segment widths are taken from the actual wall ends.
          const a=r.arc;
          for(let i=1;i<a.length;i++){
             const [x0,z0]=a[i-1],[x1,z1]=a[i];
             const count=ceil((x1-x0)/.461);
             for(let j=0;j<count;j++){
                 const t=(j+.5)/count,front=z0+(z1-z0)*t;
                 const l=min(front-.086,r.rear),f=max(.043,front+.086);
                 edge(r,x0+t*(x1-x0),h+.106,(l+f)*.5,(x1-x0)/count+.002,.164,f-l)
             }
          }
       }
       header(r,0,h,v,r.w+2*w+.22,1,1);
       edge(r,0,h+.151,(v+.12)/2,r.w+.043,.073,.20-v);
       for(let j=0;j<r.n;j++){
          track(r,0,0,depth(r,j),r.w+2*w+.164);
          if(j)header(r,0,h,depth(r,j),r.w+2*w+.209,1,.49)
       }
       sensor(r,0,h,v);
       beacon(r,0,h,v);
    }
    for(const k of sides)for(let j=0;j<r.n;j++){
       const u=motion(r,k,j),z=depth(r,j);
       glass(r,u,h*.5+.006,z,w*.958,h-.112,1);
       if(!detail){basic(r,u,base,z,w,h-.058);continue}
       panel(r,u,base,z,w,h-.058);
       hanger(r,u,h-.014,z,w);
       band(r,u,1.044,z,w);
       if(j===0){
          handle(r,u-k*(.5*w-.139),1.185,z);
          if(k===r.hand){
             const code=r.no?r.no+3:r.sign;
             label(r,u+k*.052,z+.013,code,false);
             label(r,u+k*.052,z-.013,2,true)
          }
       }
    }
 }
 // A moving camera can be far from the player during a lift, photo or
 // survey. Use the eye for visibility; both people can still hold a door.
 let lastI=NaN,lastJ=NaN,lastRange=-1,nearby=[];
 function refresh(camera,quality=2){
    const eye=camera.position,t=clock(),i=cell(eye.x),j=cell(eye.z);
    const range=quality===0?107:quality===1?135:168,fine=quality===0?29:quality===1?39:51;
    const span=ceil(range/48);
    if(lastI!==i||lastJ!==j||span!==lastRange){
       nearby.length=0;lastI=i;lastJ=j;lastRange=span;
       for(let u=i-span;u<=i+span;u++)for(let v=j-span;v<=j+span;v++){
           const a=cells.get(key(u,v));if(a)nearby.push(...a)
       }
    }
    let entered=0,close=0,open=0,tris=0,draws=0,actors=null;
    for(const stream of pools)stream.clear();
    for(const r of nearby){
       const dy=eye.y-r.y-r.h*.5;
       const d2=(eye.x-r.x)**2+(eye.z-r.z)**2+dy*dy;
       if(d2>range*range||abs(dy)>range*.61)continue;
       const fineDoor=d2<fine*fine;
       if(!actors&&d2<87*87)actors=staff(t);
       advance(r,t,eye,d2<87*87?actors:null)
       if(fineDoor)close++;
       if(r.open>.001)open++;
       entered++;draw(r,fineDoor)
    }
    group.visible=entered>0;
    for(const stream of pools){
      const n=stream.flush();if(n){draws++;tris+=n}
    }
    Object.assign(status,{visible:entered,active:open,fine:close,tested:nearby.length,draws,triangles:tris,capacityChanges:swaps})
 }
 // Feet and glass share the exact moving pane, including the handle.
 // Only query a door when a substep is within one reach of its track.
 // The sensor still gets the previous foot pose if the display missed a frame.
 const sweepCells=new Map(),strideCell=12,stepKey=(x,z)=>Math.floor(x/strideCell)*16384+Math.floor(z/strideCell);
 // Public moving panes only. Keep private room locks, the keyed salon
 // sliders and the open food colonnade on their own existing rules.
 const indexed=r=>r.kind==='kite'||r.kind==='galleria'||r.kind==='mall'||
    r.kind==='arcade'||r.kind==='port'||r.id==='crescent'||r.id==='crescentNorth';
 for(const r of all)if(indexed(r)){
    const w=r.half+1.4;
    for(let u=Math.floor((r.x-w)/strideCell);u<=Math.floor((r.x+w)/strideCell);u++)
     for(let v=Math.floor((r.z-w)/strideCell);v<=Math.floor((r.z+w)/strideCell);v++){
       const k=u*16384+v;
       if(!sweepCells.has(k))sweepCells.set(k,[]);
       sweepCells.get(k).push(r)
     }
 }
 const foot={x:0,y:0,z:0};
 function sweep(x,y,z,radius,height){
    const doors=sweepCells.get(stepKey(x,z));
    if(!doors)return false;
    for(const r of doors){
       if(y>r.y+r.h||y+height<r.y)continue;
       const dx=x-r.x,dz=z-r.z;
       if(abs(dx*r.c-dz*r.s)>r.half+radius+.3||abs(dx*r.s+dz*r.c-r.track)>radius+.28+(r.n-1)*stride)continue;
       foot.x=x;foot.y=y;foot.z=z;
       advance(r,clock(),null,null);
       if(touches(r,foot,radius,height))return true
    }
    return false
 }
 detailCallbacks.push(refresh);
 return {group,all,byId,refresh,coord,local,touches,motion,depth,status,sweep}
})();
partial9.doors10=Doors10;
