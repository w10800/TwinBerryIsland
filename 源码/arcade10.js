
// 岚湾里 | walkable stone plinth, a gallery promenade and three different
// profiles on the lower flank of Cloudfall. No change of scene at a doorway.
const Arcade10=(()=>{
 const saved=frame.clone();setFrame();
 const {group,model,draw,hash,lerp:L,smooth:S,floor,action,phong,visibility}=R8;
 const {pearl,ash,iron,teal,sea,brass,ink,chalk,sand,claret,walnut,bronze,lowE,tile,linen,lamp,plain,
        stone,shape,rim,round,segment,spin,plinth,letters,tag}=Finish10;
 const root=group('岚湾里 · 云瀑山南麓'),level=1.84,bridgeY=8.04,wood=0x955d3c;
 const lots=[
   {key:'clay10',x:-383,z:-124,code:'陶',name:'岩汀陶舍',en:'S I L T    /    C L A Y',w:41,d:33,n:31,accent:0xab6145},
   {key:'sail10',x:-326,z:-121,code:'帆',name:'风帆会馆',en:'T H E     M A S T',w:50,d:40,n:36,accent:teal},
   {key:'paper10',x:-267,z:-117,code:'书',name:'山海书局',en:'I S L E    B O O K S',w:41,d:34,n:18,accent:0x485b3f}
 ];
 const deskZ=-3.24;
 const slabY=n=>n===0?level:n===1?bridgeY:13.54+(n-2)*4.3;
 const clearOf=(y,limit=1.18)=>()=>abs(P.y-y)<limit;
 const spot=(x,y,z,r,name,fn,w=.6)=>action(x,y,z,r,name,fn,clearOf(y),w);
 const beacon=(x,y,z,p=.55,t=.13,r=.85)=>Skyline9.lamp(x,y,z,p,t,r);
 const obsidian=0x344043,verdigris=0x55706d,olive=0x658256,apricot=0xda8358,creme=0xe3c59e;
 const colours=[teal,claret,brass,0x315763,0x335048,0x873f2f,0xd5b578,0xedccab,0x877968,0x93ac96,pearl,0x8d694b];
 const note=[
 ['窑火 · 器物店','瓷土调色室','雾青 · 轮制杯','火痕 · 窑变钵','海盐 · 叠釉盘','叶影 · 浮雕罐','红陶 · 陶罐组','白瓷 · 花器','雨夜 · 乌金釉','岛礁 · 砂壶','山泉 · 水注','石灰 · 茶碗','浪花 · 螺纹瓶','贝瓷 · 海螺罐','山岚 · 烛台','月白 · 青花盏','靛影 · 静物瓶',
  '朝霞 · 香炉','林下 · 草木釉','星港 · 鱼纹碗','珠光 · 薄胎瓷','新荷 · 水培杯','银砂 · 花口碟',
  '赤霞 · 双耳尊','港灯 · 手作灯罩','水镜 · 釉色谱','灰青 · 香插','莓香 · 甜品盘','画岩 · 陶艺书架',
  '天际 · 试茶室','陶庭 · 晒坯台'],
 ['风帆礼宾与设计商店','空中市廊','云瀑 · 鸟瞰图','春潮 · 海图桌','飞鸟 · 观测台','石径 · 旅行计划室','流动 · 海岛线条','珊瑚 · 海下图鉴','光影 · 窗边茶座','北岬 · 勾线台','落潮 · 拼色展台','雾岛 · 旅行书架','海风 · 织物配色','漂流 · 旅行纪念','绿屿 · 植物色卡','星湾 · 观星桌','余晖 · 建筑画廊','浪尖 · 海洋工坊','双莓 · 旅行邮局','琉璃 · 材料图书馆','潮标 · 设计典藏','昼夜 · 环景餐厅','潮汐 · 岛屿图册','白羽 · 信笺室','叠岚 · 观鸟桌','礁影 · 潮间带手记',
  '晨雾 · 看海茶廊','鱼鳞 · 蓝染起居室','月光 · 船型展台','风笛 · 游艇画廊','南风 · 帆布藏品',
  '潮线 · 城市沙龙','远洲 · 航线手记','镜湖 · 海风藏书','山巅 · 私享茶席','观浪 · 天幕花园'],
 ['山海书局 · 海岛书架','纸品与明信片','北山 · 行旅手记','雾凇 · 山林札记','蓝湾 · 潜水日志','子夜 · 观星笔记','锦溪 · 瀑布来信','草莓 · 果园日记','云间 · 索道记录','安澜 · 岛居散记','晴川 · 桥梁手稿','飞鸟 · 候鸟图鉴','海烟 · 窑火小记','雨港 · 海员书信',
  '弦月 · 雨林笔记','雾海 · 岩洞日记','晚香 · 阅览客厅','屋上 · 森林露台']
 ];
 const highlights=[];
 const paneBorder=0x40585a;
 // All counters here face world +Z. Keep only the interaction callback,
 // so the merchandise is owned and culled by the shared shopfront.
 function retail(id,name,x,y,z,goods){
   partial9.shopfront?.register({id:'arcShop'+id,name,x,y,z,a:0,goods});
   return ()=>partial9.shopfront?.browse('arcShop'+id)
 }
 function row(keys,y=1.057,gap=.789,scale=1){
   return keys.map((key,i)=>({key,x:(i-(keys.length-1)/2)*gap,y,z:.046,scale,tagZ:.35}))
 }
 function serviceAt(x,y,z,id,label){
   spot(x,y,z,1.013,label,()=>Life9.open('service',id),.45)
 }
 function elevator(t,n){
   const a=lots[t];
   const items=a.levels.map((v,k)=>[(k+1)+' F　'+note[t][k],
      k===0?'临海长街 · 主入口':k===1?'连廊可步行至另两座楼':k===a.n-1?'露台 · 拍照 · 休憩':'海景层 · '+(k+1)+' 楼',
      ()=>go(t,k),k===n]);
   if(n!==a.n-1)items.unshift(items.pop());
   Trips.pick(a.name+' · 观景梯','现在在 '+(n+1)+' 楼。选一层去逛逛，二楼南侧连廊贯穿三馆。',items)
 }
 function go(t,n,onArrive){
   const a=lots[t];
   if(!a||!a.levels[n])return false;
   return Lift10.ride({id:a.key,title:a.name,levels:a.levels.map(q=>q.y),
      x:a.x+(state.seat===1?.645:-.645),z:a.z+deskZ+1.61,yaw:PI,pitch:-.084,
      to:n+1,depth:1.44,half:1.36,clearance:18,slack:1.2,onArrive})
 }
 // A small glaze workshop. The profile has separate exterior, lip, inner
 // wall and foot, so that a photo can be taken from over the turntable.
 const glaze=R8.finish('开片釉',islandTextures.stone,[.83,.94,.83],3.58,.095,131,0x9aa29c,.84);
 const ceramics=[
   [[.001,0],[.33,0],[.372,.09],[.376,.14],[.62,.27],[.792,.54],[.78,.61],[.749,.612],[.708,.516],[.55,.314],[.231,.19],[0,.188]],
   [[0,.01],[.295,.01],[.316,.075],[.52,.175],[.579,.34],[.536,.619],[.309,.812],[.216,.837],[.198,1.13],[.277,1.182],[.268,1.21],[.151,1.21],[.148,.8],[0,.77]],
   [[0,.018],[.324,.018],[.35,.08],[.48,.109],[.538,.353],[.456,.609],[.314,.697],[.326,.76],[.367,.788],[.312,.845],[.274,.823],[.286,.677],[.384,.54],[.42,.355],[0,.144]],
   [[.001,.008],[.276,.008],[.31,.078],[.536,.114],[.893,.189],[.929,.251],[.872,.259],[.61,.174],[0,.13]]
 ];
 function pot(m,x,y,z,k,s,c,n=18){
   const p=ceramics[k%4];
   spin(m,x,y,z,p.map(([r,h])=>[r*s,h*s]),c,glaze,n);
   const [r,h]=p[[5,9,8,5][k%4]];
   if(s>.31)m.hoop(x,y+h*s,z,r*s,.011*s,brass,bronze,'y',n);
 }
 // The same geometry is reused as the displays in the gallery and as
 // the finished article in the workshop. This texture is authored in situ.
 const swatches=[['海青',0x368987],['雨白',0xdee6d7],['绯霞',0xca6240],['群青',0x33587a],['沙金',0xbc8b5c],['梅墨',0x4b363e]];
 const shapes=['茶盏','梅瓶','水盂','浅盘'];
 const patterns=['素釉','涟漪','山影','飞鸟'];
 const studio=group('岩汀 · 手绘转盘',root,lots[0].x-6,level+.934,lots[0].z+3.7);
 const claySkin=phong('岩汀 · 手绘湿釉',0xffffff,102,0x6d7272);
 const paint=R8.canvasTexture(1024,512,()=>{},'云瀑山纹样');
 paint.wrapS=T.RepeatWrapping;paint.wrapT=T.ClampToEdgeWrapping;
 claySkin.map=paint;
 const vessels=ceramics.map(profile=>draw(studio,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),96),claySkin,'釉面',true));
 let glazeIndex=0,profileIndex=1,patternIndex=2,paused=false;
 function colourVase(){
   vessels.forEach((o,i)=>o.visible=i===profileIndex);
   const hex=n=>'#'+n.toString(16).padStart(6,'0');
   const g=paint.image.getContext('2d'),w=1024,h=512;
   const ground=swatches[glazeIndex][1],light=glazeIndex===1?'#366469':'#eee1bd';
   g.fillStyle=hex(ground);g.fillRect(0,0,w,h);
   const t=g.createLinearGradient(0,24,0,459);
   for(let [u,c] of [[0,'#20171066'],[.32,'#354c4f66'],[.71,'#f7dbb633'],[.88,'#ffffee33'],[1,'#57321d99']])t.addColorStop(u,c);
   g.fillStyle=t;g.fillRect(0,0,w,h);
   g.strokeStyle=light;g.fillStyle=light;
   const curve=(a,b,c,k,e,d=12)=>{
      g.beginPath();
      for(let x=-2;x<=1026;x+=1)g.lineTo(x,a+sin(x*TAU/1024*b+c)*k+sin(x*TAU/1024*d+.36)*e);
   };
   if(patternIndex===1){
     for(let i=0;i<22;i++){
       curve(96+12.1*i,3,i*.283,22,9,8);
       g.lineWidth=i%3?.9:3.85;g.stroke()
     }
   }
   if(patternIndex===2){
     for(let i=0;i<5;i++){
       g.globalAlpha=.757-i*.111;
       curve(247+i*18,4+i,i+.36,26,11,18+i);
       g.lineTo(1027,361);g.lineTo(-3,361);g.closePath();g.fill()
     }
     g.globalAlpha=1;
   }
   if(patternIndex===2||patternIndex===3){
     for(let i=0;i<(patternIndex===2?13:39);i++){
       let x=33+951*hash(i,716),y=141+hash(i,706)*(patternIndex===2?69:156);
       let r=6+6*hash(i,50);g.lineWidth=2.23;g.beginPath();g.moveTo(x-r,y);
       g.quadraticCurveTo(x-2,y-3,x,y+3);g.quadraticCurveTo(x+4,y-8,x+r*1.41,y-6);g.stroke()
     }
   }
   for(let y of [88,93,374,381]){
     g.fillStyle='#e5b270';g.fillRect(0,y,w,y%2?1.8:5.4)
   }
   for(let i=0;i<11534;i++){
     let c=hash(i,618);
     g.fillStyle=c>.61?'#fffcee1d':'#44270a23';
     g.fillRect(hash(i,32)*1024,hash(i,767)*512,.6+c*2,.36+c)
   }
   paint.needsUpdate=true
 }
 colourVase();
 detailCallbacks.push((camera,quality,always)=>{
   studio.visible=camera.position.distanceToSquared(studio.position)<52*52;
   if(studio.visible&&!paused)studio.rotation.y=state.time*.32
 });
 function clay(){
   let heading=0,height=1.385,zoom=2.18;
   const title=()=>swatches[glazeIndex][0]+' · '+patterns[patternIndex]+' · '+shapes[profileIndex];
   const s={kind:'clay10',title:'岩汀陶舍 · 绘釉',pad:true,
    buttons:[['KeyE','器形',()=>{profileIndex=(profileIndex+1)%4;colourVase()},'main'],
      ['KeyC','釉色',()=>{glazeIndex=(glazeIndex+1)%swatches.length;colourVase()}],
      ['Space','纹样',()=>{patternIndex=(patternIndex+1)%patterns.length;colourVase()}],
      ['KeyF','留影',()=>Trips.snapshot(title())],['KeyQ','离开',()=>Trips.leave()]],
    tick(dt,axis){
      heading+=dt*axis.h*1.1;
      zoom=clamp(zoom-.84*dt*axis.v,1.46,3.23);
      Trips.status(title(),'左右转台，前后推近或拉远。拖动看瓶口和侧面的釉纹。')
    },
    enter(){paused=true;studio.rotation.y=.84},
    spin(x,y){heading-=x;height=clamp(height-y*2.5,.11,2.47)},
    lens(){
      const c=studio.position,d=profileIndex===1?.566:profileIndex===3?.185:.365;
      studio.rotation.y=.84+heading;
      Trips.gaze(new V(c.x,c.y+height,c.z+zoom),new V(c.x,c.y+d,c.z),47)
    },
    free(){paused=false}
   };return Trips.begin(s)
 }


 // Goods are modelled at their retail sizes, down to the bindery, labels,
 // ceramic rings, the bent handles and the three-piece fittings on lamps.
 function bookrack(m,x,y,z,w,h,seed,small=false){
    let levels=small?3:6,step=(h-.2)/levels,lanes=Math.round(w/1.33);
    m.panel(x,y+h/2,z-.18,w,h,.12,0x694932,walnut);
    const side=w/lanes;
    for(let i=0;i<=lanes;i++)
      m.panel(x-w/2+side*i,y+h/2,z,.058,h,.424,wood,walnut);
    for(let j=0;j<=levels;j++){
      const Y=y+.13+j*step;
      m.panel(x,Y-.035,z,w,.066,.438,wood,walnut);
      if(j===levels)break;
      for(let i=0;i<lanes;i++){
        const l=x-w/2+side*i+.048;
        const row=seed*474+j*17+i*51,margin=side-.102;
        let u=0;
        if(hash(row,470)<.19){
          for(let k=0;k<4;k++){
             m.panel(l+.243+k*.006,Y+.048+k*.057,z+.035,.35,.055,.226,colours[(row+k)%11],plain);
          }
          u=.475
        }
        for(let f=0;f<18;f++){
          let d=.044+.077*hash(row,f),height=step*(.57+.264*hash(row+105,f));
          if(u+d>margin)break;
          const X=l+u+d*.5,Z=z+.033+.034*hash(row,f+212);
          m.panel(X,Y+height*.5,Z,d-.003,height,.26,colours[(row+f*7+j)%12],linen);
          if(f%3!==2)m.panel(X,Y+height*.667,Z+.132,d*.79,.014,.006,creme,plain);
          if(f%4===1)m.panel(X,Y+.046,Z+.132,d*.74,.007,.006,brass,bronze);
          u+=d
        }
        if(j%3===0){
          m.panel(l+margin*.5,Y+step-.071,z+.148,margin-.06,.011,.044,pearl,lamp)
        }
      }
    }
 }
 function coffee(m,x,y,z,a){
   const c=cos(a),s=sin(a);
   m.disc(x,y+.014,z,.126,.015,pearl,glaze,22);
   m.disc(x,y+.031,z,.082,.021,creme,glaze,22);
   spin(m,x,y+.03,z,[[0,0],[.05,.002],[.067,.027],[.075,.108],[.071,.113],[.067,.104],[.069,.091],[.0,.089]],pearl,glaze,24);
   m.disc(x,y+.122,z,.067,.002,0x421f12,glaze,21);
   m.hoop(x,y+.105,z,.073,.0017,brass,bronze,'y',22);
   const arc=[];
   for(let k=0;k<=8;k++){
     let b=(k/8-.5)*PI*1.18;
     arc.push([x+(.07+.047*cos(b))*c,y+.098+.032*sin(b),z-(.07+.047*cos(b))*s])
   }
   m.pipe(arc,.007,pearl,glaze,6,12);
   m.disc(x,y+.1229,z,.048,.002,0xc68e53,plain,20);
   for(let i=0;i<4;i++)
      m.bulb(x+.005*i,y+.124,z+.021-.013*i,.012+.005*i,.001,.0062,pearl,plain,[0,.433*i,0])
 }
 function lantern(m,x,y,z,len,r,c=pearl){
   m.disc(x,y-.031,z,.193,.058,iron,bronze,12);
   m.disc(x,y-len*.5,z,.012,len,brass,bronze,6);
   m.disc(x,y-len,z,.062,.136,brass,bronze,12);
   const Y=y-len-.017;
   spin(m,x,Y,z,[[.025,0],[.35*r,0],[.76*r,-.164*r],[r,-.346*r],[.961*r,-.39*r],[.83*r,-.36*r],[.1*r,-.09*r]],c,bronze,21);
   m.disc(x,Y-.343*r,z,r*.776,.018,creme,lamp,17);
   m.bulb(x,Y-.372*r,z,.341*r,.18*r,.341*r,chalk,lamp)
 }
 function upholstery(m,x,y,z,a,c,wide=1.77){
   const cv=cos(a),sv=sin(a),R=[0,a,0];
   const split=(u,w)=>[x+u*cv+w*sv,z-u*sv+w*cv];
   function block(u,v,q,w,h,d,col,mat,r=.077,pitch=0,twist=0){
      let [X,Z]=split(u,q);
      m.panel(X,y+v,Z,w,h,d,col,mat,r,[pitch,a,twist])
   }
   const count=wide>1.36?2:1;
   for(let i of [-1,1])for(let j of [-1,1]){
      const [X,Z]=split(i*(wide*.5-.142),j*.325);
      m.disc(X,y+.097,Z,.043,.193,brass,bronze,8)
   }
   block(0,.22,0,wide,.175,.926,ink,walnut,.062);
   block(0,.297,0,wide-.07,.047,.884,brass,bronze,.012);
   block(0,.579,-.396,wide,.694,.226,c,linen,.112,-.052);
   for(let i of [-1,1])block(i*(wide/2-.096),.443,.035,.176,.494,.86,c,linen,.085);
   for(let i=0;i<count;i++){
      let u=((i+.5)/count-.5)*(wide-.388),w=(wide-.388)/count;
      block(u,.417,.087,w-.008,.218,.724,c,linen,.09);
      block(u,.699,-.232,w-.009,.566,.235,c,linen,.108,-.134);
      block(u,.462,.445,w-.141,.012,.016,pearl,linen,.004);
   }
   if(count>1){
     block(.283*wide,.72,-.045,.463,.466,.184,apricot,linen,.086,-.258,.234);
     block(-.282*wide,.72,-.046,.489,.47,.191,teal,linen,.09,-.263,-.327)
   }
 }
 function table(m,x,y,z,r=.78,h=.73){
   m.disc(x,y+.031,z,.513*r,.061,brass,bronze,22);
   spin(m,x,y+.047,z,[[.485*r,0],[.376*r,.064],[.21*r,.15],[.125*r,h*.52],[.156*r,h*.82],[.48*r,h-.12]],ink,bronze,20);
   m.disc(x,y+h-.073,z,r*.972,.061,wood,walnut,32);
   m.disc(x,y+h-.042,z,r*1.003,.029,brass,bronze,36);
   m.disc(x,y+h-.017,z,r,.034,pearl,tile,48)
 }
 function spray(m,x,y,z,s,num,seed,col=olive,flowers=false){
    const choices=[0x416837,0x224f35,0x689045,0x829e50,0x4d782f,col];
    for(let i=0;i<num;i++){
      let k=seed*328+i*23,a=i*2.432+hash(k,138)*.718;
      const len=s*(.43+.686*hash(k,11)),h=s*(.28+.697*hash(k,31)),w=.085+.069*hash(k,19);
      const ux=cos(a),uz=sin(a),t=hash(k,721)*.29+.16;
      const c=choices[Math.floor(6*hash(k,542))],b=flowers&&i%4===1;
      const edge=(u,f)=>{
        const width=pow(max(.0001,sin(u*PI)),.676);
        const r=u*u*len*.58+u*len*.183+.041*s;
        const bend=(f===0?0:w*s*width*f)+sin(u*4.94)*.073*s;
        return [x+ux*r+uz*bend,y+u*h*(1.46-u*t)+sin(u*3.2)*s*.295-abs(f)*s*.053*width,z+uz*r-ux*bend]
      };
      const sides=[edge(0,-1),edge(0,0),edge(0,1)];
      for(let j=1;j<=5;j++){
         const next=[edge(j/5,-1),edge(j/5,0),edge(j/5,1)];
         for(let k=0;k<2;k++)m.face(sides[k],sides[k+1],next[k+1],next[k],k?c:color(c,.834),plain);
         sides.splice(0,3,...next)
      }
      if(b){
        let [u,v,q]=sides[1];
        for(let p=0;p<5;p++){
           let a=p*1.257;
           m.bulb(u+.044*cos(a),v+.011,q+.044*sin(a),.076,.036,.046,i%3?pearl:0xf49c81,plain,[0,-a,.46])
        }
        m.bulb(u,v+.027,q,.029,.054,.032,0xe6a742,plain)
      }
    }
 }
 function urn(m,x,y,z,s=1,tone=verdigris,floral=true){
   spin(m,x,y,z,[[0,0],[.281*s,0],[.337*s,.065*s],[.399*s,.475*s],[.39*s,.64*s],[.41*s,.683*s],[.33*s,.683*s],[.33*s,.54*s]],tone,glaze,23);
   m.disc(x,y+.544*s,z,.35*s,.04*s,0x3c3427,plain,21);
   spray(m,x,y+.58*s,z,.817*s,23,Math.round(x+z*617),olive,floral)
 }
 function club(m,x,y,z,c=creme){
   round(m,x,y+.002,z,4.37,3.835,.021,.878,0x9a896f,linen,7);
   round(m,x,y+.023,z,4.258,3.723,.009,.794,0xd0baa0,linen,7);
   for(let i=-13;i<=13;i++)m.panel(x+.113*i,y+.035,z,.025,.003,3.58,i%3?0xbeaa96:0x9f8979,linen);
   for(let j of [-1,1])upholstery(m,x,y+.038,z+j*1.358,j===1?PI:0,c,2.81);
   table(m,x,y+.036,z,.692,.48);coffee(m,x+.34,y+.516,z+.19,.24);
   coffee(m,x-.33,y+.516,z-.211,PI);
   pot(m,x-.021,y+.516,z+.10,1,.196,0x7c9d89);
   for(let i=0;i<3;i++)m.panel(x-.018,y+.537+.043*i,z-.296,.291,.042,.21,colours[4+i],linen,0,[0,.31*i-.4,0])
 }
 function counter(m,x,y,z,w,c=olive){
    round(m,x,y,z,w-.13,1.101,.178,.412,brass,bronze);
    round(m,x,y+.138,z,w-.078,1.046,.816,.4,c,walnut);
    for(let i=0;i<=Math.floor((w-.96)/.09);i++){
       const X=x-(w-.96)/2+.09*i;
       m.panel(X,y+.542,z+.53,.036,.792,.041,wood,walnut)
    }
    round(m,x,y+.904,z,w-.047,1.118,.049,.422,brass,bronze);
    round(m,x,y+.951,z,w,1.161,.106,.462,pearl,tile);
    const X=x+w/2-.435;
    m.panel(X,y+1.075,z-.115,.37,.036,.239,ink,bronze,.014);
    m.panel(X,y+1.169,z-.124,.081,.167,.077,brass,bronze);
    m.panel(X,y+1.33,z-.106,.533,.322,.044,iron,bronze,.012,[-.167,0,0]);
    m.panel(X,y+1.33,z-.083,.491,.286,.012,0x3c8087,glaze,0,[-.167,0,0]);
    m.panel(X,y+1.33,z-.069,.32,.023,.011,pearl,lamp,0,[-.167,0,0])
 }
 function galleryPrint(variant){
   const bases=[['#224341','#8eae95','#f4d4ad','#ede7cd'],['#2b4149','#789792','#ec9164','#efe3ce'],['#552815','#ae6842','#cbb486','#f2e7ce']];
   const palette=bases[variant%3];
   return R8.canvasTexture(768,384,(g,w,h)=>{
     g.fillStyle=palette[3];g.fillRect(0,0,w,h);
     const r=57+variant%5*8,px=143+hash(variant,120)*469;
     g.fillStyle=palette[2];g.beginPath();g.arc(px,h*.317,r,0,TAU);g.fill();
     for(let i=0;i<14;i++){
        g.fillStyle=i>9?palette[0]:palette[1];g.globalAlpha=.238+i*.03;
        g.beginPath();g.moveTo(0,h);
        const pts=[];
        for(let x=0;x<=768;x+=2){
          const y=134+i*17+33*sin(x*.009+i*.28+variant)+18*cos(x*.022-i*.64)+12*R8.noise(x*.026,i*.238+variant);
          g.lineTo(x,y);pts.push([x,y])
        }
        g.lineTo(w,h);g.fill();
        g.beginPath();for(let p of pts)g.lineTo(...p);
        g.strokeStyle=palette[3];g.lineWidth=1.4;g.stroke()
     }
     g.globalAlpha=1;g.strokeStyle=palette[0];g.lineWidth=2;
     for(let k=0;k<7;k++){
       let x=176+hash(variant+k,23)*383,y=36+hash(variant+227,k)*75;
       g.beginPath();g.moveTo(x-9,y+2);g.quadraticCurveTo(x-1,y,x,y+6);g.quadraticCurveTo(x+3,y-3,x+13,y-6);g.stroke()
     }
     g.font='500 16px Georgia';g.letterSpacing='2px';g.fillStyle=palette[3];g.fillText('TWIN BERRY   /   '+String(variant+1).padStart(2,'0'),34,353);
     for(let i=0;i<5887;i++){
       g.fillStyle=i%3?'#26180e0c':'#fff8e117';
       g.fillRect(hash(i,56)*w,hash(i,717)*h,3.6,2.8)
     }
   },'山间色稿')
 }
 const hangings=Array.from({length:5},(_,i)=>galleryPrint(i));
 function framePrint(m,x,y,z,w,k){
   let h=w/2;
   m.panel(x,y,z,w+.157,h+.157,.124,0x563d2d,walnut);
   m.panel(x,y,z+.057,w+.087,h+.087,.038,brass,bronze);
   m.panel(x,y,z+.067,w+.034,h+.034,.039,pearl,plain);
   R8.printOn(m.parent,hangings[k%5],x,y,z+.089,w,h,0,false)
 }


 const blade=phong('鳞片 · 退台遮阳',0xffffff,77,0x625449,{vertexColors:true});
 const ribbon=phong('凝光夹层 · 远景',0xffffff,104,0x495771,{vertexColors:true,transparent:true,depthWrite:false,side:T.FrontSide});
 ribbon.userData.islandLight=true;
 ribbon.customProgramCacheKey=()=>'cove-long-view-10';
 ribbon.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{glow10:nightMix,late10:midnight9,paint10:{value:lut},light10:solar9});
    sh.fragmentShader=`uniform float glow10,late10;uniform sampler2D paint10;uniform vec3 light10;
    `+sh.fragmentShader.replace('#include <opaque_fragment>',`
    float separation=length(vViewPosition);
    diffuseColor.a=smoothstep(46.,85.,separation);
    if(separation<46.)discard;
    vec3 mirrorRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float patch10=texture2D(paint10,mirrorRay.xz*.75+mirrorRay.y*.327).r;
    float shine=pow(max(0.,dot(mirrorRay,light10)),79.);
    vec3 glimmer=mix(vec3(.019,.068,.059),vec3(.346,.567,.697),smoothstep(-.23,.65,mirrorRay.y));
    glimmer+=(patch10-.38)*.32*smoothstep(.0,.41,mirrorRay.y);
    glimmer=mix(glimmer,glimmer*vec3(1.17,.675,.749)+vec3(.197,.056,.152),glow10);
    vec3 window=diffuseColor.rgb;
    float lights10=smoothstep(.084,.485,window.r);
    glimmer+=vec3(.945,.482,.192)*lights10*glow10*.64;
    outgoingLight=mix(glimmer,window,.28)+vec3(1.,.856,.521)*1.03*shine;
    outgoingLight=mix(outgoingLight,vec3(.004,.012,.027)+window*vec3(1.24,.66,.269)*smoothstep(.12,.4,window.r),late10);
    #include <opaque_fragment>`)
 };
 function boundary(m,a,b,y,solid=true,h=1.19){
   const len=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/2.52);
   if(len<.018)return;
   const pick=k=>[L(a[0],b[0],k/n),L(a[1],b[1],k/n)];
   if(solid)railBody(a,b,.093,y-.044,y+h+.021,'balustrade');
   m.pole([a[0],y+h,a[1]],[b[0],y+h,b[1]],.045,brass,bronze,7);
   m.pole([a[0],y+.13,a[1]],[b[0],y+.13,b[1]],.067,ink,bronze,7);
   for(let i=0;i<n;i++){
     const [x,z]=pick(i),[u,v]=pick(i+1);
     m.face([x,y+.127,z],[u,y+.127,v],[u,y+h,v],[x,y+h,z],0xc4d6cb,lowE);
     m.panel(x,y+.53*h,z,.049,.94*h,.049,iron,bronze)
   }
   m.panel(b[0],y+.53*h,b[1],.049,.94*h,.049,iron,bronze)
 }
 function proportions(t,n){
   const a=lots[t],top=n===a.n-1,u=max(0,(n-2)/(a.n-3)), y=slabY(n);
   let w=a.w,d=a.d,x=a.x,z=a.z,r=t===1?7:4.3,l=1.35;
   if(n>1){
     if(t===0){
       x+=sin(PI*u*2-.22)*1.55;
       w=32.7-u*4.9;
       d=28.57-u*2.74;
       r=4.5+sin(u*2*PI)*1.4;
       l=n%3===1?2.29:1.16
     }else if(t===1){
       x-=sin(PI*u)*2.49;
       w=40.9-(u**2)*12;
       d=31.1-7.2*u;
       r=7.6-1.59*u;
       l=1.24+.737*sin(u*PI*2.1+.82)
     }else{
       let step=min(3,Math.floor(4*u));
       x+=1.11*step;
       w=35.8-step*2.9;
       d=29-step*1.982;
       z-=.92*step;
       r=3.46;
       l=n%3===2?2.17:.784
     }
   }else{l=1.9}
   const h=slabY(n+1)-y;
   return {x,z,w,d,r,y,h,n,u,l,top,door:z+d/2}
 }
 // Corner chords are shared by the model, balustrades and walls. The
 // entrance interruption is 5.6 metres on both public levels.
 function facade(t,v,strong,detail,far){
    const {x,z,w,d,r,y,h,n,l,top}=v,a=lots[t],pod=n<2;
    const sweep=shape(x,z,w,d,r,5);
    const wall=(p,q,front=false)=>{
       const [X,Z]=p,[U,V]=q;
       const size=hypot(X-U,Z-V), k=Math.ceil(size/(t===1?2.328:2.752)),inc=pod?1.07:1;
       const pos=(w,y)=>[L(X,U,w/k),y,L(Z,V,w/k)];
       if(!size)return;
       railBody(p,q,.129,y-.033,y+h-.177,'glazing');
       const normal=[(V-Z)/size,(X-U)/size];
       const angle=Math.atan2(Z-V,U-X);
       for(let j=0;j<k;j++){
         const f=hash(Math.round(8*X+5*n-j),Math.round(Z*8+j*47));
         const [u,,v]=pos(j,0),[u2,,v2]=pos(j+1,0);

         // A hotel-sized strip of uninterrupted glass makes a poor gallery.
         // Protect the library stacks and the west-facing kiln wall from
         // direct afternoon sun. Expose shop windows on the public street.
         const bx=.5*(u+u2),bz=.5*(v+v2);
         const localX=(bx-x)/(w*.5),localZ=(bz-z)/(d*.5);
         const rear=localZ<-.869;
         const side=abs(localX)>.916;
         const retail=pod&&localZ>.612;
         const solid=!retail&&(rear&&(abs(localX)<.426||t===0&&abs(localX)>.738)||
            side&&(t===0&&localZ<.332||t===1&&abs(localZ+.22)<.431||t===2&&(localZ<-.284||abs(localZ-.422)<.187)));
         const west=t===0&&localX<-.527;
         const tone=t===0?(west?0x985037:0xcf8c65):t===1?0xe1dbc8:0xbeba9c;
         const pattern=side?localZ:localX;
         if(solid){
            strong.panel(bx,y+h*.5-.067,bz,size/k+.008,h-.188,.144,tone,stone,0,[0,angle,0]);
            const push=.09;
            if(t===0||t===2||abs(pattern)>.177){
               detail.panel(bx+normal[0]*push,y+h*.51,bz+normal[1]*push,size/k-.133,h-.786,.053,
                  t===0?0xa25840:t===2?0x7a7455:0xb39467,walnut,0,[0,angle,0]);
               for(let fi=0;fi<5;fi++){
                  const l=(fi+.5)/5;
                  detail.panel(L(u,u2,l)+normal[0]*.147,y+h*.51,L(v,v2,l)+normal[1]*.147,.057,h-.724,.119,
                     fi===0?brass:t===2?0x695737:0xa97755,fi===0?bronze:walnut,0,[0,angle,0])
               }
            }
            if(pod)detail.panel(bx+normal[0]*.167,y+.497,bz+normal[1]*.167,size/k,.992,.242,0x9b8466,stone,0,[0,angle,0]);
            if(pod||n%4===1){
               detail.panel(bx+normal[0]*.174,y+h*.49,bz+normal[1]*.174,.088,h*.463,.036,creme,lamp,0,[0,angle,0]);
               if(j%2===1)beacon(bx,y+h*.473,bz,.342,.181)
            }
            continue
         }
         const parapet=retail?.247:n===1?.427:t===0?.915:t===2?.861:.569;
         const glassHeight=h-.408-parapet;
         strong.panel(bx,y+.5*parapet,bz,size/k+.01,parapet,.158,
            t===0?n%4===0?0x9a694d:tone:t===1?0x3b5655:0x90987b,t===1?bronze:stone,0,[0,angle,0]);
         detail.panel(bx,y+parapet,bz,size/k+.018,.042,.238,brass,bronze,0,[0,angle,0]);
         strong.face(pos(j+1,y+parapet),pos(j,y+parapet),pos(j,y+h-.27),pos(j+1,y+h-.27),0x93bdc2,lowE);
         const dark=[0x2d4d50,0x375664,0x34494b,0x24313a],warm=[0xe8d1a5,0xc29c7d,0xc2b09a,0x908771];
         const c=(f>.533?warm:dark)[(7*j+n+t)%4];
         const inner=(s,Y)=>{let p=pos(s,Y);p[0]-=normal[0]*.23;p[2]-=normal[1]*.23;return p};
         far.face(inner(j+1,y+parapet),inner(j,y+parapet),inner(j,y+h-.3),inner(j+1,y+h-.3),c,ribbon);
         detail.panel(u,y+h/2,v,.079,h-.16,.184,paneBorder,bronze,0,[0,angle,0]);
         if(f<.33&&n>1&&size/k>1.39){
            const gap=.31+.53*f;
            const c0=t===0?0xd4a46d:0xe5d7bd;
            const pane=gap*size/k;
            detail.panel(L(u,u2,gap*.5)-normal[0]*.264,y+parapet+glassHeight*.5-.022,L(v,v2,gap*.5)-normal[1]*.264,
              pane,glassHeight,.073,c0,linen,0,[0,angle,0])
         }
         if(f>.69&&n>1){
           const cx=(u+u2)/2,cz=(v+v2)/2;
           detail.panel(cx-normal[0]*.96,y+h-.542,cz-normal[1]*.96,.71,.049,.169,creme,lamp,0,[0,angle,0]);
           beacon(cx,y+h-.553,cz,.23,.21,.56)
         }
         if(t===0&&n>=2&&size/k>1.34){
           const tone=n%3===1?0x89492f:0xb6734e;
           for(let fi=0;fi<3;fi++){
             const g=.12*fi+.03;
             detail.panel(L(u,u2,g)+normal[0]*.303,y+h*.507,L(v,v2,g)+normal[1]*.303,
               .067,h-.223,.698,tone,blade,0,[0,angle-.42,0])
           }
         }
         if(t===1&&j%3===0&&n>1){
            detail.panel(u+normal[0]*.255,y+h*.509,v+normal[1]*.255,.132,h-.202,.444,brass,bronze,0,[0,angle,0])
         }
         if(pod){
           detail.panel(u,y+h*.613,v,.168,h*.752,.138,iron,bronze,0,[0,angle,0]);
           if(size/k>1.27)detail.panel((u+u2)/2,y+1.145,(v+v2)/2,size/k-.067,.024,.035,brass,bronze,0,[0,angle,0]);
           // A human-height manifestation band on both transparent shopfronts.
           if(size/k>1.28)for(let j=0;j<4;j++){
             const b=(j+.5)/4;
             detail.panel(L(u,u2,b)+normal[0]*.022,y+1.238,L(v,v2,b)+normal[1]*.022,.071,.071,.027,sand,plain,0,[0,angle,PI/4])
           }
         }
       }
       if(pod||size>3.429){
         segment(detail,p,q,y+.057,.203,.209,iron,bronze);segment(detail,p,q,y+h-.52,.173,.172,brass,bronze);
         if(pod)segment(detail,p,q,y+3.901,.091,.173,iron,bronze)
       }
    };
    if(!top)for(let j=0;j<sweep.length;j++){
       const p=sweep[j],q=sweep[(j+1)%sweep.length];
       if(pod&&j===5){
          wall(p,[a.x+2.8,p[1]],true);wall([a.x-2.8,p[1]],q,true);
          const Y=y+3.912,Z=v.door;
          for(let s of [-1,1]){
            let X=a.x+s*2.887;
            detail.panel(X,y+2.112,Z,.274,4.224,.42,brass,bronze);
            detail.panel(X+s*.18,y+2.112,Z+.08,.092,4.224,.448,iron,bronze);
            detail.panel(X,y+2.014,Z+.219,.047,3.876,.024,pearl,lamp);
            railBody([X,Z-.23],[X,Z+.23],.266,y,Y,'jamb')
          }
          detail.panel(a.x,Y+.412,Z,6.283,1.063,.41,a.accent,walnut,.096);
          letters(detail.parent,a.x,Y+.397,Z+.212,n?'空 中 市 廊':a.name,n?'P R O M E N A D E':a.en,4.617);
          detail.panel(a.x,Y+.951,Z,6.349,.074,.491,brass,bronze);
          detail.panel(a.x,Y-.122,Z,6.35,.063,.5,brass,bronze);
          if(h>5.424)detail.panel(a.x,(Y+1.01+y+h-.22)/2,Z,5.93,h-5.142,.106,0xbcd5c7,lowE);
          bodyAt(a.x,Z,6.38,.468,Y-.156,y+h-.14,'lintel')
       }else wall(p,q)
    }
    const outer=shape(x,z,w+l*2,d+l*2,r+l,6);
    const fascia=t===0&&n>=2?0xbc7858:pearl;
    round(strong,x,y-.442,z,w+l*2,d+l*2,.423,r+l,fascia,stone,6);
    rim(strong,outer,null,y-.312,.083,t===2?verdigris:brass,bronze);
    if(pod||top||n%3===1)
       rim(strong,outer,null,y-.196,.044,creme,lamp);
    // Horizontal finish and the soffit round the projecting plate.
    round(detail,x,y-.016,z,w+l*2-.057,d+l*2-.057,.016,r+l-.03,top?0xc0a68a:0xdcd4c6,top?walnut:tile,5);
    if(n>0)round(detail,x,y-.48,z,w+l*2-.18,d+l*2-.18,.047,r+l-.09,t===0?0xa47d62:0xceaf8b,walnut,5);
    if(n>=2&&!top&&l>1.64){
       const c=t===2?0x507053:0xbfb8a3;
       const l0=d*.5+z+l-.489;
       const w0=w/2-r;
       for(let side of [-1,1]){
          const start=side>0?.16:-w0,end=side>0?w0:-.16;
          const X=x+L(start,end,.5);
          detail.panel(X,y+.29,l0,end-start,.586,.552,t===0?claret:pearl,stone);
          detail.panel(X,y+.581,l0,end-start-.17,.147,.447,olive,plain);
          for(let i=0;i<27;i++){
            const X0=x+L(start,end,(i+.5)/27);
            const h=.15+hash(i,n+t)*.393;
            detail.panel(X0,y+.53+h*.5,l0,.296,h,.335,i%2?olive:c,plain,0,[0,hash(i,n)*.7,.2*sin(i*2)]);
            if(i%4===2)spray(detail,X0,y+.581,l0,.57,9,i+n*67)
          }
       }
    }
    function shapeFloor(q){
       const r=q.r+q.l, x=q.x,z=q.z,hw=q.w/2+q.l,hd=q.d/2+q.l,y=q.y;
       floor(x,z,2*hw,2*(hd-r),y,.469);
       // The straight centre and eased corners are stepped at the outer
       // edge only, never beneath the actual glazing or paths.
       for(let i=0;i<7;i++){
          const w=hw-r+sqrt(max(0,r*r-(r*(i+.333)/7)**2));
          for(let j of [-1,1])floor(x,z+j*(hd-r+r*(i+.5)/7),2*w,r/7+.028,y,.469)
       }
    }
    shapeFloor(v);
    if(top||n===1){
       const edge=shape(x,z,w+2*l-.621,d+2*l-.621,r+l-.31,5);
       for(let i=0;i<edge.length;i++){
         const p=edge[i],q=edge[(i+1)%edge.length];
         if(i===5&&n===1){
           boundary(detail,p,[a.x+3.5,p[1]],y);boundary(detail,[a.x-3.5,p[1]],q,y)
         }else boundary(detail,p,q,y)
       }
    }
    if(n===0)round(strong,x,y-2.72,z,w+.528,d+.528,2.27,r+.264,0x72675b,stone,5);
 }
 // Signature profiles. The western prow uses fired-clay blades, the tallest
 // building two curving spines, and the bookshop open planted loggias.
 function signature(t,m,mm){
    const a=lots[t],top=a.levels.at(-1),Y=top.y;
    const X=a.x,Z=a.z;
    if(t===1){
      for(let s of [-1,1]){
        const curve=(u,b=0)=>{
           let n=2+u*(a.n-3),y=slabY(n),w=40.9-12*u*u,d=31.1-7.2*u;
           let shift=-2.49*sin(u*PI);
           return [X+shift+s*(w*.5-5.84-4.68*sin(2.7*u)+b),
             y,Z+d*.5+1.799+sin(u*PI)*2.93]
        };
        for(let j=0;j<3;j++){
           const line=Array.from({length:29},(_,k)=>curve(k/28,j*.452));
           let p=line.at(-1),B=s===-1?1.08:.70;
           line.push([p[0]-.71*s,Y+5*B,p[2]-.339],
             [p[0]-s*2.36,Y+9.84*B,p[2]-1.7],[p[0]-s*4.21,Y+12.1*B,p[2]-6.46],
             [p[0]-s*5.04,Y+11.661*B,p[2]-17.16],[X+s*(8.244+j*.358),Y+4.316*B,Z-12.239],
             [X+s*(9+j*.256),Y-.22,Z-12.41]);
           m.pipe(line,j===1?.254:.163,j===1?pearl:brass,j===1?stone:bronze,9,76);
           if(j===1)for(let k=0;k<line.length;k+=3)beacon(...line[k],.61,.168,.85);
           if(j===2)mm.pipe(line.map(([p,y,z])=>[p,y,z+.115]),.067,chalk,lamp,6,76)
        }
        for(let k=2;k<a.n-1;k++){
           let p=curve((k-2)/(a.n-3),.45);
           mm.pole([p[0],p[1]-.21,p[2]],[p[0],p[1]-.21,p[2]-5.34],.162,pearl,stone,8)
        }
        // Tensioned, translucent panels fan out over the garden.
        let wing=[];
        for(let j=0;j<19;j++){
           const u=j/18,k=sin(u*PI),H=Y+5.27+5.108*k*(s<0?1:.657);
           const line=[];
           for(let i=0;i<=7;i++){
             let v=i/7;
             line.push([X+s*(.74+v*(7.5+3.98*k)),H-.64*sin(v*PI)-1.468*v,Z-10.35+u*21.1])
           }
           if(j)for(let i=0;i<7;i++)mm.face(wing[i],wing[i+1],line[i+1],line[i],0xffedd2,linen);
           if(j%3===0)m.pipe(line,.088,brass,bronze,8,14);
           const p=line.at(-1);
           if(j%9===0){
              m.pole([p[0],Y,p[2]],p,.171,brass,bronze);
              bodyAt(p[0],p[2],.373,.373,Y,p[1],'canopy')
           }
           wing=line
        }
      }
    }
    if(t===0||t===2){
      const radius=t===0?4.61:2.774;
      const w=top.w*.82,d=top.d*.74;
      const cap=t===0?0xc68866:0x6e8069;
      round(m,top.x,Y+4.393,top.z,w,d,.439,radius,pearl,stone);
      round(m,top.x,Y+4.808,top.z,w-.14,d-.14,.362,radius,cap,bronze);
      round(m,top.x,Y+4.272,top.z,w-.286,d-.28,.124,radius,0xb1815e,walnut);
      for(let s of [-1,1])for(let b of [-1,1]){
         const x=top.x+s*(w/2-2.17),z=top.z+b*(d/2-1.962);
         m.pole([x,Y,z],[x,Y+4.413,z],.187,brass,bronze);
         bodyAt(x,z,.382,.382,Y,Y+4.409,'column');
         beacon(x,Y+4.08,z)
      }
      bodyAt(top.x,top.z,w,d,Y+4.266,Y+5.17,'roof');
      for(let i=0;i<23;i++){
         let x=top.x+L(-1,1,i/22)*(w/2-2.415);
         mm.panel(x,Y+4.195,top.z,.073,.161,d-2.01,wood,walnut)
      }
      if(t===0){
        for(let k=2;k<a.n-1;k+=3){
           const p=a.levels[k],q=a.levels[min(k+3,a.n-1)];
           for(let j of [-1,1])for(let f=0;f<4;f++){
             const edge=v=>[v.x+j*(v.w/2-v.r+.237-f*.436),v.y-.249,v.door+v.l+.153];
             const u=edge(p),v=edge(q);
             m.pole(u,v,.169,[0xbe7950,0xba805d,0xb6704e,0x915631][f],blade,6);
             if(!f)beacon(...u,.413)
           }
        }
      }
      if(t===2)for(let i=2;i<a.n-1;i++){
         const p=a.levels[i];
         for(let j=0;j<5;j++){
           let x=p.x-(p.w/2-p.r)+.33*j+1.855*(Math.floor(i/3)%2);
           mm.panel(x,p.y+2.14,p.door+.36,.091,4.14,.638,wood,walnut,0,[0,.364,0])
         }
      }
    }
 }


 const directions=[
   ['日落水院','落日水院两层的木栏一直朝向西面。登上它的天台，能望见这一排临山而建的房子。','terrace'],
   ['云瀑山的水','潮湿的空气从海面升高，水珠在迎风坡凝聚。沿着上山的路，可以看到水流时隐时现。','mistLake'],
   ['双莓群岛','看地图时先找西边的五条山岬，再找东边的花状湖湾。连接两地的那道海峡是城市的起点。','lakeGallery10'],
   ['有灯的港湾','入夜以后，船尾的白沫最先隐去。往高处走，去看码头的灯光倒映在水里。','mallSky']
 ];
 function read(t,n){
   const a=lots[t];
   let i=(n*7+t)%directions.length;
   function page(){
     const [name,info,id]=directions[i];
     Trips.pick(a.name+' · '+(n+1)+' 楼',note[t][n]+'<br><br>《'+name+'》　'+String(i+1).padStart(2,'0')+' / 04<br><br>'+info,[
       ['下一张','岛民手绘旅行卡',()=>{i=(i+1)%directions.length;page()},true],
       ['去这里看看','前往「'+name+'」的风景',()=>warpTo(id)],
       ['寄一张明信片','打开邮局',()=>Life9.service('post')],
       ['继续逛','收好手帐',()=>{}]
     ])
   }page()
 }
 function takeSeat(x,y,z,heading,title){
   const s={kind:'salon10',title,pad:false,buttons:[
      ['KeyE','手冲体验',()=>Life9.open('service','cafe'),'main'],['KeyF','留影',()=>Trips.snapshot(title)],['KeyQ','起身',()=>Trips.leave()]
    ],tick(){Trips.status('窗边休息','拖动环顾四周，按 F 留影。')},
    lens(){Trips.camera(x,y+1.243,z,heading+s.pan,clamp(-.145+s.tilt,-1,1),69)}
   };
   return Trips.begin(s)
 }
 function showcase(m,t,j,x,y,z,high=true){
   const c=lots[t].accent;
   if(t===2){bookrack(m,x,y,z,5.03,high?2.662:1.47,45+j*78,!high);return}
   m.panel(x,y+1.42,z-.259,5.14,2.858,.095,c,walnut);
   const n=high?3:2;
   for(let s=0;s<=n;s++){
     const X=x-2.555+5.11*s/n;
     m.panel(X,y+1.407,z,.079,2.816,.627,brass,bronze)
   }
   for(let i=0;i<4;i++){
     const Y=y+.136+i*.886;
     m.panel(x,Y,z,5.13,.093,.6,0xe2c9aa,stone);
     if(!i)continue;
     m.panel(x,Y-.061,z+.237,5.06,.028,.046,creme,lamp);
     for(let h=0;h<n;h++){
        const u=x+(h+.5-n/2)*5.11/n;
        const key=j*168+i*27+h;
        let b=Y-.837;
        if(!t){
          pot(m,u-.293,b,z+.012,(key+1)%3,(key%2?.36:.51),colours[key%12]);
          pot(m,u+.317,b,z+.069,(key)%3,.349,colours[(key+8)%12])
        }else{
          for(let f=0;f<3;f++){
             const k=u+(f-1)*.374,H=.22+.213*hash(key,f);
             const tone=colours[(key+f*2)%11];
             m.panel(k,b+H*.5,z,.285,H,.217,tone,linen,.017);
             m.panel(k,b+H*.576,z+.115,.203,.082,.016,creme,plain);
             m.panel(k,b+H*.576,z+.125,.154,.016,.006,brass,bronze);
             m.hoop(k,b+H+.052,z,.076,.009,brass,bronze,'z',12)
          }
        }
     }
   }
 }
 function cardWall(m,t,s,y,n,width){
   const a=lots[t],x=a.x+s*(width/2+2.78),z=a.z-4.13;
   m.panel(x,y+1.653,z,width+.239,3.3,.461,a.accent,walnut);
   m.panel(x,y+3.207,z+.369,width+.39,.088,1.14,brass,bronze);
   m.panel(x,y+3.149,z+.653,width+.256,.042,.073,creme,lamp);
   if(n===0&&s<0)showcase(m,t,9,x,y,z+.518);
   else framePrint(m,x,y+1.791,z+.268,width-.522,n+t*2+(s<0?1:0));
   bodyAt(x,z+.255,width+.404,1.214,y,y+3.3,'showcase')
 }
 // Three plans form the reusable trade floors. Collision registration and
 // the eye-level detail draw from the very same layout description.
 const suiteModels=new Map();
 function displayLayout(t,j){
    const slide=t===1&&j===2?-.55:0;
    return {
      x1:-5.934+slide,x2:5.784-slide,z1:j===1?-.719:.471,z2:j===2?1.12:.053,
      c1:j===2?verdigris:creme,c2:j===0?0xe3c8ab:0xcaa591,display:j===2?4.68:5.62
    }
 }
 function repeating(t,j,dinner=false){
    let key=dinner?9:t*3+j;
    if(suiteModels.has(key))return suiteModels.get(key);
    const g=new T.Group(),m=model(g,false);
    const l=displayLayout(t,j),{x1,x2,z1,z2}=l;
    m.parent.name='临海客厅 · 室内陈设';
    showcase(m,t,j,x1,0,-4.031);
    club(m,x2,0,z2,l.c2);
    lantern(m,x2,3.807,z2,1.42,.548);
    if(t===0){
       round(m,x1,0,z1,4.22,1.504,.885,.61,0xcfb08d,walnut);
       round(m,x1,.857,z1,4.39,1.618,.126,.656,pearl,stone);
       for(let k=-1;k<=1;k++){
          m.disc(x1+k*1.25,1.031,z1,.532,.092,brass,bronze,28);
          if(k===0)pot(m,x1+k*1.25,1.077,z1,(k+j+1)%4,.686,swatches[(k*3+j+5)%6][1],38)
       }
    }else{
       table(m,x1,0,z1,1.166,.891);
       if(!dinner){
       coffee(m,x1-.432,.892,z1-.581,.5);
       for(let i=-2;i<=2;i++){
          m.panel(x1+.421*i,.918,z1+.264,.374,.049,.329,colours[key+i+2],linen,0,[0,-.148*i,0]);
          m.panel(x1+.421*i,.946,z1+.264,.179,.011,.139,pearl,plain,0,[0,-.148*i,0])
       }
       pot(m,x1+.482,.892,z1-.359,1,.487,claret);
       spray(m,x1+.482,1.369,z1-.359,.472,14,380,olive,true)
       }
    }
    lantern(m,x1,3.807,z1,1.235,.444,brass);
    const d=l.display;
    table(m,x1,0,d,.529,.616);coffee(m,x1+.126,.616,d+.138,.41);
    upholstery(m,x1-1.307,0,d,PI*.47,l.c1,.993);
    upholstery(m,x1+1.307,0,d,-PI*.47,l.c2,.993);
    urn(m,x2+2.184,0,d,1.247,t?verdigris:claret,false);
    m.end();suiteModels.set(key,g);return g
 }
 function liftPortal(m,t,v){
    const a=lots[t],{n,y,h,top}=v;
    const x=a.x,z=a.z+deskZ;
    let height=top?3.757:h-.38;
    round(m,x,y,z-1.98,5.019,3.94,height,.513,0x635347,walnut,3);
    m.panel(x,y+1.397,z,3.204,2.796,.21,brass,bronze);
    m.panel(x,y+1.329,z+.112,2.798,2.661,.062,ink,bronze);
    for(let s of [-1,1]){
      m.panel(x+s*.678,y+1.284,z+.154,1.342,2.571,.035,0x998873,bronze);
      m.panel(x+s*1.41,y+1.426,z+.172,.028,2.69,.029,creme,lamp);
      m.panel(x+s*2.102,y+1.42,z+.047,.123,2.829,.129,brass,bronze)
    }
    m.panel(x+1.78,y+1.328,z+.098,.25,.627,.068,ink,bronze);
    m.panel(x+1.78,y+1.393,z+.14,.112,.112,.019,chalk,lamp,0,[0,0,PI/4]);
    m.panel(x+1.78,y+1.182,z+.14,.096,.096,.019,brass,bronze,0,[0,0,PI/4]);
    m.panel(x,y+3.089,z+.091,3.711,.578,.155,a.accent,walnut);
    letters(m.parent,x,y+3.084,z+.171,'电 梯　'+(n+1)+'F','L I F T   /   '+a.en,2.514);
    bodyAt(x,z-1.893,5.033,4.137,y,y+height,'lift');
    spot(x,y,z+.58,2.535,'乘电梯 · '+a.name+' '+(n+1)+'F',()=>elevator(t,n),1.07)
 }
 function levelInside(t,v){
    const {n,y,h,top}=v,a=lots[t],x=a.x,z=a.z,j=(n+t)%3;
    const show=group(a.name+' · '+(n+1)+'F',root);
    const m=model(show,false),ground=n===0;
    const isPublic=n<2;
    const name=note[t][n];
    // The roof and both public shop floors are visible from outside.
    // Unoccupied high suites keep only the silhouette of the service core.
    if(ground||top||n===1)visibility(show,x,y+2,z,top?148:114);
    else detailCallbacks.push(camera=>{
       let d=camera.position;
       show.visible=abs(d.y-y-1.9)<7.3&&(d.x-x)**2+(d.z-z)**2<53**2
    });
    liftPortal(m,t,v);
    if(!isPublic&&!top){
      let f=repeating(t,j,t===1&&n===21).clone(true);f.position.set(x,y,z);show.add(f);
      const {x1,x2,z1,z2,display}=displayLayout(t,j),X=x+x1,Z=z+display;
      bodyAt(X,z-4.07,5.18,.782,y,y+2.91,'showcase');
      bodyAt(X,z+z1,t===0?4.31:2.103,t===0?1.583:2.103,y,y+1.473,'display');
      bodyAt(x+x2,z+z2,1.292,1.3,y,y+.551,'table');
      for(let s of [-1,1]){
        bodyAt(x+x2,z+z2+s*1.36,2.782,.973,y,y+1.046,'sofa');
        bodyAt(X+s*1.31,Z,.982,.944,y,y+.993,'seat')
      }
      bodyAt(X,Z,.971,.971,y,y+.68,'table');
      bodyAt(x+x2+2.181,Z,.984,.984,y,y+1.174,'vase');
      cardWall(m,t,1,y,n,4.73);
      const Z1=z+z1;
      if(t===0){
        const pair=[['soap','shell'],['tea','jam'],['shell','lamp']][j];
        const buy=retail('ClayStudio'+n,a.name+' · '+name,X,y,Z1,row(pair,1.077,2.5));
        for(let s of [-1,1])spot(X+s*1.25,y,Z1+1.323,1.37,'挑一件手作 · '+name,buy);
        spot(X,y,Z1+1.323,1.034,name,()=>Trips.pick(name,'这些器形和釉色可以在楼下的陶轮上重新搭配。',[
          ['去一楼绘釉','返回陶舍主厅，亲手试试',()=>go(0,0,clay),true],
          ['挑一件手作','看展台上的实物',buy]
        ]))
      }else if(t===1&&n===21){
        spot(X,y,Z1+1.604,2.22,name,retail('SailDining',name,X,y,Z1,row(['meal','juice','cake'],.891,.706)));
        serviceAt(X+1.617,y,Z1+.216,'restaurant','环景餐厅 · 海鲜套餐')
      }else spot(X,y,Z1+1.489,2.22,name,()=>t===1&&n===18?Life9.service('post'):read(t,n));
      spot(X,y,Z-.49,2.062,'临海休息 · '+name,()=>takeSeat(X-1.26,y,Z,PI-.86,name));
      spot(x+x2,y,z+z2+1.982,1.734,'窗边茶座',()=>takeSeat(x+x2,y,z+z2-1.322,PI,name));
      if(t===1&&n===21)for(let s of [-1,1]){
         let u=x+s*5.92;
         for(let b of [-1,1])m.disc(u,y+.777,z+z2+.291*b,.13,.024,pearl,tile,18)
      }
    }else if(top){
      for(let s of [-1,1]){
        const X=x+s*5.342;
        club(m,X,y,z+1.36,s===1?0x95aaa0:creme);
        for(let p of [-1,1]){
          bodyAt(X,z+1.36+p*1.358,2.83,.989,y,y+1.026,'sofa');
          const Z=z+p*6.14;
          urn(m,X+s*3.98,y,Z,1.37,pearl);bodyAt(X+s*3.98,Z,1.107,1.107,y,y+1.118,'vase')
        }
        bodyAt(X,z+1.36,1.383,1.411,y,y+.5,'table');
        spot(X,y,z+3.35,1.984,'屋上茶座 · 休憩',()=>takeSeat(X,y,z+.06,PI,name));
        counter(m,X,y,z-5.97,4.75,a.accent);
        bodyAt(X,z-5.97,4.726,1.134,y,y+1.32,'counter');
        const label=s<0?'露台茶点':'岛上晚餐';
        spot(X,y,z-4.763,2.19,label,retail('Roof'+t+(s<0?'Tea':'Meal'),a.name+' · '+label,X-.38,y,z-5.97,
          row(s<0?['tea','bun','coffee','cake']:['fish','meal','juice','water'])));
        serviceAt(X+1.94,y,z-4.763,s<0?'cafe':'restaurant',s<0?'屋上手冲体验':'屋上海鲜套餐')
      }
      // Continuous safety rail except at the ground and bridge passages.
      const dz=v.d/2-.6+v.z;
      spot(x,y,dz,3.179,'临海全景 · 取景',()=>panorama(t));
      for(let s of [-1,1]){
        const X=x-2.46*s,Z=dz-.418;
        m.disc(X,y+.052,Z,.347,.104,iron,bronze);
        m.disc(X,y+.68,Z,.107,1.316,brass,bronze,12);
        m.pole([X,y+1.36,Z-.205],[X,y+1.42,Z+.29],.179,iron,bronze,15);
        m.pole([X,y+1.411,Z+.18],[X,y+1.438,Z+.323],.188,brass,bronze,15);
        m.pole([X,y+1.44,Z+.313],[X,y+1.447,Z+.337],.144,teal,glaze);
        bodyAt(X,Z,.573,.597,y,y+1.61,'telescope')
      }
      Trips.point('sky'+t+'arc',name,x,y,dz-1.167,PI,-.187,'岚湾里 · '+a.name+' '+(n+1)+'F。望远镜旁能看整个港湾。');
      Trips.shortcuts['sky'+t+'arc']=()=>panorama(t)
    }else{
      lobby(m,t,v);
    }
    m.end()
 }
 function panorama(t){
    const a=lots[t],v=a.levels.at(-1);
    let lens=0;const s={kind:'scope10',title:'岚湾里 · '+a.name,
      buttons:[['KeyC',()=>['放大至 2×','放大至 4×','还原广角'][lens],()=>lens=(lens+1)%3,'main'],
        ['KeyF','拍下风景',()=>Trips.snapshot(a.name+' · 观景台')],['KeyQ','离开',()=>Trips.leave()]],
      enter(){s.pan=t===0?-1.148:-.716},
      tick(){Trips.status(['1×','2×','4×'][lens],'拖动望远镜，沿着海岸寻找地标。')},
      lens(){Trips.camera(a.x,v.y+1.93,v.door+v.l-.818,PI+s.pan,clamp(-.237+s.tilt,-1.12,.68),[60,31,15][lens])}
    };return Trips.begin(s)
 }


 const spectra=[['落霞',0xfd9975],['月光',0xfbe9bb],['深海',0x6fd6e1],['紫藤',0xe5b6f8]];
 const lights=[];
 let aura=0;
 function illuminate(){
    aura=(aura+1)%spectra.length;
    lights.forEach((m,j)=>m.color.set(spectra[(aura+(j===1?1:0))%spectra.length][1]));
    toast('「落雨」 · '+spectra[aura][0])
 }
 function mobile(x,y,z,h){
    const top=y+h-.505;
    const rootM=group('风帆会馆 · 光之雨',root,x,top,z);
    visibility(rootM,x,y+2,z,94);
    let ring=model(rootM,false);
    ring.disc(0,-.094,0,2.739,.149,wood,walnut,70);
    for(let i=0;i<7;i++){
       ring.hoop(0,-.183,0,.285+i*.395,.045,i%2?ink:brass,bronze,'y',62)
    }
    for(let i=0;i<2;i++){
       let mat=new T.MeshBasicMaterial({color:spectra[i][1],side:T.DoubleSide});
       lights.push(mat)
    }
    for(let k=0;k<138;k++){
       const u=k/137,j=k%2,r=.419+sqrt(u)*2.079,a=u*27.38+j*PI;
       const X=r*cos(a),Z=r*sin(a),L=1.338+.754*sin(2*a+.917)+.36*sin(r)+.798*(1-u);

       ring.pole([X,-.178,Z],[X,-L,Z],.0054,0xb89961,bronze,4);
       ring.disc(X,-L,Z,.042,.134,brass,bronze,7);
       const R=[.21,a,.146+.34*sin(a)];
       const len=.19+.151*hash(k,123);
       ring.bulb(X,-L-len,Z,.058,len,.086,k%4?chalk:teal,k%4?lights[j]:bronze,R);

    }
    ring.end()
 }
 function islandTable(m,t,x,y,z,seed,stock=false){
    round(m,x,y,z,3.256,1.218,.913,.523,0xc0ac95,stone);
    round(m,x,y+.855,z,3.411,1.314,.118,.578,wood,walnut);
    round(m,x,y+.952,z,3.397,1.294,.069,.567,brass,bronze);
    if(!stock)for(let k=0;k<4;k++){
       const X=x+k*.756-1.121,H=.14*(k%3),Y=y+1.021+H;
       if(H)m.disc(X,Y-.5*H,z,.349,H,pearl,stone,24);
       if(!t)pot(m,X,Y,z,k,.377,swatches[(seed+k)%6][1],22);
       else if(t===1){
          const c=colours[(k+seed)%11];
          for(let h=0;h<1+(k%3);h++){
            const x=X+.176*(h-.5*(k%3)),Z=z+.278*(h%2);
            m.disc(x,Y+.239,Z,.124,.461,c,glaze,14);
            m.disc(x,Y+.375,Z,.126,.052,creme,stone,16);
            m.disc(x,Y+.51,Z,.072,.096,brass,bronze,16);
            m.disc(x,Y+.594,Z,.041,.077,wood,walnut,12);
            m.panel(x,Y+.227,Z+.124,.177,.124,.012,pearl,plain);
            m.panel(x,Y+.227,Z+.133,.107,.023,.008,brass,bronze)
          }
       }else{
          for(let i=0;i<=2;i++){
             const angle=.141*sin(seed+i);
             m.panel(X,Y+.041+.077*i,z,.531,.071,.384,colours[(seed+k+i)%12],linen,0,[0,angle,0]);
             m.panel(X,Y+.041+.077*i,z+.012,.502,.055,.368,pearl,plain,0,[0,angle,0])
          }
       }
       m.panel(X,Y+.067,z+.47,.217,.132,.018,0x47595c,bronze,.006,[-.26,0,0]);
       m.panel(X,Y+.079,z+.493,.144,.026,.008,pearl,plain,0,[-.26,0,0])
    }
    bodyAt(x,z,3.278,1.28,y,y+1.271,'showcase')
 }
 function lobby(m,t,v){
   const {n,y,h,w,d,door}=v,a=lots[t],x=a.x,z=a.z;
   const ground=n===0;
   const h0=h-.508;
   const woodC=t===0?claret:t===1?0x846148:0x5d634a;
   const X=x+6.27,Z=z+3.08;
   const base=['陶舍手作礼','海岛度假衫','纸品与明信片'][t],code=a.key+'F'+(n+1);
   const keys=[['shell','jam','soap','tea'],['breeze','orchid','grove'],['postcard','shell','lamp','tea']][t];
   const buy=retail(code+'Desk',a.name+' · '+base,X-.37,y,Z,row(keys,1.057,t===1?1.229:.917));
   counter(m,X,y,Z,5.1,a.accent);bodyAt(X,Z,5.054,1.184,y,y+1.111,'counter');
   letters(m.parent,X+.13,y+.58,Z+.555,a.name,a.en,2.02);
   spot(X-.37,y,Z+1.21,2.406,(ground?'选购 · ':'二层展台 · ')+base,buy);
   if(t===2)spot(X+2.05,y,Z+1.164,1.157,'寄一张明信片',()=>Life9.service('post'));
   if(t===0)serviceAt(X+2.05,y,Z+1.164,'craft','手作体验');
   for(let s of [-1,1]){
      cardWall(m,t,s,y,n+(s>0?t:0),6.27);
      let X=x+s*(w/2-5.021);
      const back=z-d/2+4.219;
      for(let k of [back,z+.24,door-4.15]){
        m.disc(X,y+h0/2,k,.344,h0,0x8a8067,walnut,16);
        m.disc(X,y+.292,k,.452,.581,brass,bronze,21);
        m.disc(X,y+h0-.428,k,.458,.265,brass,bronze,24);
        for(let j=0;j<14;j++){
           const a=(j/14)*TAU;
           m.disc(X+.344*cos(a),y+h0/2,k+.344*sin(a),.023,h0-.33,j%7===0?pearl:0xb39a74,j%7===0?lamp:walnut,5)
        }
        spin(m,X,y+h0-.382,k,[[.362,0],[.562,.104],[.843,.233],[1.249,.389]],0x9b7b56,walnut,24);
        bodyAt(X,k,.759,.76,y,y+h0,'column')
      }
      for(let p of [1,-1]){
        let U=x+s*(w/2-4.787),V=z+p*d*.223;
        club(m,U,y,V,t===2?0xbba682:t===1?creme:0xba7c62);
        for(let f of [-1,1])bodyAt(U,V+f*1.36,2.824,.981,y,y+1.052,'sofa');
        bodyAt(U,V,1.348,1.348,y,y+.51,'table');
        lantern(m,U,y+h0,V,h0-2.416,.748,s>0?brass:teal);
        spot(U,y,V+2.058,1.92,'窗边客厅 · 坐下',()=>takeSeat(U,y,V-1.316,PI,a.name))
      }
      const xx=x+s*6.73, zz=z+min(10.279,d*.306);
      islandTable(m,t,xx,y,zz,0,true);
      const goods=(s<0?[['glass','salt','wood','oil'],['sun','goggles','socks'],['postcard','lens','lamp']]:
        [['soap','flowers','shell'],['soap','tea','towel','lamp'],['postcard','jam','flowers','shell']])[t];
      const title=(s<0?['手工材料','海岬装备','旅行纪念']:['陶舍伴手礼','香氛与织物','海岛礼物'])[t];
      spot(xx,y,zz+1.227,1.942,title,retail(code+(s<0?'West':'East'),a.name+' · '+title,xx,y,zz,row(goods,1.021,.761)));
      const U=x+s*6.2;
      showcase(m,t,n,U,y,back);bodyAt(U,back,5.13,.69,y,y+2.997,'showcase');
      const B=x+s*(w/2-2.26);
      for(let k of [-2,-1,0,1,2]){
         const Z=z+k*4.296;
         let c=k%2!==0?olive:0x765237;
         urn(m,B,y,Z,k===0?1.57:1.097,c,false);
         bodyAt(B,Z,1.067,1.067,y,y+1.123,'vase')
      }
      for(let k of [-1,1]){
        const U=x+s*9.92,V=z+.286*d*k;
        round(m,U,y,V,2.43,2.417,.322,.74,pearl,stone);
        m.disc(U,y+.329,V,.976,.031,brass,bronze,32);
        if(t===2){
           urn(m,U,y+.362,V,1.796,verdigris,true);
        }else if(!t)pot(m,U,y+.357,V,(n+(s>0?1:0)+(k>0?2:0))%4,1.261,swatches[(k+3*s+6)%6][1],34);
        else{
           for(let i=0;i<6;i++){
              const a=TAU*i/6;
              m.hoop(U+.288*cos(a),y+1.26+i*.198,V+.36*sin(a),.766,.052,i%2?brass:a%3?teal:pearl,bronze,i%2?'z':'x',28)
           }
        }
        bodyAt(U,V,2.147,2.143,y,y+2.288,'plinth')
      }
      for(let k=0;k<9;k++){
         const X=x+s*(3.32+k*1.534);
         m.panel(X,y+h0-.094,z,.158,.159,d-4.022,woodC,walnut);
         if(k%2===0)m.panel(X+.087,y+h0-.123,z,.039,.079,d-5.19,creme,lamp)
      }
      m.panel(x+s*3.33,y+.003,z+3.149,.102,.006,d-4.78,brass,bronze)
   }
   if(ground&&t===0){
     const X=x-6,Z=z+3.7;
     m.disc(X,y+.382,Z,.678,.764,wood,walnut,38);
     m.disc(X,y+.812,Z,1.368,.114,pearl,stone,48);
     m.disc(X,y+.892,Z,1.146,.069,iron,bronze,48);
     bodyAt(X,Z,2.284,2.18,y,y+1.332,'turntable');
     spot(X,y,Z+1.31,2.08,'亲手绘釉 · 选器形和釉色',clay,1.02);
     letters(m.parent,X,y+.47,Z+.704,'岩 汀　绘 釉','P O T T E R Y',1.69)
   }else{
     const X=x-6,Z=z+3.633;
     const merch=!ground&&t!==2;
     islandTable(m,t,X,y,Z,n*3,merch);
     spot(X,y,Z+1.175,2.149,ground&&t===1?'拨动灯光 · 落雨':t===2?'旅行手账 · 翻阅':'挑选纪念品',
       merch?retail(code+'Souvenir',a.name+' · 纪念品',X,y,Z,row(['postcard','shell','jam','flowers'],1.021,.761)):
         t===2?()=>read(t,n):illuminate)
   }
   if(ground&&t===1)mobile(x,y,z+7.42,h);
   else for(let j=-1;j<=1;j++){
     lantern(m,x+j*1.485,y+h0,z+5.179,h0-3.528+sin(j*3.8)*.519,.629,brass)
   }
   for(let i=-2;i<=2;i++)lantern(m,X+i*.938,y+h0,Z-.136,h0-2.694+.133*sin(i+1),.279);
   // Continuous coving and a recessed matt at each threshold.
   round(m,x,y+.002,z+7.927,5.67,8.62,.016,2.626,t===0?0xceaa8c:t===2?0x6d8179:0x7e9a98,linen);
   for(let i=0;i<4;i++){
      m.hoop(x,y+.025,z+7.978,1.657+i*.163,.018,creme,linen,'y',48)
   }
   m.panel(x,y+.011,door-.44,5.669,.021,2.489,0x423f36,linen);
   for(let s of [-1,1]){
      urn(m,x+s*4.345,y,door-1.68,1.257,a.accent);
      bodyAt(x+s*4.345,door-1.68,1.024,1.024,y,y+1.141,'vase')
   }
 }
 function towers(){
    for(const [t,a] of lots.entries()){
       a.levels=Array.from({length:a.n},(_,k)=>proportions(t,k));
       const x=a.x,z=a.z,top=a.levels.at(-1).y;
       const gl=tag(a.name+' · 退台',x,top/2,z,1610,root);
       const shade=tag(a.name+' · 窗槛',x,top/2,z,258,root,true);
       const skyline=tag(a.name+' · 帷幕',x,top/2,z,1610,root,false);
       for(const v of a.levels){
          facade(t,v,gl,shade,skyline);levelInside(t,v)
       }
       signature(t,gl,shade);
       gl.end();shade.end();skyline.end();
       Trips.point(a.key,a.name,x,level,a.levels[0].door+4.035,0,.114,
          ['从正门进一楼左手边的转盘绘釉，电梯直上三十一层。','门厅有灯光作品「落雨」，从三十六层看海。','取一本旅行手帐，登上十八层的屋上花园。'][t])
    }
    Trips.point('glaze10','岩汀 · 陶轮',lots[0].x-6,level,lots[0].z+5.748,0,-.161,'在转盘前选器形、釉色、花纹，给作品拍张相片。');
    Trips.shortcuts.glaze10=clay
 }

 towers();

 const saplings=[],axis=-94.07,canal=[];
 const shore=[[-411,-97],[-397,-92],[-377,-87],[-373,-82.8],[-371.84,-72.9],[-368,-67],[-358,-59],[-350,-53],
    [-339,-47],[-327,-42],[-317,-41],[-301,-44],[-285,-41],[-271,-39],[-260,-42],[-239,-49],[-228,-51],[-221,-54]];
 function quay(){
   const m=tag('岚湾里 · 白砂石埠',-318,1,-81,1530,root),detail=tag('潮水刻度',-318,1,-81,251,root);
   const y=level-.011;
   const front=shore.map(([x,z])=>new T.Vector2(x,z));
   const back=[[-221,-83],[-228,-95],[-238,-105],[-238,-137],[-252,-147],[-387,-148],[-406,-142],[-411,-126]];
   const hull=front.concat(back.map(([x,z])=>new T.Vector2(x,z)));
   const tri=T.ShapeUtils.triangulateShape(hull,[]);
   for(let [a,b,c] of tri){
      const p=i=>[hull[i].x,y,hull[i].y];
      m.face(p(a),p(c),p(b),p(b),0xe5d8c1,tile);
   }
   for(let j=1;j<shore.length;j++){
      const [X,Z]=shore[j-1],[U,V]=shore[j];
      const n=Math.round((U-X)*1.12);
      for(let i=0;i<n;i++){
        let x=L(X,U,(i+.5)/n),z=L(Z,V,(i+.5)/n);
        let backZ=x> -238?max(-104,-105+(x+238)*1.283):x< -406?-123:-124;
        floor(x,(z+backZ)/2,(U-X)/n+.069,z-backZ+.07,y,.471)
      }
   }
   for(let i=0;i<hull.length;i++){
     const p=hull[i],q=hull[(i+1)%hull.length],a=[p.x,p.y],b=[q.x,q.y];
     segment(m,a,b,-.89,2.652,.57,0xbaab92,stone);
     segment(m,a,b,1.057,.517,.316,pearl,stone);
     segment(m,a,b,y-.22,.218,.853,0x97785d,walnut);
     segment(detail,a,b,y-.146,.05,.867,pearl,lamp);
     if(i>=shore.length-1)continue;
     const dx=b[0]-a[0],dz=b[1]-a[1],r=hypot(dx,dz);
     const point=(u,d)=>[a[0]+dx*u+dz*d/r,a[1]+dz*u-dx*d/r];
     for(let l of [.51,.719,4.876,5.11]){
       segment(detail,point(-.02,l),point(1.02,l),y,.013,.092,l===.719?brass:0x887257,l===.719?bronze:tile)
     }
     // The broad seaward steps are also the way out of the water.
     if([8,10,14].includes(i)){
       let lo=clamp(.5-3/r,.07,.47),hi=1-lo;
       boundary(detail,a,point(lo,0),y);boundary(detail,point(hi,0),b,y);
       for(let k=1;k<=16;k++){
         let z=-.22-.383*k,Y=y-k*.184;
         const l=point(lo,z),u=point(hi,z);
         segment(m,l,u,Y-.211,.209,.41,0xae8c68,walnut);
         segment(detail,point(lo,z-.165),point(hi,z-.165),Y-.041,.043,.033,brass,bronze);
         railBody(l,u,.391,Y-.206,Y,'slab')
       }
       for(let u of [lo,hi]){
         const a=point(u,-.284),b=point(u,-6.413);
         detail.pole([a[0],y+1,a[1]],[b[0],y-1.93,b[1]],.052,brass,bronze,9);
         for(let k=0;k<=4;k++){
            const p=point(u,-.284-1.522*k);
            detail.disc(p[0],y+.339-k*.735,p[1],.052,1.244,iron,bronze,8);
            if(k>0){
               let v=point(u,-.284-1.522*(k-1));
               railBody(v,p,.099,y-.735*k-.32,y-.735*k+1.71)
            }
         }
       }
     }else if(i!==16)boundary(detail,a,b,y);
     const n=Math.max(1,Math.floor(r/5.93));
     for(let j=0;j<n;j++){
        const [x,z]=point(j/n,.668);
        if([8,10,14,16].includes(i)&&j)continue;
        detail.disc(x,y+.397,z,.134,.777,iron,bronze,10);
        detail.disc(x,y+.893,z,.137,.276,chalk,lamp,13);
        detail.disc(x,y+1.046,z,.16,.054,brass,bronze,12);
        bodyAt(x,z,.28,.28,y,y+1.077,'lamp');beacon(x,y+.931,z,.484,.18,.72);Finish10.light(x,z,2.73,.974)
     }
   }
   m.end();detail.end()
 }
 // Cuts into the upper rail face line up with the entrance courts, lift
 // approaches, and two open flights both visible from the shopping street.
 function promenade(){
    const m=tag('空中市廊 · 连续的步道',-322,6,-99,1098,root),q=tag('空中市廊 · 锁边与梯灯',-322,6,-99,207,root);
    const x0=-397,x1=-252,width=5.76,h=bridgeY,z=axis;
    const north=z-width/2,south=z+width/2;
    round(m,(x0+x1)/2,h-.599,z,x1-x0,width,.588,.544,pearl,stone,3);
    q.panel((x0+x1)/2,h-.019,z,x1-x0-.19,.033,width-.094,0xb48965,walnut);
    floor((x0+x1)/2,z,x1-x0,width,h,.58);
    for(let r of [-1,1]){
       q.panel((x0+x1)/2,h-.451,z+r*width/2,x1-x0-.026,.129,.034,brass,bronze);
       q.panel((x0+x1)/2,h-.254,z+r*width/2,x1-x0-.09,.039,.037,pearl,lamp)
    }
    for(let x of [x0+.083,x1-.083])boundary(q,[x,north],[x,south],h);
    let p=x0+.083;
    for(let a of lots){
       const u=a.x,to=a.levels[1].door+1.493;
       boundary(q,[p,north],[u-3.5,north],h);
       const dd=north-to+.167;
       m.panel(u,h-.297,north-.5*dd,7.13,.589,dd,pearl,stone);
       q.panel(u,h-.008,north-.5*dd,6.925,.021,dd,0xb48965,walnut);
       floor(u,north-.5*dd,7.12,dd,h,.598);
       for(let s of [-1,1]){
         boundary(q,[u+s*3.5,north],[u+s*3.5,to],h);
         let X=u+s*5.37;
         for(let v of [to,north+.748]){
            if(v===to&&dd<4.18)continue;
            pier(X,v,h,1.126,pearl)
         }
         for(let d of [north+.926,south-.983])q.disc(u+s*3.114,h-.631,d,.175,.068,pearl,lamp,18);
       }
       m.panel(u,h-.743,south+.081,11.228,1.147,.238,iron,bronze,.05);
       q.panel(u,h-.194,south+.21,11.113,.038,.039,brass,bronze);
       q.panel(u,h-1.285,south+.21,11.113,.063,.039,brass,bronze);
       letters(q.parent,u,h-.739,south+.223,a.name,a.en,4.813);
       p=u+3.5
    }
    boundary(q,[p,north],[x1-.083,north],h);
    function pier(x,z,H,k=1,c=0xb7a082){
       const mid=level+1.062;
       m.disc(x,(h+level)*.5-.279,z,.334*k,h-level-.55,c,stone,20);
       q.disc(x,level+.39,z,.415*k,.768,brass,bronze,18);
       for(let s of [-1,1]){
          m.pole([x,H-3.448,z],[x+s*1.672,H-.586,z],.189*k,c,stone,11);
          q.pole([x+s*.215,H-3.492,z+.152],[x+s*1.87,H-.617,z+.154],.038,brass,bronze)
       }
       bodyAt(x,z,.756,.756,level,H-.552,'column');
       beacon(x,H-1.31,z,.552)
    }
    for(let x of [-394,-361,-343,-313,-296,-255])pier(x,z,h);
    const steps=[-368,-282],half=2.014;
    p=x0+.083;
    for(let x of steps){
      boundary(q,[p,south],[x-half,south],h);
      const n=36,run=.351,up=(h-level)/n,to=south+run*n;
      for(let k=0;k<n;k++){
         const Z=south+run*(k+.5),Y=h-up*k;
         m.panel(x,Y-.172,Z,2*half+.086,.344,run+.011,pearl,stone);
         q.panel(x,Y-.021,Z+.018,2*half+.111,.058,run-.013,0xa58865,walnut);
         q.panel(x,Y-.051,Z+run*.529,2*half-.178,.032,.028,k%3?brass:pearl,k%3?bronze:lamp);
         floor(x,Z,half*2+.14,run+.013,Y,.344)
      }
      for(let s of [-1,1]){
        let X=x+s*half;
        const top=[X,h+1.211,south],bottom=[X,level+1.21,to];
        q.pole(top,bottom,.061,brass,bronze);
        for(let i=0;i<12;i++){
           const y1=h-i*3*up,y2=y1-3*up,z1=south+i*3*run,z2=z1+3*run;
           q.face([X,y1,z1],[X,y1+1.21,z1],[X,y2+1.21,z2],[X,y2,z2],0x87aaa7,lowE);
           q.pole([X,y1-.154,z1],[X,y1+1.21,z1],.045,brass,bronze,8);
           railBody([X,z1],[X,z2],.119,y2-.26,y1+1.237,'rail')
        }
        m.pole([X,h-.431,south],[X,level-.314,to],.21,iron,bronze);
        q.pole([X+s*.217,h-.519,south],[X+s*.217,level-.44,to],.055,creme,lamp);
      }
      p=x+half
    }
    boundary(q,[p,south],[x1-.083,south],h);
    // A fluted roof set upon arborescent posts. Its ribs and fascia follow
    // the same cubic profile, so light washes over the underside continuously.
    const f=(x,u)=>[x,13.071+1.241*sin((x+400)*.107)+.741*cos(u*3.051+sin(x*.118))+.098*u,
                       z+5.16*u];
    const count=157,endX=x1+3,begX=x0-3;
    for(let i=0;i<=count;i++){
       const x=L(begX,endX,i/count),u=L(begX,endX,(i-1)/count);
       let rib=[];
       for(let k=0;k<=11;k++){
         const j=L(-1,1,k/11),l=L(-1,1,(k-1)/11);
         if(i&&k){
            const a=f(u,l),b=f(x,l),c=f(x,j),d=f(u,j);
            m.face(a,b,c,d,i%13<3?0x86b4b1:pearl,i%13<3?lowE:linen);
            if(k===11||k===1){
               let B=k===1?a:d,C=k===1?b:c;
               m.face(B,C,[C[0],C[1]-.325,C[2]],[B[0],B[1]-.325,B[2]],pearl,stone);
               q.pole([B[0],B[1]-.329,B[2]],[C[0],C[1]-.329,C[2]],.046,brass,bronze,6)
            }
         }
         let p=f(x,j);p[1]-=.095;rib.push(p)
       }
       if(i%2===0)q.pipe(rib,.076,wood,walnut,6,11);
       if(i%13===5){
         for(let s of [-1,1]){
            if(s<0&&lots.some(a=>abs(a.x-x)<3.46)||s>0&&steps.some(u=>abs(u-x)<2.37))continue;
            const u=s*.419,b=f(x,u);
            m.pole([x,h,b[2]],b,.088,brass,bronze);
            bodyAt(x,b[2],.194,.194,h,b[1],'post');
            beacon(x,b[1]-.2,b[2],.38,.124);
            for(let d of [-1,1])m.pole([x,b[1]-.813,b[2]],f(x+d*1.64,u+s*.272),.068,brass,bronze)
         }
       }
       if(i){
          const y0=min(...rib.map(q=>q[1]));
          if(y0>h+2.185)bodyAt(.5*(x+u),z,x-u+.023,10.33,y0,y0+.42,'shade')
       }
    }
    // Keep both entrances to the sky promenade legible at backlighting.
    for(let x of [-368,-282]){
       for(let s of [-1,1]){
          const X=x+2.648*s,Z=south+13.133;
          q.panel(X,level+1.151,Z,.319,2.29,.333,ink,bronze);
          q.panel(X,level+1.9,Z,1.316,.373,.354,teal,walnut);
          letters(q.parent,X,level+1.917,Z+.181,'二 楼','↑   S K Y W A L K',1.237);
          bodyAt(X,Z,.337,.337,level,level+2.326,'lamp')
       }
    }
    m.end();q.end()
 }


 const link=[[-219,4.33],[-219,-3.2],[-220.21,-9.48],[-225.4,-17.25],[-227.34,-25.28],
   [-226.03,-35.24],[-224.77,-44.268],[-224.39,-51.67],[-224.4,-55.69]];
 function lagoonWalk(){
    const groupA=group('拂水桥 · 接落日水院',root),m=model(groupA);
    const close=tag('拂水桥 · 扶手与地灯',-223,2,-24,114,root);
    const curve=new T.CatmullRomCurve3(link.map(([x,z])=>new V(x,level,z)));
    const N=86,ps=curve.getSpacedPoints(N);
    const half=2.186,at=(j,d,h)=>{
       const p=ps[j],T=curve.getTangentAt(j/N);
       return [p.x+d*T.z,h,p.z-d*T.x]
    };
    for(let j=1;j<=N;j++){
       const a=ps[j-1],b=ps[j];
       const h=level+.131-.08*S(.23,.82,j/N),Z=.5*(a.z+b.z);
       const old=level+.131-.08*S(.23,.82,(j-1)/N);
       const Y=Z>1?1.966:h,b0=h-.43;
       const A=at(j-1,-half,old),B=at(j,-half,h),C=at(j,half,h),D=at(j-1,half,old);
       m.face(A,B,C,D,0xae8057,walnut);
       m.face(at(j,half,b0),at(j,-half,b0),at(j-1,-half,b0),at(j-1,half,b0),iron,walnut);
       floor((a.x+b.x)/2,Z,half*2+.008,hypot(b.x-a.x,b.z-a.z)+.218,Y,.423,Math.atan2(b.x-a.x,b.z-a.z)/rad);
       if(j%3===0)canal.push([b.x,b.z]);
       close.pole(at(j,-half+.14,h),at(j,half-.14,h),.017,0x7e5635,walnut,5);
       for(let s of [-1,1]){
          const d=half*s;
          m.face(at(j-1,d,old),at(j,d,h),at(j,d,b0),at(j-1,d,b0),iron,bronze);
          if(j<6||j>N-4)continue;
          const p=at(j-1,d*.951,old),q=at(j,d*.951,h);
          railBody([p[0],p[2]],[q[0],q[2]],.093,h-.086,h+1.135,'rail');
          m.pole(at(j-1,d*.95,old+1.067),at(j,d*.95,h+1.067),.073,wood,walnut,7);
          for(let k=1;k<5;k++)close.pole(at(j-1,d*.953,old+.209*k),at(j,d*.953,h+.209*k),.012,pearl,bronze,5);
          if(j%4===2){
             close.pole(at(j,d*.95,h-.42),at(j,d*.95,h+1.237),.071,brass,bronze,8);
             close.pole(at(j,d*.95,h+1.064),at(j,d*.95,h+1.201),.094,chalk,lamp,10)
          }
          if(j%8===2){
             const p=at(j,d*.95,-1.68);
             m.pole(p,at(j,d*.95,h+.121),.171,0x574232,walnut,10);
             m.pole(at(j,d*.95,.591),at(j,d*.95,.924),.187,iron,bronze,10);
             beacon(p[0],h+1.109,p[2],.316,.182,.7)
          }
       }
    }
    for(let [j,s] of [[19,-1],[46,1],[69,-1]]){
       const [x,y,z]=at(j,s*(half+.182),level+.103);
       m.disc(x,y+1.361,z,.072,3.138,iron,bronze,8);
       m.disc(x,y+2.97,z,.368,.414,brass,bronze,15);
       m.disc(x,y+2.951,z,.367,.268,chalk,lamp,15);
       beacon(x,y+2.92,z,.684,.13,.949)
    }
    m.end();close.end();visibility(groupA,-223,2,-22,896);
    Trips.point('coveBridge','拂水桥',-226.037,1.92,-35.236,0,.079,'沿着拂水桥去岚湾里，另一头可到落日水院与山居。')
 }
 const stores=[
  {id:'coffee10',title:'岸 屿　咖 啡',name:'岸屿咖啡',sub:'R O A S T E R Y',x:-345,z:-75.93,w:20.43,d:11.486,theme:0x4c6254,shop:'cafe',products:'咖啡与茶饮'},
  {id:'bread10',title:'山 风　烘 焙',name:'山风烘焙',sub:'P Â T I S S E R I E',x:-306,z:-67.31,w:23.584,d:13.375,theme:0x9c5037,shop:'bakery',products:'现烤面包和甜点'},
  {id:'bloom10',title:'潮 生　花 室',name:'潮生花室',sub:'B O T A N I Q U E',x:-259,z:-68.076,w:20.975,d:12.377,theme:0x2d5c53,shop:'florist',products:'花束和岛上伴手礼'}
 ];
 function biscuit(m,x,y,z,j){
    m.disc(x,y+.023,z,.208,.021,0xd8c4a8,glaze,21);
    if(j%3===0){
      m.disc(x,y+.084,z,.152,.103,0xe88645,glaze,23);
      m.disc(x,y+.143,z,.149,.025,0xfeecc2,glaze,23);
      m.disc(x,y+.159,z,.126,.013,0xb33f3f,glaze,23);
      for(let i=0;i<9;i++){
        m.bulb(x+.127*cos(.698*i),y+.177,z+.127*sin(.698*i),.022,.024,.022,pearl,plain)
      }
      m.bulb(x+.01,y+.188,z+.014,.036,.039,.036,claret,glaze)
    }else if(j%3===1){
      for(let n=-3;n<=3;n++){
        const a=n*.454;
        m.bulb(x+.12*sin(a),y+.083,z+.17*cos(a)-.091,.065,.066-.009*abs(n),.084-.013*abs(n),n%2?0xdc924a:0xba6b29,plain,[0,a,0])
      }
    }else{
      m.bulb(x,y+.135,z,.182,.096,.113,0xcd8143,glaze);
      for(let k=-1;k<=1;k++)m.bulb(x+k*.075,y+.228-.025*abs(k),z,.024,.006,.063,creme,plain,[0,-.45,.282*k])
    }
 }
 function till(m,x,y,z,j,c){
    const w=3.583;
    counter(m,x,y,z,4.18,c);
    const Z=z-1.806;
    if(j===0){
       m.panel(x,y+.542,Z,5.95,1.084,1.235,0x73442c,walnut,.086);
       m.panel(x,y+1.053,Z,6.014,.114,1.256,pearl,tile,.038);
       round(m,x,y+1.118,Z,1.796,.829,.122,.129,iron,bronze,5);
       m.panel(x,y+1.548,Z-.19,1.694,.634,.387,teal,bronze,.133);
       m.panel(x,y+1.877,Z,1.766,.163,.794,iron,bronze,.079);
       m.panel(x,y+1.825,Z+.431,1.614,.104,.089,brass,bronze,.033);
       for(let k=-2;k<=2;k++){
          m.disc(x+k*.303,y+1.73,Z+.197,.077,.21,iron,bronze,11);
          m.pole([x+k*.296,y+1.659,Z+.196],[x+k*.297+.031,y+1.674,Z+.438],.029,0x382526,walnut,9);
          coffee(m,x+k*.294,y+1.231,Z+.23,-.634)
       }
       for(let s of [-1,1]){
          for(let k=-1;k<=1;k++){
            let X=x+s*(1.747+.434*k);
            m.disc(X,y+1.367,Z,.152,.493,0x54392c,glaze,14);
            m.disc(X,y+1.372,Z,.158,.209,ash,stone,14);
            m.disc(X,y+1.673,Z,.119,.091,brass,bronze,14)
          }
       }
    }
    bodyAt(x,z,4.26,1.18,y,y+1.296,'counter');
    if(!j)bodyAt(x,Z,6.048,1.29,y,y+1.689,'kitchen')
 }

 // Street-level names share a typographic scale, but the three businesses
 // have separate sections, rooflines and workspaces.
 function canopy(m,x,y,z,span,depth,colour,dir=-1){
    const point=(u,l)=>[x+u*span,y-.44*l-.16*sin(PI*l),z+dir*l*depth];
    for(let i=0;i<17;i++){
       const s=i/17-.5,e=(i+1)/17-.5,c=i%2?colour:pearl;
       for(let j=1;j<=5;j++){
          const p=(j-1)/5,q=j/5;
          m.face(point(s,p),point(e,p),point(e,q),point(s,q),c,linen)
       }
       const a=point(s,1),b=point(e,1);
       m.face(a,b,[b[0],b[1]-.214,b[2]],[a[0],a[1]-.214,a[2]],c,linen)
    }
    for(let side of [-1,1]){
       m.pole(point(side*.5,1),point(side*.5,0),.029,brass,bronze);
       const p=point(side*.5,0);p[1]-=1.129;
       m.pole(p,point(side*.5,1),.038,brass,bronze,8)
    }
    m.pole(point(.5,1),point(-.5,1),.039,brass,bronze)
 }
 function curvedScreen(m,x,z,y,w,d,h,r,colour,storey,closed=true){
   const pts=shape(x,z,w,d,r,6);
   for(let i=0;i<pts.length;i++){
     const p=pts[i],q=pts[(i+1)%pts.length];
     let n=Math.ceil(hypot(p[0]-q[0],p[1]-q[1])/1.93);
     m.face([q[0],y,q[1]],[p[0],y,p[1]],[p[0],y+h,p[1]],[q[0],y+h,q[1]],0x98c4c4,lowE);
     if(closed)railBody(p,q,.077,y-.021,y+h,'glazing');
     segment(m,p,q,y,.167,.121,brass,bronze);
     segment(m,p,q,y+h-.18,.167,.129,iron,bronze);
     for(let k=0;k<n;k++){
       const X=L(p[0],q[0],k/n),Z=L(p[1],q[1],k/n);
       m.panel(X,y+h/2,Z,.094,h,.131,colour,bronze);
       if((k+storey+i)%4===0)beacon(X,y+h*.667,Z,.568,.153,.73)
     }
   }
 }
 function coffeeHouse(m,q,b,top){
    const {x,z,w,d,theme}=b,h=top+.386;
    // The terrace is an outdoor roasting workshop with a north-facing
    // lightweight vault. Access is by the exterior stair on the west side.
    round(m,x,h-.068,z,w+3.183,d+2.883,.079,4.06,0xb18b65,walnut,5);
    floor(x,z,w+2.994,d+2.793,h,.29);
    const edge=shape(x,z,w+2.554,d+2.125,4.18,6);
    for(let i=0;i<edge.length;i++){
       const p=edge[i],q1=edge[(i+1)%edge.length];
       if(i===13){
         boundary(q,[p[0],z+.193],q1,h)
       }else if(i<10||i>13)boundary(q,p,q1,h)
    }
    const X=x-w/2-2.987,finish=z+2.43,
          run=.356,steps=32,rise=(h-level)/steps,start=finish-steps*run;
    for(let k=1;k<=steps;k++){
       const Y=level+rise*k,Z=start+run*(k-.5);
       m.panel(X,Y-.161,Z,2.716,.323,run+.022,pearl,stone);
       q.panel(X,Y-.036,Z-.023,2.76,.079,run-.039,wood,walnut);
       q.panel(X,Y-.069,Z-.202,2.656,.035,.023,k%4?brass:creme,k%4?bronze:lamp);
       floor(X,Z,2.703,run+.016,Y,.331);
    }
    for(let side of [-1,1]){
       let U=X+side*1.37;
       m.pole([U,level-.229,start],[U,h-.241,finish],.211,0x5e5a49,bronze);
       q.pole([U,level+1.139,start],[U,h+1.139,finish],.052,brass,bronze);
       for(let j=0;j<8;j++){
          const Y=level+4*rise*j,Z=start+4*run*j;
          q.pole([U,Y-.126,Z],[U,Y+1.135,Z],.046,brass,bronze);
          q.face([U,Y,Z],[U,Y+1.139,Z],[U,Y+4*rise+1.139,Z+4*run],[U,Y+4*rise,Z+4*run],0xbed8da,lowE);
          railBody([U,Z],[U,Z+4*run],.084,Y-.138,Y+1.79,'rail')
       }
    }
    const z1=finish-.36,z2=finish+3.24,rampX=x-w/2;
    m.panel(X+1.686,h-.197,z1+1.8,6.176,.383,3.6,pearl,stone);
    q.panel(X+1.686,h-.019,z1+1.8,6.028,.038,3.473,0xb18b65,walnut);
    floor(X+1.686,z1+1.8,6.18,3.6,h,.414);
    boundary(q,[X-1.371,finish],[X-1.371,z2-.081],h);
    boundary(q,[X-1.371,z2-.081],[rampX+.925,z2-.081],h);
    const T0=[X-1.22,rampX-.885];
    for(let u of T0){
       m.disc(u,(h+level)*.5,z2-.459,.156,h-level,iron,bronze,12);
       bodyAt(u,z2-.459,.349,.347,level,h,'column')
    }
    const arc=(u,v)=>{
       const q=v*.5+.5,k=q*PI;
       return [x+u*8.736,h+2.941+2.544*sin(k)+.735*sin(PI*u)+.383*u*u,z-1.849+v*4.819]
    };
    for(let j=0;j<=24;j++){
       let u=j/12-1,p=(j-1)/12-1,line=[];
       for(let k=0;k<=18;k++){
          let v=k/9-1,l=(k-1)/9-1;
          line.push(arc(u,v));
          if(k&&j)m.face(arc(p,l),arc(u,l),arc(u,v),arc(p,v),k>6&&k<12?0x91acae:0xe9c7a4,k>6&&k<12?lowE:walnut)
       }
       if(j%2===0)q.pipe(line,.116,0x70442c,walnut,8,29);
       if(j%6===0){
          for(let s of [-1,1]){
             const p=arc(u,s);
             m.pole([p[0],h,p[2]],p,.109,wood,walnut);
             bodyAt(p[0],p[2],.243,.244,h,p[1],'pergola')
          }
          q.pipe(line.map(([X,Y,Z])=>[X,Y-.108,Z]),.029,pearl,lamp,6,24)
       }
    }
    bodyAt(x,z-1.86,17.41,9.617,h+2.316,h+2.69,'pergola');
    const U=x-3.327,V=z-1.844;
    counter(q,U,h,V,4.378,0xa66d41);bodyAt(U,V,4.266,1.139,h,h+1.29,'counter');
    for(let j=-2;j<=2;j++){
       const u=U+j*.597;
       const D=V-2.16;
       q.disc(u,h+.588,D,.253,1.171,iron,bronze,13);
       q.disc(u,h+1.127,D,.273,.166,brass,bronze,14);
       spin(q,u,h+1.214,D,[[.062,0],[.313,.215],[.313,.584],[.276,.613],[.286,.679],[.244,.727]],0x79533e,bronze,18);
       q.disc(u,h+1.911,D,.237,.087,wood,walnut,22);
       bodyAt(u,D,.522,.594,h,h+1.952,'roaster');

    }
    club(q,x+3.825,h,z-.476,0xb68258);
    for(let s of [-1,1]){
       bodyAt(x+3.825,z-.476+s*1.358,2.815,.967,h,h+1.017,'seat');
       const potX=x+(s>0?8.711:-6.247);
       urn(q,potX,h,z+3.98,1.234,theme,false);
       bodyAt(potX,z+3.98,.927,.913,h,h+1.208,'planter')
    }
    bodyAt(x+3.825,z-.476,1.377,1.377,h,h+.55,'table');
    spot(x+3.825,h,z+1.57,1.832,'烘豆露台 · 坐下',()=>takeSeat(x+3.825,h,z-1.804,PI,'岸屿咖啡'));
    spot(U,h,V+1.102,2.247,'试配一杯手冲',brew);
    spot(U-1.518,h,V+1.124,1.172,'岸屿 · 挑选手冲',retail('Roast','岸屿 · 烘豆露台',U-1.508,h,V,row(['coffee'],1.057)));
    Trips.point('roast10','岸屿 · 烘豆露台',U,h,V+2.174,0,-.187,'沿咖啡店西侧外梯上楼，亲手控制注水量，调一杯咖啡。');
    Trips.shortcuts.roast10=brew;
    return {x:X,start,finish,y:h}
 }
 const brewKit=group('手冲壶与锥形滤杯',root,-348.327,8.642,-77.774);
 brewKit.visible=false;
 function makePour(){
    const m=model(brewKit,false);
    m.panel(0,.026,0,1.977,.047,.793,0xa77549,walnut,.016);
    for(let side of [-1,1])m.panel(.972*side,.097,0,.036,.134,.831,0x77513b,walnut,.017);
    const pot=group('手冲壶',brewKit),p=model(pot,false);
    spin(p,0,0,0,[[0,0],[.151,0],[.159,.044],[.126,.201],[.095,.22],[.094,.244],[0,.244]],0x424d48,bronze,38);
    p.disc(0,.263,0,.035,.031,wood,walnut,19);
    p.disc(0,.247,0,.104,.013,brass,bronze,40);
    p.pipe([[.096,.204,0],[.16,.215,0],[.259,.185,0],[.25,.092,0],[.152,.063,0]],.027,0x834a32,walnut,10,26);
    p.pipe([[-.123,.042,0],[-.223,.058,0],[-.298,.211,0],[-.398,.266,0],[-.426,.25,0]],.014,brass,bronze,13,33);
    p.end();
    spin(m,0,.051,0,[[0,0],[.099,0],[.143,.123],[.092,.185],[.094,.239],[.082,.239],[.081,.184],[.132,.119],[.089,.016],[0,.015]],0x91aea2,lowE,38);
    m.hoop(0,.268,0,.093,.008,brass,bronze,'y',26);
    m.pipe([[-.081,.221,0],[-.184,.216,0],[-.211,.116,0],[-.146,.087,0]],.014,wood,walnut,8,14);
    m.disc(0,.311,0,.187,.024,wood,walnut,34);
    spin(m,0,.312,0,[[.016,0],[.053,.037],[.163,.159],[.167,.17],[.154,.175],[.151,.158],[.045,.046],[.008,.017]],teal,glaze,40);
    m.disc(0,.467,0,.137,.009,0x472d1b,plain,32);
    m.hoop(0,.479,0,.157,.005,pearl,plain,'y',34);
    for(let k=0;k<59;k++){
       let r=hash(k,71)*.128,a=k*2.4;
       m.bulb(r*cos(a),.474,r*sin(a),.006,.003,.006,colours[k%3+5],plain)
    }
    m.end();
    const stream=draw(brewKit,new T.CylinderGeometry(.005,.007,1,10),phong('水流',0xc8e3ec,111,0xf5ffff,{transparent:true,opacity:.831,depthWrite:false}),'流线',false);
    const coffee=draw(brewKit,new T.CylinderGeometry(.125,.091,1,30),phong('手冲咖啡',0x54311d,42,0xa48978),'萃取',false);
    return {coffee,pot,stream}
 }
 let pour=null;
 function brew(){
    const kit=pour||(pour=makePour());
    let amount=0,on=false,finished=false;
    const s={kind:'roast10',title:'岸屿咖啡 · 细水手冲',pad:false,
      buttons:[['KeyE',()=>finished?'再来一杯':on?'收水':'注水',()=>{
          if(finished){amount=0;finished=false;on=false}
          else if(on){on=false;finished=amount>=.861}else on=true
         },'main'],['KeyF','留影',()=>Trips.snapshot('云瀑手冲')],['KeyC','挑选手冲',()=>{Trips.leave(true);partial9.shopfront?.browse('arcShopRoast','coffee')}],
        ['KeyQ','离开',()=>Trips.leave()]],
      enter(){brewKit.visible=true;s.tick(0)},
      tick(dt){
         if(on&&!finished){
            amount+=.2076*dt;
            if(amount>1.17){on=false;finished=true}
         }
         const u=on?1:0,k=kit.pot,v=min(1,amount);
         k.rotation.z=on?.366:-.21;k.position.set(on?.491:.714,on?.55:.143,0);
         if(on){
            k.position.x+=.056*cos(s.t*5.51);k.position.z=.056*sin(s.t*5.51)
         }
         const tip=new V(-.426,.25,0).applyQuaternion(k.quaternion).add(k.position);
         kit.stream.visible=on;kit.stream.position.set(tip.x,(tip.y+.465)*.5,tip.z);kit.stream.scale.y=max(.01,tip.y-.465);
         kit.coffee.scale.y=.009+v*.123;kit.coffee.position.y=.069+kit.coffee.scale.y*.5;
         let score=amount>1.065?'萃取偏浓':amount<.941?'轻盈花香':'均衡果香';
         Trips.status(finished?score:'注水 '+Math.round(amount*230)+' / 230 ml',
            finished?'选择「挑选手冲」查看柜台上的咖啡。':'按一次开始，接近 230 ml 再按一次停水。',v)
      },
      lens(){
         const p=brewKit.position;
         Trips.gaze(p.clone().add(new V(.419,.831,1.447)),p.clone().add(new V(.22,.393,0)),38)
      },
      free(){brewKit.visible=false}
    };return Trips.begin(s)
 }


 function bakeLift(f,x,z,h){
   const stops=['1F　山风烘焙','2F　面包工坊','3F　山海餐桌','4F　露天花台'];
   const alts=pastryFloors;
   Trips.pick('山风 · 观景梯','选择要停靠的楼层。',stops.map((label,k)=>[label,
     ['现烤面包和甜点','长桌操作台和焙炉','临窗用餐和观景','天台看云瀑山日落'][k],()=>{
       return Lift10.ride({id:'bread10',title:'山风烘焙',levels:alts,to:k+1,
          x,z:z+1.974,yaw:PI,pitch:-.11,depth:1.18,half:1.035,clearance:9.23})
     },f===k]))
 }
 const pastryFloors=[level,7.623,11.876,16.15];
 function bakery(m,q,b,top){
    const {x,z,theme,w,d}=b;
    const X=x+7.394,Z=z-2.312;
    for(let f=0;f<4;f++){
       const y=pastryFloors[f],h=(pastryFloors[f+1]||19.531)-y;
       const W=w-1.368*f,D=d-.342*f,U=x+f*.379,V=z-.317*f;
       const bandW=W+(f===3?4.12:3.248),bandD=D+(f===3?2.945:1.848);
       if(f){
         round(m,U,y-.372,V,bandW,bandD,.363,4.512,pearl,stone,6);
         round(q,U,y-.068,V,bandW-.137,bandD-.132,.071,4.475,0xceaa8a,walnut,5);
         floor(U,V,bandW-1.33,bandD-.77,y,.422);
         rim(m,shape(U,V,bandW+.04,bandD+.073,4.519,5),null,y-.214,.054,brass,bronze);
         if(f<3){
            curvedScreen(m,U,V,y,W,D,h-.326,3.332,0x594233,f);
            const cols=[[-.44,2.3,.42],[.33,.338,.394],[-.22,1.829,.403]];
            for(let side of [-1,1]){
               const Z1=V+side*(D/2+.177);
               // A strip of folded sunbreaks below each deep terrace.
               for(let k=-9;k<=9;k++){
                  const u=U+k*.866;
                  const a=(k+2*f)*.315;
                  const L=(f===1?1.101:1.68)+.621*cos(a);
                  q.panel(u,y+h-L/2-.329,Z1,.128,L,.538,0xb26a47,walnut,0,[0,.657*sin(a),0]);
                  if(k%4===0)q.disc(u,y+h-.676,Z1+side*.225,.107,.359,pearl,lamp,12)
               }
            }
         }else{
            const pts=shape(U,V,bandW-.984,bandD-.669,4.487,6);
            for(let i=0;i<pts.length;i++)boundary(q,pts[i],pts[(i+1)%pts.length],y)
         }
       }
       const H=f===3?3.196:h-.32;
       round(m,X,y,Z,3.317,2.318,H,.463,0xb5764e,walnut,4);
       m.panel(X,y+1.309,Z+1.152,2.583,2.618,.11,brass,bronze);
       for(let s of [-1,1])m.panel(X+.555*s,y+1.225,Z+1.223,1.099,2.447,.033,iron,bronze);
       m.panel(X,y+2.815,Z+1.181,2.944,.543,.133,theme,walnut);
       letters(q.parent,X,y+2.837,Z+1.253,'升 降 梯　'+(f+1)+'F','P Â T I S S E R I E',2.198);
       bodyAt(X,Z,3.261,2.424,y,y+H,'lift');
       spot(X,y,Z+1.542,2.148,'山风 · '+(f+1)+' 楼电梯',()=>bakeLift(f,X,Z,h),.94);
       if(f===1){
         const U=x-3.912,V=z-.088;
         counter(q,U,y,V,7.52,theme);bodyAt(U,V,7.444,1.17,y,y+1.281,'counter');
         for(let k=0;k<3;k++){
           const X0=U+(k-1)*2.343,Z0=V-3.52;
           q.panel(X0,y+1.357,Z0,2.218,2.714,1.427,0x9d6444,stone,.12);
           for(let j=0;j<3;j++){
              let Y=y+.617+.793*j;
              q.panel(X0,Y,Z0+.74,2.018,.697,.115,ink,bronze,.041);
              q.panel(X0,Y,Z0+.818,1.785,.467,.045,0x542e1d,glaze);
              q.panel(X0,Y+.234,Z0+.84,1.777,.039,.071,apricot,lamp);
              q.pole([X0-.831,Y+.262,Z0+.942],[X0+.831,Y+.262,Z0+.942],.041,brass,bronze)
           }
           bodyAt(X0,Z0,2.214,1.716,y,y+2.751,'oven');
           lantern(q,X0,y+h-.313,V,1.223,.338,0x9f7244)
         }
         spot(U-.361,y,V+1.36,3.39,'山风 · 选购出炉面包',retail('BreadOven','山风 · 面包工坊',U-.361,y,V,
           row(['loaf','bread','bun','cake','milk','berry','coffee'],1.057,.929)));
         serviceAt(U+3.317,y,V+1.233,'bakery','山风 · 下午茶');
         table(q,x+3.645,y,z+1.617,1.238,.943);bodyAt(x+3.645,z+1.617,2.185,2.184,y,y+1.023,'table');
         pot(q,x+3.5,y+.945,z+1.534,1,.617,0xe6cab6);
         spray(q,x+3.5,y+1.498,z+1.534,.837,23,717,olive,true)
       }
       if(f===2||f===3){
         for(let side of [-1,1]){
            const U=x-3.33+side*3.824,V=z+1.686;
            table(q,U,y,V,1.179);
            for(let k of [-1,1]){
               upholstery(q,U+1.71*k,y,V,-k*PI/2,f===2?creme:0x80988b,1.338);
               bodyAt(U+1.71*k,V,.937,1.239,y,y+1.06,'seat');
               coffee(q,U-.443*k,y+.73,V+.383*k,.61);
               biscuit(q,U-.569*k,y+.73,V-.198*k,k+3)
            }
            bodyAt(U,V,2.242,2.112,y,y+.784,'table');
            spot(U,y,V+.971,1.866,'临海餐桌 · 入座',()=>takeSeat(U-1.62,y,V,2.064,'山风 · 临海餐桌'));
            urn(q,U,y,z-4.21,1.358,theme,true);bodyAt(U,z-4.21,1.02,1.02,y,y+1.073,'pot');
            if(f===2)lantern(q,U,y+h-.331,V,1.371,.679,brass)
         }
         const U=x-3.309,V=z-2.681;
         counter(q,U,y,V,4.863,f===2?theme:teal);
         bodyAt(U,V,4.819,1.147,y,y+1.363,'counter');
         spot(U-.359,y,V+1.174,2.254,f===2?'挑选海岛餐食':'选择露天茶点',retail('BreadF'+(f+1),
           f===2?'山风 · 山海餐桌':'山风 · 露天花台',U-.359,y,V,row(f===2?['meal','fish','juice','water']:['coffee','bun','tea','cake'])));
         serviceAt(U+1.987,y,V+1.174,f===2?'restaurant':'cafe',f===2?'点岛上海鲜套餐':'露天手冲体验');
         if(f===3){
            const front=V+4.68;
            for(let j=0;j<19;j++){
               const x0=x-9.449+j*.732;
               q.panel(x0,y+3.442+.229*cos(j*.317),front-2.111,.341,.143,8.711,wood,walnut,0,[0,0,.103*sin(j*.37)])
            }
            for(let s of [-1,1]){
               const Z0=front-2.136+3.829*s;
               m.panel(x-2.81,y+3.189,Z0,14.542,.417,.207,brass,bronze);
               for(let k of [-1,1]){
                 const X0=x-2.79+6.253*k;
                 m.disc(X0,y+1.542,Z0,.108,3.119,0x543828,walnut,12);
                 bodyAt(X0,Z0,.221,.221,y,y+3.244,'pergola')
               }
            }
            bodyAt(x-2.7,z-.171,13.582,8.521,y+3.123,y+3.54,'pergola');
            Trips.point('windDeck10','山风 · 露天餐桌',x+5.24,y,z+3.329,-1.169,-.198,
               '西边是陶舍和咖啡，海风从玻璃栏板上拂过。电梯在东面。')
         }
       }
    }
 }
 function flowerHall(m,q,b,top){
    const {x,z,w,d}=b;
    // A conservatory of timber ribs, standing seams and a luminous ridge.
    // The glazed barrel comprises twenty bays over the flower studio.
    const pt=(u,t)=>{
       const a=PI*t;
       let height=4.728-.816*cos(TAU*u);
       return [x+L(-8.25,8.25,u),top+.567+height*sin(a),z-(d/2-.546)*cos(a)]
    };
    for(let i=0;i<=22;i++){
       let line=[],u=i/22;
       for(let j=0;j<=24;j++){
          const v=j/24,k=(j-1)/24;
          let p=pt(u,v);line.push(p);
          if(!j)continue;
          if(i){
             const a=pt((i-1)/22,k),dd=pt((i-1)/22,v);
             m.face(a,pt(u,k),p,dd,j===16||j===8?pearl:0x88b6b7,j===16||j===8?linen:lowE)
          }
          if(i===0||i===22){
             const a=pt(u,k);m.face(a,p,[p[0],top+.459,p[2]],[a[0],top+.459,a[2]],0xa0bcbc,lowE)
          }
          if(j===12&&i)m.pole(pt((i-1)/22,v),p,.149,brass,bronze);
          if(i&&j%3===0)q.pole(pt((i-1)/22,v),p,.041,brass,bronze,6)
       }
       m.pipe(line,i%2?.073:.126,i%2?brass:verdigris,bronze,7,26);
       if(i%4===0){
          q.pipe(line.map(([X,Y,Z])=>[X,Y-.116,Z]),.037,pearl,lamp,5,22);
          for(let j=0;j<3;j++){
             const U=x+L(-8.25,8.25,u),V=z+(j-1)*2.914;
             const dot=top+.742+.851*hash(i,j);
             spray(q,U,dot,V,1.556,17,i*27+j,olive,false)
          }
       }
    }
    round(m,x,top+.354,z,w-1.218,d-1.124,.368,3.11,0x526d42,plain);
    // Alternate plinths and set-back flower buckets, also visible through
    // the curved storefront. The florist's inventory is sold at the till.
    for(let j=-2;j<=2;j++){
       const X=x+j*1.262-4.61,Z=z-2.898,H=.37+.376*(j%2===0);
       q.disc(X,level+H*.5,Z,.456,H,0x755738,walnut,16);
       for(let k=-1;k<=1;k++){
          let u=X+.269*k,w=Z+(k===0?.27:-.29);
          spin(q,u,level+H,w,[[.136,0],[.151,.163],[.184,.366],[.147,.366],[.153,.329]],pearl,glaze,13);
          spray(q,u,level+H+.285,w,.657+.208*hash(j+4,k+3),9,k*57+j+3,olive,true)
       }
       bodyAt(X,Z,1.108,.916,level,level+H+1.223,'vase')
    }
    for(let k=0;k<12;k++){
       let X=x+w/2-2.267-(k%4)*.981,Z=z-4.116+Math.floor(k/4)*.781;
       q.disc(X,level+.221,Z,.272,.442,0x876854,walnut,16);
       spray(q,X,level+.412,Z,.794,7,k,olive,true)
    }
    bodyAt(x+w*.5-3.795,z-3.364,3.762,2.256,level,level+1.2,'flower')
 }


 let roofStair=null;
 function stall(i){
    const {id,title,sub,name,x,z,w,d,theme,shop,products}=stores[i],r=[3.666,5.81,2.752][i];
    const y=level,top=y+5.369,h=5.37,p=y+.011;
    const b=tag(name+' · 店铺',x,4,z,901,root);
    const s=tag(name+' · 货架',x,y+1,z,88,root);
    const points=shape(x,z,w,d,r,6);
    round(b,x,y-.16,z,w+.644,d+.732,.173,r+.177,pearl,tile);
    floor(x,z,w,d,y-.002,.291);
    for(let j=0;j<points.length;j++){
       const a=points[j],f=points[(j+1)%points.length];
       const build=(u,v)=>{
         const D=hypot(v[0]-u[0],v[1]-u[1]);
         if(D<.03)return;
         const ax=(u[0]+v[0])*.5-x,az=(u[1]+v[1])*.5-z;
         const solid=ax< -w*.351&&az<1.426||i===2&&ax>w*.37&&az<.12;
         const reveal=solid?h-.944:abs(ax)>w*.4?.719:.443;
         segment(b,u,v,y,reveal,.152,solid?theme:0xc8b099,solid?walnut:stone);
         segment(s,u,v,y+reveal-.054,.054,.196,brass,bronze);
         b.face([u[0],y+reveal,u[1]],[v[0],y+reveal,v[1]],[v[0],top,v[1]],[u[0],top,u[1]],0x90aaa1,lowE);
         segment(b,u,v,y,.212,.112,iron,bronze,true);
         if(!solid)segment(b,u,v,y+4.157,1.134,.173,theme,walnut);
         if(!solid)segment(s,u,v,y+1.145,.046,.056,brass,bronze);
         railBody(u,v,.081,y,y+h,'glazing');
         for(let k=0;k<Math.ceil(D/2.043);k++){
            let t=k/Math.ceil(D/2.043);
            b.panel(L(u[0],v[0],t),y+h/2,L(u[1],v[1],t),.086,h,.086,iron,bronze)
         }
       };
       if(j===6||j===20){
          const side=j===6?1:-1;
          build(a,[x+side*1.847,a[1]]);build([x-side*1.847,a[1]],f);
          for(let sign of [-1,1]){
             b.panel(x+sign*1.918,y+h/2,a[1],.201,h,.313,brass,bronze);
             bodyAt(x+sign*1.918,a[1],.214,.315,y,y+h,'portal')
          }
          b.panel(x,y+4.54,a[1],5.61,1.44,.284,theme,walnut,.072);
          letters(s.parent,x,y+4.536,a[1]+side*.15,title,sub,4.877,side===1?0:PI);
          b.panel(x,y+3.821,a[1]+side*.039,5.621,.06,.331,brass,bronze);
          bodyAt(x,a[1],5.62,.337,y+3.784,y+5.3,'sign');
          for(let sign of [-1,1]){
             urn(s,x+sign*3.36,y,a[1]+side*.829,1.079,theme);
             bodyAt(x+sign*3.36,a[1]+side*.829,.829,.829,y,y+1.478,'pot')
          }
       }else build(a,f)
    }
    // A projecting sunshade with a shaped cedar soffit, green roof and
    // two pitches varying with the aspect of the opposite gallery.
    round(b,x,top-.203,z,w+2.793,d+2.717,.222,r+1.226,wood,walnut);
    round(b,x,top+.01,z,w+2.981,d+2.85,.383,r+1.296,pearl,stone);
    if(i===0)roofStair=coffeeHouse(b,s,stores[i],top);
    else if(i===1)bakery(b,s,stores[i],top);
    else flowerHall(b,s,stores[i],top);
    for(let side of [-1,1]){
       canopy(s,x,y+3.874,z+d/2*side,6.17,1.626,theme,side);
       const xx=x+(i===1?4.72:-4.517);
       const front=z+side*(d/2+.17);
       s.panel(xx,y+2.746,front,2.859,.939,.172,theme,walnut,.079);
       s.panel(xx,y+3.21,front,2.91,.041,.199,brass,bronze);
       letters(s.parent,xx,y+2.711,front+side*.093,['手冲 · 烘豆露台','甜点 · 四层餐台','花礼 · 植物园'][i],['R O A S T    /    2 F','R O O F    /    4 F','G A R D E N'][i],2.557,side>0?0:PI)
    }
    const left=x-4.469,right=x+4.546,Y=y+.017;
    till(s,left,Y,z+.321,i,theme);
    for(let k=-1;k<=1;k++)lantern(s,left+.956*k,top-.194,z+.117,1.968+.228*k,.419,brass);
    const keys=[['coffee','juice','tea','cake'],['bread','bun','loaf','cake'],['flowers','shell','jam','postcard']][i];
    spot(left-.345,y,z+1.532,2.185,name+' · '+products,retail(id,name,left-.345,y,z+.321,row(keys,1.074,.76)));
    serviceAt(left+1.659,y,z+1.532,shop,['岸屿 · 手冲体验','山风 · 下午茶','潮生 · 包扎花束'][i]);
    if(i===1){
       const Z=z-3.38;
       s.panel(left,Y+1.115,Z,5.381,2.267,.287,0x75503a,walnut);
       for(let j=0;j<4;j++){
         const h=Y+.233+j*.606;
         s.panel(left,h,Z+.184,5.489,.108,.714,0x9e7446,walnut);
         s.panel(left,h-.068,Z+.484,5.362,.028,.042,creme,lamp)
       }
       bodyAt(left,Z,5.278,1.079,Y,Y+2.273,'showcase');
       const goods=['bread','loaf','bun','cake'].flatMap((key,k)=>[-1,0,1].map(j=>({
         key,x:(k-1.5)*1.281+j*.401,y:.304+(k%2+1)*.606,z:.33,scale:.578,label:j===0,tagZ:.346
       })));
       spot(left,y,Z+1.237,2.66,'山风 · 烘焙架',retail('BreadRack',name+' · 烘焙架',left,y,Z,goods))
    }
    for(let j of [-1,1]){
       const X=right+(j>0?.778:-.548),Z=z+j*2.33;
       table(s,X,Y,Z,.876,.747);
       for(let k of [-1,1]){
         const u=X+1.381*k;
         upholstery(s,u,Y,Z,-k*PI/2,theme,.961);
         bodyAt(u,Z,.956,.96,y,y+.992,'seat');
         if(i===0)coffee(s,X+.376*k,Y+.749,Z+.163*k,.935*k);
         else if(i===1)biscuit(s,X+.346*k,Y+.749,Z-.254*k,k+2)
       }
       if(i===2)urn(s,X,Y+.747,Z,.586,pearl,true);
       else pot(s,X,Y+.747,Z-.21,1,.269,0x4c836a);
       bodyAt(X,Z,1.386,1.386,y,y+.913,'table');
       lantern(s,X,top-.184,Z,2.21,.606,theme);
       spot(X,y,Z+.826,1.783,'坐在'+name,()=>takeSeat(X+1.381,Y,Z,-PI*.566,name))
    }
    for(let k of [-1,1]){
       const X=x+k*(w*.5-1.376);
       if(i===2){
          for(let j=-1;j<=1;j++)urn(s,X,Y,z+1.317*j,1.391,pearl,true)
       }else urn(s,X,Y,z,1.665,theme,true);
       bodyAt(X,z,1.222,i===2?3.787:1.226,y,y+1.278,'pot')
    }
    s.end();b.end();
    Trips.point(id,name,x,y,z-d/2-2.731,PI,.055,'店内可购买'+products+'，向海的一侧也有门。',3.27)
 }


 const trees=[
    [-401,-102.7,9.517],[-389.48,-99.1,10.646],[-375.2,-98.46,8.016,0],[-357.2,-103.34,11.312],
    [-353.31,-106.62,8.61,0],[-298.35,-103.825,8.341],[-293.7,-100.31,11.188],[-240.9,-97,9.315],
    [-244,-87.19,12.736],[-235,-81.36,8.71,0],[-228,-78.186,12.236],[-228.29,-67.455,10.633],
    [-238.981,-62.01,8.884,0],[-237.77,-56.372,9.087],[-249.127,-54.58,9.516],
    [-264.336,-51.027,11.571],[-275.516,-49.214,7.368,0],[-292.77,-50.186,8.719],
    [-298.139,-52.41,10.221],[-317.26,-50.21,9.618],[-326.776,-50.718,7.461,0],
    [-337.689,-55.334,10.881],[-352.926,-63.377,8.779],[-360,-73.18,11.613],
    [-270.44,-80.35,8.94],[-253.922,-81.565,8.411,0],[-237.48,-88.56,12.64],
    [-314.417,-82.661,8.649,0],[-333.311,-69.922,8.989],[-326.223,-77.943,11.287],
    [-287.618,-72.124,9.924],[-278.96,-62.49,8.224,0],[-292.65,-80.213,8.537]
 ];
 function street(){
   const m=tag('岚湾里 · 园林',-320,1.84,-78,712,root),q=tag('岚湾里 · 花境',-320,1.84,-78,173,root);
   const y=level;
   for(const b of stores){
      Finish10.light(b.x,b.z,15,.686,0,10);
      Finish10.light(b.x,b.z,15,.895,2,11);
      for(let s of [-1,1])Finish10.light(b.x,b.z+s*b.d*.48,4,.915)
   }
   for(let a of lots){
      Finish10.light(a.x,a.z,26,.803,0,23);
      Finish10.light(a.x,a.z,24,.869,2,23);
      Finish10.light(a.x,a.z+9.46,5.14,1.083);
      Finish10.light(a.x,a.z+a.d/2+1,7,.992);
   }
   for(let x=-397;x<-250;x+=5.07)Finish10.light(x,axis,6,.71);
   function bed(x,z,h,iscoconut=1){
      const n=iscoconut?1.324:1.733;
      spin(m,x,y,z,[[n-.22,-.091],[n-.1,.052],[n,.342],[n,.452],[n+.125,.478],[n+.124,.543],[n-.143,.554],[n-.143,.438]],0xe2d6c0,stone,26);
      m.disc(x,y+.439,z,n-.131,.151,0x524132,plain,18);
      m.hoop(x,y+.463,z,n+.081,.024,brass,bronze,'y',24);
      bodyAt(x,z,1.755*n,1.79*n,y,y+.552,'planter');
      Finish10.light(x,z,n*2.153,1.34,1);
      saplings.push([x,y+.388,z,h,iscoconut,hash(x*977,z*33)*TAU]);
      for(let k=0;k<7;k++){
        let a=k*TAU/7;
        spray(q,x+.617*n*cos(a),y+.467,z+.616*n*sin(a),.423+.13*hash(k,z),9,k+x*7,olive,k===1||k===5)
      }
    }
    for(let a of trees)bed(...a);
    for(let [x,z] of [[-350,-61.5],[-340.78,-59.46],[-314.821,-56.132],[-301.7,-54.32],[-264.57,-55.987],[-256.693,-55.145],[-237.9,-70.72],[-245.19,-81.65],[-296.349,-77.15]]){
      const c=(x|0)%3?pearl:0x93b9ad;
      table(q,x,y,z,.787,.746);
      m.disc(x,y+1.592,z,.047,3.184,brass,bronze,7);
      m.disc(x,y+.096,z,.535,.151,0x675345,stone,14);
      bodyAt(x,z,1.297,1.297,y,y+2.95,'shade');
      const rim=(u,r,h)=>[x+r*cos(u),y+h,z+r*sin(u)];
      for(let j=0;j<14;j++){
         const a=j*TAU/14,b=(j+1)*TAU/14;
         m.face(rim(a,0,3.226),rim(a,1.45,2.711),rim(b,1.45,2.711),rim(b,.0,3.226),j%2===0?c:sand,linen);
         m.face(rim(a,1.45,2.711),rim(a,1.896,2.54),rim(b,1.896,2.54),rim(b,1.45,2.711),j%2===0?c:sand,linen);
         m.face(rim(a,1.896,2.54),rim(a,1.896,2.374),rim(b,1.896,2.374),rim(b,1.896,2.54),j%2===0?c:sand,linen);
         q.pole(rim(a,.031,2.942),rim(a,1.817,2.53),.021,wood,walnut,5)
      }
      m.disc(x,y+3.22,z,.126,.14,brass,bronze,12);
      for(let s of [-1,1]){
        q.disc(x+s*1.188,y+.22,z,.081,.433,brass,bronze,8);
        q.disc(x+s*1.188,y+.053,z,.269,.072,wood,walnut,14);
        q.disc(x+s*1.188,y+.433,z,.402,.107,wood,walnut,20);
        q.disc(x+s*1.188,y+.532,z,.386,.149,olive,linen,20);
        q.panel(x+s*1.452,y+.729,z,.137,.445,.64,0x934f32,walnut,.06);
        coffee(q,x+.357*s,y+.748,z-.211*s,.345*s);
        bodyAt(x+s*1.18,z,.748,.69,y,y+.919,'seat')
      }
      spot(x,y,z+.875,1.832,'海岸露台 · 坐下',()=>takeSeat(x-1.19,y,z,PI*.674,'岚湾露台'))
    }
    const lamps=[[-375,-90.34],[-358,-90.34],[-341,-90.34],[-313,-90.34],[-295,-90.34],[-274,-90.34],[-257,-90.34],[-239,-87.21],
       [-334,-80.988],[-326.87,-63],[-269,-58],[-290,-52],[-249,-76.713],[-357,-65.173],[-319,-69.88]];
    for(let [x,z] of lamps){
       Finish10.light(x,z,6.147,1.018);Finish10.light(x,z,6.63,.53,2);
       const y=level;
       m.disc(x,y+.371,z,.143,.741,brass,bronze,8);
       m.disc(x,y+2.071,z,.079,4.142,iron,bronze,8);
       m.disc(x,y+4.173,z,.48,.096,0x41382f,bronze,14);
       m.disc(x,y+3.995,z,.419,.264,pearl,lamp,14);
       m.disc(x,y+3.842,z,.363,.048,wood,walnut,14);
       beacon(x,y+4.167,z,.773,.153);
       bodyAt(x,z,.222,.222,y,y+4.244,'lamp')
    }
    for(let [x,z] of [[-382.9,-92.843],[-266.978,-85.217],[-309.77,-55.966],[-229,-57.844],[-339.58,-84.976]]){
       for(let k of [-1,1]){
          m.panel(x+.648*k,y+.983,z,.066,1.988,.128,brass,bronze);
          m.disc(x+.648*k,y+.036,z,.239,.088,ink,bronze,12)
       }
       m.panel(x,y+1.556,z,2.048,.953,.171,teal,walnut,.051);
       for(let j of [-1,1]){
          letters(q.parent,x,y+1.76,z+j*.093,'岚 湾 里','C O V E    /    W A L K',1.79,j>0?0:PI);
          letters(q.parent,x,y+1.347,z+j*.093,j>0?'陶舍　风帆　书局':'咖啡　烘焙　花室',j>0?'↑   1 F      /      2 F':'↑   W A T E R F R O N T',1.693,j>0?0:PI)
       }
       bodyAt(x,z,1.909,.179,y,y+1.998,'sign')
    }
    const x=-287.915,z=-62.166;
    round(m,x,y-.166,z,10.129,7.72,.461,3.493,0xecdec4,stone,8);
    round(m,x,y+.291,z,9.968,7.587,.059,3.445,brass,bronze,8);
    round(m,x,y+.332,z,9.663,7.311,.051,3.344,0x479f9d,glaze,8);
    for(let i=-1;i<=1;i++){
       const r=1.754+i*.54,X=x+i*2.012;
       const points=[];
       for(let k=0;k<=52;k++){
         let a=k/52*TAU;
         points.push([X+cos(a)*r*.658,y+.341+r*1.28+sin(a)*r*1.259,z+sin(2*a+.167)*.748])
       }
       m.pipe(points,.171,brass,bronze,10,67);
       q.pipe(points.map(v=>[v[0],v[1],v[2]+.147]),.038,pearl,lamp,7,59)
    }
    for(let k=0;k<23;k++){
       let a=k*TAU/23;
       q.disc(x+3.624*cos(a),y+.404,z+2.852*sin(a),.131,.052,pearl,lamp,12)
    }
    bodyAt(x,z,8.319,6.421,y,y+1.117,'basin');
    m.end();q.end();
    Trips.point('cove10','岚湾里 · 临海长街',-326.07,level,-85.781,0,.287,
       '左边是陶舍，右边是书局。沿海有咖啡、甜点和花房。两座外梯都可以上二楼。');
    Trips.point('arcade10','空中市廊',-326.121,bridgeY,axis,-1.539,-.135,'沿遮雨长廊步行贯通三馆，向内是电梯，向海是露台。');
    Trips.point('lens10','风帆 · 落雨',-332.04,level,-115.585,0,-.181,'展台旁点亮「落雨」，也能在大堂里挑选一件度假衣服。')
 }
 quay();promenade();lagoonWalk();stores.forEach((s,i)=>stall(i));street();
 frame.copy(saved);
 return {lots,note,go,elevator,clay,panorama,highlights,level,bridgeY,illuminate,root,saplings,axis,canal,shore,stores,roofStair,brew,pastryFloors}
})();
