// A service wing on the unused side of a wide town floor. Its canonical
// axes are +X into the wing, +Z from the washroom towards the quiet end.
const SuiteLife10=(()=>{
 'use strict';
 const {PI,abs,min,max,sin,cos,hypot}=Math,tau=2*PI;
 const {plain,oak,brushed:metal,travertine:stone,wool,softGlass:glass,luminous:light}=R8;
 const X=9.81,H=3.108,Z=5.398,M=1.731,doors=[-3.137,3.295],leaf=1.324;
 const groups=new WeakMap(),parts=new WeakMap(),moving=new Set(),lids=new Set();
 const shell=[0xf0ede4,0xece9e3,0xe4e8e5],base=[0x9ba79f,0xbab2a3,0x9cabb1],accent=[0x527873,0x95725e,0x416678];
 const white=0xf4f3ed,ash=0xcfcabc,pine=0xbba284,umber=0x746458,ink=0x394348,steel=0xa9aeab,
       brass=0xb39d7e,gold=0xffe4be,sky=0x89b6bd;
 const plans=[0,1,2].flatMap(size=>[0,1,2].map(type=>{
   const W=[2.52,3.584,4.487][size],home=type!==0,tub=type===2&&size>0;
   return {size,type,W,home,tub,id:'居室侧翼 '+size+' / '+type}
 }));
 function layout(b,k){
  if(k<=0||k>=b.n||b.town.marine)return null;
  const program=(b.variant+k-1)%7;
  const home=program===0||k===b.n-1&&b.n>3&&(program===1||program===5||program===6);
  // All first upper storeys have facilities. A repeated lounge or top-floor
  // retreat can be used as a home. Galleries keep their principal exhibit.
  // A business floor can also use the unused opposite wing. All original
  // first-storey service areas and home layouts keep their prior type.
  if(!home&&k!==1&&!(typeof TowerKits104!=='undefined'&&TowerKits104.active(b,k)))return null;
  const size=[1,0,2,1,2,0,2,1][b.form];
  const type=home?1+(b.code+b.style+k)%2:0;
  const plan=plans[3*size+type],side=-Frontage10.nook(b,k).side;
  const dir=(b.code+Math.floor(k/2))%2?-1:1;
  return {plan,side,dir}
 }
 function spot(r,u,z,y=0){
  return r.b.at(r.side*(X+u),r.dir*z,r.y+y)
 }
 function install(b){
  if(groups.has(b)||b.town.marine)return;
  const floors=new Map();groups.set(b,floors);
  for(let k=1;k<b.n;k++){
   const s=layout(b,k);if(!s)continue;
   const {W,home,type,tub}=s.plan,y=b.level[k];
   const r={...s,b,k,y,gates:[],water:0,heat:0,drum:0,faucet:0,lid:false,lift:0,lamps:true};
   floors.set(k,r);
   const solid=(x,z,w,d,h=H,tag='partition',lo=0)=>{
    const p=spot(r,x,z);
    return block(p.x,p.z,w,d,b.a/rad,y+lo,y+h,tag)
   };
   solid(W,0,.146,2*Z+.14);
   for(const z of [-Z,-M,M,Z])solid(W/2,z,W,.14);
   for(let j=0;j<2;j++){
    const v=doors[j],sign=j?1:-1;
    for(const [a,d] of [[M,abs(v)-leaf/2],[abs(v)+leaf/2,Z]])solid(0,sign*(d+a)/2,.168,d-a);
    solid(0,v,.173,leaf, H,'lintel',2.352);
    const lock=solid(0,v,.154,leaf,2.352,'sideSlide10');
    const travelSign=j?1:-1;
    r.gates.push({lock,travel:0,target:0,origin:{x:lock.x,z:lock.z,w:lock.w,d:lock.d,c:lock.c,s:lock.s},
     dx:b.s*s.dir*travelSign,dz:b.c*s.dir*travelSign})
   }
   solid(W-.423,0,.712,2*M-.134,2.271,'kitchen');
   if(type===2&&W>3){
    solid(1.035,1.371,1.577,.543,.894,'breakfast');
    solid(1.081,.751,.528,.525,.611,'seat')
   }
   if(type===1&&W>3)solid(W-1.324,1.341,1.18,.61,.925,'kitchen');
   solid(W-.481,-2.589,.847,1.454,.918,'vanity');
   solid(W-.517,-3.793,.901,.639,.83,'basin');
   if(tub){
    solid(W-1.228,-4.821,2.137,.954,.621,'bath');
    solid((W-2.236)*.5,-4.975,W-2.527,.624,1.416,'towels')
   }
   else solid(W-.702,-4.331,1.253,.063,2.195,'bathGlass');
   if(home){
    solid(W-.153-bedWidth(s.plan)/2,4.146,bedWidth(s.plan),2.16,1.149,'bed');
    solid(W-.153-bedWidth(s.plan)-.421,4.958,.558,.54,.694,"nightstand")
    if(W>3)solid(W-.66,2.105,1.18,.464,.941,'console')
   }else{
    solid(W-.48,3.477,.844,3.354,2.303,'laundry');
    solid(W/2,5.009,W-.198,.596,1.284,'cleaning')
   }
  }
 }
 function bedWidth(p){return p.size===0?1.294:p.type===2?1.94:1.584}
 function get(b,k){return groups.get(b)?.get(k)}
 function occupied(g){
  const p=g.origin;
  const here=q=>q&&q.y<g.lock.bottom+2.37&&q.y+bodyHeight>g.lock.bottom+.012&&hit(p,q.x,q.z,.421);
  return here(P)||here(state.peer)
 }
 function toggle(r,j){
  const g=r.gates[j];
  if(g.target&&occupied(g)){toast('请先让出移门的轨道。');return false}
  g.target=1-g.target;
  moving.add(g);return true
 }
 function advance(time,dt){
  for(const r of lids){
   r.lift=r.lid?min(1,r.lift+dt*2.3):max(0,r.lift-dt*2.3);
   if(r.lift===Number(r.lid))lids.delete(r)
  }
  for(const g of moving){
   if(!g.target&&occupied(g))g.target=1;
   const delta=max(0,dt)/.64;
   g.travel=g.target?min(1,g.travel+delta):max(0,g.travel-delta);
   // The remaining exposed part always lies within the original grid
   // entries. The panel disappears into a pocket instead of clipping the wall.
   const shift=min(leaf,1.393*eased(g.travel));
   g.lock.x=g.origin.x+.5*shift*g.dx;g.lock.z=g.origin.z+.5*shift*g.dz;
   g.lock.d=max(.001,(leaf-shift)*.5);
   g.lock.top=g.lock.bottom+(shift>=leaf?.001:2.352);
   if(g.travel===g.target)moving.delete(g)
  }
 }
 game.tick(advance);
 const eased=t=>t*t*(3-2*t);
 // Local radiance in metres, evaluated before tone mapping. This is scoped
 // to opaque static surfaces in ONE floor's canonical model. The mirrored
 // installation, the floor below and the outside glass never share light.
 const irradianceCode=`
 varying vec3 slWingPos;
 varying vec3 slWingNormal;
 uniform vec4 slFixtures;
 uniform float slDusk;

 // The closest point on a finite diffuser is given by the clamped source
 // coordinates below. Spread, incidence and distance all attenuate it.
 float slEmitter(vec3 delta,vec3 n,vec3 axis,float reach){
    float d2=dot(delta,delta);
    vec3 ray=delta*inversesqrt(.002+d2);
    float side=smoothstep(-.27,.72,dot(ray,axis));
    float incidence=max(0.,dot(ray,n));
    float attenuation=1./(1.+reach*d2);
    return (.19+.81*side)*(.116+.884*incidence)*attenuation;
 }
 vec3 slIrradiance(vec3 p,vec3 n){
    float w=slFixtures.x,bed=slFixtures.y;
    if(p.x<.012||p.x>w-.025||abs(p.z)>5.378||p.y>3.002)return vec3(0.);
    const vec3 down=vec3(0.,1.,0.);
    const vec3 warm=vec3(1.,.734,.483);
    const vec3 ivory=vec3(1.,.852,.689);
    // A pair of actual ceiling spots per bay and a soft return from the
    // reveal. Opaque partitions isolate the three lighting calculations.
    float zc=p.z< -1.731?-3.693:(p.z>1.731?3.046:0.);
    vec3 lamp=vec3(w*.357,2.877,zc)-p;
    float ambient=slEmitter(lamp,n,down,.308);
    lamp.x+=w*.382;
    ambient+=slEmitter(lamp,n,down,.308);
    float edge=min(abs(p.x-.166),abs(w-.178-p.x));
    float dy=p.y-2.872;
    vec3 energy=ivory*(.048+.285*ambient+.116/(1.+5.1*(edge*edge+dy*dy)));
    if(p.z< -1.731){
       // Mirror side lights, recessed backlight and lower task wash.
       vec2 uv=p.yz-vec2(1.717,-2.557);
       vec2 q=abs(uv)-vec2(.691,.602);
       float rim=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.);
       float halo=(1.-smoothstep(.0,.224,abs(rim)))*(1.-smoothstep(.122,.237,w-p.x));
       vec3 source=vec3(w-.184,clamp(p.y,1.142,2.294),-2.557+.507*sign(uv.y));
       float mirror=slEmitter(source-p,n,vec3(.954,.301,0.),4.16);
       vec3 task=vec3(w-.382,1.257,clamp(p.z,-3.062,-2.063));
       float sink=slEmitter(task-p,n,vec3(.449,.893,0.),3.72);
       float under=smoothstep(.717,.858,p.y);
       energy+=ivory*(.571*mirror+.547*sink*under)+warm*(.458*halo);
       if(slFixtures.z>.5){
          vec3 rail=vec3(clamp(p.x,.238,w-.238),1.85,-5.164);
          float rimLight=slEmitter(rail-p,n,vec3(0.,.882,-.471),1.755);
          energy+=warm*(.743*rimLight*(.36+.64*smoothstep(.436,.676,p.y)));
       }
    }else if(p.z<1.731){
       // Under-cabinet line follows the counter. Fade at the underside of
       // the worktop so the light cannot continue through the drawer bank.
       vec3 rail=vec3(w-.648,1.661,clamp(p.z,-1.56,1.56));
       float task=slEmitter(rail-p,n,down,1.964);
       if(bed>.01){
          vec3 hob=vec3(w-.692,1.497,clamp(p.z,.036,.846));
          task+=.316*slEmitter(hob-p,n,down,3.81);
       }
       float endFade=.46+.54*smoothstep(0.,.343,1.731-abs(p.z));
       energy+=ivory*.863*task*endFade*(.123+.877*smoothstep(.765,.916,p.y));
    }else if(bed<.01){
       vec3 rail=vec3(w-.496,1.681,clamp(p.z,1.94,4.19));
       energy+=ivory*.659*slEmitter(rail-p,n,down,2.0)*(.12+.88*smoothstep(.912,1.02,p.y));
    }else if(slFixtures.w>.5){
       // The reading pendant lights the table and spills over the near
       // side of the bed. The wall strip washes the bolster and the linen.
       float centre=w-.153-.5*bed;
       vec3 bulb=vec3(centre-.5*bed-.421,1.701,4.926);
       vec3 delta=bulb-p;
       float pendant=slEmitter(delta,n,down,1.873);
       vec3 rail=vec3(clamp(p.x,centre-.5*bed+.036,centre+.5*bed-.036),1.446,5.012);
       float railWash=slEmitter(rail-p,n,vec3(0.,.702,.712),1.52);
       float topSide=smoothstep(.271,.727,p.y);
       float shade=(1.-smoothstep(.14,.18,length(delta.xz)))*(1.-smoothstep(.094,.119,abs(delta.y)));
       float underLamp=1.-smoothstep(.057,.236,abs(p.y-1.691));
       float facingWall=smoothstep(4.97,5.216,p.z);
       float wallWash=facingWall*(1.-.197*underLamp)/(1.+3.74*dot(delta.xy,delta.xy));
       energy+=warm*((1.118*pendant+.917*railWash)*(.252+.748*topSide)+.456*wallWash+.816*shade);
    }
    // Keep ceramic and light bedding below clipping while retaining the
    // triplanar grain and the scene's own sunlight and contact shadows.
    return energy/(vec3(1.)+.486*energy);
 }
 `;
 const finishCache=new WeakMap();
 function interiorFinish(plan,base,on,hinge=null){
  let library=finishCache.get(plan);
  if(!library){library=new WeakMap();finishCache.set(plan,library)}
  let pair=library.get(base);
  if(!pair){pair=[];library.set(base,pair)}
  const index=on?1:0;
  if(!hinge&&pair[index])return pair[index];
  const mat=base.clone(),compile=base.onBeforeCompile,key=base.customProgramCacheKey();
  const dimensions={value:new T.Vector4(plan.W,plan.home?bedWidth(plan):0,+plan.tub,index)};
  mat.name=base.name+' · 生活翼';mat.userData.islandLight=true;
  mat.customProgramCacheKey=()=>key+'/suite-local-2'+(hinge?'/hinged':'');
  mat.onBeforeCompile=function(sh,...args){
   compile.call(this,sh,...args);
   sh.uniforms.slFixtures=dimensions;sh.uniforms.slDusk=nightMix;
   // The lid is the only moving solid in the illuminated basin zone.
   // Its local Object3D matrix is refreshed by the existing scene pass.
   if(hinge)sh.uniforms.slMount={value:hinge.matrix};
   const input=hinge?'slWingPos=(slMount*vec4(position,1.)).xyz; slWingNormal=mat3(slMount)*normal;':
     'slWingPos=position; slWingNormal=normal;';
   sh.vertexShader=(hinge?'uniform mat4 slMount;\n':'')+'varying vec3 slWingPos; varying vec3 slWingNormal;\n'+
     sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n'+input);
   sh.fragmentShader=irradianceCode+sh.fragmentShader.replace('#include <opaque_fragment>',`
     if(slDusk>.04){
       vec3 wingNormal=slWingNormal*inversesqrt(max(.0001,dot(slWingNormal,slWingNormal)));
       if(!gl_FrontFacing)wingNormal=-wingNormal;
       outgoingLight+=diffuseColor.rgb*slIrradiance(slWingPos,wingNormal)*smoothstep(.04,.988,slDusk);
     }
     #include <opaque_fragment>`);
  };
  if(!hinge)pair[index]=mat;
  return mat
 }
 function show(b,k,borrow){
  const r=get(b,k);if(!r)return;
  const p=spot(r,0,0);
  const g=borrow(r.plan.id,base=>make(base,r.plan),p.x,p.y,p.z,b.a);
  g.scale.set(b.hand*r.side,1,r.dir);
  let q=parts.get(g);
  if(!q){
   q=['浴门','内门','水线','炉心','洗涤','床灯','盥洗','盖板'].map(n=>g.getObjectByName(n));
   // Only direct children are authored in wing coordinates. Preserve
   // unlit glass and do not bake private lighting into the moving doors.
   q.staticFaces=g.children.filter(o=>o.isMesh&&o.material?.isMeshPhongMaterial&&!o.material.transparent)
     .map(o=>[o,o.material]);
   const lid=q[7].children[0];
   lid.material=interiorFinish(r.plan,lid.material,false,q[7]);
   parts.set(g,q)
  }
  if(q.lit!==r.lamps){
   q.lit=r.lamps;
   for(const [mesh,base] of q.staticFaces)mesh.material=interiorFinish(r.plan,base,q.lit)
  }
  for(let j=0;j<2;j++)q[j].position.z=doors[j]+(j?1:-1)*1.393*eased(r.gates[j].travel);
  q[2].visible=state.time<r.water;
  if(q[2].visible)q[2].position.y=-.056*((state.time*9)%1);
  q[3].visible=state.time<r.heat;
  if(q[4])q[4].rotation.x=r.drum>state.time?(r.drum-state.time)*4.1:0;
  if(q[5])q[5].visible=r.lamps;
  q[6].visible=r.faucet>state.time;
  q[7].rotation.z=-1.418*eased(r.lift)
 }
 function rest(r){
  const {W,type}=r.plan;
  const eye=spot(r,W-.16-bedWidth(r.plan)/2,4.751,1.142),v=spot(r,.22,2.747,1.338);
  const angle=Math.atan2(v.x-eye.x,eye.z-v.z);
  const s={kind:'townSeat',title:type===1?'午后小憩':'临海卧房',pad:true,buttons:[
   ['KeyC',()=>r.lamps?'关床灯':'开床灯',()=>{r.lamps=!r.lamps}],
   ['KeyF','拍照',()=>Trips.snapshot(bName(r)+' · 小憩')],
   ['KeyE','起身',()=>Trips.leave(true),'main']
  ]};
  s.tick=(dt,j)=>{
   s.pan+=dt*j.h;s.tilt=max(-.64,min(.52,s.tilt+dt*j.v));
   Trips.status('卧房小憩','拖动环顾　·　C 床灯　·　E 起身')
  };
  s.lens=()=>Trips.camera(eye.x,eye.y,eye.z,angle+s.pan,s.tilt-.068,66);
  Trips.begin(s)
 }
 function bName(r){return r.b.town.name+' · '+r.b.no+' 号 '+(r.k+1)+'F'}
 function menu(r,j){
  const {home,tub}=r.plan;
  const row=[r.gates[j].target?'合上移门':'拉开移门','门口有人时保持开启',()=>toggle(r,j)];
  if(j===0){
   const wash=()=>Life9.tx('service',{id:'shower'},()=>{r.water=state.time+8},(m,ok)=>toast(ok?'洗浴完毕 · 精力恢复':m));
   Trips.pick(tub?'浴室 · 石材浴缸':home?'浴室 · 淋浴':'公共盥洗室',bName(r),[
    [tub?'放水泡澡':'冲洗淋浴','免费使用 · 恢复 10 精力',wash,true],
    ['开启洗手池','感应出水，六秒后自动关闭',()=>{r.faucet=state.time+6}],
    [r.lid?'合上座盖':'打开座盖','缓降盖板',()=>{r.lid=!r.lid;lids.add(r)}],
    ['整理随身物品','查看背包和换装',()=>Life9.open('bag')],row
   ])
  }else if(home){
   Trips.pick('卧房 · 休息与灯光',bName(r),[
    ['靠床休息','坐卧看景，按 E 返回',()=>rest(r),true],
    [r.lamps?'关闭床灯':'点亮床灯','调节阅读灯',()=>{r.lamps=!r.lamps}],row
   ])
  }else{
   const laundry=Citizen.catalog.services.laundry;
   Trips.pick('洗衣间 · 清洁与收纳',bName(r),[
    ['启动自助洗衣',laundry.price+' 岛币 · 恢复 '+laundry.energy+' 精力',()=>Life9.tx('service',{id:'laundry'},()=>{r.drum=state.time+15}),true],
    ['整理行李','寄存或取回背包物品',()=>Life9.service('luggage')],row
   ])
  }
 }
 function kitchen(r){
  const {home}=r.plan;
  const take=item=>Life9.tx('use',{item,qty:1},()=>{r.heat=state.time+7});
  const options=[['接一杯水','免费补水 · 精力 +6，饱腹 +4',()=>Life9.service('refill'),true]];
  for(const [item,verb] of (home?[['bread','烤面包'],['meal','加热便当'],['tea','冲泡花茶']]:[['tea','冲泡花茶'],['coffee','手冲咖啡'],['bread','烤面包']])){
   const spec=Citizen.catalog.items[item];
   options.push([verb+' · 食用','消耗背包中的'+spec.name+' × 1，持有 '+Life9.inventory(item),()=>take(item)])
  }
  options.push(['补充餐饮','查看咖啡店和简餐价格',()=>Life9.service('cafe')]);
  Trips.pick(home?'厨房 · 今日简餐':'公共茶水间',bName(r),options)
 }
 function prompt(b,k,u,v,candidate){
  const r=get(b,k);if(!r)return;
  const x=r.side*u-X,z=r.dir*v,{W,home}=r.plan;
  if(x< -1.165||x>W-.076||abs(z)>Z-.061)return;
  const add=(a,h,label,fn)=>candidate(r.side*(X+a),r.dir*h,label,fn);
  if(abs(z)<M-.062){
   if(x>=-.35)add(W-1.458,0,home?'厨房 · 准备简餐':'茶水间 · 补水与茶点',()=>kitchen(r));
   return
  }
  const j=z>0?1:0,what=j?(home?'卧房':'洗衣间'):'卫生间';
  if(x<.266){
   if(abs(z-doors[j])<1.05)add(-.612,doors[j],what+' · '+(r.gates[j].target?'合上移门':'拉开移门'),()=>toggle(r,j));
   return
  }
  const a=min(W-1.424,max(.659,x));
  add(a,Math.max(j?2.366:-4.681,Math.min(j?4.674:-2.165,z)),what+' · '+(j?(home?'休息与灯光':'自助清洗'):'盥洗与淋浴'),()=>menu(r,j))
 }
 // One static material batch per finish; moving parts are local to a
 // borrowed instance. Coordinates and clearances match the physical plan.
 function make(root,plan){
  const {type,W,home,size,tub}=plan,wall=shell[type],floor=base[type],tone=accent[type];
  const timber=type===2?0x9d876e:pine,dark=type===2?0x445467:0x665646,linen=0xe2dccd;
  const m=R8.model(root,false),B=m.panel,F=m.face,D=m.disc,P=m.pole;
  function movingGroup(name,build){
   const g=new T.Group();g.name=name;
   const o=R8.model(g,false);build(o);o.end();root.add(g);return g
  }
  // Tangent corners and a continuous top for work surfaces, basins and
  // upholstery. The bottom is closed on pieces suspended above the floor.
  function soft(x,y,z,w,h,d,r,c,mat=stone,bottom=false){
   const pts=[];r=min(r,w*.496,d*.496);
   for(let k=0;k<4;k++)for(let j=0;j<=3;j++){
    const a=PI*(k+j/3)*.5;
    pts.push([x+(k===0||k===3?1:-1)*(w*.5-r)+r*cos(a),z+(k<2?1:-1)*(d*.5-r)+r*sin(a)])
   }
   const p=(i,v)=>[pts[i%16][0],v,pts[i%16][1]];
   for(let j=0;j<16;j++){
    F(p(j,y),p(j,y+h),p(j+1,y+h),p(j+1,y),c,mat);
    if(j%2===0){
     F([x,y+h,z],p(j+2,y+h),p(j+1,y+h),p(j,y+h),c,mat);
     if(bottom)F([x,y,z],p(j,y),p(j+1,y),p(j+2,y),c,mat)
    }
   }
  }
  function dish(x,y,z,w,d,h,col){
   // Open rim, sloped bowl and recessed drain. No face across the lip.
   const p=(k,r,b)=>[x+w*.5*r*sin(tau*k/20),y+b,z+d*.5*r*cos(tau*k/20)];
   for(let k=0;k<20;k++){
    F(p(k,.912,0),p(k,1,h),p(k+1,1,h),p(k+1,.912,0),col,stone);
    F(p(k,1,h),p(k,.903,h),p(k+1,.903,h),p(k+1,1,h),white,stone);
    F(p(k,.903,h),p(k,.667,.018),p(k+1,.667,.018),p(k+1,.903,h),ash,stone);
    if(!(k%2))F([x,y+.018,z],p(k,.667,.018),p(k+1,.667,.018),p(k+2,.667,.018),col,stone)
   }
   D(x,y+.021,z,.036,.006,steel,metal,10)
  }
  function tap(x,y,z){
   P([x,y,z],[x,y+.253,z],.022,steel,metal,8);
   P([x+.007,y+.239,z],[x-.174,y+.239,z],.019,steel,metal,8);
   D(x-.165,y+.223,z,.021,.048,steel,metal,8);
   B(x-.021,y+.275,z,.117,.014,.031,steel,metal)
  }
  function pot(x,y,z,c=white){
   D(x,y+.097,z,.107,.194,c,stone,12);
   D(x,y+.198,z,.089,.011,dark,plain,12);
   for(let i=0;i<9;i++){
    const a=i*2.399,r=.116+.056*cos(i*4),h=.163+.119*sin(i*3.87);
    const v=(t,b)=>[x+r*t*sin(a)+b*cos(a),y+.2+h*t+.106*sin(t*PI),z+r*t*cos(a)-b*sin(a)];
    for(let k of [-1,1]){
     F(v(0,0),v(.38,k*.033),v(.72,k*.041),v(.48,0),i%3?0x578474:0x6c865c,plain);
     F(v(.48,0),v(.72,k*.041),v(1,0),v(.76,0),i%3?0x648971:0x849667,plain)
    }
   }
  }
  function cup(x,y,z,c){
   D(x,y+.014,z,.128,.024,ash,stone,14);
   D(x,y+.077,z,.073,.112,c,stone,12);
   D(x,y+.135,z,.062,.004,0x74533f,plain,12);
   const pt=i=>[x,y+.08+.039*cos(i*PI/5),z+.064+.044*sin(i*PI/5)];
   for(let i=0;i<5;i++)P(pt(i),pt(i+1),.008,c,stone,5)
  }
  const ring=(x,y,z,r,col,mat=metal,n=20)=>{
   const pos=(k,R)=>[x,y+R*cos(k*tau/n),z+R*sin(k*tau/n)];
   for(let i=0;i<n;i++)F(pos(i,r),pos(i,r-.019),pos(i+1,r-.019),pos(i+1,r),col,mat)
  };
  const disk=(x,y,z,r,c,mat=metal,n=20)=>P([x+.011,y,z],[x,y,z],r,c,mat,n);
  const doorPost=(x,z,width,h,v,c,mat)=>B(x,h*.5,z,width,h,v,c,mat);
  // Both the inner and outer faces are finished, including the returns
  // visible from the perimeter window walk.
  B(W/2,.014,0,W,.025,2*Z,floor,stone);
  B(W/2+.005,H-.067,0,W+.19,.137,2*Z+.184,wall,plain);
  B(W/2-.008,H-.154,0,W+.22,.055,2*Z+.211,umber,oak);
  B(W/2,H-.187,0,W-.179,.023,2*Z-.132,wall,plain);
  const height=2.357;
  B(W,height*.5,0,.146,height,2*Z+.14,wall,stone);
  B(W,2.946,0,.146,H-2.784,2*Z+.14,wall,stone);
  for(let v of [-Z,-M,M,Z])B(W,2.571,v,.146,.431,.162,wall,stone);
  for(let v of [-3.565,0,3.565]){
   const w=v?3.498:3.291;
   B(W,2.568,v,.027,.421,w,sky,glass);
   for(let s of [-1,1])B(W,2.568+s*.212,v,.214,.049,w+.096,brass,metal);
   for(let i=-1;i<=1;i++)B(W,2.569,v+i*w*.319,.078,.412,.035,steel,metal)
  }
  for(let z of [-Z,-M,M,Z]){
   B(W/2,H*.5,z,W,H,.14,wall,stone);
   B(W/2,.073,z,W,.122,.156,dark,metal)
  }
  for(const sign of [-1,1]){
   const u=sign<0?W-.178:.166;
   B(u,H-.203,0,.047,.019,2*Z-.346,gold,light);
   B(u-.041,H-.213,0,.022,.046,2*Z-.316,brass,metal);
   B(W+.086,1.226,sign*3.628,.031,2.212,3.32,timber,oak);
   B(W+.109,1.248,sign*3.628,.019,1.893,1.285,tone,wool);
   for(let j=0;j<6;j++){
    const v=sign*(3.156+.184*j);
    B(W+.124,1.172+.122*cos(j),v,.022,.723+.35*sin(.934*j),.072,j%2?brass:linen,metal)
   }
   B(W+.087,.117,0,.035,.151,2*Z-.179,ink,metal)
  }
  for(let i=0;i<2;i++){
   const v=doors[i],dir=i?1:-1;
   for(const [lo,hi] of [[M,abs(v)-leaf/2],[abs(v)+leaf/2,Z]]){
    const mid=dir*(lo+hi)*.5;
    doorPost(0,mid,.168,H,hi-lo,wall,stone);
    B(0,.082,mid,.204,.122,hi-lo,umber,oak)
   }
   B(0,(H+2.352)*.5,v,.17,H-2.352,leaf,wall,stone);
   for(let k of [-1,1]){
    doorPost(-.008,v+k*leaf*.5,.215,2.404,.076,dark,oak);
    B(-.121,1.245,v+k*leaf*.5,.014,2.336,.019,brass,metal);
    B(.049*k,.035,v,.021,.016,leaf,steel,metal)
   }
   B(0,2.39,v,.216,.093,leaf+.091,dark,oak);
   B(-.112,2.364,v,.024,.024,leaf-.063,gold,light);
   B(-.098,2.812,v,.066,.12,leaf+.004,brass,metal);
   const mark=v-dir*.916;
   B(-.109,1.436,mark,.071,.329,.279,tone,metal);
   if(i&&!home)ring(-.151,1.436,mark,.079,white);
   else if(i){
    B(-.153,1.403,mark,.018,.054,.174,white,plain);
    B(-.153,1.456,mark-.046,.018,.049,.074,white,plain)
   }else{
    for(let j of [-1,0,1])B(-.153,1.409,mark+j*.047,.019,.092,.018,white,plain);
    B(-.153,1.479,mark,.019,.023,.157,white,plain)
   }
   movingGroup(i?'内门':'浴门',a=>{
    a.panel(0,1.192,0,.072,2.317,leaf+.014,i?timber:tone,plain);
    for(let k of [-1,1]){
     a.panel(k*.041,1.193,0,.014,2.199,leaf-.131,i?0xbda88d:0x8eaba6,plain);
     a.panel(k*.056,1.173,-dir*.442,.022,.543,.093,ink,plain);
     a.panel(k*.07,1.173,-dir*.442,.023,.414,.038,brass,plain);
     for(let j of [-1,1])a.panel(k*.046,1.178,j*.553,.011,2.149,.012,brass,plain)
    }
   })
  }
  function bath(){
   // The floor is drained at the rear. The dry landing stays level.
   B(W*.5,.029,-3.562,W-.212,.012,3.502,0xb9c4bf,stone);
   for(let j=0;j<5;j++)B(W/2,.036,-2.197-j*.633,W-.239,.003,.009,0x8b9289,plain);
   const z=-2.557,x=W-.471;
   soft(x,.253,z,.742,.498,1.309,.086,timber,oak,true);
   soft(x,.744,z,.793,.073,1.353,.101,white,stone);
   B(x-.375,.491,z,.024,.012,1.205,dark,metal);
   B(x-.386,.643,z,.035,.029,.382,brass,metal);
   dish(x-.084,.817,z,.451,.649,.127,white);tap(W-.223,.816,z);
   B(W-.107,1.717,z,.082,1.381,1.204,brass,metal);
   B(W-.155,1.716,z,.022,1.306,1.127,0x8cabb0,metal);
   for(let k of [-1,1])B(W-.171,1.719,z+k*.507,.014,1.163,.027,gold,light);
   for(let j=0;j<2;j++){
    D(x+.069,.927,z+.491-.144*j,.058,.218,j?tone:white,stone,9);
    D(x+.069,1.039,z+.491-.144*j,.037,.04,brass,metal,9)
   }
   // Wall hung ceramic bowl, soft-close lid and twin flush key.
   const v=-3.791;
   soft(x-.039,.233,v,.743,.236,.494,.244,white,stone,true);
   soft(x-.084,.467,v,.688,.026,.49,.235,ash,stone);
   movingGroup('盖板',a=>{
    const p=(j,h)=>[-.341+.339*cos(tau*j/24),h,.246*sin(tau*j/24)];
    for(let j=0;j<24;j++){
     a.face(p(j,0),p(j+1,0),p(j+1,.036),p(j,.036),white,plain);
     if(!(j%2))for(const h of [0,.036])a.face([-.341,h,0],p(j,h),p(j+1,h),p(j+2,h),white,plain)
    }
   }).position.set(W-.216,.494,v);
   movingGroup('盥洗',a=>a.disc(W-.387,.972,z,.012,.201,0x9ddbef,plain,7))
   B(W-.142,.692,v,.126,1.348,.66,floor,stone);
   B(W-.218,1.237,v,.041,.127,.252,steel,metal);
   for(let k of [-1,1])disk(W-.244,1.237,v+k*.05,k<0?.028:.038,ink,metal,10);
   for(let z of [-5.061,-4.522])P([.074,1.537,z],[.155,1.537,z],.022,brass,metal,6);
   P([.155,1.537,-5.061],[.155,1.537,-4.522],.021,brass,metal,7);
   B(.188,1.244,-4.78,.056,.592,.408,linen,wool);
   B(.218,1.02,-4.78,.009,.026,.401,tone,wool);
   if(tub){
    const center=W-1.228;
    soft(center,.047,-4.821,1.924,.104,.811,.386,umber,metal);
    soft(center,.148,-4.821,2.12,.443,.92,.437,white,stone);
    soft(center,.592,-4.821,1.976,.011,.782,.37,sky,plain);
    B(center-.392,.633,-4.815,.238,.043,.965,timber,oak);
    D(center-.39,.724,-4.748,.075,.153,white,stone,14);
    D(center-.39,.802,-4.748,.052,.005,gold,light,12);
    const width=W-2.631,u=.187+width/2;
    B(u,.547,-5.01,width,.96,.588,timber,oak);
    B(u,1.039,-5.008,width+.033,.064,.617,white,stone);
    for(let i=0;i<3;i++)soft(u,1.073+i*.097,-5.009,.558,.094,.382,.058,i===0?tone:linen,wool,true);
    B(u,.392,-4.709,width-.067,.027,.018,brass,metal);
    if(size===2)pot(u+.632,1.072,-5.003,tone);
    // A recessed limestone splashback links the bath and linen storage.
    B(W*.5,1.489,-5.314,W-.261,1.693,.047,floor,stone);
    B(W*.5,1.58,-5.276,W-.453,.493,.062,tone,wool);
    for(let t of [-1,1])B(W*.5,1.58+t*.251,-5.233,W-.457,.026,.044,brass,metal);
    B(W*.5,1.869,-5.222,W-.43,.024,.047,gold,light);
    B(W*.5,1.911,-5.201,W-.378,.069,.208,timber,oak);
    tap(W-.199,.583,-4.819)
   }else{
    B(W-.71,1.11,-4.33,1.251,2.166,.033,0x9dc9c4,glass);
    for(let k of [-1,1])B(W-.71+k*.621,1.126,-4.33,.027,2.184,.037,steel,metal);
    B(W-.709,2.206,-4.33,1.284,.038,.048,steel,metal);
    B(W-.741,.043,-5.121,1.081,.007,.049,steel,metal);
    B(W-.164,1.074,-4.81,.224,.084,.383,steel,metal);
    B(W-.207,1.086,-4.81,.146,.054,.105,ink,metal);
    P([W-.137,1.093,-4.81],[W-.137,2.271,-4.81],.019,steel,metal,7);
    P([W-.137,2.271,-4.81],[W-.646,2.271,-4.81],.019,steel,metal,7);
    D(W-.646,2.233,-4.81,.157,.046,steel,metal,16)
   }
   movingGroup('水线',a=>{
    if(tub)a.disc(W-.361,.738,-4.82,.014,.343,0xbdebf3,plain,6);
    else for(let j=0;j<12;j++)for(let k=0;k<3;k++){
     const x=W-.646+.131*sin(j*2.399),v=-4.81+.125*cos(j*2.399);
     a.panel(x,1.897-.698*k-.074*sin(j),v,.006,.524,.006,0xc5e9ee,plain)
    }
   })
  }
  function pantry(){
   const x=W-.438;
   B(W-.37,.102,0,.542,.171,3.2,ink,metal);
   B(x,.512,0,.643,.708,3.267,timber,oak);
   B(W-.082,1.334,0,.028,.981,3.274,ash,stone);
   // Narrow reveals, an outlet for the kettle and a washable tile return.
   for(let j=0;j<4;j++)B(W-.101,.981+j*.175,0,.009,.009,3.249,steel,metal);
   B(W-.126,1.234,.979,.046,.121,.169,white,stone);
   for(let k of [-1,1])B(W-.154,1.236,.979+k*.035,.011,.06,.013,ink,metal);
   for(let j=0;j<4;j++){
    const v=(j-1.5)*.81;
    B(x-.324,.513,v,.029,.679,.797,j===0?floor:timber,j===0?metal:oak);
    B(x-.357,.788,v,.037,.029,.49,brass,metal);
    if(j===2){
     B(x-.348,.488,v,.022,.416,.657,ink,metal);
     B(x-.37,.508,v,.019,.293,.567,0x515b5e,metal);
     for(let k of [-1,1])disk(x-.378,.758,v+.249*k,.044,steel,metal,9)
    }else if(j===3)for(let i of [-1,1])B(x-.345,.494+i*.108,v,.016,.011,.771,dark,metal)
   }
   B(x,.879,0,.716,.068,3.294,white,stone);
   const z=-.799;
   // Thin steel rim, well, drain, mixer, dishcloth and angled draining ribs.
   soft(x,.913,z,.477,.013,.668,.08,steel,metal);
   soft(x,.926,z,.412,.008,.601,.069,0x566b6e,metal);
   D(x,.936,z,.049,.007,steel,metal,10);
   tap(W-.149,.912,z);
   for(let j=0;j<5;j++)B(x,.917,-1.485+.061*j,.418,.008,.013,steel,metal);
   B(x-.132,.931,-1.448,.323,.023,.171,tone,wool,0,[0,.188,0]);
   B(x-.04,2.019,0,.527,.648,3.248,home?wall:timber,home?stone:oak);
   for(let j of [-1,1]){
    const u=x-.312;
    B(u,2.026,j*.814,.032,.609,1.602,j<0?timber:wall,j<0?oak:stone);
    B(u-.024,1.764,j*.814,.025,.043,1.564,brass,metal)
   }
   B(x-.21,1.687,0,.084,.021,3.12,gold,light);
   B(W-.221,1.373,-.965,.284,.045,1.244,timber,oak);
   for(let j=0;j<4;j++){
    const u=-1.401+j*.296;
    D(W-.237,1.489,u,.073,.192,j%2?white:tone,stone,10);
    D(W-.237,1.596,u,.077,.025,timber,oak,10)
   }
   if(home){
    B(x,.928,.399,.538,.025,.783,ink,metal);
    for(let j of [-1,1]){
     const r=j<0?.146:.119,v=.396+j*.18;
     D(x,.943,v,r,.008,steel,metal,16);D(x,.949,v,r-.011,.007,ink,metal,16)
    }
    soft(x,1.576,.444,.608,.104,.944,.05,steel,metal,true);
    B(x-.25,1.517,.441,.048,.017,.809,gold,light);
    if(type===2&&size){
     // Separate breakfast ledge, supported by a stone cheek and a wall cleat.
     B(1.034,.852,1.371,1.574,.073,.542,timber,oak);
     B(.312,.445,1.375,.091,.822,.508,floor,stone);
     B(1.653,.445,1.375,.091,.822,.508,floor,stone);
     D(1.081,.099,.751,.209,.097,steel,metal,12);
     D(1.081,.336,.751,.064,.417,brass,metal,10);
     D(1.081,.567,.751,.266,.11,tone,wool,20);
     cup(1.382,.894,1.332,white);B(.774,.909,1.342,.441,.033,.311,tone,wool,0,[0,.069,0]);
     B(.784,.933,1.342,.411,.017,.288,ash,plain,0,[0,.069,0])
    }
    if(type===1&&size){
     B(W-1.373,.464,1.341,1.186,.884,.572,wall,stone);
     soft(W-1.338,.879,1.341,1.271,.043,.631,.064,white,stone);
     B(W-1.448,.937,1.352,.589,.023,.402,timber,oak);
     for(let j of [-1,1])D(W-1.412+.1*j,.974,1.3,.086,.056,0xc9875b,plain,10)
    }
   }else{
    soft(x,.914,.349,.463,.061,.526,.057,ink,metal);
    D(x,1.133,.349,.164,.328,steel,metal,16);
    D(x,1.311,.349,.159,.046,dark,metal,16);
    B(x,1.186,.558,.043,.203,.036,ink,metal);
    B(x,1.276,.518,.043,.036,.106,ink,metal)
   }
   cup(x,.914,1.019,tone);pot(x,.915,1.391);
   movingGroup('炉心',a=>a.disc(x,home?.959:.981,home?.216:.349,home?.128:.184,.009,0xf8995e,light,16))
  }
  function bedroom(){
   const w=bedWidth(plan),x=W-.153-w/2;
   B(W*.5,.039,3.785,W-.364,.009,2.861,floor,wool);
   for(const z of [2.478,5.102])B(W*.5,.046,z,W-.503,.006,.024,white,wool);
   soft(x,.061,4.146,w-.194,.178,1.956,.124,dark,oak);
   soft(x,.218,4.146,w,.149,2.139,.092,timber,oak,true);
   soft(x,.367,4.146,w-.043,.204,2.073,.131,white,wool);
   B(x,.625,3.911,w-.008,.156,1.684,linen,wool,.07);
   for(let k of [-1,1]){
    B(x+k*(w*.5-.002),.566,3.912,.042,.151,1.603,linen,wool);
    B(x+k*(w*.5+.018),.524,3.906,.009,.017,1.61,ash,wool)
   }
   soft(x,.698,3.467,w-.006,.028,.422,.027,tone,wool);
   for(let i of [-1,1])B(x,.728,3.47+.161*i,w-.081,.006,.012,ash,wool);
   B(W/2,1.17,5.302,W-.164,2.257,.052,timber,oak);
   B(W/2,2.324,5.223,W-.163,.047,.173,brass,metal);
   for(const j of [-1,1])B(x+j*w*.247,.878,5.188,w/2-.016,1.074,.165,tone,wool);
   for(const k of [-1,1])B(x+k*.409*w,.873,5.093,.016,1.062,.021,ash,wool);
   B(W-.095,1.262,3.752,.061,1.74,2.61,floor,stone);
   B(W-.154,1.569,3.633,.077,1.058,1.471,ash,wool);
   for(let k=0;k<12;k++){
    const v=2.988+k*.116;
    B(W-.202,1.45+.121*cos(k*.654),v,.023,.431+.162*sin(k*.873),.074,k===7?brass:tone,metal)
   }
   const n=size?2:1;
   for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*(w-.092)/n;
    B(u,.804,4.873,(w-.144)/n,.42,.288,white,wool,.092,[-.343,.026,.032*(j?1:-1)]);
    B(u,.728,4.671,(w-.283)/n,.314,.21,type===1?0xc5ac97:0x94afb4,wool,.068,[-.241,.052*j,.028])
   }
   B(x,1.424,5.181,w+.116,.047,.202,timber,oak);
   B(x,2.017,5.244,w*.799,.926,.044,brass,metal);
   B(x,2.017,5.213,w*.751,.872,.024,ash,wool);
   for(let j=0;j<3;j++)for(let i=0;i<12;i++){
    const p=(t,h)=>[x+w*(t/12-.5)*.748,h?2.04+.116*sin(t*.516+j)-.101*j:1.594,5.192-.005*j];
    F(p(i,0),p(i+1,0),p(i+1,1),p(i,1),[timber,tone,dark][j],plain)
   }
   const u=x-w/2-.421;
   B(u,.166,4.958,.481,.271,.469,dark,oak);
   soft(u,.29,4.958,.526,.298,.519,.073,timber,oak,true);
   soft(u,.589,4.958,.55,.044,.527,.063,white,stone);
   for(let j of [0,1])B(u,.662+j*.047,4.969,.282,.046,.234,j?tone:ash,wool,0,[0,.141*j,0]);
   D(u,2.351,4.926,.013,1.151,brass,metal,6);
   D(u,1.82,4.926,.165,.052,brass,metal,14);
   D(u,1.71,4.926,.151,.202,linen,wool,16);
   if(W>3){
    B(W-.646,.736,2.097,1.138,.216,.491,timber,oak);
    B(W-.646,.861,2.097,1.152,.041,.509,white,stone);
    pot(W-.336,.883,2.059);
    B(W-.862,.909,2.13,.32,.048,.201,tone,wool)
   }
   movingGroup('床灯',a=>{
    a.disc(u,1.606,4.926,.146,.014,gold,light,16);
    a.panel(x,1.436,5.089,w-.071,.024,.021,gold,light)
   })
  }
  function laundry(){
   B(W-.468,.51,3.497,.766,.967,3.278,wall,stone);
   B(W-.462,1.022,3.497,.827,.054,3.278,timber,oak);
   for(let k of [-1,1]){
    const z=3.237+k*.501;
    B(W-.866,.522,z,.038,.934,.975,white,metal);
    disk(W-.893,.442,z,.343,steel);
    disk(W-.912,.442,z,.283,ink);
    ring(W-.921,.442,z,.242,0x70868c);
    B(W-.911,.844,z,.042,.094,.443,ink,metal);
    B(W-.938,.844,z,.019,.032,.283,gold,light)
   }
   movingGroup('洗涤',a=>{
    for(let i=0;i<5;i++){
     const t=tau*i/5;
     a.panel(0,.183*sin(t),.183*cos(t),.017,.069,.041,i%2?steel:tone,plain,0,[-t,0,0])
    }
   }).position.set(W-.941,.442,3.738);
   for(let x of [.23,W-.403])P([x,2.02,5.181],[x,2.02,5.332],.017,steel,metal,6);
   B(W-.379,1.732,3.066,.536,.039,2.411,timber,oak);
   B(W-.496,1.703,3.064,.074,.013,2.252,gold,light);
   for(let j=0;j<4;j++)for(let t=0;t<2;t++){
    const z=2.381+t*.719;
    soft(W-.366,1.751+j*.098,z,.416,.092,.582,.057,j===0?tone:linen,wool,true)
   }
   for(let j=0;j<3;j++){
    const z=3.625+.26*j;
    D(W-.464,1.194,z,.101,.288,j===0?tone:ash,stone,10);
    D(W-.464,1.36,z,.045,.071,steel,metal,10)
   }
   B(W/2,.506,4.996,W-.226,.913,.587,timber,oak);
   B(W/2,.986,4.996,W-.187,.052,.619,white,stone);
   dish(W/2,1.013,4.984,.614,.444,.123,white);
   tap(W/2+.394,1.011,4.99);
   P([.23,2.02,5.181],[W-.403,2.02,5.181],.022,steel,metal,6);
   for(let i=0;i<2;i++)B(.506+i*.453,1.702,5.132,.394,.691,.047,i?tone:ash,wool)
  }
  bath();pantry();if(home)bedroom();else laundry();
  for(const x of [W*.357,W*.739])for(const z of [-3.693,0,3.046]){
   D(x,H-.212,z,.098,.021,steel,metal,10);
   D(x,H-.226,z,.074,.008,gold,light,10)
  }
  m.end()
 }
 return {install,get,layout,prompt,show,advance}
})();
