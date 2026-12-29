// Central harbour south mouth. Perimeter shells, piled terraces and the
// original coast have separate collision records. Build after roads9, before
// physics, with Lift10 installed after travel. +z points towards the cove.
const Wharf10=(()=>{
 'use strict';
 const {model,group,hash,lerp:L,luminous:lit,plain,brushed,ipe}=R8;
 const {round,shape,rim,spin,lowE,tile,stone,walnut,bronze,linen,letters}=Finish10;
 const pearl=0xe1e9ea,slate=0x536e82,steel=0x98b4c5,ice=0x94dce4,ink=0x173344,
   teal=0x237f92,copper=0xba8157,wood=0xc58e59,led=0xffdfab,gold=0xdab479,deep=0x223d50;
 const F=1.94,root=group('中央港 · 南口双埠'),both=[-1,1],buildings=[],piers=[],actions=[],targets={},walks=[],solidList=[];
 const zero=()=>{},dryModel={panel:zero,disc:zero,bulb:zero,pole:zero,hoop:zero,face:zero,pipe:zero,primitive:zero};
 function solid(x,z,w,d,y,t,kind='wharfFurn',angle=0){
   let v=[x,z,w,d,angle/rad,y,t,kind];block(...v);solidList.push(v)
 }
 // Render the occupied storeys with real glass, and shade the outer low-E
 // coating elsewhere. The primary camera controls this cut even in mirrors.
 const anchor={value:new V(9e4,0,9e4)};
 const skin=R8.phong('蓝岬 · 丝印夹层幕墙',0xffffff,60,0x8da3b5,{vertexColors:true});
 skin.userData.islandLight=true;
 skin.customProgramCacheKey=()=>'bluecape10';
 skin.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{eyeWharf:anchor,sunWharf:solar9,duskWharf:nightMix,blueWharf:midnight9,grainWharf:{value:lut}});
   sh.vertexShader='varying vec3 wpWharf;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    wpWharf=(modelMatrix*vec4(position,1.)).xyz;`);
   sh.fragmentShader=`varying vec3 wpWharf; uniform vec3 sunWharf,eyeWharf;
   uniform float duskWharf,blueWharf; uniform sampler2D grainWharf;
   `+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=wpWharf;
     float H=floor(vColor.r*60.+.5)*.1;
     float storey=(p.y-1.94)/H;
     float row=floor(storey+.00002);
     vec3 N=inverseTransformDirection(normal,viewMatrix),eye=normalize(cameraPosition-p);
     float run=abs(N.z)>.7?p.x:p.z;
     float col=run*.557;
     vec2 tile=vec2(floor(col),row);
     vec2 fr=fract(vec2(col,storey));
     vec2 fw=min(fwidth(vec2(col,storey)),vec2(.28));
     float mullion=1.-smoothstep(.006,.016+fw.x,min(fr.x,1.-fr.x));
     float transom=1.-smoothstep(.034,.045+fw.y,min(fr.y,1.-fr.y)*.85);
     if(abs(1.94+H*(row+.5)-eyeWharf.y)<4.21&&distance(p.xz,eyeWharf.xz)<32.&&mullion<.57&&transom<.52)discard;
     vec3 ray=reflect(-eye,N);
     vec3 noise=texture2D(grainWharf,vec2(ray.x*.37+ray.z*.4,ray.y*.65)).rgb;
     float hashP=fract(sin(dot(tile,vec2(9.513,78.231)))*1541.57);
     float blockP=fract(sin(dot(floor(tile*vec2(.333,1.)),vec2(2.711,26.159)))*317.91);
     vec3 glassDay=mix(vec3(.021,.080,.126),vec3(.105,.33,.437),smoothstep(-.46,.01,ray.y));
     glassDay=mix(glassDay,vec3(.537,.744,.803),smoothstep(-.08,.038,ray.y+noise.r*.027));
     glassDay=mix(glassDay,vec3(.059,.242,.437),smoothstep(.04,.63,ray.y));
     glassDay+=smoothstep(.54,.734,noise.r)*.163;
     float horizon=smoothstep(.029,.054,ray.y+.03-.162*noise.b);
     glassDay*=.72+.28*horizon;
     float flash=pow(max(dot(sunWharf,ray),.0),156.);
     vec3 base=mix(vec3(.286,.61,.761),vec3(.465,.825,.885),vColor.g);
     vec3 sky=glassDay*base*(.68+.22*blockP+.064*hashP);
     sky=mix(sky,sky*vec3(1.25,.68,.713)+vec3(.08,.015,.025),duskWharf);
     sky+=flash*vec3(1.45,1.02,.725);
     sky=mix(sky,vec3(.006,.021,.056)+sky*.068,blueWharf);
     float lip=.09+.22*hashP;
     float shade=smoothstep(.22,.28,fr.y)*smoothstep(.0,.05,1.-fr.y-lip);
     float lamp=smoothstep(.48,.558,blockP)*(.52+.48*hashP);
     float privacy=.39+.61*smoothstep(.13,.155,fr.x+.09*blockP);
     vec3 fill=mix(vec3(.18,.37,.48),vec3(1.,.593,.272),step(.29,blockP-.28*hashP));
     sky+=fill*shade*privacy*(.041+lamp*(.083+blueWharf*.086))*duskWharf;
     float blind=smoothstep(.26,.29,blockP)*smoothstep(.37,.48,hashP);
     float shadeTop=mix(.91,.43,blind*hashP);
     float slats=.5+.5*sin(fr.y*74.);
     float blinds=smoothstep(shadeTop-.017,shadeTop,fr.y)*(.04+.092*slats*(1.-smoothstep(.005,.066,fw.y)));
     float office=smoothstep(.011,.072,abs(fr.x-.4))*smoothstep(.721,.739,fr.y)*(1.-smoothstep(.748,.768,fr.y));
     sky=sky*(.75+.178*hashP+.059*slats*blind*(1.-smoothstep(.0,.046,fw.y)))+vec3(.62,.781,.845)*blinds*(1.-blueWharf*.83);
     sky+=office*lamp*vec3(.32,.24,.153)*(.41+.59*duskWharf)*(1.-smoothstep(.02,.085,fw.y));
     sky*=.88+.12*smoothstep(.0,.135,1.-fr.y);
     float beam=max(transom,mullion*(1.-smoothstep(.081,.26,fw.x)));
     outgoingLight=mix(sky,vec3(.022,.052,.075)*(.74+.36*blockP)*(1.-.69*blueWharf),beam*.91);
     #include <opaque_fragment>`)
 };
 // Broad tint for late sun in the reading lounges. No per-room point lights.
 const floorMat=R8.phong('海盐磨石 · 楼层',0xffffff,38,0x363a40,{vertexColors:true});
 floorMat.userData.islandLight=true;
 floorMat.customProgramCacheKey=()=>'wharfFloor10';
 floorMat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{shadeWharf:nightMix,stoneWharf:{value:islandTextures.stone}});
   s.vertexShader='varying vec3 wf;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wf=position;');
   s.fragmentShader='varying vec3 wf;uniform float shadeWharf;uniform sampler2D stoneWharf;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 a=wf.xz*.723,b=abs(fract(a)-.5);
    float joint=smoothstep(.493-length(fwidth(a))*.6,.503,max(b.x,b.y))*(1.-smoothstep(.025,.15,length(fwidth(a))));
    float grain=texture2D(stoneWharf,a*.422).r;
    float band=1.-smoothstep(1.8,1.87,abs(wf.x));
    vec3 roomTint=mix(vec3(.089,.099,.117),vec3(.41,.269,.148),shadeWharf);
    float pool=.34+.66*pow(.5+.5*cos((wf.x-1.2)*1.076)*cos(wf.z*1.149),2.);
    outgoingLight=(outgoingLight+diffuseColor.rgb*roomTint*pool)*(.894+grain*.38-.197*joint+.083*band);
    #include <opaque_fragment>`)
 };
 function sides(path,fn){for(let n=0;n<path.length;n++)fn(path[n],path[(n+1)%path.length],n)}
 function span(m,a,b,y,h,c,mat){
   const [x,z]=a,[u,v]=b;
   m.face([u,y,v],[x,y,z],[x,y+h,z],[u,y+h,v],c,mat)
 }
 function lineBody(fn,a,b,w,y,t,kind){
   fn((a[0]+b[0])/2,(a[1]+b[1])/2,w,hypot(a[0]-b[0],a[1]-b[1])+.012,y,t,kind,Math.atan2(b[0]-a[0],b[1]-a[1]))
 }
 function band(m,b,y,h,r,c,mat=plain,n=3){
   const ring=shape(0,0,b.w+2*r,b.d+2*r,2.5+r,n);
   rim(m,ring,null,y,h,c,mat)
 }
 // The roof and projecting brise-soleil use strips with a real lower return.
 function eave(m,b,y,thick,reach,c,f=0,light=false,n=3){
   const contour=r=>{
     const ring=shape(0,0,b.w+2*r,b.d+2*r,2.5+r,n);
     if(!f)return ring;
     let out=[];
     sides(ring,(a,k,j)=>{
       let N=j%(n+1)===n?(n===1?4:10):1;
       for(let i=0;i<N;i++)out.push([L(a[0],k[0],i/N),L(a[1],k[1],i/N)])
     });
     return out
   };
   const rimA=contour(0),rimB=contour(reach);
   const coords=(p,j)=>[p[0],y+j+(f?f(p[0],p[1]):0),p[1]];
   sides(rimA,(a,k,j)=>{
     const q=rimB[j],r=rimB[(j+1)%rimA.length],p=coords;
     m.face(p(q,0),p(r,0),p(r,thick),p(q,thick),c);
     m.face(p(q,thick),p(a,thick),p(k,thick),p(r,thick),c);
     m.face(p(r,0),p(k,0),p(a,0),p(q,0),steel);
     if(light)m.face(p(r,0),p(q,0),p(q,-.058),p(r,-.058),ice,lit)
   })
 }
 // Each entry is both a lift destination and the brief for a fitted interior.
 // Charts are sampled once from the navigable strait. The replay uses
 // the ferry's own path, acceleration and timebase without issuing a ticket.
 let waterPlate103=null;
 const paired103=new Map();
 function plate103(){
   if(waterPlate103)return waterPlate103;
   const c=document.createElement('canvas');c.width=480;c.height=228;
   const p=c.getContext('2d');
   for(let y=0;y<228;y+=2)for(let x=0;x<480;x+=2){
      const gap=coast((x-197)/.784,(y-117)/.784-670);
      p.fillStyle=gap<0?'#326659':gap<3?'#a9cba8':gap<13?'#216b73':'#134654';
      p.fillRect(x,y,2,2)
   }
   p.strokeStyle='rgba(196,238,229,.13)';p.lineWidth=1;
   for(let k=0;k<480;k+=39.2){
     p.beginPath();p.moveTo(k,0);p.lineTo(k,228);p.moveTo(0,k);p.lineTo(480,k);p.stroke()
   }
   return waterPlate103=c
 }
 function console103(g,b,i,x,z,gap=.921,offset=0){
   const key=b.key+'-'+i+'-'+x+'-'+z,base=(i+Number(x<0)+Number(z>0))%Harbor9.routes.length;
   const {ink}=HarborStudio103;
   const make=(side)=>{
     const tex=R8.canvasTexture(480,282,()=>{},side<0?'北海峡 · 航迹回放':'航线核对表');
     tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
     const card=R8.printOn(g,tex,x+side*gap,1.211+offset,z-.119,.743,.436,0,true,-.078);
     card.renderOrder=1;
     return tex
   };
   const maps=[make(-1),make(1)];
   let last='';
   function redraw(lane=base,portion=.33,playing=false){
     const stamp=lane+'-'+Math.round(portion*120)+'-'+playing;
     if(last===stamp)return;
     last=stamp;
     const route=Harbor9.routes[lane],ports=Harbor9.piers;
     const ship=Harbor9.pose(route,portion,route.a,portion*route.duration);
     const chart=maps[0].image.getContext('2d'),sheet=maps[1].image.getContext('2d');
     const honey='#ffcb70',white='#f4f3df',aqua='#9be1d4',deep='#143b48';
     const dot=(x,y,r,col)=>{chart.beginPath();chart.fillStyle=col;chart.arc(x,y,r,0,TAU);chart.fill()};
     const point=(x,z)=>[197+.784*x,160+.784*(z+670)];
     chart.fillStyle='#102d38';chart.fillRect(0,0,480,282);
     chart.drawImage(plate103(),0,43);
     ink(chart,(i+1)+'F  '+briefs103[b.id][i][0]+(playing?'  /  回放':'  /  预览'),15,29,20,white,296,600);
     ink(chart,Math.round(portion*route.duration)+' s   /   '+Math.ceil(route.duration)+' s',345,28,18,honey,124,600);
     for(const r of Harbor9.routes){
       chart.beginPath();
       for(let j=0;j<=36;j++){
         const p=r.curve.getPointAt(j/36),q=point(p.x,p.z);
         if(!j)chart.moveTo(...q);else chart.lineTo(...q)
       }
       chart.strokeStyle=route===r?honey:'#6fa7a9';chart.lineWidth=route===r?3:1.4;chart.stroke()
     }
     for(let [j,p] of ports.entries()){
        const [x,z]=point(...p.berth);dot(x,z,5.35,j===route.a||j===route.b?honey:aqua);
        ink(chart,p.name,j===2?x+9:x-122,z+6,17,white,110)
     }
     const pos=point(ship.x,ship.z);
     chart.save();chart.translate(...pos);chart.rotate(ship.yaw);
     chart.fillStyle='#fff4c0';chart.beginPath();chart.moveTo(0,-11);chart.lineTo(6,8);chart.lineTo(0,5);chart.lineTo(-6,8);chart.fill();chart.restore();
     ink(chart,'N',443,77,16,white,20);chart.fillStyle=aqua;chart.fillRect(449,82,2,20);
     chart.beginPath();chart.moveTo(444,89);chart.lineTo(450,78);chart.lineTo(456,89);chart.fill();
     sheet.fillStyle='#eef1e8';sheet.fillRect(0,0,480,282);sheet.fillStyle=deep;sheet.fillRect(0,0,480,52);
     ink(sheet,(i+1)+'F  /  '+b.floors[i],14,35,23,white,355,600);ink(sheet,'海燕号',392,33,18,honey,75);
     for(let [j,r] of Harbor9.routes.entries()){
       const y=57+j*53;
       sheet.fillStyle=j===lane?'#addaca':'#fffdf3';sheet.fillRect(8,y,464,49);
       if(j===lane){sheet.fillStyle='#cf8042';sheet.fillRect(8,y,6,49)}
       ink(sheet,ports[r.a].name+' → '+ports[r.b].name,20,y+31,18,deep,258,600);
       ink(sheet,Math.round(r.length)+' m',299,y+30,18,deep,73);
       ink(sheet,Math.ceil(r.duration)+' s',395,y+30,18,deep,63)
     }
     ink(sheet,'航向 '+((ship.yaw*180/PI+360)%360).toFixed(0)+'°',20,257,22,deep,148);
     ink(sheet,ship.speed.toFixed(1)+' m/s',177,257,22,deep,127);
     ink(sheet,'单程 '+civicSpec.services.ferry.price+' 岛币',324,257,19,deep,145);
     for(let t of maps)t.needsUpdate=true
   }
   redraw();
   const record={key,base,redraw,gap,offset};
   g.userData.panels103??=[];g.userData.panels103.push(record);
   paired103.set(key,record)
 }
 function useDesk103(b,i,x,z){
   room(b,i);
   const key=b.key+'-'+i+'-'+x+'-'+z,unit=paired103.get(key);
   if(!unit)return;
   const Y=b.levels[i];
   let lane=unit.base,age=0,focus=0,held=false;
   const route=()=>Harbor9.routes[lane],label=()=>Harbor9.piers[route().a].name+' 至 '+Harbor9.piers[route().b].name;
   const s={kind:'rest9',title:b.floors[i]+' · 海燕号航线回放',
     buttons:[
       ['KeyQ','下一条航线',()=>{lane=(lane+1)%Harbor9.routes.length;age=0}],
       ['KeyC','海图 / 数据',()=>{focus=1-focus}],
       ['Space','暂停 / 继续',()=>{held=!held}],
       ['KeyR','进入'+tasks[b.id],()=>{Trips.leave(true);playWharf(b,i)}],
       ['KeyE','离开',()=>Trips.leave(true),'main']
     ]};
   s.tick=dt=>{
     const r=route();
     if(!held)age=(age+dt)%r.duration;
     unit.redraw(lane,age/r.duration,true);
     Trips.status(label()+'　'+Math.round(r.length)+' 米 · '+Math.ceil(r.duration)+' 秒','航程预览 · '+(held?'已暂停':'正在回放')+' · 前往海风客运港可购票')
   };
   s.lens=()=>{
     const u=x+(focus?1:-1)*unit.gap;
     Trips.camera(b.x+b.s*u,Y+1.336+unit.offset,b.z+b.s*(z+.688),(b.s>0?0:PI)+s.pan,-.149+s.tilt,47)
   };
   s.free=()=>{if(paired103.get(key)===unit)unit.redraw(lane)};
   Trips.begin(s)
 }
 function rest103(b,i,x,z,j){
   const title=b.floors[i]+' · 临窗座';
   const r={kind:'rest9',title,buttons:[['Space','留影',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(true),'main']]};
   r.tick=()=>Trips.status(title,'拖动视角环顾，空格留影');
   r.lens=()=>Trips.camera(b.x+b.s*x,b.levels[i]+1.319,b.z+b.s*(z-j*.119),
     (b.s*j===1?0:PI)+r.pan,-.094+r.tilt,64);
   Trips.begin(r)
 }

 const wharfUses={
   harborlab:['航运服务大厅','码头总调度','港图资料室','集装箱配载室','船舶代理处','气象会商室','航线推演室','远洋联络组','数字海图室','船东会客厅','潮流研究组','冷链调配室','靠港计划室','联合值班室','航运数据室','领航员休息厅','海上气象台','近岸测绘组','海运档案馆','配载模拟室','航务研讨室','国际联运组','航道设计室','船模陈列厅','海事研修室','远洋计划室','港口沙盘厅','船务签约厅','港湾设计院','观海会客厅','天际调度台','蓝岬观景廊'],
   salon:['海色序厅','礁影拼贴展','渔帆绘画展','潮光雕塑厅','海天调色室'],
   press:['油墨体验台','活版印刷室','海报装帧间'],
   expo:['观众服务厅','滨海设计展','岛屿模型展','会务洽谈区','蓝色科技展','城市规划展','创意路演厅','国际会议厅','会展观景厅'],
   shells:['鲜味市集','渔港餐厅','海景小宴厅'],
   signal:['船员接待厅','旗语学堂','帆船模型厅','海图研习室','船长会客厅','观帆茶座']
 };
 // Programme, object, service island, four window bays (NW NE SW SE),
 // screen run, soffit, west workroom. Bay order follows local +z, including
 // the return side of the south quay. These are also the action anchors.
 const briefs103={
  harborlab:[
   ['船期问询','折页旁取阅登船指南','shop','welcome','window radar mapseat daybed','foyer','cloud','ferry'],
   ['舷侧靠泊','按岸桥与缆桩核对泊位','berth','radio','desk desk pilot nook','watch','line','radio'],
   ['图幅检索','沿索引查找展开海图','plotter','folio','shelf atlas rolls reader','library','beam','drawer'],
   ['配箱校核','辨认吊具下的重箱与空箱','crane','boxes','pilot relay atlas bench','yard','truss','stack'],
   ['代理交接','查验委托书与交船印章','agency','seal','atlas desk relay reader','suite','panels','ferry'],
   ['风场会商','对照风向袋和杯式风速计','wind','met','radar meteo atlas window','forum','orbit','chart'],
   ['航标推演','按浮标位置模拟进出港','buoys','chart','mapseat ferry desk bench','lab','truss','markers'],
   ['短波联络','追踪抛物面天线的馈源','dish','radio','relay pilot relay daybed','signal','panels','radio'],
   ['航迹叠绘','阅读背光图台和叠片','light','folio','atlas relay atlas reader','chart','beam','plotter'],
   ['船东茶叙','比较木帆船与船体线型','yacht','tea','nook timber treaty window','saloon','cloud','tea'],
   ['潮汐采样','沿采水瓶找到中心探头','rosette','met','pilot atlas relay bench','lab','line','bottles'],
   ['冷链交割','从风道追踪分区冷柜','chill','cold','relay relay desk window','yard','panels','cold'],
   ['泊位编组','对照船首缆与护舷位置','dock','chart','desk atlas relay reader','watch','truss','markers'],
   ['海事交班','查看值班电话和对讲机架','calls','radio','pilot desk desk bench','watch','beam','locker'],
   ['航时比对','循透明机门查看光纤跳线','racks','data','relay atlas pilot nook','signal','line','drawer'],
   ['领航休整','辨认救生衣和领航包','kit','tea','daybed locker tea nook','rest','cloud','tea'],
   ['高空测风','寻找探空气球下的仪器盒','balloon','met','atlas pilot desk window','weather','orbit','meteo'],
   ['岸基测角','对齐三脚架与测量标尺','survey','folio','pilot relay atlas bench','chart','panels','rolls'],
   ['航海编目','查看索引抽屉与布面年鉴','files','seal','rolls atlas shelf reader','library','line','shelf'],
   ['稳性校验','观察舱骨和逐层配重','cutaway','boxes','atlas pilot desk nook','yard','beam','stack'],
   ['引航圆桌','沿席位核对发言次序','round','report','panel notes desk bench','forum','panels','chart'],
   ['跨海转运','沿小车轨道寻找中转箱','rail','boxes','relay desk atlas window','yard','truss','dock'],
   ['航道放样','对照曲线尺和模型水道','channel','draw','atlas desk pilot reader','chart','line','rolls'],
   ['船型鉴赏','寻找肋骨与甲板的接合处','ribs','timber','timber ferry tools bench','gallery','beam','yacht'],
   ['驾驶研修','辨认舵轮和双车钟','helm','report','notes panel pilot reader','forum','truss','radar'],
   ['大圆航线','沿经线追踪远洋航段','globe','chart','desk pilot atlas daybed','suite','orbit','rolls'],
   ['堆场踏勘','找到防波堤内的货运栈桥','port','dock','markers dock chart nook','gallery','panels','crane'],
   ['合约会签','核对双份文书与签字笔','treaty','seal','flags notes desk window','suite','cloud','tea'],
   ['剖面审图','观察桁架屋盖下的码头','terminal','draw','atlas relay desk reader','lab','beam','plotter'],
   ['湾景小聚','从望远镜前看向海湾','optic','tea','window tea timber daybed','saloon','orbit','yacht'],
   ['夜航指挥','沿雷达刻度查找目标方位','radar','radio','pilot desk relay bench','signal','truss','globe'],
   ['海天观测','调节倍率眺望港湾','scope','chart','bench markers mapseat window','view','cloud','telescope']
  ],
  salon:[
   ['海色导赏','从色票认识本馆藏品','shop','paint','easel wave tools window','foyer','orbit','mobile'],
   ['碎瓷拼贴','分辨磨砂与釉面碎片','mosaic','tile','tiles easel palette bench','gallery','line','tiles'],
   ['风帆写生','近看画架、绷框和调色台','easel','paint','yacht canvas palette reader','atelier','beam','canvas'],
   ['潮光装置','绕看错层的透光弧片','wave','glass','mobile tiles timber daybed','view','panels','mosaic'],
   ['色彩采集','按色相查找颜料抽屉','pigment','paint','easel palette canvas nook','lab','cloud','wave']
  ],
  press:[
   ['滚墨试色','观察上墨辊和套准规','pressShop','press','rollers palette paper bench','atelier','line','dryer'],
   ['铅字压印','沿曲柄找到压印平台','flywheel','type','typecase paper rollers reader','yard','beam','typecase'],
   ['海报锁线','查看绷书架的麻绳和线帖','bind','paper','dryer easel typecase window','library','panels','paper']
  ],
  expo:[
   ['展会签到','从导览台确认楼层与动线','shop','welcome','nook terminal models window','foyer','truss','island'],
   ['海岸构造','检查挑檐与遮阳片的关系','canopy','draw','tools terminal panel bench','atelier','beam','wave'],
   ['岛屿地貌','沿木质等高层寻找海湾','island','map','ferry markers chart reader','gallery','orbit','channel'],
   ['项目洽谈','对照样板和设计委托书','contract','report','tea panel desk nook','suite','line','models'],
   ['离岸供电','从风机追踪浮式能源阵列','power','data','globe tools meteo window','weather','truss','dish'],
   ['路网规划','沿跨河桥梁寻找城市中心','city','map','channel chart models bench','lab','panels','terminal'],
   ['方案路演','观察路演台和观众席','stage','draw','models chairs relay reader','forum','beam','mic'],
   ['同声传译','寻找译席上的监听耳机','summit','report','mic flags desk daybed','suite','orbit','calls'],
   ['建筑远眺','透过双筒镜寻找港口天际线','binocular','tea','window city tea bench','view','cloud','optic']
  ],
  shells:[
   ['鲜货分拣','沿冰台确认当日食材','market','seafood','grill trays supper pairs','yard','truss','market'],
   ['港味现烤','在炙烤台旁查看今日配餐','kitchen','grill','supper grill pairs supper','saloon','cloud','noodle'],
   ['海景茶宴','观赏茶具和分餐转盘','dessert','sweet','banquet tea supper nook','suite','orbit','sweet']
  ],
  signal:[
   ['帆队报到','识别本队出航用具','shop','rope','bench kit yacht daybed','foyer','beam','flags'],
   ['国际旗语','观察缆绳上的双色信号旗','flags','flags','chairs ropes relay window','forum','panels','kit'],
   ['索具装配','分辨主帆和前帆的索具','sails','timber','tools timber yacht reader','gallery','truss','ribs'],
   ['方位量读','对准分规、直尺与罗盘','compass','folio','chart notes atlas bench','chart','line','markers'],
   ['船长掌舵','识别辐条和铜质舵轴','wheel','rope','nook flags mapseat window','saloon','orbit','helm'],
   ['观帆煮茶','寻找陶壶和茶盏的摆位','cha','tea','daybed telescope pairs reader','rest','cloud','sails']
  ]
 };
 // One-shot inspection cameras use the existing seated session. They never
 // move a player or keep a room alive after the session has been left.
 function watch103(b,i,x,z,focus,spot){
    const [what,hint]=briefs103[b.id][i],title=b.floors[i]+' · '+what;
    const view=focus==='scope'||focus==='optic'||focus==='binocular',Y=b.levels[i];
    let near=false,side=0,time=0,running=false;
    const mechanism=room(b,i).userData.motion103;
    const drive=t=>{for(const part of mechanism||[])part(t)};
    const s={kind:'rest9',title,buttons:[
       ['KeyQ',view?'镜内 / 镜外':'左侧 / 右侧',()=>{side=1-side}],
       ['KeyC','变焦',()=>{near=!near}],
       ...(mechanism?[['KeyF','运转 / 暂停',()=>{running=!running}]]:[]),
       ['Space','留影',()=>Trips.snapshot(title)],
       ['KeyR',tasks[b.id],()=>{Trips.leave(true);playWharf(b,i)}],
       ['KeyE','离开',()=>Trips.leave(true),'main']
    ]};
    s.tick=dt=>{
       if(running){time+=dt;drive(time)}
       Trips.status(title,hint+'　·　'+(near?'近看':'全景')+(mechanism?(running?'　运转中':'　已停机'):''))
    };
    if(mechanism)s.free=()=>drive(0);
    s.lens=()=>{
       const sight=view&&side,dx=sight?.94:-spot,dz=sight?.12:(side?1:-1)*.93;
       const yaw=sight?PI*.5:Math.atan2(-dx,dz);
       Trips.camera(b.x+b.s*(x+dx),Y+(sight?1.69:near?1.82:2.13),b.z+b.s*(z+dz),
          (b.s===1?0:PI)+yaw+s.pan,(sight?-.095:Math.atan2((near?1.112:1.19)-(near?1.82:2.13),hypot(dx,dz)))+s.tilt,
          sight?(near?14:37):near?34:62)
    };
    Trips.begin(s)
 }
 function furnishWharf(b,i,m,solid,tag){
   const {plain,walnut,bronze,linen,spin}=Finish10,{hash,luminous:lit}=R8;
   const B=(...args)=>m.panel(...args),D=(...args)=>m.disc(...args),Q=(...args)=>m.face(...args),{id,w,d,h}=b, use=wharfUses[id][i], H=h-.485;
   const navy=0x1c3547,paper=0xf7edd9,oak=0xbe875a,gold=0xd9ae70,ice=0xb6dedf,coral=0xd86348,sun=0xffdc9c;
   const tones=[0x2d7584,0x406998,0x3b8d83,0x506984,0xb55143,0x926842],a=tones[(i+Object.keys(wharfUses).indexOf(id))%6];
   const mx=w*.5-1.16,mz=d*.5-1.16,X=(mx+2.6)*.5,Z=mz*.691,both=[-1,1];
   const gallery=id==='salon', dining=id==='shells', ink=id==='press',expo=id==='expo',club=id==='signal';
   const archive=/资料|档案|装帧|印刷/.test(use), relax=/会客|观景|休息|茶座|小宴|服务|接待/.test(use);
   const talks=/会议|会商|洽谈|研讨|研修|推演|签约|学堂|研习|路演/.test(use);
   const exhibit=gallery||/沙盘|模型|船模|设计展|科技展|规划展/.test(use);
   const accent=gallery||ink?coral:dining?0xeaa95c:ice;
   const shade=HarborStudio103.grounding(m.parent),floorY=i?.006:.019;
   function drawingKit103(x,z){
     if(m===dryModel)return;
     // A bound log, tabbed route notes, clocked pencil and brass dividers.
     const tex=R8.canvasTexture(464,334,(c,W,H)=>{
        c.fillStyle='#fff7e1';c.fillRect(0,0,W,H);
        c.fillStyle='#ae9b7c';c.fillRect(230,0,4,H);
        const text=HarborStudio103.ink;
        for(let k=0;k<2;k++){
           text(c,k?'靠港记录':'值班日志',17+k*231,49,26,'#234847',193,600);
           for(let n=0;n<8;n++){
              c.fillStyle='#abbbad';c.fillRect(19+k*231,79+n*30,181,2);
              if(n>=5)continue;
              const r=Harbor9.routes[n%3];
              text(c,k?Harbor9.piers[r.b].name:'海燕号  /  '+Math.ceil(r.duration)+' 秒',22+k*231,102+n*30,18,'#3a5355',176)
           }
        }
     },'调度笔记');
     R8.printOn(m.parent,tex,x,.843,z+.19,.387,.292,0,false,-PI/2);
     const X=x-1.669;
     D(X,.836,z+.117,.076,.085,0xcfd6ca,plain,12);
     D(X,.879,z+.117,.066,.006,0x8e5e35,plain,10);
     m.hoop(X-.073,.848,z+.117,.034,.009,0xbfcdbd,plain,'z',9);
     for(let j=0;j<3;j++)B(X,.811+j*.024,z-.26,.346,.023,.342,[navy,0x736050,0xd9cca9][j],linen);
     for(const k of both){
        const U=x+k*.921;
        B(U,.79,z+.312,1.113,.016,.404,0x49585d,linen);
        B(U,.801,z+.507,1.077,.008,.009,0x98ada8);
        B(U,.81,z-.151,.351,.034,.268,0x242e32,brushed);
        B(U,.892,z-.269,.108,.136,.081,navy,brushed);
        B(U,.972,z-.225,.198,.062,.118,0x898f8d,brushed)
     }
     B(x,.338,z-.042,.54,.589,.852,0x9e865e,walnut);
     B(x,.052,z-.051,.531,.084,.745,0x515f62,brushed);
     for(let j=0;j<3;j++){
       B(x,.16+.181*j,z+.399,.503,.166,.033,0xbfa47e,walnut);
       B(x,.19+.181*j,z+.426,.163,.018,.029,navy,brushed)
     }
     shade(x,floorY,z,5.32,2.61);
     for(const k of both)shade(x+1.661*k,floorY,z,.586,1.746)
   }
   // Two folded leaves per blade. The broad bases are enclosed by the pot.
   function plant(x,z,small=false){
     const s=small?.74:1;
     spin(m,x,0,z,[[.231,0],[.348,.41],[.349,.5],[.29,.5],[.29,.454],[0,.454]],small?oak:paper,plain,9);
     solid(x,z,small?.818:1.108,small?.818:1.108,0,small?1.484:1.792);
     for(let k=0;k<11;k++){
       const t=k*2.4+i,dx=Math.cos(t),dz=Math.sin(t),r=s*(.21+.331*hash(k,23)),y=.54+s*(.93+.4*hash(k,11)-r*.71);
       const p=[x+.14*dx,.45,z+.14*dz],q=[x+dx*r,y,z+dz*r],v=[x+dx*r*.64,y-.21,z+dz*r*.64];
       for(const j of both)Q(p,[v[0]+j*.108*dz,v[1]-.017,v[2]-j*.108*dx],q,v,[0x28583e,0x4e8560,0x729d4c][(k+j+1)%3],plain)
     }
   }
   // Shade, lining and a small warm aperture; the bottom clears a jumping player.
   function pendant(x,z){
     B(x,H-.289,z,.025,.578,.025,navy);
     spin(m,x,H-.81,z,[[.428,0],[.37,.139],[.118,.266],[.059,.268]],dining?oak:a,dining?walnut:bronze,9);
     D(x,H-.782,z,.393,.042,sun,lit,9);
     solid(x,z,.855,.855,H-.81,H,'wharfLight')
   }
   function hanging(x,z,len,along=false){
     const y=H-.46;
     for(const j of both)B(x+(along?0:j*len*.38),H-.21,z+(along?j*len*.38:0),.025,.49,.025,navy);
     B(x,y,z,along?.21:len,.104,along?len:.21,gold,bronze);
     B(x,y-.061,z,along?.159:len-.048,.026,along?len-.048:.159,sun,lit);
     solid(x,z,along?.21:len,along?len:.21,y-.078,H,'wharfLight')
   }
   // Laminated wraparound backs have a separate padded liner. The two
   // base designs share their dimensions with the physical seat footprint.
   function seat(x,z,j,c,task=false){
     const y=task?.472:.455,shell=task?0x263f4b:0x87664e;
     solid(x,z+j*.021,.617,.637,0,task?1.102:.958);
     if(m===dryModel)return;
     shade(x,floorY,z,.926,.937);
     if(task){
       D(x,.238,z,.044,.389,navy,bronze,9);D(x,.298,z,.026,.279,0xb8c0bc,brushed,9);
       for(let r=0;r<5;r++){
         const phi=r*TAU/5+.33,u=sin(phi),v=cos(phi);
         const a=x+u*.254,b=z+v*.254;
         m.pole([x,.168,z],[a,.091,b],.023,0x35464e,brushed,5);
         m.pole([a-.028*v,.049,b+.028*u],[a+.028*v,.049,b-.028*u],.046,navy,plain,7)
       }
       m.pole([x,.372,z],[x,.431,z+j*.23],.034,navy,brushed,6);
       m.pole([x,.424,z+j*.233],[x,.851,z+j*.294],.036,navy,brushed,7)
     }else for(const k of both){
       const p=x+.21*k;
       m.pole([p,.415,z+.169],[x+.258*k,.019,z+.226],.022,oak,walnut,7);
       m.pole([p,.415,z-.169],[x+.258*k,.019,z-.226],.022,oak,walnut,7)
     }
     round(m,x,y-.103,z,.551,.553,.064,.133,shell,walnut,3);
     round(m,x,y-.052,z,.542,.543,.103,.141,task?0x778f92:c,linen,4);
     const top=task?1.073:.904;
     const at=(t,h,r)=>[x+sin(t)*(.292+r),h,z+j*(cos(t)*(.339+r)-.096+.103*(h-y))];
     const angle=task?.963:1.254;
     for(let k=0;k<11;k++){
       const u=angle*(k/5.5-1),v=angle*((k+1)/5.5-1);
       const high=t=>top-.092*(t/angle)**2,l=task?.532:.48;
       const U=high(u),V=high(v);
       Q(at(u,l,.014),at(v,l,.014),at(v,V,.014),at(u,U,.014),shell,task?plain:walnut);
       Q(at(u,l,-.028),at(v,l,-.028),at(v,V,-.028),at(u,U,-.028),task?0x466777:c,linen);
       Q(at(u,U,.014),at(v,V,.014),at(v,V,-.028),at(u,U,-.028),0xc3b6a1,linen);
       Q(at(u,l,.014),at(v,l,.014),at(v,l,-.028),at(u,l,-.028),shell,plain);
       if(!k||k===10){
         const t=k?v:u;
         Q(at(t,l,.014),at(t,high(t),.014),at(t,high(t),-.028),at(t,l,-.028),shell,walnut)
       }
     }
     for(const k of both){
       const a=x+k*.177;
       m.pole([a,y-.085,z+j*.154],[a,y+.184,z+j*.229],.019,0xa4967c,brushed,6);
       B(a,y+.165,z+j*.227,.052,.066,.041,0x665749,brushed)
     }
     if(task)for(const k of both){
       B(x+k*.282,.54,z+j*.052,.031,.266,.041,navy,brushed);
       B(x+k*.282,.687,z-j*.031,.061,.031,.297,0x3b494c,linen)
     }
   }

   function table(x,z,len,depth,top=.794,c=oak){
     B(x,top-.052,z,len,.104,depth,c,walnut);
     B(x,top-.128,z,len-.17,.051,depth-.138,navy);
     for(const j of both)B(x+j*(len*.5-.26),(top-.143)/2,z,.117,top-.143,depth-.22,gold,bronze);
     solid(x,z,len,depth,0,top)
   }
   function monitor(x,z){
     B(x,.807,z-.065,.312,.022,.24,navy,brushed);
     B(x,.975,z-.059,.054,.337,.05,0x71858a,brushed);
     B(x,1.213,z,.797,.483,.049,0x202f36,brushed,0,[-.078,0,0]);
     B(x,1.201,z-.047,.471,.288,.053,0x949b95,brushed);
     B(x,1.001,z+.012,.049,.006,.011,a,lit);
     // Low profile keyboard, separate control key and scroll track.
     B(x,.812,z+.476,.448,.029,.157,0x465254,bronze);
     for(let row=0;row<5;row++)for(let col=0;col<15;col++){
       if(row===4&&col>3&&col<10)continue;
       B(x+(col-7)*.028+(row===4&&col===3?.084:0),.832,z+.417+row*.029,
          row===4&&col===3?.193:.024,.011,.022,row===0&&col===0?coral:0xd9dfdb,plain)
     }
     round(m,x+.348,.797,z+.415,.227,.269,.012,.024,navy,linen,2);
     round(m,x+.348,.81,z+.42,.077,.136,.034,.037,0xd5dcd6,brushed,3);
     B(x+.348,.846,z+.383,.009,.009,.03,navy,brushed);
     m.pole([x,.919,z-.081],[x+.041,.796,z-.263],.009,navy,plain,5);
     D(x+.041,.797,z-.263,.042,.013,navy,brushed,10)
   }
   function office(x,z){
     // A view down the channel remains clear between the acoustic returns.
     drawingKit103(x,z);
     B(x,.758,z,3.831,.072,1.323,0xcab18f,R8.oak);
     B(x,.683,z-.344,3.694,.086,.239,navy,brushed);
     B(x,.608,z-.389,3.273,.061,.166,0x8a9596,brushed);
     solid(x,z,3.845,1.337,0,.879);
     solid(x,z-.19,.29,.354,.877,1.13);
     solid(x+1.485,z+.02,.586,.282,.879,1.565)
     for(const j of both){
       const X=x+j*1.66;
       B(X,.385,z-.061,.108,.684,.326,0x617779,brushed);
       B(X,.045,z,.187,.089,1.044,navy,brushed);
       B(X,.722,z,.149,.072,1.166,navy,brushed);
     }
     if(m!==dryModel){
       for(const j of both)monitor(x+j*.921,z-.158);
       console103(m.parent,b,i,x,z)
     }else{
       for(const s of both)solid(x+s*.921,z-.158,.805,.272,.794,1.461);
       touch(b,i,x,z+1.457,use+' · 操作双屏',()=>useDesk103(b,i,x,z),1.742,.671)
     }
     for(const j of both)seat(x+j*.921,z+1.052,1,a,true);
     // Annotated logbook, pencil, radio handset and gooseneck microphone.
     B(x,.808,z+.19,.413,.022,.316,0x9e583e,linen);
     B(x,.824,z+.19,.406,.017,.308,paper);
     B(x,.835,z+.19,.008,.004,.309,0xc0b399);
     for(let k=0;k<7;k++){
       B(x-.102,.837,z+.109+k*.024,.123+.044*hash(k,i),.002,.004,0x728388);
       B(x+.074,.837,z+.109+k*.024,.073+.055*hash(k,i+5),.002,.004,0x6e8a81)
     }
     m.pole([x+.188,.842,z+.267],[x+.269,.847,z+.079],.008,gold,bronze,5);
     B(x,.825,z-.284,.284,.061,.199,navy);
     for(let k=0;k<3;k++)B(x-.073+.042*k,.862,z-.243,.031,.012,.037,k?ice:coral,lit);
     m.pole([x,.85,z-.328],[x,.993,z-.332],.012,navy,brushed,6);
     m.pole([x,.993,z-.332],[x,1.064,z-.211],.013,navy,brushed,6);
     m.pole([x,1.064,z-.211],[x,1.085,z-.17],.027,navy,plain,8);
     // Upholstered modesty baffle and a light shelf below the pelmet.
     B(x,.776,z-.615,3.713,.651,.063,0x6f8988,linen);
     B(x,1.103,z-.615,3.74,.036,.075,0xbd9c75,walnut);
     solid(x,z-.615,3.74,.077,.451,1.123);
     for(const s of both){
       const u=x+s*1.919;
       B(u,.547,z-.27,.051,1.097,.726,0x7b9292,linen);
       solid(u,z-.27,.06,.735,0,1.103)
     }
     const tip=x+1.638;
     D(tip,.809,z+.017,.136,.031,0x475554,brushed,12);
     m.pole([tip,.827,z],[tip,1.347,z-.069],.016,gold,bronze,6);
     m.pole([tip,1.347,z-.069],[tip-.288,1.529,z+.089],.015,navy,brushed,6);
     B(tip-.287,1.535,z+.082,.289,.048,.126,navy,brushed);
     B(tip-.287,1.506,z+.087,.273,.014,.101,sun,lit)
   }

   function plate(x,z,y,n){
     D(x,y+.014,z,.183,.028,0xd7cebc,plain,12);
     D(x,y+.036,z,.202,.022,paper,plain,14);
     D(x,y+.061,z,.096,.036,n%2?0xe48f63:0xf1c376,plain,9);
     for(let j=0;j<5;j++){
        const t=j*.596+.323;
        D(x+.127*sin(t),y+.056,z+.127*cos(t),.025,.023,j%2?0xb74329:0x477a56,plain,6)
     }
     // Folded slices and parsley.
     for(const s of both){
       const u=x+s*.039;
       Q([u-.037,y+.04,z-.098],[u-.037,y+.04,z+.098],[u+.041,y+.084,z+.087],[u+.041,y+.084,z-.092],n%2?0xdd7750:0xf0bb57)
     }
     for(const j of both)Q([x,y+.081,z],[x+.029,y+.137,z+j*.079],[x+.087,y+.167,z+j*.11],[x+.093,y+.14,z+j*.053],0x598346,plain)
   }
   function rawBar(x,z){
     for(let k=-1;k<2;k++){
       const v=z+k*1.095;
       B(x,.997,v,1.21,.09,.963,navy);
       B(x,1.042,v,1.105,.048,.861,ice);
     }
     solid(x,z,1.215,3.164,.951,1.149)
   }
   function supper(x,z){
     table(x,z,3.482,1.361);
     solid(x,z,3.48,1.36,.793,1.094);
     solid(x,z,.51,.51,1.093,1.293)
     B(x,.801,z,.361,.013,1.334,0x597876,linen);
     shade(x,floorY,z,5.327,2.765);
     if(m!==dryModel)HarborStudio103.sprig(m,x,.81,z,.727);
     for(const j of both)for(const p of both){
       seat(x+j*.753,z+p*1.055,p,j*p>0?0x418584:0xcd754b);
       plate(x+j*.753,z+p*.351,.795,i+(j+p)/2);
       B(x+j*.753+.31,.816,z+p*.35,.032,.029,.328,gold,bronze);
       B(x+j*.753-.341,.811,z+p*.35,.147,.029,.334,0xf4e6ca,linen);
       for(let r of both)B(x+j*.753-.338+.022*r,.832,z+p*.35,.014,.011,.327,0x7b684e,walnut);
       D(x+j*.753+.487,.889,z+p*.197,.062,.188,0x91bec4,lowE,10)
     }
   }
   function shelves(x,z){
     const shop=ink&&x>0&&i===0;
     shade(x,floorY,z+.152,5.463,1.353);
     B(x,1.083,z,3.628,2.166,.406,navy);
     for(const j of both)B(x+j*1.791,1.108,z+.152,.109,2.216,.621,oak,walnut);
     for(let row=0;row<5;row++){
       const y=.087+row*.518;
       B(x,y,z+.113,3.591,.072,.742,oak,walnut);
       if(row===2&&shop)B(x,y,z+.567,3.569,.072,.235,oak,walnut);
       if(row===4)break;
       if(row===2&&shop)continue;
       if(row===0||row===3&&archive){
         for(let j=0;j<7;j++){
            const u=x+(j-3)*.481,front=z+.429;
            B(u,y+.217,z+.301,.453,.357,.251,j%3===1?0x89674f:0xb19b76,linen);
            B(u,y+.382,z+.299,.472,.034,.278,0x705a47,walnut);
            B(u,y+.237,front,.263,.102,.018,paper);
            B(u,y+.241,front+.012,.138,.016,.013,navy);
            B(u,y+.127,front,.134,.035,.036,0x967447,bronze)
         }
         continue
       }
       for(let k=0;k<21;k++){
         const u=x-1.625+k*.155,bottom=y+.036,top=bottom+.229+.201*hash(k+i,row);
         const c=[paper,gold,a,ice,coral][Math.floor(hash(k,i+row)*5)];
         Q([u,bottom,z+.39],[u+.145,bottom,z+.39],[u+.145,top,z+.39],[u,top,z+.39],c);
         Q([u,top,z+.39],[u+.145,top,z+.39],[u+.145,top,z+.18],[u,top,z+.18],paper);
         if(k%3===0)Q([u,bottom+.093,z+.393],[u+.145,bottom+.093,z+.393],[u+.145,bottom+.111,z+.393],[u,bottom+.111,z+.393],gold)
       }
     }
     solid(x,z+.11,3.692,.75,0,2.218);
     if(shop)solid(x,z+.561,3.569,.239,1.112,1.211);
     if(m!==dryModel){
       B(x,2.396,z,2.673,.469,.07,0x745847,walnut);
       tag(x,2.393,z+.062,2.27,0,shop?'海岸版画 · 手信':archive?'港图档案':'馆藏阅览',shop?'PRINTED GOODS':'ARCHIVE  /  '+(i+1));
     }
     solid(x,z,2.673,.081,2.168,2.64,'display')
   }
   function print(x,z,side,key){
     const W=side?4.09:3.84;
     const P=(u,v,f)=>side?[x+f,v,z-u]:[x+u,v,z+f];
     const field=(u,v,width,height,depth,f,c,mat=plain)=>B(...P(u,v,f),side?depth:width,height,side?width:depth,c,mat);
     field(0,1.493,W,2.921,.183,0,0xeae3d2,plain);
     field(0,.106,W+.116,.212,.61,0,0x7a6b5d,walnut);
     field(0,1.637,W-.348,2.179,.079,.123,0x645d51,walnut);
     field(0,1.637,W-.438,2.089,.024,.171,0xfdf6e8);
     const index=11*i+key+Object.keys(wharfUses).indexOf(id)*71;
     if(m!==dryModel){
       HarborStudio103.art(m.parent,...P(0,1.637,.187),W-.662,1.878,index,side?PI/2:0);
       const text=['归帆','水下花园','夜渡','回望灯塔'][index%4];
       const t=R8.canvasTexture(360,94,c=>{
         c.fillStyle='#eae2d2';c.fillRect(0,0,360,94);
         HarborStudio103.ink(c,text+'   /   '+(i+1)+'·'+key,18,44,32,'#214746');
         HarborStudio103.ink(c,['月湾帆影','潮间带植物志','两岸夜景','燕尾洲写生'][index%4],18,78,19,'#685946')
       },text);
       R8.printOn(m.parent,t,...P(W*.307,.474,.103),.78,.2,side?PI/2:0,false)
     }
     for(let s of both){
       field(.963*s,2.892,.045,.044,.455,.209,gold,bronze);
       field(.963*s,2.873,.41,.081,.112,.411,navy,brushed);
       field(.963*s,2.822,.369,.024,.094,.411,sun,lit)
     }
     solid(x,z,side?.188:W,side?W:.188,.214,2.956);
     solid(x,z,side?.612:W+.118,side?W+.118:.612,0,.214);
     solid(x,z+.154,W,.092,.269,2.76,'display');
     solid(x,z+.303,2.476,.478,2.781,2.947,'wharfLight')
   }

   // Sculptural diorama, long axis parallel to the quay. The model hull
   // narrows at the keel. Both the cargo and the stitched sails sit on deck.
   function ship(x,z,y,canvas){
     const deck=y+.251, rail=[[0,-1.36],[.293,-.855],[.293,1.047],[-.293,1.047],[-.293,-.855]];
     const pt=(k,t)=>[x+rail[k][0]*t,t===1?deck:y,z+rail[k][1]*t];
     for(let k=0;k<5;k++){
       const j=(k+1)%5;
       Q(pt(k,1),pt(j,1),pt(j,.768),pt(k,.768),coral);
       Q(pt(k,1),pt(j,1),[x,deck,z],[x,deck,z],oak,walnut)
     }
     if(canvas){
       B(x,deck+.724,z,.044,1.451,.046,gold,bronze);
       for(const j of both){
         for(let k=0;k<5;k++){
           const v=k/5,p=(k+1)/5;
           const bend=(s,t)=>[x+Math.sin(t*Math.PI)*.151*(1-s),deck+.08+s*(j>0?1.304:1.174),z+j*(.039+(.895*(1-s)*t))];
           Q(bend(0,v),bend(0,p),bend(1,p),bend(1,v),j>0?paper:ice,linen)
         }
       }
       Q([x,deck+1.455,z],[x,deck+1.29,z],[x+.035,deck+1.345,z+.389],[x,deck+1.455,z],coral);
       if(club){
         for(let k=0;k<4;k++){
           const v=z+.213+.141*k,t=deck+1.186-k*.156;
           Q([x+.143,t,v],[x+.143,t-.114,v],[x+.143,t-.114,v+.126],[x+.143,t,v+.126],[gold,coral,a,ice][k]);
           Q([x+.148,t,v],[x+.148,t-.114,v],[x+.148,t-.069,v+.126],[x+.148,t,v],navy)
         }
       }
     }else{
       B(x,deck+.181,z+.751,.497,.36,.324,paper);
       B(x,deck+.367,z+.751,.55,.079,.413,navy);
       B(x,deck+.482,z+.795,.204,.181,.19,coral);
       for(const k of both){
          B(x+k*.252,deck+.248,z+.751,.033,.107,.265,navy);
          B(x+k*.277,deck+.068,z+.071,.018,.051,1.92,0xdcb291,brushed);
          for(let n=0;n<7;n++)B(x+k*.279,deck+.044,z-.778+n*.266,.021,.114,.024,paper)
       }
       B(x,deck+.26,z+.573,.422,.091,.023,0x305164,brushed);
       D(x,deck+.637,z+.718,.014,.364,navy,brushed,6);
       B(x,deck+.777,z+.721,.237,.029,.03,paper);
       for(const k of both)D(x+k*.09,deck+.063,z-.922,.052,.093,navy,brushed,8);
       for(let k=0;k<4;k++)for(const j of both)B(x+.132*j,deck+.106,z-.703+k*.345,.236,.208,.322,[a,gold,coral,ice][(k+j+i+1)%4])
     }
     solid(x,z-.155,.59,2.407,y,y+(canvas?1.713:.83))
   }
   function printer(x,z,y){
     B(x,y+.054,z,.851,.108,1.191,navy);
     B(x+.049,y+.117,z,.708,.018,1.081,paper);
     for(const j of both){
       B(x,y+.407,z+j*.494,.081,.718,.081,gold,bronze);
       B(x+.103,y+.16,z+j*.21,.212,.072,.275,j>0?a:coral)
     }
     B(x,y+.778,z,.181,.105,1.214,navy);
     D(x,y+.568,z,.046,.71,gold,bronze,8);
     B(x,y+.268,z,.615,.096,.843,navy);
     B(x,y+.937,z,.701,.052,.046,oak,walnut);
     solid(x,z,.872,1.219,y,y+.965)
   }
   function palette(x,z,y){
     for(let k=0;k<7;k++){
       const t=k*Math.PI*2/7;
       D(x+.311*Math.sin(t),y+.063,z+.556*Math.cos(t),.124,.126,[coral,navy,0xe5ad42,paper,ice,0x3e997d,a][k],plain,8)
     }
     D(x,y+.171,z,.122,.342,oak,walnut,10);
     for(const j of both)B(x,y+.36,z+.082*j,.031,.481,.033,j>0?gold:navy,plain,0,[j*.201,0,0]);
     solid(x,z,.237,.343,y,y+.609)
   }
   const ops=!dining&&!gallery&&!ink&&!relax&&!exhibit;
   function sessionPanel103(){
      // East wall display and a low preparation cabinet. The plate is a
      // rendered map of the very routes used on the adjacent consoles.
      const x=mx+.528;
      B(x,.116,0,.719,.232,4.147,navy,brushed);
      B(x,.492,0,.783,.693,4.252,0x936b4c,walnut);
      B(x,.874,0,.844,.088,4.337,paper,stone);
      for(let j=0;j<6;j++){
         const z=(j-2.5)*.688;
         B(x-.413,.496,z,.037,.623,.656,0xc9aa81,walnut);
         B(x-.451,.637,z,.049,.024,.211,0x827862,bronze)
      }
      solid(x,0,.977,4.368,0,1.251);
      solid(x,1.783,.871,.793,1.248,1.782,'display');
      shade(x,floorY,0,1.518,6.527);
      if(m===dryModel)return;
      HarborStudio103.sprig(m,x,.918,1.783,1.371,0xf0e5d3);
      HarborStudio103.folded(m,x,.918,-1.716,0x6a6578);
      const p=x+.286;
      B(p,1.895,0,.118,2.053,3.439,0x504635,walnut);
      B(p-.076,1.942,0,.053,1.819,3.212,0x303d42,brushed);
      const board=R8.canvasTexture(576,312,(c,W,H)=>{
         const {ink:text}=HarborStudio103;
         c.fillStyle='#163d46';c.fillRect(0,0,W,H);
         c.fillStyle='#e6e7db';c.fillRect(9,64,558,239);
         text(c,(i+1)+'F   '+use+'    /    '+service,18,43,31,'#fcf0cb',534,600);
         if(ops){
            c.drawImage(plate103(),20,92,318,168);
            const map=t=>[20+318*(197+.784*t.x)/480,92+168*(117+.784*(t.z+670))/228];
            for(let [n,r] of Harbor9.routes.entries()){
               c.beginPath();c.lineWidth=n===i%3?4:2;c.strokeStyle=n===i%3?'#efbd53':'#7ad7cf';
               for(let j=0;j<=40;j++)c.lineTo(...map(r.curve.getPointAt(j/40)));
               c.stroke()
            }
            text(c,'北海峡   /   航程',355,116,20,'#25494a',201);
            for(let j=0;j<3;j++){
               const r=Harbor9.routes[j];
               text(c,r.a+1+' → '+(r.b+1)+'   '+Math.round(r.length)+' m   '+Math.ceil(r.duration)+' s',356,155+j*39,18,'#214d50',196)
            }
            text(c,'01 海风客运港     02 燕尾洲     03 蓝莓西码头',24,289,17,'#204849',520)
         }else{
            const first=clamp(i-1,0,max(0,b.floors.length-5));
            for(let k=first;k<min(b.floors.length,first+5);k++){
               const y=106+42*(k-first);
               c.fillStyle=k===i?'#b5d9cf':'#f5f2e6';c.fillRect(19,y-30,536,38);
               text(c,(k+1)+'F    '+b.floors[k],36,y,24,'#24454c',376,600);
               if(k===i)text(c,'本层',456,y,20,'#a54c33',80)
            }
         }
      },use+' · 导览');
      R8.printOn(m.parent,board,p-.107,1.943,0,3.099,1.678,-PI/2);
      for(let j=0;j<4;j++)B(x-.111,.971+.083*j,.956,.384,.078,.522,[oak,ice,0xba7657,0x315160][j],linen)
   }
   // Bind just the moving part to a pivot, and batch its geometry locally.
   // Never allocate a controller for a copy in a side bay, or for physics.
   let activeExhibit=false;
   function pivot(center,pose,draw){
      if(!activeExhibit||dry){draw();return}
      const base=m,p=group(service,base.parent,...center);
      const layer=group('活动部件',p,-center[0],-center[1],-center[2]);
      m=model(layer,false);
      try{draw();m.end()}finally{m=base}
      (base.parent.userData.motion103??=[]).push(t=>pose(p,t))
   }
   const [service,hint,feature,host,bays,layout,light,annex]=briefs103[id][i];
   const dry=m===dryModel,tin=0x85989c,bone=0xe9e4d8,blue=0x295e76,steelBlue=0x587888,melon=0xe49a58;
   const col=[a,ice,coral,navy,gold,paper,0x50877e,melon];
   const tube=(A,B,r=.023,c=tin,n=7)=>m.pole(A,B,r,c,brushed,n);
   function wheel(x,y,z,r,t=.026,c=gold,axis='x'){
      if(r>.19){m.hoop(x,y,z,r,t,c,bronze,axis,18);return}
      // Small cord, cup handle and headset loops use four sides rather
      // than a full torus. The same normals are batched with the metalwork.
      const pt=(j,k)=>{
         const R=r+t*cos(k*PI/2),U=R*cos(j*PI/6),V=R*sin(j*PI/6),e=t*sin(k*PI/2);
         return axis==='x'?[x+e,y+U,z+V]:axis==='y'?[x+U,y+e,z+V]:[x+U,y+V,z+e]
      };
      for(let j=0;j<12;j++)for(let k=0;k<4;k++)Q(pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1),c,bronze)
   }
   const oval=(x,y,z,w,h,d,c,M=plain)=>m.bulb(x,y,z,w,h,d,c,M);
   const pad=(x,y,z,w,d,h,r,c,M=stone)=>round(m,x,y,z,w,d,h,r,c,M,2);
   function covers(x,z,W,L,t,k='wharfFurn',y=0){
      solid(x,z,W,L,y,t,k);
      if(!y)shade(x,floorY+.006,z,W*1.35+.38,L*1.35+.38)
   }
   function angular(x,z,W,L,t,ang,c,M=walnut,y=0,k='wharfFurn'){
      B(x,(y+t)*.5,z,W,t-y,L,c,M,0,[0,ang,0]);solid(x,z,W,L,y,t,k,ang)
   }
   // A harbour plan is traced from the same curves and berths used in
   // voyage playback. The translucent overlay sits in the map table.
   function plot(x,y,z,w,d,kind=0,ry=0){
     if(dry)return;
     const tex=R8.canvasTexture(432,284,c=>{
        const {ink:t}=HarborStudio103;
        c.fillStyle=kind?'#d6e4df':'#fff4d7';c.fillRect(0,0,432,284);
        t(c,use+'   /   '+service,12,28,19,'#1b3d47',385,600);t(c,'N',398,28,15,'#934c33');
          c.drawImage(plate103(),9,40,414,230);
          for(const [j,r] of Harbor9.routes.entries()){
             c.beginPath();c.strokeStyle=j===i%3?'#ffcf63':'#7ed4cf';c.lineWidth=j===i%3?4:2;
             for(let n=0;n<=40;n++){
                const p=r.curve.getPointAt(n*.025);
                c.lineTo(9+.8625*(197+.784*p.x),40+230/228*(117+.784*(p.z+670)))
             }
             c.stroke()
          }
        c.strokeStyle='#cfdfdc5a';c.lineWidth=.9;
        for(let l=0;l<9;l++)c.strokeRect(9+l*46,40,46,230);
        for(let l=0;l<5;l++)c.strokeRect(9,40+l*46,414,46);
     },use+' · '+service);
     R8.printOn(m.parent,tex,x,y+.004,z,w,d,ry,false,-PI/2)
   }
   function leaves(x,y,z,seal=false){
     for(let s of both){
       const v=z+s*.225;
       B(x,y+.015,v,.415,.03,.383,seal?0x794239:navy,linen);
       B(x,y+.04,v,.393,.02,.369,paper);
       for(let k=0;k<7;k++)B(x+.094-k*.027,y+.051,v,.004,.0015,k?.243:.127,k?tin:navy);
       if(seal)D(x-.122,y+.052,v-.09,.043,.004,coral,plain,10);
       tube([x-.169,y+.061,v-.12],[x-.151,y+.061,v+.087],.009,gold)
     }
     if(seal){
       D(x+.285,y+.029,z,.108,.056,coral,linen,10);
       spin(m,x+.285,y+.056,z,[[.066,0],[.066,.024],[.025,.044],[.045,.123],[0,.147]],navy,walnut,10)
     }
   }
   function teaSet(x,y,z,n=3){
      pad(x,y,z,.668,.963,.045,.07,0x80503b,walnut);
      for(let k=-4;k<=4;k++)B(x+k*.064,y+.048,z,.012,.008,.855,oak,walnut);
      spin(m,x,y+.051,z-.193,[[.084,0],[.155,.066],[.141,.157],[.094,.181],[.102,.194],[.042,.21],[.019,.24],[0,.24]],a,plain,14);
      tube([x-.075,y+.143,z-.193],[x-.24,y+.272,z-.193],.034,a,9);
      wheel(x+.144,y+.177,z-.193,.075,.015,a,'z');
      for(let k=0;k<n;k++){
         const u=x+.197*(k-(n-1)*.5);
         D(u,y+.06,z+.243,.087,.019,paper,plain,12);
         spin(m,u,y+.07,z+.243,[[.043,0],[.066,.077],[.058,.08],[.04,.022]],paper,plain,10);
         D(u,y+.129,z+.243,.055,.008,0x99491a,plain,10)
      }
   }
   function cargo(x,y,z,c,w=.52){
      B(x,y+w*.215,z,w,w*.43,w*.421,c,brushed);
      for(const s of both){
         for(let j=-4;j<=4;j++)B(x+w*.1*j,y+w*.215,z+w*.213*s,w*.032,w*.396,.017,c);
         for(const k of both)B(x+s*w*.506,y+w*.215,z+w*.106*k,.014,w*.396,.017,paper,brushed)
      }
   }
   function flagline(x,y,z,n=4){
      for(let s of both){
         D(x,y+.056,z+s*1.12,.185,.112,navy,brushed,10);
         tube([x,y+.08,z+s*1.12],[x,y+2.37,z+s*1.12],.033,gold)
      }
      for(let j=0;j<2;j++){
         const Y=y+2.264-j*.752;
         tube([x,Y,z-1.12],[x,Y,z+1.12],.012,oak);
         for(let k=0;k<n;k++){
            const v=z+(k-(n-1)/2)*.526,p=(s,t)=>[x+.074*sin(3.9*s)*t,Y-.507*t,v+(s-.5)*.429];
            for(let r=0;r<4;r++)for(let l=0;l<2;l++){
               const tone=(j===0?[r>1,l,k===2?r%2:l!==r>>1,r<2]:[l!==r>>1,r%2,r>1,l])[k];
               const q=[p(r/4,l/2),p((r+1)/4,l/2),p((r+1)/4,(l+1)/2),p(r/4,(l+1)/2)],c=tone?[paper,coral,gold,paper][k]:[blue,paper,navy,coral][k];
               Q(...q,c,linen)
            }
         }
      }
   }
   function wheelhouse(x,y,z,classic=false){
      const Y=y+1.27;
      D(x,y+.053,z,.452,.106,navy,brushed,14);
      B(x+.083,y+.578,z,.33,1.045,.363,classic?oak:tin,classic?walnut:brushed);
      tube([x-.215,Y,z],[x+.214,Y,z],.103,gold,12);
      pivot([x-.163,Y,z],(p,t)=>p.rotation.x=.724*sin(t*1.56),()=>{
      wheel(x-.163,Y,z,.442,.043,classic?oak:navy);
      for(let k=0;k<8;k++){
        const v=k*PI/4,point=r=>[x-.163,Y+r*cos(v),z+r*sin(v)];
        tube(point(.082),point(classic?.612:.442),.021,classic?gold:tin);
        if(classic)tube(point(.48),point(.645),.036,oak)
      }
      });
      for(let s of both){
         const v=z+s*.839;
         D(x,y+.54,v,.044,1.08,gold,bronze,8);D(x,y+.045,v,.219,.09,navy,brushed,10);
         tube([x-.057,Y,v],[x+.057,Y,v],.222,gold,14);
         tube([x-.063,Y,v],[x-.061,Y,v],.192,paper,14);
         for(let k=0;k<12;k++)tube([x-.07,Y+.149*cos(k*PI/6),v+.149*sin(k*PI/6)],[x-.07,Y+.183*cos(k*PI/6),v+.183*sin(k*PI/6)],.005,navy,4);
         tube([x-.084,Y,v],[x-.084,Y+.145,v+.075*s],.012,coral)
      }
   }
   function radioGear(x,y,z,phone=false){
      for(let j=0;j<3;j++){
         const v=z+(j-1)*.718;
         B(x,y+.175,v,.495,.35,.618,tin,brushed);
         B(x-.263,y+.179,v,.043,.319,.595,navy);
         if(phone){
            for(let l=0;l<3;l++)for(let n=0;n<4;n++)B(x-.292,y+.102+n*.049,v+.071+l*.046,.022,.038,.038,n===3?coral:paper);
            tube([x-.298,y+.178,v-.202],[x-.298,y+.178,v-.014],.035,blue);
            for(let k of both)tube([x-.3,y+.161,v-.115+k*.117],[x-.333,y+.131,v-.115+k*.117],.054,navy,8)
         }else{
            B(x-.286,y+.249,v,.013,.093,.481,ice,lit);
            for(let k=-2;k<3;k++){
               tube([x-.289,y+.116,v+k*.106],[x-.332,y+.116,v+k*.106],k?.028:.046,k?tin:gold);
               B(x-.296,y+.248,v+k*.084,.015,.046,.017,k===j?coral:navy)
            }
         }
         if(!phone)tube([x+.183,y+.35,v],[x+.183,y+.855+.123*j,v],.009,steelBlue);
      }
   }
   function pedestal(x,z,W,L,y=.846,kind=0){
      if(kind===0){
        pad(x,0,z,W*.79,L*.83,.112,.13,navy);
        pad(x,.112,z,W*.736,L*.813,y-.219,.122,bone,stone);
        pad(x,y-.113,z,W*.878,L*.889,.032,.127,gold,bronze)
      }else if(kind===1){
         for(let s of both){
           B(x,(y-.08)*.5,z+s*L*.33,W*.82,y-.08,.113,oak,walnut);
           B(x,.043,z+s*L*.33,W*.91,.086,.203,navy)
         }
         B(x,y-.132,z,.132,.116,L*.739,navy,brushed)
      }else{
         B(x,y*.5,z,W*.932,y-.087,L-.069,steelBlue,brushed);
         for(let k of both){
            B(x-W*.47,y*.5,z+k*L*.24,.043,y-.174,L*.46,bone,brushed);
            B(x-W*.5,y*.643,z+k*.116,.042,.184,.035,navy,bronze)
         }
         B(x,.046,z,W*.86,.092,L*.89,navy)
      }
      pad(x,y-.084,z,W,L,.084,.064,kind===1?oak:paper,kind===1?walnut:stone)
   }
   function tripod(x,y,z,ht=1.32,r=.56){
      for(let k=0;k<3;k++){
         const p=k*TAU/3,pt=t=>[x+t*r*cos(p),y+ht*(1-t),z+t*r*sin(p)];
         tube(pt(1),pt(.4),.023,tin);tube(pt(.603),pt(0),.047,melon);
         tube(pt(.6),[x,y+.36*ht,z],.014,navy)
      }
      D(x,y+ht,z,.141,.08,navy,brushed,10)
   }
   function optic(x,y,z,name){
      const survey=name==='survey',bin=name==='binocular'||name==='scope';
      tripod(x,y,z,1.43);
      D(x,y+1.526,z,.072,.192,gold,bronze,10);
      if(survey){
        B(x,y+1.723,z,.217,.302,.339,melon,brushed);
        B(x-.117,y+1.676,z,.041,.132,.193,navy);
        B(x-.14,y+1.676,z,.012,.105,.162,ice,lit);
        for(let j=0;j<20;j++)B(x+.111,y+.063+j*.125,z+.925,.049,.125,.089,j%2?paper:coral);
        D(x+.111,y+.028,z+.925,.163,.056,navy,brushed,10)
      }
      for(const k of bin?both:[0]){
         const v=z+k*.119,pt=t=>[x+t,y+1.675+t*.106,v];
         tube(pt(-.292),pt(.337),.089,bin?steelBlue:oak,12);
         tube(pt(-.43),pt(-.279),.055,navy,10);
         tube(pt(.275),pt(.41),.114,gold,12);
         tube(pt(.411),pt(.418),.098,blue,12);
         tube(pt(-.436),pt(-.431),.045,0x486b84,10)
      }
      if(bin)B(x,y+1.622,z,.159,.104,.327,tin,brushed)
   }
   function arm(x,y,z){
      // Ship-to-shore gantry: head beams, diagonal ties, trolley, spreader.
      for(let k of both){
         for(let j of both){
            const X=x+k*.397;
            tube([X,y,z+j*.58],[X,y+1.096,z+j*.29],.041,melon);
            tube([X,y+1.1,z+j*.286],[X,y+1.611,z],.032,gold);
            tube([X,y+1.611,z],[X,y+1.11,z+j*1.169],.014,navy);
            B(X,y+.056,z+j*.584,.207,.112,.282,steelBlue,brushed)
         }
         B(x+k*.397,y+1.08,z,.077,.093,2.389,melon,brushed)
      }
      pivot([x,y+1.106,z+.521],(p,t)=>p.position.z=z+.521-.349*(1-cos(t*1.067)),()=>{
      B(x,y+1.106,z+.521,.94,.128,.338,navy,brushed);
      for(let k of both)tube([x+k*.26,y+1.07,z+.52],[x+k*.26,y+.68,z+.52],.009,navy);
      B(x,y+.677,z+.52,.734,.074,.305,gold,bronze);
      cargo(x,y+.331,z+.52,coral,.718)
      });
      cargo(x,y,z-.552,a,.633)
   }
   function ribs(x,y,z,cut=false){
      for(let k=-5;k<=5;k++){
         const v=z+k*.213,r=.526*(1-k*k*.031),h=.46+k*k*.004,point=j=>[x+r*sin(j*PI/8),y+.066+h*(1-cos(j*PI/8)),v];
         for(let n=-4;n<4;n++)tube(point(n),point(n+1),.022,k%2?oak:gold,5);
         if(k!==5)for(let n of [-4,0,4]){
            const p=point(n),r2=.526*(1-(k+1)**2*.031);
            tube(p,[x+r2*sin(n*PI/8),p[1]+(n?.004*(2*k+1):0),v+.213],.023,navy,5)
         }
      }
      B(x,y+.045,z,.096,.09,2.312,navy,brushed);
      if(cut)for(let j=-1;j<=1;j++)for(let k=0;k<2+(j===0);k++)cargo(x,y+.124+k*.217,z+j*.305,col[(3*j+4+k)%8],.496)
   }
   // Instruments share only the fabrication details. Each named installation
   // has its own envelope; run the same placement on the collision pass.
   function city(x,y,z,name){
      const harbour=name==='port'||name==='channel',high=name==='city',terminal=name==='canopy'||name==='terminal';
      B(x,y+.032,z,1.756,.064,2.575,0x548b9c);
      y+=.065;
      for(let s of both){
         B(x+s*.603,y+.043,z,.549,.086,2.564,s===1&&harbour?tin:0x9aa984,stone);
         if(!terminal)for(let j=-2;j<=2;j++){
            const v=z+j*.463;
            if(harbour){
               if(s===-1)B(x-.347,y+.102,v,.093,.048,.387,paper);
               else if(name==='port')cargo(x+.58,y+.086,v,col[j+4],.379);
               if(s===1)D(x+.2,y+.087,v,.033,.174,j%2?gold:coral,brushed,6)
            }else{
               const h=.114+(high?.161:.062)*(2+((j*3+s+7)%4));
               B(x+s*.599,y+.087+h*.5,v,.244,h,.261,s<0?bone:tin);
               for(let k=.093;k<h+.05;k+=.119)B(x+s*.599,y+.087+k,v,.265,.018,.286,paper);
               D(x+s*.383,y+.168,v,.048,.166,0x57857c,plain,7)
            }
         }
      }
      if(terminal){
         for(let j=-3;j<=3;j++){
            const v=z+j*.355,h=1.032+.147*cos(j*.885),p=[x-.531,y+h,v];
            for(let s of both){
               const q=[x+s*.43,y+.097,v],r=[x+s*.773,y+h+s*.148,v];
               tube(q,[x+s*.45,y+h+s*.09,v],.021,tin);
               tube(q,[x+s*.708,y+h+s*.143,v],.018,gold);
               tube([x,y+h,v],r,.026,navy)
            }
            B(x,y+h+.047,v,1.692,.039,.319,j%2&&name==='canopy'?ice:paper,j%2&&name==='canopy'?lowE:stone,0,[0,0,.187]);
            if(j<3)tube(p,[x-.531,y+1.032+.147*cos((j+1)*.885),v+.355],.017,navy)
         }
         B(x,y+.173,z,1.38,.105,2.48,bone,stone)
      }else if(!harbour){
         B(x,y+.155,z,1.17,.054,.212,bone,stone);
         for(let j of both)for(let s of both){
            tube([x+s*.235,y+.109,z+j*.089],[x+s*.235,y+.526,z+j*.089],.019,navy);
            for(let t of both)tube([x+s*.235,y+.512,z+j*.089],[x+s*.235+t*.237,y+.177,z+j*.089],.008,gold)
         }
      }else if(name==='port'){
         for(let v of [-.774,.721]){
            tube([x+.345,y+.083,z+v],[x+.345,y+.561,z+v],.031,melon);
            tube([x+.548,y+.407,z+v],[x-.283,y+.407,z+v],.029,melon);
            tube([x+.345,y+.561,z+v],[x-.281,y+.406,z+v],.008,navy)
         }
      }else for(let j=-5;j<=5;j++)D(x-.095+.137*sin(j*.63),y+.02,z+j*.207,.038,.036,sun,lit,8)
   }
   function reef(x,y,z){
      B(x,y+.033,z,1.726,.066,2.547,blue,stone);
      for(let k=0;k<8;k++){
         const pt=j=>{
            const t=j*TAU/28,r=(1-k*.101)*(.835+.087*sin(t*5)+.067*cos(t*3));
            return [x+r*sin(t)+.015*k,y+.127+k*.065,z+r*1.243*cos(t)-.056*k]
         };
         for(let j=0;j<28;j++){
            const p=pt(j),q=pt(j+1),down=([u,h,v])=>[u,h-.066,v],c=k<2?paper:k>5?oak:0x82a679;
            Q(p,q,down(q),down(p),k?0x8e795e:gold,walnut);
            Q(p,q,[x+.015*k,p[1],z-.056*k],[x+.015*k,p[1],z-.056*k],c,stone)
         }
      }
      for(let j=-2;j<3;j++){
         const v=z+.942+j*.031;
         B(x+j*.152,y+.18,v,.124,.228,.181,paper);
         B(x+j*.152,y+.301,v,.143,.031,.213,coral)
      }
   }
   function radial(x,y,z,n,r=1){
      for(let j=0;j<n;j++){
         const a=TAU*j/n;
         tube([x,y,z],[x+.49*r*sin(a),y,z+.49*r*cos(a)],.015,navy);
         D(x+.49*r*sin(a),y,z+.49*r*cos(a),.094*r,.108*r,melon,bronze,9)
      }
   }
   function cabinet(x,z,kind){
      const deep=kind==='racks',cold=kind==='cold'||kind==='chill',kit=kind==='kit',w=deep?1.13:.92;
      covers(x-.101,z,w+.269,2.71,2.316);
      if(dry)return;
      B(x,.071,z,w,.142,2.552,navy,brushed);
      B(x+.022,1.166,z,w-.044,2.141,2.645,deep?navy:cold?steel:oak,cold||deep?brushed:walnut);
      B(x,2.247,z,w+.046,.098,2.697,bone,stone);
      const u=x-w/2;
      for(let j=-1;j<=1;j++){
         const v=z+j*.872;
         if(cold||deep){
            B(u,1.097,v,.049,1.847,.781,navy,brushed);
            for(let k=0;k<(deep?12:4);k++){
               const yy=.297+(deep?.128:.384)*k;
               B(u-.039,yy,v,.079,.102,.686,deep?tin:ice,brushed);
               if(deep){
                  for(let n=-4;n<=4;n++)B(u-.081,yy,v+.068*n,.009,.024,.031,n<0?navy:n===k%4?coral:ice,n<0?plain:lit);
                  if(k%2)tube([u-.087,yy,v-.278],[u-.087,yy-.135,v-.127],.007,k%3?melon:blue)
               }else for(let n=-1;n<2;n++){
                  const Z=v+n*.184;
                  D(u-.067,yy+.151,Z,.067,.202,k%2?bone:0x8cc1c8,plain,8);
                  D(u-.067,yy+.271,Z,.042,.039,k%2?coral:navy,brushed,8)
               }
            }
            B(u-.151,1.04,v,.026,1.654,.712,0x8dbad4,lowE);
            B(u-.161,1.087,v+.349,.07,.616,.047,tin,brushed);
            B(u-.028,2.103,v,.067,.083,.342,ice,lit)
         }else if(kind==='locker'||kit){
            B(u,1.102,v,.055,1.893,.802,j?bone:a,brushed);
            B(u-.053,1.027,v-.27,.069,.247,.045,navy);
            for(let k=0;k<4;k++)B(u-.031,1.746+.049*k,v,.018,.019,.409,navy);
            if(kit&&j!==1){
               for(let s of both){
                  B(u-.1,1.298,v+.142*s,.139,.657,.238,coral,linen,.047);
                  B(u-.098,1.67,v+s*.107,.128,.177,.154,melon,linen,0,[s*.336,0,0])
               }
               for(let s of both)B(u-.174,1.244+s*.111,v,.024,.048,.529,navy,linen);
               tube([u-.092,1.791,v],[u-.09,1.903,v],.021,navy)
            }
         }else for(let k=0;k<8;k++){
            const Y=.315+k*.244;
            B(u-.034,Y,v,.086,.216,.832,k%2?0xa47c55:oak,walnut);
            B(u-.082,Y,v,.012,.104,.242,paper);
            B(u-.093,Y+.011,v,.014,.014,.169,navy);
            for(let s of both)B(u-.118,Y-.008,v+s*.24,.063,.028,.128,gold,bronze)
         }
      }
   }
   function display(kind,x,z,main=false){
      activeExhibit=main;
      if(['racks','locker','kit','files','cold','chill','drawer'].includes(kind)){cabinet(x,z,kind);return}
      if(kind==='shelf'){shelves(x,z);return}
      if(kind==='canvas'){print(x,z,false,1);return}
      if(kind==='supper'){supper(x,z);return}
      if(kind==='flags'){
         covers(x,z,.476,2.634,2.383);if(!dry)flagline(x,0,z);return
      }
      if(['telescope','optic','survey','binocular','scope','helm','wheel'].includes(kind)){
         const steer=kind==='wheel'||kind==='helm';
         covers(x,z,1.27,steer||kind==='survey'?2.18:1.31,steer?1.96:kind==='survey'?2.5:1.928);
         if(dry)return;
         if(steer)wheelhouse(x,0,z,kind==='wheel');else optic(x,0,z,kind);
         return
      }
      if(['treaty','agency','summit','round','contract','pairs','banquet','mapseat','chairs','notes','panel','mic','stage'].includes(kind)){
         assembly(kind,x,z);return
      }
      if(['easel','mosaic','tiles','wave','mobile','dryer'].includes(kind)){atelier(kind,x,z);return}
      const tall=['globe','dish','meteo','crane','power','radar','balloon','wind','sails','yacht','rosette','flywheel'].includes(kind);
      const craft=['paper','tools','palette','typecase','timber','bind','pigment','tea','cha','rolls','ropes','chart'].includes(kind);
      const lab=['plotter','rollers','calls','radio','grill','noodle','market','bottles','trays','light'].includes(kind);
      const W=craft?1.478:lab?1.598:1.863,L=2.758,Y=tall?.653:lab?.916:craft?.812:.759;
      const lift={radar:1.21,dish:1.82,globe:1.82,meteo:1.92,crane:1.68,power:2.03,balloon:2.09,wind:1.92,sails:1.773,yacht:1.773,rosette:.89,flywheel:1.346,
         calls:.41,radio:1.124,plotter:.643,rollers:.632,grill:.352,noodle:.619,market:.307,bottles:.897,trays:.213,light:.167,
         tea:.334,cha:.423,paper:.962,bind:.962,pigment:.664,palette:.642,typecase:.427,timber:.173,rolls:.194,tools:.173,ropes:.169,chart:.214,
         ferry:1.211,dock:1.211,berth:1.211,port:.729,channel:.313,terminal:1.489,canopy:1.489,city:1.293,models:.768,island:.708,stack:.693,
         ribs:.692,cutaway:.795,rail:.976,compass:.244,buoys:.807,markers:.807,sweet:.389}[kind];
      covers(x,z,W,L,Y);covers(x,z,W-.037,L-.046,Y+lift,'display',Y);
      if(dry)return;
      pedestal(x,z,W,L,Y,lab?2:craft?1:0);
      const p=(u,h,v)=>[x+u,Y+h,z+v],pillar=(u,v,r,t,c)=>D(x+u,Y+t/2,z+v,r,t,c,brushed,12);
      switch(kind){
      case 'yacht':case 'sails':case 'ferry':case 'berth':case 'dock':
         ship(x,z+.12,Y,kind==='yacht'||kind==='sails');
         if(kind==='dock'||kind==='berth'){
            for(let s of both){
               B(x+s*.621,Y+.059,z,.39,.118,2.621,tin,stone);
               for(let j=-2;j<=2;j++){
                  const v=j*.491;
                  pillar(s*.614,v,.048,.219,melon);
                  B(x+s*.413,Y+.122,z+v,.048,.161,.221,navy);
                  if(Math.abs(j)===2)tube(p(s*.597,.193,v),p(s*.249,.252,v*.733),.013,paper)
               }
            }
         }else if(kind==='sails'){
            for(let s of both)for(let j of both)tube(p(.252*s,.273,j*.81),p(0,1.582,.12),.007,navy);
            for(let s of both)wheel(x+s*.572,Y+.067,z-.748,.161,.018,gold,'y')
         }
         break;
      case 'city':case 'models':case 'port':case 'terminal':case 'canopy':case 'channel':city(x,Y,z,kind);break;
      case 'island':reef(x,Y,z);break;
      case 'crane':arm(x,Y,z);break;
      case 'cutaway':case 'ribs':ribs(x,Y,z,kind==='cutaway');break;
      case 'rail':case 'stack':
         for(let s of both)for(let j=-1;j<2;j++){
           B(...p(s*.401,.035,j*.757),.756,.07,.357,tin,brushed);
           cargo(x+s*.401,Y+.072,z+j*.757,col[2+j+s],.658);
           if(kind==='stack'&&s===1)cargo(x+.401,Y+.361,z+j*.757,col[5+j],.658)
         }
         if(kind==='rail'){
            for(let s of both){
               B(...p(s*.543,.457,0),.062,.914,.063,melon,brushed);
               B(...p(s*.61,.025,0),.045,.05,2.68,navy)
            }
            B(...p(0,.91,0),1.301,.08,.076,melon);
            for(let s of both)tube(p(s*.235,.485,0),p(s*.235,.891,0),.012,navy)
         }
         break;
      case 'radar':case 'compass':{
         const r=kind==='radar';
         pillar(0,0,.622,.171,navy);
         D(x,Y+.182,z,.591,.023,r?0x205957:paper,plain,32);
         for(let n=0;n<36;n++){
            const pt=t=>p(t*sin(n*PI/18),.203,t*cos(n*PI/18));
            tube(pt(n%3?.521:.488),pt(.574),.006,r?ice:navy,4)
         }
         for(let k of [1,2,3])wheel(x,Y+.199,z,.143*k,.005,gold,'y');
         pivot(p(0,.217,0),(g,t)=>g.rotation.y=t*(r?1.934:.345),()=>{
            if(r){
               tube(p(0,.217,0),p(.344,.217,-.444),.016,ice);
               const o=p(0,.215,0);
               Q(o,p(.344,.215,-.444),p(.487,.215,-.245),o,ice,lowE)
            }else tube(p(-.288,.217,.385),p(.344,.217,-.444),.021,coral)
         });
         if(r){
            for(let k=1;k<6;k++)D(x+.393*sin(k*32),Y+.213,z+.346*cos(k*5),.022,.019,ice,lit,6);
            pillar(0,-1,.082,1.126,tin);B(...p(0,1.124,-1),1.627,.13,.183,paper);
         }else for(let s of both)tube(p(-.563,.058,s*.876),p(.488,.058,s*1.111),.038,oak);
         break
      }
      case 'globe':
         pillar(0,0,.247,.154,navy);pillar(0,0,.049,.471,gold);
         pivot(p(0,1.046,0),(g,t)=>g.rotation.y=t*.372,()=>{
         oval(x,Y+1.046,z,.655,.655,.655,0x2e8199);
         for(let s of both)wheel(x,Y+1.046+s*.311,z,.581,.009,gold,'y');
         wheel(x,Y+1.046,z,.736,.024,gold);wheel(x,Y+1.046,z,.661,.013,bone,'z');
         // Enamel relief fitted to the chart globe. The coastal outline is
         // cut into the sphere in latitude bands instead of a pile of beads.
         const pp=(lon,lat,r=.667)=>p(r*cos(lat)*cos(lon),1.046+r*sin(lat),r*cos(lat)*sin(lon));
         for(const [lon,lat,w,h,tilt] of [[.02,.56,.94,.386,-.43],[.82,.194,.242,.353,.201],[.371,-.343,.333,.431,-.59],
             [1.919,-.582,.361,.232,.18],[2.713,.683,.582,.332,.52],[3.117,.319,.354,.327,-.4],[3.431,-.274,.386,.603,-.327],
             [4.185,.934,.221,.269,.116],[5.41,.731,.492,.279,.214],[5.958,.076,.346,.399,.212]]){
            const coord=(j,k)=>{
               const q=k*.167,r=w*(.917+.109*cos(k*2.645+lon)+.061*sin(k*.962))*sqrt(max(0,1-q*q));
               return pp(lon+tilt*q*h+r*j*.1667,lat+h*q)
            };
            for(let k=-6;k<6;k++)for(let j=-6;j<6;j++)
               Q(coord(j,k),coord(j,k+1),coord(j+1,k+1),coord(j+1,k),k===5?0xdce0ca:0x97b477)
         }
         });
         break;
      case 'dish':{
         pillar(0,0,.413,.08,navy);pillar(0,0,.061,.677,tin);
         pivot(p(0,.771,0),(g,t)=>g.rotation.y=1.09*sin(t*.591),()=>{
         const ring=(k,r)=>p((r*r-.476)*.742+.433*r*cos(k*.314159),.976+.903*r*cos(k*.314159)-.352*(r*r-.476),r*sin(k*.314159));
         for(let j=0;j<20;j++)for(let k=0;k<4;k++){
            const a=k*.189,b=a+.189,P=[ring(j,a),ring(j+1,a),ring(j+1,b),ring(j,b)];
            Q(...P,paper);
            if(k===3&&j%5===0)tube(P[0],p(-.645,1.253,0),.013,navy)
         }
         oval(...p(-.645,1.253,0),.091,.091,.091,gold)
         });
         break
      }
      case 'power':
         for(let j of both){
            const v=j*.614;
            pillar(0,v,.216,.095,navy);pillar(0,v,.038,1.437,bone);
            pivot(p(0,1.43,v),(g,t)=>g.rotation.x=t*(2.116+j*.324),()=>{
            for(let k=0;k<3;k++){
               const a=k*TAU/3+j*.8;
               tube(p(0,1.43,v),p(0,1.43+.523*cos(a),v+.523*sin(a)),.034,paper,8)
            }
            });
            B(...p(-.522,.179,v),.532,.04,.919,blue,brushed,0,[0,0,.28]);
            for(let k=-3;k<=3;k++)B(...p(-.522,.203,v+k*.127),.532,.011,.009,ice,brushed,0,[0,0,.28])
         }break;
      case 'meteo':case 'wind':case 'balloon':
         if(kind==='balloon'){
            pivot(p(0,.466,0),(g,t)=>g.rotation.x=.112*sin(t*1.372),()=>{
            oval(...p(0,1.499,0),.453,.572,.453,paper,linen);
            for(let k of both)tube(p(0,1.041,k*.143),p(0,.466,k*.11),.009,navy);
            });
            B(...p(0,.316,0),.368,.331,.309,coral);pillar(0,0,.083,.181,navy)
         }else{
            pillar(0,0,.313,.107,navy);pillar(0,0,.038,1.821,tin);pivot(p(0,1.812,0),(g,t)=>g.rotation.y=t*2.73,()=>radial(x,Y+1.812,z,3));
            for(let k=0;k<8;k++)D(x,Y+.459+k*.057,z,.25,.023,bone,brushed,12);
            for(let k=0;k<5;k++)tube(p(0,1.364-k*.04,.201+k*.205),p(0,1.324-k*.04,.406+k*.205),.172-.021*k,k%2?paper:coral,12);
            tube(p(0,1.352,0),p(0,1.352,.257),.022,navy)
         }break;
      case 'bottles':case 'rosette':
         pillar(0,0,.586,.127,navy);pillar(0,0,.103,.856,melon);
         for(let k=0;k<10;k++){
            const u=.399*cos(k*TAU/10),v=.399*sin(k*TAU/10);
            pillar(u,v,.09,.741,k%2?a:ice);pillar(u,v,.047,.84,tin);
            for(let j of [.19,.661])D(x+u,Y+j,z+v,.098,.058,gold,brushed,10)
         }
         wheel(x,Y+.783,z,.555,.023,tin,'y');
         for(let k of both)tube(p(k*.551,.074,0),p(k*.551,.789,0),.024,tin);
         break;
      case 'markers':case 'buoys':
         B(...p(0,.042,0),1.738,.084,2.595,blue);
         for(let j=-1;j<2;j++){
            const u=.473*(j?1:-1),v=j*.834;
            spin(m,x+u,Y+.084,z+v,[[.231,0],[.279,.118],[.263,.198],[.073,.292],[.048,.589],[0,.607]],j?coral:0x568f74,brushed,10);
            D(x+u,Y+.718,z+v,.053,.092,sun,lit,8)
         }break;
      case 'radio':case 'calls':radioGear(x,Y,z,kind==='calls');break;
      case 'tea':case 'cha':
         teaSet(x,Y,z);
         for(let k of both){
            plate(x,z+k*.878,Y,k+2);
            if(kind==='cha')spin(m,x+.441,Y,z+k*.919,[[.104,0],[.143,.087],[.109,.301],[.067,.362],[0,.383]],a,plain,12)
         }break;
      case 'grill':case 'noodle':case 'market':case 'trays':case 'sweet':
         food(x,Y,z,kind);break;
      default:studio(x,Y,z,kind)
      }
   }
   function food(x,y,z,kind){
      if(kind==='grill'){
         B(x,y+.073,z,1.111,.146,1.515,navy,brushed);
         for(let k=-8;k<=8;k++)B(x,y+.155,z+k*.086,1.074,.019,.021,tin,brushed);
         for(let k=-2;k<3;k++){
            const v=z+k*.237;
            tube([x-.436,y+.209,v],[x+.453,y+.209,v],.014,oak);
            for(let j=-1;j<2;j++)B(x+j*.188,y+.225,v,.157,.119,.132,j?melon:0x82a36c,plain,0,[0,.15,j*.243])
         }
         for(let s of both)plate(x,z+s*1.029,y,s);
         return
      }
      for(let j=-1;j<2;j++){
         const v=z+j*.864;
         if(kind==='noodle'){
            D(x,y+.159,v,.321,.318,tin,brushed,14);
            D(x,y+.321,v,.276,.014,0xd3a368,plain,14);wheel(x,y+.331,v,.303,.023,paper,'y');
            tube([x-.143,y+.289,v],[x-.351,y+.563,v+.03],.021,navy)
         }else if(kind==='market'){
            B(x,y+.049,v,.984,.098,.765,tin,brushed);B(x,y+.111,v,.911,.034,.721,ice);
            for(let s of both){
               const Z=v+s*.146;
               oval(x,y+.182,Z,.248,.063,.094,s>0?steelBlue:coral);
               Q([x+.174,y+.186,Z],[x+.343,y+.186,Z+.105],[x+.343,y+.186,Z-.105],[x+.174,y+.186,Z],tin);
               D(x-.179,y+.234,Z,.013,.019,navy,plain,6)
            }
         }else if(kind==='sweet'){
            D(x,y+.055,v,.342,.11,bone,plain,14);
            for(let k=-1;k<=1;k++){
               D(x+k*.185,y+.194,v,.081,.168,k?melon:paper,plain,10);
               oval(x+k*.185,y+.304,v,.039,.039,.038,coral)
            }
         }else{
            B(x,y+.023,v,1.03,.046,.682,oak,walnut);
            for(let s of both)plate(x+s*.234,v,y+.046,j+s+3)
         }
      }
   }
   function studio(x,y,z,kind){
      switch(kind){
      case 'pigment':case 'palette':
        palette(x,z+.477,y);
        for(let k=-2;k<3;k++)for(let j=0;j<3;j++){
           const u=x+k*.21,v=z-.552-.243*j;
           D(u,y+.104,v,.084,.208,col[(k+3+j)%8],plain,8);
           D(u,y+.226,v,.089,.036,tin,brushed,8)
        }break;
      case 'paper':case 'bind':
        for(let j=0;j<9;j++)B(x-.104,y+.02+j*.04,z+.618,.645,.04,.821,j%2?paper:a,linen);
        B(x,y+.08,z-.547,.977,.16,1.166,oak,walnut);
        for(let s of both)D(x+.226,y+.482,z-.543+s*.456,.031,.791,gold,bronze,7);
        B(x+.226,y+.861,z-.545,.07,.081,1.109,navy,walnut);
        for(let j=-2;j<3;j++)tube([x+.197,y+.162,z-.55+j*.139],[x+.223,y+.872,z-.55+j*.139],.009,paper);
        B(x-.065,y+.233,z-.552,.503,.146,.727,paper);
        break;
      case 'typecase':
        B(x,y+.102,z,1.249,.204,2.442,0x654838,walnut);
        for(let j=-5;j<=5;j++){
           B(x,y+.246,z+j*.233,1.24,.113,.036,oak,walnut);
           if(j<5)for(let k=-2;k<3;k++){
              B(x+k*.209,y+.269,z+.109+j*.233,.169,.135,.152,navy,brushed);
              B(x+k*.209,y+.342,z+.109+j*.233,.031,.014,.088,tin,brushed,0,[0,k*.49+j,0]);
              if(k%2)B(x+k*.209,y+.342,z+.109+j*.233,.101,.014,.017,tin,brushed)
           }
        }break;
      case 'tools':case 'timber':case 'ropes':case 'rolls':
        for(let k=-2;k<3;k++){
           const X=x+k*.217;
           if(kind==='ropes'){
             for(let j=0;j<3;j++)wheel(X,y+.021+j*.041,z+k*.408,.156,.022,j%2?gold:oak,'y')
           }else{
             tube([X,y+.093,z-.766],[X,y+.093,z+.791],kind==='rolls'?.091:.051,kind==='rolls'?paper:k%2?oak:tin,9);
             tube([X,y+.093,z+.761],[X,y+.093,z+1.054],.074,col[k+3],9)
           }
        }break;
      case 'flywheel':
        printer(x,z,y);
        wheel(x-.57,y+.686,z,.575,.049,navy);
        for(let k=0;k<7;k++)tube([x-.571,y+.686,z],[x-.571,y+.686+.558*cos(k*TAU/7),z+.558*sin(k*TAU/7)],.019,gold);
        tube([x-.71,y+.681,z],[x+.321,y+.681,z],.056,tin);
        tube([x-.757,y+1.113,z+.29],[x-.568,y+1.113,z+.29],.038,oak);break;
      case 'rollers':case 'plotter':
        B(x,y+.038,z,.97,.076,2.249,paper);
        for(let j of both)B(x,y+.309,z+j*1.019,1.016,.592,.08,tin,brushed);
        for(let j=-1;j<=1;j++)tube([x+j*.262,y+.32,z-.966],[x+j*.262,y+.32,z+.969],.119,kind==='rollers'?col[j+2]:navy,12);
        if(kind==='plotter'){
           B(x,y+.555,z,.718,.086,2.219,bone);
           B(x-.401,y+.545,z+.685,.144,.072,.316,blue);
           B(x-.474,y+.548,z+.685,.014,.036,.123,ice,lit);
           plot(x-.49,y+.077,z,.385,1.811,1)
        }
        break;
      case 'chart':case 'light':
        B(x,y+.031,z,1.307,.062,2.395,paper,kind==='light'?lit:stone);
        plot(x,y+.063,z,2.321,1.23,0,PI/2);
        if(kind==='light'){
           B(x,y+.124,z,1.243,.022,2.349,ice,lowE);
           for(let s of both)B(x+s*.62,y+.109,z,.049,.082,2.435,gold,bronze)
        }
        tube([x-.531,y+.154,z+.633],[x+.319,y+.154,z+.122],.021,gold);break;
      default:throw new Error('Unknown south wharf fixture '+kind)
      }
   }
   function atelier(kind,x,z){
      if(kind==='wave'||kind==='mobile'){
         const mobile=kind==='mobile';
         covers(x,z,1.824,2.786,mobile?H:2.736);
         if(dry)return;
         pad(x,0,z,1.812,2.783,.162,.177,navy);
         if(mobile)B(x,H-.103,z,.128,.206,2.688,gold,bronze);
         for(let j=-6;j<7;j++){
            const v=z+j*.193,Y=1.566+.684*sin(j*.467);
            if(mobile){
               tube([x,H-.132,v],[x,Y,v],.008,gold);
               B(x,Y,v,1.271,.098,.117,j%3?ice:coral,brushed,0,[0,j*.048,.221*cos(j*.616)])
            }else{
               const X=x+.444*cos(j*.51);
               const pt=(k,s)=>[X+s*.206+.253*sin(k*.61+j*.4),.152+k*(Y+.29)*.125,v];
               for(let n=0;n<8;n++){
                  const q=[pt(n,-1),pt(n,1),pt(n+1,1),pt(n+1,-1)];
                  Q(...q,j%3?ice:gold,j%3?lowE:bronze);
                  for(let s of both)tube(pt(n,s),pt(n+1,s),.012,j%3?navy:gold,5)
               }
            }
         }return
      }
      covers(x,z,1.387,2.759,2.65);
      if(dry)return;
      if(kind==='dryer'){
        for(let k of both)B(x,1.225,z+k*1.201,.101,2.45,.09,navy);
        for(let j=0;j<6;j++){
           const y=.539+j*.351;
           B(x,y,z,1.207,.028,2.48,tin,brushed);
           for(let s of both){
              B(x,y+.026,z+s*.581,.92,.019,.889,paper);
              D(x,y+.043,z+s*.581,.221,.013,col[j+1],plain,12);
              B(x,y+.048,z+s*.642,.067,.018,.722,s<0?coral:navy,plain,0,[0,j*.311,0])
           }
        }return
      }
      for(let k of both){
         tube([x-.39,0,z+k*.917],[x+.006,2.547,z+k*.749],.046,oak);
         tube([x+.547,0,z+k*.917],[x+.006,2.547,z+k*.749],.046,oak)
      }
      B(x-.133,1.538,z,.109,1.678,2.307,oak,walnut);
      B(x-.208,1.538,z,.057,1.591,2.223,bone,linen);
      B(x-.22,.682,z,.484,.089,2.526,oak,walnut);
      if(kind==='easel'){
         HarborStudio103.art(m.parent,x-.241,1.54,z,2.135,1.515,43+11*i,-PI/2);
         for(let k=-3;k<=3;k++)D(x-.336,.781,z+k*.197,.081,.103,col[k+3],plain,8)
      }else{
         // Two irregular glazed tesserae per cell. Curved bands of white
         // and indigo describe a breaking wave from the public aisle.
         for(let k=0;k<13;k++)for(let j=0;j<9;j++){
            const v=z-1.077+k*.164,t=.791+j*.164,X=x-.246-.023*hash(j,k),tone=j-4-2.26*sin(.467*k+1.2*i);
            const p=[X,t,v],q=[X,t+.154,v],r=[X,t+.154,v+.154],s=[X,t,v+.154];
            Q(p,s,r,r,tone<0?blue:tone<1?paper:ice);Q(p,r,q,q,tone<0?a:tone<1.5?gold:bone,brushed)
         }
      }
   }
   function assembly(kind,x,z){
      const dining=kind==='banquet'||kind==='pairs',circular=dining||kind==='round',podium=kind==='stage'||kind==='panel',meeting=kind==='summit'||kind==='mic';
      if(kind==='chairs'){
         for(let j of both)for(let k=-1;k<2;k++)seat(x+k*.868,z+j*.606,1,k===0?ice:a);
         return
      }
      const W=circular?1.849:podium?2.279:meeting?3.79:3.231,L=circular?W:1.264,y=podium?1.037:.793;
      if(circular){
        D(x,.069,z,.527,.138,navy,bronze,14);
        D(x,.431,z,.156,.703,oak,walnut,12);
        D(x,y-.053,z,W/2,.106,kind==='banquet'?bone:oak,kind==='banquet'?stone:walnut,24);
        covers(x,z,W,L,y)
      }else{
         table(x,z,W,L,y);
         shade(x,floorY,z,W*1.39,L*1.86)
      }
      if(podium){
         for(let s of both)B(x+s*.92,.461,z-.106,.157,.91,.722,a,brushed);
         B(x,.543,z+.376,1.898,.885,.107,navy);
         if(!dry)tag(x,.574,z+.443,1.651,0,use,service);
         covers(x,z,W,L,1.572,'display',y)
      }else{
         const chairs=circular?1:meeting?3:2;
         for(let j of both)for(let k=0;k<chairs;k++){
            const X=x+(k-(chairs-1)/2)*(meeting?1.139:1.349),Z=z+j*(L/2+.349);
            seat(X,Z,j,k===1?0xb36247:a);
            if(dining){
               plate(X,z+j*.557,y,i+k);D(X+.288,y+.123,z+j*.524,.063,.237,ice,lowE,9)
            }else if(meeting){
               wheel(X,y+.041,z+j*.351,.119,.011,navy,'y');
               for(let k of both)D(X+k*.112,y+.049,z+j*.404,.043,.093,navy,brushed,8)
            }else if(!circular){
               B(X,y+.016,z+j*.345,.451,.032,.307,a,linen);
               B(X,y+.039,z+j*.345,.416,.017,.282,paper);
               B(X+.174,y+.055,z+j*.345,.015,.014,.226,gold,bronze)
            }
         }
         covers(x,z,W,L,1.292,'display',y)
      }
      if(dining){
         if(kind==='banquet'){
            D(x,y+.063,z,.399,.126,ice,lowE,22);
            plate(x,z,y+.126,1);
            for(let j of both){
               seat(x+1.267*j,z-.139,1,0x4d7977);
               plate(x+.642*j,z,y,i+1)
            }
         }else teaSet(x,y,z,2)
      }else if(podium||meeting||circular){
         for(let j of both){
            const X=x+j*(circular?.43:.641);
            B(X,y+.032,z,.27,.064,.111,navy);
            tube([X,y+.056,z],[X,y+.357,z-.041],.012,navy);
            tube([X,y+.357,z-.041],[X,y+.388,z+.113],.026,navy)
         }
      }else if(kind==='mapseat'){plot(x,y,z,1.162,.884)}
      else leaves(x,y,z,kind==='agency'||kind==='treaty')
   }
   function workstation(kind,x,z){
      if(kind==='desk'){office(x,z);return}
      const field=kind==='atlas',dispatch=kind==='pilot';
      const gap=field?1.086:dispatch?.753:.531,y=field?.822:dispatch?.771:1.026,offset=y-.794;
      const width=field?3.777:dispatch?3.237:2.454;
      covers(x,z,width,1.275,y);
      for(let j of both)covers(x+j*gap,z-.158,.809,.286,y+.679,'display',y);
      if(dry){
         touch(b,i,x,z+1.457,use+' · 操作双屏',()=>useDesk103(b,i,x,z),1.742,.671)
      }else{
         if(field){
            for(let s of both){
               B(x+s*1.438,y*.467,z,.754,y-.083,1.23,0x8d6544,walnut);
               for(let k=0;k<5;k++){
                  B(x+s*1.438,.134+k*.13,z+.616,.69,.114,.054,oak,walnut);
                  B(x+s*1.438,.136+k*.13,z+.661,.184,.022,.038,navy)
               }
            }
            pad(x,y-.077,z,width,1.27,.077,.071,bone);
            B(x,y+.014,z,1.031,.028,1.043,navy);
            plot(x,y+.03,z,.991,1.014,0)
         }else if(dispatch){
            pad(x,0,z,2.768,1.176,.141,.224,navy);
            pad(x,.14,z,2.532,.99,y-.177,.181,steelBlue);
            pad(x,y-.087,z,width,1.271,.087,.204,navy);
            for(let s of both){
               const X=x+s*1.351;
               B(X,y+.042,z+.027,.273,.084,.577,tin,brushed);
               for(let k=0;k<4;k++)B(X+s*.078,y+.097,z+k*.092-.167,.064,.027,.062,k===1?coral:ice,lit);
               tube([X,y+.086,z],[X,y+.216,z-.041],.019,navy);
               oval(X,y+.237,z-.047,.042,.041,.053,navy)
            }
         }else{
            for(let s of both){
               B(x+s*.933,y/2,z,.117,y,.892,navy,brushed);
               B(x+s*.933,.037,z,.314,.074,1.198,tin,brushed)
            }
            B(x,y-.143,z-.383,2.191,.17,.177,tin);
            B(x,y-.042,z,width,.084,1.134,oak,walnut);
            B(x,.73,z-.45,1.85,.353,.061,ice,lowE);
            for(let k=-2;k<=2;k++)B(x+k*.229,y+.009,z+.463,.173,.019,.087,k?navy:gold,brushed)
         }
         for(let j of both){
            const u=x+j*gap;
            B(u,y+.017,z-.243,.339,.034,.288,tin,brushed);
            B(u,y+.212,z-.199,.067,.39,.059,navy,brushed);
            B(u,y+.419,z-.158,.801,.482,.049,navy,brushed,0,[-.078,0,0]);
            B(u,y+.396,z-.207,.461,.247,.061,tin,brushed);
            B(u,y+.207,z-.14,.016,.009,.016,ice,lit);
            tube([u,y+.358,z-.216],[u+.107,y+.032,z-.309],.012,navy);
            if(field||dispatch){
               B(u,y+.016,z+.341,.42,.032,.157,navy);
               for(let k=-6;k<=6;k++)for(let j=-1;j<2;j++)B(u+.029*k,y+.036,z+.346+j*.043,.023,.008,.028,k===-6?melon:bone)
            }else{
               D(u,y+.031,z+.16,.105,.062,navy,brushed,10);
               D(u,y+.081,z+.16,.083,.042,tin,brushed,10);
               B(u,y+.105,z+.108,.009,.008,.05,coral)
            }
         }
         console103(m.parent,b,i,x,z,gap,offset)
      }
      if(!dispatch&&!field)solid(x,z+.16,1.311,.235,y,y+.117);
      if(dispatch)for(let j of both)covers(x+j*1.351,z,.32,.582,y+.313,'display',y);
      if(dispatch)seat(x-gap,z+1.064,1,a,true);
      if(field)seat(x+gap,z+1.031,1,steelBlue)
   }
   function loungeBay(kind,x,z,j){
      if(dry)touch(b,i,x+1.181,z-j*1.088,'临窗座 · 入座',()=>rest103(b,i,x,z,j),1.227,.531);
      const nook=kind==='nook',bed=kind==='daybed',read=kind==='reader',wide=kind==='window';
      const count=nook?1:read||bed?2:3,span=bed?1.381:wide?1.211:1.053,W=count*span+.185,depth=bed?1.348:1.044;
      covers(x,z,W,depth,nook?1.384:wide?.829:1.043);
      if(!dry){
         const c=nook?0x997058:bed?0x44848a:wide?0x618494:a;
         pad(x,floorY-.001,z-j*.524,W+.879,2.578,.007,.394,0xc5b398,linen);
         pad(x,floorY+.007,z-j*.524,W+.692,2.421,.004,.321,0xe3d8c2,linen);
         for(let s of both)for(let k of both)B(x+s*(W/2-.194),.117,z+k*.353,.071,.234,.071,navy,brushed);
         pad(x,.159,z,W,depth,.159,.106,0xa2774b,walnut);
         for(let k=0;k<count;k++){
            const u=x+(k-(count-1)/2)*span;
            B(u,.423,z-j*.058,span-.033,.219,depth-.198,c,linen,.097);
            const back=nook?.931:wide?.485:.641;
            B(u,.317+.5*back,z+j*(depth*.5-.109),span-.021,back,.186,c,linen,.068,[.11*j,0,0]);
            if(bed||k===0&&!wide)B(u-.21,.707,z+j*.139,.511,.467,.273,k?paper:accent,linen,.116,[.243*j,.271,.148])
         }
         if(nook)for(let s of both){
            B(x+s*W*.44,.819,z+j*.113,.134,1.112,.917,c,linen,.056);
            B(x+s*W*.44,1.394,z+j*.113,.128,.023,.887,gold,bronze)
         }
      }
      if(nook||read||wide){
        const X=x+Math.sign(x)*(W*.5+.457);
        covers(X,z,.727,.831,read?1.57:.918);
        D(X,.327,z,.092,.619,gold,bronze,10);D(X,.037,z,.273,.074,navy,brushed,10);
        D(X,.662,z,.351,.07,oak,walnut,16);
        if(read){
           D(X,.961,z,.021,.576,navy,brushed,8);
           spin(m,X,1.243,z,[[.269,0],[.217,.193],[.073,.241],[0,.25]],bone,linen,10);
           D(X,1.246,z,.248,.029,sun,lit,10);
           for(let k=0;k<3;k++)B(X+.105,.723+.047*k,z+.119,.265,.047,.331,col[k+1],linen,0,[0,k*.161,0])
        }else{
           D(X,.744,z,.063,.094,paper,plain,9);
           D(X,.792,z,.048,.006,0x9d4728,plain,9)
        }
      }else{
         const u=x-.492,v=z-j*1.521;
         covers(u,v,1.279,.861,.684);
         D(u,.214,v,.211,.427,navy,brushed,14);pad(u,.423,v,1.277,.861,.082,.211,bone);
         if(!dry){
            HarborStudio103.folded(m,u,.508,v,navy);
            D(u+.452,.582,v,.072,.154,ice,lowE,10)
         }
      }
   }
   function station(){
      const x=-3.576,z=0;
      const chart=['draw','map','chart','folio','dock'].includes(host),technical=['data','radio','cold','met','boxes'].includes(host);
      const craft=['paper','type','press','tile','timber','glass','paint'].includes(host);
      const meeting=host==='seal'||host==='report',low=meeting||host==='tea',start=host==='welcome',short=low||host==='flags'||host==='rope';
      const top=chart?.927:technical?1.023:low?.786:craft?.884:1.012,span=start?4.159:short?2.679:craft?3.353:technical?3.168:3.624;
      const W=short?1.412:1.535;
      covers(x,0,W,span,top);
      covers(x,0,W,span,top+(start?.753:host==='met'?1.357:host==='press'||host==='paper'?1.01:host==='radio'?1.114:host==='flags'?1.384:craft?.726:technical?.801:.573),'display',top);
      if(!dry){
         if(start||host==='tea'){
            pad(x,0,z,1.149,span-.261,.111,.473,navy);
            pad(x,.111,z,1.317,span-.096,top-.207,.474,host==='tea'?oak:bone,host==='tea'?walnut:stone);
            pad(x,top-.106,z,1.394,span-.037,.032,.478,gold,bronze);
            pad(x,top-.074,z,W,span,.074,.488,paper,stone);
            if(start){
              for(let k of both){
                 B(x-.273,top+.129,k*1.261,.062,.255,.16,tin,brushed);
                 B(x-.253,top+.372,k*1.261,.102,.433,.627,navy,brushed);
                 tag(x-.193,top+.375,k*1.262,.619,PI/2,k===-1?'问询':'导览',(i+1)+'F   '+service)
              }
              HarborStudio103.sprig(m,x+.222,top,z,1.075,0x7eaba8)
            }else teaSet(x,top,z)
         }else if(chart||craft||meeting){
            pedestal(x,0,W,span,top,1);
            if(chart){
               B(x,top+.027,0,1.288,.053,2.429,navy);
               plot(x,top+.054,z,2.361,1.246,host==='folio'?1:0,PI/2);
               for(let j of both)tube([x-.594,top+.081,j*1.294],[x+.603,top+.081,j*1.294],.061,bone);
               if(host==='draw')for(let k of both)tube([x-.357,top+.09,-.577],[x+.34,top+.09,k*.319],.016,gold);
               if(host==='dock')for(let j=0;j<3;j++)cargo(x-.233,top+.069,-.583+j*.484,col[j+1],.513)
            }else if(meeting){
               leaves(x,top,z,host==='seal');
               for(let k of both)HarborStudio103.folded(m,x,top,k*.962,a)
            }else if(host==='press')printer(x,0,top);
            else if(host==='paint')palette(x,0,top);
            else if(host==='glass'||host==='tile'){
               for(let j=-2;j<=2;j++)for(let k of both){
                  B(x+k*.214,top+.033,j*.436,.384,.066,.383,col[k+j+4],host==='tile'?stone:lowE);
                  if(host==='glass')B(x+k*.206,top+.249,j*.436,.032,.372,.337,ice,lowE)
               }
            }else studio(x,top,z,host==='type'?'typecase':host)
         }else{
            pedestal(x,z,W,span,top,2);
            if(host==='radio')radioGear(x,top,z);
            if(host==='met'){
               D(x,top+.221,0,.226,.442,a,brushed,12);
               D(x,top+.754,0,.031,1.045,gold,brushed,8);
               radial(x,top+1.284,0,3);
               for(let s of both)D(x,top+.181,s*.858,.128,.362,tin,brushed,12)
            }
            if(host==='boxes')for(let j=-1;j<=1;j++)for(let k=0;k<(j?1:2);k++)cargo(x,top+k*.351,j*.537,col[3+j+k],.81);
            if(host==='data')studio(x,top,0,'light');
            if(host==='cold')for(let j=-1;j<=1;j++){
               B(x,top+.172,j*.84,.851,.344,.733,ice,brushed);B(x,top+.368,j*.84,.927,.049,.811,bone);
               B(x+.441,top+.178,j*.84,.045,.163,.285,navy);
               B(x+.466,top+.179,j*.84,.018,.093,.189,ice,lit)
            }
            if(dining)food(x,top,0,host==='seafood'?'market':host);
            if(host==='rope')studio(x,top,z,'ropes');
            if(host==='flags'){
               for(let s of both)D(x,top+.58,s*.979,.026,1.16,gold,bronze,8);
               tube([x,top+1.047,-.98],[x,top+1.047,.98],.009,navy);
               for(let k=-1;k<2;k++)for(let j of both)B(x,top+.83,k*.584+j*.122,.024,.437,.244,j<0?col[k+2]:paper,linen)
            }
         }
         // A customer-facing strip belongs to the actual worktop. The task
         // prompt is distinct from the floor and featured installation.
         B(x+W/2-.062,top-.227,0,.104,.351,1.582,0x534938,walnut);
         tag(x+W/2-.004,top-.225,0,1.342,PI/2,service,tasks[id]+'   /   '+(i+1)+'F')
      }
      if(!short&&light!=='orbit')hanging(x,0,span-.243,true);else pendant(x,0)
   }
   function market(){
      if(feature==='pressShop'){shelves(X,0);return}
      if(feature!=='shop'&&!dining){
         display(feature,X,0,true);
         const step=2.368;
         if(dry)touch(b,i,X-step,0,'细看 · '+service,()=>watch103(b,i,X,0,feature,step+.084),1.524,.553);
         return
      }
      const Y=.95;
      covers(X,0,1.575,3.612,Y);
      // The shelf labels hang from a bronze carrier under the slab, even
      // when the pedestal is open-sided or curved.
      B(X-.712,.598,0,.06,.523,1.974,oak,walnut);
      for(let s of both)B(X-.713,.843,s*.791,.065,.157,.051,gold,bronze);
      if(dining){
         pedestal(X,0,1.57,3.589,Y,i===2?1:2);rawBar(X,0);
         const u=X+.633;
         for(let s of both)B(u,1.227,s*1.671,.082,.549,.081,gold,bronze);
         B(u,1.432,0,.04,.872,3.421,ice,lowE);
         covers(u,0,.094,3.476,1.878,'display',.949);
         if(!dry)tag(X-.769,.609,0,1.83,-PI/2,use,['鲜鱼  /  果品  /  牛奶','果汁  /  套餐  /  清水','咖啡  /  蛋糕  /  茶'][i])
      }else{
         pedestal(X,0,1.57,3.589,Y,gallery?0:expo?1:2);
         for(let k of both){
           B(X+k*.713,1.017,0,.042,.132,3.582,gold,bronze);
           B(X,1.029,k*1.764,1.442,.154,.041,gold,bronze)
         }
         covers(X,0,1.574,3.598,1.109,'display',.949);
         if(!dry)tag(X-.768,.547,0,1.917,-PI/2,foyerStock103[id][0],'HARBOUR EDITIONS')
      }
      hanging(X,0,3.349,true)
   }
   function serviceReturn(){
      const screen=host==='welcome'||host==='radio'||host==='data'||host==='report';
      const craft=['paint','tile','type','press','rope','cold'].includes(host);
      const maps=host==='chart'||host==='folio'||host==='draw'||host==='map';
      if(!screen&&!craft&&!maps)return;
      // Two clear sides behind the reception point. No plinth crosses the
      // route to the west cabinet, and no occupied chair is hidden behind it.
      const x=-5.967,z=host==='radio'?-.413:host==='welcome'?0:.403;
      const L=screen?3.092:craft?2.618:2.973,h=craft?2.094:2.569;
      covers(x,z,.547,L,h+.058);
      if(dry)return;
      B(x,.081,z,.487,.162,L-.092,navy,brushed);
      B(x-.067,(h+.136)/2,z,.151,h-.136,L-.039,maps?bone:craft?oak:a,craft?walnut:linen);
      for(let s of both){
         B(x,h/2,z+s*(L*.5-.051),.284,h,.097,oak,walnut);
         if(screen)B(x+.151,h/2,z+s*(L*.5-.051),.023,h-.207,.036,sun,lit)
      }
      B(x,h,z,.407,.082,L,0x77604c,walnut);
      B(x+.113,h-.051,z,.157,.023,L-.228,sun,lit);
      if(craft){
         for(let row=0;row<3;row++){
            const Y=.407+row*.509;
            B(x+.094,Y,z,.313,.048,L-.091,0x805238,walnut);
            for(let n=-3;n<=3;n++){
               const v=z+n*.311,ht=.157+.115*hash(n+7,row+4);
               if(host==='paint'||host==='tile'||host==='cold'){
                  D(x+.123,Y+.025+ht/2,v,.101,ht,col[(n+row+5)%8],plain,8);
                  D(x+.123,Y+.046+ht,v,.103,.039,host==='cold'?ice:tin,brushed,8);
                  B(x+.225,Y+.109,v,.008,.075,.076,paper)
               }else if(host==='rope'){
                  tube([x+.06,Y+.18,v],[x+.185,Y+.18,v],.044,tin);
                  wheel(x+.133,Y+.173,v,.118,.017,n%2?oak:gold)
               }else{
                  B(x+.115,Y+.16,v,.223,.269,.279,n%2?bone:0xb1784a,linen);
                  B(x+.231,Y+.174,v,.013,.097,.167,paper);
                  B(x+.239,Y+.181,v,.009,.023,.104,navy)
               }
            }
         }
      }else if(maps){
         B(x+.051,1.48,z,.079,1.633,2.603,0x8d724a,walnut);
         const tx=R8.canvasTexture(480,303,c=>{
            c.fillStyle='#e6eadf';c.fillRect(0,0,480,303);
            HarborStudio103.ink(c,use+'  /  '+service,21,36,24,'#234e59',441,600);
            c.drawImage(plate103(),11,51,458,238);
            for(const [j,r] of Harbor9.routes.entries()){
               c.beginPath();c.strokeStyle=j===i%3?'#f4ce7e':'#aed7cc';c.lineWidth=j===i%3?5:2;
               for(let n=0;n<=42;n++){
                  const p=r.curve.getPointAt(n/42);
                  c.lineTo(11+458/480*(197+.784*p.x),51+238/228*(117+.784*(p.z+670)))
               }
               c.stroke()
            }
         },service+' · 航线索引');
         R8.printOn(m.parent,tx,x+.096,1.48,z,2.477,1.521,PI/2,false)
      }else{
         const directory=R8.canvasTexture(512,320,c=>{
            const txt=HarborStudio103.ink;
            c.fillStyle='#f5ecda';c.fillRect(0,0,512,320);
            c.fillStyle='#25505a';c.fillRect(0,0,512,84);
            txt(c,b.title,21,55,32,'#f6edda',352,600);
            txt(c,(i+1)+'F',403,56,33,'#f5bc68',88,600);
            txt(c,use+'    /    '+service,24,136,27,'#133e49',454,600);
            txt(c,hint,24,187,22,'#484440',458);
            c.fillStyle='#bb8e5a';c.fillRect(22,214,468,2);
            txt(c,'本层体验    '+tasks[id],24,251,21,'#29454a',444);
            txt(c,i?'东侧展台    近看与留影':'东侧展柜    挑选实物',24,293,21,'#29454a',444)
         },use+' · 工作间');
         B(x+.062,1.382,z,.108,1.746,2.725,navy,brushed);
         R8.printOn(m.parent,directory,x+.122,1.382,z,2.64,1.65,PI/2)
      }
   }
   // Signed segments are pocket walls, screens, acoustic fins and glazed
   // returns. The centre route and lift sill are continuous at all heights.
   function partitions(){
      // Four characters in bay order: g glazed study, w library, f fins,
      // t transverse reveal, b low banquet back, p framed alcove, - open.
      const run={foyer:'gt-f',watch:'pgfp',library:'wgtw',yard:'ftgp',suite:'gwpb',forum:'tpgf',lab:'pggt',
         signal:'fgpt',chart:'gpwg',saloon:'bgt-',rest:'bpbf',weather:'tfgp',gallery:'w-pt',view:'-ftb',atelier:'fwgt'}[layout];
      const names=bays.split(' ');
      for(let n=0;n<4;n++){
         const s=n%2?1:-1,t=n<2?-1:1,v=t*Z,x=s*X,k=run[n];
         const q=s*(X-(id==='signal'?2.428:2.527)),L=k==='w'?4.067:k==='g'?3.693:2.959;
         const tall=k==='w'||k==='g'||k==='p';
         if(k!=='-'&&k!=='t'){
            const ht=k==='b'?1.207:k==='f'?H-.398:H,half=L/2;
            covers(q,v,.265,L,ht);
            B(q,.122,v,.237,.244,L,0x685546,walnut);
            B(q,.211,v,.25,.027,L-.04,gold,bronze);
            B(q,ht-.113,v,.231,.226,L,k==='f'?oak:bone,walnut);
            for(let j of both)B(q,ht*.5,v+j*(half-.054),.198,ht,.108,oak,walnut);
            if(k==='f'){
               for(let j=-6;j<=6;j++)B(q,ht*.5,v+j*.204,.164,ht-.389,.062,oak,walnut,0,[0,s*.46,0])
            }else{
               const opaque=k==='w'||k==='b';
               B(q,ht*.5,v,opaque?.148:.039,ht-.429,L-.156,opaque?k==='w'?bone:a:ice,opaque?linen:lowE);
               if(!opaque){
                  for(let j of [1.094,1.238,1.669])B(q,j,v,.046,j===1.238?.091:.032,L-.135,bone,linen);
                  B(q,ht-.505,v,.156,.638,L-.189,a,linen)
               }else if(k==='w'){
                  B(q-s*.081,1.73,v,.021,1.416,2.237,navy,walnut);
                  if(!dry)HarborStudio103.art(m.parent,q-s*.094,1.73,v,2.097,1.306,39+i+n,-s*PI/2)
               }
               if(k==='p'){
                  const zz=v+t*(half-.264);
                  B(q+s*.605,ht/2,zz,1.214,ht,.157,0xcdb491,walnut);
                  solid(q+s*.606,zz,1.215,.169,0,ht)
               }
               if(tall)B(q-s*.085,ht-.242,v,.051,.036,L-.199,sun,lit)
            }
         }
         if(k==='t'||k==='p'||layout==='suite'&&t<0){
            // Short angled return on the aisle side of the bay. Keep the
            // operator's place between the desk chairs and well off the fin.
            const zz=t*(Z-2.229),u=s*(2.227+.144*(n%2)),ang=s*t*.176;
            const width=1.762;
            angular(u,zz,width,.146,H,ang,k==='p'?a:bone,k==='p'?linen:stone);
            B(u,H-.102,zz,width+.084,.201,.219,oak,walnut,0,[0,ang,0]);
            for(let j of both)B(u+j*.812*cos(ang),H/2,zz-j*.812*sin(ang),.039,H,.191,gold,bronze,0,[0,ang,0]);
            B(u,.116,zz,width,.231,.19,0x86796a,brushed,0,[0,ang,0])
         }
         if((k==='g'||k==='p')&&n<2){
            const label=['relay','atlas','desk','pilot'].includes(names[n])?'航迹回放':talks?'会商席':use;
            if(!dry)tag(q-s*.064,1.663,v,1.546,-s*PI/2,label,(i+1)+'F   /   '+service)
         }
         // Distinct dropped ceilings make the side rooms legible from outside.
         const V=t*(d*.5-.442),drop=k==='w'?.747:light==='beam'?.568:.316;
         if(k!=='-'&&k!=='b'){
            B(x,H-.081,V,4.337,.151,.181,steelBlue,brushed);
            B(x,H-.124-drop*.5,V,4.21,drop,.02,bone,linen);
            B(x,H-.127-drop,V,4.241,.029,.04,oak,walnut);
            solid(x,V,4.354,.197,H-.15-drop,H,'wharfLight')
         }
         if(light==='orbit'||light==='cloud'){
            D(x,H-.116,v,1.342,.168,light==='orbit'?bone:0xf0dcc1,stone,18);
            D(x,H-.202,v,1.222,.047,navy,brushed,18);
            D(x,H-.226,v,1.191,.011,light==='orbit'?sun:bone,light==='orbit'?lit:linen,18);
            solid(x,v,2.689,2.689,H-.237,H,'wharfLight');
            if(light==='cloud')pendant(x,v)
         }else if(light==='truss'){
            for(let k of both){
               const V=v+k*.932;
               for(let j of [H-.063,H-.41])B(x,j,V,4.327,.071,.09,tin,brushed);
               for(let j=-4;j<=4;j++)B(x+j*.47,H-.231,V,.587,.045,.061,steelBlue,brushed,0,[0,0,j%2?.632:-.632]);
               B(x,H-.452,V,3.648,.039,.063,sun,lit);
               solid(x,V,4.337,.103,H-.474,H,'wharfLight')
            }
         }else{
            const beam=light==='beam',rail=light==='line';
            B(x,H-.078,v,4.367,.154,3.117,beam?0xb18d69:0xd9d6cc,beam?walnut:linen);
            for(let j=-2;j<=2;j++){
               const u=x+j*.77;
               B(u,H-.176,v,beam?.119:.043,beam?.158:.044,3.029,rail?tin:beam?0x865f43:bone,beam?walnut:brushed);
               if(Math.abs(j)===1&&!rail)B(u,H-.287,v,beam?.068:.49,beam?.049:.207,beam?2.857:2.426,sun,lit)
            }
            solid(x,v,4.389,3.143,H-(beam?.318:.393),H,'wharfLight');
            if(rail)hanging(x,v,3.391)
         }
      }
      // A shorter cross-ceiling forms a doorway between the entry and the
      // work floor. All signage is above the jump and arrival volumes.
      // Split the sightline with a door-height timber lining. The actual
      // walking envelope remains 2.60 m wide even in the smallest gallery.
      const gate=layout==='library'||layout==='forum'||layout==='lab'||layout==='suite'||layout==='foyer';
      const spot=layout==='foyer'||feature==='agency'?Z-.469:layout==='view'?-Z+.608:layout==='forum'?2.813:light==='orbit'?-2.882:3.375;
      const edge=layout==='suite'?1.917:layout==='foyer'?1.803:layout==='forum'?1.576:1.366;
      if(gate){
         // Back out of the existing angled jamb rather than placing a second
         // one in the same bay. A framed clear side light filters each wing.
         for(let s of both){
            const U=s*(edge+.104),v=spot+(s<0?-.557:.118),h=H-.307;
            const n=(s===1&&layout==='lab')||(s===-1&&layout==='suite')?3:1;
            B(U,h*.5,v,.178,h,.34,0x936f4a,walnut);
            B(U-s*.091,h*.5,v,.027,h,.177,gold,bronze);
            B(U,h*.5,v+.172,.042,h-.293,.019,sun,lit);
            B(U,H-.183,(v+spot)/2,.242,.368,.862,oak,walnut);
            solid(U,v,.244,.379,0,h);
            solid(U,(v+spot)/2,.244,.886,h-.112,H,'wharfLight');
            if(n>1){
               for(let k=1;k<=n;k++)B(U+s*k*.119,h/2,v,.041,h,.197,0xb49372,walnut);
               solid(U+s*.214,v,.398,.206,0,h)
            }
         }
      }
      const V=spot;
      const clear=H-.759;
      B(0,H-.197,V,6.042,.396,.679,light==='truss'?tin:bone,stone);
      for(let j of both)B(0,H-.392,V+j*.25,5.843,.063,.058,sun,lit);
      B(0,clear+.336,V,3.321,.683,.183,a,linen);
      if(!dry){
         const flip=V>0?1:-1;
         tag(0,clear+.331,V+flip*.123,2.698,flip>0?0:PI,(i+1)+'F  '+use,service+'    /    '+b.en)
      }
      solid(0,V,6.063,.689,clear-.018,H,'wharfLight');
      // Break the long open apron on the non-service side into a workroom.
      // Keep both passages behind the counter and the staff coordinate free.
      const sign=layout==='foyer'||layout==='suite'||layout==='lab'&&feature!=='city'?1:-1;
      const len=mx-6.227;
      const zi=sign*(Z*.481+.046),u=-mx+len/2+.236;
      if(len>1.8){
         const h=layout==='view'?1.159:layout==='saloon'?1.334:H-.441;
         B(u,.428,zi,len,.856,.163,oak,walnut);
         B(u,(h+.821)/2,zi,len,h-.826,.037,ice,lowE);
         for(let k of both)B(u+k*(len*.5-.056),h/2,zi,.116,h,.169,navy,brushed);
         B(u,h,zi,len,.057,.176,gold,bronze);
         solid(u,zi,len,.174,0,h+.03)
      }
      // Underfoot the brass line follows the lift axis. The high-pile
      // carpet ends at the flush floor inlay, before any door threshold.
      const y=floorY-.003;
      for(let k of both){
         const W=mx-2.09,x=k*(2.07+W/2);
         const tone=layout==='yard'||layout==='lab'?0xc7d4d0:gallery?0xe4dac7:layout==='signal'?0x9eafb2:0xd8c6ae;
         B(x,y,0,W,.005,2*mz,tone,layout==='yard'?stone:linen);
         B(k*2.047,y+.001,0,.034,.006,2*mz,0xb19972,bronze);
         if(light==='beam'||light==='truss')for(let j=-3;j<=3;j++)
            B(x,y+.003,j*mz*.243,W,.002,.015,0x9e998a,brushed)
      }
   }
   const names=bays.split(' ');
   partitions();station();serviceReturn();market();
   const west=annex==='shelf'||annex==='canvas'||annex==='mic'?1.847:.927;
   display(annex,-mx+west,0);
   for(let n=0;n<4;n++){
      const s=n%2?1:-1,t=n<2?-1:1,x=X*s,z=t*Z,k=names[n];
      if(['desk','relay','atlas','pilot'].includes(k))workstation(k,x,z+(t<0?-.225:-.541));
      else if(['window','bench','nook','reader','daybed'].includes(k))loungeBay(k,x,z,t);
      else display(k,x,z)
   }
   if(layout==='rest'||layout==='foyer'||layout==='saloon'||layout==='view'){
      plant(-mx+.121,Z+.986,true);plant(mx-.179,-Z-1.179)
   }
   if(!['optic','scope','binocular'].includes(feature)){
      solid(mx+.816,0,.238,3.447,.876,2.978,'display');
      sessionPanel103()
   }
   shade.end()
 }
// Harbour desks. All drawing, button bindings and puzzle state live only in the open sheet.
const playWharf=(()=>{
 const memory=new Map();
 const ink='#153e56',sea='#158b99',red='#d45843',gold='#ffca77',cream='#fff7df',mist='#b9e4e0';
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const path=(d,c,stroke='none',width=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
 const label=(x,y,value,c=cream,size=16)=>`<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${size}" font-weight="600" text-anchor="middle" fill="${c}">${value}</text>`;
 const at=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
 const seq=(n,f)=>Array.from({length:n},(_,k)=>f(k));
 const draw=(n,f)=>seq(n,f).join('');
 const pick=(name,fn,active=false)=>[name,fn,active];
 const titles={harborlab:'排定航线',salon:'三联画配色',press:'套色印刷',expo:'编排展位',shells:'配餐出单',signal:'旗语接力'};
 return function playWharf(b,i){
   const key='twinberry.wharf10.'+(Citizen.online?'room.':'solo.')+(Citizen.profile?.guest?'guest':Citizen.profile?.id||'guest')+'.'+b.id+'.'+i;
   let total=memory.get(key)||0;
   try{const v=Number(localStorage.getItem(key));if(Number.isSafeInteger(v)&&v>total&&v<1e8)total=v}catch(_){}
   let level,seed,won=false;
   const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)*n/4294967296)|0;
   function shuffle(a){for(let j=a.length-1;j>0;j--){let k=rand(j+1);[a[j],a[k]]=[a[k],a[j]]}return a}
   Trips.menu(b.title+' · '+titles[b.id],'<div id="wharfDesk" style="font-size:14px;line-height:1.6;font-variant-numeric:tabular-nums"></div>');
   const root=$('wharfDesk');
   function paint(svg,note,actions,msg='',success=''){
     if(success&&!won){
       won=true;total++;memory.set(key,total);
       try{localStorage.setItem(key,String(total))}catch(_){msg='本次成绩暂存在游戏里。'}
       chime()
     }
     const prev=root.contains?.(document.activeElement)?document.activeElement.id:'';
     if(won)actions=[pick('再接一单',begin,true),pick('收工',closeSheet)];
     root.innerHTML=`<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:3px;color:#436463;font-size:13px;margin-bottom:8px"><span>${i+1}F　${b.floors[i]}</span><span>${['初试','进阶','熟练'][level]}　已完成 ${total} 单</span></div>
       <svg aria-hidden="true" viewBox="0 0 360 150" style="display:block;width:100%;border-radius:13px;background:${ink}">${svg}</svg>
       <div role="status" style="padding:9px 0 10px">${success?'<b>✓ '+success+'</b>':note}${msg?'<div style="color:#9d422e">'+msg+'</div>':''}</div>
       <div style="display:grid;grid-template-columns:repeat(${actions.length===3||actions.length>4?3:2},minmax(0,1fr));gap:7px">
       ${actions.map(([text,fn,active],k)=>`<button type="button" id="w10choice${k}" style="padding:7px 3px;min-height:44px;line-height:1.3;gap:4px;touch-action:manipulation;opacity:${fn?1:.52}" ${active?'class="principal"':''} ${!fn?'disabled aria-disabled="true"':''}><span style="opacity:.72;font-size:11px;border:1px solid currentColor;line-height:15px;min-width:16px;border-radius:50%">${k+1}</span>${text}</button>`).join('')}</div>`;
     const btns=Array.from(root.querySelectorAll('button'));
     btns.forEach((btn,k)=>btn.onclick=actions[k][1]||null);
     root.onkeydown=e=>{
       if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
       const button=btns[Number(e.key)-1];if(button){e.preventDefault();button.click()}
     };
     (btns.find(q=>!q.disabled&&q.id===prev)||btns.find(q=>!q.disabled))?.focus({preventScroll:true})
   }
   function begin(){
     won=false;level=Math.min(2,total);seed=(i+1)*53201+total*142991;
     ({harborlab:route,salon:salon,press:print,expo:expo,shells:meal,signal:flags})[b.id]()
   }
   // Backwards cost propagation gives a reachable budget for every shuffled chart.
   function route(){
     const n=4+level,fees=seq(n,()=>seq(3,()=>rand(8)+1)),rows=['北','中','南'],track=[];
     let values=[0,0,0];
     for(let col=n-1;col>=0;col--){
       const c=fees[col].map((v,j)=>v+values[j]);values=[Math.min(c[0],c[1]),Math.min(...c),Math.min(c[1],c[2])]
     }
     const tank=values[1]+2-level;
     function render(msg=''){
       const spent=track.reduce((s,q,k)=>s+fees[k][q],0),end=track.length===n,here=track.at(-1)??1;
       const xy=(k,j)=>[46+(k+1)*282/(n+1),32+43*j];
       let board=draw(n+1,k=>draw(3,j=>(k||j===1)?draw(3,q=>(k<n||q===1)&&Math.abs(q-j)<=1?path('M'+xy(k-1,j)+'L'+xy(k,q),'none','#386078',1.4):''):''));
       board+=path('M46 75'+track.map((j,k)=>'L'+xy(k,j)).join('')+(end?'L328 75':''),'none',gold,4);
       board+=dot(46,75,16,sea)+label(46,80,'港')+dot(328,75,16,sea)+label(328,80,'湾');
       board+=draw(3,j=>label(15,37+43*j,rows[j],mist,14)+draw(n,k=>{
         const [x,y]=xy(k,j),live=track.length===k&&Math.abs(here-j)<2;
         return dot(x,y,14,track[k]===j?gold:live?cream:'#2a526b')+label(x,y+5,fees[k][j],track[k]===j||live?ink:cream)
       }));
       const actions=rows.map((name,j)=>pick(name+'线 '+(fees[track.length]?.[j]??''),!end&&Math.abs(j-here)<2?()=>{track.push(j);render()}:null));
       actions.push(pick('撤回',track.length?()=>{track.pop();render()}:null),pick('重排',()=>{track.length=0;render()}));
       paint(board,`油耗 ${spent} / ${tank}。从港向右逐列选点，保持航线或换到相邻一行。数字是该点油耗。`,actions,
         spent>tank?'已超出预算，撤回一步或重排航线。':msg,end&&spent<=tank?'抵达月牙湾，余油 '+(tank-spent)+' 格。':'')
     }
     render()
   }
   function salon(){
     const colors=[mist,'#f39c76',gold,'#878ec0'],names=['潮青','柿红','贝黄','藤紫'],parts=['天空','山岬','海面'];
     const goal=shuffle([0,1,2,3]).slice(0,3),now=goal.slice();
     function change(j,n){now[j]=(now[j]+n)%4;if(j<level)now[j+1]=(now[j+1]+n)%4}
     for(let j=0;j<3;j++)change(j,1+rand(3));
     function art(a){
       return box(0,0,144,92,colors[a[0]])+dot(107,25,15,cream)+path('M0 57L27 26L58 55L80 40L144 67V91H0Z',colors[a[1]])+
       path('M0 61Q45 52 72 62T144 57V92H0Z',colors[a[2]])+draw(3,j=>box(12+j*24,67+j*6,32,2,cream,1))+box(47,0,3,92,ink)+box(96,0,3,92,ink)
     }
     function render(){
       const ok=now.every((v,j)=>v===goal[j]);
       const board=at(18,17,art(goal))+at(198,17,art(now))+label(90,133,'馆藏样稿',mist,15)+label(270,133,'展墙试色',gold,15);
       const actions=parts.map((s,j)=>pick(s+' · '+names[now[j]],()=>{change(j,1);render()},now[j]===goal[j]));
       paint(board,'按天空、山岬、海面依次换成 '+goal.map(v=>names[v]).join('、')+'。'+['每次换一种颜色。','换天空时山岬也会变色。','换天空会带动山岬，换山岬会带动海面。'][level],actions,'',ok?'《海与岬》三联画已上墙。':'')
     }
     render()
   }
   function print(){
     const drift=n=>(1+rand(n))*(rand(2)?1:-1),plates=seq(level?2:1,()=>[drift(level+1),drift(level+1)]);let current=0;
     function cross(c){return draw(4,j=>at(34+j%2*292,24+Math.floor(j/2)*102,path('M-8 0H8M0 -8V8','none',c,2)))}
     function render(){
       const [x,y]=plates[current],ok=plates.every(([u,v])=>!u&&!v);
       let board=box(0,0,360,150,cream)+cross(ink)+path('M95 98H267L250 114H121Z M173 15H177V97H173Z',ink)+draw(3,j=>path('M85 '+(119+7*j)+'q13 -6 26 0t26 0t26 0t26 0t26 0t26 0t26 0','none',ink,1.2));
       for(let j of [1-current,current]){
         if(!plates[j])continue;
         const [u,v]=plates[j],c=j?red:sea;
         board+=at(8*u,7*v,(j?dot(229,44,19,c)+path('M182 32L224 92H182Z',c):path('M169 18L108 92H169Z',c))+(j===current&&!ok?cross(c):''))
       }
       function move(dx,dy){return ()=>{plates[current]=[Math.max(-3,Math.min(3,x+dx)),Math.max(-3,Math.min(3,y+dy))];render()}}
       const actions=[pick('← 左',move(-1,0)),pick('右 →',move(1,0)),pick('↑ 上',move(0,-1)),pick('↓ 下',move(0,1))];
       if(plates.length>1)actions.push(pick('换色版',()=>{current=1-current;render()},true));
       const tag=(v,a,b)=>v?(v>0?a:b)+Math.abs(v)+' 格':'已齐';
       paint(board,`${current?'朱红':'海青'}版偏移（${tag(x,'偏右','偏左')}，${tag(y,'偏下','偏上')}）。移动色版，让四角十字对准底稿。${plates.length===2?'两版都需归零。':''}`,actions,'',ok?'揭纸完成，收下一张《起帆》版画。':'')
     }
     render()
   }
   function expo(){
     const n=4+level,names=['灯塔','织帆','船模','摄影','海图','贝雕'].slice(0,n),order=shuffle(seq(n,j=>j)),placed=[];
     const clues=shuffle(seq(n-1,j=>names[order[j]]+'紧邻'+names[order[j+1]]+'左侧'));
     function render(){
       const step=302/n;
       const board=label(180,24,'海流展厅　·　主通道',mist,15)+draw(n,k=>{
         const x=29+k*step,q=placed[k];
         return box(x,37,step-4,69,q===undefined?'#39637c':mist,4)+label(x+step/2-2,62,k+1,q===undefined?cream:ink)+label(x+step/2-2,88,names[q]||'·',ink,15)
       })+path('M31 128H323L312 120M323 128L312 136','none',gold,2);
       const full=placed.length===n,wrong=placed.findIndex((v,j)=>v!==order[j]);
       const actions=names.map((name,j)=>pick(name,placed.includes(j)?null:()=>{placed.push(j);render()}));
       actions.push(pick('撤回',placed.length?()=>{placed.pop();render()}:null),pick('清场',()=>{placed.length=0;render()}));
       paint(board,'从左到右布展。'+clues.join('，')+'。',actions,full&&wrong>=0?'第 '+(wrong+1)+' 展位起需调整。':'',full&&wrong<0?'动线验收通过，海流展厅开馆。':'')
     }
     render()
   }
   function meal(){
     const names=['青花鱼','海苔卷','蒜蓉贝','梅渍藕','鲜虾粥','凉海藻'],prices=seq(6,j=>3+j+rand(3)),tray=[],n=2+level;
     const sample=shuffle(seq(6,j=>j)).slice(0,n);
     const sum=a=>a.reduce((s,j)=>s+prices[j],0),hot=a=>a.filter(j=>!(j%2)).length;
     const food=[
       path('M-24 -3L-12 -7Q-2 -21 24 -3Q2 15 -12 2L-24 6Z',sea)+dot(15,-4,2,ink)+path('M-6 1L-1 -8M1 2L6 -7','none',cream,2),
       draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,dot(0,0,10,ink)+dot(0,0,7,cream)+dot(0,0,4,red))),
       draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,dot(0,0,10,gold)+dot(0,0,8,cream)+dot(1,-1,5,'#df8457')+dot(4,1,2,sea))),
       draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,dot(0,0,10,'#e89684')+draw(5,k=>dot(Math.sin(k*1.257)*5,Math.cos(k*1.257)*5,2,cream)))),
       dot(0,-3,28,cream)+draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,path('M7 -4C-8 -18 -13 8 6 5','none','#df764e',5)+dot(10,-2,2,sea))),
       draw(5,v=>path('M-15 '+(v*6-14)+'q6 -8 12 -1t18 -3','none',v%2?sea:'#4f744b',4))
     ];
     function render(){
       const w=318/n,ok=tray.length===n&&hot(tray)===hot(sample)&&sum(tray)===sum(sample);
       const board=draw(n,k=>{
         const j=tray[k];
         return at(21+w*(k+.5),65,dot(0,0,37,'#0c2c41')+dot(0,-3,36,j===undefined?'#345c76':cream)+
           (j===undefined?label(0,2,k+1,mist):dot(0,-3,29,'#ebddbc')+food[j]+dot(-7,16,5,'#83af61')+dot(5,-22,5,gold)+label(0,63,names[j],cream,15)))
       });
       const actions=names.map((name,j)=>pick('<span>'+name+'<br><small>'+(j%2?'凉':'热')+' · '+prices[j]+'元</small></span>',()=>{if(tray.includes(j))tray.splice(tray.indexOf(j),1);else if(tray.length<n)tray.push(j);render()},tray.includes(j)));
       paint(board,`客单要 ${n} 道菜，含 ${hot(sample)} 热，共 ${sum(sample)} 元。已配 ${tray.length} 道，${hot(tray)} 热，${sum(tray)} 元。再点一次可撤菜。`,actions,tray.length===n&&!ok?'请换一道菜，核对冷热与金额。':'',ok?'正好 '+sum(tray)+' 元，海风套餐出餐。':'')
     }
     render()
   }
   function flags(){
     const n=3+level,prompt=seq(n,()=>rand(4)),names=['日轮','十字','双浪','斜帆'],answer=[];
     if(prompt.every(q=>q===prompt[0]))prompt[1]=(prompt[1]+1)%4;
     const icons=[box(-25,-20,50,40,cream)+dot(0,0,13,red),box(-25,-20,50,40,sea)+box(-5,-20,10,40,cream)+box(-25,-5,50,10,cream),box(-25,-20,50,40,gold)+box(-25,-13,50,9,ink)+box(-25,4,50,9,ink),box(-25,-20,50,40,red)+path('M-25 -20H25L-25 20Z',cream)];
     function render(show=true){
       const done=answer.length===n,ok=done&&answer.every((q,k)=>q===prompt[k]),line=show?prompt:answer;
       const board=path('M15 34H345','none',mist,1.5)+draw(n,j=>at(180+(j-(n-1)/2)*66,55,box(-28,-29,3,78,cream)+dot(-26.5,-29,4,gold)+(line[j]===undefined?label(0,4,'?',mist):icons[line[j]]+label(0,62,names[line[j]],cream,15))));
       const actions=show?[pick('收旗作答',()=>render(false),true)]:names.map((name,j)=>pick(name,done?null:()=>{answer.push(j);render(false)}));
       if(!show)actions.push(pick('重看',()=>{answer.length=0;render()}));
       paint(board,show?'记住俱乐部从左到右的旗序，收旗后依次升起。':'依次选旗，重现刚才的旗序。',actions,done&&!ok?'旗序不同，点重看再试一次。':'',ok?'船队已收到旗语，接力完成。':'')
     }
     render()
   }
   begin()
 }
})();
 const tasks={harborlab:'排定航线',salon:'三联画配色',press:'套色印刷',expo:'编排展位',shells:'配餐出单',signal:'旗语接力'};
 function lift(b,i){
   Trips.pick(b.title+' · 选层',b.floors.length+' 层　／　'+(i+1)+'F '+b.floors[i]+'　·　顶层有海景露台。',b.floors.map((label,j)=>[
     (j+1)+'F　'+label,j===i?'本层':j===0?'水上骑楼与出入口':(j===b.floors.length-1?'临海露台 · ':'')+briefs103[b.id][j][0],()=>{
       if(i===j)return;
       Lift10.ride({id:b.key,title:b.title,levels:b.levels,from:i+1,to:j+1,x:b.x,z:b.landing,yaw:b.s>0?PI:0,pitch:-.044,depth:1.76,half:1.07,clearance:6.25,slack:1.36})
     },i===j
   ]))
 }
 function slabBox(body,w,d,lo,hi){
   body(0,0,w,d-5,lo,hi,'slab');
   for(let s of both)for(let k=0;k<4;k++){
     const a=(k+.5)*.625;
     body(0,s*(d/2-2.5+a),w-5+2*sqrt(6.25-a*a),.626,lo,hi,'slab')
   }
 }
 function roomSolid(b,i){
   return (x,z,w,d,y,t,k,a=0)=>solid(b.x+b.s*x,b.z+b.s*z,w,d,b.levels[i]+y,b.levels[i]+t,k,a)
 }
 function touch(b,i,x,z,name,fn,range,weight){
   const y=b.levels[i],ax=b.x+b.s*x,az=b.z+b.s*z;
   const e=R8.action(ax,y,az,range,name,fn,()=>abs(P.y-y)<.88,weight);
   actions.push(e);return e
 }
 const foyerStock103={
   harborlab:['航海拾记',['postcard','lens','lamp']],
   salon:['回澜艺品',['lamp','shell','postcard']],
   expo:['设计选品',['shell','lamp','postcard']],
   signal:['船员补给',['sun','water','towel']]
 };
 function readyLevel(b,i){
   const y=b.levels[i],w=b.w,d=b.d/2,D=b.h-.34,u=b.s,v=d-2.34,body=roomSolid(b,i);
   const door=i===0||i===b.floors.length-1;
   if(i)slabBox(body,w,b.d,-.45,0);
   body(0,-d+1.12,4.13,2.44,0,b.h,'wharfLift');
   body(0,-d+2.442,4.03,.235,0,3.452,'wharfLift');
   for(let side of both)body(side*1.81,.05,.079,b.d-5.72,b.h-.529,b.h-.483,'wharfLight');
   if(door){
     body(0,d,3.46,.29,2.87,b.h,'lintel');
     for(let j of both)body(j*1.65,d,.22,.44,0,2.91,'jamb')
   }
   furnishWharf(b,i,dryModel,body,zero);
   const service=touch(b,i,-2,0,b.floors[i]+' · '+briefs103[b.id][i][0]+' / '+tasks[b.id],()=>playWharf(b,i),2.25,.56);
   const elevator=touch(b,i,0,-v+1.76,b.title+' · 电梯',()=>lift(b,i),1.915,.87);
   // Keep the order puzzle on the left. The separate chilled counter
   // faces the central aisle, with one item on each existing tray.
   if(b.id==='shells'){
     const id='wharfShellsF'+(i+1),X=(w*.5-1.16+2.6)*.5;
     const keys=[['fish','berry','milk'],['juice','meal','water'],['coffee','cake','tea']][i];
     partial9.shopfront?.register({id,name:b.title+' · '+b.floors[i],x:b.x+b.s*X,y,z:b.z,a:-b.s*PI/2,
       goods:keys.map((key,k)=>({key,x:(k-1)*1.095,y:1.066,z:.09,tagZ:.35}))});
     touch(b,i,X-1.796,0,'挑选 · '+b.floors[i],()=>partial9.shopfront?.browse(id),2.18,.57)
   }
   if(i===0&&foyerStock103[b.id]){
     const [name,keys]=foyerStock103[b.id],X=(w*.5-1.16+2.6)*.5;
     const id='portEditions'+b.id;
     partial9.shopfront?.register({id,name,x:b.x+b.s*X,y,z:b.z,a:-b.s*PI/2,
       goods:keys.map((key,j)=>({key,x:(j-1)*1.051,y:.95,z:.129,scale:.827,tagZ:.417}))});
     touch(b,i,X-1.826,0,name+' · 挑选实物',()=>{
       const index=clamp(Math.round((P.z-b.z)*b.s/1.051)+1,0,2);
       partial9.shopfront?.browse(id,keys[index])
     },1.909,.573)
   }
   if(b.id==='press'&&i===0){
     const keys=['postcard','shell','postcard','lamp'],X=(w*.5-1.16+2.6)*.5;
     partial9.shopfront?.register({id:'pressGift103',name:'潮版工房 · 手信架',x:b.x-X,y,z:b.z,a:PI,
        goods:keys.map((key,k)=>({key,x:(k-1.5)*.813,y:1.159,z:.397,scale:.644,tagZ:.318}))});
     touch(b,i,X,1.517,'潮版工房 · 挑选手信',()=>partial9.shopfront?.browse('pressGift103'),1.744,.587)
   }
   b.stops.push({service,elevator})
 }
 // Only instantiate (and label) the floors being inspected. All physical
 // geometry was already registered by readyLevel before the physics pass.
 const liveRooms=new Map();
 function room(b,i){
   const k=b.key+i;
   const held=liveRooms.get(k);
   if(held){liveRooms.delete(k);liveRooms.set(k,held);held.visible=true;return held}
   const g=group(b.floors[i],b.near,0,b.h*i,0),m=model(g,false),w=b.w/2,d=b.d/2,H=b.h-.45,v=-d+2.34;
   liveRooms.set(k,g);
   const theme=briefs103[b.id][i][5];
   const brass=['saloon','library','suite','atelier','rest'].includes(theme);
   const pearlCard=['gallery','view','weather','foyer'].includes(theme);
   const bg=brass?'#4c3930':pearlCard?'#ede8dc':'#163548';
   const fg=brass?'#f6ecda':pearlCard?'#183e50':'#faf4df';
   const tag=(x,y,z,width,a,text,sub)=>{
     m.panel(x,y,z,width,.243*width,.055,ink,plain,0,[0,a,0]);
     const tx=R8.canvasTexture(544,132,(p,W,H)=>{
       p.fillStyle=bg;p.fillRect(0,0,W,H);p.fillStyle=fg;p.textAlign='center';
       p.font='600 54px "PingFang SC",sans-serif';p.fillText(text,W/2,66,W-20);
       p.fillStyle=brass?'#e7c886':pearlCard?'#576863':'#9fdde1';p.font='500 26px "Avenir Next","PingFang SC",sans-serif';p.fillText(sub,W/2,110,W-16)
     },text);
     R8.printOn(g,tx,x+.031*sin(a),y,z+.031*cos(a),width,width*.243,a)
   };
   if(i)round(m,0,-.45,0,b.w,b.d,.45,2.5,i%3?0xd8d4c8:0xc0cdce,floorMat,3);
   else round(m,0,-.021,0,b.w,b.d,.035,2.5,0xd6d6cd,floorMat,3);
   round(m,0,H-.014,0,b.w,b.d,.012,2.5,pearl,floorMat,3);
   for(let [a,c] of b.panes){
     span(m,a,c,.147,H-.19,0x72acc1,lowE);
     const len=hypot(a[0]-c[0],a[1]-c[1]);
     let N=Math.ceil(len/2.52);
     for(let j=0;j<N;j++){
       const x=L(a[0],c[0],j/N),z=L(a[1],c[1],j/N);
       m.panel(x,H/2,z,.066,H,.066,deep)
     }
   }
   if(i>0&&i+1<b.floors.length)span(m,[1.66,d],[-1.66,d],.15,H-.15,0x73adc0,lowE);
   const wall=({salon:0x825644,expo:0x426278,signal:0x2c665f,shells:0x7e523e,press:0x565760})[b.id]||0x395468;
   m.panel(0,H/2,v,4.1,H,.077,wall,walnut);
   for(let s of both){
     m.panel(.523*s,1.24,v+.064,1.03,2.48,.052,0xa3b6bf,bronze);
     m.panel(1.108*s,1.267,v+.107,.124,2.534,.162,0x233948);
     m.panel(1.09*s,1.267,v+.207,.021,2.534,.025,led,lit);
     m.panel(1.462*s,1.217,v+.088,.174,.491,.069,ink);
     m.panel(1.462*s,1.25,v+.138,.097,.048,.045,ice,lit);
     m.panel(1.462*s,1.145,v+.138,.097,.048,.045,gold,lit);
     for(let j=0;j<4;j++)m.panel(s*(1.718+.081*j),H/2,v+.069,.036,H,.093,gold,bronze);
     m.panel(1.335*s,.024,-.08,.021,.007,b.d-5.04,gold,bronze);
     m.panel(1.81*s,H-.057,.05,.073,.031,b.d-5.72,led,lit)
   }
   m.panel(0,2.54,v+.132,2.33,.093,.163,ink);
   tag(0,3.052,v+.072,3,0,(i+1)+'F　'+b.floors[i],briefs103[b.id][i][0]+'    /    LIFT');
   furnishWharf(b,i,m,zero,tag);
   m.end();
   for(let o of g.children)if(o.material===floorMat)o.castShadow=true;
   while(liveRooms.size>9){
     let stale=[...liveRooms].find(([key,o])=>!o.visible);if(!stale)break;
     let [key,o]=stale;liveRooms.delete(key);o.removeFromParent();
     for(const r of o.userData.panels103||[])paired103.delete(r.key);
     o.traverse(a=>{if(!a.isMesh)return;a.geometry.dispose();if(a.material.map?.isCanvasTexture){a.material.map.dispose();a.material.dispose()}})
   }
   return g
 }
 function portal(b,m,i){
   const z=b.d/2,y=b.h*i,H=b.h,top=!!i;
   for(let s of both){
     m.panel(s*1.647,y+1.486,z,.202,2.972,.414,gold,brushed);
     m.panel(s*1.48,y+1.433,z+.131,.055,2.866,.19,deep);
     m.panel(s*1.686,y+1.514,z+.224,.043,2.783,.049,led,lit);
     // Glazed bypass leaves in the fully retracted position.
     m.panel(s*2.337,y+1.404,z+.124,1.39,2.785,.024,0x7eafbc,lowE);
     for(let k of both)m.panel(s*2.337,y+1.404+k*1.348,z+.132,1.391,.065,.057,deep);
     m.panel(s*1.778,y+1.15,z+.214,.045,.69,.067,pearl,brushed);
     m.panel(s*2.26,y+1.48,z+.158,1.18,.034,.017,ice)
   }
   m.panel(0,y+2.914,z,3.457,.128,.417,slate);
   m.panel(0,y+2.965+(H-3.33)/2,z,3.35,H-3.33,.16,ink);
   if(top){
     const t=3.06,Y=y+1.14;
     m.panel(0,y-.195,z+t/2,10.02,.39,t,pearl);
     m.panel(0,y-.172,z+t+.012,9.916,.06,.062,ice,lit);
     solid(b.x,b.z+b.s*(z+t/2),10.02,t,F+y-.39,F+y,'slab');
     for(let s of both){
       solid(b.x+s*4.9,b.z+b.s*(z+t/2),.115,t,F+y,F+Y,'rail');
       m.panel(s*4.9,y+.565,z+t/2,.028,1.13,t,ice,lowE);
       m.panel(s*4.9,Y,z+t/2,.103,.072,t,deep)
     }
     solid(b.x,b.z+b.s*(z+t-.06),9.905,.101,F+y,F+Y,'rail');
     m.panel(0,y+.56,z+t-.06,9.827,1.13,.035,ice,lowE);
     m.panel(0,Y,z+t-.06,9.938,.08,.119,deep);
     for(let j=-3;j<=3;j++)m.panel(j*1.635,y+.553,z+t-.06,.051,1.121,.066,slate);
     return
   }
   const w=b.w*.69,h=b.h-.554;
   round(m,0,h,z+1.268,w,4.46,.261,1.27,pearl,plain,4);
   round(m,0,h-.111,z+1.243,w-.37,4.209,.111,1.235,wood,walnut,4);
   for(let s of both){
     let x=s*(w/2-1.45);
     m.disc(x,h/2,z+2.449,.189,h,steel,brushed,10);
     m.disc(x,.128,z+2.449,.311,.256,deep,plain,12);
     m.disc(x,h-.345,z+2.449,.224,.146,gold,brushed,12);
     for(let j=0;j<3;j++)m.panel(s*(3.82+.337*j),h-.125,z+1.47,.093,.04,2.732,led,lit);
     solid(b.x+x,b.z+b.s*(z+2.449),.518,.518,F,F+h,'colonnade');
   }
   m.panel(0,3.211,z+3.163,6.14,1.083,.181,deep);
   m.panel(0,2.671,z+3.19,6.11,.03,.178,led,lit);
   letters(b.near,0,3.214,z+3.267,b.title,b.en,4.872);
   solid(b.x,b.z+b.s*(z+3.163),6.14,.181,F+2.65,F+3.758,'lintel');
   solid(b.x,b.z+b.s*(z+1.268),w,4.46,F+h-.135,F+h+.261,'roof')
 }
 function venue(id,title,en,x,z,w,d,h,s,col,desc){
   const floors=wharfUses[id],n=floors.length,H=n*h,r=2.5,key='portW'+id,
     levels=floors.map((_,i)=>F+i*h),shell=group(title,root,x,F,z,s===1?0:PI),
     near=group(title+' · 门廊',shell),far=group(title+' · 海天线',shell),
     facade=group(title+' · 幕墙',shell),m=model(near),low=model(far,false),coat=model(facade,false);
   const b={id,title,en,key,x,z,w,d,h,s,col,floors,levels,H,shell,near,far,facade,stops:[],panes:[],landing:z+s*(-d/2+4.1)};
   buildings.push(b);
   const A=w/2,B=d/2,top=H-h,curve=shape(0,0,w,d,r,3),tint=new T.Color().setRGB(h/6,hash(w*10,x),.7);
   const skinBody=roomSolid(b,0);
   function pane(a,c,opaque=false){
     let u=a[0],v=a[1],U=c[0],V=c[1];
     const len=hypot(U-u,V-v),t=Math.atan2(v-V,U-u);
     lineBody(skinBody,a,c,opaque?.31:.128,0,H,opaque?'wall':'wharfGlass');
     if(opaque){
       coat.panel((u+U)/2,H/2,(v+V)/2,len+.025,H,.307,col,plain,0,[0,t,0]);
       for(let j of both)m.panel((u+U)/2+j*cos(t)*len*.416,H/2,(v+V)/2-j*sin(t)*len*.416,.072,H,.346,gold,brushed,0,[0,t,0])
     }else{
       b.panes.push([a,c]);span(coat,a,c,0,H,tint,skin)
     }
   }
   sides(curve,(a,c,k)=>{
     if(k===3){
       for(let j of both){
         const q=A-r-1.15;
         pane([j*(A-r),B],[j*q,B],true);
         pane([j*q,B],[j*1.66,B])
       }
       span(coat,[1.66,B],[-1.66,B],h,top-h,tint,skin);
       skinBody(0,B,3.325,.124,h,top,'wharfGlass')
     }else if(k===11){
       pane(a,[-2.118,-B]);pane([-2.118,-B],[2.118,-B],true);pane([2.118,-B],c)
     }else if(k===7||k===15){
       let sign=Math.sign(a[0]),q=B-r;
       pane(a,[sign*A,-1.021*sign]);
       pane([sign*A,-1.021*sign],[sign*A,1.021*sign],true);
       pane([sign*A,1.021*sign],c)
     }else pane(a,c)
   });
   m.panel(0,H/2,-B+1.12,4.13,H,2.44,deep);
   // The full flight of slabs is solid even if the skin is culled.
   for(let i=0;i<n;i++)readyLevel(b,i);
   slabBox(skinBody,w,d,H-.45,H);
   round(coat,0,H-.45,0,w,d,.45,r,steel,plain,3);
   // Recessed sill and structural spandrel behind the vertical blades.
   for(let i=1;i<n;i++)band(m,b,i*h-.353,.413,.042,(i%3?deep:slate));
   const unit=shape(0,0,w+.13,d+.13,r+.065,3);
   sides(unit,([u,v],[U,V],k)=>{
     const count=Math.ceil(hypot(U-u,V-v)/2.42);
     if(k%4!==3)return;
     for(let j=0;j<count;j++){
       let a=L(u,U,j/count),q=L(v,V,j/count);
       if(q>B&&abs(a)<1.93)continue;
       m.panel(a,H/2,q,.105,H,.121,steel)
     }
   });
   portal(b,m,0);portal(b,m,n-1);
   // Recessed entry, balcony and deep canopy stay readable in the horizon pass.
   low.panel(0,h/2,B-.154,3.34,h,.279,ink);
   low.panel(0,top+h/2,B-.154,3.34,h,.277,slate);
   low.panel(0,top-.191,B+1.53,10.02,.38,3.06,pearl);
   low.panel(0,h-.487,B+1.268,w*.69,.311,4.46,pearl);
   for(let j of both){
     low.panel(j*(w*.345-1.45),h*.5,B+2.449,.311,h,.313,steel);
     for(let i=0;i<n;i+=n>10?4:2)for(let q=-2;q<=2;q++){
       Skyline9.lamp(x+q*w*.183,F+(i+.68)*h,z+j*(B+.289),.498,.47,.914)
     }
     Skyline9.lamp(x+2.68*j,F+3.016,z+s*(B+3.29),.849,.31,1.42)
   }
   architectureStyle(b,m,false);architectureStyle(b,low,true);
   m.end();low.end();coat.end();near.visible=false;
   const outside=z+s*(B+5.36),yaw=s>0?0:PI;
   Trips.point(key,title,x,F,outside,yaw,.022,desc,3.11);
   targets[key]={x,y:F,z:outside,yaw,pitch:.022};
   return b
 }
 // Different sections share the same glazing vocabulary. The masonry returns
 // of the curtain wall carry the screens, fins and roof lanterns.
 function architectureStyle(b,m,far){
   const {id,h,H,col}=b,A=b.w/2,B=b.d/2,N=b.floors.length,M=far?1:3;
   const trim=(y,t,r,c,f=0,l=false)=>eave(m,b,y,t,r,c,f,l&&!far,M);
   const rib=(a,c,w,d,tint,material=plain)=>{
     let p=new V(...a),q=new V(...c),v=q.clone().sub(p),mid=p.addScaledVector(v,.5);
     m.primitive(boxG,...mid.toArray(),w,v.length(),d,tint,material,new T.Quaternion().setFromUnitVectors(Y,v.normalize()))
   };
   const roof=(x,z,w,d,base,t,c)=>{
     m.panel(x,H+base+t/2,z,w,t,d,c);
     if(!far)roomSolid(b,0)(x,z,w,d,H+base,H+base+t,'roof')
   };
   if(id==='harborlab'){
     // Paired white keels rising into a split crown. A continuous dark reveal
     // separates each pair from its champagne-coloured inner edge.
     for(let j of both){
       for(let u of both){
         const p=t=>[j*(A+.31+.36*sin(t*PI*2)),t*H,u*(B-2.77-4.62*t+1.67*sin(t*PI*2+j*.7))];
         for(let k=0,n=far?6:16;k<n;k++){
           let a=p(k/n),q=p((k+1)/n);
           rib(a,q,.846,1.156,pearl);
           if(!far)for(let s of both)rib([a[0]+.415*j,a[1],a[2]+.51*s],[q[0]+.415*j,q[1],q[2]+.51*s],.106,.119,s>0?gold:ice,s>0?brushed:lit)
         }
         const a=p(1),v=[j*(A-.36),H+7.22+j*2.5,u*2.972];rib(a,v,.708,1.199,pearl);
         if(!far){
           roomSolid(b,0)(a[0],a[2],1.32,1.23,0,H,'fin');
           roomSolid(b,0)(j*A,(a[2]+v[2])*.5,1.42,1.23+abs(a[2]-v[2]),H,v[1],'roof')
         }
       }
       const peak=H+7.22+j*2.5;
       m.panel(j*(A-.37),peak,0,.725,.62,7.12,pearl);
       for(let i=-2;i<=2;i++){
         m.panel(j*(A-.38),(H+peak)/2,i*1.12,.36,peak-H,.203,steel);
         if(!far)m.panel(j*(A-.173),(H+peak)/2,i*1.12,.047,peak-H,.086,ice,lit)
       }
       if(!far)roomSolid(b,0)(j*(A-.38),0,.99,7.14,H,peak+.31,'roof');
       for(let s of both){
         const end=[s*(A-.46),H+7.16+s*2.5,j*3.11];
         rib([s*(A-2.48),H-.12,j*(B-.26)],end,.586,.724,pearl);
         if(!far)rib([s*(A-2.48),H,j*(B-.26)],[-s*(A-2.48),H-.012,j*(B-.26)],.24,.13,ice,lit)
       }
     }
     for(let i=0;i<=N;i+=8)trim(i===0?h-.32:i*h-.39,i===N?.76:.55,1.19,pearl,0,true);
     if(!far)for(let x of [-8,-6.6,6.6,8])for(let j of both){
       m.panel(x,H/2,j*(B+.214),.211,H,.448,0x96b9c7);
       m.panel(x,H/2,j*(B+.451),.035,H,.039,ice,lit)
     }
     roof(0,0,17.8,9.3,0,2.89,slate);roof(0,.1,13.71,6.58,2.89,1.865,deep);
     for(let s of both){
       roof(5.19*s,1.1,.151,.151,4.755,s<0?6.695:11.88,steel);
       m.disc(5.19*s,H+(s<0?11.41:16.66),1.1,.17,.259,0xff6846,far?plain:lit,6)
     }
   }else if(id==='salon'){
     // Stacked scallops with a continuous curved ceramic sunshade.
     for(let i=1;i<=N;i++){
       const f=(x,z)=>.479*sin(x*.213+i*.972)+.271*cos(z*.223+i*1.273);
       trim(h*i-.424,.668,1.163+.375*cos(i*1.709),pearl,f,true)
     }
     for(let j of both){
       for(let i=-3;i<=3;i++){
         const x=i*3.396,l=H+1.624+1.279*cos(.221*x),u=x+j*1.199;
         rib([x,H-.13,j*(B-1.6)],[u,l,0],.353,.352,pearl);
         if(i<3){
           const v=x+3.396,n=H+1.624+1.279*cos(.221*v);
           m.face([x,H,j*(B-1.62)],[v,H,j*(B-1.62)],[v+j*1.199,n,0],[u,l,0],i%2?0xa5c4d0:0xc3d5de)
         }
       }
       if(!far)for(let k=-6;k<=6;k++){
         const z=k*1.116;
         rib([j*(A+.342),.02,z],[j*(A+.361),H,z-1.45],.446,.164,k%3===0?gold:pearl);
         roomSolid(b,0)(j*(A+.36),z,.436,.24,0,2.9,'fin')
       }
     }
     if(!far)roomSolid(b,0)(0,0,21.4,b.d-2.94,H,H+2.9,'roof')
   }else if(id==='press'){
     // Clear north lights over a working print hall, with copper soffits.
     for(let j=1;j<=N;j++)trim(h*j-.39,.484,j===N?1.04:.506,j===2?copper:pearl,0,j===N);
     for(let i=-2;i<=2;i++){
       const z=i*3.07,t=H+1.53;
       m.face([-A+.96,H,z-1.535],[A-.96,H,z-1.535],[A-.96,t,z+.9],[-A+.96,t,z+.9],pearl);
       m.face([-A+.96,t,z+.9],[A-.96,t,z+.9],[A-.96,H,z+1.535],[-A+.96,H,z+1.535],slate);
       for(let s of both){
         const x=s*(A-.96);
         m.face([x,H,z-1.535],[x,t,z+.9],[x,H,z+1.535],[x,H,z+1.535],steel);
         if(!far)for(let j of both){
           let u=s*(A+.171),q=z+j*.58;
           m.panel(u,H/2,q,.386,H,.128,copper,brushed,0,[0,.37,0]);
           roomSolid(b,0)(u,q,.386,.128,0,H,'fin',.37)
         }
       }
     }
     if(!far)roomSolid(b,0)(0,0,b.w-1.92,15.35,H,H+1.53,'roof')
   }else if(id==='expo'){
     for(let i=0;i<3;i++){
       const y=i*3*h;
       trim(y+3*h-.67,.696,1.44+i*.27,pearl,0,true);
       for(let j of both){
         for(let s of both){
           let x=j*(A+.489);
           rib([x,y,s*7.58],[x,y+3*h,0],.448,.446,pearl);
           rib([s*(A-2.47),y,j*(B+.43)],[s*5.25,y+3*h,j*(B+.43)],.382,.414,pearl);
           if(!far&&i===0){
             roomSolid(b,0)(x,s*7.1,.47,1.48,0,2.6,'fin');
             roomSolid(b,0)(s*(A-3.02),j*(B+.43),1.54,.44,0,2.6,'fin')
           }
         }
       }
     }
     roof(0,0,b.w-7.33,b.d-7.96,0,1.418,slate);
     for(let s of both)for(let j=0;j<5;j++){
       let y=H+1.418;
       m.panel((j-2)*3.74,y+.48,s*3.101,3.579,.135,5.581,0x274550,plain,0,[.147,0,0])
     }
     if(!far)roomSolid(b,0)(0,0,18.724,11.84,H+1.418,H+2.376,'roof')
   }else if(id==='signal'){
     for(let i=1;i<=N;i++)trim(h*i-.375,.382,.65+.13*i,pearl,0,i%3===0);
     roof(-2,0,.256,.256,0,11.229,steel);roof(2.78,1.192,.181,.181,0,7.382,steel);
     for(let j of both){
       let a=[-2,H+10.8,0],c=[j*(A-1.296),H+.161,0];rib(a,c,.065,.065,pearl);
       for(let i=1;i<=7;i++){
         let f=i/8,x=L(a[0],c[0],f),y=L(a[1],c[1],f);
         m.face([x,y,0],[x+.651,y-.241,.179],[x+.753,y-.696,.217],[x,y-.601,.031],[0xf1b554,0xe7edea,0xbd4b3a,teal][i%4])
       }
       rib([j*(A+.425),0,-B+2.51],[j*(A+.425),H,B-2.816],.514,.624,pearl);
       if(!far)roomSolid(b,0)(j*(A+.424),-B+3,.55,1.61,0,2.75,'fin')
     }
     trim(H+.477,.188,1.716,steel,(x,z)=>z*.066,true)
   }else{
     const wave=(x,z)=>.661+.125*abs(x)+.391*cos(.326*z);
     for(let i=1;i<=N;i++)trim(i*h-.41,.484,1.35,i%2?pearl:copper,(x,z)=>.457*sin(x*.217+i),true);
     // Twin folded wings over the dining room.
     for(let j of both)for(let k=0;k<8;k++){
       let x=j*k*(A+1.26)/8,u=j*(k+1)*(A+1.26)/8;
       const p=(v,z)=>[v,H+wave(v,z)+.485*sin(PI*abs(v)/(A+1.26)),z];
       for(let r=0;r<5;r++){
         let z=(B+1.197)*(2*r/5-1),v=z+(B+1.197)*.4;
         m.face(p(x,z),p(u,z),p(u,v),p(x,v),k%3===1?steel:pearl);
         if(!far)rib(p(u,z),p(u,v),.104,.143,copper)
       }
     }
     if(!far)roomSolid(b,0)(0,0,b.w+2.52,b.d+2.394,H+.26,H+2.944,'roof');
     for(let j of both)for(let i=-3;i<=3;i++){
       m.panel(j*(A+.342),H*.5,1.84*i,.624,H,.16,wood);
       if(!far)roomSolid(b,0)(j*(A+.342),1.84*i,.624,.16,0,H,'fin')
     }
   }
 }
 // A tiling of disjoint slabs. Compute the external boundary so that rail
 // breaks coincide exactly with bridge landings, rather than hiding fences.
 const west=[
   [-125,-27,-186,-172],[-125,-88,-215,-186],[-88,-82,-254.65,-186,1],
   [-68,-27,-215,-186],[-115,-71,-172,-141],[-76.1,-71.9,-141,-128.1,1],
   [-76.1,-69,-128.1,-123.9,1],[-62,-40,-172,-163]
 ];
 const east=[
   [44,111,-184,-171],[44,111,-216,-184],[81.62,85.18,-254.81,-216,1],
   [73,106,-171,-142],[54,73,-171,-156],[67.94,72.06,-156,-79.6,1]
 ];
 const paths=[west,east],green=landscapeGroup('港南 · 夹竹桃与海枣');
 function perimeter(rects,fn){
   for(let [l,r,a,b] of rects)for(let vertical of [true,false])for(let s of both){
     const [q0,q1]=vertical?[a,b]:[l,r],x=vertical?s<0?l:r:s<0?a:b;
     let pieces=[[q0,q1]];
     for(let [L,U,A,B] of rects){
       if(abs((vertical?s<0?U:L:s<0?B:A)-x)>.001)continue;
       const [u,v]=vertical?[A,B]:[L,U];
       pieces=pieces.flatMap(([p,q])=>q<=u||p>=v?[[p,q]]:[[p,min(u,q)],[max(p,v),q]].filter(([w,h])=>h-w>.002))
     }
     for(let [p,q] of pieces){
       if(!vertical&&[-254.65,-254.81,-79.6].includes(x)||vertical&&x===-69)continue;
       if(vertical&&q===-79.6)q=-81.38;
       const u=x-.086*s;
       fn(vertical?[u,p]:[p,u],vertical?[u,q]:[q,u],vertical)
     }
   }
 }
 function garden(m,x,z,h,n){
   const a=n*2.399,k=n%2,r=1.16;
   m.disc(x,F+.233,z,r,.466,pearl,plain,12);
   m.disc(x,F+.525,z,r+.055,.152,0xb58c67,ipe,12);
   m.disc(x,F+.612,z,r-.168,.052,0x483128,plain,12);
   solid(x,z,2.224,2.224,F,F+.648,'planter');
   const t=new T.Matrix4().makeRotationY(a).scale(new V(h,h,h)).setPosition(x,F+.471,z);
   green.add(palms[k],leaf,t,0xf1f9d4,22,190);
   green.add(pinnate[k],archipelagoPlants.solidLeaf,t,0xf4fddc,0,22);
   const {lean,h:H,sw}=palms[k].userData.trunk;
   let tip=f=>new V(lean*f*f,H*f,sw*sin(f*PI)).applyMatrix4(t),p=tip(0);
   for(let i=1;i<=6;i++){
     const q=tip(i/6),r=h*(.054-.0035*i);
     solid((p.x+q.x)/2,(p.z+q.z)/2,r+abs(p.x-q.x),r+abs(p.z-q.z),p.y,q.y,'trunk');p=q
   }
   canopyAt(p.x,p.z,h*.379,p.y-h*.238,p.y+h*.266);
   for(let i=0;i<5;i++){
     let f=i*2.4+a,X=x+.65*sin(f),Z=z+.65*cos(f),s=.478+.281*hash(i,n);
     const mat=new T.Matrix4().makeRotationY(f).scale(new V(s,s*.86,s)).setPosition(X,F+.596,Z);
     green.add(archipelagoPlants.shrubs[i%2],archipelagoPlants.shrub,mat,i%2?0xc8e9a7:0xf4ffd4,0,61,false)
   }
 }
 function seat(m,x,z,face){
   for(let s of both){
     m.panel(x+1.025*s,F+.234,z,.119,.47,.629,deep);
     m.panel(x+1.025*s,F+.618,z-face*.259,.118,.718,.135,deep)
   }
   for(let i=-2;i<=2;i++)m.panel(x,F+.485,z+i*.128,2.52,.083,.114,wood,ipe);
   for(let i=0;i<3;i++)m.panel(x,F+.683+.143*i,z-face*.321,2.51,.128,.068,wood,ipe);
   solid(x,z,2.52,.725,F,F+1.03,'bench')
 }
 function lantern(m,x,z){
   Skyline9.lamp(x,F+3.411,z,.85,.21,1.31);
   m.disc(x,F+1.873,z,.067,3.746,deep,plain,7);
   m.disc(x,F+.135,z,.161,.27,slate,plain,8);
   m.disc(x,F+3.411,z,.198,.611,led,lit,9);
   m.disc(x,F+3.726,z,.352,.105,deep,plain,9);
   m.disc(x,F+3.101,z,.243,.12,copper,plain,9);
   solid(x,z,.204,.204,F,F+3.79,'lamp')
 }
 function arcade(m,x,z,w){
   const N=Math.ceil(w/4.6),a=x-w/2;
   for(let i=0;i<=N;i++)for(let j of both){
     const u=a+i*w/N,v=z+1.75*j;
     m.panel(u,F+1.84,v,.116,3.68,.147,deep);
     m.panel(u,F+3.626,z,.175,.225,4.33,slate);
     solid(u,v,.154,.173,F,F+3.706,'colonnade')
   }
   for(let j of both){
     m.panel(x,F+3.625,z+1.83*j,w+.88,.214,.191,slate);
     m.panel(x,F+3.5,z+j*1.794,w+.84,.028,.078,led,lit)
   }
   for(let i=0;i<=N*8;i++)m.panel(a-.43+(w+.86)*i/(8*N),F+3.788,z,.229,.167,4.11,wood,ipe);
   solid(x,z,w+.88,4.33,F+3.489,F+3.879,'roof')
 }
 function tideMark(m,x,z,east){
   // Nested elliptical fins over a polished tidal dial.
   m.disc(x,F+.107,z,1.731,.214,deep,plain,24);
   m.disc(x,F+.259,z,1.572,.113,steel,brushed,24);
   m.disc(x,F+.312,z,1.366,.047,teal,plain,20);
   for(let s of [-1,0,1]){
     const a=s*.82+(east?1.672:.36);
     let last;
     for(let i=0;i<=28;i++){
       let t=TAU*i/28,r=sin(t)*1.161,f=.651*(1-cos(t)),p=[x+cos(a)*r+sin(a)*(.656*s+.526*f),F+.289+(1-cos(t))*(2.568-.46*abs(s)),z-sin(a)*r+cos(a)*(.656*s+.526*f)];
       if(last)m.pole(last,p,.117,s?ice:gold,brushed,5);
       last=p
     }
   }
   solid(x,z,3.074,3.074,F,F+5.52,'sculpture')
 }
 function parasol(m,x,z,shade){
   const c=shade?0x307d91:0xcf7556;
   m.disc(x,F+1.465,z,.061,2.93,deep,plain,7);
   m.disc(x,F+.073,z,.313,.145,deep,plain,9);
   m.disc(x,F+.788,z,.714,.108,wood,ipe,15);
   m.disc(x,F+.685,z,.372,.108,slate,plain,9);
   solid(x,z,1.36,1.36,F,F+.863,'table');
   solid(x,z,.136,.136,F,F+2.93,'post');
   const edge=(a,h=2.479)=>[x+2.121*sin(a),F+h,z+2.121*cos(a)];
   for(let i=0;i<12;i++){
     let a=i*TAU/12,u=(i+1)*TAU/12,p=edge(a),q=edge(u),tip=[x,F+3.135,z],col=i%2?pearl:c;
     m.face(p,q,tip,tip,col);
     m.face(p,edge(a,2.29),edge(u,2.29),q,col);
     m.pole([x,F+2.71,z],p,.021,deep,plain,4)
   }
   solid(x,z,3.99,3.99,F+2.29,F+3.13,'roof');
   for(let j of both){
     const a=x+j*1.145;
     m.panel(a,F+.464,z,.594,.137,.676,c);
     m.panel(a+.264*j,F+.728,z,.084,.494,.652,slate);
     for(let k of both)m.panel(a,F+.208,z+k*.252,.49,.421,.06,wood,ipe);
     solid(a,z,.619,.681,F,F+.979,'chair');
     m.disc(x+j*.51,F+.931,z,.084,.169,pearl,plain,7)
   }
   Skyline9.lamp(x,F+2.565,z,.88,.166,1.43)
 }
 function pier(rects,ix){
   const g=group(ix?'东埠 · 帆影栈桥':'西埠 · 蓝岬栈桥',root),
     near=group('水岸细部',g),mid=group('平台与排架',g),low=group('海堤',g),
     m=model(mid),f=model(near,false),l=model(low,false);
   piers.push({g,near,mid,low,x:ix?77:-77});
   for(let [x,u,z,v,t] of rects){
     const w=u-x,d=v-z,X=(x+u)/2,Z=(z+v)/2;
     m.panel(X,F-.334,Z,w,.532,d,deep);
     m.panel(X,F-.049,Z,w,.098,d,t?0xc99661:0xd5d7d5,t?ipe:tile);
     l.panel(X,F-.354,Z,w,.707,d,steel);
     solid(X,Z,w,d,F-.601,F,'slab');
     const n=Math.ceil(w/10.6),k=Math.ceil(d/10.6);
     for(let i=0;i<n;i++)for(let j=0;j<k;j++){
       let a=x+(i+.5)*w/n,b=z+(j+.5)*d/k,r=t?.289:.456;
       m.disc(a,-.146,b,r,3.323,slate,plain,8);
       m.panel(a,1.186,b,min(4,w-.13),.421,min(d-.13,1.231),ink);
       solid(a,b,2*r,2*r,-1.81,1.441,'pier');
       solid(a,b,min(4,w-.13),min(d-.13,1.231),.975,1.397,'beam')
     }
     if(t&&d>10){
       for(let j of both){
         m.panel(X+j*(w*.5-.24),F+.007,Z,.109,.014,d,slate);
         m.panel(X+j*(w*.5-.153),F+.012,Z,.021,.012,d,ice,lit)
       }
       for(let p=0;p<Math.floor((d-7)/15);p++){
         const a=X+(p%2?-1:1)*(w*.5-.181),b=z+6+p*15;
         lantern(f,a,b)
       }
     }
   }
   perimeter(rects,(a,b,vertical)=>{
     let length=hypot(a[0]-b[0],a[1]-b[1]),N=Math.ceil(length/3.192),p=(f,y)=>[L(a[0],b[0],f),F+y,L(a[1],b[1],f)];
     lineBody(solid,a,b,.114,F-.054,F+1.14,'rail');
     const bar=(o,y,h,d,c,mat=plain)=>o.panel(...p(.5,y),vertical?d:length,h,vertical?length:d,c,mat);
     bar(m,-.189,.163,.235,pearl);bar(m,-.303,.038,.235,ice,lit);
     bar(m,1.111,.069,.098,deep);bar(f,1.158,.048,.097,wood,ipe);
     for(let i=0;i<=N;i++){
       m.panel(...p(i/N,.568),.065,1.135,.065,deep);
       f.panel(...p(i/N,.085),.127,.17,.127,slate)
     }
     for(let j=1;j<=4;j++)bar(f,.22*j,.016,.016,steel)
   });
   const pathZ=ix?-177.9:-178.6,x=ix?77.5:-76,w=ix?65:94;
   m.panel(x,F+.009,pathZ,w,.018,5.45,0x92aabb,tile);
   for(let s of both){
     m.panel(x,F+.021,pathZ+s*2.714,w,.017,.138,ink);
     m.panel(x,F+.021,pathZ+s*2.853,w,.018,.065,gold);
     for(let i=0;i<Math.floor(w/4);i++)f.panel(x-w/2+2+i*4,F+.034,pathZ+s*2.698,.609,.011,.058,led,lit)
   }
   const gardens=ix?[[47,-212],[80,-211],[108,-208],[46.7,-185.4],[77.8,-185],[107,-184],[56,-168],[78,-168.9],[102,-167],[104,-145],[61,-159]]:[
     [-121,-212],[-91,-212],[-64,-212],[-31,-211],[-121,-184],[-94,-184],[-77,-184],[-63,-184],[-32,-184],[-112,-169],[-82,-170],[-112,-145],[-54,-165],[-42,-165]
   ];
   gardens.forEach(([x,z],j)=>garden(m,x,z,5.81+2.18*hash(j,99),j+23*ix));
   for(let [x,z,j] of ix?[[50.3,-185,1],[74,-184.9,1],[60,-168,-1],[99,-169,-1],[62,-159,1]]:[[-118,-184,1],[-91,-184,1],[-60,-184,1],[-35,-184,1],[-109,-169,-1],[-49,-165,-1]])seat(f,x,z,j);
   for(let [x,z] of ix?[[46,-182],[71,-182],[108,-182],[57,-173],[79,-173],[99,-173],[69,-159]]:[[-122,-182.9],[-98,-183],[-80,-183],[-57,-183],[-30,-183],[-111,-174],[-89,-174],[-66,-174],[-40,-174]])lantern(m,x,z);
   if(ix){tideMark(m,65,-164,true);arcade(m,81.89,-188.6,8.11)}
   else{tideMark(m,-57,-167,false);arcade(m,-72,-185.55,14.3)}
   const cafes=ix?[[47.03,-191.8],[75.65,-151],[81.07,-144.55],[97.2,-144.55]]:[[-120.6,-191],[-90.91,-191.9],[-111.3,-160.83],[-110.73,-151.8],[-91.57,-143.79],[-83.9,-143.79],[-52.13,-168.011],[-43.3,-168.88]];
   for(let [i,[x,z]] of cafes.entries())parasol(f,x,z,(i+ix)%3);
   const x0=ix?83.4:-85,z0=ix?-243:-244;
   m.panel(x0,F+3.25,z0,ix?3.548:5.96,.249,.391,deep);
   for(let j of both){
     let a=x0+j*(ix?1.681:2.882);
     m.panel(a,F+1.597,z0,.152,3.19,.255,slate);
     solid(a,z0,.182,.267,F,F+3.25,'colonnade')
   }
   solid(x0,z0,ix?3.548:5.96,.774,F+2.656,F+3.41,'lintel');
   for(let j of both)R8.plaque(near,x0,F+3.093,z0+j*.199,j<0?(ix?'东埠  ·  帆影':'西埠  ·  蓝岬'):'中央港',j<0?(ix?'SAIL QUAY    /    EAST':'BLUE CAPE    /    WEST'):'CENTRAL    HARBOUR',ix?3.233:4.12,j<0?PI:0,{bg:'#14354a',rim:'#96d5dc'});
   m.end();f.end();l.end();near.visible=mid.visible=false
 }
 venue('harborlab','蓝岬航运中心','BLUE CAPE   /   MARITIME',-106,-199,24.4,20.6,4.3,1,0x416982,'西埠 · 在调度台排定进港次序，乘梯上 32 层看山海。');
 venue('salon','回澜美术馆','RIPPLE   /   ART CENTRE',-47,-199,27.6,20.8,4.9,1,0x7994a3,'西埠 · 到展厅为三联画选择颜色，顶层可看潮汐。');
 venue('press','潮版工房','TIDELINE   /   PRINT WORKS',-96,-155.4,22.4,17.4,4.4,-1,0x477588,'西埠 · 体验多色套印，乘梯上楼看海报装帧。');
 venue('expo','海流会展中心','CURRENT   /   EXHIBITION',61,-199,26.2,21,5.1,1,0x427b91,'东埠 · 为滨海设计展编排展位，九楼能俯瞰海峡。');
 venue('shells','贝汐食堂','COQUILLE   /   KITCHEN',90,-156,22.6,17.8,4.4,-1,0x377880,'东埠 · 照顾食客口味，搭配一份渔港鲜食。');
 venue('signal','帆影俱乐部','SEMAPHORE   /   SAIL CLUB',96,-199,20.6,18.4,4.6,1,0x416078,'东埠 · 在旗语台读懂海上信号，再到茶座看帆影。');
 paths.forEach(pier);green.finish();
 // These routes are parallel to the main walk. Visitors yield the entire lane
 // near player or companion. There is no second global crowd or polling task.
 const lanes=[
   [-118,-180.12,-92,-180.12],[-76,-177.29,-36,-177.29],[-86.16,-223,-86.16,-191],
   [-72.82,-165,-72.82,-144],[48,-179.27,76,-179.27],[79,-176.5,105,-176.5],
   [82.56,-243,82.56,-219],[69.19,-146,69.19,-94]
 ];
 const roster=[],visitors=group('双埠 · 访客',root);
 let active=0;
 function guests(t){
   if(abs(P.x)>162||P.z< -287||P.z> -52||abs(P.y-F)>7){
     if(active){for(const g of roster)g.root.visible=g.pad.visible=false;active=0}
     return
   }
   active=0;
   for(let i=0;i<lanes.length&&active<2;i++){
     const [a,b,u,v]=lanes[i],d=hypot(u-a,v-b),f=(t*.996/d+hash(i,121)*2)%2,
       k=1-abs(1-f),x=L(a,u,k),z=L(b,v,k);
     if(hypot(P.x-x,P.z-z)>23||hypot(P.x-x,P.z-z)<1.41||state.peer&&hypot(state.peer.x-x,state.peer.z-z)<1.31)continue;
     if(active>=roster.length){
       const g=makeActor(active?'ranger':'host');visitors.add(g.root);
       g.pad=diskShadow();visitors.add(g.pad);roster.push(g)
     }
     const g=roster[active++];
     g.root.position.set(x,F+(v===b?.019:0),z);g.root.visible=g.pad.visible=true;
     g.pad.position.set(x,F+.057,z);
     g.root.rotation.y=Math.atan2(u-a,v-b)+PI*(R8.smooth(.978,1.022,f)+R8.smooth(1.976,2,f)-1+R8.smooth(0,.024,f));
     g.pose(t,.996,false,'',0,false)
   }
   for(let j=active;j<roster.length;j++)roster[j].root.visible=roster[j].pad.visible=false
 }
 game.tick(guests);
 // Collapse the complete distant skyline of each bank to two static meshes.
 // Preserve local vertex tints (which encode the window pitch) and normals.
 function distant(pier){
   const g=group('港南 · 远岸',root),sets=new Map(),v=new V();
   const add=part=>{
     part.updateWorldMatrix(true,true);
     part.traverse(o=>{
       if(!o.isMesh)return;
       const geo=o.geometry,mat=o.material,A=geo.attributes;
       if(!sets.has(mat))sets.set(mat,{position:[],normal:[],color:[],index:[]});
       const batch=sets.get(mat),base=batch.position.length/3;
       for(let i=0;i<A.position.count;i++){
         v.fromBufferAttribute(A.position,i).applyMatrix4(o.matrixWorld).toArray(batch.position,batch.position.length);
         v.fromBufferAttribute(A.normal,i).transformDirection(o.matrixWorld).toArray(batch.normal,batch.normal.length);
         v.fromBufferAttribute(A.color,i).toArray(batch.color,batch.color.length)
       }
       for(let n of geo.index.array)batch.index.push(n+base)
     })
   };
   pier.sites=buildings.filter(b=>b.x*pier.x>0);
   for(let b of pier.sites){add(b.facade);add(b.far)}
   add(pier.low);
   for(let [mat,batch] of sets){
     const geo=new T.BufferGeometry();
     for(let k of ['position','normal','color'])geo.setAttribute(k,new T.Float32BufferAttribute(batch[k],3));
     geo.setIndex(batch.index);geo.computeBoundingSphere();R8.draw(g,geo,mat,'港南 · '+mat.name,false)
   }
   g.visible=false;return g
 }
 for(let pier of piers)pier.distant=distant(pier);
 // A packed bank contains only shells. Keep its detailed hierarchy whenever
 // a room can be seen. Test against the full height of each tower, including
 // when the camera is looking in from a balcony or floating above the roof.
 const roomRange=48,glassRange=32.5,roomBand=4.67;
 function roomDemand(b,p,release){
   const x=abs(p.x-b.x),z=abs(p.z-b.z),y=max(0,F-p.y,p.y-F-b.H);
   const r=x*x+y*y+z*z;
   b.eyeRange2=r;
   // Retain the original 48 m approach to the doors. At a wide corner
   // the eye can be further away yet within the shader's 32 m cutout.
   // The 0.5 m guard also covers its vertical overlap with the end floors.
   const dx=max(0,x-b.w*.5),dz=max(0,z-b.d*.5),box=dx*dx+dz*dz+y*y;
   b.showRooms=y+b.h*.5<roomBand&&(r<=roomRange*roomRange||box<=glassRange*glassRange);
   // Once the camera is well above the roof, a small horizontal offset
   // alone should not force a whole bank out of the two-mesh far batch.
   const pad=release?4:0;
   return y<=2*b.h+pad&&(r<=(roomRange+pad)**2||box<=(glassRange+pad)**2)
 }
 const last=new V(2e5,0,0);
 let lastQuality=-1;
 function update(camera,q,always=false){
   const p=camera.position;
   if(!always&&q===lastQuality&&last.distanceToSquared(p)<.096)return;
   last.copy(p);anchor.value.copy(p);lastQuality=q;
   root.visible=abs(p.x)<1400&&p.z>-1620&&p.z<1220&&p.y<1560;
   visitors.visible=abs(p.x)<156&&p.z>-275&&p.z<-68&&p.y<18;
   if(!root.visible)return;
   let limit=q===0?79:q===1?92:116;
   for(let pier of piers){
     const dist=(p.x-pier.x)**2+(p.z+181)**2+(p.y-18)**2;
     // Only the bank switch gets a release margin. Do not extend the
     // range of bridge fittings or allocate extra floors on the way out.
     const release=pier.packed===false;
     let pack=dist>(limit+39)**2;
     for(const b of pier.sites)if(roomDemand(b,p,release))pack=false;
     pier.packed=pack;
     pier.distant.visible=pier.packed&&dist<(pier.x<0?1310:884)**2;
     if(pier.packed){pier.g.visible=false;for(let b of pier.sites)b.shell.visible=false}
   }
   for(let g of liveRooms.values())g.visible=false;
   for(let pier of piers)if(!pier.packed)for(let b of pier.sites){
     const r=b.eyeRange2;
     b.shell.visible=r<(b.H>100?1700000:709000);
     if(!b.shell.visible)continue;
     b.near.visible=r<(limit+(b.near.visible?6:0))**2;
     b.far.visible=!b.near.visible;
     if(!b.showRooms)continue;
     const mid=Math.floor((p.y-F)/b.h);
     for(let i=max(0,mid-1);i<min(b.floors.length,mid+2);i++){
       if(abs(p.y-b.levels[i]-b.h*.5)<roomBand)room(b,i)
     }
   }
   for(let pier of piers)if(!pier.packed){
     let r=(p.x-pier.x)**2+(p.z+174)**2+(p.y-3)**2;
     pier.g.visible=r<680*680;
     pier.near.visible=r<(q===0?94:128)**2;
     pier.mid.visible=r<(limit+49)**2;
     pier.low.visible=!pier.mid.visible
   }
 }
 detailCallbacks.push(update);
 return {root,buildings,actions,targets,paths,lanes,solidList,update,get rooms(){return liveRooms.size}}
})();
