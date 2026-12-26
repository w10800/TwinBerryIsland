// Vacant sites serve their neighbourhood until an owner starts building.
// Kiosks, benches, labels and collision shapes share a single lifecycle.
const Commons9=(()=>{
 const {model,group,ipe,oak,plain,brushed,travertine,wool,luminous}=R8;
 const wood=0xa36d42,linen=0xf4e6c9,copper=0xb28954,frame=0x304843;
 const samples=new Map(),leases=new Map(),food=['bakery','florist','farmers','cafe'];
 const names=['日出面包车','枝叶花摊','鲜果车','手冲咖啡'];
 const sub=['FRESH BAKERY','BLOOMS','BERRY PICK','COFFEE'];
 function sample(kind,style){
   const key=kind+style;if(samples.has(key))return samples.get(key);
   const root=new T.Group(),m=model(root,true),f=model(root,false),both=[-1,1],boxes=[];
   const colour=[0xad5642,0x406e59,0x386a77,0x835635][style];
   function wall(x,z,w,d,lo,hi,k='wall'){boxes.push([x,z,w,d,0,lo,hi,k])}
   function feet(x,z,w,d){
    for(let i of both)for(let j of both) {
      m.panel(x+i*(w*.5-.115),.492,z+j*(d*.5-.12),.092,.974,.092,frame,brushed);
      f.panel(x+i*(w*.5-.115),.086,z+j*(d*.5-.12),.131,.172,.131,copper,brushed)
    }
   }
   function canopy(x,z,w,d,y,n){
    for(let s of both)for(let k of both){
      const u=x+s*(w*.5-.31),v=z+k*(d*.5-.31);
      m.pole([u,.017,v],[u,y-.31,v],.061,frame,brushed,10);
      m.disc(u,.13,v,.152,.26,wood,ipe,10);wall(u,v,.175,.175,0,y-.242,'post')
    }
    for(let j=0;j<n;j++){
      const tint=j%2?linen:colour;
      const node=(a,b)=>[x+w*(a/n-.5),y-.417*abs(b)-.047*sin(abs(b)*PI)-.014*cos(a*.819+b*.291),z+d*b*.5];
      for(let i=0;i<10;i++){
       let a=i*.2-1;
       m.face(node(j,a),node(j,a+.2),node(j+1,a+.2),node(j+1,a),tint,wool)
      }
      for(let k of both){
        const hem=u=>{let p=node(u,k);p[1]-=.169+.041*sin(PI*(u-j));p[2]+=k*.027;return p};
        for(let b=0;b<3;b++){
          const a=j+b/3,h=a+1/3;
          m.face(node(a,k),node(h,k),hem(h),hem(a),tint,wool)
        }
      }
    }
    for(let k of both)m.pole([x-w/2+.05,y-.467,z+k*(d*.5-.22)],[x+w/2-.05,y-.467,z+k*(d*.5-.22)],.045,copper,brushed,9);
    wall(x,z,w-.018,d-.06,y-.574,y+.025,'roof');
    for(let i=-2;i<=2;i++){
      const u=x+i*w*.163,v=z-d*.39;
      m.pole([u,y-.271,v],[u,y-.684,v],.011,frame,plain,5);
      m.disc(u,y-.698,v,.059,.12,copper,brushed,8);
      m.bulb(u,y-.778,v,.061,.087,.061,0xffeaa4,luminous)
    }
   }
   function bottle(x,y,z,h,shade){
    f.disc(x,y+h*.39,z,.141*h,h*.74,shade,brushed,10);
    f.disc(x,y+h*.863,z,h*.079,h*.274,shade,brushed,9);
    f.disc(x,y+h*.498,z,h*.144,h*.285,linen,plain,10);
    f.disc(x,y+h,z,.092*h,.053*h,copper,plain,10)
   }
   function produce(x,y,z,i){
    f.panel(x,y+.057,z,.763,.112,.511,wood,oak);
    for(let k of both)f.panel(x,y+.123,z+.261*k,.786,.141,.039,0xcd9a68,oak);
    const shades=[0xb54547,0x8275aa,0xe7bd58,0x779640];
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){
      const X=x-.27+j*.182+.009*sin(k),Z=z-.17+k*.177;
      f.bulb(X,y+.181+.013*cos(j+k),Z,.084,.092,.083,shades[i%4]);
      f.bulb(X+.031,y+.277,Z,.053,.013,.031,0x58824a,plain,[0,.11*j,.23])
    }
   }
   if(kind==='shop'){
    canopy(0,0,4.68,3.294,3.393,17);
    for(let k of both){
      for(let a of both){
       const x=1.373*k,z=.571*a;
       m.hoop(x,.336,z,.302,.043,0x334441,brushed,'z',18);
       f.pole([x,.336,z-.056],[x,.336,z+.057],.069,copper,brushed,10);
       for(let j=0;j<6;j++)f.pole([x,.336,z],[x+cos(j*1.047)*.293,.336+sin(j*1.047)*.293,z],.014,wood,oak,5)
      }
    }
    m.panel(0,.744,0,3.484,.74,1.021,colour,oak);
    for(let j=-13;j<=13;j++)f.panel(j*.123,.701,.518,.062,.645,.041,wood,oak);
    m.panel(0,1.1,0,3.681,.125,1.212,linen,travertine,.032);
    m.panel(0,.765,.569,1.956,.477,.036,colour,brushed);
    wall(0,0,3.711,1.284,.03,1.62,'cart');
    if(style===0){
      for(let row=0;row<2;row++)for(let i=0;i<7;i++){
        let X=.362*i-1.471,Z=row*.446-.234;
        f.bulb(X,1.264,Z,.127,.084,.24,0xd39548,plain,[0,-.173,0]);
        for(let j=-1;j<=1;j++)f.panel(X+.012,1.34,Z+.082*j,.129,.014,.024,0xf6d194,plain,0,[0,.36,0])
      }
    }else if(style===1){
     for(let i=0;i<5;i++){
       const x=-1.27+i*.451;
       f.disc(x,1.333,.064,.144,.346,0x839785,brushed,9);
       for(let j=0;j<8;j++){
        const xx=x+.204*cos(j*2.4),h=1.762+.112*sin(j*3.02),z=.048+.172*sin(2.413*j);
        f.pole([x,1.379,.032],[xx,h,z],.013,0x407844,plain,5);
        f.bulb(xx,h,z,.086,.062,.088,[0xd86775,0xe49463,0xf2e7c2][(i+j)%3])
       }
     }
    }else if(style===2)for(let k=0;k<3;k++)produce(-1.286+k*.81,1.162,.008,k);
    else{
      m.panel(-1.092,1.45,-.124,.892,.572,.532,0x495757,brushed,.044);
      m.panel(-1.097,1.424,.152,.786,.313,.02,0x292c32,brushed);
      for(let k of both)f.pole([-1.08+.172*k,1.506,.216],[-1.08+.172*k,1.413,.233],.035,copper,brushed);
      for(let j=0;j<4;j++)bottle(-.426+j*.232,1.176,.083,.41,[0x9f3e34,0xc48d3b,0x297061,0x577897][j])
    }
    m.panel(1.39,1.303,.112,.451,.273,.154,frame,brushed,.034,[-.261,0,0]);
    m.panel(1.389,1.319,.199,.397,.215,.019,0x97b7a7,plain,0,[-.261,0,0]);
    m.panel(0,2.46,-.732,2.039,.622,.086,colour,plain)
   }else if(kind==='factory'){
    canopy(0,0,5.92,4.29,3.574,15);
    feet(0,.088,4.051,1.253);
    m.panel(0,1.029,.088,4.244,.148,1.318,wood,ipe,.028);
    wall(0,.088,4.19,1.319,0,1.353,'worktable');
    for(let j=0;j<3;j++)produce(-1.452+j*.832,1.105,.141,j);
    for(let j=0;j<4;j++)for(let u=0;u<2;u++)bottle(.704+j*.257,1.106,u*.339-.071,.414+.049*cos(j),0x49807c);
    for(let n of both){
     m.panel(1.222*n,.327,-1.276,1.87,.643,.761,0xb48955,ipe);
     for(let i=0;i<4;i++)f.panel(1.222*n,.138+i*.151,-.874,1.89,.102,.034,0xbd915c,oak);
     wall(1.222*n,-1.276,1.912,.772,0,.661,'crate')
    }
    m.panel(0,2.317,-1.64,2.681,.772,.072,colour,plain)
   }else{
    canopy(0,0,5.68,4.1,3.69,14);
    for(let k of both){
      const z=k*.92;
      for(let j of both)m.panel(j*.98,.211,z,.182,.423,.419,frame,brushed);
      for(let j=-1;j<=1;j++)m.panel(0,.44,z+j*.167,2.976,.106,.153,wood,oak);
      wall(0,z,3,.49,0,.51,'seat')
    }
    m.panel(0,.734,0,3.478,.137,1.027,0xbc895d,oak,.03);
    for(let a of both)m.panel(a*1.07,.338,0,.171,.683,.748,frame,brushed);
    wall(0,0,3.46,1.1,0,.83,'table');
    for(let j of both){
      m.disc(1.067*j,.827,.233,.151,.033,0xf5eee0,plain,20);
      m.disc(1.067*j,.911,.233,.093,.167,colour,plain,12);
      m.disc(1.067*j,1.001,.233,.076,.004,0x67412d,plain,16)
    }
    m.panel(.2,.819,.012,.551,.057,.413,linen,wool,0,[0,.37,0]);
    m.panel(0,2.402,-1.608,2.56,.625,.08,frame,plain)
   }
   m.end();f.end();
   let design={root,boxes};samples.set(key,design);return design
 }
 function install(s){
   const number=+s.id[2],style=(number+1)%4,key=s.id;
   const dx=(number%2?1:-1)*(s.kind==='shop'?5.341:6.49),dz=number%3?4.147:1.361;
   const {root,boxes}=sample(s.kind,style);
   const node=group('共用场地 '+s.id,s.empty,dx,0,dz);
   const copy=root.clone(true);node.add(copy);
   const p=s.pos(dx,dz,0);
   R8.visibility(node,p.x,p.y,p.z,195);
   const name=s.kind==='shop'?names[style]:s.kind==='house'?'风铃花园 · 休憩':'工坊 · 备料台';
   const desc=s.kind==='shop'?sub[style]:s.kind==='house'?'GARDEN   /   PICNIC':'ISLAND   WORKS';
   R8.plaque(node,0,s.kind==='shop'?2.46:s.kind==='house'?2.406:2.319,s.kind==='shop'?-.67:s.kind==='house'?-1.55:-1.585,name,desc,s.kind==='shop'?2:2.45,0,{bg:'#284b41'});
   const pt=s.pos(dx,dz+1.937);
   const present=()=>!Land9.current(key);
   R8.action(pt.x,pt.y,pt.z,2.241,name,()=>{
      if(s.kind==='shop'){Life9.service(food[style]);return}
      if(s.kind==='factory'){
        Trips.pick('周转备料台','为工坊整理木材与瓶罐，或在这里申请一处自己的工坊。',[
          ['整理瓶罐与木材','出力轮值，领取岛币、木料与玻璃。',()=>Life9.award('workshop')],
          ['采购原料','选购木材、玻璃、海盐或椰油。',()=>Life9.open('store',{id:'market',category:'supply'})],
          ['查看地块','保留原料，进入自己的建造计划。',()=>Life9.parcel(key)]
        ]);return
      }
      const sess={title:'花园茶座',kind:'rest9',buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],['Space','留影',()=>Trips.snapshot('风铃花园')]]};
      sess.lens=t=>Trips.camera(p.x,p.y+1.244+.005*sin(t),p.z+.922*s.f,(s.f>0?PI:0)+sess.pan,-.059+sess.tilt,64);
      sess.tick=()=>Trips.status('风铃庭院','喝一口水，拖动环顾街区。');
      Trips.begin(sess);Life9.pay('refill')
   },present,1.68);
   return {key,s,boxes,p,pt,undo:[]}
 }
 for(const s of Land9.slots)leases.set(s.id,install(s));
 function sync(){
   for(let entry of leases.values()){
     const {s,p,boxes,undo}=entry;
     if(Land9.current(s.id)){
       if(undo.length)for(const dispose of undo.splice(0))dispose();
       continue
     }
     if(undo.length)continue;
     for(const [x,z,w,d,a,b,k] of boxes){
       undo.push(liveBlock(p.x+x*s.f,p.z+z*s.f,w,d,0,p.y+a,p.y+b,k))
     }
     if(abs(P.x-p.x)<3.6&&abs(P.z-p.z)<3.2&&P.y<p.y+3.622&&solidAtFoot(P.x,P.z,P.y,.27,1.82,false)){
       const safe=safeSite(s.base.x,s.base.z,s.base.y,false,3.14,state.peer);
       if(safe)place(safe.x,safe.z,s.f===1?0:PI,.02,safe.y)
     }
   }
 }
 function top(x,z){
   if(x<205||z> -225)return 0;
   for(let o of leases.values())if(o.undo.length&&abs(o.p.x-x)<8.3&&abs(o.p.z-z)<7.43)return 5.53;
   return 0
 }
 Citizen.on(sync);
 return {leases,top}
})();
partial9.commons=Commons9;
