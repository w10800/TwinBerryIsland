// 一城一庭。先于树木筛选、住宅初始化。u 朝右，v 朝街，Y 是鞋底。
const Community104=(()=>{
 'use strict';
 const {sin,cos,atan2,PI,abs,min,max,hypot,floor,ceil}=Math;
 const {plots,courts}=CommunitySites104;
 const map=new Map(),mats=new Map(),root=new T.Group(),items=[],pi2=PI*2;
 root.name='两岛 · 街巷与共同花园';
 const code=(x,z)=>x*2048+z,mm=a=>+a.toFixed(4);
 const at=(b,u,v,y=0)=>({x:mm(b.x+b.c*u*b.hand+b.s*v),y:mm(b.y+y),z:mm(b.z-b.s*u*b.hand+b.c*v)});
 const uv=(b,p)=>[(b.c*(p.x-b.x)-b.s*(p.z-b.z))*b.hand,b.s*(p.x-b.x)+b.c*(p.z-b.z)];
 function reserve(b,o){
   for(let i=floor((o.x-o.rx-12)/64);i<=floor((o.x+o.rx+12)/64);i++)
   for(let j=floor((o.z-o.rz-12)/64);j<=floor((o.z+o.rz+12)/64);j++){
     const k=code(i,j);if(!map.has(k))map.set(k,[]);
     map.get(k).push({b,o})
   }
 }
 function reserved(x,z,r=0){
    const list=map.get(code(floor(x/64),floor(z/64)));if(!list)return false;
    for(const {o} of list)if(abs(x-o.x)<=o.rx+r&&abs(z-o.z)<=o.rz+r)return true;
    return false
 }
 // 种植色、秋色、栏板、地胶、檐架、儿童设施。顺序与地块工坊一致。
 const choices=[
  ['银杏风铃',0x479068,0xf7bd50,0x146c70,0x82c6b9,0,0],
  ['白帆庭',0x387562,0xf7dd9b,0x2e6592,0x85c8d8,1,1],
  ['风筝坪',0x557c55,0xe98b51,0x2f8095,0xf1bc69,2,2],
  ['红榆集',0x637a4c,0xcd7045,0xa9482b,0xdaa56d,0,2],
  ['金枫小径',0x638842,0xdf7a3e,0x385b60,0xe9be77,1,0],
  ['海盐花架',0x3f8272,0xffbea0,0x1d6893,0x8fcbd3,2,1],
  ['杏叶书庭',0x669047,0xe9bc4b,0x427a64,0xdfca8a,1,2],
  ['潮池',0x397c61,0xffbf8f,0x296878,0x77b4bf,0,1],
  ['陶轮花园',0x66814d,0xe89965,0x9f4434,0xe8a089,2,0],
  ['贝壳小径',0x498875,0xf2bd99,0x28747f,0x83c6d3,1,1],
  ['紫藤隧道',0x53815c,0xc493d8,0x4a6863,0xb4bbdd,2,2],
  ['苇塘',0x638764,0xf9d27c,0x32617e,0x82c5d5,0,1],
  ['泉边兰圃',0x3b8466,0xf7b69b,0x358782,0x93cfc0,0,2],
  ['小灯港',0x5c794c,0xffba55,0xa04829,0xe7c175,2,0],
  ['麦田剧场',0x819349,0xe2b84e,0x977041,0xebbf72,1,2],
  ['蔷薇园',0x588e4a,0xf994ae,0xa74d55,0xeeb0af,0,0],
  ['松枝林台',0x396e55,0xe99a58,0x396054,0xb5bf80,2,2],
  ['溪石浅滩',0x5f8a51,0xf3cf8c,0x574d3d,0x85b9b0,1,1],
  ['露天琴台',0x677443,0xe88073,0x87435a,0xd7a1ae,2,0],
  ['赤砂彩带',0x7b914d,0xef7c40,0xa4512d,0xe8ad74,1,1],
  ['翎羽林',0x57885b,0xff9b98,0x9a5355,0xf3ac97,0,1],
  ['船匠花园',0x42856b,0xe3c786,0x356b91,0x8cbfc8,2,1],
  ['林下书院',0x42715c,0xc78455,0x38514d,0x9ebf94,1,2],
  ['双月台',0x5c8e66,0xe9c572,0x28667a,0x92c9c9,2,0],
  ['赤礁果圃',0x6b8643,0xf89051,0x98452d,0xebb087,0,2],
  ['芒蕨花谷',0x498051,0xcbda71,0x366345,0x95c983,2,0],
  ['织锦廊',0x68854b,0xde807b,0xa9433c,0xeaa185,1,2],
  ['茶花小筑',0x557c54,0xfd9d8c,0x72463c,0xe4ba84,0,0]
 ];
 function survey(b,k){
   const hand=k%2?-1:1;
   const [garden,green,bloom,accent,playColor,awning,toy]=choices[k];
   Object.assign(b,{hand,index:k,garden,green,bloom,accent,playColor,awning,toy,paths:[],trees:[],lights:[],seats:[],beds:[],rails:[],routes:[],links:[]});
   reserve(b,b);reserve(b,b.walk);
   const H=b.d*.5,W=b.w*.5,m=b.kind,homes=plots.filter(p=>p.court===b.id);
   // 同一条中心线用于场地铺装及实走。次径不占住宅门外净宽。
   const line=(r,width=3.18)=>{b.paths.push({r,width});return r};
   const trail=(...p)=>line(p,2.18);
   const hub=[0,[0,2.72],[0,2.85],[0,3.45],[0,1],[0,2.66]][m]||[0,-2.74];
   const bends=[.78,-1.08,.9,-.62,1.32,-.8];
   const offset=bends[(k+toy)%6],trunk=line([[0,H],[0,H-2],...[.17,.34,.5,.67,.83].map(t=>[offset*sin(pi2*t)*sin(PI*t)**2,(H-2)*(1-t)+hub[1]*t]),hub],3.65);
   let play,allot,rest,spur;
   switch(m){
    case 0:play=[14,9];allot=[-6,4.51];rest=[-6,16.97];spur=[-6,10];break;
    case 1:play=[13,11];allot=[-13,11];break;
    case 2:play=[9.57,13];allot=[-10.4,12];break;
    case 3:play=[12,9.78];allot=[-12.83,9.78];break;
    case 4:play=[-10.33,3];allot=[10,-5];rest=[-10.5,21.4];break;
    case 5:play=[-13.6,11.61];allot=[12.6,11.34];break
   }
   const pt=(p,u,v)=>[p[0]+u,p[1]+v];
   const inAxis=z=>{
     for(let i=1;i<trunk.length;i++){
       const a=trunk[i-1],d=trunk[i];
       if(a[1]>=z&&z>=d[1])return [a[0]+(d[0]-a[0])*(z-a[1])/(d[1]-a[1]),z]
     }
     return [0,z]
   };
   for(const [i,p] of homes.entries()){
      const door=uv(b,p.door).map(mm),side=abs(door[0])<4;
      let path=[...trunk],extra=[];
      if(side&&door[1]>hub[1]){
         const axis=inAxis(door[1]);path=trunk.filter(t=>t[1]>door[1]);extra=[axis,door]
      }else if(side)extra=[hub,[0,door[1]],door];
      else if(m===4)extra=[hub,[0,-5],[-1,-10],[door[0],-11.6],door];
      else if(m===5&&!i)extra=[hub,[-3,hub[1]],[-5.6,0],[-5.6,door[1]],door];
      else if(m===0&&i===2){path=trunk.filter(t=>t[1]>10);extra=[inAxis(10),spur,door]}
      else extra=[hub,[door[0]*.62,hub[1]],[door[0],hub[1]],door];
      line(extra,3.15);
      b.routes.push({id:p.id,path:[b.end,...path.concat(extra).map(([x,z])=>at(b,x,z))]})
   }
   const R=m===3?4.35:5.22;
   b.play={pos:play,r:R};b.allot=allot;b.rest=rest;
   const from=(p,d)=>p[1]<hub[1]?[0,p[1]]:inAxis(p[1]);
   function connect(p,j,height){
      const r=p[0]<0?-1:1;
      const along=pt(p,-r*(j+.68),0);
      const turn=pt(p,-r*(j+.5),height);
      trail(from(p),along,turn,pt(p,0,height));
   }
   connect(play,R,m===3?3.52:4.72);
   const dir=allot[0]<0?-1:1;
   trail(from(allot),allot,pt(allot,dir*3.2,0));
   if(rest)trail(from(rest),rest,pt(rest,-4,0));
   if(m===4)trail(hub,[0,allot[1]],allot);
   function seat(p,facing=-1,len=2.92){
     const [u,v]=p;
     const a={pos:p,face:facing,len,entry:at(b,u,v+facing*1.13),center:at(b,u,v),fx:b.s*facing,fz:b.c*facing};
     a.yaw=atan2(a.fx,-a.fz);b.seats.push(a)
   }
   seat(pt(allot,0,1.69),-1,3.84);
   if(rest)seat(pt(rest,0,1.79),-1,3.54);
   const pb=pt(play,0,m===3?4.65:5.85);
   seat(pb,-1,3.46);b.play.seat=pb;
   const beds=[pt(allot,-2.38,-2.43),pt(allot,2.38,-2.43)];
   for(const p of beds)b.beds.push({pos:p,entry:at(b,p[0],p[1]+1.34),w:m===0?3.34:3.86,d:1.54});
   for(const r of [-1,1]){
      b.lights.push([3.31*r,H-1.62]);
      if(b.step>10)for(let j=1;j<=floor(b.step/10);j++)b.lights.push([1.58*r,H+10*j-3.88]);
   }
   b.lights.push(pt(allot,dir*4.5,2.72),pt(play,(play[0]>0?1:-1)*(R+.85),.1));
   const near=(p,q,rx,rz)=>abs(p[0]-q[0])<rx&&abs(p[1]-q[1])<rz;
   const tree=(u,v,S)=>{
     const p=[u,v];
     if(abs(u)>W-1.02||abs(v)>H-1.02||near(p,play,R+.96,R+.96)||near(p,allot,5.3,3.65)||rest&&near(p,rest,4.58,3.76))return;
     if(homes.some(h=>{const a=uv(b,h);return near(p,a,2.46+(b.c?h.rx:h.rz),2.46+(b.c?h.rz:h.rx))}))return;
     if(b.lights.some(q=>near(p,q,1.61,1.61))||b.seats.some(q=>near(p,q.pos,2.8,1.88))||b.trees.some(t=>hypot(t.u-u,t.v-v)<4.37))return;
     for(const {r,width} of b.paths)for(let i=1;i<r.length;i++){
       const [a,z]=r[i-1],dx=r[i][0]-a,dz=r[i][1]-z,t=max(0,min(1,((u-a)*dx+(v-z)*dz)/(dx*dx+dz*dz||1)));
       if(hypot(u-a-dx*t,v-z-dz*t)<width*.5+1.66)return
     }
     b.trees.push({u,v,h:S})
   };
   for(let j=0;j<46;j++){
     const theta=j*2.39996+k*.639,side=j%2?1:-1;
     tree(j%3?side*(W-1.97-(j%4)*.614):(W-2)*cos(theta),j%3?(H-2)*sin(theta):H-2.24-(j%4)*.577,5.15+1.48*(1+cos(j*27.63+k)))
   }
   for(let j=0;j<26;j++)tree((W-3)*cos(j*1.397+k),(H-3)*sin(7.321*j+k),4.61+.889*(1+sin(k+j)));
   const aim=at(b,0,H-2.88);
   // Low planting has no hard border. Stop it short of every route and stoop.
   b.edges=[];b.sign=[-4.57,H-.61];
   const fits=(u,v)=>{
     if(homes.some(h=>near([u,v],uv(b,h),1.17+(b.c?h.rx:h.rz),1.17+(b.c?h.rz:h.rx))))return false;
     if(near([u,v],play,R+.69,R+.69)||near([u,v],allot,4.89,3.58)||rest&&near([u,v],rest,4.89,3.58))return false;
     for(const {r,width} of b.paths)for(let i=1;i<r.length;i++){
        const [a,z]=r[i-1],dx=r[i][0]-a,dz=r[i][1]-z,t=max(0,min(1,((u-a)*dx+(v-z)*dz)/(dx*dx+dz*dz||1)));
        if(hypot(u-a-dx*t,v-z-dz*t)<width*.5+.872)return false
     }
     return !b.trees.some(t=>hypot(t.u-u,t.v-v)<1.05)&&!b.lights.some(q=>near([u,v],q,.52,.52))
   };
   for(const s of [-1,1]){
     for(let j=0;j<b.w-2;j+=1.08){
        const u=-W+1.07+j,v=s*(H-1.17-.53*cos(.39*u+k));
        if(fits(u,v))b.edges.push([u,v])
     }
     for(let j=1.2;j<b.d-3;j+=1.08){
        const v=-H+1.02+j,u=s*(W-1.21-.42*sin(.455*v+k));
        if(fits(u,v))b.edges.push([u,v])
     }
   }
   for(let j=0;j<2;j++){
      const r=b.paths[0].r;
      for(let t=0;t<r.length-1;t++){
        const d=r[t],e=r[t+1],n=ceil(hypot(e[0]-d[0],e[1]-d[1])/1.05);
        for(let i=0;i<n;i++){
          const u=d[0]+(e[0]-d[0])*i/n+(j?1:-1)*(2.96+.31*sin(i*.57+t+k)),v=d[1]+(e[1]-d[1])*i/n;
          if(abs(v)<H-.79&&fits(u,v))b.edges.push([u,v])
        }
      }
   }
   b.arrival={...aim,id:b.id,name:b.name+' · '+b.garden,region:b.region,category:'社区公园',yaw:atan2(-b.s,b.c),pitch:-.064,description:b.mall+'邻里花园，沿步道前往住宅、游戏场和共植花圃。',levels:1};
   items.push(b.arrival)
 }
 courts.forEach(survey);
 let built=false,routeLine=null,activeRoute=null;
 function bench(b,a){
   const who=state.seat?1:-1,side=.664*who;
   const p={x:a.center.x+a.fz*side,y:b.y+.027,z:a.center.z-a.fx*side};
   if(state.peer&&abs(state.peer.y-p.y)<1.76&&hypot(state.peer.x-p.x,state.peer.z-p.z)<.71)return toast('等同伴让一让再坐下');
   const title=b.name+' · '+b.garden;
   let photo=false;
   const session={kind:'townSeat',title:'休息',pad:true,buttons:[
     ['KeyC',()=>photo?'看花园':'合影',()=>{photo=!photo;optics.reset()}],
     ['KeyF','拍照',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(true),'main']
   ]};
   session.tick=(dt,key)=>{
     const t=R8.smooth(0,.46,session.t),o=session.origin;
     session.pan=clamp(session.pan+key.h*dt,-1.93,1.93);
     session.tilt=clamp(session.tilt+key.v*dt,-.62,.66);
     P.x=o.x+(p.x-o.x)*t;P.y=o.y+(p.y-o.y)*t;P.z=o.z+(p.z-o.z)*t;
     P.yaw=o.yaw+shortAngle(a.yaw-o.yaw)*t;P.pitch=o.pitch+(-.104-o.pitch)*t;
     Trips.status(title,'拖动环顾　·　C 换视角　·　F 拍照　·　E 起身')
   };
   session.lens=()=>photo?Trips.gaze(new V(a.center.x+2.84*a.fx,b.y+1.47,a.center.z+2.84*a.fz),new V(a.center.x,b.y+.84,a.center.z),55):
    Trips.camera(P.x,P.y+1.636-.436*R8.smooth(0,.46,session.t),P.z,P.yaw+session.pan,P.pitch+session.tilt,67);
   session.cast=time=>{
      if(!photo)return;
      const actor=partnerModels[state.seat];
      actor.root.visible=true;actor.root.position.set(p.x,p.y,p.z);actor.root.rotation.y=atan2(a.fx,a.fz);actor.pose(time,0,false,'休息')
   };
   session.exit=()=>{
      const o=session.origin,g=state.peer;
      if(!g||abs(g.y-o.y)>1.78||hypot(g.x-o.x,g.z-o.z)>.82)return o;
      const u=safeSite(a.entry.x,a.entry.z,b.y,false,1.83,g);
      return u?{...u,yaw:a.yaw,pitch:-.08}:o
   };
   session.free=()=>{partnerModels[state.seat].root.visible=false};Trips.begin(session)
 }
 function register(b){
    const H=b.d/2,W=b.w/2;
    const face=Skins10.create(0,0,0,.084);
    const point=(u,h,v)=>{const p=at(b,u,v,h);return [p.x,p.y,p.z]};
    const solid=(u,v,w,d,lo,hi,kind='wall')=>{
       const p=at(b,u,v);
       const r=block(p.x,p.z,w,d,b.a*180/PI,b.y+lo,b.y+hi,kind);
       b.rails.push(r);return r
    };
    solid(0,0,b.w,b.d,-1,0,'slab');
    const E=H+b.step,diff=b.end.y-b.y;
    face(point(-1.8,0,H),point(-1.8,diff,E),point(1.8,diff,E),point(1.8,0,H));
    solid(...b.sign,3.32,.4,0,1.46,'wayfinding');
    for(const a of b.trees){
       solid(a.u,a.v,1.93,1.93,-.06,.154,'slab');
       solid(a.u,a.v,.34,.34,0,a.h*.52,'trunk')
    }
    for(const [u,v] of b.lights)solid(u,v,.194,.194,-.061,v>H?1.41:3.28,'lamp');
    for(const [x,z] of [b.allot,b.rest].filter(Boolean)){
       for(const u of [-3.34,3.34])for(const y of [-1.59,1.59])solid(x+u,z+y,.26,.26,0,3.36,'post');
       solid(x,z,8.91,4.39,2.61,3.66,'trellis')
    }
    for(const p of b.beds)solid(...p.pos,p.w+.116,p.d+.118,-.02,.835,'bed');
    for(const a of b.seats)solid(...a.pos,a.len,.73,-.033,.91,'bench');
    const [x,z]=b.play.pos;
    b.logs=[];
    for(let j=0;j<7;j++){
       const theta=.71+j*(PI-1.42)/6;
       const t=[x+(b.play.r-.26)*cos(theta),z-3.53*sin(theta),.304+.038*(j%3),.142+.065*(j%3)];
       b.logs.push(t);solid(t[0],t[1],1.59*t[2],1.59*t[2],0,t[3],'slab')
    }
    // Rise is 0.16 m on each tread. The narrow guide fixes the same direction
    // as the visible rails. One continuous skin avoids a lip on the downhill run.
    for(let i=0;i<8;i++)solid(x-3.56+.32*i,z,.32,1.53,-.01,.16*(i+1),'slab');
    solid(x,z,2.024,2.08,-.01,1.44,'slab');
    solid(x,z,2.68,2.71,3.641,4.49,'roof');
    for(const s of [-1,1]){
       solid(x-2.33,z+s*.727,2.6,.079,0,1.58,'rail');
       for(const t of [-1,1])solid(x+t*.827,z+s*.963,.179,.18,0,3.84,'post');
       solid(x,z+s*.941,1.681,.147,0,2.52,'rail')
    }
    const pts=CommunityPark104.slide(b),surface=Skins10.create(0,0,0,.14);
    for(let i=1;i<pts.length;i++){
       const [u,h]=pts[i-1],[v,k]=pts[i];
       surface(point(x+u,h,z-.585),point(x+u,h,z+.585),point(x+v,k,z+.585),point(x+v,k,z-.585));
       if(i%4===0){
          const [a,H]=pts[i-4];
          for(const s of [-1,1])solid(x+(a+v)/2,z+s*.683,v-a,.131,-.01,H+.246,'rail')
       }
    }
    const listen=(p,r,name,fn,when=()=>true)=>R8.action(p.x,p.y,p.z,r,name,fn,()=>!Trips.active&&!state.boat&&!state.travel&&abs(P.y-p.y)<.4&&when(),.422);
    for(const a of b.seats){
       a.action=listen(a.entry,1.66,b.name+' · 坐下',()=>bench(b,a),()=>{
         const dx=P.x-a.center.x,dz=P.z-a.center.z,y=dx*a.fx+dz*a.fz;
         return y>.45&&y<2.16&&abs(dx*a.fz-dz*a.fx)<a.len/2
       })
    }
    for(const [i,a] of b.beds.entries()){
       a.action=listen(a.entry,1.63,'共植花园 · 浇水',()=>{
          if(b.shower)stopWater(b);
          const g=new T.BufferGeometry(),dots=new Float32Array(64*3);
          g.setAttribute('position',new T.BufferAttribute(dots,3));
          const rain=new T.Points(g,new T.PointsMaterial({color:0x78e5fb,size:.062,transparent:true,opacity:.9}));
          rain.frustumCulled=false;rain.name='花洒 · 水珠';
          b.group.add(rain);b.shower={rain,dots,origin:state.time,target:a.pos};
          toast(i?'给'+b.garden+'的花浇了水':'香草圃里有了清新的叶香',2.4)
       })
    }
    b.guide=listen(b.arrival,2.24,()=>activeRoute?.court===b?'收起步行指引':'步行去'+b.mall,()=>guide(b))
 }
 function stopWater(b){
    const r=b.shower.rain;r.removeFromParent();r.geometry.dispose();r.material.dispose();b.shower=null
 }
 function water(b){
    const {rain,dots,origin,target:[x,z]}=b.shower,t=state.time-origin;
    if(t>3.4){stopWater(b);return}
    for(let i=0;i<64;i++){
       const a=(1.23*t+i*.62817)%1,u=sin(i*43.74)*.54+.892*sin(3.1*t-a);
       dots[3*i]=x+u*a;dots[3*i+1]=1.16+.58*sin(PI*a)-.583*a;dots[3*i+2]=z+1.19*(1-a)+.43*cos(i*3.46)*a
    }
    rain.geometry.attributes.position.needsUpdate=true
 }
 function hide(){
    if(routeLine){routeLine.removeFromParent();routeLine.geometry.dispose();routeLine.material.dispose();routeLine=null}
    activeRoute=null
 }
 function guide(b){
    const close=activeRoute?.court===b;hide();if(close)return;
    const route=CommunityWalk104.find(b);
    if(!route){toast('请沿街边人行道前往'+b.mall+'，过街请等车让行');return}
    activeRoute={court:b,route};
    const geometry=new T.RingGeometry(.129,.183,16);geometry.rotateX(-PI/2);
    const points=[];
    for(let i=0;i<route.points.length;i+=2)points.push(route.points[i]);
    routeLine=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color:0xffdc72,side:T.DoubleSide,depthWrite:false}),points.length);
    points.forEach((p,i)=>routeLine.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,p.y+.057,p.z)));
    routeLine.name=b.name+' · 步行指引';root.add(routeLine);
    toast('沿金色圆点走到'+b.mall+'，约 '+ceil(route.length)+' 米。过街请留意车辆。',4)
 }
 function update(camera,q=1){
    const p=camera.position;
    for(const b of courts){
       if(b.shower)water(b);
       const d=hypot(p.x-b.x,p.z-b.z,(p.y-b.y)*.91);
       if(d>805){
          CommunityPark104.clearFoliage(b);
          if(b.low){CommunityPark104.dispose(b.low);b.low=null}
          if(b.fine){CommunityPark104.dispose(b.fine);b.fine=null}
          continue
       }
       if(!b.low&&d<746){
          b.low=CommunityPark104.scenery(b,false,uv);b.group.add(b.low)
       }
       if(!b.low)continue;
       CommunityPark104.foliage(b,root,camera,q);
       const range=q===0?102:153;
       if(d<range&&!b.fine){b.fine=CommunityPark104.scenery(b,true,uv);b.group.add(b.fine)}
       if(d>range+52&&b.fine){CommunityPark104.dispose(b.fine);b.fine=null}
       b.low.visible=!b.fine
    }
    if(activeRoute){
       const b=activeRoute.court,last=activeRoute.route.points.at(-1);
       if(hypot(P.x-b.x,P.z-b.z)>440||hypot(P.x-last.x,P.z-last.z)<1.57)hide()
    }
 }
 function build(){
   if(built)return api;
   partial9.community104=api;scene.add(root);
   for(const b of courts){
     const group=b.group=new T.Group();
     group.name=b.name;group.position.set(b.x,b.y,b.z);group.rotation.y=b.a;
     group.scale.x=b.hand;root.add(group);register(b)
   }
   detailCallbacks.push(update);built=true;return api
 }
 function atlas(q,rect,path){
   const b=courts.find(b=>b.town===q.key);if(!b)return;
   rect(b.x,b.z,2*b.rx,2*b.rz,"#90b97b");
   for(const p of b.paths)path(p.r.map(([x,z])=>{const t=at(b,x,z);return [t.x,t.z]}),p.width,"#f5dfb8");
   path([[b.entry.x,b.entry.z],[b.end.x,b.end.z]],3.6,"#f5dfb8");
   for(const p of plots)if(p.court===b.id)rect(p.x,p.z,2*p.rx,2*p.rz,p.floors>=12?"#b26e48":"#dea579")
 }
 function mapDraw(ctx,px,pz,inside){
   ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
   const rect=(x,z,w,d,c)=>{
      ctx.fillStyle=c;ctx.fillRect(px(x-w*.5),pz(z-d*.5),px(x+w*.5)-px(x-w*.5),pz(z+d*.5)-pz(z-d*.5))
   };
   const path=(r,width,c)=>{
      ctx.strokeStyle=c;ctx.lineWidth=max(.71,abs(px(width)-px(0)));ctx.beginPath();
      for(const [x,z] of r)ctx.lineTo(px(x),pz(z));
      ctx.stroke()
   };
   for(const b of courts){
      if(inside&&!inside(b.x,b.z,max(b.rx,b.rz)+b.step+2))continue;
      atlas({key:b.town},rect,path)
   }
   ctx.restore()
 }
 const api={build,update,root,courts,plots,reserved,at,uv,map:mapDraw,atlas,destinations:()=>items,guide,hide,route:b=>CommunityWalk104.find(b)};
 return api
})();
