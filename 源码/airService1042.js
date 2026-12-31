// 双莓机场 · 机务工场与塔台。外壳、标高、飞行和牵引车辆来自已装配的原机场。
const AirService1042=(()=>{
 'use strict';
 const S=[-1,1],H=1.704,U=9.444,C=45.704,floor=.027;
 const {group,plain,brushed,oak,travertine:stone,wool,hash}=R8;
 const ink=0x142f40,deep=0x0a2535,blue=0x1a5775,green=0x23756d,mint=0x9dd8ce,
  sand=0xeeeece,cream=0xf1eee4,grey=0x779398,red=0xb44a37,orange=0xd67b3f,brass=0xbc9755,
  alloy=0x405965,silver=0xacc6cc,white=0xf6fbf7,black=0x27343c,wood=0xaa7957,yellow=0xffc249;
 const root=group('云贝 · 机坪内场',scene),save=frame.clone(),pool=Forms10.pool(),parts=[],areas=[],actions=[],sites=[],staff=[],points=[];
 const steel=R8.phong('机务 · 电泳涂层',0xffffff,53,0x506776,{vertexColors:true}),
       glass=R8.phong('机务 · 观察窗',0xffffff,72,0x809ca7,{vertexColors:true,transparent:true,opacity:.24,depthWrite:false}),
       lit=R8.phong('机务 · 面光板',0xffffff,33,0x7d8a82,{vertexColors:true,emissive:0xffefcc});
 glass.forceSinglePass=true;
 function unpack(key){
   const [count,base64]=(key==='flight'?AirCraft104:BayKit1042)[key],src=atob(base64),bytes=new Uint8Array(src.length);
   for(let j=0;j<src.length;j++)bytes[j]=src.charCodeAt(j);
   const p=new Float32Array(count*3),N=new Int8Array(count*3),tan=new Int8Array(count*4),
     uv=new Uint16Array(count*2),rgb=new Uint16Array(count*3),v=new DataView(bytes.buffer),c=new T.Color();
   for(let i=0;i<count;i++){
     const k=i*20;
     c.setRGB(bytes[k+17]/255,bytes[k+18]/255,bytes[k+19]/255,T.SRGBColorSpace);
     for(let a=0;a<3;a++){
       p[i*3+a]=v.getInt16(k+a*2,true)*.0001;N[3*i+a]=v.getInt8(k+6+a);
       rgb[i*3+a]=Math.round(65535*(a===0?c.r:a===1?c.g:c.b))
     }
     for(let a=0;a<4;a++)tan[4*i+a]=v.getInt8(k+9+a);
     for(let a=0;a<2;a++)uv[2*i+a]=v.getUint16(k+13+a*2,true)
   }
   const g=new T.BufferGeometry();
   for(let [key,data,size] of [['position',p,3],['normal',N,3],['color',rgb,3],['tangent',tan,4],['uv',uv,2]])
     g.setAttribute(key,new T.BufferAttribute(data,size,key!=='position'));
   g.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer.slice(20*count)),1));
   g.computeBoundingSphere();return g
 }
 const meshes=new Map(),blankGeom=new T.BufferGeometry();
 blankGeom.setAttribute('position',new T.Float32BufferAttribute([],3));blankGeom.boundingSphere=new T.Sphere(new V(),0);
 const pad=R8.canvasTexture(64,64,p=>{
    const g=p.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(19,34,43,.56)');g.addColorStop(.51,'rgba(23,35,46,.34)');g.addColorStop(1,'rgba(24,32,40,0)');
    p.fillStyle=g;p.fillRect(0,0,64,64)
 },'防静电地坪 · 接触影');
 const aoMat=new T.MeshBasicMaterial({map:pad,opacity:.84,transparent:true,depthWrite:false});
 // Ceiling washes share a small radial mask. One instance batch per
 // occupied hall, no additional point lights or shadow cascades.
 const lightMask=R8.canvasTexture(48,48,p=>{
    const g=p.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'rgba(255,236,198,1)');g.addColorStop(.54,'rgba(255,241,217,.43)');g.addColorStop(1,'rgba(255,245,212,0)');
    p.fillStyle=g;p.fillRect(0,0,48,48)
 },'机坪 · 局部灯池');
 const glowMat=new T.MeshBasicMaterial({map:lightMask,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0});
 const throwLight=(x,z,w,d,y=.054)=>site.beams.push(new T.Matrix4().makeScale(w,1,d).setPosition(x,y,z));
 const unit=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 const Q=(x,y,z,yaw=0,pitch=-.109)=>({x,y,z,yaw,pitch});
 const tab=(x,y,z,w,h,d,c,mat=steel,r=0,a=0)=>m.panel(x,y,z,w,h,d,c,mat,r,a?[0,a,0]:null);
 const rod=(p,q,r,c=alloy,mat=steel,n=7)=>m.pole(p,q,r,c,mat,n);
 const tile=(x,z,w,d,c,y=.039,mat=plain)=>m.face([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],c,mat);
 const tag=(x,y,z,w,a,b,turn=PI,bg='#15394c')=>R8.plaque(m.parent,x,y,z,a,b,w,turn,{bg,rim:'#aadad1',ink:'#fff6e7'});
 let site,m;
 function begin(name,x,y,z,r=104){
   frame.makeTranslation(x,y,z);const o=group(name,root,x,y,z);
   site={name,x,y,z,o,r,pads:[],boards:[],beams:[],actions:[],doors:[],touch:[],models:[],at:(u,v,a=0)=>Q(x+u,y,z+v,a)};
   m=Forms10.model(o,false);sites.push(site);return site
 }
 function finish(){
   m.end();
   if(site.pads.length){
     const a=new T.InstancedMesh(unit,aoMat,site.pads.length);
     site.pads.forEach((p,i)=>a.setMatrixAt(i,p));a.computeBoundingSphere();a.name='设备落地';site.o.add(a);site.pads=[]
   }
   if(site.beams.length){
     const g=new T.InstancedMesh(unit,glowMat,site.beams.length);
     site.beams.forEach((p,i)=>g.setMatrixAt(i,p));g.name='檐下照明';g.computeBoundingSphere();g.renderOrder=2;
     site.o.add(g);site.glow=g;site.beams=[]
   }
   site.o.visible=false
 }
 function shade(x,z,w,d,y=.059){site.pads.push(new T.Matrix4().makeScale(w,1,d).setPosition(x,y,z))}
 function solid(x,z,w,d,h,c=ink,mat=steel,kind='cabinet',bottom=floor,r=0){
   tab(x,bottom+h/2,z,w,h,d,c,mat,r);
   bodyAt(x,z,w,d,bottom,bottom+h,kind)
 }
 function kit(key,x,z,a=PI,y=floor,size=1){
    const o=new T.Mesh(blankGeom,steel);o.position.set(x,y,z);o.rotation.y=a;o.scale.setScalar(size);
    o.visible=false;o.name='工场 · '+key;o.receiveShadow=true;site.o.add(o);
    const b=meshes.get(key)||{key,all:[],g:null};meshes.set(key,b);
    const ref={o,key,x:site.x+x,y:site.y+y,z:site.z+z};b.all.push(ref);site.models.push(ref);
    const [w,d,h]=({fan:[2.65,2.755,2.92],strut:[1.255,1.298,2.67],freight:[2.36,1.734,1.644],flight:[.781,.838,1.071]})[key];
    bodyAt(x,z,w*size,d*size,y,y+h*size,key==='flight'?'seat':'fixture',a/rad);
    shade(x,z,w*1.59,d*1.53,y+.028);return ref
 }
 function touch(id,x,z,label,fn,range=1.662,yaw=PI){
   const p=site.at(x,z,yaw),a=R8.action(p.x,p.y,p.z,range,label,fn,()=>abs(P.y-p.y)<.454&&!state.travel&&!state.ride&&
    Interaction10.clear(P.x,P.y+1.407,P.z,p.x,p.y+1.41,p.z,true),.792);
   a.airService1042=id;actions.push(a);site.actions.push(a);site.touch.push({...p,id,label});return a
 }
 // The large suspended wayfinding panels use a regional, compact face.
 // They are ready when approaching through the gate, and release on exit.
 const emptyFace=new T.DataTexture(new Uint8Array([21,53,66,255]),1,1);
 emptyFace.needsUpdate=true;
 function labels(site){
    for(const q of site.boards)if(site.o.visible!==!!q.texture){
       if(site.o.visible){
          q.texture=R8.canvasTexture(384,98,p=>{
             p.fillStyle='#163e54';p.fillRect(0,0,384,98);
             p.strokeStyle='#9bdbd4';p.lineWidth=1.6;p.strokeRect(5,5,374,88);
             p.font='600 35px "PingFang SC",sans-serif';p.fillStyle='#fffaf0';p.textAlign='center';p.fillText(q.a,192,48,346);
             p.fillStyle='#a6dfdd';p.font='500 16px Arial';p.fillText(q.b,192,78,346)
          },'工场 · '+q.a);
          q.o.material.map=q.texture
       }else{
          q.o.material.map=emptyFace;q.texture.dispose();q.texture.image.width=1;q.texture.image.height=1;q.texture=null
       }
    }
 }
 function plate(x,h,z,w,a,b,turn=PI,tint=ink){
   tab(x,h,z,w+.143,w*.259+.106,.157,tint);
   const o=R8.printOn(m.parent,emptyFace,x+sin(turn)*.091,h,z+cos(turn)*.091,w,w*98/384,turn);
   o.material.transparent=false;o.material.depthWrite=true;
   site.boards.push({o,a,b,texture:null});
   tab(x,h-w*.13-.071,z,w+.042,.043,.091,white,lit)
 }
 function wall(x,z,w,d,h,opaque=false){
   const horizontal=w>d,l=horizontal?w:d,n=Math.ceil(l/2.2);
   const bar=(u,v,s,k,b,c,f=steel)=>tab(x+(horizontal?u:0),v,z+(horizontal?0:u),horizontal?s:b,k,horizontal?b:s,c,f);
   bodyAt(x,z,w,d,floor,h,opaque?'wall':'glass');
   bar(0,.503,l,.956,.17,0xb7c8c6);bar(0,.118,l,.18,.219,ink);bar(0,.979,l,.073,.21,brass);
   bar(0,h-.367,l,.734,.208,blue);bar(0,h-.724,l,.046,.224,white,lit);
   for(let i=0;i<=n;i++){
     const v=-l/2+i*l/n;bar(v,h/2,.098,h,.206,alloy);
     if(i===n)break;
     const u=v+l/n/2;
     bar(u,(h+.292)/2,l/n-.076,h-1.686,opaque?.122:.037,opaque?0xc6cabc:mint,opaque?stone:glass);
     for(let a of [1.301,1.394,2.598])bar(u,a,l/n-.073,.036,.134,opaque?grey:white)
   }
 }
 function room(x,z,w,d,title,en,h=4.24,forward=1){
   const rear=z+forward*d*.5,door=z-forward*d*.5;
   wall(x,rear,w,.173,h,true);
   for(let j of S){
     wall(x+j*w*.5,z,.174,d,h);
     wall(x+j*(w+2.866)*.25,door,(w-2.866)*.5,.181,h)
   }
   solid(x,door,2.873,.262,h-2.936,blue,steel,'beam',2.936);
   solid(x,z,w+.441,d+.492,.206,0xccd3cc,steel,'roof',h);
   plate(x,h-.669,door-forward*.216,3.214,title,en,forward===1?PI:0);
   for(let j of S){
     const v=x+j*1.423;
     tab(v,1.502,door,.094,2.986,.312,ink);
     tab(v,1.553,door-forward*.166,.058,2.689,.032,mint,lit);
     tab(x+j*w*.246,h-.103,z,.219,.164,d-.233,grey);
     tab(x+j*w*.246,h-.195,z,.168,.048,d-.521,white,lit)
   }
   for(let j=0;j<7;j++)tab(x,h-.077,z+(j-3)*d/7,w-.14,.107,.087,wood,oak);
   tile(x,z,w-.163,d-.188,0xbecbc6,.044,stone);
   throwLight(x,z-1.39*forward,w-.634,d-.841,.065);
   const a={name:title,en,door:site.at(x,door,forward===1?PI:0),p:site.at(x,door+forward*1.3,forward===1?PI:0),width:2.752,height:2.936};
   areas.push(a);site.doors.push(a);return a
 }
 function bench(x,z,w,a=1,kind=0){
   bodyAt(x,z,w,1.117,.025,1.029,'counter');
   tab(x,1.012,z,w,.115,1.13,kind===1?wood:silver,kind===1?oak:steel,.029);
   tab(x,.935,z,w-.161,.069,1.031,ink);
   shade(x,z,w*1.266,1.69);
   for(let j of S){
      const u=x+j*(w*.5-.568);
      tab(u,.493,z,.814,.82,.904,kind===1?blue:alloy);
      tab(u,.079,z,.716,.116,.813,black);
      for(let i=0;i<4;i++){
        tab(u,.237+i*.177,z-.461*a,.767,.164,.04,i===3?green:ink);
        tab(u,.28+i*.177,z-.491*a,.388,.028,.048,silver)
      }
   }
 }
 function computer(x,z,base=1.071,turn=0){
    tab(x,base+.027,z,.528,.053,.319,black);
    rod([x,base+.051,z],[x,base+.454,z+.071],.048,alloy);
    tab(x,base+.535,z+.068,.872,.548,.098,deep,steel,.027);
    tab(x,base+.545,z+.008,.805,.473,.024,blue);
    tab(x,base+.03,z-.322,.518,.054,.189,ink);
    for(let i=0;i<4;i++)for(let j=-5;j<=5;j++)tab(x+.042*j,base+.063,z-.383+.04*i,.036,.014,.034,j===5?orange:grey);
    m.bulb(x-.389,base+.038,z-.294,.069,.048,.105,alloy,steel)
 }
 function kitwall(x,z,w,side){
    // Drawer modules and a slotted tool board on the column-side stores.
    tab(x,1.43,z,.122,2.773,w,ink);
    tab(x-side*.091,1.911,z,.117,1.349,w-.203,0x587276);
    for(let j=0;j<10;j++){
       const v=z+(j-4.5)*(w-.59)/10,u=x-side*.221;
       const a=1.921+.135*cos(j*1.794),h=.414+.062*(j%5);
       rod([u,a-.235,v],[u,a+h*.643,v],.027,silver);
       rod([u,a-.326,v],[u,a-.097,v],.052,j%3?0xc77d34:ink);
       if(j%2)m.hoop(u,a+h*.643,v,.056,.021,white,steel,'x',9);
       else rod([u,a+h*.643,v-.09],[u,a+h*.643,v+.09],.035,alloy);
       tab(x-side*.126,2.393,v,.129,.041,.049,brass)
    }
    for(let j=0;j<4;j++){
       const v=z+(j-1.5)*(w-.31)/4;
       tab(x-side*.42,.587,v,.765,1.06,(w-.46)*.25,alloy);
       for(let k=0;k<4;k++){
         tab(x-side*.825,.318+k*.21,v,.054,.184,w*.221,k===3?green:deep);
         tab(x-side*.876,.365+k*.21,v,.068,.033,.55,silver)
       }
    }
    tab(x-side*.437,1.149,z,.936,.092,w,wood,oak);
    tab(x-side*.299,2.804,z,.718,.095,w,alloy);
    tab(x-side*.443,2.73,z,.319,.054,w-.321,white,lit);
    bodyAt(x-side*.438,z,.967,w,.01,2.89,'cabinet')
 }
 // The same chart is used by the tower briefing table, dispatchers and
 // room displays. TB 108 follows the real local/peer clock while aloft.
 const screens=new Map();
 function screenTexture(type){
    if(!screens.has(type)){
       const tex=R8.canvasTexture(496,252,()=>{},'空港 · '+type);
       screens.set(type,{tex,t:-1});paint(type,screens.get(type))
    }
    return screens.get(type).tex
 }
 function pose(){
   const local=AirTour10.active,peer=state.peer?.trip;
   const t=local?.age??(peer?.kind==='airTour10'?peer.age:0);
   return {p:AirTour10.pose(t||0),t:t||0}
 }
 function paint(key,g){
   const ctx=g.tex.image.getContext('2d'),{p,t}=pose();
   const txt=(s,x,y,h,c='#f4f9ef',w=470)=>{ctx.fillStyle=c;ctx.font='600 '+h+'px "PingFang SC",Arial,sans-serif';ctx.fillText(s,x,y,w)};
   const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
   const line=(pts,c='#698b9c',w=2)=>{ctx.beginPath();for(const a of pts)ctx.lineTo(...a);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()};
   const disk=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill()};
   const cyan='#9bead7',gold='#ffd583';
   rect(0,0,496,252,'#132e41');rect(0,0,496,6,'#5bc4bf');
   if(key==='航迹'){
      const xy=(x,z)=>[172+x*.018,164+z*.018];
      for(let j=0;j<12;j++)line([[14+j*28,16],[14+j*28,231]],'#295067',1);
      for(let j=0;j<8;j++)line([[12,26+j*29],[319,26+j*29]],'#295067',1);
      for(const land of [data.districts.west,data.districts.east]){
         ctx.beginPath();for(const [x,z] of land)ctx.lineTo(...xy(x,z));ctx.closePath();ctx.fillStyle='#255e61';ctx.fill();ctx.strokeStyle='#6aa898';ctx.stroke()
      }
      line(Array.from({length:128},(_,j)=>{const v=AirTour10.pose(AirTour10.wheelsOff+(AirTour10.touch-AirTour10.wheelsOff)*j/127);return xy(v.x,v.z)}),gold,2.7);
      const [u,v]=xy(p.x,p.z);disk(u,v,9,'#d28448');disk(u,v,5,'#fffde0');
      txt('云贝  /  航迹',18,40,21,cyan);txt('TB 108',341,52,33,gold);
      txt(t?p.phase:'机位 01',341,105,26,cyan,146);txt(Math.round(p.altitude)+' m',341,159,24);txt(Math.round(p.speed*3.6)+' km/h',341,210,22)
   }else if(key==='跑道'){
      txt('双莓机场　/　09 — 27',21,41,25);txt('TB 108',348,41,26,gold);
      rect(28,79,441,42,'#587887');rect(30,134,434,10,'#587887');
      for(let i=0;i<14;i++)rect(46+30*i,98,18,3,'#dff8eb');
      for(let i of [44,147,197,291,374,449])rect(i,120,7,19,'#587887');
      for(let i=0;i<3;i++){
         rect(142+i*26,143,14,26,i===1?gold:'#708d9b');txt(['02','01','03'][i],139+i*26,188,16,cyan)
      }
      txt('09',22,73,21);txt('27',440,73,21);
      txt('航站楼　　机位 01',26,232,26);txt(t?p.phase:'停靠',343,232,26,cyan,140)
   }else{
      const [title,topic,detail]=({
        power:['动力工场','风扇组件','叶片　/　整流罩　/　运输架'],
        wheels:['起落架工场','轮组组件','轮毂　/　支柱　/　制动盘'],
        cargo:['机坪配送','集装转运','集装箱　/　滚床　/　交接'],
        dispatch:['机坪服务','旅客中转','行李提取　/　快线　/　A3']
      })[key];
      txt(title,24,48,29,cyan);txt('YUNBEI',336,46,26,gold);
      rect(19,67,458,84,'#214b60');txt(topic,38,124,43);txt(detail,23,191,24,gold);
      txt('TB 108　·　'+(t?p.phase:'停靠 01 号机位'),24,231,23)
   }
   g.t=t;g.tex.needsUpdate=true
 }
 function monitor(x,z,key){
    computer(x,z);
    R8.printOn(m.parent,screenTexture(key),x,1.616,z-.009,.804,.448,PI)
 }
 const themes=[
   ['动力工场','动力部件室','航材检验室','动力清点','fan','power',0x207972,'ENGINE  /  01','风扇组件'],
   ['轮组工场','轮组试验室','工具借还室','轮组清点','strut','wheels',0x2b5884,'LANDING  GEAR  /  02','起落架'],
   ['机坪配送','行李交接室','转运调度室','行李分拣','freight','cargo',0x9d583b,'CARGO  /  03','集装箱']
 ];
 // All interactions are local activities or existing island services.
 // The quiz never writes cargo, flight clearance or user inventory.
 function gameDesk(i){
   const name=themes[i][0],rows=[
      [['从正面看，哪件部件围绕中心排列？','风扇叶片','轮挡','箱门'],['发动机由什么支撑？','带滚轮的运输架','行李推车','座椅导轨'],['工场地面黄线以内要留给谁？','牵引车辆','咖啡桌','旅客排队']],
      [['支柱下方安装了几只轮胎？','两只','一只','四只'],['轮胎旁的黄色挡块是什么？','轮挡','托运签','登机牌'],['成对的车轮安在什么部件上？','起落架','货箱顶','风扇外壳']],
      [['飞机货舱使用哪种容器？','斜角集装箱','工具抽屉','轮挡'],['货物从什么装置滑进交接区？','滚筒台','检查灯框','候机长椅'],['抵达旅客从哪里认领行李？','到达厅转盘','快线站台','塔台观景层']]
   ][i];let n=0;
   const next=()=>{
      if(n===3){Trips.pick(name+' · 清点完毕','三项都已核对。',{
      0:[['查看航班','前往登机服务',()=>navigateTo('airportGate')],['再看一次','重新清点',()=>gameDesk(i)]],
      1:[['塔台观景','前往塔台大厅',()=>navigateTo('airportTower')],['再看一次','重新清点',()=>gameDesk(i)]],
      2:[['行李寄取','使用本人在全岛的寄存柜',()=>Life9.service('luggage')],['抵达厅','标记行李提取点',()=>navigateTo('cloudClaimE104')]]
      }[i]);return}
      const q=rows[n];
      Trips.pick(name+'　'+(n+1)+' / 3',q[0],[0,1,2].map(j=>{
         const a=(j+n+i+1)%3;
         return [q[1+a],'选择这项',()=>{if(!a){n++;chime()}else toast('再观察一下旁边的实物。');next()}]
      }))
   };next()
 }
 function guide(i){
    const [title,left,right,job]=themes[i];
    Trips.pick('机务 0'+(i+1)+' · '+title,'沿两侧绿色通道参观。中央留给牵引车辆。',[
      [job,'观察设备，完成三项核对',()=>gameDesk(i),true],
      [left,'标记西侧门',()=>navigateTo('bayLabW'+i)],
      [right,'标记东侧门',()=>navigateTo('bayLabE'+i)],
      ['机场服务','前往乘机大厅',()=>navigateTo('airportHall')]
    ])
 }
 function mark(id,label,p,note){
    points.push({id,name:label,...p,description:note,region:'双莓机场',level:1,levels:1});
    Trips.point(id,label,p.x,p.y,p.z,p.yaw,p.pitch,note,2.52)
 }
 function frameBay(x,z,i){
   const [, , , ,key,,accent,en,part]=themes[i],j=Math.sign(x);
   tile(x,z,7.446,9.434,i===0?0x8ba9a8:i===1?0x95abb8:0xbbaba0,.047);
   for(let k of S){
     tile(x+k*3.576,z,.071,9.184,white,.051);tile(x,z+k*4.541,7.215,.079,yellow,.051);
     const u=x+k*3.419;
     solid(u,z,.27,.381,5.94,accent,steel,'post');solid(u,z,.78,2.564,.215,alloy,steel,'post');
     for(let side of S){
       rod([u,.186,z+side*1.109],[u,1.874,z],.072,alloy);
       rod([u,4.483,z],[u-k*1.232,5.884,z],.092,accent)
     }
     tab(u,.819,z,.336,1.336,.428,yellow);
     for(let l=0;l<4;l++)tab(u,.316+l*.313,z,.347,.118,.442,ink)
   }
   for(let k of [-1,1])tab(x,5.922+k*.209,z,7.387,.071,.446,ink);
   tab(x,5.922,z,7.264,.418,.131,yellow);bodyAt(x,z,7.394,.45,5.625,6.18,'beam');
   const jx=x+j*1.785;
   tab(jx,5.589,z,1.053,.308,.739,alloy);
   rod([jx-.426,5.388,z],[jx+.426,5.388,z],.202,accent,steel,12);
   for(let v of S){
      rod([jx+v*.117,5.283,z],[jx+v*.087,3.614,z],.022,ink);
      tab(jx+v*.082,3.673,z,.098,.211,.123,yellow)
   }
   m.hoop(jx,3.474,z,.161,.048,brass,steel,'z',16);
   plate(x,4.562,z-.256,3.336,part,en,PI);
   tag(x,4.562,z-.17,3.336,'↑　机坪出口','APRON',0);
   for(let side of S)rod([x+side*.873,4.979,z-.236],[x+side*.873,5.866,z-.189],.028,alloy);
   if(i===0)kit(key,x,z+.226,PI,.049);
   if(i===1){
     for(let k of S)kit(key,x+k*1.137,z,PI,.048);
     for(let l=0;l<3;l++){
       const y=.241+l*.341;
       m.hoop(x,y,z+2.56,.42,.159,black,wool,'y',21);
       m.hoop(x,y,z+2.56,.295,.053,silver,steel,'y',16)
     }
     bodyAt(x,z+2.56,1.23,1.23,.036,1.142,'fixture')
   }
   if(i===2){
     rollers(x,z,2.917,6.352);
     kit(key,x+.146,z-.992,PI,.694);kit(key,x+.146,z+1.372,PI,.694)
   }
 }
 function rollers(x,z,w,d){
    for(let j of S){
      const u=x+j*(w*.5-.042);
      tab(u,.538,z,.131,.266,d+.102,blue);
      for(let k of [-1,0,1]){
         tab(u,.256,z+k*(d*.5-.272),.137,.431,.201,alloy);
         tab(u,.094,z+k*(d*.5-.272),.271,.098,.277,ink)
      }
    }
    const n=Math.floor(d/.229);
    for(let l=0;l<n;l++){
       const v=z-d/2+(l+.5)*d/n;
       rod([x-w*.5+.094,.602,v],[x+w*.5-.094,.602,v],.092,l%4?0xb7c4c2:0x8b9997,brushed,10)
    }
    bodyAt(x,z,w+.115,d+.167,.031,.7,'conveyor');shade(x,z,w*1.342,d+.714)
 }
 function sideStore(x,z,j,kind){
    const edge=x-j*.11;
    for(let s of [0,1,2,3,4]){
       const v=z+(s-2)*6.973;
       if(s===2){kitwall(edge,v,5.762,j);continue}
       tab(edge,1.369,v,.184,2.676,6.781,0xabbab9);
       tab(edge-j*.086,1.616,v,.114,1.794,6.349,alloy);
       for(let k=0;k<7;k++){
          const p=v-.043+(k-3)*.867;
          tab(edge-j*.175,1.607,p,.147,1.666,.809,k%4?0x83a4a8:blue);
          tab(edge-j*.268,1.442,p+.282,.055,.381,.067,ink);
          tab(edge-j*.262,2.133,p,.038,.091,.499,silver)
       }
       for(let f of S){
          tab(edge-j*.158,.357,v+f*1.574,.217,.436,3.052,ink);
          tab(edge-j*.282,.486,v+f*1.574,.057,.042,2.891,yellow)
       }
       tab(edge,3.02,v,.753,.165,6.721,ink);
       tab(edge-j*.336,2.922,v,.149,.049,6.373,white,lit);
       tag(edge-j*.32,2.711,v,1.571,(j<0?'W':'E')+'0'+(s+1),'PARTS    /    0'+(kind+1),-j*PI/2)
    }
 }
 function chartDesk(x,z,kind){
    bench(x,z,5.38,1,1);
    for(let j of S)monitor(x+j*1.151,z,j<0?'航迹':kind);
    for(let i=0;i<4;i++)tab(x-.311+i*.187,1.112,z-.151,.167,.064,.219,[silver,ink,red,green][i]);
    const v=z+1.253;
    for(let j of S)kit('flight',x+j*1.192,v,PI,.046)
 }
 function stock(x,z,i){
    // A shallow rack, clear at the service counter. Keep the contents
    // on the actual shelf above each lip, visible down the cross aisle.
    for(let k of S){
       const u=x+3.496*k,v=z+5.723;
       for(let j of S){
          const t=u+.981*j;
          for(let f of S)tab(t,1.414,v+f*.344,.049,2.748,.067,alloy);
          rod([t,.11,v-.336],[t,2.727,v+.334],.017,silver);
       }
       bodyAt(u,v,2.057,.815,.033,2.811,'cabinet');
       for(let n=0;n<4;n++){
          const h=.269+.793*n;
          tab(u,h,v,2.07,.074,.766,alloy);
          tab(u,h,v-.383,2.017,.045,.036,brass);
          if(n===3)continue;
          if(i===0){
             for(let l=0;l<3;l++){
               const p=u+(l-1)*.606;
               m.disc(p,h+.096,v,.214,.114,ink,steel,14);
               m.disc(p,h+.251,v,.188,.248,silver,brushed,17);
               for(let c=0;c<10;c++)m.disc(p,h+.237+c*.034,v,.196,.013,0xd1dbce,steel,16);
               m.disc(p,h+.581,v,.217,.071,green,steel,16);
               m.disc(p,h+.631,v,.077,.047,alloy,steel,12)
             }
          }else if(i===1){
             for(let j of S){
               const p=u+.468*j;
               tab(p,h+.229,v,.821,.378,.583,k<0?green:orange,steel,.038);
               tab(p,h+.463,v,.834,.091,.592,ink);
               for(let d of S)tab(p+d*.23,h+.398,v-.302,.073,.126,.053,silver);
               m.pipe([[p-.117,h+.512,v],[p-.088,h+.608,v],[p+.088,h+.608,v],[p+.117,h+.512,v]],.021,alloy,steel,6,7)
             }
          }else{
             for(let j of S){
               const p=u+j*.46;
               tab(p,h+.32,v,.853,.557,.632,[0xb49d75,0xc3a884,0xa58160][n],oak,.01);
               tab(p,h+.606,v,.147,.021,.647,sand);
               tab(p,h+.334,v-.319,.147,.553,.021,sand);
               tab(p+.217,h+.408,v-.323,.266,.159,.014,white);
               for(let a=0;a<8;a++)tab(p+.127+a*.025,h+.415,v-.333,.012,.086,.007,ink)
             }
          }
       }
    }
 }
 function lab(x,z,w,i,side){
    const label=themes[i][side<0?1:2],id='bayLab'+(side<0?'W':'E')+i;
    const o=room(x,z,w,12.66,label,side<0?'WORKSHOP':'OPERATIONS',4.998);
    mark(id,'机务 0'+(i+1)+' · '+label,o.p,'沿绿色通道进入工场。');
    if(side<0){
      const v=z+2.279;
      if(i===0)kit('fan',x,v,PI,.047,.826);
      else if(i===1){
         rollers(x,v,3.183,2.79);
         for(let j of S)kit('strut',x+.757*j,v,PI,.694,.842)
      }else{
         rollers(x,v,4.147,3.025);
         for(let j of S)kit('freight',x+.932*j,v,PI,.694,.742)
      }
      plate(x,3.571,z+6.021,3.981,themes[i][8],themes[i][7]);
      for(let j of S)kitwall(x+j*(w*.5-.211),z+.182,j===1?5.16:6.11,j);
      touch(id,x,z-.637,label+' · 核对设备',()=>gameDesk(i));
    }else{
      stock(x,z,i);
      tile(x,z-1.83,w-2.987,2.657,i===1?0x849da7:0x729c92,.052,wool);
      for(let j of S)tile(x+j*(w-3.441)*.5,z-1.83,.069,2.398,brass,.057);
      chartDesk(x,z+2.473,themes[i][5]);
      for(let j of S)for(let n=0;n<2;n++)kit('flight',x+j*(w*.5-1.16),z-1.862+n*1.186,-j*PI/2,.045);
      const action=i===2?()=>Life9.service('luggage'):()=>guide(i);
      touch(id,x,z+.846,i===2?'行李寄存与领取':label+' · 参观指引',action);
      plate(x,3.117,z+6.04,3.771,label,side===1?'DISPATCH':'LAB');
      shade(x,z+3.852,1.319,1.218);staff.push({x:site.x+x,y:H,z:site.z+z+3.898,to:id,title:label})
    }
 }
 function archBay(w,d,i){
    // Inset the service trusses from the original 16-segment barrel roof.
    // No crane rail or light is below the 11.631 m door over the centre.
    for(let k of [-2,-1,0,1,2]){
       const z=k*10.76;
       for(let a=0;a<16;a++){
          const p=(u,drop=0)=>[(u/16-.5)*w*.978,13.08+4.82*sin(PI*u/16)-drop,z];
          rod(p(a),p(a+1),.101,silver);rod(p(a,1.13),p(a+1,1.13),.076,alloy);
          rod(p(a),p(a+.5,1.13),.039,grey,steel,5);
          rod(p(a+.5,1.13),p(a+1),.039,grey,steel,5)
       }
       for(let j of S){
          const u=j*w*.487;
          tab(u,7.422,z,.267,10.992,.283,alloy);
          rod([u,9.939,z],[u*.862,12.814,z],.129,grey);
          tab(u*.49,13.22,z,7.662,.185,.44,alloy);
          tab(u*.49,13.09,z,7.557,.106,.371,white,lit);
          for(let r of S){
             const h=u*.49+2.771*r;
             rod([h,13.282,z],[h,11.95+4.82*cos(PI*h/(w*.978)),z],.031,alloy)
          }
       }
    }
    // Wall grid and diffuse clerestory. The painted index is legible
    // from the charging lane even when the near models have been released.
    const z=d/2-.251,accent=themes[i][6];
    for(let j=-6;j<=6;j++){
       const v=j*w/13;
       tab(v,6.373,z,.148,12.69,.166,grey);
       tab(v,9.84,z-.061,w/13-.176,2.537,.083,0x60828c);
       for(let k of S)tab(v+k*w/78,9.84,z-.13,.071,2.509,.066,silver);
       tab(v,9.84,z-.148,w/13-.132,.074,.056,silver)
    }
    for(let b of [8.491,11.18])tab(0,b,z-.101,w-.267,.118,.331,ink);
    tab(0,6.84,z-.072,w-.3,.621,.141,accent);
    tab(0,1.415,z-.134,w-.46,2.762,.134,alloy);
    tab(0,2.907,z-.18,w-.47,.158,.106,yellow);
    for(let j of [-1,1]){
       const u=10.526*j;
       tab(u,4.036,z-.192,5.48,7.902,.238,ink);
       for(let l=0;l<27;l++)tab(u,.298+l*.26,z-.326,5.009,.217,.111,l===0?yellow:0x879fa0);
       tab(u,7.719,z-.441,5.503,.314,.384,accent);
       for(let a of S)tab(u+a*2.554,3.807,z-.489,.121,7.371,.172,silver);
       bodyAt(u,z-.298,5.583,.862,.033,7.891,'cabinet')
    }
    plate(0,6.27,z-.491,12.642,'0'+(i+1)+'　'+themes[i][0],themes[i][7],PI,accent);
    // Open fork lane and a distinct pedestrian strip on both sides.
    for(let j of S){
       const u=13.224*j;
       tile(u,0,.103,d-2.738,yellow,.043);
       tile(u+j*1.073,-1.832,1.448,d-5.74,0x3a8082,.046);
       for(let l=0;l<17;l++){
          const v=-23.353+2.738*l;
          tile(j*11.958,v,.142,1.394,white,.045);
          if(l%2===0)for(let a of S)
             m.pole([u+j*1.073,.064,v+.261],[u+j*1.073+a*.263,.064,v-.071],.029,white,steel,5)
       }
       for(let v of [-6.627,2.173])tile(7.432*j,v,3.131,.128,white,.047);
       for(let v of [-5.2,-3.52,-1.84,-.16,1.52])tile(7.432*j+j*1.51,v,.103,1.126,yellow,.047)
    }
    for(let n=0;n<26;n++)tile((n-12.5)*.866,d/2-3.033,.471,.352,white,.046);
    for(let j of S){
       const v=j*6.767;
       tab(v,3.489,z-.331,.191,6.79,.219,alloy);
       tab(v,3.461,z-.568,.126,4.95,.163,white,lit);
       for(let f of [-1,0,1])tab(v-j*.388,1.521+f*.312,z-.262,.455,.11,.113,yellow);
       const x=j*3.116;
       tab(x,1.578,z-.496,2.879,1.955,.496,0x893f36);
       tab(x,1.561,z-.771,2.646,1.824,.113,ink);
       for(let a of S){
          const u=x+a*.616;
          m.hoop(u,1.55,z-.888,.472,.096,cream,wool,'z',20);
          m.hoop(u,1.55,z-.905,.29,.089,sand,wool,'z',20);
          rod([u,1.55,z-.799],[u,1.55,z-1.043],.201,red,steel,12)
       }
       bodyAt(x,z-.65,2.938,.924,.479,2.789,'cabinet')
    }
 }
 function trolley(x,z,side){
    const v=z;
    solid(x,v,1.542,.841,.848,red,steel,'cabinet',.192,.046);
    tab(x,1.085,v,1.623,.097,.884,ink);
    for(let j=0;j<5;j++){
       tab(x,.289+j*.157,v-.442,1.376,.142,.052,0xb85839);
       tab(x,.332+j*.157,v-.478,1.241,.026,.042,silver)
    }
    for(let k of S)for(let j of S){
       const u=x+j*.583,l=v+k*.306;
       rod([u-.042,.126,l],[u+.042,.126,l],.098,black,steel,11);
       rod([u-.052,.126,l],[u+.052,.126,l],.043,silver,steel,9)
    }
    m.pipe([[x+.721*side,.839,v-.232],[x+side*.929,.924,v-.227],[x+side*.929,.924,v+.227],[x+.721*side,.839,v+.232]],.037,silver,steel,7,9);
    for(let j=0;j<8;j++)m.disc(x+(j-3.5)*.144,1.191,v-.16,.039+j*.003,.098+j*.004,grey,brushed,9);
    shade(x,v,2.633,1.47)
 }
 function wheelStand(x,z){
    for(const j of S){
       const v=z+j*1.112;
       tab(x,.129,v,5.804,.172,.157,yellow);
       for(let k of S){
          const u=x+k*2.777;
          tab(u,1.581,v,.129,3.016,.14,blue);
          tab(u,.131,z,.256,.183,2.389,ink)
       }
       for(let h of [.398,1.78,3.027])tab(x,h,v,5.756,.123,.114,ink)
    }
    for(let i=0;i<5;i++){
       const u=x+(i-2)*1.042;
       for(let l of [.998,2.343]){
          const v=z-.376;
          m.hoop(u,l,v,.383,.123,black,wool,'z',21);
          m.hoop(u,l,v,.261,.043,silver,steel,'z',18);
          rod([u,l,z-.413],[u,l,z+.414],.081,brass);
          rod([u,l,z+.114],[u,l-.537,z+.112],.057,silver)
       }
    }
    bodyAt(x,z,5.866,2.421,.026,3.119,'fixture');shade(x,z,7.541,3.431)
 }
 function secondBay(x,z,i){
    tile(x,z,7.688,7.737,0x77939a,.048);
    for(let k of S)tile(x+3.657*k,z,.066,7.458,white,.051);
    if(i===1)wheelStand(x,z);
    else if(i===0){
       // Bench-mounted fan inlet and tooling, with baffle and flange rings.
       bench(x,z,5.887);
       for(let j of S){
          const u=x+j*1.34;
          m.hoop(u,1.878,z,.759,.077,alloy,brushed,'z',30);
          m.hoop(u,1.878,z-.036,.697,.025,yellow,brushed,'z',30);
          for(let k of S)rod([u+.39*k,1.071,z-.183],[u+.514*k,1.39,z],.072,ink);
          for(let k=0;k<15;k++){
             const v=u+.757*cos(TAU*k/15),h=1.878+.757*sin(TAU*k/15);
             rod([v,h,z-.081],[v,h,z+.08],.028,white)
          }
       }
       bodyAt(x,z,5.19,.799,1.019,2.732,'fixture')
    }else{
       rollers(x,z,2.256,6.182);
       for(let i=0;i<4;i++){
          const v=z+1.423*(i-1.5),u=x+sin(i)*.277;
          const w=.856+i*.077;
          tab(u,1.071,v,w,.707,.638,[0x206a85,0xcb6646,0xd59446,green][i],steel,.096);
          for(let k of S)tab(u+k*w*.324,1.071,v,.047,.731,.651,ink);
          tab(u,1.171,v-.336,.273,.116,.046,white);
          m.pipe([[u-.195,1.384,v],[u-.142,1.499,v],[u+.142,1.499,v],[u+.193,1.384,v]],.03,black,steel,6,10)
       }
       bodyAt(x,z,1.649,5.113,.653,1.54,'cargo')
    }
    for(let j of S)trolley(x+j*2.046,z-2.357,j)
 }
 for(let [i,[x,front,w,d]] of Forecourt10.apron.entries()){
    const z=front+d/2,[title,left,right,job,key,theme,tint,en]=themes[i];
    const a=begin('双莓机场 · 机务 0'+(i+1)+' 库',x,H,z,69);
    a.index=i;a.front=front;a.span=w;a.depth=d;
    archBay(w,d,i);
    for(let j of S){
       const outside=w*.5-6.865;
       sideStore(j*outside,0,j,i);
       const u=j*(outside+14.949)*.5;
       lab(u,17.296,outside-15.931,i,j);
       const cx=j*(outside*.5+6.866);
       if(j===1)frameBay(cx,-9.62,i);else secondBay(cx,-9.62,i);
       shade(cx,-9.62,7.451,7.111);
       throwLight(cx,-9.62,12.816,14.247,.058);throwLight(cx,3.88,11.704,9.283);
       for(let k of [-1,0,1])throwLight(j*7.216,13.78*k,17.247,19.292);
       chartDesk(cx,4.336,j===1?theme:'dispatch');
       for(let k of S)rod([cx+k*2.42,1.071,4.744],[cx+k*2.42,3.21,4.62],.057,silver);
       plate(cx,2.94,4.576,4.861,j>0?job:'工场接待',j>0?en:'VISITOR  DESK');
       tag(cx,2.94,4.662,4.861,'↑　机坪出口','APRON   EXIT',0);
       touch('bay'+i+'desk'+j,cx,2.811,j>0?job:'机务服务 · 0'+(i+1),j>0?()=>gameDesk(i):()=>guide(i));
       touch('bay'+i+'equipment'+j,cx,-14.887,j>0?title+' · 设备识别':title+' · 工场指引',j>0?()=>gameDesk(i):()=>guide(i),2.482);
       if(j===1)mark('bayVisit1042'+i,'双莓机场 · '+title,a.at(cx,-14.71,PI),'沿地面绿色通道参观两侧工场。');
    }
    finish()
 }
 function towerInfo(){
   const {p,t}=pose();
   Trips.pick('塔台观景 · TB 108',(t?p.phase:'当前停靠 01 号机位')+'　·　环岛航线 '+(AirTour10.pathLength/1000).toFixed(1)+' 公里。沿窗可以观察跑道和停机坪。',[
     ['前往登机口','标记 01 号机位',()=>navigateTo('airportGate'),true],
     ['查看跑道','打开取景相机',()=>showCamera()],
     ['去动力工场','沿绿色步行区参观发动机',()=>navigateTo('bayVisit10420')]
   ])
 }
 function tower(){
   const foyer=begin('塔台 · 到达与观机接待',2880,H,-87.31,76);
   for(const j of S){
      const x=8.622*j,tagName=j<0?'飞行讲解室':'机坪服务室',note=j<0?'FLIGHT  STORIES':'GROUND  CREW';
      room(x,-3.199,8.203,7.297,tagName,note,3.85,-1);
      bench(x,-4.244,4.747,-1,1);
      for(let s of S){
        const u=x+.94*s;
        tab(u,1.092,-4.221,.518,.049,.316,ink);
        rod([u,1.08,-4.226],[u,1.605,-4.226],.052,alloy);
        tab(u,1.64,-4.207,.906,.561,.108,ink);
        R8.printOn(m.parent,screenTexture(s<0?'航迹':j<0?'跑道':'dispatch'),u,1.646,-4.143,.844,.453);
        kit('flight',u,-5.567,0,.047)
      }
      tab(x,2.492,-6.566,3.641,1.936,.113,alloy);
      R8.printOn(m.parent,screenTexture(j<0?'航迹':'跑道'),x,2.492,-6.492,3.512,1.791);
      touch(j<0?'towerVisit':'fieldVisit',x,-2.651,tagName,j<0?towerInfo:()=>Trips.pick('机坪服务','三个工场都可由北面开口进入。',themes.map((t,i)=>[t[0],t[1]+'　·　'+t[2],()=>navigateTo('bayVisit1042'+i)])),1.566,0);
      tile(j*9.143,3.212,6.41,2.667,0x61898f,.021,wool);
      tile(j*9.143,4.381,6.129,.052,brass,.024);
      for(let k of S){
        const u=x+k*2.394;
        rod([u,5.098,-2.384],[u,6.194,-2.384],.032,alloy);
        m.disc(u,5.024,-2.384,.395,.182,green,steel,16);
        m.disc(u,4.912,-2.384,.371,.045,white,lit,16)
      }
      // The north side remains open around the original planters.
      const u=j*5.743;
      wall(u,-10.734,4.11,.174,2.981,true);
      tab(u,1.844,-10.565,3.121,1.627,.137,ink);
      R8.printOn(m.parent,screenTexture(j<0?'跑道':'航迹'),u,1.844,-10.481,3.008,1.518);
      for(let t of S)kit('flight',u+t*.624,-8.379,PI,.027)
   }
   plate(0,3.995,2.741,3.458,'塔台观景','OBSERVATION',0);
   for(let j of S)rod([j*1.284,4.152,2.728],[j*1.284,6.191,2.728],.031,silver);
   finish();
   const cab=begin('塔台 · 观景席与飞行信息',2880,C,-87.31,63);
   for(let j of S)for(let i=0;i<4;i++){
      const a=(i+.55)*.354*j,s=sin(a),c=cos(a);
      const p=(u,v,h)=>[11.7*s+u*c-v*s,h,-11.7*c+u*s+v*c];
      for(let k of S){
        // Exact station rotations and an inward offset on the existing
        // sloped monitor face, keeping its surround and lower keys.
        const pos=p(k*.872,-.159,1.538),key=k<0?'跑道':'航迹';
        R8.printOn(m.parent,screenTexture(key),...pos,1.263,.455,-a,true,-.31);
        const q=p(k*.872,-.139,1.163);
        tab(...q,1.291,.028,.061,mint,lit,0,-a);
        for(let n=0;n<6;n++){
          const t=p(k*.872-.421+.169*n,.16,1.081);
          tab(...t,.135,.036,.081,n%3?alloy:brass,steel,0,-a)
        }
      }
      const t=p(0,.337,1.068);
      m.disc(...t,.104,.019,black,steel,11);
      m.pipe([t,p(0,.321,1.171),p(-.042,.31,1.336),p(-.166,.385,1.499)],.019,black,steel,7,8);
      rod(p(-.169,.385,1.499),p(-.239,.44,1.542),.044,alloy);
      if(i%2===0){
        const [x,,v]=p(.076,1.571,0);
        kit('flight',x,v,PI-a,.014)
      }
   }
   for(let j of S){
      const u=j*6.47;
      tile(u,8.007,7.159,4.501,0x547882,.012,wool);
      for(let k of S){
         tile(u+3.327*k,8,.046,4.12,brass,.017);
         wall(u+k*3.273,8.467,.193,3.14,1.549)
      }
      chartDesk(u,8.611,j<0?'跑道':'dispatch');
      touch('towerMap'+j,u,6.977,j<0?'跑道图 · 观机':'塔台 · 中转指引',j<0?towerInfo:()=>AirConcourse104.site.transfer(),1.419);
      throwLight(u,7.68,8.045,6.689,.038);
      tab(u,3.354,8.711,4.322,.115,.228,alloy);
      tab(u,3.277,8.711,4.21,.067,.204,cream,lit);
      for(const k of S)rod([u+1.669*k,3.389,8.711],[u+1.669*k,5.739,8.711],.021,alloy)
   }
   finish()
 }
 tower();
 function trainStand(p,i){
    // The backrest wall is beyond the original boarding/cross-platform
    // route. No added solid intersects the track or the sliding gate.
    const j=i?1:-1,X=i?2690:1274.4,d=Express10.stations[1-i];
    const b=begin('机场快线 · '+p.name,X,p.y,p.z,72),x=-j*4.283,a=j*PI*.5;
    tile(x,0,1.654,4.044,0x487079,.042);
    for(let k of S){
       const u=x-j*.583;
       solid(u,1.784*k,.114,.121,3.928,ink,steel,'post',0);
       rod([u,3.184,k*1.784],[u,4.018,k*1.748],.051,grey);
       rod([u,3.723,k*1.784],[u+j*.581,4.064,k*1.784],.079,alloy);
       tab(u-j*.008,1.062,k*1.782,.153,.318,.158,brass);
       tab(u+j*.092,1.059,k*1.782,.059,.092,.108,mint,lit);
       for(let n=0;n<10;n++){
         const v=k*(.093+n*.157);
         tab(x+j*.022,.531,v,.673,.052,.133,wood,oak,.012)
       }
    }
    for(let k of [-1,0,1]){
       tab(x-j*.203,.807,k*1.136,.111,.465,1.069,k?green:blue,wool,.048);
       shade(x,1.17*k,1.224,1.734)
    }
    const w=x-j*.584;
    solid(w,0,.156,3.694,1.411,ink,steel,'sign',1.947);
    const tex=R8.canvasTexture(628,223,c=>{
       c.fillStyle='#193a53';c.fillRect(0,0,628,223);c.fillStyle='#87dfda';c.fillRect(0,0,628,7);
       const text=(s,x,y,r,col,l)=>{c.font='600 '+r+'px "PingFang SC",sans-serif';c.fillStyle=col;c.fillText(s,x,y,l)};
       text('机场快线',23,51,28,'#bfece7',167);text('EXPRESS',215,51,23,'#b5dae6',185);
       text('免费直达',477,49,25,'#ffe193',130);c.fillStyle='#608ba1';c.fillRect(24,114,577,5);
       for(let k=0;k<2;k++){
          const u=k?584:46;
          c.fillStyle=k?'#ffc070':'#95e5cf';c.beginPath();c.arc(u,116,14,0,TAU);c.fill();
          text(k?d.name:p.name,k?407:23,98,30,'#fbfff9',190)
       }
       text('乘车前按互动键',23,187,26,'#e8f2fd',239);
       text((Express10.length/1000).toFixed(2)+' km   /   约 '+Math.round(Express10.total)+' 秒',315,187,26,'#ffd385',294)
    },'机场快线 · '+p.name);
    R8.printOn(m.parent,tex,w+j*.088,2.652,0,3.418,1.219,a);
    tab(w+j*.104,3.382,0,.166,.073,3.596,mint,lit);
    tab(w,2.649,0,.171,1.011,3.543,blue);
    tag(w-j*.092,2.649,0,3.381,p.name,'AIRPORT   EXPRESS',-a);
    for(let k of S)for(let l=0;l<2;l++){
       const v=k*(1.716+l*.466);
       tile(0,v,2.255,.118,yellow,.048);
       for(let a=-5;a<=5;a++)m.disc(a*.197,.052,v,.041,.024,brass,steel,8)
    }
    finish()
 }
 Express10.stations.forEach(trainStand);
 frame.copy(save);
 let previously=false;
 function render(camera,quality){
    const p=camera.position,show=p.y<176&&((abs(p.x-2909)<466&&abs(p.z+85)<353)||(abs(p.x-1274)<109&&abs(p.z+165)<108));
    if(!show&&!previously)return;
    root.visible=show;previously=show;
    lit.emissiveIntensity=.171+1.228*nightMix.value;glowMat.opacity=.156*nightMix.value;
    pool.begin();
    for(const b of sites){
       const dist=(p.x-b.x)**2+(p.z-b.z)**2+((p.y-b.y-2.181)*1.53)**2;
       const reach=b.r*(quality===0?.762:quality===1?.883:1);
       b.o.visible=show&&dist<reach*reach;pool.mark(b.o,b.o.visible,dist,reach);
       if(b.glow)b.glow.visible=b.o.visible&&nightMix.value>.016;
       labels(b)
    }
    pool.end();
    for(const b of meshes.values()){
       let n=0;
       for(const e of b.all){
          const r=b.key==='flight'?(quality===0?18:33):(quality===0?44:66);
          e.o.visible=show&&e.o.parent.visible&&((p.x-e.x)**2+(p.z-e.z)**2+(p.y-e.y)**2<(r+(e.o.visible?4:0))**2);
          if(e.o.visible)n++
       }
       if(n&&!b.g){
          b.g=unpack(b.key);for(const q of b.all)q.o.geometry=b.g
       }else if(!n&&b.g){
          for(const q of b.all)q.o.geometry=blankGeom;
          b.g.dispose();b.g=null
       }
    }
 }
 root.visible=false;detailCallbacks.push(render);
 // Two apron desks are east of the street crowd's 3104 m boundary.
 // Borrow just one uniformed rig for the visible operations room, exactly
 // as the public banking halls do. Do not extend the global crowd radius.
 let clerk=null;
 function roster(cam,q){
   let nearest=null,best=q===0?13:22;
   const p=cam.position;
   if(root.visible&&p.z<-100&&abs(p.y-3.3)<4.1)for(let a of staff){
     const d=hypot(a.x-p.x,a.z-p.z);
     if(d<best){best=d;nearest=a}
   }
   if(!nearest){if(clerk)clerk.root.visible=false;return}
   if(typeof Crowd10==='undefined'||!Crowd10.reserve103)return;
   if(!clerk){
      clerk=Crowd10.reserve103('host');scene.add(clerk.root);
      Crowd10.assign103(clerk,'SHUTTLE');clerk.root.userData.desk103='SHUTTLE'
   }
   if(clerk.station!==nearest){
      clerk.station=nearest;clerk.identify?.(14211+staff.indexOf(nearest)*19);
      clerk.root.position.set(nearest.x,nearest.y+.046,nearest.z);
      clerk.root.rotation.y=PI
   }
   clerk.root.visible=!(abs(P.y-nearest.y)<1.8&&hypot(P.x-nearest.x,P.z-nearest.z)<.558);
   if(!clerk.root.visible)return;
   clerk.pose(state.time,0,false,'',0,best<4.3&&!!state.modal);
   Crowd10.attend103(clerk,state.time)
 }
 detailCallbacks.push(roster);
 let last=-1;
 game.tick(t=>{
    if(!root.visible||t-last<.612)return;last=t;
    const age=pose().t;
    for(const [k,g] of screens)if(age!==g.t)paint(k,g)
 });
 return partial9.airService1042={root,sites,points,areas,actions,staff,get clerk(){return clerk},meshes,screens,render};
})();
