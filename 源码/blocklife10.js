// 榕荫里 · Walk-up services and a family putting green. Coordinates are in
// metres and the entrances face south. All sales go through the normal ledger.
const BlockLife10=(()=>{
 'use strict';
 const {group,model,visibility,hash,lerp,smooth,phong,ipe,wool,brushed,plain,luminous}=R8;
 const root=group('榕荫里 · 日用与休闲'),saved=frame.clone();
 setFrame();
 const shell=0xeee8dc,chalk=0xfaf6e9,deep=0x1a4d47,sage=0x788e81,mist=0xb3c8bc,brass=0xbf9f77,
     slate=0x344545,copper=0xa9754d,peach=0xd99d70,honey=0xecc47f,leafy=0x557557,rose=0xc36e5d;
 const y=1.778,homes=Quarters9.homes,items=Citizen.catalog.items,sites=[],actions=[],pods=[];
 const warm=phong('邻里 · 檐下暖光',0xffffff,40,0x453524,{vertexColors:true,emissive:0xffd78c});
 const glass=phong('邻里 · 低反射冷柜',0xffffff,123,0xa4c7d0,{transparent:true,opacity:.182,vertexColors:true,depthWrite:false});
 const stone=R8.finish('邻里 · 浅石',islandTextures.stone,[.299,.331,.347],3.49,.052,22,0x2a2a24,.863);
 const wood=R8.finish('邻里 · 白橡',islandTextures.wood,[.863,.217,.442],5.269,.073,33,0x332921,.644);
 const grass=R8.finish('邻里 · 剪绒草',islandTextures.grass,[.381,.297,.276],5.9,.114,13,0x111918,.72);
 const sedge=landscapeGroup('榕荫里 · 兰草与蕨');
 const shade=R8.canvasTexture(64,64,p=>{
   const g=p.createRadialGradient(32,32,0,32,32,32);
   for(let [r,a]of [[0,.594],[.59,.294],[1,0]])g.addColorStop(r,'rgba(26,38,22,'+a+')');
   p.fillStyle=g;p.fillRect(0,0,64,64)
 },'街角花园 · 接触阴影');
 const shadowMaterial=new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.86,depthWrite:false});
 const nights=[],spots=[];
 glass.customProgramCacheKey=()=>'hood-kiosk-10';
 glass.onBeforeCompile=s=>{
   s.uniforms.bcNight=nightMix;
   s.fragmentShader='uniform float bcNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 angle=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float fresnel=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
    vec3 tint=mix(vec3(.061,.131,.113),vec3(.412,.49,.55),smoothstep(-.25,.371,angle.y));
    outgoingLight=mix(outgoingLight,tint*(1.-.63*bcNight),.46+.29*fresnel);
    diffuseColor.a+=.34*fresnel;
    #include <opaque_fragment>`)
 };
 function plot(name,x,z,wide=120,close=52){
   const obj=visibility(group(name,root,x,y,z),x,y+2,z,wide);
   const detail=visibility(group('近景 · '+name,obj),x,y+2,z,close);
   const a=model(obj),b=model(detail,false);
   const pt=(u,v,h=0)=>({x:x+u,y:y+h,z:z+v});
   function body(u,v,w,d,lo,h,kind='wall',yaw=0){bodyAt(x+u,z+v,w,d,y+lo,y+h,kind,yaw/rad)}
   function block(u,v,w,d,lo,h,c,m=plain,kind='wall',r=0){
     body(u,v,w,d,lo,h,kind);
     a.panel(u,(lo+h)/2,v,w,h-lo,d,c,m,r)
   }
   function floor(u,v,w,d,h=.0,mat=stone,c=shell){
     block(u,v,w,d,min(-.129,h-.139),h,c,mat,'slab')
   }
   function dark(u,v,w,d,h=0){
     const tr=new T.Matrix4().makeScale(w,1,d).setPosition(x+u,y+h+.014,z+v);
     spots.push(tr)
   }
   function lamp(u,h,v,intensity=.411){
     const p=pt(u,v,h);
     Skyline9.lamp(p.x,p.y,p.z,intensity,.157,.91);
     recorded.accents.push([p.x,p.y,p.z,2.58,intensity]);
     nights.push(new V(p.x,p.y,p.z))
   }
   function act(u,v,r,title,fn,h=0,weight=.326){
     const p=pt(u,v,h);
     const e=R8.action(p.x,p.y,p.z,r,title,fn,()=>abs(P.y-p.y)<.631,weight);
     actions.push(e);return e
   }
   function mark(id,title,u,v,yaw,pitch,note,fn){
     const p=pt(u,v);
     Trips.point(id,title,p.x,id==='hoodPutt'?y-.069:p.y,p.z,yaw,pitch,note,2.61);
     Trips.shortcuts[id]=fn;sites.push(id)
   }
   function end(){a.end();b.end()}
   return {a,b,obj,detail,x,z,pt,block,body,floor,dark,lamp,act,mark,end}
 }
 const corner=plot('林下便民坊',558.4,-532.36,162,57);
 const square=plot('云石亲子花园',527,-705.3,158,68);
 const S=[-1,1];
 // These two outer skins have different depths. Refrigerated display doors
 // remain on the original close-range material, independent of sun direction.
 const glazing=phong('邻里 · 遮阳外窗',0xffffff,96,0xadc1c7,{transparent:true,opacity:.211,vertexColors:true,depthWrite:false});
 function exterior(q,x,z,rx,rz,high){
   return typeof Veranda10==='undefined'?glazing:Veranda10.glass(glazing,{x:q.x+x,z:q.z+z,rx,rz,angle:0,low:y,high:y+high})
 }
 function print(m,x,h,z,title,sub,w,bg='#244e46',yaw=0){
   return R8.plaque(m.parent,x,h,z,title,sub,w,yaw,{bg,ink:'#fcf7e8',rim:'#d3bf94'})
 }
 function arch(m,x,z,k,w,d,h,c){
   const len=.154;
   for(let j=0;j<15;j++){
     const at=(u,s,y)=>[x+(u/15-.5)*w,k+y-h*sin(PI*u/15),z+d*s];
     m.face(at(j,0,0),at(j,1,0),at(j+1,1,0),at(j+1,0,0),c,wool);
     m.face(at(j,1,0),at(j,1,-len),at(j+1,1,-len),at(j+1,1,0),c,wool)
   }
 }
 function bench(q,x,z,dir,label){
   const {a,b,body,act,pt,dark}=q;
   a.panel(x,.238,z,3.183,.339,.864,0x8a735b,wood,.032);
   a.panel(x,.671,z-dir*.356,3.128,.733,.158,deep,wood,.071);
   for(let t of [-1,0,1]){
     b.panel(x+t*.979,.469,z+.039*dir,.963,.161,.714,shell,wool,.077);
     b.panel(x+t*.979,.757,z-.169*dir,.941,.568,.197,t===0?mist:sage,wool,.091,[-.148*dir,0,.022*t])
   }
   for(let t of S)b.panel(x+t*1.242,.697,z+.093*dir,.431,.397,.208,t>0?peach:deep,wool,.076,[-.264*dir,t*.114,0]);
   body(x,z,3.17,.924,0,1.044,'seat');dark(x,z,4.38,1.69);
   act(x,z+dir*1.061,1.38,label,()=>{
     const site=pt(x+(state.seat?.463:-.463),z+.113*dir,.072);
     let ext=false;
     const s={kind:'blockBench',title:'休息',pad:true,
       buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],['KeyC','切换视角',()=>{ext=!ext;optics.reset()}],
        ['KeyR','饮水',()=>Life9.service('refill')],['Space','合影',()=>Trips.snapshot(label)]]};
     s.tick=(dt,j)=>{
       const k=smooth(0,.487,s.t),o=s.origin;
       P.x=lerp(o.x,site.x,k);P.y=lerp(o.y,site.y,k);P.z=lerp(o.z,site.z,k);
       s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-.879,.714);
       P.yaw=o.yaw+shortAngle((dir>0?PI:0)-o.yaw)*k+s.pan;P.pitch=-.064+s.tilt;
       Trips.status(label,'拖动看街景　·　空格合影　·　E 起身')
     };
     s.lens=()=>ext?Trips.gaze(new V(site.x-1.65,y+1.76,site.z+2.448*dir),new V(site.x,y+1.04,site.z),58):
        Trips.camera(P.x,P.y+1.274,P.z,P.yaw,P.pitch,68);
     s.cast=t=>{if(ext){const person=partnerModels[state.seat];person.root.visible=true;
       person.root.position.set(P.x,P.y,P.z);person.root.rotation.set(0,PI-P.yaw,0);person.pose(t,0,false,'休息')}};
     s.free=()=>{partnerModels[state.seat].root.visible=false};
     Trips.begin(s)
   })
 }


 // The curb pockets borrow existing plant meshes. Staggering the varieties,
 // scale and frond tilt keeps the leaves soft in the foreground with no solid
 // proxy crowns along the walking route.
 function planting(q,x,z,w,d,high=.47){
   const {block,a,b,dark,pt}=q;
   block(x,z,w,d,.012,high,0xc0baad,stone,'planter',.033);
   a.panel(x,high+.017,z,w+.066,.058,d+.069,shell,stone);
   a.panel(x,high+.055,z,w-.117,.038,d-.116,0x624e3e,plain);
   dark(x,z,w+.734,d+.842);
   const n=Math.ceil(max(w,d)/.626);
   for(let i=0;i<n;i++){
     const f=(i+.5)/n-.5,k=hash(i+Math.round(w*73),Math.floor(q.x+z*27)),t=(k-.5)*min(w,d)*.433;
     const u=x+(w>d?f*w*.874:t),v=z+(w>d?t:f*d*.874);
     const p=pt(u,v,high+.063),scale=.448+k*.458;
     const pose=new T.Matrix4().makeRotationY(k*TAU).scale(new V(scale,.886*scale,scale)).setPosition(p.x,p.y,p.z);
     sedge.add(archipelagoPlants.shrubs[[4,3,1,5][i%4]],archipelagoPlants.shrub,pose,0xfaf7e1,0,45,false);
     if(i%4===2)nursery.fern(p.x,p.y,p.z,.661+k*.41,i*2.411,i%4);
     if(i%3===0)for(let j=0;j<4;j++){
       let r=1.657*j+k,h=high+.396+.229*hash(i,j),xx=u+.18*cos(r),zz=v+.251*sin(r);
       b.pole([u,high+.028,v],[xx,h,zz],.008,leafy,plain,4);
       for(let j=0;j<5;j++){
         const angle=j*TAU/5,dx=.092*cos(angle),dz=.092*sin(angle);
         b.face([xx,h,zz],[xx+dx*.69-dz*.46,h+.027,zz+dz*.69+dx*.46],[xx+dx,h+.071,zz+dz],
               [xx+dx*.69+dz*.46,h+.027,zz+dz*.69-dx*.46],i%2?chalk:0xe7a88c)
       }
     }
   }
 }
 function pot(q,x,z,r,plant='fig'){
   const p=q.pt(x,z,.009);
   nursery.pot(p.x,p.y,p.z,r,plant);
   q.body(x,z,r*1.776,r*1.776,0,r*1.692,'planter');
   q.dark(x,z,4*r,4*r)
 }
 function shadeDeck(q,x,z,w,d,top){
    const {a,b,block,lamp}=q;
    for(let s of S){
      const X=x+s*(w/2-.332);
      for(let k of S){
        const Z=z+k*(d/2-.321);
        block(X,Z,.248,.249,-.01,top-.119,0x9c9d93,brushed,'post');
        a.panel(X,.24,Z,.297,.494,.313,0xdad9cf,stone);
        b.panel(X,.491,Z,.303,.033,.33,0x696e64,brushed);
        b.panel(X,top-.219,Z,.318,.171,.334,0x837968,brushed)
      }
      a.panel(X,top-.063,z,.253,.27,d+.197,slate,brushed);
      a.panel(x,top-.051,z+s*(d/2-.321),w+.338,.226,.216,0xddd8cf,stone);
      b.panel(x,top-.174,z+s*(d/2-.439),w-.973,.059,.123,0xa79277,wood);
      b.panel(x,top-.183,z+s*(d/2-.516),w-1.147,.021,.063,0xffe7b7,warm)
    }
    const n=Math.ceil(w/.386);
    for(let i=0;i<=n;i++)a.panel(x+w*(i/n-.5),top+.154,z,.093,.211,d+.452,0xb5a18a,wood);
    q.body(x,z,w+.283,d+.433,top-.394,top+.273,'roof');
    for(let i=0;i<4;i++)arch(a,x+(i-1.5)*w*.25,z-d*.5+.074,top+.034,w*.241,d-.145,.37,i%3===1?sage:chalk);
    for(let s of S){
      const u=x+s*(w/2-.332);
      b.panel(u,1.823,z+d/2-.193,.078,.976,.045,0x75796b,brushed);
      b.panel(u,1.835,z+d/2-.169,.035,.902,.013,0xffeed7,warm);
      lamp(u,1.947,z+d/2-.128,.311)
    }
    lamp(x,top-.341,z+d/2-.624,.366)
 }
 function bottle(m,x,z,h,co,variant=0){
    const H=variant?.252:.296,r=variant?.07:.057;
    m.disc(x,h+H*.5,z,r,H,co,plain,10);
    m.disc(x,h+H*.554,z,r+.003,H*.511,shell,wool,10);
    m.disc(x,h+H+.024,z,r*.62,.049,variant?co:deep,plain,9);
    m.panel(x,h+H*.56,z+r+.005,r*.76,.029,.007,co)
 }
 function bollard(q,x,z,h=3.361){
   q.block(x,z,.104,.104,0,h,slate,brushed,'post');
   q.a.disc(x,h-.196,z,.177,.472,0xffe6ba,warm,14);
   q.a.disc(x,h+.071,z,.256,.065,slate,brushed,16);
   q.a.disc(x,h-.459,z,.194,.073,brass,brushed,16);
   q.lamp(x,h-.201,z)
 }


 const food=['meal','milk','berry','juice','bread','bun','water'];
 let catalogReady=false;
 function foodPage(){
   const {line,block,me,button,tx,row,note,inventory}=Life9;
   const p=me();
   let html=note('每次领取一份。确认价格后点取餐，餐品会放进你的背包。');
   html+=block('今天的便当与鲜食','钱包 '+p.cash+' 岛币');
   for(let i=0;i<food.length;i++){
     const id=food[i],item=items[id];
     const desc=['热食柜','冷藏柜','冷藏柜','冷藏柜','常温柜','常温柜','冷藏柜'][i];
     html+=line(item.name,desc+' · 背包已有 '+inventory(id)+' 份',
       button('取餐 · '+item.price+' 岛币',async()=>{
         await tx('buy',{item:id,qty:1},()=>{
           closeSheet();chime();pantryLight.until=performance.now()+3600
         })
       },'pay9','','data-pickup10="'+id+'"'))
   }
   html+=row(button('查看背包',()=>Life9.open('bag'))+button('去邻里食堂',()=>warpTo('hoodTable')));
   return {title:'榕荫里 · 鲜食自提',html,tab:'bag'}
 }
 function pantry(){
    if(!catalogReady){Life9.page('pantry10',foodPage);catalogReady=true}
    Life9.open('pantry10')
 }
 function parcel(){
   const luggage=Object.values(Citizen.profile?.luggage||{}).reduce((a,n)=>a+n,0);
   Trips.pick('街坊寄取处',luggage?'寄存柜里还有 '+luggage+' 件随身物品。':'同一账户可在各处寄存柜取件。寄存按单收费，取回免费。',[
     ['寄存或取回','寄存一单 5 岛币，取件免费。',()=>Life9.open('luggage'),true],
     ['买一张明信片，写给未来的自己','领取、投递或翻读自己的岛上邮戳。',()=>Life9.service('post')],
     ['查看背包','整理已取回的物品。',()=>Life9.open('bag')]
   ])
 }
 function neighborhood(h){
    Trips.pick(h.name+' · 大堂旁服务柜','寄存物品可跨楼取回。鲜食按标价购买，补水免费。',[
      ['便当与鲜食','查看冷藏柜和早餐。',pantry,true],
      ['行李与邮戳','寄存、取件或写明信片。',parcel],
      ['水壶补给','免费补水。',()=>Life9.service('refill')],
      ['门牌簿','查看楼层与附近公寓。',()=>Quarters9.directory(h.id)],
      ['去亲子推杆园','三洞练习，可以和同伴比总杆数。',()=>warpTo('hoodPutt')]
    ])
 }
 const pantryLight={until:0},signals=[];
 function cabinets(q,x,z,small=false){
    const n=small?3:7,w=n*.588+.128,h=small?2.081:2.297;
    q.block(x,z,w,.683,.035,h,slate,brushed,'cabinet',.026);
    const a=q.a,b=q.b;
    for(let i=0;i<n;i++){
      const X=x+(i-(n-1)/2)*.588;
      const col=small?(i?0xd1d5cf:0xe4e3db):(i+q.x)%3<1?mist:i%2?sage:0xddd8c8;
      if(i===Math.floor(n/2)){
        a.panel(X,h*.597,z+.357,.537,h*.683,.041,deep,brushed);
        b.panel(X,h*.694,z+.388,.398,.417,.044,slate,brushed);
        b.panel(X,h*.694,z+.417,.356,.37,.018,0x69968a,warm);
        b.panel(X,h*.694,z+.433,.242,.029,.014,chalk,luminous);
        for(let j=0;j<3;j++)for(let k=0;k<3;k++)b.panel(X+(k-1)*.068,h*.525-j*.062,z+.391,.049,.038,.024,chalk,plain);
        a.panel(X,h*.327,z+.394,.31,.047,.061,brass,brushed);
        a.panel(X,h*.156,z+.357,.544,h*.253,.041,deep,brushed);
        continue
      }
      const count=i%3===0?3:4;
      for(let j=0;j<count;j++){
        const H=(h-.184)/count,t=.122+H*(j+.5);
        a.panel(X,t,z+.363,.568,H-.023,.065,col,plain);
        b.panel(X+.214,t+.117*H,z+.406,.027,.129,.023,slate,brushed);
        b.panel(X-.18,t+.221*H,z+.409,.128,.051,.012,chalk);
        b.panel(X-.183,t+.221*H,z+.417,.094,.01,.009,slate)
      }
    }
    a.panel(x,h+.036,z,w+.179,.129,.861,deep,brushed);
    a.panel(x,h-.016,z+.427,w-.14,.039,.039,0xffe3a5,warm);
    const green=new T.Mesh(new T.BoxGeometry(.422,.047,.019),new T.MeshBasicMaterial({color:0xffc28b}));
    green.position.set(x,h*.901,z+.422);q.obj.add(green);signals.push(green);
    q.dark(x,z+.143,w+.86,1.572);
    return {w,h}
 }
 function doorKiosk(h){
    const {x,z,sign}=h.mail,q=plot(h.code+' 住户柜',x,z,92,26);
    const {a,b,block}=q;
    // Recess the locker behind a return wall on the garden side. Stone
    // rises to the main portico, leaving the straight walk to the door clear.
    block(0,-.439,2.464,.197,0,2.997,0xd5d2ca,stone,'wall');
    for(let dir of S){
      const deep=dir===sign?1.948:1.13,t=deep/2-.522;
      block(1.103*dir,t,.253,deep,0,3.003,0xe2dfd5,stone,'wall');
      b.panel(1.104*dir,.086,t,.259,.116,deep+.009,0x837d72,brushed);
      b.panel(dir*.969,1.188,.092,.022,2.284,.861,0xb49d7e,wood)
    }
    cabinets(q,0,0,true);
    block(0,.052,1.959,1.14,2.185,3.005,0xdedbd2,stone,'wall');
    a.panel(0,2.305,.621,1.924,.238,.031,0x56615d,brushed);
    print(a,0,2.305,.641,h.code+'　鲜食 · 寄取','',1.062,'#56615d');
    a.panel(0,2.169,.54,1.812,.033,.062,0xffe4ba,warm);
    // Shallow timber lining and a concealed task strip under the lintel.
    for(let i=0;i<4;i++)b.panel(sign*.956,1.423,.676+i*.198,.054,2.586,.103,0xb39a7d,wood);
    q.lamp(0,2.136,.581,.273);
    q.act(0,1.237,1.792,h.code+' · 鲜食与寄取',()=>neighborhood(h));
    q.end();pods.push({code:h.code,x,z})
 }
 function coolCase(q,x,z,width){
   const {a,b,block}=q;
   block(x,z-.281,width,.194,.124,2.381,0x738883,brushed,'cabinet');
   a.panel(x,1.32,z-.157,width-.134,2.171,.074,0xcdcbb9,plain);
   q.body(x,z+.143,width,.799,.0,2.421,'cabinet');
   for(let j=0;j<4;j++){
     const h=.269+j*.52;
     a.panel(x,h,z+.097,width,.089,.736,0xd2e1d9,brushed);
     b.panel(x,h-.053,z+.379,width-.075,.017,.057,0xe7f3e8,warm);
     const n=Math.floor((width-.097)/.269);
     for(let i=0;i<n;i++){
       const u=x+(i-(n-1)/2)*.269;
       if(j===0||j===2){
         b.panel(u,h+.136,z+.062,.251,.167,.377,j===0?0xc19763:0xf7e6c1,plain,.021);
         b.panel(u,h+.235,z+.062,.253,.034,.377,chalk,plain);
         b.panel(u,h+.15,z+.259,.109,.059,.011,i%3?deep:rose);
         if(i%3!==0)b.panel(u,h+.341,z+.061,.237,.165,.35,0xcf9859,plain)
       }else{
         bottle(b,u,z+.196,h+.044,[0xa2b9ae,0xf6ebd6,0xde9b56,0xb87c84][(i+j)%4],j===1);
         bottle(b,u,z-.021,h+.044,i%3?shell:mist)
       }
     }
   }
   for(let i=0;i<=3;i++){
     const u=x+width*(i/3-.5);
     a.panel(u,1.301,z+.49,.064,2.209,.093,slate,brushed);
     if(i<3){
       a.panel(u+width/6,1.317,z+.489,width/3-.061,2.118,.026,0xbbdbd6,glass);
       b.panel(u+.091,1.374,z+.549,.023,.731,.058,brass,brushed);
     }
   }
   a.panel(x,2.43,z+.124,width+.118,.194,.897,deep,brushed)
 }
 function cafe(){
   const q=corner,{a,b,lamp,act,floor,body,block,dark}=q;
   const X=-5.137,w=15.414,L=X-w/2,R=X+w/2,back=-7.226,front=2.614;
   const outer=exterior(q,X,-2.316,w/2,4.931,3.614);
   floor(-.131,-1.263,27.868,15.747,.0,stone,0xd8d2be);
   floor(X,3.117,w+.316,10.193,.012,stone,0xefe9d8);
   // The sandwich counter has a real 3.2 m clear entry, glazed return
   // windows and a brise-soleil that deepens at the end facing the street.
   block(X,back,w,.321,0,3.563,0x8ba79c,wood);
   for(let t of S){
      const x=X+t*(w/2-.123);
      block(x,-2.316,.059,9.854,.589,3.493,0xb5cbd4,outer,'glass');
      block(x,-2.304,.333,9.863,0,.592,shell,stone);
      for(let j=0;j<6;j++)a.panel(x,2.021,back+.127+j*1.906,.357,2.869,.092,slate,brushed);
      a.panel(x,3.354,-2.316,.374,.285,9.864,0xe4e1da,stone);
      a.panel(x,.607,-2.316,.388,.054,9.842,0x98948c,brushed);
      const u=X+t*4.631;
      block(u,front-.054,6.011,.071,.407,3.242,0xb8cdd4,outer,'glass');
      block(u,front+.038,6.04,.368,0,.413,0xe4ded1,stone);
      block(u,front+.046,6.04,.387,3.199,3.497,shell,stone);
      for(let j=0;j<=4;j++)a.panel(X+t*(1.621+j*1.52),1.823,front-.021,.089,2.839,.179,slate,brushed);
      for(let v of [.439,3.179]){
        a.panel(u,v,front-.026,6.018,.062,.185,slate,brushed);
        b.panel(u,v,front+.078,5.977,.031,.037,0x9b978d,brushed)
      }
      a.panel(X+t*1.546,1.693,front+.027,.119,3.344,.244,0xa99174,wood);
      b.panel(X+t*1.527,1.644,front+.145,.026,3.087,.041,honey,warm);
      for(let j=0;j<6;j++){
        const u=X+t*(7.531-.174*j);
        b.panel(u,1.979,front+.179,.052,3.037,.206,0x907555,wood,0,[0,t*.33,0])
      }
      const side=X+t*6.934;
      block(side,front+1.84,.296,.304,0,3.514,0x8e938b,brushed,'post');
      a.panel(side,3.329,front+1.84,.339,.242,.348,0x9d8c76,brushed);
      a.panel(side,.293,front+1.84,.31,.584,.32,0xd6cab4,stone);
   }
   block(X,-1.824,w+1.382,12.417,3.493,3.747,shell,stone,'roof');
   a.panel(X,3.647,front+1.946,w+1.208,.11,.07,brass,brushed);
   a.panel(X,3.314,front+1.837,w-.419,.241,.262,0xdad8cf,stone);
   a.panel(X,3.451,front+1.668,w-.633,.044,.076,honey,warm);
   a.panel(X,3.749,-1.893,w+.937,.129,12.174,deep,brushed);
   for(let x=-14;x<=14;x++)a.panel(X+x*.526,3.418,3.446,.083,.146,2.365,0xb6a18a,wood);
   a.panel(X,3.014,front+.621,5.574,1.082,.169,deep,brushed);
   print(a,X,3.022,front+.713,'稻 禾　·　鲜食自提','NEIGHBOURHOOD    /    KITCHEN',4.173);
   for(let i of [-1,1])lamp(X+i*2.554,3.252,front+1.858);
   // Oak shop fitting, lanterns, preparation bench, tiled splashback and handover hatch.
   const counterX=X+1.097;
   block(counterX,-3.683,7.192,1.02,.031,.981,deep,wood,'cabinet',.063);
   b.panel(counterX,1.016,-3.683,7.331,.111,1.137,chalk,stone,.041);
   for(let i=-21;i<=21;i++)b.panel(counterX+.162*i,.524,-3.161,.077,.737,.063,0xbfa887,wood);
   b.panel(counterX,.146,-3.117,6.793,.026,.039,honey,warm);
   dark(counterX,-3.685,8.648,2.404);
   block(counterX,-6.411,7.729,.893,.036,.923,0xa8987d,wood,'cabinet');
   b.panel(counterX,.964,-6.403,7.859,.087,.967,shell,stone);
   for(let i=-5;i<=5;i++){
     const x=counterX+i*.676;
     b.panel(x,.452,-5.937,.662,.846,.046,i===-2?slate:deep,wood);
     b.panel(x,.761,-5.903,.258,.029,.025,brass,brushed)
   }
   for(let i of [-1,0,1]){
     const x=counterX+i*1.984;
     a.disc(x,2.78,-3.62,.012,1.351,slate,brushed,6);
     a.disc(x,2.118,-3.62,.33,.176,0xe1ba7f,wood,15);
     b.disc(x,2.027,-3.62,.31,.024,0xffebc6,warm,16);
     lamp(x,2.014,-3.62,.335)
   }
   for(let i=0;i<3;i++){
      const x=counterX+i*1.101-.732;
      b.disc(x,1.019,-6.387,.327,.028,slate,brushed,21);
      b.disc(x,1.196,-6.392,.245,.327,i%2?mist:rose,brushed,18);
      b.disc(x,1.37,-6.39,.258,.042,shell,stone,19);
      b.disc(x,1.416,-6.39,.069,.091,slate,brushed,11);
      for(let t of S)b.panel(x+t*.289,1.208,-6.394,.149,.061,.048,slate,brushed)
   }
   for(let j=0;j<4;j++){
      for(let i=0;i<19;i++){
        b.panel(counterX+.401*(i-9),1.132+j*.281,-7.041,.396,.273,.048,
          [0xb8c8bf,0xbecac3,0xc4d3c4,0xb5c5bc][(i*3-j+8)%4],plain)
      }
   }
   for(let side of S){
      const U=counterX+side*2.941;
      b.panel(U,2.242,-6.86,1.314,.116,.376,0xc4ad87,wood);
      for(let j=0;j<4;j++){
        const x=U+j*.287-.42,h=2.31;
        b.disc(x,h+.148,-6.734,.103,.256,j%2?shell:sage,plain,12);
        b.disc(x,h+.297,-6.734,.106,.049,0xc6aa82,wood,12)
      }
   }
   b.panel(counterX,2.364,-6.597,4.372,.281,.827,slate,brushed,.029);
   b.panel(counterX,2.746,-6.81,2.471,.511,.353,0x5a6560,brushed);
   b.panel(counterX,2.198,-6.419,3.991,.027,.11,honey,warm);
   for(let j=0;j<7;j++)bottle(b,counterX+2.231+j*.181,-6.396,1.018,j%2?copper:shell);
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){
     const u=counterX-2.616+i*.609;
     b.panel(u,1.144+j*.147,-3.67,.558,.135,.362,i===2?sage:0xbf9767,plain,.023);
     b.panel(u,1.214+j*.147,-3.67,.564,.024,.379,shell,wool);
     b.panel(u,1.146+j*.147,-3.482,.197,.066,.011,chalk);
     b.panel(u,1.146+j*.147,-3.465,.106,.024,.011,deep)
   }
   b.panel(counterX+2.365,1.149,-3.68,.211,.251,.148,slate,brushed);
   b.panel(counterX+2.365,1.381,-3.68,.521,.361,.063,slate,brushed,0,[-.157,0,0]);
   b.panel(counterX+2.365,1.381,-3.64,.478,.314,.019,mist,plain,0,[-.157,0,0]);
   b.disc(counterX+.82,1.115,-3.517,.31,.069,mist,stone,19);
   for(let j=0;j<7;j++)b.bulb(counterX+.82+.153*cos(j*2.49),1.216+.049*sin(j*2.23),-3.517+.154*sin(j*2.49),.093,.083,.097,j%2?honey:rose);
   const signal=new T.Mesh(new T.BoxGeometry(.976,.069,.063),new T.MeshBasicMaterial({color:honey}));
   signal.position.set(counterX,.863,-3.12);q.obj.add(signal);pantryLight.mesh=signal;
   coolCase(q,-10.542,-6.427,3.175);
   print(b,-10.542,2.893,-6.888,'晨间冷柜','FRESH    /    MILK   +   JUICE',2.821);
   bench(q,-10.104,.76,-1,'靠窗等餐');
   planting(q,-10.422,1.732,3.923,.576,.567);
   // Separate the dining recess and the pick-up queue without fencing
   // off the 3.2 m centre aisle. The cold case is reached from the west.
   const rib=(u,v,n,length)=>{
      block(u,v,.191,length,.012,.868,deep,wood);
      b.panel(u,.902,v,.224,.079,length+.064,0xc69963,wood,.021);
      for(let j=0;j<=n;j++){
         const t=v+length*(j/n-.5);
         b.panel(u,1.907,t,.108,2.018,j%4?.038:.086,0xb38454,wood);
         if(!(j%4))b.panel(u-.054,1.7,t,.022,.438,.049,brass,brushed)
      }
      a.panel(u,2.92,v,.22,.116,length+.07,deep,wood);
      body(u,v,.192,length,.868,2.976,'partition')
   };
   rib(-2.873,1.05,16,2.683);rib(-7.513,.709,12,2.047);
   bench(q,-.688,1.739,-1,'稻禾 · 早餐小间');
   for(const side of S){
      const u=side<0?-2.029:.673,v=.557;
      a.disc(u,.075,v,.244,.083,0x785d3f,brushed,16);
      a.disc(u,.4,v,.067,.639,brass,brushed,16);
      a.disc(u,.727,v,.382,.081,0xcb9b5f,wood,28);
      b.disc(u,.766,v,.361,.019,shell,stone,28);
      body(u,v,.729,.729,.012,.779,'table');
      b.disc(u,.787,v,.196,.024,deep,plain,26);
      b.disc(u,.797,v,.175,.014,chalk,stone,26);
      for(let k=0;k<3;k++){
         const t=k*2.094;
         b.disc(u+.087*cos(t),.854,v+.087*sin(t),.067,.101,k===0?0xd0833f:0xefbc7c,plain,10);
         b.disc(u+.087*cos(t),.91,v+.087*sin(t),.068,.017,0xefce97,plain,10)
      }
      b.disc(u*.999,.863,v-.271,.065,.17,side<0?deep:0xad583b,plain,18);
      b.disc(u*.999,.948,v-.271,.057,.004,0x7b4a29,plain,18);
      a.disc(u,3.03,v,.015,.926,brass,brushed,8);
      b.disc(u,2.516,v,.269,.137,deep,wood,20);
      b.disc(u,2.445,v,.238,.014,honey,warm,20)
   }
   pot(q,1.768,1.623,.346);
   print(b,-.71,2.418,2.355,'早 餐 小 间','BREAKFAST',1.785,'#234637',PI);
   a.panel(-.71,2.861,2.423,.087,1.18,.101,brass,brushed);
   // Open shelf for named pickup boxes and insulated totes opposite the till.
   const bx=1.716;
   block(bx,-1.016,.633,3.273,.012,1.164,sage,wood,'cabinet',.026);
   b.panel(bx,1.183,-1.016,.706,.07,3.384,chalk,stone,.032);
   for(let k=0;k<5;k++){
      const v=-2.288+k*.611,h=.217+(k%3)*.064;
      b.panel(bx,1.218+h*.5,v,.327,h,.389,k%2?deep:0xc68c5c,wood,.027);
      b.panel(bx-.164,1.34,v,.009,.1,.149,chalk,plain);
      for(const s of S)b.panel(bx,1.24+h,v+s*.106,.036,.221,.026,brass,brushed);
      b.panel(bx,1.346+h,v,.036,.032,.224,brass,brushed)
   }
   act(.588,-1.276,1.168,'稻禾 · 自提架',pantry);
   act(counterX,-2.216,2.697,'领取便当和面包',pantry);
   act(-10.574,-4.836,1.851,'冷藏柜 · 牛奶与鲜果',pantry);
   act(X,4.583,2.16,'稻禾 · 查看餐牌',pantry);
   q.mark('hoodPantry','稻禾鲜食自提',X,5.854,.007,-.014,'进门可领取便当、鲜果和饮用水。东侧的廊下可寄物和写明信片。',pantry);
   planting(q,-10.671,4.977,4.142,1.372);
   planting(q,.063,4.977,4.082,1.372)
 }


 function postOffice(){
   const q=corner,{a,b,dark,act,block,floor,lamp}=q;
   const x=8.199,z=-5.48;
   const outer=exterior(q,x,-4.34,4.761,2.198,3.432);
   shadeDeck(q,x,-3.621,9.839,7.239,3.619);
   block(x,-6.644,9.584,.226,0,3.474,0xd1c8b4,stone);
   for(let i of S){
     block(x+i*4.68,-4.34,.074,4.31,.426,3.379,0xb6cbd2,outer,'glass');
     block(x+i*4.68,-4.34,.329,4.31,0,.431,0xe3e1d8,stone);
     a.panel(x+i*4.68,3.369,-4.34,.297,.242,4.41,shell,stone);
     a.panel(x+i*4.68,.46,-4.34,.321,.058,4.32,slate,brushed);
     for(let j=0;j<=3;j++)a.panel(x+i*4.664,1.659,-6.384+1.433*j,.149,3.291,.087,slate,brushed)
   }
   cabinets(q,x-.674,z);
   a.panel(x-.68,2.857,z-.078,4.87,.913,.142,deep,brushed);
   print(a,x-.679,2.864,z+.009,'榕荫里　寄取站','LETTERS   /   BAGGAGE',3.574);
   for(let h of [.579,1.312,2.047]){
      const u=x+3.086;
      a.panel(u,h,-5.492,2.123,.066,.683,0xb29670,wood);
      for(let j=0;j<3;j++){
         const v=h+.033+.18;
         b.panel(u+.647*(j-1),v,-5.463,.591,.36,.409,j===1?mist:0xbf9769,plain,.019);
         b.panel(u+.647*(j-1),v,-5.249,.093,.342,.022,0xeadaaf);
         b.panel(u+.647*(j-1)-.119,v+.059,-5.239,.148,.077,.016,chalk)
      }
   }
   q.body(x+3.036,-5.491,2.161,.814,0,2.553,'cabinet');
   for(let i of S)b.panel(x+3.077+i*1.09,1.309,-5.47,.076,2.61,.795,slate,brushed);
   // Low hand trolley with rubber tyres and a solid brass handle.
   const U=x-3.713;
   q.body(U,-4.627,.812,1.702,0,1.616,'cart');
   b.panel(U,.196,-4.627,.743,.106,1.494,slate,brushed);
   for(let s of S){
     b.panel(U+s*.261,.881,-5.313,.04,1.327,.048,slate,brushed);
     for(let j of S)b.pole([U+s*.312,.124,-4.627+j*.56],[U+s*.424,.124,-4.627+j*.56],.137,slate,brushed,10);
     b.panel(U,.422,-4.627+s*.31,.682,.368,.565,0xc7a673,wood);
     b.panel(U,.428,-4.627+s*.31,.109,.371,.569,chalk,plain)
   }
   b.panel(U,1.539,-5.308,.579,.076,.053,brass,brushed);
   dark(U,-4.61,1.54,2.179);
   const boxX=x+3.041,boxZ=-3.722;
   block(boxX,boxZ,1.239,.819,0,1.621,rose,plain,'cabinet',.087);
   a.panel(boxX,1.61,boxZ,1.365,.17,.927,copper,brushed,.067);
   b.panel(boxX,1.312,boxZ+.422,.869,.099,.054,slate,brushed);
   b.panel(boxX,1.379,boxZ+.469,.918,.068,.169,brass,brushed);
   b.panel(boxX,.65,boxZ+.421,1.063,.826,.061,0xb25441,plain,.017);
   print(b,boxX,.817,boxZ+.461,'邮　筒','POST',.982,'#9c4d38');
   act(boxX,boxZ+1.161,1.847,'写明信片 · 翻看邮戳',()=>Life9.service('post'));
   act(x-.674,z+1.52,2.19,'寄存柜 · 存放和领取',parcel);
   q.mark('hoodParcel','榕荫里寄取站',x-.643,-2.453,0,-.072,'各公寓使用同一寄存柜。红色邮筒可写旅行明信片。',parcel);
   floor(x,4.937,10.212,7.346,.008,ipe,0xb89c79);
   planting(q,x,2.013,7.843,.907,.573);
   bench(q,x-1.884,3.081,1,'花廊下坐一会儿');
   pot(q,x+3.83,3.096,.481);
   // A standing desk directly beside the postbox. Leave the lane
   // underneath its canopy clear from the lockers towards the old street.
   block(12.034,-.149,.796,1.887,0,.946,deep,wood,'table',.041);
   b.panel(12.034,.962,-.149,.886,.086,1.959,0xd6ae75,wood,.029);
   for(let j=0;j<4;j++){
      const v=-.757+.402*j,u=12.005-.034*(j%2);
      b.panel(u,1.016,v,.234,.019,.341,chalk,plain,.003);
      b.panel(u-.033,1.027,v,.142,.007,.302,[sage,mist,rose,brass][j],plain);
      b.panel(u-.046,1.033,v-.034,.069,.01,.068,honey,plain)
   }
   b.disc(12.324,1.128,-.876,.096,.246,deep,plain,18);
   for(let j=0;j<6;j++)b.disc(12.262+j*.024,1.32,-.877+.031*sin(j),.012,.267,j%2?brass:chalk,plain,7);
   act(11.075,-.122,1.027,'廊下书桌 · 写明信片',()=>Life9.service('post'));
   // A striped parasol over the reading table.
   const u=x+1.887,v=5.49;
   block(u,v,1.234,1.263,.065,.754,0xb9a27e,wood,'table',.063);
   b.disc(u,.798,v,.886,.119,chalk,stone,29);
   a.pole([u,.766,v],[u,3.42,v],.043,brass,brushed,9);
   for(let i=0;i<16;i++){
     const point=(j,r,h)=>[u+r*cos(j*PI/8),h,v+r*sin(j*PI/8)];
     const hue=i%4===0?deep:chalk;
     a.face(point(i,.062,3.346),point(i,2.044,2.745),point(i+1,2.044,2.745),point(i+1,.062,3.346),hue,wool);
     a.face(point(i,2.044,2.745),point(i,2.044,2.622),point(i+1,2.044,2.622),point(i+1,2.044,2.745),hue,wool);
     b.pole(point(i,.052,3.318),point(i,2.016,2.707),.017,0x8f754d,wood,5)
   }
   for(let s of S){
     block(u+s*1.218,v,.58,.621,.036,.53,sage,wool,'seat',.076);
     b.panel(u+s*1.449,.753,v,.137,.668,.594,deep,wood,.036);
     bottle(b,u+s*.413,v-.114,.858,s>0?shell:peach);
     b.panel(u+.093,.886,v+.541,.487,.037,.331,s>0?deep:rose,plain,.009,[0,s*.124,0])
   }
   dark(u,v,4.793,3.183);
   lamp(u,2.527,v,.542);
   bollard(q,3.738,7.421);bollard(q,12.987,7.421);
   for(let j=-1;j<=1;j++){
     const z=7.444+j*.239;
     a.panel(.169,.011,z,10.93,.021,.017,brass,brushed);
   }
   // Paving connects the pantry to the original
   // pedestrian alley to the east. The arterial crossing stays clear.
   floor(15.052,-1.611,3.848,3.234,-.076,stone,0xded9cc);
   floor(-4.498,16.246,3.706,16.196,-.074,stone,0xe3dcc8);
   for(let i=-1;i<=1;i++){
     for(let k=0;k<8;k++){
       const u=-4.498+i*1.196,v=9.497+k*1.901;
       a.panel(u,-.067,v,1.142,.015,1.815,(i+k)%3?0xe8e2d4:0xdad3c3,stone)
     }
   }
   act(-4.496,8.026,1.585,'街坊指南 · 日用服务',services,0,.406);
   block(-2.336,8.56,1.118,.182,0,1.637,deep,wood,'sign');
   const board=R8.canvasTexture(248,352,p=>{
     p.fillStyle='#204940';p.fillRect(0,0,248,352);
     p.lineWidth=1.4;p.strokeStyle='#c2aa77';p.strokeRect(6,6,236,340);
     p.textAlign='left';p.fillStyle='#fff6d8';p.font='600 32px "PingFang SC",sans-serif';
     p.fillText('街 坊 指 南',24,61);
     p.fillStyle='#dcc291';p.font='normal 16px Georgia';p.fillText('NEIGHBOURHOOD',24,88);
     for(const [j,row] of [['鲜食自提','↑'],['行李寄存','↗'],['明信片','↗']].entries()){
       p.fillRect(23,113+j*63,199,1);
       p.fillStyle='#fbefdc';p.font='500 25px "PingFang SC",sans-serif';p.fillText(row[0],24,153+j*63);
       p.fillStyle='#dcc291';p.font='normal 31px Arial';p.fillText(row[1],190,154+j*63)
     }
     p.font='normal 17px Georgia';p.fillText('BANYAN     /     01',24,319)
   },'榕荫里 · 导览');
   R8.printOn(q.detail,board,-2.336,.856,8.664,1.027,1.463);
   a.panel(-2.336,1.647,8.56,1.153,.038,.211,brass,brushed);
   a.panel(-2.336,.067,8.56,1.198,.133,.233,brass,brushed);
   q.end()
 }
 function services(){
   Trips.pick('街坊指南','领取鲜食、寄放行李、洗衣或运动。选择后可到门前。',[
    ['稻禾鲜食自提','冷藏柜与便当窗口',()=>warpTo('hoodPantry'),true],
    ['寄取站','自助寄存柜和旅行邮筒',()=>warpTo('hoodParcel')],
    ['白沫洗衣','去楼下的洗衣房',()=>warpTo('hoodLaundry')],
    ['晨光健身','器械区与运动恢复',()=>warpTo('hoodGym')],
    ['一枝花房','挑选一束花',()=>warpTo('hoodFlorist')],
    ['云石推杆园','免费三洞练习，可与同伴对杆',()=>warpTo('hoodPutt')]
   ])
 }


 const green={x:521.293,z:-705.633,width:6.177,depth:11.926,feet:y+.074,r:.096};
 const hazards=[
    {x:-1.641,z:-.881,r:.593},{x:1.789,z:1.373,r:.612}
 ];
 const holes=[{x:0,z:-4.536,start:[0,4.866],name:'直线'},{x:-1.796,z:-4.191,start:[-1.721,4.627],name:'绕花圃'},
    {x:1.697,z:-4.344,start:[1.772,4.674],name:'反弹线'}];
 let putting,putter,ball,mate,ring,flag,targets,line,shadow,partnerShadow,dots;
 const scoreKey='neighbourhoodPutt10';
 function score(){let n=Trips.book[scoreKey];return Number.isInteger(n)&&n>=3&&n<=21?n:null}
 function court(){
   const q=square,{a,b,act,block,floor,dark,lamp}=q;
   const X=green.x-q.x,Z=green.z-q.z,A=green.width*.5,B=green.depth*.5;
   // The central path remains flush from the 15-storey tower to the road.
   floor(-.016,-.217,4.092,18.837,-.087,stone,0xd1cbbf);
   floor(X+.512,Z+B+1.142,10.524,2.471,-.069,stone,shell);
   floor(X-.976,Z-6.827,10.989,1.918,-.076,stone,shell);
   floor(X,Z,green.width+.163,green.depth+.144,.074,grass,0x398363);
   for(let i=0;i<12;i++)b.panel(X,.078,Z+(i-5.5)*.977,green.width-.038,.009,.978,
       i%2?0x50976e:0x4a8c64,grass);
   const rail=.124;
   for(let s of S){
      block(X+s*A,Z,rail,green.depth+.077,.026,.219,0xb4996c,wood,'slab',.035);
      block(X,Z+s*B,green.width+.071,rail,.026,.219,0xb4996c,wood,'slab',.035);
      a.panel(X+s*(A-.093),.111,Z,.067,.094,green.depth-.113,shell,plain);
      for(let j=0;j<8;j++)b.disc(X+s*(A-.246),.091,Z+(j-3.5)*1.319,.023,.019,shell,plain,7)
   }
   for(let o of hazards){
      const u=X+o.x,v=Z+o.z;
      q.body(u,v,o.r*1.88,o.r*1.88,.081,.577,'planter');
      a.disc(u,.299,v,o.r,.423,0xcdbfa7,stone,22);
      a.disc(u,.541,v,o.r+.008,.073,shell,stone,22);
      b.disc(u,.578,v,o.r-.063,.023,0x483f2c,plain,22);
      for(let s of S){
         const p=q.pt(u+.161*s,v,.589);
         nursery.fern(p.x,p.y,p.z,.966,s*.531,s<0?2:1);
         const sc=s<0?.556:.397;
         const m=new T.Matrix4().makeRotationY(u*v+s).scale(new V(sc,.794*sc,sc)).setPosition(p.x,p.y,p.z);
         sedge.add(archipelagoPlants.shrubs[s<0?4:1],archipelagoPlants.shrub,m,0xfffcdf,0,36,false)
      }
      dark(u,v,o.r*2.813,o.r*2.906,.085);
   }
   for(let n=0;n<3;n++){
      const u=X+holes[n].start[0],v=Z+holes[n].start[1];
      b.disc(u,.094,v,.237,.017,[0xe9db9f,0xc8836b,0x648da1][n],plain,27);
      b.disc(u,.104,v,.179,.008,deep,plain,18)
   }
   planting(q,X-A-1.038,Z+1.004,1.336,8.163,.444);
   planting(q,X+A+.596,Z-1.12,.753,9.103,.377);
   for(let s of S)bollard(q,X+3.783*s,Z-B+.51,2.817);
   // Oak scoreboard and the actual pair of clubs at the entrance.
   const ix=X-3.791,iz=Z+B+.233;
   block(ix,iz,.979,.581,-.115,1.449,deep,brushed,'case',.044);
   for(let i=-2;i<=2;i++){
     const p=ix+i*.13;
     b.pole([p,.756,iz],[p+.14*i,1.876+.019*i,iz-.037],.013,brass,brushed,7);
     b.panel(p+.14*i,1.918+.019*i,iz-.034,.231,.077,.082,i%2?shell:peach,brushed,.033)
   }
   a.panel(ix,.881,iz+.318,1.17,.575,.049,deep,wood);
   print(a,ix,.89,iz+.349,'借 杆','P U T T',1.061);
   act(X,Z+B+1.128,1.712,'三洞推杆 · 开始比赛',choosePutt,-.069,.751);
   act(ix,iz+1.049,1.451,'推杆园 · 规则与成绩',choosePutt,-.069,.612);
   q.mark('hoodPutt','云石三洞推杆园',X,Z+B+1.124,0,-.193,'在发球点按 E 开始。拖动或轻点球场瞄准，两人可比总杆数。',choosePutt);
   // A second, roofed space for families waits on the other side of the path.
   const px=6.12,pz=-3.712;
   floor(px,.073,7.392,15.517,-.029,stone,0xe4ddcd);
   floor(px,pz,7.176,7.208,.013,ipe,0xbda07a);
   shadeDeck(q,px,pz,6.416,5.683,3.29);
   bench(q,px,-5.116,1,'在亲子廊下看球');
   pot(q,px-2.348,-5.141,.448,'palm');
   planting(q,px,-6.527,5.957,.877,.425);
   const u=px+2.401,v=-2.833;
   block(u,v,1.074,.872,.013,1.672,0x51736a,brushed,'cabinet',.089);
   b.panel(u,1.128,v+.451,.78,.868,.089,slate,brushed,.044);
   b.panel(u,.853,v+.593,.649,.031,.318,brass,brushed);
   b.disc(u+.071,.948,v+.574,.084,.17,chalk,plain,12);
   b.disc(u+.071,1.347,v+.473,.046,.191,brass,brushed,11);
   print(b,u,1.762,v+.474,'饮 水','REFILL',1.036);
   act(u,v+1.194,1.561,'装满水壶 · 免费',()=>Life9.service('refill'));
   act(px-1.216,pz+1.296,1.536,'亲子花园 · 休整',()=>Life9.service('nursery'));
   // Rubber cork path, hand-inlaid hopscotch cells and a low play sculpture.
   const cols=[0xe7b86d,0xdd8e75,0x90b1a3,0x528796,0xb5b873,0xe1cb9f];
   for(let i=0;i<6;i++){
     const X=px-1.147+(i%2?.401:-.401),Z=.523+i*.877;
     a.panel(X,.027,Z,1.069,.034,.806,cols[i],wool,.016);
     for(let j=0;j<1+i;j++)b.disc(X+.121*(j-Math.floor(i*.5)),.049,Z,.034,.02,chalk,plain,10)
   }
   const arc=group('潮汐鱼 · 木马',q.obj,px+1.368,.043,2.092);
   const m=R8.model(arc);
   for(let side of S){
     const pts=[];
     for(let i=-5;i<=5;i++)pts.push([side*.283,.083+.013*i*i,i*.197]);
     m.pipe(pts,.052,0x916343,wood,8,13)
   }
   m.panel(0,.397,.019,.712,.199,1.496,peach,wood,.091);
   for(let s of S){
     for(let j of S)m.pole([s*.287,.118,j*.453],[s*.236,.392,j*.421],.049,0x927356,wood,8);
     m.pole([s*.396,.926,-.712],[s*.519,.926,-.712],.067,peach,wood,10);
     m.panel(s*.214,.972,-.413,.128,.109,.152,brass,brushed,.047,[.136,0,s*.452]);
   }
   m.panel(0,.562,.066,.656,.128,.823,shell,wool,.063);
   m.bulb(0,.874,-.613,.275,.486,.372,deep,wood);
   m.panel(0,.921,-.713,1.029,.094,.087,brass,brushed,.019);
   m.panel(0,1.33,-.593,.093,.193,.197,rose,wood,.044);
   m.panel(0,.587,.738,.574,.462,.143,0x528796,wood,.07,[-.381,0,0]);
   for(let s of S)m.bulb(.227*s,.938,-.764,.047,.067,.064,chalk);
   m.bulb(0,.893,-.93,.167,.054,.11,peach);
   m.end();q.body(px+1.368,2.092,.91,2.121,-.029,1.613,'seat');
   act(px+1.361,3.593,1.414,'摇一摇 · 潮汐木马',()=>rock(arc));
   planting(q,px+3.316,3.852,.729,6.302,.352);
   planting(q,px-.092,6.461,5.616,.867,.492);
   lamp(px,2.412,-3,.36);
   a.panel(px,2.833,-.712,3.163,.777,.116,deep,wood);
   print(a,px,2.846,-.637,'云 石 亲 子 廊','CLOUDSTONE   /   FAMILY',2.922);
   q.end();
   courseObjects()
 }
 function rock(arc){
    const eye=new V(square.x+8.21,y+1.226,square.z+5.357);
    const target=new V(square.x+7.488,y+.681,square.z+2.092);
    let offset=0,v=0,last=-1;
    const s={kind:'rocking',title:'潮汐木马',buttons:[['KeyE','离开',()=>Trips.leave(true)],['Space','轻推',()=>{
      v=clamp(v+(v>0?.96:-.96),-2.4,2.4);last=s.t
    },'main']]};
    s.tick=dt=>{
      const n=Math.ceil(dt/.014);
      for(let i=0;i<n;i++){
       v-=(14.1*offset+.813*v)*dt/n;offset+=v*dt/n
      }
      arc.rotation.x=clamp(offset,-.381,.381);
      arc.position.y=.043+abs(arc.rotation.x)*.043;
      Trips.status('潮汐木马',s.t-last<.67?'松手等它摆回来，再轻轻推一下。':'空格轻推　·　E 离开')
    };
    s.lens=()=>Trips.gaze(eye,target,52);
    s.free=()=>{arc.rotation.x=0;arc.position.y=.043};
    Trips.begin(s)
 }


 function courseObjects(){
    const {x,z,feet,r}=green;
    putting=group('云石杯 · 球具',root,x,feet,z);putting.visible=false;
    const normal=(color,shininess=34)=>phong('运动器材',color,shininess,0x434341);
    const draw=(geo,mat)=>R8.draw(putting,geo,mat,'推杆园',false);
    const ballGeo=new T.SphereGeometry(r,20,16);
    ball=draw(ballGeo,normal(0xfffced,82));mate=draw(ballGeo,normal(0xe86a39,74));
    const patch=new T.PlaneGeometry(.349,.352).rotateX(-PI*.5);
    shadow=draw(patch,shadowMaterial);partnerShadow=draw(patch,shadowMaterial);
    const mark=new T.CylinderGeometry(.236,.236,.014,24);
    ring=draw(mark,normal(0x122c29));
    const rim=draw(new T.TorusGeometry(.249,.018,7,26).rotateX(-PI*.5),normal(0xffecbc));
    targets={rim};
    flag=group('浅金三角旗',putting);
    const stick=model(flag,false);
    for(let i=0;i<5;i++)stick.disc(0,.146+.271*i,0,.019,.272,i%2?slate:chalk,brushed,7);
    stick.bulb(0,1.491,0,.041,.044,.041,brass,brushed);
    for(let i=0;i<7;i++){
      const pt=(j,s)=>[.603*j/7,1.29+(.179-.143*j/7)*s,.079*sin(j*.97)];
      stick.face(pt(i,-1),pt(i+1,-1),pt(i+1,1),pt(i,1),i===5?chalk:rose,wool)
    }
    stick.end();
    putter=group('铜推杆',putting);const m=model(putter,false);
    m.panel(0,.092,.003,.411,.115,.103,slate,brushed,.043);
    m.panel(0,.091,-.054,.318,.081,.019,brass,brushed);
    m.pole([.154,.086,0],[.927,1.034,.064],.017,brass,brushed,9);
    m.pole([.721,.779,.046],[.933,1.049,.065],.027,deep,plain,8);
    m.end();
    dots=24;line=new T.InstancedMesh(new T.CylinderGeometry(.029,.029,.018,8),
      new T.MeshBasicMaterial({color:0xfff4c0}),dots);
    line.frustumCulled=false;putting.add(line)
 }
 const Xmax=green.width*.5-.184,Zmax=green.depth*.5-.184;
 const stopAt=.229,slow=3.883,maxShots=6;
 const within=n=>Number.isFinite(n);
 function initial(h){
   return {x:h.start[0],z:h.start[1],vx:0,vz:0}
 }
 function shoot(body,angle,power){
    const v=sqrt(2*slow*power*.14);
    body.vx=v*sin(angle);body.vz=-v*cos(angle)
 }
 // The shot is integrated in metres, not animation frames. At most 1/144 s
 // per substep keeps the ball inside the illustrated rail and rounded bumpers.
 function travel(o,hole,dt){
   const n=max(1,Math.ceil(dt*144)),ds=dt/n;
   for(let j=0;j<n;j++){
      const v=hypot(o.vx,o.vz);
      if(v<.027)return 'rest';
      const end=max(0,v-ds*slow),factor=.5*(v+end)*ds/v;
      o.x+=o.vx*factor;o.z+=o.vz*factor;o.vx*=end/v;o.vz*=end/v;
      if(abs(o.x)>Xmax){
        o.x=clamp(o.x,-Xmax,Xmax);o.vx*=-.821;o.vz*=.988
      }
      if(abs(o.z)>Zmax){
        o.z=clamp(o.z,-Zmax,Zmax);o.vz*=-.821;o.vx*=.988
      }
      for(let hazard of hazards){
         const x=o.x-hazard.x,z=o.z-hazard.z;
         const d=hypot(x,z),r=hazard.r+green.r;
         if(d>=r||d<.0001)continue;
         const nx=x/d,nz=z/d;
         o.x=hazard.x+nx*(r+.001);o.z=hazard.z+nz*(r+.001);
         const impact=min(0,o.vx*nx+o.vz*nz);
         o.vx-=1.753*impact*nx;o.vz-=1.753*impact*nz
      }
      if(hypot(o.x-hole.x,o.z-hole.z)<stopAt&&end<=2.33){
        o.x=hole.x;o.z=hole.z;o.vx=o.vz=0;return 'in'
      }
   }
   return 'rolling'
 }
 function peerValid(visit){
   return visit?.kind==='blockPutt10'&&Number.isInteger(visit.id)&&visit.id>0&&
     Number.isInteger(visit.index)&&!!holes[visit.index]&&Number.isInteger(visit.score)&&visit.score>=0&&visit.score<=21&&
     within(visit.x)&&within(visit.z)&&abs(visit.x)<Xmax+.001&&abs(visit.z)<Zmax+.001
 }
 function setBall(mesh,spot,x,z,visible=true){
    mesh.visible=spot.visible=visible;
    if(!visible)return;
    mesh.position.set(x,green.r+.048,z);
    spot.position.set(x+.016,.046,z+.017)
 }
 function partner(v){
    if(!peerValid(v)){setBall(mate,partnerShadow,0,0,false);return}
    const clash=ball.visible&&hypot(ball.position.x-v.x,ball.position.z-v.z)<.082;
    setBall(mate,partnerShadow,v.x,v.z,!clash);
 }
 function showCup(index,t){
    const h=holes[index];
    flag.position.set(h.x,.064,h.z);flag.rotation.y=.194*sin(t*1.839);
    ring.position.set(h.x,.051,h.z);
    targets.rim.position.set(h.x,.061,h.z)
 }
 const dotMatrix=new T.Matrix4();
 function guide(s){
    line.visible=putter.visible=!(s.rolling||s.intermission||s.done);
    if(!line.visible)return;
    const a=sin(s.angle),b=-cos(s.angle),o=s.body;
    const dist=min(3.517,s.power*.14);
    let n=0;
    for(let i=0;i<dots;i++){
      const d=.212+i*dist/dots,u=o.x+a*d,v=o.z+b*d;
      if(abs(u)>Xmax||abs(v)>Zmax||hazards.some(h=>hypot(u-h.x,v-h.z)<h.r+.044))break;
      dotMatrix.makeTranslation(u,.052,v);line.setMatrixAt(n++,dotMatrix)
    }
    line.count=n;line.instanceMatrix.needsUpdate=true;
    const pull=.184+.106*s.power*.01;
    putter.position.set(o.x-a*pull,.037,o.z-b*pull);
    putter.rotation.y=-s.angle
 }
 function showMatch(s){
    const online=Trips.together(s);
    if(peerValid(online)){
      s.lastSeen=s.t;
      s.other={score:online.score,index:online.index,done:!!online.done,finished:online.points};
    }
    const rival=s.other;
    const here=rival&&s.t-s.lastSeen<2.4;
    const theirs=rival?(here||rival.done?'同伴 '+rival.score+' 杆':'同伴暂离'):'';
    if(s.done){
      const result=rival?.done?
        s.total===rival.score?'双方平局':s.total<rival.score?'本局领先 '+(rival.score-s.total)+' 杆':'同伴领先 '+(s.total-rival.score)+' 杆':
        rival&&here?'等待同伴完赛':s.sunk===3?'三洞全进':'三洞结束';
      const record=score();
      Trips.status(s.scores.join(' / ')+'　共 '+s.total+' 杆　'+theirs,result+'　·　'+(record?'个人最佳 '+record+' 杆　·　':'')+'E 离场',1);
      return
    }
    const title=(s.index+1)+'/3 洞　'+s.total+' 杆　'+(theirs||'本洞 '+s.hit+'/'+maxShots);
    const cue=s.intermission?(s.won?'进洞！':'已满六杆，本洞记七杆。'):s.rolling?'球在滚动…':
      holes[s.index].name+' · 力度 '+s.power+'%　'+(touchMode?'点草地瞄准 · 推杆':'点球场瞄准 · A/D 微调 · W/S 力度');
    Trips.status(title,cue,s.rolling?0:s.power/100)
 }
 function finishHole(s,won){
    s.rolling=false;s.won=won;s.intermission=true;s.until=s.t+1.26;
    if(won){s.sunk++;chime()}else s.total++;
    s.scores.push(won?s.hit:7)
 }
 function nextHole(s){
    s.intermission=false;
    if(s.index===2){
      s.done=true;
      if(s.sunk===3&&(!score()||s.total<score())){
        Trips.book[scoreKey]=s.total;Trips.store()
      }
      return
    }
    s.index++;s.hit=0;s.angle=0;s.power=55;s.won=false;
    s.body=initial(holes[s.index])
 }
 function startPutt(invite=null){
    if(invite&&(!peerValid(invite)||invite.done)){toast('这场推杆已结束。');return false}
    const player=safeSite(green.x+(state.seat?.641:-.641),green.z+7.034,y-.069,false,1.531,state.peer);
    if(!player){toast('发球点正有人经过，请稍等。');return false}
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();place(player.x,player.z,0,-.211,player.y);
    const s={kind:'blockPutt10',title:'云石杯 · 三洞推杆',token:invite?.id,index:0,hit:0,total:0,sunk:0,
      body:initial(holes[0]),scores:[],angle:0,power:55,rolling:false,intermission:false,done:false,overhead:false,
      waiting:0,other:null,lastSeen:-10,pad:false};
    const idle=()=>!s.done&&!s.rolling&&!s.intermission;
    function adjust(turn,force){
      if(!idle())return;
      s.angle=shortAngle(s.angle+turn);
      s.power=clamp(Math.round(s.power+force),3,100)
    }
    function aim(u,v){
      if(!idle())return;
      const ray=new V(u,v,.43).unproject(cam).sub(cam.position);
      if(ray.y>=-.0001)return;
      const f=(green.feet+.049-cam.position.y)/ray.y;
      const x=cam.position.x+ray.x*f-green.x,z=cam.position.z+ray.z*f-green.z;
      if(abs(x)>Xmax+.822||abs(z)>Zmax+.822)return;
      const a=x-s.body.x,b=z-s.body.z;
      if(hypot(a,b)<.098)return;
      s.angle=Math.atan2(a,-b);s.power=clamp(Math.round(hypot(a,b)/.14),3,100)
    }
    function putt(){
      if(!idle())return;
      s.hit++;s.total++;s.rolling=true;shoot(s.body,s.angle,s.power)
    }
    s.spin=(u,v)=>adjust(u*1.021,0);
    s.tap=aim;s.drag=aim;
    s.buttons=[
      ['KeyQ','左转',()=>adjust(-PI/60,0)],['KeyR','右转',()=>adjust(PI/60,0)],
      ['KeyF','力度',()=>adjust(0,s.power>=100?10-s.power:10)],
      ['Space','推杆',putt,'main'],
      ['KeyC',()=>s.overhead?'场边':'俯视',()=>{s.overhead=!s.overhead;optics.reset()}],
      ['KeyE','离场',()=>Trips.leave(true)]
    ];
    s.net=()=>({index:s.index,x:s.body.x,z:s.body.z,score:s.total,hit:s.hit,points:s.sunk,
       action:+s.rolling,angle:s.angle,power:s.power,done:+s.done});
    s.tick=(dt,j)=>{
      if(idle()){
        s.angle=shortAngle(s.angle+j.h*dt*1.247);
        s.waiting+=dt*j.v*39;
        const step=Math.trunc(s.waiting);if(step){adjust(0,step);s.waiting-=step}
      }
      if(s.rolling){
        const result=travel(s.body,holes[s.index],dt);
        if(result==='in')finishHole(s,true);
        else if(result==='rest'){
          s.rolling=false;
          if(s.hit>=maxShots)finishHole(s,false)
        }
      }
      if(s.intermission&&s.t>=s.until)nextHole(s);
      showMatch(s);
      showCup(s.index,s.t);
      setBall(ball,shadow,s.body.x,s.body.z,!s.won);
      const p=Trips.together(s);
      partner(p&&p.index===s.index?p:null);guide(s)
    };
    // Frame the full playable rectangle between the score and the controls.
    // Solve the vertical projection only on resize or view change. Also
    // reserve space for the club beside the ball at the edge of a phone.
    let frameKey='',height,depth,pitch,fov;
    s.lens=()=>{
      const key=innerWidth+'/'+innerHeight+'/'+s.overhead;
      if(frameKey!==key){
        frameKey=key;
        const ratio=innerWidth/innerHeight,narrow=clamp((.91-ratio)*2.27,0,1.65);
        const small=innerHeight<511;
        const short=clamp((small?99:124)/innerHeight,.116,.322);
        const upper=clamp((innerWidth>850?159:small?57:104)/innerHeight,.109,.312);
        height=s.overhead?17.16+narrow*3.3:6.38+narrow*4.63;
        depth=s.overhead?4.17:10.68+narrow*3.11;
        const near=Math.atan2(height,depth-6.251),far=Math.atan2(height,depth+6.022);
        let l=.18,r=.986;
        for(let n=0;n<16;n++){
           const v=(l+r)*.5;
           if(Math.atan(v*(1-2*short))+Math.atan(v*(1-2*upper))<near-far)l=v;else r=v
        }
        pitch=clamp(near-Math.atan(r*(1-2*short)),.244,1.487);
        const closest=height*sin(pitch)+(depth-6.246)*cos(pitch);
        const scale=max(r,3.674/(closest*ratio));
        fov=min(88.9,Math.atan(scale)*360/PI)-(ratio<1?11:0)
      }
      Trips.camera(green.x,green.feet+height,green.z+depth,0,-pitch,fov)
    };
    s.free=()=>{putting.visible=false;mate.visible=false;partnerShadow.visible=false};
    Trips.begin(s);putting.visible=true;s.tick(0,{h:0,v:0});return true
 }
 function choosePutt(){
   const record=score(),peer=Trips.peer();
   const items=[['开局 · 三洞推杆','免费借杆。点草地选择落点，再按推杆。',()=>startPutt(),true],
     ['到亲子廊休息','补水台、花园座椅与木马。',()=>warpTo('hoodFamily')]];
   if(peerValid(peer)&&!peer.done)items.unshift(['与同伴比总杆数','将自己的白球打向旗杆，橙色球属于对方。',()=>{
     const live=Trips.peer();
     if(!peerValid(live)||live.done||live.id!==peer.id){toast('同伴这场已结束。');return}
     startPutt(live)
   },true]);
   Trips.pick('云石杯 · 亲子推杆园','三洞总杆少者胜。同伴可按 Y 加入。球会在木边反弹，太快会滑过洞口。每洞最多六杆，未进记七杆。'+
     (record?'个人最佳 '+record+' 杆。':''),items)
 }
 Trips.receivers.blockPutt10=p=>startPutt(p);
 Trips.handlers.push(t=>{
   if(Trips.active?.kind==='blockPutt10')return;
   putting.visible=hypot(P.x-green.x,P.z-green.z)<49;
   if(!putting.visible)return;
   // A red pennant identifies the playable corner before the first tee-off.
   const peer=Trips.peer(),p=peerValid(peer)&&!peer.done?peer:null;
   setBall(ball,shadow,0,0,false);partner(p);
   showCup(p?.index??0,t);line.visible=putter.visible=false
 });


 function sharedLight(){
   const foot=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI*.5),shadowMaterial,spots.length);
   foot.name='社区 · 树下柔影';
   spots.forEach((m,i)=>foot.setMatrixAt(i,m));root.add(foot);
   const halo=R8.canvasTexture(48,48,p=>{
      const g=p.createRadialGradient(24,24,0,24,24,24);
      for(let [r,a] of [[0,.91],[.126,.43],[.461,.108],[1,0]])g.addColorStop(r,'rgba(255,207,132,'+a+')');
      p.fillStyle=g;p.fillRect(0,0,48,48)
   },'花园 · 灯晕');
   const stars=new T.Points(new T.BufferGeometry().setFromPoints(nights),new T.PointsMaterial({
     map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:1.447
   }));
   root.add(stars);
   let last=-1;
   detailCallbacks.push(cam=>{
      const p=cam.position;
      root.visible=p.x>337&&p.x<967&&p.z> -864&&p.z< -367&&p.y<156;
      if(!root.visible)return;
      warm.emissiveIntensity=.304+1.638*nightMix.value;
      stars.visible=nightMix.value>.09;stars.material.opacity=.83*nightMix.value;
      const stamp=Citizen.profile.luggage||{};
      const signal=(Object.keys(stamp).length?1:0)+(performance.now()<pantryLight.until?2:0);
      if(last!==signal){
        last=signal;for(let lamp of signals)lamp.material.color.setHex(signal&1?0x98f2bc:0xf4bf79);
        pantryLight.mesh.material.color.setHex(signal&2?0x9cffb3:0xd3974d)
      }
   })
 }
 cafe();postOffice();
 square.mark('hoodFamily','云石亲子廊',4.341,-2.215,.437,-.043,'花廊内可休息或补水。旁边有木马和三洞推杆园。',()=>{
    Trips.pick('云石亲子廊','在阳光下歇一歇。',[
      ['花园休整','免费恢复精力。',()=>Life9.service('nursery')],
      ['参观推杆园','免费三洞挑战，支持双人。',()=>warpTo('hoodPutt')],
      ['街坊指南','查看日常服务。',services]
    ])
 });
 court();
 // One tiny local light map per walk-up area. It follows the island's
 // shared dusk curve. No per-frame lighting pass or dynamic lights are needed.
 function canopyLight(q,sources){
   const n=128,samples=new Float32Array(n*n);
   for(const [x,z,w,d,r,power] of sources){
      const k=n/32;
      const x0=max(0,Math.floor((x-w-r+16)*k)),x1=min(n,Math.ceil((x+w+r+16)*k));
      const z0=max(0,Math.floor((z-d-r+16)*k)),z1=min(n,Math.ceil((z+d+r+16)*k));
      for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
         const u=max(0,abs((i+.5)/k-16-x)-w),v=max(0,abs((j+.5)/k-16-z)-d);
         const a=max(0,1-(u*u+v*v)/(r*r));
         samples[j*n+i]+=power*a*a
      }
   }
   const pix=new Uint8Array(n*n*4);
   for(let i=0;i<samples.length;i++)pix[i*4]=min(255,Math.round(samples[i]*228));
   const field=new T.DataTexture(pix,n,n);
   field.minFilter=field.magFilter=T.LinearFilter;field.needsUpdate=true;
   const lit=new Map();
   for(const group of [q.obj,q.detail])for(const mesh of group.children){
     const src=mesh.material;
     if(!src?.isMeshPhongMaterial||!src.vertexColors||src.transparent||src===warm)continue;
     if(!lit.has(src)){
       const m=src.clone(),base=src.onBeforeCompile,key=src.customProgramCacheKey();
       m.customProgramCacheKey=()=>key+'-hood10-niche';
       m.onBeforeCompile=function(s,...args){
         base.call(this,s,...args);
         Object.assign(s.uniforms,{cornerField:{value:field},cornerDusk:nightMix});
         s.vertexShader='varying vec3 cornerLocal;\n'+s.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           cornerLocal=position;`);
         s.fragmentShader='varying vec3 cornerLocal;uniform sampler2D cornerField;uniform float cornerDusk;\n'+
           s.fragmentShader.replace('#include <lights_fragment_end>',`
            #include <lights_fragment_end>
            float pool=texture2D(cornerField,cornerLocal.xz*.03125+.5).r;
            float falloff=clamp(.724+.361*inverseTransformDirection(normal,viewMatrix).y,.26,1.12);
            vec3 bounceTint=mix(vec3(.94,.88,.78),vec3(1.00,.69,.38),cornerDusk);
            float bounceAmount=pool*(.147+cornerDusk*.818)*falloff;
            reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounceTint*bounceAmount;
           `)
       };
       lit.set(src,m)
     }
     mesh.material=lit.get(src)
   }
 }
 canopyLight(corner,[
   [-5.17,-2.33,5.42,3.29,2.223,.346],[-4.041,-3.69,2.682,.231,2.034,.512],
   [-10.531,-5.887,1.231,.441,2.071,.56],[-4.06,-6.318,1.747,.266,1.922,.374],
   [-5.16,3.151,4.681,.536,3.63,.531],[8.253,-3.761,3.521,2.025,3.442,.579],
   [7.577,-5.346,1.922,.31,1.318,.457],[8.117,1.31,3.624,.263,3.54,.417],
   [10.163,5.348,.641,.441,2.817,.428],[3.786,7.384,.032,.023,3.41,.467]
 ]);
 canopyLight(square,[
   [6.113,-3.072,2.382,1.893,2.647,.618],[6.192,-.667,2.375,.406,2.117,.431],
   [-5.717,-.067,3.974,5.173,2.369,.539],[-5.719,-5.728,3.969,.119,3.936,.533]
 ]);

 for(const h of homes)if(h.mail)doorKiosk(h);
 nursery.finish();sedge.finish();sharedLight();frame.copy(saved);
 return {root,sites,actions,pods,green,holes,hazards,pantry,parcel,services,choosePutt,startPutt,
     get current(){const s=Trips.active;return s?.kind==='blockPutt10'?s:null}}
})();
