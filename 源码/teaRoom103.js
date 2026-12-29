// 湾心 · 茶叙与藏书。The gateway keeps the room, its card and all
// interaction positions. This module owns only the objects on two tables.
function TeaRoom103(kit){
 'use strict';
 const {X,Z,stays,roomHere,wood,metal,mat,fabric,rounded,lathe}=kit;
 const {model,group,draw,phong,canvasTexture,hash}=R8;
 const {PI,sin,cos,min,max,exp,sqrt,atan2,hypot}=Math,TAU=2*PI;
 const unit=x=>min(1,max(0,x)),ease=x=>{const u=unit(x);return u*u*(3-2*u)};
 const lerp=(a,b,f)=>a+(b-a)*f,span=(a,b,t)=>ease((t-a)/(b-a));
 const paper=0xf5ead1,brass=0xbd955e,ink=0x223e45,walnut=0x665141,trim=0x735537;
 const guests=new WeakMap();
 const blends=[
    ['雨青',0x75ad9e,0x37594d,0xc5ded1,'松子糕',
       [['云芽','豆香，尾调像青栗',0xa39337],['桂花青茶','黄桂落在嫩芽间',0xb99841],['柚花雀舌','淡淡的柚皮香',0x988c45]]],
    ['焙香',0x9e593e,0x623e30,0xd9b58b,'柑橘片',
       [['炭焙乌龙','炭火过后的焦糖香',0x91421b],['山桂','桂皮与熟果的甜香',0xaf5f21],['蜜兰','烤梨和兰花的余香',0xb1782a]]],
    ['花白',0xe5dcc5,0x8f5661,0xf1d8ca,'樱花饼',
       [['白牡丹','晒过的干草香',0xc49f53],['蔷薇白茶','花瓣带着一点青涩',0xca7958],['橙花寿眉','轻甜，近似橙蜜',0xb68a31]]],
    ['暮红',0x254667,0x2b4257,0xacc5d1,'可可酥',
       [['蜜香红茶','蜜糖和一丝木香',0x88351a],['陈皮红茶','果皮的甘苦相衬',0xa4491f],['野莓红茶','黑莓和晒干的枣香',0x86262e]]]
 ];
 const volumes=[
  ['林梢观察簿','FIELD NOTES',0x235548,'#204d42','#abc0a0','羽',
   [
    ['枝头的蓝光','凝露竹庭','清晨，竹叶上还挂着水。','一只小鸟侧过身来，','喉间才闪出一块宝蓝。','我收起相机，等它再转头。'],
    ['顺着羽轴','林梢屋','长椅上留着一根旧羽毛。','羽轴偏在一边，','两侧的细纹却朝向同一处。','我把它画下，再留给风。'],
    ['一朵花的访客','蝶汀谷','黄花低下去，又弹起来。','一只蝴蝶收拢双翅，','浅色眼斑藏到叶背。','等一等，它还会再来。']
   ]],
  ['洞石来信','UNDERGROUND',0x334965,'#2b4058','#90b6b5','石',
   [
    ['一滴水的距离','泊云埠','船刚进洞，灯影便矮了。','岩尖上有一粒亮珠，','从倒影里落入它自己。','我数到七，才听见下一声。'],
    ['浅池的边缘','云瀑地下河','石阶一层层包住了水。','最细的白边像瓷碗的口沿，','每一层都接住上一层的光。','从低处看，水仿佛悬着。'],
    ['石门那一面','回声厅','船划到拱门底下，','岩纹在水面继续向下长。','桨尖轻点一下，','一整座石门就被揉开。']
   ]],
  ['玻璃外的蓝','PELAGIC STUDIES',0x275d72,'#193e56','#8ccdc7','澜',
   [
    ['漂浮的伞','澜心海洋馆','隔着玻璃，我跟着水母呼吸。','伞缘合拢时，','细丝慢半拍才赶上。','水里似乎有另一种钟。'],
    ['从头顶掠过','海底长廊','先是一片影子穿过肩头。','一条鳐把两翼卷成波浪，','从廊顶安静地掠过去。','细长的尾巴最后离开。'],
    ['珊瑚的缝隙','礁石展窗','小鱼每次都从同一处露头。','枝杈间那片橘红色，','一靠近便缩回阴影里。','我退了半步，它也探出半身。']
   ]],
  ['泥与火的手账','STUDIO LOG',0x95543e,'#774739','#c7b193','陶',
   [
    ['掌心的弧度','山谷陶房','转盘上只剩一捧湿泥。','手心贴着泥壁往上走，','最后一圈，我松得太早。','杯口留下一道小小的浪。'],
    ['同一炉青釉','试釉架','师傅把三枚试片排开。','凹槽里积了一线深青，','边角却透出胎土的暖白。','原来一种颜色也有深浅。'],
    ['第二次落款','修补台','那只杯子缺过一角。','修补师用细金线收好裂口，','在底足旁又签了一次名。','今天它盛着窗外的天光。']
   ]]
 ];
 const flat=new T.PlaneGeometry(1,1);
 const padGeo=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 const footInk=canvasTexture(64,64,(c,w,h)=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#311b10a8');g.addColorStop(.49,'#311b106b');g.addColorStop(1,'#311b1000');
    c.fillStyle=g;c.fillRect(0,0,w,h)
 },'茶席 · 接触影');
 const shadeMat=new T.MeshBasicMaterial({map:footInk,transparent:true,depthWrite:false,opacity:.69});
 function shade(parent,x,y,z,w,d){
    const m=draw(parent,padGeo,shadeMat,'器底漫影',false);
    m.position.set(x,y,z);m.scale.set(w,1,d);m.renderOrder=1
 }
 function printed(texture,side=T.FrontSide){
    const m=phong('湾心 · 棉纸印色',0xffffff,9,0x0b0906,{map:texture,emissiveMap:texture,emissive:0x79716a,side});
    m.userData.islandLight=true;
    return m
 }
 function print(g,material,x,y,z,w,h,a=0){
    const o=draw(g,flat,material,'纸上印色',false);
    o.position.set(x,y,z);o.rotation.x=a;o.scale.set(w,h,1);return o
 }
 function label(c,x,y,t,px,col,face='Songti SC',weight=600,align='center',w=1e4){
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';
    c.font=weight+' '+px+'px "'+face+'",serif';c.fillText(t,x,y,w)
 }
 function circle(c,x,y,a,b,tint,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);c.fillStyle=tint;c.fill()
 }
 function line(c,tint,w,...points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.strokeStyle=tint;c.lineWidth=w;c.stroke()
 }
 function available(session,key,enabled,hidden=false){
    const button=session.buttons.find(row=>row[0]===key)?.element;
    if(!button)return;
    button.disabled=!enabled;
    button.style.display=hidden?'none':'';
    button.style.opacity=enabled?'':'.52'
 }
 function frame(s,camPos,aim,vfov){
    const vertical=innerHeight>innerWidth;
    Trips.gaze(camPos,aim,min(88,vfov)-(vertical?11:0))
 }
 function field(height,distance,width=0){
    const aspect=max(.35,cam.aspect);
    return 360/PI*Math.atan(max(height*.5,width*.5/aspect)/distance)
 }
 function allowed(r){return !!r&&stays(r)&&roomHere()===r}
 function begin(r,session){
    if(!allowed(r)||Trips.active){session.free();return false}
    const {tick,free,enter}=session;
    session.kind='rest9';
    session.wholeFrame=true;
    // The player stays at the original safe spot. Never return a player
    // to a suite after expiry, a warp, or an externally cancelled trip.
    session.exit=()=>({...P});
    let ended=false;
    const valid=()=>!ended&&Trips.active===session&&allowed(r);
    const guard=fn=>(...args)=>{
       if(!valid()){if(!ended&&Trips.active===session)Trips.leave(true);return}
       return fn(...args)
    };
    session.enter=guard(enter);
    session.tick=guard(tick);
    session.free=()=>{if(!ended){ended=true;free()}};
    session.buttons.forEach(row=>{row[2]=guard(row[2])});
    Trips.begin(session);return true
 }

 // A pot on a trunnion, a two-cup turntable and an actual stream from
 // the lip. The frame axes face the existing sofa, which looks south.
 const lip=[-.224,.087],pivotX=.177,pivotY=.271,rowZ=.073;
 const discX=-.261,cupR=.116,shelfX=[-.415,-.251,-.087];
 // Keep the suite's curtain/lamp response. Fine throwing rings belong
 // to the firing surface, so they still follow a tilted pot.
 const fired=mat.clone();
 fired.name='湾心 · 窑变釉';fired.shininess=58;fired.specular.set(0x534b41);
 fired.customProgramCacheKey=()=>mat.customProgramCacheKey()+'/teaware103';
 const roomLight=mat.onBeforeCompile;
 fired.onBeforeCompile=function(sh,...args){
    roomLight.call(this,sh,...args);
    const v='varying vec3 clayRoom103;\n';
    sh.vertexShader=v+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       clayRoom103=position;`);
    sh.fragmentShader=v+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       float wheel103=clayRoom103.y*383.+.57*sin(clayRoom103.x*30.+clayRoom103.z*15.);
       float cast103=1.-smoothstep(.72,3.11,fwidth(wheel103));
       diffuseColor.rgb*=.985+.019*cast103*sin(wheel103)+.034*cos(35.*clayRoom103.y);
    `).replace('#include <opaque_fragment>',`
       vec3 eye103=normalize(vViewPosition);
       vec3 ray103=inverseTransformDirection(reflect(-eye103,normal),viewMatrix);
       float grazing103=pow(clamp(1.-abs(dot(normal,eye103)),0.,1.),3.);
       float soft103=pow(max(0.,dot(ray103,vec3(-.475,.675,.565))),15.);
       float rim103=smoothstep(.39,.63,ray103.y)*(1.-smoothstep(.716,.764,ray103.y));
       float lit103=clamp(dot(outgoingLight,vec3(.2126,.7152,.0722))*3.35,.18,1.);
       outgoingLight+=vec3(.98,.945,.862)*(.077*grazing103+.059*soft103+.048*rim103)*lit103;
       #include <opaque_fragment>`)
 };
 function plantTag(g,k,blend){
    const surface=canvasTexture(768,136,(c,w,h)=>{
       c.fillStyle=['#244c42','#5a3327','#805264','#243953'][k];c.fillRect(0,0,w,h);
       for(let i=0;i<3;i++){
          const x=128+i*256;
          c.strokeStyle='#ddc389';c.lineWidth=2;c.strokeRect(x-122,5,244,126);
          label(c,x,39,'0'+(i+1)+'   /   '+blend[0],25,'#e5c487','Songti SC');
          label(c,x,88,blend[5][i][0],43,'#fff7dc','Songti SC',600,'center',213)
       }
    },'小罐签 · '+blend[0]);
    const p=[],u=[],idx=[];
    shelfX.forEach((x,i)=>{
       for(let j=0;j<=12;j++){
          const t=j/12,a=(t-.5)*1.83,X=x+.0607*sin(a),Z=-.241+.0607*cos(a),n=p.length/3;
          p.push(X,.070,Z,X,.133,Z);u.push((i+t)/3,0,(i+t)/3,1);
          if(j)idx.push(n-2,n,n+1,n-2,n+1,n-1)
       }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.setIndex(idx);geo.computeVertexNormals();
    draw(g,geo,printed(surface),'茶样 · 手写罐签',false)
 }
 function bites(m,k,x,z){
    lathe(m,x,.042,z,[[.052,0],[.068,.004],[.118,.023],[.12,.029],[.109,.029],[.074,.014],[0,.013]],paper,mat,24);
    m.hoop(x,.072,z,.114,.0014,brass,metal,'y',26);
    for(let j=0;j<3;j++){
       const a=2.0944*j+.217,u=x+.052*cos(a),v=z+.052*sin(a);
       if(k===0){
          m.bulb(u,.073,v,.041,.021,.031,0xcbdb91,mat,[0,a,0]);
          m.pole([u-.029*cos(a),.087,v+.029*sin(a)],[u+.028*cos(a),.087,v-.028*sin(a)],.0021,0x7a924b,mat,5);
          for(let b=-1;b<2;b++)m.bulb(u+b*.008,.0935,v,.0038,.0024,.008,0xe5cb89,mat,[0,b*.45,0])
       }else if(k===1){
          m.disc(u,.065,v,.042,.012,0xca7026,mat,18);
          m.disc(u,.072,v,.038,.002,0xffdfa0,mat,18);
          for(let b=0;b<8;b++){
             const A=b*PI/4,B=A+.69;
             const q=t=>[u+.036*cos(t),.0731,v+.036*sin(t)];
             m.face([u+.006*cos(A),.0731,v+.006*sin(A)],q(A),q(.5*(A+B)),q(B),b%2?0xf2a433:0xe88c1f,mat)
          }
       }else if(k===2){
          for(let b=0;b<5;b++){
             const A=b*TAU/5;
             m.bulb(u+.021*cos(A),.075,v+.021*sin(A),.024,.018,.016,0xebb3aa,mat,[0,-A,0])
          }
          m.bulb(u,.086,v,.013,.008,.013,0xffdf94,mat)
       }else{
          m.disc(u,.074,v,.041,.028,0x714434,mat,15);m.disc(u,.089,v,.036,.004,0x462c27,mat,15);
          for(let b=0;b<4;b++)m.bulb(u+.023*cos(1.7*b),.095,v+.023*sin(1.7*b),.006,.005,.004,b%2?0xb89557:0x824c35,mat)
       }
    }
 }
 function kettle(node,k,hue){
    const m=model(node,false),width=[.113,.121,.104,.113][k];
    const profile=[
      [[.070,-.089],[.108,-.055],[.113,-.024],[.102,.023],[.068,.061]],
      [[.068,-.085],[.099,-.078],[.121,-.025],[.111,.002],[.072,.057]],
      [[.069,-.089],[.087,-.049],[.104,.011],[.091,.036],[.069,.064]],
      [[.078,-.082],[.114,-.061],[.114,.022],[.092,.049],[.067,.061]]
    ][k];
    lathe(m,0,0,0,[[0,-.097],[.055,-.097],...profile,[.064,.074],[.069,.078],[.069,.084],[.059,.084],[.056,.063],[.082,.009],[.058,-.062],[0,-.064]],hue,fired,36);
    m.hoop(0,.082,0,.0685,.002,brass,metal,'y',36);
    m.hoop(0,-.092,0,.06,.0021,brass,metal,'y',30);
    m.hoop(0,.073,0,.065,.0013,paper,fired,'y',32);
    // The painted band follows the actual profile, including the flare.
    for(let j=0;j<22;j++){
       const a=j*TAU/22,side=(t,w)=>{
          const r=profile[2][0]+(profile[3][0]-profile[2][0])*t+.00095;
          return [r*cos(a+w),lerp(profile[2][1],profile[3][1],t),r*sin(a+w)]
       };
       m.face(side(.15,0),side(.46,.047),side(.88,.068),side(.57,-.022),k===2?0xac795f:paper,fired)
    }
    m.pipe([[width-.021,.031,0],[.168,.079,0],[.192,.029,0],[.159,-.045,0],[width-.024,-.048,0]],.012,hue,fired,9,24);
    for(let j=0;j<7;j++){
       const a=.042-j*.005;
       m.pole([.19-(j*.0003),a,0],[.191-(j*.0003),a-.002,0],.0125,brass,metal,10)
    }
    // Taper the spout along a curved centreline and leave a visible bore.
    const path=new T.CatmullRomCurve3([[-.073,-.022,0],[-.127,.004,0],[-.169,.071,0],[-.201,.087,0],[-.224,.087,0]].map(p=>new V(...p)));
    const tube=new T.TubeGeometry(path,18,1,14,false),p=tube.attributes.position;
    for(let i=0;i<=18;i++){
       const t=i/18,center=path.getPointAt(t),size=.0101+.022*(1.-t)**2+.002*span(.79,1,t);
       for(let j=0;j<=14;j++){
          const n=i*15+j;
          p.setXYZ(n,center.x+(p.getX(n)-center.x)*size,center.y+(p.getY(n)-center.y)*size,center.z+(p.getZ(n)-center.z)*size)
       }
    }
    m.primitive(tube,0,0,0,1,1,1,hue,fired);tube.dispose();
    m.hoop(lip[0],lip[1],0,.0114,.00155,brass,metal,'x',16);
    m.pole([lip[0],lip[1],0],[lip[0]+.003,lip[1],0],.0101,0x332a22,fired,14);
    m.end();
    const hinge=group('压盖铰链',node,0,.084,-.062);
    const cap=model(hinge,false);
    lathe(cap,0,0,.062,[[0,0],[.065,0],[.066,.005],[.055,.014],[.018,.021],[0,.021]],hue,fired,26);
    cap.disc(0,.026,.062,.009,.014,brass,metal,12);
    cap.bulb(0,.036,.062,.021,.011,.021,hue,fired);cap.hoop(0,.036,.062,.021,.001,brass,metal,'y',16);
    cap.pole([.028,.013,.071],[.028,.021,.071],.003,0x463c32,fired,9);cap.end();
    return hinge
 }
 function teaTable(r,parent,k){
    const blend=blends[k],[name,hue,deep,soft]=blend;
    const g=group(r.code+' · '+name+'茶席',parent,5.814,.409,3.633,PI),m=model(g,false);
    rounded(m,.124,.0005,-.005,1.605,.004,.812,.095,soft,fabric);
    rounded(m,0,.0045,0,1.155,.029,.689,.061,k===3?ink:walnut,wood);
    rounded(m,0,.0335,0,1.142,.004,.673,.062,brass,metal);
    rounded(m,0,.0375,0,1.124,.0045,.659,.055,deep,wood);
    // Pairs of fine inlay lines edge the removable tea board.
    for(let i=0;i<2;i++)m.panel(0,.0426,.31-.008*i,1.043,.001,.002,brass,metal);
    for(let k of [-1,1])m.panel(k*.542,.0426,0,.002,.001,.556,brass,metal);
    const pots=[];
    for(let j=0;j<3;j++){
       const x=shelfX[j],z=-.241;
       lathe(m,x,.042,z,[[.033,0],[.055,.001],[.060,.008],[.060,.099],[.056,.105],[.052,.105],[.052,.091],[0,.091]],hue,mat,20);
       m.hoop(x,.144,z,.057,.0015,brass,metal);
       m.disc(x,.134,z,.051,.002,0x443420,mat,16);
       for(let i=0;i<34;i++){
          const a=2.4*i+j,h=.046*sqrt(i/34),u=x+h*cos(a),v=z+h*sin(a);
          const tone=i%5?i%3?0x697344:0x524532:blend[5][j][1].includes('花')?0xe9bc98:0xb58450;
          m.face([u-.007,.137,v],[u-.004,.139,v+.004],[u+.007,.138,v+.003],[u+.004,.137,v-.002],tone,mat)
       }
       m.pole([x-.014,.148,z-.057],[x+.014,.148,z-.057],.005,brass,metal,11);
       m.panel(x,.141,z-.057,.023,.016,.007,brass,metal);
       const hinge=group('茶罐 · '+blend[5][j][0],g,x,.148,z-.057);
       const head=model(hinge,false);
       head.disc(0,.003,.057,.058,.006,brass,metal,20);head.disc(0,.008,.057,.055,.007,hue,mat,20);
       head.disc(0,.015,.057,.014,.009,brass,metal,13);head.end();pots.push(hinge)
    }
    plantTag(g,k,blend);
    const dish=group('茶点 · '+blend[4],g,.735,-.0375,.053),service=model(dish,false);
    bites(service,k,0,0);service.end();shade(g,.735,.005,.053,.313,.294);
    // The pivot, drip plate and insulated heater carry the mass of the
    // pot. There is clearance beneath the handle throughout its swing.
    m.disc(pivotX,.056,rowZ,.171,.026,trim,metal,32);
    m.disc(pivotX,.076,rowZ,.158,.023,deep,mat,32);
    m.disc(pivotX,.092,rowZ,.091,.012,0x423633,metal,26);
    for(let s of [-1,1]){
       const z=rowZ+.137*s;
       m.disc(pivotX,.176,z,.011,.197,brass,metal,12);
       m.pole([pivotX-.066,.074,z],[pivotX,.216,z],.006,brass,metal,7);
       m.pole([pivotX+.069,.074,z],[pivotX,.216,z],.006,brass,metal,7);
       m.pole([pivotX,pivotY,z+.012*s],[pivotX,pivotY,rowZ+.093*s],.014,brass,metal,13);
       m.pole([pivotX,pivotY,z+.019*s],[pivotX,pivotY,z-.008*s],.021,trim,metal,16)
    }
    const pot=group('转轴茶壶',g,pivotX,pivotY,rowZ),top=kettle(pot,k,hue);
    const glow=new T.MeshBasicMaterial({color:0x8b512d}),ring=draw(g,new T.TorusGeometry(.077,.0041,6,30),glow,'炉心',false);
    ring.rotation.x=-PI/2;ring.position.set(pivotX,.1005,rowZ);
    m.disc(discX,.049,rowZ,.229,.014,trim,metal,36);
    const wheel=group('双盏转盘',g,discX,.056,rowZ);
    const bar=model(wheel,false);bar.disc(0,.006,0,.222,.012,deep,wood,36);
    bar.hoop(0,.012,0,.217,.0017,brass,metal,'y',45);
    const cups=[];
    for(const s of [1,-1]){
       const x=s*cupR;
       lathe(bar,x,.012,0,[[0,0],[.072,0],[.092,.011],[.092,.016],[.084,.016],[.053,.008],[0,.008]],soft,fired,26);
       lathe(bar,x,.020,0,[[0,0],[.037,0],[.043,.006],[.044,.018],[.062,.047],[.067,.073],[.064,.075],[.061,.071],[.056,.049],[.041,.023],[.035,.011],[0,.011]],k===3?paper:hue,fired,28);
       bar.hoop(x,.094,0,.065,.0014,brass,metal,'y',28);
       bar.hoop(x,.082,0,.065,.001,soft,fired,'y',28);
       bar.hoop(x,.029,0,.043,.0019,brass,metal,'y',24);
       cups.push(x)
    }
    bar.end();
    shade(g,pivotX,.043,rowZ,.462,.428);shade(g,discX,.043,rowZ,.571,.52);
    m.end();
    return {g,pot,top,pots,cups,wheel,glow,blend}
 }
 const liquidDisc=new T.CircleGeometry(1,32).rotateX(-PI/2);
 const rippleGeo=new T.RingGeometry(.914,1,28).rotateX(-PI/2);
 const halo=canvasTexture(48,48,(c,w,h)=>{
    const g=c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'#fff');g.addColorStop(.42,'#faf7e6a2');g.addColorStop(1,'#fff0');
    c.fillStyle=g;c.fillRect(0,0,w,h)
 },'茶汤 · 热气');
 // The eight rooms never run in parallel. Only the active table owns
 // a stream, steam, liquid surfaces and animated contact rings.
 function brew(r,unit){
    const {g,pot,top,pots,wheel,blend,glow}=unit;
    const hot=phong('茶汤',0xab5c1c,64,0xa79c71,{side:T.FrontSide});
    const sheen=new T.MeshBasicMaterial({color:0xffe9b1,transparent:true,opacity:.27,depthWrite:false});
    const potSurface=draw(pot,liquidDisc,hot,'壶中水色',false);
    potSurface.scale.set(.066,1,.066);potSurface.position.y=.040;
    const infusion=group('舒展的茶芽',pot,0,.041,0),sprigs=model(infusion,false);
    for(let i=0;i<12;i++){
       const a=i*2.399,u=.046*sqrt(i/12)*cos(a),v=.046*sqrt(i/12)*sin(a);
       const p=(s,b)=>[u+.009*s*cos(a)+.003*b*sin(a),.0012*sin(s*1.25)-.00035*Math.abs(b),v+.009*s*sin(a)-.003*b*cos(a)];
       sprigs.face(p(-1,0),p(-.18,1),p(1,0),p(.27,-1),i%3?0x687336:0x544529,mat)
    }
    sprigs.end();
    const bowls=unit.cups.map(x=>{
       const surface=draw(wheel,liquidDisc,hot,'杯中茶汤',false),crest=draw(wheel,rippleGeo,sheen,'落水圈',false);
       surface.position.x=crest.position.x=x;
       return {surface,crest}
    });
    const path=new T.BufferGeometry(),array=new T.BufferAttribute(new Float32Array(21*7*3),3);
    array.setUsage(T.DynamicDrawUsage);path.setAttribute('position',array);
    const ix=[];
    for(let j=0;j<20;j++)for(let k=0;k<7;k++){
       const a=7*j+k,b=7*j+(k+1)%7;ix.push(a,a+7,b,b,a+7,b+7)
    }
    path.setIndex(ix);
    const jetMat=new T.MeshPhongMaterial({color:0xd79735,side:T.DoubleSide,specular:0xffefd4,shininess:75,transparent:true,opacity:.86,depthWrite:false});
    const jet=draw(g,path,jetMat,'壶口 · 茶线',false);jet.frustumCulled=false;jet.renderOrder=2;
    const vapour=new T.BufferGeometry(),puffs=new T.BufferAttribute(new Float32Array(3*36*3),3);
    puffs.setUsage(T.DynamicDrawUsage);vapour.setAttribute('position',puffs);
    const mistMat=new T.PointsMaterial({map:halo,size:.083,opacity:.118,transparent:true,depthWrite:false,vertexColors:true});
    const colors=new T.BufferAttribute(new Float32Array(3*36*4),4);colors.setUsage(T.DynamicDrawUsage);
    vapour.setAttribute('color',colors);
    const mist=new T.Points(vapour,mistMat);mist.name='热雾';mist.frustumCulled=false;mist.renderOrder=3;g.add(mist);
    const initial=new T.Color(0xd5cb9e),color=new T.Color(),ember=new T.Color(0xffb350),quiet=new T.Color(0x8b512d);
    let choice=0,strength=1,focus=false,stage='select',phase=0,poured=0,heat=0,turn=0,charging=0,last='',advance=true;
    const s={title:r.code+' · '+blend[0]+'茶席'};
    const tea=()=>blend[5][choice],duration=()=>[1.89,2.63,3.31][strength];
    const note=()=>['清淡','适中','浓香'][strength];
    const busy=()=>stage==='steep'||stage==='pour'||stage==='clear';
    const action=()=>({select:'开始冲泡',steep:'浸泡中',ready:poured?'斟第二盏':'斟第一盏',pour:'斟茶中',share:'双盏留影',clear:'清席中'})[stage];
    function report(force=false){
       const heading=tea()[0]+' · '+note();
       const hint=stage==='select'?'选一罐茶，配'+blend[4]:stage==='steep'?'打开注水盖，让叶片舒展':stage==='pour'?(poured?'转过第二只杯子':'杯沿先接住一缕热气'):stage==='clear'?'茶盏归位':
          stage==='share'?tea()[1]+'。这一盏，留给同伴。':poured?'再斟一盏，和同伴一起喝。':tea()[1]+'，可以斟茶了。';
       const id=heading+hint+action()+focus;
       if(force||id!==last){
          Trips.status(heading,hint);last=id;
          for(const key of ['KeyQ','KeyR','Space'])available(s,key,!busy())
       }
    }
    function stream(start,end,tip,target,level,t){
       jet.visible=end>start;
       if(!jet.visible)return;
       const x0=tip.x,y0=tip.y,dx=target-x0,dy=y0-level;
       for(let j=0;j<=20;j++){
          const u=lerp(start,end,j/20),x=x0+dx*u,y=y0-dy*(.26*u+.74*u*u);
          const slope=-dy*(.26+1.48*u),inv=1/max(.000001,hypot(dx,slope));
          const w=(.0072-.0028*u)*(.942+.065*sin(t*27.-15.*u));
          for(let k=0;k<7;k++){
             const a=k*TAU/7,wc=w*cos(a);array.setXYZ(7*j+k,x-wc*slope*inv,y+wc*dx*inv,rowZ+w*sin(a))
          }
       }
       array.needsUpdate=true;path.computeVertexNormals()
    }
    const mouth=new V();
    function update(dt=0){
       const t=s.t,d=t-phase;
       if(stage==='steep'&&d>=duration())stage='ready';
       if(stage==='pour'&&d>=3.26){
          poured++;stage=poured<2?'ready':'share'
       }
       if(stage==='clear'&&d>=.912){
          stage='select';poured=0;phase=s.t;if(advance)choice=(choice+1)%3
       }
       const pouring=stage==='pour',steep=stage==='steep',clear=stage==='clear';
       const u=steep?unit01(d/duration()):stage==='select'?0:clear?1-span(.08,.579,d):1;
       const amount=pouring?span(1.238,2.436,d):0;
       const turnTarget=poured>=2||poured===1&&pouring?1:0;
       turn=turnTarget*(clear?1-span(.38,.896,d):pouring?span(0,.689,d):1);
       wheel.rotation.y=turn*PI;
       const tilt=pouring?.752*span(.687,1.089,d)*(1-span(2.527,3.177,d)):0;
       pot.rotation.z=tilt;
       top.rotation.x=steep?-1.648*span(0,.21,u)*(1-span(.693,.96,u)):0;
       for(let i=0;i<3;i++){
          const target=i===choice&&stage==='select'?-1.294:0;
          pots[i].rotation.x=lerp(pots[i].rotation.x,target,1-exp(-11*dt))
       }
       heat=span(.008,.422,u);
       glow.color.copy(quiet).lerp(ember,heat);
       color.set(tea()[2]).multiplyScalar([1.34,.98,.711][strength]);
       hot.color.copy(initial).lerp(color,span(.03,.85,u));jetMat.color.copy(hot.color).multiplyScalar(1.46);
       infusion.visible=potSurface.visible=steep;
       infusion.rotation.y=.843*sin(1.21*t);infusion.scale.setScalar(.29+.71*heat);
       for(let i=0;i<2;i++){
          const {surface,crest}=bowls[i],fill=(i<poured?1:i===poured?amount:0)*(clear?1-span(.014,.517,d):1);
          const water=.0325+fill*.044;
          surface.visible=fill>.002;
          const radius=.035+.022*fill**.631;
          surface.scale.set(radius,1,radius);surface.position.y=water;
          const wave=((t*2.7)%1);
          crest.visible=pouring&&i===poured&&fill>.003&&d<2.71;
          crest.position.y=water+.0009;crest.scale.setScalar((.12+.74*wave)*radius);
          sheen.opacity=.41*(1-wave)
       }
       jet.visible=false;
       if(pouring){
          mouth.set(pivotX+lip[0]*cos(tilt)-lip[1]*sin(tilt),pivotY+lip[0]*sin(tilt)+lip[1]*cos(tilt),rowZ);
          stream(unit01((d-2.326)/.111),unit01((d-1.129)/.109),mouth,discX+cupR,
             .055+bowls[poured].surface.position.y,t)
       }
       let count=0;
       for(let k=-1;k<2;k++){
          if(k<0&&heat<.01||k>=0&&!bowls[k].surface.visible)continue;
          const target=k<0?.086:unit.cups[k],x=k<0?pivotX-target*sin(tilt)*.85:discX+target*cos(turn*PI);
          const y=k<0?pivotY+.098*cos(tilt):.061+bowls[k].surface.position.y;
          const z=k<0?rowZ:rowZ-target*sin(turn*PI);
          for(let j=0;j<36;j++){
             const seed=j*.618034+k*.11+2,f=(seed+t*(.437+.031*(j%4)))%1;
             const radial=(.006+.017*f)*(k<0?1:.826),a=4.258*j+4.7*f+t;
             const strength=sin(PI*f)**.67;
             const alpha=heat*(k<0?.91:.69)*strength;
             puffs.setXYZ(count,x+radial*cos(a)+f*.039*sin(t+6*f+k),y+.014+f*(k<0?.221:.166),z+radial*sin(a));
             colors.setXYZW(count,1,.967,.879,alpha);count++
          }
       }
       mist.visible=count>0;vapour.setDrawRange(0,count);
       if(count){puffs.needsUpdate=true;colors.needsUpdate=true}
       s.pan=max(-.624,min(.624,s.pan));s.tilt=max(-.326,min(.343,s.tilt));
       report()
    }
    function unit01(x){return min(1,max(0,x))}
    function launch(kind){stage=kind;phase=s.t;update()}
    function next(){
       if(stage==='select'){choice=(choice+1)%3;launch('select')}
       else if(!busy()){advance=true;launch('clear')}
    }
    s.buttons=[
       ['KeyQ',()=>stage==='select'?'换茶':'换一席',next],
       ['KeyR',()=>stage==='select'?'浓淡':'重沏',()=>{if(stage==='select'){strength=(strength+1)%3;report()}else if(!busy()){advance=false;launch('clear')}}],
       ['Space',action,()=>{if(stage==='select')launch('steep');else if(stage==='ready')launch('pour');else if(stage==='share')Trips.snapshot(r.code+' · '+tea()[0]+'两盏')},'main'],
       ['KeyC',()=>focus?'全席':'近看',()=>{focus=!focus;report(true)}],
       ['KeyE','离席',()=>Trips.leave(true)]
    ];
    const aim=new V(),eye=new V();
    s.enter=()=>{update();report(true)};
    s.tick=(dt)=>{charging=lerp(charging,+focus,1-exp(-7*dt));update(dt)};
    s.lens=()=>{
       const f=charging,az=s.pan-.146*(1-f),pitch=.649-.205*f+s.tilt;
       // Portrait phones need physical distance, not a clipped 90° lens.
       const d=(1.202-.501*f)*max(1,.906/max(.348,cam.aspect));
       aim.set(.116-.191*f,.169+.045*f,-.009+.079*f);
       eye.set(aim.x+d*sin(az)*cos(pitch),aim.y+d*sin(pitch),aim.z+d*cos(az)*cos(pitch));
       g.localToWorld(eye);g.localToWorld(aim);
       frame(s,eye,aim,field(1.046-.5*f,d,(cam.aspect<.9?1.934:1.738)-(cam.aspect<.9?1.16:1.047)*f))
    };
    s.free=()=>{
       wheel.rotation.y=pot.rotation.z=top.rotation.x=0;
       for(const lid of pots)lid.rotation.x=0;
       glow.color.copy(quiet);
       for(const b of bowls){b.surface.removeFromParent();b.crest.removeFromParent()}
       infusion.traverse(o=>o.geometry?.dispose());infusion.removeFromParent();
       potSurface.removeFromParent();jet.removeFromParent();mist.removeFromParent();
       for(const a of [hot,sheen,path,vapour,jetMat,mistMat])a.dispose()
    };
    return begin(r,s)
 }

 // Twelve original field plates. The same palette is used for the
 // binding, the illustrated title page, the spine and its marginalia.
 const goldInk='#eed49e',warmInk='#f7edd7',coal='#233c3d',sealInk='#af432e';
 function plate(c,x,y,w,h,k,j){
    c.save();c.translate(x,y);c.scale(w/400,h/400);
    const [, , ,deep,soft]=volumes[k];
    c.beginPath();c.rect(0,0,400,400);c.clip();
    const g=c.createLinearGradient(0,0,338,400);
    g.addColorStop(0,deep);g.addColorStop(.67,deep);g.addColorStop(1,soft);
    c.fillStyle=g;c.fillRect(0,0,400,400);
    c.lineCap='round';c.lineJoin='round';
    for(let i=0;i<88;i++)circle(c,400*hash(i,5),400*hash(i,83),.7+hash(i,51),.8,warmInk+'55');
    function path(d,fill,tone,size=1.3){
       c.beginPath();c.moveTo(d[0],d[1]);
       for(let i=2;i<d.length;i+=6)c.bezierCurveTo(...d.slice(i,i+6));
       if(fill){c.fillStyle=fill;c.fill()}
       if(tone){c.strokeStyle=tone;c.lineWidth=size;c.stroke()}
    }
    function plant(x,y,a,z,col){
       c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);
       path([0,0,9,-61,35,-64,78,-92,56,-22,20,-11,0,0],col);
       line(c,warmInk+'99',1,0,0,68,-80);c.restore()
    }
    if(k===0){
       if(j===0){
          circle(c,257,113,80,80,'#e5be77');
          path([-23,365,119,278,267,346,415,230],null,'#c5915c',12);
          for(let i=0;i<4;i++)plant(35+i*87,331-13*i,i%2?-.3:1.55,.78,soft);
          line(c,goldInk,3,163,234,151,305,169,310);line(c,goldInk,3,188,236,197,298,216,301);
          path([200,149,113,167,102,233,37,286,138,245,177,292,226,225,276,157,249,91,200,149],'#dfdf93');
          circle(c,228,135,46,44,'#293b3d');
          path([190,136,229,152,247,142,269,133,262,207,236,218,190,136],'#3898bb');
          path([180,156,130,154,99,217,42,263,110,243,199,241,197,201,210,174,186,163,180,156],'#729e84');
          for(let i=0;i<7;i++)path([175,170+i*6,145,163+i*6,112,212+i*4,66,245+i*.4],null,goldInk+'96');
          circle(c,241,126,7,7,warmInk);circle(c,242,125,4.7,4.7,coal);
          path([264,127,318,129,357,156,372,201,340,158,316,145,261,139],coal)
       }else if(j===1){
          path([92,328,109,209,52,128,300,36,321,170,289,280,92,328],soft);
          path([92,328,195,203,213,122,300,36,330,161,268,271,92,328],'#659298');
          for(let i=0;i<32;i++){
             const t=i/32,u=93+201*t,v=325-287*t,w=73*sin(t*PI);
             line(c,warmInk+'b5',1.4,u,v,u-w*.63,v-w*1.2);
             line(c,goldInk+'a1',1.4,u,v,u+w*1.1,v-w*.13)
          }
          path([68,364,181,197,252,93,300,36],null,warmInk,4)
       }else{
          for(const s of [-1,1]){
             c.save();c.translate(200,192);c.scale(s,1);
             path([0,0,27,-81,117,-156,154,-115,189,-78,98,9,51,27,89,42,143,110,80,128,31,141,14,44,0,0],goldInk,coal,7);
             circle(c,75,75,24,27,deep);circle(c,75,75,14,17,'#79ada8');circle(c,77,76,6,8,coal);
             for(let i=0;i<5;i++)line(c,deep,2.3,5,16,79+i*17,-10-i*20);
             c.restore()
          }
          circle(c,200,205,8,69,coal);line(c,coal,3,174,106,201,160,222,103)
       }
    }else if(k===1){
       if(j===0){
          for(let i=0;i<10;i++){
             const x=35*i-12,h=72+104*hash(i,3);
             path([x,0,x+5,80,x+39,h*.61,x+41,h,x+48,h*.49,x+84,72,x+80,0],i%3?soft:'#577a85')
          }
          path([107,0,178,43,165,132,200,201,232,139,197,63,290,0],goldInk);
          circle(c,200,237,5,9,warmInk);
          for(let i=0;i<7;i++){c.beginPath();c.ellipse(200,310,18+i*24,3+i*7,0,0,TAU);c.strokeStyle=warmInk;c.stroke()}
       }else if(j===1){
          for(let i=0;i<9;i++){
             const y=21+i*49,dx=133*cos(i);
             path([-47,y+54,31+dx,y-108,280+dx,y+105,439,y-24,454,y-15,446,393,429,441,-18,414,0,409,-47,430],['#476e80','#628f97','#749596'][i%3],goldInk,3);
             path([-47,y+61,31+dx,y-101,280+dx,y+112,439,y-17],null,warmInk+'a8',1.5)
          }
       }else{
          circle(c,202,183,118,140,'#e8c38b');
          path([-7,282,160,271,46,61,230,74,351,89,247,226,413,260,431,194,409,0,410,-15,-11,-5,-7,0,-7,-10],deep);
          path([0,262,115,209,145,269,202,200,288,123,278,249,400,218,404,222,410,246,401,267],soft);
          c.fillStyle='#296072';c.fillRect(0,264,400,163);
          for(let i=0;i<86;i++){
             const a=85+197*hash(i,7),b=264+157*hash(i,37);
             line(c,i%4?goldInk:'#7dbfc9',1.4,a,b,a+12+37*hash(i,38),b)
          }
       }
    }else if(k===2){
       if(j===0){
          for(let i=0;i<21;i++){
             const x=83+12*i;
             path([x,164,x+13,257,x-88*sin(i),245,x-11,336+41*cos(4*i)],null,i%3?'#aadae1':'#f0d8b8',i%4?1.1:3.4)
          }
          path([60,172,80,7,311,-13,340,172,263,200,166,201,60,172],'#98ccd7eb',warmInk,2.7);
          for(let s=-3;s<=3;s++)path([202,43,202+s*34,73,200+s*24,85,200+s*42,177],null,warmInk+'9f',2);
          for(let i=0;i<8;i++)circle(c,100+i*30,175+9*sin(PI*i/7),13,6,'#487991')
       }else if(j===1){
          for(let i=0;i<23;i++)path([-40,i*18,-10,46+i*18,99,i*12,471,50+i*17],null,soft+'6e');
          path([197,101,144,158,110,54,19,167,142,171,136,267,199,270,249,253,267,159,377,141,296,81,266,127,197,101],soft,warmInk,2.2);
          path([197,101,165,188,174,188,199,266,229,203,234,142,197,101],'#729ba4');
          path([199,251,184,312,266,376,277,402],null,goldInk,4);
          for(let i=0;i<28;i++)circle(c,199+134*sin(i*3.1),142+54*hash(i,13),2.1,2.3,warmInk)
       }else{
          for(let j=0;j<8;j++){
             let x=25+57*j,h=64+112*hash(j,5);
             const col=j%2?'#e18f68':'#c77455';
             line(c,col,14,x,410,x-6,400-h);
             for(let b=1;b<4;b++)line(c,col,8,x-4,404-h*b*.21,x+37*cos(PI*b),395-h*b*.23,x+34*cos(PI*b),378-h*b*.239)
          }
          path([94,140,151,84,212,101,268,145,323,99,295,108,311,103,282,156,308,161,310,196,292,190,278,181,265,160,189,219,144,182,94,140],'#e49739');
          for(let x of [143,203,265])line(c,warmInk,x>250?9:16,x,115+(x>250?19:0),x-7,151,x+1,177-(x>250?11:0));
          circle(c,124,140,6,6,coal)
       }
    }else{
       if(j===1){
          for(let i=0;i<3;i++){
             c.save();c.translate(34+i*119,84+(i===1?-22:7));c.rotate((i-1)*.073);
             c.fillStyle='#deba88';c.fillRect(0,0,98,235);
             c.fillStyle=['#92a394','#4b796e','#2c574f'][i];c.fillRect(6,6,86,182);
             for(let j=0;j<7;j++)line(c,goldInk+'7b',1.6,13+j*11,16,13+j*11,167+17*sin(j*2.87));
             label(c,49,211,'0'+(i+1),24,deep,'Georgia');c.restore()
          }
       }else{
          circle(c,200,319,163,40,soft);circle(c,200,311,146,28,'#ad7453');
          path([88,120,83,251,155,248,149,306,156,325,244,325,251,306,245,248,317,251,312,120],j===0?'#d9966c':'#e4d6aa');
          circle(c,200,120,112,34,j===0?'#ecba85':warmInk);circle(c,200,120,101,27,j===0?'#ab6345':'#78978c');
          if(j===0)for(let i=0;i<9;i++)path([102+i*4,177+12*i,161,215+11*i,251,213+11*i,296-i*4,177+12*i],null,goldInk+'b0',1.3);
          else{
             line(c,'#ad7526',5,194,154,221,198,209,216,242,232,244,270,226,317);
             line(c,'#ad7526',3,219,197,259,188,281,205,300,199)
          }
       }
    }
    c.restore()
 }
 function coverTexture(k){
    const [name,en,,color]=volumes[k];
    return canvasTexture(320,410,(c,w,h)=>{
       c.fillStyle=color;c.fillRect(0,0,w,h);
       for(let j=0;j<320;j+=3)line(c,'#fffbee0b',1,j,0,j,h);
       for(let gap of [12,19,27]){
          c.lineWidth=gap===19?2:1;c.strokeStyle=goldInk;c.strokeRect(gap,gap,w-gap*2,h-gap*2)
       }
       label(c,160,54,'湾 心 藏 本   /   0'+(k+1),14,goldInk);
       plate(c,69,79,182,177,k,0);
       c.strokeStyle=goldInk;c.strokeRect(69,79,182,177);
       label(c,160,304,name,33,warmInk,'Songti SC',600,'center',240);
       label(c,160,346,en,15,goldInk,'Georgia')
    },'藏书 · '+name)
 }
 const W=480,H=608;
 function paintPage(c,k,index,right,stamped){
    const [name,en,,deep,soft,mark,all]=volumes[k],row=all[index];
    c.fillStyle='#f6eed9';c.fillRect(0,0,W,H);
    for(let i=0;i<740;i++){
       c.fillStyle=i%3?'#9f794611':'#fffdf277';
       c.fillRect(hash(i,17)*W,hash(i,18)*H,hash(i,5)*3,1)
    }
    label(c,right?420:58,45,right?name:en,17,deep,right?'Songti SC':'Georgia',500,right?'right':'left');
    line(c,'#b7935d',1.3,53,69,426,69);
    const pad=(2*index+(right?2:1)).toString().padStart(2,'0');
    if(right){
       label(c,61,130,row[0],37,deep,'Songti SC',600,'left',376);
       label(c,62,192,'双莓岛   ·   '+row[1],22,'#9e6134','Songti SC',600,'left',356);
       for(let j=0;j<4;j++){
          line(c,'#80553329',1,60,278+j*51,425,278+j*51);
          label(c,62,259+j*51,row[j+2],25,coal,'Songti SC',500,'left',360)
       }
       const x=363,y=499;
       c.save();c.translate(x,y);c.rotate(-.117);
       c.lineWidth=2;c.strokeStyle=stamped?sealInk:'#af896778';c.setLineDash(stamped?[]:[4,5]);c.strokeRect(-39,-39,78,78);
       if(stamped){c.fillStyle=sealInk;c.fillRect(-35,-35,70,70);label(c,0,2,mark,52,'#f9e7cb')}
       else label(c,0,2,'留印',19,'#967963');
       c.restore()
    }else{
       plate(c,53,94,367,375,k,index);
       label(c,57,504,'图版   0'+(index+1)+'     '+row[0],23,deep,'Songti SC',500,'left',360)
    }
    label(c,240,565,'—   '+pad+'   —',18,deep,'Georgia');
    const shadow=c.createLinearGradient(right?0:W,0,right?64:W-64,0);
    shadow.addColorStop(0,'#57391457');shadow.addColorStop(.45,'#60462121');shadow.addColorStop(1,'#60462100');
    c.fillStyle=shadow;c.fillRect(0,0,W,H)
 }

 // The original shelves and their timber bodies belong to studio(1).
 // Only veneers go on the existing spines. The two open niches accept
 // bookends on the lower board and one removable volume on the upper.
 let spineMaterial;
 function bookcase(parent,k){
    if(!spineMaterial){
       const titles=['海边厨房','风过浅滩','拾贝图册','山野笔谈','檐下听雨','台灯与木器','群岛色谱','盐与陶','雨林书','草木纹章','潮音','弦与木','河谷散记','海鸟飞过','蓝色矿物','花事'];
       const atlas=canvasTexture(1024,320,(c,w,h)=>{
          for(let i=0;i<16;i++){
             const u=i*64;
             c.fillStyle=['#5b382c','#1c3c44','#3d5a4d','#b69268','#a46150','#78644b','#646167','#403c39'][i%8];
             c.fillRect(u,0,64,h);
             for(let b of [9,14,278,298])line(c,goldInk,1,u+6,b,u+58,b);
             const f=titles[i];
             [...f].forEach((a,j)=>label(c,u+32,47+j*31,a,25,goldInk));
             label(c,u+32,246,String(i+1).padStart(2,'0'),17,warmInk,'Georgia')
          }
       },'湾心 · 阅览室书脊');
       spineMaterial=printed(atlas)
    }
    const xyz=[],uv=[],idx=[];
    for(let j=0;j<6;j++)for(let i=0;i<23;i++){
       if((j===2||j===3)&&Math.abs(i-11)<4)continue;
       const x=6.068+i*.169,y=.256+.511*j,h=.234+.163*hash(i,j),s=(i+j*7+k*3)%16;
       for(let u=0;u<=4;u++){
          const v=u*.25,a=x+(v-.5)*.139,z=.2085+.0046*sin(v*PI),n=xyz.length/3;
          xyz.push(a,y,z,a,y+h,z);uv.push((s+.03+.94*v)/16,.01,(s+.03+.94*v)/16,.99);
          if(u)idx.push(n-2,n,n+1,n-2,n+1,n-1)
       }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    draw(parent,g,spineMaterial,'藏书墙 · 烫金书脊',false);
    const m=model(parent,false);
    for(let side of [-1,1]){
       const x=7.927+side*.433;
       m.panel(x,1.288,.078,.245,.022,.275,brass,metal,.007);
       m.panel(x+side*.112,1.425,.075,.016,.272,.271,trim,metal,.006);
       for(let i=0;i<3;i++){
          const w=.063,h=.265+.093*hash(k+side,i+1);
          m.panel(x+side*(.064-i*.069),1.299+h*.5,.072,w,h,.242,[ink,volumes[k][2],0xceb692][i],fabric,.006);
          m.panel(x+side*(.064-i*.069),1.351,.194,w-.009,.011,.005,brass,metal)
       }
       if(side<0){
          // The narrow research volumes keep their fore-edges against
          // the inner backing and are braced by a single folded bookend.
          for(let j=0;j<5;j++){
             const u=7.392+j*.063,h=.257+.113*hash(j,k+7);
             const hue=[ink,volumes[k][2],walnut,0x7b8a75,0xa28362][j];
             m.panel(u,1.788+h*.5,.059,.061,h,.284,hue,fabric);
             for(const b of [.037,h-.029,h-.04])m.panel(u,1.788+b,.2015,.054,.004,.003,brass,metal)
          }
          m.panel(7.681,1.914,.094,.009,.252,.211,brass,metal)
       }else{
          const q=8.319;
          m.panel(q,1.804,.056,.253,.032,.25,walnut,wood,.003);
          m.panel(q,1.821,.056,.247,.004,.241,brass,metal);
          if(k===0){
             m.pole([q-.055,1.822,.064],[q+.082,2.114,.064],.004,brass,metal,8);
             for(let j=0;j<15;j++)for(let h of [-1,1]){
                const t=j/15,w=.061*sin((.067+t*.919)*PI)**.62;
                const a=(f,l)=>[q-.055+.135*f+h*l,1.856+.256*f+l*.61,.064+.021*l];
                m.face(a(t,0),a(t+.072,w),a(t+.123,w*.979),a(t+.054,0),j%3?volumes[k][2]:brass,metal)
             }
          }else if(k===1){
             for(let j=0;j<3;j++){
                const u=q+.055*(j-1),h=[.102,.188,.132][j];
                m.pole([u,1.82,.062],[u,1.82+h,.062],.031,[0x79958d,0x70879a,0xbb9b68][j],mat,6);
                for(let a=0;a<6;a++){
                   const f=a*PI/3,p=t=>[u+.031*cos(t),1.82+h,.062+.031*sin(t)];
                   m.face(p(f),p(f+PI/3),[u,1.898+h,.059],p(f),a%2?paper:0xadbfbe,metal)
                }
             }
          }else if(k===2){
             m.pole([q,1.822,.059],[q,1.932,.059],.006,brass,metal,9);
             m.hoop(q,1.956,.059,.105,.006,brass,metal,'z',28);
             for(let j=0;j<4;j++)m.bulb(q+.013*(j-2),1.951+.027*(j-2),.062,.058-.006*j,.034,.039,[0x296582,0x4b8b94,0x7ab6b7,0xb0d4bf][j],mat,[0,0,.43])
          }else{
             lathe(m,q,1.823,.052,[[.037,0],[.073,.044],[.083,.108],[.042,.158],[.036,.204],[.045,.217],[.034,.22],[.029,.198]],volumes[k][2],mat,23);
             m.pipe([[q+.062,1.876,.052],[q+.117,1.939,.052],[q+.044,1.976,.052]],.009,brass,metal,7)
          }
       }
    }
    // Small hand-thrown vessel below the edition. Its lip clears the
    // next board, unlike the tall flower arrangement it replaces.
    lathe(m,7.927,1.277,.057,[[.059,0],[.071,.014],[.129,.128],[.117,.176],[.061,.244],[.057,.333],[.063,.345],[.052,.346],[.047,.265]],volumes[k][2],mat,23);
    m.hoop(7.927,1.617,.057,.062,.0024,brass,metal,'y',26);
    for(let i=0;i<4;i++)m.hoop(7.927,1.405+.012*i,.057,.129-.003*i,.0014,paper,mat,'y',25);
    m.panel(7.927,1.799,.068,.379,.022,.201,walnut,wood,.007);
    m.panel(7.927,1.803,.174,.388,.021,.008,brass,metal);
    m.panel(7.927,1.962,.077,.192,.303,.037,trim,metal,.004);
    m.end()
 }
 const wallBook=[7.786,1.99,.119],deskBook=[5.69,.419,3.17],stampHome=[6.188,.439,3.229];
 function studyTable(r,parent,k){
    const g=group(r.code+' · 私人阅览',parent);
    const theme=volumes[k],m=model(g,false);
    bookcase(g,k);
    rounded(m,5.69,.4095,3.17,1.412,.004,.732,.068,theme[2],fabric);
    rounded(m,5.69,.4135,3.17,.759,.005,.497,.036,0xbda67b,wood);
    for(const a of [-1,1])m.panel(5.69,.419,3.17+a*.221,.718,.001,.004,ink,mat);
    // The brass stamp rests on its own felt pad, clear of the open book.
    for(const q of [-1,1])m.disc(6.188,.422,3.17+.059*q,.058,.017,brass,metal,20);
    m.disc(6.188,.435,3.111,.05,.008,0xa03825,mat,22);
    m.disc(6.188,.435,3.229,.05,.008,0x553d37,mat,22);
    const stamp=group('藏书章',g,...stampHome),seal=model(stamp,false);
    seal.panel(0,.0145,0,.047,.023,.047,brass,metal,.003);
    seal.panel(0,.0015,0,.044,.003,.044,0x813527,mat);
    lathe(seal,0,.026,0,[[.024,0],[.021,.007],[.009,.015],[.014,.033],[.019,.051],[.016,.065],[0,.07]],theme[2],mat,16);
    seal.hoop(0,.039,0,.013,.0018,brass,metal,'y',16);seal.end();
    // A fountain pen is cradled on a grooved block. Its tip and clip
    // face away from the page turn.
    rounded(m,5.163,.414,3.143,.134,.014,.339,.03,walnut,wood);
    for(let z of [3.065,3.21])m.panel(5.16,.433,z,.066,.01,.02,brass,metal,.003);
    m.pole([5.157,.447,3.041],[5.157,.447,3.236],.009,ink,mat,13);
    m.pole([5.157,.447,3.222],[5.157,.447,3.284],.01,brass,metal,13);
    m.panel(5.169,.453,3.239,.006,.006,.053,brass,metal);
    m.end();
    const book=group('手订册 · '+theme[0],g,...wallBook);
    book.rotation.x=PI/2;
    const hinge=group('穿线书脊',book,0,.024,0),left=group('封面及左页',hinge,0,-.024,0);
    hinge.rotation.z=-PI;
    for(let hand of [-1,1]){
       const host=hand>0?book:left,b=model(host,false),x=hand*.141;
       b.panel(x,.0035,0,.282,.007,.359,theme[2],fabric,.0024);
       for(let j=0;j<3;j++)b.panel(x,.009+.004*j,0,.266,.004,.343,j===1?0xd4c2a2:paper,mat);
       b.panel(x,.018,0,.266,.003,.343,paper,mat);
       b.panel(.005*hand,.012,0,.009,.019,.356,theme[2],fabric);
       for(let i=0;i<4;i++)b.disc(.012*hand,.019,.036*(2*i-3),.0028,.003,brass,metal,8);
       b.end()
    }
    const jacket=print(left,printed(coverTexture(k)),-.141,-.0005,0,.274,.351,PI/2);
    jacket.rotation.z=PI;
    const bind=model(book,false);
    bind.pole([0,.024,-.179],[0,.024,.179],.006,theme[2],fabric,14);
    for(let i=0;i<5;i++){
       const z=.066*(i-2);
       bind.pole([0,.024,z-.003],[0,.024,z+.003],.0068,brass,metal,11)
    }
    bind.end();
    shade(g,5.69,.419,3.17,.834,.582);
    return {g,book,hinge,left,stamp,k}
 }
 // A ruled sheet bends along a variable tangent angle. Material width
 // is conserved across every strip rather than scaling a flat rectangle.
 function pageForm(hand,flip=false){
    const strips=flip?30:14,rows=flip?7:4,p=new T.BufferAttribute(new Float32Array((strips+1)*(rows+1)*3),3);
    if(flip)p.setUsage(T.DynamicDrawUsage);
    const uv=[],back=[],ix=[],a=new T.BufferGeometry();
    for(let j=0;j<=rows;j++)for(let i=0;i<=strips;i++){
       const s=i/strips,v=j/rows,n=j*(strips+1)+i,u=hand<0?1-s:s;
       uv.push(u,1-v);back.push(1-u,1-v);
       if(i&&j){
          const A=n-strips-2,B=n-strips-1,C=n-1;
          if(hand===1)ix.push(A,C,n,A,n,B);else ix.push(A,n,C,A,B,n)
       }
    }
    a.setAttribute('position',p);a.setAttribute('uv',new T.Float32BufferAttribute(uv,2));a.setIndex(ix);
    function curl(progress){
       const angle=PI*progress,arc=sin(angle);
       for(let j=0;j<=rows;j++){
          const v=j/rows,f=v-.5;
          let x=.009*cos(angle),y=.0207+.011*arc;
          for(let i=0;i<=strips;i++){
             const s=i/strips;
             if(i){
                const u=(i-.5)/strips;
                const tilt=angle+arc*(.693*(1-2*u)+.384*f*u);
                x+=.264*cos(tilt)/strips;y+=.264*sin(tilt)/strips
             }
             const rise=.0028*sin(PI*s)+.00044*f*f;
             p.setXYZ(j*(strips+1)+i,hand*x,y+rise+(flip?.0012:0),.339*f)
          }
       }
       p.needsUpdate=true;a.computeVertexNormals();a.computeBoundingSphere()
    }
    curl(0);
    const b=flip?new T.BufferGeometry():null;
    if(b){
       b.setAttribute('position',p);b.setAttribute('normal',a.attributes.normal);b.setAttribute('uv',new T.Float32BufferAttribute(back,2));b.setIndex(a.index);
       b.boundingSphere=a.boundingSphere
    }
    return {a,b,curl}
 }
 function reading(r,desk){
    const {g,book,left,hinge,stamp,k}=desk,[name,,,,,,pages]=volumes[k];
    const bind=[pageForm(-1),pageForm(1),pageForm(1,true)],inks=[];
    // Double-buffer two spreads, at most four active print textures.
    function sheet(){
       const texture=canvasTexture(W,H,()=>{},name+' · 内页');
       const front=printed(texture,T.FrontSide),back=printed(texture,T.BackSide);
       const slot={texture,front,back,key:''};inks.push(slot);return slot
    }
    const bank=[[sheet(),sheet()],[sheet(),sheet()]];
    const prints=[draw(left,bind[0].a,bank[0][0].front,'本册左页',false),
       draw(book,bind[1].a,bank[0][1].front,'本册右页',false)];
    const flipping=[draw(book,bind[2].a,bank[0][1].front,'翻页 · 正',false),
       draw(book,bind[2].b,bank[0][1].back,'翻页 · 背',false)];
    const stamps=new Set();
    const story={title:r.code+' · '+name};
    let mode='shelf',page=0,next=0,current=0,start=0,travel=0,lift=0,view=cam.aspect<.8?1:0,readingView=view;
    let shelfZoom=0,wantShelf=false;
    function set(slot,n,hand){
       const inked=hand===1&&stamps.has(n),key=n+'/'+hand+'/'+inked;
       if(key!==slot.key){
          paintPage(slot.texture.image.getContext('2d'),k,n,hand===1,inked);
          slot.texture.needsUpdate=true;slot.key=key
       }
    }
    function show(){
       for(let i=0;i<2;i++){
          const a=bank[current][i];set(a,page,i);prints[i].material=a.front
       }
       flipping.forEach(o=>o.visible=false)
    }
    function report(){
       let heading=pages[page][0]+'   '+(page+1)+' / 3';
       let hint=stamps.size===3?'本册三印齐全，可留影收藏。':pages[page][1]+'  ·  已留印 '+stamps.size+' / 3';
       if(mode==='shelf'){heading='书架上的私人印本';hint='取下手记，带到窗边的矮桌。'}
       if(mode==='take')hint='将书放上桌，沿书脊摊开。';
       if(mode==='return')hint='阖上封面，放回原格。';
       if(mode==='mark')hint='蘸一层印泥，轻轻按在纸上。';
       if(mode==='flip')hint=next>page?'沿装订线翻到下一幅图版。':'翻回前一幅图版。';
       Trips.status(heading,hint);
       available(story,'KeyA',mode==='read'&&page>0,mode==='shelf');
       available(story,'KeyD',mode==='read'&&page<2,mode==='shelf');
       for(const key of ['Space','KeyC'])available(story,key,mode==='read'||mode==='shelf')
    }
    function stage(id){
       mode=id;start=story.t;story.pan=story.tilt=0;report()
    }
    function position(u){
       // Pull clear of the 0.308 m front edge before descending. The
       // spine stays centred between the two painted metal supports.
       const out=span(.071,.281,u),along=span(.254,.973,u),down=span(.327,.974,u);
       book.position.set(lerp(wallBook[0],deskBook[0],along),
          lerp(wallBook[1]+.044*span(0,.079,u),deskBook[1],down),
          lerp(wallBook[2],deskBook[2]-.49,along)+.49*out);
       book.rotation.x=(1-span(.282,.944,u))*PI/2
    }
    function fold(dir){
       if(mode!=='read')return;
       next=page+dir;
       if(next<0||next>=3){
          Trips.status(pages[page][0]+'   '+(page+1)+' / 3',dir<0?'这是扉页。':'已读到卷末。');return
       }
       const previous=bank[current],future=bank[1-current];
       for(let i=0;i<2;i++)set(future[i],next,i);
       prints[dir>0?1:0].material=future[dir>0?1:0].front;
       flipping[0].material=dir>0?previous[1].front:future[1].front;
       flipping[1].material=dir>0?future[0].back:previous[0].back;
       flipping.forEach(o=>o.visible=true);bind[2].curl(dir>0?0:1);
       stage('flip')
    }
    function press(){
       if(mode==='shelf'){show();stage('take');return}
       if(mode!=='read')return;
       if(stamps.size===3){Trips.snapshot(r.code+' · '+name+'手记');return}
       if(!stamps.has(page)){stage('mark');return}
       const i=pages.findIndex((_,i)=>!stamps.has(i));
       if(i>=0)fold(i>page?1:-1)
    }
    const step=()=>{
       if(mode==='shelf')return '取书';
       if(mode==='read')return stamps.size===3?'本册留影':stamps.has(page)?'找未印页':'盖藏书章';
       return ({flip:'翻页中',take:'展开中',mark:'留印中',return:'归架中'})[mode]
    };
    story.buttons=[
       ['KeyA','上一页',()=>fold(-1)],['KeyD','下一页',()=>fold(1)],
       ['Space',step,press,'main'],
       ['KeyC',()=>mode==='shelf'?(wantShelf?'看书架':'看封面'):['读文字','看图版','整幅'][view],()=>{
          if(mode==='shelf'){wantShelf=!wantShelf;report()}
          if(mode==='read'){view=(view+1)%3;story.pan=story.tilt=0;report()}
       }],
       ['KeyE',()=>mode==='read'?'归架':'离开',()=>mode==='read'?stage('return'):Trips.leave(true)]
    ];
    const eye=new V(),aim=new V(),tmp=new V();
    story.enter=()=>{show();position(0);report()};
    story.tick=dt=>{
       const d=story.t-start;
       if(mode==='take'||mode==='return'){
          const t=mode==='take'?d:2.24-d;
          travel=unit(t/1.526);lift=span(1.49,2.196,t);
          position(travel);hinge.rotation.z=-PI*(1-lift);
          if(d>2.24){
             if(mode==='return'){Trips.leave(true);return}
             stage('read')
          }
       }else if(mode==='flip'){
          const t=span(.01,.735,d);
          bind[2].curl(next>page?t:1-t);
          if(t===1){page=next;current=1-current;show();stage('read')}
       }else if(mode==='mark'){
          const dip=span(0,.24,d),press=span(.36,.856,d),back=span(1.101,1.681,d);
          const x=deskBook[0]+.009+.264*363/W,z=deskBook[2]+.339*(499/H-.5);
          const top=deskBook[1]+.0207+.0028*sin(PI*363/W);
          const y=lerp(stampHome[1],top,press)+.078*sin(PI*dip)+.194*sin(PI*press);
          stamp.position.set(lerp(lerp(stampHome[0],x,press),stampHome[0],back),
             lerp(y,stampHome[1],back)+.159*sin(PI*back),
             lerp(lerp(stampHome[2]-.118*dip,z,press),stampHome[2],back));
          stamp.rotation.y=.117*press*(1-back);
          if(d>.88&&!stamps.has(page)){stamps.add(page);set(bank[current][1],page,1)}
          if(d>=1.689){stamp.position.set(...stampHome);stamp.rotation.y=0;stage('read')}
       }
       const u=1-exp(-10*dt);
       readingView+=u*((view===2?-1:view)-readingView);
       shelfZoom+=u*(+(mode==='shelf'&&wantShelf)-shelfZoom);
       story.pan=max(-.082,min(.082,story.pan));story.tilt=max(-.057,min(.057,story.tilt))
    };
    story.lens=()=>{
       const v=span(.24,.99,travel),f=readingView*lift;
       tmp.set(.141*(1-lift)+.144*f+story.pan,.024,story.tilt);
       aim.copy(tmp);book.localToWorld(aim);
       const vertical=cam.aspect<.8;
       const turn=mode==='flip'?sin(PI*span(.01,.735,story.t-start)):0;
       // Carry the lower edge below frame until the book reaches its pad.
       // As the binding opens the eye rises to clear the curled leaf.
       const carry=span(.11,.343,travel)*(1-span(.64,.98,travel));
       aim.y+=.387*carry+.041*turn;
       const d=lerp(1.115-.319*shelfZoom,.816,v)-.074*lift;
       const pitch=lerp(.116,1.121+.143*Math.abs(f),v);
       eye.copy(aim);eye.y+=d*sin(pitch);eye.z+=d*cos(pitch);
       const tall=lerp(1.057-.426*shelfZoom,vertical?.576:.606,v)-.169*Math.abs(f)+.191*turn;
       const width=lerp(.508-.142*shelfZoom,.711,v)-.365*Math.abs(f)+.088*turn;
       frame(story,eye,aim,field(tall,d,width))
    };
    story.free=()=>{
       stamp.position.set(...stampHome);stamp.rotation.y=0;
       position(0);hinge.rotation.z=-PI;
       for(let o of [...flipping,...prints])o.removeFromParent();
       for(let g of bind){g.a.dispose();g.b?.dispose()}
       for(let t of inks){t.front.dispose();t.back.dispose();t.texture.dispose()}
    };
    return begin(r,story)
 }

 function install(m,r,studioIndex){
    if(!r||!m?.parent||guests.has(r)||studioIndex!==0&&studioIndex!==1)return false;
    const k=r.style;
    if(!Number.isInteger(k)||k<0||k>3||studioIndex!==r.lounge||r.n!==studioIndex*4+k+1)return false;
    const slot=studioIndex===0?teaTable(r,m.parent,k):studyTable(r,m.parent,k);
    guests.set(r,slot);
    return true
 }
 function title(r){
    if(!guests.has(r))return '';
    return r.lounge===0?blends[r.style][0]+'茶席 · 沏两盏茶':'藏书架 · 《'+volumes[r.style][0]+'》'
 }
 function desc(r){
    if(!guests.has(r))return '';
    return r.lounge===0?'挑选茶叶，调浓淡，配'+blends[r.style][4]:'取阅三幅手绘图版，逐页盖藏书章'
 }
 function open(r){
    const slot=guests.get(r);
    if(!slot||Trips.active||!allowed(r))return false;
    return r.lounge===0?brew(r,slot):reading(r,slot)
 }
 return {install,open,title,desc}
}
