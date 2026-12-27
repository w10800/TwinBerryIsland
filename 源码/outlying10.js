// The outer islands keep their own coastlines. Local +Z looks back to
// the incoming boat. The pier datum and heading match Islets10.
const Outlying10=(()=>{
 'use strict';
 const {group,model,visibility,phong,hash,lerp:L,plain,oak,ipe,wool,brushed,shadedGlass,travertine:stone}=R8;
 const saved=frame.clone(),root=group('三岛 · 松、潮、牧'),sites=[],byIndex={},S=[-1,1];
 const light=phong('三岛 · 纸灯',0xffffff,42,0xb69a73,{vertexColors:true,emissive:0xffce84});
 const cream=0xf2eada,bone=0xd9d1bd,ash=0x83938d,coal=0x314141,sage=0x587770,spruce=0x2d5651,
       copper=0xbe9362,walnut=0x815e42,tan=0xb99a73,clay=0xb35e45,flax=0xd9bd81,indigo=0x23576c,foam=0x94c3c0;
 const foliage=landscapeGroup('离岛乔灌木'),beacons=[],pads=[];
 const moving=[];
 function make(n,name,story,X,landingZ,dir,L0,y,tint){
   const angle=dir===1?180:0,A=angle*rad,c=-dir,Z=landingZ+dir*L0;
   setFrame(X,Z,angle);
   const zone=group(name,root,X,0,Z,A);
   const mid=visibility(group('外廊与陈设',zone),X,6,Z,221);
   const near=visibility(group('工艺和软装',zone),X,5,Z,92);
   const far=model(zone),m=model(mid),b=model(near,false);
   const pt=(x,z,h=y)=>({x:X+c*x,y:h,z:Z+c*z});
   const eye=(x,h,z)=>new V(X+c*x,h,Z+c*z);
   const s={n,id:'islet'+n,name,story,angle,yaw:-A,L:L0,zone,actions:[],walk:[],trees:0,hue:tint,
    hub:pt(0,0),entry:pt(0,10.496),landing:pt(0,L0,.62),berth:pt(0,L0+7,0),approach:pt(0,L0+29,0)};
   sites.push(s);byIndex[n]=s;
   const ground=(x,z)=>groundY(X+c*x,Z+c*z);
   function slab(x,z,w,d,top=y,mat=ipe,col=tan,depth=.284){
     bodyAt(x,z,w,d,top-depth,top,'slab');
     far.panel(x,top-depth*.5,z,w,depth,d,col,mat)
   }
   function solid(x,z,w,d,lo,h,col,mat=oak,type='wall',r=0,use=m){
     bodyAt(x,z,w,d,lo,lo+h,type);
     use.panel(x,lo+h/2,z,w,h,d,col,mat,r)
   }
   function glow(x,h,z,brightness=.58){
      const p=pt(x,z,h);
      Skyline9.lamp(p.x,h,p.z,brightness,.246,.944);recorded.accents.push([p.x,h,p.z,4.016,brightness]);beacons.push(new V(p.x,h,p.z))
   }
   function shade(x,z,w,d,h=y){
      const p=pt(x,z,h);
      pads.push(new T.Matrix4().makeScale(w,1,d).setPosition(p.x,h+.016,p.z))
   }
   function label(x,h,z,title,en,width,a=0,col='#234942'){
     return R8.plaque(mid,x,h,z,title,en,width,a,{bg:col,ink:'#fff6e9',rim:'#dec396'})
   }
   function use(x,z,label,fn,r=1.979,h=y){
      const p=pt(x,z,h);
      const q=R8.action(p.x,h,p.z,r,label,fn,()=>abs(P.y-h)<.588,.751);s.actions.push(q);return q
   }
   function lamp(x,z,h=y,size=1.042){
      const a=h+size;
      solid(x,z,.137,.137,h,size,coal,brushed,'post');
      m.panel(x,a-.119,z,.269,.359,.269,cream,light);
      b.panel(x,a+.091,z,.399,.066,.399,spruce,brushed);
      b.panel(x,a-.318,z,.363,.062,.363,copper,brushed);
      glow(x,a-.132,z,.425)
   }
   function leg(x,z,top=y,d=.239){
      const foot=min(ground(x,z)-.157,top-.26);
      solid(x,z,d,d,foot,top-foot,walnut,ipe,'post',0,far)
   }
   function fence(x,z,u,v,h=y){
      railBody([x,z],[u,v],.079,h,h+1.067);
      const n=Math.ceil(hypot(x-u,z-v)/2.92);
      for(let i=0;i<=n;i++){
        const X=L(x,u,i/n),Z=L(z,v,i/n);
        m.panel(X,h+.55,Z,.098,1.101,.098,walnut,ipe)
      }
      m.pole([x,h+1.065,z],[u,h+1.065,v],.056,tan,oak,7);
      for(let t of [.33,.57,.822])b.pole([x,h+t,z],[u,h+t,v],.012,ash,brushed,4)
   }
   function track(x,z,u,v,w=2.991,mat=stone,col=0xd6d2ba){
      const d=hypot(x-u,z-v),a=Math.atan2(u-x,v-z);
      const h=y-.013;
      far.panel((x+u)*.5,h-.104,(z+v)*.5,w,.208,d+.31,col,mat,0,[0,a,0]);
      bodyAt((x+u)*.5,(z+v)*.5,w,d+.3,h-.208,h,'slab',a/rad);
      s.walk.push([pt(x,z,h),pt(u,v,h)])
   }
   function tentRest(x,z,label,ax=0,bed=false,h=y){
      const dest=pt(x,z,h),angle=PI-A+ax;
      return ()=>{
        let photo=false;
        const seat=pt(x+(state.seat?.402:-.402),z,h+.062);
        const s0={kind:'isleSeat10',title:'休息',pad:true,buttons:[
          ['KeyE','起身',()=>Trips.leave(true)],['KeyC','换视角',()=>{photo=!photo;optics.reset()}],
          ['KeyR','补水',()=>Life9.service('refill')],['Space','拍照',()=>Trips.snapshot(label),'main']]};
        s0.tick=(dt,j)=>{
          const o=s0.origin,t=R8.smooth(0,.46,s0.t);
          s0.pan=clamp(s0.pan+dt*j.h,-PI,PI);s0.tilt=clamp(s0.tilt+dt*j.v,-.744,.854);
          P.x=L(o.x,seat.x,t);P.z=L(o.z,seat.z,t);P.y=L(o.y,seat.y,t);
          P.yaw=o.yaw+shortAngle(angle-o.yaw)*t+s0.pan;P.pitch=-.077+s0.tilt;
          Trips.status(label,'拖动环顾　·　C 换视角　·　空格拍照')
        };
        s0.lens=()=>photo?Trips.gaze(eye(x+1.863,h+1.916,z+2.172),eye(x,h+1,z),57):
          Trips.camera(P.x,P.y+1.237,P.z,P.yaw,P.pitch,67);
        s0.cast=t=>{
           if(!photo)return;
           const avatar=partnerModels[state.seat];
           avatar.root.visible=true;avatar.root.position.set(P.x,P.y,P.z);avatar.root.rotation.y=A-ax;avatar.pose(t,0,false,'休息')
        };
        s0.free=()=>{partnerModels[state.seat].root.visible=false};
        Trips.begin(s0)
      }
   }
   function bench(x,z,title,h=y){
      solid(x,z,2.717,.876,h,.438,walnut,ipe,'seat');
      m.panel(x,h+.742,z-.369,2.725,.62,.108,tan,oak);
      for(let i of [-1,0,1]){
        b.panel(x+i*.881,h+.501,z+.04,.862,.142,.719,cream,wool,.066);
        b.panel(x+i*.881,h+.793,z-.221,.848,.548,.196,i===0?flax:tint,wool,.081,[-.18,0,0])
      }
      shade(x,z,3.904,1.92,h);
      use(x,z+1.049,title,tentRest(x,z+.08,title,0,false,h),1.386,h)
   }
   function bed(x,z,h=y){
     solid(x,z,2.384,2.673,h,.413,walnut,ipe,'seat');
     m.panel(x,h+.529,z,2.386,.309,2.635,bone,wool,.11);
     m.panel(x,h+.687,z+.281,2.436,.127,2.151,cream,wool,.062);
     b.panel(x,h+.776,z+.771,2.479,.114,.704,tint,wool,.051);
     for(let q of S)b.panel(x+q*.562,h+.797,z-.916,1.044,.338,.667,cream,wool,.145,[-.178,0,.037*q]);
     shade(x,z,3.41,3.838,h);
     use(x,z+1.911,'坐在床沿看海',tentRest(x,z+.99,'海风小憩',0,true,h),1.444,h)
   }
   function pot(x,z,h=y,r=.483){
      nursery.pot(x,h,z,r,x>0?'palm':'fig');
      bodyAt(x,z,r*1.86,r*1.86,h,h+1.822*r,'planter');shade(x,z,4*r,4*r,h)
   }
   function tree(x,z,k){
      const u=X+c*x,v=Z+c*z,h=groundY(u,v);
      if(h<1.179)return;
      const scale=5.536+5.134*hash(k,271+n),r=scale*(.314+.109*hash(k,32));
      Canopy10.plant(foliage.add,Canopy10.frame,u,h-.119,v,scale,r,.84+.217*hash(k,73),k*2.443,
        color(n===11?0xc8dd8c:n===9?0x9cb997:0xe1e9bd,.846),color(0xdbccb5,.792),k%4,25,102,574);
      bodyAt(x,z,.061*scale,.057*scale,h-.12,h+.673*scale,'trunk');
      canopyAt(u,v,r*1.05,h+scale*.44,h+scale*1.079);
      shade(x,z,r*2.247,r*2.098,h);
      for(let j=0;j<3;j++){
         const q=k+j*TAU/3,u0=u+cos(q)*.72,v0=v+sin(q)*.728;
         const a=new T.Matrix4().makeRotationY(q).scale(new V(.84,.846,.88)).setPosition(u0,groundY(u0,v0)-.026,v0);
         foliage.add(archipelagoPlants.shrubs[(k+j)%6],archipelagoPlants.shrub,a,0xf2ecc4,0,58,false)
      }
      s.trees++
   }
   function shop(x,z,title,subtitle,id,keys,service,w=3.628){
      solid(x,z,w,.827,y,.981,tint,oak,'cabinet');
      m.panel(x,y+1.04,z,w+.09,.119,.943,bone,stone);
      label(x,y+.641,z+.424,title,subtitle,w*.583);
      const pitch=(w-.135)/keys.length;
      const goods=keys.map((key,i)=>({key,x:(i-(keys.length-1)/2)*pitch,y:1.04+.119/2,z:-.043,scale:.932,tagZ:.356}));
      // The narrow stock shelves carry smaller repeats of the tagged goods.
      for(let j=0;j<3;j++){
        const h=.857+j*.741;
        m.panel(x,y+h,z-1.337,w,.061,.419,tan,oak);
        b.panel(x,y+h-.037,z-1.154,w-.114,.018,.039,cream,light);
        for(let i=0;i<3;i++)goods.push({key:keys[(i+j)%keys.length],x:(i-1)*pitch*1.5,
           y:h+.061/2,z:-1.337,scale:.61,label:false})
      }
      bodyAt(x,z-1.337,w,.511,y,y+2.784,'cabinet');
      partial9.shopfront?.register({id,name:title,...pt(x,z),a:A,goods});
      const browse=use(x,z+1.336,title+' · 选购',()=>{
         const offset=c*(P.x-X)-x;
         const nearest=clamp(Math.round(offset/pitch+(keys.length-1)/2),0,keys.length-1);
         return partial9.shopfront?.browse(id,keys[nearest])
      },w*.5+.474);
      browse.when=()=>abs(P.y-y)<.588&&c*(P.z-Z)>z+.421&&c*(P.z-Z)<z+2.649;
      if(service){
         const [text,code]=service;
         const side=use(x+w*.5+.432,z+.663,text,()=>Life9.open('service',code),1.066);
         side.when=()=>abs(P.y-y)<.588&&c*(P.x-X)>x+w*.5-.072&&c*(P.z-Z)>z+.19
      }
   }
   function dock(){
      const f=L0;
      slab(0,f-1.989,8.373,6.526,.62,ipe,0xae8a61);
      for(let k of S){
         for(let j=0;j<3;j++)slab(k*(4.381+j*.531),f-1.467,.55,2.729,.478-j*.17,ipe,tan,.151);
         for(let q of [.514,-4.537]){
            leg(k*3.662,f+q,1.041,.211);
            b.disc(k*3.662,1.086,f+q,.145,.117,cream,light,9);
            glow(k*3.662,1.121,f+q)
         }
      }
      for(let j=0;j<7;j++){
        const h=L(.62,y,(j+1)/7);
        slab(0,f-5.53-.637*j,4.93,.666,h,ipe,j%2?tan:0xb6936e);
        b.panel(0,h+.011,f-5.241-.637*j,4.84,.019,.058,flax,brushed)
      }
      const start=f-9.686,end=8.474,d=start-end;
      slab(0,(start+end)*.5,5.339,d+.083);
      for(let k of S){
         if(d>5)fence(k*2.573,n===10?end+1.609:19.347,k*2.573,start-.102);
         for(let i=end+3.572;i<start;i+=8.99){
            lamp(k*2.383,i,y,.927);leg(k*2.384,i,y)
         }
      }
      slab(0,8.71,17.71,5.433);
      for(let k of S)lamp(k*6.273,10.441);
      label(0,y+3.398,7.533,name,story,4.571);
      for(let j of S)solid(j*2.239,7.411,.131,.16,y,3.861,walnut,ipe,'post');
      m.panel(0,y+3.388,7.42,4.742,1.267,.16,tint,oak)
   }
   dock();
   return Object.assign(s,{pt,eye,m,b,far,H:y,n,glow,shade,solid,leg,slab,use,lamp,label,track,
     bench,bed,pot,tree,fence,ground,shop,end(){far.end();m.end();b.end()}})
 }
 function menu(s){
    return ()=>Trips.pick(s.name+' · '+s.story,s.note,[
      ['开始体验',s.play,()=>s.start(),true],
      ['前往主馆','到门前自由参观。',()=>warpTo(s.id)],
      ['去码头','回到登船栈桥边。',()=>{
         const a=s.landing,p=safeSite(a.x,a.z,a.y,false,1.721,state.peer);
         if(p){place(p.x,p.z,s.yaw,0,p.y);optics.reset()}
      }]
    ])
 }
 function register(s){
   const p=s.entry;
   Trips.point(s.id,s.name+' · '+s.story,p.x,p.y,p.z,s.yaw,-.027,s.note,4.61);
   Trips.shortcuts[s.id]=menu(s);
   s.use(0,10.33,'查看'+s.name+'导览',menu(s),2.381);
   s.end()
 }

 // An open timber nave with a stone hearth. The prow extends into a
 // separate canvas terrace; neither of the sleeping tents shares its shell.
 function camp(){
    const s=make(9,'雾松屿','松火营地',-450,566,1,82,1.793,0x4c6c5a);
    const {far,m,b,H,solid,slab,label,lamp,glow,bench,tree,track,pot,zone,eye}=s;
    slab(0,0,18.869,14.37,H,ipe,0xb49371);
    const rib=(k,r,z)=>[k*(10.279-9.975*r),H+1.381+9.917*r,z];
    for(let k of S){
       far.face(rib(k,0,-8.571),rib(k,1,-8.571),rib(k,1,8.449),rib(k,0,8.449),0x4d5e58,brushed);
       for(let j=0;j<30;j++){
          const v=-8.5+j*.58;
          m.pole(rib(k,0,v),rib(k,1,v),.047,0x81928e,brushed,6)
       }
       for(let j=0;j<6;j++){
          const z=-7.421+j*3.118;
          far.pole(rib(k,0,z),rib(k,1,z),.151,walnut,oak,8);
          m.pole([k*8.736,H,z],[k*.163,H+10.581,z],.187,tan,oak,8);
          if(j%2===1)m.pole([k*8.472,H+.142,z],[k*.169,H+10.374,z],.028,cream,light,5)
       }
       solid(k*8.884,0,.159,13.746,H,2.55,0x7da5ac,shadedGlass,'glass');
       solid(k*8.87,0,.27,13.774,H,.683,ash,stone);
       solid(k*5.512,6.772,6.62,.159,H,3.02,0x809ea6,shadedGlass,'glass');
       solid(k*5.588,-6.898,6.846,.391,H,3.163,walnut,oak);
       for(let face of [6.853,-6.937]){
         const c=face>0?0x8eb6b3:0x8b7256;
         m.face([0,H+3.036,face],[k*8.67,H+3.036,face],[k*.294,H+10.922,face],[0,H+10.922,face],c,face>0?shadedGlass:oak);
         m.panel(k*4.171,H+3.061,face,8.448,.249,.257,walnut,oak);
         bodyAt(k*4.114,face,8.231,.188,H+3.027,H+10.662,'glass');
         for(let j=1;j<5;j++){
           const h=7.9-j*1.496;
           m.panel(k*j*1.617,H+3.061+h*.5,face,.149,h,.187,tan,oak)
         }
       }
       for(let j=0;j<7;j++){
         let h=H+2.537+j*1.31;
         bodyAt(k*(9.241-1.38*j),0,1.684,16.93,h-.987,h+.743,'roof')
       }
    }
    far.panel(0,H+11.277,0,.688,.289,17.442,copper,brushed);
    solid(0,-6.739,4.367,1.913,H,13.037,0x807b74,stone,'chimney',0,far);
    for(let i=0;i<17;i++)for(let j=0;j<4;j++){
       const dx=1.029*(j-1.5)+(i%2?.084:-.084);
       b.panel(dx,H+.541+i*.587,-5.792,1.006,.519,.183,i%3?0x938e85:0x736e68,stone)
    }
    solid(0,-4.928,3.652,1.491,H,.433,0x76756e,stone,'stove');
    m.panel(0,H+1.357,-5.714,2.941,1.971,.231,coal);
    for(let j of S)m.pole([j*1.039,H+.498,-5.124],[j*.752,H+.51,-4.427],.211,walnut,ipe);
    const flame=group('松火',zone,0,H+.546,-4.861),f=model(flame,false);
    for(let j=0;j<18;j++){
      const p=(j%6-2.5)*.248,h=.531+.539*hash(j,27),z=.23*sin(2.474*j);
      f.face([p-.149,.124,z],[p+.079,.017,z],[p+.153,.376,z],[p+.143*sin(j),h,z-.08],j%2?0xed9534:0xd55b29,light)
    }
    f.end();glow(0,H+1.376,-4.813,1.135);
    const skillet=group('营火烤架',zone,0,H+1.63,-4.632),pan=model(skillet,false);
    pan.disc(0,0,0,.693,.094,coal,brushed,21);
    pan.pole([.38,.021,0],[1.152,.23,0],.073,walnut,ipe,7);
    for(let j=0;j<5;j++)pan.bulb(.356*cos(j*2.479),.111,.351*sin(j*2.479),.173,.14,.158,flax,wool);
    pan.end();
    for(let k of S){
      m.pole([k*.826,H+.396,-4.734],[k*.826,H+1.678,-4.734],.037,coal,brushed,6);
      m.pole([k*.826,H+1.627,-5.188],[k*.826,H+1.627,-4.081],.037,coal,brushed,6);
      pot(k*7.418,5.27,H,.597)
    }
    m.panel(0,H+.019,1.364,6.335,.031,5.433,0x9e654e,wool);
    for(let k of S)b.panel(k*2.92,H+.044,1.364,.056,.014,5.253,flax,wool);
    bench(-5.269,.874,'炉边休息');s.shop(5.331,-3.697,'营地小食','CAMP KITCHEN','outerCamp',
      ['bread','milk','meal','coffee','berry'],['营地厨房 · 海鲜套餐','restaurant']);
    let heat=.474;
    moving.push([s,t=>{flame.scale.y=(.46+.99*heat)*(1+.187*sin(t*11)+.071*cos(15*t));skillet.rotation.x=.025*sin(t*1.93)}]);
    s.play='添柴或调小风门，保持烤架温度。';s.note='松木火塘前试一炉烤饼。营帐在左右两条木径尽头。';
    s.start=()=>{
      heat=.375;
      let baked=0,lid=false;
      const q={kind:'isleOven10',title:'雾松屿 · 松火烤饼'};
      q.buttons=[['Space','添柴',()=>{if(baked<5)heat=min(1,heat+.19)},'main'],
        ['KeyR',()=>lid?'开风门':'关风门',()=>{lid=!lid}],['KeyE','离开',()=>Trips.leave(true)]];
      q.tick=dt=>{
        if(baked<5){
          heat=max(.028,heat-dt*(lid?.328:.092));
          if(heat>=.434&&heat<=.761)baked=min(5,baked+dt);
          if(baked>=5)chime()
        }
        Trips.status(baked>=5?'烤饼出炉':Math.round(heat*200+60)+' ℃　'+baked.toFixed(1)+' / 5 秒',
          baked>=5?'已熟 · E 回营地':'炉温维持在 147 至 212 ℃。过热时关风门。',baked/5)
      };
      q.lens=()=>Trips.gaze(eye(1.355,H+3.036,-1.773),eye(0,H+1.25,-4.721),54);
      q.free=()=>{heat=.474};Trips.begin(q)
    };
    s.desk=s.use(0,-2.702,'添柴 · 松火烤饼',s.start);s.station=s.pt(0,-2.702);
    for(let [x,z,k] of [[-25,9,1],[24,9,2],[-31,-15,3],[27,-15,0]]){
       const deck=H+.07;
       slab(x,z,11.54,10.557,deck);track(x,z+4.2,x,z+7.91,2.75);
       if(z>0)track(0,z+7.91,x,z+7.91,2.75);
       else lamp(x+1.945,z+6.174);
       for(let side of S){
          let skin=k%2?0xd6c49b:0xaab9a5;
          const p=(u,h,v)=>[x+side*u,deck+h,z+v];
          far.face(p(.031,4.679,-4),p(.031,4.679,3.46),p(4.612,.205,3.46),p(4.612,.205,-4),skin,wool);
          for(let j=0;j<5;j++)m.pole(p(0,4.682,-3.94+j*1.86),p(4.67,.116,-3.94+j*1.86),.039,walnut,oak);
          for(let j=0;j<4;j++)bodyAt(x+side*(.526+j*1.143),z,1.20,7.567,deck+3.49-j*1.076,deck+4.79-j*1.076,'roof');
          far.face(p(0,4.721,-3.941),p(4.618,.081,-3.941),p(.01,.016,-3.941),p(.01,.016,-3.941),skin,wool);
          lamp(x+side*3.963,z+4.15,deck,.749)
       }
       bodyAt(x,z-3.94,9.06,.11,deck,deck+4.619,'wall');
       s.bed(x,z-1.319,deck);s.use(x,z+3.218,'营地 · 选择天色',()=>IslandClock.menu(),1.049,deck);
       m.pole([x,deck+4.672,z-4.279],[x,deck+4.672,z+4.022],.096,walnut,oak);
       b.disc(x,deck+3.363,z+3.241,.204,.336,cream,light,9);glow(x,deck+3.31,z+3.23)
    }
    for(let k of S){
       track(k*17.221,16.93,k*17.221,-20.731);
       track(k*17.221,-7.09,k*(k<0?31:27),-7.09);
       lamp(k*14.917,16.066);lamp(k*16.084,-6.3);
       tree(k*13,-11,13+k);tree(k*12,3,26+k);tree(k*19.61,-17,29+k)
    }
    track(-17.229,-20.731,17.229,-20.731);
    register(s)
 }

 // Slung sail roofs and an overwater guest room across the timber quay.
 function reef(){
    const s=make(10,'鲸沙屿','蓝湾水屋',530,568,1,26,1.918,indigo);
    const {m,b,far,H,zone,slab,solid,glow,leg,lamp,fence,track,eye}=s;
    function sail(x,z,w,d,h,reverse){
      const surface=(a,k)=>{
        const dx=(a-.5)*2,dz=(k-.5)*2;
        return [x+dx*w,H+h+1.072*dx*dx+.717*dz*dz+(reverse?-1:1)*1.41*dx*dz,z+dz*d]
      };
      for(let i=0;i<22;i++){
        const a=i/22,t=(i+1)/22;
        for(let j=0;j<11;j++){
           const v=j/11,l=(j+1)/11;
           far.face(surface(a,v),surface(t,v),surface(t,l),surface(a,l),i%9===1?foam:cream,wool);
           if(i%3===0)m.pole(surface(a,v),surface(a,l),.033,ash,brushed,5)
        }
        for(let k of [0,1])far.pole(surface(a,k),surface(t,k),.083,indigo,brushed,7)
      }
      for(let i of [0,1])for(let j of [0,1]){
         const a=surface(i,j),[u,q,v]=a;
         far.pole([u,H-.446,v],[u,q+.41,v],.144,indigo,brushed,8);
         bodyAt(u,v,.314,.314,H-.392,q+.418,'post');
         m.pole([u,H+3.22,v],surface(i?.806:.194,j?.823:.177),.061,copper,brushed);
         glow(u,q+.22,v,.603)
      }
      for(let i=0;i<5;i++)for(let j=0;j<4;j++){
         const p=surface((i+.5)/5,(j+.5)/4);
         bodyAt(p[0],p[2],2*w/5+.01,2*d/4+.01,p[1]-.466,p[1]+.713,'roof')
      }
    }
    slab(0,0,22.941,15.67,H,ipe,0xcca777);
    sail(0,0,10.467,6.932,4.787,true);
    for(let k of S){
       track(k*6.642,9.059,k*26,9.059,3.246,ipe,0xb29271);
       for(let j=0;j<5;j++)for(let d of S)leg(k*(10.57+j*3.32),9.059+1.336*d);
       fence(k*9.415,10.547,k*22.146,10.547);
       lamp(k*17.389,7.702,H,1.104);
       solid(k*10.369,0,.126,13.73,H,3.366,foam,shadedGlass,'glass');
       m.panel(k*10.37,H+3.286,0,.198,.113,13.831,cream,brushed);
       for(let i=0;i<7;i++)m.panel(k*10.341,H+1.719,-6.817+i*2.248,.17,3.397,.069,cream,brushed)
    }
    solid(0,-6.633,20.63,.226,H,3.49,indigo,brushed);
    s.shop(-5.433,-4.672,'海岸装备','OCEAN KIT','outerReef',
      ['socks','sun','goggles','sunscreen','kit']);
    s.bench(5.986,-3.86,'候潮休息');
    s.pot(8.239,-3.967);s.pot(-8.672,-3.967);
    for(let j=0;j<4;j++){
      const x=2.46+j*1.12;
      m.bulb(x,H+1.79,-6.228,.436,1.706,.137,j%2?foam:clay,wool);
      m.panel(x,H+1.74,-6.064,.058,2.95,.031,cream);
      bodyAt(x,-6.296,.817,.389,H,H+3.338,'cabinet')
    }
    // A blue-water bungalow with a stepped shingle cone, glazed
    // panoramic wall, split doors, a canopy bed and a swim ladder.
    const cx=25.46,cz=18.064;
    slab(cx,cz,16.56,20.228,H,ipe,0xbaa07a);
    for(let k of S)for(let j=0;j<4;j++)leg(cx+7.4*k,9.826+5.79*j,H,.316);
    for(let j=0;j<22;j++){
       const p=(i,r,y)=>[cx+r*cos(i*TAU/22),H+y,cz+r*sin(i*TAU/22)];
       for(let l=0;l<6;l++){
         const q=(i,t)=>p(i,8.107-t*1.271,3.636+t*.711);
         far.face(q(j,l),q(j+1,l),q(j+1,l+1),q(j,l+1),l%2?0x437588:0x406679,brushed)
       }
       m.pole(p(j,8.106,3.619),p(j,.482,7.994),.08,cream,brushed,6);
       const a=p(j,6.574,0),d=p(j+1,6.574,0);
       if(abs((a[0]+d[0])*.5-cx)<2.128)continue;
       far.face(a,d,p(j+1,6.574,3.822),p(j,6.574,3.822),sin(j*TAU/22)<-.366?0x8f7253:foam,
         sin(j*TAU/22)<-.366?ipe:shadedGlass);
       railBody([a[0],a[2]],[d[0],d[2]],.152,H,H+3.837,'glass');
       m.pole(a,p(j,6.574,4.197),.097,walnut,oak)
    }
    far.disc(cx,H+7.889,cz,.854,.307,copper,brushed,16);
    bodyAt(cx,cz,14.36,14.36,H+3.364,H+7.995,'roof');
    s.bed(cx+3.231,cz-.943);s.bench(cx-3.494,cz-.431,'水屋露台');
    s.pot(cx-1.929,cz+4.447);
    for(let k of S){
       fence(cx+7.911*k,k<0?11.661:8.661,cx+7.911*k,27.737);
       fence(cx+7.871*k,27.94,cx+1.879*k,27.94);
       lamp(cx+6.891*k,26.717);
       for(let j=0;j<7;j++){
          const v=28.329+j*.336;
          if(k===1)slab(cx,v,3.06,.343,H-(j+1)*.245,ipe,tan,.134);
          b.panel(cx+k*1.579,H-.319-j*.242,v,.132,.734,.111,ash,brushed)
       }
    }
    s.use(cx,26.04,'从水屋下海',()=>Trips.pick('浅滩阶梯','沿正前方木梯可下海游泳。',[
       ['面向海湾','按前进键沿木梯下水。',()=>{P.yaw=PI-s.angle*rad;P.pitch=-.181}],
       ['回到主馆','前往蓝湾屋门口',()=>warpTo(s.id)]
    ]));
    // Throw from the lifeguard school to a practice float outside the
    // ferry channel. Only the ring moves; the player's own position stays.
    const office=-25.82;
    slab(office,10.313,10.528,15.842);
    for(let k of S)for(let q of S)leg(office+4.721*k,10.456+7.036*q);
    sail(office,6.836,4.473,3.461,3.746,false);
    s.bench(office,5.25,'救生亭休息');
    const p=group('海上练习浮标',zone,-40.867,0,13.127),d=model(p,false);
    d.disc(0,.128,0,.729,.302,clay,plain,14);
    d.disc(0,.393,0,.336,.379,cream,plain,12);
    d.disc(0,1.626,0,.061,2.526,indigo,brushed,8);
    d.face([0,2.771,0],[1.158,2.477,0],[.019,2.217,0],[0,2.217,0],clay,wool);d.end();
    glow(-40.86,2.894,13.128);
    const ring=group('海上救生圈',zone),tr=model(ring,false);
    tr.hoop(0,0,0,.764,.128,clay,plain,'y',31);
    for(let k=0;k<4;k++)tr.panel(.768*cos(k*PI*.5),0,.768*sin(k*PI*.5),.231,.271,.234,cream,plain);
    tr.end();
    const reset=()=>{ring.position.set(-29.848,H+1.136,13.127);ring.rotation.z=-1.54};
    reset();
    m.panel(-29.876,H+.874,13.127,.145,1.736,.153,indigo,brushed);
    bodyAt(-29.876,13.127,.253,1.773,H,H+1.956,'post');
    moving.push([s,t=>{p.position.y=.083*sin(t*2.263);p.rotation.z=.056*cos(t*1.614)}]);
    s.play='调整方向和投掷力量，让救生圈套上浮标。';s.note='东侧海上救生亭开放练习。西边水屋可以下海游泳。';
    s.start=()=>{
      let aim=.226,power=46,dx=0,dz=0,start=0,inAir=false,won=false,distance=null;
      function set(a,f=0){
        if(inAir||won)return;
        aim=clamp(aim+a,-.64,.64);power=clamp(power+f,20,98);
        ring.position.set(-29.741,H+1.299,13.127+sin(aim)*3);
        ring.rotation.z=.05
      }
      const q={kind:'isleThrow10',title:'蓝湾救生亭'};
      q.buttons=[['KeyA','向左',()=>set(-.054)],['KeyD','向右',()=>set(.054)],
        ['KeyQ','减力',()=>set(0,-4)],['KeyR','加力',()=>set(0,4)],['Space','投圈',()=>{
          if(inAir||won)return;
          start=q.t;inAir=true;dx=-power*.162*cos(aim);dz=power*.162*sin(aim);distance=null
        },'main'],['KeyE','结束',()=>Trips.leave(true)]];
      q.tick=dt=>{
        if(!inAir&&!won)set(0);
        if(inAir){
          const u=clamp((q.t-start)/1.377,0,1);
          ring.position.set(-29.741+dx*u,L(H+1.299,.299,u)+9.81*1.377**2*u*(1-u)*.5,13.127+dz*u);
          ring.rotation.y=u*6.77;
          if(u===1){
            inAir=false;distance=hypot(ring.position.x+40.867,ring.position.z-13.127);
            if(distance<1.056){won=true;chime()}
          }
        }
        Trips.status(won?'成功套住浮标':'方向 '+Math.round(aim/rad)+'°　力度 '+power+'%',
          won?'救生练习完成　·　E 离开':distance!==null?'落点偏离 '+distance.toFixed(1)+' 米，调整后再来。':'调到 0° 对准浮标，改变力量控制距离。',power*.01)
      };
      q.lens=()=>Trips.gaze(eye(-27.5,8.38,19.134),eye(-35.341,2.244,13.127),65);
      q.free=reset;Trips.begin(q);set(0)
    };
    s.station=s.pt(-28.31,13.127);s.desk=s.use(-28.31,13.127,'投掷救生圈',s.start);
    s.tree(-16.538,-14.33,103);s.tree(17.216,-13.61,104);register(s)
 }

 // North inlet: a limewash windmill, a raised gabled workshop and its
 // fenced grazing meadow. Sails turn above head height even at the low tip.
 function farm(){
   const s=make(11,'青牧屿','风车与织造坊',-42,-2261,-1,53,1.786,spruce);
   const {H,far,m,b,solid,slab,track,eye,use,label,glow,lamp,tree,fence,zone}=s;
   slab(0,0,23.706,14.613,H,oak,0xb09a73);
   for(let j of S){
      solid(j*10.851,0,.344,13.619,H,4.507,0xd2c7a8,stone);
      solid(j*6.515,6.607,8.417,.154,H,3.921,0xa6bdba,shadedGlass,'glass');
      solid(j*6.559,6.694,8.382,.177,H,.842,0x899396,stone);
      far.face([j*12.382,H+4.677,-7.789],[j*12.382,H+4.677,7.728],[0,H+8.623,7.728],[0,H+8.623,-7.789],0x8f5840,ipe);
      far.face([j*10.74,H+3.78,6.609],[j*10.74,H+5.074,6.609],[0,H+8.586,6.609],[0,H+3.78,6.609],spruce,ipe);
      for(let t=0;t<15;t++){
         const x=j*(.251+t*.762),h=8.231-.27*t;
         m.panel(x,H+(h+3.712)/2,6.736,.064,h-3.712,.186,cream,oak);
         if(t<13){
            const v=j*(.538+t*.914);
            bodyAt(v,0,1.064,15.394,H+7.871-.293*t,H+8.731-.293*t,'roof');
         }
      }
      for(let k=-7;k<=7;k++)m.pole([j*12.424,H+4.708,k*1.084],[0,H+8.674,k*1.084],.061,copper,oak,6);
      for(let k=-2;k<=2;k++){
         const z=k*3.089;
         m.pole([j*10.898,H+4.199,z],[0,H+8.173,z],.187,walnut,ipe,7);
         if(j<0)m.panel(0,H+4.382,z,21.821,.264,.188,tan,oak)
      }
      for(let k=0;k<6;k++){
         const x=j*(2.382+1.612*k);
         solid(x,6.722,.154,.252,H,4.32,walnut,oak,'post')
      }
      s.pot(j*9.343,4.96,H,.641)
   }
   solid(0,-6.523,21.448,.191,H,4.56,0xbda279,oak);
   solid(0,6.647,4.522,.207,H+3.806,4.077,spruce,ipe);
   for(let k=-2;k<=2;k++){
      m.disc(3.946*k,H+3.71,-.351,.029,1.267,coal,brushed,6);
      b.disc(3.946*k,H+3.191,-.351,.336,.329,copper,brushed,11);
      b.disc(3.946*k,H+3.002,-.351,.31,.06,cream,light,11);
      glow(3.946*k,H+2.915,-.35)
   }
   s.shop(6.584,-4.396,'牧场鲜市','MILK   /   FARM','outerFarm',
     ['berry','bread','milk','jam','flowers'],['牧场 · 食材篮','farmers'],4.007);
   s.bench(-6.519,-1.776,'织工休息椅');
   // Wooden handloom. The selected shuttle inserts one strip at a time.
   const yarn=[0xc46042,0x518879,0xf0cb74,0x2a5775],names=['陶红','草绿','麦黄','靛蓝'];
   const pattern=[1,2,0,3,2,1],strips=[];
   solid(0,-2.916,4.579,1.614,H,.911,walnut,ipe,'cabinet');
   for(let w of S){
      solid(2.066*w,-3.165,.223,.241,H,3.219,tan,oak,'post');
      m.panel(0,H+1.98+w*1.041,-3.213,4.182,.162,.213,tan,oak);
      m.pole([2.041*w,H+.062,-2.079],[2.047*w,H+1.818,-3.164],.081,walnut,oak)
   }
   m.panel(0,H+2.048,-3.288,3.926,2.216,.081,bone,wool);
   for(let k=0;k<58;k++)b.panel((k-28.5)*.066,H+2.02,-3.234,.016,2.013,.022,cream,wool);
   for(let i=0;i<6;i++){
     const p=group('纬线 '+(i+1),zone,0,H+1.23+i*.286,-3.185),q=model(p,false);
     q.panel(0,0,0,3.77,.276,.05,yarn[pattern[i]],wool);
     for(let j=-5;j<=5;j++)q.panel(j*.337,0,.03,.107,.102,.014,cream,wool,0,[0,0,PI*.25]);
     q.end();strips.push(p)
   }
   for(let k=0;k<4;k++){
      const x=k*.482-.71;
      b.disc(x,H+1.061,-2.412,.166,.299,yarn[k],wool,12);
      b.disc(x,H+1.222,-2.413,.184,.039,tan,oak,10)
   }
   const shuttle=group('木梭',zone,0,H+1.584,-2.681),q=model(shuttle,false);
   q.bulb(0,0,0,.457,.087,.127,copper,oak);q.end();
   s.note='谷仓里可以织一幅海岛挂毯，西边是风车，东边有牧场。';
   s.play='按图案上的颜色换线，送梭穿过经线。';
   s.start=()=>{
      let completed=0,chosen=0,last=-1,wrong=false;
      const a={kind:'isleWeave10',title:'青牧屿 · 手摇织机'};
      const set=()=>strips.forEach((g,i)=>g.visible=i<completed);
      a.buttons=[['KeyA','上一色',()=>chosen=(chosen+3)%4],['KeyD','下一色',()=>chosen=(chosen+1)%4],
       ['Space','送梭',()=>{
         if(completed===pattern.length)return;
         last=a.t;wrong=chosen!==pattern[completed];
         if(!wrong){completed++;set();chime()}
       },'main'],['KeyE','离开',()=>Trips.leave(true)]];
      a.tick=()=>{
         const done=completed===pattern.length,k=completed%2?1:-1;
         shuttle.position.x=1.273*k*(2*R8.smooth(last,last+.374,a.t)-1);
         shuttle.position.y=H+1.255+.267*completed;
         Trips.status(done?'挂毯完成':('第 '+(completed+1)+' 行 · 需要'+names[pattern[completed]]),
           done?'完成六行织纹　·　E 返回谷仓':(wrong&&a.t-last<1.2?'试试另一色　':'')+'当前线色　'+names[chosen],completed/6)
      };
      a.lens=()=>Trips.gaze(eye(.032,H+2.216,1.351),eye(0,H+1.977,-3.211),51);
      a.free=()=>{strips.forEach(g=>g.visible=true);shuttle.position.set(0,H+1.584,-2.681)};
      set();Trips.begin(a)
   };
   s.desk=use(0,-1.33,'操作织机',s.start);s.station=s.pt(0,-1.33);
   const x=-26,z=-4;
   // Change shaft diameter in four sloping stages, with timber reef battens.
   const stations=[[0,5.619],[2.1,5.469],[9.9,4.26],[14.2,3.931],[16.04,2.78],[18.063,.186]];
   for(let i=1;i<stations.length;i++){
     const [lo,u]=stations[i-1],[hi,v]=stations[i];
     for(let j=0;j<24;j++){
        const p=(k,r,h)=>[x+r*cos(TAU*k/24),H+h,z+r*sin(TAU*k/24)];
        far.face(p(j,u,lo),p(j,v,hi),p(j+1,v,hi),p(j+1,u,lo),i>=4?walnut:i===1?ash:cream,i>=4?ipe:stone)
     }
     bodyAt(x,z,u*1.834,u*1.834,H+lo,H+hi,'windmill')
   }
   const sails=group('磨坊 · 风翼',zone,x,H+10.618,z+6.052),a=model(sails);
   for(let j=0;j<4;j++){
      const angle=j*PI*.5;
      const p=(r,d,w)=>[cos(angle)*r-d*sin(angle),sin(angle)*r+d*cos(angle),w];
      a.pole(p(.182,0,0),p(8.667,0,0),.108,tan,oak);
      for(let v of [.453,1.172])a.pole(p(1.877,v,0),p(8.612,v,0),.057,walnut,oak);
      for(let k=0;k<12;k++)a.pole(p(2+.603*k,-.064,.037),p(2+.603*k,1.283,.037),.032,walnut,oak,5);
      a.face(p(1.962,0,-.033),p(8.601,0,-.033),p(8.601,1.164,-.033),p(1.962,1.164,-.033),j%2?flax:cream,wool)
   }
   a.bulb(0,0,0,.503,.49,.496,copper,brushed);
   a.end();m.pole([x,H+10.618,z],[x,H+10.618,z+5.966],.264,walnut,oak);
   let scale=.193;moving.push([s,(t,dt)=>sails.rotation.z+=dt*scale]);
   use(x,5.692,'风车 · 改变转速',()=>{scale=scale>.21?.117:.332;toast(scale>.21?'风车加速了。':'风车放慢了。')});
   track(0,15.317,x,15.317);
   track(x,15.317,x,5.477);
   track(0,15.317,13.957,15.317);track(13.957,15.317,13.957,-15.513);
   for(let k of S)fence(16.68,k*15.028,38.997,k*15.028);
   fence(38.997,-15.028,38.997,15.028);fence(16.68,-15.028,16.68,15.028);
   const lamb=[];
   for(let i=0;i<9;i++){
      const u=20.014+(i%3)*6.763+1.441*sin(i*2.77),v=-9.536+Math.floor(i/3)*9.67+.993*cos(i*1.97);
      const g=group('青牧绵羊',s.m.parent,u,1.622,v,2.565*i),r=model(g,false);
      const fleece=i%4===0?0xd2bb88:0xe7e1d0;
      r.bulb(0,.63,0,.384,.358,.607,fleece,wool);
      r.bulb(0,.622,-.519,.129,.168,.154,cream,wool);
      for(let j of S)for(let k of S){
         r.pole([.168*j,.095,.321*k],[.161*j,.567,.331*k],.053,coal,plain,6);
         r.bulb(.165*j,.472,.313*k,.121,.173,.162,fleece,wool);
         r.bulb(.168*j,.073,.327*k,.069,.069,.094,coal)
      }
      r.end();
      const head=group('低头吃草',g,0,.741,.399),e=model(head,false);
      e.bulb(0,.054,.211,.198,.234,.279,coal);
      e.bulb(0,.217,.184,.221,.152,.223,fleece,wool);
      e.bulb(0,-.084,.416,.124,.106,.098,0x695347);
      for(let k of S){
        e.bulb(.172*k,.081,.289,.037,.041,.039,0x252428);
        e.bulb(.228*k,.131,.194,.138,.044,.054,0x67584c,wool,[0,.3*k,-.314*k])
      }
      e.end();lamb.push(head);
      bodyAt(u,v,.79,1.296,1.613,2.723,'animal',i*2.565/rad)
   }
   moving.push([s,t=>{for(let [i,o] of lamb.entries())o.rotation.x=.371+.54*sin(t*1.211+i*1.781)}]);
   // West-facing dairy hatch against the pasture fence, clear of the path.
   const dairyX=16.038,dairyId='outerMilk';
   solid(dairyX,0,.682,2.456,H,.864,spruce,oak,'cabinet',.042);
   m.panel(dairyX,H+.913,0,.852,.109,2.538,cream,stone,.035);
   b.panel(dairyX-.352,H+.782,0,.034,.023,2.341,copper,brushed);
   for(let i=-6;i<=6;i++)b.panel(dairyX-.349,H+.437,.166*i,.022,.647,.043,tan,oak);
   partial9.shopfront?.register({id:dairyId,name:'青牧屿 · 鲜奶站',...s.pt(dairyX,0),a:-PI/2,
     goods:[-1,0,1].map(i=>({key:'milk',x:i*.716,y:.913+.109/2,z:-.044,scale:1.026,label:i===0,tagZ:.346}))});
   const dairy=use(14.863,0,'牧场 · 购买鲜牛奶',()=>partial9.shopfront?.browse(dairyId,'milk'),1.561);
   dairy.when=()=>abs(P.y-H)<.588&&P.x<s.hub.x+dairyX-.42;
   label(16.489,2.629,0,'牧 场','MEADOW',2.437,-PI/2);
   for(let j=0;j<5;j++){
      tree(41.163,-19.336+j*8.984,77+j);tree(-37.336,-18.612+j*9.181,69+j)
   }
   lamp(12.799,-7.92);lamp(x+1.061,8.866);register(s)
 }

 camp();reef();farm();
 for(const s of sites){
    const shape=data.districts.small[s.n],xs=shape.map(p=>p[0]),zs=shape.map(p=>p[1]);
    const sign=s.angle===180?-1:1;
    setFrame(s.hub.x,s.hub.z,s.angle);
    for(let j=0;j<448;j++){
       const x=L(min(...xs),max(...xs),hash(j+214,s.n+21)),z=L(min(...zs),max(...zs),hash(s.n*107,j+66));
       const u=(x-s.hub.x)*sign,v=(z-s.hub.z)*sign;
       if(abs(u)<55&&v> -36&&v<s.L+8||coast(x,z)>-6||R8.noise(x*.018,z*.019)<.406)continue;
       s.tree(u,v,j+73*s.n)
    }
    for(let j=0;j<6;j++)for(let k of S){
       const v=s.n===10?-16-j*4.85:s.n===11?-23-j*4.417:-33-j*7.458;
       s.tree(k*(5.034+j*4.433),v,j+(k>0?345:287))
    }
    visibility(s.zone,s.hub.x,6,s.hub.z,946)
 }
 foliage.finish();nursery.finish();frame.copy(saved);
 const g=new T.PlaneGeometry(1,1).rotateX(-PI*.5);
 const shadow=new T.InstancedMesh(g,new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false,opacity:.59}),pads.length);
 pads.forEach((v,i)=>shadow.setMatrixAt(i,v));shadow.computeBoundingSphere();root.add(shadow);
 const bloom=R8.canvasTexture(32,32,p=>{
    const g=p.createRadialGradient(16,16,0,16,16,16);
    for(let [t,a] of [[0,.89],[.286,.32],[.828,.044],[1,0]])g.addColorStop(t,'rgba(255,209,132,'+a+')');
    p.fillStyle=g;p.fillRect(0,0,32,32)
 },'离岛 · 暖灯');
 const glimmer=new T.Points(new T.BufferGeometry().setFromPoints(beacons),new T.PointsMaterial({size:1.417,
    map:bloom,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));root.add(glimmer);
 detailCallbacks.push(camera=>{
    const p=camera.position;
    light.emissiveIntensity=.226+1.644*nightMix.value;
    glimmer.visible=nightMix.value>.062;glimmer.material.opacity=nightMix.value;
    root.visible=sites.some(s=>abs(p.x-s.hub.x)<986&&abs(p.z-s.hub.z)<985)
 });
 game.tick((t,dt)=>{
   if(!root.visible)return;
   for(const [s,fn] of moving)if(s.zone.visible)fn(t,dt)
 });
 return {root,sites,byIndex}
})();
